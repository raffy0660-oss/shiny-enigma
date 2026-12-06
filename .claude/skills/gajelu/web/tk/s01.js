const HV = Q.get('hook') || 'a';
// ================= TK S01-S08 (0 - 37.14 s): HOOK rebahan miring + 3 video TakTok (satu gerak kamera 3.60-32.69) + "kenapa gw nggak?" =================
// Pose: berbaring di sisi kiri, kepala di bantal, tangan kanan memegang HP (tangan bulat) di depan wajah; cahaya HP menyapu wajah; ambient biru jendela. Mulut diam (narasi).
// Waktu video: klip kotak 3.60 (jeda A1 3.60-6.60), swipe 10.35 -> joget (A2 10.55-13.55), swipe 18.35 -> kucing (A3 18.52-21.52), "Gw heran" 25.79 scroll cepat naik-turun, berhenti 28.75 (J1).
const CFG_A = { t0: 0, openAt: 2.85, splashLen: 0.75, swipeLen: 0.55, clips: ['kotak', 'joget', 'kucing'], swipes: [6.75, 14.75] };
const CFG_B = { t0: 18.65, openAt: -1, splashLen: 0.7, swipeLen: 0.3, clips: ['kucing', 's1', 'joget', 's2', 'kotak', 's3', 's4', 's5'], swipes: [7.75, 8.15, 8.5, 9.55, 9.9, 12.05, 13.55] };      // detik absolut = 18.35 + s: 26.10, 26.50, 26.85, 27.90, 28.25, 30.40, 31.90
const phoneCfg = (t) => (t < 25.79 ? CFG_A : CFG_B);
const satExpr = (t) => (t < 25.8 ? 'bored' : t < 29.5 ? 'confused' : t < 32.7 ? 'bored' : t < 35.4 ? 'thinking' : 'determined');
globalThis.satLieFrame = (t) => {
  globalThis.PH_RES = (t > 2.4 && t < 29.0) ? 2 : 1;      // layar tajam saat POV mata (kamera masuk ke HP)
  kamarLight({ phone: 1, k: 0.28 }); PH.setCfg(phoneCfg(t));
  const dn = E3(33.0, 33.8, t) * (1 - E3(35.5, 36.2, t));             // S08: HP diturunkan ke kasur lalu diangkat lagi
  const hk = t < 2.6 ? 1 - E3(1.9, 2.6, t) : 0;      // hook: HP dipegang tangan kanan DI DALAM frame, ~0.38 m dari wajah (ditahan sedikit lebih jauh), kembali ke jarak normal 1.9-2.6 s
  const L = lieSide(sat, t, { knees: 0.3, phoneOff: LIE.phoneOff.clone().add(V3(-0.04, -0.1, 0.03).multiplyScalar(dn)).add(V3(0, 0, 0.18 * hk)) });
  lieHold(sat, t, L);
  if (t >= 3.9 && t < 28.7) { sat.root.visible = false; sat.blob.visible = false; PHS.visible = false; PHP.visible = false; KM.setPhoneLight(PH.group.position, 0.0); }      // POV mata: kamera = mata Satria, tubuh/tangan tidak tampak, tanpa kilau lampu HP di bingkai
  { const wr = t < 1.5 ? 1 : 1 - E3(1.5, 2.6, t); if (wr > 0.001) hookTurn(sat, wr); }  { let lk = [0, 0]; if (t < 2.6) { const ff = faceFrame(sat), d = wpos(sat, 'Head').add(V3(0, 0, -0.1)).add(L.phoneOff).sub(ff.c).normalize(), w = 1 - E3(1.9, 2.6, t); lk = [Math.max(-0.9, Math.min(0.9, d.dot(ff.r) * 1.4)) * w, Math.max(-0.9, Math.min(0.9, -d.dot(ff.u) * 1.4)) * w]; } sat.setFace({ expr: satExpr(t), look: lk, blink: blinkAt(t, 0.3) }); } return L; };      // tatapan ke layar HP (diproyeksikan ke bidang wajah), kelopak setengah ('bored')
scn({ id: 'tk_s01', t0: 0, t1: 37.14, indoor: true, light: { inSun: 0.0, inHemi: 0.1, ex: 0.86, env: 0.12, bloom: 0.1, rim: 1.6 },
  segs: [
    { kind: 'mcu', t0: 0, t1: 32.69, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(0.8); const ff = faceFrame(sat), p0 = ff.c.clone().addScaledVector(HOOKD, 1.25).add(V3(0, 0.1, 0)), tg0 = ff.c.clone().add(V3(0.0, -0.05, 0.14));
      POSEAT(10); const phC = PH.group.getWorldPosition(V3()), q = PH.group.quaternion, nn = V3(0, 0, 1).applyQuaternion(q), pUp = V3(0, 1, 0).applyQuaternion(q), p1 = phC.clone().add(V3(-0.78, 1.0, 0.0));
      const eye = phC.clone().addScaledVector(nn, 0.30), f = phC.clone().sub(eye).normalize(), u0 = V3(0, 1, 0).sub(f.clone().multiplyScalar(f.y)).normalize(), phi = Math.atan2(f.dot(V3().crossVectors(u0, pUp)), u0.dot(pUp)), roll = -phi * 180 / Math.PI;
      const fovPOV = 2 * Math.atan(0.92 * 0.1307 * 2.2 / 2 / 0.30) * 180 / Math.PI, KE = (t, o = V3()) => ({ t, pos: eye.clone().add(o).toArray(), tgt: phC.clone().addScaledVector(o, 0.5).toArray(), fov: fovPOV, roll, ease: 'flow' });
      const pW = ff.c.clone().addScaledVector(HOOKD, 2.4).add(V3(0, 0.25, 0)), tgW = ff.c.clone().add(V3(0.0, -0.1, 0.25)), pM = ff.c.clone().addScaledVector(HOOKD, 1.7).add(V3(0, 0.15, 0)), tgM = ff.c.clone().add(V3(0.0, -0.07, 0.19));      // mulai LEBAR (badan miring + kasur + HP), dolly kontinu tanpa berhenti
      const ks = [K(0, pW, tgW, 42, 'flow'), K(1.0, pM, tgM, 42, 'flow'), K(1.9, p0.clone().lerp(tg0, 0.03), tg0, 42, 'flow'), K(2.8, p1, phC, 30, 'flow'), { ...KE(4.2), ease: 'inout' }];
      for (let t = 5.4; t < 28.7; t += 1.2) ks.push(KE(t, V3(0.004 * Math.sin(t * 1.9), 0.003 * Math.sin(t * 1.3 + 1), 0.004 * Math.cos(t * 1.1))));      // napas sangat halus (~0.3 Hz), POV mata
      ks.push({ ...KE(28.7), ease: 'inout' }, K(31.4, KW(0.8, 1.45, 0.6), KW(-1.3, 0.78, -1.0), 40, 'inout'), K(32.69, KW(0.8, 1.45, 0.6), KW(-1.3, 0.78, -1.0), 40, 'hold')); return ks; } },      // satu gerak kamera 0-32.69: atas-miring -> OTS -> MASUK ke layar HP (POV mata Satria, tanpa cut) -> scroll 3 video + "Gw heran" -> keluar ke M saat narasi kembali ke Satria
    { kind: 'mcu', t0: 32.69, t1: 37.14, dof: 0.003, keys: [K(32.69, KW(-0.5, 1.2, -1.0), KW(-1.36, 0.84, -1.5), 42, 'inout'), K(37.14, KW(-0.6, 1.17, -1.05), KW(-1.36, 0.84, -1.5), 42, 'inout')] },
  ],
  perform(t, c) { if (t >= 36.5) satDeskFrame(t); else satLieFrame(t); } });

// ---- SATU berkas cahaya menyatu (overlay 2D di komposit, bukan mesh): kerucut lembut dari titik di luar frame (pojok bawah) ke wajah; gradien halus memudar menjauhi sumber, tepi di-blur;
//      "garis" = tekstur streak rendah-kontras DI DALAM berkas yang sama (bergerak pelan, kedip halus dari t); tanpa potongan terpisah, tanpa tepi keras. ?rays=0 mematikan. ----
function raysDraw(t, fade) {
  if (Q.get('rays') === '0' || fade < 0.01) return;
  const ox = W * 0.55, oy = H * 1.12, cx = W * 0.5, cy = H * 0.4, L = Math.hypot(cx - ox, cy - oy) * 1.7, base = Math.atan2(cx - ox, oy - cy), half = 0.95;
  const cone = (ang0, ang1, len, col, alpha, blur) => { og.save(); og.filter = `blur(${Math.round(blur)}px)`; const ex0 = ox + Math.sin(ang0) * len, ey0 = oy - Math.cos(ang0) * len, ex1 = ox + Math.sin(ang1) * len, ey1 = oy - Math.cos(ang1) * len, mx = ox + Math.sin((ang0 + ang1) / 2) * len, my = oy - Math.cos((ang0 + ang1) / 2) * len;
    const g = og.createLinearGradient(ox, oy, mx, my); g.addColorStop(0, `rgba(${col},${alpha})`); g.addColorStop(0.55, `rgba(${col},${alpha * 0.5})`); g.addColorStop(1, `rgba(${col},0)`); og.fillStyle = g; og.beginPath(); og.moveTo(ox, oy); og.lineTo(ex0, ey0); og.lineTo(ex1, ey1); og.closePath(); og.fill(); og.restore(); };
  og.save(); og.globalCompositeOperation = 'lighter';
  cone(base - half, base + half, L, '175,205,255', 0.3 * fade, W * 0.06);                                  // satu volume cahaya lembut, lebar (menyiram wajah + dinding belakang)
  for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, c = base + (u - 0.5) * 2 * half * 0.92 + 0.03 * Math.sin(t * 0.5 + i * 1.9), w = 0.022 + 0.03 * ((i * 7) % 5) / 5; cone(c - w, c + w, L * 0.95, '205,225,255', (0.1 + 0.07 * ((i * 11) % 4) / 4) * fade * (0.8 + 0.2 * Math.sin(t * 1.7 + i * 2.3)), W * 0.014); }       // garis halus di dalam berkas yang sama
  og.restore(); }
overlay((t) => { if (t > 1.9) return; raysDraw(t, (1 - E3(1.35, 1.7, t)) * E3(0, 0.15, t) * (0.9 + 0.1 * Math.sin(t * 2.6))); });

// debug sekali (?dbg=1): panah normal wajah + titik mata
overlay((tt) => { if (Q.get('dbg') !== '1' || tt > 3) return; const ff = faceFrame(sat), P = (v) => toScreen(v), c = P(ff.c), e = P(ff.c.clone().addScaledVector(ff.n, 0.25)), el = P(ff.c.clone().addScaledVector(ff.r, -0.07).addScaledVector(ff.u, 0.03)), er = P(ff.c.clone().addScaledVector(ff.r, 0.07).addScaledVector(ff.u, 0.03));
  og.save(); og.strokeStyle = '#00ff66'; og.fillStyle = '#ff2255'; og.lineWidth = 6; og.beginPath(); og.moveTo(c[0], c[1]); og.lineTo(e[0], e[1]); og.stroke(); for (const p of [el, er, c]) { og.beginPath(); og.arc(p[0], p[1], 9, 0, 6.3); og.fill(); } og.restore(); });
