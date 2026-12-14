import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, json, subprocess, sys, re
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
def norm(o):
    s=json.dumps(o,ensure_ascii=False)
    s=re.sub(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z','HORODATAGE',s)
    s=re.sub(r'\b1[78]\d{11}\b','MS',s)
    s=re.sub(r'"suiviToken": "[A-Za-z0-9]+"','"suiviToken": "JETON"',s); s=re.sub(r'ext_[a-z0-9]+_[a-z0-9]+','JETON_EXT',s); s=re.sub(r'(?<=[a-zé ])\d\d:\d\d(?=[A-ZÉa-z✅🤝❌])','HH:MM',s); s=re.sub(r'[?&](s|t|k|token|jeton)=[A-Za-z0-9_]{12,}','?JETON',s)
    o=json.loads(s)
    for k in o:
        if isinstance(o[k],dict) and 'pas' in o[k]:
            fond=[]
            for x in o[k]['pas']:
                fond+=[e for e in x['journal'] if len(e)>2 and isinstance(e[2],str) and e[2].startswith('gerant_par_soc/')]
                x['journal']=[e for e in x['journal'] if not (len(e)>2 and isinstance(e[2],str) and e[2].startswith('gerant_par_soc/'))]
            o[k]['ecrituresDeFond']=sorted(json.dumps(e,ensure_ascii=False) for e in fond)
            for x in o[k]['pas']: x['journal']=sorted(x['journal'],key=lambda e:json.dumps(e,ensure_ascii=False,sort_keys=True))
    return o
FAUX="""const rec=window.__rec=[];const att=ms=>new Promise(x=>setTimeout(x,ms));
  const court=s=>{s=String(s||'').replace(/\\s+/g,' ').trim();return {long:s.length,debut:s.slice(0,170)}};
  const feuilles=()=>{const o={};document.querySelectorAll('[id$="-sheet"]').forEach(e=>{o[e.id]=court(e.innerText)});return o};
  const racine=id=>{const e=document.getElementById(id);return e?court(e.innerText):null};
  window.fbAuth={currentUser:{uid:'UG',getIdToken:async()=>'JETON'}};getAuthToken=async function(){return 'JETON'};
  showToast=function(m){rec.push(['MESSAGE',String(m)])};
  sendPushNotification=async function(){rec.push(['NOTIFICATION',...Array.from(arguments).map(a=>a==null?null:(typeof a==='string'?a:JSON.stringify(a)))]);return {ok:true}};
  playNewCourseAlert=function(){rec.push(['ALERTE SONORE'])};
  window.confirm=function(){return true};window.prompt=function(){return 'TEST'};window.open=function(u){rec.push(['FENÊTRE OUVERTE',String(u).slice(0,120)]);return {document:{write(){},close(){}},focus(){},print(){},close(){}}};
  try{navigator.clipboard.writeText=async function(t){rec.push(['COPIÉ',String(t).slice(0,160)])}}catch(e){}
  try{docsGarde=async function(){return true}}catch(e){}
  const AUJ=(d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());
  const DB=window.__DB={gerant_options:{UG:{}},gerant_data:{UG:{clients:{cl1:{nom:'Hotel Test',email:'hotel@test.fr',tel:'0102030405',adresse:'1 rue de Paris'},cl2:{nom:'Agence Deux'}},
      tarifs:{t1:{dep:'CDG',arr:'Paris',prixClient:95,prixChauffeur:60,vehicule:'berline'},z1:{type:'zone',nom:'Orly → Chessy',dep:['orly'],arr:['chessy','disney'],prix:{berline:80,van:100},bidir:true,prio:10}},
      courses_priv:{g1:{prix:90,prixChauffeur:55,clientId:'cl1',clientNom:'Hotel Test'},g3:{prix:120,prixChauffeur:70,clientId:'cl1',clientNom:'Hotel Test'},g5:{prix:60,prixChauffeur:40,clientId:'cl1',clientNom:'Hotel Test'}},
      partenaires:{p1:{nom:'Sous-traitant Un',tel:'0700000001',chauffeurs:{a:{k:'ka',nom:'Rémi Sous',tel:'0700000002',vehicule:'Classe V',immat:'AA-111-AA'}}}},parametres:{prefixe:'ST',delai:30},compteurs:{}}}};
  G_OPTIONS.forEach(o=>{DB.gerant_options.UG[o.k]=true});
  const noeud=(p,creer)=>{const ks=p.split('/').filter(Boolean);let n=DB;for(let i=0;i<ks.length-1;i++){if(n[ks[i]]==null||typeof n[ks[i]]!=='object'){if(!creer)return [null,null];n[ks[i]]={}}n=n[ks[i]]}return [n,ks[ks.length-1]]};
  let nid=0;const _f=window.fetch;
  window.fetch=async function(u,o){u=String(u);o=o||{};const J=x=>new Response(JSON.stringify(x),{status:200,headers:{'Content-Type':'application/json'}});
    if(u.indexOf(FB_URL)===0){const p=u.slice(FB_URL.length+1).split('.json')[0];const m=o.method||'GET';const b=o.body!==undefined?JSON.parse(o.body):undefined;
      if(m==='GET'){const [n,k]=noeud(p,false);return J(n&&n[k]!==undefined?JSON.parse(JSON.stringify(n[k])):null)}
      rec.push(['ECRIT (données privées)',m,p,b]);const [n,k]=noeud(p,true);
      if(m==='PUT'){n[k]=b;return J(b)}if(m==='PATCH'){n[k]=Object.assign({},n[k]||{},b);Object.keys(b).forEach(x=>{if(b[x]===null)delete n[k][x]});return J(b)}
      if(m==='POST'){nid++;n[k]=n[k]||{};n[k]['N'+nid]=b;return J({name:'N'+nid})}if(m==='DELETE'){delete n[k];return J(null)}return J(null)}
    if(u.indexOf(location.origin)===0)return _f.apply(this,arguments);
    rec.push(['APPEL EXTERNE',(o.method||'GET'),u.replace(/[?].*/,'').slice(0,90)]);return J({})};
  const CH=[{_id:'chG',prenom:'Gerant',nom:'Test',gerant:true,uid:'UG',soc_nom:'SOCTEST',soc_siret:'12345678900011',soc_adresse:'1 rue Test',soc_tvaapp:'oui',soc_tva:'FR00',email:'g@x.fr',tel:'0600000000'},{_id:'ch2',prenom:'Ali',nom:'Deux',uid:'U2',tel:'0600000002',soc_nom:'SOCTEST'},{_id:'ch3',prenom:'Zoe',nom:'Trois',uid:'U3',soc_nom:'SOCTEST'},{_id:'ch4',prenom:'Autre',nom:'Societe',soc_nom:'AILLEURS'}];
  const base=(id,x)=>Object.assign({_id:id,type:'transfert',creePar:'gerant',createdByUid:'UG',createdBy:'Gerant Test',soc_nom:'SOCTEST',gPrive:true,vehicule:'berline',pax:2,bags:1},x);
  const COURSES=window.__C=[base('g1',{datetime:AUJ+'T23:30',depart:'Aéroport CDG',arrivee:'Paris 8e',client:'Durand',tel:'0611111111',statut:'nouvelle',chauffeur:'',prixChauffeur:55}),
    base('g2',{datetime:AUJ+'T23:40',depart:'Orly',arrivee:'Chessy',client:'Martin',statut:'attribuee',chauffeur:'Ali Deux',chauffeurId:'ch2',chauffeurUid:'U2',prixChauffeur:50}),
    base('g3',{datetime:AUJ.slice(0,8)+'01T10:00',depart:'Gare de Lyon',arrivee:'Versailles',client:'Petit',statut:'terminee',chauffeur:'Zoe Trois',chauffeurId:'ch3',prixChauffeur:70}),
    base('g4',{datetime:AUJ+'T23:50',depart:'Paris',arrivee:'Reims',client:'Roux',statut:'nouvelle',chauffeur:''}),
    base('g5',{datetime:AUJ.slice(0,8)+'01T15:00',depart:'CDG',arrivee:'Paris',client:'Blanc',statut:'terminee',chauffeur:'Ali Deux',chauffeurId:'ch2',prixChauffeur:40})];
  fbGet=async function(p){return p==='chauffeurs'?CH.map(x=>Object.assign({},x)):(p==='courses'?COURSES.map(x=>Object.assign({},x)):[])};
  fbQueryEq=async function(p,c,v){return COURSES.filter(x=>x[c]===v).map(x=>Object.assign({},x))};fbInvalidate=function(){};
  fbUpdate=async function(p,k,d){rec.push(['MODIFIÉ',p,k,d]);if(p==='courses'){const c=COURSES.find(x=>x._id===k);if(c){Object.assign(c,d)}}return true};
  fbDelete=async function(p,k){rec.push(['SUPPRIMÉ',p,k]);if(p==='courses'){const i=COURSES.findIndex(x=>x._id===k);if(i>=0)COURSES.splice(i,1)}return true};
  let cid=0;fbPush=async function(p,d){cid++;rec.push(['CRÉÉ',p,d]);if(p==='courses')COURSES.push(Object.assign({_id:'NC'+cid},d));return 'NC'+cid};
  const r={pas:[]};
  const pas=async(nom,f,racines)=>{const n0=rec.length;let err=null;try{await f();await att(380)}catch(e){err=String(e).slice(0,150)}const x={nom:nom,journal:rec.slice(n0),fenetres:feuilles()};if(err)x.ERREUR=err;(racines||[]).forEach(id=>{x[id]=racine(id)});r.pas.push(x)};
  const mettre=(id,v)=>{const e=document.getElementById(id);if(!e)throw new Error('champ absent : '+id);e.value=v};"""
GERANT=FAUX+"""
  await pas('options et menus',async()=>{await gOptsCharger();gNavConstruire();r.menus=[...document.querySelectorAll('#main-nav .ni')].map(e=>e.textContent.replace(/\\s+/g,' ').trim()).filter(Boolean);r.acces=[gOpt('agenda'),gOpt('clients'),gerantAccesTransferts(),gerantAccesDashboard(),gUid()]});
  await pas('Mon dispatch : affichage',()=>renderGerantAgenda(true),['ga-root']);
  await pas('fiche du transfert g1',()=>gaDetail('g1'));
  await pas('attribuer g1 : liste',()=>gaAttribuer('g1'));
  await pas('attribuer g1 à Ali Deux',()=>gaAttribuerA('ch2'));
  await pas('attribuer g2 : liste',()=>gaAttribuer('g2'));
  await pas('remplacer Ali Deux par Zoe Trois sur g2',()=>gaAttribuerA('ch3'));
  await pas('attribuer g1 : liste (bis)',()=>gaAttribuer('g1'));
  await pas('confier g1 au sous-traitant : fenêtre',()=>gaConfierSt('p1','ka'));
  await pas('confier g1 au sous-traitant : valider',async()=>{mettre('ga-st-prix','45,5');await gaConfierStOK()});
  await pas('modifier g2 : fenêtre',()=>gaModifier('g2'));
  await pas('modifier g2 : valider avec nouveau départ',async()=>{r.champsModif=[...document.querySelectorAll('#ga-sheet [id^="gam-"]')].map(e=>e.id);mettre('gam-dep','Orly Ouest');await gaModifierOK('g2')});
  await pas('annuler g2',()=>gaAnnuler('g2'));
  await pas('dupliquer g1',()=>gaDupliquer('g1'));
  await pas('lien du transfert g1',()=>gaLien('g1'));
  await pas('lien de suivi passager g1',()=>gaSuivi('g1'));
  await pas('supprimer g4',()=>gaSupprimer('g4'));
  await pas('filtre, jour suivant, retour, cocher',async()=>{gaFiltre('tous');await att(200);gaDecaler(1);await att(200);gaAller(AUJ);await att(200);gaCocher('g1',true);gaToutCocher(true)},['ga-root']);
  await pas('Mes clients & tarifs : affichage',()=>renderGerantClients(),['gcl-root']);
  await pas('tarifs : affichage',()=>gtfDessiner(),['gtf-root']);
  await pas('zone tarifaire : nouvelle',async()=>{gtfZoneEditer('');await att(200);mettre('gtfz-nom','CDG → Paris');mettre('gtfz-dep','cdg, roissy');mettre('gtfz-arr','paris');mettre('gtfz-p-berline','99');mettre('gtfz-h-berline','60');await gtfZoneEnregistrer('')});
  await pas('zone tarifaire : supprimer z1',()=>gtfSupprimer('z1'));
  await pas('hors zone et attente : enregistrer',async()=>{await gtfHorsZoneEnregistrer();await gtfAttenteEnregistrer()});
  await pas('client : nouveau',async()=>{gclEditer('');await att(200);mettre('gcl-nom','Client Neuf');mettre('gcl-email','neuf@test.fr');await gclEnregistrer('')});
  await pas('client : sans nom (refus)',async()=>{gclEditer('');await att(150);await gclEnregistrer('');gSheetFermer('gcl-sheet')});
  await pas('client : ouvrir et modifier cl1',async()=>{gclOuvrir('cl1');await att(250);gclEditer('cl1');await att(200);mettre('gcl-tel','0199999999');await gclEnregistrer('cl1')});
  await pas('tarif par trajet : nouveau pour cl1',async()=>{gtarEditer('','cl1');await att(200);mettre('gtar-dep','Orly');mettre('gtar-arr','Paris');mettre('gtar-pc','75');await gtarEnregistrer('','cl1')});
  await pas('prix automatiques',async()=>{await gpCharger(true);r.prix=[await gPrixAuto('cl1','Orly','Paris','berline',AUJ+'T10:00'),await gPrixAuto('','Aéroport CDG Roissy','Paris 8e','berline',AUJ+'T10:00'),await gPrixAuto('','Paris centre','Roissy CDG','berline',AUJ+'T23:30'),await gPrixAuto('cl2','Lille','Reims','berline',AUJ+'T10:00')];r.tarifTrouve=gTarifTrouver('cl1','Orly','Paris','berline');r.zone=gtfZoneTrouver('Roissy CDG','Paris')});
  await pas('tarif par trajet : supprimer t1',()=>gtarSupprimer('t1'));
  await pas('espace client : gérer cl1',()=>gcGerer('cl1'));
  await pas('espace client : e-mail invalide (refus)',async()=>{mettre('gc-email','pasbon');await gcCreer('cl1')});
  await pas('client : supprimer cl2',()=>gclSupprimer('cl2'));
  await pas('Ma facturation : affichage',()=>renderGerantFacturation(),['gf-root']);
  await pas('facturation : chercher les transferts de cl1',async()=>{mettre('gf-client','cl1');mettre('gf-du',AUJ.slice(0,8)+'01');mettre('gf-au',AUJ);await gfChercher();r.aFacturer=(GF.lignes||[]).map(c=>[c._id,c.prix])},['gf-resultat']);
  await pas('facturation : générer la facture',async()=>{(GF.lignes||[]).forEach(c=>gfCocher(c._id,true));await gfGenerer()});
  await pas('facturation : historique, voir, payée',async()=>{await gpCharger(true);r.factures=GP.factures.map(f=>({numero:f.numero,total:f.totalTTC!=null?f.totalTTC:f.total,nb:(f.courses||f.lignes||[]).length,payee:!!f.payee}));gfHisto();await att(200);const f=GP.factures[0];if(f){gfVoir(f._id);await gfPayee(f._id)}},['gf-histo']);
  await pas('facturation : supprimer la facture',async()=>{const f=GP.factures[0];if(f)await gfSupprimer(f._id)});
  await pas('Historique',()=>renderGerantHistorique(),['ghi-root']);
  await pas('Planning',async()=>{await renderGerantPlanning();await att(200);gplDecaler(1)},['gpl-root']);
  await pas('Pointage',async()=>{await renderGerantPointage();await att(300);r.equipePointage=(GPT.equipe||[]).map(x=>x._id);gptEditer('ch2');await att(200);r.champsPointage=[...document.querySelectorAll('[id^="gpt-"]')].map(e=>e.id).slice(0,12);mettre('gpt-debut','08:00');mettre('gpt-fin','17:00');await gptEnregistrer('ch2')},['gpt-root']);
  await pas('Rapports et export',async()=>{await renderGerantRapports();await att(300);r.lignesRapport=(GR.lignes||[]).length;const a0=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){rec.push(['TÉLÉCHARGEMENT',this.download])};grExport();await att(300);await gExporterFichier('essai.csv','a;b\\n1;2','text/csv');await att(200);HTMLAnchorElement.prototype.click=a0},['grp-root']);
  r.transfertsFin=COURSES.map(c=>[c._id,c.statut,c.chauffeur||'',c.depart]);r.donneesPriveesFin=Object.keys(DB.gerant_data.UG).sort().map(k=>[k,DB.gerant_data.UG[k]&&typeof DB.gerant_data.UG[k]==='object'?Object.keys(DB.gerant_data.UG[k]).length:DB.gerant_data.UG[k]]);
  return r"""
ADMIN=FAUX+"""window.fbAuth={currentUser:{uid:'UA',getIdToken:async()=>'JETON'}};window._gabVu=1;
  D.chauffeurs=CH.map(x=>Object.assign({},x));DB.gerant_options.UG={agenda:true,clients:true,facturation:false};
  D.courses=[{_id:'c1',client:'Client A',tel:'0612345678',prix:80,statut:'attribuee',datetime:AUJ+'T23:30',depart:'CDG',arrivee:'Paris',chauffeur:'Ali Deux',chauffeurId:'ch2'}];
  await pas('fiche chauffeur du gérant : options',async()=>{openChauffeurModal('chG');await att(1500);const cb=G_OPTIONS.map(o=>document.getElementById('ch-gopt-'+o.k));r.cases={nombre:cb.filter(Boolean).length,cochees:G_OPTIONS.filter((o,i)=>cb[i]&&cb[i].checked).map(o=>o.k),bloquees:cb.filter(x=>x&&x.disabled).length};r.lu=gAdminOptsLire()});
  await pas('options : enregistrer avec une case de plus',async()=>{const s=gAdminOptsLire();s.facturation=true;await gAdminOptsEnregistrer('chG',{gerant:true,uid:'UG',soc_nom:'SOCTEST'},s);await att(300)});
  await pas('options : gérant décoché (suppression)',async()=>{const s=gAdminOptsLire();await gAdminOptsEnregistrer('chG',{gerant:false,uid:'UG'},s);await att(300)});
  await pas('fiche d\\'un chauffeur jamais connecté',async()=>{openChauffeurModal('ch4');await att(1200);r.info=(document.getElementById('g-admin-opts-info')||{}).textContent||null;r.lu2=gAdminOptsLire()});
  await pas('dispatch : lien de suivi passager',()=>mobSuivi('c1'));
  await pas('dispatch : lien de suivi, course inconnue',()=>mobSuivi('zz'));
  await pas('outil export de fichier',async()=>{const a0=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){rec.push(['TÉLÉCHARGEMENT',this.download])};r.natif=gEstNatif();await gExporterFichier('rapport.csv','x;y','text/csv');await att(200);HTMLAnchorElement.prototype.click=a0});
  return r"""
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre")
    o['admin']=await pg.evaluate("async()=>{"+ADMIN+"}"); o['admin']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'},'chauffeur')
    o['gerant']=await pg.evaluate("async()=>{"+GERANT+"}"); o['gerant']['errs']=errs; await ctx.close()
    return norm(o)
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8901,A),(8902,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8901); z=await run(b,8902)
            json.dump(z,open(SORTIE+'/chk13_apres.json','w'),ensure_ascii=False,indent=1); json.dump(a,open(SORTIE+'/chk13_avant.json','w'),ensure_ascii=False,indent=1)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); ok=oa==oz; print("## ordre des instructions à l ouverture :",len(oa),"avant,",len(oz),"après ->","MÊME ORDRE" if oa==oz else "ORDRE DIFFERENT")
            for k in a:
                pa={x['nom']:x for x in a[k]['pas']}; pz={x['nom']:x for x in z[k]['pas']}
                for nom in pz:
                    same=pa.get(nom)==pz[nom]; ok=ok and same
                    x=pz[nom]; j=x['journal']
                    print('%-9s %-7s %-52s écritures=%d notifications=%d messages=%d%s'%('IDENTIQUE' if same else 'DIFFERENT',k,nom,len([e for e in j if e[0] in('ECRIT (données privées)','MODIFIÉ','SUPPRIMÉ','CRÉÉ')]),len([e for e in j if e[0]=='NOTIFICATION']),len([e for e in j if e[0]=='MESSAGE']),(' | ERREUR : '+x['ERREUR']) if 'ERREUR' in x else ''))
                reste_a={kk:v for kk,v in a[k].items() if kk!='pas'}; reste_z={kk:v for kk,v in z[k].items() if kk!='pas'}; same=reste_a==reste_z; ok=ok and same
                print('%-9s %-7s (autres relevés : %s)'%('IDENTIQUE' if same else 'DIFFERENT',k,', '.join(reste_z)))
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT IDENTIQUE' if ok else 'DIFFERENCES')
asyncio.run(main())
