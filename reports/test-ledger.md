# ToolForgeHub — Website Tester Agent running issue ledger

Kept by Website Tester Agent. Each day: re-test previous fixes, test new areas, do not repeat the same report.

## 2026-11-30 (second tester run, 14:57 PKT) — 34-tool build + category filter + standalone rebuild
- Suite: 80 checks, 77 pass, 3 fail (all real, hand-verified). Export 628,433 bytes. First run showed 10 fails; 7 were tester-script bugs (stale literals/regexes), fixed and re-run.
- Re-verified FIXED (T1–T3, still present, no regression): Privacy localStorage disclosure, addFiles() accept-list validation, image dimension guard 16,000px/100MP.
- Re-verified FIXED (Security F1–F6, still present): 100MB cap, CSV sanitiser ×2, 3 SRI hashes, Privacy CDN disclosure, 7× revokeObjectURL, esc() quotes. esc() live unit test: malicious file name fully neutralised.
- Verified good: registry 34/34 1:1, category checkboxes 12/4/5/2/11 = 34 matching registry, BMR maths executed (Mifflin 1780 / Harris 1854 for 80kg/180cm/30y man), TDEE factors 1.2/1.375/1.55/1.725/1.9, paycheck 2026+2027 brackets + 50 states + DC with input guards, standalone site 34 pages + sitemap 40 URLs + all metas 100–160 + canonicals, live site https://xain1818.github.io/khansaab/ loads (text fetch 15:04 PKT).
- Live-browser interactive test DELEGATED (task browser-task:8633b214-c47e-5fe5-992e-689873fcd978): grid count, search, checkboxes, BMR example, language switcher, console errors. Handoff pending — Building Agent brief waits for it.
- 7 tester-script bugs fixed in test-run-2026-11-30.js (L1 terms/disclaimer, X5 AdSense opt-out hosts, H2 new no-results text, N2 Harris female 1438.58, N3 ACT extraction, N4 state count, SA5 meta regex with id attr).

### OPEN
- **LIVE-STALE [HIGH] Live site shows 31 tools, not 34 — new tools not yet visible to visitors.** Live-browser check 30 Nov 15:06 PKT: 31 cards, Calculators 2, pill buttons (no checkboxes), search "bmr" no results, bmr-calculator/ = GitHub Pages 404, #/bmr-calculator falls back to homepage. Cause: live deployment is the 29 Nov 31-tool version; 34-tool standalone rebuild finished 14:01 PKT, GitHub push scheduled 16:00 PKT (needs Zain's approval tap). NOT a code bug. Action: push at 16:00, then Tester re-runs live checks (34 cards, checkboxes, BMR page, search "bmr") on the new deployment. Also re-check: Spanish section headings staying in English on the old live site.

### FIXED (verified by Tester on fresh export 30 Nov ~15:28 PKT, 627,125 bytes — full suite 80/80, 0 fail)
- **T4-REWORK [MEDIUM] Translated homepage metas — FIXED, VERIFIED.** All 18 reworked metas now 120–155 chars (es 138, de 128, fr 139, pt 136, it 151, nl 127, ur 133, hi 133, bn 140, ru 140, id 135, tr 143, vi 132, pl 144, fa 143, ta 145, te 132, mr 151); untouched ar 139, th 151, gu 150, zh 56, ja 74, ko 77; English unchanged. Builder handoff contradiction noted: its attested_over_findings field claimed metas "not applied", but fresh-export verification proves they were applied — field described pre-fix state; no live problem.
- **T7 [LOW] "Built to grow" stale newest tools — FIXED, VERIFIED.** Sentence now "The newest tools were added exactly that way." (no named tools, can't go stale again). Stale sentence in 0/40 standalone pages, new sentence in 40/40; artifact stale 0, new present.
- **T4 (first pass) [MEDIUM] Over-long metas fixed, but overshot — superseded by T4-REWORK above.**
- **T5 [LOW] Standalone homepage static tool links — FIXED, VERIFIED.** 34 `<a class="card" href="slug/">` links in index.html, grouped PDF 12 / Image 4 / Calculators 5 / Text 2 / Converters 11. Generator updated (homePrefill/homeGridStatic in build.mjs) so the fix survives rebuilds.
- **T6 [LOW] About copy stale — FIXED, VERIFIED.** "now has 34 tools, still growing one independent tool module at a time" in artifact + standalone index.html + about/index.html; 0 occurrences of "tools 12–21" remain.

### FIXED (verified by Tester on fresh export 30 Nov ~15:19 PKT, 625,011 bytes — suite 79/80, only I5 low-side failing)
- **T4 (first pass) [MEDIUM] Over-long metas fixed, but overshot — see T4-REWORK above.** No home meta over 155 (max th 151); es meta now first sentence only.
- **T5 [LOW] Standalone homepage static tool links — FIXED, VERIFIED.** 34 `<a class="card" href="slug/">` links in index.html (grep occurrence count 34), grouped PDF 12 / Image 4 / Calculators 5 / Text 2 / Converters 11. Generator updated (homePrefill/homeGridStatic in build.mjs) so the fix survives rebuilds.
- **T6 [LOW] About copy stale — FIXED, VERIFIED.** "now has 34 tools, still growing one independent tool module at a time" in artifact + standalone index.html + about/index.html; 0 occurrences of "tools 12–21" remain.

### FIXED (re-tested by Tester in fresh export, 29 Nov ~15:17 PKT, 497,354 bytes — full suite 59/59)

### FIXED (re-tested by Tester in fresh export, 29 Nov ~15:17 PKT, 497,354 bytes — full suite 59/59)
- **T1 [LOW] Privacy page omits localStorage 'tfh-lang' disclosure — FIXED, VERIFIED.** Privacy page now has an "On-device settings" paragraph disclosing localStorage key 'tfh-lang'.
- **T2 [LOW] No file-type validation at drop time — FIXED, VERIFIED.** addFiles() now checks each file's extension against cur.accept after the unchanged 100 MB size check; mismatch skipped with status-line message using the tool's hint. Guarded by `if(cur&&cur.accept)`, so no-file tools skip the check. Uppercase extensions lowercased; files with no extension rejected for accept-list tools.
- **T3 [LOW] No image-dimension guard — FIXED, VERIFIED.** SharedUtils.loadImg() now rejects images >16,000 px per side or >100,000,000 px total before canvas work, with a clear message surfaced via the run-button shell catch; object URL revoked in both load and error paths.
- F1–F6 (Security Agent, 29 Nov 12:27, verified in export 13:10, re-verified by Tester 14:57 and again post-fix): see security-ledger.md. No regressions, registry still 31/31, no slug/title/meta changes.

### KNOWN OPEN (carried, owned elsewhere — not re-reported as new)
- Security D1–D4 (Zain decisions): no CSP; pdf.js worker no SRI; Google Fonts/CDNs by design; contact email plaintext.
- Multilingual phase 2: how-to/FAQ + translated SEO for tools 11–31 in 16 newest languages (disclosed on-page by phase-2 notice).
- Hash routing: Google sees one URL, not 31 pages (SEO launch work).
- Live-browser verification blocked until a public test link exists (Zain-only decision): SRI loads ×3, malicious file-name display, 101 MB rejection still unverified live. Security Agent test files kept at `~/workspace/goals/security-agent-daily-security-work/hidden_files/test-files/`. NOTE 29 Nov ~14:19 PKT: Zain approved a FREE Cloudflare Pages deploy from private repo xain1818/khansaab for a live prototype link; deploy was stuck at Cloudflare sign-in/security check, no live link yet.
