# QA evaluator 6 visual bugs — fixed staged, Mon 21 Dec 2026

Evaluator verdict 22:02 PKT (Gmail 1a2998e4bfa6a297): hold push until 6
visual bugs fixed + Hacker retests full bundle. All 6 analysed against
staged source/screenshots — all 6 valid. Fixed in source, staged only,
nothing pushed/deployed. Functionality/purpose/goal intact; no button,
function, URL, language or download-ledger entry removed/changed.

## Bugs and fixes
1. Zero-gap feedback buttons (desktop Finance/Hardware/AI + Try an
   example): `.bugRow` was text-align:center with inline-flex buttons and
   no gap. Now flex wrap, gap 8px, centred. Measured min gap 8px on
   Finance/Hardware (3 buttons) and AI Token (4 incl. Try an example).
2. Wrapping desktop header nav: root cause CSS specificity —
   `.navlinks a{display:inline-flex}` outranked `.drawerOnly{display:none}`,
   so About/Contact/Privacy/Terms/Disclaimer/Verify showed on desktop and
   squeezed links into wrapping. Fixed `.navlinks a.drawerOnly{display:none}`
   (drawer ≤860px shows them), nav links nowrap/flex-none. Desktop header
   now one row: All tools / Browse categories / Guides / Insights +
   Language + Dark. Secondary links remain in footer + mobile drawer.
3. Intro box in paired-input grid (Simple Interest desktop): intro `<p>`
   sat in left grid half. `#tControls>p/.note/.enterGuide/.privacyLine`
   now grid-column 1/-1 at ≥721px. Measured intro 964px of 1018px controls.
4. Confetti on larger PDF (587 B → 719 B): celebration only when
   output < input AND under target. Class sweep: PDF 100/200/500/50 KB
   notes now honest "No smaller copy was possible — your original is
   already under X, keep/use the original" (1 MB tool already had this
   branch); image/PNG compressors celebration guarded output<input too.
   Exact repro journey: 587 B → 719 B, no 🎉, honest message shown.
5. Competing Vitamin D gauges: old green/pink medBar removed from Vitamin D
   screen row (PDF report bar unchanged); single 5-segment gauge kept with
   colour-dot legend (labels readable, not shredded in narrow bands);
   "34 ng/mL = 85 nmol/L" nowrap, one line.
6. Wrong privacy noun Keyboard: hardware non-camera tools now
   privacyInputs "Your inputs stay in your browser. Nothing you press or
   type is sent or stored." New key + privacyCalc translated all 24
   non-English languages (machine translation, EN fallback removed).

Minor polish: EMI mini-cards equal height (77/77/77/77 measured);
result/output bottom padding mobile so back-to-top arrow clears callout;
Arabic RTL "Loading language…" toast confirmed auto-dismiss (opacity 0).

## Verification (three-layer)
- L1 exact findings: gap 8px ×3 pages, header one row/no drawer links,
  intro full width, compress 587→719 no celebration, Vitamin D 1 gauge/
  0 medBar/legend/value one line, keyboard inputs noun.
- L2 full journeys: Simple Interest result 1,000; EMI result + equal
  cards; Vitamin D 34→85 result; Compress real PDF in/out (local
  pdf-lib 1.17.1 same version served for CDN in emulator).
- L3 sweep: homepage desktop/mobile/Arabic RTL 163 cards overflow 0,
  header check, toast dismiss, zero page errors.
- Journey total 29/29. Rebuild 163 tools/204 pages, UI keys 361/language.
  Verify ALL CHECKS PASSED incl. new QA6 guards in verify.mjs
  (bug-row gap, drawer specificity, nowrap, intro span, compress guard,
  single gauge, privacyInputs) + download ledger 112+45+3+3.
- Emulator only; real phone/WhatsApp/Safari owed after Hacker + push.

## Status
STAGED ONLY. These fixes are post-clearance: Real-User Hacker must
retest full staged bundle (PDF fix + QA P0 + pilots + Guides/Insights +
all-pages rollout + these 6 fixes) and give CLEAR FOR PUSH before any
push/approval message. Then Zain Approve tap, rollback SHA, live smoke.

Screenshots: ~/workspace/proactivity/qa-evaluator-6bugs-2026-12-21/
Journey: ~/workspace/testing/device-emulator/journey-qa-evaluator-6bugs-2026-12-21.mjs
Backup: index.html.bak-2026-12-21-qa-evaluator-6bugs
