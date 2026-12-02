/* cars20.js — নতুন গাড়ি: BMW M3 GTR (E46) — NFS Most Wanted-এর কিংবদন্তি. ডিফল্ট (প্রথম) গাড়ি: স্ক্রিপ্ট সবার আগে + সবার আগে লোড. বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "BMW M3 E46 GTR" — তৈরি করেছেন Flamestroke (Sketchfab), লাইসেন্স CC BY 4.0
   উৎস: https://sketchfab.com/3d-models/bmw-m3-e46-gtr-7a0e538dd533481da79a6dcc0fc05213
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ ১,১৬,২৫৭ → ৪২,৭১১, ৮.১ MB → ২.৪ MB, মাপ ঠিক করা; একটি বাঁকানো সামনের ডান চাকা সোজা করা হয়েছে; লাল ক্যালিপার চাকার সাথে ঘোরে না)
   বাদ দিতে: index.html থেকে cars20.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC20||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC20=1;
const KEY='m3gtr',URL_='models/bmw-m3-gtr-nfsmw-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'BMW M3 GTR (NFS Most Wanted)',em:'🏁',models:[KEY],
 top:38,acc:7.6,pullA:11.2,pullTop:47,drag:.00132,brk:12.5,steer:.66,ol:2.25,hw:.97,co:2,cd:7.2,ch:3.1,mass:9.8,
 cab:[-.36,.95,.12],cabL:[-.36,.9,-30],ex:[-.4,.35,2.65],bl:14,pm:1,p0:0,
 info:'NFS Most Wanted-এর কিংবদন্তি · চটপটে, হালকা, নিখুঁত স্টিয়ারিং · মডেল: Flamestroke (Sketchfab, CC BY 4.0)'});
let READY=false,btn=null;
let touched=false;document.addEventListener('pointerdown',e=>{try{const x=e.target.closest&&e.target.closest('button');if(x&&x.dataset&&x.dataset.k)touched=true}catch(_){}},true);
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(LF|RF|LR|RR)$/.test(o.name)){
   const r=(o.userData&&o.userData.r)||.36;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
   o.traverse(q=>{if(q.isMesh)q.userData.own=1});
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'',gl=mn==='wind',lg=/^(blinn19|blinn4)$/.test(mn);
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(/^(tyre|blinn17|blinn19|blinn4|lambert1|lambert10|lambert13|lambert14|breka|1_car_paint\.005)$/.test(mn))o.userData.own=1;/* ক্ষতির সময় ক্যালিপার/লাইট/ব্যাজ চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else if(lg){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.FrontSide;mt.roughness=.05;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}/* ভেতর/ইঞ্জিন/ব্যাজ: স্বচ্ছতার এলোমেলো স্তর এড়াতে কাট-আউট */
   mt.side=/^(lambert6|blinn8|Default_Material)$/.test(mn)?THREE.DoubleSide:THREE.FrontSide;mt.envMapIntensity=/^(blinn13|blinn12|blinn14|blinn10|blinn3)$/.test(mn)?.9:.6}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^(blinn17|lambert13|lambert10|lambert14)$/.test(mn))lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC20={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(false){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else{mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1}/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c20){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};for(const q in ho)if(/^__c\d+$/.test(q))f[q]=ho[q];f.__c20=1;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('M3GTR',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('M3GTR লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.1,4.9);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
  /* ডিফল্ট গাড়ি: খেলোয়াড় নিজে কিছু বাছেনি ও খেলা শুরু হয়নি, এবং এখন অন্য কোনো (স্বয়ংক্রিয়ভাবে বাছা) গাড়ি থাকলে — এটাই প্রথম গাড়ি */
  setTimeout(()=>{try{if(!touched&&!(window.G&&G.started)&&typeof PKIND!=='undefined'&&PKIND!==KEY&&PCFG[PKIND]&&PCFG[PKIND].kind==='car'&&btn&&!btn.disabled)btn.click()}catch(e){}},0);
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,60);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
