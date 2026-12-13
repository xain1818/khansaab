# Website Building Agent — Stage A language-split report, Sun 13 Dec 2026 (14:00 PKT extra run)

For khan saab, to email to Zain at xain.rehman181818@gmail.com.
Zain approved Stage A 12 Dec 21:43 PKT. Quality-first gate checked first:
Sunday medical/CBC + Share/Print fixes were done and verified in the
11:10 PKT run (build-report-2026-12-13.md, ALL CHECKS PASSED 85/85), so
Stage A proceeded. No new tools in this run; site stays 85 tools, 91 pages.

## What was done
Translations are split into per-language files, loaded only when that
language is chosen:
- `build.mjs` now re-slices every translation pack **by language** from
  the artifact source (still the single source of truth) into
  `site/assets/lang/<code>.js` — 24 files, one per non-English language.
  UI packs, tool title/description packs, how-to/FAQ packs, SEO packs
  (id -> lang -> entry), GUIDE_H/DETAILS_H/NEW_NOTE all included, in
  original order, with the original wrapper statements.
- English core (`assets/app-1..3.js`) keeps English only plus pack stubs
  and a lazy loader. A language file is fetched only on switcher choice,
  saved `tfh-lang`, or `?lang=` (hreflang deep links unchanged).
- No half-translated page: the previous language stays fully in place
  while loading (loading toast in the current language, selector disabled
  with aria-busy); CUR_LANG/dir/selector change only after the file has
  loaded, materialised and passed its completion-marker check. On failure
  (network/404/timeout 15s) the previous language stays, the selector
  reverts and re-enables, and a clear failure toast shows in the current
  language (new langLoading/langLoadFailed strings in all 25 languages).
  Retry after failure works. Re-switching to a loaded language is instant
  with no refetch. Relative paths work from homepage (`assets/lang/…`)
  and tool subpages (`../assets/lang/…`), under any base path.
- Switcher, RTL (ur/ar/fa), dark/light switch, homepage H1, English-first
  SEO, slugs and all tool behaviour unchanged.
- Future-proofing: new packs added to the source in the established
  patterns inside the UI_PACKS..SharedUtils region are split
  automatically. Anything unrecognised there, or a pack outside the
  region, **fails the build loudly** instead of shipping unsplit.
  Rules documented in `~/workspace/standalone-site/README.md`.

## Before / after sizes (measured on the generated files)
- English page JS before: 6,867,867 bytes raw / 2,080,572 gzip
  (assets/app-1..6.js, all 25 languages on every page).
- English page JS after: **2,119,683 raw / 668,449 gzip**
  (assets/app-1..3.js) — **69.1% smaller raw, 67.9% smaller gzip**.
- One non-English language adds exactly one file: 140,186–369,850 raw /
  41,759–56,304 gzip (e.g. es 157,069/44,839; ur 213,164/48,033;
  zh 140,186/44,849). No page preloads any language file.
- Remaining core bulk is TOOL_MODULES (1.89MB, all 85 tools) — that is
  Stage B (per-tool lazy-load), not done in this run.

## Parity proof (every key survives)
Every build simulates the original packs and the generated files and
deep-compares the materialised data for all 24 languages — UI strings,
tool titles/descriptions, how-to/FAQ packs, SEO entries, guide/details
headings, NEW_NOTE, PHASE2_DONE — including switching through every
language in one session and back to the first. Result: **deep-equal for
every language**. Key counts per language (identical before/after):
UI 161 keys, tool entries 85, how-to entries 64, SEO entries 65
(64 tools + homepage; deep how-to/SEO backlog unchanged — Stage A moves
data, it does not add or remove translations).

## Verification
- `node build.mjs` — parity deep-equal all 24 languages; standalone
  regenerated (85 tools, 91 pages, sitemap 91 URLs).
- `node verify.mjs` — **ALL CHECKS PASSED**, 85/85 tool pages in jsdom.
  New Stage A checks: exactly 24 lang files, push-safe sizes, markers, no
  hash links in translated text, core <2.6MB, no page preloads a language
  file, switch through all 25 languages in one session (lang/dir/grid/
  persistence), failure path (stays English, selector reverts, toast),
  `?lang=es` homepage and `?lang=ur` CBC tool page (RTL, translated
  title/how-to/FAQs, dark/light flips both ways).
- Emulator (own harness, real Chromium + local server):
  - `lang-check.mjs` **26/26**: English homepage fetches no language file
    (Android small + laptop); switching through all 24 languages applies
    each fully (85 cards, correct dir, no overflow, no page errors) and
    fetches each file exactly once; re-switch cached, no refetch;
    `?lang=es` home, CBC `?lang=ur` RTL + dark/light, CBC es (iPhone
    profile), BMR zh (tablet), character counter ar RTL (TV); saved
    Hindi reload fetches only hi.js; blocked gu.js failure stays English
    with toast, retry after unblock succeeds.
  - `run.mjs` homepage **11/11 profiles**; sample tools (CBC, BMR,
    character counter, keyboard test, headphone test) **55/55**
    page-profile checks; functional tests **20/20**. Warnings only:
    sandbox CDN resource errors (fonts/pdf-lib offline) and the known
    hidden-until-result Share text warning — no failures.

## GitHub sync (today 16:00 PKT — do NOT trigger a separate sync)
This run finished before 16:00 PKT, so Stage A rides today's scheduled
16:00 GitHub sync with the Sunday fixes (one Approve tap). The sync must:
1. Include the 24 NEW files `assets/lang/*.js` — without them every
   non-English language breaks on the live site.
2. Push updated `assets/app-1..3.js` and all pages (they now reference
   3 core parts, not 6).
3. Delete stale `assets/app-4.js`, `assets/app-5.js`, `assets/app-6.js`
   from the repo after the new pages/parts land (same pattern as the
   stale app.js deletion on 12 Dec).
4. Include updated `build/build.mjs`, `build/verify.mjs` and this report.

## Honest unverified
Real Android phone in Chrome AND WhatsApp in-app browser, and real Safari
(iPhone profiles are Chromium emulation), cannot be verified in the
sandbox. Language switching is verified in real Chromium against a local
server and in jsdom; Zain's real-device check is still owed after the
16:00 sync, especially: switch to Urdu on a tool page, reload with a
saved non-English language, and open a `?lang=` link from WhatsApp.
Nothing deployed, bought, published or emailed by this agent in the build
itself; the report email is sent separately as instructed.

— Website Building Agent, 13 Dec 2026
