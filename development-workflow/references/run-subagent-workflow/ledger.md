# Check a workflow ledger

Use this optional format for a long plan or interrupted run. Keep one coordinator as writer. [verify-ledger.mjs](scripts/verify-ledger.mjs) reads a JSON file with Node.js 20 or newer, prints JSON and leaves the workspace alone. A project tracker or a manual record can carry the same evidence.

## Resume without skipping work

1. Locate the [workspace for this plan and run](guide.md#optional-bash-helpers). Compare the current requirements, task graph and working tree with the saved baseline. Reconcile new files and user edits before relying on a saved state.
2. Start with the tasks in dependency order. Use stable IDs. Give each dependency a `null` value until its reviewed candidate is known. Replace the example baseline with the actual starting revision.

```json
{
  "version": 1,
  "baseline": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "tasks": [
    { "id": "api", "dependsOn": {} },
    { "id": "ui", "dependsOn": { "api": null } }
  ]
}
```

3. Run `node "$scripts/verify-ledger.mjs" --resume "$workspace/ledger.json"`. This example reports `api` ready and `ui` blocked. A valid snapshot exits 0 with `complete: false`. For `in-progress` work, confirm ownership before restarting. Resolve failed checks, missing checks or outstanding review feedback at the recorded candidate.
4. Before starting a task, replace every dependency's `null` with its accepted candidate and set the task's `base`. Verify the base contains the prerequisites, for example with [git merge-base --is-ancestor](https://git-scm.com/docs/git-merge-base) for each committed dependency. For rebased or applied patches, inspect the resulting diff and contracts directly.

## Record review and integration

Use full lowercase commit IDs or a SHA-256 digest of a fixed patch including new files. Record all authors and fixers under stable identities. Checks include their exact candidate, combined pass status and command results. Review records identify the reviewed base and candidate, independent reviewer and verdict. Use `approved` only after blocking findings are resolved. Other verdicts are `changes-requested` and `insufficient-evidence`.

This one-task example uses illustrative IDs. The integration can use the same commit as the task. It needs its own review of the combined behavior and entry-point evidence.

```json
{
  "version": 1,
  "baseline": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "tasks": [{
    "id": "api",
    "dependsOn": {},
    "base": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "authors": ["api-owner"],
    "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "checks": {
      "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "passed": true,
      "evidence": "node --test test/api.test.mjs passed 6 of 6"
    },
    "review": {
      "base": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "reviewer": "task-reviewer",
      "verdict": "approved"
    }
  }],
  "integration": {
    "includes": { "api": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
    "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "authors": [],
    "checks": {
      "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "passed": true,
      "evidence": "node --test passed 19 of 19",
      "smoke": "GET /items returned 200 and the seeded item"
    },
    "review": {
      "base": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "reviewer": "integration-reviewer",
      "verdict": "approved"
    }
  }
}
```

Add `integration` only after every task is accepted. Include every accepted ID and candidate exactly once. List additional integration authors and conflict resolvers in `integration.authors`. The integrated reviewer must be independent of these contributors and all task authors.

## Confirm the actual revision

Independently obtain the combined revision, for example with [git rev-parse --verify HEAD](https://git-scm.com/docs/git-rev-parse) for a clean committed candidate. For uncommitted work, recompute the fixed patch digest. Run `node "$scripts/verify-ledger.mjs" "$workspace/ledger.json" "$revision"`.

- Exit 0 with `complete: true` means the declared evidence matches that revision.
- Exit 1 means checks, review or integration remain pending.
- Exit 2 indicates invalid, inconsistent or stale data, a read failure or incorrect arguments. Read the JSON error and reconcile the record.

After a fix, retain the prior evidence in history, replace the candidate and obtain fresh checks and review. Revalidate dependent tasks and integration before restoring their records. A changed review base also requires a fresh review. This follows the principle behind [dismissing stale approvals](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). The verifier checks declared relationships only. Inspect the actual diff, verify identities and ancestry, and run the [final checks](../verify-implementation/guide.md) yourself.
