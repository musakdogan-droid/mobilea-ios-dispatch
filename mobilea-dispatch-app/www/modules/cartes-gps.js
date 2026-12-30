// MOBILEA — module « Cartes et GPS : carte chauffeurs, historique, points de vitesse, suivi client, attente, carte temps réel » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 20911 à 20936 de app.js (version du 14/12/2026, 14 modules) ───
// ── MARQUEUR MODERNE STYLE UBER/WAZE ──
function buildDriverMarkerHtml(opts) {
  const { prenom, vehicule, statusColor, clientLabel, pulse, heading, ageLabel, ageColor } = opts;
  // SVG icônes véhicules modernes (style flat)
  const vehSvg = {
    berline: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11M5 11h14M5 11a2 2 0 0 0-2 2v3h2m14-5a2 2 0 0 1 2 2v3h-2M7 16h10M7 16v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1m13 0v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.5" cy="13.5" r="1" fill="#fff"/><circle cx="16.5" cy="13.5" r="1" fill="#fff"/></svg>',
    van: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 14V7a1 1 0 0 1 1-1h10l4 4h2a1 1 0 0 1 1 1v3M3 14h18M3 14v2h2m14-2v2h-2M6 16v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1m15 0v1a1 1 0 0 0 1 1h0a1 1 0 0 0 1-1v-1" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="16" r="1.3" fill="#fff"/><circle cx="17" cy="16" r="1.3" fill="#fff"/></svg>',
    sprinter: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="18" height="9" rx="1.5" stroke="#fff" stroke-width="1.6"/><path d="M3 15v2h2m14-2v2h-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="16.5" r="1.3" fill="#fff"/><circle cx="17" cy="16.5" r="1.3" fill="#fff"/><path d="M7 9h4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
    bus: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="11" rx="2" stroke="#fff" stroke-width="1.6"/><path d="M3 16v2h2m14-2v2h-2M3 9h18" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="7" cy="17.5" r="1.2" fill="#fff"/><circle cx="17" cy="17.5" r="1.2" fill="#fff"/></svg>',
    limousine: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M2 12.5l1.2-3.5A2 2 0 0 1 5.1 7.6h13.8a2 2 0 0 1 1.9 1.4L22 12.5M2 12.5h20M2 12.5a1.6 1.6 0 0 0-1 1.5v2.5h2m19-4a1.6 1.6 0 0 1 1 1.5v2.5h-2M5 16.5h14" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.5" cy="14.8" r="1" fill="#fff"/><circle cx="18.5" cy="14.8" r="1" fill="#fff"/><circle cx="12" cy="14.8" r="1" fill="#fff"/></svg>'
  }[vehicule === 'eco' ? 'berline' : vehicule] || '';

  return `
    <div style="display:flex;flex-direction:column;align-items:center;font-family:'Inter',sans-serif">
      ${pulse?`<div style="position:absolute;width:46px;height:46px;border-radius:50%;background:${statusColor}33;animation:mapPulse 2s ease-out infinite;top:-2px"></div>`:''}
      <div style="position:relative;width:42px;height:42px;border-radius:50%;background:${statusColor};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,0.35),0 0 0 3px #fff;z-index:2">
        ${vehSvg}
        ${(heading!=null)?`<div style="position:absolute;top:-9px;left:50%;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:11px solid ${statusColor};transform-origin:50% 30px;transform:translateX(-50%) rotate(${heading}deg);filter:drop-shadow(0 1px 1px rgba(0,0,0,0.3))"></div>`:''}
      </div>
      <div style="position:relative;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${statusColor};margin-top:-1px;z-index:1;filter:drop-shadow(0 2px 1px rgba(0,0,0,0.2))"></div>
      <div style="background:#fff;color:#1a1a1a;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.2);margin-top:3px;letter-spacing:0.2px">${prenom}</div>
      ${ageLabel?`<div style="background:#fff;color:#374151;font-size:9.5px;font-weight:700;padding:1px 7px;border-radius:10px;white-space:nowrap;margin-top:2px;box-shadow:0 1px 4px rgba(0,0,0,0.18);display:flex;align-items:center;gap:4px"><span style="width:7px;height:7px;border-radius:50%;background:${ageColor||'#9ca3af'};display:inline-block"></span>${ageLabel}</div>`:''}
      ${clientLabel?`<div style="background:${statusColor};color:#fff;font-size:9px;font-weight:700;padding:2px 8px;border-radius:12px;white-space:nowrap;margin-top:3px;max-width:110px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 6px rgba(0,0,0,0.2)">${clientLabel}</div>`:''}
    </div>`;
}

// ─── bloc d'origine : lignes 20937 à 21223 de app.js (version du 14/12/2026, 14 modules) ───
// ── CARTE CHAUFFEURS (page dédiée) ──
let ccMap = null;
let ccMarkers = {};
let ccInterval = null;

function initCarteChauffeurs() {
  if(ccMap) { setTimeout(()=>ccMap.invalidateSize(), 200); refreshCarteChauffeurs(); return; }
  if(!window.L) {
    if(window._leafletLoading) return; // chargement déjà en cours
    window._leafletLoading = true;
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => { window._leafletLoading = false; createCC(); };
    script.onerror = () => { window._leafletLoading = false; };
    document.head.appendChild(script);
  } else {
    createCC();
  }
}

function createCC() {
  if(ccMap || !window.L) return;
  const _el = document.getElementById('cc-map');
  if(!_el || _el._leaflet_id) return;
  ccMap = window.L.map('cc-map', {zoomControl:true, attributionControl:false}).setView([48.9606, 2.5889], 10);
  window.L.tileLayer('https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=McFYT7ift0ED35g7Kc0B', {
    maxZoom: 20, tileSize: 512, zoomOffset: -1, crossOrigin: true
  }).addTo(ccMap);
  window.L.control.attribution({prefix:'© MapTiler © OSM'}).addTo(ccMap);
  refreshCarteChauffeurs();
  // Rafraîchir auto toutes les 15s
  if(ccInterval) clearInterval(ccInterval);
  ccInterval = setInterval(()=>{
    if(document.getElementById('page-cartechauffeurs')?.classList.contains('on')) refreshCarteChauffeurs();
  }, 15000);
}

// ★ CARTE DES CHAUFFEURS — règles d'affichage
//  • EN LIGNE (partage actif, position < 10 min, pas en pause)   → BLEU
//  • EN LIGNE avec un transfert attribué (en cours, ou attribué /
//    accepté pour aujourd'hui)                                     → ORANGE
//  • HORS LIGNE ou EN PAUSE                                        → pas sur la carte
const CARTE_BLEU = '#2563eb', CARTE_ORANGE = '#f0934a', CARTE_SEUIL_MIN = 10;
function carteGpsTime(c) { return (c && c.gps && c.gps.at) ? c.gps.at : ((c && c.gpsUpdated) || null); }
// En pause : drapeau posé par l'appli du chauffeur. Une position envoyée APRÈS
// le début de la pause veut dire qu'il a repris (pas de drapeau oublié).
function carteEnPause(c) {
  if (!c || !c.enPause) return false;
  const t = carteGpsTime(c);
  return !(t && c.pauseDepuis && new Date(t).getTime() > new Date(c.pauseDepuis).getTime());
}
function carteEnLigne(c) {
  if (!c || !c.gpsActive || !c.gps || !c.gps.lat || carteEnPause(c)) return false;
  const t = carteGpsTime(c);
  return !!t && (Date.now() - new Date(t).getTime()) / 60000 <= CARTE_SEUIL_MIN;
}
function carteCourseAttribuee(c, courses) {
  if (!c) return null;
  if (c.extCourseId) { const xc = (courses || []).find(function(y){ return y && y._id === c.extCourseId; }); if (xc) return xc; }
  const name = (c.prenom || '') + (c.nom ? ' ' + c.nom : '');
  const aLui = (courses || []).filter(function(x){ return x && (x.chauffeur === name || (x.chauffeurId && x.chauffeurId === c._id)); });
  const enCours = aLui.find(function(x){ return ['en_route','sur_place','onboard'].indexOf(x.statut) >= 0; });
  if (enCours) return enCours;
  let auj = '';
  try { auj = new Date().toLocaleDateString('fr-CA', { timeZone: 'Europe/Paris' }); } catch(e) { auj = new Date().toISOString().slice(0,10); }
  return aLui.filter(function(x){ return ['attribuee','acceptee'].indexOf(x.statut) >= 0 && String(x.datetime || '').slice(0,10) === auj; })
    .sort(function(a,b){ return String(a.datetime||'').localeCompare(String(b.datetime||'')); })[0] || null;
}
function carteLegende(contId) {
  const cont = document.getElementById(contId);
  if (!cont || cont.querySelector('.carte-legende')) return;
  const d = document.createElement('div');
  d.className = 'carte-legende';
  d.style.cssText = 'position:absolute;left:10px;bottom:10px;z-index:1000;background:rgba(255,255,255,0.95);color:#111827;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,0.2);display:flex;gap:10px;flex-wrap:wrap;pointer-events:none';
  d.innerHTML = '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + CARTE_BLEU + ';margin-right:4px;vertical-align:-1px"></span>En ligne</span>'
    + '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + CARTE_ORANGE + ';margin-right:4px;vertical-align:-1px"></span>Transfert attribué</span>'
    + '<span style="color:#6b7280;font-weight:600">Hors ligne / en pause : masqués</span>';
  cont.appendChild(d);
}
// Chauffeurs EXTERNES (lien #c/…) : ils n'ont pas de fiche chauffeur, leur
// position est envoyée sur le transfert par la page du lien. On les ajoute à
// la carte comme les autres (même règle : position < 10 min).
function carteExternes(courses, filtre) {
  const finis = ['terminee','payee','facturee','annulee','noshow'];
  const out = [];
  (courses || []).forEach(function(c){
    if (!c || !c.extChauffeurNom || finis.indexOf(c.statut) >= 0) return;
    if (filtre && !filtre(c)) return;
    const lat = parseFloat(c.extLastLat), lng = parseFloat(c.extLastLng);
    if (isNaN(lat) || isNaN(lng) || !c.extLastPos) return;
    const p = String(c.chauffeur || c.extChauffeurNom).trim().split(' ');
    out.push({ _id: 'ext_' + c._id, prenom: p[0] || '', nom: p.slice(1).join(' '), tel: c.extChauffeurTel || c.chauffeurTel || '',
      vehicule: c.vehicule || 'berline', statut: 'disponible', gpsActive: true, soc_nom: '🔗 Chauffeur externe (lien)',
      gps: { lat: lat, lng: lng, acc: c.extLastAcc || null, at: c.extLastPos }, externe: true, extCourseId: c._id });
  });
  return out;
}
window.carteEnLigne = carteEnLigne; window.carteCourseAttribuee = carteCourseAttribuee; window.carteExternes = carteExternes;

window.refreshCarteChauffeurs = async function() {
  // Positions FRAÎCHES : sans cela la carte relisait une copie vieille de 30 s.
  try { fbInvalidate('chauffeurs'); } catch(e){}
  let chauffeurs = await fbGet('chauffeurs');
  const courses = await fbGet('courses');
  D.chauffeurs = chauffeurs;
  // GÉRANT : la carte montre les chauffeurs de SA société + tout chauffeur du
  // RÉSEAU qui réalise actuellement l'un de SES transferts (pour suivre sa
  // position pendant la course).
  if(SESSION && SESSION.role==='chauffeur' && (SESSION.gerant || SESSION.gerantPro)){
    var _soc = (SESSION.socNom||'').trim();
    var _moi = (SESSION.name||'').trim();
    var _finis = ['terminee','payee','annulee','noshow'];
    var _reseauNames = {}, _reseauIds = {};
    (courses||[]).forEach(function(c){
      var aMoi = (c.createdBy||'').trim()===_moi
        || (c.ouvertePar||'').trim()===_moi
        || (c.creePar==='gerant' && (c.soc_nom||'').trim()===_soc && _soc);
      if(aMoi && _finis.indexOf(c.statut)<0){
        if(c.chauffeur) _reseauNames[(c.chauffeur||'').trim()] = true;
        if(c.chauffeurId) _reseauIds[c.chauffeurId] = true;
      }
    });
    chauffeurs = chauffeurs.filter(function(c){
      var nom = (c.prenom+(c.nom?' '+c.nom:'')).trim();
      return (c.soc_nom||'').trim() === _soc || _reseauNames[nom] || _reseauIds[c._id];
    });
  }
  D.courses = courses.sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0));
  try { _splitGerantCourses(); } catch(e){} // ne pas réinjecter les transferts gérant dans le CA
  // Chauffeurs externes (lien) : visibles sur la carte comme les autres.
  try {
    const _estGerant = SESSION && SESSION.role==='chauffeur' && (SESSION.gerant || SESSION.gerantPro);
    if ((SESSION && (SESSION.role==='admin' || SESSION.role==='dispatch')) || _estGerant) {
      const _gSoc = (SESSION.socNom||'').trim(), _gMoi = (SESSION.name||'').trim();
      chauffeurs = chauffeurs.concat(carteExternes(courses, _estGerant ? function(c){
        return (c.createdBy||'').trim()===_gMoi || (c.ouvertePar||'').trim()===_gMoi || (c.creePar==='gerant' && (c.soc_nom||'').trim()===_gSoc && _gSoc);
      } : null));
    }
  } catch(e){}
  // On affiche tous les chauffeurs qui ont une position connue, mais on
  // distingue "en ligne" (position récente < 10 min) de "hors ligne" (position
  // périmée). Le SEUIL_PERIME_MIN décide de la bascule.
  const SEUIL_PERIME_MIN = 10;
  // Horodatage de la dernière position : gps.at (nouveau format) ou, à défaut,
  // gpsUpdated (ancien format écrit par les versions précédentes de l'app).
  // Sans ce repli, les chauffeurs sur l'ancien format n'apparaissaient jamais
  // comme "en ligne".
  const gpsTime = (c) => (c.gps && c.gps.at) ? c.gps.at : (c.gpsUpdated || null);
  const estPerimee = (c) => {
    const t = gpsTime(c);
    if(!t) return true;
    return (Date.now() - new Date(t).getTime())/60000 > SEUIL_PERIME_MIN;
  };
  // Sur la carte : UNIQUEMENT les chauffeurs en ligne (hors ligne et en pause masqués).
  const active = chauffeurs.filter(carteEnLigne);
  const nbAvecTransfert = active.filter(c => carteCourseAttribuee(c, D.courses)).length;

  const cnt = document.getElementById('cc-count');
  const upd = document.getElementById('cc-updated');
  if(cnt) cnt.textContent = active.length+' en ligne'+(nbAvecTransfert?' · '+nbAvecTransfert+' avec transfert':'');
  try { carteLegende('cc-map-container'); } catch(e){}
  if(upd) upd.textContent = 'Mis à jour : '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Paris'});

  if(!ccMap && window.L) { createCC(); return; }
  if(!ccMap) { setTimeout(refreshCarteChauffeurs, 800); return; }

  const activeIds = active.map(c=>c._id);
  Object.keys(ccMarkers).forEach(id=>{
    if(!activeIds.includes(id)){ccMap.removeLayer(ccMarkers[id]);delete ccMarkers[id];}
  });
  // ★ Nettoyer les traces live des chauffeurs qui ne sont plus actifs
  if(window._ccLiveLines) {
    Object.keys(window._ccLiveLines).forEach(id=>{
      if(!activeIds.includes(id)) {
        try { ccMap.removeLayer(window._ccLiveLines[id]); } catch(e){}
        delete window._ccLiveLines[id];
        if(window._ccLiveTraces) delete window._ccLiveTraces[id];
      }
    });
  }

  const bounds = [];
  // Anti-superposition : quand plusieurs chauffeurs sont quasi au même endroit
  // (aéroport, Disney…), leurs marqueurs se cachent. On écarte légèrement en
  // cercle ceux qui partagent presque la même position, pour les distinguer.
  const _placed = [];
  const _offsetPos = (lat, lng) => {
    // ~0.0003° ≈ 30 m. On regroupe par proximité.
    const key = lat.toFixed(3) + ',' + lng.toFixed(3);
    const n = _placed.filter(k => k === key).length;
    _placed.push(key);
    if(n === 0) return [lat, lng];
    // Décale en cercle : rayon croissant selon le nombre d'occupants.
    const angle = (n * 55) * Math.PI/180;
    const r = 0.00035 + Math.floor(n/6)*0.00035; // ~35 m par anneau
    return [lat + r*Math.cos(angle), lng + r*Math.sin(angle)];
  };
  // ★ TRACÉ GPS EN DIRECT (client-side uniquement, zéro coût Firebase)
  // On garde en mémoire les N dernières positions de chaque chauffeur et on
  // dessine un trait coloré de leur déplacement. Max 200 points/chauffeur = ~50 min.
  if(!window._ccLiveTraces) window._ccLiveTraces = {};
  if(!window._ccLiveLines) window._ccLiveLines = {};
  const MAX_TRACE_PTS = 200;

  active.forEach(c=>{
    const name = c.prenom+(c.nom?' '+c.nom:'');
    const vehIcon = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
    // Transfert attribué : celui réellement commencé d'abord, sinon attribué / accepté pour aujourd'hui.
    const course = carteCourseAttribuee(c, D.courses);
    const perime = false; // les chauffeurs hors ligne ne sont plus affichés

    // ★ Accumulation des points pour le tracé en direct
    if(!perime && c.gps && c.gps.lat && c.gps.lng) {
      if(!window._ccLiveTraces[c._id]) window._ccLiveTraces[c._id] = [];
      const traceArr = window._ccLiveTraces[c._id];
      const last = traceArr[traceArr.length - 1];
      // N'ajouter que si la position a changé (évite les doublons)
      if(!last || Math.abs(last[0] - c.gps.lat) > 0.00005 || Math.abs(last[1] - c.gps.lng) > 0.00005) {
        traceArr.push([c.gps.lat, c.gps.lng]);
        if(traceArr.length > MAX_TRACE_PTS) traceArr.shift();
      }
      // Dessiner / mettre à jour la polyline (uniquement si >= 2 points)
      if(traceArr.length >= 2 && window._ccShowLiveTraces !== false) {
        // Couleur selon statut : orange en course, vert dispo, gris sinon
        const traceColor = course ? CARTE_ORANGE : CARTE_BLEU;
        if(window._ccLiveLines[c._id]) {
          window._ccLiveLines[c._id].setLatLngs(traceArr).setStyle({ color: traceColor });
        } else {
          window._ccLiveLines[c._id] = window.L.polyline(traceArr, {
            color: traceColor, weight: 3, opacity: 0.75, dashArray: '6,6'
          }).addTo(ccMap);
        }
      }
    }
    // Périmé → gris. Sinon couleur normale (orange si en course, rouge si
    // indisponible, vert si dispo).
    const statusColor = course ? CARTE_ORANGE : CARTE_BLEU;
    const gpsAge = c.gps.at ? Math.round((Date.now()-new Date(c.gps.at).getTime())/60000) : null;
    // Âge de la position, vitesse et direction (affichés sur le marqueur et dans la bulle)
    const _ageInfo = formatGpsAge(gpsTime(c));
    const _ageCourt = !_ageInfo ? '' : (_ageInfo.minutes < 1 ? 'en direct' : (_ageInfo.minutes < 60 ? _ageInfo.minutes + ' min' : Math.floor(_ageInfo.minutes/60) + ' h' + (_ageInfo.minutes%60 ? String(_ageInfo.minutes%60).padStart(2,'0') : '')));
    const _kmh = (c.gps.speed != null && !isNaN(c.gps.speed)) ? Math.round(c.gps.speed * 3.6) : 0;
    const _cap = (c.gps.heading != null && !isNaN(c.gps.heading)) ? ['Nord','Nord-Est','Est','Sud-Est','Sud','Sud-Ouest','Ouest','Nord-Ouest'][Math.round(c.gps.heading / 45) % 8] : '';

    const iconHtml = buildDriverMarkerHtml({
      prenom: c.prenom,
      vehicule: c.vehicule||'berline',
      statusColor: statusColor,
      clientLabel: course ? ((HT_ST[course.statut] || '') + (course.client ? ' · ' + course.client : '')) : '',
      pulse: !!course,
      heading: (!perime && c.gps && c.gps.heading!=null) ? c.gps.heading : null,
      ageLabel: _ageCourt + ((!perime && _kmh >= 3) ? ' · ' + _kmh + ' km/h' : ''),
      ageColor: _ageInfo ? (_ageInfo.minutes < 2 ? '#22c55e' : (_ageInfo.minutes < 10 ? '#f0934a' : '#9ca3af')) : '#9ca3af'
    });

    const icon = window.L.divIcon({ html: perime ? `<div style="opacity:0.45;filter:grayscale(1)">${iconHtml}</div>` : iconHtml, className: '', iconSize: [90, 90], iconAnchor: [45, 45], popupAnchor: [0, -40] });

    const popup = `<div style="font-family:'Inter',sans-serif;min-width:180px">
      <div style="font-size:14px;font-weight:700;margin-bottom:6px">${vehIcon} ${name}${perime?' <span style="font-size:10px;color:#9ca3af;font-weight:600">(hors ligne)</span>':''}${c.externe?' <span style="font-size:10px;color:#7c3aed;font-weight:700">🔗 externe</span>':''}</div>
      <div style="font-size:11px;color:#666;margin-bottom:3px">${sBdg(c.statut)}</div>
      ${perime
        ? `${(()=>{ const a=formatGpsAge(gpsTime(c)); return `<div style="font-size:11px;color:#9ca3af;font-weight:600;margin:4px 0">⚫ Hors ligne — dernière position ${a?a.texte:''}</div>`; })()}`
        : (course?`<div style="font-size:11px;color:${CARTE_ORANGE};font-weight:700;margin:4px 0">🟠 ${E(HT_ST[course.statut]||'Transfert attribué')} — ${E(course.client||'')}<br>${E((course.datetime||'').slice(11,16))} · ${E(course.depart||course.lieu||'')} → ${E(course.arrivee||'')}</div>`:`<div style="font-size:11px;color:${CARTE_BLEU};font-weight:700;margin:4px 0">🔵 En ligne — sans transfert</div>`)}
      ${!perime ? `<div style="font-size:11px;color:#374151;margin:2px 0">${_kmh >= 3 ? '🚘 ' + _kmh + ' km/h' + (_cap ? ' · direction ' + _cap : '') : '🅿️ À l\'arrêt'}${c.gps.acc ? ' · précision ±' + c.gps.acc + ' m' : ''}</div>` : ''}
      ${!perime ? (()=>{ const a=formatGpsAge(gpsTime(c)); return a?`<div style="font-size:10px;color:${a.couleur};font-weight:600">📍 Position ${a.texte}</div>`:''; })() : ''}
      <a href="https://www.google.com/maps?q=${c.gps.lat},${c.gps.lng}" target="_blank" style="display:block;margin-top:6px;font-size:11px;color:#00b4ff;text-decoration:none">Ouvrir dans Google Maps →</a>
    </div>`;

    const _pos = _offsetPos(c.gps.lat, c.gps.lng);
    if(ccMarkers[c._id]) {
      ccMarkers[c._id].setLatLng(_pos).setIcon(icon).setPopupContent(popup);
    } else {
      ccMarkers[c._id] = window.L.marker(_pos, {icon}).addTo(ccMap).bindPopup(popup);
    }
    bounds.push(_pos);
  });

  // Ajuster la vue pour voir tous les chauffeurs
  if(bounds.length && !ccMap._userMoved) {
    if(bounds.length===1) ccMap.setView(bounds[0], 13);
    else ccMap.fitBounds(bounds, {padding:[50,50], maxZoom:14});
  }
  try { populateCcHistDrivers(); } catch(e){}
  // ★ Mise à jour du panneau détail (stats + liste chauffeurs + actions)
  try { _ccRenderDetailPanel(chauffeurs, D.courses, gpsTime, estPerimee); } catch(e){ console.warn('cc panel:', e); }
};

// ─── bloc d'origine : lignes 21224 à 21398 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════════
// PANNEAU DÉTAIL CARTE CHAUFFEURS (stats + liste + filtres + actions rapides)
// ═══════════════════════════════════════════════════════════════════════════
// Injecté dynamiquement sous le bloc carte, met à jour à chaque refresh.
// Pour chaque chauffeur : nom, véhicule, statut, course en cours, GPS âge,
// boutons 📍 Centrer, 📞 Appeler, 💬 SMS, 📱 WhatsApp.
function _ccRenderDetailPanel(chauffeurs, courses, gpsTime, estPerimee) {
  const mapContainer = document.getElementById('cc-map-container');
  if(!mapContainer) return;
  let panel = document.getElementById('cc-detail-panel');
  if(!panel) {
    panel = document.createElement('div');
    panel.id = 'cc-detail-panel';
    panel.style.cssText = 'margin-top:14px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);overflow:hidden';
    panel.innerHTML = `
      <div id="cc-stats-bar" style="display:grid;grid-template-columns:repeat(5,1fr);gap:1px;background:var(--border)">
        <div class="cc-stat" data-filter="all"       style="background:var(--card);padding:10px 8px;text-align:center;cursor:pointer;transition:background .15s">
          <div style="font-size:18px;font-weight:800;color:var(--white)" id="cc-s-all">0</div>
          <div style="font-size:10px;color:var(--muted);margin-top:2px">TOTAL</div>
        </div>
        <div class="cc-stat" data-filter="en_course" style="background:var(--card);padding:10px 8px;text-align:center;cursor:pointer;transition:background .15s">
          <div style="font-size:18px;font-weight:800;color:#f0934a" id="cc-s-course">0</div>
          <div style="font-size:10px;color:var(--muted);margin-top:2px">🟠 Transfert</div>
        </div>
        <div class="cc-stat" data-filter="dispo"     style="background:var(--card);padding:10px 8px;text-align:center;cursor:pointer;transition:background .15s">
          <div style="font-size:18px;font-weight:800;color:#2563eb" id="cc-s-dispo">0</div>
          <div style="font-size:10px;color:var(--muted);margin-top:2px">🔵 En ligne</div>
        </div>
        <div class="cc-stat" data-filter="pause"     style="background:var(--card);padding:10px 8px;text-align:center;cursor:pointer;transition:background .15s">
          <div style="font-size:18px;font-weight:800;color:#a16207" id="cc-s-indispo">0</div>
          <div style="font-size:10px;color:var(--muted);margin-top:2px">☕ En pause</div>
        </div>
        <div class="cc-stat" data-filter="offline"   style="background:var(--card);padding:10px 8px;text-align:center;cursor:pointer;transition:background .15s">
          <div style="font-size:18px;font-weight:800;color:#9ca3af" id="cc-s-offline">0</div>
          <div style="font-size:10px;color:var(--muted);margin-top:2px">⚫ Hors ligne</div>
        </div>
      </div>
      <div style="padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-top:1px solid var(--border);background:var(--card2)">
        <input id="cc-search-drv" type="search" placeholder="🔎 Rechercher un chauffeur…" oninput="_ccRenderList()"
          style="flex:1;min-width:180px;padding:8px 12px;border:1px solid var(--border);border-radius:8px;background:var(--dark);color:var(--white);font-size:13px">
        <span id="cc-filter-label" style="font-size:11px;color:var(--muted);font-weight:600">Filtre : Tous</span>
      </div>
      <div id="cc-drv-list" style="max-height:520px;overflow-y:auto;padding:8px"></div>
    `;
    mapContainer.parentNode.insertBefore(panel, mapContainer.nextSibling);
    // Click handlers sur les stats (filtre)
    panel.querySelectorAll('.cc-stat').forEach(el => {
      el.addEventListener('click', () => {
        panel.querySelectorAll('.cc-stat').forEach(e => { e.style.background = 'var(--card)'; });
        el.style.background = 'rgba(200,168,76,0.15)';
        window._ccFilter = el.getAttribute('data-filter');
        const labels = {all:'Tous', en_course:'Transfert attribué', dispo:'En ligne', pause:'En pause', offline:'Hors ligne'};
        const fl = document.getElementById('cc-filter-label');
        if(fl) fl.textContent = 'Filtre : ' + (labels[window._ccFilter] || 'Tous');
        _ccRenderList();
      });
    });
  }

  // ── Calcul des stats ──
  let nbCourse = 0, nbDispo = 0, nbIndispo = 0, nbOffline = 0;

  const items = chauffeurs.map(c => {
    const name = c.prenom + (c.nom ? ' ' + c.nom : '');
    const course = carteCourseAttribuee(c, courses);
    const perime = !carteEnLigne(c);
    let cat;
    if(carteEnPause(c))               cat = 'pause';
    else if(perime)                   cat = 'offline';
    else if(course)                   cat = 'en_course';
    else                              cat = 'dispo';

    if(cat === 'en_course') nbCourse++;
    else if(cat === 'dispo') nbDispo++;
    else if(cat === 'pause') nbIndispo++;
    else if(cat === 'offline') nbOffline++;

    return { c, name, course, perime, cat };
  });

  // Mise à jour des compteurs
  const upd = (id, v) => { const e = document.getElementById(id); if(e) e.textContent = v; };
  upd('cc-s-all', items.length);
  upd('cc-s-course', nbCourse);
  upd('cc-s-dispo', nbDispo);
  upd('cc-s-indispo', nbIndispo);
  upd('cc-s-offline', nbOffline);

  // Stocker la liste pour le filtre
  window._ccAllItems = items;
  _ccRenderList();
}

// Rendu de la liste des chauffeurs (avec filtre + recherche)
window._ccRenderList = function() {
  const listEl = document.getElementById('cc-drv-list');
  if(!listEl) return;
  const items = window._ccAllItems || [];
  const filter = window._ccFilter || 'all';
  const q = (document.getElementById('cc-search-drv')?.value || '').trim().toLowerCase();

  const filtered = items.filter(it => {
    if(filter !== 'all' && it.cat !== filter) return false;
    if(q && !it.name.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => {
    // Tri : en course d'abord, puis dispo, puis indispo, puis offline
    const order = {en_course:0, dispo:1, pause:2, offline:3};
    if(order[a.cat] !== order[b.cat]) return order[a.cat] - order[b.cat];
    return a.name.localeCompare(b.name, 'fr');
  });

  if(!filtered.length) {
    listEl.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted);font-size:13px">Aucun chauffeur dans ce filtre</div>';
    return;
  }

  const vehEmoji = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'};
  const statusLabel = {en_course:'En ligne · transfert attribué', dispo:'En ligne', pause:'En pause — position non partagée', offline:'Hors ligne'};
  const statusColor = {en_course:'#f0934a', dispo:'#2563eb', pause:'#a16207', offline:'#9ca3af'};

  listEl.innerHTML = filtered.map(it => {
    const { c, name, course, cat } = it;
    const vi = vehEmoji[c.vehicule] || '🚗';
    const col = statusColor[cat];
    const lbl = statusLabel[cat];
    const gpsAge = (c.gps && c.gps.at) ? formatGpsAge(c.gps.at) : null;
    const tel = (c.tel || '').trim();
    const telDigits = tel.replace(/[^0-9+]/g, '');
    let telIntl = '';
    if(telDigits.startsWith('+')) telIntl = telDigits;
    else if(telDigits.startsWith('00')) telIntl = '+' + telDigits.slice(2);
    else if(telDigits.startsWith('0')) telIntl = '+33' + telDigits.slice(1);
    else if(telDigits) telIntl = '+' + telDigits;
    const waNum = telIntl.replace(/[^0-9]/g, '');

    const centerBtn = (c.gps && c.gps.lat && (cat === 'en_course' || cat === 'dispo'))
      ? `<button onclick="_ccCenterOn('${c._id}', ${c.gps.lat}, ${c.gps.lng})" title="Centrer la carte" style="background:#3b82f6;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer">📍 Centrer</button>`
      : '';
    const trajetsBtn = c.externe ? '' : `<button onclick="openCarteTrajets('${c._id}')" title="Voir trajets et arrêts du jour" style="background:#8b5cf6;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer">🗺️ Trajets</button>`;
    const telBtns = telIntl ? `
      <a href="tel:${E(telIntl)}" title="Appeler" style="background:#22c55e;color:#fff;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:700;text-decoration:none">📞</a>
      <a href="sms:${E(telIntl)}" title="SMS" style="background:#2563eb;color:#fff;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:700;text-decoration:none">💬</a>
      <a href="https://wa.me/${waNum}" target="_blank" title="WhatsApp" style="background:#25d366;color:#fff;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:700;text-decoration:none">📱</a>
    ` : '<span style="font-size:10px;color:var(--muted)">(pas de n°)</span>';

    const courseHtml = (course && cat !== 'offline')
      ? `<div style="margin-top:6px;padding:6px 10px;background:rgba(240,147,74,0.1);border-left:3px solid #f0934a;border-radius:4px;font-size:11px;color:var(--white)">
           ▶ <b>${E(course.client || '—')}</b> · ${E(course.depart || '')} → ${E(course.arrivee || '')}
           ${course.datetime ? `<span style="color:var(--muted);margin-left:4px">· ${E(new Date(course.datetime).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))}</span>` : ''}
         </div>`
      : '';

    return `<div style="padding:10px 12px;margin-bottom:6px;background:var(--card2);border:1px solid var(--border);border-radius:8px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <div style="flex:1;min-width:140px">
          <div style="font-size:13px;font-weight:800;color:var(--white)">${vi} ${E(name)}</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:2px;flex-wrap:wrap">
            <span style="display:inline-block;width:8px;height:8px;background:${col};border-radius:50%"></span>
            <span style="font-size:11px;color:${col};font-weight:700">${lbl}</span>
            ${gpsAge ? `<span style="font-size:10px;color:${gpsAge.couleur};font-weight:600">· 📍 ${gpsAge.texte}</span>` : ''}
            ${c.soc_nom ? `<span style="font-size:10px;color:var(--muted);font-weight:600">· ${E(c.soc_nom)}</span>` : ''}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">
          ${centerBtn}
          ${trajetsBtn}
          ${telBtns}
        </div>
      </div>
      ${courseHtml}
    </div>`;
  }).join('');
};

// ─── bloc d'origine : lignes 21824 à 21917 de app.js (version du 14/12/2026, 14 modules) ───
// ── HISTORIQUE DE DÉPLACEMENT (relecture du trajet d'un chauffeur) ──────────
window._ccTrace = null;

// Renvoie la liste des chauffeurs VISIBLES pour l'utilisateur courant.
// Un gérant ne voit QUE les chauffeurs de sa société (soc_nom === SESSION.socNom).
// Un admin / dispatch voit tout.
function _ccChauffeursVisibles() {
  const tous = (D.chauffeurs || []).filter(c => !c.archived);
  // Gérant : filtre strict sur sa société
  if (SESSION && SESSION.role === 'chauffeur' && SESSION.gerant && SESSION.socNom) {
    const soc = SESSION.socNom.trim();
    return tous.filter(c => (c.soc_nom||'').trim() === soc);
  }
  return tous;
}

window.populateCcHistDrivers = function(){
  const sel = document.getElementById('cc-hist-driver');
  if(!sel) return;
  try { vrBouton(); } catch(e) {}

  // Alimenter le select caché (pour compat avec voirTraceChauffeur qui lit sel.value)
  // ★ Pour un gérant : uniquement les chauffeurs de sa société.
  const list = _ccChauffeursVisibles().slice().sort(function(a,b){ return (a.prenom||'').localeCompare(b.prenom||''); });
  if(list.length) {
    sel.innerHTML = '<option value="">Choisir un chauffeur…</option>' + list.map(function(c){
      return '<option value="'+c._id+'">'+E((c.prenom||'')+(c.nom?' '+c.nom:''))+'</option>';
    }).join('');
  }

  // Remplacer visuellement le select par une barre de recherche + dropdown filtrée
  if(!document.getElementById('cc-hist-search')) {
    sel.style.display = 'none';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;min-width:200px;flex:1;max-width:280px';
    wrap.innerHTML =
      '<input type="text" id="cc-hist-search" placeholder="🔎 Rechercher un chauffeur…" autocomplete="off" '
      + 'style="padding:6px 10px;width:100%;border:1px solid var(--border);border-radius:6px;background:var(--dark);color:var(--white);font-size:12px;box-sizing:border-box" '
      + 'oninput="ccHistFilter(this.value)" onfocus="ccHistFilter(this.value)" onblur="setTimeout(ccHistCloseDrop,200)">'
      + '<div id="cc-hist-drop" style="display:none;position:absolute;top:100%;left:0;right:0;max-height:260px;overflow-y:auto;background:var(--card);border:1px solid var(--border);border-radius:6px;margin-top:2px;z-index:1000;box-shadow:0 4px 16px rgba(0,0,0,0.35)"></div>';
    sel.parentNode.insertBefore(wrap, sel);
  }

  const dt = document.getElementById('cc-hist-date');
  if(dt && !dt.value) dt.value = new Date().toISOString().slice(0,10);
};

// Filtre la dropdown d'historique au fur et à mesure que l'utilisateur tape
// ★ Un gérant ne voit que ses chauffeurs (via _ccChauffeursVisibles)
window.ccHistFilter = function(query){
  const drop = document.getElementById('cc-hist-drop');
  if(!drop) return;
  const q = String(query||'').trim().toLowerCase();
  const list = _ccChauffeursVisibles().slice().sort(function(a,b){ return (a.prenom||'').localeCompare(b.prenom||''); });
  const filtered = q ? list.filter(function(c){
    const nom = ((c.prenom||'')+' '+(c.nom||'')).toLowerCase();
    const tel = String(c.tel||'').toLowerCase();
    const email = String(c.email||'').toLowerCase();
    return nom.includes(q) || tel.includes(q) || email.includes(q);
  }) : list;

  if(!filtered.length) {
    drop.innerHTML = '<div style="padding:12px;color:var(--muted);font-size:12px;text-align:center">Aucun chauffeur trouvé</div>';
  } else {
    drop.innerHTML = filtered.slice(0, 50).map(function(c){
      const nom = ((c.prenom||'')+(c.nom?' '+c.nom:'')).trim() || 'Sans nom';
      const tel = c.tel ? ' · ' + E(String(c.tel)) : '';
      const nomEsc = nom.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
      return '<div onclick="ccHistSelect(\''+c._id+'\',\''+nomEsc+'\')" '
        + 'style="padding:9px 12px;cursor:pointer;border-bottom:1px solid var(--border);font-size:12px;color:var(--white)" '
        + 'onmouseover="this.style.background=\'var(--card2)\'" onmouseout="this.style.background=\'\'">'
        + '👤 <strong>' + E(nom) + '</strong>'
        + '<span style="color:var(--muted);font-size:10px">' + tel + '</span>'
        + '</div>';
    }).join('');
  }
  drop.style.display = 'block';
};

// Sélection d'un chauffeur depuis la dropdown : remplit le select caché
// (voirTraceChauffeur continuera de le lire pour récupérer l'ID et le nom)
window.ccHistSelect = function(id, nom){
  const sel = document.getElementById('cc-hist-driver');
  const inp = document.getElementById('cc-hist-search');
  const drop = document.getElementById('cc-hist-drop');
  if(sel) sel.value = id;
  if(inp) inp.value = nom;
  if(drop) drop.style.display = 'none';
};

window.ccHistCloseDrop = function(){
  const drop = document.getElementById('cc-hist-drop');
  if(drop) drop.style.display = 'none';
};
// ─── bloc d'origine : lignes 22071 à 22355 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════════
//  🚦 POINTS DE VITESSE SUR L'HISTORIQUE (toutes les 10 s)
//  Un point coloré toutes les ~10 s quand le véhicule roule :
//   🔴 rouge  = au-dessus de la limitation de la route + 5 km/h (marge GPS)
//   🟢 vert   = normal (entre limitation − 20 et limitation + 5)
//   🟡 jaune  = nettement en dessous (plus de 20 km/h sous la limitation)
//   ⚪ gris   = limitation inconnue
//  Limitations : OpenStreetMap (Overpass), routes à moins de 25 m du trajet,
//  téléchargées une fois par journée affichée. Vitesse = GPS du téléphone.
//  Accès : le même que l'historique (admin, dispatch, gérants pour leurs chauffeurs).
// ═══════════════════════════════════════════════════════════════════════════
const HV = { cache: {}, gen: 0, rendu: null, visible: true };
const HV_TOL = 5, HV_SOUS = 20;
function hvLegendeHtml() {
  const pt = function(c){ return '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + c + ';border:1px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25);vertical-align:-1px"></span>'; };
  return '<div style="padding:8px 14px;font-size:11px;color:var(--muted);border-top:1px solid var(--border);display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center">'
    + '<label style="display:inline-flex;gap:5px;align-items:center;font-weight:700;color:var(--white);cursor:pointer"><input type="checkbox" id="hv-voir" ' + (HV.visible ? 'checked' : '') + ' onchange="hvBasculer(this.checked)"> 🚦 Vitesse (toutes les 10 s)</label>'
    + '<span>' + pt('#dc2626') + ' au-dessus de la limitation (+' + HV_TOL + ' km/h)</span><span>' + pt('#16a34a') + ' normal</span><span>' + pt('#eab308') + ' en dessous (−' + HV_SOUS + ' km/h)</span><span>' + pt('#9ca3af') + ' limitation inconnue</span>'
    + '<span id="hv-info" style="width:100%"></span></div>';
}
function hvLimiteVal(v) {
  if (v == null) return null;
  v = String(v).trim().toLowerCase();
  if (/^\d+/.test(v)) { const n = parseInt(v, 10); return /mph/.test(v) ? Math.round(n * 1.609) : n; }
  return { 'fr:urban': 50, 'fr:rural': 80, 'fr:motorway': 130, 'fr:zone30': 30, 'fr:zone_30': 30, 'fr:zone20': 20, 'fr:zone_20': 20, 'fr:living_street': 20, 'fr:walk': 6, 'walk': 6, 'fr:trunk': 110, 'fr:expressway': 110 }[v] || null;
}
function hvLimite(tags) {
  tags = tags || {};
  let L = hvLimiteVal(tags.maxspeed) || hvLimiteVal(tags['maxspeed:type']) || hvLimiteVal(tags['source:maxspeed']) || hvLimiteVal(tags['zone:maxspeed']);
  if (!L) { const f = hvLimiteVal(tags['maxspeed:forward']), b = hvLimiteVal(tags['maxspeed:backward']); L = (f && b) ? Math.max(f, b) : (f || b); }
  if (L) return L;
  if (tags.highway === 'motorway') return 130;
  if (tags.highway === 'living_street') return 20;
  if (tags.highway === 'trunk' && tags.motorroad === 'yes') return 110;
  return null;
}
// Couleur selon la vitesse seule (limitations OpenStreetMap indisponibles ou en cours de chargement).
function hvCouleurVit(v) { return v > 130 ? '#dc2626' : v > 90 ? '#f59e0b' : v > 50 ? '#2563eb' : '#60a5fa'; }
function hvLegendeVit() { const pt = function(c){ return '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + c + ';border:1px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25);vertical-align:-1px"></span>'; };
  return pt('#60a5fa') + ' &lt; 50 · ' + pt('#2563eb') + ' 50–90 · ' + pt('#f59e0b') + ' 90–130 · ' + pt('#dc2626') + ' &gt; 130 km/h'; }
function hvCouleur(v, L) {
  if (!L) return '#9ca3af';
  if (v > L + HV_TOL) return '#dc2626';
  if (v < L - HV_SOUS) return '#eab308';
  return '#16a34a';
}
// Vitesse d'un point : celle du GPS, sinon calculée avec le point précédent (≤ 30 s).
function hvVitesse(pts, k) {
  const p = pts[k];
  if (p.s != null && !isNaN(p.s)) return Math.round(p.s);
  const a = pts[k - 1];
  if (a && p.t - a.t > 0 && p.t - a.t <= 30000) return Math.round(distanceKm(a.lat, a.lng, p.lat, p.lng) / ((p.t - a.t) / 3600000));
  return null;
}
// Routes (avec limitation) à moins de 25 m du trajet, via OpenStreetMap.
async function hvRoutes(pts, cle) {
  if (HV.cache[cle]) return HV.cache[cle];
  const c = []; let der = null;
  pts.forEach(function(p){ if (!der || distanceKm(der.lat, der.lng, p.lat, p.lng) >= 0.15) { c.push(p); der = p; } });
  const parId = {};
  for (let i = 0; i < c.length; i += 250) {
    const part = c.slice(i, i + 251);
    const q = '[out:json][timeout:90];way[highway~"^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|living_street|service|road)$"](around:25,'
      + part.map(function(p){ return p.lat.toFixed(5) + ',' + p.lng.toFixed(5); }).join(',') + ');out tags geom;';
    const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) });
    if (!r.ok) throw new Error('OSM ' + r.status);
    const d = await r.json();
    (d.elements || []).forEach(function(w){ if (w.type === 'way' && w.geometry && w.geometry.length > 1) parId[w.id] = w; });
  }
  // Index des segments par case (~200 m) pour retrouver vite la route d'un point.
  const idx = {}, CASE = 0.002;
  Object.keys(parId).forEach(function(id){
    const w = parId[id], lim = hvLimite(w.tags), nom = (w.tags && (w.tags.name || w.tags.ref)) || '';
    for (let k = 1; k < w.geometry.length; k++) {
      const a = w.geometry[k - 1], b = w.geometry[k];
      const seg = { a: a, b: b, lim: lim, nom: nom, sens: w.tags && (w.tags.oneway === 'yes' || w.tags.highway === 'motorway' || w.tags.junction === 'roundabout') };
      for (let x = Math.floor(Math.min(a.lat, b.lat) / CASE); x <= Math.floor(Math.max(a.lat, b.lat) / CASE); x++)
        for (let y = Math.floor(Math.min(a.lon, b.lon) / CASE); y <= Math.floor(Math.max(a.lon, b.lon) / CASE); y++)
          (idx[x + ':' + y] = idx[x + ':' + y] || []).push(seg);
    }
  });
  HV.cache[cle] = { idx: idx, CASE: CASE };
  return HV.cache[cle];
}
function hvCap(a, b) {   // cap de a vers b (degrés)
  const r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r);
  return (Math.atan2(y, x) / r + 360) % 360;
}
// Route la plus proche du point (≤ 30 m), en privilégiant celle qui va dans le sens du véhicule.
function hvRouteDe(R, p, cap) {
  const x0 = Math.floor(p.lat / R.CASE), y0 = Math.floor(p.lng / R.CASE), kx = 111320, ky = 111320 * Math.cos(p.lat * Math.PI / 180);
  let best = null, bestScore = Infinity;
  for (let x = x0 - 1; x <= x0 + 1; x++) for (let y = y0 - 1; y <= y0 + 1; y++) (R.idx[x + ':' + y] || []).forEach(function(s){
    const ax = (s.a.lat - p.lat) * kx, ay = (s.a.lon - p.lng) * ky, bx = (s.b.lat - p.lat) * kx, by = (s.b.lon - p.lng) * ky;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d > 30) return;
    let pen = 0;
    if (cap != null) { let dc = Math.abs(hvCap(s.a, s.b) - cap) % 360; dc = Math.min(dc, 360 - dc); if (!s.sens) dc = Math.min(dc, 180 - dc); if (dc > 45) pen = 40; }
    if (d + pen < bestScore) { bestScore = d + pen; best = s; }
  });
  return best;
}
window.hvBasculer = function(on) {
  HV.visible = !!on;
  try { (HV.calque || []).forEach(function(m){ if (on) m.addTo(ccMap); else ccMap.removeLayer(m); }); } catch (e) {}
};
async function hvDessiner(pts, id, date) {
  if (!ccMap || !window.L || !pts || pts.length < 2) return;
  const L = window.L, gen = ++HV.gen;
  HV.rendu = HV.rendu || L.canvas({ padding: 0.5 });
  // Un point toutes les ~10 s quand le véhicule roule (≥ 5 km/h).
  const sel = []; let der = -Infinity;
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k]; if (p.t - der < 9500) continue;
    const v = hvVitesse(pts, k); if (v == null || v < 5 || v > 200) continue;
    let cap = p.h != null ? p.h : null;
    if (cap == null && k) { const a = pts[k - 1]; if (distanceKm(a.lat, a.lng, p.lat, p.lng) > 0.02) cap = hvCap({ lat: a.lat, lon: a.lng }, { lat: p.lat, lon: p.lng }); }
    sel.push({ p: p, v: v, cap: cap }); der = p.t;
  }
  const info = function(t){ const el = document.getElementById('hv-info'); if (el) el.innerHTML = t; };
  if (!sel.length) { info('Pas de point de vitesse (véhicule à l\'arrêt ou historique sans vitesse).'); return; }
  HV.calque = [];
  const marques = sel.map(function(o){
    const m = L.circleMarker([o.p.lat, o.p.lng], { renderer: HV.rendu, radius: 6, color: '#fff', weight: 1.5, fillColor: hvCouleurVit(o.v), fillOpacity: 0.95 });
    if (HV.visible) m.addTo(ccMap);
    HV.calque.push(m); HT.layers.push(m); o.m = m; return m;
  });
  const popup = function(o){ return '<b>' + new Date(o.p.t).toLocaleTimeString('fr-FR') + '</b> · <b>' + o.v + ' km/h</b>' + (o.lim ? '<br>Limitation : ' + o.lim + ' km/h' : '<br><span style="color:#6b7280">Limitation inconnue</span>') + (o.nom ? '<br><span style="font-size:11px;color:#555">' + E(o.nom) + '</span>' : ''); };
  sel.forEach(function(o){ o.m.bindPopup(function(){ return popup(o); }); });
  info('Chargement des limitations de vitesse (OpenStreetMap)…');
  let R = null;
  try { R = await hvRoutes(pts, id + '|' + date); } catch (e) { R = null; }
  if (gen !== HV.gen) return;
  if (!R) { info(sel.length + ' points · vitesse max ' + Math.max.apply(null, sel.map(function(o){ return o.v; })) + ' km/h · touchez un point pour voir sa vitesse.<br>⚠️ Limitations de la route indisponibles (OpenStreetMap ne répond pas) — couleurs selon la vitesse : ' + hvLegendeVit()); return; }
  const n = { r: 0, v: 0, j: 0, g: 0 };
  sel.forEach(function(o){
    const s = hvRouteDe(R, o.p, o.cap);
    o.lim = s ? s.lim : null; o.nom = s ? s.nom : '';
    const c = hvCouleur(o.v, o.lim);
    o.m.setStyle({ fillColor: c });
    if (c === '#dc2626') n.r++; else if (c === '#16a34a') n.v++; else if (c === '#eab308') n.j++; else n.g++;
  });
  const conn = n.r + n.v + n.j, pc = function(x){ return conn ? Math.round(x / conn * 100) + ' %' : '—'; };
  info(sel.length + ' points · <b style="color:#dc2626">' + n.r + ' au-dessus (' + pc(n.r) + ')</b> · <span style="color:#16a34a">' + n.v + ' normal</span> · <span style="color:#ca8a04">' + n.j + ' en dessous</span>' + (n.g ? ' · ' + n.g + ' limitation inconnue' : '') + '. Vitesse GPS du téléphone, limitations OpenStreetMap : indicatif.');
}
window.hvDessiner = hvDessiner;

window.voirTraceChauffeur = async function(){
  const sel = document.getElementById('cc-hist-driver');
  const dt = document.getElementById('cc-hist-date');
  const info = document.getElementById('cc-hist-info');
  const id = sel ? sel.value : '';
  const date = dt ? dt.value : '';
  if (!id) { showToast('Choisissez un chauffeur', true); return; }
  if (!date) { showToast('Choisissez une date', true); return; }
  if (!ccMap || !window.L) { showToast('Carte pas encore prête', true); return; }
  if (info) info.textContent = 'Chargement…';
  let data = null, refuse = false;
  try {
    const r = await fetch(`${FB_URL}/gps_trails/${id}/${date.replace(/-/g,'')}.json${authParam(await getAuthToken())}`);
    if (!r.ok) refuse = true; else data = await r.json();
  } catch(e) {}
  window.effacerTraceChauffeur();
  if (refuse) { if (info) info.textContent = 'Accès à cet historique refusé.'; showToast('Accès refusé', true); return; }
  const pts = htNettoyer(data, date);
  if (!pts.length) { if (info) info.textContent = 'Aucun déplacement enregistré ce jour-là.'; showToast('Aucune trace pour cette date', true); return; }
  const L = window.L;
  HT.pts = pts; HT.jour = date; HT.sim = pts[0].t;
  HT.nom = (sel.options[sel.selectedIndex] || {}).text || '';
  HT.stops = htArrets(pts);
  HT.trajets = htTrajets(pts, HT.stops);

  // ── Tracé : normal (or), pendant un transfert (bleu), sans signal (gris pointillé)
  let km = 0, sansSignal = 0, vmax = 0, seg = null;
  const pousser = function(){ if (seg && seg.ll.length > 1) HT.layers.push(L.polyline(seg.ll, seg.type === 'trou' ? { color:'#9ca3af', weight:3, opacity:0.8, dashArray:'4,8' } : seg.type === 'course' ? { color:'#2563eb', weight:6, opacity:0.9 } : { color:'#c8a96e', weight:4, opacity:0.9 }).addTo(ccMap)); };
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k], d = distanceKm(a.lat, a.lng, b.lat, b.lng);
    const trou = htTrou(a, b);
    if (trou) sansSignal += (b.t - a.t); else { km += d; const dh = (b.t - a.t) / 3600000; if (dh > 0.0015 && d / dh > vmax && d / dh < 170) vmax = d / dh; }
    const type = trou ? 'trou' : ((b.c && a.c === b.c && (b.st === 'onboard' || a.st === 'onboard')) ? 'course' : 'normal');
    if (!seg || seg.type !== type) { pousser(); seg = { type:type, ll:[[a.lat, a.lng]] }; }
    seg.ll.push([b.lat, b.lng]);
  }
  pousser();
  const bornes = L.latLngBounds(pts.map(function(p){ return [p.lat, p.lng]; }));

  const deb = pts[0], fin = pts[pts.length - 1];
  const totalMin = (fin.t - deb.t) / 60000;
  const arretMin = HT.stops.reduce(function(s, x){ return s + (x.fin - x.debut); }, 0) / 60000;
  const conduiteMin = Math.max(0, totalMin - arretMin - sansSignal / 60000);
  const vmoy = conduiteMin > 1 ? km / (conduiteMin / 60) : 0;

  // ── Départ / arrivée
  HT.layers.push(L.circleMarker([deb.lat, deb.lng], { radius:9, color:'#fff', weight:3, fillColor:'#2ecc8a', fillOpacity:1 }).addTo(ccMap)
    .bindPopup('<b style="color:#166534">🚦 Début de journée</b><br>' + htH(deb.t) + '<br><span style="color:#555;font-size:11px">' + E(HT.nom) + '</span>'));
  HT.layers.push(L.circleMarker([fin.lat, fin.lng], { radius:9, color:'#fff', weight:3, fillColor:'#e74c3c', fillOpacity:1 }).addTo(ccMap)
    .bindPopup('<b style="color:#991b1b">🏁 Dernière position</b><br>' + htH(fin.t) + '<br><span style="color:#555;font-size:11px">' + km.toFixed(1) + ' km · ' + htDur(totalMin) + '</span>'));

  // ── Arrêts numérotés
  HT.stops.forEach(function(s, n){
    const ic = L.divIcon({ className:'', iconSize:[26,26], iconAnchor:[13,13], html:'<div style="width:26px;height:26px;border-radius:50%;background:#7c3aed;color:#fff;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font:700 12px Inter,sans-serif">' + (n + 1) + '</div>' });
    s.mk = L.marker([s.lat, s.lng], { icon:ic }).addTo(ccMap)
      .bindPopup('<b style="color:#5b21b6">⏸ Arrêt ' + (n + 1) + '</b><br>' + htH(s.debut) + ' → ' + htH(s.fin) + ' · <b>' + htDur((s.fin - s.debut) / 60000) + '</b><div id="ht-pop-adr-' + n + '" style="color:#555;font-size:11px;margin-top:3px"></div>');
    HT.layers.push(s.mk);
  });

  // ── Transferts du chauffeur ce jour-là
  const nomCh = HT.nom.replace(/\s*\(.*$/, '').trim().toLowerCase();
  HT.courses = (D.courses || []).filter(function(c){
    if (!c || (c.datetime || '').slice(0,10) !== date || ['annulee','noshow'].indexOf(c.statut) >= 0) return false;
    return c.chauffeurId === id || (c.chauffeur && (c.chauffeur.trim().toLowerCase() === nomCh || nomCh.indexOf(c.chauffeur.trim().toLowerCase()) === 0));
  }).sort(function(a,b){ return String(a.datetime).localeCompare(String(b.datetime)); }).map(function(c){
    const mes = pts.filter(function(p){ return p.c === c._id; });
    const bord = mes.filter(function(p){ return p.st === 'onboard'; });
    const o = { c:c, prevu:new Date(c.datetime).getTime(), pec:bord[0] || null, depose:bord.length ? (mes[mes.length - 1]) : null, deb:mes[0] || null };
    const pin = function(p, emoji, titre, coul){ const m = L.marker([p.lat, p.lng], { icon:L.divIcon({ className:'', iconSize:[28,28], iconAnchor:[14,14], html:'<div style="width:28px;height:28px;border-radius:8px;background:' + coul + ';border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font-size:14px">' + emoji + '</div>' }) }).addTo(ccMap)
      .bindPopup('<b>' + titre + '</b> · ' + htH(p.t) + '<br><span style="font-size:11px;color:#555">' + E((c.client || '') + ' — ' + (c.depart || c.lieu || '?') + ' → ' + (c.arrivee || '?')) + '</span>'); HT.layers.push(m); return m; };
    if (o.pec) { o.mk = pin(o.pec, '🧍', 'Prise en charge', '#2563eb'); if (o.depose && o.depose !== o.pec) pin(o.depose, '🏁', 'Dépose', '#15803d'); }
    else if (o.prevu >= deb.t - 600000 && o.prevu <= fin.t + 600000) { const q = htPosA(o.prevu); o.approx = true; o.mk = pin({ lat:q[0], lng:q[1], t:o.prevu }, '🕐', 'Position à l\'heure prévue', '#b45309'); }
    return o;
  });

  window._ccTrace = HT.layers;
  ccMap._userMoved = true;
  try { ccMap.fitBounds(bornes, { padding:[40,40] }); } catch(e){}
  const _st = pts.stats || {}, _ec = (_st.imprecis || 0) + (_st.sauts || 0);
  if (info) info.textContent = km.toFixed(1) + ' km · ' + htH(deb.t) + ' → ' + htH(fin.t) + ' · ' + HT.stops.length + ' arrêt(s) · ' + (_st.recus || pts.length) + ' points GPS' + (_ec ? ' (' + _ec + ' écartés)' : '');

  // ── Panneau sous la carte
  const cont = document.getElementById('cc-map-container');
  if (cont) {
    const pn = document.createElement('div'); pn.id = 'cc-hist-panel';
    pn.style.cssText = 'margin-top:14px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);overflow:hidden';
    const tuile = function(v, l){ return '<div style="flex:1;min-width:92px;padding:10px 6px;text-align:center"><div style="font-size:17px;font-weight:800;color:var(--white);white-space:nowrap">' + v + '</div><div style="font-size:10px;color:var(--muted);margin-top:2px;text-transform:uppercase">' + l + '</div></div>'; };
    pn.innerHTML = '<div style="padding:10px 14px;font-size:13px;font-weight:700;color:var(--white);border-bottom:1px solid var(--border)"><i class="fas fa-route" style="color:var(--gold)"></i> ' + E(HT.nom) + ' — ' + new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' }) + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;border-bottom:1px solid var(--border)">' + tuile(km.toFixed(1) + ' km', 'Distance') + tuile(htH(deb.t), 'Début') + tuile(htH(fin.t), 'Fin') + tuile(htDur(conduiteMin), 'Conduite') + tuile(htDur(arretMin), 'À l\'arrêt') + tuile(HT.stops.length, 'Arrêts') + (vmoy ? tuile(Math.round(vmoy) + ' km/h', 'Moyenne') : '') + (sansSignal >= 300000 ? tuile(htDur(sansSignal / 60000), 'Sans signal') : '') + '</div>'
      + '<div style="padding:10px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--border);background:var(--card2)">'
      +   '<button id="ht-play" class="btn btn-p btn-sm" onclick="htLecture()"><i class="fas fa-play"></i> Rejouer</button>'
      +   '<input id="ht-slider" type="range" min="0" max="1000" value="0" oninput="htCurseur(this.value)" style="flex:1;min-width:140px" aria-label="Position dans la journée">'
      +   '<span id="ht-heure" style="font-size:14px;font-weight:800;color:var(--white);font-variant-numeric:tabular-nums;min-width:48px">' + htH(deb.t) + '</span>'
      +   '<select id="ht-vit" class="fsel" onchange="HT.vit=parseInt(this.value)||60" style="padding:5px 6px" aria-label="Vitesse de lecture"><option value="120">Lent</option><option value="60" selected>Normal</option><option value="20">Rapide</option></select>'
      + '</div>'
      + htTrajetsHtml(HT.trajets || [])
      + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0">'
      +   '<div style="padding:12px 14px;border-right:1px solid var(--border)"><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:6px">⏸ Arrêts (' + HT.stops.length + ')</div>'
      +     (HT.stops.length ? HT.stops.map(function(s, n){ return '<div onclick="htVoirArret(' + n + ')" style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--border2);cursor:pointer;font-size:12.5px;color:var(--white)"><span style="flex-shrink:0;width:22px;height:22px;border-radius:50%;background:#7c3aed;color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700">' + (n + 1) + '</span><span style="min-width:0"><b>' + htH(s.debut) + ' → ' + htH(s.fin) + '</b> · ' + htDur((s.fin - s.debut) / 60000) + '<br><span id="ht-adr-' + n + '" style="color:var(--muted);font-size:11.5px">Recherche de l\'adresse…</span></span></div>'; }).join('') : '<div style="font-size:12.5px;color:var(--muted)">Aucun arrêt de plus de 3 minutes.</div>')
      +   '</div>'
      +   '<div style="padding:12px 14px"><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:6px">🚗 Transferts du jour (' + HT.courses.length + ')</div>'
      +     (HT.courses.length ? HT.courses.map(function(o, n){ const c = o.c; return '<div onclick="htVoirCourse(' + n + ')" style="padding:8px 0;border-top:1px solid var(--border2);cursor:pointer;font-size:12.5px;color:var(--white)"><b>' + E((c.datetime || '').slice(11,16)) + '</b> · ' + E(c.client || '') + '<br><span style="color:var(--muted);font-size:11.5px">' + E((c.depart || c.lieu || '?') + ' → ' + (c.arrivee || '?')) + '</span><br><span style="font-size:11.5px;color:' + (o.pec ? '#2563eb' : 'var(--muted)') + '">' + (o.pec ? '🧍 Pris en charge ' + htH(o.pec.t) + (o.depose && o.depose !== o.pec ? ' · 🏁 déposé ' + htH(o.depose.t) : '') : (o.approx ? '🕐 Position à l\'heure prévue (heures réelles non enregistrées)' : 'Hors de la période enregistrée')) + '</span></div>'; }).join('') : '<div style="font-size:12.5px;color:var(--muted)">Aucun transfert attribué ce jour-là.</div>')
      +   '</div>'
      + '</div>'
      + '<div style="padding:8px 14px;font-size:11px;color:var(--muted);border-top:1px solid var(--border)"><span style="color:#c8a96e">━</span> trajet &nbsp; <span style="color:#2563eb">━</span> client à bord &nbsp; <span style="color:#9ca3af">┅</span> sans signal GPS</div>'
      + hvLegendeHtml();
    cont.parentNode.insertBefore(pn, cont.nextSibling);
  }
  try { hvDessiner(pts, id, date); } catch(e) {}
  // Adresses des arrêts (15 au maximum, l'une après l'autre)
  (async function(){
    const jeton = HT.jour + '|' + id;
    for (let n = 0; n < HT.stops.length; n++) {
      if (HT.jour + '|' + id !== jeton || !document.getElementById('cc-hist-panel')) return;
      const adr = n < 15 ? await htAdresse(HT.stops[n].lat, HT.stops[n].lng) : '';
      if (!HT.stops[n]) return;
      HT.stops[n].adr = adr;
      const el = document.getElementById('ht-adr-' + n); if (el) el.textContent = adr || 'Adresse non trouvée';
    }
  })();
};
window.htVoirArret = function(n) {
  const s = HT.stops[n]; if (!s || !ccMap) return;
  ccMap.setView([s.lat, s.lng], Math.max(ccMap.getZoom(), 16));
  try { s.mk.openPopup(); const el = document.getElementById('ht-pop-adr-' + n); if (el) el.textContent = s.adr || ''; } catch(e){}
  try { document.getElementById('cc-map-container').scrollIntoView({ behavior:'smooth', block:'center' }); } catch(e){}
};
window.htVoirCourse = function(n) {
  const o = HT.courses[n]; if (!o || !ccMap) return;
  if (!o.mk) { showToast('Pas de position enregistrée pour ce transfert', true); return; }
  if (o.pec && o.depose && o.depose !== o.pec) { try { ccMap.fitBounds([[o.pec.lat, o.pec.lng], [o.depose.lat, o.depose.lng]], { padding:[60,60], maxZoom:16 }); } catch(e){} }
  else ccMap.setView(o.mk.getLatLng(), Math.max(ccMap.getZoom(), 15));
  try { o.mk.openPopup(); } catch(e){}
  try { document.getElementById('cc-map-container').scrollIntoView({ behavior:'smooth', block:'center' }); } catch(e){}
  htAller((o.pec ? o.pec.t : o.prevu));
};
// ─── bloc d'origine : lignes 22393 à 22545 de app.js (version du 14/12/2026, 14 modules) ───
// ── CARTE SUIVI CHAUFFEUR (espace client) ──
let cpMap = null;
let cpMarkers = {};

window.refreshClientMap = function() {
  if(SESSION.role !== 'client') return;
  const societe = SESSION.societe;
  // Trouver les courses actives du client avec chauffeur ayant un GPS.
  // On utilise la MÊME logique de correspondance élargie que le portail
  // (société, nom, identifiant de compte) — sinon les partenaires dont le nom
  // de société ne correspondait pas exactement ne voyaient jamais la carte.
  // Position visible seulement quand le chauffeur a indiqué « Je suis en route ».
  const trackingStatuses = ['en_route','sur_place','onboard'];
  const matchesClient = (c) => {
    if(SESSION.isGClient) return !!SESSION.gcle && c.gClient === SESSION.gcle;
    if(c.clientUser && SESSION.clientUser && c.clientUser===SESSION.clientUser) return true;
    const cn=(c.client||'').trim().toUpperCase();
    const sn=(societe||'').trim().toUpperCase();
    const un=(SESSION.name||'').trim().toUpperCase();
    if(cn && sn) { if(cn===sn || cn.startsWith(sn+' ') || cn.endsWith(' '+sn) || cn.includes(' '+sn+' ')) return true; }
    if(cn && un && cn===un) return true;
    if(c.createdByClient && SESSION.name && c.createdByClient===SESSION.name) return true;
    return false;
  };
  const myActiveCourses = D.courses.filter(c=> matchesClient(c) && trackingStatuses.includes(c.statut));

  // Chauffeurs concernés avec GPS. ATTENTION : pour un client, D.chauffeurs est
  // vidé par sécurité — on ne peut donc pas y lire la position. On va chercher
  // directement les positions des chauffeurs concernés depuis Firebase (lecture
  // ciblée, pas toute la liste exposée à l'écran).
  (async () => {
    let sourceChauffeurs = (D.chauffeurs || []).filter(function(c){ return c && !c.archived; });
    if(!sourceChauffeurs || sourceChauffeurs.length === 0) {
      try { sourceChauffeurs = await fbChauffeursPourClient(); } catch(e) { sourceChauffeurs = []; }
    }
    const tracked = [];
    myActiveCourses.forEach(c=>{
      const chName = (c.chauffeur||'').trim().toLowerCase();
      const ch = sourceChauffeurs.find(x=>{
        const full = (x.prenom+(x.nom?' '+x.nom:'')).trim().toLowerCase();
        return full===chName || (x.prenom||'').trim().toLowerCase()===chName;
      });
      if(ch && ch.gps && ch.gps.lat) tracked.push({ch, course:c});
      // Chauffeur sans compte (lien externe / sous-traitant) : position envoyée par le lien.
      else if(!ch && parseFloat(c.extLastLat) && parseFloat(c.extLastLng)) {
        const _p = String(c.chauffeur||'').trim().split(' ');
        tracked.push({ ch: { _id:'ext_'+c._id, prenom:_p[0]||'', nom:_p.slice(1).join(' '), gps:{ lat:parseFloat(c.extLastLat), lng:parseFloat(c.extLastLng), at:c.extLastPos||null } }, course:c });
      }
    });
    renderClientTrackingMap(tracked);
  })();
};

// Affiche/rafraîchit la carte de suivi avec la liste des chauffeurs traqués
function renderClientTrackingMap(tracked) {
  const section = document.getElementById('cp-map-section');
  if(!tracked.length) {
    if(section) section.style.display = 'none';
    return;
  }
  if(section) section.style.display = 'block';

  // Init map si besoin
  if(!cpMap) {
    if(!window.L) {
      // Un seul chargement de la bibliothèque, même si l'écran se rafraîchit
      // plusieurs fois avant qu'elle soit prête (sinon la carte était créée
      // deux fois → « Map container is already initialized »).
      if(!window._leafletLoading) {
        window._leafletLoading = true;
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => { window._leafletLoading = false; createCpMap(); setTimeout(()=>refreshClientMap(), 300); };
        script.onerror = () => { window._leafletLoading = false; };
        document.head.appendChild(script);
      }
      return;
    }
    createCpMap();
  }
  if(!cpMap) return;
  _renderCpMarkers(tracked);
}

function _renderCpMarkers(tracked) {
  if(!cpMap) return;
  // Nettoyer anciens marqueurs
  const activeIds = tracked.map(t=>t.ch._id);
  Object.keys(cpMarkers).forEach(id=>{
    if(!activeIds.includes(id)){cpMap.removeLayer(cpMarkers[id]);delete cpMarkers[id];}
  });

  const bounds = [];
  tracked.forEach(({ch, course})=>{
    const name = ch.prenom+(ch.nom?' '+ch.nom:'');
    const vehIcon = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[ch.vehicule]||'🚗';
    const gpsAge = ch.gps.at ? Math.round((Date.now()-new Date(ch.gps.at).getTime())/60000) : null;
    const trs=t('tracking_status');const statusLabels = {acceptee:trs.acceptee||'En route vers vous',en_route:trs.en_route||'En route vers vous',sur_place:trs.sur_place||'Arrivé au point de rendez-vous',onboard:trs.onboard||'Trajet en cours'};

    const iconHtml = buildDriverMarkerHtml({
      prenom: ch.prenom,
      vehicule: ch.vehicule||'berline',
      statusColor: '#00b4ff',
      clientLabel: '',
      pulse: true
    });
    const icon = window.L.divIcon({html:iconHtml, className:'', iconSize:[90,90], iconAnchor:[45,45], popupAnchor:[0,-40]});
    // Comme côté dispatch : âge de la position, vitesse, direction, distance et
    // temps estimé jusqu'au point de prise en charge (ou jusqu'à l'arrivée à bord).
    const _vitKmh = (ch.gps.speed != null && ch.gps.speed >= 0) ? Math.round(ch.gps.speed * 3.6) : null;
    const _dirs = ['N','NE','E','SE','S','SO','O','NO'];
    const _dir = (ch.gps.heading != null && ch.gps.heading >= 0) ? _dirs[Math.round(ch.gps.heading / 45) % 8] : '';
    const _cibleLat = course.statut === 'onboard' ? parseFloat(course.dropLat) : parseFloat(course.pickupLat);
    const _cibleLng = course.statut === 'onboard' ? parseFloat(course.dropLng) : parseFloat(course.pickupLng);
    let _distTxt = '';
    if(!isNaN(_cibleLat) && !isNaN(_cibleLng) && course.statut !== 'sur_place') {
      const _km = distanceKm(ch.gps.lat, ch.gps.lng, _cibleLat, _cibleLng) * 1.3;   // ~ distance par la route
      const _min = Math.max(1, Math.round(_km / 35 * 60) + 2);
      _distTxt = (_km < 1 ? Math.round(_km * 1000) + ' m' : _km.toFixed(1).replace('.', ',') + ' km') + ' · ~' + _min + ' min' + (course.statut === 'onboard' ? ' jusqu\'à l\'arrivée' : ' du départ');
    }
    const _drvC = getDriverContactInfo(course) || {};
    const popup = `<div style="font-family:'Inter',sans-serif;min-width:190px">
      <div style="font-size:14px;font-weight:700">${vehIcon} ${E(name)}</div>
      ${_drvC.immat?`<div style="display:inline-block;font-size:11px;color:#111;border:1.5px solid #1f3a93;border-radius:4px;margin-top:3px;padding:0 6px;font-weight:800;letter-spacing:1px;font-family:monospace">${E(_drvC.immat)}</div>`:''}
      <div style="font-size:12px;color:#00b4ff;font-weight:600;margin:4px 0">${statusLabels[course.statut]||E(course.statut)}</div>
      <div style="font-size:11px;color:#666">${E(course.depart||'')} → ${E(course.arrivee||'')}</div>
      ${_distTxt?`<div style="font-size:12px;color:#111;font-weight:700;margin-top:4px">📏 ${_distTxt}</div>`:''}
      ${(_vitKmh!=null && _vitKmh>2)?`<div style="font-size:11px;color:#555;margin-top:2px">🚀 ${_vitKmh} km/h${_dir?' · direction '+_dir:''}</div>`:''}
      ${(()=>{ const a=formatGpsAge(ch.gps.at); return a?`<div style="font-size:10px;color:${a.couleur};font-weight:600;margin-top:3px">📍 Position ${a.texte}</div>`:''; })()}
      ${(_drvC.tel && !_drvC.masque)?`<a href="tel:${E(_drvC.tel).replace(/\s/g,'')}" style="display:block;text-align:center;margin-top:7px;background:#16a34a;color:#fff;border-radius:7px;padding:6px;font-size:12px;font-weight:700;text-decoration:none">📞 Appeler ${E(ch.prenom||'')}</a>`:''}
    </div>`;

    if(cpMarkers[ch._id]) {
      cpMarkers[ch._id].setLatLng([ch.gps.lat, ch.gps.lng]).setIcon(icon).setPopupContent(popup);
    } else {
      cpMarkers[ch._id] = window.L.marker([ch.gps.lat, ch.gps.lng], {icon}).addTo(cpMap).bindPopup(popup);
    }
    bounds.push([ch.gps.lat, ch.gps.lng]);
  });

  if(bounds.length===1) cpMap.setView(bounds[0], 13);
  else if(bounds.length>1) cpMap.fitBounds(bounds, {padding:[50,50], maxZoom:14});
}

function createCpMap() {
  if(cpMap || !window.L) return;
  const _el = document.getElementById('cp-map');
  if(!_el || _el._leaflet_id) return;
  cpMap = window.L.map('cp-map', {zoomControl:true, attributionControl:false}).setView([48.9606, 2.5889], 11);
  window.L.tileLayer('https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=McFYT7ift0ED35g7Kc0B', {maxZoom:20, tileSize:512, zoomOffset:-1, crossOrigin:true}).addTo(cpMap);
  setTimeout(()=>cpMap.invalidateSize(), 200);
}

// ─── bloc d'origine : lignes 22573 à 22811 de app.js (version du 14/12/2026, 14 modules) ───
// ── CALCUL DU TEMPS D'ATTENTE ET FRAIS ──
// Client : 45 min offertes puis 30€ / tranche de 30 min
// Chauffeur : 60 min incluses puis 24€ / tranche de 30 min
function calcWaitFees(course) {
  if(!course.heureOnboard) return null;
  // Point de départ de l'attente :
  //  - Si récupération aéroport avec heure d'atterrissage saisie → on part de
  //    l'atterrissage du vol (le chauffeur attend depuis que l'avion s'est posé).
  //  - Sinon → on part du moment où le chauffeur s'est déclaré "sur place".
  let debut;
  if(course.recupAeroport && course.heureAtterrissage) {
    debut = new Date(course.heureAtterrissage).getTime();
  } else if(course.heureSurPlace) {
    debut = new Date(course.heureSurPlace).getTime();
  } else {
    return null;
  }
  const fin = new Date(course.heureOnboard).getTime();
  const waitMin = Math.max(0, Math.round((fin - debut) / 60000));

  // ★ DÉTECTION LIEU — on regarde départ ET arrivée. Si l'un des deux est
  // aéroport/gare, la franchise correspondante s'applique (aéroport prioritaire).
  // Un override manuel course.typeLieu = 'standard'|'gare'|'aeroport' est aussi
  // supporté s'il est défini dans la fiche course.
  const dep = String(course.depart || course.lieu || '').toLowerCase();
  const arr = String(course.arrivee || course.destination || '').toLowerCase();
  const isAero = (s) => s.includes('cdg') || s.includes('roissy') || s.includes('orly') ||
                        s.includes('charles de gaulle') || s.includes('aéroport') || s.includes('aeroport') ||
                        s.includes('beauvais') || s.includes('airport') || s.includes('terminal');
  const isGare = (s) => s.includes('gare du nord') || s.includes('gare de l\'est') || s.includes('gare de lyon') ||
                        s.includes('gare de chessy') || s.includes('chessy marne') ||
                        s.includes('gare montparnasse') || s.includes('gare saint-lazare') ||
                        s.includes('gare austerlitz') || s.includes('gare d\'austerlitz') ||
                        /\bgare\s/.test(s);
  let typeLieu = String(course.typeLieu || '').toLowerCase();
  if (!['standard','gare','aeroport'].includes(typeLieu)) {
    const aeroDetect = course.recupAeroport === true || isAero(dep) || isAero(arr);
    const gareDetect = isGare(dep) || isGare(arr);
    typeLieu = aeroDetect ? 'aeroport' : (gareDetect ? 'gare' : 'standard');
  }
  const departAeroport = (typeLieu === 'aeroport'); // conservé pour compat affichage
  const departGare = (typeLieu === 'gare');

  // ★ Paramètres SPÉCIFIQUES à ce client (via grille tarifaire).
  // Chaque champ vide → fallback sur la règle par défaut historique.
  const att = getClientAttenteParams(course.client);

  // Défauts historiques (si le client n'a rien configuré)
  const DEF = {
    frStdClient: 15,  frStdChauff: 25,
    frGareClient: 20, frGareChauff: 30,
    frAeroClient: 45, frAeroChauff: 60,
  };

  // Franchise CLIENT selon type de lieu + fallback ancien schéma (franchiseMin / franchiseAeroMin)
  let clientFreeMin;
  if (typeLieu === 'aeroport') {
    clientFreeMin = att.frAeroClient != null ? att.frAeroClient
                   : (att.franchiseAeroMin != null ? att.franchiseAeroMin : DEF.frAeroClient);
  } else if (typeLieu === 'gare') {
    clientFreeMin = att.frGareClient != null ? att.frGareClient : DEF.frGareClient;
  } else {
    clientFreeMin = att.frStdClient != null ? att.frStdClient
                   : (att.franchiseMin != null ? att.franchiseMin : DEF.frStdClient);
  }

  // Franchise CHAUFFEUR (indépendante de celle du client)
  let chauffeurFreeMin;
  if (typeLieu === 'aeroport') {
    chauffeurFreeMin = att.frAeroChauff != null ? att.frAeroChauff
                      : (att.franchiseAeroMin != null ? att.franchiseAeroMin : DEF.frAeroChauff);
  } else if (typeLieu === 'gare') {
    chauffeurFreeMin = att.frGareChauff != null ? att.frGareChauff : DEF.frGareChauff;
  } else {
    chauffeurFreeMin = att.frStdChauff != null ? att.frStdChauff
                      : (att.franchiseMin != null ? att.franchiseMin : DEF.frStdChauff);
  }

  // CLIENT : si tarif €/min défini → facturation à la minute, sinon tranches 30€/30min
  const clientBillableMin = Math.max(0, waitMin - clientFreeMin);
  let clientFee, clientTranches, clientMode = 'tranche', clientTrancheMin = 30;
  if (att.tarifClient != null && att.tarifClient >= 0) {
    clientFee = Math.round(clientBillableMin * att.tarifClient * 100) / 100;
    clientTranches = clientBillableMin; // nombre de minutes facturées
    clientMode = 'minute';
  } else {
    clientTranches = Math.ceil(clientBillableMin / 30);
    clientFee = clientTranches * 30;
  }

  // CHAUFFEUR : si tarif €/min défini → facturation à la minute, sinon tranches 24€/30min
  const chauffeurBillableMin = Math.max(0, waitMin - chauffeurFreeMin);
  let chauffeurFee, chauffeurTranches, chauffeurMode = 'tranche', chauffeurTrancheMin = 30;
  if (att.tarifChauffeur != null && att.tarifChauffeur >= 0) {
    chauffeurFee = Math.round(chauffeurBillableMin * att.tarifChauffeur * 100) / 100;
    chauffeurTranches = chauffeurBillableMin;
    chauffeurMode = 'minute';
  } else {
    chauffeurTranches = Math.ceil(chauffeurBillableMin / 30);
    chauffeurFee = chauffeurTranches * 24;
  }

  // ★ PRIORITAIRE : prix fixes par tranche configurés pour CE lieu précis
  // (gare du Nord, CDG…). Remplace le calcul ci-dessus pour l'acteur concerné.
  const lieuPrecis = attLieuCourse(typeLieu, dep, arr);
  const _trC = attFraisTranches(attCfgPour(att, lieuPrecis, 'c'), 'c', waitMin);
  if (_trC) {
    clientFee = _trC.fee; clientTranches = _trC.n; clientTrancheMin = _trC.d;
    clientFreeMin = _trC.freeMin; clientMode = 'tranche';
  }
  const _trH = attFraisTranches(attCfgPour(att, lieuPrecis, 'h'), 'h', waitMin);
  if (_trH) {
    chauffeurFee = _trH.fee; chauffeurTranches = _trH.n; chauffeurTrancheMin = _trH.d;
    chauffeurFreeMin = _trH.freeMin; chauffeurMode = 'tranche';
  }

  return { waitMin, clientFee, clientTranches, chauffeurFee, chauffeurTranches, clientFreeMin, chauffeurFreeMin, departAeroport, departGare, typeLieu,
           lieuPrecis, clientMode, chauffeurMode, clientTrancheMin, chauffeurTrancheMin };
}

// ★ Récupère les paramètres d'attente & majorations spécifiques à un client.
// Retourne toujours un objet (vide si rien de configuré). Appelé par calcWaitFees
// et getCourseMajoration pour appliquer les règles personnalisées.
function getClientAttenteParams(clientName) {
  if (!clientName) return {};
  // Essai plusieurs variantes de clé (sensibilité à la casse / espaces)
  const grids = (typeof clientGrids !== 'undefined') ? clientGrids : {};
  const g = grids[clientName]
    || grids[String(clientName).toUpperCase()]
    || grids[String(clientName).trim()]
    || null;
  if (!g || !g._attente || typeof g._attente !== 'object') return {};
  return g._attente;
}

// ★ Calcule la MAJORATION à appliquer sur le prix d'une course (nuit / week-end)
// en fonction des paramètres du client. Retourne { pct, multi, raisons }.
//   - pct = pourcentage total de majoration (ex: 20 → +20%)
//   - multi = multiplicateur à appliquer directement sur un prix (ex: 1.20)
//   - raisons = ["Nuit (22h-06h)", "Week-end (dim)"] pour affichage
// Si aucune majoration configurée OU conditions non remplies → pct=0, multi=1.
function getCourseMajoration(course) {
  const empty = { pct: 0, multi: 1, raisons: [] };
  if (!course || !course.datetime) return empty;
  const att = getClientAttenteParams(course.client);
  if (!att || Object.keys(att).length === 0) return empty;

  const d = new Date(course.datetime);
  if (isNaN(d.getTime())) return empty;

  let pct = 0;
  const raisons = [];

  // Majoration NUIT — intervalle [debut, fin] en heure:minute
  if (att.majoNuitPct > 0 && att.majoNuitDebut && att.majoNuitFin) {
    const hhmm = d.getHours() * 60 + d.getMinutes();
    const parse = (s) => {
      const parts = String(s).split(':');
      return parseInt(parts[0],10)*60 + parseInt(parts[1]||'0',10);
    };
    const debutMn = parse(att.majoNuitDebut);
    const finMn = parse(att.majoNuitFin);
    const estNuit = (debutMn < finMn)
      ? (hhmm >= debutMn && hhmm < finMn)                // ex: 02:00-06:00
      : (hhmm >= debutMn || hhmm < finMn);               // ex: 22:00-06:00 (chevauche minuit)
    if (estNuit) {
      pct += att.majoNuitPct;
      raisons.push('Nuit (' + att.majoNuitDebut + '-' + att.majoNuitFin + ')');
    }
  }

  // Majoration WEEK-END — samedi / dimanche selon ce qui est coché
  if (att.majoWeekendPct > 0) {
    const jour = d.getDay(); // 0 = dimanche, 6 = samedi
    const estSamedi = (jour === 6 && att.weekSat === true);
    const estDimanche = (jour === 0 && att.weekSun !== false); // dimanche = par défaut
    if (estSamedi || estDimanche) {
      pct += att.majoWeekendPct;
      raisons.push('Week-end' + (estSamedi ? ' (sam)' : ' (dim)'));
    }
  }

  return { pct, multi: 1 + pct/100, raisons };
}
// Exposer en global pour que bon de commande PDF / factures puissent l'utiliser
window.getCourseMajoration = getCourseMajoration;
window.getClientAttenteParams = getClientAttenteParams;

// GAIN RÉEL DU CHAUFFEUR pour une course = prix chauffeur de base + supplément
// d'attente qui lui revient. Source unique de vérité : à utiliser PARTOUT où
// l'on additionne les revenus chauffeur, pour que l'affichage « Mes revenus »
// corresponde exactement à la facture éditée (qui compte l'attente).
function gainChauffeur(course) {
  const base = parseFloat(course.prixChauffeur || 0) || 0;
  let attente = 0;
  try {
    const w = calcWaitFees(course);
    if(w && w.chauffeurFee > 0) attente = w.chauffeurFee;
  } catch(e){}
  // ★ Majoration nuit/week-end spécifique au client — appliquée sur la BASE
  // du prix chauffeur (pas sur l'attente, qui a son propre tarif/min).
  let majoration = 0;
  try {
    const m = getCourseMajoration(course);
    if (m && m.pct > 0) {
      majoration = Math.round(base * (m.pct / 100) * 100) / 100;
    }
  } catch(e){}
  // Paiement à bord : le chauffeur a encaissé le client, mais la commission
  // MOBILEA lui est deduite -> il voit le NET (prix chauffeur - commission).
  let commissionPAB = 0;
  if(course.payMode === 'direct') {
    commissionPAB = (course.commissionPAB!=null && course.commissionPAB!=='')
      ? (parseFloat(course.commissionPAB)||0) : 0;
  }
  return base + majoration + attente - commissionPAB;
}

// ★ PRIX FINAL CLIENT pour une course = prix base + majoration nuit/weekend +
// supplément d'attente client. Source unique de vérité : utilisée partout où
// on affiche/facture le prix côté client (factures, bons, exports CSV).
function prixClientFinal(course) {
  const base = parseFloat(course.prixClient || course.prix || 0) || 0;
  let attente = 0;
  try {
    const w = calcWaitFees(course);
    if(w && w.clientFee > 0) attente = w.clientFee;
  } catch(e){}
  let majoration = 0;
  try {
    const m = getCourseMajoration(course);
    if (m && m.pct > 0) {
      majoration = Math.round(base * (m.pct / 100) * 100) / 100;
    }
  } catch(e){}
  return Math.round((base + majoration + attente) * 100) / 100;
}
window.prixClientFinal = prixClientFinal;

// ─── bloc d'origine : lignes 23600 à 23732 de app.js (version du 14/12/2026, 14 modules) ───
// ── FICHE PUBLIQUE MINIMALE DU CHAUFFEUR (/chauffeurs_pub/{id}) ─────────────
// Le client qui suit sa course n'a besoin que du prénom, du véhicule et de la
// position — pas de la fiche complète (email, société, IBAN…). L'app du
// chauffeur recopie donc ici le strict nécessaire ; la fiche complète pourra
// ensuite être fermée aux clients (règles « étape 2 »).
async function chPubMaj(ch, gps, actif) {
  if (!ch || !ch._id) return;
  const o = { gpsActive: !!actif, gps: gps || null, majAt: new Date().toISOString() };
  ['prenom','nom','tel','uid','vehicule','immat','marque','modele','couleur','photo','statut','note','langues','vehImmatJour'].forEach(function(k){
    const v = ch[k]; if (v !== undefined && v !== null && typeof v !== 'object' && String(v).length <= 300) o[k] = v;
  });
  if (!actif) o.statut = 'indisponible';
  try {
    await fetch(`${FB_URL}/chauffeurs_pub/${ch._id}.json${authParam(await getAuthToken())}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(o) });
  } catch(e) {}
}
// Lecture côté CLIENT : la fiche publique d'abord ; l'ancienne lecture complète
// seulement si la fiche publique est encore vide (chauffeurs pas encore à jour).
// CLIENT / PARTENAIRE : uniquement les chauffeurs de SES courses en cours
// (avant : 2 listes complètes toutes les 15 s).
async function fbChauffeursPourClient() {
  const STATUTS = ['attribuee','acceptee','en_route','sur_place','onboard'];
  const courses = (D.courses||[]).filter(function(c){ return c && c.chauffeur && STATUTS.indexOf(c.statut) >= 0; });
  if(!courses.length) return [];
  const ids = new Set(), sansId = [];
  courses.forEach(function(c){ if(c.chauffeurId) ids.add(c.chauffeurId); else sansId.push(c); });
  // Ancienne course sans identifiant de chauffeur : lecture complète, une seule fois par minute.
  let tous = [];
  if(sansId.length && (!window._cliListeAt || Date.now() - window._cliListeAt > 60000)) {
    window._cliListeAt = Date.now();
    let pub = [], full = [];
    try { pub = await fbGet('chauffeurs_pub') || []; } catch(e) {}
    if(!(SESSION && SESSION.role === 'client')) { try { full = await fbGet('chauffeurs') || []; } catch(e) {} }   // c70 : liste complète refusée aux clients
    tous = _fusionParId([full, pub]);
    window._cliListeCache = tous;
  } else if(sansId.length) { tous = window._cliListeCache || []; }
  const fiches = await Promise.all(Array.from(ids).map(function(id){ return fbFicheChauffeurPosition(id); }));
  return _fusionParId([tous, fiches.filter(Boolean)]);
}

async function enregistrerTrace(driverId, lat, lng, extra){
  if(!driverId || !lat || !lng) return;
  extra = extra || {};
  const now = Date.now();
  const last = window._lastTrace[driverId];
  let immobile = false;
  if(last){
    const ecoule = now - last.at;
    const dist = distanceKm(last.lat, last.lng, lat, lng);
    // Point GPS imprécis (> 100 m) : ignoré, sauf si rien n'a été enregistré depuis 2 min.
    if (extra.acc && extra.acc > 100 && ecoule < 120000) return;
    // Tracé fin : un point toutes les 10 s dès 15 m parcourus, toutes les 8 s
    // dès 40 m, et dans les virages (cap qui change de plus de 30°) dès 4 s / 15 m.
    let vire = false;
    if (extra.cap != null && last.h != null && ecoule >= 4000 && dist >= 0.015) { const dc = Math.abs(extra.cap - last.h) % 360; vire = Math.min(dc, 360 - dc) >= 30; }
    const bouge = (ecoule >= 10000 && dist >= 0.015) || (ecoule >= 8000 && dist >= 0.04) || vire;
    // À l'arrêt : un point « témoin » toutes les 5 min, pour distinguer dans
    // l'historique un vrai arrêt d'une coupure de signal.
    immobile = !bouge && ecoule >= 300000;
    if (!bouge && !immobile) return;
  }
  window._lastTrace[driverId] = { lat:lat, lng:lng, at:now, h: extra.cap != null ? extra.cap : null };
  const d = new Date();
  const p2 = n => String(n).padStart(2,'0');
  const jour = '' + d.getFullYear() + p2(d.getMonth()+1) + p2(d.getDate());
  const heure = p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
  const point = { lat: Math.round(lat*1e5)/1e5, lng: Math.round(lng*1e5)/1e5, at: d.toISOString() };
  if (extra.acc) point.a = extra.acc;                                   // précision (m)
  if (extra.vit != null) point.s = Math.round(extra.vit * 3.6);         // vitesse (km/h)
  if (immobile) point.i = 1;                                            // point témoin (à l'arrêt)
  if (extra.cap != null) point.h = extra.cap;                           // direction (degrés, 0 = Nord)
  if (extra.veh) point.v = String(extra.veh).slice(0, 40);              // véhicule du jour
  // Transfert en cours : permet de retrouver prise en charge et dépose dans l'historique.
  try {
    const moi = SESSION.name, uid = SESSION.uid;
    const cc = (D.courses||[]).find(c => (c.chauffeur === moi || c.chauffeurId === driverId || (uid && c.chauffeurUid === uid)) && ['en_route','sur_place','onboard'].includes(c.statut));
    if (cc && cc._id) { point.c = cc._id; point.st = cc.statut; }
  } catch(e){}
  try {
    const r = await fetch(`${FB_URL}/gps_trails/${driverId}/${jour}/${heure}.json${authParam(await getAuthToken())}`, {
      method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(point)
    });
    if (r && !r.ok && window._diagShow) {
      window._diagShow('enregistrerTrace HTTP ' + r.status + ' pour ' + jour + '/' + heure);
    }
  } catch(e){
    if (window._diagShow) window._diagShow('enregistrerTrace ERREUR: ' + (e && e.message));
  }
}

// Alerte automatique au CLIENT PARTENAIRE quand le chauffeur approche de la
// destination pour un transfert QUI LUI EST DESTINÉ (ex. Value Retail : notif
// ~15 min avant l'arrivée à La Vallée Village). Basé sur le temps estimé réel
// (distance restante ÷ vitesse moyenne), pas sur un simple rayon.
async function checkArriveeClient(lat, lng) {
  if(!lat || !lng || !SESSION || SESSION.role !== 'chauffeur') return;
  const zones = (D.geofence_zones||[]).filter(z => z.actif !== false && z.lat && z.lng && z.client && z.notifierPartenaire && (parseInt(z.alerteArriveeMin)||0) > 0);
  if(!zones.length) return;
  const moiNom = SESSION.name;
  const monUid = SESSION.uid || (window.fbAuth && window.fbAuth.currentUser ? window.fbAuth.currentUser.uid : null);
  const actives = (D.courses||[]).filter(c => (c.chauffeur===moiNom || (monUid && c.chauffeurUid===monUid)) && ['attribuee','acceptee','en_route','sur_place','onboard'].includes(c.statut));
  if(!actives.length) return;
  window._arriveeSent = window._arriveeSent || {};
  for(const z of zones) {
    const soc = (z.client||'').trim().toLowerCase();
    // Le transfert doit être DESTINÉ à ce client : soit par le nom du client,
    // soit parce que sa destination est à moins de 3 km de la zone.
    const course = actives.find(c => {
      const cc = (c.client||'').trim().toLowerCase();
      if(cc && soc && (cc===soc || cc.includes(soc) || soc.includes(cc))) return true;
      if(c.dropLat && c.dropLng && distanceKm(c.dropLat, c.dropLng, z.lat, z.lng) <= 3) return true;
      return false;
    });
    if(!course) continue;
    const dist = distanceKm(lat, lng, z.lat, z.lng);
    const etaMin = (dist / 40) * 60; // vitesse moyenne ~40 km/h
    const seuil = parseInt(z.alerteArriveeMin) || 15;
    if(etaMin <= seuil) {
      const key = 'arr_' + (course._id || z._id);
      const now = Date.now();
      // Une seule fois par course (fenêtre de 30 min anti-répétition).
      if(!window._arriveeSent[key] || (now - window._arriveeSent[key]) > 1800000) {
        window._arriveeSent[key] = now;
        const titre = '🚗 Arrivée imminente';
        const msg = (course.chauffeur||'Le chauffeur') + ' arrive à ' + (z.nom||'destination') + ' dans ~' + Math.max(1, Math.round(etaMin)) + ' min';
        try { if(!alerteCfgDe(course.client)) sendPushNotification(titre, msg, null, null, { key:'societe', value: soc.slice(0,40) }); } catch(e){}
        if(z.notifierDispatch !== false) { try { notifierStaff(titre, msg + ' (' + (course.client||'') + ')'); } catch(e){} }
      }
    }
  }
}

// ─── bloc d'origine : lignes 24022 à 24192 de app.js (version du 14/12/2026, 14 modules) ───
// ── SUIVI GPS CENTRALISÉ (watchPosition) ────────────────────────────────────
// UNE SEULE activation : l'iPhone demande l'autorisation une fois, puis pousse
// automatiquement chaque changement de position. On n'appelle plus
// getCurrentPosition en boucle (ce qui donnait l'impression de redemander).
let _gpsWatchId = null;
let _gpsLastSent = 0;
// ★ ÉCONOMIE : cadence d'envoi de la position selon l'activité du chauffeur.
//  - course en cours (en route, sur place, à bord) : toutes les 8 s (suivi client fin)
//  - sinon : toutes les 20 s quand il roule, 60 s à l'arrêt.
// Chaque position est renvoyée en direct à tous les dispatchs connectés : c'était
// la 1re dépense Firebase. Au début d'une course, envoi immédiat (renvoie 0).
function _gpsIntervalMs(pos) {
  try {
    const moi = SESSION && SESSION.name, id = SESSION && SESSION.chauffeurId;
    const fuid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || '';
    const actif = (D.courses||[]).some(function(c){
      return c && (c.chauffeur === moi || (id && c.chauffeurId === id) || (fuid && c.chauffeurUid === fuid))
        && ['en_route','sur_place','onboard'].indexOf(c.statut) >= 0;
    });
    if (actif && !window._gpsEnCourse) { window._gpsEnCourse = true; return 0; }
    window._gpsEnCourse = actif;
    if (actif) return 8000;
    // Hors course : 20 s quand il roule, 60 s à l'arrêt.
    if (pos && pos.coords) {
      const v = pos.coords.speed, L = window._gpsDernierEnvoye;
      window._gpsRoule = (v != null && !isNaN(v) && v >= 2) || !!(L && distanceKm(L.lat, L.lng, pos.coords.latitude, pos.coords.longitude) >= 0.08);
    }
    return window._gpsRoule ? 20000 : 60000;
  } catch(e) { return 15000; }
}
window._gpsIntervalMs = _gpsIntervalMs;
// Formate l'ancienneté d'une position GPS en texte lisible + couleur.
// Vert : récent (<2 min). Orange : 2-10 min. Rouge : >10 min (position périmée).
// Renvoie { texte, couleur, minutes } ou null si pas d'horodatage.
function formatGpsAge(atIso) {
  if(!atIso) return null;
  const sec = Math.max(0, Math.round((Date.now() - new Date(atIso).getTime())/1000));
  let texte;
  if(sec < 15) texte = "à l'instant";
  else if(sec < 60) texte = "il y a " + sec + " s";
  else {
    const min = Math.floor(sec/60);
    if(min < 60) texte = "il y a " + min + " min";
    else { const h = Math.floor(min/60), m = min%60; texte = "il y a " + h + "h" + (m?" "+m+"min":""); }
  }
  const min = sec/60;
  const couleur = min < 2 ? '#22c55e' : (min < 10 ? '#f0934a' : '#e74c3c');
  return { texte, couleur, minutes: Math.round(min) };
}

function demarrerSuiviGPS() {
  if(!navigator.geolocation) return;
  if(window._gpsEnPause) return; // ☕ en pause : position non partagée
  try { if(SESSION && SESSION.role === 'chauffeur') gpsGardienDemarrer(); } catch(e){}
  if(_gpsWatchId !== null) return; // déjà actif
  // APP NATIVE (coque Swift) : déléguer le suivi au GPS natif, qui fonctionne
  // en arrière-plan écran éteint (impossible en web pur). On lui passe le
  // chauffeurId STABLE et le jeton Firebase pour qu'il écrive au bon endroit.
  if(window.MobileaNative && window.MobileaNative.isNative && typeof window.MobileaNative.startGPS === 'function' && SESSION && SESSION.role === 'chauffeur') {
    (async () => {
      try {
        const moiCh = (D.chauffeurs||[]).find(c => (c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
        // Identifiant du chauffeur : chauffeurId stable, sinon _id de fiche,
        // sinon l'uid Firebase (pour ne jamais bloquer le démarrage du GPS).
        const chauffeurId = SESSION.chauffeurId || (moiCh && moiCh._id)
              || (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || '';
        let token = null;
        try { token = await getAuthToken(); } catch(e){}
        if(chauffeurId && token) {
          window.MobileaNative.startGPS(chauffeurId, token);
          gpsActive = true;
          if(!window._nativeTokenTimer) {
            window._nativeTokenTimer = setInterval(async () => {
              try { const t = await getAuthToken(); if(t) window.MobileaNative.updateToken(t); } catch(e){}
            }, 45*60*1000);
          }
          const st = document.getElementById('gps-status');
          if(st){ st.textContent='● Position partagée (natif)'; st.style.color='#22c55e'; }
        }
      } catch(e){}
    })();
    return;
  }
  // APP NATIVE (Capacitor, MOBILEA Driver) : suivi en ARRIÈRE-PLAN via le plugin
  // BackgroundGeolocation (native-bridge.js → startBackgroundGPS). Avant, ce
  // chemin n'existait pas ici : le suivi web démarrait en premier (1,5 s après
  // la connexion) et empêchait le GPS natif de démarrer → plus aucune position
  // dès que l'écran était verrouillé ou que le chauffeur passait sur Waze.
  if(window.MobileaNative && window.MobileaNative.isNative && typeof window.MobileaNative.startBackgroundGPS === 'function' && SESSION && SESSION.role === 'chauffeur' && !window._gpsNatifEchec) {
    if(window._gpsNatifDemarrage) return;
    window._gpsNatifDemarrage = true;
    gpsActive = true;
    Promise.resolve().then(function(){ return window.MobileaNative.startBackgroundGPS(); }).then(function(ok){
      window._gpsNatifDemarrage = false;
      if(ok) {
        window._gpsNatifActif = true;
        const btn = document.getElementById('gps-btn'), st = document.getElementById('gps-status');
        if(btn){btn.innerHTML='<i class="fas fa-map-marker-alt"></i> Position active (bg)';btn.style.borderColor='#22c55e';btn.style.color='#22c55e';}
        if(st){st.textContent='● Position partagée (arrière-plan activé)';st.style.color='#22c55e';}
      } else { window._gpsNatifEchec = true; gpsActive = false; demarrerSuiviGPS(); }
    }).catch(function(){ window._gpsNatifDemarrage = false; window._gpsNatifEchec = true; gpsActive = false; demarrerSuiviGPS(); });
    return;
  }
  gpsActive = true;
  _gpsWatchId = navigator.geolocation.watchPosition(
    async (pos) => {
      gpsActive = true;
      _lastGpsPos = { lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy||0), at:new Date().toISOString() };
      co2SuiviPosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      gpsPrecisionVerifier(pos);
      gpsTracer(pos);   // historique : chaque position reçue (filtrage dans enregistrerTrace)
      // Limiter les écritures Firebase (économie) : 8 s en course, 20 s en roulant, 60 s à l'arrêt.
      const now = Date.now();
      if(now - _gpsLastSent < _gpsIntervalMs(pos)) return;
      _gpsLastSent = now;
      await sendGPS(pos);
      const btn = document.getElementById('gps-btn');
      const st = document.getElementById('gps-status');
      if(btn){btn.innerHTML='<i class="fas fa-map-marker-alt"></i> Position active';btn.style.borderColor='#22c55e';btn.style.color='#22c55e';}
      if(st){st.textContent='● Position partagée';st.style.color='#22c55e';}
    },
    (err) => {
      // Erreur = autorisation refusée ou GPS indisponible
      const st = document.getElementById('gps-status');
      if(err.code === 1 && st){ st.textContent='⚠️ Localisation refusée — activez-la dans les réglages'; st.style.color='#ef4444'; }
    },
    { enableHighAccuracy:true, maximumAge:0, timeout:15000 }
  );
  // Garder l'écran allumé pendant le suivi (améliore nettement le suivi quand le
  // chauffeur bascule sur Waze en écran partagé ou revient sur l'app).
  _acquireWakeLock();
  if(!window._gpsVisibilityHooked) {
    window._gpsVisibilityHooked = true;
    document.addEventListener('visibilitychange', () => {
      if(document.visibilityState === 'visible' && gpsActive) {
        _acquireWakeLock(); // le wake lock est libéré en arrière-plan : le reprendre
        // Retour dans l'app : envoyer TOUT DE SUITE une position fraîche (sans
        // attendre le prochain relevé), pour que le dispatch ne voie pas une
        // vieille position.
        try {
          navigator.geolocation.getCurrentPosition(function(pos){
            _lastGpsPos = { lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy||0), at:new Date().toISOString() };
            _gpsLastSent = Date.now();
            try { sendGPS(pos); } catch(e){}
          }, function(){}, { enableHighAccuracy:true, maximumAge:0, timeout:10000 });
        } catch(e){}
      } else if(document.visibilityState === 'hidden' && gpsActive && _lastGpsPos) {
        // Au passage en arrière-plan (ouverture de Waze) : pousser la dernière
        // position connue pour que le dispatch ait le point le plus récent.
        try { if(typeof SESSION!=='undefined' && SESSION.role==='chauffeur'){
          const ch = (D.chauffeurs||[]).find(c => (c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
          if(ch) fbUpdate('chauffeurs', ch._id, { gps:_lastGpsPos, gpsActive:true });
        }} catch(e){}
      }
    });
  }
}
function arreterSuiviGPS() {
  // App native : arrêter le GPS natif.
  if(window.MobileaNative && window.MobileaNative.isNative) {
    try { if(typeof window.MobileaNative.stopGPS === 'function') window.MobileaNative.stopGPS(); } catch(e){}
    try { if(typeof window.MobileaNative.stopBackgroundGPS === 'function') window.MobileaNative.stopBackgroundGPS(); } catch(e){}
    window._gpsNatifActif = false;
    if(window._nativeTokenTimer) { clearInterval(window._nativeTokenTimer); window._nativeTokenTimer = null; }
  }
  if(_gpsWatchId !== null) { navigator.geolocation.clearWatch(_gpsWatchId); _gpsWatchId = null; }
  gpsActive = false;
  _releaseWakeLock();
}


// ─── bloc d'origine : lignes 24193 à 24476 de app.js (version du 14/12/2026, 14 modules) ───
// ── CARTE TEMPS RÉEL (ADMIN/DISPATCH) ──
let liveMapVisible = false;
let liveMapRefreshInterval = null;

window.toggleLiveMap = function() {
  const wrap = document.getElementById('live-map-wrap');
  liveMapVisible = !liveMapVisible;
  wrap.style.display = liveMapVisible ? 'block' : 'none';
  if(liveMapVisible) {
    setTimeout(()=>{
      initLeafletMap();
      // Recalcule la taille de la carte — indispensable car elle était cachée
      // (display:none), sinon Leaflet garde de mauvaises dimensions en mémoire
      // et affiche les tuiles décalées / débordantes.
      if(leafletMap) leafletMap.invalidateSize();
      setTimeout(refreshLiveMap, 600);
    }, 100);
    liveMapRefreshInterval = setInterval(refreshLiveMap, 8000);
  } else {
    clearInterval(liveMapRefreshInterval);
  }
};

// Affiche / masque la liste des chauffeurs superposée sur la carte, pour libérer
// la vue et voir la géolocalisation en plein écran. Masquée par défaut.
window.toggleLiveMapList = function() {
  const list = document.getElementById('live-map-list');
  const lbl = document.getElementById('live-map-list-lbl');
  if(!list) return;
  const shown = list.style.display !== 'none';
  list.style.display = shown ? 'none' : 'block';
  if(lbl) lbl.textContent = shown ? 'Liste' : 'Masquer';
};

let leafletMap = null;
let leafletMarkers = {};

function initLeafletMap() {
  if(leafletMap) return;
  if(!window.L) {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => createMap();
    document.head.appendChild(script);
  } else {
    createMap();
  }
}

function createMap() {
  leafletMap = window.L.map('live-map', {zoomControl:true, attributionControl:false}).setView([48.9606, 2.5889], 11);
  // Dark tile style — CartoDB Dark Matter
  window.L.tileLayer('https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=McFYT7ift0ED35g7Kc0B', {
    maxZoom: 20, tileSize: 512, zoomOffset: -1, crossOrigin: true
  }).addTo(leafletMap);
  // Attribution petite
  window.L.control.attribution({prefix:'© MapTiler © OSM'}).addTo(leafletMap);
}

window.refreshLiveMap = async function() {
  let chauffeurs = await fbGet('chauffeurs');
  // Chauffeurs externes (lien) : position envoyée sur le transfert.
  try { if (SESSION && (SESSION.role==='admin' || SESSION.role==='dispatch')) chauffeurs = chauffeurs.concat(carteExternes(D.courses, null)); } catch(e){}
  // Même règle que la carte des chauffeurs : en ligne seulement (hors ligne / en pause masqués).
  const active = chauffeurs.filter(carteEnLigne);
  try { carteLegende('live-map-container'); } catch(e){}

  const cnt = document.getElementById('live-map-count');
  const upd = document.getElementById('live-map-updated');
  if(cnt) cnt.textContent = active.length+' en ligne';
  if(upd) upd.textContent = 'Mis à jour : '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Paris'});

  // Init map if needed
  if(!leafletMap && window.L) initLeafletMap();
  if(!leafletMap) { setTimeout(refreshLiveMap, 800); return; }

  // Update markers
  // Remove old markers not in active list
  const activeIds = active.map(c=>c._id);
  Object.keys(leafletMarkers).forEach(id=>{
    if(!activeIds.includes(id)){leafletMap.removeLayer(leafletMarkers[id]);delete leafletMarkers[id];}
  });

  // Add/update markers
  active.forEach(c=>{
    const name = c.prenom+(c.nom?' '+c.nom:'');
    const vehIcon = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
    const course = carteCourseAttribuee(c, D.courses);
    // Plaque du véhicule du jour (immat lisible), pour l'afficher dans la bulle.
    let plaqueM = '';
    if(c.vehImmatJour) {
      const vjM = (D.vehicules||[]).find(v => (v.immat||v._id) === c.vehImmatJour);
      plaqueM = vjM ? (vjM.immat||'') : c.vehImmatJour;
    }
    const statusColor = course ? CARTE_ORANGE : CARTE_BLEU;
    const vehSize = {berline:'32px',van:'36px',sprinter:'40px',bus:'44px'}[c.vehicule]||'32px';

    const iconHtml = buildDriverMarkerHtml({
      prenom: c.prenom,
      vehicule: c.vehicule||'berline',
      statusColor: statusColor,
      clientLabel: course ? course.client : '',
      pulse: !!course,
      heading: (c.gps && c.gps.heading!=null) ? c.gps.heading : null
    });

    const icon = window.L.divIcon({
      html: iconHtml,
      className: '',
      iconSize: [90, 90],
      iconAnchor: [45, 45],
      popupAnchor: [0, -40]
    });

    const popupContent = `
      <div style="font-family:'Inter',sans-serif;min-width:180px">
        <div style="font-size:14px;font-weight:700;margin-bottom:6px">${vehIcon} ${name}</div>
        ${plaqueM?`<div style="font-size:11px;margin-bottom:4px"><span style="background:#1e3a8a;color:#fff;border-radius:3px;padding:1px 7px;font-weight:700;letter-spacing:0.5px">🇫🇷 ${plaqueM}</span></div>`:''}
        <div style="font-size:11px;color:#666;margin-bottom:3px">📍 ${c.gps.lat.toFixed(5)}, ${c.gps.lng.toFixed(5)}</div>
        <div style="font-size:11px;color:#666;margin-bottom:6px">Précision : ~${c.gps.acc||'?'}m${(c.gps.acc||0) >= 1000 || (c.gpsDiag && c.gpsDiag.etat === 'approximative') ? ' <b style="color:#dc2626">⚠️ position approximative (« Position exacte » désactivée sur le téléphone)</b>' : ''}</div>
        ${course?`<div style="font-size:11px;background:#fff7ed;padding:5px 8px;border-radius:4px;border-left:3px solid ${CARTE_ORANGE}"><strong>🟠 Transfert attribué :</strong> ${E(course.client||'')}<br>${E(course.depart||course.lieu||'')}${course.arrivee?' → '+E(course.arrivee):''}</div>`:`<div style="font-size:11px;color:${CARTE_BLEU};font-weight:700">🔵 En ligne — sans transfert</div>`}
        <div style="margin-top:8px">
          <a href="https://www.google.com/maps?q=${c.gps.lat},${c.gps.lng}" target="_blank"
            style="font-size:11px;color:#5b9cf6;text-decoration:none">Ouvrir dans Maps →</a>
        </div>
      </div>`;

    if(leafletMarkers[c._id]) {
      leafletMarkers[c._id].setLatLng([c.gps.lat, c.gps.lng]);
      leafletMarkers[c._id].setIcon(icon);
    } else {
      leafletMarkers[c._id] = window.L.marker([c.gps.lat, c.gps.lng], {icon})
        .addTo(leafletMap)
        .bindPopup(popupContent);
    }
  });

  // Fit map to show all drivers
  if(active.length === 1) {
    leafletMap.setView([active[0].gps.lat, active[0].gps.lng], 14);
  } else if(active.length > 1) {
    const bounds = window.L.latLngBounds(active.map(c=>[c.gps.lat, c.gps.lng]));
    leafletMap.fitBounds(bounds, {padding:[40,40]});
  }

  // Update side list
  const list = document.getElementById('live-map-list');
  if(list) {
    list.innerHTML = active.length ? active.map(c=>{
      const name = c.prenom+(c.nom?' '+c.nom:'');
      const vehIcon = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
      const updAgo = c.gpsUpdated ? Math.round((new Date()-new Date(c.gpsUpdated))/1000) : '?';
      const course = carteCourseAttribuee(c, D.courses);
      // Plaque : vehImmatJour contient soit l'immat, soit l'_id du véhicule.
      // On retrouve le véhicule pour afficher une immat lisible.
      let plaque = '';
      if(c.vehImmatJour) {
        const vj = (D.vehicules||[]).find(v => (v.immat||v._id) === c.vehImmatJour);
        plaque = vj ? (vj.immat||'') : c.vehImmatJour;
      }
      const plaqueBadge = plaque ? `<div style="font-size:10px;color:var(--white);margin-top:3px;font-weight:700;letter-spacing:0.5px"><span style="background:#1e3a8a;color:#fff;border-radius:3px;padding:1px 6px">🇫🇷 ${plaque}</span></div>` : '';
      // Détail du transfert en cours : départ → arrivée (plus utile que le seul client).
      let transfert = '';
      if(course) {
        const dep = course.depart||course.lieu||'';
        const arr = course.arrivee||course.duree||'';
        const trajet = (dep||arr) ? `${dep}${arr?' → '+arr:''}` : (course.client||'Course');
        transfert = `<div style="font-size:10px;color:var(--gold);margin-top:3px">🚗 ${E(course.client||'')}</div><div style="font-size:10px;color:var(--muted2);margin-top:1px">${E(trajet)}</div>`;
      } else {
        transfert = '<div style="font-size:10px;color:' + CARTE_BLEU + ';margin-top:3px;font-weight:700">● En ligne</div>';
      }
      return `<div onclick="leafletMap&&leafletMap.setView([${c.gps.lat},${c.gps.lng}],15)" style="margin-bottom:10px;padding:8px;background:var(--card2);border-radius:var(--r-xs);cursor:pointer;border:1px solid var(--border);transition:border-color 0.2s" onmouseover="this.style.borderColor='var(--gold)'" onmouseout="this.style.borderColor='var(--border)'">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
          <span style="font-size:16px">${vehIcon}</span>
          <div style="font-size:12px;font-weight:700;color:var(--white)">${name}</div>
          <div style="width:7px;height:7px;border-radius:50%;background:${course?CARTE_ORANGE:CARTE_BLEU};margin-left:auto;flex-shrink:0"></div>
        </div>
        ${plaqueBadge}
        <div style="font-size:10px;color:var(--muted)">⏱ Mis à jour il y a ${updAgo}s</div>
        ${transfert}
      </div>`;
    }).join('') : '<div style="font-size:12px;color:var(--muted);text-align:center;padding:16px"><i class="fas fa-car" style="font-size:24px;display:block;margin-bottom:8px;opacity:0.3"></i>Aucun chauffeur<br>actif pour le moment</div>';
  }
};


window.mcTab = function(tab) {
  const isActive = tab === 'active';
  document.getElementById('mc-pane-active').style.display = isActive ? 'block' : 'none';
  document.getElementById('mc-pane-history').style.display = isActive ? 'none' : 'block';
  const btnA = document.getElementById('mc-tab-active');
  const btnH = document.getElementById('mc-tab-history');
  if(btnA){btnA.style.background=isActive?'var(--card2)':'transparent';btnA.style.color=isActive?'var(--gold)':'var(--muted2)';}
  if(btnH){btnH.style.background=isActive?'transparent':'var(--card2)';btnH.style.color=isActive?'var(--muted2)':'var(--gold)';}
  if(!isActive) renderHistMC();
};

function renderHistMC() {
  if(SESSION.role!=='chauffeur') return;
  const name = SESSION.name;
  ensureArchiveLoaded();
  const archived = (window._archiveCache||[]).filter(c=>c.chauffeur===name);
  const live = D.courses.filter(c=>c.chauffeur===name);
  const seen = new Set(live.map(c=>c._id));
  const mine = live.concat(archived.filter(c=>!seen.has(c._id)));

  // Populate month filter
  const mSel = document.getElementById('mc-hist-m');
  if(mSel && mSel.options.length <= 1) {
    const months = [...new Set(mine.filter(c=>c.datetime).map(c=>c.datetime.slice(0,7)))].sort().reverse();
    months.forEach(m=>{
      const opt=document.createElement('option');
      opt.value=m;
      const d=new Date(m+'-01');
      opt.textContent=d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
      mSel.appendChild(opt);
    });
  }

  const q = (document.getElementById('mc-hist-q')?.value||'').toLowerCase();
  const s = document.getElementById('mc-hist-s')?.value||'';
  const m = document.getElementById('mc-hist-m')?.value||'';

  let list = mine.filter(c=>{
    const ms = !s || c.statut===s;
    const mm = !m || (c.datetime&&c.datetime.startsWith(m));
    const mq = !q || (c.client||'').toLowerCase().includes(q) || (c.ref||'').toLowerCase().includes(q) || (c.depart||'').toLowerCase().includes(q);
    return ms && mm && mq;
  });

  // Update total
  const el=document.getElementById('mc-total');
  if(el) el.textContent=mine.length;

  const tb = document.getElementById('tb-mc-hist');
  if(!tb) return;
  if(!list.length){tb.innerHTML=`<tr><td colspan="5" class="t-empty"><i class="fas fa-history"></i><p>Aucune course</p></td></tr>`;return;}

  // ── REGROUPEMENT PAR JOUR ──
  // On classe les courses par journée (la plus récente en haut) pour que le
  // chauffeur distingue clairement chaque jour : "Aujourd'hui 5 transferts",
  // "Hier 3 transferts", etc.
  const parJour = {};
  list.forEach(c=>{
    const cle = c.datetime ? c.datetime.slice(0,10) : 'sans-date';
    (parJour[cle] = parJour[cle] || []).push(c);
  });
  const joursTries = Object.keys(parJour).sort().reverse(); // plus récent d'abord

  const auj = new Date().toISOString().slice(0,10);
  const hierD = new Date(Date.now()-86400000).toISOString().slice(0,10);

  const labelJour = (cle)=>{
    if(cle==='sans-date') return 'Sans date';
    if(cle===auj) return "Aujourd'hui";
    if(cle===hierD) return 'Hier';
    const d = new Date(cle+'T12:00:00');
    return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  };

  let html = '';
  joursTries.forEach(cle=>{
    const courses = parJour[cle].sort((a,b)=>(b.datetime||'').localeCompare(a.datetime||''));
    const n = courses.length;
    const term = courses.filter(c=>c.statut==='terminee').length;
    // En-tête du jour : nom du jour + nombre de transferts
    html += `<tr style="background:var(--gold-dim)"><td colspan="5" style="padding:10px 14px">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <span style="font-family:'Inter',sans-serif;font-size:14px;font-weight:800;color:var(--gold);text-transform:capitalize">${labelJour(cle)}</span>
        <span style="font-size:12px;color:var(--muted2);font-weight:600">${n} transfert${n>1?'s':''}${term<n?` · ${term} terminé${term>1?'s':''}`:''}</span>
      </div>
    </td></tr>`;
    // Les courses de ce jour
    html += courses.map(c=>`<tr>
      <td style="font-size:11px;white-space:nowrap">${c.datetime?c.datetime.slice(11,16):'—'}</td>
      <td><strong style="font-size:12px">${E(c.client||'—')}</strong></td>
      <td style="font-size:11px;max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(c.depart||c.lieu||'—')}</td>
      <td style="font-size:11px;max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(c.arrivee||'—')}</td>
      <td>${sBdg(c.statut)}</td>
    </tr>`).join('');
  });
  tb.innerHTML = html;
}

