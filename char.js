/* char.js — খেলার মূল চরিত্র (মানুষ): হাঁটা, দৌড়, লাফ, গাড়ি/বাইকে ওঠা-নামা, চালানো।
   চরিত্র বদল: 👤 বাটন (ডান-উপরে)। নতুন চরিত্র যোগ করতে নিচের CH তালিকায় এক লাইন।
   মডেল ২: "Monk" — মডেল: Shahriar Kamal (গেমের মালিক); হাড়-কাঠামো/ওয়েট যোগ, অ্যানিমেশন প্রথম চরিত্রের।
   মডেল ১: "Muscular Male by Tripo" — TripoAI-user (Sketchfab), লাইসেন্স CC BY 4.0 (হাড়-কাঠামো, স্কিন-ওয়েট ও অ্যানিমেশন যোগ করা হয়েছে; ত্রিভুজ ~২০,০০০, টেক্সচার ১০২৪px)
   উৎস: https://sketchfab.com/3d-models/muscular-male-by-tripo-554f55f11d7b485ea459403bb30bf5f1
   নিয়ন্ত্রণ (হেঁটে চলার সময়): ▲/W = হাঁটা, টান/Shift = দৌড়, ▼/S = পিছনে, ◀ ▶ = ঘোরা, ব্রেক/Space = লাফ, F বা 🚪 বাটন = ওঠা/নামা, টেনে ঘোরানো = ক্যামেরা।
   এই ফাইল game1.js-এর কিছু বদলায়নি: শুধু step/render/setPlayer/engUpdate মুড়ে দেয় এবং BPBUSTCAM হুক ব্যবহার করে।
   বাদ দিতে: index.html থেকে char.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPCH||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof setPlayer!=='function'||typeof S==='undefined'||typeof PCFG==='undefined')return;
window.__BPCH=1;
const HS=1.76;
const CH={man:{u:'models/player-man-v1.glb',n:'পালোয়ান'},monk:{u:'models/player-monk-v1.glb',n:'সন্ন্যাসী'}};/* নতুন চরিত্র: id:{u:'models/…glb',n:'নাম'} */
let CUR='man';try{const c=localStorage.getItem('bpChar');if(CH[c])CUR=c}catch(e){}
const CC={};/* মডেল ১.০ একক লম্বা = ১.৭৬ মিটার */
const HIPH=.485;/* পা থেকে কোমরের উচ্চতা (মডেল এককে) */
const BIKEP={fz16:{hipY:.95,hipZ:.22,lean:.55,gx:.3,gy:1.06,gz:-.3,feet:[[.2,.3,.18],[-.2,.3,.18]]},iron883:{hipY:.78,hipZ:.42,lean:.32,gx:.42,gy:1.0,gz:-.28,feet:[[.22,.3,.2],[-.22,.3,.2]]},hd72:{hipY:.74,hipZ:.52,lean:.38,gx:.39,gy:1.12,gz:-.26,feet:[[.2,.3,-.05],[-.2,.3,-.05]]},xdiavel:{hipY:.86,hipZ:.38,lean:.45,gx:.36,gy:1.05,gz:-.42,feet:[[.22,.3,-.12],[-.22,.3,-.12]]},pulsar:{hipY:.93,hipZ:.34,lean:.4,gx:.33,gy:1.0,gz:-.2,feet:[[.22,.33,.14],[-.22,.33,.14]]},ironcus:{hipY:.68,hipZ:.47,lean:.32,gx:.37,gy:.94,gz:-.32,feet:[[.22,.24,.1],[-.22,.24,.1]]},r15:{hipY:.93,hipZ:.3,lean:.82,gx:.27,gy:.97,gz:-.34,feet:[[.2,.38,.22],[-.2,.38,.22]]},gixxer:{hipY:.93,hipZ:.35,lean:.62,gx:.34,gy:.97,gz:-.4,feet:[[.2,.36,.25],[-.2,.36,.25]]},cb750f:{hipY:.9,hipZ:.28,lean:.42,gx:.33,gy:1.08,gz:-.45,feet:[[.22,.3,.05],[-.22,.3,.05]]},motogp:{hipY:.92,hipZ:.24,lean:.95,gx:.27,gy:.94,gz:-.5,feet:[[.2,.4,.2],[-.2,.4,.2]]},v4r:{hipY:.95,hipZ:.24,lean:.85,gx:.28,gy:.93,gz:-.45,feet:[[.2,.4,.2],[-.2,.4,.2]]},sfv4:{hipY:.91,hipZ:.26,lean:.52,gx:.34,gy:.99,gz:-.46,feet:[[.22,.38,.16],[-.22,.38,.16]]},jawa:{hipY:.88,hipZ:.28,lean:.36,gx:.34,gy:1.07,gz:-.28,feet:[[.22,.3,0],[-.22,.3,0]]},fatboy:{hipY:.72,hipZ:.45,lean:.2,gx:.4,gy:1.16,gz:-.13,feet:[[.24,.26,-.3],[-.24,.26,-.3]]},bronze:{hipY:.84,hipZ:.36,lean:.4,gx:.34,gy:1.05,gz:-.22,feet:[[.22,.3,-.08],[-.22,.3,-.08]]},tracker:{hipY:.88,hipZ:.3,lean:.55,gx:.32,gy:1.0,gz:-.42,feet:[[.22,.34,.1],[-.22,.34,.1]]},scrambler:{hipY:.88,hipZ:.3,lean:.3,gx:.35,gy:1.11,gz:-.3,feet:[[.22,.32,0],[-.22,.32,0]]}};window.BPBIKEP=BIKEP;
const BIKE0={hipY:.99,hipZ:.28,lean:.55,gx:.3,gy:1.12,gz:-.52,feet:[[.23,.54,.02],[-.23,.54,.02]]};
const WHEEL={};/* গাড়ির নিজস্ব স্টিয়ারিং-হুইল বসানো: KEY:{c:[x,y,z],r:.18} (ফাঁকা = কেবিন থেকে আন্দাজ) */
const V={VW:1.55,VR:4.0,VS:5.6,VB:.9,JUMP:4.8,G:14};
const M={mode:'veh',rig:null,mix:null,A:{},cur:null,ready:false,speed:0,vy:0,air:0,y:0,hs:HS,seat:null,parked:[],tr:null,
 camOff:0,camPitch:.24,drag:null,idleT:0,landT:0,state:'idle',turnDir:0,info:{},btn:null,lastF:0,yaw:0};
const Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Q3=new THREE.Quaternion(),Va=new THREE.Vector3(),Vb=new THREE.Vector3(),Vc=new THREE.Vector3(),Vd=new THREE.Vector3(),Ve=new THREE.Vector3();
const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const key=()=>{const c=PCFG[PKIND];return(c&&c.models&&c.models[PVAR])||PKIND};
const ENTK={car:1,cng:1,bike:1,cycle:1,mtb:1,rksa:1,bus:1,boat:1,truck:1};
const cls=()=>{const k=PV&&PV.kind;return(k==='bike'||k==='cycle'||k==='mtb'||k==='rksa')?'bike':(k==='car'||k==='cng'||k==='bus'||k==='boat'||k==='truck')?'car':null};
/* ---------- লোড ---------- */
function buildChar(g){const rig=new THREE.Group(),mod=g.scene;mod.position.y=.5;rig.add(mod);rig.scale.setScalar(HS);
 mod.traverse(o=>{if(o.isSkinnedMesh||o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=false;o.userData.own=1;const m=o.material;if(m){if(m.map){m.map.encoding=THREE.LinearEncoding;m.map.anisotropy=4;m.map.needsUpdate=true}m.roughness=.82;m.metalness=0;if(typeof ENV!=='undefined'){m.envMap=ENV;m.envMapIntensity=.35;if(typeof ENVM!=='undefined')ENVM.push(m)}m.needsUpdate=true}}});
 const mix=new THREE.AnimationMixer(mod),A={};g.animations.forEach(c=>{A[c.name]=mix.clipAction(c)});const B={};mod.traverse(o=>{if(o.isBone)B[o.name]=o});
 const info=(g.parser&&g.parser.json&&g.parser.json.asset&&g.parser.json.asset.extras&&g.parser.json.asset.extras.clipInfo)||{};
 mix.addEventListener('finished',e=>onDone(e.action));return{rig,mod,mix,A,B,info}}
function loadChar(id,cb){if(CC[id])return cb(CC[id]);new THREE.GLTFLoader().load(CH[id].u,g=>{CC[id]=buildChar(g);if(window.BPOUT)BPOUT.dressPlayer(g.scene,id);/*outfit.js*/cb(CC[id])},undefined,e=>{console.warn('char.js: মডেল লোড হয়নি',e);M.swBusy=0})}
loadChar(CUR,c=>{M.rig=c.rig;M.mod=c.mod;M.mix=c.mix;M.A=c.A;M.B=c.B;M.info=c.info;M.ready=true;c.rig.visible=false;sc.add(c.rig);attachIfDriving()});
/* চরিত্র বদল (খেলার মাঝেই) */
function swapChar(id){if(!M.ready||M.swBusy||id===CUR||M.mode==='enter'||M.mode==='exit')return;M.swBusy=1;
 loadChar(id,c=>{const o=M.rig,par=o.parent;c.rig.position.copy(o.position);c.rig.rotation.copy(o.rotation);c.rig.scale.copy(o.scale);c.rig.visible=o.visible;
  if(M.mix)M.mix.stopAllAction();if(par){par.remove(o);par.add(c.rig)}
  M.rig=c.rig;M.mod=c.mod;M.mix=c.mix;M.A=c.A;M.B=c.B;M.info=c.info;M.cur=null;CUR=id;try{localStorage.setItem('bpChar',id)}catch(e){}
  if(M.mode==='veh')attachIfDriving();else{M.state='idle';M.idleT=0;play('idle',{fade:.01})}
  M.swBusy=0;toast('চরিত্র: '+CH[id].n,2)})}
function nextChar(){const k=Object.keys(CH);swapChar(k[(k.indexOf(CUR)+1)%k.length])}
/* ---------- অ্যানিমেশন ---------- */
function play(n,o){o=o||{};const a=M.A[n];if(!a)return null;const f=o.fade===undefined?.2:o.fade;
 a.enabled=true;a.setLoop(o.once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!o.once;
 if(M.cur!==a||o.restart){if(o.once||o.restart)a.reset();a.setEffectiveWeight(1);a.play();if(M.cur&&M.cur!==a)M.cur.fadeOut(f);a.fadeIn(f);if(o.time!==undefined)a.time=o.time;M.cur=a}
 a.setEffectiveTimeScale(o.ts===undefined?1:o.ts);return a}
function onDone(a){if(M.mode==='foot'){if(M.state==='start'){M.state='gait';const i=M.info;M.phaseT=a===M.A.start_run?(i.start_run.endPhase*i.run.T):(i.start.endPhase*i.walk.T)}else if(M.state==='stop'){M.state='idle'}else if(M.state==='land'){M.state='idle'}}}
/* ---------- বসার তথ্য ---------- */
function seatInfo(){const c=cls();if(!c)return null;
 if(c==='bike'){const P=BIKEP[PKIND]||BIKEP[key()]||BIKE0,s=HS;return{c:'bike',s,ss:1,hip:[0,P.hipY,P.hipZ],P,side:-1,door:[-(PV.hw+.55),0,P.hipZ+.05],clip:'sit_bike',enter:'mount_bike',gl:[-P.gx,P.gy,P.gz],gr:[P.gx,P.gy,P.gz],feet:P.feet}}
 const cab=PV.cab||[0,1.2,.3],ss=Math.min(1,Math.max(.78,(cab[1]-.22)/.9)),s=HS*ss,hy=Math.max(.2,cab[1]-.775*ss),hz=cab[2]+.1,hx=cab[0],side=hx>0?1:-1,W=WHEEL[key()];
 const wc=W?W.c:[hx,hy+.32*ss,hz-.46*ss];
 return{c:'car',hb:PV.kind==='cng'?1:0,s,ss,hip:[hx,hy,hz],side,door:[hx+side*(PV.hw+.5),0,hz],clip:'sit_car',enter:'enter_car',wc,wr:W?W.r:.17,
  feet:[[hx-.1,.12,hz-.56*ss],[hx+.1,.1,hz-.58*ss]]}}
function seatPos(si){return Va.set(si.hip[0],si.hip[1]-HIPH*si.s,si.hip[2])}
function hideBuiltInRider(o){/* গাড়ি/বাইকের মডেলে বসানো পুরনো রাইডার (V6.mkHuman) লুকানো — আমাদের চরিত্র বসবে */
 if(!o||o.userData.chHid)return;o.userData.chHid=1;const hid=[];o.children.forEach(c=>{if(c!==M.rig&&c.userData&&(c.userData.bp||c.userData.aL))hid.push(c)});
 if(o.userData.rdr&&o.userData.rdr.parent&&hid.indexOf(o.userData.rdr)<0)hid.push(o.userData.rdr);
 if(o.userData.cyc&&o.userData.cyc.h)hid.push(o.userData.cyc.h);
 hid.forEach(c=>{c.visible=false;c.userData.chOff=1})}
/* গাড়ির মডেলে স্টিয়ারিং-হুইল/CNG-র হ্যান্ডেল নেই (যাচাই করা) — হাত যাতে শূন্যে না ভাসে তাই নিজস্ব হুইল/হ্যান্ডেল বসানো, স্টিয়ারিংয়ের সঙ্গে ঘোরে */
const WN=new THREE.Vector3(0,.4,.92).normalize();
function ensureCtl(si){if(!si||si.c!=='car'||!bus||bus.userData.ctl)return;const mt=new THREE.MeshStandardMaterial({color:0x1b1b1b,roughness:.7,metalness:.1}),g=new THREE.Group(),inn=new THREE.Group(),r=si.wr*si.ss,wc=si.wc;g.add(inn);
 if(si.hb){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.56,8),mt);bar.rotation.z=Math.PI/2;inn.add(bar);const st=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.3,8),mt);st.position.y=-.15;inn.add(st);g.position.set(wc[0],wc[1],wc[2])}
 else{const u=new THREE.Vector3(1,0,0),v=new THREE.Vector3().crossVectors(WN,u);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,v,WN));g.position.set(wc[0],wc[1],wc[2]);
  inn.add(new THREE.Mesh(new THREE.TorusGeometry(r,.016,6,20),mt));const hub=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.03,10),mt);hub.rotation.x=Math.PI/2;inn.add(hub);
  for(const a of[0,Math.PI*2/3,Math.PI*4/3]){const sp=new THREE.Mesh(new THREE.BoxGeometry(r,.014,.012),mt);sp.position.set(Math.cos(a)*r/2,Math.sin(a)*r/2,0);sp.rotation.z=a;inn.add(sp)}}
 bus.add(g);bus.userData.ctl={g,inn,hb:si.hb}}
function attachIfDriving(){if(!M.ready)return;if(M.mode!=='veh')return;const si=seatInfo();M.seat=si;
 if(!si||!bus){M.rig.visible=false;if(M.rig.parent)M.rig.parent.remove(M.rig);return}
 hideBuiltInRider(bus);ensureCtl(si);bus.add(M.rig);M.rig.visible=true;M.rig.rotation.set(0,Math.PI,0);M.rig.scale.setScalar(si.s);seatPos(si);M.rig.position.copy(Va);
 play(si.clip,{fade:.01});M.state='sit';M.ikw=1}
/* ---------- দুই-হাড় IK (বিশ্ব-স্থানাঙ্কে) ---------- */
function rotBone(b,from,to,w){Q1.setFromUnitVectors(from,to);b.getWorldQuaternion(Q2);Q2.premultiply(Q1);b.parent.getWorldQuaternion(Q3);Q3.invert();Q2.premultiply(Q3);if(w<1)b.quaternion.slerp(Q2,w);else b.quaternion.copy(Q2);b.updateMatrixWorld(true)}
function ik(a,b,c,tg,pole,w,off){if(w<=.001)return;a.updateMatrixWorld(true);const pa=a.getWorldPosition(Vb.clone()),pb=b.getWorldPosition(Vc.clone()),pc=c.getWorldPosition(Vd.clone());
 const L1=pa.distanceTo(pb),L2=pb.distanceTo(pc);const t=tg.clone();if(off){const dd=t.clone().sub(pb).normalize();t.addScaledVector(dd,-off)}
 let d=pa.distanceTo(t);d=Math.min(Math.max(d,Math.abs(L1-L2)+.01),L1+L2-.002);const u=t.clone().sub(pa).normalize();
 const aa=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(L1*L1-aa*aa,0)),pl=pole.clone();pl.addScaledVector(u,-pl.dot(u));if(pl.lengthSq()<1e-6)pl.set(0,0,1);pl.normalize();
 const knee=pa.clone().addScaledVector(u,aa).addScaledVector(pl,h),tp=pa.clone().addScaledVector(u,d);
 rotBone(a,pb.clone().sub(pa).normalize(),knee.clone().sub(pa).normalize(),w);
 b.getWorldPosition(Vc);const pb2=Vc.clone(),pc2=c.getWorldPosition(Vd.clone());
 rotBone(b,pc2.sub(pb2).normalize(),tp.clone().sub(pb2).normalize(),w)}
function L2W(v){return bus.localToWorld(new THREE.Vector3(v[0],v[1],v[2]))}
function keepQ(bs){if(!M.undo)M.undo=[];for(const b of bs){if(b&&!M.undo.some(e=>e[0]===b))M.undo.push([b,b.quaternion.clone()])}}
function applyVehIK(w,dt){dt=dt||.016;const si=M.seat,B=M.B;if(!si||!B.Hips||w<=0)return;bus.updateMatrixWorld(true);M.rig.updateMatrixWorld(true);
 const fw=bus.localToWorld(new THREE.Vector3(0,0,-1)).sub(bus.getWorldPosition(new THREE.Vector3())).normalize();
 const st0=(typeof S!=='undefined'?S.st:0)||0;M.stS=(M.stS||0)+(st0-(M.stS||0))*.25;const st=M.stS;keepQ([B.Spine,B.Chest,B.Neck,B.Head,B.Shoulder_L,B.Shoulder_R]);/* স্টিয়ারিং মসৃণ */
 const bike=si.c==='bike';
 const vf=(typeof S!=='undefined'?S.vf:0)||0,ac=(vf-(M._vf===undefined?vf:M._vf))/dt;M._vf=vf;M.acS=(M.acS||0)+(Math.max(-30,Math.min(30,ac))-(M.acS||0))*Math.min(1,dt*5);M.tt=(M.tt||0)+dt;
 const pit=Math.max(-.14,Math.min(.14,-M.acS*.008)),spd=Math.min(1,Math.abs(vf)/20),tt=M.tt;/* ব্রেকে সামনে ঝোঁকা, ত্বরণে পিছনে; গতিতে মাথা ঘোরা ও সামান্য ঝাঁকি */
 B.Spine.rotation.x+=pit*.5;B.Chest.rotation.x+=pit*.5;B.Head.rotation.x+=-pit*.6+Math.sin(tt*9)*.01*spd;B.Head.rotation.y+=Math.sin(tt*.55)*.05*spd;B.Chest.rotation.x+=Math.sin(tt*1.6)*.006;
 const ct=bus.userData.ctl;if(ct){const sa=ct.hb?-st*.5:-st*2.3;if(ct.hb)ct.inn.rotation.y=sa;else ct.inn.rotation.z=sa}
 if(bike){B.Spine.rotation.z-=st*spd*.1;B.Chest.rotation.z-=st*spd*.08;B.Spine.rotation.x+=spd*.06+pit*.3;const lean=si.P.lean-.62;B.Spine.rotation.x+=lean*.55;B.Chest.rotation.x+=lean*.45;B.Chest.rotation.z=-st*.06;B.Head.rotation.z=st*.05;B.Head.rotation.x-=lean*.4;B.Chest.rotation.y=-st*.1}
 else{B.Chest.rotation.y=-st*.12;B.Head.rotation.y=-st*.18}
 B.Hips.updateMatrixWorld(true);
 /* হাতের লক্ষ্য: বাইকে হ্যান্ডেল ঘোরে (স্টেম থেকে), গাড়িতে হুইল */
 let gl,gr;
 if(bike){const th=-st*.42,c=Math.cos(th),sn=Math.sin(th),zs=si.gl[2]-.12,rt=v=>{const dx=v[0],dz=v[2]-zs;return[dx*c+dz*sn,v[1],-dx*sn+dz*c+zs]};gl=L2W(rt(si.gl));gr=L2W(rt(si.gr))}
 else if(si.hb){const wc=si.wc,th=-st*.5,c=Math.cos(th),sn=Math.sin(th),hp=dx=>bus.localToWorld(new THREE.Vector3(wc[0]+dx*c,wc[1],wc[2]-dx*sn));gl=hp(-.27);gr=hp(.27)}
 else{const wc=si.wc,n=new THREE.Vector3(0,.4,.92).normalize(),u=new THREE.Vector3(1,0,0),v=new THREE.Vector3().crossVectors(n,u),ang=-st*2.3;
  const hp=a=>{const p=new THREE.Vector3(wc[0],wc[1],wc[2]).addScaledVector(u,Math.cos(a)*si.wr*si.ss*1.0).addScaledVector(v,Math.sin(a)*si.wr*si.ss);return bus.localToWorld(p)};
  gl=hp(Math.PI+ang+.18);gr=hp(ang-.18)}
 /* ধড় সামনে ঝুঁকে কাঁধ নাগালে আনা (আগে হাত সোজা টানটান হয়ে ভাসত) */
 const P=a=>a.getWorldPosition(new THREE.Vector3()),UL=B.UpperArm_L,UR=B.UpperArm_R;
 const reach=P(B.UpperArm_L).distanceTo(P(B.LowerArm_L))+P(B.LowerArm_L).distanceTo(P(B.Hand_L)),dmax=.84*reach,cap=bike?.7:.32;let extra=0;
 for(let it=0;it<6;it++){B.Hips.updateMatrixWorld(true);const ex=Math.max(P(UL).distanceTo(gl),P(UR).distanceTo(gr))-dmax;if(ex<=.004||extra>=cap)break;
  const d=Math.min(.12,ex*1.6,cap-extra);extra+=d;B.Spine.rotation.x+=d*.4;B.Chest.rotation.x+=d*.6}
 B.Neck.rotation.x-=.16*extra;B.Head.rotation.x-=.1*extra;
 B.Hips.updateMatrixWorld(true);
 /* কলারবোন (Shoulder) সামান্য হাতের দিকে — কাঁধ কুঁজো না হয়ে নাগাল বাড়ে */
 for(const[sh,ua,tg]of[[B.Shoulder_L,UL,gl],[B.Shoulder_R,UR,gr]]){const sp=P(sh),up=P(ua),fr=up.clone().sub(sp),len=fr.length(),dd=tg.clone().sub(sp);if(dd.length()>len*1.05){const to=fr.clone().normalize().lerp(dd.normalize(),.38).normalize().multiplyScalar(len);rotBone(sh,fr.normalize(),to.normalize(),w)}}
 /* কনুই নিচে ও সামান্য বাইরে */
 const up=new THREE.Vector3(0,1,0),rgt=new THREE.Vector3().crossVectors(fw,up),pole=sg=>fw.clone().multiplyScalar(-.25).addScaledVector(up,-1).addScaledVector(rgt,sg*.32);
 ik(B.UpperArm_L,B.LowerArm_L,B.Hand_L,gl,pole(-1),w,.02*si.s);ik(B.UpperArm_R,B.LowerArm_R,B.Hand_R,gr,pole(1),w,.02*si.s);
 const f=si.feet;let fl=L2W(f[0][0]<f[1][0]?f[0]:f[1]),fr2=L2W(f[0][0]<f[1][0]?f[1]:f[0]);
 fl.y+=.06*si.s;fr2.y+=.06*si.s;
 ik(B.UpperLeg_L,B.LowerLeg_L,B.Foot_L,fl,fw,w*.85);ik(B.UpperLeg_R,B.LowerLeg_R,B.Foot_R,fr2,fw,w*.85)}
/* ---------- হেঁটে চলা ---------- */
function blocked(x,z){const r=.3;for(const p of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(hit(x+p[0],z+p[1]))return true;
 for(const p of M.parked){const c=Math.cos(p.h),s=Math.sin(p.h),dx=x-p.x,dz=z-p.z,lx=dx*c+dz*s,lz=-dx*s+dz*c;if(Math.abs(lx)<p.cfg.hw+.2&&Math.abs(lz)<p.cfg.ol+.1)return true}return false}
function nearVeh(){let b=null,bd=3.2;for(const p of M.parked){if(!ENTK[p.cfg.kind])continue;const c=Math.cos(p.h),s=Math.sin(p.h),dx=S.x-p.x,dz=S.z-p.z,lx=dx*c+dz*s,lz=-dx*s+dz*c,ex=Math.max(0,Math.abs(lx)-p.cfg.hw),ez=Math.max(0,Math.abs(lz)-p.cfg.ol),d=Math.hypot(ex,ez);if(d<bd){bd=d;b=p}}return b}
function footTick(dt){const L=inp.L?1:0,R=inp.R?1:0,fw=inp.G?1:0,bk=inp.V?1:0,run=inp.P?1:0;
 const ix=R-L,iy=fw-bk,has=(ix!==0||iy!==0),air=M.air,mv=Math.abs(M.speed);
 /* ক্যামেরার সাপেক্ষে ইচ্ছা-দিক: চরিত্র ধীরে সেদিকে ঘুরে হাঁটে (আগে তীর চাপলে সরাসরি ঘুরত, ▼ উল্টো হাঁটত) */
 let diff=0,tgt=0;
 if(has&&!air){const hd=S.h+M.camOff+Math.atan2(ix,iy);diff=wrapA(hd-S.h);M.runT=run?(M.runT||0)+dt:0;
  const base=run?(M.runT>1.6?V.VS:V.VR):V.VW,f=Math.max(.2,1-Math.abs(diff)/1.9);tgt=(mv<.3&&Math.abs(diff)>.6)?0:base*f}
 else if(!has)M.runT=0;
 if(air)tgt=M.speed;
 const acc=tgt===0?(mv>2.5?7:3.4):(tgt>mv?(mv>1.8?5:4):6);
 if(!air){M.speed+=Math.sign(tgt-M.speed)*Math.min(Math.abs(tgt-M.speed),acc*dt)}
 M.speed=Math.max(0,M.speed);
 /* মসৃণ ঘোরা: গতি বাড়লে ঘোরার হার কমে */
 const h0=S.h;let tr=0;
 if(!air&&has){const maxR=(mv>.3?7.5:6)*(mv>3?.6:1);tr=Math.max(-maxR*dt,Math.min(maxR*dt,diff*(1-Math.exp(-9*dt))));S.h+=tr}
 M.turnRate=(M.turnRate||0)+((dt>0?tr/dt:0)-(M.turnRate||0))*Math.min(1,12*dt);
 M.camOff=wrapA(M.camOff-(S.h-h0));/* ক্যামেরা নিজের জায়গায় থাকে */
 if(has&&!M.drag&&mv>.4&&!(iy<0&&ix===0))M.camOff*=Math.max(0,1-1.7*dt);
 const turn=(!air&&has&&mv<.5&&Math.abs(diff)>.45)?Math.sign(diff):0;
 const nx=S.x+Math.sin(S.h)*M.speed*dt,nz=S.z-Math.cos(S.h)*M.speed*dt;
 const stuck=blocked(S.x,S.z);if(!blocked(nx,nz)||stuck){S.x=nx;S.z=nz}else if(!blocked(nx,S.z)){S.x=nx}else if(!blocked(S.x,nz)){S.z=nz}else M.speed*=.3;
 S.vf=M.speed;S.st=0;const gy=ELV.y;
 if(air){if(M.lift){M.vy-=V.G*dt;M.y+=M.vy*dt;if(M.y<=gy&&M.vy<0){M.y=gy;M.air=0;M.vy=0;M.lift=0;M.state='land';M.landT=.5;play('land',{once:true,fade:.06,restart:true})}}}
 else{M.y+=(gy-M.y)*Math.min(1,dt*12);if(inp.B&&!M.jumpHeld){M.jumpHeld=1;M.air=1;M.jT=0;M.state='jump';play('jump',{once:true,fade:.08,restart:true})}}
 if(!inp.B)M.jumpHeld=0;
 if(M.state==='jump'){M.jT+=dt;if(M.jT>=(M.info.jump?M.info.jump.takeoff:.27)&&M.vy===0&&M.air&&!M.lift){M.vy=V.JUMP;M.lift=1}if(!M.air)M.lift=0}
 if(!M.air)M.lift=0;
 /* অ্যানিমেশন বাছা */
 if(M.state==='jump'||M.state==='land'){if(M.state==='land'){M.landT-=dt;if(M.landT<=.18&&(fw||bk)&&mv>.5)M.state='gait'}}
 else{const sp=Math.abs(M.speed),moving=sp>.12&&(has||sp>.5);
  if(moving){const info=M.info;let n=sp<1.65?'walk':sp<2.9?'fast':'run';
   if(M.state==='idle'||M.state==='turn'||M.state==='look'){M.state='start';play(sp>2?'start_run':'start',{once:true,fade:.12,restart:true})}
   else if(M.state==='stop'){M.state='gait'}
   if(M.state==='gait'){const inf=info[n]||{T:1,D:.76},v=inf.D*HS/inf.T;const o={fade:.25,ts:Math.sign(M.speed||1)*Math.max(.3,sp/v)};if(M.phaseT!=null&&M.A[n]!==M.cur){o.time=M.phaseT;M.phaseT=null}play(n,o)}
   else if(M.state==='start'){M.A.start.setEffectiveTimeScale(1)}}
  else{if(M.state==='gait'||M.state==='start'){M.state='stop';play(sp>2.5||(M.lastN==='run')?'stop_run':'stop',{once:true,fade:.12,restart:true})}
   else if(M.state==='idle'||M.state==='turn'||M.state==='look'){
    if(turn){M.state='turn';play(turn<0?'turn_l':'turn_r',{fade:.15})}
    else{if(M.state==='turn')M.state='idle';M.idleT+=dt;if(M.state==='idle'){play('idle',{fade:.3});if(M.idleT>7+(M.rnd||0)){M.state='look';M.idleT=0;M.rnd=Math.random()*5;play('look',{fade:.4,restart:true})}}
     else if(M.state==='look'&&M.idleT>6){M.state='idle';M.idleT=0;play('idle',{fade:.4})}}}}
  M.lastN=sp<1.65?'walk':sp<2.9?'fast':'run'}
 }
/* ---------- ক্যামেরা ---------- */
function footCam(dt){const mv=Math.abs(M.speed);
 const yaw=S.h+M.camOff,pit=M.camPitch;const px=S.x,pz=S.z,py=M.y+1.55;
 let dist=3.5;const fx=Math.sin(yaw),fz=-Math.cos(yaw);
 for(let d=.6;d<=3.5;d+=.45){const cx=px-fx*d*Math.cos(pit),cz=pz-fz*d*Math.cos(pit);if(hit(cx,cz)===1){dist=Math.max(.8,d-.55);break}}
 const tx=px-fx*dist*Math.cos(pit),tz=pz-fz*dist*Math.cos(pit),ty=py+dist*Math.sin(pit);
 const k=Math.min(1,10*dt);cam.position.x+=(tx-cam.position.x)*(M.camSnap?1:k);cam.position.y+=(ty-cam.position.y)*(M.camSnap?1:k);cam.position.z+=(tz-cam.position.z)*(M.camSnap?1:k);M.camSnap=0;
 cam.lookAt(px+fx*.4,M.y+1.35,pz+fz*.4);cam.fov=62;cam.updateProjectionMatrix();cp.copy(cam.position);if(typeof SKY!=='undefined')SKY.position.copy(cam.position)}
/* ---------- ওঠা / নামা ---------- */
function setBtn(){if(M.cbtn){const sh=G.started&&!G.over?'block':'none';if(M.cbtn.style.display!==sh)M.cbtn.style.display=sh}if(!M.btn)return;let t='',show=false;
 if(M.mode==='veh'&&M.seat&&G.started&&!G.over){show=true;t='🚪 নামুন'}
 else if(M.mode==='foot'){if(nearVeh()){show=true;t='🚗 উঠুন'}}
 if(M.btn.dataset.t!==t){M.btn.dataset.t=t;M.btn.textContent=t}M.btn.style.display=show?'block':'none'}
function relabel(on){const b=document.getElementById('bB'),p=document.getElementById('bP');if(!b||!p)return;if(on){if(!M.l0)M.l0=[b.innerHTML,p.innerHTML];b.textContent='লাফ';p.textContent='দৌড়'}else if(M.l0){b.innerHTML=M.l0[0];p.innerHTML=M.l0[1];M.l0=null}}
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a},lerp=(a,b,t)=>a+(b-a)*t;
function doorL(si,side){return si.c==='car'?new THREE.Vector3(si.hip[0]+side*(PV.hw+.5),0,si.hip[2]):new THREE.Vector3(side*(PV.hw+.55),0,si.hip[2]+.05)}
const faceYaw=(si,side)=>si.c==='bike'?Math.PI:(side>0?-Math.PI/2:Math.PI/2);
function exitVeh(){if(M.mode!=='veh'||!M.seat||!G.started||G.over||M.tr)return;
 if(Math.abs(S.vf)>2.5){toast('আগে গাড়ি থামান',2);return}
 const si=M.seat;let side=si.side,w=bus.localToWorld(doorL(si,side));
 if(blocked(w.x,w.z)){side=-side;w=bus.localToWorld(doorL(si,side));if(blocked(w.x,w.z)){toast('এখানে নামা যাচ্ছে না',2);return}}
 M.parked.push({obj:bus,x:S.x,z:S.z,h:S.h,kind:PKIND,vi:PVAR,cfg:PV,y:ELV.y});
 M.exitY=ELV.y-bus.position.y;M.tr={k:'exit',t:0,dur:1.2,si,side};M.mode='exit';M.state='exit';M.trAct=null}
function enterVeh(p){if(M.mode!=='foot'||M.tr)return;
 if(p.obj!==bus){const old=bus;_sp(p.kind,p.vi);if(old&&old!==bus)old.visible=true}hideBuiltInRider(bus);
 const i=M.parked.indexOf(p);if(i>=0)M.parked.splice(i,1);
 S.x=p.x;S.z=p.z;S.h=p.h;S.vf=0;S.st=0;PV=p.cfg;
 const wp=new THREE.Vector3(M.px,M.y,M.pz);bus.position.set(p.x,p.y||0,p.z);bus.rotation.y=-p.h;bus.updateMatrixWorld(true);
 const si=seatInfo();if(!si){return}M.seat=si;const loc=bus.worldToLocal(wp.clone());
 bus.add(M.rig);M.rig.scale.setScalar(HS);M.rig.position.copy(loc);M.rig.rotation.set(0,M.yaw+p.h,0);
 M.tr={k:'enter',t:0,dur:1.5,si,from:loc.clone(),fromYaw:M.yaw+p.h,side:si.side};M.mode='enter';M.state='enter';M.trAct=null;M.ikw=0;
 M.mix.stopAllAction();M.cur=null;play('idle',{fade:.05});relabel(false)}
function interact(){if(!M.ready||(performance.now()-M.lastF)<350)return;M.lastF=performance.now();if(M.mode==='veh')exitVeh();else if(M.mode==='foot'){const n=nearVeh();if(n)enterVeh(n)}}
function runClip(si,rev,dur){const a=M.A[si.enter],cd=a.getClip().duration;a.reset();a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.enabled=true;a.setEffectiveWeight(1);
 if(rev){a.time=cd;a.setEffectiveTimeScale(-cd/dur)}else a.setEffectiveTimeScale(cd/dur);a.play();if(M.cur&&M.cur!==a)M.cur.fadeOut(.12);a.fadeIn(.12);M.cur=a;M.trAct=a}
function trTick(dt){const T=M.tr;if(!T)return;T.t+=dt;const u=Math.min(1,T.t/T.dur),si=T.si,rig=M.rig,seatL=seatPos(si).clone(),dl=doorL(si,T.side),fy=faceYaw(si,T.side),fwd=Math.PI;
 if(T.k==='enter'){const A=.3,dg=new THREE.Vector3(dl.x,T.from.y,dl.z);let pos,yaw,w=0;
  if(u<A){const k=sm(u/A);pos=T.from.clone().lerp(dg,k);yaw=T.fromYaw+wrapA(fy-T.fromYaw)*k;rig.scale.setScalar(HS)}
  else{const k=(u-A)/(1-A),e=sm(k);if(!M.trAct)runClip(si,false,T.dur*(1-A));
   pos=dg.clone().lerp(seatL,e);pos.y=lerp(T.from.y,seatL.y,sm(Math.min(1,k*1.2)))+Math.sin(Math.PI*k)*.05;
   yaw=fy+wrapA(fwd-fy)*sm(Math.max(0,(k-.12)/.75));rig.scale.setScalar(lerp(HS,si.s,sm(Math.max(0,(k-.45)/.55))));w=sm(Math.max(0,(k-.5)/.5))}
  rig.position.copy(pos);rig.rotation.y=yaw;M.ikw=w;rig.visible=!(si.c==='car'&&Math.abs(pos.x)<(PV.hw||.9)-.05);
  if(u>=1){M.tr=null;M.trAct=null;M.mode='veh';attachIfDriving()}}
 else{const B=.72,dg=new THREE.Vector3(dl.x,M.exitY||0,dl.z);let pos=null,yaw=0,w=0;
  if(u<B){const k=u/B,e=sm(k);if(!M.trAct)runClip(si,true,T.dur*B);
   pos=seatL.clone().lerp(dg,e);pos.y=lerp(seatL.y,dg.y,sm(Math.min(1,k*1.2)))+Math.sin(Math.PI*k)*.05;yaw=fwd+wrapA(fy-fwd)*sm(Math.max(0,(k-.2)/.7));rig.scale.setScalar(lerp(si.s,HS,sm(Math.min(1,k/.55))));w=1-sm(Math.max(0,k/.5))}
  else{pos=dg;yaw=fy;rig.scale.setScalar(HS)}
  rig.position.copy(pos);rig.rotation.y=yaw;M.ikw=w;rig.visible=!(si.c==='car'&&Math.abs(pos.x)<(PV.hw||.9)-.05);
  if(u>.5&&!T.idl){T.idl=1;play('idle',{fade:.35})}
  if(u>=1)finishExit()}}
function finishExit(){const wp=M.rig.getWorldPosition(new THREE.Vector3()),e=new THREE.Euler().setFromQuaternion(M.rig.getWorldQuaternion(new THREE.Quaternion()),'YXZ');
 M.tr=null;M.trAct=null;sc.add(M.rig);M.rig.position.set(wp.x,ELV.y,wp.z);M.rig.rotation.set(0,e.y,0);M.rig.scale.setScalar(HS);
 M.walkPV=Object.assign({},PV,{ol:.32,hw:.32});PV=M.walkPV;S.x=wp.x;S.z=wp.z;S.h=Math.PI-e.y;S.vf=0;S.st=0;M.speed=0;M.y=ELV.y;M.px=S.x;M.pz=S.z;M.yaw=e.y;M.air=0;M.vy=0;
 M.mode='foot';M.state='idle';M.camOff=0;M.camSnap=1;M.idleT=0;M.mix.stopAllAction();M.cur=null;M.rig.visible=true;play('idle',{fade:.2});relabel(true)}
/* ---------- মুড়ে দেওয়া ফাংশন ---------- */
const _step=step;step=function(dt){if(M.mode!=='veh'){S.vf=M.mode==='foot'?M.speed:0;return}return _step(dt)};
const _eu=typeof engUpdate==='function'?engUpdate:null;
if(_eu)engUpdate=function(v,t,d){if(M.mode!=='veh'){try{if(AC&&SND)SND.out.gain.setTargetAtTime(0,AC.currentTime,.08)}catch(e){}return}return _eu(v,t,d)};
const _sp=setPlayer;
setPlayer=function(k,v){
 if(M.mode==='foot'){const old=bus,oldPV=PV;_sp(k,v);const nb=bus;const same=M.parked.findIndex(p=>p.obj===nb);if(same>=0)M.parked.splice(same,1);
  if(old&&old!==nb){old.visible=true}
  /* নতুন গাড়ি চরিত্রের সামনে পার্ক */
  const cfg=PV,h=S.h;let px=S.x,pz=S.z,ok=false;for(const d of[5,6.5,8,4]){for(const sd of[1,-1,0]){const x=S.x+Math.sin(h)*d+Math.cos(h)*sd*3,z=S.z-Math.cos(h)*d+Math.sin(h)*sd*3;let f=true;for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(hit(x+Math.cos(h)*cfg.hw*a+Math.sin(h)*cfg.ol*b,z+Math.sin(h)*cfg.hw*a-Math.cos(h)*cfg.ol*b)){f=false;break}if(f){px=x;pz=z;ok=true;break}}if(ok)break}
  if(!ok){px=S.x+Math.sin(h)*5;pz=S.z-Math.cos(h)*5}
  M.parked.push({obj:nb,x:px,z:pz,h:h,kind:PKIND,vi:PVAR,cfg:cfg,y:ELV.y});PV=M.walkPV;S.vf=M.speed;return}
 _sp(k,v);if(M.mode==='veh')attachIfDriving()};
/* ---------- প্রতি ফ্রেম (game1.js-এর BPBUSTCAM হুক) ---------- */
const prevH=window.BPBUSTCAM;
window.BPBUSTCAM=function(dt){if(prevH)prevH(dt);if(!M.ready)return;dt=Math.min(dt||.016,.05);
 if(!M.btn)initUI();
 if(M.mode==='foot'||M.mode==='enter'||M.mode==='exit')for(const p of M.parked){p.obj.position.set(p.x,p.y||0,p.z);p.obj.rotation.y=-p.h;p.obj.visible=true;p.obj.updateMatrixWorld(true)}
 if(M.mode==='foot'){footTick(dt);M.px=S.x;M.pz=S.z;M.yaw=Math.PI-S.h;M.rig.position.set(S.x,M.y,S.z);M.rig.rotation.y=M.yaw;M.rig.visible=true;if(!document.body.classList.contains('bpb'))footCam(dt);if(!G.started){}}
 else if(M.mode==='enter'||M.mode==='exit'){trTick(dt);M.rig.getWorldPosition(Va);M.px=Va.x;M.pz=Va.z;M.y=Va.y}
 if(M.mode==='veh'&&M.seat){M.rig.visible=(typeof cm==='undefined'||cm!==2)&&M.rig.parent===bus}
 if(M.mix){if(M.undo){for(const[b,q]of M.undo)b.quaternion.copy(q);M.undo=null}M.mix.update(dt)}
 if(M.mode==='foot'&&M.B&&M.B.Spine){const B=M.B;keepQ([B.Spine,B.Chest,B.Hips,B.Neck,B.Head]);const sp=Math.abs(M.speed),tr=M.turnRate||0,bank=Math.max(-.22,Math.min(.22,tr*sp*.045)),sl=Math.max(0,Math.min(1,(sp-3)/2.6));
  B.Spine.rotation.z+=bank*.6;B.Chest.rotation.z+=bank*.4;B.Hips.rotation.z+=bank*.25;B.Head.rotation.y-=Math.max(-.35,Math.min(.35,tr*.1));B.Neck.rotation.y-=Math.max(-.2,Math.min(.2,tr*.06));
  B.Spine.rotation.x+=sl*.1+Math.min(.04,sp*.01);B.Chest.rotation.x+=sl*.08;B.Head.rotation.x-=sl*.12}
 if((M.mode==='enter'||M.mode==='exit')&&M.tr&&M.B&&M.B.Spine&&M.tr.si.c==='car'){keepQ([M.B.Spine,M.B.Chest,M.B.Head]);const k=M.tr.k==='enter'?Math.max(0,(M.tr.t/M.tr.dur-.2)/.8):Math.min(1,M.tr.t/(M.tr.dur*.72)),d=Math.sin(Math.PI*Math.min(1,k));M.B.Spine.rotation.x+=d*.32;M.B.Chest.rotation.x+=d*.28;M.B.Head.rotation.x-=d*.22}
 if((M.mode==='veh'||M.mode==='enter'||M.mode==='exit')&&M.seat&&M.rig.visible)applyVehIK(M.mode==='veh'?1:(M.ikw||0),dt);
 if(M.mode==='foot'&&M.rig.parent!==sc)sc.add(M.rig);
 setBtn()};
/* ---------- UI ও ইনপুট ---------- */
function initUI(){const b=document.createElement('button');b.id='bX';b.className='b';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--sb,0px) + 50px);z-index:30;display:none;width:auto;min-width:96px;height:48px;padding:0 12px;font:800 16px "Hind Siliguri",sans-serif;border-radius:14px;background:rgba(255,214,10,.88);color:#111;border:2px solid #fff';
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();interact()});document.body.appendChild(b);M.btn=b;
 const cb=document.createElement('button');cb.id='bC';cb.className='b';cb.textContent='👤';cb.title='চরিত্র বদল';cb.style.cssText='right:8px;top:calc(var(--st,0px) + 166px);z-index:30;width:44px;height:44px;font-size:22px;border-radius:14px';cb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();nextChar()});document.body.appendChild(cb);M.cbtn=cb;
 addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if((e.key==='c'||e.key==='C')&&!e.repeat&&M.mode!=='enter'&&M.mode!=='exit')nextChar();if((e.key==='f'||e.key==='F')&&!e.repeat)interact()});
 const cv=document.getElementById('g');if(cv){cv.addEventListener('pointerdown',e=>{if(M.mode==='foot')M.drag={x:e.clientX,y:e.clientY}});
  addEventListener('pointermove',e=>{if(M.drag&&M.mode==='foot'){M.camOff-=(e.clientX-M.drag.x)*.006;M.camPitch=Math.min(.9,Math.max(-.05,M.camPitch+(e.clientY-M.drag.y)*.004));M.drag={x:e.clientX,y:e.clientY}}});
  addEventListener('pointerup',()=>{M.drag=null})}}
M.swap=swapChar;M.next=nextChar;M.interact=interact;
window.BPCHAR=M;
})();
