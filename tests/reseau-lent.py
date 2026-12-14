# Réseau lent : chaque module arrive avec un retard, pour voir si du code d'app.js (minuteries, promesses)
# appelle une fonction d'un module avant qu'il soit chargé. Compare les erreurs avant / après.
import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, json, subprocess, sys, re
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
A,Z=sys.argv[1],sys.argv[2]; RET=float(sys.argv[3]) if len(sys.argv)>3 else 0.35
S={'admin':({'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'dispatch'),
 'dispatch':({'role':'dispatch','name':'Disp','uid':'UD','email':'d@x.fr'},'dispatch'),
 'chauffeur':({'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur'),
 'gérant':({'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'},'chauffeur'),
 'client partenaire':({'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'},'dispatch'),
 'client particulier':({'role':'client','name':'Jean Client','uid':'UP','email':'p@x.fr','clientUser':'p@x.fr'},'dispatch'),
 'agent sécurité':({'role':'client','isSecurite':True,'societe':'DUEMEA','name':'Agent','uid':'US','email':'ag@x.fr','clientUser':'ag@x.fr'},'dispatch'),
 'connexion':(None,'dispatch'),'lien course':({'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'dispatch?course=abc123')}
async def essai(b,port,nom,retard):
    sess,h=S[nom]; root='http://localhost:%d'%port
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block')
    async def route(r):
        u=r.request.url
        if u.startswith(root):
            if '/modules/' in u and retard: await asyncio.sleep(retard)
            return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    await ctx.route('**/*',route); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(re.sub(r'\s+',' ',str(e))[:160]))
    pg.on('console',lambda m: errs.append('console: '+re.sub(r'\s+',' ',m.text)[:160]) if m.type=='error' and 'is not defined' in m.text else None)
    if sess: await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    url=root+'/index.html'+('?course=abc123#dispatch' if 'course=' in h else '#'+h)
    await pg.goto(url,wait_until='commit'); await pg.wait_for_timeout(int(1000*(retard*36+9)))
    r=await pg.evaluate("()=>({app:getComputedStyle(document.getElementById('app')).display,login:getComputedStyle(document.getElementById('login')).display,manque:(typeof modulesManquants==='function')?modulesManquants():'?',menus:[...document.querySelectorAll('#main-nav .ni')].filter(e=>e.offsetParent!==null).length})")
    r['errs']=sorted(set(errs)); await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8911,A),(8912,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0'])
            for nom in S:
                a,z=await asyncio.gather(essai(b,8911,nom,RET),essai(b,8912,nom,RET))
                neuf=[e for e in z['errs'] if e not in a['errs']]
                bon=not neuf and a['app']==z['app'] and a['login']==z['login'] and z['manque']==[] and a['menus']==z['menus']; ok=ok and bon
                print('%-5s %-19s écran app=%s/%s connexion=%s/%s menus=%s/%s erreurs avant=%d après=%d nouvelles=%d'%('OK' if bon else 'ECHEC',nom,a['app'],z['app'],a['login'],z['login'],a['menus'],z['menus'],len(a['errs']),len(z['errs']),len(neuf)))
                for e in neuf: print('      NOUVELLE ERREUR :',e)
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT EST OK' if ok else 'ECHEC')
asyncio.run(main())
