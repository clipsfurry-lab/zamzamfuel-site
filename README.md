# zamzamfuel-site

CSS and JavaScript for **zamzamfuel.ae**, served through jsDelivr so the site builder only holds one short line per page.

- `src/` – the readable code (what used to be pasted into the builder)
- `dist/` – the files the website loads (built from `src/` by `gen.js`)
- `build.js`, `gen.js` – the build: each bundle re-creates the styles, markup and scripts in the same order, where its `<script src>` tag sits

Pages load a fixed commit, e.g. `https://cdn.jsdelivr.net/gh/clipsfurry-lab/zamzamfuel-site@<commit>/dist/home.js` (jsDelivr caches it for a year).
To change something: edit `src/`, run `node gen.js <commit>`, commit and push, then put the new commit in the builder lines.

| File | Where it is loaded |
|---|---|
| `dist/all-pages.js` | Global Scripts → BODY |
| `dist/home.js` | Home page → Scripts → HEAD |
| `dist/home-ar.js` | Arabic home (/ar) → Scripts → HEAD |
| `dist/e-invoice.js` | /e-invoice → Scripts → HEAD |
