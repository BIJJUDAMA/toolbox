// One process models an API, a redeliverable outbox and private object storage.
// read(owner, id) returns authorized text or undefined. The caller supplies trusted identity.
export function createExportService({ read, now = Date.now }) {
  const jobs = new Map()
  const byKey = new Map()
  const outbox = new Set()
  const objects = new Map()
  let nextId = 0

  const live = job => job && job.expires > now()
  const allowed = job => job.rows.every(row => typeof read(job.owner, row.id) === 'string')
  const current = (job, token) => live(job) && job.status === 'running'
    && job.token === token && job.deadline > now()

  function reply(status, data, headers = {}) {
    return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
  }

  function describe(job, status = 200) {
    return reply(status, { id: job.id, status: job.status }, { Location: `/exports/${job.id}` })
  }

  async function handle(request, principal) {
    const { tenant, actor } = principal ?? {}
    if (!tenant || !actor) return reply(401, { error: 'unauthenticated' })
    const path = new URL(request.url).pathname
    if (request.method === 'POST' && path === '/exports') {
      const key = request.headers.get('Idempotency-Key')
      const body = await request.json().catch(() => null)
      const scope = body?.scope
      if (!key || key.length > 128 || !Array.isArray(scope) || Object.keys(body).length !== 1
        || !scope.length || scope.length > 100
        || scope.some(id => typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id))) {
        return reply(400, { error: 'invalid_request' })
      }

      const owner = { tenant, actor }
      const ids = [...new Set(scope)].sort()
      const rows = ids.map(id => ({ id, text: read(owner, id) }))
      if (rows.some(row => typeof row.text !== 'string')) return reply(403, { error: 'forbidden' })

      // No await between lookup and insertion. A real store needs a unique key and a transaction.
      const requestKey = JSON.stringify([tenant, actor, key])
      const fingerprint = JSON.stringify(ids)
      const existing = byKey.get(requestKey)
      if (live(existing)) {
        return existing.fingerprint === fingerprint
          ? describe(existing)
          : reply(409, { error: 'key_conflict' })
      }
      const id = String(++nextId)
      const job = { id, owner, rows, requestKey, fingerprint, status: 'queued',
        attempt: 0, expires: now() + 86_400_000 }
      jobs.set(id, job)
      byKey.set(requestKey, job)
      outbox.add(id)
      return describe(job, 202)
    }

    const match = path.match(/^\/exports\/(\d+)(\/download)?$/)
    const job = jobs.get(match?.[1])
    if (request.method !== 'GET' || !live(job) || job.owner.tenant !== tenant
      || job.owner.actor !== actor || !allowed(job)) return reply(404, { error: 'unavailable' })
    if (!match[2]) return describe(job)
    if (job.status !== 'complete') return reply(409, { error: 'not_ready' })
    return reply(200, objects.get(job.token))
  }

  function finish(job, status) {
    job.status = status
    outbox.delete(job.id)
  }

  function claim(id) {
    const job = jobs.get(id)
    if (!outbox.has(id) || !live(job) || current(job, job.token)) return
    if (job.attempt >= 3 || !allowed(job)) return finish(job, 'failed')
    job.status = 'running'
    job.deadline = now() + 30_000
    job.token = Object.freeze({ id, attempt: ++job.attempt })
    return job.token
  }

  function upload(token) {
    const job = jobs.get(token.id)
    if (!current(job, token) || !allowed(job)) return false
    objects.set(token, job.rows)
    return true
  }

  function complete(token) {
    const job = jobs.get(token.id)
    if (!current(job, token) || !objects.has(token)) return false
    finish(job, allowed(job) ? 'complete' : 'failed')
    return job.status === 'complete'
  }

  function sweep() {
    for (const job of jobs.values()) {
      if (live(job)) continue
      jobs.delete(job.id)
      outbox.delete(job.id)
      if (byKey.get(job.requestKey) === job) byKey.delete(job.requestKey)
    }
    const before = objects.size
    for (const token of objects.keys()) {
      const job = jobs.get(token.id)
      if (job?.token === token && (job.status === 'complete' || current(job, token))) continue
      objects.delete(token)
    }
    return before - objects.size
  }

  return { handle, events: () => [...outbox], claim, upload, complete, sweep }
}
