# AI World Batch 2 — Building Agent report, Sat 19 Dec 2026 (extra run)

Staged for Sat 19 Dec 16:00 sync + Zain Approve tap. NOT live yet.
ToolForgeHub branding/canonical unchanged (miroriva cutover pending).

## Built (tools #132–#133, site 131 -> 133, sitemap 150 -> 152)

1. **Context Window Calculator** (`context-window-calculator`)
   - Document + chat history/system + reply reserve vs 24 curated
     windows: 13 API models (GPT-6.3 Astra / GPT-6.2 Sol 1.05M with
     922K max input, Claude Fable/Opus/Sonnet/Haiku 5.5 1M, Gemini 4
     Carbon/Neon/Hydrogen 1,048,576, Grok 4.7 500K / 4.3 1M, DeepSeek
     V4.1 Flash 1M, Claude Haiku 4.5 200K) and 11 chat-app plans
     (ChatGPT Free 27K … Pro Reasoning 400K, Gemini 32K/128K/1M,
     Claude paid chat 1M/500K/200K), plus custom window.
   - Verdict fits/tight/does-not-fit (colour+sign+words), segmented
     bar, room left / over by, largest document that fits, copies
     that fit, rough words/pages remaining, comparison bars for every
     window, max-input and max-output warnings.
   - Strict whole-number parsing; decimal/negative/non-numeric
     rejected and previous result cleared. Reset clears all.
   - Limits checked 19 Dec 2026 from provider documentation/help
     pages; checked date shown on tool + report; stale warning if
     not rechecked within 14 days (after 2 Jan 2027).
2. **Claude Token Counter** (`claude-token-counter`)
   - Honest estimate RANGE (never dressed as exact): Anthropic
     publishes no browser tokenizer for current Claude models.
     Calibrated on Anthropic guidance (current Opus 4.7+ tokenizer
     ~30% more tokens than older Claude; 1M current tokens ≈ 555k
     English words) against the exact OpenAI o200k reference count,
     with wider ranges for code-heavy and non-Latin text.
   - Worked example verified: "Hello world, this is a test of the AI
     token counter." = exactly 13 o200k, estimated 16–21 Claude
     tokens (likely ≈18) on Sonnet 5.5.
   - 7 Claude models with input-cost estimate once and ×1,000 sends,
     context-fit bar at the high end, Haiku 5.5 >100K high-rate
     handling, older-tokenizer note for Haiku 4.5.
   - Never asks for an API key (no key field; warns never to paste
     one into a web counter; exact count = Anthropic's free endpoint
     in your own code). Text stays on the device.
   - Prices checked 19 Dec 2026; stale warning after 14 days.

Also: existing AI Token Counter Claude estimate corrected from an
understated 1.0–1.15× to 1.25–1.60× o200k to match current Claude
tokenizer guidance. AI World hub intro/featured note updated (6
tools); all 6 AI tools interlinked in related; unique icons/colours;
homepage filter/search/star/breadcrumbs via shared registry.

## Languages
Full 25-language translation for both tools (T104 pack): title, desc,
meta, CTA, guide, how-to, 5 FAQs, all UI strings, SEO keyword/title/
meta. Placeholder parity validated for all 24 non-English languages.
Not native-speaker reviewed.

## Research honesty
- Official/provider sources used where available (OpenAI developers
  docs, Anthropic models/context/token-counting docs + Claude Help
  Center, Google Gemini Help, xAI Grok docs).
- ChatGPT app windows and DeepSeek V4.1 Flash window came from Dec
  2026 reporting of provider pricing/docs pages, corroborated across
  sources; the tool dates the check and warns app limits change
  without notice. Nothing is claimed "live".
- Grok chat-app window is unpublished, so it is not listed; the
  custom-window option covers it honestly.
- Observation list updated with both tools, sources, weekly recheck.

## Verification evidence
- Build: 133 tools, 152 pages, core JS 0.43MB raw (Stage A parity
  deep-equal all 24 languages; Stage B 133 tool files).
- Verify: ALL CHECKS PASSED, tool pages 133/133 in jsdom, sitemap 152,
  AI World hub 6 cards, 133 distinct icons (counts updated in
  build.mjs/verify.mjs with new specific checks for both tools:
  13.2% fit, comparison bars, decimal rejection, estimate label,
  no API-key field). Tokenizer loader gained an 8s-per-path timeout
  so a blocked load falls back to the estimate instead of hanging.
- Emulator journey 28/28 (360px phone + 1280px desktop): homepage
  133 cards, search finds both, empty/invalid/decimal errors,
  132K fits 1M at 13.2% / does not fit 128K chat, custom 64K tight
  verdict, comparison bars, copy/share/print present, dated limits,
  reset clears all; Claude empty error, 16–21 range with exact 13
  reference, Haiku 4.5 older tokenizer + 200K, Urdu text estimate,
  no API-key field, Spanish page, Urdu RTL, AI hub 6 cards, no
  horizontal overflow. Screenshots inspected (custom-window field
  now hidden unless Custom is chosen; select labels shortened so
  they do not truncate on phone).
- Journey: testing/device-emulator/journey-aiworld-batch2-2026-12-19.mjs
- Screenshots: testing/device-emulator/screenshots/aiworld-batch2-2026-12-19/

## Honest limits
- Emulator/jsdom only — real phone, WhatsApp in-app browser and
  Safari re-tap owed after the 16:00 sync.
- Claude count is an estimate range by design; exact Claude counts
  need Anthropic's endpoint with the user's own key in their code.
- Chat-app context limits can change without notice; weekly recheck
  on the observation list, stale warning after 14 days.
- Translations machine-authored, not native-speaker reviewed.

## Next AI World (queue order, not built here)
AI subscription comparison, then AI image generation cost calculator.
