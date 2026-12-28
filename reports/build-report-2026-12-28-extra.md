# Extra hardware/medical run — Mon 28 Dec 2026 07:30 PKT

Verdict: cleanup staged, 0 new tools. Shared daily cap usage: 0 of 2–3.
No keyword sign-off existed for a new hardware/medical tool today
(regex tester + E42 evidence are today's Keyword/SEO checks), so the
data gate correctly kept builds at zero and cleanup went first.

## Staged (NOT live — Hacker 15:00 CLEAR exact + Zain Approve first)
Staged source sha256 908eb8601f55669b4a3b280481feaa96392ccc6e314b66fcd1f912bbff9eeae5
on live base 684f9661. Backup: extra-2026-12-28/index.html.bak-pre-extra.

1. Decimal-comma class (in-scope): 20 inputs converted type=number ->
   text+inputmode (ovulation 5, period 2, weeks-pregnant 1,
   pregnancy-due-date 1, heart-rate 2, TV size/distance 2, screen
   custom W/H 2, running time/pace boxes 5). type=number stripped the
   comma (28,5 -> 285; 65,5 -> 655). Parsers already strict
   (tfhParseNum / whole-number checks).
2. Silent-default defect: ovulation, period, weeks-pregnant and
   pregnancy-due-date silently used a 28-day cycle (and 5-day period /
   14-day luteal) when the entry was junk or cleared. Now plain-rejected
   with the existing range message. Optional shortest/longest blank
   still means same-as-usual.
3. Comma-stripping parsers: daily-calorie, GLP-1 and protein read
   70,5 kg as 705 kg. Swapped to the one strict parser; the identical
   4 finance copies (1099, 50/30/20, savings-goal, Roth IRA) got the
   same one-line swap rather than leaving a known silent-wrong class.
   Blank=null / junk=NaN contract preserved.
4. Running pace plausibility (queued): 99,999 km in 50:00 gave 0:00
   pace. Distance over 2,000 km and pace outside 1:00–60:00 per km now
   plain-rejected in both modes.
5. Calculator Copy/Share/Print class (queued): BMR and TDEE were
   download-only — now Copy/Share/Print row + result text.
   Ovulation and period had Copy/Share only — Print added.

## Verified
- Rebuild + verify: ALL CHECKS PASSED, 183/183 tool pages, sitemap 225,
  download ledger 132 PDF + 48 real + 3 txt + 0 guide-only.
- Journey (jsdom emulator only): 19/19 — valid, decimal-comma, junk,
  cleared, huge-distance and impossible-pace cases on running,
  ovulation, period, BMR, TDEE, daily-calorie, TV, heart-rate.
- Medical disclaimer sweep: 43/43 medical+health built pages carry
  does-not-diagnose / not-medical-advice wording.
- type=number inputs remaining site-wide: 163 (was 183) — wider class
  stays queued for Building, parser-checked per tool, never blind.

## Unverified / next
- Real-phone / WhatsApp / Safari / hardware: unverified, owed after push.
- Nothing pushed. Hacker 15:00 must CLEAR exact staged release, then
  Zain Approve (card verified pending, WhatsApp + main chat), then
  16:00 sync + live smoke + IndexNow.
- Queued next: wider decimal-comma class (163 inputs), icons 58,
  language Batch 1, E42/regex evidence outcomes from Keyword/SEO today.
