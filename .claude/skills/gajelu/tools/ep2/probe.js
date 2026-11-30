// node tools/ep2/probe.js ep2_all.html "<js expression returning JSON>"
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, expr] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=360&h=640&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  console.log(JSON.stringify(await p.evaluate(new Function('return (' + expr + ')')), null, 1)); await b.close(); })();
