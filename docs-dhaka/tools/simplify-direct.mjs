// simplify-direct.mjs <in.glb> <out.glb> <target_tris>   env ERR=0.02 FLAGS=LockBorder
// Per-primitive meshopt simplification, no Prune flag (Prune deletes small parts). Primitives under 2400 indices are left alone, large ones are floored at 600.
// Run join-prims.mjs first so primitives are large.
import {NodeIO} from '@gltf-transform/core';import {MeshoptSimplifier} from 'meshoptimizer';import {compactPrimitive,prune} from '@gltf-transform/functions';
await MeshoptSimplifier.ready;const io=new NodeIO();const d=await io.read(process.argv[2]);const target=+process.argv[4];
let tot=0;const ps=[];for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){ps.push(p);tot+=p.getIndices().getCount()}
const ratio=target*3/tot;
for(const p of ps){const idx=p.getIndices(),pos=p.getAttribute('POSITION');
 if(p.getMode()!==4||idx.getCount()<2400)continue;
 const want=Math.min(idx.getCount(),Math.max(600,Math.floor(idx.getCount()*ratio/3)*3));if(want>=idx.getCount())continue;
 let ni;try{[ni]=MeshoptSimplifier.simplify(new Uint32Array(idx.getArray()),new Float32Array(pos.getArray()),3,want,+(process.env.ERR||0.02),(process.env.FLAGS||'').split(',').filter(Boolean))}catch(e){console.log('skip prim',idx.getCount());continue}
 idx.setArray(ni);compactPrimitive(p)}
await d.transform(prune());let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;
await io.write(process.argv[3],d);console.log('tris',t)
