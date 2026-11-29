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

## SRI hashes (verified 29 Nov 2026)
- pdf-lib 1.17.1: sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI
- pdf.js 3.11.174: sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e (bytes verified vs cdnjs published sha512)
- pptxgenjs 3.12.0: sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ
