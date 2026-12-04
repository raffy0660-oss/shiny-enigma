// node tools/kaki/sheet.js <page> <out.jpg> "<query>"  (halaman mengisi window.OUT dan window.STATS; satu browser saja)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [page, out, q = ''] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('console', (m) => { if (/error|warn/i.test(m.type())) console.log('CONSOLE', m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8779}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const [url, st] = await p.evaluate(() => [window.OUT, JSON.stringify(window.STATS || {})]); if (out !== '-') fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(st); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
