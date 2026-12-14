# Trace a behavior through an unfamiliar codebase

Start with a question a caller could answer. For example, “When an import fails halfway through, which rows stay visible after retry?” For an explanation request, finish with the answer and its evidence. For a change, carry the map into [planning](../plan-implementation/guide.md).

## Find the active path

1. Read the repository and directory instructions, then inspect the branch, revision and local changes. Distinguish staged changes, unstaged edits and new files. Preserve all three. Identify the relevant workspace or package in a monorepo.
2. Find the command a user or CI actually runs. Follow a package export, CLI binding, route registration, consumer subscription or UI event into the implementation. Check which build target, feature flag or environment selects that path. If the exported file is generated, locate the source and generation command.
3. Search for a distinctive option, error message or contract field using [git grep](https://git-scm.com/docs/git-grep) or the project index. Include relevant untracked work separately. Follow references from actual callers, read one adjacent implementation and locate tests or fixtures that assert observable effects.
4. Trace a successful input and one meaningful failure through validation, state changes, persistence, external calls and cleanup. Identify who owns each transition, where retries start and what a caller observes. Check alternate consumers before changing shared behavior.

## Test your map

Run the smallest safe public example or existing focused test. Use disposable data for writes. Compare observed behavior with the documented contract and the code. Where a prior decision is unclear, inspect the relevant file history and the change that introduced the behavior. Label paths inferred from source and any environment you could not exercise.

An example map for the failed import question might look like this.

| Boundary | Evidence to find | Consequence |
| --- | --- | --- |
| CLI to importer | Flag parsing, exit code, integration test | A retry must surface the same input error. |
| Importer to store | Transaction scope, per-batch commit, unique key | Earlier batches may be visible before the failing row. |
| Store to caller | Query filters, retry policy, fixture with duplicates | Test visible rows and duplicate counts after retry. |

Return the confirmed path with file and symbol references, the controlling contract, the command and outcome, and any remaining uncertainty. For a proposed change, identify the smallest edit points, compatibility cases and checks that would catch a regression. Stop expanding the map once these are clear.
