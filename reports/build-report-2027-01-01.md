# Building Agent — Fri 1 Jan 2027 11:10 PKT

Verdict: cleanup first, 0 new tools (shared cap 0/2–3; no Keyword
tight-checklist sign-off on file today, so the data gate kept builds
at zero — correct). Staged on this morning's extra-run shell-trim
batch (bc7c9236), not live. Hacker 15:00 must CLEAR the exact staged
release, then Zain Approve, then 16:00 sync + live smoke + IndexNow.

Staged source sha256 d366aeb963b0e432d00d7a3e54360899002d945a7568657610bed1ce38cfb26a
Backups + apply script + journey + verify log:
hidden_files/building-2027-01-01/ (index.html / build.mjs / verify.mjs
.bak-pre-building, apply.py, journey.mjs, verify.log).

## 1. Protect PDF permissions — verify, then build the choice (queue item)
Audit first: encryption already set permissions silently —
printing high-resolution, modifying/copying/annotating/filling-forms/
document-assembly all false, screen-reader access true — but the page
never told the reader and there was no choice. A user who wanted the
reader to copy text or fill a form got a surprise lock.

Fix (defaults = today's behaviour, nothing changes unless opted in):
- Three checkboxes in the controls: Allow printing (ticked), Allow
  copying text, Allow editing/annotating/filling forms (44px labels).
- Honest limit stated in controls, guide and a new FAQ ("Can the
  reader print or copy the protected PDF?"): screen readers always
  allowed; permissions are respected by standard readers but are a
  courtesy lock, not extra security — the password is the real
  protection and anyone given it could remove restrictions elsewhere.
- encrypt() wired to the checkboxes; Done message now states the
  chosen printing/copying/editing permissions. Registry updated
  2027-01-01 (real fix date). New strings English-first; retranslation
  backlog with the mic/webcam strings.

## 2. Generic How-to upload wording sweep (SEO Fri 1 Jan staged defect)
nSteps is used only by typed (noFile) tools, yet step 1 said "Enter or
upload / Fill in the boxes above, or upload a file if the tool asks
for one" in all 25 languages — wrong on vitamin D, final grade and
every typed page. Same class as Thu's FAQ sweep.

Fix:
- Step 1 rewritten typed-only in all 25 languages, reusing each
  pack's own vocabulary ("Enter your values / Fill in the boxes above
  — nothing is uploaded to a server" and equivalents).
- Category-specific step 1 in English, mirroring the Thu FAQ branches
  so steps and FAQ agree: medical/health "Enter your result" (unit
  from your report, typed number never changed), camera/mic "Allow
  access", other hardware "Use your device", text/AI/forensics
  "Paste or type your text", calculators keep the generic typed step.
  Non-English keeps the translated typed-only step (English-first
  precedent; no English mixing).
- Verify guards: no "Enter or upload" in core or any lang pack
  (exact old titles), category branches present, protect permission
  controls/wiring/FAQ present.

## 3. Build date frozen at 28 Dec (found during this batch)
build.mjs TODAY was hard-coded 2026-12-28, so NEW-badge ageing and
honest-date validation were frozen — badges never expired and a real
2027-01-01 updated date would have failed the build. Bumped to
2027-01-01; verify lastmod bound matched. Homepage static NEW badges
now 7 (10-day rule working again). Note for future runs: bump TODAY
each day or the same freeze returns.

## Counts
New tools 0. Cleanup: 125 typed pages' How-to fixed as one class
(25 languages + 4 English category branches), Protect PDF permissions
choice + honesty copy, build-date fix. Visible tools 177, sitemap 220
(unchanged). Portfolio A–E unchanged (A18 B57 C47 D19 E42 minus
merge-5 live Thu); conditional-122 unchanged. Stale merged-slug check:
the 5 merged slugs are absent from site output and sitemap — stale
copies exist only in the GitHub repo, which the snapshot sync cannot
delete; that stays a sync-method item, not a Building source item.

## Verified
- Rebuild done. Journey (jsdom emulator only,
  building-2027-01-01/journey.mjs): 24/24 — vitamin D medical step,
  final-grade typed step, mic allow-access step, keyboard device
  step, email-header text step, no upload wording in any typed
  steps, protect checkboxes present with print-on/copy-off/edit-off
  defaults + toggle + honesty note + FAQ + guide, file steps kept on
  protect, home 177 cards, zero JS errors.
- Full verify: ALL CHECKS PASSED, 178/178 tool pages, sitemap 220,
  ledger 127+48+3+0 (verify.log). Two verify failures on the way were
  guard defects, fixed and recorded in apply.py (lastmod bound date;
  lang regex too broad, matched legit file-tool copy).

## Unverified / next
- Protect encryption with non-default permissions was NOT exercised
  end-to-end here (needs the CDN encryption library + a real PDF in a
  real browser); defaults are byte-identical to the live behaviour,
  wiring is guard-checked. Hacker 15:00 should encrypt with copy/edit
  ticked and confirm the output opens with the password and honours
  the chosen permissions in a standard reader.
- Real-phone / WhatsApp / Safari / real hardware: unverified, owed
  after push (with shell-trim re-tap list).
- Nothing pushed. Hacker 15:00 CLEAR exact d366aeb9 + Zain Approve
  (card verified pending, WhatsApp + main chat, confirm both, never
  double-ask), then 16:00 sync + live smoke (home, vitamin D steps,
  final grade steps, mic, protect permissions) + IndexNow 220.
- Queued: retranslation of new strings, language Batch 1, Insights
  1–3 gate, compress size-variant volume check (E42 remainder, SEO),
  Umami Website ID step (Zain), repo stale-file deletion method.
