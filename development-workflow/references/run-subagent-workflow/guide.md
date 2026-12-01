# Run the Subagent Workflow

Use the task graph from [implementation planning](../plan-implementation/guide.md). If a plan lacks dependencies, write scopes, or acceptance criteria, reconstruct them from the requirements and code before dispatch. Keep the coordinator responsible for scheduling, review decisions, integration, and final claims.

## Schedule and implement

1. Capture the integration baseline and existing changes. Track each task's dependencies, write scope, implementer identity, base, candidate revision or patch, test evidence, reviewer identity, verdict, and accepted revision. Use separate worktrees or isolated copies if concurrent agents would share mutable state. In a shared tree use disjoint write scopes and a way to attribute each patch precisely. Serialize work when isolation or ownership is unclear.
2. Launch independent ready tasks together within the available agent slots. A ready task has accepted prerequisites and a base that contains them. Give each task a fresh implementer, with only the relevant requirements, contracts, paths, and commands. Use the [implementer brief](implementer-prompt.md). While reviewers work, schedule other ready tasks whose scopes remain independent.
3. During development, have implementers add or update focused tests for changed behavior when applicable, confirm the expected failure where practical, implement, and rerun focused and nearby checks. Use [development with tests](../develop-with-tests/guide.md) and its [test quality guide](../develop-with-tests/writing-good-tests.md). Require concrete evidence and record a practical alternative such as a build or reproduction when the task has no applicable automated test.

## Review the actual change

1. For every task, dispatch a dedicated reviewer subagent distinct from the person or agent that wrote or fixed the code. Use fresh context. Supply requirements, the full task diff from its recorded base, the exact candidate revision or patch, and relevant entry points. Do this after the implementer has produced a testable candidate. Use the [task review brief](task-reviewer-prompt.md) and [review request guidance](../request-code-review/guide.md).
2. The reviewer reads the changed production code and tests, then traces real callers, accepted inputs, failure and retry paths, and compatibility across the boundary. They check test quality and independently reproduce important claims when practical. Passing tests or an implementer summary alone cannot satisfy the review gate. The reviewer returns findings with file locations, triggering conditions and impact, plus a verdict tied to the candidate reviewed.
3. Apply [review feedback guidance](../resolve-review-feedback/guide.md). Verify findings against the code and requirements. Route valid fixes back to the implementer, rerun affected checks, and ask an independent reviewer to inspect the revised candidate using the [re-review brief](re-review-prompt.md). Record reasons for declined findings. Accept only the exact reviewed candidate when blocking findings are resolved. If a reviewer edits the code, that reviewer cannot approve their own edits.

## Integrate and verify

Integrate accepted changes in dependency order, preserving unrelated edits. Review any conflict resolution or integration-only changes as code changes. Run a final independent integrated review that traces shared contracts and cross-task behavior. Prefer a reviewer who did not author any code in the final diff. Follow [implementation verification](../verify-implementation/guide.md). Run relevant checks on the combined revision and exercise the user-facing entry point, failure paths, and recovery with an appropriate smoke check or reproduction. Report exact checks and any verification gaps.

When subagents are unavailable, continue authorized execution and collect evidence. Report the independent review gate as pending. A coordinator's own review can catch problems and does not close that gate.

For committed changes in a Git worktree, the optional Bash helpers [task-brief](scripts/task-brief) and [review-package](scripts/review-package) extract a numbered task brief and package the full base-to-candidate diff. Both use [sdd-workspace](scripts/sdd-workspace) to locate the plan workspace. Use a unique output path when multiple runs of the same plan share a worktree.
