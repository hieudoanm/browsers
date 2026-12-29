# 09 — Testing Strategy

See [`testing.md`](testing.md) for the full strategy.

- Unit tests per crate; engine correctness via Servo itself.
- **Golden rendering tests** — deterministic framebuffer comparisons for
  headless screenshots (see AGENTS.md §27–28).
- **Web Platform Tests** — Servo's WPT suite where applicable.
- Server mode: integration tests over the HTTP API with isolated contexts.
- Acceptance: headed smoke (`browserverless open <url>`), headless PNG diff,
  server `/render` round-trip.
