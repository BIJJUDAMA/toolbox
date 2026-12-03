# Backend security by design

List actors, data categories, entry points, privileged operations, and trust boundaries. For each operation record who authenticates the actor, where authorization is enforced, which resource is checked, and what is logged. Apply the same policy to alternative entry points, internal workers, bulk operations, object storage, and support tools.

- Derive identity and roles from trusted infrastructure. Use narrowly scoped service identities and separate credentials for deployments and runtime. Enforce authorization at the resource and operation. Define session and token expiry, revocation, rotation, and behavior when identity dependencies fail.
- Validate typed input at the boundary. Parameterize database operations. Constrain external destinations and outbound network access to what the feature needs. Apply body, decompression, query, and concurrency bounds before costly work.
- Classify stored and derived data. Define retention, export and deletion across primary stores, caches, search indexes, backups, and telemetry. Protect secrets and operational logs from incidental disclosure. Record high-impact state changes with actor and correlation identifiers that avoid exposing secret material.
- Verify tenant isolation, stale permissions, redacted errors, audit records, and denied operations using controlled data. Use the Security Audit skill for a wider defensive source review if available.
