import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AV, AP = sys.argv[1], sys.argv[2]
import asyncio, json, subprocess, sys, hashlib
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
def mkroute(root, log):
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if r.request.method!='GET': log.append(r.request.method+' '+u.split('?')[0][-60:])
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        return await r.fulfill(body='',content_type='application/javascript')
    return route
G={'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'}
async def page(b,port,sess,sw='block'):
    log=[]; ctx=await b.new_context(viewport={'width':1280,'height':900},service_workers=sw); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root,log)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    await pg.goto(root+'/index.html#chauffeur'); await pg.wait_for_timeout(6500)
    return ctx,pg,errs,log
JS_PAGES="""async()=>{const r={};r.menus=[...document.querySelectorAll('#main-nav .ni')].filter(e=>e.offsetParent!==null).map(e=>e.textContent.trim());
  const norm=s=>s.replace(/\\d{4}-\\d{2}-\\d{2}T[\\d:.]+Z?/g,'DATE').replace(/\\d{1,2}:\\d{2}(:\\d{2})?/g,'H').replace(/\\s+/g,' ');
  for(const p of ['gerant-dashboard','gerant-nouveau','gerant-transferts','gerant-chauffeurs','gerant-vehicules']){try{gp(p)}catch(e){r[p+'_err']=String(e).slice(0,100)}await new Promise(x=>setTimeout(x,1200));const el=document.getElementById('page-'+p);const t=el?norm(el.innerText):'';r[p]={affichee:!!(el&&el.classList.contains('on')),texte:t.length,debut:t.slice(0,60)}}
  return r}"""
JS_CREER="""async(mode)=>{const rec=[];const cl=o=>JSON.parse(JSON.stringify(o,(k,v)=>(typeof v==='string'&&/^\\d{4}-\\d{2}-\\d{2}T/.test(v)&&k!=='datetime')?'DATE':(k==='ref'||k==='createdAt'||k==='updatedAt'?'X':v)));
  fbPush=async function(p,d){rec.push(['ENREGISTRE',p,cl(d)]);return 'ID_TEST'};fbUpdate=async function(p,id,d){rec.push(['MODIFIE',p,id,cl(d)]);return true};
  sendPushNotification=async function(){rec.push(['NOTIFICATION',...Array.from(arguments).map(a=>a==null?null:(typeof a==='string'?a:JSON.stringify(a)))]);return {ok:true}};
  startOfferCycle=async function(){rec.push(['CYCLE_OFFRE',arguments[0]]);return false};addLog=async function(t){rec.push(['JOURNAL',String(t).slice(0,60)])};
  try{gPrivPreparer=function(){return null}}catch(e){}
  D.chauffeurs=[{_id:'chG',prenom:'Gerant',nom:'Test',soc_nom:'SOCTEST',uid:'UG'},{_id:'ch2',prenom:'Ali',nom:'Deux',soc_nom:'SOCTEST',gerant_id:'chG'}];
  window._gerantData={mesChauffeurs:D.chauffeurs.slice(1)};
  try{gp('gerant-nouveau')}catch(e){}await new Promise(x=>setTimeout(x,1500));
  const set=(id,v)=>{const e=document.getElementById(id);if(e){if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=v;e.appendChild(o)}e.value=v}return !!e};
  set('gn-client','CLIENT TEST');set('gn-dt','2026-12-20T10:00');set('gn-dep','CDG Terminal 2');set('gn-arr','Disneyland Paris');set('gn-pax','2');set('gn-prix','100');set('gn-prix-ch','70');set('gn-notes','TEST local');
  if(mode==='mon_chauffeur')set('gn-mon-ch','ch2');
  let err=null;try{await gerantCreerTransfert(mode)}catch(e){err=String(e).slice(0,140)}
  return {err,nb:rec.length,types:rec.map(x=>x[0]),notifs:rec.filter(x=>x[0]==='NOTIFICATION'),course:(rec.find(x=>x[0]==='ENREGISTRE')||[])[2]||null,tout:rec}}"""
async def run(b,port):
    o={}
    ctx,pg,errs,log=await page(b,port,G); o['gerant_pages']=await pg.evaluate(JS_PAGES); o['gerant_pages']['errs']=errs; await ctx.close()
    for mode in ('mon_chauffeur','reseau'):
        ctx,pg,errs,log=await page(b,port,G); r=await pg.evaluate(JS_CREER,mode); r['errs']=errs; r['ecritures_reseau']=log; o['creer_'+mode]=r; await ctx.close()
    ctx,pg,errs,log=await page(b,port,{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'})
    o['chauffeur_simple']={'menus':await pg.evaluate("[...document.querySelectorAll('#main-nav .ni')].filter(e=>e.offsetParent!==null).map(e=>e.textContent.trim())"),'gerantSetVan':await pg.evaluate("typeof gerantSetVan"),'errs':errs}; await ctx.close()
    return o
async def horsligne(b,port):
    log=[]; ctx=await b.new_context(service_workers='allow'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root,log)); pg=await ctx.new_page()
    await pg.goto(root+'/index.html#dispatch'); await pg.wait_for_timeout(7000)
    cache=await pg.evaluate("caches.keys().then(async ks=>{let o=[];for(const k of ks){if(/static/.test(k))o=o.concat((await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname))}return o.sort()})")
    await ctx.route('**/*',lambda r: r.abort() if not r.request.url.startswith(root) else r.continue_()); await ctx.set_offline(True)
    r={'precharges':len(cache),'modules':[c for c in cache if 'modules' in c]}
    try:
        await pg.reload(); await pg.wait_for_timeout(5000)
        r['reseau_coupe']=await pg.evaluate("(()=>{const ty=n=>{try{return (0,eval)('typeof '+n)}catch(e){return 'ABSENT'}};return {app:ty('startApp'),espaceGerant:ty('gerantCreerTransfert'),espaceSecurite:ty('checkArriveeSecurite'),gestionPaie:ty('rgNavChauffeur'),rapportCA:ty('rcBoutons'),importExcel:ty('importExcel'),rgpd:ty('srLoadCsp')}})()")
    except Exception as e: r['reseau_coupe']='ERREUR '+str(e)[:100]
    await ctx.close(); return r
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8851,AV),(8852,AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8851); z=await run(b,8852)
            for k in a:
                same=json.dumps(a[k],sort_keys=True,ensure_ascii=False)==json.dumps(z[k],sort_keys=True,ensure_ascii=False)
                v=dict(z[k]); v.pop('tout',None)
                print('##',k,'->','IDENTIQUE à avant' if same else 'DIFFERENT'); print('  ',json.dumps(v,ensure_ascii=False)[:1100])
                if not same: print('   AVANT',json.dumps(a[k],ensure_ascii=False)[:900])
            print('## HORS-LIGNE',await horsligne(b,8852)); await b.close()
    finally:
        for x in srv: x.terminate()
asyncio.run(main())
