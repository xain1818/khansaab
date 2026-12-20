# Miroriva frontend audit P0 fixes — 20 Dec 2026 (Zain approved, extra care)

Staged for 16:00 sync Approve tap. Not live until sync + live verification.

## Implemented
1. Homepage horizontal overflow: root was category chip-row scroll content inflating document scrollWidth (1356@1280 EN, 1575 ES, 1262@375). Fix: `contain:paint` on chip row (keeps one-row scroll design) + `overflow-x:clip` guard on html/body (clip preserves sticky header). Measured after: scrollWidth = viewport at 1280 EN/ES/AR, 768, 375; More-filters position unchanged, no overlap.
2. PDF dropzone Upload overlap: label.btn was inline so margin-top was ignored and padding overlapped hint text. Fix: `#uploadBtn{display:inline-flex;...}`. Measured: hint bottom 549, button top 567 — no overlap.
3. Blank close buttons: Report-a-Bug and More-filters close ✕ glyph replaced with inline SVG ×, aria-label kept, centred.
4. Keyboard Test glyphs: ⌫ Back → Backspace, Enter ⏎ → Enter, Win ⌘ → Win, small board ⌫ → Back. Arrow keys kept (standard, labelled board unchanged otherwise).
5. Category counts from registry: hub intro hardcoded counts (PDF 27, Image 13, Finance 23, Health 9, Hardware 20, Text 4, Math 6) → `{n}` substituted from registry in JS render and build static prefill (PDF now 31). Categories intro grammar fixed: "153 free tools in 13 categories…" (was "153 free Browse categories tools"), translated all 24 languages. Singular "1 free tool" in tiles/meta (EN + translated where natural).
6. Accessibility labels: all 42 filter checkboxes now get id + label for= + aria-label (language/count aware); bugAttach gets aria-labelledby + aria-label.
7. Spanish/all-language parity: logo subtitle "FREE ONLINE TOOLS" now data-i18n with translations in all 24 non-English languages (ES: HERRAMIENTAS ONLINE GRATIS, AR translated, verified live in emulator). Search placeholder/aria already translated (verified ES/AR).
8. Visible legacy branding, extra care: verify-report placeholder TFH-20261216-ABC123 → "Report ID from your PDF". Acceptance logic untouched — old issued TFH- report IDs/QR codes still verify exactly as before. Hidden tfh-* localStorage keys, #tfhToast, honeypot and JS identifiers deliberately NOT renamed (invisible; blind rename would erase favourites/theme).

## Sample only (not implemented)
Homepage/header/RTL sample for Zain approval: workspace/proactivity/frontend-p0-2026-12-20/homepage-header-rtl-sample.png (+ .html). Curated homepage keeping full indexable grid via Browse-all, single-row header, RTL system-font stack first. No redesign shipped.

## Verification
- Rebuild OK, 153 tools. verify.mjs ALL CHECKS PASSED, tool pages 153/153 jsdom, sitemap 186.
- Headless Chromium probe (dark): overflow fixed EN/ES/AR 1280 + 768 + 375; dropzone no overlap; bug modal SVG close + attach label; keyboard glyphs gone; categories intro/counts/singular correct; checkboxes 42/42 with ids.
- Honest limits: emulator only — real-phone Chrome/WhatsApp/Safari re-tap owed after 16:00 sync; live site unchanged until Zain Approve tap.
