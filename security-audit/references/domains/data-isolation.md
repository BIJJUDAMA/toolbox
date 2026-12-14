# Data isolation and lifecycle

Review tenant and resource ownership checks in queries, cache keys, background jobs, exports, and deletion. Follow data through ingestion, retention, restore, and disposal. Mark operational retention and backup settings as unverified when the repository has no evidence.

## Trace an export across storage boundaries

| Boundary | Evidence to request | Defensive check |
| --- | --- | --- |
| Database | Effective runtime role, tenant predicate or enabled row policy | Use two synthetic tenants sharing a resource ID. Verify scoped reads and writes with the application role. |
| Cache and queue | Key dimensions, identity in job payload, membership freshness | Prime one tenant, then read as the other. Revoke access between enqueue and claim. |
| Object and backup | Private storage policy, link lifetime, restore procedure | Check expiry at access time and replay revocations before reopening restored data. |

A missing query predicate may be covered by row security. Verify the exact table, policy, command and role. PostgreSQL table owners normally bypass row security unless forced, so an owner-only test can misrepresent production. Separate observed configuration from assumptions about external services. [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [OWASP tenant isolation](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)
