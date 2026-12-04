# 12 — Operations

- **Security:** server mode is a potential SSRF service — enforce URL
  policy (allowed schemes, block private/loopback ranges), request
  timeouts, concurrency and memory limits.
- **Resource limits:** cap concurrent renders; each request gets an
  isolated context that is always cleaned up.
- **Observability:** structured request logs (URL, wait strategy, render
  timing, outcome).
- **Rollback:** binary releases are self-contained; downgrade by
  reinstalling the previous artifact.

---

A webpage must not crash the browser.

Convert failures into structured errors:

```rust
BrowserError::Navigation(...)
BrowserError::Timeout(...)
BrowserError::Rendering(...)
BrowserError::InvalidUrl(...)
BrowserError::Unsupported(...)
BrowserError::Resource(...)
```

Do not use `unwrap()` or `expect()` in request-controlled or webpage-controlled paths.

Panics should represent actual programmer invariants, not normal browser failures.

---

# 34. Logging

Use structured logging.

Useful fields:

```text
request_id
context_id
page_id
url
navigation_id
duration_ms
status
error
```

Avoid logging:

- cookies
- authorization headers
- credentials
- page secrets
- arbitrary POST bodies

unless explicitly enabled for debugging.

---

# 35. Performance Targets

Do not optimize blindly.

Measure:

### Startup

```text
process startup
Servo initialization
first page
```

### Navigation

```text
DNS
connect
request
response
parse
layout
paint
first render
```

### Rendering

```text
layout time
paint time
WebRender time
screenshot time
```

### Memory

```text
browser baseline
one page
multiple pages
server concurrency
```

Establish baselines before optimization.

---

# 36. Resource Limits

Headless/server rendering must have explicit limits.

Examples:

```text
max navigation time
max page size
max screenshot width
max screenshot height
max concurrent pages
max request body
max redirects
max JavaScript execution time where supported
```

Never allow unbounded server resources.

---

# 37. CLI

The CLI should eventually support:

```bash
# Headed
mybrowser https://example.com

# Headless
mybrowser --headless https://example.com

# Screenshot
mybrowser --headless \
  --screenshot output.png \
  https://example.com

# Viewport
mybrowser --headless \
  --viewport 1280x720 \
  --screenshot output.png \
  https://example.com

# Script
mybrowser --headless \
  --script script.js \
  https://example.com

# Dump DOM if supported by Servo/application API
mybrowser --dump-dom https://example.com

# Version
mybrowser --version
```

The CLI must call the same browser runtime as server mode.

---

# 38. Server CLI

Example:

```bash
mybrowser-server \
  --bind 127.0.0.1:8080 \
  --workers 2 \
  --max-concurrency 8
```

Configuration should eventually support:

```text
config.toml
environment variables
CLI flags
```

Define precedence clearly.

---

# 39. API Versioning

The HTTP API should be versioned from the beginning:

```text
/api/v1/render
```

Do not expose internal Servo types through JSON.

Use stable application-level request/response schemas.

---

# 40. Documentation

Maintain:

```text
README.md
CONTRIBUTING.md
packages/landing/md/docs/**/*.md   # published docs site (architecture, packaging, roadmap, ...)
```

README should answer:

1. What is this?
2. Why Servo?
3. How do I build it?
4. How do I run headed mode?
5. How do I run headless mode?
6. How do I run server mode?
7. What platforms are supported?
8. What web features are supported?
9. What is intentionally unsupported?

---
