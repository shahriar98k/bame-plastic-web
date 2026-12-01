/* carsec.js — "🚗 গাড়ি" সেকশন: ঢাকা ও কাপ্তাই দুই ম্যাপেই আমদানি করা (GLB) সব গাড়ি এই সেকশনের ভেতরে।
   পুরোনো সাধারণ গাড়ি (সেডান/স্পোর্টস/এমপিভি) আর বাছাই করা যায় না, কিন্তু রাস্তার ট্রাফিকে আগের মতোই চলে।
   বাস/সিএনজি/বাইক ইত্যাদি বাটন অপরিবর্তিত। বাদ দিতে: index.html থেকে carsec.js-এর লাইনটা মুছুন। */
(function(){
const vs=document.getElementById('vs');if(!vs||typeof PCFG==='undefined'||typeof setPlayer!=='function')return;
const BASE={bus:1,rick:1,auto:1,cng:1,bike:1,cycle:1,mtb:1,car:1,boat:1};
const st=document.createElement('style');
st.textContent='#vsc{display:none;flex-wrap:wrap;gap:6px;justify-content:center;max-height:132px;overflow-y:auto;margin-top:6px;padding:6px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid #fff3}'+
'#vsc.open{display:flex}#vsc .h{width:100%;text-align:center;font-size:12px;font-weight:700;color:#ffd60a}'+
'#vsc button{font:inherit;font-weight:700;font-size:13px;padding:6px 11px;border-radius:999px;border:2px solid #fff4;background:rgba(255,255,255,.1);color:#fff}'+
'#vsc button.on{background:#ffd60a;color:#111;border-color:#ffd60a}'+
'@media (max-width:820px),(max-height:520px){#vsc{max-height:96px}#vsc button{padding:4px 9px;font-size:12px}}';
document.head.appendChild(st);
const sec=document.createElement('div');sec.id='vsc';sec.innerHTML='<div class="h">🚗 গাড়ি বাছাই করুন</div>';
vs.parentNode.insertBefore(sec,vs.nextSibling);
const imp=()=>[...sec.querySelectorAll('button')];
function mark(){const k=typeof PKIND!=='undefined'?PKIND:'';
 vs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k==='car'?(!BASE[k]):b.dataset.k===k));
 imp().forEach(b=>b.classList.toggle('on',b.dataset.k===k))}
function carBtn(){const b=vs.querySelector('button[data-k=car]');if(!b||b.__sec)return b;b.__sec=1;
 b.textContent='🚗 গাড়ি ▾';
 b.onclick=()=>{if(!imp().length){setPlayer('car');mark();return}/* কোনো গাড়ি লোড না হলে আগের সাধারণ গাড়িই */
  sec.classList.toggle('open');mark()};return b}
function move(){carBtn();
 vs.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;if(!k||BASE[k]||b.__mv)return;b.__mv=1;sec.appendChild(b);
  b.addEventListener('click',()=>setTimeout(mark,0))});mark();autoPick()}
let picked=0;
/* কাপ্তাইয়ে খেলা শুরু হয় সাধারণ গাড়ি দিয়ে — প্রথম আমদানি গাড়ি তৈরি হলেই (খেলা শুরুর আগে) সেটাই বেছে নেওয়া হয় */
function autoPick(){if(picked||typeof PKIND==='undefined'||PKIND!=='car'||(window.G&&G.started))return;
 const b=imp().find(x=>!x.disabled);if(!b)return;picked=1;b.click();setTimeout(mark,0)}
new MutationObserver(move).observe(vs,{childList:true});
new MutationObserver(()=>{autoPick();mark()}).observe(sec,{subtree:true,attributes:true,attributeFilter:['disabled']});
move();
vs.addEventListener('click',()=>setTimeout(mark,0));
})();
