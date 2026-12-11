// Holden — karakter 3D (dirombak dari Rafi 3D). Cel-shade doff, remaja ramping, gaya film animasi.
// makeChibi({THREE, RoundedBoxGeometry, mergeVertices}) -> { group, setPose(p), paintFace(e), parts, POSES }
// Satuan meter, kaki di y=0, depan = +z. Tinggi ±1.55 m (+ topi), ±6 kepala. Nama fungsi dipertahankan biar import lama tetap jalan.
export function makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }) {
  const D = Math.PI / 180;
  // kepala dibangun di koordinat "dalam" (CY, RX..), lalu diskalakan HS dan dipasang di leher
  const CY = .90, RX = .245, RY = .30, RZ = .28, HS = .42;
  const HIP = .92, NECKY = 1.47, HEADC = 1.63;
  const LEGCUT = .10, BS = .92;   // kaki dipendekkan 10 cm, badan diskalakan 92% (kepala tetap)
  const gm = new THREE.DataTexture(new Uint8Array([105, 165, 215, 255]), 4, 1, THREE.RedFormat); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
  const gmS = new THREE.DataTexture(new Uint8Array([160, 200, 232, 255]), 4, 1, THREE.RedFormat); gmS.minFilter = gmS.magFilter = THREE.NearestFilter; gmS.needsUpdate = true;
  const mat = (color, o = {}) => { const { roughness, metalness, ...r } = o; return new THREE.MeshToonMaterial({ color, gradientMap: gm, ...r }); };
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const canvasTex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; };

  /* ---------- tekstur ---------- */
  const plaid = canvasTex(256, 256, (x, W, H) => {
    x.fillStyle = '#c4301f'; x.fillRect(0, 0, W, H);
    x.globalAlpha = .5; x.fillStyle = '#8a1a14'; x.fillRect(0, 40, W, 56); x.fillRect(40, 0, 56, H);
    x.globalAlpha = .6; x.fillStyle = '#1c0b0a'; for (const r of [[0, 116, W, 6], [116, 0, 6, H], [0, 160, W, 3], [160, 0, 3, H]]) x.fillRect(...r);
    x.globalAlpha = .35; x.fillStyle = '#f07158'; x.fillRect(0, 206, W, 4); x.fillRect(206, 0, 4, H);
    x.globalAlpha = .07; for (let i = 0; i < 5000; i++) { x.fillStyle = rnd() < .5 ? '#000' : '#fff'; x.fillRect(rnd() * W, rnd() * H, 2, 1); }
  }, [6, 3]);
  const tweed = canvasTex(256, 256, (x, W, H) => {
    x.fillStyle = '#4a4844'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { x.globalAlpha = .18 + rnd() * .25; x.strokeStyle = rnd() < .5 ? '#6e6a62' : '#2e2c29'; x.lineWidth = 1; const px = rnd() * W, py = rnd() * H; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py + 3); x.stroke(); }
  }, [5, 7]);
  const knit = canvasTex(128, 128, (x, W, H) => {
    x.fillStyle = '#d39a35'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < W; i += 8) { x.globalAlpha = .35; x.fillStyle = '#9c6a1e'; x.fillRect(i, 0, 2, H); x.globalAlpha = .25; x.fillStyle = '#f0c46a'; x.fillRect(i + 4, 0, 2, H); }
  }, [10, 1]);
  const hairTex = canvasTex(2048, 1024, (x, W, H) => {
    x.fillStyle = '#6b4630'; x.fillRect(0, 0, W, H);
    const tones = ['#4e301f', '#7d5438', '#5c3b27', '#8c6040', '#3f2617'];
    for (let i = 0; i < 2600; i++) { const u = rnd() * W, y0 = rnd() * H * .8, len = 60 + rnd() * 260, bend = (rnd() - .5) * 26; x.strokeStyle = tones[(rnd() * tones.length) | 0]; x.globalAlpha = .45 + rnd() * .3; x.lineWidth = 1.5 + rnd() * 3.2;
      for (const du of [0, W, -W]) { x.beginPath(); x.moveTo(u + du, y0); x.quadraticCurveTo(u + du + bend, y0 + len * .5, u + du + bend * .4, y0 + len); x.stroke(); } }
  });
  const M = {
    skin: mat(0xedcdb4, { gradientMap: gmS }), skinD: mat(0xd6a88d, { gradientMap: gmS }), hairT: mat(0xffffff, { map: hairTex }), hair: mat(0x6b4630), hairD: mat(0x553521),
    hat: mat(0xffffff, { map: plaid, side: THREE.DoubleSide }), hatF: null, fleece: mat(0xeadcb0),
    coat: mat(0xffffff, { map: tweed, side: THREE.DoubleSide }), coatL: mat(0x55524c, { side: THREE.DoubleSide }), cuffD: mat(0x3c3a37), patch: mat(0x8b5a35),
    shirt: mat(0xdad9d3), tie: mat(0x3b4250, { side: THREE.DoubleSide }), scarf: mat(0xffffff, { map: knit, side: THREE.DoubleSide }),
    pants: mat(0x878a8d), pantsD: mat(0x6f7275), boot: mat(0x8e5228), sole: mat(0x3a2418), lace: mat(0xd8c39a), button: mat(0x2e2420),
  };
  { const p2 = plaid.clone(); p2.repeat.set(1.6, 1.2); p2.needsUpdate = true; M.hatF = mat(0xffffff, { map: p2, side: THREE.DoubleSide }); }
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
    const cv = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), NS = 14, NR = 7, fr = cv.computeFrenetFrames(NS, false), pos = [], idx = [];
    for (let i = 0; i <= NS; i++) { const t = i / NS, p = cv.getPointAt(t), r = r0 * Math.pow(1 - t, .75) * (t < .2 ? .75 + 1.25 * t : 1), N = fr.normals[i], B = fr.binormals[i];
      for (let k = 0; k < NR; k++) { const a = k / NR * Math.PI * 2; pos.push(p.x + (N.x * Math.cos(a) + B.x * Math.sin(a) * flat) * r, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a) * flat) * r, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a) * flat) * r); } }
    for (let i = 0; i < NS; i++) for (let k = 0; k < NR; k++) { const a = i * NR + k, b = i * NR + (k + 1) % NR, c = a + NR, d = b + NR; idx.push(a, b, c, b, d, c); }
    const p0 = cv.getPointAt(0), ci = pos.length / 3; pos.push(p0.x, p0.y, p0.z); for (let k = 0; k < NR; k++) idx.push(ci, (k + 1) % NR, k);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  const root = G(), spine = G(); spine.position.y = HIP - LEGCUT; root.add(spine);
  const abs = G(); abs.position.y = -HIP; spine.add(abs);                 // koordinat dunia (y absolut) di dalam spine

  /* ---------- kaki: celana abu longgar + sepatu bot cokelat ---------- */
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = G(); hip.position.set(s * .085, .90 - LEGCUT, 0); root.add(hip);
    const thigh = mesh(new THREE.CapsuleGeometry(.074, .25, 6, 16), M.pants); thigh.position.y = -.19; hip.add(thigh);
    const kn = G(); kn.position.y = -.395; hip.add(kn);
    kn.add(mesh(new THREE.SphereGeometry(.068, 14, 12), M.pants));
    const shin = mesh(new THREE.CylinderGeometry(.068, .064, .31, 16), M.pants); shin.position.y = -.165; kn.add(shin);
    const cuff = mesh(new THREE.CylinderGeometry(.067, .068, .04, 16), M.pantsD); cuff.position.y = -.31; kn.add(cuff);
    const foot = G(); foot.position.y = -.375; kn.add(foot);
    const ank = mesh(new THREE.CylinderGeometry(.05, .056, .06, 16), M.boot); ank.position.y = .035; foot.add(ank);
    const shoe = mesh(new THREE.SphereGeometry(1, 28, 20), M.boot); shoe.scale.set(.057, .05, .125); shoe.position.set(0, -.006, .035); foot.add(shoe);
    const toe = mesh(new THREE.SphereGeometry(1, 20, 14), M.boot); toe.scale.set(.052, .04, .062); toe.position.set(0, -.016, .105); foot.add(toe);
    const sole = mesh(new THREE.SphereGeometry(1, 28, 12), M.sole); sole.scale.set(.06, .018, .137); sole.position.set(0, -.046, .04); foot.add(sole);
    for (let i = 0; i < 4; i++) { const z = .02 + i * .022, y = .05 * Math.sqrt(Math.max(0, 1 - ((z - .035) / .125) ** 2)) - .002; const l = mesh(new THREE.BoxGeometry(.04, .005, .006), M.lace, false); l.position.set(0, y, z); l.rotation.x = -.35; foot.add(l); }
    legs.push({ hip, kn, foot });
  }

  /* ---------- badan: kemeja + dasi, mantel panjang ---------- */
  const ZS = .72;
  const lathe = (pts, mt, seg = 56) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.scale(1, 1, ZS); return mesh(g, mt); };
  const shirtP = [[0, .86], [.17, .86], [.172, 1.0], [.168, 1.2], [.18, 1.34], [.15, 1.42], [.07, 1.46], [0, 1.47]];
  abs.add(lathe(shirtP, M.shirt));
  const interp = (P, y) => { for (let i = 0; i < P.length - 1; i++) if (y >= P[i][1] && y <= P[i + 1][1]) { const k = (y - P[i][1]) / (P[i + 1][1] - P[i][1]); return P[i][0] + (P[i + 1][0] - P[i][0]) * k; } return P[y < P[0][1] ? 0 : P.length - 1][0]; };
  const shirtR = y => interp(shirtP, y);
  // mantel: celah depan berbentuk V di dada, nyaris tertutup di bawah; lipatan kain makin dalam ke ujung bawah
  const coatP = [[.25, .56], [.235, .62], [.212, .70], [.198, .86], [.186, .98], [.178, 1.10], [.186, 1.22], [.196, 1.32], [.19, 1.38], [.165, 1.42], [.12, 1.45], [.085, 1.47]];
  const coatR = y => { for (let i = 0; i < coatP.length - 1; i++) if (y >= coatP[i][1] && y <= coatP[i + 1][1]) { const k = (y - coatP[i][1]) / (coatP[i + 1][1] - coatP[i][1]); return coatP[i][0] + (coatP[i + 1][0] - coatP[i][0]) * k; } return y < .56 ? .25 : .085; };
  const gapA = y => (y > 1.18 ? 4 + 22 * sm(1.18, 1.43, y) : 3) * D;
  const fold = (phi, y) => (.004 + .013 * sm(1.05, .56, y)) * (.6 * Math.sin(phi * 9 + 1.3 + y * 2) + .4 * Math.sin(phi * 5 - .7 + y * 5));
  const coatGeo = (() => { const NU = 120, NV = 72, pos = [], uv = [], idx = [];
    for (let j = 0; j <= NV; j++) { const y0 = .56 + .91 * j / NV; for (let i = 0; i <= NU; i++) { const g = gapA(y0), phi = g + (Math.PI * 2 - 2 * g) * i / NU, y = y0 + (j === 0 ? .005 * Math.sin(phi * 7) : 0), r = coatR(y0) + fold(phi, y0);
      pos.push(Math.sin(phi) * r, y, Math.cos(phi) * r * ZS); uv.push(phi / (Math.PI * 2), y); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const coat = mesh(coatGeo, M.coat); abs.add(coat);
  const coatPt = (phi, y, lift) => { const r = coatR(y) + lift; return [Math.sin(phi) * r, y, Math.cos(phi) * r * ZS]; };
  // kerah belakang + lapel lebar
  { const cl = mesh(new THREE.TorusGeometry(.088, .024, 10, 30, Math.PI), M.coatL); cl.rotation.x = -Math.PI / 2; cl.position.y = 1.455; cl.scale.set(1, ZS * 1.15, 1); abs.add(cl); }
  for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = 1.43 - v * .25, phi = s * (gapA(y) + u * (.44 - .36 * v)); return coatPt(phi, y, .014 + .004 * Math.sin(u * 3)); }, 10, 12, .007), M.coatL));
  // kancing, saku, tambalan siku (di lengan)
  for (const y of [1.1, .95, .8]) { const b = mesh(new THREE.CylinderGeometry(.012, .012, .008, 14), M.button); const [x, yy, z] = coatPt(0, y, .006); b.position.set(x - .012, yy, z); b.rotation.x = Math.PI / 2; abs.add(b); }
  for (const s of [-1, 1]) { const phi = s * .85, y = .86, [x, yy, z] = coatPt(phi, y, .01); const f = mesh(new RoundedBoxGeometry(.13, .045, .012, 2, .005), M.coatL); f.position.set(x, yy, z); f.rotation.y = Math.atan2(Math.sin(phi), Math.cos(phi) / ZS); f.rotation.x = .05; abs.add(f); }
  // kerah kemeja + dasi
  for (const s of [-1, 1]) { const c = mesh(new RoundedBoxGeometry(.04, .03, .006, 2, .003), M.shirt); c.position.set(s * .026, 1.432, shirtR(1.432) * ZS + .012); c.rotation.set(-.3, s * .3, s * .7); abs.add(c); }
  { const knot = mesh(new RoundedBoxGeometry(.024, .026, .016, 2, .006), M.tie); knot.position.set(0, 1.425, shirtR(1.425) * ZS + .012); abs.add(knot);
    abs.add(mesh(surfSolid((u, v) => { const y = 1.415 - v * .31, w = (.016 + .018 * v) * (v > .93 ? (1 - v) / .07 : 1), x = (u - .5) * 2 * w; return [x, y - (v > .93 ? Math.abs(u - .5) * .02 : 0), Math.sqrt(Math.max(0, shirtR(y) ** 2 - x * x)) * ZS + .006]; }, 4, 16, .004), M.tie)); }
  // leher
  { const neck = mesh(new THREE.CylinderGeometry(.04, .046, .12, 20), M.skin); neck.position.y = 1.49; abs.add(neck); }
  // syal mustard: lilitan + ujung menjuntai
  const scarf = G(); abs.add(scarf);
  { const w1 = mesh(new THREE.TorusGeometry(.083, .033, 16, 48), M.scarf); w1.rotation.x = Math.PI / 2; w1.position.y = 1.478; w1.scale.set(1, .9, 1); scarf.add(w1);
    const w2 = mesh(new THREE.TorusGeometry(.08, .03, 16, 48), M.scarf); w2.rotation.set(Math.PI / 2 + .08, 0, .12); w2.position.y = 1.448; w2.scale.set(1.05, .95, 1); scarf.add(w2);
    const tail = (pts, w0, w1_, len) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)));
      return surfSolid((u, v) => { const c = cv.getPointAt(v), t = cv.getTangentAt(v), out = V3(c.x, 0, c.z).normalize(), W = V3().crossVectors(t, out).normalize(), w = w0 + (w1_ - w0) * v; return [c.x + W.x * (u - .5) * w, c.y + W.y * (u - .5) * w, c.z + W.z * (u - .5) * w]; }, 4, len, .016); };
    const fz = (x, y) => Math.sqrt(Math.max(0, coatR(y) ** 2 - x * x)) * ZS + .024;
    const front = [[-.05, 1.47, .085], [-.085, 1.40, fz(-.085, 1.40)], [-.09, 1.28, fz(-.09, 1.28)], [-.085, 1.16, fz(-.085, 1.16)], [-.09, 1.05, fz(-.09, 1.05)]];
    scarf.add(mesh(tail(front, .07, .09, 20), M.scarf));
    for (let i = 0; i < 6; i++) { const f = mesh(new THREE.BoxGeometry(.008, .035, .006), M.scarf); f.position.set(-.09 - .04 + i * .016, 1.03, fz(-.09, 1.04) - .002); scarf.add(f); }
    scarf.add(mesh(tail([[-.04, 1.49, -.07], [-.11, 1.46, -.12], [-.15, 1.38, -.135], [-.155, 1.30, -.13]], .065, .08, 12), M.scarf)); }

  /* ---------- tangan: lengan mantel, tambalan siku, tangan ---------- */
  const mkArm = (side) => {
    const sg = G(); sg.position.set(side * .2, 1.37, 0); abs.add(sg);
    { const sh = mesh(new THREE.SphereGeometry(.05, 16, 12), M.coat); sh.position.set(-side * .01, -.01, 0); sg.add(sh); }
    const upper = mesh(new THREE.CapsuleGeometry(.05, .19, 6, 14), M.coat); upper.position.y = -.16; sg.add(upper);
    const eg = G(); eg.position.y = -.31; sg.add(eg);
    eg.add(mesh(new THREE.SphereGeometry(.049, 14, 12), M.coat));
    const lower = mesh(new THREE.CylinderGeometry(.049, .047, .25, 16), M.coat); lower.position.y = -.13; eg.add(lower);
    const cuff = mesh(new THREE.CylinderGeometry(.05, .052, .04, 16), M.cuffD); cuff.position.y = -.26; eg.add(cuff);
    const pt = mesh(new THREE.SphereGeometry(1, 16, 12), M.patch); pt.scale.set(.034, .05, .014); pt.position.set(0, -.04, -.047); eg.add(pt);
    const hg = G(); hg.position.y = -.315; eg.add(hg);
    const palm = mesh(new RoundedBoxGeometry(.055, .07, .032, 3, .014), M.skin); hg.add(palm);
    const fing = mesh(new RoundedBoxGeometry(.052, .045, .03, 3, .013), M.skin); fing.position.set(0, -.052, .006); fing.rotation.x = .35; hg.add(fing);
    const th = mesh(new THREE.CapsuleGeometry(.011, .03, 4, 8), M.skin); th.position.set(-side * .03, -.012, .016); th.rotation.set(.3, 0, side * .5); hg.add(th);
    return { sg, eg, hg };
  };
  const armL = mkArm(1), armR = mkArm(-1);

  /* ---------- kepala: satu mesh, tirus, tulang pipi + pipi cekung, hidung mancung ---------- */
  const neckG = G(); neckG.position.y = NECKY; abs.add(neckG);
  const headS = G(); headS.scale.setScalar(HS / BS); headS.position.y = HEADC - NECKY; neckG.add(headS);
  const headG = G(); headG.position.y = -CY; headS.add(headG);
  const gs = (x, y, x0, y0, sx, sy) => Math.exp(-(((x - x0) / sx) ** 2 + ((y - y0) / sy) ** 2));
  const sculpt = (x, y, z) => { const f = sm(.15, .75, z); let d = 0;
    d += .10 * gs(x, y, 0, -.08, .075, .2) * f;                        // batang hidung
    d += .15 * gs(x, y, 0, -.26, .09, .075) * f;                       // ujung hidung
    d += .045 * (gs(x, y, .1, -.29, .06, .05) + gs(x, y, -.1, -.29, .06, .05)) * f;
    for (const s of [-1, 1]) {
      d += .04 * gs(x, y, s * .33, .19, .2, .07) * f;                  // tulang alis
      d -= .05 * gs(x, y, s * .36, -.04, .15, .1) * f;                 // rongga mata
      d += .045 * gs(x, y, s * .6, -.15, .16, .11) * sm(0, .5, z);     // tulang pipi
      d -= .075 * gs(x, y, s * .55, -.47, .15, .14) * sm(-.1, .5, z);  // pipi cekung
    }
    d += .03 * gs(x, y, 0, -.47, .13, .05) * f;                        // bibir
    d += .035 * gs(x, y, 0, -.85, .16, .12);                           // dagu
    return d; };
  const shape = (x, y, z, extra = 0) => {
    let X = x, Y = y, Z = z;
    if (y < 0) { const r0 = Math.sqrt(Math.max(0, 1 - y * y)); const rt = r0 + (Math.pow(1 + y, .8) - r0) * .42, k = r0 < 1e-5 ? 0 : rt / r0; X = x * k; Y = y * 1.1; Z = z * k; }
    const k = 1 + sculpt(x, y, z) + extra; X *= k; Y *= k; Z *= k;
    if (y < 0) Z += .16 * sm(0, 1, -y);
    return [X * RX, CY + Y * RY, Z * RZ];
  };
  const smooth = (g) => { if (mergeVertices) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-5); } g.computeVertexNormals(); return g; };
  const headGeo = (() => { const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shape(p.getX(i), p.getY(i), p.getZ(i))); return smooth(g); })();
  headG.add(mesh(headGeo, M.skin));
  const probe = new THREE.Mesh(headGeo), rc = new THREE.Raycaster();
  const surfZ = (x, y) => { rc.set(V3(x, y, 2), V3(0, 0, -1)); const h = rc.intersectObject(probe, false)[0]; return h ? h.point.z : 0; };
  // kuping: ketutup penutup telinga topi, jadi tidak dibuat
  // rambut dasar (cangkang bertekstur) — kebanyakan ketutup topi
  { const g = new THREE.SphereGeometry(1, 160, 110), pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) { let cx = 0, cyy = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += pos.getX(idx[i + k]); cyy += pos.getY(idx[i + k]); cz += pos.getZ(idx[i + k]); } cx /= 3; cyy /= 3; cz /= 3;
      const ok = cyy < -.5 ? (cz < -.2 && cyy > -.62) : (cz < -.12 ? true : cyy > .44 - .80 * sm(.52, .99, Math.abs(cx))); if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    g.setIndex(keep);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ph = Math.atan2(x, z); pos.setXYZ(i, ...shape(x, y, z, .055 + .015 * Math.sin(ph * 26 + y * 9) - sculpt(x, y, z))); }
    g.computeVertexNormals(); headG.add(mesh(g, M.hairT, false)); }

  /* ---------- topi berburu kotak-kotak merah: kubah, pet depan, penutup telinga berbulu ---------- */
  const hat = G(); headG.add(hat);
  const RXc = RX * 1.15, RYc = RY * .8, RZc = RZ * 1.14, TH = 1.6;
  const crownG = G(); crownG.position.set(0, CY + .085, -.012); crownG.rotation.x = -.2; hat.add(crownG);
  { const g = new THREE.SphereGeometry(1, 64, 40, 0, Math.PI * 2, 0, TH); g.scale(RXc, RYc, RZc); crownG.add(mesh(g, M.hat));
    const rimY = RYc * Math.cos(TH), ring = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; ring.push(V3(Math.sin(a) * RXc * 1.008, rimY, Math.cos(a) * RZc * 1.008)); }
    crownG.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 96, .008, 8, true), M.hat));
    const btn = mesh(new THREE.SphereGeometry(.022, 12, 8), M.hat); btn.position.y = RYc; btn.scale.y = .5; crownG.add(btn);
    crownG.add(mesh(surfSolid((u, v) => { const ux = (u - .5) * 2, x = ux * .2, zin = RZc * Math.sqrt(Math.max(0, 1 - (x / RXc) ** 2)) * .995, t = v * (.17 * Math.sqrt(Math.max(0, 1 - ux * ux)) + .004);
      return [x, rimY - .006 - .25 * t - .8 * t * t - .4 * x * x, zin + t * .97]; }, 16, 8, .012), M.hatF)); }
  // penutup telinga: lempeng mengikuti bentuk kepala (bukan bola terpisah), bulu cuma di tepi bawah
  const sph = (phi, th) => [-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)];
  for (const s of [-1, 1]) {
    const pc = s > 0 ? Math.PI + .08 : -.08, T0 = 1.3, T1 = 2.02, W = .62;
    const P = (u, v) => { const phi = pc + (u - .5) * 2 * W * (1 - .25 * v), th = T0 + (T1 - T0) * v; return shape(...sph(phi, th), .075 + .02 * v); };
    hat.add(mesh(surfSolid(P, 14, 12, .014), M.hatF));
    const edge = []; for (let i = 0; i <= 20; i++) { const p = P(i / 20, 1); edge.push(V3(p[0], p[1] - .004, p[2])); }
    hat.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 40, .016, 8, false), M.fleece));
  }

  /* ---------- rambut cokelat berantakan nongol dari bawah topi (per gumpalan) ---------- */
  const hairG = G(); headG.add(hairG);
  const addLock = (pts, r, flat = .5, m = M.hair) => hairG.add(mesh(lockGeo(pts, r, flat), rnd() < .3 ? M.hairD : m, false));
  for (const x of [-.2, -.17, -.135, -.1, -.065, -.03, .005, .04, .075, .11, .145, .18, .205]) {   // poni
    const ry = CY + .15, dx = (x > 0 ? 1 : -1) * .018 + (rnd() - .5) * .05, ty = CY + .04 + rnd() * .035, mx = x + dx * .5;
    addLock([[x, ry, surfZ(x, ry) + .004], [mx, (ry + ty) / 2 + .006, surfZ(mx, (ry + ty) / 2) + .022], [x + dx, ty, surfZ(x + dx, ty) + .012]], .03 + rnd() * .012, .42);
  }
  for (const s of [-1, 1]) for (const [y0, y1, dz] of [[CY + .1, CY - .02, .0], [CY + .08, CY - .05, -.03]]) {      // pelipis
    const x0 = s * .19, z0 = surfZ(.19, y0) - .02 + dz;
    addLock([[x0, y0, z0], [s * .212, (y0 + y1) / 2, z0 + .01], [s * .225, y1, surfZ(.205, y1) + .005 + dz]], .022, .5);
  }
  for (let i = 0; i < 13; i++) {                                                     // tengkuk + belakang telinga
    const a = (112 + i * 136 / 12) * D, sa = Math.sin(a), ca = Math.cos(a);
    const x0 = sa * RX * .92, z0 = ca * RZ * .92 - .01, ty = CY - .14 - rnd() * .045, k = 1.14 + rnd() * .08;
    addLock([[x0, CY + .02, z0], [sa * RX * 1.04, CY - .06, ca * RZ * 1.05 - .012], [sa * RX * k, ty, ca * RZ * k - .01]], .03 + rnd() * .01, .45);
  }

  /* ---------- wajah dilukis (mata sayu, alis tebal, mulut kecil) di atas mesh kepala ---------- */
  const FW = .5, FH = .5, FY1 = CY + .2, CV = 1024, cvs = document.createElement('canvas'); cvs.width = CV; cvs.height = Math.round(CV * FH / FW);
  const cx = cvs.getContext('2d'), tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const faceGeo = (() => { const g = new THREE.SphereGeometry(1, 128, 96); const pos = g.attributes.position, idx = g.index.array, keep = [];
    for (let i = 0; i < pos.count; i++) { const [x, y, z] = shape(pos.getX(i), pos.getY(i), pos.getZ(i)); pos.setXYZ(i, x * 1.004, CY + (y - CY) * 1.004, z * 1.004); }
    for (let i = 0; i < idx.length; i += 3) { let ok = true; for (let k = 0; k < 3; k++) { const x = pos.getX(idx[i + k]), y = pos.getY(idx[i + k]), z = pos.getZ(idx[i + k]); if (z < .1 || Math.abs(x) > FW / 2 || y > FY1 || y < FY1 - FH) { ok = false; break; } } if (ok) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    g.setIndex(keep);
    const uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / FW + .5; uv[i * 2 + 1] = 1 - (FY1 - pos.getY(i)) / FH; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; })();
  const faceMat = new THREE.MeshToonMaterial({ map: tex, gradientMap: gmS, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  const face = mesh(faceGeo, faceMat, false); face.renderOrder = 2; headG.add(face);
  const EXP = { mouth: 0, shape: 'flat', smirk: 0, blink: 0, lid: .38, brow: 0, browTilt: .45, gx: 0, gy: -.1, blush: .35 };
  function paintFace(e = {}) {
    const E = { ...EXP, ...e }, c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvs.width, cvs.height);
    c.setTransform(cvs.width / FW, 0, 0, -cvs.height / FH, cvs.width / 2, cvs.height * (FY1 / FH)); c.lineCap = 'round'; c.lineJoin = 'round';
    const glow = (x, y, r, sy, rot, col) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); };
    for (const s of [-1, 1]) { glow(s * .135, CY - .135, .075, .5, s * -.55, 'rgba(150,88,70,.24)'); glow(s * .12, CY - .085, .045, .6, 0, `rgba(222,120,110,${.35 * E.blush})`); }
    glow(0, CY - .085, .025, .8, 0, 'rgba(225,125,115,.3)');
    const o = 1 - E.blink;
    for (const s of [-1, 1]) {
      const w = .046, h = .026 * o;
      c.save(); c.translate(s * .09, CY - .022); c.scale(s, 1);
      const eyePath = () => { c.beginPath(); c.moveTo(-w, -.002); c.bezierCurveTo(-w * .5, h * 1.25, w * .45, h * 1.2, w, -.005); c.bezierCurveTo(w * .5, -h * .85 - .004, -w * .5, -h * .8 - .004, -w, -.002); };
      const lidY = h * (1 - 2 * E.lid) + .004;
      if (o > .08) { eyePath(); c.fillStyle = '#f4efe7'; c.fill(); c.save(); eyePath(); c.clip();
        const ix = E.gx * .016 * s, iy = E.gy * .012 - .002;
        c.fillStyle = '#6d8a77'; c.beginPath(); c.arc(ix, iy, .02, 0, 7); c.fill(); c.strokeStyle = '#3c5245'; c.lineWidth = .004; c.stroke();
        c.fillStyle = '#9db8a2'; c.beginPath(); c.arc(ix, iy - .007, .011, 0, 7); c.fill();
        c.fillStyle = '#151313'; c.beginPath(); c.arc(ix, iy, .0085, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - .006, iy + .007, .004, 0, 7); c.fill();
        c.fillStyle = '#e2b79d'; c.beginPath(); c.moveTo(-w * 1.2, lidY - .002); c.quadraticCurveTo(0, lidY + .006, w * 1.2, lidY - .006); c.lineTo(w * 1.2, .08); c.lineTo(-w * 1.2, .08); c.fill();
        c.restore(); }
      c.strokeStyle = '#2a1812'; c.lineWidth = .0075; c.beginPath();
      if (o > .08) { c.moveTo(-w * 1.02, lidY - .003); c.quadraticCurveTo(0, lidY + .006, w * 1.14, lidY - .009); }
      else { c.moveTo(-w, -.004); c.quadraticCurveTo(0, -.012, w * 1.1, -.006); }
      c.stroke();
      c.strokeStyle = '#a8735b'; c.lineWidth = .003; c.beginPath(); c.moveTo(-w * .7, h + .016); c.quadraticCurveTo(0, h + .024, w * .95, h + .008); c.stroke();
      if (o > .08) { c.strokeStyle = '#9a6a54'; c.lineWidth = .0028; c.beginPath(); c.moveTo(-w * .2, -h * .85 - .004); c.quadraticCurveTo(w * .5, -h * .8 - .006, w * .95, -.007); c.stroke(); }
      const by = .087 + E.brow * .016, bi = by + E.browTilt * .012, bo = by - .006;
      c.fillStyle = '#4b2f22'; c.beginPath(); c.moveTo(-w * 1.05, bi - .007); c.quadraticCurveTo(-w * .2, bi + .012, w * .3, by + .009); c.quadraticCurveTo(w * .9, by + .006, w * 1.3, bo); c.quadraticCurveTo(w * .8, by - .002, w * .3, by - .001); c.quadraticCurveTo(-w * .3, bi - .002, -w * 1.05, bi - .007); c.fill();
      c.restore();
    }
    c.strokeStyle = '#b07d64'; c.lineWidth = .004; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .012, CY - .104); c.lineTo(s * .022, CY - .1); c.stroke(); }
    const my = CY - .158, m = E.mouth, sk = E.smirk * .012;
    c.strokeStyle = '#6b3a33'; c.lineWidth = .0055;
    if (m < .05) { c.beginPath();
      if (E.shape === 'smile') { c.moveTo(-.034, my + .004); c.quadraticCurveTo(0, my - .014, .034, my + .004 + sk); }
      else if (E.shape === 'frown') { c.moveTo(-.032, my - .008); c.quadraticCurveTo(0, my + .01, .032, my - .008 + sk); }
      else { c.moveTo(-.033, my - .004); c.quadraticCurveTo(0, my + .003, .033, my - .004 + sk); }
      c.stroke();
    } else { const w = E.shape === 'o' ? .015 + .008 * m : .028 + .01 * m, hh = .008 + .03 * m; c.fillStyle = '#5a2626';
      c.beginPath(); if (E.shape === 'o') c.ellipse(0, my - hh * .3, w, hh, 0, 0, 7); else { c.moveTo(-w, my); c.quadraticCurveTo(0, my + .004, w, my + sk); c.quadraticCurveTo(w * .7, my - hh, 0, my - hh); c.quadraticCurveTo(-w * .7, my - hh, -w, my); }
      c.fill(); c.stroke(); }
    c.strokeStyle = '#c28a74'; c.lineWidth = .004; c.beginPath(); c.moveTo(-.013, my - .018); c.quadraticCurveTo(0, my - .022, .013, my - .018); c.stroke();
    tex.needsUpdate = true;
  }
  paintFace();

  /* ---------- pose ---------- */
  const P0 = { fwd: 3, lean: 0, twist: 0, tilt: 0, nod: 4, turn: 0, bob: 0, squash: 1, aL: [4, 0, 5], eL: 12, aR: [4, 0, -5], eR: 12, lL: [0, 0], lR: [0, 0], hands: 1 };
  const POSES = {
    idle: {},
    // santai: tangan di saku mantel, bertumpu satu kaki, kepala agak nunduk & miring
    pockets: { fwd: 5, lean: 2, nod: 7, tilt: -4, turn: -6, aL: [8, 0, -3], eL: 50, aR: [8, 0, 3], eR: 50, lL: [4, 10], lR: [-2, 0], hands: 0 },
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
  return { group: root, spine, neckG, headS, setPose, paintFace, POSES, parts: { armL, armR, legs, hat, scarf, coat, hair: hairG, face }, dims: { HEADC, NECKY, HS } };
}
export { makeChibi as makeHolden };
