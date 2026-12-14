import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AV, AP = sys.argv[1], sys.argv[2]
import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
ESPION=open('chk7.py').read().split('ESPION="""')[1].split('"""')[0]
CH={'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'}
ADM={'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'}
def mkroute(root,sans=None,compte=None):
    async def route(r):
        u=r.request.url
        if compte is not None and u.split('?')[0].endswith('/index.html'): compte.append(1)
        if sans and sans in u: return await r.abort()
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    return route
async def page(b,port,sess,h,espion=False,sans=None,compte=None,attente=6000):
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root,sans,compte)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    if sess: await pg.add_init_script("if(!localStorage.getItem('__init')){localStorage.setItem('simplycab_session', %s);localStorage.setItem('__init','1')}"%json.dumps(json.dumps(sess)))
    if espion: await pg.add_init_script(ESPION)
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(attente)
    return ctx,pg,errs
ETAT="""()=>({connexion:getComputedStyle(document.getElementById('login')).display,app:getComputedStyle(document.getElementById('app')).display,message:[...document.querySelectorAll('.toast')].map(t=>t.textContent.trim()).filter(x=>x).slice(-1)[0]||null,session:!!localStorage.getItem('simplycab_session')})"""
async def scen(b,port,fiche):
    ctx,pg,errs=await page(b,port,CH,'chauffeur')
    await pg.evaluate("(f)=>{try{chDroitsSync(Object.assign({_id:'ch1'},f))}catch(e){window.__e=String(e)}}",fiche); await pg.wait_for_timeout(900)
    r=await pg.evaluate(ETAT); r['rechargementPrevu']=await pg.evaluate("!!window._chRechargePrevu"); r['voirPrix']=await pg.evaluate("(()=>{try{return SESSION?SESSION.voirPrix:null}catch(e){return null}})()"); r['err']=await pg.evaluate("window.__e||null"); r['errs']=errs
    await ctx.close(); return r
async def run(b,port,apres):
    o={}
    ctx,pg,errs=await page(b,port,ADM,'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre")
    o['fiche_chauffeur_admin']=await pg.evaluate("""async()=>{const r={enveloppe:!!(window.openChauffeurModal&&window.openChauffeurModal._droits)};try{openChauffeurModal();await new Promise(x=>setTimeout(x,1800));r.casesReorganisees=!!document.getElementById('ch-droits-communs');r.nbCases=document.querySelectorAll('#ch-droits-communs input[type=checkbox]').length}catch(e){r.err=String(e).slice(0,120)}return r}""")
    o['fiche_chauffeur_admin']['errs']=errs; await ctx.close()
    o['chauffeur_bloque']=await scen(b,port,{'blocked':True})
    o['chauffeur_archive']=await scen(b,port,{'archived':True})
    o['droits_modifies']=await scen(b,port,{'voirPrix':False})
    o['droits_inchanges']=await scen(b,port,{})
    return o
async def garde(b,port,sess,sans):
    compte=[]; ctx,pg,errs=await page(b,port,sess,'chauffeur' if sess['role']=='chauffeur' else 'admin',sans=sans,compte=compte,attente=11000)
    r=await pg.evaluate(ETAT); r['chargementsDeLaPage']=len(compte); r['controleDroits']=await pg.evaluate("typeof chDroitsVerifier"); r['menus']=await pg.evaluate("[...document.querySelectorAll('#main-nav .ni')].filter(e=>e.offsetParent!==null).length"); r['errs']=errs[:2]
    await pg.wait_for_timeout(4000); r['chargementsApres4sDePlus']=len(compte); await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8871,AV),(8872,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8871,False); z=await run(b,8872,True)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); print("## ordre des instructions à l ouverture :",len(oa),'avant,',len(oz),'après ->','MÊME ORDRE' if oa==oz else 'ORDRE DIFFERENT')
            for k in a:
                print('##',k,'->','IDENTIQUE à avant' if a[k]==z[k] else 'DIFFERENT'); print('  ',json.dumps(z[k],ensure_ascii=False)[:500])
                if a[k]!=z[k]: print('   AVANT',json.dumps(a[k],ensure_ascii=False)[:500])
            print('## GARDE-FOU, module présent, chauffeur :',json.dumps(await garde(b,8872,CH,None),ensure_ascii=False))
            print('## GARDE-FOU, module ABSENT, chauffeur :',json.dumps(await garde(b,8872,CH,'/modules/droits-chauffeur.js'),ensure_ascii=False))
            print('## GARDE-FOU, module ABSENT, admin :',json.dumps(await garde(b,8872,ADM,'/modules/droits-chauffeur.js'),ensure_ascii=False))
            await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
