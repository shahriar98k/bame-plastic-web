/* carsec.js — "🚗 গাড়ি" বাটন: ঢাকা ও কাপ্তাই দুই ম্যাপেই আমদানি করা (GLB) সব গাড়ি এই এক বাটনে।
   বাটনে চাপলেই পরের গাড়ি, পাশে ◀ ▶ দিয়ে আগে/পরে; নিচে ছোট কার্ড: গাড়ির নম্বর আর গতি/ত্বরণ/ব্রেক/স্টিয়ারিং বার।
   পুরোনো সাধারণ গাড়ি (সেডান/স্পোর্টস/এমপিভি) আর বাছাই করা যায় না, কিন্তু রাস্তার ট্রাফিকে আগের মতোই চলে।
   বাস/সিএনজি/বাইক ইত্যাদি বাটন অপরিবর্তিত। বাদ দিতে: index.html থেকে carsec.js-এর লাইনটা মুছুন। */
(function(){
const vs=document.getElementById('vs');if(!vs||typeof PCFG==='undefined'||typeof setPlayer!=='function')return;
const BASE={bus:1,rick:1,auto:1,cng:1,bike:1,cycle:1,mtb:1,car:1,boat:1};
const st=document.createElement('style');
st.textContent='#vsc{display:none}'+
'#vs .cn{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#vs .ar{padding:7px 10px!important;min-width:34px;display:none}#vs.cs .ar{display:inline-block}'+
'#vcard{display:none;margin:8px auto 0;max-width:420px;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(255,214,10,.16),rgba(0,0,0,.35));border:1px solid #ffd60a55;color:#fff;font-size:12px}'+
'#vcard.on{display:block;animation:vcIn .35s ease}@keyframes vcIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}'+
'#vcard .t{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;margin-bottom:6px;gap:8px}#vcard .t b{color:#ffd60a;font-size:12px;white-space:nowrap}'+
'#vcard .r{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:6px;margin:3px 0}'+
'#vcard .bar{height:7px;border-radius:9px;background:#ffffff1f;overflow:hidden}#vcard .bar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#ffd60a,#ff7a00);transition:width .5s cubic-bezier(.2,.8,.2,1)}'+
'@media (max-width:820px),(max-height:520px){#vs .cn{max-width:170px}#vs .ar{padding:4px 8px!important}#vcard{padding:6px 10px;font-size:11px;max-width:340px}#vcard .t{font-size:12px}#vcard .r{margin:2px 0}}';
document.head.appendChild(st);
const sec=document.createElement('div');sec.id='vsc';vs.parentNode.insertBefore(sec,vs.nextSibling);/* লুকানো ঘর: প্রতিটি গাড়ির নিজস্ব বাটন এখানে থাকে */
const card=document.createElement('div');card.id='vcard';sec.parentNode.insertBefore(card,sec.nextSibling);
const BN=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const imp=()=>[...sec.querySelectorAll('button')];
const ready=()=>imp().filter(b=>!b.disabled);
const isImp=k=>!!k&&!BASE[k]&&!!PCFG[k];
let last=null,cb=null,pv=null,nx=null;
function pick(dir){const R=ready();if(!R.length){setPlayer('car');mark();return}/* কোনো গাড়ি লোড না হলে আগের সাধারণ গাড়িই */
 let i=R.findIndex(b=>b.dataset.k===PKIND);
 if(i<0){i=R.findIndex(b=>b.dataset.k===last);if(i<0)i=0}else i=(i+dir+R.length)%R.length;
 R[i].click();last=R[i].dataset.k;setTimeout(mark,0)}
function bars(k){const R=ready().map(b=>PCFG[b.dataset.k]).filter(Boolean),c=PCFG[k];
 const f=(key,inv)=>{const v=R.map(x=>+x[key]||0),lo=Math.min(...v),hi=Math.max(...v),x=+c[key]||0;let t=hi>lo?(x-lo)/(hi-lo):1;if(inv)t=1-t;return Math.round(30+t*70)};
 return[['গতি',f('top')],['ত্বরণ',f('acc')],['ব্রেক',f('brk')],['স্টিয়ারিং',f('steer')]]}
function mark(){const k=typeof PKIND!=='undefined'?PKIND:'',on=isImp(k);
 vs.querySelectorAll('button').forEach(b=>{if(b.dataset.k)b.classList.toggle('on',b.dataset.k==='car'?on:b.dataset.k===k)});
 vs.classList.toggle('cs',on);
 if(cb){const c=on?PCFG[k]:null;cb.textContent=on?(c.em+' '+c.n):'🚗 গাড়ি';cb.title=on?'চাপুন: পরের গাড়ি':''}
 if(!on){card.classList.remove('on');card.dataset.k='';return}
 const R=ready(),i=R.findIndex(b=>b.dataset.k===k);last=k;
 if(card.dataset.k===k)return;card.dataset.k=k;
 const B=bars(k);
 card.innerHTML='<div class="t"><span>'+PCFG[k].em+' '+PCFG[k].n+'</span><b>'+BN(i+1)+'/'+BN(R.length)+' · চাপুন = পরের গাড়ি</b></div>'+B.map(x=>'<div class="r"><span>'+x[0]+'</span><div class="bar"><i></i></div></div>').join('');
 card.classList.remove('on');void card.offsetWidth;card.classList.add('on');
 requestAnimationFrame(()=>requestAnimationFrame(()=>card.querySelectorAll('.bar i').forEach((e,j)=>e.style.width=B[j][1]+'%')))}
function carBtn(){const b=vs.querySelector('button[data-k=car]');if(!b)return;if(b===cb)return;cb=b;b.classList.add('cn');
 b.onclick=()=>pick(1);
 pv=document.createElement('button');pv.className='ar';pv.textContent='◀';pv.title='আগের গাড়ি';pv.onclick=e=>{e.stopPropagation();pick(-1)};
 nx=document.createElement('button');nx.className='ar';nx.textContent='▶';nx.title='পরের গাড়ি';nx.onclick=e=>{e.stopPropagation();pick(1)};
 b.parentNode.insertBefore(pv,b);b.parentNode.insertBefore(nx,b.nextSibling)}
function move(){carBtn();
 vs.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;if(!k||BASE[k]||b.__mv)return;b.__mv=1;sec.appendChild(b)});mark();autoPick()}
let picked=0;
/* কাপ্তাইয়ে খেলা শুরু হয় সাধারণ গাড়ি দিয়ে — প্রথম আমদানি গাড়ি তৈরি হলেই (খেলা শুরুর আগে) সেটাই বেছে নেওয়া হয় */
function autoPick(){if(picked||typeof PKIND==='undefined'||PKIND!=='car'||(window.G&&G.started))return;
 const b=ready()[0];if(!b)return;picked=1;b.click();setTimeout(mark,0)}
let mo=0;new MutationObserver(()=>{if(mo)return;mo=1;try{move()}finally{mo=0}}).observe(vs,{childList:true});
new MutationObserver(()=>{autoPick();card.dataset.k='';mark()}).observe(sec,{subtree:true,attributes:true,attributeFilter:['disabled']});
move();
vs.addEventListener('click',()=>setTimeout(mark,0));
})();
