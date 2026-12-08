// statistik kehalusan klip motions/mawar_motions.glb: durasi, kecepatan sudut puncak (p99, deg/s) rata-rata tulang atas, selisih awal-akhir (loop), jangkauan Hip
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read('../../web/motions/mawar_motions.glb');
const rows=[];
for(const a of d.getRoot().listAnimations()){
  let dur=0,speeds=[],loop=[],hip=[0,0,0,0,0,0];
  for(const ch of a.listChannels()){const s=ch.getSampler(),inp=s.getInput().getArray(),out=s.getOutput().getArray(),path=ch.getTargetPath(),nm=ch.getTargetNode()?.getName();dur=Math.max(dur,inp[inp.length-1]);
    if(path==='rotation'&&/Spine|Head|Clavicle|Upperarm|Forearm|Neck|Thigh|Calf/.test(nm)){const n=inp.length;let mx=0;const sp=[];
      for(let i=1;i<n;i++){const q0=out.slice(4*(i-1),4*i),q1=out.slice(4*i,4*i+4);let dot=Math.abs(q0[0]*q1[0]+q0[1]*q1[1]+q0[2]*q1[2]+q0[3]*q1[3]);dot=Math.min(1,dot);const ang=2*Math.acos(dot)*180/Math.PI,dt=inp[i]-inp[i-1];if(dt>0)sp.push(ang/dt);}
      sp.sort((x,y)=>x-y);speeds.push(sp[Math.floor(sp.length*0.99)]||0);
      const q0=out.slice(0,4),q1=out.slice(4*(n-1),4*n);const dot=Math.min(1,Math.abs(q0[0]*q1[0]+q0[1]*q1[1]+q0[2]*q1[2]+q0[3]*q1[3]));loop.push(2*Math.acos(dot)*180/Math.PI);}
    if(path==='translation'&&nm==='Hip'){const n=inp.length;for(let k=0;k<3;k++){let mn=1e9,mx=-1e9;for(let i=0;i<n;i++){const v=out[3*i+k];mn=Math.min(mn,v);mx=Math.max(mx,v)}hip[k]=mn;hip[3+k]=mx;}}}
  const avg=x=>x.length?x.reduce((p,c)=>p+c,0)/x.length:0;
  rows.push({n:a.getName(),dur:+dur.toFixed(2),v99:Math.round(avg(speeds)),loop:+avg(loop).toFixed(1),hipY:+(hip[4]-hip[1]).toFixed(3),hipXZ:+Math.hypot(hip[3]-hip[0],hip[5]-hip[2]).toFixed(2)});
}
rows.sort((a,b)=>a.v99-b.v99);
console.log('nama dur  v99(deg/s) loopErr(deg) hipY hipXZ');for(const r of rows)console.log(r.n.padEnd(22),String(r.dur).padEnd(6),String(r.v99).padEnd(6),String(r.loop).padEnd(6),String(r.hipY).padEnd(6),r.hipXZ);
