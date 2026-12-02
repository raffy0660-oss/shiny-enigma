const {createCanvas}=require('@napi-rs/canvas');const fs=require('fs');
const src=fs.readFileSync('/root/gajelu/web/jrig.js','utf8');
const a=src.indexOf('const MAWAR_EXPR'),b=src.indexOf('// ---------------- chibi expression set');
const m=src.match(/  mawar:  (\{.*\}),\n/);const cfg=eval('('+m[1]+')');cfg.coverColor='rgb(252,209,198)';
const code=src.slice(a,b)+';module.exports={drawMawarFace,MAWAR_EXPR}';
const mod={exports:{}};new Function('module',code)(mod);
const W=512,H=Math.round(512*(cfg.y1-cfg.y0)/(cfg.x1-cfg.x0));
const list=JSON.parse(process.argv[2]);
list.forEach((f,i)=>{const c=createCanvas(W,H),g=c.getContext('2d');const F={g,W,H,t:{}};mod.exports.drawMawarFace(F,cfg,f);fs.writeFileSync(`/tmp/claude-0/mw/face_${i}.png`,c.toBuffer('image/png'))});console.log(W,H,list.length);
