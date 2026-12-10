import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, glow, outline, add, group, canvasTex, rng } from './common.js';

/*
  KALA – a lanky kid-inventor with an oversized head.
  Patchwork terracotta coat (each patch = an era), brass goggles pushed up,
  messy teal hair, a pocket watch that glows, mismatched boots.
  Facing +Z, feet on y=0. Joints are named groups so the rig can be posed/animated.
*/
export const PAL = {
  skin: 0xc98a5e, skinDark: 0xa86d46, blush: 0xe9806c,
  hair: 0x2f9e9a, hairDark: 0x1f7a78,
  coat: 0xd9693f, coatDark: 0xb04f2c, coatLight: 0xea8a5a,
  trousers: 0x2c3e5c, cream: 0xf3e6c8, leather: 0x8a5a36, leatherDark: 0x5e3a22,
  brass: 0xd8a23a, bootA: 0x1f7a78, bootB: 0x8a3b2a,
  teal: 0x5ff2e0, ink: 0x2a1620,
};

function emblem(kind, bg) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.setLineDash([9, 7]);
    g.strokeRect(7, 7, w - 14, h - 14); g.setLineDash([]);
    g.fillStyle = '#2a1620'; g.strokeStyle = '#2a1620'; g.lineWidth = 6; g.lineJoin = 'round';
    g.translate(w / 2, h / 2);
    if (kind === 'pyramid') { g.beginPath(); g.moveTo(0, -34); g.lineTo(38, 30); g.lineTo(-38, 30); g.closePath(); g.stroke(); g.beginPath(); g.arc(0, -4, 7, 0, 7); g.fill(); }
    if (kind === 'sun') { g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * Math.PI / 5); g.fillRect(-3, -40, 6, 14); g.restore(); } }
    if (kind === 'column') { g.fillRect(-26, -38, 52, 9); g.fillRect(-26, 29, 52, 9); for (let i = -2; i <= 2; i++) g.fillRect(i * 10 - 3, -28, 6, 56); }
    if (kind === 'gear') { g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-5, -36, 10, 13); g.restore(); } }
    if (kind === 'wave') { g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-38, -18 + i * 20); g.bezierCurveTo(-20, -34 + i * 20, -8, -2 + i * 20, 0, -18 + i * 20); g.bezierCurveTo(10, -34 + i * 20, 24, -2 + i * 20, 38, -18 + i * 20); } g.stroke(); }
    if (kind === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 36, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
  });
}

function limb(parent, r, len, mat, name, pos) {
  const pivot = group(parent, pos, name);
  add(pivot, new THREE.CapsuleGeometry(r, len, 6, 14), mat, { pos: [0, -len / 2, 0] });
  return pivot;
}

export function buildKala() {
  const root = new THREE.Group(); root.name = 'kala';
  const M = {
    skin: toon(PAL.skin), coat: toon(PAL.coat), coatDark: toon(PAL.coatDark), cream: toon(PAL.cream),
    trousers: toon(PAL.trousers), leather: toon(PAL.leather), leatherDark: toon(PAL.leatherDark),
    brass: toon(PAL.brass), hair: toon(PAL.hair), hairDark: toon(PAL.hairDark),
    bootA: toon(PAL.bootA), bootB: toon(PAL.bootB),
  };
  const rig = {};

  /* ---------------- hips + legs ---------------- */
  const hips = rig.hips = group(root, [0, 0.9, 0], 'hips');
  add(hips, new THREE.SphereGeometry(0.17, 20, 14), M.trousers, { scl: [1.1, 0.8, 0.9] });
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hip = rig['hip' + side] = limb(hips, 0.075, 0.34, M.trousers, 'hip' + side, [s * 0.12, -0.05, 0]);
    const knee = rig['knee' + side] = limb(hip, 0.066, 0.34, M.trousers, 'knee' + side, [0, -0.4, 0]);
    const ankle = rig['ankle' + side] = group(knee, [0, -0.42, 0], 'ankle' + side);
    const bootMat = s < 0 ? M.bootA : M.bootB;
    add(ankle, new THREE.SphereGeometry(0.11, 20, 14), bootMat, { pos: [0, 0.04, 0.06], scl: [1.0, 0.72, 1.6] });
    add(ankle, new THREE.CylinderGeometry(0.085, 0.09, 0.12, 18), bootMat, { pos: [0, 0.1, 0] });
    add(ankle, new THREE.TorusGeometry(0.088, 0.02, 8, 20), M.cream, { pos: [0, 0.165, 0], rot: [Math.PI / 2, 0, 0] });
    add(ankle, new THREE.BoxGeometry(0.2, 0.025, 0.38), M.leatherDark, { pos: [0, -0.02, 0.07], noOutline: true });
  }

  /* ---------------- torso ---------------- */
  const torso = rig.torso = group(hips, [0, 0.04, 0], 'torso');
  const prof = [[0.001, -0.4], [0.34, -0.4], [0.31, -0.22], [0.235, 0.0], [0.2, 0.14], [0.235, 0.34], [0.215, 0.5], [0.13, 0.6], [0.001, 0.63]];
  const curve = new THREE.SplineCurve(prof.map(p => new THREE.Vector2(p[0], p[1])));
  const lathePts = curve.getPoints(48).map(p => new THREE.Vector2(Math.max(p.x, 0.001), p.y));
  const coat = add(torso, new THREE.LatheGeometry(lathePts, 40), M.coat, { scl: [1, 1, 0.78] });
  coat.material.side = THREE.DoubleSide;
  const R = y => { // approximate coat radius at height y
    for (let i = 1; i < lathePts.length; i++) if (lathePts[i].y >= y) { const a = lathePts[i - 1], b = lathePts[i]; const k = (y - a.y) / (b.y - a.y || 1); return a.x + (b.x - a.x) * k; }
    return 0.1;
  };
  // hem band + front seam + buttons
  add(torso, new THREE.TorusGeometry(0.335, 0.022, 8, 48), M.coatDark, { pos: [0, -0.385, 0], rot: [Math.PI / 2, 0, 0], scl: [1, 0.78, 1] });
  add(torso, new THREE.BoxGeometry(0.018, 0.9, 0.012), M.coatDark, { pos: [0, 0.07, R(0.1) * 0.78 + 0.004], noOutline: true });
  for (const y of [0.4, 0.24, 0.08, -0.08]) add(torso, new THREE.SphereGeometry(0.03, 12, 10), M.brass, { pos: [0.04, y, R(y) * 0.78 + 0.012] });
  // lapels
  for (const s of [-1, 1]) add(torso, new RoundedBoxGeometry(0.06, 0.3, 0.025, 2, 0.01), M.coatDark, { pos: [s * 0.08, 0.46, R(0.46) * 0.78 + 0.002], rot: [0, 0, -s * 0.5], noOutline: true });

  // era patches
  const patchDefs = [
    { t: 0.45, y: 0.3, w: 0.13, h: 0.13, kind: 'pyramid', bg: '#e8c36a' }, { t: -0.6, y: 0.1, w: 0.12, h: 0.12, kind: 'sun', bg: '#f3e6c8' },
    { t: 0.7, y: -0.12, w: 0.14, h: 0.12, kind: 'column', bg: '#cfe3df' }, { t: -0.35, y: -0.18, w: 0.12, h: 0.12, kind: 'gear', bg: '#d8a23a' },
    { t: 2.6, y: 0.1, w: 0.15, h: 0.15, kind: 'wave', bg: '#7fd6cc' }, { t: -2.4, y: -0.1, w: 0.13, h: 0.13, kind: 'star', bg: '#e9b6c4' },
  ];
  for (const p of patchDefs) {
    const r = R(p.y) * 0.9;
    const m = new THREE.MeshToonMaterial({ map: emblem(p.kind, p.bg), gradientMap: toon(0).gradientMap });
    const pm = add(torso, new RoundedBoxGeometry(p.w, p.h, 0.02, 2, 0.008), m, {
      pos: [Math.sin(p.t) * r * 1.02, p.y, Math.cos(p.t) * r * 0.78 * 1.02 + 0.006], rot: [0, p.t, (p.t * 7 % 0.2) - 0.1], noOutline: true });
    pm.material = [toon(0x2a1620), toon(0x2a1620), toon(0x2a1620), toon(0x2a1620), m, toon(0x2a1620)];
  }

  // collar + scarf
  add(torso, new THREE.TorusGeometry(0.15, 0.05, 10, 28), M.coatDark, { pos: [0, 0.58, 0], rot: [Math.PI / 2, 0, 0], scl: [1, 0.85, 1] });
  const scarfA = toon(0xf3e6c8), scarfB = toon(0x2f9e9a);
  add(torso, new THREE.TorusGeometry(0.135, 0.055, 10, 28), scarfA, { pos: [0, 0.63, 0.005], rot: [Math.PI / 2, 0, 0] });
  add(torso, new THREE.TorusGeometry(0.14, 0.03, 8, 28), scarfB, { pos: [0, 0.6, 0.005], rot: [Math.PI / 2, 0, 0] });
  const tail = group(torso, [0.1, 0.6, 0.12], 'scarfTail'); rig.scarfTail = tail;
  for (let i = 0; i < 5; i++) add(tail, new RoundedBoxGeometry(0.1, 0.1, 0.035, 2, 0.01), i % 2 ? scarfB : scarfA, { pos: [0.012 * i, -0.06 - i * 0.095, 0.02 + i * 0.006], rot: [0, 0, -0.06] });

  // pocket watch (the glowing heart of the character)
  const watch = rig.watch = group(torso, [-0.11, 0.2, R(0.2) * 0.78 + 0.02], 'watch');
  add(watch, new THREE.CylinderGeometry(0.07, 0.07, 0.035, 28), M.brass, { rot: [Math.PI / 2, 0, 0] });
  const wface = add(watch, new THREE.CylinderGeometry(0.055, 0.055, 0.04, 28), glow(PAL.teal, 1.4), { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.004], noOutline: true });
  rig.watchFace = wface;
  add(watch, new THREE.BoxGeometry(0.008, 0.045, 0.01), toon(PAL.ink), { pos: [0, 0.018, 0.026], noOutline: true });
  add(watch, new THREE.BoxGeometry(0.035, 0.008, 0.01), toon(PAL.ink), { pos: [0.012, 0, 0.026], noOutline: true });
  add(watch, new THREE.TorusGeometry(0.018, 0.007, 8, 14), M.brass, { pos: [0, 0.085, 0] });
  const chain = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0.05, 0.14, 0.0), new THREE.Vector3(0.12, 0.2, -0.005), new THREE.Vector3(0.15, 0.24, -0.01)]);
  add(watch, new THREE.TubeGeometry(chain, 16, 0.006, 6), M.brass, { noOutline: true });

  // backpack + scroll
  const pack = group(torso, [0, 0.18, -0.2], 'pack');
  add(pack, new RoundedBoxGeometry(0.36, 0.44, 0.17, 4, 0.05), M.leather, {});
  add(pack, new RoundedBoxGeometry(0.3, 0.12, 0.19, 3, 0.04), M.leatherDark, { pos: [0, 0.13, 0.005] });
  add(pack, new THREE.CylinderGeometry(0.05, 0.05, 0.46, 16), M.cream, { pos: [0, 0.3, 0], rot: [0, 0, Math.PI / 2] });
  add(pack, new THREE.TorusGeometry(0.052, 0.012, 6, 16), M.leatherDark, { pos: [-0.1, 0.3, 0], rot: [0, Math.PI / 2, 0] });
  add(pack, new THREE.TorusGeometry(0.052, 0.012, 6, 16), M.leatherDark, { pos: [0.1, 0.3, 0], rot: [0, Math.PI / 2, 0] });
  for (const s of [-1, 1]) add(pack, new THREE.BoxGeometry(0.035, 0.5, 0.02), M.leatherDark, { pos: [s * 0.1, 0.02, 0.095], noOutline: true });
  add(pack, new THREE.TorusGeometry(0.05, 0.018, 8, 18), M.brass, { pos: [0.19, -0.1, 0.02], rot: [0, 0.4, 0] }); // dangling compass ring

  /* ---------------- arms ---------------- */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sh = rig['shoulder' + side] = limb(torso, 0.065, 0.24, M.coat, 'shoulder' + side, [s * 0.255, 0.5, 0]);
    sh.rotation.z = s * 0.12;
    add(sh, new THREE.SphereGeometry(0.075, 14, 10), M.coat, {});
    const el = rig['elbow' + side] = limb(sh, 0.055, 0.22, M.cream, 'elbow' + side, [0, -0.3, 0]);
    add(el, new THREE.CylinderGeometry(0.068, 0.07, 0.09, 16), M.coatDark, { pos: [0, -0.02, 0] }); // rolled sleeve cuff
    const hand = rig['hand' + side] = group(el, [0, -0.29, 0], 'hand' + side);
    add(hand, new THREE.SphereGeometry(0.065, 14, 10), M.skin, { pos: [0, -0.04, 0] });
    add(hand, new THREE.SphereGeometry(0.03, 10, 8), M.skin, { pos: [s * 0.055, -0.03, 0.03] });
    add(hand, new THREE.CylinderGeometry(0.058, 0.058, 0.035, 14), M.leather, { pos: [0, 0.01, 0] }); // wrist strap
  }

  /* ---------------- head ---------------- */
  const head = rig.head = group(torso, [0, 1.1, 0], 'head');
  const RH = 0.46;
  add(head, new THREE.SphereGeometry(RH, 40, 28), M.skin, { scl: [1.1, 1.0, 1.0] });
  for (const s of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.075, 12, 10), M.skin, { pos: [s * 0.495, -0.02, -0.02], scl: [0.55, 1, 0.9] });
    add(head, new THREE.SphereGeometry(0.035, 10, 8), toon(PAL.skinDark), { pos: [s * 0.5, -0.02, 0.0], scl: [0.4, 1, 0.8], noOutline: true });
  }

  // face
  const face = rig.face = group(head, [0, 0, 0], 'face');
  rig.eyes = [];
  for (const s of [-1, 1]) {
    const eye = group(face, [s * 0.18, 0.02, 0.405], 'eye'); eye.rotation.y = s * 0.28; rig.eyes.push(eye);
    add(eye, new THREE.SphereGeometry(0.105, 24, 18), toon(0xffffff), { scl: [0.95, 1.2, 0.45], noOutline: true });
    const pupil = add(eye, new THREE.SphereGeometry(0.062, 18, 14), toon(PAL.ink), { pos: [s * -0.005, -0.01, 0.034], scl: [1, 1.15, 0.5], noOutline: true });
    add(eye, new THREE.SphereGeometry(0.02, 10, 8), toon(0xffffff), { pos: [0.022, 0.03, 0.06], scl: [1, 1, 0.5], noOutline: true });
    add(eye, new THREE.SphereGeometry(0.01, 8, 6), toon(0xffffff), { pos: [-0.02, -0.03, 0.058], scl: [1, 1, 0.5], noOutline: true });
    // eyelid used for blinking
    const lid = add(eye, new THREE.SphereGeometry(0.11, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.skin, { pos: [0, 0.0, 0.0], scl: [0.97, 1.22, 0.5], rot: [Math.PI, 0, 0], noOutline: true });
    eye.userData.lid = lid; lid.visible = false;
    // brows
    const brow = add(face, new THREE.CapsuleGeometry(0.014, 0.085, 4, 8), toon(PAL.hairDark), { pos: [s * 0.185, 0.19, 0.42], rot: [0, s * 0.28, Math.PI / 2 + s * 0.12], noOutline: true });
    rig['brow' + (s < 0 ? 'L' : 'R')] = brow;
    // cheeks + freckles
    add(face, new THREE.SphereGeometry(0.06, 12, 10), toon(PAL.blush, { transparent: true, opacity: 0.7 }), { pos: [s * 0.29, -0.1, 0.33], rot: [0, s * 0.8, 0], scl: [1.2, 0.8, 0.3], noOutline: true, shadow: false });
    for (let i = 0; i < 3; i++) add(face, new THREE.SphereGeometry(0.009, 6, 5), toon(PAL.skinDark), { pos: [s * (0.17 + i * 0.03), -0.08 + (i % 2) * 0.03, 0.42 - i * 0.012], noOutline: true, shadow: false });
  }
  add(face, new THREE.SphereGeometry(0.042, 14, 10), toon(0xb87649), { pos: [0, -0.06, 0.455], scl: [1, 0.85, 0.9], noOutline: true });
  const mouth = rig.mouth = add(face, new THREE.TorusGeometry(0.085, 0.013, 8, 24, Math.PI), toon(PAL.ink), { pos: [0, -0.13, 0.43], rot: [0.12, 0, Math.PI], noOutline: true });
  add(face, new THREE.SphereGeometry(0.02, 8, 6), toon(0xfff3dc), { pos: [0.075, -0.155, 0.43], scl: [1.2, 0.5, 0.4], noOutline: true, shadow: false }); // tiny tooth gap

  // hair: cap + tufts + fringe
  const hair = rig.hair = group(head, [0, 0.02, -0.01], 'hair');
  add(hair, new THREE.SphereGeometry(RH * 1.045, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), M.hair, { scl: [1.12, 1.0, 1.05], rot: [-0.32, 0, 0] });
  const rnd = rng(7);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, el = 0.55 + rnd() * 0.5;
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(el * 0.9), Math.sin(el), Math.cos(a) * Math.cos(el * 0.9) - 0.25).normalize();
    const len = 0.2 + rnd() * 0.16;
    const c = add(hair, new THREE.ConeGeometry(0.095 + rnd() * 0.03, len, 14), i % 3 ? M.hair : M.hairDark, {});
    c.position.copy(dir.clone().multiplyScalar(RH * 1.02 + len * 0.3));
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.5, 0.1, (rnd() - 0.5) * 0.4)).normalize());
  }
  // cowlick
  const cow = add(hair, new THREE.ConeGeometry(0.05, 0.32, 12), M.hair, { pos: [0.06, 0.56, 0.02], rot: [0.1, 0, -0.5] });
  rig.cowlick = cow;
  // fringe
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.115;
    const f = add(hair, new THREE.ConeGeometry(0.07, 0.2 + (i % 2) * 0.05, 12), i % 2 ? M.hair : M.hairDark, {});
    f.position.set(x, 0.26 - Math.abs(i - 2) * 0.025, 0.37 - Math.abs(i - 2) * 0.03);
    f.rotation.set(Math.PI - 0.5, 0, x * -1.2);
  }

  // goggles pushed up on forehead
  const gog = rig.goggles = group(head, [0, 0.3, 0.0], 'goggles');
  add(gog, new THREE.TorusGeometry(RH * 1.1, 0.03, 8, 56), M.leatherDark, { rot: [Math.PI / 2 - 0.2, 0, 0], pos: [0, -0.02, -0.01], scl: [1.0, 1.0, 0.96] });
  for (const s of [-1, 1]) {
    const lens = group(gog, [s * 0.145, 0.04, 0.39], 'lens'); lens.rotation.set(-0.35, s * 0.3, 0);
    add(lens, new THREE.CylinderGeometry(0.105, 0.115, 0.075, 28), M.brass, { rot: [Math.PI / 2, 0, 0] });
    add(lens, new THREE.TorusGeometry(0.105, 0.017, 8, 28), M.brass, { pos: [0, 0, 0.04] });
    add(lens, new THREE.CylinderGeometry(0.087, 0.087, 0.04, 24), glow(0x6fd0ff, 0.7, { transparent: true, opacity: 0.9 }), { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.03], noOutline: true });
    add(lens, new THREE.SphereGeometry(0.022, 8, 6), toon(0xffffff), { pos: [0.03, 0.035, 0.056], scl: [1, 1, 0.3], noOutline: true });
  }
  add(gog, new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), M.brass, { pos: [0, 0.04, 0.42], rot: [0, 0, Math.PI / 2], noOutline: true });

  torso.position.y = 0.04;
  outline(root, 0.011);
  root.userData.rig = rig;
  root.userData.update = (t, pose = 'idle') => animate(rig, t, pose);
  root.traverse(o => { if (o.isMesh && !o.userData.isOutline) { o.castShadow = true; } });
  return root;
}

/* ---------------- poses / idle animation ---------------- */
function animate(rig, t, pose) {
  const br = Math.sin(t * 2.2);
  rig.torso.scale.y = 1 + br * 0.012;
  rig.torso.rotation.z = Math.sin(t * 1.1) * 0.015;
  rig.head.rotation.set(Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.7) * 0.08, Math.sin(t * 0.9) * 0.025);
  rig.hair.rotation.z = Math.sin(t * 3 + 1) * 0.012;
  rig.cowlick.rotation.z = -0.5 + Math.sin(t * 2.5) * 0.12;
  rig.scarfTail.rotation.z = Math.sin(t * 1.6) * 0.06; rig.scarfTail.rotation.x = Math.sin(t * 1.2) * 0.05;
  rig.watchFace.material.emissiveIntensity = 1.3 + Math.sin(t * 3.0) * 0.55;
  // blink
  const bl = (t % 3.4) > 3.28 ? 0.1 : 1;
  for (const e of rig.eyes) e.scale.y = bl;

  const set = (j, x = 0, y = 0, z = 0) => { rig[j].rotation.set(x, y, z); };
  // base stance
  set('hipL', 0, 0, 0.03); set('hipR', 0, 0, -0.03); set('kneeL'); set('kneeR');
  set('shoulderL', 0.05 * br, 0, -0.12); set('shoulderR', -0.05 * br, 0, 0.12);
  set('elbowL', -0.15, 0, 0); set('elbowR', -0.15, 0, 0);
  rig.hips.position.y = 0.9;

  if (pose === 'wave') {
    set('shoulderR', 0, 0, 2.5 + Math.sin(t * 2) * 0.05); set('elbowR', 0, 0, 0.5 + Math.sin(t * 9) * 0.45);
  } else if (pose === 'point') {
    set('shoulderR', -1.35, 0, 0.1); set('elbowR', -0.1, 0, 0);
    rig.head.rotation.y = -0.25;
  } else if (pose === 'surprise') {
    set('shoulderL', -0.5, 0, -0.9); set('shoulderR', -0.5, 0, 0.9); set('elbowL', -1.0, 0, 0); set('elbowR', -1.0, 0, 0);
    rig.hips.position.y = 0.88; rig.head.rotation.x = -0.12;
    rig.browL.position.y = 0.23; rig.browR.position.y = 0.23;
  } else if (pose === 'walk') {
    const p = t * 5; const a = Math.sin(p);
    set('hipL', a * 0.6, 0, 0.03); set('hipR', -a * 0.6, 0, -0.03);
    set('kneeL', Math.max(0, -a) * 0.9); set('kneeR', Math.max(0, a) * 0.9);
    set('shoulderL', -a * 0.55, 0, -0.12); set('shoulderR', a * 0.55, 0, 0.12);
    set('elbowL', -0.5 - Math.max(0, a) * 0.3, 0, 0); set('elbowR', -0.5 - Math.max(0, -a) * 0.3, 0, 0);
    rig.hips.position.y = 0.9 + Math.abs(Math.cos(p)) * 0.035;
    rig.torso.rotation.y = a * 0.08;
  }
}
