# Cloud and deployment

Compare infrastructure definitions, application assumptions, and documented production overlays. Check identity scope, ingress defaults, isolated workloads, secret injection, and policy inheritance. Record provider or environment controls that cannot be established from the inspected files.

Compare the rendered workload with its deployment identity, service account permissions, resource limits and network policy. Validate a representative manifest against the intended namespace policy in an isolated environment. A missing setting in a base template can be supplied by an overlay or admission policy. Request the effective configuration before assigning severity. [Kubernetes checklist](https://kubernetes.io/docs/concepts/security/security-checklist/)
