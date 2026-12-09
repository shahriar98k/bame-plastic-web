/* kcity_cfg.js — কাপ্তাই শহর রূপান্তর: কোন বাড়ির জায়গা নতুন GLB দিয়ে বদলাবে তা ঠিক করে।
   game1.js-এর আগে চলে। শুধু হিসাব করে; মডেল বসায় kcity.js (game1.js-এর পরে)।
   সুরক্ষিত (কখনো ছোঁয়া হবে না): কাপ্তাই ধাবা ও জেটি ঘাট এলাকা (কামাল বোর্ডিং, হোটেল আল রাইহানসহ), কেন্দ্রীয় মসজিদ, কাপ্তাই প্রজেক্ট (বড় মসজিদ) (927,1296)। */
(function(){
/* এলাকা: মিশ্রণ (mix) নামে বাড়ির ধরন ঠিক হয়। কাপ্তাইয়ের গ্রামীণ ঘরের নকশা প্রায় একই — তাই একই ঘর, ভিন্ন রং। */
const ZONES=[
 {n:'ব্রিকফিল্ড',x:2162,z:1803,r:260,mix:'rural',special:1},
 {n:'লগ গেট',x:-925,z:-507,r:130,mix:'bazar'},
 {n:'নতুন বাজার',x:-863,z:-358,r:300,mix:'bazar'},
 {n:'শিল্প এলাকা',x:-593,z:-851,r:300,mix:'industrial'},
 {n:'বাংলা কলোনী',x:1440,z:1513,r:300,mix:'colony'},
 {n:'ফুলবাগান',x:1323,z:1114,r:300,mix:'lake'},
 {n:'প্রজেক্ট এলাকা (সি-ব্লক)',x:927,z:1296,r:300,mix:'project'}];
const MIXES={
 rural:['house','oldhouse','v3','house','stilt','v0','house','v5','house','v1','stilt','v4','house','v2'],
 colony:['house','v0','house','v3','house','projhome','v1','house','v4','house','v5','house','richhome','v2'],
 lake:['house','stilt','v1','house','stilt','v0','house','projhome','v5','stilt','house','v3','house'],
 project:['house','v2','projhome','house','v3','richhome','house','v4','projhome','house','v5','house','v0','richhome','house','v1'],
 bazar:['house','v3','v5','house','v2','projhome','v0','house','v4','richhome','house','v1','v3','house','stilt'],
 industrial:['v3','v5','house','v2','v3','v5','house','v4','v3','v5']};
/* ভারী মডেলের সীমা — মিশ্রণভিত্তিক */
const BIGMIX=['v3','v5','v2','v4','v3','v5','v2'];
const LIM={rural:{oldhouse:2,stilt:3},lake:{stilt:5,projhome:1},colony:{projhome:1,richhome:1},project:{projhome:4,richhome:3},bazar:{projhome:2,richhome:2,stilt:2}};
const PROTECT=[[3,18,120],[927,1296,90]];
const SPECIAL=[
 {k:'school',x:2126,z:1654,max:40},{k:'office',x:2210,z:1678,max:30},
 {k:'garage',x:2259,z:1668,max:25,minRoad:4.5},{k:'gas',x:2269,z:1710,max:40,minRoad:6}];
/* মাপ: [প্রস্থ, উচ্চতা, গভীরতা (মিটার), সর্বনিম্ন স্কেল, সর্বোচ্চ স্কেল] */
const DIM={house:[5,5,5.16,.85,1.35],oldhouse:[7.31,4.26,7.32,.8,1.25],stilt:[7.16,6.26,9.01,.75,1.15],
 projhome:[16.41,5.71,11.7,.62,.9],richhome:[10.26,7.6,10.28,.7,1],
 v0:[9,5.2,8.2,.75,1],v1:[7.8,5.2,8.8,.75,1],v2:[11.7,8.3,13.9,.7,.95],v3:[14,5.8,7.7,.7,1],v4:[7.7,5.8,14,.7,1],v5:[14,5.8,7.7,.7,1],
 office:[1.24,2,2,1,9.5],school:[13.3,5.54,8.11,.7,1.4],gas:[11.19,3.74,5.3,.7,1.3],garage:[12.38,4.82,6.24,.7,1.3],
 villa:[51.2,10.2,42.2,.5,1],block:[54,20.2,32.9,1,1],flats:[37.58,9.4,36.69,1,1],frame:[30.51,17.83,21,1,1]};
/* খোলা জমিতে বড় ভবন: কাঠামো (অসমাপ্ত ভবন) ও ফ্ল্যাট ব্লক — নতুন বাজারে মিশ্রণ, ব্রিকফিল্ডেও একটি */
const FREE=[{k:'villa',cx:2205,cz:1680,r0:55,r1:170,clear:44,roadMin:48,scale:.75},
 {k:'frame',cx:-863,cz:-358,r0:50,r1:300,clear:22,roadMin:24,scale:1},
 {k:'flats',cx:-863,cz:-358,r0:80,r1:330,clear:26,roadMin:28,scale:1},
 {k:'frame',cx:2205,cz:1680,r0:120,r1:300,clear:22,roadMin:24,scale:1},
 /* সি-ব্লক (প্রজেক্ট এলাকা): আধুনিক আবাসিক ব্লক — ৪টি ভবন */
 {k:'block',cx:927,cz:1296,r0:100,r1:300,clear:34,roadMin:36,scale:1}];
const Q=[],used={},mp={},cnt={},gcnt={};
function inZone(x,z){for(const q of ZONES)if(Math.hypot(x-q.x,z-q.z)<q.r)return q;return null}
function claim(x,z,tx,tz,hw,hd,h,isBig){
 if(!window.KMODE)return false;const Z=inZone(x,z);if(!Z)return false;
 for(const p of PROTECT)if(Math.hypot(x-p[0],z-p[1])<p[2])return false;
 let kind=null;
 if(Z.special)for(const s of SPECIAL){if(used[s.k])continue;const d=Math.hypot(x-s.x,z-s.z);if(d>s.max)continue;
  if(s.minRoad&&typeof nrt==='function'&&nrt(x,z)[3]<s.minRoad)continue;
  if(s.k==='office'&&(hw<4.2||hd<4.2))continue;if(s.k==='school'&&(hw<3.8||hd<4))continue;
  used[s.k]=1;kind=s.k;break}
 if(!kind&&isBig){for(const k2 of BIGMIX){const d=DIM[k2];if(Math.min(2*hw/d[0],2*hd/d[2])>=d[3]*.8){kind=k2;break}}if(!kind)kind='v3'}
 if(!kind){const M=MIXES[Z.mix],c=cnt[Z.n]||(cnt[Z.n]={});let p=mp[Z.n]||0;
  for(let j=0;j<M.length;j++){const k2=M[(p+j)%M.length],d=DIM[k2];
   if(Math.min(2*hw/d[0],2*hd/d[2])>=d[3]&&!((LIM[Z.mix]||{})[k2]!==undefined&&(c[k2]||0)>=LIM[Z.mix][k2])){kind=k2;mp[Z.n]=p+j+1;c[k2]=(c[k2]||0)+1;break}}
  if(!kind){kind='house';mp[Z.n]=p+1}}
 const big={office:[1.9,1.9],school:[1.25,1.1],gas:[1.2,1.0],garage:[1.2,1.0]}[kind]||[1,1];
 const c={kind,zone:Z.n,x,z,tx,tz,hw:hw*big[0],hd:hd*big[1],hw0:hw,hd0:hd,h,i:Q.length};Q.push(c);return c}
function rect(c){const nx=-c.tz,nz=c.tx;return[[-c.hw,-c.hd],[c.hw,-c.hd],[c.hw,c.hd],[-c.hw,c.hd]].map(q=>[c.x+c.tx*q[0]+nx*q[1],c.z+c.tz*q[0]+nz*q[1]])}
/* মানচিত্র-তথ্যের (OSM) ভবন: এলাকার ভেতরে হলে নতুন মডেল দিয়ে বদলায়; সংঘর্ষের রেখা game1.js রাখে */
let oi=0;
function claimOsm(p,h){if(!window.KMODE)return false;let cx=0,cz=0;const n=p.length/2;for(let i=0;i<p.length;i+=2){cx+=p[i];cz+=p[i+1]}cx/=n;cz/=n;
 if(!inZone(cx,cz))return false;
 let bl=0,tx=1,tz=0;for(let i=0;i<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[(i+2)%p.length],bz=p[(i+3)%p.length],L=Math.hypot(bx-ax,bz-az);if(L>bl){bl=L;tx=(bx-ax)/L;tz=(bz-az)/L}}
 let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<p.length;i+=2){const u=(p[i]-cx)*tx+(p[i+1]-cz)*tz,v=-(p[i]-cx)*tz+(p[i+1]-cz)*tx;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
 const hw=(u1-u0)/2,hd=(v1-v0)/2;if(hw<2.5||hd<2.5)return false;
 const mx=cx+tx*(u0+u1)/2-tz*(v0+v1)/2,mz=cz+tz*(u0+u1)/2+tx*(v0+v1)/2;
 const c=claim(mx,mz,tx,tz,hw,hd,h,true);if(c){c.osm=1;oi++}return c}
/* হোটেল: কামাল বোর্ডিং (৩ তলা) ও হোটেল আল রাইহান — game1.js-এর হাতে-বানানো বাক্স লুকিয়ে Shahriar-এর GLB মডেল বসে। সংঘর্ষ-বাক্স (hw,hd) এখানে ঠিক হয়। */
const HQ=[];
const HOTEL={kamal:{file:'kc-kamal-v1',sx:1.02,sy:1.33,sz:1,w:14.66,h:7,d:8.87,hw:7.6,hd:5.8,sign:'কামাল বোর্ডিং',signW:9.6,signH:1.7,signY:3.5,color:'#1b5e20',bright:1.6,emis:0x1a1410},
 rayhan:{file:'kc-rayhan-v1',sx:.66,sy:.66,sz:.30,w:22.52,h:27.39,d:31.85,hw:7.6,hd:4.9,sign:'হোটেল আল রাইহান',sign2:'আবাসিক ও রেস্টুরেন্ট',signW:11,signH:2.6,color:'#1b5e20',bright:1.5,emis:0x2a2a2e}};
function hotel(name,g){HQ.push({name,g});const h=HOTEL[name];return{hw:h.hw,hd:h.hd}}
window.KCITY={HQ,HOTEL,hotel,claimOsm,Q,claim,rect,zones:ZONES,protect:PROTECT,special:SPECIAL,used,DIM,FREE,MIXES};
})();
