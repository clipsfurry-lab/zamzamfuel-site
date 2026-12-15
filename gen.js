const fs = require('fs'); const { build } = require('./build.js');
const VER = process.argv[2] || '1.0.0';
const R = '/home/claude/zamzamfuel-site/', O = '/mnt/user-data/outputs/';
const CDN = 'https://cdn.jsdelivr.net/gh/clipsfurry-lab/zamzamfuel-site@' + VER + '/dist/';
const jobs = [
  { src: 'zamzam-paste-2-body.txt', name: 'all-pages', title: 'PASTE 2 of 3', where: 'Site Manager → Global Scripts → BODY Scripts tab' },
  { src: 'zamzam-paste-3-home.txt', name: 'home', title: 'HOME PAGE', where: 'Home page → Page Settings → Scripts → HEAD' },
  { src: 'zamzam-arabic-home.txt', name: 'home-ar', title: 'ARABIC HOME PAGE (/ar)', where: 'Arabic home page (/ar) → Page Settings → Scripts → HEAD', drop: [/family=Cairo/] },
  { src: 'zamzam-e-invoice-page.txt', name: 'e-invoice', title: 'E-INVOICE PAGE', where: 'e-invoice page → Page Settings → Scripts → HEAD' },
];
(async () => {
  fs.mkdirSync(R + 'dist', { recursive: true }); fs.mkdirSync(R + 'src', { recursive: true }); fs.mkdirSync(O + 'short', { recursive: true });
  for (const j of jobs) {
    fs.copyFileSync(O + j.src, R + 'src/' + j.name + '.html');
    const r = await build(O + j.src, j.name, { drop: j.drop });
    fs.writeFileSync(R + 'dist/' + j.name + '.js', r.bundle);
    const paste = '<!-- ZAMZAM FUEL – ' + j.title + ' – WHERE: ' + j.where + ' – replace everything with this. Code lives on GitHub: clipsfurry-lab/zamzamfuel-site -->\n' +
      r.keep.join('\n') + (r.keep.length ? '\n' : '') +
      '<script src="' + CDN + j.name + '.js"></script>\n';
    fs.writeFileSync(O + 'short/' + j.name + '-paste.txt', paste);
    console.log(j.name, (fs.statSync(O + j.src).size / 1024).toFixed(0) + 'KB paste ->', paste.length + ' bytes; bundle ' + (r.bundle.length / 1024).toFixed(0) + 'KB');
  }
})();
