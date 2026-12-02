# 06 — API Specification

## CLI

```bash
mybrowser <url> [--headed]
mybrowser --headless <url> [--viewport WxH] [--screenshot out.png] [--wait <cond>]
mybrowser-server --bind <addr> [--port <n>]
```

## Headless server (planned contract)

- `POST /render` — `{url, viewport, wait, format}` → HTML or PNG.
- `GET /health` — liveness.
- Errors: 400 invalid request, 422 navigation failure, 504 wait timeout.

## JavaScript

Headless API concept: `browser.new_context()` → `page.goto()` →
`page.screenshot()` → cleanup. Exact bindings follow Servo's embedder API.
