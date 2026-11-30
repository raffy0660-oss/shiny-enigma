// node iqa.js <root> <scene> <dt> : summary of reach errors, penetration and prop jumps over the whole scene
const { launch } = require(process.argv[2] + '/scripts/launch.js');
(async () => { const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:8770/interact.html?scene=${process.argv[3]}&w=320&h=180`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const dt = +process.argv[4] || 1 / 24, ts = []; for (let t = 0; t < await p.evaluate(() => window.END); t += dt) ts.push(+t.toFixed(4));
  const R = await p.evaluate((ts) => window.metrics(ts), ts);
  const worst = {}, pen = [], jumps = []; let prev = null;
  for (const m of R) { for (const [c, P, e] of m.reach) { const k = c + P; if (!worst[k] || e > worst[k].e) worst[k] = { e, t: m.t }; }
    for (const x of m.pen) pen.push([m.t, ...x]);
    const o = m.duck || m.cup; if (prev && o) { const d = Math.hypot(o[0] - prev[0], o[1] - prev[1], o[2] - prev[2]); if (d > 0.35) jumps.push([m.t, +d.toFixed(2)]); } prev = o; }
  console.log('frames', R.length); console.log('worst reach error per hand (m):', JSON.stringify(worst));
  const bad = {}; for (const [t, a, P, b, d] of pen) { const k = `${a}${P}->${b}`; if (!bad[k]) bad[k] = { n: 0, max: 0, t0: t, t1: t }; bad[k].n++; bad[k].max = Math.max(bad[k].max, d); bad[k].t1 = t; }
  console.log('palm inside the other body:', JSON.stringify(bad)); console.log('prop jumps > 35 cm per frame:', JSON.stringify(jumps));
  await br.close(); })();
