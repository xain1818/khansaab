# Extra hardware/medical — Sat 2 Jan 2027 07:30 PKT — STAGED fc3bcb25 (not live)

Verdict: cleanup first, 0 new tools (shared cap 0/2–3; no Keyword
tight-checklist sign-off on file today, so the data gate kept builds at
zero — correct). Staged on Fri PM batch efd7f581 (search-suggestion fix +
Tester/Security lows, still not live). Hacker today 15:00 must CLEAR the
exact staged release, then Zain Approve, then sync + live smoke +
IndexNow 220. Building 11:10 builds on fc3bcb25, do not revert.

Staged source sha256 fc3bcb253f1aeb8c394207125e391eb5ffd98d2c9791f9ad30815fad546fbb4f
Backups + apply script + journey + logs: hidden_files/extra-2027-01-02/

## Audit first (hardware 30 visible + medical/health 43 visible)
- Medical caps: shared tfhMedRangeRun enforces per-field cap/minStd;
  vitamin D cap 500 ng/mL + toxicity warning >150 already correct.
- Hardware state communication: tfhHwAlert already role=alert/status +
  toast; devicechange/track-ended handled on mic/webcam/speaker/headphone.
- Defect class found — screen-reader silence: `#status` carries every
  U.fail error and every Done/ready message but had no role/aria-live,
  and medical/health result containers (div[id$="Out"], 43 tools) had no
  live region (129 Out divs site-wide, 0 with aria-live). A screen-reader
  visitor pressed Calculate and heard nothing — no error, no
  Low/Normal/High brief. Every-device rule includes assistive tech.

## Fix staged (shared, no per-tool churn)
1. Shell `#status` is now role="status" aria-live="polite" on every
   tool page (errors + Done/ready announce).
2. openToolNow sets aria-live="polite" on div[id$="Out"] for
   medical-tests + health-fitness only (43 tools, incl. the 7 shared
   tfhMedRangeRun tools whose Out id is prefix-built). Hardware Out
   areas deliberately stay non-live: continuous meters (mic level,
   CPS/FPS timers) would flood a screen reader; tfhHwAlert already
   announces hardware states.
3. build.mjs TODAY bumped 2027-01-01 -> 2027-01-02 (daily rule from
   Fri freeze lesson) + verify lastmod bound matched.
4. Verify guard added for the announcement class. One verify failure on
   the way was a guard defect, fixed and recorded in apply-extra.py:
   NEW-badge count guard required >0, but cleanup-first means no new
   tool for 10+ days is correct and every badge legitimately expired
   on 2 Jan (count 0). Lower bound now >=0; isNewTool unit checks prove
   ageing and the <100 bound still catches manual-flag regression.

## Counts
New tools 0. Visible 177, sitemap 220, ledger 127+48+3+0 (unchanged).
Portfolio A–E unchanged; conditional-122 unchanged. No new strings, so
no retranslation backlog added.

## Verified
- Build exit 0. Journey jsdom 19/19 (emulator only): vitamin D status +
  Out live, real run brief (15 ng/mL Deficiency/Low) written into live
  region, ready text in status, junk "abc" error in status + Out
  cleared, eGFR shared-runner Out live, BMR health Out live, mic +
  keyboard status live but Out NOT live, zero JS errors, PM coral FAQ
  kept, home 177 cards, sitemap 220. Two journey failures on the way
  were harness defects (lazy module loader missing; ready-text wording),
  fixed in journey.mjs — no site change, no guard weakened.
- Full verify: ALL CHECKS PASSED, 178/178 tool pages, sitemap 220,
  ledger 127+48+3+0, NEW badges 0 (legit expiry, guard fixed above).

## Unverified / next
- Real screen reader (NVDA/VoiceOver/TalkBack), real phone / WhatsApp /
  Safari / real hardware: unverified, owed after push. Live-region
  behaviour varies by screen reader; jsdom proves attributes + DOM
  writes only, never announcement.
- Nothing pushed. Hacker 15:00 CLEAR exact fc3bcb25 + Zain Approve
  (card verified pending, WhatsApp + main chat, confirm both, never
  double-ask), then sync + live smoke (home search suggestion, vitamin
  D run + junk error, mic, 5 info pages) + IndexNow 220.
- Queued unchanged: Building 11:10 on fc3bcb25, retranslation backlog,
  compress size-variant volume check (SEO), Umami staging, stale
  merged-file deletion method, Insights 1–3 gate.
