/* kcity.js — কাপ্তাই শহর রূপান্তর (পাইলট: ব্রিকফিল্ড)। kcity_cfg.js যে জায়গাগুলো "দাবি" করেছে সেখানে GLB ভবন বসায়।
   সংঘর্ষ-বাক্স game1.js আগেই বসিয়েছে (দাবি করা জায়গার মাপে)। এই ফাইল শুধু ছবি/মডেল বসায়; কিছু মোছে না।
   মডেল: লেখক Shahriar Kamal (গেমের মালিক) — README দেখুন। */
(function(){
if(!window.KMODE||!window.KCITY||window.__KCITY||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof sc==='undefined')return;
window.__KCITY=1;
const K=window.KCITY,D=K.DIM;
const FILE={house:'kc-house-v1',oldhouse:'kc-oldhouse-v1',stilt:'kc-stilt-v1',office:'kc-office-v1',school:'kc-school-v1',gas:'kc-gas-v1',garage:'kc-garage-v1',villa:'kc-villa-v1'};
for(let i=0;i<6;i++)FILE['v'+i]='kc-village-v1';
const FY={}; /* সামনের দিক ঠিক করার ঘূর্ণন (ডিগ্রি) — ছবি দেখে মেলানো */
const TINT=[0xffffff,0xf2dcc4,0xdfe9f2,0xe8f0d8,0xf6e2e2,0xe6dff0];
const cache={},ld=new THREE.GLTFLoader();
function load(f,cb){const c=cache[f];if(c&&c.done)return cb(c.g);if(c){c.q.push(cb);return}cache[f]={q:[cb],done:0};
 ld.load('models/'+f+'.glb',g=>{const e=cache[f];g.scene.traverse(m=>{if(m.isMesh&&m.geometry&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals()});e.g=g.scene;e.done=1;e.q.forEach(x=>x(e.g))},undefined,err=>console.warn('kcity: লোড হয়নি',f,err))}
function roadInfo(x,z){let b=1e9,px=x,pz=z;try{const cx=Math.floor(x/60),cz=Math.floor(z/60);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const l=ASG.get((cx+a)+','+(cz+c));if(!l)continue;for(const e of l){const r=RD[e[0]],p=r[1],i=e[1],ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)),qx=ax+u*dx,qz=az+u*dz,d=Math.hypot(x-qx,z-qz);if(d<b){b=d;px=qx;pz=qz}}}}catch(e){}return{x:px,z:pz,d:b}}
function pick(src,kind){if(/^v\d$/.test(kind)){const n=src.getObjectByName('b'+kind[1]);return n||src}return src}
function prep(src,kind,tint){const o=pick(src,kind).clone(true);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false;const s=m.material,n=new THREE.MeshLambertMaterial({map:s.map||null,color:new THREE.Color(tint),side:THREE.DoubleSide});if(n.map)n.map.encoding=THREE.LinearEncoding;m.material=n}});return o}
function place(c){const d=D[c.kind];load(FILE[c.kind],src=>{
 const tint=c.kind==='house'?TINT[c.i%TINT.length]:0xffffff,o=prep(src,c.kind,tint),rp=roadInfo(c.x,c.z),dx=rp.x-c.x,dz=rp.z-c.z;
 let s=Math.min(2*c.hw/d[0],2*c.hd/d[2]);s=Math.max(d[3],Math.min(d[4],s));let sy=1;
 if(c.kind==='house'){s*=.92+((c.i*37)%9)/50;sy=.94+((c.i*53)%7)/30}
 const mir=(c.kind==='house'||c.kind==='oldhouse'||c.kind==='stilt'||/^v\d$/.test(c.kind))&&c.i%2?-1:1;
 const g=new THREE.Group();g.add(o);o.scale.set(mir*s,s*sy,s);g.position.set(c.x,0,c.z);g.rotation.y=Math.atan2(dx,dz)+(FY[c.kind]||0)*Math.PI/180;
 sc.add(g);c.obj=g;c.s=s;c.size=[d[0]*s,d[1]*s*sy,d[2]*s]})}
K.place=place;K.FY=FY;
for(const c of K.Q)place(c);
/* খোলা জমিতে বড় ভবন: জায়গা খুঁজে, সংঘর্ষ-বাক্সসহ বসানো */
K.free=[];
function siteOK(x,z,clear,roadMin){if(roadInfo(x,z).d<roadMin)return 0;for(const b of XBB){if(b.x1<x-clear||b.x0>x+clear||b.z1<z-clear||b.z0>z+clear)continue;return 0}
 for(const p of K.protect)if(Math.hypot(x-p[0],z-p[1])<p[2]+clear)return 0;return 1}
for(const f of K.FREE){let best=null;
 for(let r=f.r0;r<=f.r1&&!best;r+=8)for(let a=0;a<360&&!best;a+=10){const x=f.cx+Math.cos(a*Math.PI/180)*r,z=f.cz+Math.sin(a*Math.PI/180)*r;if(siteOK(x,z,f.clear,f.roadMin))best=[x,z]}
 if(!best){console.warn('kcity: খোলা জায়গা মেলেনি',f.k);continue}
 const d=D[f.k],rp=roadInfo(best[0],best[1]),dx=rp.x-best[0],dz=rp.z-best[1],yaw=Math.atan2(dx,dz)+(FY[f.k]||0)*Math.PI/180,s=f.scale,hw=d[0]*s*.45,hd=d[2]*s*.4;
 const tx=Math.cos(yaw),tz=-Math.sin(yaw),nx=Math.sin(yaw),nz=Math.cos(yaw);
 const cc=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(q=>[best[0]+tx*q[0]+nx*q[1],best[1]+tz*q[0]+nz*q[1]]);
 const nb={p:cc.flat(),x0:Math.min(...cc.map(m=>m[0])),x1:Math.max(...cc.map(m=>m[0])),z0:Math.min(...cc.map(m=>m[1])),z1:Math.max(...cc.map(m=>m[1]))};XBB.push(nb);BB.push(nb);
 const rec={kind:f.k,x:best[0],z:best[1],yaw,scale:s};K.free.push(rec);
 load(FILE[f.k],src=>{const o=prep(src,f.k,0xffffff);o.scale.setScalar(s);const g=new THREE.Group();g.add(o);g.position.set(best[0],0,best[1]);g.rotation.y=yaw;sc.add(g);rec.obj=g})}
K.report=()=>K.Q.map(c=>({kind:c.kind,x:+c.x.toFixed(1),z:+c.z.toFixed(1),yaw:c.obj?+(c.obj.rotation.y*180/Math.PI).toFixed(0):null,scale:c.s&&+c.s.toFixed(2),size:c.size&&c.size.map(v=>+v.toFixed(1))})).concat(K.free.map(r=>({kind:r.kind,x:+r.x.toFixed(1),z:+r.z.toFixed(1),yaw:r.obj?+(r.yaw*180/Math.PI).toFixed(0):null,scale:r.scale,size:D[r.kind].slice(0,3).map(v=>+(v*r.scale).toFixed(1)),free:1})));
console.log('kcity: পাইলট শুরু — ভবন:',K.Q.length,'খোলা:',K.free.length)})();
