/* bikest.js — রাস্তার ট্রাফিকে আমদানি করা (GLB) বাইকগুলো: ইয়ামাহা FZ16, হার্লে আয়রন ৮৮৩, হার্লে সেভেন্টি-টু, ডুকাটি এক্সডায়াভেল S, বাজাজ পালসার, ইয়ামাহা R15, সুজুকি জিক্সার ২৫০ SF + শুধু-রাস্তার ৫টা (streetbikes.js: CB750F, টুইস্টার ৩০০, নেকেড, ক্যাফে রেসার, পালসার ১৩৫ LS)।
   ঢাকা ও কাপ্তাই দুই ম্যাপেই চলে। পুরনো সাধারণ ট্রাফিক-বাইক (বাইক/ক্রুজার/ফেয়ারিং ইত্যাদি) আগের মতোই থাকে — এখান থেকে কিছু জায়গায় নতুন মডেল বসে।
   বাইকগুলো bikes1–5.js-এর বানানো মডেলের কপি (আরোহীসহ), তাই ওই ফাইলগুলো বদলাতে হয়নি। কোনো বাইক লোড না হলে সেটা বাদ পড়ে।
   ফোনে ভারী হলে: নিচের MAXG (একসঙ্গে সর্বোচ্চ কয়টা নতুন বাইক) কমান, আর PROB (কতবার নতুন মডেল বসবে) কমান।
   বাদ দিতে: index.html থেকে bikest.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPBT||typeof THREE==='undefined'||typeof VEH==='undefined'||typeof PLY==='undefined'||typeof sc==='undefined'||typeof placeNear!=='function')return;
window.__BPBT=1;
const KEYS=['fz16','iron883','hd72','xdiavel','pulsar','r15','gixxer','st_cb750','st_twister','st_naked','st_cafe','st_p135'];
const RT=k=>PLY[k]||(window.BPST&&BPST.roots[k]);/* st_* = শুধু-রাস্তার বাইক (streetbikes.js) */
const BT={bikeA:1,bikeB:1,crz:1,thump:1,nkd:1,sfb:1,rr:1};/* যে ট্রাফিক-জায়গাগুলোতে বাইক চলে */
const MAXG=8,PROB=.7;
const slots=[];
for(const v of VEH)if(BT[v.type]){v.bOld=v.g;slots.push(v)}
if(!slots.length)return;
const POOL={},SRC={};
function pathOf(root,o){const a=[];while(o&&o!==root){const p=o.parent;if(!p)return null;a.unshift(p.children.indexOf(o));o=p}return a}
function follow(root,a){let o=root;for(const i of a){o=o&&o.children[i]}return o}
function prep(k){/* প্লেয়ার-বাইকের রুট থেকে কপির নকশা: চাকা, আরোহী, বিম-এর অবস্থান */
 const R=RT(k);if(!R||!R.userData||!R.userData.wheels)return null;
 return {R,rp:R.userData.rdr?pathOf(R,R.userData.rdr):null,bp:R.userData.beam?pathOf(R,R.userData.beam):null}}
function snap(R){/* userData-তে লুপ/বড় অবজেক্ট থাকলে clone ভেঙে যায়: কিছুক্ষণের জন্য সরিয়ে কপি করি */
 const st=[];R.traverse(o=>{st.push([o,o.userData]);o.userData=(o.userData&&o.userData.r!==undefined)?{r:o.userData.r}:{}});
 let c;try{c=R.clone(true)}finally{for(const [o,u] of st)o.userData=u}
 return c}
function make(k){const S=SRC[k]||(SRC[k]=prep(k));if(!S)return null;
 const inner=snap(S.R);inner.visible=true;
 if(S.bp){const bm=follow(inner,S.bp);if(bm&&bm.parent)bm.parent.remove(bm)}/* রাতের বিম শুধু প্লেয়ারের */
 const g=new THREE.Group();g.add(inner);
 const ws=[];inner.traverse(o=>{if(o.name&&/^wheel_(F|R)$/.test(o.name)){const r=(o.userData&&o.userData.r)||.3;ws.push({o,r:-r})}});
 g.userData.wheels=ws;g.userData.pol=1;g.userData.hasGlass=1;g.userData.bkm=k;
 if(S.rp){const h=follow(inner,S.rp);if(h)g.userData.rdr=h}
 return g}
function avail(){return KEYS.filter(k=>{const R=RT(k);return R&&R.userData&&R.userData.wheels})}
function take(k){const p=POOL[k]||(POOL[k]=[]);return p.pop()||make(k)}
function give(g){const k=g.userData.bkm;if(g.parent)g.parent.remove(g);g.visible=false;{const h=g.userData.rdr;if(h&&h.parent!==g&&h.parent!==g.children[0])return}/* আরোহী উড়ে গিয়ে থাকলে এই কপি আর ব্যবহার করব না */(POOL[k]||(POOL[k]=[])).push(g)}
const isG=v=>v.g!==v.bOld;
const cntG=()=>{let n=0;for(const v of slots)if(isG(v))n++;return n};
function toOld(v){const cur=v.g,old=v.bOld;old.visible=cur.visible;old.position.copy(cur.position);old.rotation.copy(cur.rotation);sc.add(old);v.g=old;give(cur)}
function toNew(v,k){const cur=v.g,ng=take(k);if(!ng)return false;
 ng.visible=cur.visible;ng.position.copy(cur.position);ng.position.y=0;ng.rotation.set(0,cur.rotation.y,0);
 if(isG(v)){give(cur)}else if(cur.parent)cur.parent.remove(cur);
 sc.add(ng);v.g=ng;return true}
function decide(v){const A=avail();if(!A.length)return;
 const was=isG(v);
 if(Math.random()<PROB&&(was||cntG()<MAXG)){try{toNew(v,A[Math.floor(Math.random()*A.length)])}catch(e){console.warn('bikest',e)}}
 else if(was){try{toOld(v)}catch(e){console.warn('bikest',e)}}}
const po=window.placeNear;
window.placeNear=function(v){const r=po.apply(this,arguments);if(r&&v.bOld&&BT[v.type])decide(v);return r};
let filled=0;
function fill(){/* লোড শেষে রাস্তায় আগে থেকে থাকা বাইকগুলোর কিছু বদলে নতুন মডেল */
 for(const v of slots){if(v.rd||v.cr)continue;if(cntG()>=MAXG)break;if(Math.random()<PROB*.6){const A=avail();if(!A.length)break;try{toNew(v,A[Math.floor(Math.random()*A.length)])}catch(e){console.warn('bikest',e)}}}}
let tries=0;
const tm=setInterval(()=>{tries++;const n=avail().length;if(n&&!filled){filled=1;fill()}if(n>=KEYS.length||tries>80)clearInterval(tm)},1500);
})();
