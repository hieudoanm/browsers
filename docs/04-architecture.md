# 04 — Architecture

See [`architecture.md`](architecture.md) for the detailed notes.

- **`crates/browser`** — domain model (Browser, BrowserContext, Page) and
  the single Servo embedding boundary (`src/servo/` adapter).
- **`crates/shell`** — headed GUI shell; calls `browser`, owns windowing.
- **`crates/headless`** — offscreen WebView/rendering-context path → PNG.
- **`crates/server`** — thin HTTP layer over `headless`; request queue,
  isolation, timeouts, SSRF URL policy.
- **`crates/cli`** — `mybrowser` / `mybrowser-server` argument parsing.
- **Pipeline:** input → `browser` API → Servo WebView → WebRender →
  surface (window / framebuffer / HTTP response).
