// ================= TK S22-S23 (91.66 - 99.63 s): video 1 puisi di kebun pisang. Slot overlay T1 91.76-94.16 (kosong, Remotion terpisah) =================
const LT_SIANG = { sun: 0.95, sunCol: '#fff2d6', hemi: 1.1, hemiSky: '#c0d0ff', ex: 0.8, fog: '#e4ddd8' };
const PS = (x = 0, y = 0, z = 0) => V3(-300 + x, y, z);
function pisangFrame(t) {
  const rp = PS(0, 0, -1.7), A = [PS(-0.55, 0, 3.3), PS(0.55, 0, 3.4)];
  globalThis.POSMAP = () => null;
  const G = pls(92.4, 95.0, t); standAt('rey', rp, 0, t, { fixYaw: 0, clip: 'heart_pose', cw: 0.55 + 0.0 * G, mouth: t > 97.2 ? 'embarrassed' : 'smile', brows: t > 97.2 ? 'sad' : 'up' });
  if (G > 0.01 && t < 97) { handBlend(rey, 'R_', wpos(rey, 'Head').add(V3(0.0, 0.05, 0.42)).add(V3(0.0, 0.18 * Math.sin(t * 2.1), 0)), gw3(G) * 0.9, { n: V3(0, 1, 0) }); setHand(rey, 'R_', 'terbuka', G); }
  const sit = (C, st, P, y, ex) => { st.visible = true; st.position.set(P.x, 0, P.z); sitOn(C, V3(P.x, 0.45, P.z), y, t); upright(C); face(C, t, ex); };
  sit(ucup, STOOLS[0], A[0], Math.PI, { expr: t > 95.2 ? 'senang' : 'senang', mouth: 'smile' }); sit(wati, STOOLS[1], A[1], Math.PI, { mouth: 'smile' });
  if (t > 97.2) { tiltHead(ucup, 0.1, 0, 0); }
  const R = RECS[0]; R.visible = true; R.position.copy(PS(-1.7, 0, 5.0)); R.lookAt(rp.x, 0, rp.z); R.rotateY(Math.PI); R.userData.led.visible = true;
  RECS[0].rotation.y = Math.atan2(rp.x - R.position.x, rp.z - R.position.z);
}
scn({ id: 'tk_s05', t0: 91.66, t1: 99.63, indoor: false, light: { ...LT_SIANG },
  segs: [
    { kind: 'wide', t0: 91.66, t1: 93.83, dof: 0.0025, keys: [K(91.66, PS(0.6, 1.5, 6.6), PS(0, 1.0, -1.7), 50, 'inout'), K(93.83, PS(0.3, 1.5, 6.2), PS(0, 1.0, -1.7), 49, 'inout')] },       // establishing: pohon pisang + Reyhan
    CU(rey, 93.83, 95.2, { hf: 1.7, hf1: 1.6, fov: 32, ang: 0.0, tm: 94.5, fy: 0.45, dy: -0.1 }),
    { kind: 'wide', t0: 95.2, t1: 97.23, dof: 0.0025, keys: [K(95.2, PS(0.0, 1.35, 6.4), PS(0, 0.95, 0.4), 50, 'hold'), K(97.23, PS(0.0, 1.35, 6.4), PS(0, 0.95, 0.4), 50, 'hold')] },       // dua penonton: Ucup + ibu Reyhan
    CU(rey, 97.23, 99.63, { hf: 1.5, hf1: 1.4, fov: 32, ang: 0.0, tm: 98.4, fy: 0.45 }),
  ],
  perform(t, c) { pisangFrame(t); } });
