# 10 — Implementation Plan

Phases per [`phases.md`](phases.md) and AGENTS.md §46:

1. **Bootstrap** — workspace, Servo embed spike, repo hygiene.
2. **Embedding layer** — `browserverless-core` adapter over Servo WebView.
3. **Headed MVP** — window, navigation, input, screenshots.
4. **Headless** — offscreen rendering context → PNG.
5. **Server** — HTTP render API, isolation, waits, URL policy.
6. **CLI polish + release** — installers, CI binaries.

Post-MVP candidates: tabs, profiles, downloads — only after the core loop is
reliable.
