# Building Agent Report — AI World Batch 3 (Sat 19 Dec 2026)

## Status: STAGED, not live
Tools #134–#135 are built in source and staged for the **Sat 19 Dec 2026
16:00 PKT sync**. They go live only after Zain's Approve tap. Nothing was
deployed, published, signed up for, or purchased. ToolForgeHub branding and
the existing canonical/base URL (https://xain1818.github.io/khansaab) are
unchanged; Miroriva cutover untouched.

- Site: **133 → 135 tools**, sitemap **152 → 154 URLs**
- AI World hub: **6 → 8 tools** (hub meta/intro/featured updated; filters,
  search, favourites/star and related links agree — all 8 AI tools
  interlinked)
- Full **25 languages** (T105 pack; machine-authored translations,
  placeholder-validated, **not native-speaker reviewed**)
- Exact keyword = title/H1/slug/meta for both tools; unique original icons;
  no internal/process copy and no "25 languages" marketing on public pages

## Tool #134 — AI Subscription Comparison
`ai-subscription-comparison`
- Inputs: monthly budget (USD), AI use-days per month (1–31), monthly vs
  annual billing, optional own plan name + price (name escaped, 60 chars).
- 18 listed plans: ChatGPT Go/Plus/Pro 100/200/500, Claude Pro/Max/Ultra,
  Google AI Plus/Pro/Ultra 5x/20x, Perplexity Pro/Max, Grok
  Plus/Premium/Super/Ultra (X Subscription).
- Graphics-first: stat tiles (plans within budget, cheapest paid plan,
  closest above budget), one bar card per plan sorted by effective monthly
  price only, ✓ within / ✕ over budget (colour + sign + words), yearly cost,
  cost per use-day, feature chips.
- Worked check: $20 budget, 20 use-days, monthly billing → **7/18 plans
  fit**, cheapest Google AI Plus $4.99, closest above Grok Premium $30.
  Annual billing → Claude Pro and Perplexity Pro $16.67/month effective.
- Honest methodology on the page: price/billing/use-day only, **no "best
  plan" verdict**, because limits/models/storage/bundles differ.

## Tool #135 — AI Image Generation Cost Calculator
`ai-image-generation-cost-calculator`
- Inputs: images kept/month, generations per kept image (retries 1–20),
  model select (default Google Nano Banana 3 · 1K), optional own per-image
  price (overrides model), optional reference/input images, optional
  subscription price for break-even.
- 27 listed models: OpenAI GPT Image 2.6 (4 quality tiers), Google Nano
  Banana 3/2 Lite/2/Pro (9), Black Forest Labs FLUX (6), xAI Grok Imagine
  (4), Stability AI (4).
- Graphics-first stat tiles: cost per generated image, per kept image with
  retries, monthly, yearly, per 1,000 kept, generations/month, images per
  $10/$100; comparison bars for all 27 models at the user's volume, price
  only; break-even card vs a manual subscription price.
- Worked check: 500 kept × 3 retries on Nano Banana 3 1K ($0.0336) →
  **$50.40/month, $0.1008 per kept image**; $30 subscription break-even
  ≈ **298 kept images/month**. Grok input fee included ($33.00/month in
  journey test); Google/OpenAI input-token warning shown when inputs > 0.

## Pricing honesty
- Prices **checked 19 Dec 2026**; source + checked date on the tool, in the
  result, and in the downloadable .txt report. Registry carries
  updated/checked 2026-12-19, checkSource and 14-day review.
- **No live-price claims, no affiliate/signup links, not-affiliated wording**
  on both tools. US list prices before tax; regional/student/app-store
  prices differ and the tools say so.
- Some figures were corroborated through Dec 2026 reporting that cited the
  providers' official pricing/help pages, rather than every figure being
  scraped directly from an official page — stated plainly here.
- Image exclusions disclosed: promotions excluded (incl. reported FLUX
  launch discount), Google Batch halving not applied, OpenAI figures are
  output-token estimates with prompt tokens extra.
- **Stale warning** appears in both tools if prices are not rechecked
  within 14 days (after 2 Jan 2027). Both tools added to
  `observation-list.md` for weekly recheck.
- Ideogram was researched but deliberately not listed (sources conflicted);
  Midjourney is a manual subscription comparison only (GPU-hour limits make
  per-image conversion misleading).

## Shared behaviour
Strict parsing (letters/negatives/out-of-range rejected visibly, previous
result cleared), Reset clears every input/select/result, Copy/Share/Print
via shared result actions (canonical share URL), Download gives a .txt
report with inputs, results, source/date and disclaimer.

## Verification evidence
- Rebuild: **135 tools / 154 pages**, core JS 0.42MB, Stage A language
  parity deep-equal (135 tools per language), Stage B 135 tool files.
- verify.mjs: **ALL CHECKS PASSED** (135/135 tool pages in jsdom, sitemap
  154 with honest lastmod 34/154, hub counts incl. AI World 8, new
  subscription/image checks: budget fit, annual billing, invalid-input
  clearing, $50.40 worked example, break-even, input-fee warning,
  checked date in result, no signup links).
- Emulator journey (360px phone + 1280px desktop, Spanish + Urdu RTL,
  hub/search/reset/invalid/custom/annual/input-fee/break-even):
  **34/34 passed**, screenshots inspected visually (no overflow, no cut
  labels) in `ai-world-batch3-2026-12-19/screenshots/`.
- Journey file: `~/workspace/testing/device-emulator/journey-aiworld-batch3-2026-12-19.mjs`

## Honest limits
- Emulator/jsdom evidence only. Real-phone, WhatsApp in-app browser and
  Safari re-tap are still owed after the 16:00 sync.
- Prices can change any day; regional prices differ; OpenAI image prompt
  tokens are extra; translations are machine-authored.
- PDF+QR report for AI tools remains queued (.txt report now, as before).

## Next / required from Zain
- Nothing required except the already-planned **16:00 Approve tap**.
- Next ranked AI World (not built): cheapest AI subscription, context-window
  comparison, ChatGPT Plus vs Claude Pro, AI subscription vs API
  calculator, words to tokens, which AI should I use, Gemini token counter,
  cheapest AI API.
