// ================= P3 ALIVE (animator, 5 Des 2026): karakter HIDUP tiap saat (sampai 186,2 s) =================
// Semua fungsi murni dari t + seed per karakter (hsh), tanpa Math.random, tanpa state antar frame. ?alive=0 mematikan (A/B).
// Lapisan: (1) aliveBase: napas, goyang badan, perpindahan berat badan kaki ke kaki (akar geser 2-3 cm + pinggul miring, kaki DIKUNCI IK ke tanah), (2) aliveGest: kepala melayang pelan,
// gestur diam sesekali menurut watak (garuk, kacamata, rambut, dagu, hitung, tunjuk, pinggul, lompat kecil), gestur tangan saat bicara (per frasa), reaksi pada kalimat (angguk/geleng/miring/kaget/tawa),
// (3) glanceOf: lirikan ke teman/batu/air terjun. BUSY = jendela tangan yang sudah dipakai skrip (gestur lama + aksi benda) supaya tidak bertabrakan.
const ALV = new URLSearchParams(location.search).get('alive') !== '0', ALV_END = 186.2;
const ALV_K = (t) => (ALV ? ss(0.5, 1.3, t) * (1 - ss(185.5, ALV_END, t)) * (t >= 54.86 && t < 58.14 ? 0 : 1) : 0);
const SPKN = { SATRIA: 'sat', UCUP: 'ucup', REYHAN: 'rey', ADIT: 'adit', BUDI: 'budi', MAWAR: 'mawar' };
// watak: amp = besar gestur bicara; gl = gestur diam; sp = jenis gestur bicara; rx = reaksi
const PERS = {
  sat: { amp: 0.7, gl: ['scratch', 'rub', 'point', 'chin', 'hips'], sp: ['open', 'open', 'tick', 'raise'], rx: { nod: 0.5, startle: 0.4, shake: 0.2 } },
  ucup: { amp: 1.0, gl: ['bounce', 'point', 'scratch', 'bounce', 'wiggle'], sp: ['both', 'raise', 'open', 'both'], rx: { nod: 0.4, startle: 0.8, shake: 0.0 } },
  rey: { amp: 1.5, gl: ['wiggle', 'hips', 'point', 'scratch', 'rub', 'wiggle'], sp: ['both', 'raise', 'both', 'open'], rx: { nod: 0.3, startle: 0.9, shake: 0.5 } },
  adit: { amp: 0.8, gl: ['glasses', 'glasses', 'chin', 'chin', 'point'], sp: ['tick', 'both', 'tick', 'open'], rx: { nod: 0.6, startle: 0.2, shake: 0.4 } },
  budi: { amp: 0.8, gl: ['count', 'chin', 'count', 'scratch', 'point'], sp: ['open', 'tick', 'both'], rx: { nod: 0.6, startle: 0.4, shake: 0.2 } },
  mawar: { amp: 0.7, gl: ['hair', 'hair', 'hips', 'chin', 'hair'], sp: ['open', 'raise', 'tick'], rx: { nod: 0.4, startle: 0.5, shake: 0.2 } },
};
// jendela tangan terpakai [mulai, selesai, 'L'|'R'|'LR'] (dari gestur lama world3 + aksi benda); jendela diberi bantalan 0,4 s saat dicek
const BUSY = {
  ucup: [[0, 2.7, 'LR'], [3.2, 10.4, 'LR'], [19.8, 22.4, 'R'], [40.2, 42.6, 'R'], [46.8, 48.9, 'R'], [50.8, 52.8, 'R'], [66, 69, 'LR'], [76.0, 78.8, 'R'], [114, 117.6, 'LR'], [169, 186.3, 'LR']],
  sat: [[2.3, 3.9, 'LR'], [8.3, 25.8, 'L'], [37.3, 40.1, 'R'], [50.8, 52.8, 'LR'], [58.2, 60.6, 'R'], [67.5, 76.4, 'LR'], [127.6, 129.1, 'LR'], [131.8, 134.4, 'LR'], [162.3, 186.3, 'LR']],
  rey: [[22.2, 25.3, 'LR'], [60.3, 62.7, 'LR'], [63.4, 67.4, 'LR'], [87.2, 89.5, 'LR'], [93, 99.6, 'R'], [124.2, 127.5, 'LR'], [129, 131.9, 'R'], [132, 136.3, 'LR'], [150, 153.5, 'LR'], [155.9, 159.3, 'LR'], [169, 186.3, 'LR']],
  adit: [[25.7, 32.9, 'R'], [63.2, 65.6, 'R'], [79.4, 82.9, 'LR'], [83, 88.5, 'LR'], [143.2, 150.1, 'R'], [159.2, 162.2, 'LR'], [169, 186.3, 'LR']],
  budi: [[65.5, 71.8, 'LR'], [90, 93.7, 'R'], [112, 118.2, 'LR'], [118, 121.4, 'LR'], [169, 186.3, 'LR']],
  mawar: [[26.0, 54.9, 'R'], [33.2, 36.4, 'LR'], [94, 100.6, 'LR'], [118.2, 121.8, 'R'], [136.5, 143.3, 'LR'], [169, 186.3, 'LR']],
};
const busyHand = (n, P, a, b) => (BUSY[n] || []).some(([u, v, h]) => h.includes(P[0]) && a < v + 0.4 && b > u - 0.4);
const PHR = (() => { const o = []; let cur = null; for (let i = 0; i < VW.length; i++) { const [a, b, tx] = VW[i], nm = SPKN[spkAt(a + 0.02)]; if (!nm) { cur = null; continue; } const pe = i ? VW[i - 1][1] : 0, pl = i ? VW[i - 1][2] : '';
  if (!cur || cur.n !== nm || a - pe > 0.3 || /[.?!,]$/.test(pl)) { cur = { n: nm, a, b, end: tx, txt: '' }; o.push(cur); } cur.b = b; cur.end = tx; cur.txt += tx + ' '; } return o; })();
globalThis.PHR = PHR; globalThis.IDLSLOT = (n, t) => idleSlot(n, t);
const speakingAt = (n, t) => PHR.some((p) => p.n === n && t >= p.a - 0.05 && t <= p.b + 0.1);
const phraseAt = (n, t) => PHR.find((p) => p.n === n && t >= p.a - 0.05 && t <= p.b + 0.1);
const handUsable = (n, P, a, b) => !busyHand(n, P, a, b);

// ---- (1) dasar: napas + goyang + berat badan (kaki dikunci) ----
function aliveBase(C, n, t, v) { const K = ALV_K(t) * (1 - ss(0.04, 0.25, v)); if (K < 0.01) return; const ix = IX3[n], ph = ix * 1.9 + 0.6, { f, l } = basis(C);
  C.root.updateMatrixWorld(true); const Ps = ['L_', 'R_'], fp = Ps.map((P) => wpos(C, P + 'Foot')), fq = Ps.map((P) => B(C, P + 'Foot').getWorldQuaternion(new THREE.Quaternion()));
  const Tw = 4.6 + ix * 0.8, ws = 0.65 * Math.sin(2 * PHI * t / Tw + ph) + 0.35 * Math.sin(2 * PHI * t / (Tw * 0.41) + ph * 2), sh = ws * 0.03 * K;      // perpindahan berat badan (periode 4,6-8,6 s)
  C.root.position.addScaledVector(l, sh); if (C.blob) C.blob.position.addScaledVector(l, sh); C.root.updateMatrixWorld(true);
  rotWorld(B(C, 'Hip'), f, -ws * 0.045 * K); rotWorld(B(C, 'Spine02'), f, ws * 0.03 * K); C.root.updateMatrixWorld(true);
  legsPlant(C, fp); Ps.forEach((P, i) => { const fb = B(C, P + 'Foot'); fb.parent.updateMatrixWorld(true); const pq = fb.parent.getWorldQuaternion(new THREE.Quaternion()); fb.quaternion.copy(pq.invert().multiply(fq[i])); }); C.root.updateMatrixWorld(true);
  rotWorld(B(C, 'Spine02'), l, 0.022 * K * Math.sin(2 * PHI * t * 0.27 + ph));                                                 // napas (dada naik-turun)
  rotWorld(B(C, 'Waist'), upV, 0.05 * K * Math.sin(2 * PHI * t / (6.1 + ix * 0.9) + ph * 1.3)); }                               // goyang badan pelan

// ---- (2) gestur ----
const IDL = new Map();
function idleSlot(n, t) { const Ls = 6.8 + 3.4 * hsh(IX3[n] * 3.1 + 0.5), k = Math.floor(t / Ls), key = n + '|' + k; if (IDL.has(key)) return IDL.get(key);
  const h1 = hsh(k * 7.3 + IX3[n] * 11.1), h2 = hsh(k * 3.7 + IX3[n] * 5.3 + 2), h3 = hsh(k * 5.9 + IX3[n] * 1.9 + 4), gl = PERS[n].gl, a = k * Ls + 0.8 + h1 * (Ls - 4.2), d = 1.8 + 1.0 * h2, type = gl[Math.floor(h3 * gl.length) % gl.length];
  const P = type === 'glasses' ? 'R_' : h2 > 0.5 ? 'R_' : 'L_', hands = ['bounce', 'wiggle'].includes(type) ? 'LR' : P[0];
  let ok = a > 1.0 && a + d < 185.0 && !(a < 58.3 && a + d > 54.7) && !PHR.some((p) => p.n === n && p.b > a - 0.3 && p.a < a + d + 0.3);
  if (ok) for (const h of hands) if (busyHand(n, h + '_', a, a + d)) ok = false;
  if (ok && Math.max(Vd(n, a), Vd(n, a + d / 2), Vd(n, a + d)) > 0.2) ok = false;
  const s = ok ? { a, d, type, P, seed: h3 } : null; IDL.set(key, s); return s; }
const pnt = (C, P, tgt) => { const sh = wpos(C, P + 'Upperarm'); return sh.clone().add(tgt.clone().sub(sh).setLength(C.armL * 0.95)); };
function idleGest(C, n, t) { const s = idleSlot(n, t); if (!s || t < s.a || t > s.a + s.d) return; const k = pls(s.a, s.a + s.d, t, 0.5) * ALV_K(t), u = t - s.a, sd = S_P(s.P), P = s.P;
  const hk = n === 'rey' ? 1.5 : 1.15, hd = (f, l2, up) => at(C, 'Head', f * hk, l2 * hk, up);
  switch (s.type) {
    case 'scratch': case 'hair': reachK(C, P, hd(0.02, sd * 0.21, 0.21 + 0.025 * Math.sin(u * (s.type === 'hair' ? 5 : 9))), k); tiltHead(C, -sd * 0.07 * k, 0, 0); break;
    case 'rub': reachK(C, P, hd(0.0, sd * 0.21, -0.06 + 0.02 * Math.sin(u * 7)), k); tiltHead(C, sd * 0.06 * k, 0.05 * k, 0); break;
    case 'glasses': reachK(C, 'R_', hd(0.12, -0.06, -0.02 + 0.015 * Math.sin(u * 6)), k); break;
    case 'chin': reachK(C, P, hd(0.16, sd * 0.05, -0.12), k); tiltHead(C, 0, 0.05 * k, sd * 0.1 * k); break;
    case 'hips': reachK(C, P, at(C, 'Hip', 0.02, sd * 0.3, 0.05), k); break;
    case 'point': { const tg = t < 55 ? V3(F3.pathX(wpos(C, 'Head').z - 8) + 0.4, 1.8, wpos(C, 'Head').z - 8) : V3(0, 2.5 + 1.5 * Math.sin(u), 0); reachK(C, P, pnt(C, P, tg), k); break; }
    case 'count': reachK(C, 'R_', chest3(C, 0.3, -0.1, 0.1 + 0.035 * Math.sin(u * 7)), k); reachK(C, 'L_', chest3(C, 0.28, 0.12, 0.04), k * 0.7); break;
    case 'bounce': { for (const Q of ['L_', 'R_']) reachK(C, Q, chest3(C, 0.28, S_P(Q) * 0.2, 0.0), k); const w = Math.sin(PHI * cl(u / s.d)); C.root.position.y += Math.abs(Math.sin(u * 2 * PHI * 1.4)) * 0.045 * w; C.root.updateMatrixWorld(true); break; }
    case 'wiggle': for (const Q of ['L_', 'R_']) reachK(C, Q, at(C, 'Head', 0.05, S_P(Q) * 0.3, 0.1 + 0.06 * Math.sin(u * 8 + S_P(Q))), k); tiltHead(C, 0.1 * Math.sin(u * 5) * k, 0, 0); break; } }
// gestur tangan saat bicara: per frasa (>= 0,9 s), jenis menurut watak; tangan yang sibuk dilewati
function speakGest(C, n, t) { const p = phraseAt(n, t) || PHR.find((q) => q.n === n && t >= q.a - 0.3 && t <= q.b + 0.6); if (!p || p.b - p.a < 0.9 || t > ALV_END - 0.3) return; const pe = PERS[n], h = hsh(p.a * 3.3 + IX3[n] * 1.3), h2 = hsh(p.a * 1.9 + IX3[n] * 4.1);
  if (h < 0.15 || Vd(n, p.a) > 0.25) return; const typ = pe.sp[Math.floor(h2 * pe.sp.length) % pe.sp.length], P = h > 0.55 ? 'R_' : 'L_', sd = S_P(P), A = pe.amp, k = pls(p.a - 0.1, p.b + 0.15, t, 0.3) * ALV_K(t), u = t - p.a, w = Math.sin(u * 5.2 + h * 6);
  const ok = (Q) => handUsable(n, Q, p.a - 0.1, p.b + 0.2); if (k < 0.01) return;
  if (typ === 'both') { if (ok('L_') && ok('R_')) for (const Q of ['L_', 'R_']) reachK(C, Q, chest3(C, 0.28, S_P(Q) * (0.2 + 0.12 * A), 0.02 + 0.06 * A * w), k * 0.9); }
  else if (!ok(P)) return;
  else if (typ === 'raise') reachK(C, P, chest3(C, 0.25, sd * (0.18 + 0.05 * A), 0.14 + 0.07 * A * (0.5 + 0.5 * w)), k);
  else if (typ === 'tick') reachK(C, P, chest3(C, 0.3, sd * 0.13, 0.1 + 0.035 * Math.sin(u * 7.5)), k);
  else reachK(C, P, chest3(C, 0.26 + 0.07 * A, sd * (0.15 + 0.08 * A), 0.03 + 0.09 * A * (0.5 + 0.5 * w)), k); }
// reaksi pendengar pada kalimat lawan: angguk / geleng / miring / kaget; tawa pada baris lucu
const LAUGH = [[124.9, 127.3, ['sat', 'adit', 'mawar', 'budi']], [159.4, 161.2, ['sat', 'mawar', 'ucup']], [134.4, 136.0, ['sat', 'adit']]];
function reactions(C, n, t) { const K = ALV_K(t); if (K < 0.01 || speakingAt(n, t)) return; const pe = PERS[n];
  for (const p of PHR) { if (p.n === n || p.b - p.a < 1.0) continue; const e = p.b + 0.12, u = (t - e) / 0.95; if (u < 0 || u > 1) continue; const h = hsh(p.a * 1.7 + IX3[n] * 2.3), qs = /[?]/.test(p.end), ex = /[!]/.test(p.end) || /wow|hah|terjun/i.test(p.txt);
    let typ = null; if (qs && h < 0.6) typ = 'tilt'; else if (ex && h < pe.rx.startle) typ = 'startle'; else if (h < pe.rx.nod * 0.7) typ = 'nod'; else if (h > 1 - pe.rx.shake * 0.45) typ = 'shake'; if (!typ) continue;
    const env = Math.sin(PHI * u);
    if (typ === 'nod') tiltHead(C, 0, 0.11 * K * Math.pow(Math.sin(2 * PHI * u * 1.0), 2) * env, 0);
    else if (typ === 'shake') tiltHead(C, 0, 0, 0.17 * K * Math.sin(2 * PHI * u * 2.2) * env);
    else if (typ === 'tilt') tiltHead(C, 0.15 * K * env * (IX3[n] % 2 ? 1 : -1), 0.03 * K * env, 0);
    else { const sp = ss(0, 0.2, u) * (1 - ss(0.35, 1, u)) * K, f = basis(C).f; for (const Q of ['L_', 'R_']) rotWorld(B(C, Q + 'Clavicle'), f, S_P(Q) * 0.16 * sp); tiltHead(C, 0, -0.1 * sp, 0); rotWorld(B(C, 'Spine02'), basis(C).l, -0.04 * sp); } }          // kaget: bahu naik + kepala mundur (tanpa IK lengan)
  for (const [a, b, who] of LAUGH) if (who.includes(n) && t >= a && t <= b) { const k = pls(a, b, t, 0.3) * K; tiltHead(C, 0.04 * k * Math.sin(2 * PHI * t * 2.6 + IX3[n]), 0.06 * k * Math.abs(Math.sin(2 * PHI * t * 1.3 + IX3[n])), 0); rotWorld(B(C, 'Spine02'), basis(C).l, 0.03 * k * Math.sin(2 * PHI * t * 2.6 + IX3[n])); } }
function aliveGest(C, n, t) { const K = ALV_K(t); if (K < 0.01) return; const ix = IX3[n], ph = ix * 2.3 + 0.4;
  tiltHead(C, 0.04 * K * Math.sin(t * 0.53 + ph), 0.03 * K * Math.sin(t * 0.41 + ph * 1.7), 0.06 * K * Math.sin(t * 0.37 + ph * 0.6));          // kepala melayang pelan
  idleGest(C, n, t); speakGest(C, n, t); reactions(C, n, t); }

// ---- (3) lirikan: setiap ~6 s, 1-1,5 s menengok teman / batu / air terjun / tanah ----
function glanceOf(n, t) { if (!ALV || t < 1 || t > 185.5 || speakingAt(n, t)) return null; const Ls = 5.4 + 2.6 * hsh(IX3[n] * 2.9), k = Math.floor((t + IX3[n] * 0.7) / Ls), h1 = hsh(k * 4.1 + IX3[n] * 9.7), h2 = hsh(k * 2.3 + IX3[n] * 3.3), a = k * Ls - IX3[n] * 0.7 + 0.5 + h1 * (Ls - 2.2), d = 1.0 + 0.6 * h2;
  if (t < a || t > a + d) return null; const kk = pls(a, a + d, t, 0.3); const others = ORD3.filter((m) => m !== n); const j = Math.floor(h2 * 997) % (others.length + 2);
  let pt; if (j < others.length) pt = faceP(others[j], t); else if (j === others.length) pt = t < 55 ? V3(F3.pathX(posOf(n, t).z - 6) - 1.2, 0.2, posOf(n, t).z - 6) : V3(SYMP.x, 0.8, SYMP.z); else pt = V3(0, 3 + 4 * h1, 0);
  { const P = posOf(n, t), yw = yawOf(n, t), da = Math.atan2(pt.x - P.x, pt.z - P.z) - yw; if (Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) > 1.45) return null; }          // lirikan hanya ke arah depan (target di belakang kepala membuat yaw melompat)
  return { pt, k: kk * 0.8 }; }

// ---- kamera pelacak dua tokoh (kunci tiap 0,5 s dari posisi gerak; sisi +z, tenang) ----
function TWOT(a, b, t0, t1, { w0 = 2.4, w1 = null, ang = 0.0, dy = 0.3, fov = 34, fy = 0.46, kind = 'med', dof = 0.0035, back = 0 } = {}) {
  w1 = w1 ?? w0; return { kind, t0, t1, dof, maxblur: 0.008, keys: () => { const ks = [], n = Math.max(1, Math.round((t1 - t0) / 0.5)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, fa = V3(), fb = V3(); for (let j = -3; j <= 3; j++) { fa.add(faceP(a, Math.max(0, t + j * 0.1))); fb.add(faceP(b, Math.max(0, t + j * 0.1))); } fa.multiplyScalar(1 / 7); fb.multiplyScalar(1 / 7);
      const mid = fa.clone().add(fb).multiplyScalar(0.5), ab = fb.clone().sub(fa).setY(0); let nrm = V3(-ab.z, 0, ab.x).normalize(); if (nrm.z < 0) nrm.negate(); nrm.applyAxisAngle(upV, ang); const W = lerp(w0, w1, i / n), hf = W / 0.5625, dist = hf / (2 * Math.tan(fov * PHI / 360));
      ks.push(K(+t.toFixed(3), mid.clone().addScaledVector(nrm, dist).add(V3(0, dy, 0)), V3(mid.x, mid.y - (0.5 - fy) * hf, mid.z), fov, i === n ? 'hold' : 'flow')); } return ks; } }; }

// ---- aksi benda: ambil dari tanah -> pegang -> taruh/lepas (tangan bulat, benda ikut telapak, tangan dari IK) ----
const mkMat = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const PR = {
  twig: (() => { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.3, 6), mkMat('#6b4a2c')); s.rotation.z = 1.2; g.add(s); for (const [x, y, z] of [[0.04, 0.06, 0], [-0.03, -0.02, 0.01], [0.09, 0.1, 0]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mkMat('#4f8a3a')); l.scale.set(1.4, 0.25, 0.8); l.position.set(x, y, z); g.add(l); } return prop(g); })(),
  flower: (() => { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.2, 6), mkMat('#3f7f35')); s.position.y = -0.07; g.add(s); for (let i = 0; i < 5; i++) { const a = i * 2 * PHI / 5, p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mkMat('#ff8fb8')); p.scale.set(1, 0.4, 1); p.position.set(Math.cos(a) * 0.032, 0.03, Math.sin(a) * 0.032); g.add(p); } const c = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mkMat('#ffd84a')); c.position.y = 0.032; g.add(c); return prop(g); })(),
  pebble: (() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), mkMat('#8d8a80', 0.95)); m.scale.set(1.2, 0.8, 1); g.add(m); return prop(g); })(),
  pebbles: (() => { const g = new THREE.Group(); for (const [x, z, r] of [[0, 0, 0.034], [0.05, 0.02, 0.028], [-0.04, 0.03, 0.03]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mkMat('#a09b8e', 0.95)); m.position.set(x, 0, z); m.scale.set(1.2, 0.8, 1); g.add(m); } return prop(g); })(),
};
// stage: a (mulai jangkau) b (menggenggam) c (tiba di H) d (mulai turun) e (lepas) f (tangan kembali). rel: 'put' (taruh di G2) | 'drop' (jatuh di G2) | 'keep' (tetap di telapak sampai f)
function PICK(C, n, o, t) { const { P = 'R_', prop: pk, G, G2 = G, a, b, c, d, e, f, rel = 'put', H, bend = 0.45, wob = 0.0 } = o; if (t < a - 0.3 || t > f + 0.3) return false; const pr = PR[pk], gy = (x, z, y = 0.06) => AW(x, z).add(V3(0, y, 0)), P0 = REST3(C, P), Hh = H(C, t), Gt = gy(G[0], G[1]), G2t = gy(G2[0], G2[1]);
  let tg, k = 1; if (t < b) tg = P0.clone().lerp(Gt, e01((t - a) / (b - a))); else if (t < c) tg = Gt.clone().lerp(Hh, e01((t - b) / (c - b))); else if (t < d) tg = Hh.clone().add(V3(0, wob * Math.sin((t - c) * 5), 0)); else if (t < e) tg = Hh.clone().lerp(G2t, e01((t - d) / (e - d))); else tg = G2t.clone().lerp(P0, e01((t - e) / (f - e)));
  const bd = bend * (ss(a, b, t) * (1 - ss(b, c, t)) + (rel === 'keep' ? 0 : ss(d, e, t) * (1 - ss(e, f, t)))); if (bd > 0.01) leanSpine(C, basis(C).f, bd);
  handBlend(C, P, tg, ss(a - 0.05, a + 0.45, t) * (1 - ss(f - 0.4, f + 0.05, t)), { n: V3(0, 1, 0) }); setHand(C, P, 'genggam-gagang', ss(b - 0.1, b + 0.2, t) * (1 - ss(e - 0.1, e + 0.1, t)), { r: 0.04 });
  pr.visible = true; pr.scale.setScalar(1);
  // PICK: benda dulu MELOMPAT dari tanah ke telapak tepat di t=b (dan telapak ke tempat taruh di t=e): telapak lengan chibi tak sampai di tanah (galat jangkauan 10-40 cm) -> loncat 500+ px. Sekarang posisi+arah di-blend halus (0,3 s) di kedua batas.
  const palmP = () => wpos(C, P + 'Palm').add(V3(0, 0.035, 0)), gP = Gt.clone().add(V3(0, -0.04, 0)), g2P = G2t.clone().add(V3(0, -0.04, 0)), qH = () => upQ3(yawOf(n, t)), qI = new THREE.Quaternion();
  if (t < b - 0.12) { pr.position.copy(gP); pr.quaternion.identity(); }
  else if (t < b + 0.2) { const u = ss(b - 0.12, b + 0.2, t); pr.position.copy(gP).lerp(palmP(), u); pr.quaternion.copy(qI).slerp(qH(), u); }
  else if (rel === 'keep' || t < e - 0.1) { pr.position.copy(palmP()); pr.quaternion.copy(qH()); }
  else if (rel === 'drop') { if (t < e) { pr.position.copy(palmP()); pr.quaternion.copy(qH()); } else { const u = cl((t - e) / 0.45); pr.position.copy(palmP()).lerp(g2P, u * u); pr.quaternion.copy(qH()).slerp(qI, ss(0, 0.45, t - e)); } }
  else { const u = ss(e - 0.1, e + 0.25, t); pr.position.copy(palmP()).lerp(g2P, u); pr.quaternion.copy(qH()).slerp(qI, u); }
  return true; }

// ---- jadwal aksi benda + jalan-jalan (detik VO, tanpa menggeser VO) ----
const wpt = (lat, z) => [PW(lat, z).x, z];
const waterTouch = (C, n, a, b, wx, wz, t, fl0, fl1) => { const k = pls(a, b, t, 0.55); if (k < 0.01) return; crouch3(C, 0.3 * k); leanSpine(C, basis(C).f, 0.3 * k);
  const W = AW(wx, wz).add(V3(0, 0.04 + 0.14 * Math.max(0, Math.sin((t - fl0) * 8)) * pls(fl0, fl1, t, 0.15), 0)); handBlend(C, 'R_', REST3(C, 'R_').lerp(W, k), ss(0.02, 0.45, k), { n: V3(0, 1, 0) }); };
function actsAll(t) { const C = CN3; if (!ALV) return;
  // s01 Ucup berjalan ke batu (4.97-6.9), menyapu + mengambil kertas (skrip lama 5.2-9.8), kembali (10.6-12.4)
  // s02 Mawar berjalan ke tepi saluran (26.3-28.8), memetik bunga (28.9-30.6), mencium bunga (33.4-36.2), memegangnya sambil berjalan sampai gerbang (54.85)
  PICK(C.mawar, 'mawar', { P: 'R_', prop: 'flower', G: wpt(-1.15, 42.95), a: 28.9, b: 29.7, c: 30.6, d: 54.8, e: 54.84, f: 54.85, rel: 'keep', bend: 0.4, H: (Cx, tt) => at(Cx, 'Spine02', 0.24, -0.2, -0.08).lerp(at(Cx, 'Head', 0.13, -0.05, -0.1), e01((tt - 33.4) / 0.6) * (1 - e01((tt - 36.0) / 0.6))) }, t);
  // s02 Reyhan memungut ranting (29.2-30), memamerkan (30.9-32.6), membuangnya (33.4)
  PICK(C.rey, 'rey', { P: 'R_', prop: 'twig', G: wpt(3.9, 46.7), G2: wpt(3.6, 46.4), a: 29.2, b: 30.0, c: 30.9, d: 32.6, e: 33.4, f: 34.2, rel: 'drop', bend: 0.45, wob: 0.05, H: (Cx) => at(Cx, 'Head', 0.2, -0.12, -0.12) }, t);
  // s03 Ucup melambai "ayo" menunggu di depan (45.6-47.0); menyenggol Satria bercanda (51.0-52.4)
  { const w = pls(45.9, 47.0, t, 0.3); if (w > 0.01) reachK(C.ucup, 'R_', at(C.ucup, 'Head', 0.18, -0.32, 0.12 + 0.1 * Math.sin((t - 45.9) * 9)), w);
    const bm = pls(51.0, 52.4, t, 0.35), pk = ss(51.1, 51.6, t) * (1 - ss(51.8, 52.4, t)); if (bm > 0.01) { reachK(C.ucup, 'L_', at(C.sat, 'R_Upperarm', 0, -0.1, 0), bm); leanSpine(C.ucup, V3().subVectors(wpos(C.sat, 'Hip'), wpos(C.ucup, 'Hip')).setY(0).normalize(), 0.18 * bm);
      const sh = basis(C.sat).l.clone().multiplyScalar(0.16 * pk); C.sat.root.position.add(sh); C.sat.root.updateMatrixWorld(true); tiltHead(C.sat, -0.12 * pk, 0, 0.1 * pk); } }
  // s05 Ucup menyentuh air kolam (66.0-68.8, percik 67.2); Reyhan terpesona merentang tangan (63.8-68.2); Budi memungut + menghitung kerikil (66.5-72.4)
  waterTouch(C.ucup, 'ucup', 65.9, 69.0, -0.7, 8.6, t, 67.0, 68.2);
  { const k = pls(63.8, 68.2, t, 0.5); if (k > 0.01) { for (const Q of ['L_', 'R_']) reachK(C.rey, Q, at(C.rey, 'Spine02', 0.1, S_P(Q) * 0.55, 0.15 + 0.05 * Math.sin(t * 2.2 + S_P(Q))), k); tiltHead(C.rey, 0, -0.1 * k, 0); } }
  PICK(C.budi, 'budi', { P: 'R_', prop: 'pebbles', G: [4.35, 9.15], a: 66.5, b: 67.4, c: 68.3, d: 70.8, e: 71.6, f: 72.4, rel: 'put', bend: 0.45, H: (Cx) => at(Cx, 'Spine02', 0.28, -0.12, 0.05) }, t);
  { const k = pls(68.4, 70.8, t, 0.3); if (k > 0.01) reachK(C.budi, 'L_', chest3(C.budi, 0.3, 0.1, 0.08 + 0.03 * Math.max(0, Math.sin((t - 68.4) * 7))), k); }
  // s05 Satria mengeluarkan peta (67.8), menunjuk air terjun dari tepi peta (70.0-73.4), menyimpannya ke saku (73.3-74.0)
  { const k = e01((t - 67.8) / 0.7) * (1 - e01((t - 73.3) / 0.7)); if (t >= 67.8 && t < 74.0 && k > 0.005) { MAPH.setUnroll?.(1); const g = mapGrip(C.sat, t, { show: true, free: ['R_'], scale: 0.02 + 0.48 * k, fwd: 0.05 + 0.22 * k, up: -0.32 + 0.27 * k }), kp = ss(70.0, 70.8, t) * (1 - ss(72.7, 73.3, t));
    if (kp < 0.01) handMap(C.sat, 'R_', g.eR); else pointFrom(C.sat, 'R_', g.eR, V3(0, 4.5, 0), kp); } }
  // s06 Adit memungut kerikil dekat batu simbol, memeriksanya, menaruhnya kembali (79.9-83.0)
  PICK(C.adit, 'adit', { P: 'R_', prop: 'pebble', G: [4.95, 8.55], a: 79.9, b: 80.8, c: 81.5, d: 82.0, e: 82.7, f: 83.0, rel: 'put', bend: 0.45, wob: 0.03, H: (Cx) => at(Cx, 'Head', 0.2, -0.06, -0.1) }, t);
  // s07 Reyhan memungut ranting di sisi kiri kolam (94.6-100.1); Mawar bergaya + merapikan rambut kena percikan (96.4-100.4)
  PICK(C.rey, 'rey', { P: 'R_', prop: 'twig', G: [-3.7, 9.45], G2: [-3.4, 9.2], a: 94.6, b: 95.5, c: 96.4, d: 98.3, e: 99.2, f: 100.1, rel: 'drop', bend: 0.45, wob: 0.05, H: (Cx) => at(Cx, 'Head', 0.2, -0.12, -0.12) }, t);
  { const k = pls(96.4, 100.4, t, 0.5); if (k > 0.01) { reachK(C.mawar, 'R_', at(C.mawar, 'Head', 0.02, -0.17, 0.2 + 0.02 * Math.sin(t * 5)), k); reachK(C.mawar, 'L_', at(C.mawar, 'Hip', 0.02, 0.3, 0.05), k); tiltHead(C.mawar, 0.14 * k, 0.04 * k, 0.1 * k); } }
  // s08 Ucup menyentuh dan memercikkan air (114.5-117.4); Budi membuat bingkai kamera dengan tangan (118.3-121.3); Adit menelusuri aliran air dengan telunjuk (121.8-124.2); Satria mendorong bahu Reyhan bercanda (133.3-134.9)
  waterTouch(C.ucup, 'ucup', 114.5, 117.5, 0.7, 8.6, t, 116.0, 117.0);
  { const k = pls(118.3, 121.3, t, 0.4); if (k > 0.01) { reachK(C.budi, 'L_', chest3(C.budi, 0.32, 0.17, 0.12), k); reachK(C.budi, 'R_', chest3(C.budi, 0.32, -0.17, -0.05), k); tiltHead(C.budi, 0.06 * k, 0, 0.1 * k * Math.sin(t * 1.1)); } }
  { const k = pls(121.8, 124.2, t, 0.4); if (k > 0.01) reachK(C.adit, 'R_', pnt(C.adit, 'R_', V3(0, 3.0 + 2.5 * Math.sin((t - 121.8) * 1.3), 0)), k); }
  { const k = pls(133.3, 134.9, t, 0.3), pk = ss(133.5, 134.0, t) * (1 - ss(134.2, 134.8, t)); if (k > 0.01) { reachK(C.sat, 'R_', at(C.rey, 'L_Upperarm', 0, 0.09, 0), k); const sh = basis(C.rey).l.clone().multiplyScalar(-0.2 * pk); C.rey.root.position.add(sh); C.rey.root.updateMatrixWorld(true); tiltHead(C.rey, 0.14 * pk, 0, 0); } } }

// ---- kamera pelacak dari BELAKANG-SAMPING (az = sudut kamera dari sumbu +z, rad; + = kanan): tokoh menghadap air terjun (-z), kamera di sisi +z tanpa dipaksa ke 60 derajat seperti CUT3 (yang membuat kamera menembus teman di barisan) ----
function CUB(who, t0, t1, { hf0 = 2.2, hf1 = null, az = 0.3, fov = 30, fy = 0.46, dy = 0.0, ty = 0.0, kind = 'cu', dof = 0.0045 } = {}) {
  hf1 = hf1 ?? hf0; return { kind, t0, t1, dof, maxblur: 0.009, keys: () => { const ks = [], n = Math.max(1, Math.round((t1 - t0) / 0.25)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, fc = V3(); for (let j = -5; j <= 5; j++) fc.add(faceP(who, Math.max(0, Math.min(DURATION, t + j * 0.1)))); fc.multiplyScalar(1 / 11);
      const hf = lerp(hf0, hf1, (t - t0) / (t1 - t0)), dist = hf / (2 * Math.tan(fov * PHI / 360)); ks.push(K(+t.toFixed(3), fc.clone().addScaledVector(V3(Math.sin(az), 0, Math.cos(az)), dist).add(V3(0, dy, 0)), V3(fc.x, fc.y + ty - (0.5 - fy) * hf, fc.z), fov, i === n ? 'hold' : 'flow')); } return ks; } }; }
