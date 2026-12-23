# Guide-only fix — Wed 23 Dec 2026 (Zain Protect PDF catch, STAGED)
Root cause: protect-pdf and heic-to-jpg modules duplicated word-to-pdf.
- word-to-pdf, protect-pdf: guideOnly:true, no Upload/Process/result/privacy line, honest guide, defensive run.
- heic-to-jpg: real in-browser HEIC->JPG where decode exists (Safari), honest failure elsewhere.
- verify.mjs permanent guide-only guard; ledger 122+46+3+2=173.
- Build 0, verify ALL CHECKS PASSED, jsdom journey checked. Hacker Wed 15:00 + Zain Approve before push.
