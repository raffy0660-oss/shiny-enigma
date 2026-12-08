// =====================================================================================================================
// SEAMLESS ZOOM: layar laptop -> dunia teras (storyboard scene 11). Tanpa fade/cut: kamera dolly maju ke layar sampai gambar memenuhi frame (bezel keluar),
// lalu terus masuk ke dunia teras nyata dengan kecepatan zoom yang sama (zoom-log kontinu).
//
// Cara kerja (semua murni fungsi u dan data, tanpa state):
//  1. Layar menampilkan RENDER NYATA teras (RT 16:10, kamera teras `terasCam`, FOV vertikal = FOV sambungan) - bukan tekstur karangan.
//  2. Tinggi layar = tinggi frame pada jarak dE = (h/2)/tan(fov/2). Frame 9:16 hanya memotong tengah layar 16:10 -> tepat isi render teras 9:16 dari kamera yang sama.
//  3. Parameter jalur s = ln(zoom). Fase kamar: jarak d(s) = d0*exp(-s) sepanjang normal layar (offset lateral kamera awal meluruh ke 0, target & FOV & roll bergeser halus).
//     Fase teras (s > sE): kamera maju menuju titik fokus teras dengan D(s) = D0*exp(-(s-sE)) -> laju zoom (dlnM/dt) sama persis di kedua sisi sambungan.
//  4. Profil kecepatan: naik (0..a), jelajah konstan (a..b), melambat (b..1); sambungan jatuh di bagian jelajah supaya tidak ada sentakan.
//  5. Crossfade sempit (+-`blend` dalam u) hanya untuk menutup selisih grading antara layar (RT) dan render teras nyata; gambar keduanya sudah identik.
//
// laptopPortal(u, cfg) -> { cam:{pos,tgt,up,fov} (kamera utama menurut fase), roomPose/terasPose (kamera untuk render kamar / teras, valid di sekitar sambungan), phase:'room'|'teras', alpha (bobot render teras nyata), showRoom, showTeras, screenMix (editor->teras di layar), glare, uE, s, zE, dE, screenCam }
// cfg: { laptop: buildLaptop api, roomCam:{pos,tgt,fov}, terasCam:{pos,tgt,fov}, zPost=0.3, blend=0.04, prof:[a,b], mixAt:[0,0.3] }
// makePortalRig(renderer, {W,H}) -> { renderScreen(L, scene, camPose, t), compose(...) } : helper RT + komposit untuk halaman uji (episode memakai composer sendiri).
// =====================================================================================================================
import * as THREE from 'three';

const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (a) => (a.isVector3 ? a.clone() : new THREE.Vector3(...a));
export function portalProfile(u, a = 0.22, b = 0.88) { u = Math.max(0, Math.min(1, u)); const area = a / 2 + (b - a) + (1 - b) / 2; let s; if (u < a) s = u * u / (2 * a); else if (u < b) s = a / 2 + (u - a); else s = a / 2 + (b - a) + (u - b) - (u - b) * (u - b) / (2 * (1 - b)); return s / area; }
export function laptopPortal(u, cfg) {
  const { laptop, roomCam, terasCam, zPost = 0.3, blend = 0.04, prof = [0.22, 0.88], mixAt = [0.0, 0.3] } = cfg, sc = cfg.screen || laptop.screenWorld();
  const C = sc.center, n = sc.normal, up = sc.up, fovJ = terasCam.fov, tan = Math.tan(THREE.MathUtils.degToRad(fovJ / 2)), dE = (sc.h / 2) / tan;
  const P0 = V(roomCam.pos), T0 = V(roomCam.tgt), off = P0.clone().sub(C), d0 = off.dot(n), lat0 = off.clone().addScaledVector(n, -d0); const zE = Math.log(Math.max(d0, dE * 1.0001) / dE);
  const F = V(terasCam.tgt), TP = V(terasCam.pos), DT = F.distanceTo(TP), fwdT = F.clone().sub(TP).normalize(), sTot = zE + zPost;
  const sOf = (uu) => sTot * portalProfile(uu, prof[0], prof[1]); let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (sOf(mid) < zE) lo = mid; else hi = mid; } const uE = (lo + hi) / 2;
  const s = sOf(u);
  // kamera sisi kamar (valid untuk semua s, juga sedikit lewat sambungan: terus maju menembus bidang layar) dan sisi teras (valid juga sedikit sebelum sambungan: mundur)
  const roomAt = (sv) => { const d = d0 * Math.exp(-sv), w = 1 - ss(0, zE * 0.92, sv), k = ss(0, zE * 0.85, sv); return { pos: C.clone().addScaledVector(n, d).addScaledVector(lat0, w), tgt: T0.clone().lerp(C, k), up: new THREE.Vector3(0, 1, 0).lerp(up, ss(0, zE, sv)).normalize(), fov: THREE.MathUtils.lerp(roomCam.fov, fovJ, ss(0, zE, sv)) }; };
  const terasAt = (sv) => { const D = DT * Math.exp(-(sv - zE)); return { pos: F.clone().addScaledVector(fwdT, -D), tgt: F.clone(), up: new THREE.Vector3(0, 1, 0), fov: fovJ }; };
  const roomPose = roomAt(s), terasPose = terasAt(s), phase = s <= zE ? 'room' : 'teras', cam = phase === 'room' ? roomPose : terasPose;
  const alpha = ss(uE - blend, uE + blend, u);
  return { cam, roomPose, terasPose, phase, s, u, uE, zE, dE, d0, alpha, showRoom: u < uE + blend + 1e-6, showTeras: u > uE - blend - 1e-6, screenMix: ss(mixAt[0], mixAt[1], u), glare: 1 - ss(uE - 0.18, uE, u),
    screenCam: { pos: TP.clone(), tgt: F.clone(), fov: fovJ, aspect: sc.w / sc.h }, speed: (uu) => { const e = 1e-3; return Math.abs(sOf(uu + e) - sOf(uu - e)) / (2 * e); } };
}
// ---------------------------------------------------------------------------------------------------------- helper RT (halaman uji / pustaka)
export function makePortalRig(r, { W = 540, H = 960, samples = 4 } = {}) {
  const rt = new THREE.WebGLRenderTarget(Math.round(H * 1.6), H, { type: THREE.HalfFloatType, samples, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.texture.anisotropy = 8;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }; const cA = mk(), cB = mk(), out = mk();
  const pcam = new THREE.PerspectiveCamera(40, W / H, 0.02, 400), scam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 400);
  function aim(c, p) { c.position.copy(p.pos); c.up.copy(p.up || new THREE.Vector3(0, 1, 0)); c.fov = p.fov; c.lookAt(p.tgt); c.updateProjectionMatrix(); c.updateMatrixWorld(true); }
  return { rt, texture: rt.texture, W, H, pcam, scam, cA, cB, out,
    // render adegan teras ke RT layar dari kamera teras sambungan (aspek 16:10)
    renderScreen(scene, screenCam, hide = []) { aim(scam, { ...screenCam }); scam.aspect = screenCam.aspect; scam.updateProjectionMatrix(); const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false)); const tm = r.toneMapping; r.setRenderTarget(rt); r.clear(); r.render(scene, scam); r.setRenderTarget(null); hide.forEach((o, i) => (o.visible = vis[i])); },
    // render satu adegan ke kanvas (dengan tone mapping layar) dari kamera portal
    shot(scene, cam, canvas) { aim(pcam, cam); r.render(scene, pcam); canvas.getContext('2d').drawImage(r.domElement, 0, 0, canvas.width, canvas.height); return canvas; },
    // komposit: alpha = bobot teras nyata
    mix(a) { const g = out.getContext('2d'); g.globalAlpha = 1; g.drawImage(cA, 0, 0); g.globalAlpha = a; g.drawImage(cB, 0, 0); g.globalAlpha = 1; return out; },
    diff(ca, cb) { const a = ca.getContext('2d').getImageData(0, 0, ca.width, ca.height).data, b = cb.getContext('2d').getImageData(0, 0, cb.width, cb.height).data; let s = 0, mx = 0, n = 0, big = 0; for (let i = 0; i < a.length; i += 4) for (let c = 0; c < 3; c++) { const d = Math.abs(a[i + c] - b[i + c]); s += d; n++; if (d > mx) mx = d; if (d > 12) big++; } return { mad: +(s / n).toFixed(3), max: mx, pctOver12: +(big / n * 100).toFixed(2) }; } };
}
