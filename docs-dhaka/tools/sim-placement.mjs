// sim-placement.mjs: runs the real bldglb.js in Node against the game real roads/metro/stations (run from repo root: node docs-dhaka/tools/sim-placement.mjs). Uses an APPROXIMATION of the game CARVE.near. Checks counts, none-on-road, metro/station distance. Not a visual or fps test.
import fs from 'fs';import vm from 'vm';
const L=fs.readFileSync('game1.js','utf8').split('\n');
const J=s=>new Function(s.replace(/^const \w+=/,'return ').replace(/;\s*$/,''))();
const D=J(L[1]),EP=J(L[2]);
const win={location:{search:''}};win.window=win;
for(const f of ['dhaka-roads.js','dhaka-roads-a2.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),win);
const roads=[...EP.r,...D.r,...win.BPROADS];
D.x=[...EP.r,...win.BPROADS];D.m=EP.m;D.s=EP.s;
// approximation of CARVE.near: distance from point to nearest road edge (centre line minus half width minus margin)
const segs=roads.map(r=>({w:r[0],p:r[1]}));
function nearD(x,z){let best=1e9;for(const r of segs){const mg=r.w>=9?2.65:1.85,p=r.p;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L2=dx*dx+dz*dz||1e-9;let t=((x-ax)*dx+(z-az)*dz)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-dx*t,z-az-dz*t)-r.w/2-mg;if(d<best)best=d}}return best}
win.CARVE={near:(x,z)=>({d:nearD(x,z)})};win.BPEXC=[[-2745,-2230,-3590,-3095],[150,300,275,378],[180,440,372,580],[-4170,-3855,-8600,-8340]];
const placed=[];
function Obj(){this.position={x:0,y:0,z:0,set(a,b,c){this.x=a;this.y=b;this.z=c}};this.rotation={y:0};this.scale={x:1,y:1,z:1,set(a,b,c){this.x=a;this.y=b;this.z=c},setScalar(v){this.x=this.y=this.z=v}};this.visible=true;this.children=[]}
Obj.prototype.add=function(c){this.children.push(c)};Obj.prototype.clone=function(){return new Obj()};Obj.prototype.traverse=function(f){f(this)};
const THREE={Group:Obj,Mesh:function(){Obj.call(this)},BoxGeometry:function(){this.translate=()=>{}},MeshLambertMaterial:function(){},GLTFLoader:function(){this.load=(u,ok)=>ok({scene:new Obj()})}};
THREE.Mesh.prototype=Obj.prototype;
const ctx={THREE,sc:{add(g){placed.push(g)}},D,S:{x:0,z:0},window:win,location:win.location,setInterval(){},setTimeout(){},Math,Object,Array,Set,console};
ctx.CARVE=win.CARVE;Object.assign(win,{BPMED:null});
const code=fs.readFileSync('bldglb.js','utf8');vm.createContext(ctx);vm.runInContext(code,ctx);
const P=win.BPGLB2&&win.BPGLB2.placed;if(!P){console.log('no BPGLB2');process.exit(1)}
const byZ={};P.forEach(b=>{byZ[b.zn]=byZ[b.zn]||{n:0,k:{}};byZ[b.zn].n++;byZ[b.zn].k[b.k]=(byZ[b.zn].k[b.k]||0)+1});
for(const z of Object.keys(byZ))console.log(z.padEnd(12),byZ[z].n,JSON.stringify(byZ[z].k));
console.log('total',P.length,'estates',P.filter(b=>b.k==='block2564').map(b=>b.zn+'@'+b.x+','+b.z+' s='+b.s).join(' | '));
// independent checks: building centre must not be within a road, metro/station distances
const segd=(x,z,p)=>{let m=1e9;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L2=dx*dx+dz*dz||1e-9;let t=((x-ax)*dx+(z-az)*dz)/L2;t=t<0?0:t>1?1:t;m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t))}return m};
let onRoad=0;for(const b of P)if(nearD(b.x,b.z)<3)onRoad++;
let mm=1e9,ms=1e9;for(const b of P){for(const q of EP.m)mm=Math.min(mm,segd(b.x,b.z,q));for(const s of EP.s)ms=Math.min(ms,Math.hypot(b.x-s[0],b.z-s[1]))}
console.log('centres on a road:',onRoad,'| nearest metro line',Math.round(mm),'m | nearest station',Math.round(ms),'m');
