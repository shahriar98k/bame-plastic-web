/* bkrider.js — রাস্তার বাইকের আরোহী: আপলোড করা চরিত্রগুলো (হাড়সহ GLB) বাইকে বসানো হয়। হাত হ্যান্ডেলে, পা ফুটপেগে।
   পুরোনো কোডে-আঁকা ধড়-আরোহী আর নেই। চরিত্র যোগ/বাদ: নিচের LIST। */
(function(){
if(window.BPRIDER||typeof THREE==='undefined'||!THREE.GLTFLoader)return;
const OLD={s:['Spine','Chest'],head:'Head',a:['LArm','RArm'],o:['LFore','RFore'],h:['LHand','RHand'],u:['LUp','RUp'],l:['LLeg','RLeg'],f:['LFoot','RFoot']};
const MIX={s:['Spine','Spine1','Spine2'],head:'Head',a:['LeftArm','RightArm'],o:['LeftForeArm','RightForeArm'],h:['LeftHand','RightHand'],u:['LeftUpLeg','RightUpLeg'],l:['LeftLeg','RightLeg'],f:['LeftFoot','RightFoot']};
const LIST=[['polo','ped-gangster-v1',OLD],['shirt','ped-overweight-v1',OLD],['polo2','ped-punching-v1',OLD],['panjabi','ped-panjabi-v1',MIX],['shalwar','ped-shalwar-v1',OLD],['hoodie','ped-hoodie-v1',MIX],['office','ped-office-v1',OLD],['woman','ped-woman-v1',OLD],['saree','ped-saree2-v1',MIX],['sage','ped-sage-v1',OLD]];
const R={},V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),X=new THREE.Vector3(1,0,0);
function clone(src){const c=src.clone(true),a=[],b=[];src.traverse(o=>a.push(o));c.traverse(o=>b.push(o));
 a.forEach((o,i)=>{if(o.isSkinnedMesh)b[i].bind(new THREE.Skeleton(o.skeleton.bones.map(q=>b[a.indexOf(q)]),o.skeleton.boneInverses),o.bindMatrix)});return c}
function prep(gl){const sc0=gl.scene;sc0.traverse(o=>{if(!o.isMesh)return;if(o.name==='LOD1'){o.visible=false;return}
 const m=o.material;if(m&&m.map){m.map.encoding=THREE.LinearEncoding;m.map.needsUpdate=true}
 o.material=new THREE.MeshLambertMaterial({map:m&&m.map||null,color:m&&!m.map?m.color:0xffffff,skinning:!!o.isSkinnedMesh,side:THREE.DoubleSide,emissive:0x1c1c1c,alphaTest:m&&m.name==='hair'?.45:0});
 o.geometry.computeBoundingSphere();o.geometry.boundingSphere.radius*=1.8});return sc0}
function turn(b,q,w){/* বিশ্ব-স্থানাঙ্কে হাড় ঘোরানো */const bw=b.getWorldQuaternion(Q()).premultiply(q),pi=b.parent.getWorldQuaternion(Q()).invert();b.quaternion.copy(pi.multiply(bw));b.updateMatrixWorld(true)}
function ik(a,b,c,t,pole){a.updateMatrixWorld(true);const pa=a.getWorldPosition(V()),pb=b.getWorldPosition(V()),pc=c.getWorldPosition(V());
 const L1=pa.distanceTo(pb),L2=pb.distanceTo(pc),d=Math.min(Math.max(pa.distanceTo(t),Math.abs(L1-L2)+.01),L1+L2-.002),u=t.clone().sub(pa).normalize();
 const x=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(L1*L1-x*x,0)),pl=pole.clone();pl.addScaledVector(u,-pl.dot(u)).normalize();
 const mid=pa.clone().addScaledVector(u,x).addScaledVector(pl,h),end=pa.clone().addScaledVector(u,d);
 turn(a,Q().setFromUnitVectors(pb.sub(pa).normalize(),mid.sub(pa).normalize()));
 const nb=b.getWorldPosition(V()),nc=c.getWorldPosition(V());turn(b,Q().setFromUnitVectors(nc.sub(nb).normalize(),end.sub(nb).normalize()))}
/* P = {hipY,hipZ,lean,gx,gy,gz,feet:[[x,y,z],[x,y,z]]} ; বাইকের সামনে −Z */
function make(P,key){const keys=Object.keys(R);if(!keys.length)return null;
 const k=key&&R[key]?key:keys[Math.floor(Math.random()*keys.length)],T=R[k],N=T.N;
 const g=new THREE.Group(),turnG=new THREE.Group(),c=clone(T.src),B={};turnG.rotation.y=Math.PI;turnG.add(c);g.add(turnG);
 c.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh){o.userData.own=1;o.castShadow=true}});
 g.updateMatrixWorld(true);
 const hp=B.Hips.getWorldPosition(V()),hd=B[N.head].getWorldPosition(V()),ft=B[N.f[0]].getWorldPosition(V());
 const s=1.46/Math.max(.01,hd.y-ft.y);turnG.scale.setScalar(s);g.updateMatrixWorld(true);
 B.Hips.getWorldPosition(hp);turnG.position.set(-hp.x,P.hipY+.06-hp.y,P.hipZ-hp.z);g.updateMatrixWorld(true);
 const lean=Math.min(.95,P.lean*.9+.06),n=N.s.length;
 for(const nm of N.s)turn(B[nm],Q().setFromAxisAngle(X,-lean/n));
 turn(B[N.head],Q().setFromAxisAngle(X,lean*.7));
 for(let i=0;i<2;i++){const a=B[N.a[i]],u=B[N.u[i]];
  const sa=a.getWorldPosition(V()).x<0?-1:1,su=u.getWorldPosition(V()).x<0?-1:1;
  ik(a,B[N.o[i]],B[N.h[i]],V().set(sa*P.gx,P.gy+.01,P.gz+.05),V().set(sa*.7,-1,.25));
  const f=P.feet.find(q=>Math.sign(q[0])===su)||P.feet[i];
  ik(u,B[N.l[i]],B[N.f[i]],V().set(f[0],f[1]+.08,f[2]),V().set(su*.28,.25,-1))}
 g.userData.who=k;return g}
window.BPRIDER={make,ready:()=>Object.keys(R).length,keys:()=>Object.keys(R),all:LIST.map(a=>a[0])};
const L=new THREE.GLTFLoader();
LIST.forEach(([k,f,N],i)=>setTimeout(()=>L.load('models/'+f+'.glb',gl=>{try{R[k]={src:prep(gl),N}}catch(e){console.warn('rider',k,e)}},undefined,e=>console.warn('rider',k,e)),1200+i*250));
})();
