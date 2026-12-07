/* kcity_cfg.js — কাপ্তাই শহর রূপান্তর (পাইলট): কোন বাড়ির জায়গা নতুন GLB দিয়ে বদলাবে তা ঠিক করে।
   game1.js-এর আগে চলে। শুধু হিসাব করে; ছবি/মডেল বসায় kcity.js (game1.js-এর পরে)।
   সুরক্ষিত (কখনো ছোঁয়া হবে না): কাপ্তাই ধাবা (জেটি ঘাট এলাকা), বড় মসজিদ = কেন্দ্রীয় মসজিদ, কাপ্তাই প্রজেক্ট (927,1296), কামাল বোর্ডিং/হোটেল আল রাইহান (আলাদা কাজ)। */
(function(){
const ZONES=[{n:'ব্রিকফিল্ড',x:2162,z:1803,r:260}];       /* পাইলট শুধু এখানে */
const PROTECT=[[3,18,120],[927,1296,90]];                                  /* ধাবা, কামাল বোর্ডিং, আল রাইহান ও জেটি ঘাট */
/* বিশেষ ভবন: লক্ষ্য বিন্দুর সবচেয়ে কাছের জায়গা (≤ max মিটার) */
const SPECIAL=[
 {k:'school',x:2126,z:1654,max:40},                    /* রাস্তার পশ্চিম মাথা */
 {k:'office',x:2210,z:1678,max:30},                    /* মাঝখানে */
 {k:'garage',x:2259,z:1668,max:25,minRoad:4.5},
 {k:'gas',x:2269,z:1710,max:40,minRoad:6}];            /* পূর্ব মাথা, বড় রাস্তার পাশে */
/* মাপ: [প্রস্থ, উচ্চতা, গভীরতা (মিটার), সর্বনিম্ন স্কেল, সর্বোচ্চ স্কেল] */
const DIM={house:[5,5,5.16,.85,1.35],oldhouse:[7.31,4.26,7.32,.8,1.25],stilt:[7.16,6.26,9.01,.75,1.15],
 v0:[9,5.2,8.2,.75,1],v1:[7.8,5.2,8.8,.75,1],v2:[11.7,8.3,13.9,.7,.95],v3:[14,5.8,7.7,.7,1],v4:[7.7,5.8,14,.7,1],v5:[14,5.8,7.7,.7,1],
 office:[1.24,2,2,1,9.5],school:[13.3,5.54,8.11,.7,1.4],gas:[11.19,3.74,5.3,.7,1.3],garage:[12.38,4.82,6.24,.7,1.3],villa:[51.2,10.2,42.2,.5,1]};
/* সাধারণ বাড়ির মিশ্রণ (পরপর ঘুরবে; জায়গায় না ধরলে পরেরটা) */
const MIX=['house','oldhouse','v3','house','stilt','v0','house','v5','oldhouse','house','v1','stilt','v4','house','oldhouse','v2'];
/* খোলা জমিতে বড় ভবন (জায়গা খুঁজে নেয়): villa */
const FREE=[{k:'villa',cx:2205,cz:1680,r0:55,r1:170,clear:44,roadMin:48,scale:.75}];
let mp=0;const LIM={oldhouse:3},cnt={};
const Q=[],used={};
function inZone(x,z){for(const q of ZONES)if(Math.hypot(x-q.x,z-q.z)<q.r)return q;return null}
function claim(x,z,tx,tz,hw,hd,h){
 if(!window.KMODE||!inZone(x,z))return false;
 for(const p of PROTECT)if(Math.hypot(x-p[0],z-p[1])<p[2])return false;
 let kind=null;
 for(const s of SPECIAL){if(used[s.k])continue;const d=Math.hypot(x-s.x,z-s.z);if(d>s.max)continue;
  if(s.minRoad&&typeof nrt==='function'&&nrt(x,z)[3]<s.minRoad)continue;
  if(s.k==='office'&&(hw<4.2||hd<4.2))continue;if(s.k==='school'&&(hw<3.8||hd<4))continue;
  used[s.k]=1;kind=s.k;break}
 if(!kind){for(let j=0;j<MIX.length;j++){const k2=MIX[(mp+j)%MIX.length],d=DIM[k2];if(Math.min(2*hw/d[0],2*hd/d[2])>=d[3]&&!(LIM[k2]&&(cnt[k2]||0)>=LIM[k2])){kind=k2;mp+=j+1;cnt[k2]=(cnt[k2]||0)+1;break}}if(!kind){kind='house';mp++}}
 /* বড় ভবনের জন্য মাপ বাড়ানো (সংঘর্ষ বাক্সও বাড়বে, পাশের জায়গা আর নেয়া হবে না) */
 const big={office:[1.9,1.9],school:[1.25,1.1],gas:[1.2,1.0],garage:[1.2,1.0]}[kind]||[1,1];
 const c={kind,x,z,tx,tz,hw:hw*big[0],hd:hd*big[1],hw0:hw,hd0:hd,h,i:Q.length};Q.push(c);return c}
function rect(c){const nx=-c.tz,nz=c.tx;return[[-c.hw,-c.hd],[c.hw,-c.hd],[c.hw,c.hd],[-c.hw,c.hd]].map(q=>[c.x+c.tx*q[0]+nx*q[1],c.z+c.tz*q[0]+nz*q[1]])}
window.KCITY={Q,claim,rect,zones:ZONES,protect:PROTECT,special:SPECIAL,used,DIM,FREE};
})();
