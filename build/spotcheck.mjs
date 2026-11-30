// Interactive spot-checks: calculator math, placeholder animation, category filter.
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const SITE = '/home/hatch/workspace/standalone-site/site';
const appJs = fs.readFileSync(SITE + '/assets/app.js', 'utf8');
const fails = [];
function check(c, m) { if (!c) fails.push(m); else console.log('ok -', m); }

async function load(rel, url) {
  const html = fs.readFileSync(SITE + '/' + rel, 'utf8');
  const inlined = html.replace(/<script src="[^"]*assets\/app\.js"><\/script>/,
    () => `<script>${appJs.replace(/<\/script>/g, '<\\/script>')}</script>`);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail?.message || e.message)));
  const dom = new JSDOM(inlined, { url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.scrollTo = () => {}; } });
  await new Promise(r => setTimeout(r, 400));
  return { dom, errors };
}

// 1) BMR calculator: 30y male, 80kg, 180cm -> Mifflin-St Jeor = 10*80+6.25*180-5*30+5 = 1780
{
  const { dom, errors } = await load('bmr-calculator/index.html', 'https://example.com/khansaab/bmr-calculator/');
  const doc = dom.window.document;
  check(errors.length === 0, 'BMR page: no JS errors');
  const inputs = [...doc.querySelectorAll('#tControls input, #tControls select')];
  console.log('  BMR controls:', inputs.map(i => i.id || i.name || i.type).join(', '));
  // find numeric inputs and set them by order: age, weight, height (inspect labels)
  const labels = [...doc.querySelectorAll('#tControls label')].map(l => l.textContent.trim());
  console.log('  BMR labels:', JSON.stringify(labels));
  dom.window.close();
}

// 2) Homepage: placeholder animator types, category filter works
{
  const { dom, errors } = await load('index.html', 'https://example.com/khansaab/');
  const doc = dom.window.document;
  const search = doc.querySelector('#search');
  check(errors.length === 0, 'homepage: no JS errors');
  await new Promise(r => setTimeout(r, 2500));
  const ph = search.getAttribute('placeholder') || '';
  console.log('  placeholder after 2.5s:', JSON.stringify(ph));
  check(ph.length > 3, 'placeholder animator is typing tool names');
  // tick Calculators only -> 5 cards
  const boxes = [...doc.querySelectorAll('.catOpt input')];
  console.log('  checkboxes:', boxes.map(b => b.value || b.getAttribute('value')).join(', '));
  const calcBox = boxes.find(b => (b.closest('label')?.textContent || '').includes('Calculator'));
  if (calcBox) {
    calcBox.checked = true;
    calcBox.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 200));
    const cards = doc.querySelectorAll('#view-home .card').length;
    console.log('  cards with Calculators ticked:', cards);
    check(cards === 5, 'category filter shows exactly 5 calculator cards');
  } else { fails.push('calculator checkbox not found'); }
  // search "bmr" with no filters
  boxes.forEach(b => { b.checked = false; b.dispatchEvent(new dom.window.Event('change', { bubbles: true })); });
  search.value = 'bmr';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 200));
  console.log('  cards for search "bmr":', doc.querySelectorAll('#view-home .card').length);
  dom.window.close();
}

if (fails.length) { console.log('\nFAILURES:\n' + fails.join('\n')); process.exit(1); }
console.log('\nSPOT CHECKS DONE');
