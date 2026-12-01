/* cars25.js — নতুন গাড়ি: রোলস-রয়েস ঘোস্ট (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "Rolls Royce Ghost" — তৈরি করেছেন kurojishi (Sketchfab), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/rolls-royce-ghost-1f614e803fc24946b83bdc2dd9926d62
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ ২,৫৬,২৮৪ → ~৯৭ হাজার, ১৫.৯ MB → ~২ MB; প্রায় সব টেক্সচার আসলে এক রঙা ছিল, তাই রঙের মান বসানো হয়েছে।
   চাকা আলাদা করে পিভট বসানো; একটা চাকা বাকিদের চেয়ে ৫ সেমি নিচে ছিল, সমান করা হয়েছে — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars25.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC25||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC25=1;
const KEY='ghost',URL_='models/rolls-royce-ghost-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'রোলস-রয়েস ঘোস্ট',em:'👑',models:[KEY],
 top:40,acc:6.6,pullA:9.5,pullTop:46,drag:.0014,brk:11.5,steer:.5,ol:2.7,hw:1.05,co:2.3,cd:8.4,ch:3.5,mass:14,
 cab:[-.4,1,.2],cabL:[-.4,.95,-30],ex:[-.7,.4,3],bl:14,pm:1,p0:0,
 info:'বিলাসবহুল লিমুজিন · খুব ভারী ও মসৃণ, স্টার্ট ধীরে কিন্তু স্থির, বড় বাঁক · মডেল: kurojishi (Sketchfab, CC BY 4.0)'});
let READY=false,btn=null;
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(LF|RF|LR|RR)$/.test(o.name)){
   const r=(o.userData&&o.userData.r)||.37;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
   o.traverse(q=>{if(q.isMesh)q.userData.own=1});
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'',gl=/^windshield/.test(mn),lg=/^(light_glass|extra_light_glass|hdlight_inner_glass|brake_light_glass|tailinght_inner_glass)/.test(mn);
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(/^(int_blocking|hdlight_inner_chrome|tailight_int_chrome|ext_light|small_light|tailight_red_strip|headlight_beam|brake|mirror_glass)/.test(mn))o.userData.own=1;/* ক্ষতির সময় লাইট/ভেতরের অংশ চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap','normalMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.06;mt.metalness=.4;mt.envMapIntensity=1.2}
  else if(lg){if(mt.opacity>=.99){mt.transparent=false;mt.depthWrite=true}else{mt.transparent=true;mt.depthWrite=false}mt.side=THREE.FrontSide;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}
   mt.side=/^(int_blocking|hdlight_inner_chrome|tailight_int_chrome)/.test(mn)?THREE.DoubleSide:THREE.FrontSide;mt.envMapIntensity=/^(primary_paint|secondary_paint|ext_chrome)/.test(mn)?.9:.6}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^(small_light|tailight_red_strip|headlight_beam)/.test(mn))lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC25={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(/^tailight_red_strip/.test(mt.name)){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else{mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1}/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c25){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};Object.keys(ho).forEach(k=>{if(/^__c\d+$/.test(k))f[k]=ho[k]});f.__c25=1;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('GHOST',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('GHOST লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.4,5.6);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2.7));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,3000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
