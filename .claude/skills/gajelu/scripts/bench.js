// node scripts/bench.js ep1.html "t1,t2" -> ms per frame, culling on vs off, + saves both images for comparison
const { launch } = require('./launch.js'); const fs = require('fs');
(async () => { const [page, ts] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/${page}?w=1080&h=1920&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  for (const t of ts.split(',').map(Number)) {
    const r = await p.evaluate((t) => { const out = {}; for (const on of [false, true, false, true]) { window.CULL_ON = on; const a = performance.now(); const u = window.frame(t); out[on ? 'on' : 'off'] = { ms: Math.round(performance.now() - a), u }; if (on) out.stats = window.CULL.stats; } return out; }, t);
    fs.writeFileSync(`out/bench_${t}_on.jpg`, Buffer.from(r.on.u.split(',')[1], 'base64')); fs.writeFileSync(`out/bench_${t}_off.jpg`, Buffer.from(r.off.u.split(',')[1], 'base64'));
    console.log(t, 'off', r.off.ms, 'on', r.on.ms, JSON.stringify(r.stats)); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
