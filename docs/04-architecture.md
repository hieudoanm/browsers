# 04 — Architecture

Browserverless uses one production Rust crate, `crates/browserverless`, with
internal modules separating the browser boundary, rendering modes, and
network/agent interfaces.

- **`src/core.rs`** — domain model (`BrowserConfig`, `BrowserContext`, `Page`)
  and the single Servo embedding boundary.
- **`src/headless.rs`** — offscreen WebView/rendering-context path → PNG
  screenshot or rendered HTML.
- **`src/main.rs`** — `browserverless` command-line entry point.
- **`src/headed.rs`** — headed shell; owns windowing and calls the core browser
  API.
- **`src/serve.rs`** — HTTP server; a thin layer over headless rendering with
  request validation, isolation, and timeouts.
- **`src/mcp/`** — MCP server exposing the same rendering operations to AI
  agents.
- **Pipeline:** input → core browser API → Servo WebView → WebRender → surface
  (window / framebuffer / HTTP response).

---

## Module map

| Module     | Responsibility                                      |
| ---------- | --------------------------------------------------- |
| `core`     | Servo embedding boundary and shared browser types   |
| `headless` | Offscreen rendering, screenshots, and HTML scraping |
| `headed`   | Interactive desktop window through winit            |
| `serve`    | HTTP API for scraping and screenshots               |
| `mcp`      | Model Context Protocol server                       |
| `main`     | clap CLI and subcommand dispatch                    |

A separate compiled educational crate, `crates/browserverless-prototype`,
implements the toy pipeline from Matt Brubeck's `robinson` series. It is
intentionally isolated and must not be used for production rendering.

## Key boundaries

- **Servo is the only engine.** All production web rendering goes through
  Servo's WebView/embedder APIs — never another engine.
- **`core` is the embedding boundary.** Domain types (`BrowserConfig`,
  `BrowserContext`, `Page`) live there; Servo specifics stay inside that module.
  CLI, headed, headless, server, and MCP code call the core API, never Servo
  directly.
- **Two rendering modes, multiple interfaces:** headed (window surface) and
  headless (offscreen framebuffer → PNG/HTML), exposed through the CLI, HTTP
  server, and MCP server. They share the same core `BrowserContext`/`Page`
  pipeline.

## Request lifecycle (server mode)

```
POST /api/v1/scrape|screenshot → validate URL (SSRF policy) → queue
  → new BrowserContext + Page → goto(url)
  → wait conditions (load/selector/timeout)
  → render to framebuffer → encode PNG/HTML
  → destroy context → respond
```

## Rendering pipeline

Servo WebView → WebRender → display list → platform surface (headed window |
headless framebuffer | server framebuffer).
