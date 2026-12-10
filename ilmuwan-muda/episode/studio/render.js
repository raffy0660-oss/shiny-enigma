// usage: node render.js stills out_dir t1 t2 ...   |   node render.js frames out_dir startFrame endFrame [fps] [res]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '../../v3d/node_modules/three/');
const HTML = fs.readFileSync(path.join(__dirname, 'studio.html'), 'utf8');
(async () => {
  const [mode, outDir, ...rest] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
  p.on('console', m => { if (m.type() !== 'log' || process.env.V) console.log('console:', m.text()); });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => {
    const rel = r.request().url().split('three@0.187.0/')[1];
    r.fulfill({ body: fs.readFileSync(path.join(NM, rel)), contentType: 'text/javascript' });
  });
  await p.route('http://local.test/**', r => r.fulfill({ body: HTML, contentType: 'text/html' }));
  const res = mode === 'frames' ? (rest[3] || 720) : 720;
  await p.goto('http://local.test/?r=' + res, { waitUntil: 'commit' });
  await p.waitForFunction(() => window.__ready, null, { timeout: 180000 });
  const grab = async (t, file) => {
    const data = await p.evaluate(async t => { await window.renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', .93); }, t);
    fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  };
  if (process.env.PRE) await p.evaluate(process.env.PRE);
  if (mode === 'stills') {
    for (const t of rest) { const t0 = Date.now(); await grab(+t, path.join(outDir, `t${(+t).toFixed(2)}.jpg`)); console.log('ok', t, Date.now() - t0, 'ms'); }
    if (process.env.INFO) console.log(JSON.stringify(await p.evaluate(() => ({ F: window.__studio.F, CH: window.__studio.CH, HEADY: window.__studio.HEADY, bb: window.__studio.charBB }))));
  } else {
    const fps = +(rest[2] || 30), a = +rest[0], z = +rest[1];
    for (let f = a; f < z; f++) { await grab(f / fps, path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`)); if (f % 30 === 0) console.log('frame', f); }
  }
  await b.close();
})();
