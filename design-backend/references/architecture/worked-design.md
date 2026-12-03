# Worked design: tenant document export

This example combines the [API contract](../backend/interfaces.md), [database](../backend/databases.md), and [event delivery](../backend/async-processing.md) decisions in one flow. Values are illustrative unless measured in the target system.

**Objective.** A tenant member can request an export of records they are authorized to read, track it, and download it until its retention period expires. Duplicate submissions and worker retries must converge to the same job. Revocation must prevent new access to an existing export.

**Interface.** `POST /exports` accepts a scope and a client idempotency key and returns a job ID. `GET /exports/{id}` returns caller-authorized status. Define the snapshot time and inclusion rules in the contract. A request with the same key and canonical scope returns the existing job. A changed scope with the same key returns a documented conflict. Downloads use an authorization check at access time. If using short-lived signed URLs, document the interval a URL remains usable after revocation.

**Data.** Create a tenant-scoped export row with immutable request fingerprint, status, expiry, snapshot descriptor, and the identity who requested it. Enforce uniqueness across tenant, actor, and key. Write a matching outbox record in the same transaction. Keep private export objects separate from publicly served assets. Serve only the object reference associated with an authorized completed row.

**Execution.** The relay may publish more than once. A worker claims the job, checks access against the product policy, renders to a private staging object, and conditionally publishes completion for its claim. Reconcile abandoned objects if a worker exits after upload and before updating status. Expiration removes download access and schedules cleanup. Expose a record of terminal failures and retry eligibility.

**Scale.** Measure typical and large export sizes, peak submission rate, and time to completion. Cap per-tenant queued and concurrent work and bound storage. Keep the request path fast and scale worker capacity from arrival rate and queue age. Define archive retention and storage cost and compare them against measured volume.

**Verification and rollout.** Check duplicate and conflicting requests, wrong tenant, lost worker after upload, permission changes, expired download, old and new worker versions, and recovery after rollback. Include an integration test for the business-row and outbox commit. Observe queue age, stuck jobs, terminal failures, and cleanup backlog before expanding traffic.
