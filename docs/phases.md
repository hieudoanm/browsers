# 46. Recommended Development Phases

The following is the default roadmap.

Agents may adjust it when repository evidence requires a different order.

---

## Phase 0 — Repository Bootstrap

Goal:

```text
Cargo workspace
+
CI
+
formatting
+
linting
+
basic executable
```

Tasks:

- initialize workspace
- configure Rust edition
- configure rustfmt
- configure clippy
- configure CI
- pin Servo
- build minimal binary

Acceptance:

```bash
cargo check
cargo test
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
```

---

## Phase 1 — Servo Smoke Test

Goal:

> Prove that the application can embed Servo.

Tasks:

- initialize Servo
- create a WebView
- load local HTML
- create the required event loop/rendering context
- verify a page renders
- establish application-level Servo adapter

Acceptance:

```text
local HTML loads
Servo initializes
application exits cleanly
no custom browser engine exists
```

---

## Phase 2 — Headed Browser

Goal:

> Display a real webpage in a desktop window.

Tasks:

- create window
- create Servo WebView
- render page
- handle resize
- forward keyboard input
- forward pointer input
- scroll
- navigation

Acceptance:

```bash
browserverless open https://example.com
```

works on the first supported desktop target.

---

## Phase 3 — Navigation Shell

Implement:

- address bar
- back
- forward
- reload
- URL parsing
- navigation state
- load errors
- keyboard shortcuts

Keep UI minimal.

---

## Phase 4 — Headless Rendering

Goal:

> Run Servo without an interactive browser window.

Tasks:

- create headless rendering context
- create WebView
- navigate
- wait for load
- capture pixels
- write PNG
- clean up

Acceptance:

```bash
browserverless screenshot https://example.com \
  --output output.png
```

works without a visible browser window.

Also test on CI/server environments appropriate to the target platform.

---

## Phase 5 — Deterministic Rendering

Implement:

- fixed viewport
- fixed scale factor
- controlled fonts
- deterministic fixtures
- local test server
- screenshot comparison
- animation control where possible

Acceptance:

Repeated renders of the same fixture produce stable results within the defined
image-diff threshold.

---

## Phase 6 — CLI

Implement:

```text
open <url>
headless <url>
screenshot <url> [--output] [--width] [--height] [--timeout]
scrape <url> [--output] [--timeout]
serve [--bind] [--port] [--width] [--height] [--timeout]
mcp serve
--version
```

Only add flags when backed by actual functionality.

---

## Phase 7 — Server

Goal:

> Run the browser as an HTTP rendering service.

Implement:

```text
GET  /api/v1/health
GET  /api/v1/version
POST /api/v1/render
```

Initial render request:

```json
{
  "url": "https://example.com",
  "viewport": {
    "width": 1280,
    "height": 720
  }
}
```

Acceptance:

- server starts without GUI
- request creates an isolated page
- Servo renders page
- screenshot is returned
- resources are cleaned up
- timeout works

---

## Phase 8 — Server Hardening

Implement:

- concurrency limits
- request timeouts
- URL validation
- SSRF protection
- response size limits
- screenshot size limits
- structured logging
- graceful shutdown
- cancellation
- memory/resource cleanup

---

## Phase 9 — Browser State

Implement:

- cookies
- storage
- cache policy
- profiles
- persistent configuration

Only implement features that Servo's current APIs support cleanly.

---

## Phase 10 — Multiple Pages / Tabs

Implement:

- tab model
- multiple WebViews
- active tab
- tab lifecycle
- tab navigation
- tab close

---

## Phase 11 — Browser Product Features

Only after the runtime is stable:

- history
- bookmarks
- downloads
- settings
- keyboard command palette
- session restoration

---

## Phase 12 — Compatibility

Measure real-world compatibility.

Use:

- Web Platform Tests
- Servo tests
- selected real-world websites
- regression fixtures

Maintain:

```text
packages/landing/md/docs/project/architecture.md
```

with explicit known limitations (see §Compatibility).

---

# 47. MVP Acceptance Test

The first major milestone is:

### Input

```html
<!doctype html>
<html>
  <head>
    <style>
      body {
        margin: 0;
        font-family: sans-serif;
        background: white;
      }

      .box {
        width: 300px;
        height: 100px;
        margin: 50px;
        padding: 20px;
        background: lightgray;
      }
    </style>
  </head>
  <body>
    <div class="box">Hello Browser</div>
  </body>
</html>
```

### Headed

```bash
browserverless open "file://$(pwd)/tests/fixtures/basic.html"
```

Must display the page.

### Headless

```bash
browserverless screenshot "file://$(pwd)/tests/fixtures/basic.html" \
  --output /tmp/basic.png \
  --width 800 \
  --height 600
```

Must produce a valid PNG.

### Server

```bash
browserverless serve --bind 127.0.0.1:8080
```

Then:

```text
POST /api/v1/render
```

must render the same HTML using the same Servo-based browser runtime.

This milestone proves the project's central architecture.

---

# 48. Definition of Done

A feature is complete only when:

- implementation exists
- API ownership is clear
- Servo integration is correct
- tests exist
- relevant tests pass
- clippy passes
- formatting passes
- rendering tests pass when applicable
- server tests pass when applicable
- no security regression exists
- documentation is updated when necessary
- acceptance criteria are verified

"It works on my machine" is not sufficient.

---

# 49. Git Discipline

Use focused commits:

```text
feat(servo): initialize embedded browser
feat(shell): add headed navigation
feat(headless): add offscreen screenshot
feat(cli): add screenshot command
feat(server): add render endpoint
test(rendering): add basic page fixture
fix(headless): wait for rendering completion
```

Do not combine unrelated refactors with feature work.

Do not rewrite working code merely because you prefer a different style.

---
