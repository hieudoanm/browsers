# Architecture — browsers (Browserverless)

## Crate map

| Crate             | Responsibility                                  |
| ----------------- | ----------------------------------------------- |
| `browsers-cli`    | `mybrowser` / `mybrowser-server` entry points   |
| `browsers-core`   | Shared types/utilities                          |
| `browsers-dom`    | DOM layer over Servo                            |
| `browsers-html`   | HTML parsing                                    |
| `browsers-css`    | CSS parsing                                     |
| `browsers-style`  | Style computation                               |
| `browsers-layout` | Layout                                          |
| `browsers-paint`  | Paint/display list                              |
| `browsers-renderer`| Rendering orchestration                        |
| `browsers-network`| Networking stack                               |
| `browsers-gui`    | Headed shell windowing/input                    |
| `browsers-headless`| Offscreen rendering + screenshots             |
| `browser`/`shell`/`headless`/`server`/`cli` | Domain crates per AGENTS.md §6 (may map onto the above) |

## Key boundaries

- **Servo is the only engine.** All web rendering goes through Servo's
  WebView/embedder APIs — never another engine.
- **`browser` crate = embedding boundary.** Domain types (Browser,
  BrowserContext, Page) live there; Servo specifics stay inside
  `src/servo/` adapters. Shell/headless/server call the `browser` API,
  never Servo directly.
- **Three modes, one engine:** headed (window surface), headless
  (offscreen framebuffer → PNG), server (HTTP → isolated context →
  framebuffer). They share the same `browser`/`Page` pipeline.

## Request lifecycle (server mode)

```
POST /render → validate URL (SSRF policy) → queue
  → new BrowserContext + Page → goto(url)
  → wait conditions (load/selector/timeout)
  → render to framebuffer → encode PNG/HTML
  → destroy context → respond
```

## Rendering pipeline

Servo WebView → WebRender → display list → platform surface
(headed window | headless framebuffer | server framebuffer).
