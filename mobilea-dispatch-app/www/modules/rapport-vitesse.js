// MOBILEA — module « Rapport vitesse par chauffeur » (bloc du milieu de app.js), extrait le 14/12/2026.
// Bouton « Rapport vitesse » de l'historique de la carte des chauffeurs. Contenu identique, déclarations seulement.
// Chargé juste après app.js, avant les autres modules (ordre d'origine du fichier). Lecture seule : aucune écriture serveur.
// Aucun envoi de notification. app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ═══════════════════════════════════════════════════════════════════════════
//  📊 RAPPORT VITESSE PAR CHAUFFEUR — à partir de l'historique GPS (gps_trails)
//  Pour chaque chauffeur : km parcourus, vitesse moyenne (en mouvement),
//  vitesse maximale enregistrée par le GPS, durée en mouvement, trajets
//  (heure, position, vitesse). Filtres jour / semaine / mois / chauffeur /
//  véhicule. Volontairement SANS comptage de « dépassements » : le GPS ne
//  connaît pas la limitation de la route, et la CNIL exclut l'usage de la
//  géolocalisation pour contrôler le respect des limitations de vitesse.
//  Accès : admin, dispatch, gérant (option « Suivi », SES chauffeurs).
//  Les résumés des journées passées sont gardés sur l'appareil (IndexedDB,
//  90 jours) pour ne pas retélécharger l'historique à chaque ouverture.
// ═══════════════════════════════════════════════════════════════════════════
const VR = { gen: 0, data: {}, noms: {}, periode: null, chargement: false };
const VR_CACHE_V = 1;
function vrP2(n) { return String(n).padStart(2, '0'); }
function vrJourCle(d) { return '' + d.getFullYear() + vrP2(d.getMonth() + 1) + vrP2(d.getDate()); }
function vrJourIso(k) { return k.slice(0, 4) + '-' + k.slice(4, 6) + '-' + k.slice(6, 8); }
function vrJourFr(k) { return k.slice(6, 8) + '/' + k.slice(4, 6) + '/' + k.slice(0, 4); }
function vrAcces() {
  if (!SESSION) return false;
  if (SESSION.role === 'admin' || SESSION.role === 'dispatch') return true;
  try { return gOpt('suivi'); } catch (e) { return false; }
}
// Jours de la période (jour, semaine lundi → dimanche, mois), jamais après aujourd'hui.
function vrPeriode(type, refIso) {
  const ref = new Date((refIso || new Date().toISOString().slice(0, 10)) + 'T12:00:00');
  let d0 = new Date(ref), d1 = new Date(ref), label = '';
  if (type === 'semaine') {
    const dec = (ref.getDay() + 6) % 7; d0.setDate(ref.getDate() - dec); d1 = new Date(d0); d1.setDate(d0.getDate() + 6);
    label = 'Semaine du ' + d0.toLocaleDateString('fr-FR') + ' au ' + d1.toLocaleDateString('fr-FR');
  } else if (type === 'mois') {
    d0 = new Date(ref.getFullYear(), ref.getMonth(), 1, 12); d1 = new Date(ref.getFullYear(), ref.getMonth() + 1, 0, 12);
    label = ref.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    label = label.charAt(0).toUpperCase() + label.slice(1);
  } else label = ref.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const auj = vrJourCle(new Date()), jours = [];
  for (const d = new Date(d0); d <= d1; d.setDate(d.getDate() + 1)) { const k = vrJourCle(d); if (k <= auj) jours.push(k); }
  return { type: type, ref: refIso, jours: jours, label: label };
}
// Cap (0 = Nord, 90 = Est) entre deux points, et son nom.
function vrCap(a, b) {
  const r = Math.PI / 180, y = Math.sin((b.lng - a.lng) * r) * Math.cos(b.lat * r);
  const x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lng - a.lng) * r);
  return Math.round((Math.atan2(y, x) / r + 360) % 360);
}
function vrDir(deg) { return deg == null ? '' : ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(deg / 45) % 8]; }
function vrDuree(ms) { return htDur((ms || 0) / 60000); }
function vrPos(lat, lng) { return (Math.round(lat * 1e4) / 1e4) + ', ' + (Math.round(lng * 1e4) / 1e4); }
// Véhicule d'un point : immatriculation enregistrée avec le point, sinon le véhicule attribué au chauffeur.
function vrVehicule(v, nomCh) {
  const L = D.vehicules || [];
  if (v) {
    const x = L.find(function(o){ return o.immat === v || o._id === v || (o.immat && co2Norm(o.immat) === co2Norm(v)); });
    return x ? (x.immat || v) : v;
  }
  const y = nomCh ? L.find(function(o){ return (o.chauffeur || '').trim() === nomCh; }) : null;
  return y ? (y.immat || '') : '';
}
function vrVehNom(imm) {
  if (!imm) return 'Non renseigné';
  const x = (D.vehicules || []).find(function(o){ return o.immat === imm; });
  return x ? ((x.marque || '') + ' ' + (x.modele || '')).trim() + ' · ' + imm : imm;
}
// Analyse d'une journée : statistiques par véhicule + liste des trajets.
function vrAnalyserJour(data, jour, nomCh) {
  const pts = htNettoyer(data, vrJourIso(jour));
  const res = { parVeh: {}, trajets: [] };
  if (pts.length < 2) return { resume: res, pts: pts };
  pts.forEach(function(p){ p.veh = vrVehicule(p.v, nomCh); });
  const stops = htArrets(pts);
  const dansArret = function(k){ return stops.some(function(s){ return s.i0 <= k - 1 && k <= s.i1; }); };
  const st = function(veh){ return res.parVeh[veh] = res.parVeh[veh] || { km: 0, kmMouv: 0, mouvMs: 0, vmax: 0, vmaxAt: 0, vmaxLat: 0, vmaxLng: 0 }; };
  const vmaxPt = function(o, v, p){ if (v > o.vmax) { o.vmax = v; o.vmaxAt = p.t; o.vmaxLat = p.lat; o.vmaxLng = p.lng; } };
  let tr = null;
  const fermer = function(){ if (tr && tr.km >= 0.3) { tr.km = Math.round(tr.km * 100) / 100; res.trajets.push(tr); } tr = null; };
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (htTrou(a, b)) { fermer(); continue; }
    const d = distanceKm(a.lat, a.lng, b.lat, b.lng), dt = b.t - a.t;
    const o = st(b.veh);
    o.km += d;
    const vSeg = dt > 0 ? d / (dt / 3600000) : 0;
    const roule = dt > 0 && dt <= 300000 && vSeg >= 5;
    if (roule) { o.mouvMs += dt; o.kmMouv += d; }
    // Vitesse instantanée du GPS (précision ≤ 50 m) ; à défaut, vitesse moyenne du segment.
    let v = null;
    if (b.s != null && (b.a == null || b.a <= 50) && b.s <= 200) v = b.s;
    else if (dt >= 10000 && d >= 0.05 && vSeg <= 170) v = Math.round(vSeg);
    if (v != null) vmaxPt(o, v, b);
    if (dansArret(k)) { fermer(); continue; }
    if (!tr) tr = { debut: a.t, fin: a.t, km: 0, mouvMs: 0, vmax: 0, lat0: a.lat, lng0: a.lng, lat1: a.lat, lng1: a.lng, veh: b.veh, c: '' };
    tr.km += d; tr.fin = b.t; tr.lat1 = b.lat; tr.lng1 = b.lng;
    if (roule) tr.mouvMs += dt;
    if (v != null && v > tr.vmax) tr.vmax = v;
    if (b.c && !tr.c) tr.c = b.c;
  }
  fermer();
  Object.keys(res.parVeh).forEach(function(k){ const o = res.parVeh[k]; o.km = Math.round(o.km * 100) / 100; o.kmMouv = Math.round(o.kmMouv * 100) / 100; });
  return { resume: res, pts: pts };
}
// Cache local des journées passées (IndexedDB : n'encombre pas le localStorage de l'app).
function vrIdb() {
  if (window._vrIdbP) return window._vrIdbP;
  window._vrIdbP = new Promise(function(ok){
    try {
      const r = indexedDB.open('mbl_vitesse', 1);
      r.onupgradeneeded = function(){ try { r.result.createObjectStore('jours'); } catch (e) {} };
      r.onsuccess = function(){ ok(r.result); }; r.onerror = function(){ ok(null); }; r.onblocked = function(){ ok(null); };
    } catch (e) { ok(null); }
  });
  return window._vrIdbP;
}
async function vrCacheGet(k) {
  const db = await vrIdb(); if (!db) return null;
  return new Promise(function(ok){ try { const q = db.transaction('jours').objectStore('jours').get(k); q.onsuccess = function(){ ok(q.result || null); }; q.onerror = function(){ ok(null); }; } catch (e) { ok(null); } });
}
async function vrCachePut(k, v) {
  const db = await vrIdb(); if (!db) return;
  try { db.transaction('jours', 'readwrite').objectStore('jours').put(v, k); } catch (e) {}
}
// Même durée de conservation que l'historique GPS (90 jours).
async function vrCachePurger() {
  const db = await vrIdb(); if (!db) return;
  const lim = new Date(); lim.setDate(lim.getDate() - 90); const limite = vrJourCle(lim);
  try {
    const q = db.transaction('jours', 'readwrite').objectStore('jours').openCursor();
    q.onsuccess = function(){ const c = q.result; if (!c) return; const j = String(c.key).split('|')[2] || ''; if (j < limite) c.delete(); c.continue(); };
  } catch (e) {}
}
// Charge les journées d'un chauffeur (cache d'abord, puis une seule requête Firebase pour les jours manquants).
async function vrChargerChauffeur(ch, jours, tok, garderPoints) {
  const auj = vrJourCle(new Date()), nom = ((ch.prenom || '') + (ch.nom ? ' ' + ch.nom : '')).trim();
  const out = { jours: {}, pts: {}, refuse: false };
  const manquants = [];
  for (const j of jours) {
    if (j < auj && !garderPoints) { const c = await vrCacheGet(VR_CACHE_V + '|' + ch._id + '|' + j); if (c) { out.jours[j] = c; continue; } }
    manquants.push(j);
  }
  if (!manquants.length) return out;
  const ap = authParam(tok), base = FB_URL + '/gps_trails/' + encodeURIComponent(ch._id);
  let data = null, ok = false;
  try {
    const q = (ap ? ap + '&' : '?') + 'orderBy=' + encodeURIComponent('"$key"') + '&startAt=' + encodeURIComponent('"' + manquants[0] + '"') + '&endAt=' + encodeURIComponent('"' + manquants[manquants.length - 1] + '"');
    const r = await fetch(base + '.json' + q);
    if (r.ok) { data = (await r.json()) || {}; ok = true; }
  } catch (e) {}
  if (!ok) {
    // Requête par plage refusée : lecture jour par jour.
    data = {}; ok = true;
    for (const j of manquants) {
      try { const r = await fetch(base + '/' + j + '.json' + ap); if (r.ok) data[j] = await r.json(); else { ok = false; out.refuse = r.status === 401 || r.status === 403; } }
      catch (e) { ok = false; }
    }
  }
  for (const j of manquants) {
    const a = vrAnalyserJour(data[j], j, nom);
    out.jours[j] = a.resume;
    if (garderPoints) out.pts[j] = a.pts;
    if (ok && j < auj) vrCachePut(VR_CACHE_V + '|' + ch._id + '|' + j, a.resume);
  }
  return out;
}
// Cumul sur la période pour un chauffeur (filtré par véhicule si demandé).
function vrCumul(chId, veh) {
  const D2 = VR.data[chId] || {}, t = { km: 0, kmMouv: 0, mouvMs: 0, vmax: 0, vmaxAt: 0, vmaxLat: 0, vmaxLng: 0, jours: 0, trajets: 0, parJour: [] };
  Object.keys(D2).sort().forEach(function(j){
    const r = D2[j]; if (!r) return;
    const j0 = { jour: j, km: 0, kmMouv: 0, mouvMs: 0, vmax: 0, trajets: 0 };
    Object.keys(r.parVeh || {}).forEach(function(k){
      if (veh && k !== veh) return;
      const o = r.parVeh[k];
      j0.km += o.km; j0.kmMouv += o.kmMouv; j0.mouvMs += o.mouvMs; if (o.vmax > j0.vmax) j0.vmax = o.vmax;
      if (o.vmax > t.vmax) { t.vmax = o.vmax; t.vmaxAt = o.vmaxAt; t.vmaxLat = o.vmaxLat; t.vmaxLng = o.vmaxLng; }
    });
    j0.trajets = (r.trajets || []).filter(function(x){ return !veh || x.veh === veh; }).length;
    if (j0.km >= 0.3) { t.jours++; t.parJour.push(j0); }
    t.km += j0.km; t.kmMouv += j0.kmMouv; t.mouvMs += j0.mouvMs; t.trajets += j0.trajets;
  });
  t.vmoy = t.mouvMs ? Math.round(t.kmMouv / (t.mouvMs / 3600000)) : 0;
  return t;
}
function vrTrajets(chId, veh) {
  const D2 = VR.data[chId] || {}, L = [];
  Object.keys(D2).sort().forEach(function(j){ ((D2[j] || {}).trajets || []).forEach(function(x){ if (!veh || x.veh === veh) L.push(Object.assign({ jour: j }, x)); }); });
  return L;
}
function vrFiltres() {
  const g = function(id){ return (document.getElementById(id) || {}).value || ''; };
  return { type: g('vr-type') || 'jour', ref: g('vr-date'), ch: g('vr-ch'), veh: g('vr-veh') };
}
function vrSel(id, extra) { return '<select id="' + id + '" ' + (extra || '') + ' style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px 8px;color:var(--white);max-width:220px">'; }
window.vrOuvrir = function(chId) {
  if (!vrAcces()) { showToast('Accès réservé au dispatch (ou gérant avec l\'option Suivi)', true); return; }
  const old = document.getElementById('vr-ov'); if (old) old.remove();
  const chs = _ccChauffeursVisibles().slice().sort(function(a, b){ return ((a.prenom || '') + (a.nom || '')).localeCompare((b.prenom || '') + (b.nom || ''), 'fr'); });
  VR.noms = {}; chs.forEach(function(c){ VR.noms[c._id] = ((c.prenom || '') + (c.nom ? ' ' + c.nom : '')).trim() || 'Sans nom'; });
  const ov = document.createElement('div');
  ov.id = 'vr-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:330;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:980px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;flex-direction:column;gap:10px">'
    +   '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div style="font-size:16px;font-weight:800">📊 Rapport vitesse par chauffeur</div>'
    +   '<button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'vr-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    +   '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
    +     vrSel('vr-type', 'onchange="vrCharger()"') + '<option value="jour">Jour</option><option value="semaine">Semaine</option><option value="mois">Mois</option></select>'
    +     '<input type="date" id="vr-date" onchange="vrCharger()" value="' + new Date().toISOString().slice(0, 10) + '" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px 8px;color:var(--white)">'
    +     vrSel('vr-ch', 'onchange="vrCharger()"') + '<option value="">Tous les chauffeurs</option>' + chs.map(function(c){ return '<option value="' + E(c._id) + '">' + E(VR.noms[c._id]) + '</option>'; }).join('') + '</select>'
    +     vrSel('vr-veh', 'onchange="vrDessiner()"') + '<option value="">Tous les véhicules</option></select>'
    +     '<button class="btn btn-s btn-sm" onclick="vrImprimer()"><i class="fas fa-file-pdf" style="color:#dc2626"></i> PDF</button>'
    +     '<button class="btn btn-s btn-sm" onclick="vrExcel()"><i class="fas fa-file-excel" style="color:#16a34a"></i> Excel</button>'
    +   '</div></div>'
    + '<div id="vr-corps" style="padding:16px 18px;overflow:auto">Chargement…</div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  if (chId) document.getElementById('vr-ch').value = chId;
  vrCachePurger();
  vrCharger();
};
window.vrCharger = async function() {
  const box = document.getElementById('vr-corps'); if (!box) return;
  const f = vrFiltres();
  const gen = ++VR.gen;
  VR.periode = vrPeriode(f.type, f.ref); VR.data = {}; VR.refus = 0;
  if (!VR.periode.jours.length) { box.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted)">Période dans le futur.</div>'; return; }
  let ids = f.ch ? [f.ch] : Object.keys(VR.noms);
  const tok = await getAuthToken();
  // Admin / dispatch : seuls les chauffeurs ayant un historique (lecture des clés uniquement).
  if (!f.ch && SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch')) {
    try { const r = await fetch(FB_URL + '/gps_trails.json' + (authParam(tok) ? authParam(tok) + '&' : '?') + 'shallow=true'); if (r.ok) { const k = (await r.json()) || {}; ids = ids.filter(function(id){ return k[id]; }); } } catch (e) {}
  }
  let fait = 0;
  const etat = function(){ if (gen === VR.gen && document.getElementById('vr-corps')) box.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted)">Lecture de l\'historique GPS… ' + fait + ' / ' + ids.length + ' chauffeur(s)</div>'; };
  etat();
  const file = ids.slice();
  const travail = async function(){
    while (file.length && gen === VR.gen) {
      const id = file.shift(), ch = (D.chauffeurs || []).find(function(c){ return c._id === id; }) || { _id: id, prenom: VR.noms[id] || '' };
      try { const r = await vrChargerChauffeur(ch, VR.periode.jours, tok, false); if (gen !== VR.gen) return; VR.data[id] = r.jours; if (r.refuse) VR.refus++; } catch (e) {}
      fait++; etat();
    }
  };
  await Promise.all([1, 2, 3, 4, 5, 6].map(travail));
  if (gen !== VR.gen) return;
  // Liste des véhicules présents sur la période
  const vehs = {};
  Object.keys(VR.data).forEach(function(id){ Object.keys(VR.data[id]).forEach(function(j){ Object.keys((VR.data[id][j] || {}).parVeh || {}).forEach(function(v){ vehs[v] = 1; }); }); });
  const sv = document.getElementById('vr-veh');
  if (sv) { const cur = sv.value; sv.innerHTML = '<option value="">Tous les véhicules</option>' + Object.keys(vehs).sort().map(function(v){ return '<option value="' + E(v) + '">' + E(vrVehNom(v)) + '</option>'; }).join(''); if (vehs[cur]) sv.value = cur; }
  vrDessiner();
};
window.vrDetail = function(id) { const s = document.getElementById('vr-ch'); if (s) { s.value = id; vrCharger(); } };
window.vrVoirCarte = function(id, jour) {
  const ov = document.getElementById('vr-ov'); if (ov) ov.remove();
  try { gp('cartechauffeurs'); } catch (e) {}
  setTimeout(function(){
    try {
      const sel = document.getElementById('cc-hist-driver'), dt = document.getElementById('cc-hist-date');
      if (sel) { if (![].some.call(sel.options, function(o){ return o.value === id; })) sel.insertAdjacentHTML('beforeend', '<option value="' + E(id) + '">' + E(VR.noms[id] || '') + '</option>'); sel.value = id; }
      const inp = document.getElementById('cc-hist-search'); if (inp) inp.value = VR.noms[id] || '';
      if (dt) dt.value = vrJourIso(jour);
      voirTraceChauffeur();
    } catch (e) {}
  }, 700);
};
window.vrDessiner = function() {
  const box = document.getElementById('vr-corps'); if (!box || !VR.periode) return;
  const f = vrFiltres();
  const th = 'text-align:left;padding:8px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border);white-space:nowrap';
  const td = 'padding:8px;font-size:13px;border-bottom:1px solid var(--border);white-space:nowrap';
  const kmF = function(x){ return Math.round(x).toLocaleString('fr-FR') + ' km'; };
  const kpi = function(L){ return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px">' + L.map(function(x){ return '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px"><div style="font-size:11px;color:var(--muted)">' + x[0] + '</div><div style="font-size:18px;font-weight:800;margin-top:2px">' + x[1] + '</div>' + (x[2] ? '<div style="font-size:11px;color:var(--muted);margin-top:2px">' + x[2] + '</div>' : '') + '</div>'; }).join('') + '</div>'; };
  const vmaxQuand = function(t){ return t.vmaxAt ? new Date(t.vmaxAt).toLocaleDateString('fr-FR') + ' à ' + htH(t.vmaxAt) : ''; };
  let h = '<div style="font-size:13px;color:var(--muted);margin-bottom:10px">' + E(VR.periode.label) + (f.veh ? ' · ' + E(vrVehNom(f.veh)) : '') + '</div>';
  if (!f.ch) {
    const L = Object.keys(VR.data).map(function(id){ return { id: id, nom: VR.noms[id] || id, t: vrCumul(id, f.veh) }; }).filter(function(x){ return x.t.km >= 0.3; }).sort(function(a, b){ return b.t.km - a.t.km; });
    const T = L.reduce(function(s, x){ s.km += x.t.km; s.kmMouv += x.t.kmMouv; s.mouvMs += x.t.mouvMs; if (x.t.vmax > s.vmax) { s.vmax = x.t.vmax; s.qui = x.nom; } return s; }, { km: 0, kmMouv: 0, mouvMs: 0, vmax: 0, qui: '' });
    VR.vue = { tous: L, T: T };
    h += kpi([['Chauffeurs actifs', String(L.length)], ['Km parcourus', kmF(T.km)], ['Vitesse moyenne', T.mouvMs ? Math.round(T.kmMouv / (T.mouvMs / 3600000)) + ' km/h' : '—', 'en mouvement'], ['Vitesse max enregistrée', T.vmax ? T.vmax + ' km/h' : '—', E(T.qui)], ['Durée en mouvement', vrDuree(T.mouvMs)]]);
    if (!L.length) h += '<div style="padding:20px;text-align:center;color:var(--muted)">Aucun déplacement enregistré sur cette période.</div>';
    else h += '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Chauffeur</th><th style="' + th + ';text-align:right">Km</th><th style="' + th + ';text-align:right">Vit. moyenne</th><th style="' + th + ';text-align:right">Vit. max enregistrée</th><th style="' + th + ';text-align:right">Durée en mouvement</th><th style="' + th + ';text-align:right">Jours</th><th style="' + th + ';text-align:right">Trajets</th><th style="' + th + '"></th></tr></thead><tbody>'
      + L.map(function(x){ return '<tr><td style="' + td + ';font-weight:700">' + E(x.nom) + '</td><td style="' + td + ';text-align:right">' + kmF(x.t.km) + '</td><td style="' + td + ';text-align:right">' + (x.t.vmoy ? x.t.vmoy + ' km/h' : '—') + '</td><td style="' + td + ';text-align:right" title="' + E(vmaxQuand(x.t)) + '"><b>' + (x.t.vmax ? x.t.vmax + ' km/h' : '—') + '</b></td><td style="' + td + ';text-align:right">' + vrDuree(x.t.mouvMs) + '</td><td style="' + td + ';text-align:right">' + x.t.jours + '</td><td style="' + td + ';text-align:right">' + x.t.trajets + '</td><td style="' + td + '"><button class="btn btn-ghost btn-xs" onclick="vrDetail(\'' + JA(x.id) + '\')">Détail ›</button></td></tr>'; }).join('')
      + '</tbody></table></div>';
  } else {
    const t = vrCumul(f.ch, f.veh), tr = vrTrajets(f.ch, f.veh);
    VR.vue = { ch: f.ch, t: t, tr: tr };
    h += '<div style="font-size:15px;font-weight:800;margin-bottom:8px">👤 ' + E(VR.noms[f.ch] || '') + ' <button class="btn btn-ghost btn-xs" onclick="document.getElementById(\'vr-ch\').value=\'\';vrCharger()">‹ Tous les chauffeurs</button></div>';
    h += kpi([['Km parcourus', kmF(t.km)], ['Vitesse moyenne', t.vmoy ? t.vmoy + ' km/h' : '—', 'en mouvement'], ['Vitesse max enregistrée', t.vmax ? t.vmax + ' km/h' : '—', vmaxQuand(t)], ['Durée en mouvement', vrDuree(t.mouvMs)], ['Trajets', String(t.trajets), t.jours + ' jour(s) actif(s)']]);
    if (VR.periode.jours.length > 1 && t.parJour.length) h += '<div style="font-size:14px;font-weight:800;margin:6px 0">Par jour</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Jour</th><th style="' + th + ';text-align:right">Km</th><th style="' + th + ';text-align:right">Vit. moyenne</th><th style="' + th + ';text-align:right">Vit. max</th><th style="' + th + ';text-align:right">Durée en mouvement</th><th style="' + th + ';text-align:right">Trajets</th></tr></thead><tbody>'
      + t.parJour.map(function(j){ return '<tr><td style="' + td + '">' + vrJourFr(j.jour) + '</td><td style="' + td + ';text-align:right">' + kmF(j.km) + '</td><td style="' + td + ';text-align:right">' + (j.mouvMs ? Math.round(j.kmMouv / (j.mouvMs / 3600000)) + ' km/h' : '—') + '</td><td style="' + td + ';text-align:right">' + (j.vmax || '—') + ' km/h</td><td style="' + td + ';text-align:right">' + vrDuree(j.mouvMs) + '</td><td style="' + td + ';text-align:right">' + j.trajets + '</td></tr>'; }).join('') + '</tbody></table></div>';
    h += '<div style="font-size:14px;font-weight:800;margin:16px 0 6px">Trajets</div>';
    if (!tr.length) h += '<div style="padding:14px;text-align:center;color:var(--muted)">Aucun trajet enregistré.</div>';
    else h += '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Jour</th><th style="' + th + '">Heure</th><th style="' + th + '">Départ → arrivée</th><th style="' + th + ';text-align:right">Km</th><th style="' + th + ';text-align:right">Durée</th><th style="' + th + ';text-align:right">Vit. moy.</th><th style="' + th + ';text-align:right">Vit. max</th><th style="' + th + '"></th></tr></thead><tbody>'
      + tr.slice(0, 500).map(function(x){
          const vm = x.mouvMs ? Math.round(x.km / (x.mouvMs / 3600000)) : 0;
          const lien = function(la, ln){ return '<a href="https://www.google.com/maps?q=' + la + ',' + ln + '" target="_blank" rel="noopener" style="color:var(--gold)">📍 ' + vrPos(la, ln) + '</a>'; };
          return '<tr><td style="' + td + '">' + vrJourFr(x.jour).slice(0, 5) + '</td><td style="' + td + '">' + htH(x.debut) + ' → ' + htH(x.fin) + '</td><td style="' + td + ';font-size:11px">' + lien(x.lat0, x.lng0) + ' → ' + lien(x.lat1, x.lng1) + (x.c ? ' <span style="color:#3b82f6">· transfert</span>' : '') + '</td><td style="' + td + ';text-align:right">' + (Math.round(x.km * 10) / 10).toString().replace('.', ',') + '</td><td style="' + td + ';text-align:right">' + vrDuree(x.fin - x.debut) + '</td><td style="' + td + ';text-align:right">' + (vm || '—') + '</td><td style="' + td + ';text-align:right;font-weight:700">' + (x.vmax || '—') + '</td><td style="' + td + '"><button class="btn btn-ghost btn-xs" onclick="vrVoirCarte(\'' + JA(f.ch) + '\',\'' + x.jour + '\')" title="Voir sur la carte">🗺️</button></td></tr>';
        }).join('') + '</tbody></table></div>' + (tr.length > 500 ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">500 premiers trajets affichés — liste complète dans l\'export Excel.</div>' : '');
  }
  if (VR.refus) h += '<div style="margin-top:10px;font-size:12px;color:#b45309">⚠️ Historique non accessible pour ' + VR.refus + ' chauffeur(s).</div>';
  h += '<div style="margin-top:12px;font-size:11px;color:var(--muted);line-height:1.5">Vitesse maximale <b>enregistrée par le GPS du téléphone</b> (positions précises à 50 m près ; pics impossibles écartés). Elle n\'est pas comparée à la limitation de la route : ce rapport ne compte pas de dépassements. Vitesse moyenne et durée : temps <b>en mouvement</b> uniquement (arrêts exclus). Historique GPS conservé 90 jours.</div>';
  box.innerHTML = h;
};
// Points GPS détaillés d'un chauffeur (pour l'export Excel).
async function vrPointsChauffeur(id) {
  const ch = (D.chauffeurs || []).find(function(c){ return c._id === id; }) || { _id: id, prenom: VR.noms[id] || '' };
  const r = await vrChargerChauffeur(ch, VR.periode.jours, await getAuthToken(), true);
  const L = [];
  Object.keys(r.pts).sort().forEach(function(j){
    const P = r.pts[j];
    P.forEach(function(p, k){
      const cap = p.h != null ? p.h : (k && distanceKm(P[k - 1].lat, P[k - 1].lng, p.lat, p.lng) > 0.02 ? vrCap(P[k - 1], p) : null);
      L.push({ 'Date': vrJourFr(j), 'Heure': new Date(p.t).toLocaleTimeString('fr-FR'), 'Latitude': p.lat, 'Longitude': p.lng, 'Vitesse (km/h)': p.s != null ? p.s : '', 'Direction (°)': cap != null ? cap : '', 'Direction': vrDir(cap), 'Véhicule': p.veh || '', 'Statut': HT_ST[p.st] || '', 'Transfert': p.c || '' });
    });
  });
  return L;
}
window.vrExcel = async function() {
  if (!VR.vue) { showToast('Rien à exporter', true); return; }
  if (!(await gxXlsx())) return;
  const X = window.XLSX, wb = X.utils.book_new(), f = vrFiltres();
  const r1 = function(x){ return Math.round(x * 10) / 10; };
  const ids = f.ch ? [f.ch] : (VR.vue.tous || []).map(function(x){ return x.id; });
  const synth = ids.map(function(id){ const t = vrCumul(id, f.veh); return { 'Chauffeur': VR.noms[id] || id, 'Km parcourus': r1(t.km), 'Vitesse moyenne (km/h)': t.vmoy || '', 'Vitesse max enregistrée (km/h)': t.vmax || '', 'Vitesse max le': t.vmaxAt ? new Date(t.vmaxAt).toLocaleString('fr-FR') : '', 'Position vitesse max': t.vmaxAt ? vrPos(t.vmaxLat, t.vmaxLng) : '', 'Durée en mouvement (h)': r1(t.mouvMs / 3600000), 'Jours actifs': t.jours, 'Trajets': t.trajets }; });
  const parJour = [], trajets = [];
  ids.forEach(function(id){
    vrCumul(id, f.veh).parJour.forEach(function(j){ parJour.push({ 'Chauffeur': VR.noms[id] || id, 'Jour': vrJourFr(j.jour), 'Km': r1(j.km), 'Vitesse moyenne (km/h)': j.mouvMs ? Math.round(j.kmMouv / (j.mouvMs / 3600000)) : '', 'Vitesse max (km/h)': j.vmax || '', 'Durée en mouvement (h)': r1(j.mouvMs / 3600000), 'Trajets': j.trajets }); });
    vrTrajets(id, f.veh).forEach(function(x){ trajets.push({ 'Chauffeur': VR.noms[id] || id, 'Jour': vrJourFr(x.jour), 'Départ': htH(x.debut), 'Arrivée': htH(x.fin), 'Position départ': vrPos(x.lat0, x.lng0), 'Position arrivée': vrPos(x.lat1, x.lng1), 'Km': r1(x.km), 'Durée (min)': Math.round((x.fin - x.debut) / 60000), 'Vitesse moyenne (km/h)': x.mouvMs ? Math.round(x.km / (x.mouvMs / 3600000)) : '', 'Vitesse max (km/h)': x.vmax || '', 'Véhicule': x.veh || '', 'Transfert': x.c || '' }); });
  });
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(synth.length ? synth : [{ 'Chauffeur': 'Aucune donnée' }]), 'Synthèse');
  if (parJour.length) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(parJour), 'Par jour');
  if (trajets.length) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(trajets), 'Trajets');
  if (f.ch) {
    showToast('Préparation des points GPS…');
    let pts = []; try { pts = await vrPointsChauffeur(f.ch); } catch (e) {}
    if (f.veh) pts = pts.filter(function(p){ return p['Véhicule'] === f.veh; });
    if (pts.length) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(pts.slice(0, 100000)), 'Points GPS');
  }
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Rapport vitesse — MOBILEA'], ['Période', VR.periode.label], ['Chauffeur', f.ch ? (VR.noms[f.ch] || '') : 'Tous'], ['Véhicule', f.veh ? vrVehNom(f.veh) : 'Tous'], [],
    ['Vitesse max', 'Vitesse enregistrée par le GPS du téléphone (précision ≤ 50 m), non comparée à la limitation de la route : pas de comptage de dépassements.'],
    ['Vitesse moyenne / durée', 'Temps en mouvement uniquement (arrêts exclus).'], ['Conservation', 'Historique GPS détaillé conservé 90 jours.']]), 'Méthode');
  const nom = 'Rapport_vitesse_' + (f.ch ? String(VR.noms[f.ch] || '').replace(/[^a-z0-9]+/gi, '_') + '_' : '') + VR.periode.jours[0] + (VR.periode.jours.length > 1 ? '-' + VR.periode.jours[VR.periode.jours.length - 1] : '') + '.xlsx';
  await gxEnregistrer(wb, nom);
};
window.vrImprimer = function() {
  if (!VR.vue) { showToast('Rien à imprimer', true); return; }
  const f = vrFiltres();
  const ligne = function(c){ return '<tr>' + c.map(function(x, i){ return '<td' + (i ? ' class="r"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; };
  const kmF = function(x){ return Math.round(x).toLocaleString('fr-FR') + ' km'; };
  let corps = '';
  if (!f.ch) {
    corps = '<table><thead><tr><th>Chauffeur</th><th class="r">Km</th><th class="r">Vit. moyenne</th><th class="r">Vit. max enregistrée</th><th class="r">Durée en mouvement</th><th class="r">Trajets</th></tr></thead><tbody>'
      + (VR.vue.tous || []).map(function(x){ return ligne([E(x.nom), kmF(x.t.km), x.t.vmoy ? x.t.vmoy + ' km/h' : '—', x.t.vmax ? x.t.vmax + ' km/h' : '—', vrDuree(x.t.mouvMs), x.t.trajets]); }).join('') + '</tbody></table>';
  } else {
    const t = VR.vue.t;
    corps = '<div class="k"><div>Km parcourus<b>' + kmF(t.km) + '</b></div><div>Vitesse moyenne<b>' + (t.vmoy ? t.vmoy + ' km/h' : '—') + '</b></div><div>Vitesse max enregistrée<b>' + (t.vmax ? t.vmax + ' km/h' : '—') + '</b></div><div>Durée en mouvement<b>' + vrDuree(t.mouvMs) + '</b></div></div>'
      + (t.parJour.length > 1 ? '<h2>Par jour</h2><table><thead><tr><th>Jour</th><th class="r">Km</th><th class="r">Vit. moyenne</th><th class="r">Vit. max</th><th class="r">Durée en mouvement</th></tr></thead><tbody>' + t.parJour.map(function(j){ return ligne([vrJourFr(j.jour), kmF(j.km), j.mouvMs ? Math.round(j.kmMouv / (j.mouvMs / 3600000)) + ' km/h' : '—', (j.vmax || '—') + ' km/h', vrDuree(j.mouvMs)]); }).join('') + '</tbody></table>' : '')
      + '<h2>Trajets</h2><table><thead><tr><th>Jour</th><th>Heure</th><th>Départ → arrivée</th><th class="r">Km</th><th class="r">Vit. moy.</th><th class="r">Vit. max</th></tr></thead><tbody>'
      + VR.vue.tr.slice(0, 300).map(function(x){ return '<tr><td>' + vrJourFr(x.jour).slice(0, 5) + '</td><td>' + htH(x.debut) + ' → ' + htH(x.fin) + '</td><td style="font-size:10px">' + vrPos(x.lat0, x.lng0) + ' → ' + vrPos(x.lat1, x.lng1) + '</td><td class="r">' + (Math.round(x.km * 10) / 10).toString().replace('.', ',') + '</td><td class="r">' + (x.mouvMs ? Math.round(x.km / (x.mouvMs / 3600000)) : '—') + '</td><td class="r">' + (x.vmax || '—') + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  openPrintableDoc('<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Rapport vitesse</title><style>'
    + 'body{font-family:Helvetica,Arial,sans-serif;color:#111;padding:32px;max-width:820px;margin:auto;font-size:12.5px;line-height:1.45}'
    + '.h{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #c9a84c;padding-bottom:12px;margin-bottom:18px}'
    + '.co{font-size:24px;font-weight:900;color:#c9a84c;letter-spacing:2px}.t{font-size:19px;font-weight:800;text-align:right}.s{color:#555;font-size:12px}'
    + '.k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}.k div{background:#f8f5ec;border-radius:8px;padding:10px}.k b{display:block;font-size:16px;margin-top:2px}'
    + 'h2{font-size:14px;margin:18px 0 6px}table{width:100%;border-collapse:collapse}th{background:#1f2937;color:#fff;text-align:left;padding:7px 8px;font-size:10.5px}td{padding:6px 8px;border-bottom:1px solid #e5e7eb}.r{text-align:right}'
    + '.m{margin-top:20px;font-size:10.5px;color:#555;background:#f8fafc;border-radius:6px;padding:10px 12px}@media print{body{padding:12mm}}</style></head><body>'
    + '<div class="h"><div><div class="co">MOBILEA</div><div class="s">MOBILEA SARL — SIREN 514 879 030<br>Bailly-Romainvilliers 77700</div></div>'
    + '<div><div class="t">Rapport vitesse' + (f.ch ? ' — ' + E(VR.noms[f.ch] || '') : '') + '</div><div class="s" style="text-align:right">' + E(VR.periode.label) + (f.veh ? '<br>' + E(vrVehNom(f.veh)) : '') + '<br>Édité le ' + new Date().toLocaleDateString('fr-FR') + '</div></div></div>'
    + corps
    + '<div class="m"><b>Méthode.</b> Vitesse maximale enregistrée par le GPS du téléphone du chauffeur (positions précises à 50 m près, pics impossibles écartés), non comparée à la limitation de la route : ce rapport ne compte pas de dépassements. Vitesse moyenne et durée calculées sur le temps en mouvement uniquement. Historique GPS conservé 90 jours.</div>'
    + '</body></html>');
};
// Bouton dans la barre « Historique de déplacement » (Carte chauffeurs).
function vrBouton() {
  if (!vrAcces() || document.getElementById('vr-btn')) return;
  const bar = document.getElementById('cc-historique-bar'); if (!bar) return;
  const b = document.createElement('button');
  b.id = 'vr-btn'; b.className = 'btn btn-s btn-sm'; b.type = 'button';
  b.innerHTML = '📊 Rapport vitesse';
  b.onclick = function(){ vrOuvrir(((document.getElementById('cc-hist-driver') || {}).value) || ''); };
  bar.appendChild(b);
}
