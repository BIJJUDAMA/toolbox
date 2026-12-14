# Resource limits and availability

Review configured size limits, timeouts, queue capacity, bounded concurrency, backpressure, cancellation, and retry budgets. Follow failure paths to check resource release. Record environmental capacity assumptions separately from the controls shown in source.

For a worker pool, compare admitted jobs, active claims, queue age and retry attempts with the configured budget. Model a dependency timeout with a stub. Confirm that cancellation releases the slot and retries stop at the deadline. Look for a shared client policy before concluding that a handler has unlimited retries. [Google SRE on cascading failures](https://sre.google/sre-book/addressing-cascading-failures/)
