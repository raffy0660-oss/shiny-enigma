// ================= TK S13-S21 (50.58 - 91.66 s): teras pagi, 6 tokoh, dialog per pembicara (CU), Mawar datang terakhir (78.36) =================
// Blocking: baris di teras kuning (TSP), badan menghadap kamera (yaw PI) dan memutar ke lawan bicara hanya pada kalimatnya (orientAt, bias 0.5), kepala menoleh. Tegak, tanpa miring.
const NOTE = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 168; const g = c.getContext('2d'); g.fillStyle = '#fbf7e6'; g.fillRect(0, 0, 128, 168); g.strokeStyle = '#9fb4d9'; g.lineWidth = 2; for (let y = 22; y < 160; y += 16) { g.beginPath(); g.moveTo(8, y); g.lineTo(120, y); g.stroke(); }
  g.strokeStyle = '#7a3b2e'; g.lineWidth = 3; g.beginPath(); g.arc(34, 40, 12, 0, 6.3); g.moveTo(60, 40); g.lineTo(112, 40); g.moveTo(22, 72); g.lineTo(60, 96); g.lineTo(100, 70); g.moveTo(96, 62); g.lineTo(100, 70); g.lineTo(90, 74); g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(18, 118, 30, 18);       // garis/simbol saja (tanpa tulisan)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.006), [stdM('#e8e0c8'), stdM('#e8e0c8'), stdM('#e8e0c8'), stdM('#e8e0c8'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), stdM('#e8e0c8')]); m.castShadow = true; m.visible = false; scene.add(m); PROPS.push(m); return m; })();
const HPA = (() => { const m = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.16, 0.012, 2, 0.01), stdM('#22242c', 0.3)); m.castShadow = true; m.visible = false; scene.add(m); PROPS.push(m); return m; })();
const exA = (k, t) => { // ekspresi per tokoh per waktu (Satria datar, Ucup senang, Reyhan bangga, Adit serius, Budi deadpan/puas, Mawar manis)
  if (k === 'sat') return t < 74.1 ? { expr: 'neutral' } : t < 75.2 ? { expr: 'neutral' } : t < 82.6 ? { expr: 'surprised' } : t < 86.4 ? { expr: 'confused' } : { expr: 'tired' };
  if (k === 'ucup') return { expr: t < 56 ? 'ketawa' : 'senang', mouth: 'smile' };
  if (k === 'rey') return { mouth: t > 56 && t < 61 ? 'smile' : 'flat', brows: t > 56 && t < 61 ? 'up' : undefined };
  if (k === 'adit') return { mouth: 'flat', brows: t > 61 && t < 68 ? 'angry' : undefined };
  if (k === 'budi') return { expr: t > 75.2 ? 'smug' : 'neutral' };
  return { expr: 'happy', mouth: 'smile' }; };
function crewA(t) {
  const list = t >= 78.36 ? ['sat', 'ucup', 'rey', 'adit', 'budi', 'mawar'] : ['sat', 'ucup', 'rey', 'adit', 'budi'];
  globalThis.POSMAP = (nm) => { const k = { SATRIA: 'sat', UCUP: 'ucup', REYHAN: 'rey', ADIT: 'adit', BUDI: 'budi', MAWAR: 'mawar' }[nm]; return k ? (k === 'mawar' && t < 80.3 ? mawarPos(t) : TPOS(k)) : null; };
  for (const k of list) { const C = CK[k]; if (k === 'mawar') continue; const P = TPOS(k); standAt(k, P, Math.PI + (-9.2 - P.x) * 0.06, t, { ...exA(k, t), clip: k === 'ucup' && t > 53.6 && t < 55.6 ? 'cheer' : undefined, cw: k === 'ucup' ? 0.9 * E3(53.6, 54.1, t) * (1 - E3(55.0, 55.55, t)) : 0 }); }
  if (t >= 78.36) { const P = mawarPos(t); const mv = t < 80.5; if (mv) { const w = pathWalkAt(mawar, t); } else standAt('mawar', P, Math.PI + 0.25, t, exA('mawar', t)); }
  // gestur: Reyhan menunjuk wajah TV (aset nasional), Adit memegang catatan + HP, Satria menunjuk Mawar
  const G1 = pls(58.6, 60.9, t); if (G1 > 0.01) { handBlend(rey, 'R_', wpos(rey, 'Head').add(basis(rey).f.multiplyScalar(0.2)).add(V3(0, -0.05, 0)), gw3(G1), { n: V3(0, 1, 0) }); setHand(rey, 'R_', 'tunjuk', G1); }
  const GN = pls(61.0, 67.8, t); if (GN > 0.01) { handBlend(adit, 'L_', at(adit, 'Spine02', 0.28, 0.08, -0.02), gw3(GN), { n: V3(0, 0, 1) }); setHand(adit, 'L_', 'pinch', GN); const pp = pinchOf3(adit, 'L_'); NOTE.visible = true; NOTE.scale.setScalar(Math.min(1, GN * 2.5)); NOTE.position.copy(pp).add(V3(0, 0.02, 0)); NOTE.quaternion.copy(adit.root.getWorldQuaternion(new THREE.Quaternion())); NOTE.rotateX(-0.5);
    const wr = pls(64.8, 67.8, t); handBlend(adit, 'R_', NOTE.position.clone().add(V3(0.03, -0.04, 0.03)), gw3(Math.max(wr, 0.0)) * (wr > 0.01 ? 1 : 0), { n: V3(0, 0, 1) });
    const hp = pls(66.6, 70.6, t); if (hp > 0.01) { HPA.visible = true; HPA.scale.setScalar(Math.min(1, hp * 2.5)); HPA.position.copy(wpos(adit, 'R_Palm')).add(V3(0, 0.0, 0.03)); HPA.quaternion.copy(adit.root.getWorldQuaternion(new THREE.Quaternion())); } }
  const GS = pls(83.0, 85.6, t); if (GS > 0.01 && t > 82) { const mp = wpos(mawar, 'Head'); handBlend(sat, 'R_', wpos(sat, 'Head').add(mp.clone().sub(wpos(sat, 'Head')).normalize().multiplyScalar(0.26)).add(V3(0, -0.12, 0)), gw3(GS), { n: V3(0, 1, 0) }); setHand(sat, 'R_', 'tunjuk', GS); }
  if (t > 74.0 && t < 75.2) tiltHead(sat, 0, 0, 0.35 * Math.sin((t - 74.0) * 9) * pls(74.1, 75.1, t));      // "Belum ada." menggeleng pelan
}
const mawarPos = (t) => { const a = V3(-3.9, 0, -15.3), b = TPOS('mawar'), u = E3(78.4, 80.2, t) * 0.3 + cl((t - 78.4) / 1.8) * 0.7; return a.clone().lerp(b, cl(u)); };
function pathWalkAt(C, t) { const a = V3(-3.9, 0, -15.3), b = TPOS('mawar'), r = walkTo(C, a, b, 78.4, 80.2, t, { yaw1: Math.PI + 0.25 }); face(C, t, exA('mawar', t)); return r; }
globalThis.crewA = crewA;
const SCA = (t0, t1, extra) => ({ id: 'tk_s04', ...extra });
scn({ id: 'tk_s04', t0: 50.58, t1: 91.66, indoor: false, light: { ...LT_PAGI },
  segs: [
    CU(ucup, 50.58, 55.23, { push: true, hf: 1.0, hf1: 0.92, fov: 30, ang: 0.35, tm: 53, fy: 0.46 }),                        // Ucup semangat (Aku udah siap!)
    CU(rey, 55.23, 61.05, { push: true, hf: 1.5, hf1: 1.36, fov: 32, ang: -0.3, dy: -0.25, tm: 59, fy: 0.42 }),              // Reyhan: dagu naik, aset nasional (sudut rendah ringan)
    CU(adit, 61.05, 63.33, { hf: 1.2, fov: 30, ang: 0.35, tm: 62, fy: 0.45 }),                                    // Adit strategi
    { kind: 'ins', t0: 63.33, t1: 64.83, dof: 0.003, keys: () => { POSEAT(64.0); const p = NOTE.getWorldPosition(V3()), f = basis(adit).f, pos = p.clone().add(f.clone().multiplyScalar(0.55)).add(V3(0.05, 0.12, 0)); return [K(63.33, pos, p, 24, 'hold'), K(64.83, pos, p, 24, 'hold')]; } },       // insert catatan (garis/simbol)
    OTSH(adit, sat, 64.83, 67.83, { back: 1.1, side: 0.5, dy: 0.2, fov: 30, tm: 66 }),                            // OTS Adit menulis sambil melirik HP
    CU(adit, 67.83, 70.44, { hf: 0.8, hf1: 0.7, fov: 28, ang: 0.3, tm: 69, fy: 0.46 }),                           // mata Adit -> HP ditutup tangan
    CU(budi, 70.44, 74.14, { hf: 1.15, fov: 30, ang: 0.3, tm: 72, fy: 0.45 }),                                    // Budi deadpan, statis
    CU(sat, 74.14, 75.2, { hf: 1.1, fov: 30, ang: 0.45, tm: 74.6, fy: 0.45 }),                                   // "Belum ada." (dialog Satria)
    CU(budi, 75.2, 77.48, { push: true, hf: 1.1, hf1: 1.0, fov: 30, ang: 0.3, tm: 76, fy: 0.45 }),                           // Budi: penasihat
    CU(budi, 77.48, 78.36, { hf: 0.85, fov: 28, ang: 0.3, tm: 77.9, fy: 0.45 }),                                  // "Gratis."
    { kind: 'wide', t0: 78.36, t1: 80.13, dof: 0.0025, keys: [K(78.36, V3(-8.0, 1.5, -20.4), V3(-7.7, 0.9, -14.8), 52, 'hold'), K(80.13, V3(-8.0, 1.5, -20.4), V3(-7.7, 0.9, -14.8), 52, 'hold')] },       // Mawar masuk dari tepi kanan
    CU(mawar, 80.13, 82.61, { hf: 1.25, hf1: 1.15, fov: 30, ang: 0.3, tm: 81.5, fy: 0.44 }),                    // "Maaf telat, ya. Dandan dulu."
    CU(sat, 82.61, 86.43, { hf: 1.15, hf1: 1.05, fov: 30, ang: -0.3, tm: 84.5, fy: 0.45 }),                      // Satria mengenali Mawar
    CU(mawar, 86.43, 87.84, { hf: 1.25, fov: 30, ang: 0.3, tm: 87, fy: 0.44 }),                                  // "Itu konsep."
    { kind: 'wide', t0: 87.84, t1: 91.66, dof: 0.0025, keys: [K(87.84, V3(-8.9, 1.45, -19.4), V3(-8.9, 0.95, -14.7), 46, 'inout'), K(91.66, V3(-8.9, 1.75, -23.6), V3(-8.9, 0.95, -14.7), 56, 'inout')] },        // pull-back pelan: semua tim
  ],
  perform(t, c) { crewA(t); } });
