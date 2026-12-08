// Pakai: PORT=8771 node tools/terkenal/still.cjs <halaman.html> <out.jpg> "<t1,t2,...>" "<query>"  -> satu halaman dimuat, banyak frame (out_<t>.jpg)
const { launch } = require('/root/gajelu/scripts/launch.js'); const fs = require('fs');
(async () => { const [page, out, ts = '0', q = 'w=540&h=960'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 300)));
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  console.log('loaded', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  for (const t of ts.split(',')) { const T = Date.now(); const u = await p.evaluate((t) => window.frame(t), +t); const f = out.replace(/\.jpg$/, '') + '_' + t + '.' + (u.startsWith('data:image/png') ? 'png' : 'jpg'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log('t', t, ((Date.now() - T) / 1000).toFixed(1) + 's', f); }
  if (process.env.PROBE) console.log('PROBE', JSON.stringify(await p.evaluate(process.env.PROBE)));
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
