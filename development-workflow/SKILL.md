---
name: development-workflow
description: Plan, implement, independently review, and verify multi-step software changes. Use for implementation plans, parallel subagent tasks, tests during development, code review, and verification of integrated behavior.
---

# Development Workflow

Start at the stage the user requested. For an end-to-end implementation, follow the stages below and carry acceptance criteria, candidate revisions, and evidence forward.

1. **Plan.** Turn requirements into testable tasks with dependencies, owned files, stable contracts, and acceptance criteria. Group independent tasks so they can run in parallel. For a planning-only request, deliver the plan. [Implementation planning](references/plan-implementation/guide.md)
2. **Execute.** Verify the baseline and dispatch ready tasks with disjoint write scopes or isolated worktrees. Keep one coordinator responsible for dependencies, integration, and acceptance. If delegation is unavailable, continue authorized work and record independent review as pending. [Subagent workflow](references/run-subagent-workflow/guide.md) · [Existing plans](references/execute-plan/guide.md) · [Parallel dispatch](references/dispatch-parallel-agents/guide.md)
3. **Test during implementation.** Exercise the changed behavior through its normal entry point. Where practical, reproduce the expected failure on the baseline and rerun focused and nearby checks after the change. Record exact commands and results. [Development with tests](references/develop-with-tests/guide.md)
4. **Review independently.** Assign each candidate to a dedicated reviewer who did not write or fix it. Have the reviewer inspect the full diff, trace callers and failure paths, and reproduce critical behavior where practical. Passing tests alone do not close review. Verify findings, route fixes to the implementer, and obtain independent re-review on the revised candidate. [Request code review](references/request-code-review/guide.md) · [Resolve review feedback](references/resolve-review-feedback/guide.md)
5. **Integrate and verify.** Integrate accepted tasks in dependency order. Review the combined change independently and run final checks against the integrated revision, including a public entry-point smoke check or equivalent reproduction. Report observed results and any evidence gaps. [Verify implementation](references/verify-implementation/guide.md)
