/* police.js — থানা (পুলিশ স্টেশন), থানার এলাকা (জুরিসডিকশন) ও পুলিশ ব্যারিকেড।
   - কাপ্তাই: একটাই থানা — কাপ্তাই থানা। পুরো কাপ্তাই মানচিত্র এর এলাকা।
   - ঢাকা: DMP-র ৫০টি থানার তালিকা (JUR); এর মধ্যে মানচিত্রে জায়গা পাওয়া থানাগুলোর দালান আছে (ST)।
   - জুরিসডিকশন = সবচেয়ে কাছের থানার কেন্দ্র (আনুমানিক, সরকারি সীমানা নয়) — BPPOL.thanaAt(x,z)।
   - ব্যারিকেড (২ রকম GLB) রোডব্লকে বসে (wanted.js থেকে BPPOL.barricade) এবং গায়ে সেই জায়গার থানার নাম লেখা হয়।
   - তথ্য ও উৎস: POLICE_*.md। game1.js বদলানো হয়নি। ডিবাগ: window.BPPOL */
(function(){
if(window.__POL||typeof sc==='undefined'||typeof THREE==='undefined'||typeof XBB==='undefined'||!THREE.GLTFLoader)return;
window.__POL=1;
const KM=!!window.KMODE;
/* id, English name, Bengali name, lat, lon (approx.), game x, game z (jurisdiction centre, approx.) */
const JUR=[["Adabor", "Adabor", "আদাবর", 23.7733, 90.3578, -5007, -4723], ["Airport", "Airport", "বিমানবন্দর", 23.847, 90.4, -2703, -12086], ["Badda", "Badda", "বাড্ডা", 23.7805, 90.426, 505, -4857], ["Banani", "Banani", "বনানী", 23.7937, 90.4066, -1238, -6484], ["Bangshal", "Bangshal", "বংশাল", 23.7199, 90.4101, -246, 1525], ["Bhashantek", "Bhashantek", "ভাসানটেক", 23.801, 90.401, -1757, -7339], ["Cantonment", "Cantonment", "ক্যান্টনমেন্ট", 23.8029, 90.4037, -1568, -7511], ["Chackbazar", "Chackbazar", "চকবাজার", 23.7176, 90.3951, -1394, 1571], ["Dakshin Khan", "Dakshin Khan", "দক্ষিণখান", 23.865, 90.43, -581, -13680], ["Darus Salam", "Darus Salam", "দারুস সালাম", 23.7798, 90.3611, -4750, -5433], ["Demra", "Demra", "ডেমরা", 23.7155, 90.48, 5773, 2402], ["Dhanmondi", "Dhanmondi", "ধানমন্ডি", 23.7461, 90.3742, -3406, -1669], ["Gandaria", "Gandaria", "গেণ্ডারিয়া", 23.706, 90.416, 438, 2326], ["Gulshan", "Gulshan", "গুলশান", 23.7925, 90.4138, -651, -6276], ["Hatirjheel", "Hatirjheel", "হাতিরঝিল", 23.757, 90.413, -200, -2474], ["Hazaribagh", "Hazaribagh", "হাজারীবাগ", 23.727, 90.364, -4030, 332], ["Jatrabari", "Jatrabari", "যাত্রাবাড়ী", 23.71, 90.435, 1885, 2217], ["Kadamtali", "Kadamtali", "কদমতলী", 23.7, 90.45, 3444, 3678], ["Kafrul", "Kafrul", "কাফরুল", 23.794, 90.383, -3077, -6808], ["Kalabagan", "Kalabagan", "কলাবাগান", 23.749, 90.383, -2686, -1949], ["Kamrangirchar", "Kamrangirchar", "কামরাঙ্গীরচর", 23.717, 90.377, -2881, 1551], ["Khilgaon", "Khilgaon", "খিলগাঁও", 23.75, 90.433, 1915, -1231], ["Khilkhet", "Khilkhet", "খিলক্ষেত", 23.829, 90.42, -650, -10078], ["Kotwali", "Kotwali", "কোতোয়ালী", 23.709, 90.407, -444, 2417], ["Lalbagh", "Lalbagh", "লালবাগ", 23.72, 90.388, -2022, 1340], ["Mirpur Model", "Mirpur Model", "মিরপুর মডেল", 23.807, 90.364, -4717, -8437], ["Mohammadpur", "Mohammadpur", "মোহাম্মদপুর", 23.758, 90.359, -5005, -2883], ["Motijheel", "Motijheel", "মতিঝিল", 23.734, 90.417, 649, 236], ["Mugda", "Mugda", "মুগদা", 23.737, 90.432, 1672, -130], ["New Market", "New Market", "নিউমার্কেট", 23.735, 90.386, -2299, -331], ["Pallabi", "Pallabi", "পল্লবী", 23.824, 90.364, -4822, -10115], ["Paltan Model", "Paltan Model", "পল্টন মডেল", 23.734, 90.411, -208, -112], ["Ramna Model", "Ramna Model", "রমনা মডেল", 23.74, 90.401, -960, -893], ["Rampura", "Rampura", "রামপুরা", 23.762, 90.425, 800, -2813], ["Rupnagar", "Rupnagar", "রূপনগর", 23.813, 90.355, -5525, -9075], ["Sabujbag", "Sabujbag", "সবুজবাগ", 23.737, 90.438, 2129, -112], ["Shah Ali", "Shah Ali", "শাহ আলী", 23.807, 90.355, -5483, -8457], ["Shahbag", "Shahbag", "শাহবাগ", 23.739, 90.394, -1596, -847], ["Shahjahanpur", "Shahjahanpur", "শাহজাহানপুর", 23.726, 90.422, 892, 914], ["Sher-e-Bangla Nagar", "Sher-e-Bangla Nagar", "শেরেবাংলা নগর", 23.774, 90.38, -3100, -4592], ["Shyampur", "Shyampur", "শ্যামপুর", 23.698, 90.43, 1748, 3610], ["Sutrapur", "Sutrapur", "সূত্রাপুর", 23.711, 90.413, 96, 1937], ["Tejgaon", "Tejgaon", "তেজগাঁও", 23.764, 90.398, -1694, -3417], ["Tejgaon Industrial Area", "Tejgaon Industrial Area", "তেজগাঁও শিল্পাঞ্চল", 23.764, 90.404, -1149, -3344], ["Turag", "Turag", "তুরাগ", 23.89, 90.375, -5667, -16708], ["Uttar Khan", "Uttar Khan", "উত্তরখান", 23.88, 90.44, 12, -15160], ["Uttara East", "Uttara East", "উত্তরা পূর্ব", 23.869, 90.4, -3493, -14226], ["Uttara West", "Uttara West", "উত্তরা পশ্চিম", 23.865, 90.378, -5265, -13987], ["Vatara", "Vatara", "ভাটারা", 23.795, 90.435, 1044, -6324], ["Wari", "Wari", "ওয়ারী", 23.717, 90.419, 569, 1641]];
/* id, model, x, z, rotY (front = +Z faces the road), offset-from-centre (m) */
const ST_D=[["Adabor", "a", -4955.1, -4598, 0.4089, 135], ["Badda", "a", 309.7, -4405.4, 0.426, 492], ["Banani", "a", -1138.3, -6460.8, 1.4207, 102], ["Bangshal", "b", -206.2, 1534.8, 1.2087, 41], ["Chackbazar", "b", -1314.7, 1595.4, 1.2003, 83], ["Darus Salam", "a", -4353, -5287, 1.4645, 423], ["Dhanmondi", "a", -3431, -1669, 1.5708, 25], ["Gandaria", "b", 452.7, 2307.2, 2.6428, 24], ["Gulshan", "a", -1060.3, -6324.8, -1.7124, 412], ["Hatirjheel", "c", -191.9, -2439, 0.3669, 36], ["Hazaribagh", "b", -4069.3, 383.3, -0.5323, 65], ["Jatrabari", "b", 1879.4, 2150, -1.8565, 67], ["Kalabagan", "c", -2700, -1963.4, 0, 20], ["Kamrangirchar", "b", -2724.7, 1325.9, 2.5041, 274], ["Khilgaon", "c", 1690.9, -1204.7, -1.5138, 226], ["Kotwali", "b", -420.7, 2362, -3.0874, 60], ["Lalbagh", "b", -2088.1, 1354.1, -1.0404, 68], ["Mirpur Model", "a", -4706.8, -8557.5, 2.9645, 121], ["Mohammadpur", "a", -4938.6, -2798.7, 0.6456, 107], ["Mugda", "c", 1799.4, -128.3, 1.5133, 127], ["New Market", "b", -2289.1, -321.5, 3.1416, 14], ["Pallabi", "a", -4821.2, -10127.6, -3.0893, 13], ["Paltan Model", "b", -723.2, -220.2, -1.5708, 526], ["Ramna Model", "b", -960.3, -913.8, 0.3222, 21], ["Rampura", "a", 770.5, -2827.4, -2.0105, 33], ["Rupnagar", "a", -5509, -9076.8, -1.4593, 16], ["Sabujbag", "c", 1878.6, -113.2, -1.6153, 250], ["Shah Ali", "a", -5428.2, -8464.4, 1.8398, 55], ["Shahbag", "b", -1562, -846.5, 3.1416, 34], ["Shahjahanpur", "b", 889, 933.8, 1.5708, 20], ["Sher-e-Bangla Nagar", "c", -3095.5, -4521.5, 0.1327, 71], ["Sutrapur", "b", 128.2, 1938, -1.6026, 32], ["Tejgaon", "c", -1688.1, -3407.8, 1.0963, 11], ["Tejgaon Industrial Area", "c", -1148.5, -3347.5, -0.138, 4], ["Uttara East", "a", -3611, -14287.3, -1.9902, 133], ["Uttara West", "a", -5267.2, -13957.1, -0.1351, 30], ["Wari", "b", 551.4, 1858.3, -0.0376, 218], ["Bhashantek", "a", -2343.6, -7303.9, -0.7168, 588], ["Motijheel", "b", 1211.4, 111.5, -2.9297, 576]];
const ST_K=[["Kaptai","c",-51.7,52.4,3.1416,272]];
const KAP={id:'Kaptai',en:'Kaptai',bn:'কাপ্তাই'};
const nameEn=t=>t.en+' Thana',nameBn=t=>t.bn+' থানা';
/* ---------- jurisdiction ---------- */
function thanaAt(x,z){if(KM)return KAP;let b=1e18,r=null;for(const t of JUR){const dx=x-t[5],dz=z-t[6],d=dx*dx+dz*dz;if(d<b){b=d;r=t}}return{id:r[0],en:r[1],bn:r[2]}}
/* model: s = scale, W x D = footprint at that scale, hw/hd = plot half sizes (front = +Z) */
const MD={a:{f:'police-station-a-v1',s:.5,W:27.5,D:10.2,hw:21,hd:19},b:{f:'police-station-b-v1',s:3.8,W:14,D:10.1,hw:14,hd:16},c:{f:'police-station-c-v1',s:9,W:18,D:16.7,hw:15,hd:15}};
/* barricade models */
const BM={panel:{f:'police-barricade-panel-v1',s:1.2,len:2.28,h:1.3},spike:{f:'police-barricade-spike-v1',s:3.2,len:3.2,h:1.6}};
/* ---------- helpers (same style as schools.js) ---------- */
const cc={},col=h=>cc[h]||(cc[h]=(()=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]})());
let rs=20261211;const rn=()=>{rs=(rs*48271)%2147483647;return rs/2147483647};
function mk(){return{P:[],C:[],N:[]}}
function tri(m,a,b,c,k,n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 if(n&&nx*n[0]+ny*n[1]+nz*n[2]<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 m.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++){m.C.push(k[0],k[1],k[2]);m.N.push(nx,ny,nz)}}
function quad(m,a,b,c,d,k,n){tri(m,a,b,c,k,n);tri(m,a,c,d,k,n)}
function box(m,cx,y0,cz,sx,sy,sz,hex,top){const k=col(hex),kt=top?col(top):k,x0=cx-sx/2,x1=cx+sx/2,y1=y0+sy,z0=cz-sz/2,z1=cz+sz/2;
 quad(m,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],kt,[0,1,0]);
 quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k,[0,0,1]);quad(m,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],k,[0,0,-1]);
 quad(m,[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],k,[1,0,0]);quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k,[-1,0,0])}
const IG=new THREE.IcosahedronGeometry(1,1);
function ball(m,cx,cy,cz,rx,ry,rz,hex){const k=col(hex),p=IG.attributes.position;for(let i=0;i<p.count;i+=3){const v=[];for(let j=0;j<3;j++)v.push([cx+p.getX(i+j)*rx,cy+p.getY(i+j)*ry,cz+p.getZ(i+j)*rz]);
 const mx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,my=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,mz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;tri(m,v[0],v[1],v[2],k,[mx,my,mz])}}
function cyl(m,cx,y0,cz,r,h,hex,n){const k=col(hex);n=n||10;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,am=(a0+a1)/2,A=[cx+Math.cos(a0)*r,0,cz+Math.sin(a0)*r],B=[cx+Math.cos(a1)*r,0,cz+Math.sin(a1)*r];
 quad(m,[A[0],y0,A[2]],[B[0],y0,B[2]],[B[0],y0+h,B[2]],[A[0],y0+h,A[2]],k,[Math.cos(am),0,Math.sin(am)]);tri(m,[cx,y0+h,cz],[A[0],y0+h,A[2]],[B[0],y0+h,B[2]],k,[0,1,0])}}
function tree(m,x,z){const h=2.4+rn()*1.2;box(m,x,0,z,.4,h,.4,'#6b5a45');const r=2+rn()*.9;ball(m,x,h+r*.6,z,r,r*.8,r,rn()<.5?'#3f8a3a':'#4a9a42');ball(m,x+r*.5,h+r*.3,z-r*.3,r*.7,r*.6,r*.7,'#357a33')}
function geo(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.N,3));g.computeBoundingSphere();return g}
const LM=new THREE.MeshLambertMaterial({vertexColors:true}),BMAT=new THREE.MeshBasicMaterial({vertexColors:true});
const xbb=(cx,cz,th,hw,hd)=>{const c=Math.cos(th),s=Math.sin(th),pts=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[cx+a*c+b*s,cz-a*s+b*c]),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);const o={p:pts.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),mos:1};XBB.push(o);return o};
const wpt=(s,lx,lz)=>[s.x+lx*Math.cos(s.th)+lz*Math.sin(s.th),s.z-lx*Math.sin(s.th)+lz*Math.cos(s.th)];
function reserve(s,hw,hd,m){const co=Math.cos(s.th),si=Math.sin(s.th);for(let a=-hw-m;a<=hw+m;a+=1.5)for(let b=-hd-m;b<=hd+m;b+=1.5){const wx=s.x+a*co+b*si,wz=s.z-a*si+b*co;OCC.add(Math.floor(wx/3)+','+Math.floor(wz/3))}}
/* ---------- name textures (one per thana and kind, shared) ---------- */
const TXC={};
function nameTex(kind,t){const key=kind+':'+t.id;if(TXC[key])return TXC[key];
 const sp={gate:[1536,206,'#0b3a82','#ffffff',84,62],road:[1024,300,'#0b3a82','#ffffff',100,76],panel:[1024,232,'#101114','#ffd60a',104,70],board:[1024,300,'#0b3a82','#ffffff',108,80]}[kind];
 const m=new THREE.MeshBasicMaterial({map:tx(sp[0],sp[1],(c,W,H)=>{c.fillStyle=sp[2];c.fillRect(0,0,W,H);c.strokeStyle=kind==='panel'?'#ffd60a':'#fff';c.lineWidth=H*.035;c.strokeRect(H*.06,H*.06,W-H*.12,H*.88);
  c.fillStyle=sp[3];c.textAlign='center';c.textBaseline='middle';
  const en=nameEn(t),bn=nameBn(t);let f1=sp[4];c.font='bold '+f1+'px sans-serif';while(c.measureText(en).width>W*.88&&f1>30){f1-=4;c.font='bold '+f1+'px sans-serif'}
  c.fillText(en,W/2,H*.36);let f2=sp[5];c.font='bold '+f2+'px sans-serif';while(c.measureText(bn).width>W*.88&&f2>26){f2-=4;c.font='bold '+f2+'px sans-serif'}c.fillText(bn,W/2,H*.7)}),side:THREE.DoubleSide});
 return TXC[key]=m}
/* ---------- GLB loading (shared, once per model) ---------- */
const GL=new THREE.GLTFLoader(),LD={},dbg={log:[]};
function lam(m){if(m.userData.__l)return m.userData.__l;const o=new THREE.MeshLambertMaterial({map:m.map||null,color:m.color?m.color.clone():0xffffff,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||0,vertexColors:!!m.vertexColors});m.userData.__l=o;return o}
function prep(root){root.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(lam):lam(o.material);o.castShadow=false;o.receiveShadow=false}})}
function loadModel(f,cb){const e=LD[f]||(LD[f]={st:0,w:[]});if(e.st===2)return cb(e.o);if(e.st===3)return cb(null);e.w.push(cb);if(e.st)return;e.st=1;
 GL.load('models/'+f+'.glb',g=>{prep(g.scene);const b=new THREE.Box3().setFromObject(g.scene),c=b.getCenter(new THREE.Vector3());e.o=g.scene;e.cx=c.x;e.cz=c.z;e.y0=b.min.y;e.st=2;e.w.splice(0).forEach(fn=>fn(e.o))},undefined,()=>{dbg.log.push('load fail '+f);e.st=3;e.w.splice(0).forEach(fn=>fn(null))})}
function placed(f,s){const e=LD[f],o=e.o.clone(true);const w=new THREE.Group();o.position.set(-e.cx,-e.y0,-e.cz);w.add(o);w.scale.setScalar(s);return w}
/* ---------- barricades ---------- */
const BAR=[];
function boardMesh(t,w,h){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),nameTex('board',t));return m}
function fillBarricade(b){const d=BM[b.kind];loadModel(d.f,o=>{if(!o||b.dead)return;const w=placed(d.f,d.s);
 if(b.kind==='spike'){w.rotation.y=Math.PI/2}else{ /* panel model: wheels reach down to -0.433, centre in z -0.047 */ }
 b.g.add(w);
 if(b.kind==='panel'){ /* the black panel is the sign surface: x +-0.81, y -0.07..0.31 (model units), z -0.03 / +0.04 */
  const S=d.s,yc=(0.12+.433)*S,zc=.0465,p1=new THREE.Mesh(new THREE.PlaneGeometry(1.56*S,.34*S),nameTex('panel',b.t));p1.position.set(0,yc,(.04+zc+.012)*S);const p2=new THREE.Mesh(new THREE.PlaneGeometry(1.56*S,.34*S),nameTex('panel',b.t));p2.position.set(0,yc,(-.03+zc-.012)*S);
  w.traverse(o=>{if(o.isMesh)o.material.color.set('#3a3b40')});p2.rotation.y=Math.PI;b.g.add(p1,p2);b.sg=[p1,p2]}
 else{ /* wooden spike barricade has no sign area: a police notice board on two posts stands in front of it */
  const F=mk();box(F,-.55,0,1.25,.07,1.05,.07,'#2a2a2e');box(F,.55,0,1.25,.07,1.05,.07,'#2a2a2e');b.g.add(new THREE.Mesh(geo(F),LM));
  const p1=boardMesh(b.t,1.5,.44),p2=boardMesh(b.t,1.5,.44);p1.position.set(0,.88,1.25+.045);p2.position.set(0,.88,1.25-.045);p2.rotation.y=Math.PI;b.g.add(p1,p2);b.sg=[p1,p2]}
 b.g.updateMatrixWorld(true)})}
function relabel(b){const t=thanaAt(b.g.position.x,b.g.position.z);if(b.t&&b.t.id===t.id)return;b.t=t;if(!b.sg)return;const kind=b.kind==='panel'?'panel':'board';for(const m of b.sg)m.material=nameTex(kind,t)}
/* kind: 'panel'|'spike'; theta: rotation.y (local +Z = side facing the oncoming player, local X = across the road); solid: add a collider */
function barricade(kind,x,z,theta,solid){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=theta;g.userData.own=1;sc.add(g);
 const b={kind,g,t:thanaAt(x,z),dead:0,col:null,x,z,th:theta,sg:null};
 if(solid!==false){const d=BM[kind];b.col=xbb(x,z,theta,d.len/2,kind==='spike'?.65:.3);b.col.bar=1;hgDirty()}
 BAR.push(b);fillBarricade(b);return b}
function barricadeSet(b,x,z,theta){b.g.position.set(x,0,z);if(theta!==undefined)b.g.rotation.y=theta;b.x=x;b.z=z;if(b.col){const i=XBB.indexOf(b.col);if(i>=0)XBB.splice(i,1);b.col=xbb(x,z,b.g.rotation.y,BM[b.kind].len/2,b.kind==='spike'?.65:.3);b.col.bar=1;hgDirty()}relabel(b)}
function barricadeDispose(b){b.dead=1;if(b.col){const i=XBB.indexOf(b.col);if(i>=0)XBB.splice(i,1);b.col=null;hgDirty()}sc.remove(b.g);const i=BAR.indexOf(b);if(i>=0)BAR.splice(i,1)}
setInterval(()=>{for(const b of BAR){const p=b.g.position;if(p.x!==b.x||p.z!==b.z){b.x=p.x;b.z=p.z}relabel(b)}},1000);
/* ---------- station compound ---------- */
const INST=[];
function furniture(s){const g=new THREE.Group(),F=mk(),L=mk(),WH=1.9,T=.45,WW=s.hw-.6,WD=s.hd-.6,gap=8,md=MD[s.model];
 const wall='#e9e4d6',cap='#8f8a7b',blue='#0b3a82';
 quad(F,[-WW,.06,-WD],[WW,.06,-WD],[WW,.06,WD],[-WW,.06,WD],col('#a9a69d'),[0,1,0]);
 // parking bays (right side of the forecourt) with white lines
 const bx0=Math.max(WW-17,4.4),bz0=s.bd+1.5,bays=Math.max(2,Math.min(6,Math.floor((WD-bz0-1)/6.2)));
 s.bay=WD-bz0>8?{x0:bx0,z0:bz0,n:bays}:null;
 if(WD-bz0>8){for(let i=0;i<=bays;i++)quad(F,[bx0+i*2.6-.07,.075,bz0],[bx0+i*2.6+.07,.075,bz0],[bx0+i*2.6+.07,.075,bz0+5],[bx0+i*2.6-.07,.075,bz0+5],col('#f3f3f3'),[0,1,0]);}
 // entrance path + driveway to the road
 quad(F,[-3.4,.085,WD],[3.4,.085,WD],[3.4,.085,s.bd],[-3.4,.085,s.bd],col('#cfc9b8'),[0,1,0]);
 quad(F,[-3.8,.05,WD-2],[3.8,.05,WD-2],[3.8,.05,WD+s.dr+1.6],[-3.8,.05,WD+s.dr+1.6],col('#3a3b3e'),[0,1,0]);
 // boundary wall: back, sides, front with an 8 m gate gap
 box(F,0,0,-WD,2*WW+T,WH,T,wall,cap);box(F,-WW,0,0,T,WH,2*WD,wall,cap);box(F,WW,0,0,T,WH,2*WD,wall,cap);
 const fl=WW-gap/2;box(F,-(gap/2+fl/2),0,WD,fl,WH,T,wall,cap);box(F,gap/2+fl/2,0,WD,fl,WH,T,wall,cap);
 for(const sx of[-1,1])for(const sz of[-1,1]){box(F,sx*WW,0,sz*WD,.7,WH+.4,.7,'#f1ece0');box(F,sx*WW,WH+.4,sz*WD,.9,.14,.9,cap)}
 // blue/white band on the front wall (police colours)
 box(F,-(gap/2+fl/2),WH-.5,WD,fl,.35,T+.04,blue);box(F,gap/2+fl/2,WH-.5,WD,fl,.35,T+.04,blue);
 // gate piers + name beam
 for(const sx of[-1,1]){const gx=sx*(gap/2+.4);box(F,gx,0,WD,1,3.4,1,blue);box(F,gx,3.4,WD,1.25,.18,1.25,cap);box(L,gx,3.7,WD,.24,.24,.24,'#fff3b0')}
 box(F,0,2.7,WD,gap+.4,1.2,.5,blue,cap);
 const gs=new THREE.Mesh(new THREE.PlaneGeometry(gap+.1,1.1),nameTex('gate',s.t));gs.position.set(0,3.3,WD+.27);g.add(gs);
 // roadside board on posts, just outside the wall next to the driveway
 box(F,-(gap/2+4.3),0,WD+2.4,.14,2.6,.14,'#2a2a2e');box(F,-(gap/2+7.9),0,WD+2.4,.14,2.6,.14,'#2a2a2e');
 const rb=new THREE.Mesh(new THREE.PlaneGeometry(3.7,1.08),nameTex('road',s.t));rb.position.set(-(gap/2+6.1),2.3,WD+2.4+.09);g.add(rb);const rb2=rb.clone();rb2.position.z=WD+2.4-.09;rb2.rotation.y=Math.PI;g.add(rb2);box(F,-(gap/2+6.1),1.7,WD+2.4,3.8,1.2,.14,blue);
 // trees along the side walls
 const nT=Math.max(2,Math.floor(WD/10));for(let i=0;i<nT;i++){const z=-WD+3+i*(2*WD-8)/Math.max(1,nT-1);tree(F,-(WW-1.5),z);tree(F,WW-1.5,z)}
 // lamps at the gate
 for(const sx of[-1,1]){const lx=sx*(gap/2+2);box(F,lx,0,WD-1.2,.12,3.6,.12,'#3a3a3a');box(L,lx,3.6,WD-1.2,.34,.28,.34,'#fff0a8')}
 // flag pole (green field, red disc)
 {const px=-WW*.45,pz=Math.min(WD-3,s.bd+4);box(F,px,0,pz,.16,9,.16,'#cfcfcf');quad(F,[px,8.9,pz],[px+2.8,8.9,pz],[px+2.8,6.8,pz],[px,6.8,pz],col('#0a6a3a'),[0,0,1]);quad(F,[px,8.9,pz],[px,6.8,pz],[px+2.8,6.8,pz],[px+2.8,8.9,pz],col('#0a6a3a'),[0,0,-1]);cyl(F,px+1.4,7.85,pz+.02,.55,.01,'#d9262c',10)}
 g.add(new THREE.Mesh(geo(F),LM));g.add(new THREE.Mesh(geo(L),BMAT));
 // colliders: wall segments + the building
 const seg=(lx,lz,hw,hd)=>{const p=wpt(s,lx,lz);xbb(p[0],p[1],s.th,hw,hd)};
 seg(0,-WD,WW+.2,.25);seg(-WW,0,.25,WD);seg(WW,0,.25,WD);seg(-(gap/2+fl/2),WD,fl/2,.25);seg(gap/2+fl/2,WD,fl/2,.25);seg(0,s.by,md.W*.46,md.D*.46);
 return g}
function addStation(s){const md=MD[s.model];s.hw=md.hw;s.hd=md.hd;{const gx=s.x+Math.sin(s.th)*(md.hd-.6),gz=s.z+Math.cos(s.th)*(md.hd-.6),q=nrt(gx+Math.sin(s.th)*3,gz+Math.cos(s.th)*3);s.dr=Math.max(5,Math.min(24,q[0]-q[3]/2+.4))}s.by=-(s.hd-.6)+md.D/2+1.5;s.bd=s.by+md.D/2+1;
 const g=new THREE.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.th;sc.add(g);
 const fg=furniture(s);g.add(fg);const i={s,g,fg,m:null,bars:null};INST.push(i);reserve(s,s.hw,s.hd,3);return i}
function attachModel(i){const s=i.s,md=MD[s.model];loadModel(md.f,o=>{if(!o||i.m)return;const w=placed(md.f,md.s);w.position.z=s.by;i.g.add(w);i.m=w;i.g.updateMatrixWorld(true);w.traverse(q=>{q.matrixAutoUpdate=false});
 if(!i.bars){i.bars=[];const WD=s.hd-.6;/* a stored panel barricade and a spike barricade inside the gate */
  const mkb=(kind,lx,lz,rot)=>{const p=wpt(s,lx,lz);const b=barricade(kind,p[0],p[1],s.th+rot,false);i.bars.push(b)};mkb('panel',-6.2,WD-3.2,0);mkb('spike',6.4,WD-3.4,Math.PI/2*0)}})}
/* ---------- station vehicles: level-1 (black pickup) and level-2 (blue pickup) units belong to a station ---------- */
function parkMake(i){const s=i.s;if(i.pk||!s.bay||!(window.BPW&&BPW.mkUnit))return;i.pk=[];
 [[0,'a'],[1,'b']].forEach(([n,k])=>{if(n>=s.bay.n)return;const u=BPW.mkUnit(k),pt=wpt(s,s.bay.x0+(n+.5)*2.6,s.bay.z0+2.5);u.g.position.set(pt[0],0,pt[1]);u.g.rotation.y=s.th+Math.PI;u.g.userData.stn=s.id;
  const o=xbb(pt[0],pt[1],s.th,u.Wd*.5,u.L*.5);o.pk=1;i.pk.push({k,g:u.g,col:o})});hgDirty()}
function parkKill(i){if(!i.pk)return;for(const c of i.pk){sc.remove(c.g);const x=XBB.indexOf(c.col);if(x>=0)XBB.splice(x,1)}i.pk=null;hgDirty()}
/* a level-1/2 response unit starts inside the gate of a station 90-520 m from the player and drives out; its parked twin disappears for 2 minutes */
function dispatch(px,pz,kind){const c=[];for(const i of INST){const d=Math.hypot(px-i.s.x,pz-i.s.z);if(d>=90&&d<=520)c.push([d,i])}if(!c.length)return null;c.sort((a,b)=>a[0]-b[0]);
 const i=c[Math.floor(Math.random()*Math.min(2,c.length))][1],s=i.s,p=wpt(s,0,s.hd-.6-5);i.until=performance.now()+120000;i.out=kind;
 return{x:p[0],z:p[1],h:Math.atan2(Math.sin(s.th),-Math.cos(s.th)),stn:s.id,en:nameEn(s.t),bn:nameBn(s.t)}}
const R=KM?{f:520,ld:900}:{f:420,ld:760};
function tick(){const px=S.x,pz=S.z;for(const i of INST){const s=i.s,d=Math.hypot(px-s.x,pz-s.z);i.fg.visible=d<R.f;if(i.m)i.m.visible=d<R.f*1.4;if(d<R.ld&&!i.m)attachModel(i);if(i.bars)for(const b of i.bars)b.g.visible=d<R.f*.6;if(d<260&&!i.pk)parkMake(i);else if(d>340&&i.pk)parkKill(i);if(i.pk){const now=performance.now();for(const c of i.pk)c.g.visible=!(i.until>now&&i.out===c.k)}}}
/* ---------- start ---------- */
loadModel(BM.panel.f,()=>{});loadModel(BM.spike.f,()=>{});
const want=(KM?ST_K:ST_D).map(r=>{const t=KM?KAP:JUR.find(j=>j[0]===r[0]);const T=KM?KAP:{id:t[0],en:t[1],bn:t[2]};return{id:r[0],model:r[1],x:r[2],z:r[3],th:r[4],off:r[5],t:T}});
/* Dhaka roads arrive in packs: a station is only added once a road exists in front of its gate (retry until then) */
let pend=want.slice(),tries=0;
function addReady(){const rest=[];for(const s of pend){if(!KM){const q=nrt(s.x+Math.sin(s.th)*(MD[s.model].hd+1),s.z+Math.cos(s.th)*(MD[s.model].hd+1));if(!(q[0]-q[3]/2<11)){rest.push(s);continue}}addStation(s)}
 pend=rest;if(rest.length!==want.length)hgDirty()}
addReady();const pt=setInterval(()=>{tries++;addReady();if(!pend.length||tries>90){clearInterval(pt);if(pend.length)dbg.log.push('no road, not added: '+pend.map(p=>p.id).join(','))}},2000);
hgDirty();tick();setInterval(tick,300);
function nearestStation(x,z){let b=1e18,r=null;for(const i of INST){const d=(x-i.s.x)**2+(z-i.s.z)**2;if(d<b){b=d;r=i.s}}return r}
window.BPPOL={KAP,JUR,MD,BM,dbg,ld:LD,inst:INST,bars:BAR,thanaAt,nameEn,nameBn,barricade,barricadeSet,dispatch,barricadeDispose,relabel,nearestStation,
 stationOf:id=>INST.find(i=>i.s.id===id)||null,
 list:()=>INST.map(i=>({id:i.s.id,name:nameEn(i.s.t),model:i.s.model,x:+i.s.x.toFixed(1),z:+i.s.z.toFixed(1),rotY:+i.s.th.toFixed(4),scale:MD[i.s.model].s,offset:i.s.off})),
 ready:()=>LD[BM.panel.f]&&LD[BM.panel.f].st===2&&LD[BM.spike.f]&&LD[BM.spike.f].st===2};
})();
