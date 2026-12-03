# Model serving and inference

Select the smallest qualified model by an evaluation set covering task accuracy, structured output, tools, latency, cost, and failure handling. Compare managed endpoints and self-hosting against data residency, deployment effort, capacity variability, and operational control. Pin model and prompt versions where the provider permits. Validate structured outputs at runtime regardless of generation options.

## Capacity and routing

- Budget request rate, average and tail input/output tokens, concurrency, time to first token, decode speed, and cost per successful task. Model provider limits separately from your service's capacity.
- Use request deadlines and per-tenant admission controls. Distinguish retryable throttles and outages from invalid inputs and policy denials. Route fallbacks only to alternatives qualified for the feature, tool schemas, data handling, and operating budget.
- For self-hosted inference, measure prefill and decode separately. Compare batching, cache reuse, quantization and parallelism with realistic sequence lengths. Watch GPU memory, queue time, batch efficiency, and cold starts. Use measured quality across task slices before changing model precision or adapters.
- Scope prompt or semantic caches by tenant, access rights, versions, and freshness. Recheck access on cache reads. Avoid sharing semantic response caches across different authorization contexts.
- Treat model artifacts, datasets, tokenizer, and serving configuration as versioned releases. Fine-tune or distill only when baseline evals show a stable task gap or cost opportunity. Track training data rights, isolation and deletion. Deploy with held-out checks and compatible fallback.

Keep heavy media work off the synchronous path when the product permits. Store private media separately, model render/transcode jobs as resumable operations, and verify output type and accessibility. Use [evaluation gates](evaluation.md) to measure quality and cost under rollout.
