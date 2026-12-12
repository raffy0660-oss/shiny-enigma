/* ===== DINO 2: kit bersama + Triceratops bayi (chibi, bisa ngomong), Raptor, Brachiosaurus, Pteranodon (realistis). Semua toon + outline hitam, hadap +z, kaki di y=0.
   API umum: group, root, setJaw(0..1), look(yaw,pitch), walk(phase), setOutline(t). Pteranodon: flap(phase). ===== */
function dinoKit(THREE, o = {}) {
  const S = o.scale ?? 1, OLT = o.outline ?? .018, R = (a) => a.map(d => d * Math.PI / 180), sm = THREE.MathUtils.smoothstep;
  const gm = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1; const x = c.getContext('2d'); ['#5c5c5c', '#a4a4a4', '#dedede', '#ffffff'].forEach((v, i) => { x.fillStyle = v; x.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gm, ...extra });
  const OLM = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { thk: { value: OLT }, col: { value: new THREE.Color(0) } },
    vertexShader: 'uniform float thk; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*thk*(0.6+0.4*clamp(-mv.z*.2,0.,3.)); gl_Position = projectionMatrix*mv; }', fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
  const group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(S);
  const sph = new THREE.SphereGeometry(1, 28, 20), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
  const mk = (geo, mat, parent, pos, sc, rot, outline = true) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...R(rot)); m.castShadow = m.receiveShadow = true; (parent || root).add(m);
    if (outline) { const h = new THREE.Mesh(geo, OLM); h.userData.hull = true; m.add(h); } return m; };
  const body = (pts, radii, pal, stripeK = 0, seed = 1) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = 60, rad = 22, g = new THREE.TubeGeometry(curve, seg, 1, rad, false), pos = g.attributes.position, nor = g.attributes.normal, col = new Float32Array(pos.count * 3), P = new THREE.Vector3(), V = new THREE.Vector3();
    const rAt = (t) => { const f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k); return radii[i] * (1 - s) + radii[i + 1] * s; };
    for (let i = 0; i < pos.count; i++) { const t = Math.floor(i / (rad + 1)) / seg; curve.getPointAt(t, P); V.fromBufferAttribute(pos, i).sub(P); const k = rAt(t) / Math.max(V.length() || 1, 1e-6); pos.setXYZ(i, P.x + V.x * k, P.y + V.y * k, P.z + V.z * k);
      const ny = nor.getY(i), belly = sm(-ny, .2, .6), st = stripeK ? (Math.sin(t * stripeK + seed) > .5 ? 1 : 0) * sm(ny, -.15, .45) : 0;
      const c = new THREE.Color(pal.back).lerp(new THREE.Color(pal.stripe ?? pal.back), st).lerp(new THREE.Color(pal.belly), belly); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  const tube = (g, mat, parent, pos) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; if (pos) m.position.set(...pos); (parent || root).add(m); const h = new THREE.Mesh(g, OLM); h.userData.hull = true; m.add(h); return m; };
  const eyes = (head, x, y, z, r, chibi = true, iris = 0x111111) => { for (const sx of [-1, 1]) { mk(sph, toon(chibi ? 0xffffff : 0xd9b43a), head, [sx * x, y, z], [r, r * 1.05, r * .95], null, false); mk(sph, toon(iris), head, [sx * (x + r * .55), y, z + r * .25], chibi ? [r * .55, r * .65, r * .45] : [r * .3, r * .7, r * .4], null, false);
      if (chibi) mk(sph, toon(0xffffff), head, [sx * (x + r * .6), y + r * .3, z + r * .5], [r * .18, r * .18, r * .18], null, false); } };
  return { THREE, S, R, toon, OLM, group, root, sph, cone, mk, body, tube, eyes, setOutline: t => OLM.uniforms.thk.value = t, vm: toon(0xffffff, { vertexColors: true }) };
}

/* ---- Triceratops bayi (CHIBI, bisa ngomong) ---- */
function makeTricerababy(THREE, o = {}) {
  const K = dinoKit(THREE, { outline: .02, ...o }), { toon, mk, sph, cone, root, R } = K, P = { back: 0xd18a4f, belly: 0xf1deaa, stripe: 0xa5622f }, skin = toon(P.back), cream = toon(0xf1deaa);
  K.tube(K.body([[0, .46, -1.1], [0, .55, -.5], [0, .62, .1], [0, .66, .55]], [.04, .3, .5, .4], P, 26), K.vm);
  const head = new THREE.Group(); head.position.set(0, .72, .92); root.add(head);
  mk(sph, skin, head, [0, 0, 0], [.4, .36, .44]);
  mk(sph, cream, head, [0, -.08, .4], [.17, .15, .2]);                         // paruh
  const jaw = new THREE.Group(); jaw.position.set(0, -.15, .15); head.add(jaw); mk(sph, cream, jaw, [0, -.02, .3], [.16, .07, .2]); mk(sph, toon(0xb23a48), jaw, [0, .05, .3], [.13, .03, .16], null, false);
  const frill = new THREE.Group(); frill.position.set(0, .22, -.18); frill.rotation.x = -.45; head.add(frill);
  mk(sph, toon(0xe6a06a), frill, [0, .3, -.02], [.62, .56, .09]);              // perisai
  mk(sph, toon(0xf08a9a), frill, [0, .3, .06], [.4, .36, .03], null, false);   // bagian dalam pink
  for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; mk(sph, cream, frill, [Math.cos(a) * .6, .3 + Math.sin(a) * .54, 0], [.075, .075, .06]); }
  for (const sx of [-1, 1]) { mk(cone(.07, .42), cream, head, [sx * .2, .3, .38], null, [62, 0, sx * -8]); }   // tanduk alis
  mk(cone(.07, .2), cream, head, [0, .02, .5], null, [38, 0, 0]);                                                // tanduk hidung
  K.eyes(head, .3, .08, .3, .11);
  const legs = []; for (const [x, z] of [[-.34, .45], [.34, .45], [-.34, -.3], [.34, -.3]]) { const l = new THREE.Group(); l.position.set(x, .36, z); root.add(l); mk(sph, skin, l, [0, -.14, 0], [.15, .24, .16]); mk(sph, cream, l, [0, -.34, .06], [.15, .07, .2]); legs.push(l); }
  K.head = head; K.jaw = jaw; K.legs = legs;
  K.setJaw = k => jaw.rotation.x = k * .6; K.look = (y = 0, p = 0) => { head.rotation.y = y * Math.PI / 180; head.rotation.x = p * Math.PI / 180; };
  K.walk = ph => { legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * .5); root.position.y = Math.abs(Math.sin(ph)) * .04; };
  return K;
}

/* ---- Raptor (realistis, ukuran ±manusia) ---- */
function makeRaptor(THREE, o = {}) {
  const K = dinoKit(THREE, { outline: .014, ...o }), { toon, mk, sph, cone, root, R } = K, P = { back: 0x9a4a2a, belly: 0xe2cf9a, stripe: 0x2a1a14 }, skin = toon(P.back);
  K.tube(K.body([[0, .96, -2.3], [0, .94, -1.3], [0, .98, -.4], [0, 1.05, .25], [0, 1.3, .55], [0, 1.52, .75]], [.03, .09, .22, .25, .14, .12], P, 40), K.vm);
  const head = new THREE.Group(); head.position.set(0, 1.62, .85); root.add(head);
  mk(sph, skin, head, [0, 0, 0], [.12, .12, .2]); mk(sph, skin, head, [0, -.02, .26], [.08, .07, .22]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.07, .05); head.add(jaw); mk(sph, toon(0xe2cf9a), jaw, [0, 0, .24], [.065, .03, .24]);
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) mk(cone(.014, .06, 6), toon(0xfff8e0), head, [sx * .055, -.08, .2 + i * .06], null, [180, 0, 0], false);
  mk(sph, toon(0xd9672a), head, [0, .12, -.05], [.035, .06, .22], null, false);                 // jambul oranye
  K.eyes(head, .1, .05, .1, .035, false);
  const legs = []; for (const sx of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(sx * .17, .98, -.05); root.add(hip);
    mk(sph, skin, hip, [0, -.16, .08], [.1, .27, .14], [28, 0, 0]); const knee = new THREE.Group(); knee.position.set(0, -.3, .22); hip.add(knee);
    mk(sph, skin, knee, [0, -.2, -.1], [.065, .24, .08], [-34, 0, 0]); const ank = new THREE.Group(); ank.position.set(0, -.42, -.2); knee.add(ank);
    mk(sph, skin, ank, [0, -.13, .05], [.05, .15, .05], [20, 0, 0]); const ft = new THREE.Group(); ft.position.set(0, -.28, .08); ank.add(ft);
    mk(sph, toon(0x6b3320), ft, [0, 0, .12], [.08, .04, .2]); mk(cone(.03, .22, 6), toon(0xf4efd8), ft, [0, .08, .02], null, [-100, 0, 0], false);          // cakar sabit
    for (const dx of [-.05, .05]) mk(cone(.02, .09, 6), toon(0xf4efd8), ft, [dx, 0, .33], null, [90, 0, 0], false); legs.push({ hip, knee, ank, ft }); }
  for (const sx of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(sx * .17, 1.27, .5); arm.rotation.set(...R([-55, 0, sx * -12])); root.add(arm); mk(sph, skin, arm, [0, -.14, 0], [.04, .17, .04]);
    for (const dx of [-.025, 0, .025]) mk(cone(.012, .1, 5), toon(0xf4efd8), arm, [dx, -.34, .04], null, [-15, 0, 0], false); }
  K.head = head; K.jaw = jaw; K.legs = legs;
  K.setJaw = k => jaw.rotation.x = k * .6; K.look = (y = 0, p = 0) => { head.rotation.y = y * Math.PI / 180; head.rotation.x = p * Math.PI / 180; };
  K.walk = ph => { legs.forEach((l, i) => { const p = ph + (i ? Math.PI : 0), s = Math.sin(p), lift = Math.max(0, Math.cos(p)); l.hip.rotation.x = -s * .5; l.knee.rotation.x = lift * .8; l.ank.rotation.x = -lift * .6 + s * .2; l.ft.rotation.x = lift * .35; }); root.position.y = Math.abs(Math.sin(ph)) * .05; };
  return K;
}

/* ---- Brachiosaurus (realistis, raksasa: tinggi kepala ~7.5, panjang ~9) ---- */
function makeBrachio(THREE, o = {}) {
  const K = dinoKit(THREE, { outline: .03, ...o }), { toon, mk, sph, cone, root } = K, P = { back: 0x7d8f72, belly: 0xcfc89a, stripe: 0x4d5d46 }, skin = toon(P.back);
  K.tube(K.body([[0, 1.8, -4.6], [0, 2.1, -3], [0, 2.7, -1.5], [0, 3.1, -.1], [0, 3.6, 1.2], [0, 4.9, 2.0], [0, 6.4, 2.3], [0, 7.4, 2.55]], [.05, .3, .75, 1.05, .9, .5, .3, .23], P, 38), K.vm);
  const head = new THREE.Group(); head.position.set(0, 7.5, 2.75); root.add(head);
  mk(sph, skin, head, [0, 0, 0], [.22, .2, .36]); mk(sph, skin, head, [0, .17, .08], [.14, .13, .22]); mk(sph, skin, head, [0, -.04, .34], [.15, .12, .2]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.1, 0); head.add(jaw); mk(sph, toon(0xcfc89a), jaw, [0, -.02, .28], [.12, .05, .28]);
  K.eyes(head, .17, .08, .18, .045, false, 0x111111); K.head = head; K.jaw = jaw;
  const legs = []; for (const [x, z] of [[-.85, 1.2], [.85, 1.2], [-.85, -1.4], [.85, -1.4]]) { const l = new THREE.Group(); l.position.set(x, 2.5, z); root.add(l); mk(sph, skin, l, [0, -1.15, 0], [.42, 1.3, .44]); mk(sph, toon(0x9c8f78), l, [0, -2.38, .12], [.5, .14, .62]);
    for (const dx of [-.28, 0, .28]) mk(cone(.07, .2, 6), toon(0xe8e0c8), l, [dx, -2.4, .72], null, [90, 0, 0], false); legs.push(l); }
  K.legs = legs; K.setJaw = k => jaw.rotation.x = k * .4; K.look = (y = 0, p = 0) => { head.rotation.y = y * Math.PI / 180; head.rotation.x = p * Math.PI / 180; };
  K.walk = ph => { legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * .22); root.position.y = Math.abs(Math.sin(ph)) * .05; };
  return K;
}

/* ---- Pteranodon (realistis; rentang sayap ~7). flap(phase) ---- */
function makePtera(THREE, o = {}) {
  const K = dinoKit(THREE, { outline: .02, ...o }), { toon, mk, sph, cone, root, R } = K, grey = toon(0xa89a82), mem = toon(0xc27a4e, { side: THREE.DoubleSide });
  mk(sph, grey, root, [0, 0, 0], [.32, .3, .7]);                                                        // badan
  const head = new THREE.Group(); head.position.set(0, .12, .62); root.add(head);
  mk(sph, grey, head, [0, .02, .12], [.17, .17, .3]); mk(cone(.07, 1.35, 8), grey, head, [0, -.03, .85], null, [90, 0, 0]);                 // paruh panjang
  mk(cone(.12, .95, 8), toon(0xd9552f), head, [0, .14, -.45], null, [-100, 0, 0]);                         // jambul belakang
  K.eyes(head, .13, .07, .2, .04, false, 0x111111);
  const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * .3, .12, .15); root.add(w);
    const sh = new THREE.Shape(); const P = [[0, 0], [3.3, .55], [3.0, -.05], [1.9, -.55], [.9, -.85], [.1, -.7]]; P.forEach(([x, y], i) => i ? sh.lineTo(x * sx, y) : sh.moveTo(x * sx, y)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, .02, 0);
    const m = new THREE.Mesh(g, mem); m.castShadow = true; w.add(m); const h = new THREE.Mesh(g, K.OLM); h.userData.hull = true; m.add(h);
    const bone = mk(cone(.05, 3.3, 6), grey, w, [sx * 1.65, .27, -.01], null, [0, 0, sx * -90 + (sx > 0 ? -9 : 9)]); wings.push(w); }
  const feet = [-1, 1].map(sx => mk(cone(.04, .55, 6), grey, root, [sx * .1, -.08, -.75], null, [-100, 0, 0]));
  K.head = head; K.wings = wings; K.setJaw = () => {}; K.look = (y = 0, p = 0) => { head.rotation.y = y * Math.PI / 180; head.rotation.x = p * Math.PI / 180; };
  K.flap = ph => { wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(ph) * .6 * -1); root.position.y = Math.sin(ph) * .06; }; K.flap(.4);
  return K;
}
