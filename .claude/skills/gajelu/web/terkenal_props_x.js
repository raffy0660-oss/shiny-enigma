// Implementasi sheet uji (dipanggil terkenal_props.html). ctx = { THREE, TK, r, W, H, INFO, cam, panels, Q, roomEnv, grade, stats }
export default async function (ctx) {
  const { THREE, TK, r, W, H, INFO, cam, panels, Q } = ctx; const S = ctx.Q.get('sheet');
  const scene = new THREE.Scene(); ctx.scene = scene; scene.background = new THREE.Color('#1a1a2a');
  if (S.startsWith('kamar')) {
    const night = S !== 'kamar_lampu'; const K = TK.buildKamar({ night, lampOn: !night, closed: false }); scene.add(K.group); K.setCutaway(S === 'kamar_wide'); ctx.roomEnv(scene, night ? 0.25 : 0.45);
    ctx.K = K; INFO.counts = K.counts(); INFO.props = K.props.length; const A = K.anchors;
    const L = TK.buildLaptop({ open: 1.85 }); L.group.position.copy(A.laptop); K.group.add(L.group); L.showCharger(true); L.update(3.1); K.update(1.2);
    const J = await import('./jrig.js'), M = await J.loadMotions(); const SC = await J.loadChar('satria', {}); K.group.add(SC.root);
    const PH = TK.buildPhone({}); await PH.ready(); K.group.add(PH.group); PH.update(2.4);
    if (S === 'kamar_malam') { K.setState({ lamp: 0, phone: 0 }); PH.light.position.z = 0.1; PH.light.intensity = 1.2; L.setScreen({ mode: 'off' });
      SC.root.position.set(-1.55, 0.67, -0.38); SC.root.rotation.x = -Math.PI / 2; J.resetPose(SC); J.clipPose(SC, M, 'idle', 0.3, { weight: 1 }); SC.root.updateMatrixWorld(true);
      const hp = SC.bones.Head.getWorldPosition(new THREE.Vector3()); PH.group.position.set(hp.x + 0.03, hp.y + 0.3, hp.z + 0.05); PH.group.rotation.set(Math.PI / 2, 0, Math.PI); K.blanket = K.E.blanket; if (K.E.blanket) { K.E.blanket.position.z = 0.95; }
      PH.light.position.set(0, 0, 0.12); INFO.head = hp.toArray().map((v) => +v.toFixed(2));
      cam([-0.2, 1.05, -0.75], [-1.5, 0.95, -1.55], 42); cam([-0.3, 1.2, 0.8], [-1.5, 0.7, -0.9], 50); cam([0.5, 1.5, 1.4], [-0.5, 0.8, -0.7], 62); }
    if (S === 'kamar_lampu') { K.setState({ lamp: 1, phone: 0 }); PH.group.visible = false; L.setScreen({ mode: 'editor' });
      SC.root.position.set(1.4, 0.0, -0.72); SC.root.rotation.y = Math.PI + 0.3; J.resetPose(SC); const cl = M.clips.sit; if (cl) J.clipPose(SC, M, 'sit', cl.duration * 0.5, { weight: 1 });
      cam([0.55, 1.45, -0.05], [1.3, 0.95, -1.5], 46); cam([-0.2, 1.3, 1.4], [-1.2, 0.8, -0.5], 62); cam([0.95, 1.1, 0.3], [1.2, 0.85, -1.4], 40); }
    if (S === 'kamar_detail') { K.setState({ lamp: 1, phone: 0, deskLamp: 0 }); PH.group.visible = false; SC.root.visible = false; cam([1.1, 1.1, 0.5], [1.0, 0.9, 1.4], 42); cam([-0.2, 1.0, 1.4], [-0.9, 0.2, 1.1], 40); cam([-0.2, 0.8, 0.9], [-0.63, 0.45, 0.36], 36); cam([1.0, 1.35, -0.55], [1.1, 0.95, -1.7], 40); cam([-1.2, 1.5, 0.3], [-1.3, 1.7, -1.2], 40); cam([2.0, 1.4, 1.0], [2.0, 1.0, 0.3], 46); ctx.cols = 3; }
    if (S === 'kamar_wide') { K.setState({ lamp: 1, phone: 0 }); PH.group.visible = false; SC.root.visible = false; cam([-1.2, 2.0, 5.2], [0, 1.0, 0], 52); cam([3.3, 2.1, 4.3], [-0.5, 0.9, -0.3], 52); cam([0, 5.6, 3.2], [0, 0.4, -0.3], 52); }
  }
  if (S === 'laptop') {
    scene.background = new THREE.Color('#d9c9b6'); ctx.roomEnv(scene, 0.5);
    const hemi = new THREE.HemisphereLight('#c9d3ff', '#b8906c', 0.9), sun = new THREE.DirectionalLight('#ffe0bd', 2.2); sun.position.set(-1, 2, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -0.6, right: 0.6, top: 0.6, bottom: -0.6, near: 0.1, far: 6 }); sun.shadow.bias = -0.0004; scene.add(hemi, sun);
    const table = new THREE.Mesh(new THREE.BoxGeometry(2, 0.04, 1.2), new THREE.MeshStandardMaterial({ color: '#c99a68', roughness: 0.6 })); table.position.y = -0.02; table.receiveShadow = true; scene.add(table);
    const L = TK.buildLaptop({ mode: 'editor', open: 1.85 }); scene.add(L.group); L.showCharger(true); L.update(3.1); ctx.L = L; INFO.laptop = { keys: L.keys, ports: L.ports, size: L.size };
    cam([0.34, 0.3, 0.42], [0, 0.1, 0.0], 40); cam([0, 0.2, 0.62], [0, 0.14, -0.02], 22); cam([-0.3, 0.2, -0.5], [0, 0.1, 0], 36); cam([-0.42, 0.06, 0.16], [-0.15, 0.015, -0.03], 30); cam([0.1, 0.21, 0.3], [0, 0.015, 0.0], 28); cam([0.28, 0.1, 0.03], [0.16, 0.015, 0], 26);
    ctx.cols = 3; ctx.gradeOpts = { lift: [0.03, 0.035, 0.05] };
  }
  if (S === 'phone') {
    scene.background = new THREE.Color('#2a2c3c'); ctx.roomEnv(scene, 0.5);
    scene.add(new THREE.HemisphereLight('#9fb0ff', '#6a5a70', 0.7)); const k = new THREE.DirectionalLight('#ffd9b0', 1.6); k.position.set(-1, 2, 2); scene.add(k);
    const P = TK.buildPhone({}); scene.add(P.group); P.group.rotation.set(-0.35, 0.0, 0.0); P.group.position.set(0, 0, 0); await P.ready(); ctx.P = P; INFO.clipsMissing = 'ok';
    const times = [0.3, 0.55, 1.0, 2.4, 5.55, 7.6, 9.85, 11.6]; times.forEach((t) => panels.push({ p: [0.0, 0.03, 0.27], t: [0, 0.0, 0], fov: 30, up: [0, 1, 0], setup: () => { P.update(t); } })); ctx.cols = 4;
    ctx.doGrade = false;
  }
  if (S === 'portal') {
    const P = await import('./gjtk_portal.js'), J = await import('./jrig.js'), { buildHeroHouse } = await import('./gjhouse.js'), EP = await import('./gjep4props.js');
    const K = TK.buildKamar({ night: false, lampOn: true }); K.setState({ lamp: 1, phone: 0 }); scene.add(K.group); ctx.roomEnv(scene, 0.45);
    const L = TK.buildLaptop({ open: 1.85 }); L.group.position.copy(K.anchors.laptop); K.group.add(L.group); L.showCharger(true);
    const terasG = new THREE.Group(); terasG.position.set(300, 0, 0); scene.add(terasG);
    const Hh = buildHeroHouse({ w: 9.8, d: 8, h: 2.9, wall: '#f2c766', roof: '#b64a28', trim: '#c8582a', pillar: '#f0b93a' }); terasG.add(Hh.group); Hh.setDoor(0.0); EP.dressTeras(Hh, { w: 9.8, d: 8 }); for (const o of Hh.fence) o.visible = false;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: '#9fb36a', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.01, 8); ground.receiveShadow = true; terasG.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 5), new THREE.MeshStandardMaterial({ color: '#8c867e', roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.003, 13.2); terasG.add(road);
    { const sc = document.createElement('canvas'); sc.width = 8; sc.height = 256; const g = sc.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8fb8e6'); gr.addColorStop(0.55, '#c6dcf0'); gr.addColorStop(1, '#f4e3c8'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const skyT = new THREE.CanvasTexture(sc); skyT.colorSpace = THREE.SRGBColorSpace; const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })); dome.position.y = -30; dome.scale.y = 0.6; terasG.add(dome); }
    terasG.add(new THREE.HemisphereLight('#b9c4ff', '#b8906c', 1.1)); const sun = new THREE.DirectionalLight('#ffd7a8', 2.6); sun.position.set(-7, 9, 9); sun.target.position.set(0, 0, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; terasG.add(sun, sun.target);
    const rim = new THREE.DirectionalLight('#a9b4ff', 0.6); rim.position.set(5, 5, -8); terasG.add(rim);
    const M = await J.loadMotions(); const friends = [];
    const spec = [['satria', {}, 0, 4.95, 'standing_relax'], ['ucup', { donor: 'satria', srcRotY: -Math.PI / 2, scale: 1.38 }, -1.1, 4.6, 'cheer'], ['adit', {}, 1.1, 4.6, 'idle'], ['reyhan', { rotY: -Math.PI / 2 }, -0.85, 3.95, 'idle'], ['budi', { donor: 'satria', srcRotY: -Math.PI / 2 }, 0.9, 3.95, 'fold_arms']];
    for (const [n, o, x, z, clip] of spec) { const C = await J.loadChar(n, o); C.root.position.set(x, 0.16, z); C.root.rotation.y = Math.atan2(-x * 0.25, 1); terasG.add(C.root); friends.push({ C, clip }); }
    const poseFriends = (t) => friends.forEach(({ C, clip }, i) => { J.resetPose(C); const cl = M.clips[clip]; if (cl) J.clipPose(C, M, clip, (t * 0.8 + i * 0.37) % cl.duration, { weight: 1 }); });
    // Satria duduk di kursi (kamar)
    const SC = await J.loadChar('satria', {}); SC.root.position.set(1.4, 0.0, -0.72); SC.root.rotation.y = Math.PI + 0.3; K.group.add(SC.root); { J.resetPose(SC); const cl = M.clips.sit; if (cl) J.clipPose(SC, M, 'sit', cl.duration * 0.5, { weight: 1 }); }
    const rig = P.makePortalRig(r, { W, H }); L.setTerasTexture(rig.texture, { toneMapped: true }); ctx.rig = rig;
    const roomCam = { pos: [0.62, 1.42, -0.12], tgt: [1.25, 0.98, -1.4], fov: 46 }, terasCam = { pos: [300, 1.55, 13.4], tgt: [300, 1.1, 4.5], fov: 36 }, cfg = { laptop: L, roomCam, terasCam, zPost: 0.32 };
    const P0 = P.laptopPortal(0, cfg); INFO.dbg = (() => { const st = P.laptopPortal(P0.uE, cfg), sc = L.screenWorld(); return { cam: st.roomPose.pos.toArray().map((v) => +v.toFixed(3)), tgt: st.cam.tgt.toArray().map((v) => +v.toFixed(3)), up: st.cam.up.toArray().map((v) => +v.toFixed(2)), C: sc.center.toArray().map((v) => +v.toFixed(3)), n: sc.normal.toArray().map((v) => +v.toFixed(3)), h: sc.h, fov: st.cam.fov }; })(); INFO.portal = { uE: +P0.uE.toFixed(4), zE: +P0.zE.toFixed(3), dE: +P0.dE.toFixed(3), d0: +P0.d0.toFixed(3) };
    const us = [0.04, 0.5, P0.uE, P0.uE, Math.min(1, P0.uE + 0.14)]; const mode = ['mix', 'mix', 'A', 'B', 'mix']; INFO.u = us.map((v) => +v.toFixed(3)); const tNow = 2.0; INFO.seamless = {};
    const setWorld = (w) => { K.group.visible = w === 'room'; terasG.visible = w === 'teras'; scene.background = new THREE.Color(w === 'room' ? '#1c1a24' : '#bcd6ee'); if (w === 'teras') scene.background = null; scene.fog = null; };
    const doStep = async (i) => { const u = us[i], st = P.laptopPortal(u, cfg); if (mode[i] === 'A') st.alpha = 0, st.showTeras = false; if (mode[i] === 'B') st.alpha = 1, st.showRoom = false; L.setScreen({ mode: 'teras', mix: st.screenMix }); L.setGlare(st.glare); L.update(tNow); K.update(tNow); poseFriends(tNow);
      // 1) RT layar = render teras dari kamera sambungan (kamar disembunyikan)
      setWorld('teras'); rig.renderScreen(scene, st.screenCam);
      // 2) kamar (dengan layar)
      setWorld('room'); if (st.showRoom) rig.shot(scene, st.roomPose, rig.cA); else rig.cA.getContext('2d').clearRect(0, 0, W, H);
      // 3) teras nyata
      setWorld('teras'); if (st.showTeras) rig.shot(scene, st.terasPose, rig.cB); else rig.cB.getContext('2d').clearRect(0, 0, W, H);
      if (i === 2) { ctx.A = document.createElement('canvas'); ctx.A.width = W; ctx.A.height = H; ctx.A.getContext('2d').drawImage(rig.cA, 0, 0); } if (i === 3) { INFO.seamless = rig.diff(ctx.A, rig.cB); INFO.seamless.note = 'selisih piksel (0-255) antara layar-penuh-frame (kamar) dan render teras nyata pada u = uE'; }
      INFO.portal['speed_u' + i] = +st.speed(u).toFixed(3); return rig.mix(st.alpha); };
    for (let i = 0; i < 5; i++) panels.push({ noGrade: true, render: async () => { const o = await doStep(i); panels[i].canvas = o; }, setup: null, canvasLate: true });
    ctx.cols = 5; ctx.doGrade = false;
  }
  const stage = (bg = '#cdb89c', k = 2.3, pos = [-3, 5, 4]) => { scene.background = new THREE.Color(bg); ctx.roomEnv(scene, 0.55); scene.add(new THREE.HemisphereLight('#b9c4ff', '#b8906c', 1.1)); const sun = new THREE.DirectionalLight('#ffd7a8', k); sun.position.set(...pos); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target); const rim = new THREE.DirectionalLight('#a9b4ff', 0.6); rim.position.set(4, 4, -6); scene.add(rim); const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#b9a98c', roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl); return sun; };
  if (S === 'ember') { stage('#d4c3a8'); const E = TK.buildEmberKabel({}); scene.add(E.group); ctx.E = E; const st = [[0, 0, 0], [0.0, 0.0, 0.3], [0.45, 0.6, 1.0]]; INFO.ember = { trip: E.anchors.trip.toArray().map((v) => +v.toFixed(2)), height: E.anchors.height };
    cam([1.4, 1.5, 2.4], [0, 0.2, 0.2], 40); cam([-0.9, 0.45, 1.5], [-0.3, 0.05, 0.62], 36); cam([0.0, 1.1, 1.8], [0.0, 0.2, 0.2], 44);
    panels[0].setup = () => { E.setSplash(0); E.setSpill(0); E.setTilt(0); }; panels[1].setup = () => { E.setSplash(0); E.setSpill(0); E.setTilt(0); }; panels[2].setup = () => { E.setTilt(0.9); E.setSplash(0.35); E.setSpill(0.8); }; ctx.cols = 3; }
  if (S === 'kompor') { stage('#d8c8ac'); const Kp = TK.buildKompor({}); scene.add(Kp.group); ctx.Kp = Kp; const p0 = [0.9, 1.5, 1.9], tg = [-0.1, 0.85, 0];
    cam(p0, tg, 40); cam([0.7, 1.15, 1.0], [-0.1, 0.9, 0.0], 34); cam([0.5, 1.2, 1.1], [-0.1, 0.95, 0.0], 40); cam([0.25, 1.75, 0.5], [-0.1, 0.9, 0.0], 30);
    panels[0].setup = () => { Kp.setBurn(0); Kp.setFlame(1); Kp.setBoil(0.8); Kp.update(2.0); }; panels[1].setup = () => { Kp.setBurn(0); Kp.setFlame(1); Kp.setBoil(1); Kp.update(2.4); }; panels[2].setup = () => { Kp.setBurn(1); Kp.setFlame(1.1); Kp.setSmoke(0.9); Kp.update(3.1); }; panels[3].setup = () => { Kp.setBurn(0.9); Kp.setFlame(1.3); Kp.setSmoke(1); Kp.update(3.6); }; ctx.cols = 4; }
  if (S === 'pisang') { const sun = stage('#c9d8e8', 2.4, [-4, 7, 6]); scene.children.forEach((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.material.color.set('#8fae62'); }); const B = TK.buildBananaTree({}); scene.add(B.group); B.update(1.3); ctx.B = B; sun.target.position.set(0, 1, 0);
    cam([2.0, 1.6, 6.8], [0, 1.9, 0], 38); cam([1.3, 1.3, 3.0], [0.1, 2.3, 0.4], 36); cam([0.6, 0.8, 2.3], [0.15, 3.0, 0.4], 44); ctx.cols = 3; }
  if (S === 'papan') { stage('#d8c8ac', 2.2, [-2, 4, 5]); const T = TK.buildTheoryBoard({}); scene.add(T.group); const kp = TK.buildKerupuk({ r: 0.11 }); kp.position.set(0.6, 1.0, 0.5); kp.rotation.set(Math.PI / 2 - 0.2, 0.3, 0.2); scene.add(kp); const kp2 = TK.buildKerupuk({ r: 0.1, seed: 5 }); kp2.position.set(-0.5, 0.01, 0.9); scene.add(kp2); ctx.T = T; INFO.board = { w: T.anchors.w, h: T.anchors.h };
    cam([0.2, 1.15, 3.0], [0, 1.1, 0], 36); cam([1.1, 1.05, 1.6], [0.5, 1.0, 0.4], 30); cam([-1.5, 1.4, 2.8], [0, 1.0, 0.2], 38); ctx.cols = 3; }
}
