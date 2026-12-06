// node tools/terkenal/angles.js <page> <t> <out.jpg> "x,y,z,tx,ty,tz,fov;..." [cols=3] [w=360&h=640] -> lembar sudut kamera bebas pada waktu t (satu muat halaman, raw, tanpa caption)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs'); const cp = require('child_process');
(async () => { const [page, t, out, cams, cols = '3', q = 'w=360&h=640'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); const files = [];
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}&t=${t}&raw=1&captions=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  let i = 0; for (const c of cams.split(';')) { const url = await p.evaluate(([t, c]) => { window.CAMOVR = c ? c.split(',').map(Number) : null; return window.frame(t); }, [+t, c]); const f = `${out}.${i++}.jpg`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f); }
  await b.close(); cp.execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=min(len(ims),int(sys.argv[1])); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
s.save('${out}',quality=88)`, cols, ...files]); files.forEach((f) => fs.unlinkSync(f)); })();
