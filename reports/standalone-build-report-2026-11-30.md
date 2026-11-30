# Standalone-pages rebuild — build report, 30 Nov 2026

Ordered by Zain 30 Nov 2026 13:52 PKT: "dont leave any step build standalone pages we just buy domain and integrate it later you must done your part 100 percent not leave anything."

## What was built

ToolForgeHub rebuilt from the hash-routed single page into a real multi-page static site.
Source of truth: the current `toolforgehub` artifact source (`~/workspace/ts-spaces/toolforgehub/index.html`, 34 tools, incl. animated placeholder, category checkbox filters, Security fixes).

Output (ready for GitHub Agent to push): `~/workspace/standalone-site/site/`
- `index.html` — homepage (own real page)
- 34 tool pages, one folder each: `<slug>/index.html` (e.g. `/paycheck-calculator/`, `/bmr-calculator/`, `/tdee-calculator/`, … all 34 slugs)
- 5 info pages: `about/`, `contact/`, `privacy/`, `terms/`, `disclaimer/` (each its own page)
- `assets/app.css` + `assets/app.js` — shared stylesheet and app script (extracted from the single file, unchanged behaviour)
- `sitemap.xml` — 40 URLs (home + 34 tools + 5 info pages)
- `robots.txt` — Allow all + sitemap line
- Total: 44 files, 1.9 MB

## How each tool page works (real, indexable)

- Every tool page is a complete HTML document with its own `<title>` (exact keyword title + " — ToolForgeHub"), its own meta description (the tool's own meta, 120–155 chars), canonical link, Open Graph/Twitter tags, hreflang for all 25 languages, and JSON-LD (WebPage + FAQPage with the tool's real FAQs).
- The tool's H1, description, how-to, FAQs and related tools are ALSO written into the page as plain static HTML, so Google sees the content even without running JavaScript. When JS runs, the app re-renders the same content and the tool works exactly as before.
- Routing: the app JS was patched in exactly two places — (1) `route()` now prefers the page's own slug (set by a tiny boot script in each page), falls back to the old `#/slug` hash, then derives the slug from the URL path; (2) tool cards now navigate to the real page (`__goTool`) instead of setting the hash. Everything else in the app is byte-identical logic.
- Internal links are all relative (`../`, `paycheck-calculator/` …), so the site works under any base path — GitHub Pages `/khansaab/` today, a custom domain root tomorrow.

## What is unchanged

- Design: clean white + professional blue, identical CSS.
- 25 languages: switcher on every page, choice remembered (`tfh-lang`), RTL for ar/ur/fa, `?lang=` links.
- Tools: all client-side, light/fast, homepage still loads 0 KB of PDF-library JS (libraries lazy-load on first use only).
- Search: animated placeholder intact (verified typing "Paycheck Calculator"); category checkbox filters intact (5 categories with live counts); search + filters combine.
- Security fixes intact in the shared app.js: 100 MB cap, CSV sanitisation, SRI hashes, esc() hardening, encrypted-PDF refusal (`isEncrypted`), delete/extract page-range clamps.
- SEO: exact keyword = title/H1/slug on all 34 tool pages; own meta, how-to, FAQs, related tools, JSON-LD.

## Domain integration (later — the ONLY step left)

- Do NOT hardcode a domain anywhere: the only absolute URLs in the whole site are canonical / hreflang / sitemap, and they all come from ONE value: `~/workspace/standalone-site/site.config.json` → `baseUrl` (currently `https://xain1818.github.io/khansaab`, the live address).
- When Zain buys the domain: (1) change `baseUrl` in `site.config.json` to the new domain (e.g. `https://tooldockly.com`), (2) re-run `node build.mjs` in `~/workspace/standalone-site/`, (3) push the regenerated `site/` contents, (4) point the domain's DNS at GitHub Pages (A records / CNAME per GitHub's instructions), set the custom domain in repo Settings → Pages, enforce HTTPS, (5) submit the new sitemap in Google Search Console. That is the whole domain step — no code changes.

## Verification (all passed, 30 Nov 2026)

Run: `node build.mjs` then `node verify.mjs` (in `~/workspace/standalone-site/`).
- `node --check` on `assets/app.js`: OK.
- 40 pages exist; sitemap lists exactly 40 URLs; robots.txt correct.
- No `#/` hash links remain in any page (4 were found inside prefilled how-to text and fixed).
- Every tool page: correct `<title>`, meta 50–200 chars, canonical ending in `/<slug>/`, H1 present.
- jsdom render test (real DOM, scripts executed): homepage shows 34 cards + 5 category checkboxes; all 34/34 tool pages open the tool view with correct H1, description, how-to (≥50 chars), ≥3 FAQs, related tools, no JS errors; all 5 info pages open the right view; pathname fallback works (a tool page with no boot slug still opens via the URL path).
- HTTP test (local server): every page, sitemap, robots, assets return 200.
- Interactive spot checks: placeholder animator types "Paycheck Calculator"; ticking Calculators shows exactly 5 cards; search "bmr" shows 2 cards (BMR + TDEE).
- BMR calculator end-to-end in jsdom: 30y male, 80 kg, 180 cm → 1,780 kcal/day Mifflin-St Jeor, 1,854 Harris-Benedict — matches the 30 Nov build report exactly. (jsdom lacks `URL.createObjectURL`/`scrollTo`; both were stubbed in tests only — real browsers have them.)

## What I could NOT finish / honest limits

- Live-browser check: no real browser was available in this run, so the pages were verified in jsdom + over local HTTP, not in Chrome. The External Auditor / Tester should click through the live site once GitHub Agent pushes it.
- Live Google indexing cannot be verified until the site is pushed and submitted to Search Console — Google has to crawl the new URLs first.
- The `toolforgehub` artifact itself was NOT changed: it is still the single-page app and remains the working copy for daily builds. IMPORTANT for future builds: after any daily tool/SEO/security change to the artifact, re-run `node build.mjs` to regenerate the standalone site before pushing to GitHub, or the live standalone site will go stale. The generator reads the artifact source fresh each time, so regeneration is one command.

## For GitHub Agent (push instructions)

See `~/workspace/standalone-site/README.md`. In short: push ONLY the contents of `~/workspace/standalone-site/site/` to the repo root of xain1818/khansaab (replace root `index.html`, add the 34 tool folders, 5 info folders, `assets/`, `sitemap.xml`, `robots.txt`). Do NOT push `node_modules/`, `build.mjs`, `verify.mjs`, `spotcheck.mjs`, `bmr-check.mjs` or `site.config.json` — those are build tools, not the site.
