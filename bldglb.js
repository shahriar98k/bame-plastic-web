/* bldglb.js - Dhaka transformation (account 2). Pilot: GLB apartment buildings along
   Dhanmondi Rd 2 and Satmasjid Rd. Does NOT edit game1.js. It uses what the game exposes:
   sc (scene), D.x (roads), CARVE.near (road clearance), BPEXC (stops procedural infill),
   BPMED / BPMEDX (collision, chained). Switch off with ?glb=0. Dhaka map only. */
(function(){
if(window.__BPGLB||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof sc==='undefined'||typeof D==='undefined'||!window.CARVE)return;
if(window.BPMAP==='k'||/[?&]glb=0/.test(location.search))return;
window.__BPGLB=1;
const ZONE=[-3780,-3200,-1160,-560];            // x0,x1,z0,z1 (metres, game coordinates)
const MAXN=34,NEAR=220,FAR=570;                  // total buildings, switch to box at NEAR m, hide beyond FAR m
// along = which model axis is the long one; w,d = model size in metres before scaling
const M={
 hirise:{u:'models/dhaka-hirise-v1.glb',w:20.8,d:20.8,h:60,along:'x',sc:[.8,1],far:0x56616c,max:7,wt:15},
 apt3d:{u:'models/dhaka-apt3d-v1.glb',w:26.8,d:25,h:30,along:'x',sc:[.85,1.1],far:0xcdcdc8,max:5,wt:35},
 cityapt:{u:'models/dhaka-cityapt-v1.glb',w:31.4,d:20.2,h:24,along:'x',sc:[.9,1.05],far:0x5e3a30,max:2,wt:15},
 nyc:{u:'models/dhaka-nyc-v1.glb',w:73.8,d:42,h:30,along:'x',sc:[.62,.7],far:0x8a3f2c,max:1,wt:8},
 p44k:{u:'models/dhaka-p44k-v1.glb',w:10.2,d:30.4,h:45,along:'z',sc:[.55,.75],far:0x8b8f93,max:12,wt:27}
};
let sd=20261207;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const P=[];                                      // placed: {k,cx,cz,tx,tz,a,b,h,near,far}
const inZ=(x,z)=>x>ZONE[0]&&x<ZONE[1]&&z>ZONE[2]&&z<ZONE[3];
const clear=(x,z,m)=>{const q=CARVE.near(x,z);return!q||q.d>=m};
function corners(c){const nx=-c.tz,nz=c.tx,r=[];for(const[u,v]of[[1,1],[1,-1],[-1,-1],[-1,1],[1,0],[-1,0],[0,1],[0,-1]])r.push([c.cx+c.tx*c.a*u+nx*c.b*v,c.cz+c.tz*c.a*u+nz*c.b*v]);return r}
function sat(A,B,m){for(const T of[[A.tx,A.tz],[-A.tz,A.tx],[B.tx,B.tz],[-B.tz,B.tx]]){const dx=B.cx-A.cx,dz=B.cz-A.cz,d=Math.abs(dx*T[0]+dz*T[1]);
 const pa=A.a*Math.abs(A.tx*T[0]+A.tz*T[1])+A.b*Math.abs(-A.tz*T[0]+A.tx*T[1]),pb=B.a*Math.abs(B.tx*T[0]+B.tz*T[1])+B.b*Math.abs(-B.tz*T[0]+B.tx*T[1]);if(d>pa+pb+m)return false}return true}
function inside(c,x,z,m){const dx=x-c.cx,dz=z-c.cz;return Math.abs(dx*c.tx+dz*c.tz)<c.a+m&&Math.abs(-dx*c.tz+dz*c.tx)<c.b+m}
function pick(left){let tot=0;for(const k in M)if(left[k]>0)tot+=M[k].wt;if(!tot)return null;let r=rnd()*tot;for(const k in M)if(left[k]>0){r-=M[k].wt;if(r<=0)return k}return null}
function place(models){
 const left={};for(const k in M)left[k]=models[k]?M[k].max:0;
 const slots=[];
 for(const r of(D.x||[])){const w=r[0];if(w<7||w>16)continue;const p=r[1];
  for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3],L=Math.hypot(bx-ax,bz-az);if(L<6)continue;const tx=(bx-ax)/L,tz=(bz-az)/L;
   for(let s=6+rnd()*8;s<L-4;s+=22+rnd()*14){const x=ax+tx*s,z=az+tz*s;if(!inZ(x,z))continue;for(const side of[1,-1])slots.push({x,z,tx,tz,w,side})}}}
 for(let i=slots.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
 for(const s of slots){if(P.length>=MAXN)break;
  for(let tries=0;tries<3;tries++){const k=pick(left);if(!k)break;const m=M[k],sc0=m.sc[0]+rnd()*(m.sc[1]-m.sc[0]);
   const along=(m.along==='x'?m.w:m.d)*sc0,across=(m.along==='x'?m.d:m.w)*sc0,a=along/2,b=across/2;
   const off=s.w/2+2.65+3+rnd()*3+b,nx=-s.tz*s.side,nz=s.tx*s.side;
   const c={k,cx:s.x+nx*off,cz:s.z+nz*off,tx:s.tx,tz:s.tz,a,b,h:m.h*sc0,s:sc0};
   if(!inZ(c.cx,c.cz))continue;
   let ok=clear(c.cx,c.cz,b+1);if(ok)for(const q of corners(c))if(!clear(q[0],q[1],1.2)){ok=false;break}
   if(ok)for(const o of P)if(sat(c,o,2.5)){ok=false;break}
   if(!ok)continue;P.push(c);left[k]--;break}}
}
function build(models){
 const bx=new THREE.BoxGeometry(1,1,1);bx.translate(0,.5,0);const fm={};
 for(const c of P){const m=M[c.k],g=new THREE.Group();g.position.set(c.cx,0,c.cz);
  g.rotation.y=m.along==='x'?Math.atan2(-c.tz,c.tx):Math.atan2(c.tx,c.tz);
  const near=models[c.k].clone(true);near.scale.setScalar(c.s);near.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});g.add(near);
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
const done=()=>{if(--pending)return;place(models);build(models);chainHit();setInterval(lod,300);lod();
 setTimeout(chainHit,2500);
 window.BPGLB2={lod:lod,zone:ZONE,placed:P.map(c=>({k:c.k,x:+c.cx.toFixed(1),z:+c.cz.toFixed(1),s:+c.s.toFixed(2)})),models:Object.keys(models)}};
for(const k in M)new THREE.GLTFLoader().load(M[k].u,g=>{models[k]=g.scene;done()},undefined,()=>done());
})();
