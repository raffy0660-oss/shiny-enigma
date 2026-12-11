// Rafi 3D — proporsi orang biasa, cel-shade doff (anime 3D). ES module.
// makeChibi({THREE, RoundedBoxGeometry, mergeVertices}) -> { group, setPose(p), paintFace(e), parts }
// Satuan meter, kaki di y=0, depan = +z. Tinggi ±1.77 m (kepala ±7 kepala), ada leher.
export function makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }) {
  const D = Math.PI / 180;
  // kepala dibangun di koordinat "dalam" (CY, RX..), lalu diskalakan HS dan dipasang di leher
  const CY = .90, RX = .262, RY = .30, RZ = .29, HS = .39;
  const HIP = .92, NECKY = 1.47, HEADC = 1.63;
  const gm = new THREE.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, THREE.RedFormat); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
  const mat = (color, o = {}) => { const { roughness, metalness, ...r } = o; return new THREE.MeshToonMaterial({ color, gradientMap: gm, ...r }); };
  const M = {
    skin: mat(0xc98a58), skinD: mat(0xb2754a), hair: mat(0x3a2630), coat: mat(0xf4f1f8, { side: THREE.DoubleSide }), coatIn: mat(0xd9d3e6),
    hood: mat(0x2a3a86), pants: mat(0x343650), shoe: mat(0xf5f3f3), sole: mat(0xe0475b), gold: mat(0xc99a2e), yellow: mat(0xf2c230), card: mat(0xf6f2ec),
    brown: mat(0x9a6a43), red: mat(0xd93a48), white: mat(0xffffff), pen: mat(0xd93a48),
    glass: new THREE.MeshStandardMaterial({ color: 0xbfeee8, roughness: .5, metalness: 0, transparent: true, opacity: .32, depthWrite: false }),
    liquid: new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7ff7e6).multiplyScalar(1.6), toneMapped: false }),
  };
  const mesh = (g, m, c = true) => { const o = new THREE.Mesh(g, m); o.castShadow = c; o.receiveShadow = true; return o; };
  const G = () => new THREE.Group();
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const root = G(), spine = G(); spine.position.y = HIP; root.add(spine);
  const abs = G(); abs.position.y = -HIP; spine.add(abs);                 // koordinat dunia (y absolut) di dalam spine

  /* ---------- kaki ---------- */
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = G(); hip.position.set(s * .088, .90, 0); root.add(hip);
    const thigh = mesh(new THREE.CapsuleGeometry(.07, .30, 6, 16), M.pants); thigh.position.y = -.21; hip.add(thigh);
    const kn = G(); kn.position.y = -.44; hip.add(kn);
    const kneeB = mesh(new THREE.SphereGeometry(.062, 14, 12), M.pants); kn.add(kneeB);
    const shin = mesh(new THREE.CylinderGeometry(.058, .047, .38, 16), M.pants); shin.position.y = -.2; kn.add(shin);
    const cuff = mesh(new THREE.CylinderGeometry(.049, .052, .03, 16), mat(0x2a2c40)); cuff.position.y = -.375; kn.add(cuff);
    const foot = G(); foot.position.y = -.43; kn.add(foot);
    const shoe = mesh(new THREE.SphereGeometry(1, 28, 20), M.shoe); shoe.scale.set(.052, .045, .125); shoe.position.set(0, -.012, .04); foot.add(shoe);
    const toe = mesh(new THREE.SphereGeometry(1, 20, 14), M.shoe); toe.scale.set(.048, .038, .06); toe.position.set(0, -.016, .11); foot.add(toe);
    const sole = mesh(new THREE.SphereGeometry(1, 28, 12), M.sole); sole.scale.set(.055, .016, .13); sole.position.set(0, -.046, .042); foot.add(sole);
    legs.push({ hip, kn, foot });
  }

  /* ---------- badan: hoodie + jas lab ---------- */
  const ZS = .72;
  const lathe = (pts, mt, phiStart = 0, phiLen = Math.PI * 2, seg = 56) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLen); g.scale(1, 1, ZS); return mesh(g, mt); };
  const hoodP = [[0, .86], [.175, .86], [.178, .95], [.163, 1.10], [.178, 1.25], [.19, 1.34], [.15, 1.42], [.075, 1.455], [0, 1.465]];
  abs.add(lathe(hoodP, M.hood));
  const coatP = [[0, .62], [.262, .62], [.268, .64], [.245, .78], [.215, .95], [.205, 1.12], [.212, 1.26], [.218, 1.34], [.185, 1.405], [.10, 1.45], [0, 1.46]];
  const GAP = 74 * D;
  abs.add(lathe(coatP, M.coat, GAP / 2, Math.PI * 2 - GAP));
  const coatR = y => { for (let i = 0; i < coatP.length - 1; i++) if (y >= coatP[i][1] && y <= coatP[i + 1][1]) { const k = (y - coatP[i][1]) / (coatP[i + 1][1] - coatP[i][1]); return coatP[i][0] + (coatP[i + 1][0] - coatP[i][0]) * k; } return .1; };
  const onCoat = (phi, y, lift = 0) => { const r = coatR(y) + lift; return [Math.sin(phi) * r, y, Math.cos(phi) * r * ZS]; };
  // kerah hoodie, tudung, leher
  { const t = mesh(new THREE.TorusGeometry(.078, .03, 14, 40), M.hood); t.rotation.x = Math.PI / 2; t.position.y = 1.455; t.scale.set(1, ZS * 1.2, 1); abs.add(t);
    const hd = mesh(new THREE.SphereGeometry(.1, 24, 16), M.hood); hd.position.set(0, 1.43, -.075); hd.scale.set(1.15, .7, .7); abs.add(hd);
    const neck = mesh(new THREE.CylinderGeometry(.044, .052, .12, 20), M.skin); neck.position.y = 1.49; abs.add(neck); }
  // lapel, saku, pulpen, patch
  for (const s of [-1, 1]) { const l = mesh(new RoundedBoxGeometry(.06, .12, .012, 3, .006), M.coat); const [x, y, z] = onCoat(s * (GAP / 2 + .1), 1.30, .004); l.position.set(x, y, z + .006); l.rotation.set(-.12, -s * .55, s * .4); abs.add(l); }
  { const pk = mesh(new RoundedBoxGeometry(.11, .1, .012, 3, .006), M.coatIn); const [x, y, z] = onCoat(-.62, .80, .004); pk.position.set(x, y, z); pk.rotation.y = -.62; abs.add(pk);
    const pk2 = mesh(new RoundedBoxGeometry(.085, .08, .012, 3, .005), M.coatIn); const [x2, y2, z2] = onCoat(.68, 1.20, .004); pk2.position.set(x2, y2, z2); pk2.rotation.y = .68; abs.add(pk2);
    for (const [c, ox] of [[0x2f5bd1, -.016], [0xd93a48, .014]]) { const p = mesh(new THREE.CapsuleGeometry(.006, .045, 4, 8), mat(c)); const [px, py, pz] = onCoat(.68, 1.245, .004); p.position.set(px + ox * Math.cos(.68), py, pz - ox * Math.sin(.68)); p.rotation.y = .68; abs.add(p); }
    const patch = mesh(new THREE.CylinderGeometry(.03, .03, .008, 24), mat(0x1c3a7a)); const [qx, qy, qz] = onCoat(-1.38, 1.28, .004); patch.position.set(qx, qy, qz); patch.rotation.order = 'YXZ'; patch.rotation.set(Math.PI / 2, -1.38, 0); abs.add(patch);
    const ring = mesh(new THREE.TorusGeometry(.017, .0035, 8, 20), mat(0x7ff0ff, { emissive: 0x2a9fb0 })); ring.position.copy(patch.position); ring.rotation.copy(patch.rotation); ring.translateZ(.006); abs.add(ring); }
  // lanyard + ID card
  const lanyard = G(); abs.add(lanyard);
  { for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(s * .052, 1.48, .045), new THREE.Vector3(s * .075, 1.40, .105), new THREE.Vector3(s * .02, 1.15, .14)]); lanyard.add(mesh(new THREE.TubeGeometry(c, 20, .0055, 6), M.yellow, false)); }
    const clip = mesh(new RoundedBoxGeometry(.04, .022, .01, 2, .004), M.yellow); clip.position.set(0, 1.138, .143); lanyard.add(clip);
    const card = mesh(new RoundedBoxGeometry(.062, .085, .008, 3, .005), M.card); card.position.set(0, 1.085, .146); lanyard.add(card);
    const ph = mesh(new THREE.BoxGeometry(.02, .024, .003), M.brown); ph.position.set(-.012, 1.094, .151); lanyard.add(ph);
    for (const [y, w, x] of [[1.100, .022, .014], [1.089, .018, .014], [1.066, .04, 0]]) { const l = mesh(new THREE.BoxGeometry(w, .004, .003), mat(0x5876b8)); l.position.set(x, y, .151); lanyard.add(l); } }

  /* ---------- tangan ---------- */
  const mkArm = (side) => {
    const sg = G(); sg.position.set(side * .222, 1.375, 0); abs.add(sg);
    const sj = mesh(new THREE.SphereGeometry(.05, 16, 12), M.coat); sj.position.y = -.012; sg.add(sj);
    const upper = mesh(new THREE.CapsuleGeometry(.05, .17, 6, 14), M.coat); upper.position.y = -.17; sg.add(upper);
    const eg = G(); eg.position.y = -.31; sg.add(eg);
    const elbow = mesh(new THREE.SphereGeometry(.05, 14, 12), M.coat); eg.add(elbow);
    const lower = mesh(new THREE.CylinderGeometry(.05, .042, .25, 16), M.coat); lower.position.y = -.13; eg.add(lower);
    const cuff = mesh(new THREE.CylinderGeometry(.04, .044, .035, 14), M.hood); cuff.position.y = -.265; eg.add(cuff);
    const hg = G(); hg.position.y = -.325; eg.add(hg);
    const hand = mesh(new THREE.SphereGeometry(.048, 18, 14), M.skin); hand.scale.set(.9, 1.1, .8); hg.add(hand);
    const thumb = mesh(new THREE.SphereGeometry(.019, 10, 8), M.skin); thumb.position.set(-side * .04, .01, .03); hg.add(thumb);
    return { sg, eg, hg };
  };
  const armL = mkArm(1), armR = mkArm(-1);
  const tube = G(); tube.scale.setScalar(.8); armR.hg.add(tube);
  { const gl = mesh(new THREE.CylinderGeometry(.018, .018, .17, 20, 1, true), M.glass, false); gl.position.y = .06; tube.add(gl);
    const bt = mesh(new THREE.SphereGeometry(.018, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.glass, false); bt.position.y = -.025; tube.add(bt);
    const lq = mesh(new THREE.CylinderGeometry(.0145, .0145, .1, 18), M.liquid, false); lq.position.y = .02; tube.add(lq);
    const lb = mesh(new THREE.SphereGeometry(.0145, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.liquid, false); lb.position.y = -.03; tube.add(lb);
    const rim = mesh(new THREE.TorusGeometry(.019, .004, 8, 20), M.white, false); rim.rotation.x = Math.PI / 2; rim.position.y = .146; tube.add(rim);
    var tubeLight = new THREE.PointLight(0x6ff0e0, .015, .8, 2); tubeLight.position.y = .05; tube.add(tubeLight); }

  /* ---------- kepala (dibangun di koordinat dalam, lalu diskalakan HS) ---------- */
  const neckG = G(); neckG.position.y = NECKY; abs.add(neckG);
  const headS = G(); headS.scale.setScalar(HS); headS.position.y = HEADC - NECKY; neckG.add(headS);
  const headG = G(); headG.position.y = -CY; headS.add(headG);
  // bentuk: tempurung bulat + rahang meruncing ke dagu TUMPUL
  const deform = (x, y, z) => {
    if (y >= 0) return [x, y, z];
    const r0 = Math.sqrt(Math.max(0, 1 - y * y)); if (r0 < 1e-5) return [0, y * 1.1, 0];
    const rt = r0 + (Math.pow(1 + y, .8) - r0) * .5, k = rt / r0;
    return [x * k, y * 1.1, z * k];
  };
  const smooth = (g) => { if (mergeVertices) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-5); } g.computeVertexNormals(); return g; };
  const headGeo = (() => { const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const [x, y, z] = deform(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, x * RX, CY + y * RY, z * RZ); } return smooth(g); })();
  const head = mesh(headGeo, M.skin); headG.add(head);
  const probe = new THREE.Mesh(headGeo), rc = new THREE.Raycaster();
  const surfZ = (x, y) => { rc.set(new THREE.Vector3(x, y, 2), new THREE.Vector3(0, 0, -1)); const h = rc.intersectObject(probe, false)[0]; return h ? h.point.z : 0; };
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.05, 14, 12), M.skin); e.position.set(s * (RX - .004), CY - .03, -.01); e.scale.set(.45, 1, .75); headG.add(e);
    const ei = mesh(new THREE.SphereGeometry(.03, 10, 8), M.skinD); ei.position.set(s * (RX + .008), CY - .03, -.003); ei.scale.set(.3, .8, .6); headG.add(ei); }
  const nose = mesh(new THREE.SphereGeometry(.021, 12, 10), M.skinD); nose.position.set(0, CY - .08, surfZ(0, CY - .08) + .008); nose.scale.set(1.15, .85, 1); headG.add(nose);
  // tekstur rambut
  const hairTex = (() => { const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#3b2733'; x.fillRect(0, 0, W, H);
    const tones = ['#2a1a24', '#47303d', '#33212c', '#563a49', '#241620'];
    for (let i = 0; i < 150; i++) { const u = rnd() * W, w = 14 + rnd() * 46, y0 = rnd() * H * .35, len = H * (.35 + rnd() * .5), bend = (rnd() - .5) * 40; x.fillStyle = tones[(rnd() * tones.length) | 0]; x.globalAlpha = .55;
      for (const du of [0, W, -W]) { x.beginPath(); x.moveTo(u + du, y0); x.quadraticCurveTo(u + du + w * .8 + bend * .3, y0 + len * .5, u + du + bend, y0 + len); x.quadraticCurveTo(u + du - w * .8 + bend * .3, y0 + len * .5, u + du, y0); x.fill(); } }
    for (let i = 0; i < 2600; i++) { const u = rnd() * W, y0 = rnd() * H * .8, len = 60 + rnd() * 260, bend = (rnd() - .5) * 26; x.strokeStyle = tones[(rnd() * tones.length) | 0]; x.globalAlpha = .45 + rnd() * .3; x.lineWidth = 1.5 + rnd() * 3.2;
      for (const du of [0, W, -W]) { x.beginPath(); x.moveTo(u + du, y0); x.quadraticCurveTo(u + du + bend, y0 + len * .5, u + du + bend * .4, y0 + len); x.stroke(); } }
    x.globalAlpha = 1; const gr = x.createLinearGradient(0, H * .16, 0, H * .34); gr.addColorStop(0, 'rgba(160,110,140,0)'); gr.addColorStop(.5, 'rgba(160,110,140,.42)'); gr.addColorStop(1, 'rgba(160,110,140,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
  M.hairT = mat(0xffffff, { map: hairTex });
  const hairGeo = (() => {
    const g = new THREE.SphereGeometry(1, 220, 150); const pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) {
      let cx = 0, cyy = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += pos.getX(idx[i + k]); cyy += pos.getY(idx[i + k]); cz += pos.getZ(idx[i + k]); } cx /= 3; cyy /= 3; cz /= 3;
      let ok; if (cyy < -.5) ok = cz < -.2 && cyy > -.66; else if (cz < -.12) ok = true; else { const hl = .44 - .80 * sm(.52, .99, Math.abs(cx)); ok = cyy > hl; }
      if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    g.setIndex(keep);
    for (let i = 0; i < pos.count; i++) { let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const ph = Math.atan2(x, z), th = Math.acos(Math.max(-1, Math.min(1, y)));
      const ridge = .6 * Math.sin(ph * 26 + 2.2 * Math.sin(th * 4)) + .4 * Math.sin(ph * 11 - th * 5), amp = .022 * sm(.08, .5, th / Math.PI);
      const k = 1 + ridge * amp; [x, y, z] = deform(x * k, y * k, z * k); pos.setXYZ(i, x * RX * 1.06, CY + .006 + y * RY * 1.055, z * RZ * 1.065 - .012); }
    g.computeVertexNormals(); return g; })();
  headG.add(mesh(hairGeo, M.hairT, false));
  for (const [x, w, h, a] of [[-.175, .042, .12, .32], [-.115, .048, .14, .14], [-.058, .045, .125, .03], [0, .05, .14, -.02], [.058, .048, .13, -.1], [.117, .046, .125, -.18], [.168, .042, .105, -.3]]) {
    const nx = x / RX, ny = .44 - .80 * sm(.52, .99, Math.abs(nx)) - .02;
    const c = mesh(new THREE.ConeGeometry(w, h, 10), M.hair, false); const y = CY + ny * RY * 1.04, z = surfZ(x, y) + .016;
    c.position.set(x, y - h * .28, z); c.rotation.set(Math.PI - .3, 0, a); c.scale.z = .5; headG.add(c); }
  { const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(0, CY + RY * .98, .03), new THREE.Vector3(.01, CY + RY + .06, .035), new THREE.Vector3(.06, CY + RY + .105, .035), new THREE.Vector3(.115, CY + RY + .07, .035)]);
    headG.add(mesh(new THREE.TubeGeometry(cv, 24, .016, 8), M.hair, false)); const tip = mesh(new THREE.SphereGeometry(.016, 8, 6), M.hair, false); tip.position.copy(cv.getPoint(1)); headG.add(tip); }
  // kacamata
  const glasses = G(); headG.add(glasses);
  { const gx = .105, gr = .074;
    for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(gr, .0062, 12, 48), M.gold, false); r.position.set(s * gx, CY - .018, surfZ(gx, CY - .018) + .03); glasses.add(r);
      const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(s * (gx + gr), CY - .005, surfZ(gx + gr, CY - .005) + .025), new THREE.Vector3(s * (RX + .004), CY - .005, .08), new THREE.Vector3(s * (RX + .01), CY - .01, 0)]);
      glasses.add(mesh(new THREE.TubeGeometry(arm, 12, .006, 6), M.gold, false)); }
    const zb = surfZ(0, CY), br = new THREE.CatmullRomCurve3([new THREE.Vector3(-.028, CY, zb + .035), new THREE.Vector3(0, CY + .018, zb + .043), new THREE.Vector3(.028, CY, zb + .035)]); glasses.add(mesh(new THREE.TubeGeometry(br, 10, .006, 6), M.gold, false)); }
  // pulpen merah di telinga (sisi -x)
  const pen = G(); headG.add(pen);
  { const b = mesh(new THREE.CapsuleGeometry(.012, .13, 4, 8), M.pen, false); pen.add(b); const t = mesh(new THREE.CylinderGeometry(.005, .012, .025, 8), M.white, false); t.position.y = -.09; pen.add(t); const cp = mesh(new THREE.BoxGeometry(.007, .06, .007), M.red, false); cp.position.set(.012, .035, 0); pen.add(cp);
    pen.position.set(-(RX + .004), CY + .03, .005); pen.rotation.set(0, 0, .5); }

  /* ---------- wajah (kanvas dilukis, menempel di permukaan kepala) ---------- */
  const FW = .52, FH = .5, FY1 = CY + .2, CV = 1024, cvs = document.createElement('canvas'); cvs.width = CV; cvs.height = Math.round(CV * FH / FW);
  const cx = cvs.getContext('2d'), tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const faceGeo = (() => { const g = new THREE.SphereGeometry(1, 80, 60); const pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < pos.count; i++) { const [x, y, z] = deform(pos.getX(i), pos.getY(i), pos.getZ(i)); pos.setXYZ(i, x * RX * 1.004, CY + y * RY * 1.004, z * RZ * 1.004); }
    for (let i = 0; i < idx.length; i += 3) { let ok = true; for (let k = 0; k < 3; k++) { const x = pos.getX(idx[i + k]), y = pos.getY(idx[i + k]), z = pos.getZ(idx[i + k]); if (z < .1 || Math.abs(x) > FW / 2 || y > FY1 || y < FY1 - FH) { ok = false; break; } } if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    g.setIndex(keep);
    const uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / FW + .5; uv[i * 2 + 1] = 1 - (FY1 - pos.getY(i)) / FH; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; })();
  const faceMat = new THREE.MeshToonMaterial({ map: tex, gradientMap: gm, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  const face = mesh(faceGeo, faceMat, false); face.renderOrder = 2; headG.add(face);
  const EXP = { mouth: 0, shape: 'smile', blink: 0, brow: 0, browTilt: 0, gx: 0, gy: 0, blush: .5, sweat: 0, widen: 0 };
  function paintFace(e = {}) {
    const E = { ...EXP, ...e }; const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvs.width, cvs.height);
    c.setTransform(cvs.width / FW, 0, 0, -cvs.height / FH, cvs.width / 2, cvs.height * (FY1 / FH)); c.lineCap = 'round'; c.lineJoin = 'round';
    const ell = (x, y, rx, ry, fill) => { c.beginPath(); c.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
    const EX = .105, ER = .8;     // posisi & skala mata
    c.save(); for (const s of [-1, 1]) { const g = c.createRadialGradient(s * .15, CY - .095, .004, s * .15, CY - .095, .055); g.addColorStop(0, `rgba(226,98,96,${.5 * E.blush})`); g.addColorStop(1, 'rgba(226,98,96,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(s * .15, CY - .095, .055, .038, 0, 0, 7); c.fill(); } c.restore();
    for (const s of [-1, 1]) {
      const ex = s * EX, ey = CY - .018, k = 1 - E.blink * .93, wd = (1 + E.widen * .12) * ER, rx = .072 * wd, ry = .08 * wd;
      c.save(); c.translate(ex, ey); c.scale(1, k);
      ell(0, 0, rx, ry, '#fbf8f4');
      c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.clip();
      const ix = E.gx * .02, iy = E.gy * .02;
      ell(ix, iy, .05 * ER, .058 * ER, '#5a3820'); ell(ix, iy - .012 * ER, .045 * ER, .03 * ER, '#8a5a32'); ell(ix, iy, .027 * ER, .032 * ER, '#120a0c');
      ell(ix - .018 * ER, iy + .02 * ER, .014 * ER, .016 * ER, '#fff'); ell(ix + .016 * ER, iy - .018 * ER, .0065, .0075, '#fff');
      c.restore();
      c.strokeStyle = '#1a0f12'; c.lineWidth = .0105; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * 1.02, Math.PI * 1.98, false); c.stroke();
      c.lineWidth = .006; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, .1, Math.PI - .1, false); c.stroke();
      c.restore();
    }
    c.strokeStyle = '#2a1a1e'; c.lineWidth = .012;
    for (const s of [-1, 1]) { const bx = s * EX, by = CY + .098 + E.brow * .02, tl = E.browTilt * .02 * s; c.beginPath(); c.moveTo(bx - .04, by - tl); c.quadraticCurveTo(bx, by + .014 + E.brow * .004, bx + .04, by + tl); c.stroke(); }
    const my = CY - .155, m = E.mouth; c.strokeStyle = '#4a1620'; c.lineWidth = .0072; c.fillStyle = '#5a1b26';
    if (m < .05) { c.beginPath();
      if (E.shape === 'smirk') { c.moveTo(-.03, my); c.quadraticCurveTo(0, my - .018, .036, my + .014); }
      else if (E.shape === 'flat') { c.moveTo(-.024, my); c.lineTo(.024, my); }
      else if (E.shape === 'frown') { c.moveTo(-.028, my - .008); c.quadraticCurveTo(0, my + .014, .028, my - .008); }
      else { c.moveTo(-.032, my + .004); c.quadraticCurveTo(0, my - .022, .032, my + .004); }
      c.stroke();
    } else { const w = E.shape === 'o' ? .018 + .01 * m : .032 + .012 * m, hgt = (E.shape === 'o' ? .018 : .01) + .036 * m;
      c.beginPath(); if (E.shape === 'o') c.ellipse(0, my - hgt * .3, w, hgt, 0, 0, 7); else { c.moveTo(-w, my + .004); c.quadraticCurveTo(0, my, w, my + .004); c.quadraticCurveTo(w * .8, my - hgt, 0, my - hgt * 1.05); c.quadraticCurveTo(-w * .8, my - hgt, -w, my + .004); }
      c.fill(); c.save(); c.clip(); ell(0, my - hgt * 1.05, w * .62, hgt * .5, '#e2606f'); c.restore(); c.stroke(); }
    if (E.sweat) { c.fillStyle = 'rgba(150,225,245,.9)'; const sx = .19, sy = CY + .1 - (E.sweat - 1) * .03; c.beginPath(); c.moveTo(sx, sy + .034); c.quadraticCurveTo(sx - .02, sy, sx, sy - .03); c.quadraticCurveTo(sx + .02, sy, sx, sy + .034); c.fill(); }
    tex.needsUpdate = true;
  }
  paintFace();

  /* ---------- pose ---------- */
  const P0 = { fwd: 0, lean: 0, twist: 0, tilt: 0, nod: 0, turn: 0, bob: 0, squash: 1, aL: [0, 0, 6], eL: 8, aR: [0, 0, -6], eR: 8, lL: [0, 0], lR: [0, 0], tubeOn: 1, penOn: 1, tubeTilt: 0 };
  function setPose(p = {}) {
    const q = { ...P0, ...p };
    root.position.y = q.bob; root.scale.set(1 + (1 - q.squash) * .4, q.squash, 1 + (1 - q.squash) * .4);
    spine.rotation.set(q.fwd * D, q.twist * D, -q.lean * D);
    neckG.rotation.set(q.nod * D, q.turn * D, -q.tilt * D);
    armL.sg.rotation.set(q.aL[0] * D, q.aL[1] * D, q.aL[2] * D); armL.eg.rotation.x = -q.eL * D;
    armR.sg.rotation.set(q.aR[0] * D, q.aR[1] * D, q.aR[2] * D); armR.eg.rotation.x = -q.eR * D;
    [legs[0], legs[1]].forEach((l, i) => { const v = i ? q.lR : q.lL; l.hip.rotation.x = v[0] * D; l.kn.rotation.x = v[1] * D; l.foot.rotation.x = -(v[0] - v[1]) * D * .6; });
    tube.visible = !!q.tubeOn; tube.rotation.set((q.eR - q.aR[0] - q.fwd + q.tubeTilt) * D, 0, 0); pen.visible = !!q.penOn;
  }
  setPose();
  // garis tepi tipis (inverted hull)
  const OL = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { thk: { value: .0035 }, col: { value: new THREE.Color(0x1d1218) } },
    vertexShader: 'uniform float thk; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*thk*(0.6+0.4*clamp(-mv.z*.35,0.,3.)); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
  const hulls = []; root.traverse(o => { if (o.isMesh && o.material !== M.glass && o.material !== M.liquid && o !== face && o.geometry.type !== 'TubeGeometry') hulls.push(o); });
  hulls.forEach(o => { const h = new THREE.Mesh(o.geometry, OL); h.castShadow = false; h.receiveShadow = false; h.renderOrder = -1; o.add(h); });
  return { group: root, spine, neckG, headS, setPose, paintFace, parts: { armL, armR, legs, tube, pen, glasses, face, lanyard, tubeLight }, dims: { HEADC, NECKY, HS } };
}
