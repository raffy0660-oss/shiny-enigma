// ================= P3 S3 THE SOUND OF THE WATERFALL (42.64 - 54.86): narasi, berjalan menyusur saluran menuju gerbang hutan. Mulut diam. =================
const GRP = ['sat', 'ucup', 'rey', 'adit', 'budi', 'mawar'];
const TRK = (t0, t1, back, lat, h, ahead, fov, dt = 2.0, grp = GRP) => { const ks = [], n = Math.max(2, Math.round((t1 - t0) / dt)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, m = FACEMID(grp, t), x = F3.pathX(m.z + back) + lat; ks.push(K(t, V3(x, F3.heightAt(x, m.z + back) + h, m.z + back), V3(m.x + (back < 0 ? 0 : F3.pathX(m.z + ahead) - m.x + 0.4), m.y - (back < 0 ? 0.25 : 0.2), m.z + (back < 0 ? 0 : ahead)), fov, 'flow')); } return ks; };
scn({ id: 'p3_s03', t0: 42.64, t1: 54.86, indoor: false,
  segs: [
    { kind: 'med', t0: 42.64, t1: 47.5, dof: 0.0025, keys: () => TRK(42.64, 47.5, 6.0, 0.9, 1.7, -3.0, 36, 1.5, ['sat', 'ucup']) },                      // v6: dari belakang mengikuti Satria + Ucup (Ucup berlari ke depan, Satria berjalan); 2 karakter
    { kind: 'med', t0: 47.5, t1: 50.6, dof: 0.0025, keys: () => TRK(47.5, 50.6, -5.0, -0.6, 1.5, 0.0, 36, 1.5, ['adit', 'rey', 'budi']) },            // dari depan: Adit, Reyhan, Budi menyusul
    { kind: 'med', t0: 50.6, t1: 54.86, dof: 0.0025, keys: () => TRK(50.6, 54.86, -4.2, -0.4, 1.4, 0.0, 34, 1.5, ['ucup', 'sat']) },               // Ucup menyenggol Satria bercanda di dekat gerbang
  ],
  perform(t, c) { world3(t, c); } });
