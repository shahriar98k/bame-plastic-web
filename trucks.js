/* trucks.js — রাস্তার ট্রাফিকের সব পুরনো ট্রাক সরিয়ে ৪টা GLB ট্রাক: বক্স ট্রাক, মিনি ট্রাক, ডাম্প ট্রাক, অশোক লেল্যান্ড।
   ঢাকা ও কাপ্তাই দুই ম্যাপেই চলে। ট্রাক কম আসে: সব সময় ঠিক ৫টা ট্রাক খেলোয়াড়ের চারপাশের প্রায় ৮০০ মিটারের রাস্তায় ঘোরে (৭০০–৮০০ মিটারে ৪–৫টা)।
   কোন মডেল কখন আসবে তা প্রতিবার র‍্যান্ডম। খেলোয়াড়ের গাড়ি, বাস, সিএনজি, বাইক, সাইকেল, রিকশা, tcars.js-এর গাড়ি বদলায়নি।
   ট্রাকের সংখ্যা বদলাতে: নিচের NSLOT। বাদ দিতে: index.html থেকে trucks.js-এর লাইনটা মুছুন (পুরনো ট্রাক আবার আগের মতো ফিরে আসবে). */
(function(){
if(window.__BPTK||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof VEH==='undefined'||typeof V6==='undefined'||typeof sc==='undefined'||typeof placeNear!=='function'||typeof CRK==='undefined'||typeof LN==='undefined'||typeof BIGV==='undefined'||typeof NPCP==='undefined')return;
window.__BPTK=1;
const NSLOT=5;
const MODELS=[
 {u:'models/trk-box.glb',key:'trk1',w:2.52,l:6.21,n:'বক্স ট্রাক',v:8,big:1,crk:300000},
 {u:'models/trk-mini.glb',key:'trk2',w:1.6,l:3.2,n:'মিনি ট্রাক',v:11,big:0,crk:90000,lane:.2},
 {u:'models/trk-dump.glb',key:'trk3',w:2.5,l:6.7,n:'ডাম্প ট্রাক',v:8,big:1,crk:330000},
 {u:'models/trk-ashok.glb',key:'trk4',w:2.8,l:8.55,n:'অশোক লেল্যান্ড ট্রাক',v:8,big:1,crk:300000}
];
for(const m of MODELS){V6.VT[m.key]={w:m.w,l:m.l,v:m.v,hp:m.big?11:6,cost:9000,n:m.n,wt:0,n2:1};CRK[m.key]=m.crk;LN[m.key]=m.lane||.15;if(m.big)BIGV[m.key]=1;NPCP[m.key]=m.big?'truck':'car'}
const POOL=MODELS.map(()=>[]),ready=[];let started=0,failed=0,rr=0;
function prep(scn){scn.traverse(o=>{if(!o.isMesh)return;const mt=o.material;if(!mt||mt.userData.tkp)return;mt.userData.tkp=1;
 const glass=mt.transparent||mt.opacity<.9;
 if(typeof ENV!=='undefined'&&mt.isMeshStandardMaterial){mt.envMap=ENV;mt.envMapIntensity=glass?1:.85;if(typeof ENVM!=='undefined')ENVM.push(mt)}
 if(mt.isMeshStandardMaterial)mt.metalness=Math.min(mt.metalness,glass?.8:.4);
 if(glass){mt.transparent=true;mt.depthWrite=false;o.renderOrder=2}
 mt.needsUpdate=true})}
function make(i){const m=MODELS[i];const g=new THREE.Group(),c=m.src.clone(true);g.add(c);g.userData.tkm=i;
 const ws=[];c.traverse(o=>{if(o.name&&/^wheel_/.test(o.name)){const r=(o.userData&&o.userData.r)||.5;ws.push({o,r})}});
 if(ws.length)g.userData.wheels=ws;
 if(typeof shadow==='function')shadow(g,m.w,m.l);
 return g}
function take(i){return POOL[i].pop()||make(i)}
function dropOld(old,t){if(old.parent)old.parent.remove(old);old.visible=false;
 if(old.userData&&old.userData.tkm!==undefined)POOL[old.userData.tkm].push(old);else if(t&&V6.POOL[t])V6.POOL[t].push(old)}
function assign(v,force){if(!ready.length)return;const i=ready[rr++%ready.length],m=MODELS[i];if(!force&&v.g.userData.tkm===i&&Math.random()<.5)return;
 const old=v.g,ot=v.type,ng=take(i);ng.visible=old.visible;ng.position.copy(old.position);ng.rotation.copy(old.rotation);ng.scale.copy(old.scale);
 sc.add(ng);v.g=ng;dropOld(old,ot);
 const VT=V6.VT[m.key];v.type=m.key;v.k=m.key;v.rad=Math.max(VT.w*.6,VT.l*.3);v.vt=Math.min(20,VT.v*(1.35+Math.random()*.5));v.rare=0}
function toCng(v){const old=v.g,m=V6.POOL.cng.pop()||V6.mk('cng');m.visible=old.visible;m.position.copy(old.position);m.rotation.copy(old.rotation);m.scale.copy(old.scale);
 if(typeof polish==='function')polish(m,'cng');sc.add(m);v.g=m;dropOld(old,null);
 const VT=V6.VT.cng;v.type='cng';v.k='cng';v.rad=Math.max(VT.w*.6,VT.l*.3);v.vt=Math.min(20,VT.v*(1.35+Math.random()*.5));v.rare=0;v.trs=0}
function setup(){
 const old=VEH.filter(v=>v.type==='truck'),keep=old.slice(0,NSLOT);
 for(const v of old.slice(NSLOT))try{toCng(v)}catch(e){console.warn('trucks',e)}
 const need=NSLOT-keep.length;
 if(need>0){const c=VEH.filter(v=>v.type==='cng');for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}
  for(const v of c.slice(0,need))keep.push(v)}
 for(const v of keep){v.trs=1;try{assign(v,true)}catch(e){console.warn('trucks',e)}
  if(!v.placed&&typeof G!=='undefined'&&G.started&&placeNear(v,70,330)){v.placed=true;v.g.visible=true}}}
const po=window.placeNear;
window.placeNear=function(v){const r=po.apply(this,arguments);if(r&&v.trs&&ready.length)try{assign(v)}catch(e){}return r};
function load(){const L=new THREE.GLTFLoader();
 MODELS.forEach((m,i)=>{try{L.load(m.u,gl=>{try{prep(gl.scene);m.src=gl.scene;ready.push(i);if(ready.length===1)setup()}catch(e){failed++;console.warn('trucks',e)}},undefined,e=>{failed++;console.warn('trucks',m.u,e)})}catch(e){failed++}})}
const go=()=>setTimeout(load,2000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
