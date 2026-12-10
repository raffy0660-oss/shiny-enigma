// Sheet uji aset Ep2 (dipanggil terkenal_ep2_props.html), dirender dengan "tampilan produksi" (gjtk_ep2_look.js: AO + bloom + grade lavender + kabut).
// ?sheet=heli|wajan|diamond|koper|meja|hujan|aset  &w &h  &outline=1 (garis hitam)  &ao=0
export default async function (ctx) {
  const { THREE, TK, r, W, H, INFO, cam, panels, Q } = ctx; const S = Q.get('sheet');
  const { setupLook } = await import('./gjtk_ep2_look.js'); const L = await setupLook(ctx, { size: 14 }); const scene = L.scene;
  // semua panel dirender lewat composer; tgt dipakai untuk rim dari belakang subjek
  const addCam = (p, t, fov = 40, extra = {}) => { cam(p, t, fov, [0, 1, 0], { tgt: new THREE.Vector3(...t), ...extra }); const c = panels[panels.length - 1]; c.render = async (k) => { L.render(k, c.tgt); }; return c; };
  ctx.addCam = addCam; ctx.L = L;
  const HIDE = (Q.get('hide') || '').split(',').filter(Boolean); if (HIDE.includes('sky')) L.sky.visible = false; if (HIDE.includes('ground')) L.ground.visible = false;
  if (S === 'heli' || S === 'aset') {
    const H1 = TK.buildHelikopter({}); scene.add(H1.group); ctx.H = H1; window.__H = H1; INFO.heli = H1.anchors.rotorRadius;
    addCam([8.5, 3.4, 10.5], [0, 2.0, 0], 40).setup = () => { H1.setRotor(0); H1.update(1.0); };
    addCam([-7.5, 2.4, 6.5], [0, 2.0, 0.4], 38).setup = () => { H1.setRotor(0); H1.update(1.0); };
    addCam([3.4, 1.9, 6.2], [0, 1.6, 1.4], 36).setup = () => { H1.setRotor(0); H1.update(1.0); };
    addCam([10, 1.4, -3.5], [0.4, 2.0, -1.0], 40).setup = () => { H1.setRotor(8); H1.update(1.3); }; if (HIDE.includes('glass')) H1.group.traverse((o) => { if (o.name === 'cockpitGlass') o.visible = false; }); if (HIDE.includes('shadow')) H1.shadow.visible = false; ctx.cols = 2;
  }
  if (S === 'wajan' || S === 'aset') {
    const Wj = TK.buildWajanRaksasa({}); if (S === 'aset') Wj.group.position.set(14, 0, 0); scene.add(Wj.group); ctx.Wj = Wj; window.__W = Wj; const o = S === 'aset' ? 14 : 0; INFO.wajan = { r: Wj.anchors.radius };
    for (const [p, t, f] of [[[4.5, 3.2, 6.2], [0, 1.3, 0], 40], [[-3.2, 2.0, 5.0], [0, 1.5, 0.6], 40], [[0.4, 3.6, 3.2], [0, 1.6, 0], 36], [[2.6, 0.9, 4.2], [0, 0.5, 0.8], 40]]) addCam([p[0] + o, p[1], p[2]], [t[0] + o, t[1], t[2]], f).setup = () => { Wj.setSteam(Q.get('steam') === '0' ? 0 : 1); Wj.update(2.1); };
    ctx.cols = 2;
  }
  if (S === 'diamond' || S === 'aset') {
    const o = S === 'aset' ? -4 : 0; const { studioEnv } = await import('./gjtk_ep2_look.js'); const D = TK.buildDiamondPlayButton({ size: 1, envMap: studioEnv(r) }); D.group.position.set(o, 0.3, 0); scene.add(D.group); ctx.D = D;
    if (S === 'diamond') { const tb = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.4), new THREE.MeshStandardMaterial({ color: '#7a5436', roughness: 0.7 })); tb.position.y = 0.0; tb.receiveShadow = true; scene.add(tb); }
    for (const [p, t, f] of [[[1.1, 0.7, 1.6], [0, 0.3, 0], 34], [[-0.9, 0.55, 1.2], [0, 0.3, 0], 34], [[0.0, 0.35, 1.0], [0, 0.3, 0], 34], [[0.6, 0.9, 0.9], [0.0, 0.3, 0], 34]]) addCam([p[0] + o, p[1], p[2]], [t[0] + o, t[1], t[2]], f).setup = () => { D.update(1.55); };
    ctx.cols = 2;
  }
  if (S === 'koper' || S === 'aset') {
    const o = S === 'aset' ? 4 : 0; const K = TK.buildKoperUang({ open: 1 }); K.group.position.set(o, 0, 0); scene.add(K.group); ctx.K = K;
    for (const [p, t, f] of [[[0.9, 0.7, 1.3], [0, 0.15, 0], 36], [[-0.8, 0.5, 1.0], [0, 0.18, 0], 36], [[0.0, 1.2, 0.8], [0, 0.18, 0], 34], [[0.35, 0.3, 0.9], [0.0, 0.2, 0.1], 30]]) addCam([p[0] + o, p[1], p[2]], [t[0] + o, t[1], t[2]], f);
    ctx.cols = 2;
  }
  if (S === 'meja' || S === 'aset') {
    const o = S === 'aset' ? -9 : 0; const M = TK.buildMejaWarung({}); M.group.position.set(o, 0, 0); scene.add(M.group); ctx.M = M;
    for (const [p, t, f] of [[[3.0, 1.8, 3.4], [0, 0.6, 0], 38], [[-1.2, 1.5, 2.2], [0, 0.8, 0], 38], [[0.0, 2.6, 2.4], [0, 0.8, 0], 40], [[0.2, 1.0, 1.6], [0.2, 0.85, 0], 34]]) addCam([p[0] + o, p[1], p[2]], [t[0] + o, t[1], t[2]], f);
    ctx.cols = 2;
  }
  if (S === 'rs') {      // Ep3: kamar rumah sakit (tampilan produksi Ep2)
    const { buildRumahSakit } = await import('./gjtk_ep3_rs.js'); const RS = buildRumahSakit({}); scene.add(RS.group); ctx.RS = RS; window.__RS = RS; L.ground.visible = false; scene.fog = null; L.setMood({ ex: +(Q.get('ex') || 0.66), sun: 0.0, hemi: 0.0 }); RS.setState({ lamp: 1, phone: +(Q.get('ph') || 0), door: +(Q.get('door') || 0) });
    INFO.rs = RS.counts(); const V = [[[0.4, 1.55, 6.8], [-0.4, 1.0, -0.6], 44], [[3.2, 1.9, 3.8], [-0.7, 0.8, -1.0], 42], [[-1.7, 1.35, 1.2], [-0.75, 0.85, -1.2], 40], [[0.8, 1.6, 0.8], [-1.9, 1.7, -2.1], 38], [[-3.4, 1.4, 1.0], [-1.5, 1.0, 0.7], 50], [[1.2, 1.1, -0.2], [0.3, 0.85, -1.85], 30]];
    for (const [p, t, f] of V) addCam(p, t, f).setup = () => { RS.update(2.3); }; ctx.cols = 3;
  }
  if (S === 'rs2') {      // Ep3: lorong + fasad rumah sakit
    const m2 = await import('./gjtk_ep3_rs2.js'); const LO = m2.buildRSLorong({}); const FA = m2.buildRSFasad({}); FA.group.position.set(0, 0, 0); LO.group.position.set(40, 0, 0); scene.add(LO.group, FA.group); ctx.LO = LO; ctx.FA = FA; L.ground.visible = false; scene.fog = null; L.setMood({ ex: +(Q.get('ex') || 0.66), sun: 0.0, hemi: 0.0 }); FA.setState({ siren: +(Q.get('siren') || 1), doors: 0.6 }); INFO.lo = LO.counts(); INFO.fa = FA.counts();
    const o = 40; for (const [p, t, f] of [[[0, 2.0, 15.5], [0, 2.4, 0], 52], [[-9, 1.5, 11], [-4.5, 1.5, 3.5], 46], [[5, 1.6, 7], [0, 1.6, 0], 40], [[o + 0.0, 1.5, 0.6], [o + 0, 1.3, -10], 55], [[o + 0.9, 1.4, -4], [o - 0.4, 1.0, -10], 46], [[o - 0.6, 1.3, -7.5], [o + 1.0, 1.0, -9.5], 44]]) addCam(p, t, f).setup = () => { LO.update(2); FA.update(1.3); }; ctx.cols = 3;
  }
  if (S === 'hujan') {
    const Hj = TK.buildHujan({}); scene.add(Hj.group); ctx.Hj = Hj; const M = TK.buildMejaWarung({}); scene.add(M.group); L.setMood({ ex: 0.62, sun: 0.3, hemi: 0.8, fog: '#9aa6c4' }); scene.fog.near = 8; scene.fog.far = 55; L.sky.material.uniforms.top.value.set('#4c5b86'); L.sky.material.uniforms.mid.value.set('#7e8aae'); L.sky.material.uniforms.low.value.set('#9aa4bf'); L.ground.material.color.set('#7d8095');
    for (const [p, t, f] of [[[4, 2.2, 6], [0, 0.9, 0], 40], [[1.2, 1.5, 3.0], [0, 0.9, 0], 38], [[0, 1.4, 2.4], [0, 1.1, 0], 30]]) addCam(p, t, f).setup = () => { Hj.setIntensity(1); Hj.update(3.3); };
    ctx.cols = 3;
  }
}
