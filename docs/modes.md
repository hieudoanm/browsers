# 10. Headed Mode

Headed mode is an application shell around Servo.

Pipeline:

```text
OS Event
   |
Window/Event Loop
   |
Browser Shell
   |
Page
   |
Servo WebView
   |
Servo Renderer
   |
WebRender
   |
Window Rendering Context
```

The shell is responsible for:

- creating the window
- forwarding input
- forwarding resize events
- presenting rendered content
- handling application lifecycle

The shell must NOT implement HTML/CSS/JS behavior.

---

# 11. Headless Mode

Headless mode is a first-class product feature.

Do not implement it as:

```text
headed browser
+ hide window
```

unless Servo's current embedding API explicitly makes that the correct rendering configuration.

Instead, use Servo's rendering-context abstractions to create a genuine offscreen/headless path where supported.

The desired architecture is:

```text
Headless Request
      |
BrowserContext
      |
Page
      |
Servo WebView
      |
Rendering Context
      |
Offscreen framebuffer/image
      |
Screenshot / API response
```

Headless mode must not require:

- a physical monitor
- an interactive desktop session
- a visible browser window

If a platform requires a graphics backend for offscreen rendering, document that requirement rather than pretending the system is fully CPU-only.

---

# 12. Server Mode

Server mode should be a thin layer over headless mode.

```text
HTTP
 |
Request
 |
Validation
 |
BrowserContext
 |
Page
 |
Servo
 |
Headless Rendering
 |
Response
```

Never do:

```text
HTTP
 |
custom HTML renderer
```

The server MUST use Servo.

---

# 13. Server Isolation

Every request must have explicit ownership of browser state.

At minimum:

```text
Request
  |
  +-- BrowserContext
        |
        +-- Page
```

Do not accidentally share:

- DOM
- cookies
- local storage
- session state
- JavaScript globals
- navigation state

between unrelated requests.

Decide explicitly whether contexts are:

- per request,
- per session,
- reusable pools.

The default MVP should favor isolation and correctness over maximum throughput.

---

# 14. Concurrency

Do not assume Servo can safely be used from arbitrary threads.

Follow Servo's threading and event-loop requirements.

Before implementing concurrent server rendering:

1. inspect the current Servo embedding API,
2. identify thread-affinity constraints,
3. document them,
4. build a small single-request implementation,
5. add concurrency only after correctness is proven.

A safe initial architecture is:

```text
HTTP server
     |
request queue
     |
browser worker(s)
     |
Servo
```

Do not create one OS thread per request without measuring.

---
