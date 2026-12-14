# Isolate a failure before changing code

Start with the smallest observable mismatch. Record the affected revision, environment, command or request, expected result, actual result and frequency. Preserve a minimal sanitized input. Keep existing edits intact. For an active incident, separate authorized mitigation and recovery checks from the root-cause investigation.

## Run a discriminating experiment

1. Reproduce the symptom at the [real entry point](../codebase-orientation/guide.md). Check a neighboring successful input. Separate setup errors from the reported failure. If reproduction depends on unavailable data, report that limit and use the closest safe fixture.
2. Trace one failing and one successful execution to the first divergent boundary. Inspect inputs, outputs and state there. A stack trace points to where an error surfaced. Check where the bad value originated.
3. List the most plausible explanations. For each, predict an observation that would rule it out. Change one variable, collect the result, then update the next experiment. This follows [Google SRE's troubleshooting method](https://sre.google/sre-book/effective-troubleshooting/).
4. Reduce the case while preserving the failing condition. If a proposed fix only changes timing or masks an error, restore the test conditions and revisit the hypothesis. Keep a short record of ruled-out causes.

For example, after a timed-out save, duplicate records could come from a second request or a retry inside the worker. Count incoming request IDs and compare queue delivery IDs with committed writes. Replaying one delivery twice tests the worker independently from the network.

## Choose the relevant investigation

### Regression in a known range

Verify a known-good and known-bad revision with the same input, dependency set where compatible and test procedure. Check changes to configuration, data and generated assets alongside source. Use a disposable [detached worktree](https://git-scm.com/docs/git-worktree) for historical checkouts. Keep the reproduction script outside the changing tree.

With a reliable pass/fail predicate, run `git bisect start "$bad" "$good"` in that worktree, then `git bisect run "$probe"`. Have the probe return 0 for good, 1 for the exact regression and 125 for an untestable revision. Abort on unexpected infrastructure errors. Save `git bisect log` and run `git bisect reset` there even after an interrupted search. Recheck the boundary and inspect the diff. [Skipped revisions can leave multiple candidates](https://git-scm.com/docs/git-bisect). Avoid assigning blame from an ambiguous range.

### Intermittent failure or race

Record failures per attempt, seed, concurrency, clock source and resource ownership. Compare isolated, single-worker and parallel runs. Capture event ordering with correlation IDs. Look for shared fixtures, leaked state, delayed cleanup, cancellation and competing updates.

Force the suspected order with a barrier, a controlled clock or a paused dependency. For a lost update, pause both writers after reading, then release them in each order and assert the final invariant. Exercise cancellation and retry. Use the stack's race detector when available. A clean run covers only the paths exercised, as the [Go race detector documentation](https://go.dev/doc/articles/race_detector) explains. Repeat the original workload after the deterministic check. Report the count and remaining uncertainty.

### Latency, throughput or memory regression

Choose a user-visible metric and a representative workload before optimizing. Fix the input distribution, hardware, build mode, concurrency and cache state. Separate cold starts from warmed measurements. Interleave repeated baseline and candidate runs to reduce drift, following the [Google Benchmark guidance](https://google.github.io/benchmark/user_guide.html).

Record sample count and spread alongside the median. Use tail percentiles only with enough observations. Profile the slow interval to distinguish CPU work, allocation or retention, I/O, lock waits and queueing. Test one proposed cause against the same workload, then remeasure end to end. Check errors, correctness and resource costs. If the measured difference is within noise, report it as inconclusive.

## Close the loop

When a fix is requested, add a [focused regression test](../develop-with-tests/guide.md), confirm the original failure where practical and fix the boundary that violated its contract. Rerun the exact reproduction, nearby compatibility checks and the normal entry point. Remove temporary instrumentation you added. Report cause, supporting observation, changed behavior and unresolved limits. For diagnosis alone, return the evidence and smallest next experiment or proposed fix.
