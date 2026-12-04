// node tools/ep4/cuqa.js ep4_p2.html [thr=0.05]  -> closeups whose lens clearance is poor (cu.log: clear < thr = another character / prop in the way, or only an over-the-shoulder view)
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, thr = '0.05'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const res = await p.evaluate((thr) => { for (const S of window.EP4_SCENES) for (const g of S.segs) window.pose(g.t0 + 0.03); return globalThis.cu.log.filter((e) => e.clear < +thr || Math.abs(e.ang) > 0.9); }, thr);
  for (const e of res) console.log(JSON.stringify(e)); console.log('bad', res.length, 'of', await p.evaluate(() => globalThis.cu.log.length)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
