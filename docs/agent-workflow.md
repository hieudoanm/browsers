# 61. Agent Loop Engineering

Agents may operate continuously over the task list.

Use:

```text
1. Find highest-priority pending task
2. Read task
3. Inspect repository
4. Inspect Servo API/source if relevant
5. Produce implementation plan
6. Implement
7. Run focused tests
8. Run broader tests
9. Review changes
10. Update task
11. Commit
12. Select next task
```

If blocked:

```text
STOP
 ↓
Document blocker
 ↓
Explain evidence
 ↓
Identify possible paths
```

Do not make random changes indefinitely.

---

# 62. Task Prioritization

Default priority:

```text
P0 — Build/runtime blockers
P1 — Core headed/headless functionality
P2 — Correctness and regression fixes
P3 — Server reliability/security
P4 — Web compatibility
P5 — Performance
P6 — Product UX
P7 — Nice-to-have features
```

A rendering correctness bug should normally outrank a UI polish task.

A server security issue should outrank performance optimization.

---

# 63. Final Architecture

The desired final architecture is:

```text
                         MY BROWSER
                             |
          +------------------+------------------+
          |                  |                  |
       Desktop             CLI               Server
          |                  |                  |
       Shell             Headless            HTTP API
          |                  |                  |
          +------------------+------------------+
                             |
                       Browser Runtime
                             |
                         Servo WebView
                             |
       +---------------------+---------------------+
       |                     |                     |
     Script                Layout              Renderer
       |                     |                     |
   SpiderMonkey        Servo Layout          WebRender
       |                     |                     |
       +---------------------+---------------------+
                             |
                    Rendering Context
                             |
                +------------+------------+
                |                         |
              Window                  Offscreen
                |                         |
             Desktop                  Screenshot
```

The browser application should remain thin.

Servo should remain responsible for the web platform.

---

# 64. Core Success Criteria

The project succeeds when all of these are true:

### Engine

- Servo is the only browser engine.
- No Chromium/WebKit/Gecko fallback exists.
- Servo upgrades are manageable.

### Headed

- A user can open a website.
- Pages render interactively.
- Mouse and keyboard input work.
- Navigation works.

### Headless

- The same browser runtime renders without a visible window.
- Screenshots can be generated.
- The process can run in a server environment appropriate to the target platform.

### Server

- HTTP requests can trigger Servo rendering.
- Requests are isolated.
- Timeouts and resource limits work.
- SSRF protections exist.
- The service can run without a desktop browser UI.

### Engineering

- Rendering behavior is tested.
- Regression tests are maintained.
- Servo integration is isolated.
- AI agents can continue development from task files.
- Documentation reflects the actual implementation.

---

# Final Principles

When uncertain:

### Prefer Servo over reimplementation.

### Prefer one browser core over parallel implementations.

### Prefer correctness over compatibility hacks.

### Prefer tests over assumptions.

### Prefer explicit lifecycle management over sleeps.

### Prefer isolation over shared mutable state.

### Prefer secure defaults over convenience.

### Prefer small application code around a capable engine over rebuilding the engine.

### Prefer upstream Servo improvements when the problem belongs to Servo.

The goal is **not** to build another Chromium.

The goal is:

> **Build the smallest useful browser product around Servo, with one Rust codebase that can run interactively on a desktop and non-interactively as a headless/server rendering runtime.**
