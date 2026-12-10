// ===== EP1 'Dua Penonton' shared (fork _ep4_b.js): scene registry, speakers (terkenal/ep1_*.json), captions 58*W/720 y 0.70, camera, mood (TUNE), overlay, actor helpers =====

// ================= EP4 shared: scene registry, speakers (data from audio4), captions (narration white, dialogue = clothes colour), camera, mood (TUNE), overlay, ending, actor helpers =================
const GC = await import('./gjcam.js');
const SCENES = [];
const scn = (o) => { SCENES.push(o); return o; };
const sceneAt = (t) => { let s = SCENES[0]; for (const x of SCENES) if (x.t0 <= t + 1e-6) s = x; return s; };
const segAt = (S, t) => { let s = S.segs[0]; for (const x of S.segs) if (x.t0 <= t + 1e-6) s = x; return s; };
// per part: VO length (s) and the silent tail after the last word (BERSAMBUNG... held 3 s in P1/P2, the final photo 4 s in P3; Irav 2 Des)
const PARTS = { 1: { vo: 166.9, tail: 2.0, end: 'TAMAT' } };      // EP1 'Dua Penonton': durasi video = VO 141.48 + 10 jeda (14.458) = 155.938 s = 3743 frame (terkenal/audio/peta_waktu.json)
const DURATION = globalThis.DURATION = PARTS[PART].vo + PARTS[PART].tail;

// ---- who speaks when: audio4/partN_spk.json [[start, end, label]] (NARASI = Satria's voice-over: nobody's mouth moves, caption white, no name label) ----
const SPK = await (await fetch('terkenal/ep3_spk.json')).json();
const spkSpan = (t) => { let s = SPK[0]; for (const x of SPK) if (t >= x[0] - 1e-6) s = x; return s; };
const spkAt = (t) => spkSpan(t)[2];
// dialogue caption colour = the speaker's clothes (Satria blue, Ucup purple, Mawar pink: Irav 2 Des); narration stays white; the owner is only a ROLE label
const COL = { 'TUAN BUAS': '#e9b64c', 'KOH WILIM': '#ff9a52', 'BU WATI': '#e8d0b0', SATRIA: '#8fc6ff', ADIT: '#c3c6cc', REYHAN: '#f2c14e', BUDI: '#d2a47c', UCUP: '#b58cff', MAWAR: '#ff9ccf', 'PEMILIK RUMAH': '#d9c79a', IBU: '#e8d0b0', SEMUA: '#ffffff' };
const NOCAP = [];                                                  // (an insert may add its own window, e.g. a full-screen map: [[t0, t1]])
// ---- captions: 3 words per line, break on punctuation / pause / speaker change; label locked to the caption's own start ----
const CAPS = (() => { const caps = []; let cur = null;
  for (let i = 0; i < VW.length; i++) { const [a, b, tx] = VW[i]; const prevEnd = i ? VW[i - 1][1] : 0;
    if (!cur || cur.n >= 3 || a - prevEnd > 0.6 || /[.?!,]$/.test(cur.words[cur.words.length - 1]) || spkAt(a + 0.02) !== spkAt(cur.t0 + 0.02)) { cur = { t0: a, words: [], n: 0, end: b }; caps.push(cur); }
    cur.words.push(tx); cur.n++; cur.end = b; }
  for (let i = 0; i < caps.length; i++) { const nx = caps[i + 1]; caps[i].text = caps[i].words.join(' ').toUpperCase().replace(/[,]$/, ''); caps[i].t1 = nx && nx.t0 - caps[i].end < 0.5 ? nx.t0 : caps[i].end + 0.35; }
  return caps; })();
globalThis.CAPS = CAPS;

// ---- camera (keys: array or a function evaluated ONCE at the segment's first frame) ----

// ================= KAMERA ANTI-TERTUTUP (revisi Irav 9 Des: "kebanyakan frame yang ketutupan") =================
// Tiap segmen kamera dipindai SEKALI (pose tiap 0,25 s): sinar kamera -> pusat wajah subjek diuji terhadap bola-bola tokoh lain (kepala/badan/pinggul), kotak pembatas prop, dan dinding warung.
// Bila tertutup, dicari offset TETAP per segmen (putar mengelilingi subjek, mendekat, naik) yang paling bebas; offset ini dipakai sepanjang segmen (murni fungsi t -> render paralel aman).
// Subjek = sg.subj (tokoh / titik / fungsi) atau tokoh dengan wajah terdekat ke target kamera (<= 1,6 m). ?noavoid=1 mematikan.
const AVOID_ON = Q.get('noavoid') !== '1', _rc = new THREE.Raycaster(), _ab = new Map();
function occSnapshot(skip) {
  const sp = []; for (const C of CAST) { if (!C.root.visible || C === skip) continue; const sc = C.root.scale.x || 1, hd = wpos(C, 'Head'), sp2 = wpos(C, 'Spine02'), hp = wpos(C, 'Hip');
    sp.push([hd, 0.115 * sc], [sp2, 0.15 * sc], [hp, 0.15 * sc]); { const hat = { sat: [0.3, 0.2], ucup: [0.2, 0.17], tuan: [0.12, 0.34], koh: [0.16, 0.2], wati: [0.1, 0.2], adit: [0.1, 0.14], mawar: [0.22, 0.2], rey: [0.2, 0.2], budi: [0.14, 0.14], pakrt: [0.14, 0.18], wowo: [0.28, 0.24] }[C === sat ? 'sat' : C === ucup ? 'ucup' : C === tuan ? 'tuan' : C === koh ? 'koh' : C === wati ? 'wati' : C === adit ? 'adit' : C === mawar ? 'mawar' : C === rey ? 'rey' : C === budi ? 'budi' : C === pakrt ? 'pakrt' : 'wowo']; if (hat) sp.push([hd.clone().add(V3(0, hat[0] * sc / 1.6, 0)), hat[1] * sc / 1.2]); } if (C.bones.L_Foot) sp.push([wpos(C, 'L_Foot').add(V3(0, 0.25, 0)), 0.1 * sc]); }
  const bx = []; for (const o of [globalThis.MEJA && MEJA.group, globalThis.WAJAN && WAJAN.group, globalThis.HELI && HELI.group, globalThis.KOPER && KOPER.group, globalThis.EMBU]) { if (!o || !o.visible) continue; o.updateMatrixWorld(true); bx.push(new THREE.Box3().setFromObject(o)); }
  if (globalThis.STIR && STIR.visible) { STIR.updateMatrixWorld(true); const a = STIR.position.clone(), L = STIR.scale.z, d = V3(0, 0, 1).applyQuaternion(STIR.quaternion); for (let k = 0; k <= 4; k++) sp.push([a.clone().addScaledVector(d, L * k / 4), 0.07]); }
  return { sp, bx }; }
function segHit(a, b, snap, statics) {
  const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return false; d.divideScalar(L);
  for (const [c, r] of snap.sp) { const w = c.clone().sub(a), t = Math.max(0, Math.min(L - 0.04, w.dot(d))), q = a.clone().addScaledVector(d, t); if (q.distanceTo(c) < r && t < L - 0.05) return true; }
  for (const B of snap.bx) { if (B.containsPoint(b)) continue; if (B.containsPoint(a)) return true; const ray = new THREE.Ray(a, d), hit = ray.intersectBox(B, new THREE.Vector3()); if (hit && a.distanceTo(hit) < L - 0.06) return true; }
  _rc.set(a, d); _rc.far = L - 0.06; for (const g of statics) { const h = _rc.intersectObject(g, true).filter((x) => x.object.isMesh && !x.object.material.transparent && x.object.visible); if (h.length) return true; }
  return false; }
function cleanPose(S, t) { hideAll(); for (const f of RESETS) f(); S.perform(t, null); scene.updateMatrixWorld(true); }
function computeAvoid(S, sg) {
  const keys = typeof sg.keys === 'function' ? (sg._k = sg._k || sg.keys()) : sg.keys, N = Math.max(2, Math.min(48, Math.round((sg.t1 - sg.t0) / 0.25) + 1)), samples = [], statics = [globalThis.WBU && WBU.group, globalThis.WKW && WKW.group, S.indoor && globalThis.LV && LV.group].filter(Boolean);
  for (let i = 0; i < N; i++) { const t = sg.t0 + (sg.t1 - sg.t0) * i / (N - 1); cleanPose(S, t); const st = cameraAt(keys, t); let subj = sg.subj, p = null, skipC = null;
    if (typeof subj === 'function') p = subj(t); else if (subj && subj.isVector3) p = subj.clone(); else if (subj && subj.root) { skipC = subj; p = fcp(subj); }
    else { let best = 1.6; for (const C of CAST) { if (!C.root.visible) continue; const f = fcp(C), dd = f.distanceTo(st.tgt); if (dd < best) { best = dd; skipC = C; p = f; } } }
    if (!p) { samples.push({ t, none: true }); continue; }
    samples.push({ t, cam: st.pos.clone(), tgt: st.tgt.clone(), p: p.clone(), snap: occSnapshot(skipC) }); }
  hideAll(); for (const f of RESETS) f(); STATE.flash = STATE.black = STATE.whip = 0; STATE.full = null;
  const ok = samples.filter((s) => !s.none); if (!ok.length) return { none: true, samples };
  const cand = []; for (const dy of [0, 0.3, 0.6]) for (const s of [1, 0.8, 0.65]) for (const th of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.3, -1.3, 1.8, -1.8, 2.4, -2.4, 3.14]) cand.push({ th, s, dy });
  const xf = (smp, c) => { const rel = smp.cam.clone().sub(smp.p), h = V3(rel.x, 0, rel.z), ct = Math.cos(c.th), st2 = Math.sin(c.th), hx = (h.x * ct + h.z * st2) * c.s, hz = (-h.x * st2 + h.z * ct) * c.s; return smp.p.clone().add(V3(hx, rel.y + c.dy, hz)); };
  let best = null, bestScore = -1; const rep = [];
  for (const c of cand) { let free = 0; for (const smp of ok) { const cp = xf(smp, c); if (cp.y < 0.12) continue; if (S.bounds && (cp.x < S.bounds[0] || cp.x > S.bounds[1] || cp.z < S.bounds[2] || cp.z > S.bounds[3])) continue; if (!segHit(cp, smp.p, smp.snap, statics)) free++; } const sc = free / ok.length - 0.0001 * (Math.abs(c.th) + (1 - c.s) * 2 + c.dy);
    if (c.th === 0 && c.s === 1 && c.dy === 0) rep.push(free / ok.length); if (sc > bestScore) { bestScore = sc; best = c; } if (free / ok.length >= 0.985) { best = c; bestScore = sc; break; } }
  const free0 = rep[0] ?? 0; return { best, free0, freeBest: Math.round(bestScore * 100) / 100, samples: ok, xf };
}
globalThis.AVOID_LOG = [];
function ensureAvoid(S, sg) { if (!sg._av) { sg._av = computeAvoid(S, sg); AVOID_LOG.push({ id: S.id, t0: sg.t0, t1: sg.t1, free0: sg._av.free0, best: sg._av.best, freeBest: sg._av.freeBest, none: !!sg._av.none }); } return sg._av; }
globalThis.avoidAll = () => { for (const S of SCENES) { if (S.t0 >= 900) continue; for (const sg of S.segs) ensureAvoid(S, sg); } return AVOID_LOG; };
function avoidCamera(S, sg, t, c) {
  if (!AVOID_ON || sg._noav) return c; ensureAvoid(S, sg);
  const av = sg._av; if (av.none || !av.best || (av.best.th === 0 && av.best.s === 1 && av.best.dy === 0)) return c;
  const sm = av.samples; let i = 0; while (i < sm.length - 2 && sm[i + 1].t < t) i++; const a = sm[i], b = sm[Math.min(i + 1, sm.length - 1)], u = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
  const p = a.p.clone().lerp(b.p, u), rel = c.pos.clone().sub(p), ct = Math.cos(av.best.th), st = Math.sin(av.best.th), hx = (rel.x * ct + rel.z * st) * av.best.s, hz = (-rel.x * st + rel.z * ct) * av.best.s;
  const np = p.clone().add(V3(hx, rel.y + av.best.dy, hz)); cam.position.copy(np); cam.up.set(0, 1, 0); cam.lookAt(c.tgt); if (c.roll) cam.rotateZ(THREE.MathUtils.degToRad(c.roll)); cam.updateProjectionMatrix(); c.pos = np; return c; }

const shk = (t, a, f = 1) => V3(Math.sin(t * 17 * f) * a + Math.sin(t * 29 * f + 1) * a * 0.5, Math.sin(t * 13 * f + 2) * a + Math.sin(t * 31 * f) * a * 0.4, 0);
function camera(t, S) {
  const sg = segAt(S, t); const keys = typeof sg.keys === 'function' ? (sg._k = sg._k || sg.keys()) : sg.keys;
  cam.near = (t > 1.95 && t < 4.3) ? 0.24 : 0.03; cam.updateProjectionMatrix();      // POV HP: kepala/topi Satria tepat di depan lensa -> potong dekat
  let c = applyCamera(cam, keys, t); if (c && !Q.get('cam') && !globalThis.CAMOVR) c = avoidCamera(S, sg, t, c);
  if (c && S.bounds && !Q.get('cam') && !globalThis.CAMOVR) { const B = S.bounds, px = cam.position.x, pz = cam.position.z; cam.position.x = Math.min(B[1], Math.max(B[0], px)); cam.position.z = Math.min(B[3], Math.max(B[2], pz)); if (cam.position.x !== px || cam.position.z !== pz) cam.lookAt(c.tgt); }      // adegan dalam ruangan: kamera tidak boleh keluar dinding
  if (sg.fx && sg.fx.length) { let st = GC.state({ pos: cam.position.clone(), tgt: c.tgt.clone(), fov: cam.fov }); for (const L of sg.fx) st = L(st, t) || st; GC.apply(cam, st); }       // accents (gjcam.js): jolt / snap-zoom on emphatic words, pure functions of t
  if (Q.get('cam')) { const v = Q.get('cam').split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 45; cam.updateProjectionMatrix(); }
  if (globalThis.CAMOVR) { const v = globalThis.CAMOVR; cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 40; cam.updateProjectionMatrix(); c.tgt = V3(v[3], v[4], v[5]); }      // debug: window.CAMOVR = [x,y,z,tx,ty,tz,fov]
  const sa = sg.shake ? sg.shake(t) : 0; if (sa) { const o = shk(t, sa); cam.position.add(o); cam.rotateZ(o.y * 0.6); }
  const d = cam.position.distanceTo(c.tgt);
  WORLD.focus(c.tgt.x, c.tgt.z, 9);
  { const dir = c.tgt.clone().sub(cam.position).setY(0).normalize(), sd = V3(-dir.z, 0, dir.x); RIM.position.copy(c.tgt).addScaledVector(dir, 7).addScaledVector(sd, 2.2).add(V3(0, 4.5, 0)); RIM.target.position.copy(c.tgt); RIM.target.updateMatrixWorld(); }   // cool rim from behind the subject
  dof.uniforms.focus.value = d; const dv = typeof sg.dof === 'function' ? sg.dof(t) : sg.dof; dof.uniforms.maxblur.value = sg.maxblur ?? 0.0045; dof.uniforms.aperture.value = Q.get('cam') ? 0 : Math.min(sg.dof !== undefined ? 0.012 : 0.003, dv ?? (d < 3.2 ? 0.0025 : 0.001)); if (sg.focus) dof.uniforms.focus.value = sg.focus(t, d);
  return c;
}
// ---- mood = TUNE (+ the scene's own preset S.light / S.lightFn(t)) -> lights, fog, bloom, grade. Called after camera(): interior sun is aimed at the camera target ----
const HEMI0 = HEMI.map((h) => h.intensity);
const SUNC = new THREE.Color(), _hs = new THREE.Color(), _hg = new THREE.Color();
const SUNDIR_IN = V3(1.0, 0.5, 0.3).normalize();               // interior: low warm sun enters through the right-hand window / front door of the living room (x > 0)
function mood(t, S, c) {
  const E = { ...TUNE, cool: 0, ...(S.light || {}), ...(S.lightFn ? S.lightFn(t) : {}) }, indoor = !!S.indoor;
  if (indoor) { if (!S.light || S.light.sat === undefined) E.sat = E.inSat; if (!S.light || S.light.warmR === undefined) { E.warmR = E.inWarmR; E.warmG = E.inWarmG; E.warmB = E.inWarmB; } }
  renderer.toneMappingExposure = E.ex;
  { const ek = E.env ?? 1; scene.environmentIntensity = ek; for (const m of globalThis.ENVM || []) m.envMapIntensity = TUNE.clothEnv * ek; }      // EP1: env map redup untuk adegan malam (S.light.env)
  if (BLOOM) { BLOOM.strength = E.bloom; BLOOM.radius = E.bloomR; BLOOM.threshold = E.bloomT; }
  const u = grade.uniforms; u.uSh.value.set(E.shR, E.shG, E.shB); u.uShA.value = E.shA; u.uSat.value = E.sat; u.uSatHi.value = E.satHi; u.uShMul.value.set(E.shMulR, E.shMulG, E.shMulB, E.shMulW); u.uKnee.value = E.knee; u.uKS.value = E.kneeS; u.uCream.value = E.cream; u.uVig.value = E.vig;
  u.uLift.value.set(E.liftR, E.liftG, E.liftB); u.uGain.value.set(E.gainR, E.gainG, E.gainB); u.uWarm.value.set(E.warmR, E.warmG, E.warmB); u.uCoolC.value.set(E.coolR, E.coolG, E.coolB); u.cool.value = E.cool;
  if (indoor) { WORLD.sun.intensity = E.inSun; SUNC.set(E.inSunCol); WORLD.sun.color.copy(SUNC);
    const tg = c ? c.tgt : V3(300, 0.5, 0); WORLD.sun.target.position.set(tg.x, 0, tg.z); WORLD.sun.position.copy(WORLD.sun.target.position).addScaledVector(SUNDIR_IN, 30); Object.assign(WORLD.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 80 }); WORLD.sun.shadow.camera.updateProjectionMatrix(); WORLD.sun.target.updateMatrixWorld(); }
  else { WORLD.sun.intensity = SUN0 * E.sun; WORLD.sun.color.set(E.sunCol); if (E.sunDir) { const dd = V3(...E.sunDir).normalize(); WORLD.sun.position.copy(WORLD.sun.target.position).addScaledVector(dd, 40); WORLD.sun.target.updateMatrixWorld(); } }
  _hs.set(E.hemiSky); _hg.set(E.hemiGnd); HEMI.forEach((h, i) => { h.intensity = HEMI0[i] * (indoor ? E.inHemi : E.hemi); h.color.copy(_hs); h.groundColor.copy(_hg); });
  scene.fog.color.set(E.fog); scene.fog.near = E.fogNear; scene.fog.far = E.fogFar;
  RIM.intensity = indoor ? E.rim * 0.5 : E.rim; RIM.color.set(E.rimCol);
  for (const { u: uu, shiny } of RIMU) { uu.rimK.value = E.rk; uu.coolB.value = E.cb; uu.coolR.value = E.cr; }
  for (const [l, i0] of LV_LIGHTS) l.intensity = indoor ? i0 * E.inLamp : 0;
}

// ---- small utils ----
const lerp = (a, b, u) => a + (b - a) * u;
const pulse = (a, b, t) => ss(a, a + 0.12, t) * (1 - ss(b - 0.12, b, t));
const blinkAt = (t, seed = 0) => { const p = 2.6 + 1.5 * hsh(Math.floor((t + seed * 1.7) / 3) + seed * 3.3), ph = (t + seed * 1.7) % p; return ph < 0.14 ? 1 : 0; };   // blink interval 2.6-4.1 s, varied per character (analyst brief)
const yawFrom = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const PROPS = []; const prop = (m, parent = scene) => { parent.add(m); m.visible = false; PROPS.push(m); return m; };
const STAGE_PROPS = []; const LV_LIGHTS = [];
const hideAll = () => { for (const m of PROPS) m.visible = false; for (const m of STAGE_PROPS) m.visible = false; for (const C of CAST) { resetStretch(C); C.root.visible = C.blob.visible = false; } };
// ground under a point: the porch of the yellow house is raised (HERO.satria); the dioramas (x = +-300) are flat
const GY = new Map(), _gr = new THREE.Raycaster();
function gY(x, z) { const k = Math.round(x * 20) + ',' + Math.round(z * 20); if (GY.has(k)) return GY.get(k);
  _gr.set(V3(x, 0.9, z), V3(0, -1, 0)); _gr.far = 1.2; _gr.camera = cam; const hs = HERO.satria ? _gr.intersectObjects([HERO.satria.group], true).filter((h) => !h.object.isSprite) : []; const y = hs.length && hs[0].point.y < 0.6 ? hs[0].point.y : 0; GY.set(k, y); return y; }
const gYs = (x, z) => (gY(x, z) * 2 + gY(x + 0.15, z) + gY(x - 0.15, z) + gY(x, z + 0.15) + gY(x, z - 0.15)) / 6;
function place(C, P, yaw = 0) { resetPose(C); C.root.visible = C.blob.visible = true; C.root.position.copy(P); if (P.y === 0 && P.x < 100 && P.x > -100) C.root.position.y = gYs(P.x, P.z); C.root.rotation.set(0, yaw, 0); C.root.updateMatrixWorld(true);
  C.blob.position.set(P.x, C.root.position.y + 0.006, P.z); C.blob.scale.setScalar(0.55); }
const play = (C, name, t, o = {}) => { clipPose(C, MOTIONS, name, t, o); if (name !== 'sit' || !(o.loop === false)) groundFix(C, !AIRCLIP.has(name)); };       // soles on the ground right after the clip (before hands/props are placed)
// mouth: only while THIS character's own line runs (never during NARASI, never a mumble)
const talking = (t, who) => { const s = spkSpan(t); return s[2] === who && t >= s[0] - 0.03 && t <= s[1] + 0.08 && (VW.some(([a, b]) => t >= a - 0.02 && t <= b + 0.08) || env(t) > 0.15); };
const WHO = new Map([[sat, 'SATRIA'], [ucup, 'UCUP'], [rey, 'REYHAN'], [adit, 'ADIT'], [budi, 'BUDI'], [mawar, 'MAWAR'], [wati, 'BU WATI'], [tuan, 'TUAN BUAS'], [koh, 'KOH WILIM']]);
// face for anyone on screen: mouth moves only with THEIR lines, blink (random interval), micro head move per word while they speak
function face(C, t, o = {}) { const who = WHO.get(C), on = who && talking(t, who); C.setFace({ ...o, open: on ? Math.min(0.95, talk(t, 1.2)) : (o.open || 0), blink: o.blink ?? blinkAt(t, o.seed ?? CAST.indexOf(C) * 0.7) });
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
// a 2D insert: a canvas drawn as a card floating over the frame (map, note), eased in/out, area-safe (above the caption)
function insertCard(cvs, t, t0, t1, { cy = 0.4, w = 0.78, rot = 0, a = 1 } = {}) { const k = ss(t0, t0 + 0.4, t) * (1 - ss(t1 - 0.35, t1, t)); if (k < 0.01) return;
  const cw = W * w, ch = cw * cvs.height / cvs.width, s = 0.94 + 0.06 * k; og.save(); og.globalAlpha = k * a; og.translate(W / 2, H * cy); og.rotate(rot); og.scale(s, s); og.shadowColor = 'rgba(0,0,0,.5)'; og.shadowBlur = 36; og.shadowOffsetY = 12; og.drawImage(cvs, -cw / 2, -ch / 2, cw, ch); og.restore(); }
// ---- ending: black 50 % + "BERSAMBUNG..." (P1 and P2, held 3 s after the last word; Irav 2 Des) ----
const END = { alpha: 0.5, fade: 3.0, textIn: 0.7, textDur: 0.8 };      // black fades in over `fade` s starting at the last word; text appears `textIn` s after the VO ends and fades/scales in over `textDur`
function ending(t) { return; /* Ep3: tanpa overlay BERSAMBUNG */ if (t >= 900) return; const P = PARTS[PART]; if (!P.end) return; const t0 = P.vo - 0.24, u = t - t0; if (u <= 0) return;
  og.save(); og.fillStyle = `rgba(0,0,0,${END.alpha * ss(0, END.fade, u)})`; og.fillRect(0, 0, W, H);
  const k = ss(P.vo + END.textIn - 0.0, P.vo + END.textIn + END.textDur, t); if (k > 0.001) { const fs = 96 * W / 720 * (0.94 + 0.06 * k); og.globalAlpha = k; og.font = `700 ${fs}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = fs * 0.2; og.fillStyle = '#fff'; og.fillText(P.end, W / 2, H * 0.47); }
  og.restore(); }

// ================= captions + watermark =================
function watermark() { const fs = 30 * W / 720, x = 24 * W / 720, y = 50 * W / 720;
  og.save(); og.font = `900 ${fs}px M`; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.shadowColor = 'rgba(0,0,0,.45)'; og.shadowBlur = fs * 0.25; og.shadowOffsetY = fs * 0.05;
  og.fillStyle = 'rgba(255,255,255,.92)'; og.fillText('Gaje', x, y); const wG = og.measureText('Gaje').width; og.fillStyle = '#ffa630'; og.fillText('Lu', x + wG, y); og.restore(); }
function nameTag(cx, cy, text, fs, col = '#fff') { og.save(); og.font = `700 ${fs}px O`; const tw = og.measureText(text).width, h = fs * 1.45, w = tw + fs * 1.1;
  og.fillStyle = 'rgba(0,0,0,.38)'; og.beginPath(); og.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); og.fill(); og.strokeStyle = col; og.lineWidth = fs * 0.1; og.stroke();
  og.fillStyle = col; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(text, cx, cy + fs * 0.04); og.restore(); }
function caption(t) { if (t >= 900) return; watermark(); if (t > 999) return; if (Q.get('captions') === '0') return; if (NOCAP.some(([a, b]) => t >= a && t < b)) return; if (t > PARTS[PART].vo + 0.05 && PARTS[PART].end) return;
  const c = [...CAPS].reverse().find((x) => t >= x.t0 && t < x.t1); if (!c || !c.text) return;
  const who = spkAt(c.t0 + 0.05), u = t - c.t0;
  const size = 58 * (W / 720) * (1 + 0.1 * Math.max(0, 1 - u / 0.1)), cy = H * 0.70;      // EP1: 58*W/720 px, y 0.70 (permintaan produser)
  og.save(); og.translate(W / 2, cy); og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  if (globalThis.HY && (globalThis.LOOK_HY !== undefined ? globalThis.LOOK_HY : /[?&]look=hybrid/.test(location.search))) { og.shadowColor = 'rgba(0,0,0,.85)'; og.shadowBlur = size * 0.3; og.lineJoin = 'round'; og.lineWidth = size * HY.capStroke; og.strokeStyle = 'rgba(12,8,16,.92)'; og.strokeText(c.text, 0, 0); og.shadowColor = 'rgba(0,0,0,0)'; }      // ?look=hybrid: outline gelap + shadow lebih kuat (posisi, ukuran, font, isi sama)
  og.fillStyle = who === 'NARASI' ? '#ffffff' : COL[who] || '#ffffff'; og.fillText(c.text, 0, 0); og.restore();
  if (who !== 'NARASI') { const fs = 22 * W / 720; nameTag(W / 2, cy - size * 0.62 - fs * 1.25, who, fs, COL[who] || '#fff'); } }

// ---- shared acting bits ----
const upV = V3(0, 1, 0);
function tiltHead(C, roll = 0, nod = 0, turn = 0) { const { f, l } = basis(C); rotWorld(B(C, 'Head'), f, roll); rotWorld(B(C, 'Head'), l, nod); rotWorld(B(C, 'Head'), upV, turn); }
function scratchHead(C, P, t, k = 1) { if (k <= 0.001) return; const tgt = at(C, 'Head', 0.0, S_(P) * 0.07 + Math.sin(t * 7) * 0.03, 0.13); const cur = wpos(C, P + 'Hand'); armPalm(C, P, cur.lerp(tgt, k), -0.1, S_(P) * 0.7, -0.1); }
function shrug(C, k) { if (k <= 0.001) return; for (const P of ['L_', 'R_']) armPalm(C, P, at(C, P + 'Upperarm', 0.1, S_(P) * C.armL * 0.55, -C.armL * (0.75 - 0.25 * k) + 0.18 * k), 0.0, S_(P) * 0.5, -0.4); rotWorld(B(C, 'Spine02'), basis(C).l, -0.05 * k); }
const RESETS = [];
const lerpYaw = (a, b, u) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * u; };
// walk with easing (eased start/stop, never sliding: the clip's 'walk' phase follows distance)
function walkTo(C, from, to, t0, t1, t, { yaw0 = null, yaw1 = null, rate = 1.15, idle = 'standing_relax' } = {}) {
  const lin = cl((t - t0) / (t1 - t0)), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, P = from.clone().lerp(to, u), travel = yawFrom(from, to);
  let yaw = yaw0 === null ? travel : lerpYaw(yaw0, travel, ss(t0, t0 + 0.3, t)); if (yaw1 !== null) yaw = lerpYaw(yaw, yaw1, ss(t1 - 0.35, t1, t));
  place(C, P, yaw); const moving = t > t0 && t < t1;
  if (moving) play(C, 'walk', walkPhase(C, u * from.distanceTo(to) + 0.4)); else play(C, idle, t * 0.8 + CAST.indexOf(C));
  return { u, moving, P, yaw }; }
function pathWalk(C, pts, t0, t1, t, { yaw1 = null, rate = 1.15, idle = 'standing_relax' } = {}) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; }
  const lin = cl((t - t0) / (t1 - t0)), u = (lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7) * tot; let s = u, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
  const P = pts[i].clone().lerp(pts[i + 1], Math.min(1, s / L[i])), dir = pts[i + 1].clone().sub(pts[i]); let yaw = Math.atan2(dir.x, dir.z);
  const nx = pts[Math.min(pts.length - 1, i + 2)].clone().sub(pts[i + 1]); if (nx.lengthSq() > 1e-6) yaw = lerpYaw(yaw, Math.atan2(nx.x, nx.z), ss(L[i] - 0.35, L[i], s));
  if (yaw1 !== null) yaw = lerpYaw(yaw, yaw1, ss(t1 - 0.35, t1, t));
  place(C, P, yaw); const moving = t > t0 && t < t1; if (moving) { play(C, 'walk', walkPhase(C, u + 0.4)); const kb = Math.max(ss(t1 - 0.3, t1, t), 1 - ss(t0, t0 + 0.25, t)); if (kb > 0.01) play(C, idle, t * 0.8 + CAST.indexOf(C), { weight: kb }); } else play(C, idle, t * 0.8 + CAST.indexOf(C)); return { P, moving, yaw }; }       // stride phase = distance walked / planted-foot speed of the clip: no foot sliding
// idle standing with life: relax clip, offset per character, optional look-at
function idle(C, P, yaw, t, { lookAt = null, clip = 'standing_relax', w = 0.7 } = {}) { place(C, P, yaw); play(C, clip, t * 0.8 + CAST.indexOf(C) * 1.3); if (lookAt) lookAtPoint(C, lookAt, w); }
const { lookAtPoint, leanSpine } = await import('./gjinteract.js');
const headOf = (C) => wpos(C, 'Head');
const faceCam = (C, w = 0.6) => lookAtPoint(C, cam.position, w);          // turn the head toward the lens (faces must be seen)
// camera helpers
const sideV = (from, to) => V3().crossVectors(upV, to.clone().sub(from).setY(0).normalize()).normalize();
const camKey = (t, tgt, from, dist, { ang = 0, dy = 0.3, fov = 34, ease = 'flow', ty = 0 } = {}) => { const d = from.clone().sub(tgt).setY(0).normalize().applyAxisAngle(upV, ang), p = tgt.clone().addScaledVector(d, dist); return { t, pos: [p.x, tgt.y + dy, p.z], tgt: [tgt.x, tgt.y + ty, tgt.z], fov, ease }; };
const camOTS = (t, spk, lis, { back = 1.2, side = 0.6, dy = 0.3, fov = 34, ease = 'flow', ty = -0.04 } = {}) => { const d = lis.clone().sub(spk).setY(0).normalize(), sd = sideV(lis, spk), p = lis.clone().addScaledVector(d, back).addScaledVector(sd, side).add(V3(0, dy, 0)); return { t, pos: p.toArray(), tgt: [spk.x, spk.y + ty, spk.z], fov, ease }; };
const K = (t, pos, tgt, fov = 34, ease = 'flow') => ({ t, pos: pos.toArray ? pos.toArray() : pos, tgt: tgt.toArray ? tgt.toArray() : tgt, fov, ease });
// a slow push-in key pair: from distance d0 to d1 (m) along the line to the target (4-10 %/s is the Irav/Kacaurus default); returns two keys
const pushKeys = (t0, t1, tgt, from, d0, d1, { dy = 0.25, fov = 34, ty = 0, ang = 0 } = {}) => [camKey(t0, tgt, from, d0, { dy, fov, ty, ang, ease: 'inout' }), camKey(t1, tgt, from, d1, { dy, fov, ty, ang, ease: 'inout' })];
const S_P = (P) => (P === 'L_' ? 1 : -1);
// ---- ready for a WhatsApp group screen in ep4 (Irav 2 Des, no. 15): Mawar's contact name there is "Mawar My Bini" + two love emoji. No WA screen exists in the P1-P3 script, nothing is drawn now. ----
const WA_NAMES = { MAWAR: 'Mawar My Bini \u{1F495}\u{1F495}' };                        // emoji = U+1F495 x2
const emojiFont = (px, w = 700) => `${w} ${px}px O, "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;   // canvas font that can show the emoji (Oswald has none -> falls back)
globalThis.WA_NAMES = WA_NAMES; globalThis.emojiFont = emojiFont;

// ---- locomotion (Irav 3 Des, F): the soles stand ON the ground under them every frame; the walk clip phase follows the distance walked ----
const VFW = new Map(), WALKK = +(Q.get('wk') || 0.6);
function walkVf(C) { if (VFW.has(C)) return VFW.get(C);       // planted-foot backward speed of the 'walk' clip in the root frame (m per clip second): moving the root at this speed cancels foot sliding
  const rp = C.root.position.clone(), rr = C.root.rotation.clone(); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); const dt = 1 / 24; let prev = null, sum = 0, n = 0;
  for (let k = 0; k <= 36; k++) { resetPose(C); clipPose(C, MOTIONS, 'walk', k * dt, {}); C.root.updateMatrixWorld(true); const Lp = wpos(C, 'L_Sole'), Rp = wpos(C, 'R_Sole'), low = Math.min(Lp.y, Rp.y);
    if (prev) for (const [cur, pv] of [[Lp, prev.L], [Rp, prev.R]]) if (cur.y < low + 0.012 && pv.y < prev.low + 0.015) { sum += -(cur.z - pv.z) / dt; n++; } prev = { L: Lp, R: Rp, low }; }
  resetPose(C); C.root.position.copy(rp); C.root.rotation.copy(rr); C.root.updateMatrixWorld(true); const v = n > 4 ? Math.max(0.3, sum / n) : 1.0; VFW.set(C, v); return v; }
// lowest point of the feet = the lowest of ~400 skinned vertices in the foot region (measured at rest); the sole sockets of Adit/Mawar sit 10-25 cm above their meshes, so they are NOT used for the height
const FOOTV = new Map(CAST.map((C) => { C.root.updateMatrixWorld(true); const sk = C.skinned, v = V3(), idx = []; const n = sk.geometry.attributes.position.count; let minY = 9;
  for (let i = 0; i < n; i += 3) { sk.getVertexPosition(i, v); v.applyMatrix4(sk.matrixWorld); if (v.y < minY) minY = v.y; }
  for (let i = 0; i < n; i += 3) { sk.getVertexPosition(i, v); v.applyMatrix4(sk.matrixWorld); if (v.y < minY + 0.09) idx.push(i); }
  const step = Math.max(1, Math.floor(idx.length / 400)); return [C, idx.filter((_, k) => k % step === 0)]; }));
const _fv = V3();
function soleLow(C) { if (C.feet) return C.feet.soleLow(); const sk = C.skinned; sk.skeleton.update(); let m = 9; for (const i of FOOTV.get(C)) { sk.getVertexPosition(i, _fv); _fv.applyMatrix4(sk.matrixWorld); if (_fv.y < m) m = _fv.y; } return m; }
globalThis.soleLow = soleLow; globalThis.walkVf = (C) => walkVf(C);
const GROUNDH = (x, z) => (globalThis.GROUND_OVR ? globalThis.GROUND_OVR(x, z) : Math.abs(x) > 200 ? (globalThis.GROUND_FLOOR ? globalThis.GROUND_FLOOR(x, z) : 0) : gYs(x, z));      // Part 2: the forest floor of the route (p2_common.js)
const AIRCLIP = new Set(['cheer', 'jump', 'jump_down', 'fall', 'flip', 'dive', 'climb', 'run_upstairs']);
function groundFix(C, full = true) { if (!C.root.visible || (C.blob && !C.blob.visible)) return; C.root.updateMatrixWorld(true);
  const g = GROUNDH(C.root.position.x, C.root.position.z), low = soleLow(C) - g; let dy = 0;
  if (low < 0) dy = Math.min(0.3, -low); else if (full) dy = -Math.min(0.35, low); else if (low < 0.06) dy = -low * (1 - ss(0.015, 0.06, low));           // sunk: lift; floating a little: set down; a real jump (> 6 cm) is left alone
  if (Math.abs(dy) > 1e-4) { C.root.position.y += dy; C.root.updateMatrixWorld(true); if (C.blob) C.blob.position.y = C.root.position.y + 0.006; } }

// foot-locked stride: for each character a table of "ground distance covered by the planted foot" over one walk cycle (measured from the clip, root frame, the lower sole of every step).
// walkPhase(C, S) = clip time at which the planted foot has moved back exactly S metres: root distance S and the stance foot stay locked, in every frame (no sliding by construction)
const WTAB = new Map();
function walkTab(C) { if (WTAB.has(C)) return WTAB.get(C);
  const clip = MOTIONS.clips.walk, D = clip.duration, N = Math.max(48, Math.round(D * 60)), dt = D / N, rp = C.root.position.clone(), rr = C.root.rotation.clone(); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0);
  const cum = [0]; let pL = null, pR = null, pLow = null;
  for (let k = 0; k <= N; k++) { resetPose(C); clipPose(C, MOTIONS, 'walk', k * dt, {}); C.root.updateMatrixWorld(true); const L = wpos(C, 'L_Sole'), R = wpos(C, 'R_Sole'), low = L.y <= R.y ? 'L' : 'R';
    if (k > 0) { const cur = low === 'L' ? L : R, prev = low === 'L' ? pL : pR, d = pLow === low ? -(cur.z - prev.z) : 0; cum.push(cum[k - 1] + Math.max(0, d)); } pL = L.clone(); pR = R.clone(); pLow = low; }
  resetPose(C); C.root.position.copy(rp); C.root.rotation.copy(rr); C.root.updateMatrixWorld(true);
  const WS = globalThis.WALK_SMOOTH, len = Math.max(0.25, cum[N]), W = Math.round(N / (WS ? 5 : 10)), ext = (k) => { const m = Math.floor(k / N); return cum[k - m * N] + m * len; }, sm = [];
  for (let k = 0; k <= N; k++) { let a = 0; for (let j = -W; j <= W; j++) a += ext(k + j); sm.push(WS ? 0.6 * (a / (2 * W + 1)) + 0.4 * cum[k] : 0.12 * (a / (2 * W + 1)) + 0.88 * cum[k]); }       // smoothed + a bit of constant rate: the exact table has flat stretches (phase would jump)
  const mn = WS ? 0.4 * len / N : 1e-5; for (let k = 1; k <= N; k++) sm[k] = Math.max(sm[k], sm[k - 1] + mn);       // WALK_SMOOTH (Part 3): laju fase minimal 40% rata-rata -> klip tidak melompati ayunan kaki dalam 1 frame const off = sm[0]; for (let k = 0; k <= N; k++) sm[k] -= off; const sc = len / sm[N]; for (let k = 0; k <= N; k++) sm[k] *= sc;
  const T = { cum: sm, D, N, dt, len }; WTAB.set(C, T); return T; }
function walkPhase(C, S) { const T = walkTab(C), q = Math.max(0, S) / T.len, n = Math.floor(q), r = (q - n) * T.len; let lo = 0, hi = T.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T.cum[m] <= r) lo = m; else hi = m; }
  const span = Math.max(1e-6, T.cum[lo + 1] - T.cum[lo]); return n * T.D + (lo + Math.min(1, (r - T.cum[lo]) / span)) * T.dt; }
globalThis.walkPhase = walkPhase; globalThis.walkTab = walkTab;
