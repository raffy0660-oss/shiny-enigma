
// ================= IMAN kerangka: waktu (VO + jeda), scene, kamera 16:9, cahaya, helper akting, caption, ekor =================
const cl = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const hsh = (x) => { const v = Math.sin(x * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const upV = V3(0, 1, 0);
const lerpYaw = (a, b, u) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * u; };
const yawFrom = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const B = (C, n) => C.bones[n];
const S_ = (P) => (P === 'L_' ? 1 : -1);

// ---------------- waktu: detik VO -> detik video. JEDA = hening pendek di batas kalimat (keputusan Irav no. 10); VO utuh, hanya ditunda. ----------------
const JEDA = [{ at: 26.49, len: 1.0, why: 'reaksi Erlangga: senyum memudar setelah "Kita tidak seharusnya berbohong."' }, { at: 59.47, len: 1.2, why: 'Erlangga terdiam, memutuskan (sebelum narasi "Erlangga terdiam")' }, { at: 94.62, len: 1.0, why: 'maket selesai, mereka mundur menatap hasilnya' }, { at: 108.60, len: 0.8, why: 'Bu Tuha menatap maket sebelum "Iman menjadi pondasi"' }, { at: 128.43, len: 1.0, why: 'sinar matahari di maket sebelum kalimat penutup' }];
const VO_END = 132.44, TAIL = 4.5;
const jsum = (f) => JEDA.filter(f).reduce((a, j) => a + j.len, 0);
const V = (x) => x + jsum((j) => j.at <= x + 1e-6);                     // saat VO memainkan detik x (setelah jeda yang jatuh di x)
const VB = (x) => x + jsum((j) => j.at < x - 1e-6);                     // detik x SEBELUM jeda di x (awal jeda)
const voT = (t) => { let off = 0; for (const j of JEDA) { const s = j.at + off; if (t < s) break; if (t < s + j.len) return j.at; off += j.len; } return t - off; };
const inJeda = (t) => { let off = 0; for (const j of JEDA) { const s = j.at + off; if (t >= s && t < s + j.len) return true; off += j.len; } return false; };
const DURATION = globalThis.DURATION = V(VO_END) + TAIL;
globalThis.JEDA = JEDA; globalThis.V = V; globalThis.voT = voT;
const SPKV = SPK.map(([a, b, w]) => [V(a), V(b), w]);                   // pembicara dalam detik video
const spkIdx = (t) => { let j = 0; for (let k = 0; k < SPKV.length; k++) if (SPKV[k][0] - 0.02 <= t) j = k; return j; };
const spkAt = (t) => SPKV[spkIdx(t)][2];
const WHOK = { ARIP: 'arip', ERLANGGA: 'erlangga', ASADUN: 'asadun', RAFI: 'rafi', AQIFU: 'aqifu', GURU: 'butuha' };
// mulut: hanya selama jendela bicara tokoh itu sendiri dan ada kata/energi suara; NARASI -> semua mulut diam
const talking = (t, name) => { if (inJeda(t)) return false; const tv = voT(t), s = SPK[spkIdx(V(tv))]; return WHOK[s[2]] === name && tv >= s[0] - 0.03 && tv <= s[1] + 0.08 && (VW.some(([a, b]) => tv >= a - 0.02 && tv <= b + 0.08) || env(tv) > 0.15); };
const talk = (tv, k = 1.25) => Math.min(1, env(tv) * k) * (0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 6.2 * tv)));

// ---------------- scene + kamera ----------------
const SCENES = [];
const scn = (o) => { SCENES.push(o); return o; };
const sceneAt = (t) => { let s = SCENES[0]; for (const x of SCENES) if (x.t0 <= t + 1e-6) s = x; return s; };
const segAt = (S, t) => { let s = S.segs[0]; for (const x of S.segs) if (x.t0 <= t + 1e-6) s = x; return s; };
const K = (t, pos, tgt, fov = 34, ease = 'inout') => ({ t, pos: pos.toArray ? pos.toArray() : pos, tgt: tgt.toArray ? tgt.toArray() : tgt, fov, ease });
// shot tetap/gerak dengan titik eksplisit: SH(t0,t1,[pos,tgt,fov],[pos,tgt,fov]?, {fx, dof})
const SH = (t0, t1, a, b = a, o = {}) => ({ t0, t1, kind: o.kind || 'wide', subj: o.subj, keys: [K(t0, a[0], a[1], a[2] ?? 34, 'inout'), K(t1, b[0], b[1], b[2] ?? a[2] ?? 34, 'inout')], fx: o.fx || [], dof: o.dof ?? 0.0012, maxblur: o.maxblur ?? 0.006 });
const IDX = { c: null };
function camera(t, S) {
  const sg = segAt(S, t); const keys = typeof sg.keys === 'function' ? (sg._k = sg._k || sg.keys()) : sg.keys;
  const c = applyCamera(cam, keys, t); let tgt = c.tgt.clone();
  if (sg.fx && sg.fx.length) { let st = GC.state({ pos: cam.position.clone(), tgt: c.tgt.clone(), fov: cam.fov, aspect: W / H }); for (const L of sg.fx) st = L(st, t) || st; GC.apply(cam, st); tgt = st.tgt; }
  if (Q.get('cam')) { const v = Q.get('cam').split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 40; cam.updateProjectionMatrix(); tgt = V3(v[3], v[4], v[5]); }
  const d = cam.position.distanceTo(tgt); dof.uniforms.focus.value = d; dof.uniforms.maxblur.value = sg.maxblur ?? 0.006; dof.uniforms.aperture.value = Q.get('cam') ? 0 : Math.min(sg.dof ?? 0.0012, d < 4 ? 0.0045 : 0.0016) * (sg.dof === 0 ? 0 : 1);
  return { ...c, tgt, d };
}
// ---------------- cahaya: progres dingin mendung -> konflik kontras -> hangat -> matahari lembut di ending (u = parameter SCH.lightAt, fungsi waktu VO) ----------------
const LU = [[0, 0], [2.95, 0.03], [15.5, 0.08], [16.4, 0.3], [26.49, 0.32], [29, 0.52], [59.47, 0.56], [66, 0.68], [81.75, 0.78], [94.62, 0.84], [98.75, 0.86], [116, 0.9], [122.19, 0.94], [126, 1.0], [140, 1]];
const lightU = (tv) => { if (Q.get('u') !== null) return +Q.get('u'); let i = 0; while (i < LU.length - 2 && LU[i + 1][0] <= tv) i++; const [a, ua] = LU[i], [b, ub] = LU[i + 1]; return lerp(ua, ub, ss(a, b, tv)); };
const RIM = new THREE.DirectionalLight('#a9b4ff', 0.4); RIM.castShadow = false; scene.add(RIM, RIM.target);
function mood(t, S, c) {
  const ext1 = t < V(2.95) - 1e-6, u = lightU(voT(t)), E = SCH.lightAt(u);
  ext.group.visible = ext1; cls.useExternalLight(ext1);
  if (ext1) { ext.setLight(u); ext.setRain(1); } cls.setLight(u); cls.setRain(1 - 0.8 * ss(0.7, 1, u));
  renderer.toneMappingExposure = E.ex * TUNE.exK * (S.exK || 1) * (ext1 ? 0.84 : 1) * (segAt(S, t).kind === 'mcu' ? 0.9 : 1);
  const g = grade.uniforms; g.uSh.value.set(TUNE.shR, TUNE.shG, TUNE.shB); g.uShA.value = TUNE.shA; const insK = segAt(S, t).kind === 'ins'; g.uSat.value = TUNE.sat * (ext1 ? 1.5 : 1) * (insK ? -0.05 : (segAt(S, t).kind === 'mcu' ? 0.45 : 1)); g.uSatHi.value = TUNE.satHi; g.uShMul.value.set(TUNE.shMulR, TUNE.shMulG, TUNE.shMulB, TUNE.shMulW); g.uKnee.value = TUNE.knee; g.uKS.value = TUNE.kneeS; g.uCream.value = TUNE.cream;
  g.uLift.value.set(TUNE.liftR, TUNE.liftG, TUNE.liftB); g.uGain.value.set(TUNE.gainR, TUNE.gainG, TUNE.gainB); g.uCon.value = TUNE.con * (ext1 ? 1.12 : 1) * (insK ? 1.05 : 1) * (segAt(S, t).kind === 'mcu' ? 1.12 : 1); const wk = TUNE.warmK, ww = ss(0.35, 1.0, u); g.uWarm.value.set(TUNE.warmR * lerp(1.07, 1.0 + 0.17 * wk + 0.02, ww), TUNE.warmG * lerp(1.0, 0.98, ww), TUNE.warmB * lerp(0.91, 1.0 - 0.27 * wk - 0.02, ww)); g.uVig.value = TUNE.vig; BLOOM.strength = TUNE.bloom * (1 + 0.8 * ss(0.9, 1, u));
  BEAM.intensity = ext1 ? 0 : (+(Q.get('beam') || 140)) * ss(V(121.0), V(125.5), t) * (0.8 + 0.2 * ss(V(125.5), V(128.5), t));
  const dir = c.tgt.clone().sub(cam.position).setY(0).normalize(), sd = V3(-dir.z, 0, dir.x); RIM.position.copy(c.tgt).addScaledVector(dir, 5).addScaledVector(sd, 2).add(V3(0, 3.5, 0)); RIM.target.position.copy(c.tgt); RIM.target.updateMatrixWorld(); RIM.intensity = ext1 ? 0 : 0.4;
  if (ext1) { EXTCAM.position.copy(ext.group.worldToLocal(cam.position.clone())); ext.update(t, EXTCAM); ext.focus(EXTCAM.position.x, EXTCAM.position.z - 6, 16); } else cls.update(t);
  return u;
}

// ---------------- helper pose ----------------
const basis = (C) => { const f = V3(0, 0, 1).applyQuaternion(C.root.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; f.normalize(); return { f, l: V3().crossVectors(upV, f).normalize() }; };
const at = (C, bone, df, dl, du) => { const { f, l } = basis(C); return wpos(C, bone).addScaledVector(f, df).addScaledVector(l, dl).add(V3(0, du, 0)); };
const hideAll = () => { for (const C of CAST) { resetStretch(C); C.root.visible = C.blob.visible = false; } };
function place(C, P, yaw = 0) { resetPose(C); C.root.visible = C.blob.visible = true; C.root.position.copy(P); C.root.position.y = P.y || 0; C.root.rotation.set(0, yaw, 0); C.root.updateMatrixWorld(true); C.blob.position.set(P.x, 0.006, P.z); C.blob.scale.setScalar(0.55); }
const IDLE = new Map(NAMES.map((n, i) => [n, { clip: i % 2 ? 'idle' : 'standing_relax', off: i * 2.7 }]));
function idlePose(C, t, w = 1) { const n = NAME_OF.get(C), I = IDLE.get(n); clipPose(C, M, 'standing_relax', t * 0.8 + I.off, { weight: w }); }
const headOf = (C) => wpos(C, 'Head');
const HQ0 = new Map(CAST.map((C) => { C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true); return [C, B(C, 'Head').getWorldQuaternion(new THREE.Quaternion()).invert()]; }));
const _hq = new THREE.Quaternion();
function headFace(C) { B(C, 'Head').getWorldQuaternion(_hq); const v = V3(0, 0, 1).applyQuaternion(_hq.multiply(HQ0.get(C))); v.y = 0; return v.lengthSq() < 1e-6 ? basis(C).f.clone() : v.normalize(); }
const blinkVal = (t, seed = 0) => { const p = 2.6 + 1.7 * hsh(Math.floor((t + seed * 1.7) / 3) + seed * 3.3), ph = (t + seed * 1.7) % p; return ph < 0.2 ? Math.sin(Math.PI * ph / 0.2) : 0; };
// onset kata (VO) untuk gerak mikro kepala: 1 kata = 1 gerak, + denyut suku kata
const ONSETS = VW.map((w) => w[0]);
const SYL = VW.flatMap(([a, b, txt]) => { const n = Math.max(1, (txt.toLowerCase().match(/[aiueo]+/g) || []).length), d = Math.max(0.08, b - a); return Array.from({ length: n }, (_, i) => a + d * i / n); });
function rotWorld(bone, axis, ang) { if (Math.abs(ang) < 1e-5) return; bone.updateWorldMatrix(true, false);
  const qb = bone.getWorldQuaternion(new THREE.Quaternion()), qp = bone.parent.getWorldQuaternion(new THREE.Quaternion()); bone.quaternion.copy(qp.invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang).multiply(qb))); bone.updateWorldMatrix(false, true); }
function speakHead(C, t, amt = 1, seed = 0) {
  const tv = voT(t), { f, l } = basis(C); let nod = 0, tilt = 0, turn = 0;
  for (let k = 0; k < ONSETS.length; k++) { const u = tv - ONSETS[k]; if (u < 0) break; if (u > 0.6) continue;
    const p = Math.sin(Math.min(1, u / 0.12) * Math.PI / 2) * Math.exp(-u / 0.25), r1 = hsh(k + seed * 7.3), r2 = hsh(k * 3.1 + seed), r3 = hsh(k * 5.7 + seed * 2.1); nod += p * (0.025 + 0.05 * r1); tilt += p * (r2 - 0.5) * 0.1; turn += p * (r3 - 0.5) * 0.08; }
  for (let k = 0; k < SYL.length; k++) { const u = tv - SYL[k]; if (u < 0) break; if (u > 0.45) continue; const p = Math.sin(Math.min(1, u / 0.1) * Math.PI / 2) * Math.exp(-u / 0.14); nod += p * 0.018; tilt += p * (hsh(k * 2.3 + seed) - 0.5) * 0.025; }
  tilt += amt * 0.012 * Math.sin(t * 0.9 + seed);
  rotWorld(B(C, 'Head'), l, amt * nod); rotWorld(B(C, 'Head'), f, amt * tilt); rotWorld(B(C, 'Head'), upV, amt * turn); rotWorld(B(C, 'Spine02'), l, amt * nod * 0.25); }
// wajah: ekspresi per tokoh dari tabel EXPR (detik VO, crossfade 0,45 s); mulut hanya bila TOKOH ITU bicara
const EXPR = {};           // EXPR[nama] = [[tVO, 'ekspresi'], ...] diisi di common.js
function exprAt(n, t) { const tv = voT(t), L = EXPR[n] || [[0, 'neutral']]; let i = 0; for (let k = 0; k < L.length; k++) if (V(L[k][0]) <= t + 1e-6) i = k; const a = L[i][1], nx = L[i + 1]; if (!nx) return { expr: a }; const tn = V(nx[0]), k = ss(tn - 0.45, tn, t); return k > 0.001 ? { expr: a, expr2: nx[1], mix: k } : { expr: a }; }
function face(C, t) { const n = NAME_OF.get(C), on = talking(t, n), e = exprAt(n, t), tv = voT(t); const sd = CAST.indexOf(C);
  C.setFace({ ...e, open: on ? Math.min(0.95, talk(tv, 1.3)) : 0, round: on ? Math.max(0, Math.sin(tv * 9.3 + sd)) * 0.5 * talk(tv, 1.3) : 0, blink: blinkVal(t, sd * 0.7) });
  if (on) speakHead(C, t, 1, sd); return on; }
// kaki di lantai (tinggi telapak terendah = 0)
const FOOTV = new Map(CAST.map((C) => { C.root.updateMatrixWorld(true); const sk = C.skinned, v = V3(), idx = []; const n = sk.geometry.attributes.position.count; let minY = 9;
  for (let i = 0; i < n; i += 3) { sk.getVertexPosition(i, v); v.applyMatrix4(sk.matrixWorld); if (v.y < minY) minY = v.y; }
  for (let i = 0; i < n; i += 3) { sk.getVertexPosition(i, v); v.applyMatrix4(sk.matrixWorld); if (v.y < minY + 0.09) idx.push(i); }
  const step = Math.max(1, Math.floor(idx.length / 400)); return [C, idx.filter((_, k) => k % step === 0)]; }));
const _fv = V3();
function soleLow(C) { const sk = C.skinned; sk.skeleton.update(); let m = 9; for (const i of FOOTV.get(C)) { sk.getVertexPosition(i, _fv); _fv.applyMatrix4(sk.matrixWorld); if (_fv.y < m) m = _fv.y; } return m; }
function groundFix(C) { if (!C.root.visible) return; C.root.updateMatrixWorld(true); const low = soleLow(C), dy = -Math.max(-0.3, Math.min(0.35, low)); if (Math.abs(dy) > 1e-4) { C.root.position.y += dy; C.root.updateMatrixWorld(true); } C.blob.position.y = 0.006; }
globalThis.soleLow = soleLow;
// langkah mengikuti JARAK (kaki tidak meluncur): tabel jarak telapak tumpu per siklus klip walk
const WTAB = new Map();
function walkTab(C) { if (WTAB.has(C)) return WTAB.get(C);
  const clip = M.clips.walk, D = clip.duration, N = Math.max(48, Math.round(D * 60)), dt = D / N, rp = C.root.position.clone(), rr = C.root.rotation.clone(); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0);
  const cum = [0]; let pL = null, pR = null, pLow = null;
  for (let k = 0; k <= N; k++) { resetPose(C); clipPose(C, M, 'walk', k * dt, {}); C.root.updateMatrixWorld(true); const L = wpos(C, 'L_Sole'), R = wpos(C, 'R_Sole'), low = L.y <= R.y ? 'L' : 'R';
    if (k > 0) { const cur = low === 'L' ? L : R, prev = low === 'L' ? pL : pR, d = pLow === low ? -(cur.z - prev.z) : 0; cum.push(cum[k - 1] + Math.max(0, d)); } pL = L.clone(); pR = R.clone(); pLow = low; }
  resetPose(C); C.root.position.copy(rp); C.root.rotation.copy(rr); C.root.updateMatrixWorld(true);
  const len = Math.max(0.25, cum[N]), Wn = Math.round(N / 10), ext_ = (k) => { const m = Math.floor(k / N); return cum[k - m * N] + m * len; }, sm = [];
  for (let k = 0; k <= N; k++) { let a = 0; for (let j = -Wn; j <= Wn; j++) a += ext_(k + j); sm.push(0.12 * (a / (2 * Wn + 1)) + 0.88 * cum[k]); }
  for (let k = 1; k <= N; k++) sm[k] = Math.max(sm[k], sm[k - 1] + 1e-5); const off = sm[0]; for (let k = 0; k <= N; k++) sm[k] -= off; const sc = len / sm[N]; for (let k = 0; k <= N; k++) sm[k] *= sc;
  const T = { cum: sm, D, N, dt, len }; WTAB.set(C, T); return T; }
function walkPhase(C, S) { const T = walkTab(C), q = Math.max(0, S) / T.len, n = Math.floor(q), r = (q - n) * T.len; let lo = 0, hi = T.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T.cum[m] <= r) lo = m; else hi = m; }
  const span = Math.max(1e-6, T.cum[lo + 1] - T.cum[lo]); return n * T.D + (lo + Math.min(1, (r - T.cum[lo]) / span)) * T.dt; }
// jalan dengan ease: dari -> ke antara t0..t1 (jalur lurus atau titik antara), yaw1 = hadap akhir. Mengembalikan {P,yaw,moving,w}
function walkPath(C, pts, t0, t1, t, { yaw0 = 0, yaw1 = null } = {}) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; }
  const lin = cl((t - t0) / (t1 - t0)), u = (lin * lin * (3 - 2 * lin) * 0.45 + lin * 0.55) * tot; let s = u, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
  const P = pts[i].clone().lerp(pts[i + 1], Math.min(1, s / L[i])), dir = pts[i + 1].clone().sub(pts[i]); let travel = Math.atan2(dir.x, dir.z);
  let yaw = lerpYaw(yaw0, travel, ss(t0 - 0.05, t0 + 0.35, t)); if (yaw1 !== null) yaw = lerpYaw(yaw, yaw1, ss(t1 - 0.5, t1 + 0.1, t));
  const moving = t > t0 && t < t1; return { P, yaw, moving, S: u, done: t >= t1, w: ss(t0, t0 + 0.3, t) * (1 - ss(t1 - 0.3, t1, t)) }; }
function applyWalk(C, wk, t) { place(C, wk.P, wk.yaw); idlePose(C, t); if (wk.w > 0.002) clipPose(C, M, 'walk', walkPhase(C, wk.S + 0.4), { weight: wk.w }); groundFix(C); }

// ---------------- kamera close-up pembicara 16:9: kamera di DEPAN wajah (3/4), wajah di sepertiga, jangan memotong kepala ----------------
const SAMP = new Map();
let SAMPLING = false;
function sampleAll(t) { const k = Math.round(t * 24); if (SAMP.has(k)) return SAMP.get(k); const S = sceneAt(t); hideAll(); SAMPLING = true; try { S.perform(t); } finally { SAMPLING = false; } scene.updateMatrixWorld(true); const m = new Map(); for (const C of CAST) if (C.root.visible) m.set(C, { h: headOf(C).clone(), f: headFace(C), b: basis(C).f.clone(), chest: wpos(C, 'Spine02'), p: C.root.position.clone() }); SAMP.set(k, m); return m; }
const HTOP = new Map(CAST.map((C) => { C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true); return [C, new THREE.Box3().setFromObject(C.model || C.root).max.y - wpos(C, 'Head').y]; }));
const FACEOFF = 0.27;    // pusat wajah di atas tulang Head
// CU('rafi', t0, t1, {hf0, hf1, ang, side, fy, push:[delay,to], lookTo:'nama', dy, ots})   hf = tinggi bingkai di subjek (m)
function CU(who, t0, t1, o = {}) {
  const HFK = 1.3; o = { ...o, hf0: (o.hf0 ?? 1.0) * HFK, hf1: o.hf1 !== undefined ? o.hf1 * HFK : undefined };
  const { hf0 = 1.0, hf1 = null, ang = 0.55, side = 0, fy = 0.4, fov = 34, kind = 'cu', pushTo = 1.12, hold = 0.7, still = false, dy = 0, lead = 0.12, camBias = 0 } = o;
  return { t0, t1, kind, subj: who, dof: o.dof ?? 0.0035, maxblur: o.maxblur ?? 0.008, exK: o.exK,
    fx: still ? (o.fx || []) : [o.drift ? GC.drift({ t0, zoomPct_s: o.drift, panPct_s: 0 }) : GC.push({ t0: t0 + Math.min(hold, (t1 - t0) / 3), t1: t1 - 0.1, to: pushTo, ease: GC.EASE.asym(2, 1.6) }), ...(o.fx || [])],
    keys: () => { const C = CHARS[who], tm = (t0 + t1) / 2, m = sampleAll(Math.min(t1 - 0.05, Math.max(t0, tm))), r = m.get(C); if (!r) return [K(t0, [0, 1.6, 3], [0, 1.4, 0], 34), K(t1, [0, 1.6, 3], [0, 1.4, 0], 34)];
      const fc = r.h.clone().add(V3(0, FACEOFF + dy, 0)), dist = Math.min(2.7, hf0 / (2 * Math.tan(fov * Math.PI / 360))), fovE = 2 * Math.atan(hf0 / (2 * dist)) * 180 / Math.PI, f0 = (o.yaw !== undefined ? V3(Math.sin(o.yaw), 0, Math.cos(o.yaw)) : r.f.clone());
      const segD = (A, Bp, Pp) => { const ab = Bp.clone().sub(A), u = Math.max(0, Math.min(1, Pp.clone().sub(A).dot(ab) / ab.lengthSq())); return A.clone().addScaledVector(ab, u).distanceTo(Pp); };
      const camAt = (a, k = 1) => { const d = f0.clone().applyAxisAngle(upV, a); return V3(fc.x + d.x * dist * k, fc.y + 0.03, fc.z + d.z * dist * k); };
      const score = (p, relax) => { if (Math.abs(p.x) > 3.45 || p.z > 3.05 || p.z < -3.05) return -9; let mn = 9; for (const [D, q] of m) if (D !== C) { mn = Math.min(mn, (p.distanceTo(q.h) - 1.0) * relax, (p.distanceTo(q.chest) - 0.9) * relax, (segD(p, fc, q.h) - 0.5) * relax, (segD(p, fc, q.chest) - 0.45) * relax); } return mn; };
      let best = 0, bk = 1, bs = -99; const cands = []; for (let k = 0; k <= 15; k++) for (const sg of (side ? [side] : [1, -1])) cands.push(sg * (ang * 0.5 + k * 0.1));
      for (const kk of [1, 0.85]) for (const a of cands) { const sc = score(camAt(a, kk), 1); const tot = sc > 0.02 ? 5 - Math.abs(a) + (camAt(a, kk).z > fc.z ? camBias * 0.3 : 0) : sc; if (tot > bs) { bs = tot; best = a; bk = kk; } if (bs > 3) break; if (bs > 3) break; }
      if (!(bs > 0)) { for (const a of cands) { const sc = score(camAt(a, 0.7), 1); if (sc > bs - 5 && sc > -1) { bs = 5 + sc; best = a; bk = 0.7; } } }
      const p = camAt(best, bk), rt = V3().crossVectors(upV, fc.clone().sub(p).setY(0).normalize()).multiplyScalar(-1).normalize();      // kanan kamera
      const faceScreen = r.f.dot(rt), hfx = hf0 * (W / H), shift = -Math.sign(faceScreen || 1) * hfx * 0.14 * (o.noShift ? 0 : 1);
      const zmax = still ? 1 : Math.max(1, pushTo, o.drift ? 1.05 : 1), fyN = Math.max(fy, 0.5 - (0.5 / zmax - (HTOP.get(C) + 0.05 - FACEOFF - dy) / hf0)), eyeToCenter = (fyN - 0.5) * hf0;                                                                           // fy = tinggi mata dari atas bingkai (0..1)
      const tgt = fc.clone().add(V3(0, eyeToCenter + 0.0, 0)).addScaledVector(rt, -shift); const pos = p.clone().add(V3(0, eyeToCenter, 0)).addScaledVector(rt, -shift);
      const hf1v = hf1 ?? hf0; return [K(t0, pos, tgt, fovE, 'inout'), K(t1, pos, tgt, fovE * (hf1v / hf0), 'inout')]; } }; }

// ---------------- overlay 2D: caption, watermark, ekor ----------------
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
const COL = { ARIP: '#f2c36b', ERLANGGA: '#f0a79a', ASADUN: '#8fd0f0', RAFI: '#a9e0a6', AQIFU: '#c9b3f0', GURU: '#f0b877', NARASI: '#ffffff' };
const LABEL = { GURU: 'BU TUHA' };
const CAPS = (() => { const caps = []; let cur = null;
  for (let i = 0; i < VW.length; i++) { const [a, b, tx] = VW[i], prevEnd = i ? VW[i - 1][1] : 0, spk = SPK[(() => { let j = 0; for (let k = 0; k < SPK.length; k++) if (SPK[k][0] - 0.05 <= a) j = k; return j; })()][2];
    if (!cur || cur.words.length >= 6 || a - prevEnd > 0.5 || (/[.?!]$/.test(cur.words[cur.words.length - 1]) || (/,$/.test(cur.words[cur.words.length - 1]) && cur.words.length >= 3)) || spk !== cur.spk || b - cur.t0 > 3.6) { cur = { t0: a, words: [], end: b, spk }; caps.push(cur); } cur.words.push(tx); cur.end = b; }
  for (let i = 0; i < caps.length; i++) { const nx = caps[i + 1]; caps[i].text = caps[i].words.join(' ').toUpperCase().replace(/[,]$/, ''); caps[i].t1 = nx && nx.t0 - caps[i].end < 0.45 ? nx.t0 : caps[i].end + 0.3; } return caps; })();
globalThis.CAPS = CAPS;
function watermark() { const fs = 30 * W / 1080, x = 34 * W / 1920, y = 56 * H / 1080; og.save(); og.font = `900 ${fs}px M`; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.shadowColor = 'rgba(0,0,0,.45)'; og.shadowBlur = fs * 0.25; og.shadowOffsetY = fs * 0.05;
  og.fillStyle = 'rgba(255,255,255,.92)'; og.fillText('Gaje', x, y); const wG = og.measureText('Gaje').width; og.fillStyle = '#ffa630'; og.fillText('Lu', x + wG, y); og.restore(); }
function caption(t) { watermark(); if (Q.get('captions') === '0' || inJeda(t) || t > V(VO_END) + 0.3) return; const tv = voT(t); const c = [...CAPS].reverse().find((x) => tv >= x.t0 - 0.02 && tv < x.t1); if (!c) return;
  const u = tv - c.t0, size = 50 * H / 1080 * (1 + 0.06 * Math.max(0, 1 - u / 0.1)), cy = H * 0.9, col = COL[c.spk] || '#fff';
  og.save(); og.translate(W / 2, cy); og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.strokeStyle = 'rgba(15,12,25,.55)'; og.lineWidth = size * 0.16; og.shadowColor = 'rgba(0,0,0,.55)'; og.shadowBlur = size * 0.3; og.shadowOffsetY = size * 0.05;
  og.strokeText(c.text, 0, 0); og.shadowColor = 'transparent'; og.fillStyle = col; og.fillText(c.text, 0, 0); og.restore();
  if (c.spk !== 'NARASI') { const fs = 26 * H / 1080, lb = LABEL[c.spk] || c.spk; og.save(); og.font = `700 ${fs}px O`; const tw = og.measureText(lb).width + fs * 0.9, h = fs * 1.5, x = W / 2, y = cy - size * 0.9 - h * 0.35;
    og.fillStyle = 'rgba(18,18,28,.62)'; og.beginPath(); og.roundRect(x - tw / 2, y - h / 2, tw, h, h / 2); og.fill(); og.strokeStyle = col; og.lineWidth = fs * 0.08; og.stroke(); og.fillStyle = col; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(lb, x, y + fs * 0.04); og.restore(); } }
// ekor teks penutup 4,5 s: 'IMAN • ISLAM • IHSAN' (+0,3 s) lalu kalimat (+1,5 s), fade hitam di 0,8 s terakhir
function ending(t) { const t0 = V(VO_END), u = t - t0; if (u < 0) return; const fadeIn = ss(0, 1.2, u) * 0.28; og.save(); og.fillStyle = `rgba(14,10,24,${fadeIn})`; og.fillRect(0, 0, W, H);
  const k1 = ss(0.3, 0.9, u), k2 = ss(1.5, 2.1, u), fo = 1 - ss(TAIL - 0.8, TAIL, u); og.globalAlpha = fo; og.textAlign = 'center'; og.textBaseline = 'middle';
  if (k1 > 0.001) { const fs = 92 * H / 1080 * (0.95 + 0.05 * k1); og.globalAlpha = fo * k1; og.font = `700 ${fs}px O`; og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = fs * 0.22; og.fillStyle = '#fff'; if ('letterSpacing' in og) og.letterSpacing = `${fs * 0.06}px`; og.fillText('IMAN • ISLAM • IHSAN', W / 2, H * 0.42); if ('letterSpacing' in og) og.letterSpacing = '0px'; }
  if (k2 > 0.001) { const fs = 42 * H / 1080; og.globalAlpha = fo * k2; og.font = `700 ${fs}px O`; og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = fs * 0.25; og.fillStyle = '#ffd9a8'; og.fillText('Tiga unsur yang membimbing kehidupan seorang Muslim.', W / 2, H * 0.54); }
  og.restore(); }
function fadeBlack(a) { if (a <= 0) return; og.save(); og.fillStyle = `rgba(0,0,0,${cl(a)})`; og.fillRect(0, 0, W, H); og.restore(); }
// OTS: kamera di belakang bahu 'over' menghadap 'who' (bahu = latar depan); TILT: close-up lalu miring ke titik sasaran; INS: insert tangan/benda dengan push pelan
function OTS(who, over, t0, t1, o = {}) { const { back = 1.3, side = 0.7, hf = 1.4, dy = 0.12, fov0 = 30 } = o;
  return { t0, t1, kind: 'ots', dof: o.dof ?? 0.004, maxblur: 0.009, fx: [GC.push({ t0: t0 + 0.7, t1: t1 - 0.1, to: o.pushTo ?? 1.08, ease: 'sineInOut' })],
    keys: () => { const m = sampleAll((t0 + t1) / 2), a = m.get(CHARS[who]), b = m.get(CHARS[over]); const d = a.h.clone().sub(b.h).setY(0).normalize(), rt = V3(-d.z, 0, d.x); let p = null; for (const sg of [1, -1]) { const q = b.h.clone().addScaledVector(d, -back).addScaledVector(rt, side * sg).add(V3(0, dy, 0)); let ok = Math.abs(q.x) < 3.7 && q.z < 3.3; for (const [D, r] of m) if (D !== CHARS[who] && D !== CHARS[over]) ok = ok && q.distanceTo(r.h) > 0.8; if (ok && !p) p = q; } p = p || b.h.clone().addScaledVector(d, -back).addScaledVector(rt, side).add(V3(0, dy, 0)); const tg = a.h.clone().add(V3(0, 0.02, 0));
      const dist = p.distanceTo(tg), fov = 2 * Math.atan(hf / (2 * dist)) * 180 / Math.PI; return [K(t0, p, tg, fov), K(t1, p, tg, fov)]; } }; }
function TILT(who, t0, t1, tgtFn, o = {}) { const base = CU(who, t0, t1, { ...o, still: true, hf0: o.hf0 ?? 1.0 });
  return { ...base, kind: 'tilt', fx: [], keys: () => { const k = base.keys(), p = k[0].pos, tg2 = tgtFn(), ta = o.tilt ?? [0.7, 1.6]; return [K(t0, p, k[0].tgt, k[0].fov), K(t0 + ta[0], p, k[0].tgt, k[0].fov), K(Math.min(t1 - 0.05, t0 + ta[1]), p, tg2, (o.fovTo ?? 26)), K(t1, p, tg2, (o.fovTo ?? 26) * 0.96)]; } }; }
const INS = (t0, t1, a, b = a, o = {}) => ({ t0, t1, kind: 'ins', keys: [K(t0, a[0], a[1], a[2] ?? 28, 'inout'), K(t0 + (o.hold ?? 0), a[0], a[1], a[2] ?? 28, 'inout'), K(t1, b[0], b[1], b[2] ?? a[2] ?? 28, 'inout')], fx: o.fx || [], dof: o.dof ?? 0.0025, maxblur: o.maxblur ?? 0.007 });
