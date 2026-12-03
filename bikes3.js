/* bikes3.js — নতুন বাইক: হার্লে-ডেভিডসন সেভেন্টি-টু (HD FXT) ২০১৫ (GLB মডেল). "🏍️ বাইক" বাটনে আসে (bikesec.js)।
   মডেল: "Harley-Davidson Seventy-Two HD FXT 2015" — তৈরি করেছেন ᗩᒪE᙭. Kᗩ.🚗 (https://sketchfab.com/Alex.Ka.), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/harley-davidson-seventy-two-hd-fxt-2015-15e67a3076494bb99ba7504c9913ceb5
   (পরিবর্তন: বাঁকানো সামনের চাকা সোজা করা, কাত হয়ে থাকা বাইক সোজা করা, সাইড-স্ট্যান্ড বাদ, মাপ মিটারে, চাকা আলাদা পিভটে (ঘোরে); টেক্সচার JPEG)
   বাদ দিতে: index.html থেকে bikes3.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPB3||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPB3=1;
const KEY='hd72',URL_='models/harley-seventy-two-v1.glb';
const CFG={ord:3,n:'হার্লে-ডেভিডসন সেভেন্টি-টু',em:'🏍️',top:41,acc:7.2,pullA:9.5,pullTop:47,drag:.0016,brk:10,steer:.9,ol:1.15,hw:.45,mass:2.6,info:'১২০০ সিসি ক্রুজার · লম্বা ফর্ক, ধীরে ঘোরে কিন্তু দমদার · মডেল: ᗩᒪE᙭. Kᗩ. (Sketchfab, CC BY 4.0)'};
/* আরোহী বসানো (game1.js-এর seatRider-এর মতো, নিজের কপি) */
function ik2(par,pv,kn,L1,L2,tw,pref){par.updateMatrixWorld(true);const t=par.worldToLocal(tw.clone()),p=pv.position;const dy=t.y-p.y,dz=t.z-p.z,d0=Math.hypot(dy,dz),dist=Math.min(Math.max(d0,Math.abs(L1-L2)+.01),L1+L2-.005),th0=Math.atan2(-dz,-dy),al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+dist*dist-L2*L2)/(2*L1*dist)))),c=[th0+al,th0-al];
 const kz=th=>p.z-Math.sin(th)*L1,ky=th=>p.y-Math.cos(th)*L1;let th1;if(pref==='fwd')th1=kz(c[0])>kz(c[1])?c[0]:c[1];else th1=ky(c[0])<ky(c[1])?c[0]:c[1];
 const Ey=ky(th1),Ez=kz(th1),th2=Math.atan2(-(t.z-Ez),-(t.y-Ey));pv.rotation.x=th1;kn.rotation.x=th2-th1}
function rider(g,P){if(typeof V6==='undefined'||!V6.mkHuman)return null;const pk=a=>a[Math.floor(Math.random()*a.length)];
 const h=V6.mkHuman(V6.humanSpec(0,{shirt:pk([0x3b4a6b,0xd32f2f,0x2e7d32,0x222222]),pants:pk([0x2b3a67,0x222222,0x37474f]),hs:'short',lungi:0,stache:Math.random()<.5,helmet:pk([0x222222,0xf9a825,0xc62828,0xffffff]),shoe:0x1a1a1a,shades:Math.random()<.4,h:1}),true),u=h.userData,s=h.scale.x;
 h.rotation.y=Math.PI;h.position.set(0,P.hipY-.92*s,P.hipZ);u.bp.rotation.x=P.lean;g.add(h);g.updateMatrixWorld(true);
 for(const [pv,kn,x] of[[u.aL,u.eL,-1],[u.aR,u.eR,1]])ik2(u.bp,pv,kn,.3,.3,new THREE.Vector3(-x*P.gx,P.gy,P.gz),'low');
 [[u.lL,u.kL,0],[u.lR,u.kR,1]].forEach(([pv,kn,k])=>{const f=P.feet[k];ik2(h,pv,kn,.46,.44,new THREE.Vector3(f[0],f[1],f[2]),'fwd')});
 u.lL.rotation.z=-P.ab;u.lR.rotation.z=P.ab;h.traverse(o=>{if(o.isMesh){o.userData.own=1;o.castShadow=true}});g.userData.rdr=h;return h}
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.y=-b0.min.y;
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(F|R)$/.test(o.name)){const r=(o.userData&&o.userData.r)||.31;wheels.push({o,r:-r});o.traverse(q=>{if(q.isMesh)q.userData.own=1})}
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'';
  if(mt.transparent||mt.opacity<1){o.userData.glass=1;o.renderOrder=2}
  if(/^(chrome|black_chrome|black_mate|black_plastic|brakedisc|brakelight|headlight|reflectors|seat|Mirror|spdglass|tire)$/.test(mn))o.userData.own=1;/* ক্ষতিতে লাইট/সিট/ইঞ্জিন চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false}
  mt.envMapIntensity=/^(chrome|black_chrome|Mirror|texture3aluminium|body_color)$/.test(mn)?.9:.45;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^(brakelight|headlight)$/.test(mn)){mt.userData.em=mn==='brakelight'?0xff2a14:(mt.emissive.getHex()||0xffffff);mt.emissive.setHex(mt.userData.em);lightM.push(mt)}
  mt.needsUpdate=true;
 });
 rider(root,{hipY:.74,hipZ:.52,lean:.38,gx:.39,gy:1.12,gz:-.26,ab:.3,feet:[[.2,.3,-.05],[-.2,.3,-.05]]});
 const LA=[];root.userData.lamps=LA.map(a=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:a[6]}));mm.position.set(a[0],a[1],a[2]);mm.userData.own=1;mm.userData.c=a[6];root.add(mm);return mm});
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return root;
}
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 /* টেইললাইট লাল ও সিগন্যাল কমলা: রাতে জ্বলে, দিনে হালকা (মডেলে সবসময় জ্বলা ছিল) */
 mt.emissive.setHex(mt.userData.em);mt.emissiveIntensity=n?1.2:.12;mt.needsUpdate=true}
 for(const mm of g.userData.lamps||[]){mm.material.color.setHex(mm.userData.c);mm.material.color.multiplyScalar(n?1:.35)}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function fail(e){console.warn('hd72 লোড হয়নি',e);if(window.BPBIKE)BPBIKE.fail(KEY)}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const root=build(gl);
  if(typeof shadow==='function')shadow(root,.8,2.4);
  const bm=mkBeam(8,6);bm.position.set(0,.22,-(8/2+1.4));root.add(bm);root.userData.beam=bm;
  root.visible=false;PLY[KEY]=root;night(typeof NIGHT!=='undefined'?NIGHT:0);
  if(window.BPBIKE)BPBIKE.add(KEY,CFG);
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
if(window.BPBIKE)BPBIKE.wait(KEY);
const go=()=>setTimeout(load,2500);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
