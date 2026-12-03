/* boats1.js — কাপ্তাইয়ের ৫ রকম বোট (GLB মডেল): "🚤 বোট" বাটনে (boatsec.js) বেছে চালানো যায় + জেটিঘাটে ১০টি বোট (প্রতি রকমের ২টি) বাঁধা।
   এখানে মডেলের নাম দেখানো হয় না — শুধু বোট ১…৫। পুরোনো বোট (জেটির বাক্স-বোট, লেকে ঘোরা বোট, পুরোনো চালানোর বোট) সরানো হয়েছে।
   মডেল (সব CC BY 4.0, নাম উল্লেখ বাধ্যতামূলক; পরিবর্তন করা হয়েছে — README দেখুন):
   বোট ১ "Boat" — Tahm1d · বোট ২ "Fishing boat" — mirorizman · বোট ৩ "Modern Boat" — arun1232
   বোট ৪ "Rowing Boat" — J.J.West · বোট ৫ "Traditional Bangladeshi Boat" — Zamir Uddin (সবই Sketchfab)
   পরিবর্তন: ত্রিভুজ কমানো, ছোট টেক্সচার, বাড়তি ম্যাপ/এক্সটেনশন বাদ, মেটাল কমানো (গেমের আলোয় কালো না দেখায়), বোট ৫-এর ৪৮ মিটারের পানির সমতল বাদ।
   বাদ দিতে: index.html থেকে boatsec.js ও boats1.js-এর লাইন মুছুন। */
(function(){
if(window.__BPT1||!window.KMODE||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPT1=1;
/* L = দৈর্ঘ্য (মিটার), rot = মডেলের নাক +Z এ (গেমের নাক −Z), wl = পানির রেখা (মডেলের নিচ থেকে কত উঁচুতে), ফিল্ডগুলো বাকি PCFG.boat-এর মতো */
const B=[
 {key:'bt1',f:'models/boat-a-v1.glb',L:9.5,rot:1,wl:.25,W:2.15,
  c:{top:11,acc:2.4,pullA:3,pullTop:14,drag:.0026,brk:3.2,steer:.55,ol:3.6,hw:1.0,co:3.4,cd:15,ch:8,la:14,ly:.5,sr:9,ly2:1,cab:[0,1.5,2.2],cabL:[0,1.4,-30],mass:9,ex:[0,.35,4.5],bl:12}},
 {key:'bt2',f:'models/boat-b-v1.glb',L:8,rot:1,wl:1.2,W:3.4,
  c:{top:15,acc:3.4,pullA:4.2,pullTop:19,drag:.0022,brk:4,steer:.6,ol:3,hw:1.5,co:3,cd:16,ch:9,la:15,ly:1.2,sr:10,ly2:2,cab:[0,2.5,.6],cabL:[0,2.3,-30],mass:10,ex:[0,.9,3.9],bl:13}},
 {key:'bt3',f:'models/boat-c-v1.glb',L:6.5,rot:1,wl:.65,W:2.35,
  c:{top:24,acc:5,pullA:6,pullTop:29,drag:.0016,brk:4.5,steer:.78,ol:2.4,hw:1.05,co:2.4,cd:13,ch:7,la:13,ly:.6,sr:8,ly2:.9,cab:[0,1.35,.4],cabL:[0,1.2,-30],mass:7,ex:[0,.5,3.2],bl:14}},
 {key:'bt4',f:'models/boat-d-v1.glb',L:4.4,rot:1,wl:.25,W:1.5,
  c:{top:6,acc:1.5,pullA:1.9,pullTop:7.5,drag:.004,brk:2.2,steer:.9,ol:1.6,hw:.65,co:1.4,cd:10,ch:5.5,la:10,ly:.2,sr:6,ly2:.5,cab:[0,1.2,.3],cabL:[0,1,-30],mass:3,ex:[0,.2,2.1],bl:8}},
 {key:'bt5',f:'models/boat-e-v1.glb',L:13,rot:0,wl:.55,W:2.4,
  c:{top:8,acc:1.8,pullA:2.2,pullTop:10,drag:.0032,brk:2.6,steer:.42,ol:5,hw:1,co:4.5,cd:20,ch:10,la:16,ly:.8,sr:12,ly2:1.2,cab:[0,1.9,3.5],cabL:[0,1.7,-30],mass:14,ex:[0,.5,6.2],bl:12}}
];
const INFO='৬ যাত্রী · লেকের বুকে ভাসুন, শান্তি খুঁজুন';
/* জেটিঘাটের বোট: [রকম(0-4), x, z, মুখ (রেডিয়ান; সামনে=(sin h, −cos h))] — সব লেকের পানিতে, জেটির দুই পাশে ও পাড়ের কাছে */
const P2=Math.PI/2;
const GHAT=[[0,14,54.8,P2],[2,27,54.8,-P2],[3,37.5,54.6,P2],[1,15.5,41.6,-P2],[4,31,41.8,P2],
 [0,8.6,80,-P2+.05],[4,7.2,86.8,-P2-.04],[1,3.8,93.6,-P2+.03],[2,3.2,100,-P2-.05],[3,3.6,105.5,-P2+.06]];
const PROTO={},ghatObjs=[];
function build(scene,sp){
 const root=new THREE.Group(),pv=new THREE.Group(),m=scene;pv.rotation.y=sp.rot?Math.PI:0;pv.add(m);root.add(pv);
 root.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(m);
 m.scale.setScalar(sp.L/(b.max.z-b.min.z));root.updateMatrixWorld(true);b.setFromObject(m);
 pv.position.set(-(b.min.x+b.max.x)/2,-b.min.y-sp.wl,-(b.min.z+b.max.z)/2);/* মাঝখানে বসানো, পানির রেখা y=0 */
 const seen=new Set();
 m.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=false;
  const mt=o.material;if(!mt)return;const gl=!!mt.transparent;
  if(gl){o.userData.glass=1;o.renderOrder=2}
  if(seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(gl){mt.depthWrite=false}
  mt.envMapIntensity=gl?.8:.3;
  if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  mt.needsUpdate=true});
 return root}
/* চালানোর বোট: নিজস্ব জ্যামিতি/ম্যাটেরিয়াল (ক্ষতির কোড বদলালেও ঘাটের বোটে প্রভাব নেই) */
function deep(root){const c=root.clone(true);c.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone();if(o.userData.glass)o.renderOrder=2}});return c}
function ghat(i){
 for(const g of GHAT){if(g[0]!==i)continue;const [,x,z,h]=g,sp=B[i];
  if(typeof kWater==='function'&&!kWater(x,z))continue;/* পানি না হলে বসাবো না */
  const o=PROTO[sp.key].clone(true);o.position.set(x,0,z);o.rotation.y=-h;sc.add(o);
  ghatObjs.push({o,ph:x*.7+z*.3,x,z});
  if(typeof XBB!=='undefined'){const c=Math.cos(h),s=Math.sin(h),hl=sp.L/2-.3,hw=sp.W/2,pts=[[-hl,-hw],[hl,-hw],[hl,hw],[-hl,hw]].map(([a,b])=>[x+a*s+b*c,z-a*c+b*s]),xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
   XBB.push({p:pts.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})}}}
function bob(){requestAnimationFrame(bob);if(!ghatObjs.length)return;const t=performance.now();
 for(const g of ghatObjs){g.o.position.y=Math.sin(t*.0014+g.ph)*.05;g.o.rotation.z=Math.sin(t*.001+g.ph)*.022}}
function fail(sp,e){console.warn('বোট লোড হয়নি',sp.key,e);if(window.BPBOAT)BPBOAT.fail(sp.key)}
function loadOne(i){const sp=B[i];
 try{new THREE.GLTFLoader().load(sp.f,gl=>{try{
  const root=build(gl.scene,sp);PROTO[sp.key]=root;
  const pl=deep(root),bm=mkBeam(sp.c.bl,6);bm.position.set(0,.22,-(sp.c.bl/2+1.6));pl.add(bm);pl.userData.beam=bm;
  pl.visible=false;PLY[sp.key]=pl;
  const cfg=Object.assign({},sp.c,{ord:i+1,n:'বোট '+'১২৩৪৫'[i],em:'🚤',info:INFO});
  if(window.BPBOAT)BPBOAT.add(sp.key,cfg);
  ghat(i)}catch(e){fail(sp,e)}},undefined,e=>fail(sp,e))}catch(e){fail(sp,e)}}
if(window.BPBOAT)B.forEach(s=>BPBOAT.wait(s.key));
const go=()=>setTimeout(()=>{B.forEach((s,i)=>setTimeout(()=>loadOne(i),i*400));requestAnimationFrame(bob)},1500);
if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
