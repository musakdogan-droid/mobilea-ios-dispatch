# Messages : ce que chaque type de compte lit dans Firebase et ce qu'il voit à l'écran.
# Compare <avant> et <apres> dans trois situations de règles :
#   normal            : tout est permis (règles actuelles)
#   filtrees_refusees : les lectures filtrées de messages échouent (repli attendu sur la lecture complète)
#   regle_future      : la lecture complète de messages est refusée, les lectures filtrées passent
import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, json, subprocess, sys, re, datetime
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
STUB = open(ICI + '/outil-faux-firebase.js').read()
A, Z = sys.argv[1], sys.argv[2]
AUJ = datetime.date.today().isoformat()
def C(i, **k):
    d = dict(ref='R' + i, datetime=AUJ + 'T23:30', depart='CDG', arrivee='Paris', statut='nouvelle', prix=80); d.update(k); return d
BASE = {
 'courses': {
   'c1': C('1', client='Jean Client', clientUser='p@x.fr', createdByUid='UP', source='client', statut='en_route', chauffeur='Ali Test', chauffeurId='ch1', chauffeurUid='U1'),
   'c2': C('2', client='Autre Client', createdByUid='UAUTRE', source='client', statut='en_route', chauffeur='Ali Deux', chauffeurId='ch2', chauffeurUid='U2'),
   'c3': C('3', client='DUEMEA', createdByUid='UC', statut='attribuee', chauffeur='Ali Deux', chauffeurId='ch2', chauffeurUid='U2')},
 'chauffeurs': {'ch1': dict(prenom='Ali', nom='Test', uid='U1', email='c@x.fr', statut='disponible'), 'ch2': dict(prenom='Ali', nom='Deux', uid='U2', statut='disponible')},
 'chauffeurs_pub': {'ch1': dict(prenom='Ali', nom='Test'), 'ch2': dict(prenom='Ali', nom='Deux')},
 'messages': {
   'm1': dict(conv='client_UP', text='Bonjour support', **{'from': 'UP'}, fromName='Jean Client', fromRole='client', at='2026-12-01T10:00:00.000Z', read=True),
   'm2': dict(conv='client_UP', text='Réponse du support à Jean', **{'from': 'UA'}, fromName='MOBILEA Support', fromRole='admin', at='2026-12-01T10:05:00.000Z', read=False),
   'm3': dict(conv='client_UAUTRE', text='SECRET autre client', **{'from': 'UAUTRE'}, fromName='Autre Client', fromRole='client', at='2026-12-01T11:00:00.000Z', read=False),
   'm4': dict(conv='support_drv_ch1', text='SECRET chauffeur-support', **{'from': 'U1'}, fromName='Ali Test', fromRole='chauffeur', at='2026-12-01T12:00:00.000Z', read=False),
   'm5': dict(conv='drv_ch1', text='Je suis devant le terminal', **{'from': 'UP'}, fromName='Jean Client', fromRole='client', at='2026-12-01T13:00:00.000Z', read=False),
   'm6': dict(conv='drv_ch2', text='SECRET autre client vers autre chauffeur', **{'from': 'UAUTRE'}, fromName='Autre Client', fromRole='client', at='2026-12-01T14:00:00.000Z', read=False),
   'm7': dict(conv='client_UC', text='Message du partenaire', **{'from': 'UC'}, fromName='Client', fromRole='client', at='2026-12-01T15:00:00.000Z', read=True),
   'm8': dict(conv='support_drv_ch2', text='SECRET autre chauffeur-support', **{'from': 'U2'}, fromName='Ali Deux', fromRole='chauffeur', at='2026-12-01T16:00:00.000Z', read=False)}}
def filtre(noeud, ob, eq):
    if noeud is None or ob is None: return noeud
    return {k: v for k, v in noeud.items() if isinstance(v, dict) and v.get(ob) == eq} or None
SESS = [('client particulier', {'role': 'client', 'name': 'Jean Client', 'uid': 'UP', 'email': 'p@x.fr', 'clientUser': 'p@x.fr'}, 'dispatch'),
        ('client partenaire', {'role': 'client', 'isPartenaire': True, 'societe': 'DUEMEA', 'name': 'Client', 'uid': 'UC', 'email': 'cl@x.fr', 'clientUser': 'cl@x.fr'}, 'dispatch'),
        ('chauffeur', {'role': 'chauffeur', 'name': 'Ali Test', 'uid': 'U1', 'chauffeurId': 'ch1', 'email': 'c@x.fr'}, 'chauffeur'),
        ('admin', {'role': 'admin', 'name': 'Admin', 'uid': 'UA', 'email': 'a@x.fr'}, 'admin'),
        ('dispatch', {'role': 'dispatch', 'name': 'Disp', 'uid': 'UD', 'email': 'd@x.fr'}, 'dispatch')]
ECOUTE = """window.__ecoutes=[];window.__BASE=%s;window.__MODE=%s;
window.__fbData=function(path,ob,eq){ if(path==='messages'){ window.__ecoutes.push(ob?('conv='+eq):'TOUT'); if(!ob&&window.__MODE==='regle_future')return null; if(ob&&window.__MODE==='filtrees_refusees')return null; }
  var n=window.__BASE[path]; if(n===undefined)return null; if(!ob)return n; var o={},v=false; Object.keys(n).forEach(function(k){ if(n[k]&&n[k][ob]===eq){o[k]=n[k];v=true} }); return v?o:null; };"""
GESTES = """(async()=>{ const att=ms=>new Promise(x=>setTimeout(x,ms)); const r={}; const txt=()=>{const e=document.getElementById('chat-messages');return e?e.innerText.replace(/\\s+/g,' ').trim().slice(0,400):null};
  try{ showToast=function(){}; }catch(e){}
  r.enMemoire=(D.messages||[]).map(m=>m._id).sort();
  r.secretsEnMemoire=(D.messages||[]).filter(m=>/SECRET/.test(m.text||'')).map(m=>m._id).sort();
  r.nonLus=(D.messages||[]).filter(m=>!m.read&&m.from!==SESSION.uid).length;
  try{ renderConvList(); r.fils=document.getElementById('conv-list').innerText.replace(/\\s+/g,' ').trim().slice(0,300); }catch(e){ r.filsErr=String(e).slice(0,100) }
  try{ await openConv('admin_support','MOBILEA Support','Support'); await att(700); r.convOuverte=currentConv; r.ecranSupport=txt(); }catch(e){ r.ouvrirErr=String(e).slice(0,120) }
  try{ const i=document.getElementById('msg-input')||document.querySelector('#chat-input, textarea[id*=msg]'); if(i){ i.value='Message TEST'; await sendMsg(); await att(700); r.apresEnvoi=txt(); } else r.envoi='champ introuvable'; }catch(e){ r.envoiErr=String(e).slice(0,120) }
  if(SESSION.role==='client'){ try{ await openConv('drv_ch1','Ali Test','Chauffeur'); await att(700); r.ecranChauffeur=txt(); }catch(e){ r.drvErr=String(e).slice(0,120) } }
  // secours de la messagerie : écoute coupée, la page relit elle-même
  try{ stopMessagesListener(); await loadMessages(currentConv); await att(500); r.secoursEnMemoire=(D.messages||[]).map(m=>m._id).sort(); }catch(e){ r.secoursErr=String(e).slice(0,120) }
  return r; })()"""
async def joue(b, port, nom, sess, h, mode):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, service_workers='block'); root = 'http://localhost:%d' % port
    lectures, ecrits = [], []
    async def route(r):
        u = r.request.url
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB, content_type='application/javascript')
        if 'firebasedatabase.app' in u:
            pu = urlparse(u); chemin = pu.path.strip('/').replace('.json', ''); q = parse_qs(pu.query); racine = chemin.split('/')[0]
            ob = json.loads(q['orderBy'][0]) if 'orderBy' in q else None; eq = json.loads(q['equalTo'][0]) if 'equalTo' in q else None
            if r.request.method != 'GET':
                if racine == 'messages':
                    try: corps = json.loads(r.request.post_data or 'null')
                    except Exception: corps = None
                    ecrits.append([r.request.method, re.sub(r'/-?[A-Za-z0-9_-]{8,}$', '/ID', chemin), {k: corps.get(k) for k in ('conv', 'text', 'from', 'fromRole')} if isinstance(corps, dict) and 'conv' in corps else (sorted(corps.keys()) if isinstance(corps, dict) else corps)])
                return await r.fulfill(body=json.dumps({'name': 'N1'}), content_type='application/json')
            if racine == 'messages':
                lectures.append('conv=' + str(eq) if ob else ('TOUT' if chemin == 'messages' else chemin))
                if (mode == 'regle_future' and not ob and chemin == 'messages') or (mode == 'filtrees_refusees' and ob):
                    return await r.fulfill(status=401, body=json.dumps({'error': 'Permission denied'}), content_type='application/json')
            n = BASE.get(racine)
            for part in chemin.split('/')[1:]: n = n.get(part) if isinstance(n, dict) else None
            return await r.fulfill(body=json.dumps(filtre(n, ob, eq)), content_type='application/json')
        return await r.fulfill(body='', content_type='application/javascript')
    await ctx.route('**/*', route); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(re.sub(r'\s+', ' ', str(e))[:140]))
    await pg.add_init_script("localStorage.setItem('simplycab_session', %s);" % json.dumps(json.dumps(sess)))
    await pg.add_init_script(ECOUTE % (json.dumps(BASE), json.dumps(mode)))
    await pg.goto(root + '/index.html#' + h); await pg.wait_for_timeout(9000)
    avant_gestes = len(lectures)
    try: r = await pg.evaluate(GESTES)
    except Exception as e: r = {'ERREUR': str(e)[:200]}
    r['lecturesAuChargement'] = sorted(set(lectures[:avant_gestes])); r['lecturesPendantGestes'] = sorted(set(lectures[avant_gestes:]))
    r['ecoutes'] = sorted(set(await pg.evaluate('window.__ecoutes'))); r['ecrits'] = ecrits; r['erreursPage'] = sorted(set(errs))
    await ctx.close(); return r
async def serie(b, d, port):
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port)], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    try:
        o = {}
        for mode in ('normal', 'filtrees_refusees', 'regle_future'):
            for nom, sess, h in SESS: o[mode + ' / ' + nom] = await joue(b, port, nom, sess, h, mode)
        return o
    finally: srv.terminate()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0'])
        a = await serie(b, A, 8941); z = await serie(b, Z, 8942); await b.close()
    json.dump(a, open(SORTIE + '/chk17_avant.json', 'w'), ensure_ascii=False, indent=1); json.dump(z, open(SORTIE + '/chk17_apres.json', 'w'), ensure_ascii=False, indent=1)
    ok = True
    def verdict(nom, cond, detail=''):
        nonlocal ok; ok = ok and cond; print(('  OK    ' if cond else '  ECHEC ') + nom + ((' — ' + detail) if detail else ''))
    ECRAN = ('fils', 'convOuverte', 'ecranSupport', 'apresEnvoi', 'ecranChauffeur', 'ecrits', 'erreursPage', 'nonLus')
    for cle in a:
        mode, nom = cle.split(' / '); x, y = a[cle], z[cle]; client = nom.startswith('client')
        print('## ' + cle)
        tl = lambda o: sorted(set(o['lecturesAuChargement'] + o['lecturesPendantGestes']))
        if nom == 'chauffeur':
            meme = all(x.get(k) == y.get(k) for k in ECRAN + ('enMemoire', 'ecoutes', 'lecturesAuChargement'))
            verdict('chauffeur : même écran, mêmes écritures, même chargement', meme, '' if meme else 'différences : ' + ', '.join(k for k in ECRAN + ('enMemoire', 'ecoutes', 'lecturesAuChargement') if x.get(k) != y.get(k)))
            if mode == 'normal': verdict('chauffeur : le secours de la messagerie ne relit plus tout', 'TOUT' in x['lecturesPendantGestes'] and 'TOUT' not in y['lecturesPendantGestes'] and y['secoursEnMemoire'] == ['m4', 'm5'], 'avant=%s après=%s' % (x['lecturesPendantGestes'], y['lecturesPendantGestes']))
            continue
        if not client:
            cles = [k for k in set(x) | set(y) if k not in ('lecturesAuChargement', 'lecturesPendantGestes')]
            meme = all(x.get(k) == y.get(k) for k in cles) and tl(x) == tl(y)
            verdict('rien ne change pour ce compte', meme, '' if meme else 'différences : ' + ', '.join(k for k in cles if x.get(k) != y.get(k)) + ' lectures %s / %s' % (tl(x), tl(y)))
            continue
        part = nom == 'client particulier'; ECR = tuple(k for k in ECRAN if k != 'nonLus' and (part or k != 'ecranChauffeur'))
        if mode != 'regle_future':
            meme = all(x.get(k) == y.get(k) for k in ECR)
            verdict('même écran et mêmes écritures qu\'avant', meme, '' if meme else 'différences : ' + ', '.join(k for k in ECR if x.get(k) != y.get(k)))
        if mode == 'normal':
            verdict('avant : le client lisait tout', 'TOUT' in x['lecturesAuChargement'] and 'TOUT' in x['ecoutes'], 'lectures=%s écoutes=%s' % (x['lecturesAuChargement'], x['ecoutes']))
            verdict('après : aucune lecture complète', 'TOUT' not in y['lecturesAuChargement'] + y['lecturesPendantGestes'] + y['ecoutes'], 'lectures=%s écoutes=%s' % (sorted(set(y['lecturesAuChargement'] + y['lecturesPendantGestes'])), y['ecoutes']))
            verdict('après : aucun message des autres en mémoire', not y['secretsEnMemoire'] and not any(m in y.get('secoursEnMemoire', []) for m in ('m3', 'm4', 'm6', 'm8')), 'avant=%s après=%s' % (x['secretsEnMemoire'], y['secretsEnMemoire']))
            verdict('après : le compteur de non-lus ne compte plus les messages des autres', y['nonLus'] <= x['nonLus'], 'avant=%s après=%s' % (x['nonLus'], y['nonLus']))
            if part: verdict('après : écoute en direct sur le support ET sur le chauffeur de sa course', 'conv=client_UP' in y['ecoutes'] and 'conv=drv_ch1' in y['ecoutes'], str(y['ecoutes']))
            else: verdict('après : le partenaire ne lit plus le fil d\'un chauffeur qui n\'est pas sur ses courses', 'terminal' in (x.get('ecranChauffeur') or '') and 'terminal' not in (y.get('ecranChauffeur') or ''), 'avant=%s | après=%s' % ((x.get('ecranChauffeur') or '')[:50], (y.get('ecranChauffeur') or '')[:30]))
        if mode == 'filtrees_refusees':
            verdict('repli : lecture complète quand les lectures filtrées échouent', 'TOUT' in y['lecturesAuChargement'], 'lectures=%s' % y['lecturesAuChargement'])
        if mode == 'regle_future':
            verdict('avec la future règle, le client voit encore ses messages', bool(y.get('ecranSupport')) and ('Réponse du support' if part else 'Message du partenaire') in (y.get('ecranSupport') or '') and not y['secretsEnMemoire'], 'écran=%s' % (y.get('ecranSupport') or '')[:90])
            verdict('avec la future règle et le code actuel, la messagerie du client serait vide', ('Réponse du support' if part else 'Message du partenaire') not in (x.get('ecranSupport') or ''), 'écran avant=%s' % (x.get('ecranSupport') or '')[:60])
            verdict('aucune erreur de page', not y['erreursPage'], str(y['erreursPage']))
    print('RESULTAT : ' + ('TOUT EST OK' if ok else 'ECHEC'))
    sys.exit(0 if ok else 1)
asyncio.run(main())
