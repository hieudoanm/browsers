# 3. Product Scope

## 3.1 MVP

The MVP is a browser shell that can:

### Headed

- open a URL
- render HTML/CSS/JS using Servo
- display the page
- navigate links
- go back
- go forward
- reload
- scroll
- resize viewport
- accept keyboard/mouse input
- display basic navigation errors

### Headless

- load a URL
- wait for page load
- wait for a configurable condition or timeout
- render to an offscreen target
- save screenshots
- return rendering results programmatically
- run without an interactive browser window

### Server

- accept a rendering request
- create an isolated browser/page context
- navigate
- wait
- render
- return a result
- clean up resources

Example:

```text
POST /render
{
  "url": "https://example.com",
  "viewport": {
    "width": 1280,
    "height": 720
  }
}
```

The exact HTTP API may evolve.

---

# 4. Non-Goals for MVP

Do NOT prioritize:

- extensions
- WebExtensions
- DRM
- Widevine
- WebRTC
- WebGPU
- browser synchronization
- password manager
- account system
- cloud sync
- ad blocker
- built-in VPN
- full developer tools
- browser history UI
- bookmarks UI
- multiple profiles
- private browsing UX
- advanced downloads manager
- PDF generation
- printing
- complete accessibility UI
- complete browser settings
- complete browser compatibility

These may be added later.

Do not allow them to delay the core headed/headless pipeline.

---
