// MOBILEA — module « Extraction Excel des transferts » (bloc du milieu de app.js), extrait le 14/12/2026.
// Bouton « Export Excel » du dispatch et export du portail client. Contenu identique, déclarations seulement.
// Chargé juste après app.js, avant les autres modules (ordre d'origine du fichier). Utilise gxXlsx / gxEnregistrer (gerant-excel.js).
// Aucun envoi de notification. app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ── EXPORT EXCEL ── (remplacé par l'extraction complète avec filtres)
window.exportExcel = function() { xtOuvrir(); };
// ═══════════════════════════════════════════════════════════════════════════
//  📊 EXTRACTION EXCEL DES TRANSFERTS (admin / dispatch + clients corporate)
//  Un transfert par ligne : date, heure, passagers (✅ présent / ❌ absent),
//  départ, arrivée, chauffeur, véhicule, statut, no-show + informations
//  opérationnelles (heure théorique / réelle, retard, chauffeur interne /
//  sous-traitant / externe, type de véhicule, distance, durée…).
//  Filtres : journée, semaine, mois, client (« événement »), période libre.
//  Feuilles : Transferts, Passagers (1 ligne par passager), Synthèse.
//  Côté client : uniquement ses transferts, sans prix chauffeur, marge ni notes.
//  Les transferts privés des gérants ne sont jamais inclus.
// ═══════════════════════════════════════════════════════════════════════════
const XT = { L: [], periode: null };
function xtP2(n) { return String(n).padStart(2, '0'); }
function xtIso(d) { return d.getFullYear() + '-' + xtP2(d.getMonth() + 1) + '-' + xtP2(d.getDate()); }
function xtStaff() { return !!(SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch')); }
function xtPeriode() {
  const g = function(id){ return (document.getElementById(id) || {}).value || ''; };
  const type = g('xt-type') || 'jour', ref = g('xt-date') || xtIso(new Date());
  const r = new Date(ref + 'T12:00:00');
  let d0 = new Date(r), d1 = new Date(r), label;
  if (type === 'semaine') { d0.setDate(r.getDate() - (r.getDay() + 6) % 7); d1 = new Date(d0); d1.setDate(d0.getDate() + 6); label = 'Semaine du ' + d0.toLocaleDateString('fr-FR') + ' au ' + d1.toLocaleDateString('fr-FR'); }
  else if (type === 'mois') { d0 = new Date(r.getFullYear(), r.getMonth(), 1, 12); d1 = new Date(r.getFullYear(), r.getMonth() + 1, 0, 12); label = r.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); }
  else if (type === 'perso') { const a = g('xt-du') || ref, b = g('xt-au') || a; d0 = new Date(a + 'T12:00:00'); d1 = new Date((b < a ? a : b) + 'T12:00:00'); label = 'Du ' + d0.toLocaleDateString('fr-FR') + ' au ' + d1.toLocaleDateString('fr-FR'); }
  else label = r.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return { type: type, du: xtIso(d0), au: xtIso(d1), label: label.charAt(0).toUpperCase() + label.slice(1) };
}
function xtMin(a, b) { if (!a || !b) return null; const x = new Date(a).getTime(), y = new Date(b).getTime(); return isNaN(x) || isNaN(y) ? null : Math.round((y - x) / 60000); }
function xtHeure(iso) { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : xtP2(d.getHours()) + ':' + xtP2(d.getMinutes()); }
function xtNomPax(p) { return ((p.prenom || '') + (p.nom ? ' ' + p.nom : '')).trim() || 'Passager'; }
function xtPassagers(c) {
  const L = Array.isArray(c.passagers) ? c.passagers.filter(Boolean) : [];
  if (L.length) return L.map(function(p){ return { nom: xtNomPax(p), present: p.present !== false, tel: p.tel || '', vol: p.vol || '' }; });
  const nom = (c.passager || (c.passagerAutre && c.passagerAutre.nom) || '').trim();
  return nom ? [{ nom: nom, present: c.statut !== 'noshow', tel: '', vol: c.vol || '' }] : [];
}
function xtTypeChauffeur(c) {
  if (!c.chauffeur) return '';
  const ch = (D.chauffeurs || []).find(function(x){ return x._id === c.chauffeurId || ((x.prenom || '') + (x.nom ? ' ' + x.nom : '')).trim() === (c.chauffeur || '').trim(); });
  if (!ch) return c.extToken || c.extChauffeurNom ? 'Externe (lien)' : 'Externe';
  return (ch.soc_nom || '').trim() ? 'Sous-traitant (' + ch.soc_nom.trim() + ')' : 'Interne MOBILEA';
}
function xtVehicule(c) {
  const imm = c.vehImmat || c.immat || '';
  const v = imm ? (D.vehicules || []).find(function(x){ return x.immat === imm || x._id === imm; }) : null;
  return v ? ([v.marque, v.modele].filter(Boolean).join(' ') + ' · ' + (v.immat || '')).trim() : (imm || c.numveh || '');
}
const XT_VEH = { berline: 'Berline',eco:'Éco', van: 'Van', sprinter: 'Sprinter', bus: 'Bus' };
const XT_ST = { offre_en_cours: 'Proposée à un chauffeur', offre_ouverte: 'À prendre', offre_prioritaire: 'Proposée aux prioritaires', en_cours: 'En cours' };
function xtStatut(c) { return (STATUT_LABELS[c.statut] || XT_ST[c.statut] || c.statut || '').replace(/[^\p{L}\p{N}\s\-'’]/gu, '').trim(); }
function xtLigne(c, staff) {
  const dt = c.datetime ? new Date(c.datetime) : null;
  const prevu = dt && !isNaN(dt) ? dt.toISOString() : null;
  const pax = xtPassagers(c);
  const retard = xtMin(prevu, c.heureSurPlace);
  const dureeReelle = xtMin(c.heureOnboard, c.heureDepose || c.heureTerminee);
  const km = parseFloat(c.kmBord) || null, kmEst = parseFloat(c.trajetKm) || parseFloat(c.kmEstime) || null;
  const ttc = parseFloat(c.prix) || 0, pch = parseFloat(c.prixChauffeur);
  const o = {
    'Référence': c.ref || '',
    'Date': dt && !isNaN(dt) ? dt.toLocaleDateString('fr-FR') : '',
    'Heure': (c.datetime || '').slice(11, 16),
    'Client': c.client || '',
    'Type': c.type === 'mad' ? 'Mise à disposition' : 'Transfert',
    'Départ': c.depart || c.lieu || '',
    'Arrivée': c.arrivee || '',
    'N° vol / train': c.vol || '',
    'Passagers (✅ présent / ❌ absent)': pax.map(function(p){ return (p.present ? '✅ ' : '❌ ') + p.nom; }).join(' ; '),
    'Nb passagers': pax.length || parseInt(c.pax) || '',
    'Présents': pax.length ? pax.filter(function(p){ return p.present; }).length : '',
    'Absents': pax.length ? pax.filter(function(p){ return !p.present; }).length : '',
    'Bagages': c.bags || c.bagages || '',
    'Chauffeur': c.extChauffeurNom && c.extChauffeurNom === c.chauffeur ? c.extChauffeurNom : (c.chauffeur || ''),
    'Véhicule': xtVehicule(c),
    'Type de véhicule': XT_VEH[c.vehicule] || c.vehicule || '',
    'Statut': xtStatut(c),
    'No-show': c.statut === 'noshow' ? 'Oui' : 'Non',
    'Heure théorique': (c.datetime || '').slice(11, 16),
    'Chauffeur sur place': xtHeure(c.heureSurPlace),
    'Heure réelle (prise en charge)': xtHeure(c.heureOnboard),
    'Heure de dépose': xtHeure(c.heureDepose || c.heureTerminee),
    'Retard chauffeur (min)': retard == null ? '' : Math.max(0, retard),
    'Ponctualité': retard == null ? '' : (retard <= 5 ? 'À l\'heure' : 'En retard'),
    'Attente client (min)': c.heureOnboard && c.heureSurPlace ? Math.max(0, xtMin(prevu && prevu > c.heureSurPlace ? prevu : c.heureSurPlace, c.heureOnboard) || 0) : '',
    'Distance (km)': km ? Math.round(km * 10) / 10 : (kmEst ? Math.round(kmEst * 10) / 10 : ''),
    'Distance : source': km ? 'GPS (client à bord)' : (kmEst ? 'Estimée' : ''),
    'Durée prévue (min)': parseInt(c.trajetMin) || '',
    'Durée réelle (min)': dureeReelle != null && dureeReelle >= 0 ? dureeReelle : '',
    'Prix TTC (€)': ttc ? Math.round(ttc * 100) / 100 : '',
    'Prix HT (€)': ttc ? Math.round(ht(ttc) * 100) / 100 : ''
  };
  if (staff) {
    o['Chauffeur interne / externe'] = xtTypeChauffeur(c);
    o['Prix chauffeur (€)'] = isNaN(pch) ? '' : pch;
    o['Marge (€)'] = isNaN(pch) || !ttc ? '' : Math.round((ttc - pch) * 100) / 100;
    try { const r = co2Course(c); o['CO₂ (kg)'] = r && r.kg != null ? Math.round(r.kg * 10) / 10 : ''; } catch (e) { o['CO₂ (kg)'] = ''; }
    o['Paiement'] = c.payMode || c.mode_paiement || '';
    o['Code facturation'] = c.codeFact || '';
    o['Créé par'] = c.createdByClient || c.creePar || c.source || '';
    o['Notes'] = (c.notes || '').replace(/\s+/g, ' ').slice(0, 500);
  }
  return o;
}
// ── Données ─────────────────────────────────────────────────────────────────
async function xtCoursesClient() {
  const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.partenaireUid || SESSION.uid || '';
  const tok = await getAuthToken();
  const lire = async function(chemin, champ, val){
    const p = new URLSearchParams(); if (tok) p.set('auth', tok);
    p.set('orderBy', JSON.stringify(champ)); p.set('equalTo', JSON.stringify(val));
    try { const r = await fetch(FB_URL + '/' + chemin + '.json?' + p.toString()); if (!r.ok) return []; const d = await r.json(); return d ? Object.keys(d).map(function(k){ return Object.assign({ _id: k }, d[k]); }) : []; } catch (e) { return []; }
  };
  let soc = '';
  if (SESSION.isPartenaire) {
    soc = window._partSocServeur || '';
    if (!soc && uid) { try { const r = await fetch(FB_URL + '/partner_societies/' + uid + '.json' + authParam(tok)); const v = r.ok ? await r.json() : null; if (typeof v === 'string') soc = v; } catch (e) {} }
    soc = soc || SESSION.societe || '';
  }
  const lots = await Promise.all([
    soc ? lire('courses', 'client', soc) : [], uid ? lire('courses', 'createdByUid', uid) : [],
    soc ? lire('courses_archive', 'client', soc) : [], uid ? lire('courses_archive', 'createdByUid', uid) : []
  ]);
  const parId = {};
  lots.forEach(function(L){ L.forEach(function(c){ if (c && c._id) parId[c._id] = c; }); });
  (D.courses || []).forEach(function(c){ if (c && c._id && !parId[c._id]) parId[c._id] = c; });
  return Object.keys(parId).map(function(k){ return parId[k]; });
}
async function xtSource() {
  if (xtStaff()) { await co2AttendreArchive(); return co2SourceCourses().filter(function(c){ return c && c.creePar !== 'gerant'; }); }
  return (await xtCoursesClient()).filter(function(c){ return c && c.creePar !== 'gerant'; });
}
function xtFiltrer() {
  const P = xtPeriode(); XT.periode = P;
  const g = function(id){ return (document.getElementById(id) || {}).value || ''; };
  const cli = g('xt-cli'), st = g('xt-statut'), ch = g('xt-ch');
  return XT.L.filter(function(c){
    const j = String(c.datetime || '').slice(0, 10);
    if (!j || j < P.du || j > P.au) return false;
    if (cli && (c.client || '').trim().toUpperCase() !== cli.toUpperCase()) return false;
    if (ch && (c.chauffeur || '').trim() !== ch) return false;
    if (st === 'termines' && ['terminee', 'facturee', 'payee', 'depose'].indexOf(c.statut) < 0) return false;
    if (st === 'annules' && c.statut !== 'annulee') return false;
    if (st === 'noshow' && c.statut !== 'noshow') return false;
    if (st === 'avenir' && ['terminee', 'facturee', 'payee', 'depose', 'annulee', 'noshow'].indexOf(c.statut) >= 0) return false;
    if (st === 'sansannules' && c.statut === 'annulee') return false;
    return true;
  }).sort(function(a, b){ return String(a.datetime || '').localeCompare(String(b.datetime || '')); });
}
// ── Interface ───────────────────────────────────────────────────────────────
window.xtOuvrir = async function() {
  if (!SESSION || !(xtStaff() || SESSION.role === 'client')) { showToast('Accès non autorisé', true); return; }
  const old = document.getElementById('xt-ov'); if (old) old.remove();
  const sel = 'background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:7px 9px;color:var(--white);font-size:13px;max-width:100%';
  const ov = document.createElement('div');
  ov.id = 'xt-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:330;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:880px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;flex-direction:column;gap:10px">'
    +   '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="font-size:16px;font-weight:800">📊 Extraction Excel des transferts</div><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'xt-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    +   '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
    +     '<select id="xt-type" onchange="xtTypeChange()" style="' + sel + '"><option value="jour">Journée</option><option value="semaine">Semaine</option><option value="mois" selected>Mois</option><option value="perso">Période personnalisée</option></select>'
    +     '<input type="date" id="xt-date" value="' + xtIso(new Date()) + '" onchange="xtDessiner()" style="' + sel + '">'
    +     '<span id="xt-perso" style="display:none;gap:6px;align-items:center"><input type="date" id="xt-du" value="' + xtIso(new Date(Date.now() - 6 * 86400000)) + '" onchange="xtDessiner()" style="' + sel + '"> → <input type="date" id="xt-au" value="' + xtIso(new Date()) + '" onchange="xtDessiner()" style="' + sel + '"></span>'
    +     (xtStaff() ? '<select id="xt-cli" onchange="xtDessiner()" style="' + sel + ';max-width:200px"><option value="">Tous les clients</option></select>' : '')
    +     (xtStaff() ? '<select id="xt-ch" onchange="xtDessiner()" style="' + sel + ';max-width:180px"><option value="">Tous les chauffeurs</option></select>' : '')
    +     '<select id="xt-statut" onchange="xtDessiner()" style="' + sel + '"><option value="">Tous les statuts</option><option value="sansannules">Sans les annulés</option><option value="termines">Terminés</option><option value="avenir">À venir / en cours</option><option value="annules">Annulés</option><option value="noshow">No-show</option></select>'
    +   '</div></div>'
    + '<div id="xt-corps" style="padding:16px 18px;overflow:auto">Chargement des transferts…</div>'
    + '<div style="padding:12px 18px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:8px"><button class="btn btn-p" id="xt-dl" onclick="xtTelecharger()" disabled><i class="fas fa-file-excel"></i> Télécharger le fichier Excel</button></div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  XT.L = await xtSource();
  if (!document.getElementById('xt-ov')) return;
  if (xtStaff()) {
    const vus = {};
    XT.L.forEach(function(c){ const n = (c.client || '').trim(); if (n && !vus[n.toUpperCase()]) vus[n.toUpperCase()] = n; });
    document.getElementById('xt-cli').innerHTML = '<option value="">Tous les clients</option>' + Object.keys(vus).map(function(k){ return vus[k]; }).sort(function(a, b){ return a.localeCompare(b, 'fr'); }).map(function(n){ return '<option value="' + E(n) + '">' + E(n) + '</option>'; }).join('');
    const chs = Array.from(new Set(XT.L.map(function(c){ return (c.chauffeur || '').trim(); }).filter(Boolean))).sort(function(a, b){ return a.localeCompare(b, 'fr'); });
    document.getElementById('xt-ch').innerHTML = '<option value="">Tous les chauffeurs</option>' + chs.map(function(n){ return '<option value="' + E(n) + '">' + E(n) + '</option>'; }).join('');
  }
  xtDessiner();
};
window.xtTypeChange = function() {
  const t = (document.getElementById('xt-type') || {}).value;
  document.getElementById('xt-perso').style.display = t === 'perso' ? 'inline-flex' : 'none';
  document.getElementById('xt-date').style.display = t === 'perso' ? 'none' : '';
  xtDessiner();
};
function xtSynthese(L) {
  const n = L.length, ns = L.filter(function(c){ return c.statut === 'noshow'; }).length, an = L.filter(function(c){ return c.statut === 'annulee'; }).length;
  const ret = L.map(function(c){ const d = c.datetime ? new Date(c.datetime) : null; return d && !isNaN(d) ? xtMin(d.toISOString(), c.heureSurPlace) : null; }).filter(function(x){ return x != null; });
  const aLheure = ret.filter(function(x){ return x <= 5; }).length;
  const km = L.reduce(function(s, c){ return s + (parseFloat(c.kmBord) || parseFloat(c.trajetKm) || 0); }, 0);
  const pax = L.reduce(function(s, c){ const p = xtPassagers(c); return s + (p.length || parseInt(c.pax) || 0); }, 0);
  const abs = L.reduce(function(s, c){ return s + xtPassagers(c).filter(function(p){ return !p.present; }).length; }, 0);
  return { n: n, ns: ns, an: an, pax: pax, abs: abs, km: km, retMoy: ret.length ? Math.round(ret.reduce(function(s, x){ return s + Math.max(0, x); }, 0) / ret.length) : null, ponct: ret.length ? Math.round(aLheure / ret.length * 100) : null };
}
window.xtDessiner = function() {
  const box = document.getElementById('xt-corps'); if (!box) return;
  const L = xtFiltrer(), S = xtSynthese(L), P = XT.periode;
  const kpi = function(t, v, s){ return '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px"><div style="font-size:11px;color:var(--muted)">' + t + '</div><div style="font-size:18px;font-weight:800;margin-top:2px">' + v + '</div>' + (s ? '<div style="font-size:11px;color:var(--muted)">' + s + '</div>' : '') + '</div>'; };
  const th = 'text-align:left;padding:7px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border);white-space:nowrap';
  const td = 'padding:7px;font-size:12px;border-bottom:1px solid var(--border);vertical-align:top';
  box.innerHTML = '<div style="font-size:13px;color:var(--muted);margin-bottom:10px">' + E(P.label) + '</div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px">'
    + kpi('Transferts', S.n, S.an ? S.an + ' annulé(s)' : '') + kpi('Passagers', S.pax, S.abs ? '❌ ' + S.abs + ' absent(s)' : '') + kpi('No-show', S.ns)
    + kpi('Ponctualité', S.ponct == null ? '—' : S.ponct + ' %', S.retMoy == null ? '' : 'retard moyen ' + S.retMoy + ' min') + kpi('Kilomètres', Math.round(S.km).toLocaleString('fr-FR'))
    + '</div>'
    + (L.length ? '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Date</th><th style="' + th + '">Heure</th><th style="' + th + '">Passagers</th><th style="' + th + '">Trajet</th><th style="' + th + '">Chauffeur</th><th style="' + th + '">Statut</th><th style="' + th + '">Retard</th></tr></thead><tbody>'
      + L.slice(0, 60).map(function(c){ const o = xtLigne(c, false); return '<tr><td style="' + td + ';white-space:nowrap">' + E(o['Date']) + '</td><td style="' + td + '">' + E(o['Heure']) + '</td><td style="' + td + ';min-width:150px">' + E(o['Passagers (✅ présent / ❌ absent)'] || '—') + '</td><td style="' + td + ';min-width:180px">' + E(o['Départ']) + '<br><span style="color:var(--muted)">→ ' + E(o['Arrivée']) + '</span></td><td style="' + td + '">' + E(o['Chauffeur'] || '—') + '<br><span style="color:var(--muted)">' + E(o['Véhicule']) + '</span></td><td style="' + td + '">' + E(o['Statut']) + (c.statut === 'noshow' ? ' 👻' : '') + '</td><td style="' + td + ';white-space:nowrap">' + (o['Retard chauffeur (min)'] === '' ? '—' : o['Retard chauffeur (min)'] + ' min') + '</td></tr>'; }).join('')
      + '</tbody></table></div>' + (L.length > 60 ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">Aperçu des 60 premiers — le fichier Excel contient les ' + L.length + ' transferts.</div>' : '')
      : '<div style="padding:24px;text-align:center;color:var(--muted)">Aucun transfert sur cette période.</div>')
    + '<div style="margin-top:10px;font-size:11px;color:var(--muted);line-height:1.5">Retard = arrivée du chauffeur sur place − heure prévue (« à l\'heure » jusqu\'à 5 min). Heure réelle = prise en charge du client. Distance : GPS client à bord, sinon estimation.' + (xtStaff() ? '' : ' Les transferts de plus d\'un mois sont inclus si votre compte y a accès.') + '</div>';
  XT.vue = L;
  const b = document.getElementById('xt-dl'); if (b) b.disabled = !L.length;
};
window.xtTelecharger = async function() {
  const L = XT.vue || []; if (!L.length) return;
  if (!(await gxXlsx())) return;
  const staff = xtStaff(), X = window.XLSX, wb = X.utils.book_new();
  const lignes = L.map(function(c){ return xtLigne(c, staff); });
  const ws = X.utils.json_to_sheet(lignes);
  ws['!cols'] = Object.keys(lignes[0]).map(function(k){ return { wch: Math.min(60, Math.max(k.length + 2, ...lignes.slice(0, 200).map(function(o){ return String(o[k] == null ? '' : o[k]).length + 1; }))) }; });
  ws['!autofilter'] = { ref: ws['!ref'] };
  X.utils.book_append_sheet(wb, ws, 'Transferts');
  const pax = [];
  L.forEach(function(c){ xtPassagers(c).forEach(function(p){ pax.push({ 'Date': c.datetime ? new Date(c.datetime).toLocaleDateString('fr-FR') : '', 'Heure': (c.datetime || '').slice(11, 16), 'Référence': c.ref || '', 'Client': c.client || '', 'Passager': p.nom, 'Présence': p.present ? '✅ Présent' : '❌ Absent', 'N° vol / train': p.vol || c.vol || '', 'Départ': c.depart || c.lieu || '', 'Arrivée': c.arrivee || '', 'Chauffeur': c.chauffeur || '', 'Statut du transfert': xtStatut(c) }); }); });
  if (pax.length) { const wp = X.utils.json_to_sheet(pax); wp['!autofilter'] = { ref: wp['!ref'] }; X.utils.book_append_sheet(wb, wp, 'Passagers'); }
  const S = xtSynthese(L), P = XT.periode;
  const parCli = {};
  L.forEach(function(c){ const k = (c.client || '—').trim(); const a = parCli[k] = parCli[k] || { n: 0, ns: 0, an: 0, km: 0, ca: 0 }; a.n++; if (c.statut === 'noshow') a.ns++; if (c.statut === 'annulee') a.an++; a.km += parseFloat(c.kmBord) || parseFloat(c.trajetKm) || 0; a.ca += parseFloat(c.prix) || 0; });
  const syn = [['Extraction des transferts — MOBILEA'], ['Période', P.label], ['Édité le', new Date().toLocaleString('fr-FR')], [],
    ['Transferts', S.n], ['Annulés', S.an], ['No-show', S.ns], ['Passagers', S.pax], ['Passagers absents', S.abs], ['Ponctualité (≤ 5 min)', S.ponct == null ? '' : S.ponct + ' %'], ['Retard moyen (min)', S.retMoy == null ? '' : S.retMoy], ['Kilomètres', Math.round(S.km)], [],
    ['Par client', 'Transferts', 'Annulés', 'No-show', 'Km', 'Montant TTC (€)']];
  Object.keys(parCli).sort().forEach(function(k){ const a = parCli[k]; syn.push([k, a.n, a.an, a.ns, Math.round(a.km), Math.round(a.ca * 100) / 100]); });
  if (staff) {
    const parCh = {};
    L.forEach(function(c){ if (!c.chauffeur) return; const a = parCh[c.chauffeur] = parCh[c.chauffeur] || { n: 0, ret: [], km: 0 }; a.n++; const d = c.datetime ? new Date(c.datetime) : null; const r = d && !isNaN(d) ? xtMin(d.toISOString(), c.heureSurPlace) : null; if (r != null) a.ret.push(r); a.km += parseFloat(c.kmBord) || parseFloat(c.trajetKm) || 0; });
    syn.push([], ['Par chauffeur', 'Transferts', 'Ponctualité', 'Retard moyen (min)', 'Km', 'Interne / externe']);
    Object.keys(parCh).sort().forEach(function(k){ const a = parCh[k]; syn.push([k, a.n, a.ret.length ? Math.round(a.ret.filter(function(x){ return x <= 5; }).length / a.ret.length * 100) + ' %' : '', a.ret.length ? Math.round(a.ret.reduce(function(s, x){ return s + Math.max(0, x); }, 0) / a.ret.length) : '', Math.round(a.km), xtTypeChauffeur({ chauffeur: k })]); });
  }
  const wsS = X.utils.aoa_to_sheet(syn); wsS['!cols'] = [{ wch: 34 }, { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 10 }, { wch: 26 }];
  X.utils.book_append_sheet(wb, wsS, 'Synthèse');
  const cli = (document.getElementById('xt-cli') || {}).value || (staff ? '' : (SESSION.societe || ''));
  await gxEnregistrer(wb, 'Transferts_' + (cli ? cli.replace(/[^a-z0-9]+/gi, '_') + '_' : '') + P.du + (P.au !== P.du ? '_au_' + P.au : '') + '.xlsx');
};
// Bouton côté client (Mon espace / Historique)
function xtBoutonClient() {
  if (!SESSION || SESSION.role !== 'client') return;
  [['#page-clienthistorique .sec-a', 'xt-btn-h'], ['#page-clientportal #cp-lang-select', 'xt-btn-p']].forEach(function(x){
    const el = document.querySelector(x[0]); if (!el || document.getElementById(x[1])) return;
    const b = document.createElement('button');
    b.id = x[1]; b.type = 'button'; b.className = 'btn btn-s btn-sm';
    b.innerHTML = '<i class="fas fa-file-excel" style="color:#16a34a"></i> Extraction Excel';
    b.onclick = function(){ xtOuvrir(); };
    if (x[1] === 'xt-btn-h') el.prepend(b); else el.parentNode.insertBefore(b, el);
  });
}
window.xtBoutonClient = xtBoutonClient;
