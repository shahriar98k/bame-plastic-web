/* bkrider.js — রাস্তার বাইকের আরোহী: আপলোড করা চরিত্রগুলো (হাড়সহ GLB) বাইকে বসানো হয়। হাত হ্যান্ডেলে, পা ফুটপেগে।
   পুরোনো কোডে-আঁকা ধড়-আরোহী আর নেই। চরিত্র যোগ/বাদ: নিচের LIST। */
(function(){
if(window.BPRIDER||typeof THREE==='undefined'||!THREE.GLTFLoader)return;
const OLD={s:['Spine','Chest'],head:'Head',a:['LArm','RArm'],o:['LFore','RFore'],h:['LHand','RHand'],u:['LUp','RUp'],l:['LLeg','RLeg'],f:['LFoot','RFoot']};
const MIX={s:['Spine','Spine1','Spine2'],head:'Head',a:['LeftArm','RightArm'],o:['LeftForeArm','RightForeArm'],h:['LeftHand','RightHand'],u:['LeftUpLeg','RightUpLeg'],l:['LeftLeg','RightLeg'],f:['LeftFoot','RightFoot']};
const MUS={s:['Spine','Chest'],head:'Head',a:['UpperArm_L','UpperArm_R'],o:['LowerArm_L','LowerArm_R'],h:['Hand_L','Hand_R'],u:['UpperLeg_L','UpperLeg_R'],l:['LowerLeg_L','LowerLeg_R'],f:['Foot_L','Foot_R']};
const LIST=[['polo','ped-gangster-v1',OLD],['shirt','ped-overweight-v1',OLD],['polo2','ped-punching-v1',OLD],['panjabi','ped-panjabi-v1',MIX],['shalwar','ped-shalwar-v1',OLD],['hoodie','ped-hoodie-v1',MIX],['office','ped-office-v1',OLD],['woman','ped-woman-v1',OLD],['saree','ped-saree2-v1',MIX],['sage','ped-sage-v1',OLD],['muscle','player-man-v1',MUS]];/* muscle = খেলোয়াড়ের চরিত্র: শুধু নিজের সাইকেলে, রাস্তায় নয় */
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
function pickKeys(){return Object.keys(R).filter(k=>k!=='muscle')}
function make(P,key){const keys=pickKeys();if(!keys.length)return null;
 const k=key&&R[key]?key:keys[Math.floor(Math.random()*keys.length)],T=R[k],N=T.N;
 const g=new THREE.Group(),turnG=new THREE.Group(),c=clone(T.src),B={};turnG.rotation.y=Math.PI;turnG.add(c);g.add(turnG);
 c.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh){o.userData.own=1;o.castShadow=true}});
 g.updateMatrixWorld(true);
 const hp=B.Hips.getWorldPosition(V()),hd=B[N.head].getWorldPosition(V()),ft=B[N.f[0]].getWorldPosition(V());
 const s=1.46/Math.max(.01,hd.y-ft.y);turnG.scale.setScalar(s);g.updateMatrixWorld(true);
 B.Hips.getWorldPosition(hp);turnG.position.set(-hp.x,P.hipY+.06-hp.y,P.hipZ-hp.z);g.updateMatrixWorld(true);
 const legRest=[0,1].map(i=>[N.u[i],N.l[i]].map(nm=>[B[nm],B[nm].quaternion.clone()]));
 const lean=Math.min(.95,P.lean*.9+.06),n=N.s.length;
 for(const nm of N.s)turn(B[nm],Q().setFromAxisAngle(X,-lean/n));
 turn(B[N.head],Q().setFromAxisAngle(X,lean*.7));
 for(let i=0;i<2;i++){const a=B[N.a[i]],u=B[N.u[i]];
  const sa=a.getWorldPosition(V()).x<0?-1:1,su=u.getWorldPosition(V()).x<0?-1:1;
  ik(a,B[N.o[i]],B[N.h[i]],V().set(sa*P.gx,P.gy+.01,P.gz+.05),V().set(sa*.7,-1,.25));
  const f=P.feet.find(q=>Math.sign(q[0])===su)||P.feet[i];
  ik(u,B[N.l[i]],B[N.f[i]],V().set(f[0],f[1]+.08,f[2]),V().set(su*.28,.25,-1))}
 g.userData.who=k;g.userData.legs=[0,1].map(i=>({u:B[N.u[i]],l:B[N.l[i]],f:B[N.f[i]],rest:legRest[i],side:B[N.u[i]].getWorldPosition(V()).x<0?-1:1}));return g}
/* সাইকেল চালানো: প্রতি ফ্রেমে পা দুটো প্যাডেলে (বিশ্ব-স্থানাঙ্ক) */
function pedal(g,pR,pL){g.updateMatrixWorld(true);const q=g.getWorldQuaternion(Q());
 for(const L of g.userData.legs){for(const[b,r]of L.rest)b.quaternion.copy(r);L.u.updateMatrixWorld(true);
  const t=(L.side>0?pR:pL).getWorldPosition(V());t.y+=.1;ik(L.u,L.l,L.f,t,V().set(L.side*.12,.25,-1).applyQuaternion(q))}}
/* বাইকের যাত্রী: পা মাটিতে, সামনে +Z (game1-এর মানুষের মতো)। stand / walk(ph) / blend(0..1 = বসা) */
function actor(key){const keys=pickKeys();if(!keys.length)return null;
 const k=key&&R[key]?key:keys[Math.floor(Math.random()*keys.length)],T=R[k],N=T.N;
 const g=new THREE.Group(),w=new THREE.Group(),c=clone(T.src),B={},bones=[];w.add(c);g.add(w);
 c.traverse(o=>{if(o.isBone){B[o.name]=o;bones.push(o)}if(o.isMesh){o.userData.own=1;o.castShadow=true;o.frustumCulled=false}});
 g.updateMatrixWorld(true);
 const hp=B.Hips.getWorldPosition(V()),hd=B[N.head].getWorldPosition(V()),ft=B[N.f[0]].getWorldPosition(V()),s=1.46/Math.max(.01,hd.y-ft.y);
 w.scale.setScalar(s);g.updateMatrixWorld(true);B.Hips.getWorldPosition(hp);B[N.f[0]].getWorldPosition(ft);
 w.position.set(-hp.x,.08-ft.y,-hp.z);g.updateMatrixWorld(true);
 const rest=bones.map(b=>b.quaternion.clone()),side=[0,1].map(i=>B[N.a[i]].getWorldPosition(V()).x<0?-1:1);
 for(let i=0;i<2;i++){const a=B[N.a[i]],d=B[N.h[i]].getWorldPosition(V()).sub(a.getWorldPosition(V())).normalize();turn(a,Q().setFromUnitVectors(d,V().set(side[i]*.16,-1,.02).normalize()))}
 const stand=bones.map(b=>b.quaternion.clone()),sy=w.position.y;
 /* হাঁটার জন্য প্রতিটি হাড়ের পাশাপাশি-অক্ষ (স্থানীয়) */
 const ax=nm=>V().set(1,0,0).applyQuaternion(B[nm].getWorldQuaternion(Q()).invert());
 const W=[0,1].map(i=>({u:[B[N.u[i]],ax(N.u[i])],l:[B[N.l[i]],ax(N.l[i])],a:[B[N.a[i]],ax(N.a[i])]}));
 /* বসা: কোমর y=.92-এ, হাত চালকের কোমরে, পা পেছনের ফুটপেগে */
 bones.forEach((b,i)=>b.quaternion.copy(rest[i]));g.updateMatrixWorld(true);
 B.Hips.getWorldPosition(hp);const ty=w.position.y+.92-hp.y;w.position.y=ty;g.updateMatrixWorld(true);
 for(const nm of N.s)turn(B[nm],Q().setFromAxisAngle(X,.14/N.s.length));
 for(let i=0;i<2;i++){const su=B[N.u[i]].getWorldPosition(V()).x<0?-1:1;
  ik(B[N.a[i]],B[N.o[i]],B[N.h[i]],V().set(side[i]*.15,1.1,.3),V().set(side[i],-.6,-.3));
  ik(B[N.u[i]],B[N.l[i]],B[N.f[i]],V().set(su*.23,.45,.2),V().set(su*.4,.3,1))}
 const sit=bones.map(b=>b.quaternion.clone());
 const set=(k2)=>{bones.forEach((b,i)=>b.quaternion.copy(stand[i]).slerp(sit[i],k2));w.position.y=sy+(ty-sy)*k2};
 const rot=(p,a)=>p[0].quaternion.multiply(Q().setFromAxisAngle(p[1],a));
 g.userData={bpa:1,who:k,own:0,blend:k2=>set(Math.max(0,Math.min(1,k2))),
  walk:ph=>{set(0);W.forEach((m,i)=>{const t=ph+i*Math.PI,sn=Math.sin(t);rot(m.u,-.42*sn);rot(m.l,.08+.8*Math.pow(Math.max(0,Math.cos(t)),1.2));rot(m.a,.3*sn)})}};
 set(0);return g}
window.BPRIDER={make,pedal,actor,ready:()=>Object.keys(R).length,keys:()=>Object.keys(R),all:LIST.map(a=>a[0])};
const L=new THREE.GLTFLoader();
LIST.forEach(([k,f,N],i)=>setTimeout(()=>L.load('models/'+f+'.glb',gl=>{try{R[k]={src:prep(gl),N}}catch(e){console.warn('rider',k,e)}},undefined,e=>console.warn('rider',k,e)),1200+i*250));
})();
