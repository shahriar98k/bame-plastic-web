/* rksec.js — "🛺 রিক্সা" বাটন (শুধু ঢাকা ম্যাপে): ৩টা GLB রিক্সা চালানো যায় + ঢাকার রাস্তার ট্রাফিকে প্রচুর চলে।
   আগের "টেসলা প্রো" আর "টেসলা প্রো ম্যাক্স" পুরো গেম থেকে সরানো হয়েছে (game1.js-এ আর নেই)।
   বাটনে চাপলেই পরের রিক্সা, পাশে ◀ ▶; নিচে ছোট কার্ড: নাম আর গতি/ত্বরণ/ব্রেক/স্টিয়ারিং বার।
   মডেল ও লাইসেন্স (সবই Sketchfab; পরিবর্তন করা হয়েছে: ত্রিভুজ কমানো, ছোট টেক্সচার, চাকা আলাদা পিভটে, সামনে −Z):
    - ক্লাসিক রিক্সা: "Rickshaw" — Indian theft auto, CC BY 4.0 — https://sketchfab.com/3d-models/rickshaw-cf0ed3955bea45119ccacde916a6d54a
    - ঢাকাই রিক্সা: "Rickshaw" — asrafullislamsiam, CC BY 4.0 — https://sketchfab.com/3d-models/rickshaw-e9f24ba4a27a4072a6372ed9dc37dbba
    - টুকটুক: "Thai Tuk-Tuk - 3D Model (PBR, Real-Time)" — MidaZ_3D, CC BY-NC 4.0 (অ-বাণিজ্যিক) — https://sketchfab.com/3d-models/thai-tuk-tuk-3d-model-pbr-real-time-5e11dddfb45d4fa994719157359e4dff
   ট্রাফিকে রিক্সার সংখ্যা: game1.js-এর VT-তে rk1/rk2/rk3-এর wt (পুরনো রিক্সা+অটোর সমান)।
   এই ফাইল index.html থেকে বাদ দেবেন না: game1.js-এর ট্রাফিকের রিক্সা-স্লটগুলো (rk1–rk3) এই ফাইলই ভরে। */
(function(){
const vs=document.getElementById('vs');
if(window.__BPRK||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||!PCFG.rksa||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined'||typeof VEH==='undefined')return;
window.__BPRK=1;
if(window.KMODE)return;/* কাপ্তাইয়ে রিক্সা নেই (আগের রিক্সা-অটোর মতোই) */
const RK=PCFG.rksa,BASE=Object.assign({},RK),REG={},WAIT=new Set();
RK.models=[];/* মডেল লোড হলে এখানে বসে */

/* ---------------- মডেল ও আলাদা আলাদা সেটিংস ---------------- */
/* P = চালকের বসার ভঙ্গি (hipY/hipZ নিতম্ব, gx/gy/gz হাতল, feet = [বাঁ পা (+x), ডান পা (−x)] প্যাডেল/ফুটরেস্ট) */
const MODELS=[
 {key:'rk1',url:'models/rk-1.glb',sw:1.0,sl:2.5,
  P:{hipY:1.12,hipZ:-.43,lean:.3,gx:.2,gy:1.12,gz:-.86,ab:.12,feet:[[.14,.24,-.32],[-.14,.5,.04]]},
  cfg:{ord:1,n:'ক্লাসিক রিক্সা',em:'🛺',top:7.5,acc:2.4,pullA:3.6,pullTop:11,drag:.004,brk:5,steer:.85,ol:1.0,hw:.55,co:1.0,cd:5.2,ch:2.9,mass:3,f0:3,use:0,cab:[0,1.7,-.3],ex:[0,.4,1.4],
   info:'২ যাত্রী · প্যাডেল-রিক্সা, তেল লাগে না, গলিতে ওস্তাদ · মডেল: Indian theft auto (CC BY 4.0)'}},
 {key:'rk2',url:'models/rk-2.glb',sw:1.1,sl:2.6,
  P:{hipY:1.12,hipZ:.1,lean:.3,gx:.17,gy:1.08,gz:-.54,ab:.12,feet:[[.15,.22,-.1],[-.15,.54,-.1]]},
  cfg:{ord:2,n:'ঢাকাই রিক্সা',em:'🛺',top:8,acc:2.6,pullA:3.8,pullTop:11.5,drag:.0038,brk:5.5,steer:.8,ol:1.0,hw:.58,co:1.0,cd:5.2,ch:2.9,mass:3.2,f0:3,use:0,cab:[0,1.7,.05],ex:[0,.4,1.4],
   info:'২ যাত্রী · রঙিন হুড, প্যাডেল-রিক্সা, তেল লাগে না · মডেল: asrafullislamsiam (CC BY 4.0)'}},
 {key:'rk3',url:'models/rk-3.glb',sw:1.25,sl:2.75,snd:'cng',
  P:{hipY:.68,hipZ:-.15,lean:.2,gx:.33,gy:1.0,gz:-.74,ab:.1,feet:[[.2,.2,-.5],[-.2,.2,-.5]]},
  cfg:{ord:3,n:'টুকটুক',em:'🛺',top:14,acc:3.4,pullA:5.2,pullTop:19,drag:.0026,brk:7,steer:.75,ol:1.2,hw:.62,co:1.2,cd:5.8,ch:3.2,mass:5,f0:1.6,use:.4,cab:[0,1.5,-.1],ex:[0,.4,1.7],
   info:'৪ যাত্রী · মোটর টুকটুক, ঢাকার রাস্তায় চটপটে · মডেল: MidaZ_3D (CC BY-NC 4.0)'}}
];
const MB={};for(const m of MODELS)MB[m.key]=m;

/* ---------------- চালক বসানো (bikes1.js-এর মতো, নিজের কপি) ---------------- */
function ik2(par,pv,kn,L1,L2,tw,pref){par.updateMatrixWorld(true);const t=par.worldToLocal(tw.clone()),p=pv.position;const dy=t.y-p.y,dz=t.z-p.z,d0=Math.hypot(dy,dz),dist=Math.min(Math.max(d0,Math.abs(L1-L2)+.01),L1+L2-.005),th0=Math.atan2(-dz,-dy),al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+dist*dist-L2*L2)/(2*L1*dist)))),c=[th0+al,th0-al];
 const kz=th=>p.z-Math.sin(th)*L1,ky=th=>p.y-Math.cos(th)*L1;let th1;if(pref==='fwd')th1=kz(c[0])>kz(c[1])?c[0]:c[1];else th1=ky(c[0])<ky(c[1])?c[0]:c[1];
 const Ey=ky(th1),Ez=kz(th1),th2=Math.atan2(-(t.z-Ez),-(t.y-Ey));pv.rotation.x=th1;kn.rotation.x=th2-th1}
function rider(g,P){if(typeof V6==='undefined'||!V6.mkHuman||!V6.humanSpec)return null;
 const h=V6.mkHuman(V6.humanSpec(0,{h:1,hs:'short'}),true),u=h.userData,s=h.scale.x;
 h.rotation.y=Math.PI;h.position.set(0,P.hipY-.92*s,P.hipZ);u.bp.rotation.x=P.lean;g.add(h);g.updateMatrixWorld(true);
 for(const [pv,kn,x] of[[u.aL,u.eL,-1],[u.aR,u.eR,1]])ik2(u.bp,pv,kn,.3,.3,new THREE.Vector3(-x*P.gx,P.gy,P.gz),'low');
 [[u.lL,u.kL,0],[u.lR,u.kR,1]].forEach(([pv,kn,k])=>{const f=P.feet[k];ik2(h,pv,kn,.46,.44,new THREE.Vector3(f[0],f[1],f[2]),'fwd')});
 u.lL.rotation.z=-P.ab;u.lR.rotation.z=P.ab;h.traverse(o=>{if(o.isMesh){o.userData.own=1;o.castShadow=true}});g.userData.rdr=h;return h}

/* ---------------- মডেল তৈরি ---------------- */
function prep(scn){scn.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=false;const mt=o.material;if(!mt||mt.userData.rkp)return;mt.userData.rkp=1;
 const glass=mt.transparent||mt.opacity<.9;
 ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].anisotropy=4;mt[k].needsUpdate=true}});
 if(typeof ENV!=='undefined'&&mt.isMeshStandardMaterial){mt.envMap=ENV;mt.envMapIntensity=glass?1:.6;if(typeof ENVM!=='undefined')ENVM.push(mt)}
 if(mt.isMeshStandardMaterial)mt.metalness=Math.min(mt.metalness,glass?.8:.45);
 if(glass){mt.transparent=true;mt.depthWrite=false;o.renderOrder=2}
 mt.needsUpdate=true})}
function body(m,player){const g=new THREE.Group(),c=m.src.clone(true);g.add(c);
 const ws=[];c.traverse(o=>{if(o.name&&/^wheel_/.test(o.name)){const r=(o.userData&&o.userData.r)||.37;ws.push({o,r});o.traverse(q=>{if(q.isMesh)q.userData.own=1})}});
 if(ws.length)g.userData.wheels=ws;
 rider(g,m.P);
 if(typeof shadow==='function')shadow(g,m.sw,m.sl);
 if(player){const bm=mkBeam(9,6);bm.position.set(0,.22,-(9/2+1.4));g.add(bm);g.userData.beam=bm;g.userData.pol=1;g.userData.hasGlass=1}
 return g}

/* ---------------- ট্রাফিক: ঢাকার রাস্তায় রিক্সা ---------------- */
function toCng(v){const old=v.g,m=V6.POOL.cng.pop()||V6.mk('cng');m.visible=old.visible;m.position.copy(old.position);m.rotation.copy(old.rotation);m.scale.copy(old.scale);
 if(typeof polish==='function')polish(m,'cng');sc.add(m);v.g=m;if(old.parent)old.parent.remove(old);old.visible=false;
 const VT=V6.VT.cng;v.type='cng';v.k='cng';v.rad=Math.max(VT.w*.6,VT.l*.3)}
function swap(v,m){const old=v.g,ng=body(m,false);ng.userData.rkm=1;ng.visible=old.visible;ng.position.copy(old.position);ng.rotation.copy(old.rotation);ng.scale.copy(old.scale);
 sc.add(ng);v.g=ng;if(old.parent)old.parent.remove(old);old.visible=false}
function fill(m,ok){for(const v of VEH){if(v.type!==m.key||(v.g.userData&&v.g.userData.rkm))continue;try{ok?swap(v,m):toCng(v)}catch(e){console.warn('রিক্সা ট্রাফিক',e)}}}

/* ---------------- "🛺 রিক্সা" বাটন (bikesec.js-এর মতো) ---------------- */
let rb=null,pv=null,nx=null,last=0,LD=0;
const st=document.createElement('style');
st.textContent='#vs .rn{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#vs .ra{padding:7px 10px!important;min-width:34px;display:none}#vs.rs .ra{display:inline-block}'+
'#rcard{display:none;margin:8px auto 0;max-width:420px;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(255,159,10,.16),rgba(0,0,0,.35));border:1px solid #ff9f0a55;color:#fff;font-size:12px}'+
'#rcard.on{display:block;animation:rcIn .35s ease}@keyframes rcIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}'+
'#rcard .t{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;margin-bottom:6px;gap:8px}#rcard .t b{color:#ff9f0a;font-size:12px;white-space:nowrap}'+
'#rcard .r{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:6px;margin:3px 0}'+
'#rcard .bar{height:7px;border-radius:9px;background:#ffffff1f;overflow:hidden}#rcard .bar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#ff9f0a,#ff5a00);transition:width .5s cubic-bezier(.2,.8,.2,1)}'+
'@media (max-width:820px),(max-height:520px){#vs .rn{max-width:170px}#vs .ra{padding:4px 8px!important}#rcard{padding:6px 10px;font-size:11px;max-width:340px}#rcard .t{font-size:12px}#rcard .r{margin:2px 0}}';
document.head.appendChild(st);
const card=document.createElement('div');card.id='rcard';
const BN=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
/* বাছাইয়ের ঠিক আগে নিজের গতি/ব্রেক ইত্যাদি PCFG.rksa-তে বসে */
const sp=window.setPlayer;
window.setPlayer=function(kind,variant){
 if(kind!=='rksa')return sp.apply(this,arguments);
 const M=RK.models,n=M.length;if(!n)return;
 const vi=(((variant===undefined?(PKIND==='rksa'?PVAR+1:last):variant)%n)+n)%n;
 Object.assign(RK,BASE,REG[M[vi]],{kind:'rksa',models:M});last=vi;
 return sp.call(this,'rksa',vi)};
/* টুকটুকের মোটরের আওয়াজ (বাকি রিক্সা চুপচাপ) */
const es=window.engSet;
if(typeof es==='function')window.engSet=function(kind){if(kind==='rksa'&&PKIND==='rksa'){const c=REG[RK.models[PVAR]];if(c&&c.snd)return es.call(this,c.snd)}return es.apply(this,arguments)};
function bars(k){const R=RK.models.map(m=>REG[m]),c=REG[k];
 const f=key=>{const v=R.map(x=>+x[key]||0),lo=Math.min(...v),hi=Math.max(...v),x=+c[key]||0;return Math.round(30+(hi>lo?(x-lo)/(hi-lo):1)*70)};
 return[['গতি',f('top')],['ত্বরণ',f('acc')],['ব্রেক',f('brk')],['স্টিয়ারিং',f('steer')]]}
function mark(){if(!rb)return;const on=typeof PKIND!=='undefined'&&PKIND==='rksa'&&RK.models.length>0;
 vs.classList.toggle('rs',on);
 if(RK.models.length){const c=REG[RK.models[on?PVAR:last]]||{};rb.textContent=(c.em||'🛺')+' '+(on?c.n:BASE.n);rb.title=on?'চাপুন: পরের রিক্সা':''}
 if(!on){card.classList.remove('on');card.dataset.k='';return}
 const k=RK.models[PVAR],c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info;
 if(card.dataset.k===k)return;card.dataset.k=k;const B=bars(k);
 card.innerHTML='<div class="t"><span>'+REG[k].em+' '+REG[k].n+'</span><b>'+BN(PVAR+1)+'/'+BN(RK.models.length)+' · চাপুন = পরের রিক্সা</b></div>'+B.map(x=>'<div class="r"><span>'+x[0]+'</span><div class="bar"><i></i></div></div>').join('');
 card.classList.remove('on');void card.offsetWidth;card.classList.add('on');
 requestAnimationFrame(()=>requestAnimationFrame(()=>card.querySelectorAll('.bar i').forEach((e,j)=>e.style.width=B[j][1]+'%')))}
function pick(d){if(!RK.models.length)return;setPlayer('rksa',PKIND==='rksa'?PVAR+d:last);if(rb)rb.classList.add('on');vs.querySelectorAll('button[data-k]').forEach(b=>b.classList.toggle('on',b===rb));setTimeout(mark,0)}
function state(){if(!rb)return;const n=RK.models.length;
 if(n){rb.disabled=false;rb.style.opacity=''}
 else if(WAIT.size||!LD){rb.disabled=true;rb.style.opacity=.5;rb.textContent='🛺 লোড হচ্ছে…'}
 else{[rb,pv,nx].forEach(b=>b&&b.parentNode&&b.parentNode.removeChild(b));card.remove();rb=null;return}/* কোনো রিক্সা লোড না হলে বাটন লুকানো */
 card.dataset.k='';mark()}
function setup(){if(!vs)return;rb=vs.querySelector('button[data-k=rksa]');if(!rb)return;rb.classList.add('rn');
 pv=document.createElement('button');pv.className='ra';pv.textContent='◀';pv.title='আগের রিক্সা';pv.onclick=e=>{e.stopPropagation();pick(-1)};
 nx=document.createElement('button');nx.className='ra';nx.textContent='▶';nx.title='পরের রিক্সা';nx.onclick=e=>{e.stopPropagation();pick(1)};
 rb.parentNode.insertBefore(pv,rb);rb.parentNode.insertBefore(nx,rb.nextSibling);
 const vc=document.getElementById('vcard');(vc||vs).insertAdjacentElement('afterend',card);state()}
function add(m){WAIT.delete(m.key);if(REG[m.key])return;REG[m.key]=m.cfg;
 const o=+m.cfg.ord||999;let at=RK.models.length;while(at>0&&(+REG[RK.models[at-1]].ord||999)>o)at--;
 RK.models.splice(at,0,m.key);if(typeof PKIND!=='undefined'&&PKIND==='rksa'&&at<=PVAR)PVAR++;state()}
/* সব মডেল লোড শেষে ট্রাফিকের রিক্সা-স্লট তিন মডেলে সমান ভাগ করা */
function balance(){const ks=MODELS.filter(m=>m.src).map(m=>m.key);if(!ks.length)return;
 const sl=VEH.filter(v=>MB[v.type]&&v.g.userData&&v.g.userData.rkm);
 for(let i=sl.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sl[i],sl[j]]=[sl[j],sl[i]]}
 sl.forEach((v,i)=>{const m=MB[ks[i%ks.length]];if(v.type===m.key)return;try{swap(v,m);const VT=V6.VT[m.key];v.type=m.key;v.k=m.key;v.rad=Math.max(VT.w*.6,VT.l*.3);v.vt=Math.min(20,VT.v*(1.35+Math.random()*.5))}catch(e){console.warn('রিক্সা ট্রাফিক',e)}})}
function fail(m,e){console.warn('রিক্সা লোড হয়নি',m.key,e);WAIT.delete(m.key);fill(m,false);if(!WAIT.size)balance();state()}

/* ---------------- লোড ---------------- */
function load(){const L=new THREE.GLTFLoader();
 MODELS.forEach(m=>{try{L.load(m.url,gl=>{try{
   prep(gl.scene);m.src=gl.scene;
   const root=body(m,true);root.visible=false;PLY[m.key]=root;
   add(m);fill(m,true);if(!WAIT.size)balance();
  }catch(e){fail(m,e)}},undefined,e=>fail(m,e))}catch(e){fail(m,e)}})}
MODELS.forEach(m=>WAIT.add(m.key));
setup();
vs&&vs.addEventListener('click',()=>setTimeout(mark,0));
const go=()=>setTimeout(()=>{load();setTimeout(()=>{LD=1;state()},800)},1200);
if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
