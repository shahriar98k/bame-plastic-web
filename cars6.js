/* cars6.js — নতুন গাড়ি: Nissan GT-R GT1 Sumo Power 2011 (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "2011 Nissan GT-R GT1 Sumo Power GT 21" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY-NC-SA 4.0 (শুধু অ-বাণিজ্যিক)
   উৎস: https://sketchfab.com/3d-models/2011-nissan-gt-r-gt1-sumo-power-gt-21-716989511228413d92d30301da144f24
   (মূল ফাইল হালকা করা হয়েছে: টেক্সচার ছোট, মেশ জোড়া, চাকার পিভট বসানো, সামনে −Z — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars6.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC6||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC6=1;
const KEY='gtr1',URL_='models/gtr1-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'Nissan GT-R GT1 Sumo Power 2011',em:'🏆',models:[KEY],
 top:38,acc:7.2,pullA:10.5,pullTop:48,drag:.0013,brk:12.5,steer:.58,ol:2.38,hw:1,co:2.1,cd:7.6,ch:3.3,mass:11,
 cab:[-.4,1,.2],cabL:[-.4,.95,-30],ex:[-.7,.4,2.5],bl:14,pm:1,p0:0,
 info:'জিটি১ রেসিং কার · ভারী, রাস্তা কামড়ে ধরে · মডেল: Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0)'});
let READY=false,btn=null;const EM=[];
function build(gltf){
 const root=new THREE.Group(),m=gltf.scene;root.add(m);root.updateMatrixWorld(true);/* ফাইলেই সামনে −Z, চাকা মাটিতে, মাঝখানে বসানো */
 const wheels=[];
 for(const c of['FL','FR','BL','BR']){const g=m.getObjectByName('wheel_'+c);if(!g)throw new Error('wheel_'+c+' নেই');
  let ty=null;g.traverse(o=>{if(o.isMesh&&/tyre/.test(o.name))ty=o;if(o.isMesh)o.userData.own=1});if(!ty)throw new Error('tyre '+c+' নেই');
  ty.geometry.computeBoundingBox();const b=ty.geometry.boundingBox,r=(b.max.y-b.min.y)/2;
  if(!(r>.25&&r<.45)||Math.abs((b.max.y+b.min.y)/2)>.02)throw new Error('wheel '+c+' পিভট/ব্যাসার্ধ ঠিক নয়');
  wheels.push({o:g,r})}
 let glass=0;
 m.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,nm=o.name||'';
  if(nm==='b_windows1'){o.userData.glass=1;o.renderOrder=2;glass++}
  if(/^b_(sw1|material|emiss_int|mat0\d|Carbon_Int|Light_glass1?|Emiss_G|material_23|glass_surr)$/.test(nm))o.userData.own=1;/* ক্ষতির সময় ভেতরটা/লাইট চুপসে না যায় */
  if(mt.__c6)return;mt.__c6=1;
  const gl=nm==='b_windows1',tyre=/tyre_/.test(nm);
  ['map','emissiveMap','normalMap','aoMap','metalnessMap','roughnessMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].needsUpdate=true}});
  if(mt.map)mt.map.anisotropy=4;
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else mt.envMapIntensity=tyre?.1:.85;
  if(mt.isMeshPhysicalMaterial)mt.clearcoat=0;/* মোবাইলে হালকা রাখতে */
  if(mt.emissiveMap)EM.push(mt);
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined'&&!tyre)ENVM.push(mt)}
  mt.needsUpdate=true;
 });
 if(!glass)throw new Error('কাচ নেই');
 root.userData.wheels=wheels;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels};
}
window.BPC6={build,CFG};
function lights(n){for(const mt of EM)mt.emissiveIntensity=n?1:.2}
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c6){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};Object.keys(ho).forEach(k=>{f[k]=ho[k]});f.__c6=1;window.hornOn=f}
 const sn=window.setNight;if(typeof sn==='function'&&!sn.__c6){const f=function(n){const r=sn.apply(this,arguments);try{lights(!!n)}catch(e){}return r};Object.keys(sn).forEach(k=>{f[k]=sn[k]});f.__c6=1;window.setNight=f}
 try{lights(typeof NIGHT!=='undefined'&&!!NIGHT)}catch(e){}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('GTR1',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('GTR1 লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(3,6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.04;sh.userData.own=1;o.root.add(sh);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2.3));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,2400);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
