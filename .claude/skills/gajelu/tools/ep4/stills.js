// node tools/ep4/stills.js ep4_p1.html "label:t,label:t,..." outdir [w=540&h=960]  -> one jpg per frame (one page load)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [page, list, dir, q = 'w=540&h=960'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 }); fs.mkdirSync(dir, { recursive: true });
  for (const it of list.split(',')) { const [name, t] = it.split(':'); const t0 = Date.now(); const url = await p.evaluate((t) => window.frame(t), +t); fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(name, t, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
