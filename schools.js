/* schools.js — স্কুল: কাপ্তাইয়ে ৩টি (পিডিবি, কাপ্তাই হাই স্কুল, শিশু নিকেতন) + ঢাকার বিভিন্ন এলাকায় স্কুল।
   - সব জায়গার তালিকা নিচের SITES টেবিলে (একই তথ্য SCHOOL_PLACEMENT_REPORT.md-এ)।
   - মডেল: models/school-<key>-v1.glb (পাশে -lod.glb)। কাছে গেলে তবেই লোড হয়।
   - game1.js বদলানো হয়নি। মসজিদ/বড় মসজিদ/মেট্রো ছোঁয়া হয়নি।
   - ডিবাগ: window.BPSCH (list, goto) */
(function(){
if(window.__SCH||typeof sc==='undefined'||typeof THREE==='undefined'||typeof XBB==='undefined'||!THREE.GLTFLoader)return;
window.__SCH=1;
const KM=!!window.KMODE;
/* model key -> footprint (W x D metres at scale 1; front faces +Z) */
const MD={pdb:{W:47,D:34.5},art:{W:36,D:26},campus:{W:58,D:49.2},amer:{W:120,D:87.2}};
/* id, map, area, area_bn, name (shown on sign), model, category, x, z, rotY, scale, plotHalfW, plotHalfD, driveLen */
const SITES=[
["KSC-01", "k", "Kaptai Project", "কাপ্তাই প্রজেক্ট", "পিডিবি হাই স্কুল, কাপ্তাই", "pdb", "school", 971, 1428, 2.6633, 1, 26.5, 20.3, 22.7],
["KSC-02", "k", "Kaptai (near school ground)", "কাপ্তাই", "কাপ্তাই হাই স্কুল", "campus", "school", -780, -591, 0.3415, 0.85, 27.6, 23.9, 27.5],
["KSC-03", "k", "Kaptai (Army Camp area)", "কাপ্তাই", "শিশু নিকেতন বাংলা ও ইংলিশ মিডিয়াম স্কুল, কাপ্তাই", "art", "school", 58, 654, -2.2529, 1, 21, 16, 2.3],
["DSC-01", "d", "Shahbag", "শাহবাগ", "শাহবাগ উচ্চ বিদ্যালয়", "art", "school", -1509.1, -802.7, 1.5246, 0.65, 15.7, 12.5, 0],
["DSC-02", "d", "Dhaka University", "ঢাকা বিশ্ববিদ্যালয়", "বিশ্ববিদ্যালয় এলাকা উচ্চ বিদ্যালয়", "campus", "school", -1498.3, 39.7, 2.3422, 0.55, 20, 17.5, 0],
["DSC-03", "d", "Motijheel", "মতিঝিল", "মতিঝিল উচ্চ বিদ্যালয়", "art", "school", 952.2, 510, -0.559, 0.42, 11.6, 9.5, 0],
["DSC-04", "d", "Kakrail", "কাকরাইল", "কাকরাইল উচ্চ বিদ্যালয়", "art", "school", 91.9, -987.6, 0.9735, 0.65, 15.7, 12.5, 0],
["DSC-05", "d", "Karwan Bazar", "কারওয়ান বাজার", "কারওয়ান বাজার উচ্চ বিদ্যালয়", "art", "school", -1795.5, -2136.6, -1.2281, 0.65, 15.7, 12.5, 0],
["DSC-06", "d", "Moghbazar-Mouchak", "মগবাজার", "মগবাজার উচ্চ বিদ্যালয়", "pdb", "school", 248.9, -1442.6, -0.6776, 0.85, 24, 18.7, 0],
["DSC-07", "d", "Farmgate", "ফার্মগেট", "ফার্মগেট উচ্চ বিদ্যালয়", "art", "school", -2409.1, -2967.7, 0.0563, 0.65, 15.7, 12.5, 0],
["DSC-08", "d", "Bijoy Sarani", "বিজয় সরণি", "বিজয় সরণি উচ্চ বিদ্যালয়", "pdb", "school", -2827.1, -3630, 0.0857, 0.85, 24, 18.7, 0],
["DSC-09", "d", "Agargaon", "আগারগাঁও", "আগারগাঁও উচ্চ বিদ্যালয়", "art", "school", -3046.7, -5021.3, -1.2915, 0.65, 15.7, 12.5, 0],
["DSC-10", "d", "Satmasjid Road (Mohammadpur)", "সাতমসজিদ রোড", "সাতমসজিদ রোড উচ্চ বিদ্যালয়", "art", "school", -4215.7, -1821.1, 2.1274, 1, 22, 17, 0],
["DSC-11", "d", "Outer Circular Road (Malibagh)", "মালিবাগ", "মালিবাগ উচ্চ বিদ্যালয়", "campus", "school", 564.7, -742.8, -0.5078, 0.55, 20, 17.5, 0],
["DSC-12", "d", "Khilgaon", "খিলগাঁও", "খিলগাঁও উচ্চ বিদ্যালয়", "art", "school", 1675.6, -1282.4, -1.509, 0.8, 18.4, 14.4, 0],
["DSC-13", "d", "Banasree", "বনশ্রী", "বনশ্রী উচ্চ বিদ্যালয়", "art", "school", 4569.8, -2024.1, -0.1788, 0.65, 15.7, 12.5, 0],
["DSC-14", "d", "Basabo", "বাসাবো", "বাসাবো উচ্চ বিদ্যালয়", "pdb", "school", 2699.7, -3671.8, 0.5687, 1, 27.5, 21.3, 0],
["DSC-15", "d", "Jatrabari", "যাত্রাবাড়ী", "যাত্রাবাড়ী উচ্চ বিদ্যালয়", "art", "school", 1872.6, 2198, -0.9302, 0.65, 15.7, 12.5, 0],
["DSC-16", "d", "Doyagonj", "দয়াগঞ্জ", "দয়াগঞ্জ উচ্চ বিদ্যালয়", "pdb", "school", 1584.5, 2444.2, 0.6259, 1, 27.5, 21.3, 0],
["DSC-17", "d", "Bangshal (Old Dhaka)", "বংশাল", "বংশাল উচ্চ বিদ্যালয়", "art", "school", -328.2, 1639.7, 0.0915, 0.65, 15.7, 12.5, 0],
["DSC-18", "d", "Armanitola (Old Dhaka)", "আর্মানিটোলা", "আর্মানিটোলা উচ্চ বিদ্যালয়", "art", "school", -818.5, 2112.9, 1.3578, 1, 22, 17, 0],
["DSC-19", "d", "Mitford", "মিটফোর্ড", "মিটফোর্ড উচ্চ বিদ্যালয়", "campus", "school", -1101.3, 2071, -1.6928, 0.55, 20, 17.5, 0],
["DSC-20", "d", "Azimpur", "আজিমপুর", "আজিমপুর উচ্চ বিদ্যালয়", "pdb", "school", -2661, 910.3, -0.0042, 1, 27.5, 21.3, 0],
["DSC-21", "d", "Mirpur Road (Dhanmondi side)", "ধানমন্ডি", "ধানমন্ডি উচ্চ বিদ্যালয়", "art", "school", -4303.5, -3005.9, -3.0932, 1, 22, 17, 0],
["DSC-22", "d", "Bosila", "বছিলা", "বছিলা উচ্চ বিদ্যালয়", "pdb", "school", -5730.7, -2001.4, -1.8951, 1, 27.5, 21.3, 0],
["DSC-23", "d", "Shewrapara", "শেওড়াপাড়া", "শেওড়াপাড়া উচ্চ বিদ্যালয়", "art", "school", -3519.6, -6442.5, -1.1954, 0.65, 15.7, 12.5, 0],
["DSC-24", "d", "Kazipara", "কাজীপাড়া", "কাজীপাড়া উচ্চ বিদ্যালয়", "art", "school", -3869.6, -7324.4, -1.2013, 0.65, 15.7, 12.5, 0],
["DSC-25", "d", "Mirpur 10", "মিরপুর ১০", "মিরপুর ১০ উচ্চ বিদ্যালয়", "campus", "school", -4346.5, -8379.9, 1.8156, 0.55, 20, 17.5, 0],
["DSC-26", "d", "Mirpur 11", "মিরপুর ১১", "মিরপুর ১১ উচ্চ বিদ্যালয়", "art", "school", -4561.9, -9546.4, -1.3239, 0.8, 18.4, 14.4, 0],
["DSC-27", "d", "Rupnagar (Mirpur)", "রূপনগর", "রূপনগর উচ্চ বিদ্যালয়", "art", "school", -5534.1, -9639.9, 1.258, 1, 22, 17, 0],
["DSC-28", "d", "Pallabi", "পল্লবী", "পল্লবী উচ্চ বিদ্যালয়", "art", "school", -4680.4, -10393.3, -1.5511, 0.8, 18.4, 14.4, 0],
["DSC-29", "d", "Kalshi", "কালশী", "কালশী উচ্চ বিদ্যালয়", "campus", "school", -3337.3, -10354.7, -1.509, 0.8, 27.2, 23.7, 0],
["DSC-30", "d", "Uttara South", "উত্তরা দক্ষিণ", "উত্তরা দক্ষিণ উচ্চ বিদ্যালয়", "art", "school", -4780.2, -12548.4, -1.5574, 1, 22, 17, 0],
["DSC-31", "d", "Uttara Central", "উত্তরা মধ্য", "উত্তরা মধ্য উচ্চ বিদ্যালয়", "campus", "school", -4539.4, -14149.3, 3.0014, 0.8, 27.2, 23.7, 0],
["DSC-32", "d", "Uttara North", "উত্তরা উত্তর", "উত্তরা উত্তর উচ্চ বিদ্যালয়", "campus", "school", -4343.6, -15115.7, -1.7319, 0.55, 20, 17.5, 0],
["DSC-33", "d", "Demra Road", "ডেমরা", "ডেমরা উচ্চ বিদ্যালয়", "amer", "school", 4177.3, 2223.7, -2.7977, 0.5, 34, 25.8, 0],
["DSC-34", "d", "Sher-e-Bangla Nagar side (Tejgaon Link)", "তেজগাঁও", "তেজগাঁও উচ্চ বিদ্যালয়", "pdb", "school", -2091, -3570, 0.072, 1, 27.5, 21.3, 0],
["DSC-35", "d", "Paltan", "পল্টন", "পল্টন উচ্চ বিদ্যালয়", "art", "school", -269.9, -138.2, -0.099, 0.42, 11.6, 9.5, 0],
["DSC-36", "d", "Gendaria", "গেন্ডারিয়া", "গেন্ডারিয়া উচ্চ বিদ্যালয়", "pdb", "school", 391.7, 1875.7, 0.1252, 1, 27.5, 21.3, 0],
["DSC-37", "d", "Mirpur 10", "মিরপুর ১০", "মিরপুর ১০ আদর্শ বিদ্যালয়", "pdb", "school", -4591.6, -8564.7, 3.141, 1, 27.5, 21.3, 0],
["DSC-38", "d", "Uttara South", "উত্তরা দক্ষিণ", "উত্তরা দক্ষিণ আদর্শ বিদ্যালয়", "pdb", "school", -4458.3, -12645.5, -0.1431, 1, 27.5, 21.3, 0],
["DSC-39", "d", "Uttara Central", "উত্তরা মধ্য", "উত্তরা মধ্য আদর্শ বিদ্যালয়", "pdb", "school", -4929.2, -14274.3, -0.144, 1, 27.5, 21.3, 0],
["DSC-40", "d", "Jatrabari", "যাত্রাবাড়ী", "যাত্রাবাড়ী আদর্শ বিদ্যালয়", "art", "school", 1929.1, 1872, -1.8093, 0.65, 15.7, 12.5, 0],
["DSC-41", "d", "Mirpur Road (Dhanmondi side)", "ধানমন্ডি", "ধানমন্ডি আদর্শ বিদ্যালয়", "pdb", "school", -4155.8, -3434.5, -2.8525, 1, 27.5, 21.3, 0],
["DSC-42", "d", "Demra Road", "ডেমরা", "ডেমরা আদর্শ বিদ্যালয়", "campus", "school", 3837.7, 2343.2, -2.7977, 0.8, 27.2, 23.7, 0],
["DSC-43", "d", "Khilgaon", "খিলগাঁও", "খিলগাঁও আদর্শ বিদ্যালয়", "art", "school", 1234.5, -1224.8, 0.4846, 1, 22, 17, 0],
["DSC-44", "d", "Banasree", "বনশ্রী", "বনশ্রী আদর্শ বিদ্যালয়", "pdb", "school", 4217.3, -2221.4, 2.3548, 1, 27.5, 21.3, 0]
];
const INST=[];
const dbg={log:[]};
/* ---------- small helpers ---------- */
const cc={},col=h=>cc[h]||(cc[h]=(()=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]})());
let rs=20261207;const rn=()=>{rs=(rs*48271)%2147483647;return rs/2147483647};
function mk(){return{P:[],C:[],N:[]}}
function tri(m,a,b,c,k,n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 if(n&&nx*n[0]+ny*n[1]+nz*n[2]<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 m.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++){m.C.push(k[0],k[1],k[2]);m.N.push(nx,ny,nz)}}
function quad(m,a,b,c,d,k,n){tri(m,a,b,c,k,n);tri(m,a,c,d,k,n)}
function box(m,cx,y0,cz,sx,sy,sz,hex,top){const k=col(hex),kt=top?col(top):k,x0=cx-sx/2,x1=cx+sx/2,y1=y0+sy,z0=cz-sz/2,z1=cz+sz/2;
 quad(m,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],kt,[0,1,0]);
 quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k,[0,0,1]);quad(m,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],k,[0,0,-1]);
 quad(m,[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],k,[1,0,0]);quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k,[-1,0,0])}
function pyr(m,cx,y0,cz,s,h,hex){const k=col(hex),a=[cx-s/2,y0,cz-s/2],b=[cx+s/2,y0,cz-s/2],c=[cx+s/2,y0,cz+s/2],d=[cx-s/2,y0,cz+s/2],t=[cx,y0+h,cz];
 tri(m,a,b,t,k,[0,.4,-1]);tri(m,b,c,t,k,[1,.4,0]);tri(m,c,d,t,k,[0,.4,1]);tri(m,d,a,t,k,[-1,.4,0])}
const IG=new THREE.IcosahedronGeometry(1,1);
function ball(m,cx,cy,cz,rx,ry,rz,hex){const k=col(hex),p=IG.attributes.position;for(let i=0;i<p.count;i+=3){const v=[];for(let j=0;j<3;j++)v.push([cx+p.getX(i+j)*rx,cy+p.getY(i+j)*ry,cz+p.getZ(i+j)*rz]);
 const mx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,my=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,mz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;tri(m,v[0],v[1],v[2],k,[mx,my,mz])}}
function cone(m,cx,y0,cz,r,h,hex,n){const k=col(hex);n=n||8;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;tri(m,[cx+Math.cos(a0)*r,y0,cz+Math.sin(a0)*r],[cx+Math.cos(a1)*r,y0,cz+Math.sin(a1)*r],[cx,y0+h,cz],k,[Math.cos((a0+a1)/2),.5,Math.sin((a0+a1)/2)])}}
function cyl(m,cx,y0,cz,r,h,hex,n,top){const k=col(hex),kt=top?col(top):k;n=n||10;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,am=(a0+a1)/2,A=[cx+Math.cos(a0)*r,0,cz+Math.sin(a0)*r],B=[cx+Math.cos(a1)*r,0,cz+Math.sin(a1)*r];
 quad(m,[A[0],y0,A[2]],[B[0],y0,B[2]],[B[0],y0+h,B[2]],[A[0],y0+h,A[2]],k,[Math.cos(am),0,Math.sin(am)]);tri(m,[cx,y0+h,cz],[A[0],y0+h,A[2]],[B[0],y0+h,B[2]],kt,[0,1,0])}}
function tree(m,x,z,kind,sc_){if(window.KMODE)return;const s=sc_||1;
 if(kind===1){const h=(6.5+rn()*2.5)*s;box(m,x,0,z,.28*s,h,.28*s,'#7a6a52');for(let i=0;i<7;i++){const a=i/7*6.2832+rn()*.4,L=3.2*s,dx=Math.cos(a),dz=Math.sin(a),k=col(i%2?'#2f7d32':'#3a8f3c'),b=[x,h,z],t=[x+dx*L,h-1.1*s,z+dz*L],w=.55*s,p1=[x+dx*L*.5-dz*w,h+.35*s,z+dz*L*.5+dx*w],p2=[x+dx*L*.5+dz*w,h+.35*s,z+dz*L*.5-dx*w];
   tri(m,b,p1,t,k,[0,1,0]);tri(m,b,p1,t,k,[0,-1,0]);tri(m,b,p2,t,k,[0,1,0]);tri(m,b,p2,t,k,[0,-1,0])}}
 else{const h=(2.4+rn()*1.2)*s;box(m,x,0,z,.4*s,h,.4*s,'#6b5a45');const r=(2+rn()*.9)*s;ball(m,x,h+r*.6,z,r,r*.8,r,rn()<.5?'#3f8a3a':'#4a9a42');ball(m,x+r*.5,h+r*.3,z-r*.3,r*.7,r*.6,r*.7,'#357a33')}}
function geo(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.N,3));g.computeBoundingSphere();return g}
const LM=new THREE.MeshLambertMaterial({vertexColors:true}),BM=new THREE.MeshBasicMaterial({vertexColors:true});
const xbb=(cx,cz,th,hw,hd)=>{const c=Math.cos(th),s=Math.sin(th),pts=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[cx+a*c+b*s,cz-a*s+b*c]),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);XBB.push({p:pts.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),mos:1})};
const wpt=(s,lx,lz)=>[s.x+lx*Math.cos(s.th)+lz*Math.sin(s.th),s.z-lx*Math.sin(s.th)+lz*Math.cos(s.th)];
function reserve(s,hw,hd,m){const co=Math.cos(s.th),si=Math.sin(s.th);for(let a=-hw-m;a<=hw+m;a+=1.5)for(let b=-hd-m;b<=hd+m;b+=1.5){const wx=s.x+a*co+b*si,wz=s.z-a*si+b*co;OCC.add(Math.floor(wx/3)+','+Math.floor(wz/3))}}


/* ---------- courtyard, wall, gate, trees, lamps, flag, sign (one merged mesh per school) ---------- */
function furniture(s){
 const g=new THREE.Group(),F=mk(),L=mk(),WH=1.7,T=.4,WW=s.hw-.6,WD=s.hd-.6,gap=8;
 const wall='#e8dfc8',cap='#b8ae94',pil='#f1ece0';
 quad(F,[-WW,.06,-WD],[WW,.06,-WD],[WW,.06,WD],[-WW,.06,WD],col('#c9c2b0'),[0,1,0]);
 // lawn strips on both sides of the entrance path
 const gw=Math.min(6,WW*.28);for(const sx of [-1,1])quad(F,[sx*(WW-.4),.075,-WD+1],[sx*(WW-.4-gw),.075,-WD+1],[sx*(WW-.4-gw),.075,WD-1.5],[sx*(WW-.4),.075,WD-1.5],col('#5e9b49'),[0,1,0]);
 // paved entrance path from gate to the building front
 quad(F,[-3.2,.085,WD],[3.2,.085,WD],[3.2,.085,s.bd],[-3.2,.085,s.bd],col('#d9d3c2'),[0,1,0]);
 // driveway to the road (only where the plot is set back)
 if(s.dr>2)quad(F,[-3.6,.05,WD],[3.6,.05,WD],[3.6,.05,WD+s.dr+1.5],[-3.6,.05,WD+s.dr+1.5],col('#3a3b3e'),[0,1,0]);
 box(F,0,0,-WD,2*WW+T,WH,T,wall,cap);
 box(F,-WW,0,0,T,WH,2*WD,wall,cap);box(F,WW,0,0,T,WH,2*WD,wall,cap);
 const fl=(WW-gap/2);box(F,-(gap/2+fl/2),0,WD,fl,WH,T,wall,cap);box(F,(gap/2+fl/2),0,WD,fl,WH,T,wall,cap);
 for(const sx of [-1,1])for(const sz of [-1,1]){box(F,sx*WW,0,sz*WD,.7,WH+.4,.7,pil);box(F,sx*WW,WH+.4,sz*WD,.9,.14,.9,cap)}
 for(const sx of [-1,1]){const gx=sx*(gap/2+.4);box(F,gx,0,WD,1,3.2,1,'#2b5ea8');box(F,gx,3.2,WD,1.25,.18,1.25,cap);box(L,gx,3.5,WD,.22,.22,.22,'#fff3b0')}
 box(F,0,2.75,WD,gap+.4,.6,.55,'#2b5ea8',cap);
 // trees along the side walls
 const K=rn()<.5,nT=Math.max(2,Math.floor(WD/9));for(let i=0;i<nT;i++){const z=-WD+3+i*(2*WD-8)/Math.max(1,nT-1);tree(F,-(WW-1.5),z,(i+K)%2,1);tree(F,WW-1.5,z,(i+K+1)%2,1)}
 // lamps beside the gate
 for(const sx of [-1,1]){const lx=sx*(gap/2+2);box(F,lx,0,WD-1.2,.12,3.4,.12,'#3a3a3a');box(L,lx,3.4,WD-1.2,.34,.28,.34,'#fff0a8')}
 // flag pole (green field, red disc)
 {const px=WW*.55,pz=Math.min(WD-3,s.bd+4);box(F,px,0,pz,.16,8,.16,'#cfcfcf');quad(F,[px,7.9,pz],[px+2.6,7.9,pz],[px+2.6,5.9,pz],[px,5.9,pz],col('#0a6a3a'),[0,0,1]);quad(F,[px,7.9,pz],[px,5.9,pz],[px+2.6,5.9,pz],[px+2.6,7.9,pz],col('#0a6a3a'),[0,0,-1]);
  cyl(F,px+1.3,6.9,pz+.02,.5,.01,'#d9262c',10,'#d9262c')}
 g.add(new THREE.Mesh(geo(F),LM));g.add(new THREE.Mesh(geo(L),BM));
 if(typeof kSign==='function'){const t=s.label,sg=new THREE.Mesh(new THREE.PlaneGeometry(gap+.2,.56),kSign(1280,140,'#1d4f91',[[t,t.length>26?54:t.length>18?68:82]]));sg.position.set(0,2.76,WD+.31);g.add(sg)}
 // colliders
 const W=MD[s.model].W*s.s,D=MD[s.model].D*s.s,seg=(lx,lz,hw,hd)=>{const p=wpt(s,lx,lz);xbb(p[0],p[1],s.th,hw,hd)};
 seg(0,-WD,WW+.2,.25);seg(-WW,0,.25,WD);seg(WW,0,.25,WD);seg(-(gap/2+fl/2),WD,fl/2,.25);seg(gap/2+fl/2,WD,fl/2,.25);
 seg(0,s.by,W*.46,D*.46);
 return g}

/* ---------- GLB loading (on demand), shared across all copies ---------- */
const GL=new THREE.GLTFLoader(),LD={};
function lam(m){if(m.userData.__l)return m.userData.__l;const o=new THREE.MeshLambertMaterial({map:m.map||null,color:m.color?m.color.clone():0xffffff,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||0,vertexColors:!!m.vertexColors});
 if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0){o.emissive=m.emissive.clone();o.emissiveMap=m.emissiveMap||null}m.userData.__l=o;return o}
function prep(root){root.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(lam):lam(o.material);o.castShadow=false;o.receiveShadow=false}})}
function load1(key,lod,cb){GL.load(`models/school-${key}-v1${lod?'-lod':''}.glb`,g=>{prep(g.scene);cb(g.scene)},undefined,e=>{dbg.log.push('load fail '+key+(lod?' lod':''));cb(null)})}
function ensure(key){const e=LD[key]||(LD[key]={st:0});if(e.st)return;e.st=1;let n=0;const fin=()=>{if(++n<2)return;e.st=(e.l0&&e.l1)?2:3;if(e.st===2)INST.forEach(i=>{if(i.s.model===key)attach(i,e)})};
 load1(key,false,o=>{e.l0=o;fin()});load1(key,true,o=>{e.l1=o;fin()})}
function attach(i,e){if(i.m0)return;i.m0=e.l0.clone(true);i.m1=e.l1.clone(true);for(const m of [i.m0,i.m1]){m.scale.setScalar(i.s.s);m.position.z=i.s.by;i.g.add(m)}
 i.g.updateMatrixWorld(true);i.g.traverse(o=>{o.matrixAutoUpdate=false});i.lod=-1}

/* ---------- instances ---------- */
function addSite(s){const D=MD[s.model].D*s.s;s.bd=s.hd-.6-D-0;/* building sits at back of plot */
 s.by=-(s.hd-.6)+D/2+1.5;s.bd=s.by+D/2+1;/* building centre z, front z (+1 m path) */
 const g=new THREE.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.th;sc.add(g);
 const fg=furniture(s);g.add(fg);
 const i={s,g,fg,m0:null,m1:null,lod:-1};INST.push(i);
 reserve(s,s.hw,s.hd,3);
 return i}
const R=KM?{l0:240,l1:2300,f:520,ld:2900}:{l0:170,l1:640,f:360,ld:980};
function tick(){const px=S.x,pz=S.z;for(const i of INST){const s=i.s,d=Math.hypot(px-s.x,pz-s.z),k=s.model==='amer'||s.model==='campus'?1.3:1;
  i.fg.visible=d<R.f*k;
  if(d<R.ld*k&&!i.m0)ensure(s.model);
  if(!i.m0)continue;const l=d<R.l0*k?0:d<R.l1*k?1:2;if(l!==i.lod){i.lod=l;i.m0.visible=l===0;i.m1.visible=l===1}}}

/* ---------- start ---------- */
const want=SITES.filter(r=>r[1]===(KM?'k':'d')).map(r=>({id:r[0],map:r[1],area:r[2],bn:r[3],label:r[4],model:r[5],cat:r[6],x:r[7],z:r[8],th:r[9],s:r[10],hw:r[11],hd:r[12],dr:r[13]||0}));
for(const s of want){
 if(!KM){const q=nrt(s.x+Math.sin(s.th)*(s.hd+1),s.z+Math.cos(s.th)*(s.hd+1))[0];if(!(q<12)){dbg.log.push('skip '+s.id+' (no road: pack not loaded)');continue}}
 addSite(s)}
hgDirty();
tick();setInterval(tick,300);
window.BPSCH={inst:INST,dbg,
 list:()=>INST.map(i=>({id:i.s.id,map:i.s.map,area:i.s.area,name:i.s.label,model:i.s.model,x:+i.g.position.x.toFixed(1),y:+i.g.position.y.toFixed(2),z:+i.g.position.z.toFixed(1),rotY:+i.g.rotation.y.toFixed(4),scale:i.s.s})),
 goto:(id)=>{const i=INST.find(v=>v.s.id===id);return i?i.s:null}};
})();
