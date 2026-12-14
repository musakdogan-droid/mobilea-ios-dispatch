import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
ESPION=open('chk7.py').read().split('ESPION="""')[1].split('"""')[0]
A,Z=sys.argv[1],sys.argv[2]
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
FAUX="""const rec=window.__rec=[];const att=ms=>new Promise(x=>setTimeout(x,ms));const txt=id=>{const e=document.getElementById(id);return e?e.innerText.replace(/\\s+/g,' ').trim():null};
  getAuthToken=async function(){return 'JETON'};
  const _f=window.fetch;window.__erreurStripe=false;
  window.fetch=async function(u,o){u=String(u);if(u.indexOf('mobilea-stripe')<0)return _f.apply(this,arguments);
    const p=u.replace(/^https:\\/\\/[^/]+/,'');const c=JSON.parse(o.body);rec.push(['DEMANDE AU SERVICE DE PAIEMENT',o.method,p,c]);
    let rep={};if(window.__erreurStripe)rep={error:'Refus de test'};else if(p==='/checkout')rep={url:'https://paiement.test/lien',montant:(c.courseIds||[]).length*10,nb:(c.courseIds||[]).length};else if(p==='/abo-checkout')rep={url:'https://paiement.test/abo'};else if(p==='/abo-sync')rep={montant:49};
    return new Response(JSON.stringify(rep),{status:200,headers:{'Content-Type':'application/json'}})};
  window.open=function(u){rec.push(['PAGE DE PAIEMENT OUVERTE',u]);return {}};
  showToast=function(m){rec.push(['MESSAGE',String(m)])};
  gRest=async function(m,p,d){if(m!=='GET'){rec.push(['ECRIT',m,p,d]);return {name:'ID'}}
    if(p==='gerant_abo_tarifs'){const t={};G_OPTIONS.forEach((o,i)=>{t[o.k]=i<3?10+i:0});return t}
    if(p==='gerant_abos/UG')return {statut:'impaye',impayeLe:1765000000000,montant:33};if(p==='gerant_abos')return {UG:{statut:'impaye'},UX:{statut:'actif'}};return null};
  const AUJ=new Date().toISOString().slice(0,10);const C=(id,x)=>Object.assign({_id:id,date:AUJ,heure:'23:50',datetime:AUJ+'T23:50',depart:'Aéroport CDG',arrivee:'Paris',pax:2},x);"""
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre")
    o['dispatch_admin']=await pg.evaluate("""async()=>{"""+FAUX+"""const r={};window._gabVu=1;
      D.chauffeurs=[{_id:'chG',uid:'UG',prenom:'Gerant',nom:'Test',gerant:true}];
      D.courses=[C('c1',{client:'Client A',tel:'0612345678',prix:80,statut:'terminee'}),C('c2',{client:'Client B',prix:50,statut:'payee'}),C('c3',{client:'Client C',prix:60,statut:'terminee',paiement_statut:'en_ligne'}),C('c4',{client:'Client D',prix:0,statut:'terminee'})];
      r.ficheCourse={};for(const id of ['c1','c2','c3','c4']){try{viewCourseDetail(id);await att(250);const ov=document.getElementById('course-detail-ov');r.ficheCourse[id]={ouverte:!!ov,boutonLienPaiement:!!(ov&&ov.innerHTML.indexOf("payLienCourse('"+id+"')")>=0)};if(ov)ov.remove()}catch(e){r.ficheCourse[id]={err:String(e).slice(0,120)}}}
      try{renderFact();await att(200);const h=document.body.innerHTML;r.facturation={lignes:(h.match(/updStatut\\('c\\d','payee'\\)/g)||[]).length,boutonsLien:(h.match(/payLienCourse\\('c\\d'\\)/g)||[])}}catch(e){r.facturation={err:String(e).slice(0,120)}}
      try{payLienCourse('c1');await att(500);r.lienPaiement={fenetre:txt('pay-sheet'),whatsapp:(document.querySelector('#pay-sheet a[href^="https://wa.me/"]')||{href:null}).href,sms:!!document.querySelector('#pay-sheet a[href^="sms:"]')};gSheetFermer('pay-sheet')}catch(e){r.lienPaiement={err:String(e).slice(0,120)}}
      try{payLienCourse('c2');payLienCourse('c4');payLienCourse('zz');await payLien([]);window.__erreurStripe=true;await payLien(['c1'],'','x');window.__erreurStripe=false}catch(e){r.refusErr=String(e).slice(0,120)}
      try{await gabAlerteAdmin()}catch(e){r.alerteErr=String(e).slice(0,100)}
      try{const d=document.createElement('div');d.id='g-admin-opts';document.body.appendChild(d);await gabAdminAfficher('UG');r.ficheGerantAbonnement=txt('g-admin-abo')}catch(e){r.ficheGerantAbonnement='ERR '+String(e).slice(0,100)}
      try{gabPrixOuvrir();await att(200);const ins=[...document.querySelectorAll('#gab-sheet input[id^="gab-p-"]')];r.prixOptions={champs:ins.length,valeurs:ins.slice(0,4).map(i=>i.value)};ins[0].value='25,5';await gabPrixEnregistrer();await att(200);r.prixOptions.fenetreFermee=!document.getElementById('gab-sheet')}catch(e){r.prixOptions={err:String(e).slice(0,120)}}
      try{await gabSync('UG')}catch(e){r.syncErr=String(e).slice(0,100)}
      r.journal=rec;return r}""")
    o['dispatch_admin']['errs']=errs; await ctx.close()
    # temporisation de l'ouverture (8 s puis toutes les 6 s) : doit lancer l'alerte abonnements chez l'admin
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin')
    o['minuterie_admin']=await pg.evaluate("""async()=>{"""+FAUX+"""const avant=!!window._gabVu;D.chauffeurs=[{_id:'chG',uid:'UG',prenom:'Gerant',nom:'Test',gerant:true}];const t0=Date.now();while(!window._gabVu&&Date.now()-t0<16000)await att(300);await att(500);return {dejaFaiteAvantDonnees:avant,declenchee:!!window._gabVu,messages:rec.filter(x=>x[0]==='MESSAGE'&&/impay/i.test(x[1]))}}""")
    await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'},'dispatch')
    o['client_partenaire']=await pg.evaluate("""async()=>{"""+FAUX+"""const r={};
      D.courses=[C('k1',{client:'DUEMEA',prix:80,statut:'confirmee'}),C('k2',{client:'DUEMEA',prix:40,statut:'terminee'}),C('k3',{client:'DUEMEA',prix:50,statut:'payee'}),C('k4',{client:'DUEMEA',prix:30,statut:'annulee'})];
      try{renderClientPortal();await att(300);const h=document.body.innerHTML;r.portail={total:txt('cp-total'),coursesAffichees:(h.match(/clPartagerCourse\\('k\\d'\\)/g)||[]).length,boutonsPayer:(h.match(/clPayerCourse\\('k\\d'\\)/g)||[])}}catch(e){r.portail={err:String(e).slice(0,140)}}
      try{r.aPayer=stripeMesCoursesAPayer().map(c=>c._id);clPayerCourse('k1');await att(300);r.choix=txt('pay-sheet');await clPayerIds(window._clPayIds);await att(300);r.fenetreFermee=!document.getElementById('pay-sheet')}catch(e){r.err=String(e).slice(0,120)}
      try{D.courses=[D.courses[0]];clPayerCourse('k1');await att(400)}catch(e){r.err2=String(e).slice(0,120)}
      try{clProposerCarte('k9',50);await att(200);r.apresReservation=txt('pay-sheet');gSheetFermer('pay-sheet');clProposerCarte('k9',0);await att(100);r.sansMontant=!document.getElementById('pay-sheet')}catch(e){r.err3=String(e).slice(0,120)}
      r.journal=rec;return r}""")
    o['client_partenaire']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'},'chauffeur')
    o['gerant']=await pg.evaluate("""async()=>{"""+FAUX+"""const r={};gUid=function(){return 'UG'};window._gOpts={};G_OPTIONS.forEach(o=>{window._gOpts[o.k]=true});
      try{gNavConstruire()}catch(e){r.navErr=String(e).slice(0,100)}
      const noms=['gerant-planning','gerant-pointage','gerant-rapports','gerant-historique','gerant-partenaires','gerant-parametres'];const fn={'gerant-planning':'renderGerantPlanning','gerant-pointage':'renderGerantPointage','gerant-rapports':'renderGerantRapports','gerant-historique':'renderGerantHistorique','gerant-partenaires':'renderGerantPartenaires','gerant-parametres':'renderGerantParametres'};
      r.aiguillage=[];noms.forEach(n=>{const orig=window[fn[n]];r.aiguillage.push([n,typeof orig]);window[fn[n]]=function(){rec.push(['PAGE RENDUE',n])}});
      try{noms.forEach(n=>gPageRendre(n));gPageRendre('inconnue')}catch(e){r.aigErr=String(e).slice(0,100)}
      r.pageAbonnementPresente=!!document.getElementById('gab-root');
      try{gPageRendre('gerant-abo');await att(600);r.pageAbonnement=txt('gab-root')}catch(e){r.aboErr=String(e).slice(0,100)}
      try{await gabSouscrire();await att(200)}catch(e){r.sousErr=String(e).slice(0,100)}
      r.journal=rec;return r}""")
    o['gerant']['errs']=errs; await ctx.close(); return o
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8895,A),(8896,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8895); z=await run(b,8896)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); ok=oa==oz; print("## ordre des instructions à l ouverture :",len(oa),"avant,",len(oz),"après ->","MÊME ORDRE" if oa==oz else "ORDRE DIFFERENT")
            for k in a:
                same=a[k]==z[k]; ok=ok and same
                print('##',k,'->','IDENTIQUE à avant' if same else 'DIFFERENT'); print(json.dumps(z[k],ensure_ascii=False,indent=1)[:5000])
                if not same:
                    for kk in set(a[k])|set(z[k]):
                        if a[k].get(kk)!=z[k].get(kk): print('   DIFF',kk,'AVANT',json.dumps(a[k].get(kk),ensure_ascii=False)[:1500],'APRES',json.dumps(z[k].get(kk),ensure_ascii=False)[:1500])
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT IDENTIQUE' if ok else 'DIFFERENCES')
asyncio.run(main())
