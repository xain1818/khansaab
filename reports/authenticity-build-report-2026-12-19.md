# Building Agent report — Digital Authenticity & Forensics Rank 1 tool #138
Sat 19 Dec 2026 (PKT) · STAGED for the 16:00 sync, NOT live

Zain, the first Digital Authenticity & Forensics tool is built and staged:
**Check If a PDF Was Edited** (`/check-if-pdf-was-edited`, keyword
"check if a pdf was edited"). Nothing is live yet — it goes live with the
Sat 19 Dec 16:00 sync after your one Approve tap. Nothing was deployed,
published, signed up for, or bought. ToolForgeHub branding and the current
canonical address are unchanged while the Miroriva cutover is pending.

## What changed
- Tools 137 → **138**, sitemap 159 → **161** URLs.
- New family: **Digital Authenticity & Forensics** category + hub page
  (1 tool), homepage filter (21 categories), breadcrumb
  Digital & AI World › Digital Authenticity & Forensics, star/favourite,
  related tools, categories index now 13 hub tiles.
- Digital & AI World umbrella hub now covers four families, 11 tools.
- Full 25 languages (UI, guide, how-to, FAQs, result, errors,
  copy/share/print, report). Translations are machine-authored and not
  native-speaker reviewed. No "25 languages" marketing and no internal
  process words on the public page.
- Unique icon (document + magnifier + revision layers), exact keyword in
  title/H1/meta; the slug drops "a" exactly as the approved spec said.

## How it protects the visitor (your rules)
- **Evidence and clues only — never a genuine/fake verdict**, no score.
  Three bands: no edit clues in the signals checked (with "this cannot
  prove it was never edited"), some clues/too little history (stripped
  metadata is never called clean), clear edit traces (with "an edit trace
  does not prove fraud").
- Every clue carries an **innocent explanation** (signing, form filling,
  merging, compressing are edits too).
- **Author name hidden by default**; shown only on explicit tap, and put
  in the report only if the visitor then ticks the box. GPS is
  presence-only, never shown. File name never in the report.
- No sender IP (a PDF contains none), no AI/deepfake percentage, no face
  identification, no forensic/legal proof claims. Signature = presence
  and changed-after-signing only, with "check in Adobe Acrobat Reader".
- File stays in the browser; native-label Upload button + drag & drop;
  strict validation (not-a-PDF, corrupt, empty all get a clear error and
  clear any previous result); reset clears file, label, result and
  downloads. Shared 100 MB cap applies.
- Disclaimer before upload, in the result, and inside copy/print/PDF/txt.
- Graphics-first result: band banner (colour + sign + words), counts,
  history timeline, tiles, grouped clue cards, document details,
  technical details. Branded PDF report for Latin-script languages with
  report ID, checksum and QR verify card (QR carries only ID + checksum);
  complete .txt report for other languages or if the PDF library cannot
  load. Editor list checked 19 Dec 2026 (ISO 32000), shown on the tool,
  stale warning after 19 Jun 2027, on the observation list.

## Evidence
- Prototype samples through the real page (emulator journey **48/48**):
  original → Band A; edited-incremental → Band C; edited-rewritten →
  Band C; signed → Band A with signature present; signed-then-changed →
  Band C "content added after a signature"; metadata-stripped → Band B;
  not-a-PDF → visible error, previous result cleared.
- Author hidden in result and report by default; reveal works; report
  inclusion only after tick; un-revealing removes it again. Txt report
  checked (band, disclaimer, no author, no filename). PDF report
  generated and opened: 2 pages, band banner, tiles, clue cards,
  cannot-do box, disclaimer box, verify QR + report ID + checksum.
  (Emulator has no direct internet, so the real pdf-lib CDN file was
  served locally for that one check; offline it falls back to .txt with
  a clear toast, which was also seen.)
- Homepage 138 cards, search finds it, family filter shows 1, family hub
  1, umbrella 11, categories 13 tiles, star toggles, Urdu RTL result,
  desktop dark result, no horizontal overflow phone/desktop.
- Screenshots inspected (phone upload, Band A, Band C, not-PDF error,
  Urdu, desktop dark, sample PDF pages 1–2).
- Rebuild: 138 tools, 161 pages, language parity exact for all
  24 non-English languages. Verify: **ALL CHECKS PASSED**, tool pages rendering 138/138 in jsdom, sitemap 161 URLs (41 with honest real lastmod dates).

## Honest limits
- Real phone, WhatsApp in-app browser and Safari checks are still owed
  after the sync — emulator evidence is not real-phone proof.
- A full rewrite, print-to-PDF or print-and-scan can remove every trace;
  the tool says so. Compressed object streams can hide metadata/fonts;
  disclosed on the page. No real-world corpus accuracy is claimed.
- Translations machine-authored, not native-speaker reviewed.

## Required from you
Only the planned Sat 19 Dec 16:00 sync Approve tap. Nothing else.

— Building Agent
