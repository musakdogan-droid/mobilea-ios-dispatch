// MOBILEA — module « Espace sécurité client » (bloc B24), extrait de app.js le 13/12/2026.
// Chargé APRÈS app.js par index.html. Contenu identique, rien n'a été réécrit.
// Utilisé par : démarrage (menu client), suivi GPS du chauffeur, alerte d'approche, espace gérant.
// ═══════════════════════════════════════════════════════════════════════════
//  🛡️ ESPACE SÉCURITÉ CLIENT (agents de sécurité d'un site client)
//  • Le client (compte partenaire) ou l'admin MOBILEA crée des SITES (adresse
//    du bâtiment) et des comptes « Agent sécurité » rattachés à un site.
//  • L'agent voit, en lecture seule, les transferts qui partent de / arrivent
//    à SON site : horaires, lieux, passagers (✅/❌), chauffeur, véhicule,
//    statut, arrivée du chauffeur, prise en charge, no-show, historique, et la
//    position en direct des chauffeurs qui viennent chercher ou déposer.
//  • Alerte quand le chauffeur est à ~10 min du site (notification envoyée par
//    l'app du chauffeur + alerte dans l'écran sécurité s'il est ouvert).
//  Données : /secu_sites/{id} = {soc, nom, adresse, lat, lng, rayonKm, notif}
//            /secu_agents/{uid} = {societe, siteId, prenom, nom, email}
//            /client_accounts (type « securite »), /roles = « securite »,
//            /partner_societies/{uid} = société (lecture de SES transferts).
// ═══════════════════════════════════════════════════════════════════════════
const SECU_ETA_MIN = 10;
const SECU_ACTIFS = ['attribuee', 'acceptee', 'en_route', 'sur_place', 'onboard'];
// Zone de surveillance autour du site (sortie / retour des chauffeurs, carte).
const SECU_ZONE_KM = 5;
const SECU_FINI = ['depose', 'terminee', 'facturee', 'payee'];
const SECU_EXCLU = ['annulee', 'noshow', 'refusee'];
function secuNorm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase(); }
function secuP2(n) { return String(n).padStart(2, '0'); }
function secuIso(d) { return d.getFullYear() + '-' + secuP2(d.getMonth() + 1) + '-' + secuP2(d.getDate()); }
function secuH(iso) { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : secuP2(d.getHours()) + ':' + secuP2(d.getMinutes()); }
async function secuReq(method, path, body, query) {
  const tok = await getAuthToken();
  const p = new URLSearchParams(); if (tok) p.set('auth', tok);
  Object.keys(query || {}).forEach(function(k){ p.set(k, query[k]); });
  const r = await fetch(FB_URL + '/' + path + '.json?' + p.toString(), { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return method === 'GET' ? r.json() : true;
}
function secuListe(o) { return o ? Object.keys(o).map(function(k){ return Object.assign({ _id: k }, o[k]); }) : []; }
async function secuSitesDe(soc) { try { return secuListe(await secuReq('GET', 'secu_sites', undefined, { orderBy: '"soc"', equalTo: JSON.stringify(soc) })); } catch (e) { return []; } }
async function secuAgentsDe(soc) { try { return secuListe(await secuReq('GET', 'secu_agents', undefined, { orderBy: '"societe"', equalTo: JSON.stringify(soc) })); } catch (e) { return []; } }
// Un transfert concerne-t-il le site ? Départ ou arrivée dans le rayon du site
// (coordonnées), sinon nom / adresse du site retrouvés dans l'adresse.
function secuSens(c, s) {
  const r = parseFloat(s.rayonKm) || 0.5;
  const pres = function(lat, lng, txt){
    if (parseFloat(lat) && parseFloat(lng) && s.lat && s.lng) return distanceKm(parseFloat(lat), parseFloat(lng), s.lat, s.lng) <= r;
    const t = secuNorm(txt); if (!t) return false;
    const n = secuNorm(s.nom), a = secuNorm((s.adresse || '').split(',')[0]);
    // Rue sans le numéro (« 20 Rue du Cochet » → « RUE DU COCHET ») et code de
    // la société (LogiPax écrit souvent le lieu « DUEMEA » au lieu de l'adresse).
    const rue = a.replace(/^\d+\s*(BIS|TER)?\s*,?\s*/, ''), soc = secuNorm(s.soc);
    return (n.length >= 4 && t.indexOf(n) >= 0) || (a.length >= 6 && t.indexOf(a) >= 0)
      || (rue.length >= 8 && t.indexOf(rue) >= 0) || (soc.length >= 4 && t.indexOf(soc) >= 0);
  };
  if (pres(c.pickupLat, c.pickupLng, c.depart || c.lieu)) return 'depart';
  if (pres(c.dropLat, c.dropLng, c.arrivee)) return 'arrivee';
  return null;
}
// ── Création / suppression des agents (admin ou compte principal du client) ─
function secuMdpAleatoire() {
  const a = new Uint8Array(18); crypto.getRandomValues(a);
  return Array.from(a).map(function(x){ return 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#%'[x % 59]; }).join('') + 'a9!';
}
async function secuCreerAgent(o) {
  const email = String(o.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) throw new Error('E-mail invalide');
  let uid = null;
  const app2 = firebase.initializeApp(firebaseConfig, 'SecSecu_' + Date.now());
  try {
    // Mot de passe aléatoire jamais affiché : l'agent choisit le sien via l'e-mail reçu.
    const cred = await app2.auth().createUserWithEmailAndPassword(email, secuMdpAleatoire());
    uid = cred && cred.user && cred.user.uid;
    try { await mdpEnvoyerVia(app2.auth(), email); } catch (e) {}
    await app2.auth().signOut();
  } catch (e) {
    try { await app2.delete(); } catch (_) {}
    if (e && e.code === 'auth/email-already-in-use') throw new Error('Cet e-mail a déjà un compte MOBILEA : utilisez une autre adresse.');
    throw new Error('Création du compte impossible');
  }
  try { await app2.delete(); } catch (e) {}
  if (!uid) throw new Error('Création du compte impossible');
  // Ordre imposé par les règles : société, puis rôle, puis fiches.
  await secuReq('PUT', 'partner_societies/' + uid, o.soc);
  await secuReq('PUT', 'roles/' + uid, 'securite');
  const now = new Date().toISOString();
  const cle = 'secu_' + uid;
  await secuReq('PUT', 'client_accounts/' + cle, { type: 'securite', uid: uid, email: email, prenom: o.prenom || '', nom: o.nom || '', societe: o.soc, siteId: o.siteId, user: email, createdAt: now, createdBy: SESSION.name || '' });
  await secuReq('PUT', 'secu_agents/' + uid, { societe: o.soc, siteId: o.siteId, prenom: o.prenom || '', nom: o.nom || '', email: email, compte: cle, createdAt: now, createdBy: SESSION.name || '' });
  await secuReq('PATCH', 'secu_sites/' + o.siteId + '/notif', { [uid]: email });
  return uid;
}
async function secuSupprimerAgent(a) {
  try { await secuReq('DELETE', 'secu_sites/' + a.siteId + '/notif/' + a._id); } catch (e) {}
  try { await secuReq('DELETE', 'client_accounts/' + (a.compte || ('secu_' + a._id))); } catch (e) {}
  try { await secuReq('DELETE', 'roles/' + a._id); } catch (e) {}
  try { await secuReq('DELETE', 'partner_societies/' + a._id); } catch (e) {}
  await secuReq('DELETE', 'secu_agents/' + a._id);
}
// ── Fenêtre de gestion (sites + agents) ─────────────────────────────────────
async function secuSocCourante() {
  if (SESSION.isPartenaire) {
    let soc = window._partSocServeur || '';
    if (!soc) { try { const v = await secuReq('GET', 'partner_societies/' + ((window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid)); if (typeof v === 'string') soc = v; } catch (e) {} }
    return soc || SESSION.societe || '';
  }
  return '';
}
window.secuGerer = async function(soc) {
  const admin = SESSION && SESSION.role === 'admin';
  if (!admin && !(SESSION && SESSION.isPartenaire)) { showToast('Accès non autorisé', true); return; }
  if (!admin) soc = await secuSocCourante();
  if (!soc) { showToast('Société introuvable', true); return; }
  window._secuSoc = soc;
  const old = document.getElementById('secu-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'secu-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:340;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:720px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="font-size:16px;font-weight:800">🛡️ Agents sécurité — ' + E(soc) + '</div><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'secu-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    + '<div id="secu-corps" style="padding:14px 18px;overflow:auto">Chargement…</div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  secuGererDessiner();
};
async function secuGererDessiner() {
  const box = document.getElementById('secu-corps'); if (!box) return;
  const soc = window._secuSoc;
  const [sites, agents] = await Promise.all([secuSitesDe(soc), secuAgentsDe(soc)]);
  window._secuSites = sites; window._secuAgents = agents;
  const ligne = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--border)';
  box.innerHTML = '<div style="font-size:12px;color:var(--muted);line-height:1.5;margin-bottom:12px">Un agent sécurité voit, en lecture seule, les transferts qui partent de / arrivent à <b>son site</b> : passagers, chauffeur, véhicule, horaires, statut, et la position des chauffeurs en approche. Il reçoit une alerte quand un chauffeur est à ~10 min. Il choisit lui-même son mot de passe (lien reçu par e-mail).</div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0"><div style="font-size:14px;font-weight:800">📍 Sites</div><button class="btn btn-s btn-xs" onclick="secuSiteForm()">＋ Ajouter un site</button></div>'
    + (sites.length ? sites.map(function(s){ return '<div style="' + ligne + '"><div style="min-width:0"><div style="font-weight:700;font-size:13px">' + E(s.nom || 'Site') + '</div><div style="font-size:12px;color:var(--muted)">' + E(s.adresse || '') + ' · rayon ' + (parseFloat(s.rayonKm) || 0.5) * 1000 + ' m</div></div><div style="display:flex;gap:6px"><button class="btn btn-ghost btn-xs" onclick="secuSiteForm(\'' + JA(s._id) + '\')">✏️</button><button class="btn btn-ghost btn-xs" style="color:#dc2626" onclick="secuSiteSupprimer(\'' + JA(s._id) + '\')">🗑️</button></div></div>'; }).join('') : '<div style="padding:10px 0;color:var(--muted);font-size:13px">Aucun site. Ajoutez d\'abord l\'adresse du bâtiment à sécuriser.</div>')
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 4px"><div style="font-size:14px;font-weight:800">👮 Agents sécurité</div>' + (sites.length ? '<button class="btn btn-s btn-xs" onclick="secuAgentForm()">＋ Créer un accès</button>' : '') + '</div>'
    + (agents.length ? agents.map(function(a){ const s = sites.find(function(x){ return x._id === a.siteId; }); return '<div style="' + ligne + '"><div style="min-width:0"><div style="font-weight:700;font-size:13px">' + E(((a.prenom || '') + ' ' + (a.nom || '')).trim() || a.email) + '</div><div style="font-size:12px;color:var(--muted)">' + E(a.email || '') + ' · ' + E(s ? s.nom : 'site supprimé') + '</div></div><button class="btn btn-ghost btn-xs" style="color:#dc2626" onclick="secuAgentSupprimer(\'' + JA(a._id) + '\')">Retirer l\'accès</button></div>'; }).join('') : '<div style="padding:10px 0;color:var(--muted);font-size:13px">Aucun agent.</div>');
}
function secuSousFenetre(titre, html) {
  const old = document.getElementById('secu-f-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'secu-f-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:345;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:440px;max-width:100%;padding:18px"><div style="font-size:15px;font-weight:800;margin-bottom:12px">' + titre + '</div>' + html
    + '<div id="secu-f-err" style="color:#dc2626;font-size:12px;min-height:16px;margin:8px 0"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'secu-f-ov\').remove()">Annuler</button><button class="btn btn-p btn-sm" id="secu-f-ok">Enregistrer</button></div></div>';
  document.body.appendChild(ov);
  return ov;
}
const SECU_IN = 'width:100%;box-sizing:border-box;background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:9px 10px;color:var(--white);margin:4px 0 10px';
window.secuSiteForm = function(id) {
  const s = (window._secuSites || []).find(function(x){ return x._id === id; }) || {};
  const ov = secuSousFenetre(id ? '✏️ Modifier le site' : '📍 Nouveau site',
    '<label style="font-size:12px;font-weight:700">Nom du site</label><input id="secu-s-nom" maxlength="60" value="' + E(s.nom || '') + '" placeholder="ex. Tour Majunga — accueil" style="' + SECU_IN + '">'
    + '<label style="font-size:12px;font-weight:700">Adresse</label><input id="secu-s-adr" maxlength="160" value="' + E(s.adresse || '') + '" placeholder="ex. 6 place de la Pyramide, 92800 Puteaux" style="' + SECU_IN + '">'
    + '<label style="font-size:12px;font-weight:700">Rayon autour de l\'adresse</label><select id="secu-s-r" style="' + SECU_IN + '">' + [0.2, 0.3, 0.5, 1].map(function(r){ return '<option value="' + r + '"' + ((parseFloat(s.rayonKm) || 0.5) === r ? ' selected' : '') + '>' + r * 1000 + ' m</option>'; }).join('') + '</select>');
  ov.querySelector('#secu-f-ok').onclick = async function(){
    const err = document.getElementById('secu-f-err');
    const nom = document.getElementById('secu-s-nom').value.trim(), adr = document.getElementById('secu-s-adr').value.trim(), r = parseFloat(document.getElementById('secu-s-r').value) || 0.5;
    if (!nom || !adr) { err.textContent = 'Nom et adresse obligatoires'; return; }
    this.disabled = true; err.style.color = 'var(--muted)'; err.textContent = 'Localisation de l\'adresse…';
    let lat = s.lat, lng = s.lng;
    if (adr !== s.adresse || !lat) {
      try {
        const g = await new Promise(function(ok, ko){ new google.maps.Geocoder().geocode({ address: adr, region: 'fr' }, function(res, st){ st === 'OK' && res[0] ? ok(res[0].geometry.location) : ko(st); }); });
        lat = g.lat(); lng = g.lng();
      } catch (e) { this.disabled = false; err.style.color = '#dc2626'; err.textContent = 'Adresse introuvable : précisez-la (numéro, rue, ville).'; return; }
    }
    const data = { soc: window._secuSoc, nom: nom, adresse: adr, lat: lat, lng: lng, rayonKm: r, majAt: new Date().toISOString() };
    try {
      if (id) await secuReq('PATCH', 'secu_sites/' + id, data);
      else await secuReq('POST', 'secu_sites', data);
      ov.remove(); showToast('Site enregistré ✓'); secuGererDessiner();
    } catch (e) { this.disabled = false; err.style.color = '#dc2626'; err.textContent = 'Enregistrement refusé (' + (e.status || '') + ')'; }
  };
};
window.secuSiteSupprimer = async function(id) {
  if ((window._secuAgents || []).some(function(a){ return a.siteId === id; })) { showToast('Retirez d\'abord les agents de ce site', true); return; }
  try { await secuReq('DELETE', 'secu_sites/' + id); showToast('Site supprimé'); secuGererDessiner(); } catch (e) { showToast('Suppression refusée', true); }
};
window.secuAgentForm = function() {
  const sites = window._secuSites || [];
  const ov = secuSousFenetre('👮 Nouvel accès agent sécurité',
    '<div style="display:flex;gap:8px"><div style="flex:1"><label style="font-size:12px;font-weight:700">Prénom</label><input id="secu-a-p" maxlength="40" style="' + SECU_IN + '"></div><div style="flex:1"><label style="font-size:12px;font-weight:700">Nom</label><input id="secu-a-n" maxlength="40" style="' + SECU_IN + '"></div></div>'
    + '<label style="font-size:12px;font-weight:700">E-mail de l\'agent (identifiant)</label><input id="secu-a-e" type="email" maxlength="100" placeholder="securite.accueil@exemple.com" style="' + SECU_IN + '">'
    + '<label style="font-size:12px;font-weight:700">Site</label><select id="secu-a-s" style="' + SECU_IN + '">' + sites.map(function(s){ return '<option value="' + E(s._id) + '">' + E(s.nom) + '</option>'; }).join('') + '</select>'
    + '<div style="font-size:11px;color:var(--muted)">L\'agent reçoit un e-mail pour choisir son mot de passe, puis se connecte à l\'espace client MOBILEA.</div>');
  ov.querySelector('#secu-f-ok').onclick = async function(){
    const err = document.getElementById('secu-f-err');
    const o = { prenom: document.getElementById('secu-a-p').value.trim(), nom: document.getElementById('secu-a-n').value.trim(), email: document.getElementById('secu-a-e').value.trim(), siteId: document.getElementById('secu-a-s').value, soc: window._secuSoc };
    if (!o.email || !o.siteId) { err.textContent = 'E-mail et site obligatoires'; return; }
    this.disabled = true; err.style.color = 'var(--muted)'; err.textContent = 'Création du compte…';
    try { await secuCreerAgent(o); ov.remove(); showToast('Accès créé ✓ — e-mail envoyé à ' + o.email); try { addLog('🛡️ Accès agent sécurité créé : ' + o.email + ' (' + o.soc + ')'); } catch (e) {} secuGererDessiner(); }
    catch (e) { this.disabled = false; err.style.color = '#dc2626'; err.textContent = e.message || 'Erreur'; }
  };
};
window.secuAgentSupprimer = function(uid) {
  const a = (window._secuAgents || []).find(function(x){ return x._id === uid; }); if (!a) return;
  showConfirm('Retirer l\'accès ?', (a.email || '') + ' ne pourra plus consulter les transferts.', async function(){
    try { await secuSupprimerAgent(a); showToast('Accès retiré'); secuGererDessiner(); } catch (e) { showToast('Suppression refusée', true); }
  });
};
// Admin : choix de la société
window.secuAdmin = async function() {
  if (!SESSION || SESSION.role !== 'admin') return;
  // Tous les clients (fiche Clients) + les sociétés des comptes partenaires.
  // Un client ajouté plus tard apparaît automatiquement dans la liste.
  let cls = D.clients || [];
  if (!cls.length) { try { cls = await fbGet('clients') || []; } catch (e) { cls = []; } }
  const vus = {};
  const socs = cls.map(function(c){ return String(c && c.nom || '').trim(); })
    .concat((D.client_accounts || []).filter(function(a){ return a.type === 'partner' && a.societe; }).map(function(a){ return String(a.societe).trim(); }))
    .filter(function(n){ const k = secuNorm(n); if (!n || vus[k]) return false; vus[k] = 1; return true; })
    .sort(function(a, b){ return a.localeCompare(b, 'fr'); });
  const ov = secuSousFenetre('🛡️ Agents sécurité — choisir le client', '<select id="secu-adm-soc" style="' + SECU_IN + '">' + socs.map(function(s){ return '<option value="' + E(s) + '">' + E(s) + '</option>'; }).join('') + '</select>' + (socs.length ? '' : '<div style="font-size:12px;color:var(--muted)">Aucun client : ajoutez-en dans Clients.</div>'));
  ov.querySelector('#secu-f-ok').textContent = 'Ouvrir';
  ov.querySelector('#secu-f-ok').onclick = function(){ const s = document.getElementById('secu-adm-soc').value; ov.remove(); if (s) secuGerer(s); };
};
function secuBoutonAdmin() {
  if (!SESSION || SESSION.role !== 'admin' || document.getElementById('secu-adm-btn')) return;
  const h = document.querySelector('#page-comptes-clients .sec-h'); if (!h) return;
  const b = document.createElement('button');
  b.id = 'secu-adm-btn'; b.className = 'btn btn-s btn-sm'; b.type = 'button';
  b.innerHTML = '🛡️ Agents sécurité'; b.onclick = function(){ secuAdmin(); };
  const last = h.querySelector('.btn'); if (last) h.insertBefore(b, last); else h.appendChild(b);
}
window.secuBoutonAdmin = secuBoutonAdmin;
// ── Navigation côté client ──────────────────────────────────────────────────
function secuNavClient() {
  if (!SESSION || SESSION.role !== 'client') return;
  const nav = document.getElementById('main-nav'); if (!nav) return;
  if (SESSION.isSecurite) {
    nav.querySelectorAll('.dyn-nav').forEach(function(n){ n.remove(); });
    secuPageCreer();
    const b = document.createElement('button');
    b.className = 'ni on dyn-nav'; b.dataset.p = 'securite';
    b.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-shield-alt"></i> Sécurité';
    b.onclick = function(){ secuOuvrirPage(b); };
    nav.prepend(b);
    const r = document.getElementById('sb-role'); if (r) r.textContent = 'Sécurité — ' + (SESSION.societe || '');
    secuOuvrirPage(b);
  } else if (SESSION.isPartenaire && !document.querySelector('.dyn-nav[data-p="secu-agents"]')) {
    const b = document.createElement('button');
    b.className = 'ni dyn-nav'; b.dataset.p = 'secu-agents';
    b.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-shield-alt"></i> Agents sécurité';
    b.onclick = function(){ secuGerer(); };
    const ref = nav.querySelector('.dyn-nav[data-p="clientprofil"]');
    if (ref) nav.insertBefore(b, ref); else nav.appendChild(b);
  }
}
window.secuNavClient = secuNavClient;
// ── Écran de l'agent sécurité ───────────────────────────────────────────────
const SECU = { site: null, L: [], ch: {}, alertes: {}, ecoute: null, timer: null, vue: 'jour' };
function secuPageCreer() {
  if (document.getElementById('page-securite')) return;
  const ref = document.getElementById('page-clientportal') || document.querySelector('.page');
  const d = document.createElement('div');
  d.className = 'page'; d.id = 'page-securite';
  d.innerHTML = '<div id="secu-root"></div>';
  (ref ? ref.parentNode : document.body).appendChild(d);
}
async function secuOuvrirPage(btn) {
  gp('securite', btn);
  const t = document.getElementById('page-title'); if (t) t.textContent = 'Sécurité';
  const root = document.getElementById('secu-root'); if (!root) return;
  if (!SECU.site) {
    root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>';
    try { SECU.site = await secuReq('GET', 'secu_sites/' + SESSION.siteId); if (SECU.site) SECU.site._id = SESSION.siteId; } catch (e) {}
    if (!SECU.site) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Site introuvable. Contactez votre responsable.</div>'; return; }
  }
  const auj = secuIso(new Date());
  root.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:12px">'
    + '<div><div style="font-size:18px;font-weight:800">🛡️ ' + E(SECU.site.nom || 'Site') + '</div><div style="font-size:12px;color:var(--muted)">' + E(SECU.site.adresse || '') + ' · ' + E(SESSION.societe || '') + '</div></div>'
    + '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'
    +   '<button class="btn btn-s btn-sm" id="secu-v-jour" onclick="secuVue(\'jour\')">Aujourd\'hui</button>'
    +   '<button class="btn btn-ghost btn-sm" id="secu-v-hist" onclick="secuVue(\'hist\')">Historique</button>'
    +   '<span id="secu-hist-dates" style="display:none;gap:6px;align-items:center"><input type="date" id="secu-du" value="' + secuIso(new Date(Date.now() - 7 * 86400000)) + '" onchange="secuChargerHist()" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px;color:var(--white)"> → <input type="date" id="secu-au" value="' + auj + '" onchange="secuChargerHist()" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px;color:var(--white)"></span>'
    + '</div></div>'
    + '<div id="secu-alerte"></div>'
    + '<div id="secu-carte" style="height:min(60vh,560px);min-height:340px;border-radius:12px;border:1px solid var(--border2);margin-bottom:12px;background:var(--dark)"></div>'
    + '<div id="secu-liste"></div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:10px">Consultation seule. Alerte automatique quand un chauffeur est à ~' + SECU_ETA_MIN + ' min du site. Une arrivée disparaît dès la dépose ; un départ dès que le chauffeur a quitté la zone de ' + SECU_ZONE_KM + ' km avec les passagers. Les positions des chauffeurs sont visibles uniquement pendant leurs transferts vers / depuis votre site.</div>';
  try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(function(){}); } catch (e) {}
  secuCarteInit();
  secuEcouter();
}
window.secuVue = function(v) {
  SECU.vue = v;
  document.getElementById('secu-v-jour').className = 'btn btn-' + (v === 'jour' ? 's' : 'ghost') + ' btn-sm';
  document.getElementById('secu-v-hist').className = 'btn btn-' + (v === 'hist' ? 's' : 'ghost') + ' btn-sm';
  document.getElementById('secu-hist-dates').style.display = v === 'hist' ? 'inline-flex' : 'none';
  document.getElementById('secu-carte').style.display = v === 'hist' ? 'none' : '';
  if (v === 'hist') secuChargerHist(); else secuDessiner();
};
// Transferts de la société en temps réel (seules les modifications transitent ensuite).
function secuEcouter() {
  if (SECU.ecoute) return;
  const soc = SESSION.societe;
  const surDonnees = function(o){ SECU.L = secuListe(o); secuDessiner(); secuPositions(); };
  try {
    if (window.fbDB) {
      const ref = window.fbDB.ref('courses').orderByChild('client').equalTo(soc);
      ref.on('value', function(s){ surDonnees(s.val()); }, function(){ SECU.ecoute = null; secuSondage(); });
      SECU.ecoute = ref;
    } else secuSondage();
  } catch (e) { secuSondage(); }
  if (!SECU.timer) SECU.timer = setInterval(function(){ if (document.getElementById('secu-root')) secuPositions(); }, 20000);
}
async function secuSondage() {
  try { SECU.L = secuListe(await secuReq('GET', 'courses', undefined, { orderBy: '"client"', equalTo: JSON.stringify(SESSION.societe) })); } catch (e) {}
  secuDessiner(); secuPositions();
  setTimeout(function(){ if (!SECU.ecoute && document.getElementById('secu-root')) secuSondage(); }, 60000);
}
// Position des chauffeurs des transferts en cours vers / depuis le site.
async function secuPositions() {
  if (!SECU.site) return;
  const actifs = SECU.L.filter(function(c){ return SECU_ACTIFS.indexOf(c.statut) >= 0 && secuSens(c, SECU.site); });
  for (const c of actifs) {
    try {
      let g = null;
      // Audit sécurité H1 : la fiche PUBLIQUE d'abord (prénom, véhicule, position) ;
      // la fiche complète seulement en secours (elle sera fermée aux agents).
      const lire = async function(dossier) {
        try {
          if (c.chauffeurId) return await secuReq('GET', dossier + '/' + c.chauffeurId);
          if (c.chauffeurUid) return secuListe(await secuReq('GET', dossier, undefined, { orderBy: '"uid"', equalTo: JSON.stringify(c.chauffeurUid) }))[0] || null;
        } catch (e) {}
        return null;
      };
      if (c.chauffeurId || c.chauffeurUid) {
        let ch = await lire('chauffeurs_pub');
        if (!ch || !(ch.gps && ch.gps.lat) || ch.vehImmatJour === undefined) { const full = await lire('chauffeurs'); if (full) ch = Object.assign({}, ch || {}, full, (ch && ch.gps && ch.gps.lat) ? { gps: ch.gps } : {}); }
        if (ch) { g = ch.gps; c._vehJour = ch.vehImmatJour; }
      }
      if (!g && parseFloat(c.extLastLat)) g = { lat: parseFloat(c.extLastLat), lng: parseFloat(c.extLastLng), at: c.extLastPos };
      if (g && g.lat) SECU.ch[c._id] = g;
    } catch (e) {}
  }
  secuCarteMaj(actifs);
  secuVerifierAlertes(actifs);
  if (SECU.vue === 'jour') secuDessiner();
}
function secuEta(c) {
  const g = SECU.ch[c._id]; if (!g || !g.lat || !SECU.site) return null;
  const d = distanceKm(g.lat, g.lng, SECU.site.lat, SECU.site.lng);
  return { km: Math.round(d * 10) / 10, min: Math.max(1, Math.round(d * 1.3 / 35 * 60)), at: g.at };
}
function secuVerifierAlertes(actifs) {
  actifs.forEach(function(c){
    const sens = secuSens(c, SECU.site);
    const vient = (sens === 'depart' && ['attribuee', 'acceptee', 'en_route'].indexOf(c.statut) >= 0) || (sens === 'arrivee' && c.statut === 'onboard');
    if (!vient) return;
    const e = secuEta(c); if (!e || e.min > SECU_ETA_MIN) return;
    const cle = 'mobilea_secu_al_' + c._id + '_' + c.statut;
    try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, '1'); } catch (er) { if (SECU.alertes[cle]) return; }
    SECU.alertes[cle] = 1;
    const pax = (Array.isArray(c.passagers) ? c.passagers : []).filter(function(p){ return p && p.present !== false; }).map(function(p){ return ((p.prenom || '') + ' ' + (p.nom || '')).trim(); }).filter(Boolean).join(', ');
    const txt = (c.chauffeur || 'Le chauffeur') + (sens === 'depart' ? ' vient chercher ' : ' amène ') + (pax || 'les passagers') + ' — arrivée dans ~' + e.min + ' min';
    const box = document.getElementById('secu-alerte');
    if (box) box.insertAdjacentHTML('afterbegin', '<div style="background:rgba(220,38,38,0.12);border:1px solid rgba(220,38,38,0.5);border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:13px;font-weight:700">🔔 ' + E(txt) + ' <span style="font-weight:400;color:var(--muted)">(' + secuH(new Date().toISOString()) + ')</span></div>');
    try { afficherNotifZone('🛡️ Arrivée dans ~' + e.min + ' min', txt); } catch (er) {}
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.25, 0.5].forEach(function(t){ const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = 0.2; o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.15); }); } catch (er) {}
  });
}
function secuCarteInit() {
  const el = document.getElementById('secu-carte'); if (!el) return;
  try {
    if (!(window.google && google.maps)) { el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px">Carte indisponible</div>'; return; }
    SECU.map = new google.maps.Map(el, { center: { lat: SECU.site.lat, lng: SECU.site.lng }, zoom: 12, disableDefaultUI: true, zoomControl: true, fullscreenControl: true, gestureHandling: 'greedy' });
    new google.maps.Marker({ map: SECU.map, position: { lat: SECU.site.lat, lng: SECU.site.lng }, title: SECU.site.nom, label: '🛡️' });
    new google.maps.Circle({ map: SECU.map, center: { lat: SECU.site.lat, lng: SECU.site.lng }, radius: (parseFloat(SECU.site.rayonKm) || 0.5) * 1000, strokeOpacity: 0.4, fillOpacity: 0.06 });
    // Zone de surveillance (5 km) : un départ sort de la liste quand le chauffeur la quitte.
    new google.maps.Circle({ map: SECU.map, center: { lat: SECU.site.lat, lng: SECU.site.lng }, radius: SECU_ZONE_KM * 1000, strokeColor: '#2563eb', strokeOpacity: 0.5, strokeWeight: 2, fillColor: '#2563eb', fillOpacity: 0.04, clickable: false });
    SECU.iw = new google.maps.InfoWindow();
    SECU.marq = {};
  } catch (e) {}
}
function secuCarteMaj(actifs) {
  if (!SECU.map) return;
  const vus = {};
  actifs.forEach(function(c){
    const g = SECU.ch[c._id]; if (!g || !secuVisible(c)) return; vus[c._id] = 1;
    const pos = { lat: g.lat, lng: g.lng };
    const veh = secuVehicule(c), titre = (c.chauffeur || 'Chauffeur') + (veh ? ' · ' + veh : '');
    if (SECU.marq[c._id]) { SECU.marq[c._id].setPosition(pos); SECU.marq[c._id].setTitle(titre); }
    else {
      const m = new google.maps.Marker({ map: SECU.map, position: pos, title: titre, label: '🚗' });
      m.addListener('click', function(){ secuInfoChauffeur(c._id); });
      SECU.marq[c._id] = m;
    }
    SECU.marq[c._id]._cid = c._id;
  });
  Object.keys(SECU.marq).forEach(function(k){ if (!vus[k]) { SECU.marq[k].setMap(null); delete SECU.marq[k]; } });
}
// Le chauffeur est-il dans la zone de 5 km ? (null = position inconnue)
function secuDansZone(c) {
  const g = SECU.ch[c._id]; if (!g || !g.lat || !SECU.site) return null;
  return distanceKm(g.lat, g.lng, SECU.site.lat, SECU.site.lng) <= SECU_ZONE_KM;
}
// Arrivée : visible jusqu'à la dépose sur le site. Départ : visible jusqu'à la
// prise en charge, puis tant que le chauffeur est encore dans la zone (il
// réapparaît s'il y revient).
function secuVisible(c) {
  const sens = secuSens(c, SECU.site); if (!sens || SECU_EXCLU.indexOf(c.statut) >= 0 || SECU_FINI.indexOf(c.statut) >= 0) return false;
  if (sens === 'depart' && c.statut === 'onboard') return secuDansZone(c) !== false;
  return true;
}
// Bulle sur la carte : nom du chauffeur et immatriculation.
function secuInfoChauffeur(id) {
  const c = SECU.L.find(function(x){ return x._id === id; }), m = SECU.marq && SECU.marq[id];
  if (!c || !m || !SECU.iw) return;
  const e = secuEta(c), sens = secuSens(c, SECU.site), veh = secuVehicule(c);
  SECU.iw.setContent('<div style="font:13px/1.45 system-ui,sans-serif;color:#101828;min-width:170px">'
    + '<div style="font-weight:800;font-size:14px">🚗 ' + E(c.chauffeur || 'Chauffeur') + '</div>'
    + '<div style="font-weight:800;letter-spacing:1px;margin-top:2px">' + E(veh || 'Immatriculation non renseignée') + '</div>'
    + '<div style="color:#475467;margin-top:4px">' + (sens === 'depart' ? '🛫 Départ' : '🛬 Arrivée') + ' ' + E((c.datetime || '').slice(11, 16)) + (e ? ' · à ' + e.km + ' km' : '') + '</div></div>');
  SECU.iw.open({ map: SECU.map, anchor: m });
}
window.secuInfoChauffeur = secuInfoChauffeur;
function secuVehicule(c) {
  const imm = c.vehImmat || c._vehJour || c.immat || '';
  return imm ? imm : (c.numveh || '');
}
function secuCarteHtml(c) {
  const sens = secuSens(c, SECU.site);
  const pax = Array.isArray(c.passagers) && c.passagers.length ? c.passagers : (c.passager ? [{ prenom: c.passager, present: c.statut !== 'noshow' }] : []);
  // Distance au site seulement quand le chauffeur vient vers le site.
  const vient = (sens === 'depart' && ['attribuee', 'acceptee', 'en_route'].indexOf(c.statut) >= 0) || (sens === 'arrivee' && c.statut === 'onboard');
  const e = vient ? secuEta(c) : null, parti = sens === 'depart' && c.statut === 'onboard' ? secuEta(c) : null;
  const st = { nouvelle: ['#6b7280', 'Prévu'], offre_ouverte: ['#6b7280', 'Prévu'], offre_prioritaire: ['#6b7280', 'Prévu'], attribuee: ['#2563eb', 'Chauffeur attribué'], acceptee: ['#2563eb', 'Confirmé'], en_route: ['#d97706', '🚗 En route'], sur_place: ['#d97706', '📍 Chauffeur sur place'], onboard: ['#16a34a', '👤 Passagers à bord'], depose: ['#16a34a', '🏁 Déposé'], terminee: ['#16a34a', '✔ Terminé'], facturee: ['#16a34a', '✔ Terminé'], payee: ['#16a34a', '✔ Terminé'], annulee: ['#6b7280', 'Annulé'], noshow: ['#dc2626', '👻 No-show'] }[c.statut] || ['#6b7280', c.statut || ''];
  const veh = secuVehicule(c);
  return '<div id="secu-c-' + E(c._id || '') + '" style="border:1px solid var(--border2);border-radius:12px;padding:12px 14px;margin-bottom:10px;background:var(--card);transition:box-shadow .3s">'
    + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><div style="font-size:16px;font-weight:800">' + E((c.datetime || '').slice(11, 16)) + ' <span style="font-size:12px;font-weight:600;color:var(--muted)">' + (sens === 'depart' ? '🛫 Départ du site' : '🛬 Arrivée sur le site') + (SECU.vue === 'hist' ? ' · ' + E(new Date((c.datetime || '').slice(0, 10) + 'T12:00').toLocaleDateString('fr-FR')) : '') + '</span></div>'
    + '<span style="font-size:11px;font-weight:800;color:#fff;background:' + st[0] + ';border-radius:20px;padding:3px 10px">' + st[1] + '</span></div>'
    + (e ? '<div style="margin-top:6px;font-size:13px;font-weight:700;color:' + (e.min <= SECU_ETA_MIN ? '#dc2626' : '#d97706') + '">📍 Chauffeur à ' + e.km + ' km — arrivée estimée ~' + e.min + ' min</div>' : '')
    + (parti ? '<div style="margin-top:6px;font-size:13px;font-weight:700;color:#16a34a">🚗 Parti avec les passagers — à ' + parti.km + ' km du site</div>' : '')
    + '<div style="font-size:13px;margin-top:6px">' + E(c.depart || c.lieu || '') + ' <span style="color:var(--muted)">→</span> ' + E(c.arrivee || '') + '</div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:10px;font-size:12px">'
    +   '<div><div style="color:var(--muted)">Chauffeur</div><div style="font-weight:700">' + E(c.chauffeur || 'Non attribué') + '</div>' + (c.chauffeurTel ? '<div>' + E(c.chauffeurTel) + '</div>' : '') + '</div>'
    +   '<div><div style="color:var(--muted)">Véhicule</div><div style="font-weight:800;font-size:15px;letter-spacing:1px">' + E(veh || '—') + '</div><div>' + E({ berline: 'Berline',eco:'Éco', van: 'Van', sprinter: 'Sprinter', bus: 'Bus' }[c.vehicule] || '') + '</div></div>'
    +   '<div><div style="color:var(--muted)">Chauffeur arrivé</div><div style="font-weight:700">' + (secuH(c.heureSurPlace) || '—') + '</div></div>'
    +   '<div><div style="color:var(--muted)">Prise en charge réelle</div><div style="font-weight:700">' + (secuH(c.heureOnboard) || '—') + '</div></div>'
    + '</div>'
    + '<div style="margin-top:10px;font-size:13px"><div style="color:var(--muted);font-size:12px;margin-bottom:3px">Passagers' + (c.vol ? ' · vol/train ' + E(c.vol) : '') + '</div>'
    + (pax.length ? pax.map(function(p){ const abs = p.present === false; return '<div>' + (abs ? '❌ ' : '✅ ') + E(((p.prenom || '') + ' ' + (p.nom || '')).trim() || 'Passager') + (abs ? ' <span style="color:#dc2626;font-size:11px">absent</span>' : '') + '</div>'; }).join('') : '<div style="color:var(--muted)">—</div>')
    + '</div></div>';
}
function secuDessiner() {
  const box = document.getElementById('secu-liste'); if (!box || !SECU.site || SECU.vue !== 'jour') return;
  const auj = secuIso(new Date());
  // Tous les transferts à venir (et ceux en cours, même commencés la veille).
  const L = SECU.L.filter(function(c){
    if (c.creePar === 'gerant' || !secuVisible(c)) return false;
    return String(c.datetime || '').slice(0, 10) >= auj || ['en_route', 'sur_place', 'onboard'].indexOf(c.statut) >= 0;
  }).sort(function(a, b){ return String(a.datetime).localeCompare(String(b.datetime)); });
  const colonne = function(titre, ico, l, vide){
    let h = '<div style="min-width:0"><div style="font-size:15px;font-weight:800;margin:4px 0 8px;display:flex;align-items:center;gap:8px">' + ico + ' ' + titre + ' <span style="font-size:12px;font-weight:800;background:var(--dark);border:1px solid var(--border2);border-radius:20px;padding:1px 9px">' + l.length + '</span></div>';
    if (!l.length) return h + '<div style="padding:18px;text-align:center;color:var(--muted);border:1px dashed var(--border2);border-radius:12px;font-size:13px">' + vide + '</div></div>';
    let jour = '';
    l.forEach(function(c){
      const j = String(c.datetime || '').slice(0, 10);
      if (j !== jour) { jour = j; h += '<div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin:10px 0 6px">' + (j === auj ? 'Aujourd\'hui' : E(new Date(j + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))) + '</div>'; }
      h += secuCarteHtml(c);
    });
    return h + '</div>';
  };
  const arr = L.filter(function(c){ return secuSens(c, SECU.site) === 'arrivee'; }), dep = L.filter(function(c){ return secuSens(c, SECU.site) === 'depart'; });
  box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;align-items:start">'
    + colonne('Arrivées sur le site', '🛬', arr, 'Aucune arrivée à venir.')
    + colonne('Départs du site', '🛫', dep, 'Aucun départ à venir.')
    + '</div>';
}
window.secuChargerHist = async function() {
  const box = document.getElementById('secu-liste'); if (!box) return;
  const du = document.getElementById('secu-du').value, au = document.getElementById('secu-au').value;
  box.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted)">Chargement…</div>';
  let arch = [];
  try { arch = secuListe(await secuReq('GET', 'courses_archive', undefined, { orderBy: '"client"', equalTo: JSON.stringify(SESSION.societe) })); } catch (e) {}
  const vus = {}; SECU.L.forEach(function(c){ vus[c._id] = 1; });
  const L = SECU.L.concat(arch.filter(function(c){ return !vus[c._id]; })).filter(function(c){ const j = String(c.datetime || '').slice(0, 10); return j >= du && j <= au && c.creePar !== 'gerant' && secuSens(c, SECU.site); })
    .sort(function(a, b){ return String(b.datetime).localeCompare(String(a.datetime)); });
  if (SECU.vue !== 'hist') return;
  box.innerHTML = L.length ? '<div style="font-size:13px;font-weight:800;margin:6px 0">' + L.length + ' transfert(s)</div>' + L.slice(0, 300).map(secuCarteHtml).join('') : '<div style="padding:24px;text-align:center;color:var(--muted)">Aucun transfert sur cette période.</div>';
};
// ── Côté CHAUFFEUR : alerte aux agents sécurité à ~10 min du site ───────────
async function checkArriveeSecurite(lat, lng) {
  if (!lat || !lng || !SESSION || SESSION.role !== 'chauffeur') return;
  const moi = SESSION.name, uid = SESSION.uid || (window.fbAuth && window.fbAuth.currentUser ? window.fbAuth.currentUser.uid : null);
  const actives = (D.courses || []).filter(function(c){ return (c.chauffeur === moi || (uid && c.chauffeurUid === uid) || (SESSION.chauffeurId && c.chauffeurId === SESSION.chauffeurId)) && SECU_ACTIFS.indexOf(c.statut) >= 0; });
  if (!actives.length) return;
  if (!window._secuSitesCache || Date.now() - window._secuSitesCache.t > 10 * 60 * 1000) {
    try { window._secuSitesCache = { t: Date.now(), L: secuListe(await secuReq('GET', 'secu_sites')) }; } catch (e) { window._secuSitesCache = { t: Date.now(), L: [] }; }
  }
  const sites = window._secuSitesCache.L.filter(function(s){ return s.lat && s.lng && s.notif && Object.keys(s.notif).length; });
  if (!sites.length) return;
  for (const c of actives) {
    for (const s of sites) {
      if (secuNorm(s.soc) !== secuNorm(c.client)) continue;
      const sens = secuSens(c, s);
      const vient = (sens === 'depart' && ['attribuee', 'acceptee', 'en_route'].indexOf(c.statut) >= 0) || (sens === 'arrivee' && c.statut === 'onboard');
      if (!vient) continue;
      const d = distanceKm(lat, lng, s.lat, s.lng), eta = Math.max(1, Math.round(d * 1.3 / 35 * 60));
      try { await alerteCfgs(); } catch (e) {}
      const cfgCl = alerteCfgDe(c.client);
      if (eta > (cfgCl ? cfgCl.min : SECU_ETA_MIN)) continue;
      const cle = 'mobilea_secu_push_' + c._id + '_' + s._id + '_' + (sens === 'depart' ? 'p' : 'd');
      try { if (localStorage.getItem(cle)) continue; localStorage.setItem(cle, '1'); } catch (e) { if ((window._secuPush || {})[cle]) continue; }
      window._secuPush = window._secuPush || {}; window._secuPush[cle] = 1;
      const pax = (Array.isArray(c.passagers) ? c.passagers : []).filter(function(p){ return p && p.present !== false; }).map(function(p){ return ((p.prenom || '') + ' ' + (p.nom || '')).trim(); }).filter(Boolean).join(', ');
      const moiCh = (D.chauffeurs || []).find(function(x){ return x._id === SESSION.chauffeurId; }) || {};
      const veh = c.vehImmat || moiCh.vehImmatJour || '';
      const msg = (c.chauffeur || moi || 'Le chauffeur') + (veh ? ' (' + veh + ')' : '') + (sens === 'depart' ? ' vient chercher ' : ' amène ') + (pax || 'les passagers') + ' — arrivée dans ~' + eta + ' min';
      try { await alerteChargerVeh(); } catch (e) {}
      const tA = alerteTexte(c, sens === 'depart', eta);
      try { await sendPushNotification('🛡️ ' + (s.nom || 'Site') + ' — ' + tA.titre.replace(/^🚗 /, ''), tA.msg, alerteLien(c._id), Object.keys(s.notif).map(function(k){ return s.notif[k]; }).filter(function(x){ return String(x).indexOf('@') > 0; }).slice(0, 20)); } catch (e) {}
    }
  }
}
window.checkArriveeSecurite = checkArriveeSecurite;
