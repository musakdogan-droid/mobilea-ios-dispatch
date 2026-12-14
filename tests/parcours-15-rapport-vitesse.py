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
FAUX="""const rec=window.__rec=[];const att=ms=>new Promise(x=>setTimeout(x,ms));const txt=id=>{const e=document.getElementById(id);return e?e.innerText.replace(/\\s+/g,' ').trim():null};
  showToast=function(m){rec.push(['MESSAGE',String(m)])};getAuthToken=async function(){return 'JETON'};
  openPrintableDoc=function(h){const d=new DOMParser().parseFromString(h,'text/html');rec.push(['PAGE À IMPRIMER',d.body.innerText.replace(/\\s+/g,' ').trim()])};
  const fichier=async()=>{await gxXlsx();if(!XLSX.__esp){XLSX.__esp=1;XLSX.writeFile=function(wb,nom){const f={};wb.SheetNames.forEach(n=>{f[n]=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''})});rec.push(['FICHIER TÉLÉCHARGÉ',nom,f])}}};
  const p2=n=>String(n).padStart(2,'0');const cle=d=>''+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate());
  const J0=new Date();const J1=new Date(Date.now()-86400000);const AUJ=cle(J0),HIER=cle(J1);
  const trajet=(o,h0,min,kmh,lat,lng,veh,pic)=>{let t=h0*3600;const pas=kmh/360/73.3;for(let i=0;i<=min*6;i++){const k=p2(Math.floor(t/3600))+p2(Math.floor(t%3600/60))+p2(t%60);o[k]={lat:lat,lng:+(lng+i*pas).toFixed(6),a:8,s:(pic&&i===30)?pic:kmh};if(veh)o[k].v=veh;t+=10}return lng+min*6*pas};
  const arret=(o,h0,min,lat,lng)=>{let t=h0*3600;for(let i=0;i<=min*6;i++){const k=p2(Math.floor(t/3600))+p2(Math.floor(t%3600/60))+p2(t%60);o[k]={lat:lat,lng:lng,a:8,s:0};t+=10}};
  const T={ch2:{},ch3:{},ch4:{}};
  {const o=T.ch2[HIER]={};let x=trajet(o,8,20,50,48.85,2.35,'AA-111-AA',92);arret(o,8+21/60,12,48.85,x);trajet(o,8.6,15,70,48.85,x,'BB-222-BB');const o2=T.ch2[AUJ]={};trajet(o2,0.2,10,40,48.86,2.30,'AA-111-AA')}
  {const o=T.ch3[HIER]={};trajet(o,14,25,60,48.80,2.40,'',118)}
  {const o=T.ch4[HIER]={};trajet(o,9,10,45,48.70,2.50,'')}
  const _f=window.fetch;window.fetch=async function(u,o){u=String(u);if(u.indexOf(FB_URL+'/gps_trails')===0){const U=new URL(u);const q=U.searchParams;const ch=decodeURIComponent(U.pathname.replace('/gps_trails','').replace('.json','').replace(/^\\//,''));let rep=null;
      if(!ch){rep={ch2:true,ch3:true,ch4:true};rec.push(['LECTURE','liste des chauffeurs ayant un historique'])}
      else if(ch.indexOf('/')<0){const a=JSON.parse(q.get('startAt')||'""'),z=JSON.parse(q.get('endAt')||'"99999999"');rep={};Object.keys(T[ch]||{}).forEach(j=>{if(j>=a&&j<=z)rep[j]=T[ch][j]});rec.push(['LECTURE',ch,(a===AUJ?'AUJ':a===HIER?'HIER':'plus ancien')+' → '+(z===AUJ?'AUJ':z===HIER?'HIER':'autre')])}
      else{const [c,j]=ch.split('/');rep=(T[c]||{})[j]||null;rec.push(['LECTURE',c,'jour seul'])}
      return new Response(JSON.stringify(rep),{status:200,headers:{'Content-Type':'application/json'}})}return _f.apply(this,arguments)};
  D.chauffeurs=[{_id:'ch2',prenom:'Ali',nom:'Deux',soc_nom:'SOCTEST'},{_id:'ch3',prenom:'Zoe',nom:'Trois',soc_nom:'SOCTEST'},{_id:'ch4',prenom:'Autre',nom:'Societe',soc_nom:'AILLEURS'},{_id:'ch5',prenom:'Sans',nom:'Historique',soc_nom:'SOCTEST'}];
  D.vehicules=[{_id:'v1',immat:'AA-111-AA',marque:'Mercedes',modele:'Classe V',chauffeur:'Ali Deux'},{_id:'v2',immat:'BB-222-BB',marque:'Tesla',modele:'Model Y'},{_id:'v3',immat:'CC-333-CC',marque:'BMW',modele:'Série 5',chauffeur:'Zoe Trois'}];
  const regler=async(id,v,ms)=>{const e=document.getElementById(id);if(!e)throw new Error('champ absent : '+id);e.value=v;if(id==='vr-veh')vrDessiner();else vrCharger();await att(ms||900)};
  const etat=()=>({ecran:txt('vr-corps'),vehicules:[...(document.getElementById('vr-veh')||{options:[]}).options].map(x=>x.value),chauffeurs:[...(document.getElementById('vr-ch')||{options:[]}).options].map(x=>x.value)});
  const r={};"""
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre")
    o['dispatch']=await pg.evaluate("async()=>{"+FAUX+"""await fichier();
      try{gp('cartechauffeurs');await att(600);populateCcHistDrivers();r.bouton=!!document.getElementById('vr-btn');r.texteBouton=(document.getElementById('vr-btn')||{}).innerText||null;if(document.getElementById('vr-btn'))document.getElementById('vr-btn').click();else vrOuvrir('');await att(1200);
        r.fenetre=!!document.getElementById('vr-ov');r.jour=etat();await regler('vr-date',HIER.slice(0,4)+'-'+HIER.slice(4,6)+'-'+HIER.slice(6,8));r.hier=etat();
        await regler('vr-type','semaine');r.semaine=etat();await regler('vr-type','mois');r.mois=etat();await regler('vr-type','jour');
        vrDetail('ch2');await att(900);r.detailAli=etat();await regler('vr-veh','BB-222-BB',300);r.detailAliTesla=etat();await vrExcel();await att(300);vrImprimer();await att(200);
        await regler('vr-veh','',300);await regler('vr-ch','');await vrExcel();await att(300);vrImprimer();await att(200);
        const n0=rec.length;document.getElementById('vr-ov').remove();vrOuvrir('');await att(300);await regler('vr-date',HIER.slice(0,4)+'-'+HIER.slice(4,6)+'-'+HIER.slice(6,8));r.secondeOuverture={ecranIdentique:JSON.stringify(etat())===JSON.stringify(r.hier),lectures:rec.slice(n0).filter(e=>e[0]==='LECTURE')};
        await regler('vr-date','2030-01-01',300);r.futur=txt('vr-corps');
        vrVoirCarte('ch3',HIER);await att(900);r.versCarte={fenetreFermee:!document.getElementById('vr-ov'),chauffeur:(document.getElementById('cc-hist-driver')||{}).value,date:(document.getElementById('cc-hist-date')||{}).value===HIER.slice(0,4)+'-'+HIER.slice(4,6)+'-'+HIER.slice(6,8)}}catch(e){r.ERREUR=String(e).slice(0,160)}
      r.journal=rec;return r}""")
    o['dispatch']['errs']=errs; await ctx.close()
    G={'role':'chauffeur','gerant':True,'gerantPro':True,'name':'Gerant Test','uid':'UG','chauffeurId':'chG','socNom':'SOCTEST','email':'g@x.fr'}
    ctx,pg,errs=await page(b,port,G,'chauffeur')
    o['gerant_avec_option_suivi']=await pg.evaluate("async()=>{"+FAUX+"""window._gOpts={suivi:true};r.acces=vrAcces();
      try{vrOuvrir('');await att(400);await regler('vr-date',HIER.slice(0,4)+'-'+HIER.slice(4,6)+'-'+HIER.slice(6,8),1200);r.hier=etat()}catch(e){r.ERREUR=String(e).slice(0,160)}r.journal=rec;return r}""")
    o['gerant_avec_option_suivi']['errs']=errs
    o['gerant_sans_option']=await pg.evaluate("""async()=>{window.__rec.length=0;const o=document.getElementById('vr-ov');if(o)o.remove();window._gOpts={};const r={acces:vrAcces()};vrOuvrir('');await new Promise(x=>setTimeout(x,300));r.fenetre=!!document.getElementById('vr-ov');const b=document.getElementById('vr-btn');if(b)b.remove();vrBouton();r.bouton=!!document.getElementById('vr-btn');r.journal=window.__rec.slice();return r}""")
    await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur')
    o['chauffeur']=await pg.evaluate("async()=>{"+FAUX+"""r.acces=vrAcces();vrOuvrir('');await att(300);r.fenetre=!!document.getElementById('vr-ov');r.journal=rec;return r}""")
    o['chauffeur']['errs']=errs; await ctx.close()
    return o
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8905,A),(8906,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8905); z=await run(b,8906)
            json.dump(z,open(SORTIE+'/chk15_apres.json','w'),ensure_ascii=False,indent=1)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); ok=oa==oz; print("## ordre des instructions à l ouverture :",len(oa),"avant,",len(oz),"après ->","MÊME ORDRE" if oa==oz else "ORDRE DIFFERENT")
            for k in a:
                same=a[k]==z[k]; ok=ok and same; print('##',k,'->','IDENTIQUE à avant' if same else 'DIFFERENT')
                if not same:
                    for kk in set(a[k])|set(z[k]):
                        if a[k].get(kk)!=z[k].get(kk): print('   DIFF',kk,'AVANT',json.dumps(a[k].get(kk),ensure_ascii=False)[:700],'APRES',json.dumps(z[k].get(kk),ensure_ascii=False)[:700])
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT IDENTIQUE' if ok else 'DIFFERENCES')
asyncio.run(main())
