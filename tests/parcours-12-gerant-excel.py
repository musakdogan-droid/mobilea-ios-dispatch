import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, json, subprocess, sys, re
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read(); XL=open(ICI+'/node_modules/xlsx/dist/xlsx.full.min.js','rb').read()
ESPION=open('chk7.py').read().split('ESPION="""')[1].split('"""')[0]
A,Z=sys.argv[1],sys.argv[2]
def mkroute(root):
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if 'xlsx.full.min.js' in u: return await r.fulfill(body=XL,content_type='application/javascript')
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
def norm(o):
    s=json.dumps(o,ensure_ascii=False); s=re.sub(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z','HORODATAGE',s); s=re.sub(r'"k": "c[a-z0-9]{8,}"','"k": "CLE"',s); return json.loads(s)
FAUX="""const rec=window.__rec=[];const att=ms=>new Promise(x=>setTimeout(x,ms));const txt=id=>{const e=document.getElementById(id);return e?e.innerText.replace(/\\s+/g,' ').trim():null};
  showToast=function(m){rec.push(['MESSAGE',String(m)])};try{gJT=function(m){rec.push(['MESSAGE',String(m)])}}catch(e){}
  sendPushNotification=async function(){rec.push(['NOTIFICATION',...Array.from(arguments).map(a=>a==null?null:(typeof a==='string'?a:JSON.stringify(a)))]);return {ok:true}};
  window.confirm=function(){return true};
  const fichier=async()=>{await gxXlsx();if(!XLSX.__esp){XLSX.__esp=1;XLSX.writeFile=function(wb,nom){const f={};wb.SheetNames.forEach(n=>{f[n]=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''})});rec.push(['FICHIER TÉLÉCHARGÉ',nom,f])}}};"""
FAUXG=FAUX+"""gUid=function(){return 'UG'};window._gOpts={};G_OPTIONS.forEach(o=>{window._gOpts[o.k]=true});
  const M=new Date().toISOString().slice(0,7);
  const CH=[{_id:'chG',prenom:'Gerant',nom:'Test',gerant:true,uid:'UG',soc_nom:'SOCTEST'},{_id:'ch2',prenom:'Ali',nom:'Deux',uid:'U2',tel:'0600000002',soc_nom:'SOCTEST'},{_id:'ch3',prenom:'Zoe',nom:'Trois',soc_nom:'SOCTEST'},{_id:'ch4',prenom:'Autre',nom:'Societe',soc_nom:'AILLEURS'}];
  const EXIST=[{_id:'e1',datetime:M+'-20T10:00',depart:'Aéroport CDG',arrivee:'Disneyland Paris',client:'Dupont',tel:'0611111111',vehicule:'van',pax:3,bags:2,prix:90,prixChauffeur:60,chauffeur:'Ali Deux',statut:'attribuee',ref:'R1',createdByUid:'UG',creePar:'gerant',_priv:{clientNom:'Hotel Test',st:{id:'p1'}}},{_id:'e2',datetime:M+'-21T08:30',depart:'Orly',arrivee:'Paris 8e',client:'Martin',vehicule:'berline',pax:1,prix:70,prixChauffeur:45,statut:'nouvelle',ref:'R2',createdByUid:'UG',creePar:'gerant'}];
  fbGet=async function(p){return p==='chauffeurs'?CH.slice():(p==='courses'?EXIST.slice():[])};fbQueryEq=async function(){return EXIST.map(x=>Object.assign({},x))};fbInvalidate=function(){};
  let nid=0;fbPush=async function(p,d){nid++;rec.push(['TRANSFERT ENREGISTRÉ',p,d]);return 'N'+nid};
  gPrivEnregistrer=async function(id,p){rec.push(['DONNÉES PRIVÉES',id,p])};gJournal=function(m){rec.push(['JOURNAL',String(m)])};
  gMaSociete=async function(){return {nom:'SOCTEST SARL',siret:'12345678900011',adresse:'1 rue Test',tva:'FR00',tvaApplicable:true,tel:'0102030405',email:'soc@test.fr',iban:'FR76'}};
  gpCharger=async function(){GP.clients=[{_id:'cl1',nom:'Hotel Test'}];GP.partenaires=[{_id:'p1',nom:'Sous-traitant Un',contact:'Paul',tel:'0700000001',email:'st@test.fr',chauffeurs:{a:{k:'ka',nom:'Rémi Sous',tel:'0700000002',vehicule:'Classe V',immat:'AA-111-AA'},b:{k:'kb',nom:'Lina Sous'}}},{_id:'p2',nom:'Partenaire Deux',chauffeurs:[]}];GP.parametres={prefixe:'ST',delai:30,tel:'0102',email:'f@test.fr',mentions:'Merci'};GP.erreur=null};
  gRest=async function(m,p,d){if(m!=='GET'){rec.push(['ECRIT',m,p,d]);return {name:'ID'}}return null};
  const _gp=gp;gp=function(n){rec.push(['PAGE OUVERTE',n])};"""
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre")
    o['dispatch_outils_excel']=await pg.evaluate("""async()=>{"""+FAUX+"""const r={};
      try{r.bibliotheque=await gxXlsx();await fichier();const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['A','B'],[1,2]]),'Essai');r.enregistre=await gxEnregistrer(wb,'essai.xlsx')}catch(e){r.err=String(e).slice(0,120)}
      for(const f of ['vrExcel','co2BilanExporter','co2RapportExcel','rcExporter']){try{r[f]=typeof window[f];if(typeof window[f]==='function'){await window[f]();await att(300)}}catch(e){r[f+'_err']=String(e).slice(0,100)}}
      r.journal=rec;return r}""")
    o['dispatch_outils_excel']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'},'dispatch')
    o['portail_client_export']=await pg.evaluate("""async()=>{"""+FAUX+"""const r={};const AUJ=new Date().toISOString().slice(0,10);
      D.courses=[{_id:'k1',client:'DUEMEA',datetime:AUJ+'T10:00',depart:'CDG',arrivee:'Paris',prix:80,statut:'confirmee',pax:2},{_id:'k2',client:'DUEMEA',datetime:AUJ+'T12:00',depart:'Orly',arrivee:'Chessy',prix:40,statut:'terminee',pax:1}];
      try{await fichier();XT.vue=D.courses.slice();r.type=typeof window.xtTelecharger;await window.xtTelecharger();await att(400)}catch(e){r.err=String(e).slice(0,120)}r.journal=rec;return r}""")
    o['portail_client_export']['errs']=errs; await ctx.close()
    G={'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'}
    ctx,pg,errs=await page(b,port,G,'chauffeur')
    o['gerant_excel']=await pg.evaluate("""async()=>{"""+FAUXG+"""const r={};await fichier();
      try{gNavConstruire()}catch(e){r.navErr=String(e).slice(0,100)}
      try{gxOuvrir();await att(300);const t=txt('gx-sheet')||'';r.fenetre={ouverte:!!document.getElementById('gx-sheet'),longueurTexte:t.length,debut:t.slice(0,90),du:gVal('gx-du'),au:gVal('gx-au')}}catch(e){r.fenetre={err:String(e).slice(0,120)}}
      try{await gxExporter();await att(300)}catch(e){r.expErr=String(e).slice(0,120)}
      try{await gxModele();await att(300)}catch(e){r.modErr=String(e).slice(0,120)}
      const T=['Date','Heure','Départ','Arrivée','Client / passager','Téléphone','Véhicule','Passagers','Bagages','Prix client (€)','Prix chauffeur (€)','Paiement','Client facturé','Chauffeur','Notes'];
      const J=n=>String(n).padStart(2,'0')+'/'+M.slice(5,7)+'/'+M.slice(0,4);
      const L=[T,[J(22),'09:15','Gare de Lyon','Disneyland Paris','Durand','0622222222','Van',4,3,95,60,'Compte','Hotel Test','Ali Deux','VIP'],
        [J(23),'14:00','Orly','Versailles','Petit','','',1,0,80,50,'À bord','','',''],
        ['pas une date','10:00','A','B','X','','',1,0,10,5,'','','',''],
        [J(24),'07:45','CDG T2','Paris 16e','Leroy','','Soucoupe',2,1,70,45,'','Client Inconnu','Jean Inconnu',''],
        [J(20),'10:00','Aéroport CDG','Disneyland Paris','Dupont','','Van',3,2,90,60,'','','',''],
        [J(23),'14:00','Orly','Versailles','Petit bis','','',1,0,80,50,'','','',''],
        [J(25),'','Sans heure','B','Y','','',1,0,10,5,'','','',''],
        [J(26),'18:30','Chessy','Orly','Roux','','Berline',1,1,65,40,'','','Trois Zoe','']];
      const lire=async(nom,contenu,type)=>{await gxLire({files:[new File([contenu],nom,{type:type||''})],value:''});await att(400);return {apercu:txt('gx-apercu'),lignes:(GX.lignes||[]).map(x=>Object.assign({},x,{ch:x.ch?x.ch._id:null}))}};
      try{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(L),'Transferts');r.lecture=await lire('essai-import.xlsx',XLSX.write(wb,{bookType:'xlsx',type:'array'}))}catch(e){r.lecture={err:String(e).slice(0,140)}}
      try{await gxImporter();await att(500);r.apresImport={fenetreFermee:!document.getElementById('gx-sheet'),lignesRestantes:(GX.lignes||[]).length}}catch(e){r.impErr=String(e).slice(0,140)}
      try{gxOuvrir();await att(200);r.csv=await lire('essai.csv','Date;Heure;Départ;Arrivée;Client\\n'+J(27)+';11:00;Paris;Reims;Csv Un\\n'+J(28)+';25:99;Paris;Lille;Csv Deux\\n','text/csv');
        r.sansTitres=(await lire('faux.csv','Nom;Ville\\nA;B\\n','text/csv')).apercu;r.sansArrivee=(await lire('faux2.csv','Date;Heure;Départ\\n'+J(27)+';11:00;Paris\\n','text/csv')).apercu;gSheetFermer('gx-sheet')}catch(e){r.csvErr=String(e).slice(0,140)}
      r.journal=rec;return r}""")
    o['gerant_excel']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,G,'chauffeur')
    o['gerant_soustraitants_parametres']=await pg.evaluate("""async()=>{"""+FAUXG+"""const r={};
      try{gNavConstruire()}catch(e){r.navErr=String(e).slice(0,100)}
      r.chauffeursSousTraitant=[gstChauffeurs({chauffeurs:{a:{nom:'A'},b:{tel:'x'}}}).length,gstChauffeurs({chauffeurs:[{nom:'B'},null]}).length,gstChauffeurs(null).length];
      r.pagesPresentes=[!!document.getElementById('gst-root'),!!document.getElementById('gpa-root')];
      try{await renderGerantPartenaires();await att(300);r.pageSousTraitants=txt('gst-root')}catch(e){r.stErr=String(e).slice(0,140)}
      try{gstEditer('p1');await att(200);r.fiche={nom:gVal('gst-nom'),chauffeurs:document.querySelectorAll('#gst-ch-liste input[id^="gst-ch-nom-"]').length};gstChAjouter();document.getElementById('gst-ch-nom-2').value='Nouveau Chauffeur';document.getElementById('gst-ch-immat-2').value='bb-222-bb';gstChRetirer(1);r.fiche.apresAjoutEtRetrait=[...document.querySelectorAll('#gst-ch-liste input[id^="gst-ch-nom-"]')].map(i=>i.value);await gstEnregistrer('p1');await att(300)}catch(e){r.ficheErr=String(e).slice(0,140)}
      try{gstEditer('');await att(150);await gstEnregistrer('');document.getElementById('gst-nom').value='Tout Neuf';document.getElementById('gst-email').value='pasunemail';await gstEnregistrer('');document.getElementById('gst-email').value='';await gstEnregistrer('');await att(300)}catch(e){r.nouvErr=String(e).slice(0,140)}
      try{await gstSupprimer('p2');await att(300)}catch(e){r.supErr=String(e).slice(0,140)}
      try{await renderGerantParametres();await att(300);r.pageParametres=txt('gpa-root');r.champs={prefixe:gVal('gpa-prefixe'),delai:gVal('gpa-delai'),tel:gVal('gpa-tel'),email:gVal('gpa-email')};document.getElementById('gpa-prefixe').value='ab-9!';document.getElementById('gpa-delai').value='200';await gpaEnregistrer();await att(300)}catch(e){r.paErr=String(e).slice(0,140)}
      r.journal=rec;return r}""")
    o['gerant_soustraitants_parametres']['errs']=errs; await ctx.close(); return norm(o)
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8898,A),(8899,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8898); z=await run(b,8899)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); ok=oa==oz; print("## ordre des instructions à l ouverture :",len(oa),"avant,",len(oz),"après ->","MÊME ORDRE" if oa==oz else "ORDRE DIFFERENT")
            for k in a:
                same=a[k]==z[k]; ok=ok and same
                print('##',k,'->','IDENTIQUE à avant' if same else 'DIFFERENT'); print(json.dumps(z[k],ensure_ascii=False,indent=1))
                if not same:
                    for kk in set(a[k])|set(z[k]):
                        if a[k].get(kk)!=z[k].get(kk): print('   DIFF',kk,'AVANT',json.dumps(a[k].get(kk),ensure_ascii=False)[:1500],'APRES',json.dumps(z[k].get(kk),ensure_ascii=False)[:1500])
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT IDENTIQUE' if ok else 'DIFFERENCES')
asyncio.run(main())
