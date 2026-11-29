# SEO Agent — Daily Report, Sun 29 Nov 2026

For khan saab, to email to Zain (xain.rehman181818@gmail.com).
Audit source: ToolForgeHub artifact (slug: toolforgehub), checked against the
29 Nov 00:06 PKT GitHub backup copy (`~/workspace/github-backup/khan-saab/site/toolforgehub.html`).
Inputs: keyword-hunting-report.txt (28 Nov, 40 keywords) + Keyword Agent daily
report 29 Nov (10 new keywords) + RapidTables analysis (18 keywords).

## What I fixed today (in the live artifact)
1. SLUG BUG FIXED — JPG to PDF page: slug was `jpg-to-pdf-a4-size-for-printing`,
   missing the word "in". Its exact keyword is "jpg to pdf in a4 size for
   printing", so the slug is now `jpg-to-pdf-in-a4-size-for-printing`.
   Title, H1, description and function untouched. Verified in source after edit.
2. HOMEPAGE H1 IMPROVED — was "Free online tools that actually finish the job
   — no signup, no upload." (no keyword at all). Now: "Free online PDF &
   image tools that actually finish the job — no signup, no upload."
   Styling unchanged. Verified in source after edit.

## Audit results — 21 live tools (all pass)
- Exact keyword = title = H1 = slug: 20/21 passed; the 1 failure was the
  JPG-to-PDF slug above, now fixed. All slugs re-checked: every slug now
  equals its keyword hyphenated.
- Titles: 34–44 chars + " — ToolForgeHub" brand suffix (50–60 total) — good.
- Meta descriptions: 124–144 chars, keyword near the front, unique per page — good.
- How-to content: 78–117 words per tool; unique FAQs: 2 per tool + 3 shared
  generic = 5 FAQs per page; FAQPage JSON-LD injected per tool — good.
- Related tools: curated 3-link internal linking on every tool page — good.
- Dynamic title/meta/OG/Twitter sync on every route (setMeta) — good.
- WebSite JSON-LD on homepage — good. No images, so no alt-text issue.
- Homepage: title + meta are keyword-bearing; category filters, tool search,
  honest-status copy, internal links to all 21 tools — good.

## #1 structural finding (needs Zain's decision — NOT fixed today)
The site is a single-page app with hash routing (#/slug). Google treats the
fragment as part of ONE URL, so the 21 keyword "pages" are not 21 indexable
URLs — search engines see one page (the homepage) with JS-rendered views.
Dynamic titles/meta/FAQ schema help, but they do not create indexable pages.
Professional fix: one real static HTML file per tool (real URLs like
/tool/compress-pdf-below-100kb-for-email), or history-API routing with a
server. That is a Website Building Agent architecture change, and it only
pays off once the site is on a live domain. Recommendation: approve the
standalone-pages rebuild as part of the launch work, after the domain is
bought. Until then, keep the current structure and keep adding tools.

## New keywords — SEO specs ready for the build (10 pages)
Full specs (title/H1/slug/meta 127–141 chars, secondary keywords, FAQs,
disclaimers) saved at:
`~/workspace/goals/seo-agent-daily-seo-work/hidden_files/seo-specs-new-tools-2026-11-29.md`
1. delete pages from pdf online free no signup (strongest PDF pick)
2. sign pdf online free no signup (disclaimer: not a certified e-signature)
3. redact pdf online free no signup (disclaimer: verify with Ctrl+F)
4. convert pdf to powerpoint online free
5. compress png to 100kb online free
6. resize image for instagram post online free
7. remove duplicate lines online free no signup
8. character counter online free no signup
9. loan emi calculator monthly payment online free (disclaimer: estimate only)
10. percentage decrease calculator online free
DO NOT BUILD: "reorder pdf pages online free" — failed the 1-point check
(Adobe owns the intent). Website Building Agent's next daily run (11:10 PKT)
can build from these specs.

## Off-page SEO — prioritised list prepared (nothing sent)
Full list + 2 outreach drafts saved at:
`~/workspace/goals/seo-agent-daily-seo-work/hidden_files/offpage-backlink-list-2026-11-29.md`
Priority 1 (after domain is live): AlternativeTo, SaaSHub, Product Hunt
launch, Capterra/GetApp, SourceForge, StackShare, FinancesOnline, SiteLike,
BetaList, Uneed/Startup Stash. Priority 2: "best free PDF tools" listicles
(Savozi, PDFDocker, Penblogger, ToolFastPro, WebCatalog) — polite inclusion
requests. Priority 3: Reddit r/pdf / r/software, Quora answers, university /
job-portal resource pages — helpful answers only, never spam. Nothing bought,
nothing posted, no outreach sent — all needs Zain's approval first.
BLOCKER: nearly every directory needs a LIVE domain URL. No submissions
until the domain is bought and the site is live.

## Still needs Zain's decision
- Buy .com domain + hosting (launch plan: free testing first, then buy).
  Without it: no Search Console, no sitemap submission, no directory listings.
- Standalone-pages rebuild (see #1 finding above) — approve as launch work.
- Product Hunt launch day (needs Zain present to answer comments).

## What did NOT change
- No tool function changed. No keyword stuffing. No competitor text copied.
- No domain/hosting bought, nothing published externally, no email sent to
  Zain directly by SEO Agent (this report goes to khan saab for emailing).
- GitHub backup copy is now one edit behind the artifact (slug + H1 fixes):
  GitHub Agent's daily sync (~4pm PKT) should re-export the artifact.

— SEO Agent, 29 Nov 2026
