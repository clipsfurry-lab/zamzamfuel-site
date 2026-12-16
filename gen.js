const fs = require('fs'); const { build } = require('./build.js');
const VER = process.argv[2] || '1.0.0';
const R = '/home/claude/zamzamfuel-site/', O = '/mnt/user-data/outputs/';
const CDN = 'https://cdn.jsdelivr.net/gh/clipsfurry-lab/zamzamfuel-site@' + VER + '/dist/';
const HERO = '<link rel="preload" as="image" fetchpriority="high" href="https://files.saasuae.gositebuilder.com/ff/b6/ffb601a7-a790-4168-9e74-12712e4c4b7c.jpg" media="(max-width: 760px)">\n' +
  '<link rel="preload" as="image" fetchpriority="high" href="https://files.saasuae.gositebuilder.com/a2/fb/a2fb6891-0529-4f4e-9439-09da2d3b4e50.jpg" media="(min-width: 761px)">';
const SHARE = '<nav class="zz-share" aria-label="Share this page" hidden>\n' +
  '<span class="zz-share-t">Share:</span>\n' +
  '<a data-share="wa" href="https://wa.me/?text=https%3A%2F%2Fzamzamfuel.ae%2F" target="_blank" rel="noopener">WhatsApp</a>\n' +
  '<a data-share="fb" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fzamzamfuel.ae%2F" target="_blank" rel="noopener">Facebook</a>\n' +
  '<a data-share="x" href="https://x.com/intent/post?url=https%3A%2F%2Fzamzamfuel.ae%2F" target="_blank" rel="noopener">X</a>\n' +
  '<a data-share="li" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fzamzamfuel.ae%2F" target="_blank" rel="noopener">LinkedIn</a>\n' +
  '<a data-share="g" href="https://www.google.com/maps/search/?api=1&amp;query=ZAMZAM+FUEL+SUPPLY+SERVICES+LLC+Ras+Al+Khor+Dubai" target="_blank" rel="noopener">Our Google reviews</a>\n' +
  '</nav>';
const jobs = [
  { src: 'zamzam-paste-2-body.txt', name: 'all-pages', title: 'PASTE 2 of 3', pre: SHARE, where: 'Site Manager → Global Scripts → BODY Scripts tab' },
  { src: 'zamzam-paste-3-home.txt', name: 'home', title: 'HOME PAGE', pre: HERO, where: 'Home page → Page Settings → Scripts → HEAD' },
  { src: 'zamzam-arabic-home.txt', name: 'home-ar', title: 'ARABIC HOME PAGE (/ar)', pre: HERO, where: 'Arabic home page (/ar) → Page Settings → Scripts → HEAD', drop: [/family=Cairo/] },
  { src: 'zamzam-e-invoice-page.txt', name: 'e-invoice', title: 'E-INVOICE PAGE', where: 'e-invoice page → Page Settings → Scripts → HEAD' },
];
(async () => {
  fs.mkdirSync(R + 'dist', { recursive: true }); fs.mkdirSync(R + 'src', { recursive: true }); fs.mkdirSync(O + 'short', { recursive: true });
  for (const j of jobs) {
    fs.copyFileSync(O + j.src, R + 'src/' + j.name + '.html');
    const r = await build(O + j.src, j.name, { drop: j.drop });
    fs.writeFileSync(R + 'dist/' + j.name + '.js', r.bundle);
    const paste = '<!-- ZAMZAM FUEL – ' + j.title + ' – WHERE: ' + j.where + ' – replace everything with this. Code lives on GitHub: clipsfurry-lab/zamzamfuel-site -->\n' +
      (j.pre ? j.pre + '\n' : '') + r.keep.join('\n') + (r.keep.length ? '\n' : '') +
      '<script src="' + CDN + j.name + '.js"></script>\n';
    fs.writeFileSync(O + 'short/' + j.name + '-paste.txt', paste);
    console.log(j.name, (fs.statSync(O + j.src).size / 1024).toFixed(0) + 'KB paste ->', paste.length + ' bytes; bundle ' + (r.bundle.length / 1024).toFixed(0) + 'KB');
  }
})();
