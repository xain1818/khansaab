# Building Agent report — Translation backlog batch B5 (education & time)
Sat 19 Dec 2026, pre-refresh spare-token work (Zain order, tokens 92% used).
Staged for Sat 19 Dec 16:00 PKT sync + Zain Approve tap. NOT live, NOT deployed.

## Done
Batch B5 from translation-backlog-audit-2026-12-19 fully implemented in source
(~/workspace/ts-spaces/toolforgehub/index.html, pack B5EDU_HOWTO/B5EDU_SEO,
single exact insert before SharedUtils BLOCK 4, merged exactly like B1FIN/B2RET;
source md5 unchanged before insert, no concurrent conflict):

3 tools x 24 non-English languages (25 languages total with existing English):
- final-grade-calculator (#44), high-school-gpa-calculator (#55),
  work-hours-calculator (#61)
- Each: what-to-enter guide (rows match English: 4/5/5), full how-to
  (final-grade formula + worked example + reverse check; GPA 4.0 scale,
  weighted/unweighted, percentage conversion scale + worked example;
  work-hours 5-step list + overtime/night-shift worked examples),
  all 5 FAQs, CTA, translated SEO keyword/title/meta (meta max 152 chars),
  PHASE2_DONE added in the same change so the English phase-2 notice
  disappears for these 3 tools.
- Locale care per audit: GPA US 4.0 scale explicit in guide/how-to/keyword/
  meta (Honors/AP/IB/Dual Enrollment names kept); work-hours overtime
  40h/1.5x kept as editable defaults with local-rule wording, currency
  symbol editable; final-grade A-D scale explicit. English content,
  slugs, titles and SEO untouched. Existing translated title/desc packs
  reused for SEO title/meta.

## Verification
- Automated parity vs English: guide rows 4/5/5, 5 FAQs per tool/language,
  key numbers exact in all 24 languages (final 85/20/90/110/60/10/-40/33.3/68,
  GPA 4.0/0.5/1.0/0.3/3.7/3.3/5.0/93+/3.46/3.76, work 09:00/17:30/30/40/1.5/
  8/800/42.5/2.5/875/37.5/44/22:00/06:00/7.5).
- Rebuild: node build.mjs OK. 143 tools, sitemap 166 (unchanged by B5),
  howto packs 131->134 and SEO packs 132->135 per language,
  English core JS 461,875 bytes raw.
- node verify.mjs: ALL CHECKS PASSED, tool pages rendering 143/143.
- Journey spot checks 18/18 on built language files: es, de, ar, ur, hi, zh
  x 3 tools present (tool+howto+seo), PHASE2_DONE in source/core,
  Arabic/Devanagari/Han script checks pass.

## Honest limits
- Translations are machine-authored, not native-speaker reviewed.
- Checks are jsdom/emulator only — not real-phone proof. Real-phone /
  WhatsApp / Safari re-tap owed after the 16:00 sync, incl. RTL order
  for ar/ur/fa.
- B5 covers guide/how-to/FAQ/CTA/SEO. It does not prove every
  control/result label is translated; the audit's separate
  controls/results label audit is still recommended.

## Remaining backlog
9 deep-translation tools left: B3 women's health & sleep (5),
B4 file/image/text (4); then B6 top-10 packs, B7 category-hub content,
B8 trust/long pages. Phase-2 notice remains only for B3/B4 tools.
Queue updated: work-queue-quality-over-quantity.md.

## Required from Zain
Nothing new. Only the already-planned Sat 19 Dec 16:00 PKT sync
Approve tap, which will carry B5 live with the rest of the staged bundle.
