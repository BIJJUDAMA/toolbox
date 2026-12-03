---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up when less than 10% of the session context remains.
argument-hint: "What will the next session be used for?"
disable-model-invocation: true
---

# Handoff

When explicitly invoked, check the host's reported remaining session context. Run this workflow only when the remaining context is below 10%. If the host reports used tokens and a context limit, derive the remaining percentage from those values. If usage is unavailable, say so and leave the document untouched. A Markdown skill cannot observe the budget or invoke itself.

Once the threshold is met, reserve the remaining context for the handoff. Use any arguments to decide what the next agent needs first.

## Continuous handoff maintenance

Write `HANDOFF.md` into a session-specific writable directory inside the OS temporary directory. On Windows use `%TEMP%`. On other systems use `$TMPDIR`, falling back to `/tmp`. Update the same file on later eligible turns. Keep all 17 sections current before ending each eligible turn. Use “None” for a verified absence and “Unknown” for missing evidence.

Summarize the conversation for a fresh agent. Link existing specs, plans, ADRs, issues, commits, and diffs instead of duplicating them. Redact secrets, credentials, and personally identifiable information from prose, snippets, and references. Use project-relative paths where possible. Distinguish verified results from pending work.

## Required sections

1. Session Summary
2. Current Project State
3. Active Objective
4. Changes Made
5. Architectural / Design Decisions
6. Dependencies Added / Removed
7. Environment / Configuration Changes
8. Database / Schema Changes
9. API Contract Changes
10. Bugs Fixed
11. Known Issues / Blockers
12. TODO / Next Steps
13. Testing Status
14. Performance Notes
15. Important Context
16. Files Touched
17. Suggested Starting Point For Next Agent

Use the section names verbatim as Markdown headings in order. Under section 17, include the first actionable step and a **Suggested skills** subsection listing the skills the next agent should invoke through its Skill tool or equivalent. Give the user the saved path after checking all headings are present.
