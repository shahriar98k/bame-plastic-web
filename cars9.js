/* cars9.js — নতুন গাড়ি: ল্যাম্বরগিনি মুর্সিয়েলাগো LP670-4 সুপারভেলোচে ২০১০ (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "2010 Lamborghini Murcielago LP670-4 SuperVeloce" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক)
   উৎস: https://sketchfab.com/3d-models/2010-lamborghini-murcielago-lp670-4-superveloce-4d95ec9f7cff4763a893ab5d18d84063
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ কমানো, টেক্সচার ছোট, চাকার পিভট বসানো — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars9.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC9||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC9=1;
const KEY='mursv',URL_='models/murcielago-sv-2010-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'ল্যাম্বরগিনি মুর্সিয়েলাগো LP670-4 সুপারভেলোচে ২০১০',em:'🔥',models:[KEY],
 top:43,acc:8,pullA:11.5,pullTop:55,drag:.0012,brk:12.5,steer:.52,ol:2.38,hw:1,co:2.1,cd:7.6,ch:3.2,mass:11,
 cab:[-.4,.95,.2],cabL:[-.4,.9,-30],ex:[-.6,.4,2.9],bl:14,pm:1,p0:0,
 info:'ক্লাসিক V12 সুপারকার · উচ্চ গতি, ভারী · মডেল: Ddiaz Design (Sketchfab, CC BY 4.0)'});
let READY=false,btn=null;
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^spin_(FL|FR|RL|RR)$/.test(o.name)){
   const r=(o.userData&&o.userData.r)||.35;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
   o.traverse(q=>{if(q.isMesh)q.userData.own=1});
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'';
  if(o.parent&&/^Calipers$/.test(o.parent.name))o.userData.own=1;
  if(/Window_Material1$/.test(mn)){o.userData.glass=1;o.renderOrder=2}
  if(/phong1/.test(mn)){o.renderOrder=2}
  if(/phong1|LightA_Material1/.test(mn))o.userData.own=1;
  if(seen.has(mt))return;seen.add(mt);
  const gl=/Window_Material1$|phong1/.test(mn),win=/Window_Material1$/.test(mn);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  mt.side=gl?THREE.DoubleSide:THREE.FrontSide;
  if(gl){mt.transparent=true;mt.depthWrite=false;if(win){mt.roughness=.08;mt.metalness=.5}mt.envMapIntensity=1.2}
  else mt.envMapIntensity=.85;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/LightA_Material1|phong1/.test(mn))lightM.push(mt);
  else if(mt.emissiveMap){mt.emissiveMap=null;mt.emissive.setHex(0)}/* অন্দরের এমিসিভ ম্যাপ UV২ লাগে, r128 সমর্থন করে না — বন্ধ */
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC9={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 if(/phong1/.test(mt.name)){mt.emissive.setHex(n?0xcc1100:0);mt.emissiveIntensity=n?.8:1}
 else if(n){mt.emissive.setHex(0xffffff);mt.emissiveMap=mt.map;mt.emissiveIntensity=1}else{mt.emissive.setHex(0);mt.emissiveMap=null}
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c9){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};f.__c9=1;f.__c2=ho.__c2;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('MURSV',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('MURSV লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.1,4.9);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,1800);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
