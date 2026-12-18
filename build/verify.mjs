// Verification for the standalone build. Run: node verify.mjs
// Checks: app.js parses; every page exists with correct title/meta/H1/canonical;
// no hash links remain; sitemap/robots correct; and (jsdom) each page actually
// renders the right view with the right tool content and no console errors.
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

const SITE = '/home/hatch/workspace/standalone-site/site';
const fails = [];
const notes = [];
function check(cond, msg) { if (!cond) fails.push(msg); }

// 12 Dec 2026: app JS is split into ordered assets/app-N.js parts (~1.4MB
// each) so no file approaches the ~5.14MB GitHub push limit (HTTP 413).
const appPartNames = fs.readdirSync(path.join(SITE, 'assets'))
  .filter(f => /^app-\d+\.js$/.test(f))
  .sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
check(appPartNames.length >= 1, 'expected app-N.js part(s), got ' + appPartNames.length);
check(!fs.existsSync(path.join(SITE, 'assets', 'app.js')), 'assets/app.js must not exist (split into app-N.js parts)');
const appParts = appPartNames.map(f => fs.readFileSync(path.join(SITE, 'assets', f), 'utf8'));
appPartNames.forEach((f, i) => {
  const bytes = Buffer.byteLength(appParts[i]);
  check(bytes < 4500000, f + ' too large for GitHub push: ' + bytes + ' bytes');
  notes.push(f + ': ' + (bytes / 1048576).toFixed(2) + 'MB');
});
const appJs = appParts.join('');
// Stage A (13 Dec 2026): translations split into assets/lang/<code>.js,
// loaded only when that language is chosen. English core must stay light;
// every non-English language must have exactly one file, push-safe, with
// its completion marker, and no hash links left in translated text.
const LANGS = ['en','es','hi','zh','ar','pt','bn','ru','ja','de','fr','ur','id','tr','it','nl','ko','vi','th','pl','fa','ta','te','mr','gu'];
const NON_EN_LANGS = LANGS.filter(l => l !== 'en');
const langDir = path.join(SITE, 'assets', 'lang');
check(fs.existsSync(langDir), 'assets/lang/ missing (Stage A language split)');
const langFileNames = fs.existsSync(langDir) ? fs.readdirSync(langDir).sort() : [];
check(JSON.stringify(langFileNames) === JSON.stringify(NON_EN_LANGS.map(l => l + '.js').sort()),
  'assets/lang must contain exactly the 24 non-English files, got ' + langFileNames.join(','));
const langCode = {};
for (const l of NON_EN_LANGS) {
  const f = path.join(langDir, l + '.js');
  if (!fs.existsSync(f)) continue;
  langCode[l] = fs.readFileSync(f, 'utf8');
  const bytes = Buffer.byteLength(langCode[l]);
  check(bytes < 4500000, 'lang/' + l + '.js too large for GitHub push: ' + bytes);
  check(bytes > 50000, 'lang/' + l + '.js suspiciously small: ' + bytes);
  check(langCode[l].includes('window.__TFH_LANG_FILE="' + l + '"'), 'lang/' + l + '.js missing completion marker');
  check(!langCode[l].includes('href="#/'), 'lang/' + l + '.js still contains hash links');
  check(!langCode[l].includes('href=\\"#/'), 'lang/' + l + '.js still contains escaped hash links');
  try { new Function(langCode[l]); } catch (e) { check(false, 'lang/' + l + '.js does not parse: ' + e.message); }
}
const coreBytes = appParts.reduce((a, c) => a + Buffer.byteLength(c), 0);
notes.push('English core JS: ' + coreBytes + ' bytes raw (Stage A+B; was ~6.87MB with all languages, 2.72MB before Stage B)');
/* Stage B done 17 Dec 2026: per-tool modules live in assets/tool/<slug>.js
   and load one at a time, so the core is ~0.37MB. Guard tightened to
   750KB — if shared code grows past it, split more (never put tool
   modules back in the core, and do not just raise this). */
check(coreBytes < 750000, 'English core JS must stay light after Stage B (<750KB), got ' + coreBytes);
check(appJs.includes('ensureLangPack'), 'core missing ensureLangPack lazy loader (Stage A)');
check(appJs.includes("'lang/'+lang+'.js'"), 'core loader must fetch assets/lang/<code>.js (Stage A)');
check(appJs.includes('__TFH_LANG_FILE'), 'core loader must verify the language file marker (Stage A)');
check(appJs.includes('langLoadFailed'), 'core missing language-load failure message (Stage A)');
check(!appJs.includes('PHASE2_HOWTO10={\"es\"'), 'core still contains PHASE2_HOWTO10 translation data (Stage A)');
check(!appJs.includes('T81_HOWTO={\"es\"'), 'core still contains T81_HOWTO translation data (Stage A)');
// Stage B (17 Dec 2026): per-tool modules split into assets/tool/<slug>.js,
// loaded only when that tool page opens. Exactly one file per tool page,
// each parseable, push-safe, with its completion marker and no hash links;
// the core keeps only the loader, never module code.
check(appJs.includes('ensureToolModule'), 'core missing ensureToolModule lazy loader (Stage B)');
check(appJs.includes("'tool/'+slug+'.js'"), 'core loader must fetch assets/tool/<slug>.js (Stage B)');
check(appJs.includes('__TFH_TOOL_FILE'), 'core loader must verify the tool file marker (Stage B)');
check(appJs.includes('toolLoadFailed'), 'core missing tool-load failure message (Stage B)');
check(appJs.includes('toolLoading'), 'core missing tool-loading message (Stage B)');
check(!appJs.includes('id="bpSys"'), 'core still contains blood-pressure module controls (Stage B)');
check(!appJs.includes('id="cbcHb"'), 'core still contains CBC module controls (Stage B)');
const toolDir = path.join(SITE, 'assets', 'tool');
check(fs.existsSync(toolDir), 'assets/tool/ missing (Stage B per-tool split)');
const INFO_SLUGS = ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'verify-report', 'categories', 'free-pdf-tools-online', 'free-image-tools-online', 'finance-calculators-online-free', 'health-calculators-online-free', 'hardware-test-tools-online', 'medical-test-checkers-online', 'free-text-tools-online', 'math-education-calculators-online','ai-world-tools-online']; // + category hubs 17 Dec 2026
const toolSlugsB = fs.readdirSync(SITE)
  .filter(d => fs.statSync(path.join(SITE, d)).isDirectory() && d !== 'assets' && !INFO_SLUGS.includes(d))
  .sort();
const toolFileNames = fs.existsSync(toolDir) ? fs.readdirSync(toolDir).sort() : [];
check(JSON.stringify(toolFileNames) === JSON.stringify(toolSlugsB.map(x => x + '.js').sort()),
  'assets/tool must contain exactly one file per tool (' + toolSlugsB.length + '), got ' + toolFileNames.length);
const toolCode = {};
let toolBytesTotal = 0, toolBytesMax = 0;
for (const slug of toolSlugsB) {
  const f = path.join(toolDir, slug + '.js');
  if (!fs.existsSync(f)) continue;
  toolCode[slug] = fs.readFileSync(f, 'utf8');
  const bytes = Buffer.byteLength(toolCode[slug]);
  toolBytesTotal += bytes; toolBytesMax = Math.max(toolBytesMax, bytes);
  check(bytes < 4500000, 'tool/' + slug + '.js too large for GitHub push: ' + bytes);
  check(bytes > 200, 'tool/' + slug + '.js suspiciously small: ' + bytes);
  check(toolCode[slug].includes('window.__TFH_TOOL_FILE="' + slug + '"'), 'tool/' + slug + '.js missing completion marker');
  check(!toolCode[slug].includes('href="#/'), 'tool/' + slug + '.js still contains hash links');
  check(!toolCode[slug].includes('href=\\"#/'), 'tool/' + slug + '.js still contains escaped hash links');
  try { new Function(toolCode[slug]); } catch (e) { check(false, 'tool/' + slug + '.js does not parse: ' + e.message); }
}
notes.push('Stage B tool files: ' + toolFileNames.length + ' files, ' + toolBytesTotal + ' bytes total, largest ' + toolBytesMax + ' (loaded one at a time)');
const appCss = fs.readFileSync(path.join(SITE, 'assets', 'app.css'), 'utf8');
check(appJs.includes('routeFromPath'), 'app.js missing routeFromPath patch');
check(appJs.includes('__goTool'), 'app.js missing __goTool patch');
check(!appJs.includes("location.hash=\\'#/'+t.slug"), 'app.js still sets location.hash for cards');
check(appJs.includes('isEncrypted'), 'app.js missing encrypted-PDF refusal');
check((appJs + Object.values(toolCode).join('')).includes('Math.min(parseInt(ab[1])'), 'range clamp missing from core+tool files');
// Card-navigation fix (1 Dec 2026): the broken __goTool(t.slug) form must
// never come back — the literal-slug form is the only correct one.
check(!appJs.includes('__goTool(t.slug)'), 'app.js contains the broken __goTool(t.slug) form');
// ?q= search deep link (2 Dec 2026) for the 404 page search form.
check(appJs.includes('URLSearchParams'), 'app.js missing ?q= search support');
// Tester 11 Dec 2026: theme toggle handler must be IN app.js (it was dropped
// as a separate <script>), and SharedUtils.fail must clear stale results.
check(appJs.includes("document.getElementById('themeToggle')"), 'app.js missing theme toggle handler (dead Dark button)');
check(appJs.includes("localStorage.setItem('tfh-theme'"), 'app.js missing tfh-theme persistence');
check(appJs.includes('div[id$="Out"]'), 'app.js fail() must clear in-controls *Out results (stale medical result)');
// 2 Dec 2026: favicon + social preview image + 404 page + contrast fix.
check(fs.existsSync(path.join(SITE, 'assets', 'favicon.svg')), 'assets/favicon.svg missing');
check(fs.existsSync(path.join(SITE, 'assets', 'favicon.ico')), 'assets/favicon.ico missing');
check(fs.existsSync(path.join(SITE, 'assets', 'og-image.png')), 'assets/og-image.png missing');
{
  const png = fs.readFileSync(path.join(SITE, 'assets', 'og-image.png'));
  check(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, 'og-image.png must be 1200x630, got ' + png.readUInt32BE(16) + 'x' + png.readUInt32BE(20));
}
check(fs.existsSync(path.join(SITE, '404.html')), '404.html missing');
{
  const nf = fs.readFileSync(path.join(SITE, '404.html'), 'utf8');
  check(nf.includes('Page not found'), '404.html missing "Page not found"');
  check(nf.includes('name="robots" content="noindex"'), '404.html must be noindex');
  check(nf.includes('name="q"'), '404.html missing search box (name="q")');
  check(!nf.includes('href="#/'), '404.html still contains hash links');
  check(nf.includes('https://xain1818.github.io/khansaab/assets/app.css'), '404.html must link app.css by absolute URL');
  check(nf.includes('https://xain1818.github.io/khansaab/'), '404.html must use absolute links');
  check(!nf.includes('<style>'), '404.html must not use an inline <style> block');
  check(nf.includes("document.getElementById('themeToggle')"), '404.html theme toggle must have its handler inlined (no app.js on 404)');
  check(nf.includes("localStorage.getItem('tfh-theme')"), '404.html must apply the saved theme before paint');
}
check(appCss.includes('--muted:#475569'), 'app.css muted colour not darkened to #475569');
check(!appCss.includes('--muted:#64748b'), 'app.css still contains the old low-contrast muted #64748b');
// Audit fixes 30 Nov 2026 (M1/L1–L5): no hash links left in app.js (the 4 dead
// #/ links in tool how-to text), no empty hrefs, one H1 per page, metas in
// range, no unbuilt calculator names in legal pages.
check(!appJs.includes('href="#/'), 'app.js still contains hash links (L2)');
check(!appJs.includes('href=\\"#/'), 'app.js still contains escaped hash links (L2)');
check(appCss.length > 10000, 'app.css suspiciously small');

// 4 Dec 2026 fixes (Tester 4 Dec run): R4 final-grade title must equal its
// keyword (no colon); resultActions must render Share + Print; the three
// calculators that lacked Copy must set TFH_RESULT_TEXT.
check(appJs.includes("title:'Final Grade Calculator What Do I Need on Final Exam'"), 'final-grade registry title must match its keyword (R4)');
check(!appJs.includes("title:'Final Grade Calculator: What Do I Need on Final Exam'"), 'final-grade registry title still has the colon (R4)');
check(appJs.includes('tfhShareTool'), 'app.js missing Share handler (F-SHARE)');
check(appJs.includes('tfhPrintResult'), 'app.js missing Print handler (F-PRINT)');
check(appJs.includes("esc(T('shareLink'))"), 'resultActions must render the Share button (F-SHARE)');
check(appJs.includes("esc(T('printResult'))"), 'resultActions must render the Print button (F-PRINT)');
check(appJs.includes('window.print()'), 'app.js missing window.print() call (F-PRINT)');
for (const id of ['salary-take-home-uk', 'simple-interest', 'credit-card-payoff']) {
  const allJs = appJs + Object.values(toolCode).join('');
  check(allJs.includes("TFH_RESULT_TEXT['" + id + "']"), 'missing TFH_RESULT_TEXT for ' + id + ' (F-COPY2)');
  check(allJs.includes("resultActions('" + id + "'"), 'missing resultActions call for ' + id + ' (F-COPY2)');
}
check((langCode.es || '').includes('UI_T8'), 'lang/es.js missing UI_T8 translation patch (T8, Stage A)');
check((langCode.es || '').includes('UI_T9'), 'lang/es.js missing UI_T9 translation patch (T9, Stage A)');
check(appJs.includes('filterModal'), 'app.js missing More filters modal (T9)');
check(appJs.includes('moreFiltersBtn'), 'app.js missing More filters button (T9)');
check((langCode.zh || '').includes('T1719_I18N'), 'lang/zh.js missing T1719 title translations (I11, Stage A)');
check(appJs.includes("$('sec2H')"), 'applyLanguage must set sec2H (T8)');
check(appJs.includes("$('sec3H')"), 'applyLanguage must set sec3H (T8)');
// C1b (4 Dec 2026): static (no-JS) category-checkbox counts on the homepage
// must match the static grid group counts for the same category.
{
  const home = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const boxCounts = {};
  for (const m of home.matchAll(/catOptText">([^<]+?) \((\d+)\)</g)) boxCounts[m[1]] = +m[2];
  const gridCounts = {};
  for (const m of home.matchAll(/catH">(?:<a href="[^"]+">)?([^<]+?)(?:<\/a>)? <span class="catN">(\d+)<\/span>/g)) gridCounts[m[1].replace(/&amp;/g, '&')] = +m[2]; // 17 Dec 2026: heading links to category hub
  check(Object.keys(boxCounts).length === 18, 'homepage should have 18 static category checkboxes, got ' + Object.keys(boxCounts).length);
  for (const [label, n] of Object.entries(boxCounts)) {
    check(gridCounts[label] === n, 'static checkbox count for "' + label + '" (' + n + ') must match grid count (' + gridCounts[label] + ') (C1b)');
  }
  const total = Object.values(boxCounts).reduce((a, b) => a + b, 0);
  check(total === 131, 'static checkbox counts must total 131 tools, got ' + total + ' (C1b)');
  check(home.includes('id="sec2H"'), 'homepage static HTML missing sec2H heading id (T8)');
  check(home.includes('id="sec3H"'), 'homepage static HTML missing sec3H heading id (T8)');
}

// ---- static checks per page ----
const toolDirs = fs.readdirSync(SITE).filter(d => fs.statSync(path.join(SITE, d)).isDirectory() && d !== 'assets');
check(fs.existsSync(path.join(SITE, 'index.html')), 'homepage missing');
check(fs.existsSync(path.join(SITE, 'sitemap.xml')), 'sitemap missing');
check(fs.existsSync(path.join(SITE, 'robots.txt')), 'robots missing');
const sitemap = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
const robots = fs.readFileSync(path.join(SITE, 'robots.txt'), 'utf8');
check((sitemap.match(/<loc>/g) || []).length === 148, 'sitemap should list 148 URLs (131 tools + 9 hubs + categories + 6 info + home), got ' + (sitemap.match(/<loc>/g) || []).length);
check(robots.includes('Sitemap: https://xain1818.github.io/khansaab/sitemap.xml'), 'robots sitemap line wrong');

const allPages = ['index.html', ...toolDirs.map(d => d + '/index.html')];
const UNBUILT_NAMES = ['mortgage calculator', 'VAT calculator', 'calorie calculator', 'BMI calculator'];
for (const p of allPages) {
  const html = fs.readFileSync(path.join(SITE, p), 'utf8');
  check(!html.includes('href="#/'), p + ' still contains hash links');
  check(!html.includes('href=""'), p + ' still contains empty href="" links (L3)');
  check(!html.includes('<style>'), p + ' still has inline <style>');
  const partTags = [...html.matchAll(/assets\/(app-\d+\.js)/g)].map(m => m[1]);
  check(JSON.stringify(partTags) === JSON.stringify(appPartNames), p + ' must load all app parts in order, got ' + partTags.join(','));
  check(html.includes('assets/app.css'), p + ' missing app.css reference');
  check(!html.includes('assets/lang/'), p + ' must not preload a language file (Stage A: load on choice only)');
  check(html.includes('<link rel="canonical"'), p + ' missing canonical');
  check(html.includes('property="og:image" id="ogImage" content="https://xain1818.github.io/khansaab/assets/og-image.png"'), p + ' missing absolute og:image');
  check(html.includes('name="twitter:image" id="twImage" content="https://xain1818.github.io/khansaab/assets/og-image.png"'), p + ' missing absolute twitter:image');
  check(html.includes('rel="icon"'), p + ' missing favicon link');
  const m = html.match(/<title>([^<]*)<\/title>/);
  check(m && m[1].length > 10, p + ' bad title');
  const d = html.match(/<meta name="description" id="metaDesc" content="([^"]*)"/);
  check(d && d[1].length >= 120 && d[1].length <= 155, p + ' meta description must be 120-155 chars (L4): ' + (d ? d[1].length : 'none'));
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  check(h1Count === 1, p + ' must have exactly 1 H1 in the DOM, got ' + h1Count + ' (L1)');
  for (const name of UNBUILT_NAMES) {
    check(!html.toLowerCase().includes(name.toLowerCase()), p + ' still names unbuilt tool: ' + name + ' (M1)');
  }
}

// ---- jsdom render tests ----
async function render(relPath, url, opts) {
  const loadTool = !opts || opts.loadTool !== false;
  const html = fs.readFileSync(path.join(SITE, relPath), 'utf8');
  // inline the app script so jsdom runs it (external src files are not fetched)
  // inline each part as its OWN script tag, in order — proves cross-script
  // global lexical scope (let/const) works exactly as in the browser
  const inlined = html.replace(/<script src="[^"]*assets\/(app-\d+\.js)"><\/script>/g,
    (m, f) => `<script>${appParts[appPartNames.indexOf(f)].replace(/<\/script>/g, '<\\/script>')}</script>`);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push('jsdomError: ' + (e.detail?.message || e.message || e)));
  vc.on('error', (e) => errors.push('console.error: ' + e));
  const dom = new JSDOM(inlined, {
    url, runScripts: 'dangerously', pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.scrollTo = () => {}; // jsdom lacks scrollTo; browsers have it
      // jsdom lacks URL.createObjectURL/revokeObjectURL; browsers have them.
      // Stub so download-result (SharedUtils.done) can be verified here.
      window.URL.createObjectURL = () => 'blob:tfh-test';
      window.URL.revokeObjectURL = () => {};
    },
  });
  await new Promise(r => setTimeout(r, 300));
  // Stage B: jsdom fetches no external scripts, so if the page requested
  // its tool module, inject the real generated file exactly as the
  // browser loader would execute it, then fire load. The loader/fetch
  // path itself is covered by the failure test below and the emulator.
  if (loadTool) {
    for (let i = 0; i < 5; i++) {
      const loader = [...dom.window.document.querySelectorAll('script[src*="assets/tool/"]')]
        .find(el => !el.dataset.tfhDone);
      if (!loader) break;
      loader.dataset.tfhDone = '1';
      const slug = (loader.getAttribute('src') || '').replace(/.*assets\/tool\//, '').replace(/\.js$/, '');
      const sc = dom.window.document.createElement('script');
      sc.textContent = toolCode[slug] || '';
      dom.window.document.head.appendChild(sc);
      loader.dispatchEvent(new dom.window.Event('load'));
      await new Promise(r => setTimeout(r, 150));
    }
  }
  return { dom, errors };
}

function text(doc, sel) { const el = doc.querySelector(sel); return el ? el.textContent.trim() : null; }

// homepage
{
  const { dom, errors } = await render('index.html', 'https://example.com/khansaab/');
  const doc = dom.window.document;
  check(errors.length === 0, 'homepage JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-home')?.classList.contains('on'), 'homepage view not active');
  check(doc.querySelectorAll('#view-home .card').length === 131, 'homepage grid should have 131 cards, got ' + doc.querySelectorAll('#view-home .card').length);
  check(!doc.querySelector('script[src*="assets/tool/"]'), 'Stage B: homepage must not fetch any tool module');
  check(Object.keys(dom.window.TOOL_MODULES || {}).length === 0, 'Stage B: homepage must load zero tool modules, got ' + Object.keys(dom.window.TOOL_MODULES || {}).length);
  check(doc.querySelectorAll('.catOpt').length === 18, 'homepage should have 18 category checkboxes');
  check(!!doc.querySelector('#search'), 'homepage search input missing');
  check(text(doc, '.hero h1')?.length > 10, 'homepage H1 missing');
  // L5 (30 Nov 2026): word-boundary search — "bmi" must NOT match "submit"
  // in "Convert Handwritten PDF to Word"; "bmr" and "100kb" must match.
  {
    const input = doc.querySelector('#search');
    const runSearch = (q) => {
      input.value = q;
      input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      return doc.querySelectorAll('#view-home .card').length;
    };
    check(runSearch('bmi') === 0, 'search "bmi" should return 0 tools, got ' + runSearch('bmi'));
    check(doc.querySelector('#noResults')?.style.display === 'block', 'search "bmi" should show the no-results message');
    const bmrCards = runSearch('bmr');
    check(bmrCards >= 1, 'search "bmr" should find the BMR calculator, got ' + bmrCards);
    check(runSearch('100kb') >= 1, 'search "100kb" should find tools');
    check(runSearch('passport') >= 1, 'search "passport" should find tools');
    check(runSearch('') === 131, 'clearing search should show all 131 tools');
  }
  // T9 (8 Dec 2026): More filters modal + one icon per category on cards
  {
    check(doc.querySelectorAll('.modalCheck').length === 18, 'filter modal should have 18 checkboxes, got ' + doc.querySelectorAll('.modalCheck').length);
    check(doc.querySelectorAll('.catOptExtra').length === 10, '10 extra categories should be hidden inline, got ' + doc.querySelectorAll('.catOptExtra').length);
    check(!!doc.querySelector('#moreFiltersBtn'), 'More filters button missing');
    check(doc.querySelectorAll('#view-home .card .ic svg').length === 131, 'every homepage card should have an icon, got ' + doc.querySelectorAll('#view-home .card .ic svg').length);
    const icons = new Set([...doc.querySelectorAll('#view-home .card .ic svg')].map(s => s.innerHTML));
    check(icons.size === 131, 'cards should use 131 distinct per-tool icons, got ' + icons.size);
    const btn = doc.querySelector('#moreFiltersBtn');
    btn.dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    check(doc.querySelector('#filterModal')?.classList.contains('open'), 'More filters should open the modal');
    const modalBox = doc.querySelector('.modalCheck[value="math"]');
    modalBox.checked = true;
    doc.querySelector('#filterModalApply').dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    check(!doc.querySelector('#filterModal')?.classList.contains('open'), 'Apply should close the modal');
    check(doc.querySelectorAll('#view-home .card').length === 3, 'applying Math filter should show 1 tool, got ' + doc.querySelectorAll('#view-home .card').length);
    check(doc.querySelector('#moreFiltersBtn')?.textContent.includes('(1)'), 'More filters button should show the hidden-filter count');
    btn.dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    check(doc.querySelector('.modalCheck[value="math"]')?.checked, 'modal should mirror the applied Math filter on reopen');
    doc.querySelector('#filterModalClear').dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    doc.querySelector('#filterModalApply').dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    check(doc.querySelectorAll('#view-home .card').length === 131, 'modal Clear all + Apply should restore all 131 tools, got ' + doc.querySelectorAll('#view-home .card').length);
    btn.dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    doc.querySelector('.modalCheck[value="math"]').checked = true;
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    check(!doc.querySelector('#filterModal')?.classList.contains('open'), 'Escape should close the modal');
    check(doc.querySelectorAll('#view-home .card').length === 131, 'Escape should not apply modal changes');
    btn.dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    doc.querySelector('#filterModalBackdrop').dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    check(!doc.querySelector('#filterModal')?.classList.contains('open'), 'backdrop click should close the modal');
  }
  // Tester 11 Dec 2026: dark/light toggle must actually work (was dead on
  // every standalone page). Click -> dark + persisted + aria/label flip;
  // click again -> light; label follows the site language.
  {
    const btn = doc.querySelector('#themeToggle');
    check(!!btn, 'theme toggle button missing');
    check(doc.documentElement.getAttribute('data-theme') === 'light', 'theme should start light, got ' + doc.documentElement.getAttribute('data-theme'));
    btn.click();
    check(doc.documentElement.getAttribute('data-theme') === 'dark', 'theme toggle click should switch to dark');
    check(dom.window.localStorage.getItem('tfh-theme') === 'dark', "theme choice should persist as tfh-theme='dark'");
    check(btn.getAttribute('aria-pressed') === 'true', 'theme toggle aria-pressed should be true in dark');
    check(btn.getAttribute('aria-label') === 'Switch to light mode', 'theme toggle aria-label should offer light mode in dark, got ' + btn.getAttribute('aria-label'));
    check(text(doc, '#themeToggleText') === 'Light', 'theme toggle label should read Light in dark, got ' + text(doc, '#themeToggleText'));
    check(doc.documentElement.style.colorScheme === 'dark', 'colorScheme should be dark');
    btn.click();
    check(doc.documentElement.getAttribute('data-theme') === 'light', 'second theme toggle click should switch back to light');
    check(dom.window.localStorage.getItem('tfh-theme') === 'light', "theme choice should persist as tfh-theme='light'");
    check(btn.getAttribute('aria-pressed') === 'false', 'theme toggle aria-pressed should be false in light');
    check(text(doc, '#themeToggleText') === 'Dark', 'theme toggle label should read Dark in light');
    const sel = doc.querySelector('#langSelect');
    // Stage A: jsdom does not fetch external scripts, so inject the real
    // generated lang/es.js exactly as the browser loader would execute it,
    // then switch. The network loader itself is covered by the ?lang=
    // tests below and the device-emulator language checks.
    const sc = doc.createElement('script');
    sc.textContent = langCode.es;
    doc.head.appendChild(sc);
    sel.value = 'es';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    check(text(doc, '#themeToggleText') === 'Oscuro', 'theme toggle label should follow language (es: Oscuro), got ' + text(doc, '#themeToggleText'));
    check(doc.documentElement.lang === 'es', 'document lang should be es after switch');
    check(doc.documentElement.dir === 'ltr', 'Spanish should be ltr');
    check((text(doc, '.hero h1') || '').includes('herramientas'), 'hero H1 should be Spanish after switch, got ' + text(doc, '.hero h1'));
    check(doc.querySelectorAll('#view-home .card').length === 131, 'grid should still show 131 cards in Spanish');
    sel.value = 'en';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    check(doc.documentElement.lang === 'en', 'switching back to English should work');
    check(text(doc, '#themeToggleText') === 'Dark', 'theme label should return to English (Dark)');
  }
  dom.window.close();
}

// every tool page
let toolOk = 0;
for (const dir of toolDirs) {
  if (INFO_SLUGS.includes(dir)) continue;
  const { dom, errors } = await render(dir + '/index.html', 'https://example.com/khansaab/' + dir + '/');
  const doc = dom.window.document;
  const h1 = text(doc, '#tTitle');
  const desc = text(doc, '#tDesc');
  const howto = doc.querySelector('#tHowto')?.innerHTML || '';
  const faqs = doc.querySelectorAll('#tFaq details').length;
  const related = doc.querySelectorAll('#tRelated .card').length;
  const toolOn = doc.querySelector('#view-tool')?.classList.contains('on');
  const title = (doc.querySelector('title')?.textContent || '');
  if (errors.length) fails.push(dir + ' JS errors: ' + errors.join(' | '));
  if (!toolOn) fails.push(dir + ': tool view not active on load');
  if (!h1) fails.push(dir + ': H1 empty after render');
  if (!desc) fails.push(dir + ': description empty');
  if (howto.length < 50) fails.push(dir + ': how-to content missing/short (' + howto.length + ' chars)');
  if (faqs < 3) fails.push(dir + ': fewer than 3 FAQs (' + faqs + ')');
  if (related < 1) fails.push(dir + ': no related tools');
  if (!title.includes(h1 || '___')) fails.push(dir + ': <title> does not contain H1');
  // tool must open with its own slug in the page title/meta (exact keyword check via slug in canonical)
  const canon = doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
  if (!canon.endsWith('/' + dir + '/')) fails.push(dir + ': canonical wrong: ' + canon);
  // 2 Dec 2026: "What to enter" guide must sit immediately below the tool
  // panel, BEFORE the "How to use" steps — check rendered DOM order, not
  // which child is first inside one container.
  {
    const panel = doc.querySelector('.toolPanel');
    const g = doc.querySelector('#tGuide .enterGuide');
    const stepsH = doc.querySelector('#tHowtoH');
    const aboutH = doc.querySelector('#tAboutH');
    const F = 4; // Node.DOCUMENT_POSITION_FOLLOWING
    if (!g) fails.push(dir + ': "What to enter" guide missing');
    else {
      if (panel && !(panel.compareDocumentPosition(g) & F)) fails.push(dir + ': guide is not after the tool panel');
      if (stepsH && !(g.compareDocumentPosition(stepsH) & F)) fails.push(dir + ': guide is not before the How-to-use steps');
      if (aboutH && !(g.compareDocumentPosition(aboutH) & F)) fails.push(dir + ': guide is not before the About section');
    }
    if (doc.querySelector('#tHowto .enterGuide')) fails.push(dir + ': guide still inside #tHowto (About section)');
  }
  const loadedMods = Object.keys(dom.window.TOOL_MODULES || {});
  // tdee-calculator reuses bmr-calculator's module (declared dependency);
  // every other tool page must load exactly its own module, nothing else.
  const wantMods = dir === 'tdee-calculator' ? 2 : 1;
  if (loadedMods.length !== wantMods) fails.push(dir + ': Stage B should load exactly ' + wantMods + ' tool module(s), got ' + loadedMods.length + ' (' + loadedMods.join(',') + ')');
  const ctlHtml = doc.querySelector('#tControls')?.innerHTML || '';
  if (ctlHtml.includes('Loading this tool') || ctlHtml.includes('could not be loaded'))
    fails.push(dir + ': Stage B controls still in loading/failed state after module load');
  // Some file tools legitimately have no extra controls (drop box + run
  // button only); those must show the upload box instead.
  if (!ctlHtml.trim() && doc.querySelector('#drop')?.style.display === 'none')
    fails.push(dir + ': no controls and no upload box after module load');
  if (doc.querySelector('#runBtn')?.disabled) fails.push(dir + ': run button still disabled after module load');
  if (toolOn && h1 && desc && howto.length >= 50 && faqs >= 3) toolOk++;
  dom.window.close();
}
notes.push(`tool pages rendering correctly in jsdom: ${toolOk}/131`);

// info pages
for (const info of ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'verify-report']) {
  const { dom, errors } = await render(info + '/index.html', 'https://example.com/khansaab/' + info + '/');
  const doc = dom.window.document;
  if (errors.length) fails.push(info + ' JS errors: ' + errors.join(' | '));
  if (!doc.querySelector('#view-' + info)?.classList.contains('on')) fails.push(info + ': view not active on load');
  dom.window.close();
}

// Category hubs (17 Dec 2026): each hub page active, cards = category count,
// FAQ present, categories index lists 9 hubs.
for (const [slug, n] of [['free-pdf-tools-online',30],['free-image-tools-online',15],['finance-calculators-online-free',23],['health-calculators-online-free',9],['hardware-test-tools-online',23],['medical-test-checkers-online',17],['free-text-tools-online',4],['math-education-calculators-online',6],['ai-world-tools-online',4]]) {
  const { dom, errors } = await render(slug + '/index.html', 'https://example.com/khansaab/' + slug + '/');
  const doc = dom.window.document;
  if (errors.length) fails.push(slug + ' JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-category')?.classList.contains('on'), slug + ': category view not active');
  check(doc.querySelectorAll('#hubAll .card').length === n, slug + ': hubAll cards should be ' + n + ', got ' + doc.querySelectorAll('#hubAll .card').length);
  check(doc.querySelectorAll('#hubFeatured .card').length >= 1, slug + ': featured cards missing');
  check(doc.querySelectorAll('#hubFaq details').length >= 3, slug + ': FAQ missing');
  check((doc.querySelector('#hubTitle')?.textContent || '').length > 5, slug + ': hub H1 empty');
  dom.window.close();
}
{
  const { dom, errors } = await render('categories/index.html', 'https://example.com/khansaab/categories/');
  const doc = dom.window.document;
  if (errors.length) fails.push('categories JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-categories')?.classList.contains('on'), 'categories: view not active');
  check(doc.querySelectorAll('#catsTiles .hubTile').length === 9, 'categories: should list 9 hub tiles');
  dom.window.close();
}

// Tester 11 Dec 2026: invalid input must not leave the previous result
// visible (medical safety on CBC/BP; same shared fail() path for every
// calculator with an in-controls *Out area). Also confirms the
// download-result link is produced on a valid run.
async function runToolPage(slug) {
  const { dom, errors } = await render(slug + '/index.html', 'https://example.com/khansaab/' + slug + '/');
  const doc = dom.window.document;
  const set = (id, v) => { doc.querySelector('#' + id).value = v; };
  const run = async () => {
    doc.querySelector('#runBtn').click();
    await new Promise(r => setTimeout(r, 150));
  };
  return { dom, doc, errors, set, run };
}
{
  const { dom, doc, errors, set, run } = await runToolPage('blood-pressure-checker-by-age');
  set('bpSys', '118'); set('bpDia', '76'); set('bpAge', '45');
  await run();
  check(doc.querySelector('#bpOut').innerHTML.includes('Normal'), 'BP 118/76 should show Normal result');
  check(doc.querySelector('#resultBox').classList.contains('show'), 'BP valid run should show download result box');
  check((doc.querySelector('#dlBtn').getAttribute('href') || '').startsWith('blob:'), 'BP valid run should set a blob download link');
  set('bpSys', '80'); set('bpDia', '120');
  await run();
  check(text(doc, '#status').includes('top number'), 'BP inverted reading should show the friendly error, got ' + text(doc, '#status'));
  check(doc.querySelector('#bpOut').innerHTML === '', 'BP invalid run must clear the previous Normal result');
  check(!doc.querySelector('#resultBox').classList.contains('show'), 'BP invalid run must hide the previous download box');
  check(!doc.querySelector('#dlBtn').getAttribute('href'), 'BP invalid run must remove the previous download link');
  check(errors.length === 0, 'BP page JS errors: ' + errors.join(' | '));
  dom.window.close();
}
{
  const { dom, doc, errors, set, run } = await runToolPage('cbc-report-normal-range-checker');
  set('cbcSex', 'f'); set('cbcHb', '13.5');
  await run();
  check(doc.querySelector('#cbcOut').innerHTML.includes('Normal'), 'CBC Hb 13.5 (female) should show Normal result');
  check((doc.querySelector('#dlBtn').getAttribute('href') || '').startsWith('blob:'), 'CBC valid run should set a blob download link');
  set('cbcHb', '-5');
  await run();
  check(doc.querySelector('#cbcOut').innerHTML === '', 'CBC invalid run must clear the previous result table');
  check(text(doc, '#status').includes('cannot be zero or negative'), 'CBC Hb -5 should show the friendly error, got ' + text(doc, '#status'));
  set('cbcHb', '<script>alert(1)</' + 'script>');
  await run();
  check(doc.querySelector('#cbcOut').innerHTML === '', 'CBC script-tag input must leave no result (and no injected markup)');
  check(errors.length === 0, 'CBC page JS errors: ' + errors.join(' | '));
  dom.window.close();
}
{
  // Same stale-result pattern on a non-medical calculator (shared fix).
  const { dom, doc, errors, set, run } = await runToolPage('running-pace-calculator');
  set('rpDist', '10'); set('rpTimeH', '0'); set('rpTimeM', '50'); set('rpTimeS', '0');
  await run();
  check(doc.querySelector('#rpOut').innerHTML.length > 0, 'Running pace 10km/50min should show a result');
  set('rpDist', '-1');
  await run();
  check(doc.querySelector('#rpOut').innerHTML === '', 'Running pace invalid run must clear the previous result');
  check(errors.length === 0, 'Running pace page JS errors: ' + errors.join(' | '));
  dom.window.close();
}


// Stage A (13 Dec 2026): every language file, switched through in ONE
// page session exactly like a visitor using the switcher — document
// lang/dir, selector, grid and chrome must follow each time, then
// English must come back clean. jsdom fetches no external scripts, so
// each generated file is injected as the browser loader would run it;
// the loader/fetch path itself is tested in the ?lang= blocks below and
// in the device emulator against a real local server.
{
  const { dom, errors } = await render('index.html', 'https://example.com/khansaab/');
  const doc = dom.window.document;
  const sel = doc.querySelector('#langSelect');
  const RTL = new Set(['ur', 'ar', 'fa']);
  for (const l of NON_EN_LANGS) {
    const sc = doc.createElement('script');
    sc.textContent = langCode[l];
    doc.head.appendChild(sc);
    sel.value = l;
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    check(doc.documentElement.lang === l, 'Stage A: document lang should be ' + l + ', got ' + doc.documentElement.lang);
    check(doc.documentElement.dir === (RTL.has(l) ? 'rtl' : 'ltr'), 'Stage A: dir wrong for ' + l + ': ' + doc.documentElement.dir);
    check(sel.value === l, 'Stage A: selector should show ' + l);
    check((text(doc, '.hero h1') || '').length > 5, 'Stage A: hero H1 empty in ' + l);
    check(doc.querySelectorAll('#view-home .card').length === 131, 'Stage A: grid should show 131 cards in ' + l + ', got ' + doc.querySelectorAll('#view-home .card').length);
    check((doc.querySelector('#search')?.getAttribute('aria-label') || '').length > 3, 'Stage A: search label empty in ' + l);
    check(dom.window.localStorage.getItem('tfh-lang') === l, 'Stage A: tfh-lang should persist ' + l);
  }
  sel.value = 'en';
  sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  check(doc.documentElement.lang === 'en' && doc.documentElement.dir === 'ltr', 'Stage A: back to English should restore en/ltr');
  check((text(doc, '.hero h1') || '').includes('Every free online tool'), 'Stage A: English hero H1 should return, got ' + text(doc, '.hero h1'));
  // Switching again to an already-loaded language is instant and complete.
  sel.value = 'es';
  sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  check((text(doc, '.hero h1') || '').includes('herramientas'), 'Stage A: re-switch to Spanish should still be complete');
  check(errors.length === 0, 'Stage A all-language switch JS errors: ' + errors.join(' | '));
  dom.window.close();
}

// Stage A failure path: a language file that cannot load must leave the
// current language fully in place (never half-translated), re-enable the
// selector, revert it, and show the clear failure message.
{
  const { dom, errors } = await render('index.html', 'https://example.com/khansaab/');
  const doc = dom.window.document;
  const sel = doc.querySelector('#langSelect');
  sel.value = 'gu';
  sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const loader = doc.querySelector('script[src="assets/lang/gu.js"]');
  check(!!loader, 'Stage A: switching should request assets/lang/gu.js');
  check(sel.disabled, 'Stage A: selector should be disabled while the language loads');
  check((text(doc, '.hero h1') || '').includes('Every free online tool'), 'Stage A: page must stay English while loading (no half-translated page)');
  if (loader) loader.dispatchEvent(new dom.window.Event('error'));
  await new Promise(r => setTimeout(r, 100));
  check(!sel.disabled, 'Stage A: selector should re-enable after a failed load');
  check(sel.value === 'en', 'Stage A: selector should revert to English after a failed load, got ' + sel.value);
  check(doc.documentElement.lang === 'en', 'Stage A: document lang should stay en after a failed load');
  check((text(doc, '#tfhToast') || '').includes('could not be loaded'), 'Stage A: failure toast should show, got ' + text(doc, '#tfhToast'));
  check(errors.length === 0, 'Stage A failure-path JS errors: ' + errors.join(' | '));
  dom.window.close();
}

// Stage A ?lang= deep link (hreflang URLs): homepage loads es on arrival;
// a tool subpage loads ur from ../assets/lang/ and renders RTL, with the
// dark/light switch still working.
{
  const { dom, errors } = await render('index.html', 'https://example.com/khansaab/?lang=es');
  const doc = dom.window.document;
  const loader = doc.querySelector('script[src="assets/lang/es.js"]');
  check(!!loader, 'Stage A: ?lang=es should request assets/lang/es.js on load');
  check((text(doc, '.hero h1') || '').includes('Every free online tool'), 'Stage A: ?lang=es page stays English until the file arrives');
  if (loader) {
    const sc = doc.createElement('script');
    sc.textContent = langCode.es;
    doc.head.appendChild(sc);
    loader.dispatchEvent(new dom.window.Event('load'));
    await new Promise(r => setTimeout(r, 100));
  }
  check(doc.documentElement.lang === 'es', 'Stage A: ?lang=es should apply Spanish after load');
  check((text(doc, '.hero h1') || '').includes('herramientas'), 'Stage A: ?lang=es hero should be Spanish after load');
  check(doc.querySelector('#langSelect').value === 'es', 'Stage A: ?lang=es selector should show es');
  check(!doc.querySelector('#langSelect').disabled, 'Stage A: ?lang=es selector should re-enable after load');
  check(errors.length === 0, 'Stage A ?lang=es JS errors: ' + errors.join(' | '));
  dom.window.close();
}
{
  const { dom, errors } = await render('cbc-report-normal-range-checker/index.html',
    'https://example.com/khansaab/cbc-report-normal-range-checker/?lang=ur');
  const doc = dom.window.document;
  const loader = doc.querySelector('script[src="../assets/lang/ur.js"]');
  check(!!loader, 'Stage A: tool page ?lang=ur should request ../assets/lang/ur.js');
  if (loader) {
    const sc = doc.createElement('script');
    sc.textContent = langCode.ur;
    doc.head.appendChild(sc);
    loader.dispatchEvent(new dom.window.Event('load'));
    await new Promise(r => setTimeout(r, 100));
  }
  check(doc.documentElement.lang === 'ur', 'Stage A: tool page should apply Urdu after load');
  check(doc.documentElement.dir === 'rtl', 'Stage A: Urdu tool page should be RTL');
  check(doc.querySelector('#view-tool')?.classList.contains('on'), 'Stage A: Urdu tool view should be active');
  check((text(doc, '#tTitle') || '').length > 3, 'Stage A: Urdu tool title empty');
  check(!(text(doc, '#tTitle') || '').includes('CBC Report'), 'Stage A: Urdu tool title should be translated, got ' + text(doc, '#tTitle'));
  check((doc.querySelector('#tHowto')?.innerHTML || '').length > 50, 'Stage A: Urdu how-to missing');
  check(doc.querySelectorAll('#tFaq details').length >= 3, 'Stage A: Urdu FAQs missing');
  const btn = doc.querySelector('#themeToggle');
  btn.click();
  check(doc.documentElement.getAttribute('data-theme') === 'dark', 'Stage A: dark/light switch must still work in Urdu RTL');
  btn.click();
  check(doc.documentElement.getAttribute('data-theme') === 'light', 'Stage A: dark/light switch must flip back in Urdu RTL');
  check(errors.length === 0, 'Stage A ?lang=ur tool JS errors: ' + errors.join(' | '));
  dom.window.close();
}

// Stage B failure path: a tool module that cannot load must show the
// bold warning + Try again (never a dead page), re-enable the run
// button, and retrying must load the module and render the controls.
{
  const { dom, errors } = await render('bmr-calculator/index.html',
    'https://example.com/khansaab/bmr-calculator/', { loadTool: false });
  const doc = dom.window.document;
  const loader = doc.querySelector('script[src="../assets/tool/bmr-calculator.js"]');
  check(!!loader, 'Stage B: tool page should request ../assets/tool/bmr-calculator.js');
  check((text(doc, '#tControls') || '').includes('Loading this tool'), 'Stage B: loading message should show while module loads, got ' + text(doc, '#tControls'));
  check(doc.querySelector('#runBtn').disabled, 'Stage B: run button should be disabled while module loads');
  check(text(doc, '#tTitle') === 'BMR Calculator', 'Stage B: shell title should render before module loads');
  if (loader) loader.dispatchEvent(new dom.window.Event('error'));
  await new Promise(r => setTimeout(r, 100));
  check((text(doc, '#tControls') || '').includes('could not be loaded'), 'Stage B: failure warning should show, got ' + text(doc, '#tControls'));
  check((text(doc, '#tfhToast') || '').includes('could not be loaded'), 'Stage B: failure toast should show, got ' + text(doc, '#tfhToast'));
  check(!doc.querySelector('#runBtn').disabled, 'Stage B: run button should re-enable after a failed load');
  const retry = [...doc.querySelectorAll('#tControls button')].find(b => b.textContent.includes('Try again'));
  check(!!retry, 'Stage B: Try again button missing after failure');
  if (retry) {
    retry.click();
    await new Promise(r => setTimeout(r, 50));
    const loader2 = [...doc.querySelectorAll('script[src="../assets/tool/bmr-calculator.js"]')].pop();
    check(!!loader2 && loader2 !== loader, 'Stage B: retry should request the module again');
    if (loader2) {
      const sc = doc.createElement('script');
      sc.textContent = toolCode['bmr-calculator'];
      doc.head.appendChild(sc);
      loader2.dispatchEvent(new dom.window.Event('load'));
      await new Promise(r => setTimeout(r, 150));
    }
    check(doc.querySelector('#tControls').innerHTML.length > 100, 'Stage B: controls should render after retry succeeds');
    check(!(text(doc, '#tControls') || '').includes('could not be loaded'), 'Stage B: failure warning should clear after retry');
  }
  check(errors.length === 0, 'Stage B failure-path JS errors: ' + errors.join(' | '));
  dom.window.close();
}

// pathname fallback: tool page WITHOUT the boot slug must still open via routeFromPath
{
  let html = fs.readFileSync(path.join(SITE, 'bmr-calculator/index.html'), 'utf8');
  html = html.replace(`<script>window.__PAGE_SLUG='bmr-calculator';</script>`, `<script>window.__PAGE_SLUG='';</script>`);
  // inline each part as its OWN script tag, in order — proves cross-script
  // global lexical scope (let/const) works exactly as in the browser
  const inlined = html.replace(/<script src="[^"]*assets\/(app-\d+\.js)"><\/script>/g,
    (m, f) => `<script>${appParts[appPartNames.indexOf(f)].replace(/<\/script>/g, '<\\/script>')}</script>`);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push('jsdomError: ' + (e.detail?.message || e.message || e)));
  const dom = new JSDOM(inlined, { url: 'https://example.com/khansaab/bmr-calculator/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(window) { window.scrollTo = () => {}; } });
  await new Promise(r => setTimeout(r, 300));
  const doc = dom.window.document;
  check(errors.length === 0, 'pathname-fallback JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-tool')?.classList.contains('on'), 'pathname fallback did not open tool view');
  check(text(doc, '#tTitle') === 'BMR Calculator', 'pathname fallback wrong tool: ' + text(doc, '#tTitle'));
  dom.window.close();
}

console.log('NOTES:\n' + notes.join('\n'));
if (fails.length) {
  console.log('\nFAILURES (' + fails.length + '):\n' + fails.map(f => ' - ' + f).join('\n'));
  process.exit(1);
}
console.log('\nALL CHECKS PASSED');
