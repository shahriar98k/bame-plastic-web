/* ped2.js - the pedestrian system (replaces ped.js, stand.js, the baked footpath people and the old procedural walkers).
   Characters: 2 rigged GLB people built from the supplied saree woman / kurta man (20-bone skeleton, 1 draw call, 2 LODs,
   5 colour/skin/age variants each) + 3 existing shirt/polo men. All animation is real skeletal animation (THREE.AnimationMixer):
   clips (idle, look, phone, walk, run, punch, kick, flail) are generated once per rig from a procedural gait solved on the
   rig's own bones. Pedestrians navigate the road graph (walk along pavements / road edges / roads, change roads at junctions,
   turn, stop, cross), watch traffic, avoid buildings, props, each other and vehicles. Shared models + clips; distance LOD. */
(function(){
if(window.__PED2||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof WLK==='undefined')return;window.__PED2=1;
const K=!!window.KMODE,rnd=Math.random,PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
const PQ=(window.BPQ&&BPQ.ped)||1,NEAR2=85*85*PQ*PQ,FARSIM2=150*150*PQ*PQ,LOD1_2=34*34*PQ*PQ,HIDE2=118*118*PQ*PQ,LOWMEM=((navigator.deviceMemory||4)<=3);
const CFG=K?{pool:WLK.length,idle:.035,cross:.012,edge:.55,hurry:.002,spd:[.8,1.3],turn:.003}:{pool:WLK.length,idle:.02,cross:.03,edge:.3,hurry:.004,spd:[.95,1.5],turn:.004};
const EV={escape:0,cross:0,wait:0,dodge:0,turn:0,idle:0,junction:0,stuck:0,hurry:0,stepback:0,vehPush:0,respawn:0};
const Qn=()=>new THREE.Quaternion(),Vn=()=>new THREE.Vector3(),AX=Vn().set(1,0,0),AY=Vn().set(0,1,0),AZ=Vn().set(0,0,1);
const qa=Qn(),qb=Qn(),qc=Qn(),qd=Qn(),va=Vn(),vb=Vn();
const rx=(a,o)=>(o||Qn()).setFromAxisAngle(AX,a),ry=(a,o)=>(o||Qn()).setFromAxisAngle(AY,a),rz=(a,o)=>(o||Qn()).setFromAxisAngle(AZ,a);
/* ---------------------------------------------------------------- rig definitions */
const MIX={hips:'Hips',sp:['Spine','Spine1','Spine2'],neck:'Neck',head:'Head',lu:'LeftUpLeg',ll:'LeftLeg',lf:'LeftFoot',ru:'RightUpLeg',rl:'RightLeg',rf:'RightFoot',la:'LeftArm',lo:'LeftForeArm',ra:'RightArm',ro:'RightForeArm'};
const OLD={hips:'Hips',sp:['Spine','Chest'],neck:'Neck',head:'Head',lu:'LUp',ll:'LLeg',lf:'LFoot',ru:'RUp',rl:'RLeg',rf:'RFoot',la:'LArm',lo:'LFore',ra:'RArm',ro:'RFore'};
const VAR=(b,n)=>{const a=[b+'.glb'];return a};
const PF=p=>({hips:p+'Hips',sp:[p+'Spine',p+'Chest'],neck:p+'Neck',head:p+'Head',lu:p+'LUp',ll:p+'LLeg',lf:p+'LFoot',ru:p+'RUp',rl:p+'RLeg',rf:p+'RFoot',la:p+'LArm',lo:p+'LFore',ra:p+'RArm',ro:p+'RFore'});
const DEFS=[
 {k:'saree',url:'models/ped-saree2-v1.glb',fem:1,names:MIX,out:.16,h:[.93,1.04],w:[.92,1.08],tex:['ped-saree2-v1-t1','ped-saree2-v1-t2','ped-saree2-v1-t3','ped-saree2-v1-t4'],old:3,wt:K?.3:.35},
 {k:'hoodie',url:'models/ped-hoodie-v1.glb',fem:1,names:MIX,out:.16,h:[.97,1.03],w:[.92,1.0],tex:['ped-hoodie-v1-t1','ped-hoodie-v1-t2','ped-hoodie-v1-t3'],old:99,wt:.16},
 {k:'sage',url:'models/ped-sage-v1.glb',fem:1,names:OLD,out:.2,step:.85,h:[.95,1.04],w:[.95,1.05],tex:[],old:-1,wt:.08},
 {k:'office',url:'models/ped-office-v1.glb',fem:1,names:OLD,out:.19,step:.68,h:[.95,1.04],w:[.95,1.05],tex:[],old:-1,wt:.08},
 {k:'panjabi',url:'models/ped-panjabi-v1.glb',fem:0,names:MIX,out:.16,h:[.94,1.06],w:[.92,1.12],tex:['ped-panjabi-v1-t1','ped-panjabi-v1-t2','ped-panjabi-v1-t3','ped-panjabi-v1-t4'],old:3,wt:.26},
 {k:'shalwar',url:'models/ped-shalwar-v1.glb',fem:0,names:OLD,out:.25,h:[.94,1.05],w:[.93,1.08],tex:[],old:-1,wt:.12},
 {k:'pk1',url:'models/ped-pk1-v1.glb',fem:0,names:MIX,out:.2,h:[.94,1.05],w:[.93,1.08],tex:[],old:-1,wt:.1},
 {k:'pk2',url:'models/ped-pk2-v1.glb',fem:0,names:MIX,out:.2,h:[.94,1.05],w:[.93,1.08],tex:[],old:-1,wt:.1},
 {k:'pk3',url:'models/ped-pksit-v1.glb',fem:0,names:MIX,out:.2,h:[.94,1.05],w:[.93,1.08],tex:[],old:-1,wt:.1},
 {k:'woman',url:'models/ped-woman-v1.glb',fem:1,names:OLD,out:.24,step:.9,h:[.95,1.04],w:[.95,1.05],tex:[],old:-1,wt:.1},
 {k:'shirt',url:'models/ped-overweight-v1.glb',fem:0,names:OLD,out:.28,h:[.93,1.03],w:[.95,1.1],tex:[],old:-1,wt:.13},
 {k:'polo',url:'models/ped-gangster-v1.glb',fem:0,names:OLD,out:.22,h:[.93,1.05],w:[.9,1.06],tex:[],old:-1,wt:.13},
 {k:'polo2',url:'models/ped-punching-v1.glb',fem:0,names:OLD,out:.22,h:[.94,1.06],w:[.9,1.06],tex:[],old:-1,wt:.12},
 {k:'couple',url:'models/couple-walking-v1.glb',couple:1,fem:0,names:OLD,out:.08,tex:[],old:-1,wt:0,scale:.95,pair:1},
 {k:'dogwalker',url:'models/dogwalker-v1.glb',pair:1,dogw:1,delta:1,armScale:.45,fem:0,names:PF('h_'),out:.1,tex:[],old:-1,wt:0,scale:.93}];
const RIG={};let loaded=0,wanted=DEFS.length,READY=false,POPULATED=false;
/* ---------------------------------------------------------------- template: rest pose data + clips */
function mkTemplate(def,scene,opt){opt=opt||{};
 scene.updateMatrixWorld(true);let sk=null;scene.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});if(!sk)throw new Error('no skin');
 const byName={};for(const b of sk.skeleton.bones)byName[b.name]=b;const N=opt.names||def.names,need=[N.hips,N.neck,N.head,N.lu,N.ll,N.lf,N.ru,N.rl,N.rf,N.la,N.lo,N.ra,N.ro].concat(N.sp);
 for(const n of need)if(!byName[n])throw new Error('bone '+n);
 if(def.couple){/* the source rig has unequal left/right legs (up to 7 cm): equalise them so the pelvis does not bounce */
  const len=(l,f)=>byName[l].position.length()+byName[f].position.length(),a=len(N.ll,N.lf),b2=len(N.rl,N.rf),m=(a+b2)/2;
  for(const[l,f,k]of[[N.ll,N.lf,m/a],[N.rl,N.rf,m/b2]]){byName[l].position.multiplyScalar(k);byName[f].position.multiplyScalar(k)}
  scene.updateMatrixWorld(true)}
 const T={def,names:N,corr:!!def.couple,src:scene,byName,P:{},RQ:{},q0:{},p0:{},roles:{},roleOf:{},D:{},W:{},sp:N.sp};
 for(const b of sk.skeleton.bones){T.P[b.name]=b.getWorldPosition(Vn());T.RQ[b.name]=b.getWorldQuaternion(Qn());T.q0[b.name]=b.quaternion.clone();T.p0[b.name]=b.position.clone()}
 const hb=byName[N.hips];T.root=hb;T.PQ=hb.parent?hb.parent.getWorldQuaternion(Qn()):Qn();T.PQi=T.PQ.clone().invert();
 /* which limb is on +x ("p") and which on -x ("n") */
 const sgn=n=>T.P[n].x>=T.P[N.hips].x?1:-1,sides={};
 for(const[a,b]of[['lu','ru']]){}
 const limb=(u,l,f,a,o)=>({u:N[u],l:N[l],f:N[f],a:N[a],o:N[o]});
 const L1=limb('lu','ll','lf','la','lo'),L2=limb('ru','rl','rf','ra','ro');
 const pl=sgn(L1.u)>0?L1:L2,nl=pl===L1?L2:L1;T.S={p:pl,n:nl};
 const role=(r,n)=>{T.roles[r]=n;T.roleOf[n]=r;T.D[r]=Qn()};
 role('hips',N.hips);N.sp.forEach((n,i)=>role('sp'+i,n));role('neck',N.neck);role('head',N.head);
 for(const s of['p','n']){const l=T.S[s];role('u'+s,l.u);role('l'+s,l.l);role('f'+s,l.f);role('a'+s,l.a);role('o'+s,l.o)}
 const idq=()=>Qn();
 if(def.delta){/* the scanned stride pose IS the rest pose: clips are rest-relative, so frame 0 reproduces the scan exactly */
  T.delta=true;T.r={};const fe=opt.fe||{};
  for(const s of['p','n']){const l=T.S[s];T.r['h'+s]=Math.atan2(T.P[l.l].z-T.P[l.u].z,T.P[l.u].y-T.P[l.l].y);T.r['s'+s]=Math.atan2(T.P[l.f].z-T.P[l.l].z,T.P[l.l].y-T.P[l.f].y);
   const v=fe[l.f]||[0,-.1,.2];T.r['f'+s]=Math.atan2(-v[1],v[2])-Math.atan2(.3,1);if(l.a===opt.held)T.held=s}}
 if(def.delta){T.down={ap:idq(),an:idq(),op:idq(),on:idq()}}
 else if(def.couple){/* two people in one file: the rest pose is corrected per bone (legs, feet, free arm) and the hand-held arm follows the chest */
  const arc=(a,b)=>Qn().setFromUnitVectors(a.clone().normalize(),b.clone().normalize()),dv=(a,b)=>T.P[b].clone().sub(T.P[a]),FE=opt.fe||{};
  for(const n in T.RQ)T.RQ[n]=idq();
  for(const s of['p','n']){const l=T.S[s];T.RQ[l.u]=arc(dv(l.u,l.l),Vn().set(0,-1,.03));T.RQ[l.l]=arc(dv(l.l,l.f),Vn().set(0,-1,0));
   T.RQ[l.f]=arc(Vn().fromArray(FE[l.f]||[0,-.1,.2]),Vn().set(0,-.3,1));
   if(l.a===opt.held){T.held=s}else{const x=sgn(l.a),h=l.o.replace('Fore','Hand');T.RQ[l.a]=arc(dv(l.a,l.o),Vn().set(x*.08,-1,0));T.RQ[l.o]=arc(dv(l.o,h),Vn().set(x*.04,-1,.1))}}
  T.down={ap:idq(),an:idq(),op:idq(),on:idq()}}
 else{
 /* arms hang down: rotation (world) from the rest direction (T/A pose) to hanging */
 T.down={};for(const s of['p','n']){const l=T.S[s],x=sgn(l.a),d=(a,b)=>T.P[b].clone().sub(T.P[a]).normalize();
  T.down['a'+s]=Qn().setFromUnitVectors(d(l.a,l.o),Vn().set(x*def.out,-1,0).normalize());
  /* forearm direction: use the hand if present (Mixamo: LeftHand), else keep along the arm */
  const hand=l.o.replace('ForeArm','Hand').replace('Fore','Hand');let h2=T.byName[hand]?hand:null;if(!h2){for(const bn in T.byName)if(T.byName[bn].parent===T.byName[l.o]&&!/ForeArm\d/.test(bn)){h2=bn;break}}
  T.down['o'+s]=h2?Qn().setFromUnitVectors(d(l.o,h2),Vn().set(x*def.out*.45,-1,.1).normalize()):Qn()}}
 T.ankleY=(def.couple||def.delta)?.1:T.P[T.S.p.f].y;T.rv=(a,b,o)=>{o.copy(T.P[b]).sub(T.P[a]);if(T.corr)o.applyQuaternion(T.RQ[a]);return o};T.legLen=T.P[N.hips].y-T.P[T.S.p.f].y;T.hipsY=T.P[N.hips].y;
 T.clips=mkClips(T);return T}
/* ---------------------------------------------------------------- pose solver -> local bone quaternions */
const Pz={h:[0,0],k:[0,0],a:[0,0],e:[0,0],lean:0,twist:0,hipTwist:0,roll:0,headYaw:0,headPitch:0,hx:0,hy:0,hipRoll:0};
const mq=(y,x,z,o)=>{o=o||Qn();ry(y,qd).multiply(rx(x,qc)).multiply(rz(z,qb));return o.copy(qd)};
function toLocal(T,out){const D=T.D; const q=out.q;(function walk(b,pw){const nm=b.name,role=T.roleOf[nm];let w;
  if(role){w=T.W[nm]||(T.W[nm]=Qn());w.copy(D[role]).multiply(T.RQ[nm]);const L=q[nm]||(q[nm]=Qn());L.copy(pw).invert().multiply(w)}
  else{w=T.W[nm]||(T.W[nm]=Qn());w.copy(pw).multiply(T.q0[nm])}
  for(const c of b.children)if(c.isBone)walk(c,w)})(T.root,T.PQ);}
function solve(T,p,out){
 const D=T.D,sp=T.sp,n=sp.length;
 mq(p.hipTwist,0,p.hipRoll,D.hips);
 for(let i=0;i<n;i++){const f=(i+1)/n;mq(p.hipTwist+(p.twist-p.hipTwist)*f,p.lean*f,p.roll*f,D['sp'+i])}
 mq(p.twist+p.headYaw*.5,p.lean+p.headPitch*.5,p.roll*.7,D.neck);mq(p.twist+p.headYaw,p.lean+p.headPitch,p.roll*.5,D.head);
 const ss=['p','n'];
 for(let i=0;i<2;i++){const s=ss[i],h=p.h[i],k=p.k[i];
  D['u'+s].copy(ry(p.hipTwist)).multiply(rx(-h));
  if(T.delta){D['u'+s].copy(ry(p.hipTwist)).multiply(rx(-(h-T.r['h'+s])));D['l'+s].copy(ry(p.hipTwist)).multiply(rx(-((h-k)-T.r['s'+s])));D['f'+s].copy(ry(p.hipTwist)).multiply(rx((-.38*h+.25*k)-T.r['f'+s]))}
  else{D['l'+s].copy(ry(p.hipTwist)).multiply(rx(-h+k));D['f'+s].copy(ry(p.hipTwist)).multiply(rx(-.38*h+.25*k))}
  const as=T.delta?(T.def.armScale||1):1;D['a'+s].copy(ry(p.twist*.8)).multiply(rx(-p.a[i]*as)).multiply(T.down['a'+s]);
  D['o'+s].copy(ry(p.twist*.8)).multiply(rx(-p.a[i]*as-(T.delta?Math.min(.7,(p.e[i]-.14)*as):p.e[i]))).multiply(T.down['o'+s])}
 if(T.held){D['a'+T.held].copy(D['sp'+(n-1)]);D['o'+T.held].copy(D['sp'+(n-1)])}
 /* keep the lower foot on the ground */
 let low=1e9;const N=T.names;
 for(const s of ss){const l=T.S[s];T.rv(N.hips,l.u,va).applyQuaternion(D.hips);
  T.rv(l.u,l.l,vb).applyQuaternion(D['u'+s]);va.add(vb);T.rv(l.l,l.f,vb).applyQuaternion(D['l'+s]);va.add(vb);
  low=Math.min(low,va.y+T.P[N.hips].y+p.hy-T.ankleY)}
 const hy=p.hy-low;
 /* world -> local */
 toLocal(T,out);
 out.hips.set(p.hx,hy,0).applyQuaternion(T.PQi).add(T.p0[N.hips])}
/* ---------------------------------------------------------------- generated animation clips */
function mkClips(T){
 const clips={},base=()=>({h:[0,0],k:[0,0],a:[0,0],e:[.12,.12],lean:0,twist:0,hipTwist:0,roll:0,headYaw:0,headPitch:0,hx:0,hy:0,hipRoll:0});
 function gen(name,dur,Ns,fn){const out={q:{},hips:Vn()},times=[],tr={},hp=[],prev={};
  for(let i=0;i<=Ns;i++){const u=i/Ns,p=base();fn(u,p);solve(T,p,out);times.push(u*dur);
   for(const nm in out.q){let q=out.q[nm],s=1;if(prev[nm]&&prev[nm].dot(q)<0)s=-1;(tr[nm]||(tr[nm]=[])).push(q.x*s,q.y*s,q.z*s,q.w*s);prev[nm]=new THREE.Quaternion(q.x*s,q.y*s,q.z*s,q.w*s)}
   hp.push(out.hips.x,out.hips.y,out.hips.z)}
  const tracks=[];for(const nm in tr)tracks.push(new THREE.QuaternionKeyframeTrack(nm+'.quaternion',times,tr[nm]));
  tracks.push(new THREE.VectorKeyframeTrack(T.names.hips+'.position',times,hp));clips[name]=new THREE.AnimationClip(name,dur,tracks)}
 const sn=Math.sin,cs=Math.cos,pos=v=>v>0?v:0,SM=x=>x*x*(3-2*x);
 gen('idle',4,16,(u,p)=>{const a=u*TAU;p.hx=.012*sn(a);p.lean=.012+.01*sn(a*2);p.headYaw=.12*sn(a);p.headPitch=.02*sn(a*2);p.roll=.012*sn(a);p.a=[.03*sn(a),-.03*sn(a)];p.e=[.14,.14];p.hipRoll=-.01*sn(a);p.hipTwist=.02*sn(a);p.twist=-.03*sn(a)});
 gen('look',6,24,(u,p)=>{const a=u*TAU,y=.75*sn(a)+.2*sn(2*a);p.headYaw=y;p.twist=y*.2;p.lean=.02;p.headPitch=.04*sn(a*3);p.hx=.012*sn(a);p.e=[.15,.15]});
 gen('phone',4,16,(u,p)=>{const a=u*TAU;p.a[1]=.75+.03*sn(a);p.e[1]=1.8;p.headPitch=.38+.04*sn(a*2);p.lean=.05;p.headYaw=.06*sn(a);p.hx=.01*sn(a);p.a[0]=.02;p.e[0]=.16});
 const Lw=T.legLen,st=T.def.step||1,Aw=.42*st,Tw=1.05;T.walkV=4*Lw*sn(Aw)/Tw;
 gen('walk',Tw,24,(u,p)=>{const f=u*TAU;for(let i=0;i<2;i++){const ph=f+i*PI,s=sn(ph);p.h[i]=Aw*s;p.k[i]=.07+.62*Math.pow(pos(cs(ph)),1.3);p.a[i]=-.8*Aw*s;p.e[i]=.22+.3*pos(-s)}
  p.twist=-.14*sn(f);p.hipTwist=.09*sn(f);p.roll=.03*sn(f);p.hipRoll=-.03*sn(f);p.lean=.04;p.headYaw=.07*sn(f);p.headPitch=.02;p.hx=.014*sn(f);p.hy=-.004*cs(2*f)});
 const Ar=.8*st,Tr=.62;T.runV=4*Lw*sn(Ar)/Tr;
 gen('run',Tr,24,(u,p)=>{const f=u*TAU;for(let i=0;i<2;i++){const ph=f+i*PI,s=sn(ph);p.h[i]=Ar*s;p.k[i]=.25+1.1*Math.pow(pos(cs(ph)),1.2);p.a[i]=-1.0*Ar*s;p.e[i]=1.4+.25*s}
  p.twist=-.22*sn(f);p.hipTwist=.14*sn(f);p.roll=.05*sn(f);p.lean=.2;p.headYaw=.1*sn(f);p.headPitch=-.08;p.hx=.015*sn(f);p.hy=-.01});
 gen('punch',.7,24,(u,p)=>{const f=u*TAU;p.h=[.25,-.25];p.k=[.4,.4];p.lean=.14;p.hy=-.07;
  const j0=u<.5?sn(PI*u*2):0,j1=u>=.5?sn(PI*(u-.5)*2):0;p.a=[.9+.6*j0,.9+.6*j1];p.e=[1.5-1.25*j0,1.5-1.25*j1];p.twist=.3*(j1-j0);p.hipTwist=-.15*(j1-j0);p.headPitch=.05});
 gen('kick',.9,24,(u,p)=>{const kc=Math.pow(sn(PI*u),1.2);p.h=[1.25*kc,-.05];p.k=[.2+.8*(1-kc)*kc*2,.1];p.lean=-.12*kc;p.a=[.5,.5];p.e=[.9,.9];p.hx=-.03*kc;p.hipTwist=.1*kc});
 gen('flail',.8,24,(u,p)=>{const f=u*TAU*2;p.a=[2.3+.4*sn(f),2.3-.4*sn(f)];p.e=[.4,.4];p.h=[.55*sn(f),-.55*sn(f)];p.k=[.6,.6];p.roll=.25*sn(f*.5);p.lean=.1;p.headYaw=.3*sn(f)});
 return clips}
/* ---------------------------------------------------------------- quadruped (dog) rig, solver and clips */
const LEGS=['FL','FR','BL','BR'];
function mkDogTemplate(def,scene,opt){
 let sk=null;scene.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});const byName={};for(const b of sk.skeleton.bones)byName[b.name]=b;
 const T={def,names:{hips:'d_Hips'},src:scene,byName,P:{},RQ:{},q0:{},p0:{},roleOf:{},D:{},W:{},dog:true};scene.updateMatrixWorld(true);
 for(const n in byName)if(n.startsWith('d_')){const b=byName[n];T.P[n]=b.getWorldPosition(Vn());T.RQ[n]=b.getWorldQuaternion(Qn());T.q0[n]=b.quaternion.clone();T.p0[n]=b.position.clone();T.roleOf[n]=n;T.D[n]=Qn()}
 T.root=byName.d_Hips;T.PQ=T.root.parent.getWorldQuaternion(Qn());T.PQi=T.PQ.clone().invert();
 const ang=(a,b)=>Math.atan2(T.P[b].z-T.P[a].z,T.P[a].y-T.P[b].y);T.a0={};T.tip={};
 for(const s of LEGS){const t=(opt.tips&&opt.tips[s])||[0,-.16,.08];T.tip[s]=Vn().fromArray(t);T.a0[s]=[ang('d_'+s+'Up','d_'+s+'Low'),ang('d_'+s+'Low','d_'+s+'Paw'),Math.atan2(t[2],-t[1])]}
 const avg=(a,b)=>[0,1,2].map(i=>(T.a0[a][i]+T.a0[b][i])/2);T.nf=avg('FL','FR');T.nh=avg('BL','BR');
 T.clips=mkDogClips(T);return T}
function solveDog(T,p,out){const D=T.D;
 mq(p.yaw,0,p.roll,D.d_Hips);mq(0,0,p.roll*.5,D.d_Spine);mq(-p.yaw*.7,p.pitch*.5,-p.roll*.3,D.d_Chest);
 mq(-p.yaw*.7+p.hy*.5,p.pitch*.5+p.hp*.5,0,D.d_Neck);mq(-p.yaw*.7+p.hy,p.pitch*.5+p.hp,0,D.d_Head);mq(p.tail*.6+p.yaw,0,0,D.d_Tail1);mq(p.tail+p.yaw,0,0,D.d_Tail2);
 for(const s of LEGS){const par=D[s[0]==='F'?'d_Chest':'d_Hips'],a0=T.a0[s],t=p.leg[s];
  D['d_'+s+'Up'].copy(par).multiply(rx(-(t[0]-a0[0])));D['d_'+s+'Low'].copy(par).multiply(rx(-(t[1]-a0[1])));D['d_'+s+'Paw'].copy(par).multiply(rx(-(t[2]-a0[2])))}
 /* forward kinematics for ground contact */
 const A={},pos={};const kids={d_Hips:['d_Spine','d_Tail1','d_BLUp','d_BRUp'],d_Spine:['d_Chest'],d_Chest:['d_Neck','d_FLUp','d_FRUp'],d_Tail1:['d_Tail2'],d_Neck:['d_Head']};
 for(const s of LEGS)kids['d_'+s+'Up']=['d_'+s+'Low'],kids['d_'+s+'Low']=['d_'+s+'Paw'];
 (function f(n,pp,pa){A[n]=D[n];pos[n]=pp;for(const c of kids[n]||[]){va.copy(T.P[c]).sub(T.P[n]).applyQuaternion(A[n]);f(c,pp.clone().add(va),A[n])}})('d_Hips',T.P.d_Hips.clone(),null);
 let low=1e9;for(const s of LEGS){const n='d_'+s+'Paw';vb.copy(T.tip[s]).applyQuaternion(A[n]);low=Math.min(low,pos[n].y+vb.y)}
 low-=.015;out.hips.set(0,-low,0).applyQuaternion(T.PQi).add(T.p0.d_Hips);toLocal(T,out)}
function mkDogClips(T){
 const clips={},pos=v=>v>0?v:0,sn=Math.sin,cs=Math.cos;
 const base=()=>{const leg={};for(const s of LEGS){const N=s[0]==='F'?T.nf:T.nh;leg[s]=[N[0],N[1],N[2]]}return{yaw:0,roll:0,pitch:0,hy:0,hp:0,tail:0,leg}};
 function gen(name,dur,Ns,fn){const out={q:{},hips:Vn()},times=[],tr={},hp=[],prev={};
  for(let i=0;i<=Ns;i++){const u=i/Ns,p=base();fn(u,p);solveDog(T,p,out);times.push(u*dur);
   for(const nm in out.q){const q=out.q[nm];let sg=1;if(prev[nm]&&prev[nm].dot(q)<0)sg=-1;(tr[nm]||(tr[nm]=[])).push(q.x*sg,q.y*sg,q.z*sg,q.w*sg);prev[nm]=new THREE.Quaternion(q.x*sg,q.y*sg,q.z*sg,q.w*sg)}hp.push(out.hips.x,out.hips.y,out.hips.z)}
  const tracks=[];for(const nm in tr)tracks.push(new THREE.QuaternionKeyframeTrack(nm+'.quaternion',times,tr[nm]));tracks.push(new THREE.VectorKeyframeTrack('d_Hips.position',times,hp));clips[name]=new THREE.AnimationClip(name,dur,tracks)}
 const gait=(p,u,A,Fk,off,lean)=>{for(const s of LEGS){const N=s[0]==='F'?T.nf:T.nh,ph=TAU*(u+off[s]),sw=sn(ph),fl=Fk*Math.pow(pos(cs(ph)),1.2),tu=N[0]+A*sw,tl=N[1]+A*.55*sw-fl,tp=N[2]-A*.2*sw-fl*.35;p.leg[s]=[tu,tl,tp]}};
 const WALK={BL:0,FL:.25,BR:.5,FR:.75},TROT={FL:0,BR:0,FR:.5,BL:.5};
 gen('idle',4,16,(u,p)=>{const a=u*TAU;p.pitch=.012*sn(a);p.tail=.35*sn(a*2);p.hy=.12*sn(a);p.hp=.03*sn(a*2)});
 gen('look',6,24,(u,p)=>{const a=u*TAU;p.hy=.7*sn(a);p.hp=.1*sn(a*2);p.tail=.3*sn(a*3)});
 clips.phone=clips.idle;clips.kick=clips.idle;
 gen('walk',1.05,24,(u,p)=>{const a=u*TAU;gait(p,u,.62,.55,WALK);p.yaw=.045*sn(a*2);p.roll=.025*sn(a*2);p.pitch=.02*cs(a*4);p.hp=.04*sn(a*4);p.tail=.25*sn(a*2)});
 gen('run',.62,24,(u,p)=>{const a=u*TAU;gait(p,u,1.0,.9,TROT);p.yaw=.05*sn(a);p.roll=.03*sn(a);p.pitch=.1*sn(a*2);p.hp=-.08;p.tail=.5*sn(a*2)});
 gen('punch',.7,16,(u,p)=>{const a=u*TAU,l=Math.pow(sn(PI*(u%.5)*2),2);p.pitch=.12*l;p.hp=.25*l;p.hy=.15*sn(a*2)});
 gen('flail',.8,24,(u,p)=>{const a=u*TAU*2;for(const s of LEGS){const N=s[0]==='F'?T.nf:T.nh,k=(s==='FL'||s==='BR')?1:-1;p.leg[s]=[N[0]+.7*k*sn(a),N[1]+.4*sn(a+1),N[2]]}p.roll=.2*sn(a*.5)});
 return clips}
/* ---------------------------------------------------------------- instances */
function cloneRig(T){const src=T.src,c=src.clone(true),a=[],b=[];src.traverse(o=>a.push(o));c.traverse(o=>b.push(o));
 a.forEach((o,i)=>{if(o.isSkinnedMesh){const bones=o.skeleton.bones.map(q=>b[a.indexOf(q)]);b[i].bind(new THREE.Skeleton(bones,o.skeleton.boneInverses),o.bindMatrix)}});return c}
const TL=new THREE.TextureLoader();
function setupMaterials(T,scene){const def=T.def;
 const mk=(t,hair)=>{if(t){t.encoding=THREE.LinearEncoding;t.needsUpdate=true}return new THREE.MeshLambertMaterial({map:t,skinning:true,side:THREE.DoubleSide,alphaTest:hair?.45:.5,emissive:0x1c1c1c})};
 let m0=null;scene.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingSphere();o.geometry.boundingSphere.radius*=1.3;if(!m0&&o.material&&o.material.map)m0=o.material.map}});
 T.mats=[];
 if(def.tex.length){T.mats[0]=mk(m0);const nv=LOWMEM?Math.min(def.tex.length,1):def.tex.length;
  def.tex.forEach((u,i)=>{if(i<nv||i===def.old){const t=TL.load('models/'+u+'.webp');t.flipY=false;T.mats[i+1]=mk(t)}});T.vars=T.mats.map((m,i)=>m?i:-1).filter(i=>i>=0)}
 else{T.keep=true;scene.traverse(o=>{if(o.isMesh){const hair=o.material&&o.material.name==='hair',vc=!!(o.geometry.attributes&&o.geometry.attributes.color);o.material=new THREE.MeshLambertMaterial({vertexColors:vc,map:(function(m){if(m){m.encoding=THREE.LinearEncoding;m.needsUpdate=true}return m})(o.material&&o.material.map),skinning:true,side:THREE.DoubleSide,emissive:0x1c1c1c,alphaTest:hair?.45:0})}});T.vars=[0]}}
function prepTemplate(def,gl){const scene=gl.scene;
 const ex=(gl.parser.json.asset&&gl.parser.json.asset.extras)||{},fe=ex.footEnd||{};
 if(def.dogw){const Th=mkTemplate(def,scene,{names:PF('h_'),held:'h_RArm',fe}),Td=mkDogTemplate(def,scene,{tips:ex.dogTips});const T={def,src:scene,pair:[Th,Td],couple:1};setupMaterials(T,scene);Th.src=Td.src=scene;return T}
 if(def.couple){
  const T1=mkTemplate(def,scene,{names:PF('w_'),held:'w_LArm',fe}),T2=mkTemplate(def,scene,{names:PF('m_'),held:'m_RArm',fe});
  const T={def,src:scene,pair:[T1,T2],couple:1};setupMaterials(T,scene);T1.src=T2.src=scene;return T}
 const T=mkTemplate(def,scene);setupMaterials(T,scene);return T}
function attachCouple(w,key){const T=RIG[key||'couple'];if(!T)return false;const c=cloneRig(T);c.scale.setScalar(T.def.scale||1);w.g.add(c);
 w.body={c,m0:null,m1:null,T:T.pair[0],Ts:T.pair,mixer:new THREE.AnimationMixer(c),acts:{},cur:'',lod:-1,sy:T.def.scale||1,acc:0,couple:1};
 w.fem=0;w.old=0;w.sp=K?.75+rnd()*.2:.9+rnd()*.2;w.couple=1;w.pairKey=key||'couple';act(w,'idle');return true}
function attach(w){
 const fem=rnd()<(K?.3:.36)?1:0,pool=Object.values(RIG).filter(T=>!T.couple&&!!T.def.fem===!!fem);
 const list=pool.length?pool:Object.values(RIG).filter(T=>!T.couple);if(!list.length)return false;
 let tw=0;for(const T of list)tw+=T.def.wt;let r=rnd()*tw,T=list[0];for(const t of list){r-=t.def.wt;if(r<=0){T=t;break}}
 if(window.BPOUT&&!BPOUT.ready(T))return false;/*outfit.js*/
 const def=T.def,c=cloneRig(T);let vi=0,old=0;
 if(def.old>=0&&T.mats[def.old+1]&&rnd()<.14){vi=def.old+1;old=1}
 else if(def.tex.length){const opts=T.vars.filter(i=>i!==def.old+1);vi=opts[Math.floor(rnd()*opts.length)]}
 const mat=T.mats[vi]||T.mats[0],sy=def.h[0]+rnd()*(def.h[1]-def.h[0])*(old?.97:1),sx=def.w[0]+rnd()*(def.w[1]-def.w[0]);
 let m0=null,m1=null;c.traverse(o=>{if(o.isSkinnedMesh){if(!T.keep)o.material=mat;o.frustumCulled=true;if(o.name==='LOD1')m1=o;else if(!m0)m0=o}});
 if(m1===null||m1===m0)m1=null;if(m1)m1.visible=false;
 c.scale.set(sx,sy,sx);if(old)c.rotation.x=.08;w.g.add(c);
 w.body={c,m0,m1,T,mixer:new THREE.AnimationMixer(c),acts:{},cur:'',lod:-1,sy,acc:0,ts:1};if(window.BPOUT)BPOUT.dress(w,T,c,m0);/*outfit.js*/
 w.fem=def.fem;w.old=old;w.sp=old?.7+rnd()*.25:CFG.spd[0]+rnd()*(CFG.spd[1]-CFG.spd[0]);if(!old&&rnd()<.12)w.sp*=1.3;
 act(w,'idle');return true}
function act(w,name,ts){const B=w.body;if(!B)return;let A=B.acts[name];
 if(!A){A=B.acts[name]=(B.Ts||[B.T]).map(t=>{const x=B.mixer.clipAction(t.clips[name]);x.setLoop(THREE.LoopRepeat);return x})}
 if(B.cur!==name){const p=B.cur?B.acts[B.cur]:null,t0=rnd();A.forEach(a=>{a.reset();a.time=t0*a.getClip().duration;a.fadeIn(.22).play()});if(p)p.forEach(a=>a.fadeOut(.22));B.cur=name}
 if(ts!==undefined)for(const a of A)if(a._ts!==ts){a.timeScale=ts;a._ts=ts}}
/* walking / running animation for a speed */
function loco(w,v){const B=w.body;if(!B)return;
 if(v<.12){const k=w.idleK||'idle';act(w,k,1);return}
 const lim=B.cur==='run'?1.9:2.3;
 if(v<lim){act(w,'walk',cl(v/(B.T.walkV*B.sy),.45,1.9))}else act(w,'run',cl(v/(B.T.runV*B.sy),.7,1.5))}
/* ---------------------------------------------------------------- footpath height (characters stand on raised pavements) */
const GCELL=4,GGRID=new Map();let gbuilt=false;
function buildGround(){gbuilt=true;const A=Vn(),B=Vn(),C=Vn(),sz=Vn(),box=new THREE.Box3();sc.updateMatrixWorld(true);
 sc.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry.attributes.position)return;box.setFromObject(o);box.getSize(sz);if(Math.max(sz.x,sz.z)<1||box.min.y>.45||box.max.y<.02)return;
  const P=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:P.count;
  for(let i=0;i+2<n;i+=3){for(const[v,j]of[[A,i],[B,i+1],[C,i+2]])v.fromBufferAttribute(P,ix?ix.getX(j):j).applyMatrix4(o.matrixWorld);
   const y=Math.max(A.y,B.y,C.y);if(y>.45||y<.02||y-Math.min(A.y,B.y,C.y)>.05)continue;
   const t=[A.x,A.z,B.x,B.z,C.x,C.z,y],x0=Math.floor(Math.min(A.x,B.x,C.x)/GCELL),x1=Math.floor(Math.max(A.x,B.x,C.x)/GCELL),z0=Math.floor(Math.min(A.z,B.z,C.z)/GCELL),z1=Math.floor(Math.max(A.z,B.z,C.z)/GCELL);
   if((x1-x0+1)*(z1-z0+1)>2500)continue;
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x*100000+z;let c=GGRID.get(k);if(!c)GGRID.set(k,c=[]);c.push(t)}}})}
function ground(x,z){if(!gbuilt)return 0;const c=GGRID.get(Math.floor(x/GCELL)*100000+Math.floor(z/GCELL));let h=0;if(c)for(const t of c){if(t[6]<=h)continue;
 const a=(t[2]-t[0])*(z-t[1])-(t[3]-t[1])*(x-t[0]),b=(t[4]-t[2])*(z-t[3])-(t[5]-t[3])*(x-t[2]),d=(t[0]-t[4])*(z-t[5])-(t[1]-t[5])*(x-t[4]);
 if((a>=0&&b>=0&&d>=0)||(a<=0&&b<=0&&d<=0))h=t[6]}return h}
window.BPGROUND=ground;
/* ---------------------------------------------------------------- world helpers */
let VL=[],PLs=[],frame=0;
const blocked=(x,z)=>{if(hit(x,z))return true;if(K){if(kWater(x,z))return true;if(kElev(x,z)>.35)return true}return false};
const VT_=()=>(typeof V6!=='undefined'&&V6.VT)||{};
function vehicles(dt){VL.length=0;const VT=VT_(),dm=95*95;
 for(const v of VEH){if(!v.placed||!v.g.visible)continue;const x=v.px,z=v.pz,dx=x-S.x,dz=z-S.z;if(dx*dx+dz*dz>dm)continue;
  let vx=0,vz=0;if(v._t&&dt>0){vx=(x-v._x)/dt;vz=(z-v._z)/dt;if(vx*vx+vz*vz>900)vx=vz=0}v._x=x;v._z=z;v._t=1;
  const sp=Math.hypot(vx,vz),hx=Math.sin(v.hd),hz=-Math.cos(v.hd),t=VT[v.type]||{l:4,w:1.8};
  VL.push({x,z,fx:hx,fz:hz,hl:Math.max(.5,t.l/2),hw:Math.max(.4,t.w/2),sp,mx:sp>.5?vx/sp:hx,mz:sp>.5?vz/sp:hz,pl:0})}
 if(!(window.BPCHAR&&BPCHAR.mode!=='veh')){const vf=S.vf||0,sp=Math.abs(vf),sg=vf<0?-1:1,fx=Math.sin(S.h)*sg,fz=-Math.cos(S.h)*sg;VL.push({x:S.x,z:S.z,fx:Math.sin(S.h),fz:-Math.cos(S.h),hl:PV.ol,hw:PV.hw,sp,mx:fx,mz:fz,pl:1})}
 try{const us=window.BPW&&BPW.W&&BPW.W.units;if(us)for(const u of us){if(u.kind==='boat'||u.wrk)continue;const dx=u.x-S.x,dz=u.z-S.z;if(dx*dx+dz*dz>dm)continue;VL.push({x:u.x,z:u.z,fx:Math.sin(u.h),fz:-Math.cos(u.h),hl:(u.L||4)/2,hw:(u.Wd||1.8)/2,sp:Math.abs(u.v||0),mx:Math.sin(u.h),mz:-Math.cos(u.h),pl:0})}}catch(e){}}
function nearVeh(x,z,r){for(const v of VEH){if(!v.placed)continue;const t=VT_()[v.type],h=t?t.l/2:2.5;if(Math.abs(v.px-x)<h+r&&Math.abs(v.pz-z)<h+r)return true}return false}
function nearPed(x,z,r,self){for(const q of WLK){if(q===self||!q.placed)continue;const p=q.g.position;if(Math.abs(p.x-x)<r&&Math.abs(p.z-z)<r)return true}return false}
const laneLat=(w,wd)=>w.lane===1?wd/2-.45-rnd()*.6:wd/2+.7+rnd()*(wd>=9?1.7:1.0);
function proj(w){const rd=RD[w.ri],p=rd[1],c=CUM[w.ri],n=c.length-1,x=w.g.position.x,z=w.g.position.z;let bk=-1,bd=1e9,bt=0;
 for(let i=Math.max(0,w.k-3),e=Math.min(n-1,w.k+3);i<=e;i++){const ax=p[i*2],az=p[i*2+1],dx=p[i*2+2]-ax,dz=p[i*2+3]-az,L2=dx*dx+dz*dz||1,t=cl(((x-ax)*dx+(z-az)*dz)/L2,0,1),d=Math.hypot(ax+dx*t-x,az+dz*t-z);if(d<bd){bd=d;bk=i;bt=t}}
 if(bk<0||bd>24)return false;const L=c[bk+1]-c[bk]||1,ax=p[bk*2],az=p[bk*2+1],dx=p[bk*2+2]-ax,dz=p[bk*2+3]-az,l=Math.hypot(dx,dz)||1,tx=dx/l,tz=dz/l;
 w.k=bk;w.s=c[bk]+bt*L;w.tx=tx;w.tz=tz;w.pl=(x-(ax+dx*bt))*-tz+(z-(az+dz*bt))*tx;return true}
function reacquire(w){const x=w.g.position.x,z=w.g.position.z;let best=null,bd=1e9;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=RSG.get((Math.floor(x/120)+a)+','+(Math.floor(z/120)+b));if(!l)continue;
  for(const e of l){const p=RD[e[0]][1],i=e[1],ax=p[i*2],az=p[i*2+1],dx=p[i*2+2]-ax,dz=p[i*2+3]-az,L2=dx*dx+dz*dz||1,t=cl(((x-ax)*dx+(z-az)*dz)/L2,0,1),d=Math.hypot(ax+dx*t-x,az+dz*t-z);if(d<bd){bd=d;best=e}}}
 if(!best||bd>40)return false;w.ri=best[0];w.k=best[1];return proj(w)}
/* ---------------------------------------------------------------- spawn / populate */
function spawn(w,mn,mx){if(!READY)return false;if(!w.body&&!attach(w))return false;
 for(let tr=0;tr<50;tr++){const ang=rnd()*TAU,r=mn+rnd()*(mx-mn),qx=S.x+Math.cos(ang)*r,qz=S.z+Math.sin(ang)*r,l=RSG.get(Math.floor(qx/120)+','+Math.floor(qz/120));if(!l)continue;
  const e=l[Math.floor(rnd()*l.length)],ri=e[0],c=CUM[ri],k=e[1];if(k+1>=c.length)continue;const s=c[k]+rnd()*(c[k+1]-c[k]),a=at(ri,s),wd=RD[ri][0];
  if(wd<6||Math.hypot(a[0]-S.x,a[1]-S.z)<mn)continue;w.lane=rnd()<CFG.edge?1:0;const sd=rnd()<.5?-1:1,lat=sd*laneLat(w,wd),x=a[0]-a[3]*lat,z=a[1]+a[2]*lat;
  if(blocked(x,z)||nearVeh(x,z,1.3)||nearPed(x,z,.9,w))continue;
  w.ri=ri;w.k=k;w.s=s;w.dir=rnd()<.5?1:-1;w.sd=sd;w.pl=lat;w.la=Math.abs(lat);w.st='walk';w.tmr=0;w.cs=null;w.vs=w.sp*.8;w.stuck=0;w.flips=0;w.jt=0;w.acc=0;w.hurry=0;w.idleK=null;w.chk=0;
  w.cr=null;w.hold=0;w.fl=0;w.ch=0;w.g.rotation.set(0,Math.atan2(a[2]*w.dir,a[3]*w.dir),0);w.g.position.set(x,0,z);w.placed=true;w.g.visible=true;return true}
 return false}
function populate(){if(POPULATED)return;POPULATED=true;let nc=RIG.couple?(K?2:3):0,nd=RIG.dogwalker?(K?1:2):0;WLK.forEach((w,i)=>{w.id=i;if(nc>0&&i%9===4){if(attachCouple(w,'couple'))nc--}else if(nd>0&&i%9===7){if(attachCouple(w,'dogwalker'))nd--}spawn(w,8,260)})}
/* ---------------------------------------------------------------- traffic awareness */
const TH={u:0,dx:0,dz:0,frz:false};
function threat(w,hw){TH.u=0;TH.dx=0;TH.dz=0;TH.frz=false;const p=w.g.position;let ox=-w.tz*(w.pl>=0?1:-1),oz=w.tx*(w.pl>=0?1:-1);
 for(const V of VL){const rx=p.x-V.x,rz=p.z-V.z;if(rx*rx+rz*rz>900||V.sp<=1)continue;const a=rx*V.fx+rz*V.fz,b=-rx*V.fz+rz*V.fx,ab=Math.abs(b);
  if(a<-V.hl-.5||a>V.hl+V.sp*2.6+2||ab>V.hw+1)continue;
  const ttc=a>V.hl?(a-V.hl)/V.sp:0;let u=cl(1-ttc/2.6,0,1);
  let sb=b>=0?1:-1;if(ab<.3)sb=(-V.fz*ox+V.fx*oz)>=0?1:-1;
  const need=(V.hw+.6-ab)/3.2;if(ttc<need*.8){TH.frz=true;u=Math.max(u,.9)}
  TH.dx+=-V.fz*sb*u;TH.dz+=V.fx*sb*u;if(u>TH.u)TH.u=u}
 const m=Math.hypot(TH.dx,TH.dz);if(m>1e-3){TH.dx/=m;TH.dz/=m}return TH}
function crossSafe(w,hw){const p=w.g.position,cs=w.cs,a=at(w.ri,cs.s),kx=a[0]-a[3]*cs.kerb,kz=a[1]+a[2]*cs.kerb,ex=cs.ex,ez=cs.ez,dist=Math.hypot(ex-kx,ez-kz),tc=dist/(w.sp*1.2)+.7;
 for(const V of VL){if(V.sp<1.2||V.pl&&V.sp<.6)continue;const dx=V.x-kx,dz=V.z-kz;if(dx*dx+dz*dz>3600)continue;
  for(let t=0;t<=tc;t+=.35){const f=Math.min(1,t/tc),px=kx+(ex-kx)*f,pz=kz+(ez-kz)*f,vx=V.x+V.mx*V.sp*t,vz=V.z+V.mz*V.sp*t,rx=px-vx,rz=pz-vz,aa=rx*V.fx+rz*V.fz,bb=-rx*V.fz+rz*V.fx;
   if(Math.abs(aa)<V.hl+1.3&&Math.abs(bb)<V.hw+1)return false}}
 return true}
function pathBlocked(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/1.2));for(let i=1;i<=n;i++){const f=i/n;if(blocked(x0+(x1-x0)*f,z0+(z1-z0)*f))return true}return false}
/* ---------------------------------------------------------------- steering + movement */
const fwd=(g)=>[Math.sin(g.rotation.y),Math.cos(g.rotation.y)];
function feel(p,dx,dz,rr){/* free direction near (dx,dz): tries straight, then +-40, +-80 degrees */
 const base=Math.atan2(dx,dz);for(const o of[0,.7,-.7,1.4,-1.4]){const a=base+o,sx=Math.sin(a),sz=Math.cos(a);if(!blocked(p.x+sx*rr,p.z+sz*rr)&&!blocked(p.x+sx*rr*.5,p.z+sz*rr*.5))return a}return null}
function escapeVeh(w){const p=w.g.position;
 for(let k=0;k<16;k++){const a=k*.4+rnd()*.3,r=1.6+k*.22,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(blocked(x,z))continue;let ok=true;
  for(const V of VL){if(V.pl)continue;const rx=x-V.x,rz=z-V.z,aa=rx*V.fx+rz*V.fz,bb=-rx*V.fz+rz*V.fx;if(Math.abs(aa)<V.hl+.4&&Math.abs(bb)<V.hw+.4){ok=false;break}}
  if(ok){p.x=x;p.z=z;w.inV=0;EV.escape++;return}}w.inV=0}
function move(w,dt,tx,tz,want,th,dodge){
 const g=w.g,p=g.position;let dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz);if(dd>.001){dx/=dd;dz/=dd}else{dx=dz=0;want=0}
 let ax=0,az=0,sl=want;
 for(const q of PLs){if(q===w)continue;const qp=q.g.position,ex=p.x-qp.x,ez=p.z-qp.z;if(Math.abs(ex)>1.5||Math.abs(ez)>1.5)continue;const r=Math.hypot(ex,ez);
  if(r<1.1&&r>.001){const k=(1.1-r)/1.1*1.8;ax+=ex/r*k-dz*k*.35;az+=ez/r*k+dx*k*.35}
  if(r<1.8){const fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y);if((-ex*fx-ez*fz)>0&&Math.abs(-ex*fz+ez*fx)<.6&&q.vs<sl)sl=Math.max(q.vs*1.05,.35)}}
 if(th&&th.u>0){ax+=th.dx*th.u*2.4;az+=th.dz*th.u*2.4}
 let vx=dx+ax,vz=dz+az;const vm=Math.hypot(vx,vz);if(vm>.001){vx/=vm;vz/=vm}else{vx=dx;vz=dz}
 if(sl>.2&&(vx||vz)){const a=feel(p,vx,vz,.9);if(a===null){sl=0;w.stuck+=dt*1.5}else{vx=Math.sin(a);vz=Math.cos(a)}}
 const ang=Math.atan2(vx,vz);let da=ang-g.rotation.y;while(da>PI)da-=TAU;while(da<-PI)da+=TAU;
 if(vx||vz)turnY(g,ang,dt,w.vs>2.5?8:6.5);
 const fac=sl<=0?1:Math.abs(da)<.5?1:Math.max(.15,1-(Math.abs(da)-.5)/1.1);
 w.vs+=(sl*fac-w.vs)*Math.min(1,dt*(sl>w.vs?3:7));if(w.vs<.03&&sl<=0)w.vs=0;
 const o0x=p.x,o0z=p.z,fx=Math.sin(g.rotation.y)*w.vs*dt,fz=Math.cos(g.rotation.y)*w.vs*dt;let nx=o0x+fx,nz=o0z+fz;
 if(w.vs>0){if(blocked(nx,nz)){if(!blocked(o0x+fx,o0z)){nz=o0z}else if(!blocked(o0x,o0z+fz)){nx=o0x}else{nx=o0x;nz=o0z;w.vs=0;w.stuck+=dt}}
  if(window.BPMEDX&&BPMEDX(o0x,o0z,nx,nz,.35)){nx=o0x;nz=o0z;w.vs=0;w.stuck+=dt}}
 p.x=nx;p.z=nz;
 /* never inside a (non-player) vehicle */
 for(let pass=0;pass<2;pass++)for(const V of VL){if(V.pl)continue;const rx=p.x-V.x,rz=p.z-V.z;if(rx*rx+rz*rz>64)continue;const a=rx*V.fx+rz*V.fz,b=-rx*V.fz+rz*V.fx,ha=V.hl+.25,hb=V.hw+.25;
  if(Math.abs(a)<ha&&Math.abs(b)<hb){const pa=ha-Math.abs(a),pb=hb-Math.abs(b);if(pa<pb){const s=a>=0?pa:-pa;p.x+=V.fx*s;p.z+=V.fz*s}else{const s=b>=0?pb:-pb;p.x+=-V.fz*s;p.z+=V.fx*s}EV.vehPush++}}
 let inside=false;for(const V of VL){if(V.pl)continue;const rx=p.x-V.x,rz=p.z-V.z;if(rx*rx+rz*rz>64)continue;const a=rx*V.fx+rz*V.fz,b=-rx*V.fz+rz*V.fx;if(Math.abs(a)<V.hl+.2&&Math.abs(b)<V.hw+.2){inside=true;break}}
 w.inV=inside?(w.inV||0)+dt:0;if(w.inV>1.1)escapeVeh(w);
 for(const q of PLs){if(q===w)continue;const qp=q.g.position,ex=p.x-qp.x,ez=p.z-qp.z;if(Math.abs(ex)>1.6||Math.abs(ez)>1.6)continue;const r=Math.hypot(ex,ez),md=(w.couple?.8:.28)+(q.couple?.8:.28);if(r<md&&r>.001){const k=(md-r)*.5;if(!blocked(p.x+ex/r*k,p.z+ez/r*k)){p.x+=ex/r*k;p.z+=ez/r*k}}}
 const moved=Math.hypot(p.x-o0x,p.z-o0z);if(want>.4&&moved<want*dt*.25)w.stuck+=dt;else w.stuck=Math.max(0,w.stuck-dt*2)}
/* ---------------------------------------------------------------- behaviour */
function farStep(w,dt){const c=CUM[w.ri],len=c[c.length-1];w.s+=w.dir*w.sp*dt;if(w.s<0){w.s=0;w.dir=1}else if(w.s>len){w.s=len;w.dir=-1}
 while(w.k>0&&c[w.k]>w.s)w.k--;while(w.k<c.length-2&&c[w.k+1]<w.s)w.k++;
 const a=at(w.ri,w.s),lat=w.sd*w.la;w.g.position.set(a[0]-a[3]*lat,0,a[1]+a[2]*lat);w.g.rotation.y=Math.atan2(a[2]*w.dir,a[3]*w.dir);w.pl=lat;w.st='walk';w.cs=null;w.vs=w.sp;w.farFlag=1}
function settle(w){/* far path point may be inside something: look for a clear spot on the same road */
 const a=at(w.ri,w.s),wd=RD[w.ri][0];for(let i=0;i<8;i++){const sd=i&1?1:-1,lat=sd*(i<2?w.la:laneLat(w,wd)),x=a[0]-a[3]*lat,z=a[1]+a[2]*lat;if(!blocked(x,z)){w.g.position.set(x,0,z);w.sd=sd;w.la=Math.abs(lat);return true}}return false}
function startCross(w,hw,len){const side=Math.sign(w.pl)||w.sd,tlO=-side*(hw+.9+rnd()*1.2),sx=cl(w.s+w.dir*(.8+rnd()*1.5),0,len),a=at(w.ri,sx),ex=a[0]-a[3]*tlO,ez=a[1]+a[2]*tlO,p=w.g.position;
 if(pathBlocked(p.x,p.z,ex,ez)||(window.BPMEDX&&BPMEDX(p.x,p.z,ex,ez,.5)))return false;
 w.st='cross';w.cs={ph:0,s:sx,tl:tlO,side,ex,ez,kerb:side*(hw+.35),t:0,safe:false,p0:0,wt:0};w.chk=0;return true}
function walk(w,dt){const g=w.g,p=g.position,dx=p.x-S.x,dz=p.z-S.z,d2=dx*dx+dz*dz;
 if(d2>300*300){if(spawn(w,130,260))EV.respawn++;return[p.x,p.z]}
 if(d2>FARSIM2){w.acc+=dt;if((frame+w.id)%4)return[p.x,p.z];farStep(w,w.acc);w.acc=0;return[p.x,p.z]}
 if(w.farFlag){w.farFlag=0;if(blocked(p.x,p.z)&&!settle(w))spawn(w,110,260)}
 if(d2>NEAR2){w.acc+=dt;if((frame+w.id)&1)return[p.x,p.z];dt=w.acc;w.acc=0}else w.acc=0;
 dt=Math.min(dt,.1);
 if(!proj(w)&&!reacquire(w)){spawn(w,110,260);return[p.x,p.z]}
 const hw=RD[w.ri][0]/2,c=CUM[w.ri],len=c[c.length-1],th=threat(w,hw),roadway=Math.abs(w.pl)<hw+.25;
 let want=w.sp,tx=p.x,tz=p.z;w.jt-=dt;
 if(w.hurry>0){w.hurry-=dt;want=w.hv}
 if(w.st==='idle'){want=0;w.tmr-=dt;if(th.u>.4||w.tmr<=0){w.st='walk';w.idleK=null;if(w.tmr<=0&&rnd()<.3){w.dir=-w.dir;EV.turn++}}}
 else if(w.st==='walk'){
  const LA=3.5+w.vs*.7,a=at(w.ri,cl(w.s+w.dir*LA,0,len)),tl=w.sd*w.la;tx=a[0]-a[3]*tl;tz=a[1]+a[2]*tl;
  const atEnd=(w.dir>0&&w.s>len-2.5)||(w.dir<0&&w.s<2.5);
  if(w.jt<=0){const vi=atEnd?(w.dir>0?c.length-1:0):(w.dir>0?w.k+1:w.k);
   if(Math.abs(c[vi]-w.s)<3){w.jt=3;const jl=JN[w.ri]&&JN[w.ri][vi];
    if(jl&&jl.length&&(atEnd||rnd()<.5)){const e=jl[Math.floor(rnd()*jl.length)],r2=e[0],v2=e[1],c2=CUM[r2];w.ri=r2;w.k=Math.min(v2,c2.length-2);w.s=c2[v2];w.dir=v2<=0?1:v2>=c2.length-1?-1:(rnd()<.5?1:-1);w.jt=5;EV.junction++;proj(w);w.sd=Math.sign(w.pl)||w.sd;w.lane=Math.abs(w.pl)<RD[w.ri][0]/2?1:0;w.la=Math.max(.8,Math.abs(w.pl));return[p.x,p.z]}}}
  if(atEnd&&w.jt<=0){w.dir=-w.dir;w.jt=3;EV.turn++}
  const off=Math.abs(w.pl)>hw-1.2;
  if(off&&rnd()<CFG.idle*dt){w.st='idle';w.tmr=2.5+rnd()*6.5;const r=rnd();w.idleK=r<.35?'phone':r<.7?'look':'idle';EV.idle++}
  else if(rnd()<CFG.hurry*dt&&!w.old&&!w.couple){w.hurry=3+rnd()*5;w.hv=3.2+rnd();EV.hurry++}
  else if(rnd()<CFG.turn*dt){w.dir=-w.dir;EV.turn++}
  else if(rnd()<CFG.cross*dt&&!roadway&&startCross(w,hw,len)){}
  if(th.u>.3&&w.lane===1){w.lane=0;w.la=laneLat(w,hw*2)}
  if(roadway){if(th.u>.25){want=Math.max(want,2.3+th.u*1.8);if(!w.dg){w.dg=1;EV.dodge++}}else{w.dg=0;if(th.u>0)want*=.6}}
  if(th.frz)want=0}
 else if(w.st==='cross'){const cs=w.cs;
  if(!cs||(cs.t+=dt)>45){w.st='walk';w.cs=null}
  else{const a=at(w.ri,cs.s),kx=a[0]-a[3]*cs.kerb,kz=a[1]+a[2]*cs.kerb;
   if(cs.ph===0){tx=kx;tz=kz;const atKerb=roadway||(Math.sign(w.pl)===cs.side&&Math.abs(w.pl)<=hw+.6);
    if(atKerb){w.chk-=dt;if(w.chk<=0){w.chk=.3;cs.safe=crossSafe(w,hw)}
     if(cs.safe){cs.ph=1;cs.p0=w.pl;w.idleK=null}else{want=0;w.idleK='look';cs.wt+=dt;if(!cs.w1){cs.w1=1;EV.wait++}if(cs.wt>14){w.st='walk';w.cs=null}}}}
   else if(cs.ph===1){tx=cs.ex;tz=cs.ez;want=w.sp*1.2;const prog=(w.pl-cs.p0)/((cs.tl-cs.p0)||1);
    if(th.u>.45){if(prog<.35&&!th.frz){cs.ph=2;EV.stepback++}else want=Math.max(want,3.4)}
    if(Math.sign(w.pl)===-cs.side&&Math.abs(w.pl)>hw+.4){w.st='walk';w.sd=-cs.side;w.lane=0;w.la=laneLat(w,hw*2);w.cs=null;EV.cross++}}
   else{tx=kx;tz=kz;want=3;if(Math.sign(w.pl)===cs.side&&Math.abs(w.pl)<=hw+.7){cs.ph=0;cs.safe=false;cs.wt=0}}}}
 move(w,dt,tx,tz,want,th);
 if(w.stuck>2.5){w.stuck=0;w.flips++;EV.stuck++;if(w.st==='cross'){w.st='walk';w.cs=null}w.dir=-w.dir;
  if(w.flips>3){w.flips=0;if(d2>45*45)spawn(w,110,260);else{w.lane^=1;w.la=laneLat(w,hw*2)}}}
 loco(w,w.vs);return[p.x,p.z]}
/* flee / chase / mob movement (called by the game's walkTick) */
function free(w,dt,tx,tz,maxSp,stop){const g=w.g,p=g.position,ex=tx-p.x,ez=tz-p.z,ed=Math.hypot(ex,ez)||1;
 const want=ed>stop?Math.min(maxSp,(ed-stop)*2.6+.4):0;w.vs=w.vs||0;w.vs+=(want-w.vs)*Math.min(1,dt*(want>w.vs?4.5:8));
 if(ed>.25){let a=Math.atan2(ex,ez);const f=feel(p,ex/ed,ez/ed,.9);if(f!==null)a=f;turnY(g,a,dt,w.vs>3?7:11)}
 const o0x=p.x,o0z=p.z,fx=Math.sin(g.rotation.y)*w.vs*dt,fz=Math.cos(g.rotation.y)*w.vs*dt;let nx=o0x+fx,nz=o0z+fz;
 if(blocked(nx,nz)){if(!blocked(nx,o0z))nz=o0z;else if(!blocked(o0x,nz))nx=o0x;else{nx=o0x;nz=o0z}}
 if(window.BPMEDX&&BPMEDX(o0x,o0z,nx,nz,.35)){nx=o0x;nz=o0z}
 p.x=nx;p.z=nz;if(w.vs<.12){w.idleK='idle';loco(w,0)}else loco(w,w.vs);return ed}
/* per-frame begin / end */
function begin(dt){frame++;vehicles(dt);PLs.length=0;
 for(const w of WLK)if(w.placed&&w.body){const dx=w.g.position.x-S.x,dz=w.g.position.z-S.z;if(dx*dx+dz*dz<NEAR2)PLs.push(w)}
 let n=0;for(const w of WLK){if(n>=2)break;if(!w.placed&&!w.hold&&spawn(w,110,260))n++}}
function end(dt){if(!gbuilt)buildGround();for(const w of WLK){if(!w.placed||!w.body)continue;const p=w.g.position,dx=p.x-S.x,dz=p.z-S.z,d2=dx*dx+dz*dz,B=w.body;
 if(d2>HIDE2){if(w.g.visible)w.g.visible=false;continue}if(!w.g.visible)w.g.visible=true;
 const lod=d2<LOD1_2?0:1;if(B.m1&&B.lod!==lod){B.m0.visible=lod===0;B.m1.visible=lod===1}B.lod=lod;
 {const g=w.g,gy=ground(p.x,p.z);B.gy=B.gy===undefined||Math.abs(gy-B.gy)>.4?gy:B.gy+(gy-B.gy)*.35;const lift=B.gy+.2*Math.abs(Math.sin(g.rotation.x))+.28*Math.abs(Math.sin(g.rotation.z));B.c.position.set(0,lift,0).applyQuaternion(qa.copy(g.quaternion).invert()).divide(g.scale)}
 B.acc+=dt;if(lod===0||(frame+w.id)%3===0){B.mixer.update(B.acc);B.acc=0}}}
function stats(){const o={placed:0,visible:0,walk:0,idle:0,cross:0,lod0:0,lod1:0,rigs:{}};for(const w of WLK){if(!w.placed)continue;o.placed++;if(w.g.visible){o.visible++;if(w.body&&w.body.lod===0)o.lod0++;else o.lod1++}o[w.st]=(o[w.st]||0)+1;const k=w.body?w.body.T.def.k:'?';o.rigs[k]=(o.rigs[k]||0)+1}return o}
window.PED={get ready(){return READY},spawn,walk,free,begin,end,act:(w,n)=>act(w,n,1),EV,stats,RIG,CFG,blocked,get VL(){return VL},proj,threat};
/* ---------------------------------------------------------------- load */
const GL=new THREE.GLTFLoader();
function done(){if(++loaded>=wanted){READY=Object.keys(RIG).length>0;if(READY)populate()}}
for(const def of DEFS)GL.load(def.url,gl=>{try{RIG[def.k]=prepTemplate(def,gl)}catch(e){console.warn('ped2 '+def.k,e)}done()},undefined,e=>{console.warn('ped2 load '+def.url);done()});
})();
