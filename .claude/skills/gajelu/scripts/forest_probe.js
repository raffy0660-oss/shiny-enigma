// node scripts/forest_probe.js "<js>" [query]: evaluasi ekspresi di halaman ep4_forest.html (F, STILLS, __R ...)
const { launch } = require('./launch.js');
(async () => { const [js, q = 'w=270&h=480&chars=0&nober=1&ao=0&dof=0&bloom=0'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.stack.slice(0, 600)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/ep4_forest.html?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  console.log(JSON.stringify(await p.evaluate(js), null, 0)); await b.close(); })();
