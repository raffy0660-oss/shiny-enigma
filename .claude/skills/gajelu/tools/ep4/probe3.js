const { launch } = require('/root/gajelu/scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto('http://127.0.0.1:8771/ep4_p3.html?w=270&h=480&t=0&raw=1'); await p.waitForFunction(() => window.DONE === true, null, { timeout: 300000 });
  for (const ex of process.argv.slice(2)) console.log(JSON.stringify(await p.evaluate(new Function('return (' + ex + ')'))));
  await b.close(); })();
