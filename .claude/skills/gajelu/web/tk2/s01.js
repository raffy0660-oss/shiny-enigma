// ================= EP2 S01-S02 (0 - 6.30 s): HOOK v2 (revisi Irav 9 Des: jangan sama dengan Ep1): Satria DUDUK di tepi kasur, menatap HP, lalu kamera masuk dan layar video Ucup jatuh ditampilkan LAMA (1,5-4,2 s), angka tembus 10.000.000 -> HP panas =================
// Waktu video = waktu VO. 0-1.5 "Video Ucup jatuh kemarin" (duduk, melihat HP, kamera mendekat halus) | 1.5-4.2 POV layar (angka melewati 10.000.000 di 2,06 s) | 4.2-6.3 "HP gw sampai panas" (potong ke medium, HP berkedut + uap)
await TKM.loadClip('ucup');
const phoneCfg2 = { t0: 1.5, openAt: -2, splashLen: 0.5, swipeLen: 0.5, clips: ['ucup'], swipes: [] };
globalThis.UCUP_VIEWS = (t) => ({ n: 10000000 + (t - 2.06) * 4300, k: Math.exp(-(((t - 2.06) / 0.55) ** 2)) });
const heat2 = (t) => E3(4.2, 4.9, t) * (1 - E3(5.9, 6.3, t));
const SEAT = KW(-1.16, 0.52, -0.62), SYAW = Math.PI / 2;
const satExpr2 = (t) => (t < 1.9 ? 'bored' : t < 2.35 ? 'surprised' : t < 4.2 ? 'shocked' : t < 5.2 ? 'surprised' : 'annoyed');
globalThis.satHookFrame = (t) => {
  globalThis.PH_RES = (t > 1.0 && t < 4.4) ? 2 : 1;
  kamarLight({ phone: 1, k: 0.28 }); PH.setCfg(phoneCfg2); PH.setMode('feed'); const h = heat2(t);
  sitOn(sat, SEAT, SYAW, t); leanSpine(sat, V3(1, 0, 0), 0.10 + 0.05 * E3(1.0, 2.0, t) - 0.06 * E3(4.3, 4.9, t));      // sedikit membungkuk ke HP, menegak saat HP panas
  sat.root.updateMatrixWorld(true);
  const { f, l } = basis(sat), hd = wpos(sat, 'Head'), reach = 0.34 + 0.12 * E3(4.3, 4.9, t), shake = V3(h * (0.012 * Math.sin(t * 30) + 0.008 * Math.sin(t * 41 + 1)), h * 0.009 * Math.sin(t * 27), 0);
  const c = hd.clone().addScaledVector(f, reach).add(V3(0, -0.2 + 0.04 * Math.sin(t * 1.2), 0)).add(shake);
  for (const P of ['L_', 'R_']) armPalm(sat, P, c.clone().addScaledVector(l, P === 'L_' ? 0.125 : -0.125).add(V3(0, -0.03, 0.0)).addScaledVector(f, 0.05), 0.0, S_(P) * 0.5, -0.2);      // tangan di sisi layar (tidak menutupi)
  const nrm = hd.clone().sub(c).normalize(), xx = V3().crossVectors(V3(0, 1, 0), nrm).normalize(), yy = V3().crossVectors(nrm, xx).normalize();
  PH.group.visible = true; PH.group.scale.setScalar(2.2); PH.group.position.copy(c).addScaledVector(nrm, 0.045); PH.group.quaternion.copy(mkBasis(xx, yy, nrm)); PH.group.updateMatrixWorld(true); PH.update(t); globalThis.PH_HEAT = h;
  lookAtPoint(sat, c, 0.95); if (t > 4.2) { tiltHead(sat, 0.05 * Math.sin(t * 9) * h, -0.1 * E3(4.3, 4.9, t), 0); }
  const face = fcp(sat); PHS.visible = true; PHS.position.copy(c).addScaledVector(nrm, 0.07); PHS.target.position.copy(face).add(V3(0, 0.0, 0.04)); PHS.target.updateMatrixWorld(); PHS.intensity = 0.45; PHP.visible = true; PHP.position.copy(PHS.position); PHP.intensity = 0.2; KM.setPhoneLight(PH.group.position, 0.0);
  sat.setFace({ expr: satExpr2(t), blink: blinkAt(t, 0.3), brows: t > 4.2 ? 'up' : undefined, mouth: (t > 4.9 && t < 5.7) ? 'o' : undefined, open: (t > 4.9 && t < 5.7) ? 0.35 * Math.abs(Math.sin(t * 7)) : 0 });
  return { c, nrm };
};
scn({ id: 'tk2_s01', t0: 0, t1: 6.3, indoor: true, light: { inSun: 0.0, inHemi: 0.1, ex: 0.86, env: 0.12, bloom: 0.1, rim: 1.6 },
  segs: [
    { kind: 'mcu', t0: 0, t1: 4.2, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(2.6); const fc = faceFrame(sat).c.clone(), phC = PH.group.getWorldPosition(V3()), q = PH.group.quaternion, nn = V3(0, 0, 1).applyQuaternion(q), pUp = V3(0, 1, 0).applyQuaternion(q);
      const eye = phC.clone().addScaledVector(nn, 0.30), fw = phC.clone().sub(eye).normalize(), u0 = V3(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(), phi = Math.atan2(fw.dot(V3().crossVectors(u0, pUp)), u0.dot(pUp)), roll = -phi * 180 / Math.PI;
      const fovPOV = 2 * Math.atan(0.92 * 0.1307 * 2.2 / 2 / 0.30) * 180 / Math.PI, KE = (t, o = V3()) => ({ t, pos: eye.clone().add(o).toArray(), tgt: phC.clone().addScaledVector(o, 0.5).toArray(), fov: fovPOV, roll, ease: 'inout' });
      const side = (d, a, b) => fc.clone().add(V3(d, a, b));
      return [K(0, side(1.3, 0.0, 3.6), side(0.0, -0.45, 0.0), 40, 'inout'), K(1.0, side(1.0, 0.0, 2.6), side(0.0, -0.3, 0.0), 38, 'inout'), K(1.55, side(0.75, -0.02, 1.7), phC.clone().lerp(fc, 0.35), 36, 'inout'), { ...KE(2.15) }, KE(3.2, V3(0.003, 0.002, 0)), KE(4.2)]; } },
    { kind: 'mcu', t0: 4.2, t1: 6.3, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(5.0); const fc = faceFrame(sat).c.clone(), s = (d, a, b) => fc.clone().add(V3(d, a, b)); return [K(4.2, s(1.2, 0.0, 2.3), s(0.0, -0.26, 0.0), 40, 'inout'), K(5.3, s(1.05, -0.02, 2.0), s(0.0, -0.26, 0.0), 38, 'inout'), K(6.3, s(0.95, -0.02, 1.8), s(0.0, -0.26, 0.0), 36, 'inout')]; } },
  ],
  perform(t, c) { satHookFrame(t); } });
// uap dari HP panas (overlay persisten)
overlayP((t) => { const h = heat2(t); if (h < 0.01 || t > 6.3) return; const p = toScreen(PH.group.getWorldPosition(V3())); og.save(); og.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const u = ((t * 0.55 + i * 0.2) % 1), x = p[0] + Math.sin(t * 2.2 + i * 2.1) * W * 0.04 * u, y = p[1] - u * H * 0.16, r = W * (0.03 + 0.05 * u), gr = og.createRadialGradient(x, y, 0, x, y, r); const a = 0.2 * h * Math.sin(Math.PI * u); gr.addColorStop(0, `rgba(255,215,190,${a})`); gr.addColorStop(1, 'rgba(255,200,170,0)'); og.fillStyle = gr; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); }
  og.restore(); });
