
// ================= EP3 shared: scene registry, speakers, white captions, camera, mood lighting, overlay, actor helpers =================
const SCENES = [];
const scn = (o) => { SCENES.push(o); return o; };
const sceneAt = (t) => { let s = SCENES[0]; for (const x of SCENES) if (x.t0 <= t + 1e-6) s = x; return s; };
const segAt = (S, t) => { let s = S.segs[0]; for (const x of S.segs) if (x.t0 <= t + 1e-6) s = x; return s; };

// ---- who speaks when (from the VO transcript, audio3/ep3_words.json). NARASI = voice-over: nobody's mouth moves, no name label ----
const SPK = [[0, 1.55, 'SATRIA'], [1.55, 3.1, 'ADIT'], [3.1, 9.0, 'NARASI'], [9.0, 12.85, 'SATRIA'], [12.85, 14.1, 'ADIT'], [14.1, 18.2, 'NARASI'], [18.2, 20.25, 'SATRIA'], [20.25, 21.3, 'REYHAN'],
  [21.3, 22.1, 'BUDI'], [22.1, 24.3, 'SATRIA'], [24.3, 28.3, 'ADIT'], [28.3, 30.55, 'SATRIA'], [30.55, 39.0, 'NARASI'], [39.0, 42.0, 'SATRIA'], [42.0, 43.75, 'PAK RT'], [43.75, 45.33, 'REYHAN'],
  [45.33, 47.7, 'ADIT'], [47.7, 54.6, 'NARASI'], [54.6, 56.54, 'SATRIA'], [56.54, 57.9, 'PENJAGA GEROBAK'], [57.9, 60.52, 'BUDI'], [60.52, 61.94, 'ADIT'], [61.94, 64.3, 'PENJAGA GEROBAK'],
  [64.3, 70.95, 'NARASI'], [70.95, 73.31, 'SATRIA'], [73.31, 74.9, 'PAK WOWO'], [74.9, 77.4, 'REYHAN'], [77.4, 85.25, 'NARASI'], [85.25, 87.7, 'ADIT'], [87.7, 120, 'NARASI']];
const spkAt = (t) => { let s = SPK[0]; for (const x of SPK) if (t >= x[0]) s = x; return s[2]; };
const COL = { SATRIA: '#8fc6ff', ADIT: '#c3c6cc', REYHAN: '#f2c14e', BUDI: '#d2a47c', 'PAK RT': '#e5c9b0', 'PAK WOWO': '#a6d94f', 'PENJAGA GEROBAK': '#ffc7e1' };   // dialogue caption colour = the speaker's clothes (Irav 1 Des); narration stays white
const NOCAP = [[17.5, 30.6], [65.7, 67.5]];                       // full-screen WhatsApp: the chat bubbles already show the words
// ---- captions: 3 words per line, break on punctuation / pause; narration WHITE, dialogue coloured like the speaker's clothes, name label only for dialogue ----
const CAPS = (() => { const caps = []; let cur = null;
  for (let i = 0; i < VW.length; i++) { const [a, b, tx] = VW[i]; const prevEnd = i ? VW[i - 1][1] : 0;
    if (!cur || cur.n >= 3 || a - prevEnd > 0.6 || /[.?!,]$/.test(cur.words[cur.words.length - 1]) || spkAt(a + 0.02) !== spkAt(cur.t0 + 0.02)) { cur = { t0: a, words: [], n: 0, end: b }; caps.push(cur); }
    cur.words.push(tx); cur.n++; cur.end = b; }
  for (let i = 0; i < caps.length; i++) { const nx = caps[i + 1]; caps[i].text = caps[i].words.join(' ').toUpperCase().replace(/,$/, ''); caps[i].t1 = nx && nx.t0 - caps[i].end < 0.5 ? nx.t0 : caps[i].end + 0.35; }
  for (const c of caps) if (/^LAH, LAH/.test(c.text)) c.big = true;
  return caps; })();
globalThis.CAPS = CAPS;

// ---- camera ----
const shk = (t, a, f = 1) => V3(Math.sin(t * 17 * f) * a + Math.sin(t * 29 * f + 1) * a * 0.5, Math.sin(t * 13 * f + 2) * a + Math.sin(t * 31 * f) * a * 0.4, 0);
function camera(t, S) {
  const sg = segAt(S, t); const keys = typeof sg.keys === 'function' ? (sg._k = sg._k || sg.keys()) : sg.keys;
  const c = applyCamera(cam, keys, t);
  if (Q.get('cam')) { const v = Q.get('cam').split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 45; cam.updateProjectionMatrix(); }
  const sa = sg.shake ? sg.shake(t) : 0; if (sa) { const o = shk(t, sa); cam.position.add(o); cam.rotateZ(o.y * 0.6); }
  const d = cam.position.distanceTo(c.tgt);
  WORLD.focus(c.tgt.x, c.tgt.z, 9);
  { const dir = c.tgt.clone().sub(cam.position).setY(0).normalize(), sd = V3(-dir.z, 0, dir.x); RIM.position.copy(c.tgt).addScaledVector(dir, 7).addScaledVector(sd, 2.2).add(V3(0, 4.5, 0)); RIM.target.position.copy(c.tgt); RIM.target.updateMatrixWorld(); }   // cool rim from behind the subject (Kacaurus: thin bright edge on hair, shoulders, hats)
  dof.uniforms.focus.value = d; const dv = typeof sg.dof === 'function' ? sg.dof(t) : sg.dof; dof.uniforms.aperture.value = Q.get('cam') ? 0 : Math.min(0.003, dv ?? (d < 3.2 ? 0.0025 : 0.001)); if (sg.focus) dof.uniforms.focus.value = sg.focus(t, d);
  return c;
}
// ---- mood: warm daylight at Adit's -> slowly less warm -> cool, dim and natural at Pak Amba's (no heavy blue overlay) ----
const HEMI = []; scene.traverse((o) => { if (o.isHemisphereLight) HEMI.push([o, o.intensity]); });
const SUN0 = WORLD.sun.intensity;
const coolAt = (t) => 0.32 * ss(48, 66, t) + 0.33 * ss(66, 72, t) + 0.25 * ss(86, 90, t);
function mood(t, indoor) { const k = coolAt(t);
  WORLD.sun.intensity = SUN0 * (indoor ? 0.1 : 1.15 * (1 - 0.35 * k)); for (const [h, i] of HEMI) h.intensity = i * (indoor ? 0.22 : 0.85 * (1 - 0.25 * k));
  WORLD.sun.color.copy(SUNC0).lerp(SUNCC, k); scene.fog.color.copy(FOG0).lerp(FOGC, k); grade.uniforms.cool.value = k; INT.setMood(indoor ? 1 : 0); }

// ---- small utils ----
const lerp = (a, b, u) => a + (b - a) * u;
const pulse = (a, b, t) => ss(a, a + 0.12, t) * (1 - ss(b - 0.12, b, t));
const blinkAt = (t, seed = 0) => (((t + seed * 1.7) % 3.1) < 0.14 ? 1 : 0);
const yawFrom = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const PROPS = []; const prop = (m, parent = scene) => { parent.add(m); m.visible = false; PROPS.push(m); return m; };
const hideAll = () => { for (const m of PROPS) m.visible = false; for (const C of CAST) { resetStretch(C); C.root.visible = C.blob.visible = false; } NOTE.group.visible = false; PHONE.visible = false; crowd(0, false); hideFx(); };
// ground under a point: Adit's terrace and Pak Amba's porch are raised
const GY = new Map(), _gr = new THREE.Raycaster();
function gY(x, z) { const k = Math.round(x * 20) + ',' + Math.round(z * 20); if (GY.has(k)) return GY.get(k);
  _gr.set(V3(x, 0.9, z), V3(0, -1, 0)); _gr.far = 1.2; _gr.camera = cam; const hs = _gr.intersectObjects([YARD.group, AMBA.group], true).filter((h) => !h.object.isSprite).filter((h) => !SILS.some((s) => s.children.includes(h.object))); const y = hs.length && hs[0].point.y < 0.6 ? hs[0].point.y : 0; GY.set(k, y); return y; }
const gYs = (x, z) => (gY(x, z) * 2 + gY(x + 0.15, z) + gY(x - 0.15, z) + gY(x, z + 0.15) + gY(x, z - 0.15)) / 6;
function place(C, P, yaw = 0) { resetPose(C); C.root.visible = C.blob.visible = true; C.root.position.copy(P); if (P.y === 0 && P.x < 100 && P.x > -100) C.root.position.y = gYs(P.x, P.z); C.root.rotation.set(0, yaw, 0); C.root.updateMatrixWorld(true);
  C.blob.position.set(P.x, C.root.position.y + 0.006, P.z); C.blob.scale.setScalar(0.55); }
const play = (C, name, t, o = {}) => clipPose(C, MOTIONS, name, t, o);
const talking = (t, who) => spkAt(t) === who && (VW.some(([a, b]) => t >= a - 0.02 && t <= b + 0.08) || env(t) > 0.15);
const WHO = new Map([[sat, 'SATRIA'], [adit, 'ADIT'], [rey, 'REYHAN'], [budi, 'BUDI'], [pakrt, 'PAK RT'], [mas, 'PENJAGA GEROBAK'], [wowo, 'PAK WOWO']]);
// face for anyone on screen: mouth moves only with THEIR lines (never during NARASI), blink, micro head moves per word
function face(C, t, o = {}) { const who = WHO.get(C), on = who && talking(t, who); C.setFace({ ...o, open: on ? Math.min(0.95, talk(t, 1.2)) : (o.open || 0), blink: o.blink ?? blinkAt(t, o.seed || CAST.indexOf(C) * 0.7) });
  if (on) speakHead(C, t, o.headAmt ?? 1, o.seed || 0); return on; }
// sit on a seat: the sit clip, then shift the root so the hips land on the cushion (per character, measured once)
const SITD = new Map();
function sitOn(C, seat, yaw, t, { k = 1 } = {}) { place(C, V3(seat.x, 0, seat.z), yaw); C.root.position.y = 0; play(C, 'sit', 99, { loop: false, weight: k }); C.root.updateMatrixWorld(true);
  if (!SITD.has(C)) { const h = wpos(C, 'Hip'), base = C.root.position.clone(); SITD.set(C, { dy: h.y - base.y, dx: h.x - base.x, dz: h.z - base.z, yaw }); }
  const d = SITD.get(C), rot = yaw - d.yaw, cx = Math.cos(rot), sx = Math.sin(rot), ox = d.dx * cx + d.dz * sx, oz = -d.dx * sx + d.dz * cx;
  C.root.position.set(seat.x - ox * k, (seat.y + 0.07 - d.dy) * k, seat.z - oz * k); C.root.updateMatrixWorld(true); C.blob.visible = false; }

// ================= OVERLAY (2D over the 3D frame) =================
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
const toScreen = (v) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; };
const OVER = []; const overlay = (fn) => OVER.push(fn);
function fadeBlack(a) { if (a <= 0) return; og.save(); og.fillStyle = `rgba(0,0,0,${cl(a)})`; og.fillRect(0, 0, W, H); og.restore(); }
function popSign(txt, x, y, size, t, t0, { col = '#fff', bg = '#ff4d6d', life = 9 } = {}) { const u = t - t0; if (u < 0 || u > life) return; const k = u < 0.25 ? Math.max(0, outBack(0, 0.25, u)) : 1;
  og.save(); og.translate(x, y); og.scale(k, k); og.fillStyle = bg; og.beginPath(); og.arc(0, 0, size * 0.75, 0, 7); og.fill(); og.fillStyle = col; og.font = `900 ${size}px M`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(txt, 0, size * 0.04); og.restore(); }
const FXS = []; const hideFx = () => {};
// thought bubble: renders `renderFn`'s camera into a circle on the overlay
function bubbleView(renderFn, cx, cy, r, { tail = null, rim = '#fff' } = {}) {
  r = Math.max(r, 2); if (r < 3) return;
  const save = { pos: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov };
  renderFn(); renderer.render(scene, cam);
  og.save(); og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = r * 0.1; og.beginPath(); og.arc(cx, cy, r, 0, 7); og.fillStyle = '#fff'; og.fill(); og.restore();
  og.save(); og.beginPath(); og.arc(cx, cy, r * 0.96, 0, 7); og.clip(); og.drawImage(renderer.domElement, 0, (H - W) / 2, W, W, cx - r, cy - r, r * 2, r * 2); og.restore();
  og.save(); og.lineWidth = r * 0.05; og.strokeStyle = rim; og.beginPath(); og.arc(cx, cy, r * 0.97, 0, 7); og.stroke(); og.restore();
  if (tail) for (let i = 0; i < 3; i++) { const k = 0.28 + i * 0.3, rr = r * (0.13 - i * 0.035); og.save(); og.fillStyle = '#fff'; og.shadowColor = 'rgba(0,0,0,.3)'; og.shadowBlur = rr * 0.5; og.beginPath(); og.arc(lerp(cx, tail[0], k + i * 0.1), lerp(cy + r, tail[1], k + i * 0.1), rr, 0, 7); og.fill(); og.restore(); }
  cam.position.copy(save.pos); cam.quaternion.copy(save.q); cam.fov = save.fov; cam.updateProjectionMatrix(); }

// ================= captions + watermark =================
function watermark() { const fs = 30 * W / 720, x = 24 * W / 720, y = 50 * W / 720;
  og.save(); og.font = `900 ${fs}px M`; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.shadowColor = 'rgba(0,0,0,.45)'; og.shadowBlur = fs * 0.25; og.shadowOffsetY = fs * 0.05;
  og.fillStyle = 'rgba(255,255,255,.92)'; og.fillText('Gaje', x, y); const wG = og.measureText('Gaje').width; og.fillStyle = '#ffa630'; og.fillText('Lu', x + wG, y); og.restore(); }
function nameTag(cx, cy, text, fs, col = '#fff') { og.save(); og.font = `700 ${fs}px O`; const tw = og.measureText(text).width, h = fs * 1.45, w = tw + fs * 1.1;
  og.fillStyle = 'rgba(0,0,0,.38)'; og.beginPath(); og.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); og.fill(); og.strokeStyle = col; og.lineWidth = fs * 0.1; og.stroke();
  og.fillStyle = col; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(text, cx, cy + fs * 0.04); og.restore(); }
function caption(t) { watermark(); if (Q.get('captions') === '0') return; if (NOCAP.some(([a, b]) => t >= a && t < b)) return;
  const c = [...CAPS].reverse().find((x) => t >= x.t0 && t < x.t1); if (!c || !c.text) return;
  const who = spkAt(c.t0 + 0.05), u = t - c.t0, big = c.big;
  const size = (big ? 70 : (c.text.length > 16 ? 44 : 52)) * (W / 720) * (1 + 0.1 * Math.max(0, 1 - u / 0.1)), cy = H * 0.76;
  og.save(); og.translate(W / 2, cy); og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  og.fillStyle = who === 'NARASI' ? '#ffffff' : COL[who] || '#ffffff'; og.fillText(c.text, 0, 0); og.restore();
  if (who !== 'NARASI') { const fs = 22 * W / 720; nameTag(W / 2, cy - size * 0.62 - fs * 1.25, who, fs, COL[who] || '#fff'); } }

// ---- shared acting bits ----
const upV = V3(0, 1, 0);
function tiltHead(C, roll = 0, nod = 0, turn = 0) { const { f, l } = basis(C); rotWorld(B(C, 'Head'), f, roll); rotWorld(B(C, 'Head'), l, nod); rotWorld(B(C, 'Head'), upV, turn); }
function scratchHead(C, P, t, k = 1) { if (k <= 0.001) return; const tgt = at(C, 'Head', 0.0, S_(P) * 0.07 + Math.sin(t * 13) * 0.03, 0.13); const cur = wpos(C, P + 'Hand'); armPalm(C, P, cur.lerp(tgt, k), -0.1, S_(P) * 0.7, -0.1); }
function shrug(C, k) { if (k <= 0.001) return; for (const P of ['L_', 'R_']) armPalm(C, P, at(C, P + 'Upperarm', 0.1, S_(P) * C.armL * 0.55, -C.armL * (0.75 - 0.25 * k) + 0.18 * k), 0.0, S_(P) * 0.5, -0.4); rotWorld(B(C, 'Spine02'), basis(C).l, -0.05 * k); }
const RESETS = [];
const lerpYaw = (a, b, u) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * u; };
function walkTo(C, from, to, t0, t1, t, { yaw0 = null, yaw1 = null, rate = 1.15, idle = 'standing_relax' } = {}) {
  const lin = cl((t - t0) / (t1 - t0)), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, P = from.clone().lerp(to, u), travel = yawFrom(from, to);
  let yaw = yaw0 === null ? travel : lerpYaw(yaw0, travel, ss(t0, t0 + 0.3, t)); if (yaw1 !== null) yaw = lerpYaw(yaw, yaw1, ss(t1 - 0.35, t1, t));
  place(C, P, yaw); const moving = t > t0 && t < t1;
  if (moving) play(C, 'walk', (t - t0) * rate + 0.3); else play(C, idle, t * 0.8 + CAST.indexOf(C));
  return { u, moving, P, yaw }; }
function pathWalk(C, pts, t0, t1, t, { yaw1 = null, rate = 1.15, idle = 'standing_relax' } = {}) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; }
  const lin = cl((t - t0) / (t1 - t0)), u = (lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7) * tot; let s = u, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
  const P = pts[i].clone().lerp(pts[i + 1], Math.min(1, s / L[i])), dir = pts[i + 1].clone().sub(pts[i]); let yaw = Math.atan2(dir.x, dir.z);
  const nx = pts[Math.min(pts.length - 1, i + 2)].clone().sub(pts[i + 1]); if (nx.lengthSq() > 1e-6) yaw = lerpYaw(yaw, Math.atan2(nx.x, nx.z), ss(L[i] - 0.35, L[i], s));
  if (yaw1 !== null) yaw = lerpYaw(yaw, yaw1, ss(t1 - 0.35, t1, t));
  place(C, P, yaw); const moving = t > t0 && t < t1; if (moving) play(C, 'walk', (t - t0) * rate + 0.3); else play(C, idle, t * 0.8 + CAST.indexOf(C)); return { P, moving, yaw }; }
// idle standing with life: relax clip, offset per character, optional look-at and fidget
function idle(C, P, yaw, t, { lookAt = null, clip = 'standing_relax', w = 0.7 } = {}) { place(C, P, yaw); play(C, clip, t * 0.8 + CAST.indexOf(C) * 1.3); if (lookAt) lookAtPoint(C, lookAt, w); }
const { lookAtPoint, leanSpine } = await import('./gjinteract.js');
const headOf = (C) => wpos(C, 'Head');
// camera helpers
const sideV = (from, to) => V3().crossVectors(upV, to.clone().sub(from).setY(0).normalize()).normalize();
const camKey = (t, tgt, from, dist, { ang = 0, dy = 0.3, fov = 34, ease = 'flow', ty = 0 } = {}) => { const d = from.clone().sub(tgt).setY(0).normalize().applyAxisAngle(upV, ang), p = tgt.clone().addScaledVector(d, dist); return { t, pos: [p.x, tgt.y + dy, p.z], tgt: [tgt.x, tgt.y + ty, tgt.z], fov, ease }; };
const camOTS = (t, spk, lis, { back = 1.2, side = 0.6, dy = 0.3, fov = 34, ease = 'flow', ty = -0.04 } = {}) => { const d = lis.clone().sub(spk).setY(0).normalize(), sd = sideV(lis, spk), p = lis.clone().addScaledVector(d, back).addScaledVector(sd, side).add(V3(0, dy, 0)); return { t, pos: p.toArray(), tgt: [spk.x, spk.y + ty, spk.z], fov, ease }; };
const K = (t, pos, tgt, fov = 34, ease = 'flow') => ({ t, pos: pos.toArray ? pos.toArray() : pos, tgt: tgt.toArray ? tgt.toArray() : tgt, fov, ease });

// ---- shared by scenes 01/02: Satria on the stool and Adit in the red chair on the yellow porch ----
const PS = { satSeat: V3(STOOL.position.x, PORCH_Y + 0.3, STOOL.position.z), chair: YARD.group.localToWorld(V3(0.8, 0, 0.05)), cup0: V3(-0.05, 0.52, 0.02) };
PS.chairSeat = V3(PS.chair.x, PORCH_Y + 0.5, PS.chair.z);
const cupWorld = () => YARD.cup.getWorldPosition(V3());
RESETS.push(() => { YARD.cup.position.copy(PS.cup0); });
function holdCup(p) { YARD.cup.position.copy(YARD.cup.parent.worldToLocal(p.clone().add(V3(0, -0.035, 0)))); }
const sp = (x, y, z) => V3(x, PORCH_Y + y, z);       // point relative to the porch floor height
// camera in FRONT of a character (so the face shows): `side` > 0 = to the character's left
const frontCam = (t, C, dist = 2.1, side = 0.5, dy = 0.12, fov = 30, ty = 0.0) => { const h = headOf(C), b = basis(C), p = h.clone().addScaledVector(b.f, dist).addScaledVector(b.l, side).add(V3(0, dy, 0)); return { t, pos: p.toArray(), tgt: [h.x, h.y + ty, h.z], fov, ease: 'flow' }; };
