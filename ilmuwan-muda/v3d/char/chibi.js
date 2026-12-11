// Rafi, ilmuwan muda Indonesia — cel-shade doff, gaya serial animasi.
// Rambut hitam berantakan, kulit sawo matang, goggle lab nangkring di dahi, jas lab putih di atas kemeja batik kawung,
// kartu ID berkalung, pulpen di saku dada + pulpen merah di kuping, celana navy, sepatu putih sol merah.
// makeChibi({THREE, RoundedBoxGeometry, mergeVertices}) -> { group, setPose(p), paintFace(e), parts, POSES }
// Satuan meter, kaki di y=0, depan = +z. Tinggi ±1.6 m, ±6 kepala. Nama fungsi dipertahankan biar import lama tetap jalan.
export function makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }) {
  const D = Math.PI / 180;
  // kepala dibangun di koordinat "dalam" (CY, RX..), lalu diskalakan HS dan dipasang di leher
  const CY = .90, RX = .245, RY = .30, RZ = .28, HS = .5;
  const HIP = .92, NECKY = 1.47, HEADC = 1.665;
  const TS = .86;               // torso dipendekkan (skala vertikal badan), kepala dikompensasi
  const LEGCUT = .22, BS = .8;    // proporsi ±4.5 kepala: kaki dipendekkan, badan diskalakan 80%, kepala besar
  const gm = new THREE.DataTexture(new Uint8Array([105, 165, 215, 255]), 4, 1, THREE.RedFormat); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
  const gmS = new THREE.DataTexture(new Uint8Array([160, 200, 232, 255]), 4, 1, THREE.RedFormat); gmS.minFilter = gmS.magFilter = THREE.NearestFilter; gmS.needsUpdate = true;
  const mat = (color, o = {}) => { const { roughness, metalness, ...r } = o; return new THREE.MeshToonMaterial({ color, gradientMap: gm, ...r }); };
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const canvasTex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; };

  /* ---------- tekstur ---------- */
  // batik kawung: empat kelopak lonjong mengelilingi titik, krem di atas merah bata
  const batik = canvasTex(256, 256, (x, W, H) => {
    x.fillStyle = '#7a3b2c'; x.fillRect(0, 0, W, H);
    const cell = 64;
    for (let gy = -1; gy <= 4; gy++) for (let gx = -1; gx <= 4; gx++) { const cx = gx * cell + (gy % 2 ? cell / 2 : 0), cy = gy * cell;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; x.save(); x.translate(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); x.rotate(a);
        x.beginPath(); x.ellipse(0, 0, 13, 7.5, 0, 0, 7); x.fillStyle = '#c9a678'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#3b1c15'; x.stroke();
        x.beginPath(); x.ellipse(0, 0, 5, 2.2, 0, 0, 7); x.fillStyle = '#3b1c15'; x.fill(); x.restore(); }
      x.fillStyle = '#3b1c15'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); }
    x.globalAlpha = .08; for (let i = 0; i < 3000; i++) { x.fillStyle = rnd() < .5 ? '#000' : '#fff'; x.fillRect(rnd() * W, rnd() * H, 2, 1); }
  }, [7, 5]);
  const canvas = canvasTex(256, 256, (x, W, H) => {          // katun jas lab
    x.fillStyle = '#efede7'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2500; i++) { x.globalAlpha = .1 + rnd() * .15; x.fillStyle = rnd() < .5 ? '#ffffff' : '#d8d4ca'; x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1); }
  }, [5, 7]);
  const card = canvasTex(128, 192, (x, W, H) => {            // kartu ID lab
    x.fillStyle = '#f7f5f0'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a4a9a'; x.fillRect(0, 0, W, 44); x.fillStyle = '#7fd8e8'; x.fillRect(0, 40, W, 5);
    x.fillStyle = '#c9a77a'; x.fillRect(34, 58, 60, 66); x.fillStyle = '#2e2420'; x.beginPath(); x.arc(64, 84, 18, 0, 7); x.fill(); x.fillStyle = '#b27a52'; x.beginPath(); x.arc(64, 90, 14, 0, 7); x.fill(); x.fillRect(46, 106, 36, 18);
    x.fillStyle = '#3a3a48'; for (const [y, w] of [[140, 80], [154, 60], [168, 70]]) x.fillRect((W - w) / 2, y, w, 6);
    x.fillStyle = '#fff'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('LAB', W / 2, 30);
  }, [1, 1]);
  card.wrapS = card.wrapT = THREE.ClampToEdgeWrapping;
  const hairTex = canvasTex(1024, 512, (x, W, H) => {
    x.fillStyle = '#2b221d'; x.fillRect(0, 0, W, H);
    const tones = ['#1b1512', '#3a2d25', '#241c18', '#47372c', '#150f0d'];
    for (let i = 0; i < 1500; i++) { const u = rnd() * W, y0 = rnd() * H * .8, len = 40 + rnd() * 160, bend = (rnd() - .5) * 20; x.strokeStyle = tones[(rnd() * tones.length) | 0]; x.globalAlpha = .45 + rnd() * .3; x.lineWidth = 1 + rnd() * 2.4;
      for (const du of [0, W, -W]) { x.beginPath(); x.moveTo(u + du, y0); x.quadraticCurveTo(u + du + bend, y0 + len * .5, u + du + bend * .4, y0 + len); x.stroke(); } }
  });
  const M = {
    skin: mat(0xb27a52, { gradientMap: gmS }), skinD: mat(0x96603f, { gradientMap: gmS }),
    hairT: mat(0xffffff, { map: hairTex }), hair: mat(0x2e2420), hairD: mat(0x211915), hairL: mat(0x3d2f27),
    parka: mat(0xffffff, { map: canvas, side: THREE.DoubleSide }), parkaL: mat(0xe6e3da, { side: THREE.DoubleSide }), parkaD: mat(0xdcd8ce), zip: mat(0xf4f2ed, { side: THREE.DoubleSide }),
    batik: mat(0xffffff, { map: batik, side: THREE.DoubleSide }), tee: mat(0xe7dcc3), cream: mat(0xe9dfc8), btn: mat(0xd8cbb0),
    pants: mat(0x343650), pantsL: mat(0x3f4262), canvasShoe: mat(0xf3f1ec), toe: mat(0xffffff), gum: mat(0xd93a48), soleD: mat(0x2a2c40), lace: mat(0xe0475b),
    metal: mat(0x8d8a80), card: mat(0xffffff, { map: card }), cord: mat(0x2a4a9a), penB: mat(0x2f5fc4), penK: mat(0x24242c),
    gogF: mat(0x2c3440), gogS: mat(0x3a3f4a), gogL: mat(0x7fd8e8, { transparent: true, opacity: .75 }),
    pen: mat(0xd93a48), white: mat(0xffffff),
  };
  { const b2 = batik.clone(); b2.repeat.set(1.5, 1.5); b2.needsUpdate = true; M.batikF = mat(0xffffff, { map: b2, side: THREE.DoubleSide }); }
  const mesh = (g, m, c = true) => { const o = new THREE.Mesh(g, m); o.castShadow = c; o.receiveShadow = true; return o; };
  const G = () => new THREE.Group();
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // lempengan tebal dari permukaan parametrik P(u,v) -> [x,y,z]
  function surfSolid(P, nu, nv, thick) {
    const pos = [], uv = [], idx = [], e = 1e-3;
    const nrm = (u, v) => { const a = P(Math.min(1, u + e), v), b = P(Math.max(0, u - e), v), c = P(u, Math.min(1, v + e)), d = P(u, Math.max(0, v - e));
      return V3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).cross(V3(c[0] - d[0], c[1] - d[1], c[2] - d[2])).normalize(); };
    const pt = (u, v, sgn) => { const p = P(u, v), n = nrm(u, v); return [p[0] + n.x * sgn * thick / 2, p[1] + n.y * sgn * thick / 2, p[2] + n.z * sgn * thick / 2]; };
    const layer = (sgn, flip) => { const b = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...pt(i / nu, j / nv, sgn)); uv.push(i / nu, j / nv); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, bb = a + 1, c = a + nu + 1, d = c + 1; if (flip) idx.push(a, c, bb, bb, c, d); else idx.push(a, bb, c, bb, d, c); } };
    layer(1, false); layer(-1, true);
    const edge = (list) => { const b = pos.length / 3; for (const [u, v] of list) { pos.push(...pt(u, v, 1)); pos.push(...pt(u, v, -1)); uv.push(u, v, u, v); }
      for (let k = 0; k < list.length - 1; k++) { const a = b + k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
    const L = (n, f) => Array.from({ length: n + 1 }, (_, k) => f(k / n));
    edge(L(nu, t => [t, 0])); edge(L(nv, t => [1, t])); edge(L(nu, t => [1 - t, 1])); edge(L(nv, t => [0, 1 - t]));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // gumpalan rambut: tabung meruncing, penampang pipih
  function lockGeo(pts, r0, flat = .5) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), NS = 16, NR = 7, fr = cv.computeFrenetFrames(NS, false), pos = [], idx = [];
    for (let i = 0; i <= NS; i++) { const t = i / NS, p = cv.getPointAt(t), r = r0 * Math.pow(1 - t, .7) * (t < .2 ? .75 + 1.25 * t : 1), N = fr.normals[i], B = fr.binormals[i];
      for (let k = 0; k < NR; k++) { const a = k / NR * Math.PI * 2; pos.push(p.x + (N.x * Math.cos(a) + B.x * Math.sin(a) * flat) * r, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a) * flat) * r, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a) * flat) * r); } }
    for (let i = 0; i < NS; i++) for (let k = 0; k < NR; k++) { const a = i * NR + k, b = i * NR + (k + 1) % NR, c = a + NR, d = b + NR; idx.push(a, b, c, b, d, c); }
    const p0 = cv.getPointAt(0), ci = pos.length / 3; pos.push(p0.x, p0.y, p0.z); for (let k = 0; k < NR; k++) idx.push(ci, (k + 1) % NR, k);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // pakaian: tabung dari profil [[r,y]..] dengan celah depan gap(y), lipatan fold(phi,y)
  const ZS = .72;
  const interp = (P, y) => { if (y <= P[0][1]) return P[0][0]; for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][1]) { const k = (y - P[i][1]) / (P[i + 1][1] - P[i][1]); return P[i][0] + (P[i + 1][0] - P[i][0]) * k; } return P[P.length - 1][0]; };
  function garment(prof, gap, fold, NU = 110, NV = 60, hemWave = 0) {
    const y0 = prof[0][1], y1 = prof[prof.length - 1][1], pos = [], uv = [], idx = [];
    for (let j = 0; j <= NV; j++) { const yy = y0 + (y1 - y0) * j / NV; for (let i = 0; i <= NU; i++) { const g = gap(yy), phi = g + (Math.PI * 2 - 2 * g) * i / NU, r = interp(prof, yy) + fold(phi, yy), y = yy + (j === 0 ? hemWave * Math.sin(phi * 7) : 0);
      pos.push(Math.sin(phi) * r, y, Math.cos(phi) * r * ZS); uv.push(phi / (Math.PI * 2), yy); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const onCloth = (prof, phi, y, lift) => { const r = interp(prof, y) + lift; return [Math.sin(phi) * r, y, Math.cos(phi) * r * ZS]; };
  const faceRot = (phi) => Math.atan2(Math.sin(phi), Math.cos(phi) / ZS);

  const root = G(), spine = G(); spine.position.y = HIP - LEGCUT; root.add(spine);
  const abs = G(); abs.position.y = -HIP * TS; abs.scale.y = TS; spine.add(abs);                 // koordinat dunia (y absolut) di dalam spine

  /* ---------- kaki: chino cokelat + sepatu kanvas ---------- */
  const legs = [], LK = (.90 - LEGCUT - .055) / .77;   // panjang tungkai menyesuaikan biar sol pas di lantai
  for (const s of [-1, 1]) {
    const hip = G(); hip.position.set(s * .072, .90 - LEGCUT, 0); root.add(hip);
    const thigh = mesh(new THREE.CapsuleGeometry(.062, .25, 6, 16), M.pants); thigh.position.y = -.19 * LK; thigh.scale.y = LK; hip.add(thigh);
    const kn = G(); kn.position.y = -.395 * LK; hip.add(kn);
    kn.add(mesh(new THREE.SphereGeometry(.055, 14, 12), M.pants));
    const shin = mesh(new THREE.CylinderGeometry(.055, .052, .31, 16), M.pants); shin.position.y = -.165 * LK; shin.scale.y = LK; kn.add(shin);
    const roll = mesh(new THREE.TorusGeometry(.052, .012, 8, 24), M.pantsL); roll.rotation.x = Math.PI / 2; roll.position.y = -.3 * LK; kn.add(roll);
    const foot = G(); foot.position.y = -.375 * LK; kn.add(foot);
    const ank = mesh(new THREE.CylinderGeometry(.04, .042, .05, 14), M.skin); ank.position.y = .045; foot.add(ank);
    const up = mesh(new THREE.SphereGeometry(1, 28, 20), M.canvasShoe); up.scale.set(.054, .045, .12); up.position.set(0, -.004, .035); foot.add(up);
    const toe = mesh(new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.6), M.toe); toe.scale.set(.05, .034, .052); toe.position.set(0, -.02, .1); toe.rotation.x = .25; foot.add(toe);
    const gum = mesh(new THREE.CylinderGeometry(1, 1, 1, 32), M.gum); gum.scale.set(.058, .024, .132); gum.position.set(0, -.036, .04); foot.add(gum);
    const sole = mesh(new THREE.CylinderGeometry(1, 1, 1, 32), M.soleD); sole.scale.set(.057, .008, .13); sole.position.set(0, -.051, .04); foot.add(sole);
    for (let i = 0; i < 4; i++) { const z = .015 + i * .022, y = .045 * Math.sqrt(Math.max(0, 1 - ((z - .035) / .12) ** 2)) - .002; const l = mesh(new THREE.BoxGeometry(.036, .005, .006), M.lace, false); l.position.set(0, y, z); l.rotation.x = -.3; foot.add(l); }
    legs.push({ hip, kn, foot });
  }

  /* ---------- badan: kaos krem, kemeja batik kawung terbuka di atas, parka army oversized ---------- */
  const teeP = [[.148, 1.18], [.152, 1.3], [.125, 1.4], [.07, 1.455], [.05, 1.47]];
  abs.add(mesh(garment(teeP, () => 0, () => 0, 48, 10), M.tee));
  const shirtP = [[.18, .78], [.176, .8], [.168, .9], [.162, 1.0], [.16, 1.1], [.164, 1.22], [.168, 1.3], [.152, 1.37], [.12, 1.415], [.082, 1.455], [.07, 1.465]];
  const shirtGap = y => (y > 1.28 ? 1.5 + 19 * sm(1.28, 1.46, y) : 1.5) * D;
  abs.add(mesh(garment(shirtP, shirtGap, (p, y) => .004 * Math.sin(p * 7 + y * 4) * sm(1.0, .74, y), 110, 50, 0), M.batik));
  for (const y of [1.24, 1.12, 1.0, .88]) { const b = mesh(new THREE.CylinderGeometry(.008, .008, .005, 12), M.btn); const [x, yy, z] = onCloth(shirtP, 0, y, .004); b.position.set(x - .008, yy, z); b.rotation.x = Math.PI / 2; abs.add(b); }
  // jas lab: terbuka di depan, sampai pertengahan paha, sedikit mengembang di bawah
  const parkaP = [[.204, .8], [.196, .87], [.19, .94], [.184, 1.04], [.184, 1.14], [.19, 1.24], [.192, 1.3], [.176, 1.36], [.148, 1.405], [.112, 1.44], [.092, 1.46]];
  const parkaGap = y => (20 + 22 * sm(1.12, 1.46, y)) * D;
  const parkaFold = (p, y) => (.004 + .007 * sm(1.0, .8, y)) * (.6 * Math.sin(p * 8 + 1.1 + y * 3) + .4 * Math.sin(p * 13 - .4 + y * 7));
  const parka = mesh(garment(parkaP, parkaGap, parkaFold, 120, 70, .003), M.parka); abs.add(parka);
  // tepi depan jas (lipatan kain)
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = .805 + v * .64, phi = s * (parkaGap(y) + u * .07); return onCloth(parkaP, phi, y, parkaFold(phi, y) + .003); }, 2, 34, .006), M.zip));
  // kerah jas: rebah melingkar leher + kelepak (lapel) terlipat
  { const c = mesh(new THREE.TorusGeometry(.09, .016, 10, 36, Math.PI * 1.5), M.parka); c.rotation.set(-Math.PI / 2, 0, -.25 * Math.PI); c.position.y = 1.458; c.scale.set(1.04, ZS * 1.18, 1.2); abs.add(c); }
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = 1.45 - v * .26, phi = s * (parkaGap(y) + u * (.42 - .36 * v)); return onCloth(parkaP, phi, y, .013 + parkaFold(phi, y) + .006 * (1 - u)); }, 8, 12, .007), M.parka));
  // saku: satu di dada kiri (isi pulpen), dua besar di bawah (tempat tangan)
  for (const [phi, y, w, h] of [[.62, 1.2, .075, .08], [.82, .9, .11, .11], [-.82, .9, .11, .11]]) {
    const [x, yy, z] = onCloth(parkaP, phi, y, .006 + parkaFold(phi, y)), ry = faceRot(phi);
    const pk = mesh(new RoundedBoxGeometry(w, h, .008, 2, .003), M.parkaL); pk.position.set(x, yy, z); pk.rotation.y = ry; abs.add(pk);
    const hem = mesh(new THREE.BoxGeometry(w, .008, .01), M.parkaD); const [hx, hy, hz] = onCloth(parkaP, phi, y + h / 2 - .006, .009 + parkaFold(phi, y)); hem.position.set(hx, hy, hz); hem.rotation.y = ry; abs.add(hem);
  }
  // pulpen di saku dada
  { const [x, y, z] = onCloth(parkaP, .62, 1.24, .008), ry = faceRot(.62);
    [[-.025, M.penB, .1], [0, M.pen, -.06], [.024, M.penK, .05]].forEach(([dx, m, rz], i) => { const pg = G(); pg.position.set(x, y, z); pg.rotation.y = ry; abs.add(pg);
      const b = mesh(new THREE.CapsuleGeometry(.0065, .075, 3, 8), m, false); b.position.set(dx, .025 + i * .004, -.004); b.rotation.z = rz; pg.add(b);
      const cp = mesh(new THREE.BoxGeometry(.004, .03, .004), M.metal, false); cp.position.set(dx + .002, .045 + i * .004, .004); cp.rotation.z = rz; pg.add(cp); }); }
  // kerah kemeja batik keluar menimpa parka
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = 1.462 - v * .1, phi = s * (shirtGap(y) + .02 + u * (.55 - .3 * v)); return onCloth(parkaP, phi, y, .02 + .012 * (1 - v)); }, 8, 6, .006), M.batikF));
  // leher
  { const neck = mesh(new THREE.CylinderGeometry(.042, .048, .12, 20), M.skin); neck.position.y = 1.49; abs.add(neck); }
  // kartu ID berkalung: tali dari belakang leher, kartu menggantung di depan kemeja
  const lanyard = G(); abs.add(lanyard);
  { const cz = interp(shirtP, 1.16) * ZS + .012;
    for (const s of [-1, 1]) { const cv = new THREE.CatmullRomCurve3([V3(s * .05, 1.47, -.02), V3(s * .062, 1.45, .045), V3(s * .045, 1.38, .1), V3(s * .02, 1.27, cz - .005), V3(s * .006, 1.205, cz)]);
      lanyard.add(mesh(new THREE.TubeGeometry(cv, 24, .0045, 6, false), M.cord, false)); }
    const cl = mesh(new THREE.BoxGeometry(.012, .018, .006), M.metal, false); cl.position.set(0, 1.2, cz); lanyard.add(cl);
    const cd = mesh(new THREE.BoxGeometry(.06, .088, .004), [M.white, M.white, M.white, M.white, M.card, M.white], false); cd.position.set(0, 1.145, cz + .004); cd.rotation.x = -.06; lanyard.add(cd); }

  /* ---------- tangan: lengan parka longgar, manset mengerut ---------- */
  const mkArm = (side) => {
    const sg = G(); sg.position.set(side * .178, 1.33, 0); abs.add(sg);
    { const sh = mesh(new THREE.SphereGeometry(.05, 16, 12), M.parka); sh.position.set(-side * .01, -.005, 0); sg.add(sh); }
    const upper = mesh(new THREE.CapsuleGeometry(.048, .17, 6, 14), M.parka); upper.position.y = -.135; sg.add(upper);
    const eg = G(); eg.position.y = -.27; sg.add(eg);
    eg.add(mesh(new THREE.SphereGeometry(.047, 14, 12), M.parka));
    const lower = mesh(new THREE.CylinderGeometry(.047, .045, .2, 16), M.parka); lower.position.y = -.105; eg.add(lower);
    const cuff = mesh(new THREE.CylinderGeometry(.04, .045, .04, 16), M.parkaD); cuff.position.y = -.22; eg.add(cuff);
    const hg = G(); hg.position.y = -.27; hg.scale.setScalar(.9); eg.add(hg);
    const palm = mesh(new RoundedBoxGeometry(.055, .07, .032, 3, .014), M.skin); hg.add(palm);
    const fing = mesh(new RoundedBoxGeometry(.052, .045, .03, 3, .013), M.skin); fing.position.set(0, -.052, .006); fing.rotation.x = .35; hg.add(fing);
    const th = mesh(new THREE.CapsuleGeometry(.011, .03, 4, 8), M.skin); th.position.set(-side * .03, -.012, .016); th.rotation.set(.3, 0, side * .5); hg.add(th);
    return { sg, eg, hg };
  };
  const armL = mkArm(1), armR = mkArm(-1);

  /* ---------- kepala: satu mesh, tirus, tulang pipi + pipi agak cekung, hidung ---------- */
  const neckG = G(); neckG.position.y = NECKY; abs.add(neckG);
  const headS = G(); headS.scale.set(HS / BS, HS / BS / TS, HS / BS); headS.position.y = HEADC - NECKY; neckG.add(headS);
  const headG = G(); headG.position.y = -CY; headS.add(headG);
  const gs = (x, y, x0, y0, sx, sy) => Math.exp(-(((x - x0) / sx) ** 2 + ((y - y0) / sy) ** 2));
  // parameter profil wajah (bisa di-tweak tanpa menulis ulang mesh)
  const FACE = { foreheadSlope: .035, noseProjection: .7, lipProjection: .6, chinProjection: 1.1, jawWidth: .3, jawAngle: .1 };
  const sculpt = (x, y, z) => { const f = sm(.15, .75, z), NP = FACE.noseProjection, LP = FACE.lipProjection; let d = 0;
    d += .06 * NP * gs(x, y, 0, -.1, .07, .2) * f;                    // batang hidung dari pangkal alis
    d += .09 * NP * gs(x, y, 0, -.27, .085, .075) * f;                 // ujung hidung
    d += .03 * NP * (gs(x, y, .1, -.3, .06, .045) + gs(x, y, -.1, -.3, .06, .045)) * f;   // cuping hidung
    for (const s of [-1, 1]) {
      d += .045 * gs(x, y, s * .32, .18, .2, .07) * f;                 // tulang alis
      d -= .05 * gs(x, y, s * .36, -.04, .15, .1) * f;                 // rongga mata
      d += .045 * gs(x, y, s * .6, -.15, .16, .11) * sm(0, .5, z);     // tulang pipi
      d -= .055 * gs(x, y, s * .55, -.47, .15, .14) * sm(-.1, .5, z);  // pipi agak cekung
    }
    d -= .012 * gs(x, y, 0, -.37, .06, .04) * f;                       // lekuk filtrum di bawah hidung
    d += .04 * LP * gs(x, y, 0, -.44, .13, .04) * f;                   // bidang bibir atas
    d += .035 * LP * gs(x, y, 0, -.52, .11, .035) * f;                 // bidang bibir bawah
    d -= .025 * gs(x, y, 0, -.61, .13, .04) * f;                       // lekuk antara bibir bawah dan dagu
    d += .035 * gs(x, y, 0, -.85, .16, .12);                           // dagu
    return d; };
  const shape = (x, y, z, extra = 0) => {
    let X = x, Y = y, Z = z;
    if (y < 0) { const r0 = Math.sqrt(Math.max(0, 1 - y * y)); const rt = r0 + (Math.pow(1 + y, .7) - r0) * .6, k = r0 < 1e-5 ? 0 : rt / r0;
      const kz = 1 - (1 - k) * (z > 0 ? .4 : 1), kx = k + (1 - k) * FACE.jawWidth * sm(.1, -.7, z);   // depan tidak ikut menyempit; rahang belakang tetap lebar
      X = x * kx; Y = y * .98 + FACE.jawAngle * sm(.3, 1, -y) * sm(.1, -.6, z); Z = z * kz; }   // jawAngle: bawah-belakang naik -> sudut mandibula
    const k = 1 + sculpt(x, y, z) + extra; X *= k; Y *= k; Z *= k;
    if (y > .1) Z -= FACE.foreheadSlope * sm(.1, .85, y) * sm(.1, 1, z);       // dahi miring halus ke pangkal hidung
    if (y < 0) Z += .12 * sm(0, 1, -y) * (.6 + .4 * sm(-.2, .6, z)) + .12 * FACE.chinProjection * Math.exp(-((x / .3) ** 2 + ((y + .88) / .17) ** 2)) * sm(-.6, .2, z);   // dagu maju menyeimbangkan hidung & bibir
    return [X * RX, CY + Y * RY, Z * RZ];
  };
  const smooth = (g) => { if (mergeVertices) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-5); } g.computeVertexNormals(); return g; };
  const headGeo = (() => { const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shape(p.getX(i), p.getY(i), p.getZ(i))); return smooth(g); })();
  headG.add(mesh(headGeo, M.skin));
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.05, 14, 12), M.skin); e.position.set(s * (RX - .004), CY - .04, -.01); e.scale.set(.45, 1, .75); headG.add(e);
    const ei = mesh(new THREE.SphereGeometry(.03, 10, 8), M.skinD); ei.position.set(s * (RX + .008), CY - .04, -.003); ei.scale.set(.3, .8, .6); headG.add(ei); }

  /* ---------- rambut: hitam, gondrong tanggung, bergelombang, belah samping, satu jumput jatuh ke alis ---------- */
  const dirv = (th, ph) => V3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
  const onHead = (d, off) => shape(d.x, d.y, d.z, off);
  // dasar rambut (cangkang bertekstur) menutup kulit kepala
  { const g = new THREE.SphereGeometry(1, 160, 110), pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) { let cx = 0, cyy = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += pos.getX(idx[i + k]); cyy += pos.getY(idx[i + k]); cz += pos.getZ(idx[i + k]); } cx /= 3; cyy /= 3; cz /= 3;
      const ok = cyy < -.42 ? (cz < -.25 && cyy > -.7) : (cz < -.1 ? true : cyy > .42 - .62 * sm(.55, .99, Math.abs(cx))); if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    g.setIndex(keep);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ph = Math.atan2(x, z); pos.setXYZ(i, ...shape(x, y, z, .05 + .012 * Math.sin(ph * 22 + y * 9) - sculpt(x, y, z))); }
    g.computeVertexNormals(); headG.add(mesh(g, M.hairT, false)); }
  const hat = G(); headG.add(hat);   // slot aksesori kepala (dipertahankan buat API lama)
  const hairG = G(); headG.add(hairG);
  const pick = () => { const r = rnd(); return r < .25 ? M.hairD : r < .4 ? M.hairL : M.hair; };
  // helai dari arah S ke E di permukaan kepala (nlerp), gelombang menyamping, ekor bebas opsional
  const strand = (S, E, { n = 8, o0 = .075, o1 = .055, wave = .05, wf = 2, lift = .03, tail = null, r = .045, flat = .45 } = {}) => {
    const W = V3().crossVectors(S, E).normalize(), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, d = S.clone().multiplyScalar(1 - t).add(E.clone().multiplyScalar(t)).addScaledVector(W, wave * Math.sin(t * Math.PI * wf)).normalize();
      pts.push(onHead(d, o0 + (o1 - o0) * t + lift * Math.sin(t * Math.PI))); }
    if (tail) for (const [th, ph, off] of tail) pts.push(onHead(dirv(th, ph), off));
    hairG.add(mesh(lockGeo(pts, r, flat), pick(), false));
  };
  // rambut berantakan: helai menyebar ke segala arah, ujung mencuat, poni jatuh tak beraturan
  const R = (a, b) => a + (b - a) * rnd();
  // mahkota: helai pendek dari ubun-ubun, ujungnya berdiri/mencuat
  for (let k = 0; k < 16; k++) { const ph = k / 16 * Math.PI * 2 + R(-.2, .2), th0 = R(.1, .35), th1 = th0 + R(.45, .7), ph1 = ph + R(-.5, .5);
    strand(dirv(th0, ph), dirv(th1, ph1), { o0: .075, o1: .08, lift: .04, wave: R(-.08, .08), r: R(.048, .062), tail: [[th1 + R(-.05, .15), ph1 + R(-.3, .3), R(.22, .36)]] }); }
  // poni: gumpalan jatuh ke dahi, panjang beda-beda, ada yang nyangkut ke samping
  for (let k = 0; k < 10; k++) { const ph = -.85 + k * .19 + R(-.05, .05), thE = R(1.12, 1.3), phE = ph + R(-.25, .25);
    strand(dirv(R(.35, .6), ph * .6), dirv(thE, phE), { o0: .08, o1: .06, lift: .05, wave: R(-.14, .14), r: R(.048, .06), tail: [[thE + R(.1, .22), phE + R(-.3, .3), R(.05, .14)]] }); }
  // samping: menutup separuh kuping, ujung mencuat keluar
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const ph = s * (1.05 + k * .15 + R(-.04, .04));
    strand(dirv(R(.5, .7), s * (.8 + k * .14)), dirv(R(1.45, 1.6), ph), { o0: .075, o1: .065, lift: .025, wave: s * R(-.06, .08), r: R(.045, .056), tail: [[R(1.58, 1.72), ph + s * R(.1, .3), R(.2, .3)]] }); }
  // belakang: berlapis sampai tengkuk, ujung melenting acak
  for (let k = 0; k < 13; k++) { const ph = Math.PI + (k - 6) * .19;
    strand(dirv(.35, Math.PI + (k - 6) * .1), dirv(R(1.75, 1.95), ph), { o0: .075, o1: .07, lift: .025, wave: R(-.07, .07), r: R(.05, .064), tail: [[R(1.95, 2.1), ph + R(-.35, .35), R(.2, .34)]] }); }
  // jumputan besar mencuat keluar dari siluet (kesan bangun tidur / kebanyakan mikir)
  for (let k = 0; k < 9; k++) { const ph = k / 9 * Math.PI * 2 + R(-.25, .25) + .3, th = R(.55, 1.0);
    if (Math.cos(ph) > .55) continue;                       // jangan nutup goggle
    strand(dirv(th - .35, ph + R(-.2, .2)), dirv(th, ph), { n: 5, o0: .075, o1: .1, lift: .03, wave: R(-.06, .06), r: R(.065, .08), tail: [[th + R(.0, .15), ph + R(-.25, .25), R(.34, .48)]] }); }
  // dua jambul berdiri di ubun-ubun
  for (const [ph, h] of [[.3, .26], [-2.4, .2]]) { const p0 = onHead(dirv(.3, ph), .07), p1 = onHead(dirv(.18, ph - .3), h * .8), p2 = onHead(dirv(.42, ph - 1), h);
    hairG.add(mesh(lockGeo([p0, p1, p2], .036, .55), M.hair, false)); }
  // goggle lab nangkring di dahi, tali melingkar di atas rambut
  const goggles = G(); hat.add(goggles);
  { const band = []; for (let i = 0; i <= 64; i++) { const ph = i / 64 * Math.PI * 2, th = .98 + .62 * (1 - Math.cos(ph)) / 2; band.push(V3(...onHead(dirv(th, ph), .155))); }
    goggles.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(band, true), 96, .014, 6, true), M.gogS, false));
    for (const s of [-1, 1]) { const ph = s * .3, th = .92, c = V3(...onHead(dirv(th, ph), .18)), n = V3(...onHead(dirv(th, ph), .3)).sub(c).normalize();
      const g = G(); g.position.copy(c); g.quaternion.setFromUnitVectors(V3(0, 1, 0), n); goggles.add(g);
      const fr = mesh(new THREE.CylinderGeometry(.06, .066, .04, 24), M.gogF); g.add(fr);
      const ln = mesh(new THREE.CylinderGeometry(.05, .05, .01, 24), M.gogL, false); ln.position.y = .021; g.add(ln);
      const rim = mesh(new THREE.TorusGeometry(.053, .007, 6, 24), M.gogS, false); rim.rotation.x = Math.PI / 2; rim.position.y = .024; g.add(rim); }
    const br = V3(...onHead(dirv(.9, 0), .19)); const bridge = mesh(new THREE.CapsuleGeometry(.01, .03, 3, 6), M.gogF); bridge.position.copy(br); bridge.rotation.z = Math.PI / 2; goggles.add(bridge); }
  // pulpen merah terselip di kuping kanan (x-)
  const pen = G(); headG.add(pen);
  { const b = mesh(new THREE.CapsuleGeometry(.012, .14, 4, 8), M.pen, false); pen.add(b); const t = mesh(new THREE.CylinderGeometry(.005, .012, .025, 8), M.white, false); t.position.y = -.095; pen.add(t); const cp = mesh(new THREE.BoxGeometry(.007, .06, .007), M.pen, false); cp.position.set(.012, .04, 0); pen.add(cp);
    pen.position.set(-(RX + .02), CY - .02, .02); pen.rotation.set(.1, 0, .55); }

  /* ---------- wajah dilukis (mata sayu skeptis, alis naik sebelah, senyum miring) ---------- */
  const FW = .5, FH = .5, FY1 = CY + .2, CV = 1024, cvs = document.createElement('canvas'); cvs.width = CV; cvs.height = Math.round(CV * FH / FW);
  const cx = cvs.getContext('2d'), tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const faceGeo = (() => { const g = new THREE.SphereGeometry(1, 128, 96); const pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < pos.count; i++) { const [x, y, z] = shape(pos.getX(i), pos.getY(i), pos.getZ(i)); pos.setXYZ(i, x * 1.004, CY + (y - CY) * 1.004, z * 1.004); }
    for (let i = 0; i < idx.length; i += 3) { let ok = true; for (let k = 0; k < 3; k++) { const x = pos.getX(idx[i + k]), y = pos.getY(idx[i + k]), z = pos.getZ(idx[i + k]); if (z < .1 || Math.abs(x) > FW / 2 || y > FY1 || y < FY1 - FH) { ok = false; break; } } if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    g.setIndex(keep);
    const uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / FW + .5; uv[i * 2 + 1] = 1 - (FY1 - pos.getY(i)) / FH; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; })();
  const faceMat = new THREE.MeshToonMaterial({ map: tex, gradientMap: gmS, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  const face = mesh(faceGeo, faceMat, false); face.renderOrder = 2; headG.add(face);
  // browL/browR: angkat alis kiri/kanan (alis kiri = sisi x+). smirk: angkat sudut mulut kiri.
  const EXP = { mouth: 0, shape: 'flat', smirk: .8, blink: 0, lid: .3, brow: 0, browL: .55, browR: -.15, browTilt: .1, gx: .12, gy: -.05, blush: .25 };
  function paintFace(e = {}) {
    const E = { ...EXP, ...e }, c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvs.width, cvs.height);
    c.setTransform(cvs.width / FW, 0, 0, -cvs.height / FH, cvs.width / 2, cvs.height * (FY1 / FH)); c.lineCap = 'round'; c.lineJoin = 'round';
    const glow = (x, y, r, sy, rot, col) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); };
    for (const s of [-1, 1]) { glow(s * .135, CY - .135, .075, .5, s * -.55, 'rgba(85,42,26,.12)'); glow(s * .12, CY - .085, .045, .6, 0, `rgba(165,68,52,${.4 * E.blush})`); }
    glow(0, CY - .085, .025, .8, 0, 'rgba(160,75,55,.18)');
    const o = 1 - E.blink;
    for (const s of [-1, 1]) {
      const w = .046, h = .027 * o, raise = s > 0 ? E.browL : E.browR;
      c.save(); c.translate(s * .09, CY - .022); c.scale(s, 1);
      const eyePath = () => { c.beginPath(); c.moveTo(-w, -.002); c.bezierCurveTo(-w * .5, h * 1.25, w * .45, h * 1.2, w, -.004); c.bezierCurveTo(w * .5, -h * .85 - .004, -w * .5, -h * .8 - .004, -w, -.002); };
      const lidY = h * (1 - 2 * (E.lid - raise * .12)) + .004;
      if (o > .08) { eyePath(); c.fillStyle = '#f1ebe1'; c.fill(); c.save(); eyePath(); c.clip();
        const ix = E.gx * .016 * s, iy = E.gy * .012 - .002;
        c.fillStyle = '#4a2e1f'; c.beginPath(); c.arc(ix, iy, .021, 0, 7); c.fill(); c.strokeStyle = '#21130c'; c.lineWidth = .004; c.stroke();
        c.fillStyle = '#7a5236'; c.beginPath(); c.arc(ix, iy - .008, .011, 0, 7); c.fill();
        c.fillStyle = '#100b09'; c.beginPath(); c.arc(ix, iy, .009, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - .006, iy + .007, .0042, 0, 7); c.fill();
        c.fillStyle = '#a5704b'; c.beginPath(); c.moveTo(-w * 1.2, lidY - .002); c.quadraticCurveTo(0, lidY + .006, w * 1.2, lidY - .006); c.lineTo(w * 1.2, .08); c.lineTo(-w * 1.2, .08); c.fill();
        c.restore(); }
      c.strokeStyle = '#1c100b'; c.lineWidth = .0078; c.beginPath();
      if (o > .08) { c.moveTo(-w * 1.02, lidY - .003); c.quadraticCurveTo(0, lidY + .006, w * 1.15, lidY - .009); }
      else { c.moveTo(-w, -.004); c.quadraticCurveTo(0, -.012, w * 1.1, -.006); }
      c.stroke();
      c.strokeStyle = '#7d4c33'; c.lineWidth = .003; c.beginPath(); c.moveTo(-w * .7, h + .016 + raise * .006); c.quadraticCurveTo(0, h + .024 + raise * .008, w * .95, h + .008); c.stroke();
      if (o > .08) { c.strokeStyle = '#7a4a33'; c.lineWidth = .0028; c.beginPath(); c.moveTo(-w * .2, -h * .85 - .004); c.quadraticCurveTo(w * .5, -h * .8 - .006, w * .95, -.007); c.stroke(); }
      const by = .085 + (E.brow + raise) * .016, bi = by + E.browTilt * .012, bo = by - .004 + raise * .006;
      c.fillStyle = '#1f1512'; c.beginPath(); c.moveTo(-w * 1.05, bi - .007); c.quadraticCurveTo(-w * .2, bi + .012, w * .3, by + .01 + raise * .006); c.quadraticCurveTo(w * .9, by + .007, w * 1.3, bo); c.quadraticCurveTo(w * .8, by - .001, w * .3, by); c.quadraticCurveTo(-w * .3, bi - .002, -w * 1.05, bi - .007); c.fill();
      c.restore();
    }
    c.strokeStyle = '#7c4a33'; c.lineWidth = .004; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .013, CY - .106); c.lineTo(s * .024, CY - .101); c.stroke(); }
    const my = CY - .158, m = E.mouth, sk = E.smirk * .013;
    c.strokeStyle = '#5a2a22'; c.lineWidth = .0058;
    if (m < .05) { c.beginPath();
      if (E.shape === 'smile') { c.moveTo(-.034, my + .004); c.quadraticCurveTo(0, my - .014, .034, my + .004 + sk); }
      else if (E.shape === 'frown') { c.moveTo(-.032, my - .008); c.quadraticCurveTo(0, my + .01, .032, my - .008 + sk); }
      else { c.moveTo(-.032, my - .003); c.quadraticCurveTo(.004, my - .002, .034, my + sk * .8); }
      c.stroke();
      if (sk > .004) { c.lineWidth = .0035; c.beginPath(); c.moveTo(.036, my + sk * .8 + .004); c.quadraticCurveTo(.043, my + sk * .8, .04, my + sk * .8 - .006); c.stroke(); }
    } else { const w = E.shape === 'o' ? .015 + .008 * m : .028 + .01 * m, hh = .008 + .03 * m; c.fillStyle = '#4a1f1a';
      c.beginPath(); if (E.shape === 'o') c.ellipse(0, my - hh * .3, w, hh, 0, 0, 7); else { c.moveTo(-w, my); c.quadraticCurveTo(0, my + .004, w, my + sk); c.quadraticCurveTo(w * .7, my - hh, 0, my - hh); c.quadraticCurveTo(-w * .7, my - hh, -w, my); }
      c.fill(); c.stroke(); }
    c.strokeStyle = '#8f5a44'; c.lineWidth = .004; c.beginPath(); c.moveTo(-.013, my - .019); c.quadraticCurveTo(0, my - .023, .013, my - .019); c.stroke();
    tex.needsUpdate = true;
  }
  paintFace();

  /* ---------- pose ---------- */
  const P0 = { fwd: 3, lean: 0, twist: 0, tilt: 0, nod: 3, turn: 0, bob: 0, squash: 1, aL: [4, 0, 5], eL: 12, aR: [4, 0, -5], eR: 12, lL: [0, 0], lR: [0, 0], hands: 1 };
  const POSES = {
    idle: {},
    // santai: tangan di saku parka, bertumpu satu kaki, kepala agak miring
    pockets: { fwd: 5, lean: 2, nod: 5, tilt: -5, turn: -8, aL: [8, 0, -2], eL: 42, aR: [8, 0, 2], eR: 42, lL: [4, 10], lR: [-2, 0], hands: 0 },
  };
  function setPose(p = {}) {
    const q = { ...P0, ...(typeof p === 'string' ? POSES[p] : p) };
    root.position.y = q.bob; root.scale.set(BS * (1 + (1 - q.squash) * .4), BS * q.squash, BS * (1 + (1 - q.squash) * .4));
    spine.rotation.set(q.fwd * D, q.twist * D, -q.lean * D);
    neckG.rotation.set(q.nod * D, q.turn * D, -q.tilt * D);
    armL.sg.rotation.set(q.aL[0] * D, q.aL[1] * D, q.aL[2] * D); armL.eg.rotation.x = -q.eL * D;
    armR.sg.rotation.set(q.aR[0] * D, q.aR[1] * D, q.aR[2] * D); armR.eg.rotation.x = -q.eR * D;
    armL.hg.visible = armR.hg.visible = !!q.hands;
    [legs[0], legs[1]].forEach((l, i) => { const v = i ? q.lR : q.lL; l.hip.rotation.x = v[0] * D; l.kn.rotation.x = v[1] * D; l.foot.rotation.x = -(v[0] - v[1]) * D * .6; });
  }
  setPose();
  // garis tepi tipis (inverted hull)
  const OL = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { thk: { value: .0032 }, col: { value: new THREE.Color(0x1d1218) } },
    vertexShader: 'uniform float thk; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*thk*(0.6+0.4*clamp(-mv.z*.35,0.,3.)); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
  const hulls = []; root.traverse(o => { if (o.isMesh && o !== face && o.geometry.type !== 'TubeGeometry') hulls.push(o); });
  hulls.forEach(o => { const h = new THREE.Mesh(o.geometry, OL); h.castShadow = false; h.receiveShadow = false; h.renderOrder = -1; o.add(h); });
  return { group: root, spine, neckG, headS, setPose, paintFace, POSES, parts: { armL, armR, legs, hat, goggles: hat.children[0], coat: parka, lanyard, hair: hairG, pen, face }, dims: { HEADC, NECKY, HS } };
}
export { makeChibi as makeHolden };
