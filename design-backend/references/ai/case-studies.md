# System design case patterns

Use the closest scenario to generate a candidate design, then replace the assumptions with project measurements. These are architectural starting points, with verification criteria.

| Situation | Design choice | Check first |
| --- | --- | --- |
| Enterprise RAG or knowledge management | Versioned ingest and hybrid search with ACL enforcement and source-linked answers | Recall on restricted and stale records, permission revoke and reindex lag |
| Conversational support agent | Standard routing for frequent intents, tool-assisted resolution for variable cases, transfer with session summary | Case resolution, unauthorized action prevention, duplicate ticket creation |
| Financial evidence synthesis | Separate evidence retrieval, deterministic arithmetic, and verification of cited facts | Numeric accuracy and missing source handling |
| Code assistant | Use repository-scoped search and permission-aware indexing. Propose patches in an isolated workspace | Correct source scope, tests through real entry points, context freshness |
| Moderation at scale | Fast classifier for clear cases, bounded review queue for ambiguity, auditable decisions | Queue age, per-language false positives and appeals |
| Real-time search | Keep retrieval, reranking and synthesis independently observable. Return evidence as it becomes available | Web or index freshness, provenance, first useful result |
| Long-running coding assistant | Durable task state, staged work, independent review, approval before publishing | Crash recovery, isolated work, accurate final diff |
| Multi-tenant AI SaaS | Shared control plane with tenant-scoped data, quotas and resource ownership | Read/write isolation, noisy neighbor load and retention |
| Document intelligence | Layout extraction, typed normalization, validation and manual review | Field accuracy by template, source coordinates and reprocessing |
| Recommendations | Candidate retrieval followed by ranking and a safe cold-start baseline | Diversity, target latency, feedback freshness and opt-out |
| Compliance workflows | Versioned policy, durable decisions, evidence retention and reviewer escalation | Repeatability under the same policy, scope and authorization |
| Healthcare voice scheduling | Keep scheduling and identity validation in deterministic services. Hand off unclear requests | Interruption recovery, permission and recording rules, failed slot reservations |
| Fraud scoring | Stream features to a low-latency decision path with human review for uncertain cases | Event freshness, delayed outcomes, false positives and replay |
| Computer-use automation | Constrain workspace and actions, persist checkpoints and bind approval to consequential operations | Clear stop state, cancellation and scoped authorization |
| Tenant training platform | Isolate jobs, data, artifacts and quota. Treat each trained output as a distinct release | Artifact isolation, cancellation cleanup, quality and deletion |
| Eval-gated deployment | Fast change checks, broader gates, then bounded canary with rollback to known-good configuration | Slice regressions, grader reliability, rollback signal accuracy |
| Customer-specific model distillation | Use verified teacher output and tenant-scoped dataset versions. Compare deploy cost against baseline | Held-out quality, consent and payback assumptions |
| Federated knowledge agent | Query typed tools under caller authorization instead of centralizing data unnecessarily | Credential scope, partial dependencies, tool budget and citations |

Follow the relevant [retrieval](retrieval.md), [agent](agents.md), [voice](voice.md), or [evaluation](evaluation.md) guide for implementation decisions.
