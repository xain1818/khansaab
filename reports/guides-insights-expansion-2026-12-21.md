# Website Building Agent — Guides + Insights expansion, Mon 21 Dec 2026

Zain approved 21:14 PKT: more attractive humanized blogs, all essential
functionality, 10 articles/week. Implemented in source, staged only.
Hacker Tue 22 Dec 15:00 PKT retest before push (with PDF download fix,
QA P0, pilots). Nothing pushed/live.

## Implemented
- Insights hub: masthead, story search, RSS, featured story, Start-here
  rail (4), latest feed (9 cards + featured = 10 stories), newsletter
  honest mailto, editorial note. No category filters (Zain rule kept;
  labels only, search is not a filter).
- Article pages: per-story theme hero artwork (AI coral, Security teal,
  Surveillance violet, Robots green, Blockchain amber, Tech/Future),
  share/save(on-device)/copy-link/print, table of contents, drop cap,
  pull quote, related tools, sources, more stories, author box signed
  human voice (— Zain, founder), newsletter mailto, prev/next.
- Guides hub: search, RSS, art cards, newsletter. Guide articles:
  quick answer, TOC, steps, tool cards at exact step, FAQ schema,
  sources, author/newsletter/prev-next/actions.
- RSS: /insights/rss.xml + /blog/rss.xml generated every build.
- Images: original in-house CSS gradient+glyph artwork, licence ledger
  hidden_files/image-licence-ledger.md, aria-label = article title.
  No stock/copyrighted images.
- Comments deferred: spam/moderation decision for Zain. Newsletter is
  honest mailto, no fake signup/tracking.

## Content first batch: 8 new articles
Insights +6 (10 total): AI agents, password attacks defence,
surveillance cameras AI, warehouse robots, deepfake evidence,
SIM-swap defence. Human voice, sources, no hacking instructions,
no price prediction, no copied news.
Guides +2 (3 total): passport photo 2x2 at home, test keyboard
before buying used laptop. Tool-linked, FAQ, sources.

## Pace wiring
10 articles/week total (approx 6 Insights + 4 Guides) wired into
Building daily cron + work queue. Quality/token flex,
functionality-first priority; fewer if quality cannot be met,
exact count reported.

## Verification
- Backup: index.html.bak-2026-12-21-insights-expansion,
  build.mjs.bak-2026-12-21-insights-expansion,
  verify.mjs.bak-2026-12-21-insights-expansion.
- Rebuild: 163 tools, sitemap 204 URLs (196 + 8 articles).
- Journey emulator 19/19 mobile/desktop/RTL-dark: hubs, search
  narrows, article actions/TOC/author/pull/prev-next, save on-device,
  guide FAQ/tools, overflow 0, page errors 0.
- Screenshots: proactivity/insights-expansion-implemented-2026-12-21/
  (visually checked hub + article mobile, legible).
- Verify: first run 5 stale-expectation failures (sitemap/blog/
  insights counts + search counted as filter) — verify.mjs updated to
  new counts, search-only guard; rerun ALL CHECKS PASSED (163/163 jsdom, sitemap 204, download ledger guard).
- Download ledger unchanged 112+45+3+3. Emulator only; real
  phone/WhatsApp/Safari owed after Hacker + push.

## Decisions for Zain
Comments yes/no (moderation cost), topic chips vs no-filter rule
(kept no-filter), newsletter service later vs mailto now.
