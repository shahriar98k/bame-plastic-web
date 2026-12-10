/* bldglb.js - Dhaka transformation (account 2). Pilot: GLB apartment buildings along
   Dhanmondi, Mohammadpur and Mirpur. Does NOT edit game1.js. It uses what the game exposes:
   sc (scene), D.x (roads), CARVE.near (road clearance), BPEXC (stops procedural infill),
   BPMED / BPMEDX (collision, chained). Switch off with ?glb=0. Dhaka map only. */
(function(){
if(window.__BPGLB||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof sc==='undefined'||typeof D==='undefined'||!window.CARVE)return;
if(window.BPMAP==='k'||/[?&]glb=0/.test(location.search))return;
window.__BPGLB=1;
const ZONES=[ // each zone: rect [x0,x1,z0,z1] in game metres, max buildings, per-model cap and pick weight (missing weight = 10)
 {n:'dhanmondi',r:[-3780,-3200,-1160,-560],max:44,cap:{sanat:2,aptshop:2,constr:1,toffice:2,mtower:2,mapt:1,highrise:2,b124:2,hirise:5,p44k:6,apt3d:4,cityapt:2,nyc:1,toweroff:2,toweroff2:3,cplx0:3,cplx1:2,cplx2:3,cplx3:2,cplx4:3,cplx5:1,towerres:2},wt:{p44k:14,apt3d:20,hirise:10,nyc:4,cityapt:8,mapt:5}},
 {n:'mohammadpur',r:[-5600,-4700,-3100,-2300],max:58,cap:{sanat:1,aptshop:4,abandon:2,constr:3,toffice:2,mtower:2,mapt:1,highrise:1,b124:3,hirise:3,p44k:9,apt3d:6,cityapt:4,toweroff2:3,cplx0:3,cplx1:1,cplx2:4,cplx3:3,cplx4:4,cplx5:1,towerres:2},wt:{p44k:24,apt3d:18,cityapt:12,hirise:6,abandon:5,mapt:5}},
 {n:'mirpur',r:[-4800,-3700,-8900,-6300],max:76,cap:{sanat:2,aptshop:4,abandon:2,constr:3,toffice:3,mtower:3,mapt:1,highrise:3,b124:4,hirise:6,p44k:14,apt3d:6,cityapt:4,toweroff:2,toweroff2:4,cplx0:4,cplx1:2,cplx2:4,cplx3:3,cplx4:4,cplx5:2,cplx6:1,towerres:3},wt:{p44k:26,apt3d:16,hirise:12,cityapt:10,abandon:5,mapt:5}},
 {n:'banani',r:[-900,0,-6800,-3700],max:60,cap:{block2564:2,hirise:6,highrise:5,b124:4,towerres:4,cplx0:4,cplx2:5,cplx4:4,toweroff2:4,mtower:4,toffice:4,cplx3:3,apt3d:5,cityapt:3,sanat:3,cplx1:1},wt:{block2564:10,apt3d:14,cityapt:8,sanat:6}},
 {n:'gulshan',r:[0,1300,-6800,-3700],max:85,cap:{block2564:6,hirise:8,highrise:7,b124:5,towerres:5,cplx0:5,cplx2:6,cplx4:5,toweroff2:5,mtower:5,toffice:5,cplx3:4,cplx1:2,apt3d:6,mapt:1,cityapt:3,cplx5:1},wt:{block2564:18,apt3d:10,mapt:4}}];
const NEAR=220,FAR=570;                          // full model within NEAR m, plain box to FAR m, hidden beyond
// along = which model axis is the long one; w,d = model size in metres before scaling; h = height; sc = random scale range
const M={
 hirise:{u:'models/dhaka-hirise-v1.glb',w:20.8,d:20.8,h:60,along:'x',sc:[.8,1],far:0x56616c},
 apt3d:{u:'models/dhaka-apt3d-v1.glb',w:26.8,d:25,h:30,along:'x',sc:[.85,1.1],far:0xcdcdc8},
 cityapt:{u:'models/dhaka-cityapt-v1.glb',w:31.4,d:20.2,h:24,along:'x',sc:[.9,1.05],far:0x5e3a30},
 nyc:{u:'models/dhaka-nyc-v1.glb',w:73.8,d:42,h:30,along:'x',sc:[.62,.7],far:0x8a3f2c},
 p44k:{u:'models/dhaka-p44k-v1.glb',w:10.2,d:30.4,h:45,along:'z',sc:[.55,.75],far:0x8b8f93},
 toweroff:{u:'models/dhaka-toweroff-v1.glb',w:47.6,d:47.6,h:27,along:'x',sc:[.65,.8],far:0x77746d},
 toweroff2:{u:'models/dhaka-toweroff2-v1.glb',w:38.6,d:26.4,h:38,along:'x',sc:[.8,1],far:0x888886},
 cplx0:{u:'models/dhaka-cplx0-v1.glb',w:12.8,d:15.8,h:29,along:'z',sc:[.9,1.15],far:0x35353a},
 cplx1:{u:'models/dhaka-cplx1-v1.glb',w:62.4,d:36.4,h:40,along:'x',sc:[.6,.75],far:0xc4b88a},
 cplx2:{u:'models/dhaka-cplx2-v1.glb',w:19.8,d:29.2,h:40,along:'z',sc:[.85,1.05],far:0x9a6a4c},
 cplx3:{u:'models/dhaka-cplx3-v1.glb',w:35.6,d:36.4,h:40,along:'x',sc:[.7,.85],far:0x8f8f8d},
 cplx4:{u:'models/dhaka-cplx4-v1.glb',w:30.6,d:35.8,h:31,along:'z',sc:[.75,.95],far:0x7d7f80},
 cplx5:{u:'models/dhaka-cplx5-v1.glb',w:42.4,d:44,h:47,along:'z',sc:[.62,.75],far:0x8c8a86},
 cplx6:{u:'models/dhaka-cplx6-v1.glb',w:41.6,d:36.6,h:51,along:'x',sc:[.65,.78],far:0xb4b4b0},
 towerres:{u:'models/dhaka-towerres-v1.glb',w:29.6,d:33.4,h:28,along:'z',sc:[.85,1.05],far:0x2c2c30},
 sanat:{u:'models/dhaka-sanat-v1.glb',w:23.6,d:36,h:14,along:'z',sc:[.9,1.1],far:0xb9a98a},
 aptshop:{u:'models/dhaka-aptshop-v1.glb',w:51.2,d:22.8,h:14,along:'x',sc:[.9,1.1],far:0xb5654a},
 abandon:{u:'models/dhaka-abandon-v1.glb',w:40,d:39,h:10,along:'x',sc:[.8,.95],far:0x9a9a98},
 constr:{u:'models/dhaka-constr-v1.glb',w:30.8,d:21.2,h:18,along:'x',sc:[.85,1.05],far:0x6a6a68},
 toffice:{u:'models/dhaka-toffice-v1.glb',w:38.4,d:32.6,h:36,along:'x',sc:[.85,1],far:0xb0b0ac},
 mtower:{u:'models/dhaka-mtower-v1.glb',w:28.7,d:22.4,h:33,along:'x',sc:[.9,1.1],far:0xb8b8b4},
 mapt:{u:'models/dhaka-mapt-v1.glb',w:13.9,d:16.5,h:19,along:'z',sc:[.95,1.15],far:0x6f6f70},
 highrise:{u:'models/dhaka-highrise-v1.glb',w:22.4,d:23.6,h:70,along:'z',sc:[.8,1],far:0x5b2a20},
 block2564:{u:'models/dhaka-block2564-v1.glb',w:214.2,d:278.5,h:28.5,along:'z',sc:[.3,.38],far:0x5f7a4a,yo:.1,ox:-5.7,oz:8.35},
 b124:{u:'models/dhaka-b124-v1.glb',w:30.5,d:27.3,h:62,along:'x',sc:[.8,1],far:0x9a4e3a}
};
let sd=20261207;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const P=[];                                      // placed: {k,cx,cz,tx,tz,a,b,h,near,far}
const inR=(r,x,z)=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3];
const inZ=(x,z)=>{for(const q of ZONES)if(inR(q.r,x,z))return true;return false};
const clear=(x,z,m)=>{const q=CARVE.near(x,z);return!q||q.d>=m};
let EXC0=[];                                       // landmark/site rectangles that already existed (copied once)
function segd(x,z,p){let m=1e9;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L2=dx*dx+dz*dz||1e-9;let t=((x-ax)*dx+(z-az)*dz)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<m)m=d}return m}
function keepOut(x,z){                              // true = too close to the metro, a station or a protected site
 for(const p of(D.m||[]))if(p&&p.length>3&&segd(x,z,p)<26)return true;
 for(const st of(D.s||[]))if(Math.hypot(x-st[0],z-st[1])<60)return true;
 for(const r of EXC0)if(x>r[0]-25&&x<r[1]+25&&z>r[2]-25&&z<r[3]+25)return true;return false}
function corners(c){const nx=-c.tz,nz=c.tx,r=[];for(const[u,v]of[[1,1],[1,-1],[-1,-1],[-1,1],[1,0],[-1,0],[0,1],[0,-1]])r.push([c.cx+c.tx*c.a*u+nx*c.b*v,c.cz+c.tz*c.a*u+nz*c.b*v]);return r}
function sat(A,B,m){for(const T of[[A.tx,A.tz],[-A.tz,A.tx],[B.tx,B.tz],[-B.tz,B.tx]]){const dx=B.cx-A.cx,dz=B.cz-A.cz,d=Math.abs(dx*T[0]+dz*T[1]);
 const pa=A.a*Math.abs(A.tx*T[0]+A.tz*T[1])+A.b*Math.abs(-A.tz*T[0]+A.tx*T[1]),pb=B.a*Math.abs(B.tx*T[0]+B.tz*T[1])+B.b*Math.abs(-B.tz*T[0]+B.tx*T[1]);if(d>pa+pb+m)return false}return true}
function inside(c,x,z,m){const dx=x-c.cx,dz=z-c.cz;return Math.abs(dx*c.tx+dz*c.tz)<c.a+m&&Math.abs(-dx*c.tz+dz*c.tx)<c.b+m}
function place(models){
 for(const Z of ZONES){const left={},wt=Z.wt,cap=Z.cap;for(const k in cap)left[k]=models[k]?cap[k]:0;let cnt=0;
 const slots=[];
 for(const r of(D.x||[])){const w=r[0];if(w<7||w>16)continue;const p=r[1];
  for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],L=Math.hypot(bx-ax,bz-az);if(L<6)continue;const tx=(bx-ax)/L,tz=(bz-az)/L;
   for(let s=6+rnd()*8;s<L-4;s+=22+rnd()*14){const x=ax+tx*s,z=az+tz*s;if(!inR(Z.r,x,z))continue;for(const side of[1,-1])slots.push({x,z,tx,tz,w,side})}}}
 for(let i=slots.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
 const pick=()=>{let tot=0;for(const k in left)if(left[k]>0)tot+=(wt[k]||10);if(!tot)return null;let r=rnd()*tot;for(const k in left)if(left[k]>0){r-=(wt[k]||10);if(r<=0)return k}return null};
 for(const s of slots){if(cnt>=Z.max)break;
  for(let tries=0;tries<3;tries++){const k=pick();if(!k)break;const m=M[k],sc0=m.sc[0]+rnd()*(m.sc[1]-m.sc[0]);
   const along=(m.along==='x'?m.w:m.d)*sc0,across=(m.along==='x'?m.d:m.w)*sc0,a=along/2,b=across/2;
   const off=s.w/2+2.65+3+rnd()*3+b,nx=-s.tz*s.side,nz=s.tx*s.side;
   const c={k,zn:Z.n,cx:s.x+nx*off,cz:s.z+nz*off,tx:s.tx,tz:s.tz,a,b,h:m.h*sc0,s:sc0};
   if(!inR(Z.r,c.cx,c.cz))continue;
   let ok=clear(c.cx,c.cz,b+1)&&!keepOut(c.cx,c.cz);if(ok)for(const q of corners(c))if(!clear(q[0],q[1],1.2)||keepOut(q[0],q[1])){ok=false;break}
   if(ok&&c.a*c.b>300){const nx2=-c.tz,nz2=c.tx;for(let u=-c.a+5;u<c.a&&ok;u+=10)for(let v=-c.b+5;v<c.b;v+=10)if(!clear(c.cx+c.tx*u+nx2*v,c.cz+c.tz*u+nz2*v,0.5)){ok=false;break}}   // big footprints: no street may cross the middle
   if(ok)for(const o of P)if(sat(c,o,7)){ok=false;break}
   if(!ok)continue;P.push(c);left[k]--;cnt++;break}}}
}
function build(models){
 const bx=new THREE.BoxGeometry(1,1,1);bx.translate(0,.5,0);const fm={};
 for(const c of P){const m=M[c.k],g=new THREE.Group();g.position.set(c.cx,m.yo||0,c.cz);
  g.rotation.y=m.along==='x'?Math.atan2(-c.tz,c.tx):Math.atan2(c.tx,c.tz);
  const near=models[c.k].clone(true);near.scale.setScalar(c.s);near.position.set(-(m.ox||0)*c.s,0,-(m.oz||0)*c.s);near.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});g.add(near);
  const fmat=fm[c.k]||(fm[c.k]=new THREE.MeshLambertMaterial({color:m.far}));const far=new THREE.Mesh(bx,fmat);
  far.scale.set(m.along==='x'?c.a*2:c.b*2,c.h,m.along==='x'?c.b*2:c.a*2);g.add(far);far.visible=false;
  c.near=near;c.far=far;c.g=g;sc.add(g)}
 // stop the game's procedural houses growing inside our footprints
 window.BPEXC=window.BPEXC||[];for(const c of P){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of corners(c).slice(0,4)){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}window.BPEXC.push([x0-2,x1+2,z0-2,z1+2])}
}
function chainHit(){
 if(window.__BPGLBH&&window.BPMED===window.__BPGLBH.f)return;
 const prev=window.BPMED,prevX=window.BPMEDX;
 const f=(x,z)=>{if(prev&&prev(x,z))return true;if(!inZ(x,z))return false;for(const c of P)if(inside(c,x,z,.35))return true;return false};
 const fx=(ax,az,bx,bz,r)=>{if(prevX&&prevX(ax,az,bx,bz,r))return true;if(!inZ(bx,bz)&&!inZ(ax,az))return false;const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/1.5));
  for(let i=1;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;for(const c of P)if(inside(c,x,z,r||.5))return true}return false};
 window.__BPGLBH={f,fx};window.BPMED=f;window.BPMEDX=fx;
}
function lod(){if(typeof S==='undefined')return;for(const c of P){const d=Math.hypot(S.x-c.cx,S.z-c.cz);const n=d<NEAR,f=!n&&d<FAR;if(c.near.visible!==n)c.near.visible=n;if(c.far.visible!==f)c.far.visible=f;if(c.g.visible!==(d<FAR))c.g.visible=d<FAR}}
// load the models, then place, then wire up
const models={};let pending=Object.keys(M).length;
const done=()=>{if(--pending)return;EXC0=(window.BPEXC||[]).slice();place(models);build(models);chainHit();setInterval(lod,300);lod();
 setTimeout(chainHit,2500);
 window.BPGLB2={lod:lod,zones:ZONES.map(z=>z.n+' '+z.r.join(',')),placed:P.map(c=>({zn:c.zn,k:c.k,x:+c.cx.toFixed(1),z:+c.cz.toFixed(1),s:+c.s.toFixed(2)})),models:Object.keys(models)}};
for(const k in M)new THREE.GLTFLoader().load(M[k].u,g=>{models[k]=g.scene;done()},undefined,()=>done());
})();
