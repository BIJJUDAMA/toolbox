# Defensive source review

Start with the expected security invariant. Trace caller identity, resource identity, transformations, and the final decision point. Read both normal and failure paths. Check default behavior, cleanup, and consistency across alternate callers. Inspect the [relevant domain guides](../domains/index.md) based on the mapped surfaces.

A candidate names the expected control, affected role or resource, source locations, and the consequence established by the trace. Review existing tests, safe owner-provided evidence, and resolved configuration if available. Keep the work to source inspection, control verification, and remediation guidance. If the conclusion depends on an external configuration or execution result, identify the missing fact and what the owner needs to confirm.

Ask an independent defensive reviewer, when available, to trace material candidates from the original evidence. Resolve differences before publishing a finding. Record agreement, remaining uncertainty, and the inputs used to verify the source claim.
