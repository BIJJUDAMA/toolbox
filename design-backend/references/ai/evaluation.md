# AI evaluation, observability, and rollout

Define the target behavior before choosing metrics. Build representative labeled or otherwise replayable cases from consented, sanitized data, synthetic edge cases, and incident regressions. Split development and held-out evaluation. Include critical slices such as language, channel, authorization, noisy audio, stale retrieval, long input, missing tools, and fallback conditions.

| Layer | Measure |
| --- | --- |
| Deterministic contracts | Schema conformance, citations resolving to allowed sources, action authorization, state transitions, and idempotency. |
| Retrieval and generation | Recall or ranking against labeled evidence, answer grounding, helpful abstention, and task-specific quality. |
| Agent and voice | Completed task, tool choice, invalid actions, interruptions, fidelity to approval and cancellation, timeout, and cost per outcome. |
| Operation | Request success, tail delay, time to first token or audio, queue age, retries, and model, prompt and index versions. |

Use deterministic assertions for machine-checkable invariants. Calibrate sampled human or model judgments against labeled examples, compare matched baseline and candidate runs, and report uncertainty when runs are stochastic. Evaluate both aggregate and per-slice deltas. Keep private evaluation examples and grader configuration out of the candidate's working context.

Run a fast CI subset, then wider evaluation before promotion. Shadow only where policy permits and side effects are suppressed. Canary on bounded traffic and compare quality, latency, and cost over a defined window. Gate on absolute limits and regression tolerances where meaningful. Preserve a known-good model, prompt, and index configuration and confirm rollback compatibility. Use redacted traces and explicit retention to diagnose failures.
