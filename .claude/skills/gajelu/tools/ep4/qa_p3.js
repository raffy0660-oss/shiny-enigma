const { launch } = require('../../scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto('http://127.0.0.1:8771/ep4_p3.html?w=270&h=480&t=0&raw=1'); await p.waitForFunction(() => window.DONE === true, null, { timeout: 400000 });
  const r = await p.evaluate(([a, b, s]) => window.qaScan(a, b, s), [0, 196.21, 0.25]); console.log('qaScan', r.length); console.log(JSON.stringify(r.slice(0, 40))); await b.close(); })();
