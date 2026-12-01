# Develop with Tests

1. Select an observable behavior through its normal entry point. Cover the failure, boundary, or regression risk that motivates the change. Prefer real behavior over implementation details and use mocks at genuine external boundaries. See [writing good tests](writing-good-tests.md).
2. Run the focused check on the baseline when practical and confirm it fails for the expected reason. Repair unrelated setup failures before using a result as regression evidence.
3. Implement the behavior and run the focused check again. Include nearby coverage for callers, compatibility, and failures. After refactoring, rerun the affected checks.
4. If implementation already exists, preserve it. Compare the regression test against an isolated baseline or reproduce the old failure separately when possible. For changes that lack a meaningful automated assertion, record the build, inspection, or manual reproduction used during development.
5. Return exact commands and observed results for independent review. The reviewer inspects the implementation and test quality and can independently reproduce the critical outcome.
