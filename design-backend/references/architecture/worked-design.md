# Worked design: tenant document export

This example combines the [API contract](../backend/interfaces.md), [database](../backend/databases.md), and [event delivery](../backend/async-processing.md) decisions in one flow. Values are illustrative unless measured in the target system.

**Objective.** A tenant member can request an export of records they are authorized to read, track it, and download it until its retention period expires. Duplicate submissions and worker retries must converge to the same job. Revocation must prevent new access to an existing export.

**Interface.** `POST /exports` accepts a scope and a client idempotency key and returns a job ID. `GET /exports/{id}` returns caller-authorized status. Define the snapshot time and inclusion rules in the contract. A request with the same key and canonical scope returns the existing job. A changed scope with the same key returns a documented conflict. Downloads use an authorization check at access time. If using short-lived signed URLs, document the interval a URL remains usable after revocation.

**Data.** Create a tenant-scoped export row with immutable request fingerprint, status, expiry, snapshot descriptor, and the identity who requested it. Enforce uniqueness across tenant, actor, and key. Write a matching outbox record in the same transaction. Keep private export objects separate from publicly served assets. Serve only the object reference associated with an authorized completed row.

**Execution.** The relay may publish more than once. A worker claims the job, checks access against the product policy, renders to a private staging object, and conditionally publishes completion for its claim. Reconcile abandoned objects if a worker exits after upload and before updating status. Expiration removes download access and schedules cleanup. Expose a record of terminal failures and retry eligibility.

**Scale.** Measure typical and large export sizes, peak submission rate, and time to completion. Cap per-tenant queued and concurrent work and bound storage. Keep the request path fast and scale worker capacity from arrival rate and queue age. Define archive retention and storage cost and compare them against measured volume.

**Verification and rollout.** Check duplicate and conflicting requests, wrong tenant, lost worker after upload, permission changes, expired download, old and new worker versions, and recovery after rollback. Include an integration test for the business-row and outbox commit. Observe queue age, stuck jobs, terminal failures, and cleanup backlog before expanding traffic.

## Choose the smallest reliable path

| Decision | Starting point | What would change it |
| --- | --- | --- |
| Dispatch | Poll committed outbox rows when one worker group and the database can sustain the load. Claim a small ordered batch with [`FOR UPDATE SKIP LOCKED`](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE), update the lease and commit before doing I/O. Track oldest age because locked rows can be skipped. | If polling competes with user queries or several consumers need independent replay, relay to a broker. Keep the [transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) and deduplicate redelivery. |
| Snapshot | Persist immutable record versions selected at submission. Verify current permission to read every version before publication and download. | If history is unavailable, budget for private snapshot copies or explicitly offer execution-time data. A timestamp alone cannot recreate overwritten rows. |
| Access | Check authorization on every streamed download when immediate revocation matters. | Signed links can reduce application bandwidth when the product accepts a defined window of continued access. Test an already issued link after revocation. |

## Reproduce ambiguous outcomes

1. Submit the same tenant, actor and key over two independent connections with differently ordered IDs. Verify a single job and outbox event, then retry a changed set and expect a conflict. Force an outbox insert failure and check that neither row committed. Return [HTTP 202](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3) with a status URL only after commit.
2. Stop the first worker after private upload. Let its lease expire and reclaim the job with a new attempt number. Publish only through a conditional update matching job, running state, current attempt and unexpired lease. An old completion must affect zero rows. Verify that cleanup preserves the winning object.
3. Revoke access before claim, during upload and after completion. Try status and download as the original actor, another actor and another tenant. Verify denial through the public endpoint and confirm private objects have no public route.

Use the same workload for [capacity and rollback](worker-operations.md) and [database recovery](../backend/postgres-recovery.md). Preserve the revision, entry point, data shape and observed results.
