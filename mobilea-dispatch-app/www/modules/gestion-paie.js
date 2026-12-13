// MOBILEA — module « Gestion, paie et rentabilité » (bloc B33), extrait de app.js le 13/12/2026.
// Chargé APRÈS app.js et AVANT modules/rapport-ca.js (qui l'utilise). Contenu identique, rien n'a été réécrit.
// ═══════════════════════════════════════════════════════════════════════════
//  💼 GESTION, PAIE ET RENTABILITÉ (Rapports → « Gestion & rentabilité »)
//  Société → Chauffeur → Heures → Salaire → Frais → Véhicule → Coût réel → Marge
//
//  Réutilise l'existant (aucun doublon) :
//   • heures      = pointeuse (/pointages : date, heureDebut, heureFin, pause,
//                   véhicule du jour) — pour un gérant, ses pointages privés
//                   remplacent ceux du chauffeur, comme dans « Pointage ».
//   • CA          = transferts (prix facturé → HT avec la TVA de l'app),
//                   y compris l'archive.
//   • société     = champ « Société » des chauffeurs / véhicules.
//   • motorisation= champ du module CO₂ (diesel, essence, hybride, électrique…).
//  Nouvelles données (confidentielles, jamais sur les fiches lisibles par tous) :
//   MOBILEA (admin)           gérant (privé, gerant_data/{uid}/…)
//   paie_remu/{chauffeurId}    → taux et type de rémunération
//   paie_regles                → règles de paie de la société + % de charges
//   veh_couts/{vehiculeId}     → coûts mensuels du véhicule
//   frais/{id}                 → dépenses déclarées (chauffeur, admin, gérant)
//   paie/{AAAAMM}/{chauffeurId}→ récap mensuel (brouillon → validé), historique
//  Chauffeurs payés à l'heure : salariés MOBILEA et chauffeurs des gérants.
//  Sous-traitants payés à la course : coût = « prix chauffeur » (inchangé).
//  Rentabilité calculée sur le CA HORS TAXES. Coût salarié = brut × (1 + % de
//  charges patronales de la société). Le chauffeur ne voit pas son récap.
//  Montants calculés = aide à la paie, pas un bulletin de salaire officiel.
// ═══════════════════════════════════════════════════════════════════════════
const RG = { ctx: null, onglet: 'bord', mois: '', annee: '', filtres: { soc: '', ch: '', veh: '', moto: '', type: '' }, d: null, focus: null };
const RG_FRAIS_CAT = { carburant: '⛽ Carburant', recharge: '🔌 Recharge électrique', peage: '🛣️ Péage', parking: '🅿️ Parking', lavage: '🧽 Lavage', autre: '📎 Autre frais pro' };
const RG_REGLES_DEF = { seuilHebdo: 35, seuilSup2: 43, majSup1: 25, majSup2: 50, majDim: 0, majFerie: 0, nuitDebut: '21:00', nuitFin: '06:00', majNuit: 0, chargesPct: '', jourMax: 12, semaineMax: 48, carbuMax: 150 };
function rgP2(n) { return String(n).padStart(2, '0'); }
function rgIso(d) { return d.getFullYear() + '-' + rgP2(d.getMonth() + 1) + '-' + rgP2(d.getDate()); }
function rgEur(v) { return (Math.round((parseFloat(v) || 0) * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }
function rgEur0(v) { return Math.round(parseFloat(v) || 0).toLocaleString('fr-FR') + ' €'; }
function rgH(h) { h = Math.round((parseFloat(h) || 0) * 100) / 100; return String(h).replace('.', ',') + ' h'; }
function rgNum(v) { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
function rgSocCle(nom) { return String(nom || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'MOBILEA'; }
function rgNomCh(c) { return ((c.prenom || '') + (c.nom ? ' ' + c.nom : '')).trim(); }
function rgMoisLabel(m) { const d = new Date(m + '-15T12:00:00'); const s = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1); }
function rgEstElec(v) { return v && v.motorisation === 'electrique'; }

// ── Jours fériés (France métropolitaine) ────────────────────────────────────
function rgPaques(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da, 12);
}
const _rgFer = {};
function rgFeries(y) {
  if (_rgFer[y]) return _rgFer[y];
  const P = rgPaques(y), plus = function(n){ const d = new Date(P); d.setDate(d.getDate() + n); return rgIso(d); };
  const o = {};
  o[y + '-01-01'] = 'Jour de l\'an'; o[plus(1)] = 'Lundi de Pâques'; o[y + '-05-01'] = 'Fête du travail'; o[y + '-05-08'] = 'Victoire 1945';
  o[plus(39)] = 'Ascension'; o[plus(50)] = 'Lundi de Pentecôte'; o[y + '-07-14'] = 'Fête nationale'; o[y + '-08-15'] = 'Assomption';
  o[y + '-11-01'] = 'Toussaint'; o[y + '-11-11'] = 'Armistice'; o[y + '-12-25'] = 'Noël';
  return (_rgFer[y] = o);
}
function rgFerie(jour) { return rgFeries(parseInt(jour.slice(0, 4), 10))[jour] || ''; }

// ── Calcul des heures et de la paie à partir de la pointeuse ────────────────
// Chaque minute pointée est classée : jour férié > dimanche > normale ; les
// heures de nuit (plage réglable) donnent un supplément en plus. Heures sup :
// au-delà du seuil HEBDOMADAIRE (semaine du lundi au dimanche, en comptant les
// jours du mois précédent de la même semaine), les heures normales passent en
// sup 1 (ex. +25 %) puis en sup 2 au-delà du 2e seuil (ex. +50 %). Les heures
// de dimanche / férié gardent leur taux (pas de cumul) mais comptent dans la
// semaine. La pause est retirée proportionnellement.
function rgMin(hhmm) { const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || '')); return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null; }
function rgLundi(jour) { const d = new Date(jour + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return rgIso(d); }
function rgCalculerHeures(pts, mois, regles) {
  regles = Object.assign({}, RG_REGLES_DEF, regles || {});
  const H = { normal: 0, sup1: 0, sup2: 0, dim: 0, ferie: 0, nuit: 0 }, jours = {}, sansFin = [], longs = [], feriesTrav = {};
  const nD = rgMin(regles.nuitDebut), nF = rgMin(regles.nuitFin);
  const estNuit = function(m){ if (nD == null || nF == null || nD === nF) return false; return nD > nF ? (m >= nD || m < nF) : (m >= nD && m < nF); };
  const seuil1 = rgNum(regles.seuilHebdo) * 60, seuil2 = Math.max(seuil1, rgNum(regles.seuilSup2) * 60);
  const semaines = {};
  const L = pts.filter(function(p){ return p && p.date; }).slice().sort(function(a, b){ return (a.date + (a.heureDebut || '')).localeCompare(b.date + (b.heureDebut || '')); });
  const finMois = mois + '-31', debutMois = mois + '-01', lundi0 = rgLundi(debutMois);
  L.forEach(function(p){
    if (p.date < lundi0 || p.date > finMois) return;
    const d0 = rgMin(p.heureDebut), f0 = rgMin(p.heureFin);
    if (d0 == null) return;
    if (f0 == null) { if (p.date.slice(0, 7) === mois && p.date < rgIso(new Date())) sansFin.push(p); return; }
    let duree = f0 - d0; if (duree <= 0) duree += 1440;
    const pause = Math.max(0, rgNum(p.pauseMinutes)), net = Math.max(0, duree - pause), poids = duree ? net / duree : 0;
    const dansMois = p.date.slice(0, 7) === mois;
    if (dansMois && net / 60 > rgNum(regles.jourMax)) longs.push({ date: p.date, h: net / 60 });
    for (let k = 0; k < duree; k++) {
      const abs = d0 + k, jourDecal = Math.floor(abs / 1440), m = abs % 1440;
      let jour = p.date;
      if (jourDecal) { const dd = new Date(p.date + 'T12:00:00'); dd.setDate(dd.getDate() + jourDecal); jour = rgIso(dd); }
      const wk = rgLundi(jour);
      const avant = semaines[wk] || 0; semaines[wk] = avant + poids;
      if (jour.slice(0, 7) !== mois) continue;
      const fer = rgFerie(jour), dimanche = new Date(jour + 'T12:00:00').getDay() === 0;
      const cat = fer ? 'ferie' : (dimanche ? 'dim' : 'normal');
      if (cat === 'normal' && seuil1 > 0) {
        // Une minute peut chevaucher le seuil : on la partage exactement.
        let w = poids, a = avant;
        const n1 = Math.max(0, Math.min(w, seuil1 - a)); H.normal += n1 / 60; w -= n1; a += n1;
        const n2 = Math.max(0, Math.min(w, seuil2 - a)); H.sup1 += n2 / 60; w -= n2;
        if (w > 1e-9) H.sup2 += w / 60;
      } else H[cat] += poids / 60;
      if (estNuit(m)) H.nuit += poids / 60;
      if (fer) feriesTrav[jour] = fer;
      jours[jour] = 1;
    }
  });
  const semLongues = Object.keys(semaines).filter(function(w){ return semaines[w] / 60 > rgNum(regles.semaineMax) && (w.slice(0, 7) === mois || rgIso(new Date(new Date(w + 'T12:00:00').getTime() + 6 * 864e5)).slice(0, 7) === mois); }).map(function(w){ return { semaine: w, h: semaines[w] / 60 }; });
  Object.keys(H).forEach(function(k){ H[k] = Math.round(H[k] * 100) / 100; });
  return { h: H, jours: Object.keys(jours).length, sansFin: sansFin, longs: longs, semLongues: semLongues, feriesTrav: feriesTrav };
}
function rgTaux(remu, regles) {
  regles = Object.assign({}, RG_REGLES_DEF, regles || {}); remu = remu || {};
  const t = rgNum(remu.taux);
  return {
    normal: t,
    sup1: rgNum(remu.tauxSup) || t * (1 + rgNum(regles.majSup1) / 100),
    sup2: rgNum(remu.tauxSup) || t * (1 + rgNum(regles.majSup2) / 100),
    dim: rgNum(remu.tauxDim) || t * (1 + rgNum(regles.majDim) / 100),
    ferie: rgNum(remu.tauxFerie) || t * (1 + rgNum(regles.majFerie) / 100),
    nuit: rgNum(remu.tauxNuit) || t * rgNum(regles.majNuit) / 100   // supplément par heure de nuit
  };
}
function rgMontants(h, taux, primes, ajust) {
  const M = {}; let brut = 0;
  ['normal', 'sup1', 'sup2', 'dim', 'ferie', 'nuit'].forEach(function(k){ M[k] = Math.round((h[k] || 0) * (taux[k] || 0) * 100) / 100; brut += M[k]; });
  brut += rgNum(primes) + rgNum(ajust);
  return { m: M, brut: Math.round(brut * 100) / 100 };
}

// ── Contexte (admin MOBILEA ou gérant, données privées) ─────────────────────
function rgContexte() {
  if (SESSION && SESSION.role === 'admin') return { mode: 'admin', base: '', soc: '' };
  if (SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true && typeof gOpt === 'function' && gOpt('rapports')) return { mode: 'gerant', base: 'gerant_data/' + gUid() + '/', soc: (SESSION.socNom || '').trim() };
  return null;
}
async function rgGet(chemin) {
  const tok = await getAuthToken();
  try {
    const r = await fetch(FB_URL + '/' + RG.ctx.base + chemin + '.json' + authParam(tok));
    if (!r.ok) { if (r.status === 401 || r.status === 403) RG.refus = true; return null; }
    const v = await r.json(); try { localStorage.setItem('rg_' + RG.ctx.base + chemin, JSON.stringify(v)); } catch (e) {}
    return v;
  } catch (e) { try { return JSON.parse(localStorage.getItem('rg_' + RG.ctx.base + chemin) || 'null'); } catch (_) { return null; } }
}
async function rgPatch(chemin, cle, data) { return fbUpdate(RG.ctx.base + chemin, cle, data); }

// ── Chargement des données d'une période ────────────────────────────────────
function rgPeriodeMois() {
  if (RG._moisL) return RG._moisL;   // liste imposée (Rapport CA)
  if (RG.annee) { const L = []; for (let m = 1; m <= 12; m++) L.push(RG.annee + '-' + rgP2(m)); return L.filter(function(x){ return x <= rgIso(new Date()).slice(0, 7); }); }
  return [RG.mois];
}
async function rgCharger() {
  const ctx = RG.ctx;
  const d = { ch: [], veh: [], pts: [], courses: [], remu: {}, regles: {}, couts: {}, frais: [], paie: {} };
  if (ctx.mode === 'admin') {
    d.ch = (D.chauffeurs || []).filter(function(c){ return !c.archived; });
    d.veh = (D.vehicules || []).filter(function(v){ return !v.archived; });
    try { d.pts = await fbGet('pointages') || []; } catch (e) {}
    try { ensureArchiveLoaded(); } catch (e) {}
    const vus = new Set((D.courses || []).map(function(c){ return c._id; }));
    d.courses = (D.courses || []).concat((window._archiveCache || []).filter(function(c){ return !vus.has(c._id); }));
  } else {
    try { d.ch = await gEquipe(); } catch (e) {}
    try { const v = await fbGet('vehicules') || []; d.veh = v.filter(function(x){ return (x.societe || '').trim() === ctx.soc && !x.archived; }); } catch (e) {}
    let pub = []; try { pub = await fbGet('pointages') || []; } catch (e) {}
    try { await gpCharger(true); } catch (e) {}
    const priv = (typeof GP !== 'undefined' && GP.pointages) || {};
    const ids = new Set(d.ch.map(function(c){ return c._id; }));
    const parCle = {};
    pub.forEach(function(p){ if (ids.has(p.chauffeurId)) parCle[p._id] = p; });
    Object.keys(priv).forEach(function(k){ parCle[k] = Object.assign({ _id: k }, priv[k]); });
    d.pts = Object.keys(parCle).map(function(k){ return parCle[k]; });
    try { d.courses = await gMesTransferts(); } catch (e) {}
  }
  RG.refus = false;
  const [remu, regles, couts, frais] = await Promise.all([rgGet('paie_remu'), rgGet('paie_regles'), rgGet('veh_couts'), rgGet('frais')]);
  d.remu = remu || {}; d.regles = Object.assign({}, RG_REGLES_DEF, regles || {}); d.couts = couts || {};
  d.frais = Object.keys(frais || {}).map(function(k){ return Object.assign({ _id: k }, frais[k]); });
  try { d.frais = fileAppliquer(RG.ctx.base + 'frais', d.frais); } catch (e) {}
  const moisL = rgPeriodeMois();
  const P = await Promise.all(moisL.map(function(m){ return rgGet('paie/' + m.replace('-', '')); }));
  moisL.forEach(function(m, i){ d.paie[m] = P[i] || {}; });
  RG.d = d;
  return d;
}

// ── Société d'un chauffeur / véhicule ───────────────────────────────────────
function rgSocDe(x, champ) { const s = String((x && x[champ]) || '').trim(); return s && rgSocCle(s) !== 'MOBILEA' ? s : 'MOBILEA'; }
function rgChSoc(c) { return RG.ctx.mode === 'gerant' ? RG.ctx.soc : rgSocDe(c, 'soc_nom'); }
function rgVehSoc(v) { return RG.ctx.mode === 'gerant' ? RG.ctx.soc : rgSocDe(v, 'societe'); }
function rgVehDeCourse(c, d, ptsJour) {
  const imm = String(c.vehImmat || c.immat || '').trim().toUpperCase();
  if (imm) { const v = d.veh.find(function(x){ return String(x.immat || '').trim().toUpperCase() === imm; }); if (v) return v; }
  const p = ptsJour; if (p && p.vehiculeId) return d.veh.find(function(x){ return x._id === p.vehiculeId; }) || null;
  return null;
}
function rgVehDePointage(p, d) {
  if (p.vehiculeId) { const v = d.veh.find(function(x){ return x._id === p.vehiculeId; }); if (v) return v; }
  const lab = String(p.vehiculeLabel || '').toUpperCase();
  if (lab) return d.veh.find(function(x){ return x.immat && lab.indexOf(String(x.immat).toUpperCase()) >= 0; }) || null;
  return null;
}

// ── Calcul complet d'une période ────────────────────────────────────────────
function rgCalculer() {
  const d = RG.d, f = RG.filtres, moisL = rgPeriodeMois(), regles = d.regles;
  const charges = rgNum(regles.chargesPct) / 100;
  const dansP = function(j){ return j && moisL.indexOf(j.slice(0, 7)) >= 0; };
  // Chauffeurs du périmètre
  let chs = d.ch.filter(function(c){ return !f.soc || rgChSoc(c) === f.soc; });
  const chParId = {}, chParNom = {}; d.ch.forEach(function(c){ chParId[c._id] = c; chParNom[rgNomCh(c)] = c; });
  // Véhicules du périmètre
  let vehs = d.veh.filter(function(v){ return (!f.soc || rgVehSoc(v) === f.soc) && (!f.moto || (v.motorisation || '') === f.moto) && (!f.type || (v.type || '') === f.type); });
  if (f.veh) vehs = vehs.filter(function(v){ return v._id === f.veh; });
  const R = { ch: {}, veh: {}, alertes: [], soc: null, moisL: moisL };
  const ligneCh = function(c){ return R.ch[c._id] || (R.ch[c._id] = { c: c, nom: rgNomCh(c), soc: rgChSoc(c), remu: d.remu[c._id] || null, missions: 0, ca: 0, caTtc: 0, prixCh: 0, h: { normal: 0, sup1: 0, sup2: 0, dim: 0, ferie: 0, nuit: 0 }, heures: 0, jours: 0, paie: null, brut: 0, coutSal: 0, vehCout: 0, energie: 0, peage: 0, autres: 0, fraisRemb: 0, vehs: {}, hVeh: {}, missVeh: {}, fdE: 0, fdP: 0, fdA: 0 }); };
  const ligneVeh = function(v){ return R.veh[v._id] || (R.veh[v._id] = { v: v, soc: rgVehSoc(v), couts: d.couts[v._id] || null, missions: 0, ca: 0, heures: 0, km: 0, fixe: 0, energie: 0, peage: 0, autres: 0, chSal: 0, hCh: {}, kmReleves: [] }); };
  chs.forEach(ligneCh); vehs.forEach(ligneVeh);
  // Pointages : heures par chauffeur et par véhicule
  const ptsParCh = {}, ptsJour = {};
  d.pts.forEach(function(p){ if (!p.chauffeurId) return; (ptsParCh[p.chauffeurId] = ptsParCh[p.chauffeurId] || []).push(p); ptsJour[p.chauffeurId + '|' + p.date] = p; });
  // Transferts : CA HT, missions, prix chauffeur
  d.courses.forEach(function(c){
    if (!STATUTS_CA.includes(c.statut)) return;
    const j = String(c.datetime || '').slice(0, 10); if (!dansP(j)) return;
    const ch = (c.chauffeurId && chParId[c.chauffeurId]) || chParNom[String(c.chauffeur || '').trim()];
    const pj = ch ? ptsJour[ch._id + '|' + j] : null;
    const v = rgVehDeCourse(c, d, pj);
    const caTtc = prixFacture(c), caHt = ht(caTtc);
    if (ch && R.ch[ch._id]) { const L = R.ch[ch._id]; L.missions++; L.ca += caHt; L.caTtc += caTtc; L.prixCh += rgNum(c.prixChauffeur); if (v) { L.vehs[v._id] = 1; L.missVeh[v._id] = (L.missVeh[v._id] || 0) + 1; } }
    if (v && R.veh[v._id]) { const W = R.veh[v._id]; W.missions++; W.ca += caHt; W.km += rgNum(c.kmBord) || rgNum(c.trajetKm); }
  });
  // Heures / paie par chauffeur
  moisL.forEach(function(m){
    Object.keys(R.ch).forEach(function(id){
      const L = R.ch[id], remu = L.remu, pts = ptsParCh[id] || [];
      const calc = rgCalculerHeures(pts, m, regles);
      ['normal', 'sup1', 'sup2', 'dim', 'ferie', 'nuit'].forEach(function(k){ L.h[k] += calc.h[k]; });
      L.jours += calc.jours;
      calc.sansFin.forEach(function(p){ R.alertes.push({ niv: 'rouge', type: 'pointage', txt: 'Pointage sans heure de fin — ' + L.nom + ' le ' + new Date(p.date + 'T12:00:00').toLocaleDateString('fr-FR') }); });
      calc.longs.forEach(function(x){ R.alertes.push({ niv: 'orange', type: 'heures', txt: 'Journée de ' + rgH(x.h) + ' — ' + L.nom + ' le ' + new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') }); });
      calc.semLongues.forEach(function(x){ R.alertes.push({ niv: 'orange', type: 'heures', txt: 'Semaine de ' + rgH(x.h) + ' — ' + L.nom + ' (semaine du ' + new Date(x.semaine + 'T12:00:00').toLocaleDateString('fr-FR') + ')' }); });
      if (remu && remu.type === 'horaire') {
        const rec = (d.paie[m] || {})[id];
        let brut;
        if (rec && rec.statut === 'valide') brut = rgNum(rec.brut);
        else {
          const h = rec && rec.heures ? rec.heures : calc.h;
          const taux = rec && rec.taux ? rec.taux : rgTaux(remu, regles);
          brut = rgMontants(h, taux, rec ? rec.primes : 0, rec ? rec.ajust : 0).brut;
        }
        L.brut += brut;
        if (Object.keys(calc.feriesTrav).length && !rgNum(remu.tauxFerie) && !rgNum(regles.majFerie)) R.alertes.push({ niv: 'orange', type: 'ferie', txt: 'Jour férié travaillé sans majoration réglée — ' + L.nom + ' (' + Object.keys(calc.feriesTrav).map(function(j){ return calc.feriesTrav[j] + ' ' + j.slice(8) + '/' + j.slice(5, 7); }).join(', ') + ')' });
      }
      // Heures par véhicule (pointeuse) — sert à répartir les coûts véhicule
      pts.forEach(function(p){
        if (String(p.date || '').slice(0, 7) !== m) return;
        const hh = p.heures != null ? rgNum(p.heures) : (heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes) || 0); if (!hh) return;
        const v = rgVehDePointage(p, d);
        if (v) { L.hVeh[v._id] = (L.hVeh[v._id] || 0) + hh; L.vehs[v._id] = 1; if (R.veh[v._id]) { R.veh[v._id].heures += hh; R.veh[v._id].hCh[id] = (R.veh[v._id].hCh[id] || 0) + hh; } }
      });
    });
  });
  Object.keys(R.ch).forEach(function(id){
    const L = R.ch[id];
    L.heures = L.h.normal + L.h.sup1 + L.h.sup2 + L.h.dim + L.h.ferie;
    if (L.remu && L.remu.type === 'horaire') L.coutSal = L.brut * (1 + charges);
    else L.coutSal = L.prixCh;                            // sous-traitant / à la course
    if (!L.remu && L.soc === (RG.ctx.mode === 'gerant' ? RG.ctx.soc : 'MOBILEA')) R.alertes.push({ niv: 'orange', type: 'taux', txt: 'Rémunération non renseignée — ' + L.nom });
    else if (L.remu && L.remu.type === 'horaire' && !rgNum(L.remu.taux)) R.alertes.push({ niv: 'rouge', type: 'taux', txt: 'Chauffeur sans taux horaire — ' + L.nom });
    if (!Object.keys(L.vehs).length && !d.veh.some(function(v){ return (v.chauffeur || '').trim() === L.nom; }) && (L.missions || L.heures)) R.alertes.push({ niv: 'gris', type: 'vehicule', txt: 'Chauffeur sans véhicule attribué — ' + L.nom });
  });
  // Frais de la période
  const fraisP = d.frais.filter(function(x){ return dansP(x.date) && x.statut !== 'refuse'; });
  R.frais = fraisP;
  fraisP.forEach(function(x){
    const mt = rgNum(x.montant), cat = x.categorie || 'autre';
    const W = x.vehiculeId && R.veh[x.vehiculeId], L = x.chauffeurId && R.ch[x.chauffeurId];
    const champ = (cat === 'carburant' || cat === 'recharge') ? 'energie' : ((cat === 'peage' || cat === 'parking') ? 'peage' : 'autres');
    if (W) { W[champ] += mt; if (rgNum(x.km)) W.kmReleves.push(rgNum(x.km)); }
    else if (L) { L[champ] += mt; if (champ === 'energie') L.fdE += mt; else if (champ === 'peage') L.fdP += mt; else L.fdA += mt; }   // frais sans véhicule : coût du chauffeur
    if (L && x.payePar === 'chauffeur' && x.statut === 'valide') L.fraisRemb += mt;
    if (!x.justificatif) R.alertes.push({ niv: 'gris', type: 'frais', txt: 'Frais sans justificatif — ' + (x.chauffeurNom || '') + ' · ' + (RG_FRAIS_CAT[cat] || cat) + ' ' + rgEur(mt) + ' le ' + new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') });
    if ((cat === 'carburant' || cat === 'recharge') && mt > rgNum(d.regles.carbuMax)) R.alertes.push({ niv: 'orange', type: 'carburant', txt: 'Dépense ' + (cat === 'recharge' ? 'recharge' : 'carburant') + ' élevée : ' + rgEur(mt) + ' — ' + (x.chauffeurNom || '') + ' le ' + new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') });
    if (x.statut !== 'valide') R.fraisAValider = (R.fraisAValider || 0) + 1;
  });
  // Coûts fixes véhicules × nb de mois + répartition chauffeurs
  Object.keys(R.veh).forEach(function(id){
    const W = R.veh[id], c = W.couts || {};
    const fixeMois = rgNum(c.leasing) + rgNum(c.assurance) + rgNum(c.entretien) + rgNum(c.assistance) + rgNum(c.autresFixes);
    W.fixe = fixeMois * moisL.length;
    W.detail = { leasing: rgNum(c.leasing) * moisL.length, assurance: rgNum(c.assurance) * moisL.length, entretien: rgNum(c.entretien) * moisL.length, assistance: rgNum(c.assistance) * moisL.length, autresFixes: rgNum(c.autresFixes) * moisL.length };
    if (W.kmReleves.length > 1) W.km = Math.max(W.km, Math.max.apply(null, W.kmReleves) - Math.min.apply(null, W.kmReleves));
    const budget = rgNum(c.budgetEnergie) * moisL.length;
    if (!fixeMois && (W.missions || W.heures)) R.alertes.push({ niv: 'orange', type: 'vehicule', txt: 'Véhicule sans coût renseigné — ' + rgVehNom(W.v) });
    if (budget && W.energie > budget * 1.3) R.alertes.push({ niv: 'orange', type: 'carburant', txt: (rgEstElec(W.v) ? 'Recharge' : 'Carburant') + ' au-dessus du budget — ' + rgVehNom(W.v) + ' : ' + rgEur0(W.energie) + ' pour ' + rgEur0(budget) + ' prévus' });
    W.coutVeh = W.fixe + W.energie + W.peage + W.autres;
    // Répartition aux chauffeurs selon les heures pointées avec ce véhicule
    const tot = Object.keys(W.hCh).reduce(function(s, k){ return s + W.hCh[k]; }, 0);
    W.reparti = 0;
    Object.keys(W.hCh).forEach(function(chId){
      const part = tot ? W.hCh[chId] / tot : 0, L = R.ch[chId];
      if (L) { L.vehCout += W.fixe * part; L.energie += W.energie * part; L.peage += W.peage * part; L.autres += W.autres * part; W.reparti += W.coutVeh * part; }
    });
    W.nonReparti = W.coutVeh - W.reparti;
  });
  // Salaire chauffeur imputé aux véhicules : selon les heures pointées avec
  // chaque véhicule, sinon selon le nombre de missions faites avec.
  Object.keys(R.ch).forEach(function(id){
    const L = R.ch[id], sH = Object.keys(L.hVeh).reduce(function(s, k){ return s + L.hVeh[k]; }, 0), sM = Object.keys(L.missVeh).reduce(function(s, k){ return s + L.missVeh[k]; }, 0);
    if (sH) Object.keys(L.hVeh).forEach(function(v){ if (R.veh[v]) R.veh[v].chSal += L.coutSal * L.hVeh[v] / sH; });
    else if (sM) Object.keys(L.missVeh).forEach(function(v){ if (R.veh[v]) R.veh[v].chSal += L.coutSal * L.missVeh[v] / sM; });
  });
  Object.keys(R.ch).forEach(function(id){ const L = R.ch[id]; L.coutTotal = L.coutSal + L.vehCout + L.energie + L.peage + L.autres; L.marge = L.ca - L.coutTotal; L.pct = L.ca ? L.marge / L.ca * 100 : null; });
  Object.keys(R.veh).forEach(function(id){ const W = R.veh[id]; W.coutTotal = W.coutVeh + W.chSal; W.marge = W.ca - W.coutTotal; W.pct = W.ca ? W.marge / W.ca * 100 : null; });
  // Filtres chauffeur / véhicule appliqués à l'affichage
  let lc = Object.keys(R.ch).map(function(k){ return R.ch[k]; });
  if (f.ch) lc = lc.filter(function(L){ return L.c._id === f.ch; });
  if (f.veh) lc = lc.filter(function(L){ return L.vehs[f.veh]; });
  if (f.moto || f.type) lc = lc.filter(function(L){ return Object.keys(L.vehs).some(function(v){ return R.veh[v]; }); });
  R.lc = lc.filter(function(L){ return L.missions || L.heures || L.coutTotal || (L.remu && L.remu.type === 'horaire'); }).sort(function(a, b){ return b.ca - a.ca; });
  R.lv = Object.keys(R.veh).map(function(k){ return R.veh[k]; }).filter(function(W){ return !f.ch || W.hCh[f.ch]; }).sort(function(a, b){ return b.ca - a.ca; });
  // Totaux société
  const S = { ca: 0, caTtc: 0, sal: 0, salBrut: 0, vehFixe: 0, energie: 0, peage: 0, autres: 0, heures: 0, missions: 0, nbCh: R.lc.length, nbVeh: R.lv.length };
  R.lc.forEach(function(L){ S.ca += L.ca; S.caTtc += L.caTtc; S.sal += L.coutSal; S.salBrut += L.brut; S.heures += L.heures; S.missions += L.missions; });
  R.lv.forEach(function(W){ S.vehFixe += W.fixe; S.energie += W.energie; S.peage += W.peage; S.autres += W.autres; });
  R.lc.forEach(function(L){ S.energie += L.fdE; S.peage += L.fdP; S.autres += L.fdA; });
  S.frais = S.energie + S.peage + S.autres; S.coutVeh = S.vehFixe + S.energie;
  S.cout = S.sal + S.vehFixe + S.frais; S.marge = S.ca - S.cout; S.pct = S.ca ? S.marge / S.ca * 100 : null;
  R.soc = S;
  R.alertes.sort(function(a, b){ const o = { rouge: 0, orange: 1, gris: 2 }; return o[a.niv] - o[b.niv]; });
  RG.R = R;
  return R;
}
function rgVehNom(v) { return ([v.marque, v.modele].filter(Boolean).join(' ') || 'Véhicule') + (v.immat ? ' — ' + v.immat : ''); }
function rgMotoNom(m) { const x = (typeof CO2_MOTOS !== 'undefined' ? CO2_MOTOS : []).find(function(a){ return a[0] === m; }); return x ? x[1] : (m ? m : 'Motorisation non renseignée'); }

// ── Interface ───────────────────────────────────────────────────────────────
const RG_IN = 'background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:7px 9px;color:var(--white);font-size:13px;max-width:100%;box-sizing:border-box';
window.rgOuvrir = async function(onglet, focus) {
  const ctx = rgContexte();
  if (!ctx) { showToast('Accès réservé à l\'administrateur ou au gérant (option Rapports)', true); return; }
  RG.ctx = ctx; RG.onglet = onglet || RG.onglet || 'bord'; RG.focus = focus || null;
  if (!RG.mois) { const n = new Date(); n.setDate(1); RG.mois = rgIso(n).slice(0, 7); }
  if (ctx.mode === 'gerant') RG.filtres.soc = '';
  const old = document.getElementById('rg-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'rg-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:330;display:flex;align-items:center;justify-content:center;padding:16px';
  const ong = [['bord', '📊 Tableau de bord'], ['chauffeurs', '👤 Chauffeurs'], ['vehicules', '🚐 Véhicules'], ['paie', '💶 Paie'], ['frais', '🧾 Frais'], ['param', '⚙️ Paramètres']];
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:1100px;max-width:100%;max-height:94vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;flex-direction:column;gap:8px">'
    +   '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="font-size:16px;font-weight:800">💼 Gestion, paie & rentabilité' + (ctx.mode === 'gerant' ? ' — ' + E(ctx.soc) : '') + '</div><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'rg-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    +   '<div id="rg-onglets" style="display:flex;gap:6px;flex-wrap:wrap;padding-bottom:2px">' + ong.map(function(o){ return '<button class="btn btn-' + (o[0] === RG.onglet ? 's' : 'ghost') + ' btn-sm" data-o="' + o[0] + '" onclick="rgOnglet(\'' + o[0] + '\')" style="white-space:nowrap">' + o[1] + '</button>'; }).join('') + '</div>'
    +   '<div id="rg-filtres" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"></div>'
    + '</div>'
    + '<div id="rg-corps" style="padding:14px 16px;overflow:auto">Chargement…</div>'
    + '<div style="padding:10px 16px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" onclick="rgExporter(\'csv\')"><i class="fas fa-file-csv"></i> CSV</button><button class="btn btn-ghost btn-sm" onclick="rgExporter(\'pdf\')"><i class="fas fa-file-pdf"></i> PDF</button><button class="btn btn-p btn-sm" onclick="rgExporter(\'xlsx\')"><i class="fas fa-file-excel"></i> Excel</button></div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  await rgRecharger();
};
window.rgOnglet = function(o) {
  RG.onglet = o; RG.focus = null;
  document.querySelectorAll('#rg-onglets button').forEach(function(b){ b.className = 'btn btn-' + (b.dataset.o === o ? 's' : 'ghost') + ' btn-sm'; });
  rgDessiner();
};
async function rgRecharger() {
  const box = document.getElementById('rg-corps'); if (box) box.innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted)">Chargement…</div>';
  await rgCharger();
  await rgAutoBrouillons();
  rgFiltresHtml();
  rgDessiner();
}
function rgFiltresHtml() {
  const el = document.getElementById('rg-filtres'); if (!el) return;
  const d = RG.d, f = RG.filtres, an = new Date().getFullYear();
  const socs = RG.ctx.mode === 'admin' ? ['MOBILEA'].concat(getSocietesList().map(function(s){ return s.nom; }).filter(function(n){ return rgSocCle(n) !== 'MOBILEA'; })) : [];
  const opt = function(v, l, sel){ return '<option value="' + E(v) + '"' + (v === sel ? ' selected' : '') + '>' + E(l) + '</option>'; };
  const motos = Array.from(new Set(d.veh.map(function(v){ return v.motorisation || ''; }).filter(Boolean)));
  const types = Array.from(new Set(d.veh.map(function(v){ return v.type || ''; }).filter(Boolean)));
  el.innerHTML = '<input type="month" value="' + RG.mois + '" onchange="rgFiltre(\'mois\',this.value)" style="' + RG_IN + (RG.annee ? ';opacity:.45' : '') + '">'
    + '<select onchange="rgFiltre(\'annee\',this.value)" style="' + RG_IN + '"><option value="">Mois choisi</option>' + [an, an - 1, an - 2].map(function(y){ return opt(String(y), 'Année ' + y, RG.annee); }).join('') + '</select>'
    + (socs.length ? '<select onchange="rgFiltre(\'soc\',this.value)" style="' + RG_IN + ';max-width:180px">' + opt('', 'Toutes les sociétés', f.soc) + socs.map(function(s){ return opt(s, s, f.soc); }).join('') + '</select>' : '')
    + '<select onchange="rgFiltre(\'ch\',this.value)" style="' + RG_IN + ';max-width:170px">' + opt('', 'Tous les chauffeurs', f.ch) + d.ch.filter(function(c){ return !f.soc || rgChSoc(c) === f.soc; }).sort(function(a, b){ return rgNomCh(a).localeCompare(rgNomCh(b), 'fr'); }).map(function(c){ return opt(c._id, rgNomCh(c), f.ch); }).join('') + '</select>'
    + '<select onchange="rgFiltre(\'veh\',this.value)" style="' + RG_IN + ';max-width:170px">' + opt('', 'Tous les véhicules', f.veh) + d.veh.filter(function(v){ return !f.soc || rgVehSoc(v) === f.soc; }).map(function(v){ return opt(v._id, rgVehNom(v), f.veh); }).join('') + '</select>'
    + '<select onchange="rgFiltre(\'moto\',this.value)" style="' + RG_IN + '">' + opt('', 'Toutes motorisations', f.moto) + motos.map(function(m){ return opt(m, rgMotoNom(m), f.moto); }).join('') + '</select>'
    + '<select onchange="rgFiltre(\'type\',this.value)" style="' + RG_IN + '">' + opt('', 'Tous types', f.type) + types.map(function(t){ return opt(t, (typeof gVehNom === 'function' ? gVehNom(t) : t), f.type); }).join('') + '</select>';
}
window.rgFiltre = async function(k, v) {
  if (k === 'mois') { RG.mois = v || RG.mois; RG.annee = ''; await rgRecharger(); return; }
  if (k === 'annee') { RG.annee = v; await rgRecharger(); return; }
  RG.filtres[k] = v; rgFiltresHtml(); rgDessiner();
};
function rgLibPeriode() { return RG.annee ? 'Année ' + RG.annee : rgMoisLabel(RG.mois); }
function rgKpi(t, v, s, col) { return '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px;min-width:0"><div style="font-size:11px;color:var(--muted)">' + t + '</div><div style="font-size:17px;font-weight:800;margin-top:2px;color:' + (col || 'var(--white)') + '">' + v + '</div>' + (s ? '<div style="font-size:11px;color:var(--muted);margin-top:2px">' + s + '</div>' : '') + '</div>'; }
function rgGrille(L) { return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:12px">' + L.join('') + '</div>'; }
function rgPct(p) { return p == null ? '—' : (Math.round(p * 10) / 10).toString().replace('.', ',') + ' %'; }
function rgColMarge(v) { return v >= 0 ? '#16a34a' : '#dc2626'; }
const RG_TH = 'text-align:left;padding:7px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border);white-space:nowrap';
const RG_TD = 'padding:7px;font-size:12.5px;border-bottom:1px solid var(--border);white-space:nowrap';
function rgTable(cols, lignes, vide) {
  if (!lignes.length) return '<div style="padding:18px;text-align:center;color:var(--muted)">' + (vide || 'Aucune donnée sur la période.') + '</div>';
  return '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>' + cols.map(function(c, i){ return '<th style="' + RG_TH + (i ? ';text-align:right' : '') + '">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + lignes.join('') + '</tbody></table></div>';
}
function rgTr(cells, onclick) { return '<tr' + (onclick ? ' style="cursor:pointer" onclick="' + onclick + '"' : '') + '>' + cells.map(function(c, i){ return '<td style="' + RG_TD + (i ? ';text-align:right' : '') + '">' + c + '</td>'; }).join('') + '</tr>'; }
function rgDessiner() {
  const box = document.getElementById('rg-corps'); if (!box || !RG.d) return;
  const R = rgCalculer();
  let h = RG.refus ? '<div style="background:rgba(220,38,38,.1);border:1px solid rgba(220,38,38,.4);border-radius:10px;padding:10px;margin-bottom:10px;font-size:12px">⚠️ Lecture des données de paie refusée par le serveur : publiez les nouvelles règles Firebase (fichier fourni).</div>' : '';
  if (RG.onglet === 'bord') h += rgVueBord(R);
  else if (RG.onglet === 'chauffeurs') h += RG.focus && RG.focus.ch ? rgVueChauffeur(R, RG.focus.ch) : rgVueChauffeurs(R);
  else if (RG.onglet === 'vehicules') h += RG.focus && RG.focus.veh ? rgVueVehicule(R, RG.focus.veh) : rgVueVehicules(R);
  else if (RG.onglet === 'paie') h += rgVuePaie(R);
  else if (RG.onglet === 'frais') h += rgVueFrais(R);
  else if (RG.onglet === 'param') h += rgVueParam(R);
  box.innerHTML = h;
}
function rgBarres(L) {
  const max = Math.max.apply(null, L.map(function(x){ return Math.max(x.ca, x.coutTotal); }).concat([1]));
  return L.slice(0, 12).map(function(x){ return '<div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px;align-items:center;margin:5px 0"><div style="font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + E(x.nom) + '</div><div>'
    + '<div style="height:8px;border-radius:4px;background:#3b82f6;width:' + Math.max(1, x.ca / max * 100) + '%" title="CA HT ' + rgEur0(x.ca) + '"></div>'
    + '<div style="height:8px;border-radius:4px;background:#f59e0b;margin-top:2px;width:' + Math.max(1, x.coutTotal / max * 100) + '%" title="Coût ' + rgEur0(x.coutTotal) + '"></div></div></div>'; }).join('')
    + '<div style="font-size:11px;color:var(--muted);margin-top:4px"><span style="color:#3b82f6">■</span> CA HT &nbsp; <span style="color:#f59e0b">■</span> coût total</div>';
}
function rgAlertesHtml(R) {
  if (!R.alertes.length) return '<div style="font-size:12px;color:#16a34a">✅ Aucune alerte sur la période.</div>';
  const c = { rouge: '#dc2626', orange: '#d97706', gris: 'var(--muted)' };
  return R.alertes.slice(0, 60).map(function(a){ return '<div style="font-size:12px;padding:5px 0;border-bottom:1px solid var(--border);color:' + c[a.niv] + '">' + (a.niv === 'rouge' ? '🔴' : a.niv === 'orange' ? '🟠' : '⚪') + ' ' + E(a.txt) + '</div>'; }).join('') + (R.alertes.length > 60 ? '<div style="font-size:11px;color:var(--muted)">+ ' + (R.alertes.length - 60) + ' autres</div>' : '');
}
function rgVueBord(R) {
  const S = R.soc, n = Math.max(1, S.nbCh), nv = Math.max(1, S.nbVeh);
  const vehCa = R.lv.reduce(function(s, W){ return s + W.ca; }, 0), vehMarge = R.lv.reduce(function(s, W){ return s + W.marge; }, 0), vehCout = R.lv.reduce(function(s, W){ return s + W.coutVeh; }, 0);
  return '<div style="font-size:13px;color:var(--muted);margin-bottom:8px">' + E(rgLibPeriode()) + (RG.filtres.soc ? ' · ' + E(RG.filtres.soc) : '') + ' · CA hors taxes</div>'
    + '<div style="font-size:14px;font-weight:800;margin:4px 0 6px">🏢 Société</div>'
    + rgGrille([rgKpi('CA HT', rgEur0(S.ca), 'TTC ' + rgEur0(S.caTtc), '#3b82f6'), rgKpi('Coût total', rgEur0(S.cout)), rgKpi('Salaires et chauffeurs', rgEur0(S.sal), rgNum(RG.d.regles.chargesPct) ? 'charges ' + RG.d.regles.chargesPct + ' % incluses' : 'brut / prix chauffeur'), rgKpi('Coût véhicules', rgEur0(S.vehFixe + S.energie), 'fixe ' + rgEur0(S.vehFixe) + ' + énergie ' + rgEur0(S.energie)), rgKpi('Frais', rgEur0(S.frais), 'péages/parking ' + rgEur0(S.peage)), rgKpi('Marge', rgEur0(S.marge), rgPct(S.pct), rgColMarge(S.marge))])
    + '<div style="font-size:14px;font-weight:800;margin:10px 0 6px">👤 Chauffeurs</div>'
    + rgGrille([rgKpi('Chauffeurs', String(S.nbCh)), rgKpi('Heures travaillées', rgH(S.heures), S.missions + ' missions'), rgKpi('Salaire total', rgEur0(S.salBrut), 'brut des salariés'), rgKpi('CA moyen / chauffeur', rgEur0(S.ca / n)), rgKpi('Coût moyen / chauffeur', rgEur0(R.lc.reduce(function(s, L){ return s + L.coutTotal; }, 0) / n)), rgKpi('Marge moyenne', rgEur0(R.lc.reduce(function(s, L){ return s + L.marge; }, 0) / n), '', rgColMarge(S.marge))])
    + '<div style="font-size:14px;font-weight:800;margin:10px 0 6px">🚐 Véhicules</div>'
    + rgGrille([rgKpi('Véhicules', String(S.nbVeh)), rgKpi('Véhicules + leurs frais', rgEur0(vehCout), 'fixe, énergie, péages, autres'), rgKpi('CA / véhicule', rgEur0(vehCa / nv)), rgKpi('Coût moyen / véhicule', rgEur0(vehCout / nv)), rgKpi('Marge / véhicule', rgEur0(vehMarge / nv), 'salaire chauffeur inclus', rgColMarge(vehMarge))])
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px;margin-top:6px">'
    +   '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0"><div style="font-size:13px;font-weight:800;margin-bottom:6px">CA et coût par chauffeur</div>' + (R.lc.length ? rgBarres(R.lc) : '<div style="color:var(--muted);font-size:12px">Aucune donnée.</div>') + '</div>'
    +   '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0"><div style="font-size:13px;font-weight:800;margin-bottom:6px">⚠️ Alertes et contrôles (' + R.alertes.length + ')</div>' + rgAlertesHtml(R) + '</div>'
    + '</div>';
}
function rgVueChauffeurs(R) {
  return '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">' + E(rgLibPeriode()) + ' · touchez un chauffeur pour son compte de résultat</div>'
    + rgTable(['Chauffeur', 'Missions', 'Heures', 'CA HT', 'Salaire / prix chauffeur', 'Véhicule', 'Énergie', 'Péages / parking', 'Autres', 'Coût total', 'Marge', 'Marge %'],
      R.lc.map(function(L){ return rgTr(['<b>' + E(L.nom) + '</b>' + (L.remu && L.remu.type === 'horaire' ? ' <span style="font-size:10px;color:var(--muted)">salarié</span>' : ''), L.missions, L.heures ? rgH(L.heures) : '—', rgEur0(L.ca), rgEur0(L.coutSal), rgEur0(L.vehCout), rgEur0(L.energie), rgEur0(L.peage), rgEur0(L.autres), rgEur0(L.coutTotal), '<b style="color:' + rgColMarge(L.marge) + '">' + rgEur0(L.marge) + '</b>', rgPct(L.pct)], 'rgFocus(\'ch\',\'' + L.c._id + '\')'); }));
}
window.rgFocus = function(k, id) { RG.focus = {}; RG.focus[k] = id; if (k === 'ch') RG.onglet = 'chauffeurs'; if (k === 'veh') RG.onglet = 'vehicules'; document.querySelectorAll('#rg-onglets button').forEach(function(b){ b.className = 'btn btn-' + (b.dataset.o === RG.onglet ? 's' : 'ghost') + ' btn-sm'; }); rgDessiner(); };
function rgLigneRes(l, v, gras) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--border);font-size:13px' + (gras ? ';font-weight:800' : '') + '"><span>' + l + '</span><span>' + v + '</span></div>'; }
function rgVueChauffeur(R, id) {
  const L = R.ch[id]; if (!L) return '<div>Chauffeur introuvable. <button class="btn btn-ghost btn-xs" onclick="rgOnglet(\'chauffeurs\')">‹ Retour</button></div>';
  const d = RG.d, moisL = R.moisL;
  const missions = d.courses.filter(function(c){ return STATUTS_CA.includes(c.statut) && moisL.indexOf(String(c.datetime || '').slice(0, 7)) >= 0 && ((c.chauffeurId && c.chauffeurId === id) || String(c.chauffeur || '').trim() === L.nom); }).sort(function(a, b){ return String(a.datetime).localeCompare(String(b.datetime)); });
  const frais = R.frais.filter(function(x){ return x.chauffeurId === id; });
  const salarie = L.remu && L.remu.type === 'horaire';
  return '<button class="btn btn-ghost btn-xs" onclick="rgOnglet(\'chauffeurs\')">‹ Tous les chauffeurs</button>'
    + '<div style="font-size:17px;font-weight:800;margin:8px 0 2px">👤 ' + E(L.nom) + '</div><div style="font-size:12px;color:var(--muted);margin-bottom:10px">' + E(L.soc) + ' · ' + E(rgLibPeriode()) + ' · ' + (salarie ? 'salarié, ' + rgEur(L.remu.taux) + ' / h' : 'payé à la course') + '</div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px">'
    + '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px"><div style="font-weight:800;margin-bottom:6px">Compte de résultat</div>'
    +   rgLigneRes('CA généré (HT)', '<b style="color:#3b82f6">' + rgEur(L.ca) + '</b>') + '<div style="font-size:11px;color:var(--muted);margin:8px 0 2px">Coûts</div>'
    +   rgLigneRes(salarie ? 'Salaire' + (rgNum(d.regles.chargesPct) ? ' + charges ' + d.regles.chargesPct + ' %' : ' (brut)') : 'Prix chauffeur (à la course)', rgEur(L.coutSal))
    +   rgLigneRes('Véhicule (leasing, assurance, entretien…)', rgEur(L.vehCout)) + rgLigneRes('Carburant / recharge', rgEur(L.energie)) + rgLigneRes('Péages / parking', rgEur(L.peage)) + rgLigneRes('Autres frais', rgEur(L.autres))
    +   rgLigneRes('Coût total', rgEur(L.coutTotal), true) + rgLigneRes('Marge', '<span style="color:' + rgColMarge(L.marge) + '">' + rgEur(L.marge) + '</span>', true) + rgLigneRes('Marge %', rgPct(L.pct), true) + '</div>'
    + '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px"><div style="font-weight:800;margin-bottom:6px">Heures (pointeuse)</div>'
    +   rgLigneRes('Normales', rgH(L.h.normal)) + rgLigneRes('Supplémentaires (1)', rgH(L.h.sup1)) + rgLigneRes('Supplémentaires (2)', rgH(L.h.sup2)) + rgLigneRes('Dimanche', rgH(L.h.dim)) + rgLigneRes('Jours fériés', rgH(L.h.ferie)) + rgLigneRes('dont de nuit', rgH(L.h.nuit)) + rgLigneRes('Total', rgH(L.heures) + ' · ' + L.jours + ' jour(s)', true)
    +   '<div style="font-size:11px;color:var(--muted);margin-top:6px">Véhicules : ' + E(Object.keys(L.hVeh).map(function(v){ const W = d.veh.find(function(x){ return x._id === v; }); return (W ? rgVehNom(W) : v) + ' (' + rgH(L.hVeh[v]) + ')'; }).join(', ') || '—') + '</div></div></div>'
    + '<div style="font-size:14px;font-weight:800;margin:14px 0 6px">Missions (' + missions.length + ')</div>'
    + rgTable(['Date', 'Client', 'Trajet', 'CA HT', 'Prix chauffeur'], missions.slice(0, 300).map(function(c){ return rgTr([new Date(c.datetime).toLocaleDateString('fr-FR') + ' ' + String(c.datetime || '').slice(11, 16), E((c._priv && c._priv.clientNom) || c.client || ''), E((c.depart || c.lieu || '') + ' → ' + (c.arrivee || '')).slice(0, 80), rgEur(ht(prixFacture(c))), c.prixChauffeur ? rgEur(c.prixChauffeur) : '—']); }))
    + '<div style="font-size:14px;font-weight:800;margin:14px 0 6px">Frais (' + frais.length + ')</div>' + rgTableFrais(frais);
}
function rgVueVehicules(R) {
  return '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">' + E(rgLibPeriode()) + ' · coûts fixes = coûts mensuels × nombre de mois · touchez un véhicule pour son détail</div>'
    + rgTable(['Véhicule', 'Motorisation', 'Missions', 'Heures', 'Km', 'CA HT', 'Fixe', 'Carburant / recharge', 'Péages', 'Autres', 'Salaire chauffeur', 'Coût total', 'Marge', 'Marge %'],
      R.lv.map(function(W){ return rgTr(['<b>' + E(rgVehNom(W.v)) + '</b>', E(rgMotoNom(W.v.motorisation)), W.missions, W.heures ? rgH(W.heures) : '—', W.km ? Math.round(W.km).toLocaleString('fr-FR') : '—', rgEur0(W.ca), W.couts ? rgEur0(W.fixe) : '<span style="color:#d97706">à renseigner</span>', rgEur0(W.energie), rgEur0(W.peage), rgEur0(W.autres), rgEur0(W.chSal), rgEur0(W.coutTotal), '<b style="color:' + rgColMarge(W.marge) + '">' + rgEur0(W.marge) + '</b>', rgPct(W.pct)], 'rgFocus(\'veh\',\'' + W.v._id + '\')'); }), 'Aucun véhicule sur ce périmètre.');
}
function rgVueVehicule(R, id) {
  const W = R.veh[id]; if (!W) return '<button class="btn btn-ghost btn-xs" onclick="rgOnglet(\'vehicules\')">‹ Retour</button>';
  const elec = rgEstElec(W.v), c = W.couts || {};
  const frais = R.frais.filter(function(x){ return x.vehiculeId === id; });
  return '<button class="btn btn-ghost btn-xs" onclick="rgOnglet(\'vehicules\')">‹ Tous les véhicules</button>'
    + '<div style="font-size:17px;font-weight:800;margin:8px 0 2px">🚐 ' + E(rgVehNom(W.v)) + '</div><div style="font-size:12px;color:var(--muted);margin-bottom:10px">' + E(rgMotoNom(W.v.motorisation)) + ' · ' + E(W.soc) + ' · ' + E(rgLibPeriode()) + ' <button class="btn btn-ghost btn-xs" onclick="rgEditVeh(\'' + id + '\')">✏️ Coûts mensuels</button></div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px">'
    + '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px"><div style="font-weight:800;margin-bottom:6px">Compte de résultat</div>'
    +   rgLigneRes('CA généré (HT)', '<b style="color:#3b82f6">' + rgEur(W.ca) + '</b>') + rgLigneRes('Missions', String(W.missions)) + rgLigneRes('Heures', rgH(W.heures)) + rgLigneRes('Kilomètres', W.km ? Math.round(W.km).toLocaleString('fr-FR') + ' km' : '—')
    +   '<div style="font-size:11px;color:var(--muted);margin:8px 0 2px">Coûts</div>'
    +   rgLigneRes('Salaire chauffeur (part des heures)', rgEur(W.chSal)) + rgLigneRes('Leasing / crédit', rgEur(W.detail.leasing)) + rgLigneRes('Assurance', rgEur(W.detail.assurance)) + rgLigneRes('Entretien', rgEur(W.detail.entretien))
    +   (W.detail.assistance ? rgLigneRes('Assistance', rgEur(W.detail.assistance)) : '') + (W.detail.autresFixes ? rgLigneRes('Autres coûts fixes', rgEur(W.detail.autresFixes)) : '')
    +   rgLigneRes(elec ? '🔌 Recharge électrique' : '⛽ Carburant', rgEur(W.energie) + (rgNum(c.budgetEnergie) ? ' <span style="font-size:11px;color:var(--muted)">(budget ' + rgEur0(rgNum(c.budgetEnergie) * R.moisL.length) + ')</span>' : ''))
    +   rgLigneRes('Péages / parking', rgEur(W.peage)) + rgLigneRes('Autres frais', rgEur(W.autres))
    +   rgLigneRes('Coût total', rgEur(W.coutTotal), true) + rgLigneRes('Marge', '<span style="color:' + rgColMarge(W.marge) + '">' + rgEur(W.marge) + '</span>', true) + rgLigneRes('Marge %', rgPct(W.pct), true)
    +   (elec && W.km ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">Coût énergie : ' + rgEur(W.energie / W.km * 100) + ' / 100 km</div>' : (!elec && W.km ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">Coût carburant : ' + rgEur(W.energie / W.km * 100) + ' / 100 km</div>' : ''))
    + '</div><div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px"><div style="font-weight:800;margin-bottom:6px">Chauffeurs (heures pointées)</div>'
    +   (Object.keys(W.hCh).length ? Object.keys(W.hCh).map(function(k){ const L = R.ch[k]; return rgLigneRes(E(L ? L.nom : k), rgH(W.hCh[k])); }).join('') : '<div style="font-size:12px;color:var(--muted)">Aucun pointage avec ce véhicule.</div>')
    + '</div></div><div style="font-size:14px;font-weight:800;margin:14px 0 6px">Frais (' + frais.length + ')</div>' + rgTableFrais(frais);
}

// ── Paie mensuelle ──────────────────────────────────────────────────────────
// Le récap d'un mois TERMINÉ est créé automatiquement (brouillon) à
// l'ouverture ; l'admin / le gérant peut corriger avant de valider. Un récap
// validé est figé et conservé (historique).
async function rgAutoBrouillons() {
  const d = RG.d, moisCour = rgIso(new Date()).slice(0, 7);
  for (const m of rgPeriodeMois()) {
    if (m >= moisCour) continue;
    for (const c of d.ch) {
      const remu = d.remu[c._id]; if (!remu || remu.type !== 'horaire') continue;
      if (d.paie[m] && d.paie[m][c._id]) continue;
      const rec = rgRecap(c, m, null);
      if (!rec.heuresTot) continue;
      rec.statut = 'brouillon'; rec.auto = true;
      try { await rgPatch('paie/' + m.replace('-', ''), c._id, rec); d.paie[m] = d.paie[m] || {}; d.paie[m][c._id] = rec; } catch (e) {}
    }
  }
}
function rgRecap(c, m, ancien) {
  const d = RG.d, remu = d.remu[c._id] || {}, regles = d.regles;
  const pts = d.pts.filter(function(p){ return p.chauffeurId === c._id; });
  const calc = rgCalculerHeures(pts, m, regles);
  const h = ancien && ancien.heures ? ancien.heures : calc.h;
  const taux = ancien && ancien.taux ? ancien.taux : rgTaux(remu, regles);
  const primes = ancien ? rgNum(ancien.primes) : 0, ajust = ancien ? rgNum(ancien.ajust) : 0;
  const mt = rgMontants(h, taux, primes, ajust);
  const fraisRemb = d.frais.filter(function(x){ return x.chauffeurId === c._id && String(x.date || '').slice(0, 7) === m && x.payePar === 'chauffeur' && x.statut === 'valide'; }).reduce(function(s, x){ return s + rgNum(x.montant); }, 0);
  return { chauffeurId: c._id, nom: rgNomCh(c), societe: rgChSoc(c), mois: m, heures: h, heuresPointeuse: calc.h, heuresTot: Math.round((h.normal + h.sup1 + h.sup2 + h.dim + h.ferie) * 100) / 100, jours: calc.jours, taux: taux, montants: mt.m, primes: primes, ajust: ajust, motif: ancien ? (ancien.motif || '') : '', fraisRemb: Math.round(fraisRemb * 100) / 100, brut: mt.brut, total: Math.round((mt.brut + fraisRemb) * 100) / 100, corrections: ancien ? (ancien.corrections || null) : null, calculeAt: new Date().toISOString() };
}
function rgVuePaie(R) {
  if (RG.annee) return '<div style="padding:14px;color:var(--muted)">Choisissez un mois (pas l\'année entière) pour la paie. L\'historique des mois est conservé.</div>' + rgHistoPaie();
  const d = RG.d, m = RG.mois, cour = rgIso(new Date()).slice(0, 7);
  const sal = d.ch.filter(function(c){ const r = d.remu[c._id]; return r && r.type === 'horaire' && (!RG.filtres.soc || rgChSoc(c) === RG.filtres.soc) && (!RG.filtres.ch || c._id === RG.filtres.ch); });
  const lignes = sal.map(function(c){
    const rec = (d.paie[m] || {})[c._id];
    const r = rec && rec.statut === 'valide' ? rec : rgRecap(c, m, rec);
    const st = rec ? (rec.statut === 'valide' ? '<span style="color:#16a34a;font-weight:800">✔ Validé</span>' : '<span style="color:#d97706">Brouillon' + (rec.corrections ? ' · corrigé' : '') + '</span>') : (m >= cour ? '<span style="color:var(--muted)">En cours (provisoire)</span>' : '<span style="color:var(--muted)">—</span>');
    return rgTr(['<b>' + E(rgNomCh(c)) + '</b>', rgH(r.heures.normal), rgH(r.heures.sup1 + r.heures.sup2), rgH(r.heures.dim), rgH(r.heures.ferie), rgH(r.heures.nuit), rgEur(r.brut), rgEur(r.fraisRemb), '<b>' + rgEur(r.total) + '</b>', st], 'rgPaieDetail(\'' + c._id + '\')');
  });
  return '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">' + E(rgMoisLabel(m)) + ' · chauffeurs payés à l\'heure (taux renseigné dans Paramètres) · touchez une ligne pour le récapitulatif, corriger et valider</div>'
    + rgTable(['Chauffeur', 'Normales', 'Sup.', 'Dimanche', 'Férié', 'Nuit', 'Brut calculé', 'Frais remb.', 'Total', 'Statut'], lignes, 'Aucun chauffeur payé à l\'heure : renseignez la rémunération dans ⚙️ Paramètres.')
    + '<div style="font-size:11px;color:var(--muted);margin-top:8px;line-height:1.5">Montants calculés à partir de la pointeuse et des règles de la société — aide à la préparation de la paie, pas un bulletin de salaire (cotisations non calculées).</div>' + rgHistoPaie();
}
function rgHistoPaie() { return '<div style="margin-top:12px"><button class="btn btn-ghost btn-sm" onclick="rgHisto()">🗂️ Historique des paies</button><div id="rg-histo"></div></div>'; }
window.rgHisto = async function() {
  const el = document.getElementById('rg-histo'); if (!el) return;
  el.innerHTML = 'Chargement…';
  const tout = await rgGet('paie') || {};
  const mois = Object.keys(tout).sort().reverse();
  el.innerHTML = mois.length ? rgTable(['Mois', 'Chauffeurs', 'Validés', 'Total brut', 'Total à verser'], mois.map(function(k){ const L = Object.keys(tout[k]).map(function(x){ return tout[k][x]; }); return rgTr([E(rgMoisLabel(k.slice(0, 4) + '-' + k.slice(4))), L.length, L.filter(function(x){ return x.statut === 'valide'; }).length, rgEur(L.reduce(function(s, x){ return s + rgNum(x.brut); }, 0)), rgEur(L.reduce(function(s, x){ return s + rgNum(x.total); }, 0))], 'rgFiltre(\'mois\',\'' + k.slice(0, 4) + '-' + k.slice(4) + '\')'); })) : '<div style="color:var(--muted);font-size:12px;padding:8px">Aucune paie enregistrée.</div>';
};
function rgSous(titre, html, okLabel) {
  const old = document.getElementById('rg-f-ov'); if (old) old.remove();
  const ov = document.createElement('div'); ov.id = 'rg-f-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:345;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:560px;max-width:100%;min-width:0;max-height:92vh;display:flex;flex-direction:column;overflow:hidden"><div style="padding:14px 16px;font-size:15px;font-weight:800;border-bottom:1px solid var(--border)">' + titre + '</div><div style="padding:14px 16px;overflow:auto;min-width:0;flex:1 1 auto">' + html + '<div id="rg-f-err" style="color:#dc2626;font-size:12px;min-height:16px;margin-top:6px"></div></div>'
    + '<div style="padding:10px 16px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap" id="rg-f-btns"><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'rg-f-ov\').remove()">Fermer</button>' + (okLabel ? '<button class="btn btn-p btn-sm" id="rg-f-ok">' + okLabel + '</button>' : '') + '</div></div>';
  document.body.appendChild(ov);
  return ov;
}
function rgChamp(lab, inner) { return '<div style="margin-bottom:9px"><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px">' + lab + '</label>' + inner + '</div>'; }
// Nombres en champ texte « décimal » : la virgule française est acceptée partout (iPhone compris).
function rgInp(id, val, type, extra) { const num = !type || type === 'number'; return '<input id="' + id + '" type="' + (num ? 'text' : type) + '"' + (num ? ' inputmode="decimal" autocomplete="off"' : '') + ' value="' + E(val == null ? '' : String(val).replace(num ? '.' : '\u0000', num ? ',' : '')) + '" style="' + RG_IN + ';width:100%" ' + (extra || '') + '>'; }
window.rgPaieDetail = function(chId) {
  const d = RG.d, m = RG.mois, c = d.ch.find(function(x){ return x._id === chId; }); if (!c) return;
  const rec = (d.paie[m] || {})[chId];
  const r = rec && rec.statut === 'valide' ? rec : rgRecap(c, m, rec);
  const fige = rec && rec.statut === 'valide';
  const lab = { normal: 'Heures normales', sup1: 'Heures supplémentaires (1)', sup2: 'Heures supplémentaires (2)', dim: 'Heures dimanche', ferie: 'Heures jour férié', nuit: 'Heures de nuit (supplément)' };
  let h = '<div style="font-size:12px;color:#555;margin-bottom:8px">' + E(r.nom) + ' · ' + E(r.societe) + ' · ' + E(rgMoisLabel(m)) + ' · ' + r.jours + ' jour(s) pointé(s)</div>'
    + '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + RG_TH + '">Catégorie</th><th style="' + RG_TH + ';text-align:right">Heures</th><th style="' + RG_TH + ';text-align:right">Taux</th><th style="' + RG_TH + ';text-align:right">Montant</th></tr></thead><tbody>'
    + ['normal', 'sup1', 'sup2', 'dim', 'ferie', 'nuit'].map(function(k){
        return '<tr><td style="' + RG_TD + '">' + lab[k] + (r.heuresPointeuse && rec && rec.heures && rec.heures[k] !== r.heuresPointeuse[k] ? ' <span style="font-size:10px;color:#d97706">(pointeuse : ' + rgH(r.heuresPointeuse[k]) + ')</span>' : '') + '</td>'
          + '<td style="' + RG_TD + ';text-align:right">' + (fige ? rgH(r.heures[k]) : '<input id="rg-p-h-' + k + '" type="text" inputmode="decimal" value="' + String(r.heures[k]).replace('.', ',') + '" style="' + RG_IN + ';width:72px;text-align:right">') + '</td>'
          + '<td style="' + RG_TD + ';text-align:right">' + (fige ? rgEur(r.taux[k]) : '<input id="rg-p-t-' + k + '" type="text" inputmode="decimal" value="' + String(Math.round(r.taux[k] * 100) / 100).replace('.', ',') + '" style="' + RG_IN + ';width:72px;text-align:right">') + '</td>'
          + '<td style="' + RG_TD + ';text-align:right">' + rgEur(r.montants[k]) + '</td></tr>';
      }).join('') + '</tbody></table></div>'
    + (fige ? rgLigneRes('Primes', rgEur(r.primes)) + rgLigneRes('Ajustement', rgEur(r.ajust) + (r.motif ? ' — ' + E(r.motif) : ''))
           : '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:10px">' + rgChamp('Primes éventuelles (€)', rgInp('rg-p-primes', r.primes)) + rgChamp('Ajustement exceptionnel (€)', rgInp('rg-p-ajust', r.ajust)) + '</div>' + rgChamp('Motif de la correction', rgInp('rg-p-motif', r.motif, 'text', 'maxlength="200" placeholder="ex. oubli de pointage le 12"')))
    + rgLigneRes('Total brut calculé', rgEur(r.brut), true) + rgLigneRes('Frais remboursables (validés, avancés par le chauffeur)', rgEur(r.fraisRemb)) + rgLigneRes('Total à verser (brut + frais)', rgEur(r.total), true)
    + (r.corrections ? '<div style="font-size:11px;color:#d97706;margin-top:8px">Corrigé par ' + E(r.corrections.par || '') + ' le ' + new Date(r.corrections.at).toLocaleString('fr-FR') + (r.corrections.motif ? ' — ' + E(r.corrections.motif) : '') + '</div>' : '')
    + (fige ? '<div style="font-size:11px;color:#16a34a;margin-top:6px">✔ Validé par ' + E(r.validePar || '') + ' le ' + new Date(r.valideAt).toLocaleString('fr-FR') + '</div>' : '');
  const ov = rgSous('💶 Récapitulatif de paie', h, fige ? null : '✔ Valider la paie');
  const btns = ov.querySelector('#rg-f-btns');
  btns.insertAdjacentHTML('afterbegin', '<button class="btn btn-ghost btn-sm" id="rg-p-pdf">🖨️ PDF</button>' + (fige ? '<button class="btn btn-ghost btn-sm" id="rg-p-rouvrir">↩️ Rouvrir</button>' : '<button class="btn btn-ghost btn-sm" id="rg-p-save">💾 Enregistrer le brouillon</button><button class="btn btn-ghost btn-sm" id="rg-p-reset">↺ Recalculer depuis la pointeuse</button>'));
  ov.querySelector('#rg-p-pdf').onclick = function(){ rgPdfPaie([fige ? r : rgPaieLire(c, m, rec)]); };
  const enregistrer = async function(valider) {
    const n = rgPaieLire(c, m, rec);
    if (valider) { n.statut = 'valide'; n.valideAt = new Date().toISOString(); n.validePar = SESSION.name || ''; } else n.statut = 'brouillon';
    await rgPatch('paie/' + m.replace('-', ''), chId, n);
    RG.d.paie[m] = RG.d.paie[m] || {}; RG.d.paie[m][chId] = n;
    try { addLog('💶 Paie ' + m + ' ' + (valider ? 'validée' : 'enregistrée') + ' : ' + n.nom + ' — ' + rgEur(n.total)); } catch (e) {}
    ov.remove(); showToast(valider ? '✔ Paie validée' : 'Brouillon enregistré'); rgDessiner();
  };
  if (!fige) {
    ov.querySelector('#rg-f-ok').onclick = function(){ enregistrer(true); };
    ov.querySelector('#rg-p-save').onclick = function(){ enregistrer(false); };
    ov.querySelector('#rg-p-reset').onclick = async function(){ const n = rgRecap(c, m, null); n.statut = 'brouillon'; await rgPatch('paie/' + m.replace('-', ''), chId, Object.assign(n, { primes: 0, ajust: 0, motif: '', corrections: null })); RG.d.paie[m] = RG.d.paie[m] || {}; RG.d.paie[m][chId] = n; ov.remove(); rgPaieDetail(chId); };
  } else {
    ov.querySelector('#rg-p-rouvrir').onclick = async function(){ await rgPatch('paie/' + m.replace('-', ''), chId, { statut: 'brouillon', valideAt: null, validePar: null }); RG.d.paie[m][chId].statut = 'brouillon'; ov.remove(); rgPaieDetail(chId); };
  }
};
// Lit le formulaire de paie et note les corrections manuelles.
function rgPaieLire(c, m, rec) {
  const base = rgRecap(c, m, null);
  const v = function(id, def){ const el = document.getElementById(id); return el ? rgNum(el.value) : def; };
  const h = {}, t = {};
  ['normal', 'sup1', 'sup2', 'dim', 'ferie', 'nuit'].forEach(function(k){ h[k] = Math.round(v('rg-p-h-' + k, base.heures[k]) * 100) / 100; t[k] = Math.round(v('rg-p-t-' + k, base.taux[k]) * 100) / 100; });
  const primes = v('rg-p-primes', 0), ajust = v('rg-p-ajust', 0), motif = ((document.getElementById('rg-p-motif') || {}).value || '').trim();
  const corrige = ['normal', 'sup1', 'sup2', 'dim', 'ferie', 'nuit'].some(function(k){ return Math.abs(h[k] - base.heures[k]) > 0.009 || Math.abs(t[k] - Math.round(base.taux[k] * 100) / 100) > 0.009; }) || primes || ajust;
  const mt = rgMontants(h, t, primes, ajust);
  return Object.assign(base, { heures: h, taux: t, montants: mt.m, primes: primes, ajust: ajust, motif: motif, brut: mt.brut, total: Math.round((mt.brut + base.fraisRemb) * 100) / 100, heuresTot: Math.round((h.normal + h.sup1 + h.sup2 + h.dim + h.ferie) * 100) / 100,
    corrections: corrige ? { par: SESSION.name || '', at: new Date().toISOString(), motif: motif } : ((rec && rec.corrections) || null) });
}
function rgPdfPaie(L) {
  const soc = RG.ctx.mode === 'gerant' ? RG.ctx.soc : 'MOBILEA SARL';
  const lab = { normal: 'Heures normales', sup1: 'Heures supplémentaires (1)', sup2: 'Heures supplémentaires (2)', dim: 'Dimanches', ferie: 'Jours fériés', nuit: 'Supplément nuit' };
  openPrintableDoc('<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Récapitulatif de paie</title><style>body{font-family:Helvetica,Arial,sans-serif;color:#111;padding:28px;max-width:760px;margin:auto;font-size:12.5px}h1{font-size:18px;margin:0 0 4px}.s{color:#555;margin-bottom:14px}table{width:100%;border-collapse:collapse;margin:8px 0}th{background:#1f2937;color:#fff;text-align:left;padding:6px 8px;font-size:11px}td{padding:6px 8px;border-bottom:1px solid #e5e7eb}.r{text-align:right}.t td{font-weight:800}.p{page-break-after:always;margin-bottom:24px}.m{font-size:10.5px;color:#555;margin-top:10px}</style></head><body>'
    + L.map(function(r){ return '<div class="p"><h1>Récapitulatif mensuel — ' + E(r.nom) + '</h1><div class="s">Société : ' + E(r.societe === 'MOBILEA' ? soc : r.societe) + ' · Mois : ' + E(rgMoisLabel(r.mois)) + ' · ' + r.jours + ' jour(s) travaillé(s)' + (r.statut === 'valide' ? ' · validé le ' + new Date(r.valideAt).toLocaleDateString('fr-FR') : ' · brouillon') + '</div>'
      + '<table><thead><tr><th>Catégorie</th><th class="r">Heures</th><th class="r">Taux</th><th class="r">Montant</th></tr></thead><tbody>'
      + ['normal', 'sup1', 'sup2', 'dim', 'ferie', 'nuit'].filter(function(k){ return r.heures[k] || r.montants[k]; }).map(function(k){ return '<tr><td>' + lab[k] + '</td><td class="r">' + rgH(r.heures[k]) + '</td><td class="r">' + rgEur(r.taux[k]) + '</td><td class="r">' + rgEur(r.montants[k]) + '</td></tr>'; }).join('')
      + (r.primes ? '<tr><td>Primes</td><td></td><td></td><td class="r">' + rgEur(r.primes) + '</td></tr>' : '') + (r.ajust ? '<tr><td>Ajustement' + (r.motif ? ' (' + E(r.motif) + ')' : '') + '</td><td></td><td></td><td class="r">' + rgEur(r.ajust) + '</td></tr>' : '')
      + '<tr class="t"><td>Total brut calculé</td><td class="r">' + rgH(r.heuresTot) + '</td><td></td><td class="r">' + rgEur(r.brut) + '</td></tr><tr><td>Frais remboursables</td><td></td><td></td><td class="r">' + rgEur(r.fraisRemb) + '</td></tr><tr class="t"><td>Montant total calculé</td><td></td><td></td><td class="r">' + rgEur(r.total) + '</td></tr></tbody></table>'
      + '<div class="m">Calcul établi à partir de la pointeuse et des règles de rémunération de la société. Document de préparation de paie — ne remplace pas le bulletin de salaire.</div></div>'; }).join('') + '</body></html>');
}

// ── Frais ───────────────────────────────────────────────────────────────────
function rgTableFrais(L, actions) {
  return rgTable(['Date', 'Chauffeur', 'Catégorie', 'Véhicule', 'Montant', 'Payé par', 'Justificatif', 'Statut'].concat(actions ? [''] : []), L.slice().sort(function(a, b){ return String(b.date).localeCompare(String(a.date)); }).map(function(x){
    const v = RG.d.veh.find(function(w){ return w._id === x.vehiculeId; });
    const st = x.statut === 'valide' ? '<span style="color:#16a34a">✔ validé</span>' : x.statut === 'refuse' ? '<span style="color:#dc2626">refusé</span>' : '<span style="color:#d97706">à valider</span>';
    return rgTr([new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR'), E(x.chauffeurNom || '—'), (RG_FRAIS_CAT[x.categorie] || E(x.categorie || '')) + (x.energie ? ' <span style="font-size:10px;color:var(--muted)">' + E(x.energie) + '</span>' : ''), v ? E(v.immat || rgVehNom(v)) : '—', '<b>' + rgEur(x.montant) + '</b>', x.payePar === 'chauffeur' ? 'avancé par le chauffeur' : 'carte société', x.justificatif ? '<a href="' + E(x.justificatif) + '" target="_blank" rel="noopener" style="color:var(--gold)" onclick="event.stopPropagation()">📎 voir</a>' : '<span style="color:#d97706">manquant</span>', st].concat(actions ? ['<button class="btn btn-ghost btn-xs" onclick="event.stopPropagation();rgFraisVoir(\'' + x._id + '\')">Ouvrir</button>'] : []), actions ? 'rgFraisVoir(\'' + x._id + '\')' : '');
  }), 'Aucun frais.');
}
function rgVueFrais(R) {
  const L = R.frais.filter(function(x){ return (!RG.filtres.ch || x.chauffeurId === RG.filtres.ch) && (!RG.filtres.veh || x.vehiculeId === RG.filtres.veh); });
  const tot = function(f){ return L.filter(f).reduce(function(s, x){ return s + rgNum(x.montant); }, 0); };
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><div style="font-size:12px;color:var(--muted)">' + E(rgLibPeriode()) + ' · ' + L.length + ' dépense(s) · ' + (R.fraisAValider || 0) + ' à valider</div><button class="btn btn-s btn-sm" onclick="rgFraisForm(null)">＋ Ajouter une dépense</button></div>'
    + rgGrille([rgKpi('Carburant / recharge', rgEur0(tot(function(x){ return x.categorie === 'carburant' || x.categorie === 'recharge'; }))), rgKpi('Péages / parking', rgEur0(tot(function(x){ return x.categorie === 'peage' || x.categorie === 'parking'; }))), rgKpi('Lavage / autres', rgEur0(tot(function(x){ return x.categorie === 'lavage' || x.categorie === 'autre'; }))), rgKpi('À rembourser aux chauffeurs', rgEur0(tot(function(x){ return x.payePar === 'chauffeur' && x.statut === 'valide'; })))])
    + rgTableFrais(L, true);
}
window.rgFraisVoir = function(id) {
  const x = RG.d.frais.find(function(f){ return f._id === id; }); if (!x) return;
  const v = RG.d.veh.find(function(w){ return w._id === x.vehiculeId; });
  const ov = rgSous('🧾 ' + (RG_FRAIS_CAT[x.categorie] || 'Frais') + ' — ' + rgEur(x.montant),
    rgLigneRes('Date', new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR')) + rgLigneRes('Chauffeur', E(x.chauffeurNom || '—')) + rgLigneRes('Véhicule', v ? E(rgVehNom(v)) : '—') + (x.energie ? rgLigneRes('Énergie', E(x.energie)) : '') + (x.km ? rgLigneRes('Kilométrage', rgNum(x.km).toLocaleString('fr-FR') + ' km') : '') + (x.courseRef ? rgLigneRes('Mission', E(x.courseRef)) : '') + rgLigneRes('Payé par', x.payePar === 'chauffeur' ? 'avancé par le chauffeur (à rembourser)' : 'carte de la société') + (x.note ? rgLigneRes('Note', E(x.note)) : '')
    + (x.justificatif ? (/\.pdf|application%2Fpdf/i.test(x.justificatif) ? '<a href="' + E(x.justificatif) + '" target="_blank" rel="noopener" class="btn btn-ghost btn-sm" style="margin-top:8px">📎 Ouvrir le justificatif (PDF)</a>' : '<a href="' + E(x.justificatif) + '" target="_blank" rel="noopener"><img src="' + E(x.justificatif) + '" alt="Justificatif" style="max-width:100%;max-height:340px;border-radius:8px;margin-top:8px;display:block"></a>') : '<div style="color:#d97706;font-size:12px;margin-top:8px">⚠️ Pas de justificatif.</div>')
    + '<div style="font-size:11px;color:var(--muted);margin-top:8px">Statut : ' + (x.statut === 'valide' ? 'validé' : x.statut === 'refuse' ? 'refusé' : 'à valider') + (x.validePar ? ' par ' + E(x.validePar) : '') + '</div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:3px">' + (x.mailEnvoyeLe ? '📧 Envoyé par e-mail à ' + E(x.mailA || '') + ' le ' + new Date(x.mailEnvoyeLe).toLocaleString('fr-FR') : '📧 Pas encore envoyé par e-mail') + '</div>', x.statut !== 'valide' ? '✔ Valider' : null);
  const btns = ov.querySelector('#rg-f-btns');
  btns.insertAdjacentHTML('afterbegin', (x.mailEnvoyeLe ? '' : '<button class="btn btn-ghost btn-sm" id="rg-fr-mail">📧 Envoyer par e-mail</button>') + '<button class="btn btn-ghost btn-sm" id="rg-fr-edit">✏️ Modifier</button>' + (x.statut !== 'refuse' ? '<button class="btn btn-ghost btn-sm" id="rg-fr-ref" style="color:#dc2626">Refuser</button>' : ''));
  const maj = async function(data, msg){ await rgPatch('frais', id, data); Object.assign(x, data); ov.remove(); showToast(msg); rgDessiner(); };
  if (x.statut !== 'valide') ov.querySelector('#rg-f-ok').onclick = function(){ maj({ statut: 'valide', validePar: SESSION.name || '', valideAt: new Date().toISOString() }, '✔ Frais validé'); };
  const ref = ov.querySelector('#rg-fr-ref'); if (ref) ref.onclick = function(){ maj({ statut: 'refuse', validePar: SESSION.name || '', valideAt: new Date().toISOString() }, 'Frais refusé'); };
  ov.querySelector('#rg-fr-edit').onclick = function(){ ov.remove(); rgFraisForm(x); };
  const bm = ov.querySelector('#rg-fr-mail'); if (bm) bm.onclick = async function(){ bm.disabled = true; bm.textContent = 'Envoi…'; const ok = await rgFraisMailGestion(RG.ctx.base, id); if (ok) { ov.remove(); rgDessiner(); } else { bm.disabled = false; bm.textContent = '📧 Envoyer par e-mail'; } };
};
// Formulaire de dépense (chauffeur, admin ou gérant).
function rgFraisFormHtml(x, vehs, courses, chs) {
  x = x || {};
  const opt = function(v, l, s){ return '<option value="' + E(v) + '"' + (v === s ? ' selected' : '') + '>' + E(l) + '</option>'; };
  return (chs ? rgChamp('Chauffeur', '<select id="rg-fr-ch" style="' + RG_IN + ';width:100%">' + opt('', '—', x.chauffeurId || '') + chs.map(function(c){ return opt(c._id, rgNomCh(c), x.chauffeurId || ''); }).join('') + '</select>') : '')
    + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">'
    + rgChamp('Catégorie', '<select id="rg-fr-cat" onchange="rgFraisCat()" style="' + RG_IN + ';width:100%">' + Object.keys(RG_FRAIS_CAT).map(function(k){ return opt(k, RG_FRAIS_CAT[k], x.categorie || 'carburant'); }).join('') + '</select>')
    + '<div id="rg-fr-en-w">' + rgChamp('Énergie', '<select id="rg-fr-en" style="' + RG_IN + ';width:100%">' + [['diesel', 'Diesel'], ['essence', 'Essence'], ['electricite', 'Électricité']].map(function(a){ return opt(a[0], a[1], x.energie || ''); }).join('') + '</select>') + '</div>'
    + rgChamp('Date', rgInp('rg-fr-date', x.date || rgIso(new Date()), 'date'))
    + rgChamp('Montant payé (€ TTC) *', rgInp('rg-fr-mt', x.montant, 'number', 'min="0" inputmode="decimal"'))
    + rgChamp('Véhicule', '<select id="rg-fr-veh" style="' + RG_IN + ';width:100%">' + opt('', '—', '') + vehs.map(function(v){ return opt(v._id, rgVehNom(v), x.vehiculeId || ''); }).join('') + '</select>')
    + rgChamp('Kilométrage', rgInp('rg-fr-km', x.km, 'number', 'min="0" inputmode="numeric"'))
    + '</div>'
    + rgChamp('Mission concernée (facultatif)', '<select id="rg-fr-course" style="' + RG_IN + ';width:100%">' + opt('', '—', '') + courses.map(function(c){ return opt(c._id, String(c.datetime || '').slice(0, 10).split('-').reverse().join('/') + ' ' + String(c.datetime || '').slice(11, 16) + ' · ' + (c.depart || c.lieu || '').slice(0, 30) + ' → ' + (c.arrivee || '').slice(0, 30), x.courseId || ''); }).join('') + '</select>')
    + rgChamp('Payé avec', '<select id="rg-fr-paye" style="' + RG_IN + ';width:100%">' + opt('societe', '💳 Carte de la société', x.payePar || 'societe') + opt('chauffeur', '👛 Avancé par le chauffeur (à rembourser)', x.payePar || 'societe') + '</select>')
    + rgChamp('Justificatif (photo ou PDF de la facture)', '<input type="file" id="rg-fr-file" accept="image/*,application/pdf" style="font-size:13px">' + (x.justificatif ? '<div style="font-size:11px;color:#16a34a;margin-top:3px">📎 justificatif déjà joint (en choisir un autre pour le remplacer)</div>' : ''))
    + rgChamp('Note', rgInp('rg-fr-note', x.note, 'text', 'maxlength="200"'));
}
window.rgFraisCat = function() { const c = (document.getElementById('rg-fr-cat') || {}).value; const w = document.getElementById('rg-fr-en-w'); if (w) w.style.display = (c === 'carburant' || c === 'recharge') ? '' : 'none'; const en = document.getElementById('rg-fr-en'); if (en && c === 'recharge') en.value = 'electricite'; };
async function rgFraisLireForm(x, chOverride) {
  const g = function(id){ return (document.getElementById(id) || {}).value || ''; };
  const cat = g('rg-fr-cat'), mt = rgNum(g('rg-fr-mt'));
  if (!(mt > 0)) throw new Error('Indiquez le montant payé');
  const data = { categorie: cat, energie: (cat === 'carburant' || cat === 'recharge') ? g('rg-fr-en') : '', date: g('rg-fr-date') || rgIso(new Date()), montant: Math.round(mt * 100) / 100, vehiculeId: g('rg-fr-veh'), km: rgNum(g('rg-fr-km')) || '', courseId: g('rg-fr-course'), payePar: g('rg-fr-paye') || 'societe', note: g('rg-fr-note').trim().slice(0, 200) };
  Object.assign(data, chOverride || {});
  const file = (document.getElementById('rg-fr-file') || {}).files; const fi = file && file[0];
  if (fi) {
    if (navigator.onLine === false) throw new Error('Pas de réseau : enregistrez la dépense sans photo et ajoutez le justificatif plus tard');
    if (fi.size > 10 * 1024 * 1024) throw new Error('Fichier trop lourd (10 Mo max)');
    const p = await docsPreparer(fi);
    const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || 'x';
    const nom = 'frais/' + uid + '/' + Date.now() + '.' + p.ext;
    const tok = await getAuthToken(), b = docsBucket();
    const r = await fetch('https://firebasestorage.googleapis.com/v0/b/' + b + '/o?uploadType=media&name=' + encodeURIComponent(nom), { method: 'POST', headers: { 'Authorization': 'Firebase ' + tok, 'Content-Type': p.mime }, body: p.blob });
    if (!r.ok) throw new Error(r.status === 403 ? 'Envoi du justificatif refusé (règles Firebase Storage à publier)' : 'Envoi du justificatif impossible (' + r.status + ')');
    const j = await r.json(), t = String(j.downloadTokens || '').split(',')[0];
    data.justificatif = 'https://firebasestorage.googleapis.com/v0/b/' + b + '/o/' + encodeURIComponent(j.name || nom) + '?alt=media' + (t ? '&token=' + t : '');
  } else if (x && x.justificatif) data.justificatif = x.justificatif;
  return data;
}
window.rgFraisForm = function(x) {
  const d = RG.d;
  const courses = d.courses.filter(function(c){ return STATUTS_CA.concat(['acceptee', 'en_route', 'sur_place', 'onboard', 'depose']).includes(c.statut); }).sort(function(a, b){ return String(b.datetime).localeCompare(String(a.datetime)); }).slice(0, 80);
  const ov = rgSous(x ? '✏️ Modifier la dépense' : '＋ Nouvelle dépense', rgFraisFormHtml(x, d.veh, courses, d.ch), 'Enregistrer');
  rgFraisCat();
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const err = document.getElementById('rg-f-err'); this.disabled = true; err.style.color = 'var(--muted)'; err.textContent = 'Enregistrement…';
    let nouveau = '';
    try {
      const chId = (document.getElementById('rg-fr-ch') || {}).value || '';
      const ch = d.ch.find(function(c){ return c._id === chId; });
      const data = await rgFraisLireForm(x, { chauffeurId: chId, chauffeurNom: ch ? rgNomCh(ch) : '' });
      if (x) await rgPatch('frais', x._id, data);
      else { Object.assign(data, { statut: 'valide', validePar: SESSION.name || '', valideAt: new Date().toISOString(), creePar: SESSION.name || '', creeAt: new Date().toISOString(), chauffeurUid: ch && ch.uid || '' }); const k = await fbPush(RG.ctx.base + 'frais', data); d.frais.push(Object.assign({ _id: k }, data)); if (k) nouveau = k; }
      if (x) Object.assign(x, data);
      ov.remove(); showToast('Dépense enregistrée ✓'); rgDessiner();
      if (nouveau) rgFraisMailGestion(RG.ctx.base, nouveau);
    } catch (e) { this.disabled = false; err.style.color = '#dc2626'; err.textContent = e.message || 'Erreur'; }
  };
};

// ── Paramètres : règles, rémunérations, coûts véhicules ─────────────────────
function rgVueParam(R) {
  const d = RG.d, rg = d.regles;
  const chs = d.ch.filter(function(c){ return (!RG.filtres.soc || rgChSoc(c) === RG.filtres.soc); }).sort(function(a, b){ return rgNomCh(a).localeCompare(rgNomCh(b), 'fr'); });
  const vehs = d.veh.filter(function(v){ return !RG.filtres.soc || rgVehSoc(v) === RG.filtres.soc; });
  let h = '<div style="font-size:14px;font-weight:800;margin-bottom:6px">📐 Règles de paie de la société' + (RG.ctx.mode === 'admin' ? ' (salariés MOBILEA)' : '') + ' <button class="btn btn-ghost btn-xs" onclick="rgEditRegles()">✏️ Modifier</button></div>'
    + '<div style="font-size:12.5px;line-height:1.7;background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:14px">Heures sup au-delà de <b>' + rg.seuilHebdo + ' h / semaine</b> : +' + rg.majSup1 + ' % jusqu\'à ' + rg.seuilSup2 + ' h, puis +' + rg.majSup2 + ' %<br>Dimanche : +' + (rg.majDim || 0) + ' % · Jour férié : +' + (rg.majFerie || 0) + ' % · Nuit (' + rg.nuitDebut + '–' + rg.nuitFin + ') : +' + (rg.majNuit || 0) + ' %'
    + ' <span style="color:var(--muted)">(sauf taux propre au chauffeur)</span><br>Charges patronales : <b>' + (rgNum(rg.chargesPct) ? rg.chargesPct + ' %' : 'non renseignées') + '</b> · Alertes : journée > ' + rg.jourMax + ' h, semaine > ' + rg.semaineMax + ' h, plein > ' + rg.carbuMax + ' €</div>'
    + '<div style="font-size:14px;font-weight:800;margin-bottom:6px">👤 Rémunération des chauffeurs</div>'
    + rgTable(['Chauffeur', 'Société', 'Type', 'Taux normal', 'Dimanche', 'Férié', 'Heures sup', 'Nuit', 'Début contrat', ''], chs.map(function(c){
        const r = d.remu[c._id], ta = r ? rgTaux(r, rg) : null;
        return rgTr(['<b>' + E(rgNomCh(c)) + '</b>', E(rgChSoc(c)), r ? (r.type === 'horaire' ? 'À l\'heure' : 'À la course') : '<span style="color:#d97706">à renseigner</span>', r && r.type === 'horaire' ? rgEur(r.taux) : '—', ta && r.type === 'horaire' ? rgEur(ta.dim) : '—', ta && r.type === 'horaire' ? rgEur(ta.ferie) : '—', ta && r.type === 'horaire' ? rgEur(ta.sup1) : '—', ta && r.type === 'horaire' && ta.nuit ? '+' + rgEur(ta.nuit) : '—', r && r.debutContrat ? new Date(r.debutContrat + 'T12:00:00').toLocaleDateString('fr-FR') : '—', '<button class="btn btn-ghost btn-xs" onclick="event.stopPropagation();rgEditRemu(\'' + c._id + '\')">✏️</button>'], 'rgEditRemu(\'' + c._id + '\')');
      }), 'Aucun chauffeur.')
    + '<div style="font-size:14px;font-weight:800;margin:14px 0 6px">🚐 Coûts mensuels des véhicules</div>'
    + rgTable(['Véhicule', 'Motorisation', 'Leasing / crédit', 'Assurance', 'Entretien', 'Assistance', 'Autres fixes', 'Budget énergie', 'Total fixe / mois', ''], vehs.map(function(v){
        const c = d.couts[v._id] || {}, tot = rgNum(c.leasing) + rgNum(c.assurance) + rgNum(c.entretien) + rgNum(c.assistance) + rgNum(c.autresFixes);
        return rgTr(['<b>' + E(rgVehNom(v)) + '</b>', E(rgMotoNom(v.motorisation)), rgEur0(c.leasing), rgEur0(c.assurance), rgEur0(c.entretien), rgEur0(c.assistance), rgEur0(c.autresFixes), rgEur0(c.budgetEnergie), tot ? '<b>' + rgEur0(tot) + '</b>' : '<span style="color:#d97706">à renseigner</span>', '<button class="btn btn-ghost btn-xs" onclick="event.stopPropagation();rgEditVeh(\'' + v._id + '\')">✏️</button>'], 'rgEditVeh(\'' + v._id + '\')');
      }), 'Aucun véhicule.')
    + '<div style="font-size:11px;color:var(--muted);margin-top:8px">La motorisation (diesel, essence, hybride, électrique) se règle dans la fiche du véhicule (section 🌱). Ces montants sont confidentiels : visibles uniquement ' + (RG.ctx.mode === 'admin' ? 'par l\'administrateur' : 'par vous') + '.</div>';
  h = '<div style="font-size:14px;font-weight:800;margin-bottom:6px">📧 Réception des frais par e-mail <button class="btn btn-ghost btn-xs" onclick="rgEditEmailFrais()">✏️ Modifier</button></div>'
    + '<div style="font-size:12.5px;line-height:1.6;background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:14px">' + (rg.emailFrais ? 'Chaque dépense déclarée par un chauffeur est envoyée à <b>' + E(rg.emailFrais) + '</b>, avec la photo du justificatif en pièce jointe.' : '<span style="color:#d97706">Aucune adresse : les dépenses restent uniquement dans l\'app.</span> Renseignez une adresse pour les recevoir aussi par e-mail.') + '</div>' + h;
  if (RG.focus && RG.focus.ch) setTimeout(function(){ rgEditRemu(RG.focus.ch); RG.focus = null; }, 50);
  if (RG.focus && RG.focus.veh) setTimeout(function(){ rgEditVeh(RG.focus.veh); RG.focus = null; }, 50);
  return h;
}
window.rgEditEmailFrais = function() {
  const ov = rgSous('📧 Réception des frais par e-mail', rgChamp('Adresse e-mail', rgInp('rg-em', RG.d.regles.emailFrais || '', 'email', 'autocomplete="email" placeholder="ex. compta@mobilea.fr"'))
    + '<div style="font-size:11px;color:var(--muted)">Chaque dépense envoyée par un chauffeur ' + (RG.ctx.mode === 'gerant' ? 'de votre équipe ' : '') + 'arrive à cette adresse (montant, véhicule, date, photo du ticket en pièce jointe). Laisser vide pour arrêter les envois.</div>', 'Enregistrer');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const v = String((document.getElementById('rg-em') || {}).value || '').trim();
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { document.getElementById('rg-f-err').textContent = 'Adresse e-mail invalide'; return; }
    let ok = false;
    try { const tok = await getAuthToken(); const r = await fetch(FB_URL + '/' + RG.ctx.base + 'paie_regles.json' + authParam(tok), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ emailFrais: v || null }) }); ok = r.ok; } catch (e) {}
    if (!ok) { document.getElementById('rg-f-err').textContent = 'Enregistrement refusé (réseau ou règles Firebase à publier)'; return; }
    RG.d.regles.emailFrais = v || ''; ov.remove(); showToast(v ? '📧 Les frais seront envoyés à ' + v : 'Envoi par e-mail désactivé'); rgDessiner();
  };
};
// Envoi de la dépense par e-mail (worker Cloudflare : vérifie le compte du
// chauffeur, lit l'adresse enregistrée dans Paramètres, joint la photo).
// Hors connexion : envoyé automatiquement au retour du réseau.
const RG_MAIL_URL = 'https://mobilea-rapport-quotidien.mus-akdogan.workers.dev/frais';
async function rgFraisMail(base, id, essai) {
  essai = essai || 0;
  const differer = function(){ if (essai >= 30) return; try { queueAction({ id: fbIdLocal(), type: 'appel', path: '_appel', key: 'mailfrais', data: [base, id, essai + 1] }); } catch (e) {} };
  if (navigator.onLine === false) { differer(); return; }
  try {
    const tok = await getAuthToken(); if (!tok) { differer(); return; }
    const r = await fetch(RG_MAIL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify({ base: base || '', id: id }) });
    if (r.status >= 500 || r.status === 429) differer();
  } catch (e) { differer(); }
}
// Envoi depuis la gestion (admin ou gérant) : même service, avec un message
// clair sur le résultat. Hors connexion : mis en file comme pour le chauffeur.
async function rgFraisMailGestion(base, id) {
  if (navigator.onLine === false) { rgFraisMail(base, id); showToast('📧 Pas de réseau : l\'e-mail partira au retour de la connexion'); return false; }
  let r = null, j = {};
  try {
    const tok = await getAuthToken();
    r = await fetch(RG_MAIL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify({ base: base || '', id: id }) });
    j = await r.json().catch(function(){ return {}; });
  } catch (e) { rgFraisMail(base, id); showToast('📧 Envoi impossible pour le moment, nouvel essai automatique', true); return false; }
  const x = (RG.d && RG.d.frais || []).find(function(f){ return f._id === id; });
  if (r.ok && j.ok && !j.sansAdresse) {
    if (x) { x.mailEnvoyeLe = x.mailEnvoyeLe || new Date().toISOString(); x.mailA = j.mailA || x.mailA || ''; }
    showToast(j.deja ? '📧 Déjà envoyé' : '📧 Envoyé par e-mail' + (j.mailA ? ' à ' + j.mailA : ''));
    return true;
  }
  if (j.sansAdresse) { showToast('📧 Aucune adresse dans Paramètres → Réception des frais par e-mail : rien n\'a été envoyé', true); return false; }
  if (j.adresseInvalide) { showToast('📧 Adresse de réception invalide (Paramètres)', true); return false; }
  if (r.status === 422) { showToast('📧 E-mail refusé par le service d\'envoi (Resend)' + (j.detail ? ' : ' + String(j.detail).slice(0, 160) : ''), true); return false; }
  if (r.status === 403) { showToast('📧 Envoi refusé : dépense d\'un autre espace', true); return false; }
  if (r.status >= 500 || r.status === 429) rgFraisMail(base, id);
  showToast('📧 Envoi impossible (code ' + r.status + ')' + (j.erreur ? ' : ' + j.erreur : ''), true);
  return false;
}
window.rgEditRegles = function() {
  const r = RG.d.regles;
  const ov = rgSous('📐 Règles de paie de la société', '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">'
    + rgChamp('Heures sup au-delà de (h / semaine)', rgInp('rg-r-s1', r.seuilHebdo)) + rgChamp('2e palier à partir de (h / semaine)', rgInp('rg-r-s2', r.seuilSup2))
    + rgChamp('Majoration heures sup 1 (%)', rgInp('rg-r-m1', r.majSup1)) + rgChamp('Majoration heures sup 2 (%)', rgInp('rg-r-m2', r.majSup2))
    + rgChamp('Majoration dimanche (%)', rgInp('rg-r-md', r.majDim)) + rgChamp('Majoration jour férié (%)', rgInp('rg-r-mf', r.majFerie))
    + rgChamp('Nuit de', rgInp('rg-r-nd', r.nuitDebut, 'time')) + rgChamp('à', rgInp('rg-r-nf', r.nuitFin, 'time'))
    + rgChamp('Majoration nuit (%)', rgInp('rg-r-mn', r.majNuit)) + rgChamp('Charges patronales (% du brut)', rgInp('rg-r-ch', r.chargesPct, 'number', 'placeholder="ex. 42"'))
    + rgChamp('Alerte journée au-delà de (h)', rgInp('rg-r-jm', r.jourMax)) + rgChamp('Alerte semaine au-delà de (h)', rgInp('rg-r-sm', r.semaineMax))
    + rgChamp('Alerte plein / recharge au-delà de (€)', rgInp('rg-r-cm', r.carbuMax)) + '</div>'
    + '<div style="font-size:11px;color:var(--muted)">Un taux propre saisi dans la fiche d\'un chauffeur remplace la majoration de la société. Vérifiez ces règles avec votre convention collective ou votre comptable.</div>', 'Enregistrer');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const g = function(id){ return (document.getElementById(id) || {}).value; };
    const n = { seuilHebdo: rgNum(g('rg-r-s1')), seuilSup2: rgNum(g('rg-r-s2')), majSup1: rgNum(g('rg-r-m1')), majSup2: rgNum(g('rg-r-m2')), majDim: rgNum(g('rg-r-md')), majFerie: rgNum(g('rg-r-mf')), nuitDebut: g('rg-r-nd') || '21:00', nuitFin: g('rg-r-nf') || '06:00', majNuit: rgNum(g('rg-r-mn')), chargesPct: g('rg-r-ch') === '' ? '' : rgNum(g('rg-r-ch')), jourMax: rgNum(g('rg-r-jm')) || 12, semaineMax: rgNum(g('rg-r-sm')) || 48, carbuMax: rgNum(g('rg-r-cm')) || 150, majAt: new Date().toISOString(), majPar: SESSION.name || '' };
    if (n.seuilSup2 < n.seuilHebdo) n.seuilSup2 = n.seuilHebdo;
    const tok = await getAuthToken();
    let ok = false;
    try { const r2 = await fetch(FB_URL + '/' + RG.ctx.base + 'paie_regles.json' + authParam(tok), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(n) }); ok = r2.ok; } catch (e) { ok = false; }
    if (!ok) { document.getElementById('rg-f-err').textContent = 'Enregistrement refusé (réseau ou règles Firebase à publier)'; return; }
    RG.d.regles = Object.assign({}, RG_REGLES_DEF, RG.d.regles, n); ov.remove(); showToast('Règles enregistrées ✓'); rgDessiner();
  };
};
window.rgEditRemu = function(chId) {
  const c = RG.d.ch.find(function(x){ return x._id === chId; }); if (!c) { showToast('Chauffeur introuvable', true); return; }
  const r = RG.d.remu[chId] || { type: 'horaire' };
  const opt = function(v, l){ return '<option value="' + v + '"' + ((r.type || 'horaire') === v ? ' selected' : '') + '>' + l + '</option>'; };
  const ov = rgSous('💶 Rémunération — ' + E(rgNomCh(c)), rgChamp('Type de rémunération', '<select id="rg-m-type" style="' + RG_IN + ';width:100%">' + opt('horaire', 'Salarié payé à l\'heure (pointeuse × taux)') + opt('course', 'À la course (sous-traitant : prix chauffeur)') + '</select>')
    + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">' + rgChamp('Taux horaire normal (€ brut)', rgInp('rg-m-t', r.taux)) + rgChamp('Taux dimanche (€) <span style="font-weight:400;color:var(--muted)">vide = règle société</span>', rgInp('rg-m-td', r.tauxDim))
    + rgChamp('Taux jour férié (€) <span style="font-weight:400;color:var(--muted)">vide = règle</span>', rgInp('rg-m-tf', r.tauxFerie)) + rgChamp('Taux heures sup (€) <span style="font-weight:400;color:var(--muted)">vide = +25/50 %</span>', rgInp('rg-m-ts', r.tauxSup))
    + rgChamp('Supplément nuit (€ / h) <span style="font-weight:400;color:var(--muted)">vide = règle</span>', rgInp('rg-m-tn', r.tauxNuit)) + rgChamp('Date de début du contrat', rgInp('rg-m-dc', r.debutContrat, 'date')) + '</div>'
    + '<div style="font-size:11px;color:var(--muted)">Société de rattachement : <b>' + E(rgChSoc(c)) + '</b> (champ « Société » de la fiche chauffeur). Ces informations sont confidentielles : le chauffeur ne les voit pas.</div>', 'Enregistrer');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const g = function(id){ return (document.getElementById(id) || {}).value; };
    const n = { type: g('rg-m-type'), taux: rgNum(g('rg-m-t')) || '', tauxDim: rgNum(g('rg-m-td')) || '', tauxFerie: rgNum(g('rg-m-tf')) || '', tauxSup: rgNum(g('rg-m-ts')) || '', tauxNuit: rgNum(g('rg-m-tn')) || '', debutContrat: g('rg-m-dc') || '', nom: rgNomCh(c), majAt: new Date().toISOString(), majPar: SESSION.name || '' };
    if (n.type === 'horaire' && !n.taux) { document.getElementById('rg-f-err').textContent = 'Indiquez le taux horaire normal'; return; }
    await rgPatch('paie_remu', chId, n); RG.d.remu[chId] = n; ov.remove(); showToast('Rémunération enregistrée ✓'); rgDessiner();
  };
};
window.rgEditVeh = function(vId) {
  const v = RG.d.veh.find(function(x){ return x._id === vId; }); if (!v) { showToast('Véhicule introuvable', true); return; }
  const c = RG.d.couts[vId] || {}, elec = rgEstElec(v);
  const ov = rgSous('🚐 Coûts mensuels — ' + E(rgVehNom(v)), '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">' + E(rgMotoNom(v.motorisation)) + (v.motorisation ? '' : ' — à régler dans la fiche du véhicule (🌱)') + '</div><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">'
    + rgChamp('Leasing / crédit (€ / mois)', rgInp('rg-v-l', c.leasing)) + rgChamp('Assurance (€ / mois)', rgInp('rg-v-a', c.assurance))
    + rgChamp('Entretien (€ / mois)', rgInp('rg-v-e', c.entretien)) + rgChamp('Assistance (€ / mois)', rgInp('rg-v-as', c.assistance))
    + rgChamp('Autres coûts fixes (€ / mois)', rgInp('rg-v-o', c.autresFixes)) + rgChamp((elec ? 'Budget recharge' : 'Budget carburant') + ' (€ / mois)', rgInp('rg-v-b', c.budgetEnergie)) + '</div>'
    + '<div style="font-size:11px;color:var(--muted)">Le carburant / la recharge réellement payés viennent des dépenses déclarées (🧾 Frais) ; le budget sert à repérer les dépassements.</div>', 'Enregistrer');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const g = function(id){ return rgNum((document.getElementById(id) || {}).value); };
    const n = { leasing: g('rg-v-l'), assurance: g('rg-v-a'), entretien: g('rg-v-e'), assistance: g('rg-v-as'), autresFixes: g('rg-v-o'), budgetEnergie: g('rg-v-b'), immat: v.immat || '', majAt: new Date().toISOString(), majPar: SESSION.name || '' };
    await rgPatch('veh_couts', vId, n); RG.d.couts[vId] = n; ov.remove(); showToast('Coûts enregistrés ✓'); rgDessiner();
  };
};

// ── Exports (Excel / CSV / PDF) ─────────────────────────────────────────────
function rgFeuilles() {
  const R = RG.R || rgCalculer(), S = R.soc, r2 = function(x){ return Math.round((parseFloat(x) || 0) * 100) / 100; };
  const soc = [{ 'Période': rgLibPeriode(), 'Société': RG.filtres.soc || (RG.ctx.mode === 'gerant' ? RG.ctx.soc : 'Toutes'), 'CA HT (€)': r2(S.ca), 'CA TTC (€)': r2(S.caTtc), 'Salaires / chauffeurs (€)': r2(S.sal), 'Coûts fixes véhicules (€)': r2(S.vehFixe), 'Carburant / recharge (€)': r2(S.energie), 'Péages / parking (€)': r2(S.peage), 'Autres frais (€)': r2(S.autres), 'Coût total (€)': r2(S.cout), 'Marge (€)': r2(S.marge), 'Marge %': S.pct == null ? '' : r2(S.pct), 'Chauffeurs': S.nbCh, 'Véhicules': S.nbVeh, 'Heures': r2(S.heures), 'Missions': S.missions }];
  const ch = R.lc.map(function(L){ return { 'Chauffeur': L.nom, 'Société': L.soc, 'Type': L.remu ? (L.remu.type === 'horaire' ? 'à l\'heure' : 'à la course') : '', 'Missions': L.missions, 'Heures': r2(L.heures), 'H normales': r2(L.h.normal), 'H sup': r2(L.h.sup1 + L.h.sup2), 'H dimanche': r2(L.h.dim), 'H férié': r2(L.h.ferie), 'H nuit': r2(L.h.nuit), 'CA HT (€)': r2(L.ca), 'Salaire / prix chauffeur (€)': r2(L.coutSal), 'Véhicule (€)': r2(L.vehCout), 'Énergie (€)': r2(L.energie), 'Péages / parking (€)': r2(L.peage), 'Autres (€)': r2(L.autres), 'Coût total (€)': r2(L.coutTotal), 'Marge (€)': r2(L.marge), 'Marge %': L.pct == null ? '' : r2(L.pct) }; });
  const veh = R.lv.map(function(W){ return { 'Véhicule': rgVehNom(W.v), 'Motorisation': rgMotoNom(W.v.motorisation), 'Type': W.v.type || '', 'Société': W.soc, 'Missions': W.missions, 'Heures': r2(W.heures), 'Km': Math.round(W.km), 'CA HT (€)': r2(W.ca), 'Leasing (€)': r2(W.detail.leasing), 'Assurance (€)': r2(W.detail.assurance), 'Entretien (€)': r2(W.detail.entretien), 'Autres fixes (€)': r2(W.detail.assistance + W.detail.autresFixes), 'Carburant / recharge (€)': r2(W.energie), 'Péages / parking (€)': r2(W.peage), 'Autres frais (€)': r2(W.autres), 'Salaire chauffeur (€)': r2(W.chSal), 'Coût total (€)': r2(W.coutTotal), 'Marge (€)': r2(W.marge), 'Marge %': W.pct == null ? '' : r2(W.pct) }; });
  const fr = R.frais.map(function(x){ const v = RG.d.veh.find(function(w){ return w._id === x.vehiculeId; }); return { 'Date': x.date, 'Chauffeur': x.chauffeurNom || '', 'Catégorie': (RG_FRAIS_CAT[x.categorie] || x.categorie || '').replace(/^[^\wÀ-ÿ]+/, ''), 'Énergie': x.energie || '', 'Montant TTC (€)': r2(x.montant), 'Véhicule': v ? rgVehNom(v) : '', 'Km': x.km || '', 'Payé par': x.payePar === 'chauffeur' ? 'chauffeur (à rembourser)' : 'carte société', 'Justificatif': x.justificatif ? 'oui' : 'NON', 'Statut': x.statut || 'à valider' }; });
  const paie = [];
  R.moisL.forEach(function(m){ RG.d.ch.forEach(function(c){ const re = RG.d.remu[c._id]; if (!re || re.type !== 'horaire') return; if (RG.filtres.ch && c._id !== RG.filtres.ch) return; const rec = (RG.d.paie[m] || {})[c._id]; const r = rec && rec.statut === 'valide' ? rec : rgRecap(c, m, rec); paie.push({ 'Mois': m, 'Chauffeur': r.nom, 'Société': r.societe, 'H normales': r.heures.normal, 'H sup 1': r.heures.sup1, 'H sup 2': r.heures.sup2, 'H dimanche': r.heures.dim, 'H férié': r.heures.ferie, 'H nuit': r.heures.nuit, 'Taux (€)': r.taux.normal, 'Salaire de base (€)': r.montants.normal, 'Heures sup (€)': r2(r.montants.sup1 + r.montants.sup2), 'Dimanches (€)': r.montants.dim, 'Jours fériés (€)': r.montants.ferie, 'Nuit (€)': r.montants.nuit, 'Primes (€)': r.primes, 'Ajustement (€)': r.ajust, 'Brut calculé (€)': r.brut, 'Frais remboursables (€)': r.fraisRemb, 'Total (€)': r.total, 'Statut': rec ? rec.statut : 'provisoire' }); }); });
  return { 'Société': soc, 'Chauffeurs': ch, 'Véhicules': veh, 'Frais': fr, 'Paie': paie };
}
window.rgExporter = async function(fmt) {
  if (!RG.d) return;
  const F = rgFeuilles(), nomBase = 'Rentabilite_' + (RG.annee || RG.mois) + (RG.filtres.soc ? '_' + RG.filtres.soc.replace(/[^a-z0-9]+/gi, '_') : '');
  const onglet = { bord: 'Société', chauffeurs: 'Chauffeurs', vehicules: 'Véhicules', paie: 'Paie', frais: 'Frais', param: 'Chauffeurs' }[RG.onglet] || 'Société';
  if (fmt === 'xlsx') {
    if (!(await gxXlsx())) return;
    const X = window.XLSX, wb = X.utils.book_new();
    Object.keys(F).forEach(function(k){ X.utils.book_append_sheet(wb, X.utils.json_to_sheet(F[k].length ? F[k] : [{ 'Info': 'Aucune donnée' }]), k); });
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Méthode'], ['CA', 'Hors taxes (TVA ' + Math.round(TVA * 100) + ' %), transferts terminés / facturés / no-show facturés'], ['Salaire', 'Pointeuse × taux ; heures sup au-delà du seuil hebdomadaire ; dimanche / férié / nuit selon les règles de la société'], ['Charges', rgNum(RG.d.regles.chargesPct) ? RG.d.regles.chargesPct + ' % du brut' : 'non renseignées'], ['Véhicules', 'Coûts mensuels × nombre de mois, répartis entre chauffeurs selon les heures pointées avec le véhicule'], ['Frais', 'Dépenses déclarées (hors refusées)'], ['Avertissement', 'Aide à la gestion et à la préparation de la paie — pas un bulletin de salaire']]), 'Méthode');
    await gxEnregistrer(wb, nomBase + '.xlsx');
  } else if (fmt === 'csv') {
    const L = F[onglet]; if (!L.length) { showToast('Rien à exporter', true); return; }
    const cols = Object.keys(L[0]), q = function(v){ return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    const csv = '﻿' + [cols.map(q).join(';')].concat(L.map(function(o){ return cols.map(function(c){ return q(typeof o[c] === 'number' ? String(o[c]).replace('.', ',') : o[c]); }).join(';'); })).join('\r\n');
    if (typeof gExporterFichier === 'function') await gExporterFichier(nomBase + '_' + onglet + '.csv', csv, 'text/csv');
  } else {
    if (RG.onglet === 'paie') { const L = []; RG.d.ch.forEach(function(c){ const re = RG.d.remu[c._id]; if (!re || re.type !== 'horaire' || (RG.filtres.ch && c._id !== RG.filtres.ch)) return; const rec = (RG.d.paie[RG.mois] || {})[c._id]; L.push(rec && rec.statut === 'valide' ? rec : rgRecap(c, RG.mois, rec)); }); if (!L.length) { showToast('Aucune paie', true); return; } rgPdfPaie(L); return; }
    const L = F[onglet]; const cols = L.length ? Object.keys(L[0]) : [];
    openPrintableDoc('<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Rentabilité</title><style>body{font-family:Helvetica,Arial,sans-serif;color:#111;padding:24px;font-size:11px}h1{font-size:17px;margin:0}.s{color:#555;margin:4px 0 12px}table{width:100%;border-collapse:collapse}th{background:#1f2937;color:#fff;text-align:left;padding:5px 6px;font-size:10px}td{padding:5px 6px;border-bottom:1px solid #e5e7eb}@media print{body{padding:8mm}}</style></head><body>'
      + '<h1>' + (RG.ctx.mode === 'gerant' ? E(RG.ctx.soc) : 'MOBILEA') + ' — Rapport ' + E(onglet.toLowerCase()) + '</h1><div class="s">' + E(rgLibPeriode()) + (RG.filtres.soc ? ' · ' + E(RG.filtres.soc) : '') + ' · CA hors taxes · édité le ' + new Date().toLocaleDateString('fr-FR') + '</div>'
      + (L.length ? '<table><thead><tr>' + cols.map(function(c){ return '<th>' + E(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function(o){ return '<tr>' + cols.map(function(c){ return '<td>' + E(typeof o[c] === 'number' ? o[c].toLocaleString('fr-FR') : String(o[c] == null ? '' : o[c])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '<p>Aucune donnée.</p>')
      + '</body></html>');
  }
};

// ── Côté CHAUFFEUR : « Mes frais » (déclaration d'une dépense) ──────────────
// Salariés MOBILEA (sans société) → frais de MOBILEA ; chauffeurs d'un gérant
// → frais privés du gérant (gerant_data/{uid}/frais, via l'index des sociétés
// de gérant). Les sous-traitants indépendants ne voient pas ce menu.
async function rgFraisCible() {
  const moi = (D.chauffeurs || []).find(function(x){ return x._id === SESSION.chauffeurId; });
  if (!moi) return undefined;                              // fiche pas encore chargée
  const soc = String(moi.soc_nom || '').trim();
  if (SESSION.gerant === true) return { base: 'gerant_data/' + gUid() + '/', soc: SESSION.socNom || soc, moi: moi };
  if (!soc || rgSocCle(soc) === 'MOBILEA') return { base: '', soc: 'MOBILEA', moi: moi };
  try {
    const tok = await getAuthToken();
    const r = await fetch(FB_URL + '/gerant_par_soc/' + rgSocCle(soc) + '.json' + authParam(tok));
    const uid = r.ok ? await r.json() : null;
    if (typeof uid === 'string' && uid) return { base: 'gerant_data/' + uid + '/', soc: soc, moi: moi };
  } catch (e) {}
  return null;
}
async function rgNavChauffeur() {
  if (!SESSION || SESSION.role !== 'chauffeur' || document.getElementById('rg-nav-frais')) return;
  const cible = await rgFraisCible();
  if (cible === undefined) { window._rgNavFait = false; return; }   // réessayer plus tard
  if (!cible) return;
  window._rgFraisCible = cible;
  const nav = document.getElementById('main-nav'); if (!nav || document.getElementById('rg-nav-frais')) return;
  const b = document.createElement('button');
  b.id = 'rg-nav-frais'; b.className = 'ni dyn-nav'; b.dataset.p = 'mesfrais';
  b.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-receipt"></i> Mes frais';
  b.onclick = function(){ rgMesFrais(); };
  const ref = nav.querySelector('.dyn-nav[data-p="messagerie"]');
  if (ref && ref.nextSibling) nav.insertBefore(b, ref.nextSibling); else nav.appendChild(b);
}
window.rgMesFrais = async function() {
  const cible = window._rgFraisCible || await rgFraisCible(); if (!cible) { showToast('Déclaration de frais non disponible pour votre compte', true); return; }
  const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid || '';
  let mes = [];
  try {
    const tok = await getAuthToken();
    const r = await fetch(FB_URL + '/' + cible.base + 'frais.json?orderBy=' + encodeURIComponent('"chauffeurUid"') + '&equalTo=' + encodeURIComponent(JSON.stringify(uid)) + (tok ? '&auth=' + tok : ''));
    if (r.ok) { const v = await r.json() || {}; mes = Object.keys(v).map(function(k){ return Object.assign({ _id: k }, v[k]); }); }
  } catch (e) {}
  try { mes = fileAppliquer(cible.base + 'frais', mes).filter(function(x){ return x.chauffeurUid === uid; }); } catch (e) {}
  mes.sort(function(a, b){ return String(b.date).localeCompare(String(a.date)); });
  const old = document.getElementById('rg-ov'); if (old) old.remove();
  const ov = document.createElement('div'); ov.id = 'rg-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:330;display:flex;align-items:center;justify-content:center;padding:16px';
  const st = function(x){ return x.statut === 'valide' ? '<span style="color:#16a34a">✔ validé</span>' : x.statut === 'refuse' ? '<span style="color:#dc2626">refusé</span>' : '<span style="color:#d97706">en attente</span>'; };
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:560px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center"><div style="font-size:16px;font-weight:800">🧾 Mes frais</div><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'rg-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    + '<div style="padding:14px 16px;overflow:auto">' + (rgContexte() && rgContexte().mode === 'gerant' ? '<div style="font-size:12.5px;line-height:1.5;background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:12px">📧 <b>Vous êtes gérant</b> : les frais de votre équipe arrivent à l\'adresse e-mail de <b>votre</b> société.<div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-s btn-sm" onclick="rgOuvrir(\'param\')">⚙️ Régler l\'adresse e-mail</button><button class="btn btn-ghost btn-sm" onclick="rgOuvrir(\'frais\')">🧾 Frais de l\'équipe</button></div></div>' : '') + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:12px"><button class="btn btn-p" onclick="rgFraisChauffeur(\'carburant\')">⛽ Carburant / recharge</button><button class="btn btn-s" onclick="rgFraisChauffeur(\'peage\')">＋ Autre dépense</button></div>'
    + (mes.length ? mes.slice(0, 100).map(function(x){ return '<div style="display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid var(--border);font-size:13px"><div style="min-width:0"><div style="font-weight:700">' + (RG_FRAIS_CAT[x.categorie] || E(x.categorie || '')) + ' · ' + rgEur(x.montant) + '</div><div style="font-size:11.5px;color:var(--muted)">' + new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') + (x.justificatif ? ' · 📎' : ' · ⚠️ sans justificatif') + (x.payePar === 'chauffeur' ? ' · à rembourser' : ' · carte société') + '</div></div><div style="font-size:12px;white-space:nowrap">' + st(x) + '</div></div>'; }).join('') : '<div style="color:var(--muted);font-size:13px;text-align:center;padding:16px">Aucune dépense déclarée.</div>')
    + '</div></div>';
  document.body.appendChild(ov);
};
window.rgFraisChauffeur = async function(cat) {
  const cible = window._rgFraisCible; if (!cible) return;
  const mob = rgSocCle(cible.soc) === 'MOBILEA';
  let tousVeh = D.vehicules || [];
  if (!tousVeh.length) { try { tousVeh = await fbGet('vehicules') || []; } catch (e) { tousVeh = []; } }
  const vehs = tousVeh.filter(function(v){ return !v.archived && (mob ? rgSocDe(v, 'societe') === 'MOBILEA' : String(v.societe || '').trim() === cible.soc); });
  const moi = cible.moi || {};
  const courses = (D.courses || []).filter(function(c){ return (c.chauffeurId === SESSION.chauffeurId || c.chauffeur === SESSION.name) && String(c.datetime || '').slice(0, 10) >= rgIso(new Date(Date.now() - 7 * 864e5)); }).sort(function(a, b){ return String(b.datetime).localeCompare(String(a.datetime)); }).slice(0, 40);
  const vehJour = vehs.find(function(v){ return String(v.immat || '').toUpperCase() === String(moi.vehImmatJour || '').toUpperCase(); });
  const ov = rgSous(cat === 'carburant' ? '⛽ Nouvel achat carburant / recharge' : '＋ Nouvelle dépense', rgFraisFormHtml({ categorie: cat, vehiculeId: vehJour ? vehJour._id : '', energie: vehJour && vehJour.motorisation === 'electrique' ? 'electricite' : (vehJour && vehJour.motorisation === 'essence' ? 'essence' : 'diesel') }, vehs, courses, null)
    + '<div style="font-size:11px;color:var(--muted)">Saisissez uniquement le montant réellement payé. Photo du ticket conseillée.</div>', 'Envoyer');
  rgFraisCat();
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const err = document.getElementById('rg-f-err'); this.disabled = true; err.style.color = 'var(--muted)'; err.textContent = 'Envoi…';
    try {
      const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid || '';
      const data = await rgFraisLireForm(null, { chauffeurId: SESSION.chauffeurId || '', chauffeurNom: SESSION.name || '', chauffeurUid: uid });
      const c = courses.find(function(x){ return x._id === data.courseId; }); if (c) data.courseRef = String(c.datetime || '').slice(0, 16).replace('T', ' ') + ' ' + (c.depart || '').slice(0, 40);
      Object.assign(data, { statut: 'a_valider', creeAt: new Date().toISOString(), societe: cible.soc });
      const cle = await fbPush(cible.base + 'frais', data);
      if (cle) rgFraisMail(cible.base, cle);
      ov.remove(); showToast('Dépense envoyée ✓'); rgMesFrais();
    } catch (e) { this.disabled = false; err.style.color = '#dc2626'; err.textContent = e.message || 'Erreur'; }
  };
};
// Index « société du gérant → gérant » : permet aux chauffeurs du gérant
// d'envoyer leurs frais dans l'espace privé du gérant (règle Firebase vérifiée).
async function rgIndexGerant() {
  try {
    if (!SESSION || SESSION.gerant !== true || !SESSION.socNom) return;
    const uid = gUid(); if (!uid) return;
    const tok = await getAuthToken();
    await fetch(FB_URL + '/gerant_par_soc/' + rgSocCle(SESSION.socNom) + '.json' + authParam(tok), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(uid) });
  } catch (e) {}
}

// ── Points d'entrée : Rapports (admin), Mes rapports (gérant), fiches ──────
function rgBoutons() {
  try {
    if (SESSION && SESSION.role === 'admin') {
      const pg = document.getElementById('page-rapports');
      if (pg && !document.getElementById('rg-btn-rap')) {
        const b = document.createElement('div'); b.id = 'rg-btn-rap';
        b.style.cssText = 'margin:0 0 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,rgba(201,168,76,.14),rgba(59,130,246,.10));border:1px solid var(--border2);border-radius:12px;padding:12px 14px';
        b.innerHTML = '<div style="flex:1;min-width:200px"><div style="font-weight:800;font-size:14px">💼 Gestion, paie & rentabilité</div><div style="font-size:12px;color:var(--muted)">Société → chauffeur → véhicule : heures, salaires, frais, coût réel et marge</div></div><button class="btn btn-p btn-sm" onclick="rgOuvrir(\'bord\')">Ouvrir</button>';
        pg.insertBefore(b, pg.firstChild);
      }
      const mc = document.querySelector('#mo-chauffeur .mo-b');
      if (mc && !document.getElementById('rg-btn-ch')) mc.insertAdjacentHTML('beforeend', '<div id="rg-btn-ch" style="margin-top:8px"><button type="button" class="btn btn-ghost btn-sm" onclick="(function(){ var id=(document.getElementById(\'ch-edit-id\')||{}).value; if(!id){ showToast(\'Enregistrez d\\\'abord le chauffeur\', true); return; } rgOuvrir(\'param\', { ch: id }); })()">💶 Rémunération et paie</button></div>');
      const mv = document.querySelector('#mo-vehicule .mo-b');
      if (mv && !document.getElementById('rg-btn-veh')) mv.insertAdjacentHTML('beforeend', '<div id="rg-btn-veh" style="margin-top:8px"><button type="button" class="btn btn-ghost btn-sm" onclick="(function(){ var id=(document.getElementById(\'vh-edit-id\')||{}).value; if(!id){ showToast(\'Enregistrez d\\\'abord le véhicule\', true); return; } rgOuvrir(\'param\', { veh: id }); })()">💶 Coûts mensuels du véhicule</button></div>');
    }
  } catch (e) {}
}
(function(){
  const r0 = window.renderGerantRapports;
  if (typeof r0 === 'function') window.renderGerantRapports = async function() {
    const out = await r0.apply(this, arguments);
    try {
      const root = document.getElementById('grp-root');
      if (root && gOpt('rapports') && !document.getElementById('rg-btn-g')) root.insertAdjacentHTML('afterbegin', '<div id="rg-btn-g" style="margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:12px 14px"><div style="flex:1;min-width:200px"><div style="font-weight:800;font-size:14px">💼 Gestion, paie & rentabilité</div><div style="font-size:12px;color:var(--muted)">Paie de vos chauffeurs, frais, coût réel des véhicules et marge — privé</div></div><button class="btn btn-p btn-sm" onclick="rgOuvrir(\'bord\')">Ouvrir</button></div>');
    } catch (e) {}
    return out;
  };
})();
setInterval(function(){
  try { rgBoutons(); } catch (e) {}
  try { if (SESSION && SESSION.role === 'chauffeur' && !window._rgNavFait && document.getElementById('main-nav')) { window._rgNavFait = true; setTimeout(function(){ rgNavChauffeur(); rgIndexGerant(); }, 2500); } } catch (e) {}
}, 3000);

