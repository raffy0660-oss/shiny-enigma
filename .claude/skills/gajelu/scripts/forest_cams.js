// node scripts/forest_cams.js t "x,y,z,tx,ty,tz,fov;..." out.jpg [query] : beberapa kamera bebas pada satu muatan halaman, satu contact sheet horizontal
const { launch } = require('./launch.js'); const fs = require('fs'); const cp = require('child_process');
(async () => { const [t, cams, out, q = 'w=360&h=640'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.stack.slice(0, 500)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/ep4_forest.html?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 }); const files = [];
  let i = 0; for (const c of cams.split(';')) { await p.evaluate((c) => { window.CAMOVR = c; }, c); const u = await p.evaluate((t) => window.frame(t, 0), +t); const f = out.replace('.jpg', `_${i++}.jpg`); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); files.push(f); }
  await b.close(); cp.execSync(`python3 -I -c "import cv2,numpy as np,sys; ims=[cv2.imread(f) for f in sys.argv[2:]]; cv2.imwrite(sys.argv[1], np.hstack(ims))" ${out} ${files.join(' ')}`); })();
