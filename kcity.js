/* kcity.js — কাপ্তাই শহর রূপান্তর। kcity_cfg.js যে জায়গাগুলো "দাবি" করেছে সেখানে GLB ভবন বসায়।
   একই ধরনের সব বাড়ি একসাথে (InstancedMesh) আঁকা হয় — ফোনে ড্র-কল কম লাগে। প্রতিটি বাড়ির নিজস্ব রং।
   সংঘর্ষ-বাক্স game1.js আগেই বসিয়েছে (দাবি করা জায়গার মাপে)। কিছু মোছে না।
   মডেল: লেখক Shahriar Kamal (গেমের মালিক) — README দেখুন। */
(function(){
if(!window.KMODE||!window.KCITY||window.__KCITY||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof sc==='undefined')return;
window.__KCITY=1;
const K=window.KCITY,D=K.DIM;
const FILE={house:'kc-house-v1',oldhouse:'kc-oldhouse-v1',stilt:'kc-stilt-v1',projhome:'kc-projhome-v1',richhome:'kc-richhome-v1',office:'kc-office-v1',school:'kc-school-v1',gas:'kc-gas-v1',garage:'kc-garage-v1',villa:'kc-villa-v1',block:'kc-block-v1',flats:'kc-flats-v1',frame:'kc-frame-v1'};
for(let i=0;i<6;i++)FILE['v'+i]='kc-village-v1';
const FY={};                                            /* সামনের দিক ঠিক করার ঘূর্ণন (ডিগ্রি) */
const NOTINT={block:1,office:1,school:1,gas:1,garage:1,villa:1,flats:1,frame:1};
const PAL=[0xffffff,0xf4e6d0,0xe3ecf4,0xeaf2dc,0xf8e4e4,0xe9e2f2,0xfff1c9,0xd9eadf,0xf2d9c4,0xdce6ef,0xf7efe0,0xe4d9c8];
const cache={},ld=new THREE.GLTFLoader();
function load(f,cb){const c=cache[f];if(c&&c.done)return cb(c.g);if(c){c.q.push(cb);return}cache[f]={q:[cb],done:0};
 ld.load('models/'+f+'.glb',g=>{const e=cache[f];g.scene.traverse(m=>{if(m.isMesh&&m.geometry&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals()});e.g=g.scene;e.done=1;e.q.forEach(x=>x(e.g))},undefined,err=>console.warn('kcity: লোড হয়নি',f,err))}
function roadInfo(x,z){let b=1e9,px=x,pz=z;try{const cx=Math.floor(x/60),cz=Math.floor(z/60);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const l=ASG.get((cx+a)+','+(cz+c));if(!l)continue;for(const e of l){const r=RD[e[0]],p=r[1],i=e[1],ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)),qx=ax+u*dx,qz=az+u*dz,d=Math.hypot(x-qx,z-qz);if(d<b){b=d;px=qx;pz=qz}}}}catch(e){}return{x:px,z:pz,d:b}}
const LIST={};                                          /* ধরন -> বসানোর তালিকা */
function queue(c,yaw,s,sy){const M=new THREE.Matrix4().compose(new THREE.Vector3(c.x,0,c.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(s,s*sy,s));
 const col=new THREE.Color(NOTINT[c.kind]?0xffffff:PAL[(c.i*7+(c.zone?c.zone.length:0))%PAL.length]);(LIST[c.kind]=LIST[c.kind]||[]).push({M,col,c});c.yaw=yaw;c.s=s;c.size=[D[c.kind][0]*s,D[c.kind][1]*s*sy,D[c.kind][2]*s]}
for(const c of K.Q){const d=D[c.kind],rp=roadInfo(c.x,c.z),dx=rp.x-c.x,dz=rp.z-c.z;
 let s=Math.min(2*c.hw/d[0],2*c.hd/d[2]);s=Math.max(d[3],Math.min(d[4]*(c.osm?1.6:1),s));let sy=1;
 if(!NOTINT[c.kind]){s*=.94+((c.i*37)%9)/70;sy=.95+((c.i*53)%7)/35}
 queue(c,Math.atan2(dx,dz)+(FY[c.kind]||0)*Math.PI/180,s,sy)}
/* খোলা জমিতে বড় ভবন: জায়গা খুঁজে, সংঘর্ষ-বাক্সসহ */
K.free=[];
function siteOK(x,z,clear,roadMin){if(roadInfo(x,z).d<roadMin)return 0;for(const o of K.free)if(Math.hypot(x-o.x,z-o.z)<clear+(o.clear||40)+8)return 0;for(const b of XBB){if(b.x1<x-clear||b.x0>x+clear||b.z1<z-clear||b.z0>z+clear)continue;return 0}
 for(const p of K.protect)if(Math.hypot(x-p[0],z-p[1])<p[2]+clear)return 0;return 1}
for(const f of K.FREE){let best=null;
 for(let r=f.r0;r<=f.r1&&!best;r+=8)for(let a=0;a<360&&!best;a+=10){const x=f.cx+Math.cos(a*Math.PI/180)*r,z=f.cz+Math.sin(a*Math.PI/180)*r;if(siteOK(x,z,f.clear,f.roadMin))best=[x,z]}
 if(!best){console.warn('kcity: খোলা জায়গা মেলেনি',f.k);continue}
 const d=D[f.k],rp=roadInfo(best[0],best[1]),yaw=Math.atan2(rp.x-best[0],rp.z-best[1])+(FY[f.k]||0)*Math.PI/180,s=f.scale,hw=d[0]*s*.45,hd=d[2]*s*.4;
 const tx=Math.cos(yaw),tz=-Math.sin(yaw),nx=Math.sin(yaw),nz=Math.cos(yaw);
 const cc=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(q=>[best[0]+tx*q[0]+nx*q[1],best[1]+tz*q[0]+nz*q[1]]);
 const nb={p:cc.flat(),x0:Math.min(...cc.map(m=>m[0])),x1:Math.max(...cc.map(m=>m[0])),z0:Math.min(...cc.map(m=>m[1])),z1:Math.max(...cc.map(m=>m[1]))};XBB.push(nb);BB.push(nb);
 const c={kind:f.k,zone:'খোলা',x:best[0],z:best[1],i:K.Q.length+K.free.length,free:1,clear:f.clear};K.free.push(c);queue(c,yaw,s,1)}
/* হোটেল দুটি: পুরোনো বাক্স লুকিয়ে নতুন মডেল (সামনে +z), বাংলা সাইনবোর্ডসহ */
K.hotels=[];
for(const q of K.HQ){const H=K.HOTEL[q.name];q.g.children.slice().forEach(ch=>{ch.visible=false});
 load(H.file,src=>{const o=src.clone(true);o.traverse(m=>{if(m.isMesh){m.castShadow=true;const s=m.material;m.material=new THREE.MeshLambertMaterial({map:s.map||null,vertexColors:!!s.vertexColors,color:new THREE.Color(H.bright||1,H.bright||1,H.bright||1),emissive:new THREE.Color(H.emis||0),side:THREE.DoubleSide});if(m.material.map)m.material.map.encoding=THREE.LinearEncoding}});
  o.scale.set(H.sx,H.sy,H.sz);q.g.add(o);const top=H.h*H.sy,fz=H.d*H.sz/2;
  if(typeof kSign==='function'){const rows=[[H.sign,110]];
   if(q.name==='kamal'){const sg=new THREE.Mesh(new THREE.PlaneGeometry(H.signW,H.signH),kSign(1024,180,H.color,[[H.sign,110]]));sg.position.set(0,H.signY,fz+.5);q.g.add(sg)}
   else{const bk=new THREE.Mesh(new THREE.BoxGeometry(H.signW+.6,H.signH+.3,.3),new THREE.MeshLambertMaterial({color:0x2b2b2b}));bk.position.set(0,top+1.7,fz-.4);q.g.add(bk);
    const ph=Math.round(2048*H.signH/H.signW);const bd=new THREE.Mesh(new THREE.PlaneGeometry(H.signW,H.signH),kSign(2048,ph,H.color,[[H.sign,Math.round(ph*.56)],[H.sign2,Math.round(ph*.26)]]));bd.position.set(0,top+1.7,fz-.2);q.g.add(bd)}}
  K.hotels.push(q)})}
/* মডেল লোড হলে ধরন ধরে একসাথে বসানো */
K.draw=0;K.tris=0;K.chunks=[];K.R=380;
function pickRoot(src,kind){if(/^v\d$/.test(kind)){const n=src.getObjectByName('b'+kind[1]);return n||src}return src}
for(const kind in LIST){load(FILE[kind],src=>{const list=LIST[kind],root=pickRoot(src,kind);root.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();
 root.traverse(m=>{if(!m.isMesh)return;const rel=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),s=m.material,
  mat=new THREE.MeshLambertMaterial({map:s.map||null,vertexColors:!!s.vertexColors,color:0xffffff,side:THREE.DoubleSide});if(mat.map)mat.map.encoding=THREE.LinearEncoding;
  const T=new THREE.Matrix4(),cells={};
  list.forEach(it=>{const key=Math.floor(it.c.x/150)+','+Math.floor(it.c.z/150);(cells[key]=cells[key]||[]).push(it)});
  for(const key in cells){const L=cells[key],im=new THREE.InstancedMesh(m.geometry,mat,L.length);let sx=0,sz=0;
   L.forEach((it,i)=>{T.multiplyMatrices(it.M,rel);im.setMatrixAt(i,T);im.setColorAt(i,it.col);sx+=it.c.x;sz+=it.c.z});
   im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;im.castShadow=true;im.receiveShadow=false;
   im.userData.cx=sx/L.length;im.userData.cz=sz/L.length;sc.add(im);K.chunks.push(im);K.draw++;
   K.tris+=(m.geometry.index?m.geometry.index.count/3:m.geometry.attributes.position.count/3)*L.length}});
 list.forEach(it=>it.c.placed=1)})}
/* দূরের বাড়ি আঁকা বন্ধ (ফোনের গতির জন্য): প্রতি কয়েক ফ্রেমে ক্যামেরার দূরত্ব দেখে */
let fr=0;function cull(){const p=cam.position;let n=0;for(const m of K.chunks){const v=Math.hypot(m.userData.cx-p.x,m.userData.cz-p.z)<K.R+120;if(m.visible!==v)m.visible=v;if(v)n++}K.vis=n}
K.cull=cull;const prevHook=window.BPBUSTCAM;window.BPBUSTCAM=function(dt){if((fr++%6)===0)cull();return prevHook?prevHook.apply(this,arguments):undefined};
K.report=()=>K.Q.concat(K.free).map(c=>({kind:c.kind,zone:c.zone,x:+c.x.toFixed(1),z:+c.z.toFixed(1),yaw:c.placed?+(c.yaw*180/Math.PI).toFixed(0):null,scale:c.s&&+c.s.toFixed(2),size:c.size&&c.size.map(v=>+v.toFixed(1)),free:c.free?1:0}));
console.log('kcity: শুরু — ভবন:',K.Q.length,'খোলা:',K.free.length)})();
