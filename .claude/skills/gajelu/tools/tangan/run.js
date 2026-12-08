// node tools/tangan/run.js <page> "<js expr>"   (PORT=8771)
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, expr, q = ''] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('console', (m) => { if (/error/i.test(m.type())) console.log('CONSOLE', m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  console.log(JSON.stringify(await p.evaluate(new Function('return (' + expr + ')')))); await b.close(); })();
