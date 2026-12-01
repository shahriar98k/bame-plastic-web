/* cars15.js — নতুন গাড়ি: নিসান GT-R R35 ২০১৭ (LB★WORKS, GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "2017 LB★WORKS Nissan GT-R R35 type 2" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY-NC-SA 4.0 (শুধু অবাণিজ্যিক ব্যবহার, নাম উল্লেখ বাধ্যতামূলক)
   উৎস: https://sketchfab.com/3d-models/2017-lbworks-nissan-gt-r-r35-type-2-74c72f4f0da942d18c24d72cbb2c727d
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ ১,৯০,৪৫৮ → ৬৮,৬৯২, ১২ MB → ৪.১ MB, চাকার পিভট বসানো — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars15.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC15||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC15=1;
const KEY='gtr35',URL_='models/gtr-r35-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'নিসান GT-R R35 ২০১৭',em:'🏁',models:[KEY],
 top:43,acc:9.4,pullA:13,pullTop:55,drag:.0013,brk:13.5,steer:.6,ol:2.48,hw:1,co:2.1,cd:7.8,ch:3.2,mass:11.5,
 cab:[-.4,.95,.2],cabL:[-.4,.9,-30],ex:[-.6,.4,2.9],bl:14,pm:1,p0:0,
 info:'অল-হুইল-ড্রাইভ স্পোর্টস কার · ঝড়ের মতো স্টার্ট, শক্ত ব্রেক, ভারী · মডেল: Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0)'});
let READY=false,btn=null;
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
  const mt=o.material,mn=mt.name||'',gl=/WindowA$/.test(mn),lg=/^(red_galass|Light_glass)$/.test(mn);
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(/Calliper|caliper|LightC$|Badge/.test(mn))o.userData.own=1;/* ক্ষতির সময় ক্যালিপার/লাইট/ব্যাজ চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else if(lg){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.FrontSide;mt.roughness=.05;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}/* ভেতর/ইঞ্জিন/ব্যাজ: স্বচ্ছতার এলোমেলো স্তর এড়াতে কাট-আউট */
   mt.side=/Interior|Int_Color|Engine|Wheel1A_002/.test(mn)?THREE.DoubleSide:THREE.FrontSide;mt.envMapIntensity=/PaintA$|Carbon1$/.test(mn)?.9:.6}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/LightC$/.test(mn)||mn==='red_galass')lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC15={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(mt.name==='red_galass'){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else{mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1}/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c15){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};f.__c15=1;f.__c2=ho.__c2;f.__c3=ho.__c3;f.__c4=ho.__c4;f.__c5=ho.__c5;f.__c6=ho.__c6;f.__c7=ho.__c7;f.__c8=ho.__c8;f.__c9=ho.__c9;f.__c10=ho.__c10;f.__c11=ho.__c11;f.__c12=ho.__c12;f.__c13=ho.__c13;f.__c14=ho.__c14;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('GTR35',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('GTR35 লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.15,5);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,3000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
