import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':900,'height':520}); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)[:200])); pg.on('console',lambda m:errs.append('C:'+m.text[:200]) if ('outfit' in m.text.lower() or m.type=='error') and 'GL Driver' not in m.text else None)
        await pg.goto('http://localhost:8123/index.html',wait_until='commit',timeout=120000); await pg.wait_for_timeout(15000)
        await pg.evaluate("()=>{document.getElementById('un').value='TestMan';document.getElementById('go').click()}"); await pg.wait_for_timeout(int(sys.argv[1])*1000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}"); await pg.wait_for_timeout(int(sys.argv[2])*1000)
        r=await pg.evaluate("""()=>{const o={player:BPOUT.player||null,meshes:[]};const rig=BPCHAR.rig;
          rig.traverse(x=>{if(x.isSkinnedMesh){const m=x.material;o.meshes.push([x.name,x.geometry.attributes.position.count,x.geometry.index?x.geometry.index.count/3:0,m&&m.map&&m.map.image?String(m.map.image.src||m.map.image.width).split('/').slice(-2).join('/'):null])}});return o}""")
        print(r); print('errors:',errs[:8]); await b.close()
asyncio.run(main())
