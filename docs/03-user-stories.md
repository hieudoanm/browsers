# 03 — User Stories

- **As a developer**, I want `mybrowser --headless --screenshot out.png
  https://example.com` to produce a PNG so I can snapshot pages in scripts.
  *Acceptance:* CLI exits 0 and `out.png` is a valid screenshot.
- **As a service author**, I want `POST /render` on `mybrowser-server` to
  return HTML/PNG for a URL so I can render pages without a display.
  *Acceptance:* request → isolated context → navigate → wait → render →
  response, then context cleanup.
- **As an end user**, I want `mybrowser https://news.ycombinator.com` to
  open a usable window.
  *Acceptance:* page renders, links navigate, back/reload work.
