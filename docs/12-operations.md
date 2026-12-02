# 12 — Operations

See [`operations.md`](operations.md) for the runbook.

- **Security:** server mode is a potential SSRF service — enforce URL
  policy (allowed schemes, block private/loopback ranges), request
  timeouts, concurrency and memory limits.
- **Resource limits:** cap concurrent renders; each request gets an
  isolated context that is always cleaned up.
- **Observability:** structured request logs (URL, wait strategy, render
  timing, outcome).
- **Rollback:** binary releases are self-contained; downgrade by
  reinstalling the previous artifact.
