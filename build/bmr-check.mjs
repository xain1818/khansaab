// BMR end-to-end math check in jsdom.
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const SITE = '/home/hatch/workspace/standalone-site/site';
const appJs = fs.readFileSync(SITE + '/assets/app.js', 'utf8');
let html = fs.readFileSync(SITE + '/bmr-calculator/index.html', 'utf8');
html = html.replace(/<script src="[^"]*assets\/app\.js"><\/script>/,
  () => `<script>${appJs.replace(/<\/script>/g, '<\\/script>')}</script>`);
const vc = new VirtualConsole();
vc.on('jsdomError', e => console.log('ERR', e.detail?.message || e.message));
const dom = new JSDOM(html, { url: 'https://example.com/khansaab/bmr-calculator/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => 'blob:test'; w.URL.revokeObjectURL = () => {}; } });
await new Promise(r => setTimeout(r, 400));
const d = dom.window.document;
const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
set('bmrAge', '30'); set('bmrWt', '80'); set('bmrCm', '180');
d.getElementById('runBtn').click();
await new Promise(r => setTimeout(r, 500));
console.log('resultBox class:', d.getElementById('resultBox').className);
console.log('resultInfo:', d.getElementById('resultInfo')?.textContent);
console.log('status:', d.getElementById('status').textContent);
console.log('resultBox HTML snippet:', d.getElementById('resultBox').innerHTML.slice(0, 600));
dom.window.close();
process.exit(0);
