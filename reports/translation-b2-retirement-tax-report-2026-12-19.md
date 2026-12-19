# Building Agent report — Translation backlog batch B2 (retirement & tax)
Sat 19 Dec 2026, pre-refresh spare-token work (Zain order, tokens 90% used).
Staged for Sat 19 Dec 16:00 PKT sync + Zain Approve tap. NOT live, NOT deployed.

## Done
Batch B2 from translation-backlog-audit-2026-12-19 fully implemented in source
(~/workspace/ts-spaces/toolforgehub/index.html, pack B2RET_HOWTO/B2RET_SEO,
single exact insert before SharedUtils, merged exactly like B1FIN):

3 tools × 24 non-English languages (25 languages total with existing English):
- 401k-calculator, retirement-calculator, income-tax-calculator
- Each: what-to-enter guide (rows match English: 7/6/5), full how-to
  including the 2026 IRS limit table (401k) and 2026 federal bracket
  table + standard deduction line (income tax), all 5 FAQs, CTA,
  translated SEO keyword/title/meta (meta ≤155 chars), PHASE2_DONE
  added in the same change so the English phase-2 notice disappears.
- Locale care per audit: US scope explicit in every 401(k) and
  income-tax translated title/keyword and in guide/how-to/FAQ wording
  (US 401(k), US federal tax, IRS); retirement stays currency-neutral
  with the 4% rule / FIRE / today's-money wording. English content,
  slugs, titles and SEO untouched (English already explicit).
- Existing translated title/description packs reused for SEO meta.

## Verification
- Automated parity vs English: guide rows 7/6/5, 5 FAQs per
  tool/language, key numbers exact in all 24 languages (IRS limits
  $24,500/$32,500/$35,750/$72,000/$80,000/$83,250/$360,000, worked
  examples $1,172,699 / 523,369 / 1,500,000, tax examples $43,900 /
  $5,020 / $17,570 / $10,040, standard deductions).
- Rebuild: node build.mjs OK. 143 tools, sitemap 166 (unchanged by B2),
  howto packs 128→131 and SEO packs 129→132 per language, English
  core JS 461,723 bytes raw.
- node verify.mjs: ALL CHECKS PASSED, tool pages rendering 143/143.
- Journey spot checks 18/18 on built language files: es, de, ar, ur,
  hi, zh × 3 tools — guide rows, how-to tables, 5 FAQs, CTA,
  PHASE2_DONE in core.
- No concurrent source conflict: source unchanged before the insert.

## Honest limits
- Translations are machine-authored, not native-speaker reviewed.
- Checks are jsdom/emulator only — not real-phone proof. Real-phone /
  WhatsApp / Safari re-tap owed after the 16:00 sync, incl. RTL order
  for ar/ur/fa and wide bracket-table fit on small phones.
- B2 covers guide/how-to/FAQ/CTA/SEO. It does not prove every
  control/result label is translated; the audit's separate
  controls/results label audit is still recommended.

## Remaining backlog
12 deep-translation tools left: B3 women's health & sleep (5),
B4 file/image/text (4), B5 education/time (3); then B6 top-10 packs,
B7 category-hub content, B8 trust/long pages.
Queue updated: work-queue-quality-over-quantity.md.

## Required from Zain
Nothing new. Only the already-planned Sat 19 Dec 16:00 PKT sync
Approve tap, which will carry B2 live with the rest of the staged bundle.
