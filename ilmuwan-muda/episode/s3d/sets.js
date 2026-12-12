/* ================= LOKASI BARU: eksterior gedung lab, dalam jam (roda gigi), dalam toples (cairan), terowongan waktu ================= */
const LOC = {};
const mkLoc = (name, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.visible = false; scene.add(g); LOC[name] = g; return g; };
const flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const hdr = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
/* ---------- langit ---------- */
const SKY = { night: cv2(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05060f'); gr.addColorStop(.45, '#101733'); gr.addColorStop(.72, '#3a2547'); gr.addColorStop(.88, '#a4483a'); gr.addColorStop(1, '#e0793a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  gold: cv2(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d5fa8'); gr.addColorStop(.5, '#e7a97e'); gr.addColorStop(.8, '#ffcf8a'); gr.addColorStop(1, '#ffe3a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  void_: cv2(8, 256, (g, w, h) => { g.fillStyle = '#05090d'; g.fillRect(0, 0, w, h); }) };
const skyMat = new THREE.MeshBasicMaterial({ map: SKY.night, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false });
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), skyMat); skyDome.visible = false; skyDome.renderOrder = -10; scene.add(skyDome);
/* ---------- EKSTERIOR ---------- */
const EXT = mkLoc('EXT', 0, 0, -80); const EXTW = [];  // EXTW: panel jendela [{mat, x, y}]
let EXTFLAME = [], EXTSMOKE = [], EXTEMB = null, EXTMOON, EXTSTARS, EXTLAMP;
{
  const brick = cv2(512, 512, (g, w, h) => { g.fillStyle = '#6a3b30'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32 - 64; x < w; x += 64) { g.fillStyle = `hsl(${8 + Math.random() * 10},${38 + Math.random() * 14}%,${28 + Math.random() * 12}%)`; g.fillRect(x + 2, y + 2, 60, 28); } });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; const bm = (rx, ry) => { const t = brick.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return std(0xffffff, { map: t, roughness: .9 }); };
  const gt = cv2(512, 512, (g, w, h) => { g.fillStyle = '#2d4a30'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `hsl(${100 + Math.random() * 30},${30 + Math.random() * 20}%,${14 + Math.random() * 14}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 5); }
    g.strokeStyle = '#8a7556'; g.lineWidth = 70; g.beginPath(); g.moveTo(256, 512); g.bezierCurveTo(256, 400, 300, 360, 256, 280); g.stroke(); }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(1, 1);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std(0xffffff, { map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; EXT.add(ground);
  const gt2 = gt.clone(); gt2.needsUpdate = true; gt2.repeat.set(1, 1);
  const B = new THREE.Group(); B.position.set(0, 0, -2); EXT.add(B);
  const wall = (w, h, d, x, y, z, rx = 4, ry = 2) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bm(rx, ry)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; B.add(m); return m; };
  wall(8, 3.6, 6.4, 0, 1.8, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 5.4, 1.9, 4, 1), std(0x2c1d24, { roughness: .8 })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, .78); roof.position.set(0, 4.55, 0); roof.castShadow = true; B.add(roof);
  const chim = wall(.7, 1.8, .7, -2.6, 4.9, -.8, 1, 1);
  // pintu + tangga + papan nama
  const door = new THREE.Mesh(new RoundedBoxGeometry(1.1, 2.1, .12, 2, .02), std(0x4a2c1e, { roughness: .7 })); door.position.set(0, 1.05, 3.22); B.add(door);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, .16, .6), std(0x7a7a80, { roughness: .9 })); step.position.set(0, .08, 3.5); step.receiveShadow = true; B.add(step);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .55), std(0xffffff, { map: cv2(512, 128, (g, w, h) => { g.fillStyle = '#1a1014'; g.fillRect(0, 0, w, h); g.fillStyle = '#5fe8d8'; g.font = 'bold 54px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LAB RAFI', w / 2, h / 2 + 3); g.strokeStyle = '#5fe8d8'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); }), roughness: .6, emissive: 0x5fe8d8, emissiveIntensity: .25, emissiveMap: null })); sign.position.set(0, 2.65, 3.23); B.add(sign);
  // jendela depan (3): kusen + kaca menyala
  for (const [x, y] of [[-2.5, 1.9], [2.5, 1.9], [0, 3.05]].slice(0, 2)) {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, .14), std(0x1a1014)); fr.position.set(x, y, 3.2); B.add(fr);
    const pm = new THREE.MeshBasicMaterial({ color: 0xfbb878, toneMapped: false }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), pm); p.position.set(x, y, 3.28); B.add(p); EXTW.push({ m: pm, x, y });
    for (const [bw, bh] of [[1.5, .06], [.06, 1.3]]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, .1), std(0x1a1014)); mu.position.set(x, y, 3.32); B.add(mu); }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2, .08, .3), std(0x3b2418)); sill.position.set(x, y - .8, 3.35); B.add(sill);
  }
  // pagar, pohon, lampu jalan, kotak surat, semak
  const fence = new THREE.Group(); EXT.add(fence); for (let i = -9; i <= 9; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, .9, .04), std(0x8a7a66)); p.position.set(i * .7, .45, 9); fence.add(p); } { const r = new THREE.Mesh(new THREE.BoxGeometry(13, .06, .04), std(0x8a7a66)); r.position.set(0, .7, 9); fence.add(r); const r2 = r.clone(); r2.position.y = .3; fence.add(r2); }
  const rnd = mulberry(31); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, rr = 11 + rnd() * 16; const tr = new THREE.Group(); tr.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr - 2); const s = .8 + rnd() * .9;
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .18 * s, 1.6 * s, 8), std(0x3a2418)); tk.position.y = .8 * s; tk.castShadow = true; tr.add(tk);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.3 - k * .28) * s, 1.5 * s, 9), std(new THREE.Color().setHSL(.33 + rnd() * .05, .4, .16 + rnd() * .06), { roughness: 1 })); c.position.y = (1.7 + k * .85) * s; c.castShadow = true; tr.add(c); } EXT.add(tr); }
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.4 + rnd() * .3, 10, 8), std(0x28502f, { roughness: 1 })); b.scale.y = .7; b.position.set((rnd() - .5) * 14, .25, 4.4 + rnd() * 3); EXT.add(b); }
  const lp = new THREE.Group(); lp.position.set(4.6, 0, 6.2); EXT.add(lp); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, 3.4, 8), std(0x15110f, { metalness: .6 })); pl.position.y = 1.7; lp.add(pl); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), flat(hdr(0xffd89a, 3))); bulb.position.y = 3.45; lp.add(bulb); EXTLAMP = new THREE.PointLight(0xffc880, 6, 12, 2); EXTLAMP.position.set(0, 3.3, 0); lp.add(EXTLAMP); }
  const mb = new THREE.Group(); mb.position.set(-3.8, 0, 7); EXT.add(mb); { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.0, .08), std(0x3a2418)); p.position.y = .5; mb.add(p); const bx = new THREE.Mesh(new RoundedBoxGeometry(.4, .28, .55, 2, .05), std(0xb8323e)); bx.position.y = 1.1; mb.add(bx); }
  // bulan + bintang
  EXTMOON = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), flat(hdr(0xcfe0ff, 1.6), { fog: false })); EXTMOON.position.set(-60, 55, -140); EXT.add(EXTMOON);
  { const N = 500, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = rnd() * 6.28, e = .15 + rnd() * 1.2, r = 160; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); EXTSTARS = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, fog: false, toneMapped: false, transparent: true, opacity: .8 })); EXT.add(EXTSTARS); }
  // api di jendela + asap + bara (pakai ulang shader api)
  for (const w of EXTW) { const grp = new THREE.Group(); grp.position.set(w.x, w.y - .55, 3.3); B.add(grp); for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(flameGeo, flameMat(rnd() * 5 + w.x)); m.scale.set(1.3 * (1 - j * .22), 2.2 * (1 - j * .15), 1); m.position.set((rnd() - .5) * .4, 0, .08 + j * .01); m.renderOrder = 6; grp.add(m); } EXTFLAME.push(grp); }
  { const m = new THREE.Mesh(flameGeo, flameMat(9)); m.scale.set(2.8, 3.6, 1); m.position.set(-1.2, 4.0, 1.5); m.renderOrder = 6; const grp = new THREE.Group(); grp.add(m); B.add(grp); EXTFLAME.push(grp); }
  for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexB, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { ph: rnd(), v: .12 + rnd() * .12, sz: 3 + rnd() * 3, x: (rnd() - .5) * 5, z: rnd() * 2 }; B.add(s); EXTSMOKE.push(s); }
  { const N = 120, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const [emT] = tex2d(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.4, 'rgba(255,140,40,.7)'); gr.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
    EXTEMB = new THREE.Points(geo, new THREE.PointsMaterial({ map: emT, size: .22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.6, 1.1, .6) })); EXTEMB.frustumCulled = false; EXTEMB.userData = { seed: Array.from({ length: N }, () => ({ x: (rnd() - .5) * 6, ph: rnd(), v: .3 + rnd() * .6, dz: rnd() * 2 })) }; B.add(EXTEMB); }
  EXT.userData.B = B;
}
const EXTLIGHT = new THREE.PointLight(0xff7a24, 0, 20, 2); EXTLIGHT.position.set(0, 2.4, 1.4); EXT.add(EXTLIGHT);
function extUpdate(t, burn, day) {
  const B = EXT.userData.B;
  EXTW.forEach((w, i) => { w.m.color.copy(burn > .01 ? new THREE.Color(1.6, .75 + .35 * noise1(t * 9 + i * 3), .3).multiplyScalar(1 + burn) : (day ? new THREE.Color(1.0, .78, .5) : new THREE.Color(.5, .38, .2))); });
  EXTFLAME.forEach((g, i) => { g.visible = burn > .01; if (!g.visible) return; const s = burn * (.9 + .12 * Math.sin(t * 7 + i * 2)); g.scale.set(s, s, s); g.children.forEach(m => { m.material.uniforms.time.value = t; m.material.uniforms.k.value = Math.min(1, .55 + burn * .5); m.lookAt(camera.position.x - EXT.position.x - B.position.x - g.position.x, camera.position.y - g.position.y, camera.position.z - EXT.position.z - B.position.z - g.position.z); m.rotation.x = 0; m.rotation.z = 0; }); });
  EXTSMOKE.forEach(s => { const u = s.userData, ph = (t * u.v + u.ph) % 1; s.visible = burn > .01; s.position.set(u.x + ph * 2 + Math.sin(t * .5 + u.ph * 9) * .4, 3 + ph * 11, 1.4 + u.z); s.scale.setScalar(u.sz * (.5 + ph * 1.8)); s.material.opacity = burn * .6 * Math.sin(ph * Math.PI); });
  EXTEMB.visible = burn > .01; if (burn > .01) { const a = EXTEMB.geometry.attributes.position; EXTEMB.userData.seed.forEach((e, i) => { const ph = (t * e.v * .4 + e.ph) % 1; a.setXYZ(i, e.x + Math.sin(t * 2 + i) * .3 + ph * 2, 3 + ph * 8, 1.6 + e.dz); }); a.needsUpdate = true; }
  EXTLIGHT.intensity = burn * (22 + 5 * noise1(t * 13)); EXTMOON.visible = EXTSTARS.visible = !day; EXTLAMP.intensity = day ? 0 : 3;
}
/* ---------- DALAM JAM: roda gigi kuningan yang berputar ---------- */
const CLK = mkLoc('CLK', 80, 0, -80); const GEARS = [];
{
  function gear(r, n, depth, m, holes = 5) { const s = new THREE.Shape(), st = Math.PI * 2 / n, ri = r * .84; const P = (rr, a) => [Math.cos(a) * rr, Math.sin(a) * rr];
    for (let i = 0; i < n; i++) { const a = i * st; const pts = [P(ri, a), P(r, a + st * .16), P(r, a + st * .4), P(ri, a + st * .58)]; if (i === 0) s.moveTo(...pts[0]); else s.lineTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); }
    s.closePath(); const hp = new THREE.Path(); hp.absarc(0, 0, r * .16, 0, Math.PI * 2, true); s.holes.push(hp);
    for (let i = 0; i < holes; i++) { const a = i / holes * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * r * .52, Math.sin(a) * r * .52, r * .17, 0, Math.PI * 2, true); s.holes.push(h); }
    const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: 10 }), m); e.castShadow = e.receiveShadow = true; return e; }
  const mats = [M.brass, M.copper, M.brassD, new THREE.MeshStandardMaterial({ color: 0x5c554e, metalness: .7, roughness: .5, envMapIntensity: .15 })];
  const layout = [[0, 0, 0, 1.5, 30, 1], [2.2, .9, -.35, 1.0, 20, -1], [-2.1, -.5, -.5, 1.2, 24, -1], [.6, 2.4, -.9, 1.3, 26, 1], [-.9, -2.3, -.2, 1.1, 22, 1], [2.5, -1.9, -1.0, 1.6, 32, -1], [-3.1, 1.6, -1.2, 1.4, 28, 1], [3.6, 2.2, -.5, .8, 16, 1], [-1.0, 4.0, -1.6, 1.8, 34, -1], [1.4, -4.0, -1.5, 1.7, 32, 1], [-4.4, -1.2, -2.0, 2.0, 38, -1], [4.8, -.2, -2.2, 2.2, 40, 1]];
  layout.forEach(([x, y, z, r, n, dir], i) => { const g = gear(r, n, .16, mats[i % 4]); g.position.set(x, y, z); CLK.add(g); GEARS.push({ g, dir, k: 6 / n }); });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), std(0x1a1210, { roughness: .6, metalness: .6 })); plate.position.z = -3; plate.receiveShadow = true; CLK.add(plate);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 4, 16), M.steel); hub.rotation.x = Math.PI / 2; hub.position.z = -1; CLK.add(hub);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const rod = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 6, 8), M.brassD); rod.rotation.x = Math.PI / 2; rod.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, -1); CLK.add(rod); }
  // jarum raksasa menyapu
  const handM = M.dark; CLK.userData.hand = (() => { const s = new THREE.Shape(); s.moveTo(-.12, -.6); s.lineTo(.12, -.6); s.lineTo(.07, 3.6); s.lineTo(0, 4.2); s.lineTo(-.07, 3.6); s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xd8353f, emissive: 0x501010, roughness: .4 })); m.position.z = .7; CLK.add(m); return m; })();
  CLK.userData.L1 = new THREE.PointLight(0x5fe8d8, 12, 30, 2); CLK.userData.L1.position.set(0, 0, 7); CLK.add(CLK.userData.L1);
  CLK.userData.L2 = new THREE.PointLight(0xffa860, 14, 30, 2); CLK.userData.L2.position.set(-4, 4, 7); CLK.add(CLK.userData.L2);
  const dust = new THREE.Points((() => { const g = new THREE.BufferGeometry(), N = 160, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = (Math.random() - .5) * 10; p[i * 3 + 1] = (Math.random() - .5) * 10; p[i * 3 + 2] = -2 + Math.random() * 8; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g; })(), new THREE.PointsMaterial({ color: 0xffe0a0, size: .03, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending })); CLK.add(dust);
}
function clkUpdate(t, ang) { GEARS.forEach(o => { o.g.rotation.z = o.dir * o.k * ang; }); CLK.userData.hand.rotation.z = -ang * .02; }
/* ---------- DALAM TOPLES: di dalam cairan, gelembung, kumparan tembaga, sinar ---------- */
const JARW = mkLoc('JAR', -80, 0, -80); const JARB = [];
{
  const bg = new THREE.Mesh(new THREE.SphereGeometry(9, 28, 18), flat(0x0b4a48, { side: THREE.BackSide, fog: false })); JARW.add(bg);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 14, 20), new THREE.MeshBasicMaterial({ color: hdr(0xbffff0, 1.25), toneMapped: false, transparent: true, opacity: .7 })); col.position.y = 0; JARW.add(col); JARW.userData.col = col;
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: hdr(0x5fe8d8, .7), transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); JARW.add(halo);
  { const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200, a = u * 6 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 2.4, -5 + u * 10, Math.sin(a) * 2.4)); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .09, 10), M.copper); JARW.add(t); }
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: hdr(0xd6fff8, .9), transparent: true, opacity: .4, toneMapped: false, depthWrite: false }), 260); JARW.add(bub); JARW.userData.bub = bub;
  const r = mulberry(5); JARW.userData.seed = Array.from({ length: 260 }, () => ({ a: r() * 6.28, rad: .5 + r() * 5, y0: r() * 12 - 6, v: .35 + r() * .9, z: .03 + r() * r() * .35, w: r() * 6 }));
  for (let i = 0; i < 7; i++) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(.9 + r(), 16), new THREE.MeshBasicMaterial({ map: SHAFTS[0].material.map, transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, color: 0x7fffee })); sh.position.set((r() - .5) * 8, 0, (r() - .5) * 8); sh.rotation.set(Math.PI, r() * 3, .15 * (r() - .5)); JARW.add(sh); }
  JARW.userData.L = new THREE.PointLight(0x5fffe8, 12, 18, 2); JARW.add(JARW.userData.L);
}
function jarUpdate(t) { const b = JARW.userData.bub, m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  JARW.userData.seed.forEach((s, i) => { const y = ((s.y0 + 6 + t * s.v * 1.2) % 12) - 6; const a = s.a + t * .12 * s.v; p.set(Math.cos(a) * s.rad + Math.sin(t * 1.3 + s.w) * .12, y, Math.sin(a) * s.rad); sc.setScalar(s.z); m.compose(p, q, sc); b.setMatrixAt(i, m); }); b.instanceMatrix.needsUpdate = true;
  JARW.userData.col.scale.x = JARW.userData.col.scale.z = 1 + .12 * Math.sin(t * 8); }
/* ---------- TEROWONGAN WAKTU: cincin menyala, angka tahun, garis kecepatan ---------- */
const TUN = mkLoc('TUN', 0, 0, -400); const TUNRINGS = [];
{
  const cols = [0x5fe8d8, 0x6a8aff, 0xc48bff, 0xffa860, 0xff6a5c, 0xffffff];
  for (let i = 0; i < 130; i++) { const c = cols[Math.min(5, Math.floor(i / 22))]; const r = new THREE.Mesh(new THREE.TorusGeometry(2.6 + (i % 3) * .12, .045, 8, 64), flat(hdr(c, 2.2))); r.position.z = -i * 1.4; TUN.add(r); TUNRINGS.push(r); }
  const N = 260, lines = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .012, 1), flat(hdr(0xbffaf0, 2)), N), m = new THREE.Matrix4(), rr = mulberry(3);
  for (let i = 0; i < N; i++) { const a = rr() * 6.28, rad = 1.2 + rr() * 1.6, len = 2 + rr() * 7; m.compose(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, -rr() * 180), new THREE.Quaternion(), new THREE.Vector3(1, 1, len)); lines.setMatrixAt(i, m); } TUN.add(lines); lines.frustumCulled = false;
  const label = (txt, sub, col) => cv2(512, 256, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 40; g.fillStyle = '#fff'; g.font = 'bold 150px "DejaVu Sans", sans-serif'; g.fillText(txt, w / 2, h * .42); g.shadowBlur = 20; g.fillStyle = col; g.font = 'bold 56px "DejaVu Sans", sans-serif'; g.fillText(sub, w / 2, h * .85); });
  [['-10', 'DETIK', '#5fe8d8', 3.5], ['10', 'DETIK', '#5fe8d8', 14], ['10', 'TAHUN', '#c48bff', 28], ['1000', 'TAHUN', '#ffa860', 50]].forEach(([a, b, c, z]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: label(a, b, c), transparent: true, depthWrite: false, toneMapped: false })); s.position.set(0, 0, -z); TUN.add(s); });
  const core = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), flat(hdr(0xffffff, 6), { fog: false })); core.position.z = -190; TUN.add(core);
  const L = new THREE.PointLight(0x7fffee, 12, 14, 2); TUN.add(L); TUN.userData.L = L;
}
function tunUpdate(t, z) { TUN.userData.L.position.set(0, 0, z - 1.5); }
/* ---------- aktifkan lokasi ---------- */
let LAB_DYN = null;
function setLoc(name) {
  if (!LAB_DYN) LAB_DYN = [TM.root, NOTE, PEN, HALO, STREAM, ...FIRE.list, ...FIRE.smoke, FIRE.embers, ...FIRE.wreck, ...SMOKE, FIRE.L1, FIRE.L2, FIRE.L3, JARL, SCRL, R.group];
  const inLab = name === 'LAB' || name === 'LABX';   // LABX = lab tapi tanpa dekor (tidak dipakai)
  LABG.forEach(o => o.visible = inLab); LABL.forEach(l => l.visible = inLab); DUST.visible = inLab;
  LAB_DYN.forEach(o => { if (o !== R.group) { if (!inLab) o.visible = false; } });
  if (inLab) { TM.root.visible = true; SMOKE.forEach(s => s.visible = true); FIRE.L1.visible = FIRE.L2.visible = FIRE.L3.visible = true; JARL.visible = SCRL.visible = true; }
  for (const k in LOC) LOC[k].visible = k === name; skyDome.visible = name === 'EXT';
  window.__loc = name;
}
