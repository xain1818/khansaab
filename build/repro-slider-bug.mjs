import { JSDOM } from 'jsdom';
import fs from 'node:fs';

async function probe(pageFile, url, setup, readBack) {
  const html = fs.readFileSync(pageFile, 'utf-8');
  const js = fs.readFileSync('/tmp/live-app-2dec.js', 'utf-8');
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  window.eval(js);
  await new Promise(r => setTimeout(r, 50));
  setup(window);
  const btn = window.document.getElementById('runBtn');
  btn.click();
  await new Promise(r => setTimeout(r, 100));
  console.log('---', url);
  console.log('field values after Calculate:', JSON.stringify(readBack(window)));
  console.log('result text:', (window.document.getElementById('resultBox')?.textContent || '').replace(/\s+/g, ' ').slice(0, 400));
  console.log('status:', window.document.getElementById('status')?.textContent);
  console.log('errors:', errors);
  dom.window.close();
}

await probe('/tmp/live-si.html', 'https://xain1818.github.io/khansaab/simple-interest-calculator/', (w) => {
  const d = w.document;
  d.getElementById('siP').value = '10000';
  d.getElementById('siR').value = '5';
  d.getElementById('siT').value = '3';
  d.getElementById('siI').value = '';
  console.log('before click siT =', d.getElementById('siT').value);
}, (w) => ({ siP: w.document.getElementById('siP').value, siR: w.document.getElementById('siR').value, siT: w.document.getElementById('siT').value, siI: w.document.getElementById('siI').value }));

await probe('/tmp/live-cc.html', 'https://xain1818.github.io/khansaab/credit-card-payoff-calculator/', (w) => {
  const d = w.document;
  d.getElementById('ccBal').value = '5000';
  d.getElementById('ccApr').value = '22';
  d.getElementById('ccPay').value = '150';
  d.getElementById('ccExtra').value = '';
  console.log('before click ccPay =', d.getElementById('ccPay').value);
}, (w) => ({ ccBal: w.document.getElementById('ccBal').value, ccApr: w.document.getElementById('ccApr').value, ccPay: w.document.getElementById('ccPay').value, ccExtra: w.document.getElementById('ccExtra').value }));
process.exit(0);
