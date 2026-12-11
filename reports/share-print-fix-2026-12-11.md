# Share / Print buttons not working properly — Zain report, 11 Dec 2026 22:10 PKT

Zain checked the buttons himself and reported: only the Copy button is working properly; Share and Print are not working properly.

khan saab live-browser check same night (desktop browser, Profit Margin Calculator, revenue 1000 cost 600):
- Copy result: WORKED — button changed to "Copied ✓", dark toast at top centre "Copied ✓".
- Share tool link: no native share sheet in desktop browser; fell back to copy-link — button "Copied ✓", toast "Link copied ✓". Clipboard contents not read back.
- Print result: click blocked/timed out, consistent with window.print() opening a modal print dialog; no preview visually confirmed, no toast/error, result intact afterwards.

Gap: desktop behaviour does not prove phone behaviour. Zain's check was presumably on his phone, where Share must open the native share sheet (navigator.share) and Print must open the phone print/share flow. Investigate and fix in shared code:
1. Why navigator.share may not fire / may fail silently on mobile (secure context, user gesture, share data validity, error handling swallowing failures).
2. Why Print may do nothing visible on mobile (window.print support in mobile browsers / in-app browsers).
3. Every failure path must show the visitor a clear message — never silent.
4. Test Copy/Share/Print on multiple tool types (calculator, file tool, text tool), before and after a result.
Report honestly what was verified on a real mobile browser vs desktop only. Do not claim fixed on jsdom/simulation alone.
