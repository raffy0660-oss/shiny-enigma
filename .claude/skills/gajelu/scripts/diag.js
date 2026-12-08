// node scripts/diag.js ep1.html "t1,t2,..."  -> per-time shot diagnostics
const { launch } = require('./launch.js');
(async () => { const [page, ts] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/${page}?w=270&h=480&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const r = await p.evaluate((ts) => window.diag(ts), ts.split(',').map(Number));
  for (const x of r) console.log(JSON.stringify(x)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
