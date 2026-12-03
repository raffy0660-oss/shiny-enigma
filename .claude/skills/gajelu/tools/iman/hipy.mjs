import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read('../../web/motions/mawar_motions.glb');
for(const a of d.getRoot().listAnimations()){ if(!process.argv.slice(2).includes(a.getName()))continue;
 for(const ch of a.listChannels()){ if(ch.getTargetPath()==='translation'&&ch.getTargetNode().getName()==='Hip'){const s=ch.getSampler(),i=s.getInput().getArray(),o=s.getOutput().getArray();const y=[];for(let k=0;k<i.length;k++)y.push(+o[3*k+1].toFixed(3));console.log(a.getName(),'n',i.length,'t_end',i[i.length-1],'y first6',y.slice(0,6).join(','),'last6',y.slice(-6).join(','));}}}
