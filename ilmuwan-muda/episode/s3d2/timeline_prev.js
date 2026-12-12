/* ================= TIMELINE EP2 "Cara Pulang" — plate Cycles + karakter three.js gaya Rafi, 60 fps, renderAt(t) deterministik ================= */
Math.random = rnd0;
const WORDS = __WORDS__; const VOENV = __VOENV__; const SHOTS = __SHOTS__; const CAMS = __CAMS__;
const DUR = 127.32;
const FPS = +(Q.get('fps') || 60);
const EASE = { lin: k => k, io: k => k * k * (3 - 2 * k), out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k, back: k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); } };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
/* keyframe skalar/array: K(t, [[t0,v],[t1,v]...]) */
function K(t, keys, ease = EASE.io) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t < b) { const k = ease(clamp((t - a) / (b - a))); return Array.isArray(va) ? va.map((x, j) => lerp(x, vb[j], k)) : lerp(va, vb, k); } }
  return keys[keys.length - 1][1];
}
/* dialog: R = Rafi bicara (bibir), B = bayi triceratops */
const LINE_R = [[2.6, 3.9], [14.6, 15.9], [22.8, 23.8], [31.4, 34.1], [41.9, 44.1], [52.8, 54.5], [61.6, 62.2], [65.8, 67.4], [77.5, 80.1], [95.9, 96.9], [105.5, 106.3], [113.2, 114.5], [124.7, 126.0], [126.0, 127.1]];
const LINE_B = [[58.0, 61.2], [63.2, 65.5], [67.6, 71.3], [83.55, 83.9], [94.7, 95.5], [118.1, 119.1], [123.6, 124.5]];
const inR = t => LINE_R.some(([a, b]) => t >= a - .05 && t < b + .1), inB = t => LINE_B.some(([a, b]) => t >= a - .05 && t < b + .1);
const mouthAt = t => { let s = 0; for (let k = -6; k <= 6; k++) s += VOENV[Math.max(0, Math.round(t * 100) + k * 2)] ?? 0; const e = s / 13 / 100; return clamp((e - .14) / .5) ** .9; };
const shotAt = t => { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].a) return SHOTS[i]; return SHOTS[0]; };
/* ---------- cahaya ---------- */
const hemi = new THREE.HemisphereLight(0xa9c4d8, 0x4a3a22, .4); scene.add(hemi);
const key = new THREE.SpotLight(0xffe2b8, 200, 40, 24 * D, .7, 1.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.radius = 5; key.shadow.camera.near = .5; key.shadow.camera.far = 40; scene.add(key, key.target);
const rim = new THREE.SpotLight(0x9fd8ff, 60, 30, 30 * D, .8, 1.5); scene.add(rim, rim.target);
const fillP = new THREE.PointLight(0xffd9a8, 0, 40, 2); scene.add(fillP);
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); catcher.rotation.x = -Math.PI / 2; catcher.position.y = .02; catcher.receiveShadow = true; scene.add(catcher);
const LP = {
  lab:   { hemi: .5, key: 22, rim: 10, exp: 1.0, bloom: .35, dim: 1, boost: 0, vig: .45, keyR: 3.5 },
  out:   { hemi: .42, key: 48, rim: 22, exp: 1.0, bloom: .22, dim: .62, boost: .55, vig: .42, keyR: 4.2 },
  dusk:  { hemi: .35, key: 48, rim: 26, exp: 1.0, bloom: .3, dim: .5, boost: .6, vig: .5, keyR: 4.2 },
  void:  { hemi: .3, key: 30, rim: 30, exp: 1.0, bloom: .8, dim: 1, boost: 0, vig: .6, keyR: 3 },
};
const fill = (x, y, z, i) => { fillP.position.set(x, y, z); fillP.intensity = i; };
const fillB = new THREE.PointLight(0xffe0c0, 0, 30, 2); scene.add(fillB);
const KEYP = V3(0, 1, 0); let KEYSTAT = { r: 4 };
function focus(x, y, z, r) { KEYP.set(x, y, z); if (r) KEYSTAT.r = r; }
/* ---------- partikel (atom / percikan) ---------- */
const NPT = 2600, ptPos = new Float32Array(NPT * 3), ptCol = new Float32Array(NPT * 3);
const ptGeo = new THREE.BufferGeometry(); ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3)); ptGeo.setAttribute('color', new THREE.BufferAttribute(ptCol, 3));
const PTS = new THREE.Points(ptGeo, new THREE.PointsMaterial({ size: .026, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true })); PTS.frustumCulled = false; scene.add(PTS);
const rr = (i, s) => hash(i * 12.9898 + s * 78.233);
let ptN = 0;
/* spec: {n, t0, life, org(i,r)->[x,y,z], vel(i,r)->[x,y,z], g, col:[r,g,b], conv:bool, spread} */
function emit(t, S) {
  for (let i = 0; i < S.n && ptN < NPT; i++) {
    const r = (s) => rr(i, s + (S.seed || 0)); const age = t - S.t0 - r(1) * (S.spread ?? 0); if (age < 0 || age > S.life) continue;
    const o = S.org(i, r), v = S.vel(i, r), g = S.g ?? 0, k = age / S.life; let x, y, z;
    if (S.conv) { const e = EASE.io(k); x = lerp(o[0] + v[0], o[0], e); y = lerp(o[1] + v[1], o[1], e); z = lerp(o[2] + v[2], o[2], e); } else { x = o[0] + v[0] * age; y = o[1] + v[1] * age + .5 * g * age * age; z = o[2] + v[2] * age; }
    const a = S.conv ? Math.pow(Math.sin(k * Math.PI), .6) : Math.pow(1 - k, S.fade ?? 1.5); const j = ptN * 3;
    ptPos[j] = x; ptPos[j + 1] = y; ptPos[j + 2] = z; ptCol[j] = S.col[0] * a * (S.gain ?? 2); ptCol[j + 1] = S.col[1] * a * (S.gain ?? 2); ptCol[j + 2] = S.col[2] * a * (S.gain ?? 2); ptN++;
  }
}
function flushPts() { for (let i = ptN * 3; i < NPT * 3; i++) { ptPos[i] = 0; ptCol[i] = 0; } ptGeo.attributes.position.needsUpdate = true; ptGeo.attributes.color.needsUpdate = true; ptN = 0; }
/* riak air */
const RINGS = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xdff6ff).multiplyScalar(1.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); RINGS.push(m); }
let ringN = 0; function ripple(x, y, z, t, t0, sz = 1.6, life = 1.6) { const u = (t - t0) / life; if (u < 0 || u > 1 || ringN >= RINGS.length) return; const m = RINGS[ringN++]; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(.05 + sz * EASE.out(u)); m.material.opacity = .55 * (1 - u) * (1 - u); }
/* kertas catatan & properti lab */
const PAPERS = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.21, .15), new THREE.MeshStandardMaterial({ color: 0xf4ead0, roughness: .9, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; m.receiveShadow = m.castShadow = true; scene.add(m); return m; });
/* cermin jam di kolam (jarum mundur) */
const clkCv = document.createElement('canvas'); clkCv.width = clkCv.height = 512; const clkCtx = clkCv.getContext('2d'); const clkTex = new THREE.CanvasTexture(clkCv); clkTex.colorSpace = THREE.SRGBColorSpace;
const CLKM = new THREE.Mesh(new THREE.CircleGeometry(1.7, 64), new THREE.MeshBasicMaterial({ map: clkTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); CLKM.rotation.x = -Math.PI / 2; CLKM.visible = false; scene.add(CLKM);
function drawClock(ang, a) {
  const c = clkCtx; c.clearRect(0, 0, 512, 512); c.save(); c.translate(256, 256); c.strokeStyle = '#8ff'; c.fillStyle = '#8ff'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 236, 0, 7); c.stroke(); c.lineWidth = 4;
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.beginPath(); c.moveTo(0, -226); c.lineTo(0, -200); c.stroke(); c.restore(); }
  c.lineCap = 'round'; c.lineWidth = 12; c.save(); c.rotate(ang / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -120); c.stroke(); c.restore(); c.lineWidth = 7; c.save(); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -190); c.stroke(); c.restore(); c.restore(); clkTex.needsUpdate = true;
}
/* ---------- util aktor ---------- */
const poseMix = (a, b, k) => mixP(PO[a], PO[b], clamp(k));
const HG0 = R.parts.armR.hg.scale.x;
const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); return v; };
function clipRafi(mode, h) {
  if (!mode) { renderer.clippingPlanes = []; HULLS.forEach(m => m.visible = true); return; }
  HULLS.forEach(m => m.visible = false); clipP.normal.set(0, mode === 'above' ? 1 : -1, 0); clipP.constant = mode === 'above' ? -h : h; renderer.clippingPlanes = [clipP];
}
const clipP = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const blinkAt = (t, o = 0) => { const bp = (t + o) % 3.1; return bp < .13 ? Math.sin(bp / .13 * Math.PI) : 0; };
function triAt(x, z, yaw, t, o = {}) {
  const a = RIG.tri; put(a, x, z, yaw, o.y || 0); const w = o.walk || 0; a.walk(t * (o.run ? 13 : 8), w * (o.amp ?? 1.2)); if (!w) a.walk(.4, .0);
  a.setJaw(o.jaw ?? (inB(t) ? mouthAt(t) * 1.1 : 0)); a.look(o.yaw || 0, o.pitch || 0); a.face({ lid: o.lid ?? .1, blink: blinkAt(t, .7), gx: o.gx ?? .1, gy: o.gy ?? 0, brow: o.brow ?? .3 });
  a.group.rotation.set(o.pitch2 || 0, yaw * D, o.roll || 0); return a;
}
function rpAt(i, x, z, yaw, t, o = {}) {
  const a = RIG.rp[i]; put(a, x, z, yaw, o.y || 0); const w = o.walk || 0; a.walk(t * (o.run ? 14 : 9) + i, w * (o.amp ?? 1)); if (!w) a.walk(.4, .0); a.setJaw(o.jaw ?? 0); a.look(o.yaw || 0, o.pitch || 0);
  a.face({ lid: o.lid ?? .3, blink: blinkAt(t, i), gx: .1, gy: 0, brow: o.brow ?? .5, angry: !!o.angry }); a.group.rotation.set(o.pitch2 || 0, yaw * D, o.roll || 0); return a;
}
function rexAt(x, z, yaw, t, o = {}) {
  const a = RIG.rex; put(a, x, z, yaw, o.y || 0); const w = o.walk || 0; a.walk(t * 4.2, w * 1);
  if (!w) a.walk(.4, 0); a.setJaw(o.jaw ?? 0); a.look(o.yaw || 0, o.pitch || 0); a.face({ lid: o.lid ?? .3, blink: blinkAt(t, 1.9), gx: o.gx ?? 0, gy: o.gy ?? 0, brow: o.brow ?? .4, angry: !!o.angry });
  a.group.rotation.set(o.pitch2 || 0, yaw * D, 0);
  if (o.anchor) { a.group.updateMatrixWorld(true); const h = wp(a.head); a.group.position.x += o.anchor[0] - h.x; a.group.position.z += o.anchor[1] - h.z; if (o.anchor[2] !== undefined) a.group.position.y += o.anchor[2] - h.y; }
  return a;
}
const spkR = t => inR(t) ? mouthAt(t) : 0;
const dust = (t, t0, x, z, n = 90, col = [.8, .65, .45]) => emit(t, { n, t0, life: 1.6, seed: Math.round(t0 * 10), col, gain: .8, g: -.6, fade: 1.2, org: (i, r) => [x + (r(2) - .5) * .8, .05, z + (r(3) - .5) * .8], vel: (i, r) => [(r(4) - .5) * 2.4, .4 + r(5) * 1.4, (r(6) - .5) * 2.4] });
const splash = (t, t0, x, y, z, n = 160) => emit(t, { n, t0, life: 1.3, seed: 7, col: [.7, .9, 1], gain: 1.4, g: -9, fade: 1, org: (i, r) => [x + (r(2) - .5) * .3, y, z + (r(3) - .5) * .3], vel: (i, r) => { const a = r(4) * 6.28, s = 1 + r(5) * 2.6; return [Math.cos(a) * s * .8, 2.2 + r(6) * 3.2, Math.sin(a) * s * .8]; } });
const atomsFrom = (t, t0, p, n = 400, life = 2.2, spread = 1.6, seed = 1) => emit(t, { n, t0, life, spread, seed, col: [.45, 1, .95], gain: 1.6, g: .15, fade: 1.2, org: (i, r) => [p.x + (r(2) - .5) * .06, p.y + (r(3) - .5) * .06, p.z + (r(4) - .5) * .06], vel: (i, r) => { const a = r(5) * 6.28, s = .2 + r(6) * .6; return [Math.cos(a) * s, .3 + r(7) * .6, Math.sin(a) * s]; } });
const FLASHES = [[14.15, .9, 1], [14.5, .5, .5], [41.6, .25, .35], [117.7, 1.4, 1], [119.2, 1.3, 1]];
const SHAKES = [[31.8, .6, 1], [32.7, .6, 1], [33.6, .6, 1], [38.0, .5, .5], [44.2 + 1.15, .5, .6], [83.0, .6, .9], [92.5, .5, .6], [93.4, .5, .6], [102.5, .4, .5], [103.3, .5, .6], [106.7, .5, 1], [107.1, .5, 1], [107.5, .5, 1], [117.9, .6, .7]];
/* ===== PREVIEW 5 dtk @30fps: A lab (2 dtk) -> zoom-menembus cahaya dial (1 dtk) -> B padang (2 dtk). Kamera selalu bergerak, cahaya fokus sempit ===== */
const CH = {};
const HANDP = V3(.8, 1.2, -1.2);
const toHand = () => { R.parts.armR.hg.add(TUBE); TUBE.position.set(0, -.06, 0); TUBE.rotation.set(0, 0, 0); };
const LABRAFI = { x: .5, z: -1.4, yaw: 146 };
const LPF = {
  lab: { hemi: .10, key: 60, rim: 12, exp: 1.0, bloom: .3, dim: .30, boost: .75, vig: .85, keyR: 1.6 },
  out: { hemi: .08, key: 80, rim: 14, exp: 1.0, bloom: .25, dim: .2, boost: .9, vig: .9, keyR: 1.6 },
};
CH.p1 = (t, u) => {
  const turn = K(u, [[.45, 0], [1.1, 1]]);
  const pose = u < .5 ? poseMix('shrug', 'idle', K(u, [[0, 0], [.4, 1]])) : u < 1.15 ? poseMix('idle', 'recoil', K(u, [[.45, 0], [.85, 1]])) : poseMix('recoil', 'reach', K(u, [[1.15, 0], [1.55, 1]]));
  rafiAt(.3, -1.1, lerp(8, 92, turn), pose, { t }); setFace(u < .5 ? 'puzzled' : u < 1.4 ? 'shock' : 'awe', t, 0); focus(.4, 1.3, -1.35, 1.5);
  const hs = K(u, [[1.3, .2], [1.9, 1.1]]); R.parts.armR.hg.scale.setScalar(HG0 * hs);
  const hp = wp(R.parts.armR.hg); HANDP.copy(hp); if (u > 1.2) atomsFrom(t, t - u + 1.2, hp, 640, 1.6, 1.0, 3);
  return 'lab';
};
CH.p2 = (t, u) => {
  const trx = K(u, [[0, 2.8], [1.5, 1.3]], EASE.out), arrive = u >= 1.5;
  const hop = u > 2.0 ? Math.abs(Math.sin((u - 2.0) * 9)) * .16 * Math.max(0, 1 - (u - 2.0) * .8) : 0;
  triAt(trx, .05, arrive ? -48 : -62, t, { walk: arrive ? 0 : 1, amp: 1.3, run: 1, lid: .1, y: hop, jaw: u > 1.7 ? .9 * Math.max(0, Math.sin((u - 1.7) * 13)) : 0 });
  const yaw = K(u, [[.5, 0], [1.1, 55]]);
  const pose = u < 1.5 ? poseMix('awe', 'recoil', K(u, [[.55, 0], [1.0, 1]])) : poseMix('recoil', 'point', K(u, [[1.5, 0], [1.9, 1]]));
  rafiAt(-.1, .1, yaw, pose, { t }); setFace(u < .5 ? 'awe' : u < 1.9 ? 'puzzled' : 'grin', t, 0);
  focus(K(u, [[0, .05], [1.6, .6]]), .95, .1, 1.8);
  if (u < .9) emit(t, { n: 700, t0: t - u, life: .9, seed: 4, conv: false, col: [.45, 1, .95], gain: 1.4, g: .2, fade: 1, org: (i, r) => { const a = r(2) * 6.28, rad = Math.sqrt(r(3)) * .3; return [Math.cos(a) * rad - .1, r(4) * 1.7, Math.sin(a) * rad]; }, vel: (i, r) => [(r(5) - .5) * .8, .3 + r(6) * .6, (r(7) - .5) * .8] });
  if (u > 1.5 && u < 2.3) dust(t, t - u + 1.5, 1.3, .1, 70);
  return 'out';
};
const FLASHP = t => t < 2.36 ? 0 : t < 2.5 ? Math.pow((t - 2.36) / .14, 2) : t < 2.8 ? Math.pow(1 - (t - 2.5) / .3, 1.8) : 0;
const DIALW = V3(.45, 1.3, -1.75);
const SUBJ = () => { const v = V3(.6, .85, .1).project(camera); return [v.x * .5 * .5625, v.y * .5]; };
function CAM2D(t) { const r = CAM2D0(t), m = .5 - .5 / r[0] - .02, mx = Math.max(0, m) * .5625; r[1] = clamp(r[1], -mx, mx); r[2] = clamp(r[2], -Math.max(0, m), Math.max(0, m)); return r; }
function CAM2D0(t) {
  const o2 = k => 1 - (1 - k) * (1 - k), i3 = k => k * k * k, o3 = k => 1 - Math.pow(1 - k, 3), lg = (a, b, k) => Math.exp(lerp(Math.log(a), Math.log(b), k));
  if (t < 2.5) {
    const a = clamp(t / 2.0);
    let z = 1 + .26 * o2(a), px = lerp(-.016, .02, a), py = lerp(.008, -.012, a), ro = lerp(.04, -.015, a);
    if (t >= 2.0) { const k = i3((t - 2.0) / .5), v = HANDP.clone().project(camera); const tx = (v.x * .5) * .5625, ty = v.y * .5; z = lg(1.26, 9, k); px = lerp(px, tx, k); py = lerp(py, ty, k); ro = lerp(ro, -.12, k); }
    return [z, px, py, ro];
  }
  const u = t - 2.5; const k = clamp(u / .7);
  if (u < .7) { const sc = SUBJ(); return [lg(8, 1.2, o3(k)), sc[0] * o3(k), sc[1] * o3(k), lerp(.10, .012, o3(k))]; }
  const b = clamp((u - .7) / 1.8), e = EASE.io(b); const sc = SUBJ(); return [lg(1.2, 1.5, e), sc[0] + lerp(.0, -.03, e), sc[1] + lerp(.0, .015, e), lerp(.012, -.03, e)];
}

const rimV = new THREE.Vector3(), rt = new THREE.Vector3(), fw = new THREE.Vector3();
const PREV = { id: null };
async function renderAt(t, noOv) {
  t = clamp(t, 0, DUR); const S = shotAt(t), u = t - S.a;
  hideAll(); clipRafi(null); R.parts.armR.hg.scale.setScalar(HG0); toHand(); TUBE.scale.setScalar(1); scene.add(TUBE); toHand(); PAPERS.forEach(m => { m.visible = false; scene.add(m); m.scale.setScalar(1); }); CLKM.visible = false; RINGS.forEach(m => m.visible = false); ringN = 0; ptN = 0;
  // kamera = kamera Blender shot ini
  const C = S.plate ? CAMS[S.plate] : { pos: [0, 1.3, 3.2], tgt: [0, 1.15, 0], fov: 38 };
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.tgt); camera.fov = C.fov; camera.near = .05; camera.far = 400; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (S.plate) { const p = await loadPlate(S.plate); usePlate(p, 1); scene.background = new THREE.Color(0); } else { PLATE.mesh.visible = false; scene.background = new THREE.Color(S.id === 's32' ? 0xffffff : 0x031214); }
  fillP.intensity = 0; fillB.intensity = 0; KEYSTAT.r = 4; const lpn = CH[S.id](t, u, S) || 'out'; const L = LPF[lpn];
  // cahaya fokus: satu spotlight hangat mengikuti subjek + cahaya pinggir dingin
  camera.getWorldDirection(fw); fw.y = 0; fw.normalize(); rt.set(fw.z, 0, -fw.x);
  const dist = 6.5; key.position.copy(KEYP).addScaledVector(rt, -2.0).addScaledVector(fw, -dist * .55).add(V3(0, dist * .8, 0)); key.target.position.copy(KEYP); key.target.updateMatrixWorld();
  key.angle = clamp(Math.atan(KEYSTAT.r * .8 / dist), .13, .7); key.intensity = L.key; key.distance = 40;
  rim.position.copy(KEYP).addScaledVector(rt, 1.8).addScaledVector(fw, 3.5).add(V3(0, 3.2, 0)); rim.target.position.copy(KEYP); rim.target.updateMatrixWorld(); rim.intensity = L.rim;
  hemi.intensity = L.hemi; renderer.toneMappingExposure = L.exp; bloom.strength = L.bloom; bloom.threshold = 1.3; bloom.radius = .55; FX.uVig.value = L.vig;
  if (S.plate) setKeyPool(KEYP, KEYSTAT.r * 1.5, L.dim, L.boost);
  flushPts(); const fl = FLASHP(t); FX.uFlash.value = fl * .9;
  // 2D kamera (dorong, getar)
  const cm = CAM2D(t); FX.uCam.value.set(cm[0], cm[1], cm[2], cm[3]);
  const vp = curVP(); FX.uInvVP.value.copy(vp).invert(); FX.uPrevVP.value.copy(vp); FX.uMB.value = 0;
  FX.uFocus.value = Math.max(.5, camera.position.distanceTo(KEYP)); FX.uAper.value = S.dof ?? .014; FX.uGrain.value = (t * 61.7) % 10; FX.uFade.value = 0; FX.uOL.value = 0; FX.uAber.value = fl > .05 ? fl * .01 : 0;
  FX.uTint.value.set(1, 1, 1);
  composer.render();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(glCanvas, 0, 0, W, H);
  
  return t;
}
window.renderAt = renderAt; window.__studio = { SHOTS, CAMS, RIG, R, SZ, CH };
await document.fonts.load('700 40px Oswald'); await document.fonts.ready;
window.__ready = true;
