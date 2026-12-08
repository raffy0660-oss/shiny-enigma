const { launch } = require(process.argv[2] + '/scripts/launch.js'); const fs = require('fs');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:8770/' + process.argv[3]); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const r = await p.evaluate(() => window.RESULT); fs.writeFileSync(process.argv[4], JSON.stringify(r, null, 1)); await b.close(); })();
