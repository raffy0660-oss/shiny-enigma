// Audit "kamera dari BELAKANG" (deterministik, tanpa render). window.pose(t) per frame (step 1/12 s).
//   PORT=8771 node tools/ep4/belakang.js [halaman=ep4_p3.html] [t0=0] [t1=196.21] [step=0.0833] [keluar.json]
// Per frame: karakter terlihat DI DALAM bingkai kamera (kepala di |ndc|<0.95); sudut = antara arah hadap badan (root +z, datar) dan arah ke kamera.
// FOKUS = karakter di bingkai yang paling dekat sumbu bidik (pusat layar). BELAKANG bila sudut > 110 derajat.
// Laporan: % durasi fokus dari belakang; % durasi di mana >= separuh karakter di bingkai dilihat dari belakang; per scene; daftar rentang terburuk.
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => {
  const [page = 'ep4_p3.html', a = '0', b = '196.21', st = '0.0833', out = ''] = process.argv.slice(2);
  const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1&pf=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const R = await p.evaluate(([t0, t1, step]) => {
    const SC = [[0, 19.82, 's01'], [19.82, 42.64, 's02'], [42.64, 54.86, 's03'], [54.86, 58.14, 's04'], [58.14, 76.16, 's05'], [76.16, 87.26, 's06'], [87.26, 111.68, 's07'], [111.68, 167.5, 's08'], [167.5, 184.95, 's09'], [184.95, 196.3, 's10']];
    const N = { SATRIA: sat, UCUP: ucup, REYHAN: rey, ADIT: adit, BUDI: budi, MAWAR: mawar }, rows = [], V = new THREE_.Vector3(), Q = new THREE_.Quaternion();
    for (let t = t0; t <= t1 + 1e-6; t += step) { window.pose(t); cam.updateMatrixWorld(true); const sc = (SC.find((s) => t >= s[0] && t < s[1]) || SC[9])[2]; let best = null, nin = 0, nb = 0;
      for (const [nm, C] of Object.entries(N)) { if (!C.root.visible) continue; const h = wpos(C, 'Head'); V.copy(h).project(cam); if (V.z > 1 || Math.abs(V.x) > 0.95 || Math.abs(V.y) > 0.95) continue;
        const f = new THREE_.Vector3(0, 0, 1).applyQuaternion(C.root.getWorldQuaternion(Q)); f.y = 0; f.normalize(); const d = cam.position.clone().sub(h); d.y = 0; d.normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, f.dot(d)))) * 180 / Math.PI;
        nin++; if (ang > 110) nb++; const off = Math.hypot(V.x, V.y); if (!best || off < best.off) best = { nm, ang, off }; }
      rows.push({ t, sc, nin, nb, fb: best ? (best.ang > 110 ? 1 : 0) : null, fang: best ? best.ang : null, fn: best ? best.nm : null }); }
    return rows; }, [+a, +b, +st]);
  const per = {}; let tf = 0, fb = 0, mb = 0, tm = 0; const runs = []; let cur = null;
  for (const r of R) { const P = (per[r.sc] = per[r.sc] || { n: 0, fb: 0, nf: 0, mb: 0 }); P.n++; if (r.fb != null) { P.nf++; P.fb += r.fb; tf++; fb += r.fb; } if (r.nin > 0) { tm++; if (r.nb * 2 >= r.nin) { mb++; P.mb++; } }
    if (r.fb) { if (!cur) cur = { t0: r.t, fn: r.fn, mx: 0 }; cur.t1 = r.t; cur.mx = Math.max(cur.mx, r.fang); } else if (cur) { runs.push(cur); cur = null; } }
  if (cur) runs.push(cur);
  { const n5 = R.filter((r) => r.nin >= 5).length; const n5b = R.filter((r) => r.nin >= 5 && r.t < 186.2).length; console.log('SHOT >=5 KARAKTER di bingkai: %', (100 * n5 / R.length).toFixed(1), '(sampai 186,2 s: %', (100 * n5b / R.filter((r) => r.t < 186.2).length).toFixed(1) + ')'); const r5 = []; let c5 = null; for (const r of R) { if (r.nin >= 5) { if (!c5) c5 = [r.t, r.t]; c5[1] = r.t; } else if (c5) { r5.push(c5); c5 = null; } } if (c5) r5.push(c5); console.log('RUN>=5', JSON.stringify(r5.filter((x) => x[1] - x[0] >= 0.5).map((x) => [+x[0].toFixed(1), +x[1].toFixed(1)]))); }
  console.log('FOKUS belakang %', (100 * fb / tf).toFixed(1), '| >=separuh di bingkai belakang %', (100 * mb / tm).toFixed(1), '| frame', R.length);
  for (const [k, v] of Object.entries(per)) console.log(k, 'fokus-belakang', (100 * v.fb / Math.max(1, v.nf)).toFixed(1) + '%', 'separuh-belakang', (100 * v.mb / v.n).toFixed(1) + '%');
  console.log('RUN>=0.5s', JSON.stringify(runs.filter((x) => x.t1 - x.t0 >= 0.5).map((x) => [+x.t0.toFixed(1), +x.t1.toFixed(1), x.fn, Math.round(x.mx)])));
  if (out) fs.writeFileSync(out, JSON.stringify(R)); await br.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
