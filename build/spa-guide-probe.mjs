// 2 Dec 2026 (placement fix): the "What to enter" guide must render in
// #tGuide immediately below the tool panel, BEFORE the "How to use" steps
// — NOT inside #tHowto (About section). Checks rendered DOM order on the
// SPA way (hash routing) for the salary tool and a file tool.
import {JSDOM} from 'jsdom';
import fs from 'node:fs';
const dir = '/home/hatch/workspace/standalone-site/site';
const html = fs.readFileSync(dir + '/index.html', 'utf8');
const dom = new JSDOM(html, {url: 'https://xain1818.github.io/khansaab/', runScripts: 'outside-only', pretendToBeVisual: true});
const {window} = dom;
window.eval(fs.readFileSync(dir + '/assets/app.js', 'utf8'));
const F = 4; // Node.DOCUMENT_POSITION_FOLLOWING
function checkOrder(label) {
  const doc = window.document;
  const panel = doc.querySelector('.toolPanel');
  const guide = doc.querySelector('#tGuide .enterGuide');
  const stepsH = doc.querySelector('#tHowtoH');
  const aboutH = doc.querySelector('#tAboutH');
  console.log(label, 'guide present:', !!guide);
  if (guide) {
    console.log(label, 'after tool panel:', !!(panel && (panel.compareDocumentPosition(guide) & F)));
    console.log(label, 'before How-to-use steps:', !!(stepsH && (guide.compareDocumentPosition(stepsH) & F)));
    console.log(label, 'before About:', !!(aboutH && (guide.compareDocumentPosition(aboutH) & F)));
    console.log(label, 'fields:', JSON.stringify([...guide.querySelectorAll('dt')].map(e => e.textContent)));
    console.log(label, 'no-Plan-3 note:', guide.textContent.includes('There is no Plan 3'));
  }
  console.log(label, 'guide inside #tHowto (must be false):', !!doc.querySelector('#tHowto .enterGuide'));
}
// open the salary tool the SPA way
window.location.hash = '#/salary-calculator-take-home-pay-uk';
window.dispatchEvent(new window.Event('hashchange'));
checkOrder('SPA salary:');
// a file-only tool via SPA: merge-pdf should get the fileGuide fallback
window.location.hash = '#/merge-2-pdf-files-online-free-without-signup';
window.dispatchEvent(new window.Event('hashchange'));
checkOrder('SPA merge-pdf:');
