// Click test for the 1 Dec 2026 card-navigation fix.
// Loads the generated standalone homepage in jsdom, lets app.js render the
// grid, then clicks the BMR card exactly as a browser would and records
// whether the click throws (old bug: ReferenceError: t is not defined) and
// whether navigation to the real page was attempted.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = '/home/hatch/workspace/standalone-site/site';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const errors = [];
const navAttempts = [];
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => {
  const m = String((e && e.message) || e);
  if (m.includes('navigation')) navAttempts.push(m);
  else if (!m.includes('scrollTo')) errors.push(m); // scrollTo is a jsdom gap, not a site bug
});

const dom = await JSDOM.fromURL(BASE, {
  resources: 'usable',
  runScripts: 'dangerously',
  virtualConsole: vc,
  pretendToBeVisual: true,
});
const { window } = dom;
await new Promise((r) => setTimeout(r, 2500));
const doc = window.document;
const cards = [...doc.querySelectorAll('#toolsGrid .card')];
console.log('cards rendered by app.js:', cards.length);
const bmr = cards.find((c) => c.textContent.includes('BMR'));
console.log('BMR card tag:', bmr && bmr.tagName, '| onclick attr:', bmr && bmr.getAttribute('onclick'));
const pdf = cards.find((c) => c.textContent.includes('Compress PDF Below 100KB'));
console.log('PDF card onclick attr:', pdf && pdf.getAttribute('onclick'));

// Record what __goTool receives on a real click (wrap, don't stub the logic):
let goToolArgs = [];
const realGoTool = window.__goTool;
window.__goTool = function (slug) { goToolArgs.push(slug); return realGoTool.call(window, slug); };

// Click the BMR card the way a browser does (bubbles, cancelable).
bmr.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
console.log('after BMR click: __goTool called with:', JSON.stringify(goToolArgs));
console.log('navigation attempts:', JSON.stringify(navAttempts));
console.log('location.href after click:', window.location.href);
console.log('jsdom errors:', errors.length ? errors : 'none');

// Also click the PDF card.
goToolArgs = [];
pdf.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
console.log('after PDF click: __goTool called with:', JSON.stringify(goToolArgs));
console.log('jsdom errors:', errors.length ? errors : 'none');

// Static pre-JS cards must be real links too (no-JS fallback).
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const staticLinks = [...html.matchAll(/<a class="card" href="([^"]+)"/g)].map((m) => m[1]);
console.log('static <a class="card"> links in HTML:', staticLinks.length, '| sample:', staticLinks.slice(0, 3));

const ok = cards.length === 40 // 40 tools since 2 Dec 2026 (was 37 on 1 Dec)
  && bmr.tagName === 'ARTICLE'
  && bmr.getAttribute('onclick') === "__goTool('bmr-calculator')"
  && navAttempts.length > 0 // __goTool assigned location.href = 'bmr-calculator/'; jsdom just won't follow it
  && errors.length === 0;
console.log(ok ? 'CLICK TEST PASSED' : 'CLICK TEST FAILED');
server.close();
process.exit(ok ? 0 : 1);
