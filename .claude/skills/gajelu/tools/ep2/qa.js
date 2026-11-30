// node tools/ep2/qa.js ep2_all.html t0 t1 [step]  -> camera inside geometry / camera in a head / actors walking through walls (no rendering)
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, t0 = '0', t1 = '117.3', step = '0.1667'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=240&h=426&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const r = await p.evaluate(([a, b2, s]) => window.qaScan(a, b2, s), [+t0, +t1, +step]);
  // merge consecutive hits of the same kind/who into ranges
  const groups = []; for (const x of r) { const g = groups[groups.length - 1]; if (g && g.kind === x.kind && g.who === x.who && x.t - g.t1 < 0.5) { g.t1 = x.t; g.n++; } else groups.push({ ...x, t0: x.t, t1: x.t, n: 1 }); }
  for (const g of groups) console.log(`${g.t0.toFixed(2)}-${g.t1.toFixed(2)} ${g.id} ${g.kind}${g.who ? ' ' + g.who : ''}${g.obj ? ' via ' + g.obj : ''}${g.at ? ' at ' + g.at.join(',') : ''}${g.d !== undefined ? ' d=' + g.d : ''} (${g.n})`);
  console.log('issues:', groups.length); await b.close(); })();
