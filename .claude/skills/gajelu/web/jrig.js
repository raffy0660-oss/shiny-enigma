// Characters (Tripo rigs, faceless) + painted faces + procedural posing (aim / two-bone IK) + motorbikes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const loader = new GLTFLoader();
// Tripo textures carry baked white specks; a light blur on load removes them without losing the colour blocks
// Kacaurus-style cool rim on characters only (fresnel term in the shader, so the ground is not lit by it)
export function addRim(mat, color = '#b6bfff', strength = 0.55, power = 2.6) {
  if (!mat || mat.userData.rim) return; mat.userData.rim = true;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.rimColor = { value: new THREE.Color(color) }; sh.uniforms.rimK = { value: strength }; sh.uniforms.rimP = { value: power };
    sh.fragmentShader = 'uniform vec3 rimColor; uniform float rimK; uniform float rimP;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), rimP);\n totalEmissiveRadiance += rimColor * rimF * rimK;');
  };
  mat.needsUpdate = true;
}
function softenMap(mat, px = 1.1) {
  const t = mat && mat.map; if (!t || !t.image || t.userData.soft) return;
  const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(im, 0, 0);
  const nt = new THREE.CanvasTexture(c); nt.flipY = t.flipY; nt.colorSpace = t.colorSpace; nt.wrapS = t.wrapS; nt.wrapT = t.wrapT; nt.anisotropy = 8; nt.userData.soft = true; nt.channel = t.channel;
  mat.map = nt; mat.needsUpdate = true;
}

// ---------------- face styles (blocky / voxel cartoon, drawn on a canvas, per personality) ----------------
// face box (model units, front view): x0..x1, y0..y1 ; features in normalised 0..1 face coords
export const FACES = {
  adit:   { x0: -0.095, x1: 0.085, y0: 0.625, y1: 0.735, eyes: [[0.36, 0.3], [0.69, 0.3]], eyeW: 0.2, eyeH: 0.36, mouth: [0.53, 0.76], skin: '#e9a172', glasses: true, probeY: 0.645 },
  satria: { x0: -0.09, x1: 0.085, y0: 0.615, y1: 0.715, eyes: [[0.25, 0.36], [0.77, 0.36]], eyeW: 0.26, eyeH: 0.34, mouth: [0.53, 0.88], skin: '#eda07a', lids: 0.4, browsAlways: true, probeY: 0.645, exprStyle: true },
  reyhan: { x0: -0.075, x1: 0.075, y0: 0.632, y1: 0.712, eyes: null, noEyes: true, eyeW: 0.2, eyeH: 0.3, mouth: [0.5, 0.66], skin: '#eaa576', probeY: 0.655, screen: { x0: -0.085, x1: 0.075, y0: 0.762, y1: 0.842 } },
  budi:   { x0: -0.075, x1: 0.067, y0: 0.578, y1: 0.654, eyes: [[0.29, 0.36], [0.71, 0.36]], eyeW: 0.3, eyeH: 0.5, pupilK: 0.3, derp: [[0.3, 0.05], [-0.2, -0.3]], mouth: [0.52, 0.8], skin: '#e9a172', funny: true, probeY: 0.632, cover: [0.3, 0.42, 0.77, 0.76], skinProbe: [-0.045, 0.6], exprStyle: true, defMouth: 'derp', defBlush: 0.45, blushAt: [[0.1, 0.66], [0.9, 0.66]] },   // 29 Nov: muka plenger (ref Irav): mata kotak besar, pupil juling, mangap 1 gigi + ngiler; mulut Tripo ditutup
  // measured 2026-11-29 with facegrid.html (donor-rigged, srcRotY -PI/2): Wati has modelled glasses -> pupils on the lenses; Pak RT's moustache hides the mouth (mouth peeks below it); Ucup's bangs cover the brow
  wati:   { x0: -0.09, x1: 0.09, y0: 0.645, y1: 0.79, eyes: [[0.22, 0.43], [0.77, 0.43]], eyeW: 0.3, eyeH: 0.36, mouth: [0.5, 0.71], skin: '#eaa576', glasses: true, probeY: 0.685, defBrows: 'angry', defMouth: 'frown', browW: 1.4 },   // emak galak: angry brows + frown by default
  pakrt:  { x0: -0.09, x1: 0.075, y0: 0.6, y1: 0.725, eyes: [[0.26, 0.28], [0.74, 0.28]], eyeW: 0.19, eyeH: 0.3, mouth: [0.5, 0.9], skin: '#eda07a', browsAlways: true, probeY: 0.69 },
  ucup:   { x0: -0.1, x1: 0.1, y0: 0.505, y1: 0.6, eyes: [[0.3, 0.23], [0.7, 0.23]], eyeW: 0.2, eyeH: 0.3, mouth: [0.5, 0.81], skin: '#f0b08c', probeY: 0.535, chibi: true, skinProbe: [-0.06, 0.535] },   // Irav's Ucup sheet: eyes painted on the skin right under the fringe, the real 3D bangs cover their top; tiny mouth near the chin; marks on a front plane
  // ep3 (1 Des): mas penjaga gerobak (voxel boy, donor-rigged). Wajah 'beam' dilukis mirip foto referensi Irav: alis tebal lurus, mata almond menyipit saat senyum, senyum lebar gigi atas, garis senyum; kulit digelapkan (skinTint)
  masbakso: { x0: -0.085, x1: 0.085, y0: 0.665, y1: 0.8, eyes: [[0.29, 0.42], [0.71, 0.42]], eyeW: 0.21, eyeH: 0.14, mouth: [0.5, 0.8], skin: '#7c4a33', probeY: 0.75, beam: true, skinTint: [0.66, 0.6, 0.64] },
  // ---- ep2 "Viral Banget" (8 Des): Tuan Buas + Koh Wilim (model Irav, voxel, donor Satria srcRotY -PI/2). Wajah lukis 'beam' ala referensi Irav (diukur di facegrid.html) ----
  tuan_buas: { x0: -0.09, x1: 0.09, y0: 0.655, y1: 0.805, eyes: [[0.26, 0.31], [0.74, 0.31]], eyeW: 0.25, eyeH: 0.2, mouth: [0.5, 0.78], skin: '#e8a981', probeY: 0.70, beam: true, mouth2: true, stache: '#4a2c1a', iris: '#5b7f95', browCol: '#4a2c1a', browY: 0.13, browH: 2.8, browW: 0.28, dark: '#2b160c', lip: '#5a2a1c', lidH: 1.3 },
  koh_wilim: { x0: -0.09, x1: 0.09, y0: 0.615, y1: 0.745, eyes: [[0.27, 0.33], [0.73, 0.33]], eyeW: 0.24, eyeH: 0.07, mouth: [0.5, 0.74], skin: '#e0a07a', probeY: 0.70, beam: true, mouth2: true, defMouth: 'smile', iris: '#1c0f0a', browCol: '#1b0f0a', browY: 0.11, browH: 3.2, browW: 0.27, lidH: 2.6, sipit: true },
  // ep4 (2 Des): Mawar (gebetan Satria). Rig Tripo sendiri (78 tulang, tanpa donor). Diukur lewat rasterizer bind-pose: kulit wajah x -0.06..0.062, dagu y 0.63; poni tengah menggantung sampai y 0.682 (z 0.13), kulit z 0.10-0.115 -> bidang wajah di z kulit (probeY 0.645). Mata ditaruh di celah kulit di bawah poni; benjol bibir merah muda bawaan model ditutup (cover) lalu mulut kecil digambar
  mawar:  { x0: -0.06, x1: 0.062, y0: 0.63, y1: 0.728, eyes: [[0.21, 0.54], [0.79, 0.54]], eyeW: 0.17, eyeH: 0.22, mouth: [0.5, 0.745], skin: '#fcd1c6', probeY: 0.645, mawar: true, cover: [0.37, 0.58, 0.61, 0.86], skinProbe: [0.03, 0.645] },
  // ---- film "Tiga Unsur dalam Satu Cahaya" (3 Des): 5 siswa + Bu Tuha, donor Satria srcRotY -PI/2. Mata/alis sudah ada di model, jadi hanya kelopak/alis pengganti + MULUT yang digambar (cfg.iman). Diukur di facegrid.html (satuan model) ----
  rafi:     { x0: -0.105, x1: 0.105, y0: 0.668, y1: 0.775, skin: '#d98f66', probeY: 0.69, skinProbe: [-0.075, 0.702],
              iman: { eyes: [[-0.050, 0.741], [0.052, 0.741]], ew: 0.062, eh: 0.028, brows: [[-0.050, 0.757], [0.052, 0.757]], bw: 0.07, bh: 0.012, mouth: [0.002, 0.690], mw: 0.04, mh: 0.016, cheeks: [[-0.08, 0.705], [0.08, 0.705]] } },
  erlangga: { x0: -0.105, x1: 0.105, y0: 0.688, y1: 0.822, skin: '#d98f66', probeY: 0.702, skinProbe: [-0.08, 0.725],
              iman: { eyes: [[-0.051, 0.773], [0.049, 0.773]], ew: 0.062, eh: 0.032, brows: [[-0.051, 0.809], [0.049, 0.809]], bw: 0.075, bh: 0.014, mouth: [0.0, 0.708], mw: 0.04, mh: 0.014, cheeks: [[-0.08, 0.73], [0.08, 0.73]] } },
  aqifu:    { x0: -0.105, x1: 0.105, y0: 0.686, y1: 0.822, skin: '#d98f66', probeY: 0.705, skinProbe: [-0.08, 0.722],
              iman: { eyes: [[-0.049, 0.766], [0.054, 0.766]], ew: 0.066, eh: 0.034, brows: [[-0.049, 0.808], [0.054, 0.808]], bw: 0.075, bh: 0.014, mouth: [0.002, 0.708], mw: 0.042, mh: 0.02, cheeks: [[-0.08, 0.73], [0.085, 0.73]] } },
  arip:     { x0: -0.105, x1: 0.105, y0: 0.712, y1: 0.84, skin: '#e0976c', probeY: 0.728, skinProbe: [-0.075, 0.76],
              iman: { eyes: [[-0.048, 0.792], [0.050, 0.792]], ew: 0.058, eh: 0.034, brows: [[-0.048, 0.82], [0.050, 0.82]], bw: 0.07, bh: 0.014, mouth: [0.0, 0.726], mw: 0.04, mh: 0.014, cheeks: [[-0.075, 0.755], [0.078, 0.755]] } },
  asadun:   { x0: -0.105, x1: 0.105, y0: 0.686, y1: 0.822, skin: '#dc9a72', probeY: 0.712, skinProbe: [-0.08, 0.73],
              iman: { eyes: [[-0.052, 0.775], [0.049, 0.775]], ew: 0.066, eh: 0.032, brows: [[-0.052, 0.805], [0.049, 0.805]], bw: 0.08, bh: 0.015, mouth: [0.0, 0.713], mw: 0.044, mh: 0.02, cheeks: [[-0.08, 0.74], [0.08, 0.74]] } },
  butuha:   { x0: -0.115, x1: 0.115, y0: 0.712, y1: 0.866, skin: '#f0b48c', probeY: 0.74, skinProbe: [-0.07, 0.752],
              iman: { eyes: [[-0.055, 0.789], [0.052, 0.789]], ew: 0.07, eh: 0.056, brows: [[-0.055, 0.836], [0.052, 0.836]], bw: 0.075, bh: 0.012, mouth: [0.0, 0.737], mw: 0.05, mh: 0.02, cover: [-0.036, 0.726, 0.036, 0.75], cheeks: [[-0.075, 0.752], [0.075, 0.752]], lip: '#a0463c', arc: true, brow: '#3a2420', lidProbe: [0, 0.772], browProbe: [0, 0.832] } },
  wowo:   { x0: -0.09, x1: 0.08, y0: 0.625, y1: 0.742, eyes: [[0.3, 0.17], [0.72, 0.17]], eyeW: 0.2, eyeH: 0.2, mouth: [0.5, 0.84], skin: '#eda07a', funny: true, probeY: 0.645 },
};

// ---- 'beam' face (ep3 mas bakso): voxel-pixel features, wide toothy smile by default ----
function drawBeamFace(F, cfg, f) { drawBeam0(F, cfg, f); F.t.needsUpdate = true; }
function drawBeam0(F, cfg, f) {
  const { g, W, H } = F; g.clearRect(0, 0, W, H); const px = W / 62, P = (u, v) => [u * W, v * H];
  const E = f.expr || ''; let mode = f.mouth || (['serious', 'bored', 'annoyed', 'tired', 'sad', 'thinking', 'angry', 'determined'].includes(E) ? 'flat' : ['surprised', 'shocked'].includes(E) ? 'o' : cfg.defMouth ? (['happy', 'laughing', 'excited'].includes(E) ? 'grin' : cfg.defMouth) : 'grin');
  const o = Math.max(0, Math.min(1, f.open || 0)), smile = mode === 'grin' ? 1 : mode === 'smile' && o > 0.12 ? 0.5 : 0, dark = cfg.dark || '#1b0f0a', lip = cfg.lip || '#4a2016', irisC = cfg.iris || '#3b1f10', browC = cfg.browCol || dark, browH = cfg.browH || 2.4, lidH = cfg.lidH || 1.6, brY = cfg.browY ?? 0.25;
  const lk = f.look || [0, 0], blink = (f.blink || 0) > 0.5;
  // smile lines + cheek lift
  if (smile) { g.fillStyle = 'rgba(55,22,12,.38)'; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const [x, y] = P(0.5 + s * (0.26 + k * 0.006), 0.63 + k * 0.035); g.fillRect(x - px * 0.5, y, px, px * 1.4); } }
  // brows: thick, straight with a small outer step
  g.fillStyle = browC; for (const [u] of cfg.eyes) { const s = u < 0.5 ? -1 : 1, [cx, cy] = P(u, brY - (E === 'surprised' || E === 'shocked' ? 0.05 : 0) - (f.brows === 'up' ? 0.05 : 0)); const bw = (cfg.browW || 0.24) * W, bh = browH * px;
    g.fillRect(cx - bw / 2, cy, bw, bh); g.fillRect(s > 0 ? cx + bw / 2 - bw * 0.3 : cx - bw / 2, cy + bh * 0.6, bw * 0.3, bh * 0.7); if (mode === 'flat') g.fillRect(s > 0 ? cx - bw / 2 : cx + bw / 6, cy - px * 0.8, bw / 3, px); }
  // eyes: almond, narrowed by the smile
  for (const [u, v] of cfg.eyes) { const [cx, cy] = P(u, v), ew = cfg.eyeW * W, eh = cfg.eyeH * H * (smile ? 0.8 : 1) * (mode === 'o' ? 1.3 : 1);
    if (blink) { g.fillStyle = dark; g.fillRect(cx - ew / 2, cy - px * 0.6, ew, px * 1.6); continue; }
    if (cfg.sipit) { const sq = f.wide ? 1.9 : 1, h2 = eh * sq; g.fillStyle = '#efe6d8'; g.fillRect(cx - ew / 2 + px, cy - h2 / 2 + px * 0.6, ew - 2 * px, h2 * 0.8);
      const iw = ew * 0.34, ix = cx + lk[0] * ew * 0.16 - iw / 2; g.fillStyle = irisC; g.fillRect(ix, cy - h2 / 2 + px * 0.6, iw, h2 * 0.8); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(ix + iw * 0.18, cy - h2 / 2 + px * 1.1, px * 0.9, px * 0.9);
      g.fillStyle = dark; g.fillRect(cx - ew / 2 - px * 0.6, cy - h2 / 2 - px * 1.0, ew + px * 1.2, px * lidH); g.fillRect(cx - ew / 2 + px, cy + h2 / 2 - px * 0.2, ew - 2 * px, px * 0.9); continue; }
    g.fillStyle = '#f4efe6'; g.fillRect(cx - ew / 2 + px, cy - eh / 2, ew - 2 * px, eh); g.fillRect(cx - ew / 2, cy - eh / 2 + px, ew, eh - 2 * px);
    const iw = ew * 0.46, ix = cx + lk[0] * ew * 0.18 - iw / 2, iy = cy - eh / 2 + lk[1] * eh * 0.15;
    g.fillStyle = irisC; g.fillRect(ix, iy, iw, eh); g.fillStyle = '#0d0705'; g.fillRect(ix + iw * 0.25, iy + eh * 0.2, iw * 0.5, eh * 0.6);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(ix + iw * 0.15, iy + eh * 0.12, px * 1.2, px * 1.2);
    g.fillStyle = dark; g.fillRect(cx - ew / 2 - px * 0.5, cy - eh / 2 - px * 1.4, ew + px, px * lidH);                         // heavy upper lid line
    if (cfg.lidCover) { g.fillStyle = cfg.skin; g.fillRect(cx - ew / 2, cy - eh / 2 - px * 1.0, ew, eh * cfg.lidCover); g.fillStyle = dark; g.fillRect(cx - ew / 2 - px * 0.5, cy - eh / 2 + eh * cfg.lidCover - px * 0.4, ew + px, px * lidH); }
    if (smile) { g.fillStyle = 'rgba(70,30,18,.75)'; g.fillRect(cx - ew / 2 + px, cy + eh / 2 - px * 0.6, ew - 2 * px, px * 1.2); } }    // lower lid pushed up by the cheeks
  // mouth
  const [mx, my] = P(cfg.mouth[0], cfg.mouth[1]);
  if (cfg.mouth2) {                                                    // mulut ala foto referensi: lebar sedang, lengkung senyum, bukaan mengikuti suara, gigi atas tipis, lidah muda (Tuan Buas + Koh Wilim)
    const grin = mode === 'grin', hw = (grin ? 10.5 : 8.6) * px * (cfg.mouthW || 1), lift = (grin ? 3.4 : 2.1) * px, lipC = cfg.lip || '#4a2016', inner = '#3a0d0a';
    if (mode === 'o') { const r = (2.6 + 3.6 * o) * px; g.fillStyle = lipC; g.beginPath(); g.ellipse(mx, my + r * 0.4, r * 1.05, r * 1.25, 0, 0, 7); g.fill(); g.fillStyle = inner; g.beginPath(); g.ellipse(mx, my + r * 0.4, r * 0.8, r * 1.0, 0, 0, 7); g.fill(); return; }
    if (mode === 'flat') { g.fillStyle = lipC; for (let x = -6; x <= 6; x++) g.fillRect(mx + x * px, my + Math.abs(x) * 0.0 * px - px * 0.2, px, px * 1.5); return; }
    const depth = o < 0.06 ? 0 : (1.0 + 7.4 * o) * px, top = (k) => my + lift * (0.5 - k * k), step = Math.max(1, px * 0.55);
    if (cfg.stache) { g.fillStyle = cfg.stache; g.globalAlpha = 0.55; for (let x = -hw * 1.12; x < hw * 1.12; x += step) { const k = x / (hw * 1.12); g.fillRect(mx + x, top(Math.min(1, Math.abs(k))) - 2.7 * px - lift * 0.1, step + 0.6, 1.7 * px); } g.globalAlpha = 1; }
    for (let x = -hw; x < hw; x += step) { const k = Math.max(-1, Math.min(1, (x + step / 2) / hw)), t0 = top(k), edge = 1 - k * k, bot = t0 + (depth > 0 ? depth * Math.pow(edge, 0.75) + 1.1 * px : 1.0 * px);
      g.fillStyle = lipC; g.fillRect(mx + x, t0 - px * 0.8, step + 0.6, bot - t0 + px * 1.5);
      if (depth > 0) { g.fillStyle = inner; g.fillRect(mx + x, t0 + px * 0.2, step + 0.6, Math.max(0, bot - t0 - px * 0.5));
        const th = Math.min(2.6 * px, (bot - t0) * 0.6) * Math.min(1, edge * 2.2); g.fillStyle = '#fbf8f0'; g.fillRect(mx + x, t0 + px * 0.2, step + 0.6, th);
        if (o > 0.4) { g.fillStyle = '#c4545a'; g.fillRect(mx + x, bot - px * 1.9 * Math.min(1, edge * 2), step + 0.6, px * 1.3 * Math.min(1, edge * 2)); } }
      else if (grin) { g.fillStyle = '#fbf8f0'; g.fillRect(mx + x, t0 + px * 0.1, step + 0.6, px * 1.0 * Math.min(1, edge * 2.4)); } }
    g.fillStyle = 'rgba(55,22,12,.42)'; for (const sg of [-1, 1]) g.fillRect(mx + sg * (hw + px * 0.6), top(1) - px * 1.4, px * 0.9, px * 2.2);
    return; }
  if (mode === 'flat' && o < 0.15) { g.fillStyle = lip; for (let x = -12; x <= 12; x++) g.fillRect(mx + x * px, my + Math.round(-(x * x) / 70) * px * 0.5, px, px * 1.5); return; }
  if (mode === 'smile' && o < 0.12) { g.fillStyle = lip; for (let x = -11; x <= 11; x++) g.fillRect(mx + x * px, my + Math.round(3 - (x * x) / 40) * px * 0.55, px, px * 1.6); g.fillStyle = 'rgba(55,22,12,.3)'; for (const sg of [-1, 1]) g.fillRect(mx + sg * 12 * px, my - 2 * px, px, px * 2.2); return; }
  if (mode === 'o') { const r = (4 + 5 * o) * px; g.fillStyle = lip; g.fillRect(mx - r - px, my - r - px, 2 * r + 2 * px, 2 * r + 2 * px); g.fillStyle = '#2a0c08'; g.fillRect(mx - r, my - r, 2 * r, 2 * r); return; }
  const hw = (smile ? 15 : 12) * px, hTop = 3.4 * px, hBot = (4.2 + 7 * o) * px, teethH = 3 * px;
  for (let x = -hw; x < hw; x += px) { const k = (x + px / 2) / hw, lift = k * k * 3.2 * px * smile, top = my - hTop - lift * 0.5, bot = my + hBot * (1 - k * k) - lift * 0.2 + px;
    g.fillStyle = lip; g.fillRect(mx + x, top - px, px, bot - top + 2 * px);
    g.fillStyle = '#3a0d0a'; g.fillRect(mx + x, top, px, bot - top);
    g.fillStyle = '#fbf8f0'; g.fillRect(mx + x, top, px, Math.min(teethH, bot - top));
    if (o > 0.35 && Math.abs(k) < 0.55) { g.fillStyle = '#c4545a'; g.fillRect(mx + x, bot - px * 2, px, px * 1.6); } }
  g.fillStyle = 'rgba(160,150,140,.55)'; for (let i = -4; i <= 4; i++) g.fillRect(mx + i * px * 2.6, my - hTop - 0.2 * px, Math.max(1, px * 0.18), teethH);                // tooth gaps
}
function faceCanvas(cfg) {
  const W = 512, H = Math.round(512 * (cfg.y1 - cfg.y0) / (cfg.x1 - cfg.x0));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { c, g: c.getContext('2d'), t, W, H };
}
// f: { open 0..1, mouth: 'smile'|'grin'|'shout'|'o'|'flat'|'embarrassed'|'cheeky', look:[x,y], blink, blush, brows:'up'|'angry'|'sad', sweat }
function drawFace(F, cfg, f) {
  f = { ...(cfg.defBrows ? { brows: cfg.defBrows } : {}), ...(cfg.defMouth ? { mouth: cfg.defMouth } : {}), ...(cfg.defBlush ? { blush: cfg.defBlush } : {}), ...f };
  const { g, W, H } = F; g.clearRect(0, 0, W, H); g.lineJoin = 'miter';
  if (cfg.cover && cfg.coverColor && !cfg.noCover) { const [u0, v0, u1, v1] = cfg.cover; g.fillStyle = cfg.coverColor; g.fillRect(u0 * W, v0 * H, (u1 - u0) * W, (v1 - v0) * H); }   // hide a modelled mouth
  const P = (u, v) => [u * W, v * H], px = W / 62;
  if (f.blush && cfg.blushAt) { g.fillStyle = `rgba(230,80,80,${0.25 + 0.4 * f.blush})`; for (const [u, v] of cfg.blushAt) { const [x, y] = P(u, v); g.fillRect(x - 5 * px, y - 2.5 * px, 10 * px, 5 * px); } }
  else if (f.blush) { g.fillStyle = `rgba(230,70,70,${0.35 + 0.4 * f.blush})`; for (const [u] of cfg.eyes || [[0.25], [0.75]]) { const [x, y] = P(u, (cfg.eyes ? cfg.eyes[0][1] : 0.3) + 0.36); g.fillRect(x - 9 * px, y - 3 * px, 18 * px, 7 * px); } }
  // eyes: white blocky rectangles + square pupils (voxel style), heavy lids for Satria, squint for Wowo
  if (cfg.eyes) for (const [u, v] of cfg.eyes) {
    const [cx, cy] = P(u, v), ew = cfg.eyeW * W, eh = cfg.eyeH * H * (f.wide ? 1.25 : 1);
    if (f.blink > 0.5 || f.happyEyes) {                               // closed / happy "^" eyes
      g.fillStyle = '#1b1210'; const k = 3.2 * px;
      if (f.happyEyes) { g.fillRect(cx - ew / 2, cy, ew / 2, k); g.fillRect(cx - k, cy - eh * 0.35, k * 2, k); g.fillRect(cx, cy, ew / 2, k); }
      else g.fillRect(cx - ew / 2, cy - k / 2, ew, k);
      continue;
    }
    if (cfg.eyeShape === 'bowl') {   // flat top (cut by the bangs), round bottom: stepped half-disc
      g.fillStyle = '#f6f4ef'; const R = 6, st = eh / R;
      for (let r = 0; r < R; r++) { const w = ew * Math.sqrt(1 - Math.pow((r + 0.5) / R, 2)); g.fillRect(cx - w / 2, cy - eh / 2 + r * st, w, st + 0.5); }
    } else if (!cfg.glasses || cfg.eyesFront) { g.fillStyle = '#f6f4ef'; g.fillRect(cx - ew / 2, cy - eh / 2, ew, eh); }
    const ei = cfg.eyes.findIndex((e) => e[0] === u), dz = cfg.derp ? cfg.derp[ei] : [0, 0];
    const pw = ew * (cfg.pupilK || 0.42), lx = ((f.look?.[0] || 0) * 0.25 + dz[0]) * ew, ly = ((f.look?.[1] || 0) * 0.25 + dz[1]) * eh;
    g.fillStyle = '#16100e'; g.fillRect(cx - pw / 2 + lx, cy - pw / 2 + ly, pw, pw * (cfg.glasses ? 1.1 : 1));
    g.fillStyle = '#fff'; g.fillRect(cx - pw / 2 + lx + pw * 0.12, cy - pw / 2 + ly + pw * 0.12, pw * 0.25, pw * 0.25);
    if (cfg.lids && !f.wide) { g.fillStyle = cfg.skin; g.fillRect(cx - ew / 2 - 2, cy - eh / 2 - 2, ew + 4, eh * cfg.lids + 2); g.fillStyle = '#1b1210'; g.fillRect(cx - ew / 2 - px, cy - eh / 2 + eh * cfg.lids - px, ew + 2 * px, 2.4 * px); }
  }
  // bangs over the eyes: pixel hair strands (sampled hair colour) hanging across the top of each eye
  if (cfg.eyes && cfg.bangsColor && !(f.blink > 0.5 || f.happyEyes)) {
    g.fillStyle = cfg.bangsColor;
    for (const [u, v] of cfg.eyes) { const [cx, cy] = P(u, v), ew = cfg.eyeW * W, eh = cfg.eyeH * H, top = cy - eh / 2 - 3 * px, n = 6, cw = (ew + 4 * px) / n;
      if (cfg.eyeShape === 'bowl') { g.fillRect(cx - ew / 2 - 3 * px, top, ew + 6 * px, 4 * px); const o = u > 0.5 ? 1 : -1; g.fillRect(cx + o * ew * 0.38 - 2 * px, top, 4 * px, 4 * px + eh * 0.28); continue; }
      for (let k = 0; k < n; k++) { const len = eh * (u > 0.5 ? [0.32, 0.12, 0.05, 0.1, 0.5, 0.62] : [0.62, 0.45, 0.1, 0.04, 0.14, 0.3])[k]; g.fillRect(cx - ew / 2 - 2 * px + k * cw, top, cw + 0.5, 3 * px + len); } }
  }
  // brows
  if (cfg.eyes && (f.brows || cfg.browsAlways)) {
    g.fillStyle = '#2a1a14';
    for (const [u, v] of cfg.eyes) { const [cx, cy] = P(u, v), ew = cfg.eyeW * W, s = u < 0.5 ? -1 : 1; g.save(); g.translate(cx, cy - cfg.eyeH * H * 0.95);
      g.rotate(f.brows === 'angry' ? s * -0.35 : f.brows === 'sad' ? s * 0.35 : f.brows === 'up' ? s * 0.12 : 0); if (f.brows === 'up') g.translate(0, -2.5 * px);
      const bw = cfg.browW || 1; g.fillRect(-ew * 0.6, -2.2 * px * bw, ew * 1.2, 4.4 * px * bw); g.restore(); }
  }
  // mouth (blocky shapes)
  const [mx, my] = P(cfg.mouth[0], cfg.mouth[1]), o = f.open || 0, shape = f.mouth || 'smile', k = 2.6 * px;
  g.fillStyle = '#1b1210';
  if (shape !== 'none' && (o > 0.08 || shape === 'shout' || shape === 'grin')) {
    const mw = (shape === 'o' ? 10 : shape === 'grin' ? 26 : 20) * px * (cfg.funny ? 1.25 : 1), mh = Math.max(4 * px, (shape === 'grin' ? 10 : 14) * px * Math.max(o, shape === 'shout' ? 0.1 : 0.25));
    g.fillStyle = '#4a1414'; g.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
    g.fillStyle = '#e46a6a'; g.fillRect(mx - mw * 0.3, my + mh * 0.05, mw * 0.6, mh * 0.45);              // tongue
    g.fillStyle = '#f7f3ea'; g.fillRect(mx - mw / 2, my - mh / 2, mw, mh * 0.24);                        // upper teeth
    if (cfg.funny) { g.fillRect(mx - 3 * px, my - mh / 2, 6 * px, mh * 0.45); }                          // big buck teeth (Wowo)
    g.strokeStyle = '#1b1210'; g.lineWidth = 1.6 * px; g.strokeRect(mx - mw / 2, my - mh / 2, mw, mh);
  } else if (shape === 'embarrassed') { g.fillRect(mx - 8 * px, my, 4 * px, k); g.fillRect(mx - 4 * px, my - k, 4 * px, k); g.fillRect(mx, my, 4 * px, k); g.fillRect(mx + 4 * px, my - k, 4 * px, k); }
  else if (shape === 'flat') g.fillRect(mx - 8 * px, my - k / 2, 16 * px, k);
  else if (shape === 'derp') {     // plenger: open mouth, one buck tooth, tongue, drool
    const mw = 18 * px, mh = 11 * px * (0.8 + 0.4 * o);
    g.fillStyle = '#4a1414'; g.fillRect(mx - mw / 2, my - mh / 2, mw, mh); g.fillRect(mx - mw / 2 + 2 * px, my + mh / 2, mw - 4 * px, 2 * px);
    g.fillStyle = '#e46a6a'; g.fillRect(mx - mw * 0.25, my + mh * 0.05, mw * 0.55, mh * 0.45);
    g.fillStyle = '#f7f3ea'; g.fillRect(mx - mw * 0.32, my - mh / 2, 5 * px, 6 * px);
    g.fillStyle = 'rgba(170,215,255,.95)'; g.fillRect(mx + mw * 0.3, my + mh / 2 - px, 3 * px, 5 * px); g.fillRect(mx + mw * 0.3 - px * 0.5, my + mh / 2 + 4 * px, 4 * px, 3 * px);   // drool at the corner
  }
  else if (shape === 'frown') { g.fillRect(mx - 10 * px, my, 4 * px, k); g.fillRect(mx - 6 * px, my - k, 12 * px, k); g.fillRect(mx + 6 * px, my, 4 * px, k); }   // pixel frown (galak)
  else if (shape === 'cheeky') { g.fillRect(mx - 9 * px, my - k, 14 * px, k); g.fillRect(mx + 5 * px, my - 2 * k, 4 * px, k); g.fillStyle = '#e46a6a'; g.fillRect(mx - 2 * px, my, 6 * px, 4 * px); }
  else { g.fillRect(mx - 10 * px, my - 2 * k, 4 * px, k); g.fillRect(mx - 6 * px, my - k, 12 * px, k); g.fillRect(mx + 6 * px, my - 2 * k, 4 * px, k); }   // pixel smile
  if (f.sweat) { g.fillStyle = 'rgba(150,200,255,.9)'; g.fillRect(W * 0.86, H * 0.12 + f.sweat * H * 0.2, 4 * px, 6 * px); }
  F.t.needsUpdate = true;
}

// ---------------- Mawar face (ep4): oval dark eyes + white highlight dots, half-lowered lids, thin brows, big pink blush, tiny line mouth; default = flat/cuek like the reference ----------------
// f: { expr, open (talk 0..1), blink, look:[x,y], blush 0..1, brows:'angry'|'sad'|'up', mouth:'flat'|'frown'|'smile'|'o'|'smirk'|'wavy' }
const MAWAR_EXPR = {   // lid = fraction of the eye covered from the top; e: eye shape; b: brow; m: mouth; bl: blush strength
  neutral: { lid: 0.46, e: 'oval', b: 'flat', m: 'flat', bl: 0.65 }, cuek: { lid: 0.5, e: 'oval', b: 'flat', m: 'flat', bl: 0.65 }, bored: { lid: 0.62, e: 'oval', b: 'low', m: 'flat', bl: 0.6 },
  annoyed: { lid: 0.55, e: 'oval', b: 'angry', m: 'frown', bl: 0.5 }, angry: { lid: 0.42, e: 'oval', b: 'angry', m: 'frown', bl: 0.7 }, disgusted: { lid: 0.56, e: 'oval', b: 'low', m: 'wavy', bl: 0.4, look: [0.6, 0] },
  smug: { lid: 0.52, e: 'oval', b: 'flat', m: 'smirk', bl: 0.7 }, surprised: { lid: 0.08, e: 'oval', b: 'up', m: 'o', bl: 0.6 }, shocked: { lid: 0, e: 'wide', b: 'up', m: 'o', bl: 0.3 },
  happy: { lid: 0, e: 'arc', b: 'up', m: 'smile', bl: 0.9 }, laughing: { lid: 0, e: 'arc', b: 'up', m: 'open', bl: 0.9 }, embarrassed: { lid: 0.4, e: 'oval', b: 'sad', m: 'wavy', bl: 1, look: [-0.6, 0.3] },
  sad: { lid: 0.5, e: 'oval', b: 'sad', m: 'frown', bl: 0.5 }, tired: { lid: 0.72, e: 'oval', b: 'low', m: 'flat', bl: 0.5 }, thinking: { lid: 0.4, e: 'oval', b: 'up', m: 'flat', bl: 0.6, look: [0.5, -0.6] },
};
function drawMawarFace(F, cfg, f) {
  const { g, W, H } = F, ex = MAWAR_EXPR[f.expr] || MAWAR_EXPR.neutral, px = W / 80, D = '#1a1012', P = (u, v) => [u * W, v * H];
  g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
  if (cfg.cover && cfg.coverColor && !cfg.noCover) { const [u0, v0, u1, v1] = cfg.cover; g.fillStyle = cfg.coverColor; g.fillRect(u0 * W, v0 * H, (u1 - u0) * W, (v1 - v0) * H); }   // hide the modelled pink lip block
  const bl = f.blush ?? ex.bl, lk = f.look || ex.look || [0, 0], blink = (f.blink || 0) > 0.5, brows = f.brows || ex.b;
  if (bl > 0) for (const u of [0.16, 0.84]) { const [x, y] = P(u, cfg.eyes[0][1] + 0.13), rw = 11 * px, rh = 5.2 * px;      // big soft pink blush
    const gr = g.createRadialGradient(x, y, 0, x, y, rw); gr.addColorStop(0, `rgba(240,110,125,${0.62 * bl})`); gr.addColorStop(0.65, `rgba(240,120,135,${0.42 * bl})`); gr.addColorStop(1, 'rgba(240,120,135,0)');
    g.save(); g.translate(x, y); g.scale(1, rh / rw); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rw, 0, 6.2832); g.fill(); g.restore(); }
  cfg.eyes.forEach(([u, v], i) => {
    const side = u < 0.5 ? -1 : 1, [cx, cy] = P(u, v), rx = cfg.eyeW * W / 2, ry = cfg.eyeH * H / 2 * (ex.e === 'wide' ? 1.3 : 1), top = cy - ry, lidY = top + 2 * ry * ex.lid;
    g.fillStyle = D; g.strokeStyle = D;
    if (blink || ex.e === 'arc') {                                    // closed / happy arc
      g.lineWidth = 2.6 * px; g.beginPath();
      if (ex.e === 'arc' && !blink) { g.moveTo(cx - rx, cy + ry * 0.35); g.quadraticCurveTo(cx, cy - ry * 0.75, cx + rx, cy + ry * 0.35); } else { g.moveTo(cx - rx, cy - ry * 0.1); g.quadraticCurveTo(cx, cy + ry * 0.35, cx + rx, cy - ry * 0.1); }
      g.stroke(); return; }
    g.save(); g.beginPath(); g.rect(cx - rx - 2 * px, lidY, 2 * rx + 4 * px, 2 * ry + 4 * px); g.clip();   // only the part below the lid is visible
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); g.fill();
    const hx = cx - rx * 0.28 + lk[0] * rx * 0.25, hy = cy - ry * 0.12 + lk[1] * ry * 0.2;                      // white highlight dots
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(hx, hy, rx * 0.26, ry * 0.2, 0, 0, 6.2832); g.fill();
    g.beginPath(); g.ellipse(hx + rx * 0.5, hy + ry * 0.45, rx * 0.11, ry * 0.09, 0, 0, 6.2832); g.fill(); g.restore();
    if (ex.lid > 0.02) { g.lineWidth = 2.8 * px; g.beginPath(); g.moveTo(cx - rx - px, lidY); g.lineTo(cx + rx + px, lidY); g.stroke();   // heavy lid line + outer lash flick
      g.lineWidth = 2 * px; g.beginPath(); g.moveTo(cx + side * (rx + px), lidY); g.lineTo(cx + side * (rx + 3.2 * px), lidY - 1.8 * px); g.stroke(); }
    const bw = rx * 1.2, by = top - ry * 0.55 + (brows === 'low' ? ry * 0.25 : brows === 'up' ? -ry * 0.5 : 0), ang = brows === 'angry' ? -side * 0.32 : brows === 'sad' ? side * 0.3 : 0;   // thin brow
    g.save(); g.translate(cx, by); g.rotate(ang); g.fillStyle = '#3a2220'; g.fillRect(-bw / 2, -0.8 * px, bw, 1.6 * px); g.restore();
  });
  const [mx, my] = P(cfg.mouth[0], cfg.mouth[1]), o = f.open ?? 0, M = f.mouth || (o > 0.15 && ex.m !== 'open' ? 'talk' : ex.m), k = 1.7 * px;
  g.fillStyle = D; g.strokeStyle = D; g.lineWidth = 1.7 * px;
  if (M === 'talk' || M === 'open') { const w = (M === 'open' ? 9 : 6.5) * px, h = (2.4 + 6.5 * Math.max(o, 0.2)) * px; g.fillStyle = '#4a1418'; g.beginPath(); g.ellipse(mx, my + h * 0.2, w / 2, h / 2, 0, 0, 6.2832); g.fill(); g.fillStyle = '#e0707a'; g.beginPath(); g.ellipse(mx, my + h * 0.45, w * 0.3, h * 0.2, 0, 0, 6.2832); g.fill(); }
  else if (M === 'o') { g.fillStyle = '#4a1418'; g.beginPath(); g.ellipse(mx, my, 2.2 * px, 2.8 * px, 0, 0, 6.2832); g.fill(); }
  else if (M === 'smile') { g.beginPath(); g.moveTo(mx - 4.5 * px, my - px); g.quadraticCurveTo(mx, my + 3 * px, mx + 4.5 * px, my - px); g.stroke(); }
  else if (M === 'smirk') { g.beginPath(); g.moveTo(mx - 3.5 * px, my + px * 0.5); g.lineTo(mx + 2 * px, my + px * 0.5); g.lineTo(mx + 4.5 * px, my - 1.2 * px); g.stroke(); }
  else if (M === 'wavy') { g.beginPath(); g.moveTo(mx - 5 * px, my); g.quadraticCurveTo(mx - 2.5 * px, my - 2 * px, mx, my); g.quadraticCurveTo(mx + 2.5 * px, my + 2 * px, mx + 5 * px, my); g.stroke(); }
  else if (M === 'frown') { g.beginPath(); g.moveTo(mx - 4.5 * px, my + px); g.quadraticCurveTo(mx, my - 2.2 * px, mx + 4.5 * px, my + px); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 3.6 * px, my); g.lineTo(mx - 1.2 * px, my - 0.5 * px); g.lineTo(mx + 1.2 * px, my - 0.5 * px); g.lineTo(mx + 3.6 * px, my); g.stroke(); }   // flat: tiny, slightly downturned line (cuek)
  F.t.needsUpdate = true;
}

// ---------------- IMAN face (film "Tiga Unsur dalam Satu Cahaya", 3 Des): Rafi, Erlangga, Aqifu, Arip, Asadun, Bu Tuha ----------------
// Model Tripo mereka SUDAH punya mata + alis (3D/tekstur) dan kadang kumis/senyum; desain tidak diubah. Overlay hanya:
//  - kelopak (tambalan warna kulit + garis bulu mata) untuk kedip / setengah tertutup  -> bidang depan C.lens
//  - alis pengganti (alis asli ditutup kulit) hanya bila ekspresi mengubah alis        -> C.lens
//  - MULUT yang terbaca jelas dan bisa lip-sync (kurva halus, kontinu: open 0..1, round 0..1, smile -1..1) -> C.face
// Semua koordinat cfg.iman dalam satuan model (x, y), dikonversi ke kanvas kotak wajah. setFace({expr, expr2, mix, open, round, smile, blink 0..1, blush}).
const IMAN_EXPR = {   // sm: lengkung sudut mulut (-1 sedih .. +1 senyum lebar); w: lebar mulut; br: kemiringan alis (+ = ujung luar turun = sedih/khawatir, - = marah/tegas); bd: alis naik (+) / turun (-) (x tinggi alis); lid: tutup kelopak atas 0..1; bl: pipi merona
  neutral:   { sm: 0.12, w: 1,    br: 0,     bd: 0,    lid: 0,    bl: 0 },
  senang:    { sm: 0.75, w: 1.12, br: 0,     bd: 0.4,  lid: 0.1,  bl: 0.35 },
  tersenyum: { sm: 0.55, w: 1.05, br: 0,     bd: 0.15, lid: 0.06, bl: 0.2 },
  lebar:     { sm: 1,    w: 1.25, br: 0,     bd: 0.5,  lid: 0.18, bl: 0.4 },
  lega:      { sm: 0.5,  w: 1,    br: 0.12,  bd: 0.1,  lid: 0.3,  bl: 0.25 },
  khawatir:  { sm: -0.35, w: 0.85, br: 0.5,  bd: 0.45, lid: 0,    bl: 0 },
  panik:     { sm: -0.2, w: 0.8,  br: 0.6,   bd: 0.8,  lid: 0,    bl: 0 },
  serius:    { sm: -0.05, w: 0.9, br: -0.12, bd: -0.2, lid: 0.08, bl: 0 },
  tegas:     { sm: -0.15, w: 0.95, br: -0.25, bd: -0.3, lid: 0.12, bl: 0 },
  tidaksetuju: { sm: -0.3, w: 0.9, br: -0.3, bd: -0.15, lid: 0.15, bl: 0 },
  santai:    { sm: 0.3,  w: 1.05, br: 0,     bd: 0.05, lid: 0.22, bl: 0 },
  merenung:  { sm: -0.15, w: 0.85, br: 0.25, bd: 0.05, lid: 0.35, bl: 0 },
  sedih:     { sm: -0.5, w: 0.85, br: 0.5,   bd: 0.1,  lid: 0.3,  bl: 0 },
  kaget:     { sm: 0,    w: 0.7,  br: 0,     bd: 0.9,  lid: 0,    bl: 0 },
  penasaran: { sm: 0.1,  w: 0.9,  br: 0,     bd: 0.5,  lid: 0,    bl: 0 },
};
function drawIFace(F, L, cfg, f) {
  const I = cfg.iman, A = IMAN_EXPR[f.expr] || IMAN_EXPR.neutral, B = f.expr2 ? (IMAN_EXPR[f.expr2] || A) : A, k = Math.max(0, Math.min(1, f.mix || 0));
  const ex = {}; for (const key of Object.keys(A)) ex[key] = A[key] + (B[key] - A[key]) * k;
  if (f.smile != null) ex.sm = f.smile; if (f.blush != null) ex.bl = f.blush; if (f.lid != null) ex.lid = f.lid; if (f.browTilt != null) ex.br = f.browTilt; if (f.browUp != null) ex.bd = f.browUp;
  const sk = cfg.coverColor || cfg.skin, skL = I.lidColor || sk, skB = I.browColor || sk, dark = I.dark || '#2a1a16', brow = I.brow || '#241714';
  const sx = F.W / (cfg.x1 - cfg.x0), sy = F.H / (cfg.y1 - cfg.y0), X = (x) => (x - cfg.x0) * sx, Y = (y) => (cfg.y1 - y) * sy, S = sx;     // S: piksel per meter
  // ---- mulut + pipi (bidang kulit) ----
  { const g = F.g; g.clearRect(0, 0, F.W, F.H); g.lineCap = 'round'; g.lineJoin = 'round';
    if (I.cover) { const [x0, y0, x1, y1] = I.cover; g.filter = `blur(${0.0035 * S}px)`; g.fillStyle = sk; g.fillRect(X(x0), Y(y1), (x1 - x0) * sx, (y1 - y0) * sy); g.filter = 'none'; }       // tutup senyum bawaan model (Bu Tuha), tepi dilembutkan
    if (ex.bl > 0.02) for (const [x, y] of I.cheeks || []) { const r = 0.02 * S, gr = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r); gr.addColorStop(0, `rgba(235,110,100,${0.5 * ex.bl})`); gr.addColorStop(1, 'rgba(235,110,100,0)'); g.fillStyle = gr; g.fillRect(X(x) - r, Y(y) - r, 2 * r, 2 * r); }
    const o = Math.max(0, Math.min(1, f.open || 0)), rd = Math.max(0, Math.min(1, f.round || 0)), [mx0, my0] = I.mouth, cx = X(mx0), cy = Y(my0);
    const w = I.mw * ex.w * (1 - 0.5 * rd) * (1 + 0.1 * o) * S, hMax = I.mh * S; let h = hMax * o; if (rd > 0.2) h = Math.min(Math.max(h, w * 0.85 * Math.min(1, o * 1.6) * rd), hMax * 1.3);               // lebar dan tinggi bukaan (px)
    const lift = ex.sm * 0.34 * I.mh * S, lw = Math.max(2.2, 0.0034 * S);                                    // sudut mulut naik/turun
    g.strokeStyle = I.lip || '#8a3b32'; g.lineWidth = lw;
    if (h < lw * 0.9) {                                                                                          // tertutup: garis melengkung
      g.beginPath(); g.moveTo(cx - w / 2, cy - lift); g.quadraticCurveTo(cx, cy + lift * 1.7 + 0.3 * hMax * o, cx + w / 2, cy - lift); g.stroke();
    } else {                                                                                                     // terbuka: bibir atas lebih datar, bawah menggantung; gigi atas + lidah
      const topY = cy - h * 0.38, botY = cy + h * 0.62, cr = Math.min(lift, w * 0.2);
      g.beginPath(); g.moveTo(cx - w / 2, topY - cr * 0.6); g.quadraticCurveTo(cx, topY - h * 0.1 + cr * 0.6, cx + w / 2, topY - cr * 0.6); g.quadraticCurveTo(cx + w / 2 * (0.9 + 0.1 * rd), botY + cr * 0.2, cx, botY + cr * 0.4); g.quadraticCurveTo(cx - w / 2 * (0.9 + 0.1 * rd), botY + cr * 0.2, cx - w / 2, topY - cr * 0.6); g.closePath();
      g.fillStyle = '#4a1818'; g.fill(); g.save(); g.clip();
      g.fillStyle = '#f3eee4'; g.fillRect(cx - w / 2, topY - h * 0.2, w, Math.min(h * 0.34, 0.012 * S));
      g.fillStyle = '#d9606a'; g.beginPath(); g.ellipse(cx, botY, w * 0.3, h * 0.3, 0, 0, 6.2832); g.fill(); g.restore();
      g.stroke(); }
    F.t.needsUpdate = true; }
  // ---- kelopak + alis (bidang depan) ----
  { const g = L.g; g.clearRect(0, 0, L.W, L.H); g.lineCap = 'round';
    const blink = Math.max(0, Math.min(1, (f.blink || 0))), lid = Math.max(ex.lid, blink);
    I.eyes.forEach(([x, y], i) => { const side = i === 0 ? -1 : 1, ew = I.ew * S + 0.009 * S, eh = I.eh * S + 0.006 * S, cx = X(x), cy = Y(y);
      if (lid > 0.03) { const ch = eh * lid;
        g.filter = `blur(${0.0016 * S}px)`; g.fillStyle = skL; g.fillRect(cx - ew / 2, cy - eh / 2 - 2, ew, ch + 2); g.filter = 'none';
        g.strokeStyle = dark; g.lineWidth = Math.max(2.4, 0.0036 * S); g.beginPath(); g.moveTo(cx - ew / 2 + 2, cy - eh / 2 + ch); g.lineTo(cx + ew / 2 - 2, cy - eh / 2 + ch); g.stroke();
        if (lid > 0.85) { g.lineWidth = Math.max(1.6, 0.0022 * S); g.beginPath(); g.moveTo(cx + side * (ew / 2 - 2), cy - eh / 2 + ch); g.lineTo(cx + side * (ew / 2 + 3), cy - eh / 2 + ch - 3); g.stroke(); } } });
    if (Math.abs(ex.br) > 0.02 || Math.abs(ex.bd) > 0.02) I.brows.forEach(([x, y], i) => { const side = i === 0 ? -1 : 1, bw = I.bw * S, bh = I.bh * S, cx = X(x), cy = Y(y);
      g.filter = `blur(${0.0035 * S}px)`; g.fillStyle = skB; g.fillRect(cx - bw / 2 - 0.006 * S, cy - bh / 2 - 0.006 * S, bw + 0.012 * S, bh + 0.012 * S); g.filter = 'none';   // alis asli ditutup (tepi lembut)
      g.save(); g.translate(cx, cy - ex.bd * 0.011 * S); g.rotate(ex.br * 0.42 * side); g.fillStyle = brow; g.strokeStyle = brow;
      if (I.arc) { g.lineWidth = bh * 1.1; g.beginPath(); g.moveTo(-bw / 2, bh * 0.5 - 0.1 * bh); g.quadraticCurveTo(0, -bh * 1.1, bw / 2, bh * 0.45); g.stroke(); } else g.fillRect(-bw / 2, -bh / 2, bw, bh);
      g.restore(); });
    L.t.needsUpdate = true; }
}

// ---------------- chibi expression set (Irav's Ucup sheet): normal senang ketawa kaget shock marah malu lelah sedih kesal bingung curiga cemas sokkeren putusasa ----------------
const CHIBI = {   // eyes: [left, right] style, mouth, extras
  normal: { e: ['closed', 'closed'], m: 'dot' }, senang: { e: ['happy', 'happy'], m: 'o' }, ketawa: { e: ['laughL', 'laughR'], m: 'open' },
  kaget: { e: ['wide', 'wide'], m: 'o' }, shock: { e: ['wide', 'wide'], m: 'open', x: ['blue'] }, marah: { e: ['angryL', 'angryR'], m: 'o', x: ['vein', 'blush'] },
  malu: { e: ['half', 'half'], m: 'wavy', x: ['blush'] }, lelah: { e: ['half', 'half'], m: 'o', x: ['zz'] }, sedih: { e: ['half', 'half'], m: 'frown', x: ['tears'] },
  kesal: { e: ['half', 'half'], m: 'flat', x: ['puff'] }, bingung: { e: ['lid', 'lid'], m: 'o', x: ['?'] }, curiga: { e: ['squint', 'lid'], m: 'dot' },
  cemas: { e: ['lid', 'lid'], m: 'o', x: ['drop'] }, sokkeren: { e: ['shades', 'shades'], m: 'smirk', x: ['spark'] }, putusasa: { e: ['wide', 'wide'], m: 'open', x: ['blue'] },
};
// map the generic setFace params (mouth/wide/happyEyes/brows/blush/sweat) onto an expression when no expr is given
function chibiExpr(f) {
  if (f.expr) return f.expr;
  if (f.blink > 0.5) return 'normal';
  if (f.happyEyes) return 'senang';
  if (f.brows === 'angry') return 'marah';
  if (f.wide && (f.mouth === 'shout' || f.open > 0.6)) return 'shock';
  if (f.wide) return 'kaget';
  if (f.mouth === 'shout' || f.mouth === 'grin') return 'ketawa';
  if (f.sweat) return 'cemas';
  if (f.blush > 0.5) return 'malu';
  return 'bingung';
}
function drawChibiEyes(F, cfg, f, mode = 'face') {
  const { g, W, H } = F; g.clearRect(0, 0, W, H); const SK = cfg.coverColor || cfg.skin;
  const ex = CHIBI[chibiExpr(f)] || CHIBI.bingung, P = (u, v) => [u * W, v * H], px = W / 80, D = '#1b1210', WH = '#f6f4ef';
  const lk = (f.look?.[0] || 0) * 0.18;
  if (mode === 'face') cfg.eyes.forEach(([u, v], i) => {
    const [cx, cy] = P(u, v), ew = cfg.eyeW * W, eh = cfg.eyeH * H, st = ex.e[i], x0 = cx - ew / 2, y0 = cy - eh / 2, lid = Math.max(3 * px, eh * 0.24);
    const pupil = (yTop, h, k = 0.34) => { const pw = ew * k; g.fillStyle = D; g.fillRect(cx - pw / 2 + lk * ew, yTop, pw, h); g.fillStyle = '#fff'; g.fillRect(cx - pw / 2 + lk * ew + pw * 0.15, yTop + h * 0.12, pw * 0.28, pw * 0.28); };
    g.fillStyle = D;
    if (st === 'closed') g.fillRect(x0, cy, ew, 2.5 * px);
    else if (st === 'happy') { for (let k = 0; k < 5; k++) { const dx = (k - 2) * ew / 5, dy = Math.abs(k - 2) * 2 * px; g.fillRect(cx + dx - ew / 10, cy - 2 * px + dy, ew / 5 + 1, 2.5 * px); } }
    else if (st === 'laughL' || st === 'laughR') { const s = st === 'laughL' ? 1 : -1; for (let k = 0; k < 4; k++) { const d = k * eh * 0.17; g.fillRect(cx - s * ew * 0.3 + s * k * ew * 0.16 - 1.5 * px, cy - d - 1.5 * px, 3 * px, 3 * px); g.fillRect(cx - s * ew * 0.3 + s * k * ew * 0.16 - 1.5 * px, cy + d - 1.5 * px, 3 * px, 3 * px); } }
    else if (st === 'wide') { g.fillStyle = WH; g.fillRect(x0, y0 - eh * 0.15, ew, eh * 1.3); g.fillStyle = D; const pw = ew * 0.22; g.fillRect(cx - pw / 2, cy - pw / 2, pw, pw); }
    else if (st === 'shades') { /* drawn once below */ }
    else {   // lidded open eye: flat dark lid on top (cut by the fringe), white below, pupil hanging from the lid
      const cover = st === 'half' ? 0.45 : st === 'squint' ? 0.6 : 0, yt = y0 + eh * cover;      // half lids: the white simply starts lower (no skin patch)
      if (st === 'angryL' || st === 'angryR') { const s2 = st === 'angryL' ? 1 : -1;
        for (let k = 0; k < 6; k++) { const xx = x0 + k * ew / 6, dy = (s2 > 0 ? k : 5 - k) * eh * 0.08; g.fillStyle = WH; g.fillRect(xx, y0 + dy, ew / 6 + 1, eh - dy); }
        pupil(y0 + eh * 0.42, eh * 0.55);
        g.fillStyle = D; for (let k = 0; k < 6; k++) { const xx = x0 + k * ew / 6, dy = (s2 > 0 ? k : 5 - k) * eh * 0.08; g.fillRect(xx, y0 + dy, ew / 6 + 1, lid); } }
      else { g.fillStyle = WH; g.fillRect(x0, yt, ew, y0 + eh - yt); pupil(yt + lid * 0.6, (y0 + eh - yt) - lid * 0.6); g.fillStyle = D; g.fillRect(x0 - px, yt, ew + 2 * px, lid); }
    }
  });
  if (mode === 'face' && ex.e[0] === 'shades') { const [l] = cfg.eyes, [r] = [cfg.eyes[1]], [x1, y1] = P(l[0], l[1]), [x2] = P(r[0], r[1]), ew = cfg.eyeW * W, eh = cfg.eyeH * H;
    g.fillStyle = '#111'; g.fillRect(x1 - ew * 0.7, y1 - eh * 0.55, x2 - x1 + ew * 1.4, eh * 0.35); for (const x of [x1, x2]) g.fillRect(x - ew * 0.65, y1 - eh * 0.55, ew * 1.3, eh * 1.1);
    g.fillStyle = '#fff'; for (const x of [x1, x2]) for (let k = 0; k < 3; k++) g.fillRect(x - ew * 0.45 + k * 2.2 * px, y1 - eh * 0.35 + k * 2.2 * px, 2 * px, 2 * px); }
  // extras
  const xs = ex.x || [];
  const FACE = mode === 'face', MARK = mode === 'marks';
  if (FACE && (xs.includes('blush') || f.blush > 0.3)) { g.fillStyle = 'rgba(232,88,98,.85)'; cfg.eyes.forEach(([u, v]) => { const [cx, cy] = P(u, v + cfg.eyeH * 1.05); for (let k = 0; k < 4; k++) { g.save(); g.translate(cx - 4.5 * px + k * 3 * px, cy); g.rotate(0.45); g.fillRect(-0.7 * px, -2.5 * px, 1.6 * px, 5 * px); g.restore(); } }); }
  if (FACE && xs.includes('tears')) { g.fillStyle = 'rgba(95,170,240,.95)'; cfg.eyes.forEach(([u, v]) => { const [cx, cy] = P(u, v); g.fillRect(cx - cfg.eyeW * W * 0.2, cy + cfg.eyeH * H * 0.5, 3 * px, H * 0.22); }); }
  if (FACE && (xs.includes('blue') || f.blue)) { g.fillStyle = 'rgba(80,90,200,.55)'; for (let k = 0; k < 12; k++) g.fillRect(W * 0.2 + k * W * 0.055, 0, 1.4 * px, H * 0.16 + (k % 3) * H * 0.05); }
  if (MARK && (xs.includes('drop') || f.sweat)) { g.fillStyle = 'rgba(120,190,255,.95)'; const x = W * 0.9, y = H * 0.12 + (f.sweat || 0) * H * 0.1; g.fillRect(x - 2 * px, y, 4 * px, 6 * px); g.fillRect(x - 1 * px, y - 2 * px, 2 * px, 2 * px); }
  if (MARK && xs.includes('vein')) { g.fillStyle = '#d8323a'; const x = W * 0.86, y = H * 0.1; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + a * 3 * px - 1.5 * px, y + b * 1 * px - 2.5 * px, 3 * px, 5 * px); g.fillRect(x + a * 1 * px - 2.5 * px, y + b * 3 * px - 1.5 * px, 5 * px, 3 * px); } }
  if (MARK && xs.includes('?')) { g.fillStyle = '#2b2b33'; g.font = `900 ${16 * px}px M, sans-serif`; g.fillText('?', W * 0.86, H * 0.2); }
  if (MARK && xs.includes('zz')) { g.fillStyle = '#3b6fd8'; g.font = `900 ${12 * px}px M, sans-serif`; g.fillText('Zz', W * 0.82, H * 0.18); }
  if (MARK && xs.includes('spark')) { g.fillStyle = '#f5c518'; for (const [x, y, r] of [[0.9, 0.55, 3], [0.95, 0.4, 2]]) { g.fillRect(W * x - r * px, H * y - 0.6 * px, 2 * r * px, 1.2 * px); g.fillRect(W * x - 0.6 * px, H * y - r * px, 1.2 * px, 2 * r * px); } }
  if (MARK && xs.includes('puff')) { g.fillStyle = 'rgba(150,180,210,.9)'; for (const [x, y, r] of [[0.06, 0.45, 4], [0.1, 0.4, 3]]) g.fillRect(W * x - r * px, H * y - r * px, 2 * r * px, 2 * r * px); }
  F.t.needsUpdate = true;
}
function drawChibiMouth(F, cfg, f) {
  const { g, W, H } = F;
  const ex = CHIBI[chibiExpr(f)] || CHIBI.bingung, m = f.chibiMouth || ex.m, px = W / 80, [mx, my] = [cfg.mouth[0] * W, cfg.mouth[1] * H], D = '#3a1414', R = '#e0707a', o = f.open ?? 0.5;
  g.fillStyle = D;
  if (m === 'dot') g.fillRect(mx - 1.5 * px, my - 1 * px, 3 * px, 2 * px);
  else if (m === 'flat') g.fillRect(mx - 3.5 * px, my - 0.8 * px, 7 * px, 1.6 * px);
  else if (m === 'o') { const w = 4.5 * px, h = (2.5 + 2.5 * o) * px; g.fillRect(mx - w / 2 - px * 0.6, my - h / 2 - px * 0.6, w + 1.2 * px, h + 1.2 * px); g.fillStyle = R; g.fillRect(mx - w / 2, my - h / 2, w, h); }
  else if (m === 'open') { const w = 9 * px, h = (4 + 4 * o) * px; g.fillRect(mx - w / 2 - px * 0.7, my - h / 2 - px * 0.7, w + 1.4 * px, h + 1.4 * px); g.fillStyle = '#a8343c'; g.fillRect(mx - w / 2, my - h / 2, w, h); g.fillStyle = R; g.fillRect(mx - w * 0.32, my, w * 0.64, h * 0.5); g.fillStyle = '#fff'; g.fillRect(mx - w / 2, my - h / 2, w, 1.2 * px); }
  else if (m === 'wavy') { for (let k = 0; k < 4; k++) g.fillRect(mx - 4 * px + k * 2 * px, my + (k % 2 ? -px : 0), 2 * px, 1.4 * px); }
  else if (m === 'frown') { g.fillRect(mx - 3 * px, my, 1.5 * px, 1.4 * px); g.fillRect(mx - 1.5 * px, my - px, 3 * px, 1.4 * px); g.fillRect(mx + 1.5 * px, my, 1.5 * px, 1.4 * px); }
  else if (m === 'smirk') { g.fillRect(mx - 3 * px, my, 1.5 * px, 1.4 * px); g.fillRect(mx - 1.5 * px, my + px, 3 * px, 1.4 * px); g.fillRect(mx + 1.5 * px, my, 1.5 * px, 1.4 * px); }
  F.t.needsUpdate = true;
}

// ---------------- 20-expression set (Irav's sheets for Satria + Budi): setFace({ expr: 'smug', open }) ----------------
// e: eye style per eye [L, R]; b: brow; m: mouth; x: extras. Eye: { t: 'lid'|'wide'|'arc'|'xL'|'xR'|'line'|'star', lid, tilt (inner side lower), low (lower lid), pd: [dx, dy] }
const L_ = (lid, tilt = 0, pd = [0, 0], low = 0) => ({ t: 'lid', lid, tilt, pd, low });
const EXPR = {
  neutral: { e: [L_(0.4), L_(0.4)], b: 'flat', m: 'flat' },
  cool: { e: [L_(0.5, 0, [0.6, 0]), L_(0.5, 0, [0.6, 0])], b: 'flat', m: 'smirk' },
  smug: { e: [L_(0.55, -0.1, [0.2, 0], 0.25), L_(0.55, -0.1, [0.2, 0], 0.25)], b: 'tilt', m: 'smirk', x: ['blush'] },
  bored: { e: [L_(0.62, 0, [0.4, 0.3]), L_(0.62, 0, [0.4, 0.3])], b: 'low', m: 'flat' },
  annoyed: { e: [L_(0.42, 0.35), L_(0.42, 0.35)], b: 'in', m: 'frown', x: ['vein'] },
  surprised: { e: [{ t: 'wide' }, { t: 'wide' }], b: 'up', m: 'o', x: ['!!'] },
  shocked: { e: [{ t: 'wide', k: 1.2 }, { t: 'wide', k: 1.2 }], b: 'up', m: 'open', x: ['shock'] },
  happy: { e: [{ t: 'arc' }, { t: 'arc' }], b: 'up', m: 'grin', x: ['lines'] },
  laughing: { e: [{ t: 'xL' }, { t: 'xR' }], b: 'up', m: 'open', x: ['lines'] },
  sly: { e: [L_(0.5, 0.25, [0.55, 0]), L_(0.5, 0.25, [0.55, 0])], b: 'tilt', m: 'smirk', x: ['spark'] },
  serious: { e: [L_(0.45, 0.2), L_(0.45, 0.2)], b: 'in', m: 'flat' },
  determined: { e: [L_(0.42, 0.4), L_(0.42, 0.4)], b: 'in2', m: 'flat', x: ['sweat'] },
  thinking: { e: [L_(0.35, 0, [0.5, -0.6]), L_(0.35, 0, [0.5, -0.6])], b: 'oneup', m: 'flat' },
  confused: { e: [{ t: 'wide' }, L_(0.5)], b: 'oneup', m: 'o', x: ['?'] },
  embarrassed: { e: [L_(0.5, -0.2, [0.5, 0.4]), L_(0.5, -0.2, [0.5, 0.4])], b: 'sad', m: 'wavy', x: ['blush', 'sweat'] },
  sad: { e: [L_(0.55, -0.35, [0, 0.4]), L_(0.55, -0.35, [0, 0.4])], b: 'sad', m: 'frown' },
  crying: { e: [{ t: 'xL' }, { t: 'xR' }], b: 'sad', m: 'open', x: ['tears'] },
  angry: { e: [L_(0.38, 0.55), L_(0.38, 0.55)], b: 'in2', m: 'open', x: ['vein'] },
  tired: { e: [{ t: 'line' }, { t: 'line' }], b: 'sad', m: 'yawn', x: ['zzz'] },
  excited: { e: [{ t: 'star' }, { t: 'star' }], b: 'up', m: 'grin', x: ['lines', 'spark'] },
};
function drawExprFace(F, cfg, f) {
  const { g, W, H } = F, ex = EXPR[f.expr] || EXPR.neutral, px = W / 80, D = '#1b1210', WH = '#f6f4ef', P = (u, v) => [u * W, v * H];
  g.clearRect(0, 0, W, H);
  if (cfg.cover && cfg.coverColor) { const [u0, v0, u1, v1] = cfg.cover; g.fillStyle = cfg.coverColor; g.fillRect(u0 * W, v0 * H, (u1 - u0) * W, (v1 - v0) * H); }
  const lk = f.look || [0, 0], blink = f.blink > 0.5;
  cfg.eyes.forEach(([u, v], i) => {
    const side = u < 0.5 ? -1 : 1, inner = -side, [cx, cy] = P(u, v), ew = cfg.eyeW * W, eh = cfg.eyeH * H, x0 = cx - ew / 2, x1 = cx + ew / 2, y0 = cy - eh / 2, y1 = cy + eh / 2;
    const st = blink ? { t: 'line' } : ex.e[i]; g.fillStyle = D; g.strokeStyle = D; g.lineCap = 'square';
    if (st.t === 'lid') {
      const xin = inner > 0 ? x1 : x0, xout = inner > 0 ? x0 : x1, yOut = y0 + eh * Math.max(0, st.lid - st.tilt * 0.4), yIn = y0 + eh * Math.min(0.9, st.lid + st.tilt * 0.45), yb = y1 - eh * (st.low || 0);
      g.save(); g.beginPath(); g.moveTo(xout, yOut); g.lineTo(xin, yIn); g.lineTo(xin, yb); g.lineTo(xout, yb); g.closePath(); g.fillStyle = WH; g.fill(); g.clip();
      const pk = (cfg.pupilK || 0.42) * ew, dz = cfg.derp && f.expr === 'neutral' ? cfg.derp[i] : [0, 0];
      const pxc = cx + ((st.pd[0] + lk[0]) * 0.3 * side * (st.pd[0] ? 1 : 0) + (st.pd[0] ? 0 : lk[0] * 0.25) + dz[0]) * ew, pyc = (yOut + yIn) / 2 + (yb - (yOut + yIn) / 2) * 0.55 + (st.pd[1] + lk[1]) * eh * 0.2 + dz[1] * eh;
      g.fillStyle = D; g.fillRect(pxc - pk / 2, pyc - pk / 2, pk, pk); g.fillStyle = '#fff'; g.fillRect(pxc - pk / 2 + pk * 0.15, pyc - pk / 2 + pk * 0.15, pk * 0.28, pk * 0.28);
      g.restore(); g.fillStyle = D; g.lineWidth = 2.6 * px; g.beginPath(); g.moveTo(xout - px, yOut); g.lineTo(xin + px * inner, yIn); g.stroke();
      if (st.low) { g.lineWidth = 1.4 * px; g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke(); }
    } else if (st.t === 'wide') {
      const k = st.k || 1.1, w2 = ew * k, h2 = eh * k * 1.1; g.fillStyle = WH; g.fillRect(cx - w2 / 2, cy - h2 / 2, w2, h2); g.fillStyle = D; const pk = ew * 0.24; g.fillRect(cx - pk / 2 + lk[0] * ew * 0.2, cy - pk / 2, pk, pk);
    } else if (st.t === 'arc') { g.lineWidth = 2.8 * px; g.beginPath(); g.moveTo(x0, cy + eh * 0.15); g.lineTo(cx - ew * 0.15, cy - eh * 0.2); g.lineTo(cx + ew * 0.15, cy - eh * 0.2); g.lineTo(x1, cy + eh * 0.15); g.stroke(); }
    else if (st.t === 'xL' || st.t === 'xR') { const s2 = st.t === 'xL' ? 1 : -1; g.lineWidth = 2.8 * px; g.beginPath(); g.moveTo(cx - s2 * ew * 0.38, cy - eh * 0.32); g.lineTo(cx + s2 * ew * 0.3, cy); g.lineTo(cx - s2 * ew * 0.38, cy + eh * 0.32); g.stroke(); }
    else if (st.t === 'line') { g.lineWidth = 2.6 * px; g.beginPath(); g.moveTo(x0, cy + eh * 0.05); g.quadraticCurveTo(cx, cy + eh * 0.2, x1, cy + eh * 0.05); g.stroke(); }
    else if (st.t === 'star') { g.fillStyle = D; g.fillRect(x0, y0, ew, eh); g.fillStyle = '#ffe36b'; const r = Math.min(ew, eh) * 0.38; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.32 : r; g.lineTo(cx + Math.sin(a) * rr, cy - Math.cos(a) * rr); } g.closePath(); g.fill(); }
    // brow
    const bw = ew * 1.15, bt = 3.6 * px * (cfg.browW || 1), by = y0 - eh * 0.28;
    let ang = 0, dy = 0; const bs = ex.b;
    if (bs === 'in') ang = 0.25 * inner; else if (bs === 'in2') ang = 0.45 * inner; else if (bs === 'sad') ang = -0.3 * inner; else if (bs === 'up') dy = -eh * 0.18; else if (bs === 'low') dy = eh * 0.08; else if (bs === 'tilt') ang = 0.12 * inner;
    if (bs === 'oneup' && side > 0) { dy = -eh * 0.28; ang = -0.25 * inner; }
    g.save(); g.translate(cx, by + dy); g.rotate(ang); g.fillStyle = '#2a1a14'; g.fillRect(-bw / 2, -bt / 2, bw, bt); g.restore();
  });
  // mouth
  const [mx, my] = P(cfg.mouth[0], cfg.mouth[1]), o = f.open ?? 0.6, M = (f.talk && !['open', 'grin', 'yawn'].includes(ex.m)) ? 'talk' : ex.m === 'flat' && f.open > 0.15 ? 'talk' : (f.expr === 'neutral' && cfg.defMouth === 'derp') ? 'derp' : ex.m, R = '#e0707a', DR = '#4a1414', funny = cfg.funny;
  g.fillStyle = D;
  const openMouth = (w, h, tooth) => { g.fillStyle = DR; g.beginPath(); g.moveTo(mx - w / 2, my - h * 0.35); g.lineTo(mx + w / 2, my - h * 0.35); g.lineTo(mx + w * 0.38, my + h * 0.55); g.lineTo(mx - w * 0.38, my + h * 0.55); g.closePath(); g.fill();
    g.fillStyle = R; g.fillRect(mx - w * 0.25, my + h * 0.1, w * 0.5, h * 0.42); g.fillStyle = '#f7f3ea'; if (tooth) g.fillRect(mx - w * 0.3, my - h * 0.35, w * 0.16, h * 0.32); else g.fillRect(mx - w / 2, my - h * 0.35, w, h * 0.16);
    if (funny) { g.fillStyle = 'rgba(170,215,255,.95)'; g.fillRect(mx + w * 0.28, my + h * 0.45, 2.6 * px, 4.5 * px); } };
  if (M === 'flat') g.fillRect(mx - 5 * px, my - px, 10 * px, 2 * px);
  else if (M === 'talk') openMouth(13 * px, (5 + 9 * o) * px, funny);
  else if (M === 'smirk') { g.fillRect(mx - 5 * px, my, 8 * px, 2 * px); g.fillRect(mx + 3 * px, my - 2 * px, 3 * px, 2 * px); }
  else if (M === 'o') { g.fillStyle = DR; g.fillRect(mx - 2.6 * px, my - 2.4 * px, 5.2 * px, 5.6 * px); }
  else if (M === 'open') openMouth(18 * px, (12 + 5 * o) * px, funny);
  else if (M === 'derp') openMouth(12 * px, 8 * px, true);
  else if (M === 'grin') openMouth(19 * px, (9 + 4 * o) * px, funny);
  else if (M === 'frown') { g.fillRect(mx - 5 * px, my + px, 3 * px, 2 * px); g.fillRect(mx - 2.5 * px, my - 0.5 * px, 5 * px, 2 * px); g.fillRect(mx + 2 * px, my + px, 3 * px, 2 * px); }
  else if (M === 'wavy') { for (let k = 0; k < 5; k++) g.fillRect(mx - 6 * px + k * 2.6 * px, my + (k % 2 ? -px : 0), 2.6 * px, 1.8 * px); }
  else if (M === 'yawn') { g.fillStyle = DR; g.beginPath(); g.ellipse(mx, my + px, 4.5 * px, 6 * px, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = R; g.fillRect(mx - 2.5 * px, my + 2 * px, 5 * px, 3 * px); }
  // extras
  const xs = (ex.x || []).concat(f.blush > 0.4 ? ['blush'] : [], f.sweat ? ['sweat'] : []);
  const [lu, lv] = cfg.eyes[0], [ru] = cfg.eyes[1];
  if (xs.includes('blush')) { g.fillStyle = 'rgba(232,90,100,.55)'; for (const u of [lu, ru]) g.fillRect(u * W - 6 * px, (lv + cfg.eyeH * 0.85) * H, 12 * px, 4 * px); }
  if (xs.includes('tears')) { g.fillStyle = 'rgba(120,190,250,.95)'; for (const u of [lu, ru]) g.fillRect(u * W - 2.5 * px, (lv + cfg.eyeH * 0.3) * H, 5 * px, H * 0.5); }
  if (xs.includes('sweat')) { g.fillStyle = 'rgba(140,200,255,.95)'; g.fillRect(W * 0.9, H * 0.12, 3.5 * px, 6 * px); }
  if (xs.includes('vein')) { g.fillStyle = '#d8323a'; const x = W * 0.86, y = H * 0.1; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + a * 3 * px - 1.5 * px, y + b * px - 2.5 * px, 3 * px, 5 * px); g.fillRect(x + a * px - 2.5 * px, y + b * 3 * px - 1.5 * px, 5 * px, 3 * px); } }
  if (xs.includes('!!')) { g.fillStyle = '#ffffff'; g.font = `900 ${14 * px}px M, sans-serif`; g.fillText('!!', W * 0.02, H * 0.65); }
  if (xs.includes('?')) { g.fillStyle = '#2b2b33'; g.font = `900 ${14 * px}px M, sans-serif`; g.fillText('?', W * 0.88, H * 0.6); }
  if (xs.includes('zzz')) { g.fillStyle = '#3b6fd8'; g.font = `900 ${9 * px}px M, sans-serif`; g.fillText('zZ', W * 0.8, H * 0.95); }
  if (xs.includes('spark') || xs.includes('lines') || xs.includes('shock')) { g.fillStyle = xs.includes('shock') ? '#ffffff' : '#ffd23f'; for (const [x, y, a] of [[0.06, 0.15, -0.6], [0.94, 0.15, 0.6], [0.04, 0.35, -0.2]]) { g.save(); g.translate(W * x, H * y); g.rotate(a); g.fillRect(-1 * px, -4 * px, 2 * px, 8 * px); g.restore(); } }
  F.t.needsUpdate = true;
}
function drawScreen(S, f) {   // Reyhan's TV-head screen: pixel emoticon eyes
  const { g, W, H } = S; g.fillStyle = '#1d1a1c'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f2efe6'; const px = W / 60, b = (x, y, w = 1, h = 1) => g.fillRect(x * px, y * px, w * px, h * px);
  const cy = H / px / 2 - 1;
  if (f.screen === 'shout') { for (const [x0, s] of [[16, 1], [40, -1]]) for (let k = 0; k < 4; k++) { b(x0 + s * k, cy - 3 + k, 2, 2); b(x0 + s * k, cy + 3 - k, 2, 2); } }   // > <
  else if (f.screen === 'happy') { for (const x0 of [14, 38]) { b(x0, cy, 2, 2); b(x0 + 2, cy - 2, 2, 2); b(x0 + 4, cy - 3, 2, 2); b(x0 + 6, cy - 2, 2, 2); b(x0 + 8, cy, 2, 2); } }
  else { b(16, cy - 2, 4, 5); b(40, cy - 2, 4, 5); }
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1);
  S.t.needsUpdate = true;
}

// ---------------- palm / sole sockets ----------------
// For each Hand / Foot bone: centre of the bind-pose vertices whose strongest weight is that bone (or its fingers / toes);
// sole = that centre dropped to the lowest foot vertex. Stored as child Object3Ds of the bones, so they follow every pose.
function addSockets(model, bones) {
  model.updateMatrixWorld(true); let sk = null; model.traverse((o) => { if (o.isSkinnedMesh && !sk && o.visible !== false) sk = o; }); if (!sk) return;
  const si = sk.geometry.attributes.skinIndex, sw = sk.geometry.attributes.skinWeight, N = si.count, B = sk.skeleton.bones, v = new THREE.Vector3();
  const owner = (bn) => { const m = bn.match(/^([LR])_(Hand|Foot)$/); if (m) return m[1] + '_' + m[2];
    const f = bn.match(/^([LR])_(Thumb|Index|Middle|Ring|Pinky|Finger)/); if (f) return f[1] + '_Hand'; const t = bn.match(/^([LR])_Toe/); if (t) return t[1] + '_Foot'; return null; };
  const acc = {};
  for (let i = 0; i < N; i++) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } }
    const o = owner(B[bi].name); if (!o) continue; sk.getVertexPosition(i, v); sk.applyBoneTransform(i, v); v.applyMatrix4(sk.matrixWorld);
    const a = acc[o] || (acc[o] = { n: 0, s: new THREE.Vector3(), minY: 1e9 }); a.n++; a.s.add(v); a.minY = Math.min(a.minY, v.y); }
  for (const [o, a] of Object.entries(acc)) { const b = bones[o]; if (!b || a.n < 30) continue; const c = a.s.multiplyScalar(1 / a.n);
    const isFoot = o.endsWith('Foot'); if (isFoot) c.y = a.minY;
    const sock = new THREE.Object3D(); sock.name = o.replace('Hand', 'Palm').replace('Foot', 'Sole'); b.updateMatrixWorld(true); sock.position.copy(b.worldToLocal(c.clone())); b.add(sock); bones[sock.name] = sock; }
}

// ---------------- character loader ----------------
export async function loadChar(name, { scale = 1.75, rotY = 0, donor = null, srcRotY = 0 } = {}) {
  const gl = donor ? { scene: await loadCharFromDonor(name, donor, { rotY: srcRotY }), animations: [] } : await loader.loadAsync(`lo/${name}.glb`);
  const model = gl.scene; model.rotation.y = rotY;
  const root = new THREE.Group(); root.name = name; root.add(model); root.scale.setScalar(scale);
  let skinned = null; const bones = {};
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) { softenMap(o.material, 0.8); addRim(o.material); o.material.metalness = 0; o.material.roughness = Math.max(0.6, o.material.roughness ?? 0.8); } }
    if (o.isSkinnedMesh) skinned = o; if (o.isBone) bones[o.name] = o; });
  if (FACES[name]?.skinTint) { const [kr, kg, kb] = FACES[name].skinTint; const done = new Set(); model.traverse((o) => { const m = o.isMesh && o.material, t = m && m.map; if (!t || !t.image || done.has(t)) return; done.add(t);
    const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); if (mx < 90 || r < gg || gg < b || (mx - mn) / mx < 0.25) continue;   // warm skin tones only (hair, black clothes, white chain excluded)
      a[i] = r * kr; a[i + 1] = gg * kg; a[i + 2] = b * kb; }
    g.putImageData(d, 0, 0); const nt = new THREE.CanvasTexture(c); nt.flipY = t.flipY; nt.colorSpace = t.colorSpace; nt.wrapS = t.wrapS; nt.wrapT = t.wrapT; nt.anisotropy = 8; nt.channel = t.channel; nt.userData.soft = true; m.map = nt; m.needsUpdate = true; }); }
  root.updateMatrixWorld(true);
  addSockets(model, bones);   // L_Palm / R_Palm / L_Sole / R_Sole: what the character holds or stands on (not the wrist / ankle joint)
  const rest = {}; for (const [n, b] of Object.entries(bones)) rest[n] = b.quaternion.clone();
  const C = { name, root, model, bones, rest, skinned, clips: gl.animations };
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(40,30,50,0.75)'); gr.addColorStop(0.55, 'rgba(40,30,50,0.35)'); gr.addColorStop(1, 'rgba(40,30,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
    blob.rotation.x = -Math.PI / 2; blob.renderOrder = 1; C.blob = blob;
    // ?look=k2 (globalThis.LOOK_K2, 5 Des, sinematografer): kontak lembut ala Kacaurus: hijau-abu netral (bukan ungu), tengah ~0,27 (gelap kontak ~1,4x), jatuh cepat. Default MATI = tekstur lama persis.
    const c2 = document.createElement('canvas'); c2.width = c2.height = 128; { const g2 = c2.getContext('2d'), gr2 = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr2.addColorStop(0, 'rgba(58,62,48,0.30)'); gr2.addColorStop(0.35, 'rgba(58,62,48,0.19)'); gr2.addColorStop(0.7, 'rgba(58,62,48,0.05)'); gr2.addColorStop(1, 'rgba(58,62,48,0)'); g2.fillStyle = gr2; g2.fillRect(0, 0, 128, 128); }
    const mapOld = blob.material.map, mapK2 = new THREE.CanvasTexture(c2);
    blob.onBeforeRender = () => { const m = globalThis.LOOK_K2 === undefined ? /[?&]look=k2/.test(location.search) : globalThis.LOOK_K2; const w = m ? mapK2 : mapOld; if (blob.material.map !== w) blob.material.map = w; }; }
  // face plane, ray-cast onto the face surface (model space), parented to the Head bone
  const cfg = FACES[name];
  if (cfg && bones.Head) {
    root.updateMatrixWorld(true);
    const probe = (x, y) => {      // front surface z (model space, before rotY) at (x, y)
      const ray = new THREE.Raycaster(), inv = model.matrixWorld.clone().invert();
      ray.set(V(x, y, 1).applyAxisAngle(V(0, 1, 0), -rotY).applyMatrix4(model.matrixWorld), V(0, 0, -1).applyAxisAngle(V(0, 1, 0), -rotY).transformDirection(model.matrixWorld));
      const h = ray.intersectObject(skinned, true)[0]; if (h) return h.point.clone().applyMatrix4(inv).applyAxisAngle(V(0, 1, 0), rotY).z;
      return surf(x, y).z;          // ray missed (donor-rigged meshes): use the bind-pose vertices instead
    };
    // front-most bind-pose vertex near (x, y) in face space (model space, rotY undone): { z, uv }
    function surf(x, y, r = 0.006) {
      const M = model.matrixWorld.clone().invert().multiply(skinned.matrixWorld), p = skinned.geometry.attributes.position, uvA = skinned.geometry.attributes.uv, v = V();
      let best = null, bz = -1e9;
      for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(M).applyAxisAngle(V(0, 1, 0), rotY);
        if (Math.abs(v.x - x) < r && Math.abs(v.y - y) < r && v.z > bz) { bz = v.z; best = i; } }
      return best === null ? { z: 0.15, uv: null } : { z: bz, uv: uvA ? new THREE.Vector2(uvA.getX(best), uvA.getY(best)) : null };
    }
    const cx = (cfg.x0 + cfg.x1) / 2, zFront = probe(cx, cfg.probeY ?? (cfg.y0 + cfg.y1) / 2);
    C.faceZ = zFront; window._faceZ = { ...(window._faceZ || {}), [name]: zFront };
    const mk = (box, zoff, zAbs) => {
      const F = faceCanvas(box);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(box.x1 - box.x0, box.y1 - box.y0), new THREE.MeshStandardMaterial({ map: F.t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 }));
      // place in model space then reparent under the head bone keeping the world transform
      const holder = new THREE.Object3D(); holder.position.set((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, (zAbs ?? zFront) + zoff); holder.position.applyAxisAngle(V(0, 1, 0), -rotY); holder.rotation.y = -rotY;
      model.add(holder); holder.add(m); holder.updateMatrixWorld(true); bones.Head.attach(holder);
      return F;
    };
    const sampleAt = (sx, sy, fallback) => {     // albedo of the model texture under a face-space point
      const ray = new THREE.Raycaster();
      ray.set(V(sx, sy, 1).applyAxisAngle(V(0, 1, 0), -rotY).applyMatrix4(model.matrixWorld), V(0, 0, -1).applyAxisAngle(V(0, 1, 0), -rotY).transformDirection(model.matrixWorld));
      let h = ray.intersectObject(skinned || model, true)[0]; if (!h) { const q = surf(sx, sy); if (q.uv) h = { uv: q.uv, object: skinned }; }
      const map = h && h.object.material && h.object.material.map;
      if (h && h.uv && map && map.image) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const u = h.uv.x, v = map.flipY ? 1 - h.uv.y : h.uv.y, d = g.getImageData(Math.floor(u * (im.width - 1)) - 2, Math.floor(v * (im.height - 1)) - 2, 5, 5).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
        return `rgb(${Math.round(r / 25)},${Math.round(gg / 25)},${Math.round(b / 25)})`; } return fallback;
    };
    if ((cfg.cover || cfg.iman) && cfg.skinProbe) cfg.coverColor = sampleAt(...cfg.skinProbe, cfg.skin);
    if (cfg.iman) { const I = cfg.iman; I.lidColor = sampleAt(...(I.lidProbe || [0, I.eyes[0][1]]), cfg.coverColor || cfg.skin); I.browColor = sampleAt(...(I.browProbe || [0, I.brows[0][1]]), I.lidColor); }
    if (cfg.hairProbe) cfg.bangsColor = sampleAt(...cfg.hairProbe, '#4a2a28');
    C.face = mk(cfg, 0.002);
    if (cfg.screen) { const sc = cfg.screen; C.screen = mk(sc, 0.004, probe((sc.x0 + sc.x1) / 2, (sc.y0 + sc.y1) / 2)); }
    if (cfg.chibi) { let z = -1e9; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) z = Math.max(z, probe(cfg.x0 + (cfg.x1 - cfg.x0) * i / 6, cfg.y0 + (cfg.y1 - cfg.y0) * j / 4)); C.lens = mk(cfg, 0.004, z); }   // marks plane in front of the fringe
    else if (cfg.iman) { let z = -1e9; for (const [x, y] of cfg.iman.eyes) for (const dx of [-0.02, 0, 0.02]) for (const dy of [-0.008, 0, 0.008]) z = Math.max(z, probe(x + dx, y + dy));   // bidang depan: kelopak + alis, di atas mata/kacamata
      C.lens = mk(cfg, 0.003, Math.min(z, probe(cfg.x0 / 2 + cfg.x1 / 2, cfg.probeY ?? cfg.y0) + (cfg.iman.lensMax ?? 0.02))); }
    else if (cfg.eyesFront) { let z = -1e9; const ey = cfg.y1 - (cfg.y1 - cfg.y0) * cfg.eyes[0][1];
      for (const [u] of cfg.eyes) for (const dx of [-0.012, 0, 0.012]) for (const dy of [-0.008, 0, 0.008]) z = Math.max(z, probe(cfg.x0 + (cfg.x1 - cfg.x0) * u + dx, ey + dy));
      C.lens = mk(cfg, 0.002, z); }
    else if (cfg.glasses) { C.lens = mk(cfg, 0.003, probe(cfg.x0 + (cfg.x1 - cfg.x0) * cfg.eyes[0][0], cfg.y1 - (cfg.y1 - cfg.y0) * cfg.eyes[0][1])); }
    C.setFace = (f) => { if (cfg.iman) { drawIFace(C.face, C.lens, cfg, f); return; } if (cfg.mawar) { drawMawarFace(C.face, cfg, f); return; } if (cfg.beam) { drawBeamFace(C.face, cfg, f); return; } if (f.expr && cfg.exprStyle) { drawExprFace(C.face, cfg, f); return; } if (cfg.chibi) { drawChibiEyes(C.face, cfg, f, 'face'); drawChibiMouth(C.face, cfg, f); if (C.lens) drawChibiEyes(C.lens, cfg, f, 'marks'); return; } if (C.lens) { drawFace(C.face, { ...cfg, eyes: null }, f); drawFace(C.lens, cfg, { ...f, mouth: 'none' }); } else drawFace(C.face, cfg, f); if (C.screen) drawScreen(C.screen, f); };
    C.setFace({});
  }
  return C;
}

// ---------------- posing helpers ----------------
export function resetPose(C) { for (const [n, b] of Object.entries(C.bones)) b.quaternion.copy(C.rest[n]); if (C.restHip) C.bones.Hip.position.copy(C.restHip); if (C.hands) C.hands.reset(); }   // tangan voxel (gjhand.js): jari kembali ke rileks
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _a = V(), _b = V();
// rotate `bone` so that the direction bone->child points at world target
export function aim(bone, child, target, weight = 1) {
  bone.updateWorldMatrix(true, true);
  const bp = bone.getWorldPosition(_a), cp = child.getWorldPosition(_b);
  const cur = cp.sub(bp).normalize(), want = target.clone().sub(bp).normalize();
  _q.setFromUnitVectors(cur, want);
  // Part 3 (IK_ITER, popscan): arah sekarang hampir BERLAWANAN dengan arah tujuan (lengan menggantung -> tangan ke kepala) = rotasi 180 derajat dengan sumbu sembarang; sumbu itu loncat antar frame
  // (Upperarm 130-173 derajat dalam 1 frame, telapak 60-400 px). Dua langkah lewat arah tengah yang deterministik (tegak lurus 'cur', dari depan badan), dicampur mulus mulai dot < -0.3.
  if (globalThis.IK_ITER) { const dt = cur.dot(want), x = Math.min(1, Math.max(0, (-0.3 - dt) / 0.6)), v = x * x * (3 - 2 * x);
    if (v > 0.001) { const R = globalThis.__IK_F || new THREE.Vector3(0, 0, 1); let pp = R.clone().addScaledVector(cur, -R.dot(cur)); if (pp.lengthSq() < 0.04) pp = new THREE.Vector3(0, 1, 0).addScaledVector(cur, -cur.y); pp.normalize();
      const mid = cur.clone().lerp(pp, v).normalize(); _q.copy(new THREE.Quaternion().setFromUnitVectors(mid, want).multiply(new THREE.Quaternion().setFromUnitVectors(cur, mid))); } }
  if (weight < 1) _q.slerp(new THREE.Quaternion(), 1 - weight);
  const bw = bone.getWorldQuaternion(new THREE.Quaternion()), pw = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(pw.invert().multiply(_q.multiply(bw)));
  bone.updateWorldMatrix(false, true);
}
// two-bone IK (upper -> lower -> end) to reach target, knee/elbow bends towards pole (world point)
export function ik(upper, lower, end, target, pole) {
  upper.updateWorldMatrix(true, true);
  const A = upper.getWorldPosition(V()), B = lower.getWorldPosition(V()), Cc = end.getWorldPosition(V());
  const l1 = A.distanceTo(B), l2 = B.distanceTo(Cc);
  const T = target.clone(), d = Math.min(l1 + l2 - 1e-4, Math.max(1e-4, A.distanceTo(T)));
  const dir = T.clone().sub(A).normalize();
  const a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const pv = pole.clone().sub(A);
  // Part 3 (IK_ITER, popscan 6 Des): bila arah target hampir SEJAJAR dengan vektor pole, komponen tegak lurusnya ~0 lalu dinormalisasi -> siku berbalik sisi (lengan loncat 70-160 derajat dalam 1 frame).
  // Pole dicampur mulus ke arah 'siku ke belakang' (globalThis.__IK_F = depan badan, diisi pemanggil) saat sudut pole-target < ~30 derajat.
  if (globalThis.IK_ITER && globalThis.__IK_F) { const L0 = pv.length(); if (L0 > 1e-6) { const sn = pv.clone().addScaledVector(dir, -pv.dot(dir)).length() / L0, x = Math.min(1, Math.max(0, (sn - 0.15) / 0.35)), u = x * x * (3 - 2 * x);
    if (u < 0.999) { const fb = globalThis.__IK_F.clone().multiplyScalar(-1).normalize(); pv.multiplyScalar(u).addScaledVector(fb, (1 - u) * L0); } } }
  const perp = pv.sub(dir.clone().multiplyScalar(pv.dot(dir))).normalize();
  const knee = A.clone().add(dir.clone().multiplyScalar(Math.cos(a) * l1)).add(perp.multiplyScalar(Math.sin(a) * l1));
  aim(upper, lower, knee); aim(lower, end, A.clone().add(dir.multiplyScalar(d)));
}
export function wpos(C, name) { return C.bones[name].getWorldPosition(V()); }

// ---------------- motorbike: align the long axis to +x (front = +x) ----------------
export async function loadMotor(name, scale = 1.95) {
  const g = (await loader.loadAsync(`lo/${name}.glb`)).scene;
  const pts = []; g.updateMatrixWorld(true);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; softenMap(o.material, 1.4); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 7) pts.push(V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(o.matrixWorld)); } });
  let mx = 0, mz = 0; pts.forEach((p) => { mx += p.x; mz += p.z; }); mx /= pts.length; mz /= pts.length;
  let sxx = 0, szz = 0, sxz = 0; pts.forEach((p) => { const x = p.x - mx, z = p.z - mz; sxx += x * x; szz += z * z; sxz += x * z; });
  let ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);                       // principal axis angle in xz
  // front end = the end with the tallest points (mirrors / handlebar)
  const ca = Math.cos(ang), sa = Math.sin(ang); let hiPos = 0, hiNeg = 0;
  pts.forEach((p) => { const u = (p.x - mx) * ca + (p.z - mz) * sa; if (p.y > 0.6) { if (u > 0) hiPos++; else hiNeg++; } });
  if (hiNeg > hiPos) ang += Math.PI;
  const inner = new THREE.Group(); inner.add(g); g.position.set(-mx, 0, -mz);
  const root = new THREE.Group(); root.add(inner); inner.rotation.y = ang; root.scale.setScalar(scale);
  root.updateMatrixWorld(true);
  return { root, angle: ang };
}

// ---------------- clip retargeting (Tripo skeletons share bone names; apply rotation deltas from rest) ----------------
// src: { rest: {bone: Quaternion}, hip: Vector3 (rest local position of Hip) } of the skeleton the clip was made on
// motion library from a motion-only GLB (e.g. lo/mawar_motions.glb: 92 Tripo clips, same 78-joint skeleton as every GajeLu character)
export async function loadMotions(url = 'motions/mawar_motions.glb') {
  const g = await loader.loadAsync(url); const rest = {}; let hip = null;
  g.scene.traverse((o) => { if (o.name) { rest[o.name] = o.quaternion.clone(); if (o.name === 'Hip') hip = o.position.clone(); } });
  return { rest, hip, clips: Object.fromEntries(g.animations.map((c) => [c.name, c])), names: g.animations.map((c) => c.name) };
}
export function makeSource(C) { return { rest: C.rest, hip: C.bones.Hip.position.clone(), clips: Object.fromEntries(C.clips.map((c) => [c.name, c])) }; }
const _qa = new THREE.Quaternion(), _qd = new THREE.Quaternion();
export function clipPose(C, src, name, t, { weight = 1, inPlace = true, loop = true, hipScale = 1 } = {}) {
  const clip = src.clips[name]; if (!clip) return null;
  const tt = loop ? ((t % clip.duration) + clip.duration) % clip.duration : Math.min(t, clip.duration - 1e-3);
  let root = null;
  for (const tr of clip.tracks) {
    const dot = tr.name.lastIndexOf('.'), bn = tr.name.slice(0, dot), prop = tr.name.slice(dot + 1), b = C.bones[bn];
    if (!b || !src.rest[bn]) continue;
    const it = tr.userData_i || (tr.userData_i = tr.createInterpolant()); const v = it.evaluate(tt);
    if (prop === 'quaternion') {
      _qa.fromArray(v); _qd.copy(src.rest[bn]).invert().multiply(_qa);
      const target = C.rest[bn].clone().multiply(_qd);
      if (weight >= 1) b.quaternion.copy(target); else b.quaternion.slerp(target, weight);
    } else if (prop === 'position' && bn === 'Hip') {
      const d = new THREE.Vector3().fromArray(v).sub(src.hip).multiplyScalar(hipScale);
      root = d.clone();
      const restHip = C.restHip || (C.restHip = C.bones.Hip.position.clone());
      const off = inPlace ? new THREE.Vector3(0, d.y, 0) : d;
      b.position.copy(restHip).addScaledVector(off, weight);
    }
  }
  if (C.hands && C.hands.idle) C.hands.idle(t);      // jari rileks bernapas halus selama klip (setHand sesudahnya menimpa)
  return root;
}

// ---------------- rig an unrigged T-pose Tripo model with a donor's skeleton (nearest bone segment weights) ----------------
const MAIN = ['Hip', 'Waist', 'Spine01', 'Spine02', 'NeckTwist01', 'Head', 'L_Clavicle', 'L_Upperarm', 'L_Forearm', 'L_Hand', 'R_Clavicle', 'R_Upperarm', 'R_Forearm', 'R_Hand',
  'L_Thigh', 'L_Calf', 'L_Foot', 'R_Thigh', 'R_Calf', 'R_Foot'];
const CHILD = { Hip: 'Waist', Waist: 'Spine01', Spine01: 'Spine02', Spine02: 'NeckTwist01', NeckTwist01: 'Head', L_Clavicle: 'L_Upperarm', L_Upperarm: 'L_Forearm', L_Forearm: 'L_Hand',
  R_Clavicle: 'R_Upperarm', R_Upperarm: 'R_Forearm', R_Forearm: 'R_Hand', L_Thigh: 'L_Calf', L_Calf: 'L_Foot', R_Thigh: 'R_Calf', R_Calf: 'R_Foot' };
// measured on the textured T-pose with a ruler (armview.html, 30 Nov): x of shoulder / elbow / wrist in the fitted model space (same both sides)
const ARM_FIX = { wati: { sh: 0.17, el: 0.29, wr: 0.355 }, ucup: { sh: 0.19, el: 0.24, wr: 0.285 } };
function fitSkeletonToBody(geo, dsk, bones, byName, P, name = '') {
  const BP = geo.attributes.position.array, NB = BP.length / 3;
  // donor mesh in its bind pose (world)
  const dg = dsk.geometry.attributes.position, AP = new Float32Array(dg.count * 3), v = new THREE.Vector3();
  for (let k = 0; k < dg.count; k++) { v.fromBufferAttribute(dg, k).applyMatrix4(dsk.matrixWorld); AP[k * 3] = v.x; AP[k * 3 + 1] = v.y; AP[k * 3 + 2] = v.z; }
  const H = Math.max(...[...Array(NB).keys()].filter((k) => k % 7 === 0).map((k) => BP[k * 3 + 1]));
  const pct = (arr, q) => { if (!arr.length) return 0; const a = Float32Array.from(arr).sort(); return a[Math.min(a.length - 1, Math.floor(q * (a.length - 1)))]; };
  const halfW = (PA, y0, y1, side) => { const xs = []; for (let k = 0; k < PA.length / 3; k++) { const y = PA[k * 3 + 1], x = PA[k * 3]; if (y >= y0 && y <= y1 && x * side > 0) xs.push(Math.abs(x)); } return pct(xs, 0.97); };
  const has = (n) => byName[n] !== undefined, set = (n, w) => { const b = bones[byName[n]]; b.parent.updateMatrixWorld(true); b.position.copy(b.parent.worldToLocal(w.clone())); b.updateMatrixWorld(true); };
  const out = { L: null, R: null, LF: null, RF: null };
  const shA = P('L_Upperarm'), armY0 = shA.y;
  // --- arms: torso = tall vertical extent, arm = thin horizontal slab (T-pose) ---
  let torsoL = 0, torsoR = 0;
  for (const side of [1, -1]) {
    const pre = (P('L_Upperarm').x * side > 0) ? 'L_' : 'R_';
    if (!has(pre + 'Upperarm') || !has(pre + 'Forearm') || !has(pre + 'Hand')) continue;
    const xs = [], NBIN = 80; let maxX = 0;
    const yTop = armY0 + 0.07 * H, yBot = 0.3 * H;
    for (let k = 0; k < NB; k++) { const x = BP[k * 3] * side, y = BP[k * 3 + 1]; if (x > 0 && y > yBot && y < yTop) { xs.push(x); } }
    maxX = pct(xs, 0.998); const lo = new Float32Array(NBIN).fill(1e9), hi = new Float32Array(NBIN).fill(-1e9);
    for (let k = 0; k < NB; k++) { const x = BP[k * 3] * side, y = BP[k * 3 + 1]; if (x <= 0 || y < yBot || y > yTop || x > maxX) continue; const b = Math.min(NBIN - 1, Math.floor(x / maxX * NBIN)); lo[b] = Math.min(lo[b], y); hi[b] = Math.max(hi[b], y); }
    const ext = (b) => hi[b] > lo[b] ? hi[b] - lo[b] : 0, torsoExt = Math.max(ext(1), ext(2), ext(3));
    // shoulder = where the body under the arm stops reaching down toward the waist (works for puffy sleeves too)
    const loT = yBot + 0.4 * (armY0 - yBot);
    let sb = -1; for (let b = 4; b < NBIN; b++) if (hi[b] > lo[b] && lo[b] > loT) { sb = b; break; }
    let sbE = -1; for (let b = 4; b < NBIN; b++) if (ext(b) > 0 && ext(b) < torsoExt * 0.45) { sbE = b; break; }
    const zlo = new Float32Array(NBIN).fill(1e9), zhi = new Float32Array(NBIN).fill(-1e9); for (let k = 0; k < NB; k++) { const x = BP[k * 3] * side, y = BP[k * 3 + 1]; if (x <= 0 || y < yBot || y > yTop || x > maxX) continue; const b = Math.min(NBIN - 1, Math.floor(x / maxX * NBIN)); zlo[b] = Math.min(zlo[b], BP[k * 3 + 2]); zhi[b] = Math.max(zhi[b], BP[k * 3 + 2]); }
    (globalThis.__FITP = globalThis.__FITP || []).push({ side, maxX, armY0, yTop, yBot, y: Array.from(lo).map((v, i) => [+(v).toFixed(3), +(hi[i]).toFixed(3)]), z: Array.from(zlo).map((v, i) => [+(v).toFixed(3), +(zhi[i]).toFixed(3)]) });
    (globalThis.__FITD = globalThis.__FITD || []).push({ fwm: null, side, maxX: +maxX.toFixed(3), sbLo: sb, sbExt: sbE, prof: Array.from({ length: 20 }, (_, i) => { const b = i * 4; return [+lo[b].toFixed(2), +hi[b].toFixed(2)]; }) });
    if (sb < 0) continue;
    const AF = ARM_FIX[name], shX = AF ? AF.sh : (sb / NBIN) * maxX, tipX = maxX;
    const ys = [], zs = []; for (let k = 0; k < NB; k++) { const x = BP[k * 3] * side; if (x > shX + 0.2 * (tipX - shX) && x < shX + 0.8 * (tipX - shX) && BP[k * 3 + 1] > yBot && BP[k * 3 + 1] < yTop) { ys.push(BP[k * 3 + 1]); zs.push(BP[k * 3 + 2]); } }
    const armY = pct(ys, 0.5), armZ = pct(zs, 0.5);
    // donor proportions along its own arm
    const aSh = P(pre + 'Upperarm'), aEl = P(pre + 'Forearm'), aWr = P(pre + 'Hand'); let aTip = 0; for (let k = 0; k < AP.length / 3; k++) aTip = Math.max(aTip, AP[k * 3] * side);
    let fe = (aEl.x * side - aSh.x * side) / (aTip - aSh.x * side), fw = (aWr.x * side - aSh.x * side) / (aTip - aSh.x * side);
    const X = (f) => side * (shX + f * (tipX - shX));
    { const b0 = Math.floor(sb + 0.1 * (NBIN - sb)), b1 = Math.floor(sb + 0.4 * (NBIN - sb)), ex = []; for (let b = b0; b <= b1; b++) if (ext(b) > 0) ex.push(ext(b));
      const armE = pct(ex, 0.5); let wb = -1; for (let b = Math.floor(sb + 0.35 * (NBIN - sb)); b < NBIN; b++) if (ext(b) > 0 && ext(b) < armE * 0.68) { wb = b; break; }
      if (wb > 0) { const fwm = ((wb / NBIN) * maxX - shX) / (tipX - shX); if (fwm > 0.4 && fwm < 0.92) { fe = fe * (fwm / fw); fw = fwm; } } }
    if (AF) { fe = (AF.el - shX) / (tipX - shX); fw = (AF.wr - shX) / (tipX - shX); }
    if (has(pre + 'Clavicle')) { const c = P(pre + 'Clavicle'); set(pre + 'Clavicle', new THREE.Vector3(c.x * (shX / Math.abs(aSh.x)) * 0.85, armY + (c.y - aSh.y), armZ)); }
    set(pre + 'Upperarm', new THREE.Vector3(side * shX, armY, armZ)); set(pre + 'Forearm', new THREE.Vector3(X(fe), armY, armZ)); set(pre + 'Hand', new THREE.Vector3(X(fw), armY, armZ));
    const rec = { wristX: X(fw), handI: byName[pre + 'Hand'], shX }; if (side > 0) out.R = rec; else out.L = rec;
    if (side > 0) torsoR = shX; else torsoL = shX;
    out.armLowY = armY - 0.06 * H;
  }
  // --- legs: hips from the pelvis width ratio, ankles from the soles ---
  for (const pre of ['L_', 'R_']) {
    if (!has(pre + 'Thigh') || !has(pre + 'Calf') || !has(pre + 'Foot')) continue;
    const th = P(pre + 'Thigh'), kn = P(pre + 'Calf'), ft = P(pre + 'Foot'), side = Math.sign(th.x) || 1;
    const wB = halfW(BP, th.y - 0.03 * H, th.y + 0.03 * H, side), wA = halfW(AP, th.y - 0.03 * H, th.y + 0.03 * H, side), r = Math.min(2.0, Math.max(1, wB / Math.max(1e-4, wA)));
    const xs = [], zs = []; for (let k = 0; k < NB; k++) { if (BP[k * 3 + 1] < 0.035 * H && BP[k * 3] * side > 0) { xs.push(BP[k * 3]); zs.push(BP[k * 3 + 2]); } }
    const fx = xs.length ? pct(xs, 0.5) : ft.x, fz = zs.length ? pct(zs, 0.5) - (ft.z - pct([...Array(AP.length / 3).keys()].filter((k) => AP[k * 3 + 1] < 0.035 * H && AP[k * 3] * side > 0).map((k) => AP[k * 3 + 2]), 0.5)) : ft.z;
    const T = new THREE.Vector3(th.x * r, th.y, th.z), F = new THREE.Vector3(fx, ft.y, fz), u = (th.y - kn.y) / Math.max(1e-4, th.y - ft.y);
    set(pre + 'Thigh', T); set(pre + 'Calf', new THREE.Vector3(T.x + (F.x - T.x) * u, kn.y, T.z + (F.z - T.z) * u)); set(pre + 'Foot', F);
    const rec = { ankleY: ft.y + 0.01 * H, footI: byName[pre + 'Foot'] }; if (pre === 'L_') out[side > 0 ? 'RF' : 'LF'] = rec; else out[side > 0 ? 'RF' : 'LF'] = rec;
  }
  const tL = torsoL || 0.15 * H, tR = torsoR || 0.15 * H;
  out.torsoX = (x) => (x > 0 ? tR : tL);
  if (out.armLowY === undefined) out.armLowY = armY0 - 0.06 * H;
  globalThis.__FIT = globalThis.__FIT || {}; globalThis.__FIT[dsk.name || 'b'] = { tL, tR, armLowY: out.armLowY, H };
  return out;
}
export async function loadCharFromDonor(name, donorName, { rotY = 0, scale = 1.75 } = {}) {
  const [tg, dg] = await Promise.all([loader.loadAsync(`lo/${name}.glb`), loader.loadAsync(`lo/${donorName}.glb`)]);
  let tm = null; tg.scene.updateMatrixWorld(true); tg.scene.traverse((o) => { if (o.isMesh && !tm) tm = o; });
  const geo = tm.geometry.clone();
  for (const k of Object.keys(geo.attributes)) { const a = geo.attributes[k]; if (a.isInterleavedBufferAttribute || !(a.array instanceof Float32Array)) { const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c); geo.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize)); } }   // gltf-transform output (ep3: amba, masbakso) can be interleaved / quantized
  geo.applyMatrix4(tm.matrixWorld); geo.rotateY(rotY);
  geo.computeBoundingBox(); const bb = geo.boundingBox; geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  // 3 Des: poni Ucup diangkat ~3 cm (hanya vertex berwarna rambut di depan wajah, makin ke bawah makin naik) supaya mata terbaca; kulit tidak ikut. ?nobangs=1 mematikan.
  if (name === 'ucup' && !globalThis.NOBANGS) { try { const img = tm.material.map && tm.material.map.image, uv = geo.attributes.uv; if (img && uv) { const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0); const D = cx.getImageData(0, 0, cv.width, cv.height).data, pp = geo.attributes.position, L = globalThis.BANGS_LIFT ?? 0.02; let nb = 0;
    for (let k = 0; k < pp.count; k++) { const y = pp.getY(k), z = pp.getZ(k), x = pp.getX(k); if (z < 0.04 || Math.abs(x) > 0.2 || y < 0.57 || y > 0.74) continue;
      const px = Math.min(cv.width - 1, Math.max(0, Math.floor(uv.getX(k) * cv.width))), py = Math.min(cv.height - 1, Math.max(0, Math.floor(uv.getY(k) * cv.height))), o = (py * cv.width + px) * 4, r = D[o], g2 = D[o + 1], b2 = D[o + 2];
      if (r > 150 && g2 > 100) continue;   // kulit / aksesori terang: tidak digeser
      const t = Math.min(1, Math.max(0, (0.74 - y) / 0.14)); pp.setY(k, y + L * t * t * (3 - 2 * t)); nb++; }
    globalThis.__BANGS = nb; pp.needsUpdate = true; } } catch (e) { console.warn('bangs', e); } }
  // donor skeleton copy
  const donor = SkeletonUtils.clone(dg.scene); donor.updateMatrixWorld(true);
  let dsk = null; donor.traverse((o) => { if (o.isSkinnedMesh) dsk = o; });
  const dbb = new THREE.Box3().setFromObject(dsk); geo.scale(1, (dbb.max.y - dbb.min.y) / (bb.max.y - bb.min.y), 1);
  const bones = dsk.skeleton.bones, byName = Object.fromEntries(bones.map((b, i) => [b.name, i]));
  const P = (n) => bones[byName[n]].getWorldPosition(new THREE.Vector3());
  // ---- fit the donor skeleton to THIS body (Irav 29 Nov: keep each character's own proportions) ----
  // joints move to B's anatomy measured on its T-pose mesh (shoulder/elbow/wrist from the arm, hips from the pelvis width, ankles from the soles);
  // bone ORIENTATIONS stay the donor's, so rest-delta retargeting (clipPose) is unchanged; bind inverses are recomputed for the fitted rest.
  const FIT = globalThis.NOFIT ? null : fitSkeletonToBody(geo, dsk, bones, byName, P, name);
  const segs = MAIN.filter((n) => byName[n] !== undefined).map((n) => {
    const a = P(n); let b = CHILD[n] ? P(CHILD[n]) : null;
    if (!b) { // end bones: extend along the parent direction
      if (n === 'Head') b = a.clone().add(new THREE.Vector3(0, 0.3, 0)); else if (/Hand/.test(n)) b = a.clone().add(a.clone().sub(P(n.replace('Hand', 'Forearm'))).setLength(0.08));
      else if (/Foot/.test(n)) b = a.clone().add(new THREE.Vector3(0, -0.05, 0.08)); else b = a.clone().add(new THREE.Vector3(0, 0.05, 0)); }
    return { i: byName[n], a, b, n };
  });
  const pos = geo.attributes.position, N = pos.count, si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  const headY = P('Head').y, S = segs.length;
  const A = new Float32Array(S * 3), D = new Float32Array(S * 3), L2 = new Float32Array(S), IDX = segs.map((s) => s.i), ISHEAD = segs.map((s) => s.n === 'Head'), ISARM = segs.map((s) => /arm|Hand|Finger|Thumb|Index|Middle|Ring|Pinky/.test(s.n)); const ISCLAV = segs.map((s) => /Clavicle/.test(s.n));
  segs.forEach((s, q) => { A.set([s.a.x, s.a.y, s.a.z], q * 3); const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, dz = s.b.z - s.a.z; D.set([dx, dy, dz], q * 3); L2[q] = dx * dx + dy * dy + dz * dz || 1e-9; });
  const P3 = pos.array; globalThis.__WD = globalThis.__WD || {};
  const HEAD_I = byName.Head ?? -1, NECK_I = byName.NeckTwist01 ?? -1, HP = P('Head'), HH = dbb.max.y - dbb.min.y, HEAD_R = HH * 0.24, NECK_BAND = HH * 0.03;
  // the model's real neck: the narrowest horizontal slice just around the donor's Head joint (big voxel chins / ears hang below that joint)
  let neckY = headY, faceHW = 0, faceHZ = 0; { const NS = 40, lo = headY - 0.14 * HH, hi = headY + 0.03 * HH, wd = new Float32Array(NS);
    for (let k = 0; k < N; k++) { const y = P3[k * 3 + 1]; if (y < lo || y >= hi) continue; const dx = Math.abs(P3[k * 3] - HP.x), dz = Math.abs(P3[k * 3 + 2] - HP.z);
      if (dx > HEAD_R || dz > HEAD_R) continue; const b = Math.min(NS - 1, Math.floor((y - lo) / (hi - lo) * NS)); wd[b] = Math.max(wd[b], Math.max(dx, dz * 0.8)); }
    let bi = -1; for (let b = 1; b < NS - 1; b++) if (wd[b] > 0 && (bi < 0 || wd[b] < wd[bi] - 1e-4)) bi = b;
    if (bi >= 0) neckY = Math.min(headY, lo + (bi + 0.5) / NS * (hi - lo));
    // face width (ears included) measured at face level; the head lock only works inside it, shoulder tops beside the chin keep body weights
    for (let k = 0; k < N; k++) { const y = P3[k * 3 + 1]; if (y < headY + 0.03 * HH || y > headY + 0.09 * HH) continue; const dx = Math.abs(P3[k * 3] - HP.x), dz = Math.abs(P3[k * 3 + 2] - HP.z);
      if (dx < HEAD_R && dz < HEAD_R) { faceHW = Math.max(faceHW, dx); faceHZ = Math.max(faceHZ, dz); } } globalThis.__NECK = globalThis.__NECK || {}; globalThis.__NECK[name] = { headY, neckY, HH, HEAD_R, faceHW, faceHZ, HP: HP.toArray() }; }
  const NECKLOW = neckY < headY - 0.005;   // hanya model yang punya leher sempit di bawah sendi kepala (Ucup, Budi, Pak RT); Wati/Amba/Masbakso/Budi2 lengannya setinggi sendi kepala, aturan ini menjadikan bahu 'sayap'
  const DBG = {}; globalThis.__WD[name] = DBG;
  for (let k = 0; k < N; k++) {
    const x = P3[k * 3], y = P3[k * 3 + 1], z = P3[k * 3 + 2];
    let d0 = 1e9, d1 = 1e9, d2 = 1e9, i0 = 0, i1 = 0, i2 = 0;
    for (let q = 0; q < S; q++) {
      const ax = x - A[q * 3], ay = y - A[q * 3 + 1], az = z - A[q * 3 + 2];
      let t = (ax * D[q * 3] + ay * D[q * 3 + 1] + az * D[q * 3 + 2]) / L2[q]; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = ax - D[q * 3] * t, ey = ay - D[q * 3 + 1] * t, ez = az - D[q * 3 + 2] * t;
      let d = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (FIT) { const ax = Math.abs(x); if (ISCLAV[q] && ax < FIT.torsoX(x) * 0.6) d += 1; if (ISARM[q] && ISCLAV[q] === false && ax < FIT.torsoX(x) * 0.9) d += 1; else if (!ISARM[q] && !ISCLAV[q] && !ISHEAD[q] && ax > FIT.torsoX(x) * 1.08 && y > FIT.armLowY) d += 1; }
      if (y > headY + 0.01 && !ISHEAD[q] && Math.abs(x - HP.x) < faceHW * 1.02 && Math.abs(z - HP.z) < faceHZ * 1.05) d += 0.2;
      if (d < d0) { d2 = d1; i2 = i1; d1 = d0; i1 = i0; d0 = d; i0 = q; } else if (d < d1) { d2 = d1; i2 = i1; d1 = d; i1 = q; } else if (d < d2) { d2 = d; i2 = q; }
    }
    const w0 = 1 / Math.pow(d0 + 0.004, 4), w1 = 1 / Math.pow(d1 + 0.004, 4), w2 = 1 / Math.pow(d2 + 0.004, 4), tw = w0 + w1 + w2;
    si[k * 4] = IDX[i0]; si[k * 4 + 1] = IDX[i1]; si[k * 4 + 2] = IDX[i2]; sw[k * 4] = w0 / tw; sw[k * 4 + 1] = w1 / tw; sw[k * 4 + 2] = w2 / tw;
    if (FIT) { const sd = x > 0 ? FIT.R : FIT.L;                       // hands and feet are rigid blocks: no squash at the wrist/ankle
      if (sd && Math.abs(x) > Math.abs(sd.wristX) + 0.004 && y > FIT.armLowY) { si[k * 4] = sd.handI; si[k * 4 + 1] = 0; si[k * 4 + 2] = 0; sw[k * 4] = 1; sw[k * 4 + 1] = 0; sw[k * 4 + 2] = 0; }
      const fd = x > 0 ? FIT.RF : FIT.LF;
      if (fd && y < fd.ankleY && Math.abs(x) < FIT.torsoX(x) * 1.2) { si[k * 4] = fd.footI; si[k * 4 + 1] = 0; si[k * 4 + 2] = 0; sw[k * 4] = 1; sw[k * 4 + 1] = 0; sw[k * 4 + 2] = 0; } }
    // rigid head (29 Nov, Irav: "kepalanya meleyot"): everything above the neck base and inside the head's footprint follows the Head bone only,
    // with a short blend to the neck just below; big hair near the shoulders no longer gets dragged by the clavicle / upper-arm bones
    if (DBG && y > neckY - 0.1 && Math.abs(x - HP.x) > 0.12) { const key = segs[i0].n + '|' + (y > headY ? 'aboveJ' : y > neckY ? 'neckzone' : 'below') + '|' + (Math.abs(x - HP.x) > HEAD_R ? 'out' : 'in'); DBG[key] = (DBG[key] || 0) + 1; }
    if (HEAD_I >= 0 && !globalThis.NOLOCK && (y > headY + 0.004 || (!ISARM[i0] && !ISARM[i1]))) { const hx = x - HP.x, hz = z - HP.z, inFoot = (Math.abs(hx) < faceHW * 1.02 && Math.abs(hz) < faceHZ * 1.05) || (y > headY + 0.03 * HH && (globalThis.OLDHAIR || !NECKLOW ? !(ISARM[i0] && Math.abs(hx) > HEAD_R) : true));   // 3 Des: rambut di atas sendi kepala TIDAK pernah ikut lengan (dulu pengecualian ISARM menarik jambul samping Ucup ke lengan = serpihan gelap panjang)
      const k1 = (y - (neckY - NECK_BAND)) / NECK_BAND;                 // 0 at the bottom of the band, 1 at the neck base
      if (inFoot && k1 >= 1) { si[k * 4] = HEAD_I; si[k * 4 + 1] = 0; si[k * 4 + 2] = 0; sw[k * 4] = 1; sw[k * 4 + 1] = 0; sw[k * 4 + 2] = 0; }
      else if (inFoot && k1 > 0 && NECK_I >= 0) { si[k * 4] = HEAD_I; si[k * 4 + 1] = NECK_I; si[k * 4 + 2] = 0; sw[k * 4] = k1; sw[k * 4 + 1] = 1 - k1; sw[k * 4 + 2] = 0; } }
    // 3 Des (ear/side fix): telinga Budi dan jambul samping Ucup berbobot bahu/lengan (tertarik jadi 'duri' saat jalan). Semua vertex bukan-kepala di dalam silinder kepala
    // (|x|,|z| < 1,1 x HEAD_R) di atas garis leher (neckY - 1 cm) dikunci ke Head, dengan rampa 2 cm ke bawah; tangan dan jari dikecualikan.
    if (NECKLOW && HEAD_I >= 0 && !globalThis.NOLOCK && !globalThis.NOEARFIX && si[k * 4] !== HEAD_I && !/Hand|Finger|Thumb|Index|Middle|Ring|Pinky/.test(bones[si[k * 4]].name)) { const hx = x - HP.x, hz = z - HP.z, yL = neckY - 0.01;
      if (((Math.abs(hx) < HEAD_R * 1.1 && Math.abs(hz) < HEAD_R * 1.1) || (y > headY - 0.01 && Math.abs(hx) < HEAD_R * 1.7 && Math.abs(hz) < HEAD_R * 1.7)) && y > yL - 0.02) { let kk = Math.min(1, (y - (yL - 0.02)) / 0.02); kk = kk * kk * (3 - 2 * kk); const o0 = si[k * 4], ow = Math.max(0, 1 - kk);
        si[k * 4] = HEAD_I; sw[k * 4] = kk; si[k * 4 + 1] = o0; sw[k * 4 + 1] = ow; si[k * 4 + 2] = 0; sw[k * 4 + 2] = 0; si[k * 4 + 3] = 0; sw[k * 4 + 3] = 0; } }
  }
  // mesh islands (ears, hair tufts, hat parts) that mostly follow the head become fully rigid with it, so no lobe is left hanging on a shoulder
  if (HEAD_I >= 0 && !globalThis.NOLOCK) { const par = new Int32Array(N); for (let k = 0; k < N; k++) par[k] = k;
    const fnd = (k) => { while (par[k] !== k) { par[k] = par[par[k]]; k = par[k]; } return k; }, uni = (a, b) => { a = fnd(a); b = fnd(b); if (a !== b) par[a] = b; };
    const ix = geo.index ? geo.index.array : null, T = ix ? ix.length : N;
    for (let k = 0; k < T; k += 3) { const a = ix ? ix[k] : k, b = ix ? ix[k + 1] : k + 1, c = ix ? ix[k + 2] : k + 2; uni(a, b); uni(b, c); }
    const qk = new Map(); for (let k = 0; k < N; k++) { const key = Math.round(P3[k * 3] * 2000) + ',' + Math.round(P3[k * 3 + 1] * 2000) + ',' + Math.round(P3[k * 3 + 2] * 2000); const o = qk.get(key); if (o === undefined) qk.set(key, k); else uni(k, o); }
    const tot = new Map(), hd = new Map(); for (let k = 0; k < N; k++) { const r = fnd(k); tot.set(r, (tot.get(r) || 0) + 1); if (si[k * 4] === HEAD_I && sw[k * 4] > 0.5) hd.set(r, (hd.get(r) || 0) + 1); }
    let nIs = 0; for (let k = 0; k < N; k++) { const r = fnd(k), n = tot.get(r); if (n < N * 0.25 && (hd.get(r) || 0) > n * 0.5) { si[k * 4] = HEAD_I; si[k * 4 + 1] = 0; si[k * 4 + 2] = 0; si[k * 4 + 3] = 0; sw[k * 4] = 1; sw[k * 4 + 1] = 0; sw[k * 4 + 2] = 0; sw[k * 4 + 3] = 0; nIs++; } }
    globalThis.__ISL = globalThis.__ISL || {}; globalThis.__ISL[name] = { islands: tot.size, rigid: nIs, N }; }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const mesh = new THREE.SkinnedMesh(geo, tm.material); mesh.castShadow = mesh.receiveShadow = true;
  // swap the donor's visible mesh for the new one, keep its bone hierarchy
  if (FIT) { donor.updateMatrixWorld(true); dsk.skeleton.calculateInverses(); }
  dsk.parent.add(mesh); mesh.bind(dsk.skeleton, dsk.bindMatrix); dsk.visible = false; dsk.parent.remove(dsk);
  return donor;   // a scene graph with bones + our skinned mesh
}
