// node icam.js <root> <scene> <out.jpg> <t> <camcsv>
const { launch } = require(process.argv[2] + '/scripts/launch.js'); const fs = require('fs');
(async () => { const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:8770/interact.html?scene=${process.argv[3]}&w=720&h=720&cam=${process.argv[6]}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const u = await p.evaluate((t) => window.frame(t), +process.argv[5]); fs.writeFileSync(process.argv[4], Buffer.from(u.split(',')[1], 'base64')); await br.close(); })();
