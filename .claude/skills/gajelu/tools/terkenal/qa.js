// node tools/terkenal/qa.js [t0 t1 step] -> window.qaScan (kamera di geometri / di kepala / tembus dinding) + statistik kamera
const { launch } = require('../../scripts/launch.js');
(async () => { const [a = '0', b = '155.94', s = '0.25'] = process.argv.slice(2); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/terkenal_ep1.html?w=270&h=480&t=0&raw=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const r = await p.evaluate(([a, b, s]) => window.qaScan(a, b, s), [+a, +b, +s]); console.log('qaScan', r.length); const g = {}; for (const x of r) { const k = x.id + ' ' + x.kind + (x.who ? ' ' + x.who : '') + (x.obj ? ' ' + x.obj : ''); (g[k] = g[k] || []).push(x.t); } for (const [k, v] of Object.entries(g)) console.log(k, v.length, 'frames', v[0], '-', v[v.length - 1]); await br.close(); })();
