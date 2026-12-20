# Functionality lacking — done now (Zain order Sun 20 Dec 2026 10:01 PKT)
Quality first, staged for 16:00 sync Approve tap, NOT live until verified after sync.

## Done in source
1. Example button pilot: "Try an example" on character-counter, remove-duplicate-lines, ai-token-counter. Fills first visible textarea + fires input/change so live result updates as if typed. Explicit pilot slugs only — no guessed sample data for calculators/medical/file tools. Expand per-tool with verified sample data.
2. Per-tool feedback: "Give feedback on this tool" beside Report a bug / Report a wrong result on every tool; opens same honest mailto bug form prefilled "Feedback: …" — nothing auto-sent.
3. Visitor pages (static, sitemap 182→186, footer links on those pages): /help/ help centre, /accessibility/ honest statement + limits, /request-a-tool/ mailto request form (visitor's email app sends), /whats-new/ dated honestly. English-first, translation backlog queued (same as privacy-proof).
4. Translation backlog B4 complete: split-pdf-by-size, compress-pdf-50kb, remove-background, image-to-text × 24 languages (guide+howto+5 FAQs+SEO), PHASE2_DONE. Machine translation, not native-reviewed. Remaining backlog: B3 (5 women's health/sleep tools), then B6–B8.
5. English bug found+fixed during B4: split-pdf-by-size how-to/FAQs/related held add-page-numbers content and a duplicate run overwrote split run. Fixed; FAQs 2→5. Changes that tool's English behaviour for the better — retest after sync.
6. Stale test fixed: journey-domain-day llms.txt check no longer hardcodes tool count.
7. verify.mjs updated: sitemap 186 + new-page existence/sitemap checks.
8. PDF Stage 2: samples already prepared + visually checked (keyboard PASS / webcam FAIL / microphone WARNING) in workspace/proactivity/pdf-stage2-hardware-2026-12-19/ — awaiting Zain design approval, NOT integrated without him.

## Verification
Build OK 153 tools, Stage A parity deep-equal, Stage B 153 tool files, sitemap 186, new pages present, example/feedback code in app-1.js. Full verify.mjs run: see final report.
Honest limits: jsdom/local only. Real-phone Chrome/WhatsApp/Safari, example-button tap, feedback mailto, split-pdf journey, RTL re-tap owed after 16:00 sync. Example/feedback button labels English-first (translation queued).
