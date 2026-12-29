# AGENTS.md — packages/landing

Next.js 16 (App Router) static-export landing page + docs site, Tailwind CSS
v4 + DaisyUI 5, deployed to GitHub Pages at
`https://hieudoanm.github.io/browserverless/` (project site —
`basePath: "/browserverless"`, `assetPrefix` likewise in production).

## Layout

- `src/app/layout.tsx` — metadata, fonts, and the global `Navbar`/`Footer` (all
  content passed as props; the Docs dropdown is fed by `getDocPages()`).
- `src/app/page.tsx` — marketing page content passed to the shared components.
- `src/app/docs/[[...slug]]/page.tsx` — docs catch-all; renders every Markdown
  file under `docs/` as a static page at `/browserverless/docs/<path>/` with
  search, sectioned sidebar, "On this page" TOC, and prev/next navigation.
- `src/app/api/search-index/route.ts` — `force-static` GET emitting the docs
  search index as JSON for `DocsSearch`.
- `src/components/molecules/` — shared components (`Navbar`, `Hero`, `Features`,
  `CTA`, `Footer`, `SectionHead`, `Terminal`, `DocsSearch`). These files are
  **byte-identical across all `hieudoanm/*/packages/landing` repos** — do not
  fork them; pass content via props instead.
- `src/lib/docs.ts` — Markdown → HTML pipeline (`marked`), front matter
  (`title`, `order`), relative/`.md` and absolute `/docs/…` link rewriting to
  `/browserverless/docs/*`, GitHub-style heading ids, TOC and plain-text
  extraction for search. `getDocPages` is the only accessor — keep markdown
  parsing out of components.
- `src/lib/sections.ts` — `DOC_SECTIONS` sidebar groups and `sectionLabel`.
- `src/lib/site.ts` — repository/site URLs and constants.
- `src/app/globals.css` — Tailwind v4 imports + the custom DaisyUI
  `browserverless-light`/`browserverless-dark` themes (dark default).
- `docs/` — documentation source, organized as `<group>/<chapter>.md`. Groups:
  `guide/` (getting-started, cli), `api/` (http-api, mcp), `deployment/`
  (docker, aws, azure, gcp, terraform, heroku, render), `project/`
  (architecture, packaging, roadmap). `README.md` at the root is the docs
  landing page; `order` front matter controls nav order. In-doc links may be
  relative `.md` paths or absolute `/docs/<group>/<chapter>/` paths — both are
  rewritten by `lib/docs.ts`.
- `public/` — `favicon.ico`, `favicon.svg`, `logo.svg`, `og.png`, `robots.txt`,
  `sitemap.xml`, `humans.txt`, served under `/browserverless/` in production.
  Canonical sources live in `assets/branding/svg/` — regenerate PNGs with
  `assets/svg-to-png.sh` and `public/` assets with `assets/landing-assets.sh`;
  do not hand-edit the PNGs.

## Commands

```bash
pnpm install
pnpm run dev      # dev server (basePath applies)
pnpm run build    # static export → out/ (uploaded to Pages by CI)
pnpm run lint
pnpm run typecheck
```

## Conventions

- Keep `output: "export"` in `next.config.ts` — the site must build to static
  HTML in `out/`; the only route handler is the `force-static`
  `api/search-index` GET that emits JSON at build time.
- `basePath`/`assetPrefix` are `/browserverless` in production builds;
  `next/link` and metadata get it automatically, raw `<img src>` paths must
  include it (see the `LOGO` constant in `layout.tsx`).
- Themes are `browserverless-light`/`browserverless-dark` (dark default) via
  `data-theme` on `<html>`; accent colours differ per repo.
- Fonts: Inter via `next/font`; mono stack for terminal/code only.
- Design follows the "AI unslop" rules: no filler badges, monospace only for
  code/commands, real CLI output in demos.
- The landing page markets the CLI only — no app functionality.
- Docs content should stay accurate to `docs/` and `README.md` at the repo root;
  when behaviour changes, update `docs/` in the same change.

## Validation

- `pnpm run lint`, `pnpm run typecheck`, `pnpm run build` — the same checks CI
  runs before the Pages deploy.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may
all differ from your training data. Read the relevant guide in
`node_modules/next/dist/docs/` (resolved from this file's directory; in
monorepos the `next` package may not be visible from the repo root) before
writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a
diff only re-creates the uncommitted change; committing it with your work keeps
the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during
`next dev` or `next build` are part of the `experimental.agentUpgrade` workflow.
Follow these reminders' instructions while respecting user instructions
declining upgrades.

<!-- END:nextjs-agent-upgrade -->
