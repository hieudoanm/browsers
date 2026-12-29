# 06 — API Specification

## CLI

```bash
browserverless open <url>
browserverless headless <url> [--width 1280] [--height 720] [--timeout 30000] [--wait 3000]
browserverless screenshot <url> [--output out.png] [--width 1280] [--height 720] [--timeout 30000]
browserverless scrape <url> [--output page.html] [--timeout 30000]
browserverless serve --bind <addr> [--port <n>]
```

## Headless server (planned contract)

- `POST /render` — `{url, viewport, wait, format}` → HTML or PNG.
- `GET /health` — liveness.
- Errors: 400 invalid request, 422 navigation failure, 504 wait timeout.

## JavaScript

Headless API concept: `browser.new_context()` → `page.goto()` →
`page.screenshot()` → cleanup. Exact bindings follow Servo's embedder API.
