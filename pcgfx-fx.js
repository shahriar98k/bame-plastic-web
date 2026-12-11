/* pcgfx-fx.js - extra PC graphics (account 1). Every feature is a switch in BPQ.fx and has a fallback:
   srgb  gamma-correct colours + ACES tone mapping (converts the game's display-referred colours in the shader)
   csm   two shadow cascades (sharp near sun shadow, big far one) by patching the shadow shader
   post  bloom (+ ao: screen space ambient occlusion) through three's EffectComposer (lib/post-r128.js)
   env   richer sky/city reflection map and glossier car paint
   wet   asphalt turns into a glossy reflective material, wetter when it rains or at night
   URL switches: ?srgb=1&csm=1&post=1&ao=1&env=1&wet=1 (0 turns one off). Ultra turns all on. */
(function(){
'use strict';
var Q=window.BPQ;if(!Q||!Q.fx)return;
var FX=Q.fx,K=!!window.KMODE,T=THREE;
var S={srgb:false,csm:false,wetw:0,failed:false};
var CH=T.ShaderChunk;
function log(){try{console.log.apply(console,['[fx]'].concat([].slice.call(arguments)))}catch(e){}}
addEventListener('load',function(){setTimeout(function(){try{start()}catch(e){console.error('[fx] start',e)}},400)});

function start(){
  if(typeof R==='undefined'||typeof sc==='undefined'||typeof cam==='undefined'||typeof sun==='undefined')return;
  var allMats=function(fn){sc.traverse(function(o){var m=o.material;if(!m)return;if(Array.isArray(m))m.forEach(fn);else fn(m)})};
  var recompile=function(){allMats(function(m){m.needsUpdate=true})};
  /* ---------- shader patches (srgb colours + cascades) ---------- */
  var OLD_MASK='shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  var NEW_MASK='shadow *= receiveShadow ? ( UNROLLED_LOOP_INDEX == 0 ? bpCascade() : ( UNROLLED_LOOP_INDEX == 1 ? 1.0 : getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) ) ) : 1.0;';
  var OLD_LIGHT='directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  var NEW_LIGHT='directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? ( UNROLLED_LOOP_INDEX == 0 ? bpCascade() : getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) ) : 1.0;';
  var CASC='\n#ifdef USE_SHADOWMAP\n#if NUM_DIR_LIGHT_SHADOWS > 0\nfloat bpCascade(){ vec4 c0 = vDirectionalShadowCoord[ 0 ]; float s0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, c0 );\n#if NUM_DIR_LIGHT_SHADOWS > 1\n vec3 p = c0.xyz / c0.w; float e = max( abs( p.x * 2.0 - 1.0 ), abs( p.y * 2.0 - 1.0 ) ); float t = smoothstep( 0.7, 0.95, e ); float s1 = getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ); return mix( s0, s1, t );\n#else\n return s0;\n#endif\n}\n#endif\n#endif\n';
  var okChunks=CH.shadowmask_pars_fragment.indexOf(OLD_MASK)>=0&&CH.lights_fragment_begin.indexOf(OLD_LIGHT)>=0;
  var origKey=T.Material.prototype.customProgramCacheKey;
  T.Material.prototype.customProgramCacheKey=function(){return 'bpfx'+(S.srgb?1:0)+(S.csm?1:0)+origKey.call(this)};
  T.Material.prototype.onBeforeCompile=function(sh){
    try{
      if(!(this.isMeshLambertMaterial||this.isMeshStandardMaterial||this.isMeshPhongMaterial||this.isMeshBasicMaterial))return;
      var f=sh.fragmentShader,v=sh.vertexShader;
      if(S.srgb){
        f='#define BPLIN(c) pow(max(c,vec3(0.0)),vec3(2.2))\n'+f.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( BPLIN( diffuse ), opacity );');
        v=v.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_COLOR\n vColor.rgb = pow( max( vColor.rgb, vec3( 0.0 ) ), vec3( 2.2 ) );\n#endif');
      }
      if(S.csm&&okChunks&&!this.isMeshBasicMaterial){
        f=f.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>'+CASC)
           .replace('#include <shadowmask_pars_fragment>',CH.shadowmask_pars_fragment.replace(OLD_MASK,NEW_MASK))
           .replace('#include <lights_fragment_begin>',CH.lights_fragment_begin.replace(OLD_LIGHT,NEW_LIGHT));
      }
      sh.fragmentShader=f;sh.vertexShader=v;
    }catch(e){console.error('[fx] patch',e)}
  };
  /* if our patched shaders fail to compile, switch the risky features off and rebuild */
  var oerr=console.error,rec=false;
  console.error=function(){var m=String(arguments[0]||'');
    if(!rec&&/WebGLProgram|shader error|Program Info Log/i.test(m)&&(S.csm||S.srgb)&&!S.failed){S.failed=true;rec=true;
      oerr.call(console,'[fx] shader failure -> disabling csm/srgb');off();setTimeout(function(){rec=false},500)}
    return oerr.apply(console,arguments)};
  function off(){S.csm=false;S.srgb=false;if(sf)sf.visible=false;R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;recompile()}

  /* ---------- 1. gamma-correct colours ---------- */
  var enc=function(c){c.convertSRGBToLinear()};
  function convLights(){enc(sun.color);if(typeof HEMI!=='undefined'){enc(HEMI.color);enc(HEMI.groundColor)}if(sc.fog)enc(sc.fog.color)}
  var flagged=new WeakSet();
  function flagTextures(){var n=0;allMats(function(m){['map','emissiveMap'].forEach(function(k){var t=m[k];if(t&&!flagged.has(t)){flagged.add(t);if(t.encoding===T.LinearEncoding&&!t.isDataTexture&&!t.isCompressedTexture){t.encoding=T.sRGBEncoding;m.needsUpdate=true;n++}}})});
    if(typeof ENV!=='undefined'&&!flagged.has(ENV)){flagged.add(ENV);ENV.encoding=T.sRGBEncoding;if(typeof ENVM!=='undefined')ENVM.forEach(function(m){m.needsUpdate=true})}
    return n}
  function srgbOn(){
    S.srgb=true;convLights();flagTextures();
    var sn=window.setNight;if(typeof sn==='function'&&!sn.bpfx){var w=function(){var r=sn.apply(this,arguments);if(S.srgb){convLights();drawEnv(!!arguments[0])}return r};w.bpfx=1;window.setNight=w}
    R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;recompile();setInterval(function(){if(S.srgb)flagTextures()},1800);log('srgb on')}

  /* ---------- 2. two shadow cascades ---------- */
  var sf=null;
  function csmOn(){
    if(!okChunks){log('csm: shader chunks differ, skipped');return}
    var sz=Math.min(4096,Q.sh);sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
    var q=sun.shadow.camera;q.left=q.bottom=-62;q.right=q.top=62;q.updateProjectionMatrix();
    sf=new T.DirectionalLight(0xffffff,0);sf.castShadow=true;sf.shadow.mapSize.set(sz,sz);sf.shadow.bias=sun.shadow.bias;sf.shadow.normalBias=sun.shadow.normalBias||0;sf.shadow.radius=sun.shadow.radius;
    var c=sf.shadow.camera;c.left=c.bottom=-320;c.right=c.top=320;c.near=sun.shadow.camera.near;c.far=sun.shadow.camera.far+300;c.updateProjectionMatrix();
    sc.add(sf);sc.add(sf.target);S.csm=true;recompile();log('csm on, near +-62 m, far +-320 m, map',sz)}
  function syncCsm(){if(sf&&S.csm){sf.position.copy(sun.position);sf.target.position.copy(sun.target.position);sf.target.updateMatrixWorld();sf.shadow.bias=sun.shadow.bias}}

  /* ---------- 3. environment + car paint ---------- */
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function face(kind,night,sunHere){
    var s=256,c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d'),g;
    if(kind==='top'){g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,night?'#04081c':'#2f6fc8');g.addColorStop(1,night?'#0c1331':'#79aee6');x.fillStyle=g;x.fillRect(0,0,s,s);
      if(!night){var r=x.createRadialGradient(s*.7,s*.3,0,s*.7,s*.3,s*.55);r.addColorStop(0,'rgba(255,248,222,1)');r.addColorStop(1,'rgba(255,248,222,0)');x.fillStyle=r;x.fillRect(0,0,s,s)}return c}
    if(kind==='bot'){g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,night?'#16181f':'#55585b');g.addColorStop(1,night?'#090a0e':'#2a2c2e');x.fillStyle=g;x.fillRect(0,0,s,s);return c}
    g=x.createLinearGradient(0,0,0,s);
    if(night){g.addColorStop(0,'#050a1e');g.addColorStop(.42,'#141c42');g.addColorStop(.5,'#2b3260')}else{g.addColorStop(0,'#3a78cf');g.addColorStop(.36,'#8ab8e6');g.addColorStop(.5,'#e1edf7')}
    x.fillStyle=g;x.fillRect(0,0,s,s/2+2);
    if(sunHere&&!night){var r2=x.createRadialGradient(s*.32,s*.3,0,s*.32,s*.3,s*.34);r2.addColorStop(0,'rgba(255,250,228,1)');r2.addColorStop(.25,'rgba(255,240,200,.65)');r2.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=r2;x.fillRect(0,0,s,s/2)}
    for(var i=0;i<30;i++){var w=s*(.03+rnd()*.06),h=s*(.04+rnd()*.17),px=i*s/30;x.fillStyle=night?'#090c1a':'rgba(78,88,104,.92)';x.fillRect(px,s/2-h,w,h);
      if(night)for(var j=0;j<4;j++){x.fillStyle=rnd()<.55?'#ffd27a':'#7c8cff';x.fillRect(px+rnd()*w,s/2-rnd()*h,2,2)}}
    g=x.createLinearGradient(0,s/2,0,s);g.addColorStop(0,night?'#1b1d27':'#5a5d60');g.addColorStop(1,night?'#0a0b10':'#2c2e30');x.fillStyle=g;x.fillRect(0,s/2,s,s/2);
    if(night){x.fillStyle='rgba(255,200,120,.35)';for(var k=0;k<14;k++)x.fillRect(rnd()*s,s/2+rnd()*s/2,3,1.5)}
    return c}
  function drawEnv(night){if(typeof ENV==='undefined'||!ENV.image)return;seed=7;
    ENV.image=[face('side',night,true),face('side',night,false),face('top',night),face('bot',night),face('side',night,false),face('side',night,false)];ENV.needsUpdate=true}
  var paint=new WeakSet();
  function carPaint(){if(typeof ENVM==='undefined')return;ENVM.forEach(function(m){if(paint.has(m))return;paint.add(m);if(m.isMeshStandardMaterial&&!m.transparent){m.envMapIntensity=Math.min(1.6,(m.envMapIntensity||.6)*1.4);m.roughness=Math.max(.16,m.roughness*.78);m.needsUpdate=true}})}
  function envOn(){drawEnv(!!window.NIGHT);carPaint();setInterval(carPaint,3000);log('env + car paint on')}

  /* ---------- 4. wet asphalt ---------- */
  var WET=[],rain=null;
  function findRain(){if(rain)return rain;for(var i=0;i<cam.children.length;i++){var o=cam.children[i];if(o.isLineSegments&&o.material&&o.material.color&&o.material.color.getHex()===0xbcd0ff){rain=o;break}}return rain}
  function wetify(){if(typeof TXA==='undefined'||typeof ENV==='undefined')return;
    sc.traverse(function(o){if(!o.isMesh||o.userData.bpwet||!o.material||Array.isArray(o.material)||o.material.map!==TXA)return;var m=o.material;
      var s=new T.MeshStandardMaterial({map:m.map,color:m.color.clone(),vertexColors:m.vertexColors,side:m.side,roughness:.92,metalness:0,envMap:ENV,envMapIntensity:.08,transparent:m.transparent,opacity:m.opacity,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,depthWrite:m.depthWrite});
      s.userData.base=m.color.clone();o.material=s;o.userData.bpwet=1;WET.push(s)})}
  function wetOn(){wetify();setInterval(wetify,4000);log('wet roads on')}
  function wetStep(){if(!WET.length)return;var r=findRain(),tgt=(r&&r.visible)?1:(window.NIGHT?.35:.05);S.wetw+=(tgt-S.wetw)*.03;var w=S.wetw;
    for(var i=0;i<WET.length;i++){var m=WET[i];m.roughness=.9-.68*w;m.envMapIntensity=.08+1.05*w;m.color.copy(m.userData.base).multiplyScalar(1-.3*w)}}

  /* ---------- 5. post chain (bloom + ao) ---------- */
  var composer=null,inPost=false,origRender=R.render.bind(R),pw=0,ph=0;
  function loadPost(cb){var s=document.createElement('script');s.src='lib/post-r128.js';s.onload=cb;s.onerror=function(){log('post libs failed to load')};document.head.appendChild(s)}
  var FINAL={uniforms:{tDiffuse:{value:null},exposure:{value:1.12},srgb:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform sampler2D tDiffuse;uniform float exposure;uniform float srgb;varying vec2 vUv;vec3 aces(vec3 x){x*=exposure;return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;if(srgb>0.5){c=pow(aces(c),vec3(1.0/2.2));}else{c=clamp(c,0.0,1.0);}gl_FragColor=vec4(c,1.0);}'};
  function postOn(){loadPost(function(){try{
    var v=new T.Vector2();R.getDrawingBufferSize(v);pw=v.x;ph=v.y;
    var half=R.capabilities.isWebGL2&&(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'));
    var rt=R.capabilities.isWebGL2?new T.WebGLMultisampleRenderTarget(pw,ph,{format:T.RGBAFormat,type:half?T.HalfFloatType:T.UnsignedByteType}):new T.WebGLRenderTarget(pw,ph,{format:T.RGBAFormat,type:T.UnsignedByteType});
    composer=new T.EffectComposer(R,rt);composer.addPass(new T.RenderPass(sc,cam));
    if(FX.ao){var ao=new T.SSAOPass(sc,cam,pw,ph);ao.kernelRadius=6;ao.minDistance=.004;ao.maxDistance=.1;composer.addPass(ao)}
    var bl=new T.UnrealBloomPass(new T.Vector2(pw,ph),.32,.55,S.srgb?.88:.97);composer.addPass(bl);
    var fp=new T.ShaderPass(FINAL);fp.uniforms.srgb.value=S.srgb?1:0;composer.addPass(fp);
    if(S.srgb)R.toneMapping=T.NoToneMapping;
    R.render=function(scene,camera){
      if(!composer||inPost||scene!==sc||camera!==cam){return origRender(scene,camera)}
      try{inPost=true;syncCsm();wetStep();var vv=new T.Vector2();R.getDrawingBufferSize(vv);if(vv.x!==pw||vv.y!==ph){pw=vv.x;ph=vv.y;composer.setPixelRatio(1);composer.setSize(pw,ph)}composer.render()}
      catch(e){console.error('[fx] post failed, disabled',e);composer=null;if(S.srgb)R.toneMapping=T.ACESFilmicToneMapping;origRender(scene,camera)}finally{inPost=false}};
    log('post on: bloom'+(FX.ao?' + ao':''),half?'(half float)':'(8 bit)')}catch(e){console.error('[fx] post setup',e)}})}

  /* ---------- run ---------- */
  var tick=function(){syncCsm();wetStep()};
  var prev=R.render.bind(R);R.render=function(a,b){if(a===sc&&b===cam&&!inPost)tick();return prev(a,b)};
  origRender=R.render.bind(R);
  if(FX.srgb)srgbOn();
  if(FX.csm)csmOn();
  if(FX.env)envOn();
  if(FX.wet)wetOn();
  if(FX.post)postOn();
  window.BPFX={state:S,off:off,recompile:recompile};
  log('ready',JSON.stringify(FX));
}
})();
