# Run the Subagent Workflow

Use the task graph from [implementation planning](../plan-implementation/guide.md). If a plan lacks dependencies, write scopes, or acceptance criteria, reconstruct them from the requirements and code before dispatch. Keep one coordinator responsible for scheduling, review decisions, integration, and final claims.

Apply the dispatch steps only when the user's request and active instructions permit delegation. With no permission or capacity, work locally in dependency order, keep unreviewed results provisional and report the independent gates as pending. Never claim approval for your own work. Keep unrelated authorized work moving. An implementer or reviewer works within their assignment and does not start another review team.

## Schedule and implement

1. Capture the integration baseline and existing changes. Track each task's dependencies, write scope, implementer and fixer identities, base, candidate revision or patch, test evidence, reviewer identity, verdict, and accepted revision. Use the project's records or the optional [JSON ledger and resume check](ledger.md). Use separate worktrees or isolated copies if concurrent agents would share mutable state. In a shared tree use disjoint write scopes and a way to attribute each patch precisely. Serialize work when isolation or ownership is unclear.
2. Launch independent ready tasks together within the available agent slots. A ready task has accepted prerequisites and a base that contains them. Give each task a fresh implementer, with only the relevant requirements, contracts, paths, and commands. Use the [implementer brief](implementer-prompt.md). While reviewers work, schedule other ready tasks whose scopes remain independent.
3. During development, have implementers add or update focused tests for changed behavior when applicable, confirm the expected failure where practical, implement, and rerun focused and nearby checks. Use [development with tests](../develop-with-tests/guide.md) and its [test quality guide](../develop-with-tests/writing-good-tests.md). Require concrete evidence and record a practical alternative such as a build or reproduction when the task has no applicable automated test.

## Review the actual change

1. For every task, dispatch a dedicated reviewer subagent distinct from the person or agent that wrote or fixed the code. Use fresh context. Supply requirements, the full task diff from its recorded base, the exact candidate revision or patch, and relevant entry points. Do this after the implementer has produced a testable candidate. Use the [task review brief](task-reviewer-prompt.md) and [review request guidance](../request-code-review/guide.md).
2. The reviewer reads the changed production code and tests, then traces real callers, accepted inputs, failure and retry paths, and compatibility across the boundary. They check test quality and independently reproduce important claims when practical. Passing tests or an implementer summary alone cannot satisfy the review gate. The reviewer returns findings with file locations, triggering conditions and impact, plus a verdict tied to the candidate reviewed.
3. Apply [review feedback guidance](../resolve-review-feedback/guide.md). Verify findings against the code and requirements. Route valid fixes back to the implementer, rerun affected checks, and ask an independent reviewer to inspect the revised candidate using the [re-review brief](re-review-prompt.md). Record reasons for declined findings. Accept only the exact reviewed candidate when blocking findings are resolved. If a reviewer edits the code, that reviewer cannot approve their own edits.

## Integrate and verify

Integrate accepted changes in dependency order, preserving unrelated edits. Review conflict resolutions and integration-only changes as code changes. Obtain a final independent review of the complete integrated revision, including shared contracts and cross-task behavior. Its reviewer must be independent of all authors and fixers of the combined change. Follow [implementation verification](../verify-implementation/guide.md). Run relevant checks on the combined revision and exercise the user-facing entry point, failure paths, and recovery with an appropriate smoke check or reproduction. Report exact checks and any verification gaps.

## Optional Bash helpers

From a Git worktree, point `scripts` at this guide's `scripts` directory. [task-brief](scripts/task-brief) extracts a numbered Markdown task. For committed work, [review-package](scripts/review-package) records the resolved full commit IDs and the entire base-to-candidate range. Both still accept an explicit output file as their last argument.

```bash
export SDD_RUN_ID=first-pass   # optional, reuse this value to resume
workspace=$("$scripts/sdd-workspace" "$plan")
"$scripts/task-brief" "$plan" 1
"$scripts/review-package" "$plan" "$base" "$candidate"
```

[sdd-workspace](scripts/sdd-workspace) uses [git hash-object](https://git-scm.com/docs/git-hash-object) on the physical plan path and run ID. Plans with identical filenames in different directories get distinct workspaces under `.workflow/sdd/`. Editing a plan in place retains its directory. To run it twice in one worktree, export distinct IDs in the two shells and choose distinct explicit outputs if overriding defaults. An unset ID keeps a stable default. Old basename-only folders remain untouched. Verify the plan, base and candidate before carrying over any evidence.
