// ================= P3 common (animator, 4 Des 2026): "Harta Karun Sebenarnya" (VO 192.21 s + foto bersama 4 s, TANPA BERSAMBUNG) =================
// Build: scripts/build_ep4.sh 3  =  ... + ep4/p1_common.js (helper bersama: hand, mapGrip, orientAt, upright, ...) + ep4/p3_common.js + ep4/p3_s01..s10.js ; paket anti-bug default ON lewat ep4/p3_flags.js
// Dunia = HANYA hutan + air terjun (gjforest.js, bingkai lokal: titik jatuh (0,0,0), tirai menghadap +z, jalur datang dari +z). Kampung/ruang tamu/beringin P1 disembunyikan. Semua pose = fungsi murni t.
// Dua panggung: A (0-54.9 s) jalur setapak di tepi saluran air tua (z ~ 43 -> gerbang z 30.5) ; B (58.1 s ->) tepi kolam di depan air terjun (z ~ 10.5). Kamera selalu di sisi +z (matahari di belakang kamera: wajah tersinari).
// Cahaya: timeOfDay(t) dari gjforest.js (pagi -> siang -> sore, PEAK golden hour di 54.86 s). Kamera TENANG (butir 21): shot panjang, statis atau zoom pelan (fov) 1,2-1,8 %/s, tanpa pan cepat/jolt/shake.
// ---- P3 SMOOTH (5 Des): paket anti-pop gerak (tools/ep4/smooth.js mengukur). Semua fungsi murni dari t (render paralel aman). Part 1-2 TIDAK memakai (flag hanya di sini).
globalThis.IK_ITER = 32; globalThis.IK_G0 = 0.5; globalThis.IK_DESC = 0;          // gjinteract.reachPalm: iterasi IK lebih banyak + redaman 0,4 (telapak tak meleset acak dari pose klip yang jauh)
globalThis.ARMS_NOLIMIT = 1;        // gjinteract.limitArm: batas puntir bahu +-80 menjepit lalu MELOMPAT tanda di +-180 (Upperarm 157 derajat dalam 1 frame: Mawar 96.96/97.33/98.21/99.92 s, Adit, Satria): dimatikan
globalThis.WALK_SMOOTH = 1;       // _ep4_b.walkTab: laju fase klip jalan minimal 40% rata-rata (tabel kaki lama punya plato -> kaki melompat 0,3-0,5 m dalam 1 frame)
globalThis.SOFT_LOOK = 1;         // gjinteract.lookAtPoint: batas yaw/pitch lunak (tanh) + memudar saat target di belakang (dulu +70 <-> -70 dalam 1 frame)
globalThis.P3_POSEFILTER = 1;     // _ep4_z: pose akhir = rata-rata berbobot 1-4-6-4-1 dari t-2/24..t+2/24 (?pf=0 mematikan untuk A/B)
const { buildForestWaterfall, FOREST_GRADE, applyForestGrade } = await import('./gjforest.js');
const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
const FPR = EP4P, PHI = Math.PI;
const TF = 191.34;                                 // saat rana: semua membeku (foto)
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

// ---------------- 0. dunia: sembunyikan kampung, bangun hutan + air terjun ----------------
for (const ch of scene.children) { if (ch.isLight || ch.isCamera || CAST.some((C) => C.root === ch || C.blob === ch)) continue; ch.visible = false; }
ao.updateGtaoMaterial({ samples: 16 }); ao.updatePdMaterial({ samples: 16 });
const F3 = await buildForestWaterfall({ scene, renderer, quality: 1, seed: 7, beringin: true, beringinHeight: 9, shadow: 2048, shadowR: 30, stageClear: [[30, 62, 3.3], [41, 62, 4.8]] }); scene.add(F3.group); globalThis.F3 = F3;
{ const keep = new Set([F3.sun, F3.hemi, F3.rim, F3.sun.target, F3.rim.target]); scene.traverse((o) => { if (o.isLight && !keep.has(o)) o.visible = false; });       // lampu kampung/ruang tamu mati, hanya lampu hutan
  for (const C of CAST) C.root.traverse((o) => { if (!o.isMesh || !o.material) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m.isMeshStandardMaterial && m.envMap) m.envMap = scene.environment; });      // env hutan untuk kain tokoh
  for (const p of [ao, dof]) { const r = p.render.bind(p); p.render = (...a) => { F3.setTransparentVisible(false); r(...a); F3.setTransparentVisible(true); }; } }
{ const fg = FOREST_GRADE(); grade.uniforms = THREE.UniformsUtils.clone(fg.uniforms); grade.material = new THREE.ShaderMaterial({ uniforms: grade.uniforms, vertexShader: fg.vertexShader, fragmentShader: fg.fragmentShader }); grade.uniforms.flash = { value: 0 }; }       // grade resmi hutan (resep cahaya ep4)
globalThis.GROUND_OVR = (x, z) => F3.heightAt(x, z);
const FOCUS3 = V3(0, 1.5, 10);
mood = function (t, S, c) { if (globalThis.CAMOVR3) { const v = globalThis.CAMOVR3; cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 35; cam.updateProjectionMatrix(); c = { tgt: V3(v[3], v[4], v[5]) }; }
  const T = F3.update(Math.min(t, TF), cam, c ? c.tgt : FOCUS3); renderer.toneMappingExposure = T.exp; applyForestGrade(grade.uniforms, T);
  if (BLOOM) { BLOOM.strength = TUNE.bloom; BLOOM.radius = TUNE.bloomR; BLOOM.threshold = TUNE.bloomT; }
  for (const { u: uu } of RIMU) { uu.rimK.value = TUNE.rk; uu.coolB.value = TUNE.cb; uu.coolR.value = TUNE.cr; } };

// ---------------- 1. koordinat: (lat, z) terhadap poros jalur ; (x, z) absolut ----------------
const PW = (lat, z) => { const x = F3.pathX(z) + lat; return V3(x, F3.heightAt(x, z), z); };
const AW = (x, z) => V3(x, F3.heightAt(x, z), z);

// ---------------- 2. saluran air tua di tepi jalur (lat -1.7) dari z 96 sampai 25 ----------------
const CHZ0 = 96, CHZ1 = 25, CHLAT = -2.4;
const chRoute = { frame(u) { const z = lerp(CHZ0, CHZ1, u), z2 = z - 0.4, x = F3.pathX(z) + CHLAT, x2 = F3.pathX(z2) + CHLAT; const p = V3(x, F3.heightAt(x, z) - 0.02, z), t = V3(x2 - x, 0, z2 - z).normalize(); return { p, t, n: V3(-t.z, 0, t.x) }; } };
const CH3 = FPR.buildChannel({ route: chRoute, u0: 0, u1: 1, offset: 0, wide: 0.95, symAt: 0.5, ferns: 110, pathSideFerns: false, seed: 9 }); CH3.symbolStone.visible = false; scene.add(CH3.group);

// ---------------- 3. benda: batu + kertas tua (tertutup tanah), kamera foto + tripod ----------------
const PAPER_TXT = ['Jika suatu hari kalian', 'menemukan tempat ini,', 'ketahuilah bahwa air inilah', 'yang membuat kami bisa', 'bertahan hidup.', 'Jangan biarkan tempat ini', 'dilupakan.'];
const NOTE3 = FPR.buildClueNote(PAPER_TXT, { width: 0.17, size: 0.082, seed: 73 }); prop(NOTE3.group);
const SPOS = PW(2.0, 43.35);                 // batu kertas, di belakang Ucup (lat 1.35, z 44.3), tinggi atas 0,46 m
const PSTONE = (() => { const g = new THREE.Group(), stone = new THREE.MeshStandardMaterial({ color: '#b9b4a4', roughness: 0.96 }), moss = new THREE.MeshStandardMaterial({ color: '#6f8f4c', roughness: 1 }), soil = new THREE.MeshStandardMaterial({ color: '#6b4f38', roughness: 1 });
  const rb = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.46, 0.62, 3, 0.12), stone); rb.position.y = 0.23; rb.castShadow = rb.receiveShadow = true; g.add(rb);
  const mo = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), moss); mo.scale.set(1.1, 0.35, 0.8); mo.position.set(-0.18, 0.4, -0.08); mo.castShadow = mo.receiveShadow = true; g.add(mo);
  const so = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), soil); so.scale.set(1.5, 0.22, 1.1); so.position.set(0.12, 0.475, 0.06); so.castShadow = so.receiveShadow = true; g.add(so);       // gundukan tanah yang menutupi kertas
  const bp = SPOS.clone(); bp.y = F3.heightAt(bp.x, bp.z) - 0.04; g.position.copy(bp); g.rotation.y = 0.35; g.userData.soil = so; scene.add(g); g.visible = false; PROPS.push(g); return g; })();
const PAPER_LOC = V3(0.1, 0.466, 0.05);      // posisi kertas di atas batu (lokal)
const paperWorld = () => PSTONE.localToWorld(PAPER_LOC.clone());
const TRIP = AW(-2.5, 13.0);                // tripod kamera foto (kiri-depan kelompok kolam)
const TRIPH = 0.72;
const CAMP = (() => { const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#2d3036', roughness: 0.5 }), lite = new THREE.MeshStandardMaterial({ color: '#c9ccd4', roughness: 0.4, metalness: 0.2 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.09, 0.065, 2, 0.014), dark); body.castShadow = true; g.add(body);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.141, 0.02, 0.066), lite); strip.position.y = 0.035; g.add(strip);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.045, 18), dark); lens.rotation.x = PHI / 2; lens.position.set(0.0, -0.004, 0.05); lens.castShadow = true; g.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), new THREE.MeshStandardMaterial({ color: '#4a6a9a', roughness: 0.1, metalness: 0.6 })); glass.position.set(0, -0.004, 0.0735); g.add(glass);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12), new THREE.MeshStandardMaterial({ color: '#d94a3c', roughness: 0.5 })); btn.position.set(0.045, 0.05, 0); g.add(btn);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3b30' })); led.position.set(-0.05, 0.03, 0.034); g.add(led); g.userData.led = led; g.userData.btn = btn; g.visible = false; scene.add(g); PROPS.push(g); return g; })();
const TRIPOD = (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#3a3d44', roughness: 0.6 });
  for (let i = 0; i < 3; i++) { const a = i * PHI * 2 / 3 + 0.5, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, TRIPH, 6), m); leg.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-Math.cos(a) * 0.16, TRIPH, -Math.sin(a) * 0.16).normalize()); leg.position.set(Math.cos(a) * 0.08, TRIPH / 2, Math.sin(a) * 0.08); leg.castShadow = true; g.add(leg); }
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), m); head.position.y = TRIPH; g.add(head); g.position.copy(TRIP); scene.add(g); g.visible = false; PROPS.push(g); return g; })();

// ---------------- 4. koreografi: posisi = fungsi murni t ----------------
const NM = { sat: 'SATRIA', ucup: 'UCUP', rey: 'REYHAN', adit: 'ADIT', budi: 'BUDI', mawar: 'MAWAR' }, INV = Object.fromEntries(Object.entries(NM).map(([k, v]) => [v, k]));
const ORD3 = ['adit', 'sat', 'ucup', 'rey', 'budi', 'mawar'], CN3 = { sat, ucup, adit, rey, budi, mawar }, IX3 = { adit: 0, sat: 1, ucup: 2, rey: 3, budi: 4, mawar: 5 };
const PLn = (a, b) => { const n = Math.max(2, Math.ceil(Math.abs(a[1] - b[1]) / 1.0)); const o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push(PW(lerp(a[0], b[0], u), lerp(a[1], b[1], u))); } return o; };        // sepanjang jalur: lat dan z diinterpolasi, x mengikuti kelokan
const LGa = (t0, t1, a, b) => { const o = []; const n = Math.max(2, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.0)); for (let i = 0; i <= n; i++) { const u = i / n; o.push(AW(lerp(a[0], b[0], u), lerp(a[1], b[1], u))); } return mkLeg(t0, t1, o); };       // absolut (x, z)
const mkLeg = (t0, t1, pts) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); return { t0, t1, pts, cum, len: cum[cum.length - 1] }; };
const LGp = (t0, t1, a, b) => mkLeg(t0, t1, PLn(a, b));
function polyAt(g, u) { const s = u * g.len; let i = 0; while (i < g.pts.length - 2 && g.cum[i + 1] < s) i++; const seg = Math.max(1e-6, g.cum[i + 1] - g.cum[i]), k = cl((s - g.cum[i]) / seg), a = g.pts[i], b = g.pts[i + 1]; return { P: V3(lerp(a.x, b.x, k), 0, lerp(a.z, b.z, k)), dir: V3(b.x - a.x, 0, b.z - a.z) }; }
// panggung A (lat, z) relatif jalur: dua baris menghadap kamera di +z; panggung B (x, z) absolut di tepi kolam; foto akhir F
const AF = { adit: [-0.85, 44.0], mawar: [0.05, 44.45], sat: [0.95, 44.65], ucup: [1.85, 44.65], rey: [2.75, 44.45], budi: [3.65, 44.0] };
const GF = { ucup: [1.4, 31.0], sat: [0.5, 31.3], adit: [-0.1, 32.3], rey: [2.2, 32.2], mawar: [1.1, 33.2], budi: [2.1, 33.6] };       // gerbang z 30,5 (lat, z)
const BF = { mawar: [-0.65, 10.8], ucup: [0.25, 10.6], sat: [1.15, 10.9], rey: [2.05, 10.5], adit: [2.95, 10.8], budi: [3.85, 10.3] };
const SYMP = F3.symbolStone, SYMSTAND = { ucup: [3.4, 9.9], adit: [4.5, 8.8] };          // batu tiga gelombang di (5.6, 7.4)
const FF = { ucup: [-0.66, 11.15], budi: [0.0, 11.2], mawar: [0.66, 11.15], sat: [-0.62, 10.68], rey: [0.02, 10.72], adit: [0.68, 10.68] };          // foto bersama v3 (Irav 5 Des): kelompok PADAT 2 baris x 3, bahu bersentuhan: depan JONGKOK (Ucup, Budi, Mawar), belakang berdiri (Satria, Reyhan, Adit)
const CROUCH = { ucup: 0.2, budi: 0.4, mawar: 0.38 };          // kedalaman jongkok (m) baris depan
const TRIPSAT = [-1.9, 12.4];                  // Satria berdiri di sebelah tripod
// ---- foto bersama v4 (Irav 5 Des): TERSEBAR -> LARI-LARIAN ke titik foto (185.1-187.5) -> menata/geser (187.9-188.9) -> jongkok baris depan (188.45-189.0) -> CHEESE.
const SC = { sat: TRIPSAT, budi: [1.0, 9.0], ucup: [-3.0, 9.4], mawar: [3.0, 9.8], adit: [1.7, 7.9], rey: [-3.0, 7.7] };
const AR = (n) => (n === 'sat' ? [-1.12, FF.sat[1] + 0.35] : [FF[n][0] * 1.32, FF[n][1] + 0.2]);       // titik tiba (renggang), lalu digeser rapat ke FF
const ezOf = (g, k) => (g.run ? g.ez * k * k * (3 - 2 * k) + (1 - g.ez) * k : k * k * (3 - 2 * k) * 0.3 + k * 0.7);
function RUNLEG(t0, t1, a, b, { bend = 0, ez = 0.9, weave = 0, wc = 2 } = {}) { const dx = b[0] - a[0], dz = b[1] - a[1], L0 = Math.hypot(dx, dz), nx = -dz / L0, nz = dx / L0, cx = (a[0] + b[0]) / 2 + nx * bend, cz = (a[1] + b[1]) / 2 + nz * bend, n = Math.max(8, Math.ceil(L0 * 1.4 / 0.2)), pts = [];
  for (let i = 0; i <= n; i++) { const s = i / n, q = 1 - s; const wv = weave * Math.sin(2 * Math.PI * wc * s) * Math.sin(Math.PI * s); pts.push(AW(q * q * a[0] + 2 * q * s * cx + s * s * b[0] + nx * wv, q * q * a[1] + 2 * q * s * cz + s * s * b[1] + nz * wv)); }
  const g = mkLeg(t0, t1, pts); g.run = true; g.ez = ez; return g; }
const SHUF = (t0, t1, a, b) => { const g = LGa(t0, t1, a, b); g.side = true; return g; };          // geser kecil, badan tetap menghadap kamera
const UWALK = (t0, t1, a, b, bend = 0.9) => { const g = RUNLEG(t0, t1, a, b, { bend }); g.run = false; return g; };          // jalan melengkung (menghindari Mawar yang berdiri di BF)
const L = {
  sat: { start: PW(-0.1, 48.6), legs: [LGp(0.0, 4.3, [-0.1, 48.6], AF.sat), LGp(42.74, 54.3, AF.sat, GF.sat)] },
  ucup: { start: PW(1.6, 45.9), legs: [LGp(4.97, 6.9, [1.6, 45.9], [1.7, 44.05]), LGp(10.6, 12.4, [1.7, 44.05], AF.ucup), RUNLEG(42.7, 45.9, [PW(AF.ucup[0], AF.ucup[1]).x, AF.ucup[1]], [PW(1.8, 38.0).x, 38.0], { bend: 0.3, ez: 0.5 }), LGp(48.5, 54.3, [1.8, 38.0], GF.ucup)] },
  rey: { start: PW(0.8, 52.5), legs: [LGp(1.0, 9.0, [0.8, 52.5], AF.rey), LGp(42.8, 54.4, AF.rey, GF.rey)] },
  adit: { start: PW(-0.7, 51.5), legs: [LGp(2.0, 9.8, [-0.7, 51.5], AF.adit), LGp(42.9, 54.4, AF.adit, GF.adit)] },
  mawar: { start: PW(-0.3, 53.0), legs: [LGp(3.0, 11.0, [-0.3, 53.0], AF.mawar), LGp(42.8, 54.5, AF.mawar, GF.mawar)] },
  budi: { start: PW(1.6, 53.5), legs: [LGp(3.5, 12.5, [1.6, 53.5], AF.budi), LGp(43.0, 54.5, AF.budi, GF.budi)] },
};
L.sat.legs.push(LGa(165.8, 168.5, BF.sat, TRIPSAT));
L.ucup.legs.push(LGa(75.9, 78.8, BF.ucup, SYMSTAND.ucup), LGa(88.0, 91.0, SYMSTAND.ucup, BF.ucup), UWALK(179.7, 181.6, BF.ucup, SC.ucup));
L.adit.legs.push(LGa(77.0, 79.6, BF.adit, SYMSTAND.adit), LGa(88.0, 91.0, SYMSTAND.adit, BF.adit), LGa(177.2, 179.6, BF.adit, SC.adit));
L.rey.legs.push(LGa(170.5, 172.8, BF.rey, [1.4, 10.7]), UWALK(175.9, 178.6, [1.4, 10.7], SC.rey, 0.7));
L.mawar.legs.push(LGa(172.2, 174.2, BF.mawar, [-2.1, 11.6]), LGa(174.4, 177.0, [-2.1, 11.6], [0.9, 11.9]), LGa(177.1, 178.8, [0.9, 11.9], BF.mawar), LGa(181.0, 183.4, BF.mawar, SC.mawar));
L.budi.legs.push(LGa(178.55, 180.2, BF.budi, SC.budi));
L.ucup.legs.push(RUNLEG(186.3, 187.65, SC.ucup, AR('ucup'), { bend: 0.7, weave: 0.3 }), SHUF(187.7, 188.45, AR('ucup'), FF.ucup));
L.rey.legs.push(RUNLEG(186.3, 187.7, SC.rey, AR('rey'), { bend: -1.2, weave: 0.3 }), SHUF(187.8, 188.55, AR('rey'), FF.rey));
L.adit.legs.push(RUNLEG(186.4, 187.65, SC.adit, AR('adit'), { bend: 0.4 }), SHUF(187.75, 188.5, AR('adit'), FF.adit));
L.mawar.legs.push(RUNLEG(186.4, 187.7, SC.mawar, AR('mawar'), { bend: -0.6 }), SHUF(187.9, 188.65, AR('mawar'), FF.mawar));
L.budi.legs.push(RUNLEG(186.3, 187.6, SC.budi, AR('budi'), { bend: -0.5, ez: 0.8, weave: 0.2 }), SHUF(187.95, 188.7, AR('budi'), FF.budi));
L.sat.legs.push(RUNLEG(187.45, 188.3, TRIPSAT, AR('sat'), { bend: -1.3, ez: 0.85 }), SHUF(188.35, 188.9, AR('sat'), FF.sat));
// ---- GERAK HIDUP (5 Des): jalan-jalan kecil antar kalimat. A: Mawar memetik bunga, Reyhan memungut daun; B: tepi kolam (kagum, mendekat, memutari) - selalu kembali ke BF sebelum langkah tetap berikutnya.
{ const seq = (n, from, items) => { let cur = from; for (const [a, b, p] of items) { L[n].legs.push(LGa(a, b, cur, p)); cur = p; } };
  const ab = (lat, z) => [PW(lat, z).x, z], MW1 = ab(-0.8, 43.4), RW1 = ab(3.5, 46.2), AFa = (n) => ab(AF[n][0], AF[n][1]);
  seq('mawar', AFa('mawar'), [[26.3, 28.8, MW1], [31.0, 33.0, AFa('mawar')]]); seq('rey', AFa('rey'), [[26.3, 29.0, RW1], [34.4, 37.0, AFa('rey')]]);
  seq('ucup', BF.ucup, [[62.9, 65.6, [-0.7, 9.3]], [69.4, 72.2, BF.ucup]]); seq('ucup', BF.ucup, [[92.0, 94.8, [-1.8, 9.5]], [95.8, 98.6, [1.6, 9.3]], [102.0, 104.8, BF.ucup], [111.9, 114.4, [0.7, 9.2]], [117.9, 120.6, BF.ucup], [121.3, 124.0, [-2.4, 9.6]], [131.0, 133.8, BF.ucup]]);
  seq('rey', BF.rey, [[63.6, 66.2, [1.7, 9.2]], [69.0, 71.8, BF.rey]]); seq('rey', BF.rey, [[89.9, 94.5, [-3.6, 9.6]], [100.4, 104.8, BF.rey], [112.5, 115.2, [3.2, 9.5]], [115.9, 118.6, BF.rey]]);
  seq('adit', BF.adit, [[63.2, 65.8, [3.0, 9.3]], [70.5, 73.2, BF.adit]]); seq('adit', BF.adit, [[118.5, 121.2, [1.9, 9.5]], [121.8, 124.5, BF.adit]]);
  seq('budi', BF.budi, [[64.0, 66.4, [4.4, 9.4]], [72.6, 75.2, BF.budi], [112.5, 115.4, [4.6, 9.3]], [121.8, 124.6, BF.budi]]);
  seq('mawar', BF.mawar, [[93.5, 96.2, [-1.6, 9.6]], [100.9, 103.6, BF.mawar]]); seq('sat', BF.sat, [[111.7, 114.4, [1.6, 9.6]], [120.6, 123.2, BF.sat]]);
  for (const n of ORD3) L[n].legs.sort((x, y) => x.t0 - y.t0); }
// kelompok B muncul di tepi kolam (teleport tersembunyi di shot reveal 54,86-58,14): posisi awal B = BF
for (const n of ORD3) { const g = L[n].legs; L[n].B = AW(BF[n][0], BF[n][1]); L[n].legs = g.filter((x) => x.len > 0.01); }
function posOf(n, t) { const E = L[n]; let P = t < 55.0 ? E.start.clone() : E.B.clone();
  for (const g of E.legs) { if (t < g.t0) break; if (t >= 55 && g.t1 <= 55) continue; if (t >= g.t1) { P = g.pts[g.pts.length - 1].clone(); continue; } const k = cl((t - g.t0) / (g.t1 - g.t0)); P = polyAt(g, ezOf(g, k)).P; P.y = 0; break; }
  P.y = F3.heightAt(P.x, P.z); return P; }
function headingAt(n, t) { for (const g of L[n].legs) { if (g.side) continue;
    if (g.run) { if (t >= g.t0 - 0.3 && t < g.t1 + 0.5) { const k = cl((t - g.t0) / (g.t1 - g.t0)), d = polyAt(g, ezOf(g, k)).dir; return { yaw: Math.atan2(d.x, d.z), mv: ss(g.t0 - 0.3, g.t0 + 0.25, t) * (1 - ss(g.t1 - 0.05, g.t1 + 0.5, t)), sgn: turnSgn(n, g) }; } continue; }       // lari: badan menghadap arah lari (putar 0,55 s sebelum/awal), balik menghadap kamera 0,5 s setelah tiba
    if (t >= g.t0 && t < g.t1) { const k = cl((t - g.t0) / (g.t1 - g.t0)), u = k * k * (3 - 2 * k) * 0.3 + k * 0.7, d = polyAt(g, u).dir; return { yaw: Math.atan2(d.x, d.z), mv: ss(g.t0, g.t0 + 1.2, t) * (1 - ss(g.t1 - 1.4, g.t1, t)), sgn: turnSgn(n, g) }; } } return null; }
// arah putar badan ke arah jalan DIKUNCI per langkah (tanda selisih di tengah langkah): tanpa ini yaw berbalik 180 derajat dalam 1 frame saat selisih menyeberangi +-pi (Adit 177,8 s, v5)
const TSG = new Map(); function turnSgn(n, g) { const key = n + g.t0; if (TSG.has(key)) return TSG.get(key); const tr = (g.t0 + g.t1) / 2, hd = polyAt(g, 0.5).dir, dd = Math.atan2(hd.x, hd.z) - baseYaw(n, tr); const v = Math.abs(Math.atan2(Math.sin(dd), Math.cos(dd))) > 1.5 ? Math.sign(Math.atan2(Math.sin(dd), Math.cos(dd))) : 0; TSG.set(key, v); return v; }
const restYaw = (n, t, bias = 0.72) => orientAt(NM[n], t, (nm) => (INV[nm] ? posOf(INV[nm], t) : null), 0, bias);
// ---- badan MENGHADAP air terjun (58.1-166.9 s): Irav 5 Des; pengecualian: Satria memegang peta (67.7-73.9), Adit membaca peta (82.6-88.5), Ucup/Adit menatap batu simbol (78.0-83.3); awal: Ucup menghadap batu kertas (4.7-8.9)
const FALLB = { sat: 0.25, ucup: -0.3, rey: 0.3, adit: -0.25, budi: 0.3, mawar: -0.2 };
const FREF = { sat: [58.15, 67.75, 73.6, 38.65, 42.45, 166.4], adit: [58.15, 82.5, 88.3, 77.9, 82.85, 166.4], ucup: [58.15, 77.9, 82.85, 4.9, 8.95, 166.4], rey: [58.15, 166.4], budi: [58.15, 166.4], mawar: [58.15, 166.4] };
// jendela DEPAN (pembicara menghadap kamera/lawan bicara, air terjun di belakangnya): closeup wajah + mulut terlihat; sisanya badan menghadap air terjun (belakang/belakang-samping)
const FRONTWIN = [['rey', 60.45, 62.89], ['adit', 62.89, 67.37], ['ucup', 100.57, 103.6], ['sat', 103.6, 106.43], ['sat', 111.59, 114.4], ['adit', 121.3, 124.31], ['rey', 124.31, 127.7], ['mawar', 136.55, 143.17], ['adit', 143.17, 146.8], ['rey', 150.2, 153.37], ['adit', 159.11, 162.1]];
for (const [n, a, b] of FRONTWIN) FREF[n].push(a - 0.1, b + 0.1);
function faceFallK(n, t) { const o = faceFallK0(n, t); for (const [m, a, b] of FRONTWIN) if (m === n) o.k *= 1 - ss(a - 0.4, a + 0.1, t) * (1 - ss(b - 0.1, b + 0.4, t)); o.ref = FREF[n].reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t) ? x : b), FREF[n][0]); return o; }
function faceFallK0(n, t) { const base = ss(58.0, 58.3, t) * (1 - ss(165.9, 166.9, t)), FP = V3(0, 0, 0); let k = base, pt = FP, bw = 1;
  if (n === 'sat') k *= 1 - ss(67.4, 68.1, t) * (1 - ss(73.3, 73.9, t)); if (n === 'adit') k *= 1 - ss(82.2, 82.8, t) * (1 - ss(88.0, 88.6, t));
  if (n === 'ucup' || n === 'adit') { const w = ss(77.5, 78.3, t) * (1 - ss(82.4, 83.4, t)); if (w > 0) { pt = FP.clone().lerp(V3(SYMP.x, 0, SYMP.z), w); bw = 1 - w; } }       // menatap batu simbol, target digeser mulus (bukan lompat) kembali ke air terjun
  if (n === 'sat' && t > 38 && t < 43) { pt = V3(F3.pathX(30), 0, 30); k = ss(38.3, 39.0, t) * (1 - ss(42.2, 42.7, t)); bw = 0; }
  if (n === 'ucup' && t < 9.2) { pt = paperWorld(); k = ss(4.6, 5.2, t) * (1 - ss(8.7, 9.2, t)); bw = 0; } return { k, pt, bw }; }
function baseYaw(n, t) { let r = restYaw(n, t); { const P = posOf(n, t); r = lerpYaw(r, Math.atan2(0.05 - P.x, 20.2 - P.z), n === 'sat' ? ss(184.2, 184.95, t) : ss(185.0, 187.0, t)); }          // foto: semua menghadap kamera foto
  { const kf = faceFallK(n, t); if (kf.k > 0.001) { const wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)), psiAt = (tt) => { const P = posOf(n, tt), tp = kf.pt; return Math.atan2(tp.x - P.x, tp.z - P.z) + (FALLB[n] || 0) * kf.bw; };
      let dd = wr(psiAt(t) - r); const S = Math.sign(wr(psiAt(kf.ref) - restYaw(n, kf.ref))) || 1; if (Math.abs(dd) > 1.5 && dd * S < 0) dd += 2 * PHI * S; r += dd * kf.k; } }       // arah putar DIKUNCI per transisi (tanpa ini yaw berbalik 160 derajat dalam 1 frame saat selisih menyeberangi pi)
  return r; }
function yawOf(n, t) { const r = baseYaw(n, t);
  const h = headingAt(n, t); if (!h) return r; let dd = Math.atan2(Math.sin(h.yaw - r), Math.cos(h.yaw - r)); if (h.sgn && Math.abs(dd) > 1.5 && dd * h.sgn < 0) dd += 2 * PHI * h.sgn; return r + dd * h.mv; }
// langkah: jarak tempuh kumulatif per tokoh (grid 0,1 s; loncatan > 2,5 m = teleport, tidak dihitung) -> fase klip jalan = jarak (tanpa kaki meluncur)
const DTN = Math.ceil(DURATION * 10), DTAB = {};
for (const n of ORD3) { const a = new Float32Array(DTN + 2); let prev = posOf(n, 0); for (let i = 1; i <= DTN + 1; i++) { const q = posOf(n, i * 0.1), d = Math.hypot(q.x - prev.x, q.z - prev.z); a[i] = a[i - 1] + (d > 2.5 ? 0 : d); prev = q; } DTAB[n] = a; }
const Dd = (n, t) => { const x = cl(t / 0.1 / (DTN + 1)) * (DTN + 1), i = Math.min(DTN, Math.floor(x)), f = x - i; return DTAB[n][i] * (1 - f) + DTAB[n][i + 1] * f; };
const Vd = (n, t) => Math.abs(Dd(n, t + 0.1) - Dd(n, t - 0.1)) / 0.2;
const FACEY = new Map(CAST.map((C) => { resetPose(C); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); C.root.updateMatrixWorld(true); return [C, wpos(C, 'Head').y + (FACEOFF.get(C) ?? 0.06)]; }));
const faceP = (n, t) => { const P = posOf(n, t); return V3(P.x, P.y + FACEY.get(CN3[n]) - 0.03, P.z); };
function onStage(C, n, t) { const P = posOf(n, t), yaw = yawOf(n, t); place(C, P, yaw); const v = Vd(n, t), w = ss(0.1, 0.35, v);
  play(C, 'standing_relax', t * 0.8 + IX3[n] * 1.3); if (w > 0.01) play(C, 'walk', walkPhase(C, Dd(n, t) + 0.3 + IX3[n] * 0.37), { weight: w });
  const wr = ss(1.5, 2.3, v); if (wr > 0.01) play(C, 'run', runPhase(C, Dd(n, t) + 0.3 + IX3[n] * 0.37), { weight: wr });          // lari: fase klip = jarak tempuh (tabel tapak), jalan -> lari lewat kecepatan
  upright(C); return { P, yaw, v }; }

// tabel tapak klip LARI (sama dengan walkTab, klip 'run'): fase = jarak -> kaki tumpu tidak meluncur
const RTAB = new Map();
function runPhase(C, S) { if (!RTAB.has(C)) { const kw = WTAB.get(C), cw = MOTIONS.clips.walk; WTAB.delete(C); MOTIONS.clips.walk = MOTIONS.clips.run; const T = walkTab(C); MOTIONS.clips.walk = cw; WTAB.delete(C); if (kw) WTAB.set(C, kw); RTAB.set(C, T); }
  const kw = WTAB.get(C); WTAB.set(C, RTAB.get(C)); const r = walkPhase(C, S); if (kw) WTAB.set(C, kw); else WTAB.delete(C); return r; }
globalThis.runPhase = runPhase; globalThis.RTAB = RTAB;
// ---------------- 5. kamera: shot tenang (lensa tetap, zoom fov pelan), dua-tokoh, insert ----------------
const sfov = (hf, dist) => 2 * Math.atan(hf / (2 * dist)) * 180 / PHI;
// close-up satu pembicara: lensa diam di depan tokoh pada sudut `ang` (rad, tanda = sisi), tinggi bingkai hf0 -> hf1 (zoom pelan), wajah di fy dari atas
function CUP3(who, t0, t1, { hf0 = 1.5, hf1 = null, ang: angIn = 0.4, auto = true, dy = 0.0, fov = 28, tm = null, fy = 0.4, kind = 'cu', dof = 0.0045, hold = false } = {}) {
  hf1 = hf1 ?? hf0; return { kind, t0, t1, dof, maxblur: 0.009, keys: () => { const tt = tm ?? (t0 + t1) / 2, fc = faceP(who, tt), yw = yawOf(who, tt), dl = dlgNow(tt), lisN = dl && dl.spk === NM[who] && dl.lis && INV[dl.lis], lp = lisN ? posOf(lisN, tt) : null, ang = lp && auto ? Math.abs(angIn) * (lp.x >= fc.x ? 1 : -1) : angIn, dist = Math.max(hf0, hf1) / (2 * Math.tan(fov * PHI / 360)), d = V3(Math.sin(yw + ang), 0, Math.cos(yw + ang)),
    pos = fc.clone().addScaledVector(d, dist).add(V3(0, dy, 0)), tg = V3(fc.x, fc.y - (0.5 - fy) * Math.max(hf0, hf1), fc.z);
    return zoomKeys(t0, t1, pos, tg, sfov(hf0, dist), sfov(hf1, dist), hold); } }; }
// close-up PELACAK (v5, 5 Des): seperti CUP3 tapi kamera mengikuti wajah (rata-rata bergerak +-0,5 s, kunci tiap 0,25 s) dan tetap di sisi +z; sudut `ang` dari arah hadap badan ke sisi lawan bicara
function CUT3(who, t0, t1, { hf0 = 1.7, hf1 = null, ang: angIn = 0.45, side = 0, fov = 30, fy = 0.4, dy = 0.0, kind = 'cu', dof = 0.0045 } = {}) {
  hf1 = hf1 ?? hf0; return { kind, t0, t1, dof, maxblur: 0.009, keys: () => { const tm = (t0 + t1) / 2, yv0 = V3(), fc0 = faceP(who, tm), dl = dlgNow(tm), lisN = dl && dl.spk === NM[who] && dl.lis && INV[dl.lis], lp = lisN ? posOf(lisN, tm) : null, ang = side ? Math.abs(angIn) * side : lp ? Math.abs(angIn) * (lp.x >= fc0.x ? 1 : -1) : angIn, ks = [], n = Math.max(1, Math.round((t1 - t0) / 0.25)); for (let j = 0; j <= 8; j++) { const y = yawOf(who, t0 + 0.3 + (t1 - t0 - 0.3) * j / 8); yv0.x += Math.sin(y); yv0.z += Math.cos(y); }
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, fc = V3(); for (let j = -5; j <= 5; j++) fc.add(faceP(who, Math.max(0, Math.min(DURATION, t + j * 0.1))));
      fc.multiplyScalar(1 / 11); let a = Math.atan2(yv0.x, yv0.z) + ang; if (Math.cos(a) < 0.5) a = Math.sign(Math.sin(a)) * Math.acos(0.5);
      const hf = lerp(hf0, hf1, (t - t0) / (t1 - t0)), dist = hf / (2 * Math.tan(fov * PHI / 360)); ks.push(K(+t.toFixed(3), fc.clone().addScaledVector(V3(Math.sin(a), 0, Math.cos(a)), dist).add(V3(0, dy, 0)), V3(fc.x, fc.y - (0.5 - fy) * hf, fc.z), fov, i === n ? 'hold' : 'flow')); }
    return ks; } }; }
// dua tokoh dalam satu bingkai (two-shot / OTS ringan): kamera tegak lurus garis a-b di sisi +z
function TWO(a, b, t0, t1, { w0 = null, w1 = null, ang = 0.0, dy = 0.0, fov = 30, tm = null, fy = 0.42, pad = 1.05, kind = 'med', dof = 0.0035, hold = false } = {}) {
  return { kind, t0, t1, dof, maxblur: 0.008, keys: () => { const tt = tm ?? (t0 + t1) / 2, fa = faceP(a, tt), fb = faceP(b, tt), mid = fa.clone().add(fb).multiplyScalar(0.5), ab = fb.clone().sub(fa).setY(0), sp = ab.length(); let nrm = V3(-ab.z, 0, ab.x).normalize(); if (nrm.z < 0) nrm.negate();
    const W = w0 ?? (sp + pad), W1 = w1 ?? W, hf0 = W / 0.5625, hf1 = W1 / 0.5625, dist = Math.max(hf0, hf1) / (2 * Math.tan(fov * PHI / 360)); nrm.applyAxisAngle(upV, ang);
    const pos = mid.clone().addScaledVector(nrm, dist).add(V3(0, dy, 0)), tg = V3(mid.x, mid.y - (0.5 - fy) * Math.max(hf0, hf1), mid.z);
    return zoomKeys(t0, t1, pos, tg, sfov(hf0, dist), sfov(hf1, dist), hold); } }; }
// lensa diam, zoom linear (fov) pelan: 3 kunci berjarak sama + 'flow' = laju konstan (tanpa denyut), mulai tepat di potongan
function zoomKeys(t0, t1, pos, tg, f0, f1, hold = false) { if (hold || Math.abs(f0 - f1) < 0.01) return [K(t0, pos, tg, f0, 'hold'), K(t1, pos, tg, f0, 'hold')]; const tm = (t0 + t1) / 2; return [K(t0, pos, tg, f0, 'flow'), K(tm, pos, tg, (f0 + f1) / 2, 'flow'), K(t1, pos, tg, f1, 'flow')]; }
// bingkai bebas: daftar kunci posisi/target/fov (hold atau gerak linear pelan), t0..t1
const SHOT = (t0, t1, pos0, tgt0, fov0, pos1 = pos0, tgt1 = tgt0, fov1 = fov0, o = {}) => ({ kind: o.kind || 'wide', t0, t1, dof: o.dof ?? 0.0025, maxblur: o.maxblur ?? 0.007, keys: () => { const f = (v) => (typeof v === 'function' ? v() : v), p0 = f(pos0), g0 = f(tgt0), p1 = f(pos1), g1 = f(tgt1); const same = p0.distanceTo(p1) < 1e-4 && g0.distanceTo(g1) < 1e-4 && Math.abs(fov0 - fov1) < 0.01;
  if (same) return [K(t0, p0, g0, fov0, 'hold'), K(t1, p0, g0, fov0, 'hold')]; const tm = (t0 + t1) / 2; return [K(t0, p0, g0, fov0, 'flow'), K(tm, p0.clone().lerp(p1, 0.5), g0.clone().lerp(g1, 0.5), (fov0 + fov1) / 2, 'flow'), K(t1, p1, g1, fov1, 'flow')]; } });
const POSEAT = (t) => { world3(t, null); scene.updateMatrixWorld(true); };      // pose seluruh panggung pada t (fungsi murni) - dipakai kunci kamera insert yang perlu posisi benda di tangan
const FACEMID = (list, t) => { const v = V3(); for (const n of list) v.add(faceP(n, t)); return v.multiplyScalar(1 / list.length); };

// ---------------- 6. perhatian mata + wajah + gerak ----------------
const FALLS = V3(0, 5.5, 0), speaker3 = (t) => CN3[INV[spkAt(t + 0.02)]] || null;
function gazeOf0(n, t) { const C = CN3[n], sp = INV[spkAt(t + 0.02)], me = sp === n; let tg = null, w = 0.5;
  if (t < 2.4) { if (n === 'ucup') { tg = cam.position.clone(); w = 0.5; } else { tg = faceP('ucup', t); w = 0.6; } }
  else if (t < 10.5) { if (n === 'ucup' || n === 'sat') { tg = paperWorld(); w = 0.75; } else { tg = paperWorld(); w = 0.5; } }
  else if (t < 19.8) { tg = NOTE3.group.getWorldPosition(V3()); w = 0.65; }
  else if (t < 42.64) { if (me) { const d = dlgNow(t + 0.02); tg = d && d.lis ? faceP(INV[d.lis], t) : cam.position.clone(); w = 0.5; } else if (sp) { tg = faceP(sp, t); w = 0.6; } else { tg = cam.position.clone(); w = 0.3; } }
  else if (t < 55) { const P = posOf(n, t); tg = V3(F3.pathX(P.z - 9), P.y + 1.2, P.z - 9); w = 0.4; if (t > 53.4) { tg = FALLS; w = 0.5; } }
  else if (t < 58.14) { tg = FALLS; w = 0.5; }
  else if (t >= 58.14 && t < 166.9 && !(n === 'sat' && t >= 67.7 && t < 73.6) && !((n === 'adit' || n === 'ucup') && t >= 78.0 && t < 83.0) && !(n === 'adit' && t >= 83 && t < 88.4)) {       // di air terjun: menatap tirai (menengadah), pembicara menoleh ke lawan sebentar, pendengar melirik pembicara di awal kalimat
    const fl = V3(0, 4.5 + 2.8 * Math.sin(t * 0.31 + IX3[n] * 1.7), 0), ph = PHR.find((q) => q.n === n && t >= q.a - 0.05 && t <= q.b + 0.1), ps = PHR.find((q) => q.n === sp && sp !== n && t >= q.a && t <= q.b + 0.1);
    if (ph) { const d = dlgNow(t + 0.02), u = t - ph.a; tg = u < Math.min(1.1, (ph.b - ph.a) * 0.45) && d && d.lis && INV[d.lis] ? faceP(INV[d.lis], t) : fl; w = 0.55; } else if (ps && t - ps.a < 0.9 && IX3[n] % 2 === 0) { tg = faceP(sp, t); w = 0.5; } else { tg = fl; w = 0.6; } }
  else if (t >= 189.4) { tg = cam.position.clone(); w = 0.95; }
  else if (n === 'sat' && t >= 184.5 && t < 187.4) { tg = cam.position.clone(); w = 0.85; }
  else if (t >= 185.0 && t < 187.4) { tg = V3(0.0, 1.25, 10.9); w = 0.65; }
  else if (t >= 187.4) { tg = cam.position.clone(); w = 0.8; }
  else if (me) { const d = dlgNow(t + 0.02); tg = d && d.lis && INV[d.lis] ? faceP(INV[d.lis], t) : cam.position.clone(); w = d && d.lis ? 0.55 : 0.4; }
  else if (sp && sp !== n) { tg = faceP(sp, t); w = 0.6; }
  else { tg = t < 60.3 ? FALLS : t < 76 ? FALLS : cam.position.clone(); w = t < 76 ? 0.4 : 0.28; }
  return [tg, w, C]; }

// arah pandang dihaluskan: rata-rata titik+bobot gaze selama 0,5 s terakhir (11 sampel) -> kepala berpaling mulus saat pembicara/target berganti (bukan melompat)
function gazeOf(n, t) { const N = 12, win = t >= 58.14 ? 0.9 : 0.5; let tg = null, w = 0; for (let j = 0; j <= N; j++) { const g = gazeOf0(n, Math.max(0, t - win * j / N)); tg = tg ? tg.add(g[0]) : g[0].clone(); w += g[1]; } const gl = glanceOf(n, t); tg.multiplyScalar(1 / (N + 1)); if (gl) tg.lerp(gl.pt, gl.k); return [tg, w / (N + 1), CN3[n]]; }
// filter pose (fungsi murni dari t): evalAt(t) memposekan SELURUH panggung (stage+perform+solve) dan mengembalikan {S,c}; sampel t+-1,2 frame di-blend 1-4-6-4-1 ke pose t (bone quaternion, Hip, root)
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
  for (let k = -RW; k <= RW; k++) { if (k === 0) continue; const tk = t + k / FR; if (tk < 0 || tk > DURATION) { wide.push({ k, s: null }); continue; } const ky = key(tk); let sn = PF_CACHE.get(ky); if (!sn) { evalAt(tk); sn = p3Snap(cast); PF_CACHE.set(ky, sn); if (PF_CACHE.size > 60) PF_CACHE.delete(PF_CACHE.keys().next().value); } wide.push({ k, s: sn }); }
  for (let k = -2; k <= 2; k++) { if (k === 0) continue; const tk = t + k / FR; if (tk < 0 || tk > DURATION) continue; const ky = key(tk); let sn = PF_CACHE.get(ky); if (!sn) { evalAt(tk); sn = p3Snap(cast); PF_CACHE.set(ky, sn); if (PF_CACHE.size > 60) PF_CACHE.delete(PF_CACHE.keys().next().value); } samp.push({ w: W[k + 2], s: sn }); }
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
let STG = {};
function world3(t, c) {
  const hand = (C, P, tgt, o = {}) => handBlend(C, P, tgt, gw3(globalThis.__gk ?? 1), o);       // gestur langsung: bobot dari ramp pls terakhir (lihat blended3)
  const tt = Math.min(t, TF); globalThis.__t3 = tt;
  CH3.update(tt); PSTONE.visible = tt < 44; { const sk = clamp3((tt - 5.4) / 3.0); PSTONE.userData.soil.scale.set(1.5 * (1 - 0.92 * sk), 0.22 * (1 - 0.85 * sk), 1.1 * (1 - 0.92 * sk)); }
  const showB = !(tt >= 54.86 && tt < 58.14);        // shot reveal: hanya pemandangan (kelompok berpindah ke tepi kolam di balik potongan)
  for (const n of ORD3) { const C = CN3[n]; STG[n] = onStage(C, n, tt); if (C.root.visible) aliveBase(C, n, tt, STG[n].v); if (!showB) C.root.visible = C.blob.visible = false; }
  overlay(PHOTOFX);
  const px = (a, b) => tt >= a && tt < b, vis = (n) => CN3[n].root.visible;
  // ---------- S1 0-19.8: Ucup memanggil, kertas tua ----------
  { const k = pls(0.05, 2.3, tt, 0.25); if (k > 0.01) for (const P of ['L_', 'R_']) hand(ucup, P, at(ucup, 'Head', 0.1, S_P(P) * 0.32, 0.14 + 0.1 * Math.sin(tt * 7 + S_P(P))).lerp(REST3(ucup, P), 1 - k), { n: V3(0, 0, 1) });
    const sh = pls(2.5, 3.6, tt); if (sh > 0.01) { shrug(sat, 0.55 * sh); }
    const pt = pls(3.4, 4.9, tt); if (pt > 0.01) pointAt(ucup, 'R_', paperWorld().add(V3(0, 0.1, 0)));
    // Ucup menyapu tanah dari kertas (5.4-8.2), mengangkat kertas (8.2-8.9) dan menyerahkannya ke Satria (8.9-9.8)
    const br = pls(5.2, 8.3, tt, 0.5); if (br > 0.01 && tt < 8.3) { const sw = Math.sin((tt - 5.2) * 6.5) * 0.06; hand(ucup, 'R_', REST3(ucup, 'R_').lerp(paperWorld().add(V3(sw, 0.04, 0.0)), br), { n: V3(0, 1, 0) }); leanSpine(ucup, basis(ucup).f, 0.22 * br); }
    const pk = pls(8.0, 10.0, tt, 0.5); if (pk > 0.01) { const handTo = e01((tt - 8.0) / 0.7), give = e01((tt - 8.7) / 0.7); hand(ucup, 'R_', REST3(ucup, 'R_').lerp(paperWorld().add(V3(0, 0.03, 0)).lerp(at(ucup, 'Spine02', 0.26, -0.3, 0.06), give), handTo * pk), { n: V3(0, 1, 0) }); setHand(ucup, 'R_', 'pinch', 1); }
    // kertas: tergeletak di batu (<8.2) -> diangkat Ucup (jepit) -> diserahkan ke tangan KIRI Satria (8.9-9.8) -> dibaca di depan dada -> diturunkan pelan (19.6-21.2) -> disimpan (25.5)
    const sx = e01((tt - 8.9) / 0.9), hold = chest3(sat, 0.34, 0.1, 0.1).lerp(chest3(sat, 0.2, 0.14, -0.12), e01((tt - 19.6) / 1.6)), giveP = at(ucup, 'Spine02', 0.26, -0.3, 0.06);
    if (tt >= 8.5 && tt < 25.5) { const k = pls(8.5, 25.5, tt, 0.5); hand(sat, 'L_', REST3(sat, 'L_').lerp(giveP.clone().lerp(hold, e01((tt - 9.4) / 0.9)), k), { n: V3(0, 1, 0) }); setHand(sat, 'L_', 'pinch', 1); }
    if (tt < 8.2) { NOTE3.group.visible = true; NOTE3.group.position.copy(paperWorld()).add(V3(0, 0.004, 0)); NOTE3.group.quaternion.setFromAxisAngle(V3(1, 0, 0), -PHI / 2).premultiply(PSTONE.quaternion); NOTE3.group.scale.setScalar(1.15); }
    else if (tt < 25.5) { const pU = pinchOf3(ucup, 'R_'), pS = pinchOf3(sat, 'L_'), pos = tt < 8.9 ? pU : tt < 9.8 ? pU.lerp(pS, sx) : pS; NOTE3.group.visible = true; NOTE3.group.position.copy(pos).add(V3(0, 0.11, 0));
      NOTE3.group.quaternion.copy(upQ3(yawFrom(NOTE3.group.position, cam.position))).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -0.18)); NOTE3.group.scale.setScalar(1.15); } }
  // ---------- S2 19.8-42.6: dialog di tepi saluran ----------
  { const q1 = pls(19.9, 22.1, tt); if (q1 > 0.01) { reachK(ucup, 'R_', chest3(ucup, 0.3, -0.12, 0.1), q1); tiltHead(ucup, 0.12 * q1, 0, 0); }
    const sg = pls(22.5, 25.0, tt, 0.6); if (sg > 0.01) { shrug(rey, 0.75 * sg); tiltHead(rey, -0.14 * sg, 0.12 * sg, 0); }
    const gl = pls(26.0, 27.6, tt); if (gl > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(REST3(adit, 'R_'), 1 - gl));
    const fu = pls(28.6, 30.4, tt); if (fu > 0.01) pointAt(adit, 'R_', wpos(adit, 'Head').add(V3(0, 1.0, 0.2)));
    const sw = pls(30.8, 32.6, tt); if (sw > 0.01) reachK(adit, 'R_', wpos(adit, 'Spine02').add(V3(-0.85, 0.3, -0.45).normalize().multiplyScalar(adit.armL * 0.95)), sw);
    const dr = pls(33.4, 36.2, tt, 0.6); if (dr > 0.01) tiltHead(mawar, 0.18 * dr, 0.08 * dr, 0);          // v6: bunga dicium (PICK mawar di actsAll)
    const pn = pls(37.6, 39.8, tt); if (pn > 0.01) pointAt(sat, 'R_', V3(F3.pathX(34) + 0.5, 1.9, 34));
    const fs = pls(40.4, 42.3, tt, 0.35); if (fs > 0.01) { reachK(ucup, 'R_', chest3(ucup, 0.3, -0.1, 0.12), fs); hop3(ucup, 40.7, 41.4, 0.07); } }
  // ---------- S3 42.6-54.9: berjalan menyusur saluran; Ucup menunjuk ke depan; semua berhenti di gerbang ----------
  { const pa = pls(47.0, 48.6, tt); if (pa > 0.01) pointAt(ucup, 'R_', V3(F3.pathX(26) + 0.5, 2.0, 26));
    const ea = pls(51.2, 53.4, tt, 0.6); if (ea > 0.01) for (const n of ['sat', 'adit', 'mawar', 'budi', 'rey']) tiltHead(CN3[n], 0, -0.1 * ea, 0); }
  // ---------- S5-S7 tepi kolam ----------
  { const pa = pls(58.4, 60.2, tt); if (pa > 0.01) pointAt(sat, 'R_', V3(0, 5.5, 0));
    const hr = pls(60.6, 62.5, tt, 0.35); if (hr > 0.01) { for (const P of ['L_', 'R_']) reachK(rey, P, at(rey, 'Head', 0.05, S_P(P) * 0.3, 0.1 + 0.08 * Math.sin(tt * 8)), hr); hop3(rey, 60.7, 61.5, 0.07, 2); }
    const ak = pls(63.4, 65.4, tt); if (ak > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(REST3(adit, 'R_'), 1 - ak));
    const sf = pls(74.1, 76.1, tt, 0.3); if (sf > 0.01) pointAt(sat, 'R_', V3(0, 4.0, 0));
    const up = pls(76.3, 78.4, tt); if (up > 0.01) pointAt(ucup, 'R_', V3(SYMP.x, 0.9, SYMP.z));
    const rd = pls(81.2, 83.0, tt, 0.6); if (rd > 0.01) leanSpine(adit, basis(adit).f, 0.16 * rd);
    if (tt >= 83.0 && tt < 88.2) { const mk = mapGrip(adit, tt, { show: true, scale: 0.5, free: [] }); void mk; }
    const em = pls(87.4, 89.3, tt); if (em > 0.01) { for (const P of ['L_', 'R_']) reachK(rey, P, chest3(rey, 0.3, S_P(P) * 0.32, 0.05), em); tiltHead(rey, 0.12 * em, 0, 0); }
    const bd = pls(90.2, 93.4, tt, 0.6); if (bd > 0.01) { reachK(budi, 'R_', chest3(budi, 0.3, -0.08, 0.14), bd); tiltHead(budi, 0, -0.1 * bd, 0); }
    const mg = pls(118.4, 121.6, tt, 0.6); if (mg > 0.01) { reachK(mawar, 'R_', at(mawar, 'Head', 0.02, -0.12, 0.16), mg); tiltHead(mawar, 0.12 * mg, 0.1 * mg, 0.1 * mg); }
    const gu = pls(112.0, 118.0, tt, 0.8); if (gu > 0.01) { for (const P of ['L_', 'R_']) reachK(budi, P, chest3(budi, 0.34, S_P(P) * 0.34, -0.02), gu * 0.8); } }
  // ---------- S8 nama air terjun ----------
  { const cp = pls(124.5, 127.2, tt, 0.5); if (cp > 0.01) { handsOnHips(rey); }
    const ka = pls(127.8, 128.9, tt, 0.3); if (ka > 0.01) { shrug(sat, 0.6 * ka); }
    const pj = pls(129.1, 131.7, tt, 0.5); if (pj > 0.01) reachK(rey, 'R_', chest3(rey, 0.3, -0.05, 0.02), pj);
    const bj = pls(132.0, 134.0, tt, 0.4); if (bj > 0.01) { reachK(sat, 'L_', chest3(sat, 0.32, 0.2, 0.06), bj); tiltHead(sat, 0.1 * bj, 0, 0); }
    const pe = pls(134.3, 136.1, tt, 0.3); if (pe > 0.01) { reachK(rey, 'R_', V3(0, 3.5, 0).sub(wpos(rey, 'Spine02')).normalize().multiplyScalar(rey.armL * 0.9).add(wpos(rey, 'Spine02')), pe); }
    const mw = pls(136.8, 140.8, tt, 0.6); if (mw > 0.01) { reachK(mawar, 'R_', at(mawar, 'Head', 0.02, -0.14, 0.18), mw); tiltHead(mawar, 0.14 * mw, 0.1 * mw, 0); const ho = pls(140.8, 143.0, tt); if (ho > 0.01) pointAt(mawar, 'L_', V3(0, 2.5, 0)); }
    const ad = pls(143.5, 146.8, tt, 0.5); if (ad > 0.01) pointAt(adit, 'R_', V3(0, 4.5, 0));
    const ag = pls(147.0, 149.8, tt, 0.5); if (ag > 0.01) { hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(REST3(adit, 'R_'), 1 - ag)); }
    const rk = pls(150.4, 153.2, tt, 0.5); if (rk > 0.01) { clap(rey, tt, 4.0); }
    const bn = pls(154.8, 156.0, tt, 0.3); if (bn > 0.01) tiltHead(budi, 0.14 * Math.sin((tt - 154.8) * 6) * bn, 0, 0);
    const ry = pls(156.2, 158.8, tt, 0.5); if (ry > 0.01) { for (const P of ['L_', 'R_']) reachK(rey, P, at(rey, 'Head', 0.0, S_P(P) * 0.26, 0.1), ry); tiltHead(rey, 0.2 * ry, 0.1 * ry, 0); }
    const ac = pls(159.4, 161.9, tt, 0.5); if (ac > 0.01) { armsCrossed(adit); tiltHead(adit, 0, -0.08 * ac, 0); }
    const sj = pls(162.6, 165.6, tt, 0.6); if (sj > 0.01) { reachK(sat, 'R_', chest3(sat, 0.34, -0.2, 0.15), sj); const sw2 = pls(163.6, 166.6, tt); if (sw2 > 0.01) pointAt(sat, 'L_', V3(0, 4.0, 0)); } }
  // ---------- S9 foto: Satria mengambil kamera, memasang di tripod, atur; Reyhan berpose, Mawar mencari posisi, Budi ke tengah, Ucup ke sisi Satria ----------
  // reachCur = tangan menuju target DARI posisi telapak klip saat ini (tanpa lompat dari lengan klip lari ke IK)
  const reachCur = (C, P, tgt, k, n = V3(0, 1, 0)) => { if (k > 0.02) { const cur = wpos(C, P + 'Palm'); handBlend(C, P, cur.lerp(tgt, k), ss(0.02, 0.45, k), { n }); } };
  { const tg = e01((tt - 168.0) / 0.7); CAMP.userData.led.visible = tt < 191.34 ? (Math.floor(tt * (tt > 187 ? 6 : 2.5)) % 2 === 0) : true;
    TRIPOD.visible = tt >= 166.8; const ct = TRIP.clone().add(V3(0, TRIPH + 0.075, 0));
    if (tt >= 164.6 && tt < 168.9) { const pk = e01((tt - 164.6) / 0.5);
      if (tt < 168.35) { reachK(sat, 'R_', chest3(sat, 0.3, -0.18, 0.04), pls(164.6, 168.3, tt, 0.4)); setHand(sat, 'R_', 'genggam-gagang', 1, { r: 0.05 }); }
      const pal = wpos(sat, 'R_Palm'); CAMP.visible = true; const hp = pal.clone().add(V3(0, 0.02, 0)), put = tg;
      CAMP.position.copy(hp.lerp(ct, put)); CAMP.scale.setScalar(Math.max(0.01, pk) * 1.0); CAMP.quaternion.copy(upQ3(lerpYaw(yawOf('sat', tt) + 0.3, PHI, put))); }
    if (tt >= 168.9) { CAMP.visible = true; CAMP.position.copy(ct); CAMP.scale.setScalar(1); CAMP.quaternion.copy(upQ3(PHI)); }
    const pr = pls(168.9, 170.0, tt, 0.3); if (pr > 0.01) reachK(sat, 'R_', ct.clone().add(V3(0.05, 0.03, 0.08)), pr);
    const pz = pls(169.4, 172.2, tt, 0.4); if (pz > 0.01) { const w = Math.sin((tt - 169.4) * 3.2); for (const P of ['L_', 'R_']) reachK(rey, P, at(rey, 'Head', 0.04, S_P(P) * (0.2 + 0.1 * w), 0.06 + 0.1 * Math.max(0, w * S_P(P))), pz); tiltHead(rey, 0.16 * w * pz, 0, 0); }
    const mp = pls(172.4, 174.4, tt, 0.4); if (mp > 0.01) { reachK(mawar, 'R_', at(mawar, 'Head', 0.06, -0.14, 0.1), mp); tiltHead(mawar, 0.14 * mp, 0.06 * mp, 0.1 * mp); }
    const fr = pls(175.33, 177.7, tt, 0.2); if (fr > 0.01) { armsCrossed(adit); tiltHead(adit, 0, -0.1 * fr, 0.12 * fr); }
    const rb = pls(177.9, 181.0, tt, 0.4); if (rb > 0.01) { reachK(rey, 'R_', chest3(rey, 0.3, -0.15, 0.2), rb); shrug(rey, 0.5 * rb); }
    const ub = pls(182.2, 184.9, tt, 0.4); if (ub > 0.01) tiltHead(ucup, 0.07 * ub * Math.sin(tt * 2.3), 0.05 * ub * Math.sin(tt * 1.7), 0.1 * ub * Math.sin(tt * 1.9));       // v5: gestur tangan di kepala dihapus (IK tangan dekat kepala membalik telapak 120-157 derajat per frame; terlihat di closeup)
    const bw = pls(177.4, 180.6, tt, 0.5); if (bw > 0.01) { reachCur(budi, 'R_', chest3(budi, 0.3, -0.12, 0.08), bw); tiltHead(budi, 0.1 * bw, 0, 0.1 * bw * Math.sin(tt * 2)); } }
  // ---------- S10a 184.9-188.9: Satria mengatur kamera/timer dan memanggil; lima orang LARI-LARIAN ke titik foto (lebay / jaim / tergopoh), lalu menata ----------
  { const ctp = TRIP.clone().add(V3(0, TRIPH + 0.075, 0)), adj = pls(185.0, 185.95, tt, 0.3); if (adj > 0.01) reachK(sat, 'R_', ctp.clone().add(V3(0.05, 0.03, 0.08)), adj);
    const bk = pls(185.9, 187.0, tt, 0.25); if (bk > 0.01) { const w = Math.sin((tt - 185.9) * 11.0); reachK(sat, 'R_', at(sat, 'Head', 0.1, -0.34 - 0.06 * w, 0.2 + 0.12 * w), bk); tiltHead(sat, 0.1 * w * bk, 0, 0.08 * bk); }       // lambai: "sini, kumpul"
    const pr2 = pls(186.95, 187.42, tt, 0.15); if (pr2 > 0.01) reachK(sat, 'R_', ctp.clone().add(V3(0.05, 0.03, 0.08)), pr2);                                   // pencet timer, lalu lari
    const rr = pls(186.3, 187.7, tt, 0.35); if (rr > 0.01) { for (const P of ['L_', 'R_']) reachCur(rey, P, at(rey, 'Head', -0.05, S_P(P) * 0.5, 0.34 + 0.05 * Math.sin(tt * 9 + S_P(P) * 1.6)), rr * 0.9); tiltHead(rey, 0.2 * Math.sin(tt * 6.0) * rr, 0, 0.16 * rr); leanSpine(rey, basis(rey).f, -0.1 * rr); }           // Reyhan lebay: tangan terangkat panik
    const bu = pls(186.3, 187.8, tt, 0.4); if (bu > 0.01) { leanSpine(budi, basis(budi).f, 0.2 * bu); tiltHead(budi, 0.08 * Math.sin(tt * 8) * bu, 0.1 * Math.sin(tt * 5.5) * bu, 0); }       // Budi tergopoh: condong, kepala goyang (lengan = klip lari)
    const bm = pls(187.6, 188.2, tt, 0.15); if (bm > 0.01) leanSpine(budi, basis(budi).f, 0.18 * bm);       // Budi terdorong sedikit saat Reyhan tiba (tabrak ringan)
    const mh = pls(186.4, 187.7, tt, 0.35); if (mh > 0.01) { tiltHead(mawar, 0.14 * mh, 0.1 * mh, 0.12 * mh); leanSpine(mawar, basis(mawar).f, -0.06 * mh); }       // Mawar jaga topi
    const ag2 = pls(186.4, 187.6, tt, 0.3); if (ag2 > 0.01) reachCur(adit, 'R_', at(adit, 'Head', 0.17, -0.19, 0.02), ag2 * 0.8);                                 // Adit pegang kacamata
    const hp = pls(187.0, 187.7, tt, 0.15); if (hp > 0.01) hop3(ucup, 187.0, 187.7, 0.07, 2);
    const dm = pls(187.95, 188.8, tt, 0.25); if (dm > 0.01) { reachK(mawar, 'R_', at(mawar, 'Head', 0.02, -0.22, 0.14), dm * 0.7); reachK(adit, 'L_', at(adit, 'Head', 0.14, 0.15, 0.0), dm * 0.7); } }          // merapikan rambut/kacamata
  // ---------- S10 foto bersama: pose gaya "lengkap sudah" (dempet, menghadap kamera, tangan merangkul / V / telinga kelinci) ----------
  { for (const n of ['ucup', 'budi', 'mawar']) { const d = CROUCH[n] * e01((tt - 188.45) / 0.55); if (d > 0.002) crouch3(CN3[n], d); }      // jongkok halus 0,5 s (kaki tetap di tanah lewat IK)
    const k = e01((tt - 188.5) / 0.9), sh = (c, side) => at(c, 'Spine02', 0.0, side * 0.3, 0.08);
    if (k > 0.001) { reachCur(sat, 'L_', sh(ucup, 1), k, V3(0, -1, 0)); reachCur(ucup, 'R_', sh(sat, -1), k, V3(0, -1, 0)); reachCur(sat, 'R_', at(sat, 'Hip', 0.05, -0.28, 0.04), k * 0.0);
      reachK(mawar, 'R_', at(mawar, 'Head', 0.1, -0.2, 0.0), k, V3(0, 0, 1)); reachK(adit, 'R_', at(adit, 'Head', 0.14, -0.05, 0.0), k, V3(0, 0, 1));
      const bpos = wpos(budi, 'Head'); reachCur(rey, 'R_', bpos.clone().add(V3(-0.1, 0.4, -0.08)), k, V3(0, 0, 1)); reachCur(rey, 'L_', bpos.clone().add(V3(0.1, 0.38, -0.08)), k, V3(0, 0, 1));
      reachCur(budi, 'L_', at(budi, 'Hip', 0.12, 0.28, 0.05), 0.0); reachCur(ucup, 'L_', at(ucup, 'Head', 0.05, 0.32, 0.2 + 0.03 * Math.sin(tt * 7)), k * (1 - e01((tt - 190.9) / 0.2)), V3(0, 0, 1)); } }
  // ---------- aksi benda + jalan-jalan (v6) + gerak hidup ----------
  actsAll(tt);
  for (const n of ORD3) if (vis(n)) aliveGest(CN3[n], n, tt);
  // ---------- mata: perhatian ----------
  for (const n of ORD3) { if (!vis(n)) continue; const [tg, w, C] = gazeOf(n, tt); lookAtPoint(C, tg, w); }
  // ---------- wajah ----------
  const T = tt, px2 = px;
  face(sat, T, { expr: exOf([[2.4, 'neutral'], [4.6, 'surprised'], [10.5, 'thinking'], [19.8, 'serious'], [36.7, 'neutral'], [40.2, 'determined'], [54.9, 'determined'], [58.14, 'excited'], [60.4, 'excited'], [67.4, 'happy'], [76.2, 'thinking'], [89.6, 'happy'], [100.4, 'smug'], [124.0, 'happy'], [127.7, 'neutral'], [131.9, 'annoyed'], [134.1, 'smug'], [153.4, 'neutral'], [162.1, 'happy'], [999, 'happy']], T), seed: 0.3 });
  face(ucup, T, { expr: exOf([[2.3, 'senang'], [5.0, 'senang'], [10.5, 'normal'], [19.8, 'kaget'], [22.1, 'bingung'], [40.2, 'normal'], [42.4, 'senang'], [54.9, 'senang'], [60.4, 'ketawa'], [76.1, 'senang'], [79.1, 'kaget'], [100.6, 'senang'], [105.9, 'senang'], [106.6, 'cemas'], [111.7, 'normal'], [124.0, 'senang'], [181.5, 'normal'], [185.0, 'senang'], [188.0, 'senang'], [999, 'ketawa']], T) });
  face(rey, T, { mouth: px2(22.3, 25.1) || px2(155.9, 159.3) ? 'sad' : px2(60.5, 62.6) || px2(124.3, 127.5) || px2(150.1, 153.5) || px2(169.1, 172.0) || T >= 188.5 ? 'smile' : px2(87.3, 89.4) ? 'open' : 'flat', brows: px2(87.3, 89.4) || px2(169.1, 172.0) ? 'up' : px2(22.3, 25.1) ? 'sad' : undefined });
  face(adit, T, { mouth: px2(62.9, 67.6) || px2(79.0, 87.3) || px2(143.2, 150.3) || px2(26.0, 32.9) || T >= 188.5 ? 'smile' : 'flat', brows: px2(26.0, 32.9) || px2(62.9, 64.0) ? 'up' : undefined });
  face(budi, T, { mouth: px2(154.5, 156.0) || px2(177.1, 181.7) || T >= 188.5 || px2(90.2, 93.5) ? 'smile' : 'flat', brows: px2(177.1, 181.7) ? 'up' : undefined });
  face(mawar, T, { expr: exOf([[33.0, 'cuek'], [36.5, 'smug'], [58.14, 'cuek'], [62.0, 'surprised'], [118.4, 'cuek'], [121.8, 'smug'], [136.6, 'cuek'], [143.3, 'smug'], [172.1, 'cuek'], [175.4, 'bored'], [177.0, 'cuek'], [188.0, 'smug'], [999, 'smug']], T) });
}
const clamp3 = (x) => Math.max(0, Math.min(1, x));
// foto: kilatan putih + bingkai foto (tepi putih tipis) setelah rana; tanpa tulisan apa pun di akhir
const PHOTOFX = (t) => { const tc = Math.min(t, TF), vg = (0.2 * ss(185.0, 190.7, tc) + 0.7 * ss(190.5, TF, tc)) * 0.62;       // vinyet lembut memusatkan mata ke enam orang (naik bersama push-in, beku di rana)
  og.save(); if (vg > 0.003) { og.translate(W / 2, H * 0.6); og.scale(1, 0.75); const gr = og.createRadialGradient(0, 0, W * 0.55, 0, 0, W * 1.0); gr.addColorStop(0, 'rgba(30,16,18,0)'); gr.addColorStop(1, `rgba(30,16,18,${vg})`); og.fillStyle = gr; og.fillRect(-W, -H * 1.4, 2 * W, H * 2.8); og.setTransform(1, 0, 0, 1, 0, 0); }
  if (t >= TF - 0.02) { const u = t - (TF - 0.02), fl = Math.exp(-u * 7.5) * (u < 0.04 ? u / 0.04 : 1) * 0.95, bk = ss(0.35, 0.9, u);
    if (fl > 0.003) { og.fillStyle = `rgba(255,252,244,${fl})`; og.fillRect(0, 0, W, H); }
    if (bk > 0.003) { const m = 0.011 * W; og.globalAlpha = bk * 0.92; og.fillStyle = '#f6f1e6'; og.beginPath(); og.rect(0, 0, W, H); og.rect(m, m, W - 2 * m, H - 2 * m); og.fill('evenodd'); } }       // bingkai foto: pita putih tipis (tidak menutup tokoh)
  og.restore(); };
Object.assign(globalThis, { L, Vd, Dd, NOTE3, CAMP, TRIP, TRIPOD, PSTONE, posOf, yawOf, faceP, world3, GROUNDS: (x, z) => F3.heightAt(x, z), GROUNDB: (x, z) => F3.heightAt(x, z) });      // untuk alat QA (footqa memakai GROUNDS/GROUNDB)
globalThis.WA4_WIN_ = () => [];      // Part 3 tidak punya layar WhatsApp (jangan pakai jendela WA Part 1 pada statistik kamera)
