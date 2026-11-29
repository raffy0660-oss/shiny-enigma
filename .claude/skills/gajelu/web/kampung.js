// Kampung set, warm late afternoon: narrow village road, houses with clay-tile roofs, teras, fences, gang alleys,
// pos ronda, poles + cables, trees, laundry, warung. Sun = one shadow-casting DirectionalLight; sky = gradient + env map.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function buildKampung(scene, renderer, opt = {}) {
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
  M.road = std({ map: T(canvas(1024, 512, (g, w, h) => { g.fillStyle = '#8a8378'; g.fillRect(0, 0, w, h); noise(g, w, h, 50000, 0.45, ['#5f5a52', '#99938a', '#6d675e']);
      for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '60,58,54' : '120,115,105'},.45)`; g.fillRect(R() * w, R() * h, rr(60, 200), rr(40, 120)); }
      g.strokeStyle = 'rgba(40,36,30,.6)'; g.lineWidth = 1.5; for (let i = 0; i < 10; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rr(-25, 25); y += rr(-25, 25); g.lineTo(x, y); } g.stroke(); }
      for (let x = 0; x < w; x += 256) { g.fillStyle = 'rgba(50,45,40,.5)'; g.fillRect(x, 0, 3, h); }        // concrete slab joints
      blotch(g, w, h, 8, 30, 90, 'rgba(70,60,45,A)', 0.35); }), [5, 1]), roughness: 0.92 });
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

  // ================= GROUND =================
  const ROAD_Z0 = -0.35, ROAD_Z1 = 2.75;
  plane(env, 60, 40, [0, -0.002, 0], M.dirt, [-Math.PI / 2, 0, 0]);
  plane(env, 60, ROAD_Z1 - ROAD_Z0, [0, 0.004, (ROAD_Z0 + ROAD_Z1) / 2], M.road, [-Math.PI / 2, 0, 0]);
  for (const z of [ROAD_Z0 - 0.12, ROAD_Z1 + 0.12]) { box(env, [60, 0.05, 0.24], [0, -0.02, z], M.gutter); box(env, [60, 0.12, 0.04], [0, 0.03, z + (z < 0 ? -0.13 : 0.13)], M.concrete); }
  // grass tufts along the verges (instanced blades)
  { const g = new THREE.ConeGeometry(0.03, 0.18, 3), N = 900, im = new THREE.InstancedMesh(g, M.grass, N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < N; i++) { const z = R() > 0.5 ? rr(-1.3, -0.55) : rr(2.95, 3.6), x = rr(-10, 10); q.setFromEuler(new THREE.Euler(rr(-0.3, 0.3), R() * 6, rr(-0.3, 0.3))); const s = rr(0.6, 1.4);
      m4.compose(V(x, 0.07 * s, z), q, V(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(rr(0.2, 0.28), rr(0.4, 0.6), rr(0.28, 0.42))); }
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.receiveShadow = true; env.add(im); }

  // ================= HOUSES (row behind the verge, gang alleys between) =================
  const HOUSES = [
    { x: -7.1, w: 3.0, wall: '#d9c8a6', roof: '#a4492b' }, { x: -3.6, w: 3.2, wall: '#a9cdb9', roof: '#8e3f27', warung: true },
    { x: 0.2, w: 3.4, wall: '#efd9b4', roof: '#b0532f' }, { x: 3.9, w: 3.0, wall: '#e8b9aa', roof: '#96432a' }, { x: 7.3, w: 3.0, wall: '#b8c8de', roof: '#a14a2c' },
  ];
  const FZ = -1.75, HZ = -3.1;      // fence line, house front wall
  for (const h of HOUSES) {
    const g = new THREE.Group(); g.position.set(h.x, 0, 0); env.add(g);
    const W = h.w, wm = wall(h.wall);
    box(g, [W, 2.7, 3.2], [0, 1.35, HZ - 1.6], wm);                                            // body
    box(g, [W, 0.16, 1.4], [0, 0.08, HZ + 0.7], M.floor);                                      // teras floor
    box(g, [W + 0.02, 0.18, 0.04], [0, 0.09, HZ + 1.41], M.concrete);
    for (const s of [-1, 1]) box(g, [0.16, 2.5, 0.16], [s * (W / 2 - 0.15), 1.25, HZ + 1.3], wall(shade(h.wall, -10)));   // teras columns
    // roof: two clay-tile slopes + ridge, eaves over the teras
    const roofM = tile(h.roof);
    const slope = (sgn) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 0.06, 2.9), roofM); m.position.set(0, 3.25, HZ + 0.15 - 1.6 + sgn * 1.0); m.rotation.x = sgn * 0.62; m.castShadow = m.receiveShadow = true; g.add(m); };
    slope(1); slope(-1);
    box(g, [W + 0.55, 0.12, 0.16], [0, 3.95, HZ - 1.45], std({ color: shade(h.roof, -30) }));
    box(g, [W + 0.4, 0.06, 1.7], [0, 2.62, HZ + 0.6], roofM, [0.22, 0, 0]);                   // teras awning
    // door + windows with wooden frames
    box(g, [0.85, 1.95, 0.06], [-W * 0.18, 0.98, HZ + 0.03], M.wood);
    box(g, [0.06, 0.06, 0.04], [-W * 0.18 + 0.33, 1.0, HZ + 0.08], std({ color: '#c9a64a', metalness: 0.8, roughness: 0.3 }));
    for (const wx of [W * 0.2, W * 0.36]) { if (wx > W / 2 - 0.25) continue; box(g, [0.62, 0.95, 0.05], [wx, 1.35, HZ + 0.02], M.glass); box(g, [0.7, 0.06, 0.08], [wx, 1.86, HZ + 0.04], M.wood); box(g, [0.7, 0.06, 0.08], [wx, 0.84, HZ + 0.04], M.wood); box(g, [0.04, 1.0, 0.08], [wx, 1.35, HZ + 0.05], M.wood); }
    box(g, [0.5, 0.18, 0.05], [-W * 0.18, 2.12, HZ + 0.03], std({ color: '#f1e6cf' }));     // ventilation block
    // low fence + gate
    for (let x = -W / 2 + 0.1; x < W / 2; x += 0.12) box(g, [0.025, 0.85, 0.025], [x, 0.5, FZ], M.iron);
    box(g, [W - 0.05, 0.05, 0.05], [0, 0.9, FZ], M.iron); box(g, [W - 0.05, 0.05, 0.05], [0, 0.2, FZ], M.iron);
    for (const s of [-1, 1]) box(g, [0.22, 1.0, 0.22], [s * (W / 2 - 0.11), 0.5, FZ], M.concrete);
    box(g, [W, 0.12, HZ + 1.41 - FZ < 0 ? 1.35 : 1.35], [0, 0.01, FZ - 0.68], M.concrete);
    // props on the teras
    const chairC = ['#c73a32', '#2d72c8', '#2e9a55'][(R() * 3) | 0];
    for (let k = 0; k < 2; k++) { const c = new THREE.Group(); c.position.set(W * 0.18 + k * 0.45, 0.16, HZ + 0.75); c.rotation.y = rr(-0.4, 0.4); g.add(c); const m = std({ color: chairC, roughness: 0.45 });
      box(c, [0.36, 0.03, 0.36], [0, 0.42, 0], m, [0, 0, 0], 0.01); box(c, [0.36, 0.32, 0.03], [0, 0.6, -0.17], m, [-0.12, 0, 0], 0.01); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(c, 0.015, 0.02, 0.42, [a * 0.15, 0.21, b * 0.15], m); }
    for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.position.set(-W / 2 + 0.35 + k * 0.32, 0.16, HZ + 1.25); g.add(p); cyl(p, 0.12, 0.09, 0.22, [0, 0.11, 0], std({ color: '#9a5232' }));
      for (let j = 0; j < 6; j++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(0.07, 0.13), 0), M.leaf[j % 3]); l.position.set(rr(-0.08, 0.08), 0.28 + rr(0, 0.18), rr(-0.08, 0.08)); l.castShadow = true; p.add(l); } }
    // bird cage hanging from the awning, laundry line on some houses
    if (R() > 0.4) { const cg = cyl(g, 0.13, 0.13, 0.3, [W * 0.32, 2.05, HZ + 1.15], std({ color: '#d8c49a', roughness: 0.6 }), [0, 0, 0], 10); cyl(g, 0.004, 0.004, 0.35, [W * 0.32, 2.35, HZ + 1.15], M.iron); }
    if (R() > 0.45) { const pts = [V(-W / 2 + 0.15, 1.9, HZ + 1.3), V(0, 1.78, HZ + 1.32), V(W / 2 - 0.15, 1.9, HZ + 1.3)]; tube(g, pts, 0.005, M.iron);
      const cols = ['#e04b4b', '#f2f2ea', '#3b77c8', '#f2c94c', '#7b4fa8']; for (let k = 0; k < 4; k++) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(rr(0.3, 0.45), rr(0.35, 0.55), 4, 4), std({ color: cols[(R() * cols.length) | 0], side: THREE.DoubleSide, roughness: 0.9 }));
        cl.position.set(-W / 2 + 0.5 + k * (W - 1) / 3, 1.55, HZ + 1.31); cl.rotation.y = rr(-0.2, 0.2); cl.castShadow = true; g.add(cl); } }
    if (h.warung) {   // small warung with a banner and snacks hanging
      box(g, [1.3, 0.85, 0.5], [W * 0.15, 0.6, HZ + 1.0], std({ color: '#5b8bc0', roughness: 0.5 }), [0, 0, 0], 0.02);
      const t = signTex(560, 120, '#f4d03f', '#b2271f', 'WARUNG MAK WATI', 'KOPI • GORENGAN • ES TEH');
      plane(g, 1.9, 0.4, [0, 2.28, HZ + 1.42], std({ map: t, roughness: 0.7 }));
      for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.02), std({ color: new THREE.Color().setHSL(R(), 0.7, 0.55), roughness: 0.4 })); s.position.set(-0.3 + k * 0.1 + W * 0.15, 1.85 - (k % 2) * 0.06, HZ + 1.25); s.castShadow = true; g.add(s); }
    }
  }
  // gang mouths: darker alley floor + a little gate arch "GANG MAWAR"
  for (const x of [-5.35, -1.85, 2.05, 5.6]) { plane(env, 0.6, 3, [x, 0.006, -2.5], M.concrete, [-Math.PI / 2, 0, 0]); }
  {
    const x = 2.05; for (const s of [-1, 1]) box(env, [0.12, 2.4, 0.12], [x + s * 0.4, 1.2, FZ + 0.1], M.iron);
    const t = signTex(420, 90, '#2e7d4f', '#ffffff', 'GANG MAWAR', 'RT 03 / RW 05'); box(env, [1.0, 0.25, 0.05], [x, 2.35, FZ + 0.1], std({ map: t }));
  }

  // ================= POS RONDA (wooden hut on stilts with a kentongan) =================
  {
    const g = new THREE.Group(); g.position.set(-1.6, 0, -1.05); g.rotation.y = 0.12; env.add(g);
    for (const [x, z] of [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45]]) box(g, [0.1, 2.75, 0.1], [x, 1.375, z], M.woodDark);
    for (let k = 0; k < 9; k++) box(g, [1.6, 0.04, 0.1], [0, 0.48, -0.45 + k * 0.112], M.wood);
    const roofM = tile('#9a4a2a');
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.75), roofM); r1.position.set(0, 2.85, -0.27); r1.rotation.x = 0.5; r1.castShadow = true; g.add(r1);
    const r2 = r1.clone(); r2.position.z = 0.27; r2.rotation.x = -0.5; g.add(r2);
    const kt = cyl(g, 0.07, 0.07, 0.55, [0.7, 1.9, 0.5], M.wood, [0, 0, 0], 10); cyl(g, 0.005, 0.005, 0.25, [0.7, 2.3, 0.5], M.iron);
    box(g, [0.5, 0.18, 0.02], [0, 2.55, 0.5], std({ map: signTex(300, 100, '#f2ead8', '#3a2a1a', 'POS RONDA', '') }));
    box(g, [0.25, 0.08, 0.15], [-0.4, 0.55, 0.1], std({ color: '#2b2b2b', roughness: 0.4 })); // radio
  }
  // ================= POLES, CABLES, TREES, background =================
  for (const x of [-4.8, 1.1, 6.4]) { const g = new THREE.Group(); g.position.set(x, 0, -0.75); env.add(g); cyl(g, 0.07, 0.1, 6, [0, 3, 0], M.concrete, [0, 0, 0], 10); box(g, [1.0, 0.07, 0.07], [0, 5.6, 0], M.iron);
    for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2), std({ map: T(canvas(80, 110, (gg, w, h) => { gg.fillStyle = ['#fff3a0', '#ffffff', '#ffd0d0'][k]; gg.fillRect(0, 0, w, h); gg.fillStyle = '#222'; for (let l = 0; l < 7; l++) gg.fillRect(8, 12 + l * 13, rr(30, 64), 5); })) })); f.position.set(0, 1.3 + k * 0.3, 0.1); g.add(f); } }
  const cable = std({ color: '#141414', roughness: 0.6 });
  for (let k = 0; k < 4; k++) { const y = 5.6 - k * 0.12, pts = []; for (let i = 0; i <= 40; i++) { const x = -12 + 24 * i / 40; const seg = ((x + 4.8) % 5.6 + 5.6) % 5.6 / 5.6; pts.push(V(x, y - 0.5 * 4 * seg * (1 - seg) * rr(0.9, 1.1), -0.75 + rr(-0.03, 0.03))); } tube(env, pts, 0.01, cable); }
  const tree = (x, z, s, banana = false) => { const t = new THREE.Group(); t.position.set(x, 0, z); env.add(t);
    if (banana) { cyl(t, 0.08 * s, 0.11 * s, 2 * s, [0, s, 0], std({ color: '#6f7a3a' })); for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.35 * s, 1.4 * s, 1, 4), std({ color: '#5c8f33', side: THREE.DoubleSide })); const p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.25 * Math.pow((p.getY(i) + 0.7 * s) / (1.4 * s), 2) * s); l.geometry.computeVertexNormals(); l.position.set(0, 2.1 * s, 0); l.rotation.set(0.9, k * 0.9, 0); l.geometry.translate(0, 0.7 * s, 0); l.castShadow = true; t.add(l); } return; }
    cyl(t, 0.09 * s, 0.14 * s, 2.2 * s, [0, 1.1 * s, 0], std({ color: '#5a3f2a' }), [0, 0, 0.04]);
    for (let k = 0; k < 10; k++) { const g = new THREE.IcosahedronGeometry(rr(0.5, 0.85) * s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * rr(0.9, 1.1), p.getY(i) * rr(0.8, 1), p.getZ(i) * rr(0.9, 1.1)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, M.leaf[k % 3]); m.position.set(rr(-0.8, 0.8) * s, (2.4 + rr(0, 1.0)) * s, rr(-0.7, 0.7) * s); m.castShadow = m.receiveShadow = true; t.add(m); } };
  tree(-5.3, -1.2, 1.15); tree(5.7, -1.3, 1.05); tree(-9.5, -1.5, 1.2); tree(9.4, -1.2, 1.1); tree(-2.6, -1.55, 0.9, true); tree(4.7, -1.6, 0.85, true);
  // far layer: more roofs, coconut palms, mosque dome
  for (let i = 0; i < 10; i++) { const x = -14 + i * 3.1 + rr(-0.5, 0.5), z = -9 - rr(0, 3), h = rr(2.4, 3.4); box(env, [2.6, h, 3], [x, h / 2, z], wall(['#d8c7a8', '#c9d6c4', '#e2c3b0', '#c4cbd8'][i % 4]));
    const rm = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.1, 4), tile(['#a4492b', '#8e3f27', '#b0532f'][i % 3])); rm.position.set(x, h + 0.55, z); rm.rotation.y = Math.PI / 4; rm.scale.set(1, 1, 0.85); rm.castShadow = true; env.add(rm); }
  for (const [x, z] of [[-8, -12], [3, -13], [10, -11], [-2, -14]]) { const t = new THREE.Group(); t.position.set(x, 0, z); env.add(t); tube(t, [V(0, 0, 0), V(0.3, 3, 0), V(0.8, 6, 0.2)], 0.12, std({ color: '#7a6448' }));
    for (let k = 0; k < 8; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 2.4, 1, 4), std({ color: '#4f7a33', side: THREE.DoubleSide })); l.geometry.translate(0, 1.2, 0); const p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.5 * Math.pow(p.getY(i) / 2.4, 2)); l.geometry.computeVertexNormals(); l.position.set(0.8, 6, 0.2); l.rotation.set(1.3, k * 0.8, 0); t.add(l); } }
  { const mq = new THREE.Group(); mq.position.set(-6, 0, -20); env.add(mq); box(mq, [5, 3.2, 4], [0, 1.6, 0], std({ color: '#e9e2d0' }));
    const d = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#3d8a63', metalness: 0.3, roughness: 0.4 })); d.position.y = 3.2; mq.add(d);
    cyl(mq, 0.3, 0.35, 8, [3.4, 4, 0.5], std({ color: '#e9e2d0' })); }

  // ================= SKY + SUN (warm sore) =================
  const SUN_DIR = new THREE.Vector3(0.72, 0.58, 0.4).normalize();       // low afternoon sun from the side: long shadows fall to the right, visible from the front
  {
    const g = new THREE.SphereGeometry(90, 32, 16);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN_DIR } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 sun; varying vec3 p;
        void main(){ float h = clamp(p.y, -0.1, 1.);
          vec3 top = vec3(.36,.52,.78), mid = vec3(.98,.72,.48), low = vec3(1.,.82,.6);
          vec3 c = mix(low, mid, smoothstep(0., .12, h)); c = mix(c, top, smoothstep(.12, .7, h));
          float s = max(dot(p, sun), 0.); c += vec3(1.,.7,.4) * (pow(s, 6.) * .45 + pow(s, 200.) * 2.);
          gl_FragColor = vec4(c, 1.); }` });
    scene.add(new THREE.Mesh(g, m));
    // a few soft clouds catching the warm light
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(rr(2, 4), 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd9b8', fog: false, transparent: true, opacity: 0.55 }));
      c.scale.set(rr(2, 3.5), 0.45, 1); c.position.set(rr(-40, 40), rr(18, 30), rr(-70, -50)); scene.add(c); }
  }
  const sun = new THREE.DirectionalLight('#ffb46e', 5.0);
  sun.position.copy(SUN_DIR).multiplyScalar(14); sun.target.position.set(0, 0, 0.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 40 }); sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3; sun.shadow.blurSamples = 10;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#c7b6e2', '#b07848', 0.75));       // lavender sky fill, warm ground bounce (Kacaurus-style soft ambient)
  const rim = new THREE.DirectionalLight('#a9b4ff', 0.7); rim.position.set(2.5, 4, -7); scene.add(rim);   // strong cool back rim: outlines heads, shoulders, arms
const rim2 = new THREE.DirectionalLight('#ffd6b0', 0.3); rim2.position.set(-6, 2.5, -4); scene.add(rim2);
  // env map from the same sky for reflections / IBL
  { const es = new THREE.Scene(); const g = new THREE.SphereGeometry(10, 32, 16);
    es.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { sun: { value: SUN_DIR } }, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 sun; varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.55,.42,.3), vec3(1.,.78,.55), smoothstep(-.3, .05, h)); c = mix(c, vec3(.45,.6,.85), smoothstep(.1, .8, h)); c += vec3(1.,.75,.45) * pow(max(dot(p, sun), 0.), 30.) * 4.; gl_FragColor = vec4(c, 1.); }' })));
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.4; pm.dispose(); }
  return { env, sun, ROAD_Z0, ROAD_Z1, FZ };
}
