import {Document,NodeIO} from '@gltf-transform/core';import fs from 'fs';
const d=new Document();const buf=d.createBuffer();const X=5.1,Z=15.2,H=45;
const tex=d.createTexture('facade').setImage(fs.readFileSync('atlas.jpg')).setMimeType('image/jpeg');
const mat=d.createMaterial('P44K').setBaseColorTexture(tex).setRoughnessFactor(.9).setMetallicFactor(0);
const U=(x,y)=>[x/2048,y/2048];const pos=[],nor=[],uv=[],idx=[];
function quad(c,n,r){// c: 4 corners [bl,br,tr,tl], uv rect r=[x0,y0,x1,y1] px (y down)
 const b=pos.length/3;const [x0,y0,x1,y1]=r;const uvs=[U(x0,y1),U(x1,y1),U(x1,y0),U(x0,y0)];
 c.forEach((p,i)=>{pos.push(...p);nor.push(...n);uv.push(...uvs[i])});idx.push(b,b+1,b+2,b,b+2,b+3)}
quad([[X,0,Z],[X,0,-Z],[X,H,-Z],[X,H,Z]],[1,0,0],[0,0,768,1136]);          // +X: right=-Z
quad([[-X,0,-Z],[-X,0,Z],[-X,H,Z],[-X,H,-Z]],[-1,0,0],[768,0,1536,1136]);   // -X: right=+Z
quad([[-X,0,Z],[X,0,Z],[X,H,Z],[-X,H,Z]],[0,0,1],[1536,0,1792,1136]);       // +Z: right=+X
quad([[X,0,-Z],[-X,0,-Z],[-X,H,-Z],[X,H,-Z]],[0,0,-1],[1792,0,2048,1136]); // -Z: right=-X
quad([[-X,H,Z],[X,H,Z],[X,H,-Z],[-X,H,-Z]],[0,1,0],[0,1136,256,1904]);     // top: right=+X, up=-Z
const f=(a,t)=>d.createAccessor().setType(t).setArray(a).setBuffer(buf);
const prim=d.createPrimitive().setAttribute('POSITION',f(new Float32Array(pos),'VEC3')).setAttribute('TEXCOORD_0',f(new Float32Array(uv),'VEC2')).setIndices(f(new Uint16Array(idx),'SCALAR')).setMaterial(mat);
const mesh=d.createMesh('p44k').addPrimitive(prim);const node=d.createNode('p44k').setMesh(mesh);d.createScene().addChild(node);
await new NodeIO().write('out/dhaka-p44k-v1.glb',d);console.log('written',fs.statSync('out/dhaka-p44k-v1.glb').size,'bytes, tris',idx.length/3)
