// ===== EP1: paket pose halus (salinan ep4/p3_common.js baris 7-11, 16-28, 231-277 + ep4/p1_common.js 61-86; fungsi murni dari t) =====
const PHI = Math.PI;
globalThis.IK_ITER = 32; globalThis.IK_G0 = 0.5; globalThis.IK_DESC = 0;          // gjinteract.reachPalm: iterasi IK lebih banyak + redaman 0,4 (telapak tak meleset acak dari pose klip yang jauh)
globalThis.ARMS_NOLIMIT = 1;        // gjinteract.limitArm: batas puntir bahu +-80 menjepit lalu MELOMPAT tanda di +-180 (Upperarm 157 derajat dalam 1 frame: Mawar 96.96/97.33/98.21/99.92 s, Adit, Satria): dimatikan
globalThis.WALK_SMOOTH = 1;       // _ep4_b.walkTab: laju fase klip jalan minimal 40% rata-rata (tabel kaki lama punya plato -> kaki melompat 0,3-0,5 m dalam 1 frame)
globalThis.SOFT_LOOK = 1;         // gjinteract.lookAtPoint: batas yaw/pitch lunak (tanh) + memudar saat target di belakang (dulu +70 <-> -70 dalam 1 frame)
globalThis.P3_POSEFILTER = 1;     // _ep4_z: pose akhir = rata-rata berbobot 1-4-6-4-1 dari t-2/24..t+2/24 (?pf=0 mematikan untuk A/B)
const e01 = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const pls = (a, b, t, r = 0.4) => (globalThis.__gk = ss(a, a + r, t) * (1 - ss(b - r, b, t)));      // ramp halus (0,4 s) naik-turun; nilai terakhir disimpan di __gk = bobot gestur yang sedang dipanggil
// ANTI-LONCAT LENGAN (6 Des 2026, popscan): gestur IK (pointAt/shrug/armsCrossed/handsOnHips/clap/hand) dulu menimpa pose klip PENUH begitu k > 0.01 -> lengan meloncat 200-900 px dalam 1 frame
// di awal/akhir tiap jendela gestur. Sekarang rotasi tulang lengan di-slerp dari pose klip ke hasil IK dengan bobot halus gw(k) = ss(0, 0.8, k) (blend ~0,25-0,45 s mengikuti ramp pls), seperti handBlend.
const gw3 = (k) => ss(0.0, 0.8, k), ARMB3 = (C) => ['L_', 'R_'].flatMap((P) => ['Upperarm', 'Forearm', 'Hand'].map((x) => C.bones[P + x]).filter(Boolean));
function blended3(fn) { return function (C, ...a) { const w = gw3(globalThis.__gk ?? 1); if (w >= 0.999) return fn(C, ...a); const bs = ARMB3(C), q0 = bs.map((b) => b.quaternion.clone()); const r = fn(C, ...a);
  if (w > 0.002) { for (let i = 0; i < bs.length; i++) { const qi = bs[i].quaternion.clone(); bs[i].quaternion.copy(q0[i]).slerp(qi, w); } } else for (let i = 0; i < bs.length; i++) bs[i].quaternion.copy(q0[i]); C.root.updateMatrixWorld(true); return r; }; }
// POLE SEJAJAR (popscan): pole siku yang hampir sejajar dengan arah target membalik siku 100+ derajat per frame (Satria shrug 2.9/3.1/3.4 s, Mawar 98.7 s, Adit 30-32 s, dst).
// Diperbaiki di sumber: jrig.ik mencampur pole ke arah 'siku ke belakang' (globalThis.__IK_F = depan badan) bila sudut < 30 derajat; arm() (acting helper) dan reachPalm mengisi __IK_F.
arm = function (C, P, target, pf, pl, pu) { const { f, l } = basis(C), sh = wpos(C, P + 'Upperarm'); globalThis.__IK_F = f;
  ik(B(C, P + 'Upperarm'), B(C, P + 'Forearm'), B(C, P + 'Hand'), target, sh.clone().addScaledVector(f, pf).addScaledVector(l, pl).add(V3(0, pu, 0))); globalThis.__IK_F = null; if (globalThis.IK_DBG) globalThis.IK_DBG.push([C.name, P, 0, 0, false, globalThis.IK_STK ? new Error().stack.split('\n').slice(2, 7).join('|') : '', B(C, P + 'Upperarm').quaternion.toArray(), 'arm']); };
pointAt = blended3(pointAt); shrug = blended3(shrug); armsCrossed = blended3(armsCrossed); handsOnHips = blended3(handsOnHips); clap = blended3(clap);
const exOf = (list, t) => { for (const [u, v] of list) if (t < u) return v; return list[list.length - 1][1]; };      // [[sampai, nilai], ...]
const PF_CACHE = new Map();
function p3Snap(cast) { return cast.map((C) => { const q = []; for (const k in C.bones) q.push(C.bones[k].quaternion.clone()); return { vis: !!C.root.visible, p: C.root.position.clone(), r: C.root.quaternion.clone(), q, hip: C.bones.Hip ? C.bones.Hip.position.clone() : null }; }); }
// PENSTABIL LANGKAH LENGAN (popscan 6 Des): sisa diskontinuitas IK (lengan loncat > 50 derajat antar dua frame di zona dekat bahu, cabang solusi berpindah) tidak bisa dibuang tanpa blend.
// Murni fungsi dari t (jendela t +- 6 frame dari pose mentah, tanpa state): bila satu lengan punya langkah > 50 derajat antara dua sampel berurutan, lengan di-crossfade (smoothstep) dari pose sebelum-langkah
// ke pose sesudah-langkah selama +-5 frame (0,42 s) berpusat di langkah itu; pose sebelum/sesudah ditahan di sisi masing-masing. Lebih dari satu langkah -> rata-rata Gauss jendela penuh.
const ARM_STEP_DEG = 32, ARM_BONES = ['Upperarm', 'Forearm', 'Hand'];
function armDestep3(C, ci, nm, cur, wide) {
  for (const P of ['L_', 'R_']) { const ids = ARM_BONES.map((b) => nm.indexOf(P + b)); if (ids.some((i) => i < 0)) continue;
    const seq = []; let ok = true; for (let k = -6; k <= 6; k++) { if (k === 0) { seq.push(cur); continue; } const w = wide.find((x) => x.k === k); if (!w || !w.s || !w.s[ci].vis) { seq.push(null); } else seq.push(w.s[ci]); }
    if (!cur.vis) continue; const at0 = 6; const get = (j) => { const x = seq[j]; return x ? ids.map((i) => x.q[i]) : null; };
    const ang = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, 2 * Math.acos(Math.min(1, Math.abs(a[i].dot(b[i]))))); return m * 180 / Math.PI; };
    const steps = []; for (let j = 0; j < 12; j++) { const a = get(j), b = get(j + 1); if (a && b && ang(a, b) > ARM_STEP_DEG) steps.push(j); }
    if (!steps.length) continue; const bs = ids.map((i) => C.bones[nm[i]]); let out;
    if (steps.length === 1) { const j = steps[0] - at0, H = 5, u = (0 - (j + 0.5) + H) / (2 * H), w = Math.min(1, Math.max(0, u)), ws = w * w * (3 - 2 * w), A = get(at0 + Math.min(0, j)), B = get(at0 + Math.max(0, j + 1)); if (!A || !B) continue; out = A.map((q, i) => q.clone().slerp(B[i], ws)); }
    else { out = ARM_BONES.map((_, bi) => { let x = 0, y = 0, z = 0, w = 0, ref = null; for (let j = 0; j < 13; j++) { const g = get(j); if (!g) continue; const q = g[bi], wt = Math.exp(-0.5 * Math.pow((j - at0) / 2.5, 2)); if (!ref) ref = q; const sg = q.dot(ref) < 0 ? -1 : 1; x += sg * q.x * wt; y += sg * q.y * wt; z += sg * q.z * wt; w += sg * q.w * wt; } return new THREE.Quaternion(x, y, z, w).normalize(); }); }
    bs.forEach((b, i) => b.quaternion.copy(out[i])); }
}
globalThis.P3_FILTER = (t, evalAt, cast) => {
  const W = (Q.get('pfw') || globalThis.P3_PF_W || '1,4,6,4,1').toString().split(',').map(Number), WC = W[2], samp = [], FR = 24, key = (x) => Math.round(x * FR * 1000);
  const RW = 6, wide = [];       // jendela lebar untuk penstabil langkah lengan (lihat armDestep3)
  for (let k = -RW; k <= RW; k++) { if (k === 0) continue; const tk = t + k / FR; if (tk < 0 || tk > (t <= 155.9384 ? 155.9384 : DURATION)) { wide.push({ k, s: null }); continue; } const ky = key(tk); let sn = PF_CACHE.get(ky); if (!sn) { evalAt(tk); sn = p3Snap(cast); PF_CACHE.set(ky, sn); if (PF_CACHE.size > 60) PF_CACHE.delete(PF_CACHE.keys().next().value); } wide.push({ k, s: sn }); }
  for (let k = -2; k <= 2; k++) { if (k === 0) continue; const tk = t + k / FR; if (tk < 0 || tk > (t <= 155.9384 ? 155.9384 : DURATION)) continue; const ky = key(tk); let sn = PF_CACHE.get(ky); if (!sn) { evalAt(tk); sn = p3Snap(cast); PF_CACHE.set(ky, sn); if (PF_CACHE.size > 60) PF_CACHE.delete(PF_CACHE.keys().next().value); } samp.push({ w: W[k + 2], s: sn }); }
  const res = evalAt(t), cur = p3Snap(cast), names = (C) => Object.keys(C.bones);
  cast.forEach((C, ci) => { const c = cur[ci]; if (!c.vis) return; const use = samp.filter((x) => x.s[ci].vis && x.s[ci].p.distanceTo(c.p) < 0.5); if (!use.length) return;
    const wsum = WC + use.reduce((a, x) => a + x.w, 0), P = c.p.clone().multiplyScalar(WC / wsum); for (const x of use) P.addScaledVector(x.s[ci].p, x.w / wsum);
    const avgQ = (get) => { const all = [{ q: get(c), w: WC }, ...use.map((u) => ({ q: get(u.s[ci]), w: u.w }))], ad = (a, b) => 1 - Math.abs(a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w);
      let m = all[0], best = 1e9; for (const x of all) { let sd = 0; for (const y of all) sd += ad(x.q, y.q); if (sd < best) { best = sd; m = x; } }          // medoid: buang sampel pencilan (> 70 deg dari medoid) = lonjakan/flip 1-2 frame (IK, twist, pole) tidak ikut dirata-rata
      let x = 0, y = 0, z = 0, w = 0; for (const u of all) { if (ad(u.q, m.q) > 0.181) continue; const sg = (u.q.x * m.q.x + u.q.y * m.q.y + u.q.z * m.q.z + u.q.w * m.q.w) < 0 ? -1 : 1; x += sg * u.q.x * u.w; y += sg * u.q.y * u.w; z += sg * u.q.z * u.w; w += sg * u.q.w * u.w; }
      return new THREE.Quaternion(x, y, z, w).normalize(); };
    C.root.position.copy(P); C.root.quaternion.copy(avgQ((s) => s.r)); names(C).forEach((k, bi) => C.bones[k].quaternion.copy(avgQ((s) => s.q[bi])));
    if (C.bones.Hip && c.hip) { const h = c.hip.clone().multiplyScalar(WC / wsum); for (const u of use) h.addScaledVector(u.s[ci].hip, u.w / wsum); C.bones.Hip.position.copy(h); }
    armDestep3(C, ci, names(C), c, wide);
    C.root.updateMatrixWorld(true); if (C.blob && C.blob.visible && C.bones.L_Foot) { const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot'); C.blob.position.x = (a.x + b.x) / 2; C.blob.position.z = (a.z + b.z) / 2 + 0.02; } });
  return res; };
// ---------------- 7. aktor per frame ----------------
const REST3 = (C, P) => at(C, 'Hip', 0.15, S_P(P) * 0.28, 0.12);
// handBlend: IK tangan lalu rotasi tulang lengan di-slerp dari pose klip (bobot w): tanpa ini lengan 'menjepret' dari pose klip ke solusi IK (siku berbalik > 100 derajat dalam 1 frame)
const handBlend = (C, P, tgt, w, o = {}) => { if (w < 0.005) return; const bs = ['Upperarm', 'Forearm', 'Hand'].map((x) => C.bones[P + x]), q0 = bs.map((b) => b.quaternion.clone()); hand(C, P, tgt, o);
  if (w < 0.999) { for (let i = 0; i < 3; i++) { const qi = bs[i].quaternion.clone(); bs[i].quaternion.copy(q0[i]).slerp(qi, w); } C.root.updateMatrixWorld(true); } };
globalThis.handBlend = handBlend;
const reachK = (C, P, tgt, k, n = V3(0, 1, 0)) => { if (k > 0.01) { handBlend(C, P, REST3(C, P).lerp(tgt, k), ss(0.02, 0.45, k), { n }); } };
const chest3 = (C, f = 0.32, l = 0, u = 0.0) => at(C, 'Spine02', f, l, u);
const pinchOf3 = (C, P) => (pinchPoint(C, P) || wpos(C, P + 'Palm')), upQ3 = (yaw) => new THREE.Quaternion().setFromAxisAngle(upV, yaw);
const hop3 = (C, a, b, h, n = 1) => { const t = globalThis.__t3; if (t > a && t < b) { C.root.position.y += Math.abs(Math.sin((t - a) / (b - a) * PHI * n)) * h; C.root.updateMatrixWorld(true); } };
function crouch3(C, d) { C.root.updateMatrixWorld(true); const Ps = ['L_', 'R_'], fp = Ps.map((P) => wpos(C, P + 'Foot')), fq = Ps.map((P) => B(C, P + 'Foot').getWorldQuaternion(new THREE.Quaternion()));
  C.root.position.y -= d; C.root.updateMatrixWorld(true); legsPlant(C, fp);
  Ps.forEach((P, i) => { const fb = B(C, P + 'Foot'); fb.parent.updateMatrixWorld(true); const pq = fb.parent.getWorldQuaternion(new THREE.Quaternion()); fb.quaternion.copy(pq.invert().multiply(fq[i])); }); C.root.updateMatrixWorld(true); }      // telapak tetap rata
// ---- p1_common: dialog, orientasi, tangan ----
const FACEOFF = new Map([[sat, 0.10], [ucup, 0.03], [rey, 0.08], [adit, 0.10], [budi, 0.03], [mawar, 0.06], [wati, 0.10]]);
// ---- who talks to whom (data: audio4/partN_spk.json): the addressee of a line = previous speaker (<=1.2 s) else next speaker; everybody else listens to the speaker ----
function dlgSpan(j) { const s = SPK[j]; if (!s || s[2] === 'NARASI') return null; const p = SPK[j - 1], n = SPK[j + 1]; let lis = null;
  if (p && p[2] !== 'NARASI' && p[2] !== s[2] && s[0] - p[1] < 1.2) lis = p[2]; else if (n && n[2] !== 'NARASI' && n[2] !== s[2] && n[0] - s[1] < 1.2) lis = n[2];
  return { spk: s[2], lis }; }
function cinYaw(name, j, posOf, base, bias) { const d = dlgSpan(j); if (!d) return base; let tgt = null;
  if (d.spk === name) tgt = d.lis; else if (d.lis === name) tgt = d.spk; else tgt = d.spk;                   // speaker -> addressee, addressee -> speaker, bystanders -> speaker
  if (!tgt || tgt === name) return base; const a = posOf(name), b = posOf(tgt); if (!a || !b) return base; return lerpYaw(yawFrom(a, b), base, name === 'BUDI' || name === 'UCUP' ? Math.max(bias, 0.8) : bias); }       // hair hides Budi's / Ucup's face from the side: they stay mostly frontal
// body yaw of `name` at time t: faces the other person of the current line (body + head), blended back toward `base` (the camera side) by `bias`; changes smoothly around each line start
function orientAt(name, t, posOf, base, bias = 0.2) { let j = 0; while (j + 1 < SPK.length && SPK[j + 1][0] - 0.25 <= t) j++;
  const k = ss(SPK[j][0] - 0.25, SPK[j][0] + 0.3, t), y1 = cinYaw(name, j, posOf, base, bias), y0 = j > 0 ? cinYaw(name, j - 1, posOf, base, bias) : base; return lerpYaw(y0, y1, k); }
globalThis.UPRIGHT_LOOK = true; const upright = (C) => leanSpine(C, V3(1, 0, 0), 0); globalThis.upright = upright;      // upright(C): Spine01->Spine02 exactly vertical (removes the clip's own 5-9 deg slouch); call right after play(), before the hands      // Irav 3 Des butir 20: gaze = head yaw only (gjinteract lookAtPoint), body turns by yaw, never by lean/tilt
// torso YAW toward a world point while the legs keep walking (upright: only rotation about the vertical axis). Difference < ~40 deg: head only (no twist); > ~55 deg: the whole upper body turns to full (smooth ramp). Call BEFORE lookAtPoint (the head sits on the twisted chest).
function twistTo(C, p, k = 1, max = 0.7) { const { f } = basis(C), d = p.clone().sub(wpos(C, 'Hip')).setY(0).normalize(); let a = Math.atan2(d.x, d.z) - Math.atan2(f.x, f.z); a = Math.atan2(Math.sin(a), Math.cos(a)); a = Math.max(-1.3, Math.min(1.3, a)) * ss(0.7, 0.95, Math.abs(a)) * k;
  rotWorld(B(C, 'Spine01'), upV, a * 0.5); rotWorld(B(C, 'Spine02'), upV, a * 0.5); }

// during a line the speaker and the addressee twist their torso toward each other (walking scenes: the legs keep going); `who` = map NAME -> character
function dlgNow(t) { let j = 0; while (j + 1 < SPK.length && SPK[j + 1][0] - 0.05 <= t) j++; return dlgSpan(j); }
function twistPairs(t, who, k = 1) { let j = 0; while (j + 1 < SPK.length && SPK[j + 1][0] - 0.2 <= t) j++; const d = dlgSpan(j), s = SPK[j]; if (!d || !d.lis) return; const w = k * ss(s[0] - 0.2, s[0] + 0.4, t) * (1 - ss(s[1] - 0.2, s[1] + 0.1, t)), A = who[d.spk], Bc = who[d.lis]; if (!A || !Bc || w < 0.01) return;
  A.root.updateMatrixWorld(true); twistTo(A, headOf(Bc), w); twistTo(Bc, headOf(A), w * 0.8); }

// ================= P1 common: the living room (S1-S3, 0-38.9 s) is ONE continuous choreography, living(t) poses Satria + Ucup + bottle + map for any t =================
// Irav (2 Des): no gudang. Satria is already at home, puzzled, lifts the bottle with the map and looks at it, then opens it. Ucup is in the frame from the first second (on a stool, bored),
// walks over while the map is on the table, and is at Satria's side at 14.1 ("Kak, itu apa, Kak?").
// Coordinates: living room local (x -3.5..3.5, z -2.5..2.5, camera side +z). Satria stands BEHIND the table (z = -0.62) facing +z (the lens); +x = his left = the right of the frame.
const hand = (C, P, target, o = {}) => reachPalm(C, P, target, { stretch: true, ...o }); globalThis.hand = hand;
const handMap = (C, P, target, o = {}) => { const e = hand(C, P, target, o); setHand(C, P, 'pinch', 1); return e; };      // tangan menjepit tepi peta/kertas: ibu jari + telunjuk, jari lain menekuk (3 Des) globalThis.gripCurl = gripCurl;