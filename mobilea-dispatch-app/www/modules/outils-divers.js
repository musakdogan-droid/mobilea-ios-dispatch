// MOBILEA — module « Outils divers » (fin de app.js), extrait le 13/12/2026.
// Chargé juste APRÈS app.js et AVANT les autres modules : même rang d'exécution qu'avant. Contenu identique.
// 4 outils : réparation des comptes partenaires, suggestions d'adresses + suivi client, cache Google Maps, fenêtres sur téléphone.
// ═══════════════════════════════════════════════════════════════════════════
//  RÉPARATION AUTOMATIQUE DES COMPTES PARTENAIRES (admin)
//  Pour réserver, un partenaire doit avoir côté serveur :
//    /roles/<uid> = "partenaire"   et   /partner_societies/<uid> = sa société
//  (exactement le même nom que dans sa fiche). Un compte créé autrement, ou une
//  société renommée, bloquait ses réservations. À l'ouverture de l'app admin
//  (au plus 1 fois / 6 h), on remet ces 2 valeurs en ordre. On ne touche JAMAIS
//  un compte qui a déjà un autre rôle (admin, dispatch, chauffeur…).
// ═══════════════════════════════════════════════════════════════════════════
async function partenairesReparer(force) {
  if(!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin')) return null;
  const CLE = 'mobilea_part_repar_at';
  try { if(!force && Date.now() - (parseInt(localStorage.getItem(CLE))||0) < 6*3600*1000) return null; } catch(e){}
  const bilan = { roles:0, societes:0, ignores:0, erreurs:0 };
  try {
    const tok = await getAuthToken(); if(!tok) return null;
    const lire = async function(chemin){ const r = await fetch(`${FB_URL}/${chemin}.json${authParam(tok)}`); return r.ok ? await r.json() : undefined; };
    const comptes = await lire('client_accounts');
    const roles = await lire('roles');
    const socs = (await lire('partner_societies')) || {};
    if(!comptes || roles === undefined) return null;
    for(const id in comptes) {
      const a = comptes[id] || {};
      if(a.type !== 'partner' || a.source === 'auto_inscription' || !a.uid) continue;
      if(a.bloque || a.archive || a.archived) continue;
      const uid = String(a.uid);
      const societe = String(a.societe || ((a.prenom||'') + ' ' + (a.nom||''))).trim();
      if(!societe) continue;
      const r = (roles||{})[uid];
      if(r && r !== 'partenaire') { bilan.ignores++; continue; }      // autre rôle : on ne touche pas
      if(!r) { if(await fbSetRole(uid, 'partenaire')) bilan.roles++; else bilan.erreurs++; }
      if(socs[uid] !== societe) { if(await fbSetPartnerSociety(uid, societe)) bilan.societes++; else bilan.erreurs++; }
    }
    if(!bilan.erreurs) { try { localStorage.setItem(CLE, String(Date.now())); } catch(e){} }
    if(bilan.roles || bilan.societes) { try { await addLog('🔧 Comptes partenaires réparés : ' + bilan.roles + ' rôle(s), ' + bilan.societes + ' société(s) — leurs réservations sont débloquées'); } catch(e){} }
    return bilan;
  } catch(e) { return bilan; }
}
window.partenairesReparer = partenairesReparer;
setTimeout(function partRepDemarrer(){
  try { if(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin') { partenairesReparer(); return; } } catch(e){}
  setTimeout(partRepDemarrer, 60000);
}, 25000);


// ═══════════════════════════════════════════════════════════════════════════
//  LISTE DE SUGGESTIONS D'ADRESSES (Google) QUI RESTAIT AFFICHÉE
//  Après l'envoi d'une réservation (fenêtre fermée) ou un clic ailleurs, la
//  liste noire des adresses restait à l'écran par-dessus la page. On la
//  masque : à la fermeture d'une fenêtre, quand on quitte le champ adresse,
//  au clic en dehors, avec Échap et au changement de page. Elle se rouvre
//  normalement dès qu'on retape dans un champ adresse.
// ═══════════════════════════════════════════════════════════════════════════
function pacCacher(){
  try { document.querySelectorAll('.pac-container').forEach(function(p){ p.style.setProperty('display','none','important'); }); } catch(e){}
}
window.pacCacher = pacCacher;
function _pacEstChampAdresse(el){ return !!(el && el.dataset && el.dataset.placesReady); }
document.addEventListener('focusout', function(e){
  if(!_pacEstChampAdresse(e.target)) return;
  setTimeout(function(){ if(!_pacEstChampAdresse(document.activeElement)) pacCacher(); }, 300);
}, true);
document.addEventListener('pointerdown', function(e){
  var t = e.target;
  if(t && t.closest && t.closest('.pac-container')) return;      // choix d'une suggestion
  if(_pacEstChampAdresse(t)) return;                             // clic dans le champ adresse
  pacCacher();
}, true);
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') pacCacher(); }, true);
window.addEventListener('hashchange', pacCacher);


// Suivi en direct côté client / partenaire : la carte se met à jour toutes les
// 15 s tant qu'un chauffeur est en route (au lieu d'attendre le rafraîchissement
// général, beaucoup plus lent).
setInterval(function(){
  try {
    if(!(SESSION && SESSION.role === 'client') || document.hidden) return;
    const sec = document.getElementById('cp-map-section');
    if(!(D.courses||[]).some(c => c.chauffeur && CLI_DRV_VISIBLE.includes(c.statut))) return;
    if(typeof refreshClientMap === 'function') refreshClientMap();
  } catch(e){}
}, 15000);

// ═══════════════════════════════════════════════════════════════════════════
//  ★ ÉCONOMIE GOOGLE MAPS : cache des distances et des itinéraires
//  Les mêmes trajets reviennent sans cesse (CDG → Disney, Orly → Paris…) et le
//  même calcul était relancé à chaque changement de véhicule ou réaffichage.
//  - Distance entre 2 adresses : gardée 30 jours (mémoire + stockage local).
//  - Distance depuis une position GPS (temps d'approche) : 3 min, au mètre près
//    arrondi à ~100 m.
//  - Itinéraire dessiné sur la carte : 30 min, en mémoire.
//  Les appels sont interceptés au niveau de Google Maps : aucun écran modifié.
// ═══════════════════════════════════════════════════════════════════════════
(function(){
  const MEM = {}, LS = 'mbl_dm_';
  const norm = function(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); };
  function pt(p) {
    if (p == null) return null;
    if (typeof p === 'string') return 'a:' + norm(p);
    if (p.placeId) return 'p:' + p.placeId;
    if (p.query) return 'a:' + norm(p.query);
    if (p.location) return pt(p.location);
    const lat = typeof p.lat === 'function' ? p.lat() : p.lat, lng = typeof p.lng === 'function' ? p.lng() : p.lng;
    if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) return null;
    return 'g:' + (+lat).toFixed(3) + ',' + (+lng).toFixed(3);
  }
  function ttl(k) { return k.indexOf('g:') >= 0 ? 180000 : 30 * 86400000; }
  function lire(k) {
    const m = MEM[k]; if (m && m.exp > Date.now()) return m.r;
    if (k.indexOf('g:') >= 0) return null;
    try { const v = JSON.parse(localStorage.getItem(LS + k) || 'null'); if (v && v.exp > Date.now()) { MEM[k] = v; return v.r; } } catch(e) {}
    return null;
  }
  function ecrire(k, r) {
    const v = { exp: Date.now() + ttl(k), r: r }; MEM[k] = v;
    if (k.indexOf('g:') >= 0) return;
    try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch(e) {}
  }
  function cleDM(req) {
    if (!req || !req.origins || !req.destinations || req.origins.length !== 1 || req.destinations.length !== 1) return null;
    if (req.drivingOptions || req.transitOptions) return null;
    const o = pt(req.origins[0]), d = pt(req.destinations[0]);
    return (o && d) ? 'dm|' + String(req.travelMode || 'DRIVING') + '|' + o + '|' + d : null;
  }
  function simplifier(res) {
    const e = res.rows[0].elements[0];
    return { originAddresses: res.originAddresses || [], destinationAddresses: res.destinationAddresses || [],
      rows: [{ elements: [{ status: 'OK', distance: { value: e.distance.value, text: e.distance.text }, duration: { value: e.duration.value, text: e.duration.text } }] }] };
  }
  function installer() {
    if (!(window.google && google.maps && google.maps.DistanceMatrixService && google.maps.DirectionsService)) return false;
    const P = google.maps.DistanceMatrixService.prototype;
    if (!P._mblCache) {
      const orig = P.getDistanceMatrix;
      P.getDistanceMatrix = function(req, cb) {
        const k = cleDM(req), hit = k ? lire(k) : null;
        if (hit) { if (typeof cb === 'function') setTimeout(function(){ cb(hit, 'OK'); }, 0); return Promise.resolve(hit); }
        const garder = function(res, status) {
          try { if (k && (status === undefined || status === 'OK') && res && res.rows && res.rows[0] && res.rows[0].elements[0] && res.rows[0].elements[0].status === 'OK') ecrire(k, simplifier(res)); } catch(e) {}
        };
        if (typeof cb === 'function') return orig.call(this, req, function(res, status){ garder(res, status); cb(res, status); });
        const pr = orig.call(this, req);
        return (pr && pr.then) ? pr.then(function(res){ garder(res); return res; }) : pr;
      };
      P._mblCache = true;
    }
    const D2 = google.maps.DirectionsService.prototype;
    if (!D2._mblCache) {
      const origR = D2.route;
      D2.route = function(req, cb) {
        const o = req && pt(req.origin), d = req && pt(req.destination);
        const k = (o && d && !(req.waypoints && req.waypoints.length)) ? 'dir|' + String(req.travelMode || 'DRIVING') + '|' + o + '|' + d : null;
        const m = k && MEM[k];
        if (m && m.exp > Date.now()) { if (typeof cb === 'function') setTimeout(function(){ cb(m.r, 'OK'); }, 0); return Promise.resolve(m.r); }
        const garder = function(res, status){ if (k && (status === undefined || status === 'OK') && res) MEM[k] = { exp: Date.now() + 1800000, r: res }; };
        if (typeof cb === 'function') return origR.call(this, req, function(res, status){ garder(res, status); cb(res, status); });
        const pr = origR.call(this, req);
        return (pr && pr.then) ? pr.then(function(res){ garder(res); return res; }) : pr;
      };
      D2._mblCache = true;
    }
    return true;
  }
  window._mblCacheMapsInstaller = installer;
  if (!installer()) {
    let n = 0;
    const t = setInterval(function(){ if (installer() || ++n > 240) clearInterval(t); }, 500);
  }
})();

// ═══════════════════════════════════════════════════════════════════════════
//  📱 FENÊTRES SUR TÉLÉPHONE
//  Sur iPhone, les grandes fenêtres (rapport environnemental, bilan carbone,
//  rapport vitesse, extraction Excel, documents, agents sécurité) passent en
//  plein écran SOUS la barre d'état, avec un gros bouton « ✕ Fermer », et les
//  tableaux se resserrent pour tenir dans la largeur. Les petites fenêtres
//  (choix du client à l'import, véhicule du jour, formulaires sécurité) restent
//  centrées mais ne passent plus sous l'heure / l'encoche.
//  Sur ordinateur : rien ne change.
// ═══════════════════════════════════════════════════════════════════════════
(function(){
  const PLEIN = ['co2-ov', 'co2a-ov', 'vr-ov', 'xt-ov', 'secu-ov', 'docs-ov', 'docs-form-ov', 'rg-ov', 'rc-ov'];
  const PETIT = ['secu-f-ov', 'imp-cli-ov', 'vj-ov', 'rg-f-ov'];
  function css() {
    if (document.getElementById('mf-css')) return;
    const s = document.createElement('style');
    s.id = 'mf-css';
    s.textContent = '@media (max-width:760px){'
      + '.mf-plein{padding:0!important;align-items:stretch!important;justify-content:stretch!important}'
      + '.mf-plein>div{width:100%!important;max-width:100%!important;height:100%!important;max-height:100%!important;border-radius:0!important;border:0!important;box-sizing:border-box!important;padding-top:env(safe-area-inset-top,0px)!important;padding-bottom:env(safe-area-inset-bottom,0px)!important}'
      + '.mf-plein>div>div{flex-shrink:0}'
      + '.mf-plein>div>div[style*="overflow:auto"]{flex:1 1 auto!important;min-height:0!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-left:12px!important;padding-right:12px!important}'
      + '.mf-plein>div>div:first-child{padding-left:12px!important;padding-right:12px!important}'
      + '.mf-ov table th,.mf-ov table td{padding:6px 4px!important;font-size:11.5px!important;letter-spacing:0!important}'
      + '.mf-ov table th{white-space:normal!important}'
      + '.mf-petit{padding:calc(env(safe-area-inset-top,0px) + 10px) 10px calc(env(safe-area-inset-bottom,0px) + 10px)!important}'
      + '.mf-petit>div{max-height:100%!important}'
      + '.mf-x{min-height:40px;padding:6px 12px!important;display:inline-flex!important;align-items:center;gap:6px;font-size:15px!important}'
      + '.mf-x::after{content:"Fermer";font-size:14px;font-weight:700}'
      + '}';
    document.head.appendChild(s);
  }
  function adapter(el) {
    if (!el || el.nodeType !== 1 || !el.id) return;
    const plein = PLEIN.indexOf(el.id) >= 0;
    if (!plein && PETIT.indexOf(el.id) < 0) return;
    css();
    el.classList.add('mf-ov', plein ? 'mf-plein' : 'mf-petit');
    el.querySelectorAll('button[aria-label="Fermer"]').forEach(function(b){ b.classList.add('mf-x'); });
  }
  function demarrer() {
    try { new MutationObserver(function(L){ L.forEach(function(m){ m.addedNodes.forEach(adapter); }); }).observe(document.body, { childList: true }); } catch (e) {}
  }
  if (document.body) demarrer(); else document.addEventListener('DOMContentLoaded', demarrer);
})();

