# Request Code Review

For an implementation, arrange an independent review of each candidate. Delegate only when authorized. If an independent reviewer is unavailable, continue the authorized work, run local checks and leave the gate pending. For a review-only request, inspect the requested scope yourself and return findings. A reviewer does not launch a second review team.

Reuse a completed review when it covers the same requirements, scope, base, candidate and independence criteria. For PR history and threads, use `pr-review` when available. For a defensive source audit, use `security-audit` when available. Give specialists the relevant boundary and fold their evidence into the main review. A narrow pass leaves other paths open. Keep the final integrated review of cross-task behavior.

## When to Request Review

**Mandatory:**
- After each task in subagent-driven development
- After completing major feature
- Before merge to main

**Optional but valuable:**
- When stuck (fresh perspective)
- Before refactoring (baseline check)
- After fixing complex bug

## How to Request

**1. Identify the exact change.** Record the task base and candidate commit.

Use the base captured before implementation. For an uncommitted candidate, supply a fixed patch including new files and the exact baseline it applies to.

**2. Brief the independent reviewer.**

Select a dedicated reviewer who did not implement or fix the candidate. In an authorized subagent workflow, use a fresh read-only reviewer. Supply the full diff and fill the template at [code-reviewer.md](code-reviewer.md). Ask them to inspect actual code and callers in addition to evaluating test evidence. Give them the task context without forwarding private session history.

**Placeholders:**
- `[DESCRIPTION]` - Brief summary of what you built
- `[PLAN_OR_REQUIREMENTS]` - What it should do
- `[BASE_SHA]` - Starting commit
- `[HEAD_SHA]` - Ending commit

**3. Act on feedback:**
- Fix Critical issues immediately
- Fix Important issues before proceeding
- Note Minor issues for later
- Push back if reviewer is wrong (with reasoning)
- After a fix, rerun the affected checks and request [independent re-review](../run-subagent-workflow/re-review-prompt.md) on the revised candidate. Record the verdict against the actual base and candidate.

## Example

For a task adding an index repair function, send the requirements, the base saved before implementation and the pinned candidate. The reviewer finds that retrying an interrupted repair duplicates entries. Reproduce the failure and return it to the implementer. After the fix, provide the reviewer with both the fix diff and the full revised range. Record the new verdict and retry test before accepting dependent work.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I can approve my own fix" | A self-check can find defects. Only an independent reviewer can close the gate. |
| "The reviewer needs my whole session history to understand the change" | Hand it precisely crafted context, never your session's history. That keeps the reviewer on the work product, not your thought process. |

## Red Flags

**Never:**
- Skip review because "it's simple"
- Ignore Critical issues
- Proceed with unfixed Important issues
- Argue with valid technical feedback

**If reviewer wrong:**
- Push back with technical reasoning
- Show code/tests that prove it works
- Request clarification

See template at: [code-reviewer.md](code-reviewer.md)
