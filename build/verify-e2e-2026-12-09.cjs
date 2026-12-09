// End-to-end re-check — Website Building Agent, 9 Dec 2026.
// Drives the SHIPPED sleep + work-hours code through the real DOM
// (set inputs, click the real run button, read the real result), and
// the SHIPPED image-to-text run() with a stubbed Tesseract (real OCR
// cannot run in jsdom: CDN lockdown, no canvas/workers). The real
// tesseract.js engine is verified separately in Node (real-ocr probe).
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/standalone-site/node_modules/jsdom');

const SRC = '/home/hatch/workspace/ts-spaces/toolforgehub/index.html';
const html = fs.readFileSync(SRC, 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.stack || e.message || e); if (!m.includes('scrollTo')) errors.push('jsdomError: ' + m); });
vc.on('error', m => errors.push('console.error: ' + m));

const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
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
const setVal = (id, v) => { const el = $(id); if (!el) throw new Error('missing input ' + id); el.value = v; el.dispatchEvent(new window.Event('input', { bubbles: true })); };

(async () => {
  await sleep(300);

  console.log('== Sleep calculator: shipped code, real DOM ==');
  let t = window.registryBySlug('sleep-calculator');
  window.openTool(t); await sleep(50);
  // Mode 1: wake 07:00 (defaults already 07:00 / wake mode)
  setVal('slpWake', '07:00');
  $('runBtn').click(); await sleep(500);
  let out = text($('slpOut'));
  check(out.includes('21:45') && out.includes('9 hours'), 'wake 07:00 -> 21:45 (9h)', out.slice(0, 400));
  check(out.includes('23:15') && out.includes('7.5 hours'), 'wake 07:00 -> 23:15 (7.5h)');
  check(out.includes('00:45') && out.includes('6 hours'), 'wake 07:00 -> 00:45 (6h)');
  check(out.includes('02:15') && out.includes('4.5 hours'), 'wake 07:00 -> 02:15 (4.5h)');
  check(out.includes('recommended'), 'sleep result highlights 7.5-9h options');
  check(out.includes('7 or more hours'), 'sleep result shows adult CDC range');
  check(document.querySelectorAll('#slpOut button').length >= 3, 'sleep result has Copy/Share/Print buttons', 'got ' + document.querySelectorAll('#slpOut button').length);
  // Mode 2: bed 23:00
  const mode = $('slpMode'); mode.value = 'bed'; mode.dispatchEvent(new window.Event('change', { bubbles: true }));
  window.TOOL_MODULES['sleep-calculator'].showMode();
  setVal('slpBed', '23:00');
  $('runBtn').click(); await sleep(500);
  out = text($('slpOut'));
  for (const [tm, h] of [['00:45', '1.5 hours'], ['02:15', '3 hours'], ['03:45', '4.5 hours'], ['05:15', '6 hours'], ['06:45', '7.5 hours'], ['08:15', '9 hours']]) {
    check(out.includes(tm) && out.includes(h), 'bed 23:00 -> ' + tm + ' (' + h + ')', out.slice(0, 400));
  }
  // Invalid input: empty wake time
  mode.value = 'wake'; mode.dispatchEvent(new window.Event('change', { bubbles: true }));
  window.TOOL_MODULES['sleep-calculator'].showMode();
  setVal('slpWake', '');
  $('runBtn').click(); await sleep(500);
  check(/Enter the time you wake up/.test(text($('status'))), 'sleep empty time gives a plain error, no fake result');

  console.log('== Work hours calculator: shipped code, real DOM ==');
  t = window.registryBySlug('work-hours-calculator');
  window.openTool(t); await sleep(50);
  // Case 1: Mon-Fri 09:00-17:30 / 30 min, days=5, $20 -> 40h, $800, no OT
  setVal('whDays', '5'); setVal('whRate', '20');
  $('runBtn').click(); await sleep(500);
  out = text($('whOut'));
  check(out.includes('40 h') && out.includes('Total hours'), 'case 1 total 40h', out.slice(0, 400));
  check(out.includes('$800.00'), 'case 1 gross $800.00', out.slice(0, 400));
  check(out.includes('0 h') && /Overtime hours/.test(out), 'case 1 overtime 0h');
  check(document.querySelectorAll('#whOut button').length >= 3, 'work-hours result has Copy/Share/Print buttons');
  // Case 2: Mon-Fri 09:00-18:00 / 30 min, days=5, $20 -> 42.5h, 2.5 OT, $875
  for (let i = 0; i < 5; i++) setVal('whEnd' + i, '18:00');
  $('runBtn').click(); await sleep(500);
  out = text($('whOut'));
  check(out.includes('42.5 h'), 'case 2 total 42.5h', out.slice(0, 400));
  check(out.includes('2.5 h'), 'case 2 overtime 2.5h');
  check(out.includes('$875.00'), 'case 2 gross $875.00', out.slice(0, 400));
  // Case 3: night shift Mon 22:00-06:00 / 30 min, days=1, no rate -> 7.5h, night label
  setVal('whDays', '1'); setVal('whRate', '');
  setVal('whStart0', '22:00'); setVal('whEnd0', '06:00'); setVal('whBreak0', '30');
  $('runBtn').click(); await sleep(500);
  out = text($('whOut'));
  check(out.includes('7.5 h'), 'night shift 22:00-06:00/30 = 7.5h', out.slice(0, 400));
  check(/night shift/i.test(out), 'night shift labelled as past midnight');
  check(/Enter an hourly rate/.test(out), 'no rate -> hours only, says so');
  // Case 4: Copy Monday fills the week
  window.openTool(t); await sleep(50);
  setVal('whStart0', '08:00'); setVal('whEnd0', '16:00'); setVal('whBreak0', '45');
  window.TOOL_MODULES['work-hours-calculator'].copyMon();
  check($('whStart3').value === '08:00' && $('whEnd3').value === '16:00' && $('whBreak3').value === '45', 'Copy Monday fills Thursday row');
  // Case 5: blank day is off, not an error (days=7 with Sat/Sun blank)
  setVal('whDays', '7'); setVal('whRate', '20');
  for (let i = 5; i < 7; i++) { setVal('whStart' + i, ''); setVal('whEnd' + i, ''); setVal('whBreak' + i, ''); }
  $('runBtn').click(); await sleep(500);
  out = text($('whOut'));
  check(/Saturday: off/.test(window.TFH_RESULT_TEXT['work-hours-calculator']) && /Sunday: off/.test(window.TFH_RESULT_TEXT['work-hours-calculator']), 'blank weekend days shown as off', window.TFH_RESULT_TEXT['work-hours-calculator']);

  console.log('== Image to text: shipped run() with stubbed Tesseract ==');
  t = window.registryBySlug('image-to-text');
  window.openTool(t); await sleep(50);
  const mod = window.TOOL_MODULES['image-to-text'];
  const mockU = {
    optVal: id => { const el = $(id); return el ? el.value : ''; },
    fail: msg => { mockU.failed = msg; },
    done: (blob, name, summary) => { mockU.doneArgs = { blob, name, summary }; },
    setProg: () => {}
  };
  const fakeFile = new window.File(['fake-bytes'], 'note.png', { type: 'image/png' });
  // Stub: Tesseract already loaded (lazy-load skipped), returns fixed text
  let loggerCalls = [];
  window.Tesseract = {
    recognize: async (f, lang, opts) => {
      if (opts && opts.logger) {
        opts.logger({ status: 'loading language traineddata', progress: 0.5 });
        opts.logger({ status: 'recognizing text', progress: 0.9 });
        loggerCalls.push('called');
      }
      return { data: { text: 'Hello OCR world\n' } };
    }
  };
  mockU.failed = null; mockU.doneArgs = null;
  await mod.run([fakeFile], mockU);
  await sleep(100);
  check(!mockU.failed, 'stubbed OCR run does not fail', mockU.failed);
  check(!!mockU.doneArgs && mockU.doneArgs.name === 'note-text.txt', 'OCR done -> downloads note-text.txt', mockU.doneArgs && mockU.doneArgs.name);
  check(!!$('ocrText') && $('ocrText').value === 'Hello OCR world', 'recognised text rendered in result box', $('ocrText') && $('ocrText').value);
  check(/15 characters/.test(text($('ocrOut'))) && /3 words/.test(text($('ocrOut'))), 'OCR shows 15 characters / 3 words');
  check(/Done/.test(text($('status'))), 'OCR status says Done');
  check(loggerCalls.length === 1, 'OCR progress logger was called');
  check(document.querySelectorAll('#extraDl button').length >= 2, 'OCR result has Copy/Share buttons in #extraDl', 'got ' + document.querySelectorAll('#extraDl button').length);
  // Empty-result path: stub returns whitespace only
  window.Tesseract = { recognize: async () => ({ data: { text: '   \n' } }) };
  mockU.failed = null; mockU.doneArgs = null;
  await mod.run([fakeFile], mockU);
  await sleep(100);
  check(!!mockU.failed && /No readable text/.test(mockU.failed), 'empty OCR result -> honest failure, no fake text', mockU.failed);
  check(!mockU.doneArgs, 'empty OCR result -> no download offered');
  // No-file path
  mockU.failed = null;
  await mod.run([], mockU);
  check(!!mockU.failed && /Add an image first/.test(mockU.failed), 'no file -> plain error');
  // No-Tesseract path: lazy load attempted with the pinned URL+SRI, fails honestly in jsdom (no network)
  delete window.Tesseract;
  mockU.failed = null; mockU.doneArgs = null;
  const loadPromise = mod.run([fakeFile], mockU);
  const timedOut = await Promise.race([loadPromise.then(() => 'done'), sleep(4000).then(() => 'timeout')]);
  const scriptEl = document.querySelector('script[src*="tesseract.js@5.1.1"]');
  check(!!scriptEl, 'without Tesseract, run() injects the lazy-load script tag');
  check(scriptEl && scriptEl.integrity === 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F', 'lazy-load script tag carries the pinned SRI', scriptEl && scriptEl.integrity);
  check(scriptEl && scriptEl.crossOrigin === 'anonymous', 'lazy-load script tag uses crossOrigin anonymous');
  if (timedOut === 'timeout') console.log('  NOTE  loadScriptOnce promise still pending in jsdom (no network, no onload/onerror) — expected in sandbox; no fake result was produced');
  check(!mockU.doneArgs, 'no fake OCR result while engine is still loading');
  check(!window.Tesseract, 'Tesseract still absent (nothing faked into place)');

  console.log('== Window errors ==');
  check(errors.length === 0, 'no window/jsdom errors', errors.slice(0, 3).join(' | '));

  console.log('\nTOTAL: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS CRASH:', e); process.exit(2); });
