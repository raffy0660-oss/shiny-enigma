// ================= P3 S10 THE FINAL PHOTO (184.89 - 196.21), v4 (Irav 5 Des): wide dari JAUH -> mereka tersebar lalu LARI-LARIAN ke titik foto ("Semuanya kumpul") -> menata (dua baris) sambil hitungan -> CHEESE: ZOOM CEPAT -> rana 191.34 -> kilat -> beku sampai 196.21. TANPA 'BERSAMBUNG'. =================
// Kamera = DOLLY lurus sepanjang satu garis pandang (posisi + target satu garis, tanpa pan/orbit): (1) 184.89-190.72 push-in pelan sineInOut (jauh, air terjun + kolam terlihat, karakter kecil; fov 44 -> 36,4),
// (2) 190.72-191.34 ZOOM CEPAT ease-out kubik (0,62 s, kunci tiap 1/48 s) sampai ketat pada kelompok, lalu beku. Kamera = fungsi murni t.
const PUSH = { t0: 184.89, t1: 190.72, tz: 191.34, pitch: 8, d0: 18.0, dm: 10.2, d1: 5.8, f0: 44, f1: 36.4, T: [0.0, 1.35, 10.9] };
const photoKeys = () => { const T = V3(...PUSH.T), pr = PUSH.pitch * Math.PI / 180, u = V3(0.005, Math.sin(pr), Math.cos(pr)).normalize(), ks = [];
  const at = (d) => T.clone().addScaledVector(u, d);
  ks.push(K(PUSH.t0, at(PUSH.d0), T, PUSH.f0, 'flow'));
  for (let t = PUSH.t0 + 0.25; t < PUSH.t1 - 0.01; t += 0.25) { const e = 0.5 - 0.5 * Math.cos(Math.PI * (t - PUSH.t0) / (PUSH.t1 - PUSH.t0)); ks.push(K(+t.toFixed(3), at(PUSH.d0 + (PUSH.dm - PUSH.d0) * e), T, PUSH.f0 + (PUSH.f1 - PUSH.f0) * e, 'flow')); }
  ks.push(K(PUSH.t1, at(PUSH.dm), T, PUSH.f1, 'flow'));
  const n = Math.round((PUSH.tz - PUSH.t1) * 48); for (let i = 1; i <= n; i++) { const s = i / n, e = 1 - Math.pow(1 - s, 3); ks.push(K(+(PUSH.t1 + (PUSH.tz - PUSH.t1) * s).toFixed(4), at(PUSH.dm + (PUSH.d1 - PUSH.dm) * e), T, PUSH.f1, 'flow')); }
  ks.push(K(196.21, at(PUSH.d1), T, PUSH.f1, 'hold')); return ks; };
const photoDof = (t) => { const a = 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (t - PUSH.t0) / (PUSH.t1 - PUSH.t0)))), z = Math.max(0, Math.min(1, (t - PUSH.t1) / (PUSH.tz - PUSH.t1))); return 0.004 + 0.004 * a + 0.008 * (1 - Math.pow(1 - z, 3)); };
scn({ id: 'p3_s10', t0: 184.89, t1: 196.21, indoor: false,
  segs: [ { kind: 'wide', t0: 184.89, t1: 196.21, dof: photoDof, maxblur: 0.02, keys: photoKeys } ],
  perform(t, c) { world3(t, c); } });
