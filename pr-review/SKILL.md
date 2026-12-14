---
name: pr-review
description: Review GitHub pull requests and large commit series against repository contracts. Use for initial review, re-review after fixes, independent reproductions, and preparing or submitting an explicitly authorized review.
---

# Pull Request Review

Report what the current revision changes, which findings are reproducible, and whether any should block merge. This skill is standalone. Use the independent review and verification stages of `development-workflow` when available.

## Establish the review baseline

- Read the PR description, base and head commits, commit list, review submissions, inline threads, and conversation comments. Record the full head SHA. Fetch the PR ref and the relevant base. Keep the user's checkout and local changes intact. Use a detached worktree for local runs when the PR head differs from the checkout.
- For a first review, inspect the full merge-base diff and its affected callers. For a re-review, compare the last reviewed head with the current head, map every previous finding and author response, and inspect the affected paths for regressions. If the base advanced, check the integration delta and call out any merge conflict or dependency. If PR history was rewritten, review the new head against its current merge base and reconcile it with the earlier findings.
- Identify the PR's stated scope, repository requirements, canonical contracts, fixtures, and reproducible baseline checks. Confirm which document has precedence. Distinguish work promised by the PR from planned work or behavior owned by another component.

## Parallel review and independent verification

- Size the review by affected behavior. A documentation or trivial change needs one focused pass. For an ordinary feature, use one independent reviewer. Split cross-service work by contract and add integrated review for architectural changes. Require independent verification of material security or data-loss claims even for a tiny diff.
- Reuse evidence from Development Workflow only when the base, candidate, requirements, covered paths and independence match. Record what still needs review. A delegated reviewer returns findings to the coordinator and avoids nested dispatch.
- When delegation is authorized and useful, use `antigravity-method` with `agy` or native subagents. Respect an explicit delegation request. If an independent pass is unavailable, continue locally and disclose the gap. Track reviewer count, elapsed time and reported usage when comparing policies.
- For a large review, assign parallel read-only passes by subsystem or concern. Useful splits include public entry points and protocol behavior, data validation and error handling, and integration, tests, and packaging. Overlap is useful around boundaries. Give each reviewer the pinned revision, paths, relevant contracts, permitted actions, and expected evidence. Keep concurrency within available resources.
- Ask each reviewer to run ordinary local cases through the affected entry point when practical. A finding should identify the condition, expected behavior, actual output or state, impact, exact code locations, and supporting contract or requirement. Ask for a concise rerunnable procedure. Label source-only or environment-dependent observations.
- Give reproducible candidates to an independent reviewer who neither authored the change nor produced the original finding. Have them rerun the case from the pinned revision and verify the contract independently. Compare with the base when needed to distinguish a new regression from an existing failure. Resolve disagreements about scope, evidence, and severity before using a candidate as a blocker.
- Run the relevant tests and static checks, plus a wider suite when the change warrants it. Capture commands, exit status, and counts. Report unavailable environments, skipped cases, and baseline failures. Existing passing tests can coexist with a reproduced defect.
- Recheck the PR head before finalizing. If it moved, review the new commits and rerun the affected checks, including earlier fixes in touched paths. Until then, report findings as pinned to the older head and hold the current verdict or publish-ready draft. If independent verification is unavailable, state what is pending.

## Report the result

- Lead with the verdict and reviewed SHA. For a re-review, state which earlier findings are fixed and which remain. Put merge blockers first, then smaller fixes and follow-ups. Tie severity to concrete impact and likelihood. Keep expected trade-offs and work outside the PR's scope out of the blocker list.
- For each material finding, give the smallest useful reproduction, actual and expected behavior, and a practical fix or regression assertion. Anchor GitHub source and contract links to the reviewed commit, or to the applicable canonical docs revision. Mention useful passing checks and material coverage gaps.
- When asked for a dry run, show exactly what would be posted, including the review state and any inline comment text. For local evidence logs the user asks to maintain, follow their local-only instructions and keep excluded files out of commits.

## GitHub actions

- A request to review authorizes reading and reporting. Submit comments, approval, or requests for changes only with authorization for that action. Merging requires authorization to merge. Honor a requested dry run or approval checkpoint.
- Before a write, confirm the PR is open, the target head still matches the verified revision, and the review was not already posted. Bind the review and any requested merge to that revision where the tools support it. Recheck remote state after an ambiguous response before retrying to avoid duplicate reviews.
- Verify the submitted review state or merge result from GitHub and return its direct link. If a rule blocks a requested merge, report the specific blocker.
