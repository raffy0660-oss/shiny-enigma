const { launch } = require(process.argv[2] + '/scripts/launch.js');
(async () => { const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:8770/interact.html?scene=${process.argv[3]}&w=320&h=180`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const ts = process.argv[4].split(',').map(Number); const r = await p.evaluate((ts) => window.metrics(ts), ts);
  for (const m of r) console.log(JSON.stringify({ t: m.t, dbg: m.dbg, reach: m.reach, pen: m.pen, info: m.info })); await br.close(); })();
