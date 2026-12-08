// Pakai: PORT=8771 node tools/terkenal/probe2.cjs <halaman.html> "<query>" "<t>" "<js ekspresi dievaluasi SETELAH frame(t)>"
const { launch } = require('/root/gajelu/scripts/launch.js');
(async () => { const [page, q, t, js] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  await p.evaluate((t) => window.frame(+t), t); console.log(JSON.stringify(await p.evaluate(js))); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
