// Build index.html + assets/shots.json from a brief. Usage: node gen.mjs <brief.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const brief=JSON.parse(readFileSync(resolve(process.argv[2]),'utf8'));
const P=(process.env.PROJECT_DIR||join(here,'..','herk-edit-kit','video-projects',brief.name)).replace(/\/?$/,'/');
const vo=JSON.parse(readFileSync(P+'assets/vo.json','utf8'));
const map=JSON.parse(readFileSync(P+'assets/vo_map.json','utf8'));
const words=vo.words.filter(w=>w.type==='word');
const FPS=30, EPS=0.0001, OVER=2, W=1080, H=1920;
const T=t=>{let r=t;for(const [a,b] of map.cuts){ if(t>=b) r-=(b-a); else if(t>a) r-=(t-a); } return r;};
const f=n=>n.toFixed(4);
const TOTAL_F=Math.ceil((map.new_dur+0.2)*FPS), TOTAL=TOTAL_F/FPS;
// camera: "static":[s,cx,cy] | "zoom":[[s,cx,cy],[s,cx,cy]] | "kfs":[[u,s,cx,cy],...]  (cx,cy = source fractions)
const norm=c=>c.kfs||(c.zoom?[[0,...c.zoom[0]],[1,...c.zoom[1]]]:[[0,...c.static],[1,...c.static]]);
const S=brief.shots.map(s=>({id:s.id,key:s.clip,src_in:s.in,bound:s.at,kfs:norm(s.cam||{static:[1,.5,.5]}),mirror:s.mirror?1:0,
  hideT:(s.hide||[0,0])[0],hideB:(s.hide||[0,0])[1],ov:s.ov||[],slow:s.slow||1}));
const st=S.map(s=>Math.round(T(s.bound)*FPS));
const shots=S.map((s,i)=>{const sf=st[i], ef=(i===S.length-1)?TOTAL_F:st[i+1];
  return {...s,sf,df:ef-sf,start:sf/FPS,dur:(ef-sf)/FPS,vdf:(i===S.length-1)?(ef-sf):(ef-sf+OVER)};});
function cam(s,cx,cy,mirror,hideT,hideB,id){
  const smin=1/(1-hideT-hideB); if(s<smin){console.log(`[${id}] scale ${s}->${smin.toFixed(3)} (hides creator captions)`); s=smin;}
  if(mirror) cx=1-cx;
  let xl=cx-0.5/s; xl=Math.max(0,Math.min(1-1/s,xl));
  let yl=cy-0.5/s; const lo=hideT, hi=1-hideB-1/s; yl=Math.max(lo,Math.min(hi,yl)); yl=Math.max(0,Math.min(1-1/s,yl));
  return {s,x:-s*xl*W,y:-s*yl*H};
}
const COL=brief.colors||{};
let vids='',tl='',caps='',ovs='',aud='';
const PLATE=process.env.PLATE==='1';           // plate = picture only (no captions/overlays), sent to VMake for text removal
const BASE=!PLATE && brief.base_video;          // cleaned plate (file in assets/) replaces the shots
if(BASE){ vids=`<video id="v-base" class="clip" data-start="0" data-duration="${f(TOTAL)}" data-track-index="1" src="assets/${brief.base_video}" muted playsinline></video>\n`; console.log('using cleaned base video',brief.base_video); }
if(!BASE) shots.forEach((sh,i)=>{
  const tr=1+(i%2);
  const k=sh.kfs.map(([u,s,cx,cy])=>({u,...cam(s,cx,cy,sh.mirror,sh.hideT,sh.hideB,sh.id)}));
  vids+=`<div id="c-${sh.id}" class="cam"><video id="v-${sh.id}" class="clip" data-start="${f(sh.start-EPS<0?0:sh.start-EPS)}" data-duration="${f(sh.vdf/FPS+EPS)}" data-track-index="${tr}" src="assets/shots/${sh.id}.mp4" muted playsinline></video></div>\n`;
  for(let j=0;j<k.length-1;j++){
    const t0=sh.start+k[j].u*sh.dur, d=(k[j+1].u-k[j].u)*sh.dur;
    const from=`{scale:${k[j].s.toFixed(4)},x:${k[j].x.toFixed(2)},y:${k[j].y.toFixed(2)}}`;
    const to=`{scale:${k[j+1].s.toFixed(4)},x:${k[j+1].x.toFixed(2)},y:${k[j+1].y.toFixed(2)},duration:${f(d)},ease:'power3.inOut'}`;
    tl+=(j===0?`tl.fromTo('#c-${sh.id}',${from},${to},${f(t0)});\n`:`tl.to('#c-${sh.id}',${to},${f(t0)});\n`);
  }
});
if(!PLATE) words.forEach((w,i)=>{
  const clean=w.text.replace(/[.,!?]/g,'').toUpperCase();
  const s0=T(w.start), nxt=words[i+1]?T(words[i+1].start):TOTAL;
  let du=Math.min(nxt-s0-0.01,(T(w.end)-s0)+0.30);
  if(i===words.length-1) du=Math.min(TOTAL-s0,T(w.end)-s0+0.35);
  const c=COL[clean.toLowerCase()]; const key=c?' '+c:'';
  caps+=`<div id="w${i}" class="w clip${key}" data-start="${f(s0)}" data-duration="${f(du)}" data-track-index="5"><span>${clean}</span></div>\n`;
  tl+=`tl.from('#w${i}',{scale:.82,opacity:0,y:10,duration:.13,ease:'back.out(2)'},${f(s0)});\n`;
});
const get=id=>{const s=shots.find(s=>s.id===id); if(!s) throw new Error('unknown shot '+id); return s;};
const pio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
function screenAt(shot,u,cx,cy){
  const k=shot.kfs.map(([uu,s,x,y])=>({u:uu,...cam(s,x,y,shot.mirror,shot.hideT,shot.hideB,shot.id)}));
  let j=0; while(j<k.length-2 && u>k[j+1].u) j++;
  const p=pio(Math.max(0,Math.min(1,(u-k[j].u)/(k[j+1].u-k[j].u))));
  const s=k[j].s+(k[j+1].s-k[j].s)*p, x=k[j].x+(k[j+1].x-k[j].x)*p, y=k[j].y+(k[j+1].y-k[j].y)*p;
  return {X:(shot.mirror?1-cx:cx)*W*s+x, Y:cy*H*s+y};
}
if(!PLATE) shots.forEach(shot=>shot.ov.forEach((o,i)=>{
  const {X,Y}=screenAt(shot,o.u,o.cx,o.cy);
  const t0=shot.start+o.u*shot.dur, du=Math.min(0.85,shot.start+shot.dur-t0), id=`ov-${shot.id}-${i}`;
  console.log(`overlay ${id} ${o.t} at screen ${X.toFixed(0)},${Y.toFixed(0)}${(Y>1000&&Y<1300)?'  (overlaps caption band!)':''}`);
  if(o.t==='ring'){
    ovs+=`<div id="${id}" class="ov clip" data-start="${f(t0)}" data-duration="${f(du)}" data-track-index="6" style="left:${(X-150).toFixed(0)}px;top:${(Y-150).toFixed(0)}px"><div class="ring"></div></div>\n`;
    tl+=`tl.fromTo('#${id} .ring',{scale:.3,opacity:0},{scale:1,opacity:1,duration:.22,ease:'back.out(2.2)'},${f(t0)});tl.to('#${id} .ring',{scale:1.12,duration:.22,yoyo:true,repeat:2,ease:'sine.inOut'},${f(t0+.22)});\n`;
  } else {
    ovs+=`<div id="${id}" class="ov clip" data-start="${f(t0)}" data-duration="${f(du)}" data-track-index="6" style="left:${(X-330).toFixed(0)}px;top:${(Y-330).toFixed(0)}px"><svg class="arrow" viewBox="0 0 200 200" width="300" height="300"><path d="M20 20 L150 150 M150 150 L150 80 M150 150 L80 150" fill="none" stroke="#000" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 20 L150 150 M150 150 L150 80 M150 150 L80 150" fill="none" stroke="#FF2D2D" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/></svg></div>\n`;
    tl+=`tl.fromTo('#${id} .arrow',{scale:.3,opacity:0,x:-40,y:-40},{scale:1,opacity:1,x:0,y:0,duration:.2,ease:'back.out(2)'},${f(t0)});tl.to('#${id} .arrow',{x:26,y:26,duration:.2,yoyo:true,repeat:2,ease:'sine.inOut'},${f(t0+.2)});\n`;
  }
}));
aud+=`<audio id="a-vo" data-start="0" data-duration="${f(map.new_dur)}" data-track-index="0" src="assets/vo_edit.wav" data-volume="1"></audio>\n`;
(brief.sfx||[]).forEach((x,i)=>{ aud+=`<audio id="a-${x.id}" data-start="${f(get(x.shot).start+x.at)}" data-duration="${f(x.dur)}" data-track-index="${10+i}" src="assets/sfx/${x.file}" data-volume="${x.vol}"></audio>\n`; });
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${brief.name}</title>
<script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:'Montserrat';font-style:italic;font-weight:900;src:url(assets/fonts/montserrat-latin-900-italic.woff2) format('woff2')}
@font-face{font-family:'Montserrat';font-style:italic;font-weight:800;src:url(assets/fonts/montserrat-latin-800-italic.woff2) format('woff2')}
*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
.cam{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;will-change:transform}
video{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover}
.w{position:absolute;left:0;width:1080px;top:1085px;height:130px;display:flex;align-items:center;justify-content:center;pointer-events:none}
.w span{font-family:'Montserrat',sans-serif;font-style:italic;font-weight:900;font-size:84px;line-height:1;letter-spacing:-1px;color:#fff;-webkit-text-stroke:11px #000;paint-order:stroke fill;text-shadow:0 5px 0 rgba(0,0,0,.5),0 0 26px rgba(0,0,0,.4);white-space:nowrap}
.w.y span{color:#FFE23B}.w.g span{color:#5CFF7B}.w.b span{color:#5CC8FF}.w.r span{color:#FF5C5C}
.ov{position:absolute;pointer-events:none;width:300px;height:300px}
.ring{width:300px;height:300px;border-radius:50%;border:16px solid #FF2D2D;box-shadow:0 0 0 6px #000,inset 0 0 0 6px #000}
</style></head><body>
<div id="root" data-composition-id="${brief.name}" data-start="0" data-duration="${f(TOTAL)}" data-width="1080" data-height="1920">
${vids}${caps}${ovs}${aud}</div>
<script>
const tl=gsap.timeline({paused:true});
${tl}window.__timelines=window.__timelines||{};window.__timelines['${brief.name}']=tl;
</script></body></html>`;
writeFileSync(P+'index.html',html);
writeFileSync(P+'assets/shots.json',JSON.stringify({fps:FPS,total_frames:TOTAL_F,shots:shots.map(s=>({id:s.id,key:s.key,src_in:s.src_in,sf:s.sf,df:s.df,vdf:s.vdf,mirror:s.mirror,slow:s.slow}))},null,1));
console.log('total',TOTAL.toFixed(3)+'s','VO',map.new_dur.toFixed(3)+'s');
console.log(shots.map(s=>`${s.id} f${s.sf}+${s.df} (${s.dur.toFixed(2)}s)`).join(' | '));
const long=shots.filter(s=>s.dur>3); if(long.length) console.log('WARNING shots longer than 3s:',long.map(s=>s.id).join(','));
