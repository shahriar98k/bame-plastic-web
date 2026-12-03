/* boatsec.js — "🚤 বোট" বাটন (শুধু কাপ্তাই ম্যাপে): ৫ রকম বোট এই এক বাটনে।
   বাটনে চাপলেই পরের বোট, পাশে ◀ ▶ দিয়ে আগে/পরে; নিচে ছোট কার্ড: বোটের নম্বর আর গতি/ত্বরণ/ব্রেক/স্টিয়ারিং বার।
   পুরোনো বোট আর নেই। নতুন বোট: boats1.js-এর মতো ফাইল, index.html-এ এই ফাইলের পরে (ui.js-এর আগে) বসান।
   কোনো বোট লোড না হলে বোট বাটন লুকিয়ে যায়। (কাঠামো boatsec.js-এর মতো) */
(function(){
const vs=document.getElementById('vs');if(!vs||typeof PCFG==='undefined'||!PCFG.boat||typeof setPlayer!=='function')return;
const BK=PCFG.boat,BASE=Object.assign({},BK),REG={},WAIT=new Set();
BK.models=[];/* পুরোনো বোট মডেলগুলো আর প্লেয়ারের জন্য নয় */
const st=document.createElement('style');
st.textContent='#vs .tn{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#vs .ta{padding:7px 10px!important;min-width:34px;display:none}#vs.ts .ta{display:inline-block}'+
'#tcard{display:none;margin:8px auto 0;max-width:420px;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(255,214,10,.16),rgba(0,0,0,.35));border:1px solid #ffd60a55;color:#fff;font-size:12px}'+
'#tcard.on{display:block;animation:tcIn .35s ease}@keyframes tcIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}'+
'#tcard .t{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;margin-bottom:6px;gap:8px}#tcard .t b{color:#ffd60a;font-size:12px;white-space:nowrap}'+
'#tcard .r{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:6px;margin:3px 0}'+
'#tcard .bar{height:7px;border-radius:9px;background:#ffffff1f;overflow:hidden}#tcard .bar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#ffd60a,#ff7a00);transition:width .5s cubic-bezier(.2,.8,.2,1)}'+
'@media (max-width:820px),(max-height:520px){#vs .tn{max-width:170px}#vs .ta{padding:4px 8px!important}#tcard{padding:6px 10px;font-size:11px;max-width:340px}#tcard .t{font-size:12px}#tcard .r{margin:2px 0}}';
document.head.appendChild(st);
const card=document.createElement('div');card.id='tcard';
const BN=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
let bb=null,pv=null,nx=null,last=0,LD=0;/* LD: পেজ লোডের পর সব বোট ফাইল নিজেদের নাম জানিয়েছে */
/* প্রতিটি বোটের নিজস্ব গতি/ব্রেক ইত্যাদি: বোট বাছাইয়ের ঠিক আগে PCFG.boat-এ বসে */
const sp=window.setPlayer;
window.setPlayer=function(kind,variant){
 if(kind!=='boat')return sp.apply(this,arguments);
 const M=BK.models,n=M.length;if(!n)return;
 const vi=(((variant===undefined?(PKIND==='boat'?PVAR+1:last):variant)%n)+n)%n;
 Object.assign(BK,BASE,REG[M[vi]],{kind:'boat',models:M});last=vi;
 return sp.call(this,'boat',vi)};
function bars(k){const R=BK.models.map(m=>REG[m]),c=REG[k];
 const f=key=>{const v=R.map(x=>+x[key]||0),lo=Math.min(...v),hi=Math.max(...v),x=+c[key]||0;return Math.round(30+(hi>lo?(x-lo)/(hi-lo):1)*70)};
 return[['গতি',f('top')],['ত্বরণ',f('acc')],['ব্রেক',f('brk')],['স্টিয়ারিং',f('steer')]]}
function mark(){if(!bb)return;const on=typeof PKIND!=='undefined'&&PKIND==='boat'&&BK.models.length>0;
 vs.classList.toggle('ts',on);
 if(BK.models.length){const c=REG[BK.models[on?PVAR:last]]||{};bb.textContent=(c.em||'🚤')+' '+(on?c.n:'বোট');bb.title=on?'চাপুন: পরের বোট':''}
 if(!on){card.classList.remove('on');card.dataset.k='';return}
 const k=BK.models[PVAR],c1=document.getElementById('c1');if(c1)c1.textContent=PV.em+' '+PV.n+' · '+PV.info;
 if(card.dataset.k===k)return;card.dataset.k=k;const B=bars(k);
 card.innerHTML='<div class="t"><span>'+REG[k].em+' '+REG[k].n+'</span><b>'+BN(PVAR+1)+'/'+BN(BK.models.length)+' · চাপুন = পরের বোট</b></div>'+B.map(x=>'<div class="r"><span>'+x[0]+'</span><div class="bar"><i></i></div></div>').join('');
 card.classList.remove('on');void card.offsetWidth;card.classList.add('on');
 requestAnimationFrame(()=>requestAnimationFrame(()=>card.querySelectorAll('.bar i').forEach((e,j)=>e.style.width=B[j][1]+'%')))}
function pick(d){if(!BK.models.length)return;setPlayer('boat',PKIND==='boat'?PVAR+d:last);if(bb)bb.classList.add('on');vs.querySelectorAll('button[data-k]').forEach(b=>b.classList.toggle('on',b===bb));setTimeout(mark,0)}
function state(){if(!bb)return;const n=BK.models.length;
 if(n){bb.disabled=false;bb.style.opacity=''}
 else if(WAIT.size||!LD){bb.disabled=true;bb.style.opacity=.5;bb.textContent='🚤 লোড হচ্ছে…'}
 else{[bb,pv,nx].forEach(b=>b&&b.parentNode&&b.parentNode.removeChild(b));card.remove();bb=null;return}/* কোনো বোট নেই: বাটন লুকানো */
 card.dataset.k='';mark()}
function setup(){bb=vs.querySelector('button[data-k=boat]');if(!bb)return;bb.classList.add('tn');
 pv=document.createElement('button');pv.className='ta';pv.textContent='◀';pv.title='আগের বোট';pv.onclick=e=>{e.stopPropagation();pick(-1)};
 nx=document.createElement('button');nx.className='ta';nx.textContent='▶';nx.title='পরের বোট';nx.onclick=e=>{e.stopPropagation();pick(1)};
 bb.parentNode.insertBefore(pv,bb);bb.parentNode.insertBefore(nx,bb.nextSibling);
 const vc=document.getElementById('vcard');(vc||vs).insertAdjacentElement('afterend',card);state()}
window.BPBOAT={
 wait(k){WAIT.add(k);state()},
 add(k,cfg){WAIT.delete(k);if(REG[k])return;REG[k]=cfg;/* cfg.ord = দেখানোর ক্রম (ছোট আগে); না দিলে শেষে */
  const o=+cfg.ord||999;let at=BK.models.length;while(at>0&&(+REG[BK.models[at-1]].ord||999)>o)at--;
  BK.models.splice(at,0,k);if(typeof PKIND!=='undefined'&&PKIND==='boat'&&at<=PVAR)PVAR++;
  try{PENG[k]='boat'}catch(e){}state()},
 fail(k){WAIT.delete(k);state()}};
setup();
const ld=()=>setTimeout(()=>{LD=1;state()},500);if(document.readyState==='complete')ld();else window.addEventListener('load',ld);
vs.addEventListener('click',()=>setTimeout(mark,0));
})();
