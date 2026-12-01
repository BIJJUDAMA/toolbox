# Plan Implementation

Read the requirements, relevant repository instructions, and existing entry points and tests. Map each requirement to an observable result and identify the files, contracts, and shared state it touches. Use the project's plan location, or `docs/plans/YYYY-MM-DD-feature.md` when a plan file is requested or needed for execution.

## Decompose for parallel implementation

- Give each task a deliverable one implementer can build, test, and hand to an independent reviewer. Combine setup with its consumer when both need to change together.
- Draw the dependency graph before assigning waves. If two tasks would edit the same file, migration sequence, lockfile, fixture, or mutable environment, assign one owner or sequence them. Freeze a shared interface in an earlier task when the consumers can then work independently. Record exact input and output contracts, including failure behavior.
- Make independent tasks ready together when that reduces the critical path. Add an explicit integration task for wiring and cross-task behavior. Record prerequisites by task ID so the executor can start a task as soon as they are accepted.
- Check for cycles, overlapping ownership, uncovered requirements, and verification that only exercises a helper. Use commands and paths taken from the repository and explain expected results.

## Plan structure

Start with the goal, source requirements, architecture, repository constraints, and baseline verification. List expected execution batches and integration checks. Use this structure for each task. Fill it with actual repository paths, contracts, and commands.

```markdown
### Task 1: Concrete deliverable

**Depends on:** None
**Write scope:** Production and test paths owned by this task
**Contracts:** Inputs, outputs, errors, state and compatibility requirements
**Acceptance:** Observable behavior and important failure cases

- [ ] Capture baseline and add or update focused tests for changed behavior.
- [ ] Run the focused test and confirm the expected failure where applicable.
- [ ] Implement through the real entry point and rerun focused and nearby tests.
- [ ] Request independent review of the complete change and resolve findings.
- [ ] Record the accepted revision and evidence.
```

Use [the plan review checklist](plan-document-reviewer-prompt.md) to check the handoff. A planning request ends with the plan. When implementation is authorized, hand the plan and requirements to [the subagent workflow](../run-subagent-workflow/guide.md) and continue.
