// node pp.js OUT.png [RES=1080] [T=9.9] [json cam: d,yaw,el,fov,fx,fy,fz,dof]   -> foto profil persegi dari Rafi 3D
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '../../v3d/node_modules/three/'); const HTML = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
(async () => {
  const [out, res = '1080', T = '9.9', camJ = '{}', extraJ = '{}'] = process.argv.slice(2); const extra = JSON.parse(extraJ); const cam = Object.assign({ d: 1.1, yaw: 8, el: 4, roll: 0, fov: 30, fx: 0, fy: -.05, fz: 0, dof: .015 }, JSON.parse(camJ));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +res, height: Math.round(+res * 16 / 9) }, deviceScaleFactor: 1 });
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(path.join(NM, r.request().url().split('three@0.187.0/')[1])), contentType: 'text/javascript' }));
  await p.route('http://local.test/**', r => r.fulfill({ body: HTML, contentType: 'text/html' }));
  await p.goto(`http://local.test/?r=${res}&fps=60&aa=8`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
  const d = await p.evaluate(async ({ t, cam, extra }) => { window.__ppPose = extra.pose; window.__ppFace = extra.face; window.__ppTube = extra.tube; window.__ppYaw = extra.yaw; window.__ppCam = () => ({ ...cam }); await window.renderAt(t, true); await window.renderAt(t, true);
    const o = document.getElementById('out'), W = o.width, s = document.createElement('canvas'); s.width = s.height = W; s.getContext('2d').drawImage(o, 0, (o.height - W) / 2, W, W, 0, 0, W, W); return s.toDataURL('image/png'); }, { t: +T, cam, extra });
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
