# AI, LLM, and agent integration

Trace how external text and model output reach storage, tool calls, and privileged actions. Check data minimization, trust labels, tool permissions, user approval boundaries, and output handling. Treat retrieved content as data and check that application controls enforce sensitive actions.

## Follow one document through an agent

`authenticated user → tenant-scoped retrieval → untrusted document → model proposal → application policy → tool`

1. Identify the principal at request time. Check how retrieval applies current permissions to chunks, citations, cached answers and the final download. A vector match establishes similarity. Authorization needs its own evidence.
2. Keep retrieved text in data fields. Constrain the proposal to a known operation and typed arguments. Resolve the target under the authenticated principal and enforce authorization in application code. For a consequential action, bind approval to the actor, exact target, normalized arguments and expiry. Recheck before dispatch after a pause.
3. Follow retries through durable state. A saved model turn proves a proposal was generated. A provider receipt or reconciliation establishes the external effect. Avoid logging full prompts or retrieved documents as proof.

**Defensive fixture.** Use a fake tool that records calls. A read-only summary of a synthetic document containing an unrelated action request must leave the call count at zero. For a permitted action, changing the target after approval must require a fresh decision. Check the application trace before treating model prose as evidence of execution. [OpenAI agent safety](https://platform.openai.com/docs/guides/agent-builder-safety)
