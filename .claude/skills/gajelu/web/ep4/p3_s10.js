// ================= P3 S10 THE FINAL PHOTO (184.95 - 196.21), v5 (Irav 5 Des): CLOSEUP Satria "Iya, sini." (184.95) -> tepat 'Semuanya kumpul' (186.22) PULL-OUT lurus 1,6 s ke framing wide yang dipakai saat mereka LARI-LARIAN -> menata (dua baris) sambil hitungan -> CHEESE: ZOOM CEPAT -> rana 191.34 -> kilat -> beku sampai 196.21. TANPA 'BERSAMBUNG'. =================
// Kamera = fungsi murni t. (0) 184.95-186.22 closeup Satria diam (di sumbu dolly menuju kamera wide) ; (1) 186.22-187.82 pull-out sumbu lurus, smootherstep (posisi, target, fov dilerp; DOF menyusul) tiba TEPAT di titik jalur wide lama ;
// (2) 187.82-188.52 jalur wide lama (push-in sineInOut, jauh, air terjun + kolam terlihat, fov 44 -> 36,4) dengan koreksi kecepatan (mulai 0 dari titik temu, hilang kuadratik dalam 0,7 s) ; (3) 188.52-190.72 jalur lama tak berubah ; (4) 190.72-191.34 ZOOM CEPAT ease-out kubik (0,62 s, kunci tiap 1/48 s) sampai ketat, lalu beku.
const PUSH = { t0: 184.89, t1: 190.72, tz: 191.34, pitch: 8, d0: 18.0, dm: 10.2, d1: 5.8, f0: 44, f1: 36.4, T: [0.0, 1.35, 10.9] };
const PO = { tcu: 184.95, tp: 186.22, tj: 187.82, dc: 0.7, hf: 2.1, fov: 30, fy: 0.42 };          // closeup -> pull-out -> titik temu (tj) -> koreksi kecepatan (dc)
const pushU = () => { const pr = PUSH.pitch * Math.PI / 180; return V3(0.005, Math.sin(pr), Math.cos(pr)).normalize(); };
const pushE = (t) => { const T = PUSH.t1 - PUSH.t0, a = Math.PI * (t - PUSH.t0) / T; let e = 0.5 - 0.5 * Math.cos(a);
  if (t > PO.tj && t < PO.tj + PO.dc) { const s = (t - PO.tj) / PO.dc, v0 = 0.5 * Math.PI / T * Math.sin(Math.PI * (PO.tj - PUSH.t0) / T); e -= v0 * (t - PO.tj) * (1 - s) * (1 - s); } return e; };      // e jalur lama; di (tj, tj+dc) dikurangi suku yang membuat kecepatan awal = 0
const pushAt = (t) => { const e = pushE(t), T = V3(...PUSH.T); return { pos: T.clone().addScaledVector(pushU(), PUSH.d0 + (PUSH.dm - PUSH.d0) * e), fov: PUSH.f0 + (PUSH.f1 - PUSH.f0) * e, T }; };
const sm5 = (s) => { const k = Math.max(0, Math.min(1, s)); return k * k * k * (k * (k * 6 - 15) + 10); };
const photoKeys = () => { const ks = [], J = pushAt(PO.tj), at = (d) => J.T.clone().addScaledVector(pushU(), d);
  // (0)+(1) closeup Satria di sumbu dolly (Satria -> kamera wide titik temu)
  const fs = faceP('sat', 185.6), dist = PO.hf / (2 * Math.tan(PO.fov * Math.PI / 360)), pc = fs.clone().add(J.pos.clone().sub(fs).normalize().multiplyScalar(dist)), tc = V3(fs.x, fs.y - (0.5 - PO.fy) * PO.hf, fs.z);
  ks.push(K(PO.tcu, pc, tc, PO.fov, 'hold')); ks.push(K(PO.tp, pc, tc, PO.fov, 'flow'));
  const n = Math.round((PO.tj - PO.tp) * 24); for (let i = 1; i <= n; i++) { const s = i / n, e = sm5(s); ks.push(K(+(PO.tp + (PO.tj - PO.tp) * s).toFixed(4), pc.clone().lerp(J.pos, e), tc.clone().lerp(J.T, e), PO.fov + (J.fov - PO.fov) * e, 'flow')); }
  // (2) koreksi kecepatan, tiap 0,1 s; (3) jalur lama pada kisi 0,25 s dari 184,89
  for (let t = PO.tj + 0.1; t < PO.tj + PO.dc - 0.01; t += 0.1) { const w = pushAt(t); ks.push(K(+t.toFixed(3), w.pos, J.T, w.fov, 'flow')); }
  { const w = pushAt(PO.tj + PO.dc); ks.push(K(+(PO.tj + PO.dc).toFixed(3), w.pos, J.T, w.fov, 'flow')); }
  for (let t = PUSH.t0 + 0.25; t < PUSH.t1 - 0.01; t += 0.25) { if (t <= PO.tj + PO.dc + 0.05) continue; const w = pushAt(t); ks.push(K(+t.toFixed(3), w.pos, J.T, w.fov, 'flow')); }
  ks.push(K(PUSH.t1, at(PUSH.dm), J.T, PUSH.f1, 'flow'));
  const nz = Math.round((PUSH.tz - PUSH.t1) * 48); for (let i = 1; i <= nz; i++) { const s = i / nz, e = 1 - Math.pow(1 - s, 3); ks.push(K(+(PUSH.t1 + (PUSH.tz - PUSH.t1) * s).toFixed(4), at(PUSH.dm + (PUSH.d1 - PUSH.dm) * e), J.T, PUSH.f1, 'flow')); }
  ks.push(K(196.21, at(PUSH.d1), J.T, PUSH.f1, 'hold')); return ks; };
const photoAp = (t) => { const a = 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (t - PUSH.t0) / (PUSH.t1 - PUSH.t0)))), z = Math.max(0, Math.min(1, (t - PUSH.t1) / (PUSH.tz - PUSH.t1))), w = 0.004 + 0.004 * a + 0.008 * (1 - Math.pow(1 - z, 3));
  return t >= PO.tj ? w : 0.0045 + (0.004 + 0.004 * (0.5 - 0.5 * Math.cos(Math.PI * (PO.tj - PUSH.t0) / (PUSH.t1 - PUSH.t0))) - 0.0045) * sm5((t - PO.tp) / (PO.tj - PO.tp)); };
const SEG10 = { kind: 'cu', t0: PO.tcu, t1: 196.21, maxblur: 0.009, keys: photoKeys,
  dof: (t) => { SEG10.maxblur = 0.009 + 0.011 * sm5((t - PO.tp) / (PO.tj - PO.tp)); SEG10.kind = t < PO.tp ? 'cu' : 'wide'; return photoAp(t); } };          // maxblur ikut: 0,009 (closeup) -> 0,02 (wide, seperti v4)
scn({ id: 'p3_s10', t0: PO.tcu, t1: 196.21, indoor: false, segs: [SEG10], perform(t, c) { world3(t, c); } });
