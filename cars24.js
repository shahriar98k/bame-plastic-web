/* cars24.js — নতুন গাড়ি: বুগাটি বলিদ ২০২৫ (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি (cars20 ও cars23-এর বলিদও আগের মতো থাকছে)।
   মডেল: "2025 Bugatti Bolide" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY-NC-SA 4.0 (শুধু অবাণিজ্যিক ব্যবহার, নাম উল্লেখ বাধ্যতামূলক)
   উৎস: https://sketchfab.com/3d-models/2025-bugatti-bolide-76e2690a8baf4850a6baeaa245e468eb
   (মূল ফাইল হালকা করা হয়েছে: ৪.৪ MB → ২.৬ MB, ত্রিভুজ একই ২৫,৯৩৭; চাকা মডেলে আলাদা ছিল না — জ্যামিতি দেখে চার চাকা আলাদা করে পিভট বসানো, চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars24.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC24||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC24=1;
const KEY='bolide25',URL_='models/bugatti-bolide-2025-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'বুগাটি বলিদ ২০২৫',em:'🔷',models:[KEY],
 top:49,acc:10.1,pullA:14.5,pullTop:62,drag:.0012,brk:15,steer:.63,ol:2.4,hw:1.05,co:2.1,cd:7.7,ch:3.1,mass:8.6,
 cab:[-.4,.95,.2],cabL:[-.4,.9,-30],ex:[-.6,.4,2.9],bl:14,pm:1,p0:0,
 info:'ট্র্যাক হাইপারকার · খুব হালকা, রকেটের মতো স্টার্ট, সবচেয়ে শক্ত ব্রেক · মডেল: Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0)'});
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
  const mt=o.material,mn=mt.name||'',gl=/^window1$/.test(mn),lg=false;
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(mn==='WindowInside'){o.visible=false;return}/* পুরো স্বচ্ছ ভেতরের কাচ: দরকার নেই */
  if(/^emis$/.test(mn))o.userData.own=1;/* ক্ষতির সময় ক্যালিপার/লাইট/ব্যাজ চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.opacity=.38;mt.color.setHex(0x0b1014);mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.06;mt.metalness=.4;mt.envMapIntensity=1.2}
  else if(lg){mt.transparent=true;mt.opacity=.6;mt.depthWrite=false;mt.side=THREE.FrontSide;mt.roughness=.05;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}/* ভেতর/ইঞ্জিন/ব্যাজ: স্বচ্ছতার এলোমেলো স্তর এড়াতে কাট-আউট */
   mt.side=/^misc1$/.test(mn)?THREE.DoubleSide:THREE.FrontSide;mt.envMapIntensity=/^main1$/.test(mn)?.9:.6}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/^emis$/.test(mn))lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC24={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(mt.name==='GlassRed'){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else{mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1}/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c24){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};f.__c24=1;f.__c2=ho.__c2;f.__c3=ho.__c3;f.__c4=ho.__c4;f.__c5=ho.__c5;f.__c6=ho.__c6;f.__c7=ho.__c7;f.__c8=ho.__c8;f.__c9=ho.__c9;f.__c10=ho.__c10;f.__c11=ho.__c11;f.__c12=ho.__c12;f.__c13=ho.__c13;f.__c14=ho.__c14;f.__c15=ho.__c15;f.__c16=ho.__c16;f.__c17=ho.__c17;f.__c18=ho.__c18;f.__c19=ho.__c19;f.__c20=ho.__c20;f.__c21=ho.__c21;f.__c22=ho.__c22;f.__c23=ho.__c23;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('BOLIDE25',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('BOLIDE25 লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.2,4.85);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,3000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
