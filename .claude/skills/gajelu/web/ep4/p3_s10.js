// ================= P3 S10 THE FINAL PHOTO (184.89 - 196.21): posisi kamera foto: 6 tokoh dempet menghadap kamera, air terjun di belakang. "Tiga, dua, satu... Cheese!" -> CEKRIK, kilat, beku, foto ditahan 4 s. TANPA 'BERSAMBUNG'. =================
const PHOTO = () => AW(0.05, 20.2).add(V3(0, 1.5, 0));
scn({ id: 'p3_s10', t0: 184.89, t1: 196.21, indoor: false,
  segs: [ { kind: 'wide', t0: 184.89, t1: 196.21, dof: 0.0018, maxblur: 0.006, keys: () => { const p = PHOTO(), g = V3(0.0, 1.55, 9.0); return [K(184.89, p, g, 40, 'flow'), K(187.1, p, g, 38.1, 'flow'), K(189.4, p, g, 36.4, 'hold'), K(196.21, p, g, 36.4, 'hold')]; } } ],
  perform(t, c) { world3(t, c); } });
