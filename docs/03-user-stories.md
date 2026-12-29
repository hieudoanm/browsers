# 03 — User Stories

- **As a developer**, I want
  `browserverless screenshot https://example.com --output out.png` to produce a
  PNG so I can snapshot pages in scripts. _Acceptance:_ CLI exits 0 and
  `out.png` is a valid screenshot.
- **As a service author**, I want `POST /api/v1/scrape` or `/api/v1/screenshot`
  on `browserverless serve` to return HTML/PNG for a URL so I can render pages
  without a display. _Acceptance:_ request → isolated context → navigate → wait
  → render → response, then context cleanup.
- **As an end user**, I want `browserverless open https://news.ycombinator.com`
  to open a usable window. _Acceptance:_ page renders, links navigate,
  back/reload work.
