# Extra hardware/medical run — Wed 30 Dec 2026 07:30 PKT

Verdict: cleanup staged, 0 new tools. Shared daily cap usage: 0 of 2–3.
No keyword tight-checklist sign-off existed for a new hardware/medical
tool today, so the data gate kept builds at zero and cleanup went first.
E42 merge-5 still awaits Zain's yes/no — nothing merged.

## Staged (NOT live — Hacker 15:00 CLEAR exact + Zain Approve first)
Staged source sha256 1ede27c334d27d31f093cc399d53b4709103113f049a1d2c73a7f073bbbc528f
on pushed base 462d65b7 (Tue batch; live pregnancy page spot-checked
Wed morning, disclaimer present).
Backup: extra-2026-12-30/index.html.bak-pre-extra (+ verify.mjs backup).

Timed hardware tests recorded false scores when the tab was hidden
mid-test (phone notification, app switch, screen lock):

1. FPS test: frame times were pushed unfiltered, so a 5-second hidden
   gap counted as one 5000 ms frame — average FPS and slowest-1%
   crashed and the verdict band dropped, with no warning. Now gaps
   over 250 ms are excluded (same guard the refresh-rate test already
   had), the test clock extends by the paused time so the chosen
   length is visible time, a plain warning shows (message + toast),
   and the summary notes the excluded pause.
2. Clicks-per-second + mouse-click CPS: wall-clock timer finished
   unseen while hidden, recording clicks/duration as a real score.
   Now hiding the tab mid-test cancels plainly — no score recorded,
   pad + toast say why and to keep the tab in front.

FPS canvas null-context guard added too (test died silently if getContext returned null; found by jsdom journey).
New warning strings English-first with English fallback in other
languages; retranslation backlog noted. Verify guards added for both.

## Audits (no change needed)
- Medical/health junk fuzz (jsdom): 43 tools × 6 probes (abc, -5,
  999999999, 1e5, 12abc, 0) = 258 runs, every one plain-rejected,
  no NaN/Infinity, no silent acceptance. Sleep calculator has time
  inputs only (no numeric text inputs to fuzz).
- Medical disclaimer / see-a-doctor line present on all 41
  medical+health built pages checked.
- BP swapped systolic/diastolic guard present in all 5 BP tools.
- Hardware alert helper (tfhHwAlert) already toasts by default;
  mic/webcam/speaker variants use it — no toast gap.
- All numeric text inputs in scope carry inputmode; type=number in
  scope remains 0. Remaining 47 type=number site-wide are outside
  scope (Building queue).

## Verified
- Rebuild + verify: ALL CHECKS PASSED, 183/183 tool pages, sitemap
  225, download ledger 132 PDF + 48 real + 3 txt + 0 guide-only.
- Journey (jsdom emulator only): 12/12 — FPS 5s hidden gap excluded
  (average + slowest-1% stay 60, warning + summary note), CPS x2
  cancel on hide with no score recorded.

## Unverified / next
- Real-phone / WhatsApp / Safari / hardware: unverified, owed after push.
- Nothing pushed. Hacker 15:00 must CLEAR exact staged release, then
  Zain Approve (card verified pending, WhatsApp + main chat), then
  16:00 sync + live smoke + IndexNow.
- Queued next: remaining 47 type=number (Building), E42 Zain yes/no,
  language Batch 1, Insights 1–3 gate, GEO email-header FAQ (Building).
