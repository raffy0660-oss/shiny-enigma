// node tools/iman/stills.js iman.html <outdir> "t1,t2,..." ["w=960&h=540"]   -> outdir/f_<t>.jpg (satu muat halaman). PORT=8771.
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [page, dir, ts, q = 'w=960&h=540'] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const list = ts === 'shots' ? await p.evaluate(() => SCENES.flatMap((S) => S.segs.map((g) => +(g.t0 + (g.t1 - g.t0) * 0.55).toFixed(2)))) : ts === 'starts' ? await p.evaluate(() => SCENES.flatMap((S) => S.segs.map((g) => +(g.t0 + 0.1).toFixed(2)))) : ts.split(',');
  for (const t of list) { const T = Date.now(); const url = await p.evaluate((t) => window.frame(t), +t); fs.writeFileSync(`${dir}/f_${(+t).toFixed(2)}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log('t', t, ((Date.now() - T) / 1000).toFixed(1) + 's'); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
