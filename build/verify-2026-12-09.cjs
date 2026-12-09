// Independent verification harness — Website Building Agent, 9 Dec 2026.
// Loads the toolforgehub artifact source in jsdom and checks the 3 new
// tools (59-61: image-to-text, sleep-calculator, work-hours-calculator)
// + site-wide invariants + Phase 2 Day 7 (tools 29-31).
// Live OCR (Tesseract.js) cannot run in plain jsdom (CDN lockdown, no
// canvas) — the OCR code path runs in verify-e2e-2026-12-09.cjs with a
// stubbed Tesseract. jsdom scrollTo() artifact filtered as before.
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
  check(document.querySelectorAll('#view-home .card').length === 61, 'homepage has 61 cards', 'got ' + document.querySelectorAll('#view-home .card').length);
  check(document.querySelector('#view-home h1') && document.querySelector('#view-home h1').textContent.includes('Every free online tool you need'), 'homepage H1 unchanged');
  check(window.TOOL_REGISTRY.length === 61, 'registry 61');
  check(Object.keys(window.TOOL_MODULES).length === 61, 'modules 61');
  check(window.TOOL_REGISTRY.every(t => window.TOOL_MODULES[t.id]), 'registry 1:1 modules');
  const slugs = window.TOOL_REGISTRY.map(t => t.slug);
  check(new Set(slugs).size === 61, 'no duplicate slugs');
  const ids = window.TOOL_REGISTRY.map(t => t.id);
  check(new Set(ids).size === 61, 'no duplicate ids');
  check((html.match(/<script[^>]+src=/g) || []).length === 0, '0 external script tags');
  check(document.body.textContent.includes('now has 61 tools'), 'About says 61 tools');
  const cats = {};
  window.TOOL_REGISTRY.forEach(t => { cats[t.cat] = (cats[t.cat] || 0) + 1; });
  const total = Object.values(cats).reduce((a, b) => a + b, 0);
  check(total === 61, 'category counts total 61', JSON.stringify(cats));
  check(Object.keys(cats).length === 15, '15 categories', 'got ' + Object.keys(cats).length);
  check(cats['time-date'] === 1, 'time-date = 1', 'got ' + cats['time-date']);
  check(cats['text-tools'] === 4, 'text-tools = 4', 'got ' + cats['text-tools']);
  check(cats['health-fitness'] === 7, 'health-fitness = 7', 'got ' + cats['health-fitness']);
  check(cats['image-edit'] === 1, 'image-edit still 1', 'got ' + cats['image-edit']);
  check(document.querySelectorAll('.catCheck').length === 15, '15 static category checkboxes', 'got ' + document.querySelectorAll('.catCheck').length);
  check(!!document.querySelector('.catCheck[value="time-date"]'), 'static time-date checkbox exists');
  check(window.CAT_ORDER.indexOf('time-date') === 14, 'time-date last in CAT_ORDER', 'got index ' + window.CAT_ORDER.indexOf('time-date'));
  check(window.CAT_LABEL['time-date'] === 'catTimeDate', 'CAT_LABEL time-date');
  check(window.UI_EN.catTimeDate === 'Time & Date', 'UI_EN catTimeDate');
  check(document.querySelectorAll('.modalCheck').length === 15, '15 filter-modal checkboxes', 'got ' + document.querySelectorAll('.modalCheck').length);

  console.log('== New tools: metas, FAQs, guide placement ==');
  const news = [
    ['image-to-text', 'image-to-text', 'Image to Text'],
    ['sleep-calculator', 'sleep-calculator', 'Sleep Calculator'],
    ['work-hours-calculator', 'work-hours-calculator', 'Work Hours Calculator']
  ];
  for (const [id, slug, title] of news) {
    const t = window.registryBySlug(slug);
    check(!!t, id + ' in registry');
    check(t && t.meta.length >= 120 && t.meta.length <= 155, id + ' meta 120-155 (' + (t && t.meta.length) + ')');
    check(t && t.title === title, id + ' title exact keyword');
    check(t && t.keyword === title.toLowerCase(), id + ' keyword field = exact keyword', t && t.keyword);
    const mod = window.TOOL_MODULES[id];
    check(mod && mod.faqs && mod.faqs.length === 5, id + ' has 5 custom FAQs', 'got ' + (mod && mod.faqs && mod.faqs.length));
    check(mod && mod.guide && mod.guide.includes('What to enter'), id + ' has What-to-enter guide field');
    check(mod && mod.howto && mod.howto.length > 100, id + ' has how-to body', 'len ' + (mod && mod.howto && mod.howto.length));
    check(mod && mod.related && mod.related.length >= 3, id + ' has 3+ related', 'got ' + (mod && mod.related && mod.related.length));
    check(mod && mod.related && mod.related.every(r => window.registryById(r)), id + ' related IDs all exist');
    window.openTool(t);
    await sleep(50);
    check($('tTitle').textContent === title, id + ' page H1 exact keyword', 'got "' + $('tTitle').textContent + '"');
    check($('tSlug').textContent === '/' + slug, id + ' page slug shown');
    check($('tGuide') && $('tGuide').textContent.includes('What to enter'), id + ' "What to enter" guide present');
    const all = Array.from(document.querySelectorAll('#tGuide, .seoZone'));
    check(all.length === 2 && all[0].id === 'tGuide', id + ' guide BEFORE how-to/seoZone in DOM order');
    check(document.querySelectorAll('#tFaq details').length === 8, id + ' renders 8 FAQs (5 custom + 3 shared)', 'got ' + document.querySelectorAll('#tFaq details').length);
    check(document.querySelectorAll('#tRelated .card').length >= 3, id + ' related tools rendered', 'got ' + document.querySelectorAll('#tRelated .card').length);
  }

  console.log('== New tools: controls render ==');
  let t = window.registryBySlug('image-to-text');
  window.openTool(t); await sleep(50);
  const ocrCtl = $('tControls').innerHTML;
  check(/ocrLang/.test(ocrCtl), 'image-to-text has language selector');
  check((ocrCtl.match(/<option/g) || []).length >= 12, 'image-to-text language selector has 12+ options', 'got ' + (ocrCtl.match(/<option/g) || []).length);
  check(/Extract text/i.test(document.body.textContent), 'image-to-text run button says Extract text');
  check(/handwriting/i.test(document.body.textContent), 'image-to-text states handwriting limit on page');
  check(/Tesseract/.test(html) && /tesseract\.js@5\.1\.1/.test(html), 'tesseract.js 5.1.1 pinned in code');
  check(/sha384-/.test(html) && html.includes('GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F'), 'tesseract load carries the SRI sha384 from the build');
  check(!html.includes('cdn.jsdelivr.net/npm/tesseract') || html.indexOf('cdn.jsdelivr.net/npm/tesseract') === html.lastIndexOf('cdn.jsdelivr.net/npm/tesseract'), 'tesseract URL appears once (lazy load only, no homepage tag)');

  t = window.registryBySlug('sleep-calculator');
  window.openTool(t); await sleep(50);
  check(!!$('slpMode') && !!$('slpWake') && !!$('slpBed') && !!$('slpAge'), 'sleep controls render (mode/wake/bed/age)');
  check(/not medical advice/i.test(document.body.textContent), 'sleep page carries not-medical-advice disclaimer');
  check(/15 minutes to fall asleep/i.test(document.body.textContent), 'sleep page states 15-minute fall-asleep allowance');

  t = window.registryBySlug('work-hours-calculator');
  window.openTool(t); await sleep(50);
  const whCtl = $('tControls').innerHTML;
  check([0, 1, 2, 3, 4, 5, 6].every(i => whCtl.includes('whStart' + i) && whCtl.includes('whEnd' + i) && whCtl.includes('whBreak' + i)), 'work-hours has 7 day rows (start/end/break)');
  check(/Copy Monday to all days/.test(whCtl), 'work-hours has Copy Monday button');
  check(!!$('whDays') && !!$('whRate') && !!$('whCur') && !!$('whThreshold') && !!$('whMult'), 'work-hours has days/rate/currency/threshold/multiplier inputs');
  check($('whThreshold').value === '40' && $('whMult').value === '1.5', 'work-hours overtime defaults 40h / 1.5x');
  check(/Overtime rules differ/i.test(document.body.textContent), 'work-hours states overtime rules differ by country/state');

  console.log('== i18n: T59 + UI_T10 packs ==');
  const LANGS = ['es', 'hi', 'zh', 'ar', 'pt', 'bn', 'ru', 'ja', 'de', 'fr', 'ur', 'id', 'tr', 'it', 'nl', 'ko', 'vi', 'th', 'pl', 'fa', 'ta', 'te', 'mr', 'gu'];
  let missing = [];
  for (const l of LANGS) {
    const pack = window.TOOL_PACKS[l] ? window.TOOL_PACKS[l]() : null;
    for (const id of ['image-to-text', 'sleep-calculator', 'work-hours-calculator']) {
      if (!pack || !pack[id] || !pack[id][0] || !pack[id][1]) missing.push(l + ':' + id);
    }
    if (!window.UI_PACKS || !window.UI_PACKS[l] || !window.UI_PACKS[l]().catTimeDate) missing.push('ui:' + l + ':catTimeDate');
  }
  check(missing.length === 0, 'T59_I18N covers 24 languages x 3 tools + catTimeDate in 24 UI packs', missing.slice(0, 6).join(', '));

  console.log('== Phase 2 Day 7 (tools 29-31) ==');
  const P2 = window.PHASE2_DONE;
  const p2ids = window.TOOL_REGISTRY.slice(10, 31).map(x => x.id);
  check(p2ids.length === 21, 'tools 11-31 list has 21 ids');
  check(p2ids.every(id => P2[id]), 'PHASE2_DONE includes tools 11-31 (21 tools)', 'missing: ' + p2ids.filter(id => !P2[id]).join(','));
  check(Object.keys(P2).length === 21, 'PHASE2_DONE has exactly 21 entries', 'got ' + Object.keys(P2).length);
  const DAY7 = ['character-counter', 'loan-emi', 'percentage-decrease'];
  let p2missing = [];
  for (const l of LANGS) {
    const howto = window.HOWTO_PACKS[l] ? window.HOWTO_PACKS[l]() : null;
    const seo = window.SEO_I18N;
    for (const id of DAY7) {
      if (!howto || !howto[id] || !howto[id].howto || !howto[id].faqs || howto[id].faqs.length !== 2) p2missing.push('howto ' + l + ':' + id);
      if (!seo || !seo[id] || !seo[id][l] || !seo[id][l].keyword || !seo[id][l].title || !seo[id][l].meta) p2missing.push('seo ' + l + ':' + id);
    }
  }
  check(p2missing.length === 0, 'HOWTO + SEO packs cover 24 languages x tools 29-31', p2missing.slice(0, 6).join(', '));
  // German pages: translated H1 (from the SEO pack), no notice, translated FAQ rendered
  window.applyLanguage('de', true); await sleep(100);
  for (const id of DAY7) {
    const deTitle = window.SEO_I18N[id]['de'].title;
    const enTitle = window.registryById(id).title;
    window.openTool(window.registryById(id)); await sleep(50);
    check($('tTitle').textContent === deTitle, 'German ' + id + ' H1 translated', 'got "' + $('tTitle').textContent + '" expected "' + deTitle + '"');
    check(deTitle !== enTitle, 'German ' + id + ' H1 differs from English');
    check(!$('phase2Box').innerHTML.includes('phase2Note'), 'German ' + id + ' has NO phase-2 notice');
    const deFaqQ = window.HOWTO_PACKS['de']()[id].faqs[0][0];
    check(document.body.textContent.includes(deFaqQ), 'German ' + id + ' translated FAQ rendered', 'looking for "' + deFaqQ + '"');
  }
  // Control: tool 32 (next after the Day 7 batch) still shows the notice in German.
  const tool32 = window.TOOL_REGISTRY[31];
  window.openTool(tool32); await sleep(50);
  check($('phase2Box').innerHTML.includes('phase2Note'), 'German ' + tool32.id + ' (tool 32) STILL shows phase-2 notice (control)');
  // English pages for 29-31 unchanged
  window.applyLanguage('en', true); await sleep(100);
  for (const id of DAY7) {
    const enTitle = window.registryById(id).title;
    window.openTool(window.registryById(id)); await sleep(50);
    check($('tTitle').textContent === enTitle, 'English ' + id + ' H1 unchanged', 'got "' + $('tTitle').textContent + '"');
  }
  // Day 6 regression: German tool 26 still translated, no notice
  window.applyLanguage('de', true); await sleep(100);
  window.openTool(window.registryById('compress-png-100kb')); await sleep(50);
  check(!$('phase2Box').innerHTML.includes('phase2Note'), 'German compress-png-100kb (Day 6) still has NO phase-2 notice');
  window.applyLanguage('en', true); await sleep(100);

  console.log('== Regression: existing module untouched (ovulation live run) ==');
  t = window.registryBySlug('ovulation-calculator');
  window.openTool(t); await sleep(50);
  const set = (id, v) => { const el = $(id); if (!el) throw new Error('missing input ' + id); el.value = v; el.dispatchEvent(new window.Event('input', { bubbles: true })); };
  set('ovLmp', '2026-11-01'); set('ovCycle', '28'); set('ovLuteal', '14');
  $('runBtn').click(); await sleep(400);
  const out = text($('ovOut'));
  check(out.includes('15 November 2026'), 'ovulation day still 15 November 2026 (module untouched)', out.slice(0, 300));
  check(out.includes('10 November 2026'), 'ovulation fertile window still 10-15 Nov 2026', out.slice(0, 300));

  console.log('== Search ==');
  const search = $('search');
  search.value = 'sleep'; search.dispatchEvent(new window.Event('input', { bubbles: true })); await sleep(100);
  let visible = Array.from(document.querySelectorAll('#view-home .card')).filter(c => c.style.display !== 'none').length;
  check(visible >= 1 && visible <= 3, 'search "sleep" narrows to 1-3 cards', 'got ' + visible);
  search.value = 'work hours'; search.dispatchEvent(new window.Event('input', { bubbles: true })); await sleep(100);
  visible = Array.from(document.querySelectorAll('#view-home .card')).filter(c => c.style.display !== 'none').length;
  check(visible >= 1, 'search "work hours" finds the new tool', 'got ' + visible);
  search.value = ''; search.dispatchEvent(new window.Event('input', { bubbles: true })); await sleep(100);
  const visibleAll = Array.from(document.querySelectorAll('#view-home .card')).filter(c => c.style.display !== 'none').length;
  check(visibleAll === 61, 'clearing search shows all 61', 'got ' + visibleAll);

  console.log('== Window errors ==');
  check(errors.length === 0, 'no window/jsdom errors (scrollTo filtered)', errors.slice(0, 3).join(' | '));
  if (scrollToNotes.length) console.log('  NOTE  jsdom-only scrollTo() artifact (not a site defect): ' + scrollToNotes.length + ' occurrence(s)');

  console.log('\nTOTAL: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS CRASH:', e); process.exit(2); });
