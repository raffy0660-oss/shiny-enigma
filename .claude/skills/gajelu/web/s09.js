// ================= TK S33-S34 (130.68 - 138.15 s): malam, Satria duduk sendirian, jempol di atas tombol "hapus akun" =================
// HP dipegang tangan bulat di depan dada; layar pengaturan buatan sendiri (satu tombol merah bertulis "Hapus akun" - satu-satunya teks, disebut di VO); jempol 3D melayang lalu berhenti tepat di atas tombol.
function drawHapus(g) { g.fillStyle = '#12131a'; g.fillRect(0, 0, 540, 960); g.fillStyle = '#1c1e28'; for (const y of [150, 270, 390]) { g.beginPath(); g.roundRect(30, y, 480, 90, 18); g.fill(); g.fillStyle = '#3a3d52'; g.beginPath(); g.arc(80, y + 45, 20, 0, 6.3); g.fill(); g.fillRect(120, y + 30, 220, 12); g.fillRect(120, y + 52, 140, 10); g.fillStyle = '#1c1e28'; }
  g.fillStyle = '#d93b3b'; g.beginPath(); g.roundRect(60, 600, 420, 110, 28); g.fill(); g.fillStyle = '#fff'; g.font = '700 46px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Hapus akun', 270, 656); g.textAlign = 'left'; }
function phoneHold2(C, t, off, { thumbU = 0.5, thumbV = 0.62, hover = 0.05 } = {}) {
  const face = fcp(C), f = basis(C).f, P = face.clone().add(f.clone().multiplyScalar(0.26)).add(V3(0, -0.2, 0)).add(off), n = face.clone().sub(P).normalize();
  hand(C, 'R_', P.clone().addScaledVector(n, -0.03).add(V3(0.03, -0.05, 0)), { n }); try { setHand(C, 'R_', 'genggam-botol', 1, { r: 0.05 }); } catch (e) {} hand(C, 'L_', P.clone().add(V3(-0.1, -0.1, 0)), { n: V3(0, 1, 0) }); C.root.updateMatrixWorld(true);
  PH.group.visible = true; PH.group.scale.setScalar(1.7); const up = V3(0, 1, 0), zx = n.clone(), yx = up.clone().sub(zx.clone().multiplyScalar(up.dot(zx))).normalize(), xx = V3().crossVectors(yx, zx); PH.group.position.copy(wpos(C, 'R_Palm').addScaledVector(n, 0.05)); PH.group.quaternion.copy(mkBasis(xx, yx, zx)); PH.group.updateMatrixWorld(true);
  PH.setCfg({ ...CFG_A, swipes: [] }); PH.setMode('feed'); PH.update(t); const g = PH.canvas.getContext('2d'); g.save(); g.scale(PH.canvas.width / 540, PH.canvas.height / 960); drawHapus(g); g.restore(); PH.texture.needsUpdate = true;
  // jempol: melayang di atas tombol (u 0.5, v 0.78), turun sedikit lalu ragu
  const S = TKM.PHONE, loc = V3((thumbU - 0.5) * S.SW, -(thumbV - 0.5) * S.SH, S.T / 2 + 0.003 + hover); PH.th.visible = true; PH.th.position.copy(loc); PH.th.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0.28, -0.8, 0.5).normalize());
  const bk = 0.45 + 1.1 * PH.light.intensity; PH.light.intensity = 0; KM.setPhoneLight(PH.group.position.clone().addScaledVector(n, 0.12), 2.6); phoneBeams(PH.group.position.clone().addScaledVector(n, 0.03), n, face, t, bk); return { P, n }; }
function malamKamar(t, ex) {
  kamarLight({ phone: 1, k: 0.22 }); const BED = KW(-0.9, 0.52, 0.12); sitOn(sat, BED, Math.PI / 2 - 0.9, t); upright(sat);
  const hv = 0.035 + 0.02 * Math.sin(t * 1.3) - 0.03 * E3(135.7, 136.5, t) * (1 - E3(136.5, 137.0, t)); phoneHold2(sat, t, V3(0, 0, 0), { thumbU: 0.5, thumbV: 0.78, hover: Math.max(0.006, hv) });
  face(sat, t, { expr: t < 135.69 ? 'sad' : 'tired' }); if (t > 136.9) tiltHead(sat, 0.05, 0.35 * E3(136.9, 137.7, t), 0); }
globalThis.malamKamar = malamKamar;
scn({ id: 'tk_s09', t0: 130.68, t1: 138.15, indoor: true, light: { inSun: 0.0, inHemi: 0.1, ex: 0.88, env: 0.12, bloom: 0.1 },
  segs: [
    { kind: 'mcu', t0: 130.68, t1: 132.89, dof: 0.003, keys: [K(130.68, KW(1.9, 1.15, 2.4), KW(-0.9, 0.75, 0.15), 40, 'inout'), K(132.89, KW(1.7, 1.1, 2.2), KW(-0.9, 0.75, 0.15), 40, 'inout')] },
    { kind: 'ins', t0: 132.89, t1: 135.69, dof: 0.003, keys: () => { POSEAT(134); const p = PH.group.getWorldPosition(V3()), n = V3(0, 0, 1).applyQuaternion(PH.group.quaternion), sd = V3().crossVectors(V3(0, 1, 0), n).normalize(), pos = p.clone().addScaledVector(sd, 0.42).addScaledVector(n, 0.13).add(V3(0, 0.1, 0)); return [K(132.89, pos, p, 30, 'hold'), K(135.69, pos, p, 30, 'hold')]; } },
    { kind: 'ins', t0: 135.69, t1: 136.99, dof: 0.003, keys: () => { POSEAT(136.3); const p = PH.group.localToWorld(V3(0, -0.03, 0.01)), n = V3(0, 0, 1).applyQuaternion(PH.group.quaternion), sd = V3().crossVectors(V3(0, 1, 0), n).normalize(), pos = p.clone().addScaledVector(sd, 0.45).addScaledVector(n, 0.1).add(V3(0, 0.1, 0)); return [K(135.69, pos, p, 28, 'hold'), K(136.99, pos, p, 28, 'hold')]; } },
    CU(sat, 136.99, 138.15, { hf: 1.2, hf1: 1.1, fov: 30, ang: -0.1, dy: 0.05, tm: 137.5, fy: 0.45 }),
  ],
  perform(t, c) { malamKamar(t); } });
