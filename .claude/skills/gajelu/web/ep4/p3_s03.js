// ================= P3 S3 THE SOUND OF THE WATERFALL (42.64 - 54.86): narasi, berjalan menyusur saluran menuju gerbang hutan. Mulut diam. =================
const GRP = ['sat', 'ucup', 'rey', 'adit', 'budi', 'mawar'];
const TRK = (t0, t1, back, lat, h, ahead, fov, dt = 2.0) => { const ks = [], n = Math.max(2, Math.round((t1 - t0) / dt)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, m = FACEMID(GRP, t), x = F3.pathX(m.z + back) + lat; ks.push(K(t, V3(x, F3.heightAt(x, m.z + back) + h, m.z + back), V3(m.x + (back < 0 ? 0 : F3.pathX(m.z + ahead) - m.x + 0.4), m.y - (back < 0 ? 0.25 : 0.2), m.z + (back < 0 ? 0 : ahead)), fov, 'flow')); } return ks; };
scn({ id: 'p3_s03', t0: 42.64, t1: 54.86, indoor: false,
  segs: [
    { kind: 'wide', t0: 42.64, t1: 48.5, dof: 0.0025, keys: () => TRK(42.64, 48.5, 7.5, 0.8, 1.9, -3.0, 40) },                                       // "Kami terus berjalan mengikuti saluran air itu. Awalnya hanya terdengar suara air kecil." (dari belakang, saluran di kiri menuntun mata)
    { kind: 'wide', t0: 48.5, t1: 54.86, dof: 0.0025, keys: () => TRK(48.5, 54.86, -5.6, 0.2, 1.25, 0.0, 36) },                                      // "Tapi semakin jauh ... Sampai akhirnya..." (dari kanan-belakang, daun di latar depan)
  ],
  perform(t, c) { world3(t, c); } });
