// Hero houses for Kampung GajeLu (Irav, 30 Nov): houses that a scene USES are built procedurally in three.js
// (crisp canvas textures + working door/gate + a real doorway and a lit interior); background houses stay Tripo models.
// Local frame: front faces +z, ground at y=0, same footprint as gajelu.js house(): body from z=-d/2-0.4 to d/2-0.4.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; };
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const hex2 = (hex, d) => { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v + d))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const soft = (g, w, h, n, r0, r1, col, a) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = rr(r0, r1), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };

// texture sets (1 texture tile = 1 m unless noted) -------------------------------------------------------------
function plaster(base) {           // smooth warm plaster: big soft tone variation, faint trowel marks, a few hairline cracks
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
function terrazzo() {                // teras floor: 40 cm cream-terracotta tiles
  return cv(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = rr(-8, 8); g.fillStyle = (x + y) % 2 ? hex2('#e9d6b6', v) : hex2('#c9774e', v); g.fillRect(x * s, y * s, s, s); g.fillStyle = 'rgba(80,50,30,.35)'; g.fillRect(x * s, y * s, s, 3); g.fillRect(x * s, y * s, 3, s); }
    soft(g, w, h, 10, 30, 90, 'rgba(255,255,255,A)', 0.1); });
}
function planks(base, vertical = true) {   // wood: planks with soft grain (1 m)
  return cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const n = 6, s = w / n;
    for (let i = 0; i < n; i++) { g.fillStyle = hex2(base, rr(-14, 10)); vertical ? g.fillRect(i * s, 0, s - 3, h) : g.fillRect(0, i * s, w, s - 3);
      for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(50,25,10,${rr(0.05, 0.16)})`; g.lineWidth = rr(1, 2.5); g.beginPath(); if (vertical) { const x = i * s + rr(4, s - 6); g.moveTo(x, 0); g.bezierCurveTo(x + rr(-6, 6), h * 0.3, x + rr(-6, 6), h * 0.7, x + rr(-4, 4), h); } else { const y = i * s + rr(4, s - 6); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rr(-6, 6), w * 0.7, y + rr(-6, 6), w, y + rr(-4, 4)); } g.stroke(); } } });
}
function glassTex() {
  return cv(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, '#9fc3dc'); gr.addColorStop(0.5, '#3c6a99'); gr.addColorStop(1, '#27466e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(w * 0.15, 0); g.lineTo(w * 0.35, 0); g.lineTo(w * 0.05, h); g.lineTo(-w * 0.15, h); g.fill(); });
}

// helpers ---------------------------------------------------------------------------------------------------------
function mk(geo, mat, p, pos, rot) { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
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
  // ---- teras dressing: bench, flower pots, sandals, house number ----
  { const b = new THREE.Group(); b.position.set(w * 0.22, 0.16, front + 0.45); G.add(b); mk(rbox(1.4, 0.06, 0.38), M.door, b, [0, 0.42, 0]); for (const s of [-1, 1]) mk(rbox(0.06, 0.42, 0.34), M.frame, b, [s * 0.6, 0.21, 0]); }
  for (const [px, pz] of [[-w / 2 + 0.55, tz1 - 0.35], [w / 2 - 0.65, tz1 - 0.35], [DOOR.x + 0.95, front + 0.3]]) { mk(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 14), M.plinth, G, [px, 0.29, pz]); for (let k = 0; k < 6; k++) mk(new THREE.IcosahedronGeometry(0.12, 0), std({ color: ['#4c8a2e', '#66a33c', '#3a7326'][k % 3] }), G, [px + rr(-0.1, 0.1), 0.5 + rr(0, 0.18), pz + rr(-0.1, 0.1)]); }
  for (const s of [0, 1]) mk(rbox(0.11, 0.025, 0.26, 0.01), std({ color: s ? '#2c6bb5' : '#c0392b' }), G, [DOOR.x + 0.6 + s * 0.15, 0.175, front + 0.5], [0, 0.2 * (s ? 1 : -1), 0]);
  mk(new THREE.PlaneGeometry(0.34, 0.22), std({ map: tex(cv(256, 160, (g, W, H) => { g.fillStyle = '#1f4e8c'; g.beginPath(); g.roundRect(0, 0, W, H, 18); g.fill(); g.fillStyle = '#fff'; g.font = '900 96px M, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('No.7', W / 2, H / 2 + 4); })), roughness: 0.4 }), G, [DOOR.x + 0.82, 1.85, front + 0.012]);

  const ease = (u) => u * u * (3 - 2 * u);
  return {
    group: G, interiorLight: lamp,
    door: { x: DOOR.x, z: front, knobLocal: new THREE.Vector3(DOOR.w - 0.1, 1.02, 0.06), leaf, hinge }, gate: { x: GATE.x, z: fz, hinge: gHinge, w: gateW },
    setDoor(u) { hinge.rotation.y = 1.75 * ease(Math.max(0, Math.min(1, u))); },        // + = swings into the house
    setGate(u) { gHinge.rotation.y = 1.5 * ease(Math.max(0, Math.min(1, u))); },        // swings into the yard
    // world position of the door knob (outside face) for hand IK
    knobWorld(target = new THREE.Vector3()) { leaf.updateMatrixWorld(true); return target.set(DOOR.w - 0.1, 1.02, 0.06).applyMatrix4(leaf.matrixWorld); },
    gateBarWorld(target = new THREE.Vector3()) { gHinge.updateMatrixWorld(true); return target.set(gateW - 0.1, 1.05, 0.05).applyMatrix4(gHinge.matrixWorld); },
  };
}
