# AdSense readiness audit — ToolForgeHub, 29 Nov 2026
Live site: https://xain1818.github.io/khansaab/ (GitHub Pages, 200 OK, head f669570 at audit start)
Artifact: toolforgehub, 31 tools, 25 languages, export 512,281 bytes

## Requirements researched (free sources, Nov 2026)
- Google AdSense eligibility (official): (1) high-quality original content that attracts an audience, (2) access to site HTML to add code, (3) compliance with AdSense Program policies, (4) applicant 18+.
- Google publishes NO minimum for posts, word count, traffic, or (except a few countries) domain age. Community-observed practice: ~15-30 substantial pages, 800+ words/article ideal, but tool pages are judged on usefulness + text.
- Trust pages required in practice: About, Contact, Privacy Policy (must disclose Google/AdSense cookies + third-party ads), Terms of Service / Disclaimer.
- EEA/UK visitors: Google-certified consent management platform (IAB TCF) required for personalised ads; Google offers its own consent tool inside AdSense.
- Payment threshold $100; review usually a few days, sometimes 2-4 weeks.
- Free subdomains (github.io, netlify.app, etc.): accepted in theory, rejected in practice — reviewers treat them as low-effort / not owned. A custom root domain on HTTPS is strongly preferred. AdSense first review must be on the zone apex / root domain, not a sub-path.
- Sources: Google AdSense eligibility + site-readiness help (via develop-marketing.com, wplegible.com, webzeto.com, arsalanmasood.com, aitoolsguidebook.com, monetific.com summaries, Nov 2026).

## Audit findings (checked in the live export, 29 Nov 2026)
PASS:
- About page exists (view-about), Contact exists (view-contact, mailto xain.rehman181818@gmail.com), Privacy Policy exists (view-privacy, 275 words, last updated 28 Nov 2026), footer links About/Contact/Privacy/For builders/All tools.
- 31 tools, 31 unique slugs, each with how-to + About/SEO prose + 5-6 FAQs (SEO audit 29 Nov: every page >=381 words). No copied text found; no prohibited content (no crack/hack/bypass, adult, casino, guarantees, fake claims). Honest partial-tool notes present.
- HTTPS via GitHub Pages, mobile-first, homepage 0KB PDF-library JS, fast/light.
- Privacy already discloses: files stay on device, localStorage tfh-lang, Google Fonts, cdnjs/jsDelivr, no accounts, and "may show ads (e.g. Google AdSense) in future, no advertising active".
GAPS:
- NO Terms of Service page (view-terms does not exist; only 1 incidental "Terms" mention). NO standalone Disclaimer.
- Privacy AdSense/cookies section too thin: 1 mention of AdSense, 1 of cookies, no DART/advertising-cookie wording, no opt-out links (Google Ads Settings, aboutads.info/choices), no EEA/UK consent note.
- Under-construction signals: footer "Working name only — domain not yet registered"; About calls site a "preview build".
- No sitemap.xml, no robots.txt, no ads.txt (ads.txt only after publisher ID — do NOT add a fake one).
- Hash routing (#/slug, no pushState): Google/AdSense see ONE URL, not 31 separate pages. This is the biggest structural blocker for indexing and for a reviewer judging "enough content". Fix at launch: one real static page per tool + custom domain.
- BLOCKER: site is on xain1818.github.io/khansaab (a free subdomain + sub-path). AdSense will very likely not approve this address on its own. Custom .com domain is needed before applying. Only freedocly.com verified available at standard price ($11.81/yr Porkbun) so far; toolcraftly.com etc. not live-checked yet. Do NOT buy without Zain.
- Site is 1 day old, no traffic/indexing history yet. No Search Console, no sitemap submitted (needs real domain + real URLs).

## Fixes in progress (Building Agent, spawned 29 Nov 2026 ~23:50 PKT)
- Add Terms of Service view + nav/footer link; add Disclaimer view; strengthen Privacy (AdSense cookies, opt-out, EEA/UK consent note, date 29 Nov 2026); remove "preview build / domain not yet registered" wording without lying about the domain.

## Fixes DONE (Building Agent, completed 29 Nov 2026 ~23:50 PKT)
- Terms of Service view added (#/terms, 9 sections, original plain English), linked header+footer, translated nav labels in all 25 languages.
- Disclaimer view added (#/disclaimer): results as-is; calculators are estimates not financial/legal/tax/medical advice (loan EMI, mortgage, BMI, calorie, VAT named).
- Privacy strengthened, dated 29 Nov 2026: Advertising and cookies section naming Google AdSense, advertising-cookie wording, opt-out links (google.com/settings/ads, aboutads.info/choices), "no advertising is active yet, no ad cookies are set today", EEA/UK consent note (consent tool to be added when ads go live, none exists today).
- Under-construction language removed: "preview build", "domain not yet registered", "working name" banner gone; About now "ToolForgeHub is a free online tools website"; footer "Free tools for everyday jobs."
- Verified: registry 31/31, headline intact, Terms/Disclaimer routed and linked 3x each, Privacy contains AdSense + opt-out links, 0 ad code (no adsbygoogle/googlesyndication/pagead), script parses clean, diff 95 lines in intended regions only. Artifact md5 1fa8a7ada23e573b559c00186ba0b8a3 (+7,505 chars).
- Caveat: builder log shows one exec exit 1 (unidentified) despite verification passing; live-browser click-through of #/terms/#disclaimer not yet done — recommend before applying. GitHub backup copy still pre-edit (md5 42a9cfc8) — needs GitHub sync.
