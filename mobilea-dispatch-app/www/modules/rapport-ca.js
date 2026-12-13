// MOBILEA — module « Rapport CA » (bloc B34), extrait de app.js le 13/12/2026.
// Chargé APRÈS app.js par index.html. Contenu identique, rien n'a été réécrit.
// ═══════════════════════════════════════════════════════════════════════════
//  📈 RAPPORT CA (Rapports → « Rapport CA complet »)
//  CA total → société → client → prestation → chauffeur → véhicule →
//  facturé → encaissé → coûts → marge.
//
//  Couche d'ANALYSE des données existantes — aucune saisie en double :
//   • CA        = transferts (prix facturé, même règle que les Rapports :
//                 terminés, facturés, payés, no-show facturés), archive comprise.
//                 Une mission n'est comptée qu'une fois (clé = son identifiant).
//   • facturé   = référence de facture déjà posée sur les transferts par
//                 « Facturation » (admin) / factures du gérant (espace privé).
//                 Payé à bord ou en ligne = facturé et encaissé.
//   • encaissé  = paiements enregistrés sur la facture (nouveau suivi), sinon
//                 transferts « payés » (statut payée, paiement en ligne réussi).
//   • coûts     = module « Gestion, paie & rentabilité » (salaires + charges,
//                 véhicules, frais) réparti sur les missions au prorata du CA ;
//                 sous-traitance = prix chauffeur.
//  Seule donnée nouvelle (admin) : factures_suivi/{facture} → envoi, paiements
//  reçus, annulation. Chez un gérant : ces champs vont sur SA facture privée.
// ═══════════════════════════════════════════════════════════════════════════
const RC = { ctx: null, onglet: 'bord', per: 'mois', ref: '', du: '', au: '', cmp: 'prec', cmpDu: '', cmpAu: '', fst: '', f: { soc: '', client: '', ch: '', veh: '', type: '', moto: '', presta: '', source: '', paie: '' }, d: null, E: {}, reg: [] };
const RC_PRESTA = { aeroport: '✈️ Transfert aéroport', gare: '🚆 Transfert gare', disney: '🏰 Disneyland Paris', mad: '⏱️ Mise à disposition', event: '🎉 Événementiel', entreprise: '🏢 Transport entreprise', vip: '⭐ VIP', longue: '🛣️ Longue distance', autre: '📦 Autre' };
const RC_SOURCE = { client: '📱 Client direct (app / en ligne)', plateforme: '🌐 Plateforme (LogiPax)', partenaire: '🤝 Partenaire / gérant', import: '📥 Import Excel', dispatch: '🎧 Dispatch', autre: '❔ Autre' };
const RC_PAIE = { afacturer: 'À facturer', facturee: 'Facturée (non échue)', partielle: 'Partiellement payée', payee: 'Payée', retard: 'En retard' };
const RC_FSTAT = { afacturer: 'À facturer', facturee: 'Facturée', envoyee: 'Envoyée', partielle: 'Partiellement payée', payee: 'Payée', retard: 'En retard', annulee: 'Annulée' };
const RC_FCOL = { afacturer: '#6b7280', facturee: '#2563eb', envoyee: '#7c3aed', partielle: '#d97706', payee: '#16a34a', retard: '#dc2626', annulee: '#9ca3af' };
const RC_TYPES = { berline: 'Berline', van: 'Van', classev: 'Classe V', classee: 'Classe E', autre: 'Autre' };
const RC_JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const RC_MODES = { virement: 'Virement', cheque: 'Chèque', carte: 'Carte', especes: 'Espèces', prelevement: 'Prélèvement', autre: 'Autre' };

// ── Dates et périodes ───────────────────────────────────────────────────────
function rcD(s) { return new Date(String(s).slice(0, 10) + 'T12:00:00'); }
function rcAdd(s, n) { const d = rcD(s); d.setDate(d.getDate() + n); return rgIso(d); }
function rcJours(du, au) { return Math.round((rcD(au) - rcD(du)) / 86400000) + 1; }
function rcAuj() { return rgIso(new Date()); }
function rcFr(s) { return s ? rcD(s).toLocaleDateString('fr-FR') : '—'; }
function rcFinMois(m) { const d = new Date(parseInt(m.slice(0, 4), 10), parseInt(m.slice(5, 7), 10), 0); return rgIso(d); }
function rcMois(du, au) { const L = []; let m = du.slice(0, 7); while (m <= au.slice(0, 7)) { L.push(m); const d = rcD(m + '-15'); d.setMonth(d.getMonth() + 1); m = rgIso(d).slice(0, 7); } return L; }
function rcBornes(per, ref, du, au) {
  const d = rcD(ref);
  if (per === 'jour') return { du: ref, au: ref };
  if (per === 'semaine') { const l = rgLundi(ref); return { du: l, au: rcAdd(l, 6) }; }
  if (per === 'mois') return { du: ref.slice(0, 7) + '-01', au: rcFinMois(ref.slice(0, 7)) };
  if (per === 'trimestre') { const q = Math.floor(d.getMonth() / 3); return { du: rgIso(new Date(d.getFullYear(), q * 3, 1)), au: rgIso(new Date(d.getFullYear(), q * 3 + 3, 0)) }; }
  if (per === 'annee') return { du: d.getFullYear() + '-01-01', au: d.getFullYear() + '-12-31' };
  const a = du || ref, b = au || ref;
  return a <= b ? { du: a, au: b } : { du: b, au: a };
}
function rcPrec(per, b) {
  if (per === 'mois' || per === 'trimestre') { const d = rcD(b.du); d.setDate(1); d.setMonth(d.getMonth() - (per === 'mois' ? 1 : 3)); return rcBornes(per, rgIso(d)); }
  if (per === 'annee') return rcBornes('annee', (parseInt(b.du, 10) - 1) + '-06-15');
  const n = rcJours(b.du, b.au); return { du: rcAdd(b.du, -n), au: rcAdd(b.du, -1) };
}
function rcN1(b) { const f = function(s){ let r = (parseInt(s.slice(0, 4), 10) - 1) + s.slice(4); if (r.slice(5) === '02-29') r = r.slice(0, 5) + '02-28'; return r; }; const r = { du: f(b.du), au: f(b.au) }; if (b.au.slice(5) === '02-28' && RC.per !== 'jour') r.au = rcFinMois(r.au.slice(0, 7)); return r; }
function rcCmpBornes(b) { if (RC.cmp === 'n1') return rcN1(b); if (RC.cmp === 'perso' && RC.cmpDu && RC.cmpAu) return rcBornes('perso', RC.cmpDu, RC.cmpDu, RC.cmpAu); return rcPrec(RC.per, b); }
function rcLib(b, per) {
  per = per || 'perso';
  if (per === 'jour') return rcD(b.du).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (per === 'semaine') return 'Semaine du ' + rcFr(b.du) + ' au ' + rcFr(b.au);
  if (per === 'mois') return rgMoisLabel(b.du.slice(0, 7));
  if (per === 'trimestre') return 'T' + (Math.floor(rcD(b.du).getMonth() / 3) + 1) + ' ' + b.du.slice(0, 4);
  if (per === 'annee') return 'Année ' + b.du.slice(0, 4);
  return 'Du ' + rcFr(b.du) + ' au ' + rcFr(b.au);
}
// Part d'un mois couverte par une plage (bornée à aujourd'hui : pas de coûts futurs)
function rcFracMois(m, b) {
  const a = b.du > m + '-01' ? b.du : m + '-01'; let z = b.au < rcFinMois(m) ? b.au : rcFinMois(m);
  const auj = rcAuj(); if (z > auj) z = auj;
  if (z < a) return 0;
  return rcJours(a, z) / rcJours(m + '-01', rcFinMois(m));
}

// ── Petits outils ───────────────────────────────────────────────────────────
function rcCle(ref) { return String(ref || '').replace(/[.#$\[\]\/'"\\]/g, '_').slice(0, 120) || '_'; }
function rcNorm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function rcAct(fn) { RC.reg.push(fn); return 'rcGo(' + (RC.reg.length - 1) + ')'; }
window.rcGo = function(i) { const f = RC.reg[i]; if (typeof f === 'function') f(); };
function rcDelta(a, b, inverse) {
  if (!b && !a) return '<span style="color:var(--muted)">—</span>';
  const diff = a - b, pct = b ? diff / Math.abs(b) * 100 : null;
  const bon = inverse ? diff <= 0 : diff >= 0;
  return '<span style="color:' + (bon ? '#16a34a' : '#dc2626') + ';font-weight:700">' + (diff >= 0 ? '+' : '−') + rgEur0(Math.abs(diff)).replace('-', '') + (pct == null ? '' : ' (' + (pct >= 0 ? '+' : '−') + rgPct(Math.abs(pct)) + ')') + '</span>';
}
function rcDeltaN(a, b) {
  if (!b && !a) return '<span style="color:var(--muted)">—</span>';
  const diff = a - b, pct = b ? diff / Math.abs(b) * 100 : null;
  return '<span style="color:' + (diff >= 0 ? '#16a34a' : '#dc2626') + ';font-weight:700">' + (diff >= 0 ? '+' : '−') + Math.abs(Math.round(diff * 10) / 10).toLocaleString('fr-FR') + (pct == null ? '' : ' (' + (pct >= 0 ? '+' : '−') + rgPct(Math.abs(pct)) + ')') + '</span>';
}
function rcBadge(st) { return '<span style="display:inline-block;padding:2px 7px;border-radius:10px;font-size:11px;font-weight:700;color:#fff;background:' + (RC_FCOL[st] || '#6b7280') + '">' + E(RC_FSTAT[st] || st) + '</span>'; }
function rcTitre(t) { return '<div style="font-size:14px;font-weight:800;margin:12px 0 6px">' + t + '</div>'; }
function rcCarte(t, html) { return '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0"><div style="font-size:13px;font-weight:800;margin-bottom:6px">' + t + '</div>' + html + '</div>'; }
function rcDeux(a, b) { return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px;margin-top:6px">' + a + b + '</div>'; }

// ── Contexte (admin / gérant) ───────────────────────────────────────────────
function rcContexte() { return rgContexte(); }
function rcChSoc(c) { return RC.ctx.mode === 'gerant' ? RC.ctx.soc : rgSocDe(c, 'soc_nom'); }

// ── Chargement : données + coûts mois par mois (moteur du module paie) ─────
async function rcCharger() {
  const ctx = RC.ctx;
  const b = rcBornes(RC.per, RC.ref, RC.du, RC.au), bp = rcCmpBornes(b), bn = rcN1(b);
  RC.b = b; RC.bp = bp; RC.bn = bn;
  const moisSet = {};
  [b, bp, bn].forEach(function(x){ rcMois(x.du, x.au).forEach(function(m){ if (m <= rcAuj().slice(0, 7)) moisSet[m] = 1; }); });
  const moisL = Object.keys(moisSet).sort();
  const sauve = { d: RG.d, R: RG.R, ctx: RG.ctx, f: RG.filtres, m: RG._moisL, refus: RG.refus };
  try {
    RG.ctx = ctx; RG._moisL = moisL.length ? moisL : [rcAuj().slice(0, 7)];
    await rgCharger();
    RC.d = RG.d; RC.refus = RG.refus;
    RG.filtres = { soc: '', ch: '', veh: '', moto: '', type: '' };
    RC.E = {};
    moisL.forEach(function(m){
      RG._moisL = [m];
      const R = rgCalculer();
      const ch = {}, veh = {};
      Object.keys(R.ch).forEach(function(id){ const L = R.ch[id]; ch[id] = { soc: L.soc, nom: L.nom, ca: L.ca, horaire: !!(L.remu && L.remu.type === 'horaire'), sal: L.coutSal, veh: L.vehCout, ene: L.energie, frais: L.peage + L.autres, tot: L.coutTotal, heures: L.heures }; });
      Object.keys(R.veh).forEach(function(id){ const W = R.veh[id]; veh[id] = { soc: W.soc, ca: W.ca, detail: W.detail, fixe: W.fixe, ene: W.energie, peage: W.peage, autres: W.autres, coutVeh: W.coutVeh, chSal: W.chSal, tot: W.coutTotal, nonRep: W.nonReparti || 0 }; });
      RC.E[m] = { ch: ch, veh: veh, alertes: R.alertes.filter(function(a){ return a.type === 'taux' || a.type === 'vehicule'; }) };
    });
    if (ctx.mode === 'admin') RC.suivi = (await rgGet('factures_suivi')) || {};
    else { RC.suivi = {}; try { RC.tvaApp = !!(await gMaSociete()).tvaApplicable; } catch (e) { RC.tvaApp = true; } }
  } finally {
    RG.d = sauve.d; RG.R = sauve.R; RG.ctx = sauve.ctx; RG.filtres = sauve.f; RG._moisL = sauve.m; RG.refus = sauve.refus;
  }
  if (ctx.mode === 'admin') RC.tvaApp = true;
  rcPreparer();
}

// ── Classement d'une mission ────────────────────────────────────────────────
function rcPresta(c) {
  const t = rcNorm([c.depart, c.arrivee, c.lieu].concat(Array.isArray(c.etapes) ? c.etapes.map(function(e){ return (e && (e.adresse || e.lieu)) || e; }) : []).join(' '));
  const n = rcNorm((c.notes || '') + ' ' + (c.options ? JSON.stringify(c.options) : '') + ' ' + (c.typePrestation || ''));
  if (c.type === 'mad' || (c.duree && !c.arrivee)) return 'mad';
  if (/evenement|mariage|seminaire|salon |gala|soiree|congres|festival/.test(n)) return 'event';
  if (/disney|marne.la.vallee|chessy|serris|val d.europe/.test(t)) return 'disney';
  if (c.vol || c.terminaux || /\bcdg\b|roissy|charles.de.gaulle|\borly\b|beauvais|aeroport|airport|le bourget/.test(t)) return 'aeroport';
  if (/\bgare\b|eurostar|\btgv\b|saint.lazare|montparnasse|gare du nord|gare de lyon|marne.la.vallee.chessy/.test(t)) return 'gare';
  if (rgNum(c.trajetKm) >= 150 || rgNum(c.kmBord) >= 150) return 'longue';
  if (/\bvip\b|prestige|limousine/.test(n + ' ' + rcNorm(c.vehicule))) return 'vip';
  if (RC.ctx.mode === 'admin') { const cl = RC.clParNom[String(c.client || '').trim()]; if (cl && (cl.siret || cl.tva)) return 'entreprise'; }
  return 'autre';
}
function rcSource(c) {
  if (c.logipaxNumBon || c.logipaxId || c.logipaxIdCourse) return 'plateforme';
  if (c.createdByClient || c.clientUser || c.source === 'client' || c.source === 'auto_inscription') return 'client';
  if (RC.ctx.mode === 'admin' && c.creePar === 'gerant') return 'partenaire';
  if (/^import/.test(String(c.source || ''))) return 'import';
  return 'dispatch';
}
function rcTypeVeh(v, c) {
  const mod = rcNorm(v ? [v.marque, v.modele].join(' ') : (c.vehModele || ''));
  if (/classe\s*v\b|v.?class|\bv\s?\d{3}\b|viano/.test(mod)) return 'classev';
  if (/classe\s*e\b|e.?class|\be\s?\d{3}\b/.test(mod)) return 'classee';
  const t = rcNorm((v && v.type) || c.vehicule || '');
  if (/berline|sedan/.test(t)) return 'berline';
  if (/van|sprinter|minibus|bus/.test(t)) return 'van';
  return 'autre';
}
function rcClient(c) { return String((RC.ctx.mode === 'gerant' && c._priv && c._priv.clientNom) || c.client || c.createdByClient || '').trim() || 'Sans client'; }
function rcSousTraitee(c, ch) {
  if (RC.ctx.mode === 'gerant') return !!c.sousTraitance;
  return !!(c.sousTraitance || c.extChauffeurNom || (ch && (ch.soustraitant || rgSocDe(ch, 'soc_nom') !== 'MOBILEA')));
}

// ── Factures (existantes) + suivi des paiements ─────────────────────────────
function rcDelaiClient(nom, f) {
  if (RC.ctx.mode === 'gerant') { const p = parseInt((GP.parametres || {}).delai, 10); return isNaN(p) ? 0 : p; }
  const cl = RC.clParNom[String(nom || '').trim()];
  if (cl && cl.modeFac === 'prepaye') return 0;
  const n = parseInt(cl && cl.delai, 10);
  return isNaN(n) ? 30 : n;
}
function rcStatutFacture(f) {
  if (f.annulee) return 'annulee';
  if (f.ttc <= 0.005) return 'payee';
  if (f.ttc > 0 && f.enc >= f.ttc - 0.01) return 'payee';
  if (f.echeance && f.echeance < rcAuj()) return 'retard';
  if (f.enc > 0.005) return 'partielle';
  if (f.envoyeeLe) return 'envoyee';
  return 'facturee';
}
function rcPaiementsListe(s) { return Object.keys((s && s.paiements) || {}).map(function(k){ return Object.assign({ _id: k }, s.paiements[k]); }).filter(function(p){ return p && p.montant != null; }).sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); }); }
function rcConstruireFactures(courses) {
  const F = {}, parCourse = {};
  if (RC.ctx.mode === 'admin') {
    courses.forEach(function(c){
      const ref = String(c.factureRef || '').trim(); if (!ref) return;
      const f = F[ref] || (F[ref] = { ref: ref, cle: rcCle(ref), courses: [], clients: {} });
      f.courses.push(c); const n = String(c.client || '').trim(); f.clients[n] = (f.clients[n] || 0) + 1;
    });
    Object.keys(RC.suivi || {}).forEach(function(cle){
      const s = RC.suivi[cle]; if (!s || !s.ref || F[s.ref]) return;
      if (s.annuleeLe) F[s.ref] = { ref: s.ref, cle: cle, courses: [], clients: {}, fantome: true };
      else F[s.ref] = { ref: s.ref, cle: cle, courses: [], clients: {}, orpheline: true };
    });
    Object.keys(F).forEach(function(ref){
      const f = F[ref], s = (RC.suivi || {})[f.cle] || {};
      f.s = s;
      f.client = Object.keys(f.clients).sort(function(a, b){ return f.clients[b] - f.clients[a]; })[0] || s.client || '—';
      const dates = f.courses.map(function(c){ return String(c.factureAt || '').slice(0, 10); }).filter(Boolean).sort();
      const dts = f.courses.map(function(c){ return String(c.datetime || '').slice(0, 10); }).filter(Boolean).sort();
      f.date = dates[0] || s.date || dts[dts.length - 1] || '';
      f.du = dts[0] || s.du || ''; f.au = dts[dts.length - 1] || s.au || '';
      f.ttc = f.courses.length ? f.courses.reduce(function(t, c){ return t + prixFacture(c); }, 0) : rgNum(s.ttc);
      f.ht = f.courses.length ? f.courses.reduce(function(t, c){ return t + ht(prixFacture(c)); }, 0) : rgNum(s.ht);
      f.tva = f.ttc - f.ht;
      f.paiements = rcPaiementsListe(s);
      const reemise = f.courses.some(function(c){ return String(c.factureAt || '') > String(s.annuleeLe || ''); });
      f.annulee = !!(s.annuleeLe && (!f.courses.length || !reemise));
      if (f.paiements.length) { f.enc = f.paiements.reduce(function(t, p){ return t + rgNum(p.montant); }, 0); f.payeLe = f.paiements[f.paiements.length - 1].date; }
      else { const pay = f.courses.filter(function(c){ return c.statut === 'payee' || c.paiement_statut === 'paye'; }); f.enc = pay.reduce(function(t, c){ return t + prixFacture(c); }, 0); f.payeLe = pay.map(function(c){ return String(c.payeLe || c.paiementLe || '').slice(0, 10); }).filter(Boolean).sort().pop() || ''; }
      f.delai = rcDelaiClient(f.client); f.echeance = f.date ? rcAdd(f.date, f.delai) : '';
      f.envoyeeLe = s.envoyeeLe || '';
      f.statut = rcStatutFacture(f);
      if (!f.annulee) f.courses.forEach(function(c){ (parCourse[c._id] = parCourse[c._id] || []).push(f); });
    });
  } else {
    (GP.factures || []).forEach(function(x){
      const f = { ref: x.numero || x._id, cle: x._id, id: x._id, gf: x, courses: [], client: x.clientNom || (x.client && x.client.nom) || '—', date: String(x.date || '').slice(0, 10), du: x.du || '', au: x.au || '', ttc: rgNum(x.totalTTC), ht: rgNum(x.totalHT), s: x };
      f.tva = f.ttc - f.ht;
      f.paiements = rcPaiementsListe(x);
      f.annulee = !!x.annuleeLe;
      if (f.paiements.length) { f.enc = f.paiements.reduce(function(t, p){ return t + rgNum(p.montant); }, 0); f.payeLe = f.paiements[f.paiements.length - 1].date; }
      else { f.enc = x.payee ? f.ttc : 0; f.payeLe = x.payee ? String(x.payeeLe || '').slice(0, 10) : ''; }
      f.delai = rcDelaiClient(f.client); f.echeance = f.date ? rcAdd(f.date, f.delai) : '';
      f.envoyeeLe = x.envoyeeLe || '';
      f.statut = rcStatutFacture(f);
      f.lignes = Array.isArray(x.lignes) ? x.lignes : Object.keys(x.lignes || {}).map(function(k){ return x.lignes[k]; });
      F[f.cle] = f;
      if (!f.annulee) f.lignes.forEach(function(l){ if (l && l.courseId) (parCourse[l.courseId] = parCourse[l.courseId] || []).push(f); });
    });
    const parId = {}; courses.forEach(function(c){ parId[c._id] = c; });
    Object.keys(F).forEach(function(k){ const f = F[k]; f.courses = (f.lignes || []).map(function(l){ return l && parId[l.courseId]; }).filter(Boolean); f.orpheline = !f.annulee && (f.lignes || []).length > 0 && !f.courses.length; });
  }
  RC.F = F; RC.parCourse = parCourse;
}

// ── Préparation : une ligne par mission (calculée une seule fois) ──────────
function rcPreparer() {
  const d = RC.d, ctx = RC.ctx;
  RC.clParNom = {};
  (ctx.mode === 'admin' ? (D.clients || []) : (GP.clients || [])).forEach(function(c){ if (c && c.nom) RC.clParNom[String(c.nom).trim()] = c; });
  const tous = ctx.mode === 'admin' ? (D.chauffeurs || []) : d.ch;
  RC.chId = {}; RC.chNom = {};
  tous.forEach(function(c){ RC.chId[c._id] = c; RC.chNom[rgNomCh(c)] = c; });
  RC.ptsJour = {};
  d.pts.forEach(function(p){ if (p.chauffeurId) RC.ptsJour[p.chauffeurId + '|' + p.date] = p; });
  const vus = {};
  const courses = d.courses.filter(function(c){ if (!c || !c._id || vus[c._id]) return false; vus[c._id] = 1; return true; });
  rcConstruireFactures(courses);
  const auj = rcAuj();
  RC.Mall = []; RC.annulees = [];
  courses.forEach(function(c){
    if (c.statut === 'annulee') { RC.annulees.push(c); return; }
    if (!STATUTS_CA.includes(c.statut)) return;
    const j = String(c.datetime || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(j)) return;
    const ch = (c.chauffeurId && RC.chId[c.chauffeurId]) || RC.chNom[String(c.chauffeur || '').trim()] || null;
    const v = rgVehDeCourse(c, d, ch ? RC.ptsJour[ch._id + '|' + j] : null);
    const ttc = prixFacture(c), htv = RC.tvaApp ? ht(ttc) : ttc;
    const st = rcSousTraitee(c, ch);
    const m = { c: c, id: c._id, j: j, mois: j.slice(0, 7), ttc: ttc, ht: htv, tva: ttc - htv, client: rcClient(c), chId: ch ? ch._id : ('x:' + (String(c.extChauffeurNom || c.chauffeur || '').trim() || '—')), chNom: ch ? rgNomCh(ch) : (String(c.extChauffeurNom || c.chauffeur || '').trim() || 'Non attribué'), ch: ch, v: v, vehId: v ? v._id : '', st: st, prixCh: rgNum(c.prixChauffeur), km: rgNum(c.kmBord) || rgNum(c.trajetKm) };
    m.soc = ch ? rcChSoc(ch) : (st ? (ctx.mode === 'gerant' ? ctx.soc : 'Sous-traitants externes') : (ctx.mode === 'gerant' ? ctx.soc : 'MOBILEA'));
    m.type = rcTypeVeh(v, c); m.moto = (v && v.motorisation) || ''; m.presta = rcPresta(c); m.source = rcSource(c);
    // Coûts : part de la mission dans les coûts du mois du chauffeur (au prorata du CA)
    const Em = RC.E[m.mois], L = ch && Em && Em.ch[ch._id];
    m.cout = { sal: 0, veh: 0, ene: 0, frais: 0 };
    if (L && L.ca > 0) { const k = ht(ttc) / L.ca; m.cout.sal = L.horaire ? L.sal * k : m.prixCh; m.cout.veh = L.veh * k; m.cout.ene = L.ene * k; m.cout.frais = L.frais * k; }
    else m.cout.sal = m.prixCh;
    m.coutTot = m.cout.sal + m.cout.veh + m.cout.ene + m.cout.frais;
    m.coutConnu = !!(Em) || m.prixCh > 0;
    // Facturation / encaissement
    const fs = RC.parCourse[c._id] || [];
    const f = fs[0] || null; m.f = f; m.nbFact = fs.length;
    const direct = estPaiementABord(c) || c.paiement_statut === 'paye';
    if (f) {
      m.fact = ttc;
      if (f.paiements.length) m.enc = f.ttc > 0 ? ttc * Math.min(1, f.enc / f.ttc) : 0;
      else m.enc = (c.statut === 'payee' || c.paiement_statut === 'paye' || (RC.ctx.mode === 'gerant' && f.enc >= f.ttc - 0.01)) ? ttc : 0;
    } else if (direct || c.statut === 'payee') { m.fact = ttc; m.enc = ttc; m.direct = true; }
    else if (c.statut === 'facturee') { m.fact = ttc; m.enc = 0; m.sansNumero = true; }
    else { m.fact = 0; m.enc = 0; }
    if (ttc <= 0) m.paie = m.fact ? 'payee' : 'afacturer';
    else if (m.enc >= ttc - 0.01) m.paie = 'payee';
    else if (!m.fact) m.paie = 'afacturer';
    else if (f && f.echeance && f.echeance < auj) m.paie = 'retard';
    else if (m.enc > 0.005) m.paie = 'partielle';
    else m.paie = 'facturee';
    RC.Mall.push(m);
  });
  Object.keys(RC.F).forEach(function(k){ const f = RC.F[k]; const m0 = RC.Mall.find(function(m){ return m.f === f; }); f.soc = m0 ? m0.soc : (RC.ctx.mode === 'gerant' ? RC.ctx.soc : 'MOBILEA'); });
}

// ── Filtres ─────────────────────────────────────────────────────────────────
function rcFiltresMissionSeuls() { const f = RC.f; return !!(f.client || f.presta || f.source || f.paie); }
function rcPasse(m, sauf) {
  const f = RC.f;
  if (f.soc && sauf !== 'soc' && m.soc !== f.soc) return false;
  if (f.client && sauf !== 'client' && m.client !== f.client) return false;
  if (f.ch && sauf !== 'ch' && m.chId !== f.ch) return false;
  if (f.veh && sauf !== 'veh' && m.vehId !== f.veh) return false;
  if (f.type && sauf !== 'type' && m.type !== f.type) return false;
  if (f.moto && sauf !== 'moto' && (m.moto || 'nc') !== f.moto) return false;
  if (f.presta && sauf !== 'presta' && m.presta !== f.presta) return false;
  if (f.source && sauf !== 'source' && m.source !== f.source) return false;
  if (f.paie && sauf !== 'paie' && m.paie !== f.paie) return false;
  return true;
}
function rcDans(m, b) { return m.j >= b.du && m.j <= b.au; }

// ── Agrégation d'une période ────────────────────────────────────────────────
function rcVide() { return { n: 0, ttc: 0, ht: 0, tva: 0, fact: 0, enc: 0, sal: 0, veh: 0, ene: 0, frais: 0, cout: 0, prixSt: 0, km: 0 }; }
function rcAjout(a, m) { a.n++; a.ttc += m.ttc; a.ht += m.ht; a.tva += m.tva; a.fact += m.fact; a.enc += m.enc; a.sal += m.cout.sal; a.veh += m.cout.veh; a.ene += m.cout.ene; a.frais += m.cout.frais; a.cout += m.coutTot; if (m.st) a.prixSt += m.prixCh; a.km += m.km; return a; }
function rcFin(a) { a.reste = Math.max(0, a.fact - a.enc); a.marge = a.ht - a.cout; a.pct = a.ht ? a.marge / a.ht * 100 : null; a.panier = a.n ? a.ht / a.n : 0; return a; }
// Coûts qui ne se rattachent à aucune mission de la période (chauffeur pointé
// sans CA, véhicule non utilisé…) : comptés au prorata des jours.
function rcNonImputes(b) {
  const U = []; if (rcFiltresMissionSeuls()) return U;
  const f = RC.f;
  Object.keys(RC.E).forEach(function(m){
    const fr = rcFracMois(m, b); if (!fr) return;
    const E0 = RC.E[m];
    if (!f.veh && !f.type && !f.moto) Object.keys(E0.ch).forEach(function(id){ const L = E0.ch[id]; if (L.ca > 0 || L.tot <= 0.005) return; if (f.soc && L.soc !== f.soc) return; if (f.ch && f.ch !== id) return; U.push({ k: 'ch', id: id, nom: L.nom, soc: L.soc, sal: L.sal * fr, veh: L.veh * fr, ene: L.ene * fr, frais: L.frais * fr, cout: L.tot * fr }); });
    if (!f.ch) Object.keys(E0.veh).forEach(function(id){ const W = E0.veh[id]; if (W.nonRep <= 0.005) return; const v = RC.d.veh.find(function(x){ return x._id === id; }) || {}; if (f.soc && W.soc !== f.soc) return; if (f.veh && f.veh !== id) return; if (f.type && rcTypeVeh(v, {}) !== f.type) return; if (f.moto && (v.motorisation || 'nc') !== f.moto) return; const r = W.coutVeh > 0 ? W.nonRep / W.coutVeh : 0; U.push({ k: 'veh', id: id, nom: rgVehNom(v), soc: W.soc, sal: 0, veh: W.fixe * r * fr, ene: W.ene * r * fr, frais: (W.peage + W.autres) * r * fr, cout: W.nonRep * fr }); });
  });
  return U;
}
function rcAgreger(b) {
  const M = RC.Mall.filter(function(m){ return rcDans(m, b) && rcPasse(m); });
  const T = rcVide(); M.forEach(function(m){ rcAjout(T, m); });
  const U = rcNonImputes(b);
  T.coutMissions = T.cout; T.nonImp = 0;
  U.forEach(function(u){ T.sal += u.sal; T.veh += u.veh; T.ene += u.ene; T.frais += u.frais; T.cout += u.cout; T.nonImp += u.cout; });
  rcFin(T);
  const S = function(fn){ const o = {}; M.forEach(function(m){ o[fn(m)] = 1; }); return Object.keys(o).length; };
  T.nbClients = S(function(m){ return m.client; }); T.nbSocs = S(function(m){ return m.soc; }); T.nbCh = S(function(m){ return m.chId; }); T.nbVeh = (function(){ const o = {}; M.forEach(function(m){ if (m.vehId) o[m.vehId] = 1; }); return Object.keys(o).length; })();
  T.heures = rcHeures(b);
  T.jours = Math.max(1, rcJours(b.du, b.au < rcAuj() ? b.au : (b.du <= rcAuj() ? rcAuj() : b.au)));
  const fg = rgNum((RC.d.regles || {}).fraisGeneraux);
  T.fg = (fg && !rcFiltresMissionSeuls() && !RC.f.ch && !RC.f.veh && !RC.f.type && !RC.f.moto) ? Object.keys(RC.E).reduce(function(s, m){ return s + fg * rcFracMois(m, b); }, 0) : 0;
  T.margeNette = T.fg ? T.marge - T.fg : null;
  return { M: M, T: T, U: U, b: b };
}
function rcHeures(b, chId, vehId) {
  const f = RC.f; let h = 0;
  RC.d.pts.forEach(function(p){
    if (!p.date || p.date < b.du || p.date > b.au) return;
    const ch = RC.chId[p.chauffeurId]; if (!ch) return;
    if (chId && p.chauffeurId !== chId) return;
    if (!chId && f.ch && p.chauffeurId !== f.ch) return;
    if (f.soc && rcChSoc(ch) !== f.soc) return;
    if (vehId || f.veh) { const v = rgVehDePointage(p, RC.d); if (!v || v._id !== (vehId || f.veh)) return; }
    h += p.heures != null ? rgNum(p.heures) : (heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes) || 0);
  });
  return h;
}
function rcGrouper(M, cle, lib) {
  const G = {};
  M.forEach(function(m){ const k = cle(m); const g = G[k] || (G[k] = Object.assign(rcVide(), { k: k, lib: lib(m), ms: [] })); rcAjout(g, m); g.ms.push(m); });
  return Object.keys(G).map(function(k){ return rcFin(G[k]); }).sort(function(a, b){ return b.ht - a.ht; });
}

// ── Interface ───────────────────────────────────────────────────────────────
window.rcOuvrir = async function(onglet) {
  const ctx = rcContexte();
  if (!ctx) { showToast('Accès réservé à l\'administrateur ou au gérant (option Rapports)', true); return; }
  RC.ctx = ctx; RC.onglet = onglet || RC.onglet || 'bord';
  if (!RC.ref) RC.ref = rcAuj();
  if (ctx.mode === 'gerant') RC.f.soc = '';
  const old = document.getElementById('rc-ov'); if (old) old.remove();
  const ov = document.createElement('div'); ov.id = 'rc-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:330;display:flex;align-items:center;justify-content:center;padding:16px';
  const ong = [['bord', '📊 Tableau de bord'], ['societes', '🏢 Sociétés'], ['clients', '👥 Clients'], ['prestations', '🧭 Prestations'], ['chauffeurs', '👤 Chauffeurs'], ['vehicules', '🚐 Véhicules'], ['evolution', '📈 Évolution & comparaison'], ['factures', '🧾 Factures'], ['creances', '⏰ Impayés'], ['analyses', '🔎 Sous-traitance, sources, motorisations'], ['missions', '📋 Missions'], ['controles', '⚠️ Contrôles']];
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:1180px;max-width:100%;min-width:0;max-height:94vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;flex-direction:column;gap:8px">'
    +   '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="font-size:16px;font-weight:800">📈 Rapport CA' + (ctx.mode === 'gerant' ? ' — ' + E(ctx.soc) : '') + '</div><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'rc-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    +   '<div id="rc-onglets" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px">' + ong.map(function(o){ return '<button class="btn btn-' + (o[0] === RC.onglet ? 's' : 'ghost') + ' btn-sm" data-o="' + o[0] + '" onclick="rcOnglet(\'' + o[0] + '\')" style="white-space:nowrap">' + o[1] + '</button>'; }).join('') + '</div>'
    +   '<div id="rc-periode" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"></div>'
    +   '<details id="rc-filtres-box"' + (window.innerWidth > 760 ? ' open' : '') + '><summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--muted)" id="rc-filtres-tit">🔎 Filtres</summary><div id="rc-filtres" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"></div></details>'
    + '</div>'
    + '<div id="rc-corps" style="padding:14px 16px;overflow:auto;min-width:0;flex:1 1 auto">Chargement…</div>'
    + '<div style="padding:10px 16px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" onclick="rcExporter(\'compta\')">📒 Export comptabilité</button><button class="btn btn-ghost btn-sm" onclick="rcExporter(\'csv\')"><i class="fas fa-file-csv"></i> CSV</button><button class="btn btn-ghost btn-sm" onclick="rcExporter(\'pdf\')"><i class="fas fa-file-pdf"></i> PDF</button><button class="btn btn-p btn-sm" onclick="rcExporter(\'xlsx\')"><i class="fas fa-file-excel"></i> Excel</button></div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  await rcRecharger();
};
window.rcOnglet = function(o) {
  RC.onglet = o;
  document.querySelectorAll('#rc-onglets button').forEach(function(b){ b.className = 'btn btn-' + (b.dataset.o === o ? 's' : 'ghost') + ' btn-sm'; if (b.dataset.o === o) try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} });
  rcDessiner();
};
async function rcRecharger() {
  const box = document.getElementById('rc-corps'); if (box) box.innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted)">Chargement…</div>';
  try { await rcCharger(); } catch (e) { console.warn('Rapport CA', e); if (box) box.innerHTML = '<div style="padding:24px;text-align:center;color:#dc2626">Chargement impossible — vérifiez la connexion.</div>'; return; }
  rcPeriodeHtml(); rcFiltresHtml(); rcDessiner();
}
function rcSel(id, val, opts, onch, w) { return '<select ' + (id ? 'id="' + id + '" ' : '') + 'onchange="' + onch + '" style="' + RG_IN + (w ? ';max-width:' + w + 'px' : '') + '">' + opts.map(function(o){ return '<option value="' + E(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select>'; }
function rcPeriodeHtml() {
  const el = document.getElementById('rc-periode'); if (!el) return;
  const an = new Date().getFullYear(), per = RC.per;
  let champ = '';
  if (per === 'jour' || per === 'semaine') champ = '<input type="date" value="' + RC.ref + '" onchange="rcPeriode(\'ref\',this.value)" style="' + RG_IN + '">';
  else if (per === 'mois') champ = '<input type="month" value="' + RC.ref.slice(0, 7) + '" onchange="rcPeriode(\'ref\',this.value+\'-01\')" style="' + RG_IN + '">';
  else if (per === 'trimestre') { const L = []; for (let y = an; y >= an - 3; y--) for (let q = 4; q >= 1; q--) { const s = y + '-' + rgP2((q - 1) * 3 + 1) + '-01'; if (s <= rcAuj()) L.push([s, 'T' + q + ' ' + y]); } champ = rcSel('', rcBornes('trimestre', RC.ref).du, L, 'rcPeriode(\'ref\',this.value)'); }
  else if (per === 'annee') { const L = []; for (let y = an; y >= an - 5; y--) L.push([y + '-06-15', 'Année ' + y]); champ = rcSel('', RC.ref.slice(0, 4) + '-06-15', L, 'rcPeriode(\'ref\',this.value)'); }
  else champ = '<input type="date" value="' + (RC.du || RC.ref) + '" onchange="rcPeriode(\'du\',this.value)" style="' + RG_IN + '"> <span style="font-size:12px">→</span> <input type="date" value="' + (RC.au || RC.ref) + '" onchange="rcPeriode(\'au\',this.value)" style="' + RG_IN + '">';
  el.innerHTML = rcSel('', per, [['jour', 'Jour'], ['semaine', 'Semaine'], ['mois', 'Mois'], ['trimestre', 'Trimestre'], ['annee', 'Année'], ['perso', 'Période personnalisée']], 'rcPeriode(\'per\',this.value)')
    + (per !== 'perso' ? '<button class="btn btn-ghost btn-sm" onclick="rcDecaler(-1)" aria-label="Période précédente">◀</button>' : '') + champ + (per !== 'perso' ? '<button class="btn btn-ghost btn-sm" onclick="rcDecaler(1)" aria-label="Période suivante">▶</button>' : '')
    + '<span style="font-size:12px;color:var(--muted);margin-left:4px">comparer à</span>' + rcSel('', RC.cmp, [['prec', 'la période précédente'], ['n1', 'la même période N-1'], ['perso', 'une période choisie']], 'rcPeriode(\'cmp\',this.value)')
    + (RC.cmp === 'perso' ? '<input type="date" value="' + (RC.cmpDu || '') + '" onchange="rcPeriode(\'cmpDu\',this.value)" style="' + RG_IN + '"> <span style="font-size:12px">→</span> <input type="date" value="' + (RC.cmpAu || '') + '" onchange="rcPeriode(\'cmpAu\',this.value)" style="' + RG_IN + '">' : '');
}
window.rcPeriode = async function(k, v) {
  if (k === 'per') { if (v === 'perso') { const b = rcBornes(RC.per, RC.ref, RC.du, RC.au); RC.du = b.du; RC.au = b.au; } RC.per = v; }
  else if (k === 'ref') { if (v) RC.ref = v; }
  else RC[k] = v;
  if (k === 'cmp' && v === 'perso' && (!RC.cmpDu || !RC.cmpAu)) { const p = rcPrec(RC.per, rcBornes(RC.per, RC.ref, RC.du, RC.au)); RC.cmpDu = p.du; RC.cmpAu = p.au; }
  await rcRecharger();
};
window.rcDecaler = async function(s) {
  const b = rcBornes(RC.per, RC.ref);
  if (s < 0) RC.ref = rcPrec(RC.per, b).du;
  else RC.ref = rcAdd(b.au, 1);
  await rcRecharger();
};
function rcFiltresHtml() {
  const el = document.getElementById('rc-filtres'); if (!el) return;
  const f = RC.f, M = RC.Mall.filter(function(m){ return rcDans(m, RC.b); });
  const uniq = function(fn, lib){ const o = {}; M.forEach(function(m){ const k = fn(m); if (k != null && k !== '') o[k] = lib(m); }); return Object.keys(o).map(function(k){ return [k, o[k]]; }).sort(function(a, b){ return String(a[1]).localeCompare(String(b[1]), 'fr'); }); };
  const socs = RC.ctx.mode === 'admin' ? uniq(function(m){ return m.soc; }, function(m){ return m.soc; }) : [];
  if (f.soc && !socs.some(function(s){ return s[0] === f.soc; })) socs.push([f.soc, f.soc]);
  const add = function(L, k, l){ if (k && !L.some(function(x){ return x[0] === k; })) L.push([k, l || k]); return L; };
  const vehs = RC.d.veh.map(function(v){ return [v._id, rgVehNom(v)]; });
  const motos = uniq(function(m){ return m.moto || 'nc'; }, function(m){ return m.moto ? rgMotoNom(m.moto) : 'Non renseignée'; });
  el.innerHTML = (RC.ctx.mode === 'admin' ? rcSel('', f.soc, [['', 'Toutes les sociétés']].concat(socs), 'rcFiltre(\'soc\',this.value)', 190) : '')
    + rcSel('', f.client, [['', 'Tous les clients']].concat(add(uniq(function(m){ return m.client; }, function(m){ return m.client; }), f.client)), 'rcFiltre(\'client\',this.value)', 190)
    + rcSel('', f.ch, [['', 'Tous les chauffeurs']].concat(add(uniq(function(m){ return m.chId; }, function(m){ return m.chNom; }), f.ch, (RC.chId[f.ch] && rgNomCh(RC.chId[f.ch])) || f.ch.replace(/^x:/, ''))), 'rcFiltre(\'ch\',this.value)', 180)
    + rcSel('', f.veh, [['', 'Tous les véhicules']].concat(vehs), 'rcFiltre(\'veh\',this.value)', 180)
    + rcSel('', f.type, [['', 'Tous types de véhicule']].concat(Object.keys(RC_TYPES).map(function(k){ return [k, RC_TYPES[k]]; })), 'rcFiltre(\'type\',this.value)')
    + rcSel('', f.moto, [['', 'Toutes motorisations']].concat(add(motos, f.moto)), 'rcFiltre(\'moto\',this.value)')
    + rcSel('', f.presta, [['', 'Toutes prestations']].concat(Object.keys(RC_PRESTA).map(function(k){ return [k, RC_PRESTA[k]]; })), 'rcFiltre(\'presta\',this.value)')
    + rcSel('', f.source, [['', 'Toutes sources']].concat(Object.keys(RC_SOURCE).map(function(k){ return [k, RC_SOURCE[k]]; })), 'rcFiltre(\'source\',this.value)')
    + rcSel('', f.paie, [['', 'Tous statuts de paiement']].concat(Object.keys(RC_PAIE).map(function(k){ return [k, RC_PAIE[k]]; })), 'rcFiltre(\'paie\',this.value)')
    + '<button class="btn btn-ghost btn-sm" onclick="rcFiltre(\'*\')">✕ Réinitialiser</button>';
  const n = Object.keys(f).filter(function(k){ return f[k]; }).length;
  const t = document.getElementById('rc-filtres-tit'); if (t) t.textContent = '🔎 Filtres' + (n ? ' (' + n + ' actif' + (n > 1 ? 's' : '') + ')' : '');
}
window.rcFiltre = function(k, v) {
  if (k === '*') Object.keys(RC.f).forEach(function(x){ RC.f[x] = ''; }); else RC.f[k] = v;
  rcFiltresHtml(); rcDessiner();
};
function rcVoir(k, v, onglet) { RC.f[k] = v; rcFiltresHtml(); rcOnglet(onglet); }
function rcLibFiltres() {
  const f = RC.f, L = [];
  if (f.soc) L.push(f.soc); if (f.client) L.push(f.client); if (f.ch) L.push((RC.chId[f.ch] && rgNomCh(RC.chId[f.ch])) || f.ch.replace(/^x:/, ''));
  if (f.veh) { const v = RC.d.veh.find(function(x){ return x._id === f.veh; }); L.push(v ? rgVehNom(v) : f.veh); }
  if (f.type) L.push(RC_TYPES[f.type]); if (f.moto) L.push(f.moto === 'nc' ? 'motorisation non renseignée' : rgMotoNom(f.moto)); if (f.presta) L.push(RC_PRESTA[f.presta]); if (f.source) L.push(RC_SOURCE[f.source]); if (f.paie) L.push(RC_PAIE[f.paie]);
  return L.join(' · ');
}
function rcEntete() { const lf = rcLibFiltres(); return '<div style="font-size:13px;color:var(--muted);margin-bottom:8px">' + E(rcLib(RC.b, RC.per)) + (lf ? ' · ' + E(lf) : '') + ' · montants HT sauf mention TTC</div>'; }
function rcDessiner() {
  const box = document.getElementById('rc-corps'); if (!box || !RC.d) return;
  RC.reg = [];
  RC.A = rcAgreger(RC.b);
  let h = RC.refus ? '<div style="background:rgba(220,38,38,.1);border:1px solid rgba(220,38,38,.4);border-radius:10px;padding:10px;margin-bottom:10px;font-size:12px">⚠️ Une partie des données (coûts, suivi des factures) est refusée par le serveur : publiez les nouvelles règles Firebase (fichier fourni).</div>' : '';
  const o = RC.onglet;
  try {
    if (o === 'bord') h += rcVueBord();
    else if (o === 'societes') h += rcVueSocietes();
    else if (o === 'clients') h += rcVueClients();
    else if (o === 'prestations') h += rcVuePrestations();
    else if (o === 'chauffeurs') h += rcVueChauffeurs();
    else if (o === 'vehicules') h += rcVueVehicules();
    else if (o === 'evolution') h += rcVueEvolution();
    else if (o === 'factures') h += rcVueFactures();
    else if (o === 'creances') h += rcVueCreances();
    else if (o === 'analyses') h += rcVueAnalyses();
    else if (o === 'missions') h += rcVueMissions();
    else if (o === 'controles') h += rcVueControles();
  } catch (e) { console.warn('Rapport CA', e); h += '<div style="color:#dc2626">Erreur d\'affichage : ' + E(String(e && e.message || e)) + '</div>'; }
  box.innerHTML = h;
}

// ── Graphiques (SVG, sans bibliothèque) ─────────────────────────────────────
function rcAxe(v) { return v >= 10000 ? Math.round(v / 1000) + 'k' : (v >= 1000 ? (Math.round(v / 100) / 10).toString().replace('.', ',') + 'k' : String(Math.round(v))); }
function rcSvgBarres(labels, s1, s2, n1, n2) {
  const W = 640, H = 190, pad = 26, n = labels.length, max = Math.max.apply(null, s1.concat(s2 || []).concat([1]));
  const bw = (W - pad) / n, b1 = s2 ? bw * 0.38 : bw * 0.62;
  let g = '';
  for (let i = 0; i <= 4; i++) { const y = 10 + (H - 40) * i / 4; g += '<line x1="' + pad + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="currentColor" stroke-opacity=".12"/><text x="' + (pad - 3) + '" y="' + (y + 3) + '" font-size="8" text-anchor="end" fill="currentColor" fill-opacity=".55">' + rcAxe(max * (1 - i / 4)) + '</text>'; }
  labels.forEach(function(l, i){
    const x = pad + i * bw + bw * 0.1, h1 = (H - 40) * s1[i] / max;
    if (s2) { const h2 = (H - 40) * s2[i] / max; g += '<rect x="' + x + '" y="' + (H - 30 - h2) + '" width="' + b1 + '" height="' + h2 + '" fill="#94a3b8" rx="2"><title>' + E(n2 + ' : ' + rgEur0(s2[i])) + '</title></rect>'; }
    g += '<rect x="' + (s2 ? x + b1 + 2 : x) + '" y="' + (H - 30 - h1) + '" width="' + b1 + '" height="' + h1 + '" fill="#3b82f6" rx="2"><title>' + E(l + ' — ' + n1 + ' : ' + rgEur0(s1[i])) + '</title></rect>';
    g += '<text x="' + (pad + i * bw + bw / 2) + '" y="' + (H - 16) + '" font-size="9" text-anchor="middle" fill="currentColor" fill-opacity=".7">' + E(l) + '</text>';
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:860px;height:auto;display:block;margin:0 auto;color:var(--white)" role="img" aria-label="Évolution du CA">' + g + '</svg>'
    + '<div style="font-size:11px;color:var(--muted)"><span style="color:#3b82f6">■</span> ' + E(n1) + (s2 ? ' &nbsp; <span style="color:#94a3b8">■</span> ' + E(n2) : '') + '</div>';
}
function rcBarresH(L, val, lib) {
  const max = Math.max.apply(null, L.map(val).concat([1]));
  return L.map(function(x){ return '<div style="display:grid;grid-template-columns:96px minmax(0,1fr) 78px;gap:6px;align-items:center;margin:4px 0;font-size:11.5px"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + E(lib(x)) + '</div><div style="height:9px;border-radius:4px;background:#3b82f6;width:' + Math.max(1, val(x) / max * 100) + '%"></div><div style="text-align:right">' + rgEur0(val(x)) + '</div></div>'; }).join('');
}
function rcSerieMois(fin, nb, decalAns) {
  const mois = []; const d = rcD(fin.slice(0, 7) + '-15');
  for (let i = nb - 1; i >= 0; i--) { const x = new Date(d.getFullYear() - (decalAns || 0), d.getMonth() - i, 15); mois.push(rgIso(x).slice(0, 7)); }
  const o = {}; mois.forEach(function(m){ o[m] = 0; });
  RC.Mall.forEach(function(m){ if (o[m.mois] != null && rcPasse(m)) o[m.mois] += m.ht; });
  return { mois: mois, v: mois.map(function(m){ return o[m]; }) };
}

// ── Vues ───────────────────────────────────────────────────────────────────
function rcVueBord() {
  const A = RC.A, T = A.T, Ap = rcAgreger(RC.bp), P = Ap.T;
  const an = RC.b.au.slice(0, 4), ytdFin = RC.b.au < rcAuj() ? RC.b.au : rcAuj();
  const ytd = RC.Mall.filter(function(m){ return m.j >= an + '-01-01' && m.j <= ytdFin && rcPasse(m); }).reduce(function(s, m){ return s + m.ht; }, 0);
  const moisCourant = RC.Mall.filter(function(m){ return m.mois === rcAuj().slice(0, 7) && rcPasse(m); }).reduce(function(s, m){ return s + m.ht; }, 0);
  const aFact = A.M.filter(function(m){ return m.paie === 'afacturer'; }).reduce(function(s, m){ return s + m.ttc; }, 0);
  const cmpLib = RC.cmp === 'n1' ? 'vs N-1' : (RC.cmp === 'perso' ? 'vs période choisie' : 'vs période préc.');
  const ev = rcSerieMois(RC.b.au, 12, 0), ev1 = rcSerieMois(RC.b.au, 12, 1);
  const top = function(L, n, act){ return L.slice(0, 5).map(function(g, i){ return rgTr([(i + 1) + '. ' + E(g.lib), String(g.n), rgEur0(g.ht), '<span style="color:' + rgColMarge(g.marge) + '">' + rgPct(g.pct) + '</span>'], act ? rcAct(act(g)) : ''); }); };
  const cols = ['', 'Prest.', 'CA HT', 'Marge'];
  const gCl = rcGrouper(A.M, function(m){ return m.client; }, function(m){ return m.client; });
  const gCh = rcGrouper(A.M, function(m){ return m.chId; }, function(m){ return m.chNom; });
  const gVe = rcGrouper(A.M.filter(function(m){ return m.vehId; }), function(m){ return m.vehId; }, function(m){ return rgVehNom(m.v); });
  const gSo = rcGrouper(A.M, function(m){ return m.soc; }, function(m){ return m.soc; });
  return rcEntete()
    + rcTitre('💶 Chiffre d\'affaires')
    + rgGrille([rgKpi('CA de la période', rgEur0(T.ht), rcDelta(T.ht, P.ht) + ' ' + cmpLib, '#3b82f6'), rgKpi('CA TTC', rgEur0(T.ttc), 'TVA ' + rgEur0(T.tva)), rgKpi('CA du mois en cours', rgEur0(moisCourant), rgMoisLabel(rcAuj().slice(0, 7))), rgKpi('CA de l\'année ' + an, rgEur0(ytd), 'au ' + rcFr(ytdFin)), rgKpi('Prestations', String(T.n), rcDeltaN(T.n, P.n) + ' ' + cmpLib), rgKpi('Panier moyen', rgEur0(T.panier), 'HT par prestation')])
    + rcTitre('🧾 Facturation et encaissement (TTC)')
    + rgGrille([rgKpi('Réalisé', rgEur0(T.ttc)), rgKpi('Facturé', rgEur0(T.fact), T.ttc ? rgPct(T.fact / T.ttc * 100) + ' du réalisé' : ''), rgKpi('Encaissé', rgEur0(T.enc), '', '#16a34a'), rgKpi('Reste à encaisser', rgEur0(T.reste), '', T.reste > 0 ? '#d97706' : ''), rgKpi('À facturer', rgEur0(aFact), 'réalisé non facturé', aFact > 0 ? '#d97706' : '')])
    + rcTitre('📉 Coûts et marge (HT)')
    + rgGrille([rgKpi('Coût total', rgEur0(T.cout), rcDelta(T.cout, P.cout, true) + ' ' + cmpLib), rgKpi('Chauffeurs / sous-traitance', rgEur0(T.sal)), rgKpi('Véhicules + énergie', rgEur0(T.veh + T.ene)), rgKpi('Frais (péages, autres)', rgEur0(T.frais)), rgKpi('Marge brute', rgEur0(T.marge), rgPct(T.pct) + ' · ' + rcDelta(T.marge, P.marge), rgColMarge(T.marge))].concat(T.margeNette != null ? [rgKpi('Marge nette', rgEur0(T.margeNette), 'après ' + rgEur0(T.fg) + ' de frais généraux', rgColMarge(T.margeNette))] : []))
    + rcTitre('📌 Activité')
    + rgGrille([rgKpi('Clients', String(T.nbClients), 'CA moyen ' + rgEur0(T.nbClients ? T.ht / T.nbClients : 0)), rgKpi('Sociétés', String(T.nbSocs)), rgKpi('Chauffeurs', String(T.nbCh), 'CA moyen ' + rgEur0(T.nbCh ? T.ht / T.nbCh : 0)), rgKpi('Véhicules', String(T.nbVeh), 'CA moyen ' + rgEur0(T.nbVeh ? A.M.filter(function(m){ return m.vehId; }).reduce(function(s, m){ return s + m.ht; }, 0) / T.nbVeh : 0)), rgKpi('CA moyen / jour', rgEur0(T.ht / T.jours), T.jours + ' jour(s)'), rgKpi('CA / heure travaillée', T.heures ? rgEur0(T.ht / T.heures) : '—', T.heures ? rgH(T.heures) + ' pointées' : 'pas de pointage')])
    + rcCarte('📈 Évolution du CA HT — 12 mois', rcSvgBarres(ev.mois.map(function(m){ return rcD(m + '-15').toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''); }), ev.v, ev1.v, 'CA HT', 'Même mois N-1'))
    + rcDeux(rcCarte('🏆 Top 5 clients', rgTable(cols, top(gCl, 5, function(g){ return function(){ rcVoir('client', g.k, 'missions'); }; }))), rcCarte('🏆 Top 5 chauffeurs', rgTable(cols, top(gCh, 5, function(g){ return function(){ rcVoir('ch', g.k, 'missions'); }; }))))
    + rcDeux(rcCarte('🏆 Top 5 véhicules', rgTable(cols, top(gVe, 5, function(g){ return function(){ rcVoir('veh', g.k, 'missions'); }; }))), rcCarte('🏆 Top 5 sociétés', rgTable(cols, top(gSo, 5, function(g){ return function(){ rcVoir('soc', g.k, 'clients'); }; }))))
    + (T.nonImp > 0.5 ? '<div style="font-size:11px;color:var(--muted);margin-top:8px">Coût total : dont ' + rgEur0(T.nonImp) + ' non rattachés à une mission (véhicule non utilisé, heures sans course…).</div>' : '')
    + '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" onclick="rcOnglet(\'controles\')">⚠️ ' + rcControles().length + ' contrôle(s) à voir</button>' + (RC.ctx.mode === 'admin' || RC.ctx.mode === 'gerant' ? '<button class="btn btn-ghost btn-sm" onclick="rcFraisGeneraux()">⚙️ Frais généraux (marge nette)</button>' : '') + '</div>';
}
function rcLigneTab(g, extra) { return [g.n, rgEur0(g.ht), rgEur0(g.tva), rgEur0(g.ttc), rgEur0(g.fact), rgEur0(g.enc), '<span style="color:' + (g.reste > 0.5 ? '#d97706' : 'inherit') + '">' + rgEur0(g.reste) + '</span>'].concat(extra || []); }
function rcVueSocietes() {
  const A = RC.A, G = rcGrouper(A.M, function(m){ return m.soc; }, function(m){ return m.soc; });
  A.U.forEach(function(u){ let g = G.find(function(x){ return x.k === u.soc; }); if (!g) { g = rcFin(Object.assign(rcVide(), { k: u.soc, lib: u.soc, ms: [] })); G.push(g); } g.sal += u.sal; g.veh += u.veh; g.ene += u.ene; g.frais += u.frais; g.cout += u.cout; rcFin(g); });
  return rcEntete() + '<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Société qui a réalisé la prestation (MOBILEA ou sous-traitant). Touchez une société pour voir ses clients.</div>'
    + rgTable(['Société', 'Prest.', 'CA HT', 'TVA', 'CA TTC', 'Facturé TTC', 'Encaissé TTC', 'Reste TTC', 'Coût chauffeurs', 'Coût véhicules', 'Frais', 'Coût total', 'Marge', 'Marge %'],
      G.map(function(g){ return rgTr(['<b>' + E(g.lib) + '</b>'].concat(rcLigneTab(g, [rgEur0(g.sal), rgEur0(g.veh + g.ene), rgEur0(g.frais), rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct)])), rcAct(function(){ rcVoir('soc', g.k, 'clients'); })); }));
}
function rcDelaiMoyen(client) {
  const L = Object.keys(RC.F).map(function(k){ return RC.F[k]; }).filter(function(f){ return f.client === client && f.statut === 'payee' && f.payeLe && f.date; });
  if (!L.length) return null;
  return L.reduce(function(s, f){ return s + Math.max(0, rcJours(f.date, f.payeLe) - 1); }, 0) / L.length;
}
function rcVueClients() {
  const G = rcGrouper(RC.A.M, function(m){ return m.client; }, function(m){ return m.client; });
  return rcEntete() + '<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Classés du plus gros CA au plus petit. Touchez un client pour voir ses missions.</div>'
    + rgTable(['Client', 'Prest.', 'CA HT', 'CA TTC', 'Facturé TTC', 'Encaissé TTC', 'Reste TTC', 'Coût', 'Marge', 'Marge %', 'Délai de paiement'],
      G.map(function(g){ const dl = rcDelaiMoyen(g.k); return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur0(g.ht), rgEur0(g.ttc), rgEur0(g.fact), rgEur0(g.enc), '<span style="color:' + (g.reste > 0.5 ? '#d97706' : 'inherit') + '">' + rgEur0(g.reste) + '</span>', rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct), dl == null ? '—' : Math.round(dl) + ' j'], rcAct(function(){ rcVoir('client', g.k, 'missions'); })); }));
}
function rcVuePrestations() {
  const G = rcGrouper(RC.A.M, function(m){ return m.presta; }, function(m){ return RC_PRESTA[m.presta]; });
  return rcEntete() + '<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Type déduit automatiquement des adresses (aéroport, gare, Disney…), du vol et du type de course (mise à disposition).</div>'
    + rgTable(['Prestation', 'Nombre', 'CA HT', 'Part du CA', 'Panier moyen', 'Coût', 'Marge', 'Marge %'],
      G.map(function(g){ return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur0(g.ht), rgPct(RC.A.T.ht ? g.ht / RC.A.T.ht * 100 : null), rgEur0(g.panier), rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct)], rcAct(function(){ rcVoir('presta', g.k, 'missions'); })); }))
    + '<div style="margin-top:12px">' + rcCarte('Répartition du CA', rcBarresH(G, function(g){ return g.ht; }, function(g){ return g.lib.replace(/^\S+\s/, ''); })) + '</div>';
}
function rcVueChauffeurs() {
  const A = RC.A, G = rcGrouper(A.M, function(m){ return m.chId; }, function(m){ return m.chNom; });
  A.U.filter(function(u){ return u.k === 'ch'; }).forEach(function(u){ let g = G.find(function(x){ return x.k === u.id; }); if (!g) { g = rcFin(Object.assign(rcVide(), { k: u.id, lib: u.nom, ms: [] })); G.push(g); } g.sal += u.sal; g.veh += u.veh; g.ene += u.ene; g.frais += u.frais; g.cout += u.cout; rcFin(g); });
  return rcEntete() + '<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Coûts issus de « Gestion, paie & rentabilité » (salaire + charges, véhicule, frais) ; sous-traitant = prix chauffeur. Touchez un chauffeur pour ses missions.</div>'
    + rgTable(['Chauffeur', 'Type', 'Missions', 'CA HT', 'CA / mission', 'Heures', 'CA / heure', 'Coût salarial', 'Frais', 'Coût véhicule', 'Coût total', 'Marge', 'Marge %'],
      G.map(function(g){ const ch = RC.chId[g.k]; const h = ch ? rcHeures(RC.b, g.k) : 0; const st = g.ms.length ? g.ms[0].st : false; return rgTr(['<b>' + E(g.lib) + '</b>', st ? 'sous-traitant' : 'interne', g.n, rgEur0(g.ht), rgEur0(g.panier), h ? rgH(h) : '—', h ? rgEur0(g.ht / h) : '—', rgEur0(g.sal), rgEur0(g.frais), rgEur0(g.veh + g.ene), rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct)], rcAct(function(){ rcVoir('ch', g.k, 'missions'); })); }));
}
// Coûts d'un véhicule sur la période : coûts mensuels × part de son CA du mois
// réalisée dans la période (ou part des jours s'il n'a pas roulé).
function rcCoutsVehicule(id, b, caParMois) {
  const o = { leasing: 0, assurance: 0, entretien: 0, autresFixes: 0, ene: 0, frais: 0, chSal: 0, tot: 0 };
  Object.keys(RC.E).forEach(function(m){
    const W = RC.E[m].veh[id]; if (!W) return;
    const fr = W.ca > 0 ? (caParMois[m] || 0) / W.ca : (rcFracMois(m, b) && !(caParMois[m]) ? rcFracMois(m, b) : 0);
    if (!fr) return;
    const dt = W.detail || {};
    o.leasing += rgNum(dt.leasing) * fr; o.assurance += rgNum(dt.assurance) * fr; o.entretien += rgNum(dt.entretien) * fr; o.autresFixes += (rgNum(dt.assistance) + rgNum(dt.autresFixes)) * fr;
    o.ene += W.ene * fr; o.frais += (W.peage + W.autres) * fr; o.chSal += W.chSal * fr; o.tot += W.tot * fr;
  });
  return o;
}
function rcVueVehicules() {
  const A = RC.A, f = RC.f;
  const vehs = RC.d.veh.filter(function(v){ return (!f.veh || v._id === f.veh) && (!f.type || rcTypeVeh(v, {}) === f.type) && (!f.moto || (v.motorisation || 'nc') === f.moto) && (!f.soc || rgSocDe(v, 'societe') === f.soc || RC.ctx.mode === 'gerant'); });
  const lignes = [];
  vehs.forEach(function(v){
    const ms = A.M.filter(function(m){ return m.vehId === v._id; });
    const caM = {}; ms.forEach(function(m){ caM[m.mois] = (caM[m.mois] || 0) + ht(m.ttc); });
    const cs = rcFiltresMissionSeuls() || f.ch ? null : rcCoutsVehicule(v._id, RC.b, caM);
    if (!ms.length && (!cs || cs.tot < 0.5)) return;
    const g = rcFin(ms.reduce(rcAjout, rcVide()));
    const tot = cs ? cs.tot : g.cout, marge = g.ht - tot;
    const h = rcHeures(RC.b, null, v._id);
    const chs = {}; ms.forEach(function(m){ chs[m.chNom] = (chs[m.chNom] || 0) + 1; });
    const chAtt = (v.chauffeur || '').trim() || Object.keys(chs).sort(function(a, b){ return chs[b] - chs[a]; })[0] || '—';
    lignes.push({ v: v, ms: ms, g: g, cs: cs, tot: tot, marge: marge, h: h, chAtt: chAtt });
  });
  lignes.sort(function(a, b){ return b.g.ht - a.g.ht; });
  const sans = A.M.filter(function(m){ return !m.vehId; });
  return rcEntete() + '<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Coûts mensuels du véhicule (module Gestion) imputés à la période. Comparez diesel / électrique avec le filtre « motorisation » ou l\'onglet Analyses.</div>'
    + rgTable(['Immat.', 'Modèle', 'Type', 'Motorisation', 'Chauffeur', 'Missions', 'CA HT', 'CA / mission', 'CA / heure', 'CA / km', 'Leasing', 'Assurance', 'Entretien', 'Carburant / recharge', 'Autres frais', 'Salaire chauffeur', 'Coût total', 'Marge'],
      lignes.map(function(x){ const v = x.v, cs = x.cs || {}; return rgTr(['<b>' + E(v.immat || '—') + '</b>', E([v.marque, v.modele].filter(Boolean).join(' ') || '—'), RC_TYPES[rcTypeVeh(v, {})], E(v.motorisation ? rgMotoNom(v.motorisation) : '—'), E(x.chAtt), x.g.n, rgEur0(x.g.ht), rgEur0(x.g.panier), x.h ? rgEur0(x.g.ht / x.h) : '—', x.g.km ? rgEur(x.g.ht / x.g.km) : '—', rgEur0(cs.leasing), rgEur0(cs.assurance), rgEur0(cs.entretien), rgEur0(cs.ene), rgEur0((cs.frais || 0) + (cs.autresFixes || 0)), rgEur0(cs.chSal), rgEur0(x.tot), '<b style="color:' + rgColMarge(x.marge) + '">' + rgEur0(x.marge) + '</b>'], rcAct(function(){ rcVoir('veh', v._id, 'missions'); })); }))
    + (sans.length ? '<div style="font-size:12px;color:var(--muted);margin-top:8px">+ ' + sans.length + ' mission(s) sans véhicule identifié (immatriculation non saisie) : ' + rgEur0(sans.reduce(function(s, m){ return s + m.ht; }, 0)) + ' HT.</div>' : '')
    + (rcFiltresMissionSeuls() || f.ch ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">Avec un filtre client / chauffeur / prestation / source / paiement, le coût affiché est la part imputée aux missions filtrées.</div>' : '');
}
function rcVueEvolution() {
  const A = RC.A, T = A.T, Ap = rcAgreger(RC.bp), P = Ap.T, An = rcAgreger(RC.bn), N = An.T;
  const ev = rcSerieMois(RC.b.au, 12, 0), ev1 = rcSerieMois(RC.b.au, 12, 1);
  const lignesCmp = [['CA HT', T.ht, P.ht, N.ht], ['CA TTC', T.ttc, P.ttc, N.ttc], ['Facturé TTC', T.fact, P.fact, N.fact], ['Encaissé TTC', T.enc, P.enc, N.enc], ['Coût total', T.cout, P.cout, N.cout, true], ['Marge brute', T.marge, P.marge, N.marge], ['Panier moyen', T.panier, P.panier, N.panier]];
  const jours = [0, 0, 0, 0, 0, 0, 0], nbJ = [0, 0, 0, 0, 0, 0, 0], occ = [0, 0, 0, 0, 0, 0, 0];
  A.M.forEach(function(m){ const i = (rcD(m.j).getDay() + 6) % 7; jours[i] += m.ht; nbJ[i]++; });
  for (let d = RC.b.du; d <= RC.b.au && d <= rcAuj(); d = rcAdd(d, 1)) occ[(rcD(d).getDay() + 6) % 7]++;
  const tabMois = ev.mois.map(function(m, i){ return rgTr([E(rgMoisLabel(m)), rgEur0(ev.v[i]), i ? rcDelta(ev.v[i], ev.v[i - 1]) : '—', rgEur0(ev1.v[i]), rcDelta(ev.v[i], ev1.v[i])], rcAct(function(){ RC.per = 'mois'; RC.ref = m + '-01'; rcRecharger(); })); }).reverse();
  return rcEntete()
    + rcTitre('⚖️ Comparaison des périodes')
    + rgTable(['Indicateur', E(rcLib(RC.b, RC.per)), E(rcLib(RC.bp, RC.cmp === 'perso' ? 'perso' : RC.per)), 'Écart', 'Même période N-1', 'Écart N-1'],
      lignesCmp.map(function(l){ return rgTr(['<b>' + l[0] + '</b>', rgEur0(l[1]), rgEur0(l[2]), rcDelta(l[1], l[2], l[4]), rgEur0(l[3]), rcDelta(l[1], l[3], l[4])]); })
        .concat([rgTr(['<b>Prestations</b>', String(T.n), String(P.n), rcDeltaN(T.n, P.n), String(N.n), rcDeltaN(T.n, N.n)]), rgTr(['<b>Taux de marge</b>', rgPct(T.pct), rgPct(P.pct), T.pct != null && P.pct != null ? rcDeltaN(T.pct, P.pct).replace(/\(.*\)/, '') + ' pts' : '—', rgPct(N.pct), T.pct != null && N.pct != null ? rcDeltaN(T.pct, N.pct).replace(/\(.*\)/, '') + ' pts' : '—'])]))
    + '<div style="margin-top:12px">' + rcCarte('📈 CA HT mensuel — 12 mois (bleu) et même mois N-1 (gris)', rcSvgBarres(ev.mois.map(function(m){ return rcD(m + '-15').toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''); }), ev.v, ev1.v, 'CA HT', 'N-1')) + '</div>'
    + rcTitre('📅 Mois par mois') + rgTable(['Mois', 'CA HT', 'vs mois précédent', 'N-1', 'vs N-1'], tabMois)
    + rcTitre('🗓️ CA par jour de la semaine')
    + rcDeux(rcCarte('CA HT par jour', rcBarresH(RC_JOURS.map(function(j, i){ return { l: j, v: jours[i] }; }), function(x){ return x.v; }, function(x){ return x.l; })),
        rcCarte('Détail', rgTable(['Jour', 'Prest.', 'CA HT', 'CA moyen / jour'], RC_JOURS.map(function(j, i){ return rgTr([j, nbJ[i], rgEur0(jours[i]), occ[i] ? rgEur0(jours[i] / occ[i]) : '—']); }))))
    + '<div style="font-size:11px;color:var(--muted);margin-top:6px">« CA moyen / jour » = CA du jour de la semaine ÷ nombre de ces jours dans la période : utile pour prévoir plus de chauffeurs les jours forts.</div>';
}
function rcFacturesListe(toutes) {
  const f = RC.f;
  return Object.keys(RC.F).map(function(k){ return RC.F[k]; }).filter(function(x){
    if (f.client && x.client !== f.client) return false;
    if (f.soc && x.soc !== f.soc) return false;
    if (!toutes && (x.date < RC.b.du || x.date > RC.b.au)) return false;
    if (RC.fst && x.statut !== RC.fst) return false;
    return true;
  }).sort(function(a, b){ return String(b.date).localeCompare(String(a.date)); });
}
function rcVueFactures() {
  const L = rcFacturesListe(false);
  const tot = function(k){ return L.filter(function(x){ return !x.annulee; }).reduce(function(s, x){ return s + x[k]; }, 0); };
  const aF = rcGrouper(RC.A.M.filter(function(m){ return m.paie === 'afacturer'; }), function(m){ return m.client; }, function(m){ return m.client; });
  return rcEntete()
    + '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><span style="font-size:12px;color:var(--muted)">Factures émises dans la période · statut</span>' + rcSel('', RC.fst, [['', 'Tous']].concat(Object.keys(RC_FSTAT).filter(function(k){ return k !== 'afacturer'; }).map(function(k){ return [k, RC_FSTAT[k]]; })), 'RC.fst=this.value;rcDessiner()') + '</div>'
    + rgGrille([rgKpi('Factures', String(L.length)), rgKpi('Montant TTC', rgEur0(tot('ttc')), 'HT ' + rgEur0(tot('ht'))), rgKpi('Encaissé', rgEur0(tot('enc')), '', '#16a34a'), rgKpi('Reste à payer', rgEur0(Math.max(0, tot('ttc') - tot('enc'))), '', '#d97706')])
    + rgTable(['N°', 'Client', 'Date', 'Période', 'HT', 'TVA', 'TTC', 'Échéance', 'Statut', 'Payée le', 'Encaissé', 'Reste'],
      L.map(function(x){ return rgTr(['<b>' + E(x.ref) + '</b>', E(x.client), rcFr(x.date), x.du ? rcFr(x.du) + ' → ' + rcFr(x.au) : '—', rgEur(x.ht), rgEur(x.tva), rgEur(x.ttc), rcFr(x.echeance), rcBadge(x.statut), x.payeLe ? rcFr(x.payeLe) + (x.date ? ' <span style="font-size:10px;color:var(--muted)">(' + Math.max(0, rcJours(x.date, x.payeLe) - 1) + ' j)</span>' : '') : '—', rgEur(x.enc), rgEur(Math.max(0, x.ttc - x.enc))], rcAct(function(){ rcFacture(x.cle); })); }), 'Aucune facture émise sur la période.')
    + rcTitre('🕒 À facturer (prestations réalisées, sans facture)')
    + rgTable(['Client', 'Prestations', 'Montant TTC', 'Plus ancienne'], aF.map(function(g){ return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur(g.ttc), rcFr(g.ms.map(function(m){ return m.j; }).sort()[0])], rcAct(function(){ RC.f.paie = 'afacturer'; rcVoir('client', g.k, 'missions'); })); }), 'Rien à facturer sur la période. ✅')
    + '<div style="font-size:11px;color:var(--muted);margin-top:6px">Les factures se créent toujours depuis « Facturation ». Ici : suivi d\'envoi, paiements reçus, relances. Touchez une facture pour enregistrer un paiement.</div>';
}
function rcVueCreances() {
  const L = rcFacturesListe(true).filter(function(x){ return !x.annulee && x.statut !== 'payee'; });
  const auj = rcAuj();
  L.forEach(function(x){ x.retardJ = x.echeance && x.echeance < auj ? rcJours(x.echeance, auj) - 1 : 0; x.reste = Math.max(0, x.ttc - x.enc); });
  L.sort(function(a, b){ return b.retardJ - a.retardJ || b.reste - a.reste; });
  const totI = L.reduce(function(s, x){ return s + x.reste; }, 0), ret = L.filter(function(x){ return x.retardJ > 0; }), totR = ret.reduce(function(s, x){ return s + x.reste; }, 0);
  return '<div style="font-size:13px;color:var(--muted);margin-bottom:8px">Créances clients à ce jour (toutes périodes)' + (rcLibFiltres() ? ' · ' + E(rcLibFiltres()) : '') + ' · montants TTC</div>'
    + rgGrille([rgKpi('Total impayé', rgEur0(totI), L.length + ' facture(s)', totI > 0 ? '#d97706' : ''), rgKpi('Total en retard', rgEur0(totR), '', totR > 0 ? '#dc2626' : ''), rgKpi('Pas encore échu', rgEur0(totI - totR)), rgKpi('Factures en retard', String(ret.length), '', ret.length ? '#dc2626' : '')])
    + rgTable(['Client', 'Facture', 'Date', 'Montant', 'Échéance', 'Jours de retard', 'Reste', 'Statut'],
      L.map(function(x){ return rgTr(['<b>' + E(x.client) + '</b>', E(x.ref), rcFr(x.date), rgEur(x.ttc), rcFr(x.echeance), x.retardJ ? '<b style="color:#dc2626">' + x.retardJ + ' j</b>' : '—', rgEur(x.reste), rcBadge(x.statut)], rcAct(function(){ rcFacture(x.cle); })); }), 'Aucune créance en cours. ✅');
}
function rcVueAnalyses() {
  const A = RC.A, M = A.M;
  const gT = rcGrouper(M, function(m){ return m.type; }, function(m){ return RC_TYPES[m.type]; });
  const gM = rcGrouper(M, function(m){ return m.moto || 'nc'; }, function(m){ return m.moto ? rgMotoNom(m.moto) : 'Non renseignée'; });
  const gS = rcGrouper(M, function(m){ return m.source; }, function(m){ return RC_SOURCE[m.source]; });
  const gI = rcGrouper(M, function(m){ return m.st ? 'st' : 'int'; }, function(m){ return m.st ? '🤝 Sous-traitées' : '🏠 Réalisées en interne'; });
  const gSt = rcGrouper(M.filter(function(m){ return m.st; }), function(m){ return m.chNom; }, function(m){ return m.chNom + (m.soc !== 'MOBILEA' && m.soc !== 'Sous-traitants externes' ? ' (' + m.soc + ')' : ''); });
  return rcEntete()
    + rcTitre('🤝 Interne / sous-traitance')
    + rgTable(['Missions', 'Nombre', 'CA vendu HT', 'Coût', 'Marge brute', 'Marge %'], gI.map(function(g){ return rgTr(['<b>' + g.lib + '</b>', g.n, rgEur0(g.ht), rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct)]); }))
    + rcTitre('Détail par sous-traitant')
    + rgTable(['Sous-traitant', 'Missions', 'CA vendu TTC', 'CA vendu HT', 'Prix payé au sous-traitant', 'Marge brute', 'Marge %'], gSt.map(function(g){ const mb = g.ht - g.prixSt; return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur0(g.ttc), rgEur0(g.ht), rgEur0(g.prixSt), '<b style="color:' + rgColMarge(mb) + '">' + rgEur0(mb) + '</b>', rgPct(g.ht ? mb / g.ht * 100 : null)]); }), 'Aucune mission sous-traitée sur la période.')
    + rcTitre('🚐 Par type de véhicule')
    + rgTable(['Type', 'Missions', 'CA HT', 'Coût', 'Marge', 'CA moyen / mission', 'Marge moyenne'], gT.map(function(g){ return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur0(g.ht), rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgEur0(g.panier), rgEur0(g.n ? g.marge / g.n : 0)], rcAct(function(){ rcVoir('type', g.k, 'missions'); })); }))
    + rcTitre('⚡ Par motorisation')
    + rgTable(['Motorisation', 'Missions', 'CA HT', 'Coût énergétique', 'Coût total', 'Marge', 'Marge %'], gM.map(function(g){ return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur0(g.ht), rgEur0(g.ene), rgEur0(g.cout), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct)], rcAct(function(){ rcVoir('moto', g.k, 'vehicules'); })); }))
    + rcTitre('🧲 Par source (origine de la demande)')
    + rgTable(['Source', 'Missions', 'CA HT', 'Part du CA', 'Marge', 'Marge %'], gS.map(function(g){ return rgTr(['<b>' + E(g.lib) + '</b>', g.n, rgEur0(g.ht), rgPct(A.T.ht ? g.ht / A.T.ht * 100 : null), '<b style="color:' + rgColMarge(g.marge) + '">' + rgEur0(g.marge) + '</b>', rgPct(g.pct)], rcAct(function(){ rcVoir('source', g.k, 'missions'); })); }));
}
function rcVueMissions() {
  const M = RC.A.M.slice().sort(function(a, b){ return String(b.c.datetime).localeCompare(String(a.c.datetime)); });
  const lim = 400;
  return rcEntete() + '<div style="font-size:12px;color:var(--muted);margin-bottom:6px">' + M.length + ' mission(s)' + (M.length > lim ? ' — ' + lim + ' premières affichées (export pour tout voir)' : '') + '. Coût = part de la mission dans les coûts du chauffeur et du véhicule.</div>'
    + rgTable(['Date', 'Client', 'Trajet', 'Prestation', 'Chauffeur', 'Véhicule', 'CA HT', 'Coût', 'Marge', 'Facture', 'Paiement'],
      M.slice(0, lim).map(function(m){ const c = m.c; return rgTr([new Date(c.datetime).toLocaleDateString('fr-FR') + ' ' + String(c.datetime || '').slice(11, 16), E(m.client), E(String((c.depart || c.lieu || '') + (c.arrivee ? ' → ' + c.arrivee : '')).slice(0, 60)), RC_PRESTA[m.presta], E(m.chNom) + (m.st ? ' <span style="font-size:10px;color:var(--muted)">ST</span>' : ''), m.v ? E(m.v.immat || rgVehNom(m.v)) : '—', rgEur(m.ht), rgEur(m.coutTot), '<b style="color:' + rgColMarge(m.ht - m.coutTot) + '">' + rgEur(m.ht - m.coutTot) + '</b>', m.f ? E(m.f.ref) : (m.direct ? 'réglé direct' : (m.sansNumero ? 'sans n°' : '—')), '<span style="color:' + (RC_FCOL[m.paie] || 'inherit') + '">' + RC_PAIE[m.paie] + '</span>']); }));
}

// ── Contrôles automatiques ──────────────────────────────────────────────────
function rcControles() {
  const A = RC.A, b = RC.b, out = [], auj = rcAuj();
  const push = function(niv, txt){ out.push({ niv: niv, txt: txt }); };
  const dt = function(c){ return new Date(c.datetime).toLocaleDateString('fr-FR') + ' ' + (c.depart || c.lieu || '').slice(0, 30); };
  A.M.forEach(function(m){
    const c = m.c;
    if (c.statut !== 'noshow' && (c.prix == null || c.prix === '')) push('rouge', 'Mission sans prix — ' + m.client + ' · ' + dt(c));
    else if (c.statut !== 'noshow' && rgNum(c.prix) === 0) push('orange', 'Mission à 0 € — ' + m.client + ' · ' + dt(c));
    if (m.nbFact > 1) push('rouge', 'Mission présente dans ' + m.nbFact + ' factures — ' + m.client + ' · ' + dt(c));
    if (m.sansNumero) push('orange', 'Mission « facturée » sans numéro de facture — ' + m.client + ' · ' + dt(c));
  });
  RC.annulees.forEach(function(c){ const j = String(c.datetime || '').slice(0, 10); if (j < b.du || j > b.au) return; if (c.factureRef || c.paiement_statut === 'paye') push('rouge', 'Mission annulée mais ' + (c.factureRef ? 'facturée (' + c.factureRef + ')' : 'payée') + ' — ' + (c.client || '') + ' · ' + dt(c)); });
  // Même référence / bon facturé deux fois (deux transferts distincts)
  const parBon = {};
  A.M.forEach(function(m){ const r = String(m.c.logipaxNumBon || m.c.ref || '').trim(); if (!r || !m.fact) return; (parBon[r] = parBon[r] || []).push(m); });
  Object.keys(parBon).forEach(function(r){ const L = parBon[r]; if (L.length > 1 && new Set(L.map(function(m){ return m.client; })).size === 1) push('orange', 'Référence « ' + r + ' » facturée ' + L.length + ' fois (' + L[0].client + ') — doublon possible'); });
  // Écart réalisé / facturé : missions anciennes jamais facturées
  const vieilles = RC.Mall.filter(function(m){ return m.paie === 'afacturer' && m.ttc > 0 && m.j < rcAdd(auj, -45) && rcPasse(m); });
  if (vieilles.length) push('orange', vieilles.length + ' mission(s) réalisée(s) il y a plus de 45 jours toujours pas facturée(s) — ' + rgEur0(vieilles.reduce(function(s, m){ return s + m.ttc; }, 0)) + ' TTC');
  // Factures
  Object.keys(RC.F).forEach(function(k){
    const f = RC.F[k];
    if (RC.f.client && f.client !== RC.f.client) return;
    if (f.orpheline) push('orange', 'Facture ' + f.ref + ' sans mission associée');
    if (!f.annulee && f.enc > f.ttc + 0.01) push('rouge', 'Encaissé supérieur au facturé — ' + f.ref + ' : ' + rgEur(f.enc) + ' pour ' + rgEur(f.ttc));
    if (f.statut === 'retard') push('orange', 'Facture impayée en retard — ' + f.ref + ' (' + f.client + ') : ' + rgEur(Math.max(0, f.ttc - f.enc)) + ', échue le ' + rcFr(f.echeance));
  });
  // Tarifs, coûts chauffeurs, véhicules
  const clients = {}; A.M.forEach(function(m){ clients[m.client] = m; });
  Object.keys(clients).forEach(function(n){
    if (RC.ctx.mode === 'admin') { if (RC.clParNom[n] && !(D.tarifs || []).some(function(t){ return String(t.client || '').trim() === n; })) push('gris', 'Client sans tarif configuré — ' + n); }
    else { const id = clients[n].c._priv && clients[n].c._priv.clientId; if (id && !(GP.tarifs || []).some(function(t){ return t.clientId === id; })) push('gris', 'Client sans tarif configuré — ' + n); }
  });
  const sansPrix = {}; A.M.forEach(function(m){ const L = m.ch && RC.E[m.mois] && RC.E[m.mois].ch[m.ch._id]; if ((!L || !L.horaire) && !(m.prixCh > 0)) sansPrix[m.chNom] = (sansPrix[m.chNom] || 0) + 1; });
  Object.keys(sansPrix).forEach(function(n){ push('orange', 'Chauffeur sans coût associé — ' + n + ' : ' + sansPrix[n] + ' mission(s) sans prix chauffeur ni taux horaire'); });
  const vus = {};
  Object.keys(RC.E).forEach(function(m){ if (m < b.du.slice(0, 7) || m > b.au.slice(0, 7)) return; RC.E[m].alertes.forEach(function(a){ if (/Véhicule sans coût/.test(a.txt) && !vus[a.txt]) { vus[a.txt] = 1; push('gris', a.txt); } }); });
  const o = { rouge: 0, orange: 1, gris: 2 };
  return out.sort(function(a, b){ return o[a.niv] - o[b.niv]; });
}
function rcVueControles() {
  const L = rcControles();
  return rcEntete() + (L.length ? rgAlertesHtml({ alertes: L }) : '<div style="font-size:13px;color:#16a34a">✅ Aucun problème détecté sur la période.</div>')
    + '<div style="font-size:11px;color:var(--muted);margin-top:10px">Contrôles : prix manquant ou à 0 €, mission annulée facturée, facture sans mission, mission facturée deux fois, écart réalisé / facturé, factures en retard, encaissé > facturé, client sans tarif, chauffeur ou véhicule sans coût.</div>';
}

// ── Suivi d'une facture : envoi, paiements, annulation ─────────────────────
function rcPeutEcrire() { return RC.ctx.mode === 'admin' || (RC.ctx.mode === 'gerant' && typeof gOpt === 'function' && gOpt('facturation')); }
window.rcFacture = function(cle) {
  const f = RC.F[cle] || Object.keys(RC.F).map(function(k){ return RC.F[k]; }).find(function(x){ return x.cle === cle; }); if (!f) return;
  const reste = Math.max(0, f.ttc - f.enc), ecr = rcPeutEcrire() && !f.annulee;
  let h = '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">' + E(f.client) + ' · émise le ' + rcFr(f.date) + (f.du ? ' · prestations du ' + rcFr(f.du) + ' au ' + rcFr(f.au) : '') + '</div>'
    + '<div style="margin-bottom:8px">' + rcBadge(f.statut) + '</div>'
    + rgLigneRes('Montant HT', rgEur(f.ht)) + rgLigneRes('TVA', rgEur(f.tva)) + rgLigneRes('Montant TTC', rgEur(f.ttc), true)
    + rgLigneRes('Échéance', rcFr(f.echeance) + ' <span style="font-size:11px;color:var(--muted)">(' + (f.delai ? f.delai + ' j' : 'à réception') + ')</span>') + rgLigneRes('Envoyée', f.envoyeeLe ? rcFr(f.envoyeeLe) : '—')
    + rgLigneRes('Encaissé', rgEur(f.enc)) + rgLigneRes('Reste à payer', '<b style="color:' + (reste > 0.005 ? '#d97706' : '#16a34a') + '">' + rgEur(reste) + '</b>', true)
    + '<div style="font-size:13px;font-weight:800;margin:12px 0 4px">Paiements reçus</div>'
    + (f.paiements.length ? f.paiements.map(function(p){ return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12.5px;padding:5px 0;border-bottom:1px solid var(--border)"><span>' + rcFr(p.date) + ' · ' + E(RC_MODES[p.mode] || p.mode || '') + (p.note ? ' · ' + E(p.note) : '') + '</span><span><b>' + rgEur(p.montant) + '</b>' + (ecr ? ' <button class="btn btn-ghost btn-sm" data-p="' + E(p._id) + '" onclick="rcPaiementSuppr(\'' + E(f.cle) + '\',this.dataset.p)" aria-label="Supprimer ce paiement">✕</button>' : '') + '</span></div>'; }).join('') : '<div style="font-size:12px;color:var(--muted)">' + (f.enc > 0 ? 'Réglée (statut « payée » des transferts' + (f.payeLe ? ', le ' + rcFr(f.payeLe) : '') + ').' : 'Aucun paiement enregistré.') + '</div>')
    + (f.courses.length ? '<div style="font-size:13px;font-weight:800;margin:12px 0 4px">Missions (' + f.courses.length + ')</div>' + f.courses.slice(0, 60).map(function(c){ return '<div style="font-size:12px;padding:3px 0;border-bottom:1px solid var(--border)">' + new Date(c.datetime).toLocaleDateString('fr-FR') + ' · ' + E(String((c.depart || c.lieu || '') + (c.arrivee ? ' → ' + c.arrivee : '')).slice(0, 70)) + ' · <b>' + rgEur(prixFacture(c)) + '</b></div>'; }).join('') : '')
    + (ecr ? '<div style="font-size:13px;font-weight:800;margin:14px 0 6px">💶 Enregistrer un paiement</div>'
      + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">' + rgChamp('Date', rgInp('rc-p-date', rcAuj(), 'date')) + rgChamp('Montant reçu (€)', rgInp('rc-p-mt', reste ? Math.round(reste * 100) / 100 : '')) + '</div>'
      + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">' + rgChamp('Mode', '<select id="rc-p-mode" style="' + RG_IN + ';width:100%">' + Object.keys(RC_MODES).map(function(k){ return '<option value="' + k + '">' + RC_MODES[k] + '</option>'; }).join('') + '</select>') + rgChamp('Note (facultatif)', rgInp('rc-p-note', '', 'text', 'maxlength="120"')) + '</div>' : '')
    + (f.annulee ? '<div style="font-size:12px;color:var(--muted);margin-top:8px">Facture annulée le ' + rcFr(f.s && f.s.annuleeLe) + (f.s && f.s.annuleeMotif ? ' — ' + E(f.s.annuleeMotif) : '') + '.</div>' : '');
  const ov = rgSous('🧾 Facture ' + E(f.ref), h, ecr ? '💶 Enregistrer le paiement' : null);
  const btns = ov.querySelector('#rg-f-btns');
  if (ecr) {
    btns.insertAdjacentHTML('afterbegin', (f.envoyeeLe ? '' : '<button class="btn btn-ghost btn-sm" id="rc-f-env">📤 Marquer envoyée</button>') + (f.paiements.length || f.enc > 0.005 ? '' : '<button class="btn btn-ghost btn-sm" id="rc-f-ann">🗑️ Annuler la facture</button>'));
    const env = ov.querySelector('#rc-f-env'); if (env) env.onclick = async function(){ await rcFactureMaj(f, { envoyeeLe: rcAuj() }); ov.remove(); showToast('📤 Facture marquée envoyée'); };
    const ann = ov.querySelector('#rc-f-ann'); if (ann) ann.onclick = function(){ rcAnnulerForm(f); };
    ov.querySelector('#rg-f-ok').onclick = async function(){
      const err = ov.querySelector('#rg-f-err');
      const mt = rgNum(document.getElementById('rc-p-mt').value), dte = document.getElementById('rc-p-date').value;
      if (!(mt > 0) || mt > 1000000) { err.textContent = 'Montant invalide'; return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dte)) { err.textContent = 'Date invalide'; return; }
      if (f.enc + mt > f.ttc + 0.01 && !ov.dataset.confirme) { ov.dataset.confirme = '1'; err.textContent = 'Le total encaissé dépasserait le montant de la facture (' + rgEur(f.ttc) + '). Touchez à nouveau pour confirmer.'; return; }
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const p = { date: dte, montant: Math.round(mt * 100) / 100, mode: document.getElementById('rc-p-mode').value, note: sanitize(document.getElementById('rc-p-note').value || '', 120), par: SESSION.name || '', at: new Date().toISOString() };
      this.disabled = true;
      const ok = await rcPaiementAjouter(f, id, p);
      this.disabled = false;
      if (ok) { ov.remove(); showToast('💶 Paiement enregistré'); }
      else err.textContent = 'Enregistrement impossible (droits ou connexion).';
    };
  }
};
async function rcFactureMaj(f, data) {
  try {
    if (RC.ctx.mode === 'admin') {
      const base = { ref: f.ref, client: f.client, date: f.date, du: f.du, au: f.au, ttc: Math.round(f.ttc * 100) / 100, ht: Math.round(f.ht * 100) / 100, majLe: new Date().toISOString() };
      await fbUpdate('factures_suivi', f.cle, Object.assign(base, data));
      RC.suivi[f.cle] = Object.assign({}, RC.suivi[f.cle] || {}, base);
      Object.keys(data).forEach(function(k){ const p = k.split('/'); if (p.length === 2) { const o = RC.suivi[f.cle][p[0]] = Object.assign({}, RC.suivi[f.cle][p[0]] || {}); if (data[k] == null) delete o[p[1]]; else o[p[1]] = data[k]; } else RC.suivi[f.cle][k] = data[k]; });
    } else {
      await fbUpdate(RC.ctx.base + 'factures', f.id, data);
      const x = (GP.factures || []).find(function(y){ return y._id === f.id; });
      if (x) Object.keys(data).forEach(function(k){ const p = k.split('/'); if (p.length === 2) { const o = x[p[0]] = Object.assign({}, x[p[0]] || {}); if (data[k] == null) delete o[p[1]]; else o[p[1]] = data[k]; } else x[k] = data[k]; });
    }
    rcPreparer(); rcDessiner();
    return true;
  } catch (e) { console.warn('Suivi facture', e); showToast('Enregistrement refusé — publiez les nouvelles règles Firebase', true); return false; }
}
async function rcPaiementAjouter(f, id, p) {
  const data = {}; data['paiements/' + id] = p;
  const encApres = (f.paiements.length ? f.enc : 0) + p.montant;
  const solde = encApres >= f.ttc - 0.01;
  if (RC.ctx.mode === 'gerant') { data.payee = solde; data.payeeLe = solde ? p.date : null; }
  // Premier paiement enregistré alors que des transferts étaient déjà « payés » :
  // on garde l'historique tel quel (le suivi prend le relais pour cette facture).
  const ok = await rcFactureMaj(f, data);
  if (ok && solde && RC.ctx.mode === 'admin') await rcCoursesPayees(f, p.date);
  return ok;
}
// Facture soldée → ses transferts passent « payés » (même statut qu'avant, à la main).
async function rcCoursesPayees(f, date) {
  const L = f.courses.filter(function(c){ return c.statut === 'facturee'; });
  if (!L.length) return;
  for (const c of L) { try { await fbUpdate('courses', c._id, { statut: 'payee', payeLe: date }); c.statut = 'payee'; c.payeLe = date; const loc = (D.courses || []).find(function(x){ return x._id === c._id; }); if (loc) { loc.statut = 'payee'; loc.payeLe = date; } } catch (e) {} }
  await rcFactureMaj(f, { coursesPayees: L.map(function(c){ return c._id; }) });
}
window.rcPaiementSuppr = async function(cle, pid) {
  const f = RC.F[cle] || Object.keys(RC.F).map(function(k){ return RC.F[k]; }).find(function(x){ return x.cle === cle; }); if (!f) return;
  const p = f.paiements.find(function(x){ return x._id === pid; }); if (!p) return;
  const ov = rgSous('Supprimer ce paiement ?', '<div style="font-size:13px">' + rcFr(p.date) + ' · ' + rgEur(p.montant) + ' — facture ' + E(f.ref) + '</div>', '🗑️ Supprimer');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const data = {}; data['paiements/' + pid] = null;
    const reste = f.enc - rgNum(p.montant), solde = reste >= f.ttc - 0.01;
    if (RC.ctx.mode === 'gerant') { data.payee = solde; if (!solde) data.payeeLe = null; }
    if (RC.ctx.mode === 'admin' && !solde && f.s && f.s.coursesPayees) data.coursesPayees = null;
    const ids = RC.ctx.mode === 'admin' && !solde && f.s && f.s.coursesPayees ? (Array.isArray(f.s.coursesPayees) ? f.s.coursesPayees : Object.keys(f.s.coursesPayees).map(function(k){ return f.s.coursesPayees[k]; })) : [];
    const ok = await rcFactureMaj(f, data);
    if (ok && ids.length) {
      for (const id of ids) { const c = f.courses.find(function(x){ return x._id === id; }); if (!c || c.statut !== 'payee') continue; try { await fbUpdate('courses', id, { statut: 'facturee', payeLe: null }); c.statut = 'facturee'; c.payeLe = null; const loc = (D.courses || []).find(function(x){ return x._id === id; }); if (loc) { loc.statut = 'facturee'; loc.payeLe = null; } } catch (e) {} }
      rcPreparer(); rcDessiner();
    }
    ov.remove(); if (ok) showToast('Paiement supprimé');
  };
};
function rcAnnulerForm(f) {
  const ov = rgSous('🗑️ Annuler la facture ' + E(f.ref), '<div style="font-size:13px;margin-bottom:8px">Ses ' + f.courses.length + ' mission(s) redeviennent « à facturer » (elles pourront être refacturées depuis Facturation). La facture reste visible avec le statut « Annulée ».</div>' + rgChamp('Motif', rgInp('rc-a-motif', '', 'text', 'maxlength="160" placeholder="ex. erreur de prix, avoir émis…"')), '🗑️ Annuler la facture');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const motif = sanitize(document.getElementById('rc-a-motif').value || '', 160);
    if (!motif) { ov.querySelector('#rg-f-err').textContent = 'Indiquez un motif'; return; }
    this.disabled = true;
    const ok = await rcFactureMaj(f, { annuleeLe: new Date().toISOString(), annuleeMotif: motif, annuleePar: SESSION.name || '', nbMissions: f.courses.length });
    if (ok) {
      for (const c of f.courses) {
        try {
          if (RC.ctx.mode === 'admin') { if (c.statut !== 'facturee') continue; await fbUpdate('courses', c._id, { statut: 'terminee', factureRef: null, factureAt: null }); c.statut = 'terminee'; c.factureRef = null; c.factureAt = null; const loc = (D.courses || []).find(function(x){ return x._id === c._id; }); if (loc) { loc.statut = 'terminee'; loc.factureRef = null; loc.factureAt = null; } }
          else { await gRest('PATCH', gpChemin('courses_priv/' + c._id), { factureRef: null, factureId: null, factureLe: null }); if (GP.priv[c._id]) { delete GP.priv[c._id].factureRef; delete GP.priv[c._id].factureId; delete GP.priv[c._id].factureLe; } if (c._priv) { delete c._priv.factureRef; delete c._priv.factureId; } }
        } catch (e) {}
      }
      try { addLog('🗑️ Facture ' + f.ref + ' annulée (' + motif + ')'); } catch (e) {}
      ov.remove(); document.getElementById('rg-f-ov') && document.getElementById('rg-f-ov').remove();
      rcPreparer(); rcDessiner(); showToast('Facture annulée — missions à refacturer');
    } else this.disabled = false;
  };
}
window.rcFraisGeneraux = function() {
  const v = rgNum((RC.d.regles || {}).fraisGeneraux);
  const ov = rgSous('⚙️ Frais généraux mensuels', '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">Loyer, expert-comptable, logiciels, téléphonie, publicité… Sert uniquement à afficher la <b>marge nette</b> (marge brute − frais généraux). Laisser vide si inconnu.</div>' + rgChamp('Montant par mois (€ HT)', rgInp('rc-fg', v || '')), '💾 Enregistrer');
  ov.querySelector('#rg-f-ok').onclick = async function(){
    const n = rgNum(document.getElementById('rc-fg').value);
    let ok = false;
    try { const tok = await getAuthToken(); const r = await fetch(FB_URL + '/' + RC.ctx.base + 'paie_regles.json' + authParam(tok), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fraisGeneraux: n || null }) }); ok = r.ok; } catch (e) {}
    if (!ok) { ov.querySelector('#rg-f-err').textContent = 'Enregistrement impossible (droits ou connexion).'; return; }
    RC.d.regles.fraisGeneraux = n || null; ov.remove(); rcDessiner(); showToast('Frais généraux enregistrés');
  };
};

// ── Exports ─────────────────────────────────────────────────────────────────
function rcR2(x) { return Math.round((parseFloat(x) || 0) * 100) / 100; }
function rcFeuilles() {
  const A = RC.A || rcAgreger(RC.b), T = A.T, M = A.M, per = rcLib(RC.b, RC.per), filt = rcLibFiltres() || 'aucun';
  const ligne = function(g, nom){ return Object.assign({}, nom, { 'Prestations': g.n, 'CA HT (€)': rcR2(g.ht), 'TVA (€)': rcR2(g.tva), 'CA TTC (€)': rcR2(g.ttc), 'Facturé TTC (€)': rcR2(g.fact), 'Encaissé TTC (€)': rcR2(g.enc), 'Reste à encaisser (€)': rcR2(g.reste), 'Coût chauffeurs (€)': rcR2(g.sal), 'Coût véhicules (€)': rcR2(g.veh + g.ene), 'Frais (€)': rcR2(g.frais), 'Coût total (€)': rcR2(g.cout), 'Marge (€)': rcR2(g.marge), 'Marge %': g.pct == null ? '' : rcR2(g.pct) }); };
  const synth = [{ 'Période': per, 'Filtres': filt, 'CA HT (€)': rcR2(T.ht), 'TVA (€)': rcR2(T.tva), 'CA TTC (€)': rcR2(T.ttc), 'Facturé TTC (€)': rcR2(T.fact), 'Encaissé TTC (€)': rcR2(T.enc), 'Reste à encaisser (€)': rcR2(T.reste), 'Prestations': T.n, 'Clients': T.nbClients, 'Sociétés': T.nbSocs, 'Chauffeurs': T.nbCh, 'Véhicules': T.nbVeh, 'Coût total (€)': rcR2(T.cout), 'dont non rattaché à une mission (€)': rcR2(T.nonImp), 'Marge brute (€)': rcR2(T.marge), 'Taux de marge %': T.pct == null ? '' : rcR2(T.pct), 'Marge nette (€)': T.margeNette == null ? '' : rcR2(T.margeNette), 'Panier moyen HT (€)': rcR2(T.panier), 'CA moyen / jour (€)': rcR2(T.ht / T.jours), 'Heures pointées': rcR2(T.heures), 'CA / heure (€)': T.heures ? rcR2(T.ht / T.heures) : '' }];
  const soc = rcGrouper(M, function(m){ return m.soc; }, function(m){ return m.soc; }).map(function(g){ return ligne(g, { 'Société': g.lib }); });
  const cli = rcGrouper(M, function(m){ return m.client; }, function(m){ return m.client; }).map(function(g){ const dl = rcDelaiMoyen(g.k); return Object.assign(ligne(g, { 'Client': g.lib }), { 'Délai moyen de paiement (j)': dl == null ? '' : Math.round(dl) }); });
  const pre = rcGrouper(M, function(m){ return m.presta; }, function(m){ return RC_PRESTA[m.presta].replace(/^\S+\s/, ''); }).map(function(g){ return ligne(g, { 'Prestation': g.lib }); });
  const chs = rcGrouper(M, function(m){ return m.chId; }, function(m){ return m.chNom; }).map(function(g){ const h = RC.chId[g.k] ? rcHeures(RC.b, g.k) : 0; return Object.assign(ligne(g, { 'Chauffeur': g.lib, 'Type': g.ms[0] && g.ms[0].st ? 'sous-traitant' : 'interne' }), { 'Heures': rcR2(h), 'CA / heure (€)': h ? rcR2(g.ht / h) : '', 'CA / mission (€)': rcR2(g.panier) }); });
  const veh = rcGrouper(M.filter(function(m){ return m.vehId; }), function(m){ return m.vehId; }, function(m){ return rgVehNom(m.v); }).map(function(g){ const v = g.ms[0].v; return Object.assign(ligne(g, { 'Véhicule': g.lib, 'Type': RC_TYPES[g.ms[0].type], 'Motorisation': v.motorisation ? rgMotoNom(v.motorisation) : '' }), { 'Km': Math.round(g.km), 'CA / km (€)': g.km ? rcR2(g.ht / g.km) : '' }); });
  const typ = rcGrouper(M, function(m){ return m.type; }, function(m){ return RC_TYPES[m.type]; }).map(function(g){ return ligne(g, { 'Type de véhicule': g.lib }); });
  const mot = rcGrouper(M, function(m){ return m.moto || 'nc'; }, function(m){ return m.moto ? rgMotoNom(m.moto) : 'Non renseignée'; }).map(function(g){ return Object.assign(ligne(g, { 'Motorisation': g.lib }), { 'Coût énergétique (€)': rcR2(g.ene) }); });
  const src = rcGrouper(M, function(m){ return m.source; }, function(m){ return RC_SOURCE[m.source].replace(/^\S+\s/, ''); }).map(function(g){ return ligne(g, { 'Source': g.lib }); });
  const st = rcGrouper(M, function(m){ return m.st ? 'Sous-traitées' : 'Interne'; }, function(m){ return m.st ? 'Sous-traitées' : 'Interne'; }).map(function(g){ return Object.assign(ligne(g, { 'Missions': g.lib }), { 'Prix payé aux sous-traitants (€)': rcR2(g.prixSt) }); });
  const ev = rcSerieMois(RC.b.au, 12, 0), ev1 = rcSerieMois(RC.b.au, 12, 1);
  const mois = ev.mois.map(function(m, i){ return { 'Mois': m, 'CA HT (€)': rcR2(ev.v[i]), 'CA HT N-1 (€)': rcR2(ev1.v[i]), 'Évolution vs N-1 %': ev1.v[i] ? rcR2((ev.v[i] - ev1.v[i]) / ev1.v[i] * 100) : '' }; });
  const jr = RC_JOURS.map(function(j, i){ const L = M.filter(function(m){ return (rcD(m.j).getDay() + 6) % 7 === i; }); return { 'Jour': j, 'Prestations': L.length, 'CA HT (€)': rcR2(L.reduce(function(s, m){ return s + m.ht; }, 0)) }; });
  const fac = rcFacturesListe(true).map(function(f){ return { 'N° facture': f.ref, 'Client': f.client, 'Société': f.soc, 'Date': f.date, 'Période du': f.du, 'Période au': f.au, 'Montant HT (€)': rcR2(f.ht), 'TVA (€)': rcR2(f.tva), 'Montant TTC (€)': rcR2(f.ttc), 'Échéance': f.echeance, 'Statut': RC_FSTAT[f.statut], 'Envoyée le': String(f.envoyeeLe || '').slice(0, 10), 'Payée le': f.payeLe || '', 'Encaissé (€)': rcR2(f.enc), 'Reste à payer (€)': rcR2(f.annulee ? 0 : Math.max(0, f.ttc - f.enc)) }; });
  const auj = rcAuj();
  const cre = rcFacturesListe(true).filter(function(f){ return !f.annulee && f.statut !== 'payee'; }).map(function(f){ return { 'Client': f.client, 'Facture': f.ref, 'Date': f.date, 'Montant TTC (€)': rcR2(f.ttc), 'Échéance': f.echeance, 'Jours de retard': f.echeance && f.echeance < auj ? rcJours(f.echeance, auj) - 1 : 0, 'Reste (€)': rcR2(f.ttc - f.enc), 'Statut': RC_FSTAT[f.statut] }; });
  const mis = M.slice().sort(function(a, b){ return String(a.c.datetime).localeCompare(String(b.c.datetime)); }).map(function(m){ const c = m.c; return { 'Date': String(c.datetime || '').slice(0, 16).replace('T', ' '), 'Client': m.client, 'Réf.': c.ref || c.logipaxNumBon || '', 'Départ': c.depart || c.lieu || '', 'Arrivée': c.arrivee || '', 'Prestation': RC_PRESTA[m.presta].replace(/^\S+\s/, ''), 'Source': RC_SOURCE[m.source].replace(/^\S+\s/, ''), 'Société': m.soc, 'Chauffeur': m.chNom, 'Sous-traitée': m.st ? 'oui' : 'non', 'Véhicule': m.v ? rgVehNom(m.v) : '', 'Type véhicule': RC_TYPES[m.type], 'Motorisation': m.moto ? rgMotoNom(m.moto) : '', 'HT (€)': rcR2(m.ht), 'TVA (€)': rcR2(m.tva), 'TTC (€)': rcR2(m.ttc), 'Prix chauffeur (€)': m.prixCh ? rcR2(m.prixCh) : '', 'Coût imputé (€)': rcR2(m.coutTot), 'Marge (€)': rcR2(m.ht - m.coutTot), 'Facture': m.f ? m.f.ref : (m.direct ? 'réglé direct' : ''), 'Encaissé TTC (€)': rcR2(m.enc), 'Statut paiement': RC_PAIE[m.paie], 'Statut mission': c.statut }; });
  const ctl = rcControles().map(function(a){ return { 'Niveau': a.niv, 'Contrôle': a.txt }; });
  return { 'Synthèse': synth, 'Sociétés': soc, 'Clients': cli, 'Prestations': pre, 'Chauffeurs': chs, 'Véhicules': veh, 'Types véhicule': typ, 'Motorisations': mot, 'Sources': src, 'Sous-traitance': st, 'Mois': mois, 'Jours semaine': jr, 'Factures': fac, 'Créances': cre, 'Missions': mis, 'Contrôles': ctl };
}
window.rcExporter = async function(fmt) {
  if (!RC.d) return;
  const F = rcFeuilles(), nomBase = 'Rapport_CA_' + RC.b.du + '_' + RC.b.au + (RC.f.soc ? '_' + RC.f.soc : '') + (RC.f.client ? '_' + RC.f.client : '') + (RC.f.ch ? '_' + ((RC.chId[RC.f.ch] && rgNomCh(RC.chId[RC.f.ch])) || 'chauffeur') : '');
  const nom = nomBase.replace(/[^a-z0-9_\-]+/gi, '_');
  const onglet = { bord: 'Synthèse', societes: 'Sociétés', clients: 'Clients', prestations: 'Prestations', chauffeurs: 'Chauffeurs', vehicules: 'Véhicules', evolution: 'Mois', factures: 'Factures', creances: 'Créances', analyses: 'Sous-traitance', missions: 'Missions', controles: 'Contrôles' }[RC.onglet] || 'Synthèse';
  if (fmt === 'xlsx' || fmt === 'compta') {
    if (!(await gxXlsx())) return;
    const X = window.XLSX, wb = X.utils.book_new();
    const feuilles = fmt === 'compta' ? ['Factures', 'Créances', 'Missions'] : Object.keys(F);
    feuilles.forEach(function(k){ X.utils.book_append_sheet(wb, X.utils.json_to_sheet(F[k].length ? F[k] : [{ 'Info': 'Aucune donnée' }]), k); });
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Méthode'], ['Période', rcLib(RC.b, RC.per)], ['Filtres', rcLibFiltres() || 'aucun'], ['CA', 'Transferts terminés, facturés, payés, no-show facturés ; HT = TTC ÷ ' + (1 + TVA) + (RC.tvaApp ? '' : ' (non applicable : TVA non applicable)') + ' ; une mission comptée une seule fois'], ['Facturé', 'Référence de facture posée par Facturation ; payé à bord / en ligne = facturé et encaissé'], ['Encaissé', 'Paiements enregistrés sur la facture, sinon transferts au statut payé'], ['Coûts', 'Module Gestion, paie & rentabilité : salaire + charges, véhicule, frais, répartis au prorata du CA ; sous-traitance = prix chauffeur'], ['Marge', 'CA HT − coûts ; marge nette = marge brute − frais généraux (si renseignés)'], ['Édité le', new Date().toLocaleString('fr-FR')]]), 'Méthode');
    await gxEnregistrer(wb, nom + (fmt === 'compta' ? '_comptabilite' : '') + '.xlsx');
  } else if (fmt === 'csv') {
    const L = F[onglet]; if (!L.length) { showToast('Rien à exporter', true); return; }
    const cols = Object.keys(L[0]), q = function(v){ return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    const csv = '\uFEFF' + [cols.map(q).join(';')].concat(L.map(function(o){ return cols.map(function(c){ return q(typeof o[c] === 'number' ? String(o[c]).replace('.', ',') : o[c]); }).join(';'); })).join('\r\n');
    if (typeof gExporterFichier === 'function') await gExporterFichier(nom + '_' + onglet.replace(/\s+/g, '_') + '.csv', csv, 'text/csv');
  } else {
    const L = F[onglet]; const cols = L.length ? Object.keys(L[0]) : [];
    openPrintableDoc('<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Rapport CA</title><style>body{font-family:Helvetica,Arial,sans-serif;color:#111;padding:24px;font-size:10.5px}h1{font-size:17px;margin:0}.s{color:#555;margin:4px 0 12px}table{width:100%;border-collapse:collapse}th{background:#1f2937;color:#fff;text-align:left;padding:5px 6px;font-size:9.5px}td{padding:4px 6px;border-bottom:1px solid #e5e7eb}@media print{body{padding:8mm}}</style></head><body>'
      + '<h1>' + (RC.ctx.mode === 'gerant' ? E(RC.ctx.soc) : 'MOBILEA') + ' — Rapport CA · ' + E(onglet) + '</h1><div class="s">' + E(rcLib(RC.b, RC.per)) + (rcLibFiltres() ? ' · ' + E(rcLibFiltres()) : '') + ' · édité le ' + new Date().toLocaleDateString('fr-FR') + '</div>'
      + (L.length ? '<table><thead><tr>' + cols.map(function(c){ return '<th>' + E(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function(o){ return '<tr>' + cols.map(function(c){ return '<td>' + E(typeof o[c] === 'number' ? o[c].toLocaleString('fr-FR') : String(o[c] == null ? '' : o[c])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '<p>Aucune donnée.</p>')
      + '</body></html>');
  }
};

// ── Points d'entrée : Rapports (admin), Mes rapports (gérant) ──────────────
function rcBoutons() {
  try {
    if (SESSION && SESSION.role === 'admin') {
      const pg = document.getElementById('page-rapports');
      if (pg && !document.getElementById('rc-btn-rap')) {
        const b = document.createElement('div'); b.id = 'rc-btn-rap';
        b.style.cssText = 'margin:0 0 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,rgba(59,130,246,.14),rgba(22,163,74,.10));border:1px solid var(--border2);border-radius:12px;padding:12px 14px';
        b.innerHTML = '<div style="flex:1;min-width:200px"><div style="font-weight:800;font-size:14px">📈 Rapport CA complet</div><div style="font-size:12px;color:var(--muted)">CA par société, client, prestation, chauffeur, véhicule · facturé / encaissé / impayés · marge · comparaisons</div></div><button class="btn btn-p btn-sm" onclick="rcOuvrir(\'bord\')">Ouvrir</button>';
        const rg = document.getElementById('rg-btn-rap');
        if (rg && rg.parentNode === pg) pg.insertBefore(b, rg.nextSibling); else pg.insertBefore(b, pg.firstChild);
      }
    }
    if (SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true) {
      const root = document.getElementById('grp-root');
      if (root && typeof gOpt === 'function' && gOpt('rapports') && !document.getElementById('rc-btn-g')) {
        const html = '<div id="rc-btn-g" style="margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:12px 14px"><div style="flex:1;min-width:200px"><div style="font-weight:800;font-size:14px">📈 Rapport CA complet</div><div style="font-size:12px;color:var(--muted)">CA par client, prestation, chauffeur · factures, encaissements, impayés · marge</div></div><button class="btn btn-p btn-sm" onclick="rcOuvrir(\'bord\')">Ouvrir</button></div>';
        const g = document.getElementById('rg-btn-g');
        if (g) g.insertAdjacentHTML('afterend', html); else root.insertAdjacentHTML('afterbegin', html);
      }
    }
  } catch (e) {}
}
setInterval(function(){ try { rcBoutons(); } catch (e) {} }, 3000);
