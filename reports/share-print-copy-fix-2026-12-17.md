# Share / Print / Copy — same standard, all tools (17 Dec 2026)

Zain 22:42–22:44 PKT: share-sheet buttons not opening apps in Space preview
(share URL shown was space.hatch.invalid/bundle#/ev-charging-cost-calculator);
same standard for Print, Share, Copy on every tool.

## Root causes found
1. `tfhToolLink()` built the share URL from `location.href`, only special-casing
   `/spaces/` paths. Space preview (`space.hatch.invalid/bundle#/slug`) therefore
   shared a dead internal address.
2. Share-sheet app buttons were plain `target=_blank` links — sandboxed
   previews / in-app browsers swallow them silently (dead tap, no message).
3. Copy failure only showed a toast; the result text was lost to the visitor.
4. Print view showed stored result text as-is — many tools' summaries had no
   ToolForgeHub branding, tool link or date.

## Fixes (shared code, all tools)
- Share URL is now ALWAYS canonical: `window.__TFH_BASE_URL` injected by
  build.mjs from site.config.json `baseUrl` + `/<slug>/`. Never location.href,
  never preview/invalid/hash. Domain move = config change only.
- Share: native share first (unchanged); fallback sheet WhatsApp/Telegram/
  Facebook/X/Email/Copy link with proper intents. Blocked opening is detected
  (window.open returns null / mailto throws) → plain toast in visitor's
  language + link copied as fallback. Never silent.
- Copy: clipboard + textarea fallback + Copied toast (unchanged); if both
  blocked, a sheet opens with the exact text selected for long-press Copy.
- Print: clean print/save view (Print where it works + Download + Copy);
  stored text now wrapped with ToolForgeHub branding, tool title, canonical
  link and date when not already branded (medical briefs unchanged).
- New strings shareBlocked/copyManual in all 25 languages (build-injected,
  parity-checked like toolLoading).

## Coverage
- 58/121 tools render Copy+Share via shared resultActions (50 with Print);
  file tools use shared tfhFileResultActions (Copy+Share, file download);
  medical tools carry the full branded PDF report + verify. All paths call
  the same tfhCopyText/tfhShareTool/tfhPrintResult — one fix, every tool.
- Full branded PDF for non-medical categories remains staged queue work
  (Stage 2 hardware → 3 calculators → 4 all → 5 script fonts), unchanged.

## Verification
- Rebuild OK, Stage A parity deep-equal all 24 non-English languages.
- verify.mjs ALL CHECKS PASSED, 121/121 tool pages.
- Emulator journey-shareprint-2026-12-17.mjs: 19/19 PASS phone 360px +
  desktop 1280px — canonical URL from local address, buttons present after
  real run, share intents, blocked-share toast+copied link, copy+toast,
  copy-blocked manual sheet, print branding/link/date/result, Urdu strings.

## Honest limits
- Real phone / WhatsApp in-app / Space preview re-tap still owed after sync;
  emulator cannot prove app-opening on Zain's phone.
- Ready for Friday 18 Dec 16:00 sync with upload + internal-copy fixes,
  one Approve tap. Not live until then.
