const { launch } = require('../../scripts/launch.js');
(async () => { const [page, q, js] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8779}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 }); console.log(JSON.stringify(await p.evaluate(js))); await b.close(); })();
