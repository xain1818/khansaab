# ToolForgeHub — private backup

Zain's universal tool website for passive income. Working brand name:
ToolForgeHub. Working domain (NOT bought or registered yet):
toolforgehub.com — first choice, with toolcraftly.com as second choice.

## What this repo is

A backup snapshot of the ToolForgeHub website (web artifact slug:
`toolforgehub`), kept private and updated whenever the website changes.
GitHub Agent uploads a fresh snapshot on every change, plus a daily sync.

## The site

- 21 tools, each as a standalone SEO page: 1 tool = 1 page = 1 keyword.
- Modular approach: one shared layout/shell, one central `TOOL_REGISTRY`,
  one independent module per tool, shared utilities in one place.
  Adding a tool = add one module + one registry entry — other pages are
  not touched.
- Client-side tools where possible: files stay on the user's device.
  No signup. Mobile-friendly.
- Same kinds of tools as iLovePDF, but targeting low-competition,
  long-tail keywords — NOT head keywords owned by big brands.

## Tools in this snapshot (21)

1. Compress PDF below 100kb for email — `/compress-pdf-below-100kb-for-email`
2. Merge 2 PDF files online free without signup — `/merge-2-pdf-files-online-free-without-signup`
3. JPG to PDF in A4 size for printing — `/jpg-to-pdf-a4-size-for-printing`
4. Convert scanned PDF to Word online free — `/convert-scanned-pdf-to-word-online-free`
5. Extract specific pages from PDF online free — `/extract-specific-pages-from-pdf-online-free`
6. Compress image to 100kb for job application — `/compress-image-to-100kb-for-job-application`
7. Passport size photo 35x45 mm online free — `/passport-size-photo-35x45-mm-online-free`
8. Convert bank statement PDF to Excel online — `/convert-bank-statement-pdf-to-excel-online`
9. Unlock PDF without password online free — `/unlock-pdf-without-password-online-free` (for your own files only)
10. Rotate PDF pages and save online free — `/rotate-pdf-pages-and-save-online-free`
11. Reduce PDF size below 500kb online free — `/reduce-pdf-size-below-500kb-online-free`
12. Word to PDF for job application online free — `/word-to-pdf-for-job-application-online-free`
13. Convert PDF table to Excel online free — `/convert-pdf-table-to-excel-online-free`
14. Compress PDF to 200kb for job application — `/compress-pdf-to-200kb-for-job-application`
15. Convert PDF to JPG 300 DPI online free — `/convert-pdf-to-jpg-300-dpi-online-free`
16. HEIC to JPG converter online free no signup — `/heic-to-jpg-converter-online-free-no-signup`
17. Extract text from scanned PDF online free — `/extract-text-from-scanned-pdf-online-free`
18. Add page numbers to PDF online free — `/add-page-numbers-to-pdf-online-free`
19. Protect PDF with password online free — `/protect-pdf-with-password-online-free`
20. Convert handwritten PDF to Word online — `/convert-handwritten-pdf-to-word-online`
21. WebP to JPG converter online free no signup — `/webp-to-jpg-converter-online-free-no-signup`

Honest limits in this snapshot: scanned PDF to Word and bank-statement
PDF to Excel do real text extraction where possible, but OCR / table
detection needs a future server step. Unlock PDF is for your own files
only. Nothing is faked.

## Files in this repo

- `index.html` — exported ToolForgeHub site (single-file export)
- `site/toolforgehub.html` — same export, kept under `site/`
- `reports/keyword-hunting-report.txt` — Keyword Agent's 40 low-competition long-tail keywords, Top 10 starters
- `reports/domain-hosting-report.txt` — Domain Hosting Agent's domain + hosting research

## Agents

- Domain Hosting Agent — domains and hosting research
- Keyword Agent — daily low-competition keyword hunting, reports to khan saab
- Website Building Agent — builds the site, modular approach
- SEO Agent — daily on-page / off-page SEO
- Security Agent — daily security and privacy audit, reports directly to Zain
- Website Tester Agent — daily testing, findings go to Website Building Agent to fix
- GitHub Agent — this backup: uploads every change, daily sync, never misses anything

## Status

- Domain: NOT bought yet. Hosting: NOT bought yet.
- This repo is PRIVATE. Do not make it public.
