// ================= TK S01-S08 (0 - 37.14 s): HOOK rebahan miring + 3 video TakTok (satu gerak kamera 3.60-32.69) + "kenapa gw nggak?" =================
// Pose: berbaring di sisi kiri, kepala di bantal, tangan kanan memegang HP (tangan bulat) di depan wajah; cahaya HP menyapu wajah; ambient biru jendela. Mulut diam (narasi).
// Waktu video: klip kotak 3.60 (jeda A1 3.60-6.60), swipe 10.35 -> joget (A2 10.55-13.55), swipe 18.35 -> kucing (A3 18.52-21.52), "Gw heran" 25.79 scroll cepat naik-turun, berhenti 28.75 (J1).
const CFG_A = { t0: 0, openAt: 2.85, splashLen: 0.75, swipeLen: 0.55, clips: ['kotak', 'joget', 'kucing'], swipes: [6.75, 14.75] };
const CFG_B = { t0: 18.65, openAt: -1, splashLen: 0.7, swipeLen: 0.3, clips: ['kucing', 's1', 'joget', 's2', 'kotak', 's3', 's4', 's5'], swipes: [7.75, 8.15, 8.5, 9.55, 9.9, 12.05, 13.55] };      // detik absolut = 18.35 + s: 26.10, 26.50, 26.85, 27.90, 28.25, 30.40, 31.90
const phoneCfg = (t) => (t < 25.79 ? CFG_A : CFG_B);
const satExpr = (t) => (t < 25.8 ? 'bored' : t < 29.5 ? 'confused' : t < 32.7 ? 'bored' : t < 35.4 ? 'thinking' : 'determined');
globalThis.satLieFrame = (t) => {
  kamarLight({ phone: 1, k: 0.28 }); PH.setCfg(phoneCfg(t));
  const dn = E3(33.0, 33.8, t) * (1 - E3(35.5, 36.2, t));             // S08: HP diturunkan ke kasur lalu diangkat lagi
  const L = lieSide(sat, t, { knees: 0.3, phoneOff: LIE.phoneOff.clone().add(V3(-0.04, -0.1, 0.03).multiplyScalar(dn)) });
  lieHold(sat, t, L); sat.setFace({ expr: satExpr(t), blink: blinkAt(t, 0.3) }); return L; };
scn({ id: 'tk_s01', t0: 0, t1: 37.14, indoor: true, light: { inSun: 0.0, inHemi: 0.1, ex: 0.86, env: 0.12, bloom: 0.1, rim: 1.6 },
  segs: [
    { kind: 'mcu', t0: 0, t1: 1.53, dof: 0.003, keys: [K(0, KW(-0.5, 1.2, -1.0), KW(-1.36, 0.84, -1.5), 42, 'inout'), K(1.53, KW(-0.66, 1.15, -1.1), KW(-1.36, 0.84, -1.5), 42, 'inout')] },        // hook: dari sisi kasur, push pelan ke wajah, HP tertutup tangan
    { kind: 'ots', t0: 1.53, t1: 3.6, dof: 0.003, keys: () => { POSEAT(2.5); const p = PH.group.getWorldPosition(V3()), pos = p.clone().add(V3(-0.78, 1.0, 0.0)); return [K(1.53, pos, p, 30, 'inout'), K(3.6, pos.clone().lerp(p, 0.04), p, 29, 'inout')]; } },      // OTS dari belakang-atas kepala menyusur garis pandang: layar HP lurus di depan wajah
    { kind: 'ins', t0: 3.6, t1: 32.69, dof: 0.003, keys: () => { POSEAT(10); const p = PH.group.getWorldPosition(V3()), pos = p.clone().add(V3(-0.78, 1.0, 0.0)), p2 = pos.clone().lerp(p, 0.04), p3 = pos.clone().lerp(p, 0.07);
      return [K(3.6, p2, p, 29, 'hold'), K(25.6, p3, p, 28, 'inout'), K(28.6, KW(0.8, 1.45, 0.6), KW(-1.3, 0.78, -1.0), 40, 'inout'), K(32.69, KW(0.8, 1.45, 0.6), KW(-1.3, 0.78, -1.0), 40, 'hold')]; } },
    { kind: 'mcu', t0: 32.69, t1: 37.14, dof: 0.003, keys: [K(32.69, KW(-0.5, 1.2, -1.0), KW(-1.36, 0.84, -1.5), 42, 'inout'), K(37.14, KW(-0.6, 1.17, -1.05), KW(-1.36, 0.84, -1.5), 42, 'inout')] },
  ],
  perform(t, c) { if (t >= 36.5) satDeskFrame(t); else satLieFrame(t); } });
