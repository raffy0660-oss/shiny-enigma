// node rrange.js <root> <page> <outdir> <i0> <i1> <fps> <w> <h>   (global frame numbering f_00001 = frame 0)
const { launch } = require(process.argv[2] + '/scripts/launch.js'); const fs = require('fs');
(async () => { const [root, page, dir, i0, i1, fps, w, h] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:8770/${page}?w=${w}&h=${h}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const T = Date.now();
  for (let i = +i0; i < +i1; i++) { if (fs.existsSync(`${dir}/f_${String(i + 1).padStart(5, '0')}.jpg`)) continue; const u = await p.evaluate((t) => window.frame(t), i / +fps); fs.writeFileSync(`${dir}/f_${String(i + 1).padStart(5, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    if (i % 10 === 0) console.log('frame', i, ((Date.now() - T) / (i - +i0 + 1) / 1000).toFixed(1) + 's/f'); }
  console.log('DONE'); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
