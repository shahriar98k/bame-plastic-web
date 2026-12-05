/* bikes9.js — আরও ৯টা বাইক, "🏍️ বাইক" বাটনে (bikesec.js)। মডেল ও লাইসেন্স README-তে। রাস্তায় এদের বসায় bikest.js।
   বাদ দিতে: index.html থেকে bikes9.js-এর লাইনটা মুছুন। */
(function(){
if(window.__BPB9||typeof THREE==='undefined'||!THREE.GLTFLoader||typeof PCFG==='undefined'||typeof PLY==='undefined'||typeof setPlayer!=='function'||typeof sc==='undefined')return;
window.__BPB9=1;
/* [key, নাম, সর্বোচ্চ গতি, ত্বরণ, ব্রেক, স্টিয়ারিং, ভর, তথ্য] */
const L=[
['cb750f','হোন্ডা CB750F ১৯৭০',47,8,11,1,1.8,'৭৫০ সিসি ক্লাসিক সুপার স্পোর্ট'],
['motogp','ডুকাটি মোটোজিপি ২৬',90,14,15,1.1,1.5,'রেস বাইক'],
['v4r','ডুকাটি V4 R',80,13,14,1.08,1.7,'১০০০ সিসি সুপারবাইক'],
['sfv4','ডুকাটি স্ট্রিটফাইটার V4 S',72,12.5,14,1.1,1.8,'১১০০ সিসি নেকেড'],
['jawa','জাওয়া কাস্টম',36,6.5,10,1.08,1.4,'কাস্টম ক্লাসিক'],
['fatboy','হার্লে ফ্যাট বয় ১৯৯০',45,7,10,.85,2.6,'১৩৪০ সিসি ক্রুজার'],
['bronze','হার্লে স্পোর্টস্টার ব্রোঞ্জ',50,8,11,.95,2.2,'কাস্টম স্ট্রিট'],
['tracker','হার্লে স্ট্রিট ট্র্যাকার',52,8.5,11.5,1,2.1,'কাস্টম ট্র্যাকার'],
['scrambler','হার্লে স্ক্র্যাম্বলার',48,8,11,1,2.2,'কাস্টম স্ক্র্যাম্বলার']];
function build(gl){
 const root=new THREE.Group(),pv=new THREE.Group(),m=gl.scene,wheels=[];pv.rotation.y=Math.PI;pv.add(m);root.add(pv);
 const seen=new Set();
 m.traverse(o=>{if(/^wheel_(F|R)$/.test(o.name)){wheels.push({o,r:-((o.userData&&o.userData.r)||.31)});o.traverse(q=>{if(q.isMesh)q.userData.own=1})}
  if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=false;
  const mt=o.material;if(!mt||seen.has(mt))return;seen.add(mt);
  ['map','emissiveMap'].forEach(k=>{if(mt[k]){mt[k].encoding=THREE.LinearEncoding;mt[k].anisotropy=4;mt[k].needsUpdate=true}});
  if(mt.transparent){mt.depthWrite=false;o.renderOrder=2;o.userData.own=1}
  mt.envMapIntensity=.6;if(typeof ENV!=='undefined'){mt.envMap=ENV;if(typeof ENVM!=='undefined')ENVM.push(mt)}mt.needsUpdate=true});
 root.userData.wheels=wheels;root.userData.pol=1;root.userData.hasGlass=1;return root}
let i=0;
function next(){const r=L[i++];if(!r)return;const [key,n,top,acc,brk,steer,mass,info]=r;
 const fail=e=>{console.warn(key,'লোড হয়নি',e);if(window.BPBIKE)BPBIKE.fail(key);next()};
 try{new THREE.GLTFLoader().load('models/bk-'+key+'.glb',gl=>{try{
  const root=build(gl);if(typeof shadow==='function')shadow(root,.8,2.1);
  const bm=mkBeam(8,6);bm.position.set(0,.22,-(8/2+1.4));root.add(bm);root.userData.beam=bm;
  root.visible=false;PLY[key]=root;
  if(window.BPBIKE)BPBIKE.add(key,{ord:8+L.indexOf(r)+1,n,em:'🏍️',top,acc,pullA:acc*1.4,pullTop:top*1.2,drag:.0016,brk,steer,ol:1,hw:.42,mass,info});
  next()}catch(e){fail(e)}},undefined,fail)}catch(e){fail(e)}}
if(window.BPBIKE)L.forEach(r=>BPBIKE.wait(r[0]));
const go=()=>setTimeout(next,3000);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
