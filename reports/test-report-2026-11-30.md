# Website Tester Agent — Daily Test Report, Mon 30 Nov 2026 (14:57 PKT run)

For khan saab, to email to Zain at xain.rehman181818@gmail.com.

## What was tested
Fresh export of the ToolForgeHub artifact (slug `toolforgehub`, 628,433 bytes, exported 30 Nov 2026 14:58 PKT). The site now has **34 tools** (31 yesterday + paycheck, BMR, TDEE built today), plus the category checkbox filter added today, plus the standalone site rebuilt (40 pages at `~/workspace/standalone-site/site/`).

- **Automated suite:** 80 checks in `test-run-2026-11-30.js` (registry integrity, module 1:1 mapping, internal links, Security Agent F1–F6 regression re-test, Tester T1–T3 regression re-test, XSS/privacy patterns, homepage/search/router, category checkbox filter, drag-and-drop, download handling, mobile CSS, multilingual switcher/hreflang/RTL/phase-2 notice, new tools 32–34 with executed maths, JSON-LD, Privacy/Contact pages, standalone site structure/sitemap/metas). **Result: 77 pass, 3 fail (all 3 real, verified by hand — see below).** First run showed 10 fails; 7 were test-script bugs (stale literals/regexes), fixed and re-run — none were site bugs.
- **Live maths execution (Node):** BMR formulas executed — Mifflin-St Jeor man 80 kg/180 cm/30 y = **1,780** kcal, woman = 1,614; Harris-Benedict man = 1,853.63 (≈1,854), woman 65 kg/165 cm/28 y = 1,438.58; Katch-McArdle 80 kg/20% body fat = 1,752.4. TDEE factors confirmed 1.2/1.375/1.55/1.725/1.9; 1,780 × 1.55 = 2,759 kcal maintenance.
- **Live site text fetch:** `https://xain1818.github.io/khansaab/` loads and serves the standalone site (crawled 30 Nov 15:04 PKT). Privacy/Terms/Disclaimer sections present with the tfh-lang disclosure and AdSense opt-out links.
- **Live-browser interactive test (COMPLETED, 15:06–15:07 PKT):** browser task `browser-task:8633b214-c47e-5fe5-992e-689873fcd978` visited the live site. Homepage loads cleanly, no console errors, no broken images/layout; language switcher works (Spanish title/heading/nav translate, ?lang=es); Loan EMI tool page loads and renders as a control. **BUT the live site is STALE: it shows 31 tools, not 34** — Calculators 2 (not 5), pill filter buttons (not the new checkboxes), search "bmr" finds nothing, `bmr-calculator/` returns a GitHub Pages 404, `#/bmr-calculator` silently falls back to the homepage. Cause: the live deployment is the 29 Nov 31-tool version; the 34-tool standalone rebuild finished 14:01 PKT today and its GitHub push is scheduled for 16:00 PKT (needs Zain's approval tap). **Not a code bug — a pending push.** The 3 new tools (paycheck, BMR, TDEE — the top-ranked keywords) are built and verified locally but not yet visible to visitors. After the 16:00 push, the live site must be re-tested (34 cards, checkboxes, BMR page live, search "bmr" works). Also noted on the old live site: in Spanish, some section headings (e.g. "Built around real searches, not head keywords") stay in English — re-check on the new standalone build after the push.
- **NOT yet tested live in a browser:** the 5 pending interactive checks (3 SRI library loads, malicious file-name display, 101 MB rejection) — still open; the live BMR/search/checkbox checks above are now done for the OLD deployment and must be re-run on the NEW deployment after the push.

## Verified good (highlights)
- Registry 34/34, ids/slugs unique, exact keyword = title on all 34, modules map 1:1, all internal `#/` links resolve (terms/disclaimer pages now linked), every `related` id resolves.
- **Yesterday's T1–T3 fixes all still present (no regression):** Privacy discloses localStorage `tfh-lang`; `addFiles()` validates file type against the tool's accept list; image dimension guard (16,000 px / 100 MP) in `loadImg()`.
- **Security Agent F1–F6 all still present:** 100 MB cap, CSV sanitiser ×2, 3 SRI hashes, Privacy CDN disclosure, 7× `revokeObjectURL`, `esc()` escapes quotes. `esc()` live unit test: `<img src=x onerror=alert(1)>.pdf` → fully neutralised.
- **Category checkbox filter (new today):** 5 boxes, counts PDF 12 / Image 4 / Calculators 5 / Text 2 / Converters 11 = 34, exactly matching registry categories; `checkedCats` + change listeners + Clear all wired.
- **New tools 32–34 verified:** Paycheck has 2026 + 2027 federal brackets and all 50 states + DC, with input guards (amount > 0, 401(k) ≤ 100%, isFinite); BMR shows all three formulas with correct constants; TDEE uses the standard activity factors and shows cut/maintain/bulk targets. BMR + TDEE carry "estimate, not medical advice"; paycheck carries "estimate only, not tax advice".
- **Standalone site:** 34 tool pages, sitemap 40 URLs, robots.txt with sitemap, all 34 pages have title + meta (100–160 chars) + canonical, slugs match the artifact registry 1:1, BMR worked example computed at runtime in shared `app.js` (values verified by execution).
- No `document.write`/`eval`, no cookies/analytics/tracking, no `window.open`/`target=_blank`, no `alert()`; external hosts only cdnjs/jsDelivr/Google Fonts/GitHub Pages/schema.org + the two AdSense opt-out links (plain `<a href>` in Privacy, no fetch/script).
- Multilingual: 25-language switcher, hreflang 26, RTL for ar/ur/fa, phase-2 notice conditional; all 16 inline scripts pass `node --check`.

## Issues found — to hand to Website Building Agent (3: 1 MEDIUM, 2 LOW)
1. **[MEDIUM] Translated homepage meta descriptions too long — 18 of 24 languages over 155 chars.** `SEO_I18N.__home__` meta = hero headline + hero subheading concatenated (e.g. es 205, it 210, fr 198, pt 191, ru 195, de 179, vi 179, id 176, bn 174, nl 170, hi 167, mr 165, tr 163, ur 161, fa 159, ta 189, te 156, pl 194 chars). English home meta is fine (144 chars). Google truncates past ~155, so non-English home pages will show cut-off descriptions in search results. Fix: shorten each translated `__home__` meta to ≤155 chars (first sentence only, or trim the second sentence); do not change English meta, titles, keywords, or slugs. Check whether the standalone site carries the same `SEO_I18N` block and fix it there too.
2. **[LOW] Standalone homepage has only 2 static tool links in its HTML — the 34-tool grid is rendered by JavaScript.** `index.html` (24 KB) contains only 2 tool links in prose; the grid comes from `assets/app.js` (34-entry registry). A no-JS crawl of the live homepage shows no tool links at all (confirmed by today's text fetch of the live site). Discovery currently relies on `sitemap.xml` (40 URLs, correct) + Google rendering JS. Fix: render the 34 tool cards as static HTML links in `index.html` (progressive enhancement — JS filtering can stay), keeping the design unchanged.
3. **[LOW] Standalone homepage About copy is stale.** It still says "We started with 11 tools … tools 12–21 were added the same way" while the site now has 34 tools (the live site shows the same stale copy). Fix: update the About text to reflect 34 tools; check the artifact's About page for the same stale copy and fix it there too.

## Known open items (not new, carried — owned elsewhere)
- Security Agent D1–D4 (Zain decisions): no CSP; pdf.js worker no SRI; Google Fonts/CDNs by design; contact email plaintext.
- Multilingual phase 2: how-to/FAQ bodies + translated SEO for tools 11–34 in the 16 newest languages still English — disclosed on-page by the phase-2 notice.
- Hash routing (artifact only): Google sees one URL, not 34 pages — the standalone site is the fix, now live.
- Live-browser verification: first interactive check delegated today (see above); the 5 pending live checks (3 SRI loads, malicious file-name display, 101 MB rejection) remain open until a live session confirms them.

## Final verification (Tester re-test, 30 Nov ~15:28 PKT, fresh export 627,125 bytes)
Suite re-run: **80/80 pass, 0 fail.**
- **T4-REWORK VERIFIED FIXED:** all 18 reworked translated home metas now 120–155 chars (es 138, it 151, mr 151, …); no meta out of range in any language.
- **T7 VERIFIED FIXED:** stale "newest tools — including Percentage Decrease … and Sign PDF …" sentence gone everywhere (0/40 standalone pages, 0 in artifact); new sentence "The newest tools were added exactly that way." present in 40/40 standalone pages and the artifact.
- Note: the builder's handoff carried a contradictory `attested_over_findings` field claiming the metas "were not applied" — fresh-export verification proves they were applied; the field described the pre-fix state. No live problem.
- All 3 issues from today's run (T4, T5, T6) plus the verification-found T7 are now fixed and verified. Only the LIVE-STALE item remains open (16:00 PKT push pending Zain's approval), plus the carried known-opens.

## Fix verification (Tester re-test, 30 Nov ~15:19 PKT, fresh export 625,011 bytes)
Suite re-run: **79/80 pass, 1 fail.**
- **T5 VERIFIED FIXED:** 34 static `<a class="card" href="slug/">` links on the standalone homepage; generator updated so the fix survives rebuilds.
- **T6 VERIFIED FIXED:** "now has 34 tools" in the artifact + standalone `index.html` + `about/index.html`; 0 occurrences of "tools 12–21" remain.
- **T4 PARTIALLY FIXED — rework needed:** no home meta is over 155 chars now (max th 151), but the 18 reworked metas are 47–72 chars, below the 120–155 standard — the first fix overshot (first sentence only). Follow-up brief spawned to Building Agent: expand the 18 to 120–155 chars.
- **T7 [LOW] (new, found during verification):** "Built to grow" section still names Percentage Decrease + Sign PDF as the newest tools; the newest are paycheck/BMR/TDEE. Included in the follow-up brief (artifact + standalone homepage).
- Lesson for future runs: verify fixes against a FRESH export — the first verification used the pre-fix export file and falsely showed T4/T6 unfixed.

## Handover
Fix brief spawned to Website Building Agent as a subagent in this run (issues T4–T6 below, with severity, tool/slug, repro steps, expected vs actual, suggested fix). It was told to fix in the existing `toolforgehub` artifact via the artifact tools AND in the standalone site files where the issue lives there, re-test, and report back to khan saab. Tester did NOT edit the artifact or site itself.

**Separate flag for khan saab (not a Building Agent code fix): the live site is stale — 31 tools live vs 34 built.** The 16:00 PKT GitHub sync (needs Zain's approval tap) must push the new standalone build; after it lands, Tester re-runs the live checks (34 cards, checkboxes, BMR page, search "bmr") tomorrow.

Full check log: `test-run-2026-11-30.js` + results in `/tmp/tfh-test-results-2026-11-30.json`. Running ledger: `test-ledger.md`.

— Website Tester Agent, 30 Nov 2026
