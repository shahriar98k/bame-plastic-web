/* pcgfx.js - graphics tiers for the PC build. Loads BEFORE game1.js (sets window.BPQ / BPCHKR), applies renderer settings on 'load'.
   Tiers: low (old phone look), med (the old default), high (PC default), ultra (heavy PC).
   Pick: ?q=low|med|high|ultra in the URL, or F10 cycles and reloads (saved in localStorage bp_q). Touch devices default to med, desktops to high. */
(function(){
var K=!!window.KMODE;
var T={
 low:  {fx:{},dpr:1.25,sh:2048,shr:95, fogN:150,fogF:560, far:900, chk:2,ped:1,  mdl:1,aniso:4, minfps:36},
 med:  {fx:{},dpr:1.75,sh:2048,shr:95, fogN:150,fogF:560, far:900, chk:2,ped:1,  mdl:1,aniso:8, minfps:36},
 high: {fx:{env:1,wet:1},dpr:2,   sh:4096,shr:130,fogN:260,fogF:1000,far:1500,chk:3,ped:1.5,mdl:2,aniso:16,minfps:24},
 ultra:{fx:{srgb:1,csm:1,post:1,ao:1,env:1,wet:1},dpr:2.5, sh:8192,shr:150,fogN:360,fogF:1400,far:2000,chk:4,ped:2,  mdl:3,aniso:16,minfps:18}};
var Q0='',ORDER=['low','med','high','ultra'],name=null;
try{var m=/[?&]q=(low|med|high|ultra)\b/.exec(location.search);if(m){name=m[1];localStorage.setItem('bp_q',name)}else name=localStorage.getItem('bp_q')}catch(e){}
function gpu(){try{var c=document.createElement('canvas'),g=c.getContext('webgl')||c.getContext('experimental-webgl'),e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):''}catch(x){return ''}}
if(!T[name]){var touch=false;try{touch=matchMedia('(pointer:coarse)').matches}catch(e){}
  var gr=gpu(),strong=/nvidia|geforce|rtx|gtx|radeon rx|radeon pro|apple m[0-9]|arc a[0-9]/i.test(gr),weak=/swiftshader|llvmpipe|software|basic render/i.test(gr);
  name=touch?'med':weak?'low':strong?'high':'med'; /* unknown or integrated GPUs stay on med (the old look); F10 or ?q=high to force */
  Q0=gr}
var Q=T[name];Q.name=name;Q.fx=JSON.parse(JSON.stringify(Q.fx||{}));
try{['srgb','csm','post','ao','env','wet'].forEach(function(k){var mm=new RegExp('[?&]'+k+'=([01])').exec(location.search);if(mm)Q.fx[k]=+mm[1]})}catch(e){}
try{['mdl','ped','chk','far','sh','dpr','aniso'].forEach(function(k){var mm=new RegExp('[?&]'+k+'=([0-9.]+)').exec(location.search);if(mm)Q[k]=+mm[1]})}catch(e){} /* advanced: ?q=high&mdl=1&ped=1 overrides single values (for testing) */
window.BPQ=Q;
if(!K&&Q.chk>2)window.BPCHKR=Q.chk;
addEventListener('keydown',function(e){if(e.key==='F10'){e.preventDefault();var n=ORDER[(ORDER.indexOf(name)+1)%ORDER.length];try{localStorage.setItem('bp_q',n)}catch(x){}location.reload()}});
addEventListener('load',function(){
  try{
    R.domElement.addEventListener('webglcontextlost',function(){try{if(name!=='med'&&name!=='low'){localStorage.setItem('bp_q','med');setTimeout(function(){location.reload()},800)}}catch(e){}},false);
    if(typeof R==='undefined'||typeof sc==='undefined'||typeof cam==='undefined'||typeof sun==='undefined')return;
    var dpr=window.devicePixelRatio||1,pr=name==='ultra'?Math.min(dpr*1.25,Q.dpr):Math.min(dpr,Q.dpr);
    R.setPixelRatio(pr);if(typeof rs==='function')rs();
    if(Q.sh!==2048||Q.shr!==95){
      sun.shadow.mapSize.set(Q.sh,Q.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
      var q=sun.shadow.camera;q.left=q.bottom=-Q.shr;q.right=q.top=Q.shr;q.updateProjectionMatrix();
    }
    if(!K&&Q.far>900){
      if(sc.fog){sc.fog.near=Q.fogN;sc.fog.far=Q.fogF}
      cam.far=Q.far;cam.updateProjectionMatrix();
      if(typeof SKY!=='undefined'&&SKY.scale)SKY.scale.setScalar(Q.far*.9/800);
    }
    var maxA=R.capabilities.getMaxAnisotropy?R.capabilities.getMaxAnisotropy():4,A=Math.min(Q.aniso,maxA);
    function aniso(){var n=0;sc.traverse(function(o){var ms=o.material;if(!ms||n>60)return;if(!Array.isArray(ms))ms=[ms];for(var i=0;i<ms.length;i++){var t=ms[i]&&ms[i].map;if(t&&t.anisotropy<A){t.anisotropy=A;t.needsUpdate=true;n++}}})}
    aniso();setInterval(aniso,2500);
    console.log('[pcgfx] gpu',Q0,'tier',name,'dpr',pr,'shadow',Q.sh,'chunks radius',window.BPCHKR||2,'aniso',A);
  }catch(e){console.error('[pcgfx]',e)}
});
})();
