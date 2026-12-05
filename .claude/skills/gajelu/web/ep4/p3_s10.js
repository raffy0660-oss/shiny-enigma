// ================= P3 S10 THE FINAL PHOTO (184.89 - 196.21): posisi kamera foto: 6 tokoh dempet menghadap kamera, air terjun di belakang. "Tiga, dua, satu... Cheese!" -> CEKRIK, kilat, beku, foto ditahan 4 s. TANPA 'BERSAMBUNG'. =================
const PHOTO = () => V3(0.0, 1.35, 10.9).addScaledVector(V3(0.005, 0.105, 0.994).normalize(), 10);      // arah garis pandang foto: pitch ~6 derajat (kamera rendah: langit/tebing tidak dominan)
// Revisi Irav (5 Des): PUSH-IN lurus (dolly maju sepanjang garis pandang, tanpa pan/orbit, FOV tetap) dari 186.2 (\"Semuanya kumpul\") sampai rana 191.34, sineInOut,
// berakhir ketat pada enam orang; DOF dangkal (latar buram), vinyet lembut (PHOTOFX), lalu beku sampai 196.21. Pergeseran kamera = fungsi murni t.
const PUSH = { t0: 186.2, t1: 191.34, d0: 8.0, d1: 5.8, T: [0.0, 1.35, 10.9], fov: 36.4 };
const photoKeys = () => { const T = V3(...PUSH.T), p0 = PHOTO(), u = p0.clone().sub(T).normalize(), ks = [];
  const at = (d) => T.clone().addScaledVector(u, d);
  ks.push(K(184.89, at(PUSH.d0), T, PUSH.fov, 'flow'), K(PUSH.t0, at(PUSH.d0), T, PUSH.fov, 'flow'));
  for (let t = PUSH.t0 + 0.25; t < PUSH.t1 - 0.01; t += 0.25) { const e = 0.5 - 0.5 * Math.cos(Math.PI * (t - PUSH.t0) / (PUSH.t1 - PUSH.t0)); ks.push(K(+t.toFixed(3), at(PUSH.d0 + (PUSH.d1 - PUSH.d0) * e), T, PUSH.fov, 'flow')); }
  ks.push(K(PUSH.t1, at(PUSH.d1), T, PUSH.fov, 'flow'), K(196.21, at(PUSH.d1), T, PUSH.fov, 'hold')); return ks; };
scn({ id: 'p3_s10', t0: 184.89, t1: 196.21, indoor: false,
  segs: [ { kind: 'wide', t0: 184.89, t1: 196.21, dof: (t) => 0.006 + 0.010 * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (t - PUSH.t0) / (PUSH.t1 - PUSH.t0))))), maxblur: 0.02, keys: photoKeys } ],
  perform(t, c) { world3(t, c); } });
