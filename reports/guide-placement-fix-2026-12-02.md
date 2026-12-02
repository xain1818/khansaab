# "What to enter" guide placement fix — 2 Dec 2026

## The defect
The guide was built correctly (all 6 salary fields, no-Plan-3 note present)
but rendered in the wrong place on the live salary page: tool panel →
"How to use" 3-step section → "New tool" note → "About" heading → guide.
Roughly one viewport below the tool. Zain's order: guide at the bottom of
the tool, immediately under the tool, before anything else.

## Root cause
In the artifact, `openTool()` prepended the guide to the `#tHowto` div
("first child of #tHowto"), but `#tHowto` itself lives inside the About
section, which sits below the steps section. "First inside #tHowto" never
meant "first on the page" — the earlier verification checked the wrong
thing. The standalone generator copied the same mistake.

## Fix (content untouched — only placement moved)
- Artifact `~/workspace/ts-spaces/toolforgehub/index.html`:
  - New `<div id="tGuide"></div>` immediately after `</div>` of
    `.toolPanel`, before `<div class="seoZone">`.
  - `openTool()` now renders the guide with `$('tGuide').innerHTML=guide;`
    and `#tHowto` gets only the how-to/About prose.
  - Layout comment updated to the new order.
- `~/workspace/standalone-site/build.mjs`: tool loop splits
  `guide = mod.guide || fileGuide(t)` from `howto = seo.howto ||
  mod.howto || ''`; prefill injects the guide into `#tGuide` and only the
  how-to prose into `#tHowto`.
- `~/workspace/standalone-site/verify.mjs`: new regression guard on every
  tool page — rendered DOM order via compareDocumentPosition:
  toolPanel → `.enterGuide` → How-to-use steps → About, and no
  `.enterGuide` inside `#tHowto`.
- `~/workspace/standalone-site/spa-guide-probe.mjs`: updated to check the
  new placement via hash routing.

## Verification (2 Dec 2026, NOT pushed — khan saab pushes)
- `node build.mjs && node verify.mjs`: 40 tools, 46 pages,
  **ALL CHECKS PASSED** (new placement guard passes on all 40 pages).
- Raw-HTML byte order AND rendered-DOM order, 4 pages checked
  (salary-calculator-take-home-pay-uk, bmr-calculator,
  compress-pdf-below-100kb-for-email, paycheck-calculator): all PASS —
  toolPanel → guide → How-to-use steps → New-tool note → About →
  About prose.
- Salary guide fields unchanged: Gross salary (£), That salary is paid,
  Tax code, Pension contribution (% of salary), Student loan plan,
  Tax region; no-Plan-3 note present.
- SPA hash-routing probe: salary + merge-pdf fallback guides present,
  correctly ordered, not inside #tHowto.
- Diff of generated `assets/app.js` vs last pushed version: ONLY the
  guide-move lines. Wheel guard (3 "wheel" occurrences) and
  card-navigation fix intact. No calculation, SEO, design or content
  change.

## Lesson
Verify placement by the rendered order of sections on the page, never by
which child is first inside one container.
