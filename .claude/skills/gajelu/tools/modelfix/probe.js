// node tools/modelfix/probe.js "<query>" "<js expr>"
const { launch } = require('../../scripts/launch.js');
(async () => { const [q, ex] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/modelfix.html?` + q); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  console.log(JSON.stringify(await p.evaluate(ex), null, 1)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
