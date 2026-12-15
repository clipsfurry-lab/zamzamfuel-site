// Splits each readable paste into: (a) a short paste that keeps SEO tags inline, (b) a JS bundle for jsDelivr.
// The bundle re-creates every <style>, markup block and inline <script> in the same order,
// right where its <script src> tag sits, so the code runs exactly as it did inline.
const fs = require('fs');
const csso = require('/home/claude/min/node_modules/csso');
const { minify } = require('/home/claude/min/node_modules/terser');

function scan(t) {
  const items = []; let i = 0, markup = '';
  const flush = () => { if (markup.trim()) items.push({ k: 'html', v: markup.trim() }); markup = ''; };
  while (i < t.length) {
    if (t.startsWith('<!--', i)) { const e = t.indexOf('-->', i); if (markup) markup += t.slice(i, e + 3); i = e + 3; continue; }
    const m = /^<(script|style|link|meta|noscript)\b([^>]*)>/i.exec(t.slice(i, i + 2000));
    if (m) {
      flush();
      const tag = m[1].toLowerCase(), attrs = m[2], open = m[0];
      if (tag === 'link' || tag === 'meta') { items.push({ k: 'keep', v: open }); i += open.length; continue; }
      const end = t.indexOf('</' + tag + '>', i + open.length);
      const body = t.slice(i + open.length, end), whole = t.slice(i, end + tag.length + 3);
      i = end + tag.length + 3;
      if (tag === 'noscript') { items.push({ k: 'keep', v: whole }); continue; }
      if (tag === 'script') {
        if (/\bsrc=/.test(attrs) || /application\/ld\+json/.test(attrs)) items.push({ k: 'keep', v: whole });
        else items.push({ k: 'js', v: body, attrs });
      } else items.push({ k: 'css', v: body, id: (/id="([^"]+)"/.exec(attrs) || [])[1] });
      continue;
    }
    if (t[i] === '<' || markup) { markup += t[i]; i++; continue; }
    i++; // whitespace between top-level nodes
  }
  flush();
  return items;
}

async function build(src, name, opts = {}) {
  const t = fs.readFileSync(src, 'utf8');
  const items = scan(t);
  const out = [];
  for (const it of items) {
    if (it.k === 'css') { let c; try { c = csso.minify(it.v, { restructure: false }).css; } catch (e) { c = it.v; } out.push(['c', c, it.id || '']); }
    else if (it.k === 'js') {
      const r = await minify(it.v, { compress: { passes: 1, keep_fargs: true }, mangle: { toplevel: false }, toplevel: false, format: { comments: false } });
      out.push(['j', r.code]);
    } else if (it.k === 'html') out.push(['h', it.v.replace(/>\s+</g, '><')]);
  }
  const bundle = '/* ZamZam Fuel – ' + name + ' – built from the readable paste; edit src/, then rebuild */\n' +
    '(function(Q){var s=document.currentScript,p=s.parentNode;Q.forEach(function(q){var e;' +
    'if(q[0]==="h"){s.insertAdjacentHTML("beforebegin",q[1]);return}' +
    'if(q[0]==="c"){e=document.createElement("style");if(q[2])e.id=q[2];e.textContent=q[1];p.insertBefore(e,s);return}' +
    'e=document.createElement("script");e.text=q[1];p.insertBefore(e,s)})})(' + JSON.stringify(out) + ');\n';
  const keep = items.filter(x => x.k === 'keep').map(x => x.v).filter(v => !(opts.drop || []).some(re => re.test(v)));
  return { bundle, keep, items };
}
module.exports = { build, scan };
