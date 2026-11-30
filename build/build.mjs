// Standalone-pages generator for ToolForgeHub.
// Source of truth: the current toolforgehub artifact source (~/workspace/ts-spaces/toolforgehub/index.html).
// Output: a static multi-page site — one real HTML page per tool (+ home + info pages),
// shared assets/app.css + assets/app.js, sitemap.xml, robots.txt.
// Domain-agnostic: every internal link is relative. The ONLY place an absolute URL
// appears is canonical / hreflang / sitemap, and those come from ONE value:
// site.config.json -> baseUrl. To point the site at a new .com later, change
// baseUrl there and re-run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import * as acorn from 'acorn';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = '/home/hatch/workspace/ts-spaces/toolforgehub/index.html';
const OUT = path.join(__dirname, 'site');
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.config.json'), 'utf8'));
const BASE = CONFIG.baseUrl.replace(/\/+$/, ''); // e.g. https://xain1818.github.io/khansaab
const TODAY = '2026-11-30';
const LANGS = ['en','es','hi','zh','ar','pt','bn','ru','ja','de','fr','ur','id','tr','it','nl','ko','vi','th','pl','fa','ta','te','mr','gu'];

const src = fs.readFileSync(SRC, 'utf8');
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const escAttr = (s) => esc(s).replace(/'/g, '&#39;');

// ---- extract JS data with a real parser (acorn): exact source ranges ----
const mainScriptStart = src.indexOf('<script>\n', src.indexOf('</style>'));
const mainScriptEnd = src.lastIndexOf('</script>');
const mainScript = src.slice(mainScriptStart + '<script>\n'.length, mainScriptEnd);
const ast = acorn.parse(mainScript, { ecmaVersion: 2022 });
function evalDeclarator(name) {
  for (const st of ast.body) {
    if (st.type !== 'VariableDeclaration') continue;
    for (const d of st.declarations) {
      if (d.id.name === name) {
        return vm.runInNewContext('(' + mainScript.slice(d.init.start, d.init.end) + ')', {}, { timeout: 5000 });
      }
    }
  }
  throw new Error('declarator not found: ' + name);
}

const REGISTRY = evalDeclarator('TOOL_REGISTRY');
const MODULES = evalDeclarator('TOOL_MODULES');
const SEO_CONTENT = evalDeclarator('SEO_CONTENT');
const UI_EN = evalDeclarator('UI_EN');

if (REGISTRY.length !== 34) throw new Error('expected 34 registry entries, got ' + REGISTRY.length);
const slugs = REGISTRY.map(t => t.slug);
if (new Set(slugs).size !== slugs.length) throw new Error('duplicate slugs in registry');

// ---- shared CSS / JS ----
let css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
// T5 (30 Nov 2026): static homepage cards are real <a class="card"> links —
// keep the site's blue link colour / hover underline off the card itself.
css += '\na.card{color:inherit}a.card:hover{text-decoration:none}\n';
// L1 (30 Nov 2026): demoted H1s keep their exact look — .heroH1 mirrors
// .hero h1, .infoH1 mirrors .prose h1 (including the browser-default h1 margin).
css += '.hero .heroH1{font-size:clamp(32px,5vw,44px);line-height:1.15;margin:0 auto 16px;letter-spacing:-.02em;font-weight:700;max-width:760px;text-wrap:balance}\n';
css += '.prose .infoH1{font-size:clamp(27px,4.4vw,34px);letter-spacing:-.018em;line-height:1.2;font-weight:700;color:var(--ink);margin:.67em 0}\n';
let js = mainScript;

// ---- patch the app JS for pretty URLs (hash -> real paths) ----
// 1) Router: prefer the page's own slug (set by a tiny boot script), then hash
//    (back-compat), then derive from the URL path (works under any base path).
const routePatch = `function routeFromPath(){try{var p=location.pathname.replace(/\\/index\\.html$/,'').replace(/\\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(!seg)return '';if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))return seg;if(['about','contact','privacy','terms','disclaimer'].indexOf(seg)>=0)return seg;return '';}catch(e){return '';}}
window.__goTool=function(slug){var depth=0;try{if(window.__PAGE_SLUG)depth=1;else{var p=location.pathname.replace(/\\/index\\.html$/,'').replace(/\\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(['about','contact','privacy','terms','disclaimer'].indexOf(seg)>=0)depth=1;else if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))depth=1;}}catch(e){}location.href=(depth?'../':'')+slug+'/';};
`;
if (!js.includes("var h=location.hash.replace(/^#\\//,'');")) throw new Error('route() signature not found — source changed');
js = js.replace(
  "var h=location.hash.replace(/^#\\//,'');",
  "var h=(window.__PAGE_SLUG||'')||location.hash.replace(/^#\\//,'')||routeFromPath();"
);
// 2) Tool cards: navigate to the real page instead of setting the hash.
if (!js.includes("location.hash=\\'#/'+t.slug+'\\'")) throw new Error('cardHTML onclick not found — source changed');
js = js.replace("location.hash=\\'#/'+t.slug+'\\'", "__goTool(t.slug)");
js = routePatch + js;
// L2 (30 Nov 2026): how-to/SEO text inside tool modules links to other tools
// with hash hrefs (href="#/slug"). On standalone pages __PAGE_SLUG wins over
// the hash in route(), so clicking one re-rendered the same page instead of
// navigating. The artifact SPA still needs the hash form, so the conversion
// happens here, in the generator: real relative links in assets/app.js.
// The links appear in two forms — plain quotes in single-quoted JS strings
// (href="#/slug") and escaped quotes in double-quoted JS strings
// (href=\"#/slug") — one pattern with an optional backslash covers both.
js = js.replace(/href=(\\?")#\/([^"\\]+)(\\?")/g, function (m, q1, slug, q2) {
  return 'href=' + q1 + '../' + slug + '/' + q2;
});

// ---- page helpers ----
function headMeta({ title, meta, path: relPath, jsonLd }) {
  const abs = BASE + relPath;
  const hreflang = ['x-default', ...LANGS].map(l => {
    const href = l === 'x-default' ? abs : abs + (l === 'en' ? '' : '?lang=' + l);
    // en keeps the clean URL; other languages use ?lang=
    const h = l === 'x-default' ? abs : (l === 'en' ? abs : abs + '?lang=' + l);
    return `<link rel="alternate" hreflang="${l}" href="${escAttr(h)}"/>`;
  }).join('\n');
  return { title, meta, abs, hreflang, jsonLd };
}

function transformPage(html, opts) {
  // opts: {rel ('../' or ''), title, meta, canonicalPath, jsonLd, pageSlug, prefill}
  let out = html;
  // --- head: title / meta / og / twitter / json-ld / canonical / hreflang ---
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(opts.title)}</title>`);
  out = out.replace(/(<meta name="description" id="metaDesc" content=")[^"]*("\/>)/, `$1${escAttr(opts.meta)}$2`);
  out = out.replace(/(<meta property="og:title" id="ogTitle" content=")[^"]*("\/>)/, `$1${escAttr(opts.title)}$2`);
  out = out.replace(/(<meta property="og:description" id="ogDesc" content=")[^"]*("\/>)/, `$1${escAttr(opts.meta)}$2`);
  out = out.replace(/(<meta name="twitter:title" id="twTitle" content=")[^"]*("\/>)/, `$1${escAttr(opts.title)}$2`);
  out = out.replace(/(<meta name="twitter:description" id="twDesc" content=")[^"]*("\/>)/, `$1${escAttr(opts.meta)}$2`);
  // replace the WebSite JSON-LD block with the page-specific one
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${opts.jsonLd}</script>`);
  // replace the whole hreflang block (absolute github.io links) with config-based ones
  const hlStart = out.indexOf('<link rel="alternate" hreflang="x-default"');
  const hlEnd = out.indexOf('/>', out.lastIndexOf('<link rel="alternate" hreflang="gu"')) + 2;
  if (hlStart < 0 || hlEnd < 2) throw new Error('hreflang block not found');
  const abs = BASE + opts.canonicalPath;
  const hreflang = ['x-default', ...LANGS].map(l => {
    const href = (l === 'x-default' || l === 'en') ? abs : abs + '?lang=' + l;
    return `<link rel="alternate" hreflang="${l}" href="${escAttr(href)}"/>`;
  }).join('\n');
  out = out.slice(0, hlStart) + hreflang + out.slice(hlEnd);
  // canonical (absolute, from the single config value)
  out = out.replace('</title>', `</title>\n<link rel="canonical" href="${escAttr(abs)}"/>`);
  // --- CSS: inline <style> -> shared stylesheet ---
  out = out.replace(/<style>[\s\S]*?<\/style>/, `<link rel="stylesheet" href="${opts.rel}assets/app.css"/>`);
  // --- JS: inline main script -> boot script + shared script ---
  const boot = opts.pageSlug === null
    ? `<script>window.__PAGE_SLUG='';</script>`
    : `<script>window.__PAGE_SLUG='${opts.pageSlug}';</script>`;
  out = out.replace(/<script>\n\/\* =+[\s\S]*?<\/script>\n<\/body>/,
    `${boot}\n<script src="${opts.rel}assets/app.js"></script>\n</body>`);
  // --- hash links -> relative pretty links ---
  const rewriteHashLinks = (html) => html.replace(/href="#\/([^"]*)"/g, (m, target) => {
    const t = target.replace(/\/$/, '');
    // L3 (30 Nov 2026): the home link ("#/") must never become href="" — it
    // reloaded the page instead of navigating. Home is "./" from the homepage
    // and "../" from a subpage (relative, so it works under any base path,
    // e.g. /khansaab/ on GitHub Pages — never "/").
    const dest = t === '' ? (opts.rel || './') : opts.rel + t + '/';
    return `href="${dest}"`;
  });
  out = rewriteHashLinks(out);
  // --- static prefill (tool pages): content visible before/without JS ---
  if (opts.prefill) out = opts.prefill(out);
  // prefilled how-to text can itself contain hash links — rewrite those too
  out = rewriteHashLinks(out);
  // --- L1 (30 Nov 2026): one H1 per page. The shared shell carries 7 H1s
  // (hero + tool + 5 info pages) because the artifact is a single-file SPA
  // where every view lives in one DOM. On a standalone page only one view is
  // ever visible, so the hidden views' H1s are demoted to styled <p>s.
  // The homepage keeps its real hero H1; tool pages keep #tTitle; info pages
  // keep their own H1. Everything else hidden on that page is demoted:
  // hero H1 -> <p class="heroH1">, info H1s -> <p class="infoH1">, and the
  // empty #tTitle (hidden on home/info pages) -> <p id="tTitle">.
  if (opts.pageSlug !== null) {
    out = out.replace(/<h1 id="heroH1">([\s\S]*?)<\/h1>/, '<p id="heroH1" class="heroH1">$1</p>');
  }
  const INFO_H1 = { about: 'About ToolForgeHub', contact: 'Contact', privacy: 'Privacy Policy', terms: 'Terms of Service', disclaimer: 'Disclaimer' };
  for (const [slug, text] of Object.entries(INFO_H1)) {
    if (slug === opts.pageSlug) continue;
    out = out.replace(`<h1>${text}</h1>`, `<p class="infoH1">${text}</p>`);
  }
  const isToolPage = opts.pageSlug !== null && !INFO_H1[opts.pageSlug];
  if (!isToolPage) {
    out = out.replace('<h1 id="tTitle"></h1>', '<p id="tTitle"></p>');
  }
  return out;
}

function faqList(t) {
  const base = [UI_EN.faqFree, UI_EN.faqUpload, UI_EN.faqMobile];
  if (t.id === 'unlock-pdf') base.unshift(['Should I unlock someone else’s PDF?', 'No. Use this tool only on your own files — for example a statement or certificate issued to you that has copy/print restrictions. Never use it on a file that belongs to someone else.']);
  if (t.partial) base.unshift(UI_EN.faqPartial);
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  const extra = mod.faqs || seo.faqs || [];
  return base.concat(extra);
}
function relatedTools(t) {
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  const ids = (mod.related || seo.related || null);
  const list = ids ? ids.map(id => REGISTRY.find(x => x.id === id)).filter(Boolean)
    : REGISTRY.filter(x => x.id !== t.id).slice(0, 3);
  return list;
}
function cardStatic(rel, t) {
  return `<article class="card"><a href="${rel}${t.slug}/" style="display:block;color:inherit;text-decoration:none"><h3>${esc(t.title)}</h3><p>${esc(t.desc.split('.')[0])}.</p><span class="slug">/${t.slug}</span></a></article>`;
}

// ---- T5 (30 Nov 2026): static homepage grid --------------------------------
// The homepage grid is JS-rendered (renderGrid), so a no-JS crawl of the live
// homepage found no tool links at all. Prefill #toolsGrid with the same 34
// cards as real <a class="card"> links, grouped exactly like renderGrid
// (CAT_ORDER groups with counts, English labels). app.js replaces the grid on
// load, so search/filter keep working exactly as now. Icons come from the
// artifact's own IC map; badge/label text from UI_EN — no invented copy.
const CAT_ORDER_S = evalDeclarator('CAT_ORDER');
const CAT_LABEL_S = evalDeclarator('CAT_LABEL');
const IC_MAP = (() => {
  const m = mainScript.match(/var IC=(\{.*?\});/s);
  if (!m) throw new Error('card icon map (IC) not found — source changed');
  const ic = vm.runInNewContext('(' + m[1] + ')', {}, { timeout: 5000 });
  for (const k of ['pdf', 'image', 'calc', 'text', 'convert'])
    if (!ic[k] || !ic[k].includes('<svg')) throw new Error('card icon missing for category: ' + k);
  return ic;
})();
function homeCardStatic(t) {
  const badge = t.partial ? `<span class="badge partial">${esc(UI_EN.badgePartial)}</span>`
    : t.isNew ? `<span class="badge new">${esc(UI_EN.badgeNew)}</span>`
    : `<span class="badge">${esc(UI_EN.badgeOk)}</span>`;
  return `<a class="card" href="${t.slug}/" style="color:inherit"><div class="ic">${IC_MAP[t.cat] || IC_MAP.text}</div><h3>${esc(t.title)}</h3><p>${esc(t.desc.split('.')[0])}.</p>${badge}<span class="slug">/${t.slug}</span></a>`;
}
function homeGridStatic() {
  let html = '';
  CAT_ORDER_S.forEach(function (c) {
    const items = REGISTRY.filter(function (x) { return x.cat === c; });
    if (!items.length) return;
    html += `<section class="catGroup"><h2 class="catH">${esc(UI_EN[CAT_LABEL_S[c]])} <span class="catN">${items.length}</span></h2><div class="grid">${items.map(homeCardStatic).join('')}</div></section>`;
  });
  const rest = REGISTRY.filter(function (x) { return CAT_ORDER_S.indexOf(x.cat) < 0; });
  if (rest.length) html += `<div class="grid">${rest.map(homeCardStatic).join('')}</div>`;
  return html;
}
const homePrefill = (out) => out.replace('<div id="toolsGrid"></div>', `<div id="toolsGrid">${homeGridStatic()}</div>`);

// ---- build output ----
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets', 'app.css'), css);
fs.writeFileSync(path.join(OUT, 'assets', 'app.js'), js);

const pages = []; // {path, file}

// ---------- homepage ----------
{
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ToolForgeHub', description: 'Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.', inLanguage: 'en' });
  const html = transformPage(src, {
    rel: '', title: 'Free online PDF & image tools — every tool you need, in one place — ToolForgeHub',
    meta: 'Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.',
    canonicalPath: '/', jsonLd, pageSlug: null, prefill: homePrefill,
  });
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  pages.push({ path: '/', file: 'index.html' });
}

// ---------- tool pages ----------
for (const t of REGISTRY) {
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  const howto = seo.howto || mod.howto || '';
  const faqs = faqList(t);
  const rel = relatedTools(t);
  const title = `${t.title} — ToolForgeHub`;
  const meta = t.meta || t.desc.slice(0, 155);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebPage', name: t.title,
    description: meta, inLanguage: 'en',
    mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })),
  });
  const prefill = (out) => {
    out = out.replace('<h1 id="tTitle"></h1>', `<h1 id="tTitle">${esc(t.title)}</h1>`);
    out = out.replace('<p id="tDesc"></p>', `<p id="tDesc">${esc(t.desc)}</p>`);
    out = out.replace('<span class="slug" id="tSlugTop"></span>', `<span class="slug" id="tSlugTop">/${t.slug}</span>`);
    out = out.replace('<code id="tKeyword"></code>', `<code id="tKeyword">${esc(t.keyword)}</code>`);
    out = out.replace('<code id="tSlug"></code>', `<code id="tSlug">/${t.slug}</code>`);
    out = out.replace('<span class="badge" id="tBadge"></span>',
      `<span class="badge${t.partial ? ' partial' : ''}" id="tBadge">${t.partial ? 'Partial tool' : (t.isNew ? 'New' : 'Free tool')}</span>`);
    if (howto) {
      out = out.replace('<section class="block" id="tHowtoWrap" style="display:none">',
        '<section class="block" id="tHowtoWrap">');
      out = out.replace('<div class="prose" id="tHowto"></div>', `<div class="prose" id="tHowto">${howto}</div>`);
    }
    out = out.replace('<div id="tFaq"></div>',
      `<div id="tFaq">${faqs.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>`);
    out = out.replace('<div class="grid" id="tRelated"></div>',
      `<div class="grid" id="tRelated">${rel.map(r => cardStatic('../', r)).join('')}</div>`);
    return out;
  };
  const html = transformPage(src, {
    rel: '../', title, meta, canonicalPath: `/${t.slug}/`, jsonLd, pageSlug: t.slug, prefill,
  });
  fs.mkdirSync(path.join(OUT, t.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, t.slug, 'index.html'), html);
  pages.push({ path: `/${t.slug}/`, file: `${t.slug}/index.html` });
}

// ---------- info pages ----------
const INFO = [
  { slug: 'about', title: 'About — ToolForgeHub', meta: 'About ToolForgeHub — free PDF and image tools that run in your browser. No signup, no upload, files stay on your device.' },
  { slug: 'contact', title: 'Contact — ToolForgeHub', meta: 'Contact ToolForgeHub — a question, a tool that failed, or a tool you wish existed? Email us; your files stay on your device.' },
  { slug: 'privacy', title: 'Privacy Policy — ToolForgeHub', meta: 'ToolForgeHub Privacy Policy — your files are processed in your browser and never uploaded. No accounts, no signup, no tracking.' },
  { slug: 'terms', title: 'Terms of Service — ToolForgeHub', meta: 'ToolForgeHub Terms of Service — free tools provided as-is, files processed on your device, use only files you have the right to use.' },
  { slug: 'disclaimer', title: 'Disclaimer — ToolForgeHub', meta: 'ToolForgeHub Disclaimer — results are provided as-is, calculator results are estimates, not financial, legal or medical advice.' },
];
for (const info of INFO) {
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: info.title, description: info.meta, inLanguage: 'en' });
  const html = transformPage(src, {
    rel: '../', title: info.title, meta: info.meta, canonicalPath: `/${info.slug}/`,
    jsonLd, pageSlug: info.slug,
  });
  fs.mkdirSync(path.join(OUT, info.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, info.slug, 'index.html'), html);
  pages.push({ path: `/${info.slug}/`, file: `${info.slug}/index.html` });
}

// ---------- sitemap + robots ----------
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map(p => `  <url><loc>${esc(BASE + p.path)}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${p.path === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n') +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);

console.log(JSON.stringify({
  tools: REGISTRY.length, pages: pages.length,
  toolSlugs: slugs,
  jsBytes: js.length, cssBytes: css.length,
  outDir: OUT, baseUrl: BASE,
}, null, 2));
