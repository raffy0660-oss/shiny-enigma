import {NodeIO} from '@gltf-transform/core';
const io=new NodeIO();const d=await io.read('/tmp/claude-0/mw/mawar.glb');const sk=d.getRoot().listSkins()[0];const p=d.getRoot().listMeshes()[0].listPrimitives()[0];
const names=sk.listJoints().map(j=>j.getName());const H=names.indexOf('Head'),S2=names.indexOf('Spine02');
const Ja=p.getAttribute('JOINTS_0'),Wa=p.getAttribute('WEIGHTS_0'),P=p.getAttribute('POSITION').getArray();
const J=Ja.getArray(),W=Wa.getArray();const isArm=names.map(n=>/Upperarm|Clavicle|Forearm|Hand|Elbow|Pinky|Ring|Mid|Index|Thumb/.test(n));
let nh=0,nt=0;
for(let i=0;i<P.length/3;i++){const x=P[3*i],y=P[3*i+1];
 // 1. head lock: y>0.625 (all x) full, band 0.585..0.625 only inside |x|<0.11
 let t=y>0.625?1:(y>0.585&&Math.abs(x)<0.11?(y-0.585)/0.04:0);
 if(t>0){nh++;let hs=-1;for(let k=0;k<4;k++)if(J[4*i+k]===H&&W[4*i+k]>0)hs=k;
  if(hs<0){let m=0;for(let k=1;k<4;k++)if(W[4*i+k]<W[4*i+m])m=k;hs=m;J[4*i+m]=H;W[4*i+m]=0}
  for(let k=0;k<4;k++)W[4*i+k]*=(1-t);W[4*i+hs]+=t;continue}
 // 2. torso/chest inside the shoulder joints: no arm influence
 if(Math.abs(x)<0.095&&y<0.6&&y>0.3){let rem=0,s=0;for(let k=0;k<4;k++)if(isArm[J[4*i+k]]){rem+=W[4*i+k];W[4*i+k]=0}else s+=W[4*i+k];
  if(rem>0){nt++;if(s<1e-4){J[4*i]=S2;W[4*i]=1;for(let k=1;k<4;k++)W[4*i+k]=0}else for(let k=0;k<4;k++)W[4*i+k]/=s}}}
Ja.setArray(J);Wa.setArray(W);await io.write('/tmp/claude-0/mw/mawar_fix.glb',d);console.log('head-locked',nh,'torso arm-free',nt);
