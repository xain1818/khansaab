# ToolForgeHub — Security Agent running ledger

Kept by Security Agent. Each day: check new areas, re-check previous fixes, do not repeat the same report.

## 2026-11-29 (first run, 12:27 PKT) — full audit of the 31-tool build

### Audit scope (source: fresh artifact export of slug `toolforgehub`, 202,648 bytes, 31 registry entries)
- Shared shell, TOOL_REGISTRY (31 entries), TOOL_MODULES, SharedUtils, router (hash routing), file upload/drag-and-drop, PDF/image processing, download handling, Privacy/Contact/Developers pages.
- Greps: innerHTML (20 uses), document.write/eval/insertAdjacentHTML/outerHTML (none), localStorage/sessionStorage/fetch/XHR/analytics (none except one local fetch of a blob/data URL), CDN URLs, .size checks (none), type checks (none), target=_blank/window.open (none).

### Verified SAFE (no action needed)
- S1. File-name XSS: file names rendered only at renderFiles via esc() (< > & escaped), text context only. No alert vector. Router never renders location.hash. Search query only filters; results escaped. Text-tool output goes to textarea .value / textContent. Calculator outputs are numbers only (EMI, % decrease esc'd).
- S2. Signature dataURL in innerHTML img src: dataURL always comes from canvas.toDataURL('image/png') — base64, no quotes possible. Safe.
- S3. JSON-LD: built with JSON.stringify + textContent. Safe.
- S4. Download names derived from user file names (HEIC/WebP→JPG) are set via the `download` property, not HTML — browsers treat as literal filename. Safe.
- S5. Redaction claim VERIFIED: pages re-rendered as images via pdf.js and embedded as JPG into a new PDF — redacted text is truly gone, not covered.
- S6. No analytics, no cookies, no localStorage, no tracking, no form posts. No window.open / target=_blank.
- S7. Run button disabled during processing — no duplicate runs. Errors caught and shown as text.
- S8. Unlock-PDF tool is honest: partial, own-files-only, cannot open password-protected PDFs it shouldn't.
- S9. Contact page: mailto only, warns users NOT to email personal documents. Good.
- S10. Libraries lazy-loaded on first use only (homepage loads 0 KB of PDF-library JS) — confirmed in code.

### Issues found — FIXED this run (artifact.edit dispatched 29 Nov 2026)
- F1 [MEDIUM] No file-size limit anywhere. addFiles() accepted any size/count; a multi-GB file would be read fully into memory (arrayBuffer) and freeze/crash the tab. FIX: 100 MB per-file cap + single-file enforcement for non-multiple tools, with a clear message.
- F2 [LOW] CSV formula injection in 2 exporters (statement.csv, table.csv): extracted PDF text wrapped in quotes but cells starting with = + - @ | % are evaluated as formulas by Excel. FIX: prefix such cells with a single quote.
- F3 [MEDIUM] No SRI on lazy CDN scripts (pdf-lib 1.17.1 jsdelivr, pdf.js 3.11.174 cdnjs, pptxgenjs 3.12.0 jsdelivr). A CDN compromise = arbitrary code execution. FIX: integrity + crossorigin=anonymous with verified SHA-384 hashes (pdf.js bytes cross-checked against cdnjs published SHA-512 — exact match).
- F4 [LOW] Privacy-policy disclosure gap: policy says files never leave the device (true) but never mentions Google Fonts (every page load) and cdnjs/jsDelivr library fetches (IP/UA/page URL visible to those providers). FIX: disclosure paragraph added to Privacy page.
- F5 [LOW] Object URLs never revoked (done/extraDownload/loadImg/previews) — blob URLs + memory held for the whole tab session. FIX: revoke previous download URL in done(), revoke all in reset(), revoke in loadImg after load, revoke preview URLs on rebuild/reset.
- F6 [INFO→hardened] esc() escaped only & < > (no quotes). Not exploitable today (text contexts only) but a latent footgun. FIX: also escape " and '.

### Fix verification (29 Nov 2026, ~13:10 PKT)
- Builder reported all six fixes applied; source-verified them in the fresh export (204,937 bytes): 100 MB cap at addFiles, `/^[=+\-@|%]/` prefix in both CSV builders, all three SHA-384 hashes in the lazy loaders with `el.integrity` + `el.crossOrigin='anonymous'`, Privacy disclosure paragraph, 6× revokeObjectURL, esc() with &quot;/&#39;. Inline script passes node --check; CSV sanitizer + esc() unit-tested by the builder.
- Builder note: one exec inside the build returned unknown/failed status and one permission request (approval b3abadea-671d-4131-9412-8f1f5ea352fc) was left pending with no decision — neither affected the build outcome, but the failed exec's purpose is unknown; watch for it in the next build.
- LIVE BROWSER TEST — BLOCKED, not run (29 Nov 2026, ~13:15 PKT): browser task b75e5373-853b-5459-9083-67ffc6512ac7 asked for the artifact preview URL; none exists (share.shared=false, url=null) and the artifact must stay unshared — publishing it would break Zain's no-launch-without-command rule and the task's do-not-publish instruction. No headless Chromium/playwright in the VM either, so no alternate live run was possible. The browser task was told to stop. Verification therefore rests on: (a) byte-level SRI verification — all three hashes computed from the exact CDN files, pdf.js cross-checked against cdnjs's published SHA-512 (exact match); (b) source verification of all six fixes in the fresh export; (c) builder's node --check + unit tests of the CSV sanitizer and esc(). The five live checks (3 SRI library loads, malicious file-name display, 101 MB rejection) remain UNVERIFIED in a real browser — re-run them the day the site gets a public test link.
- Test files kept at hidden_files/test-files/ (small.pdf, malicious-name pdf, 101 MB big-test.pdf) for the future live run.

### Open / needs Zain's decision (NOT fixed silently)
- D1. No Content-Security-Policy possible on the static artifact host, and the site's inline onclick handlers + innerHTML use mean a strict CSP would need a rewrite. Accept the residual risk, or approve a future CSP-friendly refactor (remove inline handlers, move to addEventListener + textContent). No action taken.
- D2. pdf.js worker script is loaded internally by pdf.js from the CDN and cannot carry an SRI hash. Residual supply-chain risk confined to the worker file. Mitigation would be self-hosting the libraries — needs Zain's decision (bigger artifact, no CDN).
- D3. Google Fonts + CDN libraries remain third-party requests by design (see F4 disclosure). Removing them entirely (self-host fonts + libraries) is a bigger change — needs Zain's decision.
- D4. Published contact email xain.rehman181818@gmail.com appears in plaintext on Privacy/Contact pages — deliberate public contact, spam-harvesting exposure accepted. No action.

### Re-check list for next run
- Re-verify F1–F6 in the live build (export + live browser test: malicious file name, 101 MB file, PDF tool end-to-end with SRI).
- Check the 10 new tools from the Website Building Agent's next batch for the same patterns (addFiles cap, CSV cells, esc use).
- Check any new CDN dependency for SRI.
- Check Privacy page wording after the disclosure edit.
- Still to audit: pdf-lib `ignoreEncryption:true` edge cases; very large image dimensions vs canvas limits; multi-file merge with mixed types.

## 2026-11-30 (second run, 12:27 PKT) — 34-tool build (31 + paycheck, BMR, TDEE)

### Audit scope (source: fresh artifact export, 622,174 bytes, 34 registry entries)
- Re-verified F1–F6 from 29 Nov: all still present (100 MB cap, CSV sanitizer ×2, 3 SRI hashes, Privacy disclosure, 7× revokeObjectURL, esc() with quotes).
- Audited the 3 new tools (paycheck-calculator, bmr-calculator, tdee-calculator) + loan-emi, percentage-decrease, character-counter, compress-image, passport-photo, resize-instagram, reduce-pdf-500kb, merge-pdf, delete-pages, extract-pages, unlock-pdf, protect-pdf.
- Checked every innerHTML use (28): all esc()'d, numeric, or developer static strings. addFiles rejection messages go to textContent, not innerHTML. cardHTML escapes title/desc. No eval/document.write/insertAdjacentHTML/outerHTML, no window.open/target=_blank, no fetch except the signature dataURL, no XHR.
- localStorage now used for ONE key only: 'tfh-lang' (language choice, device-only, disclosed in Privacy). No other storage/tracking.
- External URLs: only the 3 known CDNs + Google Fonts + schema.org/aboutads links + the site's own GitHub Pages link. No new CDN.
- loadImg already guards huge images (>16,000 px/side or >100 MP rejected) — yesterday's open item CLOSED.
- protect-pdf is HONEST: refuses to fake encryption, gives real Word/LibreOffice instructions. The pdf-lib "fake encryption" trap (save({encryption}) silently ignored) does NOT apply — the tool never passes an encryption option. Verified by reading the module.

### Verified SAFE (new)
- S11. Paycheck calculator: all inputs are selects/number inputs; fmt() is '$'+number; stateData returns null for unknown codes; FED tables exist for both 2026 and 2027; k401 capped at 100%.
- S12. BMR/TDEE: readIn validates age ≤120, weight/height >0, body fat 1–70; TDEE reuses BMR readIn; activity factor from select.
- S13. Percentage-decrease: fmtN already returns '—' for non-finite; division-by-zero guarded (o===0, p2>=100).
- S14. Loan-EMI amort() loop capped at 1200 months — no hang.
- S15. resize-instagram download names: user filename + fixed label, set via download property only.
- S16. merge-pdf: addFiles extension filter + ≥2-file check; non-PDF content fails loudly via loadPDF throw.
- S17. delete-pages byRange bounds-checked; run refuses deleting all pages.

### Issues found — FIXED this run (artifact.edit ×3, all source-verified in fresh exports, node --check OK)
- F7 [HIGH] Encrypted PDFs silently corrupted: U.loadPDF used PDFLib.load(buf,{ignoreEncryption:true}); pdf-lib does NOT decrypt — content stays ciphertext. PROVED empirically in Node with pdf-lib 1.17.1 on pypdf-made fixtures: BOTH owner-only and user-password PDFs "loaded", saved a broken file (original text gone, output could not even be reloaded — throws "Input document is encrypted"), while the site said "Done". Affected all 10 U.loadPDF users (compress, merge, extract, rotate, add-page-numbers, redact, sign, delete-pages, unlock, reduce-500kb). FIX: loadPDF now checks doc.isEncrypted after load and throws a clear error ("this PDF is encrypted or password-protected... remove the password or restrictions first..."), so every tool fails loudly. Unlock-pdf's catch message updated to cover owner-restricted PDFs too (not just open-password).
- F8 [LOW] Loan-EMI showed NaN for absurd terms (e.g. 1,000,000 years → Math.pow overflow). FIX: isFinite checks on P/term/rate + term capped at 600 months (50 years).
- F9 [LOW] BMR/TDEE showed "∞" for infinite weight/height (e.g. 1e400). FIX: isFinite checks in readIn (covers TDEE too, shared function).
- F10 [LOW] Paycheck showed "-$∞" for absurd health-insurance amount. FIX: isFinite checks on amount and healthPer in run.
- F11 [LOW] delete-pages range loop unclamped: typing "1-99999999" ran ~100M iterations, freezing the tab. FIX: loop bound clamped to st.total.
- F12 [LOW] extract-pages had the SAME unclamped range loop (found by re-grepping after the delete-pages fix) — worse, it pushed ~100M numbers into an array before filtering. FIX: loop bound clamped to total. Zero unclamped range loops remain (grep: 0).

### Fix verification (30 Nov 2026, ~12:40 PKT)
- All fixes confirmed present in the final fresh export (export-2026-11-30-final2.html): F7–F12 checks all PASS, F1–F6 re-checks all PASS, 34 tools, 3 SRI hashes, inline script passes node --check. Builder unit-checked the guards (EMI/BMR/paycheck) in Node.
- Empirical evidence kept: /tmp/pdflib-test/test.js + /tmp/enc_*.pdf fixtures (owner-only, user-password, plain) — re-run any time.

### LIVE BROWSER TEST — STILL BLOCKED, not run
- Same blocker as 29 Nov: no public preview URL for the artifact (share.shared=false) and the artifact must stay unshared — publishing would break Zain's no-launch-without-command rule. No headless Chromium/playwright in the VM. The 5 live checks from yesterday (3 SRI library loads, malicious file-name display, 101 MB rejection) PLUS today's F7 fix (encrypted PDF now rejected with a clear message in a real browser) remain UNVERIFIED in a real browser — re-run them the day the site gets a public test link. Verification rests on: byte-level SRI verification, source verification in fresh exports, node --check, builder unit tests, and the Node pdf-lib experiment above.

### Open / needs Zain's decision (unchanged from 29 Nov)
- D1. No CSP possible on the static artifact host; inline onclick + innerHTML mean a strict CSP needs a rewrite. Accept or approve a future CSP-friendly refactor.
- D2. pdf.js worker has no SRI (loaded internally by pdf.js). Self-hosting libraries would fix it — needs Zain's decision.
- D3. Google Fonts + CDN libraries remain third-party requests by design (disclosed in Privacy). Removing them entirely needs Zain's decision.
- D4. Contact email in plaintext on Privacy/Contact pages — deliberate, accepted.

### Re-check list for next run
- Re-verify F7–F12 in the live build + live browser test when a public test link exists (encrypted PDF rejection is the top live check).
- Check the next 3 new tools for the same patterns (isFinite guards, range-loop clamps, esc use, no new CDN without SRI).
- Still to audit: pdf.js PasswordException message quality on encrypted PDFs (fails loudly but message is generic); very large PDF page counts vs thumbnail rendering in delete-pages/extract-pages; sign-pdf placement edge cases.

## SRI hashes (verified 29 Nov 2026)
- pdf-lib 1.17.1: sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI
- pdf.js 3.11.174: sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e (bytes verified vs cdnjs published sha512)
- pptxgenjs 3.12.0: sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ

## 2026-12-04 (third run, 12:27 PKT) — 46-tool build (34 + 12 new)

### Audit scope (source: fresh artifact export, 1,333,273 bytes, 46 registry entries)
- Re-verified F1–F12 from 29/30 Nov: ALL STILL PRESENT — 100 MB cap in addFiles (f.size>104857600), CSV formula-injection sanitizer in BOTH builders (`if(/^[=+\-@|%]/.test(c))c="'"+c` in statement.csv + table.csv), all 3 SRI hashes, Privacy disclosure paragraph (Google Fonts + cdnjs/jsDelivr, localStorage tfh-lang only), 7× revokeObjectURL, esc() with &quot;/&#39;, loadPDF isEncrypted throw, isFinite guards in EMI/BMR/TDEE/paycheck, range loops clamped in delete-pages + extract-pages (Math.min(...,total)).
- Audited the 12 new tools since 30 Nov: car-loan, compress-image-20kb/50kb/200kb, credit-card-payoff, debt-payoff-snowball, final-grade, mortgage-affordability, retirement, salary-take-home-uk, simple-interest, student-loan-payoff.
- Checked all 40 innerHTML uses: every user-influenced value esc()'d (file names, debt names, tax code, table cells, search suggestions, card titles/descs, FAQ/how-to steps). No eval/document.write/insertAdjacentHTML/outerHTML, no window.open/target=_blank, no XHR. Only fetch is the signature dataURL fetch. Only localStorage key is 'tfh-lang'. No new CDN (same 3 libraries + pdf.js worker). node --check passes on the inline script.
- New shared features checked: search suggestions (Feature 4, esc'd titles), back-to-top + "/" shortcut (Feature 7), Copy-result button via TFH_RESULT_TEXT + navigator.clipboard with textarea fallback (safe). Share/Print buttons NOT shipped (hosting shell owns sharing; print call unavailable inside it) — already documented, no action. Recently-used/favourites/dark-mode NOT yet in this build (only mentions in translated prose).

### Verified SAFE (new)
- S18. All amortisation while-loops capped at 1200 months (credit-card, student-loan, car-loan sims, debt-payoff outer loop); debt-payoff inner while strictly decreases `left` each iteration, terminates.
- S19. Retirement project()/neededMonthly() are closed-form (Math.pow), no loops — huge horizons cannot hang, only display ∞ (see F17).
- S20. compress-image 20/50/200kb reuse the shared 14-attempt compressImageTo with fixed byte targets (20480/51200/204800); loadImg 16000px/100MP guard intact.
- S21. Sign-pdf: signature dataURL always from canvas.toDataURL (draw/type/upload-downscaled to max 800px wide); placements clamped inside the page; initials drawn via pdf-lib drawText, not HTML. 30 Nov open item on sign-pdf placement CLOSED.
- S22. cardHTML esc() on title/desc; search-suggestion titles esc()'d; tax code input esc()'d in salary-uk output; debt names esc()'d in payoff-order table.
- S23. Car-loan/mortgage/final-grade use the num() pattern (non-finite → 0/null) with bounds checks; term is a select (15/20/30); mortgage down% <100 enforced; final-grade pctOk 0–100.
- S24. Privacy page disclosure still accurate (F4): fonts/libraries + tfh-lang only. No new storage or tracking to disclose.
- S25. 30 Nov open item "large PDF page counts vs thumbnails" — CONFIRMED still present, see F18 (fix dispatched).

### Issues found — FIXES DISPATCHED 4 Dec 2026 (artifact.edit, verification pending builder handoff)
- F13 [LOW] Simple-interest: no isFinite guard — 1e400 inputs display "$∞". Fix: fail if any filled value is non-finite.
- F14 [LOW] Debt-payoff: bal/apr/min/extra can be Infinity ("$∞" in report, misleading "never clears"). Fix: isFinite checks per row + extra.
- F15 [LOW] Credit-card + student-loan: pay/extra Infinity passes `!(pay>0)` check → "$∞/mo" in table header/result line. Fix: isFinite checks on pay and extra (bal/apr already guarded).
- F16 [LOW] Mortgage: pmiRate parsed with `parseFloat(...)||0` does not catch Infinity. Fix: non-finite PMI rate treated as 0.
- F17 [LOW] Retirement: ages unbounded in JS (HTML max=110 not enforced) → million-year horizon overflows to "∞". Fix: fail if age/retAge/FIRE age > 120.
- F18 [LOW-MED] Delete-pages: thumbnails rendered for EVERY page, no cap — multi-hundred-page PDF renders hundreds of canvases into the DOM and can freeze the tab. Fix: cap at first 200 thumbnails + honest note; range box / blanks scan / run() still work for all pages.
- F19 [LOW] pdf.js tools (delete-pages load, sign-pdf load, redact-pdf load, pdf-to-jpg/pptx/extract-text runs) show generic "No password given" for encrypted PDFs. Fix: detect PasswordException in the shared run catch + the three load catches and show the same clear encrypted-PDF wording as the F7 loadPDF error.

### Fix verification (4 Dec 2026) — PENDING
- Builder handoff awaited; will verify in a fresh export (grep each fix + node --check) before closing these items.

### Open / needs Zain's decision (unchanged from 29/30 Nov)
- D1. No CSP possible on the static artifact host; inline onclick + innerHTML mean a strict CSP needs a rewrite.
- D2. pdf.js worker has no SRI (loaded internally by pdf.js). Self-hosting libraries would fix it.
- D3. Google Fonts + CDN libraries remain third-party requests by design (disclosed in Privacy).
- D4. Contact email in plaintext on Privacy/Contact pages — deliberate, accepted.

### LIVE BROWSER TEST — STILL BLOCKED, not run
- Same blocker as 29/30 Nov: no public preview URL for the artifact (share.shared=false) and the artifact must stay unshared. No headless Chromium/playwright in the VM. Live checks still unverified in a real browser: 3 SRI library loads, malicious file-name display, 101 MB rejection, encrypted-PDF rejection (F7 + F19 wording). Re-run them the day the site gets a public test link.

### Re-check list for next run
- Verify F13–F19 in the fresh export after the builder handoff.
- Check the next 3 new tools for the same patterns (isFinite guards, loop caps, esc use, no new CDN without SRI).
- Still to audit: multi-file merge with mixed types (extension filter + loadPDF throw — spot-check live when possible); redact-pdf drag-box edge cases on very tall pages.

### Fix verification (4 Dec 2026, ~12:44 PKT) — ALL PASS
- Fresh export after the builder handoff (export-2026-12-04-after-fix.html, 990,797 bytes): F13 guard present (simple-interest, fails on any non-finite filled value); F14 both guards present (debt-payoff row + extra, correct placement after the blank-row skip); F15 present in BOTH credit-card and student-loan runs; F16 present (`pmiRate=pmiIn==='' ? 0.5 : (isFinite(parseFloat(pmiIn)) ? parseFloat(pmiIn) : 0)`); F17 present (`age>120||retAge>120||fireAge>120` fail before the age checks); F18 present (`for i<=Math.min(200,pdf.numPages)` + the >200 note, range/blanks/run untouched); F19 present at 4 spots (shared run catch + delete-pages/sign-pdf/redact-pdf load catches) with the exact F7 wording; encrypted wording now appears 5× total (F7 + 4 new paths).
- Builder's mid-edit mishap confirmed corrected: SharedUtils.extractText loop is back to the uncapped original (it only reads text, no canvases) — verified by grep.
- Node logic tests of the shipped guard expressions all pass (Infinity triggers fail, normal values pass; 2000-page PDF → 200 thumbnails; PMI 1e400 → 0; age 200 blocked).
- Inline script passes node --check. F1–F12 spot re-check all still present (100 MB cap, CSV sanitizer ×2, 3 SRI hashes, 7× revokeObjectURL, isEncrypted). innerHTML count unchanged (42 = 42, earlier "40" was a line-count artifact). No titles/descriptions/SEO/translations/colours/layout changed.
- F13–F19 CLOSED. Live-browser verification of the fixes still blocked (no public preview URL) — same standing blocker.

## 2026-12-11 (fourth run, 12:27 PKT) — 67-tool build (46 + 21 new since 4 Dec)

### Audit scope (source: ts-spaces/toolforgehub/index.html, 2.63 MB, 67 registry entries)
- Re-verified F1–F19 spot checks: ALL PRESENT — 100 MB cap, CSV sanitizer ×2, now 4 SRI hashes (pdf-lib, pdf.js, pptxgenjs + NEW tesseract.js 5.1.1), 7× revokeObjectURL, esc() with quotes, isEncrypted throw, delete-pages 200-thumbnail cap, PasswordException ×4. No eval/document.write/insertAdjacentHTML/outerHTML/window.open/target=_blank/XHR. Only fetch is the signature dataURL. Only localStorage key 'tfh-lang'. No analytics/tracking.
- Audited 21 new tools (401k, income-tax, weeks-pregnant, rent-vs-buy, mortgage-refinance, pregnancy-due-date, ovulation, period, GPA, split-pdf-by-size, compress-pdf-50kb, remove-background, image-to-text OCR, sleep, work-hours, running-pace, sales-tax, ROI, profit-margin, investment, hourly-wage) + new shared features: Report-a-bug form (built today), copy toast, native share.
- New innerHTML (64 total): user-influenced values esc()'d (GPA course names/grades, OCR recognised text into textarea, dates, money). Rent-vs-buy stay capped 1–50 (loop safe). Remove-background scales to 1600px max before pixel loops (bounded ~2.56M px). Bug form: encodeURIComponent mailto, textContent thank-you/file name, honeypot + 1.5s timing check, attachment never uploaded — as Zain approved.
- Privacy page updated for OCR (Tesseract.js + language data disclosed as jsDelivr). NOTE: the library itself loads its worker/core/language sub-files internally without SRI (same class as D2 pdf.js worker); exact hosts not independently verified this run — verify live network hosts next run and correct the disclosure if any host differs.

### Issues found — FIXED this run (artifact.edit, source-verified + node --check OK, builder probe-tested investment guard live)
- F20 [MED-LOW] Image-to-text passed the file straight to Tesseract.recognize(), bypassing loadImg's 16,000px/100MP guard — a decompression-bomb image could exhaust OCR worker memory. FIX: await U.loadImg(f) before OCR engine download.
- F21 [LOW] Split-pdf-by-size: custom target unvalidated (1e400 → Infinity, near-zero targets) and unbounded page count with a trial build+save per page (tab freeze on thousand-page PDFs). FIX: custom MB finite 1–100, target finite >0, PDFs >1,000 pages refused with Extract Pages guidance.
- F22 [LOW] addFiles: multiple-file tools (merge, jpg-to-pdf, resize-instagram) had no file-count or total-size cap. FIX: max 50 files and 200 MB total, clear message; single-file behaviour unchanged.
- F23 [LOW] Overflow $∞: 401k ages/return unbounded, investment years unbounded, hourly-wage hours/overtime/multiplier unbounded. FIX: 401k age/retAge ≤120, return ≤100%; investment years ≤100; hourly hours/overtime ≤168, multiplier ≤10.
- F24 [LOW] Bug-report mailto unbounded length (email apps can silently truncate/fail) + optional email unvalidated. FIX: truncate fields (100/254/2000/1000/1000), validate non-empty email with new UI_EN bugEmailErr string (English fallback in other languages).

### Open / needs Zain's decision (unchanged D1–D4, plus)
- D1 No CSP on static host (inline handlers). D2 pdf.js worker no SRI. D3 Google Fonts + CDN libraries by design (disclosed). D4 contact email plaintext, accepted. Zain accepted D1–D4 as-is on 2 Dec.
- D5 (new, same class as D2): Tesseract worker/core/language sub-files load inside the library without SRI; self-hosting would fix D2+D5 together — needs Zain's decision, not done silently.
- Fixes are in the artifact source; they go live with the next standalone rebuild + 16:00 GitHub sync (Zain's Approve tap).

### Re-check list for next run
- Verify F20–F24 on the live site after sync (oversized-dimension image in OCR, >1,000-page split refusal, 51-file add, bug-form bad email).
- Verify actual OCR sub-resource hosts live; correct Privacy disclosure if needed.
- Check next new tools (5/day from 14 Dec, hardware tests coming: keyboard/mouse/webcam/mic — permission prompts + device data must never leave the device; audit each).

## 2026-12-18 (fifth run, 12:27 PKT) — 121-tool build (67 + 54 since 11 Dec: hardware, medical, AI World, category hubs, verify-report, share/print/copy)
- Scope: source index.html (16.87MB, updated 18 Dec). Greps: eval 0, insertAdjacentHTML/outerHTML/XHR/WebSocket/sendBeacon/cookie/geolocation/postMessage 0; fetch 1 (signature dataURL only); document.write 1 (printer test page, paper size from select, no user text); innerHTML 203 (spot-checked new surfaces); window.open 5 — share/report/popup paths sever opener before navigating (QA TFH-SEC-001 fix present), share intents encodeURIComponent + rel=noopener noreferrer; external hosts only Google Fonts, jsDelivr, cdnjs + share intents (wa.me/t.me/facebook/twitter) + schema/aboutads. 4 SRI hashes intact (pdf-lib, pdf.js, pptxgenjs, tesseract). F1–F24 spot re-checks present (100MB cap, 200MB total, CSV sanitizer x2, isEncrypted, revokeObjectURL x12, esc quotes).
- Verified SAFE (new): S26 webcam/mic getUserMedia audio/video only as labelled, tracks stopped on stop/switch/sudden-stop, device labels + deviceId esc()'d in camera picker, enumerateDevices counts only. S27 keyboard e.key/e.code via textContent msg + esc()'d hwAlert. S28 verify-report ?id/?c prefill via .value only; QR carries report ID + checksum only, no personal/health data; lang URL param allowlisted. S29 AI/medical text stays local (no fetch/XHR/beacon anywhere); medical name/date not stored.
- F25 [LOW] Privacy disclosure gap: policy listed only tfh-lang + tfh-theme, code also stores tfh-favs, tfh-use (recent tools + count + last-used), tfh-kb-mobile-notice; no camera/mic/health on-device sentence. FIXED in source 18 Dec via artifact.edit, source-verified (all 5 keys + sentence present). Goes live with next standalone rebuild + 16:00 sync (Zain Approve tap). Builder screenshot audit failed to load page (infra, baseline also failed) — source verification only, labelled honestly.
- Open: D1–D5 unchanged, Zain accepted D1–D4 2 Dec; D5 tesseract sub-files no SRI, self-hosting decision still Zain's. Live-browser checks still owed on real phone after sync.
- Next: verify F25 live after 16:00 sync; audit next new families (forensics/crypto/network) when built — secret-input red warnings, no sender-IP/AI-% claims; re-check any new CDN for SRI.
