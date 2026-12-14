import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AP = sys.argv[1]
import asyncio, json, subprocess, sys, re
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
S={'admin (dispatch)':({'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'dispatch'),
 'chauffeur':({'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur'),
 'gérant':({'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'},'chauffeur'),
 'client partenaire':({'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'},'dispatch'),
 'agent sécurité':({'role':'client','isSecurite':True,'societe':'DUEMEA','name':'Agent','uid':'US','email':'ag@x.fr','clientUser':'ag@x.fr'},'dispatch')}
MODS=re.findall(r'/modules/([a-z-]+)\.js',open(AP+'/index.html',encoding='utf-8').read())
OBS="""(function(){var n=function(){try{sessionStorage.setItem('__msgs',String((+sessionStorage.getItem('__msgs')||0)+1))}catch(e){}};
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes&&m.addedNodes.forEach(function(x){if(x.textContent&&x.textContent.indexOf("pas pu se charger")>=0&&!x.__vu){x.__vu=1;n()}})})}).observe(document,{childList:true,subtree:true});})();"""
async def essai(b,port,nom,sans,une_fois=False):
    sess,h=S[nom]; root='http://localhost:%d'%port; compte=[]; bloque=[]
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block')
    async def route(r):
        u=r.request.url
        if u.split('?')[0].split('#')[0].endswith('/index.html'): compte.append(1)
        if sans and ('/modules/%s.js'%sans) in u and not (une_fois and bloque):
            bloque.append(1); return await r.abort()
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    await ctx.route('**/*',route); pg=await ctx.new_page(); errs=[]; warns=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:100])); pg.on('console',lambda m: warns.append(m.text) if 'Modules non charg' in m.text else None)
    await pg.add_init_script("if(!localStorage.getItem('__init')){localStorage.setItem('simplycab_session', %s);localStorage.setItem('__init','1')}"%json.dumps(json.dumps(sess)))
    await pg.add_init_script(OBS)
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(9000)
    n1=len(compte); await pg.wait_for_timeout(4000)
    r=await pg.evaluate("""()=>({app:getComputedStyle(document.getElementById('app')).display,login:getComputedStyle(document.getElementById('login')).display,msgs:+sessionStorage.getItem('__msgs')||0,cle:sessionStorage.getItem('mobilea_modules_recharge'),manque:(typeof modulesManquants==='function')?modulesManquants():'?'})""")
    r.update(chargements=n1,chargementsFin=len(compte),warns=sorted(set(warns)),errs=len(errs)); await ctx.close(); return r
async def main():
    srv=subprocess.Popen([sys.executable,'-m','http.server','8890'],cwd=AP,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0'])
            taches=[(n,None) for n in S]+[(n,m) for m in MODS for n in ('admin (dispatch)','chauffeur')]
            for i in range(0,len(taches),6):
                lot=taches[i:i+6]; res=await asyncio.gather(*[essai(b,8890,n,sans) for n,sans in lot])
                for (n,sans),r in zip(lot,res):
                    if sans is None: bon=r['chargements']==1 and r['chargementsFin']==1 and r['msgs']==0 and r['manque']==[] and r['cle'] is None and r['app']=='block' and not r['warns']
                    else: bon=r['chargements']==2 and r['chargementsFin']==2 and r['msgs']==1 and r['manque']==[sans] and r['app']=='block' and r['warns']==['Modules non chargés : '+sans]
                    ok=ok and bon
                    print('%-5s module retiré=%-22s compte=%-18s chargements=%d(+4s:%d) message=%d manquants=%s app=%s erreursPage=%d'%('OK' if bon else 'ECHEC',sans or 'aucun',n,r['chargements'],r['chargementsFin'],r['msgs'],r['manque'],r['app'],r['errs']))
            for n in ('chauffeur','admin (dispatch)'):
                r=await essai(b,8890,n,'dispatch-vues',une_fois=True)
                bon=r['chargements']==2 and r['chargementsFin']==2 and r['msgs']==0 and r['manque']==[] and r['cle'] is None
                ok=ok and bon; print('%-5s PANNE PASSAGÈRE (module absent au 1er chargement seulement) compte=%s chargements=%d message=%d manquants=%s cléEffacée=%s'%('OK' if bon else 'ECHEC',n,r['chargements'],r['msgs'],r['manque'],r['cle'] is None))
            await b.close()
    finally: srv.terminate()
    print('RESULTAT :','TOUT EST OK' if ok else 'ECHEC')
asyncio.run(main())
