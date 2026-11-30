// node tools/ep2/sheet.js ep2_s01.html "1.0,2.0,3.0" out/s01.jpg [w=360 h=640 extra query]  -> contact sheet of several times with ONE page load
const { launch } = require('../../scripts/launch.js'); const fs = require('fs'); const cp = require('child_process');
(async () => { const [page, ts, out, q = 'w=360&h=640'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const files = []; let i = 0;
  for (const t of ts.split(',').map(Number)) { let url; try { url = await p.evaluate((t) => window.frame(t), t); } catch (e) { console.log('ERR at t=' + t + ': ' + e.message.split('\n').slice(0, 3).join(' | ')); url = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.5)); } const f = `${out}.${i++}.jpg`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f); }
  await b.close();
  cp.execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=min(len(ims),int(sys.argv[1])); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
s.save('${out}',quality=86)`, process.env.COLS || '4', ...files]); files.forEach((f) => fs.unlinkSync(f)); console.log('sheet', out); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
