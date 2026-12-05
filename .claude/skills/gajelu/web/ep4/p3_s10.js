// ================= P3 S10 THE FINAL PHOTO (184.89 - 196.21): posisi kamera foto: 6 tokoh dempet menghadap kamera, air terjun di belakang. "Tiga, dua, satu... Cheese!" -> CEKRIK, kilat, beku, foto ditahan 4 s. TANPA 'BERSAMBUNG'. =================
const PHOTO = () => AW(0.05, 20.2).add(V3(0, 1.5, 0));
// Revisi Irav (5 Des): PUSH-IN lurus (dolly maju sepanjang garis pandang, tanpa pan/orbit, FOV tetap) dari 186.2 (\"Semuanya kumpul\") sampai rana 191.34, sineInOut,
// berakhir ketat pada enam orang; DOF dangkal (latar buram), vinyet lembut (PHOTOFX), lalu beku sampai 196.21. Pergeseran kamera = fungsi murni t.
const PUSH = { t0: 186.2, t1: 191.34, d0: 10.3, d1: 8.7, T: [-0.05, 1.4, 10.8], fov: 36.4 };
const photoKeys = () => { const T = V3(...PUSH.T), p0 = PHOTO(), u = p0.clone().sub(T).normalize(), ks = [];
  const at = (d) => T.clone().addScaledVector(u, d);
  ks.push(K(184.89, at(PUSH.d0), T, PUSH.fov, 'flow'), K(PUSH.t0, at(PUSH.d0), T, PUSH.fov, 'flow'));
  for (let t = PUSH.t0 + 0.25; t < PUSH.t1 - 0.01; t += 0.25) { const e = 0.5 - 0.5 * Math.cos(Math.PI * (t - PUSH.t0) / (PUSH.t1 - PUSH.t0)); ks.push(K(+t.toFixed(3), at(PUSH.d0 + (PUSH.d1 - PUSH.d0) * e), T, PUSH.fov, 'flow')); }
  ks.push(K(PUSH.t1, at(PUSH.d1), T, PUSH.fov, 'flow'), K(196.21, at(PUSH.d1), T, PUSH.fov, 'hold')); return ks; };
scn({ id: 'p3_s10', t0: 184.89, t1: 196.21, indoor: false,
  segs: [ { kind: 'wide', t0: 184.89, t1: 196.21, dof: (t) => 0.003 + 0.005 * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (t - PUSH.t0) / (PUSH.t1 - PUSH.t0))))), maxblur: 0.016, keys: photoKeys } ],
  perform(t, c) { world3(t, c); } });
