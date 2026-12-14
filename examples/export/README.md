# Tenant export

Run this [worked design](../../design-backend/references/architecture/worked-design.md) from the repository root with Node.js 20 or newer. The demo uses [Web Request and Response objects](https://nodejs.org/api/globals.html) in process. It opens no port and needs no database, network access or dependencies.

```sh
node examples/export/demo.mjs
node --test test/export.test.mjs
```

The [demo](demo.mjs) submits the same request twice. Expect one job, a `202` followed by a `200`, and a private upload left behind when a worker stops. Advancing the clock lets another worker finish. The old worker cannot publish, cleanup removes one object and the same download returns `404` after revocation.

## Follow the boundaries

- **Client.** Call `handle(request, principal)` in [service.mjs](service.mjs). The principal comes from a trusted caller. `POST /exports` takes an `Idempotency-Key` and a body such as `{"scope":["b","a"]}`. Scope is a set of up to 100 input IDs. The service snapshots authorized text in sorted ID order. Reordering or repeating IDs preserves intent. Reusing the key for another authorized set returns `409`.
- **Worker.** Read an ID from `events()`. Proceed only when `claim(id)` returns a token. Pass that token to `upload` and `complete`. Each attempt owns a private object. The lease lasts 30 seconds. A delivery after three abandoned attempts marks the job failed. Call `sweep()` to discard abandoned objects and expired jobs.
- **Reader.** Poll the returned `Location` and append `/download` for the completed JSON array. Status and downloads require the same tenant, actor and current read access to every document. The export and key expire 24 hours after submission. Repeating a request after expiry creates a new snapshot.

## What the tests establish

The [tests](../../test/export.test.mjs) exercise the handler, worker and clock directly. Job creation and the pending event share a synchronous section of one process. The event stays pending until a terminal result. Maps, a set and object identity stand in for persistent storage, message redelivery and claim verification. Restarting the process loses all state.

For production, authenticate callers, bound body and output sizes, persist immutable snapshot references and test the [transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) with competing connections. Kill a worker after upload, replay delivery and check the committed pointer and private storage independently. Rehearse [PostgreSQL recovery](../../design-backend/references/backend/postgres-recovery.md) before claiming durability.
