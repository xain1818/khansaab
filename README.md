# ToolForgeHub — backup (now PUBLIC, live on GitHub Pages)

Zain's universal tool website for passive income. Working brand name:
ToolForgeHub. Working domain: NOT bought or registered yet. toolforgehub.com is TAKEN and Zain does not like that name — do not use it. Current recommended pick (not verified available live): toolcraftly.com.

Live site: https://xain1818.github.io/khansaab/ (GitHub Pages, verified 200 OK 29 Nov 2026)

## What this repo is

A backup snapshot of the ToolForgeHub website (web artifact slug:
`toolforgehub`), kept PUBLIC since 29 Nov 2026 (Zain made it public so
GitHub Pages works free — Pages on a private repo needs paid Enterprise)
and updated whenever the website changes.
GitHub Agent uploads a fresh snapshot on every change, plus a daily sync.

Homepage headline (29 Nov 2026): "Every free online tool you need, in one place" — the site is a multi-tool site (PDF, image, calculator, text and more), not PDF-only. Homepage subline (29 Nov 2026): "Free online tools for everyday jobs — no signup, no upload, your files stay on your device." — translated in all 25 languages. Colour scheme (29 Nov 2026, Zain's choice): CLEAN WHITE + BLUE, like a professional tool site. Best-website redesign (29 Nov 2026, Zain: "try different thing which you like make a best website"): refined light theme with deep-navy / bright-blue accents (#2f6bff, #1e4fd8), premium hero with gradients, proper product cards — same headline, same 31 tools, same layout rules. Professional redesign (29 Nov 2026, Zain: "it does not look professional"): calm white + flat professional blue, no gradients, consistent typography/spacing, restrained trust line — a proper professional product site.

"For builders" page removed (29 Nov 2026, Zain's choice): the internal builder page is no longer on the public site; builder instructions are kept only as internal notes.

AdSense-ready (29 Nov 2026): Terms of Service and Disclaimer pages added, Privacy strengthened (Google AdSense / advertising cookies / opt-out links, EEA/UK consent note), under-construction language removed. No AdSense account created, no application submitted, no ad code added. BLOCKER: do NOT apply on the github.io address — a custom .com domain is needed first, plus standalone tool pages, sitemap/robots, Search Console, ~2 weeks indexed. See `reports/adsense-audit-2026-11-29.md` and `reports/adsense-application-checklist-2026-11-29.md`.

Tool-page layout (29 Nov 2026): each tool page is a standalone page — TOP only clean and clear design (tool first), SEO keywords and FAQs at the LAST / bottom. Refined 29 Nov 2026, following best-performing tool sites (structure only, no copying): top ONLY the tool, then in order — (1) How to use, (2) SEO / About this tool, (3) Related tools, (4) FAQs last.

Standalone pages live (30 Nov 2026, Zain's order: build every tool as its own real standalone page now, 100%): each tool is a real static page at the repo root (`/<tool-slug>/index.html`), with its own title/meta/canonical/hreflang-25/JSON-LD, plus `sitemap.xml` (86 URLs as of 12 Dec 2026) and `robots.txt`. The live GitHub Pages site now serves these standalone pages. The single-file web-app export is kept as a backup at `site/toolforgehub.html`. Generator source (build scripts + config) is kept under `build/` — change `build/site.config.json` `baseUrl` to point the site at a new .com later, re-run `node build/build.mjs`, push. External Auditor corrections applied 30 Nov 2026 (unbuilt calculator names removed from legal pages, exactly 1 H1 per page, 4 links fixed, 0 empty hrefs); `verify.mjs` ALL CHECKS PASSED, 34/34 tool pages render.

1 Dec 2026: 3 NEW tools built (compress image to 20KB / 50KB / 200KB, tools #35–37) — the web-app export at `site/toolforgehub.html` now has 37 tools, plus homepage polish (spacing, category filters, cards). Their standalone pages are not generated yet — the standalone site at the repo root still has 34 tool pages until the Building Agent runs the standalone rebuild; the next sync will pick those pages up.

2 Dec 2026: 3 NEW tools built (UK take-home salary calculator, simple interest calculator, credit card payoff calculator — tools #38–40, Master Ranks 7–9), and the standalone site was fully regenerated: all 40 tools now have real standalone pages, sitemap 46 URLs. Best-website checklist gaps closed the same day: custom `404.html`, `favicon.ico` + `favicon.svg`, and a social preview image `assets/og-image.png` (1200×630) with og/twitter meta on every page. Note: `favicon.ico` and `og-image.png` are binary files — the GitHub connector only pushes UTF-8 text, so they cannot be pushed through this sync route; Zain uploaded both to the repo himself via GitHub web on 2 Dec evening, so they are live in the repo now.

3 Dec 2026: 3 NEW tools built (student loan payoff calculator, debt payoff calculator snowball/avalanche, car loan calculator — tools #41–43, Master Ranks 10–12), site total now 43 tools, sitemap 49 URLs. Phase 2 translations day 1 done (tools 11–13 fully translated in all 25 languages). New site-wide features: search suggestions under the search box, back-to-top button + "/" shortcut to search, copy-result button on the new tools. Fonts tidied (unused IBM Plex Mono removed; Plus Jakarta Sans only), favicon 404s fixed, About page corrected to 43 tools. Share-link and Print-result buttons were NOT shipped — the hosting shell blocks them (see `reports/build-report-2026-12-03.md`); this needs Zain's awareness. `verify.mjs` ALL CHECKS PASSED, 43/43 tool pages render.

4 Dec 2026: 3 NEW tools built (final grade calculator "what do I need on final exam" — tools #44, Zain-approved one-day swap for the December exam peak; mortgage affordability calculator — #45, Master Rank 13; retirement calculator — #46, Master Rank 14), site total now 46 tools, week 15/21, sitemap 52 URLs. Phase 2 translations day 2 done (tools 14–16 fully translated in all 25 languages). Category filters step 1 done: full specific sub-category list designed, all 46 tools mapped to 13 sub-categories (see `reports/category-redesign-step1-2026-12-04.md`) — not yet applied to the live filter panel. Security Agent audited all 46 tools and fixed 7 new issues (F13–F19: "$∞" guards on 5 calculators, retirement age capped at 120, delete-pages thumbnail cap 200, friendly encrypted-PDF message). Tester found 7 issues, all fixed the same day: final-grade title colon, stale static checkbox counts (now recomputed at build time), copy button on the newest calculators, Share + Print buttons now rendered (Share copies the tool link, Print uses window.print() on loan/salary/payoff tools; both work on the live GitHub Pages site, not inside the Muse preview shell). `verify.mjs` ALL CHECKS PASSED, 46/46 tool pages render; fresh web-app export verified 135/135 checks.

5 Dec 2026: 3 NEW tools built (401k calculator — #47, Master Rank 15, with 2026 IRS limits; income tax calculator — #48, Master Rank 16, full 2026 federal brackets; how many weeks pregnant calculator — #49, Master Rank 17), site total now 49 tools, week 18/21, sitemap 55 URLs. Phase 2 translations day 3 done (tools 17–19 fully translated in all 25 languages). Category filters step 2 APPLIED: the 5 generic filters are replaced by 13 specific sub-categories (PDF Compress 3 / PDF Convert 8 / PDF Edit 9; Image Compress 5 / Image Resize 2 / Image Convert 2; Loan & Finance 6 / Income & Tax 3 / Saving & Investing 3; Student & Education 1 / Health & Fitness 3 / Math 1 / Text Tools 3) — every tool in exactly one category, search + multi-select + Clear all still working, tool cards unchanged. Income-tax registry meta fixed (159 → 142 chars). `verify.mjs` ALL CHECKS PASSED, 49/49 tool pages render. Open flags: Share + Print buttons' live behaviour on the hosting shell is still unverified (see `reports/build-report-2026-12-05.md`); a cosmetic ~7px stat-text overflow at phone width on the 401k page.

6 Dec 2026: 3 NEW tools built (rent vs buy calculator — #50, Master Rank 18; mortgage refinance calculator — #51, Master Rank 19; pregnancy due date calculator — #52, Master Rank 20), site total now 52 tools, **WEEK COMPLETE 21/21** (Mon 30 Nov–Sun 6 Dec), sitemap 58 URLs. Phase 2 translations day 4 done (tools 20–22 fully translated in all 25 languages: convert handwritten PDF to Word, webp to jpg, delete pages). Category counts now: Loan & Finance 8, Health & Fitness 4; 13 categories, 52 tools, every tool in exactly one category. `verify.mjs` ALL CHECKS PASSED, 52/52 tool pages render; fresh web-app export verified. Open flags: Share + Print buttons' live behaviour on the hosting shell is still unverified (see `reports/build-report-2026-12-06.md`).

7 Dec 2026: 3 NEW tools built (ovulation calculator — #53, Master Rank 21; period calculator — #54, Master Rank 22; high school GPA calculator — #55, Master Rank 23), site total now 55 tools, **NEW WEEK 3/21** (week of 7 Dec, Ranks 21–41), sitemap 61 URLs. Phase 2 translations day 5 done (tools 23–25 fully translated in all 25 languages: sign PDF, redact PDF, PDF to PowerPoint; PHASE2_DONE now covers 15 tools, 11–25). Category counts now: Health & Fitness 6, Student & Education 2, Loan & Finance 8; 13 categories, 55 tools, every tool in exactly one category. `verify.mjs` ALL CHECKS PASSED, 55/55 tool pages render; fresh web-app export verified. Open flags: Share + Print buttons' live behaviour on the hosting shell is still unverified (see `reports/build-report-2026-12-07.md`).

8 Dec 2026: 3 NEW tools built (split PDF by size for email — #56, Master Rank 24; compress PDF to 50KB online free — #57, Master Rank 25; remove background from photo — #58, Master Rank 26), site total now 58 tools, **NEW WEEK 6/21** (week of 7 Dec, Ranks 21–41), sitemap 64 URLs. Phase 2 translations day 6 done (tools 26–28 fully translated in all 25 languages: compress PNG to 100KB, resize image for Instagram, remove duplicate lines; PHASE2_DONE now covers 18 tools, 11–28). New 14th category: Image Edit. `verify.mjs` ALL CHECKS PASSED, 58/58 tool pages render. NOTE: web-app export still at 55 tools — the artifact was not rebuilt with tools 56–58; the standalone site (58 tools) is what GitHub Pages serves. Open flags: Share + Print buttons' live behaviour on the hosting shell is still unverified (see `reports/build-report-2026-12-08.md`).
9 Dec 2026: 3 NEW tools built (image to text — #59, Master Rank 27, real OCR via lazy-loaded Tesseract.js; sleep calculator — #60, Master Rank 28; work hours calculator — #61, Master Rank 29), site total now 61 tools, **NEW WEEK 9/21** (week of 7 Dec, Ranks 21–41), sitemap 67 URLs. Phase 2 translations day 7 done (tools 29–31 fully translated in all 25 languages: character counter, loan EMI, percentage decrease; PHASE2_DONE now covers 21 tools, 11–31). New 15th category: Time & Date. The web-app export is now also at 61 tools (gap from 8 Dec closed). `verify.mjs` ALL CHECKS PASSED, 61/61 tool pages render. Open flags: Share + Print buttons' live behaviour on the hosting shell is still unverified; real OCR in a live browser is still unverified (engine proven in Node, recognised "HELLO WORLD 123" exactly) — see `reports/build-report-2026-12-09.md`. Zain's 9 Dec rules (homepage "More filters" popup + unique icon per tool + upload/copy-toast/native-share fixes + full translation for all) are queued for the Building Agent's 10 Dec run.

10 Dec 2026: 3 NEW tools built (running pace calculator — #62, Master Rank 30; sales tax calculator — #63, Master Rank 31; ROI calculator — #64, Master Rank 32), site total now 64 tools, **NEW WEEK 12/21** (week of 7 Dec, Ranks 21–41), sitemap 70 URLs. All four of Zain's 9 Dec fixes done in shared code once: (1) every file tool now has a big visible "Upload file" button (54px tap target) alongside drag & drop, a "Copied ✓" toast on every Copy tap, and native share via `navigator.share` with copy-link fallback; (2) every tool now has its own unique resembling SVG icon (TOOL_ICON, 64 distinct entries); (3) reset button renamed per tool type ("Upload another file" for file tools, "Reset" for calculators) and now clears ALL inputs, files, results and progress, then scrolls to the top; (4) Phase 2 translations day 8 done (tools 32–34: paycheck, BMR, TDEE fully translated in all 25 languages; PHASE2_DONE now covers 24 tools, 11–34). Bug fixed same day: BMR/TDEE height-unit selector was dead (`U0` typo) — fixed and verified. New tools fully translated from day one (no new backlog). `verify.mjs` ALL CHECKS PASSED, 64/64 tool pages render; independent jsdom re-check 123/123 PASSED. Open flags: live-browser tap checks (file picker, native share sheet, toast, Reset on a real phone) still await a live-browser check after the sync; dark mode, recently used, favourites still to build — see `reports/build-report-2026-12-10.md`.

11 Dec 2026: 3 NEW tools built (profit margin calculator — #65, Master Rank 33; investment calculator — #66, Master Rank 34; hourly wage to salary calculator — #67, Master Rank 35), site total now 67 tools, week 15/21, sitemap 73 URLs. Zain's two fixes done: Running Pace Calculator time input rebuilt as separate Hours/Minutes/Seconds boxes (mobile numeric keyboard has no colon key; all tools audited, only that one affected), and a professional Report a bug button on every tool page + homepage + Contact (form pre-fills tool/page/device, opens the visitor's own email app to Zain — static site cannot auto-send; screenshot stays on the visitor's device). Phase 2 translations day 9 done (tools 35-37 fully translated; PHASE2_DONE now covers tools 11-37). Security Agent audited all 67 tools and fixed F20-F24 (huge-image guard, split-PDF caps, multi-file limits, calculator overflow caps, bug-report validation). Tester verified 67/67; static homepage prefill icons + app.js size flagged for the 12 Dec theme upgrade. Open flags: real-phone verification still owed; dark mode / recently used / favourites still to build — see `reports/build-report-2026-12-11.md`.

11 Dec 2026 (night, Zain's order — live tonight, not waiting for 12 Dec): buttons fix + colourful bigger icons / whole-theme upgrade applied to all 67 tools (clean white base, colourful category accents, bigger solid-colour icons with white glyphs, smooth transitions, black footer — original design, iLovePDF/iLoveIMG style inspiration only) + Share/Print fix; standalone site regenerated and verified, sitemap still 73 URLs. Reports: `reports/colourful-bigger-icons-2026-12-11.md`, `reports/share-print-fix-2026-12-11.md`, `reports/monetization-check-2026-12-11.md`, `reports/medical-test-tools-plan-2026-12-11.md`. Open flag: real-phone verification still owed.

11 Dec 2026 (late night, Zain's order — extra 5 hardware/medical tools live tonight, separate from scheduled tasks): 5 NEW tools built (keyboard test online — #68, CBC report normal range checker — #69, dead pixel test online — #70, blood pressure checker by age — #71, mouse test online — #72), site total now 72 tools, sitemap 78 URLs. First hardware + medical tools (Zain's personal pick / idea); medical tools are client-side interpreters only with disclaimer, never diagnose. Standalone regenerated, all checks passed. Report: `reports/hardware-medical-keyword-report-2026-12-11.md`. Open flag: real-phone verification still owed.

11 Dec 2026 (late night 2, Zain's order — keyboard test mobile mode live tonight): Keyboard Test now works properly on phones/tablets — clear no-physical-keyboard message, Bluetooth/USB keyboard path, mobile typing box (keys light teal), tap on-screen keys to mark checked (yellow). Site still 72 tools, sitemap 78 URLs. Standalone regenerated, all checks passed. Open flag: real-phone verification still owed.

11 Dec 2026 (late night 3, Zain's order — professional theme + dark/light switch live tonight): Zain disliked the colourful rainbow theme the same night it went live; replaced immediately with a calm professional theme (neutral base, one deep-blue brand colour, muted category accents, soft-tinted bigger icon tiles, clean light footer / deep neutral in dark) plus a dark/light switch in the header on every page (instant, remembered on device only, system preference first visit, no flash, label in 25 languages, Privacy discloses on-device theme choice). Site still 72 tools, sitemap 78 URLs. Standalone regenerated, all checks passed. Open flag: real-phone verification still owed.

11 Dec 2026 (late night 4, Zain's order — warm coral orange brand live tonight): Zain chose a warm coral orange brand colour (dislikes blue) with beautiful contrast — calm neutral professional base kept, coral brand (#bc3f21 light / #ff9a7a dark), muted category accents, soft-tinted icon tiles, dark/light switch on every page. Site still 72 tools, sitemap 78 URLs. Standalone regenerated, all checks passed. Open flag: real-phone verification still owed.

12 Dec 2026 (night, Tester extra run): dark/light theme toggle was DEAD on every page (handler sat in a second script that build.mjs dropped) — merged into the main script, build guard added, 404 toggle inlined; stale medical result fixed (SharedUtils.fail() now clears all result areas, so CBC/BP invalid input no longer leaves the previous result displayed). Tester re-verified: theme toggles light/dark/light with persistence, BP invalid clears stale result, suite 21/21, verify.mjs 72/72. Site still 72 tools, sitemap 78 URLs. Report: `reports/test-report-2026-12-11-night.md`. Open flag: real-phone verification still owed.

12 Dec 2026 (extra morning build, Zain's order — before the scheduled run): 5 NEW tools built (microphone test online — #73, webcam test online — #74, fasting blood sugar normal range checker — #75, touch screen test online — #76, speaker test online left right — #77), site total now 77 tools, sitemap 83 URLs. Hardware/medical queue continues; medical checker is a client-side interpreter only with disclaimer, never diagnoses. Standalone regenerated, verify ALL CHECKS PASSED. Report: `reports/build-report-2026-12-12-extra.md`. Open flags: granted mic/webcam on real hardware, audible speaker output, simultaneous multi-touch and real-phone verification still owed.

## The site

- 72 tools, each as a standalone SEO page: 1 tool = 1 page = 1 keyword.
- Multilingual (Phase 1): 25 languages — English default, language
  switcher on every page, choice remembered (`tfh-lang`), RTL for
  Arabic, Urdu and Persian. English SEO first, then translated SEO.
- Modular approach: one shared layout/shell, one central `TOOL_REGISTRY`,
  one independent module per tool, shared utilities in one place.
  Adding a tool = add one module + one registry entry — other pages are
  not touched.
- Client-side tools where possible: files stay on the user's device.
  No signup. Mobile-friendly.
- Same kinds of tools as iLovePDF, but targeting low-competition,
  long-tail keywords — NOT head keywords owned by big brands.

## Tools in this snapshot (72)

1. Compress PDF below 100kb for email — `/compress-pdf-below-100kb-for-email`
2. Merge 2 PDF files online free without signup — `/merge-2-pdf-files-online-free-without-signup`
3. JPG to PDF in A4 size for printing — `/jpg-to-pdf-a4-size-for-printing`
4. Convert scanned PDF to Word online free — `/convert-scanned-pdf-to-word-online-free`
5. Extract specific pages from PDF online free — `/extract-specific-pages-from-pdf-online-free`
6. Compress image to 100kb for job application — `/compress-image-to-100kb-for-job-application`
7. Passport size photo 35x45 mm online free — `/passport-size-photo-35x45-mm-online-free`
8. Convert bank statement PDF to Excel online — `/convert-bank-statement-pdf-to-excel-online`
9. Unlock PDF without password online free — `/unlock-pdf-without-password-online-free` (for your own files only)
10. Rotate PDF pages and save online free — `/rotate-pdf-pages-and-save-online-free`
11. Reduce PDF size below 500kb online free — `/reduce-pdf-size-below-500kb-online-free`
12. Word to PDF for job application online free — `/word-to-pdf-for-job-application-online-free`
13. Convert PDF table to Excel online free — `/convert-pdf-table-to-excel-online-free`
14. Compress PDF to 200kb for job application — `/compress-pdf-to-200kb-for-job-application`
15. Convert PDF to JPG 300 DPI online free — `/convert-pdf-to-jpg-300-dpi-online-free`
16. HEIC to JPG converter online free no signup — `/heic-to-jpg-converter-online-free-no-signup`
17. Extract text from scanned PDF online free — `/extract-text-from-scanned-pdf-online-free`
18. Add page numbers to PDF online free — `/add-page-numbers-to-pdf-online-free`
19. Protect PDF with password online free — `/protect-pdf-with-password-online-free`
20. Convert handwritten PDF to Word online — `/convert-handwritten-pdf-to-word-online`
21. WebP to JPG converter online free no signup — `/webp-to-jpg-converter-online-free-no-signup`
22. Delete pages from PDF online free no signup — `/delete-pages-from-pdf-online-free-no-signup`
23. Sign PDF online free no signup — `/sign-pdf-online-free-no-signup`
24. Redact PDF online free no signup — `/redact-pdf-online-free-no-signup`
25. Convert PDF to PowerPoint online free — `/convert-pdf-to-powerpoint-online-free`
26. Compress PNG to 100kb online free — `/compress-png-to-100kb-online-free`
27. Resize image for Instagram post online free — `/resize-image-for-instagram-post-online-free`
28. Remove duplicate lines online free no signup — `/remove-duplicate-lines-online-free-no-signup`
29. Character counter online free no signup — `/character-counter-online-free-no-signup`
30. Loan EMI calculator monthly payment online free — `/loan-emi-calculator-monthly-payment-online-free`
31. Percentage decrease calculator online free — `/percentage-decrease-calculator-online-free`
32. Paycheck calculator — `/paycheck-calculator` (new 30 Nov 2026, top-ranked keyword)
33. BMR calculator — `/bmr-calculator` (new 30 Nov 2026, top-ranked keyword)
34. TDEE calculator — `/tdee-calculator` (new 30 Nov 2026, top-ranked keyword)
35. Compress image to 20KB — `/compress-image-to-20kb` (new 1 Dec 2026)
36. Compress image to 50KB — `/compress-image-to-50kb` (new 1 Dec 2026)
37. Compress image to 200KB — `/compress-image-to-200kb` (new 1 Dec 2026)
38. Salary calculator take home pay UK — `/salary-calculator-take-home-pay-uk` (new 2 Dec 2026, Master Rank 7)
39. Simple interest calculator — `/simple-interest-calculator` (new 2 Dec 2026, Master Rank 8)
40. Credit card payoff calculator — `/credit-card-payoff-calculator` (new 2 Dec 2026, Master Rank 9)
41. Student loan payoff calculator — `/student-loan-payoff-calculator` (new 3 Dec 2026, Master Rank 10)
42. Debt payoff calculator snowball/avalanche — `/debt-payoff-calculator-snowball-avalanche` (new 3 Dec 2026, Master Rank 11)
43. Car loan calculator — `/car-loan-calculator` (new 3 Dec 2026, Master Rank 12)
44. Final grade calculator what do I need on final exam — `/final-grade-calculator-what-do-i-need-on-final-exam` (new 4 Dec 2026, Rank 2 keep, Zain-approved swap)
45. Mortgage affordability calculator — `/mortgage-affordability-calculator` (new 4 Dec 2026, Master Rank 13)
46. Retirement calculator — `/retirement-calculator` (new 4 Dec 2026, Master Rank 14)
47. 401k calculator — `/401k-calculator` (new 5 Dec 2026, Master Rank 15)
48. Income tax calculator — `/income-tax-calculator` (new 5 Dec 2026, Master Rank 16)
49. How many weeks pregnant calculator — `/how-many-weeks-pregnant-calculator` (new 5 Dec 2026, Master Rank 17)
50. Rent vs buy calculator — `/rent-vs-buy-calculator` (new 6 Dec 2026, Master Rank 18)
51. Mortgage refinance calculator — `/mortgage-refinance-calculator` (new 6 Dec 2026, Master Rank 19)
52. Pregnancy due date calculator — `/pregnancy-due-date-calculator` (new 6 Dec 2026, Master Rank 20)
53. Ovulation calculator — `/ovulation-calculator` (new 7 Dec 2026, Master Rank 21)
54. Period calculator — `/period-calculator` (new 7 Dec 2026, Master Rank 22)
55. High school GPA calculator — `/high-school-gpa-calculator` (new 7 Dec 2026, Master Rank 23)
56. Split PDF by size for email — `/split-pdf-by-size-for-email` (new 8 Dec 2026, Master Rank 24)
57. Compress PDF to 50KB online free — `/compress-pdf-to-50kb-online-free` (new 8 Dec 2026, Master Rank 25)
58. Remove background from photo — `/remove-background-from-photo` (new 8 Dec 2026, Master Rank 26)
59. Image to Text — `/image-to-text` (new 9 Dec 2026, Master Rank 27)
60. Sleep Calculator — `/sleep-calculator` (new 9 Dec 2026, Master Rank 28)
61. Work Hours Calculator — `/work-hours-calculator` (new 9 Dec 2026, Master Rank 29)
62. Running Pace Calculator — `/running-pace-calculator` (new 10 Dec 2026, Master Rank 30)
63. Sales Tax Calculator — `/sales-tax-calculator` (new 10 Dec 2026, Master Rank 31)
64. ROI Calculator — `/roi-calculator` (new 10 Dec 2026, Master Rank 32)
65. Profit Margin Calculator — `/profit-margin-calculator` (new 11 Dec 2026, Master Rank 33)
66. Investment Calculator — `/investment-calculator` (new 11 Dec 2026, Master Rank 34)
67. Hourly Wage to Salary Calculator — `/hourly-wage-to-salary-calculator` (new 11 Dec 2026, Master Rank 35)

Note (Keyword Agent re-check, 29 Nov 2026): 18 of 28 keywords KEEP,
10 DROP as SEO pages. Tools 22, 26, 28, 29 and 31 are among the drops —
they stay as supporting pages, no SEO push. See
`reports/keyword-recheck-report-2026-11-29.md`.

Honest limits in this snapshot: scanned PDF to Word and bank-statement
PDF to Excel do real text extraction where possible, but OCR / table
detection needs a future server step. Unlock PDF is for your own files
only. Nothing is faked.

## Files in this repo

- `index.html` — standalone homepage (72 tools, 25 languages)
- `<tool-slug>/index.html` — one real standalone page per tool (72 tools) + `about/`, `contact/`, `privacy/`, `terms/`, `disclaimer/` info pages
- `404.html` — custom 404 page (new 2 Dec 2026)
- `assets/app.css`, `assets/app.js` — shared standalone-site stylesheet and script
- `assets/favicon.svg` — site favicon (new 2 Dec 2026); `assets/favicon.ico` and `assets/og-image.png` (social preview, 1200×630) are in the local backup but binary, so not pushed by this sync route — see note above
- `sitemap.xml` (78 URLs), `robots.txt` — search-engine files for the standalone site
- `site/toolforgehub.html` — single-file web-app export, 72 tools (synced 11 Dec 2026 late night)
- `build/` — standalone-site generator source: `build.mjs`, `verify.mjs`, `spotcheck.mjs`, `bmr-check.mjs`, `click-test-2026-12-01.mjs`, `live-click-repro.mjs`, `live-gotool-probe.mjs`, `verify-fixes-2026-11-30.mjs`, `verify-fixes-2026-12-04.mjs`, `verify-2026-12-09.cjs`, `verify-e2e-2026-12-09.cjs`, `verify-2026-12-10.cjs`, `package.json`, `package-lock.json`, `site.config.json`, `STANDALONE-README.md`
- `reports/keyword-hunting-report.txt` — Keyword Agent's 40 low-competition long-tail keywords, Top 10 starters
- `reports/domain-hosting-report.txt` — Domain Hosting Agent's domain + hosting research
- `reports/keyword-recheck-report-2026-11-29.md` — Keyword Agent's proper re-check of all 28 keywords (18 KEEP, 10 DROP)
- `reports/seo-report-2026-11-29.md` — SEO Agent daily report (JPG-to-PDF slug + H1 fixes, 21/21 audit)
- `reports/multilingual-seo-specs-2026-11-29.md` — SEO specs for 25-language expansion
- `reports/seo-specs-new-tools-2026-11-29.md` — SEO specs for tools 22–31
- `reports/offpage-backlink-list-2026-11-29.md` — off-page backlink opportunities (nothing sent yet)
- `reports/build-report-2026-11-29.md` — Website Building Agent daily build report (tools 22–31)
- `reports/security-ledger.md` — Security Agent ledger (6 issues found and fixed 29 Nov 2026)
- `reports/adsense-audit-2026-11-29.md` — AdSense readiness audit (Terms/Disclaimer added, Privacy strengthened; blocker: custom .com needed before applying)
- `reports/adsense-application-checklist-2026-11-29.md` — AdSense application checklist
- `reports/keyword-report-2026-11-30.md` — Keyword Agent daily report 30 Nov 2026 (147 new keeps, ranked; total workable 174)
- `reports/domain-report-2026-11-30.md` — Domain Hosting Agent daily top-10 .com list 30 Nov 2026
- `reports/seo-report-2026-11-30.md`, `reports/seo-specs-new-tools-2026-11-30.md` — SEO Agent daily reports 30 Nov 2026
- `reports/build-report-2026-12-01.md` — Website Building Agent daily build report 1 Dec 2026 (tools 35–37: compress image 20KB/50KB/200KB)
- `reports/build-report-2026-12-02.md` — Website Building Agent daily build report 2 Dec 2026 (tools 38–40: UK take-home salary, simple interest, credit card payoff; standalone rebuild, 404/favicon/og-image)
- `reports/build-report-2026-12-03.md` — Website Building Agent daily build report 3 Dec 2026 (tools 41–43: student loan payoff, debt payoff snowball/avalanche, car loan; Phase 2 translations day 1)
- `reports/build-report-2026-12-04.md` — Website Building Agent daily build report 4 Dec 2026 (tools 44–46: final grade, mortgage affordability, retirement; Phase 2 translations day 2; category-filter step 1)
- `reports/build-report-2026-12-05.md` — Website Building Agent daily build report 5 Dec 2026 (tools 47–49: 401k, income tax, how many weeks pregnant; Phase 2 translations day 3; category-filter step 2 applied)
- `reports/build-report-2026-12-06.md` — Website Building Agent daily build report 6 Dec 2026 (tools 50–52: rent vs buy, mortgage refinance, pregnancy due date; Phase 2 translations day 4; WEEK COMPLETE 21/21)
- `reports/build-report-2026-12-07.md` — Website Building Agent daily build report 7 Dec 2026 (tools 53–55: ovulation, period, high school GPA; Phase 2 translations day 5; NEW WEEK 3/21)
- `reports/build-report-2026-12-08.md` — Website Building Agent daily build report 8 Dec 2026 (tools 56–58: split PDF by size, compress PDF to 50KB, remove background from photo; Phase 2 translations day 6; NEW WEEK 6/21)
- `reports/build-report-2026-12-09.md` — Website Building Agent daily build report 9 Dec 2026 (tools 59–61: image to text, sleep calculator, work hours calculator; Phase 2 translations day 7; NEW WEEK 9/21; 15th category Time & Date)
- `reports/build-report-2026-12-10.md` — Website Building Agent daily build report 10 Dec 2026 (tools 62–64: running pace, sales tax, ROI; Zain's 9 Dec fixes — upload button + copy toast + native share, unique icon per tool, reset button, Phase 2 translations day 8; BMR height-unit bug fix; NEW WEEK 12/21)
- `reports/build-report-2026-12-11.md` — Website Building Agent daily build report 11 Dec 2026 (tools 65-67: profit margin, investment, hourly wage to salary; Running Pace time-input fix; Report a bug button; Phase 2 translations day 9; week 15/21)
- `reports/test-report-2026-12-11.md` — Website Tester Agent report 11 Dec 2026 (67-tool build verified; static-prefill icon + app.js size findings for 12 Dec)
- `reports/test-report-2026-12-04.md` — Website Tester Agent daily report 4 Dec 2026 (7 issues found, all fixed same day)
- `reports/category-redesign-step1-2026-12-04.md` — specific sub-category filter design + mapping of all 46 tools to 13 sub-categories
- `reports/build-report-2026-11-30.md`, `reports/standalone-build-report-2026-11-30.md` — Building Agent daily reports 30 Nov 2026 (tools 32–34 + standalone pages)
- `reports/audit-report-2026-11-30.md`, `reports/audit-fixes-2026-11-30.md` — External Auditor daily audit + fixes 30 Nov 2026
- `reports/test-report-2026-11-30.md`, `reports/test-ledger.md` — Website Tester Agent daily report + ledger
- `reports/security-ledger.md` — Security Agent ledger (updated 4 Dec 2026: 7 new issues F13–F19 found and fixed)

## Agents

- Domain Hosting Agent — domains and hosting research
- Keyword Agent — daily low-competition keyword hunting, reports to khan saab
- Website Building Agent — builds the site, modular approach
- SEO Agent — daily on-page / off-page SEO
- Security Agent — daily security and privacy audit, reports directly to Zain
- Website Tester Agent — daily testing, findings go to Website Building Agent to fix
- GitHub Agent — this backup: uploads every change, daily sync, never misses anything

## Status

- Domain: NOT bought yet. Hosting: GitHub Pages (FREE), live at https://xain1818.github.io/khansaab/ — serving the 72-tool standalone site once this push lands; web-app export also at 72 tools
- This repo is PUBLIC (made public by Zain 29 Nov 2026 to enable free GitHub Pages).

12 Dec 2026 (scheduled daily build): 3 NEW tools built (split bill calculator — #78, Master Rank 36; merge PDF for visa application — #79, Master Rank 37; split PDF every page online free — #80, Master Rank 38), site total now 80 tools, week 18/21, sitemap 86 URLs. Phase 2 translations day 10 done (tools 38-40 fully translated in all 25 languages; PHASE2_DONE now 49 tools). Standalone regenerated, verify ALL CHECKS PASSED, 80/80 tool pages render. Report: `reports/build-report-2026-12-12.md`. Open flags: real PDF processing / native Share/Print on a real phone still owed; recently used + favourites still to build.

12 Dec 2026 (app.js split fix, urgent): the single assets/app.js (5.60MB) exceeded the GitHub connector request limit (HTTP 413), so build.mjs now splits it into assets/app-1.js … assets/app-5.js (1.30/1.31/1.20/0.28/1.25MB) and every page loads the five parts in order; stale assets/app.js deleted from the repo. Site still 80 tools, sitemap 86 URLs, verify ALL CHECKS PASSED 80/80, emulator 44/44. The single-file export site/toolforgehub.html (5.70MB) is no longer pushed (same 413 limit) — the standalone site at the repo root is canonical.

13 Dec 2026: 5 NEW tools (Batch 3 hardware/medical — headphone test online, HbA1c calculator, gamepad test online, blood pressure category calculator, clicks per second test; tools #81-85), site total now 85 tools, sitemap 91 URLs, week 18/21 (Ranks 39-41 deferred quality-first). Medical standard applied (shared template: optional name/report date, unit selectors with exact conversion, Low+High RED / Normal GREEN danger chips, complete brief identical on screen/copy/share/print/download) to CBC, BP by age, fasting sugar, HbA1c, BP category. Share always opens a share screen (native, else own WhatsApp/Telegram/Facebook/X/Email/Copy sheet); Print opens clean print/save view. Upload audit A36/B7/C42; .txt/.md upload added to character counter + remove duplicate lines; medical OCR upload deferred to queue. Stage A language split: translations in assets/lang/<code>.js (24 files, loaded only when chosen), English core assets/app-1..3.js; stale assets/app-4.js/app-5.js removed. Verify ALL CHECKS PASSED 85/85. Reports: reports/build-report-2026-12-13.md, reports/stage-a-language-split-2026-12-13.md. Single-file export site/toolforgehub.html (6.7MB) kept locally only, not pushed (413 limit) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app verification still owed.

14 Dec 2026: 10 NEW tools (first 10/day trial day) — Batch 4 medical x5 (hemoglobin normal range checker, lipid profile normal range checker, eGFR calculator creatinine, thyroid TSH normal range checker, liver function test normal range checker; tools #86-90, full medical standard: optional name/report date, unit selectors with exact conversion, Low+High RED / Normal GREEN, complete brief on screen/copy/share/print/download) + scheduled Ranks 39-43 x5 (compress PDF to 1MB online free, resize image for LinkedIn, heart rate zone calculator, EV charging cost calculator, JPG to WebP converter; tools #91-95). Site total now 95 tools, sitemap 101 URLs, all 10 fully translated in 25 languages from day one. Verify ALL CHECKS PASSED 95/95; emulator 55/55 + 55/55; real-journey scripts ALL PASS. Reports: reports/build-report-2026-12-14.md, reports/build-report-2026-12-14-extra.md. Single-file export site/toolforgehub.html kept locally only, not pushed (413 limit) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app verification still owed.

15 Dec 2026: 10 NEW tools (95 -> 105 tools, sitemap 101 -> 111 URLs) — 5 screen-size tools (responsive design tester online, screen size tester online, website screen resolution tester, viewport size checker online, TV screen size calculator; #96-100) + Ranks 44-48 (ACT score calculator, quadratic equation solver, HEIC to PNG converter, solar panel savings calculator, pythagorean theorem calculator; #101-105), all fully translated in 25 languages from day one. Also: favourites star + recently/frequently used sections (device-only), Touch Screen Test full-screen edge-to-edge grid fix, hardware state-communication warning box + toast pattern. Verify ALL CHECKS PASSED 105/105; emulator and real-journey scripts pass. Reports: reports/build-report-2026-12-15.md, reports/build-report-2026-12-15-extra.md, reports/fixes-touch-hardware-2026-12-15.md. Single-file export site/toolforgehub.html kept locally only, not pushed (413 limit) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app verification still owed.

16 Dec 2026: 7 NEW tools (105 -> 112 tools, sitemap 111 -> 119 URLs) — Batch 5 hardware/medical x5 (monitor test online, WBC count normal range calculator, screen test online, platelet count normal range checker, keyboard tester online free; #106-110) + Ranks 49-50 (reorder PDF pages online free, add watermark to PDF online free; #111-112), all fully translated in 25 languages from day one. Also: PDF report Stage 1 (medical) — shared branded PDF for medical report downloads (coral branding, report ID, SHA-256 checksum, QR, big red/green status sign+words; Latin-script languages get PDF, others keep complete .txt brief with clear message), graphics-first v2 layout, and a verify-report page (paste report text, check checksum on device, nothing uploaded). Real-User Hacker Night 2 fixes included. Verify ALL CHECKS PASSED 112/112; emulator and real-journey scripts pass. Reports: reports/build-report-2026-12-16.md, reports/build-report-2026-12-16-extra.md. Single-file export site/toolforgehub.html kept locally only, not pushed (413 limit) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app, Safari, QR scan and sample PDF on phone still owed.

17 Dec 2026: 9 NEW tools (112 -> 121 tools, sitemap 119 -> 138 URLs) — Batch 6 hardware/medical x5 (anemia hemoglobin checker, check keyboard keys online, HbA1c to blood sugar converter, mouse click test CPS, A1C calculator estimated average glucose; #113-117) + AI World first 4 (AI token counter, tokens to words converter, AI API pricing calculator, ChatGPT token counter; #118-121), all fully translated in 25 languages from day one. Also: Stage B per-tool lazy-load (core assets/app-1.js only, ~0.37MB; each tool loads only its own assets/tool/<slug>.js module — 121 modules; stale assets/app-2.js/app-3.js removed), category hub pages + homepage filters together (8 hubs + categories index), assets/tokenizer-o200k.js for AI token tools, Real-User Hacker Night 3 fixes. Verify 121/121 per Building Agent reports. Reports: reports/build-report-2026-12-17.md, reports/build-report-2026-12-17-extra.md, reports/category-hubs-report-2026-12-17.md, reports/ai-world-report-2026-12-17.md, reports/observation-list.md. Single-file export site/toolforgehub.html kept locally only, not pushed (413 limit, unchanged) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app, Safari, keyboard Fn keys / real mouse buttons still owed.

18 Dec 2026: 10 NEW tools (121 -> 131 tools, sitemap 138 -> 148 URLs) — Batch 7 hardware/medical x5 (multi touch test online, hemoglobin A1c converter mmol/mol, controller test online, blood sugar converter mg/dL to mmol, printer test page; #122-126) + scheduled x5 (pdf to png converter online free, crop pdf online free, extract images from pdf online free, passport photo maker 2x2 inch, resize image for whatsapp dp; #127-131), all fully translated in 25 languages from day one. Also included: 17 Dec evening fixes waiting in source — Upload opens picker from the tap itself, internal process text removed from public pages, Share always canonical live link with proper app intents (blocked = toast + link copied), Print branded view, Copy manual fallback, Real-User Hacker Night 4 fixes, independent-QA fixes (dedupe data-loss, pregnancy result, AI tokenizer exact/estimate, strict numeric parsing, share window security, skip link), and 18 Dec security audit low privacy-disclosure fix. Verify 131/131 per Building Agent reports. Reports: reports/build-report-2026-12-18.md, reports/build-report-2026-12-18-extra.md, reports/qa-report-analysis-2026-12-17.md, reports/share-print-copy-fix-2026-12-17.md, reports/security-ledger.md, reports/test-report-2026-12-18.md. Single-file export site/toolforgehub.html kept locally only, not pushed (413 limit) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app re-tap of Upload/Share/Print/Copy, Safari, real controller/printer/multi-touch still owed after this sync.

19 Dec 2026: 17 NEW tools (131 -> 148 tools, sitemap 148 -> 176 URLs) — night bundle x7 (AI World #132-135, Bitcoin address validator, subnet calculator, Digital Authenticity #138 check if a PDF was edited) + Batch 9 hardware/medical x5 (#139-143 mean arterial pressure, color printer test page, pulse pressure, device info online, blood pressure chart by age) + scheduled x5 (#144-148 avif to jpg, image to pdf, png to jpg, loan payoff calculator, pension calculator uk), all fully translated in 25 languages from day one. Also: homepage redesign (Zain-approved Option 4+1), keyboard clarity fix (exact labelled board, grey untested / green working / red not working / violet last-pressed), blog hub + first guide, Miroriva Insights hub + 4 starter articles, Digital & AI World umbrella + crypto/network/authenticity hubs, trust core (cite button, upload privacy microcopy, honest last-updated), Security F26/F27 fixes, translation batches, and Cloudflare deploy prep in the site root (wrangler.jsonc, _headers, _redirects, .assetsignore — miroriva.com bought 18 Dec, NOT cut over yet; branding stays ToolForgeHub and canonicals stay on github.io until Cloudflare serves miroriva.com over HTTPS). Verify 148/148 per Building Agent reports. Reports: reports/build-report-2026-12-19.md, reports/build-report-2026-12-19-extra.md, reports/insights-report-2026-12-19.md, reports/ai-world-batch2-report-2026-12-19.md, reports/ai-world-batch3-report-2026-12-19.md, reports/digital-batch1-report-2026-12-19.md, reports/authenticity-build-report-2026-12-19.md, reports/keyboard-clarity-fix-2026-12-19.md, reports/blog-hub-first-guide-2026-12-19.md, reports/observation-list.md. Single-file export site/toolforgehub.html kept locally only, not pushed (413 limit) — standalone site canonical. Open flags: real-phone Chrome + WhatsApp in-app, Safari still owed after this sync; guided Cloudflare Deploy is Zain's next tap after the sync Approve.


19 Dec 2026 evening: miroriva.com LIVE on Cloudflare Workers (apex+www HTTPS 200), extra sync cutover: branding ToolForgeHub -> Miroriva, baseUrl/canonical/sitemap https://miroriva.com, coral-M favicon.svg, IndexNow key file. Repo stays public until indexed; auto-renew OFF by Zain choice, manual renewal before 18 Dec 2027.

20 Dec 2026: 5 NEW tools (148 -> 153 tools, sitemap 176 -> 186 URLs) — Batch 11 hardware/medical (LDL cholesterol calculator, screen resolution checker, creatinine clearance calculator, refresh rate test online, vitamin D level checker), fully translated in 25 languages from day one, shared medical Normal-colour CSS bug fixed. Also: privacy-proof bundle (llms.txt, security.txt + .well-known, Dependabot, report-a-wrong-result, paste-to-upload, Ctrl/Cmd+K search, on-device no-result search log), Zain's Sat-night catch fixes (More-filters overlap, coral-M logo, internal Tool-details/pink New-tool boxes removed, Verify-a-report footer + beside result, mobile hamburger drawer, branded PDF downloads for calculator/finance/health/math/time tools, non-Latin .txt until fonts proven), contact switch to support@/privacy@/security@miroriva.com after forwarding proof, functionality-first bundle (Try-an-example pilot on 3 text tools, per-tool feedback, Help/Accessibility/Request-a-Tool/What's New pages, translation batches B3+B4 complete — B1-B5 all done, split-pdf-by-size bug fixed), frontend P0 fixes (homepage overflow, upload overlap, close buttons, keyboard glyphs, registry category counts, filter labels, logo subtitle translations) and approved homepage/header/RTL direction (trust pills, neutral More-filters, single-row header, RTL system fonts). Verify ALL CHECKS PASSED 153/153, sitemap 186, pre-sync final check ready. Reports: reports/build-report-2026-12-20.md, reports/build-report-2026-12-20-extra.md, reports/functionality-lacking-2026-12-20.md, reports/frontend-p0-fixes-2026-12-20.md, reports/homepage-header-rtl-approved-2026-12-20.md, reports/pre-sync-final-check-2026-12-20.md, reports/observation-list.md. Binary favicon.ico/og-image.png excluded from snapshot push (UTF-8 limit); coral-M favicon.svg pushed. Open flags: real-phone Chrome + WhatsApp in-app, Safari re-tap owed after this sync.

21 Dec 2026: 10 NEW tools (153 -> 163 tools, sitemap 186 -> 196 URLs) — Batch 12 (FPS test, vitamin B12 checker, battery health checker, iron/ferritin checker, double-click test) + Batch 13 (freelance rate, overtime pay, inflation, business days, water intake calculators), fully translated in 25 languages. Also staged bundle: compact tool cards, PDF Report v2, NEW badge 10-day auto-expire, boxless dual-tone card icons (55/163) + corner ribbon star, bottom toast, Hacker Night 7 fixes. Real-User Hacker official 15:00 pre-push check CLEAR FOR PUSH (8 findings fixed, three-layer retest 86/86, verify 163/163). Reports: reports/build-report-2026-12-21.md, reports/build-report-2026-12-21-extra.md, reports/keyword-report-2026-12-21.md, reports/seo-report-2026-12-21.md. Open flags: real-phone Chrome + WhatsApp in-app, Safari re-tap and PDF QR scan owed after this sync.

21 Dec 2026 night extra sync: 163 tools, sitemap 204 URLs. PDF download fix 42 tools + download ledger, QA design P0 + 4 pilots + rollout all pages, Guides/Insights expansion 8 articles, QA evaluator 6 visual bugs fixed, Hacker night retest CLEAR FOR PUSH 121/121. Rollback previous head 9f9bdba97746d15b5f449ee67c03a90cefa5f34f.

22 Dec 2026: Miroriva 173 tools (Batch 14 uric acid/scroll wheel/bilirubin/key rollover/CRP + Batch 15 Keyword ranks 1-5: 1099 tax, daily calorie, GLP-1, protein, 50/30/20 budget), sitemap 214, RSS copy-link + unique story banners, 25 icons (dual-tone 90/173). Hacker 15:00 CLEAR FOR PUSH, verify 173/173. Live https://miroriva.com

23 Dec 2026: Miroriva 183 tools (Batch 16 microphone free/PSA/webcam free/calcium/stereo speaker + Batch 17 savings goal/Roth IRA/email header analyzer/AI metadata checker/EXIF viewer), sitemap 226, report-clarity fix all reports, Protect PDF/Word honest guide-only, HEIC real conversion attempt, 25 icons (dual-tone 125/183), 2 Guides, honest privacy wording. Hacker 15:00 CLEAR FOR PUSH, verify 183/183. Live https://miroriva.com

24 Dec 2026: Miroriva 183 tools, sitemap 226, CTR-02 exact release 302af43c07939962: real Word-to-PDF (.docx selectable-text) + Protect PDF AES-256, Hacker 15:00 CLEAR FOR PUSH (3 fixes in cleared scope), verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

25 Dec 2026: Miroriva 182 visible tools + 1 hidden noindex, sitemap 225, CTR-01 exact release 706f001e3ab5c0ac86b29d9c660b27b1910d8c6986126098568e5449185acd32: scanned-PDF OCR real, handwritten hidden/noindex, stale partial copy fixed, Hacker 15:00 CLEAR FOR PUSH (copy fixes in cleared scope), verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

26 Dec 2026: Miroriva 182 visible tools + 1 hidden noindex, sitemap 225, exact release c9e78902b6f89408c201d51b4d5e2e436effb104f2abbb5c519091fdc967dd73: medical wording/MR-06/touch overlay, CTR-11 privacy (tfh-noresult dropped, saved-stories wording), upload-another/wrong-type/second-file shell, Security F28/F30/F31, SEO variant titles/related, Hacker 15:00 CLEAR FOR PUSH (privacy/terms copy fixes in cleared scope), verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

27 Dec 2026: Miroriva 182 visible tools + 1 hidden noindex, sitemap 225, exact release 684f96617335d4f97c0288b588124a59aaa018b164b4a30b6e8ab5b622ca5b1d: MR-07 keyboard board/clear-history, MR-08 BMR/TDEE units+plausibility, decimal-comma BMR/TDEE/running pace, privacy-line class 71->39, FAQPage schema 183 tool pages, llms.txt ASCII, Email Header GEO + honest limit, Hacker 15:00 CLEAR FOR PUSH (BMR/TDEE ft/in junk fix in cleared scope), verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

28 Dec 2026: Miroriva 182 visible tools + 1 hidden noindex, sitemap 225, exact release 37cb00ae284084ab3c75bfe1e848d3b8461e8c277820a877069bfbb962a8ea52: decimal-comma 20 inputs (type=number 183->163), silent-default cycle/period/luteal junk plain-rejected, comma-stripping parsers fixed x7, running-pace caps, BMR/TDEE Copy/Share/Print, ovulation/period Print, Final Grade GEO answer-first desc/meta, Hacker 15:00 CLEAR FOR PUSH (no Hacker fixes, hash unchanged), verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

29 Dec 2026: Miroriva 182 visible tools + 1 hidden noindex, sitemap 225, exact release 462d65b736410bb1f164bf1490948f66228ac6ca1d01aa28ca68523dd42915eb: ultrasound weeks/days x4 pregnancy inputs decimal-comma + junk/fractional plain-rejected, wider finance/education decimal-comma 112 inputs (9,5% was 95, now 9.5) + silent junk-to-0 fixed, 0 new tools, Hacker 15:00 CLEAR FOR PUSH (no Hacker fixes, hash unchanged), verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

30 Dec 2026: Miroriva 182 visible tools + 1 hidden noindex, sitemap 225, exact release af98f298e95b5de8138d19ec47830e3afb3d7b993ee7bc27f915b8b675252233: FPS hidden-gap exclusion, CPS cancel on hide, last 47 type=number converted (0 remain), silent-junk plain-reject, LDL 301 x4, GEO FAQ swaps LDL + email-header, sales-tax 8,875 rate fix, 0 new tools, Hacker 15:00 CLEAR FOR PUSH, verify 183/183, ledger 132+48+3+0. Live https://miroriva.com

31 Dec 2026: Miroriva 177 visible tools + 1 hidden noindex, sitemap 220, exact release fec5e155156c2864e3ff848ae35ad95d741ba3c700c6f68c0dac54e65b6c673e: approved E42 merge-5 (unique modes ported into canonicals, 5 duplicates hidden/noindex with 10x 301 to canonicals), typed-input class sweep 125 pages (input-specific FAQ, static upload box hidden), SEO variant titles Word to PDF Converter Online Free + Compress PDF to 100KB Online Free + compress GEO FAQ, mic/webcam privacy honesty, 0 new tools, Hacker 15:00 CLEAR FOR PUSH, verify 178/178, ledger 127+48+3+0. Live https://miroriva.com

1 Jan 2027: Miroriva 177 visible tools + 1 hidden noindex, sitemap 220, exact release d366aeb963b0e432d00d7a3e54360899002d945a7568657610bed1ce38cfb26a: shell-bloat trim one-view-per-page (median tool page ~28.7KB, ~47% smaller), Protect PDF printing/copying/editing permission checkboxes with honest courtesy-lock wording (verified end-to-end by Hacker), typed How-to step-1 sweep 125 pages in 25 languages, build date unfrozen, 0 new tools, Hacker 15:00 CLEAR FOR PUSH, verify 178/178, ledger 127+48+3+0. Live https://miroriva.com

2 Jan 2027: Miroriva 177 visible tools + 1 hidden noindex, sitemap 220, exact release 7c644b9a30717695be1ac9582364b547830be932e432cfb86a1f72c127bf35af: homepage search-suggestion blank-page fix (canonical /slug/ + stale-hash guard), Tester 5 info pages same-origin CSS/overflow + keyboard coral FAQ, Security F32/F33, screen-reader aria-live class (#status all tool pages, 43 medical/health result containers, hardware meters non-live), redact PDF definition-first intro/FAQ dedupe, shared Upload->Choose file labels English sweep, 0 new tools, Hacker 15:00 CLEAR FOR PUSH, verify 178/178, ledger 127+48+3+0. Live https://miroriva.com
