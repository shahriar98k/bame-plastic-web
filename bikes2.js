/* bikes2.js — নতুন বাইক: হার্লে-ডেভিডসন আয়রন ৮৮৩ ২০১৮ (GLB মডেল). "🏍️ বাইক" বাটনে আসে (bikesec.js)।
   মডেল: "Harley Davidson Iron 883 2018" — তৈরি করেছেন e-restrepo1114 (https://sketchfab.com/EmanuelRestrepoVelez), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/harley-davidson-iron-883-2018-94c9d48a23a1407190e973001da63e50
   (পরিবর্তন: মাপ মিটারে (হুইলবেস ১.৫১ মি), সামনে +Z, সামনের ও পেছনের চাকা আলাদা পিভটে (ঘোরে))
   বাদ দিতে: index.html থেকে bikes2.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPB2||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPB2=1;
const KEY='iron883',URL_='models/harley-iron883-v1.glb';
const CFG={ord:2,n:'হার্লে-ডেভিডসন আয়রন ৮৮৩',em:'🏍️',top:40,acc:6.9,pullA:9,pullTop:46,drag:.0016,brk:10.5,steer:.95,ol:1.1,hw:.45,mass:2.3,info:'৮৮৩ সিসি ক্রুজার · ভারী ও গম্ভীর, সোজা রাস্তায় দারুণ · মডেল: e-restrepo1114 (Sketchfab, CC BY 4.0)'};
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
  if(/^(aluminio|caucho|cuero_cafe|luces_rojas|metal_mate_negro)$/.test(mn))o.userData.own=1;/* ক্ষতিতে লাইট/সিট/ইঞ্জিন চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false}
  mt.envMapIntensity=/^(aluminio|metal_rojo)$/.test(mn)?.9:.45;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^(luces_rojas)$/.test(mn)){mt.userData.em=mt.emissive.getHex()||(mt.color?mt.color.getHex():0xffffff);mt.emissive.setHex(mt.userData.em);lightM.push(mt)}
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
function fail(e){console.warn('iron883 লোড হয়নি',e);if(window.BPBIKE)BPBIKE.fail(KEY)}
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
