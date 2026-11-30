/* cars2.js — নতুন গাড়ি: মার্সিডিস AMG C63 DTM (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "mercedes-benz amg c63 dtm mk III" — তৈরি করেছেন amogusstrikesback2 (Sketchfab), লাইসেন্স CC BY 4.0
   উৎস: https://sketchfab.com/3d-models/mercedes-benz-amg-c63-dtm-mk-iii-248bbea6a38e42c88a796582a568b366
   বাদ দিতে: index.html থেকে GLTFLoader.js ও cars2.js-এর লাইন দুটো মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC2||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC2=1;
const KEY='c63',URL_='models/c63-dtm-v1.glb';
/* গাড়ির নিজস্ব সেটিং: বাকি সব 'car' থেকে নেওয়া, শুধু এগুলো আলাদা */
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'মার্সিডিস AMG C63 DTM',em:'🏎️',models:[KEY],
 top:40,acc:7.5,pullA:11,pullTop:50,drag:.0013,brk:12,steer:.6,ol:2.4,hw:1,co:2.1,cd:7.6,ch:3.2,mass:10,
 cab:[-.4,.95,.2],cabL:[-.4,.9,-30],ex:[-.6,.4,2.9],bl:14,pm:1,p0:0,
 info:'রেসিং কার · খুব দ্রুত, নিচু ও ভারী · মডেল: amogusstrikesback2 (Sketchfab, CC BY 4.0)'});
let READY=false,btn=null;
/* ---- মডেল সাজানো (টেস্টের জন্য আলাদা ফাংশন) ---- */
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;/* মাঝখানে বসানো, চাকা মাটিতে */
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^bone_wheel_(FL|FR|BL|BR)_rotation/.test(o.name)){
   const tire=[];o.traverse(q=>{if(q.isMesh&&/tires/i.test(q.name))tire.push(q)});
   const bb=new THREE.Box3();tire.forEach(q=>bb.expandByObject(q));
   const r=tire.length?(bb.max.y-bb.min.y)/2:.34;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,nm=(mt.name||'')+' '+o.name;
  if(/glass/i.test(nm)){o.userData.glass=1;o.renderOrder=2}
  if(/wheel|tires|caliper|lights_/i.test(o.name))o.userData.own=1;/* ক্ষতির সময় চাকা/লাইট চুপসে না যায় */
  if(/license/i.test(o.name))o.visible=false;/* স্বচ্ছ নম্বরপ্লেট */
  if(seen.has(mt))return;seen.add(mt);
  const gl=/glass/i.test(nm);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  mt.side=gl?THREE.DoubleSide:THREE.FrontSide;
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else mt.envMapIntensity=/Material\.005/.test(mt.name)?.1:.85;
  if(mt.isMeshPhysicalMaterial&&!/Material\.001/.test(mt.name))mt.clearcoat=0;/* ক্লিয়ারকোট শুধু রঙে (মোবাইলে হালকা রাখতে) */
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/Material\.003/.test(mt.name))lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC2={build,CFG};
/* ---- রাতে হেডলাইট/টেইললাইটের জ্বলা ---- */
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){if(n){mt.emissive.setHex(0xffffff);mt.emissiveMap=mt.map;mt.emissiveIntensity=1}else{mt.emissive.setHex(0);mt.emissiveMap=null}mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
/* ---- গাড়ির আচরণ-টেবিলে 'car'-এর মতো ঢোকানো (আওয়াজ, জনতা, পথচারী ছোড়া) ---- */
function reg(){
 try{PENG[KEY]='sports'}catch(e){}/* ইঞ্জিনের শব্দ: স্পোর্টস প্রোফাইল */
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c2){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};f.__c2=1;window.hornOn=f}/* হর্ন: গাড়ির হর্ন */
}
/* ---- বাটন ---- */
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('C63',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('C63 লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,1200);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
