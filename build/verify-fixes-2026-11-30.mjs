// Verification for PM auto-command fixes (30 Nov 2026): weight collapse,
// duplicated Disclaimer, file-copy on calculator results.
// Runs against the regenerated standalone site (built from the artifact).
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const SITE = '/home/hatch/workspace/standalone-site/site';
const appJs = fs.readFileSync(SITE + '/assets/app.js', 'utf8');
const fails = [];
function check(c, m) { if (!c) { fails.push(m); console.log('FAIL -', m); } else console.log('ok -', m); }

async function load(rel, url) {
  let html = fs.readFileSync(SITE + '/' + rel, 'utf8');
  html = html.replace(/<script src="[^"]*assets\/app\.js"><\/script>/,
    () => `<script>${appJs.replace(/<\/script>/g, '<\\/script>')}</script>`);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail?.message || e.message)));
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => 'blob:test'; w.URL.revokeObjectURL = () => {}; } });
  await new Promise(r => setTimeout(r, 500));
  return { dom, errors };
}
const setVal = (dom, id, v) => { const el = dom.window.document.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
const runBtn = dom => { dom.window.document.getElementById('runBtn').click(); return new Promise(r => setTimeout(r, 500)); };
const noteDiv = dom => [...dom.window.document.querySelectorAll('#tControls .note')].find(n => /Disclaimer|Aviso|अस्वीकरण|免责声明|تنبيه|দায়মুক্তি|Примечание|免責|Hinweis|Avertissement|دستبرداری|Penafian|Sorumluluk reddi|Avvertenza|면책|Tuyên bố|ข้อจำกัด|Zastrzeżenie|سلب مسئولیت|பொறுப்புத் துறப்பு|నిరాకరణ|અસ્વીકરણ/.test(n.textContent));

// ---------- A) BMR page (en) ----------
{
  const { dom, errors } = await load('bmr-calculator/index.html', 'https://example.com/khansaab/bmr-calculator/');
  const d = dom.window.document, cs = dom.window.getComputedStyle;
  check(errors.length === 0, 'BMR page: no JS errors' + (errors.length ? ' -> ' + errors.join(';') : ''));
  const wt = d.getElementById('bmrWt'), sel = d.getElementById('bmrWtU');
  check(!!wt && !!sel, 'BMR weight input + unit select exist');
  check(wt.value === '80', 'BMR weight value is 80 (visible value present)');
  console.log('  weight input computed: width=' + cs(wt).width + ' flexGrow=' + cs(wt).flexGrow + ' flexShrink=' + cs(wt).flexShrink);
  console.log('  unit select computed: width=' + cs(sel).width + ' flexGrow=' + cs(sel).flexGrow + ' flexShrink=' + cs(sel).flexShrink + ' flex=' + cs(sel).flex);
  console.log('  weight row display: ' + cs(wt.parentElement).display);
  check(cs(sel).width === 'auto' && cs(sel).flexGrow === '0' && cs(sel).flexShrink === '0',
    'BMR unit select sizes to content (width:auto, flex:none) — no longer claims 100% of the row');
  check(cs(wt).flexGrow === '1', 'BMR weight input flex:1 takes remaining row width');
  check(cs(wt.parentElement).display === 'flex', 'BMR weight row is a flex row');
  // run with defaults
  setVal(dom, 'bmrAge', '30'); setVal(dom, 'bmrWt', '80'); setVal(dom, 'bmrCm', '180');
  await runBtn(dom);
  const out = d.getElementById('bmrOut').textContent;
  check(out.includes('1,780'), 'BMR Mifflin-St Jeor = 1,780 with defaults');
  check(out.includes('1,854'), 'BMR Harris-Benedict = 1,854 with defaults');
  const note = noteDiv(dom);
  check(!!note, 'BMR disclaimer note present');
  console.log('  BMR note text: ' + JSON.stringify(note.textContent));
  check((note.textContent.match(/Disclaimer:/g) || []).length === 1, 'BMR note contains "Disclaimer:" exactly once');
  check(note.textContent === 'Disclaimer: estimate for healthy adults, not medical advice; BMR is a screening estimate, not a diagnosis.',
    'BMR note exact text (single prefix)');
  const rh = d.getElementById('resultH');
  check(cs(rh).display === 'none', 'BMR result: "Your file is ready" heading hidden (display:none)');
  check(d.getElementById('status').textContent === 'Done — your result is above.', 'BMR status = "Done — your result is above."');
  check(!d.getElementById('status').textContent.includes('check the size'), 'BMR status has no "check the size, then download"');
  const dl = d.getElementById('dlBtn');
  check(dl.getAttribute('href') === 'blob:test' && dl.getAttribute('download') === 'bmr-report.txt', 'BMR .txt report download preserved (href + download attr set)');
  check(d.getElementById('resultInfo').textContent.includes('1,780'), 'BMR resultInfo mentions 1,780');
  dom.window.close();
}

// ---------- B) TDEE page (en) ----------
{
  const { dom, errors } = await load('tdee-calculator/index.html', 'https://example.com/khansaab/tdee-calculator/');
  const d = dom.window.document, cs = dom.window.getComputedStyle;
  check(errors.length === 0, 'TDEE page: no JS errors' + (errors.length ? ' -> ' + errors.join(';') : ''));
  const wt = d.getElementById('tdeeWt'), sel = d.getElementById('tdeeWtU');
  check(!!wt && !!sel, 'TDEE weight input + unit select exist');
  check(wt.value === '80', 'TDEE weight value is 80');
  check(cs(sel).width === 'auto' && cs(sel).flexGrow === '0' && cs(sel).flexShrink === '0',
    'TDEE unit select sizes to content (width:auto, flex:none)');
  check(cs(wt).flexGrow === '1', 'TDEE weight input flex:1 takes remaining row width');
  setVal(dom, 'tdeeAge', '30'); setVal(dom, 'tdeeWt', '80'); setVal(dom, 'tdeeCm', '180');
  await runBtn(dom);
  const out = d.getElementById('tdeeOut').textContent;
  check(out.includes('2,759'), 'TDEE = 2,759 with defaults (×1.55)');
  const note = noteDiv(dom);
  check(!!note, 'TDEE disclaimer note present');
  console.log('  TDEE note text: ' + JSON.stringify(note.textContent));
  check((note.textContent.match(/Disclaimer:/g) || []).length === 1, 'TDEE note contains "Disclaimer:" exactly once');
  check(note.textContent === 'Disclaimer: estimate, not medical advice.', 'TDEE note exact text (single prefix)');
  check(cs(d.getElementById('resultH')).display === 'none', 'TDEE result: "Your file is ready" heading hidden');
  check(d.getElementById('status').textContent === 'Done — your result is above.', 'TDEE status = "Done — your result is above."');
  const dl = d.getElementById('dlBtn');
  check(dl.getAttribute('href') === 'blob:test' && dl.getAttribute('download') === 'tdee-report.txt', 'TDEE .txt report download preserved');
  dom.window.close();
}

// ---------- C) Languages: es, ur, de on BMR ----------
for (const [lang, prefix] of [['es', 'Aviso:'], ['ur', 'دستبرداری:'], ['de', 'Hinweis:']]) {
  const { dom, errors } = await load('bmr-calculator/index.html', 'https://example.com/khansaab/bmr-calculator/?lang=' + lang);
  const d = dom.window.document;
  check(errors.length === 0, 'BMR page (' + lang + '): no JS errors' + (errors.length ? ' -> ' + errors.join(';') : ''));
  const note = noteDiv(dom);
  check(!!note, 'BMR disclaimer note present (' + lang + ')');
  if (note) {
    console.log('  BMR note (' + lang + '): ' + JSON.stringify(note.textContent));
    check((note.textContent.match(new RegExp(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length === 1,
      'BMR note (' + lang + ') contains "' + prefix + '" exactly once');
    check(!/Disclaimer: Disclaimer:/.test(note.textContent), 'BMR note (' + lang + ') has no doubled English prefix');
  }
  // run in this language: shell must still hide the file heading
  setVal(dom, 'bmrAge', '30'); setVal(dom, 'bmrWt', '80'); setVal(dom, 'bmrCm', '180');
  await runBtn(dom);
  check(dom.window.getComputedStyle(d.getElementById('resultH')).display === 'none', 'BMR (' + lang + ') file heading hidden after run');
  check(d.getElementById('status').textContent === 'Done — your result is above.', 'BMR (' + lang + ') status is result-appropriate');
  dom.window.close();
}

// ---------- D) Shared shell: file tool keeps file copy, calculator hides it ----------
// (direct done() calls with cur set to each tool — tests the shell branch itself)
{
  const { dom, errors } = await load('merge-2-pdf-files-online-free-without-signup/index.html', 'https://example.com/khansaab/merge-2-pdf-files-online-free-without-signup/');
  const w = dom.window, d = w.document, cs = w.getComputedStyle;
  check(errors.length === 0, 'merge-pdf page: no JS errors');
  const reg = w.TOOL_REGISTRY;
  const calcSlugs = reg.filter(t => t.cat === 'calc').map(t => t.slug);
  console.log('  tools with cat=calc: ' + JSON.stringify(calcSlugs));
  check(JSON.stringify(calcSlugs.slice().sort()) === JSON.stringify(['bmr-calculator', 'loan-emi-calculator-monthly-payment-online-free', 'paycheck-calculator', 'percentage-decrease-calculator-online-free', 'tdee-calculator'].sort()),
    'exactly the 5 calculators are cat=calc (loan-emi, percentage-decrease, paycheck, bmr, tdee)');
  const mergeTool = reg.find(t => t.slug === 'merge-2-pdf-files-online-free-without-signup');
  const bmrTool = reg.find(t => t.slug === 'bmr-calculator');
  check(!!mergeTool && !!bmrTool, 'registry entries found for merge-pdf and bmr');
  // file tool branch
  w.cur = mergeTool;
  w.SharedUtils.done(new w.Blob(['x'], { type: 'application/pdf' }), 'merged.pdf', 'test info');
  check(cs(d.getElementById('resultH')).display !== 'none', 'file tool: "Your file is ready" heading VISIBLE');
  check(d.getElementById('resultH').textContent === 'Your file is ready', 'file tool: heading text is "Your file is ready"');
  check(d.getElementById('status').textContent === 'Done — check the size, then download.', 'file tool: status is "Done — check the size, then download."');
  check(d.getElementById('dlBtn').getAttribute('download') === 'merged.pdf', 'file tool: download button wired to merged.pdf');
  // calculator branch
  w.cur = bmrTool;
  w.SharedUtils.done(new w.Blob(['x'], { type: 'text/plain' }), 'bmr-report.txt', 'test info');
  check(cs(d.getElementById('resultH')).display === 'none', 'calculator (direct done): heading hidden');
  check(d.getElementById('status').textContent === 'Done — your result is above.', 'calculator (direct done): status is result-appropriate');
  check(d.getElementById('dlBtn').getAttribute('download') === 'bmr-report.txt', 'calculator (direct done): report download still wired');
  // back to a file tool: heading must come back
  w.cur = mergeTool;
  w.SharedUtils.done(new w.Blob(['x'], { type: 'application/pdf' }), 'merged.pdf', 'test info');
  check(cs(d.getElementById('resultH')).display !== 'none', 'file tool after calculator: heading restored');
  dom.window.close();
}

// ---------- E) Regression spot-checks + full 34-tool flex-row audit ----------
// Structural audit: every flex row that holds BOTH a number/text input AND a
// select is a collapse candidate (global .controls select{width:100%} rule).
// Fixed rows must carry width:auto on the select's inline style.
const ALL_SLUGS = ["compress-pdf-below-100kb-for-email","merge-2-pdf-files-online-free-without-signup","jpg-to-pdf-in-a4-size-for-printing","convert-scanned-pdf-to-word-online-free","extract-specific-pages-from-pdf-online-free","compress-image-to-100kb-for-job-application","passport-size-photo-35x45-mm-online-free","convert-bank-statement-pdf-to-excel-online","unlock-pdf-without-password-online-free","rotate-pdf-pages-and-save-online-free","reduce-pdf-size-below-500kb-online-free","word-to-pdf-for-job-application-online-free","convert-pdf-table-to-excel-online-free","compress-pdf-to-200kb-for-job-application","convert-pdf-to-jpg-300-dpi-online-free","heic-to-jpg-converter-online-free-no-signup","extract-text-from-scanned-pdf-online-free","add-page-numbers-to-pdf-online-free","protect-pdf-with-password-online-free","convert-handwritten-pdf-to-word-online","webp-to-jpg-converter-online-free-no-signup","delete-pages-from-pdf-online-free-no-signup","sign-pdf-online-free-no-signup","redact-pdf-online-free-no-signup","convert-pdf-to-powerpoint-online-free","compress-png-to-100kb-online-free","resize-image-for-instagram-post-online-free","remove-duplicate-lines-online-free-no-signup","character-counter-online-free-no-signup","loan-emi-calculator-monthly-payment-online-free","percentage-decrease-calculator-online-free","paycheck-calculator","bmr-calculator","tdee-calculator"];
{
  let rowsFound = 0, rowsFixed = 0;
  for (const slug of ALL_SLUGS) {
    const { dom, errors } = await load(slug + '/index.html', 'https://example.com/khansaab/' + slug + '/');
    const d = dom.window.document;
    if (errors.length) fails.push(slug + ': JS errors on load: ' + errors.join(';'));
    // flex rows inside the controls: spans (and labels) with display:flex in inline style
    const flexRows = [...d.querySelectorAll('#tControls span[style*="display:flex"], #tControls label[style*="display:flex"]')];
    for (const row of flexRows) {
      const inputs = row.querySelectorAll('input');
      const selects = row.querySelectorAll('select');
      if (inputs.length && selects.length) {
        rowsFound++;
        const fixed = [...selects].every(s => (s.getAttribute('style') || '').includes('width:auto'));
        if (fixed) rowsFixed++;
        else fails.push(slug + ': UNFIXED input+select flex row: ' + row.outerHTML.slice(0, 200));
      }
    }
    dom.window.close();
  }
  console.log('  input+select flex rows found across 34 tools: ' + rowsFound + ', fixed (width:auto): ' + rowsFixed);
  check(rowsFound === 2 && rowsFixed === 2, 'audit: exactly 2 input+select flex rows in all 34 tools (BMR + TDEE weight rows), both fixed');
}

// per-tool run checks
for (const [slug, setup] of [
  ['loan-emi-calculator-monthly-payment-online-free', null],
  ['paycheck-calculator', null],
  ['percentage-decrease-calculator-online-free', [['pdOld', '250'], ['pdNew', '200']]],
  ['merge-2-pdf-files-online-free-without-signup', 'filetool'],
]) {
  const { dom, errors } = await load(slug + '/index.html', 'https://example.com/khansaab/' + slug + '/');
  const d = dom.window.document, cs = dom.window.getComputedStyle;
  check(errors.length === 0, slug + ': no JS errors on load' + (errors.length ? ' -> ' + errors.join(';') : ''));
  if (setup === 'filetool') {
    check(!!d.getElementById('drop'), slug + ': file tool has a drop zone (no number controls expected)');
    check(d.querySelectorAll('#tControls input').length === 0, slug + ': file tool has no number inputs (nothing to collapse)');
    dom.window.close();
    continue;
  }
  const ctrls = [...d.querySelectorAll('#tControls input, #tControls select')];
  check(ctrls.length > 0, slug + ': controls render (' + ctrls.length + ' inputs/selects)');
  if (setup) setup.forEach(([id, v]) => setVal(dom, id, v));
  await runBtn(dom);
  await new Promise(r => setTimeout(r, 300));
  check(errors.length === 0, slug + ': no JS errors after run');
  check(cs(d.getElementById('resultH')).display === 'none', slug + ': calculator heading hidden after run');
  check(d.getElementById('status').textContent === 'Done — your result is above.', slug + ': calculator status is result-appropriate');
  const note = noteDiv(dom);
  if (note) check(!/Disclaimer: Disclaimer:/.test(note.textContent), slug + ': no doubled disclaimer' + (slug.startsWith('paycheck') ? ' (paycheck note: ' + JSON.stringify(note.textContent.slice(0, 60)) + ')' : ''));
  dom.window.close();
}

// ---------- F) Homepage H1 + BMR/TDEE titles ----------
{
  const { dom, errors } = await load('index.html', 'https://example.com/khansaab/');
  const d = dom.window.document;
  const h1 = d.querySelector('h1');
  check(!!h1 && h1.textContent.trim() === 'Every free online tool you need, in one place', 'homepage H1 exactly "Every free online tool you need, in one place"');
  check(errors.length === 0, 'homepage: no JS errors');
  dom.window.close();
  const bmrTitle = fs.readFileSync(SITE + '/bmr-calculator/index.html', 'utf8').match(/<title>([^<]*)<\/title>/)[1];
  const tdeeTitle = fs.readFileSync(SITE + '/tdee-calculator/index.html', 'utf8').match(/<title>([^<]*)<\/title>/)[1];
  check(bmrTitle === 'BMR Calculator — ToolForgeHub', 'BMR title unchanged: ' + bmrTitle);
  check(tdeeTitle === 'TDEE Calculator — ToolForgeHub', 'TDEE title unchanged: ' + tdeeTitle);
  const siteText = fs.readFileSync(SITE + '/assets/app.js', 'utf8');
  check(!siteText.includes('Free online PDF'), 'no "Free online PDF" keyword H1 anywhere in app.js');
}

if (fails.length) { console.log('\n' + fails.length + ' FAILURE(S):\n' + fails.join('\n')); process.exit(1); }
console.log('\nALL VERIFICATION CHECKS PASSED');
process.exit(0);
