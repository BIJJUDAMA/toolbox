# Worker capacity and incidents

Trace a real operation from the client through admission, database commit, dispatch, claim, processing and first usable result. For the [tenant export](worked-design.md), time both `POST /exports` and the first successful authorized download. A fast acceptance response can hide a stalled queue.

## Size the first load test

These inputs are illustrative. Replace them with measurements under the target [Docker CPU and memory limits](https://docs.docker.com/engine/containers/resource_constraints/). Use the same request mix, large files, tenant skew, retries and dependency delays across runs.

| Constraint | Calculation and decision |
| --- | --- |
| Work | At 2 jobs/s, 1.1 attempts/job and 4 s mean service time per attempt, expect 8.8 busy slots. At 75% target utilization, round 8.8 ÷ 0.75 up to 12 slots. Measure queue wait separately. |
| Memory | A 512 MiB container with 96 MiB baseline, 96 MiB reserve and 72 MiB incremental peak per active attempt fits 4 slots. Start with 3 containers. Test simultaneous large jobs and stream large outputs if peaks exceed the budget. |
| CPU | At 0.5 CPU-seconds/attempt, demand is 1.1 CPUs across the fleet. Three containers limited to 1 CPU each have theoretical headroom. Check throttling and whether a single hot tenant concentrates work. |
| Connections | Four API pools of 6 plus three worker pools of 2 plus 10 other connections require 40. A rolling update adding one API and one worker raises the total to 48. Compare against usable database capacity after reserved slots. |
| Storage | If 2 jobs/s persists all day at 1 MiB per result, 24-hour retention needs about 169 GiB. Add staged objects, delayed cleanup, snapshots and replication separately. |
| Recovery | At an observed 2.5 successful jobs/s and 2 arrivals/s, a 300-job backlog takes about 600 s to clear. If completions fall to 2/s, the backlog stops shrinking. Track oldest age against the user deadline throughout [queue recovery](https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/). |

## Locate a regression

Record revision, limits, warm-up, offered load, sample count and measurement window. Compare baseline and candidate at the same load, then increase one variable until throughput flattens. Report [latency, traffic, errors and saturation](https://sre.google/sre-book/monitoring-distributed-systems/) with p50, p95 and p99 for successful operations, separate failure latency and counts of rejected or unfinished jobs.

| Symptom | Evidence and first action |
| --- | --- |
| Slow acceptance, stable worker time | Separate pool wait, lock wait and query spans. Inspect [PostgreSQL wait events](https://www.postgresql.org/docs/current/monitoring-stats.html) and compare query plans on representative data. [`EXPLAIN ANALYZE`](https://www.postgresql.org/docs/current/sql-explain.html) executes the statement. Use an isolated copy for risky work. Pause a competing backfill if waits coincide. |
| Fast acceptance, rising age | Compare unpublished outbox age, ready age, attempts and successful completions. Restore a stalled relay first. Limit admission by tenant when a dependency is saturated. Add workers only with database, CPU and storage headroom. |
| Large jobs stall or restart | Compare [container metrics](https://docs.docker.com/engine/containers/runmetrics/), throttling, memory peaks, kill events and lease expirations by size bucket. Reduce concurrency, bound buffers and repeat the same large export. |

## Stabilize and verify

Before a [canary rollout](https://sre.google/workbook/canarying-releases/), agree on an abort threshold and comparison window. For example, pause expansion if candidate p95 completion exceeds the control by 20% for two five-minute windows at comparable volume. Treat a cross-tenant result or duplicate publication as an immediate stop.

Pause affected admissions or claims, preserve accepted work and record the last good revision. Revert the affected component only if it understands current rows and pending event versions. Otherwise isolate incompatible messages and repair forward. Reconcile expired leases and private uploads before controlled replay. Resume gradually after a real submission, retry, download and denial succeed, the backlog drains and latency returns to budget under equivalent traffic.
