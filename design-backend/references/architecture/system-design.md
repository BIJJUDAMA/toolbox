# System design and scalability

## Define the envelope

Describe the main user journey, dependencies, regions, latency and availability objectives, data sensitivity, and failure recovery needs. Distinguish reads and writes, average and peak load, burst shape, hot-key skew, and lifetime growth. Use estimates with units and assumptions. Record what must be consistent, which reads can be stale, where a durable commit happens, and the expected behavior during a partition or failover.

| Estimate | Example |
| --- | --- |
| Traffic | 2 million requests/day ÷ 86,400 ≈ 23 requests/s average. A 10× peak assumption gives 230/s. |
| In-flight work | At a stable 230/s and mean residence time of 0.2 s, about 46 requests are in flight on average. Use measured tails and load tests for headroom. |
| Data | 400,000 writes/day × 1 KiB ≈ 391 MiB/day logical growth. Include indexes, retention, replicas, backups, and compression separately. |
| Fan-out | With 230 requests/s and four dependency calls per request, that dependency sees up to 920 calls/s before retries or cache hits. |

## Choose a topology

Begin with a modular service and one owned durable store if they meet isolation and capacity. Split by data ownership, independent scaling, deployment cadence, or failure isolation when those benefits outweigh coordination and operational costs. Draw a high-level map and one critical sequence including the failure path. For each component record owner, scaling signal, state, capacity limit, and behavior when unavailable.

| Pressure | Candidate change and tradeoff |
| --- | --- |
| Compute saturation | Optimize the hot path, then scale stateless replicas. Check that connection limits and shared dependencies scale with them. |
| Repeated read demand | Cache stable results with tenant-aware keys, expiry or invalidation, stampede control, and a safe miss path. |
| Read saturation | Consider read replicas with lag monitoring. Route operations needing read-after-write guarantees to a suitable consistent path. |
| Write or data concentration | Tune transactions and indexes first. Consider partitioning or sharding when measured limits justify it. Account for key skew, resharding, and cross-shard operations. |
| Bursts or slow dependencies | Queue deferrable work, limit concurrency, shed optional load, and define backlog age objectives. |
| Regional availability | Determine residency, RPO and RTO, replication, failover fencing, traffic routing, and failback reconciliation before choosing multi-region writes. |

Validate at representative concurrency with realistic distributions and failure injection in a suitable test environment. Record the first bottleneck, sustainable throughput, saturation behavior, and what signal would justify the next architecture step. Connect the design to [reliability](reliability.md) and [database design](../backend/databases.md).
