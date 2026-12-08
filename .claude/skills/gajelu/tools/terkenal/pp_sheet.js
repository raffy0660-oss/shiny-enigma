// node tools/terkenal/pp_sheet.js out.jpg  -> lembar pembanding pp/akun per video TakTok (3 video + 4 frame scroll cepat), 270x480 per sel
const { launch } = require('../../scripts/launch.js'); const fs = require('fs'); const cp = require('child_process');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/terkenal_pp.html`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 120000 });
  const url = await p.evaluate(() => window.OUT); fs.writeFileSync('/tmp/tk/pp_full.jpg', Buffer.from(url.split(',')[1], 'base64')); await b.close();
  cp.execFileSync('python3', ['-I', '-c', `
from PIL import Image
im=Image.open('/tmp/tk/pp_full.jpg'); im=im.resize((im.width//2, im.height//2)); im.save('${process.argv[2]}', quality=88)`]); })();
