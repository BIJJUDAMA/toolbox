---
name: security-audit
description: Perform defensive, source-first security audits of code and configuration. Map trust boundaries, review security controls, report evidence and coverage gaps, and recommend fixes.
---

# Security Audit

For a specific question or change, review the affected source and callers using only the relevant references. For a full audit, scope the target and revision, plan coverage, inspect the code and configuration, validate source claims independently, and deliver a report.

Review source, configuration, and existing evidence supplied by the owner. Keep findings tied to the trust boundary and the code that enforces it. Report material assumptions and unresolved evidence as needs validation.

## Workflow

1. **Scope and map.** Record the target revision, boundaries, review profile, and coverage units. [Plan the audit](references/workflow/plan.md)
2. **Review controls.** Trace entry points, authorization, sensitive data, and the expected behavior through the relevant source. Use the applicable domain guides. [Review the source](references/workflow/review.md) · [Domain guides](references/domains/index.md)
3. **Verify and report.** Seek an independent defensive review when available. Check that every finding cites the code and identifies a fix. Report coverage and limitations with the findings. [Evidence and reporting](references/workflow/report.md)

For a scoped implementation review, give the coordinator the exact revision, control verified, supporting source and remaining assumptions. Reuse evidence only for that boundary and revision. For an authenticated retrieval flow, connect [request authorization](references/domains/web-and-auth.md), [tenant storage](references/domains/data-isolation.md) and [agent tool decisions](references/domains/ai-and-llm.md).
