// node iseq.js <root> <scene> <outdir> <w> <h> <fps> <i0> <i1>   (frame i -> f_%05d.jpg, i+1)  |  or  --list t1,t2,..
const { launch } = require(process.argv[2] + '/scripts/launch.js'); const fs = require('fs');
(async () => { const [root, sc, dir, w, h, fps, a, b] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://127.0.0.1:8770/interact.html?scene=${sc}&w=${w}&h=${h}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const list = a === '--list' ? b.split(',').map(Number) : null;
  if (list) for (const t of list) { const u = await p.evaluate((t) => window.frame(t), t); fs.writeFileSync(`${dir}/t_${t.toFixed(2)}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  else for (let i = +a; i < +b; i++) { const u = await p.evaluate((t) => window.frame(t), i / +fps); fs.writeFileSync(`${dir}/f_${String(i + 1).padStart(5, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  console.log('DONE'); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
