// =====================================================================================================================
// Ep2: warung kampung (gaya chunky toy, sama dengan helikopter/wajan). buildWarung({...}) -> { group, setDoor(u), doorAngle, anchors, light }
// Bingkai lokal: asal = tengah lebar, di garis dinding DEPAN, tanah y=0; gedung z in [-d, 0], teras z in [0, 1.7]; depan menghadap +z.
// Pintu berengsel di sisi kiri bukaan (x = doorX - 0.5), terbuka KE LUAR (+z): setDoor(u) u=0 tertutup, 1 = 100 derajat. doorStop(a) = titik ujung bawah daun pada sudut a (untuk ganjalan).
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, rng, cvs, ctex, rbox, mkm, V3 } from './gjtk_core.js';
import { toyMat, blk, decalText, decalPlane } from './gjtk_ep2_core.js';

export function buildWarung({ w = 6, d = 4, h = 3.1, wall = '#f0cf86', trim = '#8a4a2a', roof = '#c0583a', title = 'WARUNG', sub = '', door = true, awnA = '#d9473a', awnB = '#fbf1de', seed = 3, snack = true } = {}) {
  const G = new THREE.Group(); G.name = 'warung'; const R = rng(seed);
  const mWall = toyMat(wall, { seed, rough: 0.8, scuff: 0.35 }), mTrim = toyMat(trim, { seed: seed + 1, rough: 0.7 }), mRoof = toyMat(roof, { seed: seed + 2, rough: 0.55, metal: 0.25 }), mFloor = toyMat('#cdbba0', { seed: seed + 3, rough: 0.9 }), mDark = toyMat('#3b2a22', { seed: seed + 4, rough: 0.8 });
  const front = 1.7;                                                       // kedalaman teras
  blk(G, w + 0.5, 0.14, d + front + 0.3, mFloor, 0, 0.07, -d / 2 + front / 2 - 0.05, { r: 0.04 });                 // lantai + teras (naik 14 cm)
  const fy = 0.14;                                                         // permukaan lantai
  blk(G, w, h, 0.18, mWall, 0, fy + h / 2, -d, { r: 0.04 });               // dinding belakang
  for (const s of [-1, 1]) blk(G, 0.18, h, d, mWall, s * (w / 2 - 0.09), fy + h / 2, -d / 2, { r: 0.04 });          // dinding samping
  // ---- dinding depan: kiri (etalase/konter), kanan (pintu)
  const doorW = 1.05, doorH = 2.15, doorX = w / 2 - 1.35, cL = -w / 2 + 0.18, cR = door ? doorX - doorW / 2 - 0.12 : w / 2 - 0.18;
  const counterH = 0.78, headY = fy + 2.35;
  blk(G, cR - cL, counterH, 0.2, mWall, (cL + cR) / 2, fy + counterH / 2, -0.1, { r: 0.04 });                      // dinding bawah konter
  blk(G, cR - cL + 0.1, 0.12, 0.62, mTrim, (cL + cR) / 2, fy + counterH + 0.06, 0.12, { r: 0.04 });                   // papan meja konter (menjorok)
  blk(G, w, h - 2.35, 0.2, mWall, 0, headY + (h - 2.35) / 2, -0.1, { r: 0.04 });                                     // tembok atas depan (papan nama)
  if (door) { blk(G, 0.14, 2.4, 0.2, mTrim, doorX - doorW / 2 - 0.08, fy + 1.2, -0.1, { r: 0.03 }); blk(G, 0.14, 2.4, 0.2, mTrim, doorX + doorW / 2 + 0.08, fy + 1.2, -0.1, { r: 0.03 });
    blk(G, doorW + 0.34, 0.14, 0.2, mTrim, doorX, fy + 2.3, -0.1, { r: 0.03 });
    blk(G, w / 2 - 0.18 - (doorX + doorW / 2 + 0.14), 2.3, 0.2, mWall, (w / 2 - 0.18 + doorX + doorW / 2 + 0.14) / 2, fy + 1.15, -0.1, { r: 0.04 }); }
  for (const x of [cL + 0.06, cR - 0.06]) blk(G, 0.16, 2.35, 0.2, mTrim, x, fy + 1.18, -0.1, { r: 0.03 });           // tiang kiri/kanan bukaan konter
  // ---- pintu (berengsel)
  const hinge = new THREE.Group(); hinge.position.set(doorX - doorW / 2, fy + 0.02, 0.02); G.add(hinge); let leaf = null;
  if (door) { const wd = toyMat('#9a5a30', { seed: seed + 8, rough: 0.6 }); leaf = new THREE.Group(); hinge.add(leaf); blk(leaf, doorW - 0.02, doorH - 0.04, 0.07, wd, doorW / 2, (doorH - 0.04) / 2, 0, { r: 0.02 });
    for (const y of [0.55, 1.55]) blk(leaf, doorW - 0.3, 0.55, 0.012, toyMat('#7a4524', { seed: seed + 9 }), doorW / 2, y, 0.04, { r: 0.01 });
    mkm(new THREE.SphereGeometry(0.04, 12, 10), new THREE.MeshStandardMaterial({ color: '#e0b04a', metalness: 0.8, roughness: 0.3 }), leaf, [doorW - 0.12, 1.05, 0.07]);
    blk(leaf, 0.06, 0.38, 0.05, toyMat('#d9d2c4', { seed: seed + 10, rough: 0.5 }), 0.22, 1.7, 0.05, { r: 0.015 }); }
  // ---- atap: papan miring + rusuk gelombang, lisplang, talang
  const roofG = new THREE.Group(); G.add(roofG); roofG.position.set(0, fy + h, -d / 2 + 0.4); roofG.rotation.x = 0.1;
  blk(roofG, w + 0.8, 0.1, d + front + 0.6, mRoof, 0, 0.05, 0, { r: 0.03 });
  for (let i = 0; i < Math.floor((w + 0.7) / 0.24); i++) blk(roofG, 0.1, 0.07, d + front + 0.55, mRoof, -(w + 0.7) / 2 + 0.12 + i * 0.24, 0.12, 0, { r: 0.03, seg: 2 });
  blk(roofG, w + 0.9, 0.16, 0.1, mTrim, 0, 0.0, (d + front + 0.6) / 2, { r: 0.03 });
  // ---- kanopi kain bergaris
  { const st = cvs(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? awnB : awnA; g.fillRect(i * 32, 0, 32, 64); } g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 48, 256, 16); });
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.2, 1.55, 1, 1), new THREE.MeshStandardMaterial({ map: ctex(st, { rx: 1, ry: 1 }), roughness: 0.85, side: THREE.DoubleSide })); aw.rotation.x = -Math.PI / 2 + 0.28; aw.position.set(0, fy + 2.55, 0.8); aw.castShadow = aw.receiveShadow = true; G.add(aw);
    const scal = cvs(256, 24, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? awnB : awnA; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, 22); g.closePath(); g.fill(); } });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.2, 0.16), new THREE.MeshStandardMaterial({ map: ctex(scal, { wrap: false }), transparent: true, roughness: 0.85, side: THREE.DoubleSide })); sc.position.set(0, fy + 2.42, 1.48); sc.rotation.x = 0.0; G.add(sc); }
  // ---- papan nama
  { const sg = decalPlane(decalText(title, 1024, 200, { font: '900 120px Oswald, Impact, sans-serif', color: '#fff7e0', stroke: '#6a2a14', sw: 14, bg: '#b8432c' }), w * 0.82, w * 0.82 * 200 / 1024); sg.position.set(0, fy + 2.75, 0.02); G.add(sg);
    blk(G, w * 0.86, w * 0.82 * 200 / 1024 + 0.1, 0.05, mTrim, 0, fy + 2.75, -0.01, { r: 0.03 });
    if (sub) { const s2 = decalPlane(decalText(sub, 512, 96, { font: '700 56px Oswald, sans-serif', color: '#fff', stroke: '#3a2a22', sw: 8 }), w * 0.4, w * 0.4 * 96 / 512); s2.position.set(0, fy + 2.46, 0.03); G.add(s2); } }
  // ---- etalase kaca + isi
  const glass = new THREE.MeshPhysicalMaterial({ color: '#dff0f4', roughness: 0.04, transparent: true, opacity: 0.28, clearcoat: 1, envMapIntensity: 2.0 });
  const eW = Math.min(1.7, (cR - cL) * 0.5), eX = cL + eW / 2 + 0.55;
  mkm(rbox(eW, 0.5, 0.5, 0.02, 2), glass, G, [eX, fy + counterH + 0.12 + 0.25, 0.16]).castShadow = false;
  if (snack) { const cols = ['#d98a2b', '#e8b04a', '#b8672a', '#f0c97a', '#c97b34'];
    for (let i = 0; i < 14; i++) { const gm = toyMat(cols[i % 5], { seed: 20 + i, rough: 0.6 }), gx = eX - eW / 2 + 0.16 + (i % 7) * (eW - 0.3) / 6, gz = 0.06 + Math.floor(i / 7) * 0.22; blk(G, 0.17, 0.09 + R() * 0.04, 0.14, gm, gx, fy + counterH + 0.12 + 0.05 + (i % 3) * 0.003, gz, { r: 0.04 }); } }
  // ---- rak belakang + lampu
  const mShelf = toyMat('#7a5232', { seed: seed + 11 }); for (const y of [0.9, 1.5, 2.1]) blk(G, w - 0.7, 0.06, 0.34, mShelf, 0, fy + y, -d + 0.25, { r: 0.02 });
  const pk = ['#e5604d', '#f2c14e', '#6fb7c4', '#7bc47f', '#f2a05a', '#c97a8f'];
  for (const y of [0.9, 1.5, 2.1]) for (let i = 0; i < 9; i++) blk(G, 0.22, 0.2 + R() * 0.12, 0.16, toyMat(pk[(i + Math.floor(y * 3)) % 6], { seed: 40 + i, rough: 0.55 }), -w / 2 + 0.55 + i * ((w - 1.1) / 8), fy + y + 0.13 + 0.02, -d + 0.25, { r: 0.04, seg: 2 });
  const bulb = mkm(new THREE.SphereGeometry(0.09, 14, 12), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false }), G, [0.2, fy + h - 0.55, -d / 2]); mkm(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), mDark, G, [0.2, fy + h - 0.27, -d / 2]);
  const light = new THREE.PointLight('#ffc878', 0, 7.5, 1.6); light.position.set(0.2, fy + h - 0.7, -d / 2 + 0.2); G.add(light);
  // ---- meja kecil + bangku di teras
  const api = { group: G, light, fy, doorX, doorW, leaf, hinge, w, d, h, front,
    setDoor(u) { api.doorAngle = Math.max(0, Math.min(1, u)) * 1.75; hinge.rotation.y = -api.doorAngle; hinge.updateMatrixWorld(true); }, doorAngle: 0,
    doorStop(a = null) { const ang = a ?? api.doorAngle, p = V3(doorW - 0.06, 0, 0); p.applyAxisAngle(V3(0, 1, 0), -ang); G.updateMatrixWorld(true); return G.localToWorld(p.add(hinge.position)); },
    anchors: { floorY: fy, counterFront: V3(eX, fy, front * 0.75), doorIn: V3(doorX, fy, -0.9), doorOut: V3(doorX, fy, 1.1), terasMid: V3(0, fy, 1.0), counterTop: V3(eX, fy + counterH + 0.18, 0.2) } };
  G.userData.api = api; return api;
}
