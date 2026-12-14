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
    s=json.dumps(o,ensure_ascii=False); s=re.sub(r'(\["Édité le", ")[^"]*"',r'\1HORODATAGE"',s); return json.loads(s)
FAUX="""const rec=window.__rec=[];const att=ms=>new Promise(x=>setTimeout(x,ms));const txt=id=>{const e=document.getElementById(id);return e?e.innerText.replace(/\\s+/g,' ').trim():null};
  showToast=function(m){rec.push(['MESSAGE',String(m)])};getAuthToken=async function(){return 'JETON'};
  const fichier=async()=>{await gxXlsx();if(!XLSX.__esp){XLSX.__esp=1;XLSX.writeFile=function(wb,nom){const f={};wb.SheetNames.forEach(n=>{f[n]=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''})});rec.push(['FICHIER TÉLÉCHARGÉ',nom,f])}}};
  const d=new Date();const p2=n=>String(n).padStart(2,'0');const AUJ=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());const M=AUJ.slice(0,8);
  const iso=(j,h)=>new Date(j+'T'+h+':00').toISOString();
  const C=[{_id:'a1',ref:'R1',client:'DUEMEA',datetime:AUJ+'T08:00',depart:'CDG T2',arrivee:'Chessy',chauffeur:'Ali Deux',chauffeurId:'ch2',vehicule:'van',statut:'terminee',prix:90,prixChauffeur:60,kmBord:42,vol:'AF123',heureSurPlace:iso(AUJ,'07:58'),heureOnboard:iso(AUJ,'08:05'),heureTerminee:iso(AUJ,'08:50'),passagers:[{nom:'Paul Un',present:true},{nom:'Lea Deux',present:false}]},
    {_id:'a2',ref:'R2',client:'DUEMEA',datetime:AUJ+'T10:30',depart:'Orly',arrivee:'Paris 8e',chauffeur:'Zoe Trois',chauffeurId:'ch3',vehicule:'berline',statut:'noshow',prix:70,pax:1,heureSurPlace:iso(AUJ,'10:42')},
    {_id:'a3',ref:'R3',client:'Autre Client',datetime:M+'01T09:00',depart:'Gare de Lyon',arrivee:'Versailles',chauffeur:'Ali Deux',chauffeurId:'ch2',vehicule:'berline',statut:'annulee',prix:80,pax:2},
    {_id:'a4',ref:'R4',client:'DUEMEA',datetime:AUJ+'T23:40',depart:'Paris',arrivee:'Reims',chauffeur:'',vehicule:'sprinter',statut:'nouvelle',prix:150,pax:6,type:'mad'},
    {_id:'a5',ref:'R5',client:'DUEMEA',datetime:AUJ+'T12:00',depart:'Privé',arrivee:'Gérant',statut:'terminee',prix:10,creePar:'gerant'}];
  const regler=async(id,v)=>{const e=document.getElementById(id);if(!e)throw new Error('champ absent : '+id);e.value=v;if(id==='xt-type')xtTypeChange();else xtDessiner();await att(150)};
  const etat=()=>({apercu:txt('xt-corps'),periode:XT.periode&&XT.periode.label,lignes:(XT.vue||[]).map(c=>c._id),boutonActif:!(document.getElementById('xt-dl')||{}).disabled});
  const r={};"""
async def run(b,port):
    o={}
    ctx,pg,errs=await page(b,port,{'role':'admin','name':'Admin','uid':'UA','email':'a@x.fr'},'admin',espion=True); o['_ordre']=await pg.evaluate("window.__ordre")
    o['dispatch']=await pg.evaluate("async()=>{"+FAUX+"""await fichier();D.courses=C.slice();D.chauffeurs=[{_id:'ch2',prenom:'Ali',nom:'Deux'},{_id:'ch3',prenom:'Zoe',nom:'Trois',externe:true}];
      co2AttendreArchive=async function(){};co2SourceCourses=function(){return C.slice()};
      r.boutonsPage=document.querySelectorAll('button[onclick="exportExcel()"]').length;
      try{exportExcel();await att(700);r.fenetre=!!document.getElementById('xt-ov');r.clients=[...document.getElementById('xt-cli').options].map(x=>x.value);r.chauffeurs=[...document.getElementById('xt-ch').options].map(x=>x.value);r.mois=etat();
        await regler('xt-type','jour');r.jour=etat();await xtTelecharger();await att(300);
        await regler('xt-type','semaine');r.semaine=etat();
        await regler('xt-type','mois');await regler('xt-cli','DUEMEA');r.moisDuemea=etat();await regler('xt-ch','Ali Deux');r.moisDuemeaAli=etat();await regler('xt-ch','');
        await regler('xt-statut','sansannules');await regler('xt-cli','');r.sansAnnules=etat();await regler('xt-statut','annules');r.annules=etat();await regler('xt-statut','avenir');r.aVenir=etat();await regler('xt-statut','');
        await regler('xt-type','perso');await regler('xt-du',M+'01');await regler('xt-au',AUJ);r.perso=etat();await xtTelecharger();await att(300);
        await regler('xt-du','2020-01-01');await regler('xt-au','2020-01-02');r.vide=etat();await xtTelecharger();await att(200);
        document.getElementById('xt-ov').remove()}catch(e){r.ERREUR=String(e).slice(0,160)}
      r.journal=rec;return r}""")
    o['dispatch']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'client','isPartenaire':True,'societe':'DUEMEA','name':'Client','uid':'UC','email':'cl@x.fr','clientUser':'cl@x.fr'},'dispatch')
    o['client_partenaire']=await pg.evaluate("async()=>{"+FAUX+"""await fichier();D.courses=[C[3]];window._partSocServeur='DUEMEA';
      const _f=window.fetch;window.fetch=async function(u,o){u=String(u);if(u.indexOf(FB_URL)===0){const q=new URL(u).searchParams;const chemin=u.slice(FB_URL.length+1).split('.json')[0];let rep=null;
          if(chemin==='courses'&&q.get('orderBy')==='"client"'){rep={};C.filter(c=>c.client===JSON.parse(q.get('equalTo'))&&c._id!=='a4').forEach(c=>{const x=Object.assign({},c);delete x._id;rep[c._id]=x})}
          rec.push(['LECTURE',chemin,q.get('orderBy'),q.get('equalTo')]);return new Response(JSON.stringify(rep),{status:200,headers:{'Content-Type':'application/json'}})}return _f.apply(this,arguments)};
      try{renderClientPortal();await att(400);r.boutons=['xt-btn-h','xt-btn-p'].map(id=>!!document.getElementById(id));const bt=document.getElementById('xt-btn-p')||document.getElementById('xt-btn-h');if(bt)bt.click();else await xtOuvrir();await att(900);
        r.fenetre=!!document.getElementById('xt-ov');r.filtresDispatch=[!!document.getElementById('xt-cli'),!!document.getElementById('xt-ch')];r.mois=etat();await xtTelecharger();await att(300);
        await regler('xt-type','jour');r.jour=etat();document.getElementById('xt-ov').remove()}catch(e){r.ERREUR=String(e).slice(0,160)}
      r.journal=rec;return r}""")
    o['client_partenaire']['errs']=errs; await ctx.close()
    ctx,pg,errs=await page(b,port,{'role':'chauffeur','name':'Ali Test','uid':'U1','chauffeurId':'ch1','email':'c@x.fr'},'chauffeur')
    o['chauffeur']=await pg.evaluate("async()=>{"+FAUX+"""try{await xtOuvrir();await att(300);r.fenetre=!!document.getElementById('xt-ov');xtBoutonClient();r.boutons=['xt-btn-h','xt-btn-p'].map(id=>!!document.getElementById(id))}catch(e){r.ERREUR=String(e).slice(0,160)}r.journal=rec;return r}""")
    o['chauffeur']['errs']=errs; await ctx.close()
    return norm(o)
async def main():
    srv=[subprocess.Popen([sys.executable,'-m','http.server',str(p)],cwd=d,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) for p,d in((8903,A),(8904,Z))]
    await asyncio.sleep(1); ok=True
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); a=await run(b,8903); z=await run(b,8904)
            json.dump(z,open(SORTIE+'/chk14_apres.json','w'),ensure_ascii=False,indent=1)
            oa,oz=a.pop('_ordre'),z.pop('_ordre'); ok=oa==oz; print("## ordre des instructions à l ouverture :",len(oa),"avant,",len(oz),"après ->","MÊME ORDRE" if oa==oz else "ORDRE DIFFERENT")
            for k in a:
                same=a[k]==z[k]; ok=ok and same; print('##',k,'->','IDENTIQUE à avant' if same else 'DIFFERENT')
                if not same:
                    for kk in set(a[k])|set(z[k]):
                        if a[k].get(kk)!=z[k].get(kk): print('   DIFF',kk,'AVANT',json.dumps(a[k].get(kk),ensure_ascii=False)[:800],'APRES',json.dumps(z[k].get(kk),ensure_ascii=False)[:800])
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('RESULTAT :','TOUT IDENTIQUE' if ok else 'DIFFERENCES')
asyncio.run(main())
