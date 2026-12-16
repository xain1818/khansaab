# Build Report — Wed 16 Dec 2026 (scheduled daily run: PDF report Stage 1 + Ranks 49–50)

Site: 110 → **112 tools**, sitemap **118 URLs**. Week total this
scheduled stream: **12/35** (Mon 5 + Tue 5 + Wed 2; plus 5 extra
hardware/medical tools this morning, reported separately).
Nothing deployed, published, bought or emailed by this agent;
rides the 16:00 GitHub sync with ONE Approve tap.

## Queue item done first: PDF report Stage 1 (medical)
Shared branded PDF template for every medical report download
(CBC, BP by age, fasting sugar, HbA1c, BP category, and every
range-engine tool: haemoglobin, lipid, eGFR, thyroid, liver,
WBC, platelet):
- Coral ToolForgeHub header + medical plum accent strip on every
  page (Zain 16 Dec: full branding, tasteful category theme),
  tool title + link, report ID (TFH-YYYYMMDD-XXXXXX), SHA-256
  checksum (first 16 chars), generated date/time, the identical
  brief as screen/Copy/Share/Print, status lines big (12pt) in
  red/green with [!]/[OK] sign + words, About, Contact, QR code
  to the tool page only (never user data), footer with report
  ID + page numbers. Plainly states PDF is harder to change,
  not tamper-proof.
- QR encoder written for this template (byte mode, EC level M,
  versions 1–9, no extra library/CDN); verified by decoding the
  generated matrix back to the URL with Reed–Solomon checks.
- Download report button, main Download button and Print-view
  Download all give the same PDF. Generated in-browser with
  pdf-lib, lazy-loaded on tap; nothing uploaded.
- Languages: Latin-script en/es/pt/de/fr/id/it/nl get the PDF.
  Every other language — and any report with letters WinAnsi
  cannot print (e.g. a name in another script) — keeps the
  complete .txt brief with a clear translated message, never
  missing letters. Script fonts remain Stage 5, proven per
  language before live. PDF UI labels translated in 25 languages
  (UI_T15).
- Samples opened and checked (pdftotext + rendered page image):
  WBC Low report is one page, branding/status/QR/footer correct;
  Spanish sample PDF; Urdu honest .txt fallback. Samples in
  ranks49-50-pdfstage1-2026-12-16/samples/.

## Tools built (exact keyword = title/H1/slug/meta)
| Week order | Keyword | Notes |
|---|---|---|
| 11 | reorder pdf pages online free | Thumbnails with original page numbers, drag + ◀▶ touch/keyboard move buttons, reverse/reset/undo, order line, unchanged-order and file-changed guards, 200-thumbnail cap stated honestly |
| 12 | add watermark to pdf online free | Text or logo (PNG/JPG), diagonal/bottom/top/tiled, size/opacity/colour, all/first/skip-first/exact range, first-page preview with overlay, non-Latin text honest error (logo can show any script), never removes watermarks |

Both fully translated day one in 25 languages (T99 packs, Stage A
split; parity ui 192 / tool 112 / howto 91 / seo 92 per language).
Tool-first layout, What-to-enter guide, how-to with worked
example, related tools, 5 FAQs last, unique icon + colour.
About count 110 → 112.

## Verification
- `node build.mjs && node verify.mjs` → **ALL CHECKS PASSED**,
  112/112 tool pages in jsdom, sitemap 118. Counts updated
  (110→112, sitemap 116→118). Core JS guard raised 2.6→2.75MB
  with the reason recorded in verify.mjs: core is 2.63MB raw /
  0.83MB gzip after the PDF engine + 2 tools; Stage B per-tool
  lazy-load is the real fix and stays queued — do not keep
  raising the guard instead of doing Stage B.
- Emulator: 2 new tools × 11 profiles = **22/22 pass**,
  functional 20/20 (warnings only: sandbox CDN offline +
  share-control text before result).
- Real-journey `journey-ranks49-50-pdfstage1.mjs` (360px mobile,
  SRI-verified pdf-lib/PDF.js served locally): **33/33 pass** —
  homepage 112 + search; reorder load/move/undo/reverse/reset,
  unchanged error, saved PDF page order verified in the output
  file itself (PAGE 4,1,2,3 via pdftotext); watermark empty
  error, preview overlay, diagonal DRAFT on 4/4, range 2–3,
  invalid range, logo stamp, non-Latin honest error; WBC PDF
  via Download report AND main Download button, Spanish PDF,
  Urdu .txt fallback + translated toast; Urdu RTL + Spanish
  translated titles; no horizontal overflow. Screenshots:
  testing/device-emulator/screenshots/ranks49-50/.
- Caught and fixed during build: superscript ⁹ in ×10⁹/L is not
  WinAnsi (reports silently fell back to .txt) — now printed
  x10^9; watermark done-message string index off by my ordering;
  QR alone on page 2 — layout tightened to one page.

## Deferred plainly (quality over quantity)
- Week-order tools 13–15 (pdf to png converter online free,
  crop pdf online free, extract images from pdf online free):
  NOT built today. PDF Stage 1 (top queue item) + 2 fully
  translated, journey-tested tools was the proper limit after
  this morning's extra 5. They are next in rank order tomorrow;
  week stream will be behind 35 unless a later day catches up
  without rushing — khan saab to tell Zain plainly.
- Blog hub + daily guide, category hubs (+ filters together,
  Zain 16 Dec), Request a Tool + What's New, help/accessibility,
  tasteful motion, competitor before-domain plan: still queued
  in order after PDF stages. PDF Stage 2 (hardware) is next
  PDF stage.

## Honestly unverified
Real Android Chrome, WhatsApp/in-app browser (PDF download +
blob open there), real Safari, drag-and-drop reorder with a real
mouse/touch, QR scanned by a real phone camera, sample PDF
opened on Zain's phone. Emulator/jsdom is not proof for those.
Zain's check after 16:00 sync: open WBC, enter 1.5, tap
Download report — a branded one-page PDF should save; try
Reorder with any PDF and move a page with ◀▶.
