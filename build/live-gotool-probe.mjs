import { JSDOM } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync('/tmp/live3-home.html', 'utf-8');
const js = fs.readFileSync('/tmp/live-app.js', 'utf-8');
const dom = new JSDOM(html, { url: 'https://xain1818.github.io/khansaab/', runScripts: 'outside-only', pretendToBeVisual: true });
const { window } = dom;
window.eval(js);
console.log('after eval, location:', window.location.href);
// 1) direct call
window.__goTool('bmr-calculator');
console.log('after direct __goTool call, location:', window.location.href);
// 2) manual assignment — what does jsdom do?
window.location.href = 'https://xain1818.github.io/khansaab/bmr-calculator/';
console.log('after manual location.href set, location:', window.location.href);
// 3) inspect the function source
console.log('__goTool source:', String(window.__goTool).slice(0, 500));
process.exit(0);
