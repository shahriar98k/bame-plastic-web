/* bikesec.js — "🏍️ বাইক" বাটন: ঢাকা ও কাপ্তাই দুই ম্যাপেই আমদানি করা (GLB) সব বাইক এই এক বাটনে।
   বাটনে চাপলেই পরের বাইক, পাশে ◀ ▶ দিয়ে আগে/পরে; নিচে ছোট কার্ড: বাইকের নম্বর আর গতি/ত্বরণ/ব্রেক/স্টিয়ারিং বার।
   পুরোনো সাধারণ বাইকগুলো (লাল/নীল ইত্যাদি) আর বাছাই করা যায় না, কিন্তু রাস্তার ট্রাফিকে আগের মতোই চলে।
   নতুন বাইক: bikesN.js ফাইল (bikes1.js-এর মতো), index.html-এ এই ফাইলের পরে (ui.js-এর আগে) বসান — এই ফাইল বদলাতে হবে না।
   কোনো বাইক লোড না হলে বাইক বাটন লুকিয়ে যায়। */
(function(){
const vs=document.getElementById('vs');if(!vs||typeof PCFG==='undefined'||!PCFG.bike||typeof setPlayer!=='function')return;
const BK=PCFG.bike,BASE=Object.assign({},BK),REG={},WAIT=new Set();
BK.models=[];/* পুরোনো বাইক মডেলগুলো আর প্লেয়ারের জন্য নয় */
const st=document.createElement('style');
st.textContent='#vs .bn{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#vs .ba{padding:7px 10px!important;min-width:34px;display:none}#vs.bs .ba{display:inline-block}'+
'#bcard{display:none;margin:8px auto 0;max-width:420px;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(255,214,10,.16),rgba(0,0,0,.35));border:1px solid #ffd60a55;color:#fff;font-size:12px}'+
'#bcard.on{display:block;animation:bcIn .35s ease}@keyframes bcIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}'+
'#bcard .t{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;margin-bottom:6px;gap:8px}#bcard .t b{color:#ffd60a;font-size:12px;white-space:nowrap}'+
'#bcard .r{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:6px;margin:3px 0}'+
'#bcard .bar{height:7px;border-radius:9px;background:#ffffff1f;overflow:hidden}#bcard .bar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#ffd60a,#ff7a00);transition:width .5s cubic-bezier(.2,.8,.2,1)}'+
'@media (max-width:820px),(max-height:520px){#vs .bn{max-width:170px}#vs .ba{padding:4px 8px!important}#bcard{padding:6px 10px;font-size:11px;max-width:340px}#bcard .t{font-size:12px}#bcard .r{margin:2px 0}}';
document.head.appendChild(st);
const card=document.createElement('div');card.id='bcard';
const BN=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
let bb=null,pv=null,nx=null,last=0,LD=0;/* LD: পেজ লোডের পর সব বাইক ফাইল নিজেদের নাম জানিয়েছে */
/* প্রতিটি বাইকের নিজস্ব গতি/ব্রেক ইত্যাদি: বাইক বাছাইয়ের ঠিক আগে PCFG.bike-এ বসে */
const sp=window.setPlayer;
window.setPlayer=function(kind,variant){
 if(kind!=='bike')return sp.apply(this,arguments);
 const M=BK.models,n=M.length;if(!n)return;
 const vi=(((variant===undefined?(PKIND==='bike'?PVAR+1:last):variant)%n)+n)%n;
 Object.assign(BK,BASE,REG[M[vi]],{kind:'bike',models:M});last=vi;
 return sp.call(this,'bike',vi)};
function bars(k){const R=BK.models.map(m=>REG[m]),c=REG[k];
 const f=key=>{const v=R.map(x=>+x[key]||0),lo=Math.min(...v),hi=Math.max(...v),x=+c[key]||0;return Math.round(30+(hi>lo?(x-lo)/(hi-lo):1)*70)};
 return[['গতি',f('top')],['ত্বরণ',f('acc')],['ব্রেক',f('brk')],['স্টিয়ারিং',f('steer')]]}
function mark(){if(!bb)return;const on=typeof PKIND!=='undefined'&&PKIND==='bike'&&BK.models.length>0;
 vs.classList.toggle('bs',on);
 if(BK.models.length){const c=REG[BK.models[on?PVAR:last]]||{};bb.textContent=(c.em||'🏍️')+' '+(on?c.n:'বাইক');bb.title=on?'চাপুন: পরের বাইক':''}
 if(!on){card.classList.remove('on');card.dataset.k='';return}
 const k=BK.models[PVAR],c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info;
 if(card.dataset.k===k)return;card.dataset.k=k;const B=bars(k);
 card.innerHTML='<div class="t"><span>'+REG[k].em+' '+REG[k].n+'</span><b>'+BN(PVAR+1)+'/'+BN(BK.models.length)+' · চাপুন = পরের বাইক</b></div>'+B.map(x=>'<div class="r"><span>'+x[0]+'</span><div class="bar"><i></i></div></div>').join('');
 card.classList.remove('on');void card.offsetWidth;card.classList.add('on');
 requestAnimationFrame(()=>requestAnimationFrame(()=>card.querySelectorAll('.bar i').forEach((e,j)=>e.style.width=B[j][1]+'%')))}
function pick(d){if(!BK.models.length)return;setPlayer('bike',PKIND==='bike'?PVAR+d:last);if(bb)bb.classList.add('on');vs.querySelectorAll('button[data-k]').forEach(b=>b.classList.toggle('on',b===bb));setTimeout(mark,0)}
function state(){if(!bb)return;const n=BK.models.length;
 if(n){bb.disabled=false;bb.style.opacity=''}
 else if(WAIT.size||!LD){bb.disabled=true;bb.style.opacity=.5;bb.textContent='🏍️ লোড হচ্ছে…'}
 else{[bb,pv,nx].forEach(b=>b&&b.parentNode&&b.parentNode.removeChild(b));card.remove();bb=null;return}/* কোনো বাইক নেই: বাটন লুকানো */
 card.dataset.k='';mark()}
function setup(){bb=vs.querySelector('button[data-k=bike]');if(!bb)return;bb.classList.add('bn');
 pv=document.createElement('button');pv.className='ba';pv.textContent='◀';pv.title='আগের বাইক';pv.onclick=e=>{e.stopPropagation();pick(-1)};
 nx=document.createElement('button');nx.className='ba';nx.textContent='▶';nx.title='পরের বাইক';nx.onclick=e=>{e.stopPropagation();pick(1)};
 bb.parentNode.insertBefore(pv,bb);bb.parentNode.insertBefore(nx,bb.nextSibling);
 const vc=document.getElementById('vcard');(vc||vs).insertAdjacentElement('afterend',card);state()}
window.BPBIKE={
 wait(k){WAIT.add(k);state()},
 add(k,cfg){WAIT.delete(k);if(REG[k])return;REG[k]=cfg;/* cfg.ord = দেখানোর ক্রম (ছোট আগে); না দিলে শেষে */
  const o=+cfg.ord||999;let at=BK.models.length;while(at>0&&(+REG[BK.models[at-1]].ord||999)>o)at--;
  BK.models.splice(at,0,k);if(typeof PKIND!=='undefined'&&PKIND==='bike'&&at<=PVAR)PVAR++;
  try{PENG[k]='bike'}catch(e){}state()},
 fail(k){WAIT.delete(k);state()}};
setup();
const ld=()=>setTimeout(()=>{LD=1;state()},500);if(document.readyState==='complete')ld();else window.addEventListener('load',ld);
vs.addEventListener('click',()=>setTimeout(mark,0));
})();
