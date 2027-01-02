// Verification for the standalone build. Run: node verify.mjs
// Checks: app.js parses; every page exists with correct title/meta/H1/canonical;
// no hash links remain; sitemap/robots correct; and (jsdom) each page actually
// renders the right view with the right tool content and no console errors.
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

const SITE = '/home/hatch/workspace/standalone-site/site';
// Domain-Day (18 Dec 2026): expected absolute URLs come from the same
// site.config.json build.mjs uses, so verify stays correct before AND
// after the miroriva.com baseUrl cutover (no hardcoded github.io checks).
const BASE = JSON.parse(fs.readFileSync('/home/hatch/workspace/standalone-site/site.config.json', 'utf8')).baseUrl.replace(/\/+$/, '');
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
const INFO_SLUGS = ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'verify-report', 'categories', 'free-pdf-tools-online', 'free-image-tools-online', 'finance-calculators-online-free', 'health-calculators-online-free', 'hardware-test-tools-online', 'medical-test-checkers-online', 'free-text-tools-online', 'math-education-calculators-online','ai-world-tools-online','digital-money-and-crypto-tools-online','internet-and-digital-network-tools-online','digital-authenticity-and-forensics-tools-online','digital-and-ai-world-tools-online', 'blog', 'insights', 'privacy-proof', 'help', 'accessibility', 'request-a-tool', 'whats-new']; // + category hubs 17 Dec 2026, blog 19 Dec 2026
const toolSlugsB = fs.readdirSync(SITE)
  .filter(d => fs.statSync(path.join(SITE, d)).isDirectory() && d !== 'assets' && !d.startsWith('.') && !INFO_SLUGS.includes(d))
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
  check(nf.includes(BASE + '/assets/app.css'), '404.html must link app.css by absolute URL');
  check(nf.includes(BASE + '/'), '404.html must use absolute links');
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
  check(Object.keys(boxCounts).length === 21, 'homepage should have 21 static category checkboxes, got ' + Object.keys(boxCounts).length);
  for (const [label, n] of Object.entries(boxCounts)) {
    check(gridCounts[label] === n, 'static checkbox count for "' + label + '" (' + n + ') must match grid count (' + gridCounts[label] + ') (C1b)');
  }
  const total = Object.values(boxCounts).reduce((a, b) => a + b, 0);
  check(total === 177, 'static checkbox counts must total 177 visible tools (183 registry, handwritten hidden CTR-01), got ' + total + ' (C1b)');
  check(home.includes('id="sec2H"'), 'homepage static HTML missing sec2H heading id (T8)');
  check(home.includes('id="sec3H"'), 'homepage static HTML missing sec3H heading id (T8)');
}

// ---- static checks per page ----
const toolDirs = fs.readdirSync(SITE).filter(d => fs.statSync(path.join(SITE, d)).isDirectory() && d !== 'assets' && !d.startsWith('.'));
check(fs.existsSync(path.join(SITE, 'index.html')), 'homepage missing');
check(fs.existsSync(path.join(SITE, 'sitemap.xml')), 'sitemap missing');
check(fs.existsSync(path.join(SITE, 'robots.txt')), 'robots missing');
const sitemap = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
const robots = fs.readFileSync(path.join(SITE, 'robots.txt'), 'utf8');
check((sitemap.match(/<loc>/g) || []).length === 220, 'sitemap should list 220 URLs (226 minus hidden handwritten CTR-01 minus merge-5, 31 Dec), got ' + (sitemap.match(/<loc>/g) || []).length);
check(sitemap.includes(BASE + '/blog/</loc>'), 'sitemap missing /blog/');
// CTR-01 (25 Dec 2026): handwritten hidden/noindex, scanned OCR real, word badge stale-fix
check(!sitemap.includes('convert-handwritten-pdf-to-word-online'), 'CTR-01: handwritten must be out of sitemap');
{
  const hw = fs.readFileSync(path.join(SITE, 'convert-handwritten-pdf-to-word-online', 'index.html'), 'utf8');
  check(hw.includes('<meta name="robots" content="noindex"/>'), 'CTR-01: handwritten page must carry noindex');
  const home = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  check(!home.includes('convert-handwritten-pdf-to-word-online'), 'CTR-01: handwritten card must be off homepage');
  const word = fs.readFileSync(path.join(SITE, 'word-to-pdf-for-job-application-online-free', 'index.html'), 'utf8');
  check(!word.includes('What does partial mean'), 'CTR-01: word-to-pdf stale partial FAQ must be gone');
  const ocrTool = fs.readFileSync(path.join(SITE, 'assets', 'tool', 'extract-text-from-scanned-pdf-online-free.js'), 'utf8');
  check(ocrTool.includes('Tesseract.recognize') && ocrTool.includes('page.render'), 'CTR-01: scanned OCR module must render + recognise');
  const ocrWord = fs.readFileSync(path.join(SITE, 'assets', 'tool', 'convert-scanned-pdf-to-word-online-free.js'), 'utf8');
  check(ocrWord.includes('Tesseract.recognize') && ocrWord.includes('page.render'), 'CTR-01: scanned-to-word OCR module must render + recognise');
}
check(sitemap.includes(BASE + '/blog/compress-pdf-for-job-application/</loc>'), 'sitemap missing first guide');
check(sitemap.includes(BASE + '/insights/</loc>'), 'sitemap missing /insights/');
check(sitemap.includes(BASE + '/insights/ai-tokens-explained/</loc>'), 'sitemap missing featured Insights article');
check(robots.includes('Sitemap: ' + BASE + '/sitemap.xml'), 'robots sitemap line wrong');
for (const vp of ['help','accessibility','request-a-tool','whats-new']) { check(fs.existsSync(path.join(SITE, vp, 'index.html')), vp + ' page missing'); check(sitemap.includes(BASE + '/' + vp + '/</loc>'), 'sitemap missing /' + vp + '/'); }
// Trust core + F26/F27 (19 Dec 2026): honest sitemap lastmod (real dates
// only, omitted where unknown — never every URL stamped build-date),
// cite/privacy/date infrastructure in core + every language file, and
// the printer/crop/extract/whatsapp fixes in their tool files.
{
  const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
  check(lastmods.length > 0 && lastmods.length < 216, 'sitemap lastmod must be honest per-page (some, not all 216), got ' + lastmods.length);
  check(lastmods.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= '2027-01-02'), 'sitemap lastmod dates must be real past ISO dates');
  check(sitemap.includes(BASE + '/crop-pdf-online-free/</loc><lastmod>2026-12-19</lastmod>'), 'sitemap crop-pdf lastmod must be its real fix date');
  check(sitemap.includes(BASE + '/privacy/</loc><lastmod>2026-12-26</lastmod>'), 'sitemap privacy lastmod must match the page date');
  check(sitemap.includes(BASE + '/terms/</loc><lastmod>2026-11-29</lastmod>'), 'sitemap terms lastmod must match the page date');
  check(!sitemap.includes(BASE + '/bmr-calculator/</loc><lastmod>'), 'sitemap must omit lastmod where no real date is known (bmr)');
  notes.push('sitemap honest lastmod: ' + lastmods.length  + '/220 URLs carry a real date');
  for (const k of ['citeBtn','lastUpdated','checkedOn','staleWarn','privacyFile','privacyHealth','privacyHardware','privacyText','privacyCalc','hubUmbrellaTpl','citeNote','cropCap','extractCap'])
    check(appJs.includes(k), 'core missing trust string key ' + k);
  for (const fn of ['tfhOpenCite','tfhCiteFormats','tfhTrustRender','tfhPrivacyKey','tfhSafeDownloadName'])
    check(appJs.includes('function ' + fn), 'core missing ' + fn);
  check(appJs.includes("aria-haspopup=\"dialog\"") || appJs.includes('aria-haspopup="dialog"') || fs.readFileSync(path.join(SITE,'crop-pdf-online-free/index.html'),'utf8').includes('aria-haspopup="dialog"'), 'cite button must declare aria-haspopup dialog');
  for (const l of NON_EN_LANGS)
    check(langCode[l].includes('o.citeBtn=') && langCode[l].includes('o.privacyFile=') && langCode[l].includes('o.cropCap=') && langCode[l].includes('o.extractCap='),
      'lang/' + l + '.js missing trust/cap strings');
  const printer = toolCode['printer-test-page'] || '';
  check(printer.includes('w.opener=null'), 'F26: printer print window must sever opener');
  check(printer.includes("paper:function(){return this.st().paper==='Letter'?'Letter':'A4'}"), 'F26: printer paper allowlist missing');
  check(!printer.includes("@page{size:'+st.paper"), 'F26: printer @page must not interpolate raw st.paper');
  const crop = toolCode['crop-pdf-online-free'] || '';
  check(crop.includes("error:'cap'") && crop.includes('total>1000') && crop.includes("T('cropCap')"), 'F27: crop page cap missing');
  const extract = toolCode['extract-images-from-pdf-online-free'] || '';
  check(extract.includes('Math.min(pdf.numPages,500)') && extract.includes('capped=true;stop=true;break') && extract.includes("T('extractCap')"), 'F27: extract scan cap / early stop missing');
  const wa = toolCode['resize-image-for-whatsapp-dp'] || '';
  check(wa.includes('\\p{L}') && crop.includes('\\p{L}'), 'F27: crop/whatsapp download base sanitise missing');
  check(appJs.includes('tfhSafeDownloadName(name)'), 'download-name sweep: SharedUtils must sanitise names');
  // Static trust prefill on a file tool + a dated AI tool; no date invented on bmr.
  const cropHtml = fs.readFileSync(path.join(SITE, 'crop-pdf-online-free/index.html'), 'utf8');
  check(cropHtml.includes('Private by design: your file is not uploaded'), 'crop page static privacy line missing');
  check(cropHtml.includes('Last updated 19 December 2026'), 'crop page static last-updated missing');
  check(cropHtml.includes('id="citeBtn"'), 'crop page cite button missing');
  const aiHtml = fs.readFileSync(path.join(SITE, 'ai-api-pricing-calculator/index.html'), 'utf8');
  check(aiHtml.includes('Checked on 17 December 2026'), 'AI pricing static checked-on missing');
  check(aiHtml.includes('"dateModified":"2026-12-17"'), 'AI pricing JSON-LD dateModified missing');
  const bmrHtml = fs.readFileSync(path.join(SITE, 'bmr-calculator/index.html'), 'utf8');
  check(bmrHtml.includes('<span id="trustDates"></span>'), 'bmr page must not invent a last-updated date (empty trustDates)');
  check(bmrHtml.includes('Your values stay in your browser'), 'bmr page health privacy line missing');
}

const allPages = ['index.html', ...toolDirs.filter(d => !['privacy-proof','help','accessibility','request-a-tool','whats-new'].includes(d)).map(d => d + '/index.html'), 'blog/compress-pdf-for-job-application/index.html'];
const UNBUILT_NAMES = ['mortgage calculator', 'VAT calculator', 'BMI calculator'];
for (const p of allPages) {
  const html = fs.readFileSync(path.join(SITE, p), 'utf8');
  check(!html.includes('href="#/'), p + ' still contains hash links');
  check(!html.includes('href=""'), p + ' still contains empty href="" links (L3)');
  check(!html.includes('<style>'), p + ' still has inline <style>');
  const partTags = [...html.matchAll(/<script src="[^"]*assets\/(app-\d+\.js)"/g)].map(m => m[1]);
  check(JSON.stringify(partTags) === JSON.stringify(appPartNames), p + ' must load all app parts in order, got ' + partTags.join(','));
  check(html.includes('assets/app.css'), p + ' missing app.css reference');
  check(!html.includes('assets/lang/'), p + ' must not preload a language file (Stage A: load on choice only)');
  check(html.includes('<link rel="canonical"'), p + ' missing canonical');
  check(html.includes('property="og:image" id="ogImage" content="' + BASE + '/assets/og-image.png"'), p + ' missing absolute og:image');
  check(html.includes('name="twitter:image" id="twImage" content="' + BASE + '/assets/og-image.png"'), p + ' missing absolute twitter:image');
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
  check(doc.querySelectorAll('#view-home .card').length === 177, 'homepage grid should have 177 visible cards, got ' + doc.querySelectorAll('#view-home .card').length);
  check(!doc.querySelector('script[src*="assets/tool/"]'), 'Stage B: homepage must not fetch any tool module');
  check(Object.keys(dom.window.TOOL_MODULES || {}).length === 0, 'Stage B: homepage must load zero tool modules, got ' + Object.keys(dom.window.TOOL_MODULES || {}).length);
  check(doc.querySelectorAll('.catOpt').length === 21, 'homepage should have 21 category checkboxes');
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
    check(runSearch('') === 177, 'clearing search should show all 177 visible tools');
  }
  // T9 (8 Dec 2026): More filters modal + one icon per category on cards
  {
    check(doc.querySelectorAll('.modalCheck').length === 21, 'filter modal should have 21 checkboxes, got ' + doc.querySelectorAll('.modalCheck').length);
    check(doc.querySelectorAll('.catOptExtra').length === 13, '13 extra categories should be hidden inline, got ' + doc.querySelectorAll('.catOptExtra').length);
    check(!!doc.querySelector('#moreFiltersBtn'), 'More filters button missing');
    check(doc.querySelectorAll('#view-home .card .ic svg').length === 177, 'every homepage card should have an icon, got ' + doc.querySelectorAll('#view-home .card .ic svg').length);
    const icons = new Set([...doc.querySelectorAll('#view-home .card .ic svg')].map(s => s.innerHTML));
    check(icons.size === 177, 'cards should use 177 distinct per-tool icons, got ' + icons.size);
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
    check(doc.querySelectorAll('#view-home .card').length === 177, 'modal Clear all + Apply should restore all 177 visible tools, got ' + doc.querySelectorAll('#view-home .card').length);
    btn.dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    doc.querySelector('.modalCheck[value="math"]').checked = true;
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    check(!doc.querySelector('#filterModal')?.classList.contains('open'), 'Escape should close the modal');
    check(doc.querySelectorAll('#view-home .card').length === 177, 'Escape should not apply modal changes');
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
    check(doc.querySelectorAll('#view-home .card').length === 177, 'grid should still show 177 visible cards in Spanish');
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
notes.push(`tool pages rendering correctly in jsdom: ${toolOk}/178 (177 visible + 1 hidden noindex; merge-5 have no page, 301 only)`);

// info pages
for (const info of ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'verify-report']) {
  const { dom, errors } = await render(info + '/index.html', 'https://example.com/khansaab/' + info + '/');
  const doc = dom.window.document;
  if (errors.length) fails.push(info + ' JS errors: ' + errors.join(' | '));
  if (!doc.querySelector('#view-' + info)?.classList.contains('on')) fails.push(info + ': view not active on load');
  dom.window.close();
}

// Category hubs (17 Dec 2026): each hub page active, cards = category count,
// FAQ present, categories index lists 13 hubs.
for (const [slug, n] of [['free-pdf-tools-online',30],['free-image-tools-online',17],['finance-calculators-online-free',33],['health-calculators-online-free',13],['hardware-test-tools-online',30],['medical-test-checkers-online',30],['free-text-tools-online',4],['math-education-calculators-online',6],['ai-world-tools-online',8],['digital-money-and-crypto-tools-online',1],['internet-and-digital-network-tools-online',1],['digital-authenticity-and-forensics-tools-online',4],['digital-and-ai-world-tools-online',14]]) {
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
  check(doc.querySelectorAll('#catsTiles .hubTile').length === 13, 'categories: should list 13 hub tiles');
  dom.window.close();
}


// Blog hub + first guide (19 Dec 2026): hub lists the guide, guide page
// renders with table/steps/FAQ/tool links, language switch re-renders
// the guide (es + ur RTL), nav/footer carry the Guides link.
{
  const { dom, errors } = await render('blog/index.html', 'https://example.com/khansaab/blog/');
  const doc = dom.window.document;
  if (errors.length) fails.push('blog JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-blog')?.classList.contains('on'), 'blog: view not active');
  check((text(doc, '#blogTitle') || '').length > 10, 'blog: H1 empty');
  check(doc.querySelectorAll('#blogHub .blogCard').length === 5, 'blog: should list 5 guide cards, got ' + doc.querySelectorAll('#blogHub .blogCard').length);
  check((doc.querySelector('#blogHub .blogCard')?.getAttribute('href') || '').endsWith('blog/compress-pdf-for-job-application/'), 'blog: guide card href wrong: ' + doc.querySelector('#blogHub .blogCard')?.getAttribute('href'));
  dom.window.close();
}
{
  const { dom, errors } = await render('blog/compress-pdf-for-job-application/index.html', 'https://example.com/khansaab/blog/compress-pdf-for-job-application/');
  const doc = dom.window.document;
  if (errors.length) fails.push('blog guide JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-blog-post')?.classList.contains('on'), 'blog guide: view not active');
  check((text(doc, '#blogPostTitle') || '').includes('compress a PDF'), 'blog guide: H1 wrong: ' + text(doc, '#blogPostTitle'));
  check(doc.querySelectorAll('#blogPost .blogTable tbody tr').length === 3, 'blog guide: limit table should have 3 rows');
  check(doc.querySelectorAll('#blogPost .blogFaq details').length === 4, 'blog guide: should have 4 FAQs');
  check(doc.querySelectorAll('#blogPost .grid .card').length === 6, 'blog guide: should link 6 tools, got ' + doc.querySelectorAll('#blogPost .grid .card').length);
  const toolHref = doc.querySelector('#blogPost .grid .card a')?.getAttribute('href') || '';
  check(toolHref.startsWith('../../'), 'blog guide: tool links must climb two levels, got ' + toolHref);
  check(doc.querySelectorAll('a[data-i18n="navBlog"]').length >= 2, 'blog guide: nav+footer Guides links missing');
  // Language switch: inject real lang file, switch, guide must re-render.
  for (const [lang, needle] of [['es', 'comprimir un PDF'], ['ur', 'PDF']]) {
    const sc = doc.createElement('script');
    sc.textContent = langCode[lang];
    doc.head.appendChild(sc);
    const sel = doc.querySelector('#langSelect');
    sel.value = lang;
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 200));
    check((text(doc, '#blogPostTitle') || '').includes(needle), 'blog guide: H1 should re-render in ' + lang + ', got ' + text(doc, '#blogPostTitle'));
    check(doc.querySelector('#view-blog-post')?.classList.contains('on'), 'blog guide: view lost after ' + lang + ' switch');
  }
  check(doc.documentElement.dir === 'rtl', 'blog guide: Urdu should be rtl');
  dom.window.close();
}



// Miroriva Insights (19 Dec 2026, Zain: NO filter, blogger look): magazine
// hub with featured + 3 cards, category labels only, article page with
// byline/tools/sources/more, nav link, es/ur UI re-render.
{
  const { dom, errors } = await render('insights/index.html', 'https://example.com/khansaab/insights/');
  const doc = dom.window.document;
  if (errors.length) fails.push('insights JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-insights')?.classList.contains('on'), 'insights: view not active');
  check((text(doc, '#insTitle') || '').includes('Insights'), 'insights: H1 wrong');
  check(doc.querySelectorAll('#insightsHub .insFeat').length === 1, 'insights: featured story missing');
  check(doc.querySelectorAll('#insightsHub .insCard').length === 9, 'insights: should list 9 latest cards (10 total - featured)');
  check(doc.querySelectorAll('#insightsHub select').length === 0 && doc.querySelectorAll('#insightsHub button:not([data-rss-copy])').length === 0 && doc.querySelectorAll('#insightsHub [data-rss-copy]').length === 1 && doc.querySelectorAll('#insightsHub [data-blog-search]').length === 1, 'insights: NO category filter controls allowed (Zain); story search + RSS copy button only');
  check(doc.querySelectorAll('a[data-i18n="navInsights"]').length >= 1, 'insights: nav link missing');
  dom.window.close();
}
{
  const { dom, errors } = await render('insights/ai-tokens-explained/index.html', 'https://example.com/khansaab/insights/ai-tokens-explained/');
  const doc = dom.window.document;
  if (errors.length) fails.push('insights article JS errors: ' + errors.join(' | '));
  check(doc.querySelector('#view-insights-post')?.classList.contains('on'), 'insights article: view not active');
  check((text(doc, '#insPostTitle') || '').includes('AI Tokens'), 'insights article: H1 wrong');
  check(doc.querySelectorAll('#insightsPost .grid .card').length === 6, 'insights article: should link 6 tools');
  check(doc.querySelectorAll('#insightsPost .insCard').length === 9, 'insights article: more-from-Insights should list 9');
  check(doc.querySelectorAll('#insightsPost .blogSources li').length >= 2, 'insights article: sources missing');
  for (const lang of ['es', 'ur']) {
    const sc = doc.createElement('script'); sc.textContent = langCode[lang]; doc.head.appendChild(sc);
    const sel = doc.querySelector('#langSelect'); sel.value = lang;
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 200));
    check(doc.querySelector('#view-insights-post')?.classList.contains('on'), 'insights article: view lost after ' + lang);
    check((text(doc, '#insightsPost .blogByline') || '').length > 5, 'insights article: byline empty in ' + lang);
  }
  check(doc.documentElement.dir === 'rtl', 'insights article: Urdu should be rtl');
  dom.window.close();
}

// AI World batch 2 (19 Dec 2026): context fit verdict + strict parsing;
// Claude estimate range labelled, no API-key field anywhere.
{
  const { dom, errors } = await render('context-window-calculator/index.html', 'https://example.com/khansaab/context-window-calculator/');
  const doc = dom.window.document;
  if (errors.length) fails.push('context-window JS errors: ' + errors.join(' | '));
  for(let i=0;i<40&&!doc.querySelector('#cwcDoc');i++)await new Promise(r=>setTimeout(r,150));
  const set=(id,val)=>{doc.querySelector('#'+id).value=val;};
  set('cwcDoc','120000'); set('cwcHist','8000'); set('cwcReserve','4000');
  const sel=doc.querySelector('#cwcModel'); sel.selectedIndex=[...sel.options].findIndex(o=>o.text.includes('Claude Fable'));
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  const out=doc.querySelector('#cwcOut')?.textContent||'';
  check(out.includes('13.2%'), 'context: 132k/1M should show 13.2%, got ' + out.slice(0,120));
  check(((doc.querySelector('#cwcOut')?.textContent||'').match(/✓|✕/g)||[]).length>=20, 'context: comparison bars missing');
  set('cwcDoc','12.5');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  check(!(doc.querySelector('#cwcOut')?.textContent||'').includes('13.2%'), 'context: decimal input must clear previous result');
  dom.window.close();
}
{
  const { dom, errors } = await render('claude-token-counter/index.html', 'https://example.com/khansaab/claude-token-counter/');
  const doc = dom.window.document;
  if (errors.length) fails.push('claude-token JS errors: ' + errors.join(' | '));
  check(!doc.querySelector('input[type="password"]'), 'claude: must never ask for an API key');
  for(let i=0;i<40&&!doc.querySelector('#ctcText');i++)await new Promise(r=>setTimeout(r,150));
  doc.querySelector('#ctcText').value='Hello world, this is a test of the AI token counter.';
  doc.querySelector('#runBtn').click();
  for(let i=0;i<60&&!(doc.querySelector('#ctcOut')?.textContent||'').includes('estimate');i++)await new Promise(r=>setTimeout(r,500));
  const out=doc.querySelector('#ctcOut')?.textContent||'';
  check(out.includes('estimate'), 'claude: result must be labelled an estimate, got ' + out.slice(0,120));
  check(/1[0-9]\s*[-–]\s*2[0-9]/.test(out), 'claude: estimate range missing, got ' + out.slice(0,160));
  dom.window.close();
}


// AI World batch 3 (19 Dec 2026): subscription budget fit + annual
// billing; image cost with retries, break-even, input-fee honesty.
{
  const { dom, errors } = await render('ai-subscription-comparison/index.html', 'https://example.com/khansaab/ai-subscription-comparison/');
  const doc = dom.window.document;
  if (errors.length) fails.push('ai-subscription JS errors: ' + errors.join(' | '));
  for(let i=0;i<40&&!doc.querySelector('#ascBudget');i++)await new Promise(r=>setTimeout(r,150));
  const set=(id,val)=>{doc.querySelector('#'+id).value=val;};
  set('ascBudget','20'); set('ascDays','20');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  let out=doc.querySelector('#ascOut')?.textContent||'';
  check(out.includes('7 / 18')||out.includes('7/18'), 'subscription: $20 monthly should fit 7 of 18 plans, got ' + out.slice(0,200));
  check(out.includes('Google AI Plus'), 'subscription: cheapest plan missing');
  check(out.includes('Grok Premium'), 'subscription: closest above budget missing');
  check(out.includes('19 December 2026')||out.includes('19 Dec 2026'), 'subscription: checked date missing');
  check(!doc.querySelector('#ascOut a[href*="openai.com"], #ascOut a[href*="claude.com"], #ascOut a[href*="perplexity.ai"]'), 'subscription: no signup/affiliate links allowed');
  set('ascBilling','annual');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  out=doc.querySelector('#ascOut')?.textContent||'';
  check(out.includes('16.67'), 'subscription: annual Claude/Perplexity Pro should show 16.67/mo, got ' + out.slice(0,200));
  set('ascBudget','abc');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  check(!(doc.querySelector('#ascOut')?.textContent||'').includes('16.67'), 'subscription: invalid budget must clear previous result');
  dom.window.close();
}
{
  const { dom, errors } = await render('ai-image-generation-cost-calculator/index.html', 'https://example.com/khansaab/ai-image-generation-cost-calculator/');
  const doc = dom.window.document;
  if (errors.length) fails.push('ai-image-cost JS errors: ' + errors.join(' | '));
  for(let i=0;i<40&&!doc.querySelector('#aigKept');i++)await new Promise(r=>setTimeout(r,150));
  const set=(id,val)=>{doc.querySelector('#'+id).value=val;};
  set('aigKept','500'); set('aigRetries','3'); set('aigSub','30');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  let out=doc.querySelector('#aigOut')?.textContent||'';
  check(out.includes('50.40'), 'image cost: 500x3 Nano Banana 3 1K should be $50.40/mo, got ' + out.slice(0,200));
  check(out.includes('0.1008'), 'image cost: per kept image should be $0.1008');
  check(out.includes('298'), 'image cost: $30 break-even should be ~298 kept/month, got ' + out.slice(0,300));
  check(out.includes('19 December 2026')||out.includes('19 Dec 2026'), 'image cost: checked date missing');
  set('aigInputs','1');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  out=doc.querySelector('#aigOut')?.textContent||'';
  check(out.includes('⚠'), 'image cost: Google input-token warning missing when inputs>0');
  set('aigKept','-5');
  doc.querySelector('#runBtn').click();
  await new Promise(r=>setTimeout(r,200));
  check(!(doc.querySelector('#aigOut')?.textContent||'').includes('50.40'), 'image cost: invalid kept must clear previous result');
  dom.window.close();
}

// Digital & AI World first tools #136-#137 (19 Dec 2026): BTC checksum/
// types/secret-wipe/masked report; subnet IPv4/IPv6 exactness, /31,
// mask contiguity, split; umbrella breadcrumb.
{
  const { dom, errors } = await render('bitcoin-wallet-address-validator/index.html', 'https://example.com/khansaab/bitcoin-wallet-address-validator/');
  const doc = dom.window.document;
  if (errors.length) fails.push('btc-validator JS errors: ' + errors.join(' | '));
  for(let i=0;i<40&&!doc.querySelector('#btcAddr');i++)await new Promise(r=>setTimeout(r,150));
  const run=async(v)=>{doc.querySelector('#btcAddr').value=v;doc.querySelector('#runBtn').click();await new Promise(r=>setTimeout(r,200));return doc.querySelector('#btcOut')?.textContent||'';};
  let out=await run('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa');
  check(out.includes('VALID')&&out.includes('P2PKH')&&out.includes('1A1zP1…DivfNa'), 'btc: genesis should be valid P2PKH masked, got '+out.slice(0,200));
  check(!out.includes('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'), 'btc: result must not echo full address by default');
  out=await run('bc1p5d7rjq7g6rdk2yhzks9smlaqtedr4dekq08ge8ztwac72sfr9rusxg3297');
  check(out.includes('VALID')&&out.includes('Taproot'), 'btc: BIP-350 Taproot should be valid');
  out=await run('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNb');
  check(out.includes('INVALID'), 'btc: 1-char typo must fail checksum');
  out=await run('tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx');
  check(out.includes('VALID')&&/testnet/i.test(out), 'btc: testnet should be valid and flagged');
  const secret='abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  out=await run(secret);
  check(doc.querySelector('#btcAddr').value==='', 'btc: secret paste must wipe the input');
  check(out.includes('STOP')&&!out.includes('abandon'), 'btc: secret stop banner, never echoed');
  check((doc.querySelector('#tCatCrumb')?.textContent||'').includes('Digital & AI World'), 'btc: umbrella breadcrumb missing');
  dom.window.close();
}
{
  const { dom, errors } = await render('subnet-calculator/index.html', 'https://example.com/khansaab/subnet-calculator/');
  const doc = dom.window.document;
  if (errors.length) fails.push('subnet JS errors: ' + errors.join(' | '));
  for(let i=0;i<40&&!doc.querySelector('#subAddr');i++)await new Promise(r=>setTimeout(r,150));
  const set=(id,v)=>{doc.querySelector('#'+id).value=v;};
  const run=async()=>{doc.querySelector('#runBtn').click();await new Promise(r=>setTimeout(r,200));return doc.querySelector('#subOut')?.textContent||'';};
  set('subAddr','192.168.1.130'); set('subPrefix','26'); set('subSplit','');
  let out=await run();
  check(out.includes('192.168.1.128/26')&&out.includes('192.168.1.191')&&out.includes('62'), 'subnet: /26 example wrong, got '+out.slice(0,200));
  set('subAddr','192.168.1.1'); set('subPrefix','31');
  out=await run();
  check(out.includes('RFC 3021'), 'subnet: /31 RFC 3021 note missing');
  set('subAddr','192.168.1.130'); set('subPrefix',''); set('subMask','255.255.0.255');
  out=await run();
  check(!out.includes('192.168.1.128'), 'subnet: non-contiguous mask must be rejected and clear result');
  set('subMask',''); set('subMode','ipv6'); set('subAddr','2001:db8:abcd:12::1'); set('subPrefix','48');
  out=await run();
  check(out.includes('2001:db8:abcd::/48')&&out.includes('1208925819614629174706176'), 'subnet: IPv6 /48 exact count wrong, got '+out.slice(0,240));
  check((doc.querySelector('#tCatCrumb')?.textContent||'').includes('Digital & AI World'), 'subnet: umbrella breadcrumb missing');
  dom.window.close();
}

// Digital Authenticity & Forensics Rank 1 #138 (19 Dec 2026): evidence
// bands only, author hidden in brief, umbrella breadcrumb, disclaimer.
{
  const { dom, errors } = await render('check-if-pdf-was-edited/index.html', 'https://example.com/khansaab/check-if-pdf-was-edited/');
  const doc = dom.window.document;
  if (errors.length) fails.push('pdf-edited JS errors: ' + errors.join(' | '));
  for(let i=0;i<40&&!doc.querySelector('#pdfEdLabel');i++)await new Promise(r=>setTimeout(r,150));
  check((doc.querySelector('#tCatCrumb')?.textContent||'').includes('Digital & AI World') &&
        (doc.querySelector('#tCatCrumb')?.textContent||'').includes('Digital Authenticity'),
        'pdf-edited: umbrella>family breadcrumb missing, got '+(doc.querySelector('#tCatCrumb')?.textContent||''));
  check(doc.querySelector('#uploadBtn')?.tagName==='LABEL' &&
        doc.querySelector('#uploadBtn')?.getAttribute('for')==='fileInput',
        'pdf-edited: upload must be native label for fileInput');
  check((doc.body.textContent||'').includes('not proof that a document is genuine or fake'),
        'pdf-edited: disclaimer missing on page');
  const res = dom.window.eval(`(function(){
    var m=TOOL_MODULES['check-if-pdf-was-edited'];
    function bytes(s){var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
    var head='%PDF-1.7\\n1 0 obj<</Type/Catalog>>endobj\\n2 0 obj<</Title (Invoice) /Author (Secret Person) /Creator (Billing) /Producer (ReportLab) /CreationDate (D:20261201090000Z) /ModDate (D:20261201090000Z)>>endobj\\n3 0 obj<</Type/Page>>endobj\\n';
    var orig=m.analyse(bytes(head+'%%EOF\\n'));
    var edited=m.analyse(bytes(head+'%%EOF\\n2 0 obj<</Producer (iLovePDF) /ModDate (D:20261210090000Z)>>endobj\\n%%EOF\\n'));
    var notPdf=m.analyse(bytes('hello not a pdf at all........'));
    m.last={r:edited,label:'',reportId:'TFH-TEST',authorShown:false};
    var brief=m.brief(false);
    return {origBand:orig.band,editedBand:edited.band,notOk:notPdf.ok,
      codes:edited.findings.map(function(f){return f.code}).join(','),
      briefHasAuthor:brief.indexOf('Secret Person')>-1,
      briefHasDisclaimer:brief.indexOf('not proof')>-1};
  })()`);
  check(res.origBand==='A', 'pdf-edited: original sample should be band A, got '+res.origBand);
  check(res.editedBand==='C' && res.codes.includes('incremental-revisions') && res.codes.includes('editor-producer'),
        'pdf-edited: edited sample should be band C with revision+editor clues, got '+res.editedBand+' '+res.codes);
  check(res.notOk===false, 'pdf-edited: not-a-pdf must be rejected');
  check(res.briefHasAuthor===false, 'pdf-edited: author must be hidden in brief by default');
  check(res.briefHasDisclaimer===true, 'pdf-edited: disclaimer must be in brief');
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
    check(doc.querySelectorAll('#view-home .card').length === 177, 'Stage A: grid should show 177 visible cards in ' + l + ', got ' + doc.querySelectorAll('#view-home .card').length);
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

// Domain-Day additions 19 Dec 2026
{
  const home = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  check(home.includes('rel="preload" href="assets/app.css"'), 'preload app.css missing');
  check(home.includes('privacy-proof/'), 'footer privacy-proof link missing');
  const proof = fs.readFileSync(path.join(SITE, 'privacy-proof/index.html'), 'utf8');
  check(proof.includes('netTestBtn') && proof.includes('never leave your device'), 'privacy proof page incomplete');
  const llms = fs.readFileSync(path.join(SITE, 'llms.txt'), 'utf8');
  check((llms.match(/miroriva\.com\//g) || []).length >= 177, 'llms.txt missing visible tools');
  check(!/[^\x00-\x7F]/.test(llms), 'llms.txt must stay ASCII-only (charset mojibake, SEO 27 Dec)');
  // Building 27 Dec 2026: FAQ schema + privacy-line class guards.
  const ehPage = fs.readFileSync(path.join(SITE, 'email-header-analyzer/index.html'), 'utf8');
  check(ehPage.includes('"@type":"FAQPage"'), 'email-header: FAQPage schema missing');
  check(ehPage.includes('Your text stays in your browser'), 'email-header: privacy line must be text, not numbers');
  check(ehPage.includes('does not prove a message is safe'), 'email-header: honest authentication limit missing');
  const fgPage = fs.readFileSync(path.join(SITE, 'final-grade-calculator-what-do-i-need-on-final-exam/index.html'), 'utf8');
  check(fgPage.includes('To find the final-exam score you need'), 'final-grade: answer-first GEO desc missing');
  check(fgPage.includes('check your syllabus for rounding'), 'final-grade: honest estimate limit missing');
  // 29 Dec 2026 extra: ultrasound weeks/days must not be type=number
  // (comma-strip) and junk/non-whole days must plain-reject, never
  // silently default to 0 or round.
  const usJs = ['how-many-weeks-pregnant-calculator', 'pregnancy-due-date-calculator']
    .map(slug => fs.readFileSync(path.join(SITE, 'assets/tool', slug + '.js'), 'utf8')).join('');
  check(!/id=\\?"(wp|pd)Us(Weeks|Days)\\?" type=\\?"number/.test(usJs), 'ultrasound weeks/days still type=number');
  check(usJs.includes('whole weeks 0 to 42, plus whole days 0 to 6'), 'ultrasound whole-number guard missing');
  // 29 Dec 2026 Building: wider decimal-comma finance/education batch
  // (112 inputs) must not regress to type=number; junk guards present.
  const finJs = ['loan-emi-calculator-monthly-payment-online-free','final-grade-calculator-what-do-i-need-on-final-exam','car-loan-calculator']
    .map(slug => { try { return fs.readFileSync(path.join(SITE, 'assets/tool', slug + '.js'), 'utf8'); } catch { return ''; } }).join('');
  check(!/id=\\?"(emiAmt|emiRate|fgCur|clPrice)\\?" type=\\?"number/.test(finJs), 'finance decimal-comma inputs still type=number');
  check(finJs.includes('one entry is not a number'), 'finance junk guard missing');
  // 30 Dec 2026 extra: timed hardware tests must not record false
  // scores when the tab is hidden mid-test. FPS excludes >250ms
  // paused gaps (like refresh-rate); CPS x2 cancel plainly on hide.
  const fpsJs = fs.readFileSync(path.join(SITE, 'assets/tool/fps-test-online.js'), 'utf8');
  check(fpsJs.includes('dt>250') && fpsJs.includes('paused time was excluded'),
    'FPS background-gap exclusion missing');
  const cpsJs = fs.readFileSync(path.join(SITE, 'assets/tool/clicks-per-second-test.js'), 'utf8');
  check((cpsJs.match(/visibilitychange/g) || []).length >= 1 && cpsJs.includes('no score was recorded'),
    'CPS cancel-on-hide guard missing');
  // 30 Dec 2026 Building: last 47 type=number inputs converted
  // site-wide (decimal-comma + junk plain-reject); SEO LDL redirect
  // + GEO FAQ swaps; llms.txt lines unique.
  const toolJsAll = fs.readdirSync(path.join(SITE, 'assets/tool'))
    .filter(f => f.endsWith('.js'))
    .map(f => fs.readFileSync(path.join(SITE, 'assets/tool', f), 'utf8')).join('');
  check(!toolJsAll.includes('type="number"') && !toolJsAll.includes('type=\\"number'),
    'type=number input remains in a tool module');
  check(toolJsAll.includes('Check the APR and minimum payment in debt row'),
    'debt-row junk guard missing');
  check(toolJsAll.includes('Credits in course row'),
    'GPA credits junk guard missing');
  const redir = fs.readFileSync(path.join(SITE, '_redirects'), 'utf8');
  // 31 Dec 2026 extra (E42 merge-5, Zain approved 30 Dec): 5 weak
  // duplicates hidden, no page/module/sitemap/home presence, old
  // slugs 301 to canonicals, unique modes ported into canonicals.
  const MERGED5 = [['keyboard-tester-online-free','keyboard-test-online'],
    ['microphone-test-online-free-no-download','microphone-test-online'],
    ['webcam-test-online-free-no-signup','webcam-test-online'],
    ['speaker-test-stereo-left-right-online','speaker-test-online-left-right'],
    ['mouse-click-test-cps','clicks-per-second-test']];
  const homeHtml = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  for (const [oldSlug, target] of MERGED5) {
    check(redir.includes('/' + oldSlug + '/ /' + target + '/ 301'), 'merge-5 redirect missing: ' + oldSlug);
    check(!sitemap.includes('/' + oldSlug + '/'), 'merge-5 slug still in sitemap: ' + oldSlug);
    check(!homeHtml.includes(oldSlug), 'merge-5 slug still on homepage: ' + oldSlug);
    check(!fs.existsSync(path.join(SITE, oldSlug, 'index.html')), 'merge-5 page asset still built: ' + oldSlug);
    check(!fs.existsSync(path.join(SITE, 'assets/tool', oldSlug + '.js')), 'merge-5 module file still built: ' + oldSlug);
  }
  const spJs = fs.readFileSync(path.join(SITE, 'assets/tool/speaker-test-online-left-right.js'), 'utf8');
  check(spJs.includes('glideTone') && spJs.includes('mystery') && spJs.includes('Stereo sweep'),
    'speaker sweep/blind port missing');
  check(cpsJs.includes('btnRight') && cpsJs.includes('minGap') && cpsJs.includes('Fastest gap'),
    'CPS button tally/fastest-gap port missing');
  const kbJs = fs.readFileSync(path.join(SITE, 'assets/tool/keyboard-test-online.js'), 'utf8');
  check(kbJs.includes('chatter') && kbJs.includes('Possible double-press'),
    'keyboard chatter port missing');
  const micJs = fs.readFileSync(path.join(SITE, 'assets/tool/microphone-test-online.js'), 'utf8');
  check(micJs.includes('MediaRecorder') && micJs.includes('Record 5 seconds')
    && !micJs.includes('Nothing is recorded or uploaded'),
    'mic record/playback port or privacy wording missing');
  const camJs = fs.readFileSync(path.join(SITE, 'assets/tool/webcam-test-online.js'), 'utf8');
  check(camJs.includes('downloadSnap') && camJs.includes('Take snapshot')
    && !camJs.includes('Nothing is recorded or uploaded'),
    'webcam snapshot port or privacy wording missing');
  check(redir.includes('/ldl-mmol-to-mgdl-converter/ /ldl-cholesterol-calculator/ 301')
    && redir.includes('/tools/ldl-mmol-to-mgdl-converter/ /ldl-cholesterol-calculator/ 301'),
    'LDL old-URL 301 redirect missing');
  const ldlPage = fs.readFileSync(path.join(SITE, 'ldl-cholesterol-calculator/index.html'), 'utf8');
  check(ldlPage.includes('How do I convert LDL from mmol/L to mg/dL?')
    && ldlPage.includes('Multiply mmol/L by 38.67')
    && !ldlPage.includes('Are my files uploaded to a server?'),
    'LDL GEO FAQ swap missing or generic FAQ remains');
  check(ehPage.includes('What is the Authentication-Results line in an email header?')
    && !ehPage.includes('Are my files uploaded to a server?'),
    'email-header GEO FAQ swap missing or generic FAQ remains');
  const llmsLines = llms.split('\n').filter(l => l.startsWith('- ['));
  check(new Set(llmsLines).size === llmsLines.length, 'llms.txt duplicate entries');
  const kbPage = fs.readFileSync(path.join(SITE, 'keyboard-test-online/index.html'), 'utf8');
  check(kbPage.includes('Your inputs stay in your browser') && !kbPage.includes('Your numbers stay'),
    'hardware static privacy line must be inputs, not numbers');
  // Building 31 Dec 2026: typed-input class sweep. No noFile page may carry
  // the generic file-upload FAQ (visible or schema) or a visible upload box
  // in static HTML; file tools keep both. Variant title/H1 leads checked.
  {
    const reg = [];
    const coreJs = appPartNames.map(n => fs.readFileSync(path.join(SITE, 'assets', n), 'utf8')).join('');
    for (const ln of coreJs.split('\n')) {
      if (!ln.includes('cat:') && !ln.includes('"cat":')) continue;
      if (!ln.includes('keyword:') && !ln.includes('"keyword":')) continue; // registry only, not guides
      const slug = (ln.match(/(?:^|[,{]\s*)"?slug"?\s*:\s*['"]([^'"]+)['"]/) || [])[1];
      if (slug && !reg.some(r => r.slug === slug))
        reg.push({ slug, noFile: /"?noFile"?\s*:\s*true/.test(ln), mergedInto: /mergedInto/.test(ln) });
    }
    check(reg.length === 183, 'typed-sweep guard: registry parsed ' + reg.length + ' of 183');
    let typedBad = [], fileBad = [];
    for (const r of reg) {
      if (r.mergedInto) continue;
      const p = fs.readFileSync(path.join(SITE, r.slug, 'index.html'), 'utf8');
      const generic = p.includes('Are my files uploaded to a server?');
      const dropHidden = p.includes('id="drop" style="display:none"');
      if (r.noFile && (generic || !dropHidden)) typedBad.push(r.slug);
      if (!r.noFile && (!generic || dropHidden)) fileBad.push(r.slug);
    }
    check(typedBad.length === 0, 'typed pages with generic file FAQ or visible upload box: ' + typedBad.slice(0, 5).join(','));
    check(fileBad.length === 0, 'file pages missing generic FAQ or upload box hidden: ' + fileBad.slice(0, 5).join(','));
    const fg = fs.readFileSync(path.join(SITE, 'final-grade-calculator-what-do-i-need-on-final-exam/index.html'), 'utf8');
    check(fg.includes('Are the numbers I type sent anywhere?'), 'final-grade input FAQ missing');
    const micP = fs.readFileSync(path.join(SITE, 'microphone-test-online/index.html'), 'utf8');
    check(micP.includes('Is my camera or microphone stream sent anywhere?')
      && !micP.includes('never recorded, uploaded or stored'),
      'mic hardware FAQ / privacy honesty missing');
    const w2p = fs.readFileSync(path.join(SITE, 'word-to-pdf-for-job-application-online-free/index.html'), 'utf8');
    check(w2p.includes('<h1 id="tTitle">Word to PDF Converter Online Free</h1>'), 'word-to-pdf variant H1 missing');
    const c100 = fs.readFileSync(path.join(SITE, 'compress-pdf-below-100kb-for-email/index.html'), 'utf8');
    check(c100.includes('<h1 id="tTitle">Compress PDF to 100KB Online Free</h1>')
      && c100.includes('How do I compress a PDF to 100KB without losing quality?'),
      'compress-100kb variant H1 or GEO FAQ missing');
    const prot = fs.readFileSync(path.join(SITE, 'protect-pdf-with-password-online-free/index.html'), 'utf8');
    check(prot.includes('<h1 id="tTitle">Protect PDF With Password Online Free</h1>'), 'protect-pdf variant H1 missing');
  }
  // Extra 1 Jan 2027: shell trim. Every standalone page carries exactly
  // ONE SPA view (its own); tool pages must not contain the homepage
  // steps or legal-page text in raw HTML (crawler shell bloat).
  {
    const walk = (dir, depth) => fs.readdirSync(dir, { withFileTypes: true })
      .flatMap(e => e.isDirectory() && depth < 2 ? walk(path.join(dir, e.name), depth + 1)
        : (e.name === 'index.html' ? [path.join(dir, e.name)] : []));
    const allPages = walk(SITE, 0);
    const multiView = allPages.filter(f => {
      const h = fs.readFileSync(f, 'utf8');
      const views = h.match(/<main id="view-[a-z-]+"/g) || [];
      return views.length > 1;
    });
    check(multiView.length === 0, 'shell trim: pages with >1 view: ' + multiView.slice(0, 5).join(','));
    const micTrim = fs.readFileSync(path.join(SITE, 'microphone-test-online/index.html'), 'utf8');
    check(!micTrim.includes('id="homeSteps"') && !micTrim.includes('id="view-privacy"')
      && micTrim.includes('id="view-tool"'),
      'shell trim: mic page still carries home/legal shell');
    const coreTrim = fs.readFileSync(path.join(SITE, 'assets/app-1.js'), 'utf8');
    check(coreTrim.includes("var _searchEl=$('search')") && coreTrim.includes('if(drop&&fi)drop.addEventListener')
      && coreTrim.includes('var _runBtnEl=$('),
      'shell trim: runtime guards for absent views missing');
  }
  // Extra 2 Jan 2027: screen-reader announcement. #status (every error +
  // Done message) is a polite live region on tool pages, and medical/
  // health result containers get aria-live in openToolNow. Hardware Out
  // meters must stay non-live (continuous updates would flood).
  {
    const vit = fs.readFileSync(path.join(SITE, 'vitamin-d-level-checker/index.html'), 'utf8');
    check(vit.includes('<p id="status" role="status" aria-live="polite"'),
      'status live region missing on medical page');
    const micPage = fs.readFileSync(path.join(SITE, 'microphone-test-online/index.html'), 'utf8');
    check(micPage.includes('<p id="status" role="status" aria-live="polite"'),
      'status live region missing on hardware page');
    const coreLive = appPartNames.map(n => fs.readFileSync(path.join(SITE, 'assets', n), 'utf8')).join('');
    check(coreLive.includes("t.cat==='medical-tests'||t.cat==='health-fitness'")
      && coreLive.includes("querySelectorAll('div[id$=\"Out\"]')")
      && coreLive.includes("el.setAttribute('aria-live','polite')"),
      'medical/health Out aria-live wiring missing');
  }
  // Building 1 Jan 2027: How-to typed sweep + Protect permissions.
  {
    const coreAll = appPartNames.map(n => fs.readFileSync(path.join(SITE, 'assets', n), 'utf8')).join('');
    check(!coreAll.includes('Enter or upload') && !coreAll.includes('upload a file if the tool asks'),
      'typed How-to still mentions uploading a file (core)');
    check(coreAll.includes('function tfhSteps(t)') && coreAll.includes('Enter your result')
      && coreAll.includes('Paste or type your text') && coreAll.includes('Allow access'),
      'category How-to step branches missing');
    const langDir = path.join(SITE, 'assets/lang');
    const langBad = fs.readdirSync(langDir).filter(f => f.endsWith('.js'))
      .filter(f => /Enter or upload|Introduce o sube|Eingeben oder hochladen|Saisissez ou importez|Digite ou envie|Inserisci o carica|Voer in of upload/.test(fs.readFileSync(path.join(langDir, f), 'utf8')));
    check(langBad.length === 0, 'typed How-to upload wording left in lang packs: ' + langBad.join(','));
    const protTool = fs.readdirSync(path.join(SITE, 'assets/tool'))
      .map(f => fs.readFileSync(path.join(SITE, 'assets/tool', f), 'utf8')).join('');
    check(protTool.includes('opt-perm-print') && protTool.includes('opt-perm-copy') && protTool.includes('opt-perm-edit')
      && protTool.includes("printing:permPrint?'highResolution':false")
      && protTool.includes('Can the reader print or copy the protected PDF?'),
      'protect-pdf permissions controls/wiring/FAQ missing');
  }
  const sec = fs.readFileSync(path.join(SITE, '.well-known/security.txt'), 'utf8');
  check(sec.includes('Contact:') && sec.includes('Expires:'), 'security.txt incomplete');
  check(fs.existsSync(path.join(SITE, '.github/dependabot.yml')), 'dependabot.yml missing');
  const appJs = appPartNames.map(n => fs.readFileSync(path.join(SITE, 'assets', n), 'utf8')).join('');
  check(appJs.includes('tfh-noresult') && appJs.includes('wrongBtn') && appJs.includes('deviceBadge'), 'domain-day feature patch missing');
}

// NEW badge 10-day rule (Zain, 20 Dec 2026): NEW only for the first 10
// calendar days from registry added date; no manual isNew flag anywhere.
{
  check(!appJs.includes('isNew:true') && !appJs.includes('"isNew": true'), 'manual isNew flag still in app JS');
  const m = appJs.match(/function isNewTool\(t\)\{[\s\S]*?\n\}/);
  check(!!m, 'isNewTool function missing from app JS');
  if (m) {
    const isNewTool = eval('(' + m[0].replace('function isNewTool', 'function') + ')');
    const iso = (daysAgo) => { const d = new Date(); d.setDate(d.getDate() - daysAgo);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    check(isNewTool({ added: iso(0) }) === true, 'NEW badge: added today must show NEW');
    check(isNewTool({ added: iso(9) }) === true, 'NEW badge: added 9 days ago (10th day) must show NEW');
    check(isNewTool({ added: iso(10) }) === false, 'NEW badge: added 10 days ago must NOT show NEW');
    check(isNewTool({ added: iso(30) }) === false, 'NEW badge: added 30 days ago must NOT show NEW');
    check(isNewTool({}) === false, 'NEW badge: no added date must NOT show NEW');
    check(isNewTool({ added: iso(-1) }) === false, 'NEW badge: future added date must NOT show NEW');
  }
  const home = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const newBadges = (home.match(/class="badge new"/g) || []).length;
  notes.push('Homepage static NEW badges: ' + newBadges + ' (10-day rule; was 136 with manual flag)');
  // Lower bound is 0, not >0 (2 Jan 2027): cleanup-first means no new
  // tool for 10+ days is correct, so every NEW badge legitimately
  // expires. The isNewTool unit checks above prove the ageing logic;
  // the <100 upper bound still catches a manual-flag regression.
  check(newBadges >= 0 && newBadges < 100, 'homepage NEW badge count implausible: ' + newBadges);
}

// Toast redesign (Zain, 21 Dec 2026): bottom floating card with typed
// icon/progress, clears back-to-top corner, RTL progress origin,
// reduced-motion safe; old top-centre pill must never return.
{
  const home = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  check(home.includes('class="tfhToastIcon"') && home.includes('class="tfhToastText"') && home.includes('class="tfhToastProgress"'), 'toast icon/text/progress markup missing');
  check(home.includes('id="tfhToast" role="status" aria-live="polite"'), 'toast aria-live status missing');
  check(appCss.includes('#tfhToast{position:fixed;bottom:') && appCss.includes('right:76px'), 'toast bottom mobile position / back-to-top clearance missing');
  check(appCss.includes('@media(min-width:768px){#tfhToast{left:auto;right:84px'), 'toast desktop bottom-right (clear of back-to-top) missing');
  check(appCss.includes('html[dir="rtl"] .tfhToastProgress{transform-origin:right}'), 'toast RTL progress origin missing');
  check(appCss.includes('@media(prefers-reduced-motion:reduce){#tfhToast{transform:none'), 'toast reduced-motion rule missing');
  check(!appCss.includes('#tfhToast{position:fixed;top:'), 'old top-centre toast pill returned');
  check(appJs.includes('function tfhToast(msg,ms,type)'), 'typed tfhToast signature missing');
  check(appJs.includes("'star':'removed'") || appJs.includes("added?'star':'removed'"), 'favourite star/removed toast types missing');
}

// Download-format guard (21 Dec 2026, Zain catch: Refresh Rate gave
// .txt). EVERY registry tool is classified: result downloads must be
// branded PDF reports (calc/proof profile or the tool's own
// TFH_REPORT, medical included); real converted files stay real;
// .txt only where text IS the requested output. A future tool in a
// new category, or a result tool with no PDF path, fails verify —
// it cannot ship with the wrong download format unnoticed.
{
  const CALC_CATS = ['loan-finance','income-tax','saving-investing','student-education','health-fitness','math','time-date'];
  const PROOF_CATS = ['hardware-tests','ai-world','digital-money-crypto','internet-network','digital-authenticity-forensics'];
  const FILE_CATS = ['pdf-compress','pdf-convert','pdf-edit','image-compress','image-resize','image-convert','image-edit'];
  const TXT_REAL = ['extract-text-scanned-pdf','remove-duplicate-lines','image-to-text'];
  const GUIDE_ONLY = []; // 23 Dec 2026: word-to-pdf + protect-pdf are now REAL converters; no guide-only tools may ship // honest guide, no upload/process/download promised (23 Dec 2026: heic-to-jpg now really converts in-browser where HEIC decode exists)
  for (const c of [...CALC_CATS, ...PROOF_CATS])
    check(appJs.includes("'" + c + "'"), 'download guard: core tfhReportProfileFor missing category ' + c);
  check(appJs.includes("tool.id==='character-counter'"), 'download guard: character-counter proof profile missing');
  check(appJs.includes('function tfhBuildReportFromText'), 'download guard: tfhBuildReportFromText missing');
  const reg = [];
  for (const ln of appJs.split('\n')) {
    if (!ln.includes('cat:') && !ln.includes('"cat":')) continue;
    const id = (ln.match(/(?:^|[,{]\s*)"?id"?\s*:\s*['"]([^'"]+)['"]/) || [])[1];
    const slug = (ln.match(/(?:^|[,{]\s*)"?slug"?\s*:\s*['"]([^'"]+)['"]/) || [])[1];
    const cat = (ln.match(/(?:^|[,{]\s*)"?cat"?\s*:\s*['"]([^'"]+)['"]/) || [])[1];
    if (id && slug && cat && toolCode[slug] !== undefined) reg.push({ id, slug, cat });
  }
  const seen = new Set(); const tools = reg.filter(t => !seen.has(t.id) && seen.add(t.id));
  check(tools.length === toolSlugsB.length, 'download guard: registry parsed ' + tools.length + ' of ' + toolSlugsB.length + ' tools');
  let pdfReports = 0, realFiles = 0, txtReal = 0, guideOnly = 0;
  for (const t of tools) {
    const code = toolCode[t.slug] || '';
    const hasTxtDone = /(?:U|SharedUtils)\.done\([^)]*\.txt/.test(code) || code.includes("type:'text/plain'}),") && code.includes('.txt');
    const hasDone = /(?:U|SharedUtils)\.done\(/.test(code) || code.includes('tfhDispRun') || code.includes('extraDownload');
    if (GUIDE_ONLY.includes(t.id)) { guideOnly++; continue; }
    if (FILE_CATS.includes(t.cat)) {
      realFiles++;
      check(hasDone, 'download guard: file tool ' + t.id + ' has no download path');
      check(!CALC_CATS.includes(t.cat) && !PROOF_CATS.includes(t.cat), 'download guard: file tool ' + t.id + ' wrongly in report profile');
    } else if (TXT_REAL.includes(t.id)) {
      txtReal++;
      check(hasTxtDone, 'download guard: text-output tool ' + t.id + ' lost its .txt output');
    } else if (CALC_CATS.includes(t.cat) || PROOF_CATS.includes(t.cat) || t.id === 'character-counter') {
      pdfReports++;
      check(hasTxtDone || code.includes('TFH_REPORT') || /tfh(Disp|Scr|Vp|Tv)Run/.test(code),
        'download guard: result tool ' + t.id + ' (' + t.cat + ') has no .txt brief for the PDF interceptor / no TFH_REPORT');
    } else if (t.cat === 'medical-tests') {
      pdfReports++;
      check(code.includes('TFH_REPORT') || code.includes('cfg:') || code.includes('kind:'),
        'download guard: medical tool ' + t.id + ' has no TFH_REPORT / shared medical runner');
    } else {
      check(false, 'download guard: tool ' + t.id + ' category ' + t.cat + ' is unclassified — decide PDF report vs real file before shipping');
    }
  }
  notes.push('Download-format ledger: ' + tools.length + ' tools = ' + pdfReports + ' PDF reports + ' + realFiles + ' real converted files + ' + txtReal + ' txt-as-output + ' + guideOnly + ' guide-only (21 Dec 2026 guard)');
}


// No-guide-only guard (23 Dec 2026 evening, Zain Word-to-PDF catch):
// guide-only tool pages give the visitor no benefit and are banned.
// Word-to-PDF must really convert .docx in-browser; Protect PDF must
// really AES-256 encrypt. HEIC keeps its honest decode-failure path.
{
  check(!appJs.includes('guideOnly:true'), 'no-guide-only: a guideOnly tool flag is present — build it for real or remove the page');
  const protect = toolCode['protect-pdf-with-password-online-free'] || '';
  const word = toolCode['word-to-pdf-for-job-application-online-free'] || '';
  const heic = toolCode['heic-to-jpg-converter-online-free-no-signup'] || '';
  check(word.includes('mirorivaDocxToPdf'), 'word-to-pdf: real docx converter missing');
  check(word.includes("type:'application/pdf'}),outName"), 'word-to-pdf: real PDF download path missing');
  check(!word.includes('guide only'), 'word-to-pdf: stale guide-only copy present');
  check(protect.includes('ensureEncryptLib') && protect.includes('doc.encrypt('), 'protect-pdf: real AES-256 encrypt path missing');
  check(protect.includes('-protected.pdf'), 'protect-pdf: protected download path missing');
  check(!protect.includes('Guide only'), 'protect-pdf: stale guide-only copy present');
  check(!protect.includes('Please upload a .docx'), 'protect-pdf: still has Word .docx error copy');
  check(heic.includes('could not decode this HEIC photo'), 'heic-to-jpg: honest decode-failure message missing');
  check(heic.includes("image/jpeg") && heic.includes("'.jpg'"), 'heic-to-jpg: real JPG download path missing');
  check(!heic.includes('Please upload a .docx'), 'heic-to-jpg: still has Word .docx error copy');
}

// Report-clarity guard (23 Dec 2026, Zain microphone catch): big
// Done PASS/FAIL/result top, summary below, deduped rows, meaningful
// status chips (never 'Summary'), explicit next step, no above/below
// on-screen wording copied into PDF.
{
  for (const needle of ["Done — PASS ✓","Done — FAIL ✗","Done — result ready","Next step:","• Recorded","✓ Working","✗ Check this"])
    check(appJs.includes(needle), 'report clarity guard missing: ' + needle);
  check(!/statusWord\s*:\s*['"]Summary['"]/.test(appJs), 'report clarity: meaningless Summary status chip present');
}

// QA design checklist guard (21 Dec 2026, Zain-approved adapted plan):
// 44px tap targets + 8px gaps, tabular numbers, umbrella count honesty,
// archetype privacy copy. Hacker gate covers 390/768/1440/1920 overflow,
// print, related relevance journeys before push.
{
  check(appCss.includes('.sbtn{min-height:44px'), 'QA: .sbtn tap target must be 44px');
  check(appCss.includes('#langSelect{min-height:44px}'), 'QA: language select tap target must be 44px');
  check(appCss.includes('.bugModalClose{width:44px;height:44px'), 'QA: modal close tap target must be 44px');
  check(appCss.includes('.btnRow{gap:8px}'), 'QA: action button gap must be 8px');
  check(appCss.includes('font-variant-numeric:tabular-nums'), 'QA: tabular numbers missing');
  check(appCss.includes('.badge{padding:4px 12px}'), 'QA: pill horizontal padding must be 12px');
  check(appJs.includes("hub.slug==='digital-and-ai-world-tools-online'"), 'QA: umbrella tile labelling missing in core');
  check(appJs.includes("return 'privacyCalc'"), 'QA: archetype privacy copy (no upload wording on calculators) missing');
  const catsHtml = fs.readFileSync(path.join(SITE, 'categories/index.html'), 'utf8');
  check(catsHtml.includes('Umbrella group'), 'QA: categories page umbrella label missing');
  check(catsHtml.includes((toolSlugsB.length-1) + ' free tools in 12 categories'), 'QA: categories intro must reconcile tool total / 12 categories (umbrella excluded)');
  const tileCounts = [...catsHtml.matchAll(/<span>(\d+) free tools?<\/span>/g)].map(m => +m[1]);
  check(tileCounts.reduce((a, b) => a + b, 0) === toolSlugsB.length-1, 'QA: category tile counts must sum to visible tool total (183 registry minus hidden handwritten), got ' + tileCounts.reduce((a, b) => a + b, 0) + ' from ' + tileCounts.join('+'));
  check(appCss.includes('QA design rollout ALL pages'), 'QA rollout: all-pages design layer missing');
  check(appCss.includes('body[data-arch="health"]{--arch:#0e7c86}'), 'QA rollout: health teal accent missing');
  check(appCss.includes('#tControls div[id$="Out"]:not(:empty)'), 'QA rollout: unified result output panel missing');
  check(appJs.includes('function tfhArchFor(cat)'), 'QA rollout: archetype mapping missing');
  check(appJs.includes('document.body.dataset.arch=tfhArchFor(t.cat)'), 'QA rollout: archetype not applied on tool open');
  // QA evaluator 6 visual bugs (21 Dec 2026 22:02): never regress
  check(appCss.includes('.bugRow{display:flex;flex-wrap:wrap;gap:8px'), 'QA6 bug1: feedback row 8px gap missing');
  check(appCss.includes('.navlinks a.drawerOnly{display:none}'), 'QA6 bug2: drawer-only links must hide on desktop (specificity)');
  check(appCss.includes('.navlinks a{white-space:nowrap'), 'QA6 bug2: nav links must not wrap');
  check(appCss.includes('#tControls>p,#tControls>.note'), 'QA6 bug3: paired-grid intro full width missing');
  const cmpJs = fs.readFileSync(path.join(SITE, 'assets/tool/compress-pdf-below-100kb-for-email.js'), 'utf8');
  check(!cmpJs.includes("var note=bytes.length<=102400?'🎉"), 'QA6 bug4: compress celebration must guard output<input');
  check(cmpJs.includes("bytes.length<files[0].size&&bytes.length<=102400"), 'QA6 bug4: compress-100KB smaller guard missing');
  const vitJs = fs.readFileSync(path.join(SITE, 'assets/tool/vitamin-d-level-checker.js'), 'utf8');
  check(!vitJs.includes('tfhMedRangeBar(ng,30,100)'), 'QA6 bug5: Vitamin D must show single gauge (no old medBar)');
  check(appJs.includes(":'privacyInputs'"), 'QA6 bug6: hardware privacy noun must be inputs');
  // RSS visitor experience + unique story banners (Zain catches 21 Dec 2026 23:08)
  for (const rel of ['blog/rss.xml', 'insights/rss.xml']) {
    const xml = fs.readFileSync(path.join(SITE, rel), 'utf8');
    check(xml.includes('<?xml-stylesheet type="text/xsl" href="../rss-feed.xsl"?>'), 'RSS: ' + rel + ' must carry XSLT so humans never see raw XML');
    check(xml.includes('<rss version="2.0"') && xml.includes('<item>'), 'RSS: ' + rel + ' must stay valid RSS 2.0 with items');
  }
  check(fs.existsSync(path.join(SITE, 'rss-feed.xsl')), 'RSS: rss-feed.xsl missing');
  for (const rel of ['blog/index.html', 'insights/index.html']) {
    const hub = fs.readFileSync(path.join(SITE, rel), 'utf8');
    check(hub.includes('data-rss-copy='), 'RSS: ' + rel + ' button must copy feed link, not open raw XML');
    check(!hub.includes('href="../blog/rss.xml"') && !hub.includes('href="../insights/rss.xml"'), 'RSS: ' + rel + ' must not link straight to raw XML');
    check(hub.includes('storyArt'), 'Banners: ' + rel + ' must use unique story artwork');
  }
  check(appJs.includes('blogRssCopied'), 'RSS: copied toast string missing in app.js');
  check(!appJs.includes('blogCardArt insArtTech'), 'Banners: repeated pencil/blue guide template must not return');
  const artSlugs = [...appJs.matchAll(/"([a-z0-9-]+)":\s*"<svg viewBox=/g)].map(m => m[1]);
  check(new Set(artSlugs).size >= 13, 'Banners: expected >=13 unique story scenes, got ' + new Set(artSlugs).size);
  notes.push('QA design guard: 44px taps, 8px gaps, tabular numbers, umbrella counts sum to tool total, all-pages archetype rollout, evaluator 6-bug guards');
}


// PM auto-command batch 1 Jan 2027 guards: search-suggestion canonical
// routing, info-page same-origin CSS + overflow guard, keyboard FAQ colour,
// Security F32/F33. Never regress.
{
  check(!appJs.includes("closeSuggest();location.hash='#/'+t.slug"), 'PM1: search suggestion must not hash-route (blanked shell-trimmed home)');
  check((appJs.match(/closeSuggest\(\);(?:var pickedSlug=[^;]+;)?if\(window\.__goTool\)window\.__goTool\(pickedSlug\)/g)||[]).length===2, 'PM1: both suggestion picks (click+Enter) must use __goTool canonical /slug/');
  check(appJs.includes("if(t&&!$('view-tool'))"), 'PM1: route() stale-hash blank guard missing');
  check(appCss.includes('html{scroll-behavior:smooth;overflow-x:clip}') && appCss.includes('body{overflow-x:clip}'), 'PM1: overflow-x clip guard missing from app.css');
  for (const slug of ['privacy-proof','help','accessibility','request-a-tool','whats-new']) {
    const page = fs.readFileSync(path.join(SITE, slug, 'index.html'), 'utf8');
    check(page.includes('href="../assets/app.css"'), 'PM1: ' + slug + ' must load same-origin ../assets/app.css');
    check(!page.includes('miroriva.com/assets/app.css'), 'PM1: ' + slug + ' must not load absolute live app.css');
  }
  const kb = fs.readFileSync(path.join(SITE, 'keyboard-test-online/index.html'), 'utf8');
  check(!kb.includes('stay blue'), 'PM1: keyboard FAQ stale blue wording returned');
  check(kb.includes('stay coral orange'), 'PM1: keyboard FAQ coral wording missing (visible+schema)');
  const headers = fs.readFileSync(path.join(SITE, '_headers'), 'utf8');
  check(headers.includes('geolocation=()') && headers.includes('display-capture=()'), 'F32: Permissions-Policy geolocation/display-capture must be ()');
  check(headers.includes('camera=(self)') && headers.includes('microphone=(self)'), 'F32: camera/microphone (self) must stay for hardware tools');
  const priv = fs.readFileSync(path.join(SITE, 'privacy/index.html'), 'utf8');
  check(priv.includes('Extract Text From Scanned PDF') && priv.includes('Convert Scanned PDF to Word'), 'F33: Privacy OCR wording must name scanned-PDF tools');
  notes.push('PM 1 Jan guards: suggestion canonical routing x2 + route blank guard, 5 info pages same-origin CSS + overflow clip, keyboard coral FAQ, F32/F33');
}

console.log('NOTES:\n' + notes.join('\n'));
if (fails.length) {
  console.log('\nFAILURES (' + fails.length + '):\n' + fails.map(f => ' - ' + f).join('\n'));
  process.exit(1);
}
console.log('\nALL CHECKS PASSED');
