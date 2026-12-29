# 01 — Requirements

## Functional requirements

- **FR-1** Headed mode: open URL, render HTML/CSS/JS via Servo, navigate,
  back/forward/reload, scroll, resize, keyboard/mouse input, error display.
- **FR-2** Headless mode: load URL, wait for configurable conditions, render to
  offscreen target, screenshot (PNG), return results programmatically.
- **FR-3** Server mode: HTTP API accepting render requests, isolated
  Browser/BrowserContext/Page per request, configurable waits, cleanup.
- **FR-4** CLI: `browserverless open <url>`, `headless <url>`,
  `screenshot <url>`, `scrape <url>`; `browserverless serve --bind`, `--port`.

## Non-functional requirements

- **NFR-1** Servo-only engine policy; single Rust codebase.
- **NFR-2** Explicit embedding boundary — all Servo access via the `browser`
  crate's adapter layer.
- **NFR-3** Request isolation in server mode (per-request context/page).
- **NFR-4** No secrets/credentials committed; timeouts and resource limits on
  server mode (SSRF-aware URL policy).
- **NFR-5** Deterministic rendering targets for golden tests.
