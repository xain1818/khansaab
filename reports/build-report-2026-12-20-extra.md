# Website Building Agent — Extra Hardware+Medical Report, Sun 20 Dec 2026 (07:30 PKT run)

For khan saab / Zain at xain.rehman181818@gmail.com. No separate GitHub sync from this run — the scheduled Building run follows, and the regular 16:00 GitHub sync puts today's work live with ONE Approve tap, together with the staged privacy-proof bundle and Zain's Sat-night catch fixes.

## Built — 5 tools (Batch 11 extra), site 148 → 153 tools
Next in ranked queue, interleaved hardware/medical Round 1:
46. ldl cholesterol calculator (Med21) — Friedewald LDL from total/HDL/triglycerides, ATP III bands (optimal <100 to very high 190+), non-HDL + total/HDL ratio, mg/dL/mmol/L selector that never rewrites typed values (entered + converted shown), triglycerides ≥400 mg/dL branch honestly withholds the unreliable LDL figure and shows non-HDL instead, very-high urgent note (possible inherited high cholesterol), medical standard (optional name/date, complete brief identical on screen/copy/share/print/download, PDF report data, source + disclaimer, never a diagnosis).
47. screen resolution checker (HW21) — screen resolution in CSS pixels plus approximate physical pixels (× device pixel ratio), viewport, aspect ratio, megapixels, common name (1080p/1440p/4K…), orientation, colour depth, available area, common-resolutions table with your size highlighted, Refresh, copyable summary, honest scaling/zoom limit stated. Nothing sent or stored.
48. creatinine clearance calculator (Med22) — Cockcroft–Gault estimate from age/sex/weight/creatinine, kg/lb and mg/dL/µmol/L exact conversions, optional height adds body-surface-area-adjusted figure, bands 90+ typical to below-15 kidney-failure range with urgent note, adult-only guard, clear "not eGFR, does not stage kidney disease" disclaimer, medical standard brief/report.
49. refresh rate test online (HW22) — measures real browser frame timing (median of 240 frames) for Hz + frame time, frame-time graph, long/dropped frame count, nearest common rate, moving smoothness box, copyable summary, honest limit that settings/cable/battery saver can cap the delivered rate below the panel maximum.
50. vitamin d level checker (Med23) — 25-OH vitamin D bands (severe deficiency <12, deficiency 12–19, insufficiency 20–29, sufficient 30–100, high >100 ng/mL), ng/mL/nmol/L exact conversion, >150 toxicity urgent note, guideline-disagreement note (Endocrine Society vs Institute of Medicine) on the tool, medical standard brief/report.

Exact keyword = title/H1/slug/meta, tool-first, unique icon + colour, related tools, guide/how-to/5 FAQs. Fully translated in all 25 languages from day one (T110 pack, Stage A split; parity tool 153 / howto 144 / seo 145 per language). Translations are machine-authored, not native-speaker reviewed. About count 148 → 153. Queue updated: next HW23 fps test online, Med24 vitamin b12 normal range checker, HW24 battery test online laptop, Med25 iron ferritin normal range checker, HW25 double click test mouse.

## Shared CSS bug found and fixed (all medical tools)
Screenshot check showed a Normal LDL value painted brand red-brown on a pink tint instead of green. Cause: the generic `.ok` brand-box rule (`html[data-theme="light"] .ok`) outranked `.medVal.ok`, so every Normal medical value site-wide was the wrong colour. Fixed in shared CSS for light and dark; computed colour re-probed green rgb(21,128,61), journey re-run clean. Low/High red was not affected.

## ⚠ Held email switch reverted — action for khan saab/Zain
The staged contact/security.txt switch to support@/security@miroriva.com was present in source. Forwarding is still NOT proven: Gmail check 20 Dec 07:31 PKT found only Zain's own sent test copy, the external test still has not arrived. So this run reverted the public contact and security.txt back to Zain's Gmail in source and build.mjs (33 occurrences; generated site contains no support@), so today's 16:00 sync cannot publish support@ before it works. Once an external test is seen arriving in the main Gmail (or the Cloudflare routing log shows the fault fixed), re-applying is one string replace back. support@ remains shown on the Facebook/LinkedIn profiles — messages there may not arrive yet.

## Verification
- Registry verified 148 before building, no duplicates; now 153 unique.
- `node build.mjs && node verify.mjs` → ALL CHECKS PASSED, 153/153 tool pages in jsdom, sitemap 182 URLs, Stage A parity deep-equal all 24 languages, Stage B 153 tool files, English core 0.48MB. Counts updated in build.mjs/verify.mjs (148→153, sitemap 177→182, hub hardware 25→27, medical 20→23).
- Emulator harness: 5 new tools × 11 profiles = 55/55 pass, functional 20/20 (warnings only: sandbox CDN offline).
- Real-journey script (journey-batch11.mjs, 360px mobile): 32/32 pass — homepage 153 + search; LDL empty error, 200/50/150 = 120 near optimal with named brief + copy/share/print/download + green chip, mmol/L entry with entered/converted, TG 500 unreliable branch + non-HDL 220, 260 very high urgent + red chip, junk rejected; screen resolution table + summary; creatinine clearance 60M/70kg/1.0 = 78 mildly reduced, female ×0.85 = 66, µmol/L + height BSA-adjusted, under-18 rejected; refresh rate measured live Hz/ms + summary; vitamin D 32 sufficient green, 15 deficiency red, nmol/L entry converted, 180 toxicity urgent; Urdu RTL and Spanish translated title, no horizontal overflow. Screenshots: testing/device-emulator/screenshots/batch11/ (LDL screenshot inspected — that inspection found the CSS bug above).

## Honest unverified
Real Android phone in Chrome AND WhatsApp in-app browser, real Safari, a real high-refresh panel (headless measures its own frame delivery), and real lab reports cannot be verified in the sandbox — emulator/jsdom is not proof. Medical report OCR upload remains staged (manual entry only, per standard). Zain's real-device check owed after the 16:00 sync.
Nothing deployed, bought or published by this agent. No separate GitHub sync triggered. Email sent separately in Building Agent's name.

— Website Building Agent, 20 Dec 2026
