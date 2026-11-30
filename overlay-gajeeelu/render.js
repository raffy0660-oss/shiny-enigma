const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
(async()=>{
  const [W,H,out]=[+process.argv[2],+process.argv[3],process.argv[4]];
  const fps=30,dur=5,dir=out+'_frames';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
  await p.goto('file://'+__dirname+'/'+(process.argv[5]||'overlay_white.html'));await p.evaluate(()=>document.fonts.ready);
  for(let i=0;i<fps*dur;i++){await p.evaluate(t=>setT(t),i/fps);
    await p.screenshot({path:`${dir}/f${String(i).padStart(4,'0')}.png`});}
  await b.close();
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',''+fps,'-i',`${dir}/f%04d.png`,'-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',out+'.mp4']);
  fs.rmSync(dir,{recursive:true,force:true});console.log('done',out);
})();
