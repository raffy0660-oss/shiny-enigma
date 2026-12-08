// node tools/ep4/probe.js ep4_p2.html <t> "<js expression using window globals>"  -> prints JSON (one page, no render)
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, t, js] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=540&h=960&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  await p.evaluate((t) => window.pose(t), +t); console.log(JSON.stringify(await p.evaluate(js), null, 0).slice(0, 6000)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
