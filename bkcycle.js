/* bkcycle.js — সাইকেলের আরোহী: রাস্তার সাইকেলে আপলোড করা চরিত্র, নিজের সাইকেলে খেলোয়াড়ের চরিত্র। প্যাডেলে পা ঘোরে।
   বাদ দিতে: index.html থেকে bkcycle.js-এর লাইনটা মুছুন (তাহলে পুরোনো আরোহী ফিরে আসবে)। */
(function(){
if(window.__BPCY||typeof VEH==='undefined'||typeof window.animCycle!=='function'||!window.BPRIDER)return;window.__BPCY=1;
const old=window.animCycle;
window.animCycle=function(g,dt,v,pedal){const c=g.userData.cyc;if(!c||!c.n)return old.apply(this,arguments);
 if(pedal&&v>.25)c.ph+=dt*(v/.35)*.55;c.CK.rotation.x=-c.ph;
 if(c.n.parent===g&&c.n.visible)BPRIDER.pedal(c.n,c.pR,c.pL)};
function dress(g,mine){const c=g.userData.cyc;if(!c||c.n||!c.h||c.h.parent!==g)return;
 if(mine&&BPRIDER.keys().indexOf('muscle')<0)return;
 const mtb=g.userData.k==='mtb',P={hipY:.95,hipZ:.18,lean:mtb?.62:.45,gx:mtb?.26:.22,gy:1.03,gz:-.42,feet:[[.17,.38,-.1],[-.17,.38,.1]]};
 const h=BPRIDER.make(P,mine?'muscle':undefined);if(!h)return;
 g.remove(c.h);g.add(h);c.n=h;c.h=null;BPRIDER.pedal(h,c.pR,c.pL);
 if(!mine){g.userData.rdr=h;g.userData.rdrP=[0,P.hipY,P.hipZ]}else delete g.userData.rdr}
setInterval(()=>{if(BPRIDER.ready()<BPRIDER.all.length-1)return;
 try{for(const k of['cycle','mtb'])if(PLY[k])dress(PLY[k],true);
  for(const v of VEH){const c=v.g.userData.cyc;if(!c||v.rd||v.cr)continue;dress(v.g,false);
   if(c.n){const dx=v.px-S.x,dz=v.pz-S.z;c.n.visible=dx*dx+dz*dz<110*110}}}catch(e){console.warn('bkcycle',e)}},600);
/* প্লেয়ারের সাইকেল/MTB: প্রথম-পুরুষ (তৃতীয়) ক্যামেরায় নিজের শরীর লুকানো: ক্যামেরা মাথার ভিতরে থাকায় মুখ-বুক বিশাল দেখাত */
const _pv=window.BPBUSTCAM;window.BPBUSTCAM=function(dt){if(_pv)_pv(dt);
 try{for(const k of['cycle','mtb']){const g=PLY[k],c=g&&g.userData.cyc;if(c&&c.n&&g.userData.rdr===undefined)c.n.visible=!(typeof cm!=='undefined'&&cm===2&&typeof PKIND!=='undefined'&&PKIND===k)}}catch(e){}};
})();
