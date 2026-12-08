// Interior sets for ep2 (Satria's house). Open-top dollhouse rooms at human scale, built in three.js with crisp canvas textures.
// Each set returns { group, anchors..., update(t) }. Rooms sit on the lawn west of the kampung (x = -50) so the real sun still lights them.
import * as THREE from 'three';
import { cv, tex, std, soft, plaster, terrazzo, planks, mk, rbox, R, rr } from './gjhouse.js';

const wallMat = (c) => std({ map: tex(plaster(c), 1 / 2.4, 1 / 2.4), roughness: 0.95, side: THREE.DoubleSide });
const box = (p, w, h, d, m, x, y, z, r = 0.015) => mk(rbox(w, h, d, r), m, p, [x, y, z]);
const cyl = (p, rt, rb, h, m, x, y, z, seg = 16) => mk(new THREE.CylinderGeometry(rt, rb, h, seg), m, p, [x, y, z]);
function slab(p, w, h, t, mat, x, y, z, ry = 0, holes = []) {           // wall slab centred at (x, y=bottom, z), thickness t, rotated about y, with optional rect holes [{x,y,w,h}]
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  for (const o of holes) { const hp = new THREE.Path(); hp.moveTo(o.x - o.w / 2, o.y); hp.lineTo(o.x - o.w / 2, o.y + o.h); hp.lineTo(o.x + o.w / 2, o.y + o.h); hp.lineTo(o.x + o.w / 2, o.y); hp.lineTo(o.x - o.w / 2, o.y); s.holes.push(hp); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2);
  const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getY(i)); const m = mk(g, mat, p, [x, y, z], [0, ry, 0]); return m; }
const floorMat = (kind) => kind === 'tile' ? std({ map: tex(cv(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = rr(-6, 6); g.fillStyle = `rgb(${226 + v},${232 + v},${232 + v})`; g.fillRect(x * s, y * s, s, s); g.fillStyle = 'rgba(70,90,100,.5)'; g.fillRect(x * s, y * s, s, 3); g.fillRect(x * s, y * s, 3, s); } soft(g, w, h, 12, 30, 90, 'rgba(120,130,130,A)', 0.1); }), 1 / 1.6, 1 / 1.6), roughness: 0.4 })
  : std({ map: tex(planks('#b07a46', false), 1 / 1.6, 1 / 1.6), roughness: 0.6 });
const room = (w, d, h, wallC, floor) => { const G = new THREE.Group(), wm = wallMat(wallC);
  mk(new THREE.BoxGeometry(w + 0.4, 0.2, d + 0.4), floorMat(floor), G, [0, -0.1, 0]);                         // floor slab
  return { G, wm, w, d, h }; };

// ---- aquarium (own room, next to the TV room): tank on a cabinet with gravel, rocks, plants, bubbles and the missing-fish silhouette ----
function makeAquarium(G, px, pz, TW = 1.5) {
  // ---- aquarium on a cabinet (back wall, x = -1.9) ----
  const aq = new THREE.Group(); aq.position.set(px, 0, pz); G.add(aq);
  box(aq, 1.7, 0.78, 0.6, std({ map: tex(planks('#8a5a34', true)), roughness: 0.7 }), 0, 0.39, 0); box(aq, 1.74, 0.04, 0.64, std({ color: '#4a3020' }), 0, 0.8, 0);
  const TH = 0.7, TD = 0.5, ty = 0.82;
  const water = new THREE.Mesh(new THREE.BoxGeometry(TW - 0.04, TH - 0.1, TD - 0.04), new THREE.MeshStandardMaterial({ color: '#7fd4e8', transparent: true, opacity: 0.38, roughness: 0.1, depthWrite: false })); water.position.set(0, ty + TH / 2 - 0.04, 0); aq.add(water);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, TD), new THREE.MeshStandardMaterial({ color: '#cfeefa', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.set(0, ty + TH / 2, 0); aq.add(glass);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(aq, 0.03, TH, 0.03, std({ color: '#222' }), x * TW / 2, ty + TH / 2, z * TD / 2); for (const sz of [-1, 1]) { box(aq, TW + 0.04, 0.03, 0.04, std({ color: '#222' }), 0, ty + TH, sz * TD / 2); box(aq, 0.04, 0.03, TD + 0.04, std({ color: '#222' }), sz * TW / 2, ty + TH, 0); }   // open top rim (no lid: the hand goes in from above)
  mk(new THREE.BoxGeometry(TW - 0.06, 0.05, TD - 0.06), std({ color: '#e8d8a8', roughness: 1 }), aq, [0, ty + 0.03, 0]);                         // gravel
  for (const [x, z, s, c] of [[-0.45, -0.05, 1.0, '#8a8a90'], [-0.25, 0.08, 0.7, '#a09aa0'], [0.35, -0.1, 1.3, '#767a82'], [0.55, 0.1, 0.8, '#908c94'], [0.05, -0.12, 0.6, '#a8a4a8']]) { const r = mk(new THREE.IcosahedronGeometry(0.1 * s, 0), std({ color: c, roughness: 0.9, flatShading: true }), aq, [x, ty + 0.08 + 0.05 * s, z]); r.scale.set(1.2, 0.8, 1); r.rotation.set(R(), R(), R()); }
  for (const [x, z, h] of [[-0.62, -0.12, 0.35], [-0.55, 0.0, 0.28], [0.62, -0.1, 0.4], [0.7, 0.05, 0.3], [0.1, -0.18, 0.25]]) for (let k = 0; k < 4; k++) { const l = mk(new THREE.ConeGeometry(0.035, h, 5), std({ color: ['#3f9a4a', '#58b358', '#2f7d3e'][k % 3], roughness: 0.8 }), aq, [x + (k - 1.5) * 0.03, ty + 0.05 + h / 2, z + (k % 2) * 0.02]); l.rotation.z = (k - 1.5) * 0.12; }
  mk(new THREE.BoxGeometry(TW, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: '#fff7d6' }), aq, [0, ty + TH - 0.02, -TD / 2 + 0.05]);   // light strip along the BACK edge
  const bubbles = []; for (let i = 0; i < 14; i++) { const b = mk(new THREE.SphereGeometry(0.014 + 0.01 * R(), 8, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.1 }), aq, [0, 0, 0]); b.castShadow = false; bubbles.push({ m: b, x: -0.1 + 0.2 * R(), z: -0.05 + 0.1 * R(), ph: R(), sp: 0.25 + 0.2 * R() }); }
  // the missing fish: flat black silhouette that blinks (visible only when `fishOn`)
  const fs = new THREE.Shape(); fs.moveTo(0.14, 0); fs.bezierCurveTo(0.1, 0.1, -0.06, 0.1, -0.12, 0.0); fs.lineTo(-0.2, 0.08); fs.lineTo(-0.2, -0.08); fs.lineTo(-0.12, 0.0); fs.bezierCurveTo(-0.06, -0.1, 0.1, -0.1, 0.14, 0);
  const fish = new THREE.Mesh(new THREE.ShapeGeometry(fs), new THREE.MeshBasicMaterial({ color: '#0a0a12', transparent: true, opacity: 0.9, depthWrite: false })); const fishColor = (c) => fish.material.color.set(c); fish.position.set(0.0, ty + 0.38, 0.0); fish.scale.setScalar(1.35); fish.visible = false; aq.add(fish);
  return { aq, fish, bubbles, ty, TH, TD };
}

// ---- shared warm details: pendant lamp, shelf with trinkets, snack jars, family photos, calendar ----
function addWarmExtras(G, W, D, H) {
  const wood = std({ map: tex(planks('#8a5a34', true)), roughness: 0.65 }), brass = std({ color: '#d6a640', roughness: 0.3, metalness: 0.8 });
  // pendant lamp (emissive shade, warm)
  cyl(G, 0.008, 0.008, 0.6, std({ color: '#222' }), 0, H - 0.3, 0.5); const sh = mk(new THREE.ConeGeometry(0.28, 0.24, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ff9f3a', emissiveIntensity: 1.3, side: THREE.DoubleSide, roughness: 0.6 }), G, [0, H - 0.72, 0.5]);
  mk(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff2c8' }), G, [0, H - 0.78, 0.5]);
  // wall shelf with books, trophy, plant, toples
  const sx = -D / 2 + 0.2; box(G, 1.4, 0.05, 0.28, wood, 2.6, 1.55, sx); box(G, 1.4, 0.05, 0.28, wood, 2.6, 1.95, sx);
  for (let i = 0; i < 7; i++) box(G, 0.05 + 0.02 * R(), 0.24 + 0.05 * R(), 0.2, std({ color: ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#16a085'][i], roughness: 0.8 }), 2.05 + i * 0.065, 1.7, sx);
  cyl(G, 0.07, 0.05, 0.14, brass, 2.95, 1.64, sx); mk(new THREE.SphereGeometry(0.07, 12, 8), brass, G, [2.95, 1.78, sx]);
  for (let k = 0; k < 2; k++) { cyl(G, 0.08, 0.075, 0.2, new THREE.MeshStandardMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.55, roughness: 0.1 }), 2.2 + k * 0.28, 2.07, sx); cyl(G, 0.06, 0.06, 0.12, std({ color: ['#e9a23b', '#c0603a'][k], roughness: 0.9 }), 2.2 + k * 0.28, 2.03, sx); cyl(G, 0.085, 0.085, 0.03, std({ color: '#d33' }), 2.2 + k * 0.28, 2.19, sx); }
  // framed family photos + calendar
  for (const [x, y, c] of [[-0.9, 1.75, '#f2c9a0'], [-0.35, 1.8, '#a8d8c8'], [0.2, 1.72, '#f2e3a0']]) { box(G, 0.4, 0.3, 0.03, std({ color: '#6b4a2f' }), x, y, -D / 2 + 0.1); mk(new THREE.PlaneGeometry(0.33, 0.23), std({ color: c }), G, [x, y, -D / 2 + 0.118]); mk(new THREE.CircleGeometry(0.05, 12), std({ color: '#8a6a4a' }), G, [x - 0.06, y + 0.02, -D / 2 + 0.12]); mk(new THREE.CircleGeometry(0.045, 12), std({ color: '#b8896a' }), G, [x + 0.07, y - 0.01, -D / 2 + 0.12]); }
  mk(new THREE.PlaneGeometry(0.36, 0.5), std({ map: tex(cv(180, 250, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.fillText('NOVEMBER', w / 2, 48); g.fillStyle = '#333'; g.font = '16px sans-serif'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillText(String(r * 7 + c + 1), 14 + c * 24, 98 + r * 28); })) }), G, [-W / 2 + 0.1, 1.5, -1.2], [0, Math.PI / 2, 0]);
  // skirting boards
  box(G, W, 0.1, 0.03, std({ color: '#fff4e0' }), 0, 0.05, -D / 2 + 0.09); box(G, 0.03, 0.1, D, std({ color: '#fff4e0' }), W / 2 - 0.09, 0.05, 0); box(G, 0.03, 0.1, D, std({ color: '#fff4e0' }), -W / 2 + 0.09, 0.05, 0);
}
function makeFan(G, x, z) {
  const f = new THREE.Group(); f.position.set(x, 0, z); G.add(f); const steelM = std({ color: '#d9dde0', roughness: 0.3, metalness: 0.6 }), blue = std({ color: '#3f78d6', roughness: 0.5 });
  cyl(f, 0.22, 0.24, 0.05, blue, 0, 0.03, 0); cyl(f, 0.025, 0.03, 1.0, steelM, 0, 0.55, 0);
  const head = new THREE.Group(); head.position.set(0, 1.08, 0); f.add(head); cyl(head, 0.07, 0.07, 0.16, blue, 0, 0, -0.06).rotation.x = Math.PI / 2;
  const cage = mk(new THREE.TorusGeometry(0.22, 0.008, 6, 28), steelM, head, [0, 0, 0.1]); for (let k = 0; k < 8; k++) { const r = mk(new THREE.BoxGeometry(0.004, 0.44, 0.004), steelM, head, [0, 0, 0.1]); r.rotation.z = k * Math.PI / 8; }
  const blades = new THREE.Group(); blades.position.set(0, 0, 0.06); head.add(blades); for (let k = 0; k < 3; k++) { const b = mk(new THREE.PlaneGeometry(0.1, 0.2), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.4 }), blades, [0, 0.1, 0]); b.rotation.z = 0; b.position.set(0, 0, 0); b.geometry.translate(0, 0.1, 0); b.rotation.z = k * 2.094; }
  return { update(t) { head.rotation.y = 0.55 * Math.sin(t * 0.6); blades.rotation.z = -t * 14; } };
}
function makeClock(G, x, y, z) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ map: T })); m.position.set(x, y, z); G.add(m); mk(new THREE.TorusGeometry(0.2, 0.02, 8, 32), std({ color: '#5a3a22' }), G, [x, y, z]);
  return { update(t) { g.clearRect(0, 0, 256, 256); g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#333'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(128 + Math.sin(a) * 104 - 3, 128 - Math.cos(a) * 104 - 3, 6, 6); }
    const hand = (a, l, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); }; hand(0.9, 60, 8, '#222'); hand(2.6, 90, 5, '#222'); hand(t * 6.283 / 1.0 % 6.283, 100, 2, '#c0392b'); T.needsUpdate = true; } };
}

// ----------------------------------------------------------------------------------------------------------------- LIVING ROOM
export function buildLiving() {
  const { G, wm } = room(7, 5, 2.9, '#f7d9a6', 'wood'), W = 7, D = 5, H = 2.9; G.name = 'living';
  slab(G, W, H, 0.16, wm, 0, 0, -D / 2);                                                                     // back wall
  slab(G, D, H, 0.16, wm, W / 2, 0, 0, -Math.PI / 2, [{ x: 0.2, y: 0.9, w: 1.5, h: 1.2 }, { x: 1.7, y: 0, w: 0.95, h: 2.1 }]);   // right wall: window + the FRONT DOOR (z = +1.7)
  const fdFrame = std({ color: '#6b3d22' }); box(G, 0.16, 2.18, 0.12, fdFrame, W / 2, 1.09, 1.7 - 0.53); box(G, 0.16, 2.18, 0.12, fdFrame, W / 2, 1.09, 1.7 + 0.53); box(G, 0.16, 0.1, 1.2, fdFrame, W / 2, 2.14, 1.7);
  const fdHinge = new THREE.Group(); fdHinge.position.set(W / 2 - 0.02, 0, 1.7 + 0.47); fdHinge.rotation.y = Math.PI / 2; G.add(fdHinge); const fdLeaf = new THREE.Group(); fdHinge.add(fdLeaf);
  box(fdLeaf, 0.94, 2.06, 0.06, std({ map: tex(planks('#8a4e2a', true)), roughness: 0.55 }), 0.47, 1.03, 0);
  for (const sd of [1, -1]) { mk(new THREE.SphereGeometry(0.035, 10, 8), std({ color: '#d6a640', roughness: 0.3, metalness: 0.8 }), fdLeaf, [0.82, 1.0, sd * 0.06]); for (const [py, ph] of [[0.55, 0.7], [1.45, 0.75]]) box(fdLeaf, 0.7, ph, 0.012, std({ color: '#6b3d22' }), 0.47, py, sd * 0.034, 0.004); }
  const outLight = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })); outLight.position.set(W / 2 + 0.25, 1.05, 1.7); outLight.rotation.y = -Math.PI / 2; G.add(outLight);   // warm daylight seen through the open door
  const door = { x: -0.8, w: 0.95, h: 2.1 };                                                                  // along the left wall, z = +0.8 .. measured on the slab's x axis (rotated +90deg => slab x = -z)
  slab(G, D, H, 0.16, wm, -W / 2, 0, 0, Math.PI / 2, [{ x: -0.8, y: 0, w: 0.95, h: 2.1 }]);                    // left wall with doorway at z = +0.8
  box(G, 0.12, 2.18, 0.12, std({ color: '#6b3d22' }), -W / 2, 1.09, 0.8 - 0.53); box(G, 0.12, 2.18, 0.12, std({ color: '#6b3d22' }), -W / 2, 1.09, 0.8 + 0.53); box(G, 0.12, 0.1, 1.2, std({ color: '#6b3d22' }), -W / 2, 2.14, 0.8);
  box(G, W, 0.9, 0.04, std({ color: '#2f9aa0', roughness: 0.7 }), 0, 0.45, -D / 2 + 0.1);                                            // wainscot band
  // window with curtains + sky glow
  mk(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshBasicMaterial({ color: '#cfe6ff' }), G, [W / 2 - 0.02, 1.5, 0.2], [0, -Math.PI / 2, 0]);
  for (const s of [-1, 1]) box(G, 0.06, 1.4, 0.5, std({ color: '#d85c4a', roughness: 0.9 }), W / 2 - 0.12, 1.5, 0.2 + s * 0.85);
  box(G, 0.04, 0.06, 1.7, std({ color: '#4a3020' }), W / 2 - 0.12, 2.18, 0.2);
  // rug
  mk(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 40), std({ color: '#b0463c', roughness: 1 }), G, [0.4, 0.012, 0.5]); mk(new THREE.CylinderGeometry(1.15, 1.15, 0.024, 40), std({ color: '#e9c46a', roughness: 1 }), G, [0.4, 0.014, 0.5]);
  // TV on a stand (back wall, x = 1.4): animated screen
  const tvC = document.createElement('canvas'); tvC.width = 256; tvC.height = 150; const tvx = tvC.getContext('2d'), tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace;
  box(G, 1.5, 0.5, 0.5, std({ map: tex(planks('#6b4a2f', true)), roughness: 0.7 }), 1.4, 0.25, -D / 2 + 0.35);
  box(G, 1.3, 0.78, 0.09, std({ color: '#15171c', roughness: 0.4 }), 1.4, 0.5 + 0.5, -D / 2 + 0.36); box(G, 0.25, 0.1, 0.2, std({ color: '#15171c' }), 1.4, 0.55, -D / 2 + 0.36);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.68), new THREE.MeshBasicMaterial({ map: tvT, toneMapped: false })); tv.position.set(1.4, 1.0, -D / 2 + 0.41); G.add(tv);
  const tvLight = new THREE.PointLight('#ffd9ae', 1.4, 6, 1.6); tvLight.position.set(1.4, 1.1, -D / 2 + 1.0); G.add(tvLight);
  // armchair (bapak), facing the TV (-z)
  const cm = std({ color: '#2f8f96', roughness: 0.85 }), ch = new THREE.Group(); ch.position.set(1.4, 0, 0.5); G.add(ch);
  box(ch, 1.0, 0.28, 0.9, cm, 0, 0.3, 0, 0.06); box(ch, 1.0, 0.55, 0.22, cm, 0, 0.62, 0.38, 0.06); for (const s of [-1, 1]) box(ch, 0.18, 0.4, 0.9, cm, s * 0.5, 0.48, 0, 0.06); for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) cyl(ch, 0.04, 0.03, 0.16, std({ color: '#4a3020' }), s * 0.42, 0.08, z);
  box(ch, 0.7, 0.1, 0.55, std({ color: '#e9c46a', roughness: 0.9 }), 0, 0.5, -0.02, 0.05);
  // side table + cup + sofa end
  const tbl = new THREE.Group(); tbl.position.set(2.5, 0, 0.5); G.add(tbl); cyl(tbl, 0.28, 0.28, 0.04, std({ color: '#7a4a2a' }), 0, 0.55, 0); cyl(tbl, 0.03, 0.04, 0.55, std({ color: '#5a3a22' }), 0, 0.28, 0);
  cyl(tbl, 0.05, 0.04, 0.09, std({ color: '#f4efe6', roughness: 0.3 }), 0.05, 0.62, 0.04);
  // pictures + plant
  for (const [x, y] of [[-0.4, 1.7], [0.45, 1.75]]) { box(G, 0.55, 0.42, 0.04, std({ color: '#6b4a2f' }), x, y, -D / 2 + 0.1); mk(new THREE.PlaneGeometry(0.46, 0.33), std({ color: ['#9ecfd8', '#f2c9a0'][x > 0 ? 1 : 0] }), G, [x, y, -D / 2 + 0.125]); }
  const pot = new THREE.Group(); pot.position.set(-3.0, 0, 1.6); G.add(pot); cyl(pot, 0.2, 0.15, 0.32, std({ color: '#b5523a' }), 0, 0.16, 0); for (let k = 0; k < 7; k++) { const l = mk(new THREE.ConeGeometry(0.07, 0.6, 5), std({ color: '#3f9a4a' }), pot, [0, 0.62, 0]); l.rotation.set(0.5 * Math.cos(k), k, 0.5 * Math.sin(k)); l.position.set(0.12 * Math.cos(k * 0.9), 0.55, 0.12 * Math.sin(k * 0.9)); }
  const lamp = new THREE.PointLight('#ffb866', 3.2, 10, 1.4); lamp.position.set(0, 2.45, 0.5); G.add(lamp);
  const lamp2 = new THREE.PointLight('#ffc98a', 1.6, 6, 1.5); lamp2.position.set(-2.4, 1.6, -1.2); G.add(lamp2);
  addWarmExtras(G, W, D, H);
  const fan = makeFan(G, -2.5, 1.5), clock = makeClock(G, 0.0, 2.15, -D / 2 + 0.11);
  const A = { door: new THREE.Vector3(-W / 2, 0, 0.8), chair: new THREE.Vector3(1.4, 0, 0.5), tv: new THREE.Vector3(1.4, 1.0, -D / 2 + 0.41), W, D };
  const jingle = [['#ff5252', '#ffd23f'], ['#3f6fff', '#ff5ac8'], ['#2fd08a', '#ffffff']];
  function update(t) {
    tvx.fillStyle = '#10131c'; tvx.fillRect(0, 0, 256, 150); const k = Math.floor(t * 2.5) % 3, [c1, c2] = jingle[k], ph = (t * 40) % 256;
    const gr = tvx.createLinearGradient(0, 0, 256, 150); gr.addColorStop(0, c1); gr.addColorStop(1, c2); tvx.fillStyle = gr; tvx.globalAlpha = 0.85; tvx.fillRect(10, 10, 236, 100); tvx.globalAlpha = 1;
    tvx.fillStyle = '#fff'; tvx.font = '900 28px sans-serif'; tvx.textAlign = 'center'; tvx.fillText('SINETRON KAMPUNG', 128, 138); tvx.fillStyle = 'rgba(255,255,255,.8)'; tvx.beginPath(); tvx.arc(60 + ph * 0.5, 60 + 18 * Math.sin(t * 3), 22, 0, 7); tvx.fill();
    tvx.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < 150; y += 4) tvx.fillRect(0, y, 256, 1); tvT.needsUpdate = true;
    tvLight.intensity = 1.2 + 0.7 * Math.abs(Math.sin(t * 5.3)) + 0.4 * Math.sin(t * 13);
    fan.update(t); clock.update(t);
  }
  A.frontDoor = new THREE.Vector3(W / 2 - 0.55, 0, 1.7); A.frontKnob = () => { fdLeaf.updateMatrixWorld(true); return new THREE.Vector3(0.82, 1.0, -0.06).applyMatrix4(fdLeaf.matrixWorld); };
  return { group: G, anchors: A, update, size: { W, D, H }, tvLight, chair: ch, tv: { ctx: tvx, tex: tvT }, setFrontDoor(u) { fdHinge.rotation.y = Math.PI / 2 + 1.5 * Math.min(1, Math.max(0, u)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, u))); } };
}

// ----------------------------------------------------------------------------------------------------------------- AQUARIUM ROOM (next to the TV room)
export function buildAquariumRoom() {
  const { G, wm } = room(4.6, 4.4, 2.9, '#f9dcae', 'wood'), W = 4.6, D = 4.4, H = 2.9; G.name = 'aquariumRoom';
  slab(G, W, H, 0.16, wm, 0, 0, -D / 2); slab(G, D, H, 0.16, wm, -W / 2, 0, 0, Math.PI / 2, [{ x: 0.2, y: 0.9, w: 1.3, h: 1.2 }]);
  slab(G, D, H, 0.16, wm, W / 2, 0, 0, -Math.PI / 2, [{ x: -0.8, y: 0, w: 0.95, h: 2.1 }]);                                       // doorway to the TV room at z = +0.8
  const frame = std({ color: '#6b3d22' }); box(G, 0.12, 2.18, 0.12, frame, W / 2, 1.09, 0.8 - 0.53); box(G, 0.12, 2.18, 0.12, frame, W / 2, 1.09, 0.8 + 0.53); box(G, 0.12, 0.1, 1.2, frame, W / 2, 2.14, 0.8);
  box(G, W, 0.9, 0.04, std({ color: '#2f9aa0', roughness: 0.7 }), 0, 0.45, -D / 2 + 0.1);
  mk(new THREE.PlaneGeometry(1.3, 1.2), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), G, [-W / 2 + 0.02, 1.5, -0.2 + 0.4 - 0.4], [0, Math.PI / 2, 0]); for (const s of [-1, 1]) box(G, 0.06, 1.4, 0.45, std({ color: '#e08a4a', roughness: 0.9 }), -W / 2 + 0.12, 1.5, -0.2 + s * 0.8);
  mk(new THREE.CylinderGeometry(1.2, 1.2, 0.02, 40), std({ color: '#3a8f96', roughness: 1 }), G, [0, 0.012, 0.6]);
  const A0 = makeAquarium(G, 0, -D / 2 + 0.5, 1.5);
  const stool = new THREE.Group(); stool.position.set(0.0, 0, 0.35); G.add(stool); cyl(stool, 0.22, 0.2, 0.05, std({ color: '#c0392b' }), 0, 0.46, 0); for (const a of [0, 2.1, 4.2]) cyl(stool, 0.025, 0.02, 0.46, std({ color: '#5a3a22' }), Math.sin(a) * 0.13, 0.23, Math.cos(a) * 0.13);
  const sh = new THREE.Group(); G.add(sh); box(G, 1.0, 0.04, 0.24, std({ map: tex(planks('#8a5a34', true)) }), -1.3, 1.5, -D / 2 + 0.2); cyl(G, 0.07, 0.06, 0.12, std({ color: '#e0453a' }), -1.55, 1.58, -D / 2 + 0.2); box(G, 0.14, 0.14, 0.1, std({ color: '#f2c14e' }), -1.25, 1.59, -D / 2 + 0.2);
  addFishPoster(G, 1.3, 1.7, -D / 2 + 0.1);
  const lamp = new THREE.PointLight('#ffb866', 3.0, 9, 1.4); lamp.position.set(0, 2.45, 0.5); G.add(lamp);
  const tank = new THREE.PointLight('#ffe6b0', 1.2, 3.5, 1.6); tank.position.set(0, 1.5, -D / 2 + 1.0); G.add(tank);
  cyl(G, 0.008, 0.008, 0.6, std({ color: '#222' }), 0.9, H - 0.3, 0.7); mk(new THREE.ConeGeometry(0.26, 0.22, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ff9f3a', emissiveIntensity: 1.3, side: THREE.DoubleSide }), G, [0.9, H - 0.7, 0.7]);
  const A = { door: new THREE.Vector3(W / 2, 0, 0.8), tank: new THREE.Vector3(0, 0.82, -D / 2 + 0.5), tankFront: new THREE.Vector3(0, 0, -D / 2 + 1.7), W, D };
  const clock = makeClock(G, 1.6, 2.1, -D / 2 + 0.11);
  function update(t) { for (const b of A0.bubbles) { const u = ((t * b.sp + b.ph) % 1); b.m.position.set(b.x + 0.02 * Math.sin(t * 5 + b.ph * 9), A0.ty + 0.1 + u * (A0.TH - 0.2), b.z); b.m.visible = u > 0.02; } clock.update(t); tank.intensity = 1.1 + 0.15 * Math.sin(t * 3.1); }
  return { group: G, anchors: A, fish: A0.fish, update, size: { W, D, H }, aq: A0.aq };
}
function addFishPoster(G, x, y, z) { mk(new THREE.PlaneGeometry(0.5, 0.7), std({ map: tex(cv(200, 280, (g, w, h) => { g.fillStyle = '#e8f6fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f9aa0'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText('IKAN', w / 2, 44); g.fillText('HIAS', w / 2, 80); g.fillStyle = '#f07a2a'; g.beginPath(); g.ellipse(w / 2, 170, 52, 34, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 + 48, 170); g.lineTo(w / 2 + 86, 142); g.lineTo(w / 2 + 86, 198); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(w / 2 - 26, 160, 6, 0, 7); g.fill(); })) }), G, [x, y, z + 0.01]); box(G, 0.54, 0.74, 0.03, std({ color: '#6b4a2f' }), x, y, z - 0.005); }

// ----------------------------------------------------------------------------------------------------------------- BATHROOM | KITCHEN | FRIDGE (cross-section)
export function buildKitchen() {
  const W = 8, D = 3.2, H = 2.8, G = new THREE.Group(); G.name = 'kitchen';
  mk(new THREE.BoxGeometry(W + 0.4, 0.2, D + 0.4), floorMat('tile'), G, [0, -0.1, 0]);
  const tile = std({ map: tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#fbf3e3'; g.fillRect(0, 0, w, h); const n = 8, s = w / n; for (let i = 0; i <= n; i++) { g.fillStyle = 'rgba(80,110,120,.35)'; g.fillRect(i * s, 0, 3, h); g.fillRect(0, i * s, w, 3); } soft(g, w, h, 10, 30, 90, 'rgba(120,150,150,A)', 0.1); }), 1 / 1.2, 1 / 1.2), roughness: 0.35, side: THREE.DoubleSide });
  const wallC = wallMat('#f6ecd2'); slab(G, W, H, 0.16, wallC, 0, 0, -D / 2); box(G, W, 1.5, 0.05, tile, 0, 0.9, -D / 2 + 0.1, 0.005);
  slab(G, D, H, 0.16, wallC, -W / 2, 0, 0, Math.PI / 2); slab(G, D, H, 0.16, wallC, W / 2, 0, 0, -Math.PI / 2);
  const wood = std({ map: tex(planks('#9a6a3c', true)), roughness: 0.65 }), steel = std({ color: '#b9c0c6', roughness: 0.3, metalness: 0.7 }), blk = std({ color: '#1c1c20', roughness: 0.5 });
  // ---- bathroom (closed front, door) x in [-4, -1.5] ----
  const BX = -4, BW = 2.5; const bath = new THREE.Group(); G.add(bath);
  // front wall solid (teal plaster); the DOOR is on the side wall facing the kitchen (Irav, 30 Nov: "pintu kamar mandi pindah ke sebelah")
  const teal = std({ map: tex(plaster('#a8d4dc'), 1 / 2, 1 / 2), roughness: 0.9, side: THREE.DoubleSide });
  slab(bath, BW, H, 0.12, teal, BX + BW / 2, 0, D / 2 - 0.08);
  const DZ = 0.45; slab(bath, D, H, 0.14, teal, BX + BW, 0, 0, Math.PI / 2, [{ x: -DZ, y: 0, w: 0.95, h: 2.1 }]);      // rotated +90deg: slab x = -z, so the hole sits at z = +DZ
  box(bath, 0.16, 2.18, 0.12, wood, BX + BW, 1.09, DZ - 0.53); box(bath, 0.16, 2.18, 0.12, wood, BX + BW, 1.09, DZ + 0.53); box(bath, 0.16, 0.1, 1.2, wood, BX + BW, 2.14, DZ);
  const bHinge = new THREE.Group(); bHinge.position.set(BX + BW + 0.02, 0, DZ + 0.47); bHinge.rotation.y = Math.PI / 2; bath.add(bHinge); const bLeaf = new THREE.Group(); bHinge.add(bLeaf);
  box(bLeaf, 0.94, 2.06, 0.06, std({ map: tex(planks('#4aa3b5', true)), roughness: 0.55 }), 0.47, 1.03, 0); mk(new THREE.SphereGeometry(0.035, 10, 8), steel, bLeaf, [0.82, 1.0, 0.06]);
  mk(new THREE.PlaneGeometry(0.5, 0.2), std({ map: tex(cv(256, 100, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b6e86'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('WC', w / 2, 70); })) }), bLeaf, [0.47, 1.75, 0.034]);
  // a closed room for the inside shots: front wall with a window over the kitchen + ceiling (the cameras now stand IN the kitchen)
  slab(G, W - BW, H, 0.16, wallC, BX + BW + (W - BW) / 2, 0, D / 2, 0, [{ x: 0.6, y: 1.0, w: 1.3, h: 1.0 }]);
  mk(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ color: '#ffe2b0' }), G, [BX + BW + (W - BW) / 2 + 0.6, 1.5, D / 2 + 0.05], [0, Math.PI, 0]).castShadow = false;
  for (const dx of [-0.67, 0, 0.67]) box(G, 0.06, 1.06, 0.1, wood, BX + BW + (W - BW) / 2 + 0.6 + dx, 1.5, D / 2 - 0.03); for (const dy of [-0.52, 0.52]) box(G, 1.4, 0.06, 0.1, wood, BX + BW + (W - BW) / 2 + 0.6, 1.5 + dy, D / 2 - 0.03);
  { const c = mk(new THREE.PlaneGeometry(W + 0.4, D + 0.4), std({ color: '#f3e6cc', roughness: 1 }), G, [0, H, 0], [Math.PI / 2, 0, 0]); c.castShadow = false; }
  // bathroom interior: bak mandi, gayung, toilet
  box(bath, 1.1, 0.8, 0.8, std({ color: '#6fb6d6', roughness: 0.5 }), BX + 0.9, 0.4, -0.7); mk(new THREE.PlaneGeometry(0.95, 0.65), new THREE.MeshStandardMaterial({ color: '#8fd7ee', roughness: 0.1 }), bath, [BX + 0.9, 0.8, -0.7], [-Math.PI / 2, 0, 0]);
  cyl(bath, 0.1, 0.08, 0.1, std({ color: '#e0453a' }), BX + 1.0, 0.86, -0.7); box(bath, 0.4, 0.5, 0.45, std({ color: '#f4f4f0' }), BX + 2.0, 0.25, -0.5); cyl(bath, 0.2, 0.18, 0.35, std({ color: '#f4f4f0' }), BX + 2.0, 0.62, -0.7);
  const bl = new THREE.PointLight('#ffd49a', 1.8, 5, 1.6); bl.position.set(BX + 1.2, 2.2, 0); bath.add(bl);
  // ---- kitchen x in [-1.5, 2.2] ----
  const KX0 = -1.3, KW = 3.5;
  box(G, KW, 0.86, 0.62, wood, KX0 + KW / 2, 0.43, -D / 2 + 0.4); box(G, KW + 0.04, 0.05, 0.66, std({ color: '#d8d2c4', roughness: 0.4 }), KX0 + KW / 2, 0.885, -D / 2 + 0.4);
  const SX = KX0 + 1.1;   // stove x
  box(G, 0.8, 0.04, 0.55, steel, SX, 0.93, -D / 2 + 0.4); for (const dx of [-0.2, 0.2]) { cyl(G, 0.13, 0.13, 0.015, blk, SX + dx, 0.96, -D / 2 + 0.4); mk(new THREE.TorusGeometry(0.09, 0.008, 6, 18), steel, G, [SX + dx, 0.97, -D / 2 + 0.4], [-Math.PI / 2, 0, 0]); }
  cyl(G, 0.14, 0.14, 0.2, steel, SX - 0.2, 1.07, -D / 2 + 0.4); mk(new THREE.TorusGeometry(0.1, 0.014, 6, 14, Math.PI), steel, G, [SX - 0.2, 1.17, -D / 2 + 0.4]);
  box(G, 0.9, 0.35, 0.45, steel, SX, 2.0, -D / 2 + 0.3); box(G, 0.5, 0.5, 0.2, steel, SX, 2.4, -D / 2 + 0.25);
  box(G, 1.4, 0.7, 0.32, wood, KX0 + 2.7, 1.9, -D / 2 + 0.25); for (let i = 0; i < 4; i++) cyl(G, 0.07, 0.07, 0.18, std({ color: ['#e0453a', '#e9c46a', '#3f9a4a', '#4a7fd6'][i] }), KX0 + 2.2 + i * 0.28, 2.35, -D / 2 + 0.25);
  // cabinet doors under the stove: left one is hinged ("rak bawah kompor")
  const cabHinge = new THREE.Group(); cabHinge.position.set(SX - 0.4, 0.08, -D / 2 + 0.72); G.add(cabHinge); const cabLeaf = new THREE.Group(); cabHinge.add(cabLeaf);
  box(cabLeaf, 0.4, 0.7, 0.04, std({ map: tex(planks('#b27a42', true)), roughness: 0.6 }), 0.2, 0.35, 0); mk(new THREE.SphereGeometry(0.025, 8, 6), steel, cabLeaf, [0.34, 0.35, 0.04]);
  box(G, 0.4, 0.7, 0.04, std({ map: tex(planks('#b27a42', true)), roughness: 0.6 }), SX + 0.2, 0.43, -D / 2 + 0.72); box(G, 0.7, 0.6, 0.5, std({ color: '#3a3040', roughness: 0.9 }), SX - 0.2, 0.4, -D / 2 + 0.45);   // dark cavity behind the door
  for (let i = 0; i < 3; i++) cyl(G, 0.13, 0.12, 0.14, steel, SX - 0.2 + (i - 1) * 0.2, 0.18, -D / 2 + 0.45);                                                     // pots inside
  // ---- fridge x in [2.55, 3.75] ----
  const FX = 3.15, FW = 1.1, FH = 1.9, FD = 0.75; const fr = new THREE.Group(); fr.position.set(FX, 0, -D / 2 + FD / 2 + 0.1); G.add(fr);
  const fm = std({ color: '#d7e3ea', roughness: 0.3, metalness: 0.3 }), inside = std({ color: '#dfe6e8', roughness: 0.7, side: THREE.DoubleSide });
  box(fr, FW, FH, 0.06, inside, 0, FH / 2 + 0.05, -FD / 2 + 0.03); box(fr, 0.06, FH, FD, inside, -FW / 2 + 0.03, FH / 2 + 0.05, 0); box(fr, 0.06, FH, FD, inside, FW / 2 - 0.03, FH / 2 + 0.05, 0); box(fr, FW, 0.06, FD, inside, 0, FH + 0.05, 0); box(fr, FW, 0.06, FD, inside, 0, 0.08, 0);
  for (const y of [0.55, 1.0, 1.45]) box(fr, FW - 0.1, 0.02, FD - 0.1, std({ color: '#cfe8f0', transparent: true, opacity: 0.7 }), 0, y, 0);
  for (const [x, y, c] of [[-0.3, 0.7, '#e0453a'], [-0.1, 0.7, '#3f9a4a'], [0.2, 0.7, '#e9c46a'], [0.35, 1.15, '#4a7fd6'], [-0.3, 1.15, '#f4f4f0'], [0.0, 1.15, '#e0453a'], [-0.25, 1.6, '#ffd23f'], [0.25, 1.6, '#8a5a3a']]) { cyl(fr, 0.06, 0.06, 0.24, std({ color: c, roughness: 0.5 }), x, y + 0.13, 0.0); }
  box(fr, 0.5, 0.06, 0.3, std({ color: '#f2d9a0' }), -0.1, 0.12, 0.1); for (let i = 0; i < 5; i++) mk(new THREE.SphereGeometry(0.035, 8, 6), std({ color: '#fff4e0' }), fr, [-0.28 + i * 0.12, 0.17, 0.1]);
  { const veg = (geo, c, p, r = [0, 0, 0]) => mk(geo, std({ color: c, roughness: 0.6 }), fr, p, r);
    veg(new THREE.SphereGeometry(0.11, 12, 10), '#7cc35a', [0.3, 0.68, 0.02]); veg(new THREE.SphereGeometry(0.09, 12, 10), '#9bd46e', [0.12, 0.66, 0.12]);              // cabbage / lettuce
    for (let i = 0; i < 3; i++) veg(new THREE.ConeGeometry(0.025, 0.2, 8), '#f07a2a', [-0.15 + i * 0.06, 0.6, 0.18], [0, 0, Math.PI / 2]);                        // carrots
    for (let i = 0; i < 4; i++) veg(new THREE.SphereGeometry(0.04, 10, 8), '#e0453a', [-0.38 + (i % 2) * 0.09, 0.6, -0.1 + Math.floor(i / 2) * 0.09]);       // tomatoes
    mk(new THREE.BoxGeometry(0.1, 0.2, 0.1), std({ color: '#f4f4f0' }), fr, [0.32, 1.12, 0.15]); mk(new THREE.BoxGeometry(0.1, 0.04, 0.1), std({ color: '#3f6fd6' }), fr, [0.32, 1.24, 0.15]);   // milk carton
    mk(new THREE.BoxGeometry(0.24, 0.1, 0.18), std({ color: '#d8f0ff', transparent: true, opacity: 0.75, roughness: 0.2 }), fr, [-0.22, 1.08, 0.12]); mk(new THREE.BoxGeometry(0.2, 0.06, 0.14), std({ color: '#f2b84b' }), fr, [-0.22, 1.07, 0.12]);   // leftovers box
    mk(new THREE.CylinderGeometry(0.11, 0.08, 0.08, 16), std({ color: '#fff4e0' }), fr, [0.05, 1.52, 0.1]); mk(new THREE.SphereGeometry(0.08, 12, 8), std({ color: '#c0392b' }), fr, [0.05, 1.57, 0.1]);   // bowl of sambal
  }
  const fl = new THREE.PointLight('#e8f6ff', 0.8, 2.5, 1.6); fl.position.set(0, 1.3, 0.1); fr.add(fl); fl.visible = false;
  const fHinge = new THREE.Group(); fHinge.position.set(FW / 2, 0.05, FD / 2); fr.add(fHinge); const fLeaf = new THREE.Group(); fHinge.add(fLeaf);
  box(fLeaf, FW, FH, 0.08, fm, -FW / 2, FH / 2, 0.04, 0.02); box(fLeaf, 0.05, 0.5, 0.06, steel, -FW + 0.12, 1.3, 0.1);
  for (const y of [0.55, 1.15]) { box(fLeaf, FW - 0.2, 0.03, 0.1, std({ color: '#e8eef2' }), -FW / 2, y, -0.07); box(fLeaf, FW - 0.2, 0.08, 0.01, std({ color: '#cfe8f0', transparent: true, opacity: 0.8 }), -FW / 2, y + 0.05, -0.12);
    for (let i = 0; i < 4; i++) { const c = ['#2fa84f', '#e0453a', '#f2c14e', '#ffffff'][(i + (y > 1 ? 2 : 0)) % 4]; cyl(fLeaf, 0.035, 0.035, 0.2, std({ color: c, roughness: 0.3 }), -FW + 0.22 + i * 0.22, y + 0.12, -0.07); cyl(fLeaf, 0.018, 0.018, 0.04, std({ color: '#333' }), -FW + 0.22 + i * 0.22, y + 0.24, -0.07); } }   // door shelves with bottles
  const lamp = new THREE.PointLight('#ffbf78', 3.0, 11, 1.4); lamp.position.set(0, 2.5, 1.2); G.add(lamp);
  const A = { bathDoor: new THREE.Vector3(BX + BW + 0.45, 0, 0.45), bathIn: new THREE.Vector3(BX + BW - 0.7, 0, 0.35), stove: new THREE.Vector3(SX - 0.2, 0, -D / 2 + 1.35), cabinet: new THREE.Vector3(SX - 0.25, 0, -D / 2 + 1.2), fridge: new THREE.Vector3(FX, 0, -D / 2 + 1.55), D, W };
  const ease = (u) => u * u * (3 - 2 * u), c01 = (x) => Math.min(1, Math.max(0, x));
  return { group: G, anchors: A, setBathDoor(u) { bHinge.rotation.y = Math.PI / 2 + 1.6 * ease(c01(u)); }, setCabinet(u) { cabHinge.rotation.y = -1.7 * ease(c01(u)); }, setFridge(u) { fHinge.rotation.y = 1.9 * ease(c01(u)); fl.visible = u > 0.02; }, fridgeLight: fl, lamp, size: { W, D, H } };
}

// ----------------------------------------------------------------------------------------------------------------- BEDROOM
export function buildBedroom() {
  const { G, wm } = room(6.4, 4.6, 2.8, '#f4d6b0', 'wood'), W = 6.4, D = 4.6, H = 2.8; G.name = 'bedroom';
  slab(G, W, H, 0.16, wm, 0, 0, -D / 2, 0, [{ x: -1.4, y: 1.0, w: 1.3, h: 1.2 }]);                                    // back wall, window above the bed
  slab(G, D, H, 0.16, wm, -W / 2, 0, 0, Math.PI / 2);
  slab(G, D, H, 0.16, wm, W / 2, 0, 0, -Math.PI / 2, [{ x: -0.8, y: 0, w: 0.95, h: 2.1 }]);                          // doorway to the TV room (z = +0.8)
  const fr = std({ color: '#6b3d22' }); box(G, 0.12, 2.18, 0.12, fr, W / 2, 1.09, 0.8 - 0.53); box(G, 0.12, 2.18, 0.12, fr, W / 2, 1.09, 0.8 + 0.53); box(G, 0.12, 0.1, 1.2, fr, W / 2, 2.14, 0.8);
  mk(new THREE.PlaneGeometry(1.3, 1.2), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), G, [-1.4, 1.6, -D / 2 - 0.02]); for (const s of [-1, 1]) box(G, 0.4, 1.5, 0.05, std({ color: '#d9703a', roughness: 0.95 }), -1.4 + s * 0.8, 1.7, -D / 2 + 0.16);
  const wood = std({ map: tex(planks('#8a5a34', true)), roughness: 0.65 }), BXc = -1.3;
  const bed = new THREE.Group(); bed.position.set(BXc, 0, -D / 2 + 1.2); G.add(bed);
  box(bed, 1.8, 0.3, 2.2, wood, 0, 0.25, 0); box(bed, 1.9, 1.1, 0.1, wood, 0, 0.7, -1.1); box(bed, 1.9, 0.6, 0.1, wood, 0, 0.45, 1.1);
  for (const [x, z] of [[-0.85, -1.0], [0.85, -1.0], [-0.85, 1.0], [0.85, 1.0]]) box(bed, 0.12, 0.12, 0.12, std({ color: '#3a2414' }), x, 0.06, z);
  mk(new THREE.BoxGeometry(1.3, 0.04, 1.8), std({ color: '#2b1a10', roughness: 1 }), bed, [0, 0.12, 0]);
  mk(rbox(0.2, 0.09, 0.3, 0.03), std({ color: '#e07aa0' }), bed, [-0.3, 0.07, 0.3], [0, 0.6, 0]); mk(rbox(0.13, 0.06, 0.28, 0.02), std({ color: '#3f6fd6' }), bed, [0.5, 0.06, 0.1], [0, -0.3, 0]); mk(new THREE.SphereGeometry(0.09, 8, 6), std({ color: '#c9c3b8' }), bed, [0.1, 0.1, -0.4]);
  const mat = new THREE.Group(); mat.position.set(BXc, 0.4, -D / 2 + 1.2); G.add(mat);
  const stripe = std({ map: tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = x % 128 ? '#7fb2e5' : '#bcd8f2'; g.fillRect(x, 0, 64, h); } soft(g, w, h, 8, 30, 120, 'rgba(120,150,190,A)', 0.2); }), 1 / 1.8, 1 / 1.8), roughness: 0.95 });
  box(mat, 1.7, 0.24, 2.1, stripe, 0, 0.12, 0, 0.08); box(mat, 0.9, 0.12, 0.45, std({ color: '#fff', roughness: 0.95 }), 0, 0.3, -0.75, 0.05); box(mat, 1.72, 0.03, 0.9, std({ color: '#e9c46a', roughness: 0.95 }), 0, 0.15, 0.55);
  const bk = new THREE.Group(); bk.position.set(BXc + 1.5, 0, -0.55); G.add(bk);                                          // bucket right of the bed
  const bm = std({ color: '#2f78d6', roughness: 0.4, side: THREE.DoubleSide }); mk(new THREE.CylinderGeometry(0.3, 0.22, 0.46, 24, 1, true), bm, bk, [0, 0.23, 0]); mk(new THREE.CircleGeometry(0.22, 20), std({ color: '#1d5aa8', roughness: 0.6 }), bk, [0, 0.01, 0], [-Math.PI / 2, 0, 0]);
  mk(new THREE.TorusGeometry(0.3, 0.018, 8, 28), std({ color: '#c9d8ee', roughness: 0.4 }), bk, [0, 0.46, 0], [Math.PI / 2, 0, 0]); mk(new THREE.TorusGeometry(0.3, 0.012, 6, 14, Math.PI), std({ color: '#222' }), bk, [0, 0.46, 0]);
  const wd = new THREE.Group(); wd.position.set(-W / 2 + 0.4, 0, 0.9); G.add(wd); box(wd, 0.7, 2.1, 1.5, wood, 0, 1.05, 0); for (const z of [-0.37, 0.37]) { box(wd, 0.04, 1.9, 0.7, std({ map: tex(planks('#9c6a3c', true)) }), 0.34, 1.05, z); cyl(wd, 0.025, 0.025, 0.04, std({ color: '#d6a640' }), 0.37, 1.05, z * 0.7); }
  const ns = new THREE.Group(); ns.position.set(BXc - 1.35, 0, -D / 2 + 0.55); G.add(ns); box(ns, 0.5, 0.55, 0.45, wood, 0, 0.28, 0); cyl(ns, 0.1, 0.1, 0.03, std({ color: '#333' }), 0, 0.58, 0); cyl(ns, 0.02, 0.02, 0.3, std({ color: '#333' }), 0, 0.73, 0); mk(new THREE.ConeGeometry(0.16, 0.2, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffcf70', emissiveIntensity: 0.9, side: THREE.DoubleSide }), ns, [0, 0.95, 0]);
  mk(new THREE.CylinderGeometry(1.3, 1.3, 0.02, 40), std({ color: '#7a5cc4', roughness: 1 }), G, [-0.2, 0.012, 0.7]);
  const AQ = makeAquarium(G, 1.55, -D / 2 + 0.5, 1.5);                                                             // aquarium lives in the bedroom
  addFishPoster(G, 0.2, 1.8, -D / 2 + 0.1); addWarmExtrasBed(G, W, D, H);
  const clock = makeClock(G, 2.7, 2.1, -D / 2 + 0.11);
  const lamp = new THREE.PointLight('#ffb866', 3.2, 10, 1.4); lamp.position.set(0.2, 2.4, 0.6); G.add(lamp); const tank = new THREE.PointLight('#ffe6b0', 1.3, 3.5, 1.6); tank.position.set(1.55, 1.5, -D / 2 + 1.1); G.add(tank);
  const A = { door: new THREE.Vector3(W / 2, 0, 0.8), tank: new THREE.Vector3(1.55, 0.82, -D / 2 + 0.5), tankFront: new THREE.Vector3(1.55, 0, -D / 2 + 1.55), bedSide: new THREE.Vector3(BXc + 1.35, 0, -D / 2 + 1.2), bedCentre: new THREE.Vector3(BXc, 0, -D / 2 + 1.2), bucket: new THREE.Vector3(BXc + 1.5, 0.46, -0.55), W, D, H };
  function update(t) { for (const b of AQ.bubbles) { const u = ((t * b.sp + b.ph) % 1); b.m.position.set(b.x + 0.02 * Math.sin(t * 5 + b.ph * 9), AQ.ty + 0.1 + u * (AQ.TH - 0.2), b.z); b.m.visible = u > 0.02; } clock.update(t); tank.intensity = 1.2 + 0.15 * Math.sin(t * 3.1); }
  return { group: G, anchors: A, mattress: mat, bed, fish: AQ.fish, aq: AQ.aq, tankInfo: AQ, update, size: { W, D, H } };
}
function addWarmExtrasBed(G, W, D, H) { const wood = std({ map: tex(planks('#8a5a34', true)), roughness: 0.65 });
  cyl(G, 0.008, 0.008, 0.6, std({ color: '#222' }), 0, H - 0.3, 0.6); mk(new THREE.ConeGeometry(0.28, 0.24, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ff9f3a', emissiveIntensity: 1.3, side: THREE.DoubleSide }), G, [0, H - 0.72, 0.6]);
  box(G, 1.0, 0.04, 0.24, wood, -2.3, 1.6, -D / 2 + 0.2); cyl(G, 0.07, 0.06, 0.12, std({ color: '#e0453a' }), -2.5, 1.68, -D / 2 + 0.2);
  mk(new THREE.PlaneGeometry(0.8, 1.1), std({ map: tex(cv(200, 280, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff7a59'); gr.addColorStop(1, '#6b4fd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.fillText('GAJELU', w / 2, 60); g.beginPath(); g.arc(w / 2, 150, 46, 0, 7); g.fillStyle = '#ffd23f'; g.fill(); })) }), G, [-W / 2 + 0.1, 1.6, -0.9], [0, Math.PI / 2, 0]);
  box(G, 0.03, 0.1, D, std({ color: '#fff4e0' }), -W / 2 + 0.09, 0.05, 0); box(G, W, 0.1, 0.03, std({ color: '#fff4e0' }), 0, 0.05, -D / 2 + 0.09); }
