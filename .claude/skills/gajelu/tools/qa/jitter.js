const { launch } = require(process.argv[2] + '/scripts/launch.js'); const fs = require('fs');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:8770/ep1.html?w=270&h=480&t=0'); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const out = await p.evaluate(() => { const r = []; for (let i = 0; i < 1952; i++) r.push(window.poseOnly(i / 24)); return r; });
  fs.writeFileSync(process.argv[3], JSON.stringify(out)); await b.close(); })();
