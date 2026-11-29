const { launch } = require('/root/tools/playwright/launch.js');
(async () => { const [file, out, w, h] = process.argv.slice(2); const b = await launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.goto('file://' + file); await p.waitForTimeout(2500); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 88 }); await b.close(); })();
