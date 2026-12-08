import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);
for(const m of d.getRoot().listMaterials()){console.log(m.getName(),'base',m.getBaseColorTexture()?.getSize(),'mr',m.getMetallicRoughnessTexture()?.getSize(),'n',m.getNormalTexture()?.getSize(),'em',m.getEmissiveTexture()?.getSize(),'occ',m.getOcclusionTexture()?.getSize(),'met',m.getMetallicFactor(),'rough',m.getRoughnessFactor(),m.getAlphaMode(),m.getBaseColorFactor())}
const p=d.getRoot().listMeshes()[0].listPrimitives()[0];console.log(p.listSemantics().join(','),'tex0 sem', p.getAttribute('TEXCOORD_0')?.getCount());
