/* ===== DINO: T. rex chibi prosedural (toon + outline hull hitam). Dipakai: const rex = makeTRex(THREE, {scale}); scene.add(rex.group);
   Menghadap +z, kaki di y=0. API: rex.setJaw(0..1), rex.walk(phase), rex.tail(rad), rex.look(yawDeg, pitchDeg), rex.setOutline(thk) ===== */
function makeTRex(THREE, o = {}) {
  const S = o.scale ?? 1, OLT = o.outline ?? .02;
  const gm = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1; const x = c.getContext('2d'); ['#6a6a6a', '#b0b0b0', '#e6e6e6', '#ffffff'].forEach((v, i) => { x.fillStyle = v; x.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gm, ...extra });
  const C = { back: new THREE.Color(0x6f9a3c), belly: new THREE.Color(0xeadba2), stripe: new THREE.Color(0x3f5f25), jaw: 0xe9dba6, claw: 0xf2ecd8, tooth: 0xfffbe8, mouth: 0xb23a48 };
  const OLM = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { thk: { value: OLT }, col: { value: new THREE.Color(0x000000) } },
    vertexShader: 'uniform float thk; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*thk*(0.6+0.4*clamp(-mv.z*.35,0.,3.)); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
  const group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(S);
  const mk = (geo, mat, parent, pos, sc, rot, outline = true) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...rot.map(d => d * Math.PI / 180)); m.castShadow = m.receiveShadow = true; (parent || root).add(m);
    if (outline) { const h = new THREE.Mesh(geo, OLM); h.userData.hull = true; m.add(h); } return m; };
  const sph = new THREE.SphereGeometry(1, 28, 20);
  /* tabung dengan radius berubah + warna vertex (punggung hijau bergaris, perut krem) */
  const body = (pts, radii, stripes) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = 40, rad = 20;
    const g = new THREE.TubeGeometry(curve, seg, 1, rad, false), pos = g.attributes.position, nor = g.attributes.normal, col = new Float32Array(pos.count * 3), P = new THREE.Vector3(), V = new THREE.Vector3();
    const rAt = (t) => { const f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k); return radii[i] * (1 - s) + radii[i + 1] * s; };
    for (let i = 0; i < pos.count; i++) { const ring = Math.floor(i / (rad + 1)), t = ring / seg; curve.getPointAt(t, P); V.fromBufferAttribute(pos, i).sub(P); const r = rAt(t), k = r / Math.max(V.length() || 1, 1e-6);
      pos.setXYZ(i, P.x + V.x * k * 1, P.y + V.y * k * 1, P.z + V.z * k * 1);
      const ny = nor.getY(i), belly = THREE.MathUtils.smoothstep(-ny, .15, .55), st = stripes ? (Math.sin(t * 38) > .55 && ny > -.1 ? 1 : 0) * THREE.MathUtils.smoothstep(ny, -.1, .35) : 0;
      const c = C.back.clone().lerp(C.stripe, st).lerp(C.belly, belly); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  };
  const vm = toon(0xffffff, { vertexColors: true });
  /* torso + leher: pinggul(0,1.1,-.3) -> dada -> pangkal kepala */
  mk(body([[0, 1.12, -.55], [0, 1.2, -.1], [0, 1.35, .35], [0, 1.72, .72], [0, 2.02, .95]], [.48, .62, .56, .34, .30], false), vm);
  /* ekor: pivot di pinggul, ruas bergaris */
  const tail = new THREE.Group(); tail.position.set(0, 1.12, -.55); root.add(tail);
  const tg = body([[0, 0, 0], [0, -.04, -.6], [0, .02, -1.25], [0, .16, -1.9], [0, .3, -2.5]], [.46, .4, .28, .15, .03], true);
  const tm = new THREE.Mesh(tg, vm); tm.castShadow = true; tail.add(tm); const th = new THREE.Mesh(tg, OLM); th.userData.hull = true; tm.add(th);
  /* kepala besar (chibi) */
  const head = new THREE.Group(); head.position.set(0, 2.05, 1.0); root.add(head);
  const skullM = toon(C.back);
  mk(sph, skullM, head, [0, .06, .18], [.52, .5, .72]);                  // tengkorak
  mk(sph, skullM, head, [0, -.02, .78], [.4, .34, .5]);                  // moncong atas
  mk(sph, toon(C.back), head, [0, .26, .34], [.58, .16, .3], [-8, 0, 0]);  // alis tebal
  mk(sph, toon(C.back), head, [-.2, .2, .6], [.09, .08, .1]); mk(sph, toon(C.back), head, [.2, .2, .6], [.09, .08, .1]); // benjolan hidung
  const jaw = new THREE.Group(); jaw.position.set(0, -.22, .2); head.add(jaw);
  mk(sph, toon(C.jaw), jaw, [0, -.05, .5], [.34, .13, .58]);              // rahang bawah
  mk(sph, toon(C.mouth), jaw, [0, .06, .52], [.28, .05, .48], null, false); // lidah/mulut dalam
  const tooth = new THREE.ConeGeometry(.05, .15, 8); for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) {
    mk(tooth, toon(C.tooth), head, [sx * (.3 - i * .015), -.16, .52 + i * .1], [1, 1, 1], [180, 0, 0], false);           // gigi atas
    if (i < 5) mk(tooth, toon(C.tooth), jaw, [sx * (.27 - i * .015), .1, .4 + i * .09], [.8, .8, .8], null, false); }    // gigi bawah
  for (const sx of [-1, 1]) { // mata (chibi: besar, di samping atas)
    mk(sph, toon(0xffffff), head, [sx * .43, .22, .46], [.16, .17, .15], null, false);
    mk(sph, toon(0x111111), head, [sx * .52, .22, .49], [.085, .1, .075], null, false);
    mk(sph, toon(0xffffff), head, [sx * .535, .26, .52], [.03, .03, .03], null, false); }
  /* kaki: paha besar, betis, telapak + 3 cakar */
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sx * .5, 1.05, -.3); root.add(hip);
    mk(sph, vm.clone().color.set(0xffffff) && toon(C.back), hip, [0, -.28, .02], [.3, .48, .34]);     // paha
    const knee = new THREE.Group(); knee.position.set(0, -.62, .1); hip.add(knee);
    mk(sph, toon(C.back), knee, [0, -.2, -.04], [.18, .3, .2], [-12, 0, 0]);                           // betis
    const ankle = new THREE.Group(); ankle.position.set(0, -.46, -.1); knee.add(ankle);
    mk(sph, toon(C.belly), ankle, [0, -.04, .16], [.2, .1, .32]);                                       // telapak
    const claw = new THREE.ConeGeometry(.045, .14, 8); for (const dx of [-.11, 0, .11]) mk(claw, toon(C.claw), ankle, [dx, -.05, .46], null, [90, 0, 0], false);
    legs.push({ hip, knee, ankle, sx }); }
  /* lengan mungil */
  for (const sx of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(sx * .42, 1.5, .62); arm.rotation.set(-.5, 0, sx * -.3); root.add(arm);
    mk(sph, toon(C.back), arm, [0, -.1, .08], [.07, .18, .07], [-30, 0, 0]);
    for (const dx of [-.03, .03]) mk(new THREE.ConeGeometry(.025, .1, 6), toon(C.claw), arm, [dx, -.26, .17], null, [-30, 0, 0], false); }
  /* API */
  const api = { group, root, head, jaw, tail, legs, S,
    setJaw(k) { jaw.rotation.x = k * .6; },
    look(yaw = 0, pitch = 0) { head.rotation.y = yaw * Math.PI / 180; head.rotation.x = pitch * Math.PI / 180; },
    tailSway(rad) { tail.rotation.y = rad; },
    walk(ph) { const A = .55; legs.forEach((l, i) => { const p = ph + (i ? Math.PI : 0), s = Math.sin(p), lift = Math.max(0, Math.cos(p));
        l.hip.rotation.x = -s * A; l.knee.rotation.x = lift * .7 + .1; l.ankle.rotation.x = -lift * .35 + s * .2; });
      root.position.y = Math.abs(Math.sin(ph)) * .06 * S; tail.rotation.y = Math.sin(ph) * .22; head.rotation.z = Math.sin(ph) * .04; },
    setOutline(t) { OLM.uniforms.thk.value = t; } };
  api.setJaw(0); api.walk(0.6);
  return api;
}

/* ===== T. rex REALISTIS (bukan chibi): kepala proporsional besar tapi panjang, postur horizontal, kaki digitigrade, lengan kecil.
   Skala: panjang badan ~7 unit, tinggi pinggul ~2.4. Pakai: makeTRexReal(THREE,{scale}). API sama (setJaw, look, tailSway, walk, setOutline) ===== */
function makeTRexReal(THREE, o = {}) {
  const S = o.scale ?? 1, OLT = o.outline ?? .018;
  const gm = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1; const x = c.getContext('2d'); ['#585858', '#a0a0a0', '#dcdcdc', '#ffffff'].forEach((v, i) => { x.fillStyle = v; x.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gm, ...extra });
  const C = { back: new THREE.Color(0x6b5a38), mid: new THREE.Color(0x8a7648), stripe: new THREE.Color(0x2e2616), belly: new THREE.Color(0xcdbd8c), jaw: 0xd9c89a, claw: 0xe8e0c8, tooth: 0xf4efd8, mouth: 0x8e2f3a };
  const OLM = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { thk: { value: OLT }, col: { value: new THREE.Color(0x000000) } },
    vertexShader: 'uniform float thk; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*thk*(0.6+0.4*clamp(-mv.z*.2,0.,3.)); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
  const group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(S);
  const R = (a) => a.map(d => d * Math.PI / 180);
  const mk = (geo, mat, parent, pos, sc, rot, outline = true) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...R(rot)); m.castShadow = m.receiveShadow = true; (parent || root).add(m);
    if (outline) { const h = new THREE.Mesh(geo, OLM); h.userData.hull = true; m.add(h); } return m; };
  const sph = new THREE.SphereGeometry(1, 32, 22);
  const body = (pts, radii, stripes, seed = 1) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = 60, rad = 24;
    const g = new THREE.TubeGeometry(curve, seg, 1, rad, false), pos = g.attributes.position, nor = g.attributes.normal, col = new Float32Array(pos.count * 3), P = new THREE.Vector3(), V = new THREE.Vector3();
    const rAt = (t) => { const f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k); return radii[i] * (1 - s) + radii[i + 1] * s; };
    const sm = THREE.MathUtils.smoothstep;
    for (let i = 0; i < pos.count; i++) { const ring = Math.floor(i / (rad + 1)), t = ring / seg; curve.getPointAt(t, P); V.fromBufferAttribute(pos, i).sub(P); const r = rAt(t), k = r / Math.max(V.length() || 1, 1e-6);
      pos.setXYZ(i, P.x + V.x * k, P.y + V.y * k, P.z + V.z * k);
      const ny = nor.getY(i), nx = nor.getX(i), belly = sm(-ny, .2, .6), mott = .5 + .5 * Math.sin(t * 61 + nx * 7 + seed) * Math.sin(t * 23 + ny * 5);
      const st = stripes ? (Math.sin(t * 34) > .45 ? 1 : 0) * sm(ny, -.15, .45) : (Math.sin(t * 40 + 1) > .62 ? .55 : 0) * sm(ny, -.1, .5);
      const c = C.back.clone().lerp(C.mid, mott * .6 * sm(ny, -.3, .6)).lerp(C.stripe, st).lerp(C.belly, belly); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  };
  const vm = toon(0xffffff, { vertexColors: true }), skin = toon(C.back);
  /* badan + leher (miring ke atas), ekor panjang */
  mk(body([[0, 2.35, -.7], [0, 2.45, .0], [0, 2.55, .8], [0, 3.0, 1.55], [0, 3.4, 2.0]], [.78, .88, .72, .42, .36], false), vm);
  const tail = new THREE.Group(); tail.position.set(0, 2.35, -.7); root.add(tail);
  const tg = body([[0, 0, 0], [0, -.08, -1.0], [0, -.05, -2.1], [0, .1, -3.2], [0, .25, -4.3]], [.74, .6, .4, .2, .03], true, 3);
  const tm = new THREE.Mesh(tg, vm); tm.castShadow = true; tail.add(tm); const th = new THREE.Mesh(tg, OLM); th.userData.hull = true; tm.add(th);
  /* kepala: tengkorak dalam + moncong panjang + rahang bawah */
  const head = new THREE.Group(); head.position.set(0, 3.5, 2.05); root.add(head);
  mk(sph, skin, head, [0, .05, .1], [.5, .5, .78]);                         // tengkorak
  mk(sph, skin, head, [0, -.02, .78], [.36, .36, .78]);                    // moncong
  mk(sph, skin, head, [0, -.03, 1.4], [.3, .3, .3]);                       // ujung hidung
  mk(sph, skin, head, [0, .4, .38], [.46, .16, .32], [-10, 0, 0]);         // alis/atap tengkorak
  for (const sx of [-1, 1]) { mk(sph, skin, head, [sx * .3, .36, .52], [.14, .1, .2]); mk(sph, skin, head, [sx * .15, .26, 1.2], [.07, .06, .14]); }  // tonjolan di atas mata & hidung
  const jaw = new THREE.Group(); jaw.position.set(0, -.28, .0); head.add(jaw);
  mk(sph, toon(C.jaw), jaw, [0, -.04, .72], [.3, .15, .86]);              // rahang bawah panjang
  mk(sph, toon(C.mouth), jaw, [0, .07, .72], [.25, .05, .78], null, false);
  const tooth = new THREE.ConeGeometry(.045, .22, 8);
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) {
    mk(tooth, toon(C.tooth), head, [sx * (.28 - i * .008), -.27, .35 + i * .12], null, [180, 0, 0], false);
    if (i < 8) mk(tooth, toon(C.tooth), jaw, [sx * (.25 - i * .008), .12, .22 + i * .11], [.8, .8, .8], null, false); }
  for (const sx of [-1, 1]) { // mata kecil, kuning, pupil vertikal
    mk(sph, toon(0xd9b43a), head, [sx * .43, .26, .5], [.075, .075, .075], null, false);
    mk(sph, toon(0x111111), head, [sx * .49, .26, .52], [.025, .055, .03], null, false); }
  /* kaki digitigrade: paha besar -> betis ramping -> metatarsus -> 3 jari bercakar */
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sx * .68, 2.25, -.2); root.add(hip);
    mk(sph, skin, hip, [0, -.42, .22], [.4, .78, .46], [32, 0, 0]);                  // paha otot
    const knee = new THREE.Group(); knee.position.set(0, -.78, .55); hip.add(knee);
    mk(sph, skin, knee, [0, -.42, -.2], [.2, .62, .2], [-28, 0, 0]);                  // betis
    const ankle = new THREE.Group(); ankle.position.set(0, -.88, -.46); knee.add(ankle);
    mk(sph, skin, ankle, [0, -.28, .13], [.15, .36, .15], [18, 0, 0]);                // metatarsus
    const foot = new THREE.Group(); foot.position.set(0, -.62, .2); ankle.add(foot);
    mk(sph, toon(C.back), foot, [0, .03, .22], [.26, .1, .42]);                        // telapak
    const claw = new THREE.ConeGeometry(.06, .22, 8); for (const dx of [-.2, 0, .2]) mk(claw, toon(C.claw), foot, [dx, 0, .62 - Math.abs(dx) * .5], null, [90, 0, 0], false);
    legs.push({ hip, knee, ankle, foot, sx }); }
  /* lengan kecil 2 jari */
  for (const sx of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(sx * .52, 2.55, 1.05); arm.rotation.set(...R([-35, 0, sx * -18])); root.add(arm);
    mk(sph, skin, arm, [0, -.18, .06], [.1, .3, .1], [-22, 0, 0]);
    for (const dx of [-.04, .04]) mk(new THREE.ConeGeometry(.03, .16, 6), toon(C.claw), arm, [dx, -.45, .16], null, [-18, 0, 0], false); }
  const api = { group, root, head, jaw, tail, legs, S,
    setJaw(k) { jaw.rotation.x = k * .55; },
    look(yaw = 0, pitch = 0) { head.rotation.y = yaw * Math.PI / 180; head.rotation.x = pitch * Math.PI / 180; },
    tailSway(rad) { tail.rotation.y = rad; },
    walk(ph) { legs.forEach((l, i) => { const p = ph + (i ? Math.PI : 0), s = Math.sin(p), lift = Math.max(0, Math.cos(p));
        l.hip.rotation.x = -s * .4; l.knee.rotation.x = lift * .6; l.ankle.rotation.x = -lift * .5 + s * .15; l.foot.rotation.x = lift * .3; });
      root.position.y = Math.abs(Math.sin(ph)) * .07 * S; tail.rotation.y = Math.sin(ph) * .16; head.rotation.z = Math.sin(ph) * .03; },
    setOutline(t) { OLM.uniforms.thk.value = t; } };
  api.walk(.6); return api;
}
