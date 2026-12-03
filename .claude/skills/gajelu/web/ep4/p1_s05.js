// ================= P1 S5 TIM LENGKAP (75.18 - 80.2): narasi "Akhirnya, lengkap sudah tim pencari harta karun paling nggak meyakinkan di Kampung Gajelu." Satria tersenyum pasrah (masih di rumah, memegang HP). =================
{
scn({ id: 'p1_s05', t0: 75.18, t1: 77.6, indoor: true,
  segs: [
    CU('sat', 75.18, 77.6, { hf0: 1.9, hf1: 1.7, ang: 0.45 }),
  ],
  perform(t) { wa(t); } }); }
// ================= P1 S5c SELFIE (77.6 - 80.2): tim dempet seperti foto bersama (esok pagi, halaman rumah kuning), menghadap kamera, pose lucu per watak =================
{
scn({ id: 'p1_s05c', t0: 77.6, t1: 80.2, indoor: false,
  segs: [ { kind: 'ins', t0: 77.6, t1: 80.2, keys: [K(77.6, V3(-5.8, 1.5, -24.6), V3(-5.8, 1.0, -17.0), 34, 'inout'), K(80.2, V3(-5.8, 1.5, -24.6), V3(-5.8, 1.0, -17.0), 34 * 0.92)], fx: [GC.jolt({ t0: 78.7, zoom: 1.045, f: 2, k: 7 })], dof: 0.002, maxblur: 0.005 } ],
  perform(t) { selfie(t); } }); }
// ================= P1 S5b ESOK PAGI (80.2 - 84.42): kelompok sudah kumpul di halaman rumah kuning; "Oke, semuanya udah siap? Kita mulai dari lokasi pertama yang ada di peta." =================
{ const nz = V3(0, 0, -1);
scn({ id: 'p1_s05b', t0: 80.2, t1: 84.42, indoor: false,
  segs: [
    CU('sat', 80.2, 82.1, { hf0: 1.40, hf1: 1.26, ang: 0.5 }),                                                          // "Oke, semuanya udah siap?"
    CU('rey', 82.1, 83.1, { hf0: 1.45, hf1: 1.45, ang: 0.5, pref: nz }),                                                         // the team answers (Reyhan cheers, from Satria's side)
    CU('sat', 83.1, 84.42, { hf0: 1.3, hf1: 1.1, ang: 0.5, chest: true, noTop: true, fy: 0.5, dy: 0.05 }),             // the map held up: "lokasi pertama yang ada di peta"
  ],
  perform(t) { yardMeet(t); } }); }
