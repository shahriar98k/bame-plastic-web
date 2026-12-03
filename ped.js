/* 4 GLB characters mixed into the walking pedestrians. The hidden v6 body still runs all the
   animation (walk, run, punch, kick, knock-down); each frame its joint angles are copied onto the GLB skeleton. */
(function(){
if(window.__BPPED||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof WLK==='undefined')return;window.__BPPED=1;
/* out = how far the hanging arm stays away from the body, per character */
const KINDS=[{k:'gangster',out:.22},{k:'overweight',out:.28},{k:'punching',out:.22},{k:'muscular',out:.25}];
const EACH=5,FAR=130,LIST=[];window.BPPED=LIST;
const Q=()=>new THREE.Quaternion(),V=()=>new THREE.Vector3(),X=new THREE.Vector3(1,0,0),E=new THREE.Euler();
const NAMES=['Hips','Spine','Chest','Neck','Head','LArm','LFore','LHand','RArm','RFore','RHand','LUp','LLeg','LFoot','RUp','RLeg','RFoot'];
const PAR={Spine:'Hips',Chest:'Spine',Neck:'Chest',Head:'Neck',LArm:'Chest',LFore:'LArm',LHand:'LFore',RArm:'Chest',RFore:'RArm',RHand:'RFore',LUp:'Hips',LLeg:'LUp',LFoot:'LLeg',RUp:'Hips',RLeg:'RUp',RFoot:'RLeg'};
function setup(src,kind){src.updateMatrixWorld(true);const P={},RQ={};
 for(const n of NAMES){const b=src.getObjectByName(n);if(!b)throw new Error('bone '+n);P[n]=b.getWorldPosition(V());RQ[n]=b.getWorldQuaternion(Q())}
 const base={Hips:src.getObjectByName('Hips').position.clone(),PQ:src.getObjectByName('Hips').parent.getWorldQuaternion(Q())};
 /* rotations that bring the rest arms (T-pose or A-pose) down to the sides */
 const down={};for(const s of['L','R']){const x=s==='L'?1:-1,d=(a,b)=>P[b].clone().sub(P[a]).normalize();
  down[s+'Arm']=Q().setFromUnitVectors(d(s+'Arm',s+'Fore'),V().set(x*kind.out,-1,0).normalize());
  down[s+'Fore']=Q().setFromUnitVectors(d(s+'Fore',s+'Hand'),V().set(x*kind.out*.45,-1,.1).normalize())}
 src.traverse(o=>{if(o.isMesh){const m=o.material.map;if(m){m.encoding=THREE.LinearEncoding;m.needsUpdate=true}o.material=new THREE.MeshLambertMaterial({map:m,skinning:true,side:THREE.DoubleSide,emissive:0x1c1c1c});
  o.geometry.computeBoundingSphere();o.geometry.boundingSphere.radius*=1.25}});
 return{src,P,RQ,base,down}}
function clone(T){const c=T.src.clone(true),a=[],b=[];T.src.traverse(o=>a.push(o));c.traverse(o=>b.push(o));
 a.forEach((o,i)=>{if(o.isSkinnedMesh){const bones=o.skeleton.bones.map(q=>b[a.indexOf(q)]);b[i].bind(new THREE.Skeleton(bones,o.skeleton.boneInverses),o.bindMatrix)}});
 const bone={};for(const n of NAMES)bone[n]=c.getObjectByName(n);return{c,bone}}
function pose(p){const u=p.w.g.userData,T=p.T,D=p.D,B=p.bone,bp=u.bp,rx=bp.rotation.x,ry=bp.rotation.y,rz=bp.rotation.z;
 D.Hips.setFromEuler(E.set(0,ry*-.35,rz*.6));D.Spine.setFromEuler(E.set(rx*.55,ry*.35,rz*.5));D.Chest.setFromEuler(E.set(rx,ry,rz*.3));
 D.Neck.setFromEuler(E.set(rx*.6,ry*.5,0));D.Head.setFromEuler(E.set(rx*.3,ry*.2,0));
 /* v6 "R" limbs are at +x, which is the model's "L" side */
 for(const[s,t]of[['L','R'],['R','L']]){const hip=u['l'+t],knee=u['k'+t],sh=u['a'+t],el=u['e'+t];
  D[s+'Up'].copy(hip.quaternion);D[s+'Leg'].copy(hip.quaternion).multiply(knee.quaternion);
  const lx=hip.rotation.x,kx=knee.rotation.x,pitch=Math.max(-.22,Math.min(.5,lx*.55+(kx-.06)*.18));D[s+'Foot'].setFromAxisAngle(X,pitch);
  const a=p.q1.copy(D.Chest).multiply(sh.quaternion);D[s+'Arm'].copy(a).multiply(T.down[s+'Arm']);
  D[s+'Fore'].copy(a).multiply(el.quaternion).multiply(T.down[s+'Fore']);D[s+'Hand'].copy(D[s+'Fore'])}
 /* world turn -> bone local turn */
 for(const n of NAMES){const w=p.W[n].copy(D[n]).multiply(T.RQ[n]),pq=PAR[n]?p.W[PAR[n]]:T.base.PQ;B[n].quaternion.copy(pq).invert().multiply(w)}
 /* keep the lower foot on the ground */
 let low=1e9;for(const s of['L','R']){const a=p.v1.copy(T.P[s+'Up']).sub(T.P.Hips).applyQuaternion(D.Hips);
  a.add(p.v2.copy(T.P[s+'Leg']).sub(T.P[s+'Up']).applyQuaternion(D[s+'Up']));a.add(p.v2.copy(T.P[s+'Foot']).sub(T.P[s+'Leg']).applyQuaternion(D[s+'Leg']));
  low=Math.min(low,a.y+T.P.Hips.y-T.P[s+'Foot'].y)}
 B.Hips.position.copy(T.base.Hips);B.Hips.position.y-=low;
 /* when knocked down the body turns about the feet: raise it so it lies on the road, not in it */
 const g=p.w.g,lift=.2*Math.abs(Math.sin(g.rotation.x))+.28*Math.abs(Math.sin(g.rotation.z));p.c.position.set(0,lift,0).applyQuaternion(p.q1.copy(g.quaternion).invert())}
function attach(T,w){const{c,bone}=clone(T),old=w.g.children.slice();w.g.add(c);
 const p={w,T,c,bone,old,near:null,D:{},W:{},q1:Q(),v1:V(),v2:V()};for(const n of NAMES){p.D[n]=Q();p.W[n]=Q()}
 show(p,true);pose(p);LIST.push(p)}
function show(p,near){if(p.near===near)return;p.near=near;p.c.visible=near;for(const o of p.old)o.visible=!near}
function tick(){for(const p of LIST){const g=p.w.g;if(!g.visible)continue;const dx=g.position.x-S.x,dz=g.position.z-S.z,d=dx*dx+dz*dz,near=d<(p.near?(FAR+10)*(FAR+10):FAR*FAR);show(p,near);if(near)pose(p)}}
const walk=walkTick;walkTick=function(dt){walk(dt);tick()};
const men=WLK.filter(w=>!w.fem),L=new THREE.GLTFLoader();
KINDS.forEach((kind,i)=>L.load('models/ped-'+kind.k+'-v1.glb',gl=>{try{const T=setup(gl.scene,kind);for(let j=0;j<EACH;j++){const w=men[j*KINDS.length+i];if(w)attach(T,w)}}catch(e){console.warn('ped '+kind.k,e)}},undefined,e=>console.warn('ped '+kind.k,e)));
})();
