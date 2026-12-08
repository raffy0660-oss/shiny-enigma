const { launch } = require(process.argv[2] + '/scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:8770/catbones.html'); await p.waitForFunction(() => window.DONE === true, null, { timeout: 300000 }); const i = await p.evaluate(() => window.INFO);
  console.log(JSON.stringify({ box: i.box, scale: i.scale, rot: i.rot, clip: i.clip, mat: i.mat })); console.log(i.bones.join('\n')); await b.close(); })();
