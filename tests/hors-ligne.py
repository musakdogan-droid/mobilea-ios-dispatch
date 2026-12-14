import os, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = tempfile.gettempdir()
import sys
AP = sys.argv[1]
import asyncio, subprocess, sys
from playwright.async_api import async_playwright
STUB=open(ICI+'/outil-faux-firebase.js').read()
async def main():
    srv=subprocess.Popen([sys.executable,'-m','http.server','8893'],cwd=AP,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--host-resolver-rules=MAP *.firebasedatabase.app 0.0.0.0, MAP *.firebaseio.com 0.0.0.0']); ctx=await b.new_context(service_workers='allow'); root='http://localhost:8893'
            async def route(r):
                u=r.request.url
                if u.startswith(root): return await r.continue_()
                if 'firebase-app-compat' in u: return await r.fulfill(body=STUB,content_type='application/javascript')
                return await r.fulfill(body='null' if 'firebasedatabase' in u else '',content_type='application/json')
            await ctx.route('**/*',route); pg=await ctx.new_page(); await pg.goto(root+'/index.html#dispatch'); await pg.wait_for_timeout(7000)
            cache=await pg.evaluate("caches.keys().then(async ks=>{let o=[];for(const k of ks){if(/static/.test(k))o=o.concat((await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname))}return o.sort()})")
            await ctx.unroute('**/*'); await ctx.route('**/*',lambda r: r.abort() if not r.request.url.startswith(root) else r.continue_()); await ctx.set_offline(True)
            await pg.reload(); await pg.wait_for_timeout(5000)
            r=await pg.evaluate("(()=>{const ty=n=>{try{return (0,eval)('typeof '+n)}catch(e){return 'ABSENT'}};return {app:ty('startApp'),stripe:ty('stripeCoursePayee'),excel_gerant:ty('gxXlsx'),gerant_prive:ty('gRest'),export_transferts:ty('xtOuvrir'),rapport_vitesse:ty('vrOuvrir'),dispatch:ty('viewCourseDetail'),chauffeur:ty('driverUpd'),sms:ty('sendTwilioSMS'),cartes:ty('voirTraceChauffeur'),facturation:ty('renderFact'),messagerie:ty('renderMessagerie'),portail:ty('clPayerCourse'),agenda:ty('renderGerantAgenda'),gardeFou:ty('modulesGardeFou'),droits:ty('chDroitsVerifier'),outils:ty('pacCacher'),gerant:ty('gerantCreerTransfert'),securite:ty('checkArriveeSecurite'),paie:ty('rgNavChauffeur'),rapportCA:ty('rcBoutons'),excel:ty('importExcel'),rgpd:ty('srLoadCsp')}})()")
            print('modules préchargés:',len([c for c in cache if 'modules' in c]),'| réseau coupé:',r); await b.close()
    finally: srv.terminate()
asyncio.run(main())
