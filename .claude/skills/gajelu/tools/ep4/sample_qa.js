// node tools/ep4/sample_qa.js ep4_sample.html [out.json]  -> QA sampel (tanpa render): qaScan, statistik kamera (diam %, p90 px/frame @1080x1920, potongan + jarak ke awal frasa, push %/s), energi gerak karakter + % waktu diam, penetrasi dasar
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, outf] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const R = await p.evaluate(async () => { const T = globalThis, S = T.SAMPLE, THREE = T.THREE_, FR = 24, N = Math.round(S.DUR * FR), PW = 1080, PH = 1920;
    const words = await (await fetch('audio4/part3_words.json')).json(); const out = { dur: S.DUR, frames: N };
    out.qa = window.qaScan(0, S.DUR, 1 / 6).map((r) => ({ ...r, t: +(r.t).toFixed(2) }));
    // kamera
    const cl = [T.sat, T.ucup, T.rey, T.adit, T.budi, T.mawar];
    const grid = []; for (const gx of [-0.7, 0, 0.7]) for (const gy of [-0.7, 0, 0.7]) grid.push([gx, gy]);
    const st = []; for (let i = 0; i <= N; i++) { const L = i / FR; window.pose(L); const c = T.cam; c.updateMatrixWorld(true); st.push({ L, pos: c.position.clone(), q: c.quaternion.clone(), fov: c.fov, tgtD: T.dof.uniforms.focus.value, vis: cl.filter((C) => C.root.visible).map((C) => C.name) }); }
    const camAt = (s) => { const c = new THREE.PerspectiveCamera(s.fov, PW / PH, 0.1, 500); c.position.copy(s.pos); c.quaternion.copy(s.q); c.updateMatrixWorld(true); c.updateProjectionMatrix(); return c; };
    const disp = []; const cuts = []; for (let i = 1; i <= N; i++) { const a = camAt(st[i - 1]), bb = camAt(st[i]), d = Math.max(2, st[i - 1].tgtD); let sum = 0;
      for (const [gx, gy] of grid) { const w = new THREE.Vector3(gx, gy, 0.5).unproject(a); w.sub(a.position).normalize().multiplyScalar(d / Math.max(0.2, Math.abs(new THREE.Vector3(0, 0, -1).applyQuaternion(a.quaternion).dot(w.clone())))).add(a.position); const n2 = w.clone().project(bb); sum += Math.hypot((n2.x - gx) * PW / 2, (n2.y - gy) * PH / 2); }
      const m = sum / grid.length; disp.push(m); if (m > 60) cuts.push(+(i / FR).toFixed(3)); }
    const mv = disp.filter((m) => m <= 60), sorted = [...mv].sort((x, y) => x - y), p90 = sorted[Math.floor(sorted.length * 0.9)] || 0, thr = 0.021 * PW / FR;
    out.cam = { static_pct: +(100 * mv.filter((m) => m < thr).length / mv.length).toFixed(1), thr_px: +thr.toFixed(2), p50: +sorted[Math.floor(sorted.length * 0.5)].toFixed(3), p90: +p90.toFixed(3), max: +sorted[sorted.length - 1].toFixed(2), cuts, ncuts: cuts.length };
    out.cutsVO = cuts.map((L) => { const v = S.vOf(L); let nx = null; for (const [a, b2, tx] of words) if (a >= v - 0.02) { nx = [a, tx]; break; } let prev = null; for (const [a, b2, tx] of words) if (a <= v + 0.02) prev = [a, b2, tx]; return { L, v: +v.toFixed(3), dtNextWord: nx ? +(nx[0] - v).toFixed(3) : null, next: nx && nx[1], midWord: !!(prev && v > prev[0] + 0.05 && v < prev[1] - 0.05) }; });
    // push-in %/s per shot (fov+dolly): from segment fov
    const pu = []; let s0 = 0; for (let i = 1; i <= N; i++) if (disp[i - 1] > 60 || i === N) { const j = i === N ? i : i - 1, a = st[s0], b2 = st[j], dt = (b2.L - a.L); if (dt > 0.4) { const z = (s) => 1 / Math.tan(s.fov * Math.PI / 360) * 1 / Math.max(0.2, s.tgtD); pu.push({ L0: +a.L.toFixed(2), L1: +b2.L.toFixed(2), zoomPct_s: +((Math.log(Math.tan(a.fov * Math.PI / 360) / Math.tan(b2.fov * Math.PI / 360)) * 100) / dt).toFixed(2) }); } s0 = i; }
    out.push = pu;
    // energi karakter: kecepatan sudut rata-rata (deg/s) tulang utama + root (m/s); frame diam = semua yang terlihat < ambang
    const items = ['Hip', 'Waist', 'Spine02', 'Head', 'L_Upperarm', 'R_Upperarm', 'L_Forearm', 'R_Forearm', 'L_Thigh', 'R_Thigh']; const TQ = new THREE.Quaternion(); const snap = [];
    for (let i = 0; i <= N; i++) { window.pose(i / FR); snap.push(cl.filter((C) => C.root.visible).map((C) => ({ n: C.name, root: C.root.position.clone(), q: items.map((k) => C.bones[k].getWorldQuaternion(new THREE.Quaternion())) }))); }
    const en = []; const per = {}; for (let i = 1; i <= N; i++) { let mx = 0, mr = 0, mxs = 0; const fr = {}; for (const c of snap[i]) { const a = snap[i - 1].find((x) => x.n === c.n); if (!a) continue; let e = 0; for (let k = 0; k < items.length; k++) e += 2 * Math.acos(Math.min(1, Math.abs(c.q[k].dot(a.q[k])))) * 180 / Math.PI * FR; e /= items.length; const rs = c.root.distanceTo(a.root) * FR; fr[c.n] = [e, rs]; mx = Math.max(mx, e); mr = Math.max(mr, rs); (per[c.n] = per[c.n] || []).push([e, rs]); } en.push({ L: i / FR, mx, mr, n: Object.keys(fr).length }); }
    const withC = en.filter((x) => x.n > 0); const still = (x) => x.mx < 12 && x.mr < 0.1;
    out.energy = { frames_with_chars: withC.length, still_pct_all: +(100 * en.filter((x) => x.n === 0 || still(x)).length / en.length).toFixed(1), still_pct_chars_visible: +(100 * withC.filter(still).length / Math.max(1, withC.length)).toFixed(1), thr: 'maxAng<12deg/s & root<0.1m/s',
      angP50: +[...withC.map((x) => x.mx)].sort((a, b2) => a - b2)[Math.floor(withC.length / 2)].toFixed(1), angP90: +[...withC.map((x) => x.mx)].sort((a, b2) => a - b2)[Math.floor(withC.length * 0.9)].toFixed(1),
      walking_pct: +(100 * withC.filter((x) => x.mr >= 0.1).length / en.length).toFixed(1), perChar: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, { frames: v.length, meanAng: +(v.reduce((s, x) => s + x[0], 0) / v.length).toFixed(1), moving_pct: +(100 * v.filter((x) => x[1] >= 0.1).length / v.length).toFixed(1) }])) };
    out.energy.timeline = en.filter((_, i) => i % 6 === 0).map((x) => [+x.L.toFixed(2), +x.mx.toFixed(1), +x.mr.toFixed(2), x.n]);
    return out; });
  const s = JSON.stringify(R); if (outf) require('fs').writeFileSync(outf, s); console.log(s.slice(0, 7000)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
