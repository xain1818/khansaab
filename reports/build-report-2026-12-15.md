# Build Report — Tue 15 Dec 2026 (scheduled daily run, Ranks 44–48 + favourites)

Site: 100 → **105 tools**, sitemap **111 URLs**. Week total this scheduled
stream: **10/35** (Mon 5 + Tue 5; plus 5 extra screen-size tools this
morning and the 08:45 touch/hardware fixes run, reported separately —
10 new tools today in total). Nothing deployed, published, bought or
emailed by this agent; rides the 16:00 GitHub sync with ONE Approve tap.

## Queue item done first: Favourites star + Recently/Frequently used
- Gold glowing star (44px tap target, aria-pressed/label in 25 languages)
  top-right of every card — homepage, search, related tools, personal
  sections — and on the tool page by the title. Tap fills/glows + toast
  "Added to favourites", tap again removes; never opens the tool.
- Homepage sections above the grid, only when they have tools:
  Favourite tools, Recently used (last 8, Clear button), Frequently used
  (opened more than once, by count). Hidden while searching/filtering.
  Device-only localStorage (`tfh-favs`, `tfh-use`), no account/tracking,
  note shown on the sections. All labels translated (UI_T14).
- Related tools keep their place before FAQs and now carry the star too.

## Tools built (exact keyword = title/H1/slug/meta)
| Rank | Keyword | Notes |
|---|---|---|
| 44 | act score calculator | Enhanced ACT corrected vs older spec: composite = English+Math+Reading (Science optional, STEM score), legacy 4-section mode, benchmarks 18/22/22/23, target points-needed, rough standing band labelled estimate |
| 45 | quadratic equation solver | a/b/c with fractions, discriminant, step-by-step, real/complex roots, vertex, axis, sum/product, parabola graph |
| 46 | heic to png converter | Batch, lossless PNG, partial/honest like HEIC→JPG: Safari decodes, most desktop Chrome/Edge cannot — clear message + workarounds, never a fake file |
| 47 | solar panel savings calculator | Payback, year-1, 25-year, self-use/export prices, incentive (confirmed only; US credit ended 31 Dec 2025 stated), degradation/escalation, assumptions shown, estimate-not-quote |
| 48 | pythagorean theorem calculator | Legs / leg+hypotenuse / 3-side right-triangle check / 3D diagonal / point distance, exact radical (5√2) + decimal, angles, diagram |

All 5 fully translated day one in 25 languages (T97 packs, Stage A split;
parity ui 180 / tool 105 / howto 84 / seo 85 per language). Tool-first
layout, What-to-enter guide, how-to with worked example, related, 5 FAQs
last, unique icon + colour, copy toast / share sheet / print / full reset
via shared code. About count 100 → 105. English core 2.52MB raw.

## Verification
- `node build.mjs && node verify.mjs` → **ALL CHECKS PASSED**, 105/105
  tool pages in jsdom, sitemap 111. Counts updated (100→105, 106→111;
  Math filter expectation 1→3 now quadratic + pythagorean join it).
- Caught and fixed during build: new modules first landed in SEO_CONTENT
  (car trade-in entry) instead of TOOL_MODULES — guide check failed,
  modules moved to end of TOOL_MODULES, rebuilt clean. Angle rounding and
  complex-root step polished after journey.
- Emulator: 5 new tools × 11 profiles = **55/55 pass**, functional 20/20
  (warnings only: sandbox CDN offline + share text before result).
- Real-journey `journey-ranks44-48.mjs` (360px mobile): **31/31 pass** —
  star tap doesn't open tool, toast, remembered after reload, ACT
  28/30/27 → composite 28, STEM 30, target points, reset clears;
  quadratic roots 3 & 2 / complex ±i / a=0 error; HEIC fake file →
  honest cannot-decode; solar 6kW/8400kWh → $1,050 year one, payback
  ~14.5y; pyth 6-8-10, 5√2, 3-4-6 obtuse, distance 5, leg>hyp error;
  recent/frequent appear, clear recent keeps favourites, search hides
  personal sections, Urdu RTL translated title. Screenshots:
  `testing/device-emulator/screenshots/ranks44-48/`.

## Deferred plainly (quality over quantity)
- Blog hub + daily guide: NOT done today — favourites (top queue item)
  plus 5 fully-translated tools was the proper limit. Next in queue
  order after PDF report stage 1 / category hubs; do not rush a thin guide.
- Category hub pages, Request a Tool + What's New, help/accessibility,
  tasteful motion: still queued in order.

## Honestly unverified
Real Android Chrome, WhatsApp/in-app browser, real Safari HEIC decode
(success path), real-phone star tap/share/print. Emulator/jsdom is not
proof for those. Zain's check after 16:00 sync: star a tool on homepage,
reload, see Favourites at top; open ACT + Pythagorean and try examples.
