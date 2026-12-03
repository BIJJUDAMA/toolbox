# API and interface contracts

## Define behaviors clients can depend on

Write one contract row per operation. Record caller and authorization, request shape, result and stable error codes, resource ownership, ordering, idempotency, timeout behavior, and API compatibility. Keep internal persistence details behind the public contract. Review actual client behavior before changing a default, enum, field meaning, ordering, or error shape. Pin a schema artifact and diff it in CI.

| Interface | Design decisions |
| --- | --- |
| HTTP/REST | Resource identity, method and status semantics, content types, pagination, conditional requests, retry eligibility, and cache scope. Use one documented machine-readable error envelope. |
| RPC/gRPC | Typed client contracts, deadline propagation, cancellation, streaming semantics, and stable field identifiers across versions. |
| GraphQL | Field authorization, resolver batching, query cost and page bounds, schema deprecation, and handling partial results. |
| Event or webhook | Event ID, source, schema version, partition key, delivery and ordering guarantees, retry window, verification, and replay handling. |

For HTTP mutations, scope an idempotency key to the authenticated caller and operation. Bind it to a canonical request fingerprint. Concurrent requests with the same intent should land on one result. Define in-progress behavior and retention, then reject key reuse with a different intent. When an upstream timeout leaves the outcome unknown, look up the operation before retrying. For a long-running job, return an accepted status and an authenticated job status resource.

Use stable cursor ordering with a unique tie-breaker. Define what pagination means when records change between requests. Place bounds on cardinality, input sizes, slow clients, and subscriptions. For tenant data, derive authorization from trusted identity and enforce it at the resource. Redact internal and sensitive values from error envelopes.

Test normal, unauthorized, malformed, duplicate, concurrent, and stale-version calls. Use representative request and response examples and consumer contract tests. Treat breaking changes as migrations with parallel compatibility, adoption monitoring, and retirement criteria.

[HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) · [Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html)
