// Rafi, ilmuwan muda Indonesia — cel-shade doff, gaya serial animasi.
// Rambut hitam berantakan, kulit sawo matang, goggle lab nangkring di dahi, jas lab putih di atas kemeja batik kawung,
// kartu ID berkalung, pulpen di saku dada + pulpen merah di kuping, celana navy, sepatu putih sol merah.
// makeChibi({THREE, RoundedBoxGeometry, mergeVertices}) -> { group, setPose(p), paintFace(e), parts, POSES }
// Satuan meter, kaki di y=0, depan = +z. Tinggi ±1.6 m, ±6 kepala. Nama fungsi dipertahankan biar import lama tetap jalan.
export function makeTesla({ THREE, RoundedBoxGeometry, mergeVertices }) {
  const D = Math.PI / 180;
  // kepala dibangun di koordinat "dalam" (CY, RX..), lalu diskalakan HS dan dipasang di leher
  const CY = .90, RX = .238, RY = .312, RZ = .272, HS = .5;
  const HIP = .92, NECKY = 1.47, HEADC = 1.7;
  const TS = .86;               // torso dipendekkan (skala vertikal badan), kepala dikompensasi
  const LEGCUT = .22, BS = .8, TX = .93, TY = 1.1;    // proporsi ±4.5 kepala: kaki dipendekkan, badan diskalakan 80%, kepala besar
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
    x.fillStyle = '#14100d'; x.fillRect(0, 0, W, H);
    const tones = ['#0b0807', '#2b2019', '#120d0b', '#42332a', '#0a0706'];
    for (let i = 0; i < 1500; i++) { const u = rnd() * W, y0 = rnd() * H * .8, len = 40 + rnd() * 160, bend = (rnd() - .5) * 20; x.strokeStyle = tones[(rnd() * tones.length) | 0]; x.globalAlpha = .45 + rnd() * .3; x.lineWidth = 1 + rnd() * 2.4;
      for (const du of [0, W, -W]) { x.beginPath(); x.moveTo(u + du, y0); x.quadraticCurveTo(u + du + bend, y0 + len * .5, u + du + bend * .4, y0 + len); x.stroke(); } }
  });
  const M = {
    skin: mat(0xf1cdb0, { gradientMap: gmS }), skinD: mat(0xd9ae8c, { gradientMap: gmS }),
    hairT: mat(0xffffff, { map: hairTex }), hair: mat(0x2a201a), hairD: mat(0x171210), hairL: mat(0x4a3a2f),
    parka: mat(0x1b1b22, { side: THREE.DoubleSide }), parkaL: mat(0x2a2a33, { side: THREE.DoubleSide }), parkaD: mat(0x121217), zip: mat(0x23232b, { side: THREE.DoubleSide }), tie: mat(0x2c3142),
    batik: mat(0xf3f1ec, { side: THREE.DoubleSide }), tee: mat(0xf3f1ec), cream: mat(0xe9dfc8), btn: mat(0xcfcac0),
    pants: mat(0x1d1d24), pantsL: mat(0x2a2a33), canvasShoe: mat(0x17171b), toe: mat(0x24242a), gum: mat(0x17171b), soleD: mat(0x0b0b0d), lace: mat(0x17171b),
    metal: mat(0x8d8a80), card: mat(0xffffff, { map: card }), cord: mat(0x2a4a9a), penB: mat(0x2f5fc4), penK: mat(0x24242c),
    gogF: mat(0x2c3440), gogS: mat(0x3a3f4a), gogL: mat(0x7fd8e8, { transparent: true, opacity: .75 }),
    pen: mat(0xd93a48), white: mat(0xffffff),
  };
  M.batikF = mat(0xf3f1ec, { side: THREE.DoubleSide });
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
  const shirtP = [[.17, .85], [.17, .87], [.168, .9], [.162, 1.0], [.16, 1.1], [.164, 1.22], [.168, 1.3], [.152, 1.37], [.12, 1.415], [.082, 1.455], [.07, 1.465]];
  const shirtGap = y => (y > 1.28 ? 1.5 + 19 * sm(1.28, 1.46, y) : 1.5) * D;
  abs.add(mesh(garment(shirtP, shirtGap, (p, y) => .004 * Math.sin(p * 7 + y * 4) * sm(1.0, .74, y), 110, 50, 0), M.batik));
  for (const y of [1.24, 1.12, 1.0, .88]) { const b = mesh(new THREE.CylinderGeometry(.008, .008, .005, 12), M.btn); const [x, yy, z] = onCloth(shirtP, 0, y, .004); b.position.set(x - .008, yy, z); b.rotation.x = Math.PI / 2; abs.add(b); }
  // jas lab: terbuka di depan, sampai pertengahan paha, sedikit mengembang di bawah
  const parkaP = [[.19, .8], [.186, .87], [.18, .94], [.172, 1.04], [.172, 1.14], [.182, 1.24], [.188, 1.3], [.176, 1.36], [.148, 1.405], [.112, 1.44], [.092, 1.46]];
  const parkaGap = y => (12 + 27 * sm(1.1, 1.46, y)) * D;
  const parkaFold = (p, y) => (.002 + .002 * sm(1.0, .8, y)) * (.6 * Math.sin(p * 8 + 1.1 + y * 3) + .4 * Math.sin(p * 13 - .4 + y * 7));
  const parka = mesh(garment(parkaP, parkaGap, parkaFold, 120, 70, .003), M.parka); abs.add(parka);
  // tepi depan jas (lipatan kain)
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = .805 + v * .64, phi = s * (parkaGap(y) + u * .07); return onCloth(parkaP, phi, y, parkaFold(phi, y) + .003); }, 2, 34, .006), M.zip));
  // kerah jas: rebah melingkar leher + kelepak (lapel) terlipat
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = 1.45 - v * .26, phi = s * (parkaGap(y) + u * (.42 - .36 * v)); return onCloth(parkaP, phi, y, .013 + parkaFold(phi, y) + .006 * (1 - u)); }, 8, 12, .007), M.parka));
  // saku: satu di dada kiri (isi pulpen), dua besar di bawah (tempat tangan)
  for (const [phi, y, w, h] of [[.62, 1.2, .075, .08], [.82, .93, .085, .045], [-.82, .93, .085, .045]]) {
    const [x, yy, z] = onCloth(parkaP, phi, y, .006 + parkaFold(phi, y)), ry = faceRot(phi);
    const pk = mesh(new RoundedBoxGeometry(w, h, .008, 2, .003), M.parkaL); pk.position.set(x, yy, z); pk.rotation.y = ry; abs.add(pk);
    const hem = mesh(new THREE.BoxGeometry(w, .008, .01), M.parkaD); const [hx, hy, hz] = onCloth(parkaP, phi, y + h / 2 - .006, .009 + parkaFold(phi, y)); hem.position.set(hx, hy, hz); hem.rotation.y = ry; abs.add(hem);
  }
  // sapu tangan putih di saku dada
  { const [x, y, z] = onCloth(parkaP, .62, 1.235, .009), ry = faceRot(.62); const sq = mesh(new THREE.BoxGeometry(.05, .032, .006), M.white, false); sq.position.set(x, y, z); sq.rotation.set(0, ry, -.18); abs.add(sq); }
  // kerah kemeja batik keluar menimpa parka
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = 1.462 - v * .1, phi = s * (shirtGap(y) + .02 + u * (.55 - .3 * v)); return onCloth(parkaP, phi, y, .02 + .012 * (1 - v)); }, 8, 6, .006), M.batikF));
  // leher
  { const neck = mesh(new THREE.CylinderGeometry(.044, .05, .17, 20), M.skin); neck.position.y = 1.51; abs.add(neck); }
  // dasi gelap sempit
  { const tp = (u, v) => { const y = 1.41 - v * .27, phi = (u - .5) * (.17 + .05 * Math.sin(v * 3)) * (1 - .35 * v); return onCloth(shirtP, phi, y, .016); };
    abs.add(mesh(surfSolid(tp, 2, 12, .008), M.tie)); const kn = mesh(new RoundedBoxGeometry(.036, .03, .02, 2, .008), M.tie); const [kx, ky, kz] = onCloth(shirtP, 0, 1.425, .02); kn.position.set(kx, ky, kz); abs.add(kn); }
  // kartu ID berkalung: tali dari belakang leher, kartu menggantung di depan kemeja
  const lanyard = G();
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
    const cuff = mesh(new THREE.CylinderGeometry(.04, .045, .04, 16), M.batikF); cuff.position.y = -.22; eg.add(cuff);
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
  const sculpt = (x, y, z) => { const f = sm(.15, .75, z); let d = 0;
    d += .105 * gs(x, y, 0, -.08, .08, .2) * f;                        // batang hidung
    d += .15 * gs(x, y, 0, -.26, .1, .08) * f;                         // ujung hidung
    d += .05 * (gs(x, y, .11, -.29, .065, .05) + gs(x, y, -.11, -.29, .065, .05)) * f;
    for (const s of [-1, 1]) {
      d += .04 * gs(x, y, s * .33, .19, .2, .07) * f;                  // tulang alis
      d -= .05 * gs(x, y, s * .36, -.04, .15, .1) * f;                 // rongga mata
      d += .045 * gs(x, y, s * .6, -.15, .16, .11) * sm(0, .5, z);     // tulang pipi
      d -= .05 * gs(x, y, s * .55, -.47, .15, .14) * sm(-.1, .5, z);  // pipi agak cekung
    }
    d += .035 * gs(x, y, 0, -.47, .14, .05) * f;                       // bibir
    d += .045 * gs(x, y, 0, -.88, .26, .12) + .05 * (gs(x, y, .62, -.6, .2, .18) + gs(x, y, -.62, -.6, .2, .18)) * sm(-.1, .4, z);                           // dagu
    return d; };
  const shape = (x, y, z, extra = 0) => {
    let X = x, Y = y, Z = z;
    if (y < 0) { const r0 = Math.sqrt(Math.max(0, 1 - y * y)); const rt = r0 + (Math.pow(1 + y, .7) - r0) * .12, k = r0 < 1e-5 ? 0 : rt / r0; X = x * k; Y = y * .98; Z = z * k; }
    const k = 1 + sculpt(x, y, z) + extra; X *= k; Y *= k; Z *= k;
    if (y < 0) Z += .24 * sm(0, 1, -y) * (.6 + .4 * sm(-.2, .6, z));
    return [X * RX, CY + Y * RY, Z * RZ];
  };
  const smooth = (g) => { if (mergeVertices) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-5); } g.computeVertexNormals(); return g; };
  const headGeo = (() => { const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shape(p.getX(i), p.getY(i), p.getZ(i))); return smooth(g); })();
  headG.add(mesh(headGeo, M.skin));
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.05, 14, 12), M.skin); e.position.set(s * (RX - .004), CY - .04, -.01); e.scale.set(.45, 1, .75); headG.add(e);
    const ei = mesh(new THREE.SphereGeometry(.03, 10, 8), M.skinD); ei.position.set(s * (RX + .008), CY - .04, -.003); ei.scale.set(.3, .8, .6); headG.add(ei); }

  /* ---------- rambut: hitam, gondrong tanggung, bergelombang, belah samping, satu jumput jatuh ke alis ---------- */
  const HV = (x, y, z) => { const ph = Math.atan2(x, z), ax = Math.abs(x);
    return .03 + .003 * Math.sin(ph * 14 + y * 9)
      + .05 * sm(.45, .95, y) * sm(-.2, .8, z)                                  // volume atas depan
      + .075 * Math.exp(-(((x + .05) / .5) ** 2 + ((y - .8) / .2) ** 2)) * sm(.1, .6, z)   // jambul depan
      + .05 * sm(.25, .8, ax) * sm(-.2, .55, y) * (1 - sm(.6, .95, y)) * sm(-.7, .2, z)    // lebar di pelipis
      + .03 * sm(0, -.8, x) * sm(.3, .9, y)                                    // sisiran jatuh ke kiri
      + .04 * sm(-.2, -.9, z) * sm(-.4, .5, y)                                 // bulat belakang
      - .028 * sm(.9, 1, y); };                                                // pucuk kepala agak rata
  const dirv = (th, ph) => V3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
  const onHead = (d, off) => shape(d.x, d.y, d.z, off);
  // dasar rambut (cangkang bertekstur) menutup kulit kepala
  { const g = new THREE.SphereGeometry(1, 360, 240), pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) { let cx = 0, cyy = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += pos.getX(idx[i + k]); cyy += pos.getY(idx[i + k]); cz += pos.getZ(idx[i + k]); } cx /= 3; cyy /= 3; cz /= 3;
      const ok = cz < -.1 ? (cyy > -.02 - .5 * sm(-.15, -.65, cz) + .38 * sm(.3, .9, Math.abs(cx)) * sm(-.3, -.8, cz)) : (cz > -.1 && cyy < -.42 ? false : cyy > .62 - .52 * Math.pow(Math.abs(cx), 1.5) - .13 * Math.exp(-(((cx - .28) / .2) ** 2))); if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    g.setIndex(keep);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ph = Math.atan2(x, z); pos.setXYZ(i, ...shape(x, y, z, HV(x, y, z) - sculpt(x, y, z))); }
    g.computeVertexNormals(); headG.add(mesh(g, M.hairT, false)); }
  const hat = G(); headG.add(hat);  // (kosong)   // slot aksesori kepala (dipertahankan buat API lama)
  const hairG = G(); headG.add(hairG);
  const pick = () => { const r = rnd(); return r < .2 ? M.hairD : r < .5 ? M.hairL : M.hair; };
  // helai dari arah S ke E di permukaan kepala (nlerp), gelombang menyamping, ekor bebas opsional
  const strand = (S, E, { n = 8, o0 = .075, o1 = .055, wave = .05, wf = 2, lift = .03, tail = null, r = .045, flat = .45 } = {}) => {
    const W = V3().crossVectors(S, E).normalize(), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, d = S.clone().multiplyScalar(1 - t).add(E.clone().multiplyScalar(t)).addScaledVector(W, wave * Math.sin(t * Math.PI * wf)).normalize();
      pts.push(onHead(d, o0 + (o1 - o0) * t + lift * Math.sin(t * Math.PI))); }
    if (tail) for (const [th, ph, off] of tail) pts.push(onHead(dirv(th, ph), off));
    hairG.add(mesh(lockGeo(pts, r, flat), pick(), false));
  };
  // rambut klimis disisir ke belakang dari belahan samping: gumpalan pipih bertumpuk
  const R = (a, b) => a + (b - a) * rnd();
  const hl = (x) => .62 - .52 * Math.pow(Math.abs(x), 1.5) - .13 * Math.exp(-(((x - .28) / .2) ** 2));
  const onHair = (d, e) => shape(d.x, d.y, d.z, HV(d.x, d.y, d.z) - sculpt(d.x, d.y, d.z) + e);
  const startAt = (ph) => { let th = .9; for (let i = 0; i < 6; i++) { const x = Math.sin(th) * Math.sin(ph); th = Math.acos(Math.max(-.99, Math.min(.99, hl(x) - .015))); } return dirv(th, ph); };
  // pita rambut: lebar mengikuti permukaan kepala, tipis ke arah normal, ujung meruncing
  const ribbon = (pts, w, h) => {
    const cv = new THREE.CatmullRomCurve3(pts.map(q => V3(...q))), NS = 20, NR = 6, ctr = V3(0, CY, 0), pos = [], idx = [];
    for (let i = 0; i <= NS; i++) { const u = i / NS, q = cv.getPointAt(u), T = cv.getTangentAt(u), Nn = q.clone().sub(ctr).normalize(), Sd = T.clone().cross(Nn).normalize(), N2 = Sd.clone().cross(T).normalize();
      const ww = w * (u < .12 ? .55 + 3.7 * u : 1) * Math.pow(1 - u, .55), hh = h * (1 - .55 * u);
      for (let k = 0; k < NR; k++) { const an = k / NR * Math.PI * 2; pos.push(q.x + Sd.x * ww * Math.cos(an) + N2.x * hh * Math.sin(an), q.y + Sd.y * ww * Math.cos(an) + N2.y * hh * Math.sin(an), q.z + Sd.z * ww * Math.cos(an) + N2.z * hh * Math.sin(an)); } }
    for (let i = 0; i < NS; i++) for (let k = 0; k < NR; k++) { const a = i * NR + k, b = i * NR + (k + 1) % NR, c = a + NR, d = b + NR; idx.push(a, c, b, b, c, d); }
    const q0 = cv.getPointAt(0), ci = pos.length / 3; pos.push(q0.x, q0.y, q0.z); for (let k = 0; k < NR; k++) idx.push(ci, k, (k + 1) % NR);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const lock = (S, E, { n = 14, lift = .02, wave = .04, wf = 1.5, w = .03, h = .009, e0 = .03, e1 = .026 } = {}) => {
    const W = V3().crossVectors(S, E).normalize(), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, d = S.clone().multiplyScalar(1 - t).add(E.clone().multiplyScalar(t)).addScaledVector(W, wave * Math.sin(t * Math.PI * wf)).normalize();
      pts.push(onHair(d, e0 + (e1 - e0) * t + lift * Math.sin(t * Math.PI))); }
    hairG.add(mesh(ribbon(pts, w, h), pick(), false)); };
  // sapuan utama: dari garis rambut ke belakang kepala
  for (let k = 0; k < 17; k++) { const f = k / 16, ph = (f - .5) * 2.5 + .12, right = ph > .38;
    const S = startAt(ph), E = dirv(R(1.4, 1.7), (ph >= 0 ? Math.PI : -Math.PI) - .45 * ph + R(-.1, .1));
    lock(S, E, { wave: R(.015, .04) * (rnd() < .5 ? -1 : 1), wf: R(1.1, 1.9), w: R(.026, .034), lift: R(.008, .02) }); }
  // lapis kedua: tumpukan lebih tinggi supaya siluet tidak mulus
  for (let k = 0; k < 9; k++) { const f = k / 8, ph = (f - .5) * 1.5 - .1;
    const S = startAt(ph); S.y += .08; S.normalize(); const E = dirv(R(1.2, 1.45), (ph >= 0 ? Math.PI : -Math.PI) - .4 * ph + R(-.12, .12));
    lock(S, E, { wave: R(.02, .05) * (k % 2 ? 1 : -1), wf: R(1.3, 2.1), w: R(.028, .036), lift: R(.02, .035), e0: .05, e1: .035, h: .011 }); }
  // jambul depan: gulungan terangkat
  for (let k = 0; k < 5; k++) { const ph = -.42 + k * .15 + R(-.03, .03), S = startAt(ph), E = dirv(R(.3, .55), ph * .4 - .2);
    lock(S, E, { n: 12, wave: R(.015, .035), wf: 1.2, w: R(.03, .04), h: .012, lift: R(.03, .05), e0: .045, e1: .05 }); }
  // sisi: dari pelipis ke belakang telinga
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const th0 = 1.0 + k * .1, ph0 = s * (1.08 + k * .04), S = dirv(th0, ph0), E = dirv(R(1.55, 1.75), s * R(2.25, 2.7));
    lock(S, E, { n: 10, wave: s * R(.01, .025), wf: 1.2, w: R(.022, .03), lift: .006, e0: .03, e1: .025 }); }
  const pen = G();
  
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
  const EXP = { mouth: 0, shape: 'flat', smirk: 0, blink: 0, lid: .2, brow: .15, browL: .1, browR: .1, browTilt: .05, gx: 0, gy: -.02, blush: 0, soot: 0 };
  function paintFace(e = {}) {
    const E = { ...EXP, ...e }, c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvs.width, cvs.height);
    c.setTransform(cvs.width / FW, 0, 0, -cvs.height / FH, cvs.width / 2, cvs.height * (FY1 / FH)); c.lineCap = 'round'; c.lineJoin = 'round';
    const glow = (x, y, r, sy, rot, col) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); };
    for (const s of [-1, 1]) { glow(s * .135, CY - .135, .075, .5, s * -.55, 'rgba(120,70,50,.05)'); glow(s * .12, CY - .085, .045, .6, 0, `rgba(190,100,85,${.3 * E.blush})`); }
    glow(0, CY - .085, .025, .8, 0, 'rgba(160,75,55,.18)');
    if (E.soot > 0.01) { const A = E.soot; glow(.12, CY - .12, .085, .65, -.4, `rgba(16,11,10,${.6 * A})`); glow(-.1, CY + .06, .075, .5, .3, `rgba(16,11,10,${.5 * A})`); glow(0, CY - .2, .07, .55, 0, `rgba(16,11,10,${.5 * A})`); glow(-.15, CY - .1, .05, .8, .5, `rgba(16,11,10,${.4 * A})`); glow(.02, CY + .12, .06, .45, 0, `rgba(16,11,10,${.35 * A})`); }
    const o = 1 - E.blink;
    for (const s of [-1, 1]) {
      const w = .046, h = .027 * o, raise = s > 0 ? E.browL : E.browR;
      c.save(); c.translate(s * .09, CY - .022); c.scale(s, 1);
      const eyePath = () => { c.beginPath(); c.moveTo(-w, -.002); c.bezierCurveTo(-w * .5, h * 1.25, w * .45, h * 1.2, w, -.004); c.bezierCurveTo(w * .5, -h * .85 - .004, -w * .5, -h * .8 - .004, -w, -.002); };
      const lidY = h * (1 - 2 * (E.lid - raise * .12)) + .004;
      if (o > .08) { eyePath(); c.fillStyle = '#f1ebe1'; c.fill(); c.save(); eyePath(); c.clip();
        const ix = E.gx * .016 * s, iy = E.gy * .012 - .002;
        c.fillStyle = '#33241c'; c.beginPath(); c.arc(ix, iy, .021, 0, 7); c.fill(); c.strokeStyle = '#21130c'; c.lineWidth = .004; c.stroke();
        c.fillStyle = '#54392a'; c.beginPath(); c.arc(ix, iy - .008, .011, 0, 7); c.fill();
        c.fillStyle = '#100b09'; c.beginPath(); c.arc(ix, iy, .009, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - .006, iy + .007, .0042, 0, 7); c.fill();
        c.fillStyle = '#c99b78'; c.beginPath(); c.moveTo(-w * 1.2, lidY - .002); c.quadraticCurveTo(0, lidY + .006, w * 1.2, lidY - .006); c.lineTo(w * 1.2, .08); c.lineTo(-w * 1.2, .08); c.fill();
        c.restore(); }
      c.strokeStyle = '#1c100b'; c.lineWidth = .0078; c.beginPath();
      if (o > .08) { c.moveTo(-w * 1.02, lidY - .003); c.quadraticCurveTo(0, lidY + .006, w * 1.15, lidY - .009); }
      else { c.moveTo(-w, -.004); c.quadraticCurveTo(0, -.012, w * 1.1, -.006); }
      c.stroke();
      c.strokeStyle = '#7d4c33'; c.lineWidth = .003; c.beginPath(); c.moveTo(-w * .7, h + .016 + raise * .006); c.quadraticCurveTo(0, h + .024 + raise * .008, w * .95, h + .008); c.stroke();
      if (o > .08) { c.strokeStyle = '#7a4a33'; c.lineWidth = .0028; c.beginPath(); c.moveTo(-w * .2, -h * .85 - .004); c.quadraticCurveTo(w * .5, -h * .8 - .006, w * .95, -.007); c.stroke(); }
      const by = .085 + (E.brow + raise) * .016, bi = by + E.browTilt * .012, bo = by - .004 + raise * .006;
      c.fillStyle = '#0f0b0a'; c.beginPath(); c.moveTo(-w * 1.05, bi - .007); c.quadraticCurveTo(-w * .2, bi + .012, w * .3, by + .01 + raise * .006); c.quadraticCurveTo(w * .9, by + .007, w * 1.3, bo); c.quadraticCurveTo(w * .8, by - .001, w * .3, by); c.quadraticCurveTo(-w * .3, bi - .002, -w * 1.05, bi - .007); c.fill();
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
    c.fillStyle = '#120e0c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, my + .028); c.quadraticCurveTo(s * .03, my + .036, s * .062, my + .012); c.quadraticCurveTo(s * .068, my + .0, s * .062, my - .01); c.quadraticCurveTo(s * .035, my + .021, 0, my + .021); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(150,95,70,.55)'; c.lineWidth = .0045; c.beginPath(); c.moveTo(-.014, CY - .012); c.quadraticCurveTo(-.02, CY - .07, -.024, CY - .108); c.stroke(); glow(-.02, CY - .06, .03, 1.4, 0, 'rgba(140,85,60,.18)');
c.strokeStyle = '#b07f66'; c.lineWidth = .004; c.beginPath(); c.moveTo(-.013, my - .019); c.quadraticCurveTo(0, my - .023, .013, my - .019); c.stroke();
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
    root.position.y = q.bob; root.scale.set(BS * TX * (1 + (1 - q.squash) * .4), BS * TY * q.squash, BS * TX * (1 + (1 - q.squash) * .4));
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

