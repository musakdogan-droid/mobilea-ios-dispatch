# Parcours général de la fournée : toutes les pages de chaque compte, fiches, carte et points de vitesse, SMS, statut chauffeur.
import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, json, subprocess, sys, re
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read(); LF=open(ICI+'/node_modules/leaflet/dist/leaflet.js','rb').read(); XL=open(ICI+'/node_modules/xlsx/dist/xlsx.full.min.js','rb').read()
A,Z=sys.argv[1],sys.argv[2]
def mkroute(root):
    async def route(r):
        u=r.request.url
        if u.startswith(root): return await r.continue_()
        if 'leaflet.js' in u: return await r.fulfill(body=LF,content_type='application/javascript')
        if 'xlsx.full.min.js' in u: return await r.fulfill(body=XL,content_type='application/javascript')
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null',content_type='application/json')
        if u.endswith('.css') or 'leaflet.css' in u: return await r.fulfill(body='',content_type='text/css')
        if re.search(r'\.(png|jpg|jpeg|gif|webp)(\?|$)',u) or 'tile' in u: return await r.fulfill(body=b'',content_type='image/png')
        return await r.fulfill(body='',content_type='application/javascript')
    return route
async def page(b,port,sess,h):
    ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block'); root='http://localhost:%d'%port
    await ctx.route('**/*',mkroute(root)); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(re.sub(r'\s+',' ',str(e))[:150]))
    await pg.add_init_script("localStorage.setItem('simplycab_session', %s);"%json.dumps(json.dumps(sess)))
    await pg.goto(root+'/index.html#'+h); await pg.wait_for_timeout(6000)
    return ctx,pg,errs
def norm(o):
    s=json.dumps(o,ensure_ascii=False)
    s=re.sub(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z','HORODATAGE',s); s=re.sub(r'\b1[78]\d{11}\b','MS',s); s=re.sub(r'\b\d{1,2}:\d\d:\d\d\b','H:M:S',s)
    s=re.sub(r"il y a \d+ ?(s|sec|min|h)\b",'il y a N',s); s=re.sub(r'(?<![\d:])\d{1,2}[:h]\d\d(?![\d:])','HH:MM',s)
    return json.loads(s)
FAUX="""const rec=window.__rec=[];const att=ms=>new Promise(x=>setTimeout(x,ms));
  const court=s=>{s=String(s||'').replace(/\\s+/g,' ').trim();return {long:s.length,debut:s.slice(0,140)}};
  const _st=showToast;showToast=function(m){rec.push(['MESSAGE',String(m)])};getAuthToken=async function(){return 'JETON'};
  sendPushNotification=async function(){rec.push(['NOTIFICATION',...Array.from(arguments).map(a=>a==null?null:(typeof a==='string'?a:JSON.stringify(a)))]);return {ok:true}};
  try{playNewCourseAlert=function(){rec.push(['ALERTE SONORE'])}}catch(e){}
  window.confirm=function(){return true};window.prompt=function(){return 'TEST'};
  try{openPrintableDoc=function(h){rec.push(['PAGE À IMPRIMER',String(h).length>0])}}catch(e){}
  const p2=n=>String(n).padStart(2,'0');const d0=new Date();const AUJ=d0.getFullYear()+'-'+p2(d0.getMonth()+1)+'-'+p2(d0.getDate());const d1=new Date(Date.now()-86400000);const HIER=d1.getFullYear()+'-'+p2(d1.getMonth()+1)+'-'+p2(d1.getDate());
  const trajet=(o,h0,min,kmh,lat,lng,veh,pic)=>{let t=h0*3600;const pas=kmh/360/73.3;for(let i=0;i<=min*6;i++){const k=p2(Math.floor(t/3600))+p2(Math.floor(t%3600/60))+p2(t%60);o[k]={lat:lat,lng:+(lng+i*pas).toFixed(6),a:8,s:(pic&&i>=30&&i<40)?pic:kmh};if(veh)o[k].v=veh;t+=10}return lng+min*6*pas};
  const T={ch2:{}};{const o=T.ch2[HIER.replace(/-/g,'')]={};const x=trajet(o,8,20,50,48.85,2.35,'AA-111-AA',92);trajet(o,8.6,10,20,48.85,x,'AA-111-AA')}
  window.__osm=0;window.__osmPanne=false;const _f=window.fetch;
  window.fetch=async function(u,o){u=String(u);o=o||{};const J=(x,st)=>new Response(JSON.stringify(x),{status:st||200,headers:{'Content-Type':'application/json'}});
    if(u.indexOf('overpass-api')>=0){window.__osm++;rec.push(['APPEL OPENSTREETMAP']);if(window.__osmPanne)return J({},504);
      return J({elements:[{type:'way',id:1,tags:{highway:'primary',maxspeed:'50',name:'Route à 50'},geometry:[{lat:48.85,lon:2.34},{lat:48.85,lon:2.58}]},{type:'way',id:2,tags:{highway:'secondary',name:'Route sans limite connue'},geometry:[{lat:48.85,lon:2.5801},{lat:48.85,lon:2.70}]}]})}
    if(u.indexOf(FB_URL+'/gps_trails')===0){const m=u.match(/gps_trails\\/([^/.?]+)(?:\\/(\\d{8}))?\\.json/);let rep=null;if(m&&m[2])rep=(T[m[1]]||{})[m[2]]||null;else if(m)rep=T[m[1]]||null;else rep={ch2:true};rec.push(['LECTURE HISTORIQUE GPS',m?m[1]:'liste']);return J(rep)}
    if(u.indexOf('simplycab-sms')>=0){rec.push(['SMS ENVOYÉ AU SERVICE',JSON.parse(o.body||'{}')]);return J({success:true,sid:'SM1'})}
    if(u.indexOf(FB_URL)===0){const p=u.slice(FB_URL.length+1).split('.json')[0];const m=o.method||'GET';if(m!=='GET'){rec.push(['ECRIT',m,p,o.body?JSON.parse(o.body):null]);return J({name:'N1'})}
      if(p==='settings/global')return J({smsEnabled:true,smsAuto:true,twilioFrom:'+33100000000'});return J(null)}
    if(u.indexOf(location.origin)===0)return _f.apply(this,arguments);rec.push(['APPEL EXTERNE',(o.method||'GET'),u.replace(/[?].*/,'').slice(0,80)]);return J({})};
  fbUpdate=async function(p,k,d){rec.push(['MODIFIÉ',p,k,d]);const L=D[p];if(Array.isArray(L)){const c=L.find(x=>x._id===k);if(c)Object.assign(c,d)}return true};
  fbDelete=async function(p,k){rec.push(['SUPPRIMÉ',p,k]);return true};let cid=0;fbPush=async function(p,d){cid++;rec.push(['CRÉÉ',p,d]);return 'NC'+cid};fbInvalidate=function(){};
  try{fbSet=async function(p,d){rec.push(['ÉCRIT',p,d]);return true}}catch(e){}
  const C=(id,x)=>Object.assign({_id:id,type:'transfert',vehicule:'berline',pax:2,bags:1,ref:'R-'+id},x);
  D.chauffeurs=[{_id:'ch1',prenom:'Ali',nom:'Test',uid:'U1',tel:'0600000001',statut:'disponible'},{_id:'ch2',prenom:'Ali',nom:'Deux',uid:'U2',tel:'0600000002',soc_nom:'SOCTEST',statut:'disponible',lat:48.85,lng:2.35,lastSeen:Date.now()},{_id:'ch3',prenom:'Zoe',nom:'Trois',uid:'U3',soc_nom:'SOCTEST',externe:true}];
  D.vehicules=[{_id:'v1',immat:'AA-111-AA',marque:'Mercedes',modele:'Classe V',chauffeur:'Ali Deux',type:'van'},{_id:'v2',immat:'BB-222-BB',marque:'Tesla',modele:'Model Y',type:'berline'}];
  D.clients=[{_id:'k1',nom:'DUEMEA',email:'d@duemea.fr',tel:'0102030405'},{_id:'k2',nom:'Hotel Test'}];
  D.tarifs=[{_id:'t1',depart:'CDG',arrivee:'Paris',prix:90,vehicule:'berline'}];
  D.courses=[C('c1',{client:'DUEMEA',tel:'0612345678',datetime:AUJ+'T23:30',depart:'Aéroport CDG',arrivee:'Paris 8e',statut:'nouvelle',prix:90,passagers:[{nom:'Paul Un',tel:'0611111111'},{nom:'Lea Deux'}]}),
    C('c2',{client:'DUEMEA',datetime:AUJ+'T23:40',depart:'Orly',arrivee:'Chessy',statut:'attribuee',chauffeur:'Ali Test',chauffeurId:'ch1',chauffeurUid:'U1',chauffeurTel:'0600000001',prix:70,prixChauffeur:45,clientUser:'cl@x.fr'}),
    C('c3',{client:'Hotel Test',datetime:AUJ.slice(0,8)+'01T10:00',depart:'Gare de Lyon',arrivee:'Versailles',statut:'terminee',chauffeur:'Ali Deux',chauffeurId:'ch2',prix:120,prixChauffeur:70,kmBord:30}),
    C('c4',{client:'Jean Client',clientUser:'p@x.fr',createdByUid:'UP',datetime:AUJ+'T23:50',depart:'Paris',arrivee:'Reims',statut:'confirmee',prix:150}),
    C('c5',{client:'DUEMEA',datetime:AUJ.slice(0,8)+'01T15:00',depart:'CDG',arrivee:'Paris',statut:'payee',chauffeur:'Ali Test',chauffeurId:'ch1',prix:60,prixChauffeur:40})];
  D.messages=[];D.logs=[];D.dispatch=[{_id:'dp1',name:'Disp',email:'d@x.fr'}];
  const DATA={};['chauffeurs','vehicules','clients','tarifs','courses','messages','logs','dispatch'].forEach(k=>{DATA[k]=D[k].map(x=>Object.assign({},x))});
  const copie=k=>(DATA[k]||[]).map(x=>Object.assign({},x));
  fbGet=async function(p){return copie(p)};
  ['fbGetMesCourses','fbGetCoursesChauffeurCible','fbGetCoursesClient','fbGetCoursesPartenaire','fbGetCoursesGClient'].forEach(n=>{try{(0,eval)(n+'=async function(){return (window.__DATA.courses||[]).map(x=>Object.assign({},x))}')}catch(e){}});window.__DATA=DATA;
  try{fbQueryEq=async function(p,c,v){return copie(p).filter(x=>x[c]===v)}}catch(e){}
  const r={pages:{},etapes:[]};
  const pas=async(nom,f)=>{const n0=rec.length;const x={nom:nom};try{const v=await f();await att(350);if(v!==undefined)x.resultat=v}catch(e){x.ERREUR=String(e).slice(0,150)}x.journal=rec.slice(n0);r.etapes.push(x)};
  const toutesLesPages=async()=>{const noms=[...new Set([...document.querySelectorAll('[data-p]')].map(e=>e.dataset.p).filter(Boolean))];for(const n of noms){const n0=rec.length;let err=null;try{gp(n);await att(450)}catch(e){err=String(e).slice(0,120)}const pg=document.getElementById('page-'+n);r.pages[n]=Object.assign({visible:!!(pg&&pg.classList.contains('on'))},court(pg?pg.innerText:''),err?{ERREUR:err}:{},{messages:rec.slice(n0).filter(e=>e[0]==='MESSAGE').map(e=>e[1])})}};
  const fenetre=()=>{const o={};document.querySelectorAll('.mo.on,[id$="-ov"],[id$="-sheet"],[id$="-modal"],[id*="detail"]').forEach(e=>{if(e.offsetParent!==null||getComputedStyle(e).display!=='none')o[e.id||e.className]=court(e.innerText)});return o};"""
ADMIN=FAUX+"""
  await toutesLesPages();
  await pas('fiche de la course c1',async()=>{viewCourseDetail('c1');await att(300);const v=fenetre();const o=document.getElementById('course-detail-ov');if(o)o.remove();return v});
  await pas('fiche de la course c3 (terminée)',async()=>{viewCourseDetail('c3');await att(300);const v=fenetre();const o=document.getElementById('course-detail-ov');if(o)o.remove();return v});
  await pas('fiche chauffeur',async()=>{openChauffeurModal('ch2');await att(900);const v=fenetre();try{closeMo('chauffeur')}catch(e){}return v});
  await pas('nouvelle course : fenêtre',async()=>{try{openCourseModal()}catch(e){openMo('course')}await att(500);const v=fenetre();try{closeMo('course')}catch(e){}return v});
  await pas('conflits et catégorie',async()=>({conflits:typeof detectConflicts==='function'?(detectConflicts(D.courses.find(c=>c._id==='c2'))||[]).length:null,categorie:typeof detecterCategorie==='function'?detecterCategorie('Aéroport CDG','Paris 8e'):null}));
  await pas('SMS : modèle et envoi',async()=>{const t=getSMSTemplate('DUEMEA','Ali Test','0600000001','Paris 8e');const e=await sendTwilioSMS('0612345678','Message TEST local',false);return {modele:t,retour:e}});
  await pas('SMS : fenêtre d\\'envoi au client',async()=>{showSMSPopup(D.courses.find(c=>c._id==='c2'));await att(400);return fenetre()});
  await pas('carte des chauffeurs',async()=>{gp('cartechauffeurs');await att(1500);return {carte:!!window.ccMap,leaflet:!!window.L,selecteur:!!document.getElementById('cc-hist-driver')}});
  await pas('historique du chauffeur ch2 (veille) avec points de vitesse',async()=>{populateCcHistDrivers();const s=document.getElementById('cc-hist-driver');if(![...s.options].some(o=>o.value==='ch2'))s.insertAdjacentHTML('beforeend','<option value="ch2">Ali Deux</option>');s.value='ch2';document.getElementById('cc-hist-date').value=HIER;await voirTraceChauffeur();await att(2500);
    const coul={};(HV.calque||[]).forEach(m=>{const c=m.options.fillColor;coul[c]=(coul[c]||0)+1});return {points:(HV.calque||[]).length,couleurs:coul,appelsOSM:window.__osm,info:(document.getElementById('cc-hist-info')||{}).textContent,legende:court((document.getElementById('hv-voir')||{parentNode:{parentNode:{innerText:''}}}).parentNode.parentNode.innerText),panneau:court((document.getElementById('cc-hist-panel')||{}).innerText),arrets:(HT.stops||[]).length}});
  await pas('points : masquer puis afficher',async()=>{hvBasculer(false);const a=(HV.calque||[]).filter(m=>ccMap.hasLayer(m)).length;hvBasculer(true);return {visiblesApresMasquer:a,visiblesApresAfficher:(HV.calque||[]).filter(m=>ccMap.hasLayer(m)).length}});
  await pas('même journée affichée une 2e fois',async()=>{const n=window.__osm;await voirTraceChauffeur();await att(2000);return {nouveauxAppelsOSM:window.__osm-n,points:(HV.calque||[]).length}});
  await pas('OpenStreetMap en panne (autre journée)',async()=>{window.__osmPanne=true;T.ch2[AUJ.replace(/-/g,'')]=T.ch2[HIER.replace(/-/g,'')];document.getElementById('cc-hist-date').value=AUJ;await voirTraceChauffeur();await att(2500);const coul={};(HV.calque||[]).forEach(m=>{const c=m.options.fillColor;coul[c]=(coul[c]||0)+1});window.__osmPanne=false;return {points:(HV.calque||[]).length,couleurs:coul}});
  await pas('rapport vitesse : voir sur la carte',async()=>{vrOuvrir('');await att(600);vrVoirCarte('ch2',HIER.replace(/-/g,''));await att(2500);return {chauffeur:(document.getElementById('cc-hist-driver')||{}).value,date:(document.getElementById('cc-hist-date')||{}).value===HIER,points:(HV.calque||[]).length}});
  return r"""
CHAUFFEUR=FAUX+"""
  await toutesLesPages();
  await pas('statut : en route',()=>driverUpd('c2','en_route'));
  await pas('statut : sur place',()=>driverUpd('c2','sur_place'));
  await pas('statut : client à bord',()=>driverUpd('c2','onboard'));
  await pas('statut : terminée',()=>driverUpd('c2','terminee'));
  return r"""
SIMPLE=FAUX+"""
  await toutesLesPages();
  return r"""
SESS=[('admin',{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',ADMIN),
 ('dispatch',{'role':'dispatch','name':'Disp','uid':'UD','email':'d@x.fr'},'dispatch',SIMPLE),
 ('chauffeur',{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur',CHAUFFEUR),
 ('gerant',{'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'},'chauffeur',SIMPLE),
 ('client partenaire',{'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'},'dispatch',SIMPLE),
 ('client particulier',{'role':'client','name':'Jean Client','uid':'UP','email':'p@x.fr','clientUser':'p@x.fr'},'dispatch',SIMPLE)]
async def run(b,port):
    o={}
    for nom,sess,h,code in SESS:
        ctx,pg,errs=await page(b,port,sess,h)
        try: o[nom]=await pg.evaluate("async()=>{"+code+"}")
        except Exception as e: o[nom]={'PLANTAGE':str(e)[:300]}
        o[nom]['errs']=sorted(set(errs)); await ctx.close()
    return norm(o)
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8913,A),(8914,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a,z=await asyncio.gather(run(b,8913),run(b,8914))
            json.dump(z,open(SORTIE+'/chk16_apres.json','w'),ensure_ascii=False,indent=1); json.dump(a,open(SORTIE+'/chk16_avant.json','w'),ensure_ascii=False,indent=1)
            for k in z:
                if 'PLANTAGE' in z[k] or 'PLANTAGE' in a[k]: print('PLANTAGE',k,z[k].get('PLANTAGE'),a[k].get('PLANTAGE')); ok=False; continue
                pa,pz=a[k]['pages'],z[k]['pages']; dp=[n for n in pz if pa.get(n)!=pz[n]]; ea={x['nom']:x for x in a[k]['etapes']}; de=[x['nom'] for x in z[k]['etapes'] if ea.get(x['nom'])!=x]
                er=[e for e in z[k]['errs'] if e not in a[k]['errs']]
                bon=not dp and not de and not er; ok=ok and bon
                print('%-9s %-19s pages=%d (affichées %d, en erreur %d) étapes=%d erreursPage avant=%d après=%d'%('IDENTIQUE' if bon else 'DIFFERENT',k,len(pz),sum(1 for v in pz.values() if v['visible']),sum(1 for v in pz.values() if 'ERREUR' in v),len(z[k]['etapes']),len(a[k]['errs']),len(z[k]['errs'])))
                for n in dp: print('   PAGE',n,'AVANT',json.dumps(pa.get(n),ensure_ascii=False)[:260],'APRES',json.dumps(pz[n],ensure_ascii=False)[:260])
                for n in de: print('   ETAPE',n,'AVANT',json.dumps(ea.get(n),ensure_ascii=False)[:420],'APRES',json.dumps([x for x in z[k]['etapes'] if x['nom']==n][0],ensure_ascii=False)[:420])
                for e in er: print('   NOUVELLE ERREUR',e)
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT IDENTIQUE' if ok else 'DIFFERENCES')
asyncio.run(main())
