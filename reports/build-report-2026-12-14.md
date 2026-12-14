# Build Report — Mon 14 Dec 2026 (scheduled daily run, Ranks 39–43)

Site: 90 → **95 tools**, sitemap **101 URLs**. Week total this scheduled
stream: **5/35** (plus 5 extra medical Batch 4 this morning reported
separately = 10 tools today in total). Nothing deployed, published,
bought or emailed.

## Tools built (exact keyword = title/H1/slug/meta)

| Rank | Keyword | Slug | Title |
|---|---|---|---|
| 39 | compress pdf to 1mb online free | compress-pdf-to-1mb-online-free | Compress PDF to 1MB Online Free |
| 40 | resize image for linkedin | resize-image-for-linkedin | Resize Image for LinkedIn |
| 41 | heart rate zone calculator | heart-rate-zone-calculator | Heart Rate Zone Calculator |
| 42 | ev charging cost calculator | ev-charging-cost-calculator | EV Charging Cost Calculator |
| 43 | jpg to webp converter | jpg-to-webp-converter | JPG to WebP Converter |

Notes:
- Rank 42 meta as briefed was 164 chars, over the 120–155 verify limit;
  trimmed to 155 chars keeping home vs public vs petrol / per charge /
  per mile / per month.
- Rank 39 honest-over message points to Extract Pages / split / rebuild,
  not the 500KB page (same engine cannot beat a 1MB failure).
- Rank 40 presets 400×400, 1584×396, 1200×627, 300×300 shown on page,
  "sizes checked Dec 2026", crop position + fill/blur, JPG/PNG.
- Rank 41 Zone 2 highlighted; mandatory estimate/disclaimer (±10 bpm,
  not medical advice, see a doctor).
- Rank 42 currency USD/GBP/EUR/CAD/AUD, losses toggle default off.
- All 5 fully translated day one in 25 languages (en + 24 packs T91,
  incl. pt), guide/CTA/module strings ride the howto pack so Stage A
  splits per language. Tool-first layout, related tools, FAQs last,
  report-a-bug, copy toast / share sheet / print view / full reset via
  shared code. Unique icon + palette colour per tool. About count 90→95.

## Build / verify
- `node build.mjs && node verify.mjs`: **ALL CHECKS PASSED**.
  Tools 95, pages 101, sitemap 101 URLs, tool pages in jsdom 95/95,
  English core JS 2,222,508 bytes raw.
- Stage A parity deep-equal every language: ui 161, tool 95, howto 74,
  seo 75 (was 90/69/70 after Batch 4).
- build.mjs/verify.mjs expected counts updated 90→95, sitemap 96→101,
  date already 2026-12-14.

## Testing same day
- Emulator: 5 new tools × 11 profiles = **55/55, 0 fails**. Warnings
  only: sandbox CDN resource errors (fonts/pdf-lib tunnel) and
  "missing share control text" pre-result (share/copy controls appear
  with the result, verified in journey; same pattern as existing tools).
  Dark/light toggle flips on all profiles, no horizontal overflow,
  H1 exact, report-a-bug + language switcher present.
- Real-journey (360px mobile Chromium, `journey-ranks39-43.mjs`):
  **ALL PASS** (~57 checks).
  - Heart: empty/0/200 errors, Karvonen-without-rest error, age 30 →
    max 190, Zone 2 114–133, Zone 4 152–171; Karvonen rest 60 →
    Zone 2 138–151; rest ≥ max error; disclaimer; copy/share/print;
    reset clears.
  - EV: empty + from≥to errors; 75 kWh 20→80% = 45.0 kWh, home $7.65,
    public $19.35, save $11.70; efficiency 3.5 → 158 mi, $0.049/mi;
    1000 mi/month → $48.57 home; petrol 30 mpg @ $3.50 → $18.38 same
    distance; 7.4 kW → 6.1 h; losses on → $8.42 / 49.5 kWh; huge
    battery error; reset clears.
  - LinkedIn: default outputs read back 400×400 + 1584×396 JPG; all
    four presets PNG incl. 1200×627 + 300×300; no-size error; reset.
  - WebP: 2 JPGs → RIFF/WEBP blobs, image/webp, 628.8 KB → 236.1 KB
    (62% smaller at q80), before/after + total, Download-all present;
    PNG rejected with clear message; reset.
  - PDF 1MB: small PDF under-1MB message + %PDF output; 1.45 MB
    image-heavy PDF honest "Still over 1 MB" + next steps; corrupt
    PDF friendly error. (pdf-lib CDN file served locally in the test
    harness — same 1.17.1 library — because sandbox blocks the CDN.)
  - Urdu heart title/guide + RTL, Spanish EV title, German WebP guide.
  - Homepage search finds each new tool.
- Fixed during testing: JPG→WebP translated string order remapped to
  the English module order (4 strings added per language) before
  insertion; journey reset steps moved after a valid run (Reset button
  is hidden in error state — existing shell pattern).

## Honestly unverified (sandbox limits)
Real Android Chrome, WhatsApp/in-app webview, real Safari (iPhone
profiles are Chromium emulation), real-phone download opening, native
share/print sheets. Emulator/jsdom is not proof for those.

## Deferred
Nothing from Ranks 39–43 deferred.
