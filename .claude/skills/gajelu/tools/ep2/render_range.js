// node tools/ep2/render_range.js <page.html> <outdir> <i0> <i1> [fps=24] [w=1080] [h=1920]
// Renders global frame indices [i0, i1) as <outdir>/f_<i+1>.jpg. Frames that already exist are SKIPPED, so a crashed run can simply be restarted.
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => {
  const [page, dir, i0s, i1s, fps = '24', w = '1080', h = '1920'] = process.argv.slice(2); const i0 = +i0s, i1 = +i1s, F = +fps; fs.mkdirSync(dir, { recursive: true });
  const todo = []; for (let i = i0; i < i1; i++) if (!fs.existsSync(`${dir}/f_${String(i + 1).padStart(5, '0')}.jpg`)) todo.push(i);
  if (!todo.length) { console.log('nothing to do', i0, i1); return; }
  const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=${w}&h=${h}&t=${todo[0] / F}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const T = Date.now(); let n = 0;
  for (const i of todo) { const url = await p.evaluate((t) => window.frame(t), i / F); fs.writeFileSync(`${dir}/f_${String(i + 1).padStart(5, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64')); n++;
    if (n % 24 === 0) console.log(`frame ${i + 1} (${n}/${todo.length}) ${((Date.now() - T) / n / 1000).toFixed(2)} s/f`); }
  console.log('DONE', i0, i1, n); await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
