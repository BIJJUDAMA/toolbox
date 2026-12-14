# Web and authentication

Trace request routing, authentication, and resource-level authorization to the final handler. Check that identity comes from trusted middleware, tenancy is enforced in reads and writes, and expired or revoked credentials fail closed. Review cache scope, redirects, cookie settings, and auth-related error handling against the documented deployment.

## Verify the effective decision

`request → verified session → current membership → resource policy → read or write`

For an export, look for the equivalent of `findReadableExport(session.actor, session.tenant, exportId)`. Use a scoped query for the actual operation, including status, cancellation and download. A route guard may establish identity while the repository or database enforces ownership. Read the middleware registration and runtime role before reporting a missing check.

Use a fixture with two members, a revoked member and another tenant. Record the allowed result for the owner and the documented denial for each restricted caller. Check both response and stored state after denial. A generic missing-resource response can be intentional. If the gateway supplies identity, record which deployment evidence confirms the trusted boundary. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
