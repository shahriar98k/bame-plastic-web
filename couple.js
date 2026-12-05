/* couple.js — হাত ধরে হাঁটা এক জোড়া মানুষ (ছেলে + মেয়ে), পথচারীদের সঙ্গে মিশে হাঁটে।
   মডেল: "Couple Walking Hand in Hand" — restore50 (Sketchfab), লাইসেন্স CC BY 4.0
   উৎস: https://sketchfab.com/3d-models/couple-walking-hand-in-hand-5315af8df6a34576b49090781aa8b838
   (ত্রিভুজ ~৩০,০০০, টেক্সচার ১৫৩৬px; দুজনের জন্য আলাদা হাড়-কাঠামো ও স্কিন-ওয়েট যোগ করা হয়েছে; হাত-ধরা হাত দুটো একসঙ্গে নড়ে)
   ped.js-এর মতোই: লুকানো v6 শরীরই হাঁটার সব অ্যানিমেশন চালায়, প্রতি ফ্রেমে তার জয়েন্টের কোণ এই হাড়গুলোতে কপি হয়।
   বাদ দিতে: index.html থেকে couple.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPCOUP||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof WLK==='undefined'||typeof walkTick!=='function')return;window.__BPCOUP=1;
const COUNT=3,FAR=100,SCALE=.95,LIST=[];window.BPCOUPLE=LIST;
const Q=()=>new THREE.Quaternion(),V=()=>new THREE.Vector3(),X=new THREE.Vector3(1,0,0),E=new THREE.Euler(),I=new THREE.Quaternion();
const NAMES=['Hips','Spine','Chest','Neck','Head','LArm','LFore','LHand','RArm','RFore','RHand','LUp','LLeg','LFoot','RUp','RLeg','RFoot'];
const PAR={Spine:'Hips',Chest:'Spine',Neck:'Chest',Head:'Neck',LArm:'Chest',LFore:'LArm',LHand:'LFore',RArm:'Chest',RFore:'RArm',RHand:'RFore',LUp:'Hips',LLeg:'LUp',LFoot:'LLeg',RUp:'Hips',RLeg:'RUp',RFoot:'RLeg'};
const PRE=['w_','m_'],FREE=['R','L'];/* হাত-ধরা হাত: মেয়ের বাঁ, ছেলের ডান */
let T=null,frames=0,inited=false;
const arc=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
function setup(gl){const src=gl.scene;src.updateMatrixWorld(true);const ex=(gl.parser.json.asset&&gl.parser.json.asset.extras)||{},FE=ex.footEnd||{};
 const per=[];
 PRE.forEach((pre,pi)=>{const P={},base={},C={};for(const n of NAMES){const b=src.getObjectByName(pre+n);if(!b)throw new Error('bone '+pre+n);P[n]=b.getWorldPosition(V())}
  const d=(a,b)=>P[b].clone().sub(P[a]);
  for(const n of NAMES)C[n]=Q();
  for(const s of['L','R']){C[s+'Up']=arc(d(s+'Up',s+'Leg'),V().set(0,-1,.03));C[s+'Leg']=arc(d(s+'Leg',s+'Foot'),V().set(0,-1,0));
   const fe=FE[pre+s+'Foot']||[0,-.1,.2];C[s+'Foot']=arc(V().fromArray(fe),V().set(0,-.3,1))}
  const f=FREE[pi],sx=f==='L'?1:-1;C[f+'Arm']=arc(d(f+'Arm',f+'Fore'),V().set(sx*.08,-1,0));C[f+'Fore']=arc(d(f+'Fore',f+'Hand'),V().set(sx*.04,-1,.1));C[f+'Hand']=C[f+'Fore'].clone();
  per.push({pre,P,C,free:f,hips:src.getObjectByName(pre+'Hips').position.clone()})});
 src.traverse(o=>{if(o.isMesh){const m=o.material.map;if(m){m.encoding=THREE.LinearEncoding;m.needsUpdate=true}o.material=new THREE.MeshLambertMaterial({map:m,skinning:true,side:THREE.DoubleSide,emissive:0x1c1c1c});o.geometry.computeBoundingSphere();o.geometry.boundingSphere.radius*=1.3;o.castShadow=false}});
 return{src,per}}
function clone(T){const c=T.src.clone(true),a=[],b=[];T.src.traverse(o=>a.push(o));c.traverse(o=>b.push(o));
 a.forEach((o,i)=>{if(o.isSkinnedMesh){const bones=o.skeleton.bones.map(q=>b[a.indexOf(q)]);b[i].bind(new THREE.Skeleton(bones,o.skeleton.boneInverses),o.bindMatrix)}});
 const bone=PRE.map(pre=>{const o={};for(const n of NAMES)o[n]=c.getObjectByName(pre+n);return o});return{c,bone}}
function attach(w){const{c,bone}=clone(T),old=w.g.children.slice();c.scale.setScalar(SCALE);w.g.add(c);
 const p={w,c,bone,old,near:null,D:{},W:[{},{}],q1:Q(),q2:Q(),v1:V(),v2:V()};for(const n of NAMES)p.D[n]=Q();
 show(p,true);pose(p);LIST.push(p)}
function show(p,near){if(p.near===near)return;p.near=near;p.c.visible=near;for(const o of p.old)o.visible=!near}
function pose(p){const u=p.w.g.userData,D=p.D,bp=u.bp,rx=bp.rotation.x,ry=bp.rotation.y,rz=bp.rotation.z;
 D.Hips.setFromEuler(E.set(0,ry*-.35,rz*.6));D.Spine.setFromEuler(E.set(rx*.55,ry*.35,rz*.5));D.Chest.setFromEuler(E.set(rx,ry,rz*.3));
 D.Neck.setFromEuler(E.set(rx*.6,ry*.5,0));D.Head.setFromEuler(E.set(rx*.3,ry*.2,0));
 /* v6 \"R\" অঙ্গ = মডেলের \"L\" দিক */
 const arm={};
 for(const[s,t]of[['L','R'],['R','L']]){const hip=u['l'+t],knee=u['k'+t],sh=u['a'+t],el=u['e'+t];
  D[s+'Up'].copy(I).slerp(hip.quaternion,1);D[s+'Leg'].copy(D[s+'Up']).multiply(p.q2.copy(I).slerp(knee.quaternion,1));
  const lx=hip.rotation.x,kx=knee.rotation.x,pitch=Math.max(-.22,Math.min(.5,lx*.55+(kx-.06)*.18));D[s+'Foot'].setFromAxisAngle(X,pitch);
  const a=p.q1.copy(D.Chest).multiply(sh.quaternion);arm[s+'Arm']=a.clone();arm[s+'Fore']=a.clone().multiply(el.quaternion)}
 let low=1e9;const lows=[];
 PRE.forEach((pre,pi)=>{const per=T.per[pi],B=p.bone[pi],W=p.W[pi],f=per.free;
  for(const n of NAMES){let w;
   if(n===f+'Arm'||n===f+'Fore'||n===f+'Hand'){const src=n===f+'Arm'?arm[f+'Arm']:arm[f+'Fore'];w=src.clone().multiply(per.C[n])}
   else if(n==='LArm'||n==='RArm'||n==='LFore'||n==='RFore'||n==='LHand'||n==='RHand'){w=D.Chest.clone()}/* হাত-ধরা হাত: বুকের সঙ্গে */
   else w=D[n].clone().multiply(per.C[n]);
   W[n]=w}
  for(const n of NAMES){const pq=PAR[n]?W[PAR[n]]:I;B[n].quaternion.copy(pq).invert().multiply(W[n])}
  let lw=1e9;for(const s of['L','R']){const a=p.v1.copy(per.P[s+'Up']).sub(per.P.Hips).applyQuaternion(D.Hips);
   a.add(p.v2.copy(per.P[s+'Leg']).sub(per.P[s+'Up']).applyQuaternion(W[s+'Up']));a.add(p.v2.copy(per.P[s+'Foot']).sub(per.P[s+'Leg']).applyQuaternion(W[s+'Leg']));
   const ay=a.y+per.P.Hips.y;for(const z of[-.07,.17])lw=Math.min(lw,ay+p.v2.set(0,-.085,z).applyQuaternion(D[s+'Foot']).y)}
  lows.push(lw)});
 low=Math.min(lows[0],lows[1]);/* দুজনের হাত এক উচ্চতায় থাকে */
 PRE.forEach((pre,pi)=>{const B=p.bone[pi];B.Hips.position.copy(T.per[pi].hips);B.Hips.position.y-=low});
 const g=p.w.g,gy=typeof BPGROUND==='function'?BPGROUND(g.position.x,g.position.z):0;p.gy=p.gy===undefined||Math.abs(gy-p.gy)>.4?gy:p.gy+(gy-p.gy)*.35;
 const lift=p.gy+.2*Math.abs(Math.sin(g.rotation.x))+.28*Math.abs(Math.sin(g.rotation.z));
 p.c.position.set(0,lift,0).applyQuaternion(p.q1.copy(g.quaternion).invert()).divide(g.scale)}
function init(){inited=true;const used=new Set((window.BPPED||[]).map(p=>p.w));const ws=WLK.filter(w=>!used.has(w)&&w.g&&w.g.userData&&w.g.userData.bp);if(!ws.length)return;
 const step=Math.max(1,Math.floor(ws.length/COUNT));for(let i=0;i<COUNT;i++){const w=ws[Math.min(ws.length-1,i*step+1)];if(w&&!LIST.some(p=>p.w===w))attach(w)}}
function tick(){if(!T)return;frames++;if(!inited&&frames>240)init();
 for(const p of LIST){const g=p.w.g;if(!g.visible)continue;const dx=g.position.x-S.x,dz=g.position.z-S.z,d=dx*dx+dz*dz,near=d<(p.near?(FAR+10)*(FAR+10):FAR*FAR);show(p,near);if(near)pose(p)}}
const walk=walkTick;walkTick=function(dt){walk(dt);tick()};
new THREE.GLTFLoader().load('models/couple-walking-v1.glb',gl=>{try{T=setup(gl)}catch(e){console.warn('couple',e)}},undefined,e=>console.warn('couple',e));
})();
