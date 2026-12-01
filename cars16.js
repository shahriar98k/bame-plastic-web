/* cars16.js — নতুন গাড়ি: ল্যাম্বরগিনি গায়ারদো LP 560-4 স্পাইডার (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "Gallardo LP560-4 Spyder NFS Mobile Widebody" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY-NC-SA 4.0 (শুধু অবাণিজ্যিক ব্যবহার, নাম উল্লেখ বাধ্যতামূলক)
   উৎস: https://sketchfab.com/3d-models/gallardo-lp560-4-spyder-nfs-mobile-widebody-c207027f211d41f88d3a58f097b745d2
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ ১,০৭,৯১১ → ৬৫,৪১১, ৭.২ MB → ৩.৩ MB, চার চাকা আলাদা করে পিভট বসানো — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars16.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC16||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC16=1;
const KEY='gallardo',URL_='models/gallardo-spyder-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'ল্যাম্বরগিনি গায়ারদো LP 560-4 স্পাইডার',em:'🟢',models:[KEY],
 top:44,acc:9.2,pullA:12.8,pullTop:56,drag:.0012,brk:13,steer:.62,ol:2.22,hw:1,co:2.1,cd:7.6,ch:3.1,mass:10,
 cab:[-.4,.95,.2],cabL:[-.4,.9,-30],ex:[-.6,.4,2.9],bl:14,pm:1,p0:0,
 info:'খোলা ছাদের সুপারকার · ছোট, চটপটে, খুব দ্রুত · মডেল: Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0)'});
let READY=false,btn=null;
function build(gltf){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 const b0=new THREE.Box3().setFromObject(m);m.position.z=(b0.min.z+b0.max.z)/2;m.position.y=-b0.min.y;
 root.updateMatrixWorld(true);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(LF|RF|LR|RR)$/.test(o.name)){
   const r=(o.userData&&o.userData.r)||.33;wheels.push({o,r:-r});/* r ঋণাত্মক: মডেল ঘুরানো (π) বলে চাকা উল্টো না ঘুরতে */
   o.traverse(q=>{if(q.isMesh)q.userData.own=1});
  }
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'',gl=/Glass_004$/.test(mn),lg=/^light_glass$/.test(mn);
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg){o.userData.own=1;o.renderOrder=2}
  if(/Tire_Brake1$|Lights1$/.test(mn))o.userData.own=1;/* ক্ষতির সময় ক্যালিপার/লাইট/ব্যাজ চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else if(lg){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.FrontSide;mt.roughness=.05;mt.envMapIntensity=1.2}
  else{if(mt.transparent){mt.transparent=false;mt.depthWrite=true;mt.alphaTest=.5}/* ভেতর/ইঞ্জিন/ব্যাজ: স্বচ্ছতার এলোমেলো স্তর এড়াতে কাট-আউট */
   mt.side=/Details_INT1$|SoftTop1$|Details_Engine1$/.test(mn)?THREE.DoubleSide:THREE.FrontSide;mt.envMapIntensity=/Gallardo_Base1$|Car_Paint_03$|Carbon_004$/.test(mn)?.9:.6}
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(/Lights1$/.test(mn))lightM.push(mt);
  mt.needsUpdate=true;
 });
 const bb=new THREE.Box3().setFromObject(root);
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels,bb};
}
window.BPC16={build,CFG};
function night(n){const g=PLY[KEY];if(!g)return;for(const mt of g.userData.lightM||[]){
 mt.emissive.setHex(n?0xffffff:0);mt.emissiveIntensity=n?1.2:1;/* হেডলাইট/টেইললাইট: রাতে জ্বলে, দিনে নিভে থাকে */
 mt.needsUpdate=true}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c16){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};f.__c16=1;f.__c2=ho.__c2;f.__c3=ho.__c3;f.__c4=ho.__c4;f.__c5=ho.__c5;f.__c6=ho.__c6;f.__c7=ho.__c7;f.__c8=ho.__c8;f.__c9=ho.__c9;f.__c10=ho.__c10;f.__c11=ho.__c11;f.__c12=ho.__c12;f.__c13=ho.__c13;f.__c14=ho.__c14;f.__c15=ho.__c15;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('GALLARDO',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('GALLARDO লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  if(typeof shadow==='function')shadow(o.root,2.15,4.5);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();night(typeof NIGHT!=='undefined'?NIGHT:0);
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,3600);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
