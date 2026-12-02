import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const html = fs.readFileSync('/tmp/live3-home.html', 'utf-8');
const js = fs.readFileSync('/tmp/live-app.js', 'utf-8');

const errors = [];
const dom = new JSDOM(html, {
  url: 'https://xain1818.github.io/khansaab/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
});
const { window } = dom;
window.addEventListener('error', (e) => errors.push('window.onerror: ' + e.message));
try {
  window.eval(js);
} catch (e) {
  errors.push('eval threw: ' + e.message);
}
console.log('errors after eval:', errors);
console.log('__goTool type:', typeof window.__goTool);
console.log('__PAGE_SLUG:', JSON.stringify(window.__PAGE_SLUG));
const cards = window.document.querySelectorAll('#toolsGrid .card');
console.log('cards in grid:', cards.length);
const bmr = [...cards].find(c => (c.textContent||'').includes('BMR'));
console.log('BMR card found:', !!bmr);
if (bmr) {
  console.log('BMR card tag:', bmr.tagName, '| onclick attr:', bmr.getAttribute('onclick'));
  console.log('BMR card outerHTML (first 300):', bmr.outerHTML.slice(0, 300));
  const before = window.location.href;
  try {
    bmr.click();
    console.log('click dispatched, no throw');
  } catch (e) {
    console.log('click threw:', e.message);
  }
  console.log('location before:', before);
  console.log('location after click:', window.location.href);
}
console.log('errors after click:', errors);
