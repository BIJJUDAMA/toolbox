# Reliability and operations

Set service objectives in terms users experience, such as successful requests within a latency target, time until a job is processed, and acceptable freshness. Measure histograms and outcomes per operation. Pair request rate, errors, and duration with backlog age, saturation, dependency duration, and database pool utilization. Use traces to identify the hot or failing stage. Bound label cardinality and keep sensitive data out of telemetry.

Allocate a total deadline across hops and propagate cancellation. Retry transient failures only when the operation can tolerate replay and the deadline and retry budget allow it. Avoid retries at every layer. Use bounded queues, admission control, and tenant quotas before expensive work. Disable optional fan-out under pressure. Document what gets served, rejected, or deferred when a dependency is slow or unavailable.

Separate readiness from liveness. Gracefully stop taking new work, drain or checkpoint accepted work, and use bounded shutdown. Define an operator playbook with a symptom, first evidence to collect, stabilization options, rollback and data-repair steps, and proof of recovery. Exercise backup restore and recovery in a safe environment. Test degraded mode, restart, and capacity limits before relying on them.

[Google SRE on overload](https://sre.google/sre-book/handling-overload/) · [Service level objectives](https://sre.google/sre-book/service-level-objectives/)
