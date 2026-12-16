function routeFromPath(){try{var p=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(!seg)return '';if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))return seg;if(['about','contact','privacy','terms','disclaimer','verify-report'].indexOf(seg)>=0)return seg;return '';}catch(e){return '';}}
window.__goTool=function(slug){var depth=0;try{if(window.__PAGE_SLUG)depth=1;else{var p=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(['about','contact','privacy','terms','disclaimer','verify-report'].indexOf(seg)>=0)depth=1;else if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))depth=1;}}catch(e){}location.href=(depth?'../':'')+slug+'/';};
/* =====================================================================
   TOOLFORGEHUB — MODULAR ARCHITECTURE (read this before editing)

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
     the partial tools that fail before any PDF work (word-to-pdf,
     protect-pdf) never load either library.
   - If the CDN is unreachable the loader rejects with a plain-English
     message, which the run-button handler shows via SharedUtils.fail()
     — the tool never silently pretends the library is there.
   While a library loads, the status line says so (see ensure* below);
   the run button is disabled during a run so a second click cannot
   start a duplicate load/process.
   ===================================================================== */
var _libPromises={};
function tfhLibError(){var e=new Error(typeof T==='function'?T('libLoadFail'):'Could not load the tool library — check your internet connection and press the tool button again.');e.tfhLibLoad=true;return e}
function loadScriptOnce(key,src,integrity){
  if(_libPromises[key])return _libPromises[key];
  if(key==='pdflib'&&window.PDFLib)return _libPromises[key]=Promise.resolve();
  if(key==='pdfjs'&&window.pdfjsLib)return _libPromises[key]=Promise.resolve();
  _libPromises[key]=new Promise(function(res,rej){
    var el=document.createElement('script');el.src=src;el.async=true;
    if(integrity){el.integrity=integrity;el.crossOrigin='anonymous'}
    el.onload=function(){res()};
    el.onerror=function(){delete _libPromises[key];var e=new Error(typeof T==='function'?T('libLoadFail'):'Could not load the tool library — check your internet connection and press the tool button again.');e.tfhLibLoad=true;rej(e)};
    document.head.appendChild(el);
  });
  return _libPromises[key];
}
function ensurePdfLib(){
  if(window.PDFLib)return Promise.resolve();
  $('status').textContent='Loading PDF library… first use only — your file stays on your device.';
  return loadScriptOnce('pdflib','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js','sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI').then(function(){if(!window.PDFLib)throw tfhLibError()});
}
function ensurePdfJs(){
  if(window.pdfjsLib)return Promise.resolve();
  $('status').textContent='Loading PDF reader library… first use only — your file stays on your device.';
  return loadScriptOnce('pdfjs','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e').then(function(){
    if(!window.pdfjsLib)throw tfhLibError();
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  });
}
/* PptxGenJS (~370 KB) — added 29 Nov 2026 for the PDF-to-PowerPoint
   tool only. Same rule as the PDF libraries: lazy, first use only. */
function ensurePptx(){
  if(window.PptxGenJS)return Promise.resolve();
  $('status').textContent='Loading PowerPoint library… first use only — your file stays on your device.';
  return loadScriptOnce('pptx','https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js','sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ').then(function(){if(!window.PptxGenJS)throw tfhLibError()});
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
var UI_EN={langLoading:'Loading language…',langLoadFailed:'That language could not be loaded — check your connection and try again.',pdfReportTitle:"PDF report",reportIdLabel:"Report ID",checksumLabel:"Checksum (SHA-256, first 16 characters)",aboutLabel:"About ToolForgeHub",contactLabel:"Contact",pdfAbout:"ToolForgeHub is a free collection of online tools. This report was generated in your browser on your device — your data was not uploaded anywhere.",pdfContact:"Questions or a bug to report? Use the Contact page or the Report a Bug button on the tool page.",pdfFallback:"PDF reports are not ready in this language yet, so your report downloaded as a text file instead — the same complete brief, with no missing letters. The PDF version arrives once this language's font is proven.",pdfMaking:"Making your PDF report…",pdfFailed:"The PDF could not be made on this device, so your report downloaded as a text file instead — the same complete brief.",scanForTool:"Scan to open this tool",verifyBtn:"Verify report",verifyClear:"Clear",verifyIntro:"Check a ToolForgeHub report in 3 easy steps.",verifyMatch:"MATCH — report text unchanged",verifyMatchNote:"This checks the text against the checksum on your device. It does not prove who made the report.",verifyNeed:"Paste the report text and enter the checksum first.",verifyNoMatch:"NO MATCH — text or checksum differs",verifyNoMatchNote:"Check the paste is complete and exact, and the checksum is copied correctly. A changed value gives NO MATCH.",verifyPaste:"Paste the full report text here",verifyPrivacy:"Private: nothing leaves your device. There is no server or database of reports.",verifyStep1:"Scan the QR code on the report, or open this page.",verifyStep2:"Paste the full report text (Copy result or the .txt file).",verifyStep3:"Tap Verify. MATCH means the text is unchanged since its checksum was made.",verifyTitle:"Verify this report",generatedOn:"Generated {datetime} on your device. A PDF is harder to change than a text file, but it is not tamper-proof; the report ID and checksum help spot a changed copy.",favTitle:'Favourite tools',recentTitle:'Recently used',frequentTitle:'Frequently used',favAdd:'Add to favourites',favRemove:'Remove from favourites',favAdded:'Added to favourites',favRemoved:'Removed from favourites',clearRecent:'Clear recent',favNote:'Saved on this device only — no account, no tracking.',navAll:'All tools',navAbout:'About',navContact:'Contact',navPrivacy:'Privacy',navTerms:'Terms',navDisclaimer:'Disclaimer',langLabel:'Language',footerTag:'free online tools — PDF, image, calculator, text and more, no signup.',footerNote:'Free tools for everyday jobs.',heroH1:'Every free online tool you need, in one place',heroSub:'Free online tools for everyday jobs — no signup, no upload, your files stay on your device.',searchPh:'Search tools — try “100kb”, “passport”, “merge”…',findBtn:'Find tool',trust:['100% free','No signup','Files stay on your device','Works on mobile'],filterLabel:'Filter by category:',clearFilters:'Clear all',moreFilters:'More filters',allFilters:'All filters',applyBtn:'Apply',chipAll:'All tools',chipPdf:'PDF tools',chipImage:'Image tools',chipConvert:'Converters',chipText:'Text tools',chipCalc:'Calculators',catPdfCompress:'PDF Compress',catPdfConvert:'PDF Convert',catPdfEdit:'PDF Edit',catImageCompress:'Image Compress',catImageResize:'Image Resize',catImageConvert:'Image Convert',catImageEdit:'Image Edit',catLoanFinance:'Loan & Finance',catIncomeTax:'Income & Tax',catSavingInvesting:'Saving & Investing',catStudentEducation:'Student & Education',catHealthFitness:'Health & Fitness',catMath:'Math',catTextTools:'Text Tools',catTimeDate:'Time & Date',catHardwareTests:'Hardware Tests',catMedicalTests:'Medical Tests',noResults:'No tools match those filters — clear the filters or try a different search.',howH:'How ToolForgeHub works',howSub:'Most tool sites upload your private files to their servers. We do the opposite wherever the browser can handle it.',steps:[['1 · Pick & drop','Choose a tool and drag your file in — or tap to browse. Nothing is uploaded.'],['2 · Processed on your device','The tool runs right in your browser using standard libraries. Watch the progress bar.'],['3 · Download & done','Save the finished file. Close the tab and nothing of yours remains anywhere.']],sec2H:'Built around real searches, not head keywords',sec3H:'Built to grow: one module per tool',crumbAll:'← All tools',kwLabel:'Built for the search:',dropTitle:'Upload your file',dropHint:'or drag & drop here — it stays on your device',uploadBtn:'Upload file',processPrefix:'Process: ',resultH:'Your file is ready',downloadResult:'Download result',againBtn:'Upload another file',resetBtn:'Reset',howToUse:'How to use ',aboutPrefix:'About ',faqPrefix:'Frequently asked questions about ',relatedH:'Related tools',badgeOk:'✓ WORKS IN BROWSER',badgeNew:'NEW · ADDED AS A MODULE',badgePartial:'PARTIAL — READ NOTE',toolOk:'✓ WORKS FULLY IN YOUR BROWSER',toolNew:'NEW · ✓ WORKS FULLY IN YOUR BROWSER',toolPartial:'PARTIAL — HONEST NOTE BELOW',working:'Working on your device…',addFileFirst:'Add a file first — drag & drop it or tap the box above.',removeBtn:'Remove',phase2:'Guide translation in progress: the headings and controls on this page are translated now; the detailed guide and extra questions below are still in English and will be fully translated in phase 2.',faqFree:['Is this tool free?','Yes — completely free, with no signup and no watermark on the result.'],faqUpload:['Are my files uploaded to a server?','No. This tool runs in your browser, so your file stays on your device and is gone when you close the tab.'],faqMobile:['Does it work on mobile?','Yes. Every tool is built mobile-first and works in a phone browser.'],faqPartial:['What does “partial” mean here?','The full file handling and download work now, but the hardest part of this conversion needs a server step that is not built yet. The tool tells you exactly what it could and could not do with your file — it never fakes a result.'],gSteps:[['1 · Add your file','Drag & drop or tap the box above.'],['2 · Process','Press the process button and watch the progress bar. Everything happens on your device.'],['3 · Download','Save the result from the green download button. Check the file size shown before you submit it anywhere.']],nSteps:[['1 · Type or paste','Enter your text or numbers in the box above — nothing is uploaded or saved anywhere.'],['2 · Set options & run','Choose your options and press the button. Everything happens on your device.'],['3 · Copy or download','Read the result on this page, or download it as a file from the green button.']],copyResult:'Copy result',shareLink:'Share tool link',printResult:'Print result',copied:'Copied ✓',linkCopied:'Link copied ✓',printOpening:"Opening print…",printHint:"If no print screen opened, use your browser menu → Print, or tap Download result.",copyFailed:"Copy failed — please copy it manually.",bugReportBtn:'Report a bug',privacyBugH:'Report a bug:',privacyBug:'If you use the Report a bug form, it collects only what you type — your name and email if you give them, the tool or page you were on, what went wrong, and any screenshot or screen recording you choose to attach in your own email app. Send opens your own email app addressed to xain.rehman181818@gmail.com; nothing is uploaded to or stored on this website, and the report is used only to fix the problem you reported.',bugTitle:'Report a bug',bugToolLabel:'Tool',bugPageLabel:'Page',bugNameLabel:'Your name (optional)',bugNamePh:'e.g. Alex — so we can thank you by name',bugEmailLabel:'Your email (optional)',bugEmailHint:'Only if you want a reply when it is fixed.',bugWhatLabel:'What went wrong? *',bugWhatPh:'e.g. The calculator shows the wrong total when I enter 100…',bugWhatErr:'Please tell us what went wrong — one line is enough.',bugTooFast:'That was very fast — please check the form and try again.',bugEmailErr:'Please check your email address — or leave it blank if you do not want a reply.',bugExpectedLabel:'What did you expect to happen? (optional)',bugExpectedPh:'e.g. I expected the total to be $108.88',bugStepsLabel:'Steps to reproduce (optional)',bugStepsPh:'What did you click or type before it went wrong?',bugAttachLabel:'Attach proof',bugAttachBtn:'Attach screenshot or screen recording',bugAttachHint:'JPG, PNG, WebP images or a short video. Your file stays on your device — attach it in your email app after you tap Send.',bugAttachRemove:'Remove',bugDeviceLabel:'Your device and browser (filled in automatically)',bugFormNote:'Nothing is sent through this site — Send opens your own email app with the report filled in.',bugSendBtn:'Send report',bugCancelBtn:'Cancel',bugThanksTitle:'Thank you',bugThanksName:'Thank you, {name} — sorry this went wrong. Once you tap Send in your email app, we will let you know when it is fixed.',bugThanksNoName:'Thank you — sorry this went wrong. Once you tap Send in your email app, we will let you know when it is fixed.',bugNext:'Your email app is open — please attach your screenshot and tap Send. Your report is ready to send; nothing was uploaded to any server.',bugCloseBtn:'Close',bugContactNote:'Found a bug in a tool? Use the “Report a bug” button on any tool page — it already knows which tool you were using.',shareTitle:'Share this tool',copyLink:'Copy link',emailLabel:'Email',closeLabel:'Close',printSaveTitle:'Print / save result',printNow:'Print',downloadSave:'Download / save result',printSaveHint:'Print where it works, or download the result as a file you can save and share. If no print screen opens in this browser, the download still works.',normalLabel:'Normal',highLabel:'High',valuesChecked:'Values checked',withinRange:'Within typical range',outsideRange:'Outside typical range',yourValue:'Your value',convertedValue:'Converted value',optionalLabel:'optional',chooseLabel:'Choose…',txtUploadBtn:'Upload text file (.txt / .md)',txtDropHint:'or drag & drop a .txt or .md file here — it stays on your device',txtLoaded:'Text loaded — check it, then run the tool.',txtBadFile:'That file could not be read as text. Use a .txt or .md file under 5 MB.',medName:'Your name (optional)',medDate:'Report date',medPrivacy:'Name and date stay in your browser. They only appear in your downloaded or printed report if you enter them — never sent or stored.',downloadReport:'Download report',viewReport:'View report',reportDownloaded:'Report downloaded. If your browser blocked it, tap View report, or use Copy / Share above.',nameLabel:'Name',nameNotGiven:'Name not given',dateLabel:'Date',ageLabel:'Age',sexLabel:'Sex',summaryLabel:'Summary',typicalRange:'Typical range',statusLabel:'Status',explanationLabel:'Explanation',generatedWith:'Generated with ToolForgeHub',unitLabel:'Unit',enteredValue:'Entered value',femaleLabel:'Female',maleLabel:'Male',lowLabel:'Low',staleResult:'⚠️ You changed something after the result was made, so the result below is out of date. Press the tool button again to update it before you copy, share, print or download.',libLoadFail:'Could not load the tool library — check your internet connection and press the tool button again. Your file was not read yet, so this does not mean your file is damaged.',medFutureDate:'The report date cannot be in the future — please check the date and try again.',lipidSexNeeded:'HDL healthy level depends on sex: 40 mg/dL or more for males, 50 mg/dL or more for females. Choose Female or Male above so this value can be judged — until then it is not counted as normal or low.',lipidSexCheck:'Choose sex to judge',lipidInconsistent:'⚠️ These numbers do not add up: LDL + HDL is more than total cholesterol, which cannot be right. Check for a typing or unit mistake and run again. The values below are shown as entered — this is not a diagnosis.',evDiffHome:'Home vs public difference',evSaveNoneNote:'Home {home} vs public {pub} per charge — the same cost, so charging at home saves nothing on this charge.',evSaveNegativeNote:'Home {home} vs public {pub} per charge — public charging is cheaper here, by {extra} every charge.',wrongFileType:'“{name}” was not added — this tool accepts {types} files only.'};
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
  if(window.tfhSuggestRefresh)window.tfhSuggestRefresh();
  if(!skipRoute)route();
}
function applyLanguage(lang,skipRoute){
  if(LANG_LIST.indexOf(lang)<0)lang='en';
  if(tfhLangReady(lang)){TFH_LANG_REQ++;applyLanguageNow(lang,skipRoute);return;}
  var req=++TFH_LANG_REQ;
  var sel=$('langSelect');
  if(sel){sel.value=lang;sel.disabled=true;sel.setAttribute('aria-busy','true');}
  try{if(window.tfhToast)tfhToast(T('langLoading'),4000);}catch(e){}
  ensureLangPack(lang).then(function(ok){
    if(req!==TFH_LANG_REQ)return;
    if(sel){sel.disabled=false;sel.removeAttribute('aria-busy');}
    if(!ok){if(sel)sel.value=CUR_LANG;try{if(window.tfhToast)tfhToast(T('langLoadFailed'),6000);}catch(e){}return;}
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
Object.assign(PHASE2_DONE,{'keyboard-test-online':1,'cbc-report-normal-range-checker':1,'dead-pixel-test-online':1,'blood-pressure-checker-by-age':1,'mouse-test-online':1});var NEW_NOTE={en:"<strong>New tool:</strong> this page was added as a single module through our registry."};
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
    var msgs=[];
    var multi=!(cur&&!cur.multiple);
    var totalSize=SharedUtils.files.reduce(function(a,f){return a+f.size},0);
    var countCapped=false,totalCapped=false;
    for(var i=0;i<list.length;i++){
      var f=list[i];
      if(f.size>104857600){msgs.push('“'+f.name+'” is larger than the 100 MB limit and was not added.');continue}
      if(cur&&cur.accept){
        var exts=cur.accept.split(',').map(function(s){return s.trim().toLowerCase()});
        var dot=f.name.lastIndexOf('.');
        var ext=dot>=0?f.name.slice(dot).toLowerCase():'';
        if(exts.indexOf(ext)<0){var types=exts.map(function(e){return e.replace(/^\./,'').toUpperCase()}).join('/');msgs.push(T('wrongFileType').replace('{name}',f.name).replace('{types}',types));continue}
      }
      if(multi&&SharedUtils.files.length>=50){
        if(!countCapped){msgs.push('Only 50 files can be added at a time (200 MB in total) — extra files were not added.');countCapped=true}
        continue;
      }
      if(multi&&totalSize+f.size>209715200){
        if(!totalCapped){msgs.push('“'+f.name+'” was not added — files together must total at most 200 MB (and at most 50 files).');totalCapped=true}
        continue;
      }
      SharedUtils.files.push(f);totalSize+=f.size;
    }
    if(cur&&!cur.multiple&&SharedUtils.files.length>1){
      SharedUtils.files=SharedUtils.files.slice(0,1);
      msgs.push('This tool works on one file at a time — only the first file was kept.');
    }
    SharedUtils.renderFiles();
    if(msgs.length)$('status').textContent='⚠️ '+msgs.join(' ');
    /* A changed file list after a result makes that result stale;
       a rejected file (or files waiting with no result yet) must
       always leave a visible Reset / Upload-another-file button. */
    if(SharedUtils._resultLive)SharedUtils.markStale();
    else if(msgs.length||SharedUtils.files.length)SharedUtils._showReset(true);
  },
  /* Full clear (10 Dec 2026, Zain's Reset rule): files, hidden file
     input, download links, progress, status, result text/box, AND
     every input in the tool back to empty or its default value —
     text, number, date, time, select, slider, checkbox, radio and
     textarea alike. Output areas rendered inside the controls and
     preview canvases are cleared too. Shared once, so every tool's
     Reset / Upload-another-file button behaves the same. */
  reset:function(){
    SharedUtils._resultLive=false;SharedUtils._clearStale();SharedUtils._showReset(false);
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
      ctl.querySelectorAll('div[id$="Out"],#ccStats,#ccBars').forEach(function(el){el.innerHTML=''});
      ctl.querySelectorAll('canvas').forEach(function(cv){
        try{var cx=cv.getContext&&cv.getContext('2d');if(cx)cx.clearRect(0,0,cv.width,cv.height)}catch(e){}
      });
    }
  },
  /* — progress + result / download — */
  setProg:function(p){$('prog').style.display='block';$('progBar').style.width=p+'%'},
  done:function(blob,name,info){
    SharedUtils._clearStale();SharedUtils._resultLive=true;SharedUtils._showReset(false);
    var url=URL.createObjectURL(blob);var d=$('dlBtn');
    if(SharedUtils._dlUrl)URL.revokeObjectURL(SharedUtils._dlUrl);
    SharedUtils._dlUrl=url;d.href=url;d.setAttribute('download',name);
    $('resultInfo').textContent=info;$('resultBox').classList.add('show');SharedUtils.setProg(100);
    /* Calculators put their result on the page (the download is only a
       report of it), so the file-ready heading and the size/download
       status do not apply to them; file tools keep both exactly as before. */
    var isCalc=!!(cur&&['loan-finance','income-tax','saving-investing','student-education','health-fitness','math','time-date','hardware-tests','medical-tests'].indexOf(cur.cat)>-1),rh=$('resultH');
    if(rh)rh.style.display=isCalc?'none':'';
    $('status').textContent=isCalc?'Done — your result is above.':'Done — check the size, then download.';
  },
  extraDownload:function(blob,name,label){
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);SharedUtils._extraUrls.push(a.href);a.download=name;a.className='btn ghost';
    a.textContent=label;a.style.display='inline-block';a.style.marginRight='8px';$('extraDl').appendChild(a);
  },
  /* Fail (11 Dec 2026, Tester): an error must never sit above the
     PREVIOUS run's result — on the CBC/BP medical checkers a stale
     "Normal" under an error could mislead, and the same applied to
     every calculator whose output lives inside the controls
     (div[id$="Out"]) instead of #resultBox. Clear the old result,
     its download links and copy text here, once, for every tool. */
  fail:function(msg){
    SharedUtils._resultLive=false;SharedUtils._clearStale();
    /* After any error the visitor must always have a visible way to
       clear everything (corrupt file included) — never hunt for Remove. */
    SharedUtils._showReset(true);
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
  loadImg:function(f){return new Promise(function(res,rej){var img=new Image();var url=URL.createObjectURL(f);img.onload=function(){URL.revokeObjectURL(url);if(img.naturalWidth>16000||img.naturalHeight>16000||img.naturalWidth*img.naturalHeight>100000000){rej(new Error('This image is too large to process safely ('+img.naturalWidth+' × '+img.naturalHeight+' px). Images up to 16,000 px on a side and 100 megapixels in total are supported — resize the image smaller and try again.'))}else{res(img)}};img.onerror=function(e){URL.revokeObjectURL(url);rej(e)};img.src=url})},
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
/* Shared toast (10 Dec 2026, Zain's rule): one popup at the top of the
   screen on every Copy tap anywhere on the site, ~2 seconds, then it
   fades. The button-text change stays as well. */
var _tfhToastTimer=null;
function tfhToast(msg,ms){
  var el=$('tfhToast');if(!el)return;
  el.textContent=msg;el.classList.add('show');el.setAttribute('aria-hidden','false');
  if(_tfhToastTimer)clearTimeout(_tfhToastTimer);
  _tfhToastTimer=setTimeout(function(){el.classList.remove('show');el.setAttribute('aria-hidden','true')},ms||2000);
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
  if(toast!==false)tfhToast(sign+' '+title,6000);
}
function tfhHwClear(id){var el=$(id);if(el){el.className='hwAlert';el.innerHTML='';el.removeAttribute('role')}}
/* In-app browsers (WhatsApp/Facebook/Instagram/…) often block camera/mic
   and fullscreen with no useful error. Detect so tools can say plainly:
   open in Chrome/Safari. */
function tfhInAppBrowser(){
  try{return /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly/i.test(navigator.userAgent||'')}catch(e){return false}
}
function tfhCopyText(text,btn,toastKey){
  function ok(){tfhToast(T(toastKey||'copied'));if(btn){var old=btn.textContent;btn.textContent=T('copied');setTimeout(function(){btn.textContent=old},1800)}}
  function fail(){tfhToast(T('copyFailed'),4500)}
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
function tfhStaleGuard(){
  if(typeof SharedUtils!=='undefined'&&SharedUtils._stale){tfhToast(T('staleResult'),5000);return true}
  return false;
}
function tfhCopyResult(btn,id){if(tfhStaleGuard())return;tfhCopyText(TFH_RESULT_TEXT[id]||'',btn)}
function tfhToolLink(slug){
  try{
    var href=String(location.href||'');
    /* Only share an address that works for the person receiving it.
       Embedded previews and in-app frames can carry an internal address
       that opens nothing for anyone else — share the public live link
       for this tool instead of a dead address. */
    if(!/^https?:\/\//i.test(href)||location.pathname.indexOf('/spaces/')>-1)
      return 'https://xain1818.github.io/khansaab/#/'+slug;
    if(window.__PAGE_SLUG)return href.split('#')[0].split('?')[0];
    return href.split('#')[0].split('?')[0]+'#/'+slug;
  }catch(e){return 'https://xain1818.github.io/khansaab/#/'+slug}
}
function tfhShareTool(btn,slug){
  var url=tfhToolLink(slug);
  var title='ToolForgeHub';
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
    +opts.map(function(o){return '<a class="tfhShareOpt" href="'+o[1]+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+o[2]+'</svg>'+esc(o[0])+'</a>'}).join('')
    +'<button type="button" class="tfhShareOpt" id="tfhShareCopy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'+esc(T('copyLink'))+'</button>'
    +'</div><div class="tfhSheetBtns"><button type="button" class="btn ghost" id="tfhShareClose">'+esc(T('closeLabel'))+'</button></div></div></div>';
  var wrap=document.createElement('div');wrap.innerHTML=h;document.body.appendChild(wrap.firstChild);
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
  if(id&&TFH_RESULT_TEXT[id])return TFH_RESULT_TEXT[id];
  var title='ToolForgeHub';
  try{title=(typeof cur!=='undefined'&&cur)?toolText(cur).title:document.title}catch(e){}
  var out=document.querySelector('#tControls div[id$="Out"]');
  var body=out?(out.innerText||out.textContent||'').trim():'';
  var d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return 'ToolForgeHub — '+title+'\n'+tfhToolLink(slug||(typeof cur!=='undefined'&&cur?cur.slug:''))+'\n'+T('dateLabel')+': '+date+'\n\n'+body+'\n\n'+T('generatedWith')+' — '+date;
}
function tfhPrintResult(id,slug){
  if(tfhStaleGuard())return;
  var text=tfhResultTextFor(id,slug);
  var old=$('tfhPrintView');if(old)old.remove();
  var d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var fname=((slug||id||'toolforgehub-result')+'-'+date+'.txt');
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
    tfhToast(T('printOpening'));
    setTimeout(function(){
      var threw=false;
      try{window.print()}catch(e){threw=true}
      setTimeout(function(){
        document.body.classList.remove('tfhPrintingBrief');
        if(threw||!_tfhPrintSeen)tfhToast(T('printHint'),6000);
      },1500);
    },60);
  });
  $('tfhPrintDl').addEventListener('click',function(){
    if(typeof TFH_REPORT!=='undefined'&&TFH_REPORT[id]){tfhDownloadReport(id);return}
    try{
      var url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
      var a=document.createElement('a');a.href=url;a.download=fname;
      document.body.appendChild(a);a.click();document.body.removeChild(a);
      setTimeout(function(){URL.revokeObjectURL(url)},4000);
    }catch(e){}
    tfhToast(T('reportDownloaded'),5000);
  });
  $('tfhPrintCopy').addEventListener('click',function(){tfhCopyText(text,this)});
  $('tfhPrintClose').addEventListener('click',function(){tfhSheetClose('tfhPrintView')});
  $('tfhPrintView').addEventListener('click',function(ev){if(ev.target===this)tfhSheetClose('tfhPrintView')});
}
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){tfhSheetClose('tfhShareSheet');tfhSheetClose('tfhPrintView')}});
var _bugOpenedAt=0;var _bugToolEn='';
function tfhBugDeviceInfo(){var ua='';try{ua=navigator.userAgent||''}catch(e){}var browser='Unknown browser';if(/Edg\//.test(ua))browser='Microsoft Edge';else if(/OPR\//.test(ua))browser='Opera';else if(/Chrome\//.test(ua))browser='Chrome';else if(/Firefox\//.test(ua))browser='Firefox';else if(/Safari\//.test(ua)&&!/Chrome\//.test(ua))browser='Safari';var device='Computer';if(/Mobi|Android|iPhone|iPad/.test(ua))device=/iPad/.test(ua)?'Tablet (iPad)':(/Android/.test(ua)?'Android phone/tablet':'iPhone');var w=0,h=0;try{w=window.innerWidth;h=window.innerHeight}catch(e){}return device+' · '+browser+' · '+w+'×'+h+' px'}
function openBugReport(){var m=$('bugModal');if(!m)return;var toolName='Homepage',pageUrl='';try{pageUrl=location.href.split('#')[0].split('?')[0]}catch(e){}if(typeof cur!=='undefined'&&cur){toolName=toolText(cur).title;_bugToolEn=cur.title;try{pageUrl=tfhToolLink(cur.slug)}catch(e){}}else{if(location.hash.indexOf('#/contact')===0){toolName='Contact page';_bugToolEn='Contact page'}else{_bugToolEn='Homepage'}}$('bugToolName').textContent=toolName;$('bugPageUrl').textContent=pageUrl;$('bugDevice').textContent=tfhBugDeviceInfo();$('bugName').placeholder=T('bugNamePh');$('bugWhat').placeholder=T('bugWhatPh');$('bugExpected').placeholder=T('bugExpectedPh');$('bugSteps').placeholder=T('bugStepsPh');var e=$('bugErr');e.style.display='none';e.textContent='';$('bugFormView').style.display='';$('bugThanksView').style.display='none';$('bugHoney').value='';_bugOpenedAt=Date.now();m.classList.add('open')}
function closeBugReport(){var m=$('bugModal');if(m)m.classList.remove('open')}
function sendBugReport(){var what=($('bugWhat').value||'').trim().slice(0,2000);var err=$('bugErr');if(!what){err.textContent=T('bugWhatErr');err.style.display='block';$('bugWhat').focus();return}/* Timing gate only (11 Dec 2026): a filled honeypot (e.g. browser autofill) must never block a normal-speed report on its own — only a submit within 1500ms of opening is held, and a retry after that succeeds. */var elapsed=Date.now()-_bugOpenedAt;if(elapsed<1500){err.textContent=T('bugTooFast');err.style.display='block';return}var name=($('bugName').value||'').trim().slice(0,100);var email=($('bugEmail').value||'').trim().slice(0,254);var expected=($('bugExpected').value||'').trim().slice(0,1000);var steps=($('bugSteps').value||'').trim().slice(0,1000);if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent=T('bugEmailErr');err.style.display='block';$('bugEmail').focus();return}var fileEl=$('bugAttach');var fileName=(fileEl&&fileEl.files&&fileEl.files[0])?fileEl.files[0].name:'';var toolEn=_bugToolEn||$('bugToolName').textContent;var pageUrl=$('bugPageUrl').textContent;var lines=['Tool: '+toolEn,'Page: '+pageUrl,'','What went wrong: '+what];if(expected)lines.push('','What was expected: '+expected);if(steps)lines.push('','Steps to reproduce: '+steps);if(name)lines.push('','Name: '+name);if(email)lines.push('Email (for a reply when fixed): '+email);lines.push('','Device and browser: '+$('bugDevice').textContent);if(fileName)lines.push('Screenshot/recording to attach in your email app: '+fileName);else lines.push('No screenshot attached.');lines.push('','Sent from ToolForgeHub — the file was not uploaded anywhere; it stays on the visitor’s device until they attach it in their email app.');var subject='Bug report: '+toolEn+' — ToolForgeHub';var url='mailto:xain.rehman181818@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));window.__tfhLastMailto=url;var retry=$('bugMailRetry');if(retry)retry.href=url;try{window.location.href=url}catch(e){}var thanks=$('bugThanks');thanks.textContent=name?T('bugThanksName').replace('{name}',name):T('bugThanksNoName');$('bugFormView').style.display='none';$('bugThanksView').style.display=''}
(function(){var c=$('bugModalClose');if(c)c.addEventListener('click',closeBugReport);var b=$('bugModalBackdrop');if(b)b.addEventListener('click',closeBugReport);var x=$('bugCancelBtn');if(x)x.addEventListener('click',closeBugReport);var s=$('bugSendBtn');if(s)s.addEventListener('click',sendBugReport);var t=$('bugThanksClose');if(t)t.addEventListener('click',closeBugReport);var ab=$('bugAttachBtn');if(ab)ab.addEventListener('click',function(){var f=$('bugAttach');if(f)f.click()});var af=$('bugAttach');if(af)af.addEventListener('change',function(){var fn=$('bugFileName'),rm=$('bugFileRemove');if(af.files&&af.files[0]){fn.textContent=af.files[0].name;fn.style.display='';rm.style.display=''}else{fn.textContent='';fn.style.display='none';rm.style.display='none'}});var rm2=$('bugFileRemove');if(rm2)rm2.addEventListener('click',function(){var f=$('bugAttach');if(f)f.value='';var fn=$('bugFileName');if(fn){fn.textContent='';fn.style.display='none'}rm2.style.display='none'});document.addEventListener('keydown',function(ev){if(ev.key==='Escape')closeBugReport()})})();
function resultActions(id,slug,showPrint){
  var h='<div class="btnRow" style="margin-top:14px"><button type="button" class="sbtn" onclick="tfhCopyResult(this,\''+id+'\')">'+esc(T('copyResult'))+'</button>'
    +'<button type="button" class="sbtn" onclick="tfhShareTool(this,\''+slug+'\')">'+esc(T('shareLink'))+'</button>';
  if(showPrint)h+='<button type="button" class="sbtn" onclick="tfhPrintResult(\''+id+'\',\''+slug+'\')">'+esc(T('printResult'))+'</button>';
  return h+'</div>';
}


/* Medical report download/view (13 Dec 2026, medical standard): the
   Download report button must never be a dead tap on a phone. It
   downloads the complete brief as a named text file and tells the
   visitor what happened; View report opens the same brief in a new
   tab to save/share where blob downloads are blocked (WhatsApp and
   other in-app browsers). Copy/Share/Print carry the identical text. */
/* Branded PDF report — Stage 1, medical tools (16 Dec 2026).
   ONE shared template for every medical report download: coral
   ToolForgeHub header, tool title + link, report ID, date/time,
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
    .replace(/→/g,'->').replace(/★/g,'*')
    .replace(/×10⁹/g,'x10^9').replace(/×10³/g,'x10^3')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,function(ch){return '^'+ch.split('').map(function(c){return '0123456789'['⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]}).join('')})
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
  return 'TFH-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+rand;
}
async function tfhPdfChecksum(text){
  try{
    if(!(window.crypto&&crypto.subtle&&crypto.subtle.digest))return '';
    var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return Array.prototype.map.call(new Uint8Array(buf),function(b){
      return b.toString(16).padStart(2,'0')}).join('').slice(0,16);
  }catch(e){return ''}
}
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
    if(factor)for(var i=0;i<ecLen;i++)res[i]^=tfhGfMul(gen[i],factor);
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
  if(r&&r.pdf&&r.pdf.rows&&r.pdf.rows.length){
    var d=r.pdf,cl=tfhPdfClean;
    return {title:cl(d.title),url:'https://xain1818.github.io/khansaab/'+d.slug+'/',
      name:cl(d.name),date:d.date,extra:(d.extra||[]).map(cl),summary:cl(d.summary),
      counts:d.counts,rows:d.rows.map(function(x){
        return {name:cl(x.name),value:cl(x.value),conv:cl(x.conv||''),rangeText:cl(x.rangeText),
          status:x.status,statusWord:cl(x.statusWord),cat:cl(x.cat||''),
          why:cl(x.why||''),v:x.v,lo:x.lo,hi:x.hi};}),
      urgent:cl(d.urgent||''),notes:(d.notes||[]).filter(Boolean).map(cl),
      source:cl(d.source||''),disclaimer:cl(d.disclaimer||'')};
  }
  var lines=clean.split('\n');
  var title=(lines[0]||'ToolForgeHub').replace(/^ToolForgeHub\s*[—-]\s*/,'');
  var url=(lines[1]&&/^https?:\/\//.test(lines[1]))?lines[1]:'https://xain1818.github.io/khansaab/';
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
  await ensurePdfLib();
  var d=tfhPdfParseBrief(clean,r);
  var reportId=tfhPdfId();
  var checksum=await tfhPdfChecksum(r.text);
  var now=new Date();
  var stamp=now.toLocaleString(CUR_LANG==='en'?'en-GB':CUR_LANG,
    {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  var doc=await PDFLib.PDFDocument.create();
  var font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  var bold=await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  var C={
    coral:PDFLib.rgb(0.85,0.36,0.18),coralD:PDFLib.rgb(0.72,0.28,0.13),
    plum:PDFLib.rgb(0.42,0.25,0.50),plumD:PDFLib.rgb(0.32,0.18,0.40),
    ink:PDFLib.rgb(0.13,0.14,0.17),muted:PDFLib.rgb(0.40,0.43,0.48),
    red:PDFLib.rgb(0.72,0.10,0.10),redBg:PDFLib.rgb(0.98,0.91,0.90),
    green:PDFLib.rgb(0.07,0.44,0.21),greenBg:PDFLib.rgb(0.89,0.95,0.90),
    amber:PDFLib.rgb(0.62,0.38,0.04),amberBg:PDFLib.rgb(0.99,0.95,0.86),
    card:PDFLib.rgb(0.97,0.96,0.95),rowAlt:PDFLib.rgb(0.96,0.94,0.97),
    line:PDFLib.rgb(0.87,0.85,0.83),white:PDFLib.rgb(1,1,1),
    track:PDFLib.rgb(0.90,0.89,0.88),zone:PDFLib.rgb(0.55,0.80,0.60)};
  var W=595.28,H=841.89,M=42,CW=W-M*2;
  var pages=[],page=null,y=0;
  function newPage(){
    page=doc.addPage([W,H]);pages.push(page);
    page.drawRectangle({x:0,y:H-58,width:W,height:58,color:C.coral});
    /* Logo mark: white disc, coral tick. */
    page.drawCircle({x:M+13,y:H-29,size:13,color:C.white});
    page.drawLine({start:{x:M+7,y:H-29},end:{x:M+11.5,y:H-34},thickness:2.6,color:C.coral});
    page.drawLine({start:{x:M+11.5,y:H-34},end:{x:M+19.5,y:H-23},thickness:2.6,color:C.coral});
    page.drawText('ToolForgeHub',{x:M+34,y:H-36,size:19,font:bold,color:C.white});
    var rt=ui('pdfReportTitle').toUpperCase();
    page.drawText(rt,{x:W-M-bold.widthOfTextAtSize(rt,10),y:H-34,size:10,font:bold,color:PDFLib.rgb(1,0.90,0.84)});
    /* Medical category accent strip (coral brand kept). */
    page.drawRectangle({x:0,y:H-63,width:W,height:5,color:C.plum});
    y=H-88;
  }
  function ensure(h){if(y-h<54)newPage()}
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
  function chip(x,yy,label,ok){
    var w=bold.widthOfTextAtSize(label,9.5)+22;
    page.drawRectangle({x:x,y:yy-5,width:w,height:19,color:ok?C.greenBg:C.redBg,
      borderColor:ok?C.green:C.red,borderWidth:0.8});
    text(label,x+11,yy,bold,9.5,ok?C.green:C.red);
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
    page.drawCircle({x:mx,y:yy+3.5,size:4.2,color:ok?C.green:C.red,borderColor:C.white,borderWidth:1.2});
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
  var allOk=counts.outside===0;
  ensure(84);
  page.drawRectangle({x:M,y:y-68,width:CW,height:76,color:allOk?C.greenBg:C.redBg,
    borderColor:allOk?C.green:C.red,borderWidth:1.1});
  statusIcon(M+34,y-32,allOk,17);
  var head=allOk?('[OK] '+counts.within+' / '+counts.checked+' '+ui('withinRange').toLowerCase())
                :('[!] '+counts.outside+' / '+counts.checked+' '+ui('outsideRange').toLowerCase());
  para(head,M+64,y-20,bold,15.5,allOk?C.green:C.red,CW-210,19);
  if(d.summary)para(d.summary,M+64,y-52,font,9,C.ink,CW-210,12);
  /* Stat tiles, right side of banner */
  var tiles=[[counts.checked,ui('valuesChecked'),C.plum],
             [counts.within,ui('withinRange'),C.green],
             [counts.outside,ui('outsideRange'),C.red]];
  tiles.forEach(function(t,i){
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
  /* Results table */
  var colX=[M,M+168,M+292,M+408],colW2=[160,116,108,103];
  function tableHead(){
    ensure(30);
    page.drawRectangle({x:M,y:y-20,width:CW,height:26,color:C.plumD});
    [ui('catMedicalTests'),ui('yourValue'),ui('typicalRange'),ui('statusLabel')]
      .forEach(function(h,i){text(h.toUpperCase(),colX[i]+10,y-12,bold,8,C.white)});
    y-=26;
  }
  tableHead();
  d.rows.forEach(function(row,idx){
    var ok=row.status==='Normal',rowH=62;
    if(y-rowH<54){newPage();tableHead()}
    if(idx%2===1)page.drawRectangle({x:M,y:y-rowH,width:CW,height:rowH,color:C.rowAlt});
    page.drawRectangle({x:M,y:y-rowH,width:4,height:rowH,color:ok?C.green:C.red});
    page.drawLine({start:{x:M,y:y-rowH},end:{x:W-M,y:y-rowH},thickness:0.6,color:C.line});
    var nameLines=wrap(row.name,bold,10.5,colW2[0]-16);
    nameLines.slice(0,2).forEach(function(ln,i){text(ln,colX[0]+12,y-16-i*12,bold,10.5,C.ink)});
    if(row.cat&&nameLines.length<2)para(row.cat,colX[0]+12,y-29,font,8,C.muted,colW2[0]-16,10);
    para(row.value,colX[1]+10,y-16,bold,12,ok?C.green:C.red,colW2[1]-14,14);
    if(row.conv)para(row.conv,colX[1]+10,y-29,font,8,C.muted,colW2[1]-14,10);
    para(row.rangeText,colX[2]+10,y-16,font,10,C.ink,colW2[2]-14,13);
    chip(colX[3]+8,y-18,row.statusWord,ok);
    rangeBar(colX[0]+12,y-46,270,row);
    y-=rowH;
  });
  y-=10;
  /* Explanation cards */
  var withWhy=d.rows.filter(function(r){return r.why});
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
  (d.notes||[]).forEach(function(note){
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
      borderColor:C.red,borderWidth:1.3});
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
  var qr=tfhQrMatrix(verifyUrl),qrCell=1.85;
  var qrSize=qr?qr.length*qrCell:0,cardH2=Math.max(142,qrSize+30);
  ensure(cardH2+10);
  page.drawRectangle({x:M,y:y-cardH2+12,width:CW,height:cardH2,color:C.card,
    borderColor:C.line,borderWidth:0.7});
  page.drawRectangle({x:M,y:y+8,width:CW,height:4,color:C.coral});
  var tx2=M+16;
  if(qr){
    var qx=M+16,qy=y-cardH2+26;
    page.drawRectangle({x:qx-6,y:qy-6,width:qrSize+12,height:qrSize+12,color:C.white});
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
  /* Generated / tamper-evidence note, small and honest */
  ensure(8);
  para(ui('generatedOn').replace('{datetime}',stamp),M,y,font,8,C.muted,CW,10.5);
  pages.forEach(function(pg,idx){
    pg.drawLine({start:{x:M,y:40},end:{x:W-M,y:40},thickness:0.7,color:C.line});
    var foot='ToolForgeHub · '+d.title+' · '+reportId;
    pg.drawText(foot.slice(0,88),{x:M,y:27,size:8.5,font:font,color:C.muted});
    var pn=(idx+1)+' / '+pages.length;
    pg.drawText(pn,{x:W-M-font.widthOfTextAtSize(pn,8.5),y:27,
      size:8.5,font:font,color:C.muted});
  });
  doc.setTitle(d.title+' — ToolForgeHub '+ui('pdfReportTitle'));
  doc.setAuthor('ToolForgeHub');
  doc.setSubject(reportId);
  var bytes=await doc.save();
  return {blob:new Blob([bytes],{type:'application/pdf'}),
          filename:r.filename.replace(/\.txt$/i,'')+'.pdf',
          reportId:reportId};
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
  var got=await tfhPdfChecksum(txt);
  if(got&&got===want)show(true,T('verifyMatch'),T('verifyMatchNote'));
  else show(false,T('verifyNoMatch'),T('verifyNoMatchNote'));
}
function tfhSaveBlob(blob,filename){
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(url)},4000);
}

var TFH_REPORT={};
async function tfhDownloadReport(id){
  if(tfhStaleGuard())return;
  var r=TFH_REPORT[id];if(!r)return;
  if(TFH_PDF_LANGS[CUR_LANG]){
    tfhToast(T('pdfMaking'),4000);
    try{
      var pdf=await tfhMakePdfReport(r);
      if(pdf){tfhSaveBlob(pdf.blob,pdf.filename);tfhToast(r.msg,5000);return}
    }catch(e){
      tfhSaveBlob(new Blob([r.text],{type:'text/plain'}),r.filename);
      tfhToast(T('pdfFailed'),7000);return;
    }
  }
  /* Language/script not proven for PDF yet: complete .txt brief,
     clear message, never missing letters. */
  tfhSaveBlob(new Blob([r.text],{type:'text/plain'}),r.filename);
  tfhToast(T('pdfFallback'),8000);
}
async function tfhViewReport(id){
  if(tfhStaleGuard())return;
  var r=TFH_REPORT[id];if(!r)return;
  var w=null;
  try{w=window.open('','_blank')}catch(e){}
  var blob=null,isPdf=false;
  if(TFH_PDF_LANGS[CUR_LANG]){
    try{var pdf=await tfhMakePdfReport(r);
      if(pdf){blob=pdf.blob;isPdf=true}}catch(e){}
  }
  if(!blob)blob=new Blob([r.text],{type:'text/plain'});
  var url=URL.createObjectURL(blob);
  if(w){try{w.location.href=url}catch(e){w=null}}
  if(!w){
    tfhSaveBlob(blob,isPdf?r.filename.replace(/\.txt$/i,'')+'.pdf':r.filename);
    tfhToast(isPdf?r.msg:T('pdfFallback'),8000);
  }else if(!isPdf)tfhToast(T('pdfFallback'),8000);
  setTimeout(function(){URL.revokeObjectURL(url)},60000);
}
/* The main Download button on a medical tool must give the same
   branded PDF as the Download report button, not the raw .txt
   blob the run stored for it. */
document.addEventListener('click',function(e){
  var d=e.target&&e.target.closest?e.target.closest('#dlBtn'):null;
  if(!d)return;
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
  var lines=['ToolForgeHub — '+o.title,'https://xain1818.github.io/khansaab/'+o.slug+'/','',
    T('nameLabel')+': '+(o.name||T('nameNotGiven')),T('dateLabel')+': '+o.date];
  (o.extra||[]).forEach(function(x){if(x)lines.push(x)});
  lines.push('',T('summaryLabel')+': '+o.summary,'');
  (o.rows||[]).forEach(function(r){lines.push(r)});
  if(o.urgent)lines.push('',o.urgent);
  lines.push('');if(o.source)lines.push(o.source);if(o.disclaimer)lines.push(o.disclaimer);lines.push('',T('generatedWith')+' — '+o.date+' — https://xain1818.github.io/khansaab/'+o.slug+'/');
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
    if(s.lastIndexOf(',')>s.lastIndexOf('.'))s=s.replace(/\./g,'').replace(',','.');
    else s=s.replace(/,/g,'');
  }else if(hasComma){
    if(/^-?\d{1,3}(,\d{3})+$/.test(s))s=s.replace(/,/g,'');
    else s=s.replace(',','.');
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
    if(entered<=0){errors.push(L[E.positive].replace('{name}',name));return}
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
    h='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;height:100%;padding:22px;box-sizing:border-box">';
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
    h='<div style="display:grid;grid-template-columns:repeat(4,1fr);height:100%">';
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
  var c=$(p+'Count');if(c)c.textContent=L[6].replace('{n}',Object.keys(st.visited).length).replace('{total}',cfg.patterns.length);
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
  var lines=[L[7],L[8].replace('{n}',n).replace('{total}',total).replace('{names}',names.join(', ')),
    n>=5?L[9]:L[10]];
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
  if(file.size>5242880||!/(\.txt|\.md)$/i.test(file.name)){tfhToast(T('txtBadFile'),5000);return}
  var reader=new FileReader();
  reader.onload=function(){
    var ta=$(textareaId);if(!ta)return;
    ta.value=String(reader.result||'');
    try{ta.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}
    tfhToast(T('txtLoaded'),3500);
  };
  reader.onerror=function(){tfhToast(T('txtBadFile'),5000)};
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
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
  +'<label>'+esc(L[5])+'<input id="'+p+'W" type="number" min="200" max="5000" step="1" inputmode="numeric" value="'+d[1]+'" oninput="tfhScrCustom(\''+id+'\')"/></label>'
  +'<label>'+esc(L[6])+'<input id="'+p+'H" type="number" min="200" max="5000" step="1" inputmode="numeric" value="'+d[2]+'" oninput="tfhScrCustom(\''+id+'\')"/></label></div>'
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
  try{win=window.open(url,'_blank','width='+dims.w+',height='+dims.h+',resizable=yes,scrollbars=yes')}catch(e){win=null}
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
  lines.push('ToolForgeHub — '+((typeof toolText==='function'&&reg)?toolText(reg).title:(reg?reg.title:id)));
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
  var lines=['ToolForgeHub — '+toolText(registryById(id)).title];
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
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
  +'<label>'+esc(L[6])+'<input id="tvSize" type="number" min="0" step="any" inputmode="decimal" placeholder="e.g. 65"/></label>'
  +'<label>'+esc(L[7])+'<select id="tvUnit"><option value="in" selected>'+esc(L[8])+'</option><option value="cm">'+esc(L[9])+'</option></select></label></div>'
  +'<label>'+esc(L[10])+'<select id="tvAspect"><option value="16:9" selected>16:9</option><option value="21:9">21:9</option><option value="4:3">4:3</option><option value="32:9">32:9</option></select></label>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
  +'<label>'+esc(L[11])+'<input id="tvDist" type="number" min="0" step="any" inputmode="decimal" placeholder="e.g. 9"/></label>'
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
    var dv=Number(distRaw);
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
    var sv=Number(sizeRaw);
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
  var lines=['ToolForgeHub — '+toolText(registryById(id)).title];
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
   isNew, accept, multiple, hint.
   ===================================================================== */
var TOOL_REGISTRY=[
{id:'compress-pdf',slug:'compress-pdf-below-100kb-for-email',keyword:'compress pdf below 100kb for email',cat:'pdf-compress',partial:false,title:'Compress PDF Below 100KB for Email',desc:'Shrink a PDF to under 100KB so it passes email and portal size limits. Best effort in your browser — image-heavy PDFs compress most; text-only PDFs are already small.',meta:'Compress PDF below 100KB for email — free, no signup. Shrink your PDF in your browser so it passes email size limits. Files stay on your device.',accept:'.pdf',hint:'PDF files only'},
{id:'merge-pdf',slug:'merge-2-pdf-files-online-free-without-signup',keyword:'merge 2 pdf files online free without signup',cat:'pdf-edit',partial:false,title:'Merge 2 PDF Files Online Free Without Signup',desc:'Combine two (or more) PDFs into one file, in the order you add them. No signup, no watermark, no upload.',meta:'Merge 2 PDF files online free without signup. Combine two or more PDFs into one file in your browser — no watermark, no upload.',accept:'.pdf',multiple:true,hint:'Add 2 or more PDF files'},
{id:'jpg-to-pdf',slug:'jpg-to-pdf-in-a4-size-for-printing',keyword:'jpg to pdf in a4 size for printing',cat:'pdf-convert',partial:false,title:'JPG to PDF in A4 Size for Printing',desc:'Turn JPG or PNG photos into a print-ready A4 PDF — each image fitted and centred on its own A4 page at print quality.',meta:'JPG to PDF in A4 size for printing — free, no signup. Turn photos into a print-ready A4 PDF, one image per page, in your browser.',accept:'.jpg,.jpeg,.png',multiple:true,hint:'JPG or PNG images'},
{id:'pdf-to-word',slug:'convert-scanned-pdf-to-word-online-free',keyword:'convert scanned pdf to word online free',cat:'pdf-convert',partial:true,title:'Convert Scanned PDF to Word Online Free',desc:'Extract the text from a PDF into an editable Word document. Works now for PDFs that contain real text. Scanned image-only PDFs need OCR, which needs a server step not built yet — this tool will tell you honestly if your file is scanned.',meta:'Convert scanned PDF to Word online free. Extract real text from a PDF into an editable Word document in your browser — no signup.',accept:'.pdf',hint:'PDF files only'},
{id:'extract-pages',slug:'extract-specific-pages-from-pdf-online-free',keyword:'extract specific pages from pdf online free',cat:'pdf-edit',partial:false,title:'Extract Specific Pages From PDF Online Free',desc:'Pull only the pages you need — for example pages 1, 3 and 5–7 — into a new, smaller PDF.',meta:'Extract specific pages from PDF online free. Pull only the pages you need — for example pages 1, 3 and 5–7 — into a new smaller PDF. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'compress-image',slug:'compress-image-to-100kb-for-job-application',keyword:'compress image to 100kb for job application',cat:'image-compress',partial:false,title:'Compress Image to 100KB for Job Application',desc:'Shrink a JPG or PNG photo to under 100KB for job portals and application forms, keeping it as sharp as possible at that size.',meta:'Compress image to 100KB for job application — free, no signup. Shrink a photo to under 100KB for job portals, in your browser.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
{id:'passport-photo',slug:'passport-size-photo-35x45-mm-online-free',keyword:'passport size photo 35x45 mm online free',cat:'image-resize',partial:false,title:'Passport Size Photo 35x45 mm Online Free',desc:'Make a correct 35 × 45 mm passport-size photo (413 × 531 px at 300 DPI) from any photo, plus a printable sheet of 8 copies.',meta:'Passport size photo 35x45 mm online free. Make a correct 35 × 45 mm passport photo from any picture, plus a printable sheet of 8. No signup.',accept:'.jpg,.jpeg,.png',hint:'A clear, front-facing photo works best'},
{id:'pdf-to-excel',slug:'convert-bank-statement-pdf-to-excel-online',keyword:'convert bank statement pdf to excel online',cat:'pdf-convert',partial:true,title:'Convert Bank Statement PDF to Excel Online',desc:'Extract the text lines from a bank-statement PDF into a spreadsheet file (CSV, opens in Excel). Basic line extraction works now; perfect column-by-column table detection needs a server step later.',meta:'Convert bank statement PDF to Excel online. Extract statement lines into a spreadsheet (CSV) that opens in Excel — free, in your browser.',accept:'.pdf',hint:'PDF bank statements — processed only on your device'},
{id:'unlock-pdf',slug:'unlock-pdf-without-password-online-free',keyword:'unlock pdf without password online free',cat:'pdf-edit',partial:true,title:'Unlock PDF Without Password Online Free',desc:'For your own files only. If your PDF opens without a password but has copy/print restrictions, this re-saves a clean copy. A PDF protected by an open password you don’t know cannot be unlocked here — no tool can do that legitimately.',meta:'Unlock PDF without password online free — for your own files only. Re-save a clean copy of a restricted PDF in your browser. No signup.',accept:'.pdf',hint:'Your own PDF files only'},
{id:'rotate-pdf',slug:'rotate-pdf-pages-and-save-online-free',keyword:'rotate pdf pages and save online free',cat:'pdf-edit',partial:false,title:'Rotate PDF Pages and Save Online Free',desc:'Fix sideways or upside-down PDF pages — rotate all pages 90°, 180° or 270° and save the corrected file permanently.',meta:'Rotate PDF pages and save online free. Fix sideways or upside-down PDF pages — rotate 90°, 180° or 270° and save. No signup.',accept:'.pdf',hint:'PDF files only'},
/* — Tool #11: added by the modular process ONLY (one registry entry
     here + one module below). No other entry or module was edited. — */
{id:'reduce-pdf-500kb',slug:'reduce-pdf-size-below-500kb-online-free',keyword:'reduce pdf size below 500kb online free',cat:'pdf-compress',partial:false,isNew:true,title:'Reduce PDF Size Below 500KB Online Free',desc:'Shrink a PDF to under 500KB for application portals, email and uploads with strict size limits. Best effort in your browser — the tool re-saves your PDF in its most compact form and reports the real before/after size honestly.',meta:'Reduce PDF size below 500KB online free. Shrink a PDF under 500KB for job, visa and university portals — free, in your browser, no signup.',accept:'.pdf',hint:'PDF files only'},
/* — Tools #12–#21: added by the modular process ONLY (one registry
     entry here + one module each below). No earlier entry or module
     was edited. — */
{id:'word-to-pdf',slug:'word-to-pdf-for-job-application-online-free',keyword:'word to pdf for job application online free',cat:'pdf-convert',partial:true,isNew:true,title:'Word to PDF for Job Application Online Free',desc:'Convert a Word document to PDF for a job application — free, with no signup. A PDF keeps your CV layout intact on any device, which is why most job portals ask for one. Right now, turning a Word file into a real PDF needs a rendering step that runs on a server, which is not built yet — so this tool is honest about that limit below instead of handing you a fake file. The page explains the free 30-second way to do the same conversion in Word or Google Docs today.',meta:'Word to PDF for job application online free. Why recruiters want a PDF CV, and the free 30-second way to convert Word to PDF today. No signup.',accept:'.docx',hint:'Word .docx files only'},
{id:'pdf-table-to-excel',slug:'convert-pdf-table-to-excel-online-free',keyword:'convert pdf table to excel online free',cat:'pdf-convert',partial:true,isNew:true,title:'Convert PDF Table to Excel Online Free',desc:'Convert a PDF table to Excel online free — extract the rows of a table from a PDF into a spreadsheet you can sort, filter and total, without retyping a single cell. Upload a PDF, and the tool reads the real text lines in your file and turns them into a CSV spreadsheet that opens directly in Excel or Google Sheets. Perfect column-by-column table detection needs a server step not built yet, so this page is marked partial: it does honest line-by-line extraction instead of inventing neat columns.',meta:'Convert PDF table to Excel online free. Extract table rows from a PDF into a spreadsheet you can sort and total — no retyping. No signup.',accept:'.pdf',hint:'PDF files with real text (not scanned images)'},
{id:'compress-pdf-200kb',slug:'compress-pdf-to-200kb-for-job-application',keyword:'compress pdf to 200kb for job application',cat:'pdf-compress',partial:false,isNew:true,title:'Compress PDF to 200KB for Job Application',desc:'Compress a PDF to 200KB for a job application — shrink your CV or application PDF to under 200KB so it passes the upload limit on job portals, university forms and visa applications. Many portals reject anything over 200KB, and a CV exported straight from Word or Canva is often 1–5 MB. Upload the PDF, press Process, and the tool re-saves it in its most compact form in your browser and reports the real before-and-after size. Scanned pages are harder, and the tool will say honestly if your file cannot reach 200KB here.',meta:'Compress PDF to 200KB for job application — free, no signup. Shrink your CV or application PDF under 200KB for job portals, in your browser.',accept:'.pdf',hint:'PDF files only'},
{id:'pdf-to-jpg',slug:'convert-pdf-to-jpg-300-dpi-online-free',keyword:'convert pdf to jpg 300 dpi online free',cat:'pdf-convert',partial:false,isNew:true,title:'Convert PDF to JPG 300 DPI Online Free',desc:'Convert PDF to JPG 300 DPI online free — turn PDF pages into high-quality JPG images for printing, sharing or uploading where only images are accepted. Each page is rendered at 300 DPI, the print standard, so text stays sharp on paper and photos keep their detail. Choose 150 DPI for smaller files or 300 DPI for print quality, and JPG for photos or PNG for crisp text and line art. The conversion runs entirely in your browser — your PDF never leaves your device.',meta:'Convert PDF to JPG 300 DPI online free. Turn PDF pages into high-quality JPG images for printing at 300 DPI — free, in your browser. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'heic-to-jpg',slug:'heic-to-jpg-converter-online-free-no-signup',keyword:'heic to jpg converter online free no signup',cat:'image-convert',partial:true,isNew:true,title:'HEIC to JPG Converter Online Free No Signup',desc:'Convert HEIC to JPG online free, no signup — turn iPhone photos saved as .heic into ordinary .jpg files that every job portal, website and Windows computer can open. iPhones save photos as HEIC by default because the files are smaller, but many upload forms, employers’ systems and older Windows apps still reject them. Upload a .heic file and this tool tries to convert it to JPG in your browser. Honest limit: most desktop browsers cannot decode HEIC at all, so there the conversion needs a server step not built yet — this page will say so plainly instead of handing you a broken file.',meta:'HEIC to JPG converter online free no signup. Turn iPhone HEIC photos into JPG files every portal and computer can open. Free, in your browser.',accept:'.heic,.heif',hint:'HEIC / HEIF photos from iPhone'},
{id:'extract-text-scanned-pdf',slug:'extract-text-from-scanned-pdf-online-free',keyword:'extract text from scanned pdf online free',cat:'text-tools',partial:true,isNew:true,title:'Extract Text From Scanned PDF Online Free',desc:'Extract text from a scanned PDF online free — copy the words out of a scanned document into plain text you can paste anywhere, without retyping the page. Upload a PDF and the tool first checks whether the file contains real text: digital PDFs do, and their text is extracted here in your browser in seconds. Truly scanned PDFs are just pictures of pages, so reading them needs OCR — optical character recognition — which runs on a server that is not built yet. It extracts real text today and says honestly when a file is scanned.',meta:'Extract text from scanned PDF online free. Copy the words out of a PDF into plain text you can paste anywhere — free, no signup.',accept:'.pdf',hint:'PDF files only'},
{id:'add-page-numbers',slug:'add-page-numbers-to-pdf-online-free',keyword:'add page numbers to pdf online free',cat:'pdf-edit',partial:false,isNew:true,title:'Add Page Numbers to PDF Online Free',desc:'Add page numbers to a PDF online free — number every page of a PDF for a report, CV, thesis or application pack, so readers and recruiters can follow it and refer to a page by number. It is the fastest way to paginate pdf online without installing software. Choose bottom right, bottom centre or top right, pick the starting number, and skip the cover page if you want the numbering to start on page 2. The numbers are stamped onto the pages in your browser and saved into a new PDF — the original file is never changed. No signup, no upload, no watermark.',meta:'Add page numbers to PDF online free. Number every page of a PDF for a report, CV or thesis — bottom, top or centre. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'protect-pdf',slug:'protect-pdf-with-password-online-free',keyword:'protect pdf with password online free',cat:'pdf-edit',partial:true,isNew:true,title:'Protect PDF With Password Online Free',desc:'Protect a PDF with password online free — add a password to a PDF before you email it, so only the person with the password can open it. That is the honest goal of this page; the honest status is that true PDF encryption cannot be done with the libraries available in this browser build, so this tool does not pretend to lock your file. This page explains the free, safe ways to encrypt a PDF on your own computer today.',meta:'Protect PDF with password online free. The honest guide to locking a PDF with a real password before you email it — free, no signup.',accept:'.pdf',hint:'PDF files only'},
{id:'handwritten-pdf-to-word',slug:'convert-handwritten-pdf-to-word-online',keyword:'convert handwritten pdf to word online',cat:'pdf-convert',partial:true,isNew:true,title:'Convert Handwritten PDF to Word Online',desc:'Convert handwritten PDF to Word online — turn handwritten notes, forms and scanned handwriting into an editable Word document you can fix, format and submit. Handwriting is the hardest conversion on this site: a computer must first recognise the handwriting (OCR built for handwriting, not print), then rebuild it as editable text. That recognition needs a server step that is not built yet, so this page is marked partial and will not invent text from your notes. Typed text in your PDF is extracted into a Word document here today; truly handwritten files get an honest no.',meta:'Convert handwritten PDF to Word online. Turn handwritten notes into an editable Word document — what works today and what needs OCR. Free.',accept:'.pdf',hint:'PDF files only'},
{id:'webp-to-jpg',slug:'webp-to-jpg-converter-online-free-no-signup',keyword:'webp to jpg converter online free no signup',cat:'image-convert',partial:false,isNew:true,title:'WebP to JPG Converter Online Free No Signup',desc:'Convert WebP to JPG online free, no signup — turn a .webp image into an ordinary .jpg that opens everywhere. WebP is the format many websites now serve because it is smaller, but job portals, older phones, email apps and some Windows programs still cannot open it. Upload the WebP, and this tool converts it to JPG in your browser at high quality — your image never leaves your device. One file becomes one JPG; use the quality setting if you want a smaller file for an upload form.',meta:'WebP to JPG converter online free no signup. Turn .webp images into ordinary .jpg files that open everywhere — free, in your browser.',accept:'.webp',hint:'WebP images only'},
/* — Tools #22–#31: added 29 Nov 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent daily run, 29 Nov 2026. — */
{id:'delete-pages',slug:'delete-pages-from-pdf-online-free-no-signup',keyword:'delete pages from pdf online free no signup',cat:'pdf-edit',partial:false,isNew:true,title:'Delete Pages from PDF Online Free No Signup',desc:'Delete pages from a PDF online free, no signup — click page thumbnails to mark the pages you want gone, type a range, or let the tool find blank pages for you, then download a new PDF without them. It is the natural partner to our Extract Pages tool: extract keeps the pages you pick, this removes the ones you do not. Everything runs in your browser, so the document is never uploaded.',meta:'Delete pages from PDF online free no signup. Click thumbnails or type a range to remove pages — blank-page detection included. Files stay on your device.',accept:'.pdf',hint:'PDF files only'},
{id:'sign-pdf',slug:'sign-pdf-online-free-no-signup',keyword:'sign pdf online free no signup',cat:'pdf-edit',partial:false,isNew:true,title:'Sign PDF Online Free No Signup',desc:'Sign a PDF online free, no signup — draw your signature, type it, or upload a photo of it, then click anywhere on the page to place it. Add initials and today’s date, place several signatures, and download the signed PDF. Everything happens in your browser: the document is never uploaded. This makes an electronic signature for everyday documents; for legally binding contracts that need an audit trail, use a certified e-signature platform instead.',meta:'Sign PDF online free no signup. Draw, type or upload a signature and place it anywhere on the page — in your browser, never uploaded.',accept:'.pdf',hint:'PDF files only'},
{id:'redact-pdf',slug:'redact-pdf-online-free-no-signup',keyword:'redact pdf online free no signup',cat:'pdf-edit',partial:false,isNew:true,title:'Redact PDF Online Free No Signup',desc:'Redact a PDF online free, no signup — drag black bars over names, addresses, account numbers or anything private, or search and mark every match at once. The redaction is burned in: each page is rebuilt as an image with the bars baked into it, so the hidden text is truly gone, not just covered — and because the pages become images, the text in the finished file is no longer selectable. Your file is never uploaded, which is the whole point of redacting on your own device.',meta:'Redact PDF online free no signup. Drag bars or search-and-mark names, emails and phone numbers — burned in, never uploaded, text truly removed.',accept:'.pdf',hint:'PDF files only — never uploaded'},
{id:'pdf-to-pptx',slug:'convert-pdf-to-powerpoint-online-free',keyword:'convert pdf to powerpoint online free',cat:'pdf-convert',partial:false,isNew:true,title:'Convert PDF to PowerPoint Online Free',desc:'Convert a PDF to PowerPoint online free — turn PDF pages into a .pptx presentation you can edit, present and share. Choose editable-text mode, which rebuilds each page as real PowerPoint text boxes you can retype and restyle, or image mode, which places a faithful picture of each page on its own slide. Pick 16:9 widescreen slides or slides that match your page ratio. No paywall and no signup — the free .pptx download is the whole file, made in your browser.',meta:'Convert PDF to PowerPoint online free. Editable text boxes or faithful page images, 16:9 or page-ratio slides, free .pptx download. No signup.',accept:'.pdf',hint:'PDF files only'},
{id:'compress-png-100kb',slug:'compress-png-to-100kb-online-free',keyword:'compress png to 100kb online free',cat:'image-compress',partial:false,isNew:true,title:'Compress PNG to 100KB Online Free',desc:'Compress a PNG to 100KB online free — shrink a PNG photo, screenshot or logo to under 100KB for upload forms and portals, while keeping its transparency. The tool rebuilds your PNG as a palette PNG-8 — the same trick professional image editors use — reducing the number of colours step by step until the file fits, and shows you a before/after preview with the real sizes. It runs in your browser; the image is never uploaded.',meta:'Compress PNG to 100KB online free. Palette PNG-8 compression that keeps transparency, with before/after preview. No signup, never uploaded.',accept:'.png',hint:'PNG images only'},
{id:'resize-instagram',slug:'resize-image-for-instagram-post-online-free',keyword:'resize image for instagram post online free',cat:'image-resize',partial:false,isNew:true,title:'Resize Image for Instagram Post Online Free',desc:'Resize an image for an Instagram post online free — one page with every Instagram size: square post 1080×1080, portrait 1080×1350, landscape 1080×566, story and reel cover 1080×1920, and profile picture 320×320. Crop to fill the frame, or fit the whole photo with a blurred background so nothing is cut off. Resize several photos at once and download them all — no Instagram account and no signup needed.',meta:'Resize image for Instagram post online free — square, portrait, story and profile sizes at 1080px. No account, no upload, in your browser.',accept:'.jpg,.jpeg,.png,.webp',multiple:true,hint:'JPG, PNG or WebP images — add several for batch resizing'},
{id:'remove-duplicate-lines',slug:'remove-duplicate-lines-online-free-no-signup',keyword:'remove duplicate lines online free no signup',cat:'text-tools',partial:false,isNew:true,noFile:true,cta:'Remove duplicates',title:'Remove Duplicate Lines Online Free No Signup',desc:'Remove duplicate lines online free, no signup — paste any list, email list, set of keywords or block of text and get it back with every repeated line removed. Choose case-insensitive matching, trim stray spaces, drop blank lines, keep the first or the last copy of each line, and optionally sort the result A–Z. A small report tells you exactly how many duplicates were found and removed. Your text never leaves your device.',meta:'Remove duplicate lines online free no signup. Case-insensitive dedupe, keep first or last, sort A–Z, duplicate count report, .txt download.',accept:'',hint:''},
{id:'character-counter',slug:'character-counter-online-free-no-signup',keyword:'character counter online free no signup',cat:'text-tools',partial:false,isNew:true,noFile:true,cta:'Download count report',title:'Character Counter Online Free No Signup',desc:'Character counter online free, no signup — type or paste text and watch live counts for characters with and without spaces, words, lines and sentences, plus limit bars for the places that cut you off: X (280), Instagram captions (2200) and bios (150), SMS (160), meta titles (~60), meta descriptions (~155) and LinkedIn posts (3000). Emoji count as one character each, the way your readers see them, thanks to grapheme counting. Nothing you type is uploaded or saved.',meta:'Character counter online free no signup. Live character, word, line and sentence counts with limit bars for X, Instagram, SMS, meta tags and LinkedIn.',accept:'',hint:''},
{id:'loan-emi',slug:'loan-emi-calculator-monthly-payment-online-free',keyword:'loan emi calculator monthly payment online free',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Calculate EMI',title:'Loan EMI Calculator Monthly Payment Online Free',desc:'Loan EMI calculator with monthly payment, online free — work out the monthly payment (EMI) on a personal, car or home loan from the amount, interest rate and term. Compare the reducing-balance method most banks use with flat-rate interest, see what an extra monthly payment saves you in months and interest, and include the processing fee in the true cost. Six currencies are supported. Estimate only: this is not financial advice or a loan offer — your lender’s figures are the ones that count.',meta:'Loan EMI calculator monthly payment online free. Reducing-balance vs flat-rate, extra-payment savings, processing fee, 6 currencies. Estimate only.',accept:'',hint:''},
{id:'percentage-decrease',slug:'percentage-decrease-calculator-online-free',keyword:'percentage decrease calculator online free',cat:'math',partial:false,isNew:true,noFile:true,cta:'Calculate decrease',title:'Percentage Decrease Calculator Online Free',desc:'Percentage decrease calculator online free — three jobs in one page: find the percentage decrease between two numbers, reduce a number by a percentage, or work out what a value was before a decrease (the reverse percentage). Every answer comes with step-by-step working you can check, plus a remaining-multiplier table for the common percentages. Built for price drops, discounts, falling grades, weight loss and shrinking budgets — no signup, and the maths happens on your device.',meta:'Percentage decrease calculator online free. Decrease between two numbers, reduce by a %, or find the value before a decrease — with step-by-step working.',accept:'',hint:''},
/* — Tools #32–#34: added 30 Nov 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent daily run, 30 Nov 2026 —
     Master Ranks 1–3 (paycheck, BMR, TDEE). — */
{id:'paycheck-calculator',slug:'paycheck-calculator',keyword:'paycheck calculator',cat:'income-tax',partial:false,isNew:true,noFile:true,cta:'Calculate paycheck',title:'Paycheck Calculator',desc:'Paycheck calculator — work out your take-home pay per paycheck after federal income tax, Social Security and Medicare (FICA), state income tax and pre-tax deductions such as a 401(k) and health insurance. All 50 states plus DC, with 2026 and 2027 federal rates, calculated instantly in your browser. A 401(k) reduces federal tax but not FICA, and the breakdown shows both, line by line. Estimate only, not tax advice.',meta:'Paycheck calculator — free take-home pay per paycheck after federal tax, FICA, state tax and 401(k). 50 states, 2026/27 rates.',accept:'',hint:''},
{id:'bmr-calculator',slug:'bmr-calculator',keyword:'bmr calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Calculate BMR',title:'BMR Calculator',desc:'BMR calculator — find your basal metabolic rate, the calories your body burns at complete rest, with the Mifflin-St Jeor, Harris-Benedict (revised 1984) and Katch-McArdle formulas shown side by side. Metric first (kg and cm) with lb and ft/in options, an optional body-fat percentage for Katch-McArdle, and a TDEE activity table under the result. Estimate for healthy adults, not medical advice.',meta:'Free BMR calculator — your basal metabolic rate with Mifflin-St Jeor, Harris-Benedict and Katch-McArdle side by side. kg/cm first.',accept:'',hint:''},
{id:'tdee-calculator',slug:'tdee-calculator',keyword:'tdee calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Calculate TDEE',title:'TDEE Calculator',desc:'TDEE calculator — your total daily energy expenditure, worked out from your BMR (Mifflin-St Jeor) and your activity level, with cut, maintain and bulk calorie targets and daily and weekly totals. Metric first (kg and cm) with lb and ft/in options. Your TDEE is the maintenance number your weight responds to: eat below it to lose, above it to gain. Estimate, not medical advice.',meta:'Free TDEE calculator — total daily energy expenditure from your BMR and activity level, with cut, maintain and bulk calorie targets.',accept:'',hint:''},
/* — Tools #35–#37: added 1 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — Ranks 4, 5, 6. — */
{id:'compress-image-20kb',slug:'compress-image-to-20kb',keyword:'compress image to 20kb',cat:'image-compress',partial:false,isNew:true,title:'Compress Image to 20KB',desc:'Shrink a JPG or PNG photo to under 20KB for online forms, exam portals and signature uploads — the strictest size limit — keeping it as sharp as possible at that size.',meta:'Compress image to 20KB free — shrink a photo to under 20KB for online forms and signatures, in your browser. No signup, no upload.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
{id:'compress-image-50kb',slug:'compress-image-to-50kb',keyword:'compress image to 50kb',cat:'image-compress',partial:false,isNew:true,title:'Compress Image to 50KB',desc:'Shrink a JPG or PNG photo to under 50KB for job portals, visa photos and exam forms, keeping it as sharp as possible at that size.',meta:'Compress image to 50KB free — shrink a photo to under 50KB for job portals, visa and exam forms, in your browser. No signup, no upload.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
{id:'compress-image-200kb',slug:'compress-image-to-200kb',keyword:'compress image to 200kb',cat:'image-compress',partial:false,isNew:true,title:'Compress Image to 200KB',desc:'Shrink a JPG or PNG photo to under 200KB for job portals, admission forms and email attachments, keeping it as sharp as possible at that size.',meta:'Compress image to 200KB free — shrink a photo to under 200KB for job portals, admission forms and email, in your browser. No signup.',accept:'.jpg,.jpeg,.png',hint:'JPG or PNG images'},
/* — Tools #38–#40: added 2 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — Ranks 7, 8, 9. — */
{id:'salary-take-home-uk',slug:'salary-calculator-take-home-pay-uk',keyword:'salary calculator take home pay uk',cat:'income-tax',partial:false,isNew:true,noFile:true,cta:'Calculate take-home pay',title:'Salary Calculator Take Home Pay UK',desc:'Work out your UK take-home pay after income tax, National Insurance, pension and student loan deductions — 2026/27 rates, with Scottish bands if you live in Scotland.',meta:'Work out your UK take-home pay after income tax, National Insurance, pension and student loan. Free 2026/27 salary calculator — no signup.',accept:'',hint:''},
{id:'simple-interest',slug:'simple-interest-calculator',keyword:'simple interest calculator',cat:'saving-investing',partial:false,isNew:true,noFile:true,cta:'Calculate interest',title:'Simple Interest Calculator',desc:'Solve I = P × r × t for interest, principal, rate or time — fill in any three values and get the fourth, plus the total amount, for years, months or days.',meta:'Calculate simple interest with I = P × r × t. Solve for interest, principal, rate or time — free simple interest calculator, no signup.',accept:'',hint:''},
{id:'credit-card-payoff',slug:'credit-card-payoff-calculator',keyword:'credit card payoff calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Calculate payoff',title:'Credit Card Payoff Calculator',desc:'See how long a credit card balance takes to clear, how much interest you will pay in total, and what paying only the minimum really costs — side by side.',meta:'See how long it takes to pay off your credit card and how much interest you will pay. Free payoff calculator with a minimum-payment trap comparison.',accept:'',hint:''},
/* — Tools #41–#43: added 3 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — next calculators after Ranks 7–9. — */
{id:'student-loan-payoff',slug:'student-loan-payoff-calculator',keyword:'student loan payoff calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Calculate payoff',title:'Student Loan Payoff Calculator',desc:'See when your student loan is paid off. Enter your balance, APR and monthly payment to get your payoff date, total interest and how much extra payments save — free, no signup.',meta:'See when your student loan is paid off. Enter balance, rate and payment for your payoff date, total interest and extra-payment savings — free, no signup.',accept:'',hint:''},
{id:'debt-payoff-snowball',slug:'debt-payoff-calculator-snowball-avalanche',keyword:'debt payoff calculator snowball avalanche',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Compare methods',title:'Debt Payoff Calculator Snowball Avalanche',desc:'Compare the snowball and avalanche methods side by side. List your debts to see the payoff order, your debt-free date and the interest each method costs — free, no signup.',meta:'Compare snowball vs avalanche side by side. List your debts to see the payoff order, your debt-free date and interest saved — free, no signup.',accept:'',hint:''},
{id:'car-loan',slug:'car-loan-calculator',keyword:'car loan calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Calculate car payment',title:'Car Loan Calculator',desc:'Work out your monthly car payment from the price, down payment, trade-in, tax, fees, APR and term — with a comparison table for 36 to 84 months. Free, no signup.',meta:'Work out your monthly car payment from price, down payment, trade-in, tax, fees, APR and term — with a term comparison table. Free, no signup.',accept:'',hint:''},
/* — Tools #44–#46: added 4 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: final grade (Rank 2 keep, one-day
     swap approved by Zain), mortgage affordability (Master Rank 13),
     retirement (Master Rank 14). — */
{id:'final-grade-calculator',slug:'final-grade-calculator-what-do-i-need-on-final-exam',keyword:'final grade calculator what do i need on final exam',cat:'student-education',partial:false,isNew:true,noFile:true,cta:'Calculate grade needed',title:'Final Grade Calculator What Do I Need on Final Exam',desc:'Final grade calculator: what do I need on final exam — work out the score you need on your final for an A, B, C or D, in percent or points, with a grade table, a “what will my grade be” mode and a reverse calculator for the final’s weight. Free, no signup.',meta:'Final grade calculator: what score do you need on your final exam for an A, B, C or D? Percent and points modes, grade table, instant answer.',accept:'',hint:''},
{id:'mortgage-affordability',slug:'mortgage-affordability-calculator',keyword:'mortgage affordability calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Calculate affordability',title:'Mortgage Affordability Calculator',desc:'Mortgage affordability calculator — how much house can you afford? Work it out with the 28/36 rule and the stricter 25%-of-take-home rule, with property tax, insurance, PMI and HOA included, a monthly breakdown and an income table. Free, no signup.',meta:'Mortgage affordability calculator: how much house can you afford? 28/36 rule and 25% rule, with tax, insurance, PMI and HOA included.',accept:'',hint:''},
{id:'retirement-calculator',slug:'retirement-calculator',keyword:'retirement calculator',cat:'saving-investing',partial:false,isNew:true,noFile:true,cta:'Calculate retirement',title:'Retirement Calculator',desc:'Retirement calculator — how much do you need to retire, and how much should you save each month? The 4% rule and inflation-adjusted projections in today’s dollars, with a FIRE mode for retiring early. Currency-neutral, free, no signup.',meta:'Retirement calculator: how much do you need to retire, and how much to save each month? 4% rule, inflation-adjusted, with FIRE mode.',accept:'',hint:''},
/* — Tools #47–#49: added 5 Dec 2026 by the modular process ONLY (one
     registry entry here + one module each below). No earlier entry or
     module was edited. Keywords: Keyword Agent 30 Nov 2026 ranked
     master list — Ranks 15, 16, 17. — */
{id:'401k-calculator',slug:'401k-calculator',keyword:'401k calculator',cat:'saving-investing',partial:false,isNew:true,noFile:true,cta:'Calculate my 401(k)',title:'401k Calculator',desc:'401k calculator — see how your 401(k) grows to retirement, with the 2026 IRS limits, your employer match, catch-up contributions for age 50+, and a Roth vs Traditional comparison. Free, no signup.',meta:'401k calculator: see how your 401(k) grows to retirement, with 2026 IRS limits, employer match, catch-up contributions and Roth vs Traditional comparison.',accept:'',hint:''},
{id:'income-tax-calculator',slug:'income-tax-calculator',keyword:'income tax calculator',cat:'income-tax',partial:false,isNew:true,noFile:true,cta:'Calculate my tax',title:'Income Tax Calculator',desc:'Income tax calculator — work out your 2026 US federal income tax bracket by bracket, with the standard deduction, your marginal and effective tax rates and your take-home pay. Free, no signup.',meta:'Income tax calculator: work out your 2026 US federal income tax bracket by bracket, with the standard deduction, marginal and effective rates.',accept:'',hint:''},
{id:'weeks-pregnant-calculator',slug:'how-many-weeks-pregnant-calculator',keyword:'how many weeks pregnant calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'How far along am I?',title:'How Many Weeks Pregnant Calculator',desc:'How many weeks pregnant calculator — find out how far along you are today, your due date and trimester, from your last period, your due date, conception date or ultrasound. Free, no signup.',meta:'How many weeks pregnant calculator: find out how far along you are today, your due date and trimester, from your last period, due date or conception date.',accept:'',hint:''},
/* Tools #50-#52 (6 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 30 Nov 2026 ranked master list -
   Ranks 18, 19, 20. - */
{id:'rent-vs-buy',slug:'rent-vs-buy-calculator',keyword:'rent vs buy calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Compare renting vs buying',title:'Rent vs Buy Calculator',desc:'Rent vs buy calculator — work out whether renting or buying costs less over the years you plan to stay, with the break-even year, the equity you build and the monthly cost of each side. Free, no signup.',meta:'Rent vs buy calculator: compare the true cost of renting vs buying over the years you plan to stay — break-even year, equity and monthly costs. Free.',accept:'',hint:''},
{id:'mortgage-refinance',slug:'mortgage-refinance-calculator',keyword:'mortgage refinance calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Compare my refinance',title:'Mortgage Refinance Calculator',desc:'Mortgage refinance calculator — compare your current loan with a new rate: monthly saving, break-even months, total interest if held to term, and the term-restart cost most calculators hide. Free, no signup.',meta:'Mortgage refinance calculator: compare your current loan with a new rate — monthly saving, break-even months and the term-restart cost. Free, no signup.',accept:'',hint:''},
{id:'pregnancy-due-date',slug:'pregnancy-due-date-calculator',keyword:'pregnancy due date calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Find my due date',title:'Pregnancy Due Date Calculator',desc:'Pregnancy due date calculator — work out your due date from your last period, conception date, IVF transfer or ultrasound, with your trimester, a week-by-week calendar and your check-up schedule. Free, no signup.',meta:'Pregnancy due date calculator: work out your due date from your last period, conception date, IVF transfer or ultrasound. Free, no signup.',accept:'',hint:''},
/* Tools #53-#55 (7 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 7 Dec 2026 ranked master list -
   Ranks 21, 22, 23. SEO specs: SEO Agent 7 Dec 2026. - */
{id:'ovulation-calculator',slug:'ovulation-calculator',keyword:'ovulation calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Find my fertile days',title:'Ovulation Calculator',desc:'Ovulation calculator — find your fertile window and most likely ovulation day from your last period and cycle length, with a 6-cycle calendar. Free, no signup, private.',meta:'Ovulation calculator: find your fertile window and most likely ovulation day from your last period and cycle length. Free, no signup, private.',accept:'',hint:''},
{id:'period-calculator',slug:'period-calculator',keyword:'period calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Predict my next period',title:'Period Calculator',desc:'Period calculator — predict your next period, fertile window and ovulation date from your last period and cycle length. Free, no signup, private.',meta:'Period calculator: predict your next period, fertile window and ovulation date from your last period and cycle length. Free, no signup.',accept:'',hint:''},
{id:'high-school-gpa-calculator',slug:'high-school-gpa-calculator',keyword:'high school gpa calculator',cat:'student-education',partial:false,isNew:true,noFile:true,cta:'Calculate my GPA',title:'High School GPA Calculator',desc:'High school GPA calculator — work out your weighted and unweighted GPA from your courses, grades and credits, with a cumulative mode and target-GPA planner. Free, no signup.',meta:'High school GPA calculator: work out your weighted and unweighted GPA from your courses, grades and credits. Free, no signup.',accept:'',hint:''},
{id:'split-pdf-by-size',slug:'split-pdf-by-size-for-email',keyword:'split pdf by size for email',cat:'pdf-edit',partial:false,isNew:true,title:'Split PDF by Size for Email',desc:'Split a PDF by size for email — break a big PDF into smaller parts, each under a size limit you pick: 25 MB for Gmail, 20 MB for Outlook, 10 MB, or your own custom size. Every part is a real PDF you can attach and send. Free, in your browser, no signup.',meta:'Split a PDF by size for email — free, no signup. Split it into smaller parts under your limit: 25 MB for Gmail, 20 MB for Outlook, or your own size.',accept:'.pdf',hint:'PDF files only'},
{id:'compress-pdf-50kb',slug:'compress-pdf-to-50kb-online-free',keyword:'compress pdf to 50kb online free',cat:'pdf-compress',partial:false,isNew:true,title:'Compress PDF to 50KB Online Free',desc:'Compress a PDF to 50KB online free — re-save your PDF in its most compact form in your browser and get the real before/after size. If a scanned or image-heavy PDF cannot reach 50 KB, the tool says so honestly instead of pretending. No signup, no upload.',meta:'Compress PDF to 50KB online free — re-save your PDF in its most compact form in your browser and get the real before/after size. No signup, no upload.',accept:'.pdf',hint:'PDF files only'},
{id:'remove-background',slug:'remove-background-from-photo',keyword:'remove background from photo',cat:'image-edit',partial:false,isNew:true,title:'Remove Background from Photo',desc:'Remove the background from a photo online free — click the background colour, or let the tool find it from the edges, and download a transparent PNG. Works best on photos with a plain or solid-colour background; busy backgrounds need AI cutout, which is not built yet. Your photo never leaves your device, no signup.',meta:'Remove background from a photo online free — click the background colour or let the tool find it from the edges. Transparent PNG, no signup, no upload.',accept:'.jpg,.jpeg,.png,.webp',hint:'JPG, PNG or WebP photos — one at a time'},
/* Tools #59–#61 (9 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 7 Dec 2026 ranked master list -
   Ranks 27, 28, 29. Work-hours opens the new Time & Date category. - */
{id:'image-to-text',slug:'image-to-text',keyword:'image to text',cat:'text-tools',partial:false,isNew:true,cta:'Extract text',title:'Image to Text',desc:'Image to text converter — extract the text from a photo or screenshot in your browser with free OCR. Upload a JPG, PNG or WebP image, pick the language, and copy the recognised text. No signup, nothing uploaded — the OCR runs on your device.',meta:'Image to text converter online free — extract text from a photo or screenshot with in-browser OCR. No signup, nothing uploaded.',accept:'.jpg,.jpeg,.png,.webp',hint:'JPG, PNG or WebP images'},
{id:'sleep-calculator',slug:'sleep-calculator',keyword:'sleep calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Calculate sleep times',title:'Sleep Calculator',desc:'Sleep calculator — find the best time to go to bed or wake up, based on 90-minute sleep cycles. Enter your wake-up time to get bedtimes, or your bedtime to get wake times, and see how much sleep each option gives you. Free, no signup, with age-based sleep recommendations and a clear note that this is a guide, not medical advice.',meta:'Sleep calculator — find the best bedtime or wake-up time using 90-minute sleep cycles. Free, no signup. Includes age-based sleep recommendations.',accept:'',hint:''},
{id:'work-hours-calculator',slug:'work-hours-calculator',keyword:'work hours calculator',cat:'time-date',partial:false,isNew:true,noFile:true,cta:'Calculate hours',title:'Work Hours Calculator',desc:'Work hours calculator — add up the hours you worked from start and end times, subtract unpaid breaks, and see the weekly total, overtime and gross pay. Free, no signup, everything calculated in your browser.',meta:'Work hours calculator — total hours from start and end times, minus breaks, with weekly overtime and gross pay. Free, no signup.',accept:'',hint:''},
/* Tools #62-#64 (10 Dec 2026, modular process: one registry entry +
   one module each below). No earlier entry or module was edited.
   Keywords: Keyword Agent 7 Dec 2026 ranked master list -
   Ranks 30, 31, 32. - */
{id:'running-pace-calculator',slug:'running-pace-calculator',keyword:'running pace calculator',cat:'health-fitness',partial:false,isNew:true,noFile:true,cta:'Calculate pace',title:'Running Pace Calculator',desc:'Running pace calculator — work out your pace per km and per mile and your speed from a distance and time, or your finish time from a target pace. Presets for 5K, 10K, half marathon and marathon, in km or miles. Free, no signup, calculated in your browser.',meta:'Running pace calculator — work out pace per km and per mile, speed, or your finish time for 5K, 10K, half marathon and marathon. Free, no signup.',accept:'',hint:''},
{id:'sales-tax-calculator',slug:'sales-tax-calculator',keyword:'sales tax calculator',cat:'income-tax',partial:false,isNew:true,noFile:true,cta:'Calculate tax',title:'Sales Tax Calculator',desc:'Sales tax calculator — add sales tax or VAT to a price, or work the tax back out of a price that already includes it. Presets for common US rates, 20% UK VAT and 19% German VAT, in $, £ or €. Free, no signup, calculated in your browser.',meta:'Sales tax calculator — add tax to a price or work tax back out of a total, with common US, UK VAT and German VAT rates. Free, no signup.',accept:'',hint:''},
{id:'roi-calculator',slug:'roi-calculator',keyword:'roi calculator',cat:'saving-investing',partial:false,isNew:true,noFile:true,cta:'Calculate ROI',title:'ROI Calculator',desc:'ROI calculator — work out net profit or loss and return on investment as a percentage, plus annualised ROI if you enter how long you held it. ROI explained in plain words. Free, no signup, calculated in your browser.',meta:'ROI calculator — work out net profit or loss, return on investment as a percentage, and annualised ROI over your holding period. Free, no signup.',accept:'',hint:''},
{id:'profit-margin-calculator',slug:'profit-margin-calculator',keyword:'profit margin calculator',cat:'loan-finance',partial:false,isNew:true,noFile:true,cta:'Calculate margin',title:'Profit Margin Calculator',desc:'Profit margin calculator — work out gross profit, profit margin % and markup % from revenue and cost, or the selling price you need from cost and a target margin. Free, no signup, calculated in your browser.',meta:'Profit margin calculator — work out gross profit, margin % and markup % from revenue and cost, or the price from cost and margin. Free, no signup.',accept:'',hint:''},
{id:'investment-calculator',slug:'investment-calculator',keyword:'investment calculator',cat:'saving-investing',partial:false,isNew:true,noFile:true,cta:'Calculate growth',title:'Investment Calculator',desc:'Investment calculator — see how your money grows with an initial investment, monthly contributions and an annual return, with future value, total invested and interest earned. Free, no signup, calculated in your browser.',meta:'Investment calculator — future value, total invested and interest earned from your initial amount, monthly contributions and return. Free, no signup.',accept:'',hint:''},
{id:'hourly-wage-to-salary-calculator',slug:'hourly-wage-to-salary-calculator',keyword:'hourly wage to salary calculator',cat:'income-tax',partial:false,isNew:true,noFile:true,cta:'Calculate salary',title:'Hourly Wage to Salary Calculator',desc:'Hourly wage to salary calculator — turn your hourly rate into annual, monthly, weekly and daily pay, with overtime at time-and-a-half. Free, no signup, calculated in your browser.',meta:'Hourly wage to salary calculator — turn your hourly rate into annual, monthly, weekly and daily pay, with overtime at time-and-a-half. Free, no signup.',accept:'',hint:''},
/* Tools #68-#72 (11 Dec 2026, modular process: one registry entry + one
   module each below). Hardware Tests and Medical Tests categories open
   with these five: Hardware Ranks 1-3 and Medical Ranks 1-2 from the
   11 Dec 2026 hardware+medical keyword report. */
{id:'keyboard-test-online',slug:'keyboard-test-online',keyword:'keyboard test online',cat:'hardware-tests',partial:false,isNew:true,noFile:true,cta:'Show my keyboard summary',title:'Keyboard Test Online',desc:'Keyboard test online — press every key on your real keyboard and watch it light up on the on-screen keyboard, with a tested-keys counter, held-key and stuck-key checks and a clear summary. Free, no signup, runs in your browser.',meta:'Keyboard test online — press every key and watch it light up, with a tested-keys counter, stuck-key check and summary. Free, no signup.',accept:'',hint:''},
{id:'cbc-report-normal-range-checker',slug:'cbc-report-normal-range-checker',keyword:'cbc report normal range checker',cat:'medical-tests',partial:false,isNew:true,noFile:true,cta:'Check my CBC values',title:'CBC Report Normal Range Checker',desc:'CBC report normal range checker — enter hemoglobin, WBC, RBC, platelets and the other values from your blood report and see each one explained against typical adult normal ranges. Free, private, calculated in your browser.',meta:'CBC report normal range checker — enter hemoglobin, WBC, RBC and platelets and see each value against typical adult normal ranges. Free and private.',accept:'',hint:''},
{id:'dead-pixel-test-online',slug:'dead-pixel-test-online',keyword:'dead pixel test online',cat:'hardware-tests',partial:false,isNew:true,noFile:true,cta:'Start fullscreen test',title:'Dead Pixel Test Online',desc:'Dead pixel test online — fill your screen with solid colors and patterns in fullscreen to spot dead, stuck and hot pixels on any monitor, laptop, phone, tablet or TV. Free, no signup, runs in your browser.',meta:'Dead pixel test online — fullscreen solid colors and patterns to spot dead, stuck and hot pixels on any screen. Free, no signup.',accept:'',hint:''},
{id:'blood-pressure-checker-by-age',slug:'blood-pressure-checker-by-age',keyword:'blood pressure checker by age',cat:'medical-tests',partial:false,isNew:true,noFile:true,cta:'Check my blood pressure',title:'Blood Pressure Checker by Age',desc:'Blood pressure checker by age — enter your systolic and diastolic readings and your age to see your blood pressure category on the American Heart Association scale, explained in plain words. Free, private, in your browser.',meta:'Blood pressure checker by age — enter systolic, diastolic and age to see your category on the American Heart Association scale. Free and private.',accept:'',hint:''},
{id:'mouse-test-online',slug:'mouse-test-online',keyword:'mouse test online',cat:'hardware-tests',partial:false,isNew:true,noFile:true,cta:'Show my mouse summary',title:'Mouse Test Online',desc:'Mouse test online — check every mouse button, the scroll wheel and double-click, and measure your clicks per second, with a clear summary of what works. Free, no signup, runs in your browser.',meta:'Mouse test online — check left, right and middle buttons, scroll wheel, double-click and clicks per second. Free, no signup.',accept:'',hint:''},
/* Tools #73-#77 (12 Dec 2026, modular process: one registry entry +
   one module each below). Hardware Ranks 4-7 and Medical Rank 3 from
   the 11 Dec 2026 hardware+medical keyword report. */
{id:"microphone-test-online",slug:"microphone-test-online",keyword:"microphone test online",cat:"hardware-tests",partial:false,isNew:true,noFile:true,cta:"Show my microphone summary",title:"Microphone Test Online",desc:"Microphone test online — tap Start, allow access and watch a live level meter move with your voice, with peak level and a clear working / no-sound verdict. Nothing is recorded or uploaded. Free, no signup.",meta:"Microphone test online — check your mic with a live level meter and peak reading. Free, no signup, nothing recorded or uploaded.",accept:'',hint:''},
{id:"webcam-test-online",slug:"webcam-test-online",keyword:"webcam test online",cat:"hardware-tests",partial:false,isNew:true,noFile:true,cta:"Show my webcam summary",title:"Webcam Test Online",desc:"Webcam test online — tap Start, allow access and see a live mirrored preview with resolution, frame rate and a camera switcher. Nothing is recorded or uploaded. Free, no signup.",meta:"Webcam test online — see a live mirrored preview with resolution and frame rate. Free, no signup, nothing recorded or uploaded.",accept:'',hint:''},
{id:"fasting-blood-sugar-normal-range-checker",slug:"fasting-blood-sugar-normal-range-checker",keyword:"fasting blood sugar normal range checker",cat:"medical-tests",partial:false,isNew:true,noFile:true,cta:"Check my fasting sugar",title:"Fasting Blood Sugar Normal Range Checker",desc:"Fasting blood sugar normal range checker — enter your fasting glucose in mg/dL or mmol/L and see it explained against ADA ranges on a visual scale. Information only, never a diagnosis. Free and private.",meta:"Fasting blood sugar normal range checker — enter mg/dL or mmol/L and see your result against ADA ranges. Free, no signup, private — not a diagnosis.",accept:'',hint:''},
{id:"touch-screen-test-online",slug:"touch-screen-test-online",keyword:"touch screen test online",cat:"hardware-tests",partial:false,isNew:true,noFile:true,cta:"Show my touch summary",title:"Touch Screen Test Online",desc:"Touch screen test online — drag a finger over the grid, light up every cell, see multi-touch count and coverage %, and spot dead zones. Free, no signup, works on phone, tablet and laptop.",meta:"Touch screen test online — drag over the grid to find dead zones and check multi-touch. Free, no signup, on phone, tablet and laptop.",accept:'',hint:''},
{id:"speaker-test-online-left-right",slug:"speaker-test-online-left-right",keyword:"speaker test online left right",cat:"hardware-tests",partial:false,isNew:true,noFile:true,cta:"Show my speaker summary",title:"Speaker Test Online Left Right",desc:"Speaker test online left right — play a gentle tone on the left, right, both or alternating sides to check your speakers or headphones are wired correctly. Free, no signup, no audio files.",meta:"Speaker test online left right — play a gentle tone left, right, both or alternating. Free, no signup, no audio files needed.",accept:'',hint:''},

/* Tools #78-#80 (12 Dec 2026, modular process: one registry entry +
   one module each below). Master Ranks 36-38 from Keyword Agent's
   7 Dec 2026 weekly report. */
{"id": "split-bill-calculator", "slug": "split-bill-calculator", "keyword": "split bill calculator", "cat": "loan-finance", "partial": false, "isNew": true, "noFile": true, "cta": "Split the bill", "title": "Split Bill Calculator", "desc": "Split bill calculator — divide a restaurant bill, tip and tax equally between friends, family or colleagues. Pick a tip with one tap, add tax if your bill needs it, and see exactly what each person pays. Free, no signup, calculated in your browser.", "meta": "Split bill calculator — split a bill, tip and tax equally between any number of people. Free, no signup, calculated in your browser.", "accept": "", "hint": ""},
{"id": "merge-pdf-for-visa-application", "slug": "merge-pdf-for-visa-application", "keyword": "merge pdf for visa application", "cat": "pdf-edit", "partial": false, "isNew": true, "multiple": true, "cta": "Merge my documents", "title": "Merge PDF for Visa Application", "desc": "Merge PDF for visa application — combine your passport copy, bank statements, employment letter and other documents into one PDF, in the exact order you set. PDFs and JPG/PNG photos, free, no signup, and nothing is uploaded: your documents stay on your device.", "meta": "Merge PDF for visa application — combine passport, bank statements and letters into one PDF in your chosen order. Free, no signup, no upload.", "accept": ".pdf,.jpg,.jpeg,.png", "hint": "PDFs or JPG/PNG document photos — add 2 or more"},
{"id": "split-pdf-every-page-online-free", "slug": "split-pdf-every-page-online-free", "keyword": "split pdf every page online free", "cat": "pdf-edit", "partial": false, "isNew": true, "cta": "Split every page", "title": "Split PDF Every Page Online Free", "desc": "Split PDF every page online free — turn each page of a PDF into its own separate PDF file: page-1.pdf, page-2.pdf, page-3.pdf and so on. See the page count first, download each page on its own, no signup and nothing is uploaded.", "meta": "Split PDF every page online free — turn each page into its own PDF file, page-1.pdf, page-2.pdf and so on. No signup, files stay on your device.", "accept": ".pdf", "hint": "PDF files only"},
/* Tools #81-#85 (13 Dec 2026, hardware+medical Batch 3, modular
   process: one registry entry + one module each below). */
{"id": "headphone-test-online", "slug": "headphone-test-online", "keyword": "headphone test online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Show my headphone summary", "title": "Headphone Test Online", "desc": "Headphone test online — check left and right channels, bass and treble with gentle tones made in your browser. Spot swapped sides, a silent earcup or crackling. Free, no signup, no audio files.", "meta": "Headphone test online — check left/right channels, bass and treble with gentle browser tones. Free, no signup, no audio files needed.", "accept": "", "hint": ""},
{"id": "hba1c-calculator-average-blood-sugar", "slug": "hba1c-calculator-average-blood-sugar", "keyword": "hba1c calculator average blood sugar", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate my average blood sugar", "title": "HbA1c Calculator Average Blood Sugar", "desc": "HbA1c calculator average blood sugar — convert HbA1c (%) or mmol/mol to estimated average glucose in mg/dL and mmol/L, or work back from average glucose to HbA1c. ADA formula, private, in your browser.", "meta": "HbA1c calculator average blood sugar — convert HbA1c % or mmol/mol to estimated average glucose (mg/dL and mmol/L), and back. Free and private.", "accept": "", "hint": ""},
{"id": "gamepad-test-online", "slug": "gamepad-test-online", "keyword": "gamepad test online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Show my gamepad summary", "title": "Gamepad Test Online", "desc": "Gamepad test online — connect a controller and press every button, move both sticks and pull the triggers to see them respond live, with vibration test and a clear summary. Free, no signup, in your browser.", "meta": "Gamepad test online — press buttons, move sticks and triggers and see your controller respond live, with vibration test. Free, no signup.", "accept": "", "hint": ""},
{"id": "blood-pressure-category-calculator", "slug": "blood-pressure-category-calculator", "keyword": "blood pressure category calculator", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate my blood pressure category", "title": "Blood Pressure Category Calculator", "desc": "Blood pressure category calculator — enter systolic and diastolic to see your category on the American Heart Association scale, with pulse pressure and mean arterial pressure. Free, private, in your browser.", "meta": "Blood pressure category calculator — enter systolic and diastolic and see your AHA category, pulse pressure and MAP. Free, private, no signup.", "accept": "", "hint": ""},
{"id": "clicks-per-second-test", "slug": "clicks-per-second-test", "keyword": "clicks per second test", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Show my CPS summary", "title": "Clicks Per Second Test", "desc": "Clicks per second test — pick 1, 5, 10 or 30 seconds, click or tap the big pad as fast as you can, and get your CPS score with best score and attempt history. Free, no signup, works with mouse and touch.", "meta": "Clicks per second test — choose 1, 5, 10 or 30 seconds and click the pad as fast as you can to measure your CPS. Free, mouse and touch.", "accept": "", "hint": ""},
/* Tools #86-#90 (14 Dec 2026, hardware+medical Batch 4, modular
   process: one registry entry + one module each below). */
{"id": "hemoglobin-normal-range-checker", "slug": "hemoglobin-normal-range-checker", "keyword": "hemoglobin normal range checker", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my hemoglobin", "title": "Hemoglobin Normal Range Checker", "desc": "Hemoglobin normal range checker — enter your hemoglobin (Hb) in g/dL, g/L or mmol/L and see whether it is low, normal or high for an adult female or male, with a clear explanation and a printable report. Free, private, in your browser.", "meta": "Hemoglobin normal range checker — check Hb in g/dL, g/L or mmol/L against typical adult ranges for females and males. Free, private, no signup.", "accept": "", "hint": ""},
{"id": "lipid-profile-normal-range-checker", "slug": "lipid-profile-normal-range-checker", "keyword": "lipid profile normal range checker", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my lipid profile", "title": "Lipid Profile Normal Range Checker", "desc": "Lipid profile normal range checker — enter total cholesterol, LDL, HDL and triglycerides in mg/dL or mmol/L and see each value against healthy adult levels, plus your calculated non-HDL cholesterol. Free, private, in your browser.", "meta": "Lipid profile normal range checker — check total cholesterol, LDL, HDL and triglycerides in mg/dL or mmol/L against healthy adult levels. Free and private.", "accept": "", "hint": ""},
{"id": "egfr-calculator-creatinine", "slug": "egfr-calculator-creatinine", "keyword": "egfr calculator creatinine", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate my eGFR", "title": "eGFR Calculator Creatinine", "desc": "eGFR calculator creatinine — enter serum creatinine in mg/dL or µmol/L with age and sex to estimate kidney filtration (eGFR) with the race-free CKD-EPI 2021 equation and see the KDIGO G1–G5 category. Free, private, in your browser.", "meta": "eGFR calculator creatinine — estimate kidney function with the CKD-EPI 2021 equation from creatinine, age and sex, with G1–G5 category. Free and private.", "accept": "", "hint": ""},
{"id": "thyroid-tsh-normal-range-checker", "slug": "thyroid-tsh-normal-range-checker", "keyword": "thyroid tsh normal range checker", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my TSH", "title": "Thyroid TSH Normal Range Checker", "desc": "Thyroid TSH normal range checker — enter TSH in mIU/L and, if you have it, free T4 in ng/dL or pmol/L, and see each value against typical adult ranges with a plain explanation of the pattern. Free, private, in your browser.", "meta": "Thyroid TSH normal range checker — check TSH (mIU/L) and free T4 (ng/dL or pmol/L) against typical adult ranges. Free, private, no signup.", "accept": "", "hint": ""},
{"id": "liver-function-test-normal-range-checker", "slug": "liver-function-test-normal-range-checker", "keyword": "liver function test normal range checker", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my liver values", "title": "Liver Function Test Normal Range Checker", "desc": "Liver function test normal range checker — enter ALT, AST, ALP, GGT, bilirubin and albumin in U/L, mg/dL or µmol/L and g/dL or g/L, and see each value against typical adult ranges with plain explanations. Free, private, in your browser.", "meta": "Liver function test normal range checker — check ALT, AST, ALP, GGT, bilirubin and albumin against typical adult ranges. Free, private, no signup.", "accept": "", "hint": ""},
/* Tools #91-#95 (14 Dec 2026, Ranks 39-43, modular process:
   one registry entry + one module each below). */
{"id": "compress-pdf-1mb", "slug": "compress-pdf-to-1mb-online-free", "keyword": "compress pdf to 1mb online free", "cat": "pdf-compress", "partial": false, "isNew": true, "cta": "Compress to 1MB", "title": "Compress PDF to 1MB Online Free", "desc": "Compress PDF to 1MB online free — shrink a large PDF under the 1MB limit that email services, job portals and application forms so often set. The tool re-saves your PDF in its most compact form in your browser and reports the real before/after size honestly: if the file still cannot reach 1MB, it says so and tells you the next step. No signup, and your file never leaves your device.", "meta": "Compress a PDF to 1MB online free: shrink a large PDF under 1MB for email and uploads. Free, no signup, files stay on your device.", "accept": ".pdf", "hint": "PDF files only"},
{"id": "resize-linkedin", "slug": "resize-image-for-linkedin", "keyword": "resize image for linkedin", "cat": "image-resize", "partial": false, "isNew": true, "multiple": true, "cta": "Resize for LinkedIn", "title": "Resize Image for LinkedIn", "desc": "Resize image for LinkedIn — make a profile photo (400×400), banner (1584×396), post image (1200×627) or company logo (300×300) at exactly the size LinkedIn expects, so nothing is cropped awkwardly or stretched. Tick the sizes you need, choose crop-to-fill or fit-the-whole-photo, and download JPG or PNG. Free, no signup, and your photo never leaves your device. Sizes checked Dec 2026.", "meta": "Resize image for LinkedIn: make a profile photo, banner or post image at the right size. Free, no signup, runs on your device.", "accept": ".jpg,.jpeg,.png,.webp", "hint": "JPG, PNG or WebP images — add several for batch resizing"},
{"id": "heart-rate-zone-calculator", "slug": "heart-rate-zone-calculator", "keyword": "heart rate zone calculator", "cat": "health-fitness", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate my zones", "title": "Heart Rate Zone Calculator", "desc": "Heart rate zone calculator — find your five training zones from your age and, if you know it, your resting heart rate. Choose the simple 220-minus-age method or the Karvonen heart-rate-reserve method, and see each zone's bpm range and what it is for, with Zone 2 highlighted. Estimate only, not medical advice. Free, no signup, nothing is stored.", "meta": "Heart rate zone calculator: find your five training zones from your age and resting heart rate, and train at the right effort. Free, no signup.", "accept": "", "hint": ""},
{"id": "ev-charging-cost-calculator", "slug": "ev-charging-cost-calculator", "keyword": "ev charging cost calculator", "cat": "loan-finance", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate charging cost", "title": "EV Charging Cost Calculator", "desc": "EV charging cost calculator — what it costs to charge an electric car at home versus public fast charging versus petrol. Enter battery size, charge from and to percentages, and your price per kWh to see cost per charge, cost per mile or km, estimated monthly cost, charging time and the petrol equivalent for the same distance. Free, no signup, in USD, GBP, EUR, CAD or AUD.", "meta": "EV charging cost calculator: cost to charge an electric car at home vs public fast charging vs petrol, per charge, per mile and per month. Free, no signup.", "accept": "", "hint": ""},
{"id": "jpg-to-webp", "slug": "jpg-to-webp-converter", "keyword": "jpg to webp converter", "cat": "image-convert", "partial": false, "isNew": true, "multiple": true, "cta": "Convert to WebP", "title": "JPG to WebP Converter", "desc": "JPG to WebP converter — convert JPG images to WebP online free, usually 25–35% smaller at the same visual quality, so your website loads faster. Add several JPGs at once, choose a quality (80 is a good balance), and see the before/after size and percentage saved for every file before downloading. No signup, and your images never leave your device.", "meta": "JPG to WebP converter: convert JPG images to WebP online free, smaller files for faster websites. Free, no signup, files stay on your device.", "accept": ".jpg,.jpeg", "hint": "JPG/JPEG images only — add several at once"},
/* Tools #96-#100 (15 Dec 2026, hardware+medical extra run, screen-size
   group from the living queue, modular process: one registry entry +
   one module each below, shared screen engine above). */
{"id": "responsive-design-tester-online", "slug": "responsive-design-tester-online", "keyword": "responsive design tester online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Preview responsive design", "title": "Responsive Design Tester Online", "desc": "Responsive design tester online — preview a website or pasted HTML at exact phone, tablet, laptop and desktop CSS widths, compare two sizes, rotate, use a custom size, or open a sized popup. Free, no signup. Honest limit: some sites block framing and stay blank; this tests viewport size, not a real phone engine.", "meta": "Responsive design tester online: preview a website at phone, tablet and desktop widths, compare sizes and rotate. Free, no signup.", "accept": "", "hint": ""},
{"id": "screen-size-tester-online", "slug": "screen-size-tester-online", "keyword": "screen size tester online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Test this screen size", "title": "Screen Size Tester Online", "desc": "Screen size tester online — see how a website looks at common phone, tablet, laptop, desktop and TV screen sizes, enter any custom size, rotate it, or open the site in a popup window requested at that exact size. Free, no signup, with your own screen size shown for comparison.", "meta": "Screen size tester online: preview a website at phone, tablet, laptop, desktop and TV sizes, or open a sized popup. Free, no signup.", "accept": "", "hint": ""},
{"id": "website-screen-resolution-tester", "slug": "website-screen-resolution-tester", "keyword": "website screen resolution tester", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Test this resolution", "title": "Website Screen Resolution Tester", "desc": "Website screen resolution tester — preview your website at 720p, 1080p, 1440p, 4K, ultrawide and TV resolutions, or any custom resolution, and see the aspect ratio, megapixels and layout class. Free, no signup. Sites that block framing can be opened in a sized popup instead.", "meta": "Website screen resolution tester: preview a website at 720p, 1080p, 1440p, 4K and ultrawide resolutions. Free, no signup.", "accept": "", "hint": ""},
{"id": "viewport-size-checker-online", "slug": "viewport-size-checker-online", "keyword": "viewport size checker online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my viewport", "title": "Viewport Size Checker Online", "desc": "Viewport size checker online — instantly see your layout viewport, visual viewport, screen resolution, available screen area, device pixel ratio, orientation, breakpoint class, touch points and pointer type. Resize or rotate and it updates live. Copy a ready-made bug-report summary. Free, private, in your browser.", "meta": "Viewport size checker online: see layout and visual viewport, screen size, DPR, orientation and breakpoint. Free and private.", "accept": "", "hint": ""},
{"id": "tv-screen-size-calculator", "slug": "tv-screen-size-calculator", "keyword": "tv screen size calculator", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate TV size", "title": "TV Screen Size Calculator", "desc": "TV screen size calculator — convert diagonal, width or height for 16:9, 21:9, 4:3 and 32:9 screens, see width and height in inches and centimetres, screen area, PPI and pixel pitch for 720p to 8K, recommended viewing distances, and the TV size that fits your seating distance. Free, no signup.", "meta": "TV screen size calculator: diagonal, width, height, PPI and viewing distance for 16:9 and ultrawide TVs. Free, no signup.", "accept": "", "hint": ""},
/* Tools #101-#105 (15 Dec 2026, Ranks 44-48). */
{"id": "act-score-calculator", "slug": "act-score-calculator", "keyword": "act score calculator", "cat": "student-education", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate my ACT score", "title": "ACT Score Calculator", "desc": "ACT score calculator for the Enhanced ACT: enter your English, Math and Reading section scores (1–36) to get your composite score, with optional Science for your STEM score, College Readiness Benchmark checks and how many more section points you need for a target composite. Legacy four-section mode included for tests before September 2025. Free, no signup.", "meta": "ACT score calculator: estimate your composite ACT score from English, maths, reading and science section scores. Free, no signup.", "accept": "", "hint": ""},
{"id": "quadratic-equation-solver", "slug": "quadratic-equation-solver", "keyword": "quadratic equation solver", "cat": "math", "partial": false, "isNew": true, "noFile": true, "cta": "Solve the equation", "title": "Quadratic Equation Solver", "desc": "Quadratic equation solver with full step-by-step working: enter a, b and c for ax² + bx + c = 0 to get the discriminant, both roots (real or complex), the vertex, axis of symmetry, sum and product of roots, and a graph of the parabola. Free, no signup, made for students checking homework.", "meta": "Quadratic equation solver: solve ax²+bx+c=0 step by step with roots, discriminant and graph. Free, no signup, for students.", "accept": "", "hint": ""},
{"id": "heic-to-png-converter", "slug": "heic-to-png-converter", "keyword": "heic to png converter", "cat": "image-convert", "partial": true, "isNew": true, "multiple": true, "cta": "Convert to PNG", "title": "HEIC to PNG Converter", "desc": "HEIC to PNG converter: turn iPhone HEIC photos into lossless PNG files in your browser, several at once, with no signup and nothing uploaded. Honest limit: your browser must be able to decode HEIC (Safari can; most desktop Chrome/Edge cannot) — if it cannot, this tool says so plainly instead of giving you a broken file, and shows workarounds that work today.", "meta": "HEIC to PNG converter: convert iPhone HEIC photos to PNG online free, batch supported. No signup, files stay on your device.", "accept": ".heic,.heif,image/heic,image/heif", "hint": "HEIC or HEIF photo"},
{"id": "solar-panel-savings-calculator", "slug": "solar-panel-savings-calculator", "keyword": "solar panel savings calculator", "cat": "saving-investing", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate solar savings", "title": "Solar Panel Savings Calculator", "desc": "Solar panel savings calculator: estimate payback time, first-year savings and 25-year benefit for rooftop solar from system size, cost, generation, how much you use yourself, import and export prices, incentives, price rises and panel degradation. An honest estimate with every assumption shown — not a sales quote. Free, no signup.", "meta": "Solar panel savings calculator: estimate payback, yearly savings and 25-year benefit for rooftop solar. Free, estimate not a quote.", "accept": "", "hint": ""},
{"id": "pythagorean-theorem-calculator", "slug": "pythagorean-theorem-calculator", "keyword": "pythagorean theorem calculator", "cat": "math", "partial": false, "isNew": true, "noFile": true, "cta": "Calculate", "title": "Pythagorean Theorem Calculator", "desc": "Pythagorean theorem calculator with step-by-step working: find the hypotenuse from two legs, find a missing leg, check whether three sides make a right triangle, calculate a 3D box diagonal, or find the distance between two points — with exact radical answers where they exist, decimals, angles and a diagram. Free, no signup.", "meta": "Pythagorean theorem calculator: find the missing side, check right triangles and 3D diagonals step by step. Free, no signup.", "accept": "", "hint": ""},
/* Tools #106-#110 (16 Dec 2026, hardware+medical Batch 5). */
{"id": "monitor-test-online", "slug": "monitor-test-online", "keyword": "monitor test online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Start monitor test", "title": "Monitor Test Online", "desc": "Monitor test online — check any monitor, laptop, phone or TV screen with fullscreen uniformity, black-level, white-saturation, colour-gradient, gamma, sharpness, viewing-angle and motion-ghosting patterns. Free, no signup, in your browser.", "meta": "Monitor test online: fullscreen uniformity, black level, gradient, gamma, sharpness and ghosting patterns. Free, no signup.", "accept": "", "hint": ""},
{"id": "wbc-count-normal-range-calculator", "slug": "wbc-count-normal-range-calculator", "keyword": "wbc count normal range calculator", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my WBC count", "title": "WBC Count Normal Range Calculator", "desc": "WBC count normal range calculator — enter your total white blood cell count and optional differential percentages (neutrophils, lymphocytes, monocytes, eosinophils, basophils) and see each against typical adult ranges, with units converted and a complete report brief. Information only, not a diagnosis.", "meta": "WBC count normal range calculator: total WBC plus differential percentages checked against typical adult ranges. Free and private.", "accept": "", "hint": ""},
{"id": "screen-test-online", "slug": "screen-test-online", "keyword": "screen test online", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Start screen test", "title": "Screen Test Online", "desc": "Screen test online — fill any phone, laptop, monitor, tablet or TV screen with solid black, white, red, green, blue and grey, brightness steps and a corner grid in fullscreen to spot dead pixels, backlight bleed and uneven patches. Free, no signup.", "meta": "Screen test online: fullscreen solid colours, brightness steps and corner grid for any phone, laptop or TV. Free, no signup.", "accept": "", "hint": ""},
{"id": "platelet-count-normal-range-checker", "slug": "platelet-count-normal-range-checker", "keyword": "platelet count normal range checker", "cat": "medical-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Check my platelet count", "title": "Platelet Count Normal Range Checker", "desc": "Platelet count normal range checker — enter your platelet count in ×10⁹/L, cells/µL or lakh/µL and see whether it is Low, Normal or High against the typical adult range, with the converted value and a complete report brief. Information only, not a diagnosis.", "meta": "Platelet count normal range checker: Low, Normal or High against the typical adult range, units converted. Free and private.", "accept": "", "hint": ""},
{"id": "keyboard-tester-online-free", "slug": "keyboard-tester-online-free", "keyword": "keyboard tester online free", "cat": "hardware-tests", "partial": false, "isNew": true, "noFile": true, "cta": "Show my keyboard summary", "title": "Keyboard Tester Online Free", "desc": "Keyboard tester online free — press keys on a real keyboard and see each key name, code and location, press counts, simultaneous keys, double-press chatter warnings and stuck-key alerts, plus a mobile typing box. No signup, nothing is sent anywhere.", "meta": "Keyboard tester online free: key name, code, press counts, simultaneous keys, chatter and stuck-key checks. No signup, private.", "accept": "", "hint": ""},
/* Tools #111-#112 (16 Dec 2026, scheduled run). */
{"id": "reorder-pdf-pages-online-free", "slug": "reorder-pdf-pages-online-free", "keyword": "reorder pdf pages online free", "cat": "pdf-edit", "partial": false, "isNew": true, "cta": "Save PDF in new order", "title": "Reorder PDF Pages Online Free", "desc": "Reorder PDF pages online free — load page thumbnails, drag pages into the right order or use the move buttons, reverse or reset the order, then save a new PDF. No signup, your file stays on your device.", "meta": "Reorder PDF pages online free: drag pages into the right order and save a new PDF. No signup, files stay on your device.", "accept": ".pdf", "hint": "PDF files only"},
{"id": "add-watermark-to-pdf-online-free", "slug": "add-watermark-to-pdf-online-free", "keyword": "add watermark to pdf online free", "cat": "pdf-edit", "partial": false, "isNew": true, "cta": "Add watermark and save PDF", "title": "Add Watermark To PDF Online Free", "desc": "Add a watermark to a PDF online free — text such as DRAFT or CONFIDENTIAL, or your logo image, with style, size, opacity, colour and page range. No signup, files stay on your device.", "meta": "Add a watermark to a PDF online free: text or logo, opacity, position and page range. No signup, files stay on device, free for everyone.", "accept": ".pdf", "hint": "PDF files only"}
];
function registryBySlug(slug){for(var i=0;i<TOOL_REGISTRY.length;i++)if(TOOL_REGISTRY[i].slug===slug)return TOOL_REGISTRY[i];return null}
function registryById(id){for(var i=0;i<TOOL_REGISTRY.length;i++)if(TOOL_REGISTRY[i].id===id)return TOOL_REGISTRY[i];return null}

/* FAQs every tool shares, assembled by the engine. A module may add
   its own extra FAQs in its `faqs` field — those stay inside the module. */
function baseFaqs(t){
  var base=[T('faqFree'),T('faqUpload'),T('faqMobile')];
  if(t.id==='unlock-pdf')base.unshift(['Should I unlock someone else’s PDF?','No. Use this tool only on your own files — for example a statement or certificate issued to you that has copy/print restrictions. Never use it on a file that belongs to someone else.']);
  if(t.partial)base.unshift(T('faqPartial'));
  return base;
}