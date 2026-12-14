import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AV, AP = sys.argv[1], sys.argv[2]
import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
ESPION=open('chk7.py').read().split('ESPION="""')[1].split('"""')[0]
def mkroute(root):
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    return route
async def page(b,port,sess,h,espion=False):
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    if espion: await pg.add_init_script(ESPION)
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(6000)
    return ctx,pg,errs
FAUX="""const rec=window.__rec=[];const CH=[{_id:'chG',prenom:'Gerant',nom:'Test',gerant:true,uid:'UG',soc_nom:'SOCTEST'},{_id:'ch2',prenom:'Ali',nom:'Deux',uid:'U2',soc_nom:'SOCTEST'},{_id:'ch3',prenom:'Zoe',nom:'Trois',soc_nom:'SOCTEST'}];
  const FIL={m:{a:{de:'g',t:'Bonjour',at:10},b:{de:'c',t:'Bien reçu',at:20},c:{de:'g',t:'Départ à 8 h',at:30}},lu:{g:15,c:12}};
  fbGet=async function(p){return p==='chauffeurs'?CH.slice():[]};
  gRest=async function(m,p,d){if(m!=='GET'){rec.push(['ECRIT',m,p.replace(/\\/lu\\/.*/,'/lu'),d&&typeof d==='object'?Object.assign({},d,{at:'T'}):(typeof d==='number'?'T':d)]);return {name:'ID'}}
    if(p==='gerant_options/UG/suivi')return true;if(/^gerant_msgs\\/UG\\/U2$/.test(p))return FIL;if(p==='gerant_msgs/UG')return {U2:FIL};return null};
  sendPushNotification=async function(){rec.push(['NOTIFICATION',...Array.from(arguments).map(a=>a==null?null:(typeof a==='string'?a:JSON.stringify(a)))]);return {ok:true}};"""
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre"); await ctx.close()
    # gérant : page Mon équipe, ouverture d'une conversation, envoi d'un message
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'},'chauffeur')
    o['gerant']=await pg.evaluate("""async()=>{"""+FAUX+"""gUid=function(){return 'UG'};window._gOpts={suivi:true};const r={};
      try{gNavConstruire()}catch(e){r.navErr=String(e).slice(0,100)}r.menuEquipe=[...document.querySelectorAll('#main-nav .ni')].map(e=>e.textContent.trim()).filter(x=>/quipe|Suivi|Messag/i.test(x));
      let root=document.getElementById('gm-root');r.pagePresente=!!root;
      try{await renderGerantEquipe()}catch(e){r.err=String(e).slice(0,120)}root=document.getElementById('gm-root');
      const t=root?root.innerText.replace(/\\s+/g,' '):'';r.equipe=(t.match(/Ali Deux|Zoe Trois/g)||[]);r.nonLus=/\\b1\\b/.test(t);r.dernier=/Vous : Départ à 8 h/.test(t);
      try{gmOuvrir('U2');await new Promise(x=>setTimeout(x,600));r.conversationOuverte=!!document.getElementById('gm-sheet');r.messagesAffiches=(document.getElementById('gm-msgs')||{innerText:''}).innerText.split('\\n').filter(x=>/Bonjour|Bien reçu|Départ/.test(x)).length;
        document.getElementById('gm-input').value='Message TEST local';await gmEnvoyer();await new Promise(x=>setTimeout(x,400))}catch(e){r.err2=String(e).slice(0,120)}
      r.enregistrements=window.__rec.filter(x=>x[0]==='ECRIT'&&/\\/m$/.test(x[2]));r.notifications=window.__rec.filter(x=>x[0]==='NOTIFICATION');
      try{gmFermer();r.fermee=!document.getElementById('gm-sheet')}catch(e){r.err3=String(e).slice(0,100)}return r}""")
    o['gerant']['errs']=errs; await ctx.close()
    # chauffeur d'un gérant : bouton « Mon gérant » + non-lus ; puis réponse au gérant
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Ali Deux','uid':'U2','chauffeurId':'ch2','socNom':'SOCTEST','email':'c@x.fr'},'chauffeur')
    o['chauffeur_avec_gerant']=await pg.evaluate("""async()=>{"""+FAUX+"""gUid=function(){return 'U2'};window._gGerantLien=null;const r={};
      try{await gChauffeurLienGerant()}catch(e){r.err=String(e).slice(0,120)}
      const b=document.querySelector('#main-nav .g-nav-gerant');r.bouton=!!b;r.texte=b?b.innerText.replace(/\\s+/g,' ').trim():null;r.lien=window._gGerantLien;
      try{gmOuvrirGerant();await new Promise(x=>setTimeout(x,600));r.conversationOuverte=!!document.getElementById('gm-sheet');document.getElementById('gm-input').value='Réponse TEST';await gmEnvoyer();await new Promise(x=>setTimeout(x,400))}catch(e){r.err2=String(e).slice(0,120)}
      r.enregistrements=window.__rec.filter(x=>x[0]==='ECRIT'&&/\\/m$/.test(x[2]));r.notifications=window.__rec.filter(x=>x[0]==='NOTIFICATION');return r}""")
    o['chauffeur_avec_gerant']['errs']=errs; await ctx.close()
    # chauffeur sans société : pas de bouton
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Seul','uid':'U9','chauffeurId':'ch9','email':'s@x.fr'},'chauffeur')
    o['chauffeur_sans_gerant']=await pg.evaluate("""async()=>{"""+FAUX+"""gUid=function(){return 'U9'};try{await gChauffeurLienGerant()}catch(e){}return {bouton:!!document.querySelector('#main-nav .g-nav-gerant'),menus:[...document.querySelectorAll('#main-nav .ni')].filter(e=>e.offsetParent!==null).map(e=>e.textContent.trim())}}""")
    o['chauffeur_sans_gerant']['errs']=errs; await ctx.close(); return o
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8891,AV),(8892,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8891); z=await run(b,8892)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); print("## ordre des instructions à l ouverture :",len(oa),"avant,",len(oz),"après ->","MÊME ORDRE" if oa==oz else "ORDRE DIFFERENT")
            for k in a:
                same=json.dumps(a[k],sort_keys=True)==json.dumps(z[k],sort_keys=True)
                print('##',k,'->','IDENTIQUE à avant' if same else 'DIFFERENT'); print('  ',json.dumps(z[k],ensure_ascii=False)[:900])
                if not same: print('   AVANT',json.dumps(a[k],ensure_ascii=False)[:900])
            await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
