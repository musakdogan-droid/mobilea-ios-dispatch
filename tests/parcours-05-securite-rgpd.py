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
async def page(b,port,sess,h,sw='block'):
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers=sw); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    if sess: await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(6500)
    return ctx,pg,errs
async def run(b,port):
    o={}
    # 1. chauffeur : alerte de proximité -> envoi de notification
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur')
    o['chauffeur_alerte_agents']=await pg.evaluate("""async()=>{const r={};window.__push=[];
      sendPushNotification=function(){window.__push.push(Array.from(arguments).map(a=>typeof a==='string'?a:JSON.stringify(a)));return Promise.resolve({ok:true,status:200})};
      Object.keys(localStorage).filter(k=>k.startsWith('mobilea_secu_push_')).forEach(k=>localStorage.removeItem(k));
      D.chauffeurs=[{_id:'ch1',prenom:'Ali',nom:'Test',vehImmatJour:'AB-123-CD'}];
      D.courses=[{_id:'c1',chauffeur:'Ali Test',chauffeurId:'ch1',statut:'en_route',client:'DUEMEA',depart:'DUEMEA',arrivee:'CDG',datetime:new Date(Date.now()+15*60000).toISOString(),passagers:[{prenom:'Test',nom:'Un',present:true}]}];
      window._secuSitesCache={t:Date.now(),L:[{_id:'s1',soc:'DUEMEA',nom:'Site Test',adresse:'20 Rue du Cochet, 77700 Bailly',lat:48.85,lng:2.78,rayonKm:0.5,notif:{a:'agent1'}}]};
      try{await checkArriveeSecurite(48.853,2.783)}catch(e){r.err=String(e).slice(0,140)}
      r.nbEnvois=window.__push.length;r.titre=(window.__push[0]||[])[0];r.message=(window.__push[0]||[])[1];r.cibles=(window.__push[0]||[])[3];
      // 2e passage : pas de doublon
      try{await checkArriveeSecurite(48.853,2.783)}catch(e){}
      r.nbApres2ePassage=window.__push.length;
      try{r.alerteCle=alerteCle('Du Émea / Site 1')}catch(e){r.alerteCleErr=String(e).slice(0,100)}
      try{r.mdpLongueur=secuMdpAleatoire().length}catch(e){r.mdpErr=String(e).slice(0,100)}
      r.checkArrivee=typeof checkArriveeSecurite;return r}""")
    o['chauffeur_alerte_agents']['errs']=errs; await ctx.close()
    # 2. client partenaire : menu Agents sécurité ; agent sécurité : écran Sécurité
    for nom,s in (('client_partenaire',{'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'}),('agent_securite',{'role':'client','isSecurite':True,'societe':'DUEMEA','name':'Agent','uid':'US','email':'ag@x.fr','clientUser':'ag@x.fr'})):
        ctx,pg,errs=await page(b,port,s,'client')
        o[nom]=await pg.evaluate("""()=>({menus:[...document.querySelectorAll('#main-nav .dyn-nav')].map(e=>e.textContent.trim()),menuAgents:!!document.querySelector('.dyn-nav[data-p="secu-agents"]'),menuSecurite:!!document.querySelector('.dyn-nav[data-p="securite"]'),ecranSecu:[...document.querySelectorAll('[id^="secu-"]')].length})""")
        o[nom]['errs']=errs; await ctx.close()
    # 3. admin : bouton Agents sécurité dans Comptes clients
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin')
    o['admin']=await pg.evaluate("""async()=>{const r={};try{gp('comptes-clients')}catch(e){r.gpErr=String(e).slice(0,100)}await new Promise(x=>setTimeout(x,800));r.boutonAgents=!!document.getElementById('secu-adm-btn');try{await secuAdmin();r.fenetre=[...document.querySelectorAll('[id^="secu-"]')].length}catch(e){r.admErr=String(e).slice(0,120)}return r}""")
    o['admin']['errs']=errs; await ctx.close(); return o
async def horsligne(b,port):
    ctx=await b.new_context(service_workers='allow'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page()
    await pg.goto(root+'/index.html#dispatch'); await pg.wait_for_timeout(7000)
    cache=await pg.evaluate("caches.keys().then(async ks=>{let o=[];for(const k of ks){if(/static/.test(k))o=o.concat((await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname))}return o.sort()})")
    await ctx.route('**/*',lambda r: r.abort() if not r.request.url.startswith(root) else r.continue_()); await ctx.set_offline(True)
    r={'precharges':cache}
    try:
        await pg.reload(); await pg.wait_for_timeout(5000)
        r['reseau_coupe']=await pg.evaluate("(()=>{const ty=n=>{try{return (0,eval)('typeof '+n)}catch(e){return 'ABSENT'}};return {app:ty('startApp'),espaceSecurite:ty('checkArriveeSecurite'),gestionPaie:ty('rgNavChauffeur'),rapportCA:ty('rcBoutons'),importExcel:ty('importExcel'),rgpd:ty('srLoadCsp')}})()")
    except Exception as e: r['reseau_coupe']='ERREUR '+str(e)[:100]
    await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8841,AV),(8842,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8841); z=await run(b,8842)
            for k in a: print(k,'APRES',z[k]); print(k,'->','IDENTIQUE à avant' if a[k]==z[k] else 'DIFFERENT, avant='+str(a[k]))
            print('HORS-LIGNE APRES',await horsligne(b,8842)); await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
