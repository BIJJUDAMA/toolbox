# Independent task review brief

Give the reviewer the acceptance criteria, contracts, base, candidate, full diff, and relevant code paths. Give access to source and tests. Keep the review read-only.

Inspect the actual implementation and its callers. Trace requirements through successful and unsuccessful inputs, data compatibility, partial failure, retries, and concurrency where relevant. Inspect whether tests assert meaningful behavior through representative entry points. Run a focused check or independent reproduction when practical. Treat reported green tests as supporting evidence.

Return findings in impact order with file and line, the trigger, the effect, and what must change. State the reviewed revision, independent checks run, any unverified paths, and whether the candidate is ready, needs changes, or lacks sufficient evidence.
