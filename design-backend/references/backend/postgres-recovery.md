# PostgreSQL migration and recovery

Use this drill when a deployed service needs a new invariant. Adapt the table, lock budget, backup method and privileges to the deployed PostgreSQL version. Rehearse on a representative isolated copy with old and new writers.

## Introduce a tenant-scoped request key

The [export design](../architecture/worked-design.md) needs one request per tenant, actor and idempotency key during the replay window. Assume an unpartitioned `export_requests` table with non-null `tenant_id`, `actor_id` and a nullable `idempotency_key`. Each request also points to its job and stores an immutable scope fingerprint.

1. **Prepare writers.** Deploy code that fills the key on every write and can resolve a uniqueness conflict by looking up the committed row and comparing fingerprints. Drain incompatible writers before enforcing the rule. If the original key cannot be recovered for old rows, preserve them separately or wait out their replay window. A generated key cannot identify a client's retry.
2. **Repair history.** Backfill from the authoritative request record in small primary-key ranges. Commit each range with its checkpoint. Monitor lock waits, replication lag and write latency. Pause on budget breaches. Run this check again after concurrent writes and reconcile collisions with their jobs, events and objects before proceeding.

```sql
SELECT count(*) AS groups_to_reconcile
FROM (
  SELECT tenant_id, actor_id, idempotency_key
  FROM export_requests
  GROUP BY tenant_id, actor_id, idempotency_key
  HAVING idempotency_key IS NULL OR count(*) > 1
) AS conflicts
```

3. **Enforce presence.** Use a short session [`lock_timeout`](https://www.postgresql.org/docs/current/runtime-config-client.html) below the statement budget. Add `CHECK (idempotency_key IS NOT NULL) NOT VALID` as a named constraint. New writes must satisfy it. Commit, then [validate the constraint](https://www.postgresql.org/docs/current/sql-altertable.html) separately. Set the column `NOT NULL` with the validated check still present. Plan even brief schema locks around traffic.
4. **Enforce uniqueness.** Run `CREATE UNIQUE INDEX CONCURRENTLY export_request_key ON export_requests (tenant_id, actor_id, idempotency_key)` outside a transaction block. Check [`pg_index.indisvalid`](https://www.postgresql.org/docs/current/catalog-pg-index.html) and the actual definition. A [failed concurrent build](https://www.postgresql.org/docs/current/sql-createindex.html) can leave an invalid index that still enforces uniqueness. Investigate the failure and plan cleanup before retrying. A matching name alone proves nothing.
5. **Cut over.** Optionally attach the valid index with `ALTER TABLE export_requests ADD CONSTRAINT export_request_key UNIQUE USING INDEX export_request_key`. Race two clients against the real endpoint. Verify a single durable job and event, a conflict for changed scope and correct key reuse after retention. Expire or replace a key mapping transactionally so cleanup cannot erase a newer mapping.

If the release regresses, stop the backfill and route to the last writer compatible with the enforced constraint. Keep compatible columns and indexes during rollback. If old code writes null keys, leave it disabled and repair forward. Retire legacy data only after old readers, queued messages and replay windows have cleared.

## Prove restore with the application

For a small logical rehearsal, start with a trusted fixture and a fresh disposable database. Confirm host, database and role on both connections, provision required roles and extensions, and isolate outbound workers and notifications. Run in an empty restricted directory using explicit lab connections. Substitute both example hosts.

```sh
pg_dump --dbname=postgresql://source.invalid/export_fixture --format=custom --file=export.dump
pg_restore --dbname=postgresql://restore.invalid/export_drill --exit-on-error export.dump
```

Check both exit codes and warnings. A [single-database dump](https://www.postgresql.org/docs/current/app-pgdump.html) omits cluster-wide roles and external objects. A [restore](https://www.postgresql.org/docs/current/app-pgrestore.html) can execute source-defined code. Use trusted archives and verify ownership, permissions, indexes and counts by tenant. Reconcile private object references, reapply current revocations and fence stale workers before enabling any replay.

Test the actual recovery method separately. For [point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html), restore a base backup and replay archived WAL to a target between two known commits. Confirm the earlier marker is present and the later one absent. Measure the gap from simulated failure to the latest recovered commit against the recovery point objective. Measure elapsed time from failure to a working authorized submission, retry, download and denied cross-tenant read against the recovery time objective. Record discrepancies and repeat the drill after repairs.
