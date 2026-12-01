// Ep3 "Bakso Tergantung": props + sets that did not exist yet (Irav 1 Dec).
//   buildAditYard()   teras Adit: kursi merah, meja kecil, kopi beruap
//   buildGerobak()    gerobak bakso hero (kaca etalase, panci beruap, tenda, papan nama)
//   buildBowl()       semangkuk bakso untuk thought bubble
//   buildNote()       secarik kertas alamat
//   buildAmbaHouse()  rumah Pak Amba: halaman berduka (tenda, kursi plastik, bendera kuning) + rumah hero dingin/redup
//   buildAmbaInterior() lorong + pintu kamar (dollhouse), slot gantung untuk model Pak Amba
//   drawWhatsApp()    UI grup WhatsApp dark mode, pesan satu-satu + typing + sentuhan + notifikasi
//   drawAddressCard() insert alamat full-screen
// Semua fungsi murni waktu (aman untuk render paralel). Depan = +z, tanah y=0.
import * as THREE from 'three';
import { cv, tex, std, soft, plaster, terrazzo, planks, mk, rbox, R, rr, buildHeroHouse } from './gjhouse.js';

const box = (p, w, h, d, m, x, y, z, r = 0.015) => mk(rbox(w, h, d, r), m, p, [x, y, z]);
const cyl = (p, rt, rb, h, m, x, y, z, seg = 24) => mk(new THREE.CylinderGeometry(rt, rb, h, seg), m, p, [x, y, z]);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------------- steam (soft billboards, pure function of time) ----------------
const steamTex = (() => { let t; return () => (t ??= (() => { const c = cv(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; })()); })();
function makeSteam(parent, pos, { n = 6, h = 0.35, w = 0.09, size = 0.12, tint = '#ffffff' } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  const sp = []; for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(), color: tint, transparent: true, depthWrite: false, opacity: 0 })); g.add(m); sp.push({ m, ph: i / n, x: rr(-1, 1), z: rr(-1, 1), k: rr(0.8, 1.3) }); }
  return { group: g, update(t, strength = 1) { for (const s of sp) { const u = (t * 0.35 * s.k + s.ph) % 1; s.m.position.set(s.x * w * u + Math.sin(u * 7 + s.ph * 9) * w * 0.5, u * h, s.z * w * u); s.m.scale.setScalar(size * (0.6 + u * 1.4)); s.m.material.opacity = Math.sin(u * Math.PI) * 0.5 * strength; } } };
}

// ---------------- Adit's yard: kursi merah + meja kecil + kopi ----------------
export function buildAditYard() {
  const G = new THREE.Group(); G.name = 'aditYard';
  const tile = std({ map: tex(terrazzo(), 1 / 1.6, 1 / 1.6), roughness: 0.55 }), wood = std({ map: tex(planks('#8a5a34', true)), roughness: 0.6 }), dark = std({ color: '#2a1d18', roughness: 0.6 });
  const red = new THREE.MeshPhysicalMaterial({ color: '#c71f1d', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  mk(rbox(3.8, 0.12, 2.8, 0.02), tile, G, [0, 0.06, 0]);                                                 // teras
  mk(rbox(3.8, 0.34, 0.14, 0.02), std({ color: '#c8582a', roughness: 0.85 }), G, [0, 0.17, 1.4]);        // lis depan teras
  // kursi merah (menghadap +z), pusat x=-0.8
  const ch = new THREE.Group(); ch.position.set(-0.8, 0.12, 0.05); G.add(ch);
  box(ch, 0.66, 0.14, 0.62, red, 0, 0.42, 0, 0.05);                                                      // dudukan
  box(ch, 0.66, 0.16, 0.6, std({ color: '#a8181a', roughness: 0.6 }), 0, 0.5, 0.02, 0.06);               // bantalan
  const back = box(ch, 0.66, 0.58, 0.1, red, 0, 0.8, -0.27, 0.05); back.rotation.x = -0.14;
  for (const s of [-1, 1]) { box(ch, 0.09, 0.1, 0.56, red, s * 0.38, 0.62, 0.0, 0.03); box(ch, 0.07, 0.24, 0.07, red, s * 0.38, 0.5, 0.22, 0.02); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(ch, 0.025, 0.02, 0.36, dark, x * 0.27, 0.18, z * 0.25, 10);
  // meja kecil bundar, di samping kursi
  const tb = new THREE.Group(); tb.position.set(0.1, 0.12, 0.3); G.add(tb);
  cyl(tb, 0.3, 0.3, 0.04, wood, 0, 0.5, 0, 32); cyl(tb, 0.31, 0.31, 0.015, dark, 0, 0.48, 0, 32);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; const l = cyl(tb, 0.022, 0.015, 0.5, dark, Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2, 10); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); }
  // cangkir kopi
  const cup = new THREE.Group(); cup.position.set(0, 0.52, 0); tb.add(cup);
  const ceramic = std({ color: '#f4f1ea', roughness: 0.25 });
  cyl(cup, 0.1, 0.1, 0.012, ceramic, 0, 0.006, 0, 28);                                                    // lepek
  cyl(cup, 0.06, 0.045, 0.075, ceramic, 0, 0.05, 0, 28);
  const coffee = cyl(cup, 0.052, 0.052, 0.004, std({ color: '#2b160b', roughness: 0.12 }), 0, 0.083, 0, 28);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16, Math.PI * 1.2), ceramic); hd.position.set(0.062, 0.055, 0); hd.rotation.z = -Math.PI * 0.6; hd.castShadow = true; cup.add(hd);
  const steam = makeSteam(cup, [0, 0.09, 0], { n: 5, h: 0.28, w: 0.05, size: 0.07 });
  // pelengkap: pot tanaman, sandal, rak sepatu mini
  const pot = new THREE.Group(); pot.position.set(1.45, 0.12, -0.7); G.add(pot);
  cyl(pot, 0.2, 0.15, 0.3, std({ color: '#b5603a', roughness: 0.9 }), 0, 0.15, 0, 20);
  for (let i = 0; i < 9; i++) { const l = mk(new THREE.ConeGeometry(0.05, 0.55, 5), std({ color: ['#2f7d3e', '#3f9a4a', '#58b358'][i % 3], roughness: 0.8 }), pot, [Math.cos(i * 2.4) * 0.08, 0.5, Math.sin(i * 2.4) * 0.08]); l.rotation.set(Math.sin(i * 2.4) * 0.4, 0, -Math.cos(i * 2.4) * 0.4); }
  for (const s of [-1, 1]) box(G, 0.11, 0.025, 0.26, std({ color: '#1f5fa8', roughness: 0.7 }), -1.55 + s * 0.08, 0.14, 0.9, 0.01).rotation.y = 0.2;
  return { group: G, chair: ch, seat: new THREE.Vector3(-0.8, 0.12 + 0.6, 0.05), cup, cupPos: new THREE.Vector3(0.1, 0.12 + 0.52, 0.3), tableTop: 0.12 + 0.52, coffee,
    update(t) { steam.update(t); } };
}

// ---------------- gerobak bakso ----------------
function signTex(lines, bg, fg, w = 1024, h = 256) {
  return tex(cv(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([txt, size, y]) => { g.font = `900 ${size}px Montserrat, Oswald, Arial Black, sans-serif`; g.fillText(txt, W / 2, y); }); }), 1, 1);
}
export function buildGerobak() {
  const G = new THREE.Group(); G.name = 'gerobak';
  const steel = std({ color: '#cfd5d8', roughness: 0.28, metalness: 0.85 }), woodM = std({ map: tex(planks('#a8683a', false)), roughness: 0.6 }), dark = std({ color: '#26211d', roughness: 0.55 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#dff3fa', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  const body = new THREE.Group(); G.add(body);
  box(body, 1.75, 0.72, 0.82, std({ map: tex(cv(512, 256, (g, w, h) => { g.fillStyle = '#d93a2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6efe0'; g.fillRect(0, h * 0.38, w, h * 0.24); soft(g, w, h, 18, 20, 80, 'rgba(60,20,10,A)', 0.2); }), 1, 1), roughness: 0.55 }), 0, 0.62, 0, 0.03);   // badan merah-putih
  box(body, 1.8, 0.05, 0.88, woodM, 0, 1.0, 0, 0.015);                                                    // meja atas
  // etalase kaca (kiri) + isi bakso
  const vit = new THREE.Group(); vit.position.set(-0.42, 1.03, 0); body.add(vit);
  mk(new THREE.BoxGeometry(0.88, 0.5, 0.74), glass, vit, [0, 0.25, 0]);
  for (const [x, y, z] of [[-1, 0, -1], [1, 0, -1], [-1, 0, 1], [1, 0, 1]]) cyl(vit, 0.014, 0.014, 0.5, steel, x * 0.44, 0.25, z * 0.37, 8);
  for (const y of [0, 0.5]) box(vit, 0.9, 0.025, 0.76, steel, 0, y, 0, 0.005);
  const ballM = [std({ color: '#d9c7a8', roughness: 0.45 }), std({ color: '#a8845c', roughness: 0.5 }), std({ color: '#efe6d2', roughness: 0.4 })];
  for (let i = 0; i < 26; i++) { const b = mk(new THREE.SphereGeometry(0.04, 12, 10), ballM[i % 3], vit, [-0.3 + (i % 7) * 0.1 + rr(-0.01, 0.01), 0.08 + Math.floor(i / 13) * 0.12, -0.22 + ((i * 3) % 5) * 0.1]); b.castShadow = true; }
  for (const x of [-0.18, 0.18]) cyl(vit, 0.1, 0.09, 0.07, std({ color: '#f7f7f4', roughness: 0.3 }), x, 0.2, 0.22, 20);                      // mangkuk di etalase
  // panci kuah (kanan) + uap
  const pan = new THREE.Group(); pan.position.set(0.5, 1.03, 0); body.add(pan);
  cyl(pan, 0.27, 0.24, 0.34, steel, 0, 0.17, 0, 32); cyl(pan, 0.285, 0.285, 0.03, steel, 0, 0.34, 0, 32);
  cyl(pan, 0.25, 0.25, 0.01, std({ color: '#d9a35a', roughness: 0.15 }), 0, 0.33, 0, 32);                      // kuah
  for (const s of [-1, 1]) cyl(pan, 0.012, 0.012, 0.12, dark, s * 0.29, 0.28, 0, 8).rotation.z = Math.PI / 2;
  const steam = makeSteam(pan, [0, 0.36, 0], { n: 9, h: 0.7, w: 0.16, size: 0.22 });
  // rak depan: tumpukan mangkuk, botol saus, toples kerupuk, kotak tisu
  for (let k = 0; k < 6; k++) cyl(body, 0.1, 0.085, 0.045, std({ color: '#f7f7f4', roughness: 0.3 }), 0.84, 1.05 + k * 0.045, 0.2, 20);
  for (const [x, c] of [[0.7, '#d62d20'], [0.78, '#3f9a4a'], [0.86, '#e0a526']]) { cyl(body, 0.03, 0.03, 0.16, std({ color: c, roughness: 0.3 }), x, 1.11, -0.3, 12); cyl(body, 0.012, 0.012, 0.05, std({ color: c }), x, 1.22, -0.3, 8); }
  cyl(body, 0.1, 0.1, 0.22, new THREE.MeshStandardMaterial({ color: '#e9f4f8', transparent: true, opacity: 0.5, roughness: 0.1 }), -0.8, 1.14, -0.26, 20);
  // roda + kaki + pegangan
  for (const s of [-1, 1]) { const w = cyl(body, 0.3, 0.3, 0.07, dark, s * 0.92, 0.3, 0.0, 28); w.rotation.z = Math.PI / 2; const hub = cyl(body, 0.09, 0.09, 0.09, steel, s * 0.92, 0.3, 0.0, 14); hub.rotation.z = Math.PI / 2; }
  for (const s of [-1, 1]) box(body, 0.06, 0.38, 0.06, woodM, s * 0.8, 0.19, 0.46, 0.01);
  const hb = cyl(body, 0.022, 0.022, 1.7, dark, 0, 0.95, -0.55, 10); hb.rotation.z = Math.PI / 2; for (const s of [-1, 1]) box(body, 0.04, 0.28, 0.04, dark, s * 0.85, 0.85, -0.5, 0.01);
  // tenda: dua tiang + kanopi belang merah-putih + papan nama
  for (const s of [-1, 1]) for (const z of [-0.38, 0.38]) cyl(body, 0.018, 0.018, 1.0, steel, s * 0.86, 1.52, z, 10);
  const stripe = tex(cv(512, 256, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#f6efe0' : '#d62d20'; g.fillRect(i * w / 10, 0, w / 10, h); } soft(g, w, h, 10, 30, 90, 'rgba(0,0,0,A)', 0.08); }), 1, 1);
  const can = mk(rbox(2.0, 0.05, 1.18, 0.02), std({ map: stripe, roughness: 0.8 }), body, [0, 2.04, 0]); can.rotation.x = 0.1;
  for (let i = 0; i < 10; i++) { const sc = mk(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 14, 1, false, 0, Math.PI), std({ map: stripe, color: i % 2 ? '#f6efe0' : '#d62d20', roughness: 0.8 }), body, [-0.9 + i * 0.2, 1.97, 0.6]); sc.rotation.set(Math.PI / 2, 0, Math.PI); sc.scale.set(1, 1, 1); }
  const board = mk(new THREE.PlaneGeometry(1.5, 0.375), std({ map: signTex([['BAKSO', 120, 98], ['PAK AMBA', 70, 196]], '#d62d20', '#fff7e0'), roughness: 0.6 }), body, [0, 1.58, 0.43]); board.castShadow = false;
  const side = mk(new THREE.PlaneGeometry(0.8, 0.5), std({ map: signTex([['BAKSO', 110, 100], ['URAT • MALANG', 60, 190]], '#f6efe0', '#c0261a', 512, 320), roughness: 0.6 }), body, [0, 0.62, 0.415]); side.castShadow = false;   // panel badan
  // dingklik plastik di sebelah gerobak
  for (const [x, z, c] of [[1.45, 0.4, '#2a6fb5'], [1.8, 0.1, '#d6b02a']]) { cyl(G, 0.17, 0.17, 0.05, std({ color: c, roughness: 0.4 }), x, 0.32, z, 20); for (let i = 0; i < 4; i++) cyl(G, 0.02, 0.02, 0.3, std({ color: c, roughness: 0.4 }), x + Math.cos(i * 1.57 + 0.78) * 0.12, 0.15, z + Math.sin(i * 1.57 + 0.78) * 0.12, 8); }
  return { group: G, body, steam, anchors: { seller: new THREE.Vector3(0, 0, -0.95), customer: new THREE.Vector3(0, 0, 1.0), pot: new THREE.Vector3(0.5, 1.4, 0), counter: 1.05 }, update(t) { steam.update(t); } };
}

// ---------------- semangkuk bakso (thought bubble) ----------------
export function buildBowl() {
  const G = new THREE.Group(); G.name = 'bowl';
  const pr = [[0, 0], [0.18, 0], [0.2, 0.012], [0.3, 0.1], [0.36, 0.2], [0.37, 0.215], [0.355, 0.215], [0.345, 0.2], [0.29, 0.11], [0.17, 0.045], [0, 0.04]].map(([x, y]) => new THREE.Vector2(x, y));
  mk(new THREE.LatheGeometry(pr, 40), std({ color: '#f7f6f0', roughness: 0.22, side: THREE.DoubleSide }), G, [0, 0, 0]);
  mk(new THREE.TorusGeometry(0.332, 0.008, 6, 40), std({ color: '#2a6fb5', roughness: 0.3 }), G, [0, 0.2, 0], [Math.PI / 2, 0, 0]);   // list biru
  cyl(G, 0.325, 0.325, 0.006, std({ color: '#d9a35a', roughness: 0.12 }), 0, 0.185, 0, 40);                         // kuah
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4, r = i === 3 ? 0 : 0.14; const b = mk(new THREE.SphereGeometry(0.095, 20, 16), std({ color: i % 2 ? '#a8845c' : '#d9c7a8', roughness: 0.45 }), G, [Math.cos(a) * r, 0.22, Math.sin(a) * r]); b.scale.y = 0.95; }
  for (let i = 0; i < 5; i++) { const n = mk(new THREE.TorusGeometry(0.05 + i * 0.02, 0.008, 6, 20, Math.PI * 1.4), std({ color: '#f1e1a6', roughness: 0.5 }), G, [Math.cos(i) * 0.1, 0.2, Math.sin(i * 1.7) * 0.12], [Math.PI / 2, 0, i]); }
  for (let i = 0; i < 12; i++) mk(new THREE.BoxGeometry(0.02, 0.006, 0.012), std({ color: '#3f9a4a', roughness: 0.7 }), G, [rr(-0.2, 0.2), 0.235, rr(-0.2, 0.2)], [0, R() * 3, 0]);   // daun bawang
  const steam = makeSteam(G, [0, 0.25, 0], { n: 7, h: 0.5, w: 0.14, size: 0.16 });
  return { group: G, update(t) { steam.update(t); } };
}

// ---------------- secarik kertas alamat ----------------
export function buildNote() {
  const G = new THREE.Group(); G.name = 'note';
  const t = tex(cv(512, 340, (g, w, h) => { g.fillStyle = '#f6efd8'; g.fillRect(0, 0, w, h); soft(g, w, h, 12, 30, 110, 'rgba(150,110,50,A)', 0.1); g.strokeStyle = 'rgba(70,110,170,.35)'; g.lineWidth = 2; for (let y = 70; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#1b2a4a'; g.textAlign = 'left'; g.font = '700 42px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('JL. GAJELU NO. 67', 38, 140); g.fillText('RUMAH PAK AMBA', 38, 228); g.strokeStyle = '#1b2a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(38, 242); g.lineTo(430, 242); g.stroke(); }), 1, 1);
  const m = mk(new THREE.PlaneGeometry(0.2, 0.133, 8, 5), std({ map: t, roughness: 0.9, side: THREE.DoubleSide }), G, [0, 0, 0]);
  const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.004 + p.getY(i) * 0.02); p.needsUpdate = true; m.geometry.computeVertexNormals();
  return { group: G };
}

// ---------------- rumah Pak Amba (eksterior) ----------------
export function buildAmbaHouse() {
  const G = new THREE.Group(); G.name = 'ambaHouse';
  const H = buildHeroHouse({ w: 9.2, d: 7.4, h: 2.9, wall: '#b9b8a8', trim: '#6f6a5c', roof: '#6a4034', pillar: '#a8a48f' });   // dingin, pudar (bukan kuning-oranye ceria)
  G.add(H.group);
  const gz = 4.3 + 3.2;                                                                                   // halaman depan
  mk(rbox(11, 0.06, 7.2, 0.01), std({ color: '#a7a398', roughness: 0.95, map: tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#a9a69b'; g.fillRect(0, 0, w, h); soft(g, w, h, 40, 20, 90, 'rgba(60,60,55,A)', 0.12); g.strokeStyle = 'rgba(50,50,45,.5)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); } }), 11 / 2.5, 7.2 / 2.5) }), G, [0, 0.03, gz - 0.4]);
  // tenda terpal biru + tiang + kursi plastik berbaris + karpet
  const tent = new THREE.Group(); tent.position.set(-3.1, 0, gz + 0.9); G.add(tent);
  const tarp = std({ color: '#2b5f9e', roughness: 0.7, side: THREE.DoubleSide });
  for (const x of [-2.1, 2.1]) for (const z of [-1.5, 1.5]) cyl(tent, 0.04, 0.04, 2.5, std({ color: '#c9c9c4', roughness: 0.4, metalness: 0.6 }), x, 1.3, z, 10);
  const roof = mk(new THREE.PlaneGeometry(4.6, 3.4, 10, 8), tarp, tent, [0, 2.5, 0], [-Math.PI / 2, 0, 0]); const pp = roof.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 1.6) * 0.06 - Math.abs(pp.getY(i)) * 0.03); pp.needsUpdate = true; roof.geometry.computeVertexNormals();
  mk(rbox(4.2, 0.02, 3.1, 0.005), std({ color: '#6b2e2a', roughness: 1, map: tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#6b2e2a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(230,200,150,.5)'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20); soft(g, w, h, 16, 12, 40, 'rgba(0,0,0,A)', 0.2); }), 3, 2) }), tent, [0, 0.015, 0]);
  const chairM = std({ color: '#d4cfc2', roughness: 0.5 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const ch = new THREE.Group(); ch.position.set(-1.8 + c * 0.9, 0, -1.0 + r * 1.0); ch.rotation.y = rr(-0.1, 0.1); tent.add(ch);
    box(ch, 0.42, 0.04, 0.4, chairM, 0, 0.44, 0, 0.01); const bk = box(ch, 0.42, 0.34, 0.03, chairM, 0, 0.66, -0.19, 0.01); bk.rotation.x = -0.1; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(ch, 0.014, 0.014, 0.44, std({ color: '#8c8c88', metalness: 0.7, roughness: 0.4 }), x * 0.18, 0.22, z * 0.17, 8); }
  // bendera kuning di tiang bambu, di sisi gerbang
  const fp = new THREE.Group(); fp.position.set(5.1, 0, gz - 0.2); G.add(fp);
  cyl(fp, 0.025, 0.035, 3.2, std({ color: '#8a7a4a', roughness: 0.8 }), 0, 1.6, 0, 8);
  const flag = mk(new THREE.PlaneGeometry(0.55, 0.36, 12, 6), std({ color: '#e8c21c', roughness: 0.7, side: THREE.DoubleSide }), fp, [0.37, 2.95, 0]);
  const fpos = flag.geometry.attributes.position, f0 = Float32Array.from(fpos.array);
  const crowd = []; for (let i = 0; i < 26; i++) crowd.push(new THREE.Vector3(-3.4 + (i % 9) * 0.82 + rr(-0.2, 0.2), 0, gz - 1.0 + Math.floor(i / 9) * 0.9 + rr(-0.2, 0.2)));   // titik siluet kerumunan
  return { group: G, house: H, door: H.door, setDoor: H.setDoor, setGate: H.setGate, crowdSpots: crowd, flagY: 2.95,
    update(t) { for (let i = 0; i < fpos.count; i++) { const x = f0[i * 3], u = x / 0.7 + 0.5; fpos.setZ(i, Math.sin(u * 5 - t * 3) * 0.04 * u); } fpos.needsUpdate = true; } };
}

// ---------------- interior Pak Amba: lorong + pintu kamar (dollhouse, mundur ke -z) ----------------
export function buildAmbaInterior() {
  const G = new THREE.Group(); G.name = 'ambaInterior';
  const W = 3.4, L = 8.0, H = 2.8, z1 = 4.0, z0 = -4.0;
  const wallLo = std({ map: tex(plaster('#7f8a82'), 1 / 2.2, 1 / 2.2), roughness: 0.9, side: THREE.DoubleSide }), wallHi = std({ map: tex(plaster('#cfcab9'), 1 / 2.2, 1 / 2.2), roughness: 0.95, side: THREE.DoubleSide });
  const floor = std({ map: tex(cv(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = rr(-8, 8); g.fillStyle = `rgb(${150 + v},${154 + v},${152 + v})`; g.fillRect(x * s, y * s, s, s); g.fillStyle = 'rgba(40,45,45,.55)'; g.fillRect(x * s, y * s, s, 3); g.fillRect(x * s, y * s, 3, s); } soft(g, w, h, 16, 30, 100, 'rgba(255,255,255,A)', 0.08); }), 1 / 1.6, 1 / 1.6), roughness: 0.38 });
  mk(new THREE.BoxGeometry(W + 0.4, 0.2, L + 0.4), floor, G, [0, -0.1, 0]);
  const ceil = mk(new THREE.BoxGeometry(W, 0.1, L), wallHi, G, [0, H + 0.05, 0]); ceil.name = 'ceiling';
  // dinding kiri/kanan: separuh bawah hijau-abu (cat dinding), atas krem; kanan punya jendela, kiri pintu samping
  const sideWall = (sx, win) => { const holes = win ? [{ x: 0, y: 1.0, w: 1.3, h: 1.1 }] : [{ x: -2.4, y: 0, w: 0.95, h: 2.05 }];
    const s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.lineTo(-L / 2, 0); for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y); s.holes.push(p); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, -0.06); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i), ps.getY(i));
    const m = mk(g, wallHi, G, [sx * W / 2, 0, 0], [0, -sx * Math.PI / 2, 0]); mk(new THREE.BoxGeometry(0.02, 1.0, L), wallLo, G, [sx * (W / 2 - 0.07), 0.5, 0]); return m; };
  sideWall(-1, false); sideWall(1, true);
  // dinding ujung (z=-4) dengan bukaan pintu kamar di tengah (1.0 x 2.1), + kusen + lintel tempat 'gantung'
  const DW = 1.0, DH = 2.1, endZ = -3.0;
  const es = new THREE.Shape(); es.moveTo(-W / 2, 0); es.lineTo(W / 2, 0); es.lineTo(W / 2, H); es.lineTo(-W / 2, H); es.lineTo(-W / 2, 0); const eh = new THREE.Path(); eh.moveTo(-DW / 2, 0); eh.lineTo(-DW / 2, DH); eh.lineTo(DW / 2, DH); eh.lineTo(DW / 2, 0); eh.lineTo(-DW / 2, 0); es.holes.push(eh);
  const eg = new THREE.ExtrudeGeometry(es, { depth: 0.14, bevelEnabled: false }); eg.translate(0, 0, -0.07); { const uv = eg.attributes.uv, ps = eg.attributes.position; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i), ps.getY(i)); }
  mk(eg, wallHi, G, [0, 0, endZ]); mk(new THREE.BoxGeometry(W - 0.02, 1.0, 0.02), wallLo, G, [0, 0.5, endZ + 0.08]);
  const frameM = std({ map: tex(planks('#5a3720'), 1, 1), roughness: 0.65 });
  box(G, DW + 0.2, 0.1, 0.22, frameM, 0, DH + 0.05, endZ, 0.01); for (const s of [-1, 1]) box(G, 0.1, DH, 0.22, frameM, s * (DW / 2 + 0.05), DH / 2, endZ, 0.01);
  const hang = new THREE.Group(); hang.position.set(0, DH, endZ + 0.12); hang.name = 'hangSlot'; G.add(hang);   // titik gantung: menghadap +z (membelakangi kamera dari lorong = model Pak Amba menghadap -z)
  // daun pintu kamar, engsel kiri, setengah terbuka (jadi foreground)
  const hinge = new THREE.Group(); hinge.position.set(-DW / 2, 0, endZ + 0.08); G.add(hinge);
  const leaf = mk(rbox(DW - 0.02, DH - 0.02, 0.05, 0.01), std({ map: tex(planks('#7a4a2a'), 1, 1), roughness: 0.6 }), hinge, [DW / 2, DH / 2, 0]); mk(new THREE.SphereGeometry(0.03, 10, 8), std({ color: '#d6a640', metalness: 0.9, roughness: 0.3 }), hinge, [DW - 0.1, 1.0, 0.04]);
  // kamar di balik pintu: gelap, jendela dengan cahaya dingin, tirai, bagian ranjang
  const bed = new THREE.Group(); bed.position.set(0, 0, -5.4); G.add(bed);
  mk(new THREE.BoxGeometry(3.4, 0.08, 3.4), floor, bed, [0, 0.04, 0]); mk(new THREE.BoxGeometry(3.4, H, 0.12), wallHi, bed, [0, H / 2, -1.7]); for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.12, H, 3.4), wallHi, bed, [s * 1.7, H / 2, 0]);
  box(bed, 1.6, 0.4, 2.0, std({ color: '#6a5a4a', roughness: 0.8 }), 0.9, 0.3, -0.5, 0.03); box(bed, 1.5, 0.18, 1.9, std({ color: '#b9b3c4', roughness: 0.95 }), 0.9, 0.58, -0.5, 0.06);
  const winM = mk(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: '#cfe0ff' }), bed, [-1.62, 1.5, -0.4], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) box(bed, 0.04, 1.5, 0.5, std({ color: '#8a8fa8', roughness: 1 }), -1.6, 1.4, -0.4 + s * 0.7, 0.01);
  // lorong: rak sepatu, bangku, foto keluarga, jam dinding, lampu gantung dingin, pot, sandal
  box(G, 0.5, 0.5, 0.9, std({ map: tex(planks('#6b4a2f', true)), roughness: 0.7 }), -1.45, 0.25, 1.2, 0.01);
  for (let i = 0; i < 3; i++) { const sh = box(G, 0.12, 0.05, 0.28, std({ color: ['#1f1f1f', '#8a5a34', '#2a4a7a'][i], roughness: 0.6 }), -1.45, 0.52, 0.95 + i * 0.25, 0.01); sh.rotation.y = rr(-0.3, 0.3); }
  for (const [z, c] of [[-0.6, '#b8896a'], [0.2, '#a8b8a0'], [0.9, '#c9b090']]) { box(G, 0.03, 0.34, 0.26, std({ color: '#4a3220' }), -W / 2 + 0.1, 1.7, z, 0.005); box(G, 0.025, 0.28, 0.2, std({ color: c, roughness: 0.9 }), -W / 2 + 0.115, 1.7, z, 0.002); }
  const clk = cyl(G, 0.2, 0.2, 0.04, std({ color: '#efe9d8', roughness: 0.5 }), W / 2 - 0.1, 2.15, -1.6, 28); clk.rotation.z = Math.PI / 2; for (const [h, a] of [[0.13, 0.3], [0.09, 3.9]]) { const hd = box(G, 0.012, h, 0.01, std({ color: '#222' }), W / 2 - 0.125, 2.15 + Math.cos(a) * h / 2, -1.6 + Math.sin(a) * h / 2, 0.002); }
  cyl(G, 0.006, 0.006, 0.4, std({ color: '#222' }), 0, H - 0.2, 0.5, 6); const lamp = mk(new THREE.ConeGeometry(0.22, 0.2, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#e6eefc', emissive: '#9fb8e8', emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.6 }), G, [0, H - 0.5, 0.5]);
  // cahaya dingin dan redup: bola lampu kecil + cahaya jendela
  const L1 = new THREE.PointLight('#bcd0ff', 6, 8, 2); L1.position.set(0, H - 0.6, 0.5); G.add(L1);
  const L2 = new THREE.PointLight('#a8bce8', 3, 6, 2); L2.position.set(1.2, 1.7, -1.0); G.add(L2);
  return { group: G, hang, door: { leaf, hinge }, setDoor(u) { hinge.rotation.y = -1.45 * clamp01(u); }, ceiling: ceil,
    anchors: { entry: new THREE.Vector3(0, 0, z1 - 0.6), doorway: new THREE.Vector3(0, 0, endZ), hallLen: L, roomCentre: new THREE.Vector3(0, 0, -5.4) },
    lights: [L1, L2], setMood(k) { L1.intensity = 6 * k; L2.intensity = 3 * k; } };
}

// ---------------- WhatsApp (dark mode, semua teks putih) ----------------
export const WA_GROUP = { title: 'GajeLu Gang', members: ['Satria', 'Budi Tubles', 'Reyhan WhatsApp', 'Adit Kalkulus'] };
export const WA_MSGS = [   // t = awal ujaran di VO (detik), who: nama anggota; mine = pesan Satria (kanan)
  { who: 'Satria', text: 'Woi, pada kosong nggak? Ngebakso yuk!', t: 18.40, mine: true },
  { who: 'Reyhan WhatsApp', text: 'Gas!', t: 20.38 },
  { who: 'Budi Tubles', text: 'Di mana?', t: 21.48 },
  { who: 'Satria', text: 'Belum tahu, cari aja nanti.', t: 22.22, mine: true },
  { who: 'Adit Kalkulus', text: 'Lah, ngajak ngebakso tapi tempatnya belum tahu?', t: 24.52 },
  { who: 'Satria', text: 'Yang penting kumpul dulu.', t: 28.54, mine: true },
];
const AV = { 'Satria': '#e0a526', 'Budi Tubles': '#8a5a34', 'Reyhan WhatsApp': '#3a9a5a', 'Adit Kalkulus': '#4a7ac8' };
export function drawWhatsApp(g, W, H, t, o = {}) {
  const s = W / 1080, msgs = o.msgs || WA_MSGS, avatars = o.avatars || {}, title = o.title || WA_GROUP.title;
  g.save(); g.clearRect(0, 0, W, H); g.scale(s, s); const w = 1080, h = H / s;
  g.fillStyle = '#0b141a'; g.fillRect(0, 0, w, h);                                                       // latar chat gelap + doodle samar
  g.globalAlpha = 0.06; g.strokeStyle = '#8fb2c0'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = (i * 197) % w, y = (i * 331) % h; g.beginPath(); g.arc(x, y, 18 + (i % 4) * 6, 0, 6.28); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#1f2c34'; g.fillRect(0, 0, w, 220);                                                       // header
  g.fillStyle = '#fff'; g.font = '500 30px Arial'; g.textAlign = 'left'; g.fillText('9:41', 60, 62); g.textAlign = 'right'; g.fillText('5G  ▮▮▮  87%', w - 50, 62);
  g.textAlign = 'left'; g.font = '600 56px Arial'; g.fillText('‹', 40, 160);
  g.fillStyle = '#2f9a6a'; g.beginPath(); g.arc(160, 148, 46, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.font = '700 38px Arial'; g.textAlign = 'center'; g.fillText('GG', 160, 162);
  g.textAlign = 'left'; g.font = '600 44px Arial'; g.fillText(title, 230, 140); g.font = '400 27px Arial'; g.fillStyle = '#c9d4d9'; g.fillText(WA_GROUP.members.join(', '), 230, 182);
  // layout semua pesan, lalu scroll supaya pesan terbaru selalu di atas keyboard
  const FONT = '400 44px Arial', maxW = 620; g.font = FONT; const items = []; let y = 0;
  for (const m of msgs) { const words = m.text.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (g.measureText(tt).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map((l) => g.measureText(l).width), g.measureText(m.who).width * 0.8) + 70, bh = lines.length * 58 + (m.mine ? 56 : 104); items.push({ m, lines, bw, bh, y }); y += bh + 26; }
  const view = h - 220 - 190, appear = (m) => m.t - (o.lead ?? 0), vis = items.filter((it) => t >= appear(it.m)), last = vis[vis.length - 1];
  const bottom = (it) => it.y + it.bh; let off = 0; if (last) { const k = ss(0, 0.35, t - appear(last.m)); const prev = vis[vis.length - 2]; off = Math.max(0, bottom(prev || { y: 0, bh: 0 }) - view + 40) * (1 - k) + Math.max(0, bottom(last) - view + 40) * k; }
  g.save(); g.beginPath(); g.rect(0, 220, w, view + 190); g.clip();
  for (const it of vis) { const m = it.m, k = ss(0, 0.22, t - appear(m)), by = 250 + it.y - off + (1 - k) * 30, bx = m.mine ? w - 40 - it.bw : 40; if (by > h) continue;
    g.globalAlpha = k; if (!m.mine) { g.fillStyle = AV[m.who] || '#667'; g.beginPath(); g.arc(bx + 6, by + 30, 0, 0, 0); g.fill(); }
    g.fillStyle = m.mine ? '#005c4b' : '#202c33'; g.beginPath(); g.roundRect(bx, by, it.bw, it.bh, 28); g.fill();
    let ty = by + 56; if (!m.mine) { g.fillStyle = AV[m.who] ? '#7fe0b0' : '#fff'; g.font = '600 32px Arial'; g.textAlign = 'left'; g.fillStyle = ({ 'Budi Tubles': '#e6b07a', 'Reyhan WhatsApp': '#7fe0a0', 'Adit Kalkulus': '#8fb8ff' })[m.who] || '#fff'; g.fillText(m.who, bx + 34, ty); ty += 56; }
    g.fillStyle = '#fff'; g.font = FONT; g.textAlign = 'left'; for (const l of it.lines) { g.fillText(l, bx + 34, ty); ty += 58; }
    g.fillStyle = '#9fb3bb'; g.font = '400 24px Arial'; g.textAlign = 'right'; g.fillText('9:41' + (m.mine ? ' ✓✓' : ''), bx + it.bw - 22, by + it.bh - 14); g.globalAlpha = 1; }
  // typing indicator: pengirim berikutnya mengetik sebelum pesan muncul
  const nxt = items.find((it) => t < appear(it.m)), typeLead = o.typeLead ?? 0.7;
  if (nxt && t >= appear(nxt.m) - typeLead && !nxt.m.mine) { const by = 250 + (last ? last.y + last.bh + 26 : 0) - off, bx = 40, a = ss(0, 0.2, t - (appear(nxt.m) - typeLead));
    g.globalAlpha = a; g.fillStyle = '#202c33'; g.beginPath(); g.roundRect(bx, by, 190, 84, 42); g.fill(); g.fillStyle = '#9fb3bb'; for (let i = 0; i < 3; i++) { const bounce = Math.max(0, Math.sin(t * 9 - i * 0.9)); g.beginPath(); g.arc(bx + 56 + i * 40, by + 42 - bounce * 9, 10, 0, 6.28); g.fill(); } g.globalAlpha = 1; }
  g.restore();
  g.fillStyle = '#1f2c34'; g.fillRect(0, h - 190, w, 190); g.fillStyle = '#2a3942'; g.beginPath(); g.roundRect(40, h - 160, w - 200, 100, 50); g.fill(); g.fillStyle = '#8696a0'; g.font = '400 38px Arial'; g.textAlign = 'left'; g.fillText('Pesan', 100, h - 95);
  g.fillStyle = '#00a884'; g.beginPath(); g.arc(w - 80, h - 110, 52, 0, 6.28); g.fill();
  for (const tp of (o.taps || [])) { const u = (t - tp.t) / 0.5; if (u < 0 || u > 1) continue; g.globalAlpha = 0.5 * (1 - u); g.fillStyle = '#fff'; g.beginPath(); g.arc(tp.x, tp.y, 30 + u * 60, 0, 6.28); g.fill(); g.globalAlpha = 1; }     // sentuhan layar
  if (o.notif) { const n = o.notif, u = (t - n.t) / 3.2; if (u >= 0 && u <= 1) { const yy = -160 + 220 * Math.min(ss(0, 0.12, u), 1 - ss(0.85, 1, u)); g.fillStyle = '#2a3942'; g.beginPath(); g.roundRect(40, yy, w - 80, 150, 36); g.fill(); g.fillStyle = '#00a884'; g.beginPath(); g.arc(120, yy + 75, 40, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.font = '600 36px Arial'; g.textAlign = 'left'; g.fillText(n.title, 190, yy + 62); g.font = '400 32px Arial'; g.fillStyle = '#c9d4d9'; g.fillText(n.text, 190, yy + 108); } }
  g.restore();
}

// ---------------- insert alamat full-screen ----------------
export function drawAddressCard(g, W, H, t) {
  const s = W / 1080; g.save(); g.scale(s, s); const w = 1080, h = H / s;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2430'); gr.addColorStop(1, '#0d1118'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const a = ss(0, 0.5, t), b = ss(0.35, 0.85, t); g.textAlign = 'center'; g.fillStyle = '#fff';
  g.globalAlpha = a; g.font = '900 108px Oswald, Arial Black, sans-serif'; g.fillText('JL. GAJELU', w / 2, h / 2 - 150); g.font = '900 190px Oswald, Arial Black, sans-serif'; g.fillText('NOMOR 67', w / 2, h / 2 + 30);
  g.globalAlpha = b; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 300 * b, h / 2 + 90); g.lineTo(w / 2 + 300 * b, h / 2 + 90); g.stroke(); g.font = '800 96px Oswald, Arial Black, sans-serif'; g.fillText('RUMAH PAK AMBA', w / 2, h / 2 + 220); g.globalAlpha = 1; g.restore();
}
