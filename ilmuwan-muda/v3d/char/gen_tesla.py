# Bangun tesla.js dari chibi.js (Rafi) -> Nikola Tesla gaya Rafi. Jalankan: python3 gen_tesla.py
import re, pathlib
here = pathlib.Path(__file__).resolve().parent
s = (here / 'chibi.js').read_text()
def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:70])
    s = s.replace(old, new)
def between(a, b, new):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]

s = s.replace('export function makeChibi(', 'export function makeTesla(')
rep('export { makeChibi as makeHolden };', '')
rep('const CY = .90, RX = .245, RY = .30, RZ = .28, HS = .5;', 'const CY = .90, RX = .238, RY = .312, RZ = .272, HS = .5;')
rep('const LEGCUT = .22, BS = .8;', 'const LEGCUT = .22, BS = .8, TX = .93, TY = 1.1;')
rep('root.scale.set(BS * (1 + (1 - q.squash) * .4), BS * q.squash, BS * (1 + (1 - q.squash) * .4));', 'root.scale.set(BS * TX * (1 + (1 - q.squash) * .4), BS * TY * q.squash, BS * TX * (1 + (1 - q.squash) * .4));')
# --- bahan ---
rep('skin: mat(0xb27a52, { gradientMap: gmS }), skinD: mat(0x96603f, { gradientMap: gmS })', 'skin: mat(0xf1cdb0, { gradientMap: gmS }), skinD: mat(0xd9ae8c, { gradientMap: gmS })')
rep('hair: mat(0x2e2420), hairD: mat(0x211915), hairL: mat(0x3d2f27)', 'hair: mat(0x2a201a), hairD: mat(0x171210), hairL: mat(0x4a3a2f)')
rep('parka: mat(0xffffff, { map: canvas, side: THREE.DoubleSide }), parkaL: mat(0xe6e3da, { side: THREE.DoubleSide }), parkaD: mat(0xdcd8ce), zip: mat(0xf4f2ed, { side: THREE.DoubleSide })',
    'parka: mat(0x1b1b22, { side: THREE.DoubleSide }), parkaL: mat(0x2a2a33, { side: THREE.DoubleSide }), parkaD: mat(0x121217), zip: mat(0x23232b, { side: THREE.DoubleSide }), tie: mat(0x2c3142)')
rep('batik: mat(0xffffff, { map: batik, side: THREE.DoubleSide }), tee: mat(0xe7dcc3)', 'batik: mat(0xf3f1ec, { side: THREE.DoubleSide }), tee: mat(0xf3f1ec)')
rep('btn: mat(0xd8cbb0)', 'btn: mat(0xcfcac0)')
rep('pants: mat(0x343650), pantsL: mat(0x3f4262), canvasShoe: mat(0xf3f1ec), toe: mat(0xffffff), gum: mat(0xd93a48), soleD: mat(0x2a2c40), lace: mat(0xe0475b)',
    'pants: mat(0x1d1d24), pantsL: mat(0x2a2a33), canvasShoe: mat(0x17171b), toe: mat(0x24242a), gum: mat(0x17171b), soleD: mat(0x0b0b0d), lace: mat(0x17171b)')
between('{ const b2 = batik.clone();', 'const mesh = (g, m, c = true)', "M.batikF = mat(0xf3f1ec, { side: THREE.DoubleSide });\n  ")
rep("x.fillStyle = '#2b221d'; x.fillRect(0, 0, W, H);\n    const tones = ['#1b1512', '#3a2d25', '#241c18', '#47372c', '#150f0d'];", "x.fillStyle = '#14100d'; x.fillRect(0, 0, W, H);\n    const tones = ['#0b0807', '#2b2019', '#120d0b', '#42332a', '#0a0706'];")
# --- bentuk wajah/jas ---
rep('d += .085 * gs(x, y, 0, -.08, .08, .2) * f;', 'd += .105 * gs(x, y, 0, -.08, .08, .2) * f;')
rep('d += .13 * gs(x, y, 0, -.26, .1, .08) * f;', 'd += .15 * gs(x, y, 0, -.26, .1, .08) * f;')
rep('d -= .055 * gs(x, y, s * .55, -.47, .15, .14) * sm(-.1, .5, z);', 'd -= .05 * gs(x, y, s * .55, -.47, .15, .14) * sm(-.1, .5, z);')
rep('d += .035 * gs(x, y, 0, -.85, .16, .12);', 'd += .045 * gs(x, y, 0, -.88, .26, .12) + .05 * (gs(x, y, .62, -.6, .2, .18) + gs(x, y, -.62, -.6, .2, .18)) * sm(-.1, .4, z);')
rep('const rt = r0 + (Math.pow(1 + y, .7) - r0) * .6', 'const rt = r0 + (Math.pow(1 + y, .7) - r0) * .12')
rep('const parkaGap = y => (20 + 22 * sm(1.12, 1.46, y)) * D;', 'const parkaGap = y => (12 + 27 * sm(1.1, 1.46, y)) * D;')
rep('const parkaFold = (p, y) => (.004 + .007 * sm(1.0, .8, y))', 'const parkaFold = (p, y) => (.002 + .002 * sm(1.0, .8, y))')
rep('const parkaP = [[.204, .8], [.196, .87], [.19, .94], [.184, 1.04], [.184, 1.14], [.19, 1.24], [.192, 1.3]', 'const parkaP = [[.19, .8], [.186, .87], [.18, .94], [.172, 1.04], [.172, 1.14], [.182, 1.24], [.188, 1.3]')
rep('const shirtP = [[.18, .78], [.176, .8],', 'const shirtP = [[.17, .85], [.17, .87],')
rep('[[.62, 1.2, .075, .08], [.82, .9, .11, .11], [-.82, .9, .11, .11]]', '[[.62, 1.2, .075, .08], [.82, .93, .085, .045], [-.82, .93, .085, .045]]')
between('{ const c = mesh(new THREE.TorusGeometry(.09, .016, 10, 36, Math.PI * 1.5), M.parka);', 'for (const s of [-1, 1]) abs.add(mesh(surfSolid((u, v) => { const y = 1.45 - v * .26', '')
# --- buang ID card, pulpen dada -> sapu tangan saku ---
rep('const lanyard = G(); abs.add(lanyard);', 'const lanyard = G();')
between('// pulpen di saku dada', '// kerah kemeja batik keluar', "// sapu tangan putih di saku dada\n  { const [x, y, z] = onCloth(parkaP, .62, 1.235, .009), ry = faceRot(.62); const sq = mesh(new THREE.BoxGeometry(.05, .032, .006), M.white, false); sq.position.set(x, y, z); sq.rotation.set(0, ry, -.18); abs.add(sq); }\n  ")
rep('const cuff = mesh(new THREE.CylinderGeometry(.04, .045, .04, 16), M.parkaD);', 'const cuff = mesh(new THREE.CylinderGeometry(.04, .045, .04, 16), M.batikF);')
# dasi sempit setelah leher
rep("{ const neck = mesh(new THREE.CylinderGeometry(.044, .05, .17, 20), M.skin); neck.position.y = 1.51; abs.add(neck); }",
    "{ const neck = mesh(new THREE.CylinderGeometry(.044, .05, .17, 20), M.skin); neck.position.y = 1.51; abs.add(neck); }\n"
    "  // dasi gelap sempit\n"
    "  { const tp = (u, v) => { const y = 1.41 - v * .27, phi = (u - .5) * (.17 + .05 * Math.sin(v * 3)) * (1 - .35 * v); return onCloth(shirtP, phi, y, .016); };\n"
    "    abs.add(mesh(surfSolid(tp, 2, 12, .008), M.tie)); const kn = mesh(new RoundedBoxGeometry(.036, .03, .02, 2, .008), M.tie); const [kx, ky, kz] = onCloth(shirtP, 0, 1.425, .02); kn.position.set(kx, ky, kz); abs.add(kn); }")
rep('new THREE.SphereGeometry(1, 160, 110)', 'new THREE.SphereGeometry(1, 360, 240)')
# --- rambut klimis ---
rep("glow(s * .135, CY - .135, .075, .5, s * -.55, 'rgba(85,42,26,.12)'); glow(s * .12, CY - .085, .045, .6, 0, `rgba(165,68,52,${.4 * E.blush})`);", "glow(s * .135, CY - .135, .075, .5, s * -.55, 'rgba(120,70,50,.05)'); glow(s * .12, CY - .085, .045, .6, 0, `rgba(190,100,85,${.3 * E.blush})`);")
rep('const ok = cyy < -.42 ? (cz < -.25 && cyy > -.7) : (cz < -.1 ? true : cyy > .42 - .62 * sm(.55, .99, Math.abs(cx)));', 'const ok = cz < -.1 ? (cyy > -.02 - .5 * sm(-.15, -.65, cz) + .38 * sm(.3, .9, Math.abs(cx)) * sm(-.3, -.8, cz)) : (cz > -.1 && cyy < -.42 ? false : cyy > .62 - .52 * Math.pow(Math.abs(cx), 1.5) - .13 * Math.exp(-(((cx - .28) / .2) ** 2)));')
rep('.05 + .012 * Math.sin(ph * 22 + y * 9) - sculpt(x, y, z)', 'HV(x, y, z) - sculpt(x, y, z)')
HV_DEF = """const HV = (x, y, z) => { const ph = Math.atan2(x, z), ax = Math.abs(x);
    return .03 + .003 * Math.sin(ph * 14 + y * 9)
      + .05 * sm(.45, .95, y) * sm(-.2, .8, z)                                  // volume atas depan
      + .075 * Math.exp(-(((x + .05) / .5) ** 2 + ((y - .8) / .2) ** 2)) * sm(.1, .6, z)   // jambul depan
      + .05 * sm(.25, .8, ax) * sm(-.2, .55, y) * (1 - sm(.6, .95, y)) * sm(-.7, .2, z)    // lebar di pelipis
      + .03 * sm(0, -.8, x) * sm(.3, .9, y)                                    // sisiran jatuh ke kiri
      + .04 * sm(-.2, -.9, z) * sm(-.4, .5, y)                                 // bulat belakang
      - .028 * sm(.9, 1, y); };                                                // pucuk kepala agak rata
  """
rep("const dirv = (th, ph) =>", HV_DEF + "const dirv = (th, ph) =>")
new_hair = """// rambut klimis disisir ke belakang dari belahan samping: gumpalan pipih bertumpuk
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
  """
between('// rambut berantakan:', '/* ---------- wajah dilukis', new_hair + "\n  ")
rep('return r < .25 ? M.hairD : r < .4 ? M.hairL : M.hair;', 'return r < .2 ? M.hairD : r < .5 ? M.hairL : M.hair;')
rep("const hat = G(); headG.add(hat);", "const hat = G(); headG.add(hat);  // (kosong)")
# --- wajah ---
rep("const EXP = { mouth: 0, shape: 'flat', smirk: .8, blink: 0, lid: .3, brow: 0, browL: .55, browR: -.15, browTilt: .1, gx: .12, gy: -.05, blush: .25, soot: 0 };",
    "const EXP = { mouth: 0, shape: 'flat', smirk: 0, blink: 0, lid: .2, brow: .15, browL: .1, browR: .1, browTilt: .05, gx: 0, gy: -.02, blush: 0, soot: 0 };")
rep("c.fillStyle = '#4a2e1f'; c.beginPath(); c.arc(ix, iy, .021, 0, 7); c.fill();", "c.fillStyle = '#33241c'; c.beginPath(); c.arc(ix, iy, .021, 0, 7); c.fill();")
rep("c.fillStyle = '#7a5236'; c.beginPath(); c.arc(ix, iy - .008, .011, 0, 7); c.fill();", "c.fillStyle = '#54392a'; c.beginPath(); c.arc(ix, iy - .008, .011, 0, 7); c.fill();")
rep("c.fillStyle = '#a5704b'; c.beginPath(); c.moveTo(-w * 1.2, lidY - .002);", "c.fillStyle = '#c99b78'; c.beginPath(); c.moveTo(-w * 1.2, lidY - .002);")
rep("c.fillStyle = '#1f1512'; c.beginPath(); c.moveTo(-w * 1.05, bi - .007);", "c.fillStyle = '#0f0b0a'; c.beginPath(); c.moveTo(-w * 1.05, bi - .007);")
rep("c.strokeStyle = '#8f5a44'; c.lineWidth = .004; c.beginPath(); c.moveTo(-.013, my - .019);",
    "c.fillStyle = '#120e0c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, my + .028); c.quadraticCurveTo(s * .03, my + .036, s * .062, my + .012); c.quadraticCurveTo(s * .068, my + .0, s * .062, my - .01); c.quadraticCurveTo(s * .035, my + .021, 0, my + .021); c.closePath(); c.fill(); }\n"
    "    c.strokeStyle = 'rgba(150,95,70,.55)'; c.lineWidth = .0045; c.beginPath(); c.moveTo(-.014, CY - .012); c.quadraticCurveTo(-.02, CY - .07, -.024, CY - .108); c.stroke(); glow(-.02, CY - .06, .03, 1.4, 0, 'rgba(140,85,60,.18)');\n"
    "c.strokeStyle = '#b07f66'; c.lineWidth = .004; c.beginPath(); c.moveTo(-.013, my - .019);")
rep("return { group: root,", "return { group: root,")
(here / 'tesla.js').write_text(s)
print('tesla.js', len(s))
