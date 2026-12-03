/* streetbikes.js — শুধু রাস্তার জন্য ৫টা বাইক (চালানো যায় না, "🏍️ বাইক" বাটনে আসে না): হোন্ডা CB750F ১৯৭০, হোন্ডা টুইস্টার ৩০০, নেকেড বাইক, ক্যাফে রেসার, বাজাজ পালসার ১৩৫ LS।
   এখানে শুধু মডেল লোড করে আরোহীসহ বানানো হয়; ট্রাফিকে বসায় bikest.js। চাকা আলাদা নয়, তাই ঘোরে না।
   মডেল (সবই Sketchfab): CB750F — ᗩᒪE᙭. Kᗩ. (CC BY 4.0) · টুইস্টার ৩০০ — DevanirGrau (Sketchfab Standard) · "motorcycle" নেকেড — eriklys (CC BY 4.0)
   · "motorcycle" ক্যাফে — Chenchanchong (CC BY 4.0) · পালসার ১৩৫ LS — e-restrepo1114 (CC BY 4.0)। বিস্তারিত README-তে।
   (পরিবর্তন: ঘুরিয়ে সামনে +Z, আসল মাপে স্কেল, ভারী মডেল হালকা, টেক্সচার ছোট JPEG)
   বাদ দিতে: index.html থেকে streetbikes.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPST||typeof THREE==='undefined'||!THREE.GLTFLoader)return;
window.__BPST=1;
const ST=window.BPST={roots:{}};
const SPEC={
 st_cb750:{f:'models/street-honda-cb750f-1970.glb',P:{hipY:.88,hipZ:.45,lean:.32,gx:.36,gy:1.07,gz:-.43,ab:.28,feet:[[.22,.3,.05],[-.22,.3,.05]]},LA:[[0,.93,-.66,.16,.16,.03,0xffffff],[0,.8,1.0,.1,.06,.03,0xff1a1a]]},
 st_twister:{f:'models/street-honda-twister300.glb',P:{hipY:.87,hipZ:.22,lean:.45,gx:.36,gy:1.02,gz:-.45,ab:.28,feet:[[.22,.36,.0],[-.22,.36,.0]]},LA:[[0,.93,-.7,.16,.12,.03,0xffffff],[0,.9,.95,.1,.06,.03,0xff1a1a]]},
 st_naked:{f:'models/street-naked-motorcycle.glb',P:{hipY:.87,hipZ:.35,lean:.42,gx:.34,gy:1.0,gz:-.32,ab:.28,feet:[[.22,.33,.1],[-.22,.33,.1]]},LA:[[0,.9,-.6,.16,.12,.03,0xffffff],[0,.9,.9,.1,.06,.03,0xff1a1a]]},
 st_cafe:{f:'models/street-cafe-racer.glb',P:{hipY:.84,hipZ:.3,lean:.35,gx:.33,gy:1.03,gz:-.45,ab:.28,feet:[[.22,.32,.0],[-.22,.32,.0]]},LA:[[0,.97,-.64,.16,.16,.03,0xffffff],[0,.75,.9,.1,.06,.03,0xff1a1a]]},
 st_p135:{f:'models/street-pulsar135ls.glb',P:{hipY:.88,hipZ:.28,lean:.4,gx:.33,gy:1.03,gz:-.43,ab:.28,feet:[[.22,.33,.0],[-.22,.33,.0]]},LA:[[0,.9,-.66,.16,.12,.03,0xffffff],[0,1.0,.9,.1,.06,.03,0xff1a1a]]}
};
function ik2(par,pv,kn,L1,L2,tw,pref){par.updateMatrixWorld(true);const t=par.worldToLocal(tw.clone()),p=pv.position;const dy=t.y-p.y,dz=t.z-p.z,d0=Math.hypot(dy,dz),dist=Math.min(Math.max(d0,Math.abs(L1-L2)+.01),L1+L2-.005),th0=Math.atan2(-dz,-dy),al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+dist*dist-L2*L2)/(2*L1*dist)))),c=[th0+al,th0-al];
 const kz=th=>p.z-Math.sin(th)*L1,ky=th=>p.y-Math.cos(th)*L1;let th1;if(pref==='fwd')th1=kz(c[0])>kz(c[1])?c[0]:c[1];else th1=ky(c[0])<ky(c[1])?c[0]:c[1];
 const Ey=ky(th1),Ez=kz(th1),th2=Math.atan2(-(t.z-Ez),-(t.y-Ey));pv.rotation.x=th1;kn.rotation.x=th2-th1}
function rider(g,P){if(typeof V6==='undefined'||!V6.mkHuman)return null;const pk=a=>a[Math.floor(Math.random()*a.length)];
 const h=V6.mkHuman(V6.humanSpec(0,{shirt:pk([0x3b4a6b,0xd32f2f,0x2e7d32,0x222222]),pants:pk([0x2b3a67,0x222222,0x37474f]),hs:'short',stache:Math.random()<.5,helmet:pk([0x222222,0xf9a825,0xc62828,0xffffff]),shoe:0x1a1a1a,shades:Math.random()<.4,h:1}),true),u=h.userData,s=h.scale.x;
 h.rotation.y=Math.PI;h.position.set(0,P.hipY-.92*s,P.hipZ);u.bp.rotation.x=P.lean;g.add(h);g.updateMatrixWorld(true);
 for(const [pv,kn,x] of[[u.aL,u.eL,-1],[u.aR,u.eR,1]])ik2(u.bp,pv,kn,.3,.3,new THREE.Vector3(-x*P.gx,P.gy,P.gz),'low');
 [[u.lL,u.kL,0],[u.lR,u.kR,1]].forEach(([pv,kn,k])=>{const f=P.feet[k];ik2(h,pv,kn,.46,.44,new THREE.Vector3(f[0],f[1],f[2]),'fwd')});
 u.lL.rotation.z=-P.ab;u.lR.rotation.z=P.ab;h.traverse(o=>{if(o.isMesh){o.userData.own=1;o.castShadow=true}});g.userData.rdr=h;return h}
function build(gltf,S){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gltf.scene;pv.rotation.y=Math.PI;/* মডেলের সামনে +Z, গেমের সামনে −Z */
 pv.add(m);root.add(pv);root.updateMatrixWorld(true);
 /* মডেল আগেই মাটিতে (y=0) বসানো — Box3 দিয়ে মাপলে ঘোরানো অংশে ভুল হয়, তাই আর সরাই না */
 const seen=new Set();
 m.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=false;o.userData.own=1;
  const mt=o.material;if(!mt||seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false;o.renderOrder=2}
  mt.envMapIntensity=.5;if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}
  mt.needsUpdate=true});
 rider(root,S.P);
 root.userData.lamps=S.LA.map(a=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:a[6]}));mm.position.set(a[0],a[1],a[2]);mm.userData.own=1;mm.userData.c=a[6];root.add(mm);return mm});
 root.userData.wheels=[];root.userData.pol=1;root.userData.hasGlass=1;
 return root}
function night(n){for(const k in ST.roots)for(const mm of ST.roots[k].userData.lamps||[]){mm.material.color.setHex(mm.userData.c);mm.material.color.multiplyScalar(n?1:.35)}}
const sn=window.setNight;if(typeof sn==='function')window.setNight=function(n){const r=sn.apply(this,arguments);try{night(n)}catch(e){}return r};
function load1(k){try{new THREE.GLTFLoader().load(SPEC[k].f,gl=>{try{const root=build(gl,SPEC[k]);root.visible=false;ST.roots[k]=root;night(typeof NIGHT!=='undefined'?NIGHT:0)}catch(e){console.warn('street বাইক বানানো যায়নি',k,e)}},undefined,e=>console.warn('street বাইক লোড হয়নি',k,e))}catch(e){console.warn(k,e)}}
const go=()=>{Object.keys(SPEC).forEach((k,i)=>setTimeout(()=>load1(k),4500+i*1500))};
if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
