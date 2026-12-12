// node render.js stills OUT RES t1 t2 ...   |   node render.js frames OUT RES START END [FPS]   (frame = nomor frame pada FPS, default 60)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '../../v3d/node_modules/three/'); const HTML = fs.readFileSync(path.join(__dirname, process.env.HTML || 'index2.html'), 'utf8');
(async () => {
  const [mode, outDir, res, ...rest] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
  const fps = (mode === 'frames' || mode === 'base' || mode === 'overlay') ? +(rest[2] || 60) : 60;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +res, height: Math.round(+res * 16 / 9) }, deviceScaleFactor: 1 });
  p.on('console', m => { if (!/GPU stall|PCFSoft/.test(m.text())) console.log('console:', m.text()); }); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(path.join(NM, r.request().url().split('three@0.187.0/')[1])), contentType: 'text/javascript' }));
  await p.route('http://local.test/**', r => { const u = new URL(r.request().url()); if (u.pathname.startsWith('/plates/')) { const f = path.join(__dirname, '../bl/plates', decodeURIComponent(u.pathname.slice(8))); return r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.png') ? 'image/png' : 'application/octet-stream' }); } r.fulfill({ body: HTML, contentType: 'text/html' }); });
  await p.goto(`http://local.test/?r=${res}&fps=${fps}`, { waitUntil: 'commit' });
  await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
  const grab = async (t, file) => { const d = await p.evaluate(async t => { await window.renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', .93); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  if (mode === 'stills') { for (const t of rest) { const t0 = Date.now(); await grab(+t, path.join(outDir, `t${(+t).toFixed(2)}.jpg`)); console.log('ok', t, Date.now() - t0, 'ms'); } }
  else if (mode === 'overlay') { const a = +rest[0], z = +rest[1]; for (let f = a; f < z; f++) { const d = await p.evaluate(t => window.renderOverlay(t), f / fps); fs.writeFileSync(path.join(outDir, `o${String(f).padStart(5, '0')}.png`), Buffer.from(d.split(',')[1], 'base64')); if (f % 600 === 0) console.log('overlay', f); } }
  else { const noOv = mode === 'base'; const a = +rest[0], z = +rest[1]; for (let f = a; f < z; f++) { const d = await p.evaluate(async (t) => { await window.renderAt(t.t, t.n); return document.getElementById('out').toDataURL('image/jpeg', .93); }, { t: f / fps, n: noOv }); fs.writeFileSync(path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); if (f % 60 === 0) console.log('frame', f); } }
  if (false) { const a = +rest[0], z = +rest[1]; for (let f = a; f < z; f++) { await grab(f / fps, path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`)); if (f % 60 === 0) console.log('frame', f); } }
  await b.close();
})();
