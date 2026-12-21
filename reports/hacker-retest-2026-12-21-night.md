# Real-User Hacker retest — full staged bundle, Mon 21 Dec 2026 night

VERDICT: CLEAR FOR PUSH (checked scope). Nothing pushed/deployed.
Zain Approve tap still required; GitHub Agent records rollback SHA
before push, post-push live smoke after. Any change after this
clearance needs Hacker retest before push.

Scope: PDF download fix (42 tools) + download ledger, QA design P0,
4 pilots, Guides/Insights expansion (8 articles, sitemap 204),
QA design rollout homepage + 163/163 tools/hubs archetypes, and QA
evaluator 6 visual bugs (22:02 PKT verdict, Gmail 1a2998e4bfa6a297)
fixed staged by Building.

## Attack results — 121/121 pass
Script: hidden_files/retest-2026-12-21-night.mjs
Log: hidden_files/retest-2026-12-21-night.log
- Homepage mobile/desktop/tablet/Arabic RTL/dark: 163 cards, search,
  overflow 0, zero page errors. Categories 163 + umbrella label.
- 10 archetype representatives (file/finance/health/hardware/text/
  math/AI/crypto/network/authenticity): intact checklist (star,
  language, theme, run, reset, download, bug, cite), correct
  archetype, overflow 0, taps >=40px, zero errors.
- Downloads opened: Character Counter PDF (%PDF), Refresh Rate PDF
  (%PDF, real Start -> 60 Hz -> summary -> Download report),
  Remove Duplicate Lines correctly keeps .txt. Reset clears result
  + input.
- Pilots careless: EMI 54 months / ~$1,300 saved, related finance
  (Credit Card Payoff / Mortgage Affordability), junk no NaN, theme
  toggle + star work; Vitamin D 999 flagged, junk no NaN, tablet
  overflow 0; Compress upload/drop/quality pills, no-file honest;
  Keyboard board + counts, no NaN.
- Guides/Insights: hubs + articles + RSS both feeds, search
  no-result honest, overflow 0, zero errors.

## QA evaluator 6 bugs — all retested PASS
1. Feedback buttons gap measured [8,8]px desktop.
2. Header one row: 4 visible nav links, height 44, 0 drawer-only
   visible, no wrap.
3. Simple Interest intro 964px of 1018px controls, labels below.
4. Tiny PDF grown on compress: no celebration, honest
   "No smaller result was possible" message.
5. Vitamin D: exactly 1 gauge, 0 old range bars, labels aligned,
   "34 ng/mL = 85 nmol/L" one line, overflow 0.
6. Keyboard privacy: "Your inputs stay in your browser", no
   "Your numbers stay".

## Adjudicated harness errors (not findings)
Refresh summary clicked before Start; EMI comma fill into number
input; Arabic H1 vs English regex; related/copy selectors; EMI
copy/share/print absent by design (PDF download + Reset present,
pre-existing). One verify run failed mid-rebuild (concurrent
Building rebuild wiped site files); rerun on stable build passed.

## Three-layer retest
- L1 exact: 6 evaluator bugs + downloads + EMI related + VitD 999.
- L2 journeys: pilots, text tools, refresh, guides/insights.
- L3 sweep: homepage 5 viewports, categories, archetypes,
  sitemap 204, canonical miroriva.com, static 0 ToolForgeHub /
  0 personal Gmail / 0 PARTIAL label in HTML.
- Verify ALL CHECKS PASSED: jsdom 163/163, download ledger
  112 PDF + 45 real files + 3 txt-as-output + 3 guide-only,
  QA design + evaluator 6-bug guards.

## Safety-first checklist
Backups present (rollout + qa-evaluator-6bugs), rebuild 163 tools /
204 pages, verify passed, ledger guard, smoke journeys, overflow/
console clean, sitemap/canonical clean. Rollback SHA: GitHub Agent
must record previous live commit SHA before push (not obtainable
here earlier, API rate limit). Post-push live smoke + immediate
rollback/fix-forward if live broken = GitHub Agent duty.

NOT verified: real phone/WhatsApp/Safari, real hardware/audible,
live CDN timing. Real-phone re-tap owed after push.
