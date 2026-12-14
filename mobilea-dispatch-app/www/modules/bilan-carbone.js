// MOBILEA — module « CO₂ : motorisation, km à bord, bilan carbone » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 10668 à 10750 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════════
//  🌱 VÉHICULES : MOTORISATION, CONSOMMATION ET IMPACT CARBONE
//  - Chaque fiche véhicule (MOBILEA et gérants) : motorisation, consommation
//    (L/100 km et/ou kWh/100 km), carburant, CO₂ carte grise, capacité,
//    mise en service.
//  - CO₂ d'un transfert = km parcourus CLIENT À BORD (GPS du chauffeur entre
//    « à bord » et la dépose) × consommation du véhicule × facteur ADEME.
//    Rien n'est compté hors transfert. Sans GPS : distance estimée
//    départ → arrivée (signalée « estimé »).
//  - Facteurs d'émission ADEME (Base Empreinte, combustion + amont) :
//    gazole 3,10 kg CO₂e/L · essence 2,70 kg CO₂e/L · électricité France
//    0,052 kg CO₂e/kWh.
// ═══════════════════════════════════════════════════════════════════════════
const CO2_FE = { diesel: 3.10, essence: 2.70, elec: 0.052 };
const CO2_MOTOS = [
  ['electrique',   '⚡ Électrique'],
  ['hybride',      '🔋 Hybride'],
  ['hybride_rech', '🔌 Hybride rechargeable'],
  ['diesel',       '⛽ Diesel'],
  ['essence',      '⛽ Essence']
];
const CO2_FINIS = ['terminee', 'facturee', 'payee'];
function co2Num(x) { const n = parseFloat(String(x == null ? '' : x).replace(',', '.')); return isNaN(n) ? null : n; }
function co2MotoNom(m) { const t = CO2_MOTOS.find(function(x){ return x[0] === m; }); return t ? t[1] : ''; }
function co2Fmt(kg) {
  if (kg == null || isNaN(kg)) return '—';
  if (kg >= 1000) return (kg / 1000).toFixed(2).replace('.', ',') + ' t';
  return (kg >= 100 ? Math.round(kg) : Math.round(kg * 10) / 10).toString().replace('.', ',') + ' kg';
}
function co2Norm(s) { return String(s || '').trim().toUpperCase().replace(/[\s-]+/g, ''); }

// Véhicule utilisé pour un transfert : immatriculation notée sur le transfert,
// sinon véhicule attribué au chauffeur.
function co2VehiculeCourse(c, vehicules) {
  const L = vehicules || D.vehicules || [];
  const imm = co2Norm(c.vehImmat || c.immat || '');
  if (imm) { const v = L.find(function(x){ return co2Norm(x.immat) === imm || co2Norm(x._id) === imm; }); if (v) return v; }
  const ch = (c.chauffeur || '').trim();
  if (ch) { const v = L.find(function(x){ return (x.chauffeur || '').trim() === ch; }); if (v) return v; }
  return null;
}
// Km à prendre en compte (client à bord uniquement).
function co2KmCourse(c) {
  const g = co2Num(c.kmBord);
  if (g != null && g > 0) return { km: g, source: c.kmSource || 'gps' };
  const e = co2Num(c.kmEstime);
  if (e != null && e > 0) return { km: e, source: 'estime' };
  const t = co2Num(c.trajetKm);
  if (t != null && t > 0) return { km: t, source: 'estime' };
  return null;
}
// kg CO₂e pour `km` avec le véhicule `v`.
function co2Calcul(km, v) {
  if (!v || !(km > 0)) return null;
  const m = v.motorisation || '';
  const L = co2Num(v.consoL), K = co2Num(v.consoKwh);
  const carb = (m === 'diesel' || m === 'essence') ? m : (v.carburant === 'diesel' ? 'diesel' : 'essence');
  let kg = null, methode = '';
  if (m === 'electrique' && K) { kg = km * K / 100 * CO2_FE.elec; methode = K + ' kWh/100 km'; }
  else if ((m === 'diesel' || m === 'essence' || m === 'hybride') && L) { kg = km * L / 100 * CO2_FE[carb]; methode = String(L).replace('.', ',') + ' L/100 km'; }
  else if (m === 'hybride_rech' && (L || K)) {
    kg = km * ((L || 0) / 100 * CO2_FE[carb] + (K || 0) / 100 * CO2_FE.elec);
    methode = (L ? String(L).replace('.', ',') + ' L' : '') + (L && K ? ' + ' : '') + (K ? K + ' kWh' : '') + '/100 km';
  }
  if (kg == null) {
    const g = co2Num(v.co2Gkm);
    if (g) { kg = km * g / 1000; methode = g + ' g/km (carte grise)'; }
  }
  return kg == null ? null : { kg: Math.round(kg * 100) / 100, methode: methode };
}
// CO₂ d'un transfert terminé : { kg, km, source, v, methode } ou { manque }.
function co2Course(c, vehicules) {
  if (!c || CO2_FINIS.indexOf(c.statut) < 0) return null;
  const k = co2KmCourse(c);
  const v = co2VehiculeCourse(c, vehicules);
  if (!k) return { manque: 'km' , v: v };
  if (!v) return { manque: 'vehicule', km: k.km, source: k.source };
  const r = co2Calcul(k.km, v);
  if (!r) return { manque: 'conso', km: k.km, source: k.source, v: v };
  return { kg: r.kg, km: k.km, source: k.source, v: v, methode: r.methode };
}
window.co2Course = co2Course;

// ─── bloc d'origine : lignes 10751 à 10818 de app.js (version du 14/12/2026, 14 modules) ───
// ── Champs de la fiche véhicule (admin et gérant) ──────────────────────────
function co2ChampsHtml(px, v, styleIn) {
  v = v || {};
  const st = styleIn || 'width:100%;box-sizing:border-box';
  const champ = function(lab, inner, id) { return '<div class="fld" id="' + id + '" style="margin-bottom:10px"><label style="display:block;font-size:12px;margin-bottom:4px">' + lab + '</label>' + inner + '</div>'; };
  const val = function(x) { return x == null ? '' : E(String(x)); };
  return '<div id="' + px + '-co2" style="border:1px solid rgba(34,197,94,0.35);border-radius:10px;padding:12px;margin:10px 0;background:rgba(34,197,94,0.06)">'
    + '<div style="font-size:12px;font-weight:800;color:#16a34a;margin-bottom:8px">🌱 Motorisation et impact carbone</div>'
    + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">'
    + CO2_MOTOS.map(function(m){ return '<label style="display:flex;align-items:center;gap:5px;font-size:12px;border:1px solid rgba(0,0,0,0.12);border-radius:8px;padding:6px 8px;cursor:pointer"><input type="radio" name="' + px + '-moto" value="' + m[0] + '"' + (v.motorisation === m[0] ? ' checked' : '') + ' onchange="co2MajChamps(\'' + px + '\')"> ' + m[1] + '</label>'; }).join('')
    + '</div>'
    + champ('Carburant du moteur thermique', '<select id="' + px + '-carb" style="' + st + '"><option value="essence"' + (v.carburant !== 'diesel' ? ' selected' : '') + '>Essence</option><option value="diesel"' + (v.carburant === 'diesel' ? ' selected' : '') + '>Diesel</option></select>', px + '-f-carb')
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   champ('Consommation carburant (L/100 km)', '<input type="number" step="0.1" min="0" id="' + px + '-consoL" value="' + val(v.consoL) + '" placeholder="ex : 8,2" style="' + st + '">', px + '-f-consoL')
    +   champ('Consommation électrique (kWh/100 km)', '<input type="number" step="0.1" min="0" id="' + px + '-consoKwh" value="' + val(v.consoKwh) + '" placeholder="ex : 18" style="' + st + '">', px + '-f-consoKwh')
    + '</div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +   champ('Émissions CO₂ carte grise (g/km)', '<input type="number" step="1" min="0" id="' + px + '-co2gkm" value="' + val(v.co2Gkm) + '" placeholder="case V.7" style="' + st + '">', px + '-f-co2')
    +   champ('Capacité (places passagers)', '<input type="number" step="1" min="1" id="' + px + '-capa" value="' + val(v.capacite) + '" placeholder="ex : 7" style="' + st + '">', px + '-f-capa')
    + '</div>'
    + champ('Date de mise en service', '<input type="date" id="' + px + '-mes" value="' + val(v.miseEnService) + '" style="' + st + '">', px + '-f-mes')
    + '<div style="font-size:11px;color:#6b7280;line-height:1.5">CO₂ compté uniquement pendant les transferts (client à bord), avec les facteurs ADEME : gazole 3,10 kg/L · essence 2,70 kg/L · électricité 0,052 kg/kWh.</div>'
    + '</div>';
}
window.co2MajChamps = function(px) {
  const sel = document.querySelector('input[name="' + px + '-moto"]:checked');
  const m = sel ? sel.value : '';
  const vis = function(id, on) { const el = document.getElementById(px + '-f-' + id); if (el) el.style.display = on ? '' : 'none'; };
  vis('carb', m === 'hybride' || m === 'hybride_rech');
  vis('consoL', m !== 'electrique');
  vis('consoKwh', m === 'electrique' || m === 'hybride_rech' || !m);
};
function co2LireChamps(px) {
  const g = function(id) { const el = document.getElementById(px + '-' + id); return el ? String(el.value || '').trim() : ''; };
  const sel = document.querySelector('input[name="' + px + '-moto"]:checked');
  if (!document.getElementById(px + '-co2')) return {};
  const m = sel ? sel.value : '';
  const n = function(x) { const v = co2Num(x); return v == null || v < 0 ? '' : v; };
  return {
    motorisation: m,
    carburant: (m === 'diesel' || m === 'essence') ? m : ((m === 'hybride' || m === 'hybride_rech') ? (g('carb') || 'essence') : (m === 'electrique' ? 'electricite' : '')),
    consoL: m === 'electrique' ? '' : n(g('consoL')),
    consoKwh: (m === 'electrique' || m === 'hybride_rech') ? n(g('consoKwh')) : '',
    co2Gkm: n(g('co2gkm')),
    capacite: n(g('capa')),
    miseEnService: g('mes')
  };
}
window.co2LireChamps = co2LireChamps;

// Fiche véhicule ADMIN : ajoute le bloc dans la fenêtre existante.
function co2InjecterModalAdmin(id) {
  try {
    const box = document.querySelector('#mo-vehicule .mo-b'); if (!box) return;
    const old = document.getElementById('vh-co2'); if (old) old.remove();
    const v = id ? ((D.vehicules || []).find(function(x){ return x._id === id; }) || {}) : {};
    const ancre = document.getElementById('vh-societe');
    const blocAvant = ancre ? ancre.closest('.fld') : null;
    const tmp = document.createElement('div'); tmp.innerHTML = co2ChampsHtml('vh', v);
    const bloc = tmp.firstChild;
    if (blocAvant && blocAvant.parentNode === box) box.insertBefore(bloc, blocAvant); else box.appendChild(bloc);
    const kmLab = document.querySelector('#mo-vehicule label[for="vh-km"]') || (document.getElementById('vh-km') && document.getElementById('vh-km').previousElementSibling);
    if (kmLab && /^Km$/i.test((kmLab.textContent || '').trim())) kmLab.textContent = 'Kilométrage';
    co2MajChamps('vh');
  } catch (e) { console.warn('[CO2] fiche véhicule', e); }
}
window.co2InjecterModalAdmin = co2InjecterModalAdmin;

// ─── bloc d'origine : lignes 10819 à 10868 de app.js (version du 14/12/2026, 14 modules) ───
// ── Km client à bord, mesurés par le téléphone du chauffeur ────────────────
// Chaque position reçue pendant qu'un de SES transferts est « à bord » ajoute
// la distance parcourue (positions imprécises et sauts aberrants ignorés).
// Gardé dans le téléphone jusqu'à la dépose, puis noté sur le transfert.
function co2SuiviPosition(lat, lng, acc) {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur' || !lat || !lng) return;
    if (acc && acc > 60) return;
    const moi = SESSION.name, id = SESSION.chauffeurId;
    const fuid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || '';
    const c = (D.courses || []).find(function(x){ return x && x.statut === 'onboard' && (x.chauffeur === moi || (id && x.chauffeurId === id) || (fuid && x.chauffeurUid === fuid)); });
    if (!c) return;
    let all = {};
    try { all = JSON.parse(localStorage.getItem('mbl_kmbord') || '{}') || {}; } catch (e) {}
    const s = all[c._id] || { km: 0 };
    const now = Date.now();
    if (s.lat != null) {
      const d = distanceKm(s.lat, s.lng, lat, lng);
      const dt = Math.max(1, (now - (s.at || now)) / 1000);
      if (d < 0.01) return;                      // < 10 m : bruit GPS, on ne bouge pas le point
      if (d / dt * 3600 <= 200) s.km = (s.km || 0) + d;   // > 200 km/h : saut aberrant ignoré
    }
    s.lat = lat; s.lng = lng; s.at = now;
    all[c._id] = s;
    // Ménage : transferts de plus de 3 jours
    Object.keys(all).forEach(function(k){ if (all[k].at && now - all[k].at > 3 * 86400000) delete all[k]; });
    try { localStorage.setItem('mbl_kmbord', JSON.stringify(all)); } catch (e) {}
  } catch (e) {}
}
window.co2SuiviPosition = co2SuiviPosition;
// À la dépose / fin : noter les km client à bord sur le transfert (écriture
// séparée du changement de statut, pour ne jamais le bloquer).
async function co2EnregistrerKmBord(courseId) {
  try {
    let all = {};
    try { all = JSON.parse(localStorage.getItem('mbl_kmbord') || '{}') || {}; } catch (e) {}
    const s = all[courseId];
    const c = (D.courses || []).find(function(x){ return x._id === courseId; }) || {};
    const maj = {};
    if (s && s.km > 0.2 && !(co2Num(c.kmBord) > 0)) { maj.kmBord = Math.round(s.km * 10) / 10; maj.kmSource = 'gps'; }
    if (!c.vehImmat) {
      const moi = (D.chauffeurs || []).find(function(x){ return x._id === SESSION.chauffeurId; });
      if (moi && moi.vehImmatJour) maj.vehImmat = moi.vehImmatJour;
    }
    if (Object.keys(maj).length) await fbUpdate('courses', courseId, maj);
    if (s && maj.kmBord) { delete all[courseId]; try { localStorage.setItem('mbl_kmbord', JSON.stringify(all)); } catch (e) {} }
  } catch (e) { console.warn('[CO2] km à bord', e); }
}
window.co2EnregistrerKmBord = co2EnregistrerKmBord;

// ─── bloc d'origine : lignes 10869 à 10952 de app.js (version du 14/12/2026, 14 modules) ───
// ── Compléter les km manquants (dispatch / admin) ─────────────────────────
// 1) historique GPS du chauffeur : points du transfert « à bord » ;
// 2) sinon distance estimée départ → arrivée (itinéraire Google, gardé en cache) ;
// 3) sinon ligne droite × 1,3 entre les coordonnées.
const _co2TraceCache = {};
async function co2KmDepuisTrace(c) {
  const chId = c.chauffeurId || (((D.chauffeurs || []).find(function(x){ return (x.prenom + (x.nom ? ' ' + x.nom : '')) === c.chauffeur; }) || {})._id);
  const debut = Date.parse(c.heureOnboard || '');
  if (!chId || isNaN(debut)) return null;
  const fin = Date.parse(c.heureDepose || c.heureTerminee || '') || (debut + 6 * 3600000);
  const p2 = function(n){ return String(n).padStart(2, '0'); };
  const jours = [];
  for (let t = debut; t <= fin + 3600000; t += 86400000) { const d = new Date(t); jours.push('' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate())); }
  const dF = new Date(fin); const jf = '' + dF.getFullYear() + p2(dF.getMonth() + 1) + p2(dF.getDate()); if (jours.indexOf(jf) < 0) jours.push(jf);
  let pts = [];
  for (const j of jours) {
    const k = chId + '/' + j;
    if (!(k in _co2TraceCache)) {
      try {
        const r = await fetch(FB_URL + '/gps_trails/' + encodeURIComponent(chId) + '/' + j + '.json' + authParam(await getAuthToken()));
        _co2TraceCache[k] = r.ok ? (await r.json() || {}) : {};
      } catch (e) { _co2TraceCache[k] = {}; }
    }
    pts = pts.concat(Object.values(_co2TraceCache[k] || {}));
  }
  pts = pts.filter(function(p){ const t = Date.parse(p.at || ''); return p && p.lat && !isNaN(t) && t >= debut - 60000 && t <= fin + 120000; })
    .sort(function(a, b){ return Date.parse(a.at) - Date.parse(b.at); });
  const bord = pts.filter(function(p){ return p.c === c._id ? p.st === 'onboard' : !p.c; });
  if (bord.length < 2) return null;
  let km = 0;
  for (let i = 1; i < bord.length; i++) {
    const d = distanceKm(bord[i - 1].lat, bord[i - 1].lng, bord[i].lat, bord[i].lng);
    const dt = Math.max(1, (Date.parse(bord[i].at) - Date.parse(bord[i - 1].at)) / 1000);
    if (d / dt * 3600 <= 200) km += d;
  }
  return km > 0.2 ? Math.round(km * 10) / 10 : null;
}
async function co2KmEstime(c) {
  const dep = c.depart || c.lieu || '', arr = c.arrivee || '';
  if (dep && arr && window.google && google.maps && google.maps.DistanceMatrixService) {
    try {
      const res = await new Promise(function(ok){ new google.maps.DistanceMatrixService().getDistanceMatrix({ origins: [dep], destinations: [arr], travelMode: 'DRIVING' }, function(r, st){ ok(st === 'OK' ? r : null); }); });
      const e = res && res.rows && res.rows[0] && res.rows[0].elements[0];
      if (e && e.status === 'OK' && e.distance) return Math.round(e.distance.value / 100) / 10;
    } catch (e) {}
  }
  const a = co2Num(c.pickupLat), b = co2Num(c.pickupLng), x = co2Num(c.dropLat), y = co2Num(c.dropLng);
  if (a && b && x && y) return Math.round(distanceKm(a, b, x, y) * 1.3 * 10) / 10;
  return null;
}
async function co2CompleterKm(courses, max) {
  if (!SESSION || ['admin', 'dispatch'].indexOf(SESSION.role) < 0) return 0;
  const aFaire = (courses || []).filter(function(c){ return c && CO2_FINIS.indexOf(c.statut) >= 0 && c.type !== 'mad' && !co2KmCourse(c) && !c._co2Essai; }).slice(0, max || 40);
  let n = 0;
  for (const c of aFaire) {
    c._co2Essai = true;
    try {
      let maj = null;
      const g = await co2KmDepuisTrace(c);
      if (g) maj = { kmBord: g, kmSource: 'gps_trace' };
      else { const e = await co2KmEstime(c); if (e) maj = { kmEstime: e, kmSource: 'estime' }; }
      if (maj) {
        Object.assign(c, maj); n++;
        if ((D.courses || []).some(function(x){ return x._id === c._id; })) await fbUpdate('courses', c._id, maj);
        else { try { await fetch(FB_URL + '/courses_archive/' + encodeURIComponent(c._id) + '.json' + authParam(await getAuthToken()), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(maj) }); } catch (e) {} }
      }
    } catch (e) {}
  }
  return n;
}
window.co2CompleterKm = co2CompleterKm;
// Dispatch / admin : complète en arrière-plan les transferts qui viennent de se terminer.
function co2PlanifierCompletion() {
  if (window._co2Planif || !SESSION || ['admin', 'dispatch'].indexOf(SESSION.role) < 0) return;
  window._co2Planif = setTimeout(async function(){
    window._co2Planif = null;
    try {
      const recents = (D.courses || []).filter(function(c){ return CO2_FINIS.indexOf(c.statut) >= 0 && Date.parse(c.heureTerminee || c.updatedAt || '') > Date.now() - 3 * 86400000; });
      await co2CompleterKm(recents, 10);
    } catch (e) {}
  }, 120000);
}
window.co2PlanifierCompletion = co2PlanifierCompletion;

// ─── bloc d'origine : lignes 10953 à 10981 de app.js (version du 14/12/2026, 14 modules) ───
// ── Bloc CO₂ dans la fiche d'un transfert ──────────────────────────────────
function co2BlocCourse(c) {
  const r = co2Course(c);
  if (!r) return '';
  const src = { gps: 'GPS client à bord', gps_trace: 'GPS client à bord', estime: 'distance estimée' };
  let corps;
  if (r.kg != null) {
    corps = '<b style="font-size:15px">' + co2Fmt(r.kg) + ' CO₂e</b> · ' + String(r.km).replace('.', ',') + ' km (' + (src[r.source] || r.source) + ')'
      + '<div style="font-size:11px;color:#6b7280;margin-top:2px">' + E(((r.v.marque || '') + ' ' + (r.v.modele || '')).trim()) + (r.v.immat ? ' · ' + E(r.v.immat) : '') + ' · ' + co2MotoNom(r.v.motorisation) + ' · ' + E(r.methode) + '</div>';
  } else if (r.manque === 'km') {
    corps = 'Km client à bord inconnus. <button class="btn btn-ghost btn-xs" onclick="co2CalculerCourse(\'' + c._id + '\')">Calculer</button>';
  } else if (r.manque === 'vehicule') {
    corps = String(r.km).replace('.', ',') + ' km · véhicule du transfert inconnu (immatriculation non trouvée dans Gestion des véhicules)';
  } else {
    corps = String(r.km).replace('.', ',') + ' km · consommation à renseigner dans la fiche du véhicule ' + E((r.v && (r.v.immat || r.v.marque)) || '');
  }
  return '<div id="co2-bloc-' + c._id + '" style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.35);border-radius:10px;padding:10px 12px;margin-bottom:14px;font-size:13px"><span style="color:#16a34a;font-weight:800">🌱 Impact carbone</span> — ' + corps + '</div>';
}
window.co2BlocCourse = co2BlocCourse;
window.co2CalculerCourse = async function(id) {
  const c = (D.courses || []).find(function(x){ return x._id === id; }); if (!c) return;
  delete c._co2Essai;
  showToast('Calcul des km…');
  const n = await co2CompleterKm([c], 1);
  const el = document.getElementById('co2-bloc-' + id);
  if (el) el.outerHTML = co2BlocCourse(c);
  showToast(n ? '🌱 CO₂ calculé' : 'Km introuvables (ni GPS ni adresses exploitables)', !n);
};

// ─── bloc d'origine : lignes 10982 à 11098 de app.js (version du 14/12/2026, 14 modules) ───
// ── Bilan carbone (par client, par véhicule, par mois) ─────────────────────
function co2SourceCourses() {
  try { ensureArchiveLoaded(); } catch (e) {}
  const vus = new Set((D.courses || []).map(function(c){ return c._id; }));
  return (D.courses || []).concat((window._archiveCache || []).filter(function(c){ return !vus.has(c._id); }));
}
function co2Agreger(courses, cle) {
  const m = {};
  courses.forEach(function(c){
    const r = co2Course(c);
    if (!r) return;
    const k = cle(c, r) || '—';
    const a = m[k] = m[k] || { nom: k, n: 0, km: 0, kg: 0, sans: 0 };
    a.n++;
    if (r.kg != null) { a.km += r.km; a.kg += r.kg; } else a.sans++;
  });
  return Object.values(m).sort(function(a, b){ return b.kg - a.kg; });
}
window.co2BilanOuvrir = async function(vehId) {
  if (!SESSION || ['admin', 'dispatch'].indexOf(SESSION.role) < 0) { showToast('Accès réservé au dispatch', true); return; }
  const old = document.getElementById('co2-ov'); if (old) old.remove();
  const auj = new Date();
  const moisDef = auj.getFullYear() + '-' + String(auj.getMonth() + 1).padStart(2, '0');
  const ov = document.createElement('div');
  ov.id = 'co2-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:320;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:820px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">'
    +   '<div style="font-size:16px;font-weight:800">🌱 Bilan carbone des transferts</div>'
    +   '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
    +     (vehId ? '' : '<input type="month" id="co2-mois" value="' + moisDef + '" onchange="co2BilanDessiner()" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px 8px;color:var(--white)">')
    +     '<button class="btn btn-s btn-sm" onclick="co2BilanExporter()"><i class="fas fa-file-excel" style="color:#16a34a"></i> Excel</button>'
    +     '<button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'co2-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button>'
    +   '</div>'
    + '</div>'
    + '<div id="co2-corps" style="padding:16px 18px;overflow:auto">Calcul en cours…</div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  window._co2Bilan = { vehId: vehId || '' };
  co2BilanDessiner();
  // Compléter les km manquants de la période puis redessiner.
  try {
    const n = await co2CompleterKm(co2BilanCourses(), 60);
    if (n && document.getElementById('co2-ov')) co2BilanDessiner();
  } catch (e) {}
};
function co2BilanCourses() {
  const B = window._co2Bilan || {};
  const toutes = co2SourceCourses().filter(function(c){ return CO2_FINIS.indexOf(c.statut) >= 0 && c.type !== 'mad'; });
  if (B.vehId) {
    const v = (D.vehicules || []).find(function(x){ return x._id === B.vehId; });
    const lim = new Date(); lim.setMonth(lim.getMonth() - 11, 1);
    const d1 = lim.getFullYear() + '-' + String(lim.getMonth() + 1).padStart(2, '0');
    return toutes.filter(function(c){ return String(c.datetime || '').slice(0, 7) >= d1 && co2VehiculeCourse(c) === v; });
  }
  const m = (document.getElementById('co2-mois') || {}).value || '';
  return toutes.filter(function(c){ return String(c.datetime || '').slice(0, 7) === m; });
}
window.co2BilanDessiner = function() {
  const box = document.getElementById('co2-corps'); if (!box) return;
  const B = window._co2Bilan || {};
  const L = co2BilanCourses();
  const th = 'text-align:left;padding:7px 8px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border)';
  const td = 'padding:7px 8px;font-size:12px;border-bottom:1px solid var(--border)';
  const table = function(titre, lignes, col) {
    if (!lignes.length) return '';
    return '<div style="font-size:13px;font-weight:800;margin:14px 0 6px">' + titre + '</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>'
      + '<th style="' + th + '">' + col + '</th><th style="' + th + ';text-align:right">Transferts</th><th style="' + th + ';text-align:right">Km à bord</th><th style="' + th + ';text-align:right">CO₂e</th><th style="' + th + ';text-align:right">Par transfert</th></tr></thead><tbody>'
      + lignes.map(function(a){ const nk = a.n - a.sans; return '<tr><td style="' + td + '">' + E(a.nom) + (a.sans ? ' <span style="color:#f59e0b;font-size:11px">(' + a.sans + ' sans données)</span>' : '') + '</td><td style="' + td + ';text-align:right">' + a.n + '</td><td style="' + td + ';text-align:right">' + Math.round(a.km).toLocaleString('fr-FR') + '</td><td style="' + td + ';text-align:right;font-weight:700;color:#16a34a">' + co2Fmt(a.kg) + '</td><td style="' + td + ';text-align:right">' + (nk ? co2Fmt(a.kg / nk) : '—') + '</td></tr>'; }).join('')
      + '</tbody></table></div>';
  };
  const tot = co2Agreger(L, function(){ return 'Total'; })[0] || { n: 0, km: 0, kg: 0, sans: 0 };
  let h = '';
  if (B.vehId) {
    const v = (D.vehicules || []).find(function(x){ return x._id === B.vehId; }) || {};
    h += '<div style="font-size:13px;margin-bottom:6px"><b>' + E(((v.marque || '') + ' ' + (v.modele || '')).trim()) + '</b> ' + E(v.immat || '') + ' · ' + (co2MotoNom(v.motorisation) || '<span style="color:#f59e0b">motorisation à renseigner</span>') + '</div>';
  }
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">'
    + [['Transferts', String(tot.n)], ['Km client à bord', Math.round(tot.km).toLocaleString('fr-FR') + ' km'], ['CO₂e total', co2Fmt(tot.kg)], ['Sans données', String(tot.sans)]]
      .map(function(x){ return '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px"><div style="font-size:11px;color:var(--muted)">' + x[0] + '</div><div style="font-size:18px;font-weight:800;margin-top:2px">' + x[1] + '</div></div>'; }).join('')
    + '</div>';
  if (!L.length) h += '<div style="padding:20px;text-align:center;color:var(--muted)">Aucun transfert terminé sur cette période.</div>';
  if (B.vehId) h += table('Par mois', co2Agreger(L, function(c){ return String(c.datetime || '').slice(0, 7); }).sort(function(a, b){ return b.nom.localeCompare(a.nom); }), 'Mois');
  else {
    h += table('Par client', co2Agreger(L, function(c){ return (c.client || '').trim() || '—'; }), 'Client');
    h += table('Par véhicule', co2Agreger(L, function(c, r){ return r.v ? (((r.v.marque || '') + ' ' + (r.v.modele || '')).trim() + (r.v.immat ? ' · ' + r.v.immat : '')) : 'Véhicule inconnu'; }), 'Véhicule');
  }
  if (tot.sans) h += '<div style="margin-top:12px;font-size:11px;color:#b45309">« Sans données » : km introuvables, véhicule non reconnu ou consommation non renseignée dans la fiche du véhicule.</div>';
  h += '<div style="margin-top:10px;font-size:11px;color:var(--muted)">Km comptés uniquement client à bord. Facteurs ADEME : gazole 3,10 kg CO₂e/L · essence 2,70 kg/L · électricité 0,052 kg/kWh.</div>';
  box.innerHTML = h;
};
window.co2BilanExporter = async function() {
  if (typeof gxXlsx !== 'function' || !(await gxXlsx())) { showToast('Module Excel indisponible', true); return; }
  const L = co2BilanCourses();
  if (!L.length) { showToast('Aucun transfert sur cette période', true); return; }
  const src = { gps: 'GPS', gps_trace: 'GPS', estime: 'Estimé' };
  const det = L.map(function(c){
    const r = co2Course(c) || {};
    const j = String(c.datetime || '').slice(0, 10).split('-');
    return {
      'Date': j.length === 3 ? j[2] + '/' + j[1] + '/' + j[0] : '', 'Client': c.client || '', 'Réf.': c.ref || '',
      'Départ': c.depart || c.lieu || '', 'Arrivée': c.arrivee || '', 'Chauffeur': c.chauffeur || '',
      'Véhicule': r.v ? (((r.v.marque || '') + ' ' + (r.v.modele || '')).trim()) : '', 'Immatriculation': r.v ? (r.v.immat || '') : '',
      'Motorisation': r.v ? co2MotoNom(r.v.motorisation).replace(/^[^A-Za-zÀ-ÿ]+/, '') : '',
      'Km client à bord': r.km != null ? r.km : '', 'Source km': src[r.source] || '',
      'kg CO₂e': r.kg != null ? r.kg : '', 'Calcul': r.methode || (r.manque ? 'manque : ' + r.manque : '')
    };
  });
  const parCli = co2Agreger(L, function(c){ return (c.client || '').trim() || '—'; }).map(function(a){ return { 'Client': a.nom, 'Transferts': a.n, 'Km client à bord': Math.round(a.km * 10) / 10, 'kg CO₂e': Math.round(a.kg * 100) / 100, 'Sans données': a.sans }; });
  const X = window.XLSX, wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(parCli), 'Par client');
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(det), 'Détail');
  const B = window._co2Bilan || {};
  const nom = 'Bilan_carbone_' + (B.vehId ? 'vehicule_12_mois' : ((document.getElementById('co2-mois') || {}).value || '')) + '.xlsx';
  await gxEnregistrer(wb, nom);
};

