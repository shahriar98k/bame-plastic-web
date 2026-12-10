/* outfit.js - realistic clothes for the men (tops, trousers, shoes).  Three.js r128, no other dependency.
   Data: models/outfits/outfits.json + outfits.bin + atlas.webp (made by tools/clothing/build_outfits.py).
   How it fits: each garment is a shell that follows the body's own surface. For every body it is mapped onto the
   body's skeleton frames, snapped to the body's surface and pushed out by the stored cloth offset, so it can not
   clip or float. Skin weights are copied from the body. Body faces under the clothes are hidden.
   Hooks: ped2.js attach() -> BPOUT.ready(T) / BPOUT.dress(w,T,c,m0);  char.js loadChar() -> BPOUT.dressPlayer(mod).
   New garments: add them with the tool; nothing here needs to change (it reads the manifest). */
(function(){'use strict';
var BASE='models/outfits/',MAN=null,BIN=null,ATL=null,MAT=null,STATE='loading',T0=Date.now();
var ELIG={polo:1,polo2:1,shirt:1};                       /* ped2 rigs that wear western men's clothes */
var CHILD={hips:'spine',spine:'chest',chest:'neck',neck:'head',head:null,uaL:'faL',faL:'haL',haL:null,uaR:'faR',faR:'haR',haR:null,thL:'shL',shL:'ftL',ftL:null,thR:'shR',shR:'ftR',ftR:null};
var PLEAF={head:'neck',haL:'faL',haR:'faR'};
var N_PED={Hips:'hips',Spine:'spine',Chest:'chest',Neck:'neck',Head:'head',LArm:'uaL',LFore:'faL',LHand:'haL',RArm:'uaR',RFore:'faR',RHand:'haR',LUp:'thL',LLeg:'shL',LFoot:'ftL',RUp:'thR',RLeg:'shR',RFoot:'ftR'};
var N_PLY={Hips:'hips',Spine:'spine',Chest:'chest',Shoulder_L:'chest',Shoulder_R:'chest',Neck:'neck',Head:'head',UpperArm_L:'uaL',LowerArm_L:'faL',Hand_L:'haL',UpperArm_R:'uaR',LowerArm_R:'faR',Hand_R:'haR',UpperLeg_L:'thL',LowerLeg_L:'shL',Foot_L:'ftL',Toes_L:'ftL',UpperLeg_R:'thR',LowerLeg_R:'shR',Foot_R:'ftR',Toes_R:'ftR'};
var SEM=[],SI={},BODY={},PIECE={},OCACHE=[],HIST=[],POOL={},API={cfg:{mode:2,brands:true,maxCache:(typeof LOWMEM!=='undefined'&&LOWMEM)?14:28,warm:(typeof LOWMEM!=='undefined'&&LOWMEM)?3:6,poolMax:(typeof LOWMEM!=='undefined'&&LOWMEM)?4:9},stats:{fits:0,dressed:0}};
function V3(a){return new THREE.Vector3(a[0],a[1],a[2])}
function rnd(){return Math.random()}
/* ---------- loading ---------- */
function boot(){
  try{if(/[?&]outfit=0/.test(location.search)||localStorage.getItem('bpNoOutfit')==='1'){STATE='failed';return}}catch(e){}
  fetch(BASE+'outfits.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(m){MAN=m;SEM=m.sem;SEM.forEach(function(s,i){SI[s]=i});return fetch(BASE+'outfits.bin')})
  .then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){BIN=b;
    var low=(typeof LOWMEM!=='undefined'&&LOWMEM);
    ATL=new THREE.TextureLoader().load(BASE+(low?MAN.atlasLo:MAN.atlas),function(){STATE='ready'},undefined,function(){STATE='failed'});
    ATL.flipY=false;ATL.encoding=THREE.LinearEncoding;setTimeout(prefetchPlayer,0);
    MAT=new THREE.MeshLambertMaterial({map:ATL,skinning:true,side:THREE.DoubleSide,emissive:0x1c1c1c,vertexColors:true});
  }).catch(function(){STATE='failed'});
  setTimeout(function(){if(STATE==='loading')STATE='failed'},12000);
}
/* ---------- frames (same recipe as tools/clothing/common.py) ---------- */
function axisOf(P,s){var v,c=CHILD[s];if(c)v=P[c].clone().sub(P[s]);else if(PLEAF[s])v=P[s].clone().sub(P[PLEAF[s]]);else v=new THREE.Vector3(0,-.2,1);return v.normalize()}
function frameOf(P,s){var y=axisOf(P,s),z=new THREE.Vector3(0,0,1).addScaledVector(y,-y.z);if(z.length()<.2)z=new THREE.Vector3(1,0,0).addScaledVector(y,-y.x);z.normalize();
  var x=new THREE.Vector3().crossVectors(y,z),M=new THREE.Matrix4().makeBasis(x,y,z);M.setPosition(P[s]);return M}
function seglen(P,s){var c=CHILD[s];if(c)return P[c].distanceTo(P[s]);return 0}
function pct(a,p){a.sort(function(x,y){return x-y});return a[Math.min(a.length-1,Math.max(0,Math.round(p*(a.length-1))))]}
/* ---------- body preparation (once per rig) ---------- */
function bodyNames(mesh){var n=mesh.skeleton.bones.map(function(b){return b.name}),ply=n.indexOf('UpperArm_L')>=0;return ply?N_PLY:N_PED}
function prepBody(key,mesh){
  if(BODY[key])return BODY[key];
  var g=mesh.geometry,pos=g.attributes.position.array,nor=g.attributes.normal?g.attributes.normal.array:null,sk=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,idx=g.index.array,n=pos.length/3;
  var names=bodyNames(mesh),bones=mesh.skeleton.bones,bs=bones.map(function(b){return names[b.name]!==undefined?SI[names[b.name]]:-1});
  var P={},jOf={},weak={};
  mesh.skeleton.boneInverses.forEach(function(bi,i){var s=bs[i];if(s<0)return;var sn=SEM[s],isW=/Shoulder|Toes/.test(bones[i].name);
    if(P[sn]&&!(weak[sn]&&!isW))return;
    var m=new THREE.Matrix4().copy(bi).invert().premultiply(new THREE.Matrix4().copy(mesh.bindMatrix).invert());P[sn]=new THREE.Vector3().setFromMatrixPosition(m);jOf[sn]=i;weak[sn]=isW});
  for(var q=0;q<SEM.length;q++)if(!P[SEM[q]])return null;
  var W=new Float32Array(n*SEM.length);
  for(var v=0;v<n;v++)for(var c=0;c<4;c++){var w=sw[v*4+c];if(w>0){var s=bs[sk[v*4+c]];if(s>=0)W[v*SEM.length+s]+=w}}
  if(!nor){nor=new Float32Array(pos.length);calcNormals(pos,idx,nor)}
  var hT=P.head.y-P.ftL.y,hR=MAN.ref.P.head[1]-MAN.ref.P.ftL[1],u=hT/hR;
  /* per-bone measurement (same definition as tools/clothing/common.py measure()) */
  var meas={};
  for(var s2=0;s2<SEM.length;s2++){var F=frameOf(P,SEM[s2]).invert(),xs=[],zs=[];
    for(v=0;v<n;v++)if(W[v*SEM.length+s2]>.5){var p=new THREE.Vector3(pos[v*3],pos[v*3+1],pos[v*3+2]).applyMatrix4(F);xs.push(p.x);zs.push(p.z)}
    if(xs.length>=8){var x0=pct(xs,.05),x1=pct(xs,.95),z0=pct(zs,.05),z1=pct(zs,.95);meas[SEM[s2]]={cx:(x0+x1)/2,hx:(x1-x0)/2,cz:(z0+z1)/2,hz:(z1-z0)/2}}}
  /* retarget matrices ref(hanging) -> this body, one per semantic bone */
  var PR={};for(var k in MAN.ref.P)PR[k]=V3(MAN.ref.P[k]);
  var M=[];
  for(var s3=0;s3<SEM.length;s3++){var nm=SEM[s3],Fr=frameOf(PR,nm),Ft=frameOf(P,nm),rx=u,rz=u,ly=u,cxr=0,czr=0,cxt=0,czt=0,mt=meas[nm],mr=MAN.ref.meas[nm];
    if(CHILD[nm]&&mt&&mr){rx=cl(mt.hx/mr.hx);rz=cl(mt.hz/mr.hz);ly=cl(seglen(P,nm)/seglen(PR,nm));cxr=mr.cx;czr=mr.cz;cxt=mt.cx;czt=mt.cz}
    var S=new THREE.Matrix4().makeTranslation(cxt,0,czt).multiply(new THREE.Matrix4().makeScale(rx,ly,rz)).multiply(new THREE.Matrix4().makeTranslation(-cxr,0,-czr));
    M.push(new THREE.Matrix4().copy(Ft).multiply(S).multiply(Fr.invert()).elements.slice())}
  var gp=[],gi=[];for(var v3=0;v3<n;v3++){if(W[v3*SEM.length+SI.head]<.4&&W[v3*SEM.length+SI.haL]+W[v3*SEM.length+SI.haR]<.4){gi.push(v3)}}
  var B={key:key,player:names===N_PLY,gi:gi,pos:pos,nor:nor,sk:sk,sw:sw,idx:idx,n:n,W:W,P:P,jOf:jOf,M:M,u:u,grid:gridSub(pos,gi,.05*u),uv:g.attributes.uv?g.attributes.uv.array:null,geo:g};
  BODY[key]=B;setTimeout(function(){warm(B)},1500);return B}
function cl(x){return Math.max(.6,Math.min(1.6,x||1))}
/* ---------- spatial grid ---------- */
function grid(pts,cell){var m=new Map(),n=pts.length/3;for(var i=0;i<n;i++){var k=gk(Math.floor(pts[i*3]/cell),Math.floor(pts[i*3+1]/cell),Math.floor(pts[i*3+2]/cell)),a=m.get(k);if(a)a.push(i);else m.set(k,[i])}return {m:m,cell:cell}}
function gridSub(pts,ids,cell){var m=new Map();for(var q=0;q<ids.length;q++){var i=ids[q],k=gk(Math.floor(pts[i*3]/cell),Math.floor(pts[i*3+1]/cell),Math.floor(pts[i*3+2]/cell)),a=m.get(k);if(a)a.push(i);else m.set(k,[i])}return {m:m,cell:cell}}
function gk(x,y,z){return ((x+4096)*8192+(y+4096))*8192+(z+4096)}
function nearest3(G,pts,x,y,z,out){
  var c=G.cell,ix=Math.floor(x/c),iy=Math.floor(y/c),iz=Math.floor(z/c),d0=1e9,d1=1e9,d2=1e9,i0=-1,i1=-1,i2=-1,cnt=0;
  for(var r=1;r<=5;r++){
    for(var a=-r;a<=r;a++)for(var b=-r;b<=r;b++)for(var e=-r;e<=r;e++){if(r>1&&Math.max(Math.abs(a),Math.abs(b),Math.abs(e))!==r)continue;
      var L=G.m.get(gk(ix+a,iy+b,iz+e));if(!L)continue;
      for(var q=0;q<L.length;q++){var j=L[q],dx=pts[j*3]-x,dy=pts[j*3+1]-y,dz=pts[j*3+2]-z,d=dx*dx+dy*dy+dz*dz;cnt++;
        if(d<d0){d2=d1;i2=i1;d1=d0;i1=i0;d0=d;i0=j}else if(d<d1){d2=d1;i2=i1;d1=d;i1=j}else if(d<d2){d2=d;i2=j}}}
    if(i2>=0&&d2<=(r*c)*(r*c))break}
  out[0]=i0;out[1]=i1;out[2]=i2;out[3]=d0;out[4]=d1;out[5]=d2;return i0>=0}
function calcNormals(pos,idx,nor){nor.fill(0);for(var f=0;f<idx.length;f+=3){var a=idx[f]*3,b=idx[f+1]*3,c=idx[f+2]*3,
  ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],
  nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;[a,b,c].forEach(function(o){nor[o]+=nx;nor[o+1]+=ny;nor[o+2]+=nz})}
  for(var i=0;i<nor.length;i+=3){var l=Math.hypot(nor[i],nor[i+1],nor[i+2])||1;nor[i]/=l;nor[i+1]/=l;nor[i+2]/=l}}
/* ---------- manifest data views ---------- */
function item(id){for(var i=0;i<MAN.items.length;i++)if(MAN.items[i].id===id)return MAN.items[i];return null}
function view(e,name,Type,count){return new Type(BIN,e[name],count)}
/* ---------- fitting ---------- */
function fitShell(B,e){
  var key=B.key+'|'+e.id;if(PIECE[key])return PIECE[key];
  var nv=e.nv,rp=view(e,'rp',Float32Array,nv*3),rn=view(e,'rn',Int8Array,nv*3),off=view(e,'off',Uint8Array,nv),jw=view(e,'jw',Uint8Array,nv*8),uv=view(e,'uv',Float32Array,nv*2),ix=view(e,'idx',Uint16Array,e.ni*3);
  var pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),si=new Uint16Array(nv*4),sw=new Float32Array(nv*4),o=[0,0,0,0,0,0],u=B.u,offs=new Float32Array(nv);
  for(var k=0;k<nv;k++){var x=rp[k*3],y=rp[k*3+1],z=rp[k*3+2],px=0,py=0,pz=0,ws=0;
    for(var q=0;q<4;q++){var w=jw[k*8+4+q]/255;if(w<=0)continue;var m=B.M[jw[k*8+q]];ws+=w;
      px+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);py+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);pz+=w*(m[2]*x+m[6]*y+m[10]*z+m[14])}
    if(ws>0){px/=ws;py/=ws;pz/=ws}
    if(!nearest3(B.grid,B.pos,px,py,pz,o)){pos[k*3]=px;pos[k*3+1]=py;pos[k*3+2]=pz;nor[k*3+1]=1;continue}var i0=o[0],i1=o[1]>=0?o[1]:o[0],i2=o[2]>=0?o[2]:i1;
    var e0=1/(o[3]+1e-6*u),e1=1/(o[4]+1e-6*u),e2=1/(o[5]+1e-6*u);if(o[1]<0)e1=0;if(o[2]<0)e2=0;var es=e0+e1+e2;e0/=es;e1/=es;e2/=es;
    var nx=B.nor[i0*3]*e0+B.nor[i1*3]*e1+B.nor[i2*3]*e2,ny=B.nor[i0*3+1]*e0+B.nor[i1*3+1]*e1+B.nor[i2*3+1]*e2,nz=B.nor[i0*3+2]*e0+B.nor[i1*3+2]*e1+B.nor[i2*3+2]*e2,nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    var d=off[k]/255*.1*u+.004*u+(e.type==='top'?.008*u:0);offs[k]=d;
    var bx=B.pos[i0*3]*e0+B.pos[i1*3]*e1+B.pos[i2*3]*e2,by=B.pos[i0*3+1]*e0+B.pos[i1*3+1]*e1+B.pos[i2*3+1]*e2,bz=B.pos[i0*3+2]*e0+B.pos[i1*3+2]*e1+B.pos[i2*3+2]*e2;
    /* smooth retargeted point + clamped pull toward the snapped surface point (no tearing at creases) */
    var dx=bx+nx*d-px,dy=by+ny*d-py,dz=bz+nz*d-pz,dl=Math.hypot(dx,dy,dz),cap=.03*u;if(dl>cap){var sc=cap/dl;dx*=sc;dy*=sc;dz*=sc}
    var K=B.player?.5:0,fx=px+dx*K,fy=py+dy*K,fz=pz+dz*K,sd=(fx-bx)*nx+(fy-by)*ny+(fz-bz)*nz,mn=.008*u;
    if(sd<mn){var near=Math.sqrt(o[3])<.03*u,pu=Math.min(mn-sd,B.player?(near?.03*u:.01*u):(near?.02*u:.006*u));fx+=nx*pu;fy+=ny*pu;fz+=nz*pu}
    pos[k*3]=fx;pos[k*3+1]=fy;pos[k*3+2]=fz;nor[k*3]=nx;nor[k*3+1]=ny;nor[k*3+2]=nz;
    for(q=0;q<4;q++){si[k*4+q]=B.sk[i0*4+q];sw[k*4+q]=B.sw[i0*4+q]}}
  var P={pos:pos,nor:nor,uv:uv,idx:ix,si:si,sw:sw,nv:nv,offs:offs,kind:'shell',e:e};PIECE[key]=P;API.stats.fits++;return P}
function fitShoe(B,e,right){
  var key=B.key+'|'+e.id+(right?'R':'L');if(PIECE[key])return PIECE[key];
  var nv=e.nv,rp=view(e,'rp',Float32Array,nv*3),uv=view(e,'uv',Float32Array,nv*2),src=view(e,'idx',Uint16Array,e.ni*3),sn=right?'ftR':'ftL',m=B.M[SI[sn]];
  var pos=new Float32Array(nv*3),si=new Uint16Array(nv*4),sw=new Float32Array(nv*4),nor=new Float32Array(nv*3),ix=new Uint16Array(src.length),j=B.jOf[sn];
  for(var k=0;k<nv;k++){var x=right?-rp[k*3]:rp[k*3],y=rp[k*3+1],z=rp[k*3+2];
    pos[k*3]=m[0]*x+m[4]*y+m[8]*z+m[12];pos[k*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];pos[k*3+2]=m[2]*x+m[6]*y+m[10]*z+m[14];si[k*4]=j;sw[k*4]=1}
  for(var f=0;f<src.length;f+=3){ix[f]=src[f];ix[f+1]=right?src[f+2]:src[f+1];ix[f+2]=right?src[f+1]:src[f+2]}
  calcNormals(pos,ix,nor);
  var P={pos:pos,nor:nor,uv:uv,idx:ix,si:si,sw:sw,nv:nv,kind:'shoe',e:e};PIECE[key]=P;API.stats.fits++;return P}
/* ---------- outfit choice ---------- */
function list(type){var a=[];for(var i=0;i<MAN.items.length;i++){var e=MAN.items[i];if(e.type===type&&(API.cfg.brands||!e.brand))a.push(e)}return a}
function pick(a){return a[Math.floor(rnd()*a.length)]}
function tintOf(e){if(!e.tint||rnd()<.5)return 0;return 1+Math.floor(rnd()*(e.tint.length-1))}
function randomOutfit(tops,pants,shoes){var top=pick(tops),pn=pick(pants),ok=shoes.filter(function(s){return !(s.tags.length===1&&s.tags[0]==='dress'&&top.tags.indexOf('smart')<0)}),sh=pick(ok.length?ok:shoes);
  return {top:top.id,tt:tintOf(top),pants:pn.id,pt:tintOf(pn),shoe:sh.id}}
function score(o){var sc=rnd()*.5;for(var h=0;h<HIST.length;h++){var H=HIST[h];if(H.top===o.top)sc+=3;if(H.pants===o.pants)sc+=1;if(H.shoe===o.shoe)sc+=1;if(H.top===o.top&&H.tt===o.tt)sc+=2}return sc}
function chooseOutfit(pool){
  var cands=[];if(pool&&pool.length>=1)cands=pool.slice();else{var tops=list('top'),pants=list('pants'),shoes=list('shoe');for(var t=0;t<14;t++)cands.push(randomOutfit(tops,pants,shoes))}
  var best=null,bs=1e9;for(var i=0;i<cands.length;i++){var sc=score(cands[i]);if(sc<bs){bs=sc;best=cands[i]}}
  HIST.push(best);if(HIST.length>20)HIST.shift();return best}
function warm(B){var P=POOL[B.key]||(POOL[B.key]=[]);if(P.length>=API.cfg.warm||STATE!=='ready')return;
  setTimeout(function(){try{var tops=list('top'),pants=list('pants'),shoes=list('shoe'),o=randomOutfit(tops,pants,shoes);build(B,o);P.push(o)}catch(e){}warm(B)},350)}
function sig(o){return [o.top,o.tt,o.pants,o.pt,o.shoe].join(',')}
function hex(h,out,o){var v=parseInt(h.slice(1),16);out[o]=(v>>16&255)/255;out[o+1]=(v>>8&255)/255;out[o+2]=(v&255)/255}
/* ---------- build the merged garment geometry + dressed body index ---------- */
function mergeParts(parts,B){
  var nv=0,ni=0;parts.forEach(function(q){nv+=q.p.nv;ni+=q.p.idx.length});
  var pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),si=new Uint16Array(nv*4),sw=new Float32Array(nv*4),col=new Float32Array(nv*3),ix=new Uint16Array(ni),vo=0,io=0;
  parts.forEach(function(q){var p=q.p;pos.set(p.pos,vo*3);nor.set(p.nor,vo*3);uv.set(p.uv,vo*2);si.set(p.si,vo*4);sw.set(p.sw,vo*4);
    var c=[1,1,1];if(q.t.tint&&q.ti>0)hex(q.t.tint[q.ti],c,0);for(var k=0;k<p.nv;k++){col[(vo+k)*3]=c[0];col[(vo+k)*3+1]=c[1];col[(vo+k)*3+2]=c[2]}
    for(var f=0;f<p.idx.length;f++)ix[io+f]=p.idx[f]+vo;vo+=p.nv;io+=p.idx.length});
  var geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(new THREE.BufferAttribute(ix,1));
  geo.boundingSphere=B.geo.boundingSphere?B.geo.boundingSphere.clone():(B.geo.computeBoundingSphere(),B.geo.boundingSphere.clone());
  return geo}
function build(B,o){
  var key=B.key+'#'+sig(o);for(var i=0;i<OCACHE.length;i++)if(OCACHE[i].key===key){var c=OCACHE.splice(i,1)[0];OCACHE.push(c);return c}
  var top=item(o.top),pn=item(o.pants),sh=item(o.shoe);if(!top||!pn||!sh)return null;
  var parts=[{p:fitShell(B,top),t:top,ti:o.tt},{p:fitShell(B,pn),t:pn,ti:o.pt},{p:fitShoe(B,sh,false),t:sh,ti:0},{p:fitShoe(B,sh,true),t:sh,ti:0}];
  var geo=mergeParts(parts,B);
  /* hide body faces that the clothes cover (torso/arms by the top, legs by the trousers, feet by the shoes) */
  var cover=new Uint8Array(B.n),u=B.u;
  [parts[0],parts[1]].forEach(function(q){var p=q.p,G=grid(p.pos,.03*u),oo=[0,0,0,0,0,0];
    for(var v=0;v<B.n;v++){if(cover[v])continue;var x=B.pos[v*3],y=B.pos[v*3+1],z=B.pos[v*3+2];
      if(!nearest3(G,p.pos,x,y,z,oo))continue;var j=oo[0],d=Math.sqrt(oo[3]);if(d<(p.offs[j]+.012*u)*1.5)cover[v]=1}});
  var fi=SI.ftL,fr=SI.ftR;for(var v2=0;v2<B.n;v2++)if(B.W[v2*SEM.length+fi]>.5||B.W[v2*SEM.length+fr]>.5)cover[v2]=1;
  var keep=[],bi=B.idx;for(var f2=0;f2<bi.length;f2+=3)if(!(cover[bi[f2]]&&cover[bi[f2+1]]&&cover[bi[f2+2]]))keep.push(bi[f2],bi[f2+1],bi[f2+2]);
  var bg=new THREE.BufferGeometry();for(var an in B.geo.attributes)bg.setAttribute(an,B.geo.attributes[an]);bg.setIndex(new THREE.BufferAttribute(B.n>65535?new Uint32Array(keep):new Uint16Array(keep),1));bg.boundingSphere=geo.boundingSphere.clone();
  var c2={key:key,geo:geo,bodyGeo:bg,o:o,hidden:(bi.length/3-keep.length/3)|0};OCACHE.push(c2);while(OCACHE.length>API.cfg.maxCache)OCACHE.shift();return c2}
/* ---------- underlay: paint the old baked clothes of a ped skin-coloured (only matters where the new clothes do not reach) ---------- */
var PAINT={};
function paintedMaterial(B,mat){
  if(PAINT[B.key])return PAINT[B.key];var r=mat;
  try{var img=mat.map&&mat.map.image;if(!img||!B.uv||!(img.width>0))return mat;
    var cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;var cx=cv.getContext('2d');cx.drawImage(img,0,0);
    var S=SEM.length,W=B.W,uv=B.uv,ix=B.idx,n=B.n,hand=SI.haL,hand2=SI.haR,rr=0,gg=0,bb=0,cn=0,d=cx.getImageData(0,0,cv.width,cv.height).data;
    for(var v=0;v<n;v++)if(W[v*S+hand]>.7||W[v*S+hand2]>.7){var px=Math.floor(uv[v*2]*cv.width),py=Math.floor(uv[v*2+1]*cv.height);if(px<0||py<0||px>=cv.width||py>=cv.height)continue;var o=(py*cv.width+px)*4;rr+=d[o];gg+=d[o+1];bb+=d[o+2];cn++}
    if(cn<5)return mat;cx.fillStyle=cx.strokeStyle='rgb('+Math.round(rr/cn)+','+Math.round(gg/cn)+','+Math.round(bb/cn)+')';cx.lineWidth=2.5;cx.lineJoin='round';
    var body=[SI.hips,SI.spine,SI.chest,SI.uaL,SI.faL,SI.uaR,SI.faR,SI.thL,SI.shL,SI.thR,SI.shR,SI.ftL,SI.ftR];
    function pa(v){var s=0;for(var q=0;q<body.length;q++)s+=W[v*S+body[q]];return s>.65}
    for(var f=0;f<ix.length;f+=3){var a=ix[f],b=ix[f+1],c=ix[f+2];if(!(pa(a)&&pa(b)&&pa(c)))continue;
      cx.beginPath();cx.moveTo(uv[a*2]*cv.width,uv[a*2+1]*cv.height);cx.lineTo(uv[b*2]*cv.width,uv[b*2+1]*cv.height);cx.lineTo(uv[c*2]*cv.width,uv[c*2+1]*cv.height);cx.closePath();cx.fill();cx.stroke()}
    var t=new THREE.CanvasTexture(cv);t.flipY=false;t.encoding=THREE.LinearEncoding;t.anisotropy=mat.map.anisotropy||1;r=mat.clone();r.map=t;r.needsUpdate=true}catch(e){return mat}
  PAINT[B.key]=r;return r}
/* ---------- player: garments fitted to his OWN mesh (each garment vertex = one body vertex + offset, body's own skin weights) ---------- */
var PLYM=null,PGAR={};
function plyManifest(cb){if(PLYM!==null)return cb(PLYM);fetch(BASE+'player.json').then(function(r){return r.ok?r.json():false}).then(function(m){PLYM=m;cb(m)}).catch(function(){PLYM=false;cb(false)})}
function plyGarment(id,cb){var c=PGAR[id];if(c){if(c.cbs)c.cbs.push(cb);else cb(c);return}
  c=PGAR[id]={cbs:[cb]};var m=PLYM.items[id];function done(f){var l=c.cbs;c.cbs=null;if(f)c.fail=1;l.forEach(function(x){x(c)})}
  if(!m){return done(1)}
  fetch(BASE+'player/'+id+'.bin').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(buf){var nv=m.nv,ni=m.ni,o=0;
    c.vid=new Uint16Array(buf,o,nv);o+=nv*2;o=(o+3)&~3;c.off=new Uint8Array(buf,o,nv);o+=nv;o=(o+3)&~3;c.uv=new Float32Array(buf,o,nv*2);o+=nv*8;o=(o+3)&~3;c.idx=new Uint16Array(buf,o,ni*3);
    var t=new THREE.TextureLoader().load(BASE+'player/'+id+'.webp',function(){done(0)},undefined,function(){done(1)});t.flipY=false;t.encoding=THREE.LinearEncoding;c.tex=t;
    c.mat=new THREE.MeshLambertMaterial({map:t,skinning:true,side:THREE.DoubleSide,emissive:0x1c1c1c,vertexColors:true})}).catch(function(e){console.warn('outfit.js garment',id,e&&e.message||e);done(1)})}
function plyMesh(B,pg,type,tint,body){
  var nv=pg.vid.length,s=PLYM.s,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),si=new Uint16Array(nv*4),sw=new Float32Array(nv*4),col=new Float32Array(nv*3),bias=(type==='top'?.012:.0)/s,c=[1,1,1];
  if(tint)hex(tint,c,0);
  for(var k=0;k<nv;k++){var id=pg.vid[k],d=pg.off[k]/255*.1/s+bias;
    for(var a=0;a<3;a++){pos[k*3+a]=B.pos[id*3+a]+B.nor[id*3+a]*d;nor[k*3+a]=B.nor[id*3+a];col[k*3+a]=c[a]}
    for(var q=0;q<4;q++){si[k*4+q]=B.sk[id*4+q];sw[k*4+q]=B.sw[id*4+q]}}
  /* the garment's own smooth normals (accumulated per body vertex id, so uv seams do not show) - not the body's muscle normals */
  var acc=new Float32Array(B.n*3),ix=pg.idx;
  for(var f=0;f<ix.length;f+=3){var a0=ix[f]*3,b0=ix[f+1]*3,c0=ix[f+2]*3,ux=pos[b0]-pos[a0],uy=pos[b0+1]-pos[a0+1],uz=pos[b0+2]-pos[a0+2],vx=pos[c0]-pos[a0],vy=pos[c0+1]-pos[a0+1],vz=pos[c0+2]-pos[a0+2],
    nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,tri=[pg.vid[ix[f]],pg.vid[ix[f+1]],pg.vid[ix[f+2]]];
    for(var t=0;t<3;t++){acc[tri[t]*3]+=nx;acc[tri[t]*3+1]+=ny;acc[tri[t]*3+2]+=nz}}
  for(k=0;k<nv;k++){var id2=pg.vid[k]*3,l=Math.hypot(acc[id2],acc[id2+1],acc[id2+2]);if(l>1e-12){nor[k*3]=acc[id2]/l;nor[k*3+1]=acc[id2+1]/l;nor[k*3+2]=acc[id2+2]/l}}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(pg.uv,2));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(pg.idx,1));
  g.boundingSphere=B.geo.boundingSphere?B.geo.boundingSphere.clone():(B.geo.computeBoundingSphere(),B.geo.boundingSphere.clone());
  var m=new THREE.SkinnedMesh(g,pg.mat);m.name='OUTFIT';m.frustumCulled=false;m.position.copy(body.position);m.quaternion.copy(body.quaternion);m.scale.copy(body.scale);body.parent.add(m);m.bind(body.skeleton,body.bindMatrix);return m}
function dressPlayerExact(body,o,done){
  var B=prepBody('player:man',body);if(!B)return done(false);var top=item(o.top),pn=item(o.pants),sh=item(o.shoe);if(!top||!pn||!sh)return done(false);
  plyManifest(function(M){if(!M||!M.items[o.top]||!M.items[o.pants])return done(false);
    plyGarment(o.top,function(gt){plyGarment(o.pants,function(gp){if(gt.fail||gp.fail)return done(false);
      try{var cover=new Uint8Array(B.n);[gt,gp].forEach(function(g){for(var k=0;k<g.vid.length;k++)cover[g.vid[k]]=1});
        plyMesh(B,gt,'top',top.tint&&o.tt>0?top.tint[o.tt]:null,body);plyMesh(B,gp,'pants',pn.tint&&o.pt>0?pn.tint[o.pt]:null,body);
        var parts=[{p:fitShoe(B,sh,false),t:sh,ti:0},{p:fitShoe(B,sh,true),t:sh,ti:0}],sg=mergeParts(parts,B),sm=new THREE.SkinnedMesh(sg,MAT);sm.name='OUTFIT';sm.frustumCulled=false;sm.position.copy(body.position);sm.quaternion.copy(body.quaternion);sm.scale.copy(body.scale);body.parent.add(sm);sm.bind(body.skeleton,body.bindMatrix);
        var fi=SI.ftL,fr=SI.ftR;for(var v=0;v<B.n;v++)if(B.W[v*SEM.length+fi]>.5||B.W[v*SEM.length+fr]>.5)cover[v]=1;
        var keep=[],bi=B.idx;for(var f=0;f<bi.length;f+=3)if(!(cover[bi[f]]&&cover[bi[f+1]]&&cover[bi[f+2]]))keep.push(bi[f],bi[f+1],bi[f+2]);
        var bg=new THREE.BufferGeometry();for(var an in B.geo.attributes)bg.setAttribute(an,B.geo.attributes[an]);bg.setIndex(new THREE.BufferAttribute(B.n>65535?new Uint32Array(keep):new Uint16Array(keep),1));bg.boundingSphere=B.geo.boundingSphere.clone();body.geometry=bg;
        API.stats.dressed++;done(true)}catch(e){console.warn('outfit.js player exact',e);done(false)}})})})}
function playerOutfit(){
  if(API._po)return API._po;var o=null;try{o=JSON.parse(localStorage.getItem('bpOutfit')||'null')}catch(e){}
  if(!o||!item(o.top)||!item(o.pants)||!item(o.shoe)||(!API.cfg.brands&&(item(o.top).brand||item(o.shoe).brand)))o=chooseOutfit(null);
  try{localStorage.setItem('bpOutfit',JSON.stringify(o))}catch(e){}API._po=o;return o}
function prefetchPlayer(){try{var o=playerOutfit();plyManifest(function(M){if(M){plyGarment(o.top,function(){});plyGarment(o.pants,function(){})}})}catch(e){}}
/* ---------- public ---------- */
function attachTo(mesh,key,o,paint){
  var B=prepBody(key,mesh);if(!B)return null;var b=build(B,o);if(!b)return null;
  var gm=new THREE.SkinnedMesh(b.geo,MAT);gm.name='OUTFIT';gm.position.copy(mesh.position);gm.quaternion.copy(mesh.quaternion);gm.scale.copy(mesh.scale);
  mesh.parent.add(gm);gm.bind(mesh.skeleton,mesh.bindMatrix);gm.frustumCulled=mesh.frustumCulled;
  mesh.geometry=b.bodyGeo;if(paint&&mesh.material&&!mesh.material._bpPainted){var pm=paintedMaterial(B,mesh.material);if(pm!==mesh.material){pm._bpPainted=1;mesh.material=pm}}
  API.stats.dressed++;return gm}
API.ready=function(T){if(!T||!T.def||!ELIG[T.def.k])return true;return STATE!=='loading'};
API.dress=function(w,T,c,m0){
  try{if(STATE!=='ready'||!m0||!ELIG[T.def.k])return;var pk='ped:'+T.def.k,P=POOL[pk]||(POOL[pk]=[]),o;if(P.length>=1&&!(P.length<API.cfg.poolMax&&rnd()<.12))o=chooseOutfit(P);else{o=chooseOutfit(null);P.push(o)}var gm=attachTo(m0,pk,o,true);if(gm&&w&&w.body)w.body.outfit=o}catch(e){console.warn('outfit.js dress',e)}};
API.dressPlayer=function(mod,id){
  if(id&&id!=='man')return;var tries=0;
  (function go(){if(STATE==='loading'&&tries++<200)return setTimeout(go,100);if(STATE!=='ready')return;
    var body=null;mod.traverse(function(x){if(x.isSkinnedMesh&&!body&&x.name!=='OUTFIT')body=x});if(!body)return;
    var o=playerOutfit();
    dressPlayerExact(body,o,function(ok){if(ok){API.player=o;return}
      try{var gm=attachTo(body,'player:man',o,false);if(gm)gm.frustumCulled=false;API.player=o}catch(e){console.warn('outfit.js player',e)}})})()};
API.items=function(){return MAN?MAN.items.map(function(e){return {id:e.id,type:e.type,tags:e.tags,brand:e.brand||null}}):[]};
API._attach=attachTo;API._exact=dressPlayerExact;API._prep=prepBody;API._choose=chooseOutfit;API._state=function(){return STATE};API._body=function(){return BODY};API._piece=function(){return PIECE};
window.BPOUT=API;boot();
})();
