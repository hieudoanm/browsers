# 50. Performance and Binary Size

The browser is intended to be lightweight.

Track:

- release binary size
- installed application size
- startup time
- first render time
- memory usage
- headless throughput

Measure before optimizing.

Use release builds for meaningful binary-size measurements.

Consider:

- LTO
- symbol stripping
- dependency feature minimization
- release profile tuning

Do not remove useful Servo functionality solely to reduce binary size before measuring its impact.

---

# 51. Platform Strategy

Start with **one primary desktop/server platform**.

Recommended initial target:

```text
Linux x86_64
```

because it simplifies server and desktop experimentation.

Then expand to:

```text
macOS arm64
Windows x86_64
Linux arm64
```

Do not claim cross-platform support until headed and headless paths have been tested on the target.

The application should keep platform-specific code behind small modules.

---

# 52. Platform Abstraction

Prefer:

```text
platform/
├── window/
├── input/
├── graphics/
└── clipboard/
```

rather than spreading:

```rust
#[cfg(target_os = "...")]
```

through every module.

Platform-specific code should live near the platform boundary.

---

# 53. Accessibility

Do not ignore accessibility permanently.

When the core browser is stable, integrate Servo's accessibility facilities into the host application.

The embedder should eventually expose the Servo accessibility tree through the appropriate platform adapter.

Do not invent a parallel DOM accessibility implementation.

---

# 54. Media

Media support is not an MVP requirement.

When adding media:

- inspect Servo's current feature flags
- understand platform codec dependencies
- document build requirements
- test licensing implications
- avoid silently making the binary much larger

Do not add media dependencies merely because a website happens to use video.

---

# 55. Licensing and Commercial Use

This project may be commercially distributed.

Before adding a dependency:

1. inspect its license
2. inspect relevant transitive dependencies
3. document important obligations
4. avoid incompatible dependencies
5. preserve required notices

Servo's licensing and dependency licensing should be reviewed before distribution.

Do not assume "Rust crate" means "commercially unrestricted."

---

# 56. Dependency Rules

Every dependency must justify itself.

Before adding one:

- Is it already provided by Servo?
- Is there already an existing project dependency?
- Does it introduce native libraries?
- Does it increase binary size?
- Does it complicate cross-compilation?
- Is it actively maintained?
- Is its license acceptable?

Prefer reuse over dependency proliferation.

---

# 57. Browser Engine Boundary

The most important code review question is:

> **Does this change belong in the browser application, or does Servo already own this behavior?**

If Servo owns it:

```text
Use Servo.
```

If the application owns it:

```text
Implement it outside Servo.
```

Examples:

| Feature                    | Owner       |
| -------------------------- | ----------- |
| HTML parsing               | Servo       |
| CSS parsing                | Servo       |
| DOM                        | Servo       |
| JS runtime                 | Servo       |
| Layout                     | Servo       |
| WebRender                  | Servo       |
| Navigation UI              | Application |
| Address bar                | Application |
| Tabs                       | Application |
| CLI                        | Application |
| HTTP server                | Application |
| Screenshot command         | Application |
| Server limits              | Application |
| Browser profile management | Application |

Do not duplicate ownership.

---

# 58. What Agents Must Never Do

Never:

```text
fork Servo and rewrite large portions without a specific upstream-independent reason
```

Never:

```text
implement custom HTML/CSS/JS rendering because a Servo API is inconvenient
```

Never:

```text
add Chromium "temporarily"
```

Never:

```text
make headless mode a fake hidden GUI without validating the rendering architecture
```

Never:

```text
trust arbitrary server-supplied URLs
```

Never:

```text
disable security checks to make tests pass
```

Never:

```text
commit generated build artifacts
```

Never:

```text
claim a rendering bug is fixed without a regression test
```

---

# 59. When Servo Is Missing a Feature

If Servo does not support a required web feature:

1. Confirm the limitation using current Servo source/docs/tests.
2. Determine whether the feature is required for the product.
3. Check whether Servo already has an experimental implementation.
4. Check whether the feature is on Servo's roadmap.
5. Prefer contributing the missing feature upstream if appropriate.
6. Only implement application-level workarounds when they do not violate web semantics.
7. Never replace Servo with another browser engine.

The project should remain Servo-only.

---

# 60. Upstream Strategy

When a problem is clearly a Servo bug or missing engine feature, consider an upstream contribution.

Good upstream candidates:

- generic HTML/CSS behavior
- Web Platform API
- rendering correctness
- input/event handling
- WebView API
- accessibility
- WebRender behavior

Application-specific behavior stays in this repository.

Maintain a record of upstream patches/workarounds in:

```text
packages/landing/md/docs/project/architecture.md
```

under §Servo Integration Notes and Workarounds.

---
