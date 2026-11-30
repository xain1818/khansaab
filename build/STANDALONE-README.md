# ToolForgeHub — standalone-pages site (GitHub push instructions)

## What this is

The standalone-pages rebuild of ToolForgeHub, ordered by Zain 30 Nov 2026.
Every tool is now its own real, indexable page — no more hash routing.

## What to push (GitHub Agent)

Push ONLY the contents of `site/` to the **root** of the repo `xain1818/khansaab`:

- `index.html` (replaces the old root index.html)
- 34 tool folders, e.g. `paycheck-calculator/index.html`, `bmr-calculator/index.html`, …
- 5 info folders: `about/`, `contact/`, `privacy/`, `terms/`, `disclaimer/`
- `assets/app.css`, `assets/app.js`
- `sitemap.xml`, `robots.txt`

Keep the repo's existing `README.md` and `reports/` as they are.

## What NOT to push

`node_modules/`, `package.json`, `package-lock.json`, `build.mjs`, `verify.mjs`,
`spotcheck.mjs`, `bmr-check.mjs`, `site.config.json` — build tools only, not the site.

## Regenerating (after any future change to the artifact)

```bash
cd ~/workspace/standalone-site
node build.mjs     # regenerates site/ from the current artifact source
node verify.mjs    # must print ALL CHECKS PASSED
```

Then push the regenerated `site/` contents again.

## Domain step (later, when Zain buys the domain)

1. Edit `site.config.json` → `baseUrl` to the new domain (e.g. `https://tooldockly.com`).
2. Re-run `node build.mjs` and `node verify.mjs`.
3. Push the regenerated `site/` contents.
4. Point the domain's DNS at GitHub Pages, set the custom domain in repo
   Settings → Pages, enforce HTTPS.
5. Submit the new sitemap in Google Search Console.

No code changes are needed for the domain — only the one config value.
