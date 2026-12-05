/* bikes1.js — নতুন বাইক: ইয়ামাহা FZ16 (GLB মডেল). "🏍️ বাইক" বাটনে আসে (bikesec.js)।
   মডেল: "Yamaha Motorcycle Fz 16" — তৈরি করেছেন Javier.Herrera (Sketchfab), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/yamaha-motorcycle-fz-16-c522b1bae9c2425db12d435ecb5e8783
   (পরিবর্তন: পেছনের বড় ব্যাকগ্রাউন্ড কিউব বাদ, মাপ মিটারে, সামনের ও পেছনের চাকা আলাদা পিভটে (ঘোরে); ত্রিভুজ একই ~৩৭,০০০; ১.৯ MB → ১.২ MB)
   নতুন বাইক যোগ করার নিয়ম: এই ফাইলের মতো bikesN.js বানান (নিজস্ব KEY, CFG, মডেল), index.html-এ bikesec.js-এর আগে বসান।
   বাদ দিতে: index.html থেকে bikes1.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPB1||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPB1=1;
const KEY='fz16',URL_='models/yamaha-fz16-v1.glb';
/* আসল FZ16: ১৫৩ সিসি, সর্বোচ্চ ~১১৫ কিমি/ঘ, ওজন ~১৩৫ কেজি */
const CFG={ord:1,n:'ইয়ামাহা FZ16',em:'🏍️',top:31,acc:6.8,pullA:9.5,pullTop:38,drag:.0016,brk:11.5,steer:1.08,ol:.95,hw:.42,mass:1.5,
 info:'১৫৩ সিসি স্ট্রিট বাইক · চওড়া পেছনের চাকা, হালকা ও চটপটে · মডেল: Javier.Herrera (Sketchfab, CC BY 4.0)'};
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
  if(mn==='Glass'){o.userData.glass=1;o.renderOrder=2}
  if(/^(RedGlass|OranjeGlass|Glass|Mirror|LogoYamaha|Asiento|Rubber|EngineMetal|YellowMetal)$/.test(mn))o.userData.own=1;/* ক্ষতিতে লাইট/সিট/ইঞ্জিন চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mn==='Glass'){mt.transparent=true;mt.depthWrite=false}
  mt.envMapIntensity=/^(BodyPaint|MetalCromado|GreyRoughMetal|Mirror)$/.test(mn)?.9:.45;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^(RedGlass|OranjeGlass)$/.test(mn)){mt.userData.em=mt.emissive.getHex();lightM.push(mt)}
  mt.needsUpdate=true;
 });
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return root;
}
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 /* টেইললাইট লাল ও সিগন্যাল কমলা: রাতে জ্বলে, দিনে হালকা (মডেলে সবসময় জ্বলা ছিল) */
 mt.emissive.setHex(mt.userData.em);mt.emissiveIntensity=n?1.2:.12;mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function fail(e){console.warn('FZ16 লোড হয়নি',e);if(window.BPBIKE)BPBIKE.fail(KEY)}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const root=build(gl);
  if(typeof shadow==='function')shadow(root,.8,2.1);
  const bm=mkBeam(8,6);bm.position.set(0,.22,-(8/2+1.4));root.add(bm);root.userData.beam=bm;
  root.visible=false;PLY[KEY]=root;night(typeof NIGHT!=='undefined'?NIGHT:0);
  if(window.BPBIKE)BPBIKE.add(KEY,CFG);
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
if(window.BPBIKE)BPBIKE.wait(KEY);
const go=()=>setTimeout(load,2500);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
