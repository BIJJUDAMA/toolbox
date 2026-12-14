# Deliver the requested change

Match the requested endpoint. A plan, review or local edit can finish without a commit. A request to commit stops at the local commit unless the user also requests a push. Keep publication, PR submission and deployment within the authorized scope.

## Make each commit coherent

1. Inspect repository instructions, recent subjects with `git log -10 --format=%s`, and current changes with `git status --short`, `git diff` and `git diff --cached`. Preserve staged, unstaged and untracked user work. Keep existing features available unless the requested change explicitly replaces them.
2. Prefer one feature or fix per atomic commit, usually 2–5 paths when that keeps implementation, tests and related documentation together. Follow repository history for subject style and grouping. Keep an indivisible migration or generated update together even if it spans more paths.
3. Stage only owned paths or hunks. With mixed staged work, isolate the intended change before committing. Check the entire proposed [staged diff](https://git-scm.com/docs/git-diff), run `git diff --cached --check` and exercise the checks that prove this commit works. A [path-limited commit](https://git-scm.com/docs/git-commit) can include unstaged edits to the named files. Inspect the resulting commit and compare remaining local changes with the starting state.
4. Run [integrated verification](guide.md) on the final candidate. If hooks, conflict resolution or a later edit changed it, refresh the affected checks and independent review.

## Push only when requested

Confirm the intended remote, branch, complete outgoing range and reviewed revision. Use an explicit [push refspec](https://git-scm.com/docs/git-push) for the one destination. A rejected push calls for inspecting the new remote state and reconciling it within scope. Preserve other contributors' history.

For a branch push, use a nonempty verified full SHA as the source. With a remote that fetches and pushes to the same repository, the following Bash commands pin the source and query the destination.

```bash
sha=$(git rev-parse --verify 'HEAD^{commit}') &&
  test "$sha" = "$reviewed_sha" &&
  git push "$remote" "$sha:refs/heads/$branch" &&
  git ls-remote --exit-code "$remote" "refs/heads/$branch"
```

Compare both columns from [git ls-remote](https://git-scm.com/docs/git-ls-remote) with the full SHA and exact destination ref. If the push URL differs, query the actual push destination directly. Avoid printing credentials. If the ref moved, identify the current tip and check whether it contains the intended commit before deciding what remains.

## Follow GitHub Actions to completion

Inspect workflow triggers and required checks for the destination. Use the connected GitHub tools or GitHub CLI for the target repository. For a push, list runs for the exact SHA and branch, for example with [gh run list](https://cli.github.com/manual/gh_run_list).

```bash
gh run list --repo "$repo" --commit "$sha" --branch "$branch" --event push \
  --limit 100 --json databaseId,workflowName,headSha,status,conclusion,url
```

- Match every expected workflow and the latest attempt. Check for delayed starts and follow-up workflows, including other applicable events. An empty list can mean missing access, registration delay or [trigger filters](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax). For PRs, also verify required checks against the correct [head or merge revision](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request).
- Follow pending runs through completion with [gh run watch](https://cli.github.com/manual/gh_run_watch) using `gh run watch "$run_id" --repo "$repo" --exit-status`, or poll the run and its jobs. Confirm the terminal conclusion and each required check. Distinguish skipped, cancelled, blocked and inaccessible checks from successful checks.
- For failures, inspect [gh run view](https://cli.github.com/manual/gh_run_view) with `gh run view "$run_id" --repo "$repo" --log-failed`. Reproduce the cause, fix in-scope defects, retest and refresh independent review. Deliver the corrected commit within the original authorization. Verify the new remote SHA and follow its checks again. For external blockers, report the affected job, run link and remaining gap.

Return the commit IDs, verified remote ref, applicable run links and outcomes, and any unverified behavior. If no workflows apply, say how you established that.
