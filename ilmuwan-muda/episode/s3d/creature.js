/* ===== CREATURE KIT: badan dipahat (loft superellipse sepanjang tulang belakang) + SkinnedMesh + kulit sisik prosedural (map + normalMap) + mata reptil + gigi/cakar melengkung.
   Semua hadap +z, kaki di y=0. Dipakai oleh makeRexHQ / makeRaptorHQ / makeBrachioHQ / makeTriBabyHQ / makePteraHQ. ===== */
function creatureKit(THREE) {
  const V = THREE.Vector3, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y) => vnoise(x, y) * .5 + vnoise(x * 2.1, y * 2.1) * .3 + vnoise(x * 4.3, y * 4.3) * .2;
  /* Catmull-Rom 1D untuk profil: keys [[s, v1, v2, ...]] */
  const spl = (keys) => (s) => { let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], p0 = keys[Math.max(0, i - 1)], p3 = keys[Math.min(keys.length - 1, i + 2)];
    const u = clamp((s - a[0]) / (b[0] - a[0])), u2 = u * u, u3 = u2 * u; return a.slice(1).map((_, k) => { const P0 = p0[k + 1], P1 = a[k + 1], P2 = b[k + 1], P3 = p3[k + 1]; return .5 * (2 * P1 + (-P0 + P2) * u + (2 * P0 - 5 * P1 + 4 * P2 - P3) * u2 + (-P0 + 3 * P1 - 3 * P2 + P3) * u3); }); };
  const sp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
  /* LOFT: pts (tulang), prof(s)->[w,h,dy,p,belly], disp(s,a)->offset normal, col(s,a)->[r,g,b], uvScale [L,C] (C bulat agar sambungan rapi) */
  function loft(o) {
    const curve = new THREE.CatmullRomCurve3(o.pts, false, 'centripetal'), segs = o.segs ?? 90, rad = o.rad ?? 36, a0 = o.a0 ?? 0, a1 = o.a1 ?? 2 * PI, closed = o.a1 === undefined;
    const side = o.side ?? new V(1, 0, 0), pos = [], uv = [], col = [], idx = [], frames = [];
    for (let i = 0; i <= segs; i++) { const s = i / segs, P = curve.getPointAt(s), T = curve.getTangentAt(s).normalize(), B = side.clone().sub(T.clone().multiplyScalar(side.dot(T))).normalize(), N = new V().crossVectors(T, B).normalize(); frames.push({ P, T, B, N });
      const [w, h, dy, p, bk] = o.prof(s);
      for (let j = 0; j <= rad; j++) { const a = a0 + (a1 - a0) * j / rad, c = Math.cos(a), sn = Math.sin(a), e = 2 / p; const x = w * sp(c, e), y = (sn > 0 ? h : h * bk) * sp(sn, e) + dy;
        const d = o.disp ? o.disp(s, a, w, h) : 0, rl = Math.hypot(x, y - dy) || 1, nx = x / rl, ny = (y - dy) / rl;
        const q = P.clone().addScaledVector(B, x + nx * d).addScaledVector(N, y + ny * d); pos.push(q.x, q.y, q.z);
        uv.push(s * (o.uvScale?.[0] ?? 8), j / rad * (o.uvScale?.[1] ?? 4)); const cc = o.col ? o.col(s, a) : [1, 1, 1]; col.push(...cc); } }
    for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const A = i * (rad + 1) + j, Bq = A + rad + 1; idx.push(A, A + 1, Bq, Bq, A + 1, Bq + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (closed) { const n = g.attributes.normal; for (let i = 0; i <= segs; i++) { const A = i * (rad + 1), Z = A + rad; const v = new V(n.getX(A) + n.getX(Z), n.getY(A) + n.getY(Z), n.getZ(A) + n.getZ(Z)).normalize(); n.setXYZ(A, v.x, v.y, v.z); n.setXYZ(Z, v.x, v.y, v.z); } }
    g.computeTangents?.();
    const at = (s, a, off = 0) => { const i = Math.round(clamp(s) * segs), F = frames[i], [w, h, dy, p, bk] = o.prof(i / segs), c = Math.cos(a), sn = Math.sin(a), e = 2 / p, x = w * sp(c, e), y = (sn > 0 ? h : h * bk) * sp(sn, e) + dy, rl = Math.hypot(x, y - dy) || 1;
      const nrm = F.B.clone().multiplyScalar(x / rl).addScaledVector(F.N, (y - dy) / rl).normalize(); return { p: F.P.clone().addScaledVector(F.B, x).addScaledVector(F.N, y).addScaledVector(nrm, off), n: nrm, F }; };
    return { geo: g, curve, at, segs, rad, frames };
  }
  /* SKIN: tulang di titik-titik J (sepanjang pts loft); rootIdx = akar; tiap cincin mengikuti tulang terdekat ke arah akar, campur halus di sendi */
  function skin(L, J, rootIdx, mat) {
    const N = 400, sj = J.map(p => { let best = 0, bd = 1e9; for (let k = 0; k <= N; k++) { const d = L.curve.getPointAt(k / N).distanceToSquared(p); if (d < bd) { bd = d; best = k / N; } } return best; });
    const bones = J.map(() => new THREE.Bone()), par = J.map((_, i) => i === rootIdx ? -1 : (i > rootIdx ? i - 1 : i + 1));
    bones.forEach((b, i) => { if (par[i] < 0) b.position.copy(J[i]); else { b.position.copy(J[i]).sub(J[par[i]]); bones[par[i]].add(b); } });
    const n = L.geo.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i <= L.segs; i++) { const s = i / L.segs; let k = 0; while (k < J.length - 2 && s > sj[k + 1]) k++; const u = clamp((s - sj[k]) / (sj[k + 1] - sj[k] || 1));
      const own = k >= rootIdx ? k : k + 1, ur = k >= rootIdx ? u : 1 - u, pa = par[own] < 0 ? own : par[own]; let wp = own === rootIdx ? 0 : (ur < .3 ? .5 * (1 - ur / .3) : 0);
      // ujung jauh segmen: sedikit ikut tulang berikutnya biar lentur
      const nxt = k >= rootIdx ? k + 1 : k; let wn = (nxt !== own && nxt >= 0 && nxt < J.length && (1 - ur) < .3) ? .5 * (1 - (1 - ur) / .3) : 0; if (nxt === J.length - 1 || nxt === 0) wn *= .0;
      for (let j = 0; j <= L.rad; j++) { const v = i * (L.rad + 1) + j; si.set([own, pa, nxt < J.length ? nxt : own, 0], v * 4); sw.set([1 - wp - wn, wp, wn, 0], v * 4); } }
    L.geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); L.geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(L.geo, mat); m.add(bones[rootIdx]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    return { mesh: m, bones };
  }
  /* KULIT: sisik voronoi (tileable) -> map abu (dikali warna vertex) + normalMap */
  const texCache = {};
  function scaleTex(key = 'scale', cells = 22, Nn = 512, opt = {}) {
    if (texCache[key]) return texCache[key];
    const pts = []; for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) pts.push([(x + .15 + .7 * hash2(x * 1.7, y * 3.1)) / cells, (y + .15 + .7 * hash2(x * 5.3, y * 1.9)) / cells, hash2(x, y)]);
    const hgt = new Float32Array(Nn * Nn), tint = new Float32Array(Nn * Nn);
    for (let py = 0; py < Nn; py++) for (let px = 0; px < Nn; px++) { const u = px / Nn, v = py / Nn, cx = Math.floor(u * cells), cy = Math.floor(v * cells); let d1 = 9, d2 = 9, id = 0;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const gx = (cx + ox + cells) % cells, gy = (cy + oy + cells) % cells, q = pts[gy * cells + gx]; let dx = q[0] - u, dy = q[1] - v; dx -= Math.round(dx); dy -= Math.round(dy); const d = Math.hypot(dx, dy);
        if (d < d1) { d2 = d1; d1 = d; id = q[2]; } else if (d < d2) d2 = d; }
      const edge = sst(0, (opt.gap ?? .09) / cells * 1.6, d2 - d1), dome = 1 - clamp(d1 * cells * (opt.dome ?? .9)); const n = fbm(u * 40, v * 40);
      hgt[py * Nn + px] = edge * (.55 + .45 * dome) + n * .08; tint[py * Nn + px] = id; }
    const mk = (fn, srgb) => { const c = document.createElement('canvas'); c.width = c.height = Nn; const x = c.getContext('2d'), im = x.createImageData(Nn, Nn); for (let i = 0; i < Nn * Nn; i++) { const r = fn(i); im.data.set([r[0], r[1], r[2], 255], i * 4); } x.putImageData(im, 0, 0);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const map = mk(i => { const h = hgt[i], g = 255 * clamp(.42 + .58 * h + (tint[i] - .5) * .14); return [g, g * .99, g * .96]; }, true);
    const S = opt.bump ?? 3.2, nrm = mk(i => { const x = i % Nn, y = (i / Nn) | 0, H = (xx, yy) => hgt[((yy + Nn) % Nn) * Nn + (xx + Nn) % Nn]; const dx = (H(x + 1, y) - H(x - 1, y)) * S, dy = (H(x, y + 1) - H(x, y - 1)) * S, l = Math.hypot(dx, dy, 1); return [(-dx / l * .5 + .5) * 255, (dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255]; });
    const rough = mk(i => { const g = 255 * clamp(.9 - hgt[i] * .25); return [g, g, g]; });
    return (texCache[key] = { map, nrm, rough });
  }
  function skinMat(key, cells, opt = {}) { const T = scaleTex(key, cells, 512, opt); return new THREE.MeshStandardMaterial({ vertexColors: true, map: T.map, normalMap: T.nrm, normalScale: new THREE.Vector2(opt.ns ?? 1.1, opt.ns ?? 1.1), roughnessMap: T.rough, roughness: opt.rough ?? .85, metalness: 0, envMapIntensity: .6 }); }
  /* MATA reptil: iris tekstur (pupil sipit / bulat), clearcoat basah, kelopak */
  function eyeTex(iris = '#d9a420', slit = true, key) { const k = 'eye' + iris + slit; if (texCache[k]) return texCache[k]; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
    x.fillStyle = '#1a120a'; x.fillRect(0, 0, N, N); const g = x.createRadialGradient(N / 2, N / 2, 4, N / 2, N / 2, N * .48); g.addColorStop(0, '#fff2a0'); g.addColorStop(.35, iris); g.addColorStop(.85, '#5a3008'); g.addColorStop(1, '#120a04'); x.fillStyle = g; x.beginPath(); x.arc(N / 2, N / 2, N * .48, 0, 7); x.fill();
    x.globalAlpha = .35; x.strokeStyle = '#3a1e04'; for (let i = 0; i < 90; i++) { const a = i / 90 * PI * 2, r0 = N * (.12 + .08 * hash2(i, 1)), r1 = N * (.3 + .17 * hash2(i, 2)); x.lineWidth = 1 + hash2(i, 3) * 2; x.beginPath(); x.moveTo(N / 2 + Math.cos(a) * r0, N / 2 + Math.sin(a) * r0); x.lineTo(N / 2 + Math.cos(a) * r1, N / 2 + Math.sin(a) * r1); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = '#050302'; x.beginPath(); if (slit) x.ellipse(N / 2, N / 2, N * .07, N * .36, 0, 0, 7); else x.arc(N / 2, N / 2, N * .2, 0, 7); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (texCache[k] = t); }
  function eye(r, iris, slit, lidMat) { const G = new THREE.Group(), geo = new THREE.SphereGeometry(r, 32, 24), P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i); U.setXY(i, z > 0 ? P.getX(i) / r * .5 + .5 : .02, z > 0 ? P.getY(i) / r * .5 + .5 : .02); }
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: eyeTex(iris, slit), roughness: .25, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.2 })); G.add(m);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 32, 16, 0, 2 * PI, 0, PI * .42), lidMat); lid.rotation.x = .55; G.add(lid); const lid2 = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 32, 16, 0, 2 * PI, PI * .7, PI * .3), lidMat); lid2.rotation.x = -.25; G.add(lid2);
    G.userData = { lid, lid2, ball: m }; return G; }
  /* gigi / cakar: kerucut melengkung */
  function hook(r, len, bend = .35, seg = 10) { const g = new THREE.ConeGeometry(r, len, 10, seg); g.translate(0, -len / 2, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = -y / len; P.setZ(i, P.getZ(i) + bend * len * k * k); } g.computeVertexNormals(); return g; }
  function toonEyeTex(iris) { const k = 'teye' + iris; if (texCache[k]) return texCache[k]; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
    x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, N, N); const sh = x.createRadialGradient(N / 2, N / 2, N * .3, N / 2, N / 2, N * .7); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(120,90,70,.35)'); x.fillStyle = sh; x.fillRect(0, 0, N, N);
    const g = x.createRadialGradient(N / 2, N * .52, 2, N / 2, N / 2, N * .27); g.addColorStop(0, '#fff7c0'); g.addColorStop(.45, iris); g.addColorStop(.9, '#2e2008'); g.addColorStop(1, '#1a1006'); x.fillStyle = g; x.beginPath(); x.arc(N / 2, N / 2, N * .27, 0, 7); x.fill();
    x.fillStyle = '#080604'; x.beginPath(); x.arc(N / 2, N / 2, N * .13, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(N * .43, N * .41, N * .05, 0, 7); x.fill(); x.beginPath(); x.arc(N * .57, N * .58, N * .022, 0, 7); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (texCache[k] = t); }
  function toonEye(r, iris, lidMat) { const G = new THREE.Group(), geo = new THREE.SphereGeometry(r, 40, 30), P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i); U.setXY(i, z > -r * .2 ? P.getX(i) / r * .5 + .5 : .03, z > -r * .2 ? P.getY(i) / r * .5 + .5 : .5); }
    const ball = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: toonEyeTex(iris), roughness: .3, clearcoat: 1, clearcoatRoughness: .05 })); ball.castShadow = true; G.add(ball);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 40, 20, 0, 2 * PI, 0, PI * .5), lidMat); lid.castShadow = true; G.add(lid); const lid2 = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 40, 20, 0, 2 * PI, PI * .5, PI * .5), lidMat); G.add(lid2);
    G.userData = { lid, lid2, ball, set(up = .25, lo = .1) { lid.rotation.x = -PI / 2 + up * PI; lid2.rotation.x = PI / 2 - lo * PI; } }; G.userData.set(); return G; }
  function softMat(key, opt = {}) { const T = scaleTex(key, opt.cells ?? 40, 512, { bump: 1.2, gap: .14, dome: .6 }); return new THREE.MeshPhysicalMaterial({ vertexColors: true, normalMap: T.nrm, normalScale: new THREE.Vector2(opt.ns ?? .28, opt.ns ?? .28), roughness: opt.rough ?? .62, metalness: 0, sheen: .12, sheenRoughness: .7, sheenColor: new THREE.Color(opt.sheen ?? 0xfff2d0), envMapIntensity: .45 }); }
  const ivory = new THREE.MeshStandardMaterial({ color: 0xf1e6c8, roughness: .45 }), clawM = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: .5 }), mouthM = new THREE.MeshStandardMaterial({ color: 0x7a2a30, roughness: .55, side: THREE.DoubleSide }), gumM = new THREE.MeshStandardMaterial({ color: 0x9a4048, roughness: .5 });
  const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], hex = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map(c => Math.pow(c, 2.2));
  return { V, PI, clamp, sst, spl, loft, skin, scaleTex, skinMat, eye, toonEye, softMat, hook, ivory, clawM, mouthM, gumM, mix3, hex, fbm, vnoise, hash2, rnd };
}

/* ======== T. REX (HQ) ======== */
function makeRexHQ(THREE, o = {}) {
  const K = creatureKit(THREE), { V, PI, spl, loft, skin, mix3, hex, fbm, sst, clamp } = K, group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(o.scale ?? 1);
  const C = { back: hex(0x4a3a22), side: hex(0x75603a), belly: hex(0xd2c08e), stripe: hex(0x24190e), face: hex(0x6b4a2c), lip: hex(0x3a2418) };
  const J = [[0, 2.6, -5.7], [0, 2.45, -4.3], [0, 2.42, -2.9], [0, 2.5, -1.55], [0, 2.62, -.4], [0, 2.66, .8], [0, 2.98, 1.72], [0, 3.32, 2.18], [0, 3.22, 3.7]].map(p => new V(...p));
  const prof = spl([[0, .02, .02, 0, 2, 1], [.07, .11, .14, 0, 2, 1], [.2, .27, .34, 0, 2.1, 1], [.34, .48, .58, -.02, 2.2, 1], [.45, .72, .84, -.05, 2.2, 1.05], [.55, .78, 1.02, -.16, 2.2, 1.15], [.63, .62, .86, -.12, 2.1, 1.1],
    [.7, .43, .54, -.05, 2, 1], [.755, .42, .52, 0, 2, 1], [.79, .5, .62, .05, 3, .42], [.84, .47, .58, .03, 3.1, .4], [.9, .33, .46, -.01, 3, .4], [.955, .23, .37, -.03, 2.8, .42], [.985, .15, .25, -.05, 2.4, .5], [1, .02, .04, -.05, 2, 1]]);
  const disp = (s, a, w, h) => { let d = 0; const top = Math.max(0, Math.sin(a));
    d += .045 * Math.pow(Math.max(0, Math.cos((a - PI / 2) * 5)), 6) * sst(.08, .2, s) * (1 - sst(.62, .7, s)) * (.5 + .5 * Math.sin(s * 160));        // deretan osteoderm punggung
    for (const sx of [1, -1]) { const ea = PI / 2 - sx * .62; d += .085 * Math.exp(-((s - .835) ** 2) / .0004 - ((a - ea) ** 2) / .05); }                 // tonjolan alis di atas mata
    d += .03 * top * Math.pow(Math.abs(Math.sin(s * 210)), 8) * sst(.87, .9, s) * (1 - sst(.98, 1, s));                                                 // kerutan moncong
    d += .025 * Math.pow(Math.max(0, -Math.sin(a)), 2) * Math.pow(Math.abs(Math.sin(s * 90)), 6) * sst(.66, .7, s) * (1 - sst(.76, .78, s));             // lipatan leher
    d += .02 * (fbm(s * 60, a * 6) - .5); return d; };
  const col = (s, a) => { const up = Math.sin(a), bel = sst(-.15, -.7, up), n = fbm(s * 30, a * 3); let c = mix3(C.side, C.back, sst(.1, .9, up));
    c = mix3(c, C.stripe, (Math.sin(s * 70 + n * 4) > .35 ? .75 : 0) * sst(.2, .65, up) * sst(.05, .12, s) * (1 - sst(.7, .78, s)));
    c = mix3(c, C.face, sst(.78, .86, s) * sst(-.2, .5, up)); c = mix3(c, C.belly, bel); c = mix3(c, C.lip, Math.exp(-((up + .6) ** 2) / .012) * sst(.8, .86, s)); c = mix3(c, hex(0x6e2228), sst(-.9, -.97, up) * sst(.8, .84, s));
    return c.map(x => x * (.85 + .3 * n)); };
  const skinM = K.skinMat('rex', 26, { bump: 3.4, ns: 1.2 }), body = loft({ pts: J, prof, disp, col, segs: 160, rad: 48, uvScale: [26, 6] }), BS = skin(body, J, 4, skinM); root.add(BS.mesh);
  const bones = BS.bones, head = bones[7], neck = bones[6];
  /* rahang bawah: loft sendiri di tulang kepala */
  const hinge = new THREE.Group(); const hp = body.at(.795, -PI / 2, -.08).p.sub(J[7]); hinge.position.copy(hp); head.add(hinge);
  const jawPts = [0, .3, .6, .85, 1].map(k => { const q = body.at(.795 + k * .195, -PI / 2, 0).p.sub(J[7]).sub(hp); q.y += .02; return q; });
  const jaw = loft({ pts: jawPts, prof: spl([[0, .05, .03, 0, 2, 1], [.06, .42, .07, 0, 3, 3], [.3, .39, .07, 0, 3, 3], [.7, .27, .065, 0, 3, 2.6], [.95, .15, .05, 0, 2.6, 2.2], [1, .03, .02, 0, 2, 1]]), col: (s, a) => mix3(mix3(C.belly, C.face, sst(-.5, .2, Math.sin(a)) * .7), hex(0x6e2228), sst(.9, .97, Math.sin(a))), disp: (s, a) => .015 * (fbm(s * 40, a * 5) - .5), segs: 50, rad: 28, uvScale: [6, 3] });
  const jawM = new THREE.Mesh(jaw.geo, skinM); jawM.castShadow = true; hinge.add(jawM);
  const tongue = loft({ pts: jawPts.map(q => q.clone().add(new V(0, .02, 0))), prof: spl([[0, .2, .03, 0, 2, 1], [.5, .16, .03, 0, 2, 1], [.95, .08, .03, 0, 2, 1], [1, .01, .01, 0, 2, 1]]), segs: 24, rad: 16 }); hinge.add(new THREE.Mesh(tongue.geo, K.mouthM));
  /* gigi atas & bawah */
  const tooth = K.hook(.024, .115, .45);
  for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) { const s = .825 + i * .0135, A = body.at(s, PI * 1.5 + sx * .9, -.035); const t = new THREE.Mesh(tooth, K.ivory); t.position.copy(A.p.sub(J[7])); t.scale.setScalar(.75 + .5 * Math.sin(i * 1.7) ** 2 * (i < 9 ? 1 : .5)); t.rotation.set(-.15, 0, sx * .08); head.add(t); }
  for (let i = 0; i < 10; i++) for (const sx of [-1, 1]) { const s = .12 + i * .085, A = jaw.at(s, PI / 2 + sx * .55, -.02); const t = new THREE.Mesh(tooth, K.ivory); t.position.copy(A.p); t.rotation.set(PI + .2, 0, -sx * .1); t.scale.setScalar(.7 + .3 * Math.sin(i * 2.3) ** 2); hinge.add(t); }
  /* mata */
  const lidM = skinM; const eyes = [-1, 1].map(sx => { const A = body.at(.842, PI / 2 - sx * 1.12, -.07), e = K.eye(.064, '#e0a41c', true, new THREE.MeshStandardMaterial({ color: 0x5a4428, roughness: .9 })); e.position.copy(A.p.sub(J[7])); e.lookAt(e.position.clone().add(A.n.clone().setY(A.n.y * .2).add(new V(0, 0, .25)))); head.add(e); return e; });
  /* kaki: skinned loft per kaki + 3 jari + cakar */
  const legs = [-1, 1].map(sx => { const base = new V(sx * .52, 2.36, -.3), LJ = [[0, 0, 0], [0, -1.05, .52], [0, -2.0, -.22], [0, -2.44, .1]].map(p => new V(...p).add(base));
    const L = loft({ pts: LJ, prof: spl([[0, .04, .05, .05, 2, 1], [.07, .42, .6, .05, 2.1, 1], [.18, .46, .58, 0, 2.2, 1], [.36, .28, .32, 0, 2.1, 1], [.5, .2, .24, 0, 2, 1], [.72, .14, .16, 0, 2, 1], [.88, .14, .13, 0, 2, 1], [.97, .12, .09, 0, 2, 1], [1, .03, .03, 0, 2, 1]]),
      col: (s, a) => mix3(mix3(C.side, C.back, .45 + .35 * Math.cos(a) * sx), C.belly, sst(0, -.9, Math.cos(a) * sx) * .35).map(x => x * (.8 + .35 * fbm(s * 20, a * 3))),
      disp: (s, a) => .03 * Math.exp(-((s - .14) ** 2) / .01) * Math.max(0, Math.sin(a + .4)) + .015 * (fbm(s * 30, a * 4) - .5), segs: 70, rad: 32, uvScale: [6, 3] });
    const S = skin(L, LJ, 0, skinM); root.add(S.mesh); const ball = S.bones[3];
    for (const [dx, len] of [[-.15, .62], [0, .78], [.15, .6]]) { const tp = [new V(0, 0, 0), new V(dx * .7, -.03, len * .5), new V(dx, -.08, len)];
      const T = loft({ pts: tp, prof: spl([[0, .03, .03, .02, 2, 1], [.12, .1, .08, .02, 2, 1], [.5, .08, .065, 0, 2, 1], [.9, .06, .05, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), col: () => C.side.map(x => x * .8), segs: 16, rad: 16, uvScale: [2, 2] }); const tm = new THREE.Mesh(T.geo, skinM); tm.castShadow = true; ball.add(tm);
      const cl = new THREE.Mesh(K.hook(.05, .2, .6), K.clawM); cl.position.copy(tp[2]).add(new V(0, .01, -.02)); cl.rotation.x = -PI / 2 - .35; ball.add(cl); }
    return { bones: S.bones, sx }; });
  /* lengan mungil 2 jari */
  const arms = [-1, 1].map(sx => { const base = new V(sx * .5, 2.5, 1.05), AJ = [[0, 0, 0], [0, -.3, .15], [0, -.5, .3]].map(p => new V(...p).add(base));
    const A = loft({ pts: AJ, prof: spl([[0, .03, .03, 0, 2, 1], [.1, .1, .12, 0, 2, 1], [.5, .07, .08, 0, 2, 1], [.92, .055, .06, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), col: () => C.side, segs: 20, rad: 16, uvScale: [2, 2] }); const S = skin(A, AJ, 0, skinM); root.add(S.mesh);
    for (const dx of [-.03, .03]) { const c = new THREE.Mesh(K.hook(.02, .11, .7), K.clawM); c.position.set(dx, -.03, .05); c.rotation.x = -PI * .35; S.bones[2].add(c); } return S.bones; });
  const api = { group, root, head, neck, hinge, bones, legs, arms, eyes,
    setJaw(k) { hinge.rotation.x = k * .62; },
    look(yaw = 0, pitch = 0) { head.rotation.y = yaw * PI / 180 * .6; neck.rotation.y = yaw * PI / 180 * .4; head.rotation.x = pitch * PI / 180 * .6; neck.rotation.x = pitch * PI / 180 * .4; },
    blink(k) { eyes.forEach(e => e.userData.lid.rotation.x = .55 + k * 1.1); },
    tail(rad) { for (let i = 3; i >= 0; i--) bones[i].rotation.y = rad * (.6 + (3 - i) * .25); },
    walk(ph, amp = 1) { legs.forEach((l, i) => { const p = ph + (i ? PI : 0), s = Math.sin(p), lift = Math.max(0, Math.cos(p)); const [hip, knee, ank, ball] = l.bones;
        hip.rotation.x = -s * .42 * amp; knee.rotation.x = lift * .55 * amp; ank.rotation.x = -lift * .55 * amp + s * .12 * amp; ball.rotation.x = lift * .4 * amp; });
      root.position.y = (Math.abs(Math.sin(ph)) - .5) * .07 * amp * (o.scale ?? 1); bones[4].rotation.z = Math.sin(ph) * .04 * amp; this.tail(Math.sin(ph) * .12 * amp); head.rotation.z = -Math.sin(ph) * .03 * amp; } };
  api.walk(.4, .6); api.blink(0); return api;
}

/* ======== T. REX gaya ANIMASI (bentuk kartun, cahaya realistis) ======== */
function makeRexToon(THREE, o = {}) {
  const K = creatureKit(THREE), { V, PI, spl, loft, skin, mix3, hex, fbm, sst } = K, group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(o.scale ?? 1);
  const C = o.colors ?? { back: hex(0x17492a), side: hex(0x2f7a34), belly: hex(0xe0b45c), stripe: hex(0x0f2e1a), spot: hex(0xd0601a), mouth: hex(0x7a1f30) };
  const M = K.softMat('rexT', { ns: .3 }), lidM = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(...C.side.map(x => x * .85)), roughness: .6, sheen: .3 });
  /* badan: ekor -> leher (berakhir di dalam kepala) */
  const J = [[0, 2.15, -4.9], [0, 2.08, -3.7], [0, 2.1, -2.5], [0, 2.2, -1.35], [0, 2.32, -.3], [0, 2.38, .75], [0, 2.7, 1.55], [0, 3.05, 1.95]].map(p => new V(...p));
  const prof = spl([[0, .03, .03, 0, 2, 1], [.08, .13, .16, 0, 2, 1], [.22, .32, .38, 0, 2, 1], [.38, .58, .66, -.03, 2.1, 1], [.52, .8, .92, -.08, 2.15, 1.12], [.66, .78, 1.0, -.16, 2.15, 1.2], [.78, .58, .74, -.08, 2, 1.1], [.88, .44, .5, -.02, 2, 1], [.95, .34, .36, 0, 2, 1], [1, .04, .04, 0, 2, 1]]);
  const col = (s, a) => { const up = Math.sin(a), n = fbm(s * 18, a * 2.5); let c = mix3(C.side, C.back, sst(.15, .95, up)); c = mix3(c, C.stripe, sst(.35, .75, Math.sin(s * 46 + n * 3)) * .8 * sst(.35, .8, up) * sst(.08, .14, s) * (1 - sst(.8, .9, s)));
    c = mix3(c, C.spot, sst(.6, .72, n) * sst(-.2, .3, up) * (1 - sst(.6, .9, up)) * .55); c = mix3(c, C.belly, sst(-.2, -.75, up)); return c; };
  const disp = (s, a) => .05 * Math.pow(Math.max(0, Math.cos((a - PI / 2) * 4)), 8) * sst(.1, .25, s) * (1 - sst(.75, .85, s)) * (.5 + .5 * Math.sin(s * 95));
  const body = loft({ pts: J, prof, col, disp, segs: 130, rad: 44, uvScale: [30, 7] }), BS = skin(body, J, 4, M); root.add(BS.mesh); const bones = BS.bones;
  const neck = bones[6], head = new THREE.Group(); head.position.copy(J[7]).sub(J[6]); neck.add(head);
  /* kepala (tengkorak + moncong), lalu rahang bawah */
  const hcol = (s, a) => { const up = Math.sin(a); let c = mix3(C.side, C.back, sst(.25, .95, up)); c = mix3(c, C.stripe, (Math.sin(s * 30) > .55 ? .6 : 0) * sst(.6, .9, up) * sst(.05, .1, s) * (1 - sst(.45, .5, s))); c = mix3(c, C.belly, sst(-.62, -.92, up)); return c; };
  const hp = [[0, .1, -.38], [0, .2, .05], [0, .12, .55], [0, .02, 1.0], [0, -.02, 1.25]].map(p => new V(...p));
  const hprof = spl([[0, .03, .03, 0, 2, 1], [.08, .42, .44, 0, 2.2, .7], [.28, .6, .58, .02, 2.4, .55], [.5, .5, .48, 0, 2.5, .5], [.75, .38, .36, -.02, 2.6, .5], [.92, .32, .3, -.03, 2.5, .55], [1, .05, .05, -.04, 2, 1]]);
  const hdisp = (s, a) => { let d = 0; for (const sx of [1, -1]) d += .06 * Math.exp(-((s - .33) ** 2) / .004 - ((a - (PI / 2 - sx * .78)) ** 2) / .06); d += .025 * Math.exp(-((s - .9) ** 2) / .003 - ((a - PI / 2) ** 2) / .4); return d; };
  const skull = loft({ pts: hp, prof: hprof, col: hcol, disp: hdisp, segs: 70, rad: 44, uvScale: [6, 7] }), skM = new THREE.Mesh(skull.geo, M); skM.castShadow = skM.receiveShadow = true; head.add(skM);
  const hinge = new THREE.Group(); hinge.position.set(0, -.2, -.15); head.add(hinge);
  const jp = [[0, 0, 0], [0, -.05, .45], [0, -.06, .85], [0, -.05, 1.25]].map(p => new V(...p));
  const jaw = loft({ pts: jp, prof: spl([[0, .05, .03, 0, 2, 1], [.08, .46, .06, 0, 3, 3.4], [.4, .42, .06, 0, 3, 3.2], [.8, .3, .05, 0, 2.8, 2.8], [.96, .2, .04, 0, 2.4, 2.6], [1, .04, .02, 0, 2, 1]]),
    col: (s, a) => mix3(mix3(C.belly, C.side, sst(-.75, -.2, Math.sin(a))), C.mouth, sst(.85, .96, Math.sin(a))), segs: 40, rad: 32, uvScale: [5, 5] }); const jM = new THREE.Mesh(jaw.geo, M); jM.castShadow = true; hinge.add(jM);
  const mouthIn = loft({ pts: [[0, -.12, -.25], [0, -.16, .4], [0, -.16, 1.05]].map(p => new V(...p)), prof: spl([[0, .4, .1, 0, 2, 1], [.5, .38, .1, 0, 2, 1], [1, .2, .06, 0, 2, 1]]), segs: 20, rad: 24, a0: PI * 1.02, a1: PI * 1.98 }); head.add(new THREE.Mesh(mouthIn.geo, K.mouthM));
  const tongue = loft({ pts: [[0, .03, .1], [0, .04, .55], [0, .03, .9]].map(p => new V(...p)), prof: spl([[0, .22, .04, 0, 2, 1], [.6, .18, .04, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), segs: 20, rad: 16 }); hinge.add(new THREE.Mesh(tongue.geo, new THREE.MeshPhysicalMaterial({ color: 0xc8485a, roughness: .35, clearcoat: .5 })));
  /* gigi kartun: segitiga tumpul, rapi */
  const tg = K.hook(.045, .1, .12); const toothM = new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: .3, clearcoat: .6 });
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const A = skull.at(.42 + i * .085, PI * 1.5 + sx * .95, -.03); const t = new THREE.Mesh(tg, toothM); t.position.copy(A.p); t.scale.setScalar(1.1 - i * .07); head.add(t); }
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) { const A = jaw.at(.2 + i * .16, PI / 2 + sx * .9, -.02); const t = new THREE.Mesh(tg, toothM); t.position.copy(A.p); t.rotation.x = PI; t.scale.setScalar(.9 - i * .07); hinge.add(t); }
  /* mata besar ekspresif + alis */
  const eyes = [-1, 1].map(sx => { const A = skull.at(.33, PI / 2 - sx * .82, -.09), e = K.toonEye(.14, o.iris ?? '#e7a51e', lidM); e.position.copy(A.p); e.lookAt(A.p.clone().add(A.n.clone().multiplyScalar(.3).add(new V(0, .04, 1)))); head.add(e);
    const bp = [-.06, 0, .06].map(dz => skull.at(.33 + dz, PI / 2 - sx * (.5 + dz * 1.2), .07).p); const brow = loft({ pts: bp, prof: spl([[0, .02, .02, 0, 2, 1], [.2, .06, .045, 0, 2, 1], [.6, .065, .05, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), col: () => C.stripe, segs: 18, rad: 16, side: new V(0, 1, 0) });
    const bm = new THREE.Mesh(brow.geo, M); bm.castShadow = true; head.add(bm); e.userData.brow = bm; return e; });
  /* lubang hidung */
  for (const sx of [-1, 1]) { const A = skull.at(.95, PI / 2 - sx * .55, -.01), n = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: .9 })); n.position.copy(A.p); n.scale.set(1, .6, 1.4); head.add(n); }
  /* kaki gempal + telapak besar + 3 jari */
  const legs = [-1, 1].map(sx => { const base = new V(sx * .55, 2.15, -.25), LJ = [[0, 0, 0], [0, -.9, .45], [0, -1.7, -.15], [0, -2.06, .12]].map(p => new V(...p).add(base));
    const L = loft({ pts: LJ, prof: spl([[0, .04, .05, 0, 2, 1], [.06, .5, .62, .04, 2.1, 1], [.2, .52, .6, 0, 2.15, 1], [.42, .32, .36, 0, 2.1, 1], [.6, .26, .28, 0, 2, 1], [.8, .2, .2, 0, 2, 1], [.95, .19, .16, 0, 2, 1], [1, .04, .04, 0, 2, 1]]),
      col: (s, a) => mix3(mix3(C.side, C.back, .35 + .3 * Math.cos(a) * sx), C.stripe, (Math.sin(s * 22) > .7 ? .5 : 0) * sst(0, .5, Math.cos(a) * sx) * (1 - sst(.4, .5, s))), segs: 60, rad: 32, uvScale: [6, 4] });
    const S = skin(L, LJ, 0, M); root.add(S.mesh); const ball = S.bones[3];
    for (const [dx, len] of [[-.17, .5], [0, .62], [.17, .48]]) { const tp = [new V(0, .02, 0), new V(dx * .7, -.02, len * .5), new V(dx, -.06, len)];
      const T = loft({ pts: tp, prof: spl([[0, .04, .04, 0, 2, 1], [.15, .13, .1, .02, 2, 1], [.6, .12, .09, 0, 2.1, 1], [.92, .1, .08, 0, 2, 1], [1, .03, .03, 0, 2, 1]]), col: () => C.side, segs: 18, rad: 18, uvScale: [2, 2] }); const tm = new THREE.Mesh(T.geo, M); tm.castShadow = true; ball.add(tm);
      const cl = new THREE.Mesh(K.hook(.055, .14, .45), toothM); cl.position.copy(tp[2]).add(new V(0, .0, .02)); cl.rotation.x = -PI / 2 - .5; ball.add(cl); }
    return { bones: S.bones, sx }; });
  /* lengan mungil (lucu) */
  const arms = [-1, 1].map(sx => { const base = new V(sx * .56, 2.3, .95), AJ = [[0, 0, 0], [sx * .06, -.28, .14], [sx * .04, -.42, .32]].map(p => new V(...p).add(base));
    const A = loft({ pts: AJ, prof: spl([[0, .04, .04, 0, 2, 1], [.12, .13, .14, 0, 2, 1], [.55, .1, .1, 0, 2, 1], [.9, .09, .08, 0, 2, 1], [1, .03, .03, 0, 2, 1]]), col: () => C.side, segs: 24, rad: 20, uvScale: [2, 2] }); const S = skin(A, AJ, 0, M); root.add(S.mesh);
    for (const dx of [-.04, .04]) { const c = new THREE.Mesh(K.hook(.03, .09, .5), toothM); c.position.set(dx, -.03, .06); c.rotation.x = -PI * .4; S.bones[2].add(c); } return S.bones; });
  const api = { body: BS.mesh, group, root, head, neck, hinge, bones, legs, arms, eyes,
    setJaw(k) { hinge.rotation.x = k * .7; }, look(yaw = 0, pitch = 0) { head.rotation.y = yaw * PI / 180 * .6; neck.rotation.y = yaw * PI / 180 * .4; head.rotation.x = pitch * PI / 180 * .6; neck.rotation.x = pitch * PI / 180 * .4; },
    lids(up = .25, lo = .1) { eyes.forEach(e => e.userData.set(up, lo)); }, brows(k = 0) { eyes.forEach((e, i) => { e.userData.brow.position.y = k * .04; e.userData.brow.rotation.z = (i ? -1 : 1) * k * .15; }); },
    tail(rad) { for (let i = 3; i >= 0; i--) bones[i].rotation.y = rad * (.6 + (3 - i) * .25); },
    walk(ph, amp = 1) { legs.forEach((l, i) => { const p = ph + (i ? PI : 0), s = Math.sin(p), lift = Math.max(0, Math.cos(p)); const [hip, knee, ank, ball] = l.bones; hip.rotation.x = -s * .45 * amp; knee.rotation.x = lift * .6 * amp; ank.rotation.x = -lift * .55 * amp + s * .12 * amp; ball.rotation.x = lift * .4 * amp; });
      root.position.y = (Math.abs(Math.sin(ph)) - .5) * .08 * amp * (o.scale ?? 1); bones[4].rotation.z = Math.sin(ph) * .05 * amp; this.tail(Math.sin(ph) * .14 * amp); head.rotation.z = -Math.sin(ph) * .04 * amp; } };
  api.walk(.4, .5); return api;
}

/* ======== T. REX realistis v2: badan + kepala/rahang terpisah, kulit sisik, AO palsu di warna vertex ======== */
function makeRex(THREE, o = {}) {
  const K = creatureKit(THREE), { V, PI, spl, loft, skin, mix3, hex, fbm, sst, clamp } = K, group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(o.scale ?? 1);
  const RAFI = o.style === 'rafi'; const C = o.C ? Object.fromEntries(Object.entries(o.C).map(([k, v]) => [k, hex(v)])) : { back: hex(0x3e2f1b), side: hex(0x7a6038), belly: hex(0xcdb684), stripe: hex(0x1f160c), face: hex(0x6a4c2c), lip: hex(0x3a2616), mouth: hex(0x7c2a2c), gum: hex(0x9a4a46) };
  const skinM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .78, metalness: 0, sheen: .25, sheenRoughness: .55, sheenColor: new THREE.Color(0xd8c8a8), envMapIntensity: .7 });
  { const T = K.scaleTex('rex2', 30, 512, { bump: 3.6, gap: .1, dome: .95 }); Object.assign(skinM, { map: T.map, normalMap: T.nrm, roughnessMap: T.rough }); skinM.normalScale.set(1.25, 1.25); }
  const AO = (k) => (c) => c.map(x => x * k);
  /* --- badan: ekor -> leher --- */
  const J = [[0, 2.55, -5.6], [0, 2.42, -4.2], [0, 2.4, -2.85], [0, 2.48, -1.55], [0, 2.6, -.4], [0, 2.66, .78], [0, 2.95, 1.68], [0, 3.28, 2.12]].map(p => new V(...p));
  const prof = spl([[0, .02, .02, 0, 2, 1], [.08, .12, .15, 0, 2, 1], [.25, .3, .38, 0, 2, 1], [.42, .48, .6, -.02, 2.1, 1], [.56, .66, .82, -.06, 2.2, 1.05], [.66, .76, .98, -.14, 2.2, 1.12], [.76, .78, 1.04, -.22, 2.2, 1.22], [.84, .62, .84, -.14, 2.1, 1.12], [.9, .45, .58, -.04, 2, 1.02], [.96, .42, .52, 0, 2, 1], [.995, .4, .5, 0, 2, 1], [1, .05, .05, 0, 2, 1]]);
  const disp = (s, a) => { let d = 0; const top = Math.max(0, Math.sin(a));
    d += .05 * Math.pow(Math.max(0, Math.cos((a - PI / 2) * 5)), 6) * sst(.1, .22, s) * (1 - sst(.84, .9, s)) * (.45 + .55 * Math.pow(Math.abs(Math.sin(s * 120)), .7));   // osteoderm punggung
    d += .03 * Math.pow(Math.max(0, -Math.sin(a)), 2) * Math.pow(Math.abs(Math.sin(s * 110)), 5) * sst(.86, .9, s);                                                  // lipatan leher
    d += .022 * Math.pow(Math.abs(Math.sin(s * 60 + a * 2)), 6) * sst(.7, .8, s) * (1 - sst(.84, .88, s)) * Math.max(0, Math.cos(a) ** 2);                          // kerut sisi perut
    d += .02 * (fbm(s * 50, a * 5) - .5); return d; };
  const col = (s, a) => { const up = Math.sin(a), n = fbm(s * 28, a * 3), n2 = fbm(s * 90, a * 9); let c = mix3(C.side, C.back, sst(.05, .9, up));
    c = mix3(c, C.stripe, sst(.25, .8, Math.sin(s * 64 + n * 3.5)) * .78 * sst(.1, .7, up) * sst(.06, .14, s) * (1 - sst(.82, .9, s)));
    c = mix3(c, C.belly, sst(-.2, -.75, up)); c = c.map(x => x * (.82 + .32 * n) * (.92 + .16 * n2));
    const ao = 1 - .45 * sst(-.55, -1, up) * sst(.55, .7, s) * (1 - sst(.86, .92, s)) - .25 * sst(-.3, -1, up) * sst(.88, .95, s); return AO(ao)(c); };
  const body = loft({ pts: J, prof, col, disp, segs: 150, rad: 48, uvScale: [32, 7] }), BS = skin(body, J, 4, skinM); root.add(BS.mesh); const bones = BS.bones;
  const neck = bones[6], head = new THREE.Group(); head.position.copy(J[7]).sub(J[6]); head.scale.setScalar(o.headScale ?? 1); neck.add(head);
  /* --- tengkorak: garis mulut di y=ML, moncong ke +z --- */
  const ML = -.12, Z0 = -.78, Z1 = 1.3;
  const hprof = spl([[0, .34, .42, 0, 2, 1], [.08, .42, .54, 0, 2, .75], [.2, .5, .68, 0, 2.1, .2], [.35, .4, .62, 0, 2.1, .1], [.55, .27, .5, 0, 2, .09], [.75, .21, .4, 0, 2, .09], [.9, .19, .32, 0, 2, .11], [.97, .15, .22, 0, 2, .18], [1, .03, .03, 0, 2, 1]]);
  const hdisp = (s, a) => { let d = 0; for (const sx of [1, -1]) { d += .075 * Math.exp(-((s - .27) ** 2) / .0025 - ((a - (PI / 2 - sx * .62)) ** 2) / .04);       // tonjolan alis/tanduk kecil
      d += .03 * Math.exp(-((s - .2) ** 2) / .004 - ((a - (PI / 2 - sx * 1.25)) ** 2) / .08); }                                                                    // tulang pipi
    const top = Math.max(0, Math.sin(a)); d += .008 * top ** 6 * Math.pow(Math.abs(Math.sin(s * 70)), 3) * sst(.45, .55, s) * (1 - sst(.9, .95, s));                 // tonjolan hidung
    d += .02 * Math.pow(Math.abs(Math.sin(s * 140)), 8) * Math.pow(Math.abs(Math.cos(a)), 2) * sst(.5, .6, s) * sst(-.2, .3, Math.sin(a));                          // kerutan bibir
    d += .014 * (fbm(s * 45, a * 6) - .5); return d; };
  const hcol = (s, a) => { const up = Math.sin(a), cx = Math.abs(Math.cos(a)), n = fbm(s * 20, a * 4), n2 = fbm(s * 70, a * 12); let c = mix3(C.face, C.back, sst(.3, .95, up));
    c = mix3(c, C.stripe, sst(.3, .9, Math.sin(s * 34 + n * 3)) * .55 * sst(.65, .95, up) * (1 - sst(.4, .55, s)));
    c = mix3(c, C.belly, sst(.1, -.5, up) * .5 * sst(.05, .2, s)); c = mix3(c, C.lip, sst(.02, -.12, up));
    c = mix3(c, C.mouth, sst(-.1, -.3, up) * (1 - sst(.68, .8, cx)) * (1 - sst(.92, .96, s))); c = c.map(x => x * (.82 + .3 * n) * (.92 + .16 * n2));
    const ao = 1 - .35 * Math.exp(-((s - .3) ** 2) / .003) * sst(.0, .5, up) * sst(.4, .9, cx) - .3 * sst(.1, .03, s); return AO(ao)(c); };
  const hp = [0, .25, .5, .75, 1].map(k => new V(0, ML, Z0 + (Z1 - Z0) * k));
  const skull = loft({ pts: hp, prof: hprof, col: hcol, disp: hdisp, segs: 90, rad: 48, uvScale: [8, 7] }), skM = new THREE.Mesh(skull.geo, skinM); skM.castShadow = skM.receiveShadow = true; head.add(skM);
  const zs = z => clamp((z - Z0) / (Z1 - Z0)), under = z => { const [w, h, , , bk] = hprof(zs(z)); return h * bk; };
  /* --- rahang bawah (engsel di belakang) --- */
  const HZ = -.1, hinge = new THREE.Group(); hinge.position.set(0, ML - under(HZ) + .02, HZ); head.add(hinge);
  const jz = [HZ - .04, .15, .55, .95, 1.3], jp = jz.map(z => new V(0, ML - under(z) - .005 - hinge.position.y, z - HZ));
  const jprof = spl([[0, .06, .02, 0, 2, 1], [.05, .37, .025, 0, 2.6, 16], [.25, .38, .025, 0, 2.6, 14], [.55, .27, .025, 0, 2.6, 10], [.8, .2, .025, 0, 2.5, 7], [.95, .15, .022, 0, 2.3, 5.5], [1, .03, .02, 0, 2, 1]]);
  const jaw = loft({ pts: jp, prof: jprof, segs: 60, rad: 40, uvScale: [6, 5], disp: (s, a) => .012 * (fbm(s * 40, a * 6) - .5) + .015 * Math.pow(Math.abs(Math.sin(s * 120)), 8) * Math.abs(Math.cos(a)) * sst(.3, .5, s) * sst(-.6, -.1, Math.sin(a)),
    col: (s, a) => { const up = Math.sin(a), cx = Math.abs(Math.cos(a)), n = fbm(s * 22, a * 4); let c = mix3(C.belly, C.face, sst(-.8, -.1, up) * .8); c = mix3(c, C.lip, sst(-.25, .05, up)); c = mix3(c, C.mouth, sst(.05, .25, up) * (1 - sst(.9, .97, cx))); c = mix3(c, C.gum, sst(.05, .25, up) * sst(.75, .9, cx) * (1 - sst(.9, .97, cx)));
      return c.map(x => x * (.85 + .28 * n) * (1 - .3 * sst(-.6, -1, up) * sst(.4, .1, s))); } });
  const jM = new THREE.Mesh(jaw.geo, skinM); jM.castShadow = jM.receiveShadow = true; hinge.add(jM);
  const tongue = loft({ pts: jp.slice(0, 4).map(q => q.clone().add(new V(0, .03, 0))), prof: spl([[0, .12, .03, 0, 2, 1], [.5, .1, .03, 0, 2, 1], [.9, .06, .03, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), segs: 24, rad: 16 });
  const tgM = new THREE.MeshPhysicalMaterial({ color: 0xb0545a, roughness: .5, clearcoat: .4, clearcoatRoughness: .4 }); const tng = new THREE.Mesh(tongue.geo, tgM); hinge.add(tng);
  /* --- gigi: atas di tepi bibir menghadap bawah (melengkung ke belakang), bawah di dalam --- */
  const toothM = new THREE.MeshPhysicalMaterial({ color: 0xeee0bc, roughness: .42, clearcoat: .35 }), tooth = K.hook(.02, .1, .35);
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { const s = .42 + i * .06, A = skull.at(s, PI * 1.5 + sx * 1.02, -.012); const t = new THREE.Mesh(tooth, toothM); t.position.copy(A.p); t.rotation.set(0, PI, sx * .06); t.scale.setScalar((.7 + .45 * Math.sin(i * 1.9 + 1) ** 2) * (1 - i * .03)); t.castShadow = true; head.add(t); }
  for (let i = 0; i < 7; i++) for (const sx of [-1, 1]) { const s = .3 + i * .09, A = jaw.at(s, PI / 2 + sx * 1.22, -.006); const t = new THREE.Mesh(tooth, toothM); t.position.copy(A.p); t.rotation.set(PI, 0, -sx * .05); t.scale.setScalar(.5 + .25 * Math.sin(i * 2.3) ** 2); hinge.add(t); }
  /* --- mata: kecil, bulat, iris amber, di bawah tonjolan alis --- */
  const lidMat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...C.face.map(x => x * .8)), roughness: .85 });
  const eyes = RAFI ? [-1, 1].map(sx => { const A = skull.at(.3, PI / 2 - sx * .78, 0), e = paintedEye(THREE, sx, o.eyeSkin ?? '#8c7448'); e.scale.setScalar(o.eyeSize ?? 2.7); e.position.copy(A.p).addScaledVector(A.n, -.02); e.lookAt(A.p.clone().add(A.n.clone().multiplyScalar(.7)).add(new V(0, .1, .6))); head.add(e); return e; })
    : [-1, 1].map(sx => { const A = skull.at(.31, PI / 2 - sx * .98, -.045), e = K.eye(.06, '#d99a22', false, lidMat); e.userData.lid.rotation.x = -.6; e.position.copy(A.p); e.lookAt(A.p.clone().add(A.n.clone().multiplyScalar(.55)).add(new V(0, .02, .45))); head.add(e); return e; });
  for (const sx of [-1, 1]) { const A = skull.at(.94, PI / 2 - sx * .7, -.012), n = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: .95 })); n.position.copy(A.p); n.scale.set(1, .55, 1.6); n.lookAt(A.p.clone().add(A.n)); head.add(n); }
  /* --- kaki --- */
  const legs = [-1, 1].map(sx => { const base = new V(sx * .56, 2.5, -.3), LJ = [[0, 0, 0], [0, -1.06, .5], [0, -2.0, -.22], [0, -2.42, .1]].map(p => new V(...p).add(base));
    const L = loft({ pts: LJ, prof: spl([[0, .04, .05, .05, 2, 1], [.07, .44, .62, .05, 2.1, 1], [.18, .48, .6, 0, 2.2, 1], [.36, .3, .34, 0, 2.1, 1], [.5, .21, .25, 0, 2, 1], [.72, .15, .17, 0, 2, 1], [.88, .15, .14, 0, 2, 1], [.97, .13, .1, 0, 2, 1], [1, .03, .03, 0, 2, 1]]),
      col: (s, a) => { const out = Math.cos(a) * sx, up = Math.sin(a); let c = mix3(mix3(C.side, C.back, .35 + .35 * out), C.belly, sst(.2, -.9, out) * .3); c = mix3(c, C.stripe, sst(.4, .9, Math.sin(s * 30 + fbm(s * 9, a * 2) * 3)) * .5 * sst(.1, .7, out) * (1 - sst(.3, .4, s)));
        return c.map(x => x * (.8 + .32 * fbm(s * 22, a * 3)) * (1 - .4 * sst(.08, 0, s) - .3 * sst(.1, -.8, out) * (1 - sst(.3, .5, s)))); },
      disp: (s, a) => .035 * Math.exp(-((s - .15) ** 2) / .012) * Math.max(0, Math.sin(a + .4)) + .02 * Math.pow(Math.abs(Math.sin(s * 80)), 6) * sst(.6, .7, s) + .015 * (fbm(s * 30, a * 4) - .5), segs: 80, rad: 36, uvScale: [7, 3] });
    const S = skin(L, LJ, 0, skinM); root.add(S.mesh); const ball = S.bones[3];
    for (const [dx, len] of [[-.16, .6], [0, .76], [.16, .58]]) { const tp = [new V(0, 0, 0), new V(dx * .7, -.03, len * .5), new V(dx, -.07, len)];
      const T = loft({ pts: tp, prof: spl([[0, .04, .04, .02, 2, 1], [.12, .11, .09, .02, 2, 1], [.35, .085, .07, 0, 2, 1], [.5, .095, .075, 0, 2, 1], [.65, .075, .06, 0, 2, 1], [.9, .06, .05, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), col: (s, a) => C.side.map(x => x * .78 * (1 - .3 * sst(.2, -.8, Math.sin(a)))), segs: 20, rad: 16, uvScale: [2, 2] });
      const tm = new THREE.Mesh(T.geo, skinM); tm.castShadow = tm.receiveShadow = true; ball.add(tm);
      const cl = new THREE.Mesh(K.hook(.05, .19, .55), K.clawM); cl.position.copy(tp[2]).add(new V(0, .01, -.02)); cl.rotation.x = -PI / 2 - .35; cl.castShadow = true; ball.add(cl); }
    return { bones: S.bones, sx }; });
  /* --- lengan mungil 2 jari --- */
  const arms = [-1, 1].map(sx => { const base = new V(sx * .5, 2.5, 1.05), AJ = [[0, 0, 0], [sx * .03, -.3, .15], [sx * .02, -.5, .3]].map(p => new V(...p).add(base));
    const A = loft({ pts: AJ, prof: spl([[0, .03, .03, 0, 2, 1], [.1, .1, .12, 0, 2, 1], [.5, .07, .08, 0, 2, 1], [.92, .055, .06, 0, 2, 1], [1, .02, .02, 0, 2, 1]]), col: () => C.side.map(x => x * .9), segs: 20, rad: 16, uvScale: [2, 2] }); const S = skin(A, AJ, 0, skinM); root.add(S.mesh);
    for (const dx of [-.03, .03]) { const c = new THREE.Mesh(K.hook(.02, .11, .7), K.clawM); c.position.set(dx, -.03, .05); c.rotation.x = -PI * .35; S.bones[2].add(c); } return S.bones; });
  const api = { body: BS.mesh, group, root, head, neck, hinge, bones, legs, arms, eyes,
    setJaw(k) { hinge.rotation.x = k * .62; tng.position.y = k * .02; },
    look(yaw = 0, pitch = 0) { head.rotation.y = yaw * PI / 180 * .6; neck.rotation.y = yaw * PI / 180 * .4; head.rotation.x = pitch * PI / 180 * .6; neck.rotation.x = pitch * PI / 180 * .4; },
    blink(k) { if (RAFI) return this.face({ blink: k }); eyes.forEach(e => e.userData.lid.rotation.x = -.6 + k * 1.3); }, face(e = {}) { if (RAFI) eyes.forEach(x => x.userData.paint(e)); },
    tail(rad) { for (let i = 3; i >= 0; i--) bones[i].rotation.y = rad * (.6 + (3 - i) * .25); },
    walk(ph, amp = 1) { legs.forEach((l, i) => { const p = ph + (i ? PI : 0), s = Math.sin(p), lift = Math.max(0, Math.cos(p)); const [hip, knee, ank, ball] = l.bones;
        hip.rotation.x = -s * .42 * amp; knee.rotation.x = lift * .55 * amp; ank.rotation.x = -lift * .55 * amp + s * .12 * amp; ball.rotation.x = lift * .4 * amp; });
      root.position.y = (Math.abs(Math.sin(ph)) - .5) * .07 * amp * (o.scale ?? 1); bones[4].rotation.z = Math.sin(ph) * .04 * amp; this.tail(Math.sin(ph) * .12 * amp); head.rotation.z = -Math.sin(ph) * .03 * amp; } };
  api.walk(.4, .5); if (RAFI) { rafiStyle(THREE, group, o); api.face({}); } else api.blink(0); return api;
}

/* ===== GAYA RAFI: cel-shade doff (gradien 4 tingkat seperti chibi.js), tekstur kertas tipis, garis tepi gelap (inverted hull, ikut skinning) ===== */
function rafiStyle(THREE, group, o = {}) {
  const gm = new THREE.DataTexture(new Uint8Array(o.steps ?? [110, 170, 218, 255]), 4, 1, THREE.RedFormat); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
  const cache = new Map(); let paper = null;
  const OLv = `#include <common>
#include <skinning_pars_vertex>
uniform float thk; void main(){ vec3 objectNormal = vec3(normal);
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed = vec3(position);
#include <skinning_vertex>
vec4 mv = modelViewMatrix*vec4(transformed,1.); vec3 n = normalize(normalMatrix*objectNormal); mv.xyz += n*thk*SGN*(0.6+0.4*clamp(-mv.z*.2,0.,3.)); gl_Position = projectionMatrix*mv; }`;
  const inv = o.inverted ?? false; const OL = new THREE.ShaderMaterial({ side: inv ? THREE.FrontSide : THREE.BackSide, uniforms: { thk: { value: o.thk ?? .011 }, col: { value: new THREE.Color(0x1d1218) } }, vertexShader: OLv.replace('SGN', inv ? '(-1.)' : '(1.)'), fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
  const list = []; group.traverse(m => { if (m.isMesh && !m.userData.noToon) list.push(m); });
  for (const m of list) { const old = m.material; let nm = cache.get(old);
    if (!nm) { if (old.vertexColors && old.map && !paper) { const c = document.createElement('canvas'); c.width = c.height = old.map.image.width; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = .22; x.drawImage(old.map.image, 0, 0);
        paper = new THREE.CanvasTexture(c); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.colorSpace = THREE.SRGBColorSpace; paper.anisotropy = 8; }
      nm = new THREE.MeshToonMaterial({ gradientMap: gm, vertexColors: !!old.vertexColors, color: old.vertexColors ? 0xffffff : old.color.clone(), map: old.vertexColors ? paper : null, side: old.side }); cache.set(old, nm); }
    m.material = nm;
    if (!o.noHull && m.geometry.attributes.position.count > 60) { const h = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, OL) : new THREE.Mesh(m.geometry, OL); if (m.isSkinnedMesh) { h.bind(m.skeleton, m.bindMatrix); h.frustumCulled = false; }
      h.castShadow = h.receiveShadow = false; h.renderOrder = -1; h.userData.noToon = true; if (m.isSkinnedMesh) m.parent.add(h); else m.add(h); } }
}
/* mata dilukis gaya Rafi: almond putih, iris cokelat, kilau putih, garis kelopak tebal, alis; tutup kelopak & arah lirik bisa diatur */
function paintedEye(THREE, sx, skinCol) {
  const R = .2, TH = .42, hw = R * Math.sin(TH), geo = new THREE.SphereGeometry(R, 32, 12, 0, 2 * Math.PI, 0, TH); geo.translate(0, -R * Math.cos(TH), 0); geo.rotateX(Math.PI / 2);
  const P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / (2 * hw) + .5, P.getY(i) / (2 * hw) + .5);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const c = cvs.getContext('2d'); const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const gm = new THREE.DataTexture(new Uint8Array([150, 200, 235, 255]), 4, 1, THREE.RedFormat); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
  const mesh = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, gradientMap: gm, transparent: true, alphaTest: .3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); mesh.userData.noToon = true;
  const G = new THREE.Group(); G.add(mesh);
  const E0 = { lid: .32, blink: 0, gx: .25, gy: 0, brow: 0, angry: 0, wide: 0 };
  G.userData.paint = (e = {}) => { const E = Object.assign(G.userData.E || { ...E0 }, e); G.userData.E = E; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256);
    c.setTransform(-128 * sx, 0, 0, -128, 128, 128); c.lineCap = c.lineJoin = 'round';   // koordinat -1..1, x ke depan (moncong) untuk kedua sisi
    const o = 1 - E.blink, w = .62, h = (.42 + E.wide * .12) * o, cy = -.08;
    const eyePath = () => { c.beginPath(); c.moveTo(-w, cy); c.bezierCurveTo(-w * .5, cy + h * 1.25, w * .45, cy + h * 1.2, w, cy + .03); c.bezierCurveTo(w * .5, cy - h * .8, -w * .5, cy - h * .85, -w, cy); };
    const lidY = cy + h * (1 - 2 * (E.lid - E.wide * .3)) + .04 - E.angry * .1;
    if (o > .08) { eyePath(); c.fillStyle = '#efe7d6'; c.fill(); c.save(); eyePath(); c.clip();
      const ix = E.gx * .2, iy = cy + E.gy * .15 + .02; c.fillStyle = '#6a3f18'; c.beginPath(); c.arc(ix, iy, .3, 0, 7); c.fill(); c.strokeStyle = '#24140a'; c.lineWidth = .05; c.stroke();
      c.fillStyle = '#9a6a2a'; c.beginPath(); c.arc(ix, iy - .1, .15, 0, 7); c.fill(); c.fillStyle = '#100b09'; c.beginPath(); c.arc(ix, iy, .13, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - .09, iy + .1, .06, 0, 7); c.fill();
      c.fillStyle = skinCol; c.beginPath(); c.moveTo(-w * 1.3, lidY - .02 + E.angry * .12); c.quadraticCurveTo(0, lidY + .08, w * 1.3, lidY - .06 - E.angry * .1); c.lineTo(w * 1.3, 1); c.lineTo(-w * 1.3, 1); c.fill(); c.restore(); }
    c.strokeStyle = '#1c100b'; c.lineWidth = .1; c.beginPath();
    if (o > .08) { c.moveTo(-w * 1.05, lidY - .03 + E.angry * .12); c.quadraticCurveTo(0, lidY + .08, w * 1.15, lidY - .1 - E.angry * .1); } else { c.moveTo(-w, cy); c.quadraticCurveTo(0, cy - .1, w * 1.1, cy - .05); }
    c.stroke(); if (o > .08) { c.strokeStyle = '#3a2614'; c.lineWidth = .04; c.beginPath(); c.moveTo(-w * .3, cy - h * .8); c.quadraticCurveTo(w * .4, cy - h * .78, w * .95, cy - .02); c.stroke(); }
    const by = .62 + E.brow * .14, bi = by - E.angry * .3, bo = by + E.angry * .06;    // alis: sisi dalam (depan) turun saat marah
    c.fillStyle = '#20150e'; c.beginPath(); c.moveTo(-w * 1.1, bo - .02); c.quadraticCurveTo(0, by + .14, w * 1.05, bi + .02); c.quadraticCurveTo(w * .9, bi - .1, w * .2, by - .02); c.quadraticCurveTo(-w * .5, by - .04, -w * 1.1, bo - .02); c.fill();
    tex.needsUpdate = true; };
  G.userData.paint(); return G;
}

/* ===== kreatur lain gaya Rafi: Triceratops bayi (chibi, bisa bicara), Brachiosaurus, Pteranodon; raptor = varian T. rex ===== */
function horn(THREE, r, len, bend = 0) { const g = new THREE.ConeGeometry(r, len, 14, 8); g.translate(0, len / 2, 0); g.rotateX(Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i) / len; P.setY(i, P.getY(i) + bend * len * z * z); } g.computeVertexNormals(); return g; }
function dinoSkin(K, THREE, key, rough = .8) { const M = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, metalness: 0, sheen: .2, sheenRoughness: .6, sheenColor: new THREE.Color(0xd8c8a8), envMapIntensity: .6 }); const T = K.scaleTex(key, 30, 512, { bump: 3.4, gap: .1, dome: .9 }); Object.assign(M, { map: T.map, normalMap: T.nrm, roughnessMap: T.rough }); M.normalScale.set(1.1, 1.1); return M; }
function legSkin(K, THREE, M, base, joints, prof, col, sx = 1, rad = 24) { const { V, loft, skin } = K; const LJ = joints.map(p => new V(...p).add(base)); const L = loft({ pts: LJ, prof, col, segs: 36, rad, uvScale: [4, 3] }); const S = skin(L, LJ, 0, M); return S; }

function makeTriBaby(THREE, o = {}) {
  const K = creatureKit(THREE), { V, PI, spl, loft, skin, mix3, hex, fbm, sst } = K, group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(o.scale ?? 1);
  const C = { back: hex(0x5a8a4a), side: hex(0x86b25a), belly: hex(0xe8d49a), frill: hex(0xd8703a), frill2: hex(0xf0b050), horn: hex(0xf3ead2), beak: hex(0xd9a060), mouth: hex(0xb04a4a), stripe: hex(0x3c6a34) };
  const M = dinoSkin(K, THREE, 'tri', .75);
  const J = [[0, .52, -1.05], [0, .5, -.6], [0, .56, -.1], [0, .6, .42], [0, .64, .78]].map(p => new V(...p));
  const prof = spl([[0, .03, .03, 0, 2, 1], [.14, .1, .12, 0, 2, 1], [.34, .27, .31, -.02, 2.2, 1.1], [.58, .36, .4, -.04, 2.2, 1.15], [.8, .3, .34, -.02, 2.1, 1.1], [.95, .22, .24, 0, 2, 1], [1, .04, .04, 0, 2, 1]]);
  const col = (s, a) => { const up = Math.sin(a), n = fbm(s * 20, a * 3); let c = mix3(C.side, C.back, sst(.1, .9, up)); c = mix3(c, C.stripe, sst(.4, .8, Math.sin(s * 40 + n * 3)) * .6 * sst(.3, .8, up) * sst(.1, .2, s)); c = mix3(c, C.belly, sst(-.15, -.7, up)); return c.map(x => x * (.88 + .24 * n)); };
  const body = loft({ pts: J, prof, col, segs: 70, rad: 36, uvScale: [14, 6] }), BS = skin(body, J, 2, M); root.add(BS.mesh); const bones = BS.bones;
  const neck = bones[4], head = new THREE.Group(); head.position.set(0, .04, .14); head.scale.setScalar(o.headScale ?? 1); neck.add(head);
  /* kepala besar chibi + paruh */
  const hp = [[0, 0, -.28], [0, -.02, .05], [0, -.07, .4], [0, -.12, .62]].map(p => new V(...p));
  const hprof = spl([[0, .3, .32, 0, 2, 1], [.15, .34, .36, 0, 2.1, .95], [.5, .27, .29, 0, 2.1, .9], [.82, .15, .17, 0, 2, .8], [.95, .08, .1, 0, 2, .8], [1, .03, .03, 0, 2, 1]]);
  const hcol = (s, a) => { const up = Math.sin(a); let c = mix3(C.side, C.back, sst(.3, .95, up)); c = mix3(c, C.beak, sst(.72, .86, s) * .9); c = mix3(c, C.belly, sst(-.3, -.85, up) * (1 - sst(.7, .8, s))); return c; };
  const skull = loft({ pts: hp, prof: hprof, col: hcol, segs: 50, rad: 36, uvScale: [5, 5] }); const skM = new THREE.Mesh(skull.geo, M); skM.castShadow = skM.receiveShadow = true; head.add(skM);
  const hinge = new THREE.Group(); hinge.position.set(0, -.19, -.02); head.add(hinge);
  const jaw = loft({ pts: [[0, 0, 0], [0, -.01, .22], [0, -.03, .42]].map(p => new V(...p)), prof: spl([[0, .05, .02, 0, 2, 1], [.1, .2, .05, 0, 2.6, 2.2], [.6, .13, .045, 0, 2.5, 2], [.95, .06, .03, 0, 2, 1.6], [1, .02, .02, 0, 2, 1]]), col: (s, a) => mix3(C.beak, C.mouth, sst(.7, 1, Math.sin(a)) * (1 - sst(.7, .95, s))), segs: 22, rad: 20, uvScale: [3, 3] });
  hinge.add(new THREE.Mesh(jaw.geo, M));
  /* kerah (frill) + 3 tanduk */
  const fr = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18), new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .7, sheen: .2, sheenColor: new THREE.Color(0xffe0b0) })); const FP = fr.geometry.attributes.position, FC = []; for (let i = 0; i < FP.count; i++) { const r = Math.hypot(FP.getX(i), FP.getY(i)); const c = mix3(C.frill2, C.frill, sst(.2, .95, r)); FC.push(...c); } fr.geometry.setAttribute('color', new THREE.Float32BufferAttribute(FC, 3));
  fr.scale.set(.5, .46, .06); fr.position.set(0, .2, -.22); fr.rotation.x = -.7; fr.castShadow = true; head.add(fr);
  for (let i = 0; i < 14; i++) { const a = -2.5 + i * (2.5 + 2.5) / 13 * 0 + (i / 13) * 5 - 0; const ang = (i / 13) * PI - PI; const kn = new THREE.Mesh(horn(THREE, .028, .07, 0), new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: .5 })); const rr = .5; kn.position.set(Math.cos(ang) * rr * .96, Math.sin(ang) * -rr * .0 + (.2 + Math.sin(ang * -1) * .46 * .9 * Math.cos(-.7)), -.22 + Math.sin(-.7) * .46 * Math.sin(ang * -1) * .9); }
  const hornM = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: .45, clearcoat: .3 });
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(horn(THREE, .05, .38, .2), hornM); h.position.set(sx * .17, .22, .22); h.rotation.set(-.05 - .55, sx * .12, 0); h.castShadow = true; head.add(h); }
  const nh = new THREE.Mesh(horn(THREE, .05, .12, .3), hornM); nh.position.set(0, .04, .6); nh.rotation.x = -.4; nh.castShadow = true; head.add(nh);
  /* mata besar lukis */
  const eyes = [-1, 1].map(sx => { const A = skull.at(.55, PI / 2 - sx * .55, 0), e = paintedEye(THREE, sx, '#86b25a'); e.scale.setScalar(o.eyeSize ?? 2.4); e.position.copy(A.p).addScaledVector(A.n, -.02); e.lookAt(A.p.clone().add(A.n.clone().multiplyScalar(.6)).add(new V(0, .05, .6))); head.add(e); return e; });
  for (const sx of [-1, 1]) { const A = skull.at(.9, PI / 2 - sx * .6, 0), nn = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshStandardMaterial({ color: 0x2a1a10 })); nn.position.copy(A.p); nn.scale.set(1, .7, 1.4); head.add(nn); }
  /* kaki */
  const legs = [[-1, .36], [1, .36], [-1, -.82], [1, -.82]].map(([sx, z], i) => { const base = new V(sx * .26, .5, z), S = legSkin(K, THREE, M, base, [[0, 0, 0], [0, -.24, .04], [0, -.5, 0]], spl([[0, .04, .05, 0, 2, 1], [.08, .17, .2, 0, 2, 1], [.4, .12, .14, 0, 2, 1], [.85, .13, .12, 0, 2, 1], [1, .04, .04, 0, 2, 1]]), (s, a) => mix3(C.side, C.back, .4).map(x => x * (.85 + .3 * fbm(s * 9, a * 3))), sx); root.add(S.mesh); const ft = S.bones[2];
    for (const dx of [-.07, 0, .07]) { const c = new THREE.Mesh(horn(THREE, .028, .1, .1), hornM); c.position.set(dx, -.03, .02); c.rotation.x = .25; c.castShadow = true; ft.add(c); } return { bones: S.bones, sx, ph: i === 0 || i === 3 ? 0 : PI }; });
  const api = { body: BS.mesh, group, root, head, neck, hinge, bones, legs, eyes, setJaw(k) { hinge.rotation.x = k * .6; },
    look(yaw = 0, pitch = 0) { head.rotation.y = yaw * PI / 180 * .7; head.rotation.x = pitch * PI / 180 * .6; }, face(e = {}) { eyes.forEach(x => x.userData.paint(e)); },
    tail(r) { for (let i = 1; i >= 0; i--) bones[i].rotation.y = r * (.6 + (1 - i) * .3); },
    walk(ph, amp = 1) { legs.forEach(l => { const p = ph + l.ph, s = Math.sin(p), lift = Math.max(0, Math.cos(p)); const [hip, knee, ft] = l.bones; hip.rotation.x = -s * .5 * amp; knee.rotation.x = lift * .6 * amp; ft.rotation.x = lift * .3 * amp; }); root.position.y = Math.abs(Math.sin(ph)) * .025 * amp * (o.scale ?? 1); this.tail(Math.sin(ph) * .2 * amp); head.rotation.z = Math.sin(ph) * .05 * amp; } };
  api.walk(.4, .4); api.face({ lid: .25, gy: .1 }); rafiStyle(THREE, group, o); return api;
}

function makeBrachio(THREE, o = {}) {
  const K = creatureKit(THREE), { V, PI, spl, loft, skin, mix3, hex, fbm, sst } = K, group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(o.scale ?? 1);
  const C = { back: hex(0x6a7a58), side: hex(0x8a9672), belly: hex(0xc2b890), stripe: hex(0x4c5a40), mouth: hex(0x7a3a3a) };
  const M = dinoSkin(K, THREE, 'brach', .85);
  const J = [[0, 3.4, -9], [0, 3.4, -5.2], [0, 3.6, -1.4], [0, 4.1, 1.8], [0, 5.4, 3.0], [0, 7.4, 3.8], [0, 9.3, 4.4]].map(p => new V(...p));
  const prof = spl([[0, .06, .06, 0, 2, 1], [.1, .3, .34, 0, 2, 1], [.24, .8, .95, -.05, 2.1, 1.05], [.38, 1.5, 1.6, -.1, 2.15, 1.15], [.5, 1.3, 1.4, -.05, 2.1, 1.1], [.58, .68, .74, 0, 2, 1], [.7, .46, .5, 0, 2, 1], [.85, .36, .38, 0, 2, 1], [.97, .3, .31, 0, 2, 1], [1, .05, .05, 0, 2, 1]]);
  const col = (s, a) => { const up = Math.sin(a), n = fbm(s * 20, a * 3); let c = mix3(C.side, C.back, sst(.1, .9, up)); c = mix3(c, C.stripe, sst(.4, .8, Math.sin(s * 60 + n * 3)) * .45 * sst(.2, .8, up) * sst(.05, .12, s)); c = mix3(c, C.belly, sst(-.2, -.75, up)); return c.map(x => x * (.85 + .3 * n)); };
  const body = loft({ pts: J, prof, col, segs: 160, rad: 40, uvScale: [30, 8] }), BS = skin(body, J, 2, M); root.add(BS.mesh); const bones = BS.bones;
  const neck = bones[5], head = new THREE.Group(); head.position.copy(J[6]).sub(J[5]); neck.add(head);
  const hp = [[0, 0, -.3], [0, 0, .2], [0, -.08, .8]].map(p => new V(...p));
  const skull = loft({ pts: hp, prof: spl([[0, .28, .3, 0, 2, 1], [.3, .3, .32, 0, 2.2, .8], [.7, .24, .24, 0, 2.3, .8], [1, .05, .05, 0, 2, 1]]), col: (s, a) => mix3(C.side, C.belly, sst(-.1, -.8, Math.sin(a))), segs: 24, rad: 28, uvScale: [3, 3] });
  const sk = new THREE.Mesh(skull.geo, M); sk.castShadow = true; head.add(sk);
  const hinge = new THREE.Group(); hinge.position.set(0, -.22, 0); head.add(hinge); const jw = loft({ pts: [[0, 0, 0], [0, -.02, .4], [0, -.04, .74]].map(p => new V(...p)), prof: spl([[0, .06, .02, 0, 2, 1], [.15, .24, .05, 0, 2.6, 2.4], [.7, .17, .045, 0, 2.5, 2], [1, .03, .02, 0, 2, 1]]), col: (s, a) => mix3(C.belly, C.mouth, sst(.7, 1, Math.sin(a))), segs: 16, rad: 18, uvScale: [2, 2] }); hinge.add(new THREE.Mesh(jw.geo, M));
  const eyes = [-1, 1].map(sx => { const A = skull.at(.35, PI / 2 - sx * .7, 0), e = paintedEye(THREE, sx, '#8a9672'); e.scale.setScalar(o.eyeSize ?? 2.4); e.position.copy(A.p).addScaledVector(A.n, -.02); e.lookAt(A.p.clone().add(A.n.clone().multiplyScalar(.6)).add(new V(0, .05, .5))); head.add(e); return e; });
  const legs = [[-1, 2.4], [1, 2.4], [-1, -2.6], [1, -2.6]].map(([sx, z], i) => { const base = new V(sx * 1.0, 3.5, z), S = legSkin(K, THREE, M, base, [[0, 0, 0], [0, -1.7, .08], [0, -3.4, 0]], spl([[0, .1, .12, 0, 2, 1], [.06, .62, .66, 0, 2.1, 1], [.5, .46, .5, 0, 2.2, 1], [.9, .5, .52, 0, 2.2, 1], [1, .3, .3, 0, 2, 1]]), (s, a) => mix3(C.side, C.back, .5).map(x => x * (.8 + .3 * fbm(s * 8, a * 3))), sx, 28); root.add(S.mesh);
    const ft = S.bones[2]; const toeM = new THREE.MeshPhysicalMaterial({ color: 0xcfc4a4, roughness: .5 }); for (const dx of [-.3, -.1, .1, .3]) { const c = new THREE.Mesh(horn(THREE, .1, .3, 0), toeM); c.position.set(dx, -.05, .38); c.rotation.x = .1; ft.add(c); }
    const pad = new THREE.Mesh(new THREE.SphereGeometry(.62, 20, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...mix3(C.side, C.back, .6)), roughness: .9 })); pad.scale.set(1, .4, 1.25); pad.position.set(0, -.18, .18); ft.add(pad);
    return { bones: S.bones, sx, ph: i === 0 || i === 3 ? 0 : PI }; });
  const api = { body: BS.mesh, group, root, head, neck, hinge, bones, legs, eyes, setJaw(k) { hinge.rotation.x = k * .5; }, look(yaw = 0, pitch = 0) { head.rotation.y = yaw * PI / 180 * .7; head.rotation.x = pitch * PI / 180 * .6; neck.rotation.y = yaw * PI / 180 * .3; }, face(e = {}) { eyes.forEach(x => x.userData.paint(e)); },
    tail(r) { for (let i = 1; i >= 0; i--) bones[i].rotation.y = r * (.6 + (1 - i) * .3); },
    walk(ph, amp = 1) { legs.forEach(l => { const p = ph + l.ph, s = Math.sin(p), lift = Math.max(0, Math.cos(p)); const [hip, knee, ft] = l.bones; hip.rotation.x = -s * .32 * amp; knee.rotation.x = lift * .55 * amp; ft.rotation.x = lift * .35 * amp; }); root.position.y = Math.abs(Math.sin(ph)) * .08 * amp; this.tail(Math.sin(ph) * .1 * amp); bones[4].rotation.x = Math.sin(ph * .5) * .02 * amp; bones[5].rotation.x = Math.sin(ph * .5 + 1) * .04 * amp; } };
  api.walk(.4, .5); api.face({ lid: .25, gy: .1 }); rafiStyle(THREE, group, o); return api;
}

function makePtera(THREE, o = {}) {
  const K = creatureKit(THREE), { V, PI, spl, loft, skin, mix3, hex, fbm, sst } = K, group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(o.scale ?? 1);
  const C = { back: hex(0x8a5a3a), belly: hex(0xe0c9a0), crest: hex(0xd8402e), beak: hex(0xe8b860), wing: hex(0xc0764a) };
  const M = dinoSkin(K, THREE, 'ptera', .75);
  const body = loft({ pts: [[0, 0, -.9], [0, .02, -.2], [0, .0, .5], [0, .1, 1.0]].map(p => new V(...p)), prof: spl([[0, .03, .03, 0, 2, 1], [.2, .24, .26, 0, 2, 1], [.55, .27, .26, 0, 2, 1.1], [.9, .13, .13, 0, 2, 1], [1, .03, .03, 0, 2, 1]]), col: (s, a) => mix3(C.back, C.belly, sst(-.1, -.7, Math.sin(a))), segs: 36, rad: 24, uvScale: [4, 4] });
  const bm = new THREE.Mesh(body.geo, M); bm.castShadow = true; root.add(bm);
  const head = new THREE.Group(); head.position.set(0, .12, .95); root.add(head);
  const sk = loft({ pts: [[0, 0, -.1], [0, 0, .3], [0, -.04, 1.1]].map(p => new V(...p)), prof: spl([[0, .1, .12, 0, 2, 1], [.2, .15, .17, 0, 2, 1], [.5, .09, .09, 0, 2, 1], [.9, .035, .035, 0, 2, 1], [1, .015, .015, 0, 2, 1]]), col: (s, a) => mix3(C.back, C.beak, sst(.3, .6, s)), segs: 30, rad: 18, uvScale: [3, 3] });
  const skm = new THREE.Mesh(sk.geo, M); skm.castShadow = true; head.add(skm); const jawG = new THREE.Group(); jawG.position.set(0, -.07, 0); head.add(jawG);
  const jw = loft({ pts: [[0, 0, 0], [0, -.02, .5], [0, -.04, 1.0]].map(p => new V(...p)), prof: spl([[0, .06, .02, 0, 2, 1], [.3, .06, .02, 0, 2, 1], [1, .015, .01, 0, 2, 1]]), col: () => C.beak, segs: 14, rad: 12, uvScale: [2, 2] }); jawG.add(new THREE.Mesh(jw.geo, M));
  const crest = new THREE.Mesh(horn(THREE, .06, .75, 0), new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(...C.crest), roughness: .55 })); crest.position.set(0, .1, -.08); crest.rotation.x = Math.PI + .35; crest.castShadow = true; head.add(crest);
  const eyes = [-1, 1].map(sx => { const e = paintedEye(THREE, sx, '#8a5a3a'); e.scale.setScalar(o.eyeSize ?? 1.7); e.position.set(sx * .12, .04, .12); e.lookAt(e.position.clone().add(new V(sx * .5, .05, .5))); head.add(e); return e; });
  /* sayap: dua segmen berengsel (lengan + ujung), membran oranye bergaris */
  const wmat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(...C.wing), roughness: .7, side: THREE.DoubleSide, sheen: .3, sheenColor: new THREE.Color(0xffd0a0) });
  const seg = (pts, th = .02) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-PI / 2); return g; };
  const wings = [-1, 1].map(sx => { const sh = new THREE.Group(); sh.position.set(sx * .22, .15, .1); root.add(sh); const A = new THREE.Mesh(seg([[0, .5], [sx * 1.9, .85], [sx * 2.2, .25], [sx * 1.9, -.9], [0, -1.15], [0, .5]].map(([x, y]) => [x, -y])), wmat); A.castShadow = true; sh.add(A);
    const el = new THREE.Group(); el.position.set(sx * 1.9, 0, 0); sh.add(el); const B = new THREE.Mesh(seg([[0, -.15], [sx * 1.4, -.45], [sx * 3.2, -1.05], [sx * 3.4, -.85], [sx * 1.7, .3], [0, .45]].map(([x, y]) => [x, y])), wmat); B.castShadow = true; el.add(B);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, 2.3, 8), M); arm.rotation.z = PI / 2; arm.position.set(sx * .95, .02, -.4); arm.castShadow = true; sh.add(arm); return { sh, el, sx }; });
  const api = { group, root, head, jawG, eyes, wings, setJaw(k) { jawG.rotation.x = k * .5; }, face(e = {}) { eyes.forEach(x => x.userData.paint(e)); }, look(y = 0, p = 0) { head.rotation.y = y * PI / 180; head.rotation.x = p * PI / 180; },
    flap(ph, amp = 1) { wings.forEach(w => { w.sh.rotation.z = -w.sx * Math.sin(ph) * .75 * amp; w.el.rotation.z = -w.sx * Math.sin(ph - .9) * .5 * amp; }); root.position.y = -Math.sin(ph) * .12 * amp; head.rotation.x = Math.sin(ph) * .05; } };
  api.flap(.3, 1); api.face({ lid: .3 }); rafiStyle(THREE, group, { ...o, noHull: false }); return api;
}
function makeRaptor(THREE, o = {}) { const sc = o.scale ?? .42; return makeRex(THREE, { style: 'rafi', headScale: 1.05, eyeSize: o.eyeSize ?? 3.0, scale: sc, C: o.C ?? { back: 0x2f5a5a, side: 0xc4742c, belly: 0xe8d8b0, stripe: 0x1c2a2a, face: 0xc4742c, lip: 0x4a2a14, mouth: 0x8e3a38, gum: 0xa85550 }, thk: o.thk }); }
