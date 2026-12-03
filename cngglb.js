/* cngglb.js — পুরনো (কোড দিয়ে আঁকা) সিএনজি পুরোপুরি বাদ; তার জায়গায় GLB মডেল: খেলোয়াড়ের চালানোর সিএনজি + ঢাকা ও কাপ্তাই দুই ম্যাপের রাস্তার সিএনজি।
   মডেল: "CNG" — তৈরি করেছেন asrafullislamsiam (Sketchfab), লাইসেন্স CC BY 4.0 (নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে)
   উৎস: https://sketchfab.com/3d-models/cng-011baf8efab94b37988e16756951a2b1
   দুটো হালকা ফাইল: models/cng-v1.glb (খেলোয়াড়ের জন্য, টেক্সচারসহ) ও models/cng-traffic.glb (রাস্তার সিএনজির জন্য, ভার্টেক্স-রঙ, খুব হালকা)।
   তিন চাকা আলাদা পিভটে বসানো (ঘোরে), মুখ −Z দিকে। গতি/শব্দ/দাম/ধাক্কার হিসাব আগের মতোই (V6.VT.cng, PCFG.cng) — শুধু চেহারা বদলেছে।
   বাদ দিতে: index.html থেকে cngglb.js-এর লাইনটা মুছুন (তখন সিএনজি অদৃশ্য থাকবে — game1.js থেকে পুরনো মডেলের কোড সরানো হয়েছে). */
(function(){
if(window.__BPCNG||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof V6==='undefined'||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function')return;
window.__BPCNG=1;
const UP='models/cng-v1.glb',UT='models/cng-traffic.glb';
let TPL=null,PROOT=null,ready=false,failed=false;
const made=[],tlM=[];
/* ---------- রাস্তার সিএনজি ---------- */
function prepT(scn){const cache=new Map();
 scn.traverse(o=>{if(!o.isMesh)return;const mt=o.material;let n=cache.get(mt);
  if(!n){n=new THREE.MeshLambertMaterial({color:mt.color.clone(),vertexColors:!!mt.vertexColors});n.name=mt.name||'';
   if(mt.transparent){n.transparent=true;n.opacity=mt.opacity;n.depthWrite=false;n.side=THREE.DoubleSide}
   if(/^(headlight|taillight)$/.test(n.name))tlM.push(n);cache.set(mt,n)}
  o.material=n;o.castShadow=false;o.receiveShadow=false;if(n.transparent)o.renderOrder=2})}
function fill(g){if(!TPL||!g||g.userData.cngf)return;g.userData.cngf=1;g.userData.pol=1;g.userData.hasGlass=1;
 const c=TPL.clone(true);g.add(c);const ws=[];
 c.traverse(o=>{if(o.name&&/^wheel_/.test(o.name))ws.push({o,r:(o.userData&&o.userData.r)||.23})});
 g.userData.wheels=ws}
/* এখন থেকে V6.mk('cng') যে গ্রুপই বানাক, তাতে নতুন মডেল বসে (ট্রাফিক, পুলিশ-দৃশ্য, trucks.js-এর toCng সব জায়গায়) */
const om=V6.mk;
V6.mk=function(k){const g=om.apply(this,arguments);if(k==='cng'){made.push(g);fill(g)}return g};
function fillAll(){
 try{(V6.POOL.cng||[]).forEach(fill)}catch(e){}
 try{if(typeof VEH!=='undefined')VEH.forEach(v=>{if(v&&(v.type==='cng'||v.k==='cng'))fill(v.g)})}catch(e){}
 try{if(typeof polVeh!=='undefined'&&polVeh[1])fill(polVeh[1])}catch(e){}
 made.forEach(fill)}
/* ---------- খেলোয়াড়ের সিএনজি ---------- */
function buildPlayer(gltf){
 const root=new THREE.Group(),m=gltf.scene;root.add(m);
 const seen=new Set(),wheels=[],lightM=[];
 m.traverse(o=>{
  if(o.name&&/^wheel_/.test(o.name)){wheels.push({o,r:(o.userData&&o.userData.r)||.23});o.traverse(q=>{if(q.isMesh)q.userData.own=1})}
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;
  const mt=o.material,mn=mt.name||'',gl=mn==='glass',lg=mn==='headlight'||mn==='taillight';
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(lg)o.userData.own=1;/* ক্ষতির সময় লাইট চুপসে না যায় */
  if(seen.has(mt))return;seen.add(mt);
  if(mt.map){mt.map.encoding=THREE.LinearEncoding;mt.map.anisotropy=4;mt.map.needsUpdate=true}
  if(gl){mt.transparent=true;mt.depthWrite=false;mt.side=THREE.DoubleSide;mt.roughness=.06;mt.metalness=.4}
  mt.envMapIntensity=gl?1.2:.5;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  if(lg)lightM.push(mt);
  mt.needsUpdate=true});
 root.userData.wheels=wheels;root.userData.lightM=lightM;root.userData.pol=1;root.userData.hasGlass=1;
 return root}
/* ---------- রাতে হেডলাইট/টেইললাইট ---------- */
function setL(mt,n){const tail=/^taillight/.test(mt.name);mt.emissive.setHex(n?(tail?0xcc1100:0xffffff):0);mt.emissiveIntensity=n?(tail?.8:1.2):1;mt.needsUpdate=true}
function night(n){try{if(PROOT)PROOT.userData.lightM.forEach(mt=>setL(mt,n));tlM.forEach(mt=>setL(mt,n))}catch(e){}}
const sn=window.setNight;
if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);night(n);return r};
/* ---------- সিএনজি বাটন: মডেল না আসা পর্যন্ত বন্ধ ---------- */
function sync(){const b=document.querySelector('#vs button[data-k="cng"]');if(!b)return false;
 if(failed){if(b.parentNode)b.parentNode.removeChild(b);return true}
 if(!b.dataset.t)b.dataset.t=b.textContent;b.disabled=!ready;b.style.opacity=ready?'':.5;b.textContent=ready?b.dataset.t:b.dataset.t+' …';return true}
let tries=0;const iv=setInterval(()=>{tries++;if((sync()&&(ready||failed))||tries>150)clearInterval(iv)},400);sync();
/* ---------- লোড ---------- */
function done(){
 try{Object.assign(PCFG.cng,{cab:[0,1.35,-.2],cabL:[0,1.2,-20]})}catch(e){}/* ড্রাইভারের চোখ নতুন মডেলের সিটের মাপে */
 night(typeof NIGHT!=='undefined'?NIGHT:0);ready=true;sync();
 /* কাপ্তাইয়ে শুরুর গাড়ি আগে থেকেই সিএনজি — পুরনো খালি গ্রুপের বদলে নতুন মডেল বসাই */
 try{if(PKIND==='cng'&&bus!==PLY.cng)setPlayer('cng',0)}catch(e){console.warn('CNG swap',e)}}
function fail(e){console.warn('CNG GLB লোড হয়নি',e);failed=true;sync()}
function load(){const L=new THREE.GLTFLoader();let nt=0;
 const fin=()=>{if(++nt===2)done()};
 try{L.load(UT,gl=>{try{prepT(gl.scene);TPL=gl.scene;fillAll()}catch(e){console.warn('CNG traffic',e)}fin()},undefined,e=>{console.warn('CNG traffic',e);fin()})}catch(e){fin()}
 try{L.load(UP,gl=>{try{
   const root=buildPlayer(gl);
   if(typeof shadow==='function')shadow(root,1.7,3);
   const bl=PCFG.cng.bl||11,bm=mkBeam(bl,6);bm.position.set(0,.22,-(bl/2+1.6));root.add(bm);root.userData.beam=bm;
   root.visible=false;PLY.cng=root;PROOT=root;fin()}catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}}
const go=()=>setTimeout(load,800);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
