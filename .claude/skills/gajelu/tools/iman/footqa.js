// node tools/iman/footqa.js iman.html out.json [t0 t1 step] -> per tokoh per frame: tinggi telapak terendah di atas lantai (tenggelam < 0 / melayang > 0), kecepatan geser kaki tumpu, kecepatan akar. Tanpa render.
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, out, a = '0', b = '140.94', st = '0.0833'] = process.argv.slice(2); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=480&h=270&t=0&raw=1&ao=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const res = await p.evaluate(([t0, t1, st]) => window.footqa(t0, t1, st), [+a, +b, +st]); require('fs').writeFileSync(out, JSON.stringify(res));
  const by = {}; for (const r of res) { const o = (by[r.n] = by[r.n] || { n: 0, minLow: 9, maxLow: -9, maxSlide: 0, sink: 0, float: 0, slide: 0 }); o.n++; o.minLow = Math.min(o.minLow, r.low); o.maxLow = Math.max(o.maxLow, r.low); o.maxSlide = Math.max(o.maxSlide, r.sl); if (r.low < -0.015) o.sink++; if (r.low > 0.03) o.float++; if (r.sl > 0.12) o.slide++; }
  console.log(JSON.stringify(by, null, 1)); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
