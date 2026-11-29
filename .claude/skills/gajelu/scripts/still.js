// One still:  node scripts/still.js <page.html> <out.jpg> "<query e.g. w=1080&h=1920&t=2.5&loc=A>"
const { launch } = require('./launch.js'); const fs = require('fs');
(async () => { const [page, out, q = ''] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const t = +(new URLSearchParams(q).get('t') || 0); const url = await p.evaluate((t) => window.frame(t), t);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
