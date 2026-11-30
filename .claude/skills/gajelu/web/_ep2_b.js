
// ================= EP2 shared: scene registry, captions, speakers, camera, overlay FX, actor helpers =================
const SCENES = [];
const scn = (o) => { SCENES.push(o); return o; };
const sceneAt = (t) => { let s = SCENES[0]; for (const x of SCENES) if (x.t0 <= t + 1e-6) s = x; return s; };     // no gaps: last scene that has started
const segAt = (S, t) => { let s = S.segs[0]; for (const x of S.segs) if (x.t0 <= t + 1e-6) s = x; return s; };
const OFF = { L: V3(300, 0, 0), B: V3(300 - 3.5 - 3.2, 0, 0), K: V3(330, 0, 0) };    // room origins

// ---- who speaks when (caption pill + which mouth moves) ----
const COL = { SATRIA: '#5fe0c8', BAPAK: '#ffb347', BUDI: '#c79bff' };
const SPK = [[0, 8.3, 'SATRIA'], [6.2, 7.4, 'BAPAK'], [7.4, 72.4, 'SATRIA'], [72.4, 75.6, 'BUDI'], [75.6, 79.6, 'SATRIA'], [79.6, 82.0, 'BUDI'], [82.0, 91.6, 'SATRIA'], [91.6, 94.2, 'BUDI'],
  [94.2, 108.0, 'SATRIA'], [108.0, 109.2, 'BUDI'], [109.2, 111.3, 'SATRIA'], [111.3, 114.1, 'BUDI'], [114.1, 120, 'SATRIA']];
const spkAt = (t) => { let s = SPK[0]; for (const x of SPK) if (t >= x[0]) s = x; return s[2]; };    // later entries win (BAPAK overrides the first block)
// ---- captions from the transcript (3 words per line, break on punctuation or a pause); Oswald caps, coloured speaker pill ----
const CAPS = (() => { const caps = []; let cur = null;
  for (let i = 0; i < VW.length; i++) { const [a, b, tx] = VW[i]; const prevEnd = i ? VW[i - 1][1] : 0;
    if (!cur || cur.n >= 3 || a - prevEnd > 0.6 || /[.?!,]$/.test(cur.words[cur.words.length - 1])) { cur = { t0: a, words: [], n: 0, end: b }; caps.push(cur); }
    cur.words.push(tx); cur.n++; cur.end = b; }
  for (let i = 0; i < caps.length; i++) { const nx = caps[i + 1]; caps[i].text = caps[i].words.join(' ').toUpperCase().replace(/,$/, ''); caps[i].t1 = nx && nx.t0 - caps[i].end < 0.5 ? nx.t0 : caps[i].end + 0.35; }
  for (const c of caps) { if (c.t0 > 6.2 && c.t0 < 7.2) { c.text = 'CARI SENDIRIIIII!!'; c.big = true; } if (c.text.startsWith('PAK!')) c.big = true; if (c.text.startsWith('LAH, BUDI') ) c.big = true; }
  return caps; })();
globalThis.CAPS = CAPS;

// ---- camera: segment keys through camtrack.js, plus gentle shake (< 6 Hz only: 24 fps Nyquist) ----
const shk = (t, a, f = 1) => V3(Math.sin(t * 17 * f) * a + Math.sin(t * 29 * f + 1) * a * 0.5, Math.sin(t * 13 * f + 2) * a + Math.sin(t * 31 * f) * a * 0.4, 0);   // sums of slow sines
function camera(t, S) {
  const sg = segAt(S, t); const keys = typeof sg.keys === 'function' ? (sg._k = sg._k || sg.keys()) : sg.keys;     // keys may be a function (evaluated once, after setup, so it can read actor positions)
  const c = applyCamera(cam, keys, t);
  if (Q.get('cam')) { const v = Q.get('cam').split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 45; cam.updateProjectionMatrix(); }
  const sa = sg.shake ? sg.shake(t) : 0; if (sa) { const o = shk(t, sa); cam.position.add(o); cam.rotateZ(o.y * 0.6); }
  const d = cam.position.distanceTo(c.tgt);
  WORLD.focus(c.tgt.x, c.tgt.z, 9);
  dof.uniforms.focus.value = d; const dv = typeof sg.dof === 'function' ? sg.dof(t) : sg.dof; dof.uniforms.aperture.value = Q.get('cam') ? 0 : (dv ?? (d < 3.2 ? 0.0045 : 0.0016)); if (sg.focus) dof.uniforms.focus.value = sg.focus(t, d);
  return c;
}
// ---- lighting mode: kampung afternoon vs warm interiors ----
const HEMI = []; scene.traverse((o) => { if (o.isHemisphereLight) HEMI.push([o, o.intensity]); });
const SUN0 = WORLD.sun.intensity;
function lighting(indoor) { WORLD.sun.intensity = SUN0 * (indoor ? 0.18 : 1); for (const [h, i] of HEMI) h.intensity = i * (indoor ? 0.5 : 1); }

// ---- small utils ----
const lerp = (a, b, u) => a + (b - a) * u, mix3 = (a, b, u) => a.clone().lerp(b, u);
const eio = (a, b, t) => { const x = ss(a, b, t); return x; };
const pulse = (a, b, t) => ss(a, a + 0.12, t) * (1 - ss(b - 0.12, b, t));
const blinkAt = (t, seed = 0) => (((t + seed * 1.7) % 3.1) < 0.14 ? 1 : 0);
const yawFrom = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const PROPS = []; const prop = (m, parent = scene) => { parent.add(m); m.visible = false; PROPS.push(m); return m; };
const hideAll = () => { for (const m of PROPS) m.visible = false; for (const C of CAST) C.root.visible = C.blob.visible = false; if (CAT) CAT.root.visible = false; if (VARIO) VARIO.root.visible = false; FISH.root.visible = false; hideFx(); };
function place(C, P, yaw = 0) { resetPose(C); C.root.visible = C.blob.visible = true; C.root.position.copy(P); C.root.rotation.set(0, yaw, 0); C.root.updateMatrixWorld(true); return C; }
const play = (C, name, t, o = {}) => clipPose(C, MOTIONS, name, t, o);        // Mawar motion library clip on any character
// speaking: mouth opens with the VO of THIS speaker, head makes a micro move per word (speakHead); `face` = any setFace() fields
const talking = (t, who) => spkAt(t) === who && (VW.some(([a, b]) => t >= a - 0.02 && t <= b + 0.08) || env(t) > 0.15);
function say(C, t, who, face = {}) { const on = talking(t, who); C.setFace({ ...face, open: on ? Math.min(0.95, talk(t, 1.2)) : (face.open || 0), blink: face.blink ?? blinkAt(t, face.seed || 0) });
  if (on) speakHead(C, t, face.headAmt ?? 1, face.seed || 0); return on; }

// ================= OVERLAY FX (2D, drawn over the 3D frame in screen space) =================
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
const toScreen = (v) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; };
const OVER = [];                                           // per-frame overlay draw calls registered by scenes
const overlay = (fn) => OVER.push(fn);
const outBounce = (x) => { const u = cl(x); return u < 1 ? Math.max(0, 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2)) : 1; };   // never negative (canvas arc() throws on a negative radius)
function popSign(txt, x, y, size, t, t0, { col = '#fff', bg = '#ff4d6d', life = 9 } = {}) {      // "?" / "!" bubble that pops up with overshoot
  const u = t - t0; if (u < 0 || u > life) return; const s = outBounce(u / 0.28) * (1 - ss(life - 0.4, life, u)), k = size * s;
  og.save(); og.translate(x, y - 0.1 * size * Math.sin(u * 3)); og.rotate(Math.sin(u * 4) * 0.06); og.shadowColor = 'rgba(0,0,0,.4)'; og.shadowBlur = k * 0.15; og.shadowOffsetY = k * 0.05;
  og.fillStyle = bg; og.beginPath(); og.arc(0, 0, k * 0.5, 0, 7); og.fill(); og.shadowColor = 'transparent'; og.fillStyle = col; og.font = `900 ${k * 0.78}px M`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(txt, 0, k * 0.04); og.restore(); }
function waveText(txt, t, t0, t1, from, to, size, col = '#ffe14d') {         // sound-wave text flying from `from` to `to` (px), letters undulate
  const u = (t - t0) / (t1 - t0); if (u < 0 || u > 1.15) return; const k = ss(0, 1, u), a = 1 - ss(0.9, 1.15, u);
  og.save(); og.globalAlpha = a; og.font = `900 ${size}px O`; og.textBaseline = 'middle'; const ws = [...txt].map((c) => og.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0);
  let x = lerp(from[0], to[0], k) - tw / 2; const y0 = lerp(from[1], to[1], k);
  [...txt].forEach((c, i) => { og.save(); og.translate(x + ws[i] / 2, y0 + Math.sin(t * 9 - i * 0.9) * size * 0.16); og.rotate(Math.sin(t * 7 + i) * 0.08);
    og.lineWidth = size * 0.14; og.strokeStyle = '#2a1a3a'; og.lineJoin = 'round'; og.strokeText(c, 0, 0); og.fillStyle = col; og.textAlign = 'center'; og.fillText(c, 0, 0); og.restore(); x += ws[i]; }); og.restore(); }
function fadeBlack(a) { if (a <= 0) return; og.save(); og.fillStyle = `rgba(0,0,0,${cl(a)})`; og.fillRect(0, 0, W, H); og.restore(); }

// ---- world-space FX sprites (time-determined, render-order safe): wind trail spiral, dust ----
const fxTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const FXS = Array.from({ length: 80 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fxTex, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0, fog: false })); s.visible = false; scene.add(s); return s; });
let fxN = 0; const hideFx = () => { for (const s of FXS) s.visible = false; fxN = 0; };
const fxSprite = (pos, size, op, col = '#ffffff') => { const s = FXS[fxN++ % FXS.length]; s.position.copy(pos); s.scale.setScalar(size); s.material.opacity = op; s.material.color.set(col); s.visible = op > 0.01; return s; };
// white wind spiral from `a` to `b` between t0..t1 (Satria teleports): ribbons winding around the path
function windTrail(t, t0, t1, a, b, { r = 0.32, turns = 2.4, n = 22, size = 0.2 } = {}) { const u = (t - t0) / (t1 - t0); if (u < -0.05 || u > 1.5) return;
  const dir = b.clone().sub(a), len = dir.length(); dir.normalize(); const side = V3().crossVectors(dir, V3(0, 1, 0)).normalize(), up = V3().crossVectors(side, dir).normalize();
  for (let i = 0; i < n; i++) { const p = i / (n - 1), head = cl(u * 1.25), vis = ss(0, 0.12, head - p * 0.85) * (1 - ss(0.5, 1.0, u - p * 0.5)); if (vis <= 0.01) continue;
    const ang = p * Math.PI * 2 * turns + u * 9; const rr = r * (0.35 + 0.65 * Math.sin(Math.PI * p));
    fxSprite(a.clone().addScaledVector(dir, len * p).addScaledVector(side, Math.cos(ang) * rr).addScaledVector(up, Math.sin(ang) * rr), size * (0.7 + 0.6 * Math.sin(Math.PI * p)), 0.75 * vis, '#f4f8ff'); } }
function dustPuff(t, t0, pos, { n = 8, spread = 0.5, size = 0.35, col = '#d8c3a0' } = {}) { const u = t - t0; if (u < 0 || u > 1.4) return;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + hsh(i), k = 1 - Math.exp(-u * 3); fxSprite(pos.clone().add(V3(Math.cos(a) * spread * k, 0.05 + 0.3 * k + 0.1 * hsh(i * 3), Math.sin(a) * spread * k)), size * (0.4 + k), 0.55 * (1 - ss(0.2, 1.4, u)), col); } }

// ================= second view: the thought bubble / flashback is a real second camera render clipped into the frame =================
// draws a render of `renderFn()` (sets camera + poses, renders raw) into a circle at (cx, cy) radius r (px), with a bubble rim + tail dots
function bubbleView(renderFn, cx, cy, r, { tail = null, rim = '#fff', full = 0 } = {}) {
  r = Math.max(r, 2); if (r < 3) return;                                   // pop-in starts at radius 0
  const save = { pos: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov, aspect: cam.aspect, bg: scene.background };
  renderFn(); renderer.render(scene, cam);
  og.save(); og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = r * 0.1; og.beginPath(); og.arc(cx, cy, r, 0, 7); og.fillStyle = '#fff'; og.fill(); og.restore();
  og.save(); og.beginPath(); og.arc(cx, cy, r * 0.96, 0, 7); og.clip();
  const ar = W / H, ph = r * 2 / ar > r * 2 ? r * 2 : r * 2;                      // crop the centre square of the 9:16 render
  og.drawImage(renderer.domElement, 0, lerp((H - W) / 2, 0, full), W, lerp(W, H, full), lerp(cx - r, 0, full), lerp(cy - r, 0, full), lerp(r * 2, W, full), lerp(r * 2, H, full)); og.restore();
  og.save(); og.lineWidth = r * 0.05; og.strokeStyle = rim; og.beginPath(); og.arc(cx, cy, r * 0.97, 0, 7); og.stroke(); og.restore();
  if (tail) for (let i = 0; i < 3; i++) { const k = 0.28 + i * 0.3, rr = r * (0.13 - i * 0.035); og.save(); og.fillStyle = '#fff'; og.shadowColor = 'rgba(0,0,0,.3)'; og.shadowBlur = rr * 0.5; og.beginPath(); og.arc(lerp(cx, tail[0], k + i * 0.1), lerp(cy + r, tail[1], k + i * 0.1), rr, 0, 7); og.fill(); og.restore(); }
  cam.position.copy(save.pos); cam.quaternion.copy(save.q); cam.fov = save.fov; cam.updateProjectionMatrix(); }

// ================= captions + watermark =================
function watermark() { const fs = 30 * W / 720, x = 24 * W / 720, y = 50 * W / 720;
  og.save(); og.font = `900 ${fs}px M`; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.shadowColor = 'rgba(0,0,0,.45)'; og.shadowBlur = fs * 0.25; og.shadowOffsetY = fs * 0.05;
  og.fillStyle = 'rgba(255,255,255,.92)'; og.fillText('Gaje', x, y); const wG = og.measureText('Gaje').width; og.fillStyle = '#ffa630'; og.fillText('Lu', x + wG, y); og.restore(); }
function pill(cx, cy, text, fs, col) { og.font = `700 ${fs}px O`; const tw = og.measureText(text).width, padX = fs * 0.55, h = fs * 1.45, w = tw + padX * 2, r = h / 2;
  og.save(); og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = fs * 0.3; og.shadowOffsetY = fs * 0.08; og.fillStyle = col; og.beginPath(); og.roundRect(cx - w / 2, cy - h / 2, w, h, r); og.fill(); og.restore();
  og.save(); og.font = `700 ${fs}px O`; og.fillStyle = '#141414'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(text, cx, cy + fs * 0.04); og.restore(); }
function caption(t) { watermark(); if (Q.get('captions') === '0') return;
  const c = [...CAPS].reverse().find((x) => t >= x.t0 && t < x.t1); if (!c || !c.text) return;
  const who = spkAt(c.t0 + 0.05), big = c.big, u = t - c.t0;                                    // speaker locked to the caption line (anti-glitch rule 6)
  const size = (big ? 74 : (c.text.length > 16 ? 44 : 52)) * (W / 720) * (1 + 0.1 * Math.max(0, 1 - u / 0.1)), cy = H * (big ? 0.27 : 0.76);
  og.save(); og.translate(W / 2, cy); og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.shadowColor = 'rgba(0,0,0,.55)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  og.fillStyle = big ? '#ffe14d' : COL[who]; og.fillText(c.text, 0, 0); og.restore();
  { const fs = 24 * W / 720; pill(W / 2, cy - size * 0.62 - fs * 1.25, who, fs, COL[who]); } }

// ---- shared acting bits ----
const upV = V3(0, 1, 0);
function scratchHead(C, P, t, k = 1) {                // hand on top of the head, rubbing back and forth (k = 0..1 blend in)
  if (k <= 0.001) return; const tgt = at(C, 'Head', 0.0, S_(P) * 0.07 + Math.sin(t * 13) * 0.03, 0.13); const cur = wpos(C, P + 'Hand');
  armPalm(C, P, cur.lerp(tgt, k), -0.1, S_(P) * 0.7, -0.1); }
function tiltHead(C, roll = 0, nod = 0, turn = 0) { const { f, l } = basis(C); rotWorld(B(C, 'Head'), f, roll); rotWorld(B(C, 'Head'), l, nod); rotWorld(B(C, 'Head'), upV, turn); }
function shrug(C, k) { if (k <= 0.001) return; for (const P of ['L_', 'R_']) { const sh = wpos(C, P + 'Upperarm'); armPalm(C, P, at(C, P + 'Upperarm', 0.1, S_(P) * C.armL * 0.55, -C.armL * (0.75 - 0.25 * k) + 0.18 * k), 0.0, S_(P) * 0.5, -0.4); }
  rotWorld(B(C, 'Spine02'), basis(C).l, -0.05 * k); }
const FIST = (C, P, k) => {};                      // (reserved) finger curl is a no-op on donor-rigged hands

const RESETS = [];                                                // per-frame resets for props whose pose is a function of t inside one scene
const lerpYaw = (a, b, u) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * u; };
// walk from `from` to `to` between t0..t1 (clip 'walk'), turning smoothly from yaw0 into the travel direction and into yaw1 at the end; idles outside the window
function walkTo(C, from, to, t0, t1, t, { yaw0 = null, yaw1 = null, rate = 1.15 } = {}) {
  const lin = cl((t - t0) / (t1 - t0)), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, P = from.clone().lerp(to, u), travel = yawFrom(from, to);
  let yaw = yaw0 === null ? travel : lerpYaw(yaw0, travel, ss(t0, t0 + 0.3, t)); if (yaw1 !== null) yaw = lerpYaw(yaw, yaw1, ss(t1 - 0.35, t1, t));
  place(C, P, yaw); const moving = t > t0 && t < t1;
  if (moving) play(C, 'walk', (t - t0) * rate + 0.3); else play(C, 'standing_relax', t * 0.8);
  return { u, moving, P, yaw }; }
const C_UP = (C, k) => C.armL * (0.15 + 0.7 * k);

// ---- kampung anchors (probed): Satria's house faces -z, doorway at (-7.8, -13.6), gate z = -15.5, Gang Mawar z = -16.8; Budi's house faces +x, door at (-9.4, -28.7) ----
const SH = { door: V3(-7.84, 0, -13.58), gate: V3(-7.84, 0, -15.53), terraceCat: V3(-6.7, 0, -14.7), street: V3(-7.8, 0, -16.9) };
const BH = { door: V3(-9.42, 0, -28.7), porch: V3(-7.7, 0, -28.7), stop: V3(-4.6, 0, -28.7), fish: V3(-9.0, 1.8, -28.7) };

const KFR = () => wp(KT, V3(KT.anchors.fridge.x - 0.05, 0, KT.anchors.fridge.z + 0.95));   // where Satria stands at the fridge (scenes 05/06)

// ================= Budi's house dialogue set (scenes 10-17) =================
const DLG = { sat: V3(-2.9, 0, -29.2), bud: V3(-4.8, 0, -29.2) };   // both on the GRASS east of the picket fence (x = -6.5): no fence between cameras and actors
const SATH = () => DLG.sat.clone().add(V3(0, 1.0, 0)), BUDH = () => DLG.bud.clone().add(V3(0, 1.0, 0));
const sideV = (from, to) => V3().crossVectors(upV, to.clone().sub(from).setY(0).normalize()).normalize();
// camera helper: key at time t looking at `tgt` from `dist` away on the line (from -> tgt) rotated by `ang` (rad) and `dy` higher
const camKey = (t, tgt, from, dist, { ang = 0, dy = 0.38, fov = 34, ease = 'flow', ty = 0 } = {}) => { const d = from.clone().sub(tgt).setY(0).normalize().applyAxisAngle(upV, ang), p = tgt.clone().addScaledVector(d, dist); return { t, pos: [p.x, tgt.y + dy, p.z], tgt: [tgt.x, tgt.y + ty, tgt.z], fov, ease }; };
// Budi's iced tea glass (R palm)
const TEA = (() => { const g = new THREE.Group(), glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.16, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#dff3fa', transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide }));
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.12, 16), new THREE.MeshStandardMaterial({ color: '#b2561e', roughness: 0.35 })); tea.position.y = -0.015;
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), new THREE.MeshStandardMaterial({ color: '#ff4d6d' })); straw.position.set(0.012, 0.07, 0); straw.rotation.z = -0.12; g.add(glass, tea, straw);
  for (const [x, y, z] of [[0.012, 0.03, 0.01], [-0.015, 0.0, -0.01], [0.0, 0.05, -0.015]]) { const ice = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.026), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 })); ice.position.set(x, y, z); ice.rotation.set(x * 40, y * 20, 0); g.add(ice); }
  g.traverse((o) => { o.castShadow = false; }); return prop(g, scene); })();   // world-space prop: NOT parented to the hand bone, so it never tilts with the wrist or sinks into the hand (see placeTea)
const TEAJ = V3();                                   // tiny positional jiggle a scene may add (no rotation: the tea always stays upright)
const TEA_ON_PALM = 0.085;                           // glass centre above the palm centre: the glass sits ON the palm, bottom touching
function placeTea() { if (!TEA.visible) return; budi.root.updateMatrixWorld(true); const p = budi.bones.R_Palm.getWorldPosition(V3()); TEA.position.copy(p).add(V3(0, TEA_ON_PALM, 0)).add(TEAJ); TEA.rotation.set(0, 0, 0); }
function budiBase(P, yaw, t, { lean: ln = -0.12 } = {}) { place(budi, P, yaw); play(budi, 'standing_relax', t * 0.8); budi.root.updateMatrixWorld(true); lean(budi, ln, 0); budi.root.updateMatrixWorld(true); }
function holdGlass(k = 1, sip = 0) {            // right hand carries the glass at the belly; sip lifts it to the mouth
  TEA.visible = true; const palm = at(budi, 'Hip', 0.28, -0.12, 0.2 + 0.28 * sip); armPalm(budi, 'R_', palm, 0.1, -0.4, -0.2); }
function budiFace(t, o = {}) { const sp = talking(t, 'BUDI'); budi.setFace({ open: sp ? Math.min(0.9, talk(t, 1.2)) : 0, blink: blinkAt(t, 11), ...o }); if (sp) speakHead(budi, t, 0.9, 11); }
function satTalk(t, o = {}) { const sp = talking(t, 'SATRIA'); sat.setFace({ open: sp ? Math.min(0.95, talk(t, 1.25)) : 0, blink: blinkAt(t, 12), ...o }); if (sp) speakHead(sat, t, 1.0, 12); return sp; }
const camPlace = (obj, right, up, fwd) => { cam.updateMatrixWorld(true); obj.position.copy(cam.localToWorld(V3(right, up, -fwd))); };

// after the rescue attempt (scenes 15-17) Satria stands right at Budi (0.75 m), Budi stepped back 0.35 m
const SAT2 = () => DLG.bud.clone().add(V3(0.75, 1.0, 0)), BUD2 = () => DLG.bud.clone().add(V3(-0.35, 1.0, 0));
// side camera (looks along +z / -z): both characters in profile, faces to the sides of the frame
const camSide = (t, tgt, dist, { side = -1, dy = 0.1, fov = 30, ease = 'flow', dx = 0 } = {}) => ({ t, pos: [tgt.x + dx, tgt.y + dy, tgt.z + side * dist], tgt: [tgt.x + dx, tgt.y, tgt.z], fov, ease });   // dx > 0 aims ahead of a character facing +x (Budi), dx < 0 ahead of Satria (faces -x)
