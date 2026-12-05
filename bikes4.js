/* bikes4.js — নতুন বাইক: ডুকাটি এক্সডায়াভেল S (GLB মডেল). "🏍️ বাইক" বাটনে আসে (bikesec.js)।
   মডেল: "Ducati xDiavel S" — তৈরি করেছেন amogusstrikesback2 (https://sketchfab.com/amogusstrikesback2), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/ducati-xdiavel-s-85fabb8369de492a80a2912acbfba10e
   (পরিবর্তন: আলোর ঝলক/বিম শেপ বাদ, মাপ মিটারে, চাকা আলাদা পিভটে (ঘোরে); টেক্সচার JPEG)
   বাদ দিতে: index.html থেকে bikes4.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPB4||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPB4=1;
const KEY='xdiavel',URL_='models/ducati-xdiavel-v1.glb';
const CFG={ord:4,n:'ডুকাটি এক্সডায়াভেল S',em:'🏍️',top:54,acc:9.2,pullA:11,pullTop:60,drag:.0016,brk:13,steer:1.0,ol:1.15,hw:.45,mass:2.5,info:'১২৬২ সিসি পাওয়ার-ক্রুজার · দানবীয় গতি ও ব্রেক · মডেল: amogusstrikesback2 (Sketchfab, CC BY 4.0)'};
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
  if(/^(Material.001|Material.002|Material.003|glass_glass__0)$/.test(mn))o.userData.own=1;/* ক্ষতিতে লাইট/সিট/ইঞ্জিন চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false}
  mt.envMapIntensity=/^(Material.002)$/.test(mn)?.9:.45;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  mt.needsUpdate=true;
 });
 const LA=[[0,.815,-.67,.09,.09,.02,0xffffff],[0,.74,.86,.12,.04,.03,0xff1a1a]];root.userData.lamps=LA.map(a=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:a[6]}));mm.position.set(a[0],a[1],a[2]);mm.userData.own=1;mm.userData.c=a[6];root.add(mm);return mm});
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return root;
}
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 /* টেইললাইট লাল ও সিগন্যাল কমলা: রাতে জ্বলে, দিনে হালকা (মডেলে সবসময় জ্বলা ছিল) */
 mt.emissive.setHex(mt.userData.em);mt.emissiveIntensity=n?1.2:.12;mt.needsUpdate=true}
 for(const mm of g.userData.lamps||[]){mm.material.color.setHex(mm.userData.c);mm.material.color.multiplyScalar(n?1:.35)}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function fail(e){console.warn('xdiavel লোড হয়নি',e);if(window.BPBIKE)BPBIKE.fail(KEY)}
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
