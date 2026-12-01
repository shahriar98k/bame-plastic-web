/* cars17.js — নতুন গাড়ি: পোর্শে GT-RSR 991 DUKE ২০১৭ (Dynamics Widebody, GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "2017 Porsche GT-RSR 991 DUKE DYNAMICS Widebody" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY-NC-SA 4.0 (শুধু অবাণিজ্যিক ব্যবহার, নাম উল্লেখ বাধ্যতামূলক)
   উৎস: https://sketchfab.com/3d-models/2017-porsche-gt-rsr-991-duke-dynamics-widebody-38e8f0fd15244a56a61d54375c7dcfb9
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ ২,০৮,৯১৩ → ৪৮,৫৬৭, ১৪ MB → ২.৭ MB, মাপ ঠিক করা, ১৭৪১ টুকরো → ২১টি; চাকার পিভট ক্যাম্বার-নিরাপদ — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars17.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC17||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC17=1;
const KEY='gtrsr',URL_='models/porsche-gt-rsr-991-duke-2017-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'পোর্শে GT-RSR 991 DUKE ২০১৭',em:'🏎️',models:[KEY],
 top:40,acc:8,pullA:11.5,pullTop:50,drag:.00128,brk:13.5,steer:.62,ol:2.32,hw:1.05,co:2.1,cd:7.5,ch:3.2,mass:10.5,
 cab:[-.4,.92,.1],cabL:[-.4,.87,-30],ex:[-.6,.45,2.75],bl:14,pm:1,p0:0,
 info:'রেসিং কার · খুব দ্রুত, শক্ত ব্রেক, নিচু ও চওড়া · মডেল: Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0)'});
let READY=false,btn=null;
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(LF|RF|LR|RR)$/.test(o.name)){
   const r=(o.userData&&o.userData.r)||.35;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
   o.traverse(q=>{if(q.isMesh)q.userData.own=1});
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'',gl=/Window_Material1$/.test(mn),lg=/^red_glass$/.test(mn);
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(/calpolySurface|LightA_Material1$|ManufacturerPlate/.test(mn))o.userData.own=1;/* ক্ষতির সময় ক্যালিপার/লাইট/ব্যাজ চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else if(lg){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.FrontSide;mt.roughness=.05;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}/* ভেতর/ইঞ্জিন/ব্যাজ: স্বচ্ছতার এলোমেলো স্তর এড়াতে কাট-আউট */
   mt.side=/Interior/.test(mn)?THREE.DoubleSide:THREE.FrontSide;mt.envMapIntensity=/Paint_Material1$|Carbon1_Material1$/.test(mn)?.9:.6}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/LightA_Material1$/.test(mn)||mn==='red_glass')lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC17={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(mt.name==='red_glass'){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else{mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1}/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c17){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};for(const q in ho)if(/^__c\d+$/.test(q))f[q]=ho[q];f.__c17=1;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('GTRSR',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('GTRSR লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.3,5);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,3000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
