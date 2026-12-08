import {NodeIO} from '@gltf-transform/core';import * as THREE from '/root/gajelu/node_modules/three/build/three.module.js';import fs from 'fs';
const [,, glb, out, deg='75', headDeg='0']=process.argv;
const d=await new NodeIO().read(glb);const sk=d.getRoot().listSkins()[0];const p=d.getRoot().listMeshes()[0].listPrimitives()[0];
const joints=sk.listJoints();const ibm=sk.getInverseBindMatrices().getArray();
const J=p.getAttribute('JOINTS_0').getArray(),W=p.getAttribute('WEIGHTS_0').getArray(),P=p.getAttribute('POSITION').getArray();
const idx=new Map(joints.map((j,i)=>[j,i]));
const world=joints.map(j=>new THREE.Matrix4().fromArray(j.getWorldMatrix()));
const pose=world.map(m=>m.clone());
function sub(j,fn){fn(j);for(const c of j.listChildren())if(idx.has(c))sub(c,fn)}
function rotate(name,axis,ang){const j=joints.find(x=>x.getName()==name);const pos=new THREE.Vector3().setFromMatrixPosition(world[idx.get(j)]);
 const R=new THREE.Matrix4().makeTranslation(pos.x,pos.y,pos.z).multiply(new THREE.Matrix4().makeRotationAxis(axis,ang)).multiply(new THREE.Matrix4().makeTranslation(-pos.x,-pos.y,-pos.z));
 sub(j,x=>{const i=idx.get(x);pose[i]=R.clone().multiply(pose[i])})}
const a=+deg*Math.PI/180;rotate('L_Upperarm',new THREE.Vector3(0,0,1),-a);rotate('R_Upperarm',new THREE.Vector3(0,0,1),a);
if(+headDeg)rotate('Head',new THREE.Vector3(0,1,0),+headDeg*Math.PI/180);
const sm=joints.map((j,i)=>pose[i].clone().multiply(new THREE.Matrix4().fromArray(ibm.subarray(16*i,16*i+16))));
const o=new Float32Array(P.length);const v=new THREE.Vector3(),acc=new THREE.Vector3();
for(let i=0;i<P.length/3;i++){acc.set(0,0,0);for(let k=0;k<4;k++){const w=W[4*i+k];if(!w)continue;v.set(P[3*i],P[3*i+1],P[3*i+2]).applyMatrix4(sm[J[4*i+k]]);acc.addScaledVector(v,w)}o[3*i]=acc.x;o[3*i+1]=acc.y;o[3*i+2]=acc.z}
fs.writeFileSync(out,Buffer.from(o.buffer));console.log('posed',out);
