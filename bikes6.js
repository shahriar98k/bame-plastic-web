/* bikes6.js — নতুন বাইক: হার্লে-ডেভিডসন আয়রন কাস্টম (ববার স্টাইল) (GLB মডেল). "🏍️ বাইক" বাটনে আসে (bikesec.js)।
   মডেল: "Harley-Davidson Iron Custom Style Motocycle" — তৈরি করেছেন Tulio Portela (https://sketchfab.com/TulioPortela), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/harley-davidson-iron-custom-style-motocycle-5f309988169b4bf180bd123a6978b670
   (পরিবর্তন: মাপ মিটারে, সামনে +Z, ত্রিভুজ ২.২ লক্ষ → ~৫৭ হাজার, টেক্সচার JPEG, সামনের ও পেছনের চাকা আলাদা পিভটে (ঘোরে))
   বাদ দিতে: index.html থেকে bikes6.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPB6||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPB6=1;
const KEY='ironcus',URL_='models/harley-iron-custom-v1.glb';
const CFG={ord:6,n:'হার্লে-ডেভিডসন আয়রন কাস্টম',em:'🏍️',top:38,acc:7.3,pullA:9.5,pullTop:44,drag:.0016,brk:10.5,steer:1.0,ol:1.1,hw:.45,mass:2.2,info:'৮৮৩ সিসি ববার স্টাইল · নিচু সিট, মোটা পেছনের টায়ার · মডেল: Tulio Portela (Sketchfab, CC BY 4.0)'};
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
  if(/^(NONE)$/.test(mn))o.userData.own=1;/* ক্ষতিতে লাইট/সিট/ইঞ্জিন চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false}
  mt.envMapIntensity=/^(material)$/.test(mn)?.9:.45;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  mt.needsUpdate=true;
 });
 const LA=[];root.userData.lamps=LA.map(a=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:a[6]}));mm.position.set(a[0],a[1],a[2]);mm.userData.own=1;mm.userData.c=a[6];root.add(mm);return mm});
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return root;
}
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 /* টেইললাইট লাল ও সিগন্যাল কমলা: রাতে জ্বলে, দিনে হালকা (মডেলে সবসময় জ্বলা ছিল) */
 mt.emissive.setHex(mt.userData.em);mt.emissiveIntensity=n?1.2:.12;mt.needsUpdate=true}
 for(const mm of g.userData.lamps||[]){mm.material.color.setHex(mm.userData.c);mm.material.color.multiplyScalar(n?1:.35)}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function fail(e){console.warn('ironcus লোড হয়নি',e);if(window.BPBIKE)BPBIKE.fail(KEY)}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const root=build(gl);
  if(typeof shadow==='function')shadow(root,.8,2.3);
  const bm=mkBeam(8,6);bm.position.set(0,.22,-(8/2+1.4));root.add(bm);root.userData.beam=bm;
  root.visible=false;PLY[KEY]=root;night(typeof NIGHT!=='undefined'?NIGHT:0);
  if(window.BPBIKE)BPBIKE.add(KEY,CFG);
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
if(window.BPBIKE)BPBIKE.wait(KEY);
const go=()=>setTimeout(load,2500);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
