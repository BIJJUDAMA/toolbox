import assert from 'node:assert/strict'
import test from 'node:test'
import { createExportService } from '../examples/export/service.mjs'

const member = { tenant: 'north', actor: 'sam' }
const otherTenant = { ...member, tenant: 'south' }
const otherActor = { ...member, actor: 'lee' }

function fixture() {
  let time = 0
  let revoked = false
  const documents = new Map([['a', 'first'], ['b', 'second']])
  const service = createExportService({
    now: () => time,
    read({ tenant, actor }, id) {
      if (revoked && tenant === member.tenant && actor === member.actor) return
      return tenant === 'north' ? documents.get(id) : 'southern'
    }
  })
  const url = 'https://example.test/exports'
  const post = (scope = ['a'], caller = member, key = 'k1') => service.handle(new Request(url, {
    method: 'POST',
    headers: { 'Idempotency-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ scope })
  }), caller)
  const get = (path, caller = member) => service.handle(new Request(new URL(path, url)), caller)
  const advance = ms => { time += ms }
  const revoke = () => { revoked = true }
  return { service, documents, post, get, advance, revoke }
}

test('concurrent retries share a job and an event, conflicting scope is rejected', async () => {
  const { post, service } = fixture()
  const [first, retry] = await Promise.all([post(['b', 'a', 'a']), post(['a', 'b'])])
  assert.deepEqual([first.status, retry.status].sort(), [200, 202])
  const { id } = await first.json()
  assert.equal((await retry.json()).id, id)
  assert.equal((await post()).status, 409)
  assert.deepEqual(service.events(), [id])
})

test('invalid and unauthorized scopes enqueue nothing', async () => {
  const { post, service } = fixture()
  assert.equal((await post(['a'], null)).status, 401)
  assert.equal((await post(['a'], member, '')).status, 400)
  assert.equal((await post([])).status, 400)
  assert.equal((await post(['a', 42])).status, 400)
  assert.equal((await post(['a', 'missing'])).status, 403)
  assert.deepEqual(service.events(), [])
})

test('status, downloads and idempotency keys are scoped to tenant and actor', async () => {
  const { post, get, service, documents } = fixture()
  const response = await post()
  const path = response.headers.get('location')
  const { id } = await response.json()
  assert.equal(path, `/exports/${id}`)
  assert.equal((await get(path + '/download')).status, 409)
  documents.set('a', 'newer text')
  const claim = service.claim(id)
  assert.ok(service.upload(claim))
  assert.ok(service.complete(claim))
  assert.equal((await (await get(path)).json()).status, 'complete')
  const download = await get(path + '/download')
  assert.equal(download.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await download.json(), [{ id: 'a', text: 'first' }])
  for (const caller of [otherTenant, otherActor]) {
    assert.equal((await get(path, caller)).status, 404)
    assert.equal((await get(path + '/download', caller)).status, 404)
    assert.notEqual((await (await post(['a'], caller)).json()).id, id)
  }
})

test('a worker lost after upload leaves a private object and cannot publish after reclaim', async () => {
  const { post, get, service, advance } = fixture()
  const { id } = await (await post()).json()
  const lost = service.claim(id)
  assert.ok(service.upload(lost))
  assert.equal(service.claim(id), undefined)
  assert.equal((await get(`/exports/${id}/download`)).status, 409)
  advance(30_000)
  assert.equal(service.complete(lost), false)
  const retry = service.claim(id)
  assert.equal(service.complete(retry), false)
  assert.ok(service.upload(retry))
  assert.equal(service.upload(lost), false)
  assert.equal(service.complete(lost), false)
  assert.ok(service.complete(retry))
  assert.equal(service.claim(id), undefined)
  assert.deepEqual(service.events(), [])
  assert.equal(service.sweep(), 1)
  assert.equal((await get(`/exports/${id}/download`)).status, 200)
})

test('repeated interruptions exhaust the retry budget', async () => {
  const { post, get, service, advance } = fixture()
  const { id } = await (await post()).json()
  for (const attempt of [1, 2, 3]) {
    assert.equal(service.claim(id).attempt, attempt)
    advance(30_000)
  }
  assert.equal(service.claim(id), undefined)
  assert.equal((await (await get(`/exports/${id}`)).json()).status, 'failed')
  assert.deepEqual(service.events(), [])
})

test('revocation blocks new claims, publication and reads of completed exports', async () => {
  const { post, get, service, revoke } = fixture()
  const first = await (await post()).json()
  const second = await (await post(['a'], member, 'k2')).json()
  const queued = await (await post(['a'], member, 'k3')).json()
  const pending = service.claim(first.id)
  const finished = service.claim(second.id)
  service.upload(pending)
  service.upload(finished)
  assert.ok(service.complete(finished))
  revoke()
  assert.equal(service.claim(queued.id), undefined)
  assert.equal(service.complete(pending), false)
  assert.equal((await post()).status, 403)
  assert.equal((await get(`/exports/${second.id}`)).status, 404)
  assert.equal((await get(`/exports/${second.id}/download`)).status, 404)
  assert.deepEqual(service.events(), [])
})

test('expiry blocks reads before cleanup and releases the key', async () => {
  const { post, get, service, advance } = fixture()
  const { id } = await (await post()).json()
  const token = service.claim(id)
  service.upload(token)
  service.complete(token)
  advance(86_400_000)
  assert.equal((await get(`/exports/${id}/download`)).status, 404)
  const next = await (await post()).json()
  assert.notEqual(next.id, id)
  assert.equal(service.sweep(), 1)
  assert.equal((await (await post()).json()).id, next.id)
})
