// join-prims.mjs: merge a GLB's primitives by material (flatten + join). Many small primitives = hundreds of draw calls and a simplifier that deletes small panes.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {flatten,join,prune} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read(process.argv[2]);
const n=()=>d.getRoot().listMeshes().reduce((a,m)=>a+m.listPrimitives().length,0);const before=n();
await d.transform(flatten(),join({keepMeshes:false,keepNamed:false}),prune());
await io.write(process.argv[3],d);console.log(process.argv[2],'prims',before,'->',n())
