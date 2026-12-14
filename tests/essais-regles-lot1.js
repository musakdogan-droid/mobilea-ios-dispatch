const targaryen = require('targaryen');
const ROLE = "root.child('roles').child(auth.uid).val()";
const SOC = "root.child('partner_societies').child(auth.uid).val()";
const CLE = SOC + ".replace('.', '_').replace('#', '_').replace('$', '_').replace('/', '_').replace('[', '_').replace(']', '_')";
const NOUVEAU = {
  chauffeurs: `auth != null && (${ROLE} === 'admin' || ${ROLE} === 'dispatch' || ${ROLE} === 'chauffeur' || ${ROLE} === 'partenaire' || ${ROLE} === 'securite' || ${ROLE} === 'client_gerant' || ${ROLE} === 'ia_robot')`,
  client_grid: `auth != null && (${ROLE} === 'admin' || ${ROLE} === 'dispatch' || ${ROLE} === 'ia_robot' || ${ROLE} === 'chauffeur' || ((${ROLE} === 'partenaire' || ${ROLE} === 'securite') && root.child('partner_societies').child(auth.uid).isString() && ($client === ${CLE} || $client === ${CLE}.toUpperCase())))`,
  tarifs: `auth != null && (${ROLE} === 'admin' || ${ROLE} === 'dispatch' || ${ROLE} === 'ia_robot')`
};
const ANCIEN = { chauffeurs: 'auth != null', client_grid: 'auth != null', tarifs: 'auth != null' };
const regles = R => ({ rules: { '.read': false, '.write': false,
  roles: { '.read': false },
  partner_societies: { '.read': false },
  chauffeurs: { '.read': R.chauffeurs, '.write': `auth != null && ${ROLE} === 'admin'` },
  client_grids: { '.read': `auth != null && (${ROLE} === 'admin' || ${ROLE} === 'dispatch' || ${ROLE} === 'ia_robot')`, '.write': `auth != null && ${ROLE} === 'admin'`, '$client': { '.read': R.client_grid } },
  tarifs: { '.read': R.tarifs, '.write': `auth != null && ${ROLE} === 'admin'` } } });
const donnees = {
  roles: { UA: 'admin', UD: 'dispatch', UC: 'chauffeur', UG: 'chauffeur', UP: 'partenaire', UP2: 'partenaire', US: 'securite', UCG: 'client_gerant', UR: 'ia_robot' },
  partner_societies: { UP: 'DU EMEA', UP2: 'Hotel A.B', US: 'DU EMEA' },
  chauffeurs: { ch1: { prenom: 'Ali', uid: 'UC', email: 'c@x.fr', soc_iban: 'FR76TEST' } },
  client_grids: { 'DU EMEA': { R_berline: { client: 90 } }, 'HOTEL A_B': { R_van: { client: 120 } }, 'AUTRE': { R_van: { client: 70 } } },
  tarifs: { t1: { client: 'DU EMEA', prix: 90 } } };
const QUI = { 'non connecté': null, 'particulier inscrit seul (sans rôle)': { uid: 'UX' }, admin: { uid: 'UA' }, dispatch: { uid: 'UD' }, chauffeur: { uid: 'UC' }, 'gérant (rôle chauffeur)': { uid: 'UG' },
  'partenaire DU EMEA': { uid: 'UP' }, 'partenaire Hotel A.B': { uid: 'UP2' }, 'agent sécurité DU EMEA': { uid: 'US' }, 'client de gérant': { uid: 'UCG' }, 'IA téléphonique': { uid: 'UR' } };
const LECTURES = ['chauffeurs', 'chauffeurs/ch1', 'client_grids', 'client_grids/DU EMEA', 'client_grids/HOTEL A_B', 'client_grids/AUTRE', 'tarifs'];
const ATTENDU = { // true = lecture permise avec les NOUVELLES règles
  'non connecté': [0,0,0,0,0,0,0], 'particulier inscrit seul (sans rôle)': [0,0,0,0,0,0,0], admin: [1,1,1,1,1,1,1], dispatch: [1,1,1,1,1,1,1],
  chauffeur: [1,1,0,1,1,1,0], 'gérant (rôle chauffeur)': [1,1,0,1,1,1,0], 'partenaire DU EMEA': [1,1,0,1,0,0,0], 'partenaire Hotel A.B': [1,1,0,0,1,0,0],
  'agent sécurité DU EMEA': [1,1,0,1,0,0,0], 'client de gérant': [1,1,0,0,0,0,0], 'IA téléphonique': [1,1,1,1,1,1,1] };
let ok = true, n = 0, change = [];
const avant = targaryen.database(regles(ANCIEN), donnees), apres = targaryen.database(regles(NOUVEAU), donnees);
for (const q of Object.keys(QUI)) LECTURES.forEach((p, i) => {
  const a = avant.as(QUI[q]).read(p).allowed, z = apres.as(QUI[q]).read(p).allowed; n++;
  if (z !== !!ATTENDU[q][i]) { ok = false; console.log('ECHEC', q, p, 'obtenu', z); }
  if (a !== z) change.push(q + ' → ' + p + ' : ' + (a ? 'permis' : 'refusé') + ' devient ' + (z ? 'permis' : 'refusé'));
});
// l'écriture ne change pas
for (const q of Object.keys(QUI)) for (const p of ['chauffeurs/ch1/prenom', 'tarifs/t1/prix', 'client_grids/AUTRE/x']) { n++;
  if (avant.as(QUI[q]).write(p, 1).allowed !== apres.as(QUI[q]).write(p, 1).allowed) { ok = false; console.log('ECHEC écriture', q, p); } }
console.log(n + ' essais. Ce qui change :'); change.forEach(c => console.log('  ' + c));
console.log(ok ? 'RESULTAT : TOUS LES ESSAIS CONFORMES' : 'RESULTAT : ECHEC');
require('fs').writeFileSync(require('os').tmpdir() + '/nouvelles-regles.json', JSON.stringify(NOUVEAU, null, 2));
