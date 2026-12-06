// Pakai: node tools/terkenal/shot.cjs <halaman.html> <out.jpg> "<query>"   (PORT=8771). Mengambil window.OUT (dataURL) + window.INFO.
const { launch } = require('/root/gajelu/scripts/launch.js'); const fs = require('fs');
(async () => { const [page, out, q = ''] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { const t = m.text(); if (/error|warn|fail/i.test(t) && !/GPU stall|ReadPixels/i.test(t)) console.log('con', t.slice(0, 300)); });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  console.log('INFO', JSON.stringify(await p.evaluate(() => window.INFO)), ((Date.now() - t0) / 1000).toFixed(1) + 's');
  const u = await p.evaluate(() => window.OUT); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
