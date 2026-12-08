const { launch } = require(process.argv[2] + '/scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:8770/calib.html?n=' + process.argv[3]); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  console.log(JSON.stringify(await p.evaluate(() => window.RES), null, 0).replace(/\},"/g, '},\n"')); await b.close(); })();
