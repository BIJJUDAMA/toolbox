# Async processing and delivery semantics

Use background processing for latency isolation, burst absorption, deferred work, or durable scheduling. A job contract defines identity, state transitions, ordering scope, visibility, deadline, retry policy, deduplication, retention, and who can operate it.

- **Publish reliably.** Commit business state and an outbox record together when they share a transaction. A relay publishes persisted events and retries uncertain publishes. Consumers assume duplicates unless every boundary establishes stronger guarantees. Keep a stable event ID and make processing effects idempotent.
- **Define order.** Partition by the smallest key that needs ordering. Track version or sequence where reordering changes business state. Explicitly handle stale messages and gaps. Avoid schema changes that make retained events unreadable.
- **Bound work.** Limit queued and in-flight work, batch size, retry attempts, age, and concurrency per dependency or tenant. Use jittered retries for transient errors. Give poison records a quarantine path with an owner and controlled redrive. Verify the effect of redrive before exposing it in operations.
- **Make work resumable.** Use observed job state transitions, leases or coordinated ownership, heartbeats when needed, and cancellation that reaches downstream work. A worker restart after a side effect and before acknowledgement must remain correct.
- **Measure capacity.** Track oldest ready job, queue depth, incoming and drained throughput, retry rate, and failure age. Verify the steady rate exceeds arrivals and backlogs can clear before their deadline. If arrivals are 400/s, drain capacity is 500/s, and backlog is 12,000, the estimated clearance time at those rates is 120 seconds.

Test duplicates, out-of-order delivery where allowed, interrupted workers, slow dependencies, retry exhaustion, and rollback of a producer or consumer independently.
