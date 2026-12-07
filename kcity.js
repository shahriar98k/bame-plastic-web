/* kcity.js — কাপ্তাই শহর রূপান্তর (পাইলট: ব্রিকফিল্ড)। kcity_cfg.js যে জায়গাগুলো "দাবি" করেছে সেখানে GLB ভবন বসায়।
   সংঘর্ষ-বাক্স game1.js আগেই বসিয়েছে (দাবি করা জায়গার মাপে)। এই ফাইল শুধু ছবি/মডেল বসায়; কিছু মোছে না।
   মডেল: Sketchfab থেকে ডাউনলোড করা (লেখক/লাইসেন্স README ও KAPTAI_ASSET_REGISTER.md-এ)। */
(function(){
if(!window.KMODE||!window.KCITY||window.__KCITY||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof sc==='undefined')return;
window.__KCITY=1;
const K=window.KCITY,A={ /* w,h,d = মডেলের মাপ (মিটার); fy = সামনের দিক ঠিক করার ঘূর্ণন; cap = সর্বোচ্চ স্কেল */
 house:{u:'models/kc-house-v1.glb',w:5,h:5,d:5.16,fy:0,cap:1.35,min:.85},
 office:{u:'models/kc-office-v1.glb',w:1.24,h:2,d:2,fy:0,cap:9.5,min:1},
 school:{u:'models/kc-school-v1.glb',w:13.3,h:5.54,d:8.11,fy:0,cap:1.4,min:.7},
 gas:{u:'models/kc-gas-v1.glb',w:11.19,h:3.74,d:5.3,fy:0,cap:1.3,min:.7},
 garage:{u:'models/kc-garage-v1.glb',w:12.38,h:4.82,d:6.24,fy:0,cap:1.3,min:.7}};
const TINT=[0xffffff,0xf2dcc4,0xdfe9f2,0xe8f0d8,0xf6e2e2,0xe6dff0];     /* ঘরের রঙের বৈচিত্র্য */
const cache={},ld=new THREE.GLTFLoader();
function load(k,cb){const c=cache[k];if(c&&c.done)return cb(c.g);if(c){c.q.push(cb);return}cache[k]={q:[cb],done:0};
 ld.load(A[k].u,g=>{const e=cache[k];g.scene.traverse(m=>{if(m.isMesh&&m.geometry&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals()});e.g=g.scene;e.done=1;e.q.forEach(f=>f(e.g))},undefined,err=>console.warn('kcity: লোড হয়নি',k,err))}
/* রাস্তার সবচেয়ে কাছের বিন্দু (nrt-এর মতোই) — ভবনের সামনের দিক রাস্তার দিকে */
function roadPt(x,z){let b=1e9,px=x,pz=z;try{const cx=Math.floor(x/60),cz=Math.floor(z/60);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const l=ASG.get((cx+a)+','+(cz+c));if(!l)continue;for(const e of l){const r=RD[e[0]],p=r[1],i=e[1],ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)),qx=ax+u*dx,qz=az+u*dz,d=Math.hypot(x-qx,z-qz);if(d<b){b=d;px=qx;pz=qz}}}}catch(e){}return[px,pz]}
function prep(src,tint){const o=src.clone(true);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false;const s=m.material,n=new THREE.MeshLambertMaterial({map:s.map||null,color:tint===1?(s.color?s.color.clone():new THREE.Color(1,1,1)):new THREE.Color(tint),side:THREE.DoubleSide,transparent:!!s.transparent,opacity:s.opacity});if(n.map)n.map.encoding=THREE.LinearEncoding;m.material=n}});return o}
function place(c){const a=A[c.kind];load(c.kind,src=>{
 const tint=c.kind==='house'?TINT[c.i%TINT.length]:1,o=prep(src,tint),rp=roadPt(c.x,c.z),dx=rp[0]-c.x,dz=rp[1]-c.z;
 let s=Math.min(2*c.hw/a.w,2*c.hd/a.d);s=Math.max(a.min,Math.min(a.cap,s));let sy=1;if(c.kind==='house'){s*=.92+((c.i*37)%9)/50;sy=.94+((c.i*53)%7)/30}
 const g=new THREE.Group();g.add(o);o.scale.set((c.kind==='house'&&c.i%2?-1:1)*s,s*sy,s);g.position.set(c.x,0,c.z);g.rotation.y=Math.atan2(dx,dz)+a.fy*Math.PI/180;
 sc.add(g);c.obj=g;c.s=s;c.size=[a.w*s,a.h*s*sy,a.d*s]})}
K.place=place;K.A=A;
for(const c of K.Q)place(c);
K.report=()=>K.Q.map(c=>({kind:c.kind,x:+c.x.toFixed(1),z:+c.z.toFixed(1),yaw:c.obj?+(c.obj.rotation.y*180/Math.PI).toFixed(0):null,scale:c.s&&+c.s.toFixed(2),size:c.size&&c.size.map(v=>+v.toFixed(1))}));
console.log('kcity: পাইলট শুরু — ভবন:',K.Q.length)})();
