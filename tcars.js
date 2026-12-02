/* tcars.js — রাস্তার ট্রাফিকের সব পুরনো গাড়ি (সেডান, স্পোর্টস, এমপিভি, লাক্সারি, কুপে, সুপারকার) সরিয়ে ৪টা Toyota GLB মডেল।
   ঢাকা ও কাপ্তাই দুই ম্যাপেই চলে। কোন মডেল কতবার আসবে তা ঠিক করা নেই — প্রতিবার র‍্যান্ডম, আর ওজনও মাঝেমধ্যে নতুন করে র‍্যান্ডম হয়।
   খেলোয়াড়ের গাড়ি, বাস, ট্রাক, সিএনজি, বাইক, সাইকেল, রিকশা বদলায়নি।
   নতুন চার গাড়ির বদলে আরও ৪টা বসাতে: নিচের MODELS তালিকায় আরেকটা লাইন যোগ করুন ({u:'models/ফাইল.glb', type:'sedan' বা 'mpv'}) আর ফাইলটা models/ এ রাখুন।
   বাদ দিতে: index.html থেকে tcars.js-এর লাইনটা মুছুন (পুরনো গাড়ি আবার আগের মতো ফিরে আসবে). 
   আরও ৪টা (মোট ৮টা): Toyota Prius 2012 — Doz3 (Sketchfab, CC BY 4.0); 2005 Toyota TownAce GL, 2006 Corolla Fielder S 40th Anniversary, 2005 Corolla Fielder Z Aero Tourer — OUTPISTON (Sketchfab, CC BY-NC-SA 4.0 — অবাণিজ্যিক ব্যবহার + একই লাইসেন্সে শেয়ার; পরিবর্তন করা হয়েছে: ছোট করা, চাকা আলাদা করা). 
   আরও ৪টা (মোট ১২টা): Suzuki Alto Works HA36S — Mona x Supercars (Sketchfab, CC BY 4.0); Nissan X-Trail — romanian_guy_0069 (Sketchfab, CC BY 4.0); Honda City 2017 — dewa (Sketchfab, CC BY 4.0); 2015 Mitsubishi Lancer Evolution Final Edition — Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0 — অবাণিজ্যিক + একই লাইসেন্সে শেয়ার); সব মডেল ছোট করা হয়েছে, চাকা আলাদা করা হয়েছে। */
(function(){
if(window.__BPTC||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof VEH==='undefined'||typeof V6==='undefined'||typeof sc==='undefined'||typeof placeNear!=='function')return;
window.__BPTC=1;
const CARS={sedan:1,sports:1,mpv:1,lux1:1,lux2:1,lux3:1,cpe:1,sup:1};
const MODELS=[
 {u:'models/tcar-corolla2008.glb',type:'sedan',w:1.95,l:4.55},
 {u:'models/tcar-corolla2005.glb',type:'sedan',w:1.8,l:4.5},
 {u:'models/tcar-corolla.glb',type:'sedan',w:1.95,l:4.5},
 {u:'models/tcar-hiace2005.glb',type:'mpv',w:2.1,l:4.7},
 {u:'models/tcar-prius2012.glb',type:'sedan',w:2.0,l:4.5},
 {u:'models/tcar-townace2005.glb',type:'mpv',w:2.1,l:4.5},
 {u:'models/tcar-fielder2006.glb',type:'sedan',w:1.95,l:4.4},
 {u:'models/tcar-fielder2005z.glb',type:'sedan',w:1.95,l:4.4},
 {u:'models/tcar-alto.glb',type:'sedan',w:1.8,l:3.5},
 {u:'models/tcar-evo.glb',type:'sedan',w:2.0,l:4.5},
 {u:'models/tcar-xtrail.glb',type:'mpv',w:2.05,l:4.5},
 {u:'models/tcar-city.glb',type:'sedan',w:1.85,l:4.45},
 {u:'models/tcar-fit2016.glb',type:'sedan',w:1.75,l:4.0},
 {u:'models/tcar-rv2023.glb',type:'mpv',w:1.9,l:4.55},
 {u:'models/tcar-civic-rs.glb',type:'sedan',w:1.9,l:4.55},
 {u:'models/tcar-prius2010.glb',type:'sedan',w:1.8,l:4.5}
];
let W=MODELS.map(()=>1),loaded=0,failed=0;
function reroll(){W=MODELS.map(m=>m.src?.1+Math.random()*1.4:0)}
function pick(){let t=0;for(const w of W)t+=w;if(t<=0)return -1;let r=Math.random()*t;for(let i=0;i<W.length;i++){r-=W[i];if(r<=0)return i}return W.length-1}
const slots=[];
for(const v of VEH){if(!CARS[v.type])continue;const ph=new THREE.Group();ph.visible=false;ph.userData.tcph=1;
 const old=v.g;if(old.parent)old.parent.remove(old);sc.add(ph);v.g=ph;v.tcOld=old;v.tcs=1;slots.push(v)}
const POOL=MODELS.map(()=>[]);
function prep(scn){scn.traverse(o=>{if(!o.isMesh)return;const mt=o.material;if(!mt||mt.userData.tcp)return;mt.userData.tcp=1;
 const glass=mt.transparent||mt.opacity<.9;
 if(typeof ENV!=='undefined'&&mt.isMeshStandardMaterial){mt.envMap=ENV;mt.envMapIntensity=glass?1:.85;if(typeof ENVM!=='undefined')ENVM.push(mt)}
 if(mt.isMeshStandardMaterial)mt.metalness=Math.min(mt.metalness,glass?.8:.4);
 if(glass){mt.transparent=true;mt.depthWrite=false;o.renderOrder=2}
 mt.needsUpdate=true})}
function make(i){const m=MODELS[i];const g=new THREE.Group(),c=m.src.clone(true);g.add(c);g.userData.tcm=i;
 const ws=[];c.traverse(o=>{if(o.name&&/^wheel_(LF|RF|LR|RR)$/.test(o.name)&&!(o.parent&&o.parent.name===o.name)){const r=(o.userData&&o.userData.r)||.33;ws.push({o,r})}});
 if(ws.length)g.userData.wheels=ws;
 if(typeof shadow==='function')shadow(g,m.w,m.l);
 return g}
function take(i){return POOL[i].pop()||make(i)}
function give(g){if(g&&g.userData&&g.userData.tcm!==undefined){if(g.parent)g.parent.remove(g);g.visible=false;POOL[g.userData.tcm].push(g)}else if(g&&g.parent)g.parent.remove(g)}
function assign(v){const i=pick();if(i<0)return;const T=MODELS[i];if(v.g.userData.tcm===i)return;
 const old=v.g,ng=take(i);ng.visible=old.visible;ng.position.copy(old.position);ng.rotation.copy(old.rotation);ng.scale.copy(old.scale);
 give(old);sc.add(ng);v.g=ng;v.type=T.type;v.k=T.type;const VT=V6.VT[T.type];
 v.rad=Math.max(VT.w*.6,VT.l*.3);v.vt=Math.min(20,VT.v*(1.35+Math.random()*.5))}
const po=window.placeNear;
window.placeNear=function(v){const r=po.apply(this,arguments);if(r&&v.tcs&&loaded)try{assign(v)}catch(e){}return r};
function fill(){reroll();for(const v of slots)if(v.g.userData.tcph||Math.random()<1/loaded)try{assign(v)}catch(e){console.warn('tcars',e)}}
function done(){if(!loaded&&failed>=MODELS.length){for(const v of slots){const ph=v.g;if(ph.parent)ph.parent.remove(ph);v.g=v.tcOld;sc.add(v.g);v.tcs=0}}}
function load(){const L=new THREE.GLTFLoader();let n=0;
 MODELS.forEach((m,i)=>{try{L.load(m.u,gl=>{try{prep(gl.scene);m.src=gl.scene;loaded++;fill()}catch(e){failed++;console.warn('tcars',e)}if(++n===MODELS.length)done()},undefined,e=>{console.warn('tcars',m.u,e);failed++;if(++n===MODELS.length)done()})}catch(e){failed++;if(++n===MODELS.length)done()}})}
reroll();setInterval(()=>{if(loaded)reroll()},45000+Math.random()*45000);
const go=()=>setTimeout(load,1500);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
