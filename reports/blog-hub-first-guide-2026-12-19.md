# Blog hub + first quality guide — 19 Dec 2026 (Building Agent, extra run)

Staged in source for Sat 19 Dec 16:00 sync + Zain Approve tap. NOT live yet.
Branding/canonical unchanged (ToolForgeHub, github.io baseUrl) until Pages
serves miroriva.com. Homepage H1 unchanged. No deploy/publish/purchase.

## Research first (real data, checked 19 Dec 2026)
Live SERP checked for: "how to compress PDF for job application email
attachment size limit guide", "compress PDF below 200kb for job
application", "pdf file too large to upload job portal fix", "how to make
passport photo 2x2 inch at home guide", "Gmail attachment size limit".
Findings: the job-application PDF long-tail SERPs are dominated by small,
new tool sites (jakojak, pdfzaap, pdfprem, getpdfquick, youlovepdf,
nconverter, pakroz) — no Adobe/Smallpdf/iLovePDF wall on the exact
long-tail — while repeatedly stating the same real limits: portals
commonly cap 100KB–2MB per file (200KB typical CV slot), aim ~10% under,
scans/photos are the heavy part, selectable CV text matters for employer
systems. Gmail personal limit 25MB total attachments confirmed on Google
support (support.google.com/mail/answer/6584). Passport-photo guide SERP
also small-site, but official-rule sensitivity + our tool just built
18 Dec made PDF guide the stronger first pick: it chains 6 existing
tools (200KB/100KB/1MB compress, delete pages, extract pages, merge).
No search volume/difficulty invented — none quoted anywhere.
Topic chosen: "How to compress a PDF for a job application"
(/blog/compress-pdf-for-job-application/). Accuracy note: our compress
tools do compact re-save only (no image recompression), so the guide
says that plainly, keeps selectable-text advantage, and gives the honest
scan route (delete/extract pages, rescan 200 DPI grayscale, merge after
shrinking). Sources linked on the guide (Gmail Help + checked date).

## Built
- /blog/ hub: premium editorial hero matching homepage redesign, guide
  card(s) with category/date/read-time, editorial policy box (user-benefit
  words only), Guides link in header nav + footer (all pages).
- Guide page: quick-answer box, why portals reject, limit→target→tool
  table (100KB/200KB/1MB), 5 steps, warning box (don't print+rescan),
  still-too-large order, 6 linked tools, 4 FAQs, sources, byline
  "By the ToolForgeHub team", Updated 19 December 2026, 5 min read.
- SEO: unique title/meta (120–155), canonical + hreflang 25 (same ?lang=
  pattern as site), Blog / BlogPosting+FAQPage JSON-LD, sitemap 148→150,
  static English prefill (crawlable without JS), one H1 per page.
- Translation: FULL 25-language parity — hub + complete guide (51 string
  keys) in UI_EN + new UI_T20 pack (24 languages), split into per-language
  files by Stage A; guide re-renders on language switch incl. Urdu RTL.
  No fake/queued translation for this guide.
- Architecture: BLOG_POSTS metadata in source; guide text in UI strings
  so future guides = metadata + string keys. build.mjs generates
  /blog/ + /blog/<slug>/ (depth-2 relative links handled), TODAY
  2026-12-19. verify.mjs updated (sitemap 150, blog checks).
- F26/F27 low security items: deliberately NOT touched (scope rule) —
  remain for scheduled Building run as queued.

## Verification
- Rebuild: Stage A parity deep-equal all 24 languages; Stage B core
  428,193 raw (English core JS 429,664 bytes with route patch, <750KB
  guard); 131 tool files unchanged.
- verify.mjs: ALL CHECKS PASSED (131/131 tools, sitemap 150, blog hub +
  guide + es/ur re-render checks included). One meta-length failure found
  and fixed (159→147 chars) before pass.
- Emulator journey (journey-blog-2026-12-19.mjs): 24/24 — 5 profiles
  (360 Android, 390 iPhone, 768 tablet, 1366 laptop, 1920 TV) hub+guide
  no overflow/no errors/one H1; home→Guides→hub→guide→tool→back; dark
  mode; Spanish + Urdu RTL re-render.
- Screenshots: testing/device-emulator/screenshots/blog-2026-12-19/
  (hub-360, guide-360, hub-laptop, guide-laptop, guide-360-dark,
  guide-360-urdu) — visually checked, premium/clean, nothing cutting.
- Limits: real-phone/WhatsApp/Safari not verified (emulator only);
  translations are full but not native-speaker reviewed; guide ranking
  unknown until domain + indexing (no volume claimed).

## Next
- Sat 19 Dec 16:00 sync must include blog/ pages + assets/lang/*.js +
  app-1.js + app.css (whole site/ output as usual) with Zain Approve tap.
- Next guides (max 1/day, quality first): passport photo 2x2 at home is
  the researched runner-up; then WhatsApp DP / compress image for job
  application. RSS feed queued with guide #2-3 (not built for 1 post).
- Observation list: Gmail/portal limits entry added 19 Dec.
