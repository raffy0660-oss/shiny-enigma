// node tools/iman/qa.js iman.html 0 140.94 0.25 [chunk=30] -> window.qaScan per potongan (satu muat halaman, tanpa render). Temuan: cam-inside, cam-touching, cam-in-head, walk-through, head-cropped, hand-cropped
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, a, b, st = '0.25', ch = '30'] = process.argv.slice(2); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=480&h=270&t=0&raw=1&ao=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 }); let all = [];
  for (let t = +a; t < +b; t += +ch) { const t1 = Math.min(+b, t + +ch - +st / 2), T = Date.now(); const r = await p.evaluate(([x, y, s]) => window.qaScan(x, y, s), [t, t1, +st]); all = all.concat(r); console.error('chunk', t, t1, r.length, ((Date.now() - T) / 1000).toFixed(0) + 's'); }
  console.log(JSON.stringify(all)); console.error('TOTAL', all.length); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
