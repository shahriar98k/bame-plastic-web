/* kstreet.js — রাস্তা, বাতি, গাছ। game1.js ও kcity.js-এর পরে চলে।
   • দুই মানচিত্রেই: ৪ ধরনের ল্যাম্প-পোস্ট রাস্তার ধারে (ফুটপাতে), রাস্তার মাঝখানে নয়।
   • শুধু কাপ্তাই: নতুন GLB গাছ — রাস্তার পাশে ও খোলা মাঠে প্রচুর (রাস্তার মাঝে একটিও নয়; পুরোনো গাছ বন্ধ);
     american_road-এর রেখাসহ রাস্তা (মোড়ে ছাঁটা + মোড়ের প্যাচ), বাঁধ-সড়কে গার্ডরেল, স্পিলওয়ে-ডেক (spill.glb)।
   মডেল/টেক্সচার: লেখক Shahriar Kamal (README দেখুন)। */
(function(){
if(window.__KST||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof sc==='undefined'||typeof D==='undefined'||typeof RD==='undefined'||typeof ASG==='undefined')return;
window.__KST=1;
try{if(localStorage.getItem('bp_nokst')){window.KSTREET_OFF=1;return}}catch(e){}
const KM=!!window.KMODE,S=window.KSTREET={chunks:[],R:KM?340:300,n:{},t:{}};let _t0=performance.now();const tick=n=>{const t=performance.now();S.t[n]=Math.round(t-_t0);_t0=t};
const ld=new THREE.GLTFLoader(),tl=new THREE.TextureLoader(),cache={};
function load(f,cb){const c=cache[f];if(c&&c.done)return cb(c.g);if(c){c.q.push(cb);return}cache[f]={q:[cb],done:0};
 ld.load('models/'+f+'.glb',g=>{const e=cache[f];g.scene.traverse(m=>{if(m.isMesh&&m.geometry&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals()});e.g=g.scene;e.done=1;e.q.forEach(x=>x(e.g))},undefined,er=>console.warn('kstreet: লোড হয়নি',f,er))}
let seed=20261211;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const core=(x,z)=>!KM||(Math.abs(x)<=3600&&Math.abs(z)<=3200);
const water=(x,z)=>KM&&typeof kWater==='function'&&kWater(x,z);
function inPoly(x,z,p){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c}return c}
function polyDist(x,z,p){if(inPoly(x,z,p))return 0;let b=1e9;for(let i=0;i<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[(i+2)%p.length],bz=p[(i+3)%p.length],dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2));b=Math.min(b,Math.hypot(x-ax-dx*t,z-az-dz*t))}return b}
/* রাস্তার কিনারা থেকে দূরত্ব (প্রস্থের অর্ধেক বাদ); ex = এই রাস্তা বাদ */
function edge(x,z,ex){let b=1e9;const cx=Math.floor(x/60),cz=Math.floor(z/60);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=ASG.get((cx+a)+','+(cz+c));if(!l)continue;for(const e of l){if(e[0]===ex)continue;const r=RD[e[0]],p=r[1],i=e[1],ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2)),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-r[0]/2;if(d<b)b=d}}return b}
const NG=new Map();((window.KROADS&&KROADS.nodes)||[]).forEach(n=>{const k=Math.floor(n.x/20)+','+Math.floor(n.z/20);let l=NG.get(k);if(!l){l=[];NG.set(k,l)}l.push(n)});
const nodeNear=(x,z,r)=>{const cx=Math.floor(x/20),cz=Math.floor(z/20),m=Math.ceil(r/20);for(let a=-m;a<=m;a++)for(let b=-m;b<=m;b++){const l=NG.get((cx+a)+','+(cz+b));if(l)for(const n of l)if(Math.hypot(n.x-x,n.z-z)<r)return true}return false};
/* ---- একসাথে আঁকা (InstancedMesh), এলাকাভাগ, দূরে লুকানো ---- */
const T4=new THREE.Matrix4(),Pv=new THREE.Vector3(),Qq=new THREE.Quaternion(),Sv=new THREE.Vector3(),Yv=new THREE.Vector3(0,1,0),Cc=new THREE.Color();
function place(file,list,cell,Rv){if(!list.length)return;load(file,src=>{const cells={};list.forEach(it=>{const k=Math.floor(it.x/cell)+','+Math.floor(it.z/cell);(cells[k]=cells[k]||[]).push(it)});
 src.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(src.matrixWorld).invert();
 src.traverse(m=>{if(!m.isMesh)return;const rel=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),so=m.material,mat=new THREE.MeshLambertMaterial({vertexColors:!!so.vertexColors,map:so.map||null,side:THREE.DoubleSide});if(mat.map)mat.map.encoding=THREE.LinearEncoding;
  for(const k in cells){const L=cells[k],im=new THREE.InstancedMesh(m.geometry,mat,L.length);let sx=0,sz=0;
   L.forEach((it,i)=>{Pv.set(it.x,0,it.z);Qq.setFromAxisAngle(Yv,it.yaw);Sv.set(it.s,it.s*(it.sy||1),it.s);T4.compose(Pv,Qq,Sv).multiply(rel);im.setMatrixAt(i,T4);Cc.setRGB(it.c[0],it.c[1],it.c[2]);im.setColorAt(i,Cc);sx+=it.x;sz+=it.z});
   const cx=sx/L.length,cz=sz/L.length;let rad=0;L.forEach(it=>{rad=Math.max(rad,Math.hypot(it.x-cx,it.z-cz))});
   im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;im.userData.cx=cx;im.userData.cz=cz;im.userData.rad=rad+20;im.userData.R=Rv||S.R;sc.add(im);S.chunks.push(im)}})})}
let fr=0;function cull(){const p=cam.position;let n=0;for(const m of S.chunks){const v=Math.hypot(m.userData.cx-p.x,m.userData.cz-p.z)<m.userData.R+m.userData.rad;if(m.visible!==v)m.visible=v;if(v)n++}S.vis=n}
S.cull=cull;const prevHook=window.BPBUSTCAM;window.BPBUSTCAM=function(dt){if((fr++%6)===0)cull();return prevHook?prevHook.apply(this,arguments):undefined};
/* ================= ল্যাম্প-পোস্ট (দুই মানচিত্র) ================= */
{const LK=['kc-lamp1-v1','kc-lamp2-v1','kc-lamp3-v1','kc-lamp4-v1'],per=[[],[],[],[]];let total=0;const CAP=16000;
 D.r.forEach((r,ri)=>{const w=r[0],p=r[1];if(w<3.5||p.length<4||total>=CAP)return;const sp=w>=9?34:44;let acc=sp*(.3+.5*rnd()),side=rnd()<.5?1:-1;const kind=ri%4;
  for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.01)continue;const tx=(bx-ax)/L,tz=(bz-az)/L,nx=-tz,nz=tx;
   while(acc<=L){const x=ax+tx*acc+nx*side*(w/2+1.15),z=az+tz*acc+nz*side*(w/2+1.15);
    if(core(x,z)&&edge(x,z,ri)>.4&&!(typeof hit==='function'&&hit(x,z))&&!water(x,z)&&!nodeNear(x,z,7)){per[kind].push({x,z,yaw:Math.atan2(-nx*side,-nz*side),s:1,c:[1,1,1]});total++}
    side=-side;acc+=sp}
   acc-=L}});
 LK.forEach((f,k)=>place(f,per[k],200,220));S.n.lamps=total;S.lampSamples=per.map(a=>a[Math.floor(a.length/2)]);tick('lamps')}
if(!KM){console.log('kstreet: ল্যাম্প',S.n.lamps,JSON.stringify(S.t));return}
/* ================= গাছ (শুধু কাপ্তাই) ================= */
{const TK=['kc-tree1-v1','kc-tree2-v1','kc-tree3-v1','kc-tree4-v1','kc-tree5-v1','kc-tree6-v1','kc-tree7-v1','kc-tree8-v1'],per=TK.map(()=>[]);
 const WT=[.17,.09,.11,.12,.14,.12,.08,.17],SC=[[.8,1.3],[.75,1.1],[.7,1.1],[.8,1.3],[.8,1.3],[.35,.55],[.6,.9],[.85,1.3]];let total=0;
 const dam=KAP.dam||[],spl=KAP.spl||[];
 const ok=(x,z)=>core(x,z)&&edge(x,z,-1)>4.2&&!hit(x,z)&&!water(x,z)&&polyDist(x,z,dam)>3&&polyDist(x,z,spl)>3;
 const add=(x,z)=>{let u=rnd(),k=0;for(;k<7;k++){u-=WT[k];if(u<0)break}const sr=SC[k],s=sr[0]+rnd()*(sr[1]-sr[0]),v=.82+rnd()*.34;per[k].push({x,z,yaw:rnd()*6.283,s,sy:.9+rnd()*.25,c:[v,v*(.96+rnd()*.08),v*(.9+rnd()*.1)]});total++};
 /* রাস্তার পাশে */
 D.r.forEach((r,ri)=>{const w=r[0],p=r[1];if(w<4||p.length<4)return;let acc=rnd()*14;
  for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.01)continue;const tx=(bx-ax)/L,tz=(bz-az)/L,nx=-tz,nz=tx;
   while(acc<=L){const sd=rnd()<.5?-1:1,o=w/2+4.4+rnd()*3.5,x=ax+tx*acc+nx*sd*o,z=az+tz*acc+nz*sd*o;if(ok(x,z))add(x,z);acc+=13+rnd()*11}
   acc-=L}});
 const roadside=total;
 /* খোলা মাঠে */
 for(let x=-3600;x<3600;x+=26)for(let z=-3200;z<3200;z+=26){if(rnd()>.66)continue;const px=x+rnd()*26,pz=z+rnd()*26;if(ok(px,pz))add(px,pz)}
 tick('trees_pre');TK.forEach((f,k)=>place(f,per[k],300));S.n.trees=total;S.n.roadside=roadside;tick('trees')}
/* ================= রাস্তা: রেখাসহ টেক্সচার, মোড়ে ছাঁটা, মোড়ের প্যাচ ================= */
{const nodes=(window.KROADS&&KROADS.nodes)||[],trim={};nodes.forEach(n=>{const t=trim[n.ri]||(trim[n.ri]={s:0,e:0}),v=n.tw/2+.7;if(n.end)t.e=Math.max(t.e,v);else t.s=Math.max(t.s,v)});
 const tex=(f,rep)=>{const t=tl.load('models/tex/'+f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const lines=tex('am_RoadLines.jpg'),asph=tex('asphalt.jpg');
 const pos=[],uv=[];const TILE=14;let nr=0;
 D.r.forEach((r,ri)=>{const w=r[0],p0=r[1];if(w<6||p0.length<4||!core(p0[0],p0[1]))return;
  const n=p0.length/2,cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(p0[2*i]-p0[2*i-2],p0[2*i+1]-p0[2*i-1]));const Lt=cum[n-1],t=trim[ri]||{s:0,e:0};if(Lt<t.s+t.e+2)return;
  const at=s=>{let i=1;while(i<n-1&&cum[i]<s)i++;const a=cum[i-1],b=cum[i],f=b>a?(s-a)/(b-a):0;return[p0[2*i-2]+(p0[2*i]-p0[2*i-2])*f,p0[2*i-1]+(p0[2*i+1]-p0[2*i-1])*f,s]};
  const pts=[at(t.s)];for(let i=1;i<n-1;i++)if(cum[i]>t.s+.5&&cum[i]<Lt-t.e-.5)pts.push([p0[2*i],p0[2*i+1],cum[i]]);pts.push(at(Lt-t.e));
  const m=pts.length;if(m<2)return;const nm=[];
  for(let i=0;i<m;i++){let ax=0,az=0;if(i>0){const dx=pts[i][0]-pts[i-1][0],dz=pts[i][1]-pts[i-1][1],l=Math.hypot(dx,dz)||1;ax+=-dz/l;az+=dx/l}if(i<m-1){const dx=pts[i+1][0]-pts[i][0],dz=pts[i+1][1]-pts[i][1],l=Math.hypot(dx,dz)||1;ax+=-dz/l;az+=dx/l}const l=Math.hypot(ax,az)||1;ax/=l;az/=l;
   let dp=1;if(i>0&&i<m-1){const dx0=pts[i][0]-pts[i-1][0],dz0=pts[i][1]-pts[i-1][1],l0=Math.hypot(dx0,dz0)||1,dx1=pts[i+1][0]-pts[i][0],dz1=pts[i+1][1]-pts[i][1],l1=Math.hypot(dx1,dz1)||1;dp=Math.max(.65,(dx0*dx1+dz0*dz1)/(l0*l1))}nm.push([ax/dp,az/dp])}
  for(let i=0;i<m-1;i++){const A=pts[i],B=pts[i+1],na=nm[i],nb=nm[i+1],h=w/2,v0=A[2]/TILE,v1=B[2]/TILE;
   const aL=[A[0]-na[0]*h,A[1]-na[1]*h],aR=[A[0]+na[0]*h,A[1]+na[1]*h],bL=[B[0]-nb[0]*h,B[1]-nb[1]*h],bR=[B[0]+nb[0]*h,B[1]+nb[1]*h],Y=.068;
   pos.push(aL[0],Y,aL[1],aR[0],Y,aR[1],bL[0],Y,bL[1],aR[0],Y,aR[1],bR[0],Y,bR[1],bL[0],Y,bL[1]);uv.push(0,v0,1,v0,0,v1,1,v0,1,v1,0,v1)}nr++});
 if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:lines,color:0xbfbfbf,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.renderOrder=2;sc.add(m)}
 /* মোড়ের প্যাচ */
 const dp=[],du=[];let nd=0;nodes.forEach(n=>{const R=Math.max(n.w,n.tw)/2+.35;if(Math.max(n.w,n.tw)<5)return;const Y=.062,K=18;for(let i=0;i<K;i++){const a0=i/K*6.2832,a1=(i+1)/K*6.2832;dp.push(n.x,Y,n.z,n.x+Math.cos(a0)*R,Y,n.z+Math.sin(a0)*R,n.x+Math.cos(a1)*R,Y,n.z+Math.sin(a1)*R);du.push(.5,.5,.5+Math.cos(a0)*.5,.5+Math.sin(a0)*.5,.5+Math.cos(a1)*.5,.5+Math.sin(a1)*.5)}nd++});
 if(dp.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(du,2));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:asph,color:0x808080,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.renderOrder=1;sc.add(m)}
 S.n.ribbonRoads=nr;S.n.discs=nd;tick('roads')}
/* ================= কাপ্তাই বাঁধ-সড়ক: গার্ডরেল + স্পিলওয়ে ডেক ================= */
{const ri=D.r.findIndex(r=>r[2]&&String(r[2]).indexOf('বাঁধ')>=0),dam=KAP.dam||[],spl=KAP.spl||[];
 if(ri>=0&&dam.length){const r=D.r[ri],w=r[0],p=r[1],metal=tl.load('models/tex/dam_Metal_Corrugated_009_basecolor.jpg');metal.wrapS=metal.wrapT=THREE.RepeatWrapping;
  const pos=[],uv=[];let s=0;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.01)continue;const mx=(ax+bx)/2,mz=(az+bz)/2;
   if(polyDist(mx,mz,dam)<22&&polyDist(mx,mz,spl)>8){const nx=-(bz-az)/L,nz=(bx-ax)/L;for(const sd of[-1,1]){const o=sd*(w/2+.25),x0=ax+nx*o,z0=az+nz*o,x1=bx+nx*o,z1=bz+nz*o,u0=s/4,u1=(s+L)/4;pos.push(x0,.45,z0,x1,.45,z1,x0,1.15,z0,x1,.45,z1,x1,1.15,z1,x0,1.15,z0);uv.push(u0,0,u1,0,u0,1,u1,0,u1,1,u0,1)}}s+=L}
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();sc.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:metal,color:0xc8c8c8,side:THREE.DoubleSide})));S.n.rails=pos.length/18}
  /* স্পিলওয়ে ডেক: সড়কের যে অংশ স্পিলওয়ের ভেতরে */
  const idx=[];for(let i=0;i+1<p.length;i+=2)if(inPoly(p[i],p[i+1],spl))idx.push(i);
  if(idx.length>=2){const a=idx[0],b=idx[idx.length-1],ax=p[a],az=p[a+1],bx=p[b],bz=p[b+1],L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,cx=(ax+bx)/2,cz=(az+bz)/2,sc_=(L+18)/29.3;
   load('kc-spill-v1',src=>{const o=src.clone(true);o.traverse(m=>{if(m.isMesh){const so=m.material;m.material=new THREE.MeshLambertMaterial({map:so.map||null,vertexColors:!!so.vertexColors,color:0xdddddd,side:THREE.DoubleSide});if(m.material.map)m.material.map.encoding=THREE.LinearEncoding}});
    const g=new THREE.Group();g.add(o);o.scale.setScalar(sc_);g.position.set(cx,.1,cz);g.rotation.y=Math.atan2(-dz,dx);sc.add(g);S.spill=g;S.n.spillScale=+sc_.toFixed(2)})}}}
console.log('kstreet:',JSON.stringify(S.n),JSON.stringify(S.t));
})();
