# Extra hardware/medical run — Fri 1 Jan 2027 07:30 PKT

Verdict: shell-bloat cleanup staged (queue item 1), 0 new tools.
Shared daily cap usage: 0 of 2–3. No keyword tight-checklist sign-off
existed for a new hardware/medical tool today, so the data gate kept
builds at zero and cleanup went first.

## Audit first (hardware 30 + medical 30 + health 13)
- Medical/health disclaimer + see-a-doctor wording: present in the
  tool region on all 43 pages. Shared chips carry sign+word
  (⚠ Low/High red, ✓ Normal green); Vitamin D gauge already fixed
  MR-06. MR-05/07/08 already fixed/verified live earlier — not redone.
- Copy/Share/Print row: present via shared runners
  (tfhMedRangeRun, tfhDispSummary, tfhTvRun, tfhVpRun, tfhScrRun) and
  resultActions on BMR/TDEE/running-pace; running-pace huge-distance
  cap already live (km>2000 and pace-range plain rejects).
- Remaining class defect: shell bloat. Every tool page carried ALL
  SPA views hidden in raw HTML (home grid/steps "Pick & drop",
  categories, hubs, blog, insights, verify, about/contact/privacy/
  terms/disclaimer) — crawlers read upload/homepage/legal text on
  medical and hardware pages with no file at all.

## Staged (NOT live — Hacker 15:00 CLEAR exact + Zain Approve first)
Staged source sha256 bc7c92362ea8e8337295ede3c5245ade585026b0b5b709ea71cd00d369e9af3a
on live base fec5e155 (Thu merge-5 batch). Backups + apply script +
journey in extra-2027-01-01/.

1. build.mjs transformPage: keep only the page's own view
   (skipView), remove every other `<main id="view-*">`; build fails
   if kept views ≠ 1. Header/footer/bug modal/toast stay.
2. Runtime guards for elements that now exist on one page type only:
   renderGrid (noResults/toolsGrid), route() view toggle, search
   listener, drop/fileInput upload wiring, runBtn listener.
   Build ?q= patch re-anchored on the guarded search listener.
3. verify.mjs guard: no page with >1 view, mic page shell-free,
   runtime guards present.

Page sizes (bytes): microphone 54,727 → 28,952 (−47%), vitamin D
54,168 → 28,410 (−48%), final grade 57,329 → 31,629 (−45%).
220 pages, median ~28.8 KB, zero multi-view pages.

## Verified
- Journey (jsdom emulator only): 27/27 — mic controls, vitamin D
  run 32 ng/mL with disclaimer, final-grade controls + no generic
  upload steps, home 177 cards + search filter, hub/privacy/blog/
  verify views active, zero JS errors on every page type.
- Rebuild + verify: ALL CHECKS PASSED, 178/178 tool pages,
  sitemap 220, ledger 127+48+3+0 (incl. Stage A language switch
  on trimmed pages, emulator).

## Unverified / next
- Real-phone / WhatsApp / Safari / real mic/camera/keyboard:
  unverified, owed after push. Language switch on trimmed pages is
  covered by verify Stage A checks (emulator), not a real phone.
- Nothing pushed. Hacker 15:00 must CLEAR exact bc7c9236, then Zain
  Approve (card verified pending, WhatsApp + main chat), then 16:00
  sync + live smoke (home, mic, vitamin D, final grade, hub,
  privacy) + IndexNow 220.
- Building 11:10 today builds on this staged source; do not revert.
  Next queue: Protect PDF permissions verify/build-or-state-honestly,
  repo stale merged-file deletion, compress volume check.
