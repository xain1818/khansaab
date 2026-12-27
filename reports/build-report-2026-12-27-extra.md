# Extra hardware/medical run — Sun 27 Dec 2026 07:30 PKT
Cleanup/reputation first, NO TOKEN GUARD. VERIFIED / STAGED / BLOCKED / HYPOTHESIS.
Exact counts: new tools 0, shared-cap usage 0/2–3, source edits 5 classes
(14 exact replacements + board width), icons 0, translations 0 new strings
(no new copy), articles 0. NOT pushed: Hacker 15:00 CLEAR exact release +
Zain Approve before any push, as always.

## Decision: 0 new tools — all-rules checklist FAIL, justified
No keyword assigned to this run with a recorded all-rules pass (no fresh
dated real volume + exact-match + winnability ≥70 + live SERP weakness
record; GSC/Cloudflare/Bing per-keyword signal still "no signal yet" for
hardware/medical candidates). Weak/missing evidence = park, cleanup first.
E variants untouched (Zain-approved exact batches only; Batch 1 evidence
Mon 28 Dec). C/D monitor only. Portfolio A18 B57 C47 D19 E42 unchanged.

## Audit (emulator, not real device)
- Medical+health 43/43 at 360px: 0 overflow, 0 page errors, see-a-doctor +
  does-not-diagnose on 43/43, friendly empty-run error on all that need
  input. 27/30 medical tools showed ✓/⚠ sign+word chips (Low/High red,
  Normal green) with Copy/Share/Print/Download report; CBC, hemoglobin and
  eGFR needed the sex select set first (harness gap, then verified:
  CBC 8× ✓ Normal, hemoglobin ✓ Normal, eGFR 2× ✓ Normal). Health
  calculators show Copy/Share/Print + Download report link (calc PDF).
- Hardware 35/35 × phone360 + laptop = 70/70: 0 overflow, 0 page errors.
- MR-07 keyboard: VERIFIED emulator (101/101 + 98/98 labelled, grey/green
  ✓/red ✗ sign+words, violet last-pressed, tap-mark → real key clears,
  reset) with 2 defects fixed below. MR-08 BMR/TDEE units: core VERIFIED
  (metric = imperial 1,780/1,854 BMR, 2,759 TDEE; weight switch never
  rescales) with 3 defects fixed below. MR-05/06 already fixed live Sat.

## STAGED in source (backup first, rollback = pre-hashes in extra-2026-12-27/)
Staged source sha256 a8cca8d608f94d9c6e902980b6b9f2bdccbe7335e36fbeea0e06eba96d4e6163
(pre: c9e78902… = Sat cleanup live release); build.mjs 2f9b9d6d…,
verify.mjs c8694cc1… (honest date bound 2026-12-27). Apply script:
extra-2026-12-27/apply-extra.py (+ board width 920→1180).
1. **Decimal-comma class (BMR/TDEE + running pace):** type="number" stripped
   the comma before the parser saw it — 80,5 kg became 805 kg (BMR 9,030),
   10,5 km became 105 km. Inputs now text + inputmode decimal/numeric
   (same pattern as newer health tools); 80,5 → BMR 1,785, TDEE 2,767,
   10,5 km in 50:00 → 4:46/km.
2. **BMR/TDEE plausibility:** weight 10–1000 kg, height 50–300 cm (was
   merely >0: 10,000 kg → BMR 100,980, 5 cm accepted); body-fat boundary
   now 1–70 inclusive, matching its own error message (0.5 was accepted,
   70 was rejected).
3. **Height unit switch converts the same person:** 180 cm → 5 ft 10.9 in
   → back to 180.1 cm (was blank ft/in, then stale default 180 silently
   recalculated a different person).
4. **check-keyboard-keys board at 360px:** true 7 QWERTY rows in a swipe
   container, min key 43.4px (was reflowed to 22 rows, 34.3px keys, Enter
   alone on a row). No page overflow. Updated date honest 2026-12-27.
5. **keyboard-tester Clear history** now also clears last key + meta line
   (was stale "a" left visible). Updated date honest 2026-12-27.

## VERIFIED (staged build, not live)
- `node build.mjs` exit 0 twice: 183 tools, 225 pages, 24 language files
  parity deep-equal, core 670,615 raw.
- `node verify.mjs` ALL CHECKS PASSED twice: 183/183 (182 visible + 1
  hidden), sitemap 225, ledger 132 PDF + 48 real + 3 txt + 0 guide-only.
- Fix journey 17/18 PASS; the 1 fail is adjudicated rounding (ft/in
  round-trip BMR 1,781 vs 1,780 from 10.9 in), not a defect.
- Audit data: extra-2026-12-27/medical-journey.json, hardware-journey.json;
  scripts in ~/workspace/testing/device-emulator/journey-*-2026-12-27.mjs.

## BLOCKED / unverified (labelled, not claimed)
- Real-phone/Safari/WhatsApp in-app, physical/Bluetooth keyboard, audible
  speaker, real mic/webcam permission: unverified. Emulator is not proof.
- Live site unchanged by this run: staged batch needs Hacker 15:00 CLEAR
  exact (a8cca8d6…) + Zain Approve + sync + live smoke. Building 11:10
  run: build on this staged source, do not revert.
- Queued next (not done, no duplicate): icons 58 left, language Batch 1,
  shell-bloat fix, E42 Batch 1 evidence Mon 28 Dec, QA delta handover
  before Sun 27 Dec 22:12 PKT expiry (Zain).
