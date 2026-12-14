# Tests MOBILEA

Ce dossier contient les tests de non-régression du site (`mobilea-dispatch-app/www`).
Il n'est **jamais déployé** : ni sur le site, ni dans les apps (il est en dehors de `www/`).

Aucun test ne touche à la vraie base ni à de vraies personnes : Firebase, Stripe, les SMS
et les notifications sont remplacés par des faux. Toutes les données sont inventées.

## À quoi ça sert

Avant de publier un changement, on compare deux copies du dossier `www/` :
- **avant** : un état déjà validé ;
- **après** : l'état qu'on veut publier.

Les tests rejouent les mêmes gestes sur les deux et signalent toute différence.

## Installation (une seule fois)

```
cd tests
npm install
pip install -r requirements.txt
python3 -m playwright install chromium
```

## Lancer tous les tests

```
python3 tests/lancer-tests.py <www_avant> <www_apres>
```

Sans argument, le script compare le dernier état enregistré dans git au dossier `www/` actuel.
Durée : environ 15 minutes. Le bilan final liste chaque test en `OK` ou `À REGARDER`.

## Contenu

| Fichier | Ce qu'il vérifie |
|---|---|
| `test-non-regression.py` | Pont natif identique, repères de notifications présents, toutes les fonctions connues existent encore, aucun plantage au chargement, notifications reliées pour le chauffeur |
| `garde-fou.py` | Le garde-fou : module manquant = un rechargement puis un message, pour chaque module et chaque type de compte |
| `hors-ligne.py` | Tous les modules sont bien préchargés pour le mode hors connexion |
| `reseau-lent.py` | Démarrage correct quand les modules arrivent lentement |
| `parcours-03` à `parcours-09` | Parcours des premiers modules (rapport CA, import Excel, sécurité et RGPD, paie, espace sécurité, espace gérant, messagerie gérant…) |
| `parcours-11-stripe.py` | Paiement en ligne et abonnements (service de paiement simulé) |
| `parcours-12-gerant-excel.py` | Export, modèle et import Excel du gérant |
| `parcours-13-gerant-prive.py` | Espace privé du gérant (50 étapes, base simulée en mémoire) |
| `parcours-14-export-transferts.py` | Extraction Excel des transferts |
| `parcours-15-rapport-vitesse.py` | Rapport vitesse par chauffeur |
| `parcours-16-toutes-pages.py` | Toutes les pages de 6 types de compte, carte, points de vitesse, SMS |
| `parcours-17-messages-client.py` | Messages : ce que chaque compte lit et voit, avec les règles actuelles et futures |
| `essais-regles-lot1.js` | Essais des règles Firebase du lot 1 sur une base fictive (`node tests/essais-regles-lot1.js`) |
| `analyse-*.js` | Outils d'analyse du code (dépendances, cohérence garde-fou / index.html, doublons de noms) |
| `outil-faux-firebase.js` | Le faux Firebase utilisé par les tests |
| `outil-definitions.json` | Liste des fonctions qui doivent toujours exister |

## Règle

Chaque changement de `app.js` ou d'un module passe par `lancer-tests.py` avant publication.
Un test `À REGARDER` bloque la publication tant que la différence n'est pas expliquée.
