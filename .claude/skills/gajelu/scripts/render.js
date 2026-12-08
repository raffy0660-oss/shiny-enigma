// Render frames of a scene page:  node scripts/render.js <page.html> <outdir> <t0> <t1> [fps=24] [w=1080] [h=1920] [extra query]
// The page must define window.frame(t) -> dataURL and set window.DONE = true. Server: scripts/serve.sh (PORT, default 8770).
const { launch } = require('./launch.js'); const fs = require('fs');
(async () => {
  const [page_, dir, t0 = '0', t1 = '0', fps = '24', w = '1080', h = '1920', extra = ''] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/${page_}?w=${w}&h=${h}&t=${t0}&${extra}`);
  await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const A = +t0, B = +t1, F = +fps, n = Math.max(1, Math.round((B - A) * F)), T = Date.now();
  for (let i = 0; i < n; i++) {
    const url = await p.evaluate((t) => window.frame(t), A + i / F);
    fs.writeFileSync(`${dir}/f_${String(i + 1).padStart(5, '0')}.${url.startsWith('data:image/png') ? 'png' : 'jpg'}`, Buffer.from(url.split(',')[1], 'base64'));
    if (i % 24 === 0) console.log('frame', i, '/', n, ((Date.now() - T) / (i + 1) / 1000).toFixed(2) + 's/f');
  }
  console.log('DONE', n); await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
