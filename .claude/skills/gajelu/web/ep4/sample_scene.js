// ================= SAMPLE 10 s "semua pembenaran" (animator, 5 Des 2026) =================
// Cuplikan REVEAL AIR TERJUN dari ep4 Part 3: VO 48.38-58.12 s (mulai di awal kalimat "Tapi semakin jauh...", berakhir di akhir "Kak, bagus banget.") + JEDA BEAT 0.8 s di 54.46 s
// (batas kalimat "Sampai akhirnya..." | "Wow.": VO + pose beku, ambience jalan) -> durasi lokal 10.54 s. Part 1-3 TIDAK diubah: berkas ini hanya menimpa data/jadwal di SALINAN halaman sampel.
// Resep: kamera TENANG (statis, potongan jatuh <= 0.15 s dari awal frasa, CU reaksi di jeda), gerak karakter hemat (pose ditahan, 1 gestur pada kata kunci, stroke 0.27 s, easing cubic-bezier(.33,0,.55,1)),
// konteks harfiah (kata "melangkah" -> kaki/jalur, "air/deras" -> saluran air, "Wow" -> air terjun + kolam + batu simbol).
globalThis.SAMPLE = { V0: 48.38, V1: 58.36, P: 54.46, PAUSE: 0.8, EPS: 1e-3 }; SAMPLE.DUR = SAMPLE.V1 - SAMPLE.V0 + SAMPLE.PAUSE;
const SM = globalThis.SAMPLE, ARRV = 52.9;          // ARRV: rombongan sudah berhenti di gerbang pada 52.9 s (sebelum "Sampai akhirnya"): jalan hanya selama "melangkah", sisanya pose DITAHAN
// -- jadwal jalan khusus sampel (tabel L milik Part 3 dimodifikasi di salinan halaman ini; Part 3 sendiri tidak berubah): tiba di gerbang pada ARRV, lalu diam
for (const n of ORD3) { const g = L[n].legs.find((x) => x.t1 > 54 && x.t1 < 54.6 && !x.run); if (g) { g.t1 = ARRV; g.t0 = ARRV - g.len / (n === 'ucup' ? 1.15 : 1.12); } }
for (const n of ORD3) { const a = DTAB[n]; let prev = posOf(n, 0); a[0] = 0; for (let i = 1; i <= DTN + 1; i++) { const q = posOf(n, i * 0.1), d = Math.hypot(q.x - prev.x, q.z - prev.z); a[i] = a[i - 1] + (d > 2.5 ? 0 : d); prev = q; } }
// -- gerak per kata dimatikan: hanya 1 gerak kepala di awal frasa, tanpa denyut suku kata (K: gerak per kata ~0, 1 gestur di awal frasa lalu hold)
{ const ph = PHR.map((p) => p.a), keep = ONSETS.filter((x) => ph.some((a) => Math.abs(a - x) < 0.07)); ONSETS.length = 0; ONSETS.push(...keep); SYL.length = 0; }
// -- easing gestur: cubic-bezier(0.33, 0, 0.55, 1) ; stroke 0.27 s naik, tahan, 0.27 s turun
const bezE = (x1, y1, x2, y2) => (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, u = x; for (let i = 0; i < 24; i++) { u = (a + b) / 2; const s = 1 - u, X = 3 * s * s * u * x1 + 3 * s * u * u * x2 + u * u * u; if (X < x) a = u; else b = u; } const s = 1 - u; return 3 * s * s * u * y1 + 3 * s * u * u * y2 + u * u * u; };
const EZ = bezE(0.33, 0, 0.55, 1), STK = 0.27, strokeK = (a, b, t) => EZ((t - a) / STK) * (1 - EZ((t - (b - STK)) / STK));
const xz = (v, z) => V3(F3.pathX(z) + v, F3.heightAt(F3.pathX(z) + v, z), z);
const CUCAM = (who, t0, t1, tm, o = {}) => { const { hf0 = 1.15, hf1 = 1.1, ang = 0.5, fov = 30, fy = 0.42, dy = 0.0 } = o;          // CU tenang: ruang atas kepala ~0.14 tinggi frame (fy 0.42 -> mata di 0.42; kepala 0.14 dari atas), push SANGAT pelan (<= 1.2 %/s)
  return { kind: 'cu', t0, t1, dof: 0.0035, maxblur: 0.009, keys: () => { const fc = faceP(who, tm), yw = yawOf(who, tm), dist = hf0 / (2 * Math.tan(fov * PHI / 360)), d = V3(Math.sin(yw + ang), 0, Math.cos(yw + ang)), pos = fc.clone().addScaledVector(d, dist).add(V3(0, dy, 0)), tg = V3(fc.x, fc.y - (0.5 - fy) * hf0, fc.z);
    return [K(t0, pos, tg, sfov(hf0, dist), 'flow'), K(t1, pos, tg, sfov(hf1, dist), 'flow')]; } }; };
const HOLD = (t0, t1, pos, tgt, fov) => ({ t0, t1, keys: () => { const p = typeof pos === 'function' ? pos() : pos, g = typeof tgt === 'function' ? tgt() : tgt; return [K(t0, p, g, fov, 'hold'), K(t1, p, g, fov, 'hold')]; } });
const RV = () => AW(0.6, 27.8).add(V3(0, 1.9, 0));            // titik reveal asli Part 3 (s04): kamera di gerbang, menghadap air terjun
const SEGS = [
  // 1. 48.38 "Tapi semakin jauh kami melangkah,": rombongan berjalan ke arah kamera di jalur (statis, wajah terlihat, kaki melangkah di layar)
  { kind: 'wide', dof: 0.0025, ...HOLD(48.38, 50.68, V3(1.6, 3.0, 26.5), V3(2.4, 2.6, 35.5), 42) },
  // 2. 50.68 "suaranya semakin jelas, semakin deras.": POV menuju sumber suara: celah pohon, kabut air terjun mengintip (kata 'air/deras' tampil sebagai sumbernya), lensa sempit, diam
  { kind: 'insert', dof: 0.0025, ...HOLD(50.68, 53.56, RV, V3(0, 3.0, 0), 34) },
  // 3. 53.56 "Sampai akhirnya...": rombongan sudah berhenti di gerbang, menghadap air terjun (wajah menghadap kamera karena kamera ada di arah air terjun); gambar DITAHAN selama jeda
  { kind: 'med', dof: 0.0025, ...HOLD(53.56, SM.P + 0.00035, V3(1.8, 3.1, 21.5), V3(3.3, 2.9, 32.3), 30) },
  // 4. di dalam jeda beat: CU reaksi Ucup (wajah berganti 'kaget' seketika pada potongan)
  CUCAM('ucup', SM.P + 0.00035, 54.86, 54.6, { hf0: 1.6, hf1: 1.6, fy: 0.53 }),
  // 5. 54.86 "Wow.": REVEAL air terjun + kolam + batu simbol (lebar, diam)
  { kind: 'wide', dof: 0.0015, ...HOLD(54.86, 56.04, RV, V3(0, 5.4, 0), 50) },
  // 6. 56.04 "Kak, bagus banget.": Ucup di tepi kolam menatap air terjun (CU tenang, push sangat pelan ~0.9 %/s)
  CUCAM('ucup', 56.04, 58.5, 57.0, { hf0: 1.6, hf1: 1.563, fy: 0.53, ang: 0.3 }),
];
scn({ id: 'sample', t0: 48.0, t1: 58.5, indoor: false, segs: SEGS,
  perform(t, c) {
    globalThis.SAMPLE_SHOWB = t < 54.86 || t >= 56.04;       // karakter muncul TEPAT di potongan ke CU (56.04), bukan 0.09 s sebelumnya di tengah shot wide (pop-in 8.33 s) globalThis.SAMPLE_FALLT = 47.9; globalThis.SAMPLE_IDLE = 0.3;
    globalThis.SAMPLE_CAPTMAX = 58.10;       // caption berikutnya ("Itu air terjun.") belum boleh muncul: cap waktu whisper di sekitar "banget." meleset 0.22 s (V1 = 58.36)
    world3(Math.min(t, 57.98), c);       // setelah 58.0 s Part 3 memutar Ucup (yaw 0.25 -> 2.9 rad dalam 0.3 s) membelakangi kamera dan memindahkan Satria; di sampel pose DITAHAN sampai V1 (58.36), kamera/ekspresi/gestur tetap memakai t asli
    // ---- akting hemat: SATU gestur menunjuk pada kata kunci "bagus" (56.86): Ucup menunjuk air terjun dengan tangan kanan (lengan chibi dipanjangkan), stroke 0.27 s, ditahan sampai akhir
    if (ucup.root.visible) { const k = EZ((t - 56.8) / STK); if (k > 0.004) { const sh = wpos(ucup, 'R_Upperarm'), dv = V3(0, 5.5, 0).sub(sh).normalize(); handBlend(ucup, 'R_', sh.clone().addScaledVector(dv, 0.36), k, { n: V3(0, 1, 0) }); }
      // wajah: ekspresi berganti SEKETIKA (tanpa transisi): senang (jalan) -> kaget pada potongan CU di jeda -> senang (kagum) setelah "Wow."
      const ex = t < SM.P + 0.0004 ? null : t < 55.4 ? 'kaget' : 'senang';
      if (ex) ucup.setFace({ expr: ex, open: talking(t, 'UCUP') ? Math.min(0.95, talk(t, 1.2)) : 0, blink: blinkAt(t, 1.4) }); }
  } });
