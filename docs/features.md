# 15. Navigation

Navigation should eventually support:

- HTTP
- HTTPS
- redirects
- relative URLs
- fragment navigation
- link clicks
- history
- reload
- navigation cancellation
- navigation errors

Use Servo's navigation facilities where available.

Do not write a second URL or navigation implementation unless necessary.

---

# 16. Waiting and Lifecycle

Headless rendering needs deterministic lifecycle control.

Define explicit concepts such as:

```text
NavigationStarted
NavigationCommitted
DOMReady
LoadEvent
NetworkIdle (if implementable)
RenderReady
Timeout
NavigationFailed
```

Do not rely only on arbitrary sleeps:

```rust
sleep(Duration::from_secs(3));
```

Prefer:

```text
wait for load
wait for network condition
wait for script condition
wait for rendering readiness
```

A timeout may still be provided as a safety limit.

---

# 17. Screenshot API

The first headless output should be PNG.

Example:

```bash
browserverless screenshot https://example.com \
  --output screenshot.png \
  --width 1280 \
  --height 720
```

API concept:

```rust
Page::screenshot(ScreenshotOptions {
    width: 1280,
    height: 720,
    full_page: false,
    ..Default::default()
})
```

Do not implement image processing in the browser core unless necessary.

---

# 18. Full-Page Screenshots

Treat full-page screenshots separately from viewport screenshots.

Viewport:

```text
+----------------------+
|                      |
|      viewport        |
|                      |
+----------------------+
```

Full page:

```text
+----------------------+
|                      |
|                      |
|                      |
|                      |
|                      |
|                      |
+----------------------+
```

Do not fake full-page screenshots by simply enlarging the viewport until the
page fits.

Use layout/content dimensions where Servo exposes the necessary information.

---

# 19. JavaScript

Servo's JavaScript runtime should be used.

Do not introduce a second JavaScript engine.

The application should expose only browser APIs that Servo supports.

For custom application functionality, use explicit bindings rather than
modifying the web platform unnecessarily.

Never expose host capabilities such as:

- arbitrary filesystem access
- shell execution
- environment variables
- arbitrary process execution

to untrusted webpage JavaScript.

---

# 20. Security Model

Treat all remote webpage content as untrusted.

Do not disable browser security merely to simplify development.

Never add:

```text
allow-all filesystem
allow-all shell
allow-all native calls
```

to make a test pass.

When Servo has a known limitation, document it.

For server mode, additionally consider:

- request timeouts
- maximum page size
- maximum screenshot dimensions
- maximum concurrent pages
- memory limits
- navigation restrictions
- private-network access
- DNS rebinding
- SSRF
- file:// access
- localhost access
- process lifetime

Server rendering is potentially an SSRF service. Treat URL input as
security-sensitive.

---

# 21. Server URL Policy

A production server MUST NOT blindly fetch arbitrary URLs supplied by clients.

Eventually implement configurable policies such as:

```text
allowed schemes:
  http
  https

blocked:
  file
  data
  javascript
  custom schemes

optional:
  block localhost
  block private networks
  block link-local addresses
  allowlist domains
```

The exact policy belongs in server configuration.

MVP can start with an explicit trusted mode, but the insecure behavior must be
documented.

---

# 22. Browser State

Separate:

```text
Browser configuration
BrowserContext state
Page state
Application UI state
```

Do not put everything in a global singleton.

Avoid:

```rust
static mut GLOBAL_BROWSER
```

Prefer explicit ownership.

---

# 23. GUI Design

The first GUI should be intentionally minimal.

```text
+------------------------------------------------+
| ←  →  ↻   [ https://example.com             ] |
+------------------------------------------------+
|                                                |
|                                                |
|                 Servo Page                     |
|                                                |
|                                                |
+------------------------------------------------+
```

Implement:

1. address bar
2. back
3. forward
4. reload
5. page viewport
6. basic error state

Do not build a sophisticated browser UI before the runtime is reliable.

---

# 24. Multiple Tabs

Tabs are NOT an MVP requirement.

When implemented:

```text
Browser
 |
 +-- Tab
 |     |
 |     +-- Page
 |
 +-- Tab
       |
       +-- Page
```

Do not model tabs as multiple browser processes unless required.

Use Servo's multi-WebView model appropriately.

---

# 25. Profiles and Storage

Eventually support:

```text
Browser
 |
 +-- Profile
       |
       +-- cookies
       +-- local storage
       +-- cache
       +-- preferences
```

Do not make global mutable storage the default.

Server mode should use isolated temporary or explicitly configured storage.

---
