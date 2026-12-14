---
name: development-workflow
description: Navigate an unfamiliar codebase, debug failures and regressions, plan and implement multi-step software changes, coordinate parallel tasks, test during development, review independently, and verify integrated behavior and requested delivery.
---

# Development Workflow

Start at the stage the user requested. For a codebase question, [trace one behavior](references/codebase-orientation/guide.md) and return the relevant entry points and evidence. For a defect, race or slowdown, [isolate the cause](references/systematic-debugging/guide.md) before choosing a fix. Preserve existing features and user edits throughout.

For an end-to-end implementation, carry acceptance criteria, candidate revisions and evidence across these stages.

1. **Plan.** Turn requirements into testable tasks with dependencies, owned files, stable contracts, and acceptance criteria. Group independent tasks so they can run in parallel. For a planning-only request, deliver the plan. [Implementation planning](references/plan-implementation/guide.md)
2. **Execute.** Verify the baseline. When delegation is authorized, dispatch ready tasks with disjoint write scopes or isolated worktrees. Keep one coordinator responsible for dependencies, integration and acceptance. If delegation is unavailable or out of scope, continue authorized work and record missing independent review as pending. [Subagent workflow](references/run-subagent-workflow/guide.md) · [Existing plans](references/execute-plan/guide.md) · [Parallel dispatch](references/dispatch-parallel-agents/guide.md) · [Optional ledger](references/run-subagent-workflow/ledger.md)
3. **Test during implementation.** Exercise the changed behavior through its normal entry point. Where practical, reproduce the expected failure on the baseline and rerun focused and nearby checks after the change. Record exact commands and results. [Development with tests](references/develop-with-tests/guide.md)
4. **Review independently.** Each candidate needs a dedicated reviewer who did not write or fix it. Have the reviewer inspect the full diff, trace callers and failure paths, and reproduce critical behavior where practical. Passing tests alone do not close review. Verify findings, route fixes to the implementer, and obtain independent re-review on the revised candidate. [Request code review](references/request-code-review/guide.md) · [Resolve review feedback](references/resolve-review-feedback/guide.md)
5. **Integrate and verify.** Integrate accepted tasks in dependency order. Review the combined change independently and run final checks against the integrated revision, including a public entry-point smoke check or equivalent reproduction. Report observed results and any evidence gaps. [Verify implementation](references/verify-implementation/guide.md)

For a review-only request, inspect the supplied change and report findings. Use `pr-review` for PR history and threads or `security-audit` for defensive coverage when relevant and available. Reuse a qualifying independent review for its exact scope, base and candidate. Preserve the final integrated review. Reviewers do not recursively dispatch this workflow.

For [requested delivery](references/verify-implementation/delivery.md), follow repository history and group small commits by feature. Push only when requested, confirm the remote revision and follow applicable checks to completion.
