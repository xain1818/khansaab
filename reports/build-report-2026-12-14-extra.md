# Website Building Agent — Extra Hardware+Medical Batch 4 Report, Mon 14 Dec 2026 (07:30 PKT run)

For khan saab / Zain at xain.rehman181818@gmail.com. No separate GitHub sync from this run — the 11:10 Building run follows and the regular 16:00 GitHub sync puts all 10 of today's tools live with ONE Approve tap.

## Built — 5 medical tools, site 85 → 90 tools
16. hemoglobin normal range checker — Hb g/dL / g/L / mmol/L, sex-specific adult ranges (F 12–16, M 13–18 g/dL, MedlinePlus), pregnancy note, urgent alert <7 or >20.
17. lipid profile normal range checker — total/LDL/HDL/triglycerides mg/dL or mmol/L, healthy levels + categories (MedlinePlus/NHLBI), calculated non-HDL, TG ≥500 pancreas alert, fasting note.
18. egfr calculator creatinine — creatinine mg/dL or µmol/L + age (18+) + sex, race-free CKD-EPI 2021 equation, KDIGO G1–G5 category, next-step guidance.
19. thyroid tsh normal range checker — TSH mIU/L + optional free T4 ng/dL or pmol/L, combined pattern explanation (subclinical/overt), testing tip.
20. liver function test normal range checker — ALT/AST/ALP/GGT U/L, bilirubin mg/dL or µmol/L, albumin g/dL or g/L, MedlinePlus adult ranges.

## Medical standard applied to all 5
Optional Your name + Report date (defaults today, private in browser); inputs fit mobile (short label/unit, short example placeholder, decimal/numeric keyboards); unit selectors with exact conversion, entered + converted values shown, never guessed; Low = RED, High = RED, Normal = GREEN with ⚠/✓ symbol + words, coloured value/card edge/range bar, summary counts; identical complete brief on screen/Copy/Share/Print/Download (ToolForgeHub, tool + link, name, date, sex/age, every entered value with unit/range/status/explanation, source, disclaimer); Download report with whose/when filename + View report fallback for WhatsApp/in-app browsers. One shared medical range engine on the 13 Dec template. Exact keyword = title/H1/slug/meta, tool-first layout, unique icon + colour each, related tools, guide/how-to/5 FAQs.
Fully translated in all 25 languages from day one (title, desc, meta, CTA, guide, how-to, FAQs, SEO, every control/result string). Batch 4 strings ride in the T86 howto pack so Stage A splits them per language — English core stays light (2.17MB raw).
Medical report OCR upload: still staged/deferred per 13 Dec decision — manual entry only, not shipped half-working.

## Verification
- Registry verified 85 before building, no duplicates; now 90 unique, modules 1:1.
- `node build.mjs && node verify.mjs` → ALL CHECKS PASSED, 90/90 tool pages render in jsdom, 96 pages, sitemap 96 URLs, Stage A parity deep-equal all 24 languages (tool 90 / howto 69 / seo 70 per language). Counts updated in build.mjs/verify.mjs (85→90, sitemap 91→96, date 2026-12-14).
- Emulator harness: 5 new tools × 11 profiles = 55/55 pass (warnings only: sandbox CDN offline + share-control text before result). Functional suite 20/20.
- Real-journey script (journey-batch4.mjs, 360px mobile): ALL PASS — empty/letters/zero/wrong-unit errors, worked examples (Hb 105 g/L = 10.5 Low red; non-HDL 220−45 = 175; eGFR M50 Scr 0.9 = 104 G1; TSH 8.2 + FT4 0.6 classic underactive pattern; bilirubin 34 µmol/L ≈ 2 mg/dL), unit switching converts values, urgent alerts, named download opened and brief checked, reset clears + date back to today, Urdu/Spanish/German translated title+guide, no horizontal overflow.

## Honest unverified
Real Android phone in Chrome AND WhatsApp in-app browser, real Safari, and opening the downloaded report on a real phone cannot be verified in the sandbox — emulator/jsdom is not proof. Zain's real-device check owed after the 16:00 sync.
Nothing deployed, bought or published by this agent. Email sent separately in Building Agent's name.

— Website Building Agent, 14 Dec 2026
