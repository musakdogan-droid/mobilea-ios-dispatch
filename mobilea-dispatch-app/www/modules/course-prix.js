// MOBILEA — module « Création de course : prix automatique, rattrapage des prix, catégorie » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 7424 à 7439 de app.js (version du 14/12/2026, 14 modules) ───
// ── AUTO PRIX DEPUIS TARIFS ──
// Extrait le département (2 premiers chiffres du code postal) d'une adresse.
// Ex: "12 rue de Paris, 75012 Paris" -> "75" ; "Roissy CDG 95700" -> "95".
// Gère les codes DOM (971-976, 3 chiffres) et renvoie '' si rien trouvé.
function extractDept(adresse) {
  if(!adresse) return '';
  const s = String(adresse);
  // Cherche un code postal à 5 chiffres (éventuellement précédé d'un espace/début)
  const m = s.match(/\b(\d{5})\b/);
  if(!m) return '';
  const cp = m[1];
  // DOM-TOM : 3 premiers chiffres (97x, 98x)
  if(cp.startsWith('97') || cp.startsWith('98')) return cp.slice(0,3);
  return cp.slice(0,2);
}

// ─── bloc d'origine : lignes 7440 à 7756 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════════
//  RATTRAPAGE DES PRIX SUR LES COURSES EXISTANTES
// ═══════════════════════════════════════════════════════════════════════════
//  autoFillPrix() ne s'applique qu'au FORMULAIRE de saisie. Les courses
//  importees de LogiPax n'y passent jamais : elles arrivent avec le prix client
//  transmis par LogiPax (parfois absent) et SANS prix chauffeur. Resultat, le
//  chauffeur ne voit aucun montant, ni dans l'app ni sur son bon de commande.
//  Cet outil applique la grille du client aux courses concernees.
// ═══════════════════════════════════════════════════════════════════════════

// Determine la ZONE PREDEFINIE d'un trajet (R, G, C, PC, PO, CO).
// Reproduit EXACTEMENT la detection d'autoFillPrix : on regarde les DEUX
// extremites du trajet, un aller-retour donnant la meme zone.
function zoneDuTrajet(depart, arrivee) {
  const depTxt = String(depart||'').toLowerCase();
  const arrTxt = String(arrivee||'').toLowerCase();
  const isCDG   = s => s.includes('cdg')||s.includes('roissy')||s.includes('charles');
  const isOrly  = s => s.includes('orly');
  const isParis = s => s.includes('paris')||s.includes('gare')||s.includes('nord')||s.includes('lyon')||s.includes('montparnasse')||s.includes('austerlitz')||s.includes('est');
  const isDisney= s => s.includes('chessy')||s.includes('disney')||s.includes('val d')||s.includes('vallee')||s.includes('vallée')||s.includes('serris')||s.includes('lvv')||s.includes('duemea');

  const paris  = isParis(depTxt)||isParis(arrTxt);
  const cdg    = isCDG(depTxt)||isCDG(arrTxt);
  const orly   = isOrly(depTxt)||isOrly(arrTxt);
  const disney = isDisney(depTxt)||isDisney(arrTxt);

  if(!disney && paris && cdg)  return 'PC';   // Paris <-> CDG
  if(!disney && paris && orly) return 'PO';   // Paris <-> Orly
  if(!disney && cdg && orly)   return 'CO';   // CDG <-> Orly
  if(disney && cdg)            return 'RC';   // Disney <-> CDG (Roissy)
  if(disney && orly)           return 'RO';   // Disney <-> Orly
  if(disney && paris)          return 'G';    // Disney <-> Gare parisienne
  if(disney)                   return 'C';    // Disney <-> local
  return null;
}

const LIBELLES_ZONE = {
  RC: 'Disney ↔ CDG (Roissy)',
  RO: 'Disney ↔ Orly',
  R:  'Disney ↔ Aéroport',
  G:  'Disney ↔ Gare parisienne',
  C:  'Disney ↔ Chessy / local',
  PC: 'Paris ↔ CDG',
  PO: 'Paris ↔ Orly',
  CO: 'CDG ↔ Orly',
};

// Cherche dans la grille du client le tarif correspondant a un trajet.
// La grille peut prendre DEUX formes :
//   1. Zones PREDEFINIES : cles "<ZONE>_<vehicule>" (ex: PC_berline), chacune
//      portant { client, chauffeur, suppClient, suppChauffeur }. C'est la
//      forme produite par la page "Grille tarifaire par client".
//   2. Zones PERSONNALISEES : tableau _custom avec des mots-cles depart/arrivee.
// On teste les personnalisees d'abord (les plus specifiques), comme le fait
// autoFillPrix a la saisie.
// Cherche un tarif saisi via "Ajouter tarif" (D.tarifs) correspondant a une
// course : meme client + meme depart + meme arrivee (souple casse/espaces,
// sens A->B = B->A). Renvoie { client, chauffeur, route } ou null.
// Alias de noms client : certains clients sont désignés différemment selon
// l'endroit (ex. "DUEMEA" dans les imports Excel Deloitte, mais "Deloitte
// University" dans la fiche tarif). On les traite comme le même client.
const CLIENT_ALIASES = [
  ['duemea', 'deloitte university', 'deloitte']
];
function _clientCanonique(nomNorm) {
  for(const groupe of CLIENT_ALIASES) {
    if(groupe.includes(nomNorm)) return groupe[0]; // 1ère entrée = forme canonique
  }
  return nomNorm;
}

// Calcul du prix "tout compris" pour une course, utilisé à l'IMPORT (arrivées
// et départs) pour remplir le prix automatiquement — sans passer par le bouton
// "Analyser". Essaie dans l'ordre : 1) grille par zones du client (avec
// supplément terminaux), 2) tarif simple "Ajouter tarif". Renvoie
// { client, chauffeur } ou null si rien ne correspond.
async function calculerPrixAutoImport(client, depart, arrivee, vehicule, terminaux) {
  try {
    const nbArrets = terminaux ? String(terminaux).split('-').filter(Boolean).length : 1;
    const clientCanon = _clientCanonique(String(client||'').toLowerCase().trim());

    // 1) Grille par zones : on cherche la grille dont le NOM (une fois passé à
    // la forme canonique) correspond au client de la course. La grille peut
    // être enregistrée sous un nom différent (ex: "Deloitte University" pour
    // des courses au client "DUEMEA") — d'où le besoin de lister toutes les
    // grilles plutôt que de deviner une seule clé.
    try {
      const tok = await getAuthToken();
      const r = await fetch(`${FB_URL}/client_grids.json${authParam(tok)}`);
      const toutesGrilles = await r.json();
      if(toutesGrilles) {
        for(const nomGrille of Object.keys(toutesGrilles)) {
          // Les clés Firebase remplacent les espaces/points par "_" : on
          // compare donc aussi en normalisant les "_" en espaces.
          const nomLisible = nomGrille.replace(/_/g, ' ');
          if(_clientCanonique(nomLisible.toLowerCase().trim()) === clientCanon) {
            const t = tarifPourTrajet(toutesGrilles[nomGrille], depart, arrivee, vehicule, nbArrets);
            if(t && ((t.client||0) > 0 || (t.chauffeur||0) > 0)) return { client: t.client||0, chauffeur: t.chauffeur||0 };
          }
        }
      }
    } catch(e){}

    // 2) Tarif simple "Ajouter tarif" (pas de notion de supplément terminal ici).
    const t2 = tarifSimplePourCourse(client, depart, arrivee, vehicule);
    if(t2) return { client: t2.client||0, chauffeur: t2.chauffeur||0 };
  } catch(e){}
  return null;
}

function tarifSimplePourCourse(client, depart, arrivee, vehicule) {
  const veh = vehicule || 'berline';
  const norm = s => String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
  const cl = _clientCanonique(norm(client)), dp = norm(depart), ar = norm(arrivee);
  if(!dp || !ar) return null;
  const tarifs = D.tarifs || [];
  const t = tarifs.find(x => {
    const xcl = _clientCanonique(norm(x.client)), xdp = norm(x.depart), xar = norm(x.arrivee);
    const memeClient = !cl || !xcl || xcl === cl;
    const memeSens = (xdp===dp && xar===ar);
    const sensInverse = (xdp===ar && xar===dp);
    return memeClient && (memeSens || sensInverse);
  });
  if(!t) return null;
  const pc = parseFloat(t[veh]) || 0;
  const pch = parseFloat(t['prixChauffeur_' + veh]) || 0;
  if(pc <= 0 && pch <= 0) return null;
  return { client: pc, chauffeur: pch, route: t.route || (t.depart+' -> '+t.arrivee) };
}

function tarifPourTrajet(grille, depart, arrivee, vehicule, nbArrets) {
  if(!grille) return null;
  const veh = vehicule || 'berline';
  const depTxt = String(depart||'').toLowerCase();
  const arrTxt = String(arrivee||'').toLowerCase();
  // Supplément terminal(aux) multiple(s) : chaque arrêt au-delà du 1er ajoute
  // le montant "suppClient"/"suppChauffeur" défini sur la zone/tarif.
  const extraStops = Math.max(0, (nbArrets||1) - 1);

  // 1) Zones personnalisees (mots-cles definis par l'admin)
  const zones = Array.isArray(grille._custom) ? grille._custom : [];
  for(const zone of zones) {
    const kwDep = zone.kwDep||[], kwArr = zone.kwArr||[];
    const depHasDepKw = kwDep.some(k=>depTxt.includes(k));
    const arrHasArrKw = kwArr.some(k=>arrTxt.includes(k));
    const depHasArrKw = kwArr.some(k=>depTxt.includes(k));
    const arrHasDepKw = kwDep.some(k=>arrTxt.includes(k));
    const match = (depHasDepKw && arrHasArrKw) || (depHasArrKw && arrHasDepKw);
    if(match && zone.prix && zone.prix[veh]) {
      const pc = zone.prix[veh];
      if((pc.client||0) > 0 || (pc.chauffeur||0) > 0) {
        return {
          client: (pc.client||0) + extraStops*(pc.suppClient||0),
          chauffeur: (pc.chauffeur||0) + extraStops*(pc.suppChauffeur||0),
          label: zone.label||'trajet personnalisé',
          terminauxSupp: extraStops
        };
      }
    }
  }

  // 2) Zones predefinies : cle "<ZONE>_<vehicule>"
  const zone = zoneDuTrajet(depart, arrivee);
  if(zone) {
    const pc = grille[zone + '_' + veh];
    if(pc && ((pc.client||0) > 0 || (pc.chauffeur||0) > 0)) {
      return {
        client: (pc.client||0) + extraStops*(pc.suppClient||0),
        chauffeur: (pc.chauffeur||0) + extraStops*(pc.suppChauffeur||0),
        terminauxSupp: extraStops,
        label: LIBELLES_ZONE[zone] || zone,
      };
    }
  }

  return null;
}

window.analyserPrixManquants = async function() {
  const client = document.getElementById('rtp-client')?.value || '';
  const depuis = document.getElementById('rtp-date')?.value || '';
  const box = document.getElementById('rtp-resultat');
  if(!box) return;
  if(!client) { showToast('Choisir un client', true); return; }

  box.innerHTML = '<div style="color:var(--muted);font-size:12px">Analyse en cours…</div>';

  // Charger la grille du client
  const safeKey = client.replace(/[.#$/\[\]]/g, '_');
  let grille = {};
  try {
    const r = await fetch(`${FB_URL}/client_grids/${safeKey}.json${authParam(await getAuthToken())}`);
    grille = (await r.json()) || {};
  } catch(e) {}
  // Une grille est exploitable si elle a des zones personnalisees OU au moins
  // un tarif predefini non nul (cles "<ZONE>_<vehicule>").
  const nbPerso = Array.isArray(grille._custom) ? grille._custom.length : 0;
  const nbPredef = Object.keys(grille).filter(k => {
    const v = grille[k];
    return v && typeof v === 'object' && ((v.client||0) > 0 || (v.chauffeur||0) > 0);
  }).length;
  if(!nbPerso && !nbPredef) {
    box.innerHTML = '<div style="background:var(--orange-dim);border:1px solid rgba(240,147,74,0.4);border-radius:10px;padding:12px;font-size:12px;color:var(--orange)">'
      + '<i class="fas fa-exclamation-triangle"></i> Aucun tarif défini pour <strong>' + E(client) + '</strong>.<br>'
      + 'Renseignez d\'abord la grille ci-dessous, sans oublier la colonne <strong>prix chauffeur</strong> — c\'est celle que voit le chauffeur.</div>';
    return;
  }

  // Courses du client sans prix chauffeur (ou sans prix du tout)
  // On compare via l'alias client (DUEMEA = Deloitte University = Deloitte),
  // pas en texte strict, sinon les imports utilisant un nom différent de celui
  // choisi dans le menu ne sont jamais retrouvés.
  const clientCanon = _clientCanonique(String(client||'').toLowerCase().trim());
  const candidates = (D.courses||[]).filter(c => {
    if(_clientCanonique(String(c.client||'').toLowerCase().trim()) !== clientCanon) return false;
    if(depuis && (c.datetime||'').slice(0,10) < depuis) return false;
    const sansPrixCh = !c.prixChauffeur || parseFloat(c.prixChauffeur) === 0;
    const sansPrix = !c.prix || parseFloat(c.prix) === 0;
    return sansPrixCh || sansPrix;
  });

  const trouves = [], nonTrouves = [];
  candidates.forEach(c => {
    // 1) Grille par zones du client, sinon 2) tarif "Ajouter tarif" (client+trajet).
    // Nombre d'arrêts = nombre de terminaux distincts (ex: "2F-2D" = 2 arrêts).
    // Au-delà du 1er, chaque terminal supplémentaire applique le supplément
    // défini sur le tarif (suppClient/suppChauffeur).
    const nbArrets = c.terminaux ? String(c.terminaux).split('-').filter(Boolean).length : 1;
    let t = tarifPourTrajet(grille, c.depart||c.lieu, c.arrivee||c.duree, c.vehicule, nbArrets);
    if(!t) t = tarifSimplePourCourse(c.client, c.depart||c.lieu, c.arrivee||c.duree, c.vehicule);
    if(t) trouves.push({ c, t }); else nonTrouves.push(c);
  });

  window._rattrapagePrix = trouves;

  let html = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">'
    + '<span class="bdg bdg-muted">' + candidates.length + ' course(s) sans prix</span>'
    + '<span class="bdg bdg-gold">' + trouves.length + ' tarif(s) trouvé(s)</span>'
    + (nonTrouves.length ? '<span class="bdg bdg-muted">' + nonTrouves.length + ' sans correspondance</span>' : '')
    + '</div>';

  if(trouves.length) {
    html += '<div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr>'
      + '<th>Date</th><th>Trajet</th><th>Véhicule</th><th>Prix client</th><th>Prix chauffeur</th><th>Tarif appliqué</th>'
      + '</tr></thead><tbody>'
      + trouves.slice(0,50).map(({c,t}) => `<tr>
          <td style="font-size:11px">${E((c.datetime||'').slice(0,16).replace('T',' '))}</td>
          <td style="font-size:11px">${E((c.depart||'').slice(0,22))} → ${E((c.arrivee||'').slice(0,22))}</td>
          <td style="font-size:11px">${E(c.vehicule||'berline')}</td>
          <td class="text-gold fw7" style="font-size:12px">${t.client}€</td>
          <td style="font-size:12px;color:var(--blue)">${t.chauffeur}€</td>
          <td style="font-size:10px;color:var(--muted)">${E(t.label)}${t.terminauxSupp?`<br><span style="color:var(--orange)">➕ ${t.terminauxSupp} terminal(aux) suppl.</span>`:''}</td>
        </tr>`).join('')
      + '</tbody></table></div>'
      + (trouves.length > 50 ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">… et ' + (trouves.length-50) + ' autres</div>' : '')
      + '<button class="btn btn-p" style="margin-top:12px" onclick="appliquerPrixManquants()"><i class="fas fa-check"></i> Appliquer à ' + trouves.length + ' course(s)</button>';
  }

  if(nonTrouves.length) {
    html += '<div style="margin-top:14px;font-size:12px;color:var(--muted)">Sans correspondance — ni zone personnalisée, ni zone prédéfinie (Disney/Paris/CDG/Orly) ne couvre ces trajets, ou le tarif du véhicule est à zéro :</div>'
      + '<div class="tw" style="max-height:200px;overflow:auto;margin-top:6px"><table><thead><tr><th>Date</th><th>Trajet</th><th>Véhicule</th></tr></thead><tbody>'
      + nonTrouves.slice(0,20).map(c => `<tr>
          <td style="font-size:11px">${E((c.datetime||'').slice(0,10))}</td>
          <td style="font-size:11px">${E((c.depart||'').slice(0,26))} → ${E((c.arrivee||'').slice(0,26))}</td>
          <td style="font-size:11px">${E(c.vehicule||'berline')}</td>
        </tr>`).join('')
      + '</tbody></table></div>';
  }

  if(!candidates.length) {
    html = '<div style="background:var(--green-dim);border:1px solid rgba(46,204,138,0.4);border-radius:10px;padding:12px;font-size:12px;color:var(--green)">'
      + '<i class="fas fa-check-circle"></i> Toutes les courses de ce client ont déjà un prix.</div>';
  }

  box.innerHTML = html;
};

window.appliquerPrixManquants = async function() {
  const lot = window._rattrapagePrix || [];
  if(!lot.length) { showToast('Rien à appliquer', true); return; }
  showConfirm('Appliquer les tarifs ?', lot.length + ' course(s) seront mises à jour', async () => {
    let ok = 0, err = 0;
    for(const {c, t} of lot) {
      try {
        const maj = {};
        // On ne remplace QUE ce qui est vide : un prix deja saisi a la main
        // (ou transmis par LogiPax) n'est jamais ecrase.
        if(!c.prix || parseFloat(c.prix) === 0) maj.prix = t.client;
        if(!c.prixChauffeur || parseFloat(c.prixChauffeur) === 0) maj.prixChauffeur = t.chauffeur;
        if(Object.keys(maj).length) {
          const pc = maj.prix != null ? maj.prix : (parseFloat(c.prix)||0);
          const pch = maj.prixChauffeur != null ? maj.prixChauffeur : (parseFloat(c.prixChauffeur)||0);
          maj.marge = pc - pch;
          await fbUpdate('courses', c._id, maj);
          ok++;
        }
      } catch(e) { err++; }
    }
    await addLog(ok + ' course(s) tarifées depuis la grille');
    showToast('✓ ' + ok + ' course(s) mise(s) à jour' + (err ? ' — ' + err + ' échec(s)' : ''));
    await loadAll();
    analyserPrixManquants();
  });
};

// Remplit la liste des clients de l'outil de rattrapage.
function remplirClientsRattrapage() {
  const sel = document.getElementById('rtp-client');
  if(!sel) return;
  const actuel = sel.value;
  const noms = [...new Set((D.courses||[]).map(c => c.client).filter(Boolean))].sort();
  sel.innerHTML = '<option value="">— Choisir un client —</option>'
    + noms.map(n => `<option value="${E(n)}">${E(n)}</option>`).join('');
  if(actuel) sel.value = actuel;
}
window.remplirClientsRattrapage = remplirClientsRattrapage;

// ─── bloc d'origine : lignes 7757 à 8207 de app.js (version du 14/12/2026, 14 modules) ───
// ── DÉTECTION AUTOMATIQUE DE LA CATÉGORIE ────────────────────────────────
// Déduit la catégorie (cdg / orly / disney / paris / gare / autre) à partir des
// adresses de départ et d'arrivée, et remplit le menu déroulant fc-cat tout
// seul. L'utilisateur garde la main : s'il a choisi une catégorie manuellement
// (window._catManuelle), on ne l'écrase pas.
function detectCategorie() {
  const sel = document.getElementById('fc-cat');
  if(!sel) return;
  if(window._catManuelle) return; // l'admin/dispatch a choisi à la main → on respecte
  const dep = (document.getElementById('fc-dep')?.value||'').toLowerCase();
  const arr = (document.getElementById('fc-arr')?.value||'').toLowerCase();
  if(!dep && !arr) return;

  const isCDG   = s => s.includes('cdg')||s.includes('roissy')||s.includes('charles');
  const isOrly  = s => s.includes('orly');
  const isDisney= s => s.includes('chessy')||s.includes('disney')||s.includes('val d')||s.includes('vallée')||s.includes('vallee')||s.includes('serris')||s.includes('lvv');
  const isGare  = s => s.includes('gare')||s.includes('nord')||s.includes('montparnasse')||s.includes('austerlitz')||s.includes('bercy')||s.includes('est ')||s.endsWith('est')||s.includes('lyon');
  const isParis = s => s.includes('paris');

  const cdg    = isCDG(dep)||isCDG(arr);
  const orly   = isOrly(dep)||isOrly(arr);
  const disney = isDisney(dep)||isDisney(arr);
  const gare   = isGare(dep)||isGare(arr);
  const paris  = isParis(dep)||isParis(arr);

  // Priorité : aéroports d'abord (le tarif structurant), puis Disney, gare, Paris.
  let cat = null;
  if(cdg) cat = 'cdg';
  else if(orly) cat = 'orly';
  else if(disney) cat = 'disney';
  else if(gare) cat = 'gare';
  else if(paris) cat = 'paris';

  // On ne force une valeur que si on a détecté quelque chose ; sinon on laisse
  // la catégorie telle quelle (ni écrasement, ni "autre" imposé en silence).
  if(cat && sel.value !== cat) {
    sel.value = cat;
    // Repère visuel discret : la catégorie a été trouvée automatiquement.
    sel.style.borderColor = 'var(--gold)';
    setTimeout(()=>{ if(sel) sel.style.borderColor=''; }, 1200);
    if(typeof genRef === 'function') { try { genRef(); } catch(e){} }
  }
}

// c42 : commission MOBILEA (%) du client choisi → prix chauffeur = prix client − %, après le tarif automatique
// et quand le dispatch tape le prix client.
async function cpCommissionAppliquer() {
  try {
    const client = document.getElementById('fc-client')?.value || document.getElementById('fc-client-input')?.value || '';
    if(!client) return;
    const g = clientGrids[client] || (await (async()=>{ try{ await getClientGridPrice(client,'R','berline',1);}catch(e){} return clientGrids[client]||{}; })());
    const pct = (typeof cbCommissionPct === 'function') ? cbCommissionPct(g) : null;
    const elPrix = document.getElementById('fc-prix'), elCh = document.getElementById('fc-prix-chauffeur');
    const p = parseFloat(elPrix && elPrix.value) || 0;
    if(pct == null || !(p > 0) || !elCh) return;
    elCh.value = cbPrixApresCommission(p, pct);
    try { calcMarge(); } catch(e) {}
    const ps = document.getElementById('prix-suggest');
    if(ps && ps.style.display === 'block' && !/commission/.test(ps.textContent)) ps.innerHTML += ' · commission ' + String(pct).replace('.', ',') + ' % → <strong>' + elCh.value + '€</strong> chauffeur';
  } catch(e) {}
}
window.cpCommissionAppliquer = cpCommissionAppliquer;
document.addEventListener('change', function(ev){ if(ev.target && ev.target.id === 'fc-prix') cpCommissionAppliquer(); });
async function autoFillPrix() { await autoFillPrixBase(); await cpCommissionAppliquer(); }
async function autoFillPrixBase() {
  const client = document.getElementById('fc-client')?.value || document.getElementById('fc-client-input')?.value || '';
  const veh = document.getElementById('fc-veh')?.value || 'berline';
  const cat = document.getElementById('fc-cat')?.value || '';
  const arr = (document.getElementById('fc-arr')?.value||'').toLowerCase();
  const dep = (document.getElementById('fc-dep')?.value||'').toLowerCase();

  if(!client) return;

  // PRIORITÉ : grille tarifaire du client (si elle existe)
  {
    const depTxt = dep.toLowerCase();
    const arrTxt = arr.toLowerCase();

    // 1) ZONES PERSONNALISÉES du client (mots-clés définis par l'admin) —
    //    prioritaires car les plus spécifiques.
    const gridC = clientGrids[client] || (await (async()=>{ try{ await getClientGridPrice(client,'R','berline',1);}catch(e){} return clientGrids[client]||{}; })());
    // Prix minimum de ce partenaire pour la gamme (19/12/2026) : appliqué à tous ses trajets.
    const _minP = (typeof cbMinPartenaire === 'function') ? cbMinPartenaire(client, veh) : 0;
    const _pl = function(x) { return (typeof cbPlancher === 'function') ? cbPlancher(x, _minP) : x; };
    const customZones = Array.isArray(gridC._custom) ? gridC._custom : [];
    for(const zone of customZones) {
      const kwDep = zone.kwDep||[], kwArr = zone.kwArr||[];
      // Un trajet correspond si un mot-clé "départ" est dans le départ OU l'arrivée
      // et un mot-clé "arrivée" est dans l'autre extrémité (aller-retour = même prix).
      const depHasDepKw = kwDep.some(k=>depTxt.includes(k));
      const arrHasArrKw = kwArr.some(k=>arrTxt.includes(k));
      const depHasArrKw = kwArr.some(k=>depTxt.includes(k));
      const arrHasDepKw = kwDep.some(k=>arrTxt.includes(k));
      const match = (depHasDepKw && arrHasArrKw) || (depHasArrKw && arrHasDepKw);
      if(match && zone.prix && zone.prix[veh] && zone.prix[veh].client > 0) {
        const nbArr = Math.max(1, [...(document.querySelectorAll('.term-chk:checked')||[])].length || 1);
        const extra = Math.max(0, nbArr-1);
        const pc = zone.prix[veh];
        const elPrix = document.getElementById('fc-prix');
        const elCh = document.getElementById('fc-prix-chauffeur');
        const ps = document.getElementById('prix-suggest');
        if(elPrix) elPrix.value = _pl(pc.client + extra*(pc.suppClient||0));
        if(elCh) elCh.value = pc.chauffeur + extra*(pc.suppChauffeur||0);
        calcMarge();
        if(ps) { ps.style.display='block'; ps.innerHTML = `💡 Tarif ${E(client)} : <strong>${elPrix.value}€</strong> client | <strong>${elCh.value}€</strong> chauffeur (${E(zone.label||'trajet')})`; }
        return;
      }
    }

    // 2) Zones prédéfinies : détection à partir du DÉPART et de l'ARRIVÉE.
    const isCDG = s => s.includes('cdg')||s.includes('roissy')||s.includes('charles');
    const isOrly = s => s.includes('orly');
    const isParis = s => s.includes('paris')||s.includes('gare')||s.includes('nord')||s.includes('lyon')||s.includes('montparnasse')||s.includes('austerlitz')||s.includes('bercy');
    const isDisney = s => s.includes('chessy')||s.includes('disney')||s.includes('val d')||s.includes('vallée')||s.includes('vallee')||s.includes('serris')||s.includes('lvv')||s.includes('village');

    let destLetter = null;
    // Nouvelles zones : on regarde les DEUX extrémités du trajet
    const paris = isParis(depTxt)||isParis(arrTxt);
    const cdg = isCDG(depTxt)||isCDG(arrTxt);
    const orly = isOrly(depTxt)||isOrly(arrTxt);
    const disney = isDisney(depTxt)||isDisney(arrTxt);

    if(!disney && paris && cdg) destLetter = 'PC';          // Paris ↔ CDG
    else if(!disney && paris && orly) destLetter = 'PO';     // Paris ↔ Orly
    else if(!disney && cdg && orly) destLetter = 'CO';       // CDG ↔ Orly
    // Zones "au départ de Disney" (comportement d'origine)
    else if(disney && (cdg||orly)) destLetter = 'R';         // Disney → Aéroport
    else if(disney && paris) destLetter = 'G';               // Disney → Gare/Paris
    else if(disney) destLetter = 'C';                        // Disney → local
    // Secours via la catégorie sélectionnée
    else if(cdg||orly) destLetter = 'R';
    else if(paris) destLetter = 'G';
    else if(cat==='gare') destLetter='G';
    else if(cat==='disney') destLetter='C';
    else destLetter = 'R';
    // Nombre d'arrêts
    const nbArrets = Math.max(1, [...(document.querySelectorAll('.term-chk:checked')||[])].length || 1);
    const dp = await getClientGridPrice(client, destLetter, veh, nbArrets);
    if(dp && dp.client > 0) {
      const elPrix = document.getElementById('fc-prix');
      const elCh = document.getElementById('fc-prix-chauffeur');
      const ps = document.getElementById('prix-suggest');
      dp.client = _pl(dp.client);
      if(elPrix) elPrix.value = dp.client;
      if(elCh) elCh.value = dp.chauffeur;
      calcMarge();
      if(ps) {
        ps.style.display = 'block';
        const destLabel = {R:'Disney→Aéroport',G:'Disney→Gare',C:'Disney→local',PC:'Paris↔CDG',PO:'Paris↔Orly',CO:'CDG↔Orly'}[destLetter];
        ps.innerHTML = `💡 Tarif ${E(client)} : <strong>${dp.client}€</strong> client | <strong>${dp.chauffeur}€</strong> chauffeur (${destLabel}${nbArrets>1?', '+nbArrets+' arrêts':''})`;
      }
      return;
    }
  }

  // Find matching tarif — priorité au match client + départ + arrivée
  const clientUpper = client.toUpperCase();
  const depU = dep.toUpperCase();
  const arrU = arr.toUpperCase();

  // 1. Recherche précise : même client + départ et arrivée correspondants
  let tarif = D.tarifs.find(t => {
    if(!t.client) return false;
    const tc = t.client.toUpperCase();
    if(!clientUpper.includes(tc) && !tc.includes(clientUpper.split(' ')[0])) return false;
    const td = (t.depart||'').toUpperCase();
    const ta = (t.arrivee||'').toUpperCase();
    if(!td || !ta) return false;
    const depMatch = depU.includes(td) || td.includes(depU.split(' ')[0]) || depU.split(' ')[0]===td.split(' ')[0];
    const arrMatch = arrU.includes(ta) || ta.includes(arrU.split(' ')[0]) || arrU.split(' ')[0]===ta.split(' ')[0];
    return depMatch && arrMatch;
  });

  // 2. Sinon, recherche par client + catégorie (ancienne logique de secours)
  if(!tarif) tarif = D.tarifs.find(t => {
    if(!t.client) return false;
    const tc = t.client.toUpperCase();
    if(!clientUpper.includes(tc) && !tc.includes(clientUpper.split(' ')[0])) return false;
    const route = (t.route||'').toLowerCase();
    if(cat === 'cdg' && (route.includes('cdg') || route.includes('orly'))) return true;
    if(cat === 'orly' && (route.includes('orly') || route.includes('cdg'))) return true;
    if(cat === 'disney' && (route.includes('chessy') || route.includes('disney') || route.includes('zone'))) return true;
    if(cat === 'paris' && route.includes('paris')) return true;
    if(cat === 'gare' && (route.includes('gdn') || route.includes('gare') || route.includes('gde') || route.includes('gdl'))) return true;
    if(arr.includes('cdg') || arr.includes('charles de gaulle') || arr.includes('roissy')) { if(route.includes('cdg') || route.includes('orly')) return true; }
    if(arr.includes('orly')) { if(route.includes('orly') || route.includes('cdg')) return true; }
    if(arr.includes('chessy') || arr.includes('disney') || dep.includes('chessy') || dep.includes('disney')) { if(route.includes('chessy') || route.includes('disney') || route.includes('zone')) return true; }
    if(arr.includes('paris') || dep.includes('paris')) { if(route.includes('paris')) return true; }
    return false;
  });

  // 3. Sinon, recherche par client + DÉPARTEMENTS (départ → arrivée).
  //    Le tarif porte deptDepart/deptArrivee (ex: 77 → 75) et on détecte le
  //    département de la course depuis le code postal des adresses.
  if(!tarif) {
    const dDep = extractDept(dep);
    const dArr = extractDept(arr);
    if(dDep && dArr) {
      tarif = D.tarifs.find(t => {
        if(!t.client || !t.deptDepart || !t.deptArrivee) return false;
        const tc = t.client.toUpperCase();
        if(!clientUpper.includes(tc) && !tc.includes(clientUpper.split(' ')[0])) return false;
        return String(t.deptDepart).trim() === dDep && String(t.deptArrivee).trim() === dArr;
      });
    }
  }

  if(!tarif) return;

  // Get prix client
  let prixClient = parseFloat(tarif[veh])||0;
  const prixChauffeur = parseFloat(tarif[`prixChauffeur_${veh}`])||0;
  const commission = parseFloat(tarif.commission)||0;

  // Plancher : si un prix minimum est défini et que le prix calculé est
  // inférieur, on remonte au minimum (la course ne descend jamais en dessous).
  const prixMin = parseFloat(tarif.prixMin)||0;
  if(prixMin > 0 && prixClient > 0 && prixClient < prixMin) {
    prixClient = prixMin;
  }
  // Prix minimum du partenaire pour la gamme (19/12/2026), saisi dans sa grille tarifaire.
  if(typeof cbPlancher === 'function' && typeof cbMinPartenaire === 'function') prixClient = cbPlancher(prixClient, cbMinPartenaire(client, veh));

  const elPrix = document.getElementById('fc-prix');
  const elCh = document.getElementById('fc-prix-chauffeur');
  const ps = document.getElementById('prix-suggest');

  if(prixClient > 0 && elPrix) {
    elPrix.value = prixClient;
    if(prixChauffeur > 0 && elCh) {
      elCh.value = prixChauffeur;
    } else if(commission > 0 && elCh) {
      elCh.value = (prixClient * (1 - commission/100)).toFixed(2);
    } else if(elCh) {
      elCh.value = prixClient;
    }
    calcMarge();
    if(ps) {
      ps.style.display = 'block';
      ps.innerHTML = `💡 Tarif auto : <strong>${prixClient}€</strong> client${prixChauffeur>0?' | <strong>'+prixChauffeur+'€</strong> chauffeur':''} (${E(tarif.route)})`;
    }
  }
}

window.selPayMode = function(mode) {
  document.getElementById('fc-pay-mode').value = mode;
  const s = document.getElementById('pay-mobilea');
  const d = document.getElementById('pay-direct');
  const pabWrap = document.getElementById('fc-pab-commission-wrap');
  if(pabWrap) pabWrap.style.display = (mode === 'direct') ? 'block' : 'none';
  if(mode === 'direct') {
    s.style.cssText = 'padding:12px 14px;background:var(--card2);border:2px solid var(--border);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    s.querySelector('div').style.color = 'var(--muted2)';
    d.style.cssText = 'padding:12px 14px;background:var(--orange-dim);border:2px solid var(--orange);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    d.querySelector('div').style.color = 'var(--orange)';
    updatePayInfo();
  } else {
    s.style.cssText = 'padding:12px 14px;background:var(--gold-dim);border:2px solid var(--gold);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    s.querySelector('div').style.color = 'var(--gold)';
    d.style.cssText = 'padding:12px 14px;background:var(--card2);border:2px solid var(--border);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    d.querySelector('div').style.color = 'var(--muted2)';
  }
};

function updatePayInfo() {
  const prix = parseFloat(document.getElementById('fc-prix')?.value)||0;
  const prixCh = parseFloat(document.getElementById('fc-prix-chauffeur')?.value)||0;
  const marge = prix - prixCh;
  const e1 = document.getElementById('pay-total-info');
  const e2 = document.getElementById('pay-marge-info');
  if(e1) e1.textContent = prix > 0 ? prix.toFixed(2)+'€' : '—';
  if(e2) e2.textContent = marge > 0 ? marge.toFixed(2)+'€' : '—';
}

window.calcMarge = function() {
  const prixClient = parseFloat(document.getElementById('fc-prix')?.value)||0;
  const prixChauffeur = parseFloat(document.getElementById('fc-prix-chauffeur')?.value)||0;
  const marge = prixClient - prixChauffeur;
  const pct = prixClient > 0 ? ((marge/prixClient)*100).toFixed(0) : 0;
  const elM = document.getElementById('fc-marge');
  const elP = document.getElementById('fc-commission-pct');
  if(elM) elM.textContent = prixClient && prixChauffeur ? marge.toFixed(2)+'€' : '—';
  if(elP) elP.value = prixClient && prixChauffeur ? pct+'%' : '';
  updatePayInfo();
  updateCommissionField();
};

// Commission PAB (paiement à bord) : 3 modes. Le résultat est le montant que le
// chauffeur doit reverser (déduit de sa facture plus tard).
window.updateCommissionField = function() {
  const mode = document.getElementById('fc-commission-mode')?.value || 'marge';
  const valInput = document.getElementById('fc-commission-val');
  const unit = document.getElementById('fc-commission-unit');
  const prixClient = parseFloat(document.getElementById('fc-prix')?.value)||0;
  const prixChauffeur = parseFloat(document.getElementById('fc-prix-chauffeur')?.value)||0;
  const marge = Math.max(0, prixClient - prixChauffeur);
  let result = 0;
  if(mode === 'marge') {
    if(valInput) { valInput.value = marge.toFixed(2); valInput.readOnly = true; valInput.style.opacity = '0.7'; }
    if(unit) unit.textContent = '€';
    result = marge;
  } else if(mode === 'manuel') {
    if(valInput) { valInput.readOnly = false; valInput.style.opacity = '1'; }
    if(unit) unit.textContent = '€';
    result = parseFloat(valInput?.value)||0;
  } else if(mode === 'pct') {
    if(valInput) { valInput.readOnly = false; valInput.style.opacity = '1'; }
    if(unit) unit.textContent = '%';
    const pct = parseFloat(valInput?.value)||0;
    result = Math.round(prixClient * pct / 100 * 100)/100;
  }
  const resEl = document.getElementById('fc-commission-result');
  if(resEl) resEl.textContent = result.toFixed(2)+'€';
  window._currentCommission = result;
};

window.onCommissionValInput = function() {
  // Recalcule quand l'utilisateur tape une valeur (mode manuel ou %)
  updateCommissionField();
};

window.saveCourse = async function() {
  const type = document.getElementById('fc-type').value;
  const dep = sanitize(document.getElementById('fc-dep').value, 200);
  const arr = sanitize(document.getElementById('fc-arr').value, 200);
  const lieu = document.getElementById('fc-lieu').value.trim();
  if(type==='transfert'&&(!dep||!arr)){showToast('Départ et arrivée obligatoires',true);return;}
  if(type==='mad'&&!lieu){showToast('Lieu de prise en charge obligatoire',true);return;}
  // Délai minimum de réservation (Sprinter, Classe S, Limousine : réglé par l'admin), pour tout le monde —
  // sauf saisie après coup d'un transfert passé.
  try {
    const _vehS = document.getElementById('fc-veh')?.value, _dtS = document.getElementById('fc-dt')?.value;
    await resaDelaisCharger();
    if(resaDelaiH(_vehS) > 0 && (document.getElementById('fc-immediate')?.checked || resaTropTot(_vehS, _dtS, true))) { showToast(resaMessage(_vehS), true); return; }
  } catch(e){}

  // Get passengers from textarea
  const passagers = getPaxList();
  let prix = type==='mad' ? parseFloat(document.getElementById('fc-prix-mad').value)||0 : parseFloat(document.getElementById('fc-prix').value)||0;
  let prixChauffeur = parseFloat(document.getElementById('fc-prix-chauffeur')?.value)||0;
  const marge = prix - prixChauffeur;
  const ch = document.getElementById('fc-ch').value;
  const terminaux = [...document.querySelectorAll('.term-chk:checked')].map(c=>c.value).join('-');
  const numveh = document.getElementById('fc-numveh').value.trim();
  const ref = genRefVal();

  // Client = champ client ou premier passager
  const fcClient = document.getElementById('fc-client')?.value?.trim();
  const firstPax = passagers.find(p=>p.present!==false) || passagers[0];
  const clientName = fcClient || (firstPax ? `${firstPax.prenom} ${firstPax.nom}`.trim() : (dep.split(',')[0]||'Course'));

  // Report automatique du tarif : si le prix n'a pas été saisi, on cherche un
  // tarif correspondant (client + trajet) dans la liste "Ajouter tarif".
  if(type==='transfert' && (prix<=0 || prixChauffeur<=0)) {
    try {
      const veh = document.getElementById('fc-veh')?.value || 'berline';
      const t = tarifSimplePourCourse(clientName, dep, arr, veh);
      if(t) {
        if(prix<=0 && t.client>0) prix = t.client;
        if(prixChauffeur<=0 && t.chauffeur>0) prixChauffeur = t.chauffeur;
      }
    } catch(e){}
  }
  const margeCalc = prix - prixChauffeur;

  const data = {
    type,
    client: clientName,
    tel: (firstPax && firstPax.tel) || '',   // c70 : sans passager saisi, l'enregistrement plantait ici sans message
    datetime: document.getElementById('fc-dt').value,
    depart: type==='transfert'?dep:'',
    arrivee: type==='transfert'?arr:'',
    lieu: type==='mad'?lieu:'',
    duree: type==='mad'?document.getElementById('fc-duree').value:'',
    vehicule: document.getElementById('fc-veh').value,
    pax: passagers.length || 1,   // c70 : au moins 1, comme à la modification d'un transfert
    bags: parseInt(document.getElementById('fc-bagages')?.value)||0,
    chauffeur: ch,
    prix, prixChauffeur, marge: margeCalc,
    fraisAnnulation: parseFloat(document.getElementById('fc-frais-annulation')?.value)||0,
    payMode: document.getElementById('fc-pay-mode')?.value||'simplycab',
    commissionPAB: (document.getElementById('fc-pay-mode')?.value==='direct') ? (parseFloat(document.getElementById('fc-commission-pab')?.value)||0) : 0,
    commissionMode: document.getElementById('fc-commission-mode')?.value||'marge',
    cat: document.getElementById('fc-cat').value,
    terminaux, numveh, ref,
    passagers,
    notes: document.getElementById('fc-notes').value,
    statut: ch?'attribuee':'nouvelle',
    createdAt: new Date().toISOString()
  };
  // c50 : mise à disposition → un transfert par jour (date, heure de début et durée propres à chaque jour)
  if(type === 'mad') { await fcMadEnregistrer(data, clientName, passagers.length); return; }
  closeMo('course');
  showToast('Enregistrement...');

  // Détection conflit si chauffeur assigné
  if(ch) {
    const conflict = detectConflict(ch, data.datetime, null, null, data.depart||data.lieu);
    if(conflict) {
      const ov = showConflictWarning(conflict, ch);
      document.getElementById('conflict-force-btn').onclick = async () => {
        ov.remove();
        await _saveCourseForce(data, clientName, passagers.length);
      };
      return;
    }
  }
  await _saveCourseForce(data, clientName, passagers.length);
};

async function _saveCourseForce(data, clientName, paxCount) {
  const newId = await fbPush('courses', data);
  // c70 : si le serveur refuse l'écriture, fbPush ne renvoie pas d'identifiant. Avant, la suite se déroulait quand même
  // (journal « Nouvelle course », notification au dispatch, notification et SMS au chauffeur) alors que rien n'était enregistré.
  if(!newId) {
    showToast('❌ Le transfert n\'a pas pu être enregistré (refus du serveur). Rien n\'a été envoyé. Réessayez ou reconnectez-vous.', true);
    try { openMo('course'); } catch(e) {}   // la fenêtre revient avec ce qui a été saisi
    return;
  }
  const dtLog = data.datetime ? new Date(data.datetime).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : '';
  const trajetLog = (data.depart||data.lieu||'?') + ' → ' + (data.arrivee||'?');
  const paxNoms = (data.passagers||[]).map(p=>((p.prenom||'')+' '+(p.nom||'')).trim()+(p.tel?' ('+p.tel+')':'')).filter(x=>x.trim()).join(', ');
  const detailCreation = [
    dtLog ? '📅 '+dtLog : '',
    '📍 '+trajetLog,
    data.vehicule ? '🚗 '+data.vehicule : '',
    '👥 '+paxCount+' pax'+(paxNoms?' : '+paxNoms:''),
    data.prix ? '💶 '+data.prix+'€' : '',
    data.chauffeur ? '👤 '+data.chauffeur : ''
  ].filter(x=>x).join(' — ');
  try { await addLog(`➕ Nouvelle ${data.type==='mad'?'MAD':'course'} : ${clientName} — ${detailCreation}`, newId); } catch(e){}
  // Notifier le staff (dispatch/admin) qu'une nouvelle course a été créée, pour
  // que le dispatch la voie même s'il n'est pas devant l'écran (app fermée).
  try {
    await notifierStaff(
      '🆕 Nouvelle course',
      `${clientName} — ${data.depart||data.lieu||'?'} → ${data.arrivee||data.duree||'?'}${dtLog?' — '+dtLog:''}${data.chauffeur?' — '+data.chauffeur:''}`,
      'https://app.mobilea-app.com/#dispatch'
    );
  } catch(e){}
  // Synchroniser vers LogiPax à la création (Deloitte / Magical Shuttle)
  if(newId) { try { syncToLogipax({...data, _id:newId}, 'insert'); } catch(e){} }
  if(data.chauffeur) {
    const drvId = getChauffeurIdByName(data.chauffeur);
    await sendPushNotification(
      `🚗 Course assignée — ${data.chauffeur}`,
      `${data.ref||''} | ${clientName} | ${dtAlerte(data.datetime)} | ${data.depart||data.lieu} → ${data.arrivee||data.duree||''}`,
      'https://app.mobilea-app.com/',
      drvId ? [drvId] : null
    );
    const drvInfo = getChauffeurByName(data.chauffeur);
    if(drvInfo?.tel) await notifyDriverBySMS(drvInfo.tel, data, 'Assignée par '+(SESSION.role==='admin'?'admin':'dispatch'), drvInfo._id);
  }
  // Réservation immédiate (réservé dispatch/admin) — si aucun chauffeur choisi,
  // attribuer automatiquement au chauffeur disponible le plus proche
  const isImmediate = document.getElementById('fc-immediate')?.checked;
  if(isImmediate && !data.chauffeur && newId) {
    showToast('🔍 Recherche du chauffeur le plus proche...');
    await loadAll();
    const coords = await geocodeAddress(data.depart||data.lieu);
    const assigned = await dispatchToNearest(newId, coords?.lat||null, coords?.lng||null);
    if(assigned) showToast(`✓ Course attribuée à ${assigned} (le plus proche)`);
    else showToast('Aucun chauffeur disponible immédiatement', true);
  }
  // Transfert groupe en cours : marquer les passagers deplaces comme absents
  // dans la course d'origine (Point 3 — option B "creer nouveau transfert").
  // On attend que la nouvelle course soit bien creee avant de modifier la
  // source, pour que l'utilisateur ne perde pas les donnees si il annule.
  try {
    if(window._pendingBulkTransferPax && newId && (data.passagers||[]).length < (window._pendingBulkTransferPax.nb||1)) {
      // Sécurité : la nouvelle course ne contient pas les passagers attendus →
      // on NE touche PAS à la course d'origine (aucune perte possible).
      window._pendingBulkTransferPax = null;
      showToast('ℹ️ Passagers non retirés du transfert d\'origine (ils ne sont pas dans la nouvelle course)', 'info');
    }
    if(window._pendingBulkTransferPax && newId) {
      const { fromId, paxIndexes } = window._pendingBulkTransferPax;
      const src = D.courses.find(x => x._id === fromId);
      if(src && src.passagers) {
        const newPax = src.passagers.map((p, i) =>
          paxIndexes.includes(i) ? { ...p, present: false } : p
        );
        const newTerms = [...new Set(newPax.filter(p => p.present !== false).map(p => (p.terminal||'').trim()).filter(Boolean))].join('-');
        await fbUpdate('courses', fromId, { passagers: newPax, terminaux: newTerms, updatedAt: new Date().toISOString() });
        await addLog(`${paxIndexes.length} passager(s) déplacé(s) de "${src.client}" vers un nouveau transfert`, [fromId, newId]);
      }
      window._pendingBulkTransferPax = null;
    }
  } catch(e){ console.warn('bulk-transfer post-save error:', e); window._pendingBulkTransferPax = null; }
  await loadAll();
  showToast(`Course créée — ${paxCount} passager(s) ✓`);
}

// ═══ c50 (21/12/2026) — Mise à disposition dans la fenêtre « Nouvelle course » (dispatch / admin) ═══
// Comme dans l'application client : un ou plusieurs jours, chacun avec sa date, son heure de début et sa durée
// (3 h minimum, 24 h maximum, par heure entière). Chaque jour devient un transfert séparé (même groupe madGroupe).
// Tarifs à l'heure (client et chauffeur) repris de Tarifs selon le véhicule, modifiables avant d'enregistrer.
// Véhicule, chauffeur, client, téléphone et bagages restent affichés en mise à disposition (avant : masqués).
window._fcMadJours = [];
function fcMadAfficher(id, on) { const el = document.getElementById(id); if(el) el.style.display = on ? '' : 'none'; }
window.fcMadSelType = function(t) {
  const mad = t === 'mad';
  const fT = document.getElementById('f-transfert'); if(fT && mad) fT.style.display = 'block';
  ['fc-trajet-row', 'fc-sens-row', 'fc-dt-fld', 'fc-prix-fld', 'fc-prixch-fld'].forEach(function(id){ fcMadAfficher(id, !mad); });
  const m = document.getElementById('fc-marge'); if(m) m.textContent = '—';
  if(!mad) {
    window._fcMadJours = [];
    ['fc-mad-tx', 'fc-mad-txch'].forEach(function(id){ const el = document.getElementById(id); if(el) { el.value = ''; el.dataset.auto = '1'; } });
    const tot = document.getElementById('fc-mad-total'); if(tot) tot.innerHTML = '';
    return;
  }
  if(!window._fcMadJours.length) {
    const v = String(document.getElementById('fc-dt')?.value || '');
    window._fcMadJours = [{ d: v.slice(0, 10) || madJourISO(new Date()), t: v.slice(11, 16) || '09:00', h: MAD_H_MIN }];
  }
  fcMadRendre(); fcMadTotal(); fcMadTauxAuto(false);
};
function fcMadRendre() {
  const box = document.getElementById('fc-mad-jours'); if(!box) return;
  const j = window._fcMadJours;
  box.innerHTML = j.map(function(x, i){ return madLigneJour(x, i, j.length, 'fc'); }).join('');
  const add = document.getElementById('fc-mad-ajouter'); if(add) add.style.display = j.length >= MAD_JOURS_MAX ? 'none' : '';
}
window.fcMadChamp = function(i, k, v) {
  const x = window._fcMadJours[i]; if(!x) return;
  if(k === 'h') x.h = madHeures(parseInt(v, 10)) || MAD_H_MIN; else x[k] = String(v || '');
  fcMadTotal();
};
window.fcMadAjouter = function() {
  const j = window._fcMadJours; if(j.length >= MAD_JOURS_MAX) return;
  const der = j[j.length - 1] || { d: madJourISO(new Date()), t: '09:00', h: MAD_H_MIN };
  j.push({ d: madJourSuivant(der.d), t: der.t || '09:00', h: der.h || MAD_H_MIN });
  fcMadRendre(); fcMadTotal();
};
window.fcMadRetirer = function(i) {
  const j = window._fcMadJours; if(j.length <= 1) return;
  j.splice(i, 1); fcMadRendre(); fcMadTotal();
};
// Tarifs à l'heure du véhicule choisi (sans écraser un tarif tapé à la main)
window.fcMadTauxAuto = async function(force) {
  if(document.getElementById('fc-type')?.value !== 'mad') return;
  await madTarifsCharger();
  const veh = document.getElementById('fc-veh')?.value || 'berline';
  [['fc-mad-tx', madTx(veh)], ['fc-mad-txch', madTxCh(veh)]].forEach(function(p){
    const el = document.getElementById(p[0]); if(!el) return;
    if(force === true || el.value === '' || el.dataset.auto !== '0') { el.value = p[1] > 0 ? p[1] : ''; el.dataset.auto = '1'; }
  });
  fcMadTotal();
};
function fcMadNombre(id) { const n = parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.')); return (isFinite(n) && n > 0) ? n : 0; }
window.fcMadTotal = function() {
  const jours = madJoursValides(window._fcMadJours), nb = jours.length, hTot = jours.reduce(function(s, x){ return s + x.h; }, 0);
  const tx = fcMadNombre('fc-mad-tx'), txch = fcMadNombre('fc-mad-txch');
  // Champs historiques gardés à jour (délai de réservation, calculs existants) : premier jour.
  const dt = document.getElementById('fc-dt'); if(dt && jours[0]) dt.value = jours[0].dt;
  const du = document.getElementById('fc-duree'); if(du && jours[0]) du.value = jours[0].h + 'h';
  const pm = document.getElementById('fc-prix-mad'); if(pm) pm.value = jours[0] ? Math.round(jours[0].h * tx * 100) / 100 : '';
  const cl = Math.round(hTot * tx * 100) / 100, ch = Math.round(hTot * txch * 100) / 100;
  const tot = document.getElementById('fc-mad-total');
  if(tot) tot.innerHTML = nb ? (nb + ' jour' + (nb > 1 ? 's' : '') + ' · ' + hTot + ' h · client <strong>' + madEuros(cl) + '</strong> · chauffeur <strong style="color:var(--green)">' + madEuros(ch) + '</strong>') : '';
  const m = document.getElementById('fc-marge'); if(m && document.getElementById('fc-type')?.value === 'mad') m.textContent = (tx || txch) ? madEuros(cl - ch) : '—';
};
// Enregistrement : appelé par saveCourse (data = la course préparée par le formulaire).
window.fcMadEnregistrer = async function(data, clientName, paxCount) {
  const err = madControle(window._fcMadJours);
  if(err) { showToast(err, true); return; }
  const jours = madJoursValides(window._fcMadJours), n = jours.length;
  try {
    await resaDelaisCharger();
    for(const j of jours) if(resaTropTot(data.vehicule, j.dt, true)) { showToast(resaMessage(data.vehicule) + ' (' + madDateTexte(j.dt) + ')', true); return; }
  } catch(e) {}
  const tx = fcMadNombre('fc-mad-tx'), txch = fcMadNombre('fc-mad-txch');
  if(tx > 1000 || txch > 1000) { showToast('Tarif à l\'heure trop élevé (1 000 € maximum)', true); return; }
  const groupe = madGroupeId();
  const liste = jours.map(function(j, i){
    const prix = Math.round(j.h * tx * 100) / 100, pch = Math.round(j.h * txch * 100) / 100;
    return Object.assign({}, data, {
      type: 'mad', datetime: j.dt, duree: j.h + 'h', dureeH: j.h, madGroupe: groupe, madJour: i + 1, madNbJours: n,
      prix: prix, prixChauffeur: pch, marge: Math.round((prix - pch) * 100) / 100,
      ref: (n > 1 && data.ref) ? data.ref + '-J' + (i + 1) : data.ref,
      notes: ('⏱️ Mise à disposition ' + j.h + ' h' + (n > 1 ? ' — jour ' + (i + 1) + '/' + n : '') + (data.notes ? '\n' + data.notes : '')).slice(0, 2000)
    });
  });
  closeMo('course');
  if(n > 1) { const imm = document.getElementById('fc-immediate'); if(imm) imm.checked = false; }     // « immédiate » n'a de sens que pour un seul jour
  const creer = async function() {
    showToast(n > 1 ? ('Enregistrement des ' + n + ' jours...') : 'Enregistrement...');
    for(const d of liste) { await _saveCourseForce(d, clientName, paxCount); }
    if(n > 1) showToast('✓ Mise à disposition créée : ' + n + ' jours (un transfert par jour)');
    window._fcMadJours = [];
  };
  if(data.chauffeur) {
    let conflit = null;
    for(const d of liste) { conflit = detectConflict(data.chauffeur, d.datetime, null, null, d.lieu); if(conflit) break; }
    if(conflit) {
      const ov = showConflictWarning(conflit, data.chauffeur);
      document.getElementById('conflict-force-btn').onclick = async function() { ov.remove(); await creer(); };
      return;
    }
  }
  await creer();
};
