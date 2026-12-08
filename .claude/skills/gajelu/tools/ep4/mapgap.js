// node tools/ep4/mapgap.js ep4_p1.html "adit=84.42:109.6:0.0417;sat=80.2:84.4:0.0417" -> per character: frames, max pinch->map-edge gap (m) of the hands that HOLD the map (free hand skipped), max frame-to-frame jump
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, spec] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  for (const job of spec.split(';')) { const [name, rng] = job.split('=');
    const res = await p.evaluate(({ name, rng }) => { const C = window[name], out = []; for (const seg of rng.split(',')) { const [a, bb, st] = seg.split(':').map(Number); for (let t = a; t <= bb + 1e-6; t += st) { window.pose(t); out.push([+t.toFixed(3), C.root.visible && MAPH.group.visible && !MAPH.group.parent?.isScene ? mapGap(C) : null]); } } return out; }, { name, rng });
    let mx = { L_: 0, R_: 0 }, nf = { L_: 0, R_: 0 }, jp = 0, prev = null, vis = 0; for (const [t, g] of res) { if (!g) { prev = null; continue; } vis++; if (process.env.V) console.log(t, JSON.stringify(g)); for (const P of ['L_', 'R_']) { if (g[P] == null) { nf[P]++; continue; } mx[P] = Math.max(mx[P], g[P]); if (prev && prev[P] != null) jp = Math.max(jp, Math.abs(g[P] - prev[P])); } prev = g; }
    console.log(name, rng, 'frames', res.length, 'map-visible', vis, 'MAX gap (cm)', (mx.L_ * 100).toFixed(2), (mx.R_ * 100).toFixed(2), 'free-frames R', nf.R_, 'MAX jump (cm)', (jp * 100).toFixed(2)); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
