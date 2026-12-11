/* ================= ROOM: lab seukuran manusia (±5,8 × 5,3 × 3,2 m). Dinding satu sisi (menghadap ke dalam) -> kamera di luar tetap bisa lihat ke dalam ================= */
const ROOM = { x0: -2.5, x1: 2.5, z0: -1.9, z1: 2.5, h: 3.1 };
scene.add(new THREE.HemisphereLight(0x8a7aaa, 0x3a2830, 0.7));
const sun = new THREE.DirectionalLight(0xffb87a, 2.6); sun.position.set(-5, 4.0, 1.0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 6; sun.shadow.blurSamples = 16;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 1, far: 16 }); scene.add(sun);
const rim = new THREE.DirectionalLight(0x6a8aff, 1.4); rim.position.set(4, 3, -3); scene.add(rim);
const tealFill = new THREE.PointLight(0x5fe8d8, 6, 7, 2); tealFill.position.set(1.4, 1.8, 1.0); scene.add(tealFill);
const bnc = new THREE.DirectionalLight(0xffd0a0, 0.6); bnc.position.set(0, -2, 4); scene.add(bnc);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o });
const cv2 = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function bottle(x, y, z, kind = 0, sc = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(sc);
  const liq = ['#8be1d0', '#c48bff', '#ffb45c', '#8bc8ff', '#f28bb8', '#c9f08b'][Math.floor(Math.random() * 6)];
  const glass = () => new THREE.MeshPhysicalMaterial({ color: 0xe8f0f6, roughness: .1, transmission: .6, thickness: .2, ior: 1.45, transparent: true, opacity: .5 });
  const lathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28), m);
  if (kind === 0) { g.add(lathe([[0, 0], [.14, 0], [.16, .04], [.15, .35], [.06, .4], [.06, .52], [.075, .55], [.075, .58], [0, .58]], glass())); g.add(lathe([[0, .02], [.12, .02], [.14, .04], [.125, .32], [0, .32]], std(liq, { roughness: .3, emissive: liq, emissiveIntensity: .25 }))); }
  else if (kind === 1) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .5, 24), glass()); b.position.y = .25; g.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(.125, .125, .32, 24), std(liq, { emissive: liq, emissiveIntensity: .2 })); l.position.y = .17; g.add(l); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, .07, 24), std(0x2a1a12)); cap.position.y = .53; g.add(cap); }
  else { g.add(lathe([[0, 0], [.2, 0], [.22, .03], [.2, .08], [.08, .4], [.065, .44], [.065, .55], [0, .55]], glass())); g.add(lathe([[0, .015], [.18, .015], [.2, .035], [.11, .25], [0, .25]], std(liq, { emissive: liq, emissiveIntensity: .3 }))); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
const WALLTEX = cv2(1536, 800, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a3550'); gr.addColorStop(.62, '#3b2a40'); gr.addColorStop(.62, '#2a1c24'); gr.addColorStop(1, '#241720'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalAlpha = .1; for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() > .5 ? '#000' : '#fff'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1); } g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * .62 - 2, w, 4); g.fillStyle = 'rgba(255,190,140,.12)'; g.fillRect(0, h * .62 + 2, w, 3);   // lis lambris
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x, h * .62 + 6); g.lineTo(x, h); g.stroke(); }   // panel kayu
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, h - 36, w, 36);   // plint
});
const FLOORTEX = cv2(1024, 1024, (g) => {
  g.fillStyle = '#4a2f22'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 20; i++) { const y = i * 52, w = 180 + Math.random() * 300;
    for (let x = ((i * 90) % 400) - 400; x < 1024; x += w) { g.fillStyle = `hsl(${18 + Math.random() * 8}, ${35 + Math.random() * 15}%, ${17 + Math.random() * 10}%)`; g.fillRect(x, y, w - 4, 48); g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + Math.random() * w, y); g.lineTo(x + Math.random() * w, y + 48); g.stroke(); } } }
});
FLOORTEX.wrapS = FLOORTEX.wrapT = THREE.RepeatWrapping; FLOORTEX.repeat.set(2.4, 2.1);
const RW = ROOM.x1 - ROOM.x0, RD = ROOM.z1 - ROOM.z0, RH = ROOM.h, RCX = (ROOM.x0 + ROOM.x1) / 2, RCZ = (ROOM.z0 + ROOM.z1) / 2;
{
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), std(0xffffff, { map: FLOORTEX, roughness: .55 })); floor.rotation.x = -Math.PI / 2; floor.position.set(RCX, 0, RCZ); floor.receiveShadow = true; scene.add(floor);
  const wm = (w) => { const t = WALLTEX.clone(); t.needsUpdate = true; t.repeat.set(1, 1); return std(0xffffff, { map: t, roughness: .95 }); };
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wm(w)); m.position.set(x, RH / 2, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  wall(RW, RCX, ROOM.z0, 0); wall(RD, ROOM.x0, RCZ, Math.PI / 2); wall(RD, ROOM.x1, RCZ, -Math.PI / 2); wall(RW, RCX, ROOM.z1, Math.PI);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), std(0x2a2030, { roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(RCX, RH, RCZ); scene.add(ceil);
  // balok plafon
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.16, .2, RD), std(0x1c1218)); b.position.set(-2.0 + i * 1.0, RH - .1, RCZ); b.castShadow = true; scene.add(b); }
  // kusen/tebal dinding luar (supaya dari luar kelihatan seperti diorama padat)
  for (const [w, h, d, x, y, z] of [[RW + .5, .3, .25, RCX, -.15, ROOM.z1 + .1], [RW + .5, .3, .25, RCX, -.15, ROOM.z0 - .1]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(0x120c10)); b.position.set(x, y, z); scene.add(b); }
}
const WINL = []; const PANES = [];
function windowOn(wall, px, py, pz, w, h, ry) {   // jendela hangat + berkas cahaya 3D
  const g = new THREE.Group(); g.position.set(px, py, pz); g.rotation.y = ry; scene.add(g);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w + .24, h + .24, .14), std(0x1a1014, { roughness: .6 })));
  const pm = new THREE.MeshBasicMaterial({ color: 0xfbb878, toneMapped: false }); PANES.push(pm);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pm); pane.position.z = .08; g.add(pane);
  for (const [bw, bh] of [[w, .05], [.05, h]]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, .1), std(0x1a1014)); mu.position.z = .1; g.add(mu); }
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + .4, .06, .26), std(0x3b2418)); sill.position.set(0, -h / 2 - .12, .1); sill.castShadow = true; g.add(sill);
  const wl = new THREE.PointLight(0xffb060, 5, 7, 2); wl.position.set(0, 0, .8); g.add(wl); WINL.push(wl);
  return g;
}
windowOn('L', ROOM.x0 + .06, 1.8, .3, 1.4, 1.5, Math.PI / 2);
windowOn('B', -1.5, 1.95, ROOM.z0 + .06, 1.0, 1.2, 0);
// berkas cahaya volumetrik palsu dari jendela kiri (sprite memanjang, aditif)
const SHAFTS = []; {
  const tex = cv2(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,200,140,.9)'); gr.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, 4.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: .22, toneMapped: false, fog: false }));
    m.position.set(-1.55 + i * .25, 1.2 - i * .06, .3 + (i - 1) * .45); m.rotation.set(0, Math.PI / 2, 0); m.rotateX(-1.0); m.rotation.z = 0; scene.add(m); SHAFTS.push(m); }
}
/* rak + botol di dinding belakang (lebih kecil, pas dengan tinggi manusia) */
function shelf(x, y, z, w = 1.6) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, .28), std(0x3b2418, { roughness: .9 })); s.position.set(x, y, z); s.castShadow = s.receiveShadow = true; scene.add(s);
  for (const sx of [-1, 1]) { const br = new THREE.Mesh(new THREE.BoxGeometry(.04, .2, .22), std(0x1a0f0a)); br.position.set(x + sx * (w / 2 - .1), y - .12, z); scene.add(br); } }
shelf(.9, 1.95, ROOM.z0 + .17, 2.1); shelf(.9, 2.5, ROOM.z0 + .17, 2.1);
for (let i = 0; i < 6; i++) bottle(-.05 + i * .3, 1.975, ROOM.z0 + .17, i % 3, .44);
for (let i = 0; i < 5; i++) bottle(.1 + i * .34, 2.525, ROOM.z0 + .17, (i + 1) % 3, .4);
/* meja kerja (3,2 × 1,0 m): mesin waktu di tepi depan supaya terjangkau tangan */
{ const top = new THREE.Mesh(new RoundedBoxGeometry(3.2, .12, 1.0, 4, .03), std(0x5b3a28, { roughness: .55 })); top.position.set(0.2, 1.0, -.6); top.castShadow = top.receiveShadow = true; scene.add(top);
  for (const [x, z] of [[-1.3, -.2], [1.7, -.2], [-1.3, -1.0], [1.7, -1.0]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.0, .12), std(0x3a2418)); l.position.set(x, .5, z); l.castShadow = true; scene.add(l); }
  const under = new THREE.Mesh(new THREE.BoxGeometry(2.9, .05, .8), std(0x2e1c14)); under.position.set(.2, .35, -.6); scene.add(under);
  const papers = new THREE.Mesh(new RoundedBoxGeometry(.4, .02, .28, 3, .006), std(0xf4ead0, { roughness: .9 })); papers.position.set(1.35, 1.07, -.42); papers.rotation.y = .3; papers.castShadow = true; scene.add(papers);
  const bk = new THREE.Mesh(new RoundedBoxGeometry(.26, .05, .36, 3, .012), std(0x4a1e2c, { roughness: .6 })); bk.position.set(-1.0, 1.085, -.62); bk.rotation.y = -.2; bk.castShadow = true; scene.add(bk);
  const bk2 = new THREE.Mesh(new RoundedBoxGeometry(.24, .045, .34, 3, .01), std(0x2a3b55, { roughness: .6 })); bk2.position.set(-1.0, 1.13, -.62); bk2.rotation.y = -.12; bk2.castShadow = true; scene.add(bk2);
  bottle(-.55, 1.06, -.5, 2, .6); bottle(-.3, 1.06, -.75, 0, .5); }
/* lampu gantung */
const LAMP = new THREE.PointLight(0xffc88a, 4, 8, 2); LAMP.position.set(.2, 2.55, -.2); scene.add(LAMP);
const BULB = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .82, .5).multiplyScalar(3), toneMapped: false })); BULB.position.set(.2, 2.6, -.2); scene.add(BULB);
{ const sh = new THREE.Mesh(new THREE.ConeGeometry(.3, .22, 32, 1, true), std(0x1d1519, { side: THREE.DoubleSide, metalness: .5, roughness: .4 })); sh.position.set(.2, 2.72, -.2); scene.add(sh);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .5, 6), std(0x0a0608)); cord.position.set(.2, 2.97, -.2); scene.add(cord); }
/* dinding kanan: poster tabel periodik + pintu + lemari kaca */
{ const c = cv2(900, 560, (g) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, 900, 560); const cols = ['#e8925a', '#5fe8d8', '#c48bff', '#f5c632', '#8bc8ff', '#f28bb8'];
    for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) { if (r === 0 && k > 0 && k < 17) continue; if (r < 3 && k > 1 && k < 12) continue; g.fillStyle = cols[(r + k * 3) % 6]; g.fillRect(30 + k * 47, 70 + r * 64, 42, 58); }
    g.fillStyle = '#3b2418'; g.font = 'bold 40px Georgia, serif'; g.fillText('TABEL PERIODIK', 290, 50); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .93), std(0xffffff, { map: c, roughness: .8 })); p.position.set(ROOM.x1 - .01, 2.0, -.9); p.rotation.y = -Math.PI / 2; scene.add(p);
  const door = new THREE.Mesh(new RoundedBoxGeometry(.08, 2.2, 1.0, 3, .02), std(0x4a2c1e, { roughness: .7 })); door.position.set(ROOM.x1 - .05, 1.1, 1.5); scene.add(door);
  const df = new THREE.Mesh(new THREE.BoxGeometry(.06, 2.3, 1.14), std(0x1a1014)); df.position.set(ROOM.x1 - .03, 1.15, 1.5); scene.add(df);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 10), std(0xd9a820, { metalness: .8, roughness: .3 })); kn.position.set(ROOM.x1 - .12, 1.05, 1.15); scene.add(kn);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.4, .12), new THREE.MeshBasicMaterial({ color: 0x5fe8d8, toneMapped: false })); sign.position.set(ROOM.x1 - .08, 2.45, 1.5); sign.rotation.y = -Math.PI / 2; scene.add(sign);
  // lemari kaca
  const cab = new THREE.Group(); cab.position.set(ROOM.x1 - .3, 0, -1.2); scene.add(cab);
  const body = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.9, .9), std(0x3b2418, { roughness: .8 })); body.position.y = .95; body.castShadow = true; cab.add(body);
  for (const y of [.45, .95, 1.45]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.46, .03, .8), std(0x5b3a28)); s.position.set(-.04, y, 0); cab.add(s); for (let i = 0; i < 3; i++) { const b = bottle(0, 0, 0, (i + Math.round(y * 3)) % 3, .4); scene.remove(b); b.position.set(-.08, y + .02, -.28 + i * .28); cab.add(b); } }
}
/* dinding depan: papan tulis rumus waktu (kelihatan saat kamera mengitari) + bangku */
{ const c = cv2(1024, 600, (g) => { g.fillStyle = '#eef0ee'; g.fillRect(0, 0, 1024, 600); g.strokeStyle = '#2a3b8a'; g.fillStyle = '#2a3b8a'; g.lineWidth = 5; g.font = 'bold 58px Georgia, serif';
    g.fillText("t' = t / √(1 − v²/c²)", 60, 120); g.font = 'bold 48px Georgia, serif'; g.fillText('E = mc²', 70, 230); g.fillStyle = '#b8323e'; g.fillText('Δt = ?', 70, 330); g.fillText('10 s ??', 640, 520);
    g.beginPath(); g.arc(780, 260, 120, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(780, 260); g.lineTo(780, 170); g.moveTo(780, 260); g.lineTo(840, 300); g.stroke();
    g.beginPath(); g.moveTo(60, 420); for (let x = 0; x < 480; x += 8) g.lineTo(60 + x, 470 - 40 * Math.sin(x / 30)); g.stroke(); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.17), std(0xffffff, { map: c, roughness: .5 })); b.position.set(-.9, 1.75, ROOM.z1 - .03); b.rotation.y = Math.PI; scene.add(b);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.27, .04), std(0xb9b4be, { metalness: .5, roughness: .4 })); bf.position.set(-.9, 1.75, ROOM.z1 - .01); scene.add(bf);
  const bench = new THREE.Mesh(new RoundedBoxGeometry(2.6, .08, .6, 3, .02), std(0x5b3a28, { roughness: .6 })); bench.position.set(.5, .9, ROOM.z1 - .38); bench.castShadow = bench.receiveShadow = true; scene.add(bench);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(2.4, .86, .55), std(0x2e1c14, { roughness: .9 })); bb.position.set(.5, .43, ROOM.z1 - .38); scene.add(bb);
  for (let i = 0; i < 5; i++) bottle(-.6 + i * .45, .94, ROOM.z1 - .4, i % 3, .5);
}
/* properti lantai: karpet, peti, bangku, kabel, tong, tanaman */
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), std(0xffffff, { map: cv2(512, 512, (g, w, h) => { g.fillStyle = '#5a2330'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d7a45a'; g.lineWidth = 8; for (let r = 40; r < 256; r += 52) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } g.fillStyle = '#1e5a58'; g.beginPath(); g.arc(256, 256, 46, 0, 7); g.fill(); }), roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, .008, .5); rug.receiveShadow = true; scene.add(rug);
  const crate = (x, z, s, ry, y = 0) => { const c = new THREE.Mesh(new RoundedBoxGeometry(s, s * .8, s, 2, .015), std(0x6a4a2c, { roughness: .8 })); c.position.set(x, y + s * .4, z); c.rotation.y = ry; c.castShadow = c.receiveShadow = true; scene.add(c); return c; };
  crate(ROOM.x0 + .35, 2.1, .55, .2); crate(ROOM.x0 + .32, 1.55, .45, -.1); crate(ROOM.x0 + .35, 1.85, .38, .5, .6); crate(ROOM.x1 - .75, 2.15, .45, .3);
  const stool = new THREE.Group(); stool.position.set(-1.5, 0, .55); scene.add(stool);
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .05, 24), std(0x5b3a28)); t.position.y = .62; t.castShadow = true; stool.add(t); for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .62, 8), std(0x2a2030, { metalness: .6 })); const a = i * 2.09; l.position.set(Math.cos(a) * .15, .31, Math.sin(a) * .15); l.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12); stool.add(l); } }
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(.2, .17, .45, 20), std(0x4a4f5a, { metalness: .6, roughness: .5 })); bin.position.set(ROOM.x0 + .3, .22, ROOM.z0 + .3); bin.castShadow = true; scene.add(bin);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(1.0, .98, -.3), new THREE.Vector3(1.2, .5, -.05), new THREE.Vector3(1.6, .02, .3), new THREE.Vector3(2.2, .02, .8)]), 40, .016, 8), std(0x15100d, { roughness: .6 })); scene.add(cable);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.14, .1, .26, 16), std(0x7a3a28)); pot.position.set(ROOM.x1 - .3, .13, ROOM.z1 - .35); scene.add(pot);
  for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), std(0x3a7a4a)); lf.scale.set(.5, 1.6, .15); lf.position.set(ROOM.x1 - .3 + Math.cos(i) * .06, .45 + (i % 3) * .06, ROOM.z1 - .35 + Math.sin(i) * .06); lf.rotation.set(Math.sin(i) * .6, i, Math.cos(i) * .6); scene.add(lf); }
  // pipa sepanjang dinding kiri + kotak sekering
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, RD - .2, 12), std(0x6a6f7a, { metalness: .8, roughness: .35 })); pipe.rotation.x = Math.PI / 2; pipe.position.set(ROOM.x0 + .1, 2.95, RCZ); scene.add(pipe);
  const fuse = new THREE.Mesh(new RoundedBoxGeometry(.5, .6, .12, 2, .02), std(0x3a4048, { metalness: .5, roughness: .5 })); fuse.position.set(ROOM.x0 + .08, 1.5, 1.6); fuse.rotation.y = Math.PI / 2; scene.add(fuse);
}
/* debu di berkas cahaya */
const DUST = (() => { const geo = new THREE.BufferGeometry(), N = 120, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { p[i * 3] = -2.2 + Math.random() * 3.5; p[i * 3 + 1] = .3 + Math.random() * 2.4; p[i * 3 + 2] = -1.5 + Math.random() * 3.5; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffdca0, size: 0.014, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })); scene.add(pts); return pts; })();
/* klasifikasi dekor dinding -> disembunyikan saat kamera berada di luar dinding itu (supaya tidak kelihatan dari belakang) */
const WALLDEC = { front: [], left: [], right: [], back: [], ceil: [] };
scene.children.forEach(o => { if (o.isLight || o.isPoints || !o.isObject3D) return; const p = new THREE.Vector3(); o.getWorldPosition(p);
  if (p.y > 2.9 || (o.geometry && o.geometry.type === 'PlaneGeometry' && Math.abs(p.y - RH) < .01)) { WALLDEC.ceil.push(o); return; }
  if (o.geometry && o.geometry.type === 'PlaneGeometry' && o.rotation.x === -Math.PI / 2 && p.y < .05) return;   // lantai & karpet
  if (o.geometry && o.geometry.type === 'PlaneGeometry' && o.material && o.material.map === undefined) return;
  if (p.y < .45 && !(o.geometry && o.geometry.type === 'PlaneGeometry') && p.z < ROOM.z1 - .6) return;
  if (Math.abs(p.z - ROOM.z1) < .12 && o.geometry && o.geometry.type === 'PlaneGeometry') return;  // dinding itu sendiri
  if (p.z > ROOM.z1 - .6 && p.y > .2) WALLDEC.front.push(o); else if (p.z > ROOM.z1 - .6) return; else if (false) 0; else if (p.x < ROOM.x0 + .2) WALLDEC.left.push(o); else if (p.x > ROOM.x1 - .3) WALLDEC.right.push(o); else if (p.z < ROOM.z0 + .35) WALLDEC.back.push(o); });
function wallVis(cam) {
  const c = cam.position, m = .15;
  WALLDEC.front.forEach(o => o.visible = !(c.z > ROOM.z1 + m)); WALLDEC.left.forEach(o => o.visible = !(c.x < ROOM.x0 - m));
  WALLDEC.right.forEach(o => o.visible = !(c.x > ROOM.x1 + m)); WALLDEC.back.forEach(o => o.visible = !(c.z < ROOM.z0 - m)); WALLDEC.ceil.forEach(o => o.visible = !(c.y > RH + m));
}
const LABG = scene.children.filter(o => !o.isLight);   // semua isi lab (untuk disembunyikan saat di lokasi lain)
const LABL = [tealFill, LAMP, ...WINL];
