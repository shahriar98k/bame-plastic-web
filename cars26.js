/* cars26.js — নতুন গাড়ি: মিতসুবিশি ল্যান্সার ইভোলিউশন X, টিম অরেঞ্জ (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "TEAM ORANGE Mitsubishi Lancer Evolution X" — তৈরি করেছেন ilvskf (Sketchfab), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/team-orange-mitsubishi-lancer-evolution-x-07d3e20a3da4431393417d801ee8aeea
   (মূল ফাইল হালকা করা হয়েছে: ১০ MB → ৩.৭ MB, বড় টেক্সচার ছোট, একই টেক্সচারের ভেতরের মেটেরিয়াল জোড়া (৫৮ → ৪৪); ত্রিভুজ একই ৬৬,৫১০।
   চাকা আলাদা করে পিভট বসানো; প্লাস্টিক/কাপড়/রাবারের ধাতব মান শূন্য করা হয়েছে (মূল ফাইলে সবই পুরো ধাতব ছিল); আধা-স্বচ্ছ ভেতরের অংশ কাট-আউটে বদলানো —
   রঙ ও টিম অরেঞ্জ লিভারি একই)
   বাদ দিতে: index.html থেকে cars26.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC26||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC26=1;
const KEY='evox',URL_='models/mitsubishi-evo-x-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'মিতসুবিশি ল্যান্সার ইভো X',em:'🍊',models:[KEY],
 top:41,acc:8.8,pullA:12,pullTop:52,drag:.0013,brk:13,steer:.64,ol:2.37,hw:.95,co:2.1,cd:7.4,ch:3.2,mass:10,
 cab:[-.4,.95,.2],cabL:[-.4,.9,-30],ex:[-.55,.4,2.4],bl:14,pm:1,p0:0,
 info:'টিম অরেঞ্জ রেসিং সেডান · অল-হুইল-ড্রাইভ, ধারালো বাঁক, শক্ত ব্রেক · মডেল: ilvskf (Sketchfab, CC BY 4.0)'});
let READY=false,btn=null;
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(LF|RF|LR|RR)$/.test(o.name)){
   const r=(o.userData&&o.userData.r)||.32;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
   o.traverse(q=>{if(q.isMesh)q.userData.own=1});
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'',gl=/^window_glass(_int)?$/.test(mn),lg=/^(clearglass|glass_int|lights_glass|headlight_chrome|tail_lights|tail_lights_center)$/.test(mn);
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(/^(plastic_int|roof_int|bump_plastic|180sx|rx7|rubber_trim|chrome_int|oddvia|reflector_int|cabin|TURBO|suspension|caliper|grills|mottled|evo_)/.test(mn))o.userData.own=1;/* ক্ষতির সময় ভেতরের অংশ/লাইট চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.06;mt.metalness=.4;mt.envMapIntensity=1.2}
  else if(lg){mt.transparent=true;mt.depthWrite=false;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}
   mt.envMapIntensity=/^(wccarbody|chrome|metal)$/.test(mn)?.9:.5}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^(headlight_chrome|tail_lights|tail_lights_center)$/.test(mn))lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC26={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(/^tail_lights/.test(mt.name)){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else{mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1}/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c26){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};Object.keys(ho).forEach(k=>{if(/^__c\d+$/.test(k))f[k]=ho[k]});f.__c26=1;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('EVOX',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('EVOX লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.1,5);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2.3));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,3000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
