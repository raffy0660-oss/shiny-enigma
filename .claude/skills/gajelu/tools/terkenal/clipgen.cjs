// Pakai: node tools/terkenal/clipgen.cjs <joget|kucing> <outdir> [n=96] [fps=24] [query]   (PORT=8771). Menulis f_0001.jpg ... (540x960)
const { launch } = require('/root/gajelu/scripts/launch.js'); const fs = require('fs'), path = require('path');
(async () => { const [clip, out, n = '96', fps = '24', q = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { const t = m.text(); if (/error|fail/i.test(t)) console.log('con', t.slice(0, 200)); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/terkenal_clipgen.html?clip=${clip}&${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 }); console.log('INFO', JSON.stringify(await p.evaluate(() => window.INFO)));
  const t0 = Date.now(); for (let i = 0; i < +n; i++) { const u = await p.evaluate((t) => window.frame(t), i / +fps); fs.writeFileSync(path.join(out, `f_${String(i + 1).padStart(4, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); if (i % 24 === 0) console.log('frame', i, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
