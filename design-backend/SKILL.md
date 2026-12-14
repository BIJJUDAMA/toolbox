---
name: design-backend
description: Design, build, and review backend systems. Use for API and event contracts, database schemas and migrations, PostgreSQL recovery, queues, Docker resource limits, latency incidents, distributed architecture and scalability, reliability, CI/CD, retrieval, agent backends, and real-time voice.
---

# Design Backend

Start with the user-visible operation, current entry points, system boundaries, and invariants. Identify callers, data owners, and what must happen on a retry, timeout, partial failure, or concurrent update. Prefer the smallest architecture that satisfies those constraints. Use the project's established architecture and verify product-specific assumptions against its code and deployments.

## Choose references by decision

| Decision | Guide |
| --- | --- |
| Service boundaries, availability, load, capacity, consistency | [System design and scalability](references/architecture/system-design.md) |
| Queries, constraints, indexing, migration, data recovery | [Database design](references/backend/databases.md) |
| PostgreSQL migration, mixed writers, restore drills | [PostgreSQL migration and recovery](references/backend/postgres-recovery.md) |
| REST, RPC, GraphQL, events, webhooks, and compatibility | [API contracts](references/backend/interfaces.md) |
| Jobs, streams, retries, outbox, and event ordering | [Async processing](references/backend/async-processing.md) |
| Identity, data boundaries, and service authorization | [Backend security](references/backend/security.md) |
| SLOs, telemetry, overload, and continuity | [Reliability and operations](references/architecture/reliability.md) |
| Queue capacity, Docker limits, latency diagnosis and rollback | [Worker capacity and incidents](references/architecture/worker-operations.md) |
| Implementation, review, pipeline, rollout, and rollback | [Delivery and CI/CD](references/backend/delivery.md) |
| Retrieval, search, ingestion, document intelligence | [Retrieval and data](references/ai/retrieval.md) |
| Tool use, approvals, durable state, and recovery | [Agent systems](references/ai/agents.md) |
| Model choice, inference, multimodal processing, cost | [Model serving](references/ai/serving.md) |
| Streaming audio, turn-taking, interruptions | [Real-time voice](references/ai/voice.md) |
| AI evaluation, traces, quality gates, and rollout | [AI evaluation](references/ai/evaluation.md) |
| Adapt a case study to a concrete system | [Case studies](references/ai/case-studies.md) |
| Apply API, database, and async decisions to one flow | [Worked design](references/architecture/worked-design.md) |

## Work through the boundary

1. Outline the successful operation and the worst ambiguous outcome. Record measurable requirements, workloads, data sensitivity, and capacity assumptions. Use an ADR with alternatives for decisions that constrain future work.
2. Define the contract, data changes, consistency model, and failure behavior together. Draw the critical sequence for multi-step work and identify where state becomes durable. Include old clients, old workers, and existing rows.
3. Implement a testable slice through the actual entry point. Exercise the success path and meaningful failure conditions. Review data ownership, authorization, compatibility, and recovery in the implementation. Coordinate broader execution with Development Workflow when available.
4. Verify the integrated system and show what supports the result. For a design-only request, deliver the architecture, tradeoffs, rollout and verification plan, with explicitly labeled assumptions.

[Source map and attribution](references/sources.md)
