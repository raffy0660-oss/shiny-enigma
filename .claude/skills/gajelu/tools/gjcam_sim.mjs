// Uji tertutup gjcam.js TANPA browser: hitung kamera per frame (fungsi murni dari t) dan proyeksikan
// adegan titik sintetis (tokoh di tengah, dinding jauh, tanah, benda depan) ke 180x320.
//   node tools/gjcam_sim.mjs <cases.json> <out.json>
// cases.json: [{name, dur, fps, base:{pos,tgt,fov}, layers:[[nama, {opsi}], ...]}]
// Keluaran: per kasus, per frame: daftar [x_px, y_px, depth, idx] titik yang terlihat. Dirender & diukur oleh tools/gjcam_uji.py.
import * as THREE from 'three';
import * as GC from '../web/gjcam.js';
import fs from 'fs';

const [, , inp, outp] = process.argv;
const cases = JSON.parse(fs.readFileSync(inp, 'utf8'));
const W = 180, H = 320;
// adegan deterministik
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const R = rng(7); const P = [];
for (let i = 0; i < 1400; i++) P.push([(R() - 0.5) * 16, R() * 6, -6 - R() * 0.3, 0]);            // dinding jauh
for (let i = 0; i < 1400; i++) P.push([(R() - 0.5) * 14, 0, 4 - R() * 10, 1]);                    // tanah
for (let i = 0; i < 500; i++) { const a = R() * 6.283, h = R() * 1.6; const r = h > 1.0 ? 0.28 : 0.22; P.push([Math.cos(a) * r, h, Math.sin(a) * r, 2]); } // tokoh
for (let i = 0; i < 160; i++) P.push([(R() < 0.5 ? -1 : 1) * (1.2 + R() * 0.4), R() * 2.2, 1.6 + R() * 0.3, 3]); // tiang depan
for (let i = 0; i < 300; i++) P.push([(R() - 0.5) * 8, R() * 3, -2.5 - R() * 2, 4]);               // benda tengah
const cam = new THREE.PerspectiveCamera(35, W / H, 0.05, 100);
const v = new THREE.Vector3();
const out = {};
for (const c of cases) {
  const layers = c.layers.map(([n, o]) => {
    const f = GC[n]; if (!f) throw new Error('layer ' + n);
    if (o && o.targetPath) { const tp = o.targetPath; o.target = (t) => [tp.x0 + tp.vx * t, 0, tp.z0 + tp.vz * t]; }
    return f(o);
  });
  const frames = []; const fps = c.fps || 30; const N = Math.round(c.dur * fps);
  const track = [];
  for (let k = 0; k < N; k++) {
    const t = k / fps; const st = GC.compose({ ...c.base, aspect: W / H }, t, layers);
    GC.apply(cam, st); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const pts = [];
    for (let i = 0; i < P.length; i++) {
      v.set(P[i][0], P[i][1], P[i][2]);
      // tokoh berjalan (bila targetPath): geser titik tokoh
      if (c.walk && P[i][3] === 2) { v.x += c.walk.vx * t; v.z += c.walk.vz * t; v.y += 0.02 * Math.abs(Math.sin(t * 6.0)); }
      const d = v.clone().applyMatrix4(cam.matrixWorldInverse).z * -1;
      v.project(cam);
      if (d > 0.1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1) pts.push([+((v.x + 1) / 2 * W).toFixed(2), +((1 - v.y) / 2 * H).toFixed(2), +d.toFixed(3), i]);
    }
    frames.push(pts);
    track.push({ t: +t.toFixed(4), fov: +cam.fov.toFixed(3), pos: cam.position.toArray().map((x) => +x.toFixed(4)), focus: st.focus });
  }
  out[c.name] = { fps, frames, track };
}
fs.writeFileSync(outp, JSON.stringify(out));
console.log('ok', Object.keys(out).length, 'kasus');
