# Miroriva frontend audit — analysis only, 20 Dec 2026

No code/site changes made. Audit was of live 148-tool site; staged 153-tool bundle is not live until Zain's 16:00 Approve tap and live verification.

## Already staged for sync (verify live after Approve)
- Header TF tile -> coral M; More-filters overlap fix; internal Tool-details/New-tool boxes removed; mobile hamburger drawer; Verify-report footer/result placement; calculator PDF downloads; support@/privacy@/security@ contact switch; privacy-proof/llms/security; example-button pilot; feedback; Help/Accessibility/Request/What's New; translation B4.
- Caution: staged More-filters fix does not by itself prove the audit's separate 51px horizontal overflow is gone. Re-measure live after sync at 1280 and mobile/tablet/TV/RTL.

## Can do — P0 visitor embarrassment / accessibility
1. Homepage horizontal overflow (51px at 1280): find root element, fix shared CSS, regression-test EN/ES/AR, light/dark, 375/768/1280/1440/TV. Low-medium risk if scoped; high value.
2. PDF dropzone Upload overlaps subtitle: shared dropzone layout fix + sweep all file tools. Low risk.
3. Report-a-Bug blank close button: visible ×/label, focus/Escape already good. Low risk.
4. Keyboard Test fallback ≡ glyphs: replace with inline SVG/text labels, sweep icon-font dependence. Low risk.
5. Category counts/copy: derive every intro/pill/card count from one registry; fix “148 free Browse categories tools”, “1 free tools” grammar, stale Medical/Hardware/PDF/Image/Finance counts. Medium risk: generated pages/translations must stay in parity. Note staged homepage counts are newer, but generated categories page still showed older embedded counts in source check, so this is not proven fixed.
6. Accessibility labels: 42 filter checkboxes + bugAttach label/aria, focus-visible sweep. Low risk, high compliance value.
7. Spanish missing logo subtitle/search placeholder: translation parity check for all 25, not Spanish only. Low-medium risk.
8. Visible TFH report-ID placeholder/example: change display/example to Miroriva wording only after compatibility check; old issued reports/QR verification must keep working. Medium risk if prefix itself changes.

## Can do — P1 quality/scale
- Arabic/Urdu/Persian font fallback: prefer system Arabic fonts first; optional subset Noto only for RTL languages, lazy, measure weight. Avoid loading every script font globally.
- Homepage scale to 300–500 tools: curated sections + search/categories + lazy/virtualised grid or paginated browse, while preserving indexable category/tool links and exact-keyword pages. Needs design sample before code.
- Header single-row simplification: reduce/overflow secondary links responsively; keep language/theme/Verify discoverable.
- Print/reduced-motion/console/perf/404/Safari/Firefox/responsive checks: test matrix; real Safari/iPhone and real hardware remain honest limits without device access.
- PDF upload/compression/memory cleanup: test representative small/large files, revoke object URLs, error states; do not claim large-file safety until measured.

## Cannot / should not do blindly
- Rename internal tfh-* localStorage keys, #tfhToast, honeypot or JS identifiers just for branding: invisible to visitors; blind rename can erase favourites/theme/search history or break scripts. If ever renamed, migrate old->new and update privacy disclosure. Recommendation: leave internal names, remove only visible legacy branding.
- Change report-ID prefix/checksum format without backward compatibility for already issued PDF QR codes.
- Delete homepage tool grid wholesale for shortness: could harm discoverability/internal linking/SEO and Zain's all-tools purpose.
- Load full webfonts for all 25 scripts on every page: conflicts light/fast rule.
- Claim mobile/Safari/Firefox/PDF/print verified from desktop Chromium audit; audit itself lists these unverified.
- Chase competitor exact layouts; inspiration only, original Miroriva design.

## Need Zain decision before implementation
1. Homepage direction: curated shorter homepage (recommended) vs all tools on homepage; approve picture/sample first.
2. Header priorities if single row: which links stay visible vs menu.
3. Visible report-ID wording/prefix change, with old-report compatibility retained.
4. Digital & AI World orphan category: keep umbrella card, merge, or redesign category taxonomy.
5. RTL font tradeoff: system font (lightest) vs downloaded Noto subset (more consistent, extra weight).

## Recommended order if Zain orders implementation
P0 overflow/upload/close/keyboard glyphs -> counts/copy -> labels/Spanish parity -> live retest -> RTL font -> homepage/header design sample -> scale work. Functionality before new tools; fewer tools that day if quality conflict.
