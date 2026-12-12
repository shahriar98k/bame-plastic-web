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
/* ---------- real motion-capture clips (Quaternius Universal Animation Library, CC0), retargeted to the player rig ---------- */
const CL={json:null,acts:new WeakMap()};
fetch('models/combat-v1.json').then(r=>r.json()).then(j=>{CL.json=j}).catch(()=>{});
function clipAct(n){const m=M();if(!m||!m.mix||!CL.json||!CL.json['c_'+n])return null;let o=CL.acts.get(m.mix);if(!o){o={};CL.acts.set(m.mix,o)}if(!o[n]){const c=THREE.AnimationClip.parse(CL.json['c_'+n]);const a=m.mix.clipAction(c);a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;o[n]=a}return o[n]}
function playClip(n,o){const a=clipAct(n);if(!a)return null;o=o||{};if(P.clip&&P.clip!==a){P.clip.stop()}
 a.reset();a.enabled=true;a.setEffectiveTimeScale(o.ts||1);if(o.t0)a.time=o.t0;a.setEffectiveWeight(P.bw||0);a.play();P.clip=a;P.bt=1;P.rate=o.fi?1/o.fi:12;return a}
function endClip(fo){P.bt=0;P.rate=fo?1/fo:5}
/* every frame: the clip and the normal locomotion action are blended by hand, because char.js keeps re-enabling its own action */
function blendStep(dt){const m=M();if(!m||!m.A)return;if(!P.clip&&!(P.bw>0))return;
 P.bw+=(P.bt-P.bw)*Math.min(1,(P.rate||10)*dt);if(Math.abs(P.bt-P.bw)<.02)P.bw=P.bt;
 if(P.clip){P.clip.enabled=true;P.clip.setEffectiveWeight(P.bw)}
 for(const k in m.A){const a=m.A[k];if(a===m.cur){a.setEffectiveWeight(1-P.bw)}else if(P.bw>.02&&a.getEffectiveWeight()>0){a.setEffectiveWeight(0)}}
 if(P.bw<=0&&P.bt===0){if(P.clip){P.clip.stop();P.clip=null}if(m.cur)m.cur.setEffectiveWeight(1)}}
const wpos=new THREE.Vector3();P.bw=0;P.bt=0;
function handPos(a){const B=M().B;const h=B[a.hand];if(!h)return null;h.updateWorldMatrix(true,false);return h.getWorldPosition(wpos)}
function endKeep(){/* next combo hit already started its own clip: keep the saved locomotion action */}
function lock(){let best=null,bd=3.4;const fx=Math.sin(S.h),fz=-Math.cos(S.h);for(const w of WLK){if(!w.placed||w.cr)continue;const s=ps(w);if(s.st==='ko'||s.st==='down')continue;const dx=w.g.position.x-S.x,dz=w.g.position.z-S.z,d=Math.hypot(dx,dz);if(d>bd||d<.01)continue;if((dx*fx+dz*fz)/d<.3)continue;bd=d;best=[dx,dz]}if(best){S.h=Math.atan2(best[0],-best[1]);return true}return false}
function attack(kind){if(!foot()||P.ko>0)return;if(P.atk){if(P.atk.t>P.atk.dur*.5&&!P.q)P.q=kind;return}if(P.cdA>0)return;
 const now=performance.now();P.combo=(now-(P.lastEnd||0)<700)?((P.combo||0)+1)%3:0;lock();
 const clipName=(P.combo%2===0)?'Punch_Jab':'Punch_Cross';const ca=kind==='punch'?clipAct(clipName):null;
 let dur=kind==='kick'?.62:(P.combo===2?.62:.46),cl=null;if(ca){dur=ca.getClip().duration;cl=clipName}
 P.atk={k:kind,t:0,hit:false,dur,i:P.combo,lx:Math.sin(S.h),lz:-Math.cos(S.h),clip:cl,done:false};
 if(cl){playClip(cl,{fi:.07});/* contact window comes from the real hand position, see strikeClip() */}
 sfx(120,.05,.05)}
function sfx(f,d,v){try{const A=window.__bpac||(window.__bpac=new(window.AudioContext||window.webkitAudioContext)());const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.setValueAtTime(f,A.currentTime);o.frequency.exponentialRampToValueAtTime(40,A.currentTime+d*3);g.gain.setValueAtTime(v,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d*3);o.connect(g);g.connect(A.destination);o.start();o.stop(A.currentTime+d*3+.02)}catch(e){}}
function strikeClip(a){/* both hands tested; a hit needs the fist to actually reach a pedestrian in front of the player */
 const B=M().B,fx=Math.sin(S.h),fz=-Math.cos(S.h);let hp=null;for(const nm of['Hand_R','Hand_L']){const h=B[nm];if(!h)continue;h.updateWorldMatrix(true,false);const v=h.getWorldPosition(new THREE.Vector3());const f=(v.x-S.x)*fx+(v.z-S.z)*fz;if(f>.55&&(!hp||f>hp.f))hp={v,f}}
 if(!hp)return false;let best=null,bd=.75;
 for(const w of WLK){if(!w.placed||w.cr)continue;const s=ps(w);if(s.st==='ko'||s.st==='down')continue;const dx=w.g.position.x-hp.v.x,dz=w.g.position.z-hp.v.z,d=Math.hypot(dx,dz);if(d>bd)continue;const ox=w.g.position.x-S.x,oz=w.g.position.z-S.z,od=Math.hypot(ox,oz)||1;if((ox*fx+oz*fz)/od<.3)continue;if(Math.abs((w.g.position.y||0)-(hp.v.y-1.2))>1.6&&false)continue;bd=d;best=w}
 if(best){const cb=a.i,big=cb===2;hurtPed(best,big?22:12,S.x,S.z,big);sfx(big?70:100,.08,.25);try{shake(big?.5:.3)}catch(e){}return true}return false}
function strike(kind){const cb=P.atk?P.atk.i:0,reach=kind==='kick'?2.1:1.8,dmg=kind==='kick'?26:(cb===2?24:12),big=kind==='kick'||cb===2,fx=Math.sin(S.h),fz=-Math.cos(S.h);let best=null,bd=1e9;
 for(const w of WLK){if(!w.placed||w.cr)continue;const s=ps(w);if(s.st==='ko')continue;const dx=w.g.position.x-S.x,dz=w.g.position.z-S.z,d=Math.hypot(dx,dz);if(d>reach)continue;if((dx*fx+dz*fz)/(d||1)<.35)continue;if(d<bd){bd=d;best=w}}
 if(best){hurtPed(best,dmg,S.x,S.z,big);sfx(big?70:100,.08,.25);try{shake(big?.7:.4)}catch(e){}}else sfx(220,.03,.03)}
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT'||e.repeat)return;const k=e.key.toLowerCase();if(k==='j')attack('punch');else if(k==='k')attack('kick')});
function bindMouse(){const el=R.domElement;let dn=null;
 el.addEventListener('pointerdown',e=>{if(e.button===2){e.preventDefault();attack('kick')}else if(e.button===0)dn={x:e.clientX,y:e.clientY,t:performance.now()}});
 el.addEventListener('pointerup',e=>{if(e.button===0&&dn){const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y);if(mv<6&&performance.now()-dn.t<350)attack('punch');dn=null}});
 el.addEventListener('contextmenu',e=>e.preventDefault())}
bindMouse();
/* ---------- procedural arm / leg swing (added after the animation mixer) ---------- */
const wv=u=>u<.25?-.35*(u/.25):u<.5?-.35+1.35*((u-.25)/.25):u<.7?1:1-(u-.7)/.3;/* wind-up, strike, hold, recover */
function pose(){const m=M();if(!P.atk||!m||!m.B)return;const B=m.B,a=P.atk,u=Math.min(1,a.t/a.dur),w=wv(u);const rot=(b,ax,v)=>{if(b)b.rotation[ax]+=v};
 if(a.k==='kick'){rot(B.UpperLeg_R,'x',-w*1.75);rot(B.LowerLeg_R,'x',w*.25);rot(B.Hips,'x',w*.18);rot(B.Spine,'x',w*.22);rot(B.UpperArm_L,'z',-w*.8);rot(B.UpperArm_R,'z',w*.8);return}
 const R=a.i%2===0,UA=R?B.UpperArm_R:B.UpperArm_L,LA=R?B.LowerArm_R:B.LowerArm_L,GA=R?B.UpperArm_L:B.UpperArm_R,GL=R?B.LowerArm_L:B.LowerArm_R,H=a.i===2?1.2:1,sd=R?1:-1;
 rot(UA,'x',-w*1.9*H);rot(LA,'x',w>0?.1*w:-.5*w);rot(GA,'x',-.9);rot(GL,'x',-1.1);rot(B.Spine,'y',sd*w*.5*H);rot(B.Chest,'y',sd*w*.35*H);rot(B.Hips,'y',-sd*w*.25);rot(B.Spine,'x',w*.12);if(a.i===2)rot(UA,'z',-sd*w*.5)}
/* ---------- per-frame ---------- */
const prev=window.BPBUSTCAM;let lastT=performance.now();
window.BPBUSTCAM=function(dt){if(prev)prev(dt);dt=Math.min(dt||.016,.05);blendStep(dt);bloodTick(dt);if(P.cdA>0)P.cdA-=dt;if(P.cdH>0)P.cdH-=dt;
 if(P.atk&&P.atk.clip){const a=P.atk;a.t+=dt;const u=a.t/a.dur;
  if(u>.12&&u<.55&&foot()){const sp=1.6*dt,nx=S.x+a.lx*sp,nz=S.z+a.lz*sp;let ok=true;try{ok=!blocked(nx,nz)}catch(e){}for(const w of WLK){if(w.placed&&Math.hypot(w.g.position.x-nx,w.g.position.z-nz)<.7)ok=false}if(ok){S.x=nx;S.z=nz}}
  if(!a.hit&&u>.22&&u<.7){if(strikeClip(a))a.hit=true}
  try{M().speed*=Math.max(0,1-6*dt)}catch(e){}
  if(a.t>=a.dur*.92){P.atk=null;P.lastEnd=performance.now();P.cdA=.02;if(P.q){const q=P.q;P.q=null;attack(q);if(P.atk&&P.atk.clip)return endKeep()}else endClip(.22)}}
 else if(P.atk){const u0=P.atk.t/P.atk.dur;if(u0>.15&&u0<.5&&foot()){const sp=(P.atk.k==='kick'?2.2:3)*dt,nx=S.x+P.atk.lx*sp,nz=S.z+P.atk.lz*sp;let ok=true;try{ok=!blocked(nx,nz)}catch(e){}for(const w of WLK){if(w.placed&&Math.hypot(w.g.position.x-nx,w.g.position.z-nz)<.7)ok=false}if(ok){S.x=nx;S.z=nz}}P.atk.t+=dt;if(!P.atk.hit&&P.atk.t>P.atk.dur*.4){P.atk.hit=true;strike(P.atk.k)}pose();if(P.atk.t>=P.atk.dur){P.atk=null;P.lastEnd=performance.now();P.cdA=.05;if(P.q){const q=P.q;P.q=null;attack(q)}}}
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
 if(P.ko>0){P.ko-=dt;if(P.ko<=.9&&P.deathAt&&clipAct('Death01')&&!P.gettingUp){P.gettingUp=1;const a=clipAct('Death01');a.paused=false;a.setEffectiveTimeScale(-1);a.time=a.getClip().duration-.01;a.enabled=true;P.bt=1;a.play()}
  if(P.ko<=0){P.gettingUp=0;P.deathAt=0;endClip(.25);P.hp=50;const f=document.getElementById('gtaKO');if(f)f.style.opacity=0;toast('🏥 জ্ঞান ফিরল — চিকিৎসায় ৳২০,০০০ গেল',3)}}
 else if(P.hp<100&&onF)P.hp=Math.min(100,P.hp+dt*1.2);
 hpUI()}
function react(w,s){/* decide how the pedestrian answers once they stand up */
 if(s.k==='angry'||s.k==='brave'){s.st='fight';s.t=14;w.fl=0;toast(s.k==='brave'?'😤 পাল্টা মারতে আসছে!':'😡 রেগে তেড়ে আসছে!',1.4)}
 else{s.st='flee';s.t=10;w.fl=10;if(s.k==='caller'){toast('📞 পুলিশকে ফোন করছে...',1.6)}}}
function hurtPlayer(d,w){if(P.ko>0||P.cdH>0)return;P.cdH=.6;P.hp-=d;blood(S.x,1.3,S.z,3);try{shake(.25)}catch(e){}
 if(P.hp>0){if(P.atk){P.atk=null;P.q=null}const n=Math.random()<.4?'Hit_Head':'Hit_Chest';if(playClip(n,{fi:.05})){const dur=clipAct(n).getClip().duration;clearTimeout(P.ht);P.ht=setTimeout(()=>{if(P.ko<=0&&!P.atk)endClip(.15)},dur*900)}}
 else if(clipAct('Death01')){if(P.atk){P.atk=null;P.q=null}playClip('Death01',{fi:.08});P.deathAt=performance.now()}
 if(P.hp<=0){P.hp=0;P.ko=4;try{G.loss+=20000}catch(e){}const f=document.getElementById('gtaKO');if(f)f.style.opacity=1;toast('😵 অজ্ঞান হয়ে গেলেন…',2.5)}}
P.hurt=hurtPlayer;
/* ---------- HUD + touch buttons ---------- */
let hpEl,koEl,bP,bK;
function ui(){if(hpEl)return;hpEl=document.createElement('div');hpEl.id='gtaHp';hpEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--st,0px) + 8px);width:120px;height:8px;border-radius:5px;background:rgba(0,0,0,.5);border:1px solid #fff;z-index:31;display:none;overflow:hidden';hpEl.innerHTML='<i style="display:block;height:100%;width:100%;background:#e53935"></i>';document.body.appendChild(hpEl);
 koEl=document.createElement('div');koEl.id='gtaKO';koEl.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1s;pointer-events:none;z-index:40';document.body.appendChild(koEl);
 const mk=(id,t,bottom,fn)=>{const b=document.createElement('button');b.id=id;b.className='b';b.textContent=t;b.style.cssText='left:98px;bottom:calc(var(--sb,0px) + '+bottom+'px);z-index:30;width:52px;height:52px;font-size:24px;border-radius:50%;display:none';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});document.body.appendChild(b);return b};
 bP=mk('bPN','👊',150,()=>attack('punch'));bK=mk('bKK','🦶',90,()=>attack('kick'))}
function hpUI(){if(!document.body)return;ui();const on=foot(),show=on&&(P.hp<100||P.list.some(w=>{const s=P.ped.get(w);return s&&s.st==='fight'}))?'block':'none';if(hpEl.style.display!==show)hpEl.style.display=show;if(show==='block')hpEl.firstChild.style.width=Math.max(0,P.hp)+'%';const b=on?'block':'none';if(bP.style.display!==b){bP.style.display=b;bK.style.display=b}}
})();
