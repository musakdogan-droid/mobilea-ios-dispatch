import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AV, AP = sys.argv[1], sys.argv[2]
import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
async def run(b,port):
    ctx=await b.new_context(); root='http://localhost:%d'%port
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    await ctx.route('**/*',route); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps({'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'})))
    await pg.goto(root+'/index.html#admin'); await pg.wait_for_timeout(5000)
    r=await pg.evaluate("""async()=>{const o={patched:!!(window.gp&&window.gp._srCleanPatched),gpLen:String(window.gp).length,osrLen:String(window.openSecuriteRgpd).length,purge:typeof gpsPurgeRgpd};
      try{gp('chauffeurs');o.pageCh=document.getElementById('page-chauffeurs').classList.contains('on')}catch(e){o.gpErr=String(e)}
      try{await openSecuriteRgpd();o.sr=!!document.querySelector('.sr-page')}catch(e){o.srErr=String(e)}
      try{gp('dispatch');o.back=document.getElementById('page-dispatch').classList.contains('on')}catch(e){o.gpErr2=String(e)}
      return o}""")
    r['errs']=errs; await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8821,AV),(8822,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8821); z=await run(b,8822); print('avant',a); print('après',z); print('IDENTIQUE' if a==z else 'DIFFERENT'); await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
