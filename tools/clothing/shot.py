import sys,asyncio
from playwright.async_api import async_playwright
async def main(url,out,w=1800,h=900):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        pg.on('console',lambda m:print('console:',m.text) if m.type in('error','log') else None)
        pg.on('pageerror',lambda e:print('PAGEERR',e))
        await pg.goto(url)
        await pg.wait_for_function('window.done===true',timeout=90000)
        await pg.locator("canvas").first.screenshot(path=out); print("INFO",await pg.evaluate("window.info"))
        await b.close()
asyncio.run(main(sys.argv[1],sys.argv[2]))
