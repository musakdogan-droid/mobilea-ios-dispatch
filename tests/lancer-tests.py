#!/usr/bin/env python3
"""Lance tous les tests MOBILEA et affiche un bilan.
Usage : python3 tests/lancer-tests.py <www_avant> <www_apres>
  <www_avant> : copie du dossier www/ dans un état validé (référence)
  <www_apres> : dossier www/ à contrôler (en général mobilea-dispatch-app/www)
Sans argument : compare le dernier état enregistré dans git (HEAD) au dossier www/ actuel.
Aucun test ne touche à la vraie base : Firebase, paiements, SMS et notifications sont remplacés par des faux.
"""
import os, subprocess, sys, tempfile, time
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)
WWW = os.path.join(RACINE, 'mobilea-dispatch-app', 'www')
if len(sys.argv) >= 3:
    AV, AP = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
else:
    AP = WWW; tmp = tempfile.mkdtemp(prefix='www_avant_'); AV = os.path.join(tmp, 'mobilea-dispatch-app', 'www')
    arc = subprocess.run(['git', '-C', RACINE, 'archive', 'HEAD', 'mobilea-dispatch-app/www'], capture_output=True, check=True).stdout
    subprocess.run(['tar', '-x', '-C', tmp], input=arc, check=True)
DEUX = ['test-non-regression.py', 'parcours-03-rapport-ca.py', 'parcours-04-import-excel.py', 'parcours-05-securite-rgpd.py', 'parcours-06.py',
        'parcours-07.py', 'parcours-08.py', 'parcours-09.py', 'parcours-11-stripe.py', 'parcours-12-gerant-excel.py', 'parcours-13-gerant-prive.py',
        'parcours-14-export-transferts.py', 'parcours-15-rapport-vitesse.py', 'parcours-16-toutes-pages.py', 'parcours-17-messages-client.py', 'reseau-lent.py']
UN = ['garde-fou.py', 'hors-ligne.py']
bilan = []
for nom in DEUX + UN:
    args = [AV, AP] if nom in DEUX else [AP]
    t = time.time()
    try:
        r = subprocess.run([sys.executable, os.path.join(ICI, nom)] + args, capture_output=True, text=True, timeout=900)
        sortie = r.stdout + r.stderr; code = r.returncode
    except subprocess.TimeoutExpired:
        sortie, code = 'DÉLAI DÉPASSÉ', 1
    mauvais = code != 0 or 'ECHEC' in sortie or 'DIFF' in sortie or 'Traceback' in sortie
    bilan.append((nom, not mauvais, time.time() - t))
    print('\n===== %s : %s (%.0f s) =====' % (nom, 'À REGARDER' if mauvais else 'OK', time.time() - t)); print(sortie.strip()[-3000:])
r = subprocess.run(['node', os.path.join(ICI, 'analyse-coh.js'), AP], capture_output=True, text=True)
print('\n===== cohérence garde-fou / index.html =====\n' + (r.stdout + r.stderr).strip())
print('\n======== BILAN ========')
for nom, ok, d in bilan: print(('  OK          ' if ok else '  À REGARDER  ') + nom)
sys.exit(0 if all(ok for _, ok, _ in bilan) else 1)
