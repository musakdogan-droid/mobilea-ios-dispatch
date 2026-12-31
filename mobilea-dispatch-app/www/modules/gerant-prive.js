// MOBILEA — module « Espace privé du gérant » (fin de app.js), extrait le 14/12/2026.
// Chargé juste APRÈS app.js et AVANT tous les autres modules : même rang d'exécution qu'avant. Contenu identique.
// C'est la BASE des autres modules du gérant (gRest, gUid, gOpt, gSheet, gBtn, GP, GA…) : il doit rester chargé en premier.
// Contient : options du gérant (fiche chauffeur admin), Mon dispatch, tarifs, clients, espace client du gérant,
// lien de suivi passager (utilisé aussi par le dispatch MOBILEA), facturation, pages privées, export de fichier.
// Contient 5 envois de notification (annulé, nouveau, retiré ×2, modifié) et 1 alerte sonore (nouvelle demande d'un client).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ═══════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
//  ESPACE PRIVÉ DU GÉRANT
//  ---------------------------------------------------------------------------
//  Donne au gérant les mêmes outils que MOBILEA (agenda/dispatch, clients +
//  tarifs, facturation, suivi + messagerie), mais pour SON activité, en privé.
//
//  RÈGLES DE BASE
//   • Les options sont activées UNIQUEMENT par l'admin, une case par option.
//     Elles sont stockées dans /gerant_options/{uid du gérant} : ce nœud n'est
//     modifiable que par un admin (règle Firebase), le gérant ne peut que le
//     lire. Cocher une case côté app ne suffit donc pas : c'est le serveur
//     qui décide.
//   • Les données commerciales du gérant (clients, tarifs, prix client,
//     marge, factures) vivent dans /gerant_data/{uid}/… : SEUL ce gérant peut
//     les lire/écrire (ni admin, ni dispatch, ni un autre gérant).
//   • La messagerie gérant ↔ chauffeur vit dans /gerant_msgs/{uidGérant}/
//     {uidChauffeur} : lisible uniquement par ces deux personnes.
//   • Le transfert lui-même reste dans /courses (il le faut : le chauffeur
//     qui le réalise doit le recevoir), marqué gPrive:true, SANS le prix
//     client ni le nom du client facturé quand il est « en compte ».
// ═══════════════════════════════════════════════════════════════════════════

const G_OPTIONS = [
  { k:'agenda',      ico:'📅', coul:'#7c3aed', label:'Dispatch / Agenda',
    desc:'Agenda privé de SES transferts : attribuer à un chauffeur, proposer au réseau, modifier, annuler.' },
  { k:'clients',     ico:'🏢', coul:'#0891b2', label:'Clients + tarifs',
    desc:'Son propre carnet de clients et sa propre grille tarifaire (séparés de ceux de MOBILEA).' },
  { k:'facturation', ico:'🧾', coul:'#b45309', label:'Facturation',
    desc:'Factures clients au nom de SA société, avec protection anti-double facturation.' },
  { k:'suivi',       ico:'📍', coul:'#16a34a', label:'Suivi + carte + messagerie',
    desc:'Tableau de bord, carte + historique de trajets de SES chauffeurs, messagerie privée avec eux.' },
  { k:'chauffeurs',  ico:'👥', coul:'#2563eb', label:'Ajouter des chauffeurs',
    desc:'Créer (avec compte de connexion), modifier et archiver les chauffeurs de SA société.' },
  { k:'vehicules',   ico:'🚐', coul:'#475569', label:'Ajouter des véhicules',
    desc:'Ajouter, modifier et supprimer les véhicules de SA société.' },
  { k:'planning',    ico:'🗓️', coul:'#4338ca', label:'Planning',
    desc:'Planning privé à la semaine de SES transferts, par chauffeur.' },
  { k:'pointage',    ico:'⏱️', coul:'#0f766e', label:'Pointage & véhicules',
    desc:'Pointage privé de SES chauffeurs (heures, véhicule du jour, total du mois).' },
  { k:'rapports',    ico:'📊', coul:'#be185d', label:'Rapports',
    desc:'Chiffre d\'affaires, marge, répartition par client et par chauffeur, export CSV.' },
  { k:'historique',  ico:'📜', coul:'#57534e', label:'Historique',
    desc:'Journal privé de SES actions (créations, attributions, factures…).' },
  { k:'soustraitants', ico:'🤝', coul:'#c2410c', label:'Sous-traitants & partenaires',
    desc:'Son propre carnet de partenaires (séparé de celui de MOBILEA).' },
  { k:'parametres',  ico:'⚙️', coul:'#334155', label:'Paramètres',
    desc:'Réglages privés de SA société : numérotation, délai et mentions de ses factures.' }
];
window._gOpts = null;          // options du gérant connecté (lues sur le serveur)
window._gGerantLien = null;    // côté chauffeur simple : { gUid, gNom, gChauffeurId }

function gUid() {
  try { return (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || ''; }
  catch(e) { return ''; }
}
// Une option est active seulement si : rôle chauffeur + gérant + case cochée
// par l'admin (valeur lue dans /gerant_options, jamais dans le localStorage).
function gOpt(k) {
  return !!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true
    && window._gOpts && window._gOpts[k] === true);
}
function gerantAccesTransferts() {
  return !!(SESSION && SESSION.role === 'chauffeur' && (SESSION.gerantPro || gOpt('agenda')));
}
function gerantAccesDashboard() {
  return !!(SESSION && SESSION.role === 'chauffeur' && (SESSION.gerantPro || gOpt('suivi') || gOpt('agenda')));
}

// ── Accès REST direct (sans cache ni file hors-ligne : données privées) ─────
async function gRest(method, path, body) {
  const token = await getAuthToken();
  const opt = { method: method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) opt.body = JSON.stringify(body);
  const r = await fetch(FB_URL + '/' + path + '.json' + authParam(token), opt);
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return r.json();
}
function gArr(o) { return (o && typeof o === 'object') ? Object.keys(o).map(function(k){ return Object.assign({ _id:k }, o[k]); }) : []; }
function gEur(v) { return (Math.round((parseFloat(v)||0)*100)/100).toLocaleString('fr-FR', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' €'; }
function gJourStr(d) { const p = n => String(n).padStart(2,'0'); return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()); }
function gNorm(s) { return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); }
function gVehNom(v) { return ({berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'PMR',limousine:'Limousine',classes:'Classe S'})[v] || 'Berline'; }
const G_VEH_OPTS = [['berline','Berline'],['eco','Éco'],['van','Van'],['sprinter','Sprinter'],['bus','Bus'],['pmr','Van PMR'],['limousine','Limousine'],['classes','Classe S']];
const G_FINIS = ['terminee','payee','facturee'];
const G_MORTS = ['annulee','noshow'];

// ── Chargement des options (au démarrage de l'espace chauffeur) ─────────────
async function gOptsCharger() {
  window._gOpts = null;
  if (!(SESSION && SESSION.role === 'chauffeur')) return null;
  let uid = '';
  for (let i = 0; i < 50 && !uid; i++) { uid = gUid(); if (!uid) await new Promise(r => setTimeout(r, 200)); }
  if (!uid) return null;
  try {
    const o = await gRest('GET', 'gerant_options/' + uid);
    window._gOpts = (o && typeof o === 'object') ? o : null;
  } catch(e) { window._gOpts = null; }   // refus / hors-ligne → aucune option (sécurité par défaut)
  return window._gOpts;
}

async function gInitEspace() {
  if (!(SESSION && SESSION.role === 'chauffeur')) return;
  await gOptsCharger();
  try { gNavConstruire(); } catch(e) { console.warn('gNavConstruire', e); }
  try { await gChauffeurLienGerant(); } catch(e) {}
}
window.gInitEspace = gInitEspace;

function gNavBtn(p, ico, label, onclick) {
  const b = document.createElement('button');
  b.className = 'ni dyn-nav g-nav'; b.dataset.p = p;
  b.innerHTML = '<i style="width:16px;text-align:center" class="fas ' + ico + '"></i> ' + label;
  b.onclick = onclick ? function(){ onclick(b); } : function(){ gp(p, b); };
  return b;
}
function gNavConstruire() {
  const nav = document.getElementById('main-nav'); if (!nav) return;
  nav.querySelectorAll('.g-nav').forEach(function(b){ b.remove(); });
  if (!(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true && window._gOpts)) return;
  gPagesCreer();
  const ancre = nav.querySelector('.dyn-nav[data-p="messagerie"]');
  const a = [];
  if (gOpt('agenda')) {
    a.push(gNavBtn('gerant-agenda', 'fa-calendar-alt', 'Mon dispatch'));
    if (!nav.querySelector('[data-p="gerant-nouveau"]') && document.getElementById('page-gerant-nouveau'))
      a.push(gNavBtn('gerant-nouveau', 'fa-plus-circle', 'Nouveau transfert'));
  }
  if (gOpt('clients'))     a.push(gNavBtn('gerant-clients', 'fa-building', 'Mes clients & tarifs'));
  if (gOpt('facturation')) a.push(gNavBtn('gerant-facturation', 'fa-file-invoice', 'Ma facturation'));
  if (gOpt('suivi')) {
    if (!nav.querySelector('[data-p="gerant-dashboard"]') && document.getElementById('page-gerant-dashboard'))
      a.push(gNavBtn('gerant-dashboard', 'fa-chart-line', 'Mon tableau de bord'));
    if (!nav.querySelector('[data-p="cartechauffeurs"]') && document.getElementById('page-cartechauffeurs'))
      a.push(gNavBtn('cartechauffeurs', 'fa-map-marked-alt', 'Carte & trajets'));
    a.push(gNavBtn('gerant-equipe', 'fa-comments', 'Messagerie équipe'));
    // Historique de trajets : réaffiché pour le gérant, limité à SES chauffeurs
    // (la liste est déjà filtrée par société et le serveur refuse les autres).
    try { const hb = document.getElementById('cc-historique-bar'); if (hb) hb.style.display = ''; } catch(e) {}
  }
  if (gOpt('planning'))      a.push(gNavBtn('gerant-planning', 'fa-calendar-week', 'Mon planning'));
  if (gOpt('pointage'))      a.push(gNavBtn('gerant-pointage', 'fa-clock', 'Pointage & véhicules'));
  if (gOpt('rapports'))      a.push(gNavBtn('gerant-rapports', 'fa-chart-pie', 'Mes rapports'));
  if (gOpt('soustraitants')) a.push(gNavBtn('gerant-partenaires', 'fa-handshake', 'Mes sous-traitants'));
  if (gOpt('historique'))    a.push(gNavBtn('gerant-historique', 'fa-history', 'Mon historique'));
  if (gOpt('parametres'))    a.push(gNavBtn('gerant-parametres', 'fa-cog', 'Mes paramètres'));
  if (G_OPTIONS.some(function(o){ return gOpt(o.k); })) a.push(gNavBtn('gerant-abo', 'fa-credit-card', 'Mon abonnement'));
  a.forEach(function(b){ if (ancre) nav.insertBefore(b, ancre); else nav.appendChild(b); });
  // Les options viennent d'arriver : rafraîchir les pages gérant déjà affichées.
  try {
    const pc = document.getElementById('page-gerant-chauffeurs'), pv = document.getElementById('page-gerant-vehicules');
    if (pc && pc.classList.contains('on')) renderGerantChauffeurs();
    if (pv && pv.classList.contains('on')) renderGerantVehicules();
  } catch(e) {}
}

// Pages créées à la volée (aucune modification de index.html nécessaire).
function gPagesCreer() {
  const ref = document.getElementById('page-gerant-transferts') || document.getElementById('page-mescourses') || document.querySelector('.page');
  const parent = ref ? ref.parentNode : document.querySelector('.main');
  if (!parent) return;
  [['gerant-agenda','ga-root'],['gerant-clients','gcl-root'],['gerant-facturation','gf-root'],['gerant-equipe','gm-root'],['gerant-planning','gpl-root'],['gerant-pointage','gpt-root'],['gerant-rapports','grp-root'],['gerant-historique','ghi-root'],['gerant-partenaires','gst-root'],['gerant-parametres','gpa-root'],['gerant-abo','gab-root']].forEach(function(x){
    if (document.getElementById('page-' + x[0])) return;
    const d = document.createElement('div');
    d.className = 'page'; d.id = 'page-' + x[0];
    d.innerHTML = '<div id="' + x[1] + '"></div>';
    parent.appendChild(d);
  });
}

// ── Petits composants d'interface ───────────────────────────────────────────
const G_IN = 'width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:15px;background:#fff;color:#111;font-family:inherit;outline:none';
const G_LB = 'display:block;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.4px;margin:12px 0 5px';
function gChamp(label, html) { return '<label style="' + G_LB + '">' + label + '</label>' + html; }
function gBtn(txt, onclick, bg, plein) {
  return '<button onclick="' + onclick + '" style="' + (plein ? 'width:100%;' : '') + 'background:' + (bg || '#b8860b') + ';border:none;border-radius:11px;padding:13px 14px;color:#fff;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit">' + txt + '</button>';
}
function gSheetFermer(id) { const o = document.getElementById(id); if (o) o.remove(); }
window.gSheetFermer = gSheetFermer;
function gSheet(id, titre, html) {
  gSheetFermer(id);
  const ov = document.createElement('div');
  ov.id = id; ov.className = 'g-sheet';
  ov.style.cssText = 'position:fixed;inset:0;z-index:999990;background:rgba(0,0,0,0.55);display:flex;align-items:flex-end;justify-content:center';
  ov.innerHTML = '<div style="background:#fff;color:#111;border-radius:20px 20px 0 0;width:100%;max-width:620px;max-height:92vh;overflow-y:auto;padding:18px 18px calc(22px + env(safe-area-inset-bottom));box-sizing:border-box">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px">'
    +   '<div style="font-size:18px;font-weight:800;color:#111">' + titre + '</div>'
    +   '<button onclick="gSheetFermer(\'' + id + '\')" style="flex-shrink:0;background:#f1f3f5;border:none;border-radius:50%;width:36px;height:36px;font-size:16px;cursor:pointer;color:#111">✕</button>'
    + '</div>' + html + '</div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  return ov;
}
function gVal(id) { const e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
function gBandeauPrive(txt) {
  return '<div style="display:flex;align-items:center;gap:8px;background:rgba(124,58,237,0.10);border:1px solid rgba(124,58,237,0.35);border-radius:10px;padding:9px 12px;font-size:12px;color:var(--white);margin-bottom:14px">'
    + '<span style="font-size:15px">🔒</span><span>' + txt + '</span></div>';
}

// ═══════════════════════════════════════════════════════════════════════════
//  STOCKAGE PRIVÉ  /gerant_data/{uid}
// ═══════════════════════════════════════════════════════════════════════════
const GP = { uid:'', clients:[], tarifs:[], priv:{}, factures:[], compteurs:{}, partenaires:[], parametres:{}, journal:[], pointages:{}, acces:[], at:0, erreur:null };

async function gpCharger(force) {
  const uid = gUid();
  if (!uid) { GP.erreur = 'session'; return GP; }
  if (!force && GP.uid === uid && !GP.erreur && (Date.now() - GP.at) < 20000) return GP;
  try {
    const d = await gRest('GET', 'gerant_data/' + uid);
    GP.uid = uid;
    GP.clients = gArr(d && d.clients).sort(function(a,b){ return String(a.nom||'').localeCompare(String(b.nom||''), 'fr'); });
    const _tAll = gArr(d && d.tarifs);
    GP.tarifs = _tAll.filter(function(t){ return !t.type; });   // grille par trajet
    GP.tcfg = _tAll.filter(function(t){ return !!t.type; });    // zones fixes, hors zone, attente
    GP.priv = (d && d.courses_priv) || {};
    GP.factures = gArr(d && d.factures).sort(function(a,b){ return String(b.date||'').localeCompare(String(a.date||'')); });
    GP.compteurs = (d && d.compteurs) || {};
    GP.partenaires = gArr(d && d.partenaires).sort(function(a,b){ return String(a.nom||'').localeCompare(String(b.nom||''), 'fr'); });
    GP.parametres = (d && d.parametres) || {};
    GP.journal = gArr(d && d.journal).sort(function(a,b){ return String(b.at||'').localeCompare(String(a.at||'')); });
    GP.pointages = (d && d.pointages) || {};
    GP.acces = gArr(d && d.clients_acces);   // accès « espace client » de SES clients
    GP.at = Date.now(); GP.erreur = null;
    try { if (GP.acces.length && typeof gcSurveiller === 'function') gcSurveiller(); } catch(e) {}
    try { if (GP.acces.length && typeof gcTarifsPublier === 'function') gcTarifsPublier(); } catch(e) {}     // prix du gérant pour ses clients
    try { if (typeof gcTarifsSitePublier === 'function') gcTarifsSitePublier(); } catch(e) {}               // Black Limousine : prix du site web
  } catch(e) {
    GP.erreur = (e && (e.status === 401 || e.status === 403)) ? 'refus' : 'reseau';
  }
  return GP;
}
function gpChemin(sub) { return 'gerant_data/' + gUid() + '/' + sub; }
function gErreurPrive() {
  if (GP.erreur === 'refus') return 'Accès refusé par le serveur — option non activée par l\'administrateur, ou règles de sécurité pas encore à jour.';
  if (GP.erreur === 'reseau') return 'Connexion impossible pour le moment — réessayez.';
  if (GP.erreur === 'session') return 'Session non reconnue — reconnectez-vous.';
  return '';
}

// Superpose les champs privés (prix client, client facturé…) sur un transfert.
function gPrivFusion(c) {
  if (!c || !c._id) return c;
  let p = GP.priv[c._id];
  // Demande faite par un client depuis son espace : son identité vient du
  // champ gClient (le prix sera fixé par le gérant en modifiant le transfert).
  if (!p && c.gClient && String(c.gClient).indexOf(gUid() + '_') === 0) {
    const cid = String(c.gClient).slice(gUid().length + 1);
    const cl = GP.clients.find(function(x){ return x._id === cid; });
    p = { clientId: cid, clientNom: cl ? (cl.nom || '') : '', demandeClient: true };
  }
  if (!p) return c;
  const o = Object.assign({}, c);
  if (p.prix != null && !(parseFloat(c.prix) > 0)) o.prix = p.prix;
  if (o.prix != null && o.prixChauffeur != null) o.marge = (parseFloat(o.prix)||0) - (parseFloat(o.prixChauffeur)||0);
  o._priv = p;
  return o;
}
async function gPrivFusionListe(courses) {
  if (!(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant && window._gOpts)) return courses;
  await gpCharger();
  return (courses || []).map(gPrivFusion);
}
window.gPrivFusionListe = gPrivFusionListe;

// Appelé à la création d'un transfert par le gérant : retire du transfert
// public ce qui doit rester privé et renvoie la fiche privée à enregistrer.
function gPrivPreparer(base, paiementBord) {
  if (!gOpt('agenda')) return null;
  const selCl = document.getElementById('gn-client-prive');
  const clientId = selCl ? selCl.value : '';
  const cl = clientId ? GP.clients.find(function(x){ return x._id === clientId; }) : null;
  const priv = {
    prix: parseFloat(base.prix) || 0,
    prixChauffeur: parseFloat(base.prixChauffeur) || 0,
    clientId: clientId || '',
    clientNom: cl ? (cl.nom || '') : '',
    createdAt: new Date().toISOString()
  };
  base.gPrive = true;
  // En compte : le prix client et la marge ne quittent pas l'espace privé.
  // À bord : le chauffeur encaisse le client, il doit donc connaître le prix.
  if (!paiementBord) { delete base.prix; delete base.marge; }
  return priv;
}
async function gPrivEnregistrer(courseId, priv) {
  if (!courseId || !priv) return;
  const ancien = GP.priv[courseId] || null;
  await gRest('PUT', gpChemin('courses_priv/' + courseId), priv);
  GP.priv[courseId] = priv;
  try { if (typeof gcSynchroCourse === 'function') await gcSynchroCourse(courseId, priv, ancien); } catch(e) {}
}
window.gPrivPreparer = gPrivPreparer; window.gPrivEnregistrer = gPrivEnregistrer;

// Mes transferts (ceux que j'ai créés), avec les champs privés superposés.
async function gMesTransferts() {
  const uid = gUid();
  const moi = (SESSION.name || '').trim(), soc = (SESSION.socNom || '').trim();
  let liste = null;
  if (uid) liste = await fbQueryEq('courses', 'createdByUid', uid);
  if (liste === null) {
    let toutes = [];
    try { fbInvalidate('courses'); } catch(e) {}
    try { toutes = await fbGet('courses') || []; } catch(e) {}
    liste = toutes.filter(function(c){
      return c && ((uid && c.createdByUid === uid) || (c.creePar === 'gerant' && ((c.createdBy||'').trim() === moi || (soc && (c.soc_nom||'').trim() === soc))));
    });
  }
  liste = liste.filter(function(c){ return c && c.creePar === 'gerant'; });
  await gpCharger();
  return liste.map(gPrivFusion);
}

async function gMaSociete() {
  let moi = (D.chauffeurs || []).find(function(x){ return x._id === SESSION.chauffeurId; });
  if (!moi || !moi.soc_nom) {
    try { const tous = await fbGet('chauffeurs') || []; moi = tous.find(function(x){ return x._id === SESSION.chauffeurId; }) || moi; } catch(e) {}
  }
  moi = moi || {};
  return {
    nom: (moi.soc_nom || SESSION.socNom || SESSION.name || '').trim(),
    siret: (moi.soc_siret || '').trim(), adresse: (moi.soc_adresse || '').trim(),
    tva: (moi.soc_tva || '').trim(), tvaApplicable: String(moi.soc_tvaapp || '').toLowerCase() === 'oui',
    iban: (moi.soc_iban || '').trim(), tel: (moi.tel || '').trim(), email: (moi.email || SESSION.email || '').trim()
  };
}

// ═══════════════════════════════════════════════════════════════════════════
//  CÔTÉ ADMIN — cases à cocher dans la fiche chauffeur
// ═══════════════════════════════════════════════════════════════════════════
function gAdminBloc() {
  let bloc = document.getElementById('g-admin-opts');
  if (bloc) return bloc;
  const pro = document.getElementById('ch-gerant-pro');
  const apres = pro ? pro.closest('label') : null;
  if (!apres) return null;
  bloc = document.createElement('div');
  bloc.id = 'g-admin-opts';
  bloc.style.cssText = 'margin-top:10px;padding:12px;background:#faf5ff;border:1px solid #d8b4fe;border-radius:var(--r-sm)';
  bloc.innerHTML = '<div style="font-size:13px;font-weight:800;color:#6b21a8;margin-bottom:2px">🔒 Espace privé du gérant</div>'
    + '<div style="font-size:11px;color:#7e22ce;margin-bottom:8px">Chaque option s\'active séparément. Seul un administrateur peut les modifier. Les données créées par le gérant dans cet espace (clients, tarifs, prix, factures, messages) ne sont visibles que par lui.</div>'
    + G_OPTIONS.map(function(o){
        return '<label style="display:flex;align-items:flex-start;gap:10px;padding:8px 4px;cursor:pointer;border-top:1px solid #ede9fe">'
          + '<input type="checkbox" id="ch-gopt-' + o.k + '" style="width:18px;height:18px;margin-top:2px;cursor:pointer;accent-color:' + o.coul + '">'
          + '<div><div style="font-size:13px;font-weight:700;color:' + o.coul + '">' + o.ico + ' ' + o.label + '</div>'
          + '<div style="font-size:11px;color:#6b7280">' + o.desc + '</div></div></label>';
      }).join('')
    + '<div id="g-admin-opts-info" style="font-size:11px;color:#b45309;margin-top:6px"></div>';
  apres.insertAdjacentElement('afterend', bloc);
  return bloc;
}
// À l'ouverture de la fiche : lit les options actuelles sur le serveur.
async function gAdminOptsOuvrir(chauffeurId) {
  const bloc = gAdminBloc(); if (!bloc) return;
  const estAdmin = !!(SESSION && SESSION.role === 'admin');
  const info = document.getElementById('g-admin-opts-info');
  G_OPTIONS.forEach(function(o){ const cb = document.getElementById('ch-gopt-' + o.k); if (cb) { cb.checked = false; cb.disabled = true; } });
  bloc.dataset.chId = chauffeurId || ''; bloc.dataset.pret = '0';
  if (info) info.textContent = '';
  if (!estAdmin) { if (info) info.textContent = 'Réservé à l\'administrateur.'; return; }
  const c = chauffeurId ? (D.chauffeurs || []).find(function(x){ return x._id === chauffeurId; }) : null;
  if (!c || !c.uid) {
    G_OPTIONS.forEach(function(o){ const cb = document.getElementById('ch-gopt-' + o.k); if (cb) cb.disabled = false; });
    bloc.dataset.pret = '1';
    if (info) info.textContent = c ? 'ℹ️ Ce chauffeur ne s\'est pas encore connecté : les options seront appliquées après sa première connexion (rouvrez sa fiche et enregistrez).' : '';
    return;
  }
  try {
    const o = await gRest('GET', 'gerant_options/' + c.uid);
    if (bloc.dataset.chId !== (chauffeurId || '')) return;   // la fiche a changé entre-temps
    G_OPTIONS.forEach(function(x){ const cb = document.getElementById('ch-gopt-' + x.k); if (cb) { cb.checked = !!(o && o[x.k] === true); cb.disabled = false; } });
    bloc.dataset.pret = '1';
  } catch(e) {
    if (info) info.textContent = '⚠️ Options illisibles (règles de sécurité Firebase pas encore à jour ?). Elles ne seront pas modifiées.';
  }
}
function gAdminOptsLire() {
  const bloc = document.getElementById('g-admin-opts');
  if (!bloc || bloc.dataset.pret !== '1') return null;      // non chargé → on ne touche à rien
  const o = {};
  G_OPTIONS.forEach(function(x){ const cb = document.getElementById('ch-gopt-' + x.k); o[x.k] = !!(cb && cb.checked); });
  return o;
}
// À l'enregistrement de la fiche (admin uniquement).
async function gAdminOptsEnregistrer(chauffeurId, data, saisie) {
  if (!saisie || !(SESSION && SESSION.role === 'admin')) return;
  const exist = chauffeurId ? (D.chauffeurs || []).find(function(x){ return x._id === chauffeurId; }) : null;
  const uid = (data && data.uid) || (exist && exist.uid) || '';
  const uneCochee = G_OPTIONS.some(function(x){ return saisie[x.k]; });
  if (!uid) { if (uneCochee) showToast('ℹ️ Options gérant : à réenregistrer après la 1re connexion du chauffeur', 'info'); return; }
  try {
    if (!(data && data.gerant === true) || !uneCochee) {
      await gRest('DELETE', 'gerant_options/' + uid);
      if (uneCochee) showToast('ℹ️ Options privées ignorées : cochez d\'abord « Gérant de la société »', 'info');
    } else {
      await gRest('PUT', 'gerant_options/' + uid, Object.assign({}, saisie, {
        soc: String((data && data.soc_nom) || '').trim(),
        chauffeurId: chauffeurId || '',
        par: SESSION.name || 'admin', updatedAt: new Date().toISOString()
      }));
    }
  } catch(e) {
    showToast('⚠️ Options gérant non enregistrées (règles Firebase à mettre à jour ?)', true);
  }
}
// Stripe : afficher l'abonnement à l'ouverture, l'aligner après enregistrement.
const _gAdminOptsOuvrirBase = gAdminOptsOuvrir, _gAdminOptsEnregistrerBase = gAdminOptsEnregistrer;
gAdminOptsOuvrir = async function(chauffeurId) {
  await _gAdminOptsOuvrirBase(chauffeurId);
  try { const c = chauffeurId ? (D.chauffeurs || []).find(function(x){ return x._id === chauffeurId; }) : null; await gabAdminAfficher(c && c.uid ? c.uid : ''); } catch(e) {}
};
gAdminOptsEnregistrer = async function(chauffeurId, data, saisie) {
  await _gAdminOptsEnregistrerBase(chauffeurId, data, saisie);
  try { const uid = (data && data.uid) || ((D.chauffeurs || []).find(function(x){ return x._id === chauffeurId; }) || {}).uid; if (uid) gabSync(uid); } catch(e) {}
};
window.gAdminOptsOuvrir = gAdminOptsOuvrir; window.gAdminOptsLire = gAdminOptsLire; window.gAdminOptsEnregistrer = gAdminOptsEnregistrer;

// ═══════════════════════════════════════════════════════════════════════════
//  MODULE 1 — MON DISPATCH (agenda privé)
// ═══════════════════════════════════════════════════════════════════════════
const GA = { jour: gJourStr(new Date()), liste: [], sel: {}, filtre: 'jour', timer: null };

function gaStatut(c) {
  const s = c.statut;
  if (G_MORTS.indexOf(s) >= 0) return { bg:'#9ca3af', lab:'Annulé' };
  if (G_FINIS.indexOf(s) >= 0) return { bg:'#15803d', lab:'Terminé' };
  if (['en_route','sur_place','onboard','depose'].indexOf(s) >= 0) return { bg:'#2563eb', lab:'En cours' };
  if (['offre_ouverte','offre_prioritaire','offre_en_cours'].indexOf(s) >= 0 && !c.chauffeur)
    return { bg:'#d97706', lab: s === 'offre_prioritaire' ? '⭐ Proposé aux prioritaires' : '🙋 Proposé au réseau' };
  if (!c.chauffeur) return { bg:'#b45309', lab:'À attribuer' };
  return { bg:'#7c5cc4', lab: s === 'acceptee' ? 'Accepté' : 'Attribué' };
}
function gaActif(c) { return G_MORTS.indexOf(c.statut) < 0 && G_FINIS.indexOf(c.statut) < 0; }
function gaSansChauffeur(c) { return gaActif(c) && !c.chauffeur; }
function gaNomPassager(c) {
  const p = (c.passagers && c.passagers[0]) || null;
  const n = p ? ((p.prenom||'') + ' ' + (p.nom||'')).trim() : '';
  return n || c.client || '';
}

window.renderGerantAgenda = async function(silencieux) {
  const root = document.getElementById('ga-root'); if (!root) return;
  if (!gOpt('agenda')) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Option non activée par l\'administrateur.</div>'; return; }
  if (!silencieux && !GA.liste.length) root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>';
  try { GA.liste = await gMesTransferts(); } catch(e) { GA.liste = GA.liste || []; }
  gaDessiner();
  clearTimeout(GA.timer);
  GA.timer = setTimeout(function(){
    const pg = document.getElementById('page-gerant-agenda');
    if (pg && pg.classList.contains('on') && !document.querySelector('.g-sheet')) window.renderGerantAgenda(true);
  }, document.hidden ? 60000 : 15000);   // suivi des transferts : rafraîchi toutes les 15 s quand l'écran est affiché
};

function gaDessiner() {
  const root = document.getElementById('ga-root'); if (!root) return;
  const auj = gJourStr(new Date());
  const dSel = new Date(GA.jour + 'T12:00:00');
  const parJour = {};
  GA.liste.forEach(function(c){ const j = (c.datetime||'').slice(0,10); if (j) (parJour[j] = parJour[j] || []).push(c); });
  const aAttr = GA.liste.filter(function(c){ return gaSansChauffeur(c) && (c.datetime||'').slice(0,10) >= auj; });
  const duJour = (GA.filtre === 'attribuer' ? aAttr : (parJour[GA.jour] || []))
    .slice().sort(function(a,b){ return String(a.datetime||'').localeCompare(String(b.datetime||'')); });

  // Bandeau des 7 jours (jour choisi au centre)
  let bande = '';
  for (let i = -3; i <= 3; i++) {
    const d = new Date(dSel); d.setDate(d.getDate() + i);
    const js = gJourStr(d), nb = (parJour[js] || []).filter(function(c){ return G_MORTS.indexOf(c.statut) < 0; }).length;
    const on = (js === GA.jour && GA.filtre === 'jour');
    let pts = ''; for (let k = 0; k < Math.min(4, nb); k++) pts += '<span style="width:6px;height:6px;border-radius:50%;background:' + (on ? '#fff' : 'var(--gold)') + ';display:inline-block;margin:0 1px"></span>';
    bande += '<button onclick="gaAller(\'' + js + '\')" style="flex:1;min-width:0;border:none;border-radius:10px;padding:8px 2px;cursor:pointer;font-family:inherit;background:' + (on ? 'var(--gold)' : (js === auj ? 'var(--card2)' : 'transparent')) + ';color:' + (on ? '#fff' : 'var(--white)') + '">'
      + '<div style="font-size:11px;opacity:0.8">' + 'DLMMJVS'.charAt(d.getDay()) + '</div>'
      + '<div style="font-size:18px;font-weight:800">' + d.getDate() + '</div>'
      + '<div style="height:8px;line-height:8px">' + pts + '</div></button>';
  }

  const selIds = Object.keys(GA.sel).filter(function(id){ return GA.sel[id] && duJour.some(function(c){ return c._id === id; }); });
  const titre = GA.filtre === 'attribuer' ? 'À attribuer (à venir)' : dSel.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  let h = gBandeauPrive('Espace privé — ces transferts, leurs prix et leurs clients ne sont visibles que par vous.')
    + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">'
    +   '<button onclick="gaDecaler(-1)" class="btn btn-ghost btn-sm" aria-label="Jour précédent">‹</button>'
    +   '<div style="flex:1;font-size:17px;font-weight:800;color:var(--white);text-transform:capitalize;min-width:0">' + E(titre) + '</div>'
    +   '<button onclick="gaDecaler(1)" class="btn btn-ghost btn-sm" aria-label="Jour suivant">›</button>'
    +   '<button onclick="gaAller(\'' + auj + '\')" class="btn btn-ghost btn-sm">Aujourd\'hui</button>'
    + '</div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px">'
    +   '<button onclick="gp(\'gerant-nouveau\')" class="btn btn-p"><i class="fas fa-plus"></i> Nouveau transfert</button>'
    +   '<button onclick="gaFiltre()" class="btn btn-ghost btn-sm" style="' + (GA.filtre === 'attribuer' ? 'border-color:var(--gold);color:var(--gold)' : '') + '"><i class="fas fa-user-slash"></i> À attribuer <span style="background:#dc2626;color:#fff;border-radius:10px;padding:1px 8px;font-size:11px;font-weight:800;margin-left:4px">' + aAttr.length + '</span></button>'
    +   '<button onclick="gxOuvrir()" class="btn btn-ghost btn-sm" title="Importer / exporter un fichier Excel"><i class="fas fa-file-excel" style="color:#16a34a"></i> Excel</button>'
    +   '<button onclick="renderGerantAgenda()" class="btn btn-ghost btn-sm" aria-label="Actualiser"><i class="fas fa-sync-alt"></i></button>'
    +   '<span style="font-size:12px;color:var(--muted)">' + duJour.length + ' transfert' + (duJour.length > 1 ? 's' : '') + '</span>'
    + '</div>'
    + '<div style="display:flex;gap:2px;margin-bottom:12px">' + bande + '</div>';

  if (duJour.length) {
    h += '<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);margin:4px 0 10px;cursor:pointer">'
      + '<input type="checkbox" onchange="gaToutCocher(this.checked)"' + (selIds.length && selIds.length === duJour.length ? ' checked' : '') + ' style="width:18px;height:18px"> Tout sélectionner</label>';
  }
  if (selIds.length) {
    h += '<div style="background:var(--card);border:1px solid var(--gold);border-radius:12px;padding:10px;margin-bottom:12px">'
      + '<div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:8px">' + selIds.length + ' transfert(s) sélectionné(s)</div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
      +   '<button onclick="gaLot(\'tous\')" class="btn btn-b btn-sm">🙋 Proposer à tous</button>'
      +   '<button onclick="gaLot(\'prio\')" class="btn btn-ghost btn-sm">⭐ Prioritaires</button>'
      +   '<button onclick="gaLot(\'annuler\')" class="btn btn-ghost btn-sm" style="color:#dc2626">🗑 Annuler</button>'
      + '</div></div>';
  }

  if (!duJour.length) {
    h += '<div style="padding:34px 16px;text-align:center;color:var(--muted);font-size:14px;background:var(--card);border-radius:12px">'
      + (GA.filtre === 'attribuer' ? 'Aucun transfert en attente de chauffeur. 👌' : 'Aucun transfert ce jour-là.') + '</div>';
  } else {
    h += duJour.map(function(c){
      // Carte IDENTIQUE à celle du dispatch MOBILEA : couleur par client, case blanche 28px, bouton 🔗 en haut à droite.
      // 17/12/2026 (demande de Mustafa) : 2 lignes au lieu de 3, comme le Dispatch MOBILEA — véhicule, client,
      // chauffeur (ou statut), suivi et ⚡ sur la même ligne.
      const st = gaStatut(c);
      const color = gCoulCourse(c), txt = texteLisible(color), bgC = badgeContraste(color);
      const heure = (c.datetime||'').slice(11,16) || '—';
      const jourC = GA.filtre === 'attribuer' ? (new Date(c.datetime).toLocaleDateString('fr-FR', { day:'numeric', month:'short' }) + ' ') : '';
      const terms = c.terminaux ? String(c.terminaux).replace(/CDG/g,'') : '';
      const trajet = raccourcirLieu(c.depart || c.lieu || '?') + ' / ' + raccourcirLieu(c.arrivee || '?') + (terms ? ' / ' + terms : '');
      const quiPaie = (gaPayeCarte(c) ? '💳 Payé · ' : '') + ((c.source === 'client_gerant' && c.statut === 'nouvelle') ? '🙋 Demande · ' : '') + ((c._priv && c._priv.clientNom) ? c._priv.clientNom : (c.client || gaNomPassager(c)));
      const pax = Math.max((c.passagers && c.passagers.length) || 0, parseInt(c.pax) || 1);
      const special = (!gaActif(c) || (!c.chauffeur && st.lab !== 'À attribuer')) ? st.lab : '';
      const ligne3 = c.chauffeur ? ('<span style="font-weight:600" title="' + E(c.chauffeur) + '">' + E(c.chauffeur) + '</span>' + (special ? ' <span style="opacity:0.8">· ' + E(special) + '</span>' : ''))
        : ('<em style="opacity:0.75;font-weight:500">' + E(special || 'À assigner') + '</em>');
      const bt = 'background:' + bgC + ';border:none;border-radius:8px;padding:5px 8px;color:' + txt + ';font-size:12px;font-weight:700;cursor:pointer;line-height:1';
      // Suivi en temps réel (même pastille que le dispatch MOBILEA)
      const suivi = agendaSuiviBadge(c), eteint = ['annulee','noshow'].indexOf(c.statut) >= 0;
      return '<div style="position:relative;margin-bottom:8px">'
        + '<input type="checkbox" class="ga-chk" data-id="' + c._id + '"' + (GA.sel[c._id] ? ' checked' : '') + ' onchange="gaCocher(\'' + c._id + '\',this.checked)" onclick="event.stopPropagation()" style="position:absolute;left:12px;top:10px;width:28px;height:28px;cursor:pointer;z-index:2;accent-color:' + txt + '">'
        + '<div onclick="gaDetail(\'' + c._id + '\')" style="background:' + color + ';border-radius:12px;padding:10px 14px 10px 12px;cursor:pointer;color:' + txt + ';position:relative;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,0.08)' + (eteint ? ';opacity:0.55;filter:saturate(0.4)' : '') + '">'
        +   '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;padding-left:44px;padding-right:50px;min-width:0;min-height:28px">'
        +     '<span style="font-size:16px;font-weight:800;letter-spacing:-0.3px;line-height:1.2;flex-shrink:0">' + E(jourC + heure) + '</span>'
        +     '<span style="font-size:16px;font-weight:700;line-height:1.2;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="' + E(trajet) + '">' + E(trajet) + '</span>'
        +   '</div>'
        +   '<div class="ga-l2" style="font-size:13px;line-height:1.3;display:flex;align-items:center;gap:8px;min-width:0;margin-right:-6px">'
        +     '<span style="flex-shrink:0;display:inline-block;background:' + bgC + ';border-radius:5px;padding:2px 8px;font-weight:800;font-size:11.5px;white-space:nowrap">' + gVehNom(c.vehicule) + ' · ' + pax + ' pax</span>'
        +     '<span class="ga-l2-cl" style="flex:1000 1 0px;min-width:0;max-width:-webkit-max-content;max-width:max-content;font-size:12px;opacity:0.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="' + E(quiPaie) + '">' + E(quiPaie) + '</span>'
        +     '<span class="ga-l2-ch" style="flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (suivi ? (c.chauffeur ? '<span style="font-weight:600" title="' + E(c.chauffeur) + '">' + E(c.chauffeur) + '</span>' : '<em style="opacity:0.75;font-weight:500;padding-right:2px">À assigner</em>') : ligne3) + '</span>'
        +     '<span style="flex:1 1 0px;min-width:0;margin-left:-8px"></span>'
        +     suivi
        +     (gaSansChauffeur(c) ? '<button onclick="event.stopPropagation();gaAttribuer(\'' + c._id + '\')" title="Attribuer" style="flex-shrink:0;' + bt + '">⚡</button>' : '')
        +   '</div>'
        +   '<div style="position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:4px;align-items:flex-end">'
        +     '<button onclick="event.stopPropagation();gaLien(\'' + c._id + '\')" title="Lien chauffeur externe" style="' + bt + '">🔗</button>'
        +   '</div>'
        + '</div></div>';
    }).join('');
  }
  root.innerHTML = h;
  gaL2Ajuster(root);
}
function gaL2Ajuster(root) {
  try { (root || document).querySelectorAll('.ga-l2-cl').forEach(function(e){ if (e.clientWidth < 26 && e.scrollWidth > e.clientWidth + 1) e.style.display = 'none'; }); } catch (e) {}
}
window.gaAller = function(j) { GA.jour = j; GA.filtre = 'jour'; GA.sel = {}; gaDessiner(); };
window.gaDecaler = function(n) { const d = new Date(GA.jour + 'T12:00:00'); d.setDate(d.getDate() + n); window.gaAller(gJourStr(d)); };
window.gaFiltre = function() { GA.filtre = (GA.filtre === 'attribuer' ? 'jour' : 'attribuer'); GA.sel = {}; gaDessiner(); };
window.gaCocher = function(id, on) { GA.sel[id] = !!on; gaDessiner(); };
window.gaToutCocher = function(on) { document.querySelectorAll('.ga-chk').forEach(function(cb){ GA.sel[cb.dataset.id] = !!on; }); gaDessiner(); };

function gaTrouver(id) { return GA.liste.find(function(c){ return c._id === id; }); }

// Proposition au réseau MOBILEA (tous ou prioritaires) — un ou plusieurs transferts.
async function gaProposerIds(ids, mode) {
  const ok = [];
  for (const id of ids) {
    const c = gaTrouver(id);
    if (!c || !gaActif(c)) continue;
    if (['en_route','sur_place','onboard','depose'].indexOf(c.statut) >= 0) continue;   // course déjà commencée
    try {
      await fbUpdate('courses', id, {
        statut: mode === 'prio' ? 'offre_prioritaire' : 'offre_ouverte',
        chauffeur:'', chauffeurUid:null, chauffeurId:null, chauffeurTel:null,
        accepteePar:null, accepteeLe:null, acceptedAt:null, autoDispatched:null,
        offerCandidateIds:null, offerIndex:null, offerChauffeurId:null, offerExpiresAt:null, offerAttempts:null, autoDispatchDone:null,
        rappel_15_env:null, rappel_30_env:null, rappel_60_env:null, rappel_120_env:null, rappelEnvoye:null, rappel30Envoye:null,
        ouvertePar: SESSION.name, ouverteLe: new Date().toISOString(), updatedAt: new Date().toISOString()
      });
      ok.push(c);
    } catch(e) {}
  }
  if (ok.length) {
    try {
      if (mode === 'prio' && !(D.chauffeurs && D.chauffeurs.length > 1)) { try { D.chauffeurs = await fbGet('chauffeurs') || D.chauffeurs; } catch(e) {} }
      await notifierOffreChauffeurs(ok, mode === 'prio' ? 'prio' : 'tous');
    } catch(e) {}
  }
  try { fbInvalidate('courses'); } catch(e) {}
  return ok.length;
}
window.gaLot = async function(action) {
  const ids = Object.keys(GA.sel).filter(function(id){ return GA.sel[id]; });
  if (!ids.length) { showToast('Aucun transfert sélectionné', true); return; }
  if (action === 'annuler') {
    if (!confirm('Annuler ' + ids.length + ' transfert(s) ?')) return;
    let n = 0;
    for (const id of ids) { const c = gaTrouver(id); if (!c || !gaActif(c)) continue;
      try { await fbUpdate('courses', id, { statut:'annulee', annuleePar:SESSION.name, annuleeLe:new Date().toISOString() }); n++; } catch(e) {} }
    gJT(n + ' transfert(s) annulé(s)');
  } else {
    const avecCh = ids.filter(function(id){ const c = gaTrouver(id); return c && c.chauffeur; }).length;
    if (!confirm('Proposer ' + ids.length + ' transfert(s) ' + (action === 'prio' ? 'aux chauffeurs prioritaires ⭐' : 'à tout le réseau') + ' ?' + (avecCh ? '\n\n⚠️ ' + avecCh + ' ont déjà un chauffeur : il sera retiré.' : ''))) return;
    showToast('Envoi…', 'info');
    const n = await gaProposerIds(ids, action);
    gJT('✅ ' + n + ' transfert(s) proposé(s)');
  }
  GA.sel = {};
  window.renderGerantAgenda(true);
};

// Fiche d'un transfert + actions
// c56 : suivi horaire d'un transfert pour le gérant (mêmes étapes que l'historique de l'admin).
function gaSuiviEtapes(c) {
  let e = []; try { e = histoSuiviEtapes(c) || []; } catch (x) { e = []; }
  return e.filter(function(s){ return s && s.t; }).sort(function(a, b){ return a.t - b.t; });
}
function gaSuiviHeure(t, avecJour) {
  const d = new Date(t);
  return (avecJour ? d.toLocaleDateString('fr-FR', { day:'numeric', month:'short' }) + ' ' : '') + d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
}
function gaSuiviMin(c, a, b) {
  const ta = Date.parse(c[a] || ''), tb = Date.parse(c[b] || '');
  if (isNaN(ta) || isNaN(tb) || tb < ta) return null;
  return Math.round((tb - ta) / 60000);
}
function gaSuiviBloc(c) {
  const e = gaSuiviEtapes(c);
  if (!e.length) return '';
  const jours = {}; e.forEach(function(s){ jours[new Date(s.t).toDateString()] = 1; });
  const multi = Object.keys(jours).length > 1;
  const att = gaSuiviMin(c, 'heureSurPlace', 'heureOnboard'), trajet = gaSuiviMin(c, 'heureOnboard', 'heureDepose');
  return '<div id="ga-suivi" style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:10px 12px;margin:12px 0">'
    + '<div style="font-size:11px;font-weight:800;color:#0369a1;margin-bottom:6px">⏱️ SUIVI DU TRANSFERT</div>'
    + e.map(function(s){ return '<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:13.5px"><span>' + s.ico + ' ' + E(s.text) + '</span><b style="flex-shrink:0">' + E(gaSuiviHeure(s.t, multi)) + '</b></div>'; }).join('')
    + ((att != null || trajet != null) ? '<div style="border-top:1px solid #bae6fd;margin-top:6px;padding-top:6px;font-size:12.5px;color:#0c4a6e">'
        + (att != null ? 'Attente sur place : <b>' + att + ' min</b>' : '') + (att != null && trajet != null ? ' · ' : '') + (trajet != null ? 'Trajet : <b>' + trajet + ' min</b>' : '') + '</div>' : '')
    + '</div>';
}
// Ligne courte pour les listes : 🚗 10:02 · 📍 10:20 · 🧳 10:31 · 🏁 11:05
function gaSuiviLigne(c) {
  const P = [['heureEnRoute', '🚗'], ['heureSurPlace', '📍'], ['heureOnboard', '🧳'], ['heureDepose', '🏁']];
  const o = P.map(function(p){ const t = Date.parse(c[p[0]] || ''); return isNaN(t) ? '' : p[1] + ' ' + gaSuiviHeure(t, false); }).filter(Boolean);
  return o.join(' · ');
}
window.gaSuiviBloc = gaSuiviBloc; window.gaSuiviLigne = gaSuiviLigne;
// c74 (31/12/2026) : transfert payé par carte par le client (inscrit par le service de paiement) ; pourboire par carte.
function gaPayeCarte(c) { return !!c && ['paye', 'payé', 'en_ligne'].indexOf(c.paiement_statut) >= 0; }
function gaPayeTexte(c) {
  const m = parseFloat(c && c.payeMontant) || 0;
  let le = ''; try { if (c.payeLe) le = ' · le ' + new Date(c.payeLe).toLocaleDateString('fr-FR', { day:'numeric', month:'short' }); } catch (e) {}
  return '💳 Payé par carte' + (m > 0 ? ' — ' + gEur(m) : '') + le;
}
function gaPourboireTexte(c) {
  const b = parseFloat(c && c.pourboireCarte) || 0; if (!(b > 0)) return '';
  const n = parseFloat(c.pourboireNet) || 0;
  return '💛 ' + gEur(b) + (n > 0 ? ' — net ' + gEur(n) + ' pour le chauffeur (frais de carte déduits)' : '');
}
window.gaDetail = function(id) {
  const c = gaTrouver(id); if (!c) return;
  const st = gaStatut(c), actif = gaActif(c);
  const p = c._priv || {};
  const prixCl = parseFloat(p.prix != null ? p.prix : c.prix) || 0, prixCh = parseFloat(c.prixChauffeur) || 0;
  const pass = (c.passagers && c.passagers[0]) || {};
  const tel = pass.tel || c.tel || '';
  const ligne = function(a, b){ return b ? '<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #f1f3f5;font-size:14px"><span style="color:#6b7280;flex-shrink:0">' + a + '</span><span style="font-weight:600;text-align:right;word-break:break-word">' + b + '</span></div>' : ''; };
  let h = '<div style="display:inline-block;background:' + st.bg + ';color:#fff;border-radius:8px;padding:4px 10px;font-size:12px;font-weight:700;margin-bottom:8px">' + E(st.lab) + '</div>'
    + (c.source === 'client_gerant' ? '<div data-ga-demande="1" style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:8px 10px;font-size:13px;margin-bottom:8px">🙋 Demande faite par <b>' + E(c.createdBy || p.clientNom || 'votre client') + '</b> depuis son espace client' + (c.statut === 'nouvelle' ? ' — fixez le prix avec « Modifier », puis attribuez un chauffeur.' : '.') + '</div>' : '')
    + ligne('Date', c.datetime ? E(new Date(c.datetime).toLocaleString('fr-FR', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })) : '')
    + ligne('Départ', E(c.depart || c.lieu || ''))
    + ligne('Arrivée', E(c.arrivee || ''))
    + ligne('Véhicule', gVehNom(c.vehicule) + ' · ' + (c.pax||1) + ' pax' + (c.bags ? ' · ' + c.bags + ' bag.' : ''))
    + ligne('Passager', E(gaNomPassager(c)))
    + ligne('Téléphone', tel ? '<a href="tel:' + E(String(tel).replace(/\s/g,'')) + '" style="color:#1a73e8;text-decoration:none">' + E(tel) + '</a>' : '')
    + ligne('Vol', E(c.vol || pass.vol || ''))
    + ligne('Chauffeur', c.chauffeur ? E(c.chauffeur) + (c.chauffeurTel ? ' · <a href="tel:' + E(String(c.chauffeurTel).replace(/\s/g,'')) + '" style="color:#1a73e8;text-decoration:none">' + E(c.chauffeurTel) + '</a>' : '') : '')
    + ligne('Paiement', gaPayeCarte(c) ? gaPayeTexte(c) : (estPaiementABord(c) ? '💵 À bord' : '🧾 En compte'))
    + ligne('Pourboire par carte', gaPourboireTexte(c))
    + ligne('🌱 CO₂', (function(){ try { const r = co2Course(c, (window._gerantCache || {}).mesVehicules); return (r && r.kg != null) ? co2Fmt(r.kg) + ' CO₂e · ' + String(r.km).replace('.', ',') + ' km à bord' + (r.source === 'estime' ? ' (estimé)' : '') : ''; } catch(e) { return ''; } })())
    + ligne('Notes', E(c.notes || ''))
    + gaSuiviBloc(c)
    + '<div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:10px 12px;margin:12px 0">'
    +   '<div style="font-size:11px;font-weight:800;color:#7e22ce;margin-bottom:4px">🔒 PRIVÉ — visible par vous seul</div>'
    +   (p.st ? ligne('Sous-traitant', '🤝 ' + E(p.st.nom || '')) : '')
    +   ligne('Client facturé', E(p.clientNom || '—'))
    +   ligne('Prix client TTC', gEur(prixCl))
    +   ligne(p.st ? 'Payé au sous-traitant' : 'Prix chauffeur', gEur(prixCh))
    +   ligne('Marge', '<span style="color:' + ((prixCl - prixCh) >= 0 ? '#15803d' : '#dc2626') + '">' + gEur(prixCl - prixCh) + '</span>')
    +   ligne('Facture', p.factureRef ? E(p.factureRef) : '')
    +   (function(){ const w = gtfAttenteCourse(c, p.clientId); if (!w || (!w.client && !w.chauffeur)) return '';
          return ligne('⏱️ Attente', w.waitMin + ' min (' + ({ standard:'adresse', gare:'gare', aeroport:'aéroport' }[w.type]) + ') → client +' + gEur(w.client) + ', chauffeur +' + gEur(w.chauffeur))
            + (p.factureRef ? '' : '<button onclick="gtfAjouterAttente(\'' + id + '\',' + (w.client || 0) + ',' + (w.chauffeur || 0) + ')" style="width:100%;margin-top:6px;background:#7e22ce;color:#fff;border:none;border-radius:8px;padding:8px;font-weight:700;cursor:pointer">⏱️ Ajouter l\'attente aux prix</button>'); })()
    + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
  const enCours = ['en_route','sur_place','onboard','depose'].indexOf(c.statut) >= 0;
  if (actif && !enCours) {
    h += gBtn('👤 Attribuer', 'gaAttribuer(\'' + id + '\')', '#7c3aed')
      + gBtn('🙋 Proposer à tous', 'gaProposerUn(\'' + id + '\',\'tous\')', '#d97706')
      + gBtn('⭐ Prioritaires', 'gaProposerUn(\'' + id + '\',\'prio\')', '#b45309')
      + gBtn('✏️ Modifier', 'gaModifier(\'' + id + '\')', '#2563eb')
      + gBtn('📄 Dupliquer', 'gaDupliquer(\'' + id + '\')', '#0891b2')
      + gBtn(p.st ? '🔗 Lien sous-traitant' : '🔗 Lien externe', 'gaLien(\'' + id + '\')', '#475569')
      + gBtn('📲 Suivi passager', 'gaSuivi(\'' + id + '\')', '#0f766e')
      + gBtn('🗑 Annuler', 'gaAnnuler(\'' + id + '\')', '#dc2626');
  } else if (actif) {
    h += gBtn('✏️ Modifier', 'gaModifier(\'' + id + '\')', '#2563eb') + gBtn('📄 Dupliquer', 'gaDupliquer(\'' + id + '\')', '#0891b2') + gBtn('📲 Suivi passager', 'gaSuivi(\'' + id + '\')', '#0f766e');
  } else {
    h += gBtn('✏️ Prix / client', 'gaModifier(\'' + id + '\')', '#2563eb') + gBtn('📄 Dupliquer', 'gaDupliquer(\'' + id + '\')', '#0891b2');
    if (G_MORTS.indexOf(c.statut) >= 0) h += gBtn('🗑 Supprimer', 'gaSupprimer(\'' + id + '\')', '#dc2626');
  }
  h += '</div>';
  gSheet('ga-sheet', 'Transfert', h);
  // Demande d'un client encore sans prix : le prix que son application lui a affiché (mes tarifs).
  if (c.source === 'client_gerant' && !(prixCl > 0)) {
    gaPrixDemande(c).then(function(r){
      if (!r) return;
      const s = document.getElementById('ga-sheet'), b = s ? s.querySelector('[data-ga-demande]') : null;
      if (!b || b.querySelector('[data-ga-prix-vu]')) return;
      const d = document.createElement('div'); d.setAttribute('data-ga-prix-vu', '1');
      d.style.cssText = 'margin-top:6px;font-weight:700';
      d.textContent = '💶 Prix affiché à votre client (vos tarifs) : ' + String(r.client).replace('.', ',') + ' €' + (r.majo ? ' — ' + r.majo : '');
      b.appendChild(d);
    }).catch(function(){});
  }
};

window.gaProposerUn = async function(id, mode) {
  const c = gaTrouver(id); if (!c) return;
  if (!confirm((mode === 'prio' ? 'Proposer ce transfert aux chauffeurs prioritaires ⭐ ?' : 'Proposer ce transfert à tout le réseau ?') + (c.chauffeur ? '\n\n⚠️ Le chauffeur actuel (' + c.chauffeur + ') sera retiré.' : ''))) return;
  const n = await gaProposerIds([id], mode);
  gSheetFermer('ga-sheet');
  showToast(n ? '✅ Transfert proposé' : 'Impossible de proposer ce transfert', !n); if (n) gJournal('Transfert proposé', id);
  window.renderGerantAgenda(true);
};
window.gaAnnuler = async function(id) {
  if (!confirm('Annuler ce transfert ?')) return;
  try {
    const c = gaTrouver(id);
    await fbUpdate('courses', id, { statut:'annulee', annuleePar:SESSION.name, annuleeLe:new Date().toISOString() });
    if (c && c.chauffeurId) { try { await sendPushNotification('❌ Transfert annulé', (c.depart||'') + ' → ' + (c.arrivee||''), null, [c.chauffeurId]); } catch(e) {} }
    gSheetFermer('ga-sheet'); gJT('Transfert annulé', (typeof id === 'string') ? id : '');
  } catch(e) { showToast('Erreur lors de l\'annulation', true); }
  window.renderGerantAgenda(true);
};
window.gaSupprimer = async function(id) {
  if (!confirm('Supprimer définitivement ce transfert annulé ?')) return;
  try {
    await fbDelete('courses', id);
    try { const pv = GP.priv[id]; if (pv && pv.clientId && typeof gcClientAAcces === 'function' && gcClientAAcces(pv.clientId)) await gRest('DELETE', 'gclient_prix/' + gcCle(pv.clientId) + '/' + id); } catch(e) {}
    try { await gRest('DELETE', gpChemin('courses_priv/' + id)); delete GP.priv[id]; } catch(e) {}
    gSheetFermer('ga-sheet'); gJT('Transfert supprimé', (typeof id === 'string') ? id : '');
  } catch(e) { showToast('Suppression impossible', true); }
  window.renderGerantAgenda(true);
};
window.gaLien = async function(id) {
  const c = gaTrouver(id); if (!c) return;
  // genererLienExterne cherche le transfert dans D.courses : on l'y place.
  try { if (!(D.courses || []).some(function(x){ return x._id === id; })) (D.courses = D.courses || []).push(c); } catch(e) {}
  gSheetFermer('ga-sheet');
  try { await genererLienExterne(id); } catch(e) { showToast('Lien indisponible', true); }
};

// Attribution à un chauffeur (les miens d'abord, puis recherche dans le réseau)
window.gaAttribuer = async function(id) {
  const c = gaTrouver(id); if (!c) return;
  let tous = [];
  try { tous = await fbGet('chauffeurs') || []; } catch(e) {}
  tous = tous.filter(function(ch){ return !ch.archived && !ch.blocked; });
  const soc = (SESSION.socNom || '').trim();
  let sts = [];
  if (gOpt('soustraitants')) { try { await gpCharger(); sts = (GP.partenaires || []).slice(); } catch(e) {} }
  window._gaCh = {
    id: id,
    miens: tous.filter(function(ch){ return soc && (ch.soc_nom||'').trim() === soc; }),
    reseau: tous.filter(function(ch){ return !(soc && (ch.soc_nom||'').trim() === soc); }),
    sts: sts
  };
  gSheet('ga-sheet', 'Attribuer à un chauffeur',
    '<input type="text" id="ga-ch-q" placeholder="🔎 Rechercher (nom, téléphone)…" oninput="gaAttribuerListe()" style="' + G_IN + '">'
    + '<div id="ga-ch-liste" style="margin-top:10px"></div>');
  window.gaAttribuerListe();
};
window.gaAttribuerListe = function() {
  const box = document.getElementById('ga-ch-liste'); if (!box || !window._gaCh) return;
  const q = gNorm(gVal('ga-ch-q'));
  const f = function(l){ return l.filter(function(ch){ return !q || gNorm((ch.prenom||'') + ' ' + (ch.nom||'') + ' ' + (ch.tel||'')).indexOf(q) >= 0; })
    .sort(function(a,b){ return String(a.prenom||'').localeCompare(String(b.prenom||''), 'fr'); }); };
  const rang = function(ch){
    const nom = ((ch.prenom||'') + ' ' + (ch.nom||'')).trim();
    return '<div onclick="gaAttribuerA(\'' + ch._id + '\')" style="padding:11px 12px;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:6px;cursor:pointer">'
      + '<div style="font-weight:700;font-size:14px">' + E(nom) + ((ch.uid && ch.uid === gUid()) ? ' <span style="font-size:11px;color:#7c3aed">👔 moi-même</span>' : '') + '</div>'
      + '<div style="font-size:12px;color:#6b7280">' + E(ch.tel || '(pas de téléphone)') + (ch.vehicule ? ' · ' + E(ch.vehicule) : '') + (ch.statut === 'disponible' ? ' · <span style="color:#16a34a">● disponible</span>' : '') + '</div></div>';
  };
  const miens = f(window._gaCh.miens), reseau = f(window._gaCh.reseau).slice(0, 60);
  const titre = function(t){ return '<div style="font-size:11px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;margin:10px 0 6px">' + t + '</div>'; };
  // Sous-traitants du gérant (+ leurs chauffeurs), filtrés par la recherche
  const sts = (window._gaCh.sts || []).map(function(p){
    const chs = gstChauffeurs(p), okP = !q || gNorm((p.nom||'') + ' ' + (p.tel||'')).indexOf(q) >= 0;
    const chsF = chs.filter(function(ch){ return okP || gNorm((ch.nom||'') + ' ' + (ch.tel||'') + ' ' + (ch.immat||'')).indexOf(q) >= 0; });
    return (okP || chsF.length) ? { p: p, chs: chsF } : null;
  }).filter(Boolean);
  const rangSt = function(x){
    const p = x.p;
    return '<div style="border:1px solid #fde68a;background:#fffbeb;border-radius:10px;margin-bottom:6px;overflow:hidden">'
      + '<div onclick="gaConfierSt(\'' + p._id + '\',\'\')" style="padding:10px 12px;cursor:pointer"><div style="font-weight:700;font-size:14px">🤝 ' + E(p.nom || '') + '</div><div style="font-size:12px;color:#92400e">Confier au sous-traitant' + (x.chs.length ? ' (il choisit son chauffeur)' : '') + '</div></div>'
      + x.chs.map(function(ch){ return '<div onclick="gaConfierSt(\'' + p._id + '\',\'' + JA(ch.k || '') + '\')" style="padding:9px 12px 9px 26px;border-top:1px solid #fde68a;cursor:pointer;background:#fff"><div style="font-weight:600;font-size:13.5px">🚘 ' + E(ch.nom) + '</div><div style="font-size:12px;color:#6b7280">' + [ch.tel, ch.vehicule, ch.immat].filter(Boolean).map(E).join(' · ') + '</div></div>'; }).join('')
      + '</div>';
  };
  box.innerHTML = titre('👔 Mes chauffeurs (' + miens.length + ')') + (miens.map(rang).join('') || '<div style="font-size:13px;color:#9ca3af;padding:6px 0">Aucun</div>')
    + ((window._gaCh.sts || []).length ? titre('🤝 Mes sous-traitants (' + sts.length + ')') + (sts.map(rangSt).join('') || '<div style="font-size:13px;color:#9ca3af;padding:6px 0">Aucun</div>') : '')
    + titre('🚕 Réseau MOBILEA (' + reseau.length + ')') + (reseau.map(rang).join('') || '<div style="font-size:13px;color:#9ca3af;padding:6px 0">Aucun</div>');
};
window.gaAttribuerA = async function(chId) {
  const ctx = window._gaCh; if (!ctx) return;
  const ch = ctx.miens.concat(ctx.reseau).find(function(x){ return x._id === chId; });
  const c = gaTrouver(ctx.id);
  if (!ch || !c) return;
  const nom = ((ch.prenom||'') + (ch.nom ? ' ' + ch.nom : '')).trim();
  if (!(await docsGarde(ch))) return;
  if (c.chauffeur && c.chauffeur !== nom && !confirm('Remplacer ' + c.chauffeur + ' par ' + nom + ' ?')) return;
  try {
    await fbUpdate('courses', ctx.id, {
      chauffeur: nom, chauffeurId: ch._id, chauffeurUid: ch.uid || null, chauffeurTel: ch.tel || '',
      sousTraitance: null, vehImmat: null, vehModele: null,
      statut: 'attribuee', offerChauffeurId:null, offerExpiresAt:null, offerCandidateIds:null,
      accepteePar:null, accepteeLe:null, attribueeLe: new Date().toISOString(), updatedAt: new Date().toISOString()
    });
    try { await sendPushNotification('🚗 Nouveau transfert', (c.depart||'') + ' → ' + (c.arrivee||'') + (c.datetime ? ' — ' + new Date(c.datetime).toLocaleString('fr-FR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : ''), null, [ch._id], null, { courseId: ctx.id }); } catch(e) {}
    if (c.chauffeurId && c.chauffeurId !== ch._id) { try { await sendPushNotification('ℹ️ Transfert retiré', (c.depart||'') + ' → ' + (c.arrivee||''), null, [c.chauffeurId]); } catch(e) {} }
    try { fbInvalidate('courses'); } catch(e) {}
    if (c._priv && c._priv.st) { try { await gRest('PATCH', gpChemin('courses_priv/' + ctx.id), { st: null }); GP.at = 0; } catch(e) {} }
    gSheetFermer('ga-sheet'); gJT('✅ Attribué à ' + nom, ctx.id);
  } catch(e) { showToast('Attribution impossible', true); }
  window.renderGerantAgenda(true);
  try { const _pt = document.getElementById('page-gerant-transferts'); if (_pt && _pt.classList.contains('on')) window.renderGerantTransferts(); } catch(e) {}
};

// ── Confier un transfert à un sous-traitant ─────────────────────────────────
// Le chauffeur du sous-traitant n'a pas de compte : le transfert lui est
// attribué par son nom (+ tél., plaque) et il le suit par le LIEN EXTERNE
// (il y indique En route / Sur place / À bord / Terminé). Le nom du
// sous-traitant reste PRIVÉ (courses_priv) ; le prix payé va dans
// prixChauffeur pour que la marge et les rapports soient justes.
window.gaConfierSt = function(stId, chK) {
  const ctx = window._gaCh; if (!ctx) return;
  const p = (ctx.sts || []).find(function(x){ return x._id === stId; }); if (!p) return;
  const c = gaTrouver(ctx.id); if (!c) return;
  const chs = gstChauffeurs(p);
  window._gaSt = { id: ctx.id, st: p };
  const prix = parseFloat(c.prixChauffeur) > 0 ? String(c.prixChauffeur).replace('.', ',') : '';
  gSheet('ga-sheet', 'Confier à ' + (p.nom || 'un sous-traitant'),
    '<div style="font-size:13px;color:#555;margin-bottom:6px">' + E((c.depart || c.lieu || '') + ' → ' + (c.arrivee || '')) + (c.datetime ? ' · ' + E(new Date(c.datetime).toLocaleString('fr-FR', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })) : '') + '</div>'
    + gChamp('Chauffeur', '<select id="ga-st-ch" style="' + G_IN + '"><option value="">— Pas encore connu (le sous-traitant choisira) —</option>'
      + chs.map(function(ch){ return '<option value="' + E(ch.k || '') + '"' + (ch.k && ch.k === chK ? ' selected' : '') + '>' + E(ch.nom + (ch.immat ? ' · ' + ch.immat : '')) + '</option>'; }).join('') + '</select>')
    + gChamp('Prix payé au sous-traitant (€)', '<input type="text" inputmode="decimal" id="ga-st-prix" value="' + E(prix) + '" placeholder="ex. 45,00" style="' + G_IN + '">')
    + '<label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px;color:#374151;cursor:pointer"><input type="checkbox" id="ga-st-lien" checked style="width:18px;height:18px"> Envoyer tout de suite le lien du transfert</label>'
    + '<div id="ga-st-err" style="color:#dc2626;font-size:13px;min-height:18px;margin-top:6px"></div>'
    + '<div style="margin-top:8px;display:flex;gap:8px">' + gBtn('Retour', 'gaAttribuer(\'' + ctx.id + '\')', '#6b7280') + gBtn('✅ Confier le transfert', 'gaConfierStOK()', '#16a34a', true) + '</div>');
};
window.gaConfierStOK = async function() {
  const x = window._gaSt; if (!x) return;
  const c = gaTrouver(x.id); if (!c) return;
  const errEl = document.getElementById('ga-st-err');
  const prixTxt = gVal('ga-st-prix').replace(/\s/g, '').replace(',', '.');
  const prix = prixTxt === '' ? null : parseFloat(prixTxt);
  if (prixTxt !== '' && (isNaN(prix) || prix < 0 || prix > 100000)) { if (errEl) errEl.textContent = 'Prix invalide (ex. 45,00)'; return; }
  const ch = gstChauffeurs(x.st).find(function(y){ return y.k && y.k === gVal('ga-st-ch'); }) || null;
  const nom = ch ? ch.nom : (x.st.nom || 'Sous-traitant');
  const envoyer = !!(document.getElementById('ga-st-lien') || {}).checked;
  if (c.chauffeur && c.chauffeur !== nom && !confirm('Remplacer ' + c.chauffeur + ' par ' + nom + ' ?')) return;
  const maj = {
    chauffeur: nom, chauffeurId: null, chauffeurUid: null, chauffeurTel: (ch && ch.tel) || x.st.tel || '',
    vehImmat: (ch && ch.immat) || null, vehModele: (ch && ch.vehicule) || null, sousTraitance: true,
    statut: 'attribuee', offerChauffeurId:null, offerExpiresAt:null, offerCandidateIds:null,
    accepteePar:null, accepteeLe:null, attribueeLe: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
  if (prix != null) maj.prixChauffeur = Math.round(prix * 100) / 100;
  try {
    await fbUpdate('courses', x.id, maj);
  } catch(e) { if (errEl) errEl.textContent = 'Attribution impossible (droits ou connexion).'; return; }
  try { await gRest('PATCH', gpChemin('courses_priv/' + x.id), { st: { id: x.st._id, nom: sanitize(x.st.nom || '', 200), ch: ch ? sanitize(ch.nom, 80) : '' } }); GP.at = 0; } catch(e) {}
  if (c.chauffeurId) { try { await sendPushNotification('ℹ️ Transfert retiré', (c.depart||'') + ' → ' + (c.arrivee||''), null, [c.chauffeurId]); } catch(e) {} }
  try { fbInvalidate('courses'); } catch(e) {}
  gSheetFermer('ga-sheet'); gJT('🤝 Confié à ' + (x.st.nom || '') + (ch ? ' — ' + ch.nom : ''), x.id);
  // GA.liste est rechargée ensuite ; on met à jour la copie locale pour le lien.
  Object.assign(c, maj);
  if (envoyer) { try { await window.gaLien(x.id); } catch(e) {} }
  window.renderGerantAgenda(true);
};

// Modification d'un transfert (champs publics + champs privés)
window.gaModifier = async function(id) {
  const c = gaTrouver(id); if (!c) return;
  await gpCharger();
  const p = c._priv || {};
  const pass = (c.passagers && c.passagers[0]) || {};
  const fige = !gaActif(c);     // terminé/annulé : seuls prix + client restent modifiables
  const ro = fige ? ' disabled' : '';
  const optsCl = '<option value="">— Aucun / particulier —</option>' + GP.clients.map(function(cl){ return '<option value="' + cl._id + '"' + (p.clientId === cl._id ? ' selected' : '') + '>' + E(cl.nom || '') + '</option>'; }).join('');
  const prixCl = (p.prix != null ? p.prix : (c.prix != null ? c.prix : ''));
  const h = (fige ? '<div style="font-size:12px;color:#b45309;margin-bottom:6px">Transfert clôturé : seuls le client facturé et les prix restent modifiables.</div>' : '')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   '<div>' + gChamp('Date', '<input type="date" id="gam-date" value="' + E((c.datetime||'').slice(0,10)) + '" style="' + G_IN + '"' + ro + '>') + '</div>'
    +   '<div>' + gChamp('Heure', '<input type="time" id="gam-heure" value="' + E((c.datetime||'').slice(11,16)) + '" style="' + G_IN + '"' + ro + '>') + '</div>'
    + '</div>'
    + gChamp('Départ', '<input type="text" id="gam-dep" value="' + E(c.depart || c.lieu || '') + '" maxlength="200" style="' + G_IN + '"' + ro + '>')
    + gChamp('Arrivée', '<input type="text" id="gam-arr" value="' + E(c.arrivee || '') + '" maxlength="200" style="' + G_IN + '"' + ro + '>')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   '<div>' + gChamp('Véhicule', '<select id="gam-veh" style="' + G_IN + '"' + ro + '>' + G_VEH_OPTS.map(function(v){ return '<option value="' + v[0] + '"' + ((c.vehicule||'berline') === v[0] ? ' selected' : '') + '>' + v[1] + '</option>'; }).join('') + '</select>') + '</div>'
    +   '<div>' + gChamp('Passagers', '<input type="number" id="gam-pax" min="1" max="60" value="' + (parseInt(c.pax)||1) + '" style="' + G_IN + '"' + ro + '>') + '</div>'
    + '</div>'
    + gChamp('Passager (nom vu par le chauffeur)', '<input type="text" id="gam-pass" value="' + E(gaNomPassager(c)) + '" maxlength="120" style="' + G_IN + '"' + ro + '>')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   '<div>' + gChamp('Téléphone passager', '<input type="tel" id="gam-tel" value="' + E(pass.tel || c.tel || '') + '" maxlength="30" style="' + G_IN + '"' + ro + '>') + '</div>'
    +   '<div>' + gChamp('N° de vol / train', '<input type="text" id="gam-vol" value="' + E(c.vol || pass.vol || '') + '" maxlength="30" style="' + G_IN + '"' + ro + '>') + '</div>'
    + '</div>'
    + gChamp('Notes pour le chauffeur', '<textarea id="gam-notes" rows="2" maxlength="1000" style="' + G_IN + ';resize:vertical"' + ro + '>' + E(c.notes || '') + '</textarea>')
    + '<div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:4px 12px 12px;margin-top:14px">'
    +   '<div style="font-size:11px;font-weight:800;color:#7e22ce;margin-top:8px">🔒 PRIVÉ</div>'
    +   gChamp('Client facturé', '<select id="gam-client" onchange="gamTarif()" style="' + G_IN + '">' + optsCl + '</select>')
    +   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +     '<div>' + gChamp('Prix client TTC (€)', '<input type="number" id="gam-prix" step="0.01" min="0" value="' + E(String(prixCl)) + '" style="' + G_IN + '">') + '</div>'
    +     '<div>' + gChamp('Prix chauffeur (€)', '<input type="number" id="gam-prixch" step="0.01" min="0" value="' + E(String(c.prixChauffeur != null ? c.prixChauffeur : '')) + '" style="' + G_IN + '">') + '</div>'
    +   '</div>'
    +   (gOpt('clients') ? '<button onclick="gamTarif(true)" style="margin-top:10px;background:none;border:1px dashed #a855f7;border-radius:10px;padding:9px 12px;color:#7e22ce;font-size:13px;font-weight:700;cursor:pointer;width:100%">💶 Appliquer mon tarif</button>' : '')
    +   gChamp('Paiement', '<select id="gam-pay" style="' + G_IN + '"' + ((ro || gaPayeCarte(c)) ? ' disabled' : '') + '><option value="compte"' + (estPaiementABord(c) ? '' : ' selected') + '>🧾 En compte (je facture le client)</option><option value="bord"' + (estPaiementABord(c) ? ' selected' : '') + '>💵 À bord (le chauffeur encaisse)</option></select>')
    +   (gaPayeCarte(c) ? '<div style="font-size:12px;color:#166534;font-weight:700;margin-top:6px">💳 Déjà payé par carte par le client : le chauffeur n\'a rien à encaisser.</div>' : '')
    + '</div>'
    + '<div style="margin-top:16px">' + gBtn('💾 Enregistrer', 'gaModifierOK(\'' + id + '\')', '#16a34a', true) + '</div>';
  gSheet('ga-sheet', 'Modifier le transfert', h);
  if (prixCl === '' && c.source === 'client_gerant') {
    gaPrixDemande(c).then(function(r){
      const a = document.getElementById('gam-prix'), b = document.getElementById('gam-prixch');
      if (!r || !a || a.value) return;
      a.value = r.client;
      if (b && !b.value && r.ch !== '' && r.ch != null) b.value = r.ch;
    }).catch(function(){});
  }
};
// Remplit les prix depuis la grille tarifaire privée (bouton ou changement de client).
window.gamTarif = function(force) {
  if (!gOpt('clients')) return;
  const t = gTarifTrouver(gVal('gam-client'), gVal('gam-dep'), gVal('gam-arr'), gVal('gam-veh'));
  if (!t) { if (force) showToast('Aucun tarif correspondant dans votre grille', true); return; }
  const a = document.getElementById('gam-prix'), b = document.getElementById('gam-prixch');
  if (a && (force || !a.value)) a.value = t.prixClient != null ? t.prixClient : '';
  if (b && (force || !b.value)) b.value = t.prixChauffeur != null ? t.prixChauffeur : '';
  if (force) showToast('💶 Tarif appliqué');
};
// Dupliquer un transfert : copie sans chauffeur, puis ouverture de « Modifier »
// pour choisir la nouvelle date.
window.gaDupliquer = async function(id) {
  const c = gaTrouver(id); if (!c) return;
  if (!gerantAccesTransferts()) { showToast('Accès non autorisé', true); return; }
  const uid = gUid(); if (!uid) { showToast('Session non reconnue — reconnectez-vous', true); return; }
  // Délai minimum de réservation (c17) : une copie est une nouvelle réservation — refusée si sa date tombe dans le délai à venir.
  try { await resaDelaisCharger(); if (resaTropTot(c.vehicule, c.datetime, true)) { showToast(resaMessage(c.vehicule) + ' Copie impossible à cette date.', true); return; } } catch(e) {}
  const n = {};
  ['type','client','tel','vol','datetime','depart','arrivee','lieu','duree','vehicule','pax','bags','prixChauffeur','payMode','mode_paiement','commissionMode','passagers','terminaux','notes','soc_nom','donneurOrdre','pickupLat','pickupLng','dropLat','dropLng','trajetKm','trajetMin','trajetApprox'].forEach(function(k){ if (c[k] !== undefined && c[k] !== null) n[k] = c[k]; });
  const prive = gOpt('agenda'), bord = estPaiementABord(c);
  const p = c._priv || {};
  const prixCl = parseFloat(p.prix != null ? p.prix : c.prix) || 0, prixCh = parseFloat(c.prixChauffeur) || 0;
  if (prive) n.gPrive = true;
  if (bord || !prive) { n.prix = prixCl; n.marge = prixCl - prixCh; }
  Object.assign(n, { statut:'nouvelle', chauffeur:'', ref:(typeof genRefVal === 'function' ? genRefVal() : ''), createdBy:SESSION.name, creePar:'gerant', createdByUid:uid, createdAt:new Date().toISOString(), dupliqueDe:id, dupliqueDate:(c.datetime || null) });
  showToast('Duplication…');
  let nid = null;
  try { nid = await fbPush('courses', n); } catch(e) {}
  if (!nid) { showToast('⚠️ Duplication refusée par le serveur', true); return; }
  if (prive) {
    try { await gPrivEnregistrer(nid, { prix:prixCl, prixChauffeur:prixCh, clientId:p.clientId || '', clientNom:p.clientNom || '', createdAt:new Date().toISOString() }); }
    catch(e) { showToast('⚠️ Copie créée, mais le prix client privé n\'a pas pu être enregistré', true); }
  }
  try { fbInvalidate('courses'); } catch(e) {}
  try { GA.liste = await gMesTransferts(); } catch(e) {}
  gSheetFermer('ga-sheet');
  gJT('✅ Transfert dupliqué — choisissez la nouvelle date', nid);
  try { gaDessiner(); } catch(e) {}
  try { const pg = document.getElementById('page-gerant-transferts'); if (pg && pg.classList.contains('on')) renderGerantTransferts(); } catch(e) {}
  if (gaTrouver(nid)) window.gaModifier(nid);
};
// Depuis la page « Mes transferts » : ouvrir Modifier / Dupliquer.
window.gaDepuisListe = async function(id, action) {
  if (!gerantAccesTransferts()) { showToast('Accès non autorisé', true); return; }
  if (!gaTrouver(id)) { try { GA.liste = await gMesTransferts(); } catch(e) {} }
  if (!gaTrouver(id)) { showToast('Transfert introuvable', true); return; }
  if (action === 'dup') window.gaDupliquer(id); else if (action === 'attr') window.gaAttribuer(id); else window.gaModifier(id);
};
window.gaModifierOK = async function(id) {
  const c = gaTrouver(id); if (!c) return;
  const prive = gOpt('agenda');   // sans l'option « Dispatch », le transfert reste classique (prix non privé)
  const fige = !gaActif(c);
  const prixCl = parseFloat(gVal('gam-prix')) || 0, prixCh = parseFloat(gVal('gam-prixch')) || 0;
  const clientId = gVal('gam-client');
  const cl = clientId ? GP.clients.find(function(x){ return x._id === clientId; }) : null;
  const dejaCarte = gaPayeCarte(c);      // c74 : payé par carte → le mode de paiement ne change plus
  const bord = (fige || dejaCarte) ? estPaiementABord(c) : (gVal('gam-pay') === 'bord');
  const pub = { prixChauffeur: prixCh, updatedAt: new Date().toISOString() };
  if (prive) pub.gPrive = true;
  if (!fige) {
    const date = gVal('gam-date'), heure = gVal('gam-heure'), dep = gVal('gam-dep'), arr = gVal('gam-arr');
    if (!date || !heure) { showToast('Date et heure obligatoires', true); return; }
    if (!dep || !arr) { showToast('Départ et arrivée obligatoires', true); return; }
    // Délai minimum de réservation par gamme (c17) : refusé si on change de gamme ou si on ramène le transfert
    // dans le délai ; un transfert déjà dans le délai ou passé reste modifiable.
    try { await resaDelaisCharger(); } catch(e) {}
    const _vehG = gVal('gam-veh') || 'berline';
    try { if (resaRefuse(_vehG, date + 'T' + heure, c, true)) { showToast(resaMessage(_vehG, false), true); return; } } catch(e) {}
    const nomPass = gVal('gam-pass') || (dep.split(',')[0] || 'Course');
    const tel = gVal('gam-tel'), vol = gVal('gam-vol');
    Object.assign(pub, {
      datetime: date + 'T' + heure, depart: sanitize(dep, 200), arrivee: sanitize(arr, 200),
      vehicule: gVal('gam-veh') || 'berline', pax: Math.max(1, parseInt(gVal('gam-pax')) || 1),
      client: sanitize(nomPass, 120), tel: sanitize(tel, 30), vol: sanitize(vol, 30), notes: sanitize(gVal('gam-notes'), 1000),
      payMode: bord ? 'direct' : 'simplycab', mode_paiement: bord ? 'onboard' : 'compte'
    });
    if (dejaCarte) { delete pub.payMode; delete pub.mode_paiement; }
    // Si l'horaire change, les rappels doivent repartir.
    if (pub.datetime !== c.datetime) Object.assign(pub, { rappel_15_env:null, rappel_30_env:null, rappel_60_env:null, rappel_120_env:null, rappelEnvoye:null, rappel30Envoye:null });
  }
  // Prix client : public seulement si le chauffeur doit l'encaisser à bord.
  if (bord || !prive) { pub.prix = prixCl; pub.marge = prixCl - prixCh; } else { pub.prix = null; pub.marge = null; }
  const priv = Object.assign({}, c._priv || {}, {
    prix: prixCl, prixChauffeur: prixCh, clientId: clientId || '', clientNom: cl ? (cl.nom || '') : '', updatedAt: new Date().toISOString()
  });
  if (prive) {
    try {
      await gPrivEnregistrer(id, priv);            // le privé d'abord : s'il est refusé, on ne touche à rien
    } catch(e) { showToast('⚠️ Enregistrement privé refusé — rien n\'a été modifié', true); return; }
  }
  try {
    const _okMaj = await fbUpdate('courses', id, pub);
    if (!fige && c.chauffeurId && (pub.datetime !== c.datetime || pub.depart !== (c.depart||'') || pub.arrivee !== (c.arrivee||''))) {
      try { await sendPushNotification('✏️ Transfert modifié', pub.depart + ' → ' + pub.arrivee + ' — ' + new Date(pub.datetime).toLocaleString('fr-FR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }), null, [c.chauffeurId], null, { courseId: id }); } catch(e) {}
    }
    try { fbInvalidate('courses'); } catch(e) {}
    try { if (_okMaj === true && typeof gmDemandeFaite === 'function') await gmDemandeFaite(id, pub); } catch(e) {}     // c75 : réponse au client si la fenêtre venait de sa demande
    gSheetFermer('ga-sheet'); gJT('✅ Transfert enregistré', (typeof id === 'string') ? id : '');
  } catch(e) { showToast('Erreur lors de l\'enregistrement', true); }
  try { GA.liste = await gMesTransferts(); } catch(e) {}
  try { const pg = document.getElementById('page-gerant-transferts'); if (pg && pg.classList.contains('on')) renderGerantTransferts(); } catch(e) {}
  window.renderGerantAgenda(true);
};

// Page « Nouveau transfert » : ajoute le choix du client privé + tarif auto.
async function gNouveauEnrichir() {
  if (!gOpt('agenda')) return;
  await gpCharger();
  const champ = document.getElementById('gn-client'); if (!champ) return;
  let bloc = document.getElementById('gn-prive-bloc');
  if (!bloc) {
    bloc = document.createElement('div');
    bloc.id = 'gn-prive-bloc';
    bloc.style.cssText = 'background:rgba(124,58,237,0.08);border:1px solid rgba(124,58,237,0.35);border-radius:12px;padding:12px;margin-bottom:12px';
    const cible = champ.closest('.fld') || champ;
    cible.parentNode.insertBefore(bloc, cible);
  }
  const garde = gVal('gn-client-prive');
  bloc.innerHTML = '<div style="font-size:12px;font-weight:800;color:var(--white);margin-bottom:6px">🔒 Client facturé (privé)</div>'
    + '<select id="gn-client-prive" onchange="gnClientChoisi()" class="fsel" style="width:100%">'
    +   '<option value="">— Aucun / particulier —</option>'
    +   GP.clients.map(function(cl){ return '<option value="' + cl._id + '"' + (garde === cl._id ? ' selected' : '') + '>' + E(cl.nom || '') + '</option>'; }).join('')
    + '</select>'
    + (gOpt('clients')
        ? '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" onclick="gnTarif(true)" class="btn btn-ghost btn-sm">💶 Appliquer mon tarif</button><button type="button" onclick="gp(\'gerant-clients\')" class="btn btn-ghost btn-sm">+ Gérer mes clients</button></div>'
        : '')
    + '<div style="font-size:11px;color:var(--muted);margin-top:8px">Le nom de ce client et le prix client restent dans votre espace privé. Le chauffeur ne voit que le nom du passager ci-dessous' + ' et son propre prix.</div>';
}
window.gNouveauEnrichir = gNouveauEnrichir;
// Client choisi : son adresse principale remplit le départ (s'il est vide) et
// ses adresses fréquentes sont proposées en un clic — comme chez MOBILEA.
window.gnClientChoisi = function() {
  const sel = document.getElementById('gn-client-prive'); if (!sel) return;
  const cl = sel.value ? GP.clients.find(function(x){ return x._id === sel.value; }) : null;
  let box = document.getElementById('gn-client-adr');
  if (!box) { box = document.createElement('div'); box.id = 'gn-client-adr'; box.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px'; sel.parentNode.insertBefore(box, sel.nextSibling); }
  const adrs = [];
  if (cl && cl.adresse) adrs.push({ nom: 'Adresse principale', adresse: cl.adresse });
  if (cl && Array.isArray(cl.adressesFrequentes)) cl.adressesFrequentes.forEach(function(a){ if (a && a.adresse) adrs.push(a); });
  window._gnAdr = adrs;
  box.innerHTML = adrs.map(function(a, i){
    return '<button type="button" onclick="gnAdrChoisir(' + i + ')" title="' + E(a.adresse) + '" style="background:rgba(184,134,11,0.12);border:1px solid rgba(184,134,11,0.45);color:var(--white);border-radius:999px;padding:5px 10px;font-size:12px;cursor:pointer">📍 ' + E(a.nom || a.adresse.slice(0, 30)) + '</button>';
  }).join('');
  const dep = document.getElementById('gn-dep');
  if (cl && cl.adresse && dep && !dep.value) dep.value = cl.adresse;
  try { gnTarif(); } catch (e) {}
};
window.gnAdrChoisir = function(i) {
  const a = (window._gnAdr || [])[i]; const dep = document.getElementById('gn-dep');
  if (a && dep) { dep.value = a.adresse; try { dep.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} try { gnTarif(); } catch (e) {} }
};
window.gnTarif = function(force) {
  if (!gOpt('clients')) return;
  clearTimeout(window._gnTarifT);
  const go = async function() {
    const r = await gPrixAuto(gVal('gn-client-prive'), gVal('gn-dep'), gVal('gn-arr'), gVal('gn-veh'), gVal('gn-dt'), !!force);
    if (!r) { if (force) showToast('Aucun tarif correspondant (grille, zones ou tarif au km)', true); return; }
    const a = document.getElementById('gn-prix'), b = document.getElementById('gn-prix-ch');
    if (a && (force || !a.value) && r.client != null) a.value = r.client;
    if (b && (force || !b.value) && r.ch != null && r.ch !== '') b.value = r.ch;
    try { gerantMajMarge(); } catch(e) {}
    if (force) showToast('💶 Tarif appliqué — ' + r.source + (r.majo ? ' · ' + r.majo : ''));
  };
  // Le calcul au km interroge la carte : on attend la fin de la saisie.
  if (force) go(); else window._gnTarifT = setTimeout(go, 700);
};
// ═══ TARIFS DU GÉRANT : zones fixes, hors zone au km, attente & majorations ═══
//  Même principe que MOBILEA. Stocké dans l'espace privé du gérant
//  (gerant_data/{uid}/tarifs, champ « type » : zone | horszone | attente).
const GTF_VEHS = function(){ return (typeof GRID_VEHS !== 'undefined' && GRID_VEHS.length) ? GRID_VEHS : [{ key:'berline', label:'🚗 Berline' }, { key:'van', label:'🚐 Van' }, { key:'sprinter', label:'🚌 Sprinter' }]; };
function gtfZones() { return (GP.tcfg || []).filter(function(t){ return t.type === 'zone'; }).sort(function(a, b){ return (parseFloat(b.prio) || 10) - (parseFloat(a.prio) || 10); }); }
function gtfHorsZone() { return (GP.tcfg || []).find(function(t){ return t.type === 'horszone'; }) || null; }
function gtfAttente(clientId, strict) {
  const l = (GP.tcfg || []).filter(function(t){ return t.type === 'attente'; });
  const a = l.find(function(t){ return (t.clientId || '') === (clientId || ''); });
  if (a || strict) return a || null;
  return l.find(function(t){ return !t.clientId; }) || null;
}
// Prix minimum par gamme (19/12/2026, demande de Mustafa) : fiche « type: 'minimum' » de ses tarifs, par client
// (clientId) ou pour tous ses clients (clientId vide). Pour une gamme, le minimum du client l'emporte ; sinon celui
// de la grille générale. Il vaut pour tous les trajets (grille, zone fixe, au km), majorations comprises.
function gtfMinFiche(clientId, strict) {
  const l = (GP.tcfg || []).filter(function(t){ return t.type === 'minimum'; });
  const a = l.find(function(t){ return (t.clientId || '') === (clientId || ''); });
  if (a || strict) return a || null;
  return l.find(function(t){ return !t.clientId; }) || null;
}
function gtfMinimum(clientId, veh) {
  const lire = function(f){ const n = (f && f.min) ? parseFloat(f.min[veh]) : 0; return n > 0 ? n : 0; };
  return lire(clientId ? gtfMinFiche(clientId, true) : null) || lire(gtfMinFiche('', true));
}
window.gtfMinimum = gtfMinimum;
function gtfMots(s) { return String(s || '').split(',').map(function(x){ return gNorm(x).trim(); }).filter(Boolean); }
function gtfZoneTrouver(dep, arr) {
  const d = gNorm(dep), a = gNorm(arr);
  if (!d || !a) return null;
  const ok = function(keys, txt){ return !keys.length || keys.some(function(k){ return txt.indexOf(gNorm(k)) >= 0; }); };
  const zs = gtfZones();
  for (let i = 0; i < zs.length; i++) {
    const z = zs[i], kd = z.depKeys || [], ka = z.arrKeys || [];
    if (!kd.length && !ka.length) continue;
    if (ok(kd, d) && ok(ka, a)) return z;
    if (z.bidir !== false && ok(ka, d) && ok(kd, a)) return z;
  }
  return null;
}
async function gtfDistanceKm(dep, arr) {
  try {
    if (typeof google !== 'undefined' && google.maps && typeof google.maps.DistanceMatrixService === 'function') {
      const km = await new Promise(function(res){
        try {
          new google.maps.DistanceMatrixService().getDistanceMatrix({ origins:[dep], destinations:[arr], travelMode: google.maps.TravelMode.DRIVING, unitSystem: google.maps.UnitSystem.METRIC }, function(r, st){
            try { const el = r.rows[0].elements[0]; res(st === 'OK' && el.status === 'OK' ? el.distance.value / 1000 : 0); } catch (e) { res(0); }
          });
        } catch (e) { res(0); }
        setTimeout(function(){ res(0); }, 8000);
      });
      if (km > 0) return Math.round(km * 10) / 10;
    }
  } catch (e) {}
  try {
    if (typeof geocodeAddress === 'function') {
      const r = await Promise.all([geocodeAddress(dep), geocodeAddress(arr)]);
      const c1 = r[0], c2 = r[1];
      if (c1 && c2) {
        const R = 6371, rad = function(x){ return x * Math.PI / 180; };
        const dLat = rad(c2.lat - c1.lat), dLng = rad(c2.lng - c1.lng);
        const h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(rad(c1.lat)) * Math.cos(rad(c2.lat)) * Math.pow(Math.sin(dLng / 2), 2);
        return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 1.3);
      }
    }
  } catch (e) {}
  return 0;
}
// Majoration nuit / week-end (réglage du client, sinon réglage général).
function gtfMajoration(clientId, dt) {
  const att = gtfAttente(clientId);
  const d = dt ? new Date(dt) : null;
  if (!att || !d || isNaN(d.getTime())) return { pct: 0, raisons: [] };
  let pct = 0; const raisons = [];
  const p = function(s){ const x = String(s || '').split(':'); return (parseInt(x[0], 10) || 0) * 60 + (parseInt(x[1] || '0', 10) || 0); };
  if (parseFloat(att.majoNuitPct) > 0 && att.majoNuitDebut && att.majoNuitFin) {
    const m = d.getHours() * 60 + d.getMinutes(), a = p(att.majoNuitDebut), b = p(att.majoNuitFin);
    if (a < b ? (m >= a && m < b) : (m >= a || m < b)) { pct += parseFloat(att.majoNuitPct); raisons.push('nuit +' + att.majoNuitPct + ' %'); }
  }
  if (parseFloat(att.majoWeekendPct) > 0) {
    const j = d.getDay();
    if ((j === 6 && att.weekSat === true) || (j === 0 && att.weekSun !== false)) { pct += parseFloat(att.majoWeekendPct); raisons.push('week-end +' + att.majoWeekendPct + ' %'); }
  }
  return { pct: pct, raisons: raisons };
}
// Prix automatique : 1) grille du client 2) grille générale 3) zones fixes 4) au km.
async function gPrixAuto(clientId, dep, arr, veh, dt, avecKm) {
  let r = null;
  const t = gTarifTrouver(clientId, dep, arr, veh);
  if (t) r = { client: t.prixClient != null ? parseFloat(t.prixClient) : null, ch: t.prixChauffeur != null ? parseFloat(t.prixChauffeur) : '', source: 'grille tarifaire' };
  if (!r) {
    const z = gtfZoneTrouver(dep, arr);
    if (z && z.prix && parseFloat(z.prix[veh]) > 0) r = { client: parseFloat(z.prix[veh]), ch: (z.prixCh && parseFloat(z.prixCh[veh]) > 0) ? parseFloat(z.prixCh[veh]) : '', source: 'zone « ' + (z.nom || 'zone') + ' »' };
  }
  if (!r) {
    const hz = gtfHorsZone();
    if (hz && hz.km && parseFloat(hz.km[veh]) > 0 && String(dep || '').length >= 5 && String(arr || '').length >= 5) {
      const km = await gtfDistanceKm(dep, arr);
      if (km > 0) {
        let prix = (parseFloat(hz.pec) || 0) + km * parseFloat(hz.km[veh]);
        const d = dt ? new Date(dt) : new Date();
        const nuit = !isNaN(d.getTime()) && (d.getHours() < 7 || d.getHours() >= 21 || d.getDay() === 0 || d.getDay() === 6);
        if (nuit && parseFloat(hz.majoration) > 0) prix *= (1 + parseFloat(hz.majoration) / 100);
        prix = Math.max(prix, parseFloat(hz.min) || 0);
        prix = Math.round(prix * 2) / 2;
        const ch = parseFloat(hz.chPct) > 0 ? Math.round(prix * parseFloat(hz.chPct) / 100 * 2) / 2 : '';
        r = { client: prix, ch: ch, source: 'au km (' + String(km).replace('.', ',') + ' km)' };
      }
    }
  }
  if (!r) return null;
  const m = gtfMajoration(clientId, dt);
  if (m.pct > 0) {
    if (r.client != null) r.client = Math.round(r.client * (1 + m.pct / 100) * 100) / 100;
    if (r.ch !== '' && r.ch != null) r.ch = Math.round(r.ch * (1 + m.pct / 100) * 100) / 100;
    r.majo = m.raisons.join(', ');
  }
  // Prix minimum de la gamme pour ce client (19/12/2026) : le prix client ne descend jamais en dessous.
  const mn = gtfMinimum(clientId, veh);
  if (mn > 0 && r.client != null && r.client > 0 && r.client < mn) { r.client = mn; r.min = true; r.source += ' · prix minimum'; }
  // c42 : commission (%) de la fiche client → prix chauffeur = prix client − %, prioritaire sur les autres prix chauffeur.
  const _cl = clientId ? (GP.clients || []).find(function(x){ return x._id === clientId; }) : null;
  const _pc = _cl && _cl.commission !== '' && _cl.commission != null ? parseFloat(_cl.commission) : NaN;
  if (isFinite(_pc) && _pc >= 0 && _pc <= 100 && r.client != null && r.client > 0) { r.ch = Math.round(r.client * (1 - _pc / 100) * 100) / 100; r.source += ' · commission ' + String(_pc).replace('.', ',') + ' %'; }
  return r;
}
window.gPrixAuto = gPrixAuto;
// Attente d'un transfert terminé (même calcul par tranches que MOBILEA).
function gtfAttenteCourse(c, clientId) {
  try {
    if (!c || !c.heureOnboard) return null;
    const debut = (c.recupAeroport && c.heureAtterrissage) ? new Date(c.heureAtterrissage).getTime() : (c.heureSurPlace ? new Date(c.heureSurPlace).getTime() : NaN);
    const fin = new Date(c.heureOnboard).getTime();
    if (!isFinite(debut) || !isFinite(fin)) return null;
    const waitMin = Math.max(0, Math.round((fin - debut) / 60000));
    const att = gtfAttente(clientId);
    if (!att || !att.tranches) return null;
    const dep = gNorm(c.depart || c.lieu || ''), arr = gNorm(c.arrivee || '');
    const aero = function(s){ return /\b(cdg|roissy|orly|beauvais|aeroport|airport|terminal|charles de gaulle)\b/.test(s); };
    const gare = function(s){ return /\bgare\b|chessy/.test(s); };
    const type = (c.recupAeroport === true || aero(dep) || aero(arr)) ? 'aeroport' : ((gare(dep) || gare(arr)) ? 'gare' : 'standard');
    const cfg = att.tranches[type] || att.tranches.standard;
    if (typeof attFraisTranches !== 'function' || !cfg) return null;
    const cl = attFraisTranches(cfg, 'c', waitMin), ch = attFraisTranches(cfg, 'h', waitMin);
    if (!cl && !ch) return null;
    return { waitMin: waitMin, type: type, client: cl ? cl.fee : 0, chauffeur: ch ? ch.fee : 0 };
  } catch (e) { return null; }
}
window.gtfAjouterAttente = function(id, cl, ch) {
  window.gaModifier(id);
  setTimeout(function(){
    const a = document.getElementById('gam-prix'), b = document.getElementById('gam-prixch');
    if (a) a.value = Math.round(((parseFloat(a.value) || 0) + (parseFloat(cl) || 0)) * 100) / 100;
    if (b) b.value = Math.round(((parseFloat(b.value) || 0) + (parseFloat(ch) || 0)) * 100) / 100;
    showToast('⏱️ Attente ajoutée aux prix — vérifiez puis enregistrez');
  }, 250);
};
// ── Écran : 3 blocs comme la page Tarifs de MOBILEA
function gtfDessiner() {
  const root = document.getElementById('gtf-root'); if (!root) return;
  const VEHS = GTF_VEHS();
  const IN = 'background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:7px 8px;color:var(--white);font-size:12px';
  const zs = gtfZones(), hz = gtfHorsZone() || {}, km = hz.km || {};
  const cl = GT.client ? GP.clients.find(function(c){ return c._id === GT.client; }) : null;
  const att = gtfAttente(GT.client, true) || {}, tr = att.tranches || {};
  const v = function(x){ return x == null ? '' : E(String(x)); };
  let h = '';
  // 1) Zones tarifaires fixes
  h += '<div class="sec" style="margin-top:16px"><div class="sec-h"><div class="sec-t"><i class="fas fa-map-marked-alt" style="color:var(--gold)"></i> Zones tarifaires fixes</div>'
    + '<button class="btn btn-p btn-sm" onclick="gtfZoneEditer(\'\')"><i class="fas fa-plus"></i> Ajouter une zone</button></div>'
    + '<div style="padding:12px 16px"><div style="font-size:12px;color:var(--muted);margin-bottom:10px">Si le trajet n\'est pas dans votre grille, la zone fixe qui correspond s\'applique (mots-clés départ / arrivée). Sinon, le prix est calculé au km.</div>'
    + (zs.length ? zs.map(function(z){
        return '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:6px">'
          + '<div style="flex:1;min-width:180px"><div style="font-weight:700;font-size:13px">' + E(z.nom || 'Zone') + '</div>'
          + '<div style="font-size:11px;color:var(--muted)">Départ : ' + E((z.depKeys || []).join(', ') || 'tous') + ' ' + (z.bidir !== false ? '↔' : '→') + ' Arrivée : ' + E((z.arrKeys || []).join(', ') || 'tous') + '</div></div>'
          + '<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px">' + VEHS.filter(function(x){ return z.prix && parseFloat(z.prix[x.key]) > 0; }).map(function(x){ return '<span>' + x.label.split(' ')[0] + ' <b style="color:var(--gold)">' + z.prix[x.key] + '€</b>' + (z.prixCh && parseFloat(z.prixCh[x.key]) > 0 ? ' <span style="color:var(--green)">/ ' + z.prixCh[x.key] + '€</span>' : '') + '</span>'; }).join('') + '</div>'
          + '<button class="btn btn-ghost btn-xs" onclick="gtfZoneEditer(\'' + z._id + '\')" aria-label="Modifier"><i class="fas fa-edit"></i></button>'
          + '<button class="btn btn-ghost btn-xs" onclick="gtfSupprimer(\'' + z._id + '\')" aria-label="Supprimer" style="color:var(--red)"><i class="fas fa-trash"></i></button></div>';
      }).join('') : '<div style="font-size:12px;color:var(--muted);font-style:italic">Aucune zone fixe pour le moment.</div>')
    + '</div></div>';
  // 2) Tarif hors zone (au km)
  h += '<div class="sec" style="margin-top:16px"><div class="sec-h"><div class="sec-t"><i class="fas fa-road" style="color:var(--gold)"></i> Tarif hors zone (au km)</div></div>'
    + '<div style="padding:12px 16px"><div style="font-size:12px;color:var(--muted);margin-bottom:10px">Utilisé quand le trajet n\'est ni dans votre grille ni dans une zone fixe. Prix = prise en charge + km × tarif, majoré la nuit (21h-7h) et le week-end, avec un minimum.</div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">'
    + VEHS.map(function(x){ return '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">' + x.label + ' (€/km)<input type="number" step="0.01" min="0" id="gtf-km-' + x.key + '" value="' + v(km[x.key]) + '" style="' + IN + ';width:100%;margin-top:4px"></label>'; }).join('')
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Prise en charge (€)<input type="number" step="0.5" min="0" id="gtf-pec" value="' + v(hz.pec) + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Nuit / week-end (+%)<input type="number" step="1" min="0" id="gtf-maj" value="' + v(hz.majoration) + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Minimum facturé (€)<input type="number" step="1" min="0" id="gtf-min" value="' + v(hz.min) + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Part chauffeur (%)<input type="number" step="1" min="0" max="100" id="gtf-chpct" value="' + v(hz.chPct) + '" placeholder="ex : 70" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '</div><button class="btn btn-p btn-sm" style="margin-top:12px" onclick="gtfHorsZoneEnregistrer()"><i class="fas fa-save"></i> Enregistrer les tarifs hors zone</button></div></div>';
  // 3) Attente & majorations (client choisi dans la grille, sinon général)
  const lieux = [['standard', 'Standard', 'adresse classique'], ['gare', '🚉 Gare', 'Nord, Est, Lyon, Chessy…'], ['aeroport', '✈️ Aéroport', 'CDG, Orly, Beauvais…']];
  h += '<div class="sec" style="margin-top:16px"><div class="sec-h"><div class="sec-t"><i class="fas fa-stopwatch" style="color:var(--gold)"></i> Attente & majorations — ' + (cl ? E(cl.nom || '') : 'grille générale (tous clients)') + '</div></div>'
    + '<div style="padding:12px 16px"><div style="font-size:12px;color:var(--muted);margin-bottom:10px">Choisissez un client dans « Grille tarifaire par client » pour lui donner ses propres règles ; sinon la grille générale s\'applique. Attente : prix fixe par tranche commencée (case vide = même prix que la tranche précédente).</div>';
  lieux.forEach(function(L){
    const c = tr[L[0]] || {}, d = parseFloat(c.d) > 0 ? parseFloat(c.d) : 30;
    const lib = ['1re tranche (0 – ' + d + ' min)', '2e tranche (' + (d + 1) + ' – ' + (2 * d) + ' min)', '3e tranche (' + (2 * d + 1) + ' – ' + (3 * d) + ' min)', 'Chaque tranche suivante'];
    h += '<details ' + (Object.keys(c).length > 1 ? 'open' : '') + ' style="background:var(--dark);border:1px solid var(--border);border-radius:8px;margin-bottom:6px"><summary style="cursor:pointer;padding:10px 12px;font-size:12px;color:var(--white)">' + L[1] + ' <span style="color:var(--muted);font-size:10px">(' + L[2] + ')</span></summary><div style="padding:4px 12px 12px">'
      + '<label style="font-size:11px;color:var(--muted)">Durée d\'une tranche (min) <input type="number" min="1" id="gtf-tr-' + L[0] + '-d" value="' + v(c.d) + '" placeholder="30" style="' + IN + ';width:80px"></label>'
      + '<table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:6px"><thead><tr><th style="text-align:left;padding:4px;color:var(--muted);font-size:10px">Tranche</th><th style="padding:4px;color:var(--muted);font-size:10px">👤 Client (€)</th><th style="padding:4px;color:var(--green);font-size:10px">🚕 Chauffeur (€)</th></tr></thead><tbody>'
      + ['1', '2', '3', 'n'].map(function(i, k){ return '<tr style="border-top:1px solid var(--border)"><td style="padding:6px 4px;font-size:11px">' + lib[k] + '</td>'
          + '<td style="padding:4px"><input type="number" min="0" step="0.01" id="gtf-tr-' + L[0] + '-c' + i + '" value="' + v(c['c' + i]) + '" placeholder="' + (k ? '=' : 'ex : 30') + '" style="' + IN + ';width:100%;text-align:center"></td>'
          + '<td style="padding:4px"><input type="number" min="0" step="0.01" id="gtf-tr-' + L[0] + '-h' + i + '" value="' + v(c['h' + i]) + '" placeholder="' + (k ? '=' : 'ex : 0') + '" style="' + IN + ';width:100%;text-align:center"></td></tr>'; }).join('')
      + '</tbody></table></div></details>';
  });
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px">'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Majoration nuit (+%)<input type="number" min="0" step="1" id="gtf-mn-pct" value="' + v(att.majoNuitPct) + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Nuit : de<input type="time" id="gtf-mn-deb" value="' + v(att.majoNuitDebut || '') + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">à<input type="time" id="gtf-mn-fin" value="' + v(att.majoNuitFin || '') + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">Majoration week-end (+%)<input type="number" min="0" step="1" id="gtf-mw-pct" value="' + v(att.majoWeekendPct) + '" style="' + IN + ';width:100%;margin-top:4px"></label>'
    + '</div><div style="display:flex;gap:16px;margin-top:8px;font-size:12px"><label><input type="checkbox" id="gtf-mw-sat"' + (att.weekSat === true ? ' checked' : '') + '> Samedi</label><label><input type="checkbox" id="gtf-mw-sun"' + (att.weekSun !== false ? ' checked' : '') + '> Dimanche</label></div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:6px">Les majorations s\'ajoutent au prix client et au prix chauffeur calculés automatiquement dans « Nouveau transfert ».</div>'
    + '<button class="btn btn-p btn-sm" style="margin-top:12px" onclick="gtfAttenteEnregistrer()"><i class="fas fa-save"></i> Enregistrer attente & majorations</button></div></div>';
  // 4) Prix minimum par gamme (client choisi dans la grille, sinon tous les clients) — 19/12/2026
  const mf = gtfMinFiche(GT.client, true) || {}, mg = (GT.client ? gtfMinFiche('', true) : null) || {};
  h += '<div class="sec" style="margin-top:16px"><div class="sec-h"><div class="sec-t"><i class="fas fa-euro-sign" style="color:var(--gold)"></i> Prix minimum par gamme — ' + (cl ? E(cl.nom || '') : 'tous les clients') + '</div></div>'
    + '<div style="padding:12px 16px"><div style="font-size:12px;color:var(--muted);margin-bottom:10px">Pour tous les trajets (grille, zone fixe, au km), majorations comprises : le prix client ne descend jamais sous ce montant. '
    + (cl ? 'Case vide : le minimum de « tous les clients » s\'applique.' : 'Choisissez un client dans « Grille tarifaire par client » pour lui donner ses propres minimums.') + ' Le prix chauffeur ne change pas.</div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px">'
    + VEHS.filter(function(x){ return x.key !== 'bus'; }).map(function(x){
        const g = (mg.min && parseFloat(mg.min[x.key]) > 0) ? mg.min[x.key] : '';
        return '<label style="font-size:11px;color:var(--muted);text-transform:uppercase">' + x.label + ' (€)<input type="number" step="1" min="0" max="10000" id="gtf-mn-' + x.key + '" value="' + v((mf.min || {})[x.key]) + '" placeholder="' + (g !== '' ? E(String(g)) : '—') + '" style="' + IN + ';width:100%;margin-top:4px"></label>'; }).join('')
    + '</div><button class="btn btn-p btn-sm" style="margin-top:12px" onclick="gtfMinEnregistrer()"><i class="fas fa-save"></i> Enregistrer les prix minimum</button></div></div>';
  root.innerHTML = h;
}
window.gtfDessiner = gtfDessiner;
async function gtfSauver(id, data) {
  if (!gOpt('clients')) { showToast('Option non activée par l\'administrateur', true); return false; }
  data.updatedAt = new Date().toISOString();
  try {
    if (id) await gRest('PATCH', gpChemin('tarifs/' + id), data); else { data.createdAt = data.updatedAt; await gRest('POST', gpChemin('tarifs'), data); }
    await gpCharger(true); gtfDessiner(); return true;
  } catch (e) { showToast(gErrServ(e), true); return false; }
}
const gtfNum = function(id){ const x = String(gVal(id) || '').replace(',', '.').trim(); if (x === '') return ''; const n = parseFloat(x); return (isFinite(n) && n >= 0) ? n : ''; };
window.gtfZoneEditer = function(id) {
  const z = id ? (gtfZones().find(function(x){ return x._id === id; }) || {}) : { bidir: true, prio: 10 };
  const VEHS = GTF_VEHS();
  const h = gChamp('Nom de la zone *', '<input type="text" id="gtfz-nom" maxlength="80" value="' + E(z.nom || '') + '" placeholder="ex : CDG → Paris" style="' + G_IN + '">')
    + gChamp('Mots-clés départ (séparés par des virgules)', '<input type="text" id="gtfz-dep" maxlength="300" value="' + E((z.depKeys || []).join(', ')) + '" placeholder="cdg, roissy, charles de gaulle" style="' + G_IN + '">')
    + gChamp('Mots-clés arrivée', '<input type="text" id="gtfz-arr" maxlength="300" value="' + E((z.arrKeys || []).join(', ')) + '" placeholder="paris, 75" style="' + G_IN + '">')
    + '<div style="display:flex;gap:16px;align-items:center;margin:10px 0;font-size:13px"><label><input type="checkbox" id="gtfz-bidir"' + (z.bidir !== false ? ' checked' : '') + '> Aller-retour (dans les deux sens)</label>'
    + '<label>Priorité <input type="number" id="gtfz-prio" min="1" max="99" value="' + E(String(z.prio || 10)) + '" style="' + G_IN + ';width:70px;display:inline-block"></label></div>'
    + '<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th style="text-align:left;padding:6px">Véhicule</th><th style="padding:6px">Prix client (€)</th><th style="padding:6px;color:#16a34a">Prix chauffeur (€)</th></tr></thead><tbody>'
    + VEHS.map(function(x){ return '<tr style="border-top:1px solid #eee"><td style="padding:6px">' + x.label + '</td>'
        + '<td style="padding:4px"><input type="number" min="0" step="0.01" id="gtfz-p-' + x.key + '" value="' + E(String((z.prix || {})[x.key] != null ? z.prix[x.key] : '')) + '" style="' + G_IN + ';text-align:center"></td>'
        + '<td style="padding:4px"><input type="number" min="0" step="0.01" id="gtfz-h-' + x.key + '" value="' + E(String((z.prixCh || {})[x.key] != null ? z.prixCh[x.key] : '')) + '" style="' + G_IN + ';text-align:center"></td></tr>'; }).join('')
    + '</tbody></table><div style="margin-top:16px">' + gBtn('💾 Enregistrer la zone', 'gtfZoneEnregistrer(\'' + (id || '') + '\')', '#16a34a', true) + '</div>';
  gSheet('gtf-sheet', id ? 'Modifier la zone' : 'Nouvelle zone fixe', h);
};
window.gtfZoneEnregistrer = async function(id) {
  const nom = sanitize(gVal('gtfz-nom'), 80);
  const dep = gtfMots(gVal('gtfz-dep')).slice(0, 20), arr = gtfMots(gVal('gtfz-arr')).slice(0, 20);
  if (!nom) { showToast('Nom de la zone obligatoire', true); return; }
  if (!dep.length && !arr.length) { showToast('Indiquez au moins un mot-clé de départ ou d\'arrivée', true); return; }
  const prix = {}, prixCh = {};
  GTF_VEHS().forEach(function(x){ const a = gtfNum('gtfz-p-' + x.key), b = gtfNum('gtfz-h-' + x.key); if (a !== '') prix[x.key] = a; if (b !== '') prixCh[x.key] = b; });
  if (!Object.keys(prix).length) { showToast('Indiquez au moins un prix client', true); return; }
  const cb = document.getElementById('gtfz-bidir');
  const ok = await gtfSauver(id, { type: 'zone', nom: nom, depKeys: dep, arrKeys: arr, bidir: !!(cb && cb.checked), prio: Math.min(99, Math.max(1, parseInt(gVal('gtfz-prio'), 10) || 10)), prix: prix, prixCh: prixCh });
  if (ok) { gSheetFermer('gtf-sheet'); gJT('✅ Zone enregistrée'); }
};
window.gtfSupprimer = async function(id) {
  const z = (GP.tcfg || []).find(function(x){ return x._id === id; }); if (!z) return;
  if (!confirm('Supprimer la zone « ' + (z.nom || '') + ' » ?')) return;
  try { await gRest('DELETE', gpChemin('tarifs/' + id)); await gpCharger(true); gtfDessiner(); gJT('Zone supprimée'); }
  catch (e) { showToast(gErrServ(e), true); }
};
window.gtfHorsZoneEnregistrer = async function() {
  const km = {};
  GTF_VEHS().forEach(function(x){ const n = gtfNum('gtf-km-' + x.key); if (n !== '') km[x.key] = n; });
  const hz = gtfHorsZone();
  const cp = gtfNum('gtf-chpct');
  const ok = await gtfSauver(hz ? hz._id : '', { type: 'horszone', km: km, pec: gtfNum('gtf-pec'), majoration: gtfNum('gtf-maj'), min: gtfNum('gtf-min'), chPct: cp === '' ? '' : Math.min(100, cp) });
  if (ok) gJT('✅ Tarifs hors zone enregistrés');
};
window.gtfMinEnregistrer = async function() {
  const min = {};
  for (const x of GTF_VEHS()) {
    if (x.key === 'bus') continue;
    const el = document.getElementById('gtf-mn-' + x.key); if (!el) continue;
    const txt = String(el.value || '').replace(',', '.').trim();
    if (txt === '') continue;
    const n = parseFloat(txt);
    if (!isFinite(n) || n < 0 || n > 10000) { showToast('Montant invalide pour ' + x.label, true); return; }
    if (n > 0) min[x.key] = Math.round(n * 100) / 100;
  }
  const ex = gtfMinFiche(GT.client, true);
  if (!Object.keys(min).length && !ex) { gJT('Aucun prix minimum à enregistrer'); return; }
  const ok = await gtfSauver(ex ? ex._id : '', { type: 'minimum', clientId: GT.client || '', min: min });
  if (ok) { gJT('✅ Prix minimum enregistrés'); try { gcTarifsPublier(); } catch (e) {} }
};
window.gtfAttenteEnregistrer = async function() {
  const tranches = {};
  ['standard', 'gare', 'aeroport'].forEach(function(k){
    const o = {};
    const d = gtfNum('gtf-tr-' + k + '-d'); if (d !== '' && d > 0) o.d = d;
    ['1', '2', '3', 'n'].forEach(function(i){ const c = gtfNum('gtf-tr-' + k + '-c' + i), h = gtfNum('gtf-tr-' + k + '-h' + i); if (c !== '') o['c' + i] = c; if (h !== '') o['h' + i] = h; });
    if (Object.keys(o).length) tranches[k] = o;
  });
  const hm = function(id){ const x = String(gVal(id) || ''); return /^\d{2}:\d{2}$/.test(x) ? x : ''; };
  const sat = document.getElementById('gtf-mw-sat'), sun = document.getElementById('gtf-mw-sun');
  const ex = gtfAttente(GT.client, true);
  const ok = await gtfSauver(ex ? ex._id : '', { type: 'attente', clientId: GT.client || '', tranches: tranches,
    majoNuitPct: gtfNum('gtf-mn-pct'), majoNuitDebut: hm('gtf-mn-deb'), majoNuitFin: hm('gtf-mn-fin'),
    majoWeekendPct: gtfNum('gtf-mw-pct'), weekSat: !!(sat && sat.checked), weekSun: !!(sun && sun.checked) });
  if (ok) gJT('✅ Attente & majorations enregistrées');
};

// ═══════════════════════════════════════════════════════════════════════════
//  MODULE 2 — MES CLIENTS & TARIFS
// ═══════════════════════════════════════════════════════════════════════════
const G_ALIAS = { cdg:['cdg','roissy','charles de gaulle'], orly:['orly'], disney:['disney','chessy','marne la vallee'], gare:['gare'], paris:['paris'] };
function gLieuTags(s) {
  const n = ' ' + gNorm(s) + ' ';
  let t = Object.keys(G_ALIAS).filter(function(k){ return G_ALIAS[k].some(function(w){ return n.indexOf(w) >= 0; }); });
  // « Paris Charles de Gaulle », « Gare de Lyon, Paris » : l'aéroport / la gare priment sur « Paris ».
  if (t.length > 1) t = t.filter(function(k){ return k !== 'paris'; });
  return t;
}
function gLieuOK(lieuTarif, lieu) {
  const a = gNorm(lieuTarif), b = gNorm(lieu);
  if (!a || !b) return false;
  const ta = gLieuTags(lieuTarif), tb = gLieuTags(lieu);
  if (ta.length && tb.length) return ta.some(function(k){ return tb.indexOf(k) >= 0; });
  return b.indexOf(a) >= 0 || a.indexOf(b) >= 0;
}
// Cherche le meilleur tarif : celui du client d'abord, sinon la grille générale.
function gTarifTrouver(clientId, dep, arr, veh) {
  let best = null, score = -1;
  (GP.tarifs || []).forEach(function(t){
    if (t.clientId && t.clientId !== clientId) return;            // tarif d'un autre client
    if (t.vehicule && veh && t.vehicule !== veh) return;
    const sens = gLieuOK(t.depart, dep) && gLieuOK(t.arrivee, arr);
    const retour = t.bidir !== false && gLieuOK(t.depart, arr) && gLieuOK(t.arrivee, dep);
    if (!sens && !retour) return;
    const s = (t.clientId ? 10 : 0) + (t.vehicule ? 2 : 0) + (sens ? 1 : 0);
    if (s > score) { score = s; best = t; }
  });
  return best;
}

window.renderGerantClients = async function() {
  const root = document.getElementById('gcl-root'); if (!root) return;
  if (!gOpt('clients')) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Option non activée par l\'administrateur.</div>'; return; }
  root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>';
  await gpCharger(true);
  if (!GA.liste.length) { try { GA.liste = await gMesTransferts(); } catch(e) {} }   // activité par client
  gclDessiner();
};
// ── Écran « Mes clients & tarifs » : MÊME présentation que MOBILEA ──────────
//  · tableau Clients (Société, Contact, Téléphone, Email, Infos légales, Activité, Actions)
//  · « Grille tarifaire par client » : trajets × véhicules, prix saisis dans le tableau.
const GT = { client:'', extra:[] };
function gclDessiner() {
  const root = document.getElementById('gcl-root'); if (!root) return;
  const err = gErreurPrive();
  if (GT.client && !GP.clients.some(function(c){ return c._id === GT.client; })) GT.client = '';
  root.innerHTML = gBandeauPrive('Vos clients et vos tarifs ne sont visibles que par vous — ni MOBILEA, ni les chauffeurs, ni un autre gérant n\'y ont accès.')
    + (err ? '<div style="background:var(--red-dim);color:var(--red);border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:12px">⚠️ ' + E(err) + '</div>' : '')
    + '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:13px">'
    +   '<span style="font-size:18px">🔑</span><span style="flex:1;min-width:200px"><b>Espace client</b> — donnez à vos clients un accès pour suivre leurs transferts et leur chauffeur en direct, et commander. Bouton <i class="fas fa-user-lock"></i> sur la ligne du client.</span>'
    +   '<button class="btn btn-ghost btn-sm" onclick="gcCopierLien()">📋 Copier le lien de connexion</button></div>'
    + '<div class="sec"><div class="sec-h"><div class="sec-t"><i class="fas fa-users"></i> Clients</div><div class="sec-a">'
    +   '<div class="sbw"><i class="fas fa-search"></i><input type="text" placeholder="Rechercher..." value="' + E(window._gclQ || '') + '" oninput="window._gclQ=this.value;gclListe()" maxlength="200"></div>'
    +   '<button class="btn btn-p btn-sm" onclick="gclEditer(\'\')"><i class="fas fa-plus"></i> Ajouter</button></div></div>'
    +   '<div class="tw"><table><thead><tr><th>Société</th><th>Contact</th><th>Téléphone</th><th>Email</th><th>Infos légales</th><th>Facturation</th><th>Activité</th><th>Actions</th></tr></thead><tbody id="gcl-liste"></tbody></table></div></div>'
    + '<div class="sec" style="margin-top:16px"><div class="sec-h"><div class="sec-t"><i class="fas fa-building" style="color:var(--gold)"></i> Grille tarifaire par client</div>'
    +   '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
    +     '<select id="gt-client" onchange="gtChoisir(this.value)" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:8px 12px;color:var(--white);font-size:13px;max-width:220px">'
    +       '<option value="">Grille générale (tous clients)</option>' + GP.clients.map(function(c){ return '<option value="' + c._id + '"' + (GT.client === c._id ? ' selected' : '') + '>' + E(c.nom || '') + '</option>'; }).join('') + '</select>'
    +     '<button class="btn btn-p btn-sm" onclick="gtEnregistrer()"><i class="fas fa-save"></i> Enregistrer</button></div></div>'
    +   '<div style="padding:16px"><div style="font-size:12px;color:var(--muted);margin-bottom:14px">Prix par trajet et par véhicule. Tous les montants en € TTC. La grille d\'un client passe avant la grille générale. Laissez une ligne vide si vous ne proposez pas ce véhicule.</div>'
    +   '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px;min-width:300px"><thead><tr style="background:var(--dark)">'
    +     '<th style="padding:8px;text-align:left;color:var(--gold)">Trajet / Véhicule</th><th style="padding:8px 4px;text-align:center;color:var(--white)">Prix CLIENT (€)</th><th style="padding:8px 4px;text-align:center;color:var(--green)">Prix CHAUFFEUR (€)</th></tr></thead>'
    +     '<tbody id="gt-body"></tbody></table></div>'
    +   '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">'
    +     '<button class="btn btn-ghost btn-sm" onclick="gtAjouterTrajet()"><i class="fas fa-plus"></i> Ajouter un trajet</button>'
    +     '<button class="btn btn-ghost btn-sm" onclick="gtTypes()"><i class="fas fa-list"></i> Ajouter les trajets types</button>'
    +     '<button class="btn btn-p btn-sm" onclick="gtEnregistrer()" style="margin-left:auto"><i class="fas fa-save"></i> Enregistrer la grille</button></div></div></div>'
    + '<div id="gtf-root"></div>';
  window.gclListe();
  gtDessiner();
  try { gtfDessiner(); } catch (e) { console.warn('gtfDessiner', e); }
}
window.gclListe = function() {
  const tb = document.getElementById('gcl-liste'); if (!tb) return;
  const q = gNorm(window._gclQ || '');
  const clients = GP.clients.filter(function(c){ return !q || gNorm((c.nom||'') + ' ' + (c.contact||'') + ' ' + (c.tel||'') + ' ' + (c.email||'') + ' ' + (c.siret||'')).indexOf(q) >= 0; });
  if (!clients.length) { tb.innerHTML = '<tr><td colspan="8" class="t-empty"><i class="fas fa-building"></i><p>' + (GP.clients.length ? 'Aucun client trouvé' : 'Aucun client') + '</p></td></tr>'; return; }
  tb.innerHTML = clients.map(function(c){
    const mes = (GA.liste || []).filter(function(x){ return x._priv && x._priv.clientId === c._id && G_MORTS.indexOf(x.statut) < 0; });
    const ca = mes.filter(function(x){ return G_FINIS.indexOf(x.statut) >= 0; }).reduce(function(s, x){ return s + (parseFloat(x.prix) || 0); }, 0);
    const nbT = GP.tarifs.filter(function(t){ return t.clientId === c._id; }).length;
    return '<tr><td><div style="display:flex;align-items:center;gap:8px">'
      + '<div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--purple));display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;flex-shrink:0">' + E(String(c.nom || '?').slice(0,2).toUpperCase()) + '</div>'
      + '<div><div style="font-weight:700;font-size:13px">' + E(c.nom || '') + '</div>' + (c.commercial ? '<div style="font-size:10px;color:var(--muted)">' + E(c.commercial) + '</div>' : '') + (c.ref ? '<div style="font-size:10px;color:var(--gold)">' + E(c.ref) + '</div>' : '') + (c.notes ? '<div style="font-size:10px;color:var(--muted);max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(c.notes) + '</div>' : '') + '</div></div></td>'
      + '<td><div style="font-size:11px">' + E(c.contact || '—') + '</div>' + (c.poste ? '<div style="font-size:10px;color:var(--muted)">' + E(c.poste) + '</div>' : '') + '</td>'
      + '<td style="font-size:11px;white-space:nowrap">' + E(c.tel || '—') + '</td>'
      + '<td style="font-size:11px">' + (c.email ? '<div>' + E(c.email) + '</div>' : '') + (c.emailFac ? '<div style="color:var(--muted)">' + E(c.emailFac) + '</div>' : '') + ((!c.email && !c.emailFac) ? '—' : '') + '</td>'
      + '<td>' + (c.siret ? '<div style="font-size:10px;color:var(--muted2)">SIRET: ' + E(c.siret) + '</div>' : '') + (c.tva ? '<div style="font-size:10px;color:var(--muted2)">TVA: ' + E(c.tva) + '</div>' : '') + ((c.ville || c.cp) ? '<div style="font-size:10px;color:var(--muted2)">📍 ' + E(c.cp || '') + ' ' + E(c.ville || '') + '</div>' : (c.adresse ? '<div style="font-size:10px;color:var(--muted2)">📍 ' + E(c.adresse) + '</div>' : '')) + ((!c.siret && !c.tva && !c.adresse && !c.ville && !c.cp) ? '<span style="font-size:11px;color:var(--muted)">—</span>' : '') + '</td>'
      + '<td>' + (c.type ? sBdg(c.type) : '') + (c.modeFac ? '<div style="font-size:10px;color:var(--muted);margin-top:3px">' + ({ mensuel:'📅 Mensuel', hebdo:'📅 Hebdo', course:'🚗 Par course', prepaye:'💳 Prépayé' }[c.modeFac] || E(c.modeFac)) + '</div>' : '') + (c.commission ? '<div style="font-size:10px;color:var(--gold)">Commission: ' + E(c.commission) + '%</div>' : '') + (c.delai !== undefined && c.delai !== '' && c.delai !== null ? '<div style="font-size:10px;color:var(--muted)">Délai: ' + (String(c.delai) === '0' ? 'immédiat' : E(c.delai) + 'j') + '</div>' : '') + ((!c.type && !c.modeFac) ? '<span style="font-size:11px;color:var(--muted)">—</span>' : '') + '</td>'
      + '<td style="white-space:nowrap"><div style="font-size:12px;font-weight:700">' + mes.length + ' transfert' + (mes.length > 1 ? 's' : '') + '</div><div style="font-size:10px;color:var(--gold)">' + gEur(ca) + ' CA</div><div style="font-size:10px;color:var(--muted)">' + nbT + ' tarif' + (nbT > 1 ? 's' : '') + '</div>' + (gcAcces(c._id).length ? '<div style="font-size:10px;color:var(--green)">🔑 ' + gcAcces(c._id).length + ' accès espace client</div>' : '') + '</td>'
      + '<td style="white-space:nowrap"><button class="btn btn-s btn-xs" onclick="gclEditer(\'' + c._id + '\')" title="Modifier"><i class="fas fa-edit"></i> Modifier</button> '
      +   '<button class="btn btn-ghost btn-xs" onclick="gcGerer(\'' + c._id + '\')" title="Espace client (accès de ce client)" aria-label="Espace client"><i class="fas fa-user-lock"></i></button> '
      +   '<button class="btn btn-ghost btn-xs" onclick="gtChoisir(\'' + c._id + '\',true)" title="Sa grille tarifaire" aria-label="Grille tarifaire"><i class="fas fa-euro-sign"></i></button> '
      +   '<button class="btn btn-ghost btn-xs" onclick="gclSupprimer(\'' + c._id + '\')" title="Supprimer" aria-label="Supprimer" style="color:var(--red)"><i class="fas fa-trash"></i></button></td></tr>';
  }).join('');
};
// ═══════════════════════════════════════════════════════════════════════════
//  ESPACE CLIENT DU GÉRANT  (comptes d'accès pour SES clients)
//  Le client se connecte sur espace-client.html (au nom de la société du
//  gérant) : il voit SES transferts, son prix, le chauffeur en direct, et peut
//  demander un transfert (il arrive dans « Mon dispatch » du gérant).
//  Cloisonnement serveur (règles Firebase) :
//   • /gclient_acces/{uidClient} = { gerant, cle, … }   (écrit par le gérant)
//   • /roles/{uidClient} = 'client_gerant'
//   • transfert : champ gClient = cle (uidGérant_idClient) → seul ce client le lit
//   • /gclient_prix/{cle}/{idTransfert} = { prix }  (le prix client, jamais
//     dans le transfert public que les chauffeurs lisent)
// ═══════════════════════════════════════════════════════════════════════════
const GC_PAGE = 'https://app.mobilea-app.com/espace-client.html';
function gcCle(clientId) { const u = gUid(); return (u && clientId) ? u + '_' + clientId : ''; }
// Black Limousine : ses clients se connectent à son adresse, sans paramètre (18/12/2026).
function gcLien() { const soc = (SESSION && SESSION.socNom || '').trim(); try { if (typeof blContexte === 'function' && blContexte()) return BL_SITE + '/'; } catch (e) {} return GC_PAGE + (soc ? '?s=' + encodeURIComponent(soc) : ''); }
function gcAcces(clientId) { return (GP.acces || []).filter(function(a){ return a.clientId === clientId; }); }
function gcClientAAcces(clientId) { return !!clientId && gcAcces(clientId).length > 0; }
window.gcLien = gcLien;

// Invitation : e-mail « choisir mon mot de passe » qui ramène sur l'espace client.
async function gcEnvoyerInvitation(auth, email) {
  // Black Limousine : l'invitation part de Black Limousine (service des comptes) ; sinon envoi habituel ci-dessous.
  try { if (typeof mdpEnvoyerMarque === 'function' && await mdpEnvoyerMarque(email, 'invitation')) return; } catch (e) {}
  try { auth.languageCode = 'fr'; } catch (e) {}
  try { await auth.sendPasswordResetEmail(email, { url: gcLien(), handleCodeInApp: true }); }
  catch (e) {
    if (e && /user-not-found|invalid-email|too-many-requests|network/.test(e.code || '')) throw e;
    await auth.sendPasswordResetEmail(email);
  }
}

// Fenêtre « Espace client » d'un client du gérant.
window.gcGerer = async function(clientId) {
  if (!gOpt('clients')) { showToast('Option « Clients » non activée', true); return; }
  await gpCharger(true);
  const cl = GP.clients.find(function(x){ return x._id === clientId; });
  if (!cl) { showToast('Client introuvable', true); return; }
  const acces = gcAcces(clientId);
  const lien = gcLien();
  const liste = acces.length
    ? acces.map(function(a){
        return '<div style="border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;margin-bottom:8px">'
          + '<div style="font-weight:700;font-size:14px">' + E(((a.prenom || '') + ' ' + (a.nom || '')).trim() || a.email) + '</div>'
          + '<div style="font-size:12px;color:#6b7280;word-break:break-all">' + E(a.email || '') + (a.createdAt ? ' · créé le ' + E(new Date(a.createdAt).toLocaleDateString('fr-FR')) : '') + '</div>'
          + '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">'
          +   '<button type="button" class="btn btn-ghost btn-sm" onclick="gcRenvoyer(\'' + a._id + '\')">✉️ Renvoyer l\'invitation</button>'
          +   '<button type="button" class="btn btn-ghost btn-sm" style="color:#dc2626" onclick="gcSupprimer(\'' + a._id + '\')">🗑 Retirer l\'accès</button>'
          + '</div></div>';
      }).join('')
    : '<div style="font-size:13px;color:#6b7280;padding:6px 0 10px">Aucun accès pour ce client pour l\'instant.</div>';
  gSheet('gc-sheet', '🔑 Espace client — ' + (cl.nom || ''),
    '<div style="font-size:13px;color:#374151;line-height:1.5;margin-bottom:12px">Votre client se connecte avec son e-mail et suit <b>ses</b> transferts : chauffeur en direct (nom, véhicule, position), statut, prix. Il peut aussi <b>demander un transfert</b> : la demande arrive dans « Mon dispatch ». Il ne voit rien d\'autre.</div>'
    + '<div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;margin-bottom:14px">'
    +   '<div style="font-size:11px;font-weight:800;color:#6b7280;margin-bottom:4px">LIEN DE CONNEXION DE VOS CLIENTS</div>'
    +   '<div style="font-size:13px;word-break:break-all;user-select:all">' + E(lien) + '</div>'
    +   '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn btn-ghost btn-sm" onclick="gcCopierLien()">📋 Copier le lien</button></div></div>'
    + '<div style="font-size:12px;font-weight:800;color:#6b7280;margin-bottom:6px">ACCÈS EXISTANTS</div>' + liste
    + '<div style="font-size:12px;font-weight:800;color:#6b7280;margin:14px 0 6px">NOUVEL ACCÈS</div>'
    + gChamp('Prénom', '<input type="text" id="gc-prenom" maxlength="50" style="' + G_IN + '">')
    + gChamp('Nom', '<input type="text" id="gc-nom" maxlength="50" style="' + G_IN + '">')
    + gChamp('E-mail *', '<input type="email" id="gc-email" maxlength="100" autocomplete="off" value="' + E(acces.length ? '' : (cl.email || '')) + '" style="' + G_IN + '">')
    + '<div style="font-size:12px;color:#6b7280;margin-top:6px">Votre client reçoit un e-mail pour choisir son mot de passe. Vous ne le connaissez jamais.</div>'
    + '<div style="margin-top:14px">' + gBtn('Créer l\'accès et envoyer l\'invitation', 'gcCreer(\'' + clientId + '\')', '#16a34a', true) + '</div>');
};

window.gcCopierLien = async function() {
  const lien = gcLien();
  try { await navigator.clipboard.writeText(lien); showToast('Lien copié ✓'); }
  catch (e) { try { prompt('Copiez le lien :', lien); } catch (_) {} }
};

window.gcCreer = async function(clientId) {
  if (window._gcEnCours) return;
  const email = gVal('gc-email').toLowerCase(), prenom = sanitize(gVal('gc-prenom'), 50), nom = sanitize(gVal('gc-nom'), 50);
  if (!isValidEmail(email)) { showToast('E-mail invalide', true); return; }
  const cl = GP.clients.find(function(x){ return x._id === clientId; });
  if (!cl) { showToast('Client introuvable', true); return; }
  if ((GP.acces || []).some(function(a){ return (a.email || '').toLowerCase() === email; })) { showToast('Cette adresse a déjà un accès', true); return; }
  const gerant = gUid(); if (!gerant) { showToast('Session expirée — reconnectez-vous', true); return; }
  window._gcEnCours = true;
  showToast('Création de l\'accès…');
  let uid = null;
  const app2 = firebase.initializeApp(firebaseConfig, 'SecGc_' + Date.now());
  try {
    const cred = await app2.auth().createUserWithEmailAndPassword(email, secuMdpAleatoire());
    uid = cred && cred.user && cred.user.uid;
    try { await gcEnvoyerInvitation(app2.auth(), email); } catch (e) {}
    try { await app2.auth().signOut(); } catch (e) {}
  } catch (e) {
    try { await app2.delete(); } catch (_) {}
    window._gcEnCours = false;
    showToast(e && e.code === 'auth/email-already-in-use' ? 'Cette adresse a déjà un compte (MOBILEA ou autre) : utilisez une autre adresse.' : 'Création du compte impossible', true);
    return;
  }
  try { await app2.delete(); } catch (e) {}
  if (!uid) { window._gcEnCours = false; showToast('Création du compte impossible', true); return; }
  const now = new Date().toISOString();
  const moi = (D.chauffeurs || []).find(function(x){ return x._id === SESSION.chauffeurId; }) || {};
  const par = GP.parametres || {};
  try {
    // Ordre imposé par les règles : la fiche d'accès, puis le rôle.
    await gRest('PUT', 'gclient_acces/' + uid, {
      gerant: gerant, cle: gcCle(clientId), clientId: clientId, clientNom: sanitize(cl.nom || '', 120),
      soc: sanitize(SESSION.socNom || '', 120), socTel: sanitize(par.tel || moi.tel || '', 30), socEmail: sanitize(par.email || moi.email || '', 100),
      prenom: prenom, nom: nom, email: email, createdAt: now,
      tarifs: gcTarifsPaquet(clientId)
    });
    delete GC_PUB[uid];
    await gRest('PUT', 'roles/' + uid, 'client_gerant');
    await gRest('PUT', gpChemin('clients_acces/' + uid), { clientId: clientId, email: email, prenom: prenom, nom: nom, createdAt: now });
  } catch (e) {
    window._gcEnCours = false;
    showToast((e && (e.status === 401 || e.status === 403)) ? 'Refusé par le serveur — règles de sécurité pas encore à jour.' : 'Enregistrement impossible — réessayez.', true);
    return;
  }
  window._gcEnCours = false;
  await gpCharger(true);
  try { await gcRattacher(clientId); } catch (e) {}
  try { gJournal('Accès espace client créé : ' + email + ' (' + (cl.nom || '') + ')'); } catch (e) {}
  showToast('✅ Accès créé — invitation envoyée à ' + email);
  gcSurveiller();
  window.gcGerer(clientId);
  try { gclListe(); } catch (e) {}
};

window.gcRenvoyer = async function(uid) {
  const a = (GP.acces || []).find(function(x){ return x._id === uid; }); if (!a || !a.email) return;
  try { await gcEnvoyerInvitation(window.fbAuth || firebase.auth(), a.email); showToast('Invitation renvoyée à ' + a.email + ' ✓'); }
  catch (e) { showToast('Envoi impossible — réessayez plus tard', true); }
};

window.gcSupprimer = async function(uid) {
  const a = (GP.acces || []).find(function(x){ return x._id === uid; }); if (!a) return;
  if (!confirm('Retirer l\'accès de ' + (a.email || 'ce client') + ' ?\nIl ne pourra plus se connecter à l\'espace client.')) return;
  try {
    // Ordre imposé par les règles : le rôle d'abord (il dépend de la fiche d'accès).
    try { await gRest('DELETE', 'roles/' + uid); } catch (e) { if (e && (e.status === 401 || e.status === 403)) throw e; }
    await gRest('DELETE', 'gclient_acces/' + uid);
    await gRest('DELETE', gpChemin('clients_acces/' + uid));
  } catch (e) { showToast('Suppression impossible — réessayez', true); return; }
  try { gJournal('Accès espace client retiré : ' + (a.email || '')); } catch (e) {}
  await gpCharger(true);
  showToast('Accès retiré ✓');
  window.gcGerer(a.clientId);
  try { gclListe(); } catch (e) {}
};

// Range dans l'espace client les transferts d'un client (tag + prix) — utile
// pour les transferts créés AVANT l'ouverture de son accès.
async function gcRattacher(clientId) {
  const uid = gUid(); if (!uid || !clientId) return;
  const cle = gcCle(clientId);
  let liste = GA.liste && GA.liste.length ? GA.liste : [];
  if (!liste.length) { try { liste = GA.liste = await gMesTransferts(); } catch (e) { liste = []; } }
  for (const c of liste) {
    const p = c._priv || GP.priv[c._id];
    if (!p || p.clientId !== clientId) continue;
    try {
      if (c.gClient !== cle) { await fbUpdate('courses', c._id, { gClient: cle }); c.gClient = cle; }
      await gRest('PUT', 'gclient_prix/' + cle + '/' + c._id, { prix: parseFloat(p.prix) || 0 });
    } catch (e) {}
  }
}
window.gcRattacher = gcRattacher;

// Après chaque enregistrement privé d'un transfert : son client (s'il a un
// accès) le retrouve dans son espace, avec le bon prix.
async function gcSynchroCourse(courseId, priv, ancien) {
  const uid = gUid(); if (!uid || !courseId) return;
  // Demande venue de l'espace client : le donneur d'ordre (à qui le chauffeur
  // facture) est la société du gérant, comme pour ses autres transferts.
  try {
    const c = (GA.liste || []).find(function(x){ return x._id === courseId; });
    if (c && c.source === 'client_gerant' && !(c.donneurOrdre && c.donneurOrdre.siret)) {
      const soc = await gMaSociete();
      const d = { nom: soc.nom || '', siret: soc.siret || '', adresse: soc.adresse || '', tva: soc.tva || '', tvaapp: soc.tvaApplicable ? 'oui' : 'non', tel: soc.tel || '', contact: SESSION.name || '' };
      await fbUpdate('courses', courseId, { donneurOrdre: d }); c.donneurOrdre = d;
    }
  } catch (e) {}
  const nouv = priv && priv.clientId ? priv.clientId : '';
  const vieux = ancien && ancien.clientId ? ancien.clientId : '';
  if (vieux && vieux !== nouv && gcClientAAcces(vieux)) {
    try { await gRest('DELETE', 'gclient_prix/' + gcCle(vieux) + '/' + courseId); } catch (e) {}
    if (!gcClientAAcces(nouv)) { try { await fbUpdate('courses', courseId, { gClient: null }); } catch (e) {} }
  }
  if (!gcClientAAcces(nouv)) return;
  const cle = gcCle(nouv);
  try { await fbUpdate('courses', courseId, { gClient: cle }); } catch (e) {}
  try { await gRest('PUT', 'gclient_prix/' + cle + '/' + courseId, { prix: parseFloat(priv.prix) || 0 }); } catch (e) {}
}
window.gcSynchroCourse = gcSynchroCourse;

// Nouvelle demande d'un client : alerte (son + message) dès qu'elle arrive.
function gcSurveiller() {
  if (window._gcEcoute || !window.fbDB || !(GP.acces && GP.acces.length)) return;
  const uid = gUid(); if (!uid) return;
  let pret = false;
  const vus = {};
  const q = window.fbDB.ref('courses').orderByChild('createdByUid').equalTo(uid).limitToLast(25);
  window._gcEcoute = q;
  q.once('value', function(s){ s.forEach(function(x){ vus[x.key] = 1; }); pret = true; }, function(){});
  q.on('child_added', function(s){
    if (!pret || vus[s.key]) { vus[s.key] = 1; return; }
    vus[s.key] = 1;
    const c = s.val() || {};
    if (c.source !== 'client_gerant' || c.statut !== 'nouvelle') return;
    const qui = (GP.clients.find(function(x){ return gcCle(x._id) === c.gClient; }) || {}).nom || 'un client';
    try { if (typeof playNewCourseAlert === 'function') playNewCourseAlert(); } catch (e) {}
    showToast('🙋 Nouvelle demande de ' + qui + ' — ' + (c.datetime ? new Date(c.datetime).toLocaleString('fr-FR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : ''));
    try { const pg = document.getElementById('page-gerant-agenda'); if (pg && pg.classList.contains('on')) window.renderGerantAgenda(true); } catch (e) {}
  }, function(){ window._gcEcoute = null; });
}
window.gcSurveiller = gcSurveiller;

// ═══════════════════════════════════════════════════════════════════════════
//  PRIX DU GÉRANT AFFICHÉS À SES CLIENTS (17/12/2026, demande de Mustafa)
// ═══════════════════════════════════════════════════════════════════════════
// Avant : le client d'un gérant ne voyait aucun prix (les tarifs du gérant sont privés, lisibles par lui seul).
// Maintenant : l'application du gérant dépose, pour chaque client qui a un accès à son espace client, une copie de
// SES tarifs SANS la part chauffeur dans la fiche d'accès du client (gclient_acces/<uid du client>/tarifs). Cette
// fiche n'est lisible que par ce client et par le gérant, et seul le gérant peut l'écrire (règles inchangées).
// L'application du client calcule le prix avec cette copie, dans le même ordre que le gérant (gPrixAuto) :
// grille du client → grille générale → zones fixes → au kilomètre, puis majorations nuit / week-end.
// Le prix n'est PAS inscrit sur la course (un chauffeur pourrait le lire) : le gérant le retrouve de son côté.
function gcNb(x) { const n = parseFloat(x); return n > 0 ? Math.round(n * 100) / 100 : 0; }
function gcHash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length; }
// ── CÔTÉ GÉRANT : la copie « client » de ses tarifs, pour UN client (prix client seulement) ──
function gcTarifsPour(clientId) {
  const grille = [];
  (GP.tarifs || []).forEach(function(t){
    if (t.clientId && t.clientId !== clientId) return;              // tarif d'un autre client : jamais dans la copie
    if (!gNorm(t.depart) || !gNorm(t.arrivee)) return;
    const p = (t.prixClient != null && t.prixClient !== '' && !isNaN(parseFloat(t.prixClient))) ? parseFloat(t.prixClient) : null;
    const o = { d: String(t.depart).slice(0, 120), a: String(t.arrivee).slice(0, 120), b: t.bidir !== false, c: t.clientId ? 1 : 0 };
    if (t.vehicule) o.v = String(t.vehicule).slice(0, 20);
    if (p != null) o.p = p;
    grille.push(o);
  });
  const zones = gtfZones().map(function(z){
    const prix = {};
    Object.keys(z.prix || {}).forEach(function(k){ const n = gcNb(z.prix[k]); if (n > 0) prix[k] = n; });
    return { nom: String(z.nom || '').slice(0, 80), kd: (z.depKeys || []).slice(0, 30).map(String), ka: (z.arrKeys || []).slice(0, 30).map(String), b: z.bidir !== false, prix: prix };
  }).filter(function(z){ return z.kd.length || z.ka.length; });
  const h0 = gtfHorsZone(); let hz = null;
  if (h0 && h0.km) {
    const km = {};
    Object.keys(h0.km).forEach(function(k){ const n = gcNb(h0.km[k]); if (n > 0) km[k] = n; });
    if (Object.keys(km).length) hz = { km: km, pec: parseFloat(h0.pec) || 0, majoration: parseFloat(h0.majoration) || 0, min: parseFloat(h0.min) || 0 };
  }
  const a0 = gtfAttente(clientId); let att = null;
  if (a0 && (parseFloat(a0.majoNuitPct) > 0 || parseFloat(a0.majoWeekendPct) > 0)) {
    att = { majoNuitPct: parseFloat(a0.majoNuitPct) || 0, majoNuitDebut: String(a0.majoNuitDebut || ''), majoNuitFin: String(a0.majoNuitFin || ''), majoWeekendPct: parseFloat(a0.majoWeekendPct) || 0, weekSat: a0.weekSat === true, weekSun: a0.weekSun !== false };
  }
  // Prix minimum par gamme de ce client (sinon ceux de tous les clients) — 19/12/2026. Absent s'il n'y en a pas.
  const min = {};
  ['eco','berline','van','sprinter','classes','limousine'].forEach(function(k){ const n = gtfMinimum(clientId, k); if (n > 0) min[k] = n; });
  const o = { grille: grille, zones: zones, hz: hz, att: att };
  if (Object.keys(min).length) o.min = min;
  // c73 : type du client. Fiche « Particulier » → il a la même application que le client particulier MOBILEA.
  // Sans ce type (fiches créées avant qu'il existe) : la fiche est au nom de la personne elle-même (nom = contact).
  try {
    const _f = clientId ? (GP.clients || []).find(function(x){ return x._id === clientId; }) : null;
    if (_f) { const _n = function(s){ return gNorm(String(s || '')).replace(/\s+/g, ' ').trim(); }; o.part = String(_f.type || '') === 'particulier' || (!!_n(_f.nom) && _n(_f.nom) === _n(_f.contact)); }
  } catch (e) {}
  return o;
}
function gcTarifsPaquet(clientId) {
  const t = gcTarifsPour(clientId);
  return Object.assign({ h: gcHash(JSON.stringify(t)), maj: new Date().toISOString() }, t);
}
// Dépôt de la copie chez chaque client qui a un accès : seulement quand elle a changé (empreinte comparée).
const GC_PUB = {};          // uid du client → empreinte déjà déposée (connue pendant cette session)
async function gcTarifsPublier() {
  try {
    if (!gUid() || !(GP.acces && GP.acces.length) || !gOpt('clients') || navigator.onLine === false) return;
    if (window._gcPubEnCours) return;
    window._gcPubEnCours = true;
    try {
      for (const a of GP.acces) {
        const uid = a._id;
        if (!uid || !a.clientId) continue;
        const p = gcTarifsPaquet(a.clientId);
        if (GC_PUB[uid] === undefined) {
          try { const x = await gRest('GET', 'gclient_acces/' + uid + '/tarifs/h'); GC_PUB[uid] = x || ''; }
          catch (e) { continue; }                                    // lecture impossible : on réessaiera au prochain chargement
        }
        if (GC_PUB[uid] === p.h) continue;
        try { await gRest('PUT', 'gclient_acces/' + uid + '/tarifs', p); GC_PUB[uid] = p.h; } catch (e) {}
      }
    } finally { window._gcPubEnCours = false; }
  } catch (e) { window._gcPubEnCours = false; }
}
window.gcTarifsPublier = gcTarifsPublier;
// ── SITE WEB BLACK LIMOUSINE : le site www.black-limousine.com reprend les tarifs généraux du gérant ──
// Copie publique (prix client seulement : jamais la part chauffeur, jamais les tarifs propres à un client),
// déposée auprès du service de réservation du site seulement quand elle a changé (ou une fois par jour).
// Le service n'accepte que le compte du gérant Black Limousine : pour tout autre compte, rien n'est envoyé.
const BL_SITE_API = 'https://reservation.mobilea-app.com/';   // c43 : adresse MOBILEA (pare-feu)
function gcTarifsSitePaquet() {
  const t = gcTarifsPour('');
  const d = (typeof RESA_DELAIS === 'object' && RESA_DELAIS) || {};
  t.delais = { sprinter: parseInt(d.sprinter, 10) || 0, classes: parseInt(d.classes, 10) || 0, limousine: parseInt(d.limousine, 10) || 0 };
  return t;
}
async function gcTarifsSitePublier(force) {
  try {
    if (!gUid() || !gOpt('clients') || navigator.onLine === false) return null;
    if (!(typeof compteBlackLimousine === 'function' && compteBlackLimousine(SESSION))) return null;
    if (window._gcSiteRefus || window._gcSiteEnCours) return null;
    window._gcSiteEnCours = true;
    try {
      try { if (typeof resaDelaisCharger === 'function') await resaDelaisCharger(); } catch (e) {}
      const t = gcTarifsSitePaquet();
      const h = gcHash(JSON.stringify(t)), cle = 'gc_site_h_' + gUid(), jour = new Date().toISOString().slice(0, 10);
      let deja = ''; try { deja = localStorage.getItem(cle) || ''; } catch (e) {}
      if (!force && deja === h + '|' + jour) return 'inchange';
      const r = await fetch(BL_SITE_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'app_tarifs', idToken: await getAuthToken(), tarifs: t }) });
      const j = await r.json();
      if (j && j.ok) { try { localStorage.setItem(cle, h + '|' + jour); } catch (e) {} return 'depose'; }
      if (j && j.erreur === 'acces') window._gcSiteRefus = true;      // ce compte n'est pas celui du site : on n'insiste pas
      return 'refus';
    } finally { window._gcSiteEnCours = false; }
  } catch (e) { window._gcSiteEnCours = false; return null; }
}
window.gcTarifsSitePublier = gcTarifsSitePublier;
// Demande d'un client sans prix : le prix que SON application lui a affiché (mêmes tarifs, même calcul).
async function gaPrixDemande(c) {
  try {
    const p = (c && c._priv) || {};
    if (!c || c.source !== 'client_gerant' || !p.clientId || !gOpt('clients')) return null;
    const r = await gPrixAuto(p.clientId, c.depart || '', c.arrivee || '', c.vehicule || 'berline', c.datetime, true);
    return (r && r.client > 0) ? r : null;
  } catch (e) { return null; }
}

// ── CÔTÉ CLIENT DU GÉRANT : même calcul que gPrixAuto, sur la copie déposée par le gérant ──
function gcMajoration(att, d) {
  if (!att || !d || isNaN(d.getTime())) return { pct: 0, raisons: [] };
  let pct = 0; const raisons = [];
  const p = function(s){ const x = String(s || '').split(':'); return (parseInt(x[0], 10) || 0) * 60 + (parseInt(x[1] || '0', 10) || 0); };
  if (parseFloat(att.majoNuitPct) > 0 && att.majoNuitDebut && att.majoNuitFin) {
    const m = d.getHours() * 60 + d.getMinutes(), a = p(att.majoNuitDebut), b = p(att.majoNuitFin);
    if (a < b ? (m >= a && m < b) : (m >= a || m < b)) { pct += parseFloat(att.majoNuitPct); raisons.push('nuit +' + att.majoNuitPct + ' %'); }
  }
  if (parseFloat(att.majoWeekendPct) > 0) {
    const j = d.getDay();
    if ((j === 6 && att.weekSat === true) || (j === 0 && att.weekSun !== false)) { pct += parseFloat(att.majoWeekendPct); raisons.push('week-end +' + att.majoWeekendPct + ' %'); }
  }
  return { pct: pct, raisons: raisons };
}
function gcGrilleTrouver(T, dep, arr, veh) {
  let best = null, score = -1;
  ((T && T.grille) || []).forEach(function(t){
    if (!t) return;
    if (t.v && veh && t.v !== veh) return;
    const sens = gLieuOK(t.d, dep) && gLieuOK(t.a, arr);
    const retour = t.b !== false && gLieuOK(t.d, arr) && gLieuOK(t.a, dep);
    if (!sens && !retour) return;
    const s = (t.c ? 10 : 0) + (t.v ? 2 : 0) + (sens ? 1 : 0);
    if (s > score) { score = s; best = t; }
  });
  return best;
}
function gcZoneTrouver(T, dep, arr) {
  const d = gNorm(dep), a = gNorm(arr);
  if (!d || !a) return null;
  const ok = function(keys, txt){ return !keys.length || keys.some(function(k){ return txt.indexOf(gNorm(k)) >= 0; }); };
  const zs = (T && T.zones) || [];
  for (let i = 0; i < zs.length; i++) {
    const z = zs[i]; if (!z) continue;
    const kd = z.kd || [], ka = z.ka || [];
    if (!kd.length && !ka.length) continue;
    if (ok(kd, d) && ok(ka, a)) return z;
    if (z.b !== false && ok(ka, d) && ok(kd, a)) return z;
  }
  return null;
}
// Prix d'un trajet pour une gamme. km = distance déjà connue (0 = pas encore). dt = date de la course (ou rien).
// Renvoie null (aucun tarif), ou { prix, source, majo?, nuit?, besoinKm? } — prix null = « sur devis ».
function gcPrix(T, dep, arr, veh, dt, km) {
  if (!T) return null;
  let r = null;
  const t = gcGrilleTrouver(T, dep, arr, veh);
  if (t) r = { prix: (t.p != null && t.p !== '') ? parseFloat(t.p) : null, source: 'grille' };
  if (!r) {
    const z = gcZoneTrouver(T, dep, arr);
    if (z && z.prix && parseFloat(z.prix[veh]) > 0) r = { prix: parseFloat(z.prix[veh]), source: 'zone' };
  }
  if (!r) {
    const hz = T.hz;
    if (hz && hz.km && parseFloat(hz.km[veh]) > 0 && String(dep || '').length >= 5 && String(arr || '').length >= 5) {
      if (!(km > 0)) return { prix: null, source: 'km', besoinKm: true };
      let prix = (parseFloat(hz.pec) || 0) + km * parseFloat(hz.km[veh]);
      const d = dt ? new Date(dt) : new Date();
      const nuit = !isNaN(d.getTime()) && (d.getHours() < 7 || d.getHours() >= 21 || d.getDay() === 0 || d.getDay() === 6);
      if (nuit && parseFloat(hz.majoration) > 0) prix *= (1 + parseFloat(hz.majoration) / 100);
      prix = Math.max(prix, parseFloat(hz.min) || 0);
      prix = Math.round(prix * 2) / 2;
      r = { prix: prix, source: 'km', nuit: nuit && parseFloat(hz.majoration) > 0 };
    }
  }
  if (!r) return null;
  const m = gcMajoration(T.att, dt ? new Date(dt) : null);
  if (m.pct > 0 && r.prix != null) { r.prix = Math.round(r.prix * (1 + m.pct / 100) * 100) / 100; r.majo = m.raisons.join(', '); }
  // Prix minimum de la gamme fixé par le gérant pour ce client (19/12/2026).
  const mn = (T.min && parseFloat(T.min[veh]) > 0) ? parseFloat(T.min[veh]) : 0;
  if (mn > 0 && r.prix != null && r.prix > 0 && r.prix < mn) r.prix = mn;
  return r;
}
window.gcPrix = gcPrix;
let GC_T = null, GC_T_at = 0;
function gcTarifsExistent() { const T = GC_T; return !!(T && ((T.grille && T.grille.length) || (T.zones && T.zones.length) || T.hz)); }
async function gcTarifsCharger(force) {
  try {
    if (!(typeof gcActif === 'function' && gcActif()) || !SESSION.uid) return null;
    if (!force && GC_T_at && (Date.now() - GC_T_at) < 60000) return GC_T;
    const r = await fetch(FB_URL + '/gclient_acces/' + SESSION.uid + '/tarifs.json' + authParam(await getAuthToken()), { cache: 'no-store' });
    if (!r.ok) return GC_T;
    const t = await r.json();
    GC_T = (t && typeof t === 'object') ? t : null; GC_T_at = Date.now();
  } catch (e) {}
  return GC_T;
}
window.gcTarifsCharger = gcTarifsCharger;
// Affiche les prix du gérant dans la fenêtre de réservation de son client : cartes des véhicules, encadré
// « Prix estimé », récapitulatif de l'étape 2. Sans tarifs déposés par le gérant : rien n'est montré (comme avant).
const GC_AFF = { seq: 0, cle: '', km: 0, prix: 0 };
async function gcPrixAfficher() {
  try {
    if (!(typeof gcActif === 'function' && gcActif())) return;
    const T = await gcTarifsCharger();
    const ok = gcTarifsExistent();
    document.documentElement.classList.toggle('gc-prix', ok);
    if (!ok) return;
    const dep = String((document.getElementById('cb-dep') || {}).value || '').trim(), arr = String((document.getElementById('cb-arr') || {}).value || '').trim();
    if (dep.length < 5 || arr.length < 5) return;
    const seq = ++GC_AFF.seq;
    const s2 = document.getElementById('cb-step2'), etape2 = !!(s2 && s2.style.display !== 'none');
    const dt = (etape2 && typeof cbDateCourse === 'function') ? cbDateCourse() : null;     // étape 1 : pas encore de date
    const fmt = function(p){ return new Intl.NumberFormat('fr-FR', { style:'currency', currency:'EUR', minimumFractionDigits:0 }).format(p); };
    const cle = gNorm(dep) + '|' + gNorm(arr);
    let km = (GC_AFF.cle === cle) ? GC_AFF.km : 0;
    const res = {};
    const tout = function(){ CB_GAMMES.forEach(function(v){ res[v] = gcPrix(T, dep, arr, v, dt, km); }); };
    tout();
    if (!(km > 0) && CB_GAMMES.some(function(v){ return res[v] && res[v].besoinKm; })) {
      km = (await gtfDistanceKm(dep, arr)) || 0;
      if (seq !== GC_AFF.seq) return;                       // une saisie plus récente a pris le relais
      GC_AFF.cle = cle; GC_AFF.km = km > 0 ? km : 0;
      tout();
    }
    CB_GAMMES.forEach(function(v){
      const el = document.getElementById('veh-' + v + '-prix'); if (!el) return;
      const p = res[v] && res[v].prix;
      el.textContent = (p > 0) ? fmt(p) : 'Sur devis';
    });
    const r = res[cbCurrentVeh], p = (r && r.prix > 0) ? r.prix : 0;
    GC_AFF.prix = p;
    const soc = String((SESSION && SESSION.socNom) || '').trim() || 'votre transporteur';
    const est = document.getElementById('cb-prix-estimate'); if (est) est.style.display = 'block';
    const lbl = document.getElementById('cb-prix-label'); if (lbl) lbl.textContent = p ? fmt(p) : 'Sur devis';
    const det = document.getElementById('cb-prix-detail');
    if (det) det.textContent = p ? ('Tarif ' + soc + ((r.majo || r.nuit) ? ' · majoration ' + (r.majo || 'nuit / week-end') + ' comprise' : ''))
                                 : (soc + ' vous confirmera le prix de ce trajet.');
    const rec = document.getElementById('cb-recap-prix'); if (rec) rec.textContent = p ? fmt(p) : '';
  } catch (e) {}
}
window.gcPrixAfficher = gcPrixAfficher;

// ═══ LIEN DE SUIVI PASSAGER (sans compte) ═══════════════════════════════════
const GS_PAGE = 'https://app.mobilea-app.com/suivi.html';
// Lien de suivi passager : à l'adresse Black Limousine quand on agit pour elle (18/12/2026).
function gsPage() { try { if (typeof siteBase === 'function') return siteBase() + '/suivi.html'; } catch (e) {} return GS_PAGE; }
function gsJeton() {
  const a = new Uint8Array(18); crypto.getRandomValues(a);
  return Array.from(a).map(function(x){ return 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 57]; }).join('');
}
window.gaSuivi = async function(id) {
  const c = gaTrouver(id); if (!c) return;
  let jeton = c.suiviToken;
  if (!jeton) {
    jeton = gsJeton();
    let enregistre = false;
    try { enregistre = (await fbUpdate('courses', id, { suiviToken: jeton })) === true; } catch (e) { enregistre = false; }
    if (!enregistre) { showToast('Lien non enregistré (connexion ou droits) — réessayez', true); return; }
    c.suiviToken = jeton;
  }
  const lien = gsPage() + '#' + jeton;
  const soc = (SESSION.socNom || 'MOBILEA').trim();
  const msg = soc + ' : suivez votre chauffeur en direct ici ' + lien;
  const pass = (c.passagers && c.passagers[0]) || {};
  const tel = String(pass.tel || c.tel || '').replace(/[^\d+]/g, '');
  const telWa = tel.replace(/^\+/, '').replace(/^0(\d{9})$/, '33$1');
  gSheet('ga-sheet', '📲 Lien de suivi passager',
    '<div style="font-size:13px;color:#374151;line-height:1.5;margin-bottom:12px">Le passager suit son chauffeur en direct (nom, véhicule, plaque, position) sans compte ni application. Le lien ne montre ni prix ni autre transfert, et s\'arrête à la fin de la course.</div>'
    + '<div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;font-size:13px;word-break:break-all;user-select:all">' + E(lien) + '</div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
    +   gBtn('📋 Copier', 'gsCopier(\'' + JA(lien) + '\')', '#475569')
    +   '<a href="sms:' + E(tel) + '?&body=' + encodeURIComponent(msg) + '" style="display:block;text-align:center;background:#2563eb;color:#fff;border-radius:10px;padding:12px;font-weight:700;text-decoration:none;font-size:14px">💬 SMS</a>'
    +   '<a href="https://wa.me/' + E(telWa) + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener" style="display:block;text-align:center;background:#16a34a;color:#fff;border-radius:10px;padding:12px;font-weight:700;text-decoration:none;font-size:14px">WhatsApp</a>'
    +   gBtn('↩ Retour', 'gaDetail(\'' + id + '\')', '#6b7280')
    + '</div>');
  try { gJournal('Lien de suivi passager créé', id); } catch (e) {}
};
// MOBILEA (admin / dispatch) : même lien de suivi passager que les gérants.
window.mobSuivi = async function(id) {
  const c = (D.courses || []).find(function(x){ return x._id === id; });
  if (!c) { showToast('Course introuvable', true); return; }
  let jeton = c.suiviToken;
  if (!jeton) {
    jeton = gsJeton();
    let ok = false;
    try { ok = (await fbUpdate('courses', id, { suiviToken: jeton })) === true; } catch (e) { ok = false; }
    if (!ok) { showToast('Lien non enregistré (connexion ou droits) — réessayez', true); return; }
    c.suiviToken = jeton;
  }
  const lien = gsPage() + '#' + jeton;
  let soc = 'MOBILEA';
  try { if (typeof estMarqueBL === 'function' && estMarqueBL()) soc = 'Black Limousine'; } catch (e) {}
  const msg = soc + ' : suivez votre chauffeur en direct ici ' + lien;
  const pass = (c.passagers && c.passagers[0]) || {};
  const tel = String(pass.tel || c.clientTel || c.tel || '').replace(/[^\d+]/g, '');
  const telWa = tel.replace(/^\+/, '').replace(/^0(\d{9})$/, '33$1');
  gSheet('mob-suivi-sheet', '📲 Lien de suivi passager',
    '<div style="font-size:13px;color:#374151;line-height:1.5;margin-bottom:12px">Le passager suit son chauffeur en direct (nom, véhicule, plaque, position) sans compte ni application. Le lien ne montre ni prix ni autre transfert, et s\'arrête à la fin de la course.</div>'
    + '<div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;font-size:13px;word-break:break-all;user-select:all">' + E(lien) + '</div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
    +   gBtn('📋 Copier', 'gsCopier(\'' + JA(lien) + '\')', '#475569')
    +   '<a href="sms:' + E(tel) + '?&body=' + encodeURIComponent(msg) + '" style="display:block;text-align:center;background:#2563eb;color:#fff;border-radius:10px;padding:12px;font-weight:700;text-decoration:none;font-size:14px">💬 SMS</a>'
    +   '<a href="https://wa.me/' + E(telWa) + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener" style="display:block;text-align:center;background:#16a34a;color:#fff;border-radius:10px;padding:12px;font-weight:700;text-decoration:none;font-size:14px">WhatsApp</a>'
    +   gBtn('Fermer', 'gSheetFermer(\'mob-suivi-sheet\')', '#6b7280')
    + '</div>');
  try { const pl = addLog('Lien de suivi passager créé', id); if (pl && pl.catch) pl.catch(function(){}); } catch (e) {}
};
window.gsCopier = async function(lien) {
  try { await navigator.clipboard.writeText(lien); showToast('Lien copié ✓'); }
  catch (e) { try { prompt('Copiez le lien :', lien); } catch (_) {} }
};

// ── Grille tarifaire (comme MOBILEA : un bloc par trajet, une ligne par véhicule)
function gtCle(t) { return gNorm(t.depart) + '|' + gNorm(t.arrivee) + '|' + (t.bidir !== false ? 1 : 0); }
function gtGroupes() {
  const m = {}, ordre = [];
  GP.tarifs.filter(function(t){ return (t.clientId || '') === GT.client; }).forEach(function(t){
    const k = gtCle(t);
    if (!m[k]) { m[k] = { depart:t.depart || '', arrivee:t.arrivee || '', bidir:t.bidir !== false, rows:{} }; ordre.push(k); }
    m[k].rows[t.vehicule || ''] = t;
  });
  GT.extra.forEach(function(x){ const k = gtCle(x); if (!m[k]) { m[k] = { depart:x.depart, arrivee:x.arrivee, bidir:x.bidir !== false, rows:{} }; ordre.push(k); } });
  return ordre.map(function(k){ return m[k]; });
}
function gtDessiner() {
  const body = document.getElementById('gt-body'); if (!body) return;
  const gr = gtGroupes();
  if (!gr.length) { body.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:26px;color:var(--muted);font-size:13px">Aucun trajet dans cette grille.<br>Utilisez « Ajouter les trajets types » ou « Ajouter un trajet ».</td></tr>'; return; }
  const IN = 'width:74px;max-width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px 4px;color:var(--white);font-size:13px;text-align:center';
  const VEHS = (typeof GRID_VEHS !== 'undefined') ? GRID_VEHS : [{ key:'berline', label:'🚗 Berline' }, { key:'van', label:'🚐 Van' }];
  body.innerHTML = gr.map(function(g, gi){
    const vehs = (g.rows[''] ? [{ key:'', label:'🚘 Tous véhicules' }] : []).concat(VEHS);
    return '<tr style="background:var(--card2)"><td colspan="3" style="padding:6px 8px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px">'
      + '<span style="font-weight:700;color:var(--gold);font-size:11px;text-transform:uppercase;letter-spacing:1px">' + E(g.depart) + ' ' + (g.bidir ? '↔' : '→') + ' ' + E(g.arrivee) + '</span>'
      + '<button class="btn btn-ghost btn-xs" onclick="gtSupprimerTrajet(' + gi + ')" title="Supprimer ce trajet" aria-label="Supprimer ce trajet" style="color:var(--red)"><i class="fas fa-trash"></i></button></div></td></tr>'
      + vehs.map(function(v){
          const t = g.rows[v.key] || {};
          return '<tr class="gt-row" data-g="' + gi + '" data-v="' + v.key + '" data-id="' + (t._id || '') + '" style="border-bottom:1px solid var(--border)">'
            + '<td style="padding:6px 8px;color:var(--white2)">' + v.label + '</td>'
            + '<td style="padding:6px 4px;text-align:center"><input type="number" class="gt-pc" step="0.01" min="0" inputmode="decimal" value="' + (t.prixClient != null ? E(String(t.prixClient)) : '') + '" aria-label="Prix client" style="' + IN + '"></td>'
            + '<td style="padding:6px 4px;text-align:center"><input type="number" class="gt-pch" step="0.01" min="0" inputmode="decimal" value="' + (t.prixChauffeur != null && t._id ? E(String(t.prixChauffeur)) : '') + '" aria-label="Prix chauffeur" style="' + IN + '"></td></tr>';
        }).join('');
  }).join('');
}
window.gtChoisir = function(id, descendre) {
  GT.client = id || ''; GT.extra = [];
  const s = document.getElementById('gt-client'); if (s) s.value = GT.client;
  gtDessiner();
  try { gtfDessiner(); } catch (e) {}
  if (descendre && s) { try { s.scrollIntoView({ behavior:'smooth', block:'start' }); } catch(e) {} }
};
window.gtAjouterTrajet = function() {
  gSheet('gcl-sheet', 'Ajouter un trajet',
    gChamp('Départ * (mot-clé : « CDG », « Disney », une ville…)', '<input type="text" id="gt-dep" maxlength="120" style="' + G_IN + '">')
    + gChamp('Arrivée *', '<input type="text" id="gt-arr" maxlength="120" style="' + G_IN + '">')
    + '<label style="display:flex;align-items:center;gap:8px;font-size:14px;margin-top:10px;cursor:pointer"><input type="checkbox" id="gt-bidir" checked style="width:18px;height:18px"> Valable dans les deux sens</label>'
    + '<div style="margin-top:16px">' + gBtn('Ajouter à la grille', 'gtAjouterTrajetOK()', '#16a34a', true) + '</div>');
};
window.gtAjouterTrajetOK = function() {
  const dep = sanitize(gVal('gt-dep'), 120), arr = sanitize(gVal('gt-arr'), 120);
  if (!dep || !arr) { showToast('Départ et arrivée obligatoires', true); return; }
  const b = document.getElementById('gt-bidir');
  gtGarderSaisie();
  GT.extra.push({ depart:dep, arrivee:arr, bidir: !!(b && b.checked) });
  gSheetFermer('gcl-sheet'); gtDessiner(); gtRemettreSaisie();
  showToast('Trajet ajouté — saisissez les prix puis « Enregistrer »');
};
window.gtTypes = function() {
  gtGarderSaisie();
  [['Disney','CDG'],['Disney','Orly'],['Disney','Gare'],['Disney','Chessy'],['Paris','CDG'],['Paris','Orly'],['CDG','Orly']].forEach(function(x){ GT.extra.push({ depart:x[0], arrivee:x[1], bidir:true }); });
  gtDessiner(); gtRemettreSaisie();
  showToast('Trajets types ajoutés — saisissez les prix puis « Enregistrer »');
};
// Conserve ce qui est tapé mais pas encore enregistré quand la grille est redessinée.
function gtGarderSaisie() {
  const gr = gtGroupes(); GT._saisie = {};
  document.querySelectorAll('#gt-body .gt-row').forEach(function(tr){
    const g = gr[parseInt(tr.dataset.g)]; if (!g) return;
    GT._saisie[gtCle(g) + '#' + tr.dataset.v] = [tr.querySelector('.gt-pc').value, tr.querySelector('.gt-pch').value];
  });
}
function gtRemettreSaisie() {
  const gr = gtGroupes(), s = GT._saisie || {};
  document.querySelectorAll('#gt-body .gt-row').forEach(function(tr){
    const g = gr[parseInt(tr.dataset.g)]; if (!g) return;
    const v = s[gtCle(g) + '#' + tr.dataset.v]; if (!v) return;
    tr.querySelector('.gt-pc').value = v[0]; tr.querySelector('.gt-pch').value = v[1];
  });
  GT._saisie = null;
}
window.gtSupprimerTrajet = async function(gi) {
  const g = gtGroupes()[gi]; if (!g) return;
  const ids = Object.keys(g.rows).map(function(k){ return g.rows[k]._id; }).filter(Boolean);
  if (ids.length && !confirm('Supprimer le trajet « ' + g.depart + ' / ' + g.arrivee + ' » et ses ' + ids.length + ' prix ?')) return;
  gtGarderSaisie();
  try {
    for (const id of ids) await gRest('DELETE', gpChemin('tarifs/' + id));
    const k = gtCle(g); GT.extra = GT.extra.filter(function(x){ return gtCle(x) !== k; });
    if (ids.length) { gJournal('Trajet supprimé de la grille — ' + g.depart + ' / ' + g.arrivee); await gpCharger(true); window.gclListe(); }
    gtDessiner(); gtRemettreSaisie();
    showToast('Trajet retiré de la grille');
  } catch(e) { showToast(gErrServ(e), true); }
};
window.gtEnregistrer = async function() {
  if (!gOpt('clients')) { showToast('Option non activée par l\'administrateur', true); return; }
  const gr = gtGroupes(); let n = 0, err = null;
  const lignes = [];
  document.querySelectorAll('#gt-body .gt-row').forEach(function(tr){
    const g = gr[parseInt(tr.dataset.g)]; if (!g) return;
    lignes.push({ g:g, v:tr.dataset.v, id:tr.dataset.id, pc:String(tr.querySelector('.gt-pc').value || '').trim(), pch:String(tr.querySelector('.gt-pch').value || '').trim() });
  });
  for (const l of lignes) {
    try {
      if (l.pc === '' && l.pch === '') { if (l.id) { await gRest('DELETE', gpChemin('tarifs/' + l.id)); n++; } continue; }
      const pc = parseFloat(l.pc.replace(',', '.')) || 0, pch = parseFloat(l.pch.replace(',', '.')) || 0;
      const ex = l.id ? l.g.rows[l.v] : null;
      if (ex && parseFloat(ex.prixClient) === pc && (parseFloat(ex.prixChauffeur) || 0) === pch) continue;   // inchangé
      const data = { clientId: GT.client || '', depart: l.g.depart, arrivee: l.g.arrivee, bidir: l.g.bidir, vehicule: l.v, prixClient: pc, prixChauffeur: pch, updatedAt: new Date().toISOString() };
      if (l.id) await gRest('PATCH', gpChemin('tarifs/' + l.id), data); else await gRest('POST', gpChemin('tarifs'), data);
      n++;
    } catch(e) { err = e; }
  }
  if (err) { showToast(gErrServ(err), true); }
  else {
    const cl = GT.client ? GP.clients.find(function(c){ return c._id === GT.client; }) : null;
    gJT(n ? '✅ Grille tarifaire enregistrée — ' + (cl ? (cl.nom || '') : 'grille générale') : 'Aucune modification à enregistrer');
  }
  GT.extra = [];
  await gpCharger(true); window.gclListe(); gtDessiner();
};
// Fiche client : coordonnées + ses tarifs
window.gclOuvrir = function(id) {
  const c = GP.clients.find(function(x){ return x._id === id; }); if (!c) return;
  const tarifs = GP.tarifs.filter(function(t){ return t.clientId === id; });
  const l = function(a, b){ return b ? '<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #f1f3f5;font-size:14px"><span style="color:#6b7280;flex-shrink:0">' + a + '</span><span style="font-weight:600;text-align:right;word-break:break-word">' + E(b) + '</span></div>' : ''; };
  const h = l('Contact', c.contact) + l('Téléphone', c.tel) + l('Email', c.email) + l('Adresse', c.adresse) + l('SIRET', c.siret) + l('N° TVA', c.tva) + l('Notes', c.notes)
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin:16px 0 6px"><div style="font-size:13px;font-weight:800">💶 Tarifs de ce client</div>'
    + '<button onclick="gtarEditer(\'\',\'' + id + '\')" style="background:#f3e8ff;border:none;border-radius:8px;padding:7px 12px;color:#7e22ce;font-weight:700;font-size:13px;cursor:pointer">+ Tarif</button></div>'
    + (tarifs.length ? tarifs.map(function(t){
        return '<div onclick="gtarEditer(\'' + t._id + '\',\'' + id + '\')" style="border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;margin-bottom:6px;cursor:pointer">'
          + '<div style="font-size:14px;font-weight:700">' + E(t.depart || '') + ' ' + (t.bidir !== false ? '↔' : '→') + ' ' + E(t.arrivee || '') + '</div>'
          + '<div style="font-size:12px;color:#6b7280">' + (t.vehicule ? gVehNom(t.vehicule) : 'Tous véhicules') + ' · client <strong style="color:#b45309">' + gEur(t.prixClient) + '</strong> · chauffeur ' + gEur(t.prixChauffeur) + '</div></div>';
      }).join('') : '<div style="font-size:13px;color:#9ca3af;padding:6px 0">Aucun tarif spécifique — la grille générale s\'applique.</div>')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px">' + gBtn('✏️ Modifier', 'gclEditer(\'' + id + '\')', '#2563eb') + gBtn('🗑 Supprimer', 'gclSupprimer(\'' + id + '\')', '#dc2626') + '</div>';
  gSheet('gcl-sheet', E(c.nom || 'Client'), h);
};
window.gclEditer = function(id) {
  const c = id ? (GP.clients.find(function(x){ return x._id === id; }) || {}) : {};
  window._gclAdr = Array.isArray(c.adressesFrequentes) ? c.adressesFrequentes.map(function(a){ return { nom: a.nom || '', adresse: a.adresse || '' }; }) : [];
  const inp = function(k, type, max, ph, val){ return '<input type="' + (type || 'text') + '" id="gcl-' + k + '" value="' + E(val != null ? val : (c[k] != null ? c[k] : '')) + '" maxlength="' + (max || 200) + '" placeholder="' + E(ph || '') + '" style="' + G_IN + '">'; };
  const f = function(lab, k, type, max, ph, val){ return gChamp(lab, inp(k, type, max, ph, val)); };
  const bloc = function(x){ return '<div style="min-width:0">' + x + '</div>'; };
  const deux = function(a, b){ return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0 10px">' + bloc(a) + bloc(b) + '</div>'; };
  const trois = function(a, b, d){ return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:0 10px">' + bloc(a) + bloc(b) + bloc(d) + '</div>'; };
  const titre = function(t){ return '<div style="font-size:12px;font-weight:800;color:#b8860b;text-transform:uppercase;letter-spacing:.6px;margin:16px 0 4px">' + t + '</div>'; };
  const sel = function(k, opts, val){ return '<select id="gcl-' + k + '" style="' + G_IN + '">' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
  const h = titre('🏢 Informations société')
    + deux(f('Raison sociale *', 'nom', 'text', 200, 'DUEMEA SAS'), f('Nom commercial', 'commercial', 'text', 200, 'DUEMEA'))
    + deux(f('SIRET', 'siret', 'text', 20, '123 456 789 00012'), f('N° TVA intracommunautaire', 'tva', 'text', 20, 'FR12345678901'))
    + f('📍 Adresse principale (remplit le départ auto)', 'adresse', 'text', 300, 'Ex : 40 Av. de la Fosse des Pressoirs, 77700 Magny-le-Hongre')
    + gChamp('📍 Autres adresses fréquentes (départ rapide)',
        '<div id="gcl-adr-liste"></div>'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">'
        +   '<input type="text" id="gcl-adr-nom" maxlength="40" placeholder="Nom court (ex : Université)" style="' + G_IN + ';flex:1;min-width:120px">'
        +   '<input type="text" id="gcl-adr-full" maxlength="250" placeholder="Adresse complète" style="' + G_IN + ';flex:2;min-width:160px">'
        +   '<button type="button" onclick="gclAdrAjouter()" style="background:#b8860b;color:#fff;border:none;border-radius:10px;padding:0 14px;font-weight:700;cursor:pointer">+ Ajouter</button>'
        + '</div><div style="font-size:11px;color:#6b7280;margin-top:4px">Ces adresses seront proposées quand vous choisirez ce client pour un transfert.</div>')
    + trois(f('Code postal', 'cp', 'text', 10, '75001'), f('Ville', 'ville', 'text', 100, 'Paris'), f('Pays', 'pays', 'text', 60, 'France', c.pays || 'France'))
    + titre('👤 Contact principal')
    + deux(f('Nom & prénom', 'contact', 'text', 200, 'Jean Dupont'), f('Poste', 'poste', 'text', 100, 'Responsable transport'))
    + deux(f('Téléphone', 'tel', 'tel', 30, '+33 1 23 45 67 89'), f('Email', 'email', 'email', 200, 'contact@societe.com'))
    + f('Email facturation', 'emailFac', 'email', 200, 'compta@societe.com')
    + titre('💶 Facturation')
    + trois(gChamp('Type', sel('type', [['corporate','🏢 Corporate'],['premium','⭐ Premium'],['standard','Standard'],['particulier','👤 Particulier']], c.type || 'corporate')),
            gChamp('Mode facturation', sel('modeFac', [['mensuel','Mensuel'],['hebdo','Hebdomadaire'],['course','Par course'],['prepaye','Prépayé']], c.modeFac || 'mensuel')),
            gChamp('Délai paiement', sel('delai', [['30','30 jours'],['45','45 jours'],['60','60 jours'],['0','Immédiat']], c.delai != null && c.delai !== '' ? c.delai : '30')))
    + deux(f('Commission (%) — prix chauffeur = prix client − %', 'commission', 'number', 5, 'ex : 20'), f('Référence client interne', 'ref', 'text', 60, 'CLI-001'))
    + gChamp('Notes internes', '<textarea id="gcl-notes" rows="2" maxlength="1000" placeholder="Informations importantes, conditions particulières…" style="' + G_IN + ';resize:vertical">' + E(c.notes || '') + '</textarea>')
    + '<div style="margin-top:16px">' + gBtn('💾 Enregistrer', 'gclEnregistrer(\'' + (id || '') + '\')', '#16a34a', true) + '</div>';
  gSheet('gcl-sheet', id ? 'Modifier le client' : 'Ajouter un client', h);
  gclAdrDessiner();
};
function gclAdrDessiner() {
  const box = document.getElementById('gcl-adr-liste'); if (!box) return;
  const l = window._gclAdr || [];
  box.innerHTML = l.length ? l.map(function(a, i){
    return '<div style="display:flex;align-items:center;gap:8px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:6px 10px;margin-bottom:4px;font-size:12px">'
      + '<b style="white-space:nowrap">' + E(a.nom || 'Adresse') + '</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#4b5563">' + E(a.adresse || '') + '</span>'
      + '<button type="button" onclick="gclAdrRetirer(' + i + ')" style="background:none;border:none;color:#dc2626;cursor:pointer;font-size:14px" aria-label="Retirer">✕</button></div>';
  }).join('') : '<div style="font-size:12px;color:#9ca3af;font-style:italic">Aucune adresse supplémentaire</div>';
}
window.gclAdrAjouter = function() {
  const nom = sanitize(gVal('gcl-adr-nom'), 40), adr = sanitize(gVal('gcl-adr-full'), 250);
  if (!adr) { showToast('Saisissez l\'adresse complète', true); return; }
  window._gclAdr = (window._gclAdr || []).concat([{ nom: nom || adr.slice(0, 30), adresse: adr }]).slice(0, 20);
  const a = document.getElementById('gcl-adr-nom'), b = document.getElementById('gcl-adr-full');
  if (a) a.value = ''; if (b) b.value = '';
  gclAdrDessiner();
};
window.gclAdrRetirer = function(i) { (window._gclAdr || []).splice(i, 1); gclAdrDessiner(); };
window.gclEnregistrer = async function(id) {
  const nom = sanitize(gVal('gcl-nom'), 200);
  if (!nom) { showToast('Nom du client obligatoire', true); return; }
  const email = gVal('gcl-email');
  if (email && !isValidEmail(email)) { showToast('Email invalide', true); return; }
  const emailFac = gVal('gcl-emailFac');
  if (emailFac && !isValidEmail(emailFac)) { showToast('Email de facturation invalide', true); return; }
  const com = parseFloat(gVal('gcl-commission'));
  const data = { nom: nom, contact: sanitize(gVal('gcl-contact'), 200), tel: sanitize(gVal('gcl-tel'), 30), email: sanitize(email, 200),
    adresse: sanitize(gVal('gcl-adresse'), 300), siret: sanitize(gVal('gcl-siret'), 20), tva: sanitize(gVal('gcl-tva'), 20),
    notes: sanitize(gVal('gcl-notes'), 1000),
    commercial: sanitize(gVal('gcl-commercial'), 200), cp: sanitize(gVal('gcl-cp'), 10), ville: sanitize(gVal('gcl-ville'), 100), pays: sanitize(gVal('gcl-pays'), 60),
    poste: sanitize(gVal('gcl-poste'), 100), emailFac: sanitize(emailFac, 200), type: sanitize(gVal('gcl-type'), 20), modeFac: sanitize(gVal('gcl-modeFac'), 20),
    delai: sanitize(gVal('gcl-delai'), 4), commission: (isFinite(com) && com >= 0 && com <= 100) ? com : '', ref: sanitize(gVal('gcl-ref'), 60),
    adressesFrequentes: (window._gclAdr || []).slice(0, 20),
    updatedAt: new Date().toISOString() };
  try {
    if (id) await gRest('PATCH', gpChemin('clients/' + id), data);
    else { data.createdAt = data.updatedAt; await gRest('POST', gpChemin('clients'), data); }
    gSheetFermer('gcl-sheet'); gJT('✅ Client enregistré');
    await gpCharger(true); gclDessiner();
  } catch(e) { showToast((e && (e.status === 401 || e.status === 403)) ? '⚠️ Refusé par le serveur (option non activée ?)' : 'Erreur — réessayez', true); }
};
window.gclSupprimer = async function(id) {
  const c = GP.clients.find(function(x){ return x._id === id; }); if (!c) return;
  const nbT = GP.tarifs.filter(function(t){ return t.clientId === id; }).length;
  if (!confirm('Supprimer le client « ' + (c.nom||'') + ' »' + (nbT ? ' et ses ' + nbT + ' tarif(s)' : '') + ' ?\n\nLes transferts et factures déjà enregistrés ne sont pas modifiés.')) return;
  try {
    await gRest('DELETE', gpChemin('clients/' + id));
    for (const t of GP.tarifs.filter(function(t){ return t.clientId === id; })) { try { await gRest('DELETE', gpChemin('tarifs/' + t._id)); } catch(e) {} }
    for (const t of (GP.tcfg || []).filter(function(t){ return t.clientId === id; })) { try { await gRest('DELETE', gpChemin('tarifs/' + t._id)); } catch(e) {} }
    gSheetFermer('gcl-sheet'); gJT('Client supprimé');
    await gpCharger(true); gclDessiner();
  } catch(e) { showToast('Suppression impossible', true); }
};
window.gtarEditer = function(id, clientId) {
  const t = id ? (GP.tarifs.find(function(x){ return x._id === id; }) || {}) : {};
  const cl = clientId ? GP.clients.find(function(x){ return x._id === clientId; }) : null;
  const h = '<div style="font-size:13px;color:#6b7280;margin-bottom:4px">' + (cl ? 'Client : <strong>' + E(cl.nom || '') + '</strong>' : 'Grille générale (tous les clients)') + '</div>'
    + gChamp('Départ * (mot-clé : « CDG », « Disney », une ville…)', '<input type="text" id="gtar-dep" value="' + E(t.depart || '') + '" maxlength="120" style="' + G_IN + '">')
    + gChamp('Arrivée *', '<input type="text" id="gtar-arr" value="' + E(t.arrivee || '') + '" maxlength="120" style="' + G_IN + '">')
    + '<label style="display:flex;align-items:center;gap:8px;font-size:14px;margin-top:10px;cursor:pointer"><input type="checkbox" id="gtar-bidir"' + (t.bidir !== false ? ' checked' : '') + ' style="width:18px;height:18px"> Valable dans les deux sens</label>'
    + gChamp('Véhicule', '<select id="gtar-veh" style="' + G_IN + '"><option value="">Tous véhicules</option>' + G_VEH_OPTS.map(function(v){ return '<option value="' + v[0] + '"' + (t.vehicule === v[0] ? ' selected' : '') + '>' + v[1] + '</option>'; }).join('') + '</select>')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   '<div>' + gChamp('Prix client TTC (€) *', '<input type="number" id="gtar-pc" step="0.01" min="0" value="' + E(String(t.prixClient != null ? t.prixClient : '')) + '" style="' + G_IN + '">') + '</div>'
    +   '<div>' + gChamp('Prix chauffeur (€)', '<input type="number" id="gtar-pch" step="0.01" min="0" value="' + E(String(t.prixChauffeur != null ? t.prixChauffeur : '')) + '" style="' + G_IN + '">') + '</div>'
    + '</div>'
    + '<div style="display:grid;grid-template-columns:' + (id ? '1fr 1fr' : '1fr') + ';gap:8px;margin-top:16px">' + gBtn('💾 Enregistrer', 'gtarEnregistrer(\'' + (id || '') + '\',\'' + (clientId || '') + '\')', '#16a34a') + (id ? gBtn('🗑 Supprimer', 'gtarSupprimer(\'' + id + '\')', '#dc2626') : '') + '</div>';
  gSheet('gcl-sheet', id ? 'Modifier le tarif' : 'Nouveau tarif', h);
};
window.gtarEnregistrer = async function(id, clientId) {
  const dep = sanitize(gVal('gtar-dep'), 120), arr = sanitize(gVal('gtar-arr'), 120);
  const pc = parseFloat(gVal('gtar-pc'));
  if (!dep || !arr) { showToast('Départ et arrivée obligatoires', true); return; }
  if (!(pc >= 0)) { showToast('Prix client obligatoire', true); return; }
  const bid = document.getElementById('gtar-bidir');
  const data = { clientId: clientId || '', depart: dep, arrivee: arr, bidir: !!(bid && bid.checked), vehicule: gVal('gtar-veh'),
    prixClient: pc, prixChauffeur: parseFloat(gVal('gtar-pch')) || 0, updatedAt: new Date().toISOString() };
  try {
    if (id) await gRest('PATCH', gpChemin('tarifs/' + id), data);
    else await gRest('POST', gpChemin('tarifs'), data);
    gJT('✅ Tarif enregistré');
    await gpCharger(true); gclDessiner();
    gSheetFermer('gcl-sheet');
  } catch(e) { showToast((e && (e.status === 401 || e.status === 403)) ? '⚠️ Refusé par le serveur (option non activée ?)' : 'Erreur — réessayez', true); }
};
window.gtarSupprimer = async function(id) {
  const t = GP.tarifs.find(function(x){ return x._id === id; }); if (!t) return;
  if (!confirm('Supprimer ce tarif ?')) return;
  try {
    await gRest('DELETE', gpChemin('tarifs/' + id));
    gJT('Tarif supprimé');
    await gpCharger(true); gclDessiner();
    gSheetFermer('gcl-sheet');
  } catch(e) { showToast('Suppression impossible', true); }
};

// ═══════════════════════════════════════════════════════════════════════════
//  MODULE 3 — MA FACTURATION (factures clients au nom de la société du gérant)
// ═══════════════════════════════════════════════════════════════════════════
const GF = { lignes: [], coche: {}, soc: null };

window.renderGerantFacturation = async function() {
  const root = document.getElementById('gf-root'); if (!root) return;
  if (!gOpt('facturation')) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Option non activée par l\'administrateur.</div>'; return; }
  root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>';
  await gpCharger(true);
  GF.soc = await gMaSociete();
  const d = new Date(), deb = new Date(d.getFullYear(), d.getMonth(), 1);
  const err = gErreurPrive();
  root.innerHTML = gBandeauPrive('Vos factures sont émises au nom de <strong>' + E(GF.soc.nom || 'votre société') + '</strong> et ne sont visibles que par vous.')
    + (err ? '<div style="background:var(--red-dim);color:var(--red);border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:12px">⚠️ ' + E(err) + '</div>' : '')
    + ((!GF.soc.siret || !GF.soc.adresse) ? '<div style="background:rgba(217,119,6,0.12);border:1px solid rgba(217,119,6,0.4);border-radius:10px;padding:10px 12px;font-size:12px;color:var(--white);margin-bottom:12px">⚠️ SIRET ou adresse de votre société manquant : demandez à l\'administrateur de compléter votre fiche, ces mentions sont obligatoires sur une facture.</div>' : '')
    + '<div class="sec"><div class="sec-h"><div class="sec-t">🧾 Nouvelle facture</div></div>'
    +   '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;padding:4px">'
    +     '<div class="fld"><label>Client</label><select id="gf-client" class="fsel" style="width:100%"><option value="">— Choisir —</option>' + GP.clients.map(function(c){ return '<option value="' + c._id + '">' + E(c.nom || '') + '</option>'; }).join('') + '<option value="__sans">Transferts sans client</option></select></div>'
    +     '<div class="fld"><label>Du</label><input type="date" id="gf-du" class="fsel" style="width:100%" value="' + gJourStr(deb) + '"></div>'
    +     '<div class="fld"><label>Au</label><input type="date" id="gf-au" class="fsel" style="width:100%" value="' + gJourStr(d) + '"></div>'
    +   '</div>'
    +   '<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);padding:8px 4px;cursor:pointer"><input type="checkbox" id="gf-tous" style="width:17px;height:17px"> Inclure aussi les transferts non terminés</label>'
    +   '<div style="padding:4px"><button onclick="gfChercher()" class="btn btn-p"><i class="fas fa-search"></i> Rechercher les transferts</button></div>'
    +   '<div id="gf-resultat" style="padding:4px"></div>'
    + '</div>'
    + '<div class="sec" style="margin-top:16px"><div class="sec-h"><div class="sec-t">📚 Factures émises</div><span style="font-size:12px;color:var(--muted)">' + GP.factures.length + '</span></div><div id="gf-histo" style="padding:4px"></div></div>';
  gfHisto();
};
window.gfChercher = async function() {
  const box = document.getElementById('gf-resultat'); if (!box) return;
  const clientId = gVal('gf-client'), du = gVal('gf-du'), au = gVal('gf-au');
  if (!clientId) { showToast('Choisissez un client', true); return; }
  if (!du || !au || du > au) { showToast('Période invalide', true); return; }
  box.innerHTML = '<div style="padding:16px;text-align:center;color:var(--muted)">Recherche…</div>';
  await gpCharger(true);
  if (GP.erreur) { box.innerHTML = '<div style="color:var(--red);font-size:13px;padding:10px 0">⚠️ ' + E(gErreurPrive()) + '</div>'; return; }
  const tousStatuts = !!(document.getElementById('gf-tous') || {}).checked;
  const mine = await gMesTransferts();
  GF.lignes = mine.filter(function(c){
    const j = (c.datetime||'').slice(0,10);
    if (!j || j < du || j > au) return false;
    if (G_MORTS.indexOf(c.statut) >= 0) return false;
    if (!tousStatuts && G_FINIS.indexOf(c.statut) < 0) return false;
    const p = c._priv || {};
    if (p.factureRef) return false;                       // déjà facturé → jamais deux fois
    return clientId === '__sans' ? !p.clientId : p.clientId === clientId;
  }).sort(function(a,b){ return String(a.datetime||'').localeCompare(String(b.datetime||'')); });
  GF.coche = {};
  GF.lignes.forEach(function(c){ GF.coche[c._id] = (parseFloat(c.prix) || 0) > 0; });
  gfResultat();
};
function gfResultat() {
  const box = document.getElementById('gf-resultat'); if (!box) return;
  if (!GF.lignes.length) { box.innerHTML = '<div style="padding:18px 8px;text-align:center;color:var(--muted);font-size:13px">Aucun transfert à facturer sur cette période pour ce client<br>(les transferts déjà facturés n\'apparaissent plus).</div>'; return; }
  let total = 0, nb = 0;
  const lignes = GF.lignes.map(function(c){
    const prix = parseFloat(c.prix) || 0, on = !!GF.coche[c._id];
    if (on) { total += prix; nb++; }
    return '<label style="display:flex;align-items:center;gap:10px;padding:9px 2px;border-top:1px solid var(--border);cursor:pointer">'
      + '<input type="checkbox"' + (on ? ' checked' : '') + ' onchange="gfCocher(\'' + c._id + '\',this.checked)" style="width:19px;height:19px;flex-shrink:0">'
      + '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:700;color:var(--white);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(new Date(c.datetime).toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit' })) + ' · ' + E((c.depart||c.lieu||'?') + ' → ' + (c.arrivee||'?')) + '</div>'
      + '<div style="font-size:11px;color:var(--muted)">' + E(gaNomPassager(c)) + (G_FINIS.indexOf(c.statut) < 0 ? ' · <span style="color:var(--orange)">non terminé</span>' : '') + '</div></div>'
      + '<div style="flex-shrink:0;font-size:14px;font-weight:800;color:' + (prix > 0 ? 'var(--gold)' : 'var(--red)') + '">' + (prix > 0 ? gEur(prix) : 'prix ?') + '</div></label>';
  }).join('');
  box.innerHTML = '<div style="margin-top:12px">' + lignes + '</div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding:12px;background:var(--card2);border-radius:12px">'
    +   '<div><div style="font-size:12px;color:var(--muted)">' + nb + ' transfert(s) sélectionné(s)</div><div style="font-size:20px;font-weight:800;color:var(--white)">' + gEur(total) + ' TTC</div></div>'
    +   '<button onclick="gfGenerer()" class="btn btn-p"' + (nb ? '' : ' disabled') + '><i class="fas fa-file-invoice"></i> Générer la facture</button>'
    + '</div>';
}
window.gfCocher = function(id, on) { GF.coche[id] = !!on; gfResultat(); };

window.gfGenerer = async function() {
  const sel = GF.lignes.filter(function(c){ return GF.coche[c._id]; });
  if (!sel.length) { showToast('Aucun transfert sélectionné', true); return; }
  if (sel.some(function(c){ return !((parseFloat(c.prix) || 0) > 0); })) { showToast('Un transfert sélectionné n\'a pas de prix client — complétez-le dans Mon dispatch', true); return; }
  const clientId = gVal('gf-client');
  const cl = clientId && clientId !== '__sans' ? GP.clients.find(function(x){ return x._id === clientId; }) : null;
  if (!confirm('Générer la facture pour ' + sel.length + ' transfert(s) ?\n\nIls seront marqués comme facturés et ne pourront plus être facturés une seconde fois.')) return;
  // Relecture stricte du compteur et des fiches privées juste avant d'émettre.
  await gpCharger(true);
  if (GP.erreur) { showToast('⚠️ ' + gErreurPrive(), true); return; }
  if (sel.some(function(c){ return GP.priv[c._id] && GP.priv[c._id].factureRef; })) { showToast('Un de ces transferts vient d\'être facturé — relancez la recherche', true); return; }
  const annee = new Date().getFullYear();
  const cle = 'facture_' + annee;
  const num = (parseInt(GP.compteurs[cle]) || 0) + 1;
  const numero = (String((GP.parametres||{}).prefixe||'F').replace(/[^A-Z0-9]/gi,'').slice(0,6) || 'F') + annee + '-' + String(num).padStart(4, '0');
  const soc = GF.soc || await gMaSociete();
  let totalTTC = 0;
  const lignes = sel.map(function(c){
    const ttc = Math.round((parseFloat(c.prix) || 0) * 100) / 100; totalTTC += ttc;
    return { courseId: c._id, date: c.datetime || '', trajet: (c.depart||c.lieu||'') + ' → ' + (c.arrivee||''), passager: gaNomPassager(c), ref: c.ref || '', vehicule: c.vehicule || '', ttc: ttc };
  });
  totalTTC = Math.round(totalTTC * 100) / 100;
  // Les prix saisis sont TTC : on en extrait le HT et la TVA (jamais ajoutée par-dessus).
  const totalHT = soc.tvaApplicable ? Math.round(totalTTC / (1 + TVA) * 100) / 100 : totalTTC;
  const fact = {
    numero: numero, date: new Date().toISOString(), du: gVal('gf-du'), au: gVal('gf-au'),
    clientId: cl ? cl._id : '', clientNom: cl ? (cl.nom || '') : 'Client',
    client: cl ? { nom: cl.nom||'', adresse: cl.adresse||'', siret: cl.siret||'', tva: cl.tva||'', contact: cl.contact||'' } : { nom:'Client' },
    emetteur: soc, lignes: lignes, tvaApplicable: !!soc.tvaApplicable,
    totalHT: totalHT, tva: Math.round((totalTTC - totalHT) * 100) / 100, totalTTC: totalTTC, payee: false
  };
  try {
    await gRest('PUT', gpChemin('compteurs/' + cle), num);
    const r = await gRest('POST', gpChemin('factures'), fact);
    fact._id = r && r.name;
    for (const l of lignes) {
      const priv = Object.assign({}, GP.priv[l.courseId] || {}, { factureRef: numero, factureId: fact._id || '', factureLe: fact.date });
      try { await gRest('PATCH', gpChemin('courses_priv/' + l.courseId), { factureRef: numero, factureId: fact._id || '', factureLe: fact.date }); GP.priv[l.courseId] = priv; } catch(e) {}
    }
    gJT('✅ Facture ' + numero + ' créée');
    await gpCharger(true);
    GF.lignes = []; gfResultat(); gfHisto();
    gfImprimer(fact);
  } catch(e) { showToast((e && (e.status === 401 || e.status === 403)) ? '⚠️ Refusé par le serveur (option non activée ?)' : 'Erreur lors de la création de la facture', true); }
};
function gfHisto() {
  const box = document.getElementById('gf-histo'); if (!box) return;
  if (!GP.factures.length) { box.innerHTML = '<div style="padding:16px 8px;text-align:center;color:var(--muted);font-size:13px">Aucune facture émise.</div>'; return; }
  box.innerHTML = GP.factures.map(function(f){
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 2px;border-top:1px solid var(--border);flex-wrap:wrap">'
      + '<div style="min-width:0;flex:1"><div style="font-size:14px;font-weight:800;color:var(--white)">' + E(f.numero || '') + ' · ' + E(f.clientNom || '') + '</div>'
      + '<div style="font-size:12px;color:var(--muted)">' + E(f.date ? new Date(f.date).toLocaleDateString('fr-FR') : '') + ' · ' + ((f.lignes||[]).length) + ' transfert(s) · <strong style="color:var(--gold)">' + gEur(f.totalTTC) + '</strong> · ' + (f.payee ? '<span style="color:var(--green)">payée ✓</span>' : '<span style="color:var(--orange)">en attente</span>') + '</div></div>'
      + '<div style="display:flex;gap:6px;flex-shrink:0">'
      +   '<button onclick="gfVoir(\'' + f._id + '\')" class="btn btn-ghost btn-sm" aria-label="Voir / imprimer">🖨️</button>'
      +   '<button onclick="gfPayee(\'' + f._id + '\')" class="btn btn-ghost btn-sm" aria-label="Basculer payée">' + (f.payee ? '↩︎' : '✓ Payée') + '</button>'
      +   '<button onclick="gfSupprimer(\'' + f._id + '\')" class="btn btn-ghost btn-sm" style="color:var(--red)" aria-label="Supprimer">🗑</button>'
      + '</div></div>';
  }).join('');
}
window.gfVoir = function(id) { const f = GP.factures.find(function(x){ return x._id === id; }); if (f) gfImprimer(f); };
window.gfPayee = async function(id) {
  const f = GP.factures.find(function(x){ return x._id === id; }); if (!f) return;
  try { await gRest('PATCH', gpChemin('factures/' + id), { payee: !f.payee, payeeLe: !f.payee ? new Date().toISOString() : null }); f.payee = !f.payee; gfHisto(); }
  catch(e) { showToast('Erreur — réessayez', true); }
};
window.gfSupprimer = async function(id) {
  const f = GP.factures.find(function(x){ return x._id === id; }); if (!f) return;
  if (!confirm('Supprimer la facture ' + (f.numero||'') + ' ?\n\nSes transferts redeviendront facturables. Le numéro ne sera pas réutilisé.')) return;
  try {
    for (const l of (f.lignes || [])) {
      const p = GP.priv[l.courseId];
      if (p && p.factureRef === f.numero) { try { await gRest('PATCH', gpChemin('courses_priv/' + l.courseId), { factureRef:null, factureId:null, factureLe:null }); } catch(e) {} }
    }
    await gRest('DELETE', gpChemin('factures/' + id));
    gJT('Facture supprimée');
    await gpCharger(true); gfHisto();
  } catch(e) { showToast('Suppression impossible', true); }
};
function gfImprimer(f) {
  const em = f.emetteur || {}, cl = f.client || {};
  const lignes = (f.lignes || []).map(function(l){
    const ht = f.tvaApplicable ? (l.ttc / (1 + TVA)) : l.ttc;
    return '<tr><td>' + E(l.date ? new Date(l.date).toLocaleDateString('fr-FR') : '') + '</td><td>' + E(l.trajet || '') + (l.passager ? '<br><span class="s">' + E(l.passager) + '</span>' : '') + '</td><td class="r">' + ht.toFixed(2) + ' €</td></tr>';
  }).join('');
  const per = (f.du && f.au) ? ('Période du ' + new Date(f.du + 'T12:00:00').toLocaleDateString('fr-FR') + ' au ' + new Date(f.au + 'T12:00:00').toLocaleDateString('fr-FR')) : '';
  openPrintableDoc('<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Facture ' + E(f.numero || '') + '</title><style>'
    + 'body{font-family:Helvetica,Arial,sans-serif;color:#111;margin:0;padding:32px;font-size:13px}h1{font-size:26px;margin:0 0 4px}'
    + '.top{display:flex;justify-content:space-between;gap:24px;margin-bottom:28px}.bx{font-size:12px;line-height:1.6}.bx strong{font-size:14px}'
    + '.cl{background:#f6f6f6;border-radius:8px;padding:12px 14px;min-width:220px}table{width:100%;border-collapse:collapse;margin-top:10px}'
    + 'th{text-align:left;font-size:11px;text-transform:uppercase;color:#666;border-bottom:2px solid #111;padding:8px 6px}td{padding:8px 6px;border-bottom:1px solid #e5e5e5;vertical-align:top}'
    + '.r{text-align:right;white-space:nowrap}.s{color:#777;font-size:11px}.tot{margin-top:16px;margin-left:auto;width:260px}.tot div{display:flex;justify-content:space-between;padding:5px 0}'
    + '.tot .f{border-top:2px solid #111;font-size:16px;font-weight:800;margin-top:4px;padding-top:8px}.pied{margin-top:36px;font-size:10.5px;color:#666;line-height:1.6}'
    + '@media print{body{padding:12mm}}</style></head><body>'
    + '<div class="top"><div class="bx"><strong>' + E(em.nom || '') + '</strong><br>' + E(em.adresse || '') + (em.siret ? '<br>SIRET : ' + E(em.siret) : '') + (em.tva ? '<br>TVA : ' + E(em.tva) : '') + (em.tel ? '<br>' + E(em.tel) : '') + (em.email ? '<br>' + E(em.email) : '') + '</div>'
    + '<div class="bx" style="text-align:right"><h1>FACTURE</h1>N° ' + E(f.numero || '') + '<br>Date : ' + E(f.date ? new Date(f.date).toLocaleDateString('fr-FR') : '') + (per ? '<br>' + E(per) : '') + '</div></div>'
    + '<div class="cl bx" style="margin-left:auto;width:max-content;max-width:60%"><span class="s">Facturé à</span><br><strong>' + E(cl.nom || '') + '</strong>' + (cl.contact ? '<br>' + E(cl.contact) : '') + (cl.adresse ? '<br>' + E(cl.adresse) : '') + (cl.siret ? '<br>SIRET : ' + E(cl.siret) : '') + (cl.tva ? '<br>TVA : ' + E(cl.tva) : '') + '</div>'
    + '<table><thead><tr><th>Date</th><th>Prestation de transport</th><th class="r">Montant ' + (f.tvaApplicable ? 'HT' : '') + '</th></tr></thead><tbody>' + lignes + '</tbody></table>'
    + '<div class="tot"><div><span>' + (f.tvaApplicable ? 'Total HT' : 'Total') + '</span><span>' + (parseFloat(f.totalHT)||0).toFixed(2) + ' €</span></div>'
    + (f.tvaApplicable ? '<div><span>TVA 10 %</span><span>' + (parseFloat(f.tva)||0).toFixed(2) + ' €</span></div>' : '')
    + '<div class="f"><span>' + (f.tvaApplicable ? 'Total TTC' : 'Net à payer') + '</span><span>' + (parseFloat(f.totalTTC)||0).toFixed(2) + ' €</span></div></div>'
    + '<div class="pied">' + (f.tvaApplicable ? '' : 'TVA non applicable — art. 293 B du CGI.<br>') + (em.iban ? 'Règlement par virement — IBAN : ' + E(em.iban) + '<br>' : '')
    + (((GP.parametres||{}).mentions) ? E(GP.parametres.mentions) + '<br>' : '') + ((parseInt((GP.parametres||{}).delai) > 0) ? 'Paiement à ' + parseInt(GP.parametres.delai) + ' jours.' : 'Paiement à réception.') + ' En cas de retard, pénalités au taux légal en vigueur et indemnité forfaitaire de recouvrement de 40 €.</div>'
    + '</body></html>');
}


// ── Véhicules du gérant (option « Ajouter des véhicules », activée par l'admin) ──
window.gvehEditer = function(id) {
  if(!gOpt('vehicules')) { showToast('Option « Ajouter des véhicules » non activée par l\'administrateur', true); return; }
  const g = window._gerantCache || {};
  const v = id ? ((g.mesVehicules||[]).find(x => x._id === id) || {}) : {};
  if(id && (v.societe||'').trim() !== (g.socNom||'')) { showToast('Véhicule hors de votre société', true); return; }
  const types = [['berline','Berline'],['eco','Éco'],['van','Van'],['sprinter','Sprinter'],['bus','Bus'],['pmr','Van PMR'],['limousine','Limousine']];
  const h = '<div style="font-size:12px;color:#2563eb;background:#eff6ff;border-radius:8px;padding:8px 10px;margin-bottom:4px">👔 Société : <b>' + E(g.socNom || '') + '</b> (imposée)</div>'
    + gChamp('Marque *', '<input type="text" id="gveh-marque" value="' + E(v.marque || '') + '" maxlength="50" style="' + G_IN + '">')
    + gChamp('Modèle', '<input type="text" id="gveh-modele" value="' + E(v.modele || '') + '" maxlength="50" style="' + G_IN + '">')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   '<div>' + gChamp('Immatriculation', '<input type="text" id="gveh-immat" value="' + E(v.immat || '') + '" maxlength="20" style="' + G_IN + ';text-transform:uppercase">') + '</div>'
    +   '<div>' + gChamp('Année', '<input type="number" id="gveh-annee" min="1990" max="2100" value="' + E(String(v.annee || '')) + '" style="' + G_IN + '">') + '</div>'
    + '</div>'
    + gChamp('Type', '<select id="gveh-type" style="' + G_IN + '">' + types.map(function(t){ return '<option value="' + t[0] + '"' + ((v.type || 'berline') === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>')
    + gChamp('Kilométrage', '<input type="number" id="gveh-km" min="0" value="' + E(String(v.km || '')) + '" style="' + G_IN + '">')
    + co2ChampsHtml('gveh', v, G_IN)
    + '<div style="margin-top:16px">' + gBtn('💾 Enregistrer', 'gvehEnregistrer(\'' + (id || '') + '\')', '#16a34a', true) + '</div>';
  gSheet('gveh-sheet', id ? 'Modifier le véhicule' : 'Ajouter un véhicule', h);
  co2MajChamps('gveh');
};
window.gvehEnregistrer = async function(id) {
  if(!gOpt('vehicules')) { showToast('Option non activée par l\'administrateur', true); return; }
  const g = window._gerantCache || {};
  if(!g.socNom) { showToast('Aucune société associée à votre compte', true); return; }
  const marque = sanitize(gVal('gveh-marque'), 50);
  if(!marque) { showToast('Marque obligatoire', true); return; }
  const data = { marque: marque, modele: sanitize(gVal('gveh-modele'), 50), immat: sanitize(gVal('gveh-immat'), 20).toUpperCase(),
    annee: gVal('gveh-annee'), type: gVal('gveh-type') || 'berline', societe: g.socNom, updatedAt: new Date().toISOString() };
  Object.assign(data, co2LireChamps('gveh'), { km: gVal('gveh-km') });
  try {
    if(id) await gRest('PATCH', 'vehicules/' + id, data);
    else {
      // CRÉATION par le service sécurisé : il vérifie la société, l'abonnement et la capacité (faille F3 fermée).
      if(typeof window.aboService !== 'function') { showToast('Service indisponible — réessayez', true); return; }
      let cree;
      try { cree = await window.aboService({ action: 'creer_vehicule', vehicule: { marque: data.marque, modele: data.modele, immat: data.immat, annee: data.annee, type: data.type } }); }
      catch(ex) { showToast('⚠️ ' + (typeof window.aboMessage === 'function' ? window.aboMessage(ex) : 'Création refusée'), true); return; }
      // Les autres informations (kilométrage, motorisation, CO₂) sont ajoutées ensuite comme une modification.
      const reste = Object.assign({}, data); ['marque','modele','immat','annee','type','societe'].forEach(function(k){ delete reste[k]; });
      if(cree && cree.vehiculeId) { try { await gRest('PATCH', 'vehicules/' + cree.vehiculeId, reste); } catch(e) {} }
    }
    try { fbInvalidate('vehicules'); } catch(e){}
    gSheetFermer('gveh-sheet'); gJT('Véhicule enregistré ✓');
    renderGerantVehicules();
  } catch(e) { showToast((e && (e.status === 401 || e.status === 403)) ? '⚠️ Refusé par le serveur (option non activée ?)' : 'Erreur — réessayez', true); }
};
window.gvehSupprimer = async function(id) {
  if(!gOpt('vehicules')) { showToast('Option non activée par l\'administrateur', true); return; }
  const g = window._gerantCache || {};
  const v = (g.mesVehicules||[]).find(x => x._id === id);
  if(!v || (v.societe||'').trim() !== (g.socNom||'')) { showToast('Véhicule hors de votre société', true); return; }
  if(!confirm('Supprimer le véhicule ' + ((v.marque||'') + ' ' + (v.modele||'')).trim() + (v.immat ? ' (' + v.immat + ')' : '') + ' ?')) return;
  try {
    await gRest('DELETE', 'vehicules/' + id);
    try { fbInvalidate('vehicules'); } catch(e){}
    gJT('Véhicule supprimé'); renderGerantVehicules();
  } catch(e) { showToast('Suppression impossible', true); }
};

// ═══════════════════════════════════════════════════════════════════════════
//  PAGES PRIVÉES SUPPLÉMENTAIRES DU GÉRANT (une case admin par page)
//  Planning · Pointage · Rapports · Historique · Sous-traitants · Paramètres
//  Tout est rangé dans /gerant_data/{uid}/… : lisible par le gérant SEUL.
// ═══════════════════════════════════════════════════════════════════════════
function gRefus(root) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Option non activée par l\'administrateur.</div>'; }
function gCharg(root) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>'; }
function gCarte(html, extra) { return '<div style="background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:14px;margin-bottom:10px;' + (extra || '') + '">' + html + '</div>'; }
function gErrServ(e) { return (e && (e.status === 401 || e.status === 403)) ? '⚠️ Refusé par le serveur (option non activée, ou règles pas à jour)' : 'Erreur — réessayez'; }
async function gEquipe() {
  let tous = [];
  try { tous = await fbGet('chauffeurs') || []; } catch(e) {}
  const soc = (SESSION.socNom || '').trim();
  return tous.filter(function(c){ return soc && (c.soc_nom || '').trim() === soc && !c.archived; })
    .sort(function(a,b){ return String(a.prenom||'').localeCompare(String(b.prenom||''), 'fr'); });
}
function gNomCh(c) { return ((c.prenom || '') + (c.nom ? ' ' + c.nom : '')).trim(); }

// ── Journal privé (page « Historique ») ─────────────────────────────────────
async function gJournal(texte, courseId) {
  try {
    if (!gOpt('historique') || !texte) return;
    let t = String(texte).replace(/^[✅🙋⭐💾📧\s]+/u, '');
    const c = courseId ? (GA.liste || []).find(function(x){ return x._id === courseId; }) : null;
    if (c) t += ' — ' + (c.datetime ? new Date(c.datetime).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) + ' ' : '') + (c.depart || c.lieu || '?') + ' → ' + (c.arrivee || '?');
    await gRest('POST', gpChemin('journal'), { t: sanitize(t, 300), at: new Date().toISOString(), par: sanitize(SESSION.name || '', 80) });
    GP.at = 0;
  } catch(e) {}
}
function gJT(msg, courseId) { showToast(msg); gJournal(msg, courseId); }
window.gJournal = gJournal;

const GH = { q: '' };
window.renderGerantHistorique = async function() {
  const root = document.getElementById('ghi-root'); if (!root) return;
  if (!gOpt('historique')) return gRefus(root);
  gCharg(root); await gpCharger(true);
  const err = gErreurPrive();
  root.innerHTML = gBandeauPrive('Journal privé de vos actions — visible par vous seul.')
    + (err ? gCarte(E(err)) : '')
    + '<input type="text" id="ghi-q" placeholder="🔎 Rechercher dans l\'historique…" value="' + E(GH.q) + '" oninput="ghiListe()" style="' + G_IN + ';margin-bottom:12px">'
    + '<div id="ghi-liste"></div>';
  ghiListe();
};
window.ghiListe = function() {
  const box = document.getElementById('ghi-liste'); if (!box) return;
  GH.q = gVal('ghi-q'); const q = gNorm(GH.q);
  const l = (GP.journal || []).filter(function(j){ return !q || gNorm(j.t).indexOf(q) >= 0; }).slice(0, 300);
  if (!l.length) { box.innerHTML = gCarte('<div style="text-align:center;color:var(--muted)">' + (q ? 'Aucun résultat.' : 'Aucune action enregistrée pour le moment.') + '</div>'); return; }
  let jour = '';
  box.innerHTML = l.map(function(j){
    const d = new Date(j.at), js = d.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' });
    const tete = js !== jour ? '<div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin:14px 0 6px">' + E(js) + '</div>' : '';
    jour = js;
    return tete + '<div style="display:flex;gap:10px;padding:9px 0;border-bottom:1px solid var(--border2);font-size:13px;color:var(--white)">'
      + '<span style="color:var(--muted);flex-shrink:0;font-variant-numeric:tabular-nums">' + d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }) + '</span><span style="min-width:0">' + E(j.t || '') + '</span></div>';
  }).join('');
};

// ── Planning (semaine, par chauffeur) ───────────────────────────────────────
const GPL = { lundi: null };
function gplLundi(d) { const x = new Date(d); x.setHours(12,0,0,0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
window.gplDecaler = function(n) { const d = new Date(GPL.lundi); d.setDate(d.getDate() + n * 7); GPL.lundi = n === 0 ? gplLundi(new Date()) : d; window.renderGerantPlanning(true); };
window.renderGerantPlanning = async function(sansCharger) {
  const root = document.getElementById('gpl-root'); if (!root) return;
  if (!gOpt('planning')) return gRefus(root);
  if (!GPL.lundi) GPL.lundi = gplLundi(new Date());
  if (!sansCharger || !GA.liste.length) { gCharg(root); try { GA.liste = await gMesTransferts(); } catch(e) {} }
  const jours = []; for (let i = 0; i < 7; i++) { const d = new Date(GPL.lundi); d.setDate(d.getDate() + i); jours.push(d); }
  const cles = jours.map(gJourStr), auj = gJourStr(new Date());
  const sem = GA.liste.filter(function(c){ const j = (c.datetime || '').slice(0,10); return cles.indexOf(j) >= 0 && G_MORTS.indexOf(c.statut) < 0; });
  const lignes = {};
  sem.forEach(function(c){ const n = c.chauffeur || '— À assigner'; (lignes[n] = lignes[n] || []).push(c); });
  const noms = Object.keys(lignes).sort(function(a,b){ return a.charAt(0) === '—' ? -1 : b.charAt(0) === '—' ? 1 : a.localeCompare(b, 'fr'); });
  const fin = jours[6];
  let h = gBandeauPrive('Planning privé de vos transferts — visible par vous seul.')
    + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">'
    + '<button onclick="gplDecaler(-1)" class="btn btn-ghost btn-sm" aria-label="Semaine précédente">‹</button>'
    + '<div style="flex:1;font-size:16px;font-weight:800;color:var(--white);min-width:0">Semaine du ' + jours[0].getDate() + ' au ' + fin.toLocaleDateString('fr-FR', { day:'numeric', month:'long' }) + '</div>'
    + '<button onclick="gplDecaler(1)" class="btn btn-ghost btn-sm" aria-label="Semaine suivante">›</button>'
    + '<button onclick="gplDecaler(0)" class="btn btn-ghost btn-sm">Cette semaine</button></div>'
    + '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">' + sem.length + ' transfert' + (sem.length > 1 ? 's' : '') + ' · ' + noms.filter(function(n){ return n.charAt(0) !== '—'; }).length + ' chauffeur(s)</div>';
  if (!sem.length) { root.innerHTML = h + gCarte('<div style="text-align:center;color:var(--muted)">Aucun transfert cette semaine.</div>'); return; }
  h += '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--border2);border-radius:12px;background:var(--card)"><table style="border-collapse:collapse;min-width:860px;width:100%;font-size:12px">'
    + '<thead><tr><th style="position:sticky;left:0;background:var(--card);text-align:left;padding:8px;min-width:110px;color:var(--muted);z-index:1">Chauffeur</th>'
    + jours.map(function(d, i){ return '<th style="padding:8px 4px;min-width:104px;color:' + (cles[i] === auj ? 'var(--gold)' : 'var(--muted)') + ';text-transform:capitalize">' + d.toLocaleDateString('fr-FR', { weekday:'short', day:'numeric' }) + '</th>'; }).join('') + '</tr></thead><tbody>'
    + noms.map(function(n){
        return '<tr><td style="position:sticky;left:0;background:var(--card);padding:8px;font-weight:700;color:' + (n.charAt(0) === '—' ? '#d97706' : 'var(--white)') + ';border-top:1px solid var(--border2);vertical-align:top;z-index:1">' + E(n) + '<div style="font-weight:400;color:var(--muted);font-size:11px">' + lignes[n].length + ' transfert(s)</div></td>'
          + cles.map(function(j){
              const l = lignes[n].filter(function(c){ return (c.datetime || '').slice(0,10) === j; }).sort(function(a,b){ return String(a.datetime).localeCompare(String(b.datetime)); });
              return '<td style="padding:4px;border-top:1px solid var(--border2);border-left:1px solid var(--border2);vertical-align:top">' + l.map(function(c){
                const col = gCoulCourse(c);
                return '<div onclick="gaDetail(\'' + c._id + '\')" style="background:' + col + ';color:' + texteLisible(col) + ';border-radius:7px;padding:5px 6px;margin-bottom:4px;cursor:pointer;line-height:1.25"><b>' + E((c.datetime || '').slice(11,16)) + '</b><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:96px">' + E(raccourcirLieu(c.depart || c.lieu || '?') + ' / ' + raccourcirLieu(c.arrivee || '?')) + '</div></div>';
              }).join('') + '</td>';
            }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  root.innerHTML = h;
  // Sur téléphone : amener la colonne d'aujourd'hui à l'écran.
  try { const k = cles.indexOf(auj), bx = root.querySelector('div[style*="overflow-x"]'); if (k > 0 && bx) bx.scrollLeft = Math.max(0, (k - 1) * 104); } catch(e) {}
};
// Couleur d'un transfert : une couleur stable par client (comme le dispatch MOBILEA).
const G_PALETTE = ['#2563eb','#7c3aed','#0891b2','#b45309','#be185d','#15803d','#4338ca','#c2410c','#0f766e','#a16207'];
function gCoulCourse(c) {
  if (G_MORTS.indexOf(c.statut) >= 0) return '#9ca3af';
  const n = gNorm((c._priv && c._priv.clientNom) || c.client || 'x'); let s = 0;
  for (let i = 0; i < n.length; i++) s = (s * 31 + n.charCodeAt(i)) % 9973;
  return G_PALETTE[s % G_PALETTE.length];
}

// ── Pointage & véhicules (privé) ────────────────────────────────────────────
const GPT = { jour: gJourStr(new Date()), equipe: [], veh: [], pub: [] };
window.gptDecaler = function(n) { const d = new Date(GPT.jour + 'T12:00:00'); d.setDate(d.getDate() + n); GPT.jour = n === 0 ? gJourStr(new Date()) : gJourStr(d); window.renderGerantPointage(); };
window.gptJour = function(v) { if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { GPT.jour = v; window.renderGerantPointage(); } };
window.renderGerantPointage = async function() {
  const root = document.getElementById('gpt-root'); if (!root) return;
  if (!gOpt('pointage')) return gRefus(root);
  gCharg(root); await gpCharger(true);
  GPT.equipe = await gEquipe();
  try { const v = await fbGet('vehicules') || []; const soc = (SESSION.socNom || '').trim(); GPT.veh = v.filter(function(x){ return (x.societe || '').trim() === soc; }); } catch(e) { GPT.veh = []; }
  try { GPT.pub = await fbGet('pointages') || []; } catch(e) { GPT.pub = []; }
  const mois = GPT.jour.slice(0,7).replace('-', '');
  const err = gErreurPrive();
  let h = gBandeauPrive('Pointage privé de vos chauffeurs — visible par vous seul.') + (err ? gCarte(E(err)) : '')
    + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap">'
    + '<button onclick="gptDecaler(-1)" class="btn btn-ghost btn-sm" aria-label="Jour précédent">‹</button>'
    + '<input type="date" value="' + GPT.jour + '" onchange="gptJour(this.value)" style="' + G_IN + ';width:auto;flex:1;min-width:150px">'
    + '<button onclick="gptDecaler(1)" class="btn btn-ghost btn-sm" aria-label="Jour suivant">›</button>'
    + '<button onclick="gptDecaler(0)" class="btn btn-ghost btn-sm">Aujourd\'hui</button></div>';
  if (!GPT.equipe.length) { root.innerHTML = h + gCarte('<div style="text-align:center;color:var(--muted)">Aucun chauffeur dans votre société.</div>'); return; }
  h += GPT.equipe.map(function(ch){
    const cle = clePointage(GPT.jour, ch._id);
    const p = (GP.pointages || {})[cle], pub = GPT.pub.find(function(x){ return x._id === cle; });
    let totMois = 0;
    Object.keys(GP.pointages || {}).forEach(function(k){ if (k.indexOf(mois) === 0 && k.slice(9) === cle.slice(9)) totMois += parseFloat(GP.pointages[k].heures) || 0; });
    const src = p || pub;
    const etat = src ? ('<b>' + E(src.heureDebut || '—') + ' → ' + E(src.heureFin || 'en cours') + '</b>' + (src.heures != null ? ' · ' + (Math.round(src.heures * 100) / 100) + ' h' : '')
        + (src.vehiculeLabel ? '<br>🚐 ' + E(src.vehiculeLabel) : '') + (src.note ? '<br><span style="color:var(--muted)">' + E(src.note) + '</span>' : '')
        + (!p && pub ? '<br><span style="color:var(--muted);font-size:11px">pointé par le chauffeur</span>' : ''))
      : '<span style="color:var(--muted)">Non pointé</span>';
    return gCarte('<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">'
      + '<div style="min-width:0"><div style="font-size:14px;font-weight:700;color:var(--white)">' + E(gNomCh(ch)) + '</div>'
      + '<div style="font-size:12.5px;color:var(--white);margin-top:4px;line-height:1.5">' + etat + '</div>'
      + '<div style="font-size:11px;color:var(--muted);margin-top:4px">Total du mois : ' + (Math.round(totMois * 100) / 100) + ' h</div></div>'
      + '<button class="btn btn-ghost btn-sm" onclick="gptEditer(\'' + ch._id + '\')"><i class="fas fa-clock"></i> ' + (p ? 'Modifier' : 'Pointer') + '</button></div>');
  }).join('');
  root.innerHTML = h;
};
window.gptEditer = function(chId) {
  const ch = GPT.equipe.find(function(x){ return x._id === chId; }); if (!ch) return;
  const cle = clePointage(GPT.jour, chId);
  const p = (GP.pointages || {})[cle] || GPT.pub.find(function(x){ return x._id === cle; }) || {};
  const h = '<div style="font-size:13px;color:#555;margin-bottom:4px">' + E(gNomCh(ch)) + ' — ' + new Date(GPT.jour + 'T12:00:00').toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' }) + '</div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div>' + gChamp('Début *', '<input type="time" id="gpt-debut" value="' + E(p.heureDebut || '') + '" style="' + G_IN + '">') + '</div>'
    + '<div>' + gChamp('Fin', '<input type="time" id="gpt-fin" value="' + E(p.heureFin || '') + '" style="' + G_IN + '">') + '</div></div>'
    + gChamp('Véhicule du jour', '<select id="gpt-veh" style="' + G_IN + '"><option value="">— Aucun —</option>' + GPT.veh.map(function(v){ return '<option value="' + v._id + '"' + (p.vehiculeId === v._id ? ' selected' : '') + '>' + E(((v.marque || '') + ' ' + (v.modele || '')).trim() + (v.immat ? ' (' + v.immat + ')' : '')) + '</option>'; }).join('') + '</select>')
    + gChamp('Note', '<input type="text" id="gpt-note" maxlength="200" value="' + E(p.note || '') + '" style="' + G_IN + '">')
    + '<div style="margin-top:16px;display:flex;gap:8px">' + gBtn('💾 Enregistrer', 'gptEnregistrer(\'' + chId + '\')', '#16a34a', true)
    + ((GP.pointages || {})[cle] ? gBtn('🗑', 'gptSupprimer(\'' + chId + '\')', '#dc2626') : '') + '</div>';
  gSheet('gpt-sheet', 'Pointage', h);
};
window.gptEnregistrer = async function(chId) {
  if (!gOpt('pointage')) { showToast('Option non activée par l\'administrateur', true); return; }
  const ch = GPT.equipe.find(function(x){ return x._id === chId; }); if (!ch) { showToast('Chauffeur hors de votre société', true); return; }
  const debut = gVal('gpt-debut'), fin = gVal('gpt-fin');
  if (!debut) { showToast('Heure de début obligatoire', true); return; }
  const v = GPT.veh.find(function(x){ return x._id === gVal('gpt-veh'); });
  const data = { date: GPT.jour, chauffeurId: chId, chauffeurNom: gNomCh(ch), heureDebut: debut, heureFin: fin || '', heures: fin ? heuresEntre(debut, fin) : null,
    vehiculeId: v ? v._id : '', vehiculeLabel: v ? (((v.marque || '') + ' ' + (v.modele || '')).trim() + (v.immat ? ' (' + v.immat + ')' : '')) : '',
    note: sanitize(gVal('gpt-note'), 200), majAt: new Date().toISOString() };
  try {
    await gRest('PUT', gpChemin('pointages/' + clePointage(GPT.jour, chId)), data);
    gSheetFermer('gpt-sheet'); gJT('✅ Pointage enregistré — ' + data.chauffeurNom + ' ' + debut + (fin ? ' → ' + fin : ''));
    window.renderGerantPointage();
  } catch(e) { showToast(gErrServ(e), true); }
};
window.gptSupprimer = async function(chId) {
  if (!confirm('Supprimer ce pointage ?')) return;
  try { await gRest('DELETE', gpChemin('pointages/' + clePointage(GPT.jour, chId))); gSheetFermer('gpt-sheet'); gJT('Pointage supprimé'); window.renderGerantPointage(); }
  catch(e) { showToast(gErrServ(e), true); }
};

// ── Rapports ────────────────────────────────────────────────────────────────
const GR = { mois: gJourStr(new Date()).slice(0,7), lignes: [] };
window.grMois = function(v) { if (/^\d{4}-\d{2}$/.test(v)) { GR.mois = v; window.renderGerantRapports(true); } };
window.renderGerantRapports = async function(sansCharger) {
  const root = document.getElementById('grp-root'); if (!root) return;
  if (!gOpt('rapports')) return gRefus(root);
  if (!sansCharger || !GA.liste.length) { gCharg(root); try { GA.liste = await gMesTransferts(); } catch(e) {} }
  const tous = GA.liste.filter(function(c){ return (c.datetime || '').slice(0,7) === GR.mois; });
  const actifs = tous.filter(function(c){ return G_MORTS.indexOf(c.statut) < 0; });
  const finis = actifs.filter(function(c){ return G_FINIS.indexOf(c.statut) >= 0; });
  const som = function(l, k){ return l.reduce(function(s, c){ return s + (parseFloat(c[k]) || 0); }, 0); };
  const ca = som(actifs, 'prix'), cout = som(actifs, 'prixChauffeur');
  const grp = function(cle){ const o = {}; actifs.forEach(function(c){ const k = cle(c) || '—'; o[k] = o[k] || { n:0, ca:0, cout:0 }; o[k].n++; o[k].ca += parseFloat(c.prix) || 0; o[k].cout += parseFloat(c.prixChauffeur) || 0; }); return Object.keys(o).map(function(k){ return Object.assign({ nom:k }, o[k]); }).sort(function(a,b){ return b.ca - a.ca || b.n - a.n; }); };
  const parClient = grp(function(c){ return (c._priv && c._priv.clientNom) || c.client; });
  const parCh = grp(function(c){ return c.chauffeur || 'À assigner'; });
  const parSt = grp(function(c){ return c._priv && c._priv.st ? c._priv.st.nom : ''; }).filter(function(x){ return x.nom !== '—'; });
  GR.lignes = actifs;
  const kpi = function(v, l, col){ return '<div style="flex:1;min-width:132px;background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:12px"><div style="font-size:20px;font-weight:800;color:' + (col || 'var(--white)') + '">' + v + '</div><div style="font-size:11px;color:var(--muted);margin-top:2px">' + l + '</div></div>'; };
  const tab = function(titre, l, colCout){ return gCarte('<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:8px">' + titre + '</div>'
    + (l.length ? '<table style="width:100%;border-collapse:collapse;font-size:12.5px;color:var(--white)"><thead><tr style="color:var(--muted);font-size:11px;text-align:right"><th style="text-align:left;padding:4px 0">Nom</th><th>Nb</th><th>' + (colCout ? 'Payé' : 'CA') + '</th>' + (colCout ? '' : '<th>Marge</th>') + '</tr></thead><tbody>'
      + l.map(function(x){ return '<tr style="border-top:1px solid var(--border2);text-align:right"><td style="text-align:left;padding:7px 6px 7px 0">' + E(x.nom) + '</td><td>' + x.n + '</td><td style="white-space:nowrap">' + gEur(colCout ? x.cout : x.ca) + '</td>' + (colCout ? '' : '<td style="white-space:nowrap">' + gEur(x.ca - x.cout) + '</td>') + '</tr>'; }).join('') + '</tbody></table>'
      : '<div style="color:var(--muted);font-size:13px">Aucune donnée.</div>')); };
  root.innerHTML = gBandeauPrive('Rapports privés de votre société — visibles par vous seul.')
    + '<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap"><input type="month" value="' + GR.mois + '" onchange="grMois(this.value)" style="' + G_IN + ';width:auto;flex:1;min-width:160px">'
    + '<button class="btn btn-ghost btn-sm" onclick="grExport()"><i class="fas fa-download"></i> Export CSV</button></div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">'
    + kpi(actifs.length, 'Transferts') + kpi(finis.length, 'Terminés', '#16a34a') + kpi(tous.length - actifs.length, 'Annulés', '#dc2626')
    + kpi(gEur(ca), 'Chiffre d\'affaires TTC', '#3b82f6') + kpi(gEur(cout), 'Payé aux chauffeurs') + kpi(gEur(ca - cout), 'Marge', '#16a34a') + '</div>'
    + tab('Par client', parClient, false) + tab('Par chauffeur', parCh, true)
    + (parSt.length ? tab('🤝 Par sous-traitant (à leur payer)', parSt, true) : '');
};
window.grExport = function() {
  if (!GR.lignes.length) { showToast('Aucun transfert sur ce mois', true); return; }
  const q = function(v){ return '"' + csvSur(v).replace(/"/g, '""') + '"'; };
  const csv = '﻿' + ['Date;Heure;Client;Départ;Arrivée;Véhicule;Chauffeur;Sous-traitant;Statut;Prix client TTC;Prix chauffeur / sous-traitant;Marge'].concat(GR.lignes.slice().sort(function(a,b){ return String(a.datetime).localeCompare(String(b.datetime)); }).map(function(c){
    const p = parseFloat(c.prix) || 0, pc = parseFloat(c.prixChauffeur) || 0;
    return [(c.datetime || '').slice(0,10), (c.datetime || '').slice(11,16), (c._priv && c._priv.clientNom) || c.client || '', c.depart || c.lieu || '', c.arrivee || '', gVehNom(c.vehicule), c.chauffeur || '', (c._priv && c._priv.st && c._priv.st.nom) || '', c.statut || '', p.toFixed(2).replace('.', ','), pc.toFixed(2).replace('.', ','), (p - pc).toFixed(2).replace('.', ',')].map(q).join(';');
  })).join('\r\n');
  gExporterFichier('rapport-' + GR.mois + '.csv', csv, 'text/csv');
  gJournal('Export CSV du rapport ' + GR.mois);
};
// Enregistre / partage un fichier. Dans l'app iPhone, le téléchargement
// classique ne fait rien : on passe par le partage iOS (« Enregistrer dans
// Fichiers », Mail, WhatsApp…). Sur ordinateur : téléchargement normal.
async function gExporterFichier(nom, contenu, mime) {
  mime = mime || 'text/plain';
  const natif = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (natif) {
    try {
      const P = window.Capacitor.Plugins || {};
      if (P.Share && P.Filesystem) {
        const w = await P.Filesystem.writeFile({ path: nom, data: contenu, directory: 'CACHE', encoding: 'utf8' });
        await P.Share.share({ title: nom, url: w.uri, dialogTitle: 'Enregistrer ou envoyer le fichier' });
        return true;
      }
    } catch(e) { if (e && /cancel/i.test(String(e.message || e))) return false; }
  }
  try {
    const file = new File([contenu], nom, { type: mime });
    if ((natif || /iPhone|iPad|iPod/i.test(navigator.userAgent || '')) && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: nom });
      return true;
    }
  } catch(e) { if (e && e.name === 'AbortError') return false; }
  if (natif) {
    // Dernier recours dans l'app : afficher le contenu pour le copier.
    try { await navigator.clipboard.writeText(contenu); showToast('📋 Export copié — collez-le dans Notes, Mail ou Numbers'); return true; } catch(e) {}
    showToast('Export impossible sur cet appareil', true); return false;
  }
  try {
    const url = URL.createObjectURL(new Blob([contenu], { type: mime + ';charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = nom;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 1500);
    showToast('📥 Fichier téléchargé : ' + nom);
    return true;
  } catch(e) { showToast('Export impossible sur cet appareil', true); return false; }
}
window.gExporterFichier = gExporterFichier;
function gEstNatif() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }

