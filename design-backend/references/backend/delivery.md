# Backend delivery and CI/CD

## Delivery loop

Use the feature spec and repository conventions to define acceptance, contracts, data ownership, compatibility, and an observable baseline. Assign backend and database work by write scope and dependencies. Implementers add focused tests. An independent driver exercises the normal client and verifies persistent effects. A reviewer reads actual changes and callers, independently checks correctness, and records findings with evidence.

Run the relevant sequence: exercise behavior, diagnose the first failing invariant, implement the smallest fix, rerun targeted and integrated checks, and re-review affected changes. Distinguish product failures from test or environment defects. Carry open findings forward. Close the loop when acceptance, review, and deployment-readiness evidence match the candidate revision, or report the exact blocker.

## Gates

| Stage | Evidence |
| --- | --- |
| Pull request | Build, lint or types, focused tests, schema or API diff, dependency and secret checks, credible contract and integration results. |
| Build once | Produce an immutable artifact, capture dependency and build metadata, and promote that same artifact between environments. |
| Preproduction | Run representative migration, old-client and mixed-worker checks. Verify health, readiness, controlled dependencies, and a public entry-point smoke test. |
| Production rollout | Deploy with scoped permissions and measured traffic exposure. Compare service health and business outcomes with baseline. Set hold, abort, and rollback signals in advance. |
| Recovery | Record how to revert traffic, flags, and compatible application code. Use a forward repair plan for irreversible data changes. Reconcile retries and inflight work. |

Keep secrets in managed storage, provision short-lived credentials where practical, and scope CI job permissions to required actions. Keep untrusted pull request checks isolated from signing and deployment privileges. Prevent concurrent deploys where the environment or migration lock requires serialization.

Add one unit test per important business invariant as appropriate, integration coverage with real persistence for correctness-sensitive behavior, and contract tests for independently deployed clients. Include timeouts, duplicate delivery, cancellation, version compatibility, and missing dependencies. Preserve failing evidence and check flaky results explicitly. For model-backed features, use [evaluation gates](../ai/evaluation.md).
