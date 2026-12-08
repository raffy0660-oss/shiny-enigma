// popscan: detektor POP/JUMP berbasis POSE (deterministik, tanpa render).
//   node tools/ep4/popscan.js <halaman.html> <t0> <t1> <out.json> [fps=24] [query="w=270&h=480&raw=1"] [port=8771]
// Tiap frame: pose (window.pose, termasuk filter pose Part 3) -> titik dunia root, hip, kepala, 2 siku, 2 telapak, 2 kaki tiap karakter yang terlihat + benda (PROPS) -> piksel 1080x1920.
// Proyeksi tiga frame (t-1, t, t+1) memakai KAMERA frame t (kamera tetap) => gerak kamera dan potongan tidak ikut terukur; yang terukur hanya gerak dunia.
//   POP  : |p(t)-p(t-1)| dan |p(t+1)-p(t)| > POP_PX (6) dan |p(t+1)-p(t-1)| < 0.6*min
//   JUMP : satu langkah > max(6, 3.5 x median lokal 16 frame) (median dari langkah titik yang sama)
//   APPEAR/VANISH : karakter/benda muncul/hilang di tengah shot (kamera kontinu) saat titiknya berada di layar
const path = require('path'); const fs = require('fs');
const { launch } = require(path.join(__dirname, '..', '..', 'scripts', 'launch.js'));
const [, , html, T0, T1, OUT, FPSA, QRY, PORT] = process.argv; const FPS = +(FPSA || 24), W = 1080, H = 1920;
(async () => { const b = await launch(); const p = await b.newPage({ viewport: { width: 400, height: 700 } }); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${PORT || 8771}/${html}?${QRY || 'w=270&h=480&t=0&raw=1'}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const frames = []; const f0 = Math.round(+T0 * FPS), f1 = Math.round(+T1 * FPS), CH = 120;
  for (let a = f0; a <= f1; a += CH) { const part = await p.evaluate(([a, b, FPS]) => { const out = [], P = globalThis.THREE_ ? null : null;
      for (let f = a; f <= b; f++) { const t = f / FPS, id = window.pose(t); const cam = globalThis.cam; cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
        const vp = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements.slice(); const ch = {};
        for (const C of globalThis.CAST_REF) { if (!C.root.visible) continue; const w = (n) => { const v = globalThis.wpos(C, n); return [v.x, v.y, v.z]; }, rp = C.root.position;
          const g = (n) => (C.bones[n] ? w(n) : null); ch[C.name] = { root: [rp.x, rp.y, rp.z], hip: g('Hip'), head: g('Head'), lel: g('L_Forearm'), rel: g('R_Forearm'), lpa: g('L_Palm'), rpa: g('R_Palm'), lft: g('L_Foot'), rft: g('R_Foot') }; }
        const pr = {}; const ps = (globalThis.PROPS_REF || []).concat([globalThis.NOTE3 && globalThis.NOTE3.group, globalThis.CAMP].filter(Boolean)); ps.forEach((m, i) => { let vis = true; for (let q = m; q; q = q.parent) if (q.visible === false) { vis = false; break; } if (vis) { const v = m.getWorldPosition(new (cam.position.constructor)()); pr['p' + i + (m.name ? ':' + m.name : '')] = [v.x, v.y, v.z]; } });
        out.push({ f, t, id, vp, cp: [cam.position.x, cam.position.y, cam.position.z], fov: cam.fov, ch, pr }); }
      return out; }, [a, Math.min(f1, a + CH - 1), FPS]); frames.push(...part); process.stderr.write(`\r${frames.length}/${f1 - f0 + 1}`); }
  fs.writeFileSync(OUT, JSON.stringify({ fps: FPS, W, H, frames })); console.log('\nraw ->', OUT, frames.length); await b.close(); })();
