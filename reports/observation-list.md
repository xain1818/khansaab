# Observation List — tools likely to change / upgrade soon (Zain rule, 17 Dec 2026)
Rule for ALL tools: if something is likely to change or upgrade soon (AI model prices/
versions, tax rates, medical ranges, exchange rates, platform sizes, browser/device
APIs, subscription plans), put the tool on this observation list. Whenever something
changes, update the tool accordingly, show "checked/updated [date]" + source on tool
and PDF, stale warning if update missed. Weekly check by Keyword/SEO/PM agents.
Never claim live/current data without maintenance.

## Watching
- AI World family (built 17 Dec 2026, 24 models in ai-models.json, checked 2026-12-17; weekly update, stale banner UI queued): model prices, versions, context
  windows, subscription plans — weekly update, shared ai-models.json, source+date/row.
- Finance/tax calculators: tax brackets/rates yearly, loan/interest assumptions.
- Medical tools: guideline ranges (WHO/ADA etc.) when updated.
- Social image sizes / platform specs when platforms change them.
- Hardware tools: browser API support (WebUSB/Bluetooth/gamepad) changes.
- Digital Money & Crypto (when built): coin price/fee API health weekly, halving block
  height monthly (weekly 2028), tax rules yearly, gas presets, API terms quarterly.
- Internet & Digital Network (when built): IEEE MAC registries monthly, cloud CIDR
  reserved rules, RDAP/DoH/ipify/Globalping terms + endpoints, browser UA reduction.
- Passport photo maker 2x2 inch (built 18 Dec 2026): US passport photo rules
  (2x2 in, head 1–1⅜ in, background/glasses rules) — check official rules
  periodically; tool states acceptance is never guaranteed.
- Resize image for WhatsApp DP (built 18 Dec 2026): WhatsApp profile size
  (640×640 recommended) — covered by social image sizes watch above.
- Blog guide "compress PDF for a job application" (19 Dec 2026): Gmail
  attachment limit (25MB personal total, Google Help checked 19 Dec 2026)
  and typical job-portal caps (100KB–2MB) — recheck Gmail Help + SERP
  when guide is refreshed; guide shows Updated date + sources.
- Context Window Calculator (built 19 Dec 2026): API + chat-app context
  limits checked 19 Dec 2026 from provider documentation/help pages
  (OpenAI developers docs + pricing-page reporting for ChatGPT app
  windows, Anthropic models/context-window docs + Claude Help Center
  paid-plan windows, Google Gemini Help, xAI Grok docs, DeepSeek
  docs/model-card reporting). Weekly recheck; tool shows checked date
  and a stale warning if not rechecked within 14 days (after 2 Jan
  2027). Chat-app limits change without notice — never call them live.
  Grok chat-app window unpublished, so not listed (custom window covers).
- Claude Token Counter (built 19 Dec 2026): Claude model prices +
  tokenizer guidance checked 19 Dec 2026 from Anthropic models/pricing
  and token-counting docs (current Opus 4.7+ tokenizer ~30% more tokens
  than older Claude; 1M current tokens ≈ 555k English words). Weekly
  recheck; stale warning after 14 days (after 2 Jan 2027). Estimate
  range only — Anthropic publishes no browser tokenizer; never ask for
  an API key. Note: ai-token-counter Claude estimate aligned to
  1.25–1.60× o200k on 19 Dec 2026 (was understated 1.0–1.15×).
- AI Subscription Comparison (built 19 Dec 2026, tool #134): 18 plan
  prices checked 19 Dec 2026 (OpenAI, Anthropic, Google, Perplexity,
  xAI provider pricing/help pages; some figures corroborated via Dec
  2026 reporting citing those pages). US list before tax; regional,
  student and app-store prices differ. Weekly recheck; stale warning
  after 14 days (after 2 Jan 2027). No affiliate/signup links, no
  "best plan" verdict — price/billing/use-day only.
- AI Image Generation Cost Calculator (built 19 Dec 2026, tool #135):
  27 model per-image prices checked 19 Dec 2026 (OpenAI, Google,
  Black Forest Labs, xAI, Stability AI). Promotions excluded (incl.
  reported FLUX launch discount); Google Batch halving not applied;
  OpenAI figures are output-token estimates, prompt tokens extra;
  Grok fixed input-image fee included, FLUX reference images
  included, OpenAI/Google input tokens warned as excluded. Weekly
  recheck; stale warning after 14 days (after 2 Jan 2027).
- Bitcoin Wallet Address Validator (built 19 Dec 2026, tool #136):
  address standards BIP-173 (bech32) / BIP-350 (bech32m, Taproot),
  future witness versions and known burn-address list checked
  19 Dec 2026. Recheck standards + burn list at least every 90 days;
  tool shows checked date/source and a stale warning after
  19 Mar 2027. Public addresses only — never seed/private-key tools.
- Subnet Calculator (built 19 Dec 2026, tool #137): RFC 1918 private
  ranges, RFC 3021 /31, IPv6 ULA/link-local/documentation ranges
  checked 19 Dec 2026. Recheck at least every 90 days; stale warning
  after 19 Mar 2027. Pure maths — never scanning/ping/location.
- Check If a PDF Was Edited (built 19 Dec 2026, tool #138):
  editor/online-service/image-editor Producer fingerprints and
  ISO 32000 incremental-update/metadata behaviour checked
  19 Dec 2026. New editors and re-savers appear often — review
  with the Monday Keyword run and at least every 180 days; tool
  shows checked date/source and a stale warning after
  19 Jun 2027. Never claim the fingerprint list is complete.
  Signature = presence + bytes-after-signing only, never
  certificate/signer validation. Compressed object streams can
  hide metadata/fonts — disclosed on the tool. Evidence bands
  only, never a genuine/fake verdict, IP, AI % or forensic proof.
- Pension Calculator UK (built 19 Dec 2026, tool #148): 2026/27 figures
  checked 19 Dec 2026 (GOV.UK/MoneyHelper): full new State Pension
  £241.30/week (£12,547.60/yr, 35 qualifying years, min 10), annual
  allowance £60,000, tax-free usually 25% capped £268,275, normal
  minimum pension age 55 rising to 57 on 6 Apr 2028, State Pension
  age 66 rising to 67 during 2026-28. Recheck every April (new tax
  year) and after Budgets; tool shows checked date/source and a
  stale warning after 5 Apr 2027. Estimate only, never advice.
- AVIF To JPG (built 19 Dec 2026, tool #144): conversion depends on
  the visitor browser's own AVIF decoder; browser support widens
  over time. Recheck support wording every 180 days; tool already
  shows an honest translated cannot-decode warning, never fakes.
- LDL Cholesterol Calculator (built 20 Dec 2026, tool #149): Friedewald
  formula + NCEP ATP III LDL bands checked 20 Dec 2026; TG >=400 mg/dL
  unreliable warning. Recheck bands/formula guidance every 180 days;
  newer Martin-Hopkins/Sampson equations may replace Friedewald in labs.
- Creatinine Clearance Calculator (built 20 Dec 2026, tool #151):
  Cockcroft-Gault (1976) checked 20 Dec 2026; still used for drug
  dosing while eGFR stages CKD. Recheck guidance every 180 days.
- Vitamin D Level Checker (built 20 Dec 2026, tool #153): Endocrine
  Society bands vs IOM disagreement noted on tool, checked 20 Dec 2026.
  Recheck guideline bands every 180 days; never present one target as
  settled science.
- Screen Resolution Checker / Refresh Rate Test (built 20 Dec 2026,
  tools #150/#152): browser CSS-pixel/DPR and rAF timing behaviour;
  recheck honest-limit wording when browser APIs change, every 180 days.
- Vitamin B12 + iron/ferritin checkers (built 21 Dec 2026, Batch 12): adult
  bands checked 21 Dec 2026 against NIH ODS B12 fact sheet cut-offs and
  commonly printed laboratory ferritin/iron ranges; recheck if guidelines
  or major lab ranges change. Battery test (21 Dec 2026): Battery Status
  API support is browser-dependent (Chrome/Edge yes, Safari/Firefox no) —
  recheck browser support periodically; tool states the honest limit.
- 1099 Tax Calculator (built 22 Dec 2026, Batch 15): 2025+2026 federal
  brackets/standard deductions checked 22 Dec 2026 against IRS Rev. Proc.
  2025-32; SE tax 15.3% on 92.35% of profit. Recheck every January and
  when IRS publishes new inflation adjustments; add new tax year, retire
  oldest. QBI/credits/wage-base cap excluded and labelled on-page.
- GLP-1 Weight Loss Calculator (built 22 Dec 2026, Batch 15): STEP 1
  semaglutide -14.9%/68wk, SURMOUNT-1 tirzepatide -20.9%/72wk (highest
  dose) checked 22 Dec 2026. Recheck when new pivotal trials/labels
  publish; averages only, never a prediction or dosing advice.
- Daily Calorie / Protein calculators (22 Dec 2026): Mifflin-St Jeor,
  0.8 g/kg RDA, ISSN-style goal ranges. Recheck guidance yearly.
- PSA Normal Range by Age (built 23 Dec 2026, Batch 16): age-specific
  upper limits 2.5/3.5/4.5/6.5 ng/mL (40s/50s/60s/70s) + general <4.0,
  checked 23 Dec 2026 against commonly cited urology/laboratory
  references. Recheck screening guidance yearly; screening is a personal
  decision, never present PSA as diagnosis.
- Calcium Normal Range Checker (built 23 Dec 2026, Batch 16): adult
  total calcium 8.5–10.5 mg/dL, Payne corrected-calcium formula,
  checked 23 Dec 2026. Recheck lab ranges/formula guidance every
  180 days; ionised calcium is a separate test, labelled on-page.
- Roth IRA contribution limits (built 23 Dec 2026): $7,500 / $8,600 age 50+ for 2026, IRS-checked 23 Dec 2026 on irs.gov. Recheck yearly (Nov IRS announcement) + phase-outs; update tool + checked date.
- Email header auth / AI metadata markers (built 23 Dec 2026): SPF/DKIM/DMARC + C2PA/IPTC DigitalSourceType markers checked 23 Dec 2026; recheck on platform-label changes, quarterly.
