# Download-format ledger — every tool (permanent)

Created Mon 21 Dec 2026 after Zain caught live Refresh Rate Test
downloading `.txt` instead of branded PDF, and ordered: check ALL
tools, never miss anyone in future.

## Rule (Zain, standing)

- Result/report downloads: **branded PDF** in English/Latin languages.
- File-output tools keep their **real converted file** (PDF/JPG/PNG/
  WebP/ZIP/DOCX/XLSX/PPTX/CSV as the tool promises).
- `.txt` only where **text is the actual requested output**, or as the
  honest complete-brief fallback in non-Latin languages until script
  fonts are proven, or if the PDF library/font fails to load.
- Every new/changed tool's download format is checked against this
  ledger **before Hacker/push**. `standalone-site/verify.mjs` has a
  download-format guard: an unclassified category or a result tool
  with no PDF path fails verify, so a future tool cannot ship with
  the wrong format unnoticed.
- Update this ledger in the same change that adds/changes a tool.

## Counts (21 Dec 2026, 163 tools)

- 112 branded PDF reports
- 45 real converted files
- 3 .txt-as-output (extract-text-scanned-pdf, remove-duplicate-lines, image-to-text)
- 3 guide-only, no download promised (word-to-pdf, protect-pdf, heic-to-jpg)
- **42 tools FIXED 21 Dec** (were .txt result downloads): all
  hardware-tests (30), ai-world (8), digital-money-crypto (1),
  internet-network (1), digital-authenticity-forensics (1),
  character-counter (1).
- Total accounted: **163/163**.

Root cause: the shared PDF interceptor in `SharedUtils.done()` only
covered calculator categories; hardware/AI/crypto/network/
authenticity/character-counter result briefs stayed raw `.txt`.
Fix: class-wide proof-profile interceptor (`tfhReportProfileFor` +
`tfhBuildReportFromText`) + explicit Refresh Rate proof data +
print-view on-demand report + neutral Info rows (measured values,
never invented PASS/FAIL).

Staged only 21 Dec; Hacker Tue 22 Dec 2026 15:00 PKT retest before
push (post-clearance change). Live site still 163 tools with the
.txt behaviour on the 42 tools until that push.

## Ledger

| Tool | Category | Expected output | Actual mechanism (after fix) | Change | Status |
|---|---|---|---|---|---|
| compress-pdf | pdf-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| merge-pdf | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| jpg-to-pdf | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| pdf-to-word | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| extract-pages | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| compress-image | image-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| passport-photo | image-resize | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| pdf-to-excel | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| unlock-pdf | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| rotate-pdf | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| reduce-pdf-500kb | pdf-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| word-to-pdf | pdf-convert | Guide only — no download promised | No download (honest guide) | Unchanged | Verified in audit |
| pdf-table-to-excel | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| compress-pdf-200kb | pdf-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| pdf-to-jpg | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| heic-to-jpg | image-convert | Guide only — no download promised | No download (honest guide) | Unchanged | Verified in audit |
| extract-text-scanned-pdf | text-tools | .txt — text IS the requested output | .txt with the extracted/cleaned text | Unchanged — correct as .txt | Verified in audit |
| add-page-numbers | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| protect-pdf | pdf-edit | Guide only — no download promised | No download (honest guide) | Unchanged | Verified in audit |
| handwritten-pdf-to-word | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| webp-to-jpg | image-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| delete-pages | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| sign-pdf | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| redact-pdf | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| pdf-to-pptx | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| compress-png-100kb | image-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| resize-instagram | image-resize | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| remove-duplicate-lines | text-tools | .txt — text IS the requested output | .txt with the extracted/cleaned text | Unchanged — correct as .txt | Verified in audit |
| character-counter | text-tools | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| loan-emi | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| percentage-decrease | math | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| paycheck-calculator | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| bmr-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| tdee-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| compress-image-20kb | image-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| compress-image-50kb | image-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| compress-image-200kb | image-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| salary-take-home-uk | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| simple-interest | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| credit-card-payoff | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| student-loan-payoff | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| debt-payoff-snowball | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| car-loan | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| final-grade-calculator | student-education | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| mortgage-affordability | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| retirement-calculator | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| 401k-calculator | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| income-tax-calculator | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| weeks-pregnant-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| rent-vs-buy | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| mortgage-refinance | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| pregnancy-due-date | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| ovulation-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| period-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| high-school-gpa-calculator | student-education | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| split-pdf-by-size | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| compress-pdf-50kb | pdf-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| remove-background | image-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| image-to-text | text-tools | .txt — text IS the requested output | .txt with the extracted/cleaned text | Unchanged — correct as .txt | Verified in audit |
| sleep-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| work-hours-calculator | time-date | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| running-pace-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| sales-tax-calculator | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| roi-calculator | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| profit-margin-calculator | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| investment-calculator | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| hourly-wage-to-salary-calculator | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| keyboard-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| cbc-report-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| dead-pixel-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| blood-pressure-checker-by-age | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| mouse-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| microphone-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| webcam-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| fasting-blood-sugar-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| touch-screen-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| speaker-test-online-left-right | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| split-bill-calculator | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| merge-pdf-for-visa-application | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| split-pdf-every-page-online-free | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| headphone-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| hba1c-calculator-average-blood-sugar | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| gamepad-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| blood-pressure-category-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| clicks-per-second-test | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| hemoglobin-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| lipid-profile-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| egfr-calculator-creatinine | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| thyroid-tsh-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| liver-function-test-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| compress-pdf-1mb | pdf-compress | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| resize-linkedin | image-resize | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| heart-rate-zone-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| ev-charging-cost-calculator | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| jpg-to-webp | image-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| responsive-design-tester-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| screen-size-tester-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| website-screen-resolution-tester | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| viewport-size-checker-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| tv-screen-size-calculator | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| act-score-calculator | student-education | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| quadratic-equation-solver | math | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| heic-to-png-converter | image-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| solar-panel-savings-calculator | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| pythagorean-theorem-calculator | math | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| monitor-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| wbc-count-normal-range-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| screen-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| platelet-count-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| keyboard-tester-online-free | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| reorder-pdf-pages-online-free | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| add-watermark-to-pdf-online-free | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| anemia-hemoglobin-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| check-keyboard-keys-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| hba1c-to-blood-sugar-converter | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| mouse-click-test-cps | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| a1c-calculator-estimated-average-glucose | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| ai-token-counter | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| tokens-to-words-converter | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| ai-api-pricing-calculator | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| chatgpt-token-counter | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| multi-touch-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| hemoglobin-a1c-converter-mmol-mol | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| controller-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| blood-sugar-converter-mg-dl-to-mmol | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| printer-test-page | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| pdf-to-png-converter-online-free | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| crop-pdf-online-free | pdf-edit | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| extract-images-from-pdf-online-free | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| passport-photo-maker-2x2-inch | image-resize | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| resize-image-for-whatsapp-dp | image-resize | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| context-window-calculator | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| claude-token-counter | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| ai-subscription-comparison | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| ai-image-generation-cost-calculator | ai-world | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| bitcoin-wallet-address-validator | digital-money-crypto | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| subnet-calculator | internet-network | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| check-if-pdf-was-edited | digital-authenticity-forensics | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| mean-arterial-pressure-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| color-printer-test-page | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| pulse-pressure-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| device-info-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| blood-pressure-chart-by-age-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| avif-to-jpg | image-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| image-to-pdf | pdf-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| png-to-jpg | image-convert | Real converted file | Real converted file | Unchanged — file-output tool | Verified in audit |
| loan-payoff-calculator | loan-finance | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| pension-calculator-uk | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| ldl-cholesterol-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| screen-resolution-checker | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| creatinine-clearance-calculator | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| refresh-rate-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile, explicit measured data) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| vitamin-d-level-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| fps-test-online | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| vitamin-b12-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| battery-test-online-laptop | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| iron-ferritin-normal-range-checker | medical-tests | Branded PDF report | Branded PDF (own/shared TFH_REPORT proof) | Unchanged — already PDF | Verified in audit |
| double-click-test-mouse | hardware-tests | Branded PDF report | Branded PDF (proof profile interceptor) | FIXED 21 Dec — was .txt in English/Latin | Fixed; sweep-verified |
| freelance-rate-calculator | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| overtime-pay-calculator | income-tax | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| inflation-calculator | saving-investing | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| business-days-calculator | time-date | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
| water-intake-calculator | health-fitness | Branded PDF report | Branded PDF (calc profile interceptor) | Unchanged — already PDF | Verified in audit |
