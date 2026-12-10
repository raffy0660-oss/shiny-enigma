import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, glow, outline, add, group, canvasTex, rng } from './common.js';

/*
  THE ATTIC – a cramped, warm inventor's loft at dusk.
  Open "fourth wall" toward +Z so the camera looks in. Floor y=0, centre x=0.
  Anchors for the story: the sheet-covered MACHINE at centre-back (teal glow leaking out),
  a workbench at left, a round window at back, hanging clocks on the right.
*/
export const ATTIC = { W: 9, D: 7, wallH: 2.1, ridge: 4.6, machine: new THREE.Vector3(0, 0, -1.7) };

const WOOD = 0x8a5a36, WOOD_DK = 0x5e3a22, WOOD_LT = 0xb07a4a;

function plankTex(base, dark, n, w = 1024, h = 1024, vertical = false) {
  const r = rng(3);
  return canvasTex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const step = (vertical ? w : h) / n;
    for (let i = 0; i < n; i++) {
      const v = 0.82 + r() * 0.3;
      g.fillStyle = `rgba(${(v * 255) | 0},${(v * 255) | 0},${(v * 255) | 0},.12)`;
      if (vertical) g.fillRect(i * step, 0, step, h); else g.fillRect(0, i * step, w, step);
      g.fillStyle = dark; g.globalAlpha = 0.9;
      if (vertical) g.fillRect(i * step, 0, 3, h); else g.fillRect(0, i * step, w, 3);
      g.globalAlpha = 0.18;
      for (let k = 0; k < 14; k++) {
        g.beginPath();
        if (vertical) { const x = i * step + r() * step; g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * .3, x - 8, h * .6, x, h); }
        else { const y = i * step + r() * step; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 4, w * .6, y - 4, w, y); }
        g.strokeStyle = dark; g.lineWidth = 1.2; g.stroke();
      }
      g.globalAlpha = 1;
      if (r() > 0.5) { const kx = r() * w, ky = i * step + step / 2; g.fillStyle = dark; g.globalAlpha = .35; g.beginPath(); g.ellipse(vertical ? i * step + step / 2 : kx, vertical ? ky * 2 : ky, 7, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
  }, [1, 1]);
}

function clockFace(w = 256) {
  return canvasTex(w, w, (g) => {
    g.fillStyle = '#f3e6c8'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill();
    g.strokeStyle = '#2a1620'; g.fillStyle = '#2a1620'; g.lineWidth = 5; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 30px serif';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], w / 2 + Math.cos(a) * w * .36, w / 2 + Math.sin(a) * w * .36); }
    g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + 6, w / 2 - w * .27); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + w * .2, w / 2 + 28); g.stroke();
    g.beginPath(); g.arc(w / 2, w / 2, 9, 0, 7); g.fill();
  });
}

function blueprint(seed) {
  const r = rng(seed);
  return canvasTex(256, 192, (g, w, h) => {
    g.fillStyle = '#2d6c8f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(w * .5, h * .5, 42 + r() * 12, 0, 7); g.stroke();
    g.beginPath(); g.arc(w * .5, h * .5, 20, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(w * .5 + Math.cos(a) * 52, h * .5 + Math.sin(a) * 52); g.lineTo(w * .5 + Math.cos(a) * 64, h * .5 + Math.sin(a) * 64); g.stroke(); }
    g.beginPath(); g.moveTo(20, h - 30); g.lineTo(w - 20, h - 30); g.moveTo(20, h - 36); g.lineTo(20, h - 24); g.moveTo(w - 20, h - 36); g.lineTo(w - 20, h - 24); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '14px monospace'; g.fillText('MESIN ??? / DRAFT ' + ((r() * 90) | 0), 22, 24);
  });
}

function skyTex() {
  const r = rng(11);
  return canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2a2a6a'); gr.addColorStop(0.45, '#8a4a8a'); gr.addColorStop(0.75, '#f08a5a'); gr.addColorStop(1, '#ffc27a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.3 + r() * 0.7; g.beginPath(); g.arc(r() * w, r() * h * 0.5, r() * 1.6 + .4, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = 'rgba(255,240,220,.95)'; g.beginPath(); g.arc(w * .7, h * .24, 30, 0, 7); g.fill();
    g.fillStyle = '#4a2a5a'; g.globalAlpha = .9;
    g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, h - 50 - r() * 90 * (x > 150 && x < 380 ? 1 : .5)); g.lineTo(w, h); g.fill();
    g.fillStyle = '#ffd98a'; g.globalAlpha = 1;
    for (let i = 0; i < 26; i++) g.fillRect(40 + r() * (w - 80), h - 28 - r() * 40, 4, 5); // tiny lit windows
  });
}

export function buildAttic({ lights = true } = {}) {
  const root = new THREE.Group(); root.name = 'attic';
  const { W, D, wallH, ridge } = ATTIC;
  const mat = (c, e = {}) => toon(c, e);
  const rnd = rng(5);

  /* ---- shell ---- */
  const floorTex = plankTex('#8a5a36', '#3a2214', 14, 1024, 1024);
  floorTex.repeat.set(2, 2);
  const floor = add(root, new THREE.PlaneGeometry(W, D), toon(0xffffff, { map: floorTex }), { rot: [-Math.PI / 2, 0, 0], pos: [0, 0, 0], noOutline: true });
  floor.castShadow = false;

  // gable (back) wall with round window cut-out
  const gs = new THREE.Shape();
  gs.moveTo(-W / 2, 0); gs.lineTo(W / 2, 0); gs.lineTo(W / 2, wallH); gs.lineTo(0, ridge); gs.lineTo(-W / 2, wallH); gs.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 2.6, 0.95, 0, Math.PI * 2, true); gs.holes.push(hole);
  const wallTex = plankTex('#c9946a', '#6a4326', 16, 1024, 1024, true); wallTex.repeat.set(0.45, 0.35);
  const back = add(root, new THREE.ShapeGeometry(gs, 48), toon(0xffffff, { map: wallTex }), { pos: [0, 0, -D / 2], noOutline: true });
  back.castShadow = false;
  // sky + window
  const sky = add(root, new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: skyTex() }), { pos: [0, 2.6, -D / 2 - 0.25], noOutline: true, shadow: false });
  const wf = group(root, [0, 2.6, -D / 2 + 0.03], 'window');
  add(wf, new THREE.TorusGeometry(0.97, 0.09, 10, 48), toon(WOOD_DK), {});
  add(wf, new THREE.BoxGeometry(2.0, 0.07, 0.08), toon(WOOD_DK), {}); add(wf, new THREE.BoxGeometry(0.07, 2.0, 0.08), toon(WOOD_DK), {});
  add(wf, new THREE.BoxGeometry(2.3, 0.1, 0.25), toon(WOOD_LT), { pos: [0, -1.05, 0.1] }); // sill
  // roof slopes
  const slopeLen = Math.hypot(W / 2, ridge - wallH);
  const ang = Math.atan2(ridge - wallH, W / 2);
  const roofTex = plankTex('#9a6a42', '#4a2c18', 14, 1024, 1024, true); roofTex.repeat.set(1.2, 1);
  for (const s of [-1, 1]) {
    const roof = add(root, new THREE.PlaneGeometry(slopeLen, D), toon(0xffffff, { map: roofTex, side: THREE.DoubleSide }), { noOutline: true });
    roof.position.set(s * W / 4, (wallH + ridge) / 2, 0);
    roof.rotation.order = 'ZYX'; roof.rotation.set(-Math.PI / 2, 0, -s * ang);
    roof.castShadow = false;
    // rafters
    for (let i = 0; i < 6; i++) {
      const z = -D / 2 + 0.3 + i * ((D - 0.6) / 5);
      const b = add(root, new THREE.BoxGeometry(slopeLen + 0.05, 0.14, 0.12), toon(WOOD_DK), {});
      b.position.set(s * W / 4, (wallH + ridge) / 2 - 0.04, z); b.rotation.z = -s * ang;
    }
    add(root, new THREE.BoxGeometry(0.18, wallH, D), toon(WOOD_DK), { pos: [s * (W / 2 - 0.09), wallH / 2, 0] }); // knee walls
  }
  add(root, new THREE.BoxGeometry(0.2, 0.2, D), toon(WOOD_DK), { pos: [0, ridge - 0.12, 0] }); // ridge beam
  // tie beams (cross)
  for (const z of [-2.7, 0.1, 2.9]) add(root, new THREE.BoxGeometry(W - 0.3, 0.16, 0.16), toon(WOOD_DK), { pos: [0, wallH + 0.35, z] });

  /* ---- time machine under a dusty sheet ---- */
  const M = ATTIC.machine;
  const mach = group(root, [M.x, M.y, M.z], 'machine');
  // base platform
  add(mach, new THREE.CylinderGeometry(1.25, 1.35, 0.14, 40), toon(0x4a4a58), { pos: [0, 0.07, 0] });
  add(mach, new THREE.TorusGeometry(1.15, 0.04, 8, 48), glow(0x5ff2e0, 1.8), { pos: [0, 0.16, 0], rot: [Math.PI / 2, 0, 0], noOutline: true });
  // sheet: lathe with noisy folds
  const sp = []; const n = 28;
  for (let i = 0; i <= n; i++) { const t = i / n; const y = t * 2.5; const rad = Math.sin(Math.pow(t, 0.7) * Math.PI * 0.5 + 0.05) * (1.05 - t * 0.2) + 0.02; sp.push(new THREE.Vector2(Math.max(0.001, rad * (t > 0.96 ? 0.35 : 1)), y)); }
  const sheetGeo = new THREE.LatheGeometry(sp, 64);
  const pos = sheetGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x), r = Math.hypot(x, z);
    const fold = 1 + 0.09 * Math.sin(a * 9 + y * 1.3) * Math.min(1, (2.5 - y) * 0.8) + 0.05 * Math.sin(a * 17 - y * 2.1);
    pos.setXYZ(i, Math.cos(a) * r * fold, y + 0.14, Math.sin(a) * r * fold * 0.92);
  }
  sheetGeo.computeVertexNormals();
  const sheet = add(mach, sheetGeo, toon(0xe9ddc4, { side: THREE.DoubleSide }), {});
  // sheet pulled up at the front: reveals glowing machine
  const reveal = group(mach, [0, 0, 0.95], 'reveal');
  add(reveal, new THREE.CylinderGeometry(0.62, 0.62, 0.5, 6, 1, true, -1.1, 2.2), glow(0x5ff2e0, 0.9, { side: THREE.DoubleSide }), { pos: [0, 0.5, 0], noOutline: true, shadow: false });
  add(reveal, new THREE.TorusGeometry(0.46, 0.06, 10, 36), toon(PAL_BRASS()), { pos: [0, 0.78, -0.12], rot: [0.15, 0, 0] });
  for (let i = 0; i < 3; i++) { const g = add(reveal, new THREE.TorusGeometry(0.1 + i * 0.04, 0.035, 6, 8 + i * 2), toon(PAL_BRASS()), { pos: [-0.4 + i * 0.4, 0.28 + (i % 2) * 0.12, 0.05], rot: [0, 0, i] }); g.userData.spin = (i % 2 ? 1 : -1) * (1.2 - i * 0.2); }
  add(mach, new THREE.CylinderGeometry(0.24, 0.24, 0.02, 20), glow(0x5ff2e0, 2.2), { pos: [0.4, 0.1, 1.2], noOutline: true });
  // dust-sheet corner dragged on floor
  add(mach, new THREE.PlaneGeometry(0.9, 0.55), toon(0xe9ddc4, { side: THREE.DoubleSide }), { pos: [0.95, 0.03, 1.1], rot: [-Math.PI / 2, 0, 0.5], noOutline: true });

  /* ---- workbench (left) ---- */
  const bench = group(root, [-2.9, 0, -2.5], 'bench');
  add(bench, new RoundedBoxGeometry(2.4, 0.12, 0.9, 2, 0.02), toon(WOOD_LT), { pos: [0, 0.95, 0] });
  for (const [x, z] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]]) add(bench, new THREE.BoxGeometry(0.12, 0.95, 0.12), toon(WOOD_DK), { pos: [x, 0.47, z] });
  add(bench, new THREE.BoxGeometry(2.2, 0.08, 0.7), toon(WOOD_DK), { pos: [0, 0.3, 0] });
  // gears, jars, books
  const gearMat = [toon(PAL_BRASS()), toon(0xb87a3a), toon(0x9aa4a8)];
  for (let i = 0; i < 7; i++) { const g = add(bench, new THREE.TorusGeometry(0.07 + rnd() * 0.08, 0.03, 6, 6 + ((rnd() * 6) | 0)), gearMat[i % 3], { pos: [-0.9 + rnd() * 1.8, 1.03, -0.2 + rnd() * 0.5], rot: [Math.PI / 2, 0, rnd() * 3] }); }
  for (let i = 0; i < 4; i++) add(bench, new THREE.CylinderGeometry(0.09, 0.09, 0.26, 14), toon(0xbfe9e2, { transparent: true, opacity: 0.55 }), { pos: [0.1 + i * 0.2, 1.14, -0.28], noOutline: false });
  add(bench, new THREE.BoxGeometry(0.4, 0.07, 0.3), toon(0x2c3e5c), { pos: [-0.7, 1.04, 0.15], rot: [0, 0.3, 0] });
  add(bench, new THREE.BoxGeometry(0.34, 0.06, 0.26), toon(0x8a3b2a), { pos: [-0.69, 1.1, 0.15], rot: [0, 0.1, 0] });
  // desk lamp
  const lamp = group(bench, [0.85, 1.01, 0.05], 'lamp');
  add(lamp, new THREE.CylinderGeometry(0.12, 0.14, 0.04, 16), toon(0x3a3a44), {});
  add(lamp, new THREE.CylinderGeometry(0.018, 0.018, 0.55, 8), toon(0x3a3a44), { pos: [0, 0.3, 0], rot: [0, 0, 0.25] });
  add(lamp, new THREE.ConeGeometry(0.16, 0.22, 20, 1, true), toon(0xd9693f, { side: THREE.DoubleSide }), { pos: [-0.12, 0.6, 0], rot: [0, 0, 0.9] });
  add(lamp, new THREE.SphereGeometry(0.06, 10, 8), glow(0xffd98a, 3), { pos: [-0.17, 0.55, 0], noOutline: true, shadow: false });
  // pinned blueprints above bench
  for (let i = 0; i < 3; i++) add(root, new THREE.PlaneGeometry(0.9, 0.68), toon(0xffffff, { map: blueprint(i + 2) }), { pos: [-3.9 + i * 1.05, 2.0 + (i % 2) * 0.18, -D / 2 + 0.02], rot: [0, 0, (i - 1) * 0.05], noOutline: true });

  /* ---- shelves + clocks (right side) ---- */
  for (let i = 0; i < 2; i++) {
    const sh = group(root, [3.0, 1.2 + i * 0.9, -D / 2 + 0.2], 'shelf' + i);
    add(sh, new RoundedBoxGeometry(2.0, 0.07, 0.38, 2, 0.015), toon(WOOD_DK), {});
    for (let k = 0; k < 6; k++) {
      const h = 0.18 + rnd() * 0.16;
      add(sh, new RoundedBoxGeometry(0.1 + rnd() * 0.08, h, 0.2, 2, 0.01), toon([0xd9693f, 0x2f9e9a, 0xe8c36a, 0x7a4a8a, 0x2c3e5c][k % 5]), { pos: [-0.8 + k * 0.17, 0.035 + h / 2, 0] });
    }
    add(sh, new THREE.SphereGeometry(0.17, 18, 14), toon(0x3f8fb0), { pos: [0.55, 0.22, 0] }); // globe
    add(sh, new THREE.TorusGeometry(0.19, 0.012, 6, 28), toon(PAL_BRASS()), { pos: [0.55, 0.22, 0], rot: [0.3, 0, 0.5] });
    add(sh, new THREE.CylinderGeometry(0.05, 0.07, 0.06, 12), toon(PAL_BRASS()), { pos: [0.55, 0.03, 0] });
    add(sh, new THREE.CylinderGeometry(0.1, 0.1, 0.28, 14), toon(0xbfe9e2, { transparent: true, opacity: 0.55 }), { pos: [0.85, 0.18, 0] });
  }
  const cf = clockFace();
  const clocks = [[2.0, 3.4, 0.38], [3.0, 3.7, 0.3], [4.0, 3.2, 0.34], [3.6, 2.9, 0.22]];
  root.userData.clocks = [];
  for (const [x, y, r] of clocks) {
    const c = group(root, [x - 0.3 * (x > 3.5 ? 0 : 0), y, -D / 2 + 0.1], 'clock');
    add(c, new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.08, 28), toon(PAL_BRASS()), { rot: [Math.PI / 2, 0, 0] });
    add(c, new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: cf }), { pos: [0, 0, 0.045], noOutline: true, shadow: false });
    root.userData.clocks.push(c);
  }
  // hanging pendulum clock cluster (centre ceiling)
  const pend = group(root, [-0.9, ridge - 0.2, -1.0], 'pendulums');
  for (let i = 0; i < 5; i++) {
    const L = 0.8 + i * 0.22, p = group(pend, [i * 0.24 - 0.5, 0, 0], 'pend');
    add(p, new THREE.CylinderGeometry(0.008, 0.008, L, 6), toon(0x3a3a44), { pos: [0, -L / 2, 0], noOutline: true });
    add(p, new THREE.SphereGeometry(0.07, 14, 10), toon(PAL_BRASS()), { pos: [0, -L, 0] });
    p.userData.phase = i * 0.7;
    (root.userData.pends ||= []).push(p);
  }

  /* ---- crates, barrels, rug, trunk ---- */
  const crate = (x, z, s, r = 0) => { const c = group(root, [x, s / 2, z], 'crate'); c.rotation.y = r; add(c, new RoundedBoxGeometry(s, s, s, 2, 0.03), toon(WOOD_LT), {}); for (const a of [-1, 1]) add(c, new THREE.BoxGeometry(s * 1.02, 0.06, 0.06), toon(WOOD_DK), { pos: [0, a * s * 0.3, s / 2 + 0.01], noOutline: true }); return c; };
  crate(2.9, -1.6, 0.8, 0.2); crate(3.6, -1.5, 0.6, -0.3); crate(3.15, -1.55, 0.5, 0.1).position.y += 0.8;
  const barrel = add(root, new THREE.CylinderGeometry(0.38, 0.34, 0.9, 20), toon(WOOD), { pos: [-3.7, 0.45, -1.2] });
  for (const y of [-0.28, 0.28]) add(barrel, new THREE.TorusGeometry(0.37, 0.025, 6, 24), toon(0x3a3a44), { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  const trunk = group(root, [-3.2, 0, 0.6], 'trunk'); trunk.rotation.y = 0.5;
  add(trunk, new RoundedBoxGeometry(1.1, 0.5, 0.65, 3, 0.05), toon(0x7a3a2a), { pos: [0, 0.25, 0] });
  add(trunk, new THREE.CylinderGeometry(0.325, 0.325, 1.1, 20, 1, false, 0, Math.PI), toon(0x7a3a2a), { pos: [0, 0.5, 0], rot: [0, 0, Math.PI / 2] });
  add(trunk, new THREE.BoxGeometry(0.12, 0.2, 0.05), toon(PAL_BRASS()), { pos: [0, 0.5, 0.34] });
  const rug = add(root, new THREE.CircleGeometry(1.9, 48), new THREE.MeshToonMaterial({ gradientMap: toon(0).gradientMap, map: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#7a2f3a'; g.fillRect(0, 0, w, h); const cx = w / 2;
    [['#e8c36a', 120], ['#2f9e9a', 96], ['#d9693f', 70], ['#f3e6c8', 40], ['#7a2f3a', 18]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cx, r, 0, 7); g.fill(); });
  }) }), { rot: [-Math.PI / 2, 0, 0], pos: [0, 0.012, 1.1], noOutline: true, shadow: false });
  rug.receiveShadow = true;
  // stack of old books on floor + a small globe light
  for (let i = 0; i < 4; i++) add(root, new RoundedBoxGeometry(0.5 - i * 0.04, 0.09, 0.36, 2, 0.015), toon([0x2c3e5c, 0x8a3b2a, 0x2f9e9a, 0xe8c36a][i]), { pos: [-1.9, 0.045 + i * 0.09, -0.9], rot: [0, i * 0.3, 0] });

  /* ---- string lights ---- */
  root.userData.bulbs = [];
  for (const [x0, x1, y, z] of [[-3.9, 0.0, wallH + 0.9, -D / 2 + 0.2], [0.0, 3.9, wallH + 0.9, -D / 2 + 0.2]]) {
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * 0.35, z)); }
    add(root, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 5), toon(0x2a1620), { noOutline: true, shadow: false });
    for (let i = 1; i < 8; i++) { const b = add(root, new THREE.SphereGeometry(0.06, 10, 8), glow(i % 2 ? 0xffd98a : 0xffa86a, 2.2), { pos: pts[i].clone().add(new THREE.Vector3(0, -0.07, 0)), noOutline: true, shadow: false }); root.userData.bulbs.push(b); }
  }

  /* ---- dust motes ---- */
  const dust = new THREE.BufferGeometry(); const dp = [];
  for (let i = 0; i < 220; i++) dp.push((rnd() - 0.5) * 7, 0.3 + rnd() * 3.2, (rnd() - 0.5) * 5);
  dust.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  const motes = new THREE.Points(dust, new THREE.PointsMaterial({ color: 0xffe2b0, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
  root.add(motes); root.userData.motes = motes;

  /* ---- lights ---- */
  if (lights) {
    root.add(new THREE.HemisphereLight(0x8c86c8, 0x5a3a2a, 1.6));
    const moon = new THREE.DirectionalLight(0x9fb4ff, 1.6); moon.position.set(0, 5, -8); moon.target.position.set(0, 0, 0);
    moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -2, near: 1, far: 20 }); moon.shadow.bias = -0.0005;
    root.add(moon, moon.target);
    const warm = new THREE.PointLight(0xffb066, 38, 0, 1.6); warm.position.set(-2.1, 2.2, -2.2); warm.castShadow = true; warm.shadow.mapSize.set(1024, 1024); warm.shadow.bias = -0.002;
    root.add(warm); root.userData.warm = warm;
    const mag = new THREE.PointLight(0x5ff2e0, 26, 0, 1.7); mag.position.set(0, 0.8, -0.4); root.add(mag); root.userData.mag = mag;
    const fill = new THREE.PointLight(0xffc27a, 14, 0, 1.4); fill.position.set(0, 3.2, 2.2); root.add(fill);
  }

  outline(root, 0.012);
  root.userData.update = (t) => {
    root.userData.mag && (root.userData.mag.intensity = 24 + Math.sin(t * 2.4) * 5);
    root.userData.warm && (root.userData.warm.intensity = 37 + Math.sin(t * 9) * 1.5 + Math.sin(t * 23) * 0.8);
    (root.userData.pends || []).forEach(p => { p.rotation.z = Math.sin(t * 1.8 + p.userData.phase) * 0.22; });
    root.traverse(o => { if (o.userData.spin) o.rotation.z += 0.0; });
    root.userData.bulbs.forEach((b, i) => { b.material.emissiveIntensity = 1.8 + Math.sin(t * 2 + i) * 0.5; });
    const p = root.userData.motes.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) + Math.sin(t + i) * 0.0004); }
    p.needsUpdate = true;
  };
  return root;
}

function PAL_BRASS() { return 0xd8a23a; }
