// node tools/ep4/shotsheet.js ep4_p2.html outdir [tmin,tmax] [frac=0.5]  -> one jpg per shot (at t0 + frac*(t1-t0), one page load) + shots.json
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [page, dir, rng = '0,999', frac = '0.5'] = process.argv.slice(2); const [a, b] = rng.split(',').map(Number); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=540&h=960&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 }); fs.mkdirSync(dir, { recursive: true });
  const shots = await p.evaluate(() => window.EP4_SCENES.flatMap((S) => S.segs.map((g) => ({ id: S.id, t0: g.t0, t1: g.t1, kind: g.kind || '' })))); fs.writeFileSync(dir + '/shots.json', JSON.stringify(shots));
  let n = 0; for (const [i, s] of shots.entries()) { if (s.t1 < a || s.t0 > b) continue; const t = s.t0 + (s.t1 - s.t0) * +frac; const url = await p.evaluate((t) => window.frame(t), t); fs.writeFileSync(`${dir}/s${String(i).padStart(3, '0')}_${t.toFixed(1)}.jpg`, Buffer.from(url.split(',')[1], 'base64')); n++; }
  console.log('shots', shots.length, 'rendered', n); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
