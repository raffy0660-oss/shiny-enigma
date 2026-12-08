// Kampung set, warm late afternoon: narrow village road, houses with clay-tile roofs, teras, fences, gang alleys,
// pos ronda, poles + cables, trees, laundry, warung. Sun = one shadow-casting DirectionalLight; sky = gradient + env map.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function buildGajeLu(scene, renderer, opt = {}) {
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
  const env = new THREE.Group(); scene.add(env);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // ---------- texture helpers ----------
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const T = (c, rep = [1, 1], srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
  // soft low-frequency variation instead of per-pixel speckles (speckles read as noise on a phone screen)
  const noise = (g, w, h, n, a, cols) => { const k = Math.max(4, Math.round(n / 2500)); for (let i = 0; i < k * 6; i++) { const x = R() * w, y = R() * h, r = rr(w * 0.04, w * 0.14), c = cols[(R() * cols.length) | 0]; const gr = g.createRadialGradient(x, y, 0, x, y, r); g.globalAlpha = a * 0.35; gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.globalAlpha = 1; };
  const blotch = (g, w, h, n, r0, r1, col, a) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = rr(r0, r1), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
  const streaks = (g, w, h, n, col, a) => { for (let i = 0; i < n; i++) { const x = R() * w, l = rr(h * 0.2, h * 0.8), gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x, 0, rr(2, 8), l); } };
  const shade = (hex, d) => { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, v + d)); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
  // ---------- materials ----------
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
  const M = {};
  // asphalt: square tile = 4 m, soft low-contrast variation + a few thin cracks (29 Nov: the old 4 m tile was stretched over ~73 m and read as stripes)
  M.road = std({ map: T(canvas(1024, 1024, (g, w, h) => { g.fillStyle = '#87817a'; g.fillRect(0, 0, w, h);
      noise(g, w, h, 60000, 0.28, ['#6e6962', '#958f86', '#7b766f']);
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '60,57,52' : '160,154,145'},${rr(0.06, 0.14)})`; const r = rr(1, 2.5); g.fillRect(R() * w, R() * h, r, r); }   // fine aggregate, very faint
      g.strokeStyle = 'rgba(52,48,42,.35)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += rr(-22, 22); y += rr(-22, 22); g.lineTo(x, y); } g.stroke(); }
      blotch(g, w, h, 6, 60, 160, 'rgba(90,82,70,A)', 0.12); }), [1, 1]), roughness: 0.9 });
  M.road.map.anisotropy = 16;
  M.dirt = std({ map: T(canvas(512, 512, (g, w, h) => { g.fillStyle = '#86683f'; g.fillRect(0, 0, w, h); noise(g, w, h, 30000, 0.5, ['#5a4430', '#957656', '#6b7a3a']); blotch(g, w, h, 30, 10, 40, 'rgba(80,110,50,A)', 0.55); }), [12, 1.5]), roughness: 1 });
  M.grass = std({ color: '#7aa63a', roughness: 0.95 });
  M.gutter = std({ map: T(canvas(256, 64, (g, w, h) => { g.fillStyle = '#8a857c'; g.fillRect(0, 0, w, h); noise(g, w, h, 4000, 0.5, ['#5a564e', '#b0aa9e']); streaks(g, w, h, 12, 'rgba(60,70,40,A)', 0.5); }), [20, 1]) });
  const wall = (base) => std({ map: T(canvas(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); noise(g, w, h, 10000, 0.15, ['#000', '#fff']); streaks(g, w, h, 40, 'rgba(70,60,50,A)', 0.25);
      const gr = g.createLinearGradient(0, h * 0.8, 0, h); gr.addColorStop(0, 'rgba(70,60,40,0)'); gr.addColorStop(1, 'rgba(70,60,40,.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(R() * w, R() * h, rr(6, 26), rr(4, 14)); } })) });
  const tile = (base) => std({ map: T(canvas(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const c = R() * 24 - 12; g.fillStyle = shade(base, c); g.fillRect(x + ((y / 32) % 2) * 16, y, 30, 26); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + ((y / 32) % 2) * 16, y + 26, 30, 6); }
      blotch(g, w, h, 8, 15, 40, 'rgba(40,40,30,A)', 0.35); }), [4, 3]), roughness: 0.75 });
  M.floor = std({ map: T(canvas(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { const c = 200 + R() * 20; g.fillStyle = `rgb(${c},${c - 8},${c - 20})`; g.fillRect(x + 1, y + 1, 62, 62); } noise(g, w, h, 3000, 0.25, ['#776']); }), [3, 2]), roughness: 0.4 });
  M.wood = std({ map: T(canvas(256, 64, (g, w, h) => { g.fillStyle = '#7b5233'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(40,20,8,${R() * 0.35})`; g.fillRect(0, y, w, 1); } })), roughness: 0.75 });
  M.woodDark = std({ color: '#4a3020', roughness: 0.8 });
  M.iron = std({ color: '#2f3a33', roughness: 0.5, metalness: 0.6 });
  M.concrete = std({ map: T(canvas(256, 256, (g, w, h) => { g.fillStyle = '#9b958a'; g.fillRect(0, 0, w, h); noise(g, w, h, 8000, 0.4, ['#6d685f', '#bbb5aa']); streaks(g, w, h, 16, 'rgba(60,55,40,A)', 0.4); })) });
  M.glass = new THREE.MeshPhysicalMaterial({ color: '#7a8f9a', roughness: 0.08, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.4 });
  M.leaf = [std({ color: '#4c8a2e' }), std({ color: '#66a33c' }), std({ color: '#3a7326' })];
  // ---------- geometry helpers ----------
  const box = (p, s, pos, mat, rot = [0, 0, 0], r = 0) => { const [w, h, d] = s, g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)) : new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const cyl = (p, r1, r2, h, pos, mat, rot = [0, 0, 0], seg = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const plane = (p, w, h, pos, mat, rot = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = true; p.add(m); return m; };
  const tube = (p, pts, r, mat) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 6), r, 5), mat); m.castShadow = true; p.add(m); return m; };
  const signTex = (w, h, bg, fg, text, sub) => T(canvas(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.font = `900 ${H * (sub ? 0.42 : 0.6)}px M, sans-serif`; g.fillText(text, W / 2, H * (sub ? 0.5 : 0.7)); if (sub) { g.font = `700 ${H * 0.2}px M, sans-serif`; g.fillText(sub, W / 2, H * 0.84); } streaks(g, W, H, 10, 'rgba(0,0,0,A)', 0.2); }));


  // =====================================================================================
  // KAMPUNG GAJELU, built from the map (denah): 1 map px = S metres, main road along z
  // =====================================================================================
  const S = 0.035, X = (mx) => (mx - 800) * S, Z = (my) => (my - 1300) * S;
  const occ = [], SWAP = [];   // SWAP: procedural stand-ins to replace with Blender GLB assets                                   // occupied footprints (for filler houses)
  const take = (x, z, w, d) => occ.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); window._occ = occ;
  const free = (x, z, w, d) => !occ.some(([a, b, c, e]) => x + w / 2 > a && x - w / 2 < c && z + d / 2 > b && z - d / 2 < e);
  const tiled = (mat, w, len, tile) => { const m2 = mat.clone(); m2.map = mat.map.clone(); m2.map.repeat.set(w / tile, len / tile); m2.map.needsUpdate = true; return m2; };   // keep texel size constant on every strip
  const roadStrip = (x0, z0, x1, z1, w) => { shoulder(x0, z0, x1, z1, w + 2.6); const len = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), tiled(M.road, w, len, 4));
    m.rotation.set(-Math.PI / 2, 0, Math.atan2(x1 - x0, z1 - z0)); m.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); m.receiveShadow = true; env.add(m);
    const nx = (z1 - z0) / len, nz = -(x1 - x0) / len;                                 // gutters both sides
    for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, len), M.gutter); gm.rotation.y = Math.atan2(x1 - x0, z1 - z0); gm.position.set((x0 + x1) / 2 + nx * s * (w / 2 + 0.12), -0.015, (z0 + z1) / 2 + nz * s * (w / 2 + 0.12)); gm.receiveShadow = true; env.add(gm); }
    take((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) + w + 0.6, Math.abs(z1 - z0) + w + 0.6); };
  M.lawn = std({ map: T(canvas(512, 512, (g, w, h) => { g.fillStyle = '#6f9a3c'; g.fillRect(0, 0, w, h); blotch(g, w, h, 40, 30, 110, 'rgba(120,160,60,A)', 0.5); blotch(g, w, h, 30, 20, 80, 'rgba(70,110,35,A)', 0.5); blotch(g, w, h, 10, 20, 60, 'rgba(140,120,70,A)', 0.35); }), [30, 30]), roughness: 1 });
  plane(env, 160, 160, [0, -0.004, 0], M.lawn, [-Math.PI / 2, 0, 0]);
  const VEG = [];                                   // [asset, x, z, rotY, scale]  -> instanced GLB plants
  const shoulder = (x0, z0, x1, z1, w) => { const len = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), tiled(M.dirt, w, len, 5)); m.rotation.set(-Math.PI / 2, 0, Math.atan2(x1 - x0, z1 - z0)); m.position.set((x0 + x1) / 2, 0.0, (z0 + z1) / 2); m.receiveShadow = true; env.add(m); };
  // roads
  roadStrip(0, Z(120), 0, Z(2240), 4.2);                       // Jl. Jagang Raya
  roadStrip(X(300), Z(820), X(1520), Z(820), 3.15);             // Gang Mawar
  roadStrip(X(300), Z(1460), X(1520), Z(1460), 3.15);           // Gang Melati
  roadStrip(0, Z(1980), X(1250), Z(1980), 2.6); roadStrip(X(1250), Z(1980), X(1250), Z(2200), 2.6);   // Gang Sempit
  // speed bumps (polisi tidur bertingkat 7)
  const yellow = std({ color: '#f2c230', roughness: 0.6 }), black = std({ color: '#222', roughness: 0.7 });
  { const bg = new THREE.Group(); env.add(bg); for (let k = 0; k < 7; k++) { const z = Z(1030) + k * 0.75; box(bg, [4.0, 0.09, 0.32], [0, 0.045, z], k % 2 ? black : yellow, [0, 0, 0], 0.03); } SWAP.push({ g: bg, asset: 'polisi_tidur', pos: [0, 0, Z(1030) + 4.5], ry: 0 }); }
  // "Zona Rawan Hihuu" warning signs
  const zonaTex = signTex(256, 300, '#f2c230', '#b2271f', 'ZONA RAWAN', 'HIHUU • JANGAN TURUNIN KAKI');
  for (const [mx, my, ry] of [[690, 640, 0.6], [900, 1250, -2.4], [690, 1700, 0.6]]) {
    const g = new THREE.Group(); g.position.set(X(mx), 0, Z(my)); g.rotation.y = ry; env.add(g);
    cyl(g, 0.04, 0.04, 2.2, [0, 1.1, 0], M.iron); box(g, [0.75, 0.9, 0.04], [0, 2.1, 0.03], std({ map: zonaTex })); take(X(mx), Z(my), 0.8, 0.8); SWAP.push({ g, asset: 'rambu_zona' });
  }
  // ---------- generic kampung house (front faces +z locally) ----------
  const WALLS = ['#d9c8a6', '#a9cdb9', '#efd9b4', '#e8b9aa', '#b8c8de', '#c4c09a', '#e6d0f0', '#f2d38a', '#cfe0c3'];
  const ROOFS = ['#a4492b', '#8e3f27', '#b0532f', '#96432a', '#a14a2c'];
  function house(x, z, w, d, ry, o = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; env.add(g);
    const wallC = o.wall || WALLS[(R() * WALLS.length) | 0], roofC = o.roof || ROOFS[(R() * ROOFS.length) | 0], wm = wall(wallC), h = o.h || 2.7;
    box(g, [w, h, d], [0, h / 2, -0.4], wm);
    if (o.floors === 2) { box(g, [w, 2.4, d - 1.0], [0, h + 1.2, -0.9], wall(shade(wallC, 12))); }
    const top = o.floors === 2 ? h + 2.4 : h, rm = tile(roofC);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.06, d * 0.62), rm); m.position.set(0, top + 0.55, -0.4 + s * d * 0.26); m.rotation.x = s * 0.62; m.castShadow = m.receiveShadow = true; g.add(m); }
    box(g, [w + 0.55, 0.12, 0.16], [0, top + 0.9, -0.4], std({ color: shade(roofC, -30) }));
    // teras + door + windows + small fence
    box(g, [w, 0.16, 1.3], [0, 0.08, d / 2 + 0.25], M.floor);
    box(g, [w + 0.3, 0.06, 1.6], [0, 2.55, d / 2 + 0.3], rm, [0.2, 0, 0]);
    for (const s of [-1, 1]) box(g, [0.15, 2.45, 0.15], [s * (w / 2 - 0.15), 1.22, d / 2 + 0.85], wall(shade(wallC, -12)));
    box(g, [0.85, 1.95, 0.06], [-w * 0.2, 0.98, d / 2 - 0.37], M.wood);
    for (const wx of [w * 0.18, w * 0.35]) if (wx < w / 2 - 0.3) { box(g, [0.6, 0.9, 0.05], [wx, 1.35, d / 2 - 0.38], M.glass); box(g, [0.7, 0.06, 0.08], [wx, 1.84, d / 2 - 0.36], M.wood); box(g, [0.7, 0.06, 0.08], [wx, 0.86, d / 2 - 0.36], M.wood); }
    if (!o.noFence) { for (let fx = -w / 2 + 0.1; fx < w / 2; fx += 0.14) box(g, [0.025, 0.8, 0.025], [fx, 0.42, d / 2 + 1.35], M.iron); box(g, [w, 0.05, 0.05], [0, 0.82, d / 2 + 1.35], M.iron); }
    if (R() > 0.5) { const c = std({ color: ['#c73a32', '#2d72c8', '#2e9a55'][(R() * 3) | 0], roughness: 0.45 }); for (let k = 0; k < 2; k++) { const ch = new THREE.Group(); ch.position.set(w * 0.2 + k * 0.45, 0.16, d / 2 + 0.4); g.add(ch); box(ch, [0.36, 0.03, 0.36], [0, 0.42, 0], c, [0, 0, 0], 0.01); box(ch, [0.36, 0.3, 0.03], [0, 0.6, -0.17], c); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(ch, 0.015, 0.02, 0.42, [a * 0.15, 0.21, b * 0.15], c); } }
    if (R() > 0.55) { tube(g, [V(-w / 2 + 0.2, 1.9, d / 2 + 0.75), V(0, 1.78, d / 2 + 0.77), V(w / 2 - 0.2, 1.9, d / 2 + 0.75)], 0.005, M.iron); for (let k = 0; k < 4; k++) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), std({ color: ['#e04b4b', '#f2f2ea', '#3b77c8', '#f2c94c'][k], side: THREE.DoubleSide })); cl.position.set(-w / 2 + 0.6 + k * (w - 1.2) / 3, 1.55, d / 2 + 0.76); cl.castShadow = true; g.add(cl); } }
    for (let k = 0; k < 2; k++) { const p = new THREE.Group(); p.position.set(-w / 2 + 0.4 + k * 0.35, 0.16, d / 2 + 0.85); g.add(p); cyl(p, 0.12, 0.09, 0.22, [0, 0.11, 0], std({ color: '#9a5232' })); for (let q = 0; q < 5; q++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), M.leaf[q % 3]); l.position.set(rr(-0.08, 0.08), 0.3 + rr(0, 0.15), rr(-0.08, 0.08)); l.castShadow = true; p.add(l); } }
    SWAP.push({ g, asset: 'rumah_kampung', sx: w / 6.4, sz: d / 5.6, wall: wallC, roof: roofC, w, d, floors: o.floors || 1, tripo: o.tripo, hero: o.hero, house: true });
    if (o.hero) (globalThis.HERO_SLOTS = globalThis.HERO_SLOTS || {})[o.hero] = g;   // used by a scene: rebuilt by gjhouse.js (working door/gate)
    if (!o.hero) { const toW = (lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];
      const bushes = ['semak_1', 'semak_2_bunga', 'semak_3_bunga', 'pot_bunga'];
      for (let k = 0; k < 2; k++) { const [wx, wz] = toW(rr(-w / 2, w / 2), d / 2 + 1.75); VEG.push([bushes[(R() * 4) | 0], wx, wz, R() * 6, rr(0.7, 1.1)]); }
      if (R() > 0.55) { const [wx, wz] = toW(0, d / 2 + 1.7); VEG.push(['pagar_tanaman', wx, wz, ry, w / 3.6]); }
      if (R() > 0.75) { const [wx, wz] = toW(rr(-w / 2, w / 2), -d / 2 - 1.6); VEG.push([['pohon_mangga_1', 'pohon_mangga_2', 'pohon_mangga_3', 'pohon_pisang', 'pohon_kelapa_1'][(R() * 5) | 0], wx, wz, R() * 6, rr(0.8, 1.15)]); }
      for (const s2 of [-1, 1]) if (R() > 0.85) { const [wx, wz] = toW(s2 * (w / 2 + 0.5), 0); VEG.push([R() > 0.5 ? 'pohon_pisang' : 'semak_1', wx, wz, R() * 6, rr(0.8, 1.2)]); } }
    // footprint in world (rotated)
    const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)); take(x, z, (w + 0.2) * c + (d + 1.4) * s, (w + 0.2) * s + (d + 1.4) * c);
    return g;
  }
  const facing = (x, z) => {   // rotate a house so its front faces the nearest road
    const cand = [[Math.abs(x), x > 0 ? -Math.PI / 2 : Math.PI / 2], [Math.abs(z - Z(820)), z > Z(820) ? Math.PI : 0], [Math.abs(z - Z(1460)), z > Z(1460) ? Math.PI : 0]];
    cand.sort((a, b) => a[0] - b[0]); return cand[0][1];
  };
  // ---------- named places ----------
  // 1 Masjid
  { const g = new THREE.Group(); g.position.set(X(530), 0, Z(240)); env.add(g); const wm = wall('#efe8d6');
    box(g, [9, 3.6, 6.5], [0, 1.8, 0], wm); const d = new THREE.Mesh(new THREE.SphereGeometry(2.4, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#3d8a63', metalness: 0.3, roughness: 0.4 })); d.position.y = 3.6; d.castShadow = true; g.add(d);
    cyl(g, 0.4, 0.45, 11, [4.0, 5.5, -2.5], wm); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 12), std({ color: '#3d8a63' })); cap.position.set(4.0, 11.7, -2.5); g.add(cap);
    box(g, [3, 2.4, 0.2], [0, 1.2, 3.3], M.wood); take(X(530), Z(240), 10, 8); }
  // 2 Lapangan voli with a jemuran net
  { const g = new THREE.Group(); g.position.set(X(1100), 0, Z(235)); env.add(g); plane(g, 11, 6.6, [0, 0.01, 0], std({ color: '#c9a45a', roughness: 1 }), [-Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) cyl(g, 0.05, 0.05, 2.5, [0, 1.25, s * 3.2], M.iron); tube(g, [V(0, 2.3, -3.2), V(0, 2.15, 0), V(0, 2.3, 3.2)], 0.008, M.iron);
    for (let k = 0; k < 9; k++) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), std({ color: ['#e04b4b', '#3b77c8', '#f2c94c', '#f2f2ea', '#7b4fa8'][k % 5], side: THREE.DoubleSide })); cl.position.set(0, 1.85, -2.6 + k * 0.65); cl.rotation.y = Math.PI / 2; cl.castShadow = true; g.add(cl); }
    take(X(1100), Z(235), 11.5, 7); }
  // 3 SD Nusa Indah
  house(X(1415), Z(230), 8, 5.6, Math.PI, { wall: '#f2e3c6', roof: '#c0533e', noFence: true });
  { const t = signTex(512, 128, '#2e7d4f', '#fff', 'SD NUSA INDAH', 'KAMPUNG GAJELU'); box(env, [3, 0.7, 0.06], [X(1415), 3.1, Z(230) + 3.6], std({ map: t })); }
  // 4 Rumah Budi + kolam lele
  house(X(500), Z(510), 7, 5.6, facing(X(500), Z(510)), { wall: '#a9cdb9', hero: 'budi' });   // hero house: procedural replica of the Tripo rumah_budi (gjhouse.js buildBudiHouse)
  { const p = new THREE.Mesh(new THREE.CircleGeometry(1, 32), std({ color: '#3e6f7f', roughness: 0.05, metalness: 0.2, envMapIntensity: 1.5 })); p.rotation.x = -Math.PI / 2; p.scale.set(2.6, 1.4, 1); p.position.set(X(500), 0.02, Z(660)); env.add(p);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 32), M.concrete); rim.rotation.x = -Math.PI / 2; rim.scale.set(2.6, 1.4, 1); rim.position.set(X(500), 0.04, Z(660)); env.add(rim); take(X(500), Z(660), 5.6, 3.2); }
  // 5 Rumah Reyhan with 9 TV antennas
  { const g = house(X(1065), Z(520), 8, 6.3, facing(X(1065), Z(520)), { wall: '#e8b9aa' });
    for (let k = 0; k < 9; k++) { const ax = -3 + k * 0.75; cyl(g, 0.015, 0.015, 1.8, [ax, 4.4, -1.2 + (k % 2) * 0.6], M.iron); for (let q = 0; q < 4; q++) box(g, [0.55 - q * 0.1, 0.015, 0.015], [ax, 4.8 + q * 0.12, -1.2 + (k % 2) * 0.6], M.iron, [0, k * 0.4, 0]); } }
  // 6 Rumah Adit, 2 floors + telescope
  { const g = house(X(1380), Z(550), 9.1, 7.7, facing(X(1380), Z(550)), { wall: '#b8c8de', floors: 2 });
    const tel = new THREE.Group(); tel.position.set(2.5, 6.4, -0.5); g.add(tel); cyl(tel, 0.02, 0.02, 0.8, [0, -0.3, 0], M.iron); cyl(tel, 0.09, 0.12, 0.9, [0, 0.15, 0.2], std({ color: '#ddd', metalness: 0.6, roughness: 0.3 }), [1.1, 0, 0]); }
  // 7 Pos Ronda (markas rahasia) + kentongan raksasa
  { const g = new THREE.Group(); g.position.set(X(945), 0, Z(940)); g.rotation.y = Math.PI / 2 + 0.05; env.add(g);
    for (const [x, z] of [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45]]) box(g, [0.1, 2.75, 0.1], [x, 1.375, z], M.woodDark);
    for (let k = 0; k < 9; k++) box(g, [1.6, 0.04, 0.1], [0, 0.48, -0.45 + k * 0.112], M.wood);
    const rm = tile('#9a4a2a'); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.75), rm); r.position.set(0, 2.85, s * 0.27); r.rotation.x = -s * 0.5; r.castShadow = true; g.add(r); }
    box(g, [0.6, 0.2, 0.03], [0, 2.55, 0.5], std({ map: signTex(300, 100, '#f2ead8', '#3a2a1a', 'POS RONDA', '') }));
    box(g, [0.25, 0.08, 0.15], [-0.4, 0.55, 0.1], std({ color: '#2b2b2b', roughness: 0.4 })); take(X(945), Z(940), 2.6, 2.2); SWAP.push({ g, asset: 'pos_ronda' }); }
  { const g = new THREE.Group(); g.position.set(X(1051), 0, Z(925)); env.add(g); box(g, [0.12, 3.6, 0.12], [-0.5, 1.8, 0], M.woodDark); box(g, [0.12, 3.6, 0.12], [0.5, 1.8, 0], M.woodDark); box(g, [1.2, 0.12, 0.12], [0, 3.55, 0], M.woodDark);
    const k = cyl(g, 0.35, 0.35, 2.4, [0, 2.1, 0], M.wood, [0, 0, 0], 16); box(g, [0.08, 1.6, 0.12], [0, 2.1, 0.33], std({ color: '#2a1a10' })); take(X(1051), Z(925), 1.4, 0.8); }
  // 8 Rumah Pak RT + patung peluit raksasa (3 m)
  house(X(1300), Z(1010), 10.5, 7.7, facing(X(1300), Z(1010)), { wall: '#efd9b4', roof: '#b0532f', tripo: 'rumah_pak_rt' });
  { const g = new THREE.Group(); g.position.set(11.0, 0, -12.3); g.rotation.y = -0.6; env.add(g); const silver = std({ color: '#cfd6d8', metalness: 0.85, roughness: 0.25, envMapIntensity: 1.3 });
    box(g, [1.6, 0.9, 1.6], [0, 0.45, 0], M.concrete); const body = cyl(g, 0.9, 0.9, 0.9, [0, 1.9, 0], silver, [Math.PI / 2, 0, 0], 28); box(g, [1.4, 0.6, 0.85], [1.2, 2.05, 0], silver, [0, 0, 0], 0.15);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 16), silver); ring.position.set(-0.75, 2.55, 0); ring.castShadow = true; g.add(ring);
    box(g, [1.4, 0.35, 0.04], [0, 0.55, 0.82], std({ map: signTex(400, 100, '#3a2a1a', '#f2c230', 'PELOPOR HIHUU', 'BERDIRI SEJAK 2010') })); take(11.0, -12.3, 3.4, 2.4); SWAP.push({ g, asset: 'patung_peluit' }); }
  // 9 + 10 Rumah Satria + Warung Mak Wati (facing Gang Mawar), warung on the main-road side
  house(X(520), Z(1015), 9.8, 8, 0 + Math.PI, { wall: '#f2d38a', roof: '#a4492b', hero: 'satria' });   // hero house (Satria walks out of its door in ep1)
  { const g = new THREE.Group(); g.position.set(X(665), 0, Z(1065)); g.rotation.y = Math.PI / 2; env.add(g);
    box(g, [3.0, 2.6, 2.4], [0, 1.3, -0.4], wall('#cfe0c3')); box(g, [3.3, 0.06, 1.4], [0, 2.45, 1.2], tile('#8e3f27'), [0.25, 0, 0]);
    box(g, [2.6, 0.85, 0.5], [0, 0.6, 1.0], std({ color: '#5b8bc0', roughness: 0.5 }), [0, 0, 0], 0.02);
    box(g, [2.8, 0.5, 0.05], [0, 2.2, 0.82], std({ map: signTex(560, 120, '#f4d03f', '#b2271f', 'WARUNG MAK WATI', 'KOPI • GORENGAN • ES TEH') }));
    for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.02), std({ color: new THREE.Color().setHSL(R(), 0.7, 0.55) })); s.position.set(-1.1 + k * 0.24, 1.75 - (k % 2) * 0.06, 1.2); s.castShadow = true; g.add(s); }
    take(X(665), Z(1065), 3.4, 3.4); SWAP.push({ g, asset: 'warung_mak_wati' }); }
  // 11 Toko Kelontong "Serba Ada", 12 Bengkel Spesialis Standar, 13 Pangkalan Ojek
  { const g = house(X(1040), Z(1255), 6.3, 5.2, facing(X(1040), Z(1255)), { wall: '#c4c09a', noFence: true });
    box(g, [4.5, 0.6, 0.05], [0, 2.25, 2.25], std({ map: signTex(600, 120, '#2d63c8', '#fff', 'TOKO SERBA ADA', 'kecuali yang dicari') })); }
  { const g = new THREE.Group(); g.position.set(X(960), 0, Z(1385)); g.rotation.y = -Math.PI / 2; env.add(g);
    box(g, [6, 3, 3], [0, 1.5, -1.2], wall('#9aa3ab')); box(g, [6.4, 0.06, 2.2], [0, 2.9, 0.9], zincish(), [0.2, 0, 0]);
    box(g, [4.6, 0.6, 0.05], [0, 2.4, 0.32], std({ map: signTex(600, 120, '#e2a32b', '#1b1b1b', 'BENGKEL SPESIALIS STANDAR', 'cuma bisa benerin standar') }));
    for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 18), std({ color: '#111', roughness: 0.9 })); t.position.set(-2.4 + k * 0.25, 0.3 + k * 0.18, 0.4); t.rotation.x = Math.PI / 2; t.castShadow = true; g.add(t); }
    take(X(960), Z(1385), 3.6, 6.6); SWAP.push({ g, asset: 'bengkel_standar' }); }
  function zincish() { return std({ color: '#8d969c', roughness: 0.5, metalness: 0.5, side: THREE.DoubleSide }); }
  { const g = house(X(510), Z(1305), 7.7, 6, facing(X(510), Z(1305)), { wall: '#d9c8a6', noFence: true });
    box(g, [3.6, 0.5, 0.05], [0, 2.25, 3.3], std({ map: signTex(560, 110, '#2e7d4f', '#fff', 'OJEK PENGKOLAN', 'standar diikat rafia') })); }
  // 14 Pohon mangga keramat (with plastic mangoes + sign)
  { const t = new THREE.Group(); t.position.set(X(470), 0, Z(1640)); env.add(t); cyl(t, 0.25, 0.4, 3, [0, 1.5, 0], std({ color: '#5a3f2a' }));
    for (let k = 0; k < 14; k++) { const g2 = new THREE.IcosahedronGeometry(rr(1.1, 1.6), 1); const m = new THREE.Mesh(g2, M.leaf[k % 3]); m.position.set(rr(-1.6, 1.6), rr(3.2, 4.8), rr(-1.6, 1.6)); m.castShadow = true; t.add(m); }
    for (let k = 0; k < 14; k++) { const mg = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), std({ color: '#f2c230', roughness: 0.3 })); mg.position.set(rr(-1.8, 1.8), rr(2.6, 3.4), rr(-1.8, 1.8)); mg.scale.y = 1.3; t.add(mg); }
    box(t, [1.3, 0.5, 0.04], [0, 1.4, 0.45], std({ map: signTex(400, 150, '#fff', '#b2271f', 'DILARANG NGAMBIL', 'MANGGA! - PAK RT') })); take(X(470), Z(1640), 4.5, 4.5); }
  // 15 Rumah kosong "angker" (grey, tilted, boarded)
  { const g = house(X(1270), Z(1680), 8.4, 7, facing(X(1270), Z(1680)) + 0.07, { wall: '#9a9a9a', roof: '#5a5a5a', hero: globalThis.EP3 ? 'amba' : undefined });   // ep3: rumah Pak Amba (gjbakso.js buildAmbaHouse)
    for (let k = 0; k < 3; k++) box(g, [1.0, 0.1, 0.04], [2.2, 1.2 + k * 0.25, 3.15], M.wood, [0, 0, rr(-0.4, 0.4)]); }
  // 16 Kandang ayam "Alarm RT"
  { const g = new THREE.Group(); g.position.set(X(1015), 0, Z(1630)); env.add(g); box(g, [2.4, 1.3, 1.6], [0, 0.65, 0], M.wood);
    for (let k = 0; k < 9; k++) box(g, [0.02, 1.2, 0.02], [-1.1 + k * 0.27, 0.6, 0.81], M.iron);
    box(g, [2.8, 0.05, 2.0], [0, 1.35, 0], tile('#8e3f27'), [0.1, 0, 0]); take(X(1015), Z(1630), 3, 2.4); }
  // 17 Lapangan badminton (chalk lines)
  { const g = new THREE.Group(); g.position.set(X(520), 0, Z(1880)); env.add(g); plane(g, 9.8, 4.9, [0, 0.01, 0], std({ color: '#7aa64a', roughness: 1 }), [-Math.PI / 2, 0, 0]);
    for (const [w, d, x, z] of [[9.4, 0.06, 0, -2.2], [9.4, 0.06, 0, 2.2], [0.06, 4.4, -4.7, 0], [0.06, 4.4, 4.7, 0], [0.06, 4.4, 0, 0]]) plane(g, w, d, [x, 0.02, z], std({ color: '#f4f0e6' }), [-Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) cyl(g, 0.03, 0.03, 1.6, [0, 0.8, s * 2.3], M.iron); take(X(520), Z(1880), 10, 5.4); }
  // 18 Gerobak Bakso Mang Udin
  { const g = new THREE.Group(); g.position.set(X(1010), 0, Z(1790)); g.rotation.y = -0.4; env.add(g); const blue = std({ color: '#2c6db5', roughness: 0.45 });
    box(g, [1.2, 0.55, 0.55], [0, 0.65, 0], blue, [0, 0, 0], 0.02); box(g, [1.28, 0.03, 0.66], [0, 1.62, 0], std({ color: '#d8452f' })); for (const s of [-1, 1]) cyl(g, 0.012, 0.012, 0.7, [s * 0.6, 1.27, 0.26], M.iron);
    box(g, [1.1, 0.22, 0.03], [0, 0.66, 0.29], std({ map: signTex(440, 90, '#ffd23f', '#c0261c', 'BAKSO MANG UDIN', '') }));
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20), std({ color: '#111' })); w.position.set(s * 0.42, 0.17, 0.3); g.add(w); } take(X(1010), Z(1790), 1.8, 1.2); SWAP.push({ g, asset: 'gerobak_bakso' }); }
  // 19 Tiang listrik miring 45 derajat
  { const g = new THREE.Group(); g.position.set(X(700), 0, Z(1300)); g.rotation.set(0, 0.6, -0.6); env.add(g); cyl(g, 0.08, 0.11, 6.2, [0, 3.1, 0], M.concrete, [0, 0, 0], 10); box(g, [1.0, 0.07, 0.07], [0, 5.8, 0], M.iron); }
  // 20 River + bamboo bridge + sawah
  { const rv = new THREE.Mesh(new THREE.PlaneGeometry(140, 5.5), std({ color: '#5f9fb2', roughness: 0.08, metalness: 0.2, envMapIntensity: 1.4 })); rv.rotation.x = -Math.PI / 2; rv.position.set(0, -0.05, Z(2330)); env.add(rv);
    const bk = std({ color: '#7a6040', roughness: 1 }); box(env, [140, 0.4, 0.8], [0, -0.1, Z(2330) - 3.1], bk); box(env, [140, 0.4, 0.8], [0, -0.1, Z(2330) + 3.1], bk);
    const br = new THREE.Group(); br.position.set(X(620), 0.25, Z(2315)); env.add(br); for (let k = 0; k < 14; k++) cyl(br, 0.06, 0.06, 2.0, [-0.55 + (k % 7) * 0.18, 0, -3.2 + (k / 7 | 0) * 0.1 + k * 0.45], std({ color: '#b08a52' }), [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) tube(br, [V(s * 0.8, 0.8, -3.4), V(s * 0.8, 0.7, 0), V(s * 0.8, 0.85, 3.4)], 0.03, std({ color: '#b08a52' }));
    for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.9), std({ color: ['#a8cf6a', '#bcd97a', '#94c25a'][(r + c) % 3], roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(X(95 + c * 120), 0.01, Z(370 + r * 150)); env.add(p); take(p.position.x, p.position.z, 4, 5); }
  }
  // 21 Gudang tabung gas Pak Wowo (with gas cylinders outside)
  { const g = house(X(1380), Z(2110), 7, 4.9, facing(X(1380), Z(2110)), { wall: '#e2c3b0', noFence: true });
    for (let k = 0; k < 6; k++) cyl(g, 0.22, 0.22, 0.6, [-2.4 + k * 0.5, 0.46, 3.0], std({ color: ['#2e9a55', '#e8553a', '#3b77c8'][k % 3], roughness: 0.4 }), [0, 0, 0], 14); }
  // Gang Nyasar: spiral alley walls
  { const pts = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * Math.PI * 3.4, r = 4.2 - k / 80 * 3.0; pts.push(V(X(1400) + Math.cos(a) * r, 0, Z(1930) + Math.sin(a) * r)); }
    for (let k = 0; k < pts.length - 1; k += 1) { const a = pts[k], b = pts[k + 1], len = a.distanceTo(b); const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, len + 0.05), wall('#d8c7a8')); m.position.set((a.x + b.x) / 2, 0.9, (a.z + b.z) / 2); m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); m.castShadow = m.receiveShadow = true; env.add(m); }
    box(env, [1.6, 0.4, 0.05], [X(1400) - 4.4, 2.1, Z(1930)], std({ map: signTex(400, 100, '#2e7d4f', '#fff', 'GANG NYASAR', 'masuk = keluar') }), [0, Math.PI / 2, 0]); take(X(1400), Z(1930), 9, 9); }
  // ---------- filler houses: fill the free plots along the roads so it feels dense ----------
  const plots = [];
  for (let z = Z(140); z < Z(2170); z += 1.6) for (const side of [-1, 1]) for (const off of [6.9, 10.6, 14.3, 18.0, 21.7, 25.4, 29.0]) plots.push([side * off, z]);
  for (const zr of [Z(820), Z(1460)]) for (let x = X(320); x < X(1520); x += 1.6) for (const side of [-1, 1]) for (const off of [6.0, 9.8, 13.6]) plots.push([x, zr + side * off]);
  for (let k = plots.length - 1; k > 0; k--) { const j = (R() * (k + 1)) | 0; [plots[k], plots[j]] = [plots[j], plots[k]]; }
  let placed = 0; window._dbg = []; window._free = free; window._plotsArr = plots.slice(); window._occ0 = occ.slice();
  for (const [x, z] of plots) { if (x < -18.4 || x > 30) continue;
    for (const [w, d] of [[rr(6.5, 8), rr(5, 6.2)], [rr(5, 6), rr(4.4, 5.2)], [rr(4, 4.6), rr(3.8, 4.2)]]) { const ry = facing(x, z), c = Math.abs(Math.cos(ry)), s2 = Math.abs(Math.sin(ry));
      const fw = (w + 0.2) * c + (d + 1.4) * s2, fd = (w + 0.2) * s2 + (d + 1.4) * c; if (window._dbg.length < 12) window._dbg.push([x.toFixed(1), z.toFixed(1), fw.toFixed(1), fd.toFixed(1), occ.filter(([a, b, c, e]) => x + (fw + 0.1) / 2 > a && x - (fw + 0.1) / 2 < c && z + (fd + 0.1) / 2 > b && z - (fd + 0.1) / 2 < e).map((r) => r.map((v) => v.toFixed(0)).join(',')).join(' ; ')]);
      if (free(x, z, fw + 0.1, fd + 0.1)) { house(x, z, w, d, ry, R() > 0.82 ? { floors: 2 } : {}); placed++; break; } } }
  // outer neighbourhood blocks: rows of houses packed around the core so every view shows roofs
  for (let z = -62; z < 56; z += 7.0) for (let x = -18; x < 50; x += 7.4) {
    const jx = x + rr(-0.6, 0.6), jz = z + rr(-0.5, 0.5); if (Math.abs(jz - Z(2330)) < 4.5) continue;            // keep the river clear
    if (jx > -18.5 && jx < 30 && jz > -44 && jz < 32) continue;                                                         // core already handled
    const w = rr(5.6, 7.2), d = rr(4.8, 6.0), ry = [0, Math.PI, Math.PI / 2, -Math.PI / 2][(R() * 4) | 0];
    const c = Math.abs(Math.cos(ry)), s2 = Math.abs(Math.sin(ry)), fw = (w + 0.2) * c + (d + 1.4) * s2, fd = (w + 0.2) * s2 + (d + 1.4) * c;
    if (free(jx, jz, fw, fd)) { house(jx, jz, w, d, ry, R() > 0.85 ? { floors: 2, noFence: R() > 0.5 } : { noFence: R() > 0.4 }); placed++; }
  }
  window._filler = placed; window._plots = plots.length; window._occAtFill = occ.length;
  // ---------- poles + cables along the main road, trees, palms ----------
  const cable = std({ color: '#141414', roughness: 0.6 }); const poles = [];
  for (let z = Z(200); z < Z(2200); z += 11) { const x = -2.7; const g = new THREE.Group(); g.position.set(x, 0, z); env.add(g); cyl(g, 0.07, 0.1, 6, [0, 3, 0], M.concrete, [0, 0, 0], 8); box(g, [1.0, 0.07, 0.07], [0, 5.6, 0], M.iron, [0, Math.PI / 2, 0]); poles.push(V(x, 6.6, z)); SWAP.push({ g, asset: 'tiang_listrik', ry: Math.PI / 2 }); }
  for (let k = 0; k < 3; k++) { const pts = []; poles.forEach((p, i) => { pts.push(V(p.x, p.y - k * 0.12, p.z)); if (i < poles.length - 1) pts.push(V(p.x, p.y - k * 0.12 - 0.55, (p.z + poles[i + 1].z) / 2)); }); tube(env, pts, 0.01, cable); }
  const tree = (x, z, s) => { if (!free(x, z, 2, 2)) return; const t = new THREE.Group(); t.position.set(x, 0, z); env.add(t); cyl(t, 0.09 * s, 0.14 * s, 2.2 * s, [0, 1.1 * s, 0], std({ color: '#5a3f2a' }));
    for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(0.5, 0.85) * s, 1), M.leaf[k % 3]); m.position.set(rr(-0.8, 0.8) * s, (2.4 + rr(0, 1)) * s, rr(-0.7, 0.7) * s); m.castShadow = true; t.add(m); } take(x, z, 1.5, 1.5); };
  const palm = (x, z) => { if (!free(x, z, 1.5, 1.5)) return; const t = new THREE.Group(); t.position.set(x, 0, z); env.add(t); tube(t, [V(0, 0, 0), V(0.3, 3, 0), V(0.7, 6, 0.2)], 0.12, std({ color: '#7a6448' }));
    for (let k = 0; k < 8; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 2.4, 1, 4), std({ color: '#4f7a33', side: THREE.DoubleSide })); l.geometry.translate(0, 1.2, 0); const p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.5 * Math.pow(p.getY(i) / 2.4, 2)); l.geometry.computeVertexNormals(); l.position.set(0.7, 6, 0.2); l.rotation.set(1.3, k * 0.8, 0); l.castShadow = true; t.add(l); } take(x, z, 1, 1); };
  const TREES = ['pohon_mangga_1', 'pohon_mangga_2', 'pohon_mangga_3'];
  for (let k = 0; k < 160; k++) { const x = rr(-30, 34), z = rr(-46, 38); if (free(x, z, 2.6, 2.6)) { VEG.push([TREES[(R() * 3) | 0], x, z, R() * 6, rr(0.85, 1.3)]); take(x, z, 1.4, 1.4); } }
  for (let k = 0; k < 35; k++) { const x = rr(-30, 34), z = rr(-46, 38); if (free(x, z, 1.4, 1.4)) { VEG.push([R() > 0.5 ? 'pohon_kelapa_1' : 'pohon_kelapa_2', x, z, R() * 6, rr(0.85, 1.2)]); take(x, z, 0.8, 0.8); } }
  for (let k = 0; k < 120; k++) { const x = rr(-30, 34), z = rr(-46, 38); if (free(x, z, 1.0, 1.0)) VEG.push([['semak_1', 'semak_2_bunga', 'semak_3_bunga', 'pohon_pisang'][(R() * 4) | 0], x, z, R() * 6, rr(0.8, 1.3)]); }
  // grass carpet: thousands of tufts everywhere that is not road / building
  for (let k = 0; k < 5500; k++) { const x = rr(-40, 44), z = rr(-50, 42); if (free(x, z, 0.3, 0.3)) VEG.push(['rumput', x, z, R() * 6, rr(0.8, 1.8)]); }
  // far ring of houses + palms for the skyline
  for (let a = 0; a < Math.PI * 2; a += 0.12) { const r = rr(72, 85), x = Math.cos(a) * r, z = Math.sin(a) * r, h = rr(2.4, 3.4); box(env, [rr(5, 7), h, 5], [x, h / 2, z], wall(WALLS[(R() * WALLS.length) | 0]), [0, -a, 0]); }
  // ---------- focus helper: keep the sun shadow map sharp around the current shot ----------

  // ================= SKY + SUN (warm sore) =================
  const SUN_DIR = new THREE.Vector3(0.72, 0.58, 0.4).normalize();       // low afternoon sun from the side: long shadows fall to the right, visible from the front
  {
    const g = new THREE.SphereGeometry(90, 32, 16);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN_DIR } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 sun; varying vec3 p;
        void main(){ float h = clamp(p.y, -0.1, 1.);
          vec3 top = vec3(.42,.52,.78), mid = vec3(.96,.74,.54), low = vec3(1.,.82,.62);   // warm orange sore sky (Irav: hawa oranye ala Kacaurus), sun disc kept soft   // softer sore sky (29 Nov: less orange glare, Kacaurus/English refs)
          vec3 c = mix(low, mid, smoothstep(0., .12, h)); c = mix(c, top, smoothstep(.12, .7, h));
          float s = max(dot(p, sun), 0.); c += vec3(1.,.8,.6) * (pow(s, 6.) * .22 + pow(s, 200.) * .8);
          gl_FragColor = vec4(c, 1.); }` });
    scene.add(new THREE.Mesh(g, m));
    // a few soft clouds catching the warm light
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(rr(2, 4), 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd9b8', fog: false, transparent: true, opacity: 0.55 }));
      c.scale.set(rr(2, 3.5), 0.45, 1); c.position.set(rr(-40, 40), rr(18, 30), rr(-70, -50)); scene.add(c); }
  }
  const sun = new THREE.DirectionalLight('#ffbb7a', 3.5);   // was #ffb46e x5.0: too orange / too bright vs refs
  sun.position.copy(SUN_DIR).multiplyScalar(14); sun.target.position.set(0, 0, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 40 }); sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3; sun.shadow.blurSamples = 10;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#c7b6e2', '#b07848', 0.95));       // lavender sky fill, warm ground bounce (Kacaurus-style soft ambient)
  const rim = new THREE.DirectionalLight('#a9b4ff', 0.7); rim.position.set(2.5, 4, -7); scene.add(rim);   // strong cool back rim: outlines heads, shoulders, arms
const rim2 = new THREE.DirectionalLight('#ffd6b0', 0.3); rim2.position.set(-6, 2.5, -4); scene.add(rim2);
  // env map from the same sky for reflections / IBL
  { const es = new THREE.Scene(); const g = new THREE.SphereGeometry(10, 32, 16);
    es.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { sun: { value: SUN_DIR } }, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 sun; varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.55,.42,.3), vec3(1.,.78,.55), smoothstep(-.3, .05, h)); c = mix(c, vec3(.45,.6,.85), smoothstep(.1, .8, h)); c += vec3(1.,.75,.45) * pow(max(dot(p, sun), 0.), 30.) * 4.; gl_FragColor = vec4(c, 1.); }' })));
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.5; pm.dispose(); }
  const focus = (x, z, r = 12) => { sun.target.position.set(x, 0, z); sun.position.copy(SUN_DIR).multiplyScalar(30).add(V(x, 0, z));
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 80 }); sun.shadow.camera.updateProjectionMatrix(); sun.target.updateMatrixWorld(); };
  return { env, sun, focus, X, Z, S, SWAP, VEG, free, take };
}
