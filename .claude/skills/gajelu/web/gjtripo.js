// Kampung GajeLu with Irav's Tripo environment assets (web/tripo_env/*.glb, from Drive "PROYEK GAJELU/Asset Lingkungan").
// Replaces gjassets.upgradeAssets: houses, pos ronda, poles, trees, bushes and street props become Tripo models;
// things Tripo has no model for (polisi tidur bertingkat, patung peluit, bengkel, far skyline houses) stay Blender GLB.
// Tripo models are ~1 unit, front = +z (checked with gallery.html?yaw=0), so each one is centred, put on the ground and scaled to metres.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const L = new GLTFLoader();
const cache = {};
function soften(mat, px = 0.9) {        // Tripo textures carry baked white specks: blur them a little, matte the surface
  if (!mat || mat.userData.gj) return; mat.userData.gj = true;
  mat.metalness = 0; mat.roughness = Math.max(0.72, mat.roughness ?? 0.8);
  const t = mat.map; if (!t || !t.image) return;
  const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(im, 0, 0);
  const nt = new THREE.CanvasTexture(c); nt.flipY = t.flipY; nt.colorSpace = t.colorSpace; nt.wrapS = t.wrapS; nt.wrapT = t.wrapT; nt.anisotropy = 8; nt.channel = t.channel;
  mat.map = nt; mat.needsUpdate = true;
}

// ---- sharp signboards: Tripo's baked lettering is blurry / misspelled ("POS KONSA"), so each board found by signfit.html (signs.json)
//      is covered with a 100 % opaque panel in the board colour and the text is re-drawn sharp (Irav 29 Nov)
const SIGN_TEXT = {
  warung_side: ['#f3c63c', '#b3261e', ['WARUNG', 'BU WATI']], warung_front: ['#f3c63c', '#b3261e', ['WARUNG', 'BU WATI']],
  pos_banner: ['#efe8dc', '#4a2c1a', ['POS RONDA']],
  pos_board_a: ['#f4efe4', '#2b2b2b', ['JADWAL RONDA', 'SENIN : BUDI', 'SELASA : REYHAN', 'RABU : ADIT']], pos_board_b: ['#f4efe4', '#2b2b2b', ['JADWAL RONDA', 'KAMIS : SATRIA', 'JUMAT : WOWO', 'SABTU : PAK RT']],
  nasgor_a: ['#f2c53a', '#7a3a12', ['NASI GORENG']], nasgor_b: ['#f2c53a', '#7a3a12', ['NASI GORENG']],
  esteh: ['#efe6cf', '#2f8a3e', ['ES TEH']], bakso_a: ['#f1ebe0', '#c0261c', ['BAKSO']], bakso_b: ['#f1ebe0', '#c0261c', ['BAKSO']],
  busri: ['#f0e6d2', '#3a2a1a', ['WARUNG BU SRI']], menu_a: ['#f4efe4', '#2b2b2b', ['SEDIA :', '- ES TEH', '- KOPI', '- GORENGAN', '- MIE']], menu_b: ['#f4efe4', '#2b2b2b', ['SEDIA :', '- ES TEH', '- KOPI', '- GORENGAN', '- MIE']],
  zona_a: ['#f3eee6', '#c0261c', ['ZONA', 'RAWAN', 'HIHUU']], zona_b: ['#f3eee6', '#c0261c', ['AWAS!', 'RAWAN', 'HIHUU']],
};
let SIGNS = [];
function signMesh(sg) {
  const [bg, fg, lines] = SIGN_TEXT[sg.key] || ['#eee', '#222', ['?']];
  const Wc = 1024, Hc = Math.max(128, Math.round(1024 * sg.h / sg.w)), c = document.createElement('canvas'); c.width = Wc; c.height = Hc; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, Wc, Hc);
  g.strokeStyle = fg; g.globalAlpha = 0.35; g.lineWidth = Math.min(Wc, Hc) * 0.035; g.strokeRect(g.lineWidth, g.lineWidth, Wc - 2 * g.lineWidth, Hc - 2 * g.lineWidth); g.globalAlpha = 1;
  const n = lines.length, small = n > 2, lh = Hc * 0.86 / n; let fs = lh * (small ? 0.78 : 0.86);
  g.font = `900 ${fs}px M, sans-serif`; const widest = Math.max(...lines.map((l) => g.measureText(l).width)); if (widest > Wc * 0.9) fs *= Wc * 0.9 / widest;
  g.font = `900 ${fs}px M, sans-serif`; g.fillStyle = fg; g.textAlign = small && lines[0].startsWith('SEDIA') ? 'left' : 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, g.textAlign === 'left' ? Wc * 0.08 : Wc / 2, Hc * 0.07 + lh * (i + 0.5)));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sg.w * 1.1, sg.h * 1.12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(...sg.center); m.rotation.set(sg.tiltX || 0, sg.yaw * Math.PI / 180 + (sg.tiltY || 0), 0, 'YXZ'); m.receiveShadow = true; return m;
}
// load once; returns a normalised source: centred in x/z, bottom at y=0, with its size in model units
async function src(name, dir = 'tripo_env') {
  const key = dir + '/' + name; if (cache[key]) return cache[key];
  return (cache[key] = (async () => {
    let sc; try { sc = (await L.loadAsync(`${dir}/${name}.glb`)).scene; } catch (e) { console.warn('aset hilang (dilewati): ' + name); sc = new THREE.Group(); sc.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }))); } sc.updateMatrixWorld(true);
    sc.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => soften(m)); } });
    const b = new THREE.Box3().setFromObject(sc), size = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const wrap = new THREE.Group(); sc.position.set(-c.x, -b.min.y, -c.z); wrap.add(sc);
    for (const sg of SIGNS) if (sg.asset === name && sg.center) sc.add(signMesh(sg));
    return { obj: wrap, size };
  })());
}
// instance (shared geometry, own transform so frustum culling works per object)
async function put(parent, name, { pos = [0, 0, 0], ry = 0, s = null, h = null, w = null, mirror = false, dir } = {}) {
  const S = await src(name, dir); const o = S.obj.clone(true);
  const k = s ?? (h ? h / S.size.y : w ? w / S.size.x : 1);
  o.scale.set(mirror ? -k : k, k, k); o.position.set(...pos); o.rotation.y = ry; parent.add(o); return o;
}
// camera spots of latar A-D + the 5 s sample: no Tripo tree / bush inside these circles [x, z, radius]
const DEFAULT_CLEAR = [[-0.6, 0.5, 3], [-5.6, -22.6, 4.5], [0.8, 11.5, 3], [7.0, -18.8, 3.5], [1.5, -14, 6], [4.5, -12.5, 8], [-7.2, -17.6, 4.5], [-4.6, -17.4, 3.5], [-9.5, -15.8, 3], [-2.8, -18.6, 2.5], [2.0, 1.5, 5], [0.5, 6, 4]]   // + Gang Mawar walk + bengkel (episode 1);
const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// target heights (m) for street props, from the reference scale of the characters (~1.7 m)
const PROP_H = {
  umkm_indonesia_01: 2.3, umkm_indonesia_02: 0.95, umkm_indonesia_03: 2.5, umkm_indonesia_04: 2.0, umkm_indonesia_07: 1.05, umkm_indonesia_08: 2.5,
  umkm_indonesia_09: 2.9, umkm_indonesia_10: 1.5, umkm_indonesia_11: 2.5,
  asset_jalanan_01: 2.0, asset_jalanan_02: 2.1, asset_jalanan_03: 0.7, asset_jalanan_04: 1.6, asset_jalanan_05: 2.0, asset_jalanan_06: 1.6, asset_jalanan_07: 2.4,
  asset_jalanan_08: 0.25, asset_jalanan_09: 1.6, asset_jalanan_10: 0.55,
  asset_random_02: 0.75, asset_random_03: 0.55, asset_random_04: 0.95, asset_random_06: 0.45, asset_random_09: 0.75, asset_random_10: 0.5, asset_random_11: 1.15,
};
export const prop = (parent, name, pos, ry = 0, scaleMul = 1) => put(parent, name, { pos, ry, h: (PROP_H[name] || (name.startsWith('asset_rumput') ? 0.38 : 1)) * scaleMul });

export async function upgradeTripo(WORLD, opt = {}) {
  try { SIGNS = await (await fetch('signs.json')).json(); await document.fonts.load('900 40px M'); } catch (e) { SIGNS = []; }
  const env = WORLD.env, stats = { tripo: 0, blender: 0 };
  const core = (x, z) => x > -32 && x < 36 && z > -48 && z < 40;           // the denah area; outer neighbourhood keeps the cheap Blender houses
  const bl = {}; const blender = async (n) => (bl[n] ??= (async () => { const sc = (await L.loadAsync(`assets/${n}.glb`)).scene; sc.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return sc; })());
  const recolor = (root, wall, roof) => root.traverse((o) => { if (!o.isMesh) return;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    o.material = ms.map((m) => { if (wall && m.name === 'wall') { m = m.clone(); m.color.set(wall); } else if (wall && m.name === 'wall_trim') { m = m.clone(); m.color.set(wall).multiplyScalar(0.82); }
      else if (roof && m.name === 'roof') { m = m.clone(); m.color.set(roof); } else if (roof && m.name === 'roof_alt') { m = m.clone(); m.color.set(roof).multiplyScalar(0.9); } return m; });
    if (o.material.length === 1) o.material = o.material[0]; });
  const holderAt = (s) => { const h = new THREE.Group(); s.g.parent.add(h); h.position.copy(s.g.position); h.rotation.copy(s.g.rotation); if (s.ry) h.rotation.y += s.ry; return h; };

  const TRIPO_FOR = { pos_ronda: ['pos_ronda', 3.3], gerobak_bakso: ['umkm_indonesia_04', 2.0], rambu_zona: ['asset_jalanan_02', 2.1], warung_mak_wati: ['umkm_indonesia_09', 2.9] };
  const jobs = [];
  for (const s of WORLD.SWAP) {
    if (s.hero) continue;                                          // hero houses stay procedural (gjhouse.js)
    const p = s.g.position;
    if (s.house) {
      const inCore = core(p.x, p.z);
      if (s.tripo || inCore) {                                   // Tripo house fitted into the plot (house + teras + front yard)
        const name = s.tripo || (s.floors === 2 ? 'rumah_tingkat_npc' : 'rumah_kecil');
        jobs.push((async () => { const S = await src(name); const h = holderAt(s);
          const k = Math.min((s.w + 0.6) / S.size.x, (s.d + 2.0) / S.size.z) * (s.tripo ? 1.08 : 1);
          await put(h, name, { pos: [0, 0, 0.45], s: k, mirror: !s.tripo && hash(p.x, p.z) > 0.5 });
          s.g.visible = false; stats.tripo++; })());
      } else if (s.floors !== 2) {
        jobs.push((async () => { const a = (await blender('rumah_kampung')).clone(true); recolor(a, s.wall, s.roof); a.scale.set(s.sx, 1, s.sz); holderAt(s).add(a); s.g.visible = false; stats.blender++; })());
      }
      continue;
    }
    if (s.asset === 'tiang_listrik') { s.g.visible = false; continue; }  // re-laid below as Tripo pole pairs
    const t = TRIPO_FOR[s.asset];
    if (t) { jobs.push((async () => { await put(holderAt(s), t[0], { h: t[1], ry: s.asset === 'warung_mak_wati' ? 0 : 0 }); s.g.visible = false; stats.tripo++; })()); continue; }
    jobs.push((async () => { const a = (await blender(s.asset)).clone(true); const h = new THREE.Group();          // Blender kit for the rest (polisi tidur, patung peluit, bengkel)
      if (s.pos) { h.position.set(...s.pos); h.rotation.y = s.ry || 0; env.add(h); } else { s.g.parent.add(h); h.position.copy(s.g.position); h.rotation.copy(s.g.rotation); if (s.ry) h.rotation.y += s.ry; }
      if (s.sx) a.scale.set(s.sx, 1, s.sz); h.add(a); s.g.visible = false; stats.blender++; })());
  }
  await Promise.all(jobs);

  // electricity poles along Jl. Jagang Raya: Tripo pole pairs (poles at z=-0.31 / +0.39 of the asset) + sagging cables between pairs
  env.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === 'TubeGeometry' && o.material && o.material.color && o.material.color.getHex() === 0x141414) o.visible = false; });
  { const k = 7.0, x = -2.75, tops = [], cable = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.6 });
    for (let z = WORLD.Z(200), i = 0; z < WORLD.Z(2200); z += 9.8, i++) {
      await put(env, i % 3 === 2 ? 'tiang_listrik_01' : 'tiang_listrik', { pos: [x, 0, z], s: k });
      tops.push([z + (-0.31 - 0.035) * k, z + (0.39 - 0.035) * k]);
    }
    for (let i = 0; i < tops.length - 1; i++) for (const dy of [0, -0.16]) {
      const a = new THREE.Vector3(x, 0.61 * k + dy, tops[i][1]), b = new THREE.Vector3(x, 0.61 * k + dy, tops[i + 1][0]), m = a.clone().lerp(b, 0.5); m.y -= 0.45;
      const tm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 12, 0.012, 4), cable); tm.castShadow = true; env.add(tm);
    } }

  // vegetation: Tripo trees and bushes as per-object clones (cullable), Blender grass carpet / pots / hedges stay instanced
  const VMAP = { pohon_mangga_1: ['pohon_gede', 5.6], pohon_mangga_2: ['pohon_gede', 5.0], pohon_mangga_3: ['pohon_gede', 6.2], pohon_pisang: ['pohon_pisang', 3.4],
    pohon_kelapa_1: ['pohon_kelapa', 7.5], pohon_kelapa_2: ['pohon_kelapa', 6.5], semak_1: ['asset_semak_0', 0.75], semak_2_bunga: ['asset_semak_02', 0.7], semak_3_bunga: ['asset_semak_0', 0.8] };
  const rest = [];
  const vj = [];
  for (const v of WORLD.VEG) {
    const [nm, x, z, ry, s] = v, m = VMAP[nm];
    if (nm !== 'rumput' && (opt.clear || DEFAULT_CLEAR.concat(globalThis.EXTRA_CLEAR || [])).some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) continue;   // keep camera spots free of trees / hedges
    if (!m || !core(x, z)) { rest.push(v); continue; }
    let name = m[0]; if (name === 'asset_semak_0') name = 'asset_semak_0' + (1 + ((hash(x, z) * 6) | 0));
    vj.push(put(env, name, { pos: [x, 0, z], ry, h: m[1] * s }));
  }
  await Promise.all(vj);
  // remaining plants (grass, pots, hedges, plants outside the core) -> instanced Blender GLBs as before
  const vnames = [...new Set(rest.map((v) => v[0]))];
  const vsrc = {}; await Promise.all(vnames.map(async (nm) => { vsrc[nm] = (await L.loadAsync(`assets/${nm}.glb`)).scene; vsrc[nm].updateMatrixWorld(true); }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), scl = new THREE.Vector3();
  for (const nm of vnames) {
    const list = rest.filter((v) => v[0] === nm); const parts = []; vsrc[nm].traverse((o) => { if (o.isMesh) parts.push(o); });
    for (const part of parts) {
      const im = new THREE.InstancedMesh(part.geometry, part.material, list.length); im.castShadow = nm !== 'rumput'; im.receiveShadow = true;
      list.forEach(([, x, z, ry, s], i) => { q.setFromAxisAngle(up, ry); pos.set(x, 0, z); scl.set(s, s, s); m4.compose(pos, q, scl).multiply(part.matrixWorld); im.setMatrixAt(i, m4); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); env.add(im);
    }
  }

  // street dressing along Jl. Jagang Raya / pos ronda / Gang Mawar (hand placed so shots never look empty)
  if (opt.dress !== false) {
    const X = WORLD.X, Z = WORLD.Z, P = [];
    const add = (n, x, z, ry = 0, k = 1) => { if (!WORLD.free || WORLD.free(x, z, 0.4, 0.4) || opt.force) P.push(prop(env, n, [x, 0, z], ry, k)); };
    // right verge (x>0) between Gang Mawar and the speed bumps: a little row of UMKM stalls
    P.push(prop(env, 'umkm_indonesia_11', [3.7, 0, -22.6], -Math.PI / 2));
    P.push(prop(env, 'umkm_indonesia_01', [3.6, 0, -2.6], -Math.PI / 2));
    P.push(prop(env, 'umkm_indonesia_07', [3.25, 0, -4.6], -Math.PI / 2));
    P.push(prop(env, 'umkm_indonesia_10', [-3.3, 0, -1.6], Math.PI / 2));
    P.push(prop(env, 'umkm_indonesia_08', [-3.6, 0, 3.4], Math.PI / 2));
    P.push(prop(env, 'umkm_indonesia_03', [3.6, 0, 6.2], -Math.PI / 2));
    // pos ronda corner: kentongan pole, gas cylinders, gallon, parked red motor, sacks
    P.push(prop(env, 'asset_random_11', [-3.0, 0, -11.6], 0.6));
    P.push(prop(env, 'asset_random_06', [3.4, 0, -9.0], 0.4));
    P.push(prop(env, 'asset_random_10', [3.05, 0, -8.6], 1.1));
    P.push(prop(env, 'asset_random_03', [-3.1, 0, -5.5], 0.3));
    P.push(prop(env, 'asset_random_09', [-3.25, 0, -6.1], 2.0));
    P.push(prop(env, 'asset_random_02', [-3.2, 0, -13.4], 1.9));
    P.push(prop(env, 'asset_random_04', [3.4, 0, 1.0], 0));
    // road furniture
    for (const [x, z] of [[1.7, -21.2], [1.95, -20.6], [-1.8, 9.5]]) P.push(prop(env, 'asset_jalanan_03', [x, 0, z], hash(x, z) * 6));
    P.push(prop(env, 'asset_jalanan_05', [-2.55, 0, -3.2], Math.PI / 2));
    P.push(prop(env, 'asset_jalanan_10', [2.4, 0, -22.4], 0.2));
    P.push(prop(env, 'asset_jalanan_01', [-3.4, 0, -18.4], 0.8));
    // small grass tufts and bushes on the verges (close-up texture, kept sparse: "jangan terlalu asri")
    for (let k = 0; k < 70; k++) { const side = k % 2 ? 1 : -1, z = -24 + (k / 70) * 34 + hash(k, 3) * 0.4, x = side * (2.35 + hash(k, 7) * 0.5); if (side > 0 && z > -18 && z < -8) continue;   // keep the cast's verge clear
      P.push(prop(env, 'asset_rumput_0' + (1 + ((hash(k, 1) * 9) | 0)), [x, 0, z], hash(k, 2) * 6, 0.55 + hash(k, 5) * 0.35)); }
    await Promise.all(P); stats.props = P.length;
  }
  return stats;
}
