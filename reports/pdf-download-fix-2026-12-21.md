# PDF download-format fix — Mon 21 Dec 2026 (Zain catch)

## What Zain caught
Live Refresh Rate Test downloaded `refresh-rate-summary.txt` instead
of branded PDF (~16:39 PKT). Zain expanded scope: check ALL tools,
never miss anyone in future.

## Root cause
`SharedUtils.done()` PDF interceptor only covered calculator
categories. Hardware/AI/crypto/network/authenticity/character-counter
result briefs had no `TFH_REPORT`, so the main download stayed raw
`.txt`. Second bug found in retest: briefs containing arrows/symbols
(↑ ← ↓ ✗ −) failed the PDF encodable check and silently fell back to
`.txt` with the non-Latin message.

## Audit — 163/163 accounted
- 112 branded PDF reports (45 calculator-profile + 25 medical own
  TFH_REPORT + 42 proof-profile fixed today)
- 45 real converted files (unchanged)
- 3 .txt-as-output: extract-text-scanned-pdf, remove-duplicate-lines,
  image-to-text (unchanged, correct)
- 3 guide-only, no download promised: word-to-pdf, protect-pdf,
  heic-to-jpg (unchanged)
- **42 FIXED** (were .txt): hardware-tests 30, ai-world 8,
  digital-money-crypto 1, internet-network 1,
  digital-authenticity-forensics 1, character-counter 1.

Permanent ledger: `download-format-ledger-2026-12-21.md` (same folder).

## Fix (source `ts-spaces/toolforgehub/index.html`)
1. Class-wide proof-profile interceptor: `tfhReportProfileFor` +
   `tfhBuildReportFromText` — every result-report `.txt` brief becomes
   branded PDF v2 proof profile; neutral Info rows (measured values
   exactly as reported, never invented PASS/FAIL); dynamic row
   height; reset/error race + explicit-report guards kept.
2. Refresh Rate explicit proof: real measured Hz, likely display
   rate, frame time, jitter, frames, long frames; expected =
   closest common rate; real test conditions; honest-limit note.
3. Print-view Download builds report on demand (PDF even if print
   opened before main download wired).
4. Authenticity author-toggle keeps TFH_REPORT text/rows in sync
   (author hidden by default; checksum matches included/excluded).
5. `tfhPdfClean` symbol mapping (arrows, ✗, −, ≈, ≠, ∞, bullets) so
   symbol briefs make PDF instead of silent .txt fallback.
6. Explicit-report button labelled "Download report" + .pdf name.
7. `standalone-site/verify.mjs` download-format guard: every registry
   tool classified; unclassified category or result tool with no PDF
   path fails verify. Rule added to work queue + standards notes:
   every new/changed tool download checked against ledger before
   Hacker/push; ledger updated in same change.

File-output tools, medical/calculator PDF, old TFH verify, reset and
rapid-double-download guards untouched in behaviour (retested).

## Verification
- Build: 163 tools, 196 pages, core 551KB raw.
- Verify: ALL CHECKS PASSED; download-format ledger note 163 = 112 PDF + 45 real files + 3 txt-as-output + 3 guide-only; tool pages 163/163.
- Three-layer retest 26/26:
  - L1 exact: Refresh measured 60 Hz/16.7 ms/240 frames; Download
    report .pdf opened (%PDF, ~20KB), text has Hz/frames/MRV id/
    honest limit, no PASS/FAIL; QR decodes verify URL id+checksum
    only; page-1 render visually checked.
  - L2 full journey: rapid double-tap = 1 PDF; print-view download
    PDF; reset clears TFH_REPORT; no page errors; Urdu non-Latin
    honest .txt fallback; CDN-abort honest .txt fallback.
  - L3 sweep: real journeys PDF — screen-resolution, device-info,
    viewport, character-counter, ai-token-counter, subnet, battery,
    keyboard; dedupe keeps real .txt; medical BP PDF; calculator
    PDF; old TFH- id verify MATCH; shared-path sweep all 42 affected
    tool pages proof-PDF 42/42.
- Emulator only: real phone/WhatsApp/Safari/hardware re-tap owed
  after Hacker + push.

## Status — STAGED ONLY
Post-clearance change (163 already live under Mon 15:00 Hacker
CLEAR). NOT pushed/deployed. Waits Tue 22 Dec 2026 15:00 PKT Hacker
retest before push, unless Zain orders otherwise. Live site still
gives .txt on the 42 tools until that push.
