// ================= TK ENDING (155.95 - 160.958 s, frame 3743-3862): HP bunyi, layar menyala berkedip, cahaya berdenyut; lanjutan shot S39; ruang aman di atas/tengah untuk "BERSAMBUNG" (overlay Remotion nanti, TIDAK ada teks di scene) =================
// Frame 0-3742 tidak berubah: scene baru mulai 155.95 s; pose dasar = pagiFrame (identik dengan S39), semua tambahan berbobot mulai 0.
const END0 = 155.938;
const callScreen = (t, u) => {
  const R = PH.canvas.width / 540, g = PH.canvas.getContext('2d'), a = E3(0, 0.5, u), b = 0.5 + 0.5 * Math.tanh(3 * Math.sin(2 * Math.PI * 1.7 * u)); g.save(); g.scale(R, R); g.globalAlpha = a;
  const bg = g.createLinearGradient(0, 0, 0, 960); bg.addColorStop(0, `rgb(${20 + 40 * b},${50 + 70 * b},${120 + 90 * b})`); bg.addColorStop(1, `rgb(${6 + 10 * b},${10 + 20 * b},${40 + 40 * b})`); g.fillStyle = bg; g.fillRect(0, 0, 540, 960);
  for (let k = 0; k < 3; k++) { const ph = ((u * 1.7 + k / 3) % 1), r = 110 + 260 * ph; g.strokeStyle = `rgba(190,225,255,${0.45 * (1 - ph) * (0.4 + 0.6 * b)})`; g.lineWidth = 10 * (1 - ph) + 2; g.beginPath(); g.arc(270, 430, r, 0, 6.3); g.stroke(); }
  g.fillStyle = `rgba(150,215,255,${0.28 + 0.5 * b})`; g.beginPath(); g.arc(270, 430, 120 * (0.92 + 0.14 * b), 0, 6.3); g.fill();
  g.strokeStyle = `rgba(255,255,255,${0.7 + 0.3 * b})`; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.arc(270, 430, 52, Math.PI * 0.62, Math.PI * 1.38, false); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(226, 468, 17, 0, 6.3); g.arc(314, 468, 17, 0, 6.3); g.fill();      // ikon panggilan abstrak (tanpa teks)
  g.restore(); PH.texture.needsUpdate = true; return b; };
let ENDB = 0;
function endFrame(t) {
  const u = t - END0; globalThis.PH_RES = 1; pagiFrame(t);
  const f = 1 - 0.7 * E3(2.8, 5.0, u);
  const vw = E3(0, 0.3, u), vib = Math.sin(t * 2 * Math.PI * 4.3) * 0.004 * vw, pk = E3(2.4, 4.2, u);
  const bedP = KW(-0.98 + vib, 0.665, -1.12 + vib * 0.6), face = wpos(sat, 'Head').add(V3(0, 0, -0.1)), Hp = face.clone().add(V3(0.3, -0.1, 0.06)), n = face.clone().sub(Hp).normalize();
  const up = V3(0, 0, -1), zx = n.clone(), yx = up.clone().sub(zx.clone().multiplyScalar(up.dot(zx))).normalize(), xx = V3().crossVectors(yx, zx), qHold = mkBasis(xx, yx, zx), qBed = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.35));
  const P = bedP.clone().lerp(Hp, pk), Qn = qBed.clone().slerp(qHold, pk);
  if (pk > 0.01) { handBlend(sat, 'R_', P.clone().addScaledVector(n, -0.03), ss(0.02, 0.6, pk), { n }); if (pk > 0.5) try { setHand(sat, 'R_', 'genggam-botol', ss(0.5, 0.9, pk), { r: 0.05 }); } catch (e) {} }
  PH.group.visible = true; PH.group.scale.setScalar(1.7 + 0.5 * pk); PH.group.position.copy(P); PH.group.quaternion.copy(Qn); PH.group.updateMatrixWorld(true); PH.update(t + 100);
  ENDB = callScreen(t, u); const al = E3(0, 0.5, u);
  // cahaya layar berdenyut ke wajah/bantal/dinding (mengikuti kedip layar), ambient turun ke 30 %
  PHS.visible = PHP.visible = true; PHS.position.copy(P).addScaledVector(n, 0.05); PHS.target.position.copy(face); PHS.target.updateMatrixWorld(); PHS.intensity = al * (0.5 + 1.6 * ENDB); PHP.position.copy(PHS.position); PHP.intensity = al * (0.15 + 0.5 * ENDB); KM.setPhoneLight(P.clone().addScaledVector(n, 0.12), al * (0.6 + 1.8 * ENDB));
  KM.lights.hemi.intensity *= f; KM.lights.moon.intensity *= f;
  // wajah: kaget -> antusias; mata ke HP
  const ff = faceFrame(sat), d = P.clone().sub(ff.c).normalize(), w = E3(0.2, 0.8, u); sat.setFace({ expr: u < 1.0 ? 'surprised' : 'excited', look: [Math.max(-0.9, Math.min(0.9, d.dot(ff.r) * 1.4)) * w, Math.max(-0.9, Math.min(0.9, -d.dot(ff.u) * 1.4)) * w], blink: 0 });
}
overlay((t) => { if (t < END0 + 0.01) return; const u = t - END0, b = 0.5 + 0.5 * Math.tanh(3 * Math.sin(2 * Math.PI * 1.7 * u)); raysDraw(t, E3(0, 0.6, u) * (0.35 + 0.65 * b) * (1 - 0.6 * E3(2.8, 5.0, u))); });
scn({ id: 'tk_s12', t0: 155.95, t1: 160.958, indoor: true, lightFn: (t) => { const f = 1 - 0.7 * E3(END0 + 2.8, END0 + 5.0, t); return { inSun: 0.0, inHemi: 0.55 * f, env: 0.6 * f, ex: 0.88, sat: 0.3 }; },
  segs: [{ kind: 'ins', t0: 155.95, t1: 160.958, dof: 0.003, keys: () => { const a = KW(0.25, 1.1, -0.6), tg = KW(-1.36, 0.86, -1.5), mid = KW(-1.17, 0.76, -1.3); return [K(155.95, a, tg, 36, 'inout'), K(160.958, a.clone().lerp(mid, 0.1), tg.clone().lerp(mid, 0.4), 36, 'inout')]; } }],
  perform(t, c) { endFrame(t); } });
