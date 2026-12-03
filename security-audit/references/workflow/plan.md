# Scope and coverage

Record the target, revision and dirty state, intended actor roles, approved paths, exclusions, and evidence available. Map entry points, protected resources, trust boundaries, deployment assumptions, and the files that enforce the controls. Seed a coverage ledger with one identifiable row per surface and control, with columns for status, evidence, and limitations.

| Profile | Coverage |
| --- | --- |
| Quick | Prioritize high-impact boundaries and state what the review sampled. |
| Standard | Trace controls across each in-scope surface and check the ledger for gaps. |
| Deep | Split coverage by subsystem and lifecycle state. Independently verify significant findings and reconcile omissions before reporting. |

Use `planned`, `reviewed`, `needs_validation`, `deferred`, and `out_of_scope` for coverage. Prior findings can inform priority. Compare current code with the earlier source snapshot before relying on prior evidence. Never count exclusions or missing evidence as coverage.
