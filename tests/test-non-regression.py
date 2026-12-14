#!/usr/bin/env python3
"""Test de non-régression avant/après une extraction de bloc de app.js.
Usage : test-non-regression.py <dossier_avant> <dossier_apres>
Contrôles :
 1. native-bridge.js identique (empreinte).
 2. Repères notifications présents et identiques dans le code total (app.js + modules) et index.html.
 3. Toutes les définitions connues (app_defs.json) existent encore dans la page, avec le même type.
 4. Aucun plantage au chargement (admin, chauffeur, écran de connexion).
 5. Compte chauffeur : le pont de notifications (mobileaLinkPush) est bien appelé.
"""
import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import asyncio, hashlib, json, os, re, subprocess, sys, glob
from playwright.async_api import async_playwright
AV, AP = sys.argv[1], sys.argv[2]
STUB = open(ICI+'/outil-faux-firebase.js').read()
DEFS = sorted(set(d['name'] for d in json.load(open(ICI+'/outil-definitions.json'))['defs']))
DEFS = [n for n in DEFS if re.fullmatch(r'[A-Za-z_$][\w$]*', n)]
ok = True
def verdict(nom, cond, detail=''):
    global ok; ok = ok and cond
    print(('  OK    ' if cond else '  ECHEC ') + nom + (' — ' + detail if detail else ''))
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
def code(d): return b''.join(open(f, 'rb').read() for f in [d + '/app.js'] + sorted(glob.glob(d + '/modules/*.js')))
print('1. Pont natif'); verdict('native-bridge.js identique', sha(AV + '/native-bridge.js') == sha(AP + '/native-bridge.js'), sha(AP + '/native-bridge.js'))
print('2. Repères notifications')
ca, cb = code(AV), code(AP)
for m in (b'mobileaLinkPush', b'sendPushNotification', b'ONESIGNAL_PROXY', b'mobilea-push.mus-akdogan.workers.dev', b'OneSignalDeferred', b'OneSignal.login', b'showLocalNotification', b'playNewCourseAlert'):
    verdict(m.decode(), ca.count(m) == cb.count(m) and ca.count(m) > 0, '%d occurrences' % cb.count(m))
ha, hb = open(AV + '/index.html', 'rb').read(), open(AP + '/index.html', 'rb').read()
bloc = lambda h: h[h.index(b'window.MOBILEA_BUILD'):h.index(b'<!-- MOBILEA \xe2\x80\x94 Stripe.js -->')]
verdict('bloc OneSignal de index.html identique', bloc(ha) == bloc(hb))
verdict('native-bridge.js toujours chargé', hb.count(b'<script src="native-bridge.js"></script>') == 1)
SESS = {'admin': {'role': 'admin', 'name': 'Admin', 'uid': 'UA', 'email': 'a@x.fr'},
        'chauffeur': {'role': 'chauffeur', 'name': 'Ali Test', 'uid': 'U1', 'chauffeurId': 'ch1', 'email': 'c@x.fr'},
        'connexion': None}
JS = "(names)=>{const o={};for(const n of names){try{o[n]=(0,eval)('typeof '+n)}catch(e){o[n]='ERR'}}return {t:o,link:window.__linkCalls||0,login:getComputedStyle(document.getElementById('login')).display,app:getComputedStyle(document.getElementById('app')).display}}"
async def charge(b, port, s):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800}); root = 'http://localhost:%d' % port
    async def route(r):
        u = r.request.url
        if u.endswith('/native-bridge.js'): return await r.fulfill(body='window.mobileaLinkPush=function(){window.__linkCalls=(window.__linkCalls||0)+1;};', content_type='application/javascript')
        if u.startswith(root): return await r.continue_()
        if 'firebase-app-compat' in u: return await r.fulfill(body=STUB, content_type='application/javascript')
        if 'firebasedatabase.app' in u: return await r.fulfill(body='null', content_type='application/json')
        return await r.fulfill(body='', content_type='application/javascript')
    await ctx.route('**/*', route); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:160])); pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
    if s: await pg.add_init_script("localStorage.setItem('simplycab_session', %s);" % json.dumps(json.dumps(s)))
    await pg.goto(root + '/index.html#' + ('chauffeur' if s and s['role'] == 'chauffeur' else 'dispatch')); await pg.wait_for_timeout(6000)
    r = await pg.evaluate(JS, DEFS); r['errs'] = errs; await ctx.close(); return r
async def main():
    srv = [subprocess.Popen([sys.executable, '-m', 'http.server', str(p)], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) for p, d in ((8811, AV), (8812, AP))]
    await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0'])
            for nom, s in SESS.items():
                a = await charge(b, 8811, s); z = await charge(b, 8812, s)
                print('3-5. Session « %s »' % nom)
                diff = [n for n in DEFS if a['t'][n] != z['t'][n]]
                verdict('%d définitions, mêmes types avant/après' % len(DEFS), not diff, ', '.join(diff[:8]))
                verdict('aucun plantage nouveau', sorted(set(z['errs'])) == sorted(set(a['errs'])), 'avant=%s après=%s' % (a['errs'][:2], z['errs'][:2]))
                verdict('même écran affiché', (a['login'], a['app']) == (z['login'], z['app']), 'login=%s app=%s' % (z['login'], z['app']))
                if nom == 'chauffeur': verdict('pont de notifications appelé', z['link'] >= 1 and a['link'] >= 1, 'avant=%d après=%d appel(s)' % (a['link'], z['link']))
                if nom == 'admin': print('        (définitions présentes : %d / %d)' % (sum(1 for n in DEFS if z['t'][n] not in ('undefined', 'ERR')), len(DEFS)))
            await b.close()
    finally:
        for x in srv: x.terminate()
    print('\nRESULTAT : ' + ('TOUT EST OK' if ok else 'ECHEC — ne pas mettre en ligne')); sys.exit(0 if ok else 1)
asyncio.run(main())
