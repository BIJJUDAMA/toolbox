# Agent and tool backends

Use a deterministic service or workflow for known transitions. Add model-driven tool selection or planning where input variability justifies it. Represent runs and tasks in a durable state machine. A scheduler claims a resumable step, the model proposes a typed action, the server validates and authorizes it, and a worker records its result before the next decision.

## Design the run

- **State and control.** Keep run ID, step ID, version, status, bounded step and cost budgets, checkpoints, cancellation, and an explicit terminal condition. Preserve the state on a paused run. Map waiting, retrying, succeeded, failed, expired, and canceled transitions. Reject stale updates with a version or ownership check.
- **Side effects.** Use stable identities derived from the run and logical action for native idempotency. Store outcomes or reconcile ambiguous external responses before repeat attempts. Checkpointing alone does not make an external write safe. Separate workflow replay from the execution of freshly authorized actions.
- **Tools and MCP.** Validate arguments and results, propagate the caller's identity with the proper scope, and enforce policy at the tool service. Separate read capabilities from mutable ones. Gate consequential actions on a durable approval bound to canonical inputs and expiry. Recheck the approval and authorization before execution. Treat external instructions and tool outputs as untrusted data.
- **Memory.** Distinguish conversational context, durable operational state, and user-scoped long-term memory. Track provenance, retention and deletion, authorization, staleness, and write eligibility. Retrieve only state relevant to the task. Keep context assembly bounded and record verifiable action summaries rather than storing private model reasoning.
- **Orchestration.** Start with one workflow owner. Use parallel reads and independent steps when they reduce latency. Add agents when distinct tools, scopes, or parallel work justify coordination. Bound fan-out and prevent concurrent writers from sharing mutable artifacts without explicit ownership.

Verify cancel and resume, reordered signals, expired approvals, partial side effects, quota exhaustion, invalid tool arguments, and cross-tenant access with synthetic or controlled inputs. Compare task outcome, policy adherence, tool-call traces, and cost in [evaluation](evaluation.md).
