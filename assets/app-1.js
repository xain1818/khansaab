function routeFromPath(){try{var p=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'');if(/\/blog\/?$/.test(p))return 'blog';var bm=p.match(/\/blog\/([a-z0-9-]+)\/?$/);if(bm)return 'blog/'+bm[1];if(/\/insights\/?$/.test(p))return 'insights';var im=p.match(/\/insights\/([a-z0-9-]+)\/?$/);if(im)return 'insights/'+im[1];var seg=p.split('/').filter(Boolean).pop()||'';if(!seg)return '';if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))return seg;if(['about','contact','privacy','terms','disclaimer','verify-report','categories','blog','insights'].indexOf(seg)>=0)return seg;if(typeof CAT_HUBS!=='undefined'&&CAT_HUBS.some(function(h){return h.slug===seg}))return seg;return '';}catch(e){return '';}}
window.__goTool=function(slug){var depth=0;try{if(window.__PAGE_SLUG)depth=(window.__PAGE_SLUG.indexOf('blog/')===0||window.__PAGE_SLUG.indexOf('insights/')===0)?2:1;else{var p=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(['about','contact','privacy','terms','disclaimer','verify-report','categories','blog','insights'].indexOf(seg)>=0)depth=1;else if(typeof CAT_HUBS!=='undefined'&&CAT_HUBS.some(function(h){return h.slug===seg}))depth=1;else if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))depth=1;}}catch(e){}location.href=(depth===2?'../../':depth?'../':'')+slug+'/';};
/* =====================================================================
   MIRORIVA — MODULAR ARCHITECTURE (read this before editing)

   The whole app is four independent blocks:

   1. SHELL        The static HTML above: header, footer, the shared
                   tool-page template and the About / Contact / Privacy /
                   Terms / Disclaimer pages. One copy, used by every tool.
   2. TOOL_REGISTRY  The central list below. ONE entry per tool holding
                   its SEO config (slug, exact long-tail keyword, title,
                   description, category, accepted files). The homepage,
                   search, filters and related-tools all render from it.
   3. TOOL MODULES   One self-contained module per tool further down.
                   Each module owns ONLY its option controls, how-to
                   steps, FAQs and its run() processing function.
                   Modules never call or edit each other.
   4. SharedUtils    Upload / drag-and-drop state, progress, download,
                   and the pdf-lib / PDF.js / canvas helpers — written
                   once, reused by every module.

   TO ADD A TOOL: append ONE entry to TOOL_REGISTRY and ONE module to
   the modules section. Nothing else changes. Full 6-step process:
   kept as internal builder notes, not on the public site.
   ===================================================================== */
/* =====================================================================
   PERFORMANCE — lazy-loading the heavy PDF libraries (29 Nov 2026).
   pdf-lib (~525 KB) and PDF.js (~320 KB, + ~1.1 MB worker when it runs)
   used to load on EVERY page as render-blocking <script> tags in <head>.
   They now load ONLY on first real use, and only once per page load
   (cached promise + the CDNs' long-lived immutable cache):
   - ensurePdfLib() is called by SharedUtils.loadPDF() and, for the
     three modules that call PDFLib.* before any loadPDF() (merge-pdf,
     jpg-to-pdf, passport-photo), at the top of their run() — after
     their cheap input validation, so a bad input never triggers a
     download. Every other pdf-lib module reaches it via loadPDF().
   - ensurePdfJs() is called by SharedUtils.extractText() and, for
     pdf-to-jpg (the only module that calls pdfjsLib directly), at the
     top of its run(). The PDF.js worker URL is set here, on load.
   - Image-only tools (compress-image, webp-to-jpg, heic-to-jpg) and
     the word-to-pdf loads pdf-lib on Process;
     protect-pdf loads the encryption fork on Process.
   - If the CDN is unreachable the loader rejects with a plain-English
     message, which the run-button handler shows via SharedUtils.fail()
     — the tool never silently pretends the library is there.
   While a library loads, the status line says so (see ensure* below);
   the run button is disabled during a run so a second click cannot
   start a duplicate load/process.
   ===================================================================== */
var _libPromises={};
function tfhLibError(){var e=new Error(typeof T==='function'?T('libLoadFail'):'Could not load the tool library — check your internet connection and press the tool button again.');e.tfhLibLoad=true;return e}
function tfhLibSettled(err){
  /* The ensure* helpers put "Loading … library…" in the status line;
     when the load settles that line must not keep claiming to load
     (Hacker night 3: reorder-PDF status stuck on Loading forever).
     Failure shows the honest error there too, whichever info line the
     caller also writes; success clears only our own loading text. */
  var st=(typeof $==='function')?$('status'):null;if(!st)return;
  if(err)st.textContent='⚠️ '+err.message;
  else if(/^Loading (PDF|PowerPoint)/.test(st.textContent))st.textContent='';
}
function loadScriptOnce(key,src,integrity){
  if(_libPromises[key])return _libPromises[key];
  if(key==='pdflib'&&window.PDFLib)return _libPromises[key]=Promise.resolve();
  if(key==='pdfjs'&&window.pdfjsLib)return _libPromises[key]=Promise.resolve();
  _libPromises[key]=new Promise(function(res,rej){
    var el=document.createElement('script');el.src=src;el.async=true;
    if(integrity){el.integrity=integrity;el.crossOrigin='anonymous'}
    var settled=false;
    /* A hung CDN connection fires neither load nor error (offline,
       blocked, captive portal) — without a timeout the tool waited
       forever with no error and no retry (Hacker night 3). 20 s is
       generous for a 320–525 KB library on a slow phone connection;
       on timeout the promise and element are dropped so pressing the
       button again really retries. */
    var timer=setTimeout(function(){fail()},20000);
    function fail(){
      if(settled)return;settled=true;clearTimeout(timer);
      delete _libPromises[key];
      if(el.parentNode)el.parentNode.removeChild(el);
      rej(tfhLibError());
    }
    el.onload=function(){if(settled)return;settled=true;clearTimeout(timer);res()};
    el.onerror=function(){fail()};
    document.head.appendChild(el);
  });
  return _libPromises[key];
}
function ensurePdfLib(quiet){
  /* quiet=true for report downloads (Hacker 21 Dec): a PDF-library
     failure there falls back to the complete .txt brief with its own
     toast, so it must never overwrite the calculator/medical status
     with the file-tool "your file was not read yet" error. File tools
     keep the loud status exactly as before. */
  if(window.PDFLib)return Promise.resolve();
  if(!quiet)$('status').textContent='Loading PDF library… first use only — your file stays on your device.';
  return loadScriptOnce('pdflib','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js','sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI').then(function(){if(!window.PDFLib)throw tfhLibError();if(!quiet)tfhLibSettled()}).catch(function(e){if(!quiet)tfhLibSettled(e);throw e});
}
function ensurePdfJs(){
  if(window.pdfjsLib)return Promise.resolve();
  $('status').textContent='Loading PDF reader library… first use only — your file stays on your device.';
  return loadScriptOnce('pdfjs','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e').then(function(){
    if(!window.pdfjsLib)throw tfhLibError();
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    tfhLibSettled();
  }).catch(function(e){tfhLibSettled(e);throw e});
}
/* PptxGenJS (~370 KB) — added 29 Nov 2026 for the PDF-to-PowerPoint
   tool only. Same rule as the PDF libraries: lazy, first use only. */
function ensurePptx(){
  if(window.PptxGenJS)return Promise.resolve();
  $('status').textContent='Loading PowerPoint library… first use only — your file stays on your device.';
  return loadScriptOnce('pptx','https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js','sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ').then(function(){if(!window.PptxGenJS)throw tfhLibError();tfhLibSettled()}).catch(function(e){tfhLibSettled(e);throw e});
}

/* Encryption-capable pdf-lib fork (@cantoo/pdf-lib, MIT) — added
   23 Dec 2026 for Protect PDF only. Upstream pdf-lib cannot encrypt;
   this fork adds AES-256 PDFDocument.encrypt(). Lazy, first use only,
   SRI-pinned. It replaces window.PDFLib with an API-compatible
   superset, so other PDF tools keep working in the same session. */
function ensureEncryptLib(){
  if(window.PDFLib&&window.PDFLib.PDFDocument&&window.PDFLib.PDFDocument.prototype.encrypt)return Promise.resolve();
  $('status').textContent='Loading PDF encryption library… first use only — your file stays on your device.';
  return loadScriptOnce('pdflib-enc','https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.11.1/dist/pdf-lib.min.js','sha384-BcRbGROz3cx4LSKcOw2L5YxAxiJPWIEmXRMrYbXu87aSiU5uMQ4qB9v8FEjrBhhq').then(function(){
    if(!window.PDFLib||!window.PDFLib.PDFDocument.prototype.encrypt)throw tfhLibError();
    tfhLibSettled();
  }).catch(function(e){tfhLibSettled(e);throw e});
}

function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}

/* =====================================================================
   I18N — MULTILANGUAGE SYSTEM (added 29 Nov 2026, Zain's rule).
   English is FIRST and bundled by default below (UI_EN + the English
   TOOL_REGISTRY itself). Every other language lives in a lazy factory
   (UI_PACKS / TOOL_PACKS further down): its dictionary is only built
   the first time a visitor picks that language in the header switcher,
   so the default English page carries no translation weight. All
   translations are bundled locally in this file — nothing is ever
   sent to an external translation service. The visitor's choice is
   remembered in localStorage ('tfh-lang'); English is the default on
   a first visit and there is NO auto-redirect. Urdu sets dir=rtl.
   English slugs, SEO titles and metas NEVER change — only the visible
   UI text, tool titles and descriptions translate. New tools MUST add
   their title/description to every pack before they count as done
   (see the internal builder notes).
   ===================================================================== */
var CUR_LANG='en';
var UI_EN={langLoading:'Loading language…',langLoadFailed:'That language could not be loaded — check your connection and try again.',toolLoading:'Loading this tool…',toolLoadFailed:'This tool could not be loaded — check your connection and tap Try again.',toolRetry:'Try again',shareBlocked:'That app could not open here — the link is copied, paste it in the app.',copyManual:'Automatic copy is blocked here — the text is selected, long-press and tap Copy.',skipToMain:'Skip to main content',insCatSecurity:"Cybersecurity",insCatSurveillance:"Surveillance",insCatRobots:"Robots",blogSearchPh:"Search stories…",blogRss:"RSS feed",blogRssCopied:"RSS link copied — paste in feed reader",blogShare:"Share",blogSave:"Save",blogSaved:"Saved",blogPrint:"Print",blogCopyLink:"Copy link",blogCopied:"Link copied",blogToc:"In this story",blogPrev:"Previous story",blogNext:"Next story",blogAuthorH:"Written by a human, checked like a tool",blogAuthorP:"Miroriva stories are written and edited by our small human team, sourced, and tied to tools you can try on your own device. No copied news, no price predictions, no fake certainty. — Zain, founder",blogNewsH:"One thoughtful email, now and then",blogNewsP:"New guides and future stories, without spam. Email us and we will add you by hand — no account, no tracking pixels.",blogNewsBtn:"Join by email",blogMostRead:"Start here",blogNoResults:"No stories match that search yet.",citeBtn:"Cite this tool",lastUpdated:"Last updated {date}",checkedOn:"Checked on {date}",staleWarn:"Figures last checked on {date} — they may have changed.",privacyFile:"Private by design: your file is not uploaded. It is processed in your browser, on this device — close the tab and it is gone.",privacyFileShort:"Not uploaded — processed on your device.",privacyHealth:"Your values stay in your browser. Nothing you type is sent or stored. This tool does not diagnose. Information only — see a doctor about your own result.",privacyHardware:"Your camera/microphone stream stays on this device and is never sent or stored. A recording or snapshot you choose to make stays in this tab unless you download it.",privacyText:"Your text stays in your browser. Nothing you paste or type is sent anywhere.",privacyCalc:"Your numbers stay in your browser. Nothing you type is sent or stored.",privacyInputs:"Your inputs stay in your browser. Nothing you press or type is sent or stored.",hubUmbrellaTpl:"Umbrella group · {n} tools, counted in the families below",editorialNav:"How we build and check our tools",statusNav:"Status & support",verifyNav:"Verify a report",navHelp:"Help",navAccessibility:"Accessibility",navRequestTool:"Request a tool",navWhatsNew:"What's new",citeNote:"Citing this tool does not make its result medical or financial advice.",cropCap:"This PDF has {total} pages. Crop up to 1,000 pages at a time — type a page range like 1-1000, then run again for the rest.",extractCap:"Only the first 500 pages were scanned — this PDF has {total} pages. Split it into parts to extract images from the rest.",pdfReportTitle:"PDF report",reportIdLabel:"Report ID",checksumLabel:"Checksum (SHA-256, first 16 characters)",aboutLabel:"About Miroriva",contactLabel:"Contact",pdfAbout:"Miroriva is a free collection of online tools. This report was generated in your browser on your device — your data was not uploaded anywhere.",pdfContact:"Questions or a bug to report? Use the Contact page or the Report a Bug button on the tool page.",pdfFallback:"PDF reports are not ready in this language yet, so your report downloaded as a text file instead — the same complete brief, with no missing letters. The PDF version arrives once this language's font is proven.",pdfMaking:"Making your PDF report…",pdfFailed:"The PDF could not be made on this device, so your report downloaded as a text file instead — the same complete brief.",scanForTool:"Scan to open this tool",verifyBtn:"Verify report",verifyClear:"Clear",verifyIntro:"Check a Miroriva report in 3 easy steps.",verifyMatch:"MATCH — report text unchanged",verifyMatchNote:"This checks the text against the checksum on your device. It does not prove who made the report.",verifyNeed:"Paste the report text and enter the checksum first.",verifyNoMatch:"NO MATCH — text or checksum differs",verifyNoMatchNote:"Check the paste is complete and exact, and the checksum is copied correctly. A changed value gives NO MATCH.",verifyPaste:"Paste the full report text here",verifyPrivacy:"Private: nothing leaves your device. There is no server or database of reports.",verifyStep1:"Scan the QR code on the report, or open this page.",verifyStep2:"Paste the full report text (Copy result or the .txt file).",verifyStep3:"Tap Verify. MATCH means the text is unchanged since its checksum was made.",verifyTitle:"Verify this report",generatedOn:"Generated {datetime} on your device. A PDF is harder to change than a text file, but it is not tamper-proof; the report ID and checksum help spot a changed copy.",favTitle:'Favourite tools',recentTitle:'Recently used',frequentTitle:'Frequently used',favAdd:'Add to favourites',favRemove:'Remove from favourites',favAdded:'Added to favourites',favRemoved:'Removed from favourites',clearRecent:'Clear recent',favNote:'Saved on this device only — no account, no tracking.',navAll:'All tools',navAbout:'About',navContact:'Contact',navPrivacy:'Privacy',navTerms:'Terms',navBlog:"Guides",navInsights:"Insights",insTitle:"Miroriva Insights",insDek:"Tech, AI, blockchain and the future — clear articles tied to free tools you can use right away.",insFeatured:"Featured story",insLatest:"Latest articles",insRead:"Read article",insByline:"Miroriva Editorial",insMinRead:"{n} min read",insRelatedTools:"Try the related tools",insMore:"More from Insights",insBack:"← All Insights articles",insCatAI:"Artificial Intelligence",insCatChain:"Blockchain",insCatTech:"Technology",insCatFuture:"Future",insEditorial:"Original articles, checked against sources. No copied news, no price predictions — just clear explanations and tools that run on your device.",insTakeaway:"The short version",insSources:"Sources",insEnglishNote:"This article is currently in English. The page controls are in your language.",blogTitle:"Guides that fix real file problems",blogDek:"Short, practical how-tos tied to the free tools on this site — written in plain words, checked against the real limits, and updated when those limits change.",blogReadGuide:"Read the guide",blogMinRead:"{n} min read",blogUpdated:"Updated",blogByline:"By the Miroriva team",blogEditorial:"How we write these guides: we test each step with the tools on this site, link to the source for every limit we quote, and say plainly when a tool cannot do something. No file you use here is uploaded — tools run in your browser.",blogCatPdf:"PDF help",blogBack:"← All guides",blogToolsH:"Tools used in this guide",blogFaqH:"Frequently asked questions",blogSourcesH:"Sources checked",g1Title:"How to compress a PDF for a job application",g1Dek:"Your CV is ready, the portal says “file too large”, and the deadline is close. Here is how to get under the limit without making your application blurry or unreadable.",g1QuickH:"Quick answer",g1Quick:"Check the exact limit first, then aim about 10% below it — for a 200 KB limit, aim near 180 KB. If your CV was exported from Word or Google Docs, compress that PDF directly and keep the original untouched. If it is a scan or photo of paper, compressing alone rarely helps enough: remove pages you do not need, or re-export from the original document instead of scanning a printout.",g1WhyH:"Why job portals reject your PDF",g1Why:"Portals process thousands of applications, so each upload slot has a hard size cap — commonly 200 KB, 500 KB, 1 MB or 2 MB per file, and sometimes the cap covers all your files together. A typed CV is usually small; the weight almost always comes from a large photo, a designed template background, or scanned certificates saved in colour at high resolution. That is good news: you usually fix one heavy part, not the whole application.",g1TableH:"Pick your target before you compress",g1ColLimit:"Portal limit",g1ColAim:"Aim for",g1ColTool:"Start with",g1Row1:"Strict form or certificate slot",g1Row2:"Common job-portal CV slot",g1Row3:"Email attachment or larger form",g1StepsH:"Step by step",g1S1H:"1. Read the limit exactly",g1S1:"Note three things beside the upload button: the maximum size, the accepted format (usually PDF only), and whether the limit is per file or for all files together. KB and MB are not interchangeable — 1 MB is roughly 1,000 KB, so a 1.2 MB file is six times over a 200 KB limit, not slightly over it.",g1S2H:"2. Find the heavy part",g1S2:"Check each file's size before you combine anything. A CV exported from Word or Google Docs is typically tens to a few hundred KB. Anything over 1 MB is almost certainly a scan, a phone photo, or a template with a full-page background image — that file is the one to fix.",g1S3H:"3. Compress an exported CV",g1S3:"Open the compress tool that matches your limit below, add the PDF, and process it. Your file stays on your device. The tool re-saves the PDF in its most compact form and reports the real before-and-after size — typed text stays sharp and selectable, which matters because many employers' systems read CV text automatically. Download the smaller copy and keep your original as the master.",g1S4H:"4. Handle scans and certificates honestly",g1S4:"A scanned page is a photograph, so compact re-saving can only do so much, and our tool will tell you plainly if the result is still over the limit. What works: delete blank backs and pages the form never asked for, extract only the pages required, or scan again at 200 DPI in grayscale instead of 600 DPI in colour. If several documents must go in one slot, shrink the heavy scan first, then merge — so your CV text stays readable by employer systems.",g1S5H:"5. Check before you submit",g1S5:"Open the compressed file and zoom in. Read the smallest print — phone number, dates, grades, seals — and try selecting a line of CV text with your mouse or finger. If text selects and small print is clear, you are ready. Rename the file professionally, for example firstname-lastname-cv.pdf, then upload the copy, not your only original.",g1WarnH:"Do not print and re-scan your CV",g1Warn:"Printing a typed CV and scanning it back turns readable text into a heavy photograph: the file gets bigger, the text gets softer, and employer systems that read CVs automatically may see a blank page. Always export the PDF directly from Word (File → Save As → PDF) or Google Docs (File → Download → PDF), then compress that file.",g1StillH:"Still too large?",g1Still:"Work in this order, from least to most visible cost: remove pages nobody asked for; replace a huge headshot with a smaller export of the same photo; re-export from the original document with a “minimum size” or “web” preset; split a long bundle into the separate slots the form provides. For email instead of a portal, remember Gmail's limit is 25 MB for all attachments together on a personal account — and a job application should be far below that anyway, so it opens fast for the reader.",g1Faq1Q:"Will compressing make my CV text blurry?",g1Faq1A:"Not for a typed CV. Text in an exported PDF is stored as text, not as a picture, so a compact re-save does not blur it. Photos and scanned pages are where sharpness can drop — which is why step 5 asks you to zoom in and check before submitting.",g1Faq2Q:"What size should I aim for if the portal does not state a limit?",g1Faq2A:"Aim under 200 KB for a text CV and under 1 MB when certificates are included, if quality stays clear. Smaller files upload faster on slow connections and open quickly for the person reading them. Never sacrifice readability just to hit a smaller number nobody asked for.",g1Faq3Q:"Should I send my CV as Word or PDF?",g1Faq3A:"PDF, unless the advert explicitly asks for Word. A PDF looks identical on every device, while a Word file can reflow when fonts differ. Export the PDF from your original document, compress the copy if needed, and keep the Word file as your editable master.",g1Faq4Q:"Are my application files uploaded when I compress them here?",g1Faq4A:"No. The tools on this site run in your browser, so your CV, certificates and ID scans stay on your device. That matters for application documents, which often contain your address, phone number and signature.",g1Src1:"Gmail Help — attachment size limits (personal accounts: 25 MB total)",g1Src2:"Live search results for job-portal PDF limits, checked 19 Dec 2026",navDisclaimer:'Disclaimer',langLabel:'Language',footerTag:'free online tools — PDF, image, calculator, text and more, no signup.',footerNote:'Free tools for everyday jobs.',heroH1:'Every free online tool you need, in one place',heroSub:'Free online tools for everyday jobs — no signup, no upload, your files stay on your device.',searchPh:'Search tools — try “100kb”, “passport”, “merge”…',findBtn:'Find tool',trust:['100% free','No signup','Files stay on your device','Works on mobile'],filterLabel:'Filter by category:',clearFilters:'Clear all',moreFilters:'More filters',allFilters:'All filters',applyBtn:'Apply',chipAll:'All tools',chipPdf:'PDF tools',chipImage:'Image tools',chipConvert:'Converters',chipText:'Text tools',chipCalc:'Calculators',catPdfCompress:'PDF Compress',catPdfConvert:'PDF Convert',catPdfEdit:'PDF Edit',catImageCompress:'Image Compress',catImageResize:'Image Resize',catImageConvert:'Image Convert',catImageEdit:'Image Edit',catLoanFinance:'Loan & Finance',catIncomeTax:'Income & Tax',catSavingInvesting:'Saving & Investing',catStudentEducation:'Student & Education',catHealthFitness:'Health & Fitness',catMath:'Math',catTextTools:'Text Tools',catTimeDate:'Time & Date',catHardwareTests:'Hardware Tests',catMedicalTests:'Medical Tests',catAiWorld:'AI World',catDigitalMoney:'Digital Money & Crypto',hubDigitalMoney:'Digital Money & Crypto',catInternetNetwork:'Internet & Digital Network',hubInternetNetwork:'Internet & Digital Network',hubDigitalAiWorld:'Digital & AI World',catAuthenticity:'Digital Authenticity & Forensics',hubAuthenticity:'Digital Authenticity & Forensics',hubBrowse:"Browse categories",hubOpen:"Open category page",hubTools:"{n} free tools",hubToolOne:"1 free tool",hubCatsIntroTpl:"{n} free tools in {c} categories, all running in your browser — no signup and no upload, so your files and data stay on your device. Tap a tool to start, or tap the star to save it to your favourites.",logoSub:"FREE ONLINE TOOLS",hubStart:"Start with these",hubAll:"All {cat} tools",hubFaq:"Frequently asked questions",hubOther:"Other categories",hubIntroTpl:"{n} free {cat} tools that run in your browser — no signup and no upload, so your files and data stay on your device. Tap a tool to start, or tap the star to save it to your favourites.",hubFaqFreeQ:"Are these {cat} tools really free?",hubFaqFreeA:"Yes. Every tool on this page is free with no signup, no watermark and no daily limit.",hubFaqUploadQ:"Are my files or data uploaded?",hubFaqUploadA:"No. These tools run in your browser on your device, so your files and entries are not sent to a server.",hubFaqMobileQ:"Do these tools work on a phone?",hubFaqMobileA:"Yes. Every tool is built mobile-first and also works on tablet, laptop and desktop, in light or dark mode.",hubBackAll:"← All categories",hubPdf:"PDF Tools",hubImage:"Image Tools",hubFinance:"Finance Calculators",hubHealth:"Health Calculators",hubHardware:"Hardware Tests",hubMedical:"Medical Tests",hubText:"Text Tools",hubMathEdu:"Math & Education",hubAiWorld:"AI World",noResults:'No tools match those filters — clear the filters or try a different search.',howH:'How Miroriva works',howSub:'Most tool sites upload your private files to their servers. We do the opposite wherever the browser can handle it.',steps:[['1 · Pick & drop','Choose a tool and drag your file in — or tap to browse. Nothing is uploaded.'],['2 · Processed on your device','The tool runs right in your browser using standard libraries. Watch the progress bar.'],['3 · Download & done','Save the finished file. Close the tab and nothing of yours remains anywhere.']],sec2H:'Made for real everyday jobs',sec3H:'New free tools added regularly',crumbAll:'← All tools',kwLabel:'This tool helps with:',dropTitle:'Choose your file',dropHint:'or drag & drop here — it stays on your device',uploadBtn:'Choose file',processPrefix:'Process: ',resultH:'Your file is ready',downloadResult:'Download result',againBtn:'Choose another file',resetBtn:'Reset',howToUse:'How to use ',aboutPrefix:'About ',faqPrefix:'Frequently asked questions about ',relatedH:'Related tools',badgeOk:'✓ WORKS IN BROWSER',badgeNew:'NEW',badgePartial:'Limited — check note below',limitTextPdf:'Text PDFs only',limitCheckColumns:'Check columns after',limitRestrictions:'Restrictions only',limitGuideOnly:'Guide only for now',limitBrowserVaries:'Browser support varies',limitTypedOnly:'Typed text only',toolOk:'✓ WORKS FULLY IN YOUR BROWSER',toolNew:'NEW · ✓ WORKS FULLY IN YOUR BROWSER',toolPartial:'PARTIAL — HONEST NOTE BELOW',working:'Working on your device…',addFileFirst:'Add a file first — drag & drop it or tap the box above.',removeBtn:'Remove',phase2:'Guide translation in progress: the headings and controls on this page are translated now; the detailed guide and extra questions below are still in English and will be fully translated in phase 2.',faqFree:['Is this tool free?','Yes — completely free, with no signup and no watermark on the result.'],faqUpload:['Are my files uploaded to a server?','No. This tool runs in your browser, so your file stays on your device and is gone when you close the tab.'],faqCalc:['Are the numbers I type sent anywhere?','No. This calculator runs in your browser, so the numbers you type stay on your device, are not sent or stored, and are gone when you close the tab.'],faqHealth:['Is my health information sent anywhere?','No. The values you type stay in your browser and are not sent or stored; they are gone when you close the tab. This tool gives information only and does not diagnose \u2014 see a doctor about your own result.'],faqText:['Is the text I paste or type sent anywhere?','No. This tool runs in your browser, so your text stays on your device, is not sent or stored, and is gone when you close the tab.'],faqInputs:['Are my inputs sent anywhere?','No. This test runs in your browser, so what you press or type stays on your device, is not sent or stored, and is gone when you close the tab.'],faqHardware:['Is my camera or microphone stream sent anywhere?','No. Your stream stays on this device and is never sent or stored. A recording or snapshot you choose to make stays in this tab unless you download it yourself, and Reset erases it.'],faqMobile:['Does it work on mobile?','Yes. Every tool is built mobile-first and works in a phone browser.'],faqPartial:['What does “partial” mean here?','The file handling and download work in your browser, but this conversion has an honest limit, stated on this page before you upload. The tool tells you exactly what it could and could not do with your file — it never fakes a result.'],gSteps:[['1 · Add your file','Drag & drop or tap the box above.'],['2 · Process','Press the process button and watch the progress bar. Everything happens on your device.'],['3 · Download','Save the result with the Download button shown with it. Check the file size shown before you submit it anywhere.']],nSteps:[['1 · Enter your values','Fill in the boxes above — nothing is uploaded to a server.'],['2 · Set options & run','Choose your options and press the button. Everything happens on your device.'],['3 · Copy, share or download','Read the result on this page, then use the Copy / Share / Print / Download buttons shown with it.']],copyResult:'Copy result',shareLink:'Share tool link',printResult:'Print result',copied:'Copied ✓',linkCopied:'Link copied ✓',printOpening:"Opening print…",printHint:"If no print screen opened, use your browser menu → Print, or tap Download result.",copyFailed:"Copy failed — please copy it manually.",bugReportBtn:'Report a bug',privacyBugH:'Report a bug:',privacyBug:'If you use the Report a bug form, it collects only what you type — your name and email if you give them, the tool or page you were on, what went wrong, and any screenshot or screen recording you choose to attach in your own email app. Send opens your own email app addressed to support@miroriva.com; nothing is uploaded to or stored on this website, and the report is used only to fix the problem you reported.',bugTitle:'Report a bug',bugToolLabel:'Tool',bugPageLabel:'Page',bugNameLabel:'Your name (optional)',bugNamePh:'e.g. Alex — so we can thank you by name',bugEmailLabel:'Your email (optional)',bugEmailHint:'Only if you want a reply when it is fixed.',bugWhatLabel:'What went wrong? *',bugWhatPh:'e.g. The calculator shows the wrong total when I enter 100…',bugWhatErr:'Please tell us what went wrong — one line is enough.',bugTooFast:'That was very fast — please check the form and try again.',bugEmailErr:'Please check your email address — or leave it blank if you do not want a reply.',bugExpectedLabel:'What did you expect to happen? (optional)',bugExpectedPh:'e.g. I expected the total to be $108.88',bugStepsLabel:'Steps to reproduce (optional)',bugStepsPh:'What did you click or type before it went wrong?',bugAttachLabel:'Attach proof',bugAttachBtn:'Attach screenshot or screen recording',bugAttachHint:'JPG, PNG, WebP images or a short video. Your file stays on your device — attach it in your email app after you tap Send.',bugAttachRemove:'Remove',bugDeviceLabel:'Your device and browser (filled in automatically)',bugFormNote:'Nothing is sent through this site — Send opens your own email app with the report filled in.',bugSendBtn:'Send report',bugCancelBtn:'Cancel',bugThanksTitle:'Thank you',bugThanksName:'Thank you, {name} — sorry this went wrong. Once you tap Send in your email app, we will let you know when it is fixed.',bugThanksNoName:'Thank you — sorry this went wrong. Once you tap Send in your email app, we will let you know when it is fixed.',bugNext:'Your email app is open — please attach your screenshot and tap Send. Your report is ready to send; nothing was uploaded to any server.',bugCloseBtn:'Close',bugContactNote:'Found a bug in a tool? Use the “Report a bug” button on any tool page — it already knows which tool you were using.',shareTitle:'Share this tool',copyLink:'Copy link',emailLabel:'Email',closeLabel:'Close',printSaveTitle:'Print / save result',printNow:'Print',downloadSave:'Download / save result',printSaveHint:'Print where it works, or download the result as a file you can save and share. If no print screen opens in this browser, the download still works.',normalLabel:'Normal',highLabel:'High',valuesChecked:'Values checked',withinRange:'Within typical range',outsideRange:'Outside typical range',yourValue:'Your value',convertedValue:'Converted value',optionalLabel:'optional',chooseLabel:'Choose…',txtUploadBtn:'Upload text file (.txt / .md)',txtDropHint:'or drag & drop a .txt or .md file here — it stays on your device',txtLoaded:'Text loaded — check it, then run the tool.',txtBadFile:'That file could not be read as text. Use a .txt or .md file under 5 MB.',medName:'Your name (optional)',medDate:'Report date',medPrivacy:'Name and date stay in your browser. They only appear in your downloaded or printed report if you enter them — never sent or stored.',downloadReport:'Download report',viewReport:'View report',reportDownloaded:'Report downloaded. If your browser blocked it, tap View report, or use Copy / Share above.',nameLabel:'Name',nameNotGiven:'Name not given',dateLabel:'Date',ageLabel:'Age',sexLabel:'Sex',summaryLabel:'Summary',typicalRange:'Typical range',statusLabel:'Status',explanationLabel:'Explanation',generatedWith:'Generated with Miroriva',unitLabel:'Unit',enteredValue:'Entered value',femaleLabel:'Female',maleLabel:'Male',lowLabel:'Low',staleResult:'⚠️ You changed something after the result was made, so the result below is out of date. Press the tool button again to update it before you copy, share, print or download.',libLoadFail:'Could not load the tool library — check your internet connection and press the tool button again. Your file was not read yet, so this does not mean your file is damaged.',medFutureDate:'The report date cannot be in the future — please check the date and try again.',lipidSexNeeded:'HDL healthy level depends on sex: 40 mg/dL or more for males, 50 mg/dL or more for females. Choose Female or Male above so this value can be judged — until then it is not counted as normal or low.',"medNegative": "{name}: the value cannot be below zero.", "wbcDiffSumWarn": "⚠️ The differential percentages you entered add up to {sum}%, but all five shares together should add up to about 100%. Check the numbers against your report — a typing mistake is likely. Each value below is still shown as entered; this is not a diagnosis.", "libRetryThumbs": "Press “Load page thumbnails” to try again.", "monPatternsShown": "Patterns shown: {n} of {total} ({names})", "monPatternsShownSoFar": "Patterns shown so far: {n} of {total}.", "monKeyPatternsViewed": "You viewed the key patterns. Blotches on grey, missing near-black or near-white squares, strong gradient steps, or a long trail behind the moving bar are the faults worth acting on.", "scrScreensShown": "Screens shown: {n} of {total} ({names})", "scrScreensShownSoFar": "Screens shown so far: {n} of {total}.", "scrKeyScreensViewed": "You viewed the key screens. A dot that stayed the wrong colour on every screen is a dead or stuck pixel; glowing corners on black are backlight bleed; a dot that wiped away was dust.", "dpKeyViewed": "You viewed the key colours. A dot that stayed the wrong colour on every screen is a dead or stuck pixel; a dot that wiped away was dust.", "dpShownCount": "Shown {n} of {total} screens.", "dpFaultNote": "A dot that stayed the wrong colour on every screen is a dead or stuck pixel. Before claiming warranty, note its position and photograph it — makers usually allow a small number of faulty pixels, so check their policy.", "dpReliableTip": "For a reliable result, also check black, white, red, green and blue — different faults hide on different colours.", "dpDoneStatus": "Test finished — summary above. Press Start fullscreen test to run it again.", "dpSummaryStatus": "Shown {n} of {total} screens — summary above.", "solarGenWarn": "⚠️ That generation looks too high for a {kw} kW system: {gen} kWh a year is {yield} kWh per kW, while most rooftop systems make about 800–1,700 kWh per kW a year (very sunny places a little more). Check for an extra zero, or a monthly figure entered as yearly. The result below still uses your figure.", "quadLinearNote": "a = 0, so this is a linear equation, not a quadratic: {eq}. Solved below.", "quadLinearStep": "Step by step: x = −c ÷ b = {negc} ÷ {b} = {r}", "quadNoSolution": "No solution: with a = 0 and b = 0 the equation says {c} = 0, which is never true, so no value of x works.", "quadIdentity": "Every value of x works: with a = 0, b = 0 and c = 0 the equation is 0 = 0, true for all x (an identity).", "quadNoSolutionHead": "No solution", "quadIdentityHead": "All x (identity)",lipidSexCheck:'Choose sex to judge',lipidInconsistent:'⚠️ These numbers do not add up: LDL + HDL is more than total cholesterol, which cannot be right. Check for a typing or unit mistake and run again. The values below are shown as entered — this is not a diagnosis.',evDiffHome:'Home vs public difference',evSaveNoneNote:'Home {home} vs public {pub} per charge — the same cost, so charging at home saves nothing on this charge.',evSaveNegativeNote:'Home {home} vs public {pub} per charge — public charging is cheaper here, by {extra} every charge.',wrongFileType:'“{name}” was not added — this tool accepts {types} files only.'};
/* Standalone-layout labels (29 Nov 2026): heading of the bottom guide zone on every tool page, translated for all 25 languages. */
var GUIDE_H={}; /* Stage A: filled by assets/lang/<code>.js */
var DETAILS_H={}; /* Stage A: filled by assets/lang/<code>.js */
var UI_STRINGS={en:UI_EN};
var TOOL_I18N={};
function T(key){var d=UI_STRINGS[CUR_LANG]||UI_EN;return d[key]!==undefined?d[key]:UI_EN[key]}
function toolText(t){if(CUR_LANG==='en')return{title:t.title,desc:t.desc};var pack=TOOL_I18N[CUR_LANG];var e=pack&&pack[t.id];return e?{title:e[0],desc:e[1]}:{title:t.title,desc:t.desc}}
/* Stage A (13 Dec 2026): per-language files in assets/lang/<code>.js,
   loaded only when that language is chosen. CUR_LANG changes only after
   the file has loaded and materialised — never a half-translated page.
   On failure the previous language stays and a clear message shows. */
var TFH_LANG_LOADED={en:1};
var TFH_LANG_PROMISES={};
var TFH_LANG_REQ=0;
function tfhAssetBase(){try{var ss=document.getElementsByTagName('script');for(var i=ss.length-1;i>=0;i--){var src=ss[i].getAttribute('src')||'';var m=src.match(/^(.*assets\/)app-\d+\.js(?:\?.*)?$/);if(m)return m[1];}}catch(e){}return (window.__PAGE_SLUG?'../assets/':'assets/');}
function tfhLangReady(lang){return lang==='en'||!!TFH_LANG_LOADED[lang]||!!(UI_STRINGS[lang]&&TOOL_I18N[lang]&&HOWTO_I18N[lang]);}
function loadLangPack(lang){
  if(lang==='en')return;
  if(UI_PACKS[lang]&&!UI_STRINGS[lang])UI_STRINGS[lang]=UI_PACKS[lang]();
  if(TOOL_PACKS[lang]&&!TOOL_I18N[lang])TOOL_I18N[lang]=TOOL_PACKS[lang]();
  if(HOWTO_PACKS[lang]&&!HOWTO_I18N[lang])HOWTO_I18N[lang]=HOWTO_PACKS[lang]();
}
window.__tfhMaterialiseLang=function(lang){loadLangPack(lang);};
function ensureLangPack(lang){
  if(tfhLangReady(lang)){TFH_LANG_LOADED[lang]=1;return Promise.resolve(true);}
  if(TFH_LANG_PROMISES[lang])return TFH_LANG_PROMISES[lang];
  TFH_LANG_PROMISES[lang]=new Promise(function(resolve){
    var settled=false;
    function done(ok){if(ok)TFH_LANG_LOADED[lang]=1;if(settled)return;settled=true;if(!ok)delete TFH_LANG_PROMISES[lang];resolve(ok);}
    var sc=document.createElement('script');
    sc.src=tfhAssetBase()+'lang/'+lang+'.js';
    sc.async=true;
    sc.onload=function(){done(window.__TFH_LANG_FILE===lang);};
    sc.onerror=function(){done(false);};
    setTimeout(function(){done(false);},15000);
    (document.head||document.documentElement).appendChild(sc);
  });
  return TFH_LANG_PROMISES[lang];
}
function applyLanguageNow(lang,skipRoute){
  if(LANG_LIST.indexOf(lang)<0)lang='en';
  loadLangPack(lang);
  CUR_LANG=lang;
  if(window.__tfhThemeLabel)window.__tfhThemeLabel(lang);
  try{localStorage.setItem('tfh-lang',lang)}catch(e){}
  document.documentElement.lang=lang;
  document.documentElement.dir=RTL_LANGS[lang]?'rtl':'ltr';
  try{var sp=new URLSearchParams(location.search);sp.set('lang',lang);history.replaceState(null,'','?'+sp.toString()+location.hash)}catch(e){}
  var sel=$('langSelect');if(sel)sel.value=lang;
  document.querySelectorAll('[data-i18n]').forEach(function(el){var v=T(el.getAttribute('data-i18n'));if(typeof v==='string')el.textContent=v});
  var h1=$('heroH1');if(h1)h1.innerHTML=T('heroH1');
  var hs=$('heroSub');if(hs)hs.textContent=T('heroSub');
  var s=$('search');if(s){s.setAttribute('aria-label',T('searchPh'));if(window.tfhSearchAnimRefresh){window.tfhSearchAnimRefresh()}else{s.placeholder=T('searchPh')}}
  var fb=$('findBtn');if(fb)fb.textContent=T('findBtn');
  var tr=$('trustRow');if(tr){var items=T('trust');tr.innerHTML=items.map(function(x){return '<span>'+esc(x)+'</span>'}).join('')}
  if(window.updateCatFilterLabels)updateCatFilterLabels();
  var nr=$('noResults');if(nr)nr.textContent=T('noResults');
  var hh=$('howH');if(hh)hh.textContent=T('howH');
  var hsub=$('howSub');if(hsub)hsub.textContent=T('howSub');
  var hsteps=$('homeSteps');if(hsteps)hsteps.innerHTML=T('steps').map(function(st){return '<div class="step"><b>'+esc(st[0])+'</b><p>'+esc(st[1])+'</p></div>'}).join('');
  var s2=$('sec2H');if(s2)s2.textContent=T('sec2H');
  var s3=$('sec3H');if(s3)s3.textContent=T('sec3H');
  var ca=$('crumbAll');if(ca)ca.textContent=T('crumbAll');
  var kl=$('kwLabel');if(kl)kl.textContent=T('kwLabel');
  var dt=$('dropTitle');if(dt)dt.textContent=T('dropTitle');
  var ub=$('uploadBtn');if(ub)ub.textContent=T('uploadBtn');
  var rh=$('resultH');if(rh)rh.textContent=T('resultH');
  var ab=$('againBtn');if(ab)ab.textContent=(typeof cur!=='undefined'&&cur&&cur.noFile)?T('resetBtn'):T('againBtn');
  var rb2=$('resetBtn');if(rb2)rb2.textContent=(typeof cur!=='undefined'&&cur&&cur.noFile)?T('resetBtn'):T('againBtn');
  var dl=$('dlBtn');if(dl&&!dl.getAttribute('href'))dl.textContent=T('downloadResult');
  /* re-render the grid from the current checkbox + search state (ticks and
     search text are left untouched, so both survive a language switch) */
  applyFilters();
  if(window.renderHubTiles)renderHubTiles();
  if(window.tfhSuggestRefresh)window.tfhSuggestRefresh();
  if(!skipRoute)route();
}
function applyLanguage(lang,skipRoute){
  if(LANG_LIST.indexOf(lang)<0)lang='en';
  if(tfhLangReady(lang)){TFH_LANG_REQ++;applyLanguageNow(lang,skipRoute);return;}
  var req=++TFH_LANG_REQ;
  var sel=$('langSelect');
  if(sel){sel.value=lang;sel.disabled=true;sel.setAttribute('aria-busy','true');}
  try{if(window.tfhToast)tfhToast(T('langLoading'),4000,'info');}catch(e){}
  ensureLangPack(lang).then(function(ok){
    if(req!==TFH_LANG_REQ)return;
    if(sel){sel.disabled=false;sel.removeAttribute('aria-busy');}
    if(!ok){if(sel)sel.value=CUR_LANG;try{if(window.tfhToast)tfhToast(T('langLoadFailed'),6000,'error');}catch(e){}return;}
    /* skipRoute is only safe when synchronous (init, route() follows).
       After an async load the current view must re-render translated. */
    applyLanguageNow(lang,false);
  });
}
function seoFor(id){if(CUR_LANG==='en')return null;var s=SEO_I18N[id];return s?s[CUR_LANG]||null:null}
function initI18n(){
  var saved='en';
  try{var q=new URLSearchParams(location.search).get('lang');if(q&&LANG_LIST.indexOf(q)>=0)saved=q;else saved=localStorage.getItem('tfh-lang')||'en'}catch(e){}
  var sel=$('langSelect');
  if(sel)sel.addEventListener('change',function(){applyLanguage(this.value)});
  if(saved!=='en')applyLanguage(saved,true);else{CUR_LANG='en';if(sel)sel.value='en'}
}

/* ---- Lazy language packs: each factory runs ONLY when its language is first selected. ---- */
var HOWTO_I18N={};
function U(o){return Object.assign({},UI_EN,o)}
/* Stage A (13 Dec 2026): translation packs live in assets/lang/<code>.js,
   loaded only when that language is chosen. These stubs keep every pack
   name defined in the English core; a language file redeclares its packs
   with that language only and materialises them immediately on load. */
var UI_PACKS={};
var UI_PACKS2={};
var UI_PACKS3={};
var UI_PACKS4={};
var UI_PACKS5={};
var UI_T8={};
var UI_T9={};
var UI_T10={};
var UI_T11={};
var UI_T12={};
var UI_T13={};
var T11_TITLES={};
var SEO_I18N={};
var T32_I18N={};
var T35_I18N={};
var T38_I18N={};
var T41_I18N={};
var T44_I18N={};
var T47_I18N={};
var T50_I18N={};
var T53_I18N={};
var T56_I18N={};
var T59_I18N={};
var T62_I18N={};
var T1113_I18N={};
var PHASE2_HOWTO={};
var PHASE2_SEO={};
var T1416_I18N={};
var T1719_I18N={};
var PHASE2_HOWTO2={};
var PHASE2_SEO2={};
var PHASE2_HOWTO3={};
var PHASE2_SEO3={};
var PHASE2_HOWTO4={};
var PHASE2_SEO4={};
var PHASE2_HOWTO5A={};
var PHASE2_SEO5A={};
var PHASE2_HOWTO5B={};
var PHASE2_SEO5B={};
var PHASE2_HOWTO5C={};
var PHASE2_SEO5C={};
var PHASE2_HOWTO6A={};
var PHASE2_SEO6A={};
var PHASE2_HOWTO6B={};
var PHASE2_SEO6B={};
var PHASE2_HOWTO6C={};
var PHASE2_SEO6C={};
var PHASE2_HOWTO7A={};
var PHASE2_SEO7A={};
var PHASE2_HOWTO7B={};
var PHASE2_SEO7B={};
var PHASE2_HOWTO7C={};
var PHASE2_SEO7C={};
var PHASE2_HOWTO8A={};
var PHASE2_SEO8A={};
var PHASE2_HOWTO8B={};
var PHASE2_SEO8B={};
var PHASE2_HOWTO8C={};
var PHASE2_SEO8C={};
var PHASE2_HOWTO9={};
var PHASE2_SEO9={};
var T62_HOWTO={};
var T62_SEO={};
var T65_I18N={};
var T65_HOWTO={};
var T65_SEO={};
var T68_I18N={};
var T68_HOWTO={};
var T68_SEO={};
var T73_I18N={};
var T73_HOWTO={};
var T73_SEO={};
var T78_I18N={};
var T78_HOWTO={};
var T78_SEO={};
var PHASE2_HOWTO10={};
var PHASE2_SEO10={};
var T81_I18N={};
var T81_HOWTO={};
var T81_SEO={};
var T86_I18N={};
var T86_HOWTO={};
var T86_SEO={};
var T91_I18N={};
var T91_HOWTO={};
var T91_SEO={};
var T96_I18N={};
var T96_HOWTO={};
var T96_SEO={};
var T97_I18N={};
var T97_HOWTO={};
var T97_SEO={};
var UI_T14={};
var T98_I18N={};
var T98_HOWTO={};
var T98_SEO={};
var T99_I18N={};
var T99_HOWTO={};
var T99_SEO={};
var UI_T15={};
var UI_T16={};
var UI_T17={};
var UI_T18={};
var T100_I18N={};
var T100_HOWTO={};
var T100_SEO={};
var T101_I18N={};
var T101_HOWTO={};
var T101_SEO={};
var UI_T19={};
var T102_I18N={};
var T102_HOWTO={};
var T102_SEO={};
var T103_I18N={};
var T103_HOWTO={};
var T103_SEO={};
var UI_T20={};
var T104_I18N={};
var T104_HOWTO={};
var T104_SEO={};
var T105_I18N={};
var T105_HOWTO={};
var T105_SEO={};
var T106_I18N={};
var T106_HOWTO={};
var T106_SEO={};
var UI_T21={};
var UI_P0={};
var UI_QA6={};
var T107_I18N={};
var T107_HOWTO={};
var T107_SEO={};
var UI_T22={};
var T108_I18N={};
var T108_HOWTO={};
var T108_SEO={};
var B1FIN_HOWTO={};
var B1FIN_SEO={};
var UI_B1FIN={};
var UI_INS={};
var B2RET_HOWTO={};
var B2RET_SEO={};
var B5EDU_HOWTO={};
var B5EDU_SEO={};
var B4FILE_HOWTO={};
var B4FILE_SEO={};
var B3WOM_HOWTO={};
var B3WOM_SEO={};
var T109_I18N={};
var T109_HOWTO={};
var T109_SEO={};
var T110_I18N={};
var T110_HOWTO={};
var T110_SEO={};
var T111_I18N={};
var T111_HOWTO={};
var T111_SEO={};
var T112_I18N={};
var T112_HOWTO={};
var T112_SEO={};
var T113_I18N={};
var T113_HOWTO={};
var T113_SEO={};
var T114_I18N={};
var T114_HOWTO={};
var T114_SEO={};
var T115_I18N={};
var T115_HOWTO={};
var T115_SEO={};
var T116_I18N={};
var T116_HOWTO={};
var T116_SEO={};

var RTL_LANGS={ur:1,ar:1,fa:1};
var LANG_LIST=['en','es','hi','zh','ar','pt','bn','ru','ja','de','fr','ur','id','tr','it','nl','ko','vi','th','pl','fa','ta','te','mr','gu'];
var TOP10_IDS={'compress-pdf':1,'merge-pdf':1,'jpg-to-pdf':1,'pdf-to-word':1,'extract-pages':1,'compress-image':1,'passport-photo':1,'pdf-to-excel':1,'unlock-pdf':1,'rotate-pdf':1};
/* HOWTO packs: fully translated guide for homepage + top 10 tools — built from each language's own translated UI strings + the tool's translated description, so no English body text is shown for the top 10. Tools 11-31 keep English detailed guides under the translated phase-2 notice. */
var HOWTO_PACKS={};
LANG_LIST.forEach(function(l){if(l==='en')return;HOWTO_PACKS[l]=function(){var out={};TOP10_IDS&&Object.keys(TOP10_IDS).forEach(function(id){var tt=(TOOL_I18N[l]&&TOOL_I18N[l][id])||null;var d=(UI_STRINGS[l]||UI_EN);out[id]={howto:'<p>'+esc(tt?tt[1]:'')+'</p><p>'+esc(d.howSub)+'</p>',faqs:[]}});return out}});

/* Titles for tools 11-31 (ids in registry order) in the 9 spec languages; desc falls back to the phase-2 pattern: title translated now, full description translation is phase 2 for these tools in these packs. */
var T11_IDS=['reduce-pdf-500kb','word-to-pdf','pdf-table-to-excel','compress-pdf-200kb','pdf-to-jpg','heic-to-jpg','extract-text-scanned-pdf','add-page-numbers','protect-pdf','handwritten-pdf-to-word','webp-to-jpg','delete-pages','sign-pdf','redact-pdf','pdf-to-pptx','compress-png-100kb','resize-instagram','remove-duplicate-lines','character-counter','loan-emi','percentage-decrease'];
var SEO_HOME={};
var TOOL_PACKS={};
LANG_LIST.forEach(function(l){if(l==="en")return;TOOL_PACKS[l]=function(){var out={};var s=SEO_I18N;Object.keys(s).forEach(function(id){if(id==="__home__")return;var e=s[id][l];if(e)out[id]=[e.title,e.meta]});var tt=T11_TITLES[l];if(tt)T11_IDS.forEach(function(id,i){if(!out[id])out[id]=[tt[i],tt[i]+"."]});return out}});

/* =====================================================================
   PHASE 2 — DAY 1 (3 Dec 2026): tools #11–#13 (reduce-pdf-500kb,
   word-to-pdf, pdf-table-to-excel) fully translated. Additive only,
   the same merge pattern as T32_I18N/T35_I18N/T38_I18N/T41_I18N:
   (1) title + description for the 16 languages that had none,
   (2) translated how-to + FAQs for all 24 non-English languages,
   merged into HOWTO_PACKS, (3) translated SEO for all 24 languages,
   merged into SEO_I18N. English content is untouched; tools 14–40
   are untouched. openTool() skips the phase-2 notice for PHASE2_DONE
   tools and shows their translated guide + FAQs instead.
   ===================================================================== */
var PHASE2_DONE={'reduce-pdf-500kb':1,'word-to-pdf':1,'pdf-table-to-excel':1};
Object.assign(PHASE2_DONE,{'compress-pdf-200kb':1,'pdf-to-jpg':1,'heic-to-jpg':1});
Object.assign(PHASE2_DONE,{'extract-text-scanned-pdf':1,'add-page-numbers':1,'protect-pdf':1});
Object.assign(PHASE2_DONE,{'handwritten-pdf-to-word':1,'webp-to-jpg':1,'delete-pages':1});
Object.assign(PHASE2_DONE,{'sign-pdf':1});
Object.assign(PHASE2_DONE,{'redact-pdf':1});
Object.assign(PHASE2_DONE,{'pdf-to-pptx':1});
Object.assign(PHASE2_DONE,{'compress-png-100kb':1});
Object.assign(PHASE2_DONE,{'resize-instagram':1});
Object.assign(PHASE2_DONE,{'remove-duplicate-lines':1});
Object.assign(PHASE2_DONE,{'character-counter':1});
Object.assign(PHASE2_DONE,{'loan-emi':1});
Object.assign(PHASE2_DONE,{'percentage-decrease':1});
Object.assign(PHASE2_DONE,{'paycheck-calculator':1});
Object.assign(PHASE2_DONE,{'bmr-calculator':1});
Object.assign(PHASE2_DONE,{'tdee-calculator':1});
Object.assign(PHASE2_DONE,{'compress-image-20kb':1,'compress-image-50kb':1,'compress-image-200kb':1});
Object.assign(PHASE2_DONE,{'running-pace-calculator':1,'sales-tax-calculator':1,'roi-calculator':1});
Object.assign(PHASE2_DONE,{'profit-margin-calculator':1,'investment-calculator':1,'hourly-wage-to-salary-calculator':1});
Object.assign(PHASE2_DONE,{'keyboard-test-online':1,'cbc-report-normal-range-checker':1,'dead-pixel-test-online':1,'blood-pressure-checker-by-age':1,'mouse-test-online':1});var NEW_NOTE={en:"<strong>New tool:</strong> Free to use — no signup, and your files stay on your device."};
Object.assign(PHASE2_DONE,{'microphone-test-online':1,'webcam-test-online':1,'fasting-blood-sugar-normal-range-checker':1,'touch-screen-test-online':1,'speaker-test-online-left-right':1});
Object.assign(PHASE2_DONE,{'split-bill-calculator':1,'merge-pdf-for-visa-application':1,'split-pdf-every-page-online-free':1});
Object.assign(PHASE2_DONE,{'salary-take-home-uk':1,'simple-interest':1,'credit-card-payoff':1});
Object.assign(PHASE2_DONE,{'headphone-test-online':1,'hba1c-calculator-average-blood-sugar':1,'gamepad-test-online':1,'blood-pressure-category-calculator':1,'clicks-per-second-test':1});
Object.assign(PHASE2_DONE,{'hemoglobin-normal-range-checker':1,'lipid-profile-normal-range-checker':1,'egfr-calculator-creatinine':1,'thyroid-tsh-normal-range-checker':1,'liver-function-test-normal-range-checker':1});
Object.assign(PHASE2_DONE,{'compress-pdf-1mb':1,'resize-linkedin':1,'heart-rate-zone-calculator':1,'ev-charging-cost-calculator':1,'jpg-to-webp':1});
Object.assign(PHASE2_DONE,{'responsive-design-tester-online':1,'screen-size-tester-online':1,'website-screen-resolution-tester':1,'viewport-size-checker-online':1,'tv-screen-size-calculator':1});
Object.assign(PHASE2_DONE,{'act-score-calculator':1,'quadratic-equation-solver':1,'heic-to-png-converter':1,'solar-panel-savings-calculator':1,'pythagorean-theorem-calculator':1});
Object.assign(PHASE2_DONE,{'monitor-test-online':1,'wbc-count-normal-range-calculator':1,'screen-test-online':1,'platelet-count-normal-range-checker':1,'keyboard-tester-online-free':1});
Object.assign(PHASE2_DONE,{'reorder-pdf-pages-online-free':1,'add-watermark-to-pdf-online-free':1});
Object.assign(PHASE2_DONE,{'anemia-hemoglobin-checker':1,'check-keyboard-keys-online':1,'hba1c-to-blood-sugar-converter':1,'mouse-click-test-cps':1,'a1c-calculator-estimated-average-glucose':1});
Object.assign(PHASE2_DONE,{'ai-token-counter':1,'tokens-to-words-converter':1,'ai-api-pricing-calculator':1,'chatgpt-token-counter':1});
Object.assign(PHASE2_DONE,{ 'multi-touch-test-online':1, 'hemoglobin-a1c-converter-mmol-mol':1, 'controller-test-online':1, 'blood-sugar-converter-mg-dl-to-mmol':1, 'printer-test-page':1});
Object.assign(PHASE2_DONE,{ 'pdf-to-png-converter-online-free':1, 'crop-pdf-online-free':1, 'extract-images-from-pdf-online-free':1, 'passport-photo-maker-2x2-inch':1, 'resize-image-for-whatsapp-dp':1});
Object.assign(PHASE2_DONE,{ 'context-window-calculator':1, 'claude-token-counter':1 });
Object.assign(PHASE2_DONE,{ 'ai-subscription-comparison':1, 'ai-image-generation-cost-calculator':1 });
Object.assign(PHASE2_DONE,{ 'bitcoin-wallet-address-validator':1, 'subnet-calculator':1 });
Object.assign(PHASE2_DONE,{'check-if-pdf-was-edited':1});
Object.assign(PHASE2_DONE,{ 'mean-arterial-pressure-calculator':1, 'color-printer-test-page':1, 'pulse-pressure-calculator':1, 'device-info-online':1, 'blood-pressure-chart-by-age-calculator':1});
Object.assign(PHASE2_DONE,{'student-loan-payoff':1,'debt-payoff-snowball':1,'car-loan':1,'mortgage-affordability':1,'rent-vs-buy':1,'mortgage-refinance':1});
Object.assign(PHASE2_DONE,{'retirement-calculator':1,'401k-calculator':1,'income-tax-calculator':1});
Object.assign(PHASE2_DONE,{'final-grade-calculator':1,'high-school-gpa-calculator':1,'work-hours-calculator':1});
Object.assign(PHASE2_DONE,{'split-pdf-by-size':1,'compress-pdf-50kb':1,'remove-background':1,'image-to-text':1});
Object.assign(PHASE2_DONE,{'pregnancy-due-date':1,'weeks-pregnant-calculator':1,'ovulation-calculator':1,'period-calculator':1,'sleep-calculator':1});
Object.assign(PHASE2_DONE,{ 'avif-to-jpg':1, 'image-to-pdf':1, 'png-to-jpg':1, 'loan-payoff-calculator':1, 'pension-calculator-uk':1});
Object.assign(PHASE2_DONE,{ 'ldl-cholesterol-calculator':1, 'screen-resolution-checker':1, 'creatinine-clearance-calculator':1, 'refresh-rate-test-online':1, 'vitamin-d-level-checker':1});
Object.assign(PHASE2_DONE,{ 'fps-test-online':1, 'vitamin-b12-normal-range-checker':1, 'battery-test-online-laptop':1, 'iron-ferritin-normal-range-checker':1, 'double-click-test-mouse':1});
Object.assign(PHASE2_DONE,{ 'freelance-rate-calculator':1, 'overtime-pay-calculator':1, 'inflation-calculator':1, 'business-days-calculator':1, 'water-intake-calculator':1});
Object.assign(PHASE2_DONE,{ 'uric-acid-normal-range-checker':1, 'scroll-wheel-test':1, 'bilirubin-normal-range-checker':1, 'key-rollover-test':1, 'crp-normal-range-checker':1});
Object.assign(PHASE2_DONE,{ '1099-tax-calculator':1, 'daily-calorie-calculator-for-weight-loss':1, 'glp-1-weight-loss-calculator':1, 'protein-intake-calculator':1, '50-30-20-budget-calculator':1});
Object.assign(PHASE2_DONE,{ 'microphone-test-online-free-no-download':1, 'psa-normal-range-by-age':1, 'webcam-test-online-free-no-signup':1, 'calcium-normal-range-checker':1, 'speaker-test-stereo-left-right-online':1});
Object.assign(PHASE2_DONE,{ 'savings-goal-calculator':1, 'roth-ira-calculator':1, 'email-header-analyzer':1, 'ai-metadata-checker':1, 'exif-viewer-online':1});


/* =====================================================================
   BLOCK 4 — SharedUtils: the single home for everything tools share.
   File state, drag-and-drop, progress, result/download, PDF + image
   helpers. Tool modules call these; they never re-implement them.
   ===================================================================== */
var SharedUtils={
  files:[],
  _dlUrl:null,_extraUrls:[],_prevUrls:[],
  fmt:function(b){return b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB'},
  /* Stale-result guard (14 Dec 2026, Real-User Hacker night 1): once a
     result exists (done()), ANY later change to an input, option or
     file marks it out of date — visible warning banner + status, and
     copy/share/print/download of the stale result disabled — until the
     tool is run again. Shared once here so medical briefs, calculators
     and file tools all behave the same; a careless visitor can no
     longer download/share the previous run's brief or file by mistake. */
  _resultLive:false,_stale:false,_suppressStale:false,
  _showReset:function(show){
    var rb=$('resetBtn');if(!rb)return;
    rb.style.display=show?'inline-block':'none';
    rb.textContent=(typeof cur!=='undefined'&&cur&&cur.noFile)?T('resetBtn'):T('againBtn');
  },
  _clearStale:function(){
    SharedUtils._stale=false;
    document.querySelectorAll('.tfhStale').forEach(function(el){el.remove()});
    var d=$('dlBtn');
    if(d){d.removeAttribute('aria-disabled');d.removeAttribute('tabindex')}
  },
  markStale:function(){
    if(!SharedUtils._resultLive||SharedUtils._stale||SharedUtils._suppressStale)return;
    SharedUtils._stale=true;
    var msg=T('staleResult');
    var st=$('status');if(st)st.textContent=msg;
    /* Banner directly above each on-page result and above the download
       box, so the warning sits with the stale result wherever it is. */
    function banner(){
      var b=document.createElement('div');
      b.className='alertBox tfhStale';b.setAttribute('role','alert');
      b.textContent=msg;return b;
    }
    var ctl=$('tControls'),placed=false;
    if(ctl)ctl.querySelectorAll('div[id$="Out"]').forEach(function(el){
      if(el.innerHTML.trim()){el.insertBefore(banner(),el.firstChild);placed=true}
    });
    var rb=$('resultBox');
    if(rb&&rb.classList.contains('show')&&rb.parentNode)rb.parentNode.insertBefore(banner(),rb);
    else if(!placed&&rb&&rb.parentNode)rb.parentNode.insertBefore(banner(),rb);
    /* Disable every action that would copy/share/print/download the
       stale result. Reset / Upload-another stays usable. */
    document.querySelectorAll('#tControls div[id$="Out"] button, #extraDl button').forEach(function(b){b.disabled=true});
    document.querySelectorAll('#tControls div[id$="Out"] a[download], #extraDl a').forEach(function(a){
      a.setAttribute('aria-disabled','true');a.setAttribute('tabindex','-1');
    });
    var d=$('dlBtn');
    if(d&&d.getAttribute('href')){d.setAttribute('aria-disabled','true');d.setAttribute('tabindex','-1')}
    SharedUtils._showReset(true);
  },
  /* — file list UI — */
  renderFiles:function(){
    $('fileList').innerHTML=SharedUtils.files.map(function(f,i){return '<div class="fileRow"><span>📄 '+esc(f.name)+' <span style="color:var(--muted)">('+SharedUtils.fmt(f.size)+')</span></span><button onclick="removeFile('+i+')">'+esc(typeof T==='function'?T('removeBtn'):'Remove')+'</button></div>'}).join('');
  },
  addFiles:function(list){
    var msgs=[];var accepted=0;var hadFiles=SharedUtils.files.length;
    var multi=!(cur&&!cur.multiple);
    var totalSize=SharedUtils.files.reduce(function(a,f){return a+f.size},0);
    var countCapped=false,totalCapped=false;
    for(var i=0;i<list.length;i++){
      var f=list[i];
      if(f.size>104857600){msgs.push('“'+f.name+'” is larger than the 100 MB limit and was not added.');continue}
      if(cur&&cur.accept){
        var exts=cur.accept.split(',').map(function(s){return s.trim().toLowerCase()}).filter(Boolean);
        var dot=f.name.lastIndexOf('.');
        var ext=dot>=0?f.name.slice(dot).toLowerCase():'';
        var mimeOk=!!f.type&&exts.some(function(e){return e.indexOf('/')>0&&(e===f.type.toLowerCase()||(e.slice(-2)==='/*'&&f.type.toLowerCase().indexOf(e.slice(0,-1))===0))});
        if(exts.indexOf(ext)<0&&!mimeOk){var seen={},types=exts.filter(function(e){return e.charAt(0)==='.'}).map(function(e){return e.slice(1).toUpperCase()}).filter(function(t){return t&&!seen[t]&&(seen[t]=1)}).join('/');if(!types)types=exts.map(function(e){return e.replace(/\/.*$/,'').toUpperCase()}).filter(function(t){return t&&!seen[t]&&(seen[t]=1)}).join('/');msgs.push(T('wrongFileType').replace('{name}',f.name).replace('{types}',types));continue}
      }
      if(multi&&SharedUtils.files.length>=50){
        if(!countCapped){msgs.push('Only 50 files can be added at a time (200 MB in total) — extra files were not added.');countCapped=true}
        continue;
      }
      if(multi&&totalSize+f.size>209715200){
        if(!totalCapped){msgs.push('“'+f.name+'” was not added — files together must total at most 200 MB (and at most 50 files).');totalCapped=true}
        continue;
      }
      SharedUtils.files.push(f);totalSize+=f.size;accepted++;
    }
    if(cur&&!cur.multiple&&SharedUtils.files.length>1){
      /* Newest valid file wins (26 Dec 2026): adding a second file to
         a one-file tool replaces the first instead of silently
         keeping it — the visitor's latest choice is the intent. */
      SharedUtils.files=SharedUtils.files.slice(-1);
      msgs.push(hadFiles&&accepted===1
        ? 'This tool works on one file at a time — your new file replaced the previous one.'
        : 'This tool works on one file at a time — only the last file was kept.');
    }
    SharedUtils.renderFiles();
    if(msgs.length)$('status').textContent='⚠️ '+msgs.join(' ');
    /* A changed file list after a result makes that result stale;
       a rejected file (or files waiting with no result yet) must
       always leave a visible Reset / Upload-another-file button. */
    if(SharedUtils._resultLive)SharedUtils.markStale();
    else if(SharedUtils.files.length)SharedUtils._showReset(true);
  },
  /* Full clear (10 Dec 2026, Zain's Reset rule): files, hidden file
     input, download links, progress, status, result text/box, AND
     every input in the tool back to empty or its default value —
     text, number, date, time, select, slider, checkbox, radio and
     textarea alike. Output areas rendered inside the controls and
     preview canvases are cleared too. Shared once, so every tool's
     Reset / Upload-another-file button behaves the same. */
  reset:function(){
    SharedUtils._resultLive=false;SharedUtils._resultAt=0;SharedUtils._clearStale();SharedUtils._showReset(false);
    /* Hacker 21 Dec: Reset must leave no downloadable report behind. */
    if(typeof TFH_REPORT!=='undefined'){for(var _rk in TFH_REPORT)delete TFH_REPORT[_rk]}
    if(typeof TFH_RECEIPT!=='undefined'){for(var _rc in TFH_RECEIPT)delete TFH_RECEIPT[_rc]}
    SharedUtils.files=[];SharedUtils.renderFiles();
    var fi=$('fileInput');if(fi)fi.value='';
    if(SharedUtils._dlUrl){URL.revokeObjectURL(SharedUtils._dlUrl);SharedUtils._dlUrl=null}
    SharedUtils._extraUrls.forEach(function(u){URL.revokeObjectURL(u)});SharedUtils._extraUrls=[];
    if(SharedUtils._prevUrls){SharedUtils._prevUrls.forEach(function(u){URL.revokeObjectURL(u)});SharedUtils._prevUrls=[]}
    var d=$('dlBtn');d.removeAttribute('href');d.removeAttribute('download');
    $('extraDl').innerHTML='';$('prog').style.display='none';$('progBar').style.width='0';$('status').textContent='';
    $('resultInfo').textContent='';$('resultBox').classList.remove('show');
    if(typeof TFH_RESULT_TEXT!=='undefined'){for(var rk in TFH_RESULT_TEXT)delete TFH_RESULT_TEXT[rk]}
    var ctl=$('tControls');
    if(ctl){
      var fields=ctl.querySelectorAll('input,select,textarea');
      fields.forEach(function(el){
        var type=(el.type||'').toLowerCase();
        if(type==='checkbox'||type==='radio')el.checked=el.defaultChecked;
        else if(type==='file')el.value='';
        else if(el.tagName==='SELECT'){
          var idx=0;
          for(var i=0;i<el.options.length;i++){if(el.options[i].defaultSelected){idx=i;break}}
          el.selectedIndex=idx;
        }
        else el.value=el.defaultValue||'';
      });
      /* Let live-updating tools (character counter, mode switchers)
         return to their starting state with the cleared values. */
      SharedUtils._suppressStale=true;
      fields.forEach(function(el){
        try{el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}
      });
      SharedUtils._suppressStale=false;
      ctl.querySelectorAll('div[id$="Out"],#ccStats,#ccBars,p[id$="Stats"]').forEach(function(el){el.innerHTML=''});
      ctl.querySelectorAll('canvas').forEach(function(cv){
        try{var cx=cv.getContext&&cv.getContext('2d');if(cx)cx.clearRect(0,0,cv.width,cv.height)}catch(e){}
      });
      /* Hacker Night 7: live-result tools repaint their starting state
         (character counter back to zero counts) after the clear above,
         instead of leaving a blank stats area. Suppressed, so Reset
         itself stays hidden until the visitor types again. */
      SharedUtils._suppressStale=true;
      fields.forEach(function(el){
        try{el.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}
      });
      SharedUtils._suppressStale=false;
    }
  },
  /* — progress + result / download — */
  setProg:function(p){$('prog').style.display='block';$('progBar').style.width=p+'%'},
  done:function(blob,name,info){
    SharedUtils._clearStale();SharedUtils._resultLive=true;SharedUtils._resultAt=Date.now();SharedUtils._showReset(false);
    var url=URL.createObjectURL(blob);var d=$('dlBtn');
    if(SharedUtils._dlUrl)URL.revokeObjectURL(SharedUtils._dlUrl);
    SharedUtils._dlUrl=url;d.href=url;d.setAttribute('download',tfhSafeDownloadName(name));
    $('resultInfo').textContent=info;$('resultBox').classList.add('show');SharedUtils.setProg(100);
    /* Calculators put their result on the page (the download is only a
       report of it), so the file-ready heading and the size/download
       status do not apply to them; file tools keep both exactly as before. */
    var isCalc=!!(cur&&['loan-finance','income-tax','saving-investing','student-education','health-fitness','math','time-date','hardware-tests','medical-tests','digital-authenticity-forensics','ai-world','digital-money-crypto','internet-network'].indexOf(cur.cat)>-1),rh=$('resultH');
    if(rh)rh.style.display=isCalc?'none':'';
    $('status').textContent=isCalc?'Done — your result is above.':'Done — check the size, then download.';
    /* PDF downloads (Zain rule, class sweep 21 Dec 2026): every
       result-report .txt becomes a branded PDF via TFH_REPORT +
       dlBtn interceptor — calculators (projection profile) AND
       hardware/AI/crypto/network/authenticity/character-counter
       (proof profile). Real file-output tools (converted files,
       dedupe/extract/image-to-text .txt) keep their real file.
       Medical tools set their own TFH_REPORT and are never
       overwritten; an explicit proof report (Refresh Rate) is
       kept as wired by its tool. Non-Latin languages keep the
       complete .txt inside tfhDownloadReport until fonts prove. */
    if(cur&&tfhReportProfileFor(cur)&&/\.txt$/i.test(name)&&blob&&blob.type==='text/plain'
       &&typeof TFH_REPORT!=='undefined'&&TFH_REPORT[cur.id]&&(TFH_REPORT[cur.id].pdf||TFH_REPORT[cur.id]._explicit)){
      /* Explicit/own report already wired: still label the button
         as the PDF report it will download. */
      d.textContent=T('downloadReport');
      d.setAttribute('download',tfhSafeDownloadName(name.replace(/\.txt$/i,'')+'.pdf'));
    }else if(cur&&tfhReportProfileFor(cur)&&/\.txt$/i.test(name)&&blob&&blob.type==='text/plain'){
      var _cur=cur,_name=name,_info=info;
      blob.text().then(function(txt){
        if(!SharedUtils._resultLive||cur!==_cur)return; /* reset/error won the race */
        if(typeof TFH_REPORT!=='undefined'&&TFH_REPORT[_cur.id]&&TFH_REPORT[_cur.id]._explicit)return;
        TFH_REPORT[_cur.id]=tfhBuildReportFromText(_cur,txt,_name,_info);
        var dd=$('dlBtn');if(dd&&SharedUtils._resultLive){dd.textContent=T('downloadReport');dd.setAttribute('download',tfhSafeDownloadName(_name.replace(/\.txt$/i,'')+'.pdf'));}
      }).catch(function(){});
    }
    SharedUtils._offerReceipt(blob,name,info);
  },
  /* Profile C: secondary receipt button for real file tools only.
     Primary converted download above is untouched and never blocked. */
  _offerReceipt:function(blob,name,info){
    try{
      if(!cur||cur.noFile||!SharedUtils.files||!SharedUtils.files.length||!blob)return;
      if(['loan-finance','income-tax','saving-investing','student-education','health-fitness','math','time-date','hardware-tests','medical-tests'].indexOf(cur.cat)>-1)return;
      var before=SharedUtils.files.reduce(function(a,f){return a+f.size},0);
      var title=toolText(cur).title,url=tfhToolLink(cur.slug);
      var beforeName=SharedUtils.files[0].name+(SharedUtils.files.length>1?' (+'+(SharedUtils.files.length-1)+' more)':'');
      var text='Miroriva — '+title+'\n'+url+'\n\n'+T('summaryLabel')+': '+info+
        '\nBefore: '+beforeName+' — '+SharedUtils.fmt(before)+
        '\nAfter: '+name+' — '+SharedUtils.fmt(blob.size)+
        '\n\n'+T('generatedWith')+' — '+url;
      TFH_RECEIPT[cur.id]={text:text,filename:name.replace(/\.[^.]+$/,'')+'-receipt.txt',
        msg:T('reportDownloaded'),
        receipt:{title:title,url:url,category:/^pdf-/.test(cur.cat)?'PDF Tools':/^image-/.test(cur.cat)?'Image Tools':cur.cat,info:info,
          beforeName:beforeName,beforeBytes:before,beforeLabel:SharedUtils.fmt(before),
          afterName:name,afterBytes:blob.size,afterLabel:SharedUtils.fmt(blob.size),
          meta:{tier:'free',coBrand:null}}};
      var ex=$('extraDl');if(!ex)return;
      var old=ex.querySelector('.tfhReceiptBtn');if(old)old.remove();
      var b=document.createElement('button');b.type='button';b.className='btn ghost tfhReceiptBtn';
      b.textContent=T('downloadReport')+' (PDF)';b.style.marginRight='8px';
      b.onclick=function(){tfhDownloadReceipt(cur.id)};
      ex.appendChild(b);
    }catch(e){}
  },
  extraDownload:function(blob,name,label){
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);SharedUtils._extraUrls.push(a.href);a.download=tfhSafeDownloadName(name);a.className='btn ghost';
    a.textContent=label;a.style.display='inline-block';a.style.marginRight='8px';$('extraDl').appendChild(a);
  },
  /* Fail (11 Dec 2026, Tester): an error must never sit above the
     PREVIOUS run's result — on the CBC/BP medical checkers a stale
     "Normal" under an error could mislead, and the same applied to
     every calculator whose output lives inside the controls
     (div[id$="Out"]) instead of #resultBox. Clear the old result,
     its download links and copy text here, once, for every tool. */
  fail:function(msg){
    SharedUtils._resultLive=false;SharedUtils._resultAt=0;SharedUtils._clearStale();
    if(typeof TFH_REPORT!=='undefined'){for(var _fk in TFH_REPORT)delete TFH_REPORT[_fk]}
    if(typeof TFH_RECEIPT!=='undefined'){for(var _fc in TFH_RECEIPT)delete TFH_RECEIPT[_fc]}
    /* After an error the visitor must have a visible way to clear
       everything (corrupt file included) — never hunt for Remove.
       But "Upload another file" with nothing uploaded is confusing
       (Tester 25 Dec, MR-05 class): show it only when a file is
       actually present, or on no-file tools where it reads "Reset". */
    SharedUtils._showReset(!!((typeof cur!=='undefined'&&cur&&cur.noFile)||SharedUtils.files.length));
    var st=$('status');st.textContent='⚠️ '+msg;SharedUtils.setProg(0);
    var rb=$('resultBox');if(rb)rb.classList.remove('show');
    var ex=$('extraDl');if(ex)ex.innerHTML='';
    var d=$('dlBtn');if(d){d.removeAttribute('href');d.removeAttribute('download')}
    if(typeof TFH_RESULT_TEXT!=='undefined'){for(var rk in TFH_RESULT_TEXT)delete TFH_RESULT_TEXT[rk]}
    var ctl=$('tControls');
    if(ctl){
      ctl.querySelectorAll('div[id$="Out"]').forEach(function(el){el.innerHTML=''});
      ctl.querySelectorAll('textarea[id$="Out"]').forEach(function(el){el.value=''});
    }
    try{st.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
  },
  optVal:function(id){var el=$(id);return el?el.value:''},
  /* — PDF helpers (pdf-lib + PDF.js), shared by all PDF modules — */
  loadPDF:function(f){return ensurePdfLib().then(function(){return f.arrayBuffer()}).then(function(buf){return PDFLib.PDFDocument.load(buf,{ignoreEncryption:true})}).then(function(doc){if(doc.isEncrypted)throw new Error('this PDF is encrypted or password-protected, so it cannot be processed here. If it is your file, remove the password or restrictions first (for example in Adobe Acrobat, or with qpdf --decrypt on your own computer) and try again.');return doc})},
  extractText:function(f){
    return ensurePdfJs().then(function(){return f.arrayBuffer()}).then(function(buf){return pdfjsLib.getDocument({data:buf}).promise}).then(async function(pdf){
      var out=[];
      for(var i=1;i<=pdf.numPages;i++){
        var page=await pdf.getPage(i);var tc=await page.getTextContent();var line='',lastY=null;
        tc.items.forEach(function(it){if(lastY!==null&&Math.abs(it.transform[5]-lastY)>2){out.push(line);line=''}line+=(line?' ':'')+it.str;lastY=it.transform[5]});
        if(line)out.push(line);out.push('');
      }
      return out;
    });
  },
  saveCompact:function(doc){return doc.save({useObjectStreams:true,addDefaultPage:false})},
  /* — image helpers (canvas), shared by all image modules — */
  loadImg:function(f){return new Promise(function(res,rej){var img=new Image();var url=URL.createObjectURL(f);img.onload=function(){URL.revokeObjectURL(url);if(img.naturalWidth>16000||img.naturalHeight>16000||img.naturalWidth*img.naturalHeight>100000000){rej(new Error('This image is too large to process safely ('+img.naturalWidth+' × '+img.naturalHeight+' px). Images up to 16,000 px on a side and 100 megapixels in total are supported — resize the image smaller and try again.'))}else{res(img)}};img.onerror=function(){URL.revokeObjectURL(url);rej(new Error('it could not be opened as an image'))};img.src=url})},
  compressImageTo:function(f,target){
    return SharedUtils.loadImg(f).then(async function(img){
      var canvas=document.createElement('canvas');var scale=1,q=0.85,best=null;
      for(var attempt=0;attempt<14;attempt++){
        canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
        var ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
        var blob=await new Promise(function(r){canvas.toBlob(r,'image/jpeg',q)});
        best=blob;if(blob.size<=target)break;
        if(q>0.4)q-=0.12;else{scale*=0.8;q=0.7}
      }
      return best;
    });
  },
  cropToRatio:function(f,W,H){
    return SharedUtils.loadImg(f).then(function(img){
      var canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;var ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
      var targetRatio=W/H,srcRatio=img.width/img.height,sx=0,sy=0,sw=img.width,sh=img.height;
      if(srcRatio>targetRatio){sw=img.height*targetRatio;sx=(img.width-sw)/2}else{sh=img.width/targetRatio;sy=(img.height-sh)*0.25}
      ctx.drawImage(img,sx,sy,sw,sh,0,0,W,H);
      return new Promise(function(r){canvas.toBlob(r,'image/jpeg',0.95)});
    });
  }
};
/* thin global wrappers kept for the shared template's inline handlers */
function removeFile(i){
  SharedUtils.files.splice(i,1);SharedUtils.renderFiles();
  if(SharedUtils._resultLive)SharedUtils.markStale();
  else SharedUtils._showReset(SharedUtils.files.length>0);
}
function resetTool(){
  SharedUtils.reset();
  var panel=document.querySelector('.toolPanel');
  if(panel&&panel.scrollIntoView){try{panel.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){try{panel.scrollIntoView()}catch(e2){}}}
  var first=document.querySelector('#tControls input:not([type="hidden"]):not([type="file"]):not([disabled]),#tControls select:not([disabled]),#tControls textarea:not([disabled])')||$('uploadBtn');
  if(first&&first.focus){try{first.focus({preventScroll:true})}catch(e){first.focus()}}
}
/* — Result actions (3 Dec 2026, Share + Print added 4 Dec 2026): ONE
   shared helper for the newest calculators — Copy result, Share tool
   link and (for loan/salary/payoff results) Print buttons rendered
   into the module's own output area. A module stores its plain-text
   summary in TFH_RESULT_TEXT[id] during run() and appends
   resultActions(id, slug, showPrint) to its result HTML. Copy uses
   navigator.clipboard with a textarea/execCommand fallback and shows
   the shared "Copied" toast. Share opens the device's native share
   sheet (navigator.share) first and only falls back to copying the
   tool's own link — with a "Link copied" toast, never silently.
   Print calls
   window.print(); the @media print stylesheet in the head keeps every
   tool page print-clean. No library, no tracking, no server. — */
var TFH_RESULT_TEXT={};
/* Shared toast (10 Dec 2026, Zain's rule; redesigned 21 Dec 2026): one
   bottom floating card for every Copy / favourite / warning / download
   message anywhere on the site. type: star|success|removed|error|
   warning|info (inferred from a leading sign when not given). The
   progress bar runs for exactly the toast duration; rapid repeats
   restart timer + bar cleanly. Message text is the visitor's own
   language string, untouched except a duplicated leading sign. */
var _tfhToastTimer=null;
function tfhToast(msg,ms,type){
  var el=$('tfhToast');if(!el)return;
  var textEl=el.querySelector('.tfhToastText'),iconEl=el.querySelector('.tfhToastIcon'),barEl=el.querySelector('.tfhToastProgress');
  if(!textEl||!iconEl||!barEl)return;
  var text=String(msg==null?'':msg);
  var sign=text.charAt(0);
  if(sign==='\u26a0'||sign==='\u2139'||sign==='\u2713'||sign==='\u2605'){
    if(!type)type=sign==='\u26a0'?'warning':(sign==='\u2139'?'info':(sign==='\u2605'?'star':'success'));
    text=text.replace(/^[\u26a0\u2139\u2713\u2605]\s*/,'');
  }
  if(['star','success','removed','error','warning','info'].indexOf(type)<0)type='info';
  var glyph={star:'\u2605',success:'\u2713',removed:'\u2715',error:'!',warning:'!',info:'i'}[type];
  var dur=ms||2600;
  iconEl.textContent=glyph;
  textEl.textContent=text;
  el.className='tfhToast-'+type+(text.length>64?' tfhToastLong':'');
  el.setAttribute('aria-hidden','false');
  void el.offsetWidth; /* restart slide + progress on rapid repeats */
  barEl.style.animationDuration=dur+'ms';
  el.classList.add('show','animate');
  if(_tfhToastTimer)clearTimeout(_tfhToastTimer);
  _tfhToastTimer=setTimeout(function(){el.classList.remove('show','animate');el.setAttribute('aria-hidden','true')},dur);
}

/* Shared hardware state communication (15 Dec 2026, Zain): ONE pattern for
   webcam/mic/gamepad/speaker/headphone/keyboard/mouse/touch. Bold alert
   box (sign + heading + plain explanation + next step) that STAYS until
   the problem is fixed or the user retries, AND a toast at the same time
   so it is noticed wherever the user is looking. kind: err|warn|ok|info.
   Screen-reader announced via role=alert (err/warn) or status (ok/info). */
function tfhHwAlert(id,kind,title,body,toast){
  var el=$(id);if(!el)return;
  var sign=kind==='ok'?'\u2713':(kind==='info'?'\u2139':'\u26a0');
  el.className='hwAlert show '+(kind==='err'?'hwAlertErr':kind==='warn'?'hwAlertWarn':kind==='ok'?'hwAlertOk':'hwAlertInfo');
  el.setAttribute('role',(kind==='err'||kind==='warn')?'alert':'status');
  el.innerHTML='<span class="hwSign" aria-hidden="true">'+sign+'</span><span><span class="hwAlertTitle">'+esc(title)+'</span>'+(body?'<span class="hwAlertBody" style="display:block">'+esc(body)+'</span>':'')+'</span>';
  if(toast!==false)tfhToast(sign+' '+title,6000,kind==='ok'?'success':(kind==='info'?'info':(kind==='warn'?'warning':'error')));
}
function tfhHwClear(id){var el=$(id);if(el){el.className='hwAlert';el.innerHTML='';el.removeAttribute('role')}}
/* In-app browsers (WhatsApp/Facebook/Instagram/…) often block camera/mic
   and fullscreen with no useful error. Detect so tools can say plainly:
   open in Chrome/Safari. */
function tfhInAppBrowser(){
  try{return /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly/i.test(navigator.userAgent||'')}catch(e){return false}
}
/* Download names (19 Dec 2026, F27 sweep): ONE sanitiser for every
   download the site makes. Strips path separators, control and
   Windows-reserved characters, leading/trailing dots and spaces, and
   caps length while keeping the extension. Normal names (including
   names in any script) pass through unchanged. */
function tfhSafeDownloadName(name){
  var s=String(name||'').replace(/[\u0000-\u001f\u007f\/\\:*?"<>|]+/g,'-')
    .replace(/\s+/g,' ').replace(/^[.\s-]+/,'').replace(/[.\s]+$/,'');
  if(!s)s='download';
  if(s.length>180){
    var dot=s.lastIndexOf('.');
    var ext=(dot>0&&s.length-dot<=10)?s.slice(dot):'';
    s=s.slice(0,180-ext.length).replace(/[.\s]+$/,'')+ext;
  }
  return s||'download';
}
function tfhCopyText(text,btn,toastKey){
  function ok(){tfhToast(T(toastKey||'copied'),2600,'success');if(btn){var old=btn.textContent;btn.textContent=T('copied');setTimeout(function(){btn.textContent=old},1800)}}
  function fail(){tfhToast(T('copyFailed'),4500,'error');tfhCopyManual(text)}
  function fallback(){
    var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');
    ta.style.position='fixed';ta.style.top='0';ta.style.left='0';ta.style.opacity='0';
    document.body.appendChild(ta);ta.focus();ta.select();
    try{ta.setSelectionRange(0,text.length)}catch(e){}
    var done=false;try{done=document.execCommand('copy')}catch(e){}
    document.body.removeChild(ta);
    if(done)ok();else fail();
  }
  if(!text){fail();return}
  if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext!==false){
    try{navigator.clipboard.writeText(text).then(ok,fallback)}catch(e){fallback()}
  }else fallback();
}
/* Copy blocked (17 Dec 2026, Zain): clipboard can be blocked in
   in-app browsers/previews — never a dead tap or lost result.
   Show the exact text selected, ready for long-press Copy. */
function tfhCopyManual(text){
  if(!text)return;
  var old=$('tfhCopySheet');if(old)old.remove();
  var h='<div class="tfhSheetOverlay open" id="tfhCopySheet" role="dialog" aria-modal="true" aria-label="'+esc(T('copyResult'))+'">'
    +'<div class="tfhSheet"><h2>'+esc(T('copyResult'))+'</h2><p>'+esc(T('copyManual'))+'</p>'
    +'<textarea id="tfhCopyManualText" readonly rows="8" style="width:100%;box-sizing:border-box">'+esc(text)+'</textarea>'
    +'<div class="tfhSheetBtns"><button type="button" class="btn ghost" id="tfhCopyManualClose">'+esc(T('closeLabel'))+'</button></div></div></div>';
  var wrap=document.createElement('div');wrap.innerHTML=h;document.body.appendChild(wrap.firstChild);
  var ta=$('tfhCopyManualText');if(ta){try{ta.focus();ta.select();ta.setSelectionRange(0,text.length)}catch(e){}}
  $('tfhCopyManualClose').addEventListener('click',function(){tfhSheetClose('tfhCopySheet')});
  $('tfhCopySheet').addEventListener('click',function(ev){if(ev.target===this)tfhSheetClose('tfhCopySheet')});
}
function tfhStaleGuard(){
  if(typeof SharedUtils!=='undefined'&&SharedUtils._stale){tfhToast(T('staleResult'),5000,'warning');return true}
  return false;
}
function tfhCopyResult(btn,id){if(tfhStaleGuard())return;tfhCopyText(TFH_RESULT_TEXT[id]||'',btn)}
function tfhToolLink(slug){
  /* Canonical live URL ALWAYS (17 Dec 2026, Zain screenshot): never
     location.href — Space preview / in-app frames carry internal
     addresses (space.hatch.invalid/bundle#...) that open nothing
     for the receiver. Base comes from site.config.json via build
     injection (window.__TFH_BASE_URL); fallback is current live. */
  var base=(window.__TFH_BASE_URL||'https://miroriva.com').replace(/\/+$/,'');
  return slug?base+'/'+slug+'/':base+'/';
}
function tfhShareTool(btn,slug){
  var url=tfhToolLink(slug);
  var title='Miroriva';
  try{title=((typeof cur!=='undefined'&&cur&&cur.slug===slug)?toolText(cur).title:document.title)||title}catch(e){}
  var data={title:title,text:title,url:url};
  /* Try the native share sheet directly (13 Dec 2026 fix): do not let
     a canShare() false silently skip to copying. If native share is
     missing or blocked (WhatsApp/Facebook in-app browsers), open our
     own share sheet — copy link is only one option inside it. */
  if(navigator.share){
    var p=null,threw=false;
    try{p=navigator.share(data)}catch(e){threw=true}
    if(!threw){
      if(p&&p.then)p.then(function(){},function(err){
        if(err&&err.name==='AbortError')return; /* visitor cancelled */
        tfhOpenShareSheet(title,url);
      });
      return;
    }
  }
  tfhOpenShareSheet(title,url);
}
function tfhSheetClose(id){var el=$(id);if(el)el.classList.remove('open');document.body.classList.remove('tfhPrintingBrief')}
function tfhOpenShareSheet(title,url){
  var old=$('tfhShareSheet');if(old)old.remove();
  var text=encodeURIComponent(title),u=encodeURIComponent(url),both=encodeURIComponent(title+' '+url);
  var opts=[
    ['WhatsApp','https://wa.me/?text='+both,'<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.5 8.8c.3-.7 1.4-.7 1.7 0l.5 1.2c.1.3 0 .7-.3 1l-.5.5a6.5 6.5 0 0 0 3 3l.5-.5c.3-.3.7-.4 1-.3l1.2.5c.7.3.7 1.4 0 1.7-2.9 1.4-8.5-4.2-7.1-7.1z"/>'],
    ['Telegram','https://t.me/share/url?url='+u+'&text='+text,'<path d="M21 4L3 11l5 2 2 6 3-4 5 4 3-15z"/><path d="M8 13l9-6"/>'],
    ['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u,'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>'],
    ['X','https://twitter.com/intent/tweet?text='+text+'&url='+u,'<path d="M4 4l16 16M20 4L4 20"/>'],
    [T('emailLabel'),'mailto:?subject='+text+'&body='+both,'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>']
  ];
  var h='<div class="tfhSheetOverlay open" id="tfhShareSheet" role="dialog" aria-modal="true" aria-label="'+esc(T('shareTitle'))+'">'
    +'<div class="tfhSheet"><h2>'+esc(T('shareTitle'))+'</h2><p>'+esc(title)+'<br>'+esc(url)+'</p><div class="tfhShareGrid">'
    +opts.map(function(o){return '<a class="tfhShareOpt" data-tfh-share="1" href="'+o[1]+'" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+o[2]+'</svg>'+esc(o[0])+'</a>'}).join('')
    +'<button type="button" class="tfhShareOpt" id="tfhShareCopy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'+esc(T('copyLink'))+'</button>'
    +'</div><div class="tfhSheetBtns"><button type="button" class="btn ghost" id="tfhShareClose">'+esc(T('closeLabel'))+'</button></div></div></div>';
  var wrap=document.createElement('div');wrap.innerHTML=h;document.body.appendChild(wrap.firstChild);
  /* Blocked opening (17 Dec 2026, Zain): sandboxed previews and
     in-app browsers can silently swallow target=_blank taps.
     Detect it, say so plainly, and copy the link as fallback —
     never a silent dead tap. */
  Array.prototype.forEach.call(document.querySelectorAll('#tfhShareSheet [data-tfh-share]'),function(a){
    a.addEventListener('click',function(ev){
      var href=a.getAttribute('href')||'';
      if(href.indexOf('mailto:')===0){ev.preventDefault();try{window.location.href=href}catch(e){tfhCopyText(url,null,'shareBlocked') /* toast after copy settles, else overwritten unseen */}return}
      ev.preventDefault();
      /* noopener in the features string makes window.open return
         null even on success, so the blocked check below fired on
         every share (17 Dec 2026, QA TFH-SEC-001). Open blank,
         sever opener, then navigate: same noopener/noreferrer
         protection, blocked detection still truthful. */
      var w=null;try{w=window.open('about:blank','_blank')}catch(e){}
      if(w){try{w.opener=null}catch(e){}try{w.location.href=href}catch(e){w=null}}
      if(!w){tfhCopyText(url,null,'shareBlocked') /* toast after copy settles, else overwritten unseen */}
    });
  });
  $('tfhShareCopy').addEventListener('click',function(){tfhCopyText(url,this,'linkCopied')});
  $('tfhShareClose').addEventListener('click',function(){tfhSheetClose('tfhShareSheet')});
  $('tfhShareSheet').addEventListener('click',function(ev){if(ev.target===this)tfhSheetClose('tfhShareSheet')});
}
/* Print (13 Dec 2026 fix): always a clean print/save result view —
   result only, with Print where it works AND Download/save, so a
   phone in an in-app browser (where window.print() is often ignored)
   still gets a usable result file. Never a dead button. */
var _tfhPrintSeen=false;
try{
  window.addEventListener('beforeprint',function(){_tfhPrintSeen=true});
  window.addEventListener('afterprint',function(){_tfhPrintSeen=true});
}catch(e){}
function tfhResultTextFor(id,slug){
  if(id&&TFH_RESULT_TEXT[id]){
    var stored=TFH_RESULT_TEXT[id];
    if(stored.indexOf('Miroriva')>-1)return stored;
    var t2='Miroriva';
    try{t2=(typeof cur!=='undefined'&&cur)?toolText(cur).title:document.title}catch(e){}
    var d2=new Date(),date2=d2.getFullYear()+'-'+String(d2.getMonth()+1).padStart(2,'0')+'-'+String(d2.getDate()).padStart(2,'0');
    return 'Miroriva — '+t2+'\n'+tfhToolLink(slug||(typeof cur!=='undefined'&&cur?cur.slug:''))+'\n'+T('dateLabel')+': '+date2+'\n\n'+stored+'\n\n'+T('generatedWith')+' — '+date2;
  }
  var title='Miroriva';
  try{title=(typeof cur!=='undefined'&&cur)?toolText(cur).title:document.title}catch(e){}
  var out=document.querySelector('#tControls div[id$="Out"]');
  var body=out?(out.innerText||out.textContent||'').trim():'';
  var d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return 'Miroriva — '+title+'\n'+tfhToolLink(slug||(typeof cur!=='undefined'&&cur?cur.slug:''))+'\n'+T('dateLabel')+': '+date+'\n\n'+body+'\n\n'+T('generatedWith')+' — '+date;
}
function tfhPrintResult(id,slug){
  if(tfhStaleGuard())return;
  var text=tfhResultTextFor(id,slug);
  var old=$('tfhPrintView');if(old)old.remove();
  var d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var fname=((slug||id||'miroriva-result')+'-'+date+'.txt');
  var h='<div class="tfhSheetOverlay open" id="tfhPrintView" role="dialog" aria-modal="true" aria-label="'+esc(T('printSaveTitle'))+'">'
    +'<div class="tfhSheet"><h2>'+esc(T('printSaveTitle'))+'</h2><p>'+esc(T('printSaveHint'))+'</p>'
    +'<pre class="medBrief">'+esc(text)+'</pre>'
    +'<div class="tfhSheetBtns"><button type="button" class="btn" id="tfhPrintNow">'+esc(T('printNow'))+'</button>'
    +'<button type="button" class="btn" id="tfhPrintDl">'+esc(T('downloadSave'))+'</button>'
    +'<button type="button" class="btn ghost" id="tfhPrintCopy">'+esc(T('copyResult'))+'</button>'
    +'<button type="button" class="btn ghost" id="tfhPrintClose">'+esc(T('closeLabel'))+'</button></div></div></div>';
  var wrap=document.createElement('div');wrap.innerHTML=h;document.body.appendChild(wrap.firstChild);
  $('tfhPrintNow').addEventListener('click',function(){
    _tfhPrintSeen=false;document.body.classList.add('tfhPrintingBrief');
    tfhToast(T('printOpening'),2600,'info');
    setTimeout(function(){
      var threw=false;
      try{window.print()}catch(e){threw=true}
      setTimeout(function(){
        document.body.classList.remove('tfhPrintingBrief');
        if(threw||!_tfhPrintSeen)tfhToast(T('printHint'),6000,'info');
      },1500);
    },60);
  });
  $('tfhPrintDl').addEventListener('click',function(){
    if(typeof TFH_REPORT!=='undefined'&&!TFH_REPORT[id]&&typeof cur!=='undefined'&&cur&&cur.id===id&&tfhReportProfileFor(cur)){
      TFH_REPORT[id]=tfhBuildReportFromText(cur,text,fname,T('summaryLabel'));
    }
    if(typeof TFH_REPORT!=='undefined'&&TFH_REPORT[id]){tfhDownloadReport(id);return}
    try{
      var url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
      var a=document.createElement('a');a.href=url;a.download=tfhSafeDownloadName(fname);
      document.body.appendChild(a);a.click();document.body.removeChild(a);
      setTimeout(function(){URL.revokeObjectURL(url)},4000);
    }catch(e){}
    tfhToast(T('reportDownloaded'),5000,'success');
  });
  $('tfhPrintCopy').addEventListener('click',function(){tfhCopyText(text,this)});
  $('tfhPrintClose').addEventListener('click',function(){tfhSheetClose('tfhPrintView')});
  $('tfhPrintView').addEventListener('click',function(ev){if(ev.target===this)tfhSheetClose('tfhPrintView')});
}

(function(){var b=document.getElementById('menuBtn'),n=document.getElementById('mainNav');if(!b||!n)return;
function close(){n.classList.remove('open');b.setAttribute('aria-expanded','false')}
b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false')});
n.addEventListener('click',function(e){if(e.target.closest('a'))close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
document.addEventListener('click',function(e){if(n.classList.contains('open')&&!e.target.closest('header'))close()});})();
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){tfhSheetClose('tfhShareSheet');tfhSheetClose('tfhPrintView');tfhSheetClose('tfhCopySheet');if($('tfhCiteSheet'))tfhCloseCite()}});
var _bugOpenedAt=0;var _bugToolEn='';
function tfhBugDeviceInfo(){var ua='';try{ua=navigator.userAgent||''}catch(e){}var browser='Unknown browser';if(/Edg\//.test(ua))browser='Microsoft Edge';else if(/OPR\//.test(ua))browser='Opera';else if(/Chrome\//.test(ua))browser='Chrome';else if(/Firefox\//.test(ua))browser='Firefox';else if(/Safari\//.test(ua)&&!/Chrome\//.test(ua))browser='Safari';var device='Computer';if(/Mobi|Android|iPhone|iPad/.test(ua))device=/iPad/.test(ua)?'Tablet (iPad)':(/Android/.test(ua)?'Android phone/tablet':'iPhone');var w=0,h=0;try{w=window.innerWidth;h=window.innerHeight}catch(e){}return device+' · '+browser+' · '+w+'×'+h+' px'}
function openBugReport(){var m=$('bugModal');if(!m)return;var toolName='Homepage',pageUrl='';try{pageUrl=location.href.split('#')[0].split('?')[0]}catch(e){}if(typeof cur!=='undefined'&&cur){toolName=toolText(cur).title;_bugToolEn=cur.title;try{pageUrl=tfhToolLink(cur.slug)}catch(e){}}else{if(location.hash.indexOf('#/contact')===0){toolName='Contact page';_bugToolEn='Contact page'}else{_bugToolEn='Homepage'}}$('bugToolName').textContent=toolName;$('bugPageUrl').textContent=pageUrl;$('bugDevice').textContent=tfhBugDeviceInfo();$('bugName').placeholder=T('bugNamePh');$('bugWhat').placeholder=T('bugWhatPh');$('bugExpected').placeholder=T('bugExpectedPh');$('bugSteps').placeholder=T('bugStepsPh');var e=$('bugErr');e.style.display='none';e.textContent='';$('bugFormView').style.display='';$('bugThanksView').style.display='none';$('bugHoney').value='';_bugOpenedAt=Date.now();m.classList.add('open')}
function closeBugReport(){var m=$('bugModal');if(m)m.classList.remove('open')}
function sendBugReport(){var what=($('bugWhat').value||'').trim().slice(0,2000);var err=$('bugErr');if(!what){err.textContent=T('bugWhatErr');err.style.display='block';$('bugWhat').focus();return}/* Timing gate only (11 Dec 2026): a filled honeypot (e.g. browser autofill) must never block a normal-speed report on its own — only a submit within 1500ms of opening is held, and a retry after that succeeds. */var elapsed=Date.now()-_bugOpenedAt;if(elapsed<1500){err.textContent=T('bugTooFast');err.style.display='block';return}var name=($('bugName').value||'').trim().slice(0,100);var email=($('bugEmail').value||'').trim().slice(0,254);var expected=($('bugExpected').value||'').trim().slice(0,1000);var steps=($('bugSteps').value||'').trim().slice(0,1000);if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent=T('bugEmailErr');err.style.display='block';$('bugEmail').focus();return}var fileEl=$('bugAttach');var fileName=(fileEl&&fileEl.files&&fileEl.files[0])?fileEl.files[0].name:'';var toolEn=_bugToolEn||$('bugToolName').textContent;var pageUrl=$('bugPageUrl').textContent;var lines=['Tool: '+toolEn,'Page: '+pageUrl,'','What went wrong: '+what];if(expected)lines.push('','What was expected: '+expected);if(steps)lines.push('','Steps to reproduce: '+steps);if(name)lines.push('','Name: '+name);if(email)lines.push('Email (for a reply when fixed): '+email);lines.push('','Device and browser: '+$('bugDevice').textContent);if(fileName)lines.push('Screenshot/recording to attach in your email app: '+fileName);else lines.push('No screenshot attached.');lines.push('','Sent from Miroriva — the file was not uploaded anywhere; it stays on the visitor’s device until they attach it in their email app.');var subject='Bug report: '+toolEn+' — Miroriva';var url='mailto:support@miroriva.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));window.__tfhLastMailto=url;var retry=$('bugMailRetry');if(retry)retry.href=url;try{window.location.href=url}catch(e){}var thanks=$('bugThanks');thanks.textContent=name?T('bugThanksName').replace('{name}',name):T('bugThanksNoName');$('bugFormView').style.display='none';$('bugThanksView').style.display=''}
(function(){var c=$('bugModalClose');if(c)c.addEventListener('click',closeBugReport);var b=$('bugModalBackdrop');if(b)b.addEventListener('click',closeBugReport);var x=$('bugCancelBtn');if(x)x.addEventListener('click',closeBugReport);var s=$('bugSendBtn');if(s)s.addEventListener('click',sendBugReport);var t=$('bugThanksClose');if(t)t.addEventListener('click',closeBugReport);var ab=$('bugAttachBtn');if(ab)ab.addEventListener('click',function(){var f=$('bugAttach');if(f)f.click()});var af=$('bugAttach');if(af)af.addEventListener('change',function(){var fn=$('bugFileName'),rm=$('bugFileRemove');if(af.files&&af.files[0]){fn.textContent=af.files[0].name;fn.style.display='';rm.style.display=''}else{fn.textContent='';fn.style.display='none';rm.style.display='none'}});var rm2=$('bugFileRemove');if(rm2)rm2.addEventListener('click',function(){var f=$('bugAttach');if(f)f.value='';var fn=$('bugFileName');if(fn){fn.textContent='';fn.style.display='none'}rm2.style.display='none'});document.addEventListener('keydown',function(ev){if(ev.key==='Escape')closeBugReport()})})();
function resultActions(id,slug,showPrint){
  var h='<div class="btnRow" style="margin-top:14px"><button type="button" class="sbtn" onclick="tfhCopyResult(this,\''+id+'\')">'+esc(T('copyResult'))+'</button>'
    +'<button type="button" class="sbtn" onclick="tfhShareTool(this,\''+slug+'\')">'+esc(T('shareLink'))+'</button>';
  if(showPrint)h+='<button type="button" class="sbtn" onclick="tfhPrintResult(\''+id+'\',\''+slug+'\')">'+esc(T('printResult'))+'</button>';
  h+='<a class="sbtn" href="../verify-report/" style="text-decoration:none;display:inline-flex;align-items:center">'+esc(T('verifyNav'))+'</a>';
  return h+'</div>';
}

/* Trust core (19 Dec 2026): privacy line at the upload/decision point,
   honest last-updated / checked-on dates, and a Cite-this-tool sheet.
   Dates come ONLY from registry fields (updated / checked /
   checkSource / reviewDays) set from real ship/fix/check records —
   a tool without a real date shows no date, never an invented one.
   The citation URL is the canonical config URL (tfhToolLink), never
   the preview/hash address, exactly like Share. No user input or
   result is ever included in a citation. */
function tfhPrivacyKey(t){
  if(t.guideOnly)return 'privacyInputs';
  if(!t.noFile)return 'privacyFile';
  if(t.cat==='medical-tests'||t.cat==='health-fitness')return 'privacyHealth';
  if(t.cat==='hardware-tests')return /(webcam|camera|microphone)/.test(t.id)?'privacyHardware':'privacyInputs';
  if(t.cat==='text-tools'||t.cat==='ai-world'||t.cat==='digital-money-crypto'||t.cat==='internet-network'||t.cat==='digital-authenticity-forensics')return 'privacyText';
  return 'privacyCalc';
}
function tfhFmtDate(iso){
  try{
    return new Intl.DateTimeFormat(CUR_LANG==='en'?'en-GB':CUR_LANG,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
      .format(new Date(iso+'T12:00:00Z'));
  }catch(e){return iso}
}
function tfhTrustRender(t){
  var pl=$('privacyLine');
  if(pl)pl.style.display=t.guideOnly?'none':'';
  if(pl&&!t.guideOnly){
    pl.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
      +'<span>'+esc(T(tfhPrivacyKey(t)))+' <a href="../privacy/">'+esc(T('navPrivacy'))+'</a></span>';
  }
  var td=$('trustDates'),parts=[];
  if(t.updated)parts.push('<time datetime="'+esc(t.updated)+'">'+esc(T('lastUpdated').replace('{date}',tfhFmtDate(t.updated)))+'</time>');
  if(t.checked){
    var chk=T('checkedOn').replace('{date}',tfhFmtDate(t.checked));
    if(t.checkSource)chk+=' ('+t.checkSource+')';
    parts.push('<time datetime="'+esc(t.checked)+'">'+esc(chk)+'</time>');
  }
  var stale='';
  if(t.checked&&t.reviewDays){
    var due=new Date(t.checked+'T12:00:00Z').getTime()+t.reviewDays*86400000;
    if(Date.now()>due)stale=' <span class="trustStale" role="status">\u26a0 '+esc(T('staleWarn').replace('{date}',tfhFmtDate(t.checked)))+'</span>';
  }
  var trustBits=[];try{var tr=T('trust');if(tr&&tr.length)trustBits=tr.slice(0,3)}catch(e){}
  if(td)td.innerHTML=trustBits.concat(parts).join(' <span aria-hidden="true">·</span> ')+stale;
  var cb=$('citeBtn');if(cb)cb.textContent=T('citeBtn');
}
function tfhCiteDateEn(d,utc){
  var months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var mo=utc?d.getUTCMonth():d.getMonth();
  return {d:utc?d.getUTCDate():d.getDate(),m:months[mo],mShort:months[mo].slice(0,3)+'.',y:utc?d.getUTCFullYear():d.getFullYear()};
}
function tfhCiteFormats(t){
  var url=tfhToolLink(t.slug),title=t.title,brand='Miroriva';
  var now=tfhCiteDateEn(new Date());
  var accessed=now.d+' '+now.m+' '+now.y;
  var upd=t.updated?tfhCiteDateEn(new Date(t.updated+'T12:00:00Z'),true):null;
  var host=url.replace(/^https?:\/\//,'');
  return {
    link:title+' — '+brand+'. '+url+' (accessed '+accessed+')',
    apa:brand+'. '+(upd?'('+upd.y+', '+upd.m+' '+upd.d+').':'(n.d.).')+' '+title+'. '+url,
    mla:'"'+title+'." '+brand+(upd?', '+upd.d+' '+upd.mShort+' '+upd.y:'')+', '+host+'. Accessed '+now.d+' '+now.mShort+' '+now.y+'.',
    bibtex:'@misc{miroriva-'+t.slug+',\n'
      +'  title        = {'+title+'},\n'
      +'  author       = {'+brand+'},\n'
      +(upd?'  year         = {'+upd.y+'},\n':'')
      +'  howpublished = {\\url{'+url+'}},\n'
      +'  note         = {'+(upd?'Last updated '+upd.d+' '+upd.m+' '+upd.y+'; accessed ':'Accessed ')+accessed+'}\n}'
  };
}
var _tfhCiteReturn=null;
function tfhCloseCite(){
  var el=$('tfhCiteSheet');if(el)el.remove();
  if(_tfhCiteReturn&&_tfhCiteReturn.focus){try{_tfhCiteReturn.focus()}catch(e){}}
  _tfhCiteReturn=null;
}
function tfhOpenCite(btn){
  if(typeof cur==='undefined'||!cur)return;
  _tfhCiteReturn=btn||$('citeBtn');
  var old=$('tfhCiteSheet');if(old)old.remove();
  var f=tfhCiteFormats(cur);
  var tabs=[['link','Link'],['apa','APA'],['mla','MLA'],['bibtex','BibTeX']];
  var note=(['medical-tests','health-fitness','loan-finance','income-tax','saving-investing'].indexOf(cur.cat)>-1)
    ?'<p>'+esc(T('citeNote'))+'</p>':'';
  var h='<div class="tfhSheetOverlay open" id="tfhCiteSheet" role="dialog" aria-modal="true" aria-label="'+esc(T('citeBtn'))+'">'
    +'<div class="tfhSheet"><h2>'+esc(T('citeBtn'))+'</h2>'
    +'<div class="citeTabs" role="tablist">'
    +tabs.map(function(x,i){return '<button type="button" class="citeTab" role="tab" id="citeTab-'+x[0]+'" aria-selected="'+(i===0)+'" aria-controls="citePanel-'+x[0]+'" data-cite-tab="'+x[0]+'">'+x[1]+'</button>'}).join('')
    +'</div>'
    +tabs.map(function(x,i){
        return '<div class="citePanel" role="tabpanel" id="citePanel-'+x[0]+'" aria-labelledby="citeTab-'+x[0]+'"'+(i===0?'':' hidden')+'>'
          +'<textarea readonly dir="ltr" lang="en" rows="'+(x[0]==='bibtex'?7:3)+'" aria-label="'+x[1]+'">'+esc(f[x[0]])+'</textarea>'
          +'<button type="button" class="sbtn" data-cite-copy="'+x[0]+'">'+esc(T('copyResult'))+'</button></div>';
      }).join('')
    +note
    +'<div class="tfhSheetBtns"><button type="button" class="btn ghost" id="tfhCiteClose">'+esc(T('closeLabel'))+'</button></div>'
    +'</div></div>';
  var wrap=document.createElement('div');wrap.innerHTML=h;document.body.appendChild(wrap.firstChild);
  Array.prototype.forEach.call(document.querySelectorAll('#tfhCiteSheet [data-cite-tab]'),function(b){
    b.addEventListener('click',function(){
      Array.prototype.forEach.call(document.querySelectorAll('#tfhCiteSheet [data-cite-tab]'),function(x){
        x.setAttribute('aria-selected',String(x===b));
      });
      tabs.forEach(function(x){$('citePanel-'+x[0]).hidden=(x[0]!==b.getAttribute('data-cite-tab'))});
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#tfhCiteSheet [data-cite-copy]'),function(b){
    b.addEventListener('click',function(){tfhCopyText(f[b.getAttribute('data-cite-copy')],b)});
  });
  $('tfhCiteClose').addEventListener('click',tfhCloseCite);
  $('tfhCiteSheet').addEventListener('click',function(ev){if(ev.target===this)tfhCloseCite()});
  var first=$('citeTab-link');if(first)first.focus();
}


/* Medical report download/view (13 Dec 2026, medical standard): the
   Download report button must never be a dead tap on a phone. It
   downloads the complete brief as a named text file and tells the
   visitor what happened; View report opens the same brief in a new
   tab to save/share where blob downloads are blocked (WhatsApp and
   other in-app browsers). Copy/Share/Print carry the identical text. */
/* Branded PDF report — Stage 1, medical tools (16 Dec 2026).
   ONE shared template for every medical report download: coral
   Miroriva header, tool title + link, report ID, date/time,
   the identical brief that is on screen / Copy / Share / Print,
   Low/High in red and Normal in green with words (never colour
   alone), About + Contact, QR code to the tool page (link only,
   never user data), SHA-256 checksum and page-number footer.
   Generated in the browser with pdf-lib, lazy-loaded only when
   Download report is tapped; nothing is uploaded. A PDF is harder
   to change than a .txt file, NOT tamper-proof — the report says
   so plainly.
   LANGUAGE RULE (brief, 13 Dec): pdf-lib standard fonts are
   Latin-only. Stage 1 serves the Latin-script languages whose
   letters WinAnsi can really print (en es pt de fr id it nl).
   Every other language — and any report whose text contains
   letters WinAnsi cannot print, e.g. a name in another script —
   keeps the complete .txt brief with a clear message, never a
   PDF with missing letters. Script fonts are Stage 5, each
   proven with a sample report before it goes live. */
var TFH_PDF_LANGS={en:1,es:1,pt:1,de:1,fr:1,id:1,it:1,nl:1};
function tfhPdfClean(s){
  return String(s||'')
    .replace(/✓/g,'[OK]').replace(/⚠/g,'[!]')
    .replace(/≥/g,'>=').replace(/≤/g,'<=')
    .replace(/→/g,'->').replace(/←/g,'<-').replace(/↑/g,'Up').replace(/↓/g,'Down')
    .replace(/✗/g,'[X]').replace(/★/g,'*').replace(/−/g,'-')
    .replace(/[●▪▸►]/g,'-').replace(/≈/g,'~').replace(/≠/g,'!=').replace(/∞/g,'infinity')
    .replace(/×10⁹/g,'x10^9').replace(/×10³/g,'x10^3')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,function(ch){return '^'+ch.split('').map(function(c){return '0123456789'['⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]}).join('')})
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu,'')
    .replace(/[‘’]/g,"'").replace(/[“”]/g,'"')
    .replace(/\t/g,'  ');
}
function tfhPdfEncodable(s){
  /* WinAnsi printable range + the extra WinAnsi punctuation. */
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c===10||c===13)continue;
    if(c>=32&&c<=126)continue;
    if(c>=160&&c<=255)continue;
    if('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.indexOf(s[i])>-1)continue;
    return false;
  }
  return true;
}
function tfhPdfId(){
  var d=new Date(),p=function(n){return String(n).padStart(2,'0')};
  var rand='';
  try{
    var a=new Uint8Array(3);crypto.getRandomValues(a);
    rand=Array.prototype.map.call(a,function(b){return b.toString(16).padStart(2,'0')}).join('').toUpperCase();
  }catch(e){rand=Math.floor(Math.random()*16777215).toString(16).toUpperCase()}
  return 'MRV-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+rand;
}
async function tfhPdfChecksum(text){
  try{
    if(!(window.crypto&&crypto.subtle&&crypto.subtle.digest))return '';
    var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return Array.prototype.map.call(new Uint8Array(buf),function(b){
      return b.toString(16).padStart(2,'0')}).join('').slice(0,16);
  }catch(e){return ''}
}

/* PDF Report v2 (Zain approved samples, 20 Dec 2026): ONE shell +
   Profile A proof / B projection / C receipt + plug-ins M1 urgent,
   M2 test conditions, M3 sensitivity, M4 before/after, M5 dormant
   tier/coBrand fields only (no visible Pro promise). New IDs MRV-;
   old TFH- QR links keep working: verify route, ?id=&c= params,
   canonical brief text and 16-char SHA-256 checksum are unchanged.
   No FREE/LOCAL pill (Zain decision). Plus Jakarta Sans (WOFF, not WOFF2: WOFF2 subset glyphs
   rendered blank in Poppler QA 20 Dec) is fetched and embedded
   (subset) only on Download tap; any failure falls
   back cleanly to Helvetica, never a broken PDF. */
var TFH_PDF_FONT_BYTES=null;
function tfhPdfColors(){
  var r=PDFLib.rgb;
  return {coral:r(0.894,0.341,0.180),coralD:r(0.620,0.169,0.055),
    cream:r(1,0.969,0.949),ink:r(0.067,0.075,0.094),muted:r(0.294,0.322,0.384),
    line:r(0.847,0.867,0.902),white:r(1,1,1),card:r(0.992,0.980,0.969),
    rowAlt:r(0.980,0.965,0.945),track:r(0.910,0.898,0.886),zone:r(0.45,0.78,0.58),
    green:r(0.055,0.478,0.294),greenD:r(0.031,0.314,0.200),greenBg:r(0.918,0.969,0.941),
    red:r(0.753,0.161,0.169),redD:r(0.498,0.090,0.098),redBg:r(0.992,0.933,0.933),
    amber:r(0.706,0.325,0.035),amberD:r(0.427,0.192,0.020),amberBg:r(1,0.965,0.902),
    indigo:r(0.263,0.220,0.792),indigoD:r(0.149,0.122,0.478),indigoBg:r(0.945,0.941,1),
    teal:r(0.055,0.455,0.561),slate:r(0.216,0.255,0.318),footer:r(0.106,0.122,0.153),
    plum:r(0.263,0.220,0.792),plumD:r(0.149,0.122,0.478)};
}
async function tfhPdfFonts(doc){
  var fallback=async function(){return {font:await doc.embedFont(PDFLib.StandardFonts.Helvetica),
    bold:await doc.embedFont(PDFLib.StandardFonts.HelveticaBold),embedded:false}};
  try{
    if(typeof fetch!=='function'||typeof loadScriptOnce!=='function')return await fallback();
    if(!window.fontkit)await loadScriptOnce('pdffontkit',
      'https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js',
      'sha384-2p6U+1mmqF10USehFeRiyG2ESG9FwIqN+jxULn5w9jjQIihSn9Pt13dVCn/Hawjn');
    if(!window.fontkit||!doc.registerFontkit)return await fallback();
    if(!TFH_PDF_FONT_BYTES){
      var get=async function(url){
        var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
        var timer=ctl?setTimeout(function(){ctl.abort()},7000):null;
        try{
          var res=await fetch(url,ctl?{signal:ctl.signal}:undefined);
          if(!res.ok)throw new Error('font '+res.status);
          return new Uint8Array(await res.arrayBuffer());
        }finally{if(timer)clearTimeout(timer)}
      };
      var base='https://cdn.jsdelivr.net/npm/@fontsource/plus-jakarta-sans@5.2.5/files/plus-jakarta-sans-latin-';
      TFH_PDF_FONT_BYTES=await Promise.all([get(base+'400-normal.woff'),get(base+'700-normal.woff')]);
    }
    doc.registerFontkit(window.fontkit);
    return {font:await doc.embedFont(TFH_PDF_FONT_BYTES[0],{subset:true}),
      bold:await doc.embedFont(TFH_PDF_FONT_BYTES[1],{subset:true}),embedded:true};
  }catch(e){TFH_PDF_FONT_BYTES=null;try{window.__tfhPdfFontError=String(e&&e.message||e)}catch(_){}return await fallback()}
}
function tfhPdfHeader(page,fonts,C,o){
  var W=o.W,H=o.H,M=o.M,compact=!!o.compact,hh=compact?42:64;
  page.drawRectangle({x:0,y:H-hh,width:W,height:hh,color:C.cream});
  page.drawRectangle({x:0,y:H-5,width:W,height:5,color:C.coral});
  var ly=H-(compact?34:48),ls=compact?24:32;
  page.drawRectangle({x:M,y:ly,width:ls,height:ls,color:C.coral});
  var mw=fonts.bold.widthOfTextAtSize('M',compact?15:19);
  page.drawText('M',{x:M+ls/2-mw/2,y:ly+(compact?6:8),size:compact?15:19,font:fonts.bold,color:C.white});
  page.drawText('Miroriva',{x:M+ls+10,y:ly+(compact?8:15),size:compact?15:19,font:fonts.bold,color:C.ink});
  if(!compact)page.drawText('Free online tools, AI & verification',
    {x:M+ls+10,y:ly+3,size:8.5,font:fonts.font,color:C.muted});
  var pill=String(o.profile||'PDF REPORT').toUpperCase();
  if(o.category)pill+='  ·  '+String(o.category).toUpperCase();
  var ps=7.5,pw=fonts.bold.widthOfTextAtSize(pill,ps)+20;
  while(pw>230&&ps>6){ps-=0.5;pw=fonts.bold.widthOfTextAtSize(pill,ps)+20}
  var px=W-M-pw,py=H-(compact?32:44);
  page.drawRectangle({x:px,y:py,width:pw,height:20,color:C.white,borderColor:C.line,borderWidth:0.8});
  page.drawCircle({x:px+10,y:py+10,size:3.2,color:o.accent||C.coral});
  page.drawText(pill,{x:px+17,y:py+6.5,size:ps,font:fonts.bold,color:C.coralD});
  page.drawText('miroriva.com',{x:W-M-fonts.font.widthOfTextAtSize('miroriva.com',8),
    y:py-11,size:8,font:fonts.font,color:C.muted});
  return H-hh-24;
}
function tfhPdfFooter(pages,fonts,C,W,M,title,reportId,checksum){
  pages.forEach(function(pg,idx){
    pg.drawRectangle({x:0,y:0,width:W,height:24,color:C.footer});
    var left='Miroriva  ·  '+String(title||'Report')+'  |  '+reportId;
    while(left.length>20&&fonts.font.widthOfTextAtSize(left,7.8)>W-M*2-150)left=left.slice(0,-2);
    pg.drawText(left,{x:M,y:9,size:7.8,font:fonts.font,color:C.white});
    var right='Page '+(idx+1)+' of '+pages.length+(checksum?'  ·  chk:'+checksum.slice(0,8):'');
    pg.drawText(right,{x:W-M-fonts.font.widthOfTextAtSize(right,7.8),y:9,size:7.8,font:fonts.font,color:C.white});
  });
}
function tfhPdfQrCell(qr){return qr?Math.max(1.85,57/qr.length):1.85}
/* --- QR code (byte mode, error level M, versions 1-9): written
   for this template so the report needs no extra library or CDN.
   The payload is only the tool page link. Verified by decoding
   the generated matrix back to the URL in the build tests. --- */
var TFH_QR_M=[null,
 {ec:10,blocks:[[1,16]],align:[],rem:0},
 {ec:16,blocks:[[1,28]],align:[6,18],rem:7},
 {ec:26,blocks:[[1,44]],align:[6,22],rem:7},
 {ec:18,blocks:[[2,32]],align:[6,26],rem:7},
 {ec:24,blocks:[[2,43]],align:[6,30],rem:7},
 {ec:16,blocks:[[4,27]],align:[6,34],rem:7},
 {ec:18,blocks:[[4,31]],align:[6,22,38],rem:0},
 {ec:22,blocks:[[2,38],[2,39]],align:[6,24,42],rem:0},
 {ec:22,blocks:[[3,36],[2,37]],align:[6,26,46],rem:0}];
var TFH_GF_EXP=[],TFH_GF_LOG=[];
(function(){var x=1;for(var i=0;i<255;i++){TFH_GF_EXP[i]=x;TFH_GF_LOG[x]=i;x<<=1;if(x&256)x^=0x11d}
 for(var j=255;j<512;j++)TFH_GF_EXP[j]=TFH_GF_EXP[j-255]})();
function tfhGfMul(a,b){return(!a||!b)?0:TFH_GF_EXP[TFH_GF_LOG[a]+TFH_GF_LOG[b]]}
function tfhRsGen(n){
  var poly=[1];
  for(var i=0;i<n;i++){
    var next=new Array(poly.length+1).fill(0);
    for(var j=0;j<poly.length;j++){
      next[j]^=tfhGfMul(poly[j],TFH_GF_EXP[i]);
      next[j+1]^=poly[j];
    }
    poly=next;
  }
  return poly; /* coefficients, lowest degree first */
}
function tfhRsEc(data,ecLen){
  var gen=tfhRsGen(ecLen),res=new Array(ecLen).fill(0);
  data.forEach(function(b){
    var factor=b^res.shift();res.push(0);
    if(factor)for(var i=0;i<ecLen;i++)res[i]^=tfhGfMul(gen[ecLen-1-i],factor); /* gen is lowest-degree first; QA 20 Dec: reversed order made every QR unscannable */
  });
  return res;
}
function tfhQrMatrix(text){
  var bytes=Array.prototype.slice.call(new TextEncoder().encode(text));
  var ver=0,spec=null,dataCw=0,i,j;
  for(var v=1;v<=9;v++){
    var dc=TFH_QR_M[v].blocks.reduce(function(a,b){return a+b[0]*b[1]},0);
    if(4+8+bytes.length*8<=dc*8){ver=v;spec=TFH_QR_M[v];dataCw=dc;break}
  }
  if(!ver)return null;
  /* data bitstream: byte mode 0100, 8-bit length (versions 1-9) */
  var bits=[];
  var push=function(val,len){for(var k=len-1;k>=0;k--)bits.push((val>>k)&1)};
  push(4,4);push(bytes.length,8);
  bytes.forEach(function(b){push(b,8)});
  var cap=dataCw*8;
  push(0,Math.min(4,cap-bits.length));
  while(bits.length%8)bits.push(0);
  var pad=[0xec,0x11],pi=0;
  while(bits.length<cap){push(pad[pi++%2],8)}
  var data=[];
  for(i=0;i<bits.length;i+=8){
    var byte=0;for(j=0;j<8;j++)byte=(byte<<1)|bits[i+j];data.push(byte);
  }
  /* split into blocks, EC per block, interleave */
  var blocks=[],pos=0;
  spec.blocks.forEach(function(g){
    for(var n=0;n<g[0];n++){
      var d=data.slice(pos,pos+g[1]);pos+=g[1];
      blocks.push({data:d,ec:tfhRsEc(d,spec.ec)});
    }
  });
  var codewords=[],maxLen=Math.max.apply(null,blocks.map(function(b){return b.data.length}));
  for(i=0;i<maxLen;i++)blocks.forEach(function(b){if(i<b.data.length)codewords.push(b.data[i])});
  for(i=0;i<spec.ec;i++)blocks.forEach(function(b){codewords.push(b.ec[i])});
  var stream=[];
  codewords.forEach(function(b){for(var k=7;k>=0;k--)stream.push((b>>k)&1)});
  for(i=0;i<spec.rem;i++)stream.push(0);
  var size=ver*4+17;
  var mod=[],fn=[];
  for(i=0;i<size;i++){mod.push(new Array(size).fill(0));fn.push(new Array(size).fill(false))}
  var set=function(r,c,val){if(r>=0&&r<size&&c>=0&&c<size){mod[r][c]=val;fn[r][c]=true}};
  var finder=function(r0,c0){
    for(var r=-1;r<8;r++)for(var c=-1;c<8;c++){
      var inside=r>=0&&r<7&&c>=0&&c<7;
      var dark=inside&&(r===0||r===6||c===0||c===6||(r>=2&&r<=4&&c>=2&&c<=4));
      set(r0+r,c0+c,dark?1:0);
    }
  };
  finder(0,0);finder(0,size-7);finder(size-7,0);
  for(i=8;i<size-8;i++){set(6,i,i%2?0:1);set(i,6,i%2?0:1)}
  spec.align.forEach(function(r){spec.align.forEach(function(c){
    if(fn[r][c])return;
    for(var dr=-2;dr<=2;dr++)for(var dc=-2;dc<=2;dc++)
      set(r+dr,c+dc,(Math.max(Math.abs(dr),Math.abs(dc))!==1)?1:0);
  })});
  /* reserve format + version areas */
  for(i=0;i<9;i++){if(!fn[8][i])set(8,i,0);if(!fn[i][8])set(i,8,0)}
  for(i=0;i<8;i++){set(8,size-1-i,0);set(size-1-i,8,0)}
  set(size-8,8,1); /* dark module */
  if(ver>=7){
    for(i=0;i<6;i++)for(j=0;j<3;j++){set(i,size-11+j,0);set(size-11+j,i,0)}
  }
  var placeData=function(mask){
    var m=mod.map(function(row){return row.slice()}),idx=0;
    var maskBit=function(r,c){
      switch(mask){
        case 0:return (r+c)%2===0;
        case 1:return r%2===0;
        case 2:return c%3===0;
        case 3:return (r+c)%3===0;
        case 4:return (Math.floor(r/2)+Math.floor(c/3))%2===0;
        case 5:return ((r*c)%2)+((r*c)%3)===0;
        case 6:return (((r*c)%2)+((r*c)%3))%2===0;
        default:return (((r+c)%2)+((r*c)%3))%2===0;
      }
    };
    for(var col=size-1;col>0;col-=2){
      if(col===6)col=5;
      for(var k=0;k<size;k++){
        var row=((size-1-col)/2)%2===0?size-1-k:k;
        /* upward when the column pair index is even from the right,
           skipping the timing column — standard zigzag */
        var pairIndex=(col>6)?(size-1-col)/2:(size-col)/2;
        row=(pairIndex%2===0)?size-1-k:k;
        for(var dc=0;dc<2;dc++){
          var c=col-dc;
          if(!fn[row][c]){
            var bit=idx<stream.length?stream[idx++]:0;
            if(maskBit(row,c))bit^=1;
            m[row][c]=bit;
          }
        }
      }
    }
    /* format information: EC level M indicator 00 + mask, BCH, xor */
    var fmtData=mask,fmt=fmtData<<10,gen=0x537;
    for(var b=14;b>=10;b--)if(fmt&(1<<b))fmt^=gen<<(b-10);
    var fmtBits=((fmtData<<10)|fmt)^0x5412;
    var fbit=function(n){return (fmtBits>>n)&1};
    var coords1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    coords1.forEach(function(rc,n){m[rc[0]][rc[1]]=fbit(14-n)});
    for(var n2=0;n2<7;n2++)m[size-1-n2][8]=fbit(14-n2);
    for(var n3=0;n3<8;n3++)m[8][size-8+n3]=fbit(7-n3);
    m[size-8][8]=1;
    if(ver>=7){
      var vbits=ver<<12,rem=vbits;
      for(var b2=17;b2>=12;b2--)if(rem&(1<<b2))rem^=0x1f25<<(b2-12);
      var vinfo=vbits|rem;
      for(var n4=0;n4<18;n4++){
        var bit2=(vinfo>>n4)&1;
        m[Math.floor(n4/3)][size-11+(n4%3)]=bit2;
        m[size-11+(n4%3)][Math.floor(n4/3)]=bit2;
      }
    }
    return m;
  };
  var penalty=function(m){
    var score=0,r,c,run,last;
    var lines=[];
    for(r=0;r<size;r++)lines.push(m[r]);
    for(c=0;c<size;c++){var col=[];for(r=0;r<size;r++)col.push(m[r][c]);lines.push(col)}
    lines.forEach(function(line){
      run=1;last=line[0];
      for(var k=1;k<=size;k++){
        if(k<size&&line[k]===last)run++;
        else{if(run>=5)score+=3+(run-5);run=1;last=line[k]}
      }
      for(var k2=0;k2+11<=size;k2++){
        var s=line.slice(k2,k2+11).join('');
        if(s==='10111010000'||s==='00001011101')score+=40;
      }
    });
    for(r=0;r<size-1;r++)for(c=0;c<size-1;c++)
      if(m[r][c]===m[r][c+1]&&m[r][c]===m[r+1][c]&&m[r][c]===m[r+1][c+1])score+=3;
    var dark=0;m.forEach(function(row){row.forEach(function(v){dark+=v})});
    var pct=dark*100/(size*size);
    score+=Math.floor(Math.abs(pct-50)/5)*10;
    return score;
  };
  var best=null,bestScore=Infinity;
  for(var mask=0;mask<8;mask++){
    var cand=placeData(mask),sc=penalty(cand);
    if(sc<bestScore){bestScore=sc;best=cand}
  }
  return best;
}
/* Parse the medical brief into structured pieces for the visual
   template. Structured data from the shared runner (r.pdf) is
   preferred; older custom tools (CBC, BP, sugar...) are parsed
   from the same brief text that Copy/Share/Print use, so the PDF
   always matches the on-screen brief. */
function tfhPdfNum(s){
  var m=String(s||'').replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);
  return m?parseFloat(m[0]):null;
}
function tfhPdfParseBrief(clean,r){
  if(r&&r.proof&&r.proof.rows&&r.proof.rows.length){
    r={text:r.text,pdf:{title:r.proof.title,slug:r.proof.slug||'',name:r.proof.name||'',
      date:r.proof.date||'',extra:r.proof.extra||[],summary:r.proof.summary||'',
      counts:r.proof.counts,rows:r.proof.rows,urgent:r.proof.urgent||'',
      notes:r.proof.notes||[],conditions:r.proof.conditions||null,
      category:r.proof.category||'',source:r.proof.source||'',disclaimer:r.proof.disclaimer||''}};
  }
  if(r&&r.pdf&&r.pdf.rows&&r.pdf.rows.length){
    var d=r.pdf,cl=tfhPdfClean;
    return {title:cl(d.title),url:'https://miroriva.com/'+d.slug+'/',
      name:cl(d.name),date:d.date,extra:(d.extra||[]).map(cl),summary:cl(d.summary),
      counts:d.counts,rows:d.rows.map(function(x){
        return {name:cl(x.name),value:cl(x.value),conv:(x.conv&&cl(x.conv).replace(/^=\s*/,'')!==cl(x.value))?cl(x.conv):'',rangeText:cl(x.rangeText),
          status:x.status,statusWord:cl(x.statusWord),cat:cl(x.cat||''),
          why:cl(x.why||''),v:x.v,lo:x.lo,hi:x.hi};}),
      urgent:cl(d.urgent||''),notes:(d.notes||[]).filter(Boolean).map(cl),conditions:d.conditions||null,category:d.category||'',
      source:cl(d.source||''),disclaimer:cl(d.disclaimer||'')};
  }
  var lines=clean.split('\n');
  var title=(lines[0]||'Miroriva').replace(/^Miroriva\s*[—-]\s*/,'');
  var url=(lines[1]&&/^https?:\/\//.test(lines[1]))?lines[1]:'https://miroriva.com/';
  var body=lines.slice(2),meta=[],summary='',rows=[],notes=[],urgent='',
      source='',disclaimer='',seenSummary=false,tail=[];
  var sumP=T('summaryLabel')+':',rangeP=T('typicalRange')+':',
      explP=T('explanationLabel')+':';
  body.forEach(function(raw){
    var ln=raw.trim();
    if(!ln)return;
    if(ln.indexOf(T('generatedWith'))===0)return;
    if(!seenSummary&&ln.indexOf(sumP)===0){summary=ln.slice(sumP.length).trim();seenSummary=true;return}
    if(!seenSummary){meta.push(ln);return}
    var isRow=/ — \[(?:!|OK)\] /.test(ln);
    if(isRow){
      var ci=ln.indexOf(': '),name=ci>0?ln.slice(0,ci):ln,
          rest=ci>0?ln.slice(ci+2):'';
      var dash=rest.indexOf(' — '),value=dash>0?rest.slice(0,dash):rest,
          after=dash>0?rest.slice(dash+3):'';
      var parts=after.split(' · '),statusWord=parts[0]||'',cat='',rangeText='';
      parts.slice(1).forEach(function(p){
        if(p.indexOf(rangeP)===0)rangeText=p.slice(rangeP.length).trim();
        else if(p)cat=p;
      });
      var conv='',cm=value.match(/^(.*?)\s*\(=\s*(.*?)\)\s*$/);
      if(cm){value=cm[1];conv='= '+cm[2]}
      var v=tfhPdfNum(value),nums=(rangeText.replace(/,/g,'').match(/-?\d+(?:\.\d+)?/g)||[])
        .map(parseFloat),lo=null,hi=null;
      if(nums.length>=2){lo=nums[0];hi=nums[1]}
      else if(nums.length===1){
        if(/^[<≤]/.test(rangeText)){lo=0;hi=nums[0]}
        else{lo=nums[0];hi=nums[0]*1.5}
      }
      var status=statusWord.indexOf('[OK]')>-1?'Normal':
        (statusWord.indexOf(T('lowLabel'))>-1||(v!==null&&lo!==null&&v<lo)?'Low':
        (statusWord.indexOf(T('highLabel'))>-1||(v!==null&&hi!==null&&v>hi)?'High':'Unknown'));
      rows.push({name:name,value:value,conv:conv,rangeText:rangeText,
        status:status,statusWord:statusWord,cat:cat,why:'',v:v,lo:lo,hi:hi});
      return;
    }
    if(/^\s{2,}/.test(raw)&&rows.length){
      var ex=ln.indexOf(explP)===0?ln.slice(explP.length).trim():ln;
      rows[rows.length-1].why=(rows[rows.length-1].why+' '+ex).trim();
      return;
    }
    if(ln.indexOf('[!]')===0&&!urgent){urgent=ln;return}
    tail.push(ln);
  });
  /* Tail order in the brief: notes/next-step, source, disclaimer. */
  if(tail.length>=2){disclaimer=tail.pop();source=tail.pop();notes=tail}
  else if(tail.length===1){disclaimer=tail[0]}
  var name='',date='',extra=[];
  meta.forEach(function(m){
    if(m.indexOf(T('nameLabel')+':')===0)name=m.slice(T('nameLabel').length+1).trim();
    else if(m.indexOf(T('dateLabel')+':')===0)date=m.slice(T('dateLabel').length+1).trim();
    else extra.push(m);
  });
  var within=rows.filter(function(x){return x.status==='Normal'}).length;
  return {title:title,url:url,name:name,date:date,extra:extra,summary:summary,
    counts:{checked:rows.length,within:within,outside:rows.length-within},
    rows:rows,urgent:urgent,notes:notes,source:source,disclaimer:disclaimer};
}
async function tfhMakePdfReport(r){
  /* r: {text, filename, pdf?} — the complete medical brief.
     Visual template v2 (Zain, 16 Dec 2026): graphics first,
     minimal text — one-glance status banner, stat tiles, a clean
     results TABLE with range bars and status chips, explanation
     cards, and caution / disclaimer in their own separate boxes.
     Returns {blob, filename} or null when this report must stay .txt. */
  if(!TFH_PDF_LANGS[CUR_LANG])return null;
  var clean=tfhPdfClean(r.text);
  var ui=function(k){return tfhPdfClean(T(k))};
  var extra=[ui('pdfAbout'),ui('pdfContact'),ui('verifyTitle'),ui('verifyStep1'),ui('verifyStep2'),ui('verifyStep3'),ui('verifyMatchNote')];
  if(!tfhPdfEncodable(clean)||!tfhPdfEncodable(extra.join(' ')))return null;
  await ensurePdfLib(true);
  var d=tfhPdfParseBrief(clean,r);
  var reportId=tfhPdfId();
  var checksum=await tfhPdfChecksum(r.text);
  var now=new Date();
  var stamp=now.toLocaleString(CUR_LANG==='en'?'en-GB':CUR_LANG,
    {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  var doc=await PDFLib.PDFDocument.create();
  var fonts=await tfhPdfFonts(doc),font=fonts.font,bold=fonts.bold;
  var C=tfhPdfColors();
  var W=595.28,H=841.89,M=36,CW=W-M*2;
  var pages=[],page=null,y=0;
  function newPage(){
    page=doc.addPage([W,H]);pages.push(page);
    y=tfhPdfHeader(page,fonts,C,{W:W,H:H,M:M,compact:pages.length>1,profile:'Proof',
      category:d.category||(r.pdf?'Medical Tests':'Verification'),accent:C.teal});
  }
  function ensure(h){if(y-h<56)newPage()}
  function wrap(text,f,size,maxW){
    var words=String(text||'').split(/\s+/).filter(Boolean),out=[],cur='';
    words.forEach(function(w){
      var trial=cur?cur+' '+w:w;
      if(f.widthOfTextAtSize(trial,size)>maxW&&cur){out.push(cur);cur=w}
      else cur=trial;
      while(f.widthOfTextAtSize(cur,size)>maxW&&cur.length>1){
        var cut=cur.length-1;
        while(cut>1&&f.widthOfTextAtSize(cur.slice(0,cut),size)>maxW)cut--;
        out.push(cur.slice(0,cut));cur=cur.slice(cut);
      }
    });
    if(cur||!out.length)out.push(cur);
    return out;
  }
  function text(str,x,yy,f,size,color){page.drawText(String(str),{x:x,y:yy,size:size,font:f,color:color||C.ink})}
  function para(str,x,yy,f,size,color,maxW,lh){
    wrap(str,f,size,maxW).forEach(function(ln){text(ln,x,yy,f,size,color);yy-=lh});
    return yy;
  }
  function statusIcon(cx,cy,ok,rad,col,sym){
    page.drawCircle({x:cx,y:cy,size:rad,color:col||(ok?C.green:C.red)});
    if(ok){
      page.drawLine({start:{x:cx-rad*0.45,y:cy},end:{x:cx-rad*0.12,y:cy-rad*0.42},thickness:2.2,color:C.white});
      page.drawLine({start:{x:cx-rad*0.12,y:cy-rad*0.42},end:{x:cx+rad*0.5,y:cy+rad*0.45},thickness:2.2,color:C.white});
    }else{
      var sg=sym||'!';text(sg,cx-bold.widthOfTextAtSize(sg,rad*1.25)/2,cy-rad*0.45,bold,rad*1.25,C.white);
    }
  }
  function chip(x,yy,label,ok,info){
    var w=bold.widthOfTextAtSize(label,9.5)+22;
    page.drawRectangle({x:x,y:yy-5,width:w,height:19,color:info?C.card:(ok?C.greenBg:C.redBg),
      borderColor:info?C.plum:(ok?C.green:C.red),borderWidth:0.8});
    text(label,x+11,yy,bold,9.5,info?C.plum:(ok?C.green:C.red));
    return w;
  }
  function rangeBar(x,yy,w,row){
    if(row.v===null||row.v===undefined||row.lo===null||row.hi===null||row.lo===undefined||row.hi===undefined)return;
    var lo=row.lo,hi=row.hi,span=(hi-lo)||Math.abs(hi)||1;
    var min=lo-span*0.65,max=hi+span*0.65;
    var px=function(v){return x+Math.max(0,Math.min(1,(v-min)/(max-min)))*w};
    page.drawRectangle({x:x,y:yy,width:w,height:7,color:C.track});
    page.drawRectangle({x:px(lo),y:yy,width:Math.max(2,px(hi)-px(lo)),height:7,color:C.zone});
    var mx=px(row.v),ok=row.status==='Normal';
    page.drawLine({start:{x:mx,y:yy-3.5},end:{x:mx,y:yy+10.5},thickness:2.4,color:ok?C.green:C.red});
    page.drawCircle({x:mx,y:yy+3.5,size:4.6,color:ok?C.green:C.white,borderColor:ok?C.white:C.red,borderWidth:ok?1.2:2.2});
    text(tfhPdfClean(String(lo)),px(lo)-6,yy-11,font,7,C.muted);
    var hiS=tfhPdfClean(String(hi));
    text(hiS,px(hi)-font.widthOfTextAtSize(hiS,7)/2,yy-11,font,7,C.muted);
  }
  newPage();
  /* Title block */
  y=para(d.title,M,y,bold,17,C.ink,CW,21)-1;
  text(d.url,M,y,font,9,C.muted);y-=14;
  /* Meta card: name / date / report ID (+ sex, age) */
  var metaItems=[[ui('nameLabel'),d.name||ui('nameNotGiven')],
                 [ui('dateLabel'),d.date||stamp]];
  (d.extra||[]).forEach(function(e){
    var i=e.indexOf(':');if(i>0)metaItems.push([e.slice(0,i),e.slice(i+1).trim()]);
  });
  metaItems.push([ui('reportIdLabel'),reportId]);
  ensure(52);
  page.drawRectangle({x:M,y:y-38,width:CW,height:46,color:C.card,borderColor:C.line,borderWidth:0.7});
  var colW=CW/metaItems.length;
  metaItems.forEach(function(it,i){
    var x=M+14+i*colW;
    text(it[0].toUpperCase(),x,y-4,bold,7.5,C.plum);
    var val=String(it[1]),vs=10.5;
    while(vs>7.5&&bold.widthOfTextAtSize(val,vs)>colW-20)vs-=0.5;
    while(val.length>4&&bold.widthOfTextAtSize(val,vs)>colW-20)val=val.slice(0,-1);
    text(val,x,y-20,bold,vs,C.ink);
  });
  y-=54;
  /* One-glance summary banner + stat tiles */
  var counts=d.counts||{checked:d.rows.length,within:0,outside:0};
  /* Hacker 21 Dec: never show a green "[OK] 0 / 0" banner. Reports
     with real rows carry real counts (wired per tool); if counts are
     truly 0 the banner shows the summary only, no count head/tiles,
     and is red when there is an urgent note, neutral otherwise. */
  var noCounts=!counts.checked;
  var allOk=!noCounts&&counts.outside===0;
  ensure(84);
  page.drawRectangle({x:M,y:y-68,width:CW,height:76,color:(d.verdict==='PASS'||allOk)?C.greenBg:((d.verdict==='FAIL'||d.urgent)?C.redBg:C.card),
    borderColor:(d.verdict==='PASS'||allOk)?C.green:((d.verdict==='FAIL'||d.urgent)?C.red:C.line),borderWidth:1.1});
  statusIcon(M+34,y-32,d.verdict==='PASS'||allOk,17,(d.verdict==='DONE'&&!d.urgent)?C.plum:null,(d.verdict==='DONE'&&!d.urgent)?'i':'!');
  var isHw=/hardware/i.test(d.category||'');
  var verdict=d.verdict||(noCounts?'DONE':(allOk?'PASS':'FAIL'));
  var head=verdict==='PASS'?'Done — PASS ✓':verdict==='FAIL'?'Done — FAIL ✗':'Done — result ready';
  if(!noCounts)head+='  ·  '+counts.within+' / '+counts.checked+' '+ui(allOk?'withinRange':'outsideRange').toLowerCase();
  para(head,M+64,y-18,bold,19,verdict==='PASS'||allOk?C.green:(verdict==='FAIL'||d.urgent?C.red:C.ink),noCounts?CW-90:CW-210,22);
  if(d.summary)para(d.summary,M+64,y-44,font,9.5,C.ink,noCounts?CW-90:CW-210,12);
  /* Stat tiles, right side of banner */
  var tiles=[[counts.checked,ui('valuesChecked'),C.plum],
             [counts.within,ui('withinRange'),C.green],
             [counts.outside,ui('outsideRange'),C.red]];
  (noCounts?[]:tiles).forEach(function(t,i){
    var tx=W-M-138+i*46;
    page.drawRectangle({x:tx,y:y-60,width:42,height:52,color:C.white,borderColor:C.line,borderWidth:0.7});
    page.drawRectangle({x:tx,y:y-12,width:42,height:4,color:t[2]});
    var n=String(t[0]);
    text(n,tx+21-bold.widthOfTextAtSize(n,17)/2,y-36,bold,17,t[2]);
    wrap(t[1],font,6.3,38).slice(0,2).forEach(function(ln,j){
      text(ln,tx+21-font.widthOfTextAtSize(ln,6.3)/2,y-47-j*7.5,font,6.3,C.muted);
    });
  });
  y-=86;
  /* M2 test-conditions proof strip (hardware only, real values). */
  if(d.conditions&&d.conditions.length){
    ensure(52);
    page.drawRectangle({x:M,y:y-42,width:CW,height:50,color:C.cream,borderColor:C.line,borderWidth:0.7});
    var ccw=CW/Math.min(4,d.conditions.length);
    d.conditions.slice(0,4).forEach(function(it,i){
      var cx=M+12+i*ccw;
      text(String(it[0]).toUpperCase(),cx,y-6,bold,7,C.teal);
      wrap(String(it[1]),bold,9,ccw-18).slice(0,2).forEach(function(ln,j){text(ln,cx,y-20-j*11,bold,9,C.ink)});
    });
    y-=58;
  }
  /* Results table */
  var colX=[M,M+172,M+300,M+420],colW2=[164,120,112,103];
  function tableHead(){
    ensure(30);
    page.drawRectangle({x:M,y:y-20,width:CW,height:26,color:C.plumD});
    [(d.category?tfhPdfClean(d.category):ui('catMedicalTests')),ui('yourValue'),ui('typicalRange'),ui('statusLabel')]
      .forEach(function(h,i){text(h.toUpperCase(),colX[i]+10,y-12,bold,8,C.white)});
    y-=26;
  }
  tableHead();
  var _rseen={};d.rows=d.rows.filter(function(row){var k=row.name+'\u0001'+row.value;if(_rseen[k])return false;_rseen[k]=1;
    if(!row.statusWord||/^summary$/i.test(row.statusWord))row.statusWord=row.status==='Normal'?'✓ Normal':row.status==='Low'?'✗ Low':row.status==='High'?'✗ High':'• Recorded';return true});
  d.rows.forEach(function(row,idx){
    var ok=row.status==='Normal',info=row.status==='Info';
    var nameLines=wrap(row.name,bold,10.5,colW2[0]-16).slice(0,5);
    var valLines=wrap(row.value,bold,12,colW2[1]-14).slice(0,5);
    var rangeLines=wrap(row.rangeText,font,10,colW2[2]-14).slice(0,4);
    var hasBar=row.v!==null&&row.v!==undefined&&row.lo!==null&&row.hi!==null&&row.lo!==undefined&&row.hi!==undefined;
    var rowH=Math.max(62,Math.max(nameLines.length*12,valLines.length*14,rangeLines.length*13)+(hasBar?34:22));
    if(y-rowH<56){newPage();tableHead()}
    if(idx%2===1)page.drawRectangle({x:M,y:y-rowH,width:CW,height:rowH,color:C.rowAlt});
    page.drawRectangle({x:M,y:y-rowH,width:4,height:rowH,color:info?C.plum:(ok?C.green:C.red)});
    page.drawLine({start:{x:M,y:y-rowH},end:{x:W-M,y:y-rowH},thickness:0.6,color:C.line});
    nameLines.forEach(function(ln,i){text(ln,colX[0]+12,y-16-i*12,bold,10.5,C.ink)});
    if(row.cat&&nameLines.length<2)para(row.cat,colX[0]+12,y-29,font,8,C.muted,colW2[0]-16,10);
    valLines.forEach(function(ln,i){text(ln,colX[1]+10,y-16-i*14,bold,12,info?C.ink:(ok?C.green:C.red))});
    if(row.conv)para(row.conv,colX[1]+10,y-16-valLines.length*14,font,8,C.muted,colW2[1]-14,10);
    rangeLines.forEach(function(ln,i){text(ln,colX[2]+10,y-16-i*13,font,10,C.ink)});
    chip(colX[3]+8,y-18,row.statusWord,ok,info);
    if(hasBar)rangeBar(colX[0]+12,y-rowH+16,270,row);
    y-=rowH;
  });
  y-=10;
  /* Explanation cards */
  var withWhy=d.rows.filter(function(r){return r.why&&r.status!=='Normal'});
  if(withWhy.length){
    ensure(26);
    text(ui('explanationLabel').toUpperCase(),M,y,bold,10,C.plum);y-=8;
    page.drawLine({start:{x:M,y:y},end:{x:W-M,y:y},thickness:1.4,color:C.plum});y-=14;
    withWhy.forEach(function(row){
      var ok=row.status==='Normal';
      var lines=wrap(row.why,font,9.5,CW-56),cardH=Math.max(52,lines.length*13+38);
      ensure(cardH+8);
      page.drawRectangle({x:M,y:y-cardH+12,width:CW,height:cardH,color:C.card,
        borderColor:C.line,borderWidth:0.7});
      page.drawRectangle({x:M,y:y-cardH+12,width:4,height:cardH,color:ok?C.green:C.red});
      statusIcon(M+22,y-8,ok,9);
      text(row.name,M+40,y-12,bold,10,C.ink);
      var yy=y-28;
      lines.forEach(function(ln){text(ln,M+40,yy,font,9.5,C.ink);yy-=13});
      y-=cardH+6;
    });
    y-=4;
  }
  /* Notes / next step — amber box, separate */
  (d.next?[d.next].concat(d.notes||[]):(d.notes||[])).forEach(function(note){
    var lines=wrap(note,font,9.5,CW-52),h=lines.length*13+20;
    ensure(h+8);
    page.drawRectangle({x:M,y:y-h+12,width:CW,height:h,color:C.amberBg,
      borderColor:C.amber,borderWidth:0.9});
    statusIcon(M+22,y-8,false,9,C.amber);
    var yy=y-12;
    lines.forEach(function(ln){text(ln,M+40,yy,font,9.5,C.ink);yy-=13});
    y-=h+8;
  });
  /* Caution / urgent — its own red box, never mixed into body */
  if(d.urgent){
    var uText=d.urgent.replace(/^\[!\]\s*/,'');
    var ulines=wrap(uText,bold,10,CW-56),uh=ulines.length*14+22;
    ensure(uh+8);
    page.drawRectangle({x:M,y:y-uh+12,width:CW,height:uh,color:C.redBg,
      borderColor:C.redD,borderWidth:2});
    statusIcon(M+24,y-10,false,12);
    var uy=y-14;
    ulines.forEach(function(ln){text(ln,M+46,uy,bold,10,C.red);uy-=14});
    y-=uh+10;
  }
  /* Source — small separate strip */
  if(d.source){
    var slines=wrap(d.source,font,8.5,CW-28),sh=slines.length*11.5+16;
    ensure(sh+8);
    page.drawRectangle({x:M,y:y-sh+12,width:CW,height:sh,color:C.white,
      borderColor:C.line,borderWidth:0.7});
    page.drawRectangle({x:M,y:y-sh+12,width:4,height:sh,color:C.plum});
    var sy=y-10;
    slines.forEach(function(ln){text(ln,M+14,sy,font,8.5,C.muted);sy-=11.5});
    y-=sh+8;
  }
  /* Disclaimer — its own clearly boxed section */
  if(d.disclaimer){
    var dlines=wrap(d.disclaimer,font,9,CW-56),dh=dlines.length*12.5+22;
    ensure(dh+8);
    page.drawRectangle({x:M,y:y-dh+12,width:CW,height:dh,color:C.card,
      borderColor:C.plum,borderWidth:1.1});
    statusIcon(M+24,y-10,false,10,C.plum,'i');
    var dy=y-14;
    dlines.forEach(function(ln){text(ln,M+44,dy,font,9,C.ink);dy-=12.5});
    y-=dh+12;
  }
  /* Verify-this-report card: QR opens the verify page with only the
     report ID + checksum (no personal/health data). Honest wording:
     MATCH = text unchanged since checksum; never tamper-proof. */
  var verifyUrl=d.url.replace(/[^/]+\/$/,'')+'verify-report/?id='+reportId+
    (checksum?'&c='+checksum:'');
  var qr=tfhQrMatrix(verifyUrl),qrCell=tfhPdfQrCell(qr);
  var qrSize=qr?qr.length*qrCell:0,cardH2=Math.max(142,qrSize+30);
  ensure(cardH2+10);
  page.drawRectangle({x:M,y:y-cardH2+12,width:CW,height:cardH2,color:C.card,
    borderColor:C.line,borderWidth:0.7});
  page.drawRectangle({x:M,y:y+8,width:CW,height:4,color:C.coral});
  var tx2=M+16;
  if(qr){
    var qx=M+16,qy=y-cardH2+26;
    page.drawRectangle({x:qx-4*qrCell,y:qy-4*qrCell,width:qrSize+8*qrCell,height:qrSize+8*qrCell,color:C.white});
    qr.forEach(function(row,rr){row.forEach(function(v,cc){
      if(v)page.drawRectangle({x:qx+cc*qrCell,y:qy+qrSize-(rr+1)*qrCell,
        width:qrCell,height:qrCell,color:C.ink});
    })});
    tx2=qx+qrSize+22;
  }
  var tw=W-M-tx2-14,ty=y-12;
  statusIcon(tx2+9,ty-3,true,9,C.green,'ok');
  text(extra[2],tx2+24,ty,bold,12.5,C.ink);ty-=17;
  ty=para('1. '+extra[3],tx2,ty,font,8.8,C.ink,tw,11)-1;
  ty=para('2. '+extra[4],tx2,ty,font,8.8,C.ink,tw,11)-1;
  ty=para('3. '+extra[5],tx2,ty,font,8.8,C.ink,tw,11)-3;
  ty=para(ui('reportIdLabel')+': '+reportId+(checksum?'   ·   '+ui('checksumLabel')+': '+checksum:''),
    tx2,ty,bold,8.5,C.plumD,tw,11)-2;
  ty=para(verifyUrl,tx2,ty,font,7.8,C.muted,tw,10)-2;
  ty=para(extra[6],tx2,ty,font,8,C.muted,tw,10.5);
  y-=cardH2+10;
  ensure(30);
  y=para(extra[0]+'  support@miroriva.com',M,y,font,8.5,C.muted,CW,11)-2;
  para(ui('generatedOn').replace('{datetime}',stamp),M,y,font,8,C.muted,CW,10.5);
  tfhPdfFooter(pages,fonts,C,W,M,d.title,reportId,checksum);
  doc.setTitle(d.title+' — Miroriva '+ui('pdfReportTitle'));
  doc.setAuthor('Miroriva');
  doc.setSubject(reportId);
  var bytes=await doc.save();
  return {blob:new Blob([bytes],{type:'application/pdf'}),
          filename:r.filename.replace(/\.txt$/i,'')+'.pdf',
          reportId:reportId};
}
/* PDF Stage 3 (19 Dec 2026, Zain order): calculators/finance download
   a branded graphics-first PDF report (like medical), not .txt.
   Generic: summary banner, clean results table parsed from the exact
   result brief, disclaimer box, report ID + checksum + verify QR.
   Non-Latin languages keep complete .txt until fonts are proven. */
async function tfhMakeCalcPdfReport(r){
  if(!TFH_PDF_LANGS[CUR_LANG])return null;
  var clean=tfhPdfClean(r.text);
  var ui=function(k){return tfhPdfClean(T(k))};
  if(!tfhPdfEncodable(clean))return null;
  await ensurePdfLib(true);
  var reportId=tfhPdfId(),checksum=await tfhPdfChecksum(r.text);
  var now=new Date(),stamp=now.toLocaleString(CUR_LANG==='en'?'en-GB':CUR_LANG,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  var doc=await PDFLib.PDFDocument.create();
  var fonts=await tfhPdfFonts(doc),font=fonts.font,bold=fonts.bold;
  var C=tfhPdfColors();
  var W=595.28,H=841.89,M=36,CW=W-M*2,pages=[],page=null,y=0;
  function newPage(){page=doc.addPage([W,H]);pages.push(page);
    y=tfhPdfHeader(page,fonts,C,{W:W,H:H,M:M,compact:pages.length>1,profile:'Projection',
      category:r.calc.category||'Calculator',accent:C.indigo});}
  function ensure(h){if(y-h<56)newPage()}
  function wrap(text,f,size,maxW){var words=String(text||'').split(/\s+/).filter(Boolean),out=[],cur='';
    words.forEach(function(w){var trial=cur?cur+' '+w:w;
      if(f.widthOfTextAtSize(trial,size)>maxW&&cur){out.push(cur);cur=w}else cur=trial;
      while(f.widthOfTextAtSize(cur,size)>maxW&&cur.length>1){var cut=cur.length-1;while(cut>1&&f.widthOfTextAtSize(cur.slice(0,cut),size)>maxW)cut--;out.push(cur.slice(0,cut));cur=cur.slice(cut);}});
    if(cur||!out.length)out.push(cur);return out;}
  function text(str,x,yy,f,size,color){page.drawText(String(str),{x:x,y:yy,size:size,font:f,color:color||C.ink})}
  function para(str,x,yy,f,size,color,maxW,lh){wrap(str,f,size,maxW).forEach(function(ln){text(ln,x,yy,f,size,color);yy-=lh});return yy;}
  newPage();
  y=para(tfhPdfClean(r.calc.title),M,y,bold,17,C.ink,CW,21)-1;
  text(r.calc.url,M,y,font,9,C.muted);y-=16;
  ensure(52);page.drawRectangle({x:M,y:y-38,width:CW,height:46,color:C.card,borderColor:C.line,borderWidth:0.7});
  [[ui('dateLabel'),stamp],[ui('reportIdLabel'),reportId]].forEach(function(it,i){var x=M+14+i*(CW/2);
    text(it[0].toUpperCase(),x,y-4,bold,7.5,C.plum);text(String(it[1]),x,y-20,bold,10.5,C.ink);});
  y-=54;
  if(r.calc.summary){var sl=wrap(tfhPdfClean(r.calc.summary),font,9.5,CW-76),sh=Math.max(72,sl.length*13+44);ensure(sh+8);
    page.drawRectangle({x:M,y:y-sh+12,width:CW,height:sh,color:C.indigoBg,borderColor:C.indigo,borderWidth:1.1});
    page.drawCircle({x:M+30,y:y-sh/2+10,size:15,color:C.indigo});
    page.drawLine({start:{x:M+23,y:y-sh/2+10},end:{x:M+28,y:y-sh/2+4},thickness:2.4,color:C.white});
    page.drawLine({start:{x:M+28,y:y-sh/2+4},end:{x:M+38,y:y-sh/2+17},thickness:2.4,color:C.white});
    text('Done — result ready',M+56,y-18,bold,17,C.ink);var sy=y-40;sl.forEach(function(ln){text(ln,M+56,sy,font,9.5,C.ink);sy-=13});y-=sh+8;}
  /* Optional structured plug-ins: tiles, milestone chart (M3 data
     is supplied by the tool from its own model, never parsed or
     invented here), sensitivity table. */
  if(r.calc.tiles&&r.calc.tiles.length){
    ensure(66);var tw2=CW/Math.min(4,r.calc.tiles.length);
    r.calc.tiles.slice(0,4).forEach(function(t,i){
      var tx3=M+i*tw2;
      page.drawRectangle({x:tx3+3,y:y-54,width:tw2-6,height:60,color:C.white,borderColor:C.line,borderWidth:0.7});
      page.drawRectangle({x:tx3+3,y:y+2,width:tw2-6,height:4,color:C.indigo});
      var tv=tfhPdfClean(String(t[1]));while(tv.length>4&&bold.widthOfTextAtSize(tv,14)>tw2-18)tv=tv.slice(0,-1);
      text(tv,tx3+12,y-24,bold,14,C.indigoD);
      wrap(tfhPdfClean(String(t[0])),font,8,tw2-20).slice(0,2).forEach(function(ln,j){text(ln,tx3+12,y-38-j*10,font,8,C.muted)});
    });y-=72;
  }
  if(r.calc.chart&&r.calc.chart.length>1){
    var ch=r.calc.chart.filter(function(p){return isFinite(p.value)}).slice(0,8);
    if(ch.length>1){
      ensure(150);text('MILESTONES',M,y,bold,9,C.indigoD);y-=12;
      var maxV=Math.max.apply(null,ch.map(function(p){return Math.abs(p.value)}))||1;
      var bw=CW/ch.length,base=y-104;
      page.drawLine({start:{x:M,y:base},end:{x:W-M,y:base},thickness:0.8,color:C.line});
      ch.forEach(function(p,i){
        var bh=Math.max(4,Math.abs(p.value)/maxV*88),bx=M+i*bw+bw*0.22;
        page.drawRectangle({x:bx,y:base,width:bw*0.56,height:bh,color:i===ch.length-1?C.coral:C.indigo});
        var vl=tfhPdfClean(String(p.display||p.value));
        text(vl,bx+bw*0.28-bold.widthOfTextAtSize(vl,7.5)/2,base+bh+5,bold,7.5,C.ink);
        var ll=tfhPdfClean(String(p.label));
        text(ll,bx+bw*0.28-font.widthOfTextAtSize(ll,7.5)/2,base-13,font,7.5,C.muted);
      });y=base-28;
    }
  }
  if(r.calc.sensitivity&&r.calc.sensitivity.length){
    ensure(34+r.calc.sensitivity.length*24);
    text('WHAT-IF SENSITIVITY',M,y,bold,9,C.indigoD);y-=8;
    r.calc.sensitivity.slice(0,5).forEach(function(row,i){
      var rh2=24;if(y-rh2<56)newPage();
      if(i%2===0)page.drawRectangle({x:M,y:y-rh2,width:CW,height:rh2,color:C.indigoBg});
      row.slice(0,4).forEach(function(cell,j){
        text(tfhPdfClean(String(cell)),M+12+j*(CW/4),y-16,j===0?bold:font,9,C.ink);
      });y-=rh2;
    });y-=10;
  }
  var _cseen={},rows=r.calc.rows.slice(0,60).map(function(rw){return [tfhPdfClean(rw[0]),tfhPdfClean(rw[1])]}).filter(function(rw){var k=rw[0]+'\u0001'+rw[1];if(_cseen[k])return false;_cseen[k]=1;return true});
  function tableHead(){ensure(30);page.drawRectangle({x:M,y:y-20,width:CW,height:26,color:C.plumD});
    text('DETAILS',M+10,y-12,bold,8,C.white);
    text(ui('yourValue').toUpperCase(),M+300,y-12,bold,8,C.white);y-=26;}
  if(rows.length){tableHead();
    rows.forEach(function(row,idx){var nl=wrap(row[0],bold,10,268),vl=wrap(row[1],font,10.5,190);
      var rh=Math.max(34,Math.max(nl.length,vl.length)*13+16);
      if(y-rh<56){newPage();tableHead()}
      if(idx%2===1)page.drawRectangle({x:M,y:y-rh,width:CW,height:rh,color:C.rowAlt});
      page.drawRectangle({x:M,y:y-rh,width:4,height:rh,color:C.coral});
      page.drawLine({start:{x:M,y:y-rh},end:{x:W-M,y:y-rh},thickness:0.6,color:C.line});
      nl.slice(0,4).forEach(function(ln,i){text(ln,M+12,y-17-i*13,bold,10,C.ink)});
      vl.slice(0,4).forEach(function(ln,i){text(ln,M+300,y-17-i*13,i===0?bold:font,10.5,C.ink)});
      y-=rh;});y-=10;}
  var disc=ui('pdfAbout')+' '+ui('pdfContact');
  var dl=wrap(disc,font,9,CW-28),dh=dl.length*12.5+20;ensure(dh+8);
  page.drawRectangle({x:M,y:y-dh+12,width:CW,height:dh,color:C.card,borderColor:C.plum,borderWidth:1.1});
  var dy=y-14;dl.forEach(function(ln){text(ln,M+14,dy,font,9,C.ink);dy-=12.5});y-=dh+12;
  var verifyUrl=r.calc.url.replace(/[^/]+\/$/,'')+'verify-report/?id='+reportId+(checksum?'&c='+checksum:'');
  var qr=tfhQrMatrix(verifyUrl),qrCell=tfhPdfQrCell(qr),qrSize=qr?qr.length*qrCell:0,cardH=Math.max(142,qrSize+30);
  ensure(cardH+10);page.drawRectangle({x:M,y:y-cardH+12,width:CW,height:cardH,color:C.card,borderColor:C.line,borderWidth:0.7});
  page.drawRectangle({x:M,y:y+8,width:CW,height:4,color:C.coral});
  var tx=M+16;
  if(qr){var qx=M+16,qy=y-cardH+26;page.drawRectangle({x:qx-4*qrCell,y:qy-4*qrCell,width:qrSize+8*qrCell,height:qrSize+8*qrCell,color:C.white});
    qr.forEach(function(row,rr){row.forEach(function(v,cc){if(v)page.drawRectangle({x:qx+cc*qrCell,y:qy+qrSize-(rr+1)*qrCell,width:qrCell,height:qrCell,color:C.ink})})});
    tx=qx+qrSize+22;}
  var tw=W-M-tx-14,ty=y-12;
  text(ui('verifyTitle'),tx,ty,bold,12.5,C.ink);ty-=17;
  ty=para('1. '+ui('verifyStep1'),tx,ty,font,8.8,C.ink,tw,11)-1;
  ty=para('2. '+ui('verifyStep2'),tx,ty,font,8.8,C.ink,tw,11)-1;
  ty=para('3. '+ui('verifyStep3'),tx,ty,font,8.8,C.ink,tw,11)-3;
  ty=para(ui('reportIdLabel')+': '+reportId+(checksum?'   ·   '+ui('checksumLabel')+': '+checksum:''),tx,ty,bold,8.5,C.plumD,tw,11)-2;
  ty=para(verifyUrl,tx,ty,font,7.8,C.muted,tw,10)-2;
  para(ui('verifyMatchNote'),tx,ty,font,8,C.muted,tw,10.5);y-=cardH+10;
  ensure(30);y=para(ui('pdfAbout')+'  support@miroriva.com',M,y,font,8.5,C.muted,CW,11)-2;
  para(ui('generatedOn').replace('{datetime}',stamp),M,y,font,8,C.muted,CW,10.5);
  tfhPdfFooter(pages,fonts,C,W,M,tfhPdfClean(r.calc.title),reportId,checksum);
  doc.setTitle(tfhPdfClean(r.calc.title)+' — Miroriva '+ui('pdfReportTitle'));doc.setAuthor('Miroriva');doc.setSubject(reportId);
  var bytes=await doc.save();
  return {blob:new Blob([bytes],{type:'application/pdf'}),filename:r.filename.replace(/\.txt$/i,'')+'.pdf',reportId:reportId};
}

/* Profile C receipt (PDF v2): optional secondary summary for file /
   image tools. It NEVER blocks or replaces the converted download;
   before/after values are the real input/output sizes only. */
var TFH_RECEIPT={};
async function tfhMakeReceiptPdfReport(r){
  if(!TFH_PDF_LANGS[CUR_LANG])return null;
  var clean=tfhPdfClean(r.text),ui=function(k){return tfhPdfClean(T(k))};
  if(!tfhPdfEncodable(clean))return null;
  await ensurePdfLib(true);
  var rc=r.receipt,reportId=tfhPdfId(),checksum=await tfhPdfChecksum(r.text);
  var now=new Date(),stamp=now.toLocaleString(CUR_LANG==='en'?'en-GB':CUR_LANG,
    {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  var doc=await PDFLib.PDFDocument.create();
  var fonts=await tfhPdfFonts(doc),font=fonts.font,bold=fonts.bold,C=tfhPdfColors();
  var W=595.28,H=841.89,M=36,CW=W-M*2,pages=[],page=null,y=0;
  function newPage(){page=doc.addPage([W,H]);pages.push(page);
    y=tfhPdfHeader(page,fonts,C,{W:W,H:H,M:M,compact:pages.length>1,profile:'File receipt',
      category:rc.category||'File Tools',accent:C.amber});}
  function ensure(h){if(y-h<56)newPage()}
  function wrap(text,f,size,maxW){var words=String(text||'').split(/\s+/).filter(Boolean),out=[],cur='';
    words.forEach(function(w){var trial=cur?cur+' '+w:w;
      if(f.widthOfTextAtSize(trial,size)>maxW&&cur){out.push(cur);cur=w}else cur=trial;});
    if(cur||!out.length)out.push(cur);return out;}
  function text(str,x,yy,f,size,color){page.drawText(String(str),{x:x,y:yy,size:size,font:f,color:color||C.ink})}
  function para(str,x,yy,f,size,color,maxW,lh){wrap(str,f,size,maxW).forEach(function(ln){text(ln,x,yy,f,size,color);yy-=lh});return yy;}
  newPage();
  y=para(tfhPdfClean(rc.title),M,y,bold,18,C.ink,CW,22)-1;
  text(rc.url,M,y,font,9,C.muted);y-=16;
  ensure(52);page.drawRectangle({x:M,y:y-38,width:CW,height:46,color:C.card,borderColor:C.line,borderWidth:0.7});
  [[ui('dateLabel'),stamp],[ui('reportIdLabel'),reportId]].forEach(function(it,i){
    var x=M+14+i*(CW/2);text(it[0].toUpperCase(),x,y-4,bold,7.5,C.amberD);
    text(String(it[1]),x,y-20,bold,10.5,C.ink);});
  y-=64;
  var delta=(rc.beforeBytes>0)?Math.round((1-rc.afterBytes/rc.beforeBytes)*100):null;
  var head='Done — '+(delta===null?'processing complete':(delta>=0?delta+'% smaller':'output is '+Math.abs(delta)+'% larger'));
  ensure(76);page.drawRectangle({x:M,y:y-62,width:CW,height:70,color:C.amberBg,borderColor:C.amber,borderWidth:1.1});
  page.drawCircle({x:M+32,y:y-26,size:16,color:C.amber});
  page.drawLine({start:{x:M+25,y:y-26},end:{x:M+30,y:y-32},thickness:2.4,color:C.white});
  page.drawLine({start:{x:M+30,y:y-32},end:{x:M+40,y:y-19},thickness:2.4,color:C.white});
  para(head,M+60,y-22,bold,17,C.amberD,CW-80,20);
  para(tfhPdfClean(rc.info||'Your file is ready. Details are below.'),M+60,y-44,font,9.5,C.ink,CW-80,12);
  y-=84;
  /* M4 before/after delta cards */
  ensure(120);
  var cardW=(CW-52)/2;
  [['BEFORE (INPUT)',rc.beforeName,rc.beforeLabel],['AFTER (OUTPUT)',rc.afterName,rc.afterLabel]]
  .forEach(function(card,i){
    var x=M+i*(cardW+52);
    page.drawRectangle({x:x,y:y-104,width:cardW,height:112,color:C.white,borderColor:C.line,borderWidth:0.8});
    page.drawRectangle({x:x,y:y+4,width:cardW,height:4,color:i?C.green:C.slate});
    text(card[0],x+14,y-18,bold,8,C.muted);
    para(tfhPdfClean(String(card[2]||'')),x+14,y-42,bold,16,C.ink,cardW-28,19);
    para(tfhPdfClean(String(card[1]||'')),x+14,y-72,font,9,C.muted,cardW-28,12);
  });
  page.drawLine({start:{x:M+cardW+12,y:y-48},end:{x:M+cardW+38,y:y-48},thickness:2.4,color:C.coral});
  page.drawLine({start:{x:M+cardW+30,y:y-56},end:{x:M+cardW+40,y:y-48},thickness:2.4,color:C.coral});
  page.drawLine({start:{x:M+cardW+30,y:y-40},end:{x:M+cardW+40,y:y-48},thickness:2.4,color:C.coral});
  y-=128;
  ensure(58);
  var dl=wrap(ui('pdfAbout')+'  support@miroriva.com',font,9,CW-28),dh=dl.length*12.5+20;
  page.drawRectangle({x:M,y:y-dh+12,width:CW,height:dh,color:C.card,borderColor:C.amber,borderWidth:1});
  var dy=y-14;dl.forEach(function(ln){text(ln,M+14,dy,font,9,C.ink);dy-=12.5});y-=dh+12;
  var verifyUrl=rc.url.replace(/[^/]+\/$/,'')+'verify-report/?id='+reportId+(checksum?'&c='+checksum:'');
  var qr=tfhQrMatrix(verifyUrl),qrCell=tfhPdfQrCell(qr),qrSize=qr?qr.length*qrCell:0;
  var cardH=Math.max(142,qrSize+30);ensure(cardH+10);
  page.drawRectangle({x:M,y:y-cardH+12,width:CW,height:cardH,color:C.card,borderColor:C.line,borderWidth:0.7});
  page.drawRectangle({x:M,y:y+8,width:CW,height:4,color:C.coral});
  var tx=M+16;
  if(qr){var qx=M+16,qy=y-cardH+26;
    page.drawRectangle({x:qx-4*qrCell,y:qy-4*qrCell,width:qrSize+8*qrCell,height:qrSize+8*qrCell,color:C.white});
    qr.forEach(function(row,rr){row.forEach(function(v,cc){
      if(v)page.drawRectangle({x:qx+cc*qrCell,y:qy+qrSize-(rr+1)*qrCell,width:qrCell,height:qrCell,color:C.ink});})});
    tx=qx+qrSize+22;}
  var tw=W-M-tx-14,ty=y-12;
  text(ui('verifyTitle'),tx,ty,bold,12.5,C.ink);ty-=17;
  ty=para('1. '+ui('verifyStep1'),tx,ty,font,8.8,C.ink,tw,11)-1;
  ty=para('2. '+ui('verifyStep2'),tx,ty,font,8.8,C.ink,tw,11)-1;
  ty=para('3. '+ui('verifyStep3'),tx,ty,font,8.8,C.ink,tw,11)-3;
  ty=para(ui('reportIdLabel')+': '+reportId+(checksum?'   ·   '+ui('checksumLabel')+': '+checksum:''),tx,ty,bold,8.5,C.amberD,tw,11)-2;
  ty=para(verifyUrl,tx,ty,font,7.8,C.muted,tw,10)-2;
  para(ui('verifyMatchNote'),tx,ty,font,8,C.muted,tw,10.5);y-=cardH+10;
  ensure(8);para(ui('generatedOn').replace('{datetime}',stamp),M,y,font,8,C.muted,CW,10.5);
  tfhPdfFooter(pages,fonts,C,W,M,tfhPdfClean(rc.title),reportId,checksum);
  doc.setTitle(tfhPdfClean(rc.title)+' — Miroriva receipt');doc.setAuthor('Miroriva');doc.setSubject(reportId);
  var bytes=await doc.save();
  return {blob:new Blob([bytes],{type:'application/pdf'}),
    filename:r.filename.replace(/\.txt$/i,'')+'.pdf',reportId:reportId};
}
async function tfhDownloadReceipt(id){
  if(tfhStaleGuard()||(typeof tfhDlTooSoon==='function'&&tfhDlTooSoon())
     ||(typeof _tfhDlBusy!=='undefined'&&_tfhDlBusy['receipt:'+id]))return;
  var r=TFH_RECEIPT[id];if(!r)return;
  if(typeof _tfhDlBusy!=='undefined')_tfhDlBusy['receipt:'+id]=1;
  try{return await tfhDownloadReceiptInner(r)}finally{
    if(typeof _tfhDlBusy!=='undefined')delete _tfhDlBusy['receipt:'+id]}
}
async function tfhDownloadReceiptInner(r){
  if(TFH_PDF_LANGS[CUR_LANG]){
    tfhToast(T('pdfMaking'),4000,'info');
    try{
      var pdf=await tfhMakeReceiptPdfReport(r);
      if(pdf){tfhSaveBlob(pdf.blob,pdf.filename);tfhToast(r.msg,5000,'success');return}
    }catch(e){
      tfhSaveBlob(new Blob([r.text],{type:'text/plain'}),r.filename);
      tfhToast(T('pdfFailed'),7000,'error');return;
    }
  }
  tfhSaveBlob(new Blob([r.text],{type:'text/plain'}),r.filename);
  tfhToast(T('pdfFallback'),8000,'warning');
}
/* Verify-report page (16 Dec 2026, Zain): reports are made on the
   visitor's device with no server/database, so verification honestly
   recomputes the SHA-256 checksum from the pasted report text and
   compares it with the checksum printed on the PDF. MATCH = text
   unchanged since checksum was made; it never proves who made it. */
function tfhVerifyPrefill(){
  try{var q=new URLSearchParams(location.search);
    if(q.get('id')&&$('verifyId'))$('verifyId').value=q.get('id');
    if(q.get('c')&&$('verifyChecksum'))$('verifyChecksum').value=q.get('c');
  }catch(e){}
}
function tfhVerifyClear(){
  ['verifyId','verifyChecksum','verifyText'].forEach(function(id){if($(id))$(id).value=''});
  var r=$('verifyResult');if(r){r.className='verifyResult';r.textContent=''}
}
async function tfhVerifyReport(){
  var out=$('verifyResult'),txt=($('verifyText')||{}).value||'',
      want=(($('verifyChecksum')||{}).value||'').trim().toLowerCase();
  function show(ok,head,note){out.className='verifyResult '+(ok?'ok':'bad');
    out.textContent='';var b=document.createElement('span');
    b.textContent=(ok?'\u2713 ':'[!] ')+head;out.appendChild(b);
    var sm=document.createElement('small');sm.textContent=note;out.appendChild(sm);}
  if(!txt.trim()||!want){show(false,T('verifyNeed'),T('verifyPrivacy'));return}
  if(/^[0-9a-f]{17,64}$/.test(want))want=want.slice(0,16);
  /* Hacker 21 Dec: copy/paste often adds a trailing newline or
     spaces — trim the ends only; any internal change still fails. */
  var got=await tfhPdfChecksum(txt.trim());
  if(got&&got===want)show(true,T('verifyMatch'),T('verifyMatchNote'));
  else show(false,T('verifyNoMatch'),T('verifyNoMatchNote'));
}
function tfhSaveBlob(blob,filename){
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');a.href=url;a.download=tfhSafeDownloadName(filename);
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(url)},4000);
}

var TFH_REPORT={};
/* Hacker 21 Dec: (a) a double-tap on Run can land its second tap on
   the Download button after the layout shift — ignore download taps
   in the first 400 ms after a result renders; (b) a rapid double
   click on Download report must not make two PDFs with two IDs. */
var _tfhDlBusy={};
function tfhDlTooSoon(){
  return typeof SharedUtils!=='undefined'&&SharedUtils._resultAt
    &&(Date.now()-SharedUtils._resultAt<400);
}
/* Download-format rule (21 Dec 2026, Zain catch on Refresh Rate):
   which tools' result download is a branded PDF report, and which
   profile. File-output categories and the three text-output tools
   (dedupe / extract text / image-to-text) are deliberately absent:
   their .txt IS the requested output. Medical tools wire their own
   TFH_REPORT. verify.mjs audits every registry tool against this. */
function tfhReportProfileFor(tool){
  if(!tool)return null;
  if(['loan-finance','income-tax','saving-investing','student-education','health-fitness','math','time-date'].indexOf(tool.cat)>-1)return 'calc';
  if(['hardware-tests','ai-world','digital-money-crypto','internet-network','digital-authenticity-forensics'].indexOf(tool.cat)>-1)return 'proof';
  if(tool.id==='character-counter')return 'proof';
  return null;
}
function tfhBuildReportFromText(tool,txt,filename,info){
  var lines=String(txt||'').split(/\r?\n/).map(function(l){return l.trim()}).filter(Boolean);
  var pairs=[];
  lines.forEach(function(l){
    if(/^Miroriva\b/.test(l)||/^https?:/.test(l)||/^Generated with/.test(l))return;
    var i=l.indexOf(':');
    if(i>2&&i<70)pairs.push([l.slice(0,i).trim(),l.slice(i+1).trim()]);
    else if(l.length>3)pairs.push([l,'']);
  });
  /* Zain catch 23 Dec (microphone PDF): dedupe identical rows,
     drop the bare tool-title row, plain PASS/Working status chips
     (never meaningless 'Summary'), and never copy on-screen
     'summary is above' wording into the PDF where the table is
     below the banner. */
  var _seen={},_title0=toolText(tool).title;
  pairs=pairs.filter(function(pr){
    if(!pr[1]&&(pr[0]===_title0||/\u2014\s*Miroriva$/i.test(pr[0])||pr[0].toLowerCase()===String(_title0).toLowerCase()))return false;
    if(/^(done\s*\u2014\s*)?.*\bready (above|below)\.?$/i.test(pr[0])&&!pr[1])return false;
    var k=pr[0]+'\u0001'+pr[1];if(_seen[k])return false;_seen[k]=1;return true;
  }).slice(0,60);
  var _pos=pairs.some(function(pr){return /^(yes|✓|pass|working|detected|ok)\b/i.test(pr[1])||/✓|working|detected/i.test(pr[0]+' '+pr[1])});
  var _neg=pairs.some(function(pr){return /^(no|✗|fail|not detected|denied|error)\b/i.test(pr[1])});
  function _chip(pr){
    if(/^(yes|✓|pass|working|detected|ok)\b/i.test(pr[1]))return '✓ Working';
    if(/^(no|✗|fail|not detected|denied|error)\b/i.test(pr[1]))return '✗ Check this';
    return '• Recorded';
  }
  var _isProof=tfhReportProfileFor(tool)==='proof';
  var _verdict=_isProof?(_neg?'FAIL':(_pos?'PASS':'DONE')):'DONE';
  var _facts=pairs.filter(function(pr){return pr[1]}).slice(0,3).map(function(pr){return pr[0]+': '+pr[1]}).join(' · ');
  var _summary=info||'';
  if(!_summary||/(summary|result) is (above|below)|ready (above|below)/i.test(_summary))
    _summary=_facts||(_verdict==='PASS'?'It is working.':_verdict==='FAIL'?'Something needs checking.':'Your result is ready.');
  var _next=_verdict==='PASS'?'Next step: ready to use. Keep this report if you need proof.'
    :_verdict==='FAIL'?'Next step: check the item marked “Check this”, fix it, then run the test again.'
    :'Next step: check the details below before you use or share this result.';
  var title=toolText(tool).title,url=tfhToolLink(tool.slug);
  if(tfhReportProfileFor(tool)==='proof'){
    var catLabel='';
    try{catLabel=T(CAT_LABEL[tool.cat]||'')}catch(e){}
    return {text:txt,filename:filename,msg:T('reportDownloaded'),
      proof:{title:title,slug:tool.slug,verdict:_verdict,summary:_summary,next:_next,category:catLabel||tool.cat,
        /* Neutral Info rows: measured/result lines exactly as the
           tool reported them — never an invented PASS/FAIL. */
        counts:{checked:0,within:0,outside:0},
        rows:pairs.map(function(pr){return {name:pr[0],value:pr[1],rangeText:'',
          status:'Info',statusWord:_chip(pr)}})}};
  }
  return {text:txt,filename:filename,msg:T('reportDownloaded'),
    calc:{title:title,url:url,verdict:_verdict,summary:_summary,next:_next,rows:pairs}};
}
async function tfhDownloadReport(id){
  if(tfhStaleGuard()||tfhDlTooSoon()||_tfhDlBusy[id])return;
  var r=TFH_REPORT[id];if(!r)return;
  _tfhDlBusy[id]=1;
  try{
    if(TFH_PDF_LANGS[CUR_LANG]){
      tfhToast(T('pdfMaking'),4000,'info');
      try{
        var pdf=r.calc?await tfhMakeCalcPdfReport(r):await tfhMakePdfReport(r);
        if(pdf){tfhSaveBlob(pdf.blob,pdf.filename);tfhToast(r.msg,5000,'success');return}
      }catch(e){
        tfhSaveBlob(new Blob([r.text],{type:'text/plain'}),r.filename);
        tfhToast(T('pdfFailed'),7000,'error');return;
      }
    }
    /* Language/script not proven for PDF yet: complete .txt brief,
       clear message, never missing letters. */
    tfhSaveBlob(new Blob([r.text],{type:'text/plain'}),r.filename);
    tfhToast(T('pdfFallback'),8000,'warning');
  }finally{delete _tfhDlBusy[id]}
}
async function tfhViewReport(id){
  if(tfhStaleGuard()||_tfhDlBusy['view:'+id])return;
  var r=TFH_REPORT[id];if(!r)return;
  _tfhDlBusy['view:'+id]=1;
  try{return await tfhViewReportInner(r)}finally{delete _tfhDlBusy['view:'+id]}
}
async function tfhViewReportInner(r){
  var w=null;
  try{w=window.open('','_blank')}catch(e){}
  if(w){try{w.opener=null}catch(e){}}
  var blob=null,isPdf=false;
  if(TFH_PDF_LANGS[CUR_LANG]){
    try{var pdf=r.calc?await tfhMakeCalcPdfReport(r):await tfhMakePdfReport(r);
      if(pdf){blob=pdf.blob;isPdf=true}}catch(e){}
  }
  if(!blob)blob=new Blob([r.text],{type:'text/plain'});
  var url=URL.createObjectURL(blob);
  if(w){try{w.location.href=url}catch(e){w=null}}
  if(!w){
    tfhSaveBlob(blob,isPdf?r.filename.replace(/\.txt$/i,'')+'.pdf':r.filename);
    tfhToast(isPdf?r.msg:T('pdfFallback'),8000,isPdf?'success':'warning');
  }else if(!isPdf)tfhToast(T('pdfFallback'),8000,'warning');
  setTimeout(function(){URL.revokeObjectURL(url)},60000);
}
/* The main Download button on a medical tool must give the same
   branded PDF as the Download report button, not the raw .txt
   blob the run stored for it. */
document.addEventListener('click',function(e){
  var d=e.target&&e.target.closest?e.target.closest('#dlBtn'):null;
  if(!d)return;
  if(tfhDlTooSoon()){e.preventDefault();e.stopPropagation();return}
  if(typeof cur!=='undefined'&&cur&&TFH_REPORT[cur.id]
     &&typeof SharedUtils!=='undefined'&&SharedUtils._resultLive){
    e.preventDefault();tfhDownloadReport(cur.id);
  }
},true);

/* Shared medical report template (13 Dec 2026): ONE name/date block,
   status chip, range bar, brief builder and report buttons for CBC,
   blood pressure, fasting sugar, HbA1c and every future medical
   tool, so they all meet the same standard together. */
function tfhMedToday(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function tfhMedNameDate(prefix){
  return '<label>'+esc(T('medName'))+'<input type="text" id="'+prefix+'Name" autocomplete="name" maxlength="60"/></label>'
    +'<label>'+esc(T('medDate'))+'<input type="date" id="'+prefix+'Date" value="'+tfhMedToday()+'" max="'+tfhMedToday()+'"/></label>'
    +'<p class="hwMsg">'+esc(T('medPrivacy'))+'</p>';
}
function tfhMedPerson(prefix){
  var nameEl=$(prefix+'Name'),dateEl=$(prefix+'Date');
  var date=(dateEl&&dateEl.value)||tfhMedToday();
  /* Belt and braces with the run-button check: a future report date
     never reaches a brief or download filename. */
  if(date>tfhMedToday())date=tfhMedToday();
  return {name:nameEl?nameEl.value.trim().slice(0,60):'',date:date};
}
function tfhMedFileName(base,name,date){
  var clean=name?name.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,''):'';
  return base+'-'+(clean?clean+'-':'')+date+'.txt';
}
function tfhStatusChip(status){
  if(status==='Normal')return '<span class="chip chipOk">✓ '+esc(T('normalLabel'))+'</span>';
  if(status==='Low')return '<span class="chip chipLow">⚠ '+esc(T('lowLabel'))+'</span>';
  if(status==='Unknown')return '<span class="chip chipHigh">⚠ '+esc(T('lipidSexCheck'))+'</span>';
  return '<span class="chip chipHigh">⚠ '+esc(T('highLabel'))+'</span>';
}
function tfhStatusWord(status){
  if(status==='Unknown')return '⚠ '+T('lipidSexCheck');
  return status==='Normal'?('✓ '+T('normalLabel')):(status==='Low'?('⚠ '+T('lowLabel')):('⚠ '+T('highLabel')));
}
function tfhMedRangeBar(v,lo,hi){
  var span=(hi-lo)||1,min=lo-span*0.6,max=hi+span*0.6;
  var pct=function(x){return Math.max(0,Math.min(100,(x-min)/(max-min)*100))};
  return '<div class="medBar" aria-hidden="true"><i style="left:'+pct(lo)+'%;width:'+(pct(hi)-pct(lo))+'%"></i><b style="left:'+pct(v)+'%"></b></div>';
}
function tfhMedBrief(o){
  /* o: {title,slug,name,date,extra:[],summary,rows:[],source,disclaimer,urgent} */
  var lines=['Miroriva — '+o.title,'https://miroriva.com/'+o.slug+'/','',
    T('nameLabel')+': '+(o.name||T('nameNotGiven')),T('dateLabel')+': '+o.date];
  (o.extra||[]).forEach(function(x){if(x)lines.push(x)});
  lines.push('',T('summaryLabel')+': '+o.summary,'');
  (o.rows||[]).forEach(function(r){lines.push(r)});
  if(o.urgent)lines.push('',o.urgent);
  lines.push('');if(o.source)lines.push(o.source);if(o.disclaimer)lines.push(o.disclaimer);lines.push('',T('generatedWith')+' — '+o.date+' — https://miroriva.com/'+o.slug+'/');
  return lines.join('\n');
}
function tfhMedReportButtons(id){
  return '<div class="btnRow"><button type="button" class="sbtn on" onclick="tfhDownloadReport(\''+id+'\')">'+esc(T('downloadReport'))+'</button>'
    +'<button type="button" class="sbtn" onclick="tfhViewReport(\''+id+'\')">'+esc(T('viewReport'))+'</button></div>';
}
/* Shared medical range-checker engine (14 Dec 2026, Batch 4): ONE
   controls/run implementation for hemoglobin, lipid profile, eGFR,
   thyroid TSH and liver function tools, built on the 13 Dec medical
   standard template above (name/date, unit selectors with exact
   conversion, Low/High = red danger, Normal = green, symbol + words,
   identical complete brief on screen/Copy/Share/Print/Download,
   named download + view-report fallback). Each module below is a
   plain literal holding only its config + translated strings, so the
   standalone generator can still evaluate TOOL_MODULES. Information
   only, never a diagnosis; manual entry only — medical report OCR
   upload stays staged in the queue, not shipped half-working. */
function tfhParseNum(raw){
  /* ONE strict numeric parser for calculator inputs (17 Dec 2026,
     QA TFH-BUG-005/011): parseFloat accepted '100abc' as 100 and
     rejected '1,000'. This trims, accepts thousands commas
     (1,000), a decimal comma (5,5) or point (5.5), both together
     (1,234.5 / 1.234,5), a leading +/-, .5, 5., 1e3 and one
     trailing % (rate fields), and returns NaN for anything else
     ('100abc', '', '1.2.3', letters) so existing isFinite/isNaN
     checks reject it with the tool's own message. Blank is NaN,
     exactly like parseFloat, so optional-field defaults that key
     off blank keep working. Internal/computed values and fixed
     <select> values do not need this and keep parseFloat. */
  if(typeof raw==='number')return raw;
  var t=String(raw==null?'':raw).trim().replace(/[\s\u00a0\u202f]/g,'');
  if(!t)return NaN;
  if(t.charAt(t.length-1)==='%')t=t.slice(0,-1);
  if(/^[+-]?(\d+(\.\d*)?|\.\d+)[eE][+-]?\d+$/.test(t))return Number(t);
  var hasDot=t.indexOf('.')>=0,hasComma=t.indexOf(',')>=0;
  /* Hacker 21 Dec: malformed grouping (12,34.56 / 1,00,000) is NaN,
     never silently rescaled; valid thousands (1,000 / 60,000) and a
     decimal comma (20,50 / 3,5 / 5,5) keep working. */
  if(hasDot&&hasComma){
    if(t.lastIndexOf(',')>t.lastIndexOf('.')){
      if(!/^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(t))return NaN;
      t=t.replace(/\./g,'').replace(',','.');
    }else{
      if(!/^[+-]?\d{1,3}(,\d{3})+\.\d*$/.test(t))return NaN;
      t=t.replace(/,/g,'');
    }
  }else if(hasComma){
    if(/^[+-]?\d{1,3}(,\d{3})+$/.test(t))t=t.replace(/,/g,'');
    else if(/^[+-]?(\d+,\d*|,\d+)$/.test(t))t=t.replace(',','.');
    else return NaN;
  }
  if(!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t))return NaN;
  var v=Number(t);return isFinite(v)?v:NaN;
}
function tfhMedParse(raw){
  /* ONE numeric parser for every medical input (15 Dec 2026, Hacker
     F6): decimal comma (5,5) and decimal point (5.5) both accepted;
     when both appear the LAST one is the decimal separator and the
     other is a thousands separator (1,234.5 and 1.234,5); a lone
     comma grouping thousands (250,000 platelets) stays thousands.
     Anything else (letters, 5,5,5, 1e3) is NaN -> format message,
     never a guessed value. */
  var s=String(raw||'').trim().replace(/[\s\u00a0]/g,'');if(!s)return null;
  var hasDot=s.indexOf('.')>=0,hasComma=s.indexOf(',')>=0;
  if(hasDot&&hasComma){
    if(s.lastIndexOf(',')>s.lastIndexOf('.')){
      if(!/^-?\d{1,3}(\.\d{3})+,\d+$/.test(s))return NaN;
      s=s.replace(/\./g,'').replace(',','.');
    }else{
      if(!/^-?\d{1,3}(,\d{3})+\.\d+$/.test(s))return NaN;
      s=s.replace(/,/g,'');
    }
  }else if(hasComma){
    if(/^-?\d{1,3}(,\d{3})+$/.test(s))s=s.replace(/,/g,'');
    else if(/^-?\d+,\d+$/.test(s))s=s.replace(',','.');
    else return NaN;
  }
  if(!/^-?\d+(\.\d+)?$/.test(s))return NaN;
  var v=Number(s);return isFinite(v)?v:NaN;
}
function tfhMedFmt(v){
  if(!isFinite(v))return String(v);
  var a=Math.abs(v);
  if(a>=1000)return String(Math.round(v));
  if(a>=100)return String(Math.round(v*10)/10);
  return String(Math.round(v*100)/100);
}
function tfhMedRangeControls(mod){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix;
  if(!mod.state)mod.state={units:{}};
  var h='<input type="hidden" id="'+p+'ResetHook" oninput="TOOL_MODULES[\''+cfg.id+'\'].resetState()"/>'
    +'<div class="note" style="margin:0">'+esc(L[0])+'</div>'
    +tfhMedNameDate(p);
  if(cfg.sex!=='none'){
    h+='<label>'+esc(T('sexLabel'))+(cfg.sex==='optional'?' ('+esc(T('optionalLabel'))+')':'')
      +'<select id="'+p+'Sex"><option value="" selected>'+esc(T('chooseLabel'))+'</option>'
      +'<option value="f">'+esc(T('femaleLabel'))+'</option><option value="m">'+esc(T('maleLabel'))+'</option></select></label>';
  }
  h+='<label>'+esc(T('ageLabel'))+(cfg.age==='optional'?' ('+esc(T('optionalLabel'))+')':'')
    +'<input id="'+p+'Age" type="text" inputmode="numeric" autocomplete="off" placeholder="e.g. '+(cfg.ageExample||45)+'"/></label>';
  cfg.fields.forEach(function(f){
    var name=L[f.name];
    var label=esc(name)+(f.optional?' ('+esc(T('optionalLabel'))+')':'');
    if(f.units.length>1){
      h+='<div class="medField"><label>'+label
        +'<input id="'+f.id+'" type="text" inputmode="decimal" autocomplete="off" placeholder="'+esc(f.units[0][2])+'"/></label>'
        +'<label>'+esc(T('unitLabel'))+'<select id="'+f.id+'Unit" aria-label="'+esc(T('unitLabel'))+' — '+esc(name)+'" onchange="TOOL_MODULES[\''+cfg.id+'\'].unitChange(\''+f.id+'\',this)">'
        +f.units.map(function(u,ui){return '<option value="'+ui+'"'+(ui===0?' selected':'')+'>'+esc(u[0])+'</option>'}).join('')
        +'</select></label></div>';
    }else{
      h+='<label>'+label+' — '+esc(f.units[0][0])
        +'<input id="'+f.id+'" type="text" inputmode="decimal" autocomplete="off" placeholder="'+esc(f.units[0][2])+'"/></label>';
    }
  });
  if(cfg.extraNote!=null)h+='<p class="hwMsg">'+esc(L[cfg.extraNote])+'</p>';
  return h+'<div id="'+p+'Out"></div>';
}
function tfhMedUnitChange(mod,id,sel){
  /* Hacker F1 (15 Dec 2026, HIGH): the unit selector DECLARES the
     unit of the number as typed from the report — it must NEVER
     rewrite that number. Auto-converting on change silently turned
     "5.5 then pick mmol/L" into 0.3 mmol/L and "135 then pick g/L"
     into 1350 g/L. Conversion happens once, at run time, from the
     entered value + selected unit, and both are shown. Only the
     placeholder example follows the selected unit. */
  var cfg=mod.cfg;
  if(!mod.state)mod.state={units:{}};
  var f=null;cfg.fields.forEach(function(x){if(x.id===id)f=x});
  if(!f||!sel)return;
  var next=parseInt(sel.value,10)||0;
  var inp=$(id);
  if(inp)inp.placeholder=f.units[next][2];
  mod.state.units[id]=next;
}
function tfhMedReset(mod){
  var cfg=mod.cfg;mod.state={units:{}};
  var o=$(cfg.prefix+'Out');if(o)o.innerHTML='';
  cfg.fields.forEach(function(f){var inp=$(f.id);if(inp)inp.placeholder=f.units[0][2]});
  var d=$(cfg.prefix+'Date');if(d&&!d.value)d.value=tfhMedToday();
}
function tfhMedLipidCat(f,v,sex){
  /* Returns [categoryStringIndexOffsetKey, status]; offsets resolved
     by caller from cfg.catIdx. Healthy cut-offs, MedlinePlus/NHLBI. */
  if(f.key==='tc')return v<200?['desirable','Normal']:(v<240?['borderline','High']:['high','High']);
  if(f.key==='ldl')return v<100?['optimal','Normal']:(v<130?['near','High']:(v<160?['borderline','High']:(v<190?['high','High']:['veryhigh','High'])));
  if(f.key==='hdl'){var lo=(sex==='f'?50:40);return v<lo?['low','Low']:(v>=60?['protective','Normal']:['normal','Normal'])}
  if(f.key==='tg')return v<150?['normal','Normal']:(v<200?['borderline','High']:(v<500?['high','High']:['veryhigh','High']));
  if(f.key==='nonhdl')return v<130?['desirable','Normal']:['high','High'];
  return ['normal','Normal'];
}
function tfhMedRangeRun(mod,files,U){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix,E=cfg.err;
  var sex=cfg.sex==='none'?'':($(p+'Sex')?$(p+'Sex').value:'');
  if(cfg.sex==='required'&&!sex){U.fail(L[E.sex]);return}
  var ageRaw=$(p+'Age')?$(p+'Age').value.trim():'';
  var age=null;
  if(cfg.age==='required'&&ageRaw===''){U.fail(L[E.ageReq]);return}
  if(ageRaw!==''){
    if(!/^\d+$/.test(ageRaw)){U.fail(L[E.age]);return}
    age=parseInt(ageRaw,10);
    if(age<(cfg.ageMin||1)||age>120){U.fail(L[E.age]);return}
  }
  var rows=[],errors=[],byKey={};
  cfg.fields.forEach(function(f){
    var name=L[f.name],raw=$(f.id)?$(f.id).value:'',entered=tfhMedParse(raw);
    if(entered===null){
      if(!f.optional)errors.push(L[E.required]);
      return;
    }
    if(isNaN(entered)){errors.push(L[E.notNumber].replace('{name}',name));return}
    if(entered<0&&f.allowZero){errors.push(T('medNegative').replace('{name}',name));return}
    if(entered<=0&&!f.allowZero){errors.push(L[E.positive].replace('{name}',name));return}
    var unitIdx=f.units.length>1?(parseInt(($(f.id+'Unit')||{}).value,10)||0):0;
    var unit=f.units[unitIdx],v=entered*unit[1];
    if(v>f.cap||(f.minStd!=null&&v<f.minStd)){
      errors.push(L[E.outside].replace('{name}',name).replace('{raw}',String(raw).trim()+' '+unit[0]));return;
    }
    var range=f.rangeF?(sex==='f'?f.rangeF:f.rangeM):f.range;
    var status,cat=null,why;
    if(cfg.kind==='lipid'&&f.key==='hdl'&&!sex){
      /* HDL healthy level is sex-dependent (Hacker night 1): with no
         sex chosen, never silently apply the male 40 threshold — a
         woman at 45 would get false reassurance. Below 40 is low for
         everyone and 50+ is healthy for everyone; 40-49 cannot be
         judged until sex is chosen and is counted as neither. */
      if(v<40){status='Low';cat=L[cfg.catIdx.low];why=L[f.low]}
      else if(v>=50){status='Normal';cat=L[cfg.catIdx[v>=60?'protective':'normal']];why=L[f.norm]}
      else{status='Unknown';cat=T('lipidSexCheck');why=T('lipidSexNeeded')}
    }else if(cfg.kind==='lipid'){
      var c=tfhMedLipidCat(f,v,sex);cat=L[cfg.catIdx[c[0]]];status=c[1];
      why=status==='Normal'?L[f.norm]:L[f.key==='hdl'?f.low:f.high];
      if(f.key==='hdl'&&status==='Normal')why=L[f.norm];
    }else{
      status=v<range[0]?'Low':(v>range[1]?'High':'Normal');
      why=status==='Low'?L[f.low]:(status==='High'?L[f.high]:L[f.norm]);
    }
    var rangeText=f.rangeText||(tfhMedFmt(range[0])+'–'+tfhMedFmt(range[1])+' '+f.units[0][0]);
    if(f.key==='hdl')rangeText=sex?('≥'+(sex==='f'?50:40)+' mg/dL'):('≥40 mg/dL '+T('maleLabel')+' / ≥50 mg/dL '+T('femaleLabel'));
    var row={f:f,name:name,entered:entered,unit:unit[0],stdUnit:f.units[0][0],v:v,range:range,
      rangeText:rangeText,status:status,cat:cat,why:why,bar:f.bar||range};
    rows.push(row);if(f.key)byKey[f.key]=row;
  });
  if(errors.length){U.fail(errors.join(' '));return}
  if(!rows.length){U.fail(L[E.none]);return}
  var urgent='',summaryExtra='';
  /* Calculated rows / patterns, per kind. */
  if(cfg.kind==='lipid'&&byKey.tc&&byKey.hdl){
    var nh=byKey.tc.v-byKey.hdl.v;
    if(nh>0){
      var c2=tfhMedLipidCat({key:'nonhdl'},nh,sex);
      var nhRow={f:{key:'nonhdl'},name:L[cfg.nonHdlName],entered:nh,unit:'mg/dL',stdUnit:'mg/dL',v:nh,
        range:[0,130],rangeText:'<130 mg/dL',status:c2[1],cat:L[cfg.catIdx[c2[0]]],
        why:c2[1]==='Normal'?L[cfg.nonHdlNorm]:L[cfg.nonHdlHigh],bar:[0,130],calculated:true};
      rows.push(nhRow);byKey.nonhdl=nhRow;
    }
  }
  if(cfg.kind==='lipid'&&byKey.tg&&byKey.tg.v>=500)urgent=L[cfg.urgent];
  /* Inconsistent panel sanity check (Hacker night 1): LDL + HDL can
     never exceed total cholesterol (non-HDL = TC - HDL must cover
     LDL). Small rounding/direct-assay differences are tolerated;
     a gross mismatch is almost certainly a typing or unit mistake.
     Values are still shown as entered — warning only, no diagnosis. */
  var panelWarn='';
  if(cfg.kind==='lipid'&&byKey.tc&&byKey.ldl&&byKey.hdl){
    var tol=Math.max(5,byKey.tc.v*0.05);
    if(byKey.ldl.v+byKey.hdl.v>byKey.tc.v+tol)panelWarn=T('lipidInconsistent');
  }else if(cfg.kind==='lipid'&&byKey.tc&&byKey.hdl&&byKey.hdl.v>byKey.tc.v+Math.max(5,byKey.tc.v*0.05)){
    panelWarn=T('lipidInconsistent');
  }
  /* Percentage-parts sanity (Hacker night 3): differential shares must
     total about 100%. Warn when every part is entered and the sum is
     far from 100, or when the entered parts alone already pass the
     high bound. Values still shown as entered — warning only. */
  if(cfg.pctSum){
    var ps=cfg.pctSum,enteredParts=ps.keys.filter(function(k){return byKey[k]}),
      partSum=enteredParts.reduce(function(acc,k){return acc+byKey[k].v},0);
    if((enteredParts.length===ps.keys.length&&(partSum<ps.lo||partSum>ps.hi))||partSum>ps.hi)
      panelWarn=T('wbcDiffSumWarn').replace('{sum}',tfhMedFmt(Math.round(partSum*10)/10));
  }
  if(cfg.kind==='range'&&cfg.urgentCheck){
    var r0=rows[0];
    if(r0&&(r0.v<cfg.urgentCheck[0]||r0.v>cfg.urgentCheck[1]))urgent=L[cfg.urgent];
  }
  if(cfg.kind==='lft'&&cfg.urgent!=null){
    var bad=rows.some(function(r){return (r.f.key==='bili'&&r.v>=10)||((r.f.key==='alt'||r.f.key==='ast')&&r.v>=1000)||(r.f.key==='alb'&&r.v<2)});
    if(bad)urgent=L[cfg.urgent];
  }
  if(cfg.kind==='thyroid'&&byKey.tsh&&byKey.ft4){
    var ts=byKey.tsh.status,fs=byKey.ft4.status,pi=null;
    if(ts==='High'&&fs==='Low')pi=cfg.pattern[0];
    else if(ts==='High'&&fs==='Normal')pi=cfg.pattern[1];
    else if(ts==='Low'&&fs==='High')pi=cfg.pattern[2];
    else if(ts==='Low'&&fs==='Normal')pi=cfg.pattern[3];
    else if(ts==='Normal'&&fs==='Normal')pi=cfg.pattern[4];
    if(pi!=null)summaryExtra=L[pi];
  }
  var egfr=null;
  if(cfg.kind==='egfr'){
    var scr=rows[0].v,k=(sex==='f'?0.7:0.9),a=(sex==='f'?-0.241:-0.302),ratio=scr/k;
    egfr=142*Math.pow(Math.min(ratio,1),a)*Math.pow(Math.max(ratio,1),-1.2)*Math.pow(0.9938,age)*(sex==='f'?1.012:1);
    var gi=egfr>=90?0:(egfr>=60?1:(egfr>=45?2:(egfr>=30?3:(egfr>=15?4:5))));
    var gStatus=egfr>=60?'Normal':'Low';
    var gWhy=egfr>=90?L[cfg.gWhy[0]]:(egfr>=60?L[cfg.gWhy[1]]:(egfr>=15?L[cfg.gWhy[2]]:L[cfg.gWhy[3]]));
    if(egfr<15)urgent=L[cfg.gWhy[3]];
    rows.push({f:{key:'egfr'},name:L[cfg.egfrName],entered:Math.round(egfr),unit:'mL/min/1.73 m²',
      stdUnit:'mL/min/1.73 m²',v:egfr,range:[60,120],rangeText:'≥60 mL/min/1.73 m²',
      status:gStatus,cat:L[cfg.gCat[gi]],why:gWhy,bar:[60,120],calculated:true});
    summaryExtra=L[cfg.gCat[gi]]+' — eGFR '+Math.round(egfr)+' mL/min/1.73 m²';
  }
  var normal=rows.filter(function(r){return r.status==='Normal'}).length;
  var outside=rows.filter(function(r){return r.status==='Low'||r.status==='High'}).length;
  var person=tfhMedPerson(p);
  var summary=rows.length+' '+T('valuesChecked').toLowerCase()+' — '+normal+' '
    +T('withinRange').toLowerCase()+', '+outside+' '+T('outsideRange').toLowerCase()+'.'
    +(summaryExtra?' '+summaryExtra+'.':'');
  var briefRows=rows.map(function(r){
    var conv=r.unit!==r.stdUnit?' (= '+tfhMedFmt(r.v)+' '+r.stdUnit+')':'';
    return r.name+': '+tfhMedFmt(r.entered)+' '+r.unit+conv+' — '+tfhStatusWord(r.status)
      +(r.cat?' · '+r.cat:'')+' · '+T('typicalRange')+': '+r.rangeText
      +'\n  '+T('explanationLabel')+': '+r.why;
  });
  if(panelWarn)briefRows.push('',panelWarn);
  if(cfg.nextStep!=null)briefRows.push('',L[cfg.nextStep]);
  var extra=[];
  if(sex)extra.push(T('sexLabel')+': '+(sex==='f'?T('femaleLabel'):T('maleLabel')));
  if(age!==null)extra.push(T('ageLabel')+': '+age);
  var text=tfhMedBrief({title:cfg.title,slug:cfg.slug,name:person.name,date:person.date,
    extra:extra,summary:summary,rows:briefRows,urgent:urgent,
    source:L[cfg.source],disclaimer:L[cfg.disclaimer]});
  var html='<div class="statGrid"><div class="stat"><b>'+rows.length+'</b><span>'+esc(T('valuesChecked'))+'</span></div>'
    +'<div class="stat"><b class="medGood">'+normal+'</b><span>'+esc(T('withinRange'))+'</span></div>'
    +'<div class="stat"><b class="medBad">'+outside+'</b><span>'+esc(T('outsideRange'))+'</span></div></div>';
  if(age!==null&&age<18&&cfg.childNote!=null)html+='<div class="note">'+esc(L[cfg.childNote])+'</div>';
  if(summaryExtra)html+='<div class="note">'+esc(summaryExtra)+'</div>';
  if(urgent)html+='<div class="alertBox"><strong>'+esc(urgent)+'</strong></div>';
  if(panelWarn)html+='<div class="alertBox" role="alert"><strong>'+esc(panelWarn)+'</strong></div>';
  html+='<div class="medTable">';
  rows.forEach(function(r){
    var cls=r.status==='Normal'?'ok':(r.status==='Low'?'low':'high');
    var conv=r.unit!==r.stdUnit?' <small>= '+esc(tfhMedFmt(r.v))+' '+esc(r.stdUnit)+'</small>':'';
    html+='<div class="medRow '+cls+'"><b>'+esc(r.name)+(r.cat?' — '+esc(r.cat):'')+'</b>'
      +'<span class="medVal '+cls+'">'+esc(tfhMedFmt(r.entered))+' <small>'+esc(r.unit)+'</small>'+conv+'</span>'
      +'<span class="medRange">'+esc(T('typicalRange'))+': '+esc(r.rangeText)+'</span>'
      +tfhStatusChip(r.status)
      +tfhMedRangeBar(r.v,r.bar[0],r.bar[1])
      +'<p class="medWhy">'+esc(r.why)+'</p></div>';
  });
  html+='</div><pre class="medBrief">'+esc(text)+'</pre>'
    +tfhMedReportButtons(cfg.id)
    +resultActions(cfg.id,cfg.slug,true);
  $(p+'Out').innerHTML=html;
  TFH_RESULT_TEXT[cfg.id]=text;
  var fname=tfhMedFileName(cfg.fileBase,person.name,person.date);
  TFH_REPORT[cfg.id]={text:text,filename:fname,msg:T('reportDownloaded'),
    pdf:{title:cfg.title,slug:cfg.slug,name:person.name,date:person.date,extra:extra,
      summary:summary,counts:{checked:rows.length,within:normal,outside:outside},
      rows:rows.map(function(r){return {name:r.name,
        value:tfhMedFmt(r.entered)+' '+r.unit,
        conv:r.unit!==r.stdUnit?'= '+tfhMedFmt(r.v)+' '+r.stdUnit:'',
        rangeText:r.rangeText,status:r.status,statusWord:tfhStatusWord(r.status),
        cat:r.cat||'',why:r.why,v:r.v,lo:r.bar[0],hi:r.bar[1]}}),
      urgent:urgent,notes:[panelWarn,cfg.nextStep!=null?L[cfg.nextStep]:''],
      source:L[cfg.source],disclaimer:L[cfg.disclaimer]}};
  U.done(new Blob([text],{type:'text/plain'}),fname,L[cfg.done]);
  $('status').textContent=L[cfg.done];
  var d=$('dlBtn');if(d)d.textContent=T('downloadReport');
}
/* Shared display-pattern engine (16 Dec 2026, Batch 5): ONE controls/
   run implementation for monitor test online + screen test online.
   Fullscreen patterns with prev/next/swatches, keyboard + tap, honest
   blocked-fullscreen warning (bold alert box + toast, stays visible),
   motion pattern pausable and paused first under reduced-motion,
   summary brief identical for copy/share/print. Visual check only —
   never a calibration or millisecond claim. Strings via module L(). */
function tfhDispInner(kind){
  var i,h='';
  if(kind==='blacklevel'||kind==='whitelevel'){
    var base=kind==='blacklevel'?0:255,dir=kind==='blacklevel'?1:-1;
    h='<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;height:100%;padding:22px;box-sizing:border-box">';
    for(i=0;i<12;i++){var v=base+dir*i*4;h+='<div style="background:rgb('+v+','+v+','+v+');border-radius:8px"></div>'}
    return h+'</div>';
  }
  if(kind==='gamma'||kind==='steps'){
    h='<div style="display:flex;height:100%">';
    for(i=0;i<10;i++){var g=Math.round(i*255/9);h+='<div style="flex:1;background:rgb('+g+','+g+','+g+')"></div>'}
    return h+'</div>';
  }
  if(kind==='sharp'){
    return '<div style="height:100%;display:grid;grid-template-rows:1fr 1fr 1fr">'
      +'<div style="background:repeating-linear-gradient(0deg,#000 0 1px,#fff 1px 2px)"></div>'
      +'<div style="background:repeating-linear-gradient(90deg,#000 0 1px,#fff 1px 2px)"></div>'
      +'<div style="background:repeating-conic-gradient(#000 0% 25%,#fff 0% 50%) 0 0/16px 16px"></div></div>';
  }
  if(kind==='angle'){
    var cols=['#c0392b','#e67e22','#f1c40f','#27ae60','#2471a3','#7d3c98','#f5b7b1','#a9cce3'];
    h='<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));height:100%">';
    cols.forEach(function(c){h+='<div style="background:'+c+'"></div>'});
    return h+'</div>';
  }
  if(kind==='grid'){
    return '<div style="position:relative;height:100%;background:#111">'
      +'<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 47px,rgba(255,255,255,.55) 47px 48px),repeating-linear-gradient(90deg,transparent 0 47px,rgba(255,255,255,.55) 47px 48px)"></div>'
      +'<div style="position:absolute;top:0;left:0;width:34px;height:34px;border-top:5px solid #ffcf4d;border-left:5px solid #ffcf4d"></div>'
      +'<div style="position:absolute;top:0;right:0;width:34px;height:34px;border-top:5px solid #ffcf4d;border-right:5px solid #ffcf4d"></div>'
      +'<div style="position:absolute;bottom:0;left:0;width:34px;height:34px;border-bottom:5px solid #ffcf4d;border-left:5px solid #ffcf4d"></div>'
      +'<div style="position:absolute;bottom:0;right:0;width:34px;height:34px;border-bottom:5px solid #ffcf4d;border-right:5px solid #ffcf4d"></div></div>';
  }
  if(kind==='motion'){
    return '<div style="position:relative;height:100%;background:#20242a;overflow:hidden">'
      +'<div class="tfhDispBar" style="position:absolute;top:12%;bottom:12%;width:56px;background:#fff;border-radius:8px;left:0"></div></div>';
  }
  return '';
}
function tfhDispState(mod){
  if(!mod._disp)mod._disp={idx:0,visited:{0:1},open:false,wasFs:false,paused:false,raf:0,x:0,dir:1,last:0};
  return mod._disp;
}
function tfhDispControls(mod){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix,st=tfhDispState(mod);
  setTimeout(function(){tfhDispInit(mod)},0);
  return '<input type="hidden" id="'+p+'ResetHook" oninput="TOOL_MODULES[\''+cfg.id+'\'].resetState()"/>'
    +'<p style="margin:0;font-size:15.5px">'+esc(L[0])+'</p>'
    +'<div class="hwAlert" id="'+p+'Alert"></div>'
    +'<div class="dpPrev" id="'+p+'Prev" role="button" tabindex="0" aria-label="'+esc(L[1])+'" title="'+esc(L[1])+'" onclick="TOOL_MODULES[\''+cfg.id+'\'].start()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();TOOL_MODULES[\''+cfg.id+'\'].start()}"></div>'
    +'<p style="margin:0;font-size:15px"><strong id="'+p+'Name"></strong> — <span id="'+p+'Tip"></span><br/><span style="color:var(--muted)" id="'+p+'Count"></span></p>'
    +'<div class="dpSwatches" id="'+p+'Swatches"></div>'
    +'<div class="btnRow"><button type="button" class="sbtn" onclick="TOOL_MODULES[\''+cfg.id+'\'].step(-1)">'+esc(L[2])+'</button>'
    +'<button type="button" class="sbtn" onclick="TOOL_MODULES[\''+cfg.id+'\'].step(1)">'+esc(L[3])+'</button>'
    +'<button type="button" class="sbtn" id="'+p+'Pause" style="display:none" onclick="TOOL_MODULES[\''+cfg.id+'\'].togglePause()"></button>'
    +'<button type="button" class="sbtn" onclick="TOOL_MODULES[\''+cfg.id+'\'].start()">⛶ '+esc(L[1])+'</button></div>'
    +'<div id="'+p+'Out"></div>';
}
function tfhDispInit(mod){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix,st=tfhDispState(mod);
  var sw=$(p+'Swatches');
  if(sw)sw.innerHTML=cfg.patterns.map(function(pat,i){
    return '<button type="button" class="dpSw" title="'+esc(L[pat[0]])+'" aria-label="'+esc(L[pat[0]])+'" style="background:'+pat[2]+'" onclick="TOOL_MODULES[\''+cfg.id+'\'].go('+i+')"></button>';
  }).join('');
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)st.paused=true;
  tfhDispPaint(mod);
  if(mod._dispWired)return;mod._dispWired=true;
  document.addEventListener('keydown',function(e){
    var s=tfhDispState(mod);if(!s.open)return;
    if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){e.preventDefault();tfhDispStep(mod,1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();tfhDispStep(mod,-1)}
    else if(e.key==='Escape'||e.key==='q'||e.key==='Q'){tfhDispClose(mod)}
  });
  document.addEventListener('fullscreenchange',function(){
    var s=tfhDispState(mod);
    if(s.open&&s.wasFs&&!document.fullscreenElement)tfhDispClose(mod,true);
  });
}
function tfhDispPaint(mod){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix,st=tfhDispState(mod);
  var pat=cfg.patterns[st.idx];
  var prev=$(p+'Prev');
  if(prev){prev.style.background=pat[2];prev.innerHTML=tfhDispInner(pat[3]);prev.style.overflow='hidden'}
  var n=$(p+'Name');if(n)n.textContent=L[5].replace('{n}',st.idx+1).replace('{total}',cfg.patterns.length).replace('{name}',L[pat[0]]);
  var t=$(p+'Tip');if(t)t.textContent=L[pat[1]];
  var c=$(p+'Count');if(c)c.textContent=(cfg.shownSoFarKey?T(cfg.shownSoFarKey):L[6]).replace('{n}',Object.keys(st.visited).length).replace('{total}',cfg.patterns.length);
  var sw=$(p+'Swatches');
  if(sw)Array.prototype.forEach.call(sw.children,function(el,i){el.className='dpSw'+(i===st.idx?' on':'')});
  var pause=$(p+'Pause');
  if(pause){pause.style.display=pat[3]==='motion'?'':'none';pause.textContent=st.paused?L[15]:L[14]}
  var ov=$(p+'Overlay');
  if(ov&&st.open){
    ov.style.background=pat[2];
    var body=ov.querySelector('.tfhDispBody');if(body)body.innerHTML=tfhDispInner(pat[3]);
    var hint=ov.querySelector('.dpHint');if(hint)hint.textContent=L[pat[0]]+' — '+L[16];
    var exit=ov.querySelector('.dpExit');if(exit)exit.textContent=L[4];
  }
  tfhDispMotion(mod);
}
function tfhDispMotion(mod){
  var cfg=mod.cfg,st=tfhDispState(mod),pat=cfg.patterns[st.idx];
  cancelAnimationFrame(st.raf);st.raf=0;
  if(pat[3]!=='motion'||st.paused)return;
  var stepFn=function(ts){
    var bars=document.querySelectorAll('.tfhDispBar');
    if(!bars.length)return;
    if(!st.last)st.last=ts;
    var dt=Math.min(50,ts-st.last);st.last=ts;
    st.x+=st.dir*dt*0.45;
    var host=bars[0].parentNode,w=host?host.clientWidth:600;
    if(st.x>Math.max(0,w-56)){st.x=Math.max(0,w-56);st.dir=-1}
    if(st.x<0){st.x=0;st.dir=1}
    bars.forEach(function(b){b.style.transform='translateX('+st.x+'px)'});
    st.raf=requestAnimationFrame(stepFn);
  };
  st.last=0;st.raf=requestAnimationFrame(stepFn);
}
function tfhDispGo(mod,i){
  var cfg=mod.cfg,st=tfhDispState(mod);
  st.idx=(i+cfg.patterns.length)%cfg.patterns.length;st.visited[st.idx]=1;tfhDispPaint(mod);
}
function tfhDispStep(mod,d){tfhDispGo(mod,tfhDispState(mod).idx+d)}
function tfhDispOverlay(mod){
  var cfg=mod.cfg,p=cfg.prefix,ov=$(p+'Overlay');
  if(!ov){
    ov=document.createElement('div');ov.id=p+'Overlay';ov.className='dpOverlay';
    ov.setAttribute('role','dialog');ov.setAttribute('aria-label',cfg.title);
    ov.innerHTML='<div class="tfhDispBody" style="position:absolute;inset:0"></div>'
      +'<button type="button" class="dpExit"></button><div class="dpHint"></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',function(){tfhDispStep(mod,1);tfhDispShowUi(mod)});
    ov.querySelector('.dpExit').addEventListener('click',function(e){e.stopPropagation();tfhDispClose(mod)});
    ov.addEventListener('mousemove',function(){tfhDispShowUi(mod)});
  }
  return ov;
}
function tfhDispShowUi(mod){
  var ov=tfhDispOverlay(mod);ov.classList.remove('hideUi');
  clearTimeout(mod._dispUiTimer);
  mod._dispUiTimer=setTimeout(function(){ov.classList.add('hideUi')},3000);
}
function tfhDispStart(mod){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix,st=tfhDispState(mod);
  var ov=tfhDispOverlay(mod);
  st.open=true;st.visited[st.idx]=1;st.wasFs=false;
  ov.classList.add('open');tfhDispPaint(mod);tfhDispShowUi(mod);
  var status=$('status');if(status)status.textContent=L[13]+' — '+L[16];
  if(ov.requestFullscreen){
    try{
      var pr=ov.requestFullscreen();
      if(pr&&pr.then)pr.then(function(){st.wasFs=true;tfhHwClear(p+'Alert')}).catch(function(){
        tfhHwAlert(p+'Alert','warn',L[11],L[12]);
      });
      else st.wasFs=true;
    }catch(e){tfhHwAlert(p+'Alert','warn',L[11],L[12])}
  }else{
    tfhHwAlert(p+'Alert','warn',L[11],L[12]);
  }
}
function tfhDispClose(mod,fromFs){
  var st=tfhDispState(mod);if(!st.open)return;st.open=false;
  var ov=tfhDispOverlay(mod);ov.classList.remove('open');ov.classList.remove('hideUi');
  if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});
  tfhDispPaint(mod);tfhDispSummary(mod);
}
function tfhDispSummary(mod){
  var cfg=mod.cfg,L=mod.L(),p=cfg.prefix,st=tfhDispState(mod);
  var n=Object.keys(st.visited).length,total=cfg.patterns.length;
  var names=Object.keys(st.visited).map(function(i){return L[cfg.patterns[i][0]]});
  /* "Shown/viewed", never "checked": displaying a pattern does not
     prove the visitor inspected it (Hacker night 3). */
  var lines=[L[7],(cfg.shownKey?T(cfg.shownKey):L[8]).replace('{n}',n).replace('{total}',total).replace('{names}',names.join(', ')),
    n>=5?(cfg.keyViewedKey?T(cfg.keyViewedKey):L[9]):L[10]];
  TFH_RESULT_TEXT[cfg.id]=lines.join('\n');
  var out=$(p+'Out');
  if(out)out.innerHTML='<div class="note" style="margin:0"><strong>'+esc(lines[1])+'</strong><br/>'+esc(lines[2])+'</div>'
    +resultActions(cfg.id,cfg.slug,true);
  var status=$('status');if(status)status.textContent=L[17];
}
function tfhDispRun(mod,files,U){
  tfhDispSummary(mod);
  var L=mod.L();
  U.done(new Blob([TFH_RESULT_TEXT[mod.cfg.id]],{type:'text/plain'}),mod.cfg.id+'-summary.txt',L[17]);
}
function tfhDispReset(mod){
  mod._disp=null;var st=tfhDispState(mod);
  var out=$(mod.cfg.prefix+'Out');if(out)out.innerHTML='';
  tfhHwClear(mod.cfg.prefix+'Alert');
  tfhDispPaint(mod);
}
/* Text-file upload (13 Dec 2026, upload audit group B): drag & drop
   AND a clear Upload button together for text tools. The file is read
   in the browser into the textarea for the visitor to check/edit —
   nothing is uploaded anywhere. */
function tfhTextUploadHtml(textareaId){
  return '<div class="txtDrop" id="txtDrop_'+textareaId+'" ondragover="event.preventDefault();this.classList.add(\'over\')" ondragleave="this.classList.remove(\'over\')" ondrop="event.preventDefault();this.classList.remove(\'over\');tfhLoadTextFile(event.dataTransfer.files&&event.dataTransfer.files[0],\''+textareaId+'\')">'
    +'<button type="button" class="btn" onclick="document.getElementById(\'txtFile_'+textareaId+'\').click()">'+esc(T('txtUploadBtn'))+'</button>'
    +'<span>'+esc(T('txtDropHint'))+'</span>'
    +'<input type="file" id="txtFile_'+textareaId+'" class="hiddenFile" accept=".txt,.md,text/plain,text/markdown" onchange="tfhLoadTextFile(this.files&&this.files[0],\''+textareaId+'\');this.value=\'\'"/></div>';
}
function tfhLoadTextFile(file,textareaId){
  if(!file)return;
  if(file.size>5242880||!/(\.txt|\.md)$/i.test(file.name)){tfhToast(T('txtBadFile'),5000,'error');return}
  var reader=new FileReader();
  reader.onload=function(){
    var ta=$(textareaId);if(!ta)return;
    ta.value=String(reader.result||'');
    try{ta.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}
    tfhToast(T('txtLoaded'),3500,'success');
  };
  reader.onerror=function(){tfhToast(T('txtBadFile'),5000,'error')};
  reader.readAsText(file);
}

/* — File-tool result actions (8 Dec 2026): Copy result + Share link for
   FILE tools, appended into the $('extraDl') area by the module's run()
   after U.done()/U.extraDownload() — the same tfhCopyResult and
   tfhShareTool functions and .sbtn styling as the calculator
   resultActions(). No print button: these are file results, not
   loan/salary/payoff results. — */
function tfhFileResultActions(id,slug){
  var box=$('extraDl');if(!box)return;
  var b1=document.createElement('button');b1.type='button';b1.className='sbtn';b1.style.marginRight='8px';
  b1.setAttribute('onclick',"tfhCopyResult(this,'"+id+"')");b1.textContent=T('copyResult');box.appendChild(b1);
  var b2=document.createElement('button');b2.type='button';b2.className='sbtn';b2.style.marginRight='8px';
  b2.setAttribute('onclick',"tfhShareTool(this,'"+slug+"')");b2.textContent=T('shareLink');box.appendChild(b2);
}

/* Screen-size tools shared engine (15 Dec 2026): responsive design
   tester, screen size tester and website screen resolution tester share
   one frame-preview engine (duplicate-tool rule: own exact-keyword page,
   guide, FAQs and strings each); viewport checker and TV calculator use
   the helpers below. Pasted HTML runs in a sandboxed frame WITHOUT
   allow-same-origin, so it cannot reach this page, its storage or its
   cookies. Sites that block framing stay blank — we never proxy or
   bypass X-Frame-Options / CSP frame-ancestors. */
var TFH_SCR_PRESETS={
'responsive-design-tester-online':[['iPhone SE',375,667],['iPhone 14/15',390,844],['iPhone 15 Pro Max',430,932],['Galaxy S23/S24',360,780],['Pixel 8',412,915],['iPad Mini',768,1024],['iPad Air',820,1180],['iPad Pro 11″',834,1194],['Small laptop',1024,768],['Laptop',1366,768],['Desktop Full HD',1920,1080],['Desktop QHD',2560,1440]],
'screen-size-tester-online':[['Small phone',320,568],['Galaxy S23/S24',360,780],['iPhone 14/15',390,844],['Pixel 8',412,915],['iPad Mini',768,1024],['iPad Air',820,1180],['Small laptop',1024,768],['Laptop',1366,768],['Laptop 1440 × 900',1440,900],['Desktop Full HD',1920,1080],['Desktop QHD',2560,1440],['TV / large desktop 4K',3840,2160]],
'website-screen-resolution-tester':[['720p HD',1280,720],['1080p Full HD',1920,1080],['1440p QHD',2560,1440],['4K UHD',3840,2160],['Ultrawide 21:9',2560,1080],['Ultrawide QHD 21:9',3440,1440],['Super ultrawide 32:9',5120,1440],['Laptop',1366,768],['MacBook 1440 × 900',1440,900],['Tablet',768,1024],['Phone',390,844],['TV 720p',1280,720]]
};
var TFH_SCR_PREFIX={'responsive-design-tester-online':'rdt','screen-size-tester-online':'sst','website-screen-resolution-tester':'wsr'};
function tfhScrGcd(a,b){while(b){var t=a%b;a=b;b=t}return a||1}
function tfhScrAspect(w,h){var g=tfhScrGcd(w,h);return (w/g)+' : '+(h/g)+' ('+(w/h).toFixed(2)+' : 1)'}
function tfhScrClass(L,w){return w<640?L[40]:(w<1024?L[41]:(w<1600?L[42]:(w<2560?L[43]:L[44])))}
function tfhScrOptions(id,selected){
  return TFH_SCR_PRESETS[id].map(function(p,i){
    return '<option value="'+i+'"'+(i===selected?' selected':'')+'>'+esc(p[0])+' — '+p[1]+' × '+p[2]+'</option>';
  }).join('');
}
function tfhScrControls(id,L,defIdx){
  var p=TFH_SCR_PREFIX[id],d=TFH_SCR_PRESETS[id][defIdx];
  return '<p style="margin:0;color:var(--muted);font-size:14.5px">'+esc(L[0])+'</p>'
  +'<label>'+esc(L[1])+'<input id="'+p+'Url" type="url" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" placeholder="https://example.com"/></label>'
  +'<label>'+esc(L[2])+'<textarea id="'+p+'Html" rows="5" spellcheck="false" placeholder="&lt;h1&gt;Hello&lt;/h1&gt;"></textarea></label>'
  +'<label>'+esc(L[3])+'<select id="'+p+'Preset" onchange="tfhScrPreset(\''+id+'\')">'+tfhScrOptions(id,defIdx)+'<option value="-1">'+esc(L[4])+'</option></select></label>'
  +'<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">'
  +'<label>'+esc(L[5])+'<input id="'+p+'W" type="text" inputmode="numeric" autocomplete="off" value="'+d[1]+'" oninput="tfhScrCustom(\''+id+'\')"/></label>'
  +'<label>'+esc(L[6])+'<input id="'+p+'H" type="text" inputmode="numeric" autocomplete="off" value="'+d[2]+'" oninput="tfhScrCustom(\''+id+'\')"/></label></div>'
  +'<label>'+esc(L[7])+'<select id="'+p+'Compare"><option value="-1" selected>'+esc(L[8])+'</option>'+tfhScrOptions(id,-2)+'</select></label>'
  +'<div class="btnRow"><button type="button" class="sbtn" onclick="tfhScrRotate(\''+id+'\')">'+esc(L[9])+'</button>'
  +'<button type="button" class="sbtn" onclick="tfhScrPopup(\''+id+'\')">'+esc(L[10])+'</button></div>'
  +'<p style="margin:0;color:var(--muted);font-size:14px">'+esc(L[11])+'</p>'
  +'<div id="'+p+'Out"></div>';
}
function tfhScrPreset(id){
  var p=TFH_SCR_PREFIX[id],sel=$(p+'Preset');if(!sel)return;
  var i=parseInt(sel.value,10);
  if(i>=0&&TFH_SCR_PRESETS[id][i]){$(p+'W').value=TFH_SCR_PRESETS[id][i][1];$(p+'H').value=TFH_SCR_PRESETS[id][i][2]}
}
function tfhScrCustom(id){var p=TFH_SCR_PREFIX[id],sel=$(p+'Preset');if(sel)sel.value='-1'}
function tfhScrDims(id,L,U){
  var p=TFH_SCR_PREFIX[id];
  var wRaw=String(U.optVal(p+'W')||'').trim(),hRaw=String(U.optVal(p+'H')||'').trim();
  if(!/^\d+$/.test(wRaw)||+wRaw<200||+wRaw>5000){U.fail(L[15]);return null}
  if(!/^\d+$/.test(hRaw)||+hRaw<200||+hRaw>5000){U.fail(L[16]);return null}
  return {w:+wRaw,h:+hRaw};
}
function tfhScrUrl(raw,L,U){
  var s=String(raw||'').trim();
  if(!s)return null;
  if(/^[a-z][a-z0-9+.-]*:/i.test(s)&&!/^https?:\/\//i.test(s)){U.fail(L[14]);return false}
  if(!/^https?:\/\//i.test(s))s='https://'+s;
  var u;
  try{u=new URL(s)}catch(e){U.fail(L[13]);return false}
  if(u.protocol!=='http:'&&u.protocol!=='https:'){U.fail(L[14]);return false}
  if(!u.hostname||(u.hostname.indexOf('.')<0&&u.hostname!=='localhost')){U.fail(L[13]);return false}
  return u.href;
}
function tfhScrName(id,L,w,h,presetIdx){
  if(presetIdx>=0&&TFH_SCR_PRESETS[id][presetIdx])return TFH_SCR_PRESETS[id][presetIdx][0];
  for(var i=0;i<TFH_SCR_PRESETS[id].length;i++){
    var p=TFH_SCR_PRESETS[id][i];
    if(p[1]===w&&p[2]===h)return p[0];
  }
  return L[34];
}
function tfhScrRotate(id){
  var p=TFH_SCR_PREFIX[id],mod=TOOL_MODULES[id],L=mod.L();
  var w=$(p+'W'),h=$(p+'H');if(!w||!h)return;
  var t=w.value;w.value=h.value;h.value=t;
  tfhScrCustom(id);
  var out=$(p+'Out');
  if(out&&out.innerHTML.trim()&&SharedUtils._resultLive){mod.run([],SharedUtils)}
  else tfhToast(L[38]);
}
function tfhScrPopup(id){
  var p=TFH_SCR_PREFIX[id],mod=TOOL_MODULES[id],L=mod.L(),U=SharedUtils;
  var dims=tfhScrDims(id,L,U);if(!dims)return;
  var urlRaw=String(U.optVal(p+'Url')||'').trim();
  var html=String(U.optVal(p+'Html')||'').trim();
  if(!urlRaw){U.fail(html?L[39]:L[12]);return}
  var url=tfhScrUrl(urlRaw,L,U);if(!url)return;
  var win=null;
  /* User-typed URL: sever opener before navigating so the opened
     site cannot tabnab this page (QA TFH-SEC-001); blank-first
     keeps the blocked-popup message truthful. */
  try{win=window.open('about:blank','_blank','width='+dims.w+',height='+dims.h+',resizable=yes,scrollbars=yes')}catch(e){win=null}
  if(win){try{win.opener=null}catch(e){}try{win.location.href=url}catch(e){win=null}}
  var msg=win?L[21].replace('{w}',dims.w).replace('{h}',dims.h):L[20];
  var st=$('status');if(st)st.textContent=msg;
  tfhToast(msg,6000);
}
function tfhScrReload(id){
  var p=TFH_SCR_PREFIX[id],L=TOOL_MODULES[id].L(),out=$(p+'Out');
  if(!out)return;
  out.querySelectorAll('iframe').forEach(function(f){
    if(f.hasAttribute('srcdoc')){var d=f.getAttribute('srcdoc');f.removeAttribute('srcdoc');f.setAttribute('srcdoc',d)}
    else if(f.getAttribute('src'))f.setAttribute('src',f.getAttribute('src'));
  });
  tfhToast(L[36]);
}
function tfhScrFrame(id,L,label,w,h,src,html,title,avail){
  var scale=Math.min(1,avail/w,900/h);
  var pct=Math.max(1,Math.round(scale*100));
  var dw=Math.round(w*scale),dh=Math.round(h*scale);
  var frame='<iframe title="'+esc(title)+'" width="'+w+'" height="'+h+'" sandbox="allow-scripts allow-forms allow-popups allow-modals" referrerpolicy="strict-origin-when-cross-origin" style="border:0;display:block;background:#fff;transform:scale('+scale+');transform-origin:top left" '
    +(html!==null?'srcdoc="'+esc(html)+'"':'src="'+esc(src)+'"')+'></iframe>';
  var htmlOut='<p style="margin:14px 0 8px;font-weight:700">'+esc(label)+'</p>'
    +'<div style="width:'+dw+'px;max-width:100%;height:'+dh+'px;margin:0 auto;overflow:hidden;border:1px solid var(--line);border-radius:10px;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.08)">'+frame+'</div>'
    +'<p style="margin:8px 0 0;color:var(--muted);font-size:13.5px">'+esc(L[35].replace('{pct}',pct).replace('{w}',w))+'</p>';
  return {html:htmlOut,pct:pct};
}
function tfhScrRun(id,files,U){
  var p=TFH_SCR_PREFIX[id],L=TOOL_MODULES[id].L();
  var dims=tfhScrDims(id,L,U);if(!dims)return;
  var htmlRaw=String(U.optVal(p+'Html')||'');
  var html=htmlRaw.trim()?htmlRaw:null;
  var urlRaw=String(U.optVal(p+'Url')||'').trim();
  var url=null;
  if(html===null){
    if(!urlRaw){U.fail(L[12]);return}
    url=tfhScrUrl(urlRaw,L,U);if(!url)return;
  }else if(urlRaw){
    url=tfhScrUrl(urlRaw,L,U);if(url===false)return;
  }
  var presetIdx=parseInt(U.optVal(p+'Preset'),10);
  var name=tfhScrName(id,L,dims.w,dims.h,presetIdx);
  var cmpIdx=parseInt(U.optVal(p+'Compare'),10);
  var cmp=(cmpIdx>=0&&TFH_SCR_PRESETS[id][cmpIdx])?TFH_SCR_PRESETS[id][cmpIdx]:null;
  var out=$(p+'Out');
  var avail=Math.max(260,Math.min((out&&out.clientWidth)||360,920));
  var label=L[17].replace('{name}',name).replace('{w}',dims.w).replace('{h}',dims.h);
  var main=tfhScrFrame(id,L,label,dims.w,dims.h,url,html,L[45],avail);
  var frames=main.html,cmpLabel='';
  if(cmp){
    cmpLabel=L[18].replace('{name}',cmp[0]).replace('{w}',cmp[1]).replace('{h}',cmp[2]);
    frames+=tfhScrFrame(id,L,cmpLabel,cmp[1],cmp[2],url,html,L[46],avail).html;
  }
  var orient=dims.w>=dims.h?L[31]:L[30];
  var stats=[[dims.w+' × '+dims.h+' CSS px',L[22]],[tfhScrAspect(dims.w,dims.h),L[23]],[tfhScrClass(L,dims.w),L[24]],[main.pct+'%',L[25]],[window.innerWidth+' × '+window.innerHeight+' CSS px',L[26]],[(window.screen?window.screen.width+' × '+window.screen.height:'—'),L[27]],['×'+(window.devicePixelRatio||1),L[28]],[orient,L[29]]];
  var lines=[];
  var reg=registryById(id);
  lines.push('Miroriva — '+((typeof toolText==='function'&&reg)?toolText(reg).title:(reg?reg.title:id)));
  lines.push((html!==null?L[33]:L[32]+': '+url));
  if(html!==null&&url)lines.push(L[47]);
  lines.push(label);
  if(cmp)lines.push(cmpLabel);
  stats.forEach(function(s){lines.push(s[1]+': '+s[0])});
  if(id==='website-screen-resolution-tester'){
    var mp=(dims.w*dims.h/1000000).toFixed(2)+' MP';
    var common={'1280x720':'720p HD','1920x1080':'1080p Full HD','2560x1440':'1440p QHD','3840x2160':'4K UHD','2560x1080':'Ultrawide 21:9','3440x1440':'Ultrawide QHD 21:9','5120x1440':'Super ultrawide 32:9'}[dims.w+'x'+dims.h]||L[50];
    stats.push([mp,L[48]],[common,L[49]]);
    lines.push(L[48]+': '+mp);lines.push(L[49]+': '+common);
  }
  lines.push(L[35].replace('{pct}',main.pct).replace('{w}',dims.w));
  lines.push(L[19]);
  TFH_RESULT_TEXT[id]=lines.join('\n');
  var statHtml='<div class="statGrid" style="margin-top:14px">'+stats.map(function(s){
    return '<div class="stat"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>';
  }).join('')+'</div>';
  var buttons='<div class="btnRow" style="margin-top:14px"><button type="button" class="sbtn" onclick="tfhScrReload(\''+id+'\')">'+esc(L[36])+'</button>'
    +(url?'<a class="sbtn" style="display:inline-flex;align-items:center;text-decoration:none" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(L[37])+'</a>':'')
    +'</div>';
  out.innerHTML=((html!==null&&url)?'<p style="margin:0;color:var(--muted);font-size:14px">'+esc(L[47])+'</p>':'')
    +frames+statHtml
    +'<p style="margin:10px 0 0;color:var(--muted);font-size:14px">'+esc(L[19])+'</p>'
    +buttons+resultActions(id,id,true);
  U.done(new Blob([TFH_RESULT_TEXT[id]],{type:'text/plain'}),id+'-preview.txt',label);
}
/* Viewport checker */
function tfhVpRun(id,files,U){
  var L=TOOL_MODULES[id].L();
  var vv=window.visualViewport;
  var layoutW=window.innerWidth,layoutH=window.innerHeight;
  var visualW=vv?Math.round(vv.width):layoutW,visualH=vv?Math.round(vv.height):layoutH;
  var scale=vv?vv.scale:1;
  var scr=window.screen||{};
  var orient=layoutW>=layoutH?L[9]:L[8];
  var orientType=(window.screen&&window.screen.orientation&&window.screen.orientation.type)?window.screen.orientation.type:orient;
  var pointerFine=window.matchMedia&&window.matchMedia('(pointer:fine)').matches;
  var hover=window.matchMedia&&window.matchMedia('(hover:hover)').matches;
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
  var cls=layoutW<640?L[11]:(layoutW<1024?L[12]:(layoutW<1600?L[13]:(layoutW<2560?L[14]:L[15])));
  var rows=[
    [L[1],layoutW+' × '+layoutH+' '+L[31]],
    [L[2],visualW+' × '+visualH+' '+L[31]],
    [L[3],'×'+scale.toFixed(2)],
    [L[4],(scr.width||'—')+' × '+(scr.height||'—')+' ('+L[32]+')'],
    [L[5],(scr.availWidth||'—')+' × '+(scr.availHeight||'—')],
    [L[6],'×'+(window.devicePixelRatio||1)],
    [L[10],cls],
    [L[16],tfhScrAspect(layoutW,layoutH)],
    [L[17],(scr.colorDepth?scr.colorDepth+' '+L[30]:L[29])],
    [L[18],String(navigator.maxTouchPoints||0)],
    [L[19],pointerFine?L[20]:L[21]],
    [L[22],hover?L[23]:L[24]],
    [L[25],reduced?L[23]:L[24]],
    [L[26],dark?L[23]:L[24]],
    [L[33],(window.outerWidth||layoutW)+' × '+(window.outerHeight||layoutH)]
  ];
  var chromeW=Math.max(0,(window.outerWidth||layoutW)-layoutW);
  var chromeH=Math.max(0,(window.outerHeight||layoutH)-layoutH);
  var time=new Date().toLocaleString();
  var lines=['Miroriva — '+toolText(registryById(id)).title];
  rows.forEach(function(r){lines.push(r[0]+': '+r[1])});
  lines.push(L[6]+' note: '+L[32]);
  if(chromeW||chromeH)lines.push(L[34].replace('{w}',chromeW).replace('{h}',chromeH));
  lines.push(L[28].replace('{time}',time));
  TFH_RESULT_TEXT[id]=lines.join('\n');
  var statHtml='<div class="statGrid">'+rows.slice(0,7).map(function(r){
    return '<div class="stat"><b>'+esc(r[1])+'</b><span>'+esc(r[0])+'</span></div>';
  }).join('')+'</div>';
  var detail='<div style="margin-top:12px;display:grid;gap:7px">'+rows.slice(7).map(function(r){
    return '<div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:6px"><span style="color:var(--muted)">'+esc(r[0])+'</span><strong>'+esc(r[1])+'</strong></div>';
  }).join('')+'</div>';
  $('vpOut').innerHTML=statHtml+detail
    +'<p style="margin:12px 0 0;color:var(--muted);font-size:14px">'+esc(L[27])+'</p>'
    +'<p style="margin:6px 0 0;color:var(--muted);font-size:14px">'+esc(L[28].replace('{time}',time))+'</p>'
    +((chromeW||chromeH)?'<p style="margin:6px 0 0;color:var(--muted);font-size:14px">'+esc(L[34].replace('{w}',chromeW).replace('{h}',chromeH))+'</p>':'')
    +resultActions(id,id,true);
  U.done(new Blob([TFH_RESULT_TEXT[id]],{type:'text/plain'}),'viewport-size.txt',L[1]+': '+layoutW+' × '+layoutH+' '+L[31]+' · DPR ×'+(window.devicePixelRatio||1));
}
var _tfhVpTimer=null;
function tfhVpLive(){
  if(typeof cur==='undefined'||!cur||cur.id!=='viewport-size-checker-online')return;
  var out=$('vpOut');
  if(!out||!out.innerHTML.trim()||!SharedUtils._resultLive||SharedUtils._stale)return;
  clearTimeout(_tfhVpTimer);
  _tfhVpTimer=setTimeout(function(){
    if(cur&&cur.id==='viewport-size-checker-online'&&$('vpOut')&&$('vpOut').innerHTML.trim()&&!SharedUtils._stale){
      TOOL_MODULES['viewport-size-checker-online'].run([],SharedUtils);
    }
  },250);
}
window.addEventListener('resize',tfhVpLive);
window.addEventListener('orientationchange',tfhVpLive);
if(window.visualViewport)window.visualViewport.addEventListener('resize',tfhVpLive);
/* TV screen size calculator */
function tfhTvMode(){
  var mode=$('tvMode'),size=$('tvSize');
  if(!mode||!size)return;
  size.disabled=(mode.value==='distance');
}
function tfhTvFmt(v,dp){
  var s=Number(v).toFixed(dp===undefined?1:dp);
  return s.replace(/\.0+$/,'').replace(/(\.\d*?)0+$/,'$1');
}
function tfhTvControls(L){
  return '<p style="margin:0;color:var(--muted);font-size:14.5px">'+esc(L[0])+'</p>'
  +'<label>'+esc(L[1])+'<select id="tvMode" onchange="tfhTvMode()"><option value="diagonal" selected>'+esc(L[2])+'</option><option value="width">'+esc(L[3])+'</option><option value="height">'+esc(L[4])+'</option><option value="distance">'+esc(L[5])+'</option></select></label>'
  +'<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">'
  +'<label>'+esc(L[6])+'<input id="tvSize" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 65"/></label>'
  +'<label>'+esc(L[7])+'<select id="tvUnit"><option value="in" selected>'+esc(L[8])+'</option><option value="cm">'+esc(L[9])+'</option></select></label></div>'
  +'<label>'+esc(L[10])+'<select id="tvAspect"><option value="16:9" selected>16:9</option><option value="21:9">21:9</option><option value="4:3">4:3</option><option value="32:9">32:9</option></select></label>'
  +'<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">'
  +'<label>'+esc(L[11])+'<input id="tvDist" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 9"/></label>'
  +'<label>'+esc(L[12])+'<select id="tvDistUnit"><option value="ft" selected>'+esc(L[13])+'</option><option value="m">'+esc(L[14])+'</option></select></label></div>'
  +'<label>'+esc(L[15])+'<select id="tvRes"><option value="" selected>'+esc(L[16])+'</option><option value="1280x720">1280 × 720 (720p)</option><option value="1920x1080">1920 × 1080 (1080p)</option><option value="2560x1440">2560 × 1440 (1440p)</option><option value="3840x2160">3840 × 2160 (4K)</option><option value="7680x4320">7680 × 4320 (8K)</option></select></label>'
  +'<div id="tvOut"></div>';
}
function tfhTvRun(id,files,U){
  var L=TOOL_MODULES[id].L();
  var mode=U.optVal('tvMode')||'diagonal';
  var aspectParts=String(U.optVal('tvAspect')||'16:9').split(':');
  var ar=(+aspectParts[0])/(+aspectParts[1]);
  var diagFactor=Math.sqrt(ar*ar+1);
  var distRaw=String(U.optVal('tvDist')||'').trim();
  var distFt=null;
  if(distRaw!==''){
    var dv=tfhParseNum(distRaw);
    if(!isFinite(dv)||dv<=0){U.fail(L[18]);return}
    distFt=U.optVal('tvDistUnit')==='m'?dv*3.28084:dv;
    if(distFt>100){U.fail(L[18]);return}
  }
  var diag=null,rec30=null,rec40=null;
  if(mode==='distance'){
    if(distFt===null){U.fail(L[19]);return}
    rec30=(2*distFt*12*Math.tan(Math.PI/12))*diagFactor/ar;
    rec40=(2*distFt*12*Math.tan(Math.PI/9))*diagFactor/ar;
    diag=rec30;
  }else{
    var sizeRaw=String(U.optVal('tvSize')||'').trim();
    var sv=tfhParseNum(sizeRaw);
    if(sizeRaw===''||!isFinite(sv)||sv<=0){U.fail(L[17]);return}
    var sizeIn=U.optVal('tvUnit')==='cm'?sv/2.54:sv;
    if(mode==='diagonal')diag=sizeIn;
    else if(mode==='width')diag=sizeIn*diagFactor/ar;
    else diag=sizeIn*diagFactor;
    if(diag>300){U.fail(L[17]);return}
  }
  var width=diag*ar/diagFactor,height=diag/diagFactor;
  var areaFt=width*height/144,areaM=areaFt*0.092903;
  var dist30=(width/2)/Math.tan(Math.PI/12)/12;
  var dist40=(width/2)/Math.tan(Math.PI/9)/12;
  function sizePair(inches){return tfhTvFmt(inches,1)+' '+L[39]+' ('+tfhTvFmt(inches*2.54,1)+' '+L[40]+')'}
  function distPair(ft){return tfhTvFmt(ft,1)+' '+L[37]+' ('+tfhTvFmt(ft*0.3048,2)+' '+L[38]+')'}
  var stats=[
    [sizePair(diag),L[20]],
    [sizePair(width),L[21]],
    [sizePair(height),L[22]],
    [tfhTvFmt(areaFt,1)+' '+L[24]+' ('+tfhTvFmt(areaM,2)+' '+L[25]+')',L[23]]
  ];
  var lines=['Miroriva — '+toolText(registryById(id)).title];
  var detail=[];
  if(rec30!==null){
    stats.push([sizePair(rec30),L[29]],[sizePair(rec40),L[30]]);
    detail.push(L[35].replace('{dist}',distPair(distFt)).replace('{d30}',sizePair(rec30)).replace('{d40}',sizePair(rec40)));
  }
  stats.push([distPair(dist30),L[27]],[distPair(dist40),L[28]]);
  if(distFt!==null&&mode!=='distance'){
    var angle=2*Math.atan((width/2)/(distFt*12))*180/Math.PI;
    stats.push([tfhTvFmt(angle,1)+'°',L[26]]);
    detail.push(L[34].replace('{angle}',tfhTvFmt(angle,1)));
  }
  var res=String(U.optVal('tvRes')||'');
  if(res){
    var rp=res.split('x'),pxDiag=Math.sqrt((+rp[0])*(+rp[0])+(+rp[1])*(+rp[1]));
    var ppi=pxDiag/diag,pitchMm=25.4/ppi,pixelFt=(3438/ppi)/12;
    stats.push([tfhTvFmt(ppi,1),L[31]],[tfhTvFmt(pitchMm,2)+' '+L[41],L[32]],[distPair(pixelFt),L[33]]);
  }
  detail.push(L[36]);
  stats.forEach(function(s){lines.push(s[1]+': '+s[0])});
  detail.forEach(function(d){lines.push(d)});
  TFH_RESULT_TEXT[id]=lines.join('\n');
  var rectW=Math.min(520,Math.max(220,ar*180));
  var visual='<div style="margin:4px auto 12px;max-width:560px;text-align:center">'
    +'<div role="img" aria-label="'+esc(L[42]+': '+sizePair(diag))+'" style="width:'+rectW+'px;max-width:100%;aspect-ratio:'+ar+';margin:0 auto;border:3px solid var(--ink);border-radius:8px;background:var(--surface2);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px">'+esc(tfhTvFmt(diag,1)+'″')+'</div>'
    +'<div style="color:var(--muted);font-size:13.5px;margin-top:6px">'+esc(L[21]+' '+sizePair(width)+' · '+L[22]+' '+sizePair(height))+'</div></div>';
  $('tvOut').innerHTML=visual
    +'<div class="statGrid">'+stats.map(function(s){
      return '<div class="stat"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>';
    }).join('')+'</div>'
    +detail.map(function(d){return '<p style="margin:10px 0 0;color:var(--muted);font-size:14px">'+esc(d)+'</p>'}).join('')
    +resultActions(id,id,true);
  U.done(new Blob([TFH_RESULT_TEXT[id]],{type:'text/plain'}),'tv-screen-size.txt',L[20]+': '+sizePair(diag)+' · '+L[21]+' '+sizePair(width));
}

/* =====================================================================
   BLOCK 2 — TOOL_REGISTRY: the central list. One entry per tool.
   Fields: id (matches a module below), slug, keyword (exact long-tail
   phrase from Keyword Agent), title (the H1), desc, cat
   (pdf | image | convert), partial (true = honest server-step note),
   added (ISO date the tool was added; NEW badge shows only for the
   first 10 calendar days from that date, Zain 20 Dec 2026 — never set
   a manual new flag; tools #1-21 predate the dated records, existed by
   29 Nov 2026, exact day not recorded, so they carry no added date and
   never show NEW), accept, multiple, hint.
   ===================================================================== */
var TOOL_REGISTRY=[
{id:'compress-pdf',slug:'compress-pdf-below-100kb-for-email',keyword:'compress pdf to 100kb online free',cat:'pdf-compress',partial:false,title:'Compress PDF to 100KB Online Free',desc:'Compress PDF to 100KB for email and portal size limits — shrink a PDF to under 100KB so it passes the limit. Best effort in your browser — image-heavy PDFs compress most; text-only PDFs are already small.',meta:'Compress PDF to 100KB online free — shrink your PDF in your browser for email and portal size limits. No signup, files stay on your device.',accept:'.pdf',hint:'PDF files only'},
{id:'merge-pdf',slug:'merge-2-pdf-files-online-free-without-signup',keyword:'merge 2 pdf files online free without signup',cat:'pdf-edit',partial:false,title:'Merge 2 PDF Files Online Free Without Signup',desc:'Combine two (or more) PDFs into one file, in the order you add them. No signup, no watermark, no upload.',meta:'Merge 2 PDF files online free without signup. Combine two or more PDFs into one file in your browser — no watermark, no upload.',accept:'.pdf',multiple:true,hint:'Add 2 or more PDF files'},
{id:'jpg-to-pdf',slug:'jpg-to-pdf-in-a4-size-for-printing',keyword:'jpg to pdf in a4 size for printing',cat:'pdf-convert',partial:false,title:'JPG to PDF in A4 Size for Printing',desc:'Turn JPG or PNG photos into a print-ready A4 PDF — each image fitted and centred on its own A4 page at print quality.',meta:'JPG to PDF in A4 size for printing — free, no signup. Turn photos into a print-ready A4 PDF, one image per page, in your browser.',accept:'.jpg,.jpeg,.png',multiple:true,hint:'JPG or PNG images'},
{id:'pdf-to-word',slug:'convert-scanned-pdf-to-word-online-free',keyword:'convert scanned pdf to word online free',cat:'pdf-convert',partial:false,updated:'2026-12-25',title:'Convert Scanned PDF to Word Online Free',desc:'Convert a scanned PDF to Word online free — printed or typed scans are read with OCR in your browser and turned into an editable Word document, with no signup and no upload. PDFs that already contain real text are extracted exactly. Handwriting is unreliable, layout and tables are not preserved, and up to 10 scanned pages are OCR-read per run, so proofread names and numbers before you submit.',meta:'Convert scanned PDF to Word online free with browser OCR. Turn printed scans into an editable Word document — no signup and no upload.',accept:'.pdf',hint:'PDF files only'},
{id:'extract-pages',slug:'extract-specific-pages-from-pdf-online-free',keyword:'extract specific pages from pdf online free',cat:'pdf-edit',partial:false,title:'Extract Specific Pages From PDF Online Free',desc:'Pull only the pages you need — for example pages 1, 3 and 5–7 — into a new, smaller PDF.',meta:'Extract specific pages from PDF online free. Pull only the pages you need — for example pages 1, 3 and 5–7 — into a new smaller PDF. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'compress-image',slug:'compress-image-to-100kb-for-job-application',keyword:'compress image to 100kb',cat:'image-compress',partial:false,title:'Compress Image to 100KB',updated:'2026-12-26',desc:'Shrink a JPG or PNG photo to under 100KB for job portals and application forms, keeping it as sharp as possible at that size.',meta:'Compress image to 100KB — free, no signup. Shrink a photo to under 100KB for job portals and application forms, in your browser.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
{id:'passport-photo',slug:'passport-size-photo-35x45-mm-online-free',keyword:'passport size photo 35x45 mm online free',cat:'image-resize',partial:false,title:'Passport Size Photo 35x45 mm Online Free',desc:'Make a correct 35 × 45 mm passport-size photo (413 × 531 px at 300 DPI) from any photo, plus a printable sheet of 8 copies.',meta:'Passport size photo 35x45 mm online free. Make a correct 35 × 45 mm passport photo from any picture, plus a printable sheet of 8. No signup.',accept:'.jpg,.jpeg,.png',hint:'A clear, front-facing photo works best'},
{id:'pdf-to-excel',slug:'convert-bank-statement-pdf-to-excel-online',keyword:'convert bank statement pdf to excel online',cat:'pdf-convert',partial:true,title:'Convert Bank Statement PDF to Excel Online',desc:'Extract the text lines from a bank-statement PDF into a spreadsheet file (CSV, opens in Excel). Basic line extraction works now; perfect column-by-column table detection needs a server step later.',meta:'Convert bank statement PDF to Excel online. Extract statement lines into a spreadsheet (CSV) that opens in Excel — free, in your browser.',accept:'.pdf',hint:'PDF bank statements — processed only on your device'},
{id:'unlock-pdf',slug:'unlock-pdf-without-password-online-free',keyword:'unlock pdf without password online free',cat:'pdf-edit',partial:true,title:'Unlock PDF Without Password Online Free',desc:'For your own files only. If your PDF opens without a password but has copy/print restrictions, this re-saves a clean copy. A PDF protected by an open password you don’t know cannot be unlocked here — no tool can do that legitimately.',meta:'Unlock PDF without password online free — for your own files only. Re-save a clean copy of a restricted PDF in your browser. No signup.',accept:'.pdf',hint:'Your own PDF files only'},
{id:'rotate-pdf',slug:'rotate-pdf-pages-and-save-online-free',keyword:'rotate pdf pages and save online free',cat:'pdf-edit',partial:false,title:'Rotate PDF Pages and Save Online Free',desc:'Fix sideways or upside-down PDF pages — rotate all pages 90°, 180° or 270° and save the corrected file permanently.',meta:'Rotate PDF pages and save online free. Fix sideways or upside-down PDF pages — rotate 90°, 180° or 270° and save. No signup.',accept:'.pdf',hint:'PDF files only'},
/* — Tool #11: added by the modular process ONLY (one registry entry
     here + one module below). No other entry or module was edited. — */
{id:'reduce-pdf-500kb',slug:'reduce-pdf-size-below-500kb-online-free',keyword:'reduce pdf size below 500kb online free',cat:'pdf-compress',partial:false,title:'Reduce PDF Size Below 500KB Online Free',desc:'Shrink a PDF to under 500KB for application portals, email and uploads with strict size limits. Best effort in your browser — the tool re-saves your PDF in its most compact form and reports the real before/after size honestly.',meta:'Reduce PDF size below 500KB online free. Shrink a PDF under 500KB for job, visa and university portals — free, in your browser, no signup.',accept:'.pdf',hint:'PDF files only'},
/* — Tools #12–#21: added by the modular process ONLY (one registry
     entry here + one module each below). No earlier entry or module
     was edited. — */
{id:'word-to-pdf',slug:'word-to-pdf-for-job-application-online-free',keyword:'word to pdf converter online free',cat:'pdf-convert',partial:false,updated:'2026-12-25',title:'Word to PDF Converter Online Free',desc:'Word to PDF converter for a job application — convert a Word document to PDF free, with no signup and no upload. Add your .docx CV, press Process, and download a real PDF with selectable text: headings, bold, lists, tables and alignment are kept, and the file never leaves your device. Check the layout before you submit — complex Word designs can shift slightly.',meta:'Word to PDF converter online free — convert a .docx CV to PDF for a job application in your browser. No signup, no upload, files stay on your device.',accept:'.docx',hint:'Word .docx files only'},
{id:'pdf-table-to-excel',slug:'convert-pdf-table-to-excel-online-free',keyword:'convert pdf table to excel online free',cat:'pdf-convert',partial:true,title:'Convert PDF Table to Excel Online Free',desc:'Convert a PDF table to Excel online free — extract the rows of a table from a PDF into a spreadsheet you can sort, filter and total, without retyping a single cell. Upload a PDF, and the tool reads the real text lines in your file and turns them into a CSV spreadsheet that opens directly in Excel or Google Sheets. Perfect column-by-column table detection needs a server step not built yet, so this page is marked partial: it does honest line-by-line extraction instead of inventing neat columns.',meta:'Convert PDF table to Excel online free. Extract table rows from a PDF into a spreadsheet you can sort and total — no retyping. No signup.',accept:'.pdf',hint:'PDF files with real text (not scanned images)'},
{id:'compress-pdf-200kb',slug:'compress-pdf-to-200kb-for-job-application',keyword:'compress pdf to 200kb for job application',cat:'pdf-compress',partial:false,title:'Compress PDF to 200KB for Job Application',desc:'Compress a PDF to 200KB for a job application — shrink your CV or application PDF to under 200KB so it passes the upload limit on job portals, university forms and visa applications. Many portals reject anything over 200KB, and a CV exported straight from Word or Canva is often 1–5 MB. Upload the PDF, press Process, and the tool re-saves it in its most compact form in your browser and reports the real before-and-after size. Scanned pages are harder, and the tool will say honestly if your file cannot reach 200KB here.',meta:'Compress PDF to 200KB for job application — free, no signup. Shrink your CV or application PDF under 200KB for job portals, in your browser.',accept:'.pdf',hint:'PDF files only'},
{id:'pdf-to-jpg',slug:'convert-pdf-to-jpg-300-dpi-online-free',keyword:'convert pdf to jpg 300 dpi online free',cat:'pdf-convert',partial:false,title:'Convert PDF to JPG 300 DPI Online Free',desc:'Convert PDF to JPG 300 DPI online free — turn PDF pages into high-quality JPG images for printing, sharing or uploading where only images are accepted. Each page is rendered at 300 DPI, the print standard, so text stays sharp on paper and photos keep their detail. Choose 150 DPI for smaller files or 300 DPI for print quality, and JPG for photos or PNG for crisp text and line art. The conversion runs entirely in your browser — your PDF never leaves your device.',meta:'Convert PDF to JPG 300 DPI online free. Turn PDF pages into high-quality JPG images for printing at 300 DPI — free, in your browser. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'heic-to-jpg',slug:'heic-to-jpg-converter-online-free-no-signup',keyword:'heic to jpg converter online free no signup',cat:'image-convert',partial:true,title:'HEIC to JPG Converter Online Free No Signup',desc:'Convert HEIC to JPG online free, no signup — turn iPhone photos saved as .heic into ordinary .jpg files that every job portal, website and Windows computer can open. iPhones save photos as HEIC by default because the files are smaller, but many upload forms, employers’ systems and older Windows apps still reject them. Upload a .heic file and this tool tries to convert it to JPG in your browser. Honest limit: most desktop browsers cannot decode HEIC at all, so there the conversion needs a server step not built yet — this page will say so plainly instead of handing you a broken file.',meta:'HEIC to JPG converter online free no signup. Turn iPhone HEIC photos into JPG files every portal and computer can open. Free, in your browser.',accept:'.heic,.heif',hint:'HEIC / HEIF photos from iPhone'},
{id:'extract-text-scanned-pdf',slug:'extract-text-from-scanned-pdf-online-free',keyword:'extract text from scanned pdf online free',cat:'text-tools',partial:false,updated:'2026-12-25',title:'Extract Text From Scanned PDF Online Free',desc:'Extract text from a scanned PDF online free — printed or typed scans are read with OCR in your browser and downloaded as plain text you can paste anywhere, without retyping. PDFs that already contain real text are extracted exactly. Handwriting is unreliable and up to 10 scanned pages are OCR-read per run, so proofread the result before you use it.',meta:'Extract text from scanned PDF online free with browser OCR. Copy words from printed scans into plain text — no signup, no upload.',accept:'.pdf',hint:'PDF files only'},
{id:'add-page-numbers',slug:'add-page-numbers-to-pdf-online-free',keyword:'add page numbers to pdf online free',cat:'pdf-edit',partial:false,title:'Add Page Numbers to PDF Online Free',desc:'Add page numbers to a PDF online free — number every page of a PDF for a report, CV, thesis or application pack, so readers and recruiters can follow it and refer to a page by number. It is the fastest way to paginate pdf online without installing software. Choose bottom right, bottom centre or top right, pick the starting number, and skip the cover page if you want the numbering to start on page 2. The numbers are stamped onto the pages in your browser and saved into a new PDF — the original file is never changed. No signup, no upload, no watermark.',meta:'Add page numbers to PDF online free. Number every page of a PDF for a report, CV or thesis — bottom, top or centre. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'protect-pdf',slug:'protect-pdf-with-password-online-free',keyword:'protect pdf with password online free',cat:'pdf-edit',partial:false,updated:'2027-01-01',title:'Protect PDF With Password Online Free',desc:'Protect PDF with password online free — add a real AES-256 password to a PDF before you email it, so only the person with the password can open it. The encryption runs entirely in your browser: your PDF and password are never uploaded, stored or sent anywhere. Send the password to the reader through a different channel from the PDF itself.',meta:'Protect PDF with password online free — real AES-256 encryption in your browser. No signup, no upload, your file and password stay on your device.',accept:'.pdf',hint:'PDF files only'},
{id:'handwritten-pdf-to-word',slug:'convert-handwritten-pdf-to-word-online',keyword:'convert handwritten pdf to word online',cat:'pdf-convert',partial:true,hidden:true,noindex:true,updated:'2026-12-25',title:'Convert Handwritten PDF to Word Online',desc:'Convert handwritten PDF to Word online — turn handwritten notes, forms and scanned handwriting into an editable Word document you can fix, format and submit. Handwriting is the hardest conversion on this site: a computer must first recognise the handwriting (OCR built for handwriting, not print), then rebuild it as editable text. Reliable handwriting recognition is not available in this browser tool yet, so this page is hidden from search and listings and will not invent text from your notes. Typed text in your PDF is extracted into a Word document here today; truly handwritten files get an honest no.',meta:'Convert handwritten PDF to Word online. Turn handwritten notes into an editable Word document — what works today and what needs OCR. Free.',accept:'.pdf',hint:'PDF files only'},
{id:'webp-to-jpg',slug:'webp-to-jpg-converter-online-free-no-signup',keyword:'webp to jpg converter online free no signup',cat:'image-convert',partial:false,title:'WebP to JPG Converter Online Free No Signup',desc:'Convert WebP to JPG online free, no signup — turn a .webp image into an ordinary .jpg that opens everywhere. WebP is the format many websites now serve because it is smaller, but job portals, older phones, email apps and some Windows programs still cannot open it. Upload the WebP, and this tool converts it to JPG in your browser at high quality — your image never leaves your device. One file becomes one JPG; use the quality setting if you want a smaller file for an upload form.',meta:'WebP to JPG converter online free no signup. Turn .webp images into ordinary .jpg files that open everywhere — free, in your browser.',accept:'.webp',hint:'WebP images only'},
/* — Tools #22–#31: added 29 Nov 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent daily run, 29 Nov 2026. — */
{added:'2026-11-29',id:'delete-pages',slug:'delete-pages-from-pdf-online-free-no-signup',keyword:'delete pages from pdf online free no signup',cat:'pdf-edit',partial:false,title:'Delete Pages from PDF Online Free No Signup',desc:'Delete pages from a PDF online free, no signup — click page thumbnails to mark the pages you want gone, type a range, or let the tool find blank pages for you, then download a new PDF without them. It is the natural partner to our Extract Pages tool: extract keeps the pages you pick, this removes the ones you do not. Everything runs in your browser, so the document is never uploaded.',meta:'Delete pages from PDF online free no signup. Click thumbnails or type a range to remove pages — blank-page detection included. Files stay on your device.',accept:'.pdf',hint:'PDF files only'},
{added:'2026-11-29',id:'sign-pdf',slug:'sign-pdf-online-free-no-signup',keyword:'sign pdf online free no signup',cat:'pdf-edit',partial:false,title:'Sign PDF Online Free No Signup',desc:'Sign a PDF online free, no signup — draw your signature, type it, or upload a photo of it, then click anywhere on the page to place it. Add initials and today’s date, place several signatures, and download the signed PDF. Everything happens in your browser: the document is never uploaded. This makes an electronic signature for everyday documents; for legally binding contracts that need an audit trail, use a certified e-signature platform instead.',meta:'Sign PDF online free no signup. Draw, type or upload a signature and place it anywhere on the page — in your browser, never uploaded.',accept:'.pdf',hint:'PDF files only'},
{added:'2026-11-29',id:'redact-pdf',slug:'redact-pdf-online-free-no-signup',keyword:'redact pdf online free no signup',cat:'pdf-edit',partial:false,title:'Redact PDF Online Free No Signup',desc:'To redact a PDF permanently without uploading it: mark the text, and Miroriva rebuilds each page as an image so the redacted words are removed from the file (not covered), at the cost of selectable text — free, no signup, in your browser. Drag black bars over names, addresses or account numbers, or search and mark every match at once. Your file is never uploaded, which is the whole point of redacting on your own device.',meta:'Redact PDF online free no signup. Drag bars or search-and-mark names, emails and phone numbers — burned in, never uploaded, text truly removed.',accept:'.pdf',hint:'PDF files only — never uploaded'},
{added:'2026-11-29',id:'pdf-to-pptx',slug:'convert-pdf-to-powerpoint-online-free',keyword:'convert pdf to powerpoint online free',cat:'pdf-convert',partial:false,title:'Convert PDF to PowerPoint Online Free',desc:'Convert a PDF to PowerPoint online free — turn PDF pages into a .pptx presentation you can edit, present and share. Choose editable-text mode, which rebuilds each page as real PowerPoint text boxes you can retype and restyle, or image mode, which places a faithful picture of each page on its own slide. Pick 16:9 widescreen slides or slides that match your page ratio. No paywall and no signup — the free .pptx download is the whole file, made in your browser.',meta:'Convert PDF to PowerPoint online free. Editable text boxes or faithful page images, 16:9 or page-ratio slides, free .pptx download. No signup.',accept:'.pdf',hint:'PDF files only'},
{added:'2026-11-29',id:'compress-png-100kb',slug:'compress-png-to-100kb-online-free',keyword:'compress png to 100kb online free',cat:'image-compress',partial:false,title:'Compress PNG to 100KB Online Free',desc:'Compress a PNG to 100KB online free — shrink a PNG photo, screenshot or logo to under 100KB for upload forms and portals, while keeping its transparency. The tool rebuilds your PNG as a palette PNG-8 — the same trick professional image editors use — reducing the number of colours step by step until the file fits, and shows you a before/after preview with the real sizes. It runs in your browser; the image is never uploaded.',meta:'Compress PNG to 100KB online free. Palette PNG-8 compression that keeps transparency, with before/after preview. No signup, never uploaded.',accept:'.png',hint:'PNG images only'},
{added:'2026-11-29',id:'resize-instagram',slug:'resize-image-for-instagram-post-online-free',keyword:'resize image for instagram post online free',cat:'image-resize',partial:false,title:'Resize Image for Instagram Post Online Free',desc:'Resize an image for an Instagram post online free — one page with every Instagram size: square post 1080×1080, portrait 1080×1350, landscape 1080×566, story and reel cover 1080×1920, and profile picture 320×320. Crop to fill the frame, or fit the whole photo with a blurred background so nothing is cut off. Resize several photos at once and download them all — no Instagram account and no signup needed.',meta:'Resize image for Instagram post online free — square, portrait, story and profile sizes at 1080px. No account, no upload, in your browser.',accept:'.jpg,.jpeg,.png,.webp',multiple:true,hint:'JPG, PNG or WebP images — add several for batch resizing'},
{added:'2026-11-29',id:'remove-duplicate-lines',slug:'remove-duplicate-lines-online-free-no-signup',keyword:'remove duplicate lines online free no signup',cat:'text-tools',partial:false,noFile:true,cta:'Remove duplicates',title:'Remove Duplicate Lines Online Free No Signup',desc:'Remove duplicate lines online free, no signup — paste any list, email list, set of keywords or block of text and get it back with every repeated line removed. Choose case-insensitive matching, trim stray spaces, drop blank lines, keep the first or the last copy of each line, and optionally sort the result A–Z. A small report tells you exactly how many duplicates were found and removed. Your text never leaves your device.',meta:'Remove duplicate lines online free no signup. Case-insensitive dedupe, keep first or last, sort A–Z, duplicate count report, .txt download.',accept:'',hint:''},
{added:'2026-11-29',id:'character-counter',slug:'character-counter-online-free-no-signup',keyword:'character counter online free no signup',cat:'text-tools',partial:false,noFile:true,cta:'Download count report',title:'Character Counter Online Free No Signup',desc:'Character counter online free, no signup — type or paste text and watch live counts for characters with and without spaces, words, lines and sentences, plus limit bars for the places that cut you off: X (280), Instagram captions (2200) and bios (150), SMS (160), meta titles (~60), meta descriptions (~155) and LinkedIn posts (3000). Emoji count as one character each, the way your readers see them, thanks to grapheme counting. Nothing you type is uploaded or saved.',meta:'Character counter online free no signup. Live character, word, line and sentence counts with limit bars for X, Instagram, SMS, meta tags and LinkedIn.',accept:'',hint:''},
{added:'2026-11-29',id:'loan-emi',slug:'loan-emi-calculator-monthly-payment-online-free',keyword:'loan emi calculator monthly payment online free',cat:'loan-finance',partial:false,noFile:true,cta:'Calculate EMI',title:'Loan EMI Calculator Monthly Payment Online Free',desc:'Loan EMI calculator with monthly payment, online free — work out the monthly payment (EMI) on a personal, car or home loan from the amount, interest rate and term. Compare the reducing-balance method most banks use with flat-rate interest, see what an extra monthly payment saves you in months and interest, and include the processing fee in the true cost. Six currencies are supported. Estimate only: this is not financial advice or a loan offer — your lender’s figures are the ones that count.',meta:'Loan EMI calculator monthly payment online free. Reducing-balance vs flat-rate, extra-payment savings, processing fee, 6 currencies. Estimate only.',accept:'',hint:''},
{added:'2026-11-29',id:'percentage-decrease',slug:'percentage-decrease-calculator-online-free',keyword:'percentage decrease calculator online free',cat:'math',partial:false,noFile:true,cta:'Calculate decrease',title:'Percentage Decrease Calculator Online Free',desc:'Percentage decrease calculator online free — three jobs in one page: find the percentage decrease between two numbers, reduce a number by a percentage, or work out what a value was before a decrease (the reverse percentage). Every answer comes with step-by-step working you can check, plus a remaining-multiplier table for the common percentages. Built for price drops, discounts, falling grades, weight loss and shrinking budgets — no signup, and the maths happens on your device.',meta:'Percentage decrease calculator online free. Decrease between two numbers, reduce by a %, or find the value before a decrease — with step-by-step working.',accept:'',hint:''},
/* — Tools #32–#34: added 30 Nov 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent daily run, 30 Nov 2026 —
     Master Ranks 1–3 (paycheck, BMR, TDEE). — */
{added:'2026-11-30',id:'paycheck-calculator',slug:'paycheck-calculator',keyword:'paycheck calculator',cat:'income-tax',partial:false,noFile:true,cta:'Calculate paycheck',title:'Paycheck Calculator',desc:'Paycheck calculator — work out your take-home pay per paycheck after federal income tax, Social Security and Medicare (FICA), state income tax and pre-tax deductions such as a 401(k) and health insurance. All 50 states plus DC, with 2026 and 2027 federal rates, calculated instantly in your browser. A 401(k) reduces federal tax but not FICA, and the breakdown shows both, line by line. Estimate only, not tax advice.',meta:'Paycheck calculator — free take-home pay per paycheck after federal tax, FICA, state tax and 401(k). 50 states, 2026/27 rates.',accept:'',hint:''},
{added:'2026-11-30',id:'bmr-calculator',slug:'bmr-calculator',keyword:'bmr calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Calculate BMR',title:'BMR Calculator',desc:'BMR calculator — find your basal metabolic rate, the calories your body burns at complete rest, with the Mifflin-St Jeor, Harris-Benedict (revised 1984) and Katch-McArdle formulas shown side by side. Metric first (kg and cm) with lb and ft/in options, an optional body-fat percentage for Katch-McArdle, and a TDEE activity table under the result. Estimate for healthy adults, not medical advice.',meta:'Free BMR calculator — your basal metabolic rate with Mifflin-St Jeor, Harris-Benedict and Katch-McArdle side by side. kg/cm first.',accept:'',hint:''},
{added:'2026-11-30',id:'tdee-calculator',slug:'tdee-calculator',keyword:'tdee calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Calculate TDEE',title:'TDEE Calculator',desc:'TDEE calculator — your total daily energy expenditure, worked out from your BMR (Mifflin-St Jeor) and your activity level, with cut, maintain and bulk calorie targets and daily and weekly totals. Metric first (kg and cm) with lb and ft/in options. Your TDEE is the maintenance number your weight responds to: eat below it to lose, above it to gain. Estimate, not medical advice.',meta:'Free TDEE calculator — total daily energy expenditure from your BMR and activity level, with cut, maintain and bulk calorie targets.',accept:'',hint:''},
/* — Tools #35–#37: added 1 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — Ranks 4, 5, 6. — */
{added:'2026-12-01',id:'compress-image-20kb',slug:'compress-image-to-20kb',keyword:'compress image to 20kb',cat:'image-compress',partial:false,title:'Compress Image to 20KB',desc:'Shrink a JPG or PNG photo to under 20KB for online forms, exam portals and signature uploads — the strictest size limit — keeping it as sharp as possible at that size.',meta:'Compress image to 20KB free — shrink a photo to under 20KB for online forms and signatures, in your browser. No signup, no upload.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
{added:'2026-12-01',id:'compress-image-50kb',slug:'compress-image-to-50kb',keyword:'compress image to 50kb',cat:'image-compress',partial:false,title:'Compress Image to 50KB',desc:'Shrink a JPG or PNG photo to under 50KB for job portals, visa photos and exam forms, keeping it as sharp as possible at that size.',meta:'Compress image to 50KB free — shrink a photo to under 50KB for job portals, visa and exam forms, in your browser. No signup, no upload.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
{added:'2026-12-01',id:'compress-image-200kb',slug:'compress-image-to-200kb',keyword:'compress image to 200kb',cat:'image-compress',partial:false,title:'Compress Image to 200KB',desc:'Shrink a JPG or PNG photo to under 200KB for job portals, admission forms and email attachments, keeping it as sharp as possible at that size.',meta:'Compress image to 200KB free — shrink a photo to under 200KB for job portals, admission forms and email, in your browser. No signup.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
/* — Tools #38–#40: added 2 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — Ranks 7, 8, 9. — */
{added:'2026-12-02',id:'salary-take-home-uk',slug:'salary-calculator-take-home-pay-uk',keyword:'salary calculator take home pay uk',cat:'income-tax',partial:false,noFile:true,cta:'Calculate take-home pay',title:'Salary Calculator Take Home Pay UK',desc:'Work out your UK take-home pay after income tax, National Insurance, pension and student loan deductions — 2026/27 rates, with Scottish bands if you live in Scotland.',meta:'Work out your UK take-home pay after income tax, National Insurance, pension and student loan. Free 2026/27 salary calculator — no signup.',accept:'',hint:''},
{added:'2026-12-02',id:'simple-interest',slug:'simple-interest-calculator',keyword:'simple interest calculator',cat:'saving-investing',partial:false,noFile:true,cta:'Calculate interest',title:'Simple Interest Calculator',desc:'Solve I = P × r × t for interest, principal, rate or time — fill in any three values and get the fourth, plus the total amount, for years, months or days.',meta:'Calculate simple interest with I = P × r × t. Solve for interest, principal, rate or time — free simple interest calculator, no signup.',accept:'',hint:''},
{added:'2026-12-02',id:'credit-card-payoff',slug:'credit-card-payoff-calculator',keyword:'credit card payoff calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Calculate payoff',title:'Credit Card Payoff Calculator',desc:'See how long a credit card balance takes to clear, how much interest you will pay in total, and what paying only the minimum really costs — side by side.',meta:'See how long it takes to pay off your credit card and how much interest you will pay. Free payoff calculator with a minimum-payment trap comparison.',accept:'',hint:''},
/* — Tools #41–#43: added 3 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — next calculators after Ranks 7–9. — */
{added:'2026-12-03',id:'student-loan-payoff',slug:'student-loan-payoff-calculator',keyword:'student loan payoff calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Calculate payoff',title:'Student Loan Payoff Calculator',desc:'See when your student loan is paid off. Enter your balance, APR and monthly payment to get your payoff date, total interest and how much extra payments save — free, no signup.',meta:'See when your student loan is paid off. Enter balance, rate and payment for your payoff date, total interest and extra-payment savings — free, no signup.',accept:'',hint:''},
{added:'2026-12-03',id:'debt-payoff-snowball',slug:'debt-payoff-calculator-snowball-avalanche',keyword:'debt payoff calculator snowball avalanche',cat:'loan-finance',partial:false,noFile:true,cta:'Compare methods',title:'Debt Payoff Calculator Snowball Avalanche',desc:'Compare the snowball and avalanche methods side by side. List your debts to see the payoff order, your debt-free date and the interest each method costs — free, no signup.',meta:'Compare snowball vs avalanche side by side. List your debts to see the payoff order, your debt-free date and interest saved — free, no signup.',accept:'',hint:''},
{added:'2026-12-03',id:'car-loan',slug:'car-loan-calculator',keyword:'car loan calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Calculate car payment',title:'Car Loan Calculator',desc:'Work out your monthly car payment from the price, down payment, trade-in, tax, fees, APR and term — with a comparison table for 36 to 84 months. Free, no signup.',meta:'Work out your monthly car payment from price, down payment, trade-in, tax, fees, APR and term — with a term comparison table. Free, no signup.',accept:'',hint:''},
/* — Tools #44–#46: added 4 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: final grade (Rank 2 keep, one-day
     swap approved by Zain), mortgage affordability (Master Rank 13),
     retirement (Master Rank 14). — */
{added:'2026-12-04',id:'final-grade-calculator',slug:'final-grade-calculator-what-do-i-need-on-final-exam',keyword:'final grade calculator what do i need on final exam',cat:'student-education',partial:false,noFile:true,cta:'Calculate grade needed',title:'Final Grade Calculator What Do I Need on Final Exam',desc:'To find the final-exam score you need: needed = (target grade - current grade x (1 - final weight)) / final weight. Enter your current grade, the final\'s weight and your target grade to get the exact score for an A, B, C or D, in percent or points, free with no sign-up, calculated in your browser. It is an estimate — check your syllabus for rounding, dropped scores and extra credit.',meta:'Final grade calculator: needed = (target - current x (1 - weight)) / weight. Enter current grade, final weight and target — free, no sign-up.',accept:'',hint:''},
{added:'2026-12-04',id:'mortgage-affordability',slug:'mortgage-affordability-calculator',keyword:'mortgage affordability calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Calculate affordability',title:'Mortgage Affordability Calculator',desc:'Mortgage affordability calculator — how much house can you afford? Work it out with the 28/36 rule and the stricter 25%-of-take-home rule, with property tax, insurance, PMI and HOA included, a monthly breakdown and an income table. Free, no signup.',meta:'Mortgage affordability calculator: how much house can you afford? 28/36 rule and 25% rule, with tax, insurance, PMI and HOA included.',accept:'',hint:''},
{added:'2026-12-04',id:'retirement-calculator',slug:'retirement-calculator',keyword:'retirement calculator',cat:'saving-investing',partial:false,noFile:true,cta:'Calculate retirement',title:'Retirement Calculator',desc:'Retirement calculator — how much do you need to retire, and how much should you save each month? The 4% rule and inflation-adjusted projections in today’s dollars, with a FIRE mode for retiring early. Currency-neutral, free, no signup.',meta:'Retirement calculator: how much do you need to retire, and how much to save each month? 4% rule, inflation-adjusted, with FIRE mode.',accept:'',hint:''},
/* — Tools #47–#49: added 5 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — Ranks 15, 16, 17. — */
{added:'2026-12-05',id:'401k-calculator',slug:'401k-calculator',keyword:'401k calculator',cat:'saving-investing',partial:false,noFile:true,cta:'Calculate my 401(k)',title:'401k Calculator',desc:'401k calculator — see how your 401(k) grows to retirement, with the 2026 IRS limits, your employer match, catch-up contributions for age 50+, and a Roth vs Traditional comparison. Free, no signup.',meta:'401k calculator: see how your 401(k) grows to retirement, with 2026 IRS limits, employer match, catch-up contributions and Roth vs Traditional comparison.',accept:'',hint:''},
{added:'2026-12-05',id:'income-tax-calculator',slug:'income-tax-calculator',keyword:'income tax calculator',cat:'income-tax',partial:false,noFile:true,cta:'Calculate my tax',title:'Income Tax Calculator',desc:'Income tax calculator — work out your 2026 US federal income tax bracket by bracket, with the standard deduction, your marginal and effective tax rates and your take-home pay. Free, no signup.',meta:'Income tax calculator: work out your 2026 US federal income tax bracket by bracket, with the standard deduction, marginal and effective rates.',accept:'',hint:''},
{added:'2026-12-05',id:'weeks-pregnant-calculator',slug:'how-many-weeks-pregnant-calculator',keyword:'how many weeks pregnant calculator',cat:'health-fitness',partial:false,noFile:true,cta:'How far along am I?',title:'How Many Weeks Pregnant Calculator',desc:'How many weeks pregnant calculator — find out how far along you are today, your due date and trimester, from your last period, your due date, conception date or ultrasound. Free, no signup.',meta:'How many weeks pregnant calculator: find out how far along you are today, your due date and trimester, from your last period, due date or conception date.',accept:'',hint:''},
/* Tools #50-#52 (6 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 30 Nov 2026 ranked master list -
   Ranks 18, 19, 20. - */
{added:'2026-12-06',id:'rent-vs-buy',slug:'rent-vs-buy-calculator',keyword:'rent vs buy calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Compare renting vs buying',title:'Rent vs Buy Calculator',desc:'Rent vs buy calculator — work out whether renting or buying costs less over the years you plan to stay, with the break-even year, the equity you build and the monthly cost of each side. Free, no signup.',meta:'Rent vs buy calculator: compare the true cost of renting vs buying over the years you plan to stay — break-even year, equity and monthly costs. Free.',accept:'',hint:''},
{added:'2026-12-06',id:'mortgage-refinance',slug:'mortgage-refinance-calculator',keyword:'mortgage refinance calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Compare my refinance',title:'Mortgage Refinance Calculator',desc:'Mortgage refinance calculator — compare your current loan with a new rate: monthly saving, break-even months, total interest if held to term, and the term-restart cost most calculators hide. Free, no signup.',meta:'Mortgage refinance calculator: compare your current loan with a new rate — monthly saving, break-even months and the term-restart cost. Free, no signup.',accept:'',hint:''},
{added:'2026-12-06',id:'pregnancy-due-date',slug:'pregnancy-due-date-calculator',keyword:'pregnancy due date calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Find my due date',title:'Pregnancy Due Date Calculator',desc:'Pregnancy due date calculator — work out your due date from your last period, conception date, IVF transfer or ultrasound, with your trimester, a week-by-week calendar and your check-up schedule. Free, no signup.',meta:'Pregnancy due date calculator: work out your due date from your last period, conception date, IVF transfer or ultrasound. Free, no signup.',accept:'',hint:''},
/* Tools #53-#55 (7 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 7 Dec 2026 ranked master list -
   Ranks 21, 22, 23. SEO specs: SEO Agent 7 Dec 2026. - */
{added:'2026-12-07',id:'ovulation-calculator',slug:'ovulation-calculator',keyword:'ovulation calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Find my fertile days',title:'Ovulation Calculator',desc:'Ovulation calculator — find your fertile window and most likely ovulation day from your last period and cycle length, with a 6-cycle calendar. Free, no signup, private.',meta:'Ovulation calculator: find your fertile window and most likely ovulation day from your last period and cycle length. Free, no signup, private.',accept:'',hint:''},
{added:'2026-12-07',id:'period-calculator',slug:'period-calculator',keyword:'period calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Predict my next period',title:'Period Calculator',desc:'Period calculator — predict your next period, fertile window and ovulation date from your last period and cycle length. Free, no signup, private.',meta:'Period calculator: predict your next period, fertile window and ovulation date from your last period and cycle length. Free, no signup.',accept:'',hint:''},
{added:'2026-12-07',id:'high-school-gpa-calculator',slug:'high-school-gpa-calculator',keyword:'high school gpa calculator',cat:'student-education',partial:false,noFile:true,cta:'Calculate my GPA',title:'High School GPA Calculator',desc:'High school GPA calculator — work out your weighted and unweighted GPA from your courses, grades and credits, with a cumulative mode and target-GPA planner. Free, no signup.',meta:'High school GPA calculator: work out your weighted and unweighted GPA from your courses, grades and credits. Free, no signup.',accept:'',hint:''},
{added:'2026-12-08',id:'split-pdf-by-size',slug:'split-pdf-by-size-for-email',keyword:'split pdf by size for email',cat:'pdf-edit',partial:false,title:'Split PDF by Size for Email',desc:'Split a PDF by size for email — break a big PDF into smaller parts, each under a size limit you pick: 25 MB for Gmail, 20 MB for Outlook, 10 MB, or your own custom size. Every part is a real PDF you can attach and send. Free, in your browser, no signup.',meta:'Split a PDF by size for email — free, no signup. Split it into smaller parts under your limit: 25 MB for Gmail, 20 MB for Outlook, or your own size.',accept:'.pdf',hint:'PDF files only'},
{added:'2026-12-08',id:'compress-pdf-50kb',slug:'compress-pdf-to-50kb-online-free',keyword:'compress pdf to 50kb online free',cat:'pdf-compress',partial:false,title:'Compress PDF to 50KB Online Free',desc:'Compress a PDF to 50KB online free — re-save your PDF in its most compact form in your browser and get the real before/after size. If a scanned or image-heavy PDF cannot reach 50 KB, the tool says so honestly instead of pretending. No signup, no upload.',meta:'Compress PDF to 50KB online free — re-save your PDF in its most compact form in your browser and get the real before/after size. No signup, no upload.',accept:'.pdf',hint:'PDF files only'},
{added:'2026-12-08',id:'remove-background',slug:'remove-background-from-photo',keyword:'remove background from photo',cat:'image-edit',partial:false,title:'Remove Background from Photo',desc:'Remove the background from a photo online free — click the background colour, or let the tool find it from the edges, and download a transparent PNG. Works best on photos with a plain or solid-colour background; busy backgrounds need AI cutout, which is not built yet. Your photo never leaves your device, no signup.',meta:'Remove background from a photo online free — click the background colour or let the tool find it from the edges. Transparent PNG, no signup, no upload.',accept:'.jpg,.jpeg,.png,.webp',hint:'JPG, PNG or WebP photos — one at a time'},
/* Tools #59–#61 (9 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 7 Dec 2026 ranked master list -
   Ranks 27, 28, 29. Work-hours opens the new Time & Date category. - */
{added:'2026-12-09',id:'image-to-text',slug:'image-to-text',keyword:'image to text',cat:'text-tools',partial:false,cta:'Extract text',title:'Image to Text',desc:'Image to text converter — extract the text from a photo or screenshot in your browser with free OCR. Upload a JPG, PNG or WebP image, pick the language, and copy the recognised text. No signup, nothing uploaded — the OCR runs on your device.',meta:'Image to text converter online free — extract text from a photo or screenshot with in-browser OCR. No signup, nothing uploaded.',accept:'.jpg,.jpeg,.png,.webp',hint:'JPG, PNG or WebP images'},
{added:'2026-12-09',id:'sleep-calculator',slug:'sleep-calculator',keyword:'sleep calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Calculate sleep times',title:'Sleep Calculator',desc:'Sleep calculator — find the best time to go to bed or wake up, based on 90-minute sleep cycles. Enter your wake-up time to get bedtimes, or your bedtime to get wake times, and see how much sleep each option gives you. Free, no signup, with age-based sleep recommendations and a clear note that this is a guide, not medical advice.',meta:'Sleep calculator — find the best bedtime or wake-up time using 90-minute sleep cycles. Free, no signup. Includes age-based sleep recommendations.',accept:'',hint:''},
{added:'2026-12-09',id:'work-hours-calculator',slug:'work-hours-calculator',keyword:'work hours calculator',cat:'time-date',partial:false,noFile:true,cta:'Calculate hours',title:'Work Hours Calculator',desc:'Work hours calculator — add up the hours you worked from start and end times, subtract unpaid breaks, and see the weekly total, overtime and gross pay. Free, no signup, everything calculated in your browser.',meta:'Work hours calculator — total hours from start and end times, minus breaks, with weekly overtime and gross pay. Free, no signup.',accept:'',hint:''},
/* Tools #62-#64 (10 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 7 Dec 2026 ranked master list -
   Ranks 30, 31, 32. - */
{added:'2026-12-10',id:'running-pace-calculator',slug:'running-pace-calculator',keyword:'running pace calculator',cat:'health-fitness',partial:false,noFile:true,cta:'Calculate pace',title:'Running Pace Calculator',desc:'Running pace calculator — work out your pace per km and per mile and your speed from a distance and time, or your finish time from a target pace. Presets for 5K, 10K, half marathon and marathon, in km or miles. Free, no signup, calculated in your browser.',meta:'Running pace calculator — work out pace per km and per mile, speed, or your finish time for 5K, 10K, half marathon and marathon. Free, no signup.',accept:'',hint:''},
{added:'2026-12-10',id:'sales-tax-calculator',slug:'sales-tax-calculator',keyword:'sales tax calculator',cat:'income-tax',partial:false,noFile:true,cta:'Calculate tax',title:'Sales Tax Calculator',desc:'Sales tax calculator — add sales tax or VAT to a price, or work the tax back out of a price that already includes it. Presets for common US rates, 20% UK VAT and 19% German VAT, in $, £ or €. Free, no signup, calculated in your browser.',meta:'Sales tax calculator — add tax to a price or work tax back out of a total, with common US, UK VAT and German VAT rates. Free, no signup.',accept:'',hint:''},
{added:'2026-12-10',id:'roi-calculator',slug:'roi-calculator',keyword:'roi calculator',cat:'saving-investing',partial:false,noFile:true,cta:'Calculate ROI',title:'ROI Calculator',desc:'ROI calculator — work out net profit or loss and return on investment as a percentage, plus annualised ROI if you enter how long you held it. ROI explained in plain words. Free, no signup, calculated in your browser.',meta:'ROI calculator — work out net profit or loss, return on investment as a percentage, and annualised ROI over your holding period. Free, no signup.',accept:'',hint:''},
{added:'2026-12-11',id:'profit-margin-calculator',slug:'profit-margin-calculator',keyword:'profit margin calculator',cat:'loan-finance',partial:false,noFile:true,cta:'Calculate margin',title:'Profit Margin Calculator',desc:'Profit margin calculator — work out gross profit, profit margin % and markup % from revenue and cost, or the selling price you need from cost and a target margin. Free, no signup, calculated in your browser.',meta:'Profit margin calculator — work out gross profit, margin % and markup % from revenue and cost, or the price from cost and margin. Free, no signup.',accept:'',hint:''},
{added:'2026-12-11',id:'investment-calculator',slug:'investment-calculator',keyword:'investment calculator',cat:'saving-investing',partial:false,noFile:true,cta:'Calculate growth',title:'Investment Calculator',desc:'Investment calculator — see how your money grows with an initial investment, monthly contributions and an annual return, with future value, total invested and interest earned. Free, no signup, calculated in your browser.',meta:'Investment calculator — future value, total invested and interest earned from your initial amount, monthly contributions and return. Free, no signup.',accept:'',hint:''},
{added:'2026-12-11',id:'hourly-wage-to-salary-calculator',slug:'hourly-wage-to-salary-calculator',keyword:'hourly wage to salary calculator',cat:'income-tax',partial:false,noFile:true,cta:'Calculate salary',title:'Hourly Wage to Salary Calculator',desc:'Hourly wage to salary calculator — turn your hourly rate into annual, monthly, weekly and daily pay, with overtime at time-and-a-half. Free, no signup, calculated in your browser.',meta:'Hourly wage to salary calculator — turn your hourly rate into annual, monthly, weekly and daily pay, with overtime at time-and-a-half. Free, no signup.',accept:'',hint:''},
/* Tools #68-#72 (11 Dec 2026, modular process: one registry entry + one
   module each below). Hardware Tests and Medical Tests categories open
   with these five: Hardware Ranks 1-3 and Medical Ranks 1-2 from the
   11 Dec 2026 hardware+medical keyword report. */
{added:'2026-12-11',id:'keyboard-test-online',slug:'keyboard-test-online',updated:'2026-12-19',keyword:'keyboard test online',cat:'hardware-tests',partial:false,noFile:true,cta:'Show my keyboard summary',title:'Keyboard Test Online',desc:'Keyboard test online — press every key on your real keyboard and watch it light up on the on-screen keyboard, with a tested-keys counter, held-key and stuck-key checks and a clear summary. Free, no signup, runs in your browser.',meta:'Keyboard test online — press every key and watch it light up, with a tested-keys counter, stuck-key check and summary. Free, no signup.',accept:'',hint:''},
{added:'2026-12-11',id:'cbc-report-normal-range-checker',slug:'cbc-report-normal-range-checker',keyword:'cbc report normal range checker',cat:'medical-tests',partial:false,noFile:true,cta:'Check my CBC values',title:'CBC Report Normal Range Checker',desc:'CBC report normal range checker — enter hemoglobin, WBC, RBC, platelets and the other values from your blood report and see each one explained against typical adult normal ranges. Free, private, calculated in your browser.',meta:'CBC report normal range checker — enter hemoglobin, WBC, RBC and platelets and see each value against typical adult normal ranges. Free and private.',accept:'',hint:''},
{added:'2026-12-11',id:'dead-pixel-test-online',slug:'dead-pixel-test-online',keyword:'dead pixel test online',cat:'hardware-tests',partial:false,noFile:true,cta:'Start fullscreen test',title:'Dead Pixel Test Online',desc:'Dead pixel test online — fill your screen with solid colors and patterns in fullscreen to spot dead, stuck and hot pixels on any monitor, laptop, phone, tablet or TV. Free, no signup, runs in your browser.',meta:'Dead pixel test online — fullscreen solid colors and patterns to spot dead, stuck and hot pixels on any screen. Free, no signup.',accept:'',hint:''},
{added:'2026-12-11',id:'blood-pressure-checker-by-age',slug:'blood-pressure-checker-by-age',keyword:'blood pressure checker by age',cat:'medical-tests',partial:false,noFile:true,cta:'Check my blood pressure',title:'Blood Pressure Checker by Age',desc:'Blood pressure checker by age — enter your systolic and diastolic readings and your age to see your blood pressure category on the American Heart Association scale, explained in plain words. Free, private, in your browser.',meta:'Blood pressure checker by age — enter systolic, diastolic and age to see your category on the American Heart Association scale. Free and private.',accept:'',hint:''},
{added:'2026-12-11',id:'mouse-test-online',slug:'mouse-test-online',keyword:'mouse test online',cat:'hardware-tests',partial:false,noFile:true,cta:'Show my mouse summary',title:'Mouse Test Online',desc:'Mouse test online — check every mouse button, the scroll wheel and double-click, and measure your clicks per second, with a clear summary of what works. Free, no signup, runs in your browser.',meta:'Mouse test online — check left, right and middle buttons, scroll wheel, double-click and clicks per second. Free, no signup.',accept:'',hint:''},
/* Tools #73-#77 (12 Dec 2026, modular process: one registry entry +
   one module each below). Hardware Ranks 4-7 and Medical Rank 3 from
   the 11 Dec 2026 hardware+medical keyword report. */
{added:'2026-12-12',id:"microphone-test-online",slug:"microphone-test-online",keyword:"microphone test online",cat:"hardware-tests",partial:false,noFile:true,cta:"Show my microphone summary",title:"Microphone Test Online",desc:"Microphone test online — tap Start, allow access and watch a live level meter move with your voice, with peak level, a clear working / no-sound verdict, and optional five-second record and playback in your browser. Nothing is uploaded. Free, no signup.",meta:"Microphone test online — check your mic with a live level meter, peak reading and optional record-and-playback. Free, no signup, nothing uploaded.",accept:'',hint:''},
{added:'2026-12-12',id:"webcam-test-online",slug:"webcam-test-online",keyword:"webcam test online",cat:"hardware-tests",partial:false,noFile:true,cta:"Show my webcam summary",title:"Webcam Test Online",desc:"Webcam test online — tap Start, allow access and see a live mirrored preview with resolution, frame rate, a camera switcher and an optional snapshot you can download. Nothing is uploaded. Free, no signup.",meta:"Webcam test online — see a live mirrored preview with resolution, frame rate and optional snapshot. Free, no signup, nothing uploaded.",accept:'',hint:''},
{added:'2026-12-12',id:"fasting-blood-sugar-normal-range-checker",slug:"fasting-blood-sugar-normal-range-checker",keyword:"fasting blood sugar normal range checker",cat:"medical-tests",partial:false,noFile:true,cta:"Check my fasting sugar",title:"Fasting Blood Sugar Normal Range Checker",desc:"Fasting blood sugar normal range checker — enter your fasting glucose in mg/dL or mmol/L and see it explained against ADA ranges on a visual scale. Information only, never a diagnosis. Free and private.",meta:"Fasting blood sugar normal range checker — enter mg/dL or mmol/L and see your result against ADA ranges. Free, no signup, private — not a diagnosis.",accept:'',hint:''},
{added:'2026-12-12',id:"touch-screen-test-online",slug:"touch-screen-test-online",keyword:"touch screen test online",cat:"hardware-tests",partial:false,noFile:true,cta:"Show my touch summary",title:"Touch Screen Test Online",desc:"Touch screen test online — drag a finger over the grid, light up every cell, see multi-touch count and coverage %, and spot dead zones. Free, no signup, works on phone, tablet and laptop.",meta:"Touch screen test online — drag over the grid to find dead zones and check multi-touch. Free, no signup, on phone, tablet and laptop.",accept:'',hint:''},
{added:'2026-12-12',id:"speaker-test-online-left-right",slug:"speaker-test-online-left-right",keyword:"speaker test online left right",cat:"hardware-tests",partial:false,noFile:true,cta:"Show my speaker summary",title:"Speaker Test Online Left Right",desc:"Speaker test online left right — play a gentle tone on the left, right, both or alternating sides to check your speakers or headphones are wired correctly. Free, no signup, no audio files.",meta:"Speaker test online left right — play a gentle tone left, right, both or alternating. Free, no signup, no audio files needed.",accept:'',hint:''},

/* Tools #78-#80 (12 Dec 2026, modular process: one registry entry +
   one module each below). Master Ranks 36-38 from Keyword Agent's
   7 Dec 2026 weekly report. */
{added:'2026-12-12',"id": "split-bill-calculator", "slug": "split-bill-calculator", "keyword": "split bill calculator", "cat": "loan-finance", "partial": false, "noFile": true, "cta": "Split the bill", "title": "Split Bill Calculator", "desc": "Split bill calculator — divide a restaurant bill, tip and tax equally between friends, family or colleagues. Pick a tip with one tap, add tax if your bill needs it, and see exactly what each person pays. Free, no signup, calculated in your browser.", "meta": "Split bill calculator — split a bill, tip and tax equally between any number of people. Free, no signup, calculated in your browser.", "accept": "", "hint": ""},
{added:'2026-12-12',"id": "merge-pdf-for-visa-application", "slug": "merge-pdf-for-visa-application", "keyword": "merge pdf for visa application", "cat": "pdf-edit", "partial": false, "multiple": true, "cta": "Merge my documents", "title": "Merge PDF for Visa Application", "desc": "Merge PDF for visa application — combine your passport copy, bank statements, employment letter and other documents into one PDF, in the exact order you set. PDFs and JPG/PNG photos, free, no signup, and nothing is uploaded: your documents stay on your device.", "meta": "Merge PDF for visa application — combine passport, bank statements and letters into one PDF in your chosen order. Free, no signup, no upload.", "accept": ".pdf,.jpg,.jpeg,.png", "hint": "PDFs or JPG/PNG document photos — add 2 or more"},
{added:'2026-12-12',"id": "split-pdf-every-page-online-free", "slug": "split-pdf-every-page-online-free", "keyword": "split pdf every page online free", "cat": "pdf-edit", "partial": false, "cta": "Split every page", "title": "Split PDF Every Page Online Free", "desc": "Split PDF every page online free — turn each page of a PDF into its own separate PDF file: page-1.pdf, page-2.pdf, page-3.pdf and so on. See the page count first, download each page on its own, no signup and nothing is uploaded.", "meta": "Split PDF every page online free — turn each page into its own PDF file, page-1.pdf, page-2.pdf and so on. No signup, files stay on your device.", "accept": ".pdf", "hint": "PDF files only"},
/* Tools #81-#85 (13 Dec 2026, hardware+medical Batch 3, modular
   process: one registry entry + one module each below). */
{added:'2026-12-13',"id": "headphone-test-online", "slug": "headphone-test-online", "keyword": "headphone test online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my headphone summary", "title": "Headphone Test Online", "desc": "Headphone test online — check left and right channels, bass and treble with gentle tones made in your browser. Spot swapped sides, a silent earcup or crackling. Free, no signup, no audio files.", "meta": "Headphone test online — check left/right channels, bass and treble with gentle browser tones. Free, no signup, no audio files needed.", "accept": "", "hint": ""},
{added:'2026-12-13',"id": "hba1c-calculator-average-blood-sugar", "slug": "hba1c-calculator-average-blood-sugar", "keyword": "hba1c calculator average blood sugar", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Calculate my average blood sugar", "title": "HbA1c Calculator Average Blood Sugar", "desc": "HbA1c calculator average blood sugar — convert HbA1c (%) or mmol/mol to estimated average glucose in mg/dL and mmol/L, or work back from average glucose to HbA1c. ADA formula, private, in your browser.", "meta": "HbA1c calculator average blood sugar — convert HbA1c % or mmol/mol to estimated average glucose (mg/dL and mmol/L), and back. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-13',"id": "gamepad-test-online", "slug": "gamepad-test-online", updated:'2026-12-19', "keyword": "gamepad test online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my gamepad summary", "title": "Gamepad Test Online", "desc": "Gamepad test online — connect a controller and press every button, move both sticks and pull the triggers to see them respond live, with vibration test and a clear summary. Free, no signup, in your browser.", "meta": "Gamepad test online — press buttons, move sticks and triggers and see your controller respond live, with vibration test. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-13',"id": "blood-pressure-category-calculator", "slug": "blood-pressure-category-calculator", "keyword": "blood pressure category calculator", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Calculate my blood pressure category", "title": "Blood Pressure Category Calculator", "desc": "Blood pressure category calculator — enter systolic and diastolic to see your category on the American Heart Association scale, with pulse pressure and mean arterial pressure. Free, private, in your browser.", "meta": "Blood pressure category calculator — enter systolic and diastolic and see your AHA category, pulse pressure and MAP. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-13',"id": "clicks-per-second-test", "slug": "clicks-per-second-test", "keyword": "clicks per second test", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my CPS summary", "title": "Clicks Per Second Test", "desc": "Clicks per second test — pick 1, 5, 10 or 30 seconds, click or tap the big pad as fast as you can, and get your CPS score with best score and attempt history. Free, no signup, works with mouse and touch.", "meta": "Clicks per second test — choose 1, 5, 10 or 30 seconds and click the pad as fast as you can to measure your CPS. Free, mouse and touch.", "accept": "", "hint": ""},
/* Tools #86-#90 (14 Dec 2026, hardware+medical Batch 4, modular
   process: one registry entry + one module each below). */
{added:'2026-12-14',"id": "hemoglobin-normal-range-checker", "slug": "hemoglobin-normal-range-checker", "keyword": "hemoglobin normal range checker", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my hemoglobin", "title": "Hemoglobin Normal Range Checker", "desc": "Hemoglobin normal range checker — enter your hemoglobin (Hb) in g/dL, g/L or mmol/L and see whether it is low, normal or high for an adult female or male, with a clear explanation and a printable report. Free, private, in your browser.", "meta": "Hemoglobin normal range checker — check Hb in g/dL, g/L or mmol/L against typical adult ranges for females and males. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-14',"id": "lipid-profile-normal-range-checker", "slug": "lipid-profile-normal-range-checker", "keyword": "lipid profile normal range checker", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my lipid profile", "title": "Lipid Profile Normal Range Checker", "desc": "Lipid profile normal range checker — enter total cholesterol, LDL, HDL and triglycerides in mg/dL or mmol/L and see each value against healthy adult levels, plus your calculated non-HDL cholesterol. Free, private, in your browser.", "meta": "Lipid profile normal range checker — check total cholesterol, LDL, HDL and triglycerides in mg/dL or mmol/L against healthy adult levels. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-14',"id": "egfr-calculator-creatinine", "slug": "egfr-calculator-creatinine", "keyword": "egfr calculator creatinine", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Calculate my eGFR", "title": "eGFR Calculator Creatinine", "desc": "eGFR calculator creatinine — enter serum creatinine in mg/dL or µmol/L with age and sex to estimate kidney filtration (eGFR) with the race-free CKD-EPI 2021 equation and see the KDIGO G1–G5 category. Free, private, in your browser.", "meta": "eGFR calculator creatinine — estimate kidney function with the CKD-EPI 2021 equation from creatinine, age and sex, with G1–G5 category. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-14',"id": "thyroid-tsh-normal-range-checker", "slug": "thyroid-tsh-normal-range-checker", "keyword": "thyroid tsh normal range checker", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my TSH", "title": "Thyroid TSH Normal Range Checker", "desc": "Thyroid TSH normal range checker — enter TSH in mIU/L and, if you have it, free T4 in ng/dL or pmol/L, and see each value against typical adult ranges with a plain explanation of the pattern. Free, private, in your browser.", "meta": "Thyroid TSH normal range checker — check TSH (mIU/L) and free T4 (ng/dL or pmol/L) against typical adult ranges. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-14',"id": "liver-function-test-normal-range-checker", "slug": "liver-function-test-normal-range-checker", "keyword": "liver function test normal range checker", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my liver values", "title": "Liver Function Test Normal Range Checker", "desc": "Liver function test normal range checker — enter ALT, AST, ALP, GGT, bilirubin and albumin in U/L, mg/dL or µmol/L and g/dL or g/L, and see each value against typical adult ranges with plain explanations. Free, private, in your browser.", "meta": "Liver function test normal range checker — check ALT, AST, ALP, GGT, bilirubin and albumin against typical adult ranges. Free, private, no signup.", "accept": "", "hint": ""},
/* Tools #91-#95 (14 Dec 2026, Ranks 39-43, modular process:
   one registry entry + one module each below). */
{added:'2026-12-14',"id": "compress-pdf-1mb", "slug": "compress-pdf-to-1mb-online-free", "keyword": "compress pdf to 1mb online free", "cat": "pdf-compress", "partial": false, "cta": "Compress to 1MB", "title": "Compress PDF to 1MB Online Free", "desc": "Compress PDF to 1MB online free — shrink a large PDF under the 1MB limit that email services, job portals and application forms so often set. The tool re-saves your PDF in its most compact form in your browser and reports the real before/after size honestly: if the file still cannot reach 1MB, it says so and tells you the next step. No signup, and your file never leaves your device.", "meta": "Compress a PDF to 1MB online free: shrink a large PDF under 1MB for email and uploads. Free, no signup, files stay on your device.", "accept": ".pdf", "hint": "PDF files only"},
{added:'2026-12-14',"id": "resize-linkedin", "slug": "resize-image-for-linkedin", "keyword": "resize image for linkedin", "cat": "image-resize", "partial": false, "multiple": true, "cta": "Resize for LinkedIn", "title": "Resize Image for LinkedIn", "desc": "Resize image for LinkedIn — make a profile photo (400×400), banner (1584×396), post image (1200×627) or company logo (300×300) at exactly the size LinkedIn expects, so nothing is cropped awkwardly or stretched. Tick the sizes you need, choose crop-to-fill or fit-the-whole-photo, and download JPG or PNG. Free, no signup, and your photo never leaves your device. Sizes checked Dec 2026.", "meta": "Resize image for LinkedIn: make a profile photo, banner or post image at the right size. Free, no signup, runs on your device.", "accept": ".jpg,.jpeg,.png,.webp", "hint": "JPG, PNG or WebP images — add several for batch resizing"},
{added:'2026-12-14',"id": "heart-rate-zone-calculator", "slug": "heart-rate-zone-calculator", "keyword": "heart rate zone calculator", "cat": "health-fitness", "partial": false, "noFile": true, "cta": "Calculate my zones", "title": "Heart Rate Zone Calculator", "desc": "Heart rate zone calculator — find your five training zones from your age and, if you know it, your resting heart rate. Choose the simple 220-minus-age method or the Karvonen heart-rate-reserve method, and see each zone's bpm range and what it is for, with Zone 2 highlighted. Estimate only, not medical advice. Free, no signup, nothing is stored.", "meta": "Heart rate zone calculator: find your five training zones from your age and resting heart rate, and train at the right effort. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-14',"id": "ev-charging-cost-calculator", "slug": "ev-charging-cost-calculator", "keyword": "ev charging cost calculator", "cat": "loan-finance", "partial": false, "noFile": true, "cta": "Calculate charging cost", "title": "EV Charging Cost Calculator", "desc": "EV charging cost calculator — what it costs to charge an electric car at home versus public fast charging versus petrol. Enter battery size, charge from and to percentages, and your price per kWh to see cost per charge, cost per mile or km, estimated monthly cost, charging time and the petrol equivalent for the same distance. Free, no signup, in USD, GBP, EUR, CAD or AUD.", "meta": "EV charging cost calculator: cost to charge an electric car at home vs public fast charging vs petrol, per charge, per mile and per month. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-14',"id": "jpg-to-webp", "slug": "jpg-to-webp-converter", "keyword": "jpg to webp converter", "cat": "image-convert", "partial": false, "multiple": true, "cta": "Convert to WebP", "title": "JPG to WebP Converter", "desc": "JPG to WebP converter — convert JPG images to WebP online free, usually 25–35% smaller at the same visual quality, so your website loads faster. Add several JPGs at once, choose a quality (80 is a good balance), and see the before/after size and percentage saved for every file before downloading. No signup, and your images never leave your device.", "meta": "JPG to WebP converter: convert JPG images to WebP online free, smaller files for faster websites. Free, no signup, files stay on your device.", "accept": ".jpg,.jpeg", "hint": "JPG/JPEG images only — add several at once"},
/* Tools #96-#100 (15 Dec 2026, hardware+medical extra run, screen-size
   group from the living queue, modular process: one registry entry +
   one module each below, shared screen engine above). */
{added:'2026-12-15',"id": "responsive-design-tester-online", "slug": "responsive-design-tester-online", "keyword": "responsive design tester online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Preview responsive design", "title": "Responsive Design Tester Online", "desc": "Responsive design tester online — preview a website or pasted HTML at exact phone, tablet, laptop and desktop CSS widths, compare two sizes, rotate, use a custom size, or open a sized popup. Free, no signup. Honest limit: some sites block framing and stay blank; this tests viewport size, not a real phone engine.", "meta": "Responsive design tester online: preview a website at phone, tablet and desktop widths, compare sizes and rotate. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "screen-size-tester-online", "slug": "screen-size-tester-online", "keyword": "screen size tester online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Test this screen size", "title": "Screen Size Tester Online", "desc": "Screen size tester online — see how a website looks at common phone, tablet, laptop, desktop and TV screen sizes, enter any custom size, rotate it, or open the site in a popup window requested at that exact size. Free, no signup, with your own screen size shown for comparison.", "meta": "Screen size tester online: preview a website at phone, tablet, laptop, desktop and TV sizes, or open a sized popup. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "website-screen-resolution-tester", "slug": "website-screen-resolution-tester", "keyword": "website screen resolution tester", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Test this resolution", "title": "Website Screen Resolution Tester", "desc": "Website screen resolution tester — preview your website at 720p, 1080p, 1440p, 4K, ultrawide and TV resolutions, or any custom resolution, and see the aspect ratio, megapixels and layout class. Free, no signup. Sites that block framing can be opened in a sized popup instead.", "meta": "Website screen resolution tester: preview a website at 720p, 1080p, 1440p, 4K and ultrawide resolutions. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "viewport-size-checker-online", "slug": "viewport-size-checker-online", "keyword": "viewport size checker online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Check my viewport", "title": "Viewport Size Checker Online", "desc": "Viewport size checker online — instantly see your layout viewport, visual viewport, screen resolution, available screen area, device pixel ratio, orientation, breakpoint class, touch points and pointer type. Resize or rotate and it updates live. Copy a ready-made bug-report summary. Free, private, in your browser.", "meta": "Viewport size checker online: see layout and visual viewport, screen size, DPR, orientation and breakpoint. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "tv-screen-size-calculator", "slug": "tv-screen-size-calculator", "keyword": "tv screen size calculator", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Calculate TV size", "title": "TV Screen Size Calculator", "desc": "TV screen size calculator — convert diagonal, width or height for 16:9, 21:9, 4:3 and 32:9 screens, see width and height in inches and centimetres, screen area, PPI and pixel pitch for 720p to 8K, recommended viewing distances, and the TV size that fits your seating distance. Free, no signup.", "meta": "TV screen size calculator: diagonal, width, height, PPI and viewing distance for 16:9 and ultrawide TVs. Free, no signup.", "accept": "", "hint": ""},
/* Tools #101-#105 (15 Dec 2026, Ranks 44-48). */
{added:'2026-12-15',"id": "act-score-calculator", "slug": "act-score-calculator", "keyword": "act score calculator", "cat": "student-education", "partial": false, "noFile": true, "cta": "Calculate my ACT score", "title": "ACT Score Calculator", "desc": "ACT score calculator for the Enhanced ACT: enter your English, Math and Reading section scores (1–36) to get your composite score, with optional Science for your STEM score, College Readiness Benchmark checks and how many more section points you need for a target composite. Legacy four-section mode included for tests before September 2025. Free, no signup.", "meta": "ACT score calculator: estimate your composite ACT score from English, maths, reading and science section scores. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "quadratic-equation-solver", "slug": "quadratic-equation-solver", "keyword": "quadratic equation solver", "cat": "math", "partial": false, "noFile": true, "cta": "Solve the equation", "title": "Quadratic Equation Solver", "desc": "Quadratic equation solver with full step-by-step working: enter a, b and c for ax² + bx + c = 0 to get the discriminant, both roots (real or complex), the vertex, axis of symmetry, sum and product of roots, and a graph of the parabola. Free, no signup, made for students checking homework.", "meta": "Quadratic equation solver: solve ax²+bx+c=0 step by step with roots, discriminant and graph. Free, no signup, for students.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "heic-to-png-converter", "slug": "heic-to-png-converter", "keyword": "heic to png converter", "cat": "image-convert", "partial": true, "multiple": true, "cta": "Convert to PNG", "title": "HEIC to PNG Converter", "desc": "HEIC to PNG converter: turn iPhone HEIC photos into lossless PNG files in your browser, several at once, with no signup and nothing uploaded. Honest limit: your browser must be able to decode HEIC (Safari can; most desktop Chrome/Edge cannot) — if it cannot, this tool says so plainly instead of giving you a broken file, and shows workarounds that work today.", "meta": "HEIC to PNG converter: convert iPhone HEIC photos to PNG online free, batch supported. No signup, files stay on your device.", "accept": ".heic,.heif,image/heic,image/heif", "hint": "HEIC or HEIF photo"},
{added:'2026-12-15',"id": "solar-panel-savings-calculator", "slug": "solar-panel-savings-calculator", "keyword": "solar panel savings calculator", "cat": "saving-investing", "partial": false, "noFile": true, "cta": "Calculate solar savings", "title": "Solar Panel Savings Calculator", "desc": "Solar panel savings calculator: estimate payback time, first-year savings and 25-year benefit for rooftop solar from system size, cost, generation, how much you use yourself, import and export prices, incentives, price rises and panel degradation. An honest estimate with every assumption shown — not a sales quote. Free, no signup.", "meta": "Solar panel savings calculator: estimate payback, yearly savings and 25-year benefit for rooftop solar. Free, estimate not a quote.", "accept": "", "hint": ""},
{added:'2026-12-15',"id": "pythagorean-theorem-calculator", "slug": "pythagorean-theorem-calculator", "keyword": "pythagorean theorem calculator", "cat": "math", "partial": false, "noFile": true, "cta": "Calculate", "title": "Pythagorean Theorem Calculator", "desc": "Pythagorean theorem calculator with step-by-step working: find the hypotenuse from two legs, find a missing leg, check whether three sides make a right triangle, calculate a 3D box diagonal, or find the distance between two points — with exact radical answers where they exist, decimals, angles and a diagram. Free, no signup.", "meta": "Pythagorean theorem calculator: find the missing side, check right triangles and 3D diagonals step by step. Free, no signup.", "accept": "", "hint": ""},
/* Tools #106-#110 (16 Dec 2026, hardware+medical Batch 5). */
{added:'2026-12-16',"id": "monitor-test-online", "slug": "monitor-test-online", "keyword": "monitor test online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Start monitor test", "title": "Monitor Test Online", "desc": "Monitor test online — check any monitor, laptop, phone or TV screen with fullscreen uniformity, black-level, white-saturation, colour-gradient, gamma, sharpness, viewing-angle and motion-ghosting patterns. Free, no signup, in your browser.", "meta": "Monitor test online: fullscreen uniformity, black level, gradient, gamma, sharpness and ghosting patterns. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-16',"id": "wbc-count-normal-range-calculator", "slug": "wbc-count-normal-range-calculator", "keyword": "wbc count normal range calculator", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my WBC count", "title": "WBC Count Normal Range Calculator", "desc": "WBC count normal range calculator — enter your total white blood cell count and optional differential percentages (neutrophils, lymphocytes, monocytes, eosinophils, basophils) and see each against typical adult ranges, with units converted and a complete report brief. Information only, not a diagnosis.", "meta": "WBC count normal range calculator: total WBC plus differential percentages checked against typical adult ranges. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-16',"id": "screen-test-online", "slug": "screen-test-online", "keyword": "screen test online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Start screen test", "title": "Screen Test Online", "desc": "Screen test online — fill any phone, laptop, monitor, tablet or TV screen with solid black, white, red, green, blue and grey, brightness steps and a corner grid in fullscreen to spot dead pixels, backlight bleed and uneven patches. Free, no signup.", "meta": "Screen test online: fullscreen solid colours, brightness steps and corner grid for any phone, laptop or TV. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-16',"id": "platelet-count-normal-range-checker", "slug": "platelet-count-normal-range-checker", "keyword": "platelet count normal range checker", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my platelet count", "title": "Platelet Count Normal Range Checker", "desc": "Platelet count normal range checker — enter your platelet count in ×10⁹/L, cells/µL or lakh/µL and see whether it is Low, Normal or High against the typical adult range, with the converted value and a complete report brief. Information only, not a diagnosis.", "meta": "Platelet count normal range checker: Low, Normal or High against the typical adult range, units converted. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-16',"id": "keyboard-tester-online-free", "slug": "keyboard-tester-online-free",hidden:true,noindex:true,mergedInto:'keyboard-test-online', updated:'2026-12-27', "keyword": "keyboard tester online free", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my keyboard summary", "title": "Keyboard Tester Online Free", "desc": "Keyboard tester online free — press keys on a real keyboard and see each key name, code and location, press counts, simultaneous keys, double-press chatter warnings and stuck-key alerts, plus a mobile typing box. No signup, nothing is sent anywhere.", "meta": "Keyboard tester online free: key name, code, press counts, simultaneous keys, chatter and stuck-key checks. No signup, private.", "accept": "", "hint": ""},
/* Tools #111-#112 (16 Dec 2026, scheduled run). */
{added:'2026-12-16',"id": "reorder-pdf-pages-online-free", "slug": "reorder-pdf-pages-online-free", "keyword": "reorder pdf pages online free", "cat": "pdf-edit", "partial": false, "cta": "Save PDF in new order", "title": "Reorder PDF Pages Online Free", "desc": "Reorder PDF pages online free — load page thumbnails, drag pages into the right order or use the move buttons, reverse or reset the order, then save a new PDF. No signup, your file stays on your device.", "meta": "Reorder PDF pages online free: drag pages into the right order and save a new PDF. No signup, files stay on your device.", "accept": ".pdf", "hint": "PDF files only"},
{added:'2026-12-16',"id": "add-watermark-to-pdf-online-free", "slug": "add-watermark-to-pdf-online-free", "keyword": "add watermark to pdf online free", "cat": "pdf-edit", "partial": false, "cta": "Add watermark and save PDF", "title": "Add Watermark To PDF Online Free", "desc": "Add a watermark to a PDF online free — text such as DRAFT or CONFIDENTIAL, or your logo image, with style, size, opacity, colour and page range. No signup, files stay on your device.", "meta": "Add a watermark to a PDF online free: text or logo, opacity, position and page range. No signup, files stay on device, free for everyone.", "accept": ".pdf", "hint": "PDF files only"},
/* Tools #113-#117 (17 Dec 2026, hardware+medical Batch 6). */
{added:'2026-12-17',"id": "anemia-hemoglobin-checker", "slug": "anemia-hemoglobin-checker", "keyword": "anemia hemoglobin checker", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Check my anemia band", "title": "Anemia Hemoglobin Checker", "desc": "Anemia hemoglobin checker — enter hemoglobin (Hb) in g/dL, g/L or mmol/L and see the WHO anaemia band (none, mild, moderate or severe) for women, men and pregnancy, with converted value and a complete report brief. Information only, not a diagnosis.", "meta": "Anemia hemoglobin checker: WHO none, mild, moderate or severe band for women, men and pregnancy. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "check-keyboard-keys-online", "slug": "check-keyboard-keys-online", updated:'2026-12-27', "keyword": "check keyboard keys online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my keyboard check summary", "title": "Check Keyboard Keys Online", "desc": "Check keyboard keys online — press every key on the on-screen board and watch each one light up, with a checked count, coverage percentage and a list of keys not checked yet. Free, private, nothing typed is sent or stored.", "meta": "Check keyboard keys online: press keys and watch the board light up, with coverage and missing keys listed. Free and private.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "hba1c-to-blood-sugar-converter", "slug": "hba1c-to-blood-sugar-converter", "keyword": "hba1c to blood sugar converter", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Convert HbA1c to blood sugar", "title": "HbA1c To Blood Sugar Converter", "desc": "HbA1c to blood sugar converter — turn HbA1c % or mmol/mol into estimated average blood sugar in mg/dL and mmol/L (and back), with a conversion table and complete report brief. Information only, not a diagnosis.", "meta": "HbA1c to blood sugar converter: turn % or mmol/mol into estimated average mg/dL and mmol/L, with a table. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "mouse-click-test-cps", "slug": "mouse-click-test-cps",hidden:true,noindex:true,mergedInto:'clicks-per-second-test', "keyword": "mouse click test cps", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my mouse CPS summary", "title": "Mouse Click Test CPS", "desc": "Mouse click test CPS — click the pad as fast as you can for 1, 5 or 10 seconds and get clicks per second, left/right/middle button counts and your fastest gap between clicks. Free, works with mouse, trackpad and touch.", "meta": "Mouse click test CPS: clicks per second plus left, right and middle button counts and fastest click gap. Free, no signup.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "a1c-calculator-estimated-average-glucose", "slug": "a1c-calculator-estimated-average-glucose", "keyword": "a1c calculator estimated average glucose", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Calculate my estimated average glucose", "title": "A1C Calculator Estimated Average Glucose", "desc": "A1C calculator estimated average glucose — enter A1C in % or mmol/mol to get estimated average glucose (eAG) in mg/dL and mmol/L with the ADA range band and a complete report brief. Information only, not a diagnosis.", "meta": "A1C calculator estimated average glucose: enter % or mmol/mol for eAG in mg/dL and mmol/L with the ADA band. Free and private.", "accept": "", "hint": ""},
/* Tools #118-#121 (17 Dec 2026, AI World). */
{added:'2026-12-17',"id": "ai-token-counter", "slug": "ai-token-counter", updated:'2026-12-19', "keyword": "ai token counter", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Count my tokens", "title": "AI Token Counter", "desc": "AI token counter — paste text and count exact OpenAI tokens in your browser, with labelled Claude, Gemini and Grok estimates, words, characters and context fit. Free, private, no signup, text never leaves your device.", "meta": "AI token counter: exact OpenAI count plus Claude, Gemini and Grok estimates. Free, private, no signup — text stays on your device.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "tokens-to-words-converter", "slug": "tokens-to-words-converter", updated:'2026-12-17', "keyword": "tokens to words converter", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Convert tokens to words", "title": "Tokens to Words Converter", "desc": "Tokens to words converter — turn AI tokens into words, characters and pages by language and content type, with honest ranges for English, Urdu, Hindi, Arabic and code. Free, private, no signup.", "meta": "Tokens to words converter with honest word, character and page ranges by language and content type. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "ai-api-pricing-calculator", "slug": "ai-api-pricing-calculator", updated:'2026-12-17',checked:'2026-12-17',checkSource:'Provider pricing pages',reviewDays:14, "keyword": "ai api pricing calculator", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Calculate my AI cost", "title": "AI API Pricing Calculator", "desc": "AI API pricing calculator — enter input and output tokens and requests to compare dated per-model API costs for OpenAI, Claude, Gemini, Grok and DeepSeek, cheapest first. Prices checked 17 Dec 2026, free and private.", "meta": "AI API pricing calculator: compare dated model costs per request and month, cheapest first. Prices checked 17 Dec 2026. Free, private.", "accept": "", "hint": ""},
{added:'2026-12-17',"id": "chatgpt-token-counter", "slug": "chatgpt-token-counter", updated:'2026-12-17', "keyword": "chatgpt token counter", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Count ChatGPT tokens", "title": "ChatGPT Token Counter", "desc": "ChatGPT token counter — exact OpenAI o200k token count for your prompt or document, counted privately in your browser with words, characters and context-window fit. Free, no signup, never asks for an API key.", "meta": "ChatGPT token counter: exact o200k token count with context-window fit, private in your browser, no signup, no API key needed.", "accept": "", "hint": ""},
/* Tools #122-#126 (18 Dec 2026, hardware+medical Batch 7). */
{added:'2026-12-18',"id": "multi-touch-test-online", "slug": "multi-touch-test-online", updated:'2026-12-18', "keyword": "multi touch test online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my multi-touch summary", "title": "Multi Touch Test Online", "desc": "Multi touch test online — place as many fingers as you can on the pad and see how many touches your screen tracks at once, each shown as a numbered circle, with your maximum and total. Free and private.", "meta": "Multi touch test online: see how many fingers your screen tracks at once, with numbered touch circles. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-18',"id": "hemoglobin-a1c-converter-mmol-mol", "slug": "hemoglobin-a1c-converter-mmol-mol", updated:'2026-12-18', "keyword": "hemoglobin a1c converter mmol mol", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Convert hemoglobin A1c", "title": "Hemoglobin A1c Converter mmol/mol", "desc": "Hemoglobin A1c converter mmol/mol — convert HbA1c between % (NGSP) and mmol/mol (IFCC) both ways with the exact master equation, a conversion table and ADA bands, plus a complete report brief. Information only, not a diagnosis.", "meta": "Hemoglobin A1c converter: convert HbA1c % to mmol/mol and back instantly, with a table and ADA bands. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-18',"id": "controller-test-online", "slug": "controller-test-online", updated:'2026-12-19', "keyword": "controller test online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my controller summary", "title": "Controller Test Online", "desc": "Controller test online — connect an Xbox, PlayStation or generic controller and test every named button, both sticks, triggers and vibration, with stick-drift check and up to four controllers. Free and private.", "meta": "Controller test online: test Xbox, PlayStation and generic controller buttons, sticks, triggers and vibration. Free, private.", "accept": "", "hint": ""},
{added:'2026-12-18',"id": "blood-sugar-converter-mg-dl-to-mmol", "slug": "blood-sugar-converter-mg-dl-to-mmol", updated:'2026-12-18', "keyword": "blood sugar converter mg dl to mmol", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Convert blood sugar", "title": "Blood Sugar Converter mg/dL to mmol/L", "desc": "Blood sugar converter mg/dL to mmol/L — convert glucose both ways with the exact 18.016 factor, see fasting and after-meal ADA bands, a conversion table and a complete report brief. Information only, not a diagnosis.", "meta": "Blood sugar converter mg/dL to mmol/L and back, with fasting and after-meal bands and a table. Free, private, no signup.", "accept": "", "hint": ""},
{added:'2026-12-18',"id": "printer-test-page", "slug": "printer-test-page", updated:'2026-12-19', "keyword": "printer test page", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my printer test summary", "title": "Printer Test Page", "desc": "Printer test page — print a free colour, greyscale, alignment and nozzle-check test page for any printer, or download it as a PNG. Works with inkjet and laser printers; no signup.", "meta": "Printer test page: print colour, greyscale, alignment and nozzle-check patterns free for any printer, or download as PNG. No signup.", "accept": "", "hint": ""},
/* Tools #127-#131 (18 Dec 2026, scheduled week-order 13-17). */
{added:'2026-12-18',"id": "pdf-to-png-converter-online-free", "slug": "pdf-to-png-converter-online-free", updated:'2026-12-18', "keyword": "pdf to png converter online free", "cat": "pdf-convert", "partial": false, "cta": "Convert PDF to PNG", "title": "PDF To PNG Converter Online Free", "desc": "PDF to PNG converter online free — turn each PDF page into a clear PNG image at 72, 150, 200 or 300 DPI, all pages or only the pages you choose. No signup, files stay on your device.", "meta": "PDF to PNG converter online free: turn each PDF page into a clear PNG image. No signup, files stay on your device, free for everyone.", "accept": ".pdf", "hint": "PDF files only"},
{added:'2026-12-18',"id": "crop-pdf-online-free", "slug": "crop-pdf-online-free", updated:'2026-12-19', "keyword": "crop pdf online free", "cat": "pdf-edit", "partial": false, "cta": "Crop PDF", "title": "Crop PDF Online Free", "desc": "Crop a PDF online free — trim white margins or crop every page to the area you choose, with a live preview and millimetre controls. No signup, files stay on your device.", "meta": "Crop a PDF online free: trim margins or crop to a selected area on every page. No signup, files stay on your device, free for everyone.", "accept": ".pdf", "hint": "PDF files only"},
{added:'2026-12-18',"id": "extract-images-from-pdf-online-free", "slug": "extract-images-from-pdf-online-free", updated:'2026-12-19', "keyword": "extract images from pdf online free", "cat": "pdf-convert", "partial": false, "cta": "Extract images from PDF", "title": "Extract Images From PDF Online Free", "desc": "Extract images from a PDF online free — save every embedded photo and graphic at its original size, with thumbnails and per-image downloads. No signup, private, free for everyone.", "meta": "Extract images from a PDF online free: save every embedded photo and graphic at original quality. No signup, private, free for everyone.", "accept": ".pdf", "hint": "PDF files only"},
{added:'2026-12-18',"id": "passport-photo-maker-2x2-inch", "slug": "passport-photo-maker-2x2-inch", updated:'2026-12-18', "keyword": "passport photo maker 2x2 inch", "cat": "image-resize", "partial": false, "cta": "Make my 2x2 passport photo", "title": "Passport Photo Maker 2X2 Inch", "desc": "Passport photo maker 2x2 inch — crop and size a photo to US passport 2 × 2 inches (1200 × 1200 px) with a head-size guide and a printable 4 × 6 sheet. Free, no signup, private.", "meta": "Passport photo maker 2x2 inch: crop and size a photo to US passport 2x2 inches with print sheet. Free, no signup, private.", "accept": ".jpg,.jpeg,.png,.webp", "hint": "A clear, front-facing photo works best"},
{added:'2026-12-18',"id": "resize-image-for-whatsapp-dp", "slug": "resize-image-for-whatsapp-dp", updated:'2026-12-19', "keyword": "resize image for whatsapp dp", "cat": "image-resize", "partial": false, "cta": "Resize for WhatsApp DP", "title": "Resize Image For Whatsapp Dp", "desc": "Resize an image for WhatsApp DP — square profile-photo crop with a circle preview so faces are never cut off, at 640 × 640 or 1080 × 1080. Free, no signup, files stay on your device.", "meta": "Resize an image for WhatsApp DP: square profile photo crop that does not cut faces. Free, no signup, files stay on device.", "accept": ".jpg,.jpeg,.png,.webp", "hint": "JPG, PNG or WebP images"},
/* Tools #132-#133 (19 Dec 2026, AI World batch 2). */
{added:'2026-12-19',"id": "context-window-calculator", "slug": "context-window-calculator", updated:'2026-12-19',checked:'2026-12-19',checkSource:'OpenAI, Anthropic, Google, xAI, DeepSeek',reviewDays:14, "keyword": "context window calculator", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Check if it fits", "title": "Context Window Calculator", "desc": "Context window calculator — check whether your document, chat history and reply reserve fit the context window of GPT, Claude, Gemini, Grok and DeepSeek models and chat plans, with room left and a comparison of every window. Limits checked 19 Dec 2026, free and private.", "meta": "Context window calculator: will your document plus history and reply reserve fit GPT, Claude, Gemini or Grok? Limits checked 19 Dec 2026.", "accept": "", "hint": ""},
{added:'2026-12-19',"id": "claude-token-counter", "slug": "claude-token-counter", updated:'2026-12-19',checked:'2026-12-19',checkSource:'Anthropic',reviewDays:14, "keyword": "claude token counter", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Estimate Claude tokens", "title": "Claude Token Counter", "desc": "Claude token counter — paste text and get an honest Claude token estimate range for Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5, with context fit and input cost. Private in your browser, no signup, never asks for an API key.", "meta": "Claude token counter: honest estimate range, context fit and input cost for current Claude models. Private, no signup, no API key needed.", "accept": "", "hint": ""},
/* Tools #134-#135 (19 Dec 2026, AI World batch 3). */
{added:'2026-12-19',"id": "ai-subscription-comparison", "slug": "ai-subscription-comparison", "keyword": "ai subscription comparison", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Compare AI subscriptions", "title": "AI Subscription Comparison", "desc": "AI subscription comparison — compare ChatGPT, Claude, Google AI, Perplexity and Grok plan prices against your monthly budget and use-days, with yearly cost and cost per use-day. Prices checked 19 Dec 2026, free and private.", "meta": "AI subscription comparison: ChatGPT, Claude, Google AI, Perplexity and Grok prices vs your budget. Prices checked 19 Dec 2026, free.", "accept": "", "hint": "", "updated": "2026-12-19", "checked": "2026-12-19", "checkSource": "OpenAI, Anthropic, Google, Perplexity, xAI", "reviewDays": 14},
{added:'2026-12-19',"id": "ai-image-generation-cost-calculator", "slug": "ai-image-generation-cost-calculator", "keyword": "ai image generation cost calculator", "cat": "ai-world", "partial": false, "noFile": true, "cta": "Calculate image cost", "title": "AI Image Generation Cost Calculator", "desc": "AI image generation cost calculator — price OpenAI, Google, FLUX, Grok and Stability image models by images kept, retries and input images, with monthly, yearly and per-1,000 costs. Prices checked 19 Dec 2026.", "meta": "AI image generation cost calculator: per-image, monthly and yearly cost by model, retries included. Checked 19 Dec 2026.", "accept": "", "hint": "", "updated": "2026-12-19", "checked": "2026-12-19", "checkSource": "OpenAI, Google, Black Forest Labs, xAI, Stability AI", "reviewDays": 14},
/* Tools #136-#137 (19 Dec 2026, Digital & AI World first tools). */
{added:'2026-12-19',"id": "bitcoin-wallet-address-validator", "slug": "bitcoin-wallet-address-validator", "keyword": "bitcoin wallet address validator", "cat": "digital-money-crypto", "partial": false, "noFile": true, "cta": "Validate Bitcoin address", "title": "Bitcoin Wallet Address Validator", "desc": "Bitcoin wallet address validator — check a public Bitcoin address format, checksum, type and network in your browser, including SegWit, Taproot and testnet. Private, no signup, never paste a seed phrase or private key.", "meta": "Bitcoin wallet address validator: check format, checksum, SegWit, Taproot and testnet addresses privately in your browser. Free, no signup.", "accept": "", "hint": "", "updated": "2026-12-19", "checked": "2026-12-19", "checkSource": "BIP-173, BIP-350", "reviewDays": 90},
{added:'2026-12-19',"id": "subnet-calculator", "slug": "subnet-calculator", "keyword": "subnet calculator", "cat": "internet-network", "partial": false, "noFile": true, "cta": "Calculate subnet", "title": "Subnet Calculator", "desc": "Subnet calculator — exact IPv4 and IPv6 subnet maths in your browser: network, broadcast, usable range, mask, wildcard, binary bit-map and equal splits. Free, private, no signup and no scanning.", "meta": "Subnet calculator for IPv4 and IPv6: network, broadcast, usable hosts, mask, binary map and splits. Free, private, exact in your browser.", "accept": "", "hint": "", "updated": "2026-12-19", "checked": "2026-12-19", "checkSource": "RFC 1918, RFC 3021", "reviewDays": 90},
/* Tool #138 (19 Dec 2026, Digital Authenticity & Forensics Rank 1). */
{added:'2026-12-19',"id": "check-if-pdf-was-edited", "slug": "check-if-pdf-was-edited", "keyword": "check if a pdf was edited", "cat": "digital-authenticity-forensics", "partial": false, "noFile": false, "cta": "Check PDF edit clues", "title": "Check If a PDF Was Edited", "desc": "Check if a PDF was edited — see the edit clues recorded inside the file: saved revisions, producer software, creation and modification dates, XMP history and signatures. Your file never leaves your device. Evidence and clues only, never a fake-or-real verdict.", "meta": "Check if a PDF was edited: see edit clues, saved revisions, software and dates inside the file. Free, no upload, evidence not a verdict.", "accept": ".pdf", "hint": "PDF files only", "updated": "2026-12-19", "checked": "2026-12-19", "checkSource": "ISO 32000", "reviewDays": 180},
/* Tools #139-#143 (19 Dec 2026, hardware+medical Batch 9 extra). */
{added:'2026-12-19',"id": "mean-arterial-pressure-calculator", "slug": "mean-arterial-pressure-calculator", "keyword": "mean arterial pressure calculator", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Calculate my MAP", "title": "Mean Arterial Pressure Calculator", "desc": "Mean arterial pressure calculator — work out MAP from your systolic and diastolic blood pressure, see the typical 70–100 mmHg range, and get a full private report. Free, no signup.", "meta": "Mean arterial pressure calculator: enter systolic and diastolic to get MAP, the typical range and a full report. Free and private.", "accept": "", "hint": "", "updated": "2026-12-19"},
{added:'2026-12-19',"id": "color-printer-test-page", "slug": "color-printer-test-page", "keyword": "color printer test page", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my color test summary", "title": "Color Printer Test Page", "desc": "Color printer test page — print a free CMYK and RGB colour test sheet with gradients and nozzle lines for any inkjet or laser printer, or download it as a PNG. No signup.", "meta": "Color printer test page: print CMYK, RGB and gradient colour patterns free for any printer, or download as PNG. No signup.", "accept": "", "hint": "", "updated": "2026-12-19"},
{added:'2026-12-19',"id": "pulse-pressure-calculator", "slug": "pulse-pressure-calculator", "keyword": "pulse pressure calculator", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Calculate my pulse pressure", "title": "Pulse Pressure Calculator", "desc": "Pulse pressure calculator — work out the gap between your systolic and diastolic blood pressure, see what a typical, narrow or wide pulse pressure means, with a full private report.", "meta": "Pulse pressure calculator: enter systolic and diastolic to get pulse pressure, what it means and a full report. Free and private.", "accept": "", "hint": "", "updated": "2026-12-19"},
{added:'2026-12-19',"id": "device-info-online", "slug": "device-info-online", "keyword": "device info online", "cat": "hardware-tests", "partial": false, "noFile": true, "cta": "Show my device summary", "title": "Device Info Online", "desc": "Device info online — see your screen size, resolution, browser, operating system, CPU cores, memory, touch points, language and time zone instantly. Private, nothing is sent anywhere.", "meta": "Device info online: screen, resolution, browser, OS, CPU cores, memory and touch points shown instantly and privately. Free.", "accept": "", "hint": "", "updated": "2026-12-19"},
{added:'2026-12-19',"id": "blood-pressure-chart-by-age-calculator", "slug": "blood-pressure-chart-by-age-calculator", "keyword": "blood pressure chart by age calculator", "cat": "medical-tests", "partial": false, "noFile": true, "cta": "Show my age chart", "title": "Blood Pressure Chart by Age Calculator", "desc": "Blood pressure chart by age calculator — see the adult blood pressure chart for your age group, place your reading on it, and get a full private report. Free, no signup.", "meta": "Blood pressure chart by age calculator: see the chart for your age group and place your reading on it. Free, private report.", "accept": "", "hint": "", "updated": "2026-12-19"},
/* Tools #144-#148 (19 Dec 2026, scheduled week-order 18-22). */
{added:'2026-12-19',"id": "avif-to-jpg", "slug": "avif-to-jpg", "keyword": "avif to jpg", "cat": "image-convert", "partial": false, "cta": "Convert AVIF to JPG", "title": "AVIF To JPG", "desc": "AVIF to JPG converter — convert AVIF images to JPG online free, several at once, for sharing, email and upload forms that reject AVIF. No signup; files stay on your device.", "meta": "AVIF to JPG converter: convert AVIF images to JPG online free for sharing and uploads. No signup, files stay on your device.", "accept": ".avif,image/avif", "hint": "AVIF images only", "updated": "2026-12-19", "multiple": true},
{added:'2026-12-19',"id": "image-to-pdf", "slug": "image-to-pdf", "keyword": "image to pdf", "cat": "pdf-convert", "partial": false, "cta": "Make my PDF", "title": "Image To PDF", "desc": "Image to PDF converter — turn JPG, PNG and other images into one PDF, one image per page, in the exact order you choose. Reorder with move buttons, pick A4, Letter or fit-to-image pages, paste screenshots, and download. Free, no signup, and your images never leave your device.", "meta": "Image to PDF converter: turn JPG and PNG images into one PDF in the order you choose. Free, no signup, files stay on your device.", "accept": ".jpg,.jpeg,.png,.webp,.gif,.bmp,.avif,image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif", "hint": "JPG, PNG, WebP, GIF, BMP or AVIF images — add several, or paste a screenshot", "updated": "2026-12-19", "multiple": true},
{added:'2026-12-19',"id": "png-to-jpg", "slug": "png-to-jpg", "keyword": "png to jpg", "cat": "image-convert", "partial": false, "cta": "Convert PNG to JPG", "title": "PNG To JPG", "desc": "PNG to JPG converter — turn PNG images into JPG files online free, several at once, with quality and transparency-background controls. No signup, files stay on your device.", "meta": "PNG to JPG converter: convert PNG images to smaller JPG files online free, batch supported. No signup, files stay on your device.", "accept": ".png,image/png", "hint": "PNG images only — several at once", "updated": "2026-12-19", "multiple": true},
{added:'2026-12-19',"id": "loan-payoff-calculator", "slug": "loan-payoff-calculator", "keyword": "loan payoff calculator", "cat": "loan-finance", "partial": false, "cta": "Calculate payoff", "title": "Loan Payoff Calculator", "desc": "Loan payoff calculator — see your payoff date, total interest, and how much interest and time you save by paying extra each month or adding a one-off lump sum. Free, no signup.", "meta": "Loan payoff calculator: see payoff date and interest saved by paying extra each month. Free, no signup, estimate only, free for everyone.", "accept": "", "hint": "", "updated": "2026-12-19", "noFile": true},
{added:'2026-12-19',"id": "pension-calculator-uk", "slug": "pension-calculator-uk", "keyword": "pension calculator uk", "cat": "saving-investing", "partial": false, "cta": "Estimate my pension", "title": "Pension Calculator UK", "desc": "Pension calculator UK — estimate your pension pot at retirement, the tax-free lump sum, drawdown income and State Pension, in nominal and today's money. Free, private, no signup.", "meta": "Pension calculator UK: estimate your pension pot and income from contributions, growth and retirement age. Free, no signup.", "accept": "", "hint": "", "updated": "2026-12-19", "noFile": true},
/* Tools #149-#153 (20 Dec 2026, hardware+medical Batch 11 extra). */
{added:'2026-12-20',"accept": "", "cat": "medical-tests", "cta": "Calculate my LDL", "desc": "LDL cholesterol calculator — work out LDL from total cholesterol, HDL and triglycerides with the Friedewald formula, see the band and get a full private report. Free, no signup.", "hint": "", "id": "ldl-cholesterol-calculator", "keyword": "ldl cholesterol calculator", "meta": "LDL cholesterol calculator: enter total cholesterol, HDL and triglycerides to get LDL, its band and a full report. Free and private.", "noFile": true, "partial": false, "slug": "ldl-cholesterol-calculator", "title": "LDL Cholesterol Calculator", "updated": "2026-12-20"},
{added:'2026-12-20',"accept": "", "cat": "hardware-tests", "cta": "Check my screen resolution", "desc": "Screen resolution checker — instantly see your screen resolution in CSS and physical pixels, aspect ratio, megapixels and common name like 1080p or 4K. Free and private.", "hint": "", "id": "screen-resolution-checker", "keyword": "screen resolution checker", "meta": "Screen resolution checker: see your resolution, physical pixels, aspect ratio and common name instantly. Free, private, in your browser.", "noFile": true, "partial": false, "slug": "screen-resolution-checker", "title": "Screen Resolution Checker", "updated": "2026-12-20"},
{added:'2026-12-20',"accept": "", "cat": "medical-tests", "cta": "Calculate my creatinine clearance", "desc": "Creatinine clearance calculator — estimate kidney filtration with the Cockcroft–Gault formula from age, sex, weight and creatinine, with a full private report. Free.", "hint": "", "id": "creatinine-clearance-calculator", "keyword": "creatinine clearance calculator", "meta": "Creatinine clearance calculator: Cockcroft–Gault estimate from age, sex, weight and creatinine, with units and a full report. Free and private.", "noFile": true, "partial": false, "slug": "creatinine-clearance-calculator", "title": "Creatinine Clearance Calculator", "updated": "2026-12-20"},
{added:'2026-12-20',"accept": "", "cat": "hardware-tests", "cta": "Show my refresh rate summary", "desc": "Refresh rate test online — measure your display refresh rate in Hz from real browser frame timing, with frame time, dropped frames and a smoothness check. Free.", "hint": "", "id": "refresh-rate-test-online", "keyword": "refresh rate test online", "meta": "Refresh rate test online: measure your screen Hz, frame time and dropped frames from real frame timing. Free, private, in your browser.", "noFile": true, "partial": false, "slug": "refresh-rate-test-online", "title": "Refresh Rate Test Online", "updated": "2026-12-20"},
{added:'2026-12-20',"accept": "", "cat": "medical-tests", "cta": "Check my vitamin D level", "desc": "Vitamin D level checker — enter your 25-OH vitamin D in ng/mL or nmol/L to see deficiency, insufficiency, sufficient or high bands with a full private report. Free.", "hint": "", "id": "vitamin-d-level-checker", "keyword": "vitamin d level checker", "meta": "Vitamin D level checker: enter 25-OH vitamin D in ng/mL or nmol/L for its band and a full report. Free, private, no signup.", "noFile": true, "partial": false, "slug": "vitamin-d-level-checker", "title": "Vitamin D Level Checker", "updated": "2026-12-20"},
/* Tools #154-#158 (21 Dec 2026, hardware+medical Batch 12 extra). */
{added:'2026-12-21',"accept": "", "cat": "hardware-tests", "cta": "Show my FPS summary", "desc": "FPS test online — measure your browser frames per second live, with average FPS, slowest 1%, frame time and long frames. Free, private, no signup.", "hint": "", "id": "fps-test-online", "keyword": "fps test online", "meta": "FPS test online: measure live browser FPS, average and 1% low, frame time and long frames in seconds. Free, private, no signup.", "noFile": true, "partial": false, "slug": "fps-test-online", "title": "FPS Test Online", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "medical-tests", "cta": "Check my vitamin B12 level", "desc": "Vitamin B12 normal range checker — enter your B12 in pg/mL or pmol/L to see deficient, borderline, normal or high bands with a full private report. Free.", "hint": "", "id": "vitamin-b12-normal-range-checker", "keyword": "vitamin b12 normal range checker", "meta": "Vitamin B12 normal range checker: enter B12 in pg/mL or pmol/L and see the band, both units and a full report. Free and private.", "noFile": true, "partial": false, "slug": "vitamin-b12-normal-range-checker", "title": "Vitamin B12 Normal Range Checker", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "hardware-tests", "cta": "Show my battery summary", "desc": "Battery test online laptop — see your laptop or phone battery level, charging state and time remaining where your browser allows it. Free and private.", "hint": "", "id": "battery-test-online-laptop", "keyword": "battery test online laptop", "meta": "Battery test online laptop: check battery percentage, charging status and estimated time remaining in your browser. Free and private.", "noFile": true, "partial": false, "slug": "battery-test-online-laptop", "title": "Battery Test Online Laptop", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "medical-tests", "cta": "Check my ferritin and iron", "desc": "Iron ferritin normal range checker — enter ferritin and optional serum iron to see low, normal or high bands for women and men, with a full private report. Free.", "hint": "", "id": "iron-ferritin-normal-range-checker", "keyword": "iron ferritin normal range checker", "meta": "Iron ferritin normal range checker: enter ferritin (and optional iron) for sex-specific bands and a full report. Free and private.", "noFile": true, "partial": false, "slug": "iron-ferritin-normal-range-checker", "title": "Iron Ferritin Normal Range Checker", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "hardware-tests", "cta": "Show my double click summary", "desc": "Double click test mouse — check your mouse double clicks register cleanly, with fastest interval, double-click count and browser-confirmed events. Free.", "hint": "", "id": "double-click-test-mouse", "keyword": "double click test mouse", "meta": "Double click test mouse: test double clicks, fastest interval and unwanted double firing in your browser. Free and private.", "noFile": true, "partial": false, "slug": "double-click-test-mouse", "title": "Double Click Test Mouse", "updated": "2026-12-21"},
/* Tools #159-#163 (21 Dec 2026, Batch 13 week-order 23-27). */
{added:'2026-12-21',"accept": "", "cat": "income-tax", "cta": "Calculate my rate", "desc": "Freelance rate calculator — turn the yearly pay you want, business costs, tax, billable hours and working weeks into an honest hourly and day rate. Free, private, no signup.", "hint": "", "id": "freelance-rate-calculator", "keyword": "freelance rate calculator", "meta": "Freelance rate calculator: work out the hourly and day rate you need from target pay, costs, tax and billable hours. Free and private.", "noFile": true, "partial": false, "slug": "freelance-rate-calculator", "title": "Freelance Rate Calculator", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "income-tax", "cta": "Calculate overtime pay", "desc": "Overtime pay calculator — regular pay, time-and-a-half or double-time overtime, total weekly pay and your effective hourly rate. Free, private, no signup.", "hint": "", "id": "overtime-pay-calculator", "keyword": "overtime pay calculator", "meta": "Overtime pay calculator: split regular and overtime hours, apply 1.5x or your own multiplier, and see total pay. Free and private.", "noFile": true, "partial": false, "slug": "overtime-pay-calculator", "title": "Overtime Pay Calculator", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "saving-investing", "cta": "Calculate inflation", "desc": "Inflation calculator — what money will cost in the future, what it will really be worth, and how long prices take to double at your inflation rate. Free, private, no signup.", "hint": "", "id": "inflation-calculator", "keyword": "inflation calculator", "meta": "Inflation calculator: future cost of money, real purchasing power and doubling time at any inflation rate and years. Free and private.", "noFile": true, "partial": false, "slug": "inflation-calculator", "title": "Inflation Calculator", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "time-date", "cta": "Count business days", "desc": "Business days calculator — count working days between two dates, with weekends, calendar days and your own holidays removed. Free, private, no signup.", "hint": "", "id": "business-days-calculator", "keyword": "business days calculator", "meta": "Business days calculator: working days between two dates, weekends and holidays removed, calendar days shown too. Free and private.", "noFile": true, "partial": false, "slug": "business-days-calculator", "title": "Business Days Calculator", "updated": "2026-12-21"},
{added:'2026-12-21',"accept": "", "cat": "health-fitness", "cta": "Calculate water intake", "desc": "Water intake calculator — a daily water estimate in litres, cups and bottles from your weight, activity and exercise, with honest health limits. Free, private, no signup.", "hint": "", "id": "water-intake-calculator", "keyword": "water intake calculator", "meta": "Water intake calculator: daily water in litres, cups and bottles from weight and activity, with honest limits. Free and private.", "noFile": true, "partial": false, "slug": "water-intake-calculator", "title": "Water Intake Calculator", "updated": "2026-12-21"},
/* Tools #164-#168 (22 Dec 2026, hardware+medical Batch 14 extra). */
{added:'2026-12-22',"accept": "", "cat": "medical-tests", "cta": "Check my uric acid level", "desc": "Uric acid normal range checker — enter uric acid in mg/dL, µmol/L or mmol/L to see the sex-specific band, both units and a full private report. Free.", "hint": "", "id": "uric-acid-normal-range-checker", "keyword": "uric acid normal range checker", "meta": "Uric acid normal range checker: enter uric acid in mg/dL or µmol/L and see the band, both units and a full report. Free and private.", "noFile": true, "partial": false, "slug": "uric-acid-normal-range-checker", "title": "Uric Acid Normal Range Checker", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "hardware-tests", "cta": "Show my scroll summary", "desc": "Scroll wheel test — scroll inside the test box to count wheel steps up and down, spot missed or jumping steps, and check direction. Free, private, no signup.", "hint": "", "id": "scroll-wheel-test", "keyword": "scroll wheel test", "meta": "Scroll wheel test: count wheel steps up and down, spot missed or jumping steps and check direction. Free, private, no signup.", "noFile": true, "partial": false, "slug": "scroll-wheel-test", "title": "Scroll Wheel Test", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "medical-tests", "cta": "Check my bilirubin level", "desc": "Bilirubin normal range checker — enter total and direct bilirubin in mg/dL or µmol/L to see the band, both units and a full private report. Free.", "hint": "", "id": "bilirubin-normal-range-checker", "keyword": "bilirubin normal range checker", "meta": "Bilirubin normal range checker: enter total and direct bilirubin in mg/dL or µmol/L and see the band and full report. Free and private.", "noFile": true, "partial": false, "slug": "bilirubin-normal-range-checker", "title": "Bilirubin Normal Range Checker", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "hardware-tests", "cta": "Show my rollover summary", "desc": "Key rollover test — hold several keys together to see how many your keyboard registers at once, which keys ghost, and your best simultaneous count. Free.", "hint": "", "id": "key-rollover-test", "keyword": "key rollover test", "meta": "Key rollover test: hold keys together and see how many register at once, with clear ghosting notes. Free, private, no signup.", "noFile": true, "partial": false, "slug": "key-rollover-test", "title": "Key Rollover Test", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "medical-tests", "cta": "Check my CRP level", "desc": "CRP normal range checker — enter C-reactive protein in mg/L or mg/dL to see the inflammation band, both units and a full private report. Free.", "hint": "", "id": "crp-normal-range-checker", "keyword": "crp normal range checker", "meta": "CRP normal range checker: enter CRP in mg/L or mg/dL and see the inflammation band, both units and a full report. Free and private.", "noFile": true, "partial": false, "slug": "crp-normal-range-checker", "title": "CRP Normal Range Checker", "updated": "2026-12-22"},
/* Tools #169-#173 (22 Dec 2026, Batch 15 scheduled). */
{added:'2026-12-22',"accept": "", "cat": "income-tax", "cta": "Calculate my 1099 tax", "desc": "1099 tax calculator — estimate US federal income tax plus self-employment tax on 1099 income, with quarterly payment and set-aside percentage. Free, private.", "hint": "", "id": "1099-tax-calculator", "keyword": "1099 tax calculator", "meta": "1099 tax calculator: federal income tax + self-employment tax, quarterly estimate and set-aside %. 2025 and 2026 figures. Free and private.", "noFile": true, "partial": false, "slug": "1099-tax-calculator", "title": "1099 Tax Calculator", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "health-fitness", "cta": "Calculate my calories", "desc": "Daily calorie calculator for weight loss — maintenance calories and a safe deficit target from age, sex, height, weight and activity, with weekly loss estimate. Free.", "hint": "", "id": "daily-calorie-calculator-for-weight-loss", "keyword": "daily calorie calculator for weight loss", "meta": "Daily calorie calculator for weight loss: maintenance and deficit calories, weekly loss estimate. Free, private, no signup.", "noFile": true, "partial": false, "slug": "daily-calorie-calculator-for-weight-loss", "title": "Daily Calorie Calculator for Weight Loss", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "health-fitness", "cta": "Estimate my weight loss", "desc": "GLP-1 weight loss calculator — what average trial results (semaglutide, tirzepatide) would mean for your starting weight, honestly labelled. Free, private.", "hint": "", "id": "glp-1-weight-loss-calculator", "keyword": "glp-1 weight loss calculator", "meta": "GLP-1 weight loss calculator: trial-average loss for semaglutide and tirzepatide applied to your weight. Estimate only, free.", "noFile": true, "partial": false, "slug": "glp-1-weight-loss-calculator", "title": "GLP-1 Weight Loss Calculator", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "health-fitness", "cta": "Calculate my protein", "desc": "Protein intake calculator — grams per day by weight and goal, with per-meal split and food examples. Free, private, no signup.", "hint": "", "id": "protein-intake-calculator", "keyword": "protein intake calculator", "meta": "Protein intake calculator: daily protein grams by weight and goal, per-meal split and food examples. Free, private, no signup needed.", "noFile": true, "partial": false, "slug": "protein-intake-calculator", "title": "Protein Intake Calculator", "updated": "2026-12-22"},
{added:'2026-12-22',"accept": "", "cat": "saving-investing", "cta": "Calculate my budget", "desc": "50/30/20 budget calculator — split take-home pay into needs, wants and savings, compare your actual spending and see per-paycheck amounts. Free, private.", "hint": "", "id": "50-30-20-budget-calculator", "keyword": "50 30 20 budget calculator", "meta": "50/30/20 budget calculator: needs, wants and savings targets from take-home pay, with actual-spending comparison. Free and private.", "noFile": true, "partial": false, "slug": "50-30-20-budget-calculator", "title": "50/30/20 Budget Calculator", "updated": "2026-12-22"},
/* Tools #174-#178 (23 Dec 2026, hardware+medical Batch 16 extra). */
{added:'2026-12-23',"accept": "", "cat": "hardware-tests", "cta": "Show my microphone summary", "desc": "Microphone test online free no download — record five seconds in your browser, play it back and check level and clarity. Nothing is uploaded.", "hint": "", "id": "microphone-test-online-free-no-download", "keyword": "microphone test online free no download", "meta": "Microphone test online free no download: record five seconds, play it back and check level, peak and clarity in your browser. Private and free.", "noFile": true, "partial": false, "slug": "microphone-test-online-free-no-download",hidden:true,noindex:true,mergedInto:'microphone-test-online', "title": "Microphone Test Online Free No Download", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": "", "cat": "medical-tests", "cta": "Check my PSA level", "desc": "PSA normal range by age — enter total PSA in ng/mL or µg/L with your age to see the commonly used age band and a full private report. Free.", "hint": "", "id": "psa-normal-range-by-age", "keyword": "psa normal range by age", "meta": "PSA normal range by age: enter total PSA in ng/mL or µg/L and your age to see the common age band, plain explanation and full report. Free.", "noFile": true, "partial": false, "slug": "psa-normal-range-by-age", "title": "PSA Normal Range by Age", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": "", "cat": "hardware-tests", "cta": "Show my webcam summary", "desc": "Webcam test online free no signup — start your camera, check the mirrored preview, take a snapshot and download it only if you choose. Private.", "hint": "", "id": "webcam-test-online-free-no-signup", "keyword": "webcam test online free no signup", "meta": "Webcam test online free no signup: preview your camera, check resolution and frame rate, take a snapshot and save it only if you choose. Free.", "noFile": true, "partial": false, "slug": "webcam-test-online-free-no-signup",hidden:true,noindex:true,mergedInto:'webcam-test-online', "title": "Webcam Test Online Free No Signup", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": "", "cat": "medical-tests", "cta": "Check my calcium level", "desc": "Calcium normal range checker — enter total calcium in mg/dL, mmol/L or mEq/L, add albumin for corrected calcium, and get a full private report.", "hint": "", "id": "calcium-normal-range-checker", "keyword": "calcium normal range checker", "meta": "Calcium normal range checker: enter total calcium in mg/dL, mmol/L or mEq/L, add albumin for corrected calcium, and see the band and report.", "noFile": true, "partial": false, "slug": "calcium-normal-range-checker", "title": "Calcium Normal Range Checker", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": "", "cat": "hardware-tests", "cta": "Show my stereo summary", "desc": "Speaker test stereo left right online — play left, right and centre tones, a stereo sweep and a blind mystery-side test with score. Free, private.", "hint": "", "id": "speaker-test-stereo-left-right-online", "keyword": "speaker test stereo left right online", "meta": "Speaker test stereo left right online: left, right and centre tones, a stereo sweep and a blind mystery-side test with your score. Free.", "noFile": true, "partial": false, "slug": "speaker-test-stereo-left-right-online",hidden:true,noindex:true,mergedInto:'speaker-test-online-left-right', "title": "Speaker Test Stereo Left Right Online", "updated": "2026-12-23"},
/* Tools #179-#183 (23 Dec 2026, Batch 17 scheduled ranks 6-10). */
{added:'2026-12-23',"accept": "", "cat": "saving-investing", "cta": "Calculate my savings plan", "desc": "Savings goal calculator — monthly and per-paycheck amounts to reach your goal by your date, with interest and milestones. Free, private.", "hint": "", "id": "savings-goal-calculator", "keyword": "savings goal calculator", "meta": "Savings goal calculator: how much to save monthly or per paycheck to reach your goal by your date, with interest. Free, no signup.", "noFile": true, "partial": false, "slug": "savings-goal-calculator", "title": "Savings Goal Calculator", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": "", "cat": "saving-investing", "cta": "Calculate my Roth IRA", "desc": "Roth IRA calculator — tax-free growth to retirement, 2026 IRS limits, catch-up at 50, Roth vs traditional vs taxable. US only, free.", "hint": "", "id": "roth-ira-calculator", "keyword": "roth ira calculator", "meta": "Roth IRA calculator: tax-free growth to retirement, 2026-2027 IRS limits, catch-up at 50 and Roth vs traditional. Free, private.", "noFile": true, "partial": false, "slug": "roth-ira-calculator", "title": "Roth IRA Calculator", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": "", "cat": "digital-authenticity-forensics", "cta": "Analyse these headers", "desc": "Email header analyzer: paste the full headers to see the sender path and whether SPF, DKIM and DMARC passed, in plain English. Free, no signup, nothing uploaded. Authentication evidence only — a pass does not prove a message is safe.", "hint": "", "id": "email-header-analyzer", "keyword": "email header analyzer", "meta": "Email header analyzer: paste full headers to check the sender path and SPF, DKIM and DMARC results in plain English. Free, no signup, nothing uploaded.", "noFile": true, "partial": false, "slug": "email-header-analyzer", "title": "Email Header Analyzer", "updated": "2026-12-27"},
{added:'2026-12-23',"accept": ".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif", "cat": "digital-authenticity-forensics", "cta": "Check AI metadata clues", "desc": "AI metadata checker — C2PA, IPTC/XMP labels, PNG prompt text and AI-tool clues, read on your device. Evidence only, never a percentage.", "hint": "JPG, PNG, WebP or GIF image", "id": "ai-metadata-checker", "keyword": "ai metadata checker", "meta": "AI metadata checker: check a file for C2PA, IPTC and AI generation metadata clues on your device. Free, no upload, no signup.", "noFile": false, "partial": false, "slug": "ai-metadata-checker", "title": "AI Metadata Checker", "updated": "2026-12-23"},
{added:'2026-12-23',"accept": ".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif", "cat": "digital-authenticity-forensics", "cta": "View photo EXIF data", "desc": "EXIF viewer online — camera, date, exposure, author and GPS metadata in your browser, GPS and author hidden by default. No upload.", "hint": "JPG, PNG, WebP or GIF image", "id": "exif-viewer-online", "keyword": "exif viewer", "meta": "EXIF viewer online and free: see photo GPS, camera, date and author metadata privately in your browser, nothing uploaded. No signup.", "noFile": false, "partial": false, "slug": "exif-viewer-online", "title": "EXIF Viewer", "updated": "2026-12-26"}
];
function registryBySlug(slug){for(var i=0;i<TOOL_REGISTRY.length;i++)if(TOOL_REGISTRY[i].slug===slug)return TOOL_REGISTRY[i];return null}
function registryById(id){for(var i=0;i<TOOL_REGISTRY.length;i++)if(TOOL_REGISTRY[i].id===id)return TOOL_REGISTRY[i];return null}

/* FAQs every tool shares, assembled by the engine. A module may add
   its own extra FAQs in its `faqs` field — those stay inside the module. */
function tfhSteps(t){var base=T('nSteps');if(CUR_LANG!=='en')return base;var first=null;if(t.cat==='medical-tests'||t.cat==='health-fitness')first=['1 \u00b7 Enter your result','Type your result in the boxes above and pick the unit shown on your report \u2014 nothing is uploaded, and the number you typed is never changed.'];else if(t.cat==='hardware-tests')first=/(webcam|camera|microphone)/.test(t.id)?['1 \u00b7 Allow access','Tap the start button and allow camera or microphone access when your browser asks \u2014 the stream stays on your device and is never sent anywhere.']:['1 \u00b7 Use your device','Use the controls above with your real keyboard, mouse or device \u2014 the test reads only what your browser can see, on this device.'];else if(t.cat==='text-tools'||t.cat==='ai-world'||t.cat==='digital-money-crypto'||t.cat==='internet-network'||t.cat==='digital-authenticity-forensics')first=['1 \u00b7 Paste or type your text','Paste or type into the box above \u2014 the text stays in your browser and is never uploaded.'];return first?[first,base[1],base[2]]:base;}
function baseFaqs(t){
  var faqKey=!t.noFile?'faqUpload':(t.cat==='medical-tests'||t.cat==='health-fitness')?'faqHealth':t.cat==='hardware-tests'?((/(webcam|camera|microphone)/.test(t.id))?'faqHardware':'faqInputs'):(t.cat==='text-tools'||t.cat==='ai-world'||t.cat==='digital-money-crypto'||t.cat==='internet-network'||t.cat==='digital-authenticity-forensics')?'faqText':'faqCalc';
  var base=[T('faqFree'),T(faqKey),T('faqMobile')]; if(t.id==='ldl-cholesterol-calculator')base[1]=['How do I convert LDL from mmol/L to mg/dL?','Multiply mmol/L by 38.67 \u2014 for example 3.90 mmol/L is about 151 mg/dL. This calculator accepts either unit, shows both, and never changes the number you typed; values stay in your browser. It estimates LDL with the Friedewald formula and does not diagnose \u2014 see a doctor about your own result.']; if(t.id==='email-header-analyzer')base[1]=['What is the Authentication-Results line in an email header?','It is the receiving mail server\u2019s own record of the SPF, DKIM and DMARC checks it ran when the message arrived. This tool reads that line plus the Received path so you can see who sent the message and whether it authenticated for the visible From domain \u2014 evidence to judge by, not proof a message is safe.'];
  if(t.id==='unlock-pdf')base.unshift(['Should I unlock someone else’s PDF?','No. Use this tool only on your own files — for example a statement or certificate issued to you that has copy/print restrictions. Never use it on a file that belongs to someone else.']);
  if(t.partial)base.unshift(T('faqPartial'));
  return base;
}

/* =====================================================================
   BLOCK 3 — TOOL MODULES. One object per tool, keyed by registry id.
   Each module owns: controls() (its option inputs, or ''), faqs
   (optional extras) and run(files, U) — its processing only.
   `U` is SharedUtils. To add a tool, copy any module as a template,
   change its internals, and add its registry entry. Never edit a
   module that isn't yours.
   ===================================================================== */
/* AI World shared data + helpers (17 Dec 2026). Prices checked
   17 Dec 2026, USD list per 1M tokens, standard tier. Observation
   list: weekly update required, stale after 14 days. Exact OpenAI
   tokenizer (gpt-tokenizer, MIT) lazy-loaded only on tool start,
   self-hosted; text never leaves the device. */
var TFH_AI_MODELS=[{"cached": null, "checked": "2026-12-17", "context": 922000, "in": 0.1, "name": "GPT-6 Luna", "out": 0.5, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.1, "checked": "2026-12-17", "context": 922000, "in": 2.0, "name": "GPT-6.2 Sol", "out": 10.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.4, "checked": "2026-12-17", "context": 922000, "in": 8.0, "name": "GPT-6.2 Astra", "out": 40.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.02, "checked": "2026-12-17", "context": 922000, "in": 0.2, "name": "GPT-5.6 Luna", "out": 1.2, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.2, "checked": "2026-12-17", "context": 922000, "in": 2.0, "name": "GPT-5.6 Terra", "out": 12.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.5, "checked": "2026-12-17", "context": 922000, "in": 5.0, "name": "GPT-5.6 Sol", "out": 30.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.5, "checked": "2026-12-17", "context": 1050000, "in": 5.0, "name": "GPT-5.5", "out": 30.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.25, "checked": "2026-12-17", "context": 1050000, "in": 2.5, "name": "GPT-5.4", "out": 15.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.075, "checked": "2026-12-17", "context": 272000, "in": 0.75, "name": "GPT-5.4 mini", "out": 4.5, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.175, "checked": "2026-12-17", "context": 272000, "in": 1.75, "name": "GPT-5.2", "out": 14.0, "provider": "OpenAI", "source": "openai.com/api/pricing"}, {"cached": 0.01, "checked": "2026-12-17", "context": null, "in": 0.1, "name": "Claude Haiku 5.5", "note": "prompts up to 100K tokens; above that $0.50/$2.50", "out": 0.5, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.1, "checked": "2026-12-17", "context": null, "in": 2.0, "name": "Claude Sonnet 5.5", "out": 10.0, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.2, "checked": "2026-12-17", "context": null, "in": 4.0, "name": "Claude Opus 5.5", "out": 20.0, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.2, "checked": "2026-12-17", "context": null, "in": 8.0, "name": "Claude Fable 5.2", "out": 40.0, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.2, "checked": "2026-12-17", "context": null, "in": 2.0, "name": "Claude Sonnet 5", "out": 10.0, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.5, "checked": "2026-12-17", "context": null, "in": 5.0, "name": "Claude Opus 5", "out": 25.0, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.1, "checked": "2026-12-17", "context": null, "in": 1.0, "name": "Claude Haiku 4.5", "out": 5.0, "provider": "Anthropic", "source": "claude.com/pricing"}, {"cached": 0.03, "checked": "2026-12-17", "context": null, "in": 0.3, "name": "Gemini 3.5 Flash-Lite", "out": 2.5, "provider": "Google", "source": "ai.google.dev/gemini-api/docs/pricing"}, {"cached": 0.075, "checked": "2026-12-17", "context": null, "in": 0.75, "name": "Gemini 3.8 Flash", "note": "doubles 1 Jan 2027 to $1.50/$7.50", "out": 3.75, "provider": "Google", "source": "ai.google.dev/gemini-api/docs/pricing"}, {"cached": 0.075, "checked": "2026-12-17", "context": null, "in": 1.5, "name": "Gemini 4 Hydrogen", "out": 7.5, "provider": "Google", "source": "ai.google.dev/gemini-api/docs/pricing"}, {"cached": 0.15, "checked": "2026-12-17", "context": null, "in": 3.0, "name": "Gemini 4 Neon", "out": 15.0, "provider": "Google", "source": "ai.google.dev/gemini-api/docs/pricing"}, {"cached": 0.2, "checked": "2026-12-17", "context": null, "in": 4.0, "name": "Gemini 4 Carbon", "out": 20.0, "provider": "Google", "source": "ai.google.dev/gemini-api/docs/pricing"}, {"cached": null, "checked": "2026-12-17", "context": null, "in": 2.0, "name": "Grok 4.7", "out": 6.0, "provider": "xAI", "source": "x.ai/api"}, {"cached": null, "checked": "2026-12-17", "context": null, "in": 0.3, "name": "DeepSeek V4.1 Flash", "note": "peak pricing", "out": 1.2, "provider": "DeepSeek", "source": "api-docs.deepseek.com"}];
var TFH_AI_CHECKED='2026-12-17';
function tfhAiBar(label,pct){var p=Math.max(0,Math.min(100,pct));return '<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>'+esc(label)+'</span><b>'+p.toFixed(2)+'%</b></div>'+'<div style="height:10px;border-radius:5px;background:var(--line)"><div style="height:10px;border-radius:5px;background:#c65a2e;width:'+Math.max(1,p)+'%"></div></div></div>'}
var _tfhTokPromise=null;
function tfhAiCountExact(text){
 if(window.TFH_COUNT_TOKENS)return Promise.resolve(window.TFH_COUNT_TOKENS(text));
 if(!_tfhTokPromise){_tfhTokPromise=new Promise(function(resolve,reject){
  /* Relative paths only (17 Dec 2026, QA TFH-BUG-009): the old
     root-absolute '/assets/...' fallback 404s under a subpath
     (GitHub Pages /khansaab/) and could load a different site's
     file on a shared domain. ../ covers tool pages, assets/
     covers the homepage/SPA. */
  var paths=['../assets/tokenizer-o200k.js','assets/tokenizer-o200k.js'];var idx=0;
  function tryNext(){if(idx>=paths.length){reject(new Error('tokenizer load failed'));return}
   var s=document.createElement('script');s.src=paths[idx++];
   /* 19 Dec 2026: never hang forever on a blocked/slow load — time
      out per path so callers fall back to their estimate + warning. */
   var timer=setTimeout(function(){s.onload=s.onerror=null;tryNext()},8000);
   s.onload=function(){clearTimeout(timer);window.TFH_COUNT_TOKENS?resolve():tryNext()};
   s.onerror=function(){clearTimeout(timer);tryNext()};
   document.head.appendChild(s)}
  tryNext()})}
 /* Reset on failure so the next tap retries the load instead of
    reusing the same rejected promise forever (QA TFH-BUG-009). */
 return _tfhTokPromise.then(function(){return window.TFH_COUNT_TOKENS(text)},
   function(err){_tfhTokPromise=null;throw err})}

/* Stage B (17 Dec 2026): per-tool modules in assets/tool/<slug>.js,
   loaded only when that tool page is opened — the homepage and every
   other tool stay light. The shell renders instantly; controls appear
   when the module arrives. Failure shows a bold warning + toast +
   Try again, never a dead page; files added while loading are kept. */
var TOOL_MODULES={};
var TFH_TOOL_DEPS={"tdee-calculator":[["bmr-calculator","bmr-calculator"]]};
var TFH_TOOL_PROMISES={};
var TFH_TOOL_REQ=0;
function ensureToolFile(id,slug){
  if(TOOL_MODULES[id])return Promise.resolve(true);
  if(TFH_TOOL_PROMISES[id])return TFH_TOOL_PROMISES[id];
  TFH_TOOL_PROMISES[id]=new Promise(function(resolve){
    var settled=false;
    function done(ok){if(settled)return;settled=true;if(!ok)delete TFH_TOOL_PROMISES[id];resolve(ok);}
    var sc=document.createElement('script');
    sc.src=tfhAssetBase()+'tool/'+slug+'.js';
    sc.async=true;
    sc.onload=function(){done(window.__TFH_TOOL_FILE===slug&&!!TOOL_MODULES[id]);};
    sc.onerror=function(){done(false);};
    setTimeout(function(){done(false);},15000);
    (document.head||document.documentElement).appendChild(sc);
  });
  return TFH_TOOL_PROMISES[id];
}
function ensureToolModule(t){
  var deps=TFH_TOOL_DEPS[t.id]||[];
  var chain=Promise.resolve(true);
  deps.forEach(function(d){chain=chain.then(function(ok){return ok?ensureToolFile(d[0],d[1]):false;});});
  return chain.then(function(ok){return ok?ensureToolFile(t.id,t.slug):false;});
}

/* =====================================================================
   SEO_CONTENT — on-page SEO overlay (added by SEO Agent, 28 Nov 2026).
   Supplies the how-to text, extra FAQs and topical related tools that
   the ORIGINAL 11 tool modules never had, WITHOUT editing any module:
   openTool() uses a module's own howto/faqs/related when present and
   falls back to this overlay only where the module has none. All text
   here is original, written for this site; nothing is copied from
   iLovePDF, Smallpdf or any other tool site. To add SEO content for a
   future tool, add one entry here keyed by its registry id.
   ===================================================================== */
var SEO_CONTENT={
'compress-pdf':{
  howto:'<p><strong>Why email rejects big PDFs:</strong> most email providers cap attachments at 20–25 MB, and many job portals cap uploads far lower — 100 KB is a common limit on application forms. A CV exported from Word or Canva often lands at 1–5 MB, so it bounces. This tool re-saves your PDF in its most compact form to squeeze under the limit.</p><p><strong>What to check:</strong> after downloading, open the file and check every page still reads clearly — text stays sharp because it is stored as text, not as a picture. If your PDF is mostly scanned pages, use our <a href="../extract-specific-pages-from-pdf-online-free/">Extract Specific Pages</a> tool to drop pages you do not need.</p>',
  faqs:[['How do I compress a PDF to 100KB without losing quality?','Typed text stays sharp because it is stored as text, not a picture. Photos and scanned pages can lose sharpness when a PDF is made smaller, so check the downloaded file at full size before you send it. If it is still over 100KB, split it with the Extract Pages tool or rebuild it from the original document.'],['How do I compress a PDF below 100KB for email?','Upload the PDF and press Process. The tool re-saves it in its most compact form and shows the real before-and-after size. If the result is still over 100KB, your file is probably scanned — split it with the Extract Pages tool or rebuild it from the original document.'],['Will compressing a PDF to 100KB blur the text?','No. Typed text in a PDF is stored as text, so re-saving does not blur it. Only embedded photos and scanned pages can lose sharpness, so always check the downloaded file before you send it.']],
  related:['reduce-pdf-500kb','compress-pdf-200kb','extract-pages']
},
'merge-pdf':{
  howto:'<p><strong>When to merge PDFs:</strong> job portals often accept only one file, so a CV, cover letter and certificates have to go in as a single PDF. Add the files in the order you want them to appear — the first file you add becomes the first pages of the merged document.</p><p><strong>Keeping the order right:</strong> add your CV first, then the cover letter, then certificates. If a file lands in the wrong place, remove it from the list and re-add it in the right order before you press Process.</p>',
  faqs:[['How do I merge 2 PDF files into one for free?','Add both PDFs here in the order you want them, then press Process. The tool joins them into a single file in your browser — no signup, no watermark, and your files never leave your device.'],['Can I merge more than 2 PDF files?','Yes. Add as many PDFs as you need — the tool merges them all in the order you added them. For very large sets, merging in smaller batches keeps the result manageable.']],
  related:['extract-pages','rotate-pdf','reduce-pdf-500kb']
},
'jpg-to-pdf':{
  howto:'<p><strong>For printing:</strong> each photo is fitted and centred on its own A4 page, so the printed result looks like a proper document rather than a photo squeezed onto paper. That is what “JPG to PDF in A4 size” means — the page is A4, and your image sits neatly inside it.</p><p><strong>For applications:</strong> many portals ask for documents as a single PDF. Photograph or scan each page, add the images in order, and download one A4 PDF to upload.</p>',
  faqs:[['How do I convert a JPG to PDF in A4 size?','Upload the JPG or PNG image and press Process. The tool places each image on its own A4 page, centred and fitted, and gives you a print-ready PDF to download.'],['Can I put several photos into one A4 PDF?','Yes — add all the images at once and each one gets its own A4 page, in the order you added them. That is the quick way to turn a set of photographed pages into one document.']],
  related:['pdf-to-jpg','compress-image','passport-photo']
},
'pdf-to-word':{
  howto:'<p><strong>What this tool does today:</strong> if your PDF contains real text — exported from Word, Google Docs or a website — the tool reads that text and builds an editable Word document from it. You can then fix typos, reformat and reuse the content.</p><p><strong>The scanned limit:</strong> a scanned PDF is a photograph of a page, not text, so there is nothing to extract until OCR reads it. This tool checks your file first and tells you honestly if it is scanned, instead of handing you an empty document.</p>',
  faqs:[['How do I convert a scanned PDF to Word?','Upload the PDF here. If it contains real text, the tool extracts it into an editable Word file. If it is a true scan, the tool says so — reading scans needs OCR, a server step not built yet. The free workaround is Google Drive: open the scan with Google Docs and its OCR extracts the text.'],['Will the Word file keep my original formatting?','No — this version extracts the text content, not the layout, fonts or tables. It is the fastest way to reuse the words; for a pixel-perfect copy, keep the original PDF.']],
  related:['extract-text-scanned-pdf','handwritten-pdf-to-word','pdf-table-to-excel']
},
'extract-pages':{
  howto:'<p><strong>Picking pages:</strong> type the pages you want as single numbers or ranges — for example “1, 3, 5-7” keeps pages 1, 3, 5, 6 and 7. Page numbers start at 1, and the tool tells you how many pages your PDF has if you ask for one that does not exist.</p><p><strong>Why split a PDF:</strong> a 40-page report becomes a 3-page extract for an application, a bank statement shrinks to just the month you need, and a big file gets small enough to email.</p>',
  faqs:[['How do I extract pages 1, 3 and 5-7 from a PDF?','Upload the PDF, type “1, 3, 5-7” in the pages box, and press Process. The tool builds a new PDF with only those pages, in that order.'],['Does extracting pages change my original PDF?','No. Your original file is never changed — the tool always creates a new, smaller PDF for you to download.']],
  related:['merge-pdf','rotate-pdf','compress-pdf']
},
'compress-image':{
  howto:'<p><strong>Why portals reject photos:</strong> a phone photo is often 2–5 MB, but job forms commonly cap uploads at 100 KB. This tool shrinks the photo step by step — lowering quality, then size — until it fits under your target, and reports the real result.</p><p><strong>Getting the best result:</strong> crop the photo to just the person or document first, and use a plain background. A tighter crop needs less shrinking, so the finished photo stays sharper at 100 KB.</p>',
  faqs:[['How do I compress an image to 100KB for a job application?','Upload the JPG or PNG, keep the target at 100 KB, and press Process. The tool shrinks the photo until it fits and shows the real before-and-after size.'],['Will my photo still look clear at 100KB?','Usually yes for a headshot or document photo — the tool lowers quality gradually and stops as soon as the file fits. Check the downloaded photo before you submit it; if it looks rough, start from a tighter crop.']],
  related:['passport-photo','heic-to-jpg','webp-to-jpg']
},
'passport-photo':{
  howto:'<p><strong>What you get:</strong> one passport photo at exactly 35 × 45 mm (413 × 531 px at 300 DPI) and a printable A4 sheet with 8 copies, so you can print a sheet at a shop and cut out the photos you need.</p><p><strong>For the best result:</strong> use a clear, front-facing photo with your head centred and some space above it. The tool centre-crops to the 35:45 ratio, so a photo taken too close will cut off the top of your head.</p>',
  faqs:[['What size is a passport photo in mm?','35 × 45 mm — that is 413 × 531 pixels at 300 DPI. This tool crops your photo to exactly that size, so it matches the size most passport and visa forms ask for.'],['How do I print passport photos at home?','Download the A4 sheet this tool makes — it holds 8 copies at 35 × 45 mm — and print it at 100% scale (not “fit to page”) on photo paper. Measure one photo after printing to confirm it is 35 × 45 mm.']],
  related:['compress-image','heic-to-jpg','jpg-to-pdf']
},
'pdf-to-excel':{
  howto:'<p><strong>What this tool does today:</strong> it reads the real text lines in your bank statement PDF and builds a CSV spreadsheet that opens directly in Excel or Google Sheets. Your statement never leaves your device — the whole job runs in your browser.</p><p><strong>Its limit:</strong> date, description and amount columns are not auto-detected in your browser, so check the columns after opening the file. Start from a digital statement downloaded from your bank, not a scan, for the cleanest result.</p>',
  faqs:[['How do I convert a bank statement PDF to Excel?','Upload the statement PDF here. The tool extracts the text lines into a CSV file — open it in Excel with File → Open, then check the columns and use Text to Columns if a row needs splitting.'],['Is it safe to upload my bank statement here?','Yes — it is never uploaded anywhere. The file is read in your browser only, and nothing of yours is stored. Do not email your statement to anyone, including us.']],
  related:['pdf-table-to-excel','extract-pages','pdf-to-word']
},
'unlock-pdf':{
  howto:'<p><strong>When this works:</strong> some PDFs open normally but block copying or printing — those are owner restrictions, and this tool re-saves a clean copy with them cleared. It only ever works on your own files, such as a statement or certificate issued to you.</p><p><strong>When it cannot work:</strong> a PDF that asks for a password just to open cannot be unlocked without that password — no legitimate tool can do that. Ask the issuer (your bank, employer or board) for the password instead.</p>',
  faqs:[['How do I unlock a PDF without a password?','If the PDF opens without a password but blocks copying or printing, upload it here and the tool re-saves a clean copy. If it asks for a password to open, you need that password — no tool can legitimately remove it.'],['Is it legal to unlock a PDF?','Only on your own files — documents issued to you, such as your own statement or certificate. Never unlock a file that belongs to someone else.']],
  related:['protect-pdf','compress-pdf','rotate-pdf']
},
'rotate-pdf':{
  howto:'<p><strong>Fixing sideways pages:</strong> scanned documents often come out rotated — a page photographed sideways, or a form scanned upside down. Pick 90°, 180° or 270° and the tool rotates every page by that amount, then saves the corrected file permanently.</p><p><strong>Checking the result:</strong> open the downloaded PDF before you send it, and flip through every page. If only one page is wrong, extract that page with the Extract Pages tool, rotate it, and merge it back in the right place.</p>',
  faqs:[['How do I rotate a PDF and save it?','Upload the PDF, choose 90°, 180° or 270°, and press Process. The tool rotates every page and gives you a corrected PDF to download — the rotation is saved in the file, not just in your viewer.'],['Can I rotate only one page of a PDF?','Not in one step — this tool rotates all pages by the same amount. For a single sideways page, extract it with the Extract Pages tool, rotate it here, then merge it back with the Merge tool.']],
  related:['extract-pages','merge-pdf','add-page-numbers']
},
'reduce-pdf-500kb':{
  howto:'<p><strong>Why 500 KB:</strong> job, visa and university portals commonly cap uploads at 500 KB, and a CV exported from Word or Canva is often several megabytes. This tool re-saves your PDF in its most compact form and reports the real before-and-after size.</p><p><strong>If it is still over 500 KB:</strong> the file is almost certainly scanned or image-heavy. Drop unneeded pages with the Extract Pages tool, or rebuild the document from the original Word file and export it again.</p>',
  related:['compress-pdf','compress-pdf-200kb','extract-pages']
},
'student-loan-payoff':{
  howto:'<p><strong>How to use it:</strong> enter your balance, APR and the fixed amount you pay each month — plus any extra — and press Calculate payoff. This student loan repayment calculator works month by month: interest is charged on the balance (balance × APR ÷ 12), then your payment comes off, until nothing is left. The month count added to today gives your student loan payoff date. Or switch to “Debt-free by a date”, pick a target month, and the tool solves the monthly payment you need instead.</p><p><strong>Worked example:</strong> a $30,000 balance at 5.5% APR paid at $350 a month clears in 110 months with $8,192.12 of interest. (The closed-form formula n = −ln(1 − P·r ÷ payment) ÷ ln(1 + r) gives 109.12 months; this calculator counts the final part-month as a full month — the last payment is smaller — so it reports 110.) Raising the payment to $450 a month clears the same loan in 80 months with $5,883.50 of interest — 30 months sooner and $2,308.62 saved. That is the maths behind pay off student loans faster: every extra dollar comes off the balance, so later months are charged interest on less.</p>',
  faqs:[['How is the payoff date calculated?','Month by month. Each month the calculator charges interest on the balance (balance × APR ÷ 12), takes your payment off what you owe, and counts the months until nothing is left; that count is added to today’s date to give the payoff date. Because the payment is capped at what you actually owe, the final payment is usually smaller than the rest.'],['What happens if my payment is less than the monthly interest?','The balance grows instead of shrinking, so the loan is never paid off. On a $30,000 balance at 5.5% APR the first month’s interest is $137.50, so any payment at or below $137.50 a month never clears the debt — it grows. This tool warns you in that case instead of showing a payoff date.'],['How much does an extra $50 a month save?','On a $30,000 loan at 5.5% APR paid at $350 a month, adding $50 (paying $400 a month) clears the loan in 93 months instead of 110 and saves $1,347.40 in interest. Every extra dollar comes straight off the balance after interest, so the next month is charged on less and the saving compounds.'],['Does this work for federal and private student loans?','Yes — it works for any loan with a fixed rate and a fixed monthly payment, including federal Direct and PLUS loans and private student loans. Income-driven federal plans set the payment from your income rather than the balance, so they behave differently; use your current standard payment as an estimate.'],['What if my interest rate changes or I am on an income-driven plan?','The calculator assumes a fixed APR, so if your rate changes, re-run it with the new rate. On an income-driven plan the payment can be below the monthly interest — negative amortisation — in which case the tool warns you that the balance grows; loan forgiveness after 20–25 years on those plans is not modelled here.']],
  related:['credit-card-payoff','loan-emi','paycheck-calculator']
},
'debt-payoff-snowball':{
  howto:'<p><strong>How to use it:</strong> list each debt — name, balance, APR and minimum payment — add any extra you can pay each month, and press Compare methods. This snowball vs avalanche calculator then simulates both methods month by month from the same debts: every open debt gets its minimum, and the rest of your monthly budget (the extra plus any minimums freed by debts already cleared) is rolled onto one target debt — the smallest balance for the debt snowball calculator method, the highest APR for the debt avalanche calculator method. Your total monthly payment never changes; it just concentrates as debts clear.</p><p><strong>Worked example:</strong> Card A $1,000 at 12% APR (minimum $30), Card B $4,000 at 24% (minimum $90) and a loan of $8,000 at 7% (minimum $150), with $200 a month extra — $470 a month in total. Snowball clears Card A in month 5, Card B in month 19 and the loan in month 32: debt-free in 32 months with $2,038.71 of interest. Avalanche clears Card B in month 17, Card A in month 19 and the loan in month 32: also 32 months, but $1,885.51 of interest — $153.20 less.</p>',
  faqs:[['Which is better — snowball or avalanche?','Avalanche always costs less interest, because the extra money attacks the highest APR first. Snowball wins on motivation: clearing the smallest debt quickly gives an early win that helps many people stick with the plan. In the worked example above the difference is only $153.20, so the best method is honestly the one you will stick with.'],['How does the rollover work when a debt is paid off?','You keep paying the same total every month. Each remaining debt keeps its minimum payment, and the leftover — your extra budget plus the minimums freed by debts you have already cleared — rolls onto the next target debt. Because the total never drops, each cleared debt makes the next one fall faster.'],['What if I can only afford the minimum payments?','Then there is no extra to roll over, and both methods take the same time — you still get your debt-free date and total interest for each method. Even a small extra changes the picture: $25 a month extra shortens the payoff and cuts the interest, so add whatever you can.'],['Can I add a new debt after starting?','Yes — add it as a new row and re-run the calculator. A new debt with a high APR usually belongs at the front of the avalanche order, while the snowball order still goes by balance. Re-running with the new debt gives you an updated debt-free date for both methods.'],['Does this include my mortgage?','No. Mortgages are large, secured loans on a fixed schedule, and paying them off early works differently. This calculator is for debts you can attack in any order: credit cards, personal loans, store cards and overdrafts.']],
  related:['credit-card-payoff','student-loan-payoff','loan-emi']
},
'car-loan':{
  howto:'<p><strong>How to use it:</strong> enter the car’s price and everything that changes what you actually borrow — down payment, trade-in, tax, fees, rebate — then the APR and term, and press Calculate car payment. This auto loan calculator first builds the amount financed step by step: price − down payment − trade-in + amount still owed on the trade-in + sales tax + fees − rebate. Sales tax is charged on the price minus the trade-in, which is how most US states tax it (some tax the full price). It then applies the amortisation formula — payment = P × r ÷ (1 − (1 + r)^−n), with r = APR ÷ 12 — the same maths behind every monthly car payment calculator and car finance calculator.</p><p><strong>Worked example:</strong> a $30,000 car with $3,000 (10%) down and no trade-in, tax or fees finances $27,000. At 7.2% APR over 60 months the payment is $537.18 a month and the total interest is $5,231.03. Stretching the same loan to 84 months drops the payment to $410.15 but raises the interest to $7,452.36 — the comparison table shows that trade-off for every term.</p>',
  faqs:[['How is a car payment calculated?','First the amount financed: price − down payment − trade-in value + anything still owed on the trade-in + sales tax (charged on the price minus the trade-in in most US states) + fees − rebate. Then the amortisation formula: payment = P × r ÷ (1 − (1 + r)^−n), where r is APR ÷ 12 and n is the number of months. On $27,000 financed at 7.2% APR over 60 months, that gives $537.18 a month.'],['What is a good APR for a car loan?','It depends on your credit score and the lender. In the US, buyers with excellent credit commonly see around 5–7% on a new car, while lower scores can mean 10% or much more. APR matters more than the monthly payment: a low payment stretched over a long term hides a lot of extra interest, which is why this page shows the total interest for every term.'],['How much car can I afford?','A common guide is the 15% rule: keep the payment under about 15% of your monthly take-home pay. Enter your take-home pay above and the tool checks your payment against it. A down payment of around 20% and a term of 48 months or less also help the loan finish before the car wears out.'],['Should I make a bigger down payment or keep the cash?','A bigger down payment lowers the amount financed, the monthly payment and the total interest, so on the loan maths alone it wins. But keep an emergency fund: if the car breaks down, a car loan at 7% is cheaper than putting the repair on a credit card at 22%.'],['Does my trade-in lower my monthly payment?','Yes. The trade-in value comes straight off the amount financed, and in many US states it also lowers the sales tax, because tax is charged on the price minus the trade-in. But if you still owe more on the trade-in than it is worth, that negative equity is added to the new loan and raises the payment — the step-by-step breakdown above shows both cases.']],
  related:['loan-emi','credit-card-payoff','paycheck-calculator']
}
};

/* =====================================================================
   BLOCK 1 (engine side) — the shared shell's renderer + router.
   Renders the homepage, tool pages, related tools and the builders'
   registry table purely from TOOL_REGISTRY + TOOL_MODULES.
   Never add tool-specific code here — it belongs in the module.
   ===================================================================== */
var cur=null;
var PARTIAL_LABEL={'pdf-to-word':'limitTextPdf','extract-text-scanned-pdf':'limitTextPdf','pdf-to-excel':'limitCheckColumns','pdf-table-to-excel':'limitCheckColumns','unlock-pdf':'limitRestrictions','heic-to-jpg':'limitBrowserVaries','heic-to-png-converter':'limitBrowserVaries',};
function partialLabel(t){return T(PARTIAL_LABEL[t.id]||'badgePartial')}
/* CTR-01 (25 Dec 2026): hidden tools (handwritten, until real handwriting OCR) stay reachable by direct URL with an honest note, but never appear in homepage grid, search, filters, hubs, related or favourites/recent. */
function visibleTools(){return TOOL_REGISTRY.filter(function(t){return !t.hidden})}
/* NEW badge rule (Zain, 20 Dec 2026): only for 10 days from the tool's
   added date — the added day plus the next 9 calendar days, computed
   from the visitor's local date so it expires by itself. No added
   date (tools #1-21, exact day not recorded) = never NEW. */
function isNewTool(t){
  if(!t||!t.added)return false;
  var p=String(t.added).split('-'); if(p.length!==3)return false;
  var a=Date.UTC(+p[0],+p[1]-1,+p[2]); if(isNaN(a))return false;
  var n=new Date(), today=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate());
  var age=Math.round((today-a)/86400000);
  return age>=0&&age<10;
}
function badgeHTML(t){
  if(t.partial)return '<span class="badge partial">'+esc(partialLabel(t))+'</span>';
  if(isNewTool(t))return '<span class="badge new">'+esc(T('badgeNew'))+'</span>';
  return '<span class="badge">'+esc(T('badgeOk'))+'</span>';
}
/* Unique icon per tool (9 Dec 2026): one distinct inline SVG per tool id,
   same 24px line style as the category icons. cardHTML prefers TOOL_ICON[t.id]
   and only falls back to the category icon for a tool with no entry here. */
var TOOL_ICON={'protect-pdf':'<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M8 3.5h9l6 6v19h-15z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M17 3.5v6h6\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M16 9.5l6.5 2.3v4.7c0 4.3-2.8 7.3-6.5 9-3.7-1.7-6.5-4.7-6.5-9v-4.7z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><rect x=\"13\" y=\"16.5\" width=\"6\" height=\"5\" rx=\"1.2\" fill=\"#e4572e\"/><path d=\"M14.2 16.5v-1.8a1.8 1.8 0 0 1 3.6 0v1.8\" stroke=\"#e4572e\" stroke-width=\"2.1\"/><circle cx=\"16\" cy=\"19\" r=\"1.1\" fill=\"#ffffff\"/></svg>','handwritten-pdf-to-word':'<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6 3.5h10l5.5 5.5V26H6z\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M16 3.5V9h5.5\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M9 14c1.5-2.4 3 1.2 4.5-1.2S16.5 15 18 12.8M9 19c1.5-2.4 3 1.2 4.5-1.2s3 2.2 4.5 0\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M20.5 25.5 27 15.5l3 2-6.5 10-4 1z\" fill=\"#e4572e\"/><circle cx=\"9.5\" cy=\"26.5\" r=\"4.8\" fill=\"#7a5aa6\" stroke=\"#5d4485\" stroke-width=\"2\"/><text x=\"9.5\" y=\"29.8\" font-size=\"7.5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">W</text></svg>',
'compress-pdf':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 5C9 3.9 9.9 3 11 3h9l6 6v16c0 1.1-.9 2-2 2H11c-1.1 0-2-.9-2-2z" fill="#14b8a626" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 3v6h6" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M17.5 11.5v5M17.5 16.5 14.5 13.8M17.5 16.5l3-2.7" stroke="#0f766e" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="12.5" y="19.5" width="10" height="4" rx="1.5" fill="#2f857c"/><path d="M5 12l2.5 2.5L5 17" stroke="#2f857c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'merge-pdf':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M4 6c0-1.1.9-2 2-2h4l4 4v8H6c-1.1 0-2-.9-2-2z" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.1" stroke-linejoin="round"/><path d="M10 4v4h4M6.5 11.5h5" stroke="#7a5aa6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 6c0-1.1.9-2 2-2h4l4 4v8h-8c-1.1 0-2-.9-2-2z" fill="#14b8a626" stroke="#0f766e" stroke-width="2.1" stroke-linejoin="round"/><path d="M24 4v4h4M20.5 11.5h5" stroke="#0f766e" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 16v3c0 1.7 1.3 3 3 3h1M23 16v3c0 1.7-1.3 3-3 3h-1M16 22v4M13.2 23.4L16 26.2l2.8-2.8" stroke="#e4572e" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'jpg-to-pdf':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 5C9 3.9 9.9 3 11 3h9l6 6v16c0 1.1-.9 2-2 2H11c-1.1 0-2-.9-2-2z" fill="#e4572e26" stroke="#bc3f21" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 3v6h6" stroke="#bc3f21" stroke-width="2.2" stroke-linejoin="round"/><circle cx="14" cy="12" r="2.2" fill="#d97706"/><path d="M10 21l4.5-4.5 3 3 2.5-2.2 3.5 3.2v1.5H10z" fill="#2f857c"/><rect x="12" y="23.5" width="11" height="3.6" rx="1.4" fill="#e4572e"/></svg>',
'pdf-to-word':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6 3.5h8l5.5 5.5v19.5H6z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M14 3.5V9h5.5M9.5 14h6M9.5 18h6M9.5 22h3.5\" stroke=\"#c22e4a\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 12.5h5.5M23.2 10l2.6 2.5-2.6 2.5\" stroke=\"#e4572e\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"22.5\" cy=\"22.5\" r=\"7\" fill=\"#7a5aa6\" stroke=\"#5d4485\" stroke-width=\"2\"/><text x=\"22.5\" y=\"26\" font-size=\"9.5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">W</text></svg>",
'extract-pages':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 8.5 13 5l3.5 13.5L8.5 22z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M14.5 4h8l5 5v15h-13z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M22.5 4v5h5M18 13h5.5M18 17h5.5\" stroke=\"#0f766e\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M13 27.5h11M20.5 24.2l3.8 3.3-3.8 3.3\" stroke=\"#e4572e\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
'compress-image':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="6" width="24" height="20" rx="3.5" fill="#14b8a626" stroke="#0f766e" stroke-width="2.2"/><circle cx="11" cy="12.5" r="2.4" fill="#d97706"/><path d="M5 23l6-5 4.5 3.6 3.5-2.8 7 5.2v2H5z" fill="#2f857c" opacity="0.75"/><path d="M25 6l-4.5 4.5M20.5 6.8v3.7h3.7M7 26l4.5-4.5M11.5 25.2v-3.7H7.8" stroke="#e4572e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'passport-photo':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="8" y="3" width="16" height="26" rx="2.5" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.2"/><circle cx="16" cy="12.5" r="4.2" fill="#f2b28c" stroke="#c22e4a" stroke-width="2"/><path d="M9.5 26.5c.8-4.2 3.2-6.3 6.5-6.3s5.7 2.1 6.5 6.3z" fill="#e4572e"/><path d="M4.5 8V4.5H8M24 4.5h3.5V8M27.5 24v3.5H24M8 27.5H4.5V24" stroke="#2f857c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'pdf-to-excel':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6 3.5h8l5.5 5.5v19.5H6z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M14 3.5V9h5.5M9.5 14h6M9.5 18h6M9.5 22h3.5\" stroke=\"#c22e4a\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 12.5h5.5M23.2 10l2.6 2.5-2.6 2.5\" stroke=\"#e4572e\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"16.5\" y=\"16.5\" width=\"12\" height=\"12\" rx=\"2.2\" fill=\"#276749\" stroke=\"#1d4d36\" stroke-width=\"2\"/><text x=\"22.5\" y=\"26.5\" font-size=\"10.5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">X</text></svg>",
'unlock-pdf':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6 3.5h8l5.5 5.5v19.5H6z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M14 3.5V9h5.5M9.5 14h5M9.5 18h3.5\" stroke=\"#0f766e\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M19 19.5v-3.4a4.6 4.6 0 0 1 9-1.2\" stroke=\"#d97706\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><rect x=\"15.5\" y=\"19.5\" width=\"12\" height=\"9.5\" rx=\"2.2\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><circle cx=\"21.5\" cy=\"23.6\" r=\"1.9\" fill=\"#e4572e\"/><path d=\"M21.5 24.8v2\" stroke=\"#e4572e\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>",
'rotate-pdf':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M11 8h7l4.5 4.5V25h-11.5z" fill="#14b8a626" stroke="#0f766e" stroke-width="2.3" stroke-linejoin="round"/><path d="M18 8v4.5h4.5" stroke="#0f766e" stroke-width="2.3" stroke-linejoin="round"/><path d="M6.5 20a10.5 10.5 0 0 1 2-11M8.5 4.5v5h-5" stroke="#e4572e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M25.5 12a10.5 10.5 0 0 1-2 11M23.5 27.5v-5h5" stroke="#d97706" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'reduce-pdf-500kb':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M10 5C10 3.9 10.9 3 12 3h8l6 6v16c0 1.1-.9 2-2 2H12c-1.1 0-2-.9-2-2z" fill="#14b8a626" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 3v6h6" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 11l3.5 3.5L4 18M28 11l-3.5 3.5L28 18" stroke="#e4572e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="12.5" y="18" width="11" height="6" rx="2" fill="#d97706"/><text x="18" y="22.8" font-size="5.6" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="sans-serif">500</text></svg>',
'word-to-pdf':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="9" cy="16" r="7.5" fill="#7a5aa6" stroke="#5d4485" stroke-width="2"/><text x="9" y="20.5" font-size="10" font-weight="700" fill="#ffffff" text-anchor="middle">W</text><path d="M17.5 16h3M18.8 13.4l2.7 2.6-2.7 2.6" stroke="#e4572e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.5 6h4l3.5 3.5V26h-7.5z" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.2" stroke-linejoin="round"/><path d="M26.5 6v3.5H30" stroke="#c22e4a" stroke-width="2.2" stroke-linejoin="round"/></svg>',
'pdf-table-to-excel':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="5" width="15" height="22" rx="2.5" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.3"/><path d="M4 12h15M4 19h15M11.5 5v22" stroke="#c22e4a" stroke-width="2"/><rect x="17.5" y="16.5" width="11" height="11" rx="2.2" fill="#276749" stroke="#1d4d36" stroke-width="2"/><text x="23" y="25.5" font-size="9.5" font-weight="700" fill="#ffffff" text-anchor="middle">X</text></svg>',
'compress-pdf-200kb':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M10 3.5h8l5.5 5.5v19.5h-13.5z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M18 3.5V9h5.5\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M2.5 16h5M5.2 13.4 7.8 16l-2.6 2.6M29.5 16h-5M26.8 13.4 24.2 16l2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"11.75\" y=\"17.5\" width=\"10\" height=\"6.5\" rx=\"2\" fill=\"#0f766e\"/><text x=\"16.75\" y=\"22.5\" font-size=\"5.6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">200</text></svg>",
"pdf-to-jpg":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M4.5 5.5h7l4.5 4.5v16h-11.5z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M11.5 5.5V10H16\" stroke=\"#c22e4a\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><rect x=\"5.8\" y=\"16\" width=\"9\" height=\"6\" rx=\"1.8\" fill=\"#c22e4a\"/><text x=\"10.3\" y=\"20.6\" font-size=\"5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">PDF</text><path d=\"M17.5 15.5h2.2M18.7 12.9l2.6 2.6-2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"21.5\" y=\"6.5\" width=\"8\" height=\"12\" rx=\"2\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><circle cx=\"24.2\" cy=\"10.5\" r=\"1.6\" fill=\"#f59e0b\"/><path d=\"M22.3 16.5l2.6-2.8 1.9 1.9 1.4-1.4 1 1\" stroke=\"#0f766e\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20.5\" y=\"20.5\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#e4572e\"/><text x=\"25.5\" y=\"25\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">JPG</text></svg>",
'heic-to-jpg':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="4" width="24" height="17" rx="3.5" fill="#f59e0b26" stroke="#d97706" stroke-width="2.2"/><circle cx="11" cy="10" r="2.3" fill="#e4572e"/><path d="M5 18.5l5.5-4.6 4 3.2 3.2-2.5 8.3 5.4v1H5z" fill="#b45a2d" opacity="0.8"/><path d="M8 26h13M18.2 23.2L21 26l-2.8 2.8" stroke="#0f766e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'extract-text-scanned-pdf':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 6C6 4.9 6.9 4 8 4h7l5 5v15c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2z" fill="#14b8a626" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 4v5h5" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M9.5 13h5M9.5 17h5M9.5 21h3.5" stroke="#2f857c" stroke-width="2.2" stroke-linecap="round"/><path d="M21.5 10.5h6.5M21.5 15.5h6.5M21.5 20.5h4.5" stroke="#e4572e" stroke-width="2.6" stroke-linecap="round"/><path d="M19 13l1.8 2.5L19 18" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
"add-page-numbers":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M11 3.5h9l6 6v13h-15z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M20 3.5v6h6M6 8v15.5h13\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M14.5 11h7M14.5 15h7\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"9\" cy=\"26\" r=\"4.2\" fill=\"#e4572e\"/><circle cx=\"18\" cy=\"26\" r=\"4.2\" fill=\"#2f857c\"/><circle cx=\"27\" cy=\"26\" r=\"4.2\" fill=\"#d97706\"/><text x=\"9\" y=\"28\" font-size=\"6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">1</text><text x=\"18\" y=\"28\" font-size=\"6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">2</text><text x=\"27\" y=\"28\" font-size=\"6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">3</text></svg>",
'protect-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><rect x="12.3" y="13.8" width="8.2" height="6.7" rx="1.5" style="fill:var(--brandSoft)"/><path d="M14.6 13.8v-1.9a1.8 1.8 0 0 1 3.6 0v1.9"/><circle cx="16.4" cy="17.1" r="1.05" fill="currentColor" stroke="none"/></svg>',
'handwritten-pdf-to-word':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.3 10.2c1.2-2 2 .8 3-1.2s1.8 1.4 3-.4M7.3 14.2c1.2-2 2 .8 3-1.2s1.8 1.4 3-.4"/><circle cx="17" cy="16.8" r="4.3" style="fill:var(--brandSoft)"/><text x="17" y="18.7" font-size="6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">W</text></svg>',
'webp-to-jpg':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"13\" r=\"6\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M2 13h12M8 7c-3.1 3.7-3.1 8.3 0 12M8 7c3.1 3.7 3.1 8.3 0 12\" stroke=\"#0f766e\" stroke-width=\"1.9\" stroke-linecap=\"round\"/><path d=\"M15 13h3.4M16.6 10.6 19 13l-2.4 2.4\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20.5\" y=\"6\" width=\"9.5\" height=\"14\" rx=\"2\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.2\"/><circle cx=\"24\" cy=\"10.5\" r=\"1.7\" fill=\"#d97706\"/><path d=\"M21.5 18.5l3-3.2 2.2 2.2 1.8-1.7 1 1\" stroke=\"#d97706\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"8\" y=\"23.5\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#7a5aa6\"/><text x=\"16\" y=\"28\" font-size=\"5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">JPG</text></svg>",
"delete-pages":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M10 4h9l5.5 5.5V24h-14.5z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M19 4v5.5h5.5M5.5 8.5v17h13\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M13.5 12h6M13.5 16.5h6\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"24.5\" cy=\"24.5\" r=\"6\" fill=\"#e4572e\"/><path d=\"M22.2 22.2l4.6 4.6M26.8 22.2l-4.6 4.6\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
'sign-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.2 16.2c1.8-4.5 3.2-4.5 2.6-.8-.4 2.4 1.8 1.2 3.4-1.6"/><path d="M7.3 17.8h6"/><path d="M15.8 20.4l4.4-6.2 1.8 1.3-4.4 6.2-2.2.7z"/></svg>',
'redact-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 9.8h5"/><rect x="9.3" y="11.6" width="6.4" height="2.7" rx=".6" fill="currentColor" stroke="none"/><path d="M9.5 16.8h3"/><rect x="13.2" y="15.9" width="3.4" height="2.4" rx=".6" fill="currentColor" stroke="none"/></svg>',
'pdf-to-pptx':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 10h5M7.5 13h3.5"/><rect x="10.5" y="11.5" width="10.5" height="7.5" rx="1.2" style="fill:var(--brandSoft)"/><path d="M12.6 16.8l2.2-2.2 1.7 1.5 2.4-2.6M12 21l3.7-2M19.2 21l-3.7-2"/></svg>',
'compress-png-100kb':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"4\" y=\"5\" width=\"24\" height=\"19\" rx=\"3\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><circle cx=\"11\" cy=\"11.5\" r=\"2.6\" fill=\"#f59e0b\"/><path d=\"M5.5 21.5 13 14l4.5 4.5L21 15l5.5 6.5\" fill=\"none\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"9.5\" y=\"24.5\" width=\"13\" height=\"6.5\" rx=\"2\" fill=\"#e4572e\"/><text x=\"16\" y=\"29.5\" font-size=\"5.6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">100</text></svg>",
'resize-instagram':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"18\" height=\"18\" rx=\"5.5\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><circle cx=\"16\" cy=\"16\" r=\"4.6\" fill=\"#ffffff\" fill-opacity=\"0.35\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><circle cx=\"21.6\" cy=\"10.4\" r=\"1.7\" fill=\"#e4572e\"/><path d=\"M3.5 8V3.5H8M24 3.5h4.5V8M28.5 24v4.5H24M8 28.5H3.5V24\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
'remove-duplicate-lines':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M4 7h19M4 13h13\" stroke=\"#0f766e\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M4 19h13\" stroke=\"#c22e4a\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-dasharray=\"3.5 3\"/><path d=\"M4 25.5h19\" stroke=\"#7a5aa6\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"24.5\" cy=\"19\" r=\"5.5\" fill=\"#e4572e\" stroke=\"#c2410c\" stroke-width=\"2\"/><path d=\"M22.4 16.9l4.2 4.2M26.6 16.9l-4.2 4.2\" stroke=\"#ffffff\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>",
'character-counter':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="5" width="24" height="22" rx="3" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.3"/><text x="11" y="19" font-size="13" font-weight="700" fill="#7a5aa6" text-anchor="middle">A</text><text x="20.5" y="19" font-size="13" font-weight="700" fill="#e4572e" text-anchor="middle">a</text><path d="M8.5 23.5h15" stroke="#2f857c" stroke-width="2.4" stroke-linecap="round"/></svg>',
'loan-emi':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="6" width="20" height="22" rx="3" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.2"/><path d="M4 12.5h20" stroke="#7a5aa6" stroke-width="2.2"/><path d="M9 3.5v5M19 3.5v5" stroke="#7a5aa6" stroke-width="2.4" stroke-linecap="round"/><circle cx="9.5" cy="18" r="1.7" fill="#2f857c"/><circle cx="15.5" cy="18" r="1.7" fill="#7a5aa6" opacity="0.55"/><circle cx="9.5" cy="23.5" r="1.7" fill="#7a5aa6" opacity="0.55"/><circle cx="22.5" cy="22.5" r="6" fill="#f59e0b" stroke="#d97706" stroke-width="2"/><text x="22.5" y="25.6" font-size="8" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="sans-serif">$</text></svg>',
'percentage-decrease':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="9.5" cy="9.5" r="4.2" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.4"/><circle cx="20.5" cy="20.5" r="4.2" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.4"/><path d="M22 5L8 25" stroke="#7a5aa6" stroke-width="2.6" stroke-linecap="round"/><circle cx="24.5" cy="24.5" r="6" fill="#e4572e" stroke="#bc3f21" stroke-width="1.8"/><path d="M21.8 21.8l4.6 4.6M26.4 22.6v3.8h-3.8" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'paycheck-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 4c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v21l-3-2-3 2-3-2-3 2-3-2-3 2z" fill="#14b8a626" stroke="#0f766e" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 9h10M11 13.5h10M11 18h6" stroke="#2f857c" stroke-width="2.3" stroke-linecap="round"/><circle cx="23" cy="23" r="6" fill="#f59e0b" stroke="#d97706" stroke-width="2"/><text x="23" y="26.1" font-size="8" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="sans-serif">$</text></svg>',
'bmr-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 3c1 5.5 8 8.5 8 15.5A8 8 0 0 1 8 18.5c0-3.4 1.7-5.6 3.4-7.8.4 1.8 1.2 3 2.6 3.9C13.6 11 14.4 6.8 16 3z" fill="#f59e0b33" stroke="#d97706" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 13.5c.6 3 3.8 4.4 3.8 7.6a3.8 3.8 0 0 1-7.6 0c0-2.8 2.6-4.2 3.8-7.6z" fill="#e4572e"/></svg>',
'tdee-calculator':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 3c1 5-5.5 7.5-5.5 13a8.5 8.5 0 0 0 17 0c0-3.2-1.6-5.6-3.4-7.8-.6 1.8-1.6 3-3 3.8.8-3.4-1.4-7-5.1-9z\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\" transform=\"translate(-3 2)\"/><path d=\"M16.5 13.5c1.6 2 3.2 3.8 3.2 6a3.6 3.6 0 1 1-7.2 0c0-2.2 1.8-4.2 4-6z\" fill=\"#e4572e\"/><path d=\"M5 28.5h5l1.8-3.4 2.6 5 1.8-1.6h10.3\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
'compress-image-20kb':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"4\" y=\"5\" width=\"24\" height=\"19\" rx=\"3\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><circle cx=\"11\" cy=\"11.5\" r=\"2.6\" fill=\"#f59e0b\"/><path d=\"M5.5 21.5 13 14l4.5 4.5L21 15l5.5 6.5\" fill=\"none\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"10\" y=\"24.5\" width=\"12\" height=\"6\" rx=\"2\" fill=\"#e4572e\"/><text x=\"16\" y=\"29\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">20</text></svg>",
'compress-image-50kb':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="5" width="24" height="19" rx="3" fill="#f59e0b26" stroke="#d97706" stroke-width="2.3"/><circle cx="11" cy="11.5" r="2.6" fill="#f59e0b"/><path d="M5.5 21.5 13 14l4.5 4.5L21 15l5.5 6.5" fill="none" stroke="#b45309" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="10" y="24.5" width="12" height="6" rx="2" fill="#e4572e"/><text x="16" y="29" font-size="5.4" font-weight="700" fill="#ffffff" text-anchor="middle">50</text></svg>',
"compress-image-200kb":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"9\" y=\"6\" width=\"14\" height=\"20\" rx=\"2.5\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\"/><circle cx=\"13.5\" cy=\"11.5\" r=\"2.2\" fill=\"#f59e0b\"/><path d=\"M10 23l4-4.5 3 3 2-2 3 3.5\" stroke=\"#b45309\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M2.5 16h4M4.8 13.2 7.6 16l-2.8 2.8M29.5 16h-4M27.2 13.2 24.4 16l2.8 2.8\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"10.5\" y=\"24.5\" width=\"11\" height=\"6\" rx=\"2\" fill=\"#0f766e\"/><text x=\"16\" y=\"29\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">200</text></svg>",
'salary-take-home-uk':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M8 3.5h16v25l-2.7-2-2.6 2-2.7-2-2.7 2-2.6-2-2.7 2z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><text x=\"16\" y=\"17.5\" font-size=\"13\" font-weight=\"700\" fill=\"#e4572e\" text-anchor=\"middle\">£</text><path d=\"M11.5 21.5h9M11.5 25h6\" stroke=\"#0f766e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
'simple-interest':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="3" width="24" height="26" rx="5.5" fill="#f59e0b26" stroke="#d97706" stroke-width="2.2"/><rect x="8.5" y="7.5" width="15" height="6" rx="2" fill="#d97706"/><rect x="8.5" y="17" width="4" height="8" rx="1.5" fill="#d97706" opacity="0.55"/><rect x="14" y="14.5" width="4" height="10.5" rx="1.5" fill="#e4572e"/><rect x="19.5" y="11.5" width="4" height="13.5" rx="1.5" fill="#d97706"/></svg>',
'credit-card-payoff':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"7\" width=\"26\" height=\"17\" rx=\"3\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M3 12.5h26\" stroke=\"#e4572e\" stroke-width=\"3.4\"/><rect x=\"7\" y=\"16.5\" width=\"6\" height=\"4.5\" rx=\"1.2\" fill=\"#f59e0b\"/><path d=\"M17 18.8h6\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"23.5\" cy=\"23.5\" r=\"6\" fill=\"#2f857c\" stroke=\"#276749\" stroke-width=\"2\"/><path d=\"M20.7 23.6l2 2 3.6-4\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
'student-loan-payoff':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5 3 11l13 6 13-6z" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.3" stroke-linejoin="round"/><path d="M9 14.5V20c0 2.2 3.1 4 7 4s7-1.8 7-4v-5.5" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.3" stroke-linejoin="round"/><circle cx="24" cy="24" r="6" fill="#2f857c" stroke="#276749" stroke-width="2"/><path d="M21.2 24.1l2 2 3.6-4" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'debt-payoff-snowball':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="11" cy="20" r="7" fill="#14b8a626" stroke="#0f766e" stroke-width="2.3"/><circle cx="21.5" cy="13" r="4.6" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.3"/><circle cx="27" cy="8" r="2.6" fill="#f59e0b26" stroke="#d97706" stroke-width="2.2"/><path d="M8.5 17.5l1.8 1.8 3.4-3.8" stroke="#e4572e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 28.5h25" stroke="#2f857c" stroke-width="2.4" stroke-linecap="round"/></svg>',
"car-loan":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M4 21l1.8-6.2A3 3 0 0 1 8.7 12.5h1.6l2.4-4.6A3 3 0 0 1 15.4 6.2h4.4a3 3 0 0 1 2.6 1.6l2 4.7h1.2a3 3 0 0 1 2.8 2.3L30 21\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M3.5 21h25M12.5 12.5l1.8-4.3M20.5 12.5 19.2 8.2M10.3 12.5h13.8\" stroke=\"#d97706\" stroke-width=\"2.1\" stroke-linecap=\"round\"/><circle cx=\"9.5\" cy=\"23.5\" r=\"3.2\" fill=\"#ffffff\" fill-opacity=\"0.55\" stroke=\"#b45309\" stroke-width=\"2.3\"/><circle cx=\"23.5\" cy=\"23.5\" r=\"3.2\" fill=\"#ffffff\" fill-opacity=\"0.55\" stroke=\"#b45309\" stroke-width=\"2.3\"/><circle cx=\"26.5\" cy=\"6.5\" r=\"5\" fill=\"#e4572e\"/><text x=\"26.5\" y=\"9.8\" font-size=\"8\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">$</text></svg>",
'final-grade-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M8 5C8 3.9 8.9 3 10 3h9l6 6v16c0 1.1-.9 2-2 2H10c-1.1 0-2-.9-2-2z" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.2" stroke-linejoin="round"/><path d="M19 3v6h6" stroke="#7a5aa6" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 11h7M12 15h7M12 19h4" stroke="#7a5aa6" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/><circle cx="22" cy="22" r="6.5" fill="#e4572e" stroke="#bc3f21" stroke-width="2"/><text x="22" y="25.4" font-size="8.5" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="sans-serif">A</text></svg>',
"mortgage-affordability":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M4 15 16 4.5 28 15\" stroke=\"#e4572e\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7.5 12.5V27h17V12.5\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M13 27v-7h6v7\" fill=\"#ffffff\" fill-opacity=\"0.45\" stroke=\"#0f766e\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/><circle cx=\"16\" cy=\"13.5\" r=\"3.6\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><text x=\"16\" y=\"16.2\" font-size=\"6.5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">$</text><path d=\"M23.5 21.5l1.6 1.6 3-3.4\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
'retirement-calculator':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"27\" cy=\"4.5\" r=\"2.9\" fill=\"#f59e0b\"/><path d=\"M3 17a11.5 11.5 0 0 1 23 0c-1.9-1.4-3.9-1.4-5.75 0-1.9-1.4-3.9-1.4-5.75 0-1.9-1.4-3.9-1.4-5.75 0C6.9 15.6 4.9 15.6 3 17z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M14.5 5.8V17M14.5 5.8C11 8.5 9.3 12 8.75 16.2M14.5 5.8c3.5 2.7 5.2 6.2 5.75 10.4\" stroke=\"#c22e4a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M14.5 5.8V3.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"14.5\" cy=\"2.8\" r=\"1.6\" fill=\"#e4572e\"/><path d=\"M14.5 17v7.5c0 2.6 4 3 5.2 1\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M3 29c4.5-2 9-2 13.5 0s7.5 1.8 12 .2\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
'401k-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4v4M10 26.5h12" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/><path d="M8 13c0-2.8 3.6-5 8-5s8 2.2 8 5-3.6 5-8 5-8-2.2-8-5z" fill="#f59e0b26" stroke="#d97706" stroke-width="2.3"/><path d="M8 13v6c0 2.8 3.6 5 8 5s8-2.2 8-5v-6" fill="#f59e0b26" stroke="#d97706" stroke-width="2.3"/><text x="16" y="16.5" font-size="7" font-weight="700" fill="#e4572e" text-anchor="middle">401k</text></svg>',
'income-tax-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="6" y="3.5" width="20" height="25" rx="3" fill="#14b8a626" stroke="#0f766e" stroke-width="2.3"/><rect x="10" y="7.5" width="12" height="5" rx="1.2" fill="#ffffff" fill-opacity="0.55" stroke="#0f766e" stroke-width="2"/><circle cx="11.5" cy="17" r="1.8" fill="#e4572e"/><circle cx="16" cy="17" r="1.8" fill="#d97706"/><circle cx="20.5" cy="17" r="1.8" fill="#7a5aa6"/><circle cx="11.5" cy="22.5" r="1.8" fill="#2f857c"/><circle cx="16" cy="22.5" r="1.8" fill="#c22e4a"/><rect x="19" y="20.7" width="3.4" height="3.6" rx="1" fill="#e4572e"/></svg>',
'weeks-pregnant-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="13" cy="6.5" r="3.4" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.3"/><path d="M13 10.5c-3 3-4.5 6.5-4 10.5l1 7M13 10.5c4.5 1 7.5 4.5 7.5 9a7.5 7.5 0 0 1-11 6.8" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="19.5" r="3" fill="#e4572e"/><path d="M23.5 7.5h5M26 5v5" stroke="#2f857c" stroke-width="2.4" stroke-linecap="round"/></svg>',
"rent-vs-buy":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"8.5\" cy=\"10\" r=\"4.5\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\"/><path d=\"M11.5 13.5 17 19M14.5 16.5l2.8-2.8M17 19l2.8-2.8\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M18.5 13 25 7l6.5 6\" stroke=\"#e4572e\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20.5 11.5V24h9V11.5\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M23.2 24v-4.5h3.6V24\" fill=\"#ffffff\" fill-opacity=\"0.45\" stroke=\"#0f766e\" stroke-width=\"2\"/><rect x=\"3\" y=\"22.5\" width=\"11\" height=\"6.5\" rx=\"2.2\" fill=\"#7a5aa6\"/><text x=\"8.5\" y=\"27.2\" font-size=\"5.6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">VS</text></svg>",
'mortgage-refinance':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5L12 3.8l8 6.7"/><path d="M6 9v6.5h12V9"/><path d="M7.5 18.8h8M14.2 17.5l1.4 1.3-1.4 1.3M16.5 21.6h-8M9.8 20.3L8.4 21.6l1.4 1.3"/></svg>',
'pregnancy-due-date':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="6" width="23" height="21" rx="3" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.3"/><path d="M4.5 12.5h23M10 3.5v5M22 3.5v5" stroke="#c22e4a" stroke-width="2.4" stroke-linecap="round"/><path d="M16 23.8c-3.4-2.2-5-4-5-6a2.9 2.9 0 0 1 5-2 2.9 2.9 0 0 1 5 2c0 2-1.6 3.8-5 6z" fill="#e4572e"/></svg>',
"ovulation-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"16\" rx=\"8\" ry=\"10\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><circle cx=\"16\" cy=\"16\" r=\"4.2\" fill=\"#e4572e\"/><circle cx=\"14.6\" cy=\"14.6\" r=\"1.3\" fill=\"#ffffff\"/><circle cx=\"5.5\" cy=\"7\" r=\"1.8\" fill=\"#d97706\"/><circle cx=\"26.5\" cy=\"7\" r=\"1.8\" fill=\"#2f857c\"/><circle cx=\"5.5\" cy=\"25\" r=\"1.8\" fill=\"#7a5aa6\"/><circle cx=\"26.5\" cy=\"25\" r=\"1.8\" fill=\"#e4572e\"/><path d=\"M16 2.8v2.4M16 26.8v2.4\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>",
"period-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"4.5\" y=\"6\" width=\"23\" height=\"21\" rx=\"3\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><path d=\"M4.5 12.5h23M10 3.5v5M22 3.5v5\" stroke=\"#c22e4a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M16 15c2.4 3.1 4.2 5.4 4.2 7.7a4.2 4.2 0 1 1-8.4 0C11.8 20.4 13.6 18.1 16 15z\" fill=\"#e4572e\"/><path d=\"M8 22.5a6.5 6.5 0 0 1 2-4.5M10.2 14.8v3.4H6.8\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"23.5\" cy=\"22.5\" r=\"1.7\" fill=\"#2f857c\"/></svg>",
'high-school-gpa-calculator':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 6 3 12l13 6 13-6z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M9 15v5.5c0 2.2 3.1 4 7 4s7-1.8 7-4V15\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M29 12v7\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"29\" cy=\"21\" r=\"2\" fill=\"#f59e0b\"/><circle cx=\"23.5\" cy=\"24.5\" r=\"6\" fill=\"#e4572e\" stroke=\"#c2410c\" stroke-width=\"2\"/><text x=\"23.5\" y=\"28\" font-size=\"7.5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">A+</text></svg>",
'split-pdf-by-size':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4h5.8v11H4.5z"/><path d="M13.7 4h5.8v11h-5.8z"/><path d="M12 4v11" stroke-dasharray="2.2 2"/><path d="M7.4 7.5h1M15.6 7.5h1"/><rect x="6.5" y="16.5" width="11" height="5.2" rx="1.1" style="fill:var(--brandSoft)"/><path d="M7 17.2l5 3.4 5-3.4"/></svg>',
'compress-pdf-50kb':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M10 3.5h8l5.5 5.5v19.5h-13.5z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M18 3.5V9h5.5\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M2.5 16h5M5.2 13.4 7.8 16l-2.6 2.6M29.5 16h-5M26.8 13.4 24.2 16l2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"12\" y=\"17.5\" width=\"9.5\" height=\"6.5\" rx=\"2\" fill=\"#c22e4a\"/><text x=\"16.75\" y=\"22.5\" font-size=\"5.6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">50</text></svg>",
'remove-background':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="3.5" fill="#ffffff" stroke="#7a5aa6" stroke-width="2.2"/><path d="M4 12h8v8H4zM20 12h8v8h-8zM12 4h8v8h-8zM12 20h8v8h-8z" fill="#2f857c" opacity="0.35"/><circle cx="16" cy="12" r="3.8" fill="#f2b28c" stroke="#c22e4a" stroke-width="2"/><path d="M9.8 25.5c.7-3.9 3-5.8 6.2-5.8s5.5 1.9 6.2 5.8z" fill="#e4572e"/></svg>',
'image-to-text':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="14" height="15" rx="2.5" fill="#14b8a626" stroke="#0f766e" stroke-width="2.2"/><circle cx="8" cy="10" r="2" fill="#f59e0b"/><path d="M4.5 18l4-4 3 3 2.5-2.5 2.5 2.5" stroke="#0f766e" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.5 9h8M24.5 9v13" stroke="#7a5aa6" stroke-width="2.8" stroke-linecap="round"/><path d="M8 25.5h9M13.5 22.8l3.2 2.7-3.2 2.7" stroke="#e4572e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
"sleep-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M21.5 20.5A10.5 10.5 0 1 1 11.5 5a8.5 8.5 0 0 0 10 15.5z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M20 6.5h5.5L20 12h5.5\" stroke=\"#e4572e\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M24.5 15h4L24.5 19h4\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"7\" cy=\"24\" r=\"1.7\" fill=\"#2f857c\"/><circle cx=\"26\" cy=\"25.5\" r=\"1.7\" fill=\"#c22e4a\"/><path d=\"M5 28.5h10\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
'work-hours-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="10.5" fill="#f59e0b26" stroke="#d97706" stroke-width="2.3"/><path d="M14 8.5V14l4 2.8" stroke="#0f766e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="17" y="20" width="12" height="9" rx="2" fill="#e4572e" stroke="#bc3f21" stroke-width="1.8"/><path d="M21 20v-2.2c0-.9.7-1.6 1.6-1.6h.8c.9 0 1.6.7 1.6 1.6V20M17 24h12" stroke="#bc3f21" stroke-width="1.9" stroke-linecap="round"/></svg>',
'running-pace-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="5.2"/><path d="M16 13v3l2 1.3M13.8 7.8h4.4M16 7.8v3"/><circle cx="7.2" cy="4.6" r="2"/><path d="M7.6 7L5.6 10.6l2.9 1.7.7 3.6M5.6 10.6L2.9 12.4M8.5 12.3l2.9.3M9.2 15.9l-1.8 3.4"/></svg>',
'sales-tax-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 5h13l9 9-11 11-9-9z" fill="#f59e0b26" stroke="#d97706" stroke-width="2.3" stroke-linejoin="round"/><circle cx="11" cy="11" r="2.4" fill="#ffffff" fill-opacity="0.6" stroke="#d97706" stroke-width="2"/><text x="17" y="21" font-size="11" font-weight="700" fill="#e4572e" text-anchor="middle">%</text></svg>',
'roi-calculator':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M4.5 27.5h23" stroke="#0f766e" stroke-width="2.4" stroke-linecap="round"/><rect x="6.5" y="19" width="5" height="8.5" rx="1.2" fill="#7a5aa6"/><rect x="13.5" y="14" width="5" height="13.5" rx="1.2" fill="#d97706"/><rect x="20.5" y="8.5" width="5" height="19" rx="1.2" fill="#2f857c"/><path d="M6 15.5 14 10l5 2.5L26.5 5M22.5 4.8h4.2V9" stroke="#e4572e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'profit-margin-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><text x="9" y="11.2" font-size="6.5" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">%</text><path d="M13.5 16.5l3.5-3.5 2.5 2.5 3-3.5"/><path d="M18.5 10.5h2.5v2.5"/></svg>',
"investment-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 26V15\" stroke=\"#2f857c\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M16 15c0-4.5-3.2-7.5-8-7.5 0 4.8 3 8 8 7.5z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M16 12.5c0-4.5 3.2-7.5 8-7.5 0 4.8-3 8-8 7.5z\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M8.5 26h15l-1.8 4.5H10.3z\" fill=\"#e4572e\"/><circle cx=\"16\" cy=\"20.5\" r=\"3.4\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><text x=\"16\" y=\"23\" font-size=\"6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">$</text></svg>",
"hourly-wage-to-salary-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"12.5\" cy=\"13\" r=\"9\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M12.5 8v5.2l3.8 2.3\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"12.5\" cy=\"13\" r=\"1.7\" fill=\"#e4572e\"/><path d=\"M7 27.5h16M19.5 24.3l3.4 3.2-3.4 3.2\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20\" y=\"3.5\" width=\"9.5\" height=\"7\" rx=\"1.8\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><text x=\"24.75\" y=\"9.2\" font-size=\"7\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">$</text></svg>",
'keyboard-test-online':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="2.5" y="7" width="27" height="18" rx="4.5" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.2"/><rect x="6" y="11" width="4" height="3.8" rx="1" fill="#7a5aa6" opacity="0.65"/><rect x="11.5" y="11" width="4" height="3.8" rx="1" fill="#2f857c"/><rect x="17" y="11" width="4" height="3.8" rx="1" fill="#7a5aa6" opacity="0.65"/><rect x="22.5" y="11" width="3.5" height="3.8" rx="1" fill="#7a5aa6" opacity="0.65"/><rect x="6" y="16.8" width="4.5" height="3.8" rx="1" fill="#7a5aa6" opacity="0.65"/><rect x="12" y="16.8" width="9" height="3.8" rx="1.2" fill="#7a5aa6"/><rect x="22.5" y="16.8" width="3.5" height="3.8" rx="1" fill="#2f857c"/></svg>',
'cbc-report-normal-range-checker':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 3.5c3.8 5.2 8 10.3 8 15.3a8 8 0 1 1-16 0c0-5 4.2-10.1 8-15.3z" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.3" stroke-linejoin="round"/><circle cx="13" cy="18" r="2.6" fill="#e4572e"/><circle cx="19.5" cy="21" r="2" fill="#d97706"/><circle cx="18.5" cy="14.5" r="1.6" fill="#2f857c"/></svg>',
'dead-pixel-test-online':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="25" height="18" rx="3" fill="#a855f726" stroke="#7a5aa6" stroke-width="2.3"/><circle cx="9" cy="10.5" r="1.8" fill="#2f857c"/><circle cx="16" cy="10.5" r="1.8" fill="#d97706"/><circle cx="23" cy="10.5" r="1.8" fill="#2f857c"/><circle cx="9" cy="17.5" r="1.8" fill="#d97706"/><circle cx="23" cy="17.5" r="1.8" fill="#7a5aa6" opacity="0.6"/><path d="M13.8 15.3l4.4 4.4M18.2 15.3l-4.4 4.4" stroke="#c22e4a" stroke-width="2.8" stroke-linecap="round"/><path d="M12 27.5h8M16 23v4.5" stroke="#7a5aa6" stroke-width="2.3" stroke-linecap="round"/></svg>',
'blood-pressure-checker-by-age':'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 27.5S4.5 20.6 4.5 12.1C4.5 8.1 7.6 5 11.4 5c2.3 0 3.8 1.1 4.6 2.5C16.8 6.1 18.3 5 20.6 5c3.8 0 6.9 3.1 6.9 7.1C27.5 20.6 16 27.5 16 27.5z" fill="#f43f5e26" stroke="#c22e4a" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 16h3.8l2-4.2 2.7 8.4L19 13.8l1.7 2.2H24" stroke="#e4572e" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'mouse-test-online':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"9.5\" y=\"8\" width=\"13\" height=\"20\" rx=\"6.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M9.5 15.5h13\" stroke=\"#7a5aa6\" stroke-width=\"2.2\"/><rect x=\"14.6\" y=\"10.8\" width=\"2.8\" height=\"4.6\" rx=\"1.4\" fill=\"#e4572e\"/><path d=\"M6.5 4.5a9 9 0 0 1 5-2.7M3.8 8a13 13 0 0 1 4.6-5.2M25.5 4.5a9 9 0 0 0-5-2.7M28.2 8a13 13 0 0 0-4.6-5.2\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"microphone-test-online":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"12\" y=\"3.5\" width=\"8\" height=\"15\" rx=\"4\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><path d=\"M12 9h8M12 13h8\" stroke=\"#c22e4a\" stroke-width=\"2\"/><path d=\"M7.5 14a8.5 8.5 0 0 0 17 0M16 22.5V28M10.5 28.5h11\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"6.5\" r=\"1.8\" fill=\"#e4572e\"/></svg>",
"webcam-test-online":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"8\" width=\"19\" height=\"15\" rx=\"3.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><circle cx=\"13\" cy=\"15.5\" r=\"4.6\" fill=\"#ffffff\" fill-opacity=\"0.4\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><circle cx=\"13\" cy=\"15.5\" r=\"2\" fill=\"#e4572e\"/><path d=\"M22.5 13 29 9.5v12l-6.5-3.5\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><circle cx=\"19.5\" cy=\"11.5\" r=\"1.5\" fill=\"#2f857c\"/></svg>",
'fasting-blood-sugar-normal-range-checker':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M28.5 2.5a7 7 0 1 0 1.5 11.5A8.5 8.5 0 0 1 28.5 2.5z\" fill=\"#f59e0b\"/><rect x=\"6\" y=\"7\" width=\"15\" height=\"22\" rx=\"3.5\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><rect x=\"9.5\" y=\"10.5\" width=\"8\" height=\"5.5\" rx=\"1.2\" fill=\"#ffffff\" fill-opacity=\"0.55\" stroke=\"#0f766e\" stroke-width=\"2\"/><path d=\"M13.5 19.5c1.7 2.1 2.9 3.7 2.9 5.3a2.9 2.9 0 1 1-5.8 0c0-1.6 1.2-3.2 2.9-5.3z\" fill=\"#e4572e\"/></svg>",
"touch-screen-test-online":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"8\" y=\"3\" width=\"16\" height=\"26\" rx=\"3\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M13.5 25.8h5\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"13\" r=\"2.4\" fill=\"#e4572e\"/><circle cx=\"16\" cy=\"13\" r=\"5.2\" stroke=\"#e4572e\" stroke-width=\"2.2\"/><circle cx=\"16\" cy=\"13\" r=\"8\" stroke=\"#d97706\" stroke-width=\"2\" stroke-dasharray=\"3.5 3\"/><path d=\"M20.5 20.5 26 26\" stroke=\"#7a5aa6\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M22.5 26h3.5v-3.5\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"speaker-test-online-left-right":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M11 12.5H7v7h4l6 5v-17z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M20.5 11.5a6.5 6.5 0 0 1 0 9M24 8.5a11 11 0 0 1 0 15\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"6\" cy=\"6\" r=\"4.6\" fill=\"#2f857c\"/><text x=\"6\" y=\"8.8\" font-size=\"7\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">L</text><circle cx=\"26\" cy=\"26\" r=\"4.6\" fill=\"#d97706\"/><text x=\"26\" y=\"28.8\" font-size=\"7\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">R</text></svg>",
"split-bill-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h12v18l-2-1.6L14 21l-2-1.6L10 21l-2-1.6L6 21z\"/><path d=\"M9 8h6M9 12h6\"/><circle cx=\"10\" cy=\"16.4\" r=\".4\" fill=\"currentColor\"/><path d=\"M11 17.6l2-2.4\"/><circle cx=\"14\" cy=\"16.4\" r=\".4\" fill=\"currentColor\"/></svg>",
"merge-pdf-for-visa-application":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 3h7l4 4v14H8z\"/><path d=\"M15 3v4h4\"/><path d=\"M5 7v13a1 1 0 0 0 1 1h2\"/><path d=\"M13.5 12v6M10.5 15h6\"/></svg>",
"split-pdf-every-page-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3.5 4h6v16h-6z\"/><path d=\"M14.5 4h6v16h-6z\"/><path d=\"M12 3v18\" stroke-dasharray=\"2.4 2.4\"/><path d=\"M5.5 8h2M16.5 8h2\"/></svg>",
"headphone-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 15v-2.5a8 8 0 0 1 16 0V15\"/><rect x=\"3\" y=\"14\" width=\"4.5\" height=\"7\" rx=\"2\"/><rect x=\"16.5\" y=\"14\" width=\"4.5\" height=\"7\" rx=\"2\"/><path d=\"M19.5 21h-4\"/></svg>",
"hba1c-calculator-average-blood-sugar":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 4c4.2 5.4 7.5 9.7 7.5 14a7.5 7.5 0 1 1-15 0C8.5 13.7 11.8 9.4 16 4z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><text x=\"16\" y=\"21.5\" font-size=\"7.5\" font-weight=\"700\" fill=\"#e4572e\" text-anchor=\"middle\">A1c</text></svg>",
"gamepad-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7.5 8h9a5 5 0 0 1 4.9 6l-.7 3.2a2.6 2.6 0 0 1-4.4 1.3L14.6 16H9.4l-1.7 2.5a2.6 2.6 0 0 1-4.4-1.3L2.6 14A5 5 0 0 1 7.5 8z\"/><path d=\"M7 11.5v3M5.5 13h3\"/><circle cx=\"16\" cy=\"11.8\" r=\".6\" fill=\"currentColor\"/><circle cx=\"18.2\" cy=\"14\" r=\".6\" fill=\"currentColor\"/></svg>",
"blood-pressure-category-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"5\" y=\"5\" width=\"14\" height=\"22\" rx=\"4\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M12 22.5V12M9.5 14.5 12 12l2.5 2.5\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"21.5\" y=\"8\" width=\"6\" height=\"5\" rx=\"1.4\" fill=\"#2f857c\"/><rect x=\"21.5\" y=\"14.5\" width=\"6\" height=\"5\" rx=\"1.4\" fill=\"#d97706\"/><rect x=\"21.5\" y=\"21\" width=\"6\" height=\"5\" rx=\"1.4\" fill=\"#c22e4a\"/></svg>",
"clicks-per-second-test":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 4.5l6.5 8-4.2.4 2 4.6-2.2 1-2-4.6-3 3.2z\"/><path d=\"M4.5 4.5l1.6 1.6M3.5 9h2.4M6 3v2.4\"/></svg>"
,
"hemoglobin-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"11.5\" cy=\"11.5\" r=\"7\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><circle cx=\"11.5\" cy=\"11.5\" r=\"3\" fill=\"#ffffff\" fill-opacity=\"0.45\" stroke=\"#c22e4a\" stroke-width=\"2\"/><circle cx=\"22.5\" cy=\"21\" r=\"6.5\" fill=\"#f43f5e26\" stroke=\"#e4572e\" stroke-width=\"2.3\"/><circle cx=\"22.5\" cy=\"21\" r=\"2.7\" fill=\"#ffffff\" fill-opacity=\"0.45\" stroke=\"#e4572e\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"7.5\" r=\"3.6\" fill=\"#2f857c\"/><path d=\"M22.4 7.6l1.2 1.2 2.1-2.4\" stroke=\"#ffffff\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M4.5 26.5h9M9 24l2.5 2.5L9 29\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"lipid-profile-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M13 3.5h6M14.5 3.5v9l-5.2 11a3.4 3.4 0 0 0 3.1 5h7.2a3.4 3.4 0 0 0 3.1-5l-5.2-11v-9\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M11.5 19.5h9l1.8 4a3.4 3.4 0 0 1-3 5h-6.6a3.4 3.4 0 0 1-3-5z\" fill=\"#e4572e\" fill-opacity=\"0.75\"/><circle cx=\"15\" cy=\"24\" r=\"1.5\" fill=\"#ffffff\"/><circle cx=\"18.5\" cy=\"26\" r=\"1.1\" fill=\"#ffffff\"/><path d=\"M23 8h6M23 13h6M23 18h4\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"25.5\" cy=\"25\" r=\"4\" fill=\"#2f857c\"/><path d=\"M23.8 25.1l1.3 1.3 2.3-2.6\" stroke=\"#ffffff\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"egfr-calculator-creatinine":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15.5 3.5c3.6 1.6 5.5 4.8 5.5 8.5s-1.9 6.9-5.5 8.5c-2.2 1-4.5.2-5.5-1.7-.8-1.5-.3-3 .8-4.3.9-1 .9-2.9 0-4-.9-1-1.4-2.4-.8-3.8.9-2.2 3.3-4.2 5.5-3.2z\"/><path d=\"M10.8 12h4.5M13 9.8v4.4\"/></svg>",
"thyroid-tsh-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v16\"/><path d=\"M12 9.5c-2.8-2.6-6.5-3-8-1.2-1.3 1.6-.6 4.4 1.4 6 2.2 1.8 5 1.6 6.6-.2\"/><path d=\"M12 9.5c2.8-2.6 6.5-3 8-1.2 1.3 1.6.6 4.4-1.4 6-2.2 1.8-5 1.6-6.6-.2\"/></svg>",
"liver-function-test-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3.5 9.5c4-3 10-4.2 15-2.6 1.8.6 2.4 2.4 1.4 4-1.8 3-6 5.1-10.4 5.4-3 .2-5.4-1-6.2-3-.5-1.3-.3-3 .2-3.8z\"/><path d=\"M10 16.3c-.6 1.8-1.8 3.2-3.5 4M13.5 15.8c.4 1.6 1.4 2.8 3 3.4\"/></svg>"
,
"compress-pdf-1mb":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M10 3.5h8l5.5 5.5v19.5h-13.5z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M18 3.5V9h5.5\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M2.5 16h5M5.2 13.4 7.8 16l-2.6 2.6M29.5 16h-5M26.8 13.4 24.2 16l2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"10.5\" y=\"17.5\" width=\"12.5\" height=\"6.5\" rx=\"2\" fill=\"#0f766e\"/><text x=\"16.75\" y=\"22.5\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">1MB</text></svg>",
'resize-linkedin':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"5\" y=\"6\" width=\"22\" height=\"20\" rx=\"3\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M5 12.5h22\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><circle cx=\"11.5\" cy=\"17\" r=\"2.8\" fill=\"#e4572e\"/><path d=\"M6.8 24.5c.6-2.6 2.4-3.9 4.7-3.9s4.1 1.3 4.7 3.9z\" fill=\"#e4572e\"/><path d=\"M19.5 17.5h5M19.5 21.5h3.5\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M3 6.5V3h3.5M25.5 3H29v3.5M29 25.5V29h-3.5M6.5 29H3v-3.5\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"heart-rate-zone-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 17a8.5 8.5 0 1 1 16 0\"/><path d=\"M12 17l4.2-5.2\"/><circle cx=\"12\" cy=\"17\" r=\"1.4\"/><path d=\"M4.5 20.5h15\"/><path d=\"M7 8.5l1.6-1.6M17 8.5l-1.6-1.6\"/></svg>",
"ev-charging-cost-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 16.5 6.4 9.8A2 2 0 0 1 8.4 8.2h7.2a2 2 0 0 1 2 1.6L19 16.5\"/><path d=\"M4 16.5h16v3h-2.5M4 19.5h2.5\"/><circle cx=\"7.5\" cy=\"19.5\" r=\"1.6\"/><circle cx=\"16.5\" cy=\"19.5\" r=\"1.6\"/><path d=\"M12.8 10.2 10.6 13.4h2.2l-1 2.8 2.8-3.6h-2.3z\"/></svg>",
'jpg-to-webp':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"7\" width=\"11\" height=\"15\" rx=\"2\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.2\"/><circle cx=\"6.5\" cy=\"11.5\" r=\"1.7\" fill=\"#d97706\"/><path d=\"M3.5 20 8 15.5l2.8 2.8 1.7-1.6\" stroke=\"#d97706\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M15 14.5h3.6M16.8 11.9l2.6 2.6-2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"25\" cy=\"14.5\" r=\"6.5\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M18.5 14.5h13M25 8c-3.4 4-3.4 9 0 13M25 8c3.4 4 3.4 9 0 13\" stroke=\"#0f766e\" stroke-width=\"1.9\" stroke-linecap=\"round\"/><rect x=\"7\" y=\"24.5\" width=\"18\" height=\"6\" rx=\"2\" fill=\"#7a5aa6\"/><text x=\"16\" y=\"29\" font-size=\"5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">WEBP</text></svg>",
"responsive-design-tester-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"5\" width=\"13\" height=\"10\" rx=\"1.6\"/><path d=\"M6 18.5h6M9 15v3.5\"/><rect x=\"16.5\" y=\"9\" width=\"5\" height=\"10.5\" rx=\"1.4\"/><path d=\"M18.2 16.8h1.6\"/></svg>",
"screen-size-tester-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"12\" rx=\"1.8\"/><path d=\"M3 19.5h18M6 19.5v-2M10 19.5v-2M14 19.5v-2M18 19.5v-2\"/><path d=\"M7 10.5h10M14.8 8.3 17 10.5l-2.2 2.2\"/></svg>",
"website-screen-resolution-tester":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"4.5\" width=\"15\" height=\"11\" rx=\"1.8\"/><path d=\"M7.8 4.5v11M12.8 4.5v11M2.8 10h15\"/><circle cx=\"17.2\" cy=\"16.8\" r=\"3.6\"/><path d=\"m19.9 19.5 2 2\"/></svg>",
"viewport-size-checker-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 8h18\"/><circle cx=\"5.8\" cy=\"6\" r=\".6\" fill=\"currentColor\"/><rect x=\"7\" y=\"11\" width=\"10\" height=\"6\" rx=\"1\" stroke-dasharray=\"2.4 2\"/><path d=\"M7 14h10M14.8 12 17 14l-2.2 2\"/></svg>",
"tv-screen-size-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"5\" width=\"18.4\" height=\"12\" rx=\"1.8\"/><path d=\"m5 15 14-8M5 11.5V15h3.5M19 12.5V7h-3.5\"/><path d=\"M9 20.5h6M12 17v3.5\"/></svg>"
,
"act-score-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"5\" y=\"4\" width=\"22\" height=\"24\" rx=\"3\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M10 10.5h7M10 15.5h7M10 20.5h4.5\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"21\" cy=\"10.5\" r=\"2.2\" fill=\"#e4572e\"/><circle cx=\"21\" cy=\"15.5\" r=\"2.2\" fill=\"#2f857c\"/><circle cx=\"21\" cy=\"20.5\" r=\"2.2\" fill=\"#d97706\"/></svg>",
'quadratic-equation-solver':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 3.5v23h23.5\" stroke=\"#0f766e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7.5 6c2.6 10.5 5.4 15.5 9 15.5S23.4 16.5 26 6\" fill=\"none\" stroke=\"#7a5aa6\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"16.5\" cy=\"21.5\" r=\"2.6\" fill=\"#e4572e\"/><text x=\"25\" y=\"14.5\" font-size=\"8\" font-weight=\"700\" fill=\"#d97706\" text-anchor=\"middle\">x²</text></svg>",
"heic-to-png-converter":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"6\" width=\"11\" height=\"15\" rx=\"2.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.2\"/><circle cx=\"7.5\" cy=\"11\" r=\"1.8\" fill=\"#d97706\"/><path d=\"M4.5 19l3.5-3.5 2.5 2.5 2-2 1.5 1.5\" stroke=\"#7a5aa6\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M15.5 13.5h2.8M16.8 11l2.5 2.5-2.5 2.5\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"19.5\" y=\"6\" width=\"10\" height=\"15\" rx=\"2.5\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><circle cx=\"23\" cy=\"11\" r=\"1.8\" fill=\"#f59e0b\"/><path d=\"M20.5 19l3-3 2.2 2.2 1.8-1.7 1 1\" stroke=\"#0f766e\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"8\" y=\"23.5\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#0f766e\"/><text x=\"16\" y=\"28\" font-size=\"5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">PNG</text></svg>",
"solar-panel-savings-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"25.5\" cy=\"7\" r=\"3.6\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><path d=\"M25.5 1.2v1.8M30.8 7h-1.8M29.3 3.2l-1.3 1.3\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M3.5 12.5h19l3 10h-19z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M9.8 12.5 12 22.5M16.2 12.5l2.2 10M4.8 17.5h19\" stroke=\"#0f766e\" stroke-width=\"1.9\"/><path d=\"M13 22.5v4M8.5 28.5h11\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"25.5\" cy=\"24.5\" r=\"4.8\" fill=\"#e4572e\"/><text x=\"25.5\" y=\"27.8\" font-size=\"8\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">$</text></svg>",
"pythagorean-theorem-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6 26V8l20 18z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M6 20h6v6\" fill=\"none\" stroke=\"#e4572e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><text x=\"11\" y=\"15\" font-size=\"8\" font-weight=\"700\" fill=\"#7a5aa6\">a</text><text x=\"17\" y=\"24\" font-size=\"8\" font-weight=\"700\" fill=\"#d97706\">b</text><text x=\"19\" y=\"13\" font-size=\"8\" font-weight=\"700\" fill=\"#c22e4a\">c</text></svg>"
,
"monitor-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"1.6\"/><path d=\"M3 12l5-4 4 3 4-5 5 4\"/><path d=\"M9 20h6M12 16v4\"/></svg>",
"wbc-count-normal-range-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"3.4\"/><circle cx=\"8\" cy=\"8.5\" r=\"1\"/><circle cx=\"16\" cy=\"9\" r=\"1\"/><circle cx=\"15.5\" cy=\"15.5\" r=\"1\"/></svg>",
"screen-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"13\" rx=\"1.6\"/><path d=\"M3 9.3h18M3 13.7h18M9 5v13M15 5v13\"/></svg>",
"platelet-count-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"9\" r=\"3.6\"/><circle cx=\"16.5\" cy=\"7.5\" r=\"2.4\"/><circle cx=\"15\" cy=\"15.5\" r=\"3.2\"/><circle cx=\"7.5\" cy=\"17\" r=\"1.8\"/></svg>",
"keyboard-tester-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 13h.01M18 13h.01M9 15.8h6\"/></svg>"
,
"reorder-pdf-pages-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"8\" height=\"16\" rx=\"1.4\"/><rect x=\"13\" y=\"4\" width=\"8\" height=\"16\" rx=\"1.4\"/><path d=\"M7 9v6M5.2 11L7 9l1.8 2M17 15V9M15.2 13L17 15l1.8-2\"/></svg>",
"add-watermark-to-pdf-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4\"/><path d=\"M8.5 16.5l7-7M8.5 12.5h.01M15.5 16.5h.01\"/></svg>"
,
"anemia-hemoglobin-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3.5c3 4.2 6 7.6 6 11a6 6 0 1 1-12 0c0-3.4 3-6.8 6-11z\"/><path d=\"M9.5 14.5h5\"/></svg>",
"check-keyboard-keys-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M7 13l2 2 4-4.5\"/></svg>",
"hba1c-to-blood-sugar-converter":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 8h13M14 4.5L17.5 8 14 11.5\"/><path d=\"M20 16H7M10 12.5L6.5 16l3.5 3.5\"/></svg>",
"mouse-click-test-cps":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"3\" width=\"10\" height=\"18\" rx=\"5\"/><path d=\"M12 6.5v4\"/><path d=\"M4 5l-1.5-2M20 5l1.5-2\"/></svg>",
"a1c-calculator-estimated-average-glucose":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7v5l3.5 2\"/><path d=\"M12 3.5v2\"/></svg>"
,
'ai-token-counter':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 5h22v15H15l-6.5 5.5V20H5z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><rect x=\"8.5\" y=\"9\" width=\"4.6\" height=\"7\" rx=\"1.4\" fill=\"#f59e0b\"/><rect x=\"14.7\" y=\"9\" width=\"4.6\" height=\"7\" rx=\"1.4\" fill=\"#e4572e\"/><rect x=\"20.9\" y=\"9\" width=\"4.6\" height=\"7\" rx=\"1.4\" fill=\"#2f857c\"/><path d=\"M10.8 11.2v2.6M17 11.2v2.6M23.2 11.2v2.6\" stroke=\"#ffffff\" stroke-width=\"1.9\" stroke-linecap=\"round\"/></svg>",
"tokens-to-words-converter":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"7\" width=\"11\" height=\"11\" rx=\"2.5\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><rect x=\"17.5\" y=\"7\" width=\"11\" height=\"11\" rx=\"2.5\" fill=\"#2f857c\" stroke=\"#276749\" stroke-width=\"2\"/><path d=\"M9 10.5v5M20.5 15.5c1.5-3.5 3.5-3.5 5 0\" stroke=\"#ffffff\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M8 24.5h16M20.5 21.5l3.5 3-3.5 3\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"ai-api-pricing-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"18\" height=\"18\" rx=\"4\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M12 3.5V7M20 3.5V7M12 25v3.5M20 25v3.5M3.5 12H7M3.5 20H7M25 12h3.5M25 20h3.5\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><text x=\"16\" y=\"20.5\" font-size=\"12\" font-weight=\"700\" fill=\"#e4572e\" text-anchor=\"middle\">$</text></svg>",
"chatgpt-token-counter":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 4.5h22v15H14l-6.5 5.5v-5.5H5z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><circle cx=\"11\" cy=\"12\" r=\"3\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><circle cx=\"18.5\" cy=\"12\" r=\"3\" fill=\"#2f857c\" stroke=\"#276749\" stroke-width=\"2\"/><circle cx=\"25\" cy=\"12\" r=\"2.2\" fill=\"#c22e4a\" stroke=\"#9e243c\" stroke-width=\"1.8\"/><path d=\"M11 10.2v3.6M18.5 10.2v3.6M25 10.6v2.8\" stroke=\"#ffffff\" stroke-width=\"2\" stroke-linecap=\"round\"/><rect x=\"17\" y=\"22.5\" width=\"12\" height=\"6.5\" rx=\"2.2\" fill=\"#e4572e\"/><text x=\"23\" y=\"27.2\" font-size=\"5.6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">123</text></svg>"
,
"multi-touch-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"7\" cy=\"8\" r=\"3\"/><circle cx=\"16.5\" cy=\"6.5\" r=\"2.4\"/><circle cx=\"15\" cy=\"15.5\" r=\"3.4\"/><path d=\"M7 15v4M4 21h16\"/></svg>",
"hemoglobin-a1c-converter-mmol-mol":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3.5c3 4.2 6 7.6 6 11a6 6 0 1 1-12 0c0-3.4 3-6.8 6-11z\"/><path d=\"M8.5 13.5h2l1.2-2.4 1.6 4 1.2-1.6h1\"/></svg>",
"controller-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6.5 8h11a4.5 4.5 0 0 1 4.4 5.6l-.7 2.6a2.6 2.6 0 0 1-4.4 1.3L15 15.5H9l-1.8 2a2.6 2.6 0 0 1-4.4-1.3l-.7-2.6A4.5 4.5 0 0 1 6.5 8z\"/><path d=\"M7.5 11v3M6 12.5h3\"/><circle cx=\"16\" cy=\"11\" r=\".6\" fill=\"currentColor\"/><circle cx=\"18.2\" cy=\"13.2\" r=\".6\" fill=\"currentColor\"/></svg>",
"blood-sugar-converter-mg-dl-to-mmol":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h12M13 3.8L16.2 7 13 10.2\"/><path d=\"M20 17H8M11 13.8L7.8 17 11 20.2\"/><circle cx=\"19\" cy=\"6\" r=\"1.6\"/></svg>",
"printer-test-page":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 8V3.5h10V8\"/><rect x=\"3.5\" y=\"8\" width=\"17\" height=\"8\" rx=\"2\"/><path d=\"M7 13.5h10v7H7z\"/><path d=\"M9.5 17h5M9.5 19.5h3.5\"/><circle cx=\"17.5\" cy=\"11\" r=\".7\" fill=\"currentColor\"/></svg>"
,
"pdf-to-png-converter-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3.5h8L19 8.5v12H6z\"/><path d=\"M14 3.5v5h5\"/><rect x=\"9\" y=\"12\" width=\"7\" height=\"5.5\" rx=\"1\"/><circle cx=\"11\" cy=\"14\" r=\".7\" fill=\"currentColor\"/><path d=\"M9 17.5l2-2 1.6 1.6L14.5 15 16 17.5\"/></svg>",
"crop-pdf-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 3v13a2 2 0 0 0 2 2h12\"/><path d=\"M3 7h13a2 2 0 0 1 2 2v12\"/><path d=\"M9.5 9.5h7v7h-7z\"/></svg>",
"extract-images-from-pdf-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"13\" height=\"14\" rx=\"2\"/><circle cx=\"8\" cy=\"10\" r=\"1.6\"/><path d=\"M3.5 17l4.5-4 3 3 2.5-2.5 3 3\"/><path d=\"M17.5 8.5h3M19 7v3M17.5 15.5h3M19 14v3\"/></svg>",
"passport-photo-maker-2x2-inch":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"6\" y=\"3.5\" width=\"20\" height=\"25\" rx=\"2.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><circle cx=\"16\" cy=\"13\" r=\"4.5\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\"/><path d=\"M8.5 25.5c1.5-4 4.2-6 7.5-6s6 2 7.5 6\" fill=\"#2f857c26\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M6 8.5h20M6 21h20\" stroke=\"#e4572e\" stroke-width=\"1.8\" stroke-dasharray=\"3 2.5\"/></svg>",
"resize-image-for-whatsapp-dp":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12.5\" fill=\"#14b8a626\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-dasharray=\"4.5 3\"/><circle cx=\"16\" cy=\"12.5\" r=\"4.3\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\"/><path d=\"M7.5 25.5c1.8-4.2 4.8-6.3 8.5-6.3s6.7 2.1 8.5 6.3\" fill=\"#2f857c26\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M3.5 3.5 8 8M3.5 8V3.5H8M28.5 28.5 24 24M28.5 24v4.5H24\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"
,
"context-window-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"25\" height=\"22\" rx=\"3\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M3.5 11h25\" stroke=\"#7a5aa6\" stroke-width=\"2.2\"/><circle cx=\"7.5\" cy=\"8\" r=\"1.5\" fill=\"#e4572e\"/><circle cx=\"12\" cy=\"8\" r=\"1.5\" fill=\"#d97706\"/><circle cx=\"16.5\" cy=\"8\" r=\"1.5\" fill=\"#2f857c\"/><rect x=\"7\" y=\"14.5\" width=\"6\" height=\"3.4\" rx=\"1\" fill=\"#2f857c\"/><rect x=\"14.5\" y=\"14.5\" width=\"6\" height=\"3.4\" rx=\"1\" fill=\"#d97706\"/><rect x=\"7\" y=\"20\" width=\"6\" height=\"3.4\" rx=\"1\" fill=\"#c22e4a\"/><rect x=\"14.5\" y=\"20\" width=\"6\" height=\"3.4\" rx=\"1\" fill=\"#ffffff\" fill-opacity=\"0.4\" stroke=\"#7a5aa6\" stroke-width=\"1.7\"/><path d=\"M23.5 20.5h3M25 19l1.8 1.7L25 22.4\" stroke=\"#e4572e\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"claude-token-counter":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 5.5h16v10H10l-6 4z\"/><path d=\"M7.5 10c1.2-1.4 2.3-1.4 3.5 0s2.3 1.4 3.5 0 2-1.2 2.5-.4\"/><path d=\"M7.5 13h6\"/></svg>"
,
"ai-subscription-comparison":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"6\" width=\"8.4\" height=\"12\" rx=\"2\"/><rect x=\"12.8\" y=\"6\" width=\"8.4\" height=\"12\" rx=\"2\"/><path d=\"M5.4 10h3.2M5.4 13.4h2.1M15.4 10h3.2M15.4 13.4h2.1\"/><path d=\"M10.2 3.4h3.6\"/></svg>",
"ai-image-generation-cost-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"15\" rx=\"2.5\"/><circle cx=\"8.2\" cy=\"9.3\" r=\"1.7\"/><path d=\"M3.6 17.6l4.6-4.4 3.4 3 3.2-2.8 5.6 4.2\"/><circle cx=\"18.6\" cy=\"18.6\" r=\"3.1\"/><path d=\"M18.6 16.7v3.8M17.5 17.6h2.2M17.5 19.4h2.2\"/></svg>"
,
'bitcoin-wallet-address-validator':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"14.5\" cy=\"15.5\" r=\"11\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.4\"/><text x=\"14.5\" y=\"21.5\" font-size=\"15\" font-weight=\"700\" fill=\"#d97706\" text-anchor=\"middle\">₿</text><circle cx=\"24\" cy=\"24\" r=\"6\" fill=\"#e4572e\" stroke=\"#c2410c\" stroke-width=\"2\"/><path d=\"M21.2 24.1l2 2 3.6-4\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
'subnet-calculator':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 13 7.5 8M16 13l8.5-5M16 19l-8.5 5M16 19l8.5 5M16 12.5v7\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"6\" cy=\"7\" r=\"3.6\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><circle cx=\"26\" cy=\"7\" r=\"3.6\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.2\"/><circle cx=\"6\" cy=\"25\" r=\"3.6\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.2\"/><circle cx=\"26\" cy=\"25\" r=\"3.6\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.2\"/><circle cx=\"16\" cy=\"16\" r=\"4.4\" fill=\"#e4572e\" stroke=\"#c2410c\" stroke-width=\"2\"/></svg>"
,
'check-if-pdf-was-edited':"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M7 3.5h9l5.5 5.5v19.5H7z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M16 3.5V9h5.5M10.5 14h6M10.5 18h4\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"20\" cy=\"20\" r=\"6.5\" fill=\"#ffffff\" fill-opacity=\"0.4\" stroke=\"#e4572e\" stroke-width=\"2.6\"/><path d=\"M16.3 20h1.9l1.5-2.6 1.9 4.2 1.4-1.6h1.7\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M24.8 24.8 29 29\" stroke=\"#e4572e\" stroke-width=\"2.8\" stroke-linecap=\"round\"/></svg>"
,
"mean-arterial-pressure-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12h4l2-5 3 10 2.5-5H21\"/><circle cx=\"12\" cy=\"12\" r=\"9.2\"/></svg>",
"color-printer-test-page":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 8V3.5h10V8\"/><rect x=\"3.5\" y=\"8\" width=\"17\" height=\"8\" rx=\"2\"/><path d=\"M7 13.5h10v7H7z\"/><circle cx=\"9.5\" cy=\"17\" r=\"1.1\"/><circle cx=\"13\" cy=\"17\" r=\"1.1\"/><circle cx=\"16.5\" cy=\"17\" r=\"1.1\"/></svg>",
"pulse-pressure-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 18V6M4 18h16\"/><path d=\"M7 15l3.5-6 3 3L17 7\"/><circle cx=\"17\" cy=\"7\" r=\"1.2\"/></svg>",
"device-info-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2\"/><path d=\"M10.5 18.8h3\"/><circle cx=\"12\" cy=\"9\" r=\"2.6\"/><path d=\"M12 13.5v2\"/></svg>",
"blood-pressure-chart-by-age-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20V4\"/><path d=\"M4 20h16\"/><rect x=\"7\" y=\"13\" width=\"2.6\" height=\"7\"/><rect x=\"11\" y=\"10\" width=\"2.6\" height=\"10\"/><rect x=\"15\" y=\"6.5\" width=\"2.6\" height=\"13.5\"/></svg>"
,
"avif-to-jpg":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"7\" width=\"11.5\" height=\"14\" rx=\"2.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.2\"/><path d=\"M3 11h11.5M3 17h11.5M6.8 7v14M10.7 7v14\" stroke=\"#7a5aa6\" stroke-width=\"1.7\"/><path d=\"M15.5 14h2.5M16.8 11.4l2.6 2.6-2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20\" y=\"7\" width=\"9.5\" height=\"14\" rx=\"2.5\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><circle cx=\"23.2\" cy=\"11.5\" r=\"1.7\" fill=\"#f59e0b\"/><path d=\"M21 19l3-3.2 2.2 2.2 1.6-1.6 1.2 1.2\" stroke=\"#0f766e\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"3.5\" y=\"23.5\" width=\"11\" height=\"6\" rx=\"2\" fill=\"#7a5aa6\"/><text x=\"9\" y=\"28\" font-size=\"5\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">AVIF</text><rect x=\"19.5\" y=\"23.5\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#e4572e\"/><text x=\"24.5\" y=\"28\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">JPG</text></svg>",
"image-to-pdf":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"13\" height=\"11\" rx=\"2\"/><circle cx=\"8\" cy=\"8.5\" r=\"1.6\"/><path d=\"M4 13l4-3 3 2.5 2.5-2\"/><path d=\"M13 20.5h8M17 16.5v8\"/></svg>",
"png-to-jpg":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"6\" width=\"11\" height=\"14\" rx=\"2\" fill=\"#ffffff\" fill-opacity=\"0.35\" stroke=\"#7a5aa6\" stroke-width=\"2.2\"/><path d=\"M3.5 10.7h11M3.5 15.3h11M7.2 6v14M10.8 6v14\" stroke=\"#7a5aa6\" stroke-width=\"1.6\"/><rect x=\"3.5\" y=\"6\" width=\"3.7\" height=\"4.7\" fill=\"#a855f7\" fill-opacity=\"0.45\"/><rect x=\"10.8\" y=\"10.7\" width=\"3.7\" height=\"4.6\" fill=\"#a855f7\" fill-opacity=\"0.45\"/><rect x=\"7.2\" y=\"15.3\" width=\"3.6\" height=\"4.7\" fill=\"#a855f7\" fill-opacity=\"0.45\"/><path d=\"M16 13h2.5M17.3 10.4l2.6 2.6-2.6 2.6\" stroke=\"#e4572e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20.5\" y=\"6\" width=\"9\" height=\"14\" rx=\"2\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.2\"/><circle cx=\"23.5\" cy=\"10.5\" r=\"1.7\" fill=\"#f59e0b\"/><path d=\"M21.3 18l3-3.2 2.2 2.2 1.5-1.5 1 1\" stroke=\"#b45309\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"3.5\" y=\"23\" width=\"11\" height=\"6\" rx=\"2\" fill=\"#7a5aa6\"/><text x=\"9\" y=\"27.5\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">PNG</text><rect x=\"19.5\" y=\"23\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#e4572e\"/><text x=\"24.5\" y=\"27.5\" font-size=\"5.4\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">JPG</text></svg>",
"loan-payoff-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 19V6M4 19h16\"/><path d=\"M6 15c4 0 4-8 8-8h4\"/><path d=\"M15 4.5L18.5 7 15 9.5\"/><circle cx=\"6\" cy=\"15\" r=\"1.2\"/></svg>",
"pension-calculator-uk":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 4a11 11 0 0 1 11 11c-2.2-1.8-4.4-1.8-6.6 0-1.5-1.6-3-1.6-4.4 0-1.4-1.6-2.9-1.6-4.4 0-2.2-1.8-4.4-1.8-6.6 0A11 11 0 0 1 16 4z\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M16 4v16a3.5 3.5 0 0 1-7 0\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"24.5\" r=\"6\" fill=\"#e4572e\"/><text x=\"24\" y=\"28.3\" font-size=\"9\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">£</text></svg>",
"ldl-cholesterol-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3c3.2 4.1 6 7.6 6 11a6 6 0 1 1-12 0c0-3.4 2.8-6.9 6-11z\"/><path d=\"M8.5 14.5h2l1.2-2.4 1.6 4 1.2-1.6h1\"/></svg>",
"screen-resolution-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"12.5\" rx=\"2\"/><path d=\"M6 14l8.5-6.5M6 10.5v3.5h3.5M14.5 7.5H18V11\"/><path d=\"M9.5 20.5h5M12 17v3.5\"/></svg>",
"creatinine-clearance-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15.5 3.5c-4.8 0-8 3.9-8 8.5s3.2 8.5 8 8.5c2.9 0 5-1.7 5-4 0-1.9-1.3-2.9-3-3.7 1.7-.8 3-1.9 3-3.8 0-2.3-2.1-5.5-5-5.5z\"/><path d=\"M12 9.5v5M9.8 12h4.4\"/></svg>",
"refresh-rate-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 12a8 8 0 1 1-2.3-5.6\"/><path d=\"M20.5 3.5v4h-4\"/><path d=\"M7.5 15.5l2.5-6 2 4 2-3 2.5 5\"/></svg>",
"vitamin-d-level-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><path d=\"M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2L17 7M7 17l-1.8 1.8\"/></svg>",
"fps-test-online":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"25\" height=\"18\" rx=\"3\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><path d=\"M13 10.5l7 3.5-7 3.5z\" fill=\"#e4572e\"/><path d=\"M6.5 9v10M9.5 11v6\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M11 27.5h10M16 23v4.5\" stroke=\"#276749\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>",
"vitamin-b12-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"5\" y=\"11\" width=\"22\" height=\"10\" rx=\"5\" transform=\"rotate(-35 16 16)\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><path d=\"M12.5 9.5l7 7\" stroke=\"#d97706\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"23.5\" cy=\"23.5\" r=\"2.2\" fill=\"#2f857c\"/><circle cx=\"8.5\" cy=\"24\" r=\"1.7\" fill=\"#d97706\"/></svg>",
"battery-test-online-laptop":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"10\" width=\"23\" height=\"12\" rx=\"3\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><path d=\"M29 14v4\" stroke=\"#276749\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><rect x=\"6\" y=\"13\" width=\"11\" height=\"6\" rx=\"1.5\" fill=\"#d97706\"/><path d=\"M20.5 11.5l-3.2 5h3l-2.3 4.5 5-6h-3.2z\" fill=\"#e4572e\"/></svg>",
"iron-ferritin-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M9 4v10a7 7 0 0 0 14 0V4\" fill=\"none\" stroke=\"#8a3324\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M9 4h5M18 4h5\" stroke=\"#2f857c\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M16 19c1.8 2.3 3.2 4 3.2 5.8a3.2 3.2 0 1 1-6.4 0C12.8 23 14.2 21.3 16 19z\" fill=\"#e4572e\"/></svg>",
"double-click-test-mouse":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"10\" y=\"9\" width=\"13\" height=\"19\" rx=\"6.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M16.5 9v7\" stroke=\"#7a5aa6\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"13.2\" cy=\"13\" r=\"1.9\" fill=\"#e4572e\"/><path d=\"M6 5.5a7 7 0 0 1 4-2.6M3.8 9a10.5 10.5 0 0 1 3.4-4.4\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M24 4.5l1.8 3.4M27 7.5l-3.6 1.2\" stroke=\"#e4572e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"freelance-rate-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"4\" y=\"7\" width=\"24\" height=\"17\" rx=\"3\" fill=\"#d9770626\" stroke=\"#b45309\" stroke-width=\"2.3\"/><path d=\"M12 7V5.5A2.5 2.5 0 0 1 14.5 3h3A2.5 2.5 0 0 1 20 5.5V7M4 14h24\" stroke=\"#b45309\" stroke-width=\"2.3\"/><circle cx=\"16\" cy=\"19\" r=\"3.4\" fill=\"#e4572e\"/><path d=\"M16 17.2v3.6M14.8 18.2h2.4\" stroke=\"#fff7ed\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
"overtime-pay-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"14\" cy=\"17\" r=\"10\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><path d=\"M14 11v6l4.5 2.5\" stroke=\"#276749\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M11 3.5h6M14 3.5V7\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"24.5\" cy=\"24.5\" r=\"4.5\" fill=\"#e4572e\"/><path d=\"M24.5 22.2v4.6M23.3 23.4h2.4\" stroke=\"#fff7ed\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></svg>",
"inflation-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 26V16M12 26V11M19 26V7\" stroke=\"#2f857c\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M4 13l8-5 6 3 8-7\" stroke=\"#e4572e\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M21 4h5.5v5.5\" stroke=\"#e4572e\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3 28.5h26\" stroke=\"#b45309\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>",
"business-days-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"4\" y=\"6\" width=\"24\" height=\"22\" rx=\"3\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M4 12h24M10 3.5V8M22 3.5V8\" stroke=\"#7a5aa6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M8.5 17h4M14 17h4M19.5 17h4M8.5 22.5h4M14 22.5h4\" stroke=\"#2f857c\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"21.5\" cy=\"22.5\" r=\"2.4\" fill=\"#e4572e\"/></svg>",
"water-intake-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 3.5c4.5 5.8 8 10.4 8 15a8 8 0 1 1-16 0c0-4.6 3.5-9.2 8-15z\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><path d=\"M9.5 19.5c2.2-1.6 4.3-1.6 6.5 0s4.3 1.6 6.5 0\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"13\" cy=\"14\" r=\"1.8\" fill=\"#e4572e\"/></svg>",
"uric-acid-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M11 4h10M13 4v7.5L7.5 25a3 3 0 0 0 2.7 4.5h11.6A3 3 0 0 0 24.5 25L19 11.5V4\" fill=\"#d9770626\" stroke=\"#b45309\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M9.8 20h12.4l2 4.6a2 2 0 0 1-1.8 2.9H9.6a2 2 0 0 1-1.8-2.9z\" fill=\"#e4572e\"/><circle cx=\"14\" cy=\"23.5\" r=\"1.3\" fill=\"#fff7ed\"/><circle cx=\"19\" cy=\"25\" r=\"1\" fill=\"#2f857c\"/></svg>",
"scroll-wheel-test":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"10\" y=\"4\" width=\"12\" height=\"24\" rx=\"6\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><rect x=\"14.2\" y=\"8\" width=\"3.6\" height=\"7\" rx=\"1.8\" fill=\"#e4572e\"/><path d=\"M16 18.5v4M13.8 20.8L16 23l2.2-2.2\" stroke=\"#2f857c\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M5 10l2.5-2.5M27 10l-2.5-2.5\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"bilirubin-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 12c4-4.5 9-6.5 11-6.5S23 7.5 27 12c-4 4.5-9 6.5-11 6.5S9 16.5 5 12z\" fill=\"#d9770626\" stroke=\"#b45309\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><circle cx=\"16\" cy=\"12\" r=\"3.6\" fill=\"#e4572e\"/><path d=\"M16 21c1.9 2.4 3.4 4.2 3.4 6.1a3.4 3.4 0 1 1-6.8 0c0-1.9 1.5-3.7 3.4-6.1z\" fill=\"#d97706\"/></svg>",
"key-rollover-test":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"9\" width=\"26\" height=\"15\" rx=\"3\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><rect x=\"6\" y=\"12.5\" width=\"5\" height=\"5\" rx=\"1.2\" fill=\"#e4572e\"/><rect x=\"13.5\" y=\"12.5\" width=\"5\" height=\"5\" rx=\"1.2\" fill=\"#d97706\"/><rect x=\"21\" y=\"12.5\" width=\"5\" height=\"5\" rx=\"1.2\" fill=\"#7a5aa6\"/><path d=\"M8 21h16\" stroke=\"#276749\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
"crp-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 4c4.2 5.4 7.5 9.7 7.5 14a7.5 7.5 0 1 1-15 0C8.5 13.7 11.8 9.4 16 4z\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M11 19h3l1.6-3.4 2.4 5.4 1.6-2h2.4\" stroke=\"#e4572e\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"1099-tax-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M8 3.5h16v25l-2.7-2-2.6 2-2.7-2-2.7 2-2.6-2-2.7 2z\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><text x=\"16\" y=\"15\" font-size=\"7.5\" font-weight=\"700\" fill=\"#e4572e\" text-anchor=\"middle\">1099</text><path d=\"M11.5 19.5h9M11.5 23.5h6\" stroke=\"#0f766e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"daily-calorie-calculator-for-weight-loss":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M16 3c1 5-5.5 7.5-5.5 13a8.5 8.5 0 0 0 17 0c0-3.2-1.6-5.6-3.4-7.8-.6 1.8-1.6 3-3 3.8.8-3.4-1.4-7-5.1-9z\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\" stroke-linejoin=\"round\" transform=\"translate(-3 1)\"/><path d=\"M16.5 12.5c1.6 2 3.2 3.8 3.2 6a3.6 3.6 0 1 1-7.2 0c0-2.2 1.8-4.2 4-6z\" fill=\"#e4572e\"/><path d=\"M4 28.5h6l2-3.5 3 5.5 2-2h11\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"glp-1-weight-loss-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"12.5\" y=\"3.5\" width=\"7\" height=\"17\" rx=\"3.5\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" transform=\"rotate(35 16 12)\"/><path d=\"M21.5 21.5 27 27M24 24l3 3\" stroke=\"#d97706\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M4 27.5h7l2.5-4 3 6 2.5-2h9\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"8\" r=\"3\" fill=\"#e4572e\"/></svg>",
"protein-intake-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"17\" rx=\"10\" ry=\"12\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.3\"/><circle cx=\"16\" cy=\"19\" r=\"5\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"2\"/><path d=\"M6 8.5c3-2.5 6.5-3.5 10-3.5s7 1 10 3.5\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
"50-30-20-budget-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M16 4v12h12a12 12 0 0 0-12-12z\" fill=\"#e4572e\"/><path d=\"M16 16 7.5 24.5A12 12 0 0 0 28 16z\" fill=\"#d97706\" fill-opacity=\"0.55\"/><path d=\"M16 16V4M16 16h12M16 16l-8.5 8.5\" stroke=\"#0f766e\" stroke-width=\"2.2\"/></svg>",
"microphone-test-online-free-no-download":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"12\" y=\"3\" width=\"8\" height=\"15\" rx=\"4\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><path d=\"M8 14a8 8 0 0 0 16 0M16 22v5M11 27h10\" stroke=\"#276749\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"10.5\" r=\"2.6\" fill=\"#e4572e\"/><path d=\"M25.5 6.5a7 7 0 0 1 0 8M6.5 6.5a7 7 0 0 0 0 8\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"psa-normal-range-by-age":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#7a5aa626\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M16 16 21 9\" stroke=\"#e4572e\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"16\" r=\"2.4\" fill=\"#2f857c\"/><path d=\"M8 22a10 10 0 0 1 3-8M24 22a10 10 0 0 0-3-8\" stroke=\"#d97706\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"webcam-test-online-free-no-signup":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"9\" width=\"19\" height=\"14\" rx=\"3\" fill=\"#2f857c26\" stroke=\"#276749\" stroke-width=\"2.3\"/><path d=\"M22 14l7-3.5v11L22 18\" fill=\"#d9770626\" stroke=\"#b45309\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><circle cx=\"12.5\" cy=\"16\" r=\"3.6\" fill=\"#e4572e\"/><circle cx=\"12.5\" cy=\"16\" r=\"1.4\" fill=\"#fff7ed\"/></svg>",
"calcium-normal-range-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M9 5a4 4 0 1 1 5 5l4 4a4 4 0 1 1 5 5 4 4 0 1 1-5-5l-4-4a4 4 0 1 1-5-5z\" fill=\"#f59e0b26\" stroke=\"#b45309\" stroke-width=\"2.3\" stroke-linejoin=\"round\" transform=\"translate(0 1)\"/><circle cx=\"16\" cy=\"16\" r=\"2.6\" fill=\"#e4572e\"/><path d=\"M24 6v6M21 9h6\" stroke=\"#2f857c\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>",
"speaker-test-stereo-left-right-online":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 13v6h4l6 5V8l-6 5z\" fill=\"#7a5aa626\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M19 11a7 7 0 0 1 0 10M22.5 8a11 11 0 0 1 0 16\" stroke=\"#e4572e\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><path d=\"M6 27h9M17 27h9\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
"savings-goal-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"17\" r=\"10\" fill=\"#f59e0b26\" stroke=\"#b45309\" stroke-width=\"2.3\"/><circle cx=\"16\" cy=\"17\" r=\"5.5\" fill=\"#ffffff\" fill-opacity=\"0.45\" stroke=\"#d97706\" stroke-width=\"2.1\"/><circle cx=\"16\" cy=\"17\" r=\"1.9\" fill=\"#e4572e\"/><path d=\"M16 3v5M13.5 5.5 16 8l2.5-2.5\" stroke=\"#2f857c\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
"roth-ira-calculator":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6 27c2-8 6-13 12-16-1 7-4 12-9 15\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M6 27c4-1 9-5 12-11\" stroke=\"#0f766e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M20 5l6 6M26 5v6h-6\" stroke=\"#e4572e\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"9\" cy=\"9\" r=\"3.4\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2.2\"/><text x=\"9\" y=\"12\" font-size=\"7\" font-weight=\"700\" fill=\"#b45309\" text-anchor=\"middle\">$</text></svg>",
"email-header-analyzer":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"8\" width=\"26\" height=\"17\" rx=\"3\" fill=\"#a855f726\" stroke=\"#7a5aa6\" stroke-width=\"2.3\"/><path d=\"M4 10l12 9 12-9\" fill=\"none\" stroke=\"#7a5aa6\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><circle cx=\"24\" cy=\"7\" r=\"5\" fill=\"#ffffff\" fill-opacity=\"0.75\" stroke=\"#e4572e\" stroke-width=\"2.3\"/><path d=\"M27.5 10.5 30 13\" stroke=\"#e4572e\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M22 7h4\" stroke=\"#2f857c\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
"ai-metadata-checker":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"5\" y=\"5\" width=\"18\" height=\"22\" rx=\"3\" fill=\"#f43f5e26\" stroke=\"#c22e4a\" stroke-width=\"2.3\"/><circle cx=\"11\" cy=\"12\" r=\"2.4\" fill=\"#f59e0b\"/><path d=\"M6.5 23l5-5 3.5 3.5L18 18l3.5 3.5\" fill=\"none\" stroke=\"#c22e4a\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"19\" y=\"19\" width=\"10\" height=\"8\" rx=\"2\" fill=\"#7a5aa6\"/><text x=\"24\" y=\"25\" font-size=\"5.6\" font-weight=\"700\" fill=\"#ffffff\" text-anchor=\"middle\">AI</text></svg>",
"exif-viewer-online":"<svg viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\"><rect x=\"3\" y=\"8\" width=\"26\" height=\"18\" rx=\"3\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\"/><path d=\"M10 8l2-3h8l2 3\" fill=\"#14b8a626\" stroke=\"#0f766e\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><circle cx=\"16\" cy=\"17\" r=\"5\" fill=\"#ffffff\" fill-opacity=\"0.45\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><circle cx=\"16\" cy=\"17\" r=\"2\" fill=\"#e4572e\"/><path d=\"M24.5 4.5c1.8 1.8 1.8 4 0 5.6L22 12.6l-2.5-2.5c-1.8-1.6-1.8-3.8 0-5.6 1.4-1.4 3.6-1.4 5 0z\" fill=\"#f59e0b26\" stroke=\"#d97706\" stroke-width=\"2\" stroke-linejoin=\"round\" transform=\"translate(2 -1) scale(0.85)\"/></svg>"
};
/* Colourful card icons (11 Dec 2026, Zain): every tool gets its own solid
   colour from this controlled palette (white glyph, contrast >= 4.6:1 on
   every colour), assigned in homepage display order so no neighbouring
   cards share a colour. A new tool MUST add its entry here (and its unique
   TOOL_ICON above) on day one; toolColor() only falls back to a hashed
   palette colour so a forgotten entry still renders coloured, never
   blue-on-soft-blue. */
var TOOL_COLOR_PALETTE=['#a63a2c','#bc3f21','#2e7d64','#7a5aa6','#b45a2d','#35707e','#b04a72','#6a8a3f','#6658b8','#a9742c','#2f857c','#6b4a8a','#b83a52','#3a7d8c'];
var TOOL_COLOR={
'compress-pdf':'#b45a2d',
'reduce-pdf-500kb':'#6a8a3f',
'compress-pdf-200kb':'#2e7d64',
'compress-pdf-50kb':'#7a5aa6',
'jpg-to-pdf':'#b45a2d',
'pdf-to-word':'#35707e',
'pdf-to-excel':'#b04a72',
'word-to-pdf':'#bc3f21',
'pdf-table-to-excel':'#6658b8',
'pdf-to-jpg':'#a9742c',
'handwritten-pdf-to-word':'#2f857c',
'pdf-to-pptx':'#6b4a8a',
'merge-pdf':'#b83a52',
'extract-pages':'#3a7d8c',
'unlock-pdf':'#a63a2c',
'rotate-pdf':'#bc3f21',
'add-page-numbers':'#2e7d64',
'protect-pdf':'#7a5aa6',
'delete-pages':'#b45a2d',
'sign-pdf':'#35707e',
'redact-pdf':'#b04a72',
'split-pdf-by-size':'#6a8a3f',
'compress-image':'#6658b8',
'compress-png-100kb':'#a9742c',
'compress-image-20kb':'#2f857c',
'compress-image-50kb':'#6b4a8a',
'compress-image-200kb':'#b83a52',
'passport-photo':'#3a7d8c',
'resize-instagram':'#a63a2c',
'heic-to-jpg':'#bc3f21',
'webp-to-jpg':'#2e7d64',
'remove-background':'#7a5aa6',
'loan-emi':'#a63a2c',
'credit-card-payoff':'#35707e',
'student-loan-payoff':'#b04a72',
'debt-payoff-snowball':'#6a8a3f',
'car-loan':'#6658b8',
'mortgage-affordability':'#a9742c',
'rent-vs-buy':'#2f857c',
'mortgage-refinance':'#6b4a8a',
'profit-margin-calculator':'#b83a52',
'paycheck-calculator':'#3a7d8c',
'salary-take-home-uk':'#a63a2c',
'income-tax-calculator':'#bc3f21',
'sales-tax-calculator':'#2e7d64',
'hourly-wage-to-salary-calculator':'#7a5aa6',
'simple-interest':'#b45a2d',
'retirement-calculator':'#35707e',
'401k-calculator':'#b04a72',
'roi-calculator':'#6a8a3f',
'investment-calculator':'#6658b8',
'final-grade-calculator':'#a9742c',
'high-school-gpa-calculator':'#2f857c',
'bmr-calculator':'#6b4a8a',
'tdee-calculator':'#b83a52',
'weeks-pregnant-calculator':'#3a7d8c',
'pregnancy-due-date':'#a63a2c',
'ovulation-calculator':'#bc3f21',
'period-calculator':'#2e7d64',
'sleep-calculator':'#7a5aa6',
'running-pace-calculator':'#b45a2d',
'percentage-decrease':'#35707e',
'extract-text-scanned-pdf':'#b04a72',
'remove-duplicate-lines':'#6a8a3f',
'character-counter':'#6658b8',
'image-to-text':'#a9742c',
'work-hours-calculator':'#2f857c',
'keyboard-test-online':'#6658b8',
'cbc-report-normal-range-checker':'#a63a2c',
'dead-pixel-test-online':'#35707e',
'blood-pressure-checker-by-age':'#b04a72',
'mouse-test-online':'#b45a2d',
"microphone-test-online":"#2e7d64",
"webcam-test-online":"#7a5aa6",
"fasting-blood-sugar-normal-range-checker":"#2f857c",
"touch-screen-test-online":"#bc3f21",
"speaker-test-online-left-right":"#a9742c",
"split-bill-calculator":"#2e7d64",
"merge-pdf-for-visa-application":"#6658b8",
"split-pdf-every-page-online-free":"#b04a72",
"headphone-test-online":"#35707e",
"hba1c-calculator-average-blood-sugar":"#b83a52",
"gamepad-test-online":"#6658b8",
"blood-pressure-category-calculator":"#a63a2c",
"clicks-per-second-test":"#2e7d64",
"hemoglobin-normal-range-checker":"#b83a52",
"lipid-profile-normal-range-checker":"#2e7d64",
"egfr-calculator-creatinine":"#6658b8",
"thyroid-tsh-normal-range-checker":"#b45a2d",
"liver-function-test-normal-range-checker":"#35707e",
"compress-pdf-1mb":"#a63a2c",
"resize-linkedin":"#2f857c",
"heart-rate-zone-calculator":"#b83a52",
"ev-charging-cost-calculator":"#6a8a3f",
"jpg-to-webp":"#7a5aa6",
"responsive-design-tester-online":"#35707e",
"screen-size-tester-online":"#b45a2d",
"website-screen-resolution-tester":"#6658b8",
"viewport-size-checker-online":"#2e7d64",
"tv-screen-size-calculator":"#a63a2c",
"act-score-calculator":"#8a5aa6",
"quadratic-equation-solver":"#2f7d8c",
"heic-to-png-converter":"#b85c38",
"solar-panel-savings-calculator":"#c98a1b",
"pythagorean-theorem-calculator":"#5a7d3c",
"monitor-test-online":"#3c6e91",
"wbc-count-normal-range-calculator":"#7a4a8c",
"screen-test-online":"#2e7d6b",
"platelet-count-normal-range-checker":"#b04a5a",
"keyboard-tester-online-free":"#8a6d1f",
"reorder-pdf-pages-online-free":"#8c5a2e",
"add-watermark-to-pdf-online-free":"#6b4a8c",
"anemia-hemoglobin-checker":"#a83232",
"check-keyboard-keys-online":"#4a6b8a",
"hba1c-to-blood-sugar-converter":"#2e7d5b",
"mouse-click-test-cps":"#7a5a1f",
"a1c-calculator-estimated-average-glucose":"#8c4a6b",
"ai-token-counter":"#c65a2e",
"tokens-to-words-converter":"#2e7d5b",
"ai-api-pricing-calculator":"#8c4a6b",
"chatgpt-token-counter":"#4a6b8a",
"multi-touch-test-online":"#4a6b8a",
"hemoglobin-a1c-converter-mmol-mol":"#a83232",
"controller-test-online":"#6b4a8c",
"blood-sugar-converter-mg-dl-to-mmol":"#2e7d5b",
"printer-test-page":"#94502e",
"pdf-to-png-converter-online-free":"#b3541e",
"crop-pdf-online-free":"#7a5aa6",
"extract-images-from-pdf-online-free":"#2e7d6b",
"passport-photo-maker-2x2-inch":"#a8325e",
"resize-image-for-whatsapp-dp":"#1e7d4f",
"context-window-calculator":"#7d5ba6",
"claude-token-counter":"#c24e3a",
"ai-subscription-comparison":"#7a5c2e",
"ai-image-generation-cost-calculator":"#a0527a",
"bitcoin-wallet-address-validator":"#9a6a14",
"subnet-calculator":"#5f4fa3",
"check-if-pdf-was-edited":"#7a3b69",
"mean-arterial-pressure-calculator":"#a83232",
"color-printer-test-page":"#b3541e",
"pulse-pressure-calculator":"#8c2f5b",
"device-info-online":"#3f6b4f",
"blood-pressure-chart-by-age-calculator":"#7a4a21",
"avif-to-jpg":"#9a4a12",
"image-to-pdf":"#a83232",
"png-to-jpg":"#6b4a8c",
"loan-payoff-calculator":"#2f6b4f",
"pension-calculator-uk":"#8c5a1e",
"ldl-cholesterol-calculator":"#9c3d54",
"screen-resolution-checker":"#276749",
"creatinine-clearance-calculator":"#5b5ea6",
"refresh-rate-test-online":"#c05621",
"vitamin-d-level-checker":"#b7791f",
"fps-test-online":"#b45309",
"vitamin-b12-normal-range-checker":"#9c3d54",
"battery-test-online-laptop":"#2f6f4e",
"iron-ferritin-normal-range-checker":"#8a3324",
"double-click-test-mouse":"#7a5aa6",
"freelance-rate-calculator":"#b45309",
"overtime-pay-calculator":"#2f6f4e",
"inflation-calculator":"#9c3d54",
"business-days-calculator":"#7a5aa6",
"water-intake-calculator":"#276749",
"uric-acid-normal-range-checker":"#b45309",
"scroll-wheel-test":"#7a5aa6",
"bilirubin-normal-range-checker":"#9c3d54",
"key-rollover-test":"#2f6f4e",
"crp-normal-range-checker":"#c22e4a",
"1099-tax-calculator":"#0f766e",
"daily-calorie-calculator-for-weight-loss":"#b45309",
"glp-1-weight-loss-calculator":"#7a5aa6",
"protein-intake-calculator":"#b45309",
"50-30-20-budget-calculator":"#276749",
"microphone-test-online-free-no-download":"#276749",
"psa-normal-range-by-age":"#7a5aa6",
"webcam-test-online-free-no-signup":"#276749",
"calcium-normal-range-checker":"#b45309",
"speaker-test-stereo-left-right-online":"#7a5aa6",
"savings-goal-calculator":"#b45309",
"roth-ira-calculator":"#0f766e",
"email-header-analyzer":"#7a5aa6",
"ai-metadata-checker":"#c22e4a",
"exif-viewer-online":"#0f766e"
};
function toolColor(t){
  if(TOOL_COLOR[t.id])return TOOL_COLOR[t.id];
  var h=0;for(var i=0;i<t.id.length;i++)h=(h*31+t.id.charCodeAt(i))>>>0;
  return TOOL_COLOR_PALETTE[h%TOOL_COLOR_PALETTE.length];
}

/* Favourites star + Recently used + Frequently used (Zain, 12 Dec 2026;
   built 15 Dec). Device-only localStorage, no account, no tracking.
   Star sits top-right (inline-end, so RTL mirrors) on every card —
   homepage, search results, related tools and the personal sections —
   and on the tool page title. Tapping it never opens the tool. */
function tfhStore(key,fallback){try{var v=JSON.parse(localStorage.getItem(key)||'null');return v===null?fallback:v}catch(e){return fallback}}
function tfhSave(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch(e){}}
function tfhFavs(){var f=tfhStore('tfh-favs',[]);return Array.isArray(f)?f:[]}
function tfhUse(){var u=tfhStore('tfh-use',{});return (u&&typeof u==='object')?u:{}}
function tfhIsFav(id){return tfhFavs().indexOf(id)>=0}
function tfhStarHTML(t){
  var on=tfhIsFav(t.id);
  return '<button type="button" class="favStar'+(on?' on':'')+'" data-fav="'+t.id+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+esc(T(on?'favRemove':'favAdd'))+'" onclick="tfhToggleFav(event,\''+t.id+'\')">'
    +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button>';
}
function tfhToggleFav(ev,id){
  if(ev){ev.stopPropagation();ev.preventDefault()}
  var favs=tfhFavs(),i=favs.indexOf(id),added;
  if(i>=0){favs.splice(i,1);added=false}else{favs.unshift(id);added=true}
  tfhSave('tfh-favs',favs);
  document.querySelectorAll('[data-fav="'+id+'"]').forEach(function(b){
    b.classList.toggle('on',added);b.setAttribute('aria-pressed',added?'true':'false');
    b.setAttribute('aria-label',T(added?'favRemove':'favAdd'));
  });
  tfhToast(T(added?'favAdded':'favRemoved'),2600,added?'star':'removed');
  renderPersonal();
}
function tfhRecordUse(id){
  var u=tfhUse();var e=u[id]||{n:0,last:0};e.n=(e.n||0)+1;e.last=Date.now();u[id]=e;tfhSave('tfh-use',u);
}
function tfhClearRecent(){tfhSave('tfh-use',{});renderPersonal()}
function renderPersonal(){
  var box=$('personalSections');if(!box)return;
  var q=($('search')?$('search').value:'').trim();
  var cats=(typeof checkedCats==='function')?checkedCats():[];
  if(q||cats.length){box.innerHTML='';return}
  function byId(id){for(var i=0;i<TOOL_REGISTRY.length;i++)if(TOOL_REGISTRY[i].id===id)return TOOL_REGISTRY[i];return null}
  var favs=tfhFavs().map(byId).filter(function(x){return x&&!x.hidden});
  var use=tfhUse();
  var used=Object.keys(use).map(function(id){return{id:id,n:use[id].n||0,last:use[id].last||0,t:byId(id)}}).filter(function(x){return x.t&&!x.t.hidden});
  var recent=used.slice().sort(function(a,b){return b.last-a.last}).slice(0,8).map(function(x){return x.t});
  var frequent=used.filter(function(x){return x.n>1}).sort(function(a,b){return b.n-a.n||b.last-a.last}).slice(0,8).map(function(x){return x.t});
  var html='';
  function section(title,list,extra){
    if(!list.length)return;
    html+='<section class="catGroup"><h2 class="catH">'+esc(title)+' <span class="catN">'+list.length+'</span>'+(extra||'')+'</h2>'
      +'<p class="personalNote">'+esc(T('favNote'))+'</p><div class="grid">'+list.map(cardHTML).join('')+'</div></section>';
  }
  section(T('favTitle'),favs);
  section(T('recentTitle'),recent,recent.length?' <button type="button" class="sbtn" style="margin-inline-start:8px" onclick="tfhClearRecent()">'+esc(T('clearRecent'))+'</button>':'');
  section(T('frequentTitle'),frequent);
  box.innerHTML=html;
}
function cardHTML(t){var lt=toolText(t);var IC={'pdf-compress':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M8.6 12.6h2M10 11.4l1.2 1.2-1.2 1.2M15.4 12.6h-2M14 11.4l-1.2 1.2 1.2 1.2"/><path d="M9.8 16.4h4.4"/></svg>','pdf-convert':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 12.2h5M13 10.8l1.5 1.4L13 13.6"/><path d="M14.5 16.2h-5M11 14.8l-1.5 1.4L11 17.6"/></svg>','pdf-edit':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 15.8l4-4 1.6 1.6-4 4-2.1.5z"/></svg>','image-compress':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4.5 16.5l3.5-2.8 2.5 2 1.6-1.3"/><path d="M17.8 12v5M15.9 15.1l1.9 1.9 1.9-1.9"/></svg>','image-resize':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="7" width="11" height="10" rx="2"/><path d="M3.5 8.5v-3h3M20.5 8.5v-3h-3M3.5 15.5v3h3M20.5 15.5v3h-3"/></svg>','image-convert':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="12" rx="2.5"/><circle cx="9.2" cy="9" r="1.4"/><path d="M4.5 14.5l4-3.2 2.8 2.2 2.6-2 3.6 2.8"/><path d="M7 19.5h9.5M14 18l2 1.5-2 1.5"/></svg>','image-edit':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M8.5 16.8l4.3-4.3 2 2-4.3 4.3-2.5.5z"/></svg>','loan-finance':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.5 12 4l8.5 5.5"/><path d="M5.5 9.5V17M9.8 9.5V17M14.2 9.5V17M18.5 9.5V17"/><path d="M3.5 17h17M3.5 20h17"/></svg>','income-tax':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/></svg>','saving-investing':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5v14h16"/><path d="M7.5 14.5l3.5-3.5 2.5 2.5 4-4.5"/><path d="M15.5 9h2v2"/></svg>','student-education':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5L2.5 9.5 12 14l9.5-4.5z"/><path d="M6.5 11.8V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.2"/><path d="M20.5 9.5V15"/></svg>','health-fitness':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.5A3.8 3.8 0 0 1 12 7.6 3.8 3.8 0 0 1 19 10.5C19 15.7 12 20 12 20z"/><path d="M7.5 12h2.2l1.2-2.2 1.8 4 1.2-1.8h2.6"/></svg>','math':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="8.6" r="1.05" fill="currentColor" stroke="none"/><path d="M8.5 12h7"/><circle cx="12" cy="15.4" r="1.05" fill="currentColor" stroke="none"/></svg>','text-tools':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.2h14M5 10h14M5 13.8h8.5M5 17.6h11.5"/></svg>','time-date':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>','hardware-tests':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9.5 20h5M12 16.5V20"/><path d="M7 13.5l2.5-3 2 2 3.5-4"/></svg>','medical-tests':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/></svg>','text':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.2h14M5 10h14M5 13.8h8.5M5 17.6h11.5"/></svg>'};Object.assign(IC,TOOL_ICON);return '<article class="card" tabindex="0" onclick="if(event.target.closest&&event.target.closest(\'button,a,input,select,textarea\'))return;__goTool(\''+t.slug+'\')" onkeydown="if(event.target!==event.currentTarget||(event.target.closest&&event.target.closest(\'button,a,input,select,textarea\')))return;if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();__goTool(\''+t.slug+'\')}"><div class="ic" style="--ic:'+toolColor(t)+'">'+(TOOL_ICON[t.id]||IC[CAT_ICON[t.cat]||t.cat]||IC.text)+'</div><h3>'+esc(lt.title)+'</h3><p>'+esc(lt.desc.split('.')[0])+'.</p>'+badgeHTML(t)+tfhStarHTML(t)+'<span class="cardCat"><i aria-hidden="true"></i>'+esc(T(CAT_LABEL[t.cat]||'chipAll'))+'</span></article>'}
var CAT_ICON={'pdf-compress':'pdf-compress','pdf-convert':'pdf-convert','pdf-edit':'pdf-edit','image-compress':'image-compress','image-resize':'image-resize','image-convert':'image-convert','image-edit':'image-edit','loan-finance':'loan-finance','income-tax':'income-tax','saving-investing':'saving-investing','student-education':'student-education','health-fitness':'health-fitness','math':'math','text-tools':'text-tools','time-date':'time-date','hardware-tests':'hardware-tests','medical-tests':'medical-tests'};
var CAT_ORDER=['pdf-compress','pdf-convert','pdf-edit','image-compress','image-resize','image-convert','image-edit','loan-finance','income-tax','saving-investing','student-education','health-fitness','math','text-tools','time-date','hardware-tests','medical-tests','ai-world','digital-money-crypto','internet-network','digital-authenticity-forensics'];var CAT_LABEL={'pdf-compress':'catPdfCompress','pdf-convert':'catPdfConvert','pdf-edit':'catPdfEdit','image-compress':'catImageCompress','image-resize':'catImageResize','image-convert':'catImageConvert','image-edit':'catImageEdit','loan-finance':'catLoanFinance','income-tax':'catIncomeTax','saving-investing':'catSavingInvesting','student-education':'catStudentEducation','health-fitness':'catHealthFitness','math':'catMath','text-tools':'catTextTools','time-date':'catTimeDate','hardware-tests':'catHardwareTests','medical-tests':'catMedicalTests','ai-world':'catAiWorld','digital-money-crypto':'catDigitalMoney','internet-network':'catInternetNetwork','digital-authenticity-forensics':'catAuthenticity'};
function renderGrid(list){var nr=$('noResults'),tg=$('toolsGrid');if(!nr||!tg)return;nr.style.display=list.length?'none':'block';if(!list.length){tg.innerHTML='';return}var seen={},html='';CAT_ORDER.forEach(function(c){var items=list.filter(function(x){return x.cat===c});if(!items.length)return;seen[c]=1;var hub=hubForCat(c);html+='<section class="catGroup" data-cat="'+c+'"><h2 class="catH">'+(hub?'<a href="'+hubHref(hub.slug)+'">'+esc(T(CAT_LABEL[c]))+'</a>':esc(T(CAT_LABEL[c])))+' <span class="catN">'+items.length+'</span></h2><div class="grid">'+items.map(cardHTML).join('')+'</div></section>'});var rest=list.filter(function(x){return !seen[x.cat]});if(rest.length)html+='<div class="grid">'+rest.map(cardHTML).join('')+'</div>';$('toolsGrid').innerHTML=html}
/* homepage: initial render + search + filters — all registry-driven */
renderGrid(visibleTools());
renderPersonal();
/* Category checkbox filters — the ONE filter system on the homepage
   (30 Nov 2026: replaced the old single-select category chips; two
   competing filter systems would be a mess). Nothing ticked = all
   tools; ticked categories combine as a union. The search box, the
   checkboxes and applyLanguage() all feed the single applyFilters()
   below, so the search term AND the ticked categories always apply
   together. Counts come from TOOL_REGISTRY, so they stay correct as
   tools are added. */
function catCounts(){var c={};visibleTools().forEach(function(t){c[t.cat]=(c[t.cat]||0)+1});return c}
function checkedCats(){var out=[];document.querySelectorAll('.catCheck').forEach(function(b){if(b.checked)out.push(b.value)});return out}
/* T9 (8 Dec 2026): only the first 8 categories show inline; the rest
   live in the "More filters" popup. EXTRA_CATS is derived from CAT_ORDER
   so it stays right as categories are added. */
var EXTRA_CATS=CAT_ORDER.slice(8);
function updateCatFilterLabels(){
  var counts=catCounts();
  document.querySelectorAll('.catCheck').forEach(function(b){
    var lab=b.closest?b.closest('label'):null;var txt=lab?lab.querySelector('.catOptText'):null;
    if(txt)txt.textContent=T(CAT_LABEL[b.value])+' ('+(counts[b.value]||0)+')';
    if(!b.id)b.id='catCheck-'+b.value; if(lab)lab.setAttribute('for',b.id);
    if(txt)b.setAttribute('aria-label',txt.textContent);
  });
  document.querySelectorAll('.modalCheck').forEach(function(b){
    var lab=b.closest?b.closest('label'):null;var txt=lab?lab.querySelector('.modalOptText'):null;
    if(txt)txt.textContent=T(CAT_LABEL[b.value])+' ('+(counts[b.value]||0)+')';
    if(!b.id)b.id='modalCheck-'+b.value; if(lab)lab.setAttribute('for',b.id);
    if(txt)b.setAttribute('aria-label',txt.textContent);
  });
  var fl=$('catFilterLabel');if(fl)fl.textContent=T('filterLabel');
  var cb=$('clearFilters');if(cb){cb.textContent=T('clearFilters');cb.disabled=!checkedCats().length}
  var mb=$('moreFiltersBtn');if(mb){var extra=EXTRA_CATS.filter(function(c){return checkedCats().indexOf(c)>=0}).length;mb.textContent=T('moreFilters')+(extra?' ('+extra+')':'')}
  var mt=$('filterModalTitle');if(mt)mt.textContent=T('allFilters');
  var ap=$('filterModalApply');if(ap)ap.textContent=T('applyBtn');
  var mc=$('filterModalClear');if(mc)mc.textContent=T('clearFilters');
}
function applyFilters(){
  var cats=checkedCats();
  var q=($('search')?$('search').value:'').toLowerCase().trim();
  // L5 (30 Nov 2026): word-boundary search, not substring search. Every query
  // word must match a whole word (or a word prefix, min 2 chars) in the tool's
  // title/slug/keyword/description. Previously "bmi" matched "submit" inside
  // "Convert Handwritten PDF to Word" and showed a confusing result. Now a
  // query with no word match returns no tools, and the "no tools match"
  // message is shown instead. Non-Latin queries (e.g. CJK, which has no word
  // boundaries) keep the old substring behaviour.
  var qWords=q?q.split(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff]+/).filter(Boolean):[];
  var list=visibleTools().filter(function(t){
    if(cats.length&&cats.indexOf(t.cat)<0)return false;
    if(!q)return true;
    var loc=toolText(t);
    var hay=(t.title+' '+t.slug+' '+t.keyword+' '+t.desc+' '+t.cat+' '+loc.title+' '+loc.desc).toLowerCase();
    if(!qWords.length)return hay.indexOf(q)>-1;
    var words=hay.split(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff]+/).filter(Boolean);
    return qWords.every(function(w){
      for(var i=0;i<words.length;i++){
        if(words[i]===w)return true;
        if(w.length>=2&&words[i].indexOf(w)===0)return true;
      }
      return false;
    });
  });
  var cb=$('clearFilters');if(cb)cb.disabled=!cats.length;
  renderGrid(list);if(window.tfhHubFilterLink)tfhHubFilterLink();
  if(window.renderPersonal)renderPersonal();
}
window.updateCatFilterLabels=updateCatFilterLabels;
window.applyFilters=applyFilters;
document.querySelectorAll('.catCheck').forEach(function(b){b.addEventListener('change',applyFilters)});
var clearFiltersBtn=$('clearFilters');
if(clearFiltersBtn)clearFiltersBtn.addEventListener('click',function(){
  document.querySelectorAll('.catCheck').forEach(function(b){b.checked=false});
  applyFilters();
});
/* "More filters" full-screen popup (8 Dec 2026): the inline row shows
   only the first 8 categories; the popup shows all 15. It mirrors the
   inline checkboxes on open; Apply copies the popup state back to the
   inline checkboxes and re-runs applyFilters(), so search + multi-select
   + Clear all keep working exactly as before. Backdrop click, the ✕
   button and Escape close without applying. */
function openFilterModal(){
  var m=$('filterModal');if(!m)return;
  var sel={};checkedCats().forEach(function(c){sel[c]=1});
  document.querySelectorAll('.modalCheck').forEach(function(b){b.checked=!!sel[b.value]});
  m.classList.add('open');
  try{document.body.style.overflow='hidden'}catch(e){}
  var c=$('filterModalClose');if(c)c.focus();
}
function closeFilterModal(){
  var m=$('filterModal');if(!m)return;
  m.classList.remove('open');
  try{document.body.style.overflow=''}catch(e){}
  var b=$('moreFiltersBtn');if(b)b.focus();
}
var moreFiltersBtn=$('moreFiltersBtn');
if(moreFiltersBtn)moreFiltersBtn.addEventListener('click',openFilterModal);
var filterModalClose=$('filterModalClose');
if(filterModalClose)filterModalClose.addEventListener('click',closeFilterModal);
var filterModalBackdrop=$('filterModalBackdrop');
if(filterModalBackdrop)filterModalBackdrop.addEventListener('click',closeFilterModal);
var filterModalApply=$('filterModalApply');
if(filterModalApply)filterModalApply.addEventListener('click',function(){
  var sel={};document.querySelectorAll('.modalCheck').forEach(function(b){if(b.checked)sel[b.value]=1});
  document.querySelectorAll('.catCheck').forEach(function(b){b.checked=!!sel[b.value]});
  closeFilterModal();
  applyFilters();
  updateCatFilterLabels();
});
var filterModalClear=$('filterModalClear');
if(filterModalClear)filterModalClear.addEventListener('click',function(){
  document.querySelectorAll('.modalCheck').forEach(function(b){b.checked=false});
  document.querySelectorAll('.catCheck').forEach(function(b){b.checked=false});
  closeFilterModal();
  applyFilters();
  updateCatFilterLabels();
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){var m=$('filterModal');if(m&&m.classList.contains('open'))closeFilterModal()}
});
updateCatFilterLabels();
var _searchEl=$('search');if(_searchEl)_searchEl.addEventListener('input',applyFilters);
/* ?q= search deep link (2 Dec 2026) — used by the 404 page search form. */
try{var __q=new URLSearchParams(location.search).get('q');if(__q){var __s=$('search');if(__s&&$('view-home')&&$('view-home').classList.contains('on')){__s.value=__q;applyFilters();}}}catch(e){}
 /* shell trim: search exists only on home */
/* Animated search placeholder — types, pauses, then deletes real tool
   names from TOOL_REGISTRY in a loop, forever (top-ranked tools first:
   Paycheck Calculator, BMR Calculator, TDEE Calculator, then the rest
   in registry order). Typing ~80ms/char, hold 1.5s, deleting ~35ms/char,
   small gap before the next name. Stops the moment the box is focused
   or has text, and the placeholder clears so the user's own text is
   visible; resumes only when the box is empty and blurred again.
   With prefers-reduced-motion the static placeholder is shown instead. */
(function(){
  var input=$('search');if(!input)return;
  var mq=null;try{mq=window.matchMedia('(prefers-reduced-motion: reduce)')}catch(e){}
  function reduced(){return !!(mq&&mq.matches)}
  function shortName(raw){var n=String(raw||'').replace(/\s+Online Free.*$/i,'').replace(/\s+Online$/i,'').trim();return n||String(raw||'')}
  function buildNames(){
    var priority={'paycheck-calculator':0,'bmr-calculator':1,'tdee-calculator':2};
    var ordered=TOOL_REGISTRY.slice().sort(function(a,b){var pa=(a.id in priority)?priority[a.id]:99;var pb=(b.id in priority)?priority[b.id]:99;if(pa!==pb)return pa-pb;return TOOL_REGISTRY.indexOf(a)-TOOL_REGISTRY.indexOf(b)});
    var seen={},out=[];
    ordered.forEach(function(t){var n=shortName(toolText(t).title);if(n&&!seen[n]){seen[n]=1;out.push(n)}});
    return out;
  }
  var names=buildNames();
  var idx=0,pos=0,deleting=false,timer=null,running=false,focused=false;
  function stop(clear){running=false;if(timer){clearTimeout(timer);timer=null}if(clear)input.placeholder=''}
  function schedule(fn,ms){timer=setTimeout(fn,ms)}
  function tick(){
    if(!running)return;
    var word=names[idx]||'';
    if(!deleting){
      pos++;input.placeholder=word.slice(0,pos);
      if(pos>=word.length){schedule(function(){if(!running)return;deleting=true;tick()},1500)}
      else schedule(tick,80);
    }else{
      pos--;input.placeholder=word.slice(0,pos);
      if(pos<=0){deleting=false;idx=(idx+1)%names.length;schedule(tick,350)}
      else schedule(tick,35);
    }
  }
  function start(){
    if(running||focused||input.value)return;
    if(reduced()||!names.length){input.placeholder=T('searchPh');return}
    running=true;deleting=false;pos=0;input.placeholder='';
    schedule(tick,350);
  }
  function refresh(){
    names=buildNames();if(idx>=names.length)idx=0;
    if(reduced()){stop(false);input.placeholder=T('searchPh');return}
    if(focused||input.value){stop(true);return}
    if(!running){pos=0;deleting=false;start()}
  }
  window.tfhSearchAnimRefresh=refresh;
  input.addEventListener('focus',function(){focused=true;stop(true)});
  input.addEventListener('blur',function(){focused=false;if(!input.value){start()}else{input.placeholder=''}});
  input.addEventListener('input',function(){if(input.value){stop(true)}else if(!focused){start()}});
  if(mq&&mq.addEventListener)mq.addEventListener('change',refresh);
  else if(mq&&mq.addListener)mq.addListener(refresh);
  refresh();
})();


/* SEO: one place that keeps document title + meta/OG/Twitter in sync
   for every view. Called by route() for static pages and by openTool()
   for tool pages, so each tool gets its own meta description (from its
   registry `meta` field) instead of the shared homepage one. */
function setMeta(title,desc){
  document.title=title;
  var md=$('metaDesc');if(md)md.setAttribute('content',desc);
  var og=$('ogTitle');if(og)og.setAttribute('content',title);
  var od=$('ogDesc');if(od)od.setAttribute('content',desc);
  var tw=$('twTitle');if(tw)tw.setAttribute('content',title);
  var td=$('twDesc');if(td)td.setAttribute('content',desc);
}

/* Category hubs + filters together (17 Dec 2026, Zain 16 Dec order):
   parent hub pages are real indexable pages; homepage sub-category filters
   stay for quick finding. Same names/counts/star system everywhere. */
var CAT_HUBS=[{"slug": "free-pdf-tools-online", "nameKey": "hubPdf", "keyword": "free pdf tools online", "subs": ["pdf-compress", "pdf-convert", "pdf-edit"], "accent": "#bc3f21", "icon": "pdf-compress", "title": "Free PDF Tools Online", "meta": "Use free pdf tools online to compress, convert and edit PDFs in your browser. No signup and no server upload — files stay on your device.", "intro": ["Compress a PDF to an exact size limit, convert between PDF and other formats, or merge, split, reorder, rotate and watermark pages — {n} tools grouped by job so you can find the right one in seconds, not scroll a long list.", "Every tool runs in your browser. Your documents are not uploaded to a server and there is no signup, so contracts, statements and ID scans stay on your own device while you work."], "faqs": [["Are my PDF files uploaded to a server?", "No. These PDF tools run in your browser, so your file is processed on your device and is not sent to a server. That makes them safer for contracts, bank statements and other private documents."], ["How do I make a PDF smaller for an upload limit?", "Use a compress tool matched to your limit, such as below 100KB, 200KB, 500KB or 1MB. Pick the target your form or email asks for, then check the downloaded file size before submitting."], ["Can I merge or split PDFs without installing software?", "Yes. The edit tools let you merge several PDFs into one, split pages out, reorder them, rotate pages and add watermarks, all in the browser with nothing to install."], ["Will converting a PDF change its layout?", "It can, especially with complex tables, fonts or scanned pages. Always open the converted file and check headings, tables and page breaks before you send it on."]], "featuredNote": "Start with the featured picks for the jobs people need most often — shrinking a file to a limit, converting it, and fixing its pages."}, {"slug": "free-image-tools-online", "nameKey": "hubImage", "keyword": "free image tools online", "subs": ["image-compress", "image-resize", "image-convert", "image-edit"], "accent": "#0f766e", "icon": "image-compress", "title": "Free Image Tools Online", "meta": "Use free image tools online to compress, resize, convert and edit images in your browser. No signup, no server upload, files stay private.", "intro": ["Shrink a photo for a form or website, resize it to exact pixels, convert between JPG, PNG, WebP and other formats, or make a quick edit — {n} tools grouped so the job you have maps to one clear choice.", "Images are processed in your browser, not uploaded to a server, and there is no signup. Personal photos stay on your device from start to download."], "faqs": [["How do I reduce an image below a size limit like 100KB?", "Choose a compress tool for your target size, upload the image, and download the smaller version. If it is still too large, resize the dimensions down as well — fewer pixels means a much smaller file."], ["What is the difference between resizing and compressing?", "Resizing changes the image dimensions in pixels, such as 1920×1080 to 800×450. Compressing keeps the dimensions but reduces file size, usually with a small quality trade-off."], ["Which format should I convert to — JPG, PNG or WebP?", "Use JPG for photos, PNG for logos, screenshots and images needing transparency, and WebP for smaller web images where the receiving site or app accepts it."], ["Are my photos uploaded anywhere?", "No. These image tools run in your browser, so your photos stay on your device and are not sent to a server. There is also no account or signup to use them."]], "featuredNote": "Start with the featured picks if you need a photo smaller, resized to exact pixels, or in a different format right now."}, {"slug": "finance-calculators-online-free", "nameKey": "hubFinance", "keyword": "finance calculators online free", "subs": ["loan-finance", "income-tax", "saving-investing", "time-date"], "accent": "#b45309", "icon": "loan-finance", "title": "Finance Calculators Online Free", "meta": "Use finance calculators online free for loans, tax, savings and investing estimates in your browser. No signup, private, instant results.", "intro": ["Work out loan and mortgage payments, estimate income tax, plan savings and compound growth, or check what an investment could become — {n} calculators grouped by the money question you are trying to answer.", "Calculations run instantly in your browser with no signup, and the figures you enter are not uploaded. Results are estimates to help you compare options, not financial advice."], "faqs": [["How accurate are these finance calculator results?", "They are accurate for the numbers you enter, but they are estimates. Real loan, tax and investment outcomes also depend on fees, exact terms, tax rules and market changes, so confirm important decisions with your lender or adviser."], ["What do I need to calculate a loan payment?", "Usually the loan amount, annual interest rate and term in months or years. Adding a down payment or extra monthly payment shows how much interest and time you could save."], ["Can these calculators help me compare savings or investments?", "Yes. Change the deposit, monthly contribution, return rate and time period to see how compound growth builds, then compare scenarios side by side before committing money."], ["Is my financial information kept private?", "Yes. The calculators run in your browser and your figures are not uploaded to a server. There is no signup, so you can test sensitive numbers without creating an account."]], "featuredNote": "Start with the featured picks for the most common money questions — borrowing costs, take-home pay and growing savings."}, {"slug": "health-calculators-online-free", "nameKey": "hubHealth", "keyword": "health calculators online free", "subs": ["health-fitness"], "accent": "#0e7c86", "icon": "health-fitness", "title": "Health Calculators Online Free", "meta": "Use health calculators online free for BMI, calories, body and fitness estimates in your browser. No signup, private, instant results.", "intro": ["Estimate BMI, daily calories, body composition and other fitness measures from simple inputs like height, weight, age and activity level — {n} calculators that show the result and what it means at a glance.", "Everything runs in your browser with no signup and no upload, so your health figures stay on your device. These are general estimates, not medical advice or a diagnosis."], "faqs": [["What does a BMI result actually tell me?", "BMI compares your weight to your height and places it in a general range. It does not measure body fat directly and can mislead for athletes, older adults and some body types, so treat it as a rough guide."], ["How are daily calorie needs estimated?", "From your age, sex, height, weight and activity level, using a standard formula for resting energy use plus activity. Your real needs vary, so adjust based on how your weight actually changes over a few weeks."], ["Are these health calculators a substitute for a doctor?", "No. They give general estimates for information only. For symptoms, a diagnosis or a personal health plan, see a qualified healthcare professional."], ["Is the health information I enter private?", "Yes. Calculations happen in your browser, nothing is uploaded to a server, and no signup is needed, so your height, weight and age stay on your device."]], "featuredNote": "Start with the featured picks for the everyday checks — weight range, calories and fitness — before exploring the rest."}, {"slug": "hardware-test-tools-online", "nameKey": "hubHardware", "keyword": "hardware test tools online", "subs": ["hardware-tests"], "accent": "#7c3aed", "icon": "hardware-tests", "title": "Hardware Test Tools Online", "meta": "Use hardware test tools online to check keyboard, mouse, screen, camera, mic and more in your browser. No signup, honest device limits.", "intro": ["Check whether a keyboard key, mouse button, touchscreen, monitor, camera, microphone, speaker or gamepad is really working — {n} tests that show each press, movement and signal as it happens, so faults are easy to spot.", "Tests run in your browser with no signup and no install. Honest limit: a website can only test what your browser and device permissions allow, so some hardware needs you to grant access first, and devices like printers can only be checked with a printable test page."], "faqs": [["Why does a test ask for camera or microphone permission?", "Your browser blocks websites from using your camera or microphone until you allow it. The test only uses that access to show you the picture or sound level, and you can revoke permission in your browser settings at any time."], ["A test says my device was not detected. What should I check?", "Check the cable or Bluetooth connection, try another port, make sure no other app is using the device, and reload the test. If the browser still cannot see it, the fault may be in the device, driver or operating system settings."], ["Can a website test every part of my computer?", "No, and any site claiming otherwise is overstating it. A browser cannot directly reach printers, scanners or internal components; those tools here use printable test pages or the signals your browser does expose, and each page explains its limit."], ["Do these hardware tests install or upload anything?", "No. They run in your browser with no signup and no software to install. Camera and microphone tests show the feed on your own screen so you can judge quality and check for black, frozen or silent results."]], "featuredNote": "Start with the featured picks to quickly rule out the most common faults — keyboard, mouse, screen and camera — before deeper tests."}, {"slug": "medical-test-checkers-online", "nameKey": "hubMedical", "keyword": "medical test checkers online", "subs": ["medical-tests"], "accent": "#9d174d", "icon": "medical-tests", "title": "Medical Test Checkers Online", "meta": "Use medical test checkers online to understand lab values against reference ranges. Information only, not diagnosis. Private, no signup.", "intro": ["Understand what a lab result means by comparing your value with its reference range — blood counts, sugar and HbA1c, lipids, kidney, liver, thyroid and vitamin tests among 15 checkers that flag Low, Normal and High clearly, with units you can switch.", "These checkers are for information only and never diagnose a condition. Your values stay in your browser with no signup and no upload, and any result that worries you should be discussed with your doctor."], "faqs": [["Can these checkers diagnose my condition?", "No. They explain a single value against a reference range for information only. Diagnosis needs your full report, history, symptoms and a clinician's judgement, so always discuss results with your doctor."], ["Why does the unit I select matter so much?", "The same number means very different things in different units, such as mg/dL versus mmol/L for blood sugar. Choose the unit printed on your lab report, and the checker shows both your entered and converted values so you can verify."], ["What does a Low or High flag mean?", "It means your value sits outside the typical reference range shown, not that you definitely have an illness. Ranges vary by lab, age, sex and pregnancy, so compare with the range printed on your own report first."], ["Is my medical information uploaded or stored?", "No. Values you enter are processed in your browser and are not uploaded to a server, and there is no signup. You can also add an optional name and report date for a printable summary that stays on your device."]], "featuredNote": "Start with the featured picks for the most commonly checked reports — blood count, sugar and cholesterol — then find your specific test."}, {"slug": "free-text-tools-online", "nameKey": "hubText", "keyword": "free text tools online", "subs": ["text-tools"], "accent": "#b45309", "icon": "text-tools", "title": "Free Text Tools Online", "meta": "Use free text tools online to count, clean, convert and transform text in your browser. No signup, no upload — your text stays private.", "intro": ["Count words and characters, clean up messy spacing, change case, or transform text into the format you need — {n} focused tools for writers, students and anyone preparing text for a form, essay or post.", "Your text is processed in your browser and never uploaded, with no signup needed. Paste private drafts or documents knowing they stay on your device."], "faqs": [["How is a word count calculated?", "Words are counted as groups of characters separated by spaces or line breaks, which matches how most editors and submission forms count. Character counts usually include spaces unless the tool says otherwise."], ["Can I clean up text copied from a PDF or website?", "Yes. Text tools can remove extra spaces and line breaks, fix casing and strip unwanted characters that often come with copied text, so it pastes cleanly into your document."], ["Is there a limit on how much text I can paste?", "Because processing happens in your browser, very large documents depend on your device's memory. For ordinary essays, articles and documents it should be instant; split extremely large files into parts if your device slows down."], ["Is my text sent to a server?", "No. These text tools run in your browser, so what you paste stays on your device and is not uploaded. There is no account or signup required."]], "featuredNote": "Start with the featured picks for the quickest wins — an instant word count and one-click cleanup of copied text."}, {"slug": "math-education-calculators-online", "nameKey": "hubMathEdu", "keyword": "math and education calculators online", "subs": ["math", "student-education"], "accent": "#5f4fa3", "icon": "math", "title": "Math And Education Calculators Online", "meta": "Use math and education calculators online for maths problems, grades and study calculations. Free, private and instant in your browser.", "intro": ["Solve maths problems step by step and work out grades, percentages and study figures without doing the arithmetic by hand — {n} calculators for students, teachers and parents checking homework or results.", "Every calculator runs instantly in your browser, free with no signup and nothing uploaded. Enter the numbers, see the answer and the working, and check it against your own method."], "faqs": [["Do these calculators show the working, not just the answer?", "Where it helps learning, yes — showing the steps lets you check where your own method went wrong instead of just copying a final answer for homework."], ["How do I calculate a percentage grade?", "Divide the marks you scored by the total marks available, then multiply by 100. A grade calculator does this for you and can also show what you need on a remaining exam to reach a target grade."], ["Can I use these calculators for school and college work?", "Yes, for checking answers, understanding methods and planning grades. Follow your school's rules on calculator use in exams and assessed work."], ["Do I need an account or to pay anything?", "No. These calculators are free, run in your browser with no signup, and nothing you enter is uploaded to a server."]], "featuredNote": "Start with the featured picks for homework checks and grade calculations, the two jobs students need most often."},{"slug": "ai-world-tools-online", "nameKey": "hubAiWorld", "keyword": "ai world tools online", "subs": ["ai-world"], "accent": "#c65a2e", "icon": "ai-token-counter", "title": "AI World — Models, Tokens & Pricing", "meta": "AI World tools: count tokens, compare AI subscriptions and API prices, and estimate image generation cost — dated prices, free, private, no signup.", "intro": ["Count tokens, check whether your document fits a context window, compare AI subscriptions against your budget, and estimate what image generation really costs once retries are counted — with dated limits and prices checked weekly, because AI changes fast.", "Your text never leaves your device and no API key is ever asked for. Estimates are labelled as estimates, never dressed up as exact."], "faqs": [["Are AI prices here live?", "No tool can honestly claim live prices. Ours are checked weekly against provider pricing pages and the checked date is shown on the tool. Confirm before budgeting."], ["Is my text uploaded?", "No. Token counting happens in your browser with a self-hosted tokenizer. Nothing is sent to a server."], ["Do I need an API key?", "Never. Do not paste API keys into any token counter. These tools need no key and no signup."], ["Are you affiliated with OpenAI or Anthropic?", "No. Miroriva is independent and not affiliated with OpenAI, Anthropic, Google, xAI or DeepSeek."]], "featuredNote": "Start with the AI Token Counter, compare plans with the AI Subscription Comparison, then estimate image costs before you commit to a subscription."},{"slug": "digital-money-and-crypto-tools-online", "nameKey": "hubDigitalMoney", "keyword": "digital money and crypto tools online", "subs": ["digital-money-crypto"], "accent": "#9a6a14", "icon": "bitcoin-wallet-address-validator", "title": "Digital Money & Crypto", "meta": "Digital money and crypto tools online: validate public Bitcoin addresses safely in your browser. No signup, no secret keys, nothing sent or stored.", "intro": ["Check a public Bitcoin address before you send — format, checksum, type and network, with testnet and known burn addresses flagged in plain words.", "Safety first: these tools only ever ask for public information. Never paste a seed phrase or private key into any website, including this one; if one is pasted here by mistake it is wiped at once."], "faqs": [["Is it safe to paste my Bitcoin address here?", "A public address is safe to share and the check runs in your browser — nothing is sent or stored, and reports show only a masked address."], ["Will you ever ask for my seed phrase or private key?", "Never. No honest tool needs them. Anyone asking for a seed phrase or private key is trying to take your coins."], ["Does a valid address mean it is safe to send?", "No. Valid means the format and checksum are correct. It does not prove the address belongs to the right person or holds funds — compare the first and last characters with the source."], ["Do these tools need an account or payment?", "No. They are free, run in your browser and need no signup."]], "featuredNote": "Start with the Bitcoin Wallet Address Validator before your next send — it takes seconds and catches typos, testnet addresses and clipboard swaps."},{"slug": "internet-and-digital-network-tools-online", "nameKey": "hubInternetNetwork", "keyword": "internet and digital network tools online", "subs": ["internet-network"], "accent": "#5f4fa3", "icon": "subnet-calculator", "title": "Internet & Digital Network", "meta": "Internet and digital network tools online: exact IPv4 and IPv6 subnet maths in your browser. No signup, no scanning, no ping — pure calculation.", "intro": ["Work out subnets exactly — network, broadcast, usable range, masks, binary bit-maps and equal splits for IPv4 and IPv6, with edge cases like /31 stated honestly.", "These tools are pure maths on the address you type. They never scan, ping, discover hosts or look up the location of any address."], "faqs": [["Do these tools scan or ping my network?", "No. They calculate from the address you type, in your browser. Nothing is scanned, pinged or looked up."], ["IPv4 or IPv6?", "Both. IPv4 prefixes run /0 to /32 with dotted masks accepted; IPv6 runs /0 to /128 with exact counts however large."], ["What does the scope label mean?", "It only classifies the typed address range — private, loopback, link-local, documentation or public. It is not a lookup of any real network or place."], ["Do these tools need an account or payment?", "No. They are free, run in your browser and need no signup."]], "featuredNote": "Start with the Subnet Calculator — enter an address and prefix to see the whole subnet at a glance, binary map included."},{"slug": "digital-authenticity-and-forensics-tools-online", "nameKey": "hubAuthenticity", "keyword": "digital authenticity and forensics tools online", "subs": ["digital-authenticity-forensics"], "accent": "#7a3b69", "icon": "check-if-pdf-was-edited", "title": "Digital Authenticity & Forensics", "meta": "Digital authenticity and forensics tools online: check edit clues inside a PDF privately in your browser. Evidence, not a verdict. No upload, no signup.", "intro": ["Check the clues a document carries inside itself — saved revisions, software, dates, edit history and signatures — before you rely on an invoice, payslip, certificate or contract.", "These tools show evidence and clues with an innocent explanation for each one. They never stamp a file genuine or fake, never read a sender IP from a file, and your files never leave your device."], "faqs": [["Can these tools prove a document is genuine or fake?", "No. They show clues recorded inside the file, each with its innocent explanation. A clean result cannot prove a file was never edited, and an edit trace does not prove fraud."], ["Is my file uploaded?", "No. Checks run in your browser from the file itself. Nothing is sent, stored or tracked."], ["Can you tell me who sent a file or their IP address?", "Not from a file — a PDF contains no sender IP address. Author names stay hidden by default for privacy."], ["Do these tools need an account or payment?", "No. They are free, run in your browser and need no signup."]], "featuredNote": "Start with Check If a PDF Was Edited — drop in the file exactly as received and read the evidence band and every clue with its innocent explanation."},{"slug": "digital-and-ai-world-tools-online", "nameKey": "hubDigitalAiWorld", "keyword": "digital and ai world tools online", "subs": ["ai-world", "digital-money-crypto", "internet-network", "digital-authenticity-forensics"], "accent": "#c65a2e", "icon": "ai-token-counter", "title": "Digital & AI World", "meta": "Digital & AI World tools online: AI tokens and pricing, safe crypto checks, exact network maths and PDF edit clues — free, private, no signup.", "intro": ["One home for the digital world: count AI tokens and compare dated AI prices, check a public Bitcoin address safely before sending, work out IPv4 and IPv6 subnets exactly, and see the edit clues inside a PDF.", "Everything runs in your browser with no signup. Your text, addresses and files are not sent anywhere, estimates are labelled as estimates, and dated figures show when they were checked."], "faqs": [["What is in Digital & AI World?", "Four families so far: AI World (models, tokens and pricing), Digital Money & Crypto (safe public-address checks), Internet & Digital Network (exact subnet maths) and Digital Authenticity & Forensics (document edit clues, evidence not verdicts)."], ["Is my text or address uploaded?", "No. These tools run in your browser. Nothing you paste or type is sent to a server."], ["Do I need an API key, seed phrase or account?", "Never. Do not paste API keys, seed phrases or private keys into any online tool. These tools need none of them and no signup."], ["Are prices and standards kept up to date?", "Dated figures show their checked date and source on the tool, with a warning if a recheck is overdue. Confirm important figures before you pay or send."]], "featuredNote": "Start with the AI Token Counter, check an address with the Bitcoin Wallet Address Validator, plan a network with the Subnet Calculator, or check a PDF for edit clues."}];
function hubBySlug(slug){if(typeof CAT_HUBS==='undefined')return null;for(var i=0;i<CAT_HUBS.length;i++)if(CAT_HUBS[i].slug===slug)return CAT_HUBS[i];return null}
function hubForCat(cat){if(typeof CAT_HUBS==='undefined')return null;for(var i=0;i<CAT_HUBS.length;i++)if(CAT_HUBS[i].subs.indexOf(cat)>=0)return CAT_HUBS[i];return null}
function hubTools(hub){return visibleTools().filter(function(t){return hub.subs.indexOf(t.cat)>=0})}
function hubName(hub){return T(hub.nameKey)||hub.title}
function hubHref(slug){if(typeof window!=='undefined'&&window.__PAGE_SLUG!==undefined)return (window.__PAGE_SLUG?'../':'')+slug+'/';return '#/'+slug}
function hubTpl(str,hub,n){if(n===1&&str===T('hubTools')&&(CUR_LANG==='en'||(UI_STRINGS[CUR_LANG]&&UI_STRINGS[CUR_LANG].hubToolOne)))return T('hubToolOne');return String(str||'').replace('{cat}',hubName(hub)).replace('{n}',n)}
function hubTileHTML(hub){
  var n=hubTools(hub).length;
  var first=hubTools(hub)[0];var icon=(first&&typeof TOOL_ICON!=='undefined'&&TOOL_ICON[first.id])?TOOL_ICON[first.id]:'';
  /* QA P0 count honesty: Digital & AI World is an umbrella over its 4
     family hubs — label it so tile counts never sum past the tool total. */
  var count=(hub.slug==='digital-and-ai-world-tools-online')
    ? '<span class="hubUmb">'+esc(T('hubUmbrellaTpl').replace('{n}',n))+'</span>'
    : '<span>'+esc(hubTpl(T('hubTools'),hub,n))+'</span>';
  return '<a class="hubTile" style="--hubAccent:'+hub.accent+'" href="'+hubHref(hub.slug)+'"><span class="ic">'+icon+'</span><span><b>'+esc(hubName(hub))+'</b>'+count+'</span></a>';
}
function renderHubTiles(){
  var bh=$('hubBrowseH');if(bh)bh.textContent=T('hubBrowse');
  var ht=$('hubTiles');if(ht)ht.innerHTML=CAT_HUBS.map(hubTileHTML).join('');
  var ct=$('catsTiles');if(ct)ct.innerHTML=CAT_HUBS.map(hubTileHTML).join('');
  var ctitle=$('catsTitle');if(ctitle)ctitle.textContent=T('hubBrowse');
  var ci=$('catsIntro');if(ci)ci.innerHTML='<p>'+esc(T('hubCatsIntroTpl').replace('{n}',visibleTools().length).replace('{c}',CAT_HUBS.length-1))+'</p>';
  tfhHubFilterLink();
  if(typeof applyFilters==='function'&&$('view-home')&&$('view-home').classList.contains('on'))applyFilters();
}
function tfhHubFilterLink(){
  var link=$('hubFilterLink');if(!link)return;
  var cats=(typeof checkedCats==='function')?checkedCats():[];
  if(cats.length===1){
    var hub=hubForCat(cats[0]);
    if(hub){link.href=hubHref(hub.slug);link.textContent=T('hubOpen')+': '+hubName(hub)+' →';link.classList.add('on');return}
  }
  link.classList.remove('on');link.textContent='';
}
window.tfhHubFilterLink=tfhHubFilterLink;
function renderCategoryHub(hub){
  var tools=hubTools(hub),n=tools.length;
  setMeta(hub.title+' — Miroriva',hub.meta);
  var hero=$('hubHero');if(hero)hero.style.setProperty('--hubAccent',hub.accent);
  $('hubBack').textContent=T('hubBackAll');
  $('hubTitle').textContent=(CUR_LANG==='en')?hub.title:hubName(hub);
  $('hubMeta').innerHTML=hub.subs.map(function(c){
    var cnt=tools.filter(function(t){return t.cat===c}).length;
    return '<span class="hubChip">'+esc(T(CAT_LABEL[c]))+' · '+cnt+'</span>';
  }).join('')+'<span class="hubChip">'+esc(hubTpl(T('hubTools'),hub,n))+'</span>';
  $('hubIntro').innerHTML=(CUR_LANG==='en')
    ? hub.intro.map(function(p){return '<p>'+esc(p.replace('{n}',n))+'</p>'}).join('')
    : '<p>'+esc(hubTpl(T('hubIntroTpl'),hub,n))+'</p>';
  $('hubStartH').textContent=T('hubStart');
  $('hubStartNote').textContent=(CUR_LANG==='en')?hub.featuredNote:'';
  var featured=[],seen={};
  hub.subs.forEach(function(c){var t=tools.filter(function(x){return x.cat===c})[0];if(t&&!seen[t.id]){seen[t.id]=1;featured.push(t)}});
  tools.forEach(function(t){if(featured.length<6&&!seen[t.id]){seen[t.id]=1;featured.push(t)}});
  $('hubFeatured').innerHTML=featured.slice(0,6).map(cardHTML).join('');
  $('hubAll').innerHTML=hub.subs.map(function(c){
    var items=tools.filter(function(t){return t.cat===c});
    if(!items.length)return '';
    return '<section class="catGroup" id="hub-'+c+'"><h2 class="catH">'+esc(T(CAT_LABEL[c]))+' <span class="catN">'+items.length+'</span></h2><div class="grid">'+items.map(cardHTML).join('')+'</div></section>';
  }).join('');
  $('hubFaqH').textContent=T('hubFaq');
  var faqs=(CUR_LANG==='en')?hub.faqs:[
    [hubTpl(T('hubFaqFreeQ'),hub,n),T('hubFaqFreeA')],
    [T('hubFaqUploadQ'),T('hubFaqUploadA')],
    [T('hubFaqMobileQ'),T('hubFaqMobileA')]];
  $('hubFaq').innerHTML=faqs.map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('');
  $('hubOtherH').textContent=T('hubOther');
  $('hubOther').innerHTML=CAT_HUBS.filter(function(h){return h.slug!==hub.slug}).map(hubTileHTML).join('');
}
/* routing — one shared tool template for every registry slug */

/* Blog hub + guides (19 Dec 2026): original researched guides tied to
   tools. Guide text lives in UI strings (UI_EN + UI_T19) so every
   language file carries its own translation; metadata stays here. */
var BLOG_POSTS=[{slug:'compress-pdf-for-job-application',date:'2026-12-19',readMins:5,catKey:'blogCatPdf',titleKey:'g1Title',dekKey:'g1Dek',
 tools:['compress-pdf-to-200kb-for-job-application','compress-pdf-below-100kb-for-email','compress-pdf-to-1mb-online-free','delete-pages-from-pdf-online-free-no-signup','extract-specific-pages-from-pdf-online-free','merge-2-pdf-files-online-free-without-signup']},{"slug": "passport-photo-2x2-inch-guide", "date": "2026-12-21", "readMins": 4, "cat": "Guides", "title": "How to Make a 2x2 Inch Passport Photo at Home (Without Rejection)", "dek": "Plain background, correct head size, no shadows, exact 2x2 inch crop — the calm checklist that gets a home passport photo accepted.", "tools": ["passport-photo-maker-2x2-inch", "passport-size-photo-35x45-mm-online-free", "compress-image-to-100kb-for-job-application"], "quick": "Stand facing a plain light wall in soft daylight, camera at eye level, neutral expression. Crop to exactly 2x2 inches with head and shoulders centred, export high quality, and check your country's current rules before submitting.", "sections": [{"h": "Step 1 — Set up light and background", "p": "Face a window so light falls evenly on both sides of your face. Stand about half a metre from a plain white or off-white wall to avoid a hard shadow behind your head. Turn off flash; it creates red-eye and harsh contrast."}, {"h": "Step 2 — Pose like the form expects", "p": "Head straight, eyes open and looking at the camera, mouth closed, neutral expression. Remove hats and, for most countries, glasses. Keep hair off your face and shoulders visible — no selfies at arm's length, which distort proportions. Ask someone to take it, or use a timer."}, {"h": "Step 3 — Crop to exactly 2x2 inches", "p": "Open the Miroriva passport photo tool linked below, upload the photo — it stays on your device — and align your head inside the guide. The finished image must be square, 2x2 inches (51x51 mm), with your head taking the required share of the frame."}, {"h": "Step 4 — Check before you submit", "p": "Zoom in: eyes sharp, no shadow across the face, background plain, colours natural. Confirm the file size and format your portal asks for; if it demands under 100KB, compress a copy rather than shrinking the original. Rules differ by country and change — always read the official photo requirements for your application."}], "faqs": [["Can I smile in a passport photo?", "Most countries ask for a neutral expression with mouth closed. A slight natural smile is accepted in some places, but neutral is the safe choice."], ["Why was my photo rejected for shadows?", "Uneven light or standing too close to the wall casts a shadow behind the head. Move away from the wall and face soft window light."], ["Is 2x2 inch the same everywhere?", "No. The US uses 2x2 inches; many countries use 35x45 mm. Check your country's official size, then use the matching Miroriva tool."]], "sources": [["U.S. Department of State — Passport photos", "https://travel.state.gov/content/travel/en/passports/how-apply/photos.html"]]},{"slug": "test-keyboard-before-buying-laptop", "date": "2026-12-21", "readMins": 4, "cat": "Guides", "title": "Buying a Used Laptop? Test Every Keyboard Key in Two Minutes", "dek": "One dead key can ruin a bargain. This quick in-browser test checks the whole board, including the keys sellers hope you will not press.", "tools": ["check-keyboard-keys-online", "keyboard-test-online", "refresh-rate-test-online", "battery-test-online-laptop"], "quick": "Open the Miroriva keyboard test, press every key row by row including function keys and modifiers, and confirm each one lights up. Any key that stays grey is a reason to renegotiate or walk away.", "sections": [{"h": "Why keyboards hide their faults", "p": "A used laptop can look perfect and still have a dead letter, a sticky spacebar or a function row that gave up months ago. Sellers rarely volunteer this. Two minutes of testing finds it while you can still say no."}, {"h": "Step 1 — Open the test in the browser", "p": "On the laptop itself, open the Miroriva keyboard test linked below. Nothing installs and nothing uploads. The board on screen starts grey: grey means untested, not broken."}, {"h": "Step 2 — Press everything, row by row", "p": "Work left to right, top to bottom: function keys, numbers, letters, punctuation, arrows, modifiers on both sides, and the spacebar in three places — left, centre, right. Each working key turns green with a tick. Use tap-mark mode for any key the browser cannot detect, and mark honestly."}, {"h": "Step 3 — Test combinations and feel", "p": "Hold Shift with letters, try Ctrl and Alt shortcuts, and type a fast sentence. Keys should feel even, spring back, and never double-type. A key that needs a hard press today is a dead key next month."}, {"h": "Step 4 — Decide with evidence", "p": "Download the PDF report from the test as your record. One or two dead keys on a cheap machine might be acceptable if you use an external keyboard; dead letters in the middle of the board are not. While you are there, check battery health and screen refresh with the linked tools before money changes hands."}], "faqs": [["Why does a key stay grey when I press it?", "Some keys, like Fn, are handled by the laptop hardware and never reach the browser. Use tap-mark mode to record those honestly."], ["Can software fix a dead key?", "Sometimes cleaning under the keycap helps. A truly dead switch usually means a keyboard replacement — price that into the deal."], ["Should I test anything else on a used laptop?", "Yes: battery, screen dead pixels, refresh rate, ports, webcam, microphone and speakers. Miroriva has a free test for each."]], "sources": [["Miroriva — Keyboard test", "https://miroriva.com/check-keyboard-keys-online/"]]},
{"slug": "resize-image-for-whatsapp-dp-without-blur", "date": "2026-12-23", "readMins": 5, "cat": "Guides", "title": "How to Resize an Image for a WhatsApp DP Without Blur or Cut-Off Faces", "dek": "Your face, but blurry? Crop square first, keep it inside the circle, export at 640×640 — the calm fix for a sharp WhatsApp DP.", "tools": ["resize-image-for-whatsapp-dp", "compress-image-to-100kb-for-job-application", "resize-image-for-instagram-post-online-free", "remove-background-from-photo"], "quick": "Start from the largest original photo you have, crop it square yourself with the face inside the circle guide, and export at 640×640 (or 1080×1080 for big screens) using the Miroriva tool below. Then set that finished square as your WhatsApp profile photo — WhatsApp has nothing left to crop, and nothing to blur.", "sections": [{"h": "Blurry again? It is not your face", "p": "Blurry again? That little circle next to your name is the first thing family, customers and old friends see — and somehow it is always the worst version of a photo you love.\n\nAyesha picked her favourite picture from her sister's wedding: laughing, sunlight, perfect. On WhatsApp it became a soft, grainy circle with half her forehead missing. The photo was fine. The journey was not. She had saved it from a chat, so it was already compressed once, then WhatsApp cropped the tall photo into a square, squeezed it again, and showed the corners-cut circle to the world.\n\nAlmost every blurry or cut-off DP has the same three causes: starting from an already-compressed copy, letting the app crop a rectangle into a square, and forgetting that the square is displayed as a circle. Fix those three, in that order, and the same photo looks like you again."}, {"h": "Step 1 — Start from the original, never a chat copy", "p": "Open your gallery and find the original photo, not the version someone sent you in a chat and not a screenshot. Chat copies and screenshots have already thrown away detail; no tool can invent it back, and enlarging them only makes the softness bigger.\n\nIf the original is gone, choose the largest copy you have and be kind to it: a smaller, sharp crop of your face beats a big, blurry full-body shot every time. Faces read clearly at tiny sizes; scenery does not."}, {"h": "Step 2 — Crop square, face inside the circle", "p": "Open the Miroriva WhatsApp DP tool linked below and add your photo — it stays on your device, nothing uploads. Press Load preview and you will see the square frame with the circle guide inside it. That circle is exactly what people see in chat lists; the corners of the square are hidden.\n\nPosition and zoom so your whole face sits comfortably inside the circle, with a little breathing room above your head. Keep text, logos and other people's faces out of the corners. If the photo is a group shot or a wide logo you refuse to cut, choose the fit option instead: the whole photo sits on a blurred background, nothing is cropped away, and it still fills the square."}, {"h": "Step 3 — Export at 640×640, then set it", "p": "Choose 640×640 for a sharp everyday DP, or 1080×1080 if you want extra detail on large screens. WhatsApp compresses profile photos when you set them, so starting from a clean, correctly-sized square gives that compression the best possible material — that is the whole secret. Bigger than 1080 does not help; it just gives the app more to squeeze.\n\nDownload the finished image, then in WhatsApp open Settings, tap your profile photo, choose the new square from your gallery, and confirm. Because the image is already square, the crop screen has nothing to argue about. Check yourself in a chat list, not just on your profile page — the tiny circle is the real test."}, {"h": "Mistakes that quietly ruin a good DP", "p": "Using a screenshot of your own profile photo. It feels convenient and it is a copy of a copy of a copy — the fastest route to mush.\n\nZooming right into a small face in a wide photo. If your face was 100 pixels wide in the original, no export size makes it sharp. Pick a closer photo instead.\n\nPutting words in the corners. A shop name, a date, a slogan along the bottom edge — the circle will eat it. Centre words, or leave them out.\n\nRe-setting the same DP again and again hoping it sharpens. Each save is another squeeze. Prepare once, set once, leave it alone.\n\nAnd one human mistake: choosing the photo where you look impressive over the one where you look like you. People open chats to talk to a person, not a poster. The laughing wedding photo, cropped kindly, wins."}, {"h": "Before you tap Done, ask this", "p": "Shrink the preview in your mind to the size of a coin. Can you still recognise the face instantly? Is anything important touching the edge of the circle? Would your mother know it is you without reading your name?\n\nIf yes, you are done — and it took two minutes, once, instead of a month of squinting at a blurry circle.\n\nWhat is the story behind the photo you are about to use — and does the tiny circle still tell it?"}], "faqs": [["What size should a WhatsApp DP be?", "WhatsApp profile photos are square and displayed as a circle. Exporting at 640×640 pixels displays sharply; 1080×1080 keeps extra detail for large screens. WhatsApp compresses the image when you set it, so a clean square export matters more than a huge file."], ["Why does WhatsApp cut off my face?", "Your photo is probably a tall or wide rectangle, and WhatsApp crops it into a square, then shows that square as a circle with the corners hidden. Crop square yourself first, with your face inside the circle guide, and upload the finished square."], ["Why is my DP blurry even though the photo is sharp?", "Usually because the DP was made from a chat copy or screenshot that was already compressed, or a small face was zoomed in from a wide photo. Start from the original photo in your gallery and crop closer instead of enlarging."], ["Can I fit a whole group photo without cropping anyone out?", "Yes — use the fit option in the Miroriva tool: the whole photo is placed on a blurred background inside the square, so nobody is cut off. Keep faces near the centre so the circle display does not clip them."]], "sources": [["WhatsApp Help Center — How to edit your profile", "https://faq.whatsapp.com/859240711908360/?cms_platform=windows-desktop&helpref=platform_switcher"], ["Miroriva — Resize Image for WhatsApp DP", "https://miroriva.com/resize-image-for-whatsapp-dp/"]]},
{"slug": "check-if-photo-has-gps-location-before-sharing", "date": "2026-12-23", "readMins": 6, "cat": "Guides", "title": "How to Check If a Photo Has GPS Location Before You Share It", "dek": "That sweet photo may carry your home address in its metadata. Check for GPS location first, remove it, then share with a clear heart.", "tools": ["exif-viewer-online", "ai-metadata-checker"], "quick": "Before sharing an original photo, open it in the Miroriva EXIF viewer below — the file stays on your device — and look for GPS latitude/longitude fields. If they are there, share a cleaned copy instead: on iPhone turn Location off in the share Options, and on Android remember Google Photos cannot remove a location your camera saved, so check the actual file you send.", "sections": [{"h": "Your home address, hiding in a smile", "p": "Your home address could be sitting inside your favourite photo, quietly, in text you never typed.\n\nBilal sold a bicycle online and sent the buyer a bright photo of it leaning against his front gate. The buyer replied with a screenshot: a map pin, dropped almost exactly on Bilal's house. Nobody had hacked anything. Bilal's phone camera had saved the GPS coordinates where the photo was taken, inside the photo file itself, and he had sent the original.\n\nThis hidden text is called metadata — for photos, often EXIF data. Alongside camera model and the date and time, many phones save the exact location. It is genuinely useful for your own photo map and memories. It is less lovely when the photo goes to a stranger, a marketplace listing, or a public post. The good news: checking takes a minute, and you stay in control."}, {"h": "Step 1 — Check the original file, on your device", "p": "Open the Miroriva EXIF viewer linked below and add the photo exactly as you would send it — the original from your gallery or files, not a screenshot. The check runs in your browser and the photo stays on your device, which matters: a privacy check should never mean uploading the very photo you are worried about.\n\nLook for GPS fields: latitude and longitude, sometimes altitude and a GPS timestamp. If coordinates are present, treat the photo as carrying its location — because it does. Also glance at the date, time and device model; together they can say where you were, when, and what you carry.\n\nNo GPS fields? That is reassuring for this file, not a lifetime guarantee. A copy that passed through a messaging app or social platform may already have been cleaned, while the original in your gallery still carries everything. Always check the file you are actually about to send."}, {"h": "Step 2 — Share a cleaned copy, keep your original", "p": "On iPhone, Apple gives you a per-share switch: select the photo, tap Share, tap Options, and turn off Location. Apple shows \"Location Not Included\" so you can confirm before sending. Your library copy keeps its location for your own map; only the sent copy leaves it out. To remove location from the photo itself, Apple points to Adjust Location, then No Location.\n\nOn Android, be careful with a common misunderstanding. Google says Google Photos can edit or remove estimated locations and ones you added yourself — but if the location was automatically added by your camera, you cannot update or remove it in Google Photos. Google also warns that sharing another way, such as downloading and emailing the photo, can still include the location. So the gallery looking clean is not proof the sent file is clean. Check the file, then send the checked copy.\n\nWhichever phone you use, the safe habit is the same: original stays home, cleaned copy goes out."}, {"h": "Step 3 — Stop new photos from saving location (if you want)", "p": "If you would rather your camera never saved location at all, turn it off at the source. On iPhone, Apple directs you to Settings, Privacy & Security, Location Services, Camera, then Never — location metadata can only be collected if the Camera app has that access. On Android, open your Camera app's settings and turn its location option off; the exact label varies by phone maker.\n\nThis is a personal choice, not a rule. Travel photos on your own map are a joy. Photos of your children's school gate, your home, or a workplace you would rather keep private deserve the extra thought. Many people leave location on for memories and simply clean copies before sharing — that is a perfectly sensible middle path."}, {"h": "Mistakes that give the game away", "p": "Trusting that an app will clean it for you. Platforms differ, settings change, and sending a photo as a file or attachment can behave differently from sending it as a picture. Never guess — check the copy.\n\nChecking a screenshot and assuming the original is safe. A screenshot is a new image; it proves nothing about the original file you might send next.\n\nForgetting what is visible. Metadata is only half the story: house numbers, street signs, school uniforms, reflections in windows and a distinctive gate can locate you with no GPS at all. Look at the photo like a stranger would.\n\nTreating \"no metadata\" as proof a photo is fake, or \"has metadata\" as proof it is real. Metadata is evidence and clues, never a verdict — it can be stripped by innocent apps and edited by determined people. The Miroriva AI metadata checker linked below is built on exactly that honest principle."}, {"h": "One minute, before every share that matters", "p": "You do not need to become a privacy expert. You need one small habit: originals are for you, checked copies are for everyone else. Marketplace listing, public post, document photo to a stranger — pause, check for GPS, clean the copy, then send it with a clear heart.\n\nBilal still sells things online. He just sends the checked copy now, and the map pin stays where it belongs: with him.\n\nWhen did you last check what your favourite photo quietly says about where you live?"}], "faqs": [["How do I know if my photo has GPS location in it?", "Open the original file in an EXIF viewer and look for GPS latitude and longitude fields. If coordinates are listed, the photo carries its location. Check the actual file you plan to send, not a screenshot or a copy from a chat."], ["Does removing location delete my photo's other details?", "Removing location targets the GPS fields. Other metadata such as date, time and camera model may still be present, so check the cleaned copy in the EXIF viewer before sending if those matter to you."], ["Can Google Photos remove the location my camera saved?", "No. Google states that Google Photos can only change or remove estimated locations and locations you added manually; a location automatically added by your camera cannot be edited or removed there, and a downloaded or emailed copy can still include it."], ["If a photo has no metadata, is it fake or AI-generated?", "Not necessarily. Messaging apps, social platforms and exports routinely strip metadata from genuine photos. Missing metadata is a clue to consider, never proof on its own."]], "sources": [["Apple — Manage location metadata in Photos", "https://support.apple.com/en-lb/guide/personal-safety/ips0d7a5df82/web"], ["Google Photos Help — Understand, find and edit your photos' locations", "https://support.google.com/photos/answer/6153599?hl=en-GB&co=GENIE.Platform=Android"]]}];
function blogHref(path){if(typeof window!=='undefined'&&window.__PAGE_SLUG!==undefined){var s=window.__PAGE_SLUG||'';var depth=s.indexOf('blog/')===0?'../../':(s?'../':'');return depth+path;}return '#/'+path.replace(/\/$/,'')}
function blogDateFmt(iso){try{return new Date(iso+'T00:00:00').toLocaleDateString(CUR_LANG==='en'?'en-GB':CUR_LANG,{day:'numeric',month:'long',year:'numeric'})}catch(e){return iso}}
function blogMetaHTML(p){return '<div class="blogMeta"><span>'+esc(T('blogUpdated'))+' '+esc(blogDateFmt(p.date))+'</span><span aria-hidden="true">·</span><span>'+esc(T('blogMinRead').replace('{n}',p.readMins))+'</span></div>'}

/* Blog essential functionality (21 Dec 2026): search, share/save/print,
   author box, TOC, prev/next, honest newsletter mailto. On-device only. */
function blogActionsHTML(){return '<div class="blogActions"><button type="button" class="blogActBtn" data-blog-act="share">↗ '+esc(T('blogShare'))+'</button><button type="button" class="blogActBtn" data-blog-act="save" aria-pressed="false">★ '+esc(T('blogSave'))+'</button><button type="button" class="blogActBtn" data-blog-act="copy">⧉ '+esc(T('blogCopyLink'))+'</button><button type="button" class="blogActBtn" data-blog-act="print">⎙ '+esc(T('blogPrint'))+'</button></div>'}
function blogAuthorHTML(){return '<div class="blogAuthorBox"><div class="blogAuthorAvatar" aria-hidden="true">M</div><div><h2>'+esc(T('blogAuthorH'))+'</h2><p>'+esc(T('blogAuthorP'))+'</p></div></div>'}
function blogNewsHTML(){return '<div class="blogNews"><h2>'+esc(T('blogNewsH'))+'</h2><p>'+esc(T('blogNewsP'))+'</p><a href="mailto:support@miroriva.com?subject='+encodeURIComponent('Miroriva stories by email')+'">'+esc(T('blogNewsBtn'))+'</a></div>'}
function blogTocHTML(secs){if(!secs||secs.length<3)return '';return '<nav class="blogToc" aria-label="'+esc(T('blogToc'))+'"><h2>'+esc(T('blogToc'))+'</h2><ol>'+secs.map(function(x,i){return '<li><a href="#story-sec-'+i+'">'+esc(x.h)+'</a></li>'}).join('')+'</ol></nav>'}
function blogPrevNextHTML(list,slug,hrefFn,titleFn){var i=-1;for(var k=0;k<list.length;k++)if(list[k].slug===slug)i=k;if(i<0)return '';var prev=list[i+1],next=list[i-1];var h='<div class="blogPrevNext">';h+=prev?'<a href="'+hrefFn(prev.slug)+'"><small>← '+esc(T('blogPrev'))+'</small><b>'+esc(titleFn(prev))+'</b></a>':'<span></span>';h+=next?'<a href="'+hrefFn(next.slug)+'"><small>'+esc(T('blogNext'))+' →</small><b>'+esc(titleFn(next))+'</b></a>':'<span></span>';return h+'</div>'}
/* Unique story banner artwork: original in-house SVG per slug (licence ledger). New story = new scene, verify guard enforces. */
var STORY_ART={"compress-pdf-for-job-application": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#f6e7d8\"/>\n<circle cx=\"680\" cy=\"70\" r=\"130\" fill=\"#f3c99b\"/><circle cx=\"90\" cy=\"410\" r=\"110\" fill=\"#e8b48a\" opacity=\".55\"/>\n<rect x=\"150\" y=\"70\" width=\"270\" height=\"340\" rx=\"14\" fill=\"#fffdf8\" transform=\"rotate(-5 285 240)\"/>\n<rect x=\"185\" y=\"115\" width=\"180\" height=\"22\" rx=\"11\" fill=\"#22303c\" transform=\"rotate(-5 285 240)\"/>\n<g fill=\"#c9d2d8\" transform=\"rotate(-5 285 240)\"><rect x=\"185\" y=\"160\" width=\"200\" height=\"13\" rx=\"6\"/><rect x=\"185\" y=\"190\" width=\"200\" height=\"13\" rx=\"6\"/><rect x=\"185\" y=\"220\" width=\"150\" height=\"13\" rx=\"6\"/><rect x=\"185\" y=\"262\" width=\"200\" height=\"13\" rx=\"6\"/><rect x=\"185\" y=\"292\" width=\"170\" height=\"13\" rx=\"6\"/></g>\n<rect x=\"185\" y=\"335\" width=\"96\" height=\"34\" rx=\"17\" fill=\"#e4572e\" transform=\"rotate(-5 285 240)\"/><text x=\"233\" y=\"359\" font-family=\"sans-serif\" font-size=\"19\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\" transform=\"rotate(-5 285 240)\">PDF</text>\n<path d=\"M470 130 L560 205 M560 130 L470 205\" stroke=\"#22303c\" stroke-width=\"0\" fill=\"none\"/>\n<g stroke=\"#b3401f\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M455 105 L535 175\"/><path d=\"M535 105 L455 175\" opacity=\"0\"/><path d=\"M500 90 V160 M470 130 L500 162 L530 130\"/></g>\n<rect x=\"520\" y=\"215\" width=\"180\" height=\"228\" rx=\"14\" fill=\"#fffdf8\" transform=\"rotate(4 610 329)\"/>\n<g fill=\"#c9d2d8\" transform=\"rotate(4 610 329)\"><rect x=\"548\" y=\"255\" width=\"124\" height=\"11\" rx=\"5\"/><rect x=\"548\" y=\"282\" width=\"124\" height=\"11\" rx=\"5\"/><rect x=\"548\" y=\"309\" width=\"92\" height=\"11\" rx=\"5\"/></g>\n<rect x=\"545\" y=\"350\" width=\"130\" height=\"48\" rx=\"24\" fill=\"#177e70\" transform=\"rotate(4 610 329)\"/><text x=\"610\" y=\"382\" font-family=\"sans-serif\" font-size=\"25\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\" transform=\"rotate(4 610 329)\">180 KB</text>\n<path d=\"M440 300 q45 28 78 6\" stroke=\"#22303c\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\" stroke-dasharray=\"2 14\"/>\n</svg>", "passport-photo-2x2-inch-guide": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#dcefe9\"/>\n<rect x=\"0\" y=\"330\" width=\"800\" height=\"120\" fill=\"#b9d9cf\"/><circle cx=\"120\" cy=\"90\" r=\"70\" fill=\"#f2d492\"/><circle cx=\"700\" cy=\"80\" r=\"46\" fill=\"#fff\" opacity=\".6\"/>\n<rect x=\"270\" y=\"45\" width=\"260\" height=\"360\" rx=\"10\" fill=\"#fffdf8\"/><rect x=\"292\" y=\"67\" width=\"216\" height=\"270\" fill=\"#a8c8d8\"/>\n<circle cx=\"400\" cy=\"185\" r=\"62\" fill=\"#8a5a3b\"/><path d=\"M318 337 q10-88 82-88 q72 0 82 88 Z\" fill=\"#31556b\"/>\n<path d=\"M338 150 q62-58 124 0 q-8-62-62-62 q-54 0-62 62\" fill=\"#2b211c\"/>\n<g stroke=\"#e4572e\" stroke-width=\"4\" stroke-dasharray=\"9 8\"><line x1=\"292\" y1=\"110\" x2=\"508\" y2=\"110\"/><line x1=\"338\" y1=\"67\" x2=\"338\" y2=\"337\"/><line x1=\"462\" y1=\"67\" x2=\"462\" y2=\"337\"/></g>\n<g font-family=\"sans-serif\" font-weight=\"800\" fill=\"#22303c\"><text x=\"400\" y=\"382\" font-size=\"27\" text-anchor=\"middle\">2 × 2 inch</text></g>\n<g stroke=\"#22303c\" stroke-width=\"5\"><line x1=\"575\" y1=\"70\" x2=\"575\" y2=\"330\"/></g>\n<g stroke=\"#22303c\" stroke-width=\"4\"><path d=\"M575 90h34M575 150h24M575 210h34M575 270h24M575 330h34\"/></g>\n<rect x=\"90\" y=\"250\" width=\"120\" height=\"86\" rx=\"10\" fill=\"#22303c\" transform=\"rotate(-8 150 293)\"/><circle cx=\"150\" cy=\"293\" r=\"27\" fill=\"#f2d492\"/><circle cx=\"150\" cy=\"293\" r=\"14\" fill=\"#31556b\"/>\n<path d=\"M205 255 L285 190\" stroke=\"#f2b84b\" stroke-width=\"10\" stroke-linecap=\"round\" opacity=\".75\"/>\n</svg>", "test-keyboard-before-buying-laptop": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#e9e4f5\"/>\n<circle cx=\"720\" cy=\"390\" r=\"140\" fill=\"#cdbfec\"/><rect x=\"0\" y=\"375\" width=\"800\" height=\"75\" fill=\"#d8cff0\"/>\n<rect x=\"120\" y=\"80\" width=\"560\" height=\"320\" rx=\"22\" fill=\"#2c3140\" transform=\"rotate(-3 400 240)\"/>\n<g transform=\"rotate(-3 400 240)\"><rect x=\"175\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"221\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"267\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"313\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"359\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"405\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"451\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"497\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"543\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"589\" y=\"145\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"175\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"221\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"267\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"313\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"359\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"405\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"451\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e4572e\"/><rect x=\"497\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"543\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"589\" y=\"193\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"175\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"221\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"267\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"313\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"359\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"405\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"451\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"497\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"543\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"589\" y=\"241\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"175\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"221\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"267\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"313\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"359\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"405\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"451\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"497\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"543\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"589\" y=\"289\" width=\"36\" height=\"36\" rx=\"8\" fill=\"#e8eaf2\"/><rect x=\"290\" y=\"337\" width=\"220\" height=\"30\" rx=\"9\" fill=\"#e8eaf2\"/></g>\n<circle cx=\"585\" cy=\"150\" r=\"72\" fill=\"none\" stroke=\"#177e70\" stroke-width=\"16\"/><line x1=\"640\" y1=\"205\" x2=\"712\" y2=\"278\" stroke=\"#177e70\" stroke-width=\"24\" stroke-linecap=\"round\"/>\n<text x=\"452\" y=\"222\" font-family=\"sans-serif\" font-size=\"34\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\" transform=\"rotate(-3 400 240)\">✕</text>\n<rect x=\"78\" y=\"330\" width=\"190\" height=\"52\" rx=\"26\" fill=\"#fffdf8\"/><text x=\"173\" y=\"364\" font-family=\"sans-serif\" font-size=\"23\" font-weight=\"800\" fill=\"#2c3140\" text-anchor=\"middle\">1 dead key?</text>\n</svg>", "ai-tokens-explained": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#241f3d\"/>\n<g fill=\"#fff\" opacity=\".16\"><circle cx=\"90\" cy=\"80\" r=\"5\"/><circle cx=\"700\" cy=\"60\" r=\"6\"/><circle cx=\"640\" cy=\"390\" r=\"5\"/><circle cx=\"140\" cy=\"390\" r=\"6\"/></g>\n<g font-family=\"sans-serif\" font-weight=\"800\" font-size=\"34\">\n<rect x=\"70\" y=\"150\" width=\"150\" height=\"76\" rx=\"38\" fill=\"#f97316\"/><text x=\"145\" y=\"199\" fill=\"#fff\" text-anchor=\"middle\">Mir</text>\n<rect x=\"238\" y=\"150\" width=\"118\" height=\"76\" rx=\"38\" fill=\"#e11d48\"/><text x=\"297\" y=\"199\" fill=\"#fff\" text-anchor=\"middle\">or</text>\n<rect x=\"374\" y=\"150\" width=\"118\" height=\"76\" rx=\"38\" fill=\"#7c3aed\"/><text x=\"433\" y=\"199\" fill=\"#fff\" text-anchor=\"middle\">iva</text>\n<rect x=\"510\" y=\"150\" width=\"90\" height=\"76\" rx=\"38\" fill=\"#177e70\"/><text x=\"555\" y=\"199\" fill=\"#fff\" text-anchor=\"middle\">is</text>\n<rect x=\"618\" y=\"150\" width=\"118\" height=\"76\" rx=\"38\" fill=\"#f2b84b\"/><text x=\"677\" y=\"199\" fill=\"#241f3d\" text-anchor=\"middle\">free</text></g>\n<g stroke=\"#a99fd6\" stroke-width=\"5\" stroke-dasharray=\"3 12\" stroke-linecap=\"round\"><path d=\"M145 240 V320 M297 240 V320 M433 240 V320 M555 240 V320 M677 240 V320\"/></g>\n<rect x=\"255\" y=\"322\" width=\"290\" height=\"58\" rx=\"29\" fill=\"#fffdf8\"/><text x=\"400\" y=\"360\" font-family=\"sans-serif\" font-size=\"27\" font-weight=\"800\" fill=\"#241f3d\" text-anchor=\"middle\">5 tokens, not 3 words</text>\n<text x=\"400\" y=\"95\" font-family=\"sans-serif\" font-size=\"30\" font-weight=\"700\" fill=\"#cfc8f2\" text-anchor=\"middle\">How AI chops your sentence</text>\n</svg>", "edited-or-original-digital-authenticity-evidence": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#f3ead9\"/>\n<rect x=\"110\" y=\"65\" width=\"360\" height=\"300\" rx=\"12\" fill=\"#fffdf8\" transform=\"rotate(-4 290 215)\"/>\n<rect x=\"140\" y=\"95\" width=\"300\" height=\"205\" fill=\"#9fc6d8\" transform=\"rotate(-4 290 215)\"/>\n<circle cx=\"215\" cy=\"155\" r=\"34\" fill=\"#f2b84b\" transform=\"rotate(-4 290 215)\"/>\n<path d=\"M140 300 L245 205 L320 265 L380 215 L440 300 Z\" fill=\"#4a7a5c\" transform=\"rotate(-4 290 215)\"/>\n<rect x=\"470\" y=\"95\" width=\"250\" height=\"210\" rx=\"12\" fill=\"#fffdf8\" transform=\"rotate(5 595 200)\"/>\n<rect x=\"492\" y=\"117\" width=\"206\" height=\"140\" fill=\"#c9b8d8\" transform=\"rotate(5 595 200)\"/>\n<circle cx=\"545\" cy=\"160\" r=\"26\" fill=\"#e8e2f2\" transform=\"rotate(5 595 200)\"/>\n<path d=\"M492 257 L570 185 L630 232 L665 205 L698 257 Z\" fill=\"#5c4a7a\" transform=\"rotate(5 595 200)\"/>\n<circle cx=\"520\" cy=\"300\" r=\"82\" fill=\"rgba(255,255,255,.22)\" stroke=\"#22303c\" stroke-width=\"15\"/><line x1=\"582\" y1=\"362\" x2=\"668\" y2=\"425\" stroke=\"#22303c\" stroke-width=\"26\" stroke-linecap=\"round\"/>\n<path d=\"M478 300 l30 30 l58-62\" stroke=\"#177e70\" stroke-width=\"15\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<rect x=\"105\" y=\"382\" width=\"250\" height=\"44\" rx=\"22\" fill=\"#22303c\"/><text x=\"230\" y=\"411\" font-family=\"sans-serif\" font-size=\"22\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\">evidence, not a verdict</text>\n</svg>", "bitcoin-addresses-checksums-safety": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#1d1a16\"/>\n<circle cx=\"620\" cy=\"120\" r=\"150\" fill=\"#2c251b\"/><circle cx=\"110\" cy=\"400\" r=\"110\" fill=\"#2c251b\"/>\n<circle cx=\"235\" cy=\"215\" r=\"118\" fill=\"#f7931a\"/><circle cx=\"235\" cy=\"215\" r=\"96\" fill=\"none\" stroke=\"#fff3e0\" stroke-width=\"7\" stroke-dasharray=\"4 12\"/>\n<text x=\"235\" y=\"262\" font-family=\"sans-serif\" font-size=\"128\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\">₿</text>\n<g font-family=\"monospace\" font-size=\"30\" font-weight=\"700\">\n<rect x=\"405\" y=\"120\" width=\"330\" height=\"58\" rx=\"14\" fill=\"#fffdf8\"/><text x=\"428\" y=\"159\" fill=\"#22303c\">bc1q…x7f4k9</text>\n<rect x=\"405\" y=\"198\" width=\"330\" height=\"58\" rx=\"14\" fill=\"#3a332a\"/><text x=\"428\" y=\"237\" fill=\"#d8cfc0\">bc1q…x7f4k8</text></g>\n<path d=\"M700 205 l14 14 l26-30\" stroke=\"#e4572e\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\"/>\n<path d=\"M565 300 l70-24 l70 24 v58 c0 48-32 76-70 92 c-38-16-70-44-70-92 Z\" fill=\"#177e70\"/>\n<path d=\"M535 362 l26 26 l48-54\" stroke=\"#fff\" stroke-width=\"14\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<text x=\"235\" y=\"392\" font-family=\"sans-serif\" font-size=\"25\" font-weight=\"700\" fill=\"#e8dcc8\" text-anchor=\"middle\">one letter wrong = gone</text>\n</svg>", "browser-as-app-on-device-future": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#dff0ec\"/>\n<circle cx=\"690\" cy=\"80\" r=\"110\" fill=\"#bfe0d6\"/><circle cx=\"80\" cy=\"390\" r=\"90\" fill=\"#f2d492\" opacity=\".7\"/>\n<rect x=\"130\" y=\"70\" width=\"540\" height=\"320\" rx=\"24\" fill=\"#fffdf8\"/><rect x=\"130\" y=\"70\" width=\"540\" height=\"58\" rx=\"24\" fill=\"#22303c\"/>\n<circle cx=\"168\" cy=\"99\" r=\"11\" fill=\"#e4572e\"/><circle cx=\"202\" cy=\"99\" r=\"11\" fill=\"#f2b84b\"/><circle cx=\"236\" cy=\"99\" r=\"11\" fill=\"#2fbf9b\"/>\n<rect x=\"280\" y=\"84\" width=\"330\" height=\"30\" rx=\"15\" fill=\"#3c4a57\"/><text x=\"300\" y=\"106\" font-family=\"monospace\" font-size=\"19\" fill=\"#dfe8ee\">miroriva.com</text>\n<g><rect x=\"175\" y=\"165\" width=\"130\" height=\"92\" rx=\"16\" fill=\"#fde3d3\"/><text x=\"240\" y=\"226\" font-size=\"46\" text-anchor=\"middle\">✂</text>\n<rect x=\"335\" y=\"165\" width=\"130\" height=\"92\" rx=\"16\" fill=\"#d9ecdf\"/><text x=\"400\" y=\"226\" font-size=\"46\" text-anchor=\"middle\">⌘</text>\n<rect x=\"495\" y=\"165\" width=\"130\" height=\"92\" rx=\"16\" fill=\"#e2dcf5\"/><text x=\"560\" y=\"226\" font-size=\"46\" text-anchor=\"middle\">⛨</text>\n<rect x=\"175\" y=\"282\" width=\"130\" height=\"80\" rx=\"16\" fill=\"#fdf0cd\"/><text x=\"240\" y=\"337\" font-size=\"42\" text-anchor=\"middle\">%</text>\n<rect x=\"335\" y=\"282\" width=\"290\" height=\"80\" rx=\"16\" fill=\"#22303c\"/><text x=\"480\" y=\"319\" font-family=\"sans-serif\" font-size=\"24\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\">runs on your device</text><text x=\"480\" y=\"348\" font-family=\"sans-serif\" font-size=\"19\" fill=\"#b9c8d2\" text-anchor=\"middle\">no upload, no install</text></g>\n</svg>", "ai-agents-knock-on-the-door": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#f7e8dc\"/>\n<rect x=\"0\" y=\"365\" width=\"800\" height=\"85\" fill=\"#e3c3a5\"/><circle cx=\"105\" cy=\"95\" r=\"58\" fill=\"#f2b84b\"/>\n<rect x=\"330\" y=\"55\" width=\"230\" height=\"355\" rx=\"12\" fill=\"#8a5a3b\"/><rect x=\"358\" y=\"85\" width=\"174\" height=\"130\" rx=\"8\" fill=\"#75502f\"/><rect x=\"358\" y=\"240\" width=\"174\" height=\"140\" rx=\"8\" fill=\"#75502f\"/>\n<circle cx=\"525\" cy=\"240\" r=\"14\" fill=\"#f2b84b\"/>\n<g stroke=\"#e4572e\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\"><path d=\"M600 130 q38 42 0 88\"/><path d=\"M640 105 q58 67 0 138\"/></g>\n<rect x=\"120\" y=\"205\" width=\"150\" height=\"130\" rx=\"34\" fill=\"#31556b\"/><rect x=\"145\" y=\"235\" width=\"100\" height=\"58\" rx=\"26\" fill=\"#dff0ec\"/>\n<circle cx=\"175\" cy=\"264\" r=\"11\" fill=\"#22303c\"/><circle cx=\"215\" cy=\"264\" r=\"11\" fill=\"#22303c\"/><path d=\"M178 282 q17 12 34 0\" stroke=\"#22303c\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/>\n<line x1=\"195\" y1=\"205\" x2=\"195\" y2=\"160\" stroke=\"#31556b\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"195\" cy=\"148\" r=\"15\" fill=\"#e4572e\"/>\n<path d=\"M268 255 q52-18 72-62\" stroke=\"#31556b\" stroke-width=\"24\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"342\" cy=\"188\" r=\"20\" fill=\"#31556b\"/>\n<rect x=\"600\" y=\"300\" width=\"150\" height=\"56\" rx=\"28\" fill=\"#fffdf8\"/><text x=\"675\" y=\"337\" font-family=\"sans-serif\" font-size=\"25\" font-weight=\"800\" fill=\"#22303c\" text-anchor=\"middle\">knock knock</text>\n</svg>", "password-attacks-how-to-stay-safe": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#16232b\"/>\n<g fill=\"#fff\" opacity=\".14\"><circle cx=\"90\" cy=\"70\" r=\"5\"/><circle cx=\"720\" cy=\"90\" r=\"6\"/><circle cx=\"660\" cy=\"390\" r=\"5\"/></g>\n<path d=\"M400 60 l150 52 v118 c0 96-64 150-150 188 c-86-38-150-92-150-188 V112 Z\" fill=\"#177e70\"/>\n<path d=\"M400 88 l122 42 v100 c0 78-52 122-122 154 c-70-32-122-76-122-154 V130 Z\" fill=\"#1b9484\"/>\n<rect x=\"325\" y=\"218\" width=\"150\" height=\"112\" rx=\"18\" fill=\"#fffdf8\"/><path d=\"M352 218 v-34 a48 48 0 0 1 96 0 v34\" fill=\"none\" stroke=\"#fffdf8\" stroke-width=\"22\"/>\n<circle cx=\"400\" cy=\"262\" r=\"17\" fill=\"#22303c\"/><rect x=\"392\" y=\"262\" width=\"16\" height=\"38\" rx=\"8\" fill=\"#22303c\"/>\n<g font-family=\"monospace\" font-size=\"26\" font-weight=\"700\"><rect x=\"55\" y=\"130\" width=\"150\" height=\"50\" rx=\"12\" fill=\"#24363f\"/><text x=\"78\" y=\"163\" fill=\"#9fb6c2\">123456</text>\n<rect x=\"600\" y=\"130\" width=\"150\" height=\"50\" rx=\"12\" fill=\"#24363f\"/><text x=\"624\" y=\"163\" fill=\"#9fb6c2\">qwerty</text>\n<rect x=\"70\" y=\"300\" width=\"150\" height=\"50\" rx=\"12\" fill=\"#24363f\"/><text x=\"94\" y=\"333\" fill=\"#9fb6c2\">letmein</text>\n<rect x=\"585\" y=\"300\" width=\"160\" height=\"50\" rx=\"12\" fill=\"#24363f\"/><text x=\"606\" y=\"333\" fill=\"#9fb6c2\">password</text></g>\n<g stroke=\"#e4572e\" stroke-width=\"8\" stroke-linecap=\"round\"><path d=\"M70 140 L190 170 M190 140 L70 170\"/><path d=\"M615 140 L735 170 M735 140 L615 170\"/></g>\n</svg>", "surveillance-cameras-ai-watching": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#232038\"/>\n<g fill=\"#fff\" opacity=\".5\"><circle cx=\"120\" cy=\"60\" r=\"4\"/><circle cx=\"300\" cy=\"40\" r=\"3\"/><circle cx=\"650\" cy=\"55\" r=\"4\"/></g>\n<rect x=\"0\" y=\"350\" width=\"800\" height=\"100\" fill=\"#17142a\"/>\n<g fill=\"#352e57\"><rect x=\"40\" y=\"200\" width=\"110\" height=\"160\"/><rect x=\"650\" y=\"180\" width=\"120\" height=\"180\"/><rect x=\"560\" y=\"245\" width=\"80\" height=\"115\"/></g>\n<g fill=\"#f2d492\"><rect x=\"65\" y=\"230\" width=\"22\" height=\"28\"/><rect x=\"105\" y=\"285\" width=\"22\" height=\"28\"/><rect x=\"680\" y=\"215\" width=\"22\" height=\"28\"/><rect x=\"720\" y=\"275\" width=\"22\" height=\"28\"/></g>\n<line x1=\"400\" y1=\"0\" x2=\"400\" y2=\"85\" stroke=\"#0f0d1d\" stroke-width=\"16\"/>\n<g transform=\"rotate(18 400 120)\"><rect x=\"315\" y=\"85\" width=\"180\" height=\"72\" rx=\"30\" fill=\"#e8e6f2\"/><rect x=\"465\" y=\"98\" width=\"52\" height=\"46\" rx=\"12\" fill=\"#8f87b8\"/><circle cx=\"492\" cy=\"121\" r=\"15\" fill=\"#17142a\"/><circle cx=\"497\" cy=\"116\" r=\"5\" fill=\"#7dd3fc\"/></g>\n<path d=\"M500 150 L700 420 L300 420 Z\" fill=\"#f2b84b\" opacity=\".20\"/>\n<g><circle cx=\"430\" cy=\"360\" r=\"17\" fill=\"#e8b48a\"/><path d=\"M405 420 q4-46 25-46 q21 0 25 46 Z\" fill=\"#e4572e\"/>\n<circle cx=\"545\" cy=\"372\" r=\"15\" fill=\"#8a5a3b\"/><path d=\"M523 425 q3-40 22-40 q19 0 22 40 Z\" fill=\"#177e70\"/></g>\n<g stroke=\"#e4572e\" stroke-width=\"5\" fill=\"none\"><rect x=\"398\" y=\"332\" width=\"64\" height=\"66\" rx=\"8\"/><rect x=\"517\" y=\"347\" width=\"56\" height=\"58\" rx=\"8\"/></g>\n<circle cx=\"352\" cy=\"105\" r=\"9\" fill=\"#e4572e\"/><text x=\"150\" y=\"120\" font-family=\"sans-serif\" font-size=\"27\" font-weight=\"800\" fill=\"#cfc8f2\">who is watching?</text>\n</svg>", "warehouse-robots-work": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#e8f0e4\"/>\n<rect x=\"0\" y=\"350\" width=\"800\" height=\"100\" fill=\"#cfdcc6\"/>\n<g><rect x=\"60\" y=\"80\" width=\"200\" height=\"280\" fill=\"#8a6a4a\"/><g fill=\"#c98d54\"><rect x=\"78\" y=\"105\" width=\"74\" height=\"58\"/><rect x=\"165\" y=\"105\" width=\"74\" height=\"58\"/><rect x=\"78\" y=\"195\" width=\"74\" height=\"58\"/><rect x=\"165\" y=\"195\" width=\"74\" height=\"58\"/><rect x=\"78\" y=\"285\" width=\"74\" height=\"58\"/><rect x=\"165\" y=\"285\" width=\"74\" height=\"58\"/></g>\n<rect x=\"545\" y=\"80\" width=\"200\" height=\"280\" fill=\"#8a6a4a\"/><g fill=\"#b07a45\"><rect x=\"563\" y=\"105\" width=\"74\" height=\"58\"/><rect x=\"650\" y=\"105\" width=\"74\" height=\"58\"/><rect x=\"563\" y=\"195\" width=\"74\" height=\"58\"/><rect x=\"650\" y=\"285\" width=\"74\" height=\"58\"/></g></g>\n<path d=\"M300 405 q100-45 200 0\" stroke=\"#177e70\" stroke-width=\"7\" fill=\"none\" stroke-dasharray=\"3 16\" stroke-linecap=\"round\"/>\n<rect x=\"325\" y=\"255\" width=\"155\" height=\"105\" rx=\"26\" fill=\"#e4572e\"/><rect x=\"352\" y=\"278\" width=\"100\" height=\"46\" rx=\"20\" fill=\"#fff3e8\"/>\n<circle cx=\"382\" cy=\"301\" r=\"10\" fill=\"#22303c\"/><circle cx=\"422\" cy=\"301\" r=\"10\" fill=\"#22303c\"/>\n<circle cx=\"362\" cy=\"378\" r=\"24\" fill=\"#22303c\"/><circle cx=\"448\" cy=\"378\" r=\"24\" fill=\"#22303c\"/><circle cx=\"362\" cy=\"378\" r=\"9\" fill=\"#e8eaf2\"/><circle cx=\"448\" cy=\"378\" r=\"9\" fill=\"#e8eaf2\"/>\n<rect x=\"360\" y=\"185\" width=\"86\" height=\"70\" rx=\"8\" fill=\"#c98d54\"/><path d=\"M360 220 h86 M403 185 v70\" stroke=\"#8a6a4a\" stroke-width=\"6\"/>\n<line x1=\"403\" y1=\"255\" x2=\"403\" y2=\"185\" stroke=\"#22303c\" stroke-width=\"0\"/>\n<rect x=\"300\" y=\"95\" width=\"205\" height=\"52\" rx=\"26\" fill=\"#fffdf8\"/><text x=\"402\" y=\"129\" font-family=\"sans-serif\" font-size=\"24\" font-weight=\"800\" fill=\"#22303c\" text-anchor=\"middle\">beep… coming through</text>\n</svg>", "deepfake-evidence-not-verdict": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#f0e6ef\"/>\n<circle cx=\"700\" cy=\"70\" r=\"110\" fill=\"#dfc9e0\"/>\n<path d=\"M400 70 a150 150 0 0 1 0 300 Z\" fill=\"#8a5a3b\"/><path d=\"M400 70 a150 150 0 0 0 0 300 Z\" fill=\"#e8b48a\"/>\n<g fill=\"#5c4a7a\" opacity=\".85\"><rect x=\"400\" y=\"70\" width=\"38\" height=\"38\"/><rect x=\"476\" y=\"108\" width=\"38\" height=\"38\"/><rect x=\"438\" y=\"146\" width=\"38\" height=\"38\"/><rect x=\"400\" y=\"222\" width=\"38\" height=\"38\"/><rect x=\"476\" y=\"260\" width=\"38\" height=\"38\"/></g>\n<circle cx=\"345\" cy=\"185\" r=\"13\" fill=\"#22303c\"/><circle cx=\"462\" cy=\"185\" r=\"13\" fill=\"#22303c\"/>\n<path d=\"M345 285 q55 34 110 0\" stroke=\"#22303c\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\"/>\n<line x1=\"400\" y1=\"55\" x2=\"400\" y2=\"385\" stroke=\"#fffdf8\" stroke-width=\"7\" stroke-dasharray=\"12 10\"/>\n<rect x=\"82\" y=\"300\" width=\"190\" height=\"58\" rx=\"14\" fill=\"#22303c\" transform=\"rotate(-6 177 329)\"/><text x=\"177\" y=\"337\" font-family=\"sans-serif\" font-size=\"25\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\" transform=\"rotate(-6 177 329)\">REAL?</text>\n<rect x=\"540\" y=\"300\" width=\"190\" height=\"58\" rx=\"14\" fill=\"#e4572e\" transform=\"rotate(5 635 329)\"/><text x=\"635\" y=\"337\" font-family=\"sans-serif\" font-size=\"25\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\" transform=\"rotate(5 635 329)\">FAKE?</text>\n<text x=\"400\" y=\"432\" font-family=\"sans-serif\" font-size=\"24\" font-weight=\"700\" fill=\"#5c4a7a\" text-anchor=\"middle\">ask for evidence instead</text>\n</svg>", "sim-swap-defence": "<svg viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><rect width=\"800\" height=\"450\" fill=\"#fdeeda\"/>\n<circle cx=\"105\" cy=\"390\" r=\"120\" fill=\"#f6d3a7\"/>\n<rect x=\"300\" y=\"45\" width=\"205\" height=\"365\" rx=\"34\" fill=\"#22303c\"/><rect x=\"320\" y=\"82\" width=\"165\" height=\"270\" rx=\"16\" fill=\"#fff8ec\"/>\n<circle cx=\"402\" cy=\"66\" r=\"7\" fill=\"#5a6a76\"/><rect x=\"370\" y=\"372\" width=\"65\" height=\"9\" rx=\"4\" fill=\"#5a6a76\"/>\n<g><path d=\"M355 140 h72 l28 28 v92 h-100 Z\" fill=\"#f2b84b\"/><rect x=\"378\" y=\"175\" width=\"54\" height=\"48\" rx=\"9\" fill=\"#fff3d6\"/><path d=\"M378 199 h54 M405 175 v48\" stroke=\"#c98d2e\" stroke-width=\"5\"/></g>\n<text x=\"402\" y=\"305\" font-family=\"sans-serif\" font-size=\"23\" font-weight=\"800\" fill=\"#22303c\" text-anchor=\"middle\">your number</text>\n<g stroke=\"#e4572e\" stroke-width=\"11\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M545 150 q80 8 92 78 M612 196 l27 40 l38-22\"/><path d=\"M650 345 q-72 18-112-32 M575 352 l-42-34 l6 46\"/></g>\n<rect x=\"585\" y=\"255\" width=\"150\" height=\"105\" rx=\"20\" fill=\"#31556b\" transform=\"rotate(10 660 307)\"/><circle cx=\"660\" cy=\"300\" r=\"24\" fill=\"#dff0ec\"/><path d=\"M622 345 q38-34 76 0\" stroke=\"#dff0ec\" stroke-width=\"13\" fill=\"none\" stroke-linecap=\"round\"/>\n<rect x=\"62\" y=\"105\" width=\"205\" height=\"58\" rx=\"29\" fill=\"#fffdf8\"/><text x=\"164\" y=\"142\" font-family=\"sans-serif\" font-size=\"25\" font-weight=\"800\" fill=\"#b3401f\" text-anchor=\"middle\">⚠ SIM swapped</text>\n</svg>",
"resize-image-for-whatsapp-dp-without-blur":"<svg viewBox=\"0 0 800 450\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"800\" height=\"450\" fill=\"#fdf3e7\"/><circle cx=\"620\" cy=\"90\" r=\"120\" fill=\"#f6c177\" opacity=\"0.5\"/><rect x=\"90\" y=\"70\" width=\"300\" height=\"300\" rx=\"26\" fill=\"#fffaf2\" stroke=\"#b45309\" stroke-width=\"6\" transform=\"rotate(-4 240 220)\"/><circle cx=\"240\" cy=\"190\" r=\"62\" fill=\"#f2c99b\"/><path d=\"M150 340c18-58 52-86 90-86s72 28 90 86\" fill=\"#2f857c\"/><circle cx=\"240\" cy=\"220\" r=\"118\" fill=\"none\" stroke=\"#e4572e\" stroke-width=\"7\" stroke-dasharray=\"16 12\"/><rect x=\"470\" y=\"120\" width=\"220\" height=\"220\" rx=\"110\" fill=\"#e9f5f1\" stroke=\"#276749\" stroke-width=\"6\"/><circle cx=\"580\" cy=\"205\" r=\"46\" fill=\"#f2c99b\"/><path d=\"M512 318c13-44 40-66 68-66s55 22 68 66\" fill=\"#7a5aa6\"/><path d=\"M408 225h44M438 208l18 17-18 17\" stroke=\"#e4572e\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"96\" y=\"420\" font-family=\"Georgia,serif\" font-size=\"30\" fill=\"#7c4a12\">Square first. Sharp second.</text></svg>",
"check-if-photo-has-gps-location-before-sharing":"<svg viewBox=\"0 0 800 450\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"800\" height=\"450\" fill=\"#eef4f1\"/><rect x=\"80\" y=\"60\" width=\"380\" height=\"300\" rx=\"18\" fill=\"#fffdf7\" stroke=\"#0f766e\" stroke-width=\"6\" transform=\"rotate(-3 270 210)\"/><rect x=\"110\" y=\"92\" width=\"320\" height=\"190\" fill=\"#bfe3d8\"/><circle cx=\"370\" cy=\"140\" r=\"30\" fill=\"#f6c177\"/><path d=\"M110 282l92-78 62 52 52-40 114 66z\" fill=\"#2f857c\"/><path d=\"M300 120c26 26 26 58 0 82l-36 36-36-36c-26-24-26-56 0-82 20-20 52-20 72 0z\" fill=\"#e4572e\"/><circle cx=\"264\" cy=\"152\" r=\"17\" fill=\"#fff7ed\"/><rect x=\"520\" y=\"96\" width=\"200\" height=\"258\" rx=\"22\" fill=\"#ffffff\" stroke=\"#7a5aa6\" stroke-width=\"6\" transform=\"rotate(3 620 225)\"/><text x=\"552\" y=\"150\" font-family=\"monospace\" font-size=\"24\" fill=\"#5d4485\">GPS</text><rect x=\"552\" y=\"168\" width=\"128\" height=\"16\" rx=\"8\" fill=\"#d9cdec\"/><rect x=\"552\" y=\"198\" width=\"96\" height=\"16\" rx=\"8\" fill=\"#d9cdec\"/><path d=\"M556 262l34 34M590 262l-34 34\" stroke=\"#c22e4a\" stroke-width=\"10\" stroke-linecap=\"round\"/><text x=\"96\" y=\"420\" font-family=\"Georgia,serif\" font-size=\"30\" fill=\"#14532d\">Check before you share.</text></svg>"};
function storyArtHTML(slug,cls,label){var svg=STORY_ART[slug];if(!svg)return '';return '<div class="storyArt '+(cls||'')+'"'+(label?' role="img" aria-label="'+esc(label)+'"':' aria-hidden="true"')+'>'+svg+'</div>'}
function blogSearchHTML(rssHref){return '<div class="blogToolsBar"><label class="blogSearch"><span aria-hidden="true">⌕</span><input type="search" data-blog-search placeholder="'+esc(T('blogSearchPh'))+'" aria-label="'+esc(T('blogSearchPh'))+'"></label><button type="button" class="blogBarBtn" data-rss-copy="'+rssHref+'">◉ '+esc(T('blogRss'))+'</button></div><p class="blogNoResults" data-blog-noresults>'+esc(T('blogNoResults'))+'</p>'}
function bindBlogSearch(root){var rssBtn=root.querySelector('[data-rss-copy]');if(rssBtn){rssBtn.addEventListener('click',function(){var url;try{url=new URL(rssBtn.getAttribute('data-rss-copy'),location.href).href}catch(e){url=rssBtn.getAttribute('data-rss-copy')}function ok(){if(typeof tfhToast==='function')tfhToast(T('blogRssCopied'),3800,'success')}function bad(){var ta=document.createElement('textarea');ta.value=url;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var done=false;try{done=document.execCommand('copy')}catch(e){}ta.remove();if(done)ok();else if(typeof tfhToast==='function')tfhToast(T('copyFailed')+' '+url,6000,'warn')}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok).catch(bad)}else bad()})}var inp=root.querySelector('[data-blog-search]');if(!inp)return;inp.addEventListener('input',function(){var q=inp.value.trim().toLowerCase();var shown=0;root.querySelectorAll('.blogCard,.insCard,.insFeat').forEach(function(c){var hit=!q||c.textContent.toLowerCase().indexOf(q)>=0;c.style.display=hit?'':'none';if(hit)shown++});var nr=root.querySelector('[data-blog-noresults]');if(nr)nr.style.display=shown?'none':'block'})}
function bindBlogActions(root){var saved=[];try{saved=JSON.parse(localStorage.getItem('tfh-saved-stories')||'[]')}catch(e){}
 root.querySelectorAll('[data-blog-act]').forEach(function(btn){var act=btn.getAttribute('data-blog-act');var url=location.href.split('#')[0];
  if(act==='save'&&saved.indexOf(url)>=0){btn.setAttribute('aria-pressed','true');btn.innerHTML='★ '+esc(T('blogSaved'))}
  btn.addEventListener('click',function(){
   if(act==='print'){window.print()}
   else if(act==='copy'){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){if(typeof tfhToast==='function')tfhToast(T('blogCopied'),2600,'success')})} }
   else if(act==='share'){var data={title:document.title,url:url};if(navigator.share){navigator.share(data).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(url);if(typeof tfhToast==='function')tfhToast(T('blogCopied'),2600,'success')}}
   else if(act==='save'){var i=saved.indexOf(url);if(i>=0){saved.splice(i,1);btn.setAttribute('aria-pressed','false');btn.innerHTML='★ '+esc(T('blogSave'))}else{saved.push(url);btn.setAttribute('aria-pressed','true');btn.innerHTML='★ '+esc(T('blogSaved'))}try{localStorage.setItem('tfh-saved-stories',JSON.stringify(saved))}catch(e){}}
  })})}

function renderBlog(){
 setMeta(T('blogTitle')+' — Miroriva',T('blogDek').slice(0,155));
 var cards=BLOG_POSTS.map(function(p){
  var title=p.titleKey?T(p.titleKey):p.title,dek=p.dekKey?T(p.dekKey):p.dek,cat=p.catKey?T(p.catKey):(p.cat||T('navBlog'));
  return '<a class="blogCard" href="'+blogHref('blog/'+p.slug+'/')+'">'+storyArtHTML(p.slug,'blogCardArt')+'<span class="blogCat">'+esc(cat)+'</span><h2>'+esc(title)+'</h2><p>'+esc(dek)+'</p>'+blogMetaHTML(p)+'<p style="margin:14px 0 0"><span class="blogRead">'+esc(T('blogReadGuide'))+' →</span></p></a>';
 }).join('');
 $('blogHub').innerHTML='<div class="blogHero"><span class="blogEyebrow">'+esc(T('navBlog'))+'</span><h1 id="blogTitle">'+esc(T('blogTitle'))+'</h1><p>'+esc(T('blogDek'))+'</p></div>'
  +blogSearchHTML(blogHref('blog/rss.xml'))
  +'<div class="blogGrid">'+cards+'</div>'
  +blogNewsHTML()
  +'<div class="blogEditorial">'+esc(T('blogEditorial'))+'</div>';
 bindBlogSearch($('blogHub'));
}
function renderBlogPost(p){
 if(p.sections){renderGenericGuide(p);return}
 setMeta(T(p.titleKey)+' — Miroriva',T(p.dekKey).slice(0,155));
 var toolCards=p.tools.map(function(slug){var t=registryBySlug(slug);if(!t)return '';var lt=toolText(t);
  return '<article class="card" style="position:relative"><a href="'+blogHref(slug+'/')+'" style="display:block;color:inherit;text-decoration:none"><h3>'+esc(lt.title)+'</h3><p>'+esc(lt.desc.split('.')[0])+'.</p>'+badgeHTML(t)+'<span class="cardCat"><i aria-hidden="true"></i>'+esc(T(CAT_LABEL[t.cat]||'chipAll'))+'</span></a></article>';
 }).join('');
 var rows=[['200 KB','~180 KB','compress-pdf-to-200kb-for-job-application','g1Row1'],
           ['200 KB','~180 KB','compress-pdf-to-200kb-for-job-application','g1Row2'],
           ['1 MB','~900 KB','compress-pdf-to-1mb-online-free','g1Row3']];
 /* Row 1 is the strict-slot case: point it at the 100KB tool. */
 rows[0]=['100 KB','~90 KB','compress-pdf-below-100kb-for-email','g1Row1'];
 var table='<div class="blogTableWrap"><table class="blogTable"><thead><tr><th>'+esc(T('g1ColLimit'))+'</th><th>'+esc(T('g1ColAim'))+'</th><th>'+esc(T('g1ColTool'))+'</th></tr></thead><tbody>'
  +rows.map(function(r){var t=registryBySlug(r[2]);var lt=t?toolText(t):{title:r[2]};
    return '<tr><td><b>'+r[0]+'</b><br/><span style="color:var(--muted)">'+esc(T(r[3]))+'</span></td><td><b>'+r[1]+'</b></td><td><a href="'+blogHref(r[2]+'/')+'">'+esc(lt.title)+'</a></td></tr>';}).join('')
  +'</tbody></table></div>';
 var steps=[1,2,3,4,5].map(function(n){return '<h3>'+esc(T('g1S'+n+'H'))+'</h3><p>'+esc(T('g1S'+n))+'</p>'}).join('');
 var faqs=[1,2,3,4].map(function(n){return '<details><summary>'+esc(T('g1Faq'+n+'Q'))+'</summary><p>'+esc(T('g1Faq'+n+'A'))+'</p></details>'}).join('');
 $('blogPost').innerHTML='<article class="blogArticle">'
  +'<p class="crumb"><a href="'+blogHref('blog/')+'">'+esc(T('blogBack'))+'</a></p>'
  +'<span class="blogEyebrow">'+esc(T(p.catKey))+'</span>'
  +'<h1 id="blogPostTitle">'+esc(T(p.titleKey))+'</h1>'
  +'<p class="blogDek">'+esc(T(p.dekKey))+'</p>'
  +'<div class="blogByline"><b>'+esc(T('blogByline'))+'</b><span aria-hidden="true">·</span><span>'+esc(T('blogUpdated'))+' '+esc(blogDateFmt(p.date))+'</span><span aria-hidden="true">·</span><span>'+esc(T('blogMinRead').replace('{n}',p.readMins))+'</span></div>'
  +storyArtHTML(p.slug,'insArt insHeroArt',T(p.titleKey))
  +'<div class="blogQuick"><h2>'+esc(T('g1QuickH'))+'</h2><p>'+esc(T('g1Quick'))+'</p></div>'
  +'<h2>'+esc(T('g1WhyH'))+'</h2><p>'+esc(T('g1Why'))+'</p>'
  +'<h2>'+esc(T('g1TableH'))+'</h2>'+table
  +'<h2>'+esc(T('g1StepsH'))+'</h2>'+steps
  +'<div class="blogWarn"><h2>⚠ '+esc(T('g1WarnH'))+'</h2><p>'+esc(T('g1Warn'))+'</p></div>'
  +'<h2>'+esc(T('g1StillH'))+'</h2><p>'+esc(T('g1Still'))+'</p>'
  +'<h2>'+esc(T('blogToolsH'))+'</h2><div class="grid">'+toolCards+'</div>'
  +'<h2>'+esc(T('blogFaqH'))+'</h2><div class="blogFaq">'+faqs+'</div>'
  +'<h2>'+esc(T('blogSourcesH'))+'</h2><ul class="blogSources"><li><a href="https://support.google.com/mail/answer/6584" rel="noopener" target="_blank">'+esc(T('g1Src1'))+'</a></li><li>'+esc(T('g1Src2'))+'</li></ul>'
  +moreGuidesHTML(p.slug)
  +'<div class="blogEditorial" style="margin-top:28px">'+esc(T('blogEditorial'))+'</div>'
  +'</article>';
}

function moreGuidesHTML(cur){var others=BLOG_POSTS.filter(function(x){return x.slug!==cur});if(!others.length)return '';return '<nav class="blogMore" aria-label="More guides"><h2>More guides</h2><ul>'+others.map(function(x){return '<li><a href="'+blogHref('blog/'+x.slug+'/')+'">'+esc(x.titleKey?T(x.titleKey):x.title)+'</a></li>'}).join('')+'</ul></nav>'}
function renderGenericGuide(p){
 setMeta(p.title+' — Miroriva',p.dek.slice(0,155));
 var toolCards=p.tools.map(function(slug){var t=registryBySlug(slug);if(!t)return '';var lt=toolText(t);
  return '<article class="card" style="position:relative"><a href="'+blogHref(slug+'/')+'" style="display:block;color:inherit;text-decoration:none"><h3>'+esc(lt.title)+'</h3><p>'+esc(lt.desc.split('.')[0])+'.</p>'+badgeHTML(t)+'<span class="cardCat"><i aria-hidden="true"></i>'+esc(T(CAT_LABEL[t.cat]||'chipAll'))+'</span></a></article>';
 }).join('');
 var secs=p.sections.map(function(sec,i){return '<h2 id="story-sec-'+i+'">'+esc(sec.h)+'</h2>'+sec.p.split('\n\n').map(function(par,j){return '<p'+(i===0&&j===0?' class="blogLead"':'')+'>'+esc(par)+'</p>'}).join('')}).join('');
 var faqs=(p.faqs||[]).map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('');
 var srcs=(p.sources||[]).map(function(x){return '<li><a href="'+esc(x[1])+'" rel="noopener" target="_blank">'+esc(x[0])+'</a></li>'}).join('');
 $('blogPost').innerHTML='<article class="blogArticle">'
  +'<p class="crumb"><a href="'+blogHref('blog/')+'">'+esc(T('blogBack'))+'</a></p>'
  +'<span class="blogEyebrow">'+esc(p.cat||T('navBlog'))+'</span>'
  +'<h1 id="blogPostTitle">'+esc(p.title)+'</h1>'
  +'<p class="blogDek">'+esc(p.dek)+'</p>'
  +'<div class="blogByline"><b>'+esc(T('blogByline'))+'</b><span aria-hidden="true">·</span><span>'+esc(T('blogUpdated'))+' '+esc(blogDateFmt(p.date))+'</span><span aria-hidden="true">·</span><span>'+esc(T('blogMinRead').replace('{n}',p.readMins))+'</span></div>'
  +(CUR_LANG!=='en'?'<div class="blogEditorial" style="margin:0 0 24px">'+esc(T('insEnglishNote'))+'</div>':'')
  +storyArtHTML(p.slug,'insArt insHeroArt',p.title)
  +blogActionsHTML()
  +'<div class="blogQuick"><h2>'+esc(T('g1QuickH'))+'</h2><p>'+esc(p.quick)+'</p></div>'
  +blogTocHTML(p.sections)+secs
  +'<h2>'+esc(T('blogToolsH'))+'</h2><div class="grid">'+toolCards+'</div>'
  +(faqs?'<h2>'+esc(T('blogFaqH'))+'</h2><div class="blogFaq">'+faqs+'</div>':'')
  +(srcs?'<h2>'+esc(T('blogSourcesH'))+'</h2><ul class="blogSources">'+srcs+'</ul>':'')
  +blogAuthorHTML()+blogNewsHTML()
  +blogPrevNextHTML(BLOG_POSTS,p.slug,function(x){return blogHref('blog/'+x+'/')},function(x){return x.titleKey?T(x.titleKey):x.title})
  +moreGuidesHTML(p.slug)
  +'<div class="blogEditorial" style="margin-top:28px">'+esc(T('blogEditorial'))+'</div></article>';
 bindBlogActions($('blogPost'));
}

function blogPostBySlug(slug){for(var i=0;i<BLOG_POSTS.length;i++)if(BLOG_POSTS[i].slug===slug)return BLOG_POSTS[i];return null}


/* Miroriva Insights (19 Dec 2026, Zain approved with change): proper
   blogger/magazine page, NO filters — categories are labels only.
   Tech/AI/blockchain/future articles tied to tools, 2-3 quality/week,
   original researched, no copied news, no price prediction. */
var INSIGHTS_POSTS=[{"author": "Miroriva Editorial", "category": "AI", "date": "2026-12-19", "dek": "A token is not quite a word. Once you see how models chop text into pieces, context windows, bills and strange spelling mistakes suddenly make sense.", "featured": true, "readMins": 3, "sections": [{"h": "The model never reads your sentence", "p": "You type words. The model receives numbers.\n\nBefore a large language model sees your prompt, a tokenizer cuts the text into tokens and replaces each token with an ID from a fixed vocabulary. A token might be a whole common word, part of a word, punctuation, a space attached to the next word, or a single character.\n\nThat one step explains a lot. The model is predicting the next token, not the next word, letter or idea. Its strengths and blind spots start with how text was sliced."}, {"h": "Why “strawberry” can trip a model up", "p": "Common English is compressed well. OpenAI gives a rough guide of about four characters, or three-quarters of a word, per token; 100 tokens are roughly 75 words. But that is only a planning estimate.\n\nUnusual names, code, numbers, emojis, repeated spaces and many non-English scripts can split into more pieces. Capitalisation and a leading space can also change the token. So asking a model to count letters inside a word can be oddly hard: the letters may never appear separately in its input.\n\nDifferent models use different tokenizers. The same paragraph can therefore cost different amounts and fill different amounts of memory on ChatGPT, Claude or another system. Anthropic even warns that newer Claude tokenizers can produce materially more tokens for the same text than earlier ones, so old counts should not be reused blindly."}, {"h": "Tokens are memory, speed and money", "p": "Three limits you meet in real products are all token limits.\n\nFirst, the context window is the working space for instructions, conversation, documents, tool results and the answer being produced. Fill it, and something must be shortened, summarised or left out.\n\nSecond, API pricing usually charges separately for input tokens you send and output tokens the model generates. Long documents, chat history and verbose answers all add up. Reasoning models may also use internal tokens you do not see as final text.\n\nThird, more tokens generally mean more computation and waiting. A tight prompt is not just cheaper; it can be faster and clearer."}, {"h": "Count before you commit", "p": "For a quick check, paste text into a token counter and compare models side by side. For production software, count the complete request, not just the visible prompt: system instructions, message formatting, tools, images and files can add tokens too.\n\nProviders offer official counting tools and endpoints for this. Even then, treat pre-counts as estimates where the provider says so, and check the usage reported after a real request.\n\nThe practical habit is simple: estimate first, leave room for the answer, and never assume words equal tokens. That small discipline prevents truncated documents, surprise bills and prompts that fail at the last moment."}], "slug": "ai-tokens-explained", "sources": [{"label": "OpenAI — Understanding and counting tokens", "url": "https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens"}, {"label": "OpenAI — Tokenizer", "url": "https://developers.openai.com/api/docs/tokenizer"}, {"label": "Anthropic — Token counting", "url": "https://platform.claude.com/docs/en/build-with-claude/token-counting"}], "takeaway": "Tokens are the unit of AI memory and cost. Count the actual model’s tokens, include hidden request parts, and always leave space for the reply.", "title": "AI Tokens Explained: The Small Pieces Behind Every Prompt, Price and Limit", "tools": ["ai-token-counter", "chatgpt-token-counter", "claude-token-counter", "context-window-calculator", "ai-api-pricing-calculator", "ai-subscription-comparison"]}, {"author": "Miroriva Editorial", "category": "Tech", "date": "2026-12-19", "dek": "Metadata, signatures and provenance records can reveal a file’s history. None of them, alone, proves that what the file shows is true.", "featured": false, "readMins": 3, "sections": [{"h": "A file carries clues about its past", "p": "Every photo, PDF and document is more than what you see on screen. Inside may sit creation and modification dates, software names, camera details, editing history, embedded thumbnails, signatures and records of later revisions.\n\nThose clues can be powerful. A PDF with several incremental updates was saved more than once. A photo whose software tag names an editor was probably exported or processed. A signed document changed after signing should fail its signature check.\n\nBut clues are not the same as proof. The honest question is not “real or fake?” It is “what evidence is present, how strong is it, and what could also explain it?”"}, {"h": "Missing metadata proves very little", "p": "Metadata is fragile. Messaging apps, social platforms and screenshot tools routinely strip or rewrite it. Exporting a file can remove camera data. Converting a document can erase its earlier history.\n\nSo an image with no EXIF data is not automatically AI-generated, edited or suspicious. It may simply have passed through a platform that cleaned it.\n\nThe reverse is also true. Metadata can be edited with ordinary tools. Dates can be wrong because a device clock was wrong. A creator name can be typed by anyone. Treat unsigned metadata as a statement inside the file, not as a witness under oath."}, {"h": "Signatures and provenance raise the bar", "p": "Cryptographic signatures are stronger because they bind a claim to exact bytes. Change the signed content and validation should detect the mismatch, provided the signature and certificate chain are checked properly.\n\nContent Credentials, built on the C2PA standard, extend this idea to media provenance. A signed manifest can record origin, edits and AI use, and a verifier can check whether that record is well-formed, untampered and signed by a trusted party.\n\nC2PA is careful about the limit: credentials do not judge whether provenance statements are true. They show who signed which claims about which file. A signed false claim is still false; an unsigned true photo is still true."}, {"h": "How to read an authenticity report", "p": "Look for bands of evidence, not a magic percentage. Strong evidence includes a valid signature covering the current file or a trusted provenance record that matches the content.\n\nMedium evidence includes consistent dates, software history and revision structure that fit the claimed story. Weak evidence includes a single editable field, missing metadata or a visual hunch.\n\nThen ask what is at stake. Sharing a meme needs less certainty than approving a contract, publishing news or accusing a person. For high-stakes files, get the original, compare hashes, verify signatures in trusted software and corroborate outside the file.\n\nDigital authenticity is detective work. Good tools show the clues, label their strength and refuse to pretend certainty they do not have."}], "slug": "edited-or-original-digital-authenticity-evidence", "sources": [{"label": "C2PA — Content Credentials Explainer", "url": "https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html"}, {"label": "C2PA — Content Credentials Specification", "url": "https://spec.c2pa.org/specifications/specifications/2.5/specs/ContentCredentials.html"}], "takeaway": "No single metadata field proves a file is original or fake. Weigh signed provenance most heavily, treat missing data cautiously, and corroborate important claims beyond the file.", "title": "Edited or Original? Why Digital Authenticity Is About Evidence, Not a Verdict", "tools": ["check-if-pdf-was-edited"]}, {"author": "Miroriva Editorial", "category": "Blockchain", "date": "2026-12-19", "dek": "A Bitcoin address is not random gibberish. Its format and checksum are designed to catch mistakes before money moves — but they cannot catch every mistake.", "featured": false, "readMins": 3, "sections": [{"h": "An address is a destination with instructions", "p": "A Bitcoin address encodes where coins should be locked and, indirectly, what kind of spending condition will unlock them. It is derived from a public key or a script, not chosen like a username.\n\nThat is why addresses look unfriendly. They are compact machine data dressed for copying, QR codes and careful checking, not for memorising.\n\nThe first characters hint at the type. Legacy addresses often start with 1, script-hash addresses with 3, native SegWit with bc1q and Taproot with bc1p. The prefix is useful, but the full string must still validate."}, {"h": "The checksum is the typo alarm", "p": "Older Base58Check addresses append a four-byte checksum taken from a double SHA-256 hash of the version and payload. Change a character and the recalculated checksum almost certainly will not match.\n\nNewer Bech32 addresses, defined in BIP 173 for SegWit version 0, use a six-character BCH checksum with strong error-detection guarantees. Bech32m, from BIP 350, is used for Taproot and later witness versions.\n\nThis is elegant safety engineering. A wallet can reject most mistyped, truncated or corrupted addresses before a transaction is created, instead of sending value into the void."}, {"h": "Valid does not mean correct", "p": "Here is the limit people miss: a checksum proves the address is internally consistent. It does not prove it belongs to the person you intend to pay.\n\nPaste the wrong valid address, scan the wrong QR code, fall for a substituted clipboard address or send to an address for the wrong network or asset, and the checksum may happily pass. Bitcoin transactions are generally irreversible once confirmed, so the human check still matters.\n\nNever type a long address by hand if you can copy or scan it. Compare the start and end characters on a trusted screen, confirm the network, and be suspicious if an address changes after pasting."}, {"h": "A safer sending routine", "p": "Get the address from the recipient through a channel you trust. Validate its format and checksum. Check that your wallet supports that address type. For a large or first payment, consider a small test transaction first, while remembering that fees and confirmation times vary.\n\nAlso protect the other side of the system. An address is public and safe to share for receiving; a private key or recovery phrase is not. No validator, website or support agent needs your seed phrase to check an address, and anyone asking for it is a red flag.\n\nChecksums catch typos. Careful habits catch the mistakes checksums cannot.\n\nThat division of labour is the real lesson. Cryptography is excellent at detecting corrupted data, but it cannot know your intention, identify a scammer or confirm that an invoice is genuine. Pair the built-in checksum with an out-of-band confirmation for important payments, and the humble address becomes much safer than it looks."}], "slug": "bitcoin-addresses-checksums-safety", "sources": [{"label": "Bitcoin Developer Guide — Transactions and address conversion", "url": "https://developer.bitcoin.org/devguide/transactions.html"}, {"label": "Bitcoin Reference — Transactions", "url": "https://developer.bitcoin.org/reference/transactions.html"}, {"label": "BIP 173 — Bech32 address format", "url": "https://bips.dev/173/?utm_source=www.osbbd.com&utm_medium=referral"}], "takeaway": "Bitcoin checksums make most typos detectable, but a valid address can still be the wrong destination. Validate the format, verify the recipient and never share a recovery phrase.", "title": "Bitcoin Addresses and Checksums: The Built-In Guard Against a Costly Typo", "tools": ["bitcoin-wallet-address-validator"]}, {"author": "Miroriva Editorial", "category": "Future", "date": "2026-12-19", "dek": "Files that never upload, tools that work offline and AI that runs locally — the humble browser tab is quietly turning into a private computer of its own.", "featured": false, "readMins": 3, "sections": [{"h": "From documents to software", "p": "The early web delivered pages. Then JavaScript made those pages interactive. Now the browser can edit documents, process images, analyse files, run databases and execute serious computation without asking a server to do the work.\n\nThat shift matters because the most sensitive part of many tasks is the file itself: a contract, a medical report, a photo, a prompt. If the tool runs locally, the file can stay on the device while the result is produced in front of you.\n\nNo upload does not automatically mean no tracking, and users should still read privacy claims carefully. But local processing removes a whole category of risk: data that never leaves cannot leak from a server it never reached."}, {"h": "WebAssembly brought real programs to the tab", "p": "WebAssembly is a compact, low-level code format designed for fast, sandboxed execution in the browser. Code written in languages such as C, C++ or Rust can be compiled to WebAssembly and run close to native speed.\n\nThat lets developers reuse mature libraries for PDFs, images, compression, cryptography and media instead of rewriting everything in JavaScript. The browser becomes a portable runtime: open a link, and the program arrives safely without an install.\n\nThe sandbox is the bargain. Web apps get power, but only through permissions and APIs the browser controls. They cannot freely roam your disk or hardware."}, {"h": "GPUs and small AI models join in", "p": "WebGPU exposes the device graphics processor for general computation, not just games and visuals. That is the kind of parallel maths AI models need, so smaller models can now summarise, classify, transcribe or generate inside a browser tab on suitable hardware.\n\nBrowsers are also experimenting with built-in AI features and on-device models. The promise is instant help with better privacy and no per-request server cost. The limits are real too: model downloads can be large, phones vary widely, batteries drain, and a small local model will not match the largest cloud systems.\n\nExpect a hybrid future. Private, quick and offline work happens locally; heavy reasoning, fresh data and huge models still call the cloud when the user chooses."}, {"h": "What good on-device tools owe you", "p": "Local-first should be visible, not a slogan. A trustworthy tool says what stays on the device, works without an account where possible, loads heavy code only when needed and still functions on a modest phone.\n\nIt should also fail honestly. If a browser lacks WebGPU, a file is too large or a hardware feature is blocked, the page should explain the limit and offer a fallback instead of spinning forever.\n\nThe browser will not replace every native app. But for everyday tools, the direction is clear: less uploading, less waiting, more capability in the tab you already have open. The future is not just in the cloud. Increasingly, it is in your hand."}], "slug": "browser-as-app-on-device-future", "sources": [{"label": "WebAssembly — Core Specification overview", "url": "https://webassembly.github.io/spec/core/intro/overview.html"}, {"label": "MDN — GPUDevice adapterInfo and WebGPU", "url": "https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/adapterInfo"}], "takeaway": "WebAssembly, WebGPU and on-device AI are turning browsers into private, portable app platforms — powerful, but still bounded by hardware, permissions and honest fallbacks.", "title": "The Browser Is Becoming the App: Why the Future Runs on Your Device", "tools": ["ai-token-counter", "check-if-pdf-was-edited", "subnet-calculator"]},{"author": "Miroriva Editorial", "category": "AI", "date": "2026-12-21", "dek": "Chatbots answered questions. Agents book, buy, file and fix. That small change — from talking to acting — is where the real future, and the real risk, begins.", "featured": false, "readMins": 4, "sections": [{"h": "The moment it stopped feeling like chat", "p": "Imagine asking for help with a refund and watching the software open the order page, read the policy, draft the message and wait for your tap before sending. Nothing magical happened. But something important changed: the system did not just describe the steps. It took them.\n\nThat is the line between a chatbot and an agent. A chatbot produces text. An agent pursues a goal across tools — searching, clicking, calling APIs, checking its own work and trying again when something fails."}, {"h": "Why everyone suddenly wants one", "p": "Agents promise the boring parts of digital life handled: comparing prices, filling forms, sorting inboxes, updating spreadsheets, watching for changes. For a small business owner, that is not a toy. It is hours back every week.\n\nThe technology underneath is not one breakthrough but a stack: stronger reasoning models, tool use, memory, and cheaper inference. Put together, software can now hold a multi-step plan long enough to finish it."}, {"h": "The risk is not rebellion. It is confidence.", "p": "The realistic danger is quieter than science fiction. An agent with your payment method, email and files can make a confident mistake at machine speed: book the wrong date, email the wrong person, delete the wrong folder.\n\nPrompt injection makes it sharper. If an agent reads web pages and documents, hidden instructions inside that content may try to steer it. The defence is boring and effective: least-privilege access, spending limits, confirmation before irreversible actions, and logs a human can actually read."}, {"h": "How to welcome an agent into your life", "p": "Start narrow. Let it research and draft before it sends and spends. Keep a human checkpoint on money, messages and deletions. Ask what it accessed and why.\n\nAgents are coming to browsers, phones and offices whether we feel ready or not. The winners will not be the people who surrender the most control. They will be the people who delegate the chore and keep the judgement."}], "slug": "ai-agents-knock-on-the-door", "sources": [{"label": "Anthropic — Building effective agents", "url": "https://www.anthropic.com/engineering/building-effective-agents"}, {"label": "OpenAI — Agents guide", "url": "https://platform.openai.com/docs/guides/agents"}], "takeaway": "Agents turn AI from advisor into actor. Give them narrow jobs, clear limits and a human checkpoint before anything irreversible.", "title": "AI Agents Are Knocking: When Software Starts Doing, Not Just Answering", "tools": ["ai-token-counter", "context-window-calculator"]},{"author": "Miroriva Editorial", "category": "Security", "date": "2026-12-21", "dek": "Credential stuffing, phishing and reused passwords do most of the damage online. The good news: a few unglamorous habits stop almost all of it.", "featured": false, "readMins": 4, "sections": [{"h": "The attack is mostly automated", "p": "Somewhere, a script is trying leaked email and password pairs against thousands of websites. It is called credential stuffing, and it works for one reason: people reuse passwords. One breached shopping site becomes the key to email, banking and social accounts.\n\nThis is not a genius hacker in a hoodie. It is volume, patience and human habit."}, {"h": "Phishing wears a better costume now", "p": "The other classic is the urgent message: account locked, parcel waiting, invoice attached. AI has made these lures fluent in every language, with logos and tone copied well.\n\nThe tell is rarely spelling any more. It is pressure. Real services can wait while you open the official app yourself instead of tapping the link you were sent."}, {"h": "The short, boring, effective defence", "p": "Use a password manager so every account gets a long, unique password you never memorise. Turn on passkeys or two-factor authentication, starting with email — email resets everything else. Keep devices updated. Back up what matters.\n\nNone of this is exciting. All of it works. Security advice survives because the attacks, underneath the costume, rarely change."}, {"h": "If an account falls", "p": "Change the password from a clean device, revoke other sessions, check recovery email and phone, and turn on two-factor. Then change that password anywhere else it was reused — that last step is the one people skip, and the one attackers count on.\n\nYou cannot make yourself unhackable. You can make yourself a much harder target than the next account on the list, and automated attacks move on quickly."}], "slug": "password-attacks-how-to-stay-safe", "sources": [{"label": "NIST — Digital identity guidelines", "url": "https://pages.nist.gov/800-63-3/"}, {"label": "CISA — Use strong passwords", "url": "https://www.cisa.gov/secure-our-world/use-strong-passwords"}], "takeaway": "Unique passwords in a manager, passkeys or two-factor everywhere important, and suspicion of urgent login links stop most account attacks.", "title": "Your Password Is Being Guessed Right Now: A Calm Guide to Staying Safe", "tools": ["check-if-pdf-was-edited"]},{"author": "Miroriva Editorial", "category": "Surveillance", "date": "2026-12-21", "dek": "Cameras used to record. Now they identify, track and predict. The technology is impressive; the question is who it answers to.", "featured": false, "readMins": 4, "sections": [{"h": "From recording to recognising", "p": "A traditional camera is a witness with a bad memory: footage nobody watches unless something happens. Add AI and the camera becomes an analyst. It can flag a face, follow a person across a station, read a plate, detect loitering, even estimate emotion.\n\nThat shift — from storing images to making judgements — is the whole story."}, {"h": "The honest case for it", "p": "Supporters point to found missing children, identified suspects and faster emergency response. Some of those wins are real. A tool that searches hours of footage in seconds can help when minutes matter.\n\nPretending the technology has no legitimate use makes the conversation weaker, not stronger."}, {"h": "The honest case against", "p": "Face recognition accuracy varies by demographics and conditions, and a false match can mean a police stop for an innocent person. Beyond errors sits the slower risk: function creep. A system installed for serious crime quietly expands to fines, protests and everyday movement.\n\nWhen people know they may be identified anywhere, behaviour changes. That chilling effect is hard to measure and easy to dismiss — until it is your meeting, your clinic visit, your life being logged."}, {"h": "Questions every city should answer", "p": "What is the system for, exactly? How long is data kept? Who can search it, and is every search logged? What accuracy was independently tested, on whom? How does a wrongly flagged person appeal?\n\nCities that answer those questions in public deserve more trust than cities that buy the cameras first. The watching is coming either way. The accountability is a choice."}], "slug": "surveillance-cameras-ai-watching", "sources": [{"label": "EFF — Face recognition", "url": "https://www.eff.org/issues/face-recognition"}, {"label": "NIST — Face recognition vendor test", "url": "https://www.nist.gov/programs-projects/face-recognition-vendor-test-frvt"}], "takeaway": "AI surveillance is a governance question before it is a technology question: purpose, accuracy, retention, oversight and the right to challenge mistakes.", "title": "The Camera Is Learning to Recognise You: AI, Cities and the Watching Question", "tools": ["check-if-pdf-was-edited"]},{"author": "Miroriva Editorial", "category": "Robots", "date": "2026-12-21", "dek": "No humanoid drama, no rebellion — just quiet machines moving shelves at 3 a.m. The robot revolution arrived as logistics.", "featured": false, "readMins": 4, "sections": [{"h": "The shelf comes to the human", "p": "Walk into a modern fulfilment centre and the strangest thing is the calm. Low orange robots glide under shelves, lift them, and carry them to a worker who picks items without walking kilometres per shift.\n\nIt looks undramatic. It is also one of the largest robot deployments on Earth, running every day, largely out of sight."}, {"h": "Why warehouses went first", "p": "Warehouses are robot-friendly: flat floors, predictable objects, repeatable routes, and a clear measure of success. Humans are brilliant at judgement and terrible at walking the same aisle ten thousand times. Robots are the reverse.\n\nSo the winning design splits the job. Machines move and fetch; people handle the odd shapes, damaged boxes and exceptions."}, {"h": "What happens to the workers", "p": "This is where honesty matters. Automation removes some tasks, creates others — robot technicians, flow controllers, maintenance — and intensifies pace for the roles that remain. The question is not only how many jobs, but what kind: safer and more skilled, or monitored and squeezed?\n\nDifferent companies answer differently, and workers notice the difference before shareholders do."}, {"h": "The preview of everywhere else", "p": "Hospitals, farms, kitchens and streets will follow the warehouse pattern: not one general robot doing everything, but many narrow machines doing one thing tirelessly.\n\nThe future of robots is less like a movie and more like plumbing — invisible when it works, essential once it exists, and worth governing before it is everywhere."}], "slug": "warehouse-robots-work", "sources": [{"label": "Amazon — Robotics and technology", "url": "https://www.aboutamazon.com/news/operations/amazon-robotics"}, {"label": "IFR — World Robotics report", "url": "https://ifr.org/worldrobotics/"}], "takeaway": "Warehouse robots show how automation really spreads: narrow, useful, tireless machines — and a human job that changes rather than simply vanishes.", "title": "Inside the Warehouse, the Robots Are Already at Work", "tools": ["refresh-rate-test-online", "screen-resolution-checker"]},{"author": "Miroriva Editorial", "category": "Tech", "date": "2026-12-21", "dek": "Everyone wants a button that says real or fake. The honest tools refuse — and that refusal is exactly why they can be trusted.", "featured": false, "readMins": 4, "sections": [{"h": "The button everyone wants", "p": "A shocking video lands in the family group. Within minutes someone asks the question of the decade: is it real?\n\nThe market happily sells an answer — upload, wait, receive a percentage. It feels like certainty. It is usually a guess wearing a lab coat."}, {"h": "Why detectors struggle", "p": "Generators improve monthly; detectors train on yesterday's fakes. Compression, cropping and re-uploading strip the very artefacts detectors look for. A score trained on one kind of fake may say nothing about the next.\n\nWorst of all, a percentage hides its reasoning. Ninety percent fake based on what? Nobody can cross-examine a number."}, {"h": "Evidence behaves better", "p": "Provenance asks a different question: where did this file come from, who signed it, what edits are recorded? Metadata, signatures and Content Credentials cannot prove a scene was true — but they can prove a file's history, and history is checkable.\n\nCombine that with corroboration — other angles, original sources, reverse search, context that fits — and you get something sturdier than a score: a case."}, {"h": "A calmer habit for a noisy feed", "p": "Slow down before sharing. Look for the original source. Check whether reputable outlets carry it. Treat a lone dramatic clip as a claim, not a fact.\n\nThe deepfake era will not be survived by better buttons alone. It will be survived by people who ask for evidence — and tools honest enough to show their working."}], "slug": "deepfake-evidence-not-verdict", "sources": [{"label": "C2PA — Content Credentials", "url": "https://c2pa.org/"}, {"label": "Sensity — Deepfake detection research", "url": "https://sensity.ai/"}], "takeaway": "Trust evidence bands, provenance and corroboration over any single real-or-fake score — especially when the stakes are high.", "title": "A Deepfake Detector Cannot Save You. Evidence Might.", "tools": ["check-if-pdf-was-edited"]},{"author": "Miroriva Editorial", "category": "Security", "date": "2026-12-21", "dek": "Your phone number resets your bank, email and social life. Criminals noticed. Here is how SIM-swap fraud works — and how to make it fail.", "featured": false, "readMins": 4, "sections": [{"h": "Your number is a master key", "p": "We built modern security on a quiet assumption: whoever receives the SMS code is you. Banks, email and social platforms all lean on it.\n\nA SIM swap attacks that assumption directly. The criminal convinces or bribes a carrier to move your number to their SIM. Your phone goes silent. Their phone starts receiving your reset codes."}, {"h": "How the twenty minutes unfold", "p": "First comes research: leaked data, social media, a date of birth here, an address there. Then a call or store visit impersonating you, armed with just enough detail. Once the number moves, password resets cascade — email first, then everything email can unlock.\n\nVictims often notice only the lost signal, and assume a network problem. That delay is the attacker's working window."}, {"h": "Make the swap fail", "p": "Set a carrier account PIN or port-freeze where offered, and never reuse that PIN elsewhere. Move important accounts from SMS codes to authenticator apps or passkeys. Keep recovery email secured as fiercely as the bank.\n\nShare less identifying detail publicly. The questions carriers ask are only as strong as the answers strangers cannot find."}, {"h": "If your signal dies suddenly", "p": "Treat it as an emergency, not an inconvenience. Contact the carrier from another phone, freeze the line, then secure email and banking. Document times; disputes go better with a timeline.\n\nYour number became a key without anyone asking your permission. The defence is to treat it like one."}], "slug": "sim-swap-defence", "sources": [{"label": "FCC — SIM swap fraud", "url": "https://www.fcc.gov/consumers/guides/sim-swap-fraud"}, {"label": "CISA — Phishing guidance", "url": "https://www.cisa.gov/secure-our-world/recognize-and-report-phishing"}], "takeaway": "Protect the number like a master key: carrier PIN, app-based or passkey two-factor, and fast action if signal dies without reason.", "title": "The SIM Swap: How a Stranger Becomes You in Twenty Minutes", "tools": ["check-if-pdf-was-edited"]}];
function insCatKey(c){return c==='AI'?'insCatAI':c==='Blockchain'?'insCatChain':c==='Future'?'insCatFuture':c==='Security'?'insCatSecurity':c==='Surveillance'?'insCatSurveillance':c==='Robots'?'insCatRobots':'insCatTech'}
function insArtClass(c){return c==='AI'?'insArtAI':c==='Blockchain'?'insArtChain':c==='Future'?'insArtFuture':c==='Security'?'insArtSecurity':c==='Surveillance'?'insArtSurveillance':c==='Robots'?'insArtRobots':'insArtTech'}
function insGlyph(c){return c==='AI'?'AI':c==='Blockchain'?'₿':c==='Future'?'◎':c==='Security'?'⛨':c==='Surveillance'?'◉':c==='Robots'?'⚙':'⌘'}
function insHref(path){if(typeof window!=='undefined'&&window.__PAGE_SLUG!==undefined){var s=window.__PAGE_SLUG||'';var depth=s.indexOf('insights/')===0?'../../':(s?'../':'');return depth+path;}return '#/'+path.replace(/\/$/,'')}
function insMetaHTML(p){return '<div class="insMeta"><b>'+esc(T('insByline'))+'</b><span aria-hidden="true">·</span><span>'+esc(blogDateFmt(p.date))+'</span><span aria-hidden="true">·</span><span>'+esc(T('insMinRead').replace('{n}',p.readMins))+'</span></div>'}
function insArtHTML(p){return storyArtHTML(p.slug,'insArt')||'<div class="insArt '+insArtClass(p.category)+'" aria-hidden="true"><span class="insGlyph">'+insGlyph(p.category)+'</span></div>'}
function renderInsights(){
 setMeta(T('insTitle')+' — Miroriva',T('insDek').slice(0,155));
 var f=INSIGHTS_POSTS[0];
 var cards=INSIGHTS_POSTS.slice(1).map(function(p){
  return '<a class="insCard" href="'+insHref('insights/'+p.slug+'/')+'">'+insArtHTML(p)+'<div class="insCardBody"><span class="insCat">'+esc(T(insCatKey(p.category)))+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.dek)+'</p>'+insMetaHTML(p)+'<p style="margin:14px 0 0;flex:none"><span class="blogRead">'+esc(T('insRead'))+' →</span></p></div></a>';
 }).join('');
 var rail=INSIGHTS_POSTS.slice(0,4).map(function(p){return '<a href="'+insHref('insights/'+p.slug+'/')+'"><span class="insCat">'+esc(T(insCatKey(p.category)))+'</span><b>'+esc(p.title)+'</b>'+insMetaHTML(p)+'</a>'}).join('');
 $('insightsHub').innerHTML='<div class="insMast"><span class="insKicker">'+esc(T('navInsights'))+'</span><h1 id="insTitle">'+esc(T('insTitle'))+'</h1><p>'+esc(T('insDek'))+'</p>'
  +blogSearchHTML(insHref('insights/rss.xml'))
  +'<a class="insFeat" href="'+insHref('insights/'+f.slug+'/')+'">'+insArtHTML(f)+'<div class="insFeatBody"><span class="insCat">'+esc(T('insFeatured'))+' · '+esc(T(insCatKey(f.category)))+'</span><h2>'+esc(f.title)+'</h2><p>'+esc(f.dek)+'</p>'+insMetaHTML(f)+'<p style="margin:16px 0 0"><span class="blogRead">'+esc(T('insRead'))+' →</span></p></div></a>'
  +'<h2 class="insLatestH">'+esc(T('blogMostRead'))+'</h2><div class="insRail">'+rail+'</div>'
  +'<h2 class="insLatestH">'+esc(T('insLatest'))+'</h2><div class="insGrid">'+cards+'</div>'
  +blogNewsHTML()
  +'<div class="blogEditorial">'+esc(T('insEditorial'))+'</div>';
 bindBlogSearch($('insightsHub'));
}
function renderInsightsPost(p){
 setMeta(p.title+' — '+T('insTitle'),p.dek.slice(0,155));
 var toolCards=p.tools.map(function(slug){var t=registryBySlug(slug);if(!t)return '';var lt=toolText(t);
  return '<article class="card" style="position:relative"><a href="'+insHref(slug+'/')+'" style="display:block;color:inherit;text-decoration:none"><h3>'+esc(lt.title)+'</h3><p>'+esc(lt.desc.split('.')[0])+'.</p>'+badgeHTML(t)+'<span class="cardCat"><i aria-hidden="true"></i>'+esc(T(CAT_LABEL[t.cat]||'chipAll'))+'</span></a></article>';
 }).join('');
 var more=INSIGHTS_POSTS.filter(function(x){return x.slug!==p.slug}).map(function(x){
  return '<a class="insCard" href="'+insHref('insights/'+x.slug+'/')+'">'+insArtHTML(x)+'<div class="insCardBody"><span class="insCat">'+esc(T(insCatKey(x.category)))+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.dek)+'</p>'+insMetaHTML(x)+'</div></a>';
 }).join('');
 var secs=p.sections.map(function(sec,i){var pars=sec.p.split('\n\n').map(function(par,j){return '<p'+(i===0&&j===0?' class="blogLead"':'')+'>'+esc(par)+'</p>'}).join('');return '<h2 id="story-sec-'+i+'">'+esc(sec.h)+'</h2>'+pars+(i===1?'<blockquote class="blogPull">'+esc(p.takeaway)+'</blockquote>':'')}).join('');
 var srcs=p.sources.map(function(x){return '<li><a href="'+esc(x.url)+'" rel="noopener" target="_blank">'+esc(x.label)+'</a></li>'}).join('');
 $('insightsPost').innerHTML='<article class="insArticle">'
  +'<p class="crumb"><a href="'+insHref('insights/')+'">'+esc(T('insBack'))+'</a></p>'
  +'<span class="blogEyebrow">'+esc(T(insCatKey(p.category)))+'</span>'
  +'<h1 id="insPostTitle">'+esc(p.title)+'</h1>'
  +'<p class="blogDek">'+esc(p.dek)+'</p>'
  +'<div class="blogByline"><b>'+esc(T('insByline'))+'</b><span aria-hidden="true">·</span><span>'+esc(blogDateFmt(p.date))+'</span><span aria-hidden="true">·</span><span>'+esc(T('insMinRead').replace('{n}',p.readMins))+'</span></div>'
  +(CUR_LANG!=='en'?'<div class="blogEditorial" style="margin:0 0 24px">'+esc(T('insEnglishNote'))+'</div>':'')
  +storyArtHTML(p.slug,'insArt insHeroArt',p.title)
  +blogActionsHTML()+blogTocHTML(p.sections)+secs
  +'<div class="insTake"><h2>'+esc(T('insTakeaway'))+'</h2><p>'+esc(p.takeaway)+'</p></div>'
  +'<h2>'+esc(T('insRelatedTools'))+'</h2><div class="grid">'+toolCards+'</div>'
  +'<h2>'+esc(T('insSources'))+'</h2><ul class="blogSources">'+srcs+'</ul>'
  +'<h2>'+esc(T('insMore'))+'</h2><div class="insGrid">'+more+'</div>'
  +blogAuthorHTML()+blogNewsHTML()
  +blogPrevNextHTML(INSIGHTS_POSTS,p.slug,function(x){return insHref('insights/'+x+'/')},function(x){return x.title})
  +'<div class="blogEditorial" style="margin-top:28px">'+esc(T('insEditorial'))+'</div></article>';
 bindBlogActions($('insightsPost'));
}
function insightsPostBySlug(slug){for(var i=0;i<INSIGHTS_POSTS.length;i++)if(INSIGHTS_POSTS[i].slug===slug)return INSIGHTS_POSTS[i];return null}

function route(){
  var h=(window.__PAGE_SLUG||'')||location.hash.replace(/^#\//,'')||routeFromPath();
  var views=['view-home','view-tool','view-about','view-contact','view-privacy','view-terms','view-disclaimer','view-verify-report','view-categories','view-category','view-blog','view-blog-post','view-insights','view-insights-post'];
  views.forEach(function(v){var el=$(v);if(el)el.classList.remove('on')});
  var hub=hubBySlug(h);
  var t=registryBySlug(h);
  if(t&&!$('view-tool')){location.href=(window.__PAGE_SLUG?'../':'')+h+'/';return;} /* PM 1 Jan 2027: shell-trimmed page + stale hash must not blank */
  if(hub){renderCategoryHub(hub);$('view-category').classList.add('on');}
  else if(h==='blog'){renderBlog();$('view-blog').classList.add('on');}
  else if(h.indexOf('blog/')===0&&blogPostBySlug(h.slice(5))){renderBlogPost(blogPostBySlug(h.slice(5)));$('view-blog-post').classList.add('on');}
  else if(h==='insights'){renderInsights();$('view-insights').classList.add('on');}
  else if(h.indexOf('insights/')===0&&insightsPostBySlug(h.slice(9))){renderInsightsPost(insightsPostBySlug(h.slice(9)));$('view-insights-post').classList.add('on');}
  else if(h==='categories'){renderHubTiles();setMeta(T('hubBrowse')+' — Miroriva',hubTpl(T('hubIntroTpl'),{nameKey:'hubBrowse',title:T('hubBrowse')},visibleTools().length).slice(0,155));$('view-categories').classList.add('on');}
  else if(t){openTool(t);$('view-tool').classList.add('on');}
  else if(h==='about'){$('view-about').classList.add('on');setMeta('About — Miroriva','About Miroriva — free PDF and image tools that run in your browser. No signup, no upload, files stay on your device.');}
  else if(h==='contact'){$('view-contact').classList.add('on');setMeta('Contact — Miroriva','Contact Miroriva — a question, a tool that failed, or a tool you wish existed? Email us; your files stay on your device.');}
  else if(h==='privacy'){$('view-privacy').classList.add('on');setMeta('Privacy Policy — Miroriva','Miroriva Privacy Policy — files are processed in your browser and never uploaded. No accounts, no signup.');}
  else if(h==='terms'){$('view-terms').classList.add('on');setMeta('Terms of Service — Miroriva','Miroriva Terms of Service — free tools provided as-is, files processed on your device, use only files you have the right to use.');}
  else if(h==='verify-report'){$('view-verify-report').classList.add('on');setMeta('Verify this report — Miroriva','Verify a Miroriva report: scan the QR code, paste the report text, and check the checksum on your device. Nothing is uploaded.');tfhVerifyPrefill();}
  else if(h==='disclaimer'){$('view-disclaimer').classList.add('on');setMeta('Disclaimer — Miroriva','Miroriva Disclaimer — results are provided as-is, calculator results are estimates, not financial, legal or medical advice.');}
  else{$('view-home').classList.add('on');var sh=seoFor('__home__');if(sh)setMeta(sh.title.indexOf('Miroriva')===0?sh.title:sh.title+' — Miroriva',sh.meta);else setMeta('Miroriva — Every Free Online Tool You Need, in One Place','Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.');}
  if(!t){var oldLd=document.getElementById('faqJsonLd');if(oldLd)oldLd.remove();}
  /* Skip link always targets the view now on screen (QA TFH-A11Y-001). */
  try{var _sk=$('skipLink'),_on=document.querySelector('main.view.on');
    if(_sk&&_on){_sk.setAttribute('href','#'+_on.id);_on.setAttribute('tabindex','-1')}}catch(e){}
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);

/* open a tool page: registry config + the module's own pieces */
/* "What to enter" fallback for file tools without their own guide:
   which file to drop, and what happens with a wrong file. Built from the
   registry entry, so it is always accurate for that tool. */
function fileGuide(t){
  if(!t||t.noFile||t.guideOnly)return '';
  var h=t.hint||t.accept||'a file';
  return '<div class="enterGuide"><h3>What to enter</h3><p>'+(t.multiple?'Files: ':'File: ')+esc(h)+'. '+(t.multiple?'Add as many as you like':'One file at a time')+', each under 100 MB. A file of the wrong type is refused with a message and nothing is uploaded — your file never leaves your device.</p></div>';
}
function tfhArchFor(cat){if(/^(pdf-|image-)/.test(cat))return 'file';if(['loan-finance','income-tax','saving-investing'].indexOf(cat)>-1)return 'finance';if(['health-fitness','medical-tests'].indexOf(cat)>-1)return 'health';if(cat==='hardware-tests')return 'hardware';if(cat==='text-tools')return 'text';if(['math','student-education','time-date'].indexOf(cat)>-1)return 'math';return 'ai'}
function openToolNow(t){
  cur=t;document.body.dataset.cat=t.cat;document.body.dataset.arch=tfhArchFor(t.cat);SharedUtils.reset();
  if(window.tfhRecordUse)tfhRecordUse(t.id);
  (function(){var h=$('tTitle');if(h&&h.parentNode){var old=h.parentNode.querySelector('.favStar');if(old)old.remove();var w=document.createElement('div');w.innerHTML=tfhStarHTML(t);var b=w.firstChild;b.style.position='static';b.style.float='inline-end';h.parentNode.insertBefore(b,h)}})();
  var mod=TOOL_MODULES[t.id];
  var seo=SEO_CONTENT[t.id]||{};
  var lt=toolText(t);var si=seoFor(t.id);
  if(si)setMeta(si.title.indexOf('Miroriva')===0?si.title:si.title+' — Miroriva', si.meta);
  else setMeta(t.title+' — Miroriva', t.meta||t.desc.slice(0,155));
  var cc=$('tCatCrumb');if(cc){var hub=hubForCat(t.cat);var umb=(t.cat==='ai-world'||t.cat==='digital-money-crypto'||t.cat==='internet-network'||t.cat==='digital-authenticity-forensics')?'<a href="'+hubHref('digital-and-ai-world-tools-online')+'">'+esc(T('hubDigitalAiWorld'))+'</a> · ':'';var hn=hub?hubName(hub):'',cn=T(CAT_LABEL[t.cat]||'');cc.innerHTML=hub?umb+'<a href="'+hubHref(hub.slug)+'">'+esc(hn)+'</a>'+(cn&&cn!==hn?' · '+esc(cn):''):esc(cn)}
  var gh=$('guideH');if(gh)gh.textContent=GUIDE_H[CUR_LANG]||'Guide, details & FAQs';
  var ba=$('bottomAll');if(ba)ba.textContent=T('crumbAll');
  $('tTitle').textContent=si?si.title:lt.title;
  $('tDesc').textContent=lt.desc;
  $('tHowtoH').textContent=T('howToUse')+(si?si.title:lt.title);
  $('tAboutH').textContent=T('aboutPrefix')+(si?si.title:lt.title);
  $('tFaqH').textContent=T('faqPrefix')+(si?si.title:lt.title);
  $('tRelH').textContent=T('relatedH');
  var p2=$('phase2Box');
  if(p2)p2.innerHTML=(CUR_LANG!=='en'&&!TOP10_IDS[t.id]&&!PHASE2_DONE[t.id])?'<div class="phase2Note">'+esc(T('phase2'))+'</div>':'';
  var b=$('tBadge');
  b.textContent=t.partial?partialLabel(t):(isNewTool(t)?T('toolNew'):T('toolOk'));
  b.className='badge'+(t.partial?' partial':(isNewTool(t)?' new':''));
  $('tNote').innerHTML=t.partial?'<div class="note"><strong>Honest status:</strong> '+esc(lt.desc)+'</div>':(t.id==='unlock-pdf'?'<div class="note"><strong>Your own files only.</strong> Use this only on PDFs that belong to you.</div>':'');
  $('dropHint').textContent=T('dropHint')+((CUR_LANG==='en'&&t.hint)?' · '+t.hint:'');
  tfhTrustRender(t);
  $('uploadBtn').textContent=T('uploadBtn');
  $('againBtn').textContent=t.noFile?T('resetBtn'):T('againBtn');
  var fi=$('fileInput');fi.accept=t.accept;fi.multiple=!!t.multiple;
  /* noFile tools (calculators, text tools) hide the upload box entirely */
  $('drop').style.display=(t.noFile||t.guideOnly)?'none':'';$('fileList').style.display=(t.noFile||t.guideOnly)?'none':'';$('runBtn').style.display=t.guideOnly?'none':'';$('prog').style.display=t.guideOnly?'none':'';$('status').style.display=t.guideOnly?'none':'';$('resultBox').style.display=t.guideOnly?'none':'';
  var ctl=mod&&mod.controls?mod.controls():'';
  $('tControls').innerHTML=ctl;$('tControls').style.display=ctl?'grid':'none';
  /* Screen-reader result announcement (2 Jan 2027 extra run): medical/
     health briefs are written into div[id$="Out"] with no live region,
     so Low/Normal/High results were silent. Hardware Out areas hold
     continuous meters and stay non-live; tfhHwAlert announces states. */
  if(t.cat==='medical-tests'||t.cat==='health-fitness'){
    $('tControls').querySelectorAll('div[id$="Out"]').forEach(function(el){el.setAttribute('aria-live','polite')});
  }
  var isTop10=!!TOP10_IDS[t.id];
  var isP2=!!PHASE2_DONE[t.id];
  var locPack=(CUR_LANG!=='en'&&(isTop10||isP2)&&HOWTO_I18N[CUR_LANG])?HOWTO_I18N[CUR_LANG][t.id]:null;
  $('runBtn').textContent=(locPack&&locPack.cta)?locPack.cta:(t.cta&&CUR_LANG==='en'?t.cta:(T('processPrefix')+(si?si.title:lt.title)));
  var stp=t.guideOnly?[['1 · '+T('limitGuideOnly'),lt.desc]]:(t.noFile?tfhSteps(t):T('gSteps'));
  $('tSteps').innerHTML=stp.map(function(s){return '<div class="step"><b>'+esc(s[0])+'</b><p>'+esc(s[1])+'</p></div>'}).join('');
  var faqs=(CUR_LANG!=='en'&&(isTop10||isP2))?baseFaqs(t).concat((locPack&&locPack.faqs)?locPack.faqs:[]):baseFaqs(t).concat((mod&&mod.faqs)?mod.faqs:(seo.faqs||[]));
  $('tFaq').innerHTML=faqs.map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('');
  /* SEO: FAQPage structured data for this tool (replaced on each route). */
  var ld=document.getElementById('faqJsonLd');
  if(!ld){ld=document.createElement('script');ld.type='application/ld+json';ld.id='faqJsonLd';document.head.appendChild(ld);}
  ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage','mainEntity':faqs.map(function(f){return {'@type':'Question','name':f[0],'acceptedAnswer':{'@type':'Answer','text':f[1]}}})});
  var hw=$('tHowtoWrap');
  var locHowto=locPack?locPack.howto:null;
  /* 'What to enter' guide: rendered in #tGuide, immediately below the
     tool panel (bottom of the tool), BEFORE the "How to use" steps —
     Zain's rule (2 Dec 2026). It must NOT live inside #tHowto: that
     section sits below the steps, so the guide ended up a viewport
     below the tool. English only for now — translated bodies are
     phase 2, so a translated how-to (top 10, non-English) is shown
     without it. */
  var guide=(locPack&&locPack.guide)?locPack.guide:(locHowto?'':((mod&&mod.guide)||fileGuide(t)));
  $('tGuide').innerHTML=guide;
  var howto=locHowto||(mod&&mod.howto)||seo.howto||'';
  if(howto){$('tHowto').innerHTML=howto;hw.style.display='block';}else{hw.style.display='none';$('tHowto').innerHTML='';}
  var relIds=(mod&&mod.related)||seo.related||null;
  var relList=relIds?relIds.map(registryById).filter(function(x){return x&&!x.hidden}):[];
  /* QA P0 related relevance: fill from same category, then same hub
     families, never random first-registry tools under an unrelated tool. */
  if(relList.length<3){
    var seenRel={};seenRel[t.id]=1;relList.forEach(function(x){seenRel[x.id]=1});
    var hubRel=(typeof hubForCat==='function')?hubForCat(t.cat):null;
    var pool=visibleTools().filter(function(x){return x.cat===t.cat})
      .concat(hubRel?visibleTools().filter(function(x){return hubRel.subs.indexOf(x.cat)>=0}):[])
      .concat(visibleTools());
    for(var ri=0;ri<pool.length&&relList.length<3;ri++){if(!seenRel[pool[ri].id]){seenRel[pool[ri].id]=1;relList.push(pool[ri])}}
  }
  $('tRelated').innerHTML=relList.map(cardHTML).join('');
}
function openTool(t){
  var req=++TFH_TOOL_REQ;
  if(TOOL_MODULES[t.id]){openToolNow(t);return;}
  openToolNow(t); /* instant shell: title, description, steps, base FAQs */
  var ctl=$('tControls');
  if(ctl){ctl.innerHTML='<p class="note" role="status">'+esc(T('toolLoading'))+'</p>';ctl.style.display='grid';}
  var rb=$('runBtn');
  if(rb){rb.disabled=true;rb.setAttribute('aria-busy','true');}
  ensureToolModule(t).then(function(ok){
    if(req!==TFH_TOOL_REQ||typeof cur==='undefined'||!cur||cur.id!==t.id)return;
    if(rb){rb.disabled=false;rb.removeAttribute('aria-busy');}
    if(!ok){
      if(ctl){ctl.innerHTML='<div class="alertBox" role="alert"><strong>⚠ '+esc(T('toolLoadFailed'))+'</strong> <button type="button" class="sbtn" onclick="openTool(cur)">'+esc(T('toolRetry'))+'</button></div>';ctl.style.display='grid';}
      try{if(window.tfhToast)tfhToast(T('toolLoadFailed'),6000,'error');}catch(e){}
      return;
    }
    var keepFiles=SharedUtils.files.slice();
    var rec=window.tfhRecordUse;window.tfhRecordUse=null;
    openToolNow(t);
    window.tfhRecordUse=rec;
    if(keepFiles.length){SharedUtils.files=keepFiles;SharedUtils.renderFiles();SharedUtils._showReset(true);}
  });
}

/* shared upload wiring (shell-level, used by every module) */
var drop=$('drop'),fi=$('fileInput');
/* Shell trim (1 Jan 2027): drop/fileInput/runBtn exist only in view-tool;
   guard every binding so home/hub/info pages init cleanly. */
if(drop&&fi)drop.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('#uploadBtn,#fileInput'))return;fi.click()});
/* The visible Upload button (10 Dec 2026): always shown next to the
   drag-&-drop area on mobile, tablet and desktop; tapping it opens the
   device file picker. stopPropagation keeps the drop zone's own click
   handler from opening the picker a second time. */
var uploadBtnEl=$('uploadBtn');
if(uploadBtnEl)uploadBtnEl.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();fi.click()}});
if(drop)['dragover','dragenter'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.add('over')})});
if(drop)['dragleave','drop'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.remove('over')})});
if(drop)drop.addEventListener('drop',function(ev){SharedUtils.addFiles(ev.dataTransfer.files)});
if(fi)fi.addEventListener('change',function(){SharedUtils.addFiles(fi.files);fi.value=''});

/* Stale-result guard wiring (14 Dec 2026, Hacker night 1): any change
   to a tool input/option after a result marks that result out of date
   (SharedUtils.markStale). Changes inside a result area itself, hidden
   reset hooks, and the language/search/bug-form fields never trigger
   it; file add/remove is handled in addFiles/removeFile. */
['input','change'].forEach(function(evName){
  document.addEventListener(evName,function(ev){
    if(SharedUtils._suppressStale)return;
    var el=ev.target;
    if(!el||!el.closest)return;
    if(el.type==='hidden'||el.type==='file')return;
    if(el.closest('div[id$="Out"]'))return;
    if(!el.closest('#tControls'))return;
    /* Hacker Night 7 (20 Dec 2026): live-result and text tools (character
       counter, remove duplicate lines, AI token counter) never showed a
       Clear/Reset — typing or Try-an-example produced a result with no way
       to clear it. Any input on a no-file tool now shows the shared Reset
       (translated resetBtn label); SharedUtils.reset() clears inputs,
       results and downloads, and its own dispatched events are suppressed
       above so Reset hides again after clearing. */
    if(typeof cur!=='undefined'&&cur&&cur.noFile)SharedUtils._showReset(true);
    if(SharedUtils._resultLive&&!SharedUtils._stale)SharedUtils.markStale();
  },true);
});

/* run button: dispatch to the CURRENT tool's module only */
var _runBtnEl=$('runBtn');if(_runBtnEl)_runBtnEl.addEventListener('click',async function(){
  if(!cur||cur.guideOnly)return;
  var files=SharedUtils.files;
  if(!cur.noFile&&!files.length){SharedUtils.fail('Add a file first — drag & drop it or tap the box above.');return}
  var mod=TOOL_MODULES[cur.id];
  if(!mod){SharedUtils.fail('This tool’s module is missing — please report it from the Contact page.');return}
  /* Medical report date can never be in the future (Hacker night 1):
     checked once here for every medical tool, shared-template and
     standalone alike, so a future date never reaches a brief or a
     download filename. */
  if(cur.cat==='medical-tests'){
    var dateEls=document.querySelectorAll('#tControls input[type="date"]');
    for(var di=0;di<dateEls.length;di++){
      if(dateEls[di].value&&dateEls[di].value>tfhMedToday()){SharedUtils.fail(T('medFutureDate'));return}
    }
  }
  SharedUtils._resultLive=false;SharedUtils._clearStale();SharedUtils._showReset(false);
  $('resultBox').classList.remove('show');$('extraDl').innerHTML='';
  SharedUtils.setProg(15);$('status').textContent=T('working');
  var btn=$('runBtn');btn.disabled=true;
  try{await mod.run(files,SharedUtils)}
  catch(err){if(err&&err.tfhLibLoad)SharedUtils.fail(err.message);else if(err&&(err.name==='PasswordException'||err.message==='No password given'))SharedUtils.fail('This PDF is encrypted or password-protected, so it cannot be processed here. If it is your file, remove the password or restrictions first (for example in Adobe Acrobat, or with qpdf --decrypt).');else{var _m=(err&&typeof err.message==='string')?err.message.replace(/\s+$/,''):'';SharedUtils.fail(_m&&_m.indexOf('[object')<0?'Something went wrong with that file: '+_m.replace(/\.$/,'')+'. Check it opens normally and try again.':'Something went wrong with that file. Check it opens normally and try again.')}}
  finally{btn.disabled=false}
});
initI18n();
renderHubTiles();
route();

/* =====================================================================
   SITE-WIDE FEATURES (3 Dec 2026) — search suggestions (Feature 4),
   back-to-top button + "/" jump-to-search (Feature 7). All light,
   client-only and private: no library, no server, no tracking.
   ===================================================================== */
(function(){
  var input=$('search');
  var box=input?input.closest('.searchBox'):null;
  var dropEl=$('searchSuggest');
  var mq=null;try{mq=window.matchMedia('(prefers-reduced-motion: reduce)')}catch(e){}
  function reduced(){return !!(mq&&mq.matches)}

  /* ---- Feature 4: search suggestions under the homepage search box.
     Substring match (case-insensitive) against each tool's English title,
     translated title, keyword and slug; at most 8 shown. Picking one
     navigates exactly like a homepage card to the canonical /slug/ page
     (window.__goTool in the standalone build; hash only in the SPA source).
     PM 1 Jan 2027: hash routing blanked the shell-trimmed homepage.
     Works alongside applyFilters() — the grid keeps filtering as before. */
  var matches=[],activeIdx=-1,suggestOpen=false;
  function closeSuggest(){
    suggestOpen=false;activeIdx=-1;matches=[];
    if(dropEl){dropEl.classList.remove('open');dropEl.innerHTML=''}
    if(input){input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')}
  }
  function markActive(){
    if(!dropEl)return;
    Array.prototype.forEach.call(dropEl.querySelectorAll('.suggestItem'),function(el,i){
      var on=i===activeIdx;
      el.classList.toggle('active',on);
      el.setAttribute('aria-selected',on?'true':'false');
    });
    if(input){if(activeIdx>=0)input.setAttribute('aria-activedescendant','suggest-'+activeIdx);else input.removeAttribute('aria-activedescendant')}
  }
  function renderSuggest(){
    if(!input||!dropEl)return;
    var q=input.value.toLowerCase().trim();
    if(!q){closeSuggest();return}
    matches=[];
    for(var i=0;i<TOOL_REGISTRY.length&&matches.length<8;i++){
      var t=TOOL_REGISTRY[i];if(t.hidden)continue;var lt=toolText(t);
      var hay=(t.title+' '+lt.title+' '+t.keyword+' '+t.slug).toLowerCase();
      if(hay.indexOf(q)>-1)matches.push(t);
    }
    if(!matches.length){closeSuggest();return}
    if(activeIdx>=matches.length)activeIdx=matches.length-1;
    dropEl.innerHTML=matches.map(function(t,i){
      var lt=toolText(t);
      return '<button type="button" class="suggestItem'+(i===activeIdx?' active':'')+'" role="option" id="suggest-'+i+'" data-idx="'+i+'" aria-selected="'+(i===activeIdx)+'"><span class="sTitle">'+esc(lt.title)+'</span><span class="sCat">'+esc(T(CAT_LABEL[t.cat])||t.cat)+'</span></button>';
    }).join('');
    dropEl.classList.add('open');suggestOpen=true;
    input.setAttribute('aria-expanded','true');
    if(activeIdx>=0)input.setAttribute('aria-activedescendant','suggest-'+activeIdx);
    Array.prototype.forEach.call(dropEl.querySelectorAll('.suggestItem'),function(el){
      function pickSuggest(ev){
        if(ev&&ev.preventDefault)ev.preventDefault();
        var t=matches[Number(el.getAttribute('data-idx'))];
        if(t){closeSuggest();var pickedSlug=t.slug;if(window.__goTool)window.__goTool(pickedSlug);else location.hash='#/'+pickedSlug}
      }
      el.addEventListener('mousedown',pickSuggest);
      el.addEventListener('click',pickSuggest);
      el.addEventListener('mouseenter',function(){activeIdx=Number(el.getAttribute('data-idx'));markActive()});
    });
  }
  /* applyLanguage() calls this so an open dropdown re-renders in the
     newly selected language (same window-hook pattern as the animated
     search placeholder's tfhSearchAnimRefresh). */
  window.tfhSuggestRefresh=function(){if(suggestOpen)renderSuggest()};

  if(input){
    input.setAttribute('aria-haspopup','listbox');
    input.setAttribute('aria-expanded','false');
    input.setAttribute('aria-controls','searchSuggest');
    input.addEventListener('input',function(){activeIdx=-1;renderSuggest()});
    input.addEventListener('keydown',function(e){
      if(e.key==='Escape'){if(suggestOpen){closeSuggest();e.preventDefault()}return}
      if(!suggestOpen||!matches.length)return;
      if(e.key==='ArrowDown'){e.preventDefault();activeIdx=activeIdx<matches.length-1?activeIdx+1:0;markActive()}
      else if(e.key==='ArrowUp'){e.preventDefault();activeIdx=activeIdx>0?activeIdx-1:matches.length-1;markActive()}
      else if(e.key==='Enter'&&activeIdx>=0&&matches[activeIdx]){e.preventDefault();var pickedSlug=matches[activeIdx].slug;closeSuggest();if(window.__goTool)window.__goTool(pickedSlug);else location.hash='#/'+pickedSlug}
    });
    /* clicking anywhere outside the search box closes the dropdown */
    document.addEventListener('mousedown',function(e){
      if(suggestOpen&&box&&!box.contains(e.target))closeSuggest();
    });
    /* the dropdown belongs to the homepage only — never carry it onto a
       tool page (the search box itself lives in the home view, and
       route() hides that view, but clear the state too) */
    window.addEventListener('hashchange',closeSuggest);
  }

  /* ---- Feature 7a: back-to-top button. One passive scroll listener;
     the button appears only after 600px of scrolling and smooth-scrolls
     back up (instant when the visitor prefers reduced motion). */
  var topBtn=$('backTop');
  if(topBtn){
    var ticking=false;
    function syncTop(){var show=(window.scrollY||window.pageYOffset||0)>600;topBtn.classList.toggle('show',show);topBtn.setAttribute('aria-hidden',show?'false':'true');topBtn.tabIndex=show?0:-1;ticking=false}
    window.addEventListener('scroll',function(){
      if(ticking)return;ticking=true;
      if(window.requestAnimationFrame)window.requestAnimationFrame(syncTop);else syncTop();
    },{passive:true});
    syncTop();
    topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduced()?'auto':'smooth'})});
  }

  /* ---- Feature 7b: "/" jumps to the search box from anywhere, except
     while typing in a field or when a modifier key is held. On a tool
     page it returns to the homepage view first, then focuses. */
  document.addEventListener('keydown',function(e){
    if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target;
    if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
    if(!input)return;
    e.preventDefault();
    function focusSearch(){
      input.focus();
      try{input.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'center'})}catch(e){}
    }
    var home=$('view-home');
    if(home&&home.classList.contains('on'))focusSearch();
    else{location.hash='#/';setTimeout(focusSearch,60)}
  });
})();

/* Typed values must always win: in Chrome, scrolling the mouse wheel over
   a FOCUSED number input silently steps its value by the step attribute
   (0.01 on time, 1 on a payment) — that rewrote typed values before
   Calculate ran (3 years became 2.9, $150 became $146). Blurring the
   input on wheel stops the step dead, so the typed value is left
   untouched. One delegated listener covers every number input on every
   tool, present and future. */
document.addEventListener('wheel',function(e){
  var t=e.target;
  if(t&&t.tagName==='INPUT'&&t.type==='number'){t.blur();}
},{capture:true,passive:true});

/* Dark/light switch (11 Dec 2026, Zain): one tap in the header,
   remembered on this device only ('tfh-theme', never sent anywhere),
   system preference on first visit and followed live until the
   visitor makes their own choice. Label in all 25 site languages.
   MUST stay inside this main script: build.mjs copies only this
   script to assets/app.js — as a separate <script> it was dropped
   from the standalone site and the button was dead (Tester 11 Dec). */
(function(){
  var LABELS={
    en:['Switch to dark mode','Switch to light mode','Dark','Light'],
    es:['Cambiar a modo oscuro','Cambiar a modo claro','Oscuro','Claro'],
    hi:['डार्क मोड पर जाएँ','लाइट मोड पर जाएँ','डार्क','लाइट'],
    zh:['切换到深色模式','切换到浅色模式','深色','浅色'],
    ar:['التبديل إلى الوضع الداكن','التبديل إلى الوضع الفاتح','داكن','فاتح'],
    pt:['Mudar para o modo escuro','Mudar para o modo claro','Escuro','Claro'],
    bn:['ডার্ক মোডে যান','লাইট মোডে যান','ডার্ক','লাইট'],
    ru:['Включить тёмную тему','Включить светлую тему','Тёмная','Светлая'],
    ja:['ダークモードに切り替え','ライトモードに切り替え','ダーク','ライト'],
    de:['Zum dunklen Modus wechseln','Zum hellen Modus wechseln','Dunkel','Hell'],
    fr:['Passer au mode sombre','Passer au mode clair','Sombre','Clair'],
    ur:['ڈارک موڈ پر جائیں','لائٹ موڈ پر جائیں','ڈارک','لائٹ'],
    id:['Beralih ke mode gelap','Beralih ke mode terang','Gelap','Terang'],
    tr:['Koyu moda geç','Açık moda geç','Koyu','Açık'],
    it:['Passa alla modalità scura','Passa alla modalità chiara','Scura','Chiara'],
    nl:['Schakel naar donkere modus','Schakel naar lichte modus','Donker','Licht'],
    ko:['다크 모드로 전환','라이트 모드로 전환','다크','라이트'],
    vi:['Chuyển sang chế độ tối','Chuyển sang chế độ sáng','Tối','Sáng'],
    th:['สลับเป็นโหมดมืด','สลับเป็นโหมดสว่าง','มืด','สว่าง'],
    pl:['Przełącz na tryb ciemny','Przełącz na tryb jasny','Ciemny','Jasny'],
    fa:['تغییر به حالت تیره','تغییر به حالت روشن','تیره','روشن'],
    ta:['டார்க் பயன்முறைக்கு மாறு','லைட் பயன்முறைக்கு மாறு','டார்க்','லைட்'],
    te:['డార్క్ మోడ్‌కు మారండి','లైట్ మోడ్‌కు మారండి','డార్క్','లైట్'],
    mr:['डार्क मोडवर जा','लाइट मोडवर जा','डार्क','लाइट'],
    gu:['ડાર્ક મોડ પર જાઓ','લાઇટ મોડ પર જાઓ','ડાર્ક','લાઇટ']
  };
  var btn=document.getElementById('themeToggle');
  var txt=document.getElementById('themeToggleText');
  var lang='en';
  function current(){return document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light'}
  function paint(){
    if(!btn)return;
    var dark=current()==='dark';
    var L=LABELS[lang]||LABELS.en;
    var label=dark?L[1]:L[0];
    btn.setAttribute('aria-label',label);
    btn.setAttribute('title',label);
    btn.setAttribute('aria-pressed',dark?'true':'false');
    if(txt)txt.textContent=dark?L[3]:L[2];
  }
  function apply(theme,save){
    document.documentElement.setAttribute('data-theme',theme);
    document.documentElement.style.colorScheme=theme;
    if(save){try{localStorage.setItem('tfh-theme',theme)}catch(e){}}
    paint();
  }
  window.__tfhThemeLabel=function(l){lang=LABELS[l]?l:'en';paint()};
  if(btn)btn.addEventListener('click',function(){apply(current()==='dark'?'light':'dark',true)});
  /* Follow the system live only while the visitor has not chosen. */
  try{
    var mq=window.matchMedia('(prefers-color-scheme: dark)');
    var onSys=function(e){var saved=null;try{saved=localStorage.getItem('tfh-theme')}catch(err){}if(saved!=='dark'&&saved!=='light')apply(e.matches?'dark':'light',false)};
    if(mq.addEventListener)mq.addEventListener('change',onSys);
    else if(mq.addListener)mq.addListener(onSys);
  }catch(e){}
  try{var sl=localStorage.getItem('tfh-lang');if(sl&&LABELS[sl])lang=sl}catch(e){}
  paint();
})();

/* Domain-Day features 19 Dec 2026 */
(function(){
  function homeDepth(){var s=window.__PAGE_SLUG||'';if(!s)return 0;return s.indexOf('/')>=0?2:1}
  document.addEventListener('keydown',function(e){
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){
      e.preventDefault();
      var inp=document.getElementById('search'),home=document.getElementById('view-home');
      if(inp&&home&&home.classList.contains('on')){inp.focus();inp.select&&inp.select();}
      else{var d=homeDepth();location.href=(d===2?'../../':d?'../':'./')+'?focus=search';}
    }
  });
  try{if(new URLSearchParams(location.search).get('focus')==='search'){var i2=document.getElementById('search');if(i2)setTimeout(function(){i2.focus()},80);}}catch(e){}
  /* Failed searches are NOT stored (CTR-11, Zain approved 25 Dec 2026:
     write-only storage with zero visitor benefit). Any key left by an
     older version is removed. The visitor can still choose to email
     the search as a tool request themselves. */
  try{localStorage.removeItem('tfh-noresult')}catch(err){}
  var nrTimer=null;
  document.addEventListener('input',function(e){
    if(!e.target||e.target.id!=='search')return;
    clearTimeout(nrTimer);
    nrTimer=setTimeout(function(){
      var q=(e.target.value||'').trim(),nr=document.getElementById('noResults');
      if(!nr||q.length<2||nr.style.display==='none')return;
      if(!document.getElementById('nrRequest')){
        var a=document.createElement('a');a.id='nrRequest';
        a.textContent=' Request this tool by email';
        a.href='mailto:support@miroriva.com?subject='+encodeURIComponent('Tool request: '+q)+'&body='+encodeURIComponent('I searched Miroriva for: '+q+'\nPlease consider adding this tool.');
        nr.appendChild(a);
      }
    },600);
  });
  /* Paste-to-upload: pasting a file/image on a tool page feeds the visible
     file input, same as choosing it. Nothing is uploaded by this. */
  document.addEventListener('paste',function(e){
    try{
      var files=e.clipboardData&&e.clipboardData.files;
      if(!files||!files.length)return;
      var inputs=[].slice.call(document.querySelectorAll('input[type=file]')).filter(function(x){return x.offsetParent!==null});
      if(!inputs.length)return;
      var dt=new DataTransfer();
      for(var i=0;i<files.length;i++)dt.items.add(files[i]);
      inputs[0].files=dt.files;
      inputs[0].dispatchEvent(new Event('change',{bubbles:true}));
    }catch(err){}
  });
  /* Report a wrong result + runs-on-device badge on tool pages */
  function inject(){
    var bug=document.getElementById('bugBtn');
    if(bug&&!document.getElementById('wrongBtn')){
      var b=document.createElement('button');b.type='button';b.className='btn ghost';b.id='wrongBtn';
      b.textContent='Report a wrong result';
      b.addEventListener('click',function(){
        if(typeof openBugReport==='function')openBugReport();
        var w=document.getElementById('bugWhat');
        if(w&&!w.value)w.value='Wrong result: I entered … and got …, but expected …';
        if(w)w.focus();
      });
      bug.parentNode.appendChild(b);
    }
    /* Per-tool feedback (20 Dec 2026): same honest mailto flow as bug report */
    if(bug&&!document.getElementById('feedbackBtn')){
      var fb=document.createElement('button');fb.type='button';fb.className='btn ghost';fb.id='feedbackBtn';
      fb.textContent='Give feedback on this tool';
      fb.addEventListener('click',function(){
        if(typeof openBugReport==='function')openBugReport();
        var w=document.getElementById('bugWhat');
        if(w&&!w.value)w.value='Feedback: what worked well, and what should improve? ';
        if(w)w.focus();
      });
      bug.parentNode.appendChild(fb);
    }
    /* Example button pilot (20 Dec 2026, Zain): text tools only, sample
       fills the first visible textarea and fires input so the live result
       updates exactly as if typed. Pilot slugs are explicit — no guessing
       sample data for calculators/medical/file tools. */
    var EXAMPLES={
      'character-counter-online-free-no-signup':'Miroriva makes free tools simple. Type or paste your own text here and the counts update instantly — characters, words, lines and sentences.',
      'remove-duplicate-lines-online-free-no-signup':'apple\nbanana\napple\norange\nbanana\nkiwi',
      'ai-token-counter':'Tokens are the pieces of text an AI model reads. This sample sentence shows how many tokens a short paragraph uses.'
    };
    var slug=window.__PAGE_SLUG||'';
    if(bug&&EXAMPLES[slug]&&!document.getElementById('exampleBtn')){
      var ex=document.createElement('button');ex.type='button';ex.className='btn ghost';ex.id='exampleBtn';
      ex.textContent='Try an example';
      ex.addEventListener('click',function(){
        var tas=[].slice.call(document.querySelectorAll('textarea')).filter(function(x){return x.offsetParent!==null});
        if(!tas.length)return;
        tas[0].value=EXAMPLES[slug];
        tas[0].dispatchEvent(new Event('input',{bubbles:true}));
        tas[0].dispatchEvent(new Event('change',{bubbles:true}));
        tas[0].focus();
      });
      bug.parentNode.insertBefore(ex,bug);
    }
    var trust=document.getElementById('toolTrust');
    if(trust&&!document.getElementById('deviceBadge')){
      var d=homeDepth();
      var a=document.createElement('a');a.id='deviceBadge';a.className='sbtn';
      a.href=(d===2?'../../':d?'../':'')+'privacy-proof/';
      a.textContent='Runs on your device — privacy proof';
      trust.appendChild(a);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);else inject();
  setInterval(inject,1500);
})();
