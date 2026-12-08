const { launch } = require(process.argv[2] + '/scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:8770/ep1.html?w=270&h=480&t=0'); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const r = await p.evaluate(() => window.capAudit()); const g = {}; for (const [i, w, a, b2] of r) { const k = `${w} | benar ${a} | tampil ${b2}`; (g[k] = g[k] || []).push(i); }
  for (const [k, v] of Object.entries(g)) console.log(k, ' frames', v[0], '-', v[v.length - 1], `(${v.length})`); console.log('TOTAL', r.length, JSON.stringify(r.map((x) => x[0])));
  await b.close(); })();
