/* kroads.js — কাপ্তাইয়ের রাস্তার সংযোগ ঠিক করে (game1.js-এর আগে চলে; game1.js রাস্তা আঁকার ঠিক আগে KROADS.fix(D) ডাকে)।
   যে রাস্তার মাথা আরেক রাস্তার কাছে এসে থেমে গেছে (গ্যাপ ≤ ২৪ মিটার), তাকে ওই রাস্তার সাথে জোড়া লাগায় এবং
   দুই রাস্তাতেই একই মোড়-বিন্দু বসায় (যাতে গাড়ি/মানুষ মোড়ে ঘুরতে পারে)। বাড়ির ভেতর দিয়ে জোড়া লাগায় না। */
(function(){
if(window.KROADS)return;
const CELL=40,MAXGAP=24;
const K=window.KROADS={nodes:[],stat:{}};
function inPoly(x,z,p){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c}return c}
K.fix=function(D){
 if(!window.KMODE)return;const R=D.r,st={joined:0,snapped:0,skippedBld:0,skippedAngle:0,total:0};
 const B=(D.b||[]).map(b=>{const p=b[2];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1])}return{p,x0,x1,z0,z1}});
 const clear=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/1.5));for(let s=0;s<=n;s++){const x=ax+(bx-ax)*s/n,z=az+(bz-az)*s/n;for(const b of B){if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;if(inPoly(x,z,b.p))return false}}return true};
 const build=()=>{const G=new Map();R.forEach((r,ri)=>{const p=r[1];for(let i=0;i+3<p.length;i+=2){const x0=Math.min(p[i],p[i+2]),x1=Math.max(p[i],p[i+2]),z0=Math.min(p[i+1],p[i+3]),z1=Math.max(p[i+1],p[i+3]);for(let a=Math.floor((x0-1)/CELL);a<=Math.floor((x1+1)/CELL);a++)for(let b=Math.floor((z0-1)/CELL);b<=Math.floor((z1+1)/CELL);b++){const k=a+','+b;let l=G.get(k);if(!l){l=[];G.set(k,l)}l.push(ri,i)}}});return G};
 const nearest=(G,x,z,ex,maxd)=>{let best=null;const seen=new Set();for(let a=Math.floor((x-maxd)/CELL);a<=Math.floor((x+maxd)/CELL);a++)for(let b=Math.floor((z-maxd)/CELL);b<=Math.floor((z+maxd)/CELL);b++){const l=G.get(a+','+b);if(!l)continue;for(let q=0;q<l.length;q+=2){const ri=l[q],i=l[q+1];if(ri===ex)continue;const key=ri*100000+i;if(seen.has(key))continue;seen.add(key);const p=R[ri][1],ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2)),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<maxd&&(!best||d<best.d))best={d,px,pz,ri,i,t}}}return best};
 const inCore=(x,z)=>Math.abs(x)<=3600&&Math.abs(z)<=3200;
 /* সব মাথা, ছোট গ্যাপ আগে */
 let G=build();const ends=[];
 R.forEach((r,ri)=>{const p=r[1];if(p.length<4)return;for(const which of[0,1]){const x=which?p[p.length-2]:p[0],z=which?p[p.length-1]:p[1];if(!inCore(x,z))continue;const q=nearest(G,x,z,ri,MAXGAP);if(q)ends.push({ri,which,d:q.d})}});
 ends.sort((a,b)=>a.d-b.d);st.total=ends.length;
 for(const e of ends){const r=R[e.ri],p=r[1];if(p.length<4)continue;const which=e.which,x=which?p[p.length-2]:p[0],z=which?p[p.length-1]:p[1];
  G=build();const q=nearest(G,x,z,e.ri,MAXGAP);if(!q)continue;
  /* মাথার দিক (রাস্তা যেদিকে এগোচ্ছে) */
  const px2=which?p[p.length-4]:p[2],pz2=which?p[p.length-3]:p[3];let dx=x-px2,dz=z-pz2;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
  const cx=q.px-x,cz=q.pz-z,cl=Math.hypot(cx,cz);
  if(q.d>=1.2){
   if(q.d>=6&&(cx*dx+cz*dz)/cl<.5){st.skippedAngle++;continue}
   if(!clear(x,z,q.px,q.pz)){st.skippedBld++;continue}}
  const tp=R[q.ri][1],sx=tp[q.i],sz=tp[q.i+1],ex=tp[q.i+2],ez=tp[q.i+3];let jx=q.px,jz=q.pz;
  if(Math.hypot(jx-sx,jz-sz)<.8){jx=sx;jz=sz}else if(Math.hypot(jx-ex,jz-ez)<.8){jx=ex;jz=ez}else tp.splice(q.i+2,0,jx,jz);
  if(q.d<1.2){if(which){p[p.length-2]=jx;p[p.length-1]=jz}else{p[0]=jx;p[1]=jz};st.snapped++}
  else{if(which)p.push(jx,jz);else p.unshift(jx,jz);st.joined++}
  K.nodes.push({x:jx,z:jz,ri:e.ri,end:which,w:r[0],tw:R[q.ri][0],tri:q.ri})}
 K.stat=st;console.log('kroads: গ্যাপ জোড়া',st)};
})();
