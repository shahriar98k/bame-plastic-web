/* characters standing by the road near the start, playing the motion that came inside their own files:
   the punching-bag man shadow-boxes, the saree woman looks around, the office woman folds her arms and rests hands on hips, the striped-shirt man stands with a hand on his hip,
   the green-dress woman shifts her weight and looks around. Can be knocked down. */
(function(){
if(window.__BPSTAND||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof pedLaunch==='undefined')return;window.__BPSTAND=1;
const KINDS=[{k:'punching',d:16,side:-1},{k:'overweight',d:24,side:1},{k:'saree',d:20,side:-1,fem:true},{k:'office',d:30,side:1,fem:true},{k:'sage',d:34,side:-1,fem:true,idle:true}],LIST=[];window.BPSTAND=LIST;
const X=new THREE.Vector3(1,0,0),UP=new THREE.Vector3(0,1,0),Q=new THREE.Quaternion();
const close=(list,x,z,r)=>!!list&&list.some(c=>Math.hypot((c.x!==undefined?c.x:c[0])-x,(c.z!==undefined?c.z:c[1])-z)<r);
/* top surface under a point (footpath is about .22 high, asphalt under .1) */
let MS=null;const RC=new THREE.Raycaster(),DOWN=new THREE.Vector3(0,-1,0),O=new THREE.Vector3();
function ground(x,z){if(!MS){MS=[];sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.visible)MS.push(o)})}
 RC.set(O.set(x,.6,z),DOWN);RC.far=.7;const h=RC.intersectObjects(MS,false);return h.length?h[0].point.y:0}
/* free raised footpath point about d metres ahead of the start, on the wanted side; faces the road */
function spot(d,side){const px=S.x+Math.sin(S.h)*d,pz=S.z-Math.cos(S.h)*d,rx=Math.cos(S.h),rz=Math.sin(S.h),C=[];
 RD.forEach((rd,ri)=>{const w=rd[0],p=rd[1];if(w<6)return;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L=Math.hypot(dx,dz);if(!L)continue;
  for(let s=0;s<=L;s+=3){const cx=ax+dx*s/L,cz=az+dz*s/L;if(Math.hypot(cx-px,cz-pz)>45)continue;
   for(const sd of[1,-1]){const o=w/2+1.2,x=cx-dz/L*o*sd,z=cz+dx/L*o*sd;
    if(hit(x,z)||hit(x+.7,z)||hit(x-.7,z)||hit(x,z+.7)||hit(x,z-.7)||onRoad(x,z,ri,.8)||close(typeof CARTS!=='undefined'&&CARTS,x,z,2.2)||close(typeof OBS!=='undefined'&&OBS,x,z,1.5)||LIST.some(q=>Math.hypot(q.hx-x,q.hz-z)<4))continue;
    C.push({score:Math.hypot(x-px,z-pz)+(((x-S.x)*rx+(z-S.z)*rz)*side>0?0:8),x,z,ry:Math.atan2(cx-x,cz-z)})}}}});
 C.sort((a,b)=>a.score-b.score);
 for(const c of C.slice(0,120)){const y=ground(c.x,c.z);if(y<.15)continue;
  if([[.6,0],[-.6,0],[0,.6],[0,-.6]].every(q=>Math.abs(ground(c.x+q[0],c.z+q[1])-y)<.04)){c.y=y;return c}}
 return null}
function add(kind,gl){const at_=spot(kind.d,kind.side);if(!at_)return;const m=gl.scene,mixer=new THREE.AnimationMixer(m),clip=gl.animations[0];if(clip){mixer.clipAction(clip).play();mixer.update(0)}
 m.updateMatrixWorld(true);const box=new THREE.Box3(),v=new THREE.Vector3();let spine=null;
 const J={};m.traverse(o=>{if(o.isBone){J[o.name]=o;box.expandByPoint(o.getWorldPosition(v));if(!spine&&/Spine1/.test(o.name))spine=o}
  if(o.isMesh){const sk=!!o.isSkinnedMesh,t=o.material.map,hair=o.material.name==='hair';if(t){t.encoding=THREE.LinearEncoding;t.needsUpdate=true}o.material=new THREE.MeshLambertMaterial({map:t,skinning:sk,side:THREE.DoubleSide,emissive:0x1c1c1c,alphaTest:hair?.45:0});o.frustumCulled=false}});
 if(box.isEmpty())box.setFromObject(m);
 /* the 17-bone model is already life size with its soles at zero */
 const k=kind.idle?1:1.75/(box.max.y-box.min.y),c=kind.idle?new THREE.Vector3():box.getCenter(new THREE.Vector3());if(kind.idle)box.min.y=0;const body=new THREE.Group(),g=new THREE.Group();
 body.add(m);body.scale.setScalar(k);body.position.set(-c.x*k,-box.min.y*k+.02,-c.z*k);
 const lift=new THREE.Group();lift.add(body);g.add(lift);g.rotation.order='YXZ';MS=null;const hy=at_.y;g.position.set(at_.x,hy,at_.z);g.rotation.y=at_.ry;sc.add(g);
 const still=!kind.idle&&(!clip||clip.duration<.1);let head=null;if(still)m.traverse(o=>{if(!head&&o.isBone&&/^Head(_\d+)?$/.test(o.name))head=o});
 LIST.push({kind:kind.k,idle:kind.idle?J:null,head,hb:head?head.quaternion.clone():null,g,lift,mixer,still,spine:still?spine:null,base:still&&spine?spine.quaternion.clone():null,t:0,cd:0,hx:at_.x,hz:at_.z,hy,ry:at_.ry,cr:null,hold:0,ri:0,s:0,sd:1,dir:1,o:2,fem:!!kind.fem,placed:true})}
function home(w){w.cr=null;w.hold=0;w.g.position.set(w.hx,w.hy,w.hz);w.g.rotation.set(0,w.ry,0)}
/* natural waiting: weight from one leg to the other, breathing, looking around, loose arms */
function idle(J,t){const s=Math.sin,a=s(t*.45)*.035,look=s(t*.31)*s(t*.17+1);
 J.Hips.rotation.set(0,s(t*.23)*.05,a);J.LUp.rotation.z=J.RUp.rotation.z=-a;J.Spine.rotation.set(s(t*1.7)*.008,0,-a*.7);J.Chest.rotation.set(s(t*1.7)*.016,s(t*.29)*.05,0);
 J.Neck.rotation.set(0,look*.2,0);J.Head.rotation.set(s(t*.53)*.05,look*.4,s(t*.21)*.04);
 J.LArm.rotation.set(s(t*.61)*.05,0,a*.3);J.RArm.rotation.set(s(t*.47+2)*.05,0,a*.3);J.LFore.rotation.x=-.09-s(t*.37)*.07;J.RFore.rotation.x=-.09-s(t*.33+1)*.07}
function tick(dt){for(const w of LIST){const g=w.g;w.cd-=dt;
 if(w.cr){pedFlight(w,dt);if(!w.cr)home(w)}
 else if(w.hold>0){const H=2.6,t=w.hold;w.hold-=dt;g.rotation.z=t>H-.35?1.45*(1-(t-(H-.35))/.35):t<.6?1.45*(t/.6):1.45;if(w.hold<=0){g.rotation.z=0;g.position.y=w.hy}}
 const down=w.cr||w.hold>0,dx=g.position.x-S.x,dz=g.position.z-S.z;
 g.visible=dx*dx+dz*dz<170*170;
 /* knocked down: raise the body so it lies on the road, not in it */
 w.lift.position.set(0,.2*Math.abs(Math.sin(g.rotation.x))+.28*Math.abs(Math.sin(g.rotation.z)),0).applyQuaternion(Q.copy(g.quaternion).invert());
 if(down||!g.visible)continue;
 if(w.idle){w.t+=dt;idle(w.idle,w.t);}
 if(!w.still&&!w.idle)w.mixer.update(dt);else if(w.spine){w.t+=dt;w.spine.quaternion.copy(w.base).multiply(Q.setFromAxisAngle(X,Math.sin(w.t*1.7)*.014));if(w.head)w.head.quaternion.copy(w.hb).multiply(Q.setFromAxisAngle(UP,Math.sin(w.t*.37)*Math.sin(w.t*.13+1)*.6))}
 if(w.cd<=0&&G.started&&Math.abs(S.vf)>1){const lat=dx*Math.cos(S.h)+dz*Math.sin(S.h),lon=dx*Math.sin(S.h)-dz*Math.cos(S.h);
  if(Math.abs(lat)<PV.hw+.26&&Math.abs(lon)<PV.ol+.28){const spd=Math.abs(S.vf),x=g.position.x,z=g.position.z;
   if(LNCH[PKIND]&&spd>=LNCH_MIN)pedLaunch(w,spd,x,z);else w.hold=2.6;
   w.cd=3;S.vf*=.6;pedSnd(w.fem);crime(50000,'🚶 পথচারীকে ধাক্কা! ছিটকে পড়ল','ped');panic(x,z)}}}}
const walk=walkTick;walkTick=function(dt){walk(dt);tick(dt)};
const L=new THREE.GLTFLoader();
KINDS.forEach(kind=>L.load('models/ped-'+kind.k+(kind.idle?'-v1.glb':'-stand-v1.glb'),gl=>{try{add(kind,gl)}catch(e){console.warn('stand '+kind.k,e)}},undefined,e=>console.warn('stand '+kind.k,e)));
})();
