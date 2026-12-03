// node tools/iman/getres.cjs "<page.html?query>" -> cetak window.RESULT (JSON). PORT default 8771
const { launch } = require('../../scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${process.argv[2]}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  console.log(JSON.stringify(await p.evaluate(() => window.RESULT), null, 1)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
