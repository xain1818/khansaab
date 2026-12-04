// Verify the 7 Tester fixes (4 Dec 2026) against the REBUILT standalone site.
// jsdom: real DOM, real script execution. Run: node verify-fixes-2026-12-04.mjs
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

const SITE = '/home/hatch/workspace/standalone-site/site';
const fails = [];
const passes = [];
function check(cond, msg) { (cond ? passes : fails).push(msg); }

const appJs = fs.readFileSync(path.join(SITE, 'assets', 'app.js'), 'utf8');

async function render(relPath, url) {
  const html = fs.readFileSync(path.join(SITE, relPath), 'utf8');
  const inlined = html.replace(/<script src="[^"]*assets\/app\.js"><\/script>/,
    () => `<script>${appJs.replace(/<\/script>/g, '<\\/script>')}</script>`);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push('jsdomError: ' + (e.detail?.message || e.message || e)));
  vc.on('error', (e) => errors.push('console.error: ' + e));
  const dom = new JSDOM(inlined, {
    url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.print = () => { window.__printed = true; };
      window.URL.createObjectURL = () => 'blob:fake';
      window.URL.revokeObjectURL = () => {};
    },
  });
  await new Promise(r => setTimeout(r, 400));
  return { dom, errors };
}
const text = (doc, sel) => doc.querySelector(sel)?.textContent.trim() ?? null;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function runTool(dir, url, fill) {
  const { dom, errors } = await render(dir + '/index.html', url);
  const doc = dom.window.document;
  check(errors.length === 0, dir + ' JS errors: ' + errors.join(' | '));
  for (const [id, v] of Object.entries(fill)) {
    const el = doc.querySelector('#' + id);
    if (!el) { fails.push(dir + ': input #' + id + ' missing'); continue; }
    el.value = v;
    el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  }
  doc.querySelector('#runBtn').click();
  await sleep(600);
  return { dom, doc, errors };
}
function buttons(doc, outSel) {
  const out = doc.querySelector(outSel);
  if (!out) return { html: '', copy: false, share: false, print: false };
  const h = out.innerHTML;
  return { html: h, copy: h.includes('Copy result'), share: h.includes('Share tool link'), print: h.includes('Print result') };
}

// ---- T8: Spanish homepage chrome ----
{
  const { dom, errors } = await render('index.html', 'https://example.com/khansaab/?lang=es');
  const doc = dom.window.document;
  check(errors.length === 0, 'es homepage JS errors: ' + errors.join(' | '));
  check(text(doc, '#catFilterLabel') === 'Filtrar por categoría:', 'T8 es filter label: ' + JSON.stringify(text(doc, '#catFilterLabel')));
  check(text(doc, '#clearFilters') === 'Limpiar todo', 'T8 es Clear all: ' + JSON.stringify(text(doc, '#clearFilters')));
  check(text(doc, '#sec2H') === 'Creado en torno a búsquedas reales, no a palabras clave genéricas', 'T8 es sec2H: ' + JSON.stringify(text(doc, '#sec2H')));
  check(text(doc, '#sec3H') === 'Creado para crecer: un módulo por herramienta', 'T8 es sec3H: ' + JSON.stringify(text(doc, '#sec3H')));
  const cards = [...doc.querySelectorAll('#view-home .card h3')].map(e => e.textContent);
  check(cards.includes('Calculadora de Sueldo Neto'), 'T8 es paycheck card translated');
  dom.window.close();
}
// ---- T8/I11: Chinese homepage — tools 17-19 titles translated (T1719) ----
{
  const { dom, errors } = await render('index.html', 'https://example.com/khansaab/?lang=zh');
  const doc = dom.window.document;
  check(errors.length === 0, 'zh homepage JS errors: ' + errors.join(' | '));
  const cards = [...doc.querySelectorAll('#view-home .card h3')].map(e => e.textContent);
  check(cards.includes('在线免费提取扫描 PDF 中的文字'), 'I11 zh extract-text title translated');
  check(cards.includes('在线免费给 PDF 添加页码'), 'I11 zh add-page-numbers title translated');
  check(cards.includes('在线免费给 PDF 设置密码保护'), 'I11 zh protect-pdf title translated');
  check(text(doc, '#catFilterLabel') === '按类别筛选：', 'T8 zh filter label: ' + JSON.stringify(text(doc, '#catFilterLabel')));
  dom.window.close();
}
// ---- C1b: static counts already verified by verify.mjs; confirm runtime labels ----
{
  const { dom } = await render('index.html', 'https://example.com/khansaab/');
  const doc = dom.window.document;
  const labels = [...doc.querySelectorAll('.catOptText')].map(e => e.textContent);
  check(labels.includes('Image tools (7)'), 'C1b runtime Image label: ' + JSON.stringify(labels));
  check(labels.includes('Calculators (14)'), 'C1b runtime Calculators label: ' + JSON.stringify(labels));
  dom.window.close();
}
// ---- R4: final-grade page H1/title, no colon; Copy present, Print absent ----
{
  const { dom, doc } = await runTool('final-grade-calculator-what-do-i-need-on-final-exam',
    'https://example.com/khansaab/final-grade-calculator-what-do-i-need-on-final-exam/',
    { fgCur: '88', fgWeight: '25', fgTarget: '90' });
  check(text(doc, '#tTitle') === 'Final Grade Calculator What Do I Need on Final Exam', 'R4 H1: ' + JSON.stringify(text(doc, '#tTitle')));
  check(!text(doc, '#tTitle').includes(':'), 'R4 H1 must not contain a colon');
  check(doc.querySelector('title').textContent.includes('Final Grade Calculator What Do I Need'), 'R4 <title> must contain the exact phrase');
  const out = text(doc, '#fgOut') || '';
  check(out.includes('96'), 'final-grade maths still 96%: ' + JSON.stringify(out.slice(0, 120)));
  const b = buttons(doc, '#fgOut');
  check(b.copy && b.share, 'final-grade Copy+Share present (copy=' + b.copy + ' share=' + b.share + ')');
  check(!b.print, 'final-grade must NOT show Print (not a loan/salary/payoff result)');
  dom.window.close();
}
// ---- F-COPY2 + F-SHARE + F-PRINT: the 3 fixed calculators ----
{
  const { dom, doc } = await runTool('salary-calculator-take-home-pay-uk',
    'https://example.com/khansaab/salary-calculator-take-home-pay-uk/', { ukSal: '30000' });
  const out = text(doc, '#ukOut') || '';
  check(out.includes('Take-home pay per month'), 'salary output renders: ' + JSON.stringify(out.slice(0, 100)));
  check(out.includes('£2,') || out.includes('£'), 'salary output has £ amounts');
  const b = buttons(doc, '#ukOut');
  check(b.copy && b.share && b.print, 'salary Copy+Share+Print present (copy=' + b.copy + ' share=' + b.share + ' print=' + b.print + ')');
  check((dom.window.TFH_RESULT_TEXT || {})['salary-take-home-uk']?.includes('TAKE-HOME PAY'), 'salary TFH_RESULT_TEXT set');
  // click Share -> clipboard fallback marks the button Copied
  const shareBtn = [...doc.querySelectorAll('#ukOut .sbtn')].find(x => x.textContent === 'Share tool link');
  shareBtn.click();
  await sleep(100);
  check(shareBtn.textContent === 'Copied ✓', 'salary Share click copies link (button shows Copied ✓): ' + JSON.stringify(shareBtn.textContent));
  const printBtn = [...doc.querySelectorAll('#ukOut .sbtn')].find(x => x.textContent === 'Print result');
  printBtn.click();
  check(dom.window.__printed === true, 'salary Print click calls window.print()');
  dom.window.close();
}
{
  const { dom, doc } = await runTool('simple-interest-calculator',
    'https://example.com/khansaab/simple-interest-calculator/', { siP: '10000', siR: '5', siT: '3', siI: '' });
  const out = text(doc, '#siOut') || '';
  check(out.includes('$1,500.00') && out.includes('$11,500.00'), 'simple-interest maths I=$1,500 total=$11,500: ' + JSON.stringify(out.slice(0, 140)));
  const b = buttons(doc, '#siOut');
  check(b.copy && b.share && b.print, 'simple-interest Copy+Share+Print present (copy=' + b.copy + ' share=' + b.share + ' print=' + b.print + ')');
  check((dom.window.TFH_RESULT_TEXT || {})['simple-interest']?.includes('SIMPLE INTEREST'), 'simple-interest TFH_RESULT_TEXT set');
  dom.window.close();
}
{
  const { dom, doc } = await runTool('credit-card-payoff-calculator',
    'https://example.com/khansaab/credit-card-payoff-calculator/', { ccBal: '5000', ccApr: '22', ccPay: '200', ccExtra: '0' });
  const out = text(doc, '#ccOut') || '';
  check(out.includes('34 months'), 'credit-card maths 34 months: ' + JSON.stringify(out.slice(0, 140)));
  check(out.includes('$1,749.88'), 'credit-card maths $1,749.88 interest');
  const b = buttons(doc, '#ccOut');
  check(b.copy && b.share && b.print, 'credit-card Copy+Share+Print present (copy=' + b.copy + ' share=' + b.share + ' print=' + b.print + ')');
  check((dom.window.TFH_RESULT_TEXT || {})['credit-card-payoff']?.includes('CREDIT CARD PAYOFF'), 'credit-card TFH_RESULT_TEXT set');
  dom.window.close();
}
// ---- F-PRINT scope: retirement shows Copy+Share but NO Print ----
{
  const { dom, doc } = await runTool('retirement-calculator',
    'https://example.com/khansaab/retirement-calculator/',
    { rtAge: '30', rtRetire: '65', rtSavings: '20000', rtMonthly: '500', rtReturn: '5', rtInflation: '2', rtSpending: '40000' });
  const b = buttons(doc, '#rtOut');
  check(b.copy && b.share, 'retirement Copy+Share present');
  check(!b.print, 'retirement must NOT show Print');
  dom.window.close();
}

console.log('PASSES (' + passes.length + '):\n' + passes.map(p => ' - ' + p).join('\n'));
if (fails.length) {
  console.log('\nFAILURES (' + fails.length + '):\n' + fails.map(f => ' - ' + f).join('\n'));
  process.exit(1);
}
console.log('\nALL FIX VERIFICATIONS PASSED');
