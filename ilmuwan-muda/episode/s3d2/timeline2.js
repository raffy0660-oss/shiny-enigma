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
/* ---------- koreografi per shot: (t,u,S) -> nama preset cahaya ---------- */
const CH = {};
const LABRAFI = { x: .5, z: -1.4, yaw: 146 };
CH.s01 = (t, u) => { focus(.45, 1.3, -1.7, 2); return 'lab'; };
CH.s02 = (t, u) => { rafiAt(.35, -1.1, 37, poseMix('idle', 'shrug', K(u, [[0, 0], [.7, .6]])), { t }); setFace('puzzled', t, spkR(t)); focus(.35, 1.3, -1.1, 2); return 'lab'; };
CH.s03 = (t, u) => {
  const k = K(u, [[.2, 0], [1.6, 1]]); rafiAt(LABRAFI.x, LABRAFI.z, LABRAFI.yaw, poseMix('watch', 'touch', k), { t }); setFace(u < 1.5 ? 'sheep' : 'shock', t, 0); focus(.6, 1.3, -1.7, 2.2);
  const hs = K(u, [[2.6, 1], [3.5, 0]]); const hp = wp(R.parts.armR.hg); R.parts.armR.hg.scale.setScalar(HG0 * Math.max(hs, .001)); if (u > 2.5) atomsFrom(t, t - u + 2.5, hp, 520, 2.4, 2.3, 3);
  return 'lab';
};
CH.s04 = (t, u) => {
  const h = K(u, [[.3, -.1], [4.6, 2.05]], EASE.lin); R.parts.armR.hg.scale.setScalar(.001);
  rafiAt(LABRAFI.x, LABRAFI.z, LABRAFI.yaw, poseMix('touch', 'gasp', K(u, [[0, 0], [.8, 1]])), { t }); setFace('shock', t, 0); clipRafi('above', h); focus(.6, 1.2, -1.5, 2.4);
  emit(t, { n: 1500, t0: t - u + .3, spread: 4.2, life: 1.8, seed: 5, col: [.45, 1, .95], gain: 1.7, g: .25, fade: 1.2,
    org: (i, r) => { const tb = (t - u + .3) + r(1) * 4.2, hh = K(tb - (t - u), [[.3, -.1], [4.6, 2.05]], EASE.lin), a = r(2) * 6.28, rad = Math.sqrt(r(3)) * .32; return [LABRAFI.x + Math.cos(a) * rad, hh + (r(8) - .5) * .1, LABRAFI.z + Math.sin(a) * rad]; },
    vel: (i, r) => { const a = r(5) * 6.28; return [Math.cos(a) * .25 + .15, .25 + r(7) * .5, Math.sin(a) * .25 - .1]; } });
  return 'lab';
};
CH.s05 = (t, u) => {
  rafiAt(0, 0, 0, poseMix('lookUp', 'uneasy' in PO ? 'idle' : 'idle', 0), { t }); setFace('scared', t, spkR(t)); clipRafi('above', .88); focus(0, 1.3, 0, 3);
  emit(t, { n: 900, t0: t - u, life: 3.2, spread: 0, seed: 11, col: [.4, .95, 1], gain: 1.3, g: 0, fade: .6, org: (i, r) => { const a = r(2) * 6.28 + t * .8, rad = .35 + r(3) * 1.4; return [Math.cos(a) * rad, .2 + r(4) * 2.2, Math.sin(a) * rad]; }, vel: (i, r) => [0, .05, 0] });
  atomsFrom(t, t - u, V3(0, .9, 0), 500, 2, 1.8, 2); return 'void';
};
CH.s06 = (t, u) => {
  const h = K(u, [[.35, -.1], [2.5, 1.95]], EASE.io); rafiAt(0, 0, 0, poseMix('idle', 'awe', K(u, [[1.2, 0], [2.4, 1]])), { t }); setFace('awe', t, 0, { lid: clamp(1 - (u - 1.1) * 1.4, .05, 1) });
  clipRafi(u < 2.6 ? 'below' : null, h); focus(0, 1.0, 0, 3.4);
  if (u < 2.8) emit(t, { n: 900, t0: t - u + .1, spread: 2.2, life: 1.2, seed: 9, conv: true, col: [.45, 1, .95], gain: 1.5, org: (i, r) => { const hh = r(3) * 1.9, a = r(2) * 6.28, rad = Math.sqrt(r(4)) * .3; return [Math.cos(a) * rad, hh, Math.sin(a) * rad]; }, vel: (i, r) => { const a = r(5) * 6.28, e = r(6) * 3.1; return [Math.cos(a) * Math.cos(e) * 1.4, Math.sin(e) * 1.4, Math.sin(a) * Math.cos(e) * 1.4]; } });
  return 'out';
};
CH.s07 = (t, u) => {
  const pose = t < 22.8 ? poseMix('awe', 'tubeUp', K(u, [[.2, 0], [1.0, 1]])) : poseMix('tubeUp', 'tubeLow', K(u, [[3.4, 0], [3.8, 1]])); rafiAt(0, 0, 0, pose, { t });
  setFace(t < 22.8 ? 'awe' : 'puzzled', t, spkR(t)); tubeState(true, .2 + .1 * Math.sin(t * 5)); R.group.updateMatrixWorld(true); dropsAt(3, t, wp(TUBE).add(V3(0, .22, 0))); focus(0, 1.2, 0, 3.2); return 'out';
};
const WALK1 = [[0, 0], [5.4, -12]];
CH.s08 = (t, u) => {
  const z = K(u, [[0, 0], [1.0, -.4], [5.4, -12]], EASE.lin), x = K(u, [[0, 0], [5.4, -.7]]); rafiAt(x, z, 180 - 8 * Math.sin(u * .5), 'tubeLow', { t, walk: clamp(u * 3) }); setFace('focus', t, 0);
  const glow = .35 + .65 * Math.max(0, Math.sin(t * (4 + u * 1.5))); tubeState(true, glow); focus(x, 1.0, z, 4.2); return 'out';
};
function brachAt(x, z, yaw, t, o = {}) {
  const a = RIG.br; put(a, x, z, yaw, 0); a.walk(t * (o.sp ?? 2.2), o.amp ?? 1); a.group.rotation.set(0, yaw * D, 0);
  if (o.foot) { a.group.updateMatrixWorld(true); const f = wp(a.legs[o.foot[0]].bones[2]); a.group.position.x += o.foot[1] - f.x; a.group.position.z += o.foot[2] - f.z; }
  return a;
}
function stomp(a, i, ts, t) { // injakan: angkat kaki lalu hentak di ts
  const [hip, knee, ft] = a.legs[i].bones; const u = t - ts; const k = K(u, [[-1.1, 0], [-.35, 1], [-.12, 1], [0, 0], [.35, 0]], EASE.io);
  hip.rotation.x = -.9 * k + .08 * (u > 0 ? 1 : 0) * Math.max(0, 1 - u * 4); knee.rotation.x = 1.1 * k; ft.rotation.x = .35 * k;
}
const dodgeX = [[0, .4], [2.2, .4], [2.5, -.9], [3.2, -.9], [3.4, .9], [4.2, .9], [4.4, -.4]];
CH.s09 = (t, u) => {
  const a = brachAt(0, 0, 90, t, { amp: 0, foot: [0, .5, .2] }); const ts = [31.8, 32.7, 33.6]; ts.forEach((s, i) => { if (t > s - 1.2 && t < s + .5) stomp(a, 0, s, t); });
  const rx = K(u, [[0, .4], [2.2, .4], [2.5, -.9], [3.2, -.9], [3.45, .9], [4.15, .9], [4.4, -.4]], EASE.io), moving = Math.abs(rx - K(u + .05, [[0, .4], [2.2, .4], [2.5, -.9], [3.2, -.9], [3.45, .9], [4.15, .9], [4.4, -.4]])) > .004;
  rafiAt(rx, 1.0 + .9 * (u < 2 ? 0 : 0), 20, moving ? 'run' : (u < 1.6 ? 'recoil' : 'gasp'), { t, walk: moving ? 1 : 0, run: 1 }); setFace('shock', t, spkR(t));
  ts.forEach(s => { dust(t, s, .5, .2, 80); }); focus(.2, 1.0, .6, 4.5); return 'out';
};
CH.s10 = (t, u) => {
  brachAt(K(u, [[0, -2.5], [4.2, 1]], EASE.lin), 0, 90, t, { sp: 2.6, amp: .9 });
  const x = K(u, [[0, -6], [2.6, 5.5]], EASE.lin); const done = u > 2.9; rafiAt(done ? 5.5 : x, .05, 90, done ? poseMix('run', 'shrug', K(u, [[2.9, 0], [3.3, 1]])) : 'run', { t, walk: done ? 0 : 1, run: 1 }); setFace(done ? 'deadpan' : 'scared', t, 0);
  fill(0, 9, 9, 380); focus(clamp(x, -4, 5), 1.0, 0, 4.2); return 'out';
};
CH.s11 = (t, u) => {
  const pp = u < 2.3 ? V3(K(u, [[0, -11], [2.3, 0]], EASE.out), K(u, [[0, 15], [1.6, 7], [2.3, 2.5]], EASE.io), K(u, [[0, -22], [2.3, -3.2]], EASE.lin)) : V3(K(u, [[2.3, 0], [3.3, 3.5]], EASE.in), K(u, [[2.3, 2.5], [3.3, 11]], EASE.in), K(u, [[2.3, -3.2], [3.3, -11]], EASE.in));
  const yaw = u < 2.3 ? Math.atan2(0 - (-11), -3.2 + 22) / D * (1 - u / 2.3) + 0 : 0 + 90 * clamp((u - 2.3) / .6); const a = RIG.pt; a.group.position.copy(pp); a.group.rotation.set(u < 2.3 ? .45 : -.3, (u < 2.3 ? 20 : 150 - 90 * clamp((u - 2.3) / .5)) * D + 0, 0); a.group.visible = true; a.flap(t * 9, .9); a.setJaw(.2);
  a.face({ lid: .2, blink: 0 });
  if (u < 2.3) { rafiAt(0, -3.4, 180 * 0 + 0, poseMix('watch', 'lookUp', K(u, [[0, 0], [1.2, 1]])), { t }); setFace('scared', t, 0); } else { rafiAt(pp.x, -3.4 + (pp.z + 3.2), 0, 'hang', { t, y: pp.y - 1.75 + .3, roll: .1 * Math.sin(t * 9) }); setFace('scared', t, 0); }
  focus(pp.x * .5, 2.5 + pp.y * .25, -3.5, 5.5); return 'out';
};
CH.s12 = (t, u) => {
  const k = u / 2.4, x = lerp(-3.5, 1.5, k), y = lerp(8.5, 5.6, k) + .3 * Math.sin(u * 3), z = lerp(-17, -5, EASE.io(k)); const a = RIG.pt; a.group.position.set(x, y, z); a.group.scale.setScalar(1.6); a.group.rotation.set(.12, 14 * D, .1 * Math.sin(u * 2)); a.group.visible = true; a.flap(t * 8, .9); a.setJaw(.15); a.face({ lid: .2 });
  rafiAt(x, z + .5, 195, poseMix('hang', 'flail', .5 + .5 * Math.sin(t * 10)), { t, y: y - 2.2 }); setFace('scared', t, spkR(t)); focus(x, y - 1.2, z, 6); return 'out';
};
const LAKE = { y: -.5, rz: -5.4 };
CH.s13 = (t, u) => {
  const ty = K(u, [[0, 7], [1.15, LAKE.y]], EASE.in), fall = u < 1.15;
  if (u < 2.4) { const a = RIG.pt; a.group.position.set(K(u, [[0, 1], [2.4, 7]], EASE.in), K(u, [[0, 8], [2.4, 12]], EASE.in), -9); a.group.rotation.set(.1, 70 * D, 0); a.group.visible = true; a.flap(t * 8, .9); a.face({ lid: .2 }); }
  rafiAt(0, LAKE.rz, 0, fall ? 'flail' : poseMix('flail', 'shrug', K(u, [[1.3, 0], [2.2, 1]])), { t, y: ty }); setFace(fall ? 'scared' : 'deadpan', t, 0);
  if (u >= 1.15) { splash(t, t - u + 1.15, 0, -.05, LAKE.rz, 200); [0, .25, .5].forEach((d, i) => ripple(0, -.04, LAKE.rz, t, t - u + 1.15 + d, 2.4, 1.9)); if (u > 2.4) ripple(0, -.04, LAKE.rz, t, t - u + 2.6 + Math.floor((u - 2.4) / 1.1) * 1.1, 1.5, 1.4); }
  focus(0, .7, LAKE.rz, 4.5); return 'out';
};
const LKB = { rafi: [-.35, LAKE.y, -5.4, 20], tri: [.55, LAKE.y, -5.3, 335] };
function lakePair(t, u, o = {}) {
  rafiAt(LKB.rafi[0], LKB.rafi[2], LKB.rafi[3], o.pose || 'recoil', { t, y: LKB.rafi[1], add: { turn: o.turn ?? 30 } }); setFace(o.face || 'uneasy', t, spkR(t));
  triAt(LKB.tri[0], LKB.tri[2], LKB.tri[3], t, { y: LKB.tri[1], yaw: o.triYaw ?? 0, pitch: o.triPitch ?? 0, lid: o.lid ?? .1, gx: .2 });
  focus(.1, .7, -5.4, 3.4); ripple(0, -.04, -5.4, t, Math.floor(t / 1.7) * 1.7, 1.3, 1.5);
}
CH.s14 = (t, u) => {
  const tx = K(u, [[0, 5], [1.6, 1.3], [3.5, .62]], EASE.out); const walking = u < 1.8; triAt(tx, -5.3, 270 + (u < 1.8 ? 0 : 25 * Math.sin(clamp((u - 1.8) / 1.7) * Math.PI)), t, { y: LKB.tri[1], walk: walking ? 1 : 0, pitch: u > 1.8 ? 25 : 0, yaw: 0 });
  rafiAt(LKB.rafi[0], LKB.rafi[2], 20, poseMix('shrug', 'recoil', K(u, [[1.4, 0], [2.2, 1]])), { t, y: LKB.rafi[1], add: { turn: 30 } }); setFace(u < 1.4 ? 'deadpan' : 'uneasy', t, 0); focus(.2, .7, -5.4, 3.4);
  ripple(0, -.04, -5.4, t, Math.floor(t / 1.5) * 1.5, 1.3, 1.5); return 'out';
};
CH.s15 = (t, u) => { lakePair(t, u, { pose: u < 2.2 ? 'recoil' : 'shrug', face: 'uneasy', triPitch: u < 2.8 ? 18 : 0, lid: .1 }); return 'out'; };
CH.s16 = (t, u) => { lakePair(t, u, { pose: 'shrug', face: 'puzzled', lid: .08, triYaw: 10 * Math.sin(t * 2) }); return 'out'; };
CH.s17 = (t, u) => { lakePair(t, u, { pose: 'gasp', face: 'shock' }); return 'out'; };
CH.s18 = (t, u) => { lakePair(t, u, { pose: 'shrug', face: 'puzzled', lid: .06, triYaw: 8 * Math.sin(t * 2.3) }); return 'out'; };
CH.s19 = (t, u) => { lakePair(t, u, { pose: u > 1 ? 'point' : 'shrug', face: 'smirk' }); return 'out'; };
CH.s20 = (t, u) => { lakePair(t, u, { pose: 'idle', face: 'sheep', lid: .06, triYaw: 12 * Math.sin(t * 1.7) }); return 'out'; };
const attachTube = (parent, p, r) => { parent.add(TUBE); TUBE.position.set(...p); TUBE.rotation.set(...(r || [0, 0, 0])); };
const toHand = () => { R.parts.armR.hg.add(TUBE); TUBE.position.set(0, -.06, 0); TUBE.rotation.set(0, 0, 0); };
CH.s21 = (t, u) => {
  const RP = [[-1.9, 1.3], [0.2, 2.6], [1.8, 1.0]]; const adv = K(u, [[.4, 0], [3.4, 1]], EASE.io);
  rafiAt(-.2, -2.6, 8, 'tubeLow', { t }); toHand(); setFace(u < 6 ? 'scared' : 'shock', t, spkR(t)); triAt(.8, -2.3, 355, t, { lid: .12 });
  const lunge = K(u, [[5.0, 0], [5.45, 1]], EASE.in), flee = K(u, [[5.45, 0], [8.4, 1]], EASE.io), has = u > 5.45;
  const glow = .4 + .6 * Math.max(0, Math.sin(t * 7)); tubeState(!has, glow);
  RP.forEach((p, i) => { const x0 = p[0], z0 = p[1] + 2.6 * (1 - adv) + 2.5, x1 = x0 * 1.0, z1 = p[1] + (i === 1 ? -.2 : 0); let x = lerp(x0, x1, adv), z = lerp(p[1] + 2.4, z1, adv); let yaw = 180 + (i - 1) * 12;
    if (u > 5.45) { const dx = i === 0 ? 7 : i === 1 ? -6 : 8; x += dx * flee; z += (i === 0 ? 1.6 : -.4) * flee; yaw = (dx > 0 ? 90 : 270) + 10; }
    if (u > 5.0 && u <= 5.45 && i === 1) { x += (-.2 - x) * lunge * .55; z += (-2.1 - z) * lunge * .8; }
    rpAt(i, x, z, yaw, t, { walk: u < .4 ? 0 : (u < 3.6 ? .35 : (u > 5.45 ? 1 : 0)), run: u > 5.45, jaw: u > 4.6 && u < 5.6 ? .5 : 0, angry: u > 3.4, lid: .3, yaw: u > 3.6 && u < 5 ? 0 : 6 * Math.sin(t * 2 + i), pitch: u > 3.6 && u < 5 ? -5 : 0 });
  });
  if (has) { RIG.rp[1].group.updateMatrixWorld(true); attachTube(RIG.rp[1].head, [0, -.02, .55], [Math.PI / 2, 0, 0]); TUBE.visible = true; TUBE.scale.setScalar(2.6); } else TUBE.scale.setScalar(1);
  focus(0, 1.0, -1.4, 5); return 'out';
};
CH.s22 = (t, u) => {
  const rx = (i, d) => K(u, [[0, -5.5 + d], [3.1, 6 + d]], EASE.lin);
  [0, 1, 2].forEach(i => { const hit = u > 2.55, fl = hit ? u - 2.55 : 0; const x = rx(i, -i * 1.4) + (hit ? 9 * fl : 0) * 0; const px = hit ? K(2.55, [[0, 0], [3.1, 1]]) : 0;
    const bx = -5.5 + 8.55 * (2.55 / 3.1) - i * 1.4 + (hit ? (fl * (4.5 + i * 1.5)) : 0); const by = hit ? Math.max(0, 3.2 * fl * (1.9 - fl) * (1 + i * .2)) : 0; const bz = -1.0 + (hit ? fl * (i - 1) * 1.8 : 0);
    rpAt(i, hit ? bx : rx(i, -i * 1.4), hit ? bz : -1.0, 90, t, { y: by, walk: hit ? 0 : 1, run: 1, jaw: hit ? .6 : 0, pitch2: hit ? fl * 7 : 0, roll: hit ? fl * 5 : 0, lid: hit ? -.1 : .3, angry: !hit }); });
  attachTube(RIG.rp[0].head, [0, -.02, .55], [Math.PI / 2, 0, 0]); TUBE.visible = u < 2.55; TUBE.scale.setScalar(2.6); tubeState(u < 2.55, .8 + .2 * Math.sin(t * 9));
  if (u >= 2.55) { const f = u - 2.55; TUBE.visible = true; scene.add(TUBE); TUBE.scale.setScalar(1.6); TUBE.position.set(5.2 + f * 1.6 * (1 - Math.min(1, f)), Math.max(.1, 2.4 * f * (1.2 - f)), -1.3); TUBE.rotation.set(f * 9, 0, f * 6); tubeState(true, 1); }
  const rafx = K(u, [[0, -9.5], [3.1, 2.4]], EASE.lin); rafiAt(rafx, -.6, 90, 'run', { t, walk: u < 3 ? 1 : 0, run: 1 }); setFace('scared', t, spkR(t));
  const trx = K(u, [[0, -12], [2.55, 3.2]], EASE.lin); triAt(u < 2.7 ? trx : 3.3 + (u - 2.7) * .3, -.7, 90, t, { walk: u < 2.7 ? 1 : 0, run: 1, amp: 1.5, lid: -.05, jaw: u > 1.9 ? 0 : 0 });
  if (u > 2.55) dust(t, t - u + 2.55, 3.4, -1, 100); fill(0, 6, 7, 140); focus(clamp(trx, -3, 4), .9, -.9, 5.5); return 'out';
};
CH.s23 = (t, u) => {
  scene.add(TUBE); toHand(); rafiAt(0, -.4, 8, poseMix('tubeLow', 'tubeUp', K(u, [[.6, 0], [1.4, 1]])), { t }); setFace(u < 1.2 ? 'sheep' : 'proud', t, 0); tubeState(true, .3 + .2 * Math.sin(t * 5)); R.group.updateMatrixWorld(true); dropsAt(2, t, wp(TUBE).add(V3(0, .22, 0)));
  triAt(1.0, -.2, 340, t, { lid: .06, gx: .2 }); [[-2.1, -2.2, 80], [2.2, -1.6, 260], [0.2, -3.0, 190]].forEach(([x, z, yw], i) => rpAt(i, x, z, yw, t, { roll: i === 1 ? 1.2 : 0, y: 0, lid: -.1 + .2 * Math.sin(t * 5 + i) , jaw: 0, yaw: 25 * Math.sin(t * 6 + i) }));
  focus(.2, 1, -.4, 3.6); return 'out';
};
CH.s24 = (t, u) => {
  rexAt(0, -14, 0, t, { look: 0, yaw: 22 * Math.sin(u * .9), pitch: 4, walk: 0, jaw: .08 + .06 * Math.sin(u * 2) });
  rafiAt(-.5, 3.4, 180, 'watch', { t }); setFace('uneasy', t, 0); triAt(.6, 3.7, 180, t, { lid: .1 }); fill(2, 7, -7, 220); fillB.intensity = 30; fillB.position.set(0, 3, 9); focus(0, 1.6, -2, 9); return 'out';
};
const VP = { rafi: [-.5, 1.5, 25], tri: [.65, 1.9, 340] };
function valleyPair(t, u, o = {}) {
  rafiAt(VP.rafi[0], VP.rafi[1], VP.rafi[2], o.pose || 'freeze', { t }); setFace(o.face || 'scared', t, spkR(t), o.fx);
  triAt(VP.tri[0], VP.tri[1], VP.tri[2], t, { lid: o.lid ?? .1, roll: o.triRoll || 0, gx: .2 }); focus(0, 1, 1.5, 3.6);
}
CH.s25 = (t, u) => {
  valleyPair(t, u, { pose: 'freeze', face: 'scared', triRoll: t > 94.2 ? .06 * Math.sin(t * 22) : 0 });
  const hx = K(u, [[0, -1.2], [2.2, 1.4], [4.2, -.4], [6.9, .6]]), hz = K(u, [[0, -.3], [3.2, -.8], [4.6, 1.0], [6.9, .2]]); rexAt(0, -3, 8, t, { anchor: [hx, hz - .5], yaw: K(u, [[0, 25], [2.2, -20], [4.2, 15], [6.9, 0]]), pitch: u > 4 ? 12 : 4, jaw: .1, angry: false });
  tubeState(false, 0); fill(2.5, 6, 3, 160); focus(0, 1.6, 0, 6); return 'out';
};
CH.s26 = (t, u) => {
  rafiAt(-.55, .1, 30, 'freeze', { t }); setFace('scared', t, 0, { gx: .5 }); triAt(.3, .6, 345, t, { lid: .1 }); rexAt(0, -3, 0, t, { anchor: [-.05 + .08 * Math.sin(u * 5), .1, 2.6], yaw: -8, pitch: 20, jaw: .22 + .1 * Math.sin(u * 5.5), lid: .25 });
  const hp = wp(RIG.rex.head); emit(t, { n: 260, t0: t - u - 10, life: 11, spread: 0, seed: 21, col: [.9, .95, 1], gain: .5, g: .1, fade: .4, org: (i, r) => { const ph = (t * 1.4 + r(1) * 5) % 2; return [hp.x + .5 + (r(2) - .5) * .2, hp.y - .5 - (r(3)) * .1, hp.z + .5]; }, vel: (i, r) => [(r(4) - .5) * .4, -.25 - r(5) * .2, .9 + r(6) * 1.1] });
  fill(-1.5, 5, 3, 120); focus(-.2, 2.2, .3, 5); return 'out';
};
CH.s27 = (t, u) => {
  const g = Math.max(0, Math.sin(t * (6 + u * 2.6))); rafiAt(-.4, 1.5, 25, poseMix('freeze', 'tubeLow', K(u, [[0, 0], [.6, 1]])), { t }); setFace(u > 4.8 ? 'scared' : 'uneasy', t, spkR(t)); tubeState(true, .3 + .7 * g);
  triAt(.65, 1.9, 340, t, { lid: .1 }); const look = u > 1.6 ? 1 : 0;
  rexAt(0, -3, 8, t, { anchor: [K(u, [[0, 0], [1.8, .1], [2.6, -.6]]), K(u, [[0, -.2], [2.6, 1.4]]), 3.9], yaw: K(u, [[0, 0], [1.6, 0], [2.4, -35]]) , pitch: K(u, [[1.6, 4], [3, 14]]), jaw: u > 3 ? .3 : .08, angry: u > 3 });
  fill(2.5, 6, 3, 160); focus(-.3, 1.6, .8, 6); return 'out';
};
CH.s28 = (t, u) => {
  const z = K(u, [[0, 4.6], [1.5, -4.8]], EASE.lin); rafiAt(-.5, z, 180, 'run', { t, walk: 1, run: 1 }); setFace('scared', t, 0); tubeState(true, 1); triAt(.7, z + .5, 180, t, { walk: 1, run: 1, amp: 1.6, lid: -.05 });
  rexAt(0, K(u, [[0, 12], [1.5, 6]], EASE.lin), 180, t, { walk: 1, jaw: .45, angry: true, lid: .1 }); dust(t, 106.4, 0, z, 60); fill(1.5, 6, z + 7, 220); focus(0, 1.4, z + 2, 8); return 'out';
};
CH.s29 = (t, u) => {
  const z = K(u, [[0, 3.4], [2.2, -.8], [5.4, -.9]], EASE.out); const w = u < 2.3 ? 1 : 0;
  rafiAt(-.4, z, 180, u < 2.4 ? poseMix('run', 'slump', K(u, [[1.6, 0], [2.4, 1]])) : (u < 4.0 ? 'slump' : poseMix('slump', 'point', K(u, [[4, 0], [4.6, 1]]))), { t, walk: w, run: 1 }); setFace(u < 4 ? 'dazed' : 'awe', t, 0);
  triAt(.7, z + .35, 180, t, { walk: w, amp: 1.2, lid: .12 }); tubeState(true, .9);
  for (let k = 0; k < 4; k++) ripple(0, -.12, -3, t, Math.floor((t - k * .7) / 2.4) * 2.4 + k * .7, 2.6, 2.4);
  const cA = K(u, [[1.5, 0], [3.5, 1]]); CLKM.visible = cA > .01; CLKM.position.set(0, -.08, -3); CLKM.material.opacity = cA * .55; drawClock(-(t - 109) * 2.6 + 3, 1);
  focus(-.2, .8, -1.5, 4.2); return 'dusk';
};
CH.s30 = (t, u) => {
  rafiAt(-.3, -1.5, 200, u < 1.3 ? 'point' : (u < 2.6 ? poseMix('tubeLow', 'tubeUp', K(u, [[1.4, 0], [2.0, 1]])) : (u < 3.8 ? 'work' : poseMix('work', 'crouch', K(u, [[3.8, 0], [4.4, 1]])))), { t }); setFace(u < 1.3 ? 'awe' : 'focus', t, spkR(t));
  tubeState(u > 1.3 && u < 3.0, .8); const tp = wp(TUBE); if (u > 2.2 && u < 3.1) { const f = K(u, [[2.2, 0], [2.9, 1]], EASE.in); DROPS[0].visible = true; DROPS[0].position.set(lerp(tp.x, 0, f), lerp(tp.y - .1, -.08, f), lerp(tp.z, -3, f)); }
  if (u > 2.95) { ripple(0, -.1, -3, t, t - u + 2.95, 3.2, 2.2); ripple(0, -.1, -3, t, t - u + 3.2, 2.2, 1.8); splash(t, t - u + 2.95, 0, -.08, -3, 60); }
  focus(-.2, .7, -2.0, 4); return 'dusk';
};
CH.s31 = (t, u) => {
  const k = clamp(u / .9); const x = 0, z = lerp(-1.15, -3.0, k), y = Math.max(-.2, 1.4 * Math.sin(Math.min(1, k) * Math.PI)); const gone = u > .85;
  if (!gone) { rafiAt(x, z, 180, 'dive', { t, y, s: 1 - .2 * k }); setFace('glee', t, 0); }
  const tk = clamp((u - .45) / .85); if (u < 1.35) triAt(.7, lerp(-.5, -3.0, EASE.io(tk)), 180, t, { y: Math.max(-.2, 1.2 * Math.sin(tk * Math.PI)), lid: -.05, jaw: inB(t) ? mouthAt(t) : 0 });
  ripple(0, -.1, -3, t, 117.95 + .8, 3, 1.5); splash(t, t - u + .85, 0, -.08, -3, 120);
  focus(0, .6, -2.4, 4); return 'dusk';
};
CH.s32 = (t, u) => { focus(0, 1, 0, 3); return 'void'; };
CH.s33 = (t, u) => {
  const rise = K(u, [[1.2, 0], [2.4, 1]]); rafiAt(.15, -.6, -30 + 30 * rise, poseMix('sprawl', 'rise', rise), { t, y: 0 }); setFace(u < 1.2 ? 'dazed' : 'smirk', t, 0);
  const ty = K(u, [[.5, 1.4], [1.0, 0]], EASE.in); if (u > .5) triAt(.85, -.3, 215, t, { y: ty, lid: .1 }); if (u > .95 && u < 1.7) ripple(.85, .02, -.3, t, t - u + 1, 1.2, .8);
  PAPERS.forEach((m, i) => { m.visible = true; m.position.set(.5 + i * .13, .01 + i * .002, -.8 + (i % 2) * .2); m.rotation.z = i * 1.3; m.rotation.x = -Math.PI / 2; }); focus(.3, .4, -.5, 3.5); return 'lab';
};
CH.s34 = (t, u) => {
  const chew = inB(t) ? mouthAt(t) * 1.2 : .4 * Math.max(0, Math.sin(t * 12)); const a = triAt(.55, -.4, 235, t, { jaw: chew, pitch: 22, lid: .05 });
  PAPERS.forEach((m, i) => { m.visible = i > 0; m.position.set(.5 + i * .13, .01 + i * .002, -.8 + (i % 2) * .2); m.rotation.z = i * 1.3; });
  const pp = PAPERS[0]; pp.visible = true; RIG.tri.head.add(pp); pp.position.set(0, -.04, .22); pp.rotation.set(.3, 0, .2 + .2 * Math.sin(t * 12)); pp.scale.setScalar(2.2);
  const rx = K(u, [[.8, -1.4], [1.5, -.2]], EASE.out); rafiAt(rx, -.25, 60, u < 1.4 ? 'run' : poseMix('gasp', 'point', K(u, [[1.4, 0], [2.0, 1]])), { t, walk: u < 1.5 ? 1 : 0, run: 1 }); setFace(u < 1.4 ? 'deadpan' : 'shock', t, spkR(t)); focus(.3, .4, -.5, 3); return 'lab';
};
CH.s35 = (t, u) => { focus(.3, 1.3, -1.7, 2); return 'lab'; };
/* ---------- subtitle / kartu ---------- */
/* ---------- subtitle / kartu ---------- */
const KEY = new Set(['enam','juta','tiga','tetes','dua','brachiosaurus','pteranodon','triceratops','raptor','strike','rex','putih','tabung','kedip','pintunya','mundur']);
/* pemenggalan frasa: 2-3 kata, putus di tanda baca / jeda, jangan putus setelah kata sambung, hindari kata yatim */
const FUNC = new Set(['di', 'yang', 'gw', 'ke', 'itu', 'ini', 'dan', 'terus', 'sama', 'ada', 'pas', 'tapi', 'jadi', 'biar', 'buat', 'masih', 'lagi', 'udah', 'gak', 'mau', 'aja', 'dari', 'kayak', 'cuma', 'tadi', 'waktu', 'jarum']);
const CHUNKS = (() => { const out = []; const lines = []; WORDS.forEach(x => { const L = lines[lines.length - 1]; if (L && L[0].line === x.line) L.push(x); else lines.push([x]); });
  const clean = w => w.w.replace(/[….,:?!]+/g, '').toLowerCase(), endP = w => /[….,:?!]$/.test(w.w), hard = w => /[.?!:]$|…$/.test(w.w);
  lines.forEach(L => { const n = L.length; const best = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(0); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - 4); i < j; i++) { const k = j - i, ws = L.slice(i, j); let cost = 0;
      const chars = ws.reduce((a, w) => a + clean(w).length, 0) + k - 1; if (chars > 22) continue;
      let gapBad = false; for (let q = i + 1; q < j; q++) if (L[q].t0 - L[q - 1].t1 > .5) gapBad = true; if (gapBad) continue;
      for (let q = i; q < j - 1; q++) { if (hard(L[q])) cost += 6; else if (endP(L[q])) cost += 3; }          // jangan lintasi akhir kalimat/klausa keras
      cost += k === 1 ? (clean(ws[0]).length >= 5 ? 1.6 : 3.5) : k === 2 ? 0 : k === 3 ? .35 : 1.4;
      const lastW = ws[k - 1]; if (j < n) { if (FUNC.has(clean(lastW))) cost += 3; if (endP(lastW)) cost -= 1.2; else if (L[j].t0 - lastW.t1 > .25) cost -= .6; }
      if (j === n && k === 1) cost -= .4;
      if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; } }
    const seg = []; for (let j = n; j > 0; j = from[j]) seg.unshift(L.slice(from[j], j)); seg.forEach(ws => out.push(ws)); });
  return out.map((ws) => ({ ws, a: ws[0].t0 - .04, b: ws[ws.length - 1].t1 + .12 })); })();
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; if (n && n.a - c.b < .55) c.b = n.a; else if (n) c.b = Math.min(c.b + .25, n.a); });
const FONT = 'Oswald, "DejaVu Sans Condensed", sans-serif';
/* gaya subtitle ala kacaurus: kondensed tebal, putih, bayangan lembut, 2-3 kata sekaligus, kata kunci kuning */
function drawSubtitle(c, t) {
  const ch = CHUNKS.find(x => t >= x.a && t < x.b); if (!ch) return;
  const words = ch.ws.map(x => ({ x, s: x.w.replace(/[….,:?!]+/g, '').toUpperCase() })).filter(o => o.s);
  const fs = W * .076; c.save(); c.font = `700 ${fs}px ${FONT}`; c.letterSpacing = `${fs * .025}px`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const sp = fs * .3, widths = words.map(o => c.measureText(o.s).width); const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let lines = [words.map((o, i) => i)]; if (total > W * .88) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).map((o, i) => i), words.slice(h).map((o, i) => i + h)]; }
  const k = clamp((t - ch.a) / .14), sc = 1 + .07 * (1 - EASE.out(k)); const y0 = H * .735 - (lines.length - 1) * fs * .55; c.translate(W / 2, y0); c.scale(sc, sc); c.globalAlpha = clamp((t - ch.a) / .05);
  lines.forEach((idxs, li) => { const lw = idxs.reduce((a, i) => a + widths[i], 0) + sp * (idxs.length - 1); let x = -lw / 2; const y = li * fs * 1.12;
    idxs.forEach(i => { const o = words[i]; const key = KEY.has(o.s.toLowerCase());
      c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = fs * .16; c.shadowOffsetX = 0; c.shadowOffsetY = fs * .055; c.lineWidth = fs * .07; c.strokeStyle = 'rgba(0,0,0,.38)'; c.strokeText(o.s, x, y);
      c.shadowColor = 'transparent'; c.fillStyle = key ? '#ffbe2e' : '#fff'; c.fillText(o.s, x, y); x += widths[i] + sp; }); });
  c.restore();
}
/* plat nama karakter (parallelogram gelap + garis biru muda), masuk dari kiri */
function drawPlate(c, t, a0, a1, name, sub) {
  if (t < a0 || t > a1) return; const kin = EASE.out(clamp((t - a0) / .32)), kout = EASE.in(clamp((t - (a1 - .28)) / .28)); const dx = -W * 1.05 * (1 - kin) - W * 1.05 * kout;
  const x1 = W * .88, hh = W * .2, y0 = H * .5, sk = W * .022; c.save(); c.translate(dx, 0);
  c.fillStyle = 'rgba(12,8,20,.94)'; c.beginPath(); c.moveTo(0, y0 + sk); c.lineTo(x1, y0 - sk); c.lineTo(x1, y0 - sk + hh); c.lineTo(0, y0 + sk + hh); c.closePath(); c.fill();
  c.fillStyle = '#9fd3f5'; c.beginPath(); c.moveTo(0, y0 + sk + hh - W * .008); c.lineTo(x1, y0 - sk + hh - W * .008); c.lineTo(x1, y0 - sk + hh + W * .006); c.lineTo(0, y0 + sk + hh + W * .006); c.closePath(); c.fill();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `700 ${W * .105}px ${FONT}`; c.letterSpacing = `${W * .004}px`; c.fillStyle = '#9fd3f5'; c.fillText(name, W * .07, y0 + hh * .6);
  c.font = `700 ${W * .04}px ${FONT}`; c.letterSpacing = `${W * .012}px`; c.fillStyle = '#fff'; c.fillText(sub, W * .07, y0 + hh * .86); c.restore();
}
function drawMark(c) { c.save(); c.font = `700 ${W * .03}px ${FONT}`; c.letterSpacing = `${W * .006}px`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.globalAlpha = .82; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = W * .008;
  c.fillStyle = '#f2efe6'; c.fillText('ILMUWAN', W * .04, H * .047); const w = c.measureText('ILMUWAN ').width; c.fillStyle = '#ffbe2e'; c.fillText('MUDA', W * .04 + w, H * .047); c.restore(); }
function drawTag(c, t, a0, a1, top, sub) {
  if (t < a0 || t > a1) return; const kin = EASE.out(clamp((t - a0) / .3)), kout = EASE.in(clamp((t - (a1 - .3)) / .3)); const dx = -W * 1.0 * (1 - kin) - W * 1.0 * kout;
  c.save(); c.translate(dx, 0); const x0 = 0, y0 = H * .105, w = W * .86, h = W * .17, sk = W * .02;
  c.fillStyle = 'rgba(12,8,20,.92)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(w, y0 - sk); c.lineTo(w, y0 - sk + h); c.lineTo(x0, y0 + h); c.closePath(); c.fill();
  c.fillStyle = '#ffbe2e'; c.beginPath(); c.moveTo(x0, y0 + h - W * .008); c.lineTo(w, y0 - sk + h - W * .008); c.lineTo(w, y0 - sk + h + W * .004); c.lineTo(x0, y0 + h + W * .004); c.closePath(); c.fill();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `700 ${W * .075}px ${FONT}`; c.letterSpacing = `${W * .006}px`; c.fillStyle = '#ffbe2e'; c.fillText(top, W * .05, y0 + h * .52);
  c.font = `700 ${W * .046}px ${FONT}`; c.letterSpacing = `${W * .01}px`; c.fillStyle = '#fff'; c.fillText(sub, W * .05, y0 + h * .88); c.restore();
}
function drawEnd(c, t) {
  if (t < 126.85) return; const k = EASE.out(clamp((t - 126.85) / .4));
  c.save(); c.fillStyle = 'rgba(7,4,10,.55)'; c.globalAlpha = k; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.translate(W / 2, H * .45); c.scale(lerp(1.3, 1, k), lerp(1.3, 1, k)); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 ${W * .125}px Oswald, "DejaVu Sans Condensed", sans-serif`; c.fillStyle = '#fff'; c.shadowColor = '#5fe8d8'; c.shadowBlur = W * .06; c.fillText('BERSAMBUNG', 0, 0);
  c.font = `700 ${W * .045}px Oswald, "DejaVu Sans Condensed", sans-serif`; c.shadowBlur = W * .02; c.fillStyle = '#5fe8d8'; c.fillText('EPISODE 2  ·  CARA PULANG', 0, W * .13); c.restore();
}
const TAGS = [[29.4, 32.6, 'RINTANGAN 1', 'KAKI BRACHIOSAURUS'], [38.5, 41.7, 'RINTANGAN 2', 'PTERANODON'], [71.5, 74.8, 'RINTANGAN 3', 'TIGA RAPTOR'], [86.5, 89.8, 'RINTANGAN 4', 'LEMBAH T. REX']];
function drawOverlay(c, t) { drawMark(c); TAGS.forEach(g => drawTag(c, t, ...g)); drawSubtitle(c, t); drawEnd(c, t); }
const flashAt = t => { let a = 0; for (const [t0, dur, amp] of FLASHES) { const u = (t - t0) / dur; if (u >= 0 && u < 1) a = Math.max(a, amp * Math.pow(1 - u, 1.6)); } if (t >= 119.4 && t < 121.0) a = Math.max(a, 1 - sstep(120.2, 121.0, t)); if (t >= 14.0 && t < 14.6) a = Math.max(a, 1); return a; };
const shakeAt = t => { let a = 0; for (const [t0, dur, amp] of SHAKES) { const u = (t - t0) / dur; if (u >= 0 && u <= 1) a += amp * (1 - u) * (1 - u); } return a; };
const rimV = new THREE.Vector3(), rt = new THREE.Vector3(), fw = new THREE.Vector3();
const PREV = { id: null };
async function renderAt(t, noOv) {
  t = clamp(t, 0, DUR); const S = shotAt(t), u = t - S.a;
  hideAll(); clipRafi(null); R.parts.armR.hg.scale.setScalar(HG0); toHand(); TUBE.scale.setScalar(1); scene.add(TUBE); toHand(); PAPERS.forEach(m => { m.visible = false; scene.add(m); m.scale.setScalar(1); }); CLKM.visible = false; RINGS.forEach(m => m.visible = false); ringN = 0; ptN = 0;
  // kamera = kamera Blender shot ini
  const C = S.plate ? CAMS[S.plate] : { pos: [0, 1.3, 3.2], tgt: [0, 1.15, 0], fov: 38 };
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.tgt); camera.fov = C.fov; camera.near = .05; camera.far = 400; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (S.plate) { const p = await loadPlate(S.plate); usePlate(p, 1); scene.background = new THREE.Color(0); } else { PLATE.mesh.visible = false; scene.background = new THREE.Color(S.id === 's32' ? 0xffffff : 0x031214); }
  fillP.intensity = 0; fillB.intensity = 0; KEYSTAT.r = 4; const lpn = CH[S.id](t, u, S) || 'out'; const L = LP[lpn];
  // cahaya fokus: satu spotlight hangat mengikuti subjek + cahaya pinggir dingin
  camera.getWorldDirection(fw); fw.y = 0; fw.normalize(); rt.set(fw.z, 0, -fw.x);
  const dist = 6.5; key.position.copy(KEYP).addScaledVector(rt, -2.0).addScaledVector(fw, -dist * .55).add(V3(0, dist * .8, 0)); key.target.position.copy(KEYP); key.target.updateMatrixWorld();
  key.angle = clamp(Math.atan(KEYSTAT.r * .9 / dist), .22, .7); key.intensity = L.key; key.distance = 40;
  rim.position.copy(KEYP).addScaledVector(rt, 1.8).addScaledVector(fw, 3.5).add(V3(0, 3.2, 0)); rim.target.position.copy(KEYP); rim.target.updateMatrixWorld(); rim.intensity = L.rim;
  hemi.intensity = L.hemi; renderer.toneMappingExposure = L.exp; bloom.strength = L.bloom; bloom.threshold = 1.3; bloom.radius = .55; FX.uVig.value = L.vig;
  if (S.plate) setKeyPool(KEYP, KEYSTAT.r * 1.5, L.dim, L.boost);
  flushPts(); const fl = flashAt(t); FX.uFlash.value = fl * .9;
  // 2D kamera (dorong, getar)
  const k = clamp(u / (S.b - S.a)), z = lerp(S.z0, S.z1, EASE.io(k)), sh = shakeAt(t); const q = t * 38;
  FX.uCam.value.set(z * (1 + sh * .01), noise1(t * .45) * .004 + noise1(q) * sh * .006, noise1(t * .4 + 7) * .004 + noise1(q + 30) * sh * .008, (noise1(t * .35 + 3) * .004 + noise1(q + 60) * sh * .008));
  const vp = curVP(); FX.uInvVP.value.copy(vp).invert(); FX.uPrevVP.value.copy(vp); FX.uMB.value = 0;
  FX.uFocus.value = Math.max(.5, camera.position.distanceTo(KEYP)); FX.uAper.value = S.dof ?? .014; FX.uGrain.value = (t * 61.7) % 10; FX.uFade.value = 0; FX.uOL.value = 0; FX.uAber.value = fl > .05 ? fl * .01 : 0;
  FX.uTint.value.set(1, 1, 1);
  composer.render();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(glCanvas, 0, 0, W, H);
  if (!noOv) drawOverlay(ctx, t);
  return t;
}
window.__chunks = () => CHUNKS.map(c => [+c.a.toFixed(2), +c.b.toFixed(2), c.ws.map(w => w.w).join(' ')]);
window.renderOverlay = (t) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H); drawOverlay(ctx, t); return out.toDataURL('image/png'); };
window.renderAt = renderAt; window.__studio = { SHOTS, CAMS, RIG, R, SZ, CH };
await document.fonts.load('700 40px Oswald'); await document.fonts.ready;
window.__ready = true;
