# 04 — Architecture

- **`crates/browserverless-core`** — domain model (`BrowserConfig`,
  `BrowserContext`, `Page`) and the single Servo embedding boundary.
- **`crates/browserverless-headless`** — offscreen WebView/rendering-context
  path → PNG screenshot or rendered HTML.
- **`crates/browserverless-cli`** — `browserverless` command-line entry point,
  headed shell, HTTP server, and MCP server.
- **Headed shell** — `crates/browserverless-cli/src/headed.rs`; owns windowing
  and calls the core browser API.
- **HTTP server** — `crates/browserverless-cli/src/serve.rs`; a thin layer over
  headless rendering with request validation, isolation, and timeouts.
- **Pipeline:** input → core browser API → Servo WebView → WebRender → surface
  (window / framebuffer / HTTP response).

---

## Crate map

| Crate                     | Responsibility                                           |
| ------------------------- | -------------------------------------------------------- |
| `browserverless-cli`      | `browserverless` CLI, headed shell, HTTP API, MCP server |
| `browserverless-core`     | Servo embedding boundary and shared browser types        |
| `browserverless-headless` | Offscreen rendering, screenshots, and HTML scraping      |
| `browserverless-css`      | Experimental CSS parser/cascade prototype                |
| `browserverless-dom`      | Experimental DOM tree prototype                          |
| `browserverless-html`     | Experimental HTML parser prototype                       |
| `browserverless-style`    | Experimental style resolution prototype                  |
| `browserverless-layout`   | Experimental layout prototype                            |
| `browserverless-paint`    | Experimental paint/display-list prototype                |
| `browserverless-renderer` | Experimental rendering orchestration prototype           |
| `browserverless-network`  | Experimental networking stack prototype                  |
| `browserverless-gui`      | Experimental native windowing prototype                  |

Only `browserverless-cli`, `browserverless-core`, and `browserverless-headless`
are members of the root Cargo workspace. The remaining crates are a preserved
pure-Rust engine prototype, are not workspace members, and are not part of the
Servo-based runtime path.

## Key boundaries

- **Servo is the only engine.** All production web rendering goes through
  Servo's WebView/embedder APIs — never another engine.
- **`browserverless-core` is the embedding boundary.** Domain types
  (`BrowserConfig`, `BrowserContext`, `Page`) live there; Servo specifics stay
  inside that crate. CLI, headed, headless, server, and MCP code call the core
  API, never Servo directly.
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
