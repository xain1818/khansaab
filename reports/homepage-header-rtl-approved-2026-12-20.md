# Miroriva homepage/header/RTL approved direction — 20 Dec 2026

Zain approved ("Go for it"). Implemented in source, staged for 16:00 sync Approve tap. Not live until sync + live verification.

## Revised sample
workspace/proactivity/frontend-p0-2026-12-20/homepage-devices-rtl-sample-v2.png — mobile, tablet, desktop, Arabic RTL, trust pills on every panel (100% free, no signup, files stay on your device, works on mobile), More filters neutral outline, coral main action only.

## Implemented
- Trust pills: already in hero (#trustRow), confirmed present in built homepage, kept visible all devices.
- More filters: neutral surface background, ink text, 1.5px line border (light+dark); coral reserved for main actions (Search/Open tool). Previously coral-soft, same family as buttons — Zain's catch.
- Single-row header: About/Contact/Privacy/Terms/Disclaimer moved to drawer-only (still in mobile hamburger drawer + footer); desktop shows All tools, Categories, Guides, Insights, language, theme. Nav nowrap; compact at 861–1100px.
- RTL: system font stack for dir=rtl (Segoe UI/Tahoma/Noto Naskh Arabic/Noto Nastaliq Urdu), no webfont download, logo subtitle letter-spacing reset.
- Curated homepage scaling: full indexable grid kept (SEO/discovery), no deletion; scaling via search/filters/categories as before.

## Verification
- Rebuild OK 153 tools; verify.mjs ALL CHECKS PASSED, tool pages 153/153 jsdom, sitemap 186.
- Built output checks: 4 trust pills present, drawerOnly links present, neutral More-filters CSS present, RTL font stack present, nav nowrap present.
- Honest limit: emulator/jsdom only — real-phone Chrome/WhatsApp/Safari re-tap owed after 16:00 sync.
