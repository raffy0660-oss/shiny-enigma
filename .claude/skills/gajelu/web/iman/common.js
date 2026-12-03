
// ================= IMAN common: blocking, tatapan, tangan (IK), properti dipegang, maket bertahap, koreografi satu kelas yang kontinu =================
// Satu fungsi choreo(t) memosisikan SEMUA tokoh + properti + maket untuk detik video t (murni fungsi t: aman untuk render acak/paralel).
// Waktu peristiwa ditulis dalam detik VO lalu dikonversi V(x) (V(x) = x + jeda yang jatuh <= x); peristiwa DI DALAM jeda memakai VB(x)+offset.
// Kelas: lantai y=0, papan tulis z=-3.6, jendela kiri x=-4, kamera biasa di belakang-kanan (z>0) atau depan-kiri (z<-2.2, adegan guru).
const TB = { c: V3(0.2, 0, 0.1), hx: 1.05, hz: 0.525, top: 0.765 };            // meja utama (2,1 x 1,05 m)
const TOPY = 0.78;                                                              // tinggi telapak saat bertumpu di meja
const TDESK = { c: V3(2.45, 0, -2.75), top: 0.785 };
// posisi berdiri di meja: busur terbuka ke kamera; ujung meja kiri/kanan untuk Asadun/Aqifu (sisi dekat kamera dikosongkan)
const POS = { asadun: [-1.2, 0.2, 0.6], rafi: [-0.55, -0.72, 0.2], arip: [0.2, -0.76, 0.0], erlangga: [0.85, -0.72, -0.2], aqifu: [1.65, 0.2, -0.6] };
const ROW = { asadun: [1.75, -2.2], rafi: [0.9, -1.5], arip: [1.35, -1.0], erlangga: [2.0, -1.45], aqifu: [2.7, -1.15] };            // setelah menyerahkan maket: berbaris di depan meja guru (menghadap -z, ke guru)
const TEACH0 = V3(3.45, 0, -2.75);                                                // Bu Tuha berdiri di kiri meja guru (bukan di baliknya)
const SC = Object.fromEntries(NAMES.map((n) => [n, IMAN[n].scale / 1.7]));
const eyeP = (n, p) => V3(p.x, 1.28 * SC[n], p.z);
// ---------------- lokasi analitik (posisi + yaw dasar) setiap saat ----------------
const T_WALK0 = () => V(97.25), T_WALK1 = () => V(99.8);                         // siswa berjalan ke meja guru
const WSTAG = { asadun: 0.0, rafi: 0.55, arip: 0.8, erlangga: 1.0, aqifu: 1.2 };      // keberangkatan tidak serempak
function tablePos(n) { const [x, z] = POS[n]; return V3(x, 0, z); }
function rowPos(n) { const [x, z] = ROW[n]; return V3(x, 0, z); }
function walkPts(n) { const a = tablePos(n), b = rowPos(n); return n === 'asadun' ? [a, V3(-0.5, 0, -1.75), b] : [a, b]; }
function locOf(n, t) { if (n === 'butuha') return { p: TEACH0.clone(), yaw0: -0.2, walk: null };
  const a = tablePos(n), t0 = T_WALK0() + WSTAG[n], t1 = T_WALK1() + WSTAG[n] * 0.85;
  if (t < t0) return { p: a, yaw0: POS[n][2], walk: null }; const wk = walkPath(CHARS[n], walkPts(n), t0, t1, t, { yaw0: POS[n][2], yaw1: yawFrom(rowPos(n), V3(2.4, 0, -2.75)) }); return { p: wk.P, yaw0: wk.yaw, walk: wk }; }
// ---------------- tatapan: daftar [waktu video, sasaran] per tokoh. Sasaran: 'maket' | 'roof' | 'cam' | 'teacher' | 'desk' | 'class' | nama tokoh ----------------
const GZ = Object.fromEntries(NAMES.map((n) => [n, [[0, 'maket']]]));
const DLG = [[15.75, 'arip', 'maket'], [16.98, 'arip', 'erlangga'], [18.86, 'erlangga', 'arip'], [21.53, 'erlangga', 'maket'], [22.93, 'aqifu', 'erlangga'], [24.98, 'aqifu', 'erlangga'], [26.58, 'asadun', 'arip'], [31.59, 'asadun', 'rafi'], [37.42, 'rafi', 'asadun'], [41.88, 'rafi', 'aqifu'],
  [45.44, 'arip', 'rafi'], [47.44, 'aqifu', 'arip'], [49.76, 'aqifu', 'arip'], [55.69, 'aqifu', 'erlangga'], [63.24, 'erlangga', 'asadun'], [65.48, 'erlangga', 'aqifu'], [82.79, 'rafi', 'asadun'], [84.17, 'rafi', 'maket'], [90.75, 'rafi', 'erlangga'], [104.17, 'butuha', 'class'], [108.69, 'butuha', 'class']];
for (const [vs, spk, adr] of DLG) { const j = SPK.findIndex((s) => Math.abs(s[0] - vs) < 0.02), [a, b] = [V(SPK[j][0]), V(SPK[j][1])]; GZ[spk].push([a - 0.15, adr]);
  for (const n of NAMES) if (n !== spk) { GZ[n].push([a - 0.1 + 0.05 * NAMES.indexOf(n), spk]); if (hsh(vs + NAMES.indexOf(n) * 3.1) > 0.45 && b - a > 1.6) GZ[n].push([b - (b - a) * 0.3, 'maket']); } if (b - a > 1.5) GZ[spk].push([b - 0.35, spk === 'butuha' ? 'class' : adr === 'maket' ? 'maket' : adr]); }
const gz = (n, list) => { for (const [x, k] of list) GZ[n].push([V(x), k]); };
// narasi (mulut diam): tokoh mengangkat muka pada namanya, lalu kembali ke pekerjaan
gz('asadun', [[4.0, 'cam'], [5.2, 'maket']]); gz('rafi', [[4.85, 'cam'], [6.0, 'maket']]); gz('arip', [[5.6, 'cam'], [6.7, 'maket']]); gz('erlangga', [[6.15, 'cam'], [7.3, 'maket']]); gz('aqifu', [[6.85, 'cam'], [8.0, 'maket']]);
gz('aqifu', [[52.3, 'cam'], [55.4, 'erlangga']]); gz('arip', [[11.9, 'roof'], [14.6, 'roof']]); gz('erlangga', [[11.9, 'roof']]); gz('asadun', [[12.0, 'roof']]); gz('rafi', [[12.0, 'roof']]); gz('aqifu', [[12.0, 'roof']]);
gz('erlangga', [[VB(59.47) + 0.2, 'maket'], [61.0, 'maket']]); for (const n of ['asadun', 'rafi', 'arip', 'aqifu']) gz(n, [[VB(59.47) + 0.1 + hsh(n.length) * 0.4, 'erlangga'], [62.9, 'erlangga']]);
gz('erlangga', [[69.4, 'maket']]); gz('arip', [[69.5, 'maket']]); gz('rafi', [[66.9, 'erlangga'], [69.4, 'maket']]); gz('asadun', [[66.9, 'erlangga'], [69.5, 'maket']]); gz('aqifu', [[66.9, 'erlangga'], [69.5, 'maket']]);
gz('erlangga', [[80.9, 'maket']]); for (const n of ['asadun', 'arip', 'aqifu', 'erlangga']) gz(n, [[81.9, 'rafi']]); gz('rafi', [[81.9, 'maket'], [82.45, 'asadun']]);
gz('asadun', [[94.8, 'maket']]); gz('arip', [[94.8, 'maket'], [97.0, 'asadun']]); gz('rafi', [[94.8, 'maket']]); gz('erlangga', [[94.8, 'maket']]); gz('aqifu', [[94.8, 'maket']]);
for (const n of STUDENTS) gz(n, [[98.7, 'desk'], [99.9, 'teacher']]); gz('butuha', [[98.0, 'class'], [100.0, 'desk'], [101.4, 'class'], [102.0, 'class'], [103.0, 'maket'], [103.9, 'class'], [VB(108.60), 'maket'], [V(108.69) - 0.1, 'class']]);
for (const n of STUDENTS) gz(n, [[116.0, 'teacher'], [120.5, 'cam'], [121.4, 'teacher']]); gz('butuha', [[116.0, 'class'], [119.5, 'class'], [121.5, 'class']]);
gz('butuha', [[122.5, 'window']]); for (const n of STUDENTS) gz(n, [[122.4, 'window'], [127.0, 'maket']]);
for (const n of NAMES) GZ[n].sort((a, b) => a[0] - b[0]);
const MKW = () => MK.group.localToWorld(V3(0, 0.09, 0.0));
function gpt(key, n, t) { const C = CHARS[n]; switch (key) { case 'maket': return maketPos(t).add(V3(0, 0.35, 0)); case 'roof': return MK.group.localToWorld(V3(-0.2, 0.02, 0.3)); case 'cam': return cam.position.clone().lerp(V3(2.2, 1.45, 4.5), 0.0).setY(1.55); case 'desk': return V3(TDESK.c.x, 0.9, TDESK.c.z + 0.2); case 'class': return V3(2.9, 1.25, -0.2); case 'window': return V3(-3.9, 1.7, 0.2);
    case 'teacher': return eyeP('butuha', locOf('butuha', t).p); default: return eyeP(key, locOf(key, t).p); } }
function gazeAt(n, t) { const L = GZ[n]; let i = 0; for (let k = 0; k < L.length; k++) if (L[k][0] <= t) i = k; const cur = L[i], prv = L[Math.max(0, i - 1)], k = ss(cur[0], cur[0] + 0.55, t);
  const a = gpt(cur[1], n, t), b = gpt(prv[1], n, t); return { pt: b.lerp(a, k), key: cur[1], k }; }
// ---------------- maket: posisi (meja utama -> dibawa Asadun -> meja guru) + bagian-bagian bertahap ----------------
const MKTAB = V3(0.2, 0.765, 0.1), MKDESK = V3(2.4, TDESK.top, -2.75);
const MK_PICK = () => V(97.35), MK_PLACE = () => V(99.7);
function maketPos(t) { const k0 = ss(MK_PICK(), MK_PICK() + 0.45, t), k1 = ss(MK_PLACE() - 0.45, MK_PLACE(), t); const w = tableAsa(t); return MKTAB.clone().lerp(w.carry, k0).lerp(MKDESK, k1); }
function tableAsa(t) { const A = CHARS.asadun, lo = locOf('asadun', t), fwd = V3(Math.sin(lo.yaw0), 0, Math.cos(lo.yaw0)); return { carry: lo.p.clone().addScaledVector(fwd, 0.46).add(V3(0, 0.98, 0)), yaw: lo.yaw0 }; }
const MKP = { baseFix: [72.2, 74.0], pillar: [72.0, 74.2], wallChip: [73.4, 74.7], door: [71.0, 72.5], roofB: [73.0, 75.0], roofF: [76.6, 78.3], tree: [74.5, 75.9], deco: [75.2, 76.5], scraps: [77.8, 79.6] };
function maketAt(t) {
  const mp = maketPos(t), w = tableAsa(t), k0 = ss(MK_PICK(), MK_PICK() + 0.45, t), k1 = ss(MK_PLACE() - 0.45, MK_PLACE(), t); MK.group.position.copy(mp); MK.group.parent.worldToLocal(MK.group.position);
  MK.group.rotation.y = k1 > 0 ? lerpYaw(lerpYaw(0, w.yaw + Math.PI, k0), 0, k1) : lerpYaw(0, w.yaw + Math.PI, k0);
  const p = (k) => ss(V(MKP[k][0]), V(MKP[k][1]), t);
  for (const k of ['baseFix', 'pillar', 'wallChip', 'door', 'roofB', 'roofF', 'tree']) MK.setPart(k, p(k)); MK.setPart('fence', ss(V(86.0), V(87.3), t)); MK.setPart('deco', p('deco')); MK.setPart('flowers', ss(V(87.6), V(88.9), t));
  MK.setPart('ridge', p('roofF')); MK.setPart('scraps', ss(V(77.8), V(79.5), t)); MK.setPart('scrapGone', ss(V(79.5), V(80.1), t));
  MK.setPart('glue', t < V(72) ? 0 : t < V(88.5) ? ss(V(72), V(88), t) : lerp(1, 0.45, ss(V(89.0), V(90.5), t)));
  MK.group.updateMatrixWorld(true); }
globalThis.maketAt = maketAt;
// ---------------- tangan: segmen IK [waktu video t0..t1 penuh, ramp masuk/keluar], target dunia fn(t,C) -> V3 | {p,n,f} ----------------
const ARMS = [], DRAG = [], PRP = {};
const ND = V3(0, -1, 0), NU = V3(0, 1, 0);
const arm = (n, P, t0, t1, fn, o = {}) => ARMS.push({ n, P, t0, t1, ramp: o.ramp ?? 0.4, fn, nrm: o.n, fwd: o.f, hold: o.hold || null, lean: o.lean ?? 1 });
const segW = (s, t) => ss(s.t0 - s.ramp, s.t0, t) * (1 - ss(s.t1, s.t1 + s.ramp, t));
const Tp = (x, z, dy = 0) => V3(x, TOPY + dy, z);
const mk = (lx, ly, lz) => MK.group.localToWorld(V3(lx, ly, lz));
const anc = (k, dx = 0, dy = 0, dz = 0) => MK.anchors[k].getWorldPosition(V3()).add(V3(dx, dy, dz));
const pulse = (t, t0, w = 0.12) => Math.exp(-(((t - t0) / w) ** 2));
const lat = (C, P, k) => basis(C).l.multiplyScalar(S_(P) * k);                          // geser ke sisi tangan P (k>0 keluar)
function restEdge(n, P) { const C = CHARS[n], lo = locOf(n, 0).p, c = TB.c.clone(), d = c.clone().sub(lo).setY(0).normalize(), q = lo.clone(); const inside = (v) => Math.abs(v.x - c.x) <= TB.hx && Math.abs(v.z - c.z) <= TB.hz; for (let s = 0; s < 3; s += 0.02) { q.copy(lo).addScaledVector(d, s); if (inside(q)) break; }
  const side = V3(d.z, 0, -d.x).multiplyScalar(S_(P) * 0.17); return q.addScaledVector(d, 0.03).add(side).setY(TOPY); }
// properti: preset genggam, pose istirahat bertahap [detik VO, x, z, yaw] (di atas meja)
const TABLE_Y = 0.765;
const prop = (key, g, preset, scale, rests, o = {}) => { PRP[key] = { g, preset, scale, rests: rests.map(([vo, x, z, yaw, y]) => ({ t: vo < 0 ? -1e9 : V(vo), p: V3(x, y ?? TABLE_Y, z), yaw })), ...o }; };
prop('glue', TL.glue.group, 'botol_lem', 1.15, [[-1, 1.05, -0.2, 0.3], [69.6, 0.55, -0.32, 0.5], [81.95, -0.15, -0.3, 0.0]]);
prop('card', TL.cardboard.group, null, 1, [[-1, 0.95, 0.15, 0.2], [69.5, 0.12, -0.33, 0.0]]);
prop('scis', TL.scissors.group, 'gunting', 1.7, [[-1, -0.45, -0.25, 0.4], [73.2, 0.62, -0.34, 0.2]]);
prop('cloth', TL.cloth.group, null, 1, [[-1, 1.0, 0.3, 0.2], [91.0, 1.0, 0.3, 0.6]]);
const propRest = (k, t) => { let r = PRP[k].rests[0]; for (const q of PRP[k].rests) if (q.t <= t) r = q; return r; };
const drag = (key, t0, t1, fn) => DRAG.push({ key, t0, t1, fn });
function resetProps(t) { for (const k of Object.keys(PRP)) { const P = PRP[k], g = P.g; if (g.userData.heldBy) releaseProp(g, scene); g.visible = true; const r = propRest(k, t); g.scale.setScalar(1); g.position.copy(r.p); g.rotation.set(0, r.yaw, 0);
    for (const d of DRAG) if (d.key === k && t >= d.t0 && t <= d.t1) { const o = d.fn(t); g.position.copy(o.p); g.rotation.set(0, o.yaw ?? r.yaw, 0); } g.updateMatrixWorld(true); }
  TL.eraser.group.visible = false; TL.glue.setSqueeze(0); TL.scissors.setOpen(0.3); CUTPIECE.visible = SCRAP.visible = false; BIN.position.set(1.28, TABLE_Y, 0.33); BIN.visible = true; }
// ---- maket: lokasi tetap benda di meja ----
// ---------------- aksi tiap tokoh (detik VO -> V()) ----------------
const R_ = 'R_', L_ = 'L_';
const fwdOf = (C) => basis(C).f;
// ARIP
arm('arip', R_, V(7.0), V(9.0), () => mk(0.36, 0.13, -0.05), { n: NU.clone().multiplyScalar(0).add(V3(0, -1, 0)) });
arm('arip', R_, V(15.9), V(17.2), (t, C) => ({ p: MK.group.localToWorld(V3(-0.2, 0.13, 0.3)).add(V3(0, 0.1 * Math.sin((t - V(15.9)) * 6) * 0.2, 0)), n: V3(0, -1, 0.4), f: MK.group.localToWorld(V3(-0.2, 0.02, 0.3)).sub(wpos(C, 'R_Hand')).setY(0).normalize() }), { ramp: 0.35 });
// gunting (Arip, R): ambil -> potong karton 4 gunting -> taruh
{ const c = () => PRP.card.rests[1].p, a0 = V(69.55), a1 = V(70.55), c0 = V(71.0), c1 = V(72.35), d1 = V(73.2);
  const sc = (t) => { const r0 = propRest('scis', a0 - 1).p; const cutP = (u) => V3(lerp(0.1, 0.34, u), TOPY + 0.045, -0.33 + 0.02 * Math.sin(u * 6)); const restP = r0.clone().setY(TOPY + 0.04), restP2 = PRP.scis.rests[1].p.clone().setY(TOPY + 0.04);
    if (t < a1) return restP.lerp(cutP(0), ss(a0 + 0.2, a1, t)).add(V3(0, 0.05 * Math.sin(Math.PI * ss(a0 + 0.1, a1, t)), 0)); if (t < c1) return cutP(cl((t - c0) / (c1 - c0))); return cutP(1).lerp(restP2, ss(c1 + 0.1, d1, t)).add(V3(0, 0.06 * Math.sin(Math.PI * ss(c1 + 0.1, d1, t)), 0)); };
  arm('arip', R_, a0 + 0.2, d1 - 0.1, (t) => ({ p: sc(t), n: V3(1, 0, 0), f: V3(0, 0, 1) }), { ramp: 0.4, hold: { key: 'scis', t0: a0 + 0.2, t1: d1 - 0.05 } });
  arm('arip', L_, V(70.6), V(72.5), () => ({ p: Tp(0.0, -0.45, 0.02), n: ND }), { ramp: 0.4 }); }
// RAFI
arm('rafi', R_, V(7.0), V(9.0), (t) => Tp(-0.2 + 0.05 * Math.sin((t - V(7)) * 5), -0.05, 0.08), { n: ND });
arm('rafi', R_, V(37.8), V(39.9), (t, C) => ({ p: mk(0.0, 0.1, 0.16), n: V3(0, -1, 0.2), f: mk(0, 0.04, 0.14).sub(wpos(C, 'R_Hand')).setY(0).normalize() }), { ramp: 0.4 });
arm('rafi', R_, V(42.2), V(43.4), (t) => ({ p: mk(-0.2, 0.07, 0.12 + 0.02 * Math.sin((t - V(42.2)) * 14)), n: V3(0, -1, 0.3) }), { ramp: 0.3 });
arm('rafi', L_, V(71.0), V(72.2), () => anc('door', 0.04, 0.04, 0.02), { ramp: 0.4 });
arm('rafi', L_, V(72.2), V(74.2), () => anc('pillar', 0, 0.02, 0.0), { ramp: 0.3 });
{ const g0 = V(70.3), g1 = V(81.95), gp = (t) => { const rp = propRest('glue', g0 - 1).p, rp2 = PRP.glue.rests[2].p; if (t < g0 + 0.7) return rp.clone().setY(TOPY + 0.05).lerp(V3(-0.1, TOPY + 0.2, -0.1), ss(g0, g0 + 0.7, t)); if (t < V(74.6)) return mk(-0.172, 0.16, 0.12).lerp(V3(-0.1, TOPY + 0.2, -0.1), 1 - ss(V(72.3), V(72.8), t)).add(V3(0, 0.03 * Math.sin((t - V(72.8)) * 7), 0)); if (t < V(81.2)) return V3(-0.1, TOPY + 0.2, -0.1).lerp(V3(-0.2, TOPY + 0.25, -0.15), ss(V(74.6), V(75.5), t)); return V3(-0.2, TOPY + 0.25, -0.15).lerp(rp2.clone().setY(TOPY + 0.05), ss(V(81.2), g1, t)); };
  arm('rafi', R_, g0, g1, (t) => ({ p: gp(t), n: lat(CHARS.rafi, R_, -1), f: V3(0, 0, 1).lerp(V3(0, -0.5, 0.6), 0.2) }), { ramp: 0.45, hold: { key: 'glue', t0: g0 + 0.5, t1: g1 - 0.4 } }); }
// ASADUN
arm('asadun', R_, V(7.0), V(9.0), (t, C) => ({ p: mk(-0.1, 0.16, 0.02), n: V3(0, -1, 0), f: mk(0, 0.1, 0).sub(wpos(C, 'R_Hand')).setY(0).normalize() }), { ramp: 0.35 });
arm('asadun', R_, V(29.6), V(31.5), (t, C) => ({ p: at(C, 'Spine02', 0.34, -0.12, -0.05 - 0.1 * pulse(t, V(30.18), 0.1) - 0.1 * pulse(t, V(30.78), 0.1)), n: ND, f: fwdOf(C) }), { ramp: 0.3 });
arm('asadun', R_, V(32.2), V(33.7), (t, C) => ({ p: at(C, 'Spine02', 0.3, -0.2, 0.02), n: NU, f: fwdOf(C) }), { ramp: 0.4 });
arm('asadun', R_, V(73.0), V(75.1), () => anc('roofB', 0.0, 0.03, 0.0), { ramp: 0.4 });
arm('asadun', L_, V(76.6), V(79.6), () => anc('roofF', -0.17, 0.0, 0.0), { ramp: 0.4, n: V3(1, 0, 0) });
arm('asadun', R_, V(76.6), V(79.6), () => anc('roofF', 0.17, 0.0, 0.0), { ramp: 0.4, n: V3(-1, 0, 0) });
arm('asadun', R_, V(85.8), V(87.5), (t) => mk(0.12 + 0.02 * Math.sin((t - V(86)) * 9), 0.3, -0.06), { ramp: 0.35, n: V3(0, -1, 0.3) });
// AQIFU
arm('aqifu', R_, V(7.0), V(9.0), (t) => mk(0.3 + 0.03 * Math.sin((t - V(7)) * 4), 0.06, 0.2), { n: ND });
arm('aqifu', R_, V(23.2), V(24.8), (t, C) => ({ p: at(C, 'Spine02', 0.3, -0.1, 0.1), n: fwdOf(C), f: NU }), { ramp: 0.4 });
arm('aqifu', R_, V(47.8), V(49.3), (t, C) => ({ p: at(C, 'Spine02', 0.3, -0.15, 0.0), n: NU, f: fwdOf(C) }), { ramp: 0.5 });
arm('aqifu', R_, V(52.3), V(55.4), (t) => { const y = TOPY + 0.12 - 0.11 * Math.max(pulse(t, V(52.92), 0.1), pulse(t, V(53.6), 0.1), pulse(t, V(54.98), 0.1)); return { p: V3(1.1, y, 0.36), n: ND }; }, { ramp: 0.5 });
arm('aqifu', R_, V(72.2), V(74.0), () => anc('baseFix', 0, 0.02, 0.0), { ramp: 0.4 });
arm('aqifu', L_, V(73.4), V(74.8), () => anc('wallChip', 0, 0.03, 0.0), { ramp: 0.4 });
arm('aqifu', R_, V(74.4), V(76.0), () => anc('tree', 0, 0.05, 0.0), { ramp: 0.4 });
arm('aqifu', L_, V(75.2), V(76.6), () => anc('pot', 0, 0.03, 0.0), { ramp: 0.4 });
arm('aqifu', R_, V(87.3), V(89.1), (t) => mk(0.12 + 0.18 * ss(V(87.4), V(88.8), t), 0.05 + 0.05 * Math.sin(Math.PI * ss(V(87.4), V(88.8), t)), 0.2 - 0.02 * Math.sin((t - V(87.4)) * 6)), { ramp: 0.4, n: ND });
// ERLANGGA
arm('erlangga', R_, V(18.95), V(21.3), (t, C) => ({ p: at(C, 'Spine02', 0.35, -0.2 + 0.1 * Math.sin((t - V(19.5)) * 3), 0.04), n: NU, f: fwdOf(C) }), { ramp: 0.45 });
{ const g0 = V(61.6), g1 = V(69.55); const gp = (t) => { const rp = PRP.glue.rests[0].p, rp2 = PRP.glue.rests[1].p; if (t < V(63.0)) return rp.clone().setY(TOPY + 0.05).lerp(V3(0.8, TOPY + 0.2, 0.0), ss(g0, V(62.6), t)); const gl = V(66.8), ge = V(69.0); if (t < gl) return V3(0.8, TOPY + 0.2, 0.0).lerp(mk(-0.16, 0.12, 0.3), ss(V(63.5), V(66.2), t)); if (t < ge) { const u = cl((t - gl) / (ge - gl)); return mk(-0.2 + 0.4 * u, 0.1, 0.3 - 0.03 * u); } return mk(0.2, 0.12, 0.3).lerp(rp2.clone().setY(TOPY + 0.05), ss(ge, g1, t)); };
  arm('erlangga', R_, g0, g1, (t) => ({ p: gp(t), n: lat(CHARS.erlangga, R_, -1), f: V3(0, 0, 1) }), { ramp: 0.45, hold: { key: 'glue', t0: g0 + 0.5, t1: g1 - 0.4 } });
  drag('card', V(62.55), V(69.55), (t) => ({ p: V3(0.95, TABLE_Y, 0.15).lerp(V3(0.55, TABLE_Y, 0.3), ss(V(62.55), V(63.3), t)).lerp(PRP.card.rests[1].p, ss(V(68.7), V(69.5), t)), yaw: 0.2 * (1 - ss(V(68.7), V(69.5), t)) }));
  arm('erlangga', L_, V(62.4), V(69.6), (t) => { const cp = V3(0.95, TABLE_Y, 0.15).lerp(V3(0.55, TABLE_Y, 0.3), ss(V(62.55), V(63.3), t)).lerp(PRP.card.rests[1].p, ss(V(68.7), V(69.5), t)); return { p: cp.add(V3(0.15, 0.025, 0)), n: ND }; }, { ramp: 0.4 }); }
{ const s0 = V(78.4), s1 = V(80.15); arm('erlangga', R_, s0, s1, (t) => { const pile = mk(0.5, 0.04, 0.24), bn = V3(BIN.position.x, TABLE_Y + 0.17, BIN.position.z); const u = ss(V(79.2), V(80.0), t); const w = V3(0.03 * Math.sin((t - s0) * 9), 0, 0.02 * Math.cos((t - s0) * 9)); return { p: pile.clone().lerp(bn, u).add(w).add(V3(0, 0.02 + 0.1 * Math.sin(Math.PI * u), 0)), n: ND }; }, { ramp: 0.35 }); }
{ const w0 = V(88.8), w1 = V(90.9); const cp = (t) => { const b = mk(0.25, 0.015, 0.26), c0 = PRP.cloth.rests[0].p; const u = ss(w0, w0 + 0.6, t), k = ss(w1 - 0.5, w1, t); const s = Math.sin((t - w0) * 8) * 0.09; const q = c0.clone().lerp(b.add(V3(s, 0, 0.0)), u); return q.lerp(PRP.cloth.rests[1].p, k); };
  drag('cloth', w0, w1 + 0.1, (t) => ({ p: cp(t).setY(TABLE_Y + 0.004), yaw: 0.2 })); arm('erlangga', R_, w0, w1, (t) => ({ p: cp(t).add(V3(0, 0.03, 0)), n: ND }), { ramp: 0.4 }); }
// BU TUHA
arm('butuha', R_, V(102.95), V(104.0), (t, C) => ({ p: maketPos(t).add(V3(0, 0.25, 0.1)), n: V3(0, -0.5, 0.5), f: V3(1, -0.2, 0.5).normalize() }), { ramp: 0.4 });
arm('butuha', R_, V(108.65), V(110.5), (t, C) => ({ p: maketPos(t).add(V3(-0.05, 0.22, 0.12)), n: NU, f: V3(0.5, 0, -0.5).normalize() }), { ramp: 0.45 });
// Asadun membawa maket (dua telapak di sisi alas), meletakkan di meja guru
arm('asadun', L_, V(96.9), V(99.85), () => ({ p: MK.group.localToWorld(V3(-0.34, 0.03, 0.0)), n: MK.group.localToWorld(V3(1, 0, 0)).sub(MK.group.localToWorld(V3())).normalize(), f: V3(0, 0, 1) }), { ramp: 0.5, lean: 0.4 });
arm('asadun', R_, V(96.9), V(99.85), () => ({ p: MK.group.localToWorld(V3(0.34, 0.03, 0.0)), n: MK.group.localToWorld(V3(-1, 0, 0)).sub(MK.group.localToWorld(V3())).normalize(), f: V3(0, 0, 1) }), { ramp: 0.5, lean: 0.4 });
// ---------------- ekspresi (detik VO) ----------------
Object.assign(EXPR, {
  arip: [[0, 'neutral'], [3.5, 'serius'], [11.9, 'khawatir'], [15.6, 'panik'], [17.2, 'khawatir'], [22.6, 'khawatir'], [26.6, 'merenung'], [45.3, 'penasaran'], [47.5, 'neutral'], [59.5, 'serius'], [69.5, 'serius'], [73.5, 'tersenyum'], [81.8, 'santai'], [94.7, 'lega'], [96.9, 'tersenyum'], [98.8, 'senang'], [116, 'tersenyum']],
  erlangga: [[0, 'santai'], [11.9, 'serius'], [18.7, 'santai'], [22.8, 'santai'], [24.7, 'neutral'], [26.0, 'serius'], [27.2, 'merenung'], [59.4, 'merenung'], [61.5, 'serius'], [63.1, 'tegas'], [65.4, 'serius'], [69.4, 'serius'], [78.5, 'neutral'], [90.6, 'lega'], [94.7, 'lega'], [96.9, 'senang'], [98.8, 'tersenyum'], [116, 'senang']],
  asadun: [[0, 'neutral'], [11.9, 'khawatir'], [26.2, 'serius'], [29.8, 'tegas'], [31.4, 'tersenyum'], [37.4, 'neutral'], [66.8, 'tersenyum'], [69.5, 'serius'], [76.6, 'serius'], [79.7, 'tersenyum'], [94.7, 'lega'], [96.9, 'senang'], [116, 'tersenyum']],
  rafi: [[0, 'neutral'], [11.9, 'khawatir'], [26.2, 'serius'], [37.3, 'tersenyum'], [45.3, 'neutral'], [59.5, 'serius'], [66.8, 'santai'], [70.3, 'serius'], [81.9, 'tersenyum'], [94.7, 'lega'], [96.9, 'senang'], [116, 'tersenyum']],
  aqifu: [[0, 'neutral'], [11.9, 'khawatir'], [21.6, 'tidaksetuju'], [26.4, 'serius'], [47.3, 'tersenyum'], [59.3, 'tersenyum'], [66.8, 'santai'], [74.4, 'serius'], [76.6, 'tersenyum'], [94.7, 'lega'], [96.9, 'senang'], [116, 'tersenyum']],
  butuha: [[0, 'tersenyum'], [104.1, 'tersenyum'], [116, 'tersenyum']],
});
// ---------------- name tag: tiap tokoh saat MUNCUL/BICARA pertama kali ----------------
const NTA = { asadun: 4.07, rafi: 4.90, arip: 5.66, erlangga: 6.22, aqifu: 6.90, butuha: 100.0 };
globalThis.NTS = NAMES.map((n, i) => { const C = CHARS[n], I = IMAN[n]; C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const N = nameTag(C, I.label, V(NTA[n]), { role: I.role, accent: I.accent, screenH: n === 'butuha' ? 0.085 : 0.075, lift: n === 'butuha' ? 0.07 : 0.07 + (i % 2) * 0.16, tHold: 1.8 }); return N; });
// ---------------- koreografi ----------------
const REST_UNTIL = () => V(97.05);
function rc(C, P, tgt, o) { const sh = wpos(C, P + 'Upperarm'), mx = C.armL * 0.97 + wpos(C, P + 'Palm').distanceTo(wpos(C, P + 'Hand')), d = tgt.distanceTo(sh); const t2 = d > mx ? sh.clone().add(tgt.clone().sub(sh).multiplyScalar(mx / d)) : tgt; return reachPalm(C, P, t2, { ...o, stretch: false }); }       // jangkauan dijepit ke panjang lengan asli (tanpa melar)
function reachNeed(C, P, tg) { const sh = wpos(C, P + 'Upperarm'); return Math.max(0, sh.distanceTo(tg) - C.armL * 0.9); }
const spkNow = (t) => { const j = spkIdx(t), s = SPKV[j]; return WHOK[s[2]] && t >= s[0] - 0.25 && t <= s[1] + 0.3 ? { n: WHOK[s[2]], a: s[0], b: s[1] } : null; };
function choreo(t) {
  hideAll(); resetProps(t); if (t < V(2.95) - 1e-6) { return; }
  maketAt(t);
  const active = [];
  // 1) pose dasar: posisi, yaw (menghadap lawan bicara 55 %), napas, kaki di lantai
  for (const n of NAMES) { if (n === 'butuha' && t < V(98.0)) continue; const C = CHARS[n], lo = locOf(n, t), g = gazeAt(n, t); let yaw;
    if (lo.walk && !lo.walk.done) yaw = lo.yaw0; else if (lo.walk && lo.walk.done) yaw = lerpYaw(yawFrom(lo.p, V3(2.4, 0, -2.75)), yawFrom(lo.p, locOf('butuha', t).p), 0.25); else yaw = lerpYaw(lo.yaw0, yawFrom(lo.p, g.pt), 0.35);
    if (lo.walk && !lo.walk.done) applyWalk(C, { ...lo.walk, yaw }, t); else { place(C, lo.p, yaw); idlePose(C, t); groundFix(C); } C.root.updateMatrixWorld(true); }
  // 2) segmen aktif -> sasaran, badan maju/condong bila jangkauan jauh
  const segs = ARMS.filter((s) => t >= s.t0 - s.ramp && t <= s.t1 + s.ramp).map((s) => { const w = segW(s, t), C = CHARS[s.n]; const o = s.fn(t, C); const tg = o.isVector3 ? { p: o } : o; return { s, w, C, tg }; });
  for (const n of NAMES) { if (!CHARS[n].root.visible || n === 'butuha') continue; const C = CHARS[n], mine = segs.filter((q) => q.s.n === n && q.w > 0.01); if (!mine.length) continue; const walking = locOf(n, t).walk && locOf(n, t).walk.w > 0.05; if (walking && !(n === 'asadun')) continue;
    let shift = V3(), lean = 0; for (const q of mine) { const need = reachNeed(C, q.s.P, q.tg.p), dir = q.tg.p.clone().sub(C.root.position).setY(0); if (dir.lengthSq() > 1e-6) dir.normalize(); const k = Math.min(1, need / 0.55) * q.w * q.s.lean; if (k > 0) { shift.addScaledVector(dir, 0.5 * k); lean = Math.max(lean, 0.42 * k); } }
    if (shift.length() > 0.42) shift.setLength(0.42); { const q = C.root.position.clone().add(shift), ex = TB.hx + 0.3, ez = TB.hz + 0.2, dx = q.x - TB.c.x, dz = q.z - TB.c.z; if (Math.abs(dx) < ex && Math.abs(dz) < ez) { const ox = ex - Math.abs(dx), oz = ez - Math.abs(dz); if (oz < ox) q.z = TB.c.z + Math.sign(dz || (C.root.position.z - TB.c.z)) * ez; else q.x = TB.c.x + Math.sign(dx || (C.root.position.x - TB.c.x)) * ex; shift = q.sub(C.root.position); } }
    for (const n2 of NAMES) { const o = CHARS[n2]; if (o === C || !o.root.visible) continue; for (let g = 0; g < 8; g++) { const q = C.root.position.clone().add(shift); if (q.setY(0).distanceTo(o.root.position.clone().setY(0)) >= 0.62) break; shift.multiplyScalar(0.7); } }
    if (shift.lengthSq() > 0) { C.root.position.add(shift); C.root.updateMatrixWorld(true); }
    if (lean > 0.01) { const d = mine.reduce((a, q) => a.add(q.tg.p.clone().sub(C.root.position).setY(0)), V3()).normalize(); leanSpine(C, d, lean); C.root.updateMatrixWorld(true); } }
  // erlangga bersandar (shot 3) + hormat kecil lain
  { const C = CHARS.erlangga, k = ss(V(7.2), V(7.8), t) * (1 - ss(V(8.9), V(9.5), t)); if (k > 0.01 && t < V(10)) { leanSpine(C, basis(C).f.clone().multiplyScalar(-1), 0.16 * k); C.root.updateMatrixWorld(true); } }
  // 3) kepala/tatapan, ekspresi, mulut
  for (const n of NAMES) { if (!CHARS[n].root.visible) continue; const C = CHARS[n], g = gazeAt(n, t); const w = (g.key === 'maket' || g.key === 'roof') ? 0.55 : 0.85; if (!Q.get('nolook')) lookAtPoint(C, g.pt, w); C.root.updateMatrixWorld(true); }
  for (const n of NAMES) { if (CHARS[n].root.visible) face(CHARS[n], t); }
  // reaksi: angguk / geleng terjadwal + listener nod di akhir kalimat lawan bicara
  { headNod(CHARS.aqifu, t, V(58.9), 0.8, 0.22); headShake(CHARS.aqifu, t, V(23.2), 1.1, 0.26); headNod(CHARS.asadun, t, V(112.0), 0.8, 0.2); headNod(CHARS.rafi, t, V(70.2), 0.6, 0.12); headNod(CHARS.erlangga, t, V(81.8), 0.6, 0.12);
    for (const [vs, spk] of DLG) { const j = SPK.findIndex((s) => Math.abs(s[0] - vs) < 0.02), b = V(SPK[j][1]); for (const n of NAMES) if (n !== spk && n !== 'butuha' && hsh(vs * 1.7 + NAMES.indexOf(n)) > 0.62 && b - V(SPK[j][0]) > 1.4) headNod(CHARS[n], t, b - 0.35, 0.7, 0.1); } }
  // 4) tangan: istirahat di tepi meja (kiri), lalu segmen eksplisit, lalu gestur ketukan kata untuk pembicara (tangan kanan)
  for (const n of STUDENTS) { const C = CHARS[n]; const rw = 1 - ss(REST_UNTIL() - 0.2, REST_UNTIL() + 0.3, t); resetStretch(C);
    for (const P of ['L_', 'R_']) { const exp = segs.filter((q) => q.s.n === n && q.s.P === P).reduce((a, q) => Math.max(a, q.w), 0); const rest = P === 'L_' ? rw : 0;
      if (rest > 0.01 && !Q.get('norest')) { const e = restEdge(n, P); rc(C, P, wpos(C, P + 'Palm').lerp(e, rest), { n: ND, f: fwdOf(C), w: rest }); } } }
  for (const q of segs) { if (q.w < 0.01) continue; const { s, C, tg } = q; const cur = wpos(C, s.P + 'Palm'); const n = s.nrm ? (typeof s.nrm === 'function' ? s.nrm(C, t) : s.nrm) : (tg.n || ND), f = tg.f || (s.fwd ? s.fwd : fwdOf(C));
    rc(C, s.P, cur.lerp(tg.p, q.w), { n, f, w: Math.min(1, q.w * 1.2) }); C.root.updateMatrixWorld(true);
    if (s.hold && t >= s.hold.t0 && t <= s.hold.t1 && q.w > 0.9) { const P = PRP[s.hold.key]; holdProp(C, s.P, P.g, P.preset, { scale: P.scale }); applyCurl(C, s.P, P.g); } }
  // beat gestures (pembicara, tangan kanan) bila tidak ada segmen eksplisit
  { const sp = spkNow(t); if (sp && sp.n !== 'butuha' || sp && sp.n === 'butuha') { const C = CHARS[sp.n], exp = segs.filter((q) => q.s.n === sp.n && q.s.P === 'R_').reduce((a, q) => Math.max(a, q.w), 0), w = ss(sp.a - 0.2, sp.a + 0.2, t) * (1 - ss(sp.b - 0.1, sp.b + 0.35, t)) * (1 - exp) * (sp.n === 'butuha' ? 0.9 : 0.75);
      if (w > 0.02 && !(sp.n !== 'butuha' && t >= T_WALK0())) { const tv = voT(t); let p = 0; for (let k = 0; k < ONSETS.length; k++) { const u = tv - ONSETS[k]; if (u < 0) break; if (u > 0.5) continue; p += Math.sin(Math.min(1, u / 0.12) * Math.PI / 2) * Math.exp(-u / 0.22); } p = Math.min(1, p);
        const tgt = at(C, 'Spine02', 0.3 + 0.04 * p, -0.14 + 0.04 * Math.sin(tv * 1.7), -0.12 + 0.12 * p); rc(C, 'R_', wpos(C, 'R_Palm').lerp(tgt, w), { n: NU.clone().multiplyScalar(0.5).add(basis(C).l.multiplyScalar(0.8)), f: fwdOf(C), w }); } } }
  // 5) efek properti
  { const cu = ss(V(71.0), V(72.35), t); const o = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t - V(71.05)) / 0.3); TL.scissors.setOpen(t >= V(71.0) && t <= V(72.4) ? o : 0.3);
    TL.glue.setSqueeze(Math.max(t > V(66.8) && t < V(69.0) ? 0.8 : 0, t > V(72.4) && t < V(73.8) ? 0.8 : 0)); }
  { const k = t > V(72.3); CUTPIECE.visible = k; if (k) { CUTPIECE.scale.set(0.32, 1, 0.5); CUTPIECE.position.set(0.40 + 0.06 * ss(V(72.3), V(72.9), t), TABLE_Y, -0.33 - 0.02); CUTPIECE.rotation.set(0, 0.2 + 0.2 * ss(V(72.3), V(72.9), t), 0); }
    const u = (t - V(72.2)) / 0.45; SCRAP.visible = u > 0 && u < 1.2; if (SCRAP.visible) { SCRAP.position.set(0.5, Math.max(TABLE_Y, TABLE_Y + 0.12 - 4.9 * u * u * 0.2), -0.35); SCRAP.rotation.set(u * 4, u * 2, 0); } }
  // close-up: tokoh lain yang lebih dekat ke kamera daripada subjek (penghalang latar depan) disingkirkan dari shot
  if (!SAMPLING && cam) { const sg = segAt(sceneAt(t), t); if (sg.subj && sg.kind !== 'wide' && sg.kind !== 'med') { const sC = CHARS[sg.subj]; if (sC.root.visible) { const ds = cam.position.distanceTo(headOf(sC)); for (const n of NAMES) { const C = CHARS[n]; if (C !== sC && C.root.visible && cam.position.distanceTo(headOf(C)) < ds - 0.15) { C.root.visible = C.blob.visible = false; for (const k of Object.keys(PRP)) if (PRP[k].g.userData.heldBy && PRP[k].g.userData.heldBy.C === C) PRP[k].g.visible = false; } } } } }
  scene.updateMatrixWorld(true);
}
