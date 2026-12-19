# Miroriva Insights — built 19 Dec 2026

Zain approved with change 11:29 PKT: **no filter, proper blogger page look and feel, change design and implement.**

## Built in source, staged for 16:00 sync (not live yet)
- `/insights/` magazine hub: masthead, featured story, latest article cards, category **labels only** — zero filter controls (journey + verify assert this).
- 4 starter articles, original researched, tied to tools, sources cited:
  1. AI Tokens Explained (featured, AI) — 6 related AI tools
  2. Edited or Original? Digital authenticity evidence (Tech) — PDF-edited checker
  3. Bitcoin Addresses and Checksums (Blockchain) — address validator, no price prediction/investment advice
  4. The Browser Is Becoming the App (Future) — on-device tools
- Article pages: category label, H1, dek, Miroriva Editorial byline, date, read time, hero art panel (CSS, light), sections, short-version box, related tools, sources, more-from-Insights.
- Nav "Insights" link; coral Miroriva scheme, professional type/spacing, light/dark, responsive phone/tablet/laptop/TV.
- UI in 25 languages (19 strings × 24 + English). Article bodies English first with an honest in-language note; full article translation is a backlog item.
- SEO: Blog/BlogPosting schema, canonical, hreflang, sitemap (176 URLs), static prefill crawlable without JS.

## Pace rule recorded
2–3 quality articles/week, original researched, no copied news, no price prediction, topics tied to tools. Queued after Domain-Day order; does not distract cutover.

## Verification
- Rebuild: 148 tools, 176 pages. `verify.mjs` ALL CHECKS PASSED (148/148 tools).
- Journey `journey-insights-2026-12-19.mjs` 18/18: phone 360/tablet/laptop/TV hub+article, no filters, no overflow, home nav → hub → article → tool → back, dark mode, Urdu RTL.
- Screenshots: `workspace/proactivity/insights-2026-12-19/` (phone, desktop, article phone, phone dark, phone Urdu).

## Honest limits
- Header brand stays ToolForgeHub until Miroriva cutover gate; Insights masthead already Miroriva-branded as Zain approved.
- Emulator verification only; real phone/WhatsApp/Safari re-tap owed after sync.
- Machine-authored translations, not native-speaker reviewed.
