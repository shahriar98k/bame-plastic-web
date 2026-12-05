/* bikest.js — রাস্তার সব মোটরবাইক (ঢাকা ও কাপ্তাই)। প্রতিটা বাইক-জায়গায় এলোমেলো মডেল + এলোমেলো চরিত্র (bkrider.js)।
   চালানো যায় এমন সব বাইক + শুধু-রাস্তার ৪টা। ট্রাফিকের জন্য হালকা কপি models/tb-*.glb।
   পুরোনো কোডে-আঁকা বাইক আর নেই। নতুন বাইক রাস্তায় আনতে: models/tb-KEY.glb রাখুন আর নিচের LIST-এ KEY যোগ করুন।
   শুধু-রাস্তার বাইক: টুইস্টার ৩০০ — DevanirGrau (Sketchfab Standard) · নেকেড — eriklys · ক্যাফে — Chenchanchong · পালসার ১৩৫ LS — e-restrepo1114 (CC BY 4.0) */
(function(){
if(window.__BPBT||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof VEH==='undefined'||typeof sc==='undefined'||typeof placeNear!=='function')return;
window.__BPBT=1;
const BT={bikeA:1,bikeB:1,crz:1,thump:1,nkd:1,sfb:1,rr:1};
const LIST=['fz16','iron883','hd72','xdiavel','pulsar','ironcus','r15','gixxer','cb750f','motogp','v4r','sfv4','jawa','fatboy','bronze','tracker','scrambler','twister','naked','cafe','p135'];
const SP={/* শুধু-রাস্তার বাইকের বসার মাপ */
twister:{hipY:.87,hipZ:.22,lean:.45,gx:.36,gy:1.02,gz:-.45,feet:[[.22,.36,0],[-.22,.36,0]]},
naked:{hipY:.87,hipZ:.35,lean:.42,gx:.34,gy:1,gz:-.32,feet:[[.22,.33,.1],[-.22,.33,.1]]},
cafe:{hipY:.84,hipZ:.3,lean:.35,gx:.33,gy:1.03,gz:-.45,feet:[[.22,.32,0],[-.22,.32,0]]},
p135:{hipY:.88,hipZ:.28,lean:.4,gx:.33,gy:1.03,gz:-.43,feet:[[.22,.33,.05],[-.22,.33,.05]]}};
const DEF={hipY:.9,hipZ:.3,lean:.45,gx:.33,gy:1.03,gz:-.4,feet:[[.22,.33,.05],[-.22,.33,.05]]};
const poseOf=k=>SP[k]||(window.BPBIKEP&&BPBIKEP[k])||DEF;
/* বাইকের জায়গাগুলো মডেল আসার আগে পর্যন্ত রাস্তা থেকে সরিয়ে রাখি */
const wait=[];for(let i=VEH.length-1;i>=0;i--)if(BT[VEH[i].type]){const v=VEH[i];VEH.splice(i,1);sc.remove(v.g);v.g.visible=false;v.placed=false;wait.push(v)}
if(!wait.length)return;
const BASE={},POOL={},slots=[];
function build(gl,k){const root=new THREE.Group(),pv=new THREE.Group(),m=gl.scene;pv.rotation.y=Math.PI;pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 if(['fz16','iron883','hd72','xdiavel','pulsar','ironcus','r15','gixxer'].includes(k))m.position.y=-new THREE.Box3().setFromObject(m).min.y;
 const seen=new Set();
 m.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=false;o.userData.own=1;
  const mt=o.material;if(!mt||seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(q=>{if(mt[q]){mt[q].encoding=THREE.LinearEncoding;mt[q].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false;o.renderOrder=2}
  mt.envMapIntensity=.5;if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}mt.needsUpdate=true});
 if(typeof shadow==='function')shadow(root,.8,2.1);
 return root}
function make(k){const g=BASE[k].clone(true),ws=[];
 g.traverse(o=>{if(/^wheel_(F|R)$/.test(o.name))ws.push({o,r:-((o.userData&&o.userData.r)||.3)})});
 const h=BPRIDER.make(poseOf(k));if(!h)return null;g.add(h);
 const P=poseOf(k);
 Object.assign(g.userData,{wheels:ws,pol:1,hasGlass:1,bkm:k,rdr:h,rdrP:[0,P.hipY,P.hipZ]});return g}
/* আরোহী যত রকম লোড হয়েছে, পুল থেকে আনার সময় নতুন করে বাছি */
function take(k){const p=POOL[k]||(POOL[k]=[]);let g=p.pop();
 if(g){const o=g.userData.rdr,h=BPRIDER.make(poseOf(k));if(h){g.remove(o);g.add(h);g.userData.rdr=h}return g}
 return make(k)}
function give(g){if(!g||!g.userData.bkm)return;sc.remove(g);g.visible=false;
 if(g.userData.rdr&&g.userData.rdr.parent===g)(POOL[g.userData.bkm]||(POOL[g.userData.bkm]=[])).push(g)}
function randomKey(){const a=Object.keys(BASE);return a[Math.floor(Math.random()*a.length)]}
function dress(v){const ng=take(randomKey());if(!ng)return false;const cur=v.g;
 ng.visible=cur.visible;ng.position.set(cur.position.x,0,cur.position.z);ng.rotation.set(0,cur.rotation.y,0);
 give(cur);sc.add(ng);v.g=ng;return true}
const po=window.placeNear;
window.placeNear=function(v){const r=po.apply(this,arguments);if(r&&BT[v.type]&&v.g.userData.bkm)try{dress(v)}catch(e){console.warn('bikest',e)}return r};
/* মডেল ও চরিত্র আসতে থাকলে বাইকগুলো রাস্তায় নামাই */
function release(){if(!BPRIDER.ready()||Object.keys(BASE).length<4)return;
 for(let n=0;n<4&&wait.length;n++){const v=wait.pop();try{
  if(!dress(v)){wait.push(v);return}
  slots.push(v);VEH.push(v);if(placeNear(v,60,330)){v.placed=true;v.g.visible=true}}catch(e){console.warn('bikest',e)}}}
let tick=0;
setInterval(()=>{tick++;if(wait.length&&window.BPRIDER)release();
 /* যে জায়গা রাস্তা পায়নি আবার চেষ্টা; দূরের আরোহী আঁকা বন্ধ (ফোন হালকা রাখতে) */
 for(const v of slots){if(!v.placed){if(placeNear(v,90,330)){v.placed=true;v.g.visible=true}continue}
  const h=v.g.userData.rdr;if(h&&!v.rd){const dx=v.px-S.x,dz=v.pz-S.z;h.visible=dx*dx+dz*dz<110*110}}},700);
/* ৪টা করে একসঙ্গে লোড; সব এলে দূরের (বা খেলা শুরুর আগের) বাইকগুলো আবার এলোমেলো করি, যাতে সব মডেল দেখা যায় */
let nx=0,done=0;
function reshuffle(){for(const v of slots){if(v.cr||v.rd)continue;const dx=v.px-S.x,dz=v.pz-S.z;if(typeof G==='undefined'||!G.started||dx*dx+dz*dz>90*90)try{dress(v)}catch(e){}}}
function load(){const k=LIST[nx++];if(!k)return;const end=()=>{if(++done===LIST.length)reshuffle();load()};
 new THREE.GLTFLoader().load('models/tb-'+k+'.glb',gl=>{try{BASE[k]=build(gl,k)}catch(e){console.warn('bikest',k,e)}end()},undefined,e=>{console.warn('bikest',k,e);end()})}
const go=()=>setTimeout(()=>{for(let i=0;i<4;i++)load()},2000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
