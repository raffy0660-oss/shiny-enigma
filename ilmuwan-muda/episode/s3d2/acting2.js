/* ================= AKTING EP2: Rafi + kreatur Rafi-style, pose, ekspresi, properti ================= */
const R = makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }); scene.add(R.group);
R.group.traverse(o => { const m = o.material; if (m && m.uniforms && m.uniforms.thk) { m.uniforms.thk.value = .0078; m.uniforms.col.value.set(0x000000); } });
R.group.traverse(o => { if (o.isMesh) o.castShadow = !(o.material && o.material.isShaderMaterial); });
const HULLS = []; R.group.traverse(o => { if (o.isMesh && o.material && o.material.isShaderMaterial) HULLS.push(o); });
const ease3 = k => { k = clamp(k); return k * k * (3 - 2 * k); };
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
Object.assign(PO, {
  run:   { fwd: 26, nod: 14, aL: [40, 0, 8], eL: 85, aR: [-45, 0, -8], eR: 85 },
  hang:  { fwd: -8, nod: 4, bob: 0, lL: [10, 14], lR: [-6, 30], aL: [-170, 0, 22], eL: 4, aR: [-165, 0, -22], eR: 6 },
  flail: { fwd: -4, nod: -6, lL: [30, 40], lR: [-24, 55], aL: [-120, 0, 70], eL: 30, aR: [-130, 0, -75], eR: 24 },
  freeze:{ fwd: -2, nod: -3, aL: [-6, 0, 16], eL: 12, aR: [-6, 0, -16], eR: 12 },
  crouch:{ bob: -.3, lL: [-80, 90], lR: [-75, 85], fwd: 14, nod: 6, aL: [-20, 0, 16], eL: 30, aR: [-20, 0, -16], eR: 30 },
  reach: { fwd: 10, nod: 6, aL: [-100, 0, 4], eL: 6, aR: [-35, 0, -14], eR: 30 },
  touch: { fwd: 12, nod: 8, aR: [-96, 0, -8], eR: 6, aL: [-20, 0, 14], eL: 32 },
  dive:  { fwd: 30, nod: 10, bob: .1, lL: [20, 30], lR: [-10, 40], aL: [-165, 0, 12], eL: 6, aR: [-165, 0, -12], eR: 6 },
  sprawl:{ bob: -.6, lL: [-95, 20], lR: [-70, 5], fwd: -18, nod: -10, aL: [-20, 0, 70], eL: 10, aR: [-30, 0, -60], eR: 20 },
  wave:  { fwd: 4, nod: 4, aR: [-150, 0, -10], eR: 40, aL: [-10, 0, 14], eL: 30 },
  lookUp:{ fwd: -4, nod: -22, aL: [-8, 0, 14], eL: 16, aR: [-8, 0, -14], eR: 16 },
});
EXPR.scared = { lid: -.2, browL: .9, browR: .9, browTilt: .7, gx: 0, gy: .05, smirk: 0, shape: 'o', blush: .08, soot: 0, mouth: .5 };
EXPR.deadpan = { lid: .45, browL: .0, browR: .0, browTilt: .3, gx: .1, gy: -.05, smirk: 0, shape: 'flat', blush: .1, soot: 0 };
EXPR.glee = { lid: .1, browL: .8, browR: .8, browTilt: .1, gx: .1, gy: .1, smirk: .9, shape: 'smile', blush: .5, soot: 0, mouth: .2 };
const EKEYS = ['lid', 'browL', 'browR', 'browTilt', 'gx', 'gy', 'smirk', 'blush', 'soot'];
let _faceKey = '';
function setFace(name, t, speak = 0, extra) {
  const o = {}; const e = EXPR[name]; for (const k of EKEYS) o[k] = e[k]; o.shape = e.shape; o.mouth = e.mouth || 0;
  if (extra) Object.assign(o, extra);
  const bp = (t * 1 + 1.3) % 3.4; o.blink = bp < .13 ? Math.sin(bp / .13 * Math.PI) : 0;
  o.gx += noise1(t * .8) * .22; o.gy += noise1(t * .7 + 5) * .12;
  if (speak > .05) { o.mouth = Math.max(o.mouth, speak); if (o.shape !== 'o') o.shape = 'flat'; }
  const key = EKEYS.map(k => o[k].toFixed(2)).join() + o.shape + o.mouth.toFixed(1) + o.blink.toFixed(1); if (key === _faceKey) return; _faceKey = key; R.paintFace(o);
}
/* Rafi: pose (nama atau objek) + posisi + jalan */
function rafiAt(x, z, yaw, pose, o = {}) {
  const p0 = typeof pose === 'string' ? PO[pose] : pose; let p = mixP(P0, p0, 1);
  if (o.mix) p = mixP(p, PO[o.mix[0]], o.mix[1]);
  if (o.add) p = addP(p, o.add);
  const w = o.walk || 0, ph = (o.t || 0) * (o.run ? 11 : 7.5), sw = w * (o.run ? 40 : 28);
  p.lL = [p.lL[0] + Math.sin(ph) * sw, p.lL[1] + Math.max(0, -Math.sin(ph)) * sw * .9]; p.lR = [p.lR[0] - Math.sin(ph) * sw, p.lR[1] + Math.max(0, Math.sin(ph)) * sw * .9];
  if (o.run) { p.aL = [p.aL[0] + Math.sin(ph) * 50 * w, p.aL[1], p.aL[2]]; p.aR = [p.aR[0] - Math.sin(ph) * 50 * w, p.aR[1], p.aR[2]]; }
  R.setPose(p); R.group.position.set(x, (o.y || 0) + Math.abs(Math.sin(ph)) * .03 * w * (o.run ? 2 : 1), z); R.group.rotation.set(o.pitch || 0, yaw * D, o.roll || 0); R.group.scale.setScalar(o.s || 1);
  R.group.visible = true; R.group.updateMatrixWorld(true);
}
/* tabung + tetes */
const TUBE = new THREE.Group(); const TUBEPT = new THREE.PointLight(0x6dffe8, 0, 6, 2); {
  const gl = new THREE.MeshPhysicalMaterial({ color: 0xcfeeea, transmission: .9, roughness: .05, thickness: .02, ior: 1.4, transparent: true, opacity: .35 });
  const g = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .3, 16), gl); g.renderOrder = 4; TUBE.add(g);
  const bt = new THREE.Mesh(new THREE.SphereGeometry(.021, 16, 10), gl); bt.position.y = -.15; TUBE.add(bt);
  const liqM = new THREE.MeshStandardMaterial({ color: 0x28d9c6, emissive: 0x28d9c6, emissiveIntensity: 1.6, roughness: .3 }); TUBE.userData.liq = liqM;
  const lq = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .2, 14), liqM); lq.position.y = -.05; TUBE.add(lq);
  const lb = new THREE.Mesh(new THREE.SphereGeometry(.017, 12, 8), liqM); lb.position.y = -.15; TUBE.add(lb);
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(.019, .016, .03, 12), new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: .8 })); cork.position.y = .155; TUBE.add(cork);
  TUBE.position.set(0, -.06, 0); TUBE.add(TUBEPT); TUBEPT.position.y = -.05; R.parts.armR.hg.add(TUBE); TUBE.visible = false;
}
const DROPS = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7dfff0).multiplyScalar(2.2), toneMapped: false })); m.visible = false; scene.add(m); return m; });
function tubeState(on, glow) { TUBE.visible = on; TUBE.userData.liq.emissiveIntensity = 1.2 + glow * 4; TUBEPT.intensity = on ? .05 + glow * .5 : 0; }
function dropsAt(n, t, base) { DROPS.forEach((d, i) => { d.visible = i < n; if (!d.visible) return; const a = t * 2 + i * 2.09; d.position.set(base.x + Math.cos(a) * .09, base.y + .05 + i * .035 + Math.sin(t * 3 + i) * .01, base.z + Math.sin(a) * .09); }); }
/* ---- kreatur ---- */
const RIG = {};
function sizeTo(g, h) { g.scale.setScalar(1); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); const k = h / (b.max.y - Math.min(b.min.y, 0)); g.scale.setScalar(k); return k; }
RIG.tri = makeTriBaby(THREE, { style: 'rafi', eyeSize: 2.4 }); scene.add(RIG.tri.group);
RIG.br = makeBrachio(THREE, { scale: 1 }); scene.add(RIG.br.group);
RIG.pt = makePtera(THREE, {}); scene.add(RIG.pt.group);
RIG.rp = [0, 1, 2].map(i => { const r = makeRaptor(THREE, { eyeSize: 3.0 }); scene.add(r.group); return r; });
RIG.rex = makeRex(THREE, { style: 'rafi', headScale: 1.25, eyeSize: 2.6, C: { back: 0x4f4127, side: 0x8c7448, belly: 0xdcc69a, stripe: 0x33291a, face: 0x8c7448, lip: 0x4a3520, mouth: 0x8e3a38, gum: 0xa85550 } }); scene.add(RIG.rex.group);
const SZ = { tri: sizeTo(RIG.tri.group, .95), br: sizeTo(RIG.br.group, 8.5), pt: 1, rp: RIG.rp.map(r => sizeTo(r.group, 1.35)), rex: sizeTo(RIG.rex.group, 5.6) };
RIG.pt.group.scale.setScalar(1.2);
function hideAll() { R.group.visible = false; RIG.tri.group.visible = RIG.br.group.visible = RIG.pt.group.visible = RIG.rex.group.visible = false; RIG.rp.forEach(r => r.group.visible = false); TUBE.visible = false; DROPS.forEach(d => d.visible = false); }
function put(a, x, z, yaw, y = 0, s) { a.group.position.set(x, y, z); a.group.rotation.y = yaw * D; if (s) a.group.scale.setScalar(s); a.group.visible = true; }
