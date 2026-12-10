/* gta.js - GTA-style upgrade layer (stage 1: on-foot is NOT a vehicle). Hooks only; no edits to vehicle physics. */
(function(){'use strict';
const foot=()=>window.BPCHAR&&window.BPCHAR.mode!=='veh';
/* traffic-car contact uses the player's vehicle box + S.vf; on foot it must not run */
if(typeof window.npcContact==='function'){const _nc=window.npcContact;window.npcContact=function(v){if(foot())return;return _nc.apply(this,arguments)}}
/* ================= stage 2: cameras (B rear view, V first person) ================= */
const C={rear:false,fpp:false,bob:0,eye:new THREE.Vector3(),tmp:new THREE.Vector3()};
const typing=e=>e.target&&e.target.tagName==='INPUT';
const gate=()=>typeof G!=='undefined'&&G.started&&!G.over;
addEventListener('keydown',e=>{if(typing(e)||e.repeat)return;const k=e.key.toLowerCase();
 if(k==='b'&&gate()){C.rear=true;e.preventDefault()}
 else if(k==='v'&&gate()){C.fpp=!C.fpp;e.preventDefault();syncBtns()}});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='b')C.rear=false});
addEventListener('blur',()=>{C.rear=false});
function hideHead(on){const M=window.BPCHAR;if(!M||!M.B||!M.B.Head)return;const h=M.B.Head,s=on?.001:1;if(h.scale.x!==s)h.scale.setScalar(s)}
function eyeFoot(M){return C.eye.set(S.x,M.y+1.62,S.z)}
function eyeSeat(M){const si=M.seat;if(!si)return null;const hx=si.hip[0],hy=si.hip[1]+(si.c==='bike'?.78:.7)*si.s,hz=si.hip[2]-.12*si.s;return bus.localToWorld(C.eye.set(hx,hy,hz))}
const prev=window.BPBUSTCAM;
window.BPBUSTCAM=function(dt){if(prev)prev(dt);const M=window.BPCHAR;if(!M||!gate()){hideHead(false);return}
 dt=Math.min(dt||.016,.05);const mode=M.mode,f=[Math.sin(S.h),-Math.cos(S.h)];
 let fppOn=C.fpp&&!C.rear&&(mode==='foot'||(mode==='veh'&&M.seat));
 if(C.rear){/* GTA-style look-behind: camera ahead of the vehicle/character, looking back along the road */
  const d=mode==='foot'?3.2:Math.max(3,(PV.cd||6)*.55),h=mode==='foot'?1.6:Math.max(1.6,(PV.ch||1.8)*.8);
  cam.position.set(S.x+f[0]*d,ELV.y+h+(mode==='foot'?M.y-ELV.y:0),S.z+f[1]*d);cam.lookAt(S.x-f[0]*30,ELV.y+h*.7,S.z-f[1]*30);cam.fov=70;cam.updateProjectionMatrix();
  if(typeof SKY!=='undefined')SKY.position.copy(cam.position);hideHead(false);return}
 if(!fppOn){hideHead(false);return}
 const e=mode==='foot'?eyeFoot(M):eyeSeat(M);if(!e){hideHead(false);return}
 hideHead(true);
 let yaw,pit;
 if(mode==='foot'){yaw=S.h+M.camOff;pit=-(M.camPitch-.24)*1.3;C.bob+=dt*(Math.abs(M.speed)*2.2);e.y+=Math.sin(C.bob)*.025*Math.min(1,Math.abs(M.speed)/3)}
 else{yaw=S.h;pit=-.06;e.y+=(Math.random()-.5)*.003*Math.min(1,Math.abs(S.vf)/15)}
 const fx=Math.sin(yaw),fz=-Math.cos(yaw),cp_=Math.cos(pit);
 cam.position.copy(e);cam.lookAt(e.x+fx*cp_*5,e.y+Math.sin(pit)*5,e.z+fz*cp_*5);
 cam.fov=mode==='foot'?72:75;cam.updateProjectionMatrix();if(typeof SKY!=='undefined')SKY.position.copy(cam.position);cp.copy(cam.position)};
/* touch buttons */
let bF,bR;function syncBtns(){if(bF)bF.style.background=C.fpp?'rgba(255,214,10,.9)':''}
function mk(id,txt,top,title){const b=document.createElement('button');b.id=id;b.className='b';b.textContent=txt;b.title=title;b.style.cssText='left:8px;top:calc(var(--st,0px) + '+top+'px);z-index:30;width:44px;height:44px;font-size:20px;border-radius:14px;display:none';document.body.appendChild(b);return b}
function initBtns(){if(bF)return;bF=mk('bFP','👁',262,'ফার্স্ট পারসন (V)');bR=mk('bRV','🔙',312,'পেছনে দেখুন (B)');
 bF.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();C.fpp=!C.fpp;syncBtns()});
 const on=e=>{e.preventDefault();e.stopPropagation();C.rear=true},off=()=>{C.rear=false};bR.addEventListener('pointerdown',on);bR.addEventListener('pointerup',off);bR.addEventListener('pointercancel',off);bR.addEventListener('pointerleave',off)}
setInterval(()=>{if(!document.body)return;initBtns();const sh=gate()?'block':'none';if(bF.style.display!==sh){bF.style.display=sh;bR.style.display=sh}},500);
window.BPGTA={foot,v:1,cam:C};
})();
