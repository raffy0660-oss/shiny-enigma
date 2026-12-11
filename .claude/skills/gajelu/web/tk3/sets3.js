// ================= EP3: rumah sakit (kamar rawat, lorong, fasad) + dokter/perawat di tabel tokoh =================
Object.assign(CK, { dr, nurse }); Object.assign(IDLEC, { dr: 'standing_relax', nurse: 'idle' }); Object.assign(CNM, { DOKTER: dr, PERAWAT: nurse });
const { buildRumahSakit } = await import('./gjtk_ep3_rs.js'), { buildRSLorong, buildRSFasad } = await import('./gjtk_ep3_rs2.js');
const RSP = V3(700, 0, 0), LOP = V3(800, 0, 0), FAP = V3(900, 0, 0);
const RS = buildRumahSakit({}); RS.group.position.copy(RSP); scene.add(RS.group); RS.setCutaway(true);
const LO = buildRSLorong({}); LO.group.position.copy(LOP); scene.add(LO.group); const FA = buildRSFasad({}); FA.group.position.copy(FAP); scene.add(FA.group);
const RSW = (x = 0, y = 0, z = 0) => V3(700 + x, y, z), LOW = (x = 0, y = 0, z = 0) => V3(800 + x, y, z), FAW = (x = 0, y = 0, z = 0) => V3(900 + x, y, z);
const rsLights = []; for (const g of [RS.group, LO.group, FA.group]) g.traverse((o) => { if (o.isLight) rsLights.push([o, o.intensity, g]); });
const rsActive = { RS: false, LO: false, FA: false }; const rsOn = (k) => { rsActive[k] = true; };
RESETS.push(() => { rsActive.RS = rsActive.LO = rsActive.FA = false; });
const _rsPre = () => { for (const [l, , g] of rsLights) l.visible = (g === RS.group && rsActive.RS) || (g === LO.group && rsActive.LO) || (g === FA.group && rsActive.FA); };
globalThis.rsLightsApply = _rsPre; Object.assign(globalThis, { RS, LO, FA, RSW, LOW, FAW, rsOn });
// ---- efek basah Satria (global, dipakai banyak scene): k dari fungsi waktu
const { installWet } = await import('./gjtk_wet.js'); const WET = installWet(sat, { scene, floorY: 0 }); globalThis.WET = WET;
const wetK = (t) => (t < 25 ? 1 : 0.62 * (1 - 0.35 * Math.min(1, (t - 25) / 40)) * (1 - Math.min(1, Math.max(0, (t - 70) / 40))));
function wetSat(t, o = {}) { const k = o.k ?? wetK(t); WET.set(k); WET.group.visible = k > 0.02; if (k > 0.02) WET.update(t, { t0: o.t0 ?? 0.35, puddleAt: o.puddleAt ?? null }); }
globalThis.wetSat = wetSat; globalThis.wetK = wetK;
// ---- grid kamar Satria (KW) untuk adegan bangun tidur: ember di tangan Bu Wati (tangan kanan di dasar, kiri menopang), air keluar dari tepi terendah mulut ember
const BK = { SC: 0.9 }; BK.RT = 0.27 * BK.SC; BK.HB = 0.42 * BK.SC; BK.GL = V3(0.05 * BK.SC, -0.02, 0); BK.LIPL = V3(-BK.RT, BK.HB, 0); BK.BASEL = V3(0.17 * BK.SC, 0.1, 0);
function buckerPour(t, { T_HIT, headLie, hdNow, tOut = 1.25, sleeping = true, rootFixed = null }) {
  const armL = wati.armL, qRef = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), 1.2), TGT = headLie.clone().add(V3(0.0, 0.2, 0.0));
  st('wati', V3(0, 0, 0), -Math.PI / 2, t, { expr: 'angry' }); wati.root.updateMatrixWorld(true); const soff = wpos(wati, 'R_Upperarm');
  const lipTarget = TGT.clone().add(V3(0.1, 0.12, 0)), palmPour = lipTarget.clone().sub(BK.LIPL.clone().sub(BK.GL).applyQuaternion(qRef)), shTarget = palmPour.clone().add(V3(0.78 * armL, 0.12 * armL, 0)), root = V3(shTarget.x - soff.x, 0, shTarget.z - soff.z);
  const aIn = E3(T_HIT - 0.75, T_HIT - 0.1, t), aOut = E3(T_HIT + 0.65, T_HIT + tOut, t), amt = aIn * (1 - aOut), th = 0.12 + (1.2 - 0.12) * amt, shW = root.clone().add(soff), palmCarry = shW.clone().add(V3(-0.45 * armL, -0.55 * armL, 0)), palmT = palmCarry.clone().lerp(palmPour, amt);
  const clampTo = (sh, p, k) => { const d = p.clone().sub(sh), L = d.length(); return L > k * armL ? sh.clone().addScaledVector(d, k * armL / L) : p; };
  return { root, amt, th, palmT, clampTo, TGT, apply(expr) { st('wati', root, -Math.PI / 2, t, { expr }); wati.root.updateMatrixWorld(true); armPalm(wati, 'R_', clampTo(wpos(wati, 'R_Upperarm'), palmT, 0.92), 0, 0, 0); wati.root.updateMatrixWorld(true);
      const grip = wpos(wati, 'R_Palm'), qq = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), th), bpos = grip.clone().sub(BK.GL.clone().applyQuaternion(qq)), lip = BK.LIPL.clone().applyQuaternion(qq).add(bpos), baseP = BK.BASEL.clone().applyQuaternion(qq).add(bpos);
      EMBU.visible = true; EMBU.scale.setScalar(BK.SC); EMBU.position.copy(bpos); EMBU.quaternion.copy(qq); armPalm(wati, 'L_', clampTo(wpos(wati, 'L_Upperarm'), baseP, 0.92), 0, 0, 0); wati.root.updateMatrixWorld(true);
      const flow = E3(T_HIT - 0.05, T_HIT + 0.12, t) * (1 - E3(T_HIT + 0.5, T_HIT + 0.78, t)); WET.setPour({ from: lip, to: hdNow.clone().add(V3(0, 0.16, 0)), flow, width: 0.3 }); WET.splash(T_HIT, hdNow.clone().add(V3(0, 0.2, 0)), hdNow.clone().add(V3(0, 0.2, 0)), 0.75); return { lip, grip }; } };
}
globalThis.buckerPour = buckerPour;
// ---- kamar rawat: penempatan pemeran (dipakai s05..s14)
const SEAT_U = RSW(-0.75, 0.66, -0.95), CHAIR_S = RSW(0.45, 0.5, -0.2), CHAIR_YAW = -1.9;
function hosp(t, o = {}) {
  rsOn('RS'); RS.setState({ lamp: 1, phone: o.phone ?? 0 }); RS.update(t); RS.E.overbed.position.set(0.3, 0, -1.3); RS.E.phone.visible = !o.noPhone;
  sitOn(ucup, SEAT_U, 0, t); upright(ucup); face(ucup, t, { expr: o.ucup || 'normal' });
  if (o.satStand) { st('sat', o.satStand, o.satYaw ?? -1.6, t, { expr: o.sat || 'bored' }); } else { sitOn(sat, CHAIR_S, CHAIR_YAW, t); upright(sat); face(sat, t, { expr: o.sat || 'bored' }); }
  if (o.dr !== false && o.dr) { st('dr', o.dr, o.drYaw ?? -2.2, t, { expr: 'normal' }); }
  if (o.nurse) { st('nurse', o.nurse, o.nurseYaw ?? -1.2, t, { expr: 'normal' }); }
  if (o.budi) { st('budi', o.budi, o.budiYaw ?? -1.4, t, { expr: o.budiExpr || 'bored' }); }
  wetSat(t, { t0: 0.35, puddleAt: o.puddle ?? RSW(0.2, 0, -0.1) });
}
globalThis.hosp = hosp; Object.assign(globalThis, { SEAT_U, CHAIR_S, CHAIR_YAW });
// ---- layar YouTube (2D penuh) + klip mimpi
const { drawYT } = await import('./gjtk_yt.js'); const SCR3 = await import('./gjtk_screens.js'); await SCR3.loadClip('dream'); globalThis.drawYT = drawYT;
const dreamFrame = (t) => SCR3.clipFrame('dream', Math.max(0, t), false); globalThis.dreamFrame = dreamFrame;
const ytInsert = (t, o = {}) => { STATE.full = (og2) => { const W2 = og2.canvas.width, H2 = og2.canvas.height; og2.fillStyle = '#000'; og2.fillRect(0, 0, W2, H2); drawYT(og2, W2, H2, t, { dream: dreamFrame(5.0), clip: dreamFrame, ...o });
  if (o.after) o.after(og2, W2, H2, t);
  if (o.tap) { const [tx, ty, u] = o.tap; og2.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - u)) + ')'; og2.lineWidth = 8; og2.beginPath(); og2.arc(tx * W2, ty * H2, 30 + 60 * u, 0, Math.PI * 2); og2.stroke(); } }; };
globalThis.ytInsert = ytInsert;
const KBND = [297.95, 302.05, -1.75, 1.8], RBND = [697.7, 702.3, -2.05, 2.1]; Object.assign(globalThis, { KBND, RBND });
// close-up Ucup di kasur: kamera dari kanan-depan dan agak tinggi (melewati papan kaki kasur), fov 30
const CUU = (t0, t1, o = {}) => ({ kind: 'cu', t0, t1, dof: 0.0035, maxblur: 0.009, keys: () => { POSEAT((t0 + t1) / 2); const fc = faceFrame(ucup).c.clone(), s = (d, a, b) => fc.clone().add(V3(d, a, b)); const p0 = o.push ? 1.25 : 1.1; return [K(t0, s(p0, 0.38, 1.55), s(0, -0.06, 0), o.fov ?? 32, o.push ? 'inout' : 'hold'), K(t1, s(o.push ? 0.85 : p0, o.push ? 0.28 : 0.38, o.push ? 1.2 : 1.55), s(0, -0.06, 0), o.push ? (o.fov ?? 32) - 4 : (o.fov ?? 32), 'inout')]; } });
globalThis.CUU = CUU;
// close-up di kamar Satria: kamera dari sisi +z (depan ruangan), sedikit dari sisi hadap tokoh; supaya Bu Wati (besar) tidak menutupi wajah Satria dan sebaliknya
const CUS = (C, t0, t1, o = {}) => ({ kind: 'cu', t0, t1, dof: 0.0035, maxblur: 0.009, keys: () => { POSEAT((t0 + t1) / 2); const fc = faceFrame(C).c.clone(), s = (d, a, b) => fc.clone().add(V3(d, a, b)), dx = o.dx ?? 0.15, dz = o.dz ?? 1.9, fy = o.fy ?? -0.3; return [K(t0, s(dx, 0.05, dz), s(0, fy, 0), o.fov ?? 34, o.push ? 'inout' : 'hold'), K(t1, s(o.push ? dx * 0.8 : dx, 0.03, o.push ? dz * 0.78 : dz), s(0, fy, 0), o.push ? (o.fov ?? 34) - 5 : (o.fov ?? 34), 'inout')]; } });
globalThis.CUS = CUS;
