/* gta-map.js - full-screen GPS map (M). Road-graph routing (roads only: never buildings/water), tap to set destination,
   turn banner, auto-reroute, route line in the 3D world. Works in Dhaka and Kaptai (uses the shared RD road list). */
(function(){'use strict';
const GM={dest:null,route:null,ri:0,off:0,open:false,cx:0,cz:0,z:.3,line:null,rt:0};window.BPGPS=GM;
/* ---------- road graph (same data as jobs.js: RD roads, JN junctions) ---------- */
let NG=null;const NC=new Map();
function buildNG(){NG=new Map();RD.forEach((r,ri)=>{if(r[0]<6)return;const q=r[1];for(let vi=0;vi*2+1<q.length;vi++){const k=Math.floor(q[vi*2]/8)+','+Math.floor(q[vi*2+1]/8);let l=NG.get(k);if(!l){l=[];NG.set(k,l)}l.push(ri*65536+vi)}})}
function extraNb(n){let r=NC.get(n);if(r)return r;if(!NG)buildNG();const ri=n>>16,vi=n&65535,q=RD[ri][1],cnt=q.length/2,x=q[vi*2],z=q[vi*2+1],end=(vi===0||vi===cnt-1),R=end?70:5,cx=Math.floor(x/8),cz=Math.floor(z/8),rg=Math.ceil(R/8);let best=-1,bd=1e9;r=[];
 for(let a=-rg;a<=rg;a++)for(let b=-rg;b<=rg;b++){const l=NG.get((cx+a)+','+(cz+b));if(!l)continue;for(const m of l){if((m>>16)===ri)continue;const mq=RD[m>>16][1],mv=m&65535,d=Math.hypot(mq[mv*2]-x,mq[mv*2+1]-z);if(d<=R){if(end){if(d<bd){bd=d;best=m}}else r.push(m)}}}
 if(best>=0)r.push(best);NC.set(n,r);return r}
const nxz=n=>{const q=RD[n>>16][1],v=n&65535;return[q[v*2],q[v*2+1]]};
function nearNode(x,z,maxd){let best=-1,bd=1e9;const cx=Math.floor(x/120),cz=Math.floor(z/120);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const l=RSG.get((cx+a)+','+(cz+b));if(!l)continue;for(const e of l){const ri=e[0],q=RD[ri][1];for(let w=0;w<2;w++){const vi=e[1]+w;if(vi*2+1>=q.length)continue;const d=(q[vi*2]-x)*(q[vi*2]-x)+(q[vi*2+1]-z)*(q[vi*2+1]-z);if(d<bd){bd=d;best=ri*65536+vi}}}}return bd<=(maxd||400)*(maxd||400)?best:-1}
function astar(s,e){const ex=nxz(e),open=[[0,s]],g=new Map([[s,0]]),from=new Map();let it=0;
 const push=(f,n)=>{open.push([f,n]);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}};
 const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let a=i*2+1,b=a+1,m=i;if(a<open.length&&open[a][0]<open[m][0])m=a;if(b<open.length&&open[b][0]<open[m][0])m=b;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m}}return t};
 const t0=performance.now();while(open.length&&it++<60000){if((it&255)===0&&performance.now()-t0>250)break;const cur=pop()[1];if(cur===e)break;const ri=cur>>16,vi=cur&65535,q=RD[ri][1],n=q.length/2,gc=g.get(cur),px=q[vi*2],pz=q[vi*2+1],nb=[];
  if(vi>0)nb.push(cur-1);if(vi<n-1)nb.push(cur+1);const jj=typeof JN!=='undefined'&&JN[ri]&&JN[ri][vi];if(jj)for(const k of jj)nb.push(k[0]*65536+k[1]);for(const m of extraNb(cur))nb.push(m);
  for(const nn of nb){const rr=nn>>16,vv=nn&65535,qq=RD[rr][1];if(vv*2+1>=qq.length)continue;const c=gc+Math.hypot(qq[vv*2]-px,qq[vv*2+1]-pz);if(!g.has(nn)||c<g.get(nn)){g.set(nn,c);from.set(nn,cur);push(c+Math.hypot(qq[vv*2]-ex[0],qq[vv*2+1]-ex[1]),nn)}}}
 if(!from.has(e)&&s!==e)return null;const out=[];let c=e;while(c!==undefined){const p=nxz(c);out.push(p[1],p[0]);if(c===s)break;c=from.get(c)}return out.reverse()}/* pushed z,x so the flat reverse() leaves x,z pairs */
function plan(tx,tz){const s=nearNode(S.x,S.z,300),e=nearNode(tx,tz,400);if(s<0||e<0)return null;const p=astar(s,e);if(!p)return null;let L=0;for(let i=2;i<p.length;i+=2)L+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);return{pts:p,len:L}}
GM.setDest=function(x,z){const e=nearNode(x,z,400);if(e<0){toast('📍 এখানে রাস্তা নেই — রাস্তার কাছে ট্যাপ করুন',2);return false}const d=nxz(e);const r=plan(d[0],d[1]);if(!r){toast('🧭 এই জায়গায় যাওয়ার রাস্তা পাওয়া যায়নি',2.2);return false}GM.dest={x:d[0],z:d[1]};GM.route=r;GM.ri=0;GM.off=0;toast('🧭 রুট তৈরি — '+Math.round(r.len)+' মি',1.8);drawLine();return true};
GM.clear=function(){GM.dest=null;GM.route=null;drawLine();bn_(null)};
/* ---------- 3D route line ---------- */
function drawLine(){if(!GM.line){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(600*3),3));GM.line=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffd60a,transparent:true,opacity:.9,depthTest:false}));GM.line.frustumCulled=false;GM.line.renderOrder=9;sc.add(GM.line)}
 const L=GM.line,a=L.geometry.attributes.position;if(!GM.route){L.visible=false;return}let n=0;const p=GM.route.pts;for(let i=Math.max(0,GM.ri-1);i*2+1<p.length&&n<600;i++){if(Math.hypot(p[i*2]-S.x,p[i*2+1]-S.z)>500&&n>2)break;a.setXYZ(n++,p[i*2],ELV.y+.6,p[i*2+1])}
 for(let i=n;i<600;i++)a.setXYZ(i,a.getX(Math.max(0,n-1)),a.getY(Math.max(0,n-1)),a.getZ(Math.max(0,n-1)));a.needsUpdate=true;L.visible=n>1}
/* ---------- turn banner + reroute ---------- */
let ban;function bn_(t){if(!ban){ban=document.createElement('div');ban.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--st,0px) + 38px);z-index:31;background:rgba(0,0,0,.72);color:#ffd60a;font:700 15px system-ui;padding:6px 14px;border-radius:14px;display:none;pointer-events:none;white-space:nowrap';document.body.appendChild(ban)}
 if(!t){ban.style.display='none';return}ban.textContent=t;ban.style.display='block'}
function nav(dt){const r=GM.route;if(!r||!G.started||G.over){return}const p=r.pts,n=p.length/2;let bd=1e9,bi=GM.ri;for(let i=Math.max(0,GM.ri-3);i<Math.min(n-1,GM.ri+60);i++){const d=segD(p,i);if(d<bd){bd=d;bi=i}}GM.ri=bi;
 if(Math.hypot(GM.dest.x-S.x,GM.dest.z-S.z)<28){toast('🏁 গন্তব্যে পৌঁছেছেন',2.5);GM.clear();return}
 if(bd>38){GM.off+=dt;if(GM.off>2.2){GM.off=0;const nr=plan(GM.dest.x,GM.dest.z);if(nr){GM.route=nr;GM.ri=0;toast('🔄 নতুন রুট',1.2)}}}else GM.off=0;
 /* next turn */
 let acc=Math.hypot(p[bi*2+2]-S.x,p[bi*2+3]-S.z),txt='⬆ সোজা যান',h0=Math.atan2(p[bi*2+2]-p[bi*2],p[bi*2+3]-p[bi*2+1]);
 for(let i=bi+1;i<n-1;i++){const h1=Math.atan2(p[i*2+2]-p[i*2],p[i*2+3]-p[i*2+1]);let d=h1-h0;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)>.6){txt=(d>0?'⬅ বামে':'➡ ডানে')+' ঘুরুন';break}acc+=Math.hypot(p[i*2+2]-p[i*2],p[i*2+3]-p[i*2+1]);if(acc>600)break}
 const rem=Math.hypot(GM.dest.x-S.x,GM.dest.z-S.z);bn_('🧭 '+txt+' · '+Math.round(acc)+' মি · বাকি '+(rem>=1000?(rem/1000).toFixed(1)+' কিমি':Math.round(rem)+' মি'))}
function segD(p,i){const ax=p[i*2],az=p[i*2+1],bx=p[i*2+2],bz=p[i*2+3],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1;let t=((S.x-ax)*dx+(S.z-az)*dz)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(S.x-(ax+dx*t),S.z-(az+dz*t))}
/* ---------- place index (roads, Kaptai places, schools) for labels and search ---------- */
const DA=[['শাহবাগ',-1509,-803],['ঢাকা বিশ্ববিদ্যালয়',-1498,40],['মতিঝিল',952,510],['কাকরাইল',92,-988],['কারওয়ান বাজার',-1795,-2137],['মগবাজার-মৌচাক',249,-1443],['ফার্মগেট',-2409,-2968],['বিজয় সরণি',-2827,-3630],['আগারগাঁও',-3047,-5021],['মোহাম্মদপুর (সাতমসজিদ রোড)',-4216,-1821],['মালিবাগ',565,-743],['খিলগাঁও',1235,-1225],['বনশ্রী',4217,-2221],['বাসাবো',2700,-3672],['যাত্রাবাড়ী',1929,1872],['দয়াগঞ্জ',1585,2444],['বংশাল',-328,1640],['আর্মানিটোলা',-818,2113],['মিটফোর্ড',-1101,2071],['আজিমপুর',-2661,910],['ধানমন্ডি',-4156,-3434],['বোসিলা',-5731,-2001],['শেওড়াপাড়া',-3520,-6442],['কাজীপাড়া',-3870,-7324],['মিরপুর ১০',-4592,-8565],['মিরপুর ১১',-4562,-9546],['রূপনগর',-5534,-9640],['পল্লবী',-4680,-10393],['কালশী',-3337,-10355],['উত্তরা দক্ষিণ',-4458,-12645],['উত্তরা সেন্ট্রাল',-4929,-14274],['উত্তরা উত্তর',-4344,-15116],['ডেমরা রোড',3838,2343],['তেজগাঁও',-2091,-3570],['পল্টন',-270,-138],['গেন্ডারিয়া',392,1876]];
let IDX=null;
function buildIdx(){IDX=[];const seen=new Map();for(let ri=0;ri<RD.length;ri++){const r=RD[ri],nm=r[2];if(!nm)continue;const q=r[1],n=q.length/2;if(n<2)continue;let L=0;for(let i=1;i<n;i++)L+=Math.hypot(q[i*2]-q[i*2-2],q[i*2+1]-q[i*2-1]);const o=seen.get(nm);if(!o||L>o.L){const m=Math.floor(n/2);seen.set(nm,{L,x:q[m*2],z:q[m*2+1],cl:r[0]})}}
 seen.forEach((v,k)=>IDX.push({n:k,x:v.x,z:v.z,t:'road',cl:v.cl}));
 if(!window.KMODE)for(const a of DA)IDX.push({n:a[0],x:a[1],z:a[2],t:'area'});
 try{if(window.KAP&&KAP.pl)for(const q of KAP.pl)IDX.push({n:q[2],x:q[0],z:q[1],t:'place'})}catch(e){}
 try{if(window.BPSCH)for(const q of BPSCH.list())if(q.name)IDX.push({n:q.name,x:q.x,z:q.z,t:'school'})}catch(e){}
 try{if(window.BPMOS)for(const q of BPMOS.list()){if(q.name||q.nm)IDX.push({n:q.name||q.nm,x:q.x,z:q.z,t:'mosque'})}}catch(e){}}
const norm=t=>(t||'').toLowerCase().replace(/[\s\u200c\u200d\-–_.]/g,'');
function search(q){if(!IDX)buildIdx();q=norm(q);if(!q)return[];const out=[];for(const e of IDX){const k=norm(e.n),i=k.indexOf(q);if(i>=0)out.push([i===0?0:1,k.length,e])}out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return out.slice(0,8).map(a=>a[2])}
GM.search=search;
/* ---------- map overlay ---------- */
let ov,cv,cx_,info;
function build(){ov=document.createElement('div');ov.id='gtaMap';ov.style.cssText='position:fixed;inset:0;z-index:60;background:#0d1b2a;display:none;touch-action:none';
 cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block';ov.appendChild(cv);cx_=cv.getContext('2d');
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:8px;right:8px;top:calc(var(--st,0px) + 8px);display:flex;gap:6px;align-items:center;font:600 14px system-ui;color:#fff';
 const mk=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='min-width:44px;height:44px;border-radius:12px;border:1px solid #fff5;background:#1b2b3d;color:#fff;font-size:18px;padding:0 10px';b.addEventListener('click',f);return b};
 info=document.createElement('div');info.style.cssText='flex:1;text-align:center;background:#0008;border-radius:10px;padding:6px;font-size:13px';bar.append(mk('✕',()=>show(false)),mk('📍',()=>{GM.cx=S.x;GM.cz=S.z;paint()}),info,mk('＋',()=>{GM.z=Math.min(2,GM.z*1.35);paint()}),mk('－',()=>{GM.z=Math.max(.03,GM.z/1.35);paint()}),mk('🗑',()=>{GM.clear();paint()}));ov.appendChild(bar);document.body.appendChild(ov);
 const sb=document.createElement('div');sb.style.cssText='position:absolute;left:8px;right:8px;top:calc(var(--st,0px) + 60px);z-index:2';
 const inp=document.createElement('input');inp.type='search';inp.placeholder='🔍 জায়গার নাম লিখুন (যেমন: ফার্মগেট, নয়া পল্টন)';inp.style.cssText='width:100%;box-sizing:border-box;height:44px;border-radius:12px;border:1px solid #fff6;background:#0b1622;color:#fff;font-size:16px;padding:0 12px';
 const res=document.createElement('div');res.style.cssText='background:#0b1622ee;border-radius:12px;margin-top:4px;max-height:50vh;overflow:auto;display:none';sb.append(inp,res);ov.appendChild(sb);
 const pick=e=>{inp.value=e.n;res.style.display='none';inp.blur();GM.cx=e.x;GM.cz=e.z;GM.z=Math.max(GM.z,.5);if(GM.setDest(e.x,e.z)){GM.sel=e.n}paint()};
 inp.addEventListener('input',()=>{const l=search(inp.value);res.innerHTML='';res.style.display=l.length?'block':'none';if(!l.length&&inp.value){res.style.display='block';res.innerHTML='<div style="padding:10px;color:#aab">কিছু পাওয়া যায়নি</div>'}for(const e of l){const d=document.createElement('div');d.style.cssText='padding:11px 12px;color:#fff;font:15px system-ui;border-bottom:1px solid #fff2;cursor:pointer';d.textContent=({road:'🛣 ',place:'📍 ',school:'🏫 ',mosque:'🕌 ',area:'🏙 '})[e.t]+e.n;d.addEventListener('click',()=>pick(e));res.appendChild(d)}});
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const l=search(inp.value);if(l[0])pick(l[0])}});inp.addEventListener('keyup',e=>e.stopPropagation());
 GM.inp=inp;
 let dn=null,mv=0,pts=new Map(),pd=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);dn=[e.clientX,e.clientY,GM.cx,GM.cz];mv=0;if(pts.size===2){const a=[...pts.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
 cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd>0){GM.z=Math.max(.03,Math.min(2,GM.z*d/pd))}pd=d;mv=99;paint();return}
  if(dn){const dx=e.clientX-dn[0],dy=e.clientY-dn[1];mv=Math.max(mv,Math.hypot(dx,dy));if(mv>6){GM.cx=dn[2]-dx/GM.z;GM.cz=dn[3]-dy/GM.z;paint()}}});
 cv.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(dn&&mv<=6&&pts.size===0){const r=cv.getBoundingClientRect(),wx=GM.cx+(e.clientX-r.left-r.width/2)/GM.z,wz=GM.cz+(e.clientY-r.top-r.height/2)/GM.z;GM.setDest(wx,wz);paint()}if(pts.size===0)dn=null;pd=0});
 cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);dn=null});
 cv.addEventListener('wheel',e=>{e.preventDefault();GM.z=Math.max(.03,Math.min(2,GM.z*(e.deltaY<0?1.2:1/1.2)));paint()},{passive:false})}
function paint(){if(!GM.open)return;const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr}const c=cx_;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#10222f';c.fillRect(0,0,W,H);
 const z=GM.z,X=x=>(x-GM.cx)*z+W/2,Y=y=>(y-GM.cz)*z+H/2,x0=GM.cx-W/2/z,x1=GM.cx+W/2/z,z0=GM.cz-H/2/z,z1=GM.cz+H/2/z;c.lineCap='round';c.lineJoin='round';
 for(const pass of[0,1]){c.strokeStyle=pass?'#e8eef3':'#3b4f60';for(let ri=0;ri<RD.length;ri++){const r=RD[ri],cl=r[0],q=r[1];if(cl<(z<.08?8:z<.15?6:0))continue;const w=Math.max(1,(cl>=8?14:cl>=6?9:5)*z*(pass?.7:1));c.lineWidth=w;c.beginPath();let on=false,any=false;for(let i=0;i*2+1<q.length;i++){const px=q[i*2],pz=q[i*2+1];if(px<x0-60&&i>0&&q[i*2-2]<x0-60)continue;const vis=px>x0-100&&px<x1+100&&pz>z0-100&&pz<z1+100;if(vis||on){if(!on){c.moveTo(X(px),Y(pz));on=true}else c.lineTo(X(px),Y(pz));any=true}if(!vis&&on)on=false}if(any)c.stroke()}}
 if(GM.route){const p=GM.route.pts;c.strokeStyle='#ffd60a';c.lineWidth=Math.max(3,6*z*2);c.beginPath();for(let i=0;i*2+1<p.length;i++){const px=X(p[i*2]),py=Y(p[i*2+1]);i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();c.fillStyle='#e53935';c.beginPath();c.arc(X(GM.dest.x),Y(GM.dest.z),9,0,7);c.fill();c.fillStyle='#fff';c.font='16px system-ui';c.fillText('🏁',X(GM.dest.x)-8,Y(GM.dest.z)-12)}
 const lw=[];const put=(t,x,y,col,sz)=>{if(x<-40||y<-10||x>W+40||y>H+10)return;const w=t.length*sz*.62+6;for(const b of lw)if(Math.abs(b[0]-x)<(b[2]+w)/2&&Math.abs(b[1]-y)<sz+2)return;lw.push([x,y,w]);c.font='600 '+sz+'px system-ui';c.lineWidth=3;c.strokeStyle='#10222f';c.strokeText(t,x-w/2+3,y);c.fillStyle=col;c.fillText(t,x-w/2+3,y)};
 if(!IDX)buildIdx();c.textBaseline='middle';
 for(const e of IDX){if(e.x<x0||e.x>x1||e.z<z0||e.z>z1)continue;if(e.t==='road'){if(e.cl>=8?z<.1:e.cl>=6?z<.3:z<.6)continue;put(e.n,X(e.x),Y(e.z),'#9fd0ff',e.cl>=8?13:11)}else if(e.t==='place'){if(z<.12)continue;c.fillStyle='#ffb74d';c.beginPath();c.arc(X(e.x),Y(e.z),3.5,0,7);c.fill();put(e.n,X(e.x),Y(e.z)-10,'#ffe0b2',12)}else if(e.t==='area'){if(z>.25)continue;put(e.n,X(e.x),Y(e.z),'#ffe082',15)}else if(e.t==='school'){if(z<.35)continue;put('🏫 '+e.n,X(e.x),Y(e.z),'#c5e1a5',12)}else if(e.t==='mosque'){if(z<.35)continue;put('🕌 '+e.n,X(e.x),Y(e.z),'#a5d6a7',12)}}
 c.save();c.translate(X(S.x),Y(S.z));c.rotate(S.h);c.fillStyle='#2196f3';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,-13);c.lineTo(9,10);c.lineTo(0,5);c.lineTo(-9,10);c.closePath();c.fill();c.stroke();c.restore();
 info.textContent=GM.route?'🧭 '+(GM.route.len>=1000?(GM.route.len/1000).toFixed(1)+' কিমি':Math.round(GM.route.len)+' মি')+' · ≈'+Math.max(1,Math.round(GM.route.len/(PV&&PV.kind==='car'?9:5)/60))+' মিনিট':'যেখানে যাবেন সেখানে ট্যাপ করুন'}
function show(on){if(!ov)build();if(on&&!(typeof G!=='undefined'&&G.started&&!G.over))return;GM.open=on;ov.style.display=on?'block':'none';if(on){GM.cx=S.x;GM.cz=S.z;if(GM.inp)GM.inp.value='';paint();GM.pt=setInterval(paint,500)}else clearInterval(GM.pt)}
GM.show=show;
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='m'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)show(!GM.open)}else if(e.key==='Escape'&&GM.open){e.stopImmediatePropagation();show(false)}},true);
/* touch button */
const iv=setInterval(()=>{if(!document.body||GM.btn)return;const b=document.createElement('button');b.id='bMP';b.className='b';b.textContent='🗺';b.title='ম্যাপ (M)';b.style.cssText='left:8px;top:calc(var(--st,0px) + 212px);z-index:30;width:44px;height:44px;font-size:20px;border-radius:14px';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();show(!GM.open)});document.body.appendChild(b);GM.btn=b},500);
const prev=window.BPBUSTCAM;let acc=0;window.BPBUSTCAM=function(dt){if(prev)prev(dt);acc+=dt||.016;if(acc<.25)return;const d=acc;acc=0;try{nav(d);if(GM.route&&((GM.lt=(GM.lt||0)+d)>1)){GM.lt=0;drawLine()}}catch(err){console.error(err)}};
})();
