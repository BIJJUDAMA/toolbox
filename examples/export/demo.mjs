import { createExportService } from './service.mjs'

const member = { tenant: 'north', actor: 'sam' }
let time = 0
let granted = true
const service = createExportService({
  now: () => time,
  read: ({ tenant, actor }, id) =>
    granted && tenant === 'north' && actor === 'sam' && id === 'a' ? 'Approved' : undefined
})

const request = new Request('https://example.test/exports', {
  method: 'POST',
  headers: { 'Idempotency-Key': 'report-1', 'Content-Type': 'application/json' },
  body: JSON.stringify({ scope: ['a'] })
})
const accepted = await service.handle(request.clone(), member)
const retry = await service.handle(request, member)
console.log('Submission and replay', accepted.status, retry.status, await retry.json())

const [id] = service.events()
const interrupted = service.claim(id)
service.upload(interrupted)
time += 30_000
const replacement = service.claim(id)
service.upload(replacement)
console.log('Old worker published', service.complete(interrupted))
console.log('Replacement published', service.complete(replacement))
console.log('Private objects reclaimed', service.sweep())

const url = new URL(accepted.headers.get('location') + '/download', request.url)
const download = () => service.handle(new Request(url), member)
console.log('Download', await (await download()).json())
granted = false
console.log('Download after revocation', (await download()).status)
