// ================= TK S28-S31 (111.54 - 124.92 s): teori konspirasi kerupuk: ruang gelap, sorot ke Adit + papan; Ucup tertidur. Slot overlay T3 111.64-114.04 =================
const TSA = { adit: [-0.85, -1.15, 0.45], ucup: [1.15, -0.35, 0.8] };
const tw = (k) => TRW(TSA[k][0], 0, TSA[k][1]);
function teoriFrame(t) {
  TSPOT.visible = TSPOT2.visible = true; TSPOT.intensity = 34; TSPOT2.intensity = 12; globalThis.POSMAP = () => null;
  const tired = E3(116, 120, t);
  standAt('adit', tw('adit'), 0.45, t, { fixYaw: 0.5, mouth: 'flat', brows: t < 118.6 ? 'angry' : undefined, expr: undefined });
  const sit = t > 113 ? 1 : 0; const ST = STOOLS[0]; ST.visible = true; ST.position.set(tw('ucup').x, 0, tw('ucup').z); sitOn(ucup, V3(tw('ucup').x, 0.45, tw('ucup').z), 0.9, t); upright(ucup);
  const asleep = E3(121.3, 122.4, t); face(ucup, t, { expr: asleep > 0.5 ? 'lelah' : t > 118 ? 'lelah' : 'senang', mouth: asleep > 0.5 ? undefined : 'smile' }); if (asleep > 0.01) tiltHead(ucup, 0.3 * asleep, 0.1 * asleep + 0.03 * Math.sin(t * 1.9) * asleep, 0);
  // kerupuk: Adit memegangnya di tangan kiri (diangkat sebagai "bukti") 113.8-118.7; lain waktu di papan
  const K0 = KRP[0], gK = pls(113.7, 118.7, t); K0.visible = true;
  if (gK > 0.01) { const tp = at(adit, 'Head', 0.3, 0.18, -0.1).add(V3(0, 0.12 * pls(117.4, 118.6, t), 0)); handBlend(adit, 'L_', tp, gw3(gK), { n: V3(0, 0, 1) }); setHand(adit, 'L_', 'pinch', gK); K0.position.copy(TRW(0.5, 1.0, -1.7).lerp(pinchOf3(adit, 'L_').add(V3(0, 0.02, 0.0)), Math.min(1, gK * 1.6))); K0.rotation.set(Math.PI / 2 - 0.3, 0.3, 0.2); } else K0.position.copy(TRW(0.5, 1.0, -1.7));
  // tongkat/penunjuk: tangan kanan menunjuk papan
  const gP = pls(111.6, 113.6, t) + pls(118.7, 121, t); if (gP > 0.01) { handBlend(adit, 'R_', BOARD.group.localToWorld(V3(0.25, 1.27, 0.2)), gw3(Math.min(1, gP)), { n: V3(0, 1, 0) }); setHand(adit, 'R_', 'tunjuk', Math.min(1, gP)); }
  void sit; void tired; }
globalThis.teoriFrame = teoriFrame;
const KT = { inHemi: 0.2, hemiSky: '#6a74c8', hemiGnd: '#2a2748', inSun: 0.0, env: 0.2, sat: 0.35, ex: 0.9, rim: 0.7, rimCol: '#a9b4ff' };
scn({ id: 'tk_s07', t0: 111.54, t1: 124.92, indoor: true, light: KT,
  segs: [
    CU(adit, 111.54, 113.82, { hf: 1.6, hf1: 1.45, fov: 32, ang: -0.25, tm: 112.7, fy: 0.44 }),
    { kind: 'ins', t0: 113.82, t1: 115.33, dof: 0.003, keys: () => { POSEAT(114.5); const p = KRP[0].getWorldPosition(V3()); const pos = p.clone().add(V3(0.25, 0.15, 1.5)); return [K(113.82, pos, p, 28, 'hold'), K(115.33, pos, p, 28, 'hold')]; } },
    CU(adit, 115.33, 117.58, { push: true, hf: 1.05, hf1: 0.95, fov: 28, ang: -0.3, tm: 116.4, fy: 0.46 }),
    { kind: 'ins', t0: 117.58, t1: 118.61, dof: 0.003, keys: () => { POSEAT(118.0); const p = KRP[0].getWorldPosition(V3()); const pos = p.clone().add(V3(0.2, 0.1, 1.4)); return [K(117.58, pos, p, 28, 'hold'), K(118.61, pos, p, 28, 'hold')]; } },
    { kind: 'wide', t0: 118.61, t1: 120.73, dof: 0.0025, keys: [K(118.61, TRW(0.1, 1.5, 3.2), TRW(-0.2, 1.0, -1.0), 48, 'hold'), K(120.73, TRW(0.1, 1.5, 3.2), TRW(-0.2, 1.0, -1.0), 48, 'hold')] },
    { kind: 'wide', t0: 120.73, t1: 122.46, dof: 0.0025, keys: [K(120.73, TRW(0.2, 1.4, 3.4), TRW(0.1, 0.9, -0.6), 52, 'hold'), K(122.46, TRW(0.2, 1.4, 3.4), TRW(0.1, 0.9, -0.6), 52, 'hold')] },
    CU(ucup, 122.46, 124.92, { hf: 1.1, hf1: 1.0, fov: 30, ang: -0.2, tm: 123.6, fy: 0.45 }),
  ],
  perform(t, c) { teoriFrame(t); } });
