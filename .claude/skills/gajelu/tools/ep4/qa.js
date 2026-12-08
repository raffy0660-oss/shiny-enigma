// node tools/ep4/qa.js ep4_p2.html 0 196.49 0.25 [chunk=30]  -> window.qaScan in chunks (one page load, no rendering); prints findings as JSON lines
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, a, b, st = '0.25', ch = '30'] = process.argv.slice(2); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=540&h=960&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 }); let all = [];
  for (let t = +a; t < +b; t += +ch) { const t1 = Math.min(+b, t + +ch - +st / 2), t0 = Date.now(); const r = await p.evaluate(([x, y, s]) => window.qaScan(x, y, s), [t, t1, +st]); all = all.concat(r); console.error('chunk', t, t1, r.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  console.log(JSON.stringify(all)); console.error('TOTAL', all.length); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
