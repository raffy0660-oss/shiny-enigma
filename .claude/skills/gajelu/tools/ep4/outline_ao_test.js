// uji: apakah halo di sekitar karakter datang dari AO (G-buffer baru) atau dari garis?  node tools/ep4/outline_ao_test.js <t> <prefix>
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [t, pre] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/ep4_p1.html?w=540&h=960&outline=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const shot = async (name, fn) => { await p.evaluate(fn); const u = await p.evaluate((t) => window.frame(t), +t); fs.writeFileSync(`${pre}_${name}.jpg`, Buffer.from(u.split(',')[1], 'base64')); };
  await shot('off0', () => window.OUTLINE.setEnabled(false));
  await shot('off1', () => window.OUTLINE.setEnabled(false));
  await shot('off2', () => window.OUTLINE.setEnabled(false));
  await shot('feed', () => { window.OUTLINE.setEnabled(true); window.OUTLINE.pass.enabled = false; });
  await shot('feed2', () => { window.OUTLINE.setEnabled(true); window.OUTLINE.pass.enabled = false; });
  await b.close(); })();
