/* cars4.js — নতুন গাড়ি: Mercedes Benz C63 2014 (GLB মডেল). বিদ্যমান কোনো গাড়ি/ফাইল বদলায়নি।
   মডেল: "2014 Mercedes-Benz C 63 AMG DTM" — তৈরি করেছেন Ddiaz Design (Sketchfab), লাইসেন্স CC BY-NC-SA 4.0 (শুধু অ-বাণিজ্যিক)
   উৎস: https://sketchfab.com/3d-models/2014-mercedes-benz-c-63-amg-dtm-9657f0b80ad34a319d30a8fe085eef4f
   (মূল ফাইল হালকা করা হয়েছে: ত্রিভুজ কমানো, চাকার পিভট বসানো, সামনে −Z — চেহারা ও রঙ একই)
   বাদ দিতে: index.html থেকে cars4.js-এর লাইনটা মুছুন (বাকি সব আগের মতো চলবে). */
(function(){
if(window.__BPC4||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPC4=1;
const KEY='c63y14',URL_='models/c63-2014-dtm-v1.glb';
const CFG=Object.assign({},PCFG.car,{kind:'car',n:'Mercedes Benz C63 2014',em:'🏁',models:[KEY],
 top:40,acc:7.5,pullA:11,pullTop:50,drag:.0013,brk:12,steer:.6,ol:2.35,hw:.98,co:2.1,cd:7.4,ch:3.2,mass:10,
 cab:[-.36,.95,.3],cabL:[-.36,.9,-30],ex:[-.55,.4,2.5],bl:14,pm:1,p0:0,
 info:'রেসিং কার · মডেল: Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0)'});
let READY=false,btn=null;
function build(gltf){
 const root=new THREE.Group(),m=gltf.scene;root.add(m);root.updateMatrixWorld(true);/* ফাইলেই সামনে −Z, চাকা মাটিতে, মাঝখানে বসানো */
 const wheels=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_(FL|FR|RL|RR)$/.test(o.name)){wheels.push({o,r:(o.userData&&o.userData.radius)||.33});o.traverse(q=>{if(q.isMesh)q.userData.own=1})}
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,nm=o.name||'';
  if(/^glass_/.test(nm)){o.userData.glass=1;o.renderOrder=2}
  if(/^(body_(det_emiss|Light_Glass|emis_Nor|shared_calipers)|steer_)/.test(nm))o.userData.own=1;/* ক্ষতির সময় চাকা/লাইট/ভেতরটা চুপসে না যায় */
  if(mt.__c4)return;mt.__c4=1;
  const gl=/^glass_/.test(nm);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  mt.side=gl||mt.side===THREE.DoubleSide&&mt.transparent?THREE.DoubleSide:THREE.FrontSide;
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.roughness=.08;mt.metalness=.5;mt.envMapIntensity=1.2}
  else mt.envMapIntensity=/tires_racing/.test(mt.name)?.1:.85;
  if(mt.isMeshPhysicalMaterial)mt.clearcoat=0;/* মোবাইলে হালকা রাখতে */
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined'&&!/tires_racing/.test(mt.name))ENVM.push(mt)}
  mt.needsUpdate=true;
 });
 root.userData.wheels=wheels;root.userData.pol=1;root.userData.hasGlass=1;
 return{root,wheels};
}
window.BPC4={build,CFG};
function reg(){
 try{PENG[KEY]='sports'}catch(e){}
 try{ENCL[KEY]=ENCL.car}catch(e){}try{LNCH[KEY]=LNCH.car}catch(e){}
 const ho=window.hornOn;if(typeof ho==='function'&&!ho.__c4){const f=function(){if(PKIND===KEY){PKIND='car';try{return ho.apply(this,arguments)}finally{PKIND=KEY}}return ho.apply(this,arguments)};f.__c4=1;f.__c3=ho.__c3;f.__c2=ho.__c2;window.hornOn=f}
}
function addBtn(){const vs=document.getElementById('vs');if(!vs)return;btn=document.createElement('button');btn.dataset.k=KEY;btn.disabled=true;btn.style.opacity=.5;btn.textContent=CFG.em+' লোড হচ্ছে…';
 btn.onclick=()=>{if(!READY)return;try{setPlayer(KEY)}catch(e){console.error('C63Y14',e);return}
  vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===PKIND));const c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info};
 vs.appendChild(btn)}
function fail(e){console.warn('C63Y14 লোড হয়নি',e);if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null}
function load(){
 try{new THREE.GLTFLoader().load(URL_,gl=>{try{
  const o=build(gl);
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(2.9,5.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.04;sh.userData.own=1;o.root.add(sh);
  const bm=mkBeam(CFG.bl,6);bm.position.set(0,.22,-(CFG.bl/2+2));o.root.add(bm);o.root.userData.beam=bm;
  o.root.visible=false;PLY[KEY]=o.root;PCFG[KEY]=CFG;reg();
  READY=true;if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent=CFG.em+' '+CFG.n}
 }catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}
}
addBtn();
const go=()=>setTimeout(load,2400);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
