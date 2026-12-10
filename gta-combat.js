/* gta-combat.js - on-foot melee (LMB punch / RMB kick), pedestrian reactions, light blood, witness reports.
   Hooks only (window.BPBUSTCAM chain, crime()). Foot player is NOT a vehicle (see gta.js). */
(function(){'use strict';
const M=()=>window.BPCHAR,foot=()=>{const m=M();return m&&m.mode==='foot'&&typeof G!=='undefined'&&G.started&&!G.over};
const P={hp:100,cdA:0,cdH:0,atk:null,ko:0,ped:new WeakMap(),list:[],t:0};
window.BPCOMBAT=P;
/* ---------- tiny blood pool (24 quads, shared material) ---------- */
const bmat=new THREE.MeshBasicMaterial({color:0xb01018,transparent:true,depthWrite:false,side:THREE.DoubleSide}),bgeo=new THREE.PlaneGeometry(.09,.09),dgeo=new THREE.CircleGeometry(.22,8);
const BL=[];for(let i=0;i<24;i++){const m=new THREE.Mesh(bgeo,bmat);m.visible=false;m.userData={t:0,vx:0,vy:0,vz:0,decal:0};sc.add(m);BL.push(m)}
const dm=new THREE.MeshBasicMaterial({color:0x7a0a10,transparent:true,opacity:.7,depthWrite:false}),DC=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(dgeo,dm);m.rotation.x=-Math.PI/2;m.visible=false;m.userData.t=0;sc.add(m);DC.push(m)}
let bi=0,di=0;
function blood(x,y,z,n){if(window.BPGTA&&BPGTA.noBlood)return;for(let i=0;i<n;i++){const m=BL[bi++%BL.length];m.visible=true;m.position.set(x,y,z);const u=m.userData;u.t=.55;u.vx=(Math.random()-.5)*2.6;u.vy=1+Math.random()*2;u.vz=(Math.random()-.5)*2.6}
 const d=DC[di++%DC.length];d.visible=true;d.position.set(x+(Math.random()-.5)*.5,ELV.y+.03,z+(Math.random()-.5)*.5);d.userData.t=5;d.scale.setScalar(.6+Math.random()*.6)}
function bloodTick(dt){for(const m of BL){if(!m.visible)continue;const u=m.userData;u.t-=dt;u.vy-=9*dt;m.position.x+=u.vx*dt;m.position.y+=u.vy*dt;m.position.z+=u.vz*dt;m.lookAt(cam.position);if(u.t<=0||m.position.y<ELV.y)m.visible=false}
 for(const d of DC){if(!d.visible)continue;d.userData.t-=dt;dm.opacity=.7;if(d.userData.t<=0)d.visible=false}}
/* ---------- pedestrian state ---------- */
const kinds=['timid','timid','timid','timid','angry','angry','caller','caller','brave','timid'];
function ps(w){let s=P.ped.get(w);if(!s){s={hp:100,k:kinds[(w.id||0)%kinds.length],st:'normal',t:0,ca:0};P.ped.set(w,s);P.list.push(w)}return s}
const pd=(w)=>Math.hypot(w.g.position.x-S.x,w.g.position.z-S.z);
function lay(w,on){w.g.rotation.z=on?1.5:0;w.g.position.y=on?.12:0}
function setSt(w,st,t){const s=ps(w);s.st=st;s.t=t||0;s.ca=0}
function hurtPed(w,dmg,fromX,fromZ,strong){const s=ps(w);if(s.st==='ko')return;s.hp-=dmg;blood(w.g.position.x,1.2,w.g.position.z,strong?8:5);
 try{if(typeof pedSnd==='function')pedSnd(w.fem)}catch(e){}
 const dx=w.g.position.x-fromX,dz=w.g.position.z-fromZ,d=Math.hypot(dx,dz)||1;w.kb={x:dx/d,z:dz/d,t:.25,v:strong?4.5:2.5};
 if(s.hp<=0){setSt(w,'ko',9);toast('😵 অজ্ঞান হয়ে পড়ল',1.5);report(w,150000,'🚑 গুরুতর আহত! পুলিশ খবর পেল',1)}
 else if(strong||s.hp<45){setSt(w,'down',1.6+Math.random())}
 else setSt(w,'stagger',.5);
 report(w,30000,'👊 মারামারি! কেউ দেখে ফেলেছে',0)}
function report(w,amt,msg,force){/* crime only counts if someone can see it (witness) or the victim phones it in */
 const s=ps(w);let wit=force;if(!wit)for(const q of WLK){if(q===w||!q.placed||ps(q).st!=='normal')continue;if(Math.hypot(q.g.position.x-w.g.position.x,q.g.position.z-w.g.position.z)<24){wit=true;const qs=ps(q);if(qs.k!=='brave')qs.k=qs.k==='angry'?'angry':'caller';break}}
 if(!wit&&s.k!=='caller')return;setTimeout(()=>{try{if(G.started&&!G.over)crime(amt,msg,'ped')}catch(e){}},wit?1200:2500)}
/* ---------- attacks ---------- */
function attack(kind){if(!foot()||P.atk||P.cdA>0||P.ko>0)return;const m=M();P.atk={k:kind,t:0,hit:false,dur:kind==='kick'?.55:.4};P.cdA=P.atk.dur+.1}
function strike(kind){const reach=kind==='kick'?1.9:1.55,dmg=kind==='kick'?24:14,fx=Math.sin(S.h),fz=-Math.cos(S.h);let best=null,bd=1e9;
 for(const w of WLK){if(!w.placed||w.cr)continue;const s=ps(w);if(s.st==='ko')continue;const dx=w.g.position.x-S.x,dz=w.g.position.z-S.z,d=Math.hypot(dx,dz);if(d>reach)continue;if((dx*fx+dz*fz)/(d||1)<.35)continue;if(d<bd){bd=d;best=w}}
 if(best)hurtPed(best,dmg,S.x,S.z,kind==='kick')}
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT'||e.repeat)return;const k=e.key.toLowerCase();if(k==='j')attack('punch');else if(k==='k')attack('kick')});
function bindMouse(){const el=R.domElement;let dn=null;
 el.addEventListener('pointerdown',e=>{if(e.button===2){e.preventDefault();attack('kick')}else if(e.button===0)dn={x:e.clientX,y:e.clientY,t:performance.now()}});
 el.addEventListener('pointerup',e=>{if(e.button===0&&dn){const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y);if(mv<6&&performance.now()-dn.t<350)attack('punch');dn=null}});
 el.addEventListener('contextmenu',e=>e.preventDefault())}
bindMouse();
/* ---------- procedural arm / leg swing (added after the animation mixer) ---------- */
function pose(){const m=M();if(!P.atk||!m||!m.B)return;const B=m.B,a=P.atk,u=Math.min(1,a.t/a.dur),s=Math.sin(Math.PI*u);const arm=B.UpperArm_R,low=B.LowerArm_R,leg=B.UpperLeg_R;
 if(a.k==='punch'){if(arm)arm.rotation.x-=s*1.9;if(low)low.rotation.x-=s*.2;if(B.Spine)B.Spine.rotation.y+=s*.25}else{if(leg)leg.rotation.x-=s*1.5;if(B.Spine)B.Spine.rotation.x-=s*.12}}
/* ---------- per-frame ---------- */
const prev=window.BPBUSTCAM;let lastT=performance.now();
window.BPBUSTCAM=function(dt){if(prev)prev(dt);dt=Math.min(dt||.016,.05);bloodTick(dt);if(P.cdA>0)P.cdA-=dt;if(P.cdH>0)P.cdH-=dt;
 if(P.atk){P.atk.t+=dt;if(!P.atk.hit&&P.atk.t>P.atk.dur*.4){P.atk.hit=true;strike(P.atk.k)}pose();if(P.atk.t>=P.atk.dur)P.atk=null}
 if(!(typeof G!=='undefined'&&G.started)||G.over)return;
 const onF=foot();
 for(let i=P.list.length-1;i>=0;i--){const w=P.list[i],s=P.ped.get(w);if(!w.placed){P.ped.delete(w);P.list.splice(i,1);continue}
  if(s.st==='normal'){if(w.cr)continue;
   if(onF&&!w.ch&&!w.fl){const d=pd(w);const sp=Math.abs(M().speed||0);if(d<3&&sp>3.6&&s.k!=='brave'&&Math.random()<dt*2){w.fl=3;toast('🏃 সরে যান!',.8)}}continue}
  s.t-=dt;const p=w.g.position;
  if(w.kb&&w.kb.t>0){w.kb.t-=dt;p.x+=w.kb.x*w.kb.v*dt;p.z+=w.kb.z*w.kb.v*dt;if(typeof blocked==='function'&&blocked(p.x,p.z)){p.x-=w.kb.x*w.kb.v*dt;p.z-=w.kb.z*w.kb.v*dt}}
  if(s.st==='stagger'){w.hold=Math.max(w.hold||0,.3);if(w.vs!==undefined)w.vs=0;if(s.t<=0)react(w,s)}
  else if(s.st==='down'||s.st==='ko'){w.hold=Math.max(w.hold||0,.3);if(w.vs!==undefined)w.vs=0;lay(w,true);if(s.t<=0){lay(w,false);if(s.st==='ko'){setSt(w,'normal');w.fl=0;w.ch=0;PED.spawn(w,150,380)}else react(w,s)}}
  else if(s.st==='flee'){w.fl=Math.max(w.fl||0,.5);if(s.t<=0||pd(w)>40){s.st='normal';w.fl=0;if(s.k==='caller'&&s.called!==1)s.called=0}}
  else if(s.st==='fight'){const d=pd(w);w.ch=1;w.hold=0;s.ca-=dt;
   if(d<1.4&&s.ca<=0&&onF){s.ca=1.1;try{PED.act(w,'punch')}catch(e){}if(P.cdH<=0&&P.atk==null||true){hurtPlayer(s.k==='brave'?9:6,w)}}
   if(s.t<=0||d>26||!onF){s.st='normal';w.ch=0;w.vs=0;try{PED.spawn(w,150,380)}catch(e){}}}}
 if(P.ko>0){P.ko-=dt;if(P.ko<=0){P.hp=50;const f=document.getElementById('gtaKO');if(f)f.style.opacity=0;toast('🏥 জ্ঞান ফিরল — চিকিৎসায় ৳২০,০০০ গেল',3)}}
 else if(P.hp<100&&onF)P.hp=Math.min(100,P.hp+dt*1.2);
 hpUI()}
function react(w,s){/* decide how the pedestrian answers once they stand up */
 if(s.k==='angry'||s.k==='brave'){s.st='fight';s.t=14;w.fl=0;toast(s.k==='brave'?'😤 পাল্টা মারতে আসছে!':'😡 রেগে তেড়ে আসছে!',1.4)}
 else{s.st='flee';s.t=10;w.fl=10;if(s.k==='caller'){toast('📞 পুলিশকে ফোন করছে...',1.6)}}}
function hurtPlayer(d,w){if(P.ko>0||P.cdH>0)return;P.cdH=.6;P.hp-=d;blood(S.x,1.3,S.z,3);try{shake(.25)}catch(e){}
 if(P.hp<=0){P.hp=0;P.ko=4;try{G.loss+=20000}catch(e){}const f=document.getElementById('gtaKO');if(f)f.style.opacity=1;toast('😵 অজ্ঞান হয়ে গেলেন…',2.5)}}
/* ---------- HUD + touch buttons ---------- */
let hpEl,koEl,bP,bK;
function ui(){if(hpEl)return;hpEl=document.createElement('div');hpEl.id='gtaHp';hpEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--st,0px) + 8px);width:120px;height:8px;border-radius:5px;background:rgba(0,0,0,.5);border:1px solid #fff;z-index:31;display:none;overflow:hidden';hpEl.innerHTML='<i style="display:block;height:100%;width:100%;background:#e53935"></i>';document.body.appendChild(hpEl);
 koEl=document.createElement('div');koEl.id='gtaKO';koEl.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1s;pointer-events:none;z-index:40';document.body.appendChild(koEl);
 const mk=(id,t,bottom,fn)=>{const b=document.createElement('button');b.id=id;b.className='b';b.textContent=t;b.style.cssText='left:98px;bottom:calc(var(--sb,0px) + '+bottom+'px);z-index:30;width:52px;height:52px;font-size:24px;border-radius:50%;display:none';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});document.body.appendChild(b);return b};
 bP=mk('bPN','👊',150,()=>attack('punch'));bK=mk('bKK','🦶',90,()=>attack('kick'))}
function hpUI(){if(!document.body)return;ui();const on=foot(),show=on&&(P.hp<100||P.list.some(w=>{const s=P.ped.get(w);return s&&s.st==='fight'}))?'block':'none';if(hpEl.style.display!==show)hpEl.style.display=show;if(show==='block')hpEl.firstChild.style.width=Math.max(0,P.hp)+'%';const b=on?'block':'none';if(bP.style.display!==b){bP.style.display=b;bK.style.display=b}}
})();
