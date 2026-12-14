# Supply chain and release

Inspect lockfiles, pinned build inputs, artifact verification, release permissions, dependency update policy, and provenance declarations. Trace workflow inputs and outputs across trust boundaries. Distinguish actual configuration gaps from checks performed by an external service.

Trace checkout revision, build inputs, artifact digest and release identity. Check that validation runs with read-only permissions and promotion consumes the verified artifact. Compare the digest from a local pack with the candidate recorded for promotion. Reusable workflows may set narrower permissions, so inspect the caller and callee together. [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
