// ================= P3 S8 NAMING THE WATERFALL (111.68 - 167.54): narasi lalu debat nama: Reyhan, Mawar, Adit (Gujale), semua sepakat =================
const FWIDE = (x, z, h, tx, ty, tz) => () => AW(x, z).add(V3(0, h, 0)), FTGT = (x, y, z) => () => V3(x, y, z);
scn({ id: 'p3_s08', t0: 111.59, t1: 167.45, indoor: false,
  segs: [
    CUT3('sat', 111.59, 114.4, { hf0: 2.9, hf1: 2.6, ang: 0.45, fov: 32, fy: 0.46 }),
    CUB('ucup', 114.4, 117.9, { hf0: 1.8, hf1: 1.6, az: 0.35, fov: 30, fy: 0.52, ty: -0.3 }),
    CUB('budi', 117.9, 121.3, { hf0: 2.1, hf1: 1.9, az: 0.45, fov: 30, fy: 0.46 }),
    CUT3('adit', 121.3, 124.31, { hf0: 2.1, hf1: 1.9, ang: 0.45, fov: 30, fy: 0.46 }),
    CUT3('rey', 124.31, 127.7, { hf0: 2.3, hf1: 2.1, ang: 0.45, fov: 30, fy: 0.46 }),
    CUB('sat', 127.7, 129.0, { hf0: 2.0, hf1: 1.9, az: -0.3, fov: 30, fy: 0.46 }),
    CUB('rey', 129.0, 131.9, { hf0: 2.3, hf1: 2.1, az: 0.35, fov: 30, fy: 0.46 }),
    TWOT('sat', 'rey', 131.9, 136.55, { w0: 2.0, w1: 1.9, fov: 36, dy: 0.4, fy: 0.5, ang: -0.3 }),
    CUT3('mawar', 136.55, 143.17, { hf0: 2.0, hf1: 1.8, ang: 0.45, fov: 30, fy: 0.46 }),
    CUT3('adit', 143.17, 146.8, { hf0: 2.0, hf1: 1.85, ang: 0.3, side: 1, dy: 0.5, fov: 30, fy: 0.46 }),
    TWOT('adit', 'mawar', 146.8, 150.2, { w0: 2.4, w1: 2.2, fov: 36, dy: 0.4, fy: 0.5, ang: 0.3 }),
    CUT3('rey', 150.2, 153.37, { hf0: 2.3, hf1: 2.1, ang: 0.45, fov: 30, fy: 0.46 }),
    CUB('sat', 153.37, 154.7, { hf0: 2.0, hf1: 1.9, az: -0.3, fov: 30, fy: 0.46 }),
    CUB('budi', 154.7, 156.0, { hf0: 2.0, hf1: 1.9, az: 0.45, fov: 30, fy: 0.46 }),
    CUB('rey', 156.0, 159.11, { hf0: 2.2, hf1: 2.0, az: 0.35, fov: 30, fy: 0.46 }),
    CUT3('adit', 159.11, 162.1, { hf0: 2.0, hf1: 1.85, ang: 0.3, side: 1, dy: 0.5, fov: 30, fy: 0.46 }),
    CUB('sat', 162.1, 167.45, { hf0: 2.5, hf1: 2.2, az: -0.3, fov: 30, fy: 0.46 }),
  ],
  perform(t, c) { world3(t, c); } });
