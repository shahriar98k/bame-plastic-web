import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {metalRough,compactPrimitive,getBounds,flatten,weld,simplify,prune,dedup,textureCompress,transformMesh,join} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [,, src, out, hStr, ratioStr, texStr]=process.argv;
const H=+hStr, ratio=+ratioStr, TS=+texStr;
const d=await io.read('/mnt/user-data/uploads/'+src);
await d.transform(metalRough());
// keep only base colour (+emissive) per material
for(const m of d.getRoot().listMaterials()){
  m.setNormalTexture(null);m.setOcclusionTexture(null);m.setMetallicRoughnessTexture(null);
  m.setMetallicFactor(0);m.setRoughnessFactor(.85);m.setEmissiveFactor([0,0,0]);m.setEmissiveTexture(null);
  for(const e of m.listExtensions()) m.setExtension(e.extensionName,null);
  if(m.getAlpha&&m.getAlphaMode()==='BLEND'&&!m.getBaseColorTexture())m.setAlphaMode('OPAQUE');
}
{let idx=0;const drop=(process.env.DROPIDX||'').split(',').filter(Boolean).map(Number);
 for(const n of d.getRoot().listNodes()){if(!n.getMesh())continue;const b0=getBounds(n);
  if(drop.includes(idx)||(process.env.DROPY&&b0.max[1]<+process.env.DROPY))n.setMesh(null);idx++}}
await d.transform(flatten(),prune());
// bake: normalise to base y=0, centre XZ, target height H
const sc=d.getRoot().getDefaultScene();
let b=getBounds(sc);
const G0=process.env.GROUND0;const s=G0?(+process.env.SCALE||1):H/(b.max[1]-b.min[1]), cx=(b.max[0]+b.min[0])/2, cz=(b.max[2]+b.min[2])/2;
for(const n of d.getRoot().listNodes()){
  if(n.getMesh()){
    const t=n.getWorldMatrix(); 
  }
}
// apply as root transform on all scene children via a parent node
const root=d.createNode('norm').setScale([s,s,s]).setTranslation([-cx*s,G0?0:-b.min[1]*s,-cz*s]);
for(const c of sc.listChildren()){sc.removeChild(c);root.addChild(c)}
sc.addChild(root);
await d.transform(flatten());
// bake the root transform into vertices
for(const n of d.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;
  const w=n.getWorldMatrix();
  for(const p of m.listPrimitives()){
    const pos=p.getAttribute('POSITION');const a=pos.getArray();
    const nor=p.getAttribute('NORMAL');
    for(let i=0;i<a.length;i+=3){const x=a[i],y=a[i+1],z=a[i+2];
      a[i]=w[0]*x+w[4]*y+w[8]*z+w[12];a[i+1]=w[1]*x+w[5]*y+w[9]*z+w[13];a[i+2]=w[2]*x+w[6]*y+w[10]*z+w[14]}
    pos.setArray(a);
    if(nor){const na=nor.getArray();for(let i=0;i<na.length;i+=3){const x=na[i],y=na[i+1],z=na[i+2];
      na[i]=w[0]*x+w[4]*y+w[8]*z;na[i+1]=w[1]*x+w[5]*y+w[9]*z;na[i+2]=w[2]*x+w[6]*y+w[10]*z;
      const l=Math.hypot(na[i],na[i+1],na[i+2])||1;na[i]/=l;na[i+1]/=l;na[i+2]/=l}nor.setArray(na)}
  }
  n.setTranslation([0,0,0]).setRotation([0,0,0,1]).setScale([1,1,1]);
}
const root2=d.getRoot().listNodes().find(n=>n.getName()==='norm');
if(root2){root2.setTranslation([0,0,0]).setScale([1,1,1])}
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){for(const k of ['NORMAL','TANGENT','COLOR_0','TEXCOORD_1']){const a=p.getAttribute(k);if(a)p.setAttribute(k,null)}}
await d.transform(weld());
if(process.env.ROOF){ // roofs are never seen up close: sloppy-cut them only
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){
  if(!/roof/i.test(p.getMaterial()?.getName()||''))continue;
  const idx=p.getIndices();const pos=p.getAttribute('POSITION').getArray();const n=idx.getCount();
  const [ni]=MeshoptSimplifier.simplifySloppy(idx.getArray(),pos,3,null,Math.floor(n*+process.env.ROOF/3)*3,0.2);
  idx.setArray(ni);compactPrimitive(p);}
}
if(ratio<1) await d.transform(simplify({simplifier:MeshoptSimplifier,ratio,error:+(process.env.ERR||0.02),lockBorder:false}));
await d.transform(textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[TS,TS],quality:78}),prune(),dedup());
const b2=getBounds(d.getRoot().getDefaultScene());
let tris=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();tris+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3}
await io.write(out,d);
console.log(out,'tris',tris,'KB',Math.round(fs.statSync(out).size/1024),'bbox',b2.min.map(v=>+v.toFixed(1)),b2.max.map(v=>+v.toFixed(1)));
