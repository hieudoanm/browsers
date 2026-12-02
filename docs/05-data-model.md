# 05 — Data Model

- **Browser** — top-level object; owns contexts and shared configuration.
- **BrowserContext** — isolated storage/cookie partition; one per request
  in server mode for isolation.
- **Page** — a tab-equivalent: WebView + rendering target + navigation
  state.
- **RenderingTarget** — headed window surface, headless offscreen
  framebuffer, or server framebuffer; PNG is the screenshot format.
- **Wait conditions** — named lifecycle events (load, selector, timeout)
  rather than sleeps.
