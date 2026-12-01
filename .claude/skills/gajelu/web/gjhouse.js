// Hero houses for Kampung GajeLu (Irav, 30 Nov): houses that a scene USES are built procedurally in three.js
// (crisp canvas textures + working door/gate + a real doorway and a lit interior); background houses stay Tripo models.
// Local frame: front faces +z, ground at y=0, same footprint as gajelu.js house(): body from z=-d/2-0.4 to d/2-0.4.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 11; export const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const rr = (a, b) => a + (b - a) * R();
export const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
export const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; };
export const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const hex2 = (hex, d) => { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v + d))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
export const soft = (g, w, h, n, r0, r1, col, a) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = rr(r0, r1), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };

// texture sets (1 texture tile = 1 m unless noted) -------------------------------------------------------------
export function plaster(base) {           // smooth warm plaster: big soft tone variation, faint trowel marks, a few hairline cracks
  return cv(1024, 1024, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    soft(g, w, h, 26, 80, 260, 'rgba(255,245,215,A)', 0.16); soft(g, w, h, 22, 60, 220, 'rgba(150,100,40,A)', 0.09);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${R() > 0.5 ? '255,250,230' : '120,80,30'},${rr(0.03, 0.07)})`; g.lineWidth = rr(6, 18); g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.quadraticCurveTo(x + rr(-60, 60), y + rr(-20, 20), x + rr(-120, 120), y + rr(-30, 30)); g.stroke(); }
    g.strokeStyle = 'rgba(90,60,30,.22)'; g.lineWidth = 1.3; for (let i = 0; i < 3; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rr(-18, 18); y += rr(4, 22); g.lineTo(x, y); } g.stroke(); } });
}
function clayTiles(base) {          // terracotta roof: 4 rows x 5 tiles per texture (= 1 m), curved highlight per tile, darker overlap shadow
  return cv(1024, 1024, (g, w, h) => { g.fillStyle = hex2(base, -40); g.fillRect(0, 0, w, h);
    const rows = 4, cols = 5, tw = w / cols, th = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols + 1; c++) { const x = c * tw - (r % 2) * tw / 2, y = r * th, v = rr(-14, 14);
      const gr = g.createLinearGradient(x, 0, x + tw, 0); gr.addColorStop(0, hex2(base, v - 26)); gr.addColorStop(0.45, hex2(base, v + 18)); gr.addColorStop(1, hex2(base, v - 30));
      g.fillStyle = gr; g.beginPath(); g.roundRect(x + 3, y + 2, tw - 6, th - 4, 10); g.fill();
      const sh = g.createLinearGradient(0, y + th * 0.72, 0, y + th); sh.addColorStop(0, 'rgba(40,10,0,0)'); sh.addColorStop(1, 'rgba(40,10,0,.45)'); g.fillStyle = sh; g.fillRect(x + 3, y + th * 0.72, tw - 6, th * 0.28); }
    soft(g, w, h, 14, 40, 160, 'rgba(60,60,40,A)', 0.18); soft(g, w, h, 8, 30, 100, 'rgba(255,200,150,A)', 0.12); });
}
export function terrazzo() {                // teras floor: 40 cm cream-terracotta tiles
  return cv(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = rr(-8, 8); g.fillStyle = (x + y) % 2 ? hex2('#e9d6b6', v) : hex2('#c9774e', v); g.fillRect(x * s, y * s, s, s); g.fillStyle = 'rgba(80,50,30,.35)'; g.fillRect(x * s, y * s, s, 3); g.fillRect(x * s, y * s, 3, s); }
    soft(g, w, h, 10, 30, 90, 'rgba(255,255,255,A)', 0.1); });
}
export function planks(base, vertical = true) {   // wood: planks with soft grain (1 m)
  return cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const n = 6, s = w / n;
    for (let i = 0; i < n; i++) { g.fillStyle = hex2(base, rr(-14, 10)); vertical ? g.fillRect(i * s, 0, s - 3, h) : g.fillRect(0, i * s, w, s - 3);
      for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(50,25,10,${rr(0.05, 0.16)})`; g.lineWidth = rr(1, 2.5); g.beginPath(); if (vertical) { const x = i * s + rr(4, s - 6); g.moveTo(x, 0); g.bezierCurveTo(x + rr(-6, 6), h * 0.3, x + rr(-6, 6), h * 0.7, x + rr(-4, 4), h); } else { const y = i * s + rr(4, s - 6); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rr(-6, 6), w * 0.7, y + rr(-6, 6), w, y + rr(-4, 4)); } g.stroke(); } } });
}
function glassTex() {
  return cv(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, '#9fc3dc'); gr.addColorStop(0.5, '#3c6a99'); gr.addColorStop(1, '#27466e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(w * 0.15, 0); g.lineTo(w * 0.35, 0); g.lineTo(w * 0.05, h); g.lineTo(-w * 0.15, h); g.fill(); });
}

// helpers ---------------------------------------------------------------------------------------------------------
export function mk(geo, mat, p, pos, rot) { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
export const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
// world-scaled UVs for a plane-like geometry lying in XY (u = x, v = y) so 1 texture tile = 1 m everywhere
function worldUV(geo, axis = 'z') { const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (axis === 'z') { uv[i * 2] = x; uv[i * 2 + 1] = y; } else if (axis === 'x') { uv[i * 2] = z; uv[i * 2 + 1] = y; } else { uv[i * 2] = x; uv[i * 2 + 1] = z; } }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; }
// a wall slab of width w, height h, thickness t with rectangular holes [{x, y, w, h}] (x = centre, y = bottom), in local XY, extruded toward -z
function wallWithHoles(w, h, t, holes, mat, parent, pos, rotY = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y); s.holes.push(p); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); geo.translate(0, 0, -t); worldUV(geo, 'z');
  const m = mk(geo, mat, parent, pos, [0, rotY, 0]); return m;
}

/**
 * buildHeroHouse({ w, d, h, wall, trim, roof, pillar }) -> { group, setDoor(u), setGate(u), door: {x, z}, gate: {x, z}, interiorLight }
 * u = 0 closed .. 1 open. Door swings inward (into the house), gate swings into the yard.
 */
export function buildHeroHouse(o = {}) {
  const w = o.w ?? 9.8, d = o.d ?? 8, h = o.h ?? 2.9, t = 0.18, z0 = -0.4, front = z0 + d / 2, back = z0 - d / 2;
  const G = new THREE.Group(); G.name = 'heroHouse';
  const M = {
    wall: std({ map: tex(plaster(o.wall || '#f2c766'), 1 / 2.2, 1 / 2.2), roughness: 0.92 }),
    wallIn: std({ map: tex(plaster('#efe2c4'), 1 / 2.2, 1 / 2.2), roughness: 0.95 }),
    trim: std({ color: o.trim || '#c8582a', roughness: 0.7 }),
    band: std({ color: '#f4ecd8', roughness: 0.8 }),
    roof: std({ map: tex(clayTiles(o.roof || '#b64a28'), 1, 1), roughness: 0.72 }),
    fascia: std({ map: tex(planks('#7a4a2a', false), 1, 1), roughness: 0.8 }),
    floor: std({ map: tex(terrazzo(), 1 / 1.6, 1 / 1.6), roughness: 0.55 }),
    floorIn: std({ map: tex(terrazzo(), 1 / 1.6, 1 / 1.6), color: '#d8cbb8', roughness: 0.6 }),
    door: std({ map: tex(planks('#8a5530'), 1, 1), roughness: 0.65 }),
    frame: std({ map: tex(planks('#6b3d22'), 1, 1), roughness: 0.7 }),
    glass: std({ map: tex(glassTex()), roughness: 0.15, metalness: 0.2, envMapIntensity: 1.2 }),
    pillar: std({ color: o.pillar || '#f0b93a', roughness: 0.8 }),
    plinth: std({ color: '#c8582a', roughness: 0.85 }),
    iron: std({ color: '#2f3b36', roughness: 0.45, metalness: 0.7 }),
    brass: std({ color: '#d6a640', roughness: 0.3, metalness: 0.9 }),
    dark: std({ color: '#3a2a20', roughness: 0.9 }),
  };
  // ---- openings on the front wall (local x, from the left as you face the house) ----
  const DOOR = { x: -w * 0.2, y: 0, w: 0.95, h: 2.08 }, WINS = [{ x: w * 0.12, y: 0.95, w: 1.15, h: 1.05 }, { x: w * 0.32, y: 0.95, w: 1.15, h: 1.05 }, { x: -w * 0.38, y: 0.95, w: 0.9, h: 1.05 }];
  // ---- body: 4 walls (front has real holes), inner skin, floor, ceiling ----
  wallWithHoles(w, h, t, [DOOR, ...WINS], M.wall, G, [0, 0, front]);
  wallWithHoles(w - 2 * t, h, 0.02, [DOOR, ...WINS], M.wallIn, G, [0, 0, front - t]).material = M.wallIn;
  mk(new THREE.BoxGeometry(w, h, t), M.wall, G, [0, h / 2, back + t / 2]);
  for (const s of [-1, 1]) mk(new THREE.BoxGeometry(t, h, d), M.wall, G, [s * (w / 2 - t / 2), h / 2, z0]);
  mk(new THREE.BoxGeometry(w - 0.1, 0.06, d - 0.1), M.floorIn, G, [0, 0.03, z0]);
  mk(new THREE.BoxGeometry(w, 0.08, d), M.wallIn, G, [0, h - 0.04, z0]);
  // plinth band + white belt + corner pilasters (Tripo look: orange-red base, white bands)
  mk(rbox(w + 0.06, 0.34, 0.08), M.plinth, G, [0, 0.17, front + 0.02]);
  for (const s of [-1, 1]) { mk(rbox(0.3, h + 0.05, 0.3, 0.03), M.wall, G, [s * (w / 2 - 0.1), h / 2, front - 0.05]); mk(rbox(0.34, 0.08, 0.34), M.band, G, [s * (w / 2 - 0.1), 1.25, front - 0.05]); mk(rbox(0.34, 0.34, 0.34), M.plinth, G, [s * (w / 2 - 0.1), 0.17, front - 0.05]); }
  mk(rbox(w + 0.1, 0.12, 0.12), M.band, G, [0, h - 0.06, front + 0.02]);
  // ---- door: frame + hinged leaf (pivot on the left jamb) ----
  const fr = 0.08;
  mk(rbox(DOOR.w + 2 * fr, fr, 0.24), M.frame, G, [DOOR.x, DOOR.h + fr / 2, front - 0.08]);
  for (const s of [-1, 1]) mk(rbox(fr, DOOR.h, 0.24), M.frame, G, [DOOR.x + s * (DOOR.w / 2 + fr / 2), DOOR.h / 2, front - 0.08]);
  const hinge = new THREE.Group(); hinge.position.set(DOOR.x - DOOR.w / 2, 0, front - 0.14); G.add(hinge);
  const leaf = new THREE.Group(); hinge.add(leaf);
  mk(rbox(DOOR.w - 0.02, DOOR.h - 0.02, 0.05, 0.012), M.door, leaf, [DOOR.w / 2, DOOR.h / 2, 0]);
  for (const [py, ph] of [[0.55, 0.7], [1.45, 0.75]]) for (const sd of [1, -1]) mk(rbox(DOOR.w - 0.26, ph, 0.012, 0.004), M.frame, leaf, [DOOR.w / 2, py, sd * 0.031]);   // raised panels both sides
  for (const sd of [1, -1]) { mk(new THREE.SphereGeometry(0.035, 12, 8), M.brass, leaf, [DOOR.w - 0.1, 1.02, sd * 0.06]); mk(rbox(0.04, 0.16, 0.02, 0.005), M.brass, leaf, [DOOR.w - 0.1, 1.0, sd * 0.03]); }
  mk(rbox(DOOR.w + 0.3, 0.06, 0.5), M.floor, G, [DOOR.x, 0.03, front + 0.2]);                                       // threshold step
  // ---- windows: frame, sill, 2x2 panes, top jalousie vent ----
  for (const W of WINS) {
    const cx = W.x, cy = W.y + W.h / 2;
    mk(rbox(W.w + 0.16, 0.08, 0.26), M.trim, G, [cx, W.y - 0.04, front + 0.02]);                                     // sill
    mk(rbox(W.w + 0.16, 0.08, 0.22), M.trim, G, [cx, W.y + W.h + 0.04, front - 0.02]);
    for (const s of [-1, 1]) mk(rbox(0.08, W.h, 0.22), M.trim, G, [cx + s * (W.w / 2 + 0.04), cy, front - 0.02]);
    mk(new THREE.BoxGeometry(W.w, W.h, 0.02), M.glass, G, [cx, cy, front - 0.1]);
    mk(rbox(0.05, W.h, 0.06), M.trim, G, [cx, cy, front - 0.08]); mk(rbox(W.w, 0.05, 0.06), M.trim, G, [cx, cy + W.h * 0.12, front - 0.08]);
    for (let k = 0; k < 4; k++) mk(rbox(W.w, 0.03, 0.08), M.trim, G, [cx, W.y + W.h + 0.16 + k * 0.07, front - 0.06], [-0.5, 0, 0]);   // jalousie slats
    mk(rbox(W.w + 0.16, 0.06, 0.2), M.trim, G, [cx, W.y + W.h + 0.46, front - 0.02]);
  }
  // ---- teras: tiled floor, two yellow pillars, sloped tile canopy ----
  const tz0 = front, tz1 = front + 1.45;
  mk(new THREE.BoxGeometry(w + 0.2, 0.16, tz1 - tz0), M.floor, G, [0, 0.08, (tz0 + tz1) / 2]).geometry = worldUV(new THREE.BoxGeometry(w + 0.2, 0.16, tz1 - tz0).translate(0, 0, 0), 'y');
  mk(rbox(w + 0.24, 0.08, 0.1), M.plinth, G, [0, 0.12, tz1 + 0.02]);
  for (const s of [-1, 1]) { const px = s * (w / 2 - 0.3); mk(rbox(0.28, 2.5, 0.28, 0.03), M.pillar, G, [px, 1.33, tz1 - 0.2]); mk(rbox(0.36, 0.2, 0.36, 0.02), M.plinth, G, [px, 0.26, tz1 - 0.2]); mk(rbox(0.36, 0.1, 0.36), M.band, G, [px, 2.53, tz1 - 0.2]); }
  { const cz = (tz0 + tz1) / 2 + 0.1, len = (tz1 - tz0) + 0.55, geo = worldUV(new THREE.BoxGeometry(w + 0.6, 0.06, len), 'y'); const m = mk(geo, M.roof, G, [0, 2.62, cz], [0.2, 0, 0]);
    mk(rbox(w + 0.6, 0.14, 0.06), M.fascia, G, [0, 2.55, tz1 + 0.32]); mk(rbox(w + 0.4, 0.1, len), M.wallIn, G, [0, 2.55, cz - 0.02], [0.2, 0, 0]); }
  // ---- main gable roof (ridge along x) + fascia + gable ends ----
  const rise = 1.35, half = d / 2 + 0.45, slope = Math.atan2(rise, half), sl = Math.hypot(rise, half) + 0.1;
  for (const s of [-1, 1]) { const geo = worldUV(new THREE.BoxGeometry(w + 0.7, 0.08, sl), 'y'); mk(geo, M.roof, G, [0, h + rise / 2 + 0.05, z0 + s * half / 2], [s * slope, 0, 0]);
    mk(rbox(w + 0.72, 0.16, 0.05), M.fascia, G, [0, h - 0.02, z0 + s * (half + 0.05)]); }
  mk(rbox(w + 0.8, 0.14, 0.22, 0.04), M.trim, G, [0, h + rise + 0.07, z0]);                                     // ridge cap
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rise); sh.lineTo(-d / 2, 0);
    const geo = worldUV(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }), 'z'); const m = mk(geo, M.wall, G, [s * (w / 2) - (s > 0 ? t : 0), h, z0], [0, Math.PI / 2, 0]); }
  // ---- interior (seen through the open door): back-wall calendar + photo, cabinet, chair, rug, warm lamp ----
  const room = new THREE.Group(); G.add(room);
  mk(rbox(1.4, 0.9, 0.45), M.frame, room, [DOOR.x - 0.6, 0.45, back + 0.5]); mk(rbox(0.5, 0.36, 0.05), std({ color: '#2a2f38', roughness: 0.4 }), room, [DOOR.x - 0.6, 1.13, back + 0.52]);   // cabinet + TV
  mk(new THREE.PlaneGeometry(0.42, 0.56), std({ map: tex(cv(128, 170, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#c0392b'; g.fillRect(0, 0, W, 40); g.fillStyle = '#333'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) g.fillRect(10 + c * 19, 55 + r * 22, 12, 10); })) }), room, [DOOR.x + 0.7, 1.55, back + t + 0.01]);
  mk(rbox(0.5, 0.38, 0.03), M.frame, room, [DOOR.x - 0.6, 1.9, back + t + 0.02]);
  mk(new THREE.CylinderGeometry(0.9, 0.9, 0.012, 24), std({ color: '#9b3b3b', roughness: 0.95 }), room, [DOOR.x, 0.066, z0 + 0.6]);
  { const ch = new THREE.Group(); ch.position.set(DOOR.x + 1.1, 0, z0 + 0.4); room.add(ch); const c = std({ color: '#c0392b', roughness: 0.5 }); mk(rbox(0.42, 0.04, 0.42), c, ch, [0, 0.44, 0]); mk(rbox(0.42, 0.4, 0.04), c, ch, [0, 0.66, -0.2]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(new THREE.CylinderGeometry(0.018, 0.022, 0.44, 8), c, ch, [a * 0.18, 0.22, b * 0.18]); }
  const lamp = new THREE.PointLight('#ffcf8a', 2.2, 7, 1.6); lamp.position.set(DOOR.x, h - 0.4, z0 + 0.3); G.add(lamp);
  mk(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff1cc' }), G, [DOOR.x, h - 0.32, z0 + 0.3]).castShadow = false;
  const _fenceN0 = G.children.length;       // everything added from here to the teras dressing = the front fence (wall, bars, pillars, gate); exposed as `fence` so an episode can hide it
  // ---- front fence: low plastered wall + iron bars, iron gate in line with the door ----
  const fz = front + 1.95, gateW = 1.05, GATE = { x: DOOR.x, w: gateW };
  const seg = (x0, x1) => { const len = x1 - x0, cx = (x0 + x1) / 2; if (len < 0.05) return; mk(rbox(len, 0.5, 0.18, 0.02), M.wall, G, [cx, 0.25, fz]); mk(rbox(len + 0.02, 0.06, 0.22), M.band, G, [cx, 0.53, fz]);
    for (let x = x0 + 0.08; x < x1 - 0.04; x += 0.12) mk(new THREE.BoxGeometry(0.02, 0.6, 0.02), M.iron, G, [x, 0.86, fz]); mk(new THREE.BoxGeometry(len, 0.03, 0.03), M.iron, G, [cx, 1.15, fz]); };
  seg(-w / 2, GATE.x - gateW / 2 - 0.12); seg(GATE.x + gateW / 2 + 0.12, w / 2);
  for (const s of [-1, 1]) { mk(rbox(0.24, 1.3, 0.24, 0.02), M.wall, G, [GATE.x + s * (gateW / 2 + 0.12), 0.65, fz]); mk(rbox(0.3, 0.08, 0.3), M.band, G, [GATE.x + s * (gateW / 2 + 0.12), 1.33, fz]); }
  for (const s of [-1, 1]) mk(rbox(0.24, 1.3, 0.24, 0.02), M.wall, G, [s * (w / 2 - 0.12), 0.65, fz]);
  mk(new THREE.BoxGeometry(gateW + 0.3, 0.04, 0.6), M.floor, G, [GATE.x, 0.02, fz]);                                     // gate sill
  const gHinge = new THREE.Group(); gHinge.position.set(GATE.x - gateW / 2, 0, fz); G.add(gHinge);
  { const gl = new THREE.Group(); gHinge.add(gl); for (const y of [0.1, 0.62, 1.12]) mk(new THREE.BoxGeometry(gateW, 0.035, 0.035), M.iron, gl, [gateW / 2, y, 0]);
    for (let x = 0.03; x <= gateW; x += 0.1) mk(new THREE.BoxGeometry(0.02, 1.05, 0.02), M.iron, gl, [x, 0.62, 0]); mk(new THREE.SphereGeometry(0.03, 8, 6), M.brass, gl, [gateW - 0.08, 0.7, 0.04]); }
  const fence = G.children.slice(_fenceN0);
  // ---- teras dressing: bench, flower pots, sandals, house number ----
  { const b = new THREE.Group(); b.position.set(w * 0.22, 0.16, front + 0.45); G.add(b); mk(rbox(1.4, 0.06, 0.38), M.door, b, [0, 0.42, 0]); for (const s of [-1, 1]) mk(rbox(0.06, 0.42, 0.34), M.frame, b, [s * 0.6, 0.21, 0]); }
  for (const [px, pz] of [[-w / 2 + 0.55, tz1 - 0.35], [w / 2 - 0.65, tz1 - 0.35], [DOOR.x + 0.95, front + 0.3]]) { mk(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 14), M.plinth, G, [px, 0.29, pz]); for (let k = 0; k < 6; k++) mk(new THREE.IcosahedronGeometry(0.12, 0), std({ color: ['#4c8a2e', '#66a33c', '#3a7326'][k % 3] }), G, [px + rr(-0.1, 0.1), 0.5 + rr(0, 0.18), pz + rr(-0.1, 0.1)]); }
  for (const s of [0, 1]) mk(rbox(0.11, 0.025, 0.26, 0.01), std({ color: s ? '#2c6bb5' : '#c0392b' }), G, [DOOR.x + 0.6 + s * 0.15, 0.175, front + 0.5], [0, 0.2 * (s ? 1 : -1), 0]);
  mk(new THREE.PlaneGeometry(0.34, 0.22), std({ map: tex(cv(256, 160, (g, W, H) => { g.fillStyle = '#1f4e8c'; g.beginPath(); g.roundRect(0, 0, W, H, 18); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${o.number ? 74 : 96}px M, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((o.number ? 'No.' + o.number : 'No.7'), W / 2, H / 2 + 4); })), roughness: 0.4 }), G, [DOOR.x + 0.82, 1.85, front + 0.012]);

  const ease = (u) => u * u * (3 - 2 * u);
  return {
    group: G, interiorLight: lamp, fence,
    door: { x: DOOR.x, z: front, knobLocal: new THREE.Vector3(DOOR.w - 0.1, 1.02, 0.06), leaf, hinge }, gate: { x: GATE.x, z: fz, hinge: gHinge, w: gateW },
    setDoor(u) { hinge.rotation.y = 1.75 * ease(Math.max(0, Math.min(1, u))); },        // + = swings into the house
    setGate(u) { gHinge.rotation.y = 1.5 * ease(Math.max(0, Math.min(1, u))); },        // swings into the yard
    // world position of the door knob (outside face) for hand IK
    knobWorld(target = new THREE.Vector3()) { leaf.updateMatrixWorld(true); return target.set(DOOR.w - 0.1, 1.02, 0.06).applyMatrix4(leaf.matrixWorld); },
    gateBarWorld(target = new THREE.Vector3()) { gHinge.updateMatrixWorld(true); return target.set(gateW - 0.1, 1.05, 0.05).applyMatrix4(gHinge.matrixWorld); },
  };
}

// =====================================================================================================================
// Rumah Budi (30 Nov): procedural replica of tripo_env/rumah_budi.glb, measured on ruled orthographic renders (glbview.html, model scaled to 4.2 m).
// Authored in the Tripo model frame (front facade faces +x); the returned group is turned so the front faces +z like every other house.
// =====================================================================================================================
function greenPlaster(base = '#8fb69a') {
  return cv(1024, 1024, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    soft(g, w, h, 30, 70, 240, 'rgba(230,240,215,A)', 0.14); soft(g, w, h, 24, 60, 200, 'rgba(70,95,70,A)', 0.12);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${R() > 0.5 ? '235,245,225' : '60,80,60'},${rr(0.03, 0.07)})`; g.lineWidth = rr(6, 16); g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.quadraticCurveTo(x + rr(-60, 60), y + rr(-20, 20), x + rr(-110, 110), y + rr(-26, 26)); g.stroke(); } });
}
function grimeBand() {                // pinkish-brown splash stains on the lower wall (Tripo look), transparent above
  return cv(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(180,120,100,0)'); gr.addColorStop(0.55, 'rgba(180,125,105,.35)'); gr.addColorStop(1, 'rgba(150,110,90,.75)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = R() * w, y = h * rr(0.3, 1), r = rr(20, 70), c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${R() > 0.5 ? '190,130,110' : '160,140,110'},.45)`); c.addColorStop(1, 'rgba(190,130,110,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
}
function zincTex() {
  return cv(512, 512, (g, w, h) => { g.fillStyle = '#c3c5d0'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(0.5, 'rgba(0,0,0,.10)'); gr.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
    soft(g, w, h, 14, 30, 120, 'rgba(120,90,70,A)', 0.18); soft(g, w, h, 10, 30, 90, 'rgba(255,255,255,A)', 0.1); });
}
function concreteTex(base = '#cbbfb0') { return cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); soft(g, w, h, 30, 30, 120, 'rgba(120,105,90,A)', 0.16); soft(g, w, h, 20, 30, 100, 'rgba(255,250,240,A)', 0.14); }); }

export function buildBudiHouse(o = {}) {
  const OUT = new THREE.Group(); OUT.name = 'heroBudi';
  const G = new THREE.Group(); G.rotation.y = -Math.PI / 2; OUT.add(G);           // model +x (front) -> local +z
  const M = {
    wall: std({ map: tex(greenPlaster(o.wall || '#8fb69a'), 1 / 2.4, 1 / 2.4), roughness: 0.92 }),
    grime: new THREE.MeshStandardMaterial({ map: tex(grimeBand()), transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }),
    inner: std({ color: '#e7e0cf', roughness: 0.95 }),
    tileA: std({ color: '#ffffff', roughness: 0.7 }),
    under: std({ color: '#8f2f15', roughness: 0.85 }),
    wood: std({ map: tex(planks('#9a5a2c', true), 1, 1), roughness: 0.7 }),
    woodH: std({ map: tex(planks('#8c5128', false), 1, 1), roughness: 0.72 }),
    door: std({ map: tex(planks('#8d5327', true), 1, 1), roughness: 0.65 }),
    glass: std({ color: '#323a58', roughness: 0.18, metalness: 0.3 }),
    zinc: std({ map: tex(zincTex(), 1, 1), color: '#ffffff', roughness: 0.55, metalness: 0.08, side: THREE.DoubleSide }),
    conc: std({ map: tex(concreteTex(), 1 / 1.5, 1 / 1.5), roughness: 0.95 }),
    concD: std({ map: tex(concreteTex('#a99f94'), 1 / 1.5, 1 / 1.5), roughness: 0.95 }),
    yard: std({ map: tex(concreteTex('#d6c7af'), 1 / 2, 1 / 2), roughness: 1 }),
    picket: std({ color: '#d9ccb4', roughness: 0.85 }),
    grass: std({ color: '#7fb04a', roughness: 0.9 }),
    water: std({ color: '#6f8a4e', roughness: 0.15, metalness: 0.1 }),
    fish: std({ color: '#f07a2a', roughness: 0.5 }),
    bamboo: std({ color: '#c99a4a', roughness: 0.6 }), node: std({ color: '#8e6a2e', roughness: 0.6 }),
    blue: std({ color: '#2f6fd0', roughness: 0.35, metalness: 0.3 }), black: std({ color: '#1d1d22', roughness: 0.6 }),
    paper: std({ color: '#f1e9d8', roughness: 0.9 }), red: std({ color: '#d13a3a', roughness: 0.5 }), gray: std({ color: '#8b8f96', roughness: 0.5, metalness: 0.3 }),
  };
  const add = (geo, mat, pos, rot, p = G) => mk(geo, mat, p, pos, rot);
  // ---------------- base slabs + yard ----------------
  const FL = 0.27;                                                                   // house floor level
  add(rbox(4.2, FL, 6.0, 0.02), M.concD, [-1.17, FL / 2, 0]);
  add(rbox(2.85, 0.1, 6.35, 0.02), M.yard, [2.02, 0.05, -0.27]);
  // grass tufts along the slab edges
  const tuft = (x, z, s = 1) => { for (let k = 0; k < 3; k++) add(rbox(0.09 * s, rr(0.07, 0.16) * s, 0.09 * s, 0.01), M.grass, [x + rr(-0.06, 0.06), 0.1 + 0.05 * s, z + rr(-0.06, 0.06)]); };
  for (let z = -2.8; z <= 2.8; z += 0.55) tuft(-3.2, z + rr(-0.1, 0.1)); for (let x = -3; x <= 0.5; x += 0.6) { tuft(x, 3.0); tuft(x, -3.0); } for (let z = -3.2; z < 2.6; z += 0.7) if (R() > 0.4) tuft(3.35, z);
  // ---------------- house body ----------------
  const X0 = -2.92, X1 = 0.6, Z0 = -2.72, Z1 = 2.72, WH = 2.33, t = 0.18, y0 = FL;       // walls y0 .. y0+WH (top at 2.6)
  const DOORW = { c: -0.93, w: 0.8, h: 2.08 }, WIN = [{ c: 1.04, w: 0.82 }, { c: 0.12, w: 0.82 }];  // along z (front facade), window sill 1.2 .. 2.25
  // front facade (x = X1) with holes; holes are in local XY of a wall that runs along z, so build it in a sub-group rotated to face +x
  const front = new THREE.Group(); front.position.set(X1, y0, 0); front.rotation.y = Math.PI / 2; G.add(front);     // local +x of `front` = world -z
  const fx = (z) => -z;
  wallWithHoles(Z1 - Z0, WH, t, [{ x: fx(DOORW.c), y: 0, w: DOORW.w, h: DOORW.h }, ...WIN.map((w) => ({ x: fx(w.c), y: 1.0, w: w.w, h: 1.0 })), { x: fx(DOORW.c), y: 2.12, w: 0.62, h: 0.14 }], M.wall, front, [0, 0, 0]);
  const sideWin = (grp, cx) => [{ x: cx, y: 1.0, w: 0.62, h: 0.92 }];
  const back = new THREE.Group(); back.position.set(X0, y0, 0); back.rotation.y = -Math.PI / 2; G.add(back); wallWithHoles(Z1 - Z0, WH, t, sideWin(back, 0.0), M.wall, back, [0, 0, 0]);
  const sz1 = new THREE.Group(); sz1.position.set((X0 + X1) / 2, y0, Z1); G.add(sz1); wallWithHoles(X1 - X0, WH, t, sideWin(sz1, -0.9), M.wall, sz1, [0, 0, 0]);
  const sz0 = new THREE.Group(); sz0.position.set((X0 + X1) / 2, y0, Z0); sz0.rotation.y = Math.PI; G.add(sz0); wallWithHoles(X1 - X0, WH, t, sideWin(sz0, 0.9), M.wall, sz0, [0, 0, 0]);
  add(new THREE.BoxGeometry(X1 - X0 - 0.2, 0.05, Z1 - Z0 - 0.2), M.inner, [(X0 + X1) / 2, y0 + WH - 0.03, 0]);                 // ceiling (the interior stays dark and closed)
  add(new THREE.BoxGeometry(X1 - X0 - 0.3, 0.02, Z1 - Z0 - 0.3), M.inner, [(X0 + X1) / 2, y0 + 0.012, 0]);
  // lower-wall grime on all four faces
  const grime = (w, pos, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.95), M.grime); m.position.set(...pos); m.rotation.y = ry; m.renderOrder = 2; G.add(m); };
  grime(Z1 - Z0, [X1 + 0.004, y0 + 0.47, 0], Math.PI / 2); grime(Z1 - Z0, [X0 - 0.004, y0 + 0.47, 0], -Math.PI / 2); grime(X1 - X0, [(X0 + X1) / 2, y0 + 0.47, Z1 + 0.004], 0); grime(X1 - X0, [(X0 + X1) / 2, y0 + 0.47, Z0 - 0.004], Math.PI);
  // corner posts of plaster + plinth
  for (const [x, z] of [[X0, Z0], [X0, Z1], [X1, Z0], [X1, Z1]]) add(rbox(0.22, WH + 0.02, 0.22, 0.02), M.wall, [x, y0 + WH / 2, z]);
  // ---------------- windows (front: 2 double windows with louvres; sides: single) ----------------
  const winFront = (zc, w) => { const yb = y0 + 1.0, hh = 1.0, fr = 0.07, x = X1 + 0.02;
    add(rbox(0.1, hh + 2 * fr, fr, 0.01), M.wood, [x, yb + hh / 2, zc - w / 2 - fr / 2]); add(rbox(0.1, hh + 2 * fr, fr, 0.01), M.wood, [x, yb + hh / 2, zc + w / 2 + fr / 2]);
    add(rbox(0.12, fr, w + 2 * fr, 0.01), M.wood, [x + 0.01, yb - fr / 2, zc]); add(rbox(0.1, fr, w + 2 * fr, 0.01), M.wood, [x, yb + hh + fr / 2, zc]);
    add(new THREE.BoxGeometry(0.02, hh, w), M.glass, [X1 - 0.06, yb + hh / 2, zc]); add(rbox(0.06, hh, 0.045, 0.008), M.wood, [x - 0.02, yb + hh / 2, zc]);
    add(rbox(0.06, 0.045, w, 0.008), M.wood, [x - 0.02, yb + hh * 0.62, zc]);
    for (let k = 0; k < 3; k++) add(rbox(0.05, 0.022, w + 0.1, 0.006), M.black, [x, yb + hh + 0.12 + k * 0.045, zc], [0, 0, 0.4]);     // dark louvre vent above
    add(rbox(0.08, 0.05, w + 0.16, 0.01), M.wood, [x, yb + hh + 0.27, zc]); };
  for (const w of WIN) winFront(w.c, w.w);
  const winSide = (grp, cx) => { const yb = 1.0, hh = 0.92, w = 0.62, fr = 0.07, P = (a, b, c) => [a, b, c];
    add(rbox(w + 2 * fr, fr, 0.1, 0.01), M.wood, P(cx, yb - fr / 2, 0.03), null, grp); add(rbox(w + 2 * fr, fr, 0.1, 0.01), M.wood, P(cx, yb + hh + fr / 2, 0.03), null, grp);
    for (const s of [-1, 1]) add(rbox(fr, hh, 0.1, 0.01), M.wood, P(cx + s * (w / 2 + fr / 2), yb + hh / 2, 0.03), null, grp);
    add(new THREE.BoxGeometry(w, hh, 0.02), M.glass, P(cx, yb + hh / 2, -0.08), null, grp); add(rbox(0.045, hh, 0.05, 0.008), M.wood, P(cx, yb + hh / 2, 0.01), null, grp); add(rbox(w, 0.045, 0.05, 0.008), M.wood, P(cx, yb + hh * 0.6, 0.01), null, grp); };
  winSide(back, 0.0); winSide(sz1, -0.9); winSide(sz0, 0.9);
  // ---------------- front door (hinged) + transom vent + posters ----------------
  const dx = X1 + 0.02, dz0 = DOORW.c + DOORW.w / 2;                                           // hinge on the +z jamb
  for (const s of [-1, 1]) add(rbox(0.12, DOORW.h + 0.06, 0.07, 0.01), M.wood, [dx, y0 + DOORW.h / 2, DOORW.c + s * (DOORW.w / 2 + 0.035)]);
  add(rbox(0.12, 0.07, DOORW.w + 0.14, 0.01), M.wood, [dx, y0 + DOORW.h + 0.035, DOORW.c]);
  for (let k = 0; k < 2; k++) add(rbox(0.04, 0.02, 0.56, 0.005), M.black, [dx, y0 + 2.16 + k * 0.045, DOORW.c], [0, 0, 0.4]);
  const hinge = new THREE.Group(); hinge.position.set(X1 - 0.04, y0, dz0); G.add(hinge); const leaf = new THREE.Group(); hinge.add(leaf);
  add(rbox(0.05, DOORW.h - 0.02, DOORW.w - 0.02, 0.01), M.door, [0, (DOORW.h) / 2, -DOORW.w / 2], null, leaf);
  for (const [py, ph] of [[0.5, 0.62], [1.42, 0.78]]) add(rbox(0.012, ph, DOORW.w - 0.22, 0.004), M.wood, [0.031, py, -DOORW.w / 2], null, leaf);
  add(new THREE.SphereGeometry(0.03, 10, 8), M.gray, [0.06, 0.98, -DOORW.w + 0.1], null, leaf);
  const poster = (y, z, w, h, col, round) => { const geo = round ? new THREE.CircleGeometry(w / 2, 20) : new THREE.PlaneGeometry(w, h), m = add(geo, std({ map: tex(cv(128, 128, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(W * 0.15, H * 0.2, W * 0.7, H * 0.12); g.fillStyle = '#c33'; g.beginPath(); g.arc(W / 2, H * 0.62, W * 0.2, 0, 7); g.fill(); })), roughness: 0.9 }), [0.034, y, z], [0, Math.PI / 2, 0], leaf); m.castShadow = false; };
  poster(1.95, -0.25, 0.2, 0.2, '#efe0b8', true); poster(1.92, -0.55, 0.16, 0.2, '#f0d6d6'); poster(1.62, -0.42, 0.17, 0.2, '#f3e3e8');
  // ---------------- hip roof with chunky clay tiles ----------------
  const ex0 = X0 - 0.38, ex1 = X1 + 0.35, ez0 = Z0 - 0.4, ez1 = Z1 + 0.4, ey = y0 + WH - 0.06, xr = (ex0 + ex1) / 2, ry = 4.08, zr0 = -1.5, zr1 = 1.5;
  const tiles = [], caps = [];
  const plane = (A, B, Cc) => new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(Cc, A)).normalize();
  // underlay (4 faces) so nothing shows through the tile gaps
  const tri = (pts) => { const geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setIndex(pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, M.under); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; G.add(m); };
  const Pv = (x, y, z) => new THREE.Vector3(x, y, z);
  tri([Pv(ex1, ey, ez0), Pv(ex1, ey, ez1), Pv(xr, ry, zr1), Pv(xr, ry, zr0)]); tri([Pv(ex0, ey, ez1), Pv(ex0, ey, ez0), Pv(xr, ry, zr0), Pv(xr, ry, zr1)]);
  tri([Pv(ex0, ey, ez1), Pv(xr, ry, zr1), Pv(ex1, ey, ez1)]); tri([Pv(ex1, ey, ez0), Pv(xr, ry, zr0), Pv(ex0, ey, ez0)]);
  // rows of tiles: each face is described by its eave edge (a0->a1) and its top edge (b0->b1); rows interpolate between them
  const ROWS = 7, TW = 0.31;
  const face = (a0, a1, b0, b1) => { const n = plane(a0, a1, b1).multiplyScalar(1);
    for (let r = 0; r < ROWS; r++) { const s0 = r / ROWS, s1 = (r + 1) / ROWS, p0 = a0.clone().lerp(b0, s0), p1 = a1.clone().lerp(b1, s0), q0 = a0.clone().lerp(b0, s1), q1 = a1.clone().lerp(b1, s1);
      const len = p0.distanceTo(p1), cnt = Math.max(1, Math.round(len / TW)), along = p1.clone().sub(p0).normalize(), up = q0.clone().lerp(q1, 0.5).sub(p0.clone().lerp(p1, 0.5)), rowH = up.length();
      for (let k = 0; k < cnt + (r % 2); k++) { const u = (k + 0.5 - (r % 2) * 0.5) / cnt; if (u < 0 || u > 1) continue; const c = p0.clone().lerp(p1, u).addScaledVector(up, 0.5).addScaledVector(n, 0.035 + 0.012 * (r % 2));
        tiles.push({ c, along, up: up.clone().normalize(), n, w: len / cnt * 1.02, h: rowH * 1.18, patch: false }); } } };
  face(Pv(ex1, ey, ez1), Pv(ex1, ey, ez0), Pv(xr, ry, zr1), Pv(xr, ry, zr0));   // front (+x)
  face(Pv(ex0, ey, ez0), Pv(ex0, ey, ez1), Pv(xr, ry, zr0), Pv(xr, ry, zr1));   // back
  face(Pv(ex0, ey, ez1), Pv(ex1, ey, ez1), Pv(xr, ry, zr1), Pv(xr, ry, zr1));   // +z hip end
  face(Pv(ex1, ey, ez0), Pv(ex0, ey, ez0), Pv(xr, ry, zr0), Pv(xr, ry, zr0));   // -z hip end
  // three pale patched tiles, like the Tripo model
  const PATCH = [[0.3, 2.0, 0.5], [0.3, 3.55, -0.9], [-2.0, 3.0, 0.3]];
  for (const [px, py, pz] of PATCH) { let best = null, bd = 1e9; for (const tl of tiles) { const d = tl.c.distanceTo(Pv(px, py, pz)); if (d < bd) { bd = d; best = tl; } } if (best) best.patch = true; }
  { const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1, false, -Math.PI / 2, Math.PI); geo.scale(1, 1, 1); M.tileA.side = THREE.DoubleSide; const im = new THREE.InstancedMesh(geo, M.tileA, tiles.length), mtx = new THREE.Matrix4(), col = new THREE.Color();
    tiles.forEach((tl, i) => { const zAx = tl.n.clone(), xAx = tl.along.clone(), yAx = zAx.clone().cross(xAx).normalize(); mtx.makeBasis(xAx, yAx, zAx).scale(Pv(tl.w * 0.98, tl.h, 0.16)).setPosition(tl.c); im.setMatrixAt(i, mtx);
      if (tl.patch) col.set('#f0b77a'); else col.setHSL(0.026 + rr(-0.008, 0.01), 0.86, rr(0.43, 0.52)); im.setColorAt(i, col); });
    im.castShadow = im.receiveShadow = true; G.add(im); }
  // ridge + hip caps (rounded tile caps)
  const capAlong = (A, B) => { const len = A.distanceTo(B), n = Math.max(2, Math.round(len / 0.3)); for (let k = 0; k < n; k++) { const c = A.clone().lerp(B, (k + 0.5) / n).add(Pv(0, 0.07, 0)), m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, len / n * 1.05, 10, 1, false, 0, Math.PI), std({ color: new THREE.Color().setHSL(0.026, 0.85, rr(0.42, 0.5)), roughness: 0.7 }));
      m.position.copy(c); m.quaternion.setFromUnitVectors(Pv(0, 1, 0), B.clone().sub(A).normalize()); m.rotateY(-Math.PI / 2); m.castShadow = true; G.add(m); } };
  capAlong(Pv(xr, ry, zr0), Pv(xr, ry, zr1)); for (const [a, b] of [[Pv(ex1, ey, ez1), Pv(xr, ry, zr1)], [Pv(ex0, ey, ez1), Pv(xr, ry, zr1)], [Pv(ex1, ey, ez0), Pv(xr, ry, zr0)], [Pv(ex0, ey, ez0), Pv(xr, ry, zr0)]]) capAlong(a, b);
  // wooden fascia under the tile edge
  add(rbox(0.06, 0.16, ez1 - ez0, 0.01), M.woodH, [ex1 - 0.02, ey - 0.06, 0]); add(rbox(0.06, 0.16, ez1 - ez0, 0.01), M.woodH, [ex0 + 0.02, ey - 0.06, 0]);
  add(rbox(ex1 - ex0, 0.16, 0.06, 0.01), M.woodH, [xr, ey - 0.06, ez1 - 0.02]); add(rbox(ex1 - ex0, 0.16, 0.06, 0.01), M.woodH, [xr, ey - 0.06, ez0 + 0.02]);
  // ---------------- teras: posts with braces, beam, corrugated zinc lean-to ----------------
  const tx1 = 1.9, ty = 2.3, zA = -2.85, zB = 3.05;
  add(rbox(1.3, 0.12, 5.9, 0.02), M.conc, [X1 + 0.65, FL - 0.06, -0.1 + 0.15]);
  for (const zp of [2.82, -2.3]) { add(rbox(0.13, ty - FL, 0.13, 0.015), M.wood, [1.75, FL + (ty - FL) / 2, zp]); add(rbox(0.22, 0.14, 0.22, 0.02), M.concD, [1.75, FL + 0.07, zp]);
    const br = add(rbox(0.07, 0.62, 0.07, 0.01), M.wood, [1.75 - 0.0, ty - 0.27, zp + (zp > 0 ? -0.24 : 0.24)]); br.rotation.x = zp > 0 ? 0.75 : -0.75; }
  add(rbox(0.12, 0.14, zB - zA, 0.015), M.woodH, [1.75, ty + 0.04, (zA + zB) / 2]);
  add(rbox(1.3, 0.09, 0.09, 0.01), M.woodH, [1.2, ty + 0.06, 2.82]); add(rbox(1.3, 0.09, 0.09, 0.01), M.woodH, [1.2, ty + 0.06, -2.3]);
  { const L = 2.32 - (ex1 - 0.25), W = zB - zA, geo = new THREE.PlaneGeometry(L, W, 8, 140), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * Math.sin(p.getY(i) * Math.PI * 2 / 0.09)); geo.computeVertexNormals(); worldUV(geo, 'z');
    const m = new THREE.Mesh(geo, M.zinc); m.castShadow = m.receiveShadow = true; m.rotation.set(-Math.PI / 2, 0, 0); m.rotateY(-0.1); m.position.set(ex1 - 0.25 + L / 2, ty + 0.17, (zA + zB) / 2); G.add(m);
    add(rbox(0.05, 0.05, W, 0.01), M.gray, [ex1 - 0.25 + L, ty + 0.1, (zA + zB) / 2]); }
  // half wall at the +z end of the teras (bike corner) + corner pillar; 2 steps at the -z end
  add(rbox(1.67, 0.95, 0.16, 0.02), M.conc, [-0.17, FL + 0.475, 3.0]); add(rbox(0.24, 1.25, 0.24, 0.02), M.conc, [0.72, FL + 0.625, 3.0]); add(rbox(1.7, 0.06, 0.2, 0.01), M.concD, [-0.17, FL + 0.98, 3.0]);
  for (let k = 0; k < 2; k++) add(rbox(0.95, 0.13, 0.3, 0.015), M.conc, [1.25, 0.1 + 0.065 + k * 0.1, -3.0 - (1 - k) * 0.27 + 0.0]);
  // ---------------- props ----------------
  // wooden bench in front of the windows
  { const b = new THREE.Group(); b.position.set(1.05, FL, 0.45); G.add(b); add(rbox(0.36, 0.05, 1.85, 0.01), M.woodH, [0, 0.45, 0], null, b); add(rbox(0.05, 0.3, 1.85, 0.01), M.woodH, [-0.17, 0.72, 0], null, b); add(rbox(0.04, 0.08, 1.85, 0.01), M.woodH, [-0.17, 0.92, 0], null, b);
    for (const s of [-1, 1]) for (const xx of [-0.15, 0.15]) add(rbox(0.05, 0.45, 0.05, 0.01), M.wood, [xx, 0.225, s * 0.8], null, b); }
  // small table by the door with a TOA megaphone speaker
  { const tb = new THREE.Group(); tb.position.set(1.0, FL, -1.6); G.add(tb); add(rbox(0.4, 0.045, 0.42, 0.01), M.woodH, [0, 0.46, 0], null, tb); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(rbox(0.045, 0.46, 0.045, 0.008), M.wood, [a * 0.16, 0.23, c * 0.17], null, tb); add(rbox(0.045, 0.42, 0.42, 0.01), M.woodH, [-0.19, 0.69, 0], null, tb); tb.position.y -= 0.16;
    const horn = add(new THREE.CylinderGeometry(0.13, 0.04, 0.22, 16, 1, true), M.paper, [0.0, 0.82, 0.02], [0, 0, Math.PI / 2], tb); horn.material = std({ color: '#e9e4dc', roughness: 0.5, side: THREE.DoubleSide });
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), M.red, [-0.14, 0.82, 0.02], [0, 0, Math.PI / 2], tb); add(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), M.gray, [-0.12, 0.92, 0.02], null, tb); }
  // blue bicycle leaning in the bike corner
  { const bk = new THREE.Group(); bk.position.set(1.0, FL, 2.05); bk.rotation.set(0, 0, 0.0); G.add(bk); const Rw = 0.31;
    for (const z of [-0.5, 0.5]) { add(new THREE.TorusGeometry(Rw, 0.022, 8, 28), M.black, [0, Rw + 0.01, z], [0, Math.PI / 2, 0], bk); for (let s = 0; s < 6; s++) add(new THREE.CylinderGeometry(0.004, 0.004, Rw * 2, 4), M.gray, [0, Rw + 0.01, z], [s * Math.PI / 6, 0, 0], bk); }
    const tube = (a, b) => { const A = Pv(...a), B = Pv(...b), m = add(new THREE.CylinderGeometry(0.02, 0.02, A.distanceTo(B), 8), M.blue, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], null, bk); m.quaternion.setFromUnitVectors(Pv(0, 1, 0), B.clone().sub(A).normalize()); };
    tube([0, 0.32, -0.5], [0, 0.34, 0.0]); tube([0, 0.34, 0.0], [0, 0.75, -0.12]); tube([0, 0.75, -0.12], [0, 0.32, -0.5]); tube([0, 0.75, -0.12], [0, 0.78, 0.38]); tube([0, 0.34, 0.0], [0, 0.78, 0.38]); tube([0, 0.78, 0.38], [0, 0.32, 0.5]); tube([0, 0.78, 0.38], [0, 0.98, 0.44]);
    add(rbox(0.1, 0.05, 0.22, 0.02), M.black, [0, 0.82, -0.14], null, bk); add(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), M.black, [0, 0.99, 0.44], [Math.PI / 2, 0, Math.PI / 2], bk); bk.rotation.y = Math.PI / 2 * 0; }
  // round fish pond with orange fish
  { const pd = new THREE.Group(); pd.position.set(2.6, 0.1, 1.42); G.add(pd); const Ro = 0.78, Ri = 0.64, hh = 0.5;
    add(new THREE.CylinderGeometry(Ro, Ro + 0.02, hh, 40, 1, true), M.conc, [0, hh / 2, 0], null, pd); add(new THREE.CylinderGeometry(Ri, Ri, hh, 40, 1, true), M.concD, [0, hh / 2, 0], null, pd).material.side = THREE.BackSide;
    const rim = add(new THREE.RingGeometry(Ri, Ro, 40), M.conc, [0, hh, 0], [-Math.PI / 2, 0, 0], pd); rim.material = std({ map: M.conc.map, side: THREE.DoubleSide, roughness: 0.95 });
    add(new THREE.CircleGeometry(Ri, 40), M.water, [0, hh - 0.08, 0], [-Math.PI / 2, 0, 0], pd);
    for (const [fx2, fz2, a] of [[-0.2, 0.15, 0.6], [0.2, -0.2, 2.2], [0.05, 0.32, -1.0], [-0.28, -0.25, 1.4]]) { const f = add(new THREE.SphereGeometry(0.07, 10, 6), M.fish, [fx2, hh - 0.1, fz2], [0, a, 0], pd); f.scale.set(1.6, 0.4, 0.6); f.castShadow = false; } }
  // leaning bamboo pole
  { const A = Pv(2.0, 0.1, 0.4), B = Pv(1.15, 2.1, 1.95), n = 6, dir = B.clone().sub(A); for (let k = 0; k < n; k++) { const c = A.clone().addScaledVector(dir, (k + 0.5) / n), m = add(new THREE.CylinderGeometry(0.045, 0.048, dir.length() / n * 0.97, 10), M.bamboo, c.toArray()); m.quaternion.setFromUnitVectors(Pv(0, 1, 0), dir.clone().normalize());
      const nd = add(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 10), M.node, A.clone().addScaledVector(dir, k / n).toArray()); nd.quaternion.copy(m.quaternion); } }
  // TV antenna on a wooden pole at the back-right corner of the roof
  { const ax = 0.85, az = -2.75; add(new THREE.CylinderGeometry(0.035, 0.045, 1.95, 8), M.wood, [ax, 3.4, az]); add(rbox(0.08, 0.1, 0.08, 0.01), M.wood, [ax, 2.45, az]); for (const [y, l] of [[4.1, 0.75], [3.9, 0.6], [3.72, 0.45]]) add(rbox(0.04, 0.04, l, 0.008), M.wood, [ax, y, az + 0.18]);
    for (let k = 0; k < 4; k++) add(rbox(0.025, 0.14, 0.025, 0.006), M.wood, [ax, 4.17, az - 0.15 + k * 0.17]); }
  // picket fence along the yard edge (+x) and by the pond, with the wooden sign board
  const picket = (x, z, h = rr(0.5, 0.95)) => { add(rbox(0.06, h, 0.13, 0.02), M.picket, [x, 0.1 + h / 2, z], [rr(-0.07, 0.07), rr(-0.08, 0.08), rr(-0.06, 0.06)]); };
  for (let z = -3.25; z <= -0.35; z += 0.21) picket(3.32 + 0.12 * Math.sin((z + 3.25) * 0.9), z);
  add(rbox(0.04, 0.05, 2.9, 0.01), M.picket, [3.34, 0.5, -1.8]); add(rbox(0.04, 0.05, 2.9, 0.01), M.picket, [3.34, 0.25, -1.8]);
  for (let z = 2.4; z <= 2.95; z += 0.21) picket(3.3, z); for (let x = 2.85; x <= 3.3; x += 0.21) picket(x, 2.95);
  { const sg = add(rbox(0.05, 0.42, 0.95, 0.02), std({ map: tex(cv(512, 224, (g, W, H) => { g.fillStyle = '#8a5a2e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(40,20,8,${rr(0.08, 0.2)})`; g.lineWidth = rr(1, 3); g.beginPath(); const y = R() * H; g.moveTo(0, y); g.lineTo(W, y + rr(-6, 6)); g.stroke(); }
      g.fillStyle = '#3a210f'; g.font = '900 78px M, sans-serif'; g.textAlign = 'center'; g.fillText(o.sign1 || 'RUMAH', W / 2, 92); g.font = '900 70px M, sans-serif'; g.fillText(o.sign2 || 'BUDI', W / 2, 178); }), 1, 1), roughness: 0.8 }), [3.4, 0.62, -2.15], [0, 0, 0.06]); }
  // red-white beach ball on the teras, water tap with a blue bucket on the -z wall
  { const ball = add(new THREE.SphereGeometry(0.13, 16, 12), std({ map: tex(cv(256, 128, (g, W, H) => { const cols = ['#e03a3a', '#f5f1e8', '#e03a3a', '#f5f1e8', '#e03a3a', '#f5f1e8']; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * W / 6, 0, W / 6 + 1, H); }); })), roughness: 0.4 }), [1.55, FL + 0.13, 1.85]); ball.rotation.z = 0.5; }
  { add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), M.gray, [0.2, y0 + 0.45 + 0.4, Z0 - 0.12]); add(rbox(0.12, 0.05, 0.05, 0.01), std({ color: '#2a5fae', roughness: 0.4 }), [0.2, y0 + 1.25, Z0 - 0.17]);
    add(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 14, 1, true), std({ color: '#2f5f9e', roughness: 0.5, side: THREE.DoubleSide }), [0.2, 0.25, Z0 - 0.3]); }
  // blue trash bin + bucket by the steps
  add(new THREE.CylinderGeometry(0.17, 0.14, 0.42, 14), M.blue, [2.5, 0.31, -2.95]); add(new THREE.CylinderGeometry(0.13, 0.11, 0.24, 12), std({ color: '#3d6fa0', roughness: 0.5 }), [2.95, 0.22, -2.9]);
  OUT.updateMatrixWorld(true);
  const ease = (u) => u * u * (3 - 2 * u);
  return { group: OUT, door: { leaf, hinge }, setDoor(u) { hinge.rotation.y = -1.7 * ease(Math.max(0, Math.min(1, u))); },
    knobWorld(target = new THREE.Vector3()) { leaf.updateMatrixWorld(true); return target.set(0.06, 0.98, -DOORW.w + 0.1).applyMatrix4(leaf.matrixWorld); } };
}
