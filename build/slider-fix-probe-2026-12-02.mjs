import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const SITE = '/home/hatch/workspace/standalone-site/site';
let pass = 0, fail = 0;
function check(name, cond, detail) {
  console.log((cond ? 'PASS' : 'FAIL') + ' | ' + name + (detail !== undefined ? ' | ' + detail : ''));
  cond ? pass++ : fail++;
}

async function loadTool(slug) {
  const html = fs.readFileSync(`${SITE}/${slug}/index.html`, 'utf-8');
  const js = fs.readFileSync(`${SITE}/assets/app.js`, 'utf-8');
  const dom = new JSDOM(html, { url: `https://xain1818.github.io/khansaab/${slug}/`, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:fake';
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  window.eval(js);
  await new Promise(r => setTimeout(r, 50));
  return { window, document: window.document, errors, dom };
}

// --- 1. Simple interest: typed 3 years must calculate from exactly 3 ---
{
  const { window, document, errors, dom } = await loadTool('simple-interest-calculator');
  const d = document;
  d.getElementById('siP').value = '10000';
  d.getElementById('siR').value = '5';
  d.getElementById('siT').value = '3';
  d.getElementById('siI').value = '';
  d.getElementById('runBtn').click();
  await new Promise(r => setTimeout(r, 150));
  const out = d.getElementById('siOut').textContent.replace(/\s+/g, ' ');
  check('SI typed 3y: interest $1,500.00', out.includes('$1,500.00'), out.slice(0, 160));
  check('SI typed 3y: total $11,500.00', out.includes('$11,500.00'));
  check('SI field still exactly "3" after Calculate', d.getElementById('siT').value === '3', 'siT=' + d.getElementById('siT').value);
  check('SI no JS errors', errors.length === 0, errors.join(';'));
  // wheel guard: focus the input, fire wheel over it -> must blur, value untouched
  const siT = d.getElementById('siT');
  siT.focus();
  siT.dispatchEvent(new window.WheelEvent('wheel', { bubbles: true, cancelable: true }));
  check('SI wheel over focused input blurs it', document.activeElement !== siT, 'active=' + (document.activeElement && document.activeElement.id));
  check('SI value still "3" after wheel', siT.value === '3', 'siT=' + siT.value);
  // float-dust defence: corrupted value arriving must be rounded clean (2.9 -> $1,450.00, no dust)
  siT.value = '2.9000000953674316';
  d.getElementById('runBtn').click();
  await new Promise(r => setTimeout(r, 150));
  const out2 = d.getElementById('siOut').textContent.replace(/\s+/g, ' ');
  check('SI dust value rounds clean to $1,450.00 (no 2.9000000953 in output)', out2.includes('$1,450.00') && !out2.includes('2.9000000953'), out2.slice(0, 120));
  dom.window.close();
}

// --- 2. Credit card payoff: typed $150 must calculate from exactly $150 ---
{
  const { window, document, errors, dom } = await loadTool('credit-card-payoff-calculator');
  const d = document;
  d.getElementById('ccBal').value = '5000';
  d.getElementById('ccApr').value = '22';
  d.getElementById('ccPay').value = '150';
  d.getElementById('ccExtra').value = '';
  d.getElementById('runBtn').click();
  await new Promise(r => setTimeout(r, 150));
  const out = d.getElementById('ccOut').textContent.replace(/\s+/g, ' ');
  check('CC typed $150: 52 months', out.includes('52 months'), out.slice(0, 200));
  check('CC typed $150: interest $2,798.05', out.includes('$2,798.05'));
  check('CC field still exactly "150" after Calculate', d.getElementById('ccPay').value === '150', 'ccPay=' + d.getElementById('ccPay').value);
  check('CC no JS errors', errors.length === 0, errors.join(';'));
  const ccPay = d.getElementById('ccPay');
  ccPay.focus();
  ccPay.dispatchEvent(new window.WheelEvent('wheel', { bubbles: true, cancelable: true }));
  check('CC wheel over focused input blurs it', document.activeElement !== ccPay);
  check('CC value still "150" after wheel', ccPay.value === '150', 'ccPay=' + ccPay.value);
  dom.window.close();
}

// --- 3. Regression: loan EMI + BMR still exact ---
{
  const { document, errors, dom } = await loadTool('loan-emi-calculator-monthly-payment-online-free');
  const d = document;
  d.getElementById('emiAmt').value = '100000';
  d.getElementById('emiRate').value = '10';
  d.getElementById('emiTerm').value = '12';
  d.getElementById('emiUnit').value = 'months'; // default unit is years; the 1 Dec live test used 12 MONTHS
  d.getElementById('runBtn').click();
  await new Promise(r => setTimeout(r, 150));
  const out = d.getElementById('resultBox').textContent.replace(/\s+/g, ' ');
  check('EMI regression: $8,791.59', out.includes('8,791.59'), out.slice(0, 160));
  check('EMI no JS errors', errors.length === 0, errors.join(';'));
  dom.window.close();
}
{
  const { document, errors, dom } = await loadTool('bmr-calculator');
  const d = document;
  d.getElementById('runBtn').click();
  await new Promise(r => setTimeout(r, 150));
  const out = d.getElementById('resultBox').textContent.replace(/\s+/g, ' ');
  check('BMR regression: 1,780', out.includes('1,780'), out.slice(0, 160));
  check('BMR no JS errors', errors.length === 0, errors.join(';'));
  dom.window.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
