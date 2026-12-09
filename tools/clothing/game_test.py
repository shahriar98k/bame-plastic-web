import asyncio,sys,time as _t
T0=_t.time()
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':1100,'height':620})
        errs=[];reqs=[];pg.on('request',lambda r:reqs.append(r.url.split('/models/')[-1]) if 'outfits/player' in r.url else None); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m:errs.append('C:'+m.text[:200]) if (m.type in ('error','warning') or 'outfit' in m.text.lower()) else None)
        pg.on('response',lambda r:reqs.append('RESP %s %d @%.0fs'%(r.url.split('/outfits/')[-1],r.status,_t.time()-T0)) if '/outfits/' in r.url else None)
        await pg.goto('http://localhost:8123/index.html',wait_until='commit',timeout=120000); await pg.wait_for_timeout(15000)
        await pg.wait_for_timeout(8000); await pg.evaluate("()=>{document.getElementById('un').value='TestMan';document.getElementById('go').click()}"); await pg.wait_for_timeout(int(sys.argv[1])*1000)
        r=await pg.evaluate('''()=>({state:BPOUT._state(),stats:BPOUT.stats,player:BPOUT.player||null,outfitMeshes:(()=>{let n=0;try{BPCHAR&&0}catch(e){};return n})(),ped:(window.PED&&PED.stats)?PED.stats():null,pieces:Object.keys(BPOUT._piece()).length})''')
        print(r); print('player files fetched:',reqs); print('errors:',[e for e in errs if 'GL Driver' not in e and 'Texture marked' not in e][:10])
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        await pg.wait_for_timeout(3000)
        d=await pg.evaluate("()=>{try{render(0.016)}catch(e){};return R.domElement.toDataURL('image/jpeg',0.85)}")
        import base64; open('/tmp/game1.jpg','wb').write(base64.b64decode(d.split(',')[1])); print('saved canvas'); await b.close()
asyncio.run(main())
