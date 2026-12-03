// node tools/ep4/footqa.js ep4_p1.html out.json [t0 t1 step]  -> per character, per frame: lowest sole height above the ground under it (penetration / floating), planted-foot slide speed, root speed. No render (poses only).
//   ground = banyan clearing: SITE.heightAt, interior/kampung: flat 0 (+ the raised porch of the yellow house). Sole socket = L_Sole / R_Sole (pusat telapak kaki diturunkan ke vertex terbawah).
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, out, a = '0', b = '189.2', st = '0.0833'] = process.argv.slice(2); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1${process.env.QS || ''}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const res = await p.evaluate(([t0, t1, step]) => { const T = globalThis, rows = [], prev = {}; const names = ['sat', 'ucup', 'rey', 'adit', 'budi', 'mawar'];
    const ground = (x, z) => (x < -200 ? T.GROUNDB(x, z) : T.GROUNDS(x, z));
    for (let t = t0; t <= t1 + 1e-6; t += step) { const id = window.pose(t);
      for (const n of names) { const C = T[n]; if (!C.root.visible) { prev[n] = null; continue; } const L = T.wpos(C, 'L_Sole'), R = T.wpos(C, 'R_Sole'), g = ground(C.root.position.x, C.root.position.z), dl = L.y - Math.min(L.y, R.y) + (T.soleLow(C) - g), dr = R.y - Math.min(L.y, R.y) + (T.soleLow(C) - g), rp = C.root.position.clone();
        const pv = prev[n]; let sl = 0, sp = 0; if (pv && pv.id === id) { sp = Math.hypot(rp.x - pv.rp.x, rp.z - pv.rp.z) / step; const lowerL = dl <= dr, q = lowerL ? L : R, o = lowerL ? pv.L : pv.R, d = lowerL ? dl : dr; if (d < 0.025 && o.d < 0.025 && (lowerL === (pv.L.d <= pv.R.d))) sl = Math.hypot(q.x - o.x, q.z - o.z) / step; }       // slide = horizontal speed of the PLANTED (lower) foot
        const low = Math.min(dl, dr), air = (C.root.position.y - g) > 0.10 && low > 0.08, sit = !!C.blob && !C.blob.visible;
        rows.push({ t: +t.toFixed(3), id, n, low: +low.toFixed(4), sp: +sp.toFixed(3), sl: +sl.toFixed(3), air, sit });
        prev[n] = { id, rp, L: { x: L.x, z: L.z, d: dl }, R: { x: R.x, z: R.z, d: dr } }; } }
    return rows; }, [+a, +b, +st]);
  require('fs').writeFileSync(out, JSON.stringify(res)); console.log('rows', res.length); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
