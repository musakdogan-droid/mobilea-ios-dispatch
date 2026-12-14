import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AV, AP = sys.argv[1], sys.argv[2]
import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
def mkroute(root):
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    return route
async def page(b,port,sess,h):
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(6500)
    return ctx,pg,errs
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin')
    o['admin']=await pg.evaluate("""async()=>{const r={};try{gp('rapports')}catch(e){r.gpErr=String(e)}await new Promise(x=>setTimeout(x,3500));
      r.boutonGestion=!!document.getElementById('rg-btn-rap');r.boutonsRapportCA=[...document.querySelectorAll('[id^="rc-btn"]')].length;
      r.rgOuvrir=typeof rgOuvrir;r.wrapLen=String(window.renderGerantRapports).length;
      try{await rgOuvrir();r.ecranGestion=!!document.querySelector('[id^="rg-"]')&&[...document.querySelectorAll('[id^="rg-"]')].length}catch(e){r.rgErr=String(e).slice(0,120)}
      try{if(typeof rcOuvrir==='function'){await rcOuvrir();r.ecranRapportCA=[...document.querySelectorAll('[id^="rc-"]')].length}}catch(e){r.rcErr=String(e).slice(0,120)}
      return r}""")
    o['admin']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur')
    o['chauffeur']=await pg.evaluate("""async()=>{const r={};D.chauffeurs=[{_id:'ch1',prenom:'Ali',nom:'Test'}];window._rgNavFait=false;
      try{await rgNavChauffeur()}catch(e){r.navErr=String(e).slice(0,120)}
      const b=document.getElementById('rg-nav-frais');r.menuMesFrais=!!b;r.libelle=b?b.textContent.trim():null;
      r.menus=[...document.querySelectorAll('#main-nav .ni')].filter(e=>e.offsetParent!==null).map(e=>e.textContent.trim());
      try{if(b){b.click();await new Promise(x=>setTimeout(x,1500));r.ecranFrais=[...document.querySelectorAll('[id^="rg-"]')].length}}catch(e){r.clicErr=String(e).slice(0,120)}
      return r}""")
    o['chauffeur']['errs']=errs; await ctx.close(); return o
async def horsligne(b,port):
    # 1re visite en ligne (le service worker s'installe), puis réseau coupé et rechargement
    ctx=await b.new_context(service_workers='allow'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page()
    await pg.goto(root+'/index.html#dispatch'); await pg.wait_for_timeout(7000)
    sw=await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))")
    cache=await pg.evaluate("caches.keys().then(async ks=>{const o={};for(const k of ks){o[k]=(await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname)}return o})")
    await ctx.unroute('**/*'); await ctx.set_offline(True)
    r={'sw':sw,'static':sorted(sum([v for k,v in cache.items() if 'static' in k],[]))}
    try:
        await pg.reload(); await pg.wait_for_timeout(5000)
        r['horsligne']=await pg.evaluate("(()=>{const ty=n=>{try{return (0,eval)('typeof '+n)}catch(e){return 'ABSENT'}};return {startApp:ty('startApp'),gestionPaie:ty('rgNavChauffeur'),rapportCA:ty('rcBoutons'),importExcel:ty('importExcel'),rgpd:ty('srLoadCsp')}})()")
    except Exception as e: r['horsligne']='ERREUR '+str(e)[:100]
    await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8831,AV),(8832,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8831); z=await run(b,8832)
            for k in a: print(k,'AVANT',a[k]); print(k,'APRES',z[k]); print(k,'->','IDENTIQUE' if a[k]==z[k] else 'DIFFERENT')
            print('HORS-LIGNE AVANT',await horsligne(b,8831)); print('HORS-LIGNE APRES',await horsligne(b,8832)); await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
