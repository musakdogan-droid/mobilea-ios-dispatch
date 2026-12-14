import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AV, AP = sys.argv[1], sys.argv[2]
import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
ESPION="""(()=>{const J=window.__ordre=[];let fini=false;document.addEventListener('DOMContentLoaded',()=>{fini=true});
 const sig=f=>{try{return String(f).replace(/\\s+/g,' ').slice(0,70)}catch(e){return '?'}};
 const w=(o,n,lab)=>{const or=o[n];o[n]=function(a,b){if(!fini){try{J.push(lab+'|'+(typeof a==='function'?sig(a)+'|'+b:a+'|'+sig(b)))}catch(e){}}return or.apply(this,arguments)}};
 w(window,'setInterval','setInterval');w(window,'setTimeout','setTimeout');w(document,'addEventListener','document.on');w(window,'addEventListener','window.on');})();"""
def mkroute(root):
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    return route
async def page(b,port,sess,h,vp=(1280,800),sw='block',espion=False):
    ctx=await b.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers=sw); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    if sess: await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    if espion: await pg.add_init_script(ESPION)
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(6000)
    return ctx,pg,errs
ADM={'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'}
async def run(b,port):
    o={}
    # 1. ordre d'exécution au chargement
    ctx,pg,errs=await page(b,port,ADM,'admin',espion=True)
    ordre=await pg.evaluate("window.__ordre"); o['_ordre']=ordre; o['ordre_chargement']={'nb_instructions':len(ordre),'errs':errs}; await ctx.close()
    # 2. fenêtres sur téléphone (largeur 390)
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur',vp=(390,844))
    o['fenetres_telephone']=await pg.evaluate("""async()=>{const mk=id=>{const ov=document.createElement('div');ov.id=id;ov.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px';ov.innerHTML='<div style="width:600px;max-width:600px;background:#fff"><div><button aria-label="Fermer">x</button></div><div style="overflow:auto">contenu</div></div>';document.body.appendChild(ov);return ov};
      const a=mk('rg-ov'),p=mk('rg-f-ov'),autre=mk('autre-ov');await new Promise(x=>setTimeout(x,300));
      const r={css:!!document.getElementById('mf-css'),grande:[...a.classList].sort().join(' '),petite:[...p.classList].sort().join(' '),nonConcernee:[...autre.classList].join(' '),boutonFermer:a.querySelector('button').classList.contains('mf-x'),largeurFenetre:Math.round(a.firstElementChild.getBoundingClientRect().width)};
      a.remove();p.remove();autre.remove();return r}""")
    o['fenetres_telephone']['errs']=errs; await ctx.close()
    # 3. suggestions d'adresses + 4. cache Google Maps + réparation partenaires
    ctx,pg,errs=await page(b,port,ADM,'admin')
    o['suggestions_adresses']=await pg.evaluate("""async()=>{const mk=()=>{const d=document.createElement('div');d.className='pac-container';d.style.display='block';document.body.appendChild(d);return d};const r={};
      let d=mk();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));r.echap=getComputedStyle(d).display;d.remove();
      d=mk();document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r.clicDehors=getComputedStyle(d).display;d.remove();
      d=mk();d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r.clicSurLaListe=getComputedStyle(d).display;d.remove();
      d=mk();window.dispatchEvent(new HashChangeEvent('hashchange'));r.changementPage=getComputedStyle(d).display;d.remove();
      r.pacCacher=typeof pacCacher;r.partenairesReparer=typeof partenairesReparer;return r}""")
    o['cache_google_maps']=await pg.evaluate("""async()=>{let appels=0,appelsIti=0;function DM(){};DM.prototype.getDistanceMatrix=function(req,cb){appels++;const res={rows:[{elements:[{status:'OK',distance:{value:42000,text:'42 km'},duration:{value:2400,text:'40 min'}}]}],originAddresses:['A'],destinationAddresses:['B']};if(typeof cb==='function'){cb(res,'OK');return}return Promise.resolve(res)};
      function DS(){};DS.prototype.route=function(req,cb){appelsIti++;const res={routes:[{legs:[]}]};if(typeof cb==='function'){cb(res,'OK');return}return Promise.resolve(res)};
      window.google=window.google||{};window.google.maps=Object.assign(window.google.maps||{},{DistanceMatrixService:DM,DirectionsService:DS});
      const r={installeur:typeof window._mblCacheMapsInstaller};try{r.installe=window._mblCacheMapsInstaller()}catch(e){r.err=String(e).slice(0,100)}
      const req={origins:['20 rue du Cochet, Bailly'],destinations:['Aeroport CDG'],travelMode:'DRIVING'};const s=new DM();
      const un=await new Promise(x=>s.getDistanceMatrix(req,(res,st)=>x(st)));const deux=await new Promise(x=>s.getDistanceMatrix(req,(res,st)=>x(st)));
      r.statuts=[un,deux];r.appelsGoogleDistance=appels;const it=new DS();const rq={origin:'A1',destination:'B1',travelMode:'DRIVING'};
      await new Promise(x=>it.route(rq,()=>x()));await new Promise(x=>it.route(rq,()=>x()));r.appelsGoogleItineraire=appelsIti;
      try{Object.keys(localStorage).filter(k=>k.startsWith('mbl_dm_')).forEach(k=>localStorage.removeItem(k))}catch(e){}return r}""")
    o['cache_google_maps']['errs']=errs; await ctx.close(); return o
async def horsligne(b,port):
    ctx=await b.new_context(service_workers='allow'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page()
    await pg.goto(root+'/index.html#dispatch'); await pg.wait_for_timeout(7000)
    cache=await pg.evaluate("caches.keys().then(async ks=>{let o=[];for(const k of ks){if(/static/.test(k))o=o.concat((await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname))}return o.sort()})")
    await ctx.route('**/*',lambda r: r.abort() if not r.request.url.startswith(root) else r.continue_()); await ctx.set_offline(True)
    r={'modules_precharges':len([c for c in cache if 'modules' in c])}
    try:
        await pg.reload(); await pg.wait_for_timeout(5000)
        r['reseau_coupe']=await pg.evaluate("(()=>{const ty=n=>{try{return (0,eval)('typeof '+n)}catch(e){return 'ABSENT'}};return {app:ty('startApp'),outilsDivers:ty('pacCacher'),cacheMaps:ty('_mblCacheMapsInstaller'),espaceGerant:ty('gerantCreerTransfert'),espaceSecurite:ty('checkArriveeSecurite'),gestionPaie:ty('rgNavChauffeur'),rapportCA:ty('rcBoutons'),importExcel:ty('importExcel'),rgpd:ty('srLoadCsp')}})()")
    except Exception as e: r['reseau_coupe']='ERREUR '+str(e)[:100]
    await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8861,AV),(8862,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8861); z=await run(b,8862)
            oa,oz=a.pop('_ordre'),z.pop('_ordre')
            print('## ordre des instructions au chargement :',len(oa),'avant,',len(oz),'après ->','MÊME ORDRE' if oa==oz else 'ORDRE DIFFERENT')
            if oa!=oz:
                for i,(x,y) in enumerate(zip(oa,oz)):
                    if x!=y: print('   1re différence au rang',i,'\n   avant:',x[:120],'\n   après:',y[:120]); break
            for k in a:
                print('##',k,'->','IDENTIQUE à avant' if a[k]==z[k] else 'DIFFERENT'); print('  ',json.dumps(z[k],ensure_ascii=False)[:600])
                if a[k]!=z[k]: print('   AVANT',json.dumps(a[k],ensure_ascii=False)[:600])
            print('## HORS-LIGNE',await horsligne(b,8862)); await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
