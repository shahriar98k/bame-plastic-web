/* Dhaka model buildings (account 1). Replaces plain box buildings with GLB models inside ZONES only.
   Hooked from buildChunk in game1.js: BPGLB.begin(cx,cz) -> ctx; ctx.put(...) true = model placed (skip box); ctx.flush() -> merged meshes.
   Switch off: add ?nobldg=1 to the URL, or BPGLB.on=false before chunks build. Old boxes stay as fallback. */
(function(){
'use strict';
if(/[?&]nobldg=1/.test(location.search)||!window.THREE||!THREE.GLTFLoader)return;
/* ZONES: [x0,x1,z0,z1] in game metres. Models are placed only inside these. A = west/north of metro, B = Sher-e-Bangla Nagar to Farmgate, C = metro middle, D = Farmgate to Motijheel. Gulshan/Banani (account 3) and the 4 protected landmark rects are outside / refused. Add a rectangle to add an area. */
var ZONES=[[-4100,-2780,-4500,-2760],[-3900,-1900,-2760,-250],[-1900,-150,-1900,900],[-1900,1000,-300,1400]];
var SPEC=[{k:'p9',f:'models/dhaka-p9-v1.glb',w:6,max:4,rots:[1],rb:[.5,1.5]} /* windowed long side is local X: rot 1 turns it to face the road */,{k:'t22',f:'models/dhaka-t22-v1.glb',w:2,max:2},{k:'sv',f:'models/dhaka-soviet-v1.glb',w:1,max:1,gate:.35},
  {k:'bg',f:'models/dhaka-bungalow-v1.glb',w:3,max:3,rots:[0],ra:[.5,1.5],rb:[.5,1.5],front:'z',bright:1.6} /* small house, windowed front is local +Z, turned to face the road */];
var TINT=[[1,1,1],[1.05,.97,.9],[.92,.95,1.02],[1,.93,.85],[.96,1,.94]];
var MQ=(window.BPQ&&BPQ.mdl)||1,NEARC=Math.max(1,(window.BPCHKR||2)-1);
var G=window.BPGLB={on:true,ready:false,zones:ZONES,models:[],far:new Set(),stats:{placed:0,chunks:0,tris:0},dbg:[]};
function inZ(x,z){for(var i=0;i<ZONES.length;i++){var r=ZONES[i];if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return true}return false}
function inExc(x,z){var L=window.BPEXC;if(!L)return false;for(var i=0;i<L.length;i++){var r=L[i];if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return true}return false}
function hash(x,z,s){var h=(Math.floor(x*7.13)*73856093^Math.floor(z*5.71)*19349663^(s||0)*83492791)>>>0;h=Math.imul(h^(h>>>15),2246822519)>>>0;h=Math.imul(h^(h>>>13),3266489917)>>>0;return((h^(h>>>16))>>>0)/4294967296}
var PH=null;
function nearPillar(x,z,r){if(typeof PIL==='undefined')return false;if(!PH){PH=new Map();for(var i=0;i<PIL.length;i++){var k=Math.floor(PIL[i][0]/40)+','+Math.floor(PIL[i][1]/40);var l=PH.get(k);if(!l)PH.set(k,l=[]);l.push(PIL[i])}}
  var cx=Math.floor(x/40),cz=Math.floor(z/40),n=Math.ceil(r/40);for(var a=-n;a<=n;a++)for(var b=-n;b<=n;b++){var l=PH.get((cx+a)+','+(cz+b));if(l)for(var j=0;j<l.length;j++)if(Math.hypot(l[j][0]-x,l[j][1]-z)<r)return true}return false}
var left=SPEC.length;
SPEC.forEach(function(sp){new THREE.GLTFLoader().load(sp.f,function(g){
  var parts=[],mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(function(o){if(!o.isMesh)return;var geo=o.geometry,pos=geo.attributes.position,uv=geo.attributes.uv,idx=geo.index?geo.index.array:null;
    var n=idx?idx.length:pos.count,P=[],U=[],v=new THREE.Vector3();
    for(var i=0;i<n;i++){var j=idx?idx[i]:i;v.set(pos.getX(j),pos.getY(j),pos.getZ(j)).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);U.push(uv?uv.getX(j):0,uv?uv.getY(j):0);
      if(v.x<mn[0])mn[0]=v.x;if(v.y<mn[1])mn[1]=v.y;if(v.z<mn[2])mn[2]=v.z;if(v.x>mx[0])mx[0]=v.x;if(v.y>mx[1])mx[1]=v.y;if(v.z>mx[2])mx[2]=v.z}
    var m=o.material;parts.push({P:P,U:U,mat:new THREE.MeshLambertMaterial({map:m.map||null,color:m.map?0xffffff:(m.color?m.color.getHex():0xcccccc),vertexColors:true})})});
  sp.parts=parts;sp.fx=mx[0]-mn[0];sp.fz=mx[2]-mn[2];sp.h=mx[1]-mn[1];sp.tris=parts.reduce(function(a,p){return a+p.P.length/9},0);
  G.models.push(sp);if(--left===0)G.ready=true},null,function(){if(--left===0)G.ready=G.models.length>0})});
G.begin=function(cx,cz){
  if(!G.on||!G.ready)return null;
  var x0=cx*300,x1=x0+300,z0=cz*300,z1=z0+300,hit=false;
  for(var i=0;i<ZONES.length;i++){var r=ZONES[i];if(x1>r[0]&&x0<r[1]&&z1>r[2]&&z0<r[3]){hit=true;break}}
  if(!hit)return null;
  var key=cx+','+cz;
  try{var pcx=Math.floor(S.x/300),pcz=Math.floor(S.z/300);if(Math.max(Math.abs(cx-pcx),Math.abs(cz-pcz))> NEARC){G.far.add(key);return null}}catch(e){}
  G.far.delete(key);
  var acc={},used={},total=0,CAP=Math.round(9*MQ),trisN=0,svOK=hash(cx,cz,9)<.35;
  return{
    put:function(x,z,tx,tz,hw,hd,h,k,fx,fz){
      if(total>=CAP||trisN>28000*MQ||!inZ(x,z)||inExc(x,z)||nearPillar(x,z,Math.hypot(hw,hd)+18))return false;
      var lw=2*hw,ld=2*hd,cand=[],sum=0;
      for(var mi=0;mi<G.models.length;mi++){var m=G.models[mi];if((used[m.k]||0)>=Math.round(m.max*MQ)||(m.gate&&!svOK))continue;
        for(var ri=0;ri<(m.rots||[0,1]).length;ri++){var rot=(m.rots||[0,1])[ri],a=rot?ld:lw,b=rot?lw:ld,ra=a/m.fx,rb=b/m.fz,rbr=m.rb||[.62,1.5],rar=m.ra||[.62,1.5];
          if(ra>=rar[0]&&ra<=rar[1]&&rb>=rbr[0]&&rb<=rbr[1]){cand.push({m:m,rot:rot,ra:ra,rb:rb});sum+=m.w}}}
      if(!cand.length)return false;
      var u=hash(x,z,1)*sum,c=cand[0];for(var i=0;i<cand.length;i++){u-=cand[i].m.w;if(u<=0){c=cand[i];break}}
      var m=c.m,sx=c.ra,sz=c.rb,sy=Math.min(1.3,Math.max(.72,(sx+sz)/2*(.9+.25*hash(x,z,2))));
      var ax=c.rot?[-tz,tx]:[tx,tz],az=c.rot?[tz,-tx]:[-tz,tx]; /* proper rotation, no mirror */
      if(m.front==='z'&&fx!==undefined){var sg=(fx*(-tz)+fz*tx)>=0?1:-1;ax=[tx*sg,tz*sg];az=[-tz*sg,tx*sg]} /* front toward the road */
      var tn=TINT[Math.floor(hash(x,z,3)*TINT.length)],kk=Math.min(1.08,Math.max(.88,k)),br=m.bright||1,cr=tn[0]*kk*br,cg=tn[1]*kk*br,cb=tn[2]*kk*br;
      for(var pi=0;pi<m.parts.length;pi++){var part=m.parts[pi],key=m.k+pi,A=acc[key];if(!A)A=acc[key]={mat:part.mat,P:[],N:[],U:[],C:[]};
        var P=part.P,U=part.U,W=new Array(9);
        for(var t=0;t<P.length;t+=9){
          for(var q=0;q<3;q++){var X=P[t+q*3]*sx,Y=P[t+q*3+1]*sy,Z=P[t+q*3+2]*sz;W[q*3]=x+X*ax[0]+Z*az[0];W[q*3+1]=Y;W[q*3+2]=z+X*ax[1]+Z*az[1]}
          var e1x=W[3]-W[0],e1y=W[4]-W[1],e1z=W[5]-W[2],e2x=W[6]-W[0],e2y=W[7]-W[1],e2z=W[8]-W[2],nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x,nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
          for(var q2=0;q2<9;q2++)A.P.push(W[q2]);
          for(var q3=0;q3<3;q3++){A.N.push(nx,ny,nz);A.C.push(cr,cg,cb);A.U.push(U[(t/3+q3)*2],U[(t/3+q3)*2+1])}}}
      if(G.dbg.length<80)G.dbg.push([Math.round(x),Math.round(z),m.k,c.rot]);used[m.k]=(used[m.k]||0)+1;total++;trisN+=m.tris;G.stats.placed++;return true},
    flush:function(){var out=[];
      for(var key in acc){var A=acc[key];if(!A.P.length)continue;var g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(A.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(A.N,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(A.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(A.C,3));
        var me=new THREE.Mesh(g,A.mat);me.castShadow=true;me.receiveShadow=true;out.push(me);G.stats.tris+=A.P.length/9}
      if(out.length)G.stats.chunks++;return out}}};
setInterval(function(){try{if(!G.on||!G.ready||!G.far.size||typeof CHK==='undefined')return;
  var pcx=Math.floor(S.x/300),pcz=Math.floor(S.z/300);
  for(var k of G.far){if(!CHK.has(k)){G.far.delete(k);continue}var q=k.split(',').map(Number);
    if(Math.max(Math.abs(q[0]-pcx),Math.abs(q[1]-pcz))<=NEARC){unloadChunk(k);G.far.delete(k);lastCk='';G.stats.upgraded=(G.stats.upgraded||0)+1;break}}}catch(e){}},800);
})();
