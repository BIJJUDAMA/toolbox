# Database design and evolution

Start with named invariants, data lifecycle, cardinality, access paths, and consistency needs. Choose a store for those access paths and guarantees. Use relational tables for related records and transactional invariants. Consider a document or key-value model for known access patterns that fit individual aggregates. Treat indexes, replicas, caches, and search projections as derived state with a defined repair path.

## Model

- Choose stable identities and define cardinality, ownership, nullability, defaults, and deletion behavior. Enforce important invariants with suitable unique, foreign key, and check constraints. A nullable field can pass a check through an unknown result, so add `NOT NULL` where absence is invalid.
- In a shared schema use tenant-aware constraints where cross-tenant associations are invalid. Enforce access consistently across queries, jobs, exports, and support tooling.
- Use exact numeric representations for quantities that require exactness. Define currency, clock semantics, retention, and recovery needs. Document which store is authoritative for each entity.

## Transactions and concurrency

Write down what must commit together. Protect check-and-write operations with a suitable atomic update, constraint, lock, or isolation policy. A read followed by a separate write can race. Use unique keys to enforce natural idempotency where applicable. Choose isolation based on the invariant and handle full-transaction retries for transient serialization conflicts. Keep external calls outside long-held database transactions. For a transaction that must publish a message, see [async processing](async-processing.md).

## Query and capacity

List dominant filters, cardinality, sort order, result bounds, and expected frequency. Use indexes that match actual predicates and access paths. Verify plans on representative data, check estimates against actual rows, and watch changes to write costs, space, and maintenance. Bound result sets and connections across all replicas of the application. Monitor slow queries, lock time, pool waits, replica lag, vacuum pressure where relevant, and backups. Run expensive or write-executing plan analysis only in a suitable environment.

## Migrate and recover

Expand the schema compatibly. Deploy readers and writers that can handle both states. Backfill in resumable batches with progress measures, bounded load, and reconciliation. Validate constraints and switch traffic after comparing old and new results. Contract after compatibility and rollback windows close. Test migration on representative old data and mixed application versions. Set lock and step budgets, and define what can be rolled back in code versus what needs repair or a forward migration. Test restore and verify recovery point and time.

[PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [PostgreSQL isolation and retries](https://www.postgresql.org/docs/current/transaction-iso.html)
