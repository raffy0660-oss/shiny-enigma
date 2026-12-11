/* ================= AKTING: Rafi 3D (chibi) — pose kunci per narasi, properti pegang, ekspresi, lip-sync ================= */
const R = makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }); scene.add(R.group);
/* outline karakter: tebal & hitam pekat (benda lain pakai garis tipis dari post-process) */
R.group.traverse(o => { const m = o.material; if (m && m.uniforms && m.uniforms.thk) { m.uniforms.thk.value = .0078; m.uniforms.col.value.set(0x000000); } });
R.group.traverse(o => { if (o.isMesh) o.castShadow = !(o.material && o.material.isShaderMaterial); });
const P0 = { fwd: 3, lean: 0, twist: 0, tilt: 0, nod: 3, turn: 0, bob: 0, squash: 1, aL: [4, 0, 5], eL: 12, aR: [4, 0, -5], eR: 12, lL: [0, 0], lR: [0, 0], hands: 1 };
const mixV = (a, b, k) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], k)) : lerp(a, b, k);
const mixP = (a, b, k) => { const o = {}; for (const key in P0) o[key] = mixV(a[key] ?? P0[key], b[key] ?? P0[key], k); return o; };
const addP = (a, b) => { const o = { ...a }; for (const key in b) o[key] = Array.isArray(a[key]) ? a[key].map((x, i) => x + b[key][i]) : (a[key] ?? 0) + b[key]; return o; };
const PO = {
  idle: {},
  slump: { bob: -.36, lL: [-90, 95], lR: [-75, 85], fwd: 22, nod: 20, tilt: 6, aL: [-15, 0, 12], eL: 35, aR: [-25, 0, -10], eR: 45 },
  slumpHand: { bob: -.36, lL: [-90, 95], lR: [-75, 85], fwd: 24, nod: 24, tilt: 8, aL: [-15, 0, 12], eL: 35, aR: [-65, 0, -8], eR: 118 },
  slumpLook: { bob: -.36, lL: [-90, 95], lR: [-75, 85], fwd: 16, nod: 4, tilt: -6, turn: 34, aL: [-10, 0, 12], eL: 30, aR: [-30, 0, -12], eR: 40 },
  slumpShrug: { bob: -.36, lL: [-90, 95], lR: [-75, 85], fwd: 10, nod: 2, tilt: -8, aL: [-35, 0, 40], eL: 55, aR: [-45, 0, -35], eR: 60 },
  tubeUp: { fwd: 2, nod: -5, tilt: -3, aR: [-70, 0, -8], eR: 82, aL: [-18, 0, 14], eL: 32 },
  tubeLow: { fwd: 4, nod: 6, aR: [-35, 0, -8], eR: 70, aL: [-12, 0, 12], eL: 30 },
  work: { fwd: 14, nod: 20, aL: [-52, -6, 10], eL: 48, aR: [-52, 6, -10], eR: 48 },
  workL: { fwd: 14, nod: 20, aL: [-60, -8, 6], eL: 30, aR: [-42, 6, -14], eR: 62 },
  shrug: { fwd: 0, nod: -4, tilt: 9, aL: [-32, 0, 38], eL: 62, aR: [-36, 0, -38], eR: 62 },
  pour: { fwd: 10, nod: 14, aR: [-96, 0, -4], eR: 46, aL: [-20, 0, 14], eL: 36 },
  watch: { fwd: 16, nod: 18, aL: [-25, 0, 12], eL: 40, aR: [-25, 0, -12], eR: 40 },
  recoil: { fwd: -12, nod: -8, tilt: -5, aL: [-60, 0, 30], eL: 70, aR: [-70, 0, -28], eR: 75, lL: [6, 4], lR: [-10, 12] },
  fall: { bob: -.40, lL: [-100, 95], lR: [-40, 40], fwd: -28, nod: -12, tilt: 10, aL: [-30, 0, 40], eL: 20, aR: [-20, 0, -45], eR: 25 },
  rise: { bob: -.18, lL: [-45, 70], lR: [-30, 50], fwd: 18, nod: 6, aL: [-30, 0, 18], eL: 28, aR: [-30, 0, -18], eR: 28 },
  read: { fwd: 12, nod: 24, aL: [-55, 12, 10], eL: 80, aR: [-55, -12, -10], eR: 80 },
  gasp: { fwd: -6, nod: -8, aL: [-55, 10, 14], eL: 100, aR: [-60, -10, -14], eR: 104 },
  earGrab: { fwd: 0, nod: -4, tilt: 5, aR: [-100, 0, -5], eR: 60, aL: [-14, 0, 14], eL: 30 },
  point: { fwd: 8, nod: 12, aR: [-85, -8, -5], eR: 6, aL: [-12, 0, 12], eL: 30 },
  awe: { fwd: -6, nod: -10, aL: [-50, 0, 20], eL: 115, aR: [-55, 0, -20], eR: 118 },
  write: { fwd: 16, nod: 26, aL: [-48, 0, 14], eL: 88, aR: [-50, 0, -10], eR: 92 },
  send: { fwd: 6, nod: 6, aL: [-95, 0, 10], eL: 60, aR: [-30, 0, -12], eR: 40 },
  cheer: { fwd: 0, nod: -8, tilt: -6, aR: [-78, 0, -8], eR: 72, aL: [-10, 0, 14], eL: 30 },
};
// BODY: [t, pose, {x,z, face(yaw derajat), d(detik transisi), fx(t)->tambahan pose, walk}]; pose bertahan sampai key berikutnya
const STAND = [.5, .25], DOOR = [2.0, 1.5];
const BODY = [
  [0.0, 'slumpHand', { x: .2, z: 1.1, face: 18, d: .01 }],
  [1.1, 'slump', { d: .6 }],
  [1.9, 'slumpLook', { d: .7 }],
  [3.0, 'slump', { d: .6 }],
  [3.96, 'slumpShrug', { d: .35 }],
  [5.4, 'slump', { d: .3 }],
  [5.54, 'slumpShrug', { d: .25 }],
  [6.2, 'idle', { x: DOOR[0], z: DOOR[1], face: -70, d: .01 }],
  [7.6, 'tubeLow', { x: STAND[0], z: STAND[1], face: 120, d: 1.7, walk: 1 }],
  [9.1, 'tubeUp', { face: 22, d: .7 }],
  [11.0, 'tubeUp', { d: .5 }],
  [11.93, 'tubeUp', { face: 14, d: .2 }],
  [14.57, 'work', { x: .55, z: .25, face: 178, d: .5 }],
  [19.04, 'shrug', { face: 165, d: .35 }],
  [20.5, 'pour', { x: .62, z: .24, face: 178, d: .55 }],
  [23.67, 'watch', { x: .5, z: .3, face: 178, d: .45 }],
  [27.3, 'recoil', { x: .45, z: .6, face: 170, d: .22 }],
  [29.0, 'fall', { x: .35, z: 1.2, face: 160, d: .35 }],
  [31.2, 'rise', { d: .9 }],
  [33.0, 'read', { x: -.45, z: .3, face: 175, d: 1.0, walk: 1 }],
  [37.55, 'gasp', { face: 172, d: .35 }],
  [39.95, 'earGrab', { x: .45, z: .3, face: 172, d: .5, walk: 1 }],
  [42.3, 'pour', { d: .4 }],
  [43.4, 'watch', { d: .5 }],
  [44.84, 'watch', { face: 178, d: .6 }],
  [50.0, 'point', { x: .45, z: .3, d: .7 }],
  [54.34, 'awe', { face: 170, d: .5 }],
  [57.2, 'write', { x: -.45, z: .3, face: 175, d: .9, walk: 1 }],
  [60.6, 'send', { x: .45, z: .3, face: 178, d: .7, walk: 1 }],
  [62.69, 'watch', { d: .6 }],
  [67.18, 'cheer', { x: .5, z: .35, face: 195, d: .6 }],
];
const ease3 = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const BODYOF = (t) => { let i = BODY.length - 1; while (i > 0 && t < BODY[i][0]) i--; return i; };
const _pose = new THREE.Vector3();
function bodyAt(t) {
  const i = BODYOF(t), K = BODY[i], pr = BODY[Math.max(0, i - 1)];
  // posisi/arah: ambil nilai terakhir yang didefinisikan sampai key ini
  const hist = (idx, f) => { for (let j = idx; j >= 0; j--) if (BODY[j][2][f] !== undefined) return BODY[j][2][f]; return 0; };
  const at = (f) => { const cur = hist(i, f), prev = hist(i - 1 < 0 ? 0 : i - 1, f); if (BODY[i][2][f] === undefined) return cur; const k = ease3((t - K[0]) / (K[2].d ?? .4)); return lerp(prev, cur, i === 0 ? 1 : k); };
  const k = ease3((t - K[0]) / (K[2].d ?? .4));
  const a = PO[pr[1]], b = PO[K[1]];
  let p = mixP(i === 0 ? b : a, b, i === 0 ? 1 : k);
  // berjalan: ayun kaki selama transisi key dgn walk
  let walk = 0; if (K[2].walk && t - K[0] < (K[2].d ?? .4)) walk = Math.sin(clamp((t - K[0]) / (K[2].d ?? .4)) * Math.PI);
  const ph = t * 7.5, sw = walk * 28;
  p.lL = [p.lL[0] + Math.sin(ph) * sw, p.lL[1] + Math.max(0, -Math.sin(ph)) * sw * .9]; p.lR = [p.lR[0] - Math.sin(ph) * sw, p.lR[1] + Math.max(0, Math.sin(ph)) * sw * .9];
  const hop = Math.abs(Math.sin(ph)) * .02 * walk;
  return { p, x: at('x'), z: at('z'), face: at('face'), hop, walk };
}
/* ---------- properti pegang ---------- */
const TUBE = new THREE.Group(); const TUBEPT = new THREE.PointLight(0x6dffe8, 0, 2.2, 2); {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .3, 16), M.glass); g.renderOrder = 4; TUBE.add(g);
  const bt = new THREE.Mesh(new THREE.SphereGeometry(.021, 16, 10), M.glass); bt.position.y = -.15; TUBE.add(bt);
  const liqM = new THREE.MeshStandardMaterial({ color: 0x28d9c6, emissive: 0x28d9c6, emissiveIntensity: 1.3, roughness: .3 }); TUBE.userData.liq = liqM;
  const lq = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .2, 14), liqM); lq.position.y = -.05; TUBE.add(lq); TUBE.userData.lq = lq;
  const lb = new THREE.Mesh(new THREE.SphereGeometry(.017, 12, 8), liqM); lb.position.y = -.15; TUBE.add(lb);
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(.019, .016, .03, 12), std(0x8a5a30)); cork.position.y = .155; TUBE.add(cork);
  TUBE.position.set(0, -.06, .0); TUBE.rotation.set(0, 0, 0); TUBE.add(TUBEPT); TUBEPT.position.y = -.05;
  R.parts.armR.hg.add(TUBE); TUBE.visible = false; }
const PAPERH = new THREE.Mesh(new THREE.PlaneGeometry(.27, .19), new THREE.MeshStandardMaterial({ color: 0xf4ead0, roughness: .9, side: THREE.DoubleSide, map: null })); PAPERH.visible = false; PAPERH.position.set(.01, -.05, .06); PAPERH.rotation.set(-.5, 0, 0); R.parts.armL.hg.add(PAPERH);
/* ---------- ekspresi ---------- */
const EXPR = {
  dazed:   { lid: .62, browL: -.2, browR: -.1, browTilt: .6, gx: -.1, gy: -.5, smirk: 0, shape: 'frown', blush: .1, soot: 1 },
  sheep:   { lid: .25, browL: .55, browR: .5, browTilt: .5, gx: .2, gy: 0, smirk: .2, shape: 'smile', blush: .35, soot: 1 },
  smirk:   { lid: .3, browL: .55, browR: -.15, browTilt: .1, gx: .12, gy: -.05, smirk: .8, shape: 'flat', blush: .25, soot: 0 },
  proud:   { lid: .2, browL: .45, browR: .35, browTilt: .2, gx: .1, gy: .1, smirk: .6, shape: 'smile', blush: .35, soot: 0 },
  focus:   { lid: .5, browL: .1, browR: .1, browTilt: .9, gx: 0, gy: -.35, smirk: 0, shape: 'flat', blush: .15, soot: 0 },
  uneasy:  { lid: .15, browL: .7, browR: .4, browTilt: .8, gx: .15, gy: -.15, smirk: 0, shape: 'frown', blush: .1, soot: 0 },
  shock:   { lid: -.25, browL: 1, browR: 1, browTilt: .3, gx: 0, gy: 0, smirk: 0, shape: 'o', blush: .05, soot: .5, mouth: .7 },
  puzzled: { lid: .2, browL: .9, browR: -.5, browTilt: .2, gx: -.1, gy: -.3, smirk: 0, shape: 'flat', blush: .15, soot: .3 },
  awe:     { lid: -.15, browL: .8, browR: .8, browTilt: .1, gx: .0, gy: -.1, smirk: 0, shape: 'o', blush: .4, soot: 0, mouth: .3 },
  grin:    { lid: .1, browL: .7, browR: .5, browTilt: .1, gx: .1, gy: .05, smirk: .8, shape: 'smile', blush: .45, soot: 0 },
};
const FACE = [[0, 'dazed'], [1.9, 'uneasy'], [3.0, 'dazed'], [3.96, 'sheep'], [6.1, 'smirk'], [9.1, 'proud'], [11.93, 'smirk'], [14.57, 'focus'], [19.04, 'smirk'], [20.5, 'focus'], [23.67, 'uneasy'], [27.3, 'shock'], [29.0, 'shock'], [31.2, 'dazed'], [34.0, 'puzzled'], [37.85, 'shock'], [39.95, 'focus'], [43.94, 'puzzled'], [46.0, 'puzzled'], [50.28, 'focus'], [54.34, 'awe'], [56.8, 'proud'], [57.4, 'focus'], [62.69, 'awe'], [67.18, 'grin']];
const EKEYS = ['lid', 'browL', 'browR', 'browTilt', 'gx', 'gy', 'smirk', 'blush', 'soot'];
function faceAt(t) {
  let i = FACE.length - 1; while (i > 0 && t < FACE[i][0]) i--; const cur = EXPR[FACE[i][1]], pre = EXPR[FACE[Math.max(0, i - 1)][1]]; const k = i === 0 ? 1 : ease3((t - FACE[i][0]) / .35);
  const o = {}; for (const key of EKEYS) o[key] = lerp(pre[key], cur[key], k); o.shape = k > .5 ? cur.shape : pre.shape;
  o.mouth = lerp(pre.mouth || 0, cur.mouth || 0, k);
  // kedip
  const bp = (t * 1 + 1.3) % 3.4; o.blink = bp < .13 ? Math.sin(bp / .13 * Math.PI) : 0;
  // gerak mata kecil
  o.gx += noise1(t * .8) * .25; o.gy += noise1(t * .7 + 5) * .15;
  // lip-sync di dialog
  if (inDialog(t)) { const m = mouthAt(t); if (m > .05) { o.mouth = Math.max(o.mouth, m); if (o.shape === 'o') o.shape = 'o'; else o.shape = 'flat'; } }
  return o;
}
let _faceKey = '';
function applyFace(o) { const key = EKEYS.map(k => o[k].toFixed(2)).join() + o.shape + o.mouth.toFixed(1) + o.blink.toFixed(1); if (key === _faceKey) return; _faceKey = key; R.paintFace(o); }
