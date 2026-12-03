# Findings and reporting

Use the report format the user requested. For a full audit, include scope and reviewed revision, summary, prioritized findings, source evidence, mitigations, coverage, and unresolved checks. Record one entry per root cause.

| Field | What to record |
| --- | --- |
| ID and status | Stable ID and confirmed, needs validation, or rejected. |
| Boundary and location | Intended control, affected role or resource, and repository-relative file and line. |
| Evidence | Concise source trace, verified conditions, and independent review result if available. |
| Impact and severity | Concrete consequence and justified severity for a confirmed finding. |
| Remediation | Smallest effective source change and the invariant a regression test should assert. |
| Limitation | Missing fact and owner verification required for unresolved claims. |

Cross-check every confirmed claim against the source and every reported surface against the ledger. Keep sensitive details out of the report and avoid counting unresolved or deferred work as complete. The Markdown table is the reporting contract. JSON or other artifacts can be derived from it when requested.
