# "What to enter" guides — build log, 2 Dec 2026

Zain order (2 Dec 2026 16:34 PKT): every tool that has inputs must explain,
briefly and in plain language, what each field is, what to type in it, and
what happens if it is left blank — placed directly below the tool (bottom of
the tool area, first thing in the how-to section, NOT at the bottom of the
page). Salary Calculator first, then the same pattern for every other tool
with inputs.

## What was built

- New `.enterGuide` CSS in the artifact `<style>` (flows to `assets/app.css`
  on regeneration): white card, thin neutral border, 4px blue left edge,
  theme-aware vars (`--surface`, `--line`, `--blue`, `--ink`, `--muted`).
  Small labelled box, heading "What to enter", definition list of fields.
- A per-module `guide` field (HTML) on **22 modules** — all 8 calculators
  (salary UK, paycheck, BMR, TDEE, loan EMI, percentage decrease, simple
  interest, credit card payoff) plus 14 option/input tools (extract-pages,
  compress-image 100KB, pdf-to-jpg, add-page-numbers, pdf-to-pptx,
  compress-png-100kb, resize-instagram, remove-duplicate-lines,
  character-counter, delete-pages, sign-pdf, redact-pdf, rotate-pdf,
  webp-to-jpg).
- A shared `fileGuide(t)` fallback (artifact SPA + `build.mjs`) for file-only
  tools without their own guide: built from the registry entry (`hint` /
  `accept`, `multiple`) — which file to drop, one file at a time, each under
  100 MB, wrong file refused with a message, nothing uploaded.
- Renderers prepend the guide to the how-to, so it is the FIRST thing inside
  `#tHowto`, directly below the tool:
  - SPA `openTool()`: `guide = locHowto ? '' : ((mod && mod.guide) || fileGuide(t))`
    then `howto = guide + (locHowto || mod.howto || seo.howto || '')`.
    (Translated how-to for top-10 tools in non-English shows without the
    English guide — translated bodies are phase 2, same as before.)
  - `build.mjs`: `const howto = (mod.guide || fileGuide(t)) + (seo.howto || mod.howto || '')`.

## Salary guide (all 6 fields, facts exactly as verified from the live code)

Gross salary (£) — required, blank/zero → "Enter your gross salary — an
amount above zero." · That salary is paid — per year / per month / per week
(multiplies to a yearly figure). · Tax code — default 1257L; blank → 1257L;
unrecognised code → clear error naming example codes; 1257L = number × 10 =
£12,570 tax-free allowance; BR (20% on everything, e.g. second job), D0
(40% / 42% Scotland), D1 (45% / 48%), NT (no tax), K codes (negative
allowance); use the code on your payslip, leave 1257L if you do not know
yours. · Pension contribution (% of salary) — blank = 0, must be 0–100. ·
Student loan plan — None / Plan 1 (before Sept 2012, 9% above £26,900) /
Plan 2 (Sept 2012–July 2023, above £29,385) / Plan 4 (Scotland, above
£33,795) / Plan 5 (courses from Aug 2023, England, above £25,000) /
Postgraduate (above £21,000 at 6%). **There is no Plan 3 in the UK system**
— stated plainly in the guide. · Tax region — England/Wales/NI vs Scotland
(different bands). Rates note (2026/27, £12,570) already on the page, kept.

## Corrections / findings while auditing

- **No calculation, SEO title/meta/slug/H1, design, or card-navigation
  change.** No placeholder or label needed correcting: every blank behaviour
  in the guides was re-checked against the live `run` code and matches
  (including salary tax-code blank → 1257L, simple-interest "exactly one
  blank solves for it", BMR/TDEE blank → "must be above zero" error).
- **Audit correction:** the earlier audit note said all 22 target modules
  have a `howto:` field — that was wrong for 3 of them. `extract-pages`,
  `compress-image` (100KB) and `rotate-pdf` have NO own `howto:` in
  TOOL_MODULES (their how-to comes from SEO_CONTENT). Their `guide` fields
  were placed at the end of the module block instead, and the renderers
  prepend the guide the same way, so the result is identical.
- **Compress image 20/50/200KB tools:** they have NO target-size input (the
  target is fixed by the tool — "no adjustable target input" from the 1 Dec
  build), so they correctly get the file-only `fileGuide` fallback ("File:
  JPG or PNG images…"), not a target-size line. The 100KB compressor does
  have the input and got the full guide with "Target size (KB)".

## Implementation incidents (both caught before any push)

1. First insertion script used unbounded `find("\n  howto:'")` from the
   module start — for the 3 modules without their own howto it jumped into
   the next module, and stale absolute offsets (insertions shift later
   positions) misplaced guides. Caught by `node --check` (SyntaxError).
2. The file was reverted byte-perfect (569,266 bytes, the exact pre-edit
   size, 0 guide/enterGuide/fileGuide strings left) and the script was
   rewritten: module blocks scoped by column-0 keys, positions re-found
   from the current source on every iteration, reverse file order, comma
   added after the final `run:` field for the 3 no-howto modules.
   Re-applied cleanly.

## Verification

- `node --check` on the extracted artifact script: OK. `node --check`
  on `build.mjs`: OK.
- `node build.mjs && node verify.mjs`: **40 tools, 46 pages, 40/40 tool
  pages render in jsdom, ALL CHECKS PASSED** (sitemap 46 URLs).
- Static pages: salary guide renders first inside `#tHowto` with all 6
  fields; paycheck 8 fields, BMR 5, simple interest 6, credit card payoff
  4, extract-pages 2, compress-image 100KB 2, rotate-pdf 2 — all first in
  `#tHowto`. **40/40 tool pages carry a guide** (the 5 pages without one
  are the info pages: about/contact/disclaimer/privacy/terms — correct).
  Fallback guide verified live in the text: "File: PDF files only. One
  file at a time, each under 100 MB…" and "Files: Add 2 or more PDF
  files…".
- SPA jsdom probe (`standalone-site/spa-guide-probe.mjs`, kept as a
  regression guard): salary guide present with all 6 fields, no-Plan-3
  note present, guide is first child of `#tHowto`; merge-pdf fallback
  guide present with correct text. ("Not implemented: scrollTo" lines are
  jsdom noise, not errors.)
- Click test (`click-test-2026-12-01.mjs`): **CLICK TEST PASSED** — the
  card-navigation fix is intact.
- Script used: `/tmp/apply-guides.py` (guide texts + edits, re-runnable).

## Not done (by design)

- **NOT pushed to GitHub** — khan saab pushes and verifies live.
- Translations: English guides only; translated bodies are phase 2 (same
  pattern as how-to/FAQ bodies).
- Live-browser check of the guides rendering is khan saab's job after
  the push (jsdom cannot prove visual placement).
