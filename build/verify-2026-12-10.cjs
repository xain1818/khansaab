// Independent verification harness — Website Building Agent, 10 Dec 2026.
// Loads the toolforgehub artifact source in jsdom and re-checks Edit 1
// (shared fixes: upload button, copy toast, native share, reset rename +
// full clear) + site-wide invariants. Extended after each later edit.
// Live file-picker / native share sheet cannot open in jsdom — the code
// paths are exercised with stubbed fileInput.click / navigator.share /
// navigator.clipboard instead. jsdom scrollTo() artifact filtered.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/standalone-site/node_modules/jsdom');

const SRC = '/home/hatch/workspace/ts-spaces/toolforgehub/index.html';
const html = fs.readFileSync(SRC, 'utf8');
const errors = [];
const scrollToNotes = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const m = (e.detail && e.detail.stack || e.message || e);
  if (String(m).includes('scrollTo')) scrollToNotes.push('jsdomError: ' + m);
  else errors.push('jsdomError: ' + m);
});
vc.on('error', m => errors.push('console.error: ' + m));

const dom = new JSDOM(html, {
  url: 'http://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const { window } = dom;
const { document } = window;
window.addEventListener('error', e => errors.push('window error: ' + e.message));
// jsdom lacks URL.createObjectURL — stub it (real browsers have it).
window.URL.createObjectURL = function () { return 'blob:fake-url'; };
window.URL.revokeObjectURL = function () {};

const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(ok, label, extra) {
  if (ok) { pass++; console.log('  PASS  ' + label); }
  else { fail++; console.log('  FAIL  ' + label + (extra ? ' — ' + extra : '')); }
}
const $ = id => document.getElementById(id);
const text = el => (el ? el.textContent : '');

(async () => {
  await sleep(300);
  console.log('== Site invariants ==');
  check(document.querySelectorAll('#view-home .card').length === 64, 'homepage has 64 cards', 'got ' + document.querySelectorAll('#view-home .card').length);
  check(document.querySelector('#view-home h1') && document.querySelector('#view-home h1').textContent.includes('Every free online tool you need'), 'homepage H1 unchanged');
  check(window.TOOL_REGISTRY.length === 64, 'registry 64');
  check(Object.keys(window.TOOL_MODULES).length === 64, 'modules 64');
  check(window.TOOL_REGISTRY.every(t => window.TOOL_MODULES[t.id]), 'registry 1:1 modules');
  const slugs = window.TOOL_REGISTRY.map(t => t.slug);
  check(new Set(slugs).size === 64, 'no duplicate slugs');
  check((html.match(/<script[^>]+src=/g) || []).length === 0, '0 external script tags');

  console.log('== Upload button ==');
  const up = $('uploadBtn');
  check(!!up, 'upload button exists');
  check(text(up).trim() === 'Upload file', 'upload button label "Upload file"', 'got ' + JSON.stringify(text(up)));
  check(text($('dropTitle')).includes('Upload your file'), 'drop headline "Upload your file"', 'got ' + JSON.stringify(text($('dropTitle'))));
  check(text($('dropHint')).includes('drag & drop'), 'drop hint mentions drag & drop', 'got ' + JSON.stringify(text($('dropHint'))));
  // Click counting on the hidden file input
  const fi = $('fileInput');
  let clicks = 0;
  fi.click = function () { clicks++; };
  up.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  check(clicks === 1, 'upload button click opens picker exactly once', 'got ' + clicks);
  $('drop').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  check(clicks === 2, 'drop-zone click still opens picker', 'got ' + clicks);

  console.log('== Copy toast ==');
  check(!!$('tfhToast'), 'toast element #tfhToast exists');
  check(typeof window.tfhToast === 'function', 'tfhToast helper exists');
  // Stub clipboard (async success path)
  const clipCalls = [];
  try {
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: function (t) { clipCalls.push(t); return Promise.resolve(); } }, configurable: true });
  } catch (e) { errors.push('clipboard stub failed: ' + e.message); }
  const btn = document.createElement('button');
  btn.textContent = 'Copy result';
  document.body.appendChild(btn);
  window.tfhCopyText('hello-copy', btn);
  await sleep(50);
  check(clipCalls.length === 1 && clipCalls[0] === 'hello-copy', 'copy writes clipboard text', 'calls ' + JSON.stringify(clipCalls));
  check($('tfhToast').classList.contains('show') && text($('tfhToast')).includes('Copied'), 'toast shows "Copied" on copy', 'got ' + JSON.stringify(text($('tfhToast'))));
  check(btn.textContent.includes('Copied'), 'copy button text flips to Copied');
  await sleep(2100);
  check(!$('tfhToast').classList.contains('show'), 'toast fades after ~2s');
  // Fallback path: no clipboard -> execCommand path still toasts
  try { Object.defineProperty(window.navigator, 'clipboard', { value: undefined, configurable: true }); } catch (e) {}
  window.tfhCopyText('fallback-copy', btn);
  await sleep(50);
  check($('tfhToast').classList.contains('show'), 'copy fallback path still shows toast');

  console.log('== Native share ==');
  check(String(window.tfhShareTool).includes('navigator.share'), 'tfhShareTool calls navigator.share');
  // Restore the clipboard stub (the copy-fallback test above set it undefined).
  try {
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: function (t) { clipCalls.push(t); return Promise.resolve(); } }, configurable: true });
  } catch (e) { errors.push('clipboard restore failed: ' + e.message); }
  const shareCalls = [];
  try {
    Object.defineProperty(window.navigator, 'share', { value: function (a) { shareCalls.push(a); return Promise.resolve(); }, configurable: true });
  } catch (e) { errors.push('share stub failed: ' + e.message); }
  const clipBefore = clipCalls.length;
  const shareBtn = document.createElement('button');
  window.tfhShareTool(shareBtn, 'sleep-calculator');
  await sleep(50);
  check(shareCalls.length === 1 && shareCalls[0].url && shareCalls[0].url.includes('sleep-calculator'), 'navigator.share called with tool url', JSON.stringify(shareCalls[0] || {}));
  check(clipCalls.length === clipBefore, 'no clipboard copy when native share succeeds');
  // AbortError -> no copy
  try {
    Object.defineProperty(window.navigator, 'share', { value: function () { const e = new Error('aborted'); e.name = 'AbortError'; return Promise.reject(e); }, configurable: true });
  } catch (e) {}
  const clipBeforeAbort = clipCalls.length;
  window.tfhShareTool(shareBtn, 'sleep-calculator');
  await sleep(50);
  check(clipCalls.length === clipBeforeAbort, 'user-cancelled share does NOT copy link');
  // Generic share failure -> copy + "Link copied" toast
  try {
    Object.defineProperty(window.navigator, 'share', { value: function () { return Promise.reject(new Error('boom')); }, configurable: true });
  } catch (e) {}
  window.tfhShareTool(shareBtn, 'sleep-calculator');
  await sleep(50);
  check(clipCalls.length === clipBeforeAbort + 1 && clipCalls[clipCalls.length - 1].includes('sleep-calculator'), 'share failure falls back to copying link');
  check(text($('tfhToast')).includes('Link copied'), 'fallback toast says "Link copied"', 'got ' + JSON.stringify(text($('tfhToast'))));
  // No navigator.share at all -> copy + toast
  try { Object.defineProperty(window.navigator, 'share', { value: undefined, configurable: true }); } catch (e) {}
  const clipBeforeNoShare = clipCalls.length;
  window.tfhShareTool(shareBtn, 'sleep-calculator');
  await sleep(50);
  check(clipCalls.length === clipBeforeNoShare + 1, 'no navigator.share -> copies link');

  console.log('== Reset button labels ==');
  const sleepTool = window.TOOL_REGISTRY.find(t => t.id === 'sleep-calculator');
  const pdfTool = window.TOOL_REGISTRY.find(t => t.id === 'compress-pdf');
  window.openTool(sleepTool);
  await sleep(50);
  check(text($('againBtn')).trim() === 'Reset', 'calculator reset button says "Reset"', 'got ' + JSON.stringify(text($('againBtn'))));
  window.openTool(pdfTool);
  await sleep(50);
  check(text($('againBtn')).trim() === 'Upload another file', 'file tool button says "Upload another file"', 'got ' + JSON.stringify(text($('againBtn'))));

  console.log('== Reset clears everything (sleep calculator, real run) ==');
  window.openTool(sleepTool);
  await sleep(50);
  const wake = document.querySelector('#view-tool input[type="time"]') || $('slpWake') || document.querySelector('input[type="time"]');
  check(!!wake, 'sleep wake-time input present');
  if (wake) wake.value = '07:00';
  const runBtn = $('runBtn');
  if (runBtn) runBtn.click();
  await sleep(100);
  check(text($('slpOut') || document.body).includes('21:45'), 'sleep calc real run: wake 07:00 -> 21:45 bedtime', 'out: ' + JSON.stringify(text($('slpOut')).slice(0, 120)));
  check($('resultBox').classList.contains('show'), 'result box shown after run');
  $('againBtn').click();
  await sleep(50);
  check(!$('resultBox').classList.contains('show'), 'reset hides result box');
  check(!text($('slpOut') || { textContent: '' }).includes('21:45'), 'reset clears calculator output area');
  check(wake.value === '' || wake.value === wake.defaultValue, 'reset clears wake-time input', 'got ' + JSON.stringify(wake.value));
  check(text($('status')) === '', 'reset clears status');
  check($('prog').style.display === 'none' && parseFloat($('progBar').style.width) === 0, 'reset hides progress bar at 0', 'display=' + $('prog').style.display + ' width=' + $('progBar').style.width);

  console.log('== Reset clears everything (file tool) ==');
  window.openTool(pdfTool);
  await sleep(50);
  window.SharedUtils.files.push(new window.File(['x'], 'test.pdf', { type: 'application/pdf' }));
  window.SharedUtils.renderFiles();
  $('status').textContent = 'some status';
  $('resultBox').classList.add('show');
  $('againBtn').click();
  await sleep(50);
  check(window.SharedUtils.files.length === 0, 'reset clears file list');
  check(!$('resultBox').classList.contains('show'), 'reset hides result box (file tool)');
  check(text($('status')) === '', 'reset clears status (file tool)');
  check($('fileInput').value === '', 'reset clears hidden file input value');

  console.log('== New strings in all 25 languages ==');
  const langs = ['es', 'hi', 'zh', 'ar', 'pt', 'bn', 'ru', 'ja', 'de', 'fr', 'ur', 'id', 'tr', 'it', 'nl', 'ko', 'vi', 'th', 'pl', 'fa', 'ta', 'te', 'mr', 'gu'];
  const keys = ['dropTitle', 'dropHint', 'uploadBtn', 'againBtn', 'resetBtn', 'copied', 'linkCopied'];
  const enVals = {};
  keys.forEach(k => { enVals[k] = window.UI_EN[k]; });
  let langFails = [];
  langs.forEach(l => {
    window.applyLanguage(l);
    keys.forEach(k => {
      const v = window.T(k);
      if (!v || !String(v).trim()) langFails.push(l + ':' + k + ' empty');
      else if (v === enVals[k] && !(l === 'id' && k === 'resetBtn')) langFails.push(l + ':' + k + ' still English');
    });
  });
  window.applyLanguage('en');
  check(langFails.length === 0, 'all 24 languages translate the 7 new keys', langFails.slice(0, 8).join('; '));
  // Spot-check German + Spanish rendered labels
  window.applyLanguage('de');
  check(window.T('uploadBtn') === 'Datei hochladen' && window.T('resetBtn') === 'Zurücksetzen', 'German upload/reset labels correct');
  window.applyLanguage('es');
  check(window.T('uploadBtn') === 'Subir archivo' && window.T('againBtn') === 'Subir otro archivo', 'Spanish upload labels correct');
  window.applyLanguage('en');

  console.log('== Unique icons per tool (Edit 2) ==');
  check(typeof window.TOOL_ICON === 'object' && window.TOOL_ICON !== null, 'TOOL_ICON map exists');
  const regIds = window.TOOL_REGISTRY.map(t => t.id).sort();
  const iconIds = Object.keys(window.TOOL_ICON || {}).sort();
  check(iconIds.length === 64, 'TOOL_ICON has 64 entries', 'got ' + iconIds.length);
  check(JSON.stringify(iconIds) === JSON.stringify(regIds), 'TOOL_ICON covers exactly the 64 registry ids', 'missing: ' + regIds.filter(id => !window.TOOL_ICON[id]).join(',') + '; extra: ' + iconIds.filter(id => regIds.indexOf(id) < 0).join(','));
  const iconVals = iconIds.map(id => window.TOOL_ICON[id]);
  check(new Set(iconVals).size === 64, '64 distinct icon SVGs in TOOL_ICON', 'distinct ' + new Set(iconVals).size);
  check(iconVals.every(v => typeof v === 'string' && v.indexOf('<svg') === 0 && v.indexOf('stroke-width="1.7"') > -1), 'all icons are 1.7-stroke inline SVGs');
  check(iconVals.every(v => v.indexOf('http') < 0 && v.indexOf('<img') < 0), 'no external images in icons');
  const cardIcons = Array.from(document.querySelectorAll('#view-home .card .ic')).map(el => el.innerHTML);
  check(cardIcons.length === 64, '64 homepage card icons rendered');
  check(cardIcons.every(h => h.indexOf('<svg') > -1), 'every card icon is an SVG');
  check(new Set(cardIcons).size === 64, '64 distinct icons on homepage cards', 'distinct ' + new Set(cardIcons).size);
  // Each card's icon must be exactly its tool's TOOL_ICON entry
  // (cards are grouped by category, so map card -> tool via its slug span)
  // NOTE: the HTML parser re-serialises self-closing <path/> as
  // <path></path>, so compare after normalising both sides.
  const normSvg = s => s.replace(/\/>/g, '>').replace(/<\/(path|circle|rect|line|polyline|polygon|ellipse)>/g, '');
  let cardMismatch = [];
  document.querySelectorAll('#view-home .card').forEach(card => {
    const slugEl = card.querySelector('.slug');
    const slug = slugEl ? slugEl.textContent.replace(/^\//, '') : '';
    const t = window.TOOL_REGISTRY.find(x => x.slug === slug);
    const ic = card.querySelector('.ic');
    if (!t || !ic || normSvg(ic.innerHTML) !== normSvg(window.TOOL_ICON[t.id])) cardMismatch.push(slug || '?');
  });
  check(cardMismatch.length === 0, 'each card shows its own TOOL_ICON', cardMismatch.slice(0, 5).join(','));
  // Related-cards path: cardHTML() over all tools
  const relIcons = window.TOOL_REGISTRY.map(t => window.cardHTML(t).match(/<div class="ic">([\s\S]*?)<\/div>/)?.[1] || '');
  check(new Set(relIcons).size === 64, 'cardHTML path: 64 distinct icons');
  // Fallback: unknown tool id still gets its category icon
  const fake = window.cardHTML({ id: 'no-such-tool', slug: 'x', cat: 'pdf-compress', title: 'X', desc: 'x.' });
  check(fake.indexOf('<svg') > -1, 'fallback renders a category icon for unknown tool id');
  // Compress look-alikes differ by number
  const num = id => (window.TOOL_ICON[id].match(/>(\d+)<\/text>/) || [])[1] || '';
  check(num('compress-pdf') === '100' && num('compress-pdf-200kb') === '200' && num('reduce-pdf-500kb') === '500' && num('compress-pdf-50kb') === '50', 'compress icons carry their size number', [num('compress-pdf'), num('compress-pdf-200kb'), num('reduce-pdf-500kb'), num('compress-pdf-50kb')].join('/'));
  check(num('compress-image-20kb') === '20' && num('compress-image-50kb') === '50' && num('compress-image-200kb') === '200' && num('compress-image') === '100', 'image compress icons carry their size number');

  console.log('== 3 new tools, Ranks 30-32 (Edit 3) ==');
  const newTools = [
    { id: 'running-pace-calculator', slug: 'running-pace-calculator', keyword: 'running pace calculator', title: 'Running Pace Calculator', cat: 'health-fitness' },
    { id: 'sales-tax-calculator', slug: 'sales-tax-calculator', keyword: 'sales tax calculator', title: 'Sales Tax Calculator', cat: 'income-tax' },
    { id: 'roi-calculator', slug: 'roi-calculator', keyword: 'roi calculator', title: 'ROI Calculator', cat: 'saving-investing' }
  ];
  const cats = {};
  window.TOOL_REGISTRY.forEach(t => { cats[t.cat] = (cats[t.cat] || 0) + 1; });
  check(Object.keys(cats).length === 15, '15 categories', 'got ' + Object.keys(cats).length);
  check(cats['health-fitness'] === 8 && cats['income-tax'] === 4 && cats['saving-investing'] === 4, 'category counts updated (Health 8, Income&Tax 4, Saving 4)', JSON.stringify(cats));
  check(document.body.textContent.includes('64 tools') || document.body.textContent.includes('now has 64'), 'About says 64 tools');
  newTools.forEach(nt => {
    const reg = window.TOOL_REGISTRY.find(t => t.id === nt.id);
    check(!!reg, nt.id + ' in registry');
    check(reg && reg.slug === nt.slug && reg.keyword === nt.keyword && reg.title === nt.title && reg.cat === nt.cat, nt.id + ' registry fields exact');
    check(reg && reg.meta && reg.meta.length >= 120 && reg.meta.length <= 155, nt.id + ' meta 120-155 chars', 'got ' + (reg && reg.meta ? reg.meta.length : 0));
    check(reg && reg.meta.toLowerCase().indexOf(nt.keyword) === 0, nt.id + ' meta starts with exact keyword');
    check(!!window.TOOL_MODULES[nt.id], nt.id + ' module exists');
    window.openTool(reg);
    check(text($('tTitle')) === nt.title, nt.id + ' H1 is exact title', 'got ' + JSON.stringify(text($('tTitle'))));
    check(text($('tSlug')) === '/' + nt.slug, nt.id + ' slug shown');
    const guide = document.querySelector('.enterGuide');
    check(!!guide, nt.id + ' "What to enter" guide present');
    if (guide) {
      const all = Array.from(document.querySelectorAll('body *'));
      check(all.indexOf(guide) < all.indexOf($('tHowtoH')) && all.indexOf(guide) > all.indexOf($('runBtn')), nt.id + ' guide after tool, before how-to');
    }
    check($('tFaq').childElementCount === 8, nt.id + ' renders 8 FAQs', 'got ' + $('tFaq').childElementCount);
    check(text($('againBtn')).trim() === 'Reset', nt.id + ' reset button says "Reset"');
  });

  console.log('== Worked examples through the real module code ==');
  // Running pace: 10 km in 50:00
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'running-pace-calculator'));
  $('rpDist').value = '10'; $('rpUnit').value = 'km'; $('rpTime').value = '0:50:00';
  $('runBtn').click(); await sleep(80);
  check(text($('rpOut')).includes('5:00') && text($('rpOut')).includes('8:03') && text($('rpOut')).includes('12.0'), 'pace 10km/50:00 -> 5:00/km, 8:03/mile, 12.0 km/h', 'out: ' + JSON.stringify(text($('rpOut')).slice(0, 160)));
  // Finish-time mode: marathon at 5:00/km -> 3:30:59
  $('rpMode').value = 'finish'; window.TOOL_MODULES['running-pace-calculator'].showMode();
  $('rpDist').value = '42.195'; $('rpUnit').value = 'km'; $('rpPace').value = '5:00'; $('rpPaceUnit').value = 'km';
  $('runBtn').click(); await sleep(80);
  check(text($('rpOut')).includes('3:30:59'), 'pace marathon at 5:00/km -> 3:30:59', 'out: ' + JSON.stringify(text($('rpOut')).slice(0, 160)));
  // Finish-time mode: 10K at 5:00/km -> 50:00
  $('rpDist').value = '10'; $('rpPace').value = '5:00';
  $('runBtn').click(); await sleep(80);
  check(text($('rpOut')).includes('50:00'), 'pace 10K at 5:00/km -> 50:00', 'out: ' + JSON.stringify(text($('rpOut')).slice(0, 160)));
  // Sales tax: $100 at 8.875% -> tax $8.88, total $108.88
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'sales-tax-calculator'));
  check($('view-tool').textContent.includes('8.875'), 'sales tax presets include 8.875%');
  $('stPrice').value = '100'; $('stRate').value = '8.875'; $('stMode').value = 'add';
  $('runBtn').click(); await sleep(80);
  check(text($('stOut')).includes('8.88') && text($('stOut')).includes('108.88'), 'sales tax $100 at 8.875% -> $8.88 tax, $108.88 total', 'out: ' + JSON.stringify(text($('stOut')).slice(0, 160)));
  // Reverse: $120 incl 20% -> $100.00 before tax, $20.00 tax
  $('stPrice').value = '120'; $('stRate').value = '20'; $('stMode').value = 'remove';
  $('runBtn').click(); await sleep(80);
  check(text($('stOut')).includes('100.00') && text($('stOut')).includes('20.00'), 'sales tax $120 incl 20% -> $100.00 + $20.00 tax', 'out: ' + JSON.stringify(text($('stOut')).slice(0, 160)));
  // ROI: $1,000 -> $1,500 over 2y -> $500, 50%, 22.47%
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'roi-calculator'));
  $('roiIn').value = '1000'; $('roiOutAmt').value = '1500'; $('roiYears').value = '2';
  $('runBtn').click(); await sleep(80);
  check(text($('roiOut')).includes('500') && text($('roiOut')).includes('50%') && text($('roiOut')).includes('22.47'), 'ROI $1000->$1500/2y -> $500, 50%, 22.47% annualised', 'out: ' + JSON.stringify(text($('roiOut')).slice(0, 200)));
  // ROI loss: $1,000 -> $800 -> -$200, -20%
  $('roiIn').value = '1000'; $('roiOutAmt').value = '800'; $('roiYears').value = '';
  $('runBtn').click(); await sleep(80);
  check(text($('roiOut')).includes('200') && text($('roiOut')).includes('-20%'), 'ROI $1000->$800 -> -$200, -20%', 'out: ' + JSON.stringify(text($('roiOut')).slice(0, 200)));

  console.log('== Full translation from day one (Edit 3) ==');
  const langs24 = ['es', 'hi', 'zh', 'ar', 'pt', 'bn', 'ru', 'ja', 'de', 'fr', 'ur', 'id', 'tr', 'it', 'nl', 'ko', 'vi', 'th', 'pl', 'fa', 'ta', 'te', 'mr', 'gu'];
  let i18nFails = [];
  langs24.forEach(l => {
    newTools.forEach(nt => {
      const td = window.T62_I18N[l] && window.T62_I18N[l][nt.id];
      if (!td || !td[0] || !td[1]) i18nFails.push('T62_I18N ' + l + ' ' + nt.id);
      const hw = window.T62_HOWTO[l] && window.T62_HOWTO[l][nt.id];
      if (!hw || !hw.howto || !hw.faqs || hw.faqs.length !== 5 || hw.faqs.some(f => !f[0] || !f[1])) i18nFails.push('T62_HOWTO ' + l + ' ' + nt.id);
      const seo = window.SEO_I18N[nt.id] && window.SEO_I18N[nt.id][l];
      if (!seo || !seo.keyword || !seo.title || !seo.meta) i18nFails.push('SEO_I18N ' + l + ' ' + nt.id);
    });
  });
  check(i18nFails.length === 0, 'T62 packs cover 24 languages x 3 tools (title/desc + how-to/5 FAQs + translated SEO)', i18nFails.slice(0, 6).join('; '));
  check(window.PHASE2_DONE['running-pace-calculator'] && window.PHASE2_DONE['sales-tax-calculator'] && window.PHASE2_DONE['roi-calculator'], 'all 3 new tools in PHASE2_DONE');
  // German render spot-check + phase-2 notice absent; control tool 32 still shows it
  window.applyLanguage('de');
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'running-pace-calculator'));
  await sleep(50);
  check(text($('tTitle')) === window.T62_I18N.de['running-pace-calculator'][0], 'German running-pace H1 translated', 'got ' + JSON.stringify(text($('tTitle'))));
  check(!document.querySelector('.phase2Note'), 'no phase-2 notice on new tool (German)');
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'compress-image-20kb'));
  await sleep(50);
  check(!!document.querySelector('.phase2Note'), 'control: phase-2 notice still shows on compress-image-20kb (German)');
  window.applyLanguage('en');

  console.log('== Phase 2 Day 8, tools 32-34 (Edit 4) ==');
  const p2Tools = ['paycheck-calculator', 'bmr-calculator', 'tdee-calculator'];
  const p2Packs = { 'paycheck-calculator': ['PHASE2_HOWTO8A', 'PHASE2_SEO8A'], 'bmr-calculator': ['PHASE2_HOWTO8B', 'PHASE2_SEO8B'], 'tdee-calculator': ['PHASE2_HOWTO8C', 'PHASE2_SEO8C'] };
  let p2Fails = [];
  langs24.forEach(l => {
    p2Tools.forEach(id => {
      const packName = p2Packs[id][0];
      const hw = window[packName][l] && window[packName][l][id];
      if (!hw || !hw.howto || !hw.faqs || hw.faqs.length !== 2 || hw.faqs.some(f => !f[0] || !f[1])) p2Fails.push(packName + ' ' + l + ' ' + id);
      const seo = window.SEO_I18N[id] && window.SEO_I18N[id][l];
      if (!seo || !seo.keyword || !seo.title || !seo.meta) p2Fails.push('SEO8 ' + l + ' ' + id);
    });
  });
  check(p2Fails.length === 0, 'PHASE2 packs cover 24 languages x tools 32-34 (how-to + 2 FAQs + translated SEO)', p2Fails.slice(0, 6).join('; '));
  const p2DoneIds = ['reduce-pdf-500kb', 'word-to-pdf', 'pdf-table-to-excel', 'compress-pdf-200kb', 'pdf-to-jpg', 'heic-to-jpg'];
  const p2DoneCount = window.TOOL_REGISTRY.filter(t => window.PHASE2_DONE[t.id]).length;
  check(p2DoneCount >= 24, 'PHASE2_DONE covers at least tools 11-34 (24 tools)', 'got ' + p2DoneCount);
  check(p2Tools.every(id => window.PHASE2_DONE[id]), 'tools 32-34 in PHASE2_DONE');
  window.applyLanguage('de');
  for (const id of p2Tools) {
    window.openTool(window.TOOL_REGISTRY.find(t => t.id === id));
    await sleep(50);
    check(!document.querySelector('.phase2Note'), 'no phase-2 notice on ' + id + ' (German)');
    check(text($('tTitle')) !== window.TOOL_REGISTRY.find(t => t.id === id).title, id + ' German H1 is translated', 'got ' + JSON.stringify(text($('tTitle'))));
  }
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'compress-image-20kb'));
  await sleep(50);
  check(!!document.querySelector('.phase2Note'), 'control: phase-2 notice still shows on tool 35 compress-image-20kb (German)');
  window.applyLanguage('en');
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'paycheck-calculator'));
  check(text($('tTitle')) === 'Paycheck Calculator', 'English paycheck H1 unchanged');

  console.log('== BMR/TDEE height-unit toggle (bug found in Edit 4 audit) ==');
  const errBefore = errors.length;
  window.openTool(window.TOOL_REGISTRY.find(t => t.id === 'bmr-calculator'));
  await sleep(50);
  const htSel = $('bmrHtU');
  check(!!htSel, 'BMR height-unit select present');
  if (htSel) {
    htSel.value = 'ftin';
    htSel.dispatchEvent(new window.Event('change', { bubbles: true }));
    await sleep(50);
    const newErrs = errors.slice(errBefore);
    check(newErrs.length === 0, 'switching BMR height to ft/in throws no error', newErrs.slice(0, 2).join(' | '));
    check($('bmrFtWrap').style.display !== 'none', 'BMR ft/in inputs appear after switch', 'display=' + $('bmrFtWrap').style.display);
    htSel.value = 'cm';
    htSel.dispatchEvent(new window.Event('change', { bubbles: true }));
    await sleep(50);
    check($('bmrCmWrap').style.display !== 'none', 'BMR cm input returns after switching back');
  }

  console.log('== Errors ==');
  check(errors.length === 0, 'no window/jsdom errors', errors.slice(0, 5).join(' | '));
  if (scrollToNotes.length) console.log('  (note: ' + scrollToNotes.length + ' jsdom scrollTo artifact(s) ignored)');

  console.log('\nTOTAL: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
