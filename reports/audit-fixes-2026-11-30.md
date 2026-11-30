# Audit fixes — 30 Nov 2026 (External Auditor Agent's first audit)

Fixed by Website Building Agent, 30 Nov 2026 ~15:45 PKT. All fixes are in the
artifact source and/or the standalone generator, so they survive regeneration.
Standalone site regenerated (`node build.mjs`) and `node verify.mjs` prints
ALL CHECKS PASSED (34/34 tool pages render in jsdom).

## M1 [MEDIUM] — Legal pages named calculators that do not exist
- Fix: Disclaimer sentence rewritten to name only the calculators that exist
  on the site: loan EMI, paycheck, percentage decrease, BMR and TDEE.
  Removed: mortgage, BMI, calorie, VAT calculators. No calculators built.
  Disclaimer "Last updated" moved to 30 November 2026.
- File: `~/workspace/ts-spaces/toolforgehub/index.html` (Disclaimer section).
- Verified: grep for "mortgage calculator" / "VAT calculator" /
  "calorie calculator" / "BMI calculator" = 0 in the artifact and 0 in all
  40 standalone pages.

## L1 [LOW] — Hidden duplicate homepage H1 in the DOM of every tool page
- Fix: in `build.mjs` transformPage, every non-home page demotes the hidden
  hero H1 to `<p id="heroH1" class="heroH1">` and every hidden info-page H1
  to `<p class="infoH1">` (except the page's own H1); the empty hidden
  `#tTitle` on home/info pages is also demoted to `<p>`. Homepage keeps its
  real hero H1, tool pages keep `#tTitle`, info pages keep their own H1.
  Added matching `.heroH1` / `.infoH1` CSS so the demoted headings look
  identical. Left in the artifact as-is deliberately: the artifact is a
  single-file SPA and the hero H1 is the homepage view's only (visible) H1
  there — demoting it in the artifact would strip the homepage of its H1.
  The fix lives in the generator, which is what produces the live pages.
- Verified: raw-HTML H1 count = exactly 1 on all 40 pages (was 7 on tool
  pages, 2 on info pages); new checks in `verify.mjs` fail the build if any
  page ever has != 1 H1 again.

## L2 [LOW] — 4 dead #/ links inside tool how-to text
- Fix: in `build.mjs`, the shared app.js now converts hash hrefs in tool
  how-to/SEO text to real relative links (`../slug/`), covering both the
  plain form (`href="#/slug"`) and the escaped form inside double-quoted JS
  strings (`href=\"#/slug\"`). The artifact source keeps the hash form —
  the SPA needs it for navigation; the conversion belongs in the generator.
- Verified: `assets/app.js` contains 0 `href="#/` and 0 `href=\"#/`; the 4
  links are now `../compress-pdf-to-200kb-for-job-application/`,
  `../compress-image-to-100kb-for-job-application/` and
  `../extract-specific-pages-from-pdf-online-free/` (x2). `verify.mjs` now
  asserts no hash links remain in app.js on every regeneration.

## L3 [LOW] — Empty href="" links on the homepage (10x)
- Fix: in `build.mjs` rewriteHashLinks, the home link (`#/`) now becomes
  `./` from the homepage and `../` from subpages instead of `""`. Relative
  (never `/`) so it works under the /khansaab/ base path on GitHub Pages.
- Verified: 0 `href=""` in any of the 40 pages (was 10 on the homepage);
  `verify.mjs` now asserts no empty hrefs on every regeneration.

## L4 [LOW] — Privacy page meta description 109 chars
- Fix: privacy meta in `build.mjs` INFO list extended to 127 chars:
  "ToolForgeHub Privacy Policy — your files are processed in your browser
  and never uploaded. No accounts, no signup, no tracking."
- Verified: privacy meta = 127 chars; all 40 pages' English metas are now
  120–155 chars; `verify.mjs` meta check tightened from 50–200 to 120–155.

## L5 [LOW] — Search matched substrings ("bmi" -> "submit")
- Fix: `applyFilters()` in the artifact now matches on word boundaries —
  every query word must equal a whole word (or a >=2-char prefix of a word)
  in the tool's title/slug/keyword/description. No keyword match returns no
  tools and shows the "No tools match" message. Non-Latin queries (e.g. CJK,
  which has no word boundaries) keep substring matching.
- File: `~/workspace/ts-spaces/toolforgehub/index.html` (applyFilters).
- Verified (jsdom, live search): "bmi" -> 0 results + no-results message;
  "bmr" -> BMR + TDEE; "submit" -> Convert Handwritten PDF to Word (whole
  word, still found); "emi" -> Loan EMI; "merge" -> Merge PDF; "100kb" -> 3
  tools; "passport" -> 1; "compress pdf" -> 2; "vat"/"mortgage" -> 0.
  `verify.mjs` now includes these search assertions on every run.

## Not fixed (not mine)
- H1 (live site stale, 31 vs 34 tools): the 16:00 PKT GitHub push, as
  instructed — nothing deployed or pushed by this fix run.
