// MOBILEA — module « Tarification et zones tarifaires » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 18970 à 19414 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════
// MOBILEA — Système de tarification Uber-style
// ═══════════════════════════════════════════════════════════════════

let cbCurrentVeh = 'berline';
let cbCurrentPrix = 0;
let cbCurrentDist = 0;
let cbMap = null;
let cbDirectionsRenderer = null;
let cbEstimateTimeout = null;

// Zones par défaut (seront surchargées par Firebase)
const DEFAULT_ZONES = [
  { nom:'CDG → Paris', depKeys:['charles de gaulle','cdg','roissy','terminal'], arrKeys:['paris','75','chatelet','opera','gare','louvre','bastille','republique','nation'], berline:100, van:130, sprinter:180, bidir:true, prio:10 },
  { nom:'CDG → Disneyland', depKeys:['charles de gaulle','cdg','roissy'], arrKeys:['disneyland','disney','marne-la-vallee','chessy'], berline:100, van:130, sprinter:180, bidir:true, prio:10 },
  { nom:'Orly → Paris', depKeys:['orly','orly sud','orly ouest'], arrKeys:['paris','75'], berline:80, van:110, sprinter:160, bidir:true, prio:10 },
  { nom:'Orly → Disneyland', depKeys:['orly'], arrKeys:['disneyland','disney','chessy'], berline:90, van:120, sprinter:170, bidir:true, prio:10 },
  { nom:'Paris → Disneyland', depKeys:['paris','75'], arrKeys:['disneyland','disney','chessy','marne-la-vallee'], berline:75, van:100, sprinter:150, bidir:true, prio:8 },
];

const DEFAULT_HORS_ZONE = { berline:1.8, van:2.2, sprinter:2.8, pec:5, majoration:20, min:30 };

// Récupérer les zones depuis Firebase (ou utiliser les défauts)
async function getZones() {
  try {
    const zones = await fbGet('zones_tarif');
    return zones && zones.length ? zones : DEFAULT_ZONES;
  } catch(e) { return DEFAULT_ZONES; }
}

async function getHorsZone() {
  try {
    const hz = await fbGet('config_tarif');
    if(hz && hz[0]) { try { resaDelaisAppliquer(hz[0]); } catch(e){} }   // délais de réservation réglés par l'admin
    return (hz && hz[0]) ? hz[0] : DEFAULT_HORS_ZONE;
  } catch(e) { return DEFAULT_HORS_ZONE; }
}

// Matcher une zone avec les adresses
function matchZone(zones, dep, arr) {
  const depL = dep.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const arrL = arr.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const sorted = [...zones].sort((a,b)=>(b.prio||10)-(a.prio||10));
  for(const z of sorted) {
    const depKeys = (z.depKeys||[]).map(k=>k.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''));
    const arrKeys = (z.arrKeys||[]).map(k=>k.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''));
    const depMatch = !depKeys.length || depKeys.some(k=>depL.includes(k));
    const arrMatch = !arrKeys.length || arrKeys.some(k=>arrL.includes(k));
    if(depMatch && arrMatch) return { zone:z, dir:'normal' };
    // Bidirectionnel
    if(z.bidir) {
      const depMatchR = !arrKeys.length || arrKeys.some(k=>depL.includes(k));
      const arrMatchR = !depKeys.length || depKeys.some(k=>arrL.includes(k));
      if(depMatchR && arrMatchR) return { zone:z, dir:'reverse' };
    }
  }
  return null;
}

// Estimation de secours quand Google Maps n'est pas disponible / échoue.
// Vérifie d'abord les zones fixes ; sinon estime une distance approximative
// (à vol d'oiseau via géocodage) pour toujours proposer un prix "hors zone".
async function cbEstimatePrixFallback(dep, arr, zonesArg, horsZoneArg) {
  try {
    const zones = zonesArg || await getZones();
    const horsZone = horsZoneArg || await getHorsZone();
    // 1) Zone fixe ?
    const match = matchZone(zones, dep, arr);
    if(match) {
      const prix = match.zone[cbCurrentVeh] || 0;
      cbCurrentDist = 0; cbCurrentPrix = prix;
      cbUpdatePrixUI(prix, 0, 0, match.zone.nom, zones, horsZone, dep, arr, false);
      return;
    }
    // 2) Hors zone : estimer la distance via géocodage (à vol d'oiseau × 1.3
    //    pour approcher la distance routière).
    let distKm = 0;
    try {
      const [c1, c2] = await Promise.all([geocodeAddress(dep), geocodeAddress(arr)]);
      if(c1 && c2) {
        const R=6371, toRad=x=>x*Math.PI/180;
        const dLat=toRad(c2.lat-c1.lat), dLng=toRad(c2.lng-c1.lng);
        const a=Math.sin(dLat/2)**2 + Math.cos(toRad(c1.lat))*Math.cos(toRad(c2.lat))*Math.sin(dLng/2)**2;
        distKm = Math.round(R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)) * 1.3);
      }
    } catch(e) {}
    const isNuit = cbNuitWe(cbDateCourse());       // heure de la course (17/12/2026) — avant : heure de la demande
    const pr = calcPrixVeh(cbCurrentVeh, zones, horsZone, dep, arr, distKm, isNuit);
    cbCurrentDist = distKm; cbCurrentPrix = pr.prix;
    cbUpdatePrixUI(pr.prix, distKm, 0, pr.zoneName, zones, horsZone, dep, arr, isNuit);
  } catch(e) { console.warn('Fallback prix KO:', e); }
}

// Calcule le prix CHAUFFEUR d'une réservation client via la grille tarifaire du
// client (même logique de détection de zone que autoFillPrix). Retourne 0 si
// aucune grille ne correspond — dans ce cas on gardera un fallback.
// c42 : commission MOBILEA (%) d'une grille client — nombre entre 0 et 100, sinon null.
function cbCommissionPct(grid) {
  const v = grid ? grid._commission : null;
  if(v == null || v === '') return null;
  const n = parseFloat(v);
  return (isFinite(n) && n >= 0 && n <= 100) ? n : null;
}
window.cbCommissionPct = cbCommissionPct;
function cbPrixApresCommission(prix, pct) { return Math.round(prix * (1 - pct / 100) * 100) / 100; }
window.cbPrixApresCommission = cbPrixApresCommission;
// c42 : prix chauffeur d'une zone tarifaire générale (case « prix chauffeur » de la zone), sinon 0.
async function cbPrixChauffeurZone(veh, dep, arr) {
  try {
    const m = matchZone(await getZones(), dep || '', arr || '');
    const v = m && m.zone && m.zone.ch ? parseFloat(m.zone.ch[veh]) : 0;
    return v > 0 ? v : 0;
  } catch(e) { return 0; }
}
// Ordre (c42, décision de Mustafa) : commission % du client → prix chauffeur de sa grille → prix chauffeur de la zone
// → 0 (l'appelant met alors 70 % du prix client).
async function computeChauffeurPriceForBooking(clientName, veh, dep, arr, prixClient) {
  const _g = clientName ? await cbPrixChauffeurGrille(clientName, veh, dep, arr, prixClient) : 0;
  if(_g > 0) return _g;
  return cbPrixChauffeurZone(veh, dep, arr);
}
async function cbPrixChauffeurGrille(clientName, veh, dep, arr, prixClient) {
  try {
    const depTxt = (dep||'').toLowerCase();
    const arrTxt = (arr||'').toLowerCase();
    // Récupérer la grille du client
    const gridC = clientGrids[clientName] || (await (async()=>{ try{ await getClientGridPrice(clientName,'R','berline',1);}catch(e){} return clientGrids[clientName]||{}; })());
    // 0) c42 : commission MOBILEA (%) du client, prioritaire sur tous les prix chauffeur.
    const _pct = cbCommissionPct(gridC);
    if(_pct != null && parseFloat(prixClient) > 0) return cbPrixApresCommission(parseFloat(prixClient), _pct);

    // 1) Zones personnalisées (mots-clés de l'admin)
    const customZones = Array.isArray(gridC._custom) ? gridC._custom : [];
    for(const zone of customZones) {
      const kwDep = zone.kwDep||[], kwArr = zone.kwArr||[];
      const m = (kwDep.some(k=>depTxt.includes(k)) && kwArr.some(k=>arrTxt.includes(k))) ||
                (kwArr.some(k=>depTxt.includes(k)) && kwDep.some(k=>arrTxt.includes(k)));
      if(m && zone.prix && zone.prix[veh] && zone.prix[veh].chauffeur > 0) return zone.prix[veh].chauffeur;
    }

    // 2) Zones prédéfinies (R/G/C/PC/PO/CO) — même détection que autoFillPrix
    const isCDG = s => s.includes('cdg')||s.includes('roissy')||s.includes('charles');
    const isOrly = s => s.includes('orly');
    const isParis = s => s.includes('paris')||s.includes('gare')||s.includes('nord')||s.includes('lyon')||s.includes('montparnasse')||s.includes('austerlitz')||s.includes('bercy');
    const isDisney = s => s.includes('chessy')||s.includes('disney')||s.includes('val d')||s.includes('vallée')||s.includes('vallee')||s.includes('serris')||s.includes('lvv')||s.includes('village');
    const paris = isParis(depTxt)||isParis(arrTxt);
    const cdg = isCDG(depTxt)||isCDG(arrTxt);
    const orly = isOrly(depTxt)||isOrly(arrTxt);
    const disney = isDisney(depTxt)||isDisney(arrTxt);
    let dl = null;
    if(!disney && paris && cdg) dl='PC';
    else if(!disney && paris && orly) dl='PO';
    else if(!disney && cdg && orly) dl='CO';
    else if(disney && (cdg||orly)) dl='R';
    else if(disney && paris) dl='G';
    else if(disney) dl='C';
    else if(cdg||orly) dl='R';
    else if(paris) dl='G';
    if(dl) {
      const dp = await getClientGridPrice(clientName, dl, veh, 1);
      if(dp && dp.chauffeur > 0) return dp.chauffeur;
    }
  } catch(e) { console.warn('computeChauffeurPriceForBooking:', e); }
  return 0;
}

// Jumelle : renvoie le prix CLIENT (ce que le partenaire paie) depuis sa grille.
async function computeClientPriceForBooking(clientName, veh, dep, arr) {
  if(!clientName) return 0;
  try {
    const depTxt = (dep||'').toLowerCase();
    const arrTxt = (arr||'').toLowerCase();
    const gridC = clientGrids[clientName] || (await (async()=>{ try{ await getClientGridPrice(clientName,'R','berline',1);}catch(e){} return clientGrids[clientName]||{}; })());
    const customZones = Array.isArray(gridC._custom) ? gridC._custom : [];
    for(const zone of customZones) {
      const kwDep = zone.kwDep||[], kwArr = zone.kwArr||[];
      const m = (kwDep.some(k=>depTxt.includes(k)) && kwArr.some(k=>arrTxt.includes(k))) ||
                (kwArr.some(k=>depTxt.includes(k)) && kwDep.some(k=>arrTxt.includes(k)));
      if(m && zone.prix && zone.prix[veh] && zone.prix[veh].client > 0) return zone.prix[veh].client;
    }
    const isCDG = s => s.includes('cdg')||s.includes('roissy')||s.includes('charles');
    const isOrly = s => s.includes('orly');
    const isParis = s => s.includes('paris')||s.includes('gare')||s.includes('nord')||s.includes('lyon')||s.includes('montparnasse')||s.includes('austerlitz')||s.includes('bercy');
    const isDisney = s => s.includes('chessy')||s.includes('disney')||s.includes('val d')||s.includes('vallée')||s.includes('vallee')||s.includes('serris')||s.includes('lvv')||s.includes('village');
    const paris = isParis(depTxt)||isParis(arrTxt);
    const cdg = isCDG(depTxt)||isCDG(arrTxt);
    const orly = isOrly(depTxt)||isOrly(arrTxt);
    const disney = isDisney(depTxt)||isDisney(arrTxt);
    let dl = null;
    if(!disney && paris && cdg) dl='PC';
    else if(!disney && paris && orly) dl='PO';
    else if(!disney && cdg && orly) dl='CO';
    else if(disney && (cdg||orly)) dl='R';
    else if(disney && paris) dl='G';
    else if(disney) dl='C';
    else if(cdg||orly) dl='R';
    else if(paris) dl='G';
    if(dl) {
      const dp = await getClientGridPrice(clientName, dl, veh, 1);
      if(dp && dp.client > 0) return dp.client;
    }
  } catch(e) { console.warn('computeClientPriceForBooking:', e); }
  return 0;
}

// Calculer le prix pour un véhicule
function calcPrixVeh(veh, zones, horsZone, dep, arr, distKm, isNuit) {
  const match = matchZone(zones, dep, arr);
  if(match) {
    const prix = match.zone[veh] || 0;
    return { prix, source:'zone', zoneName:match.zone.nom };
  }
  // Hors zone — calcul au km
  // Gammes Éco, Classe S, Limousine : jamais de prix par défaut. Sans prix au km saisi par l'admin, pas de prix
  // (la gamme n'est pas proposée hors zone).
  if(CB_GAMMES_OPTION.includes(veh) && !(parseFloat(horsZone[veh]) > 0)) return { prix: 0, source:'km', zoneName:null };
  const tarifKm = horsZone[veh] || 1.8;
  const pec = horsZone.pec || 5;
  let prix = pec + (distKm * tarifKm);
  if(isNuit) prix *= (1 + (horsZone.majoration||20)/100);
  prix = Math.max(prix, horsZone.min||30);
  return { prix: Math.round(prix*2)/2, source:'km', zoneName:null };
}

// ── Tarif hors zone : décisions de Mustafa du 17/12/2026 ────────────────────────────────────────────────────────
// 1) La majoration nuit / week-end est décidée d'après l'heure DE LA COURSE (avant : l'heure où le client réserve).
function cbNuitWe(d) {
  if(!(d instanceof Date) || isNaN(d)) d = new Date();
  const h = d.getHours(), j = d.getDay();
  return h < 7 || h >= 21 || j === 0 || j === 6;
}
window.cbNuitWe = cbNuitWe;
// Date de la course : celle saisie à l'étape 2 de la réservation (ou maintenant si « chauffeur immédiatement ») ;
// à l'étape 1, la date n'est pas encore saisie : maintenant (c'est aussi la date proposée à l'étape 2).
function cbDateCourse() {
  try {
    const s2 = document.getElementById('cb-step2');
    if(s2 && s2.style.display !== 'none') {
      const im = document.getElementById('cb-immediate');
      if(im && im.checked) return new Date();
      const v = (document.getElementById('cb-dt') || {}).value;
      if(v) { const d = new Date(v); if(!isNaN(d)) return d; }
    }
  } catch(e) {}
  return new Date();
}
// 2) Minimum de facturation hors zone d'un PARTENAIRE, PAR GAMME : saisi par l'admin dans la grille du partenaire
//    (« _min » : { eco, berline, van, sprinter, classes, limousine }). Pour une gamme où il existe, il remplace le
//    minimum général du tarif hors zone, pour ce partenaire seulement. (Un seul nombre = toutes les gammes.)
function cbSocPartenaire() {
  try {
    if(!SESSION || SESSION.role !== 'client') return '';
    // c33 : le particulier (société = son nom) n'a pas de minimum « partenaire ».
    if(typeof cbEstParticulier === 'function' && cbEstParticulier()) return '';
    const _hasSoc = !!(SESSION.societe && String(SESSION.societe).trim());
    const isPartner = window._clientType === 'partner' || SESSION.type === 'partner' || _hasSoc;
    return isPartner ? (SESSION.societe || SESSION.client || '') : '';
  } catch(e) { return ''; }
}
function cbMinPartenaire(soc, veh) {
  try {
    const g = soc ? clientGrids[soc] : null;
    if(!g || g._min == null) return 0;
    const m = (typeof g._min === 'object') ? parseFloat(g._min[veh]) : parseFloat(g._min);
    return m > 0 ? m : 0;
  } catch(e) { return 0; }
}
function cbHorsZonePour(horsZone, soc, veh) {
  const m = cbMinPartenaire(soc, veh);
  return m > 0 ? Object.assign({}, horsZone, { min: m }) : horsZone;
}
async function cbGrillePartenaire(soc) {
  try { if(soc && !clientGrids[soc]) await getClientGridPrice(soc, 'R', 'berline', 1); } catch(e) {}
}
window.cbMinPartenaire = cbMinPartenaire; window.cbHorsZonePour = cbHorsZonePour;
// ── Prix minimum par gamme sur TOUS les trajets (19/12/2026, demande de Mustafa) ─────────────────────────────────
// Partenaire : minimum de sa grille (« _min », saisi par l'admin). Client particulier : minimum général par gamme
// (« minParticulier » de la fiche config_tarif, saisi par l'admin). Client d'un gérant : minimum de son gérant
// (voir gcPrix). Grille, zone fixe ou tarif au km : un prix plus bas monte au minimum de la gamme. Un trajet sans
// prix reste sans prix (le minimum ne crée jamais un prix).
function cbMinParticulier(horsZone, veh) {
  try { const o = horsZone && horsZone.minParticulier; const m = (o && typeof o === 'object') ? parseFloat(o[veh]) : 0; return m > 0 ? m : 0; } catch(e) { return 0; }
}
function cbPlancher(prix, min) {
  const p = parseFloat(prix) || 0, m = parseFloat(min) || 0;
  return (p > 0 && m > 0 && p < m) ? m : p;
}
window.cbMinParticulier = cbMinParticulier; window.cbPlancher = cbPlancher;
// 3) La distance facturée est celle du trajet le plus COURT (avant : le trajet le plus rapide du moment, qui peut
//    faire un détour). Renvoie { km, min, res } ou null si Google ne répond pas (on garde alors l'ancien calcul).
function cbItineraireCourt(dep, arr) {
  return new Promise(function(ok) {
    let fini = false;
    const rendre = function(v) { if(!fini) { fini = true; ok(v); } };
    try {
      if(typeof google === 'undefined' || !google.maps || typeof google.maps.DirectionsService !== 'function') { rendre(null); return; }
      setTimeout(function() { rendre(null); }, 6000);                 // Google muet : on n'attend pas indéfiniment
      new google.maps.DirectionsService().route({ origin: dep, destination: arr, travelMode: google.maps.TravelMode.DRIVING, provideRouteAlternatives: true }, function(res, status) {
        try {
          if(status !== 'OK' || !res || !res.routes || !res.routes.length) { rendre(null); return; }
          const r = res.routes[cbRoutePlusCourte(res)] || res.routes[0];
          const m = (r.legs || []).reduce(function(t, l) { return t + ((l.distance && l.distance.value) || 0); }, 0);
          const s = (r.legs || []).reduce(function(t, l) { return t + ((l.duration && l.duration.value) || 0); }, 0);
          rendre(m > 0 ? { km: m / 1000, min: Math.round(s / 60), res: res } : null);
        } catch(e) { rendre(null); }
      });
    } catch(e) { rendre(null); }
  });
}
window.cbItineraireCourt = cbItineraireCourt;
// 4) Étape 2 de la réservation : quand la date change, un prix au kilomètre est recalculé avec ou sans la majoration,
//    et le client le voit tout de suite (prix du récapitulatif, montant à régler, ligne d'explication).
let cbPrixInfo = null;      // comment le prix affiché a été obtenu : { source:'grille'|'zone'|'km', nuit, dist, dep, arr, zones, horsZone, soc }
function cbNoteMaj() {
  let n = document.getElementById('cb-maj-note');
  if(!n) {
    const dt = document.getElementById('cb-dt'), fg = dt ? dt.closest('.fg2') : null;
    if(!fg) return null;
    n = document.createElement('div'); n.id = 'cb-maj-note';
    n.style.cssText = 'display:none;margin:-2px 0 10px;padding:9px 12px;border-radius:10px;background:#fff8ed;border:1px solid #e6c36a;font-size:12.5px;font-weight:600;color:#7a5200;line-height:1.4';
    fg.insertAdjacentElement('afterend', n);
  }
  return n;
}
function cbMajSelonDate() {
  try {
    const note = cbNoteMaj(), i = cbPrixInfo;
    if(window._cbMode === 'mad') { if(note) { note.style.display = 'none'; note.textContent = ''; } return; }     // c50 : pas de majoration nuit/week-end à l'heure
    const cacher = function() { if(note) { note.style.display = 'none'; note.textContent = ''; } };
    // client d'un gérant : la date change → le prix de SON gérant est recalculé (majorations du gérant)
    if(SESSION && SESSION.isGClient) { cacher(); try { if(typeof gcPrixAfficher === 'function') gcPrixAfficher(); } catch(e) {} return; }
    if(!i || i.source !== 'km' || !(i.dist > 0) || (SESSION && SESSION.isGClient)) { cacher(); return; }
    const quand = cbDateCourse(), nuit = cbNuitWe(quand);
    if(nuit !== i.nuit) {
      const pr = calcPrixVeh(cbCurrentVeh, i.zones, cbHorsZonePour(i.horsZone, i.soc, cbCurrentVeh), i.dep, i.arr, i.dist, nuit);
      if(!(pr.prix > 0)) return;
      // prix minimum de la gamme (19/12/2026) : partenaire → le sien ; client particulier → le minimum général
      pr.prix = cbPlancher(pr.prix, i.soc ? cbMinPartenaire(i.soc, cbCurrentVeh) : (i.part ? cbMinParticulier(i.horsZone, cbCurrentVeh) : 0));
      cbCurrentPrix = pr.prix; i.nuit = nuit;
      const fmt = new Intl.NumberFormat('fr-FR', { style:'currency', currency:'EUR', minimumFractionDigits:0 }).format(cbCurrentPrix);
      ['cb-recap-prix', 'cb-final-prix', 'cb-prix-label'].forEach(function(id) { const e = document.getElementById(id); if(e) e.textContent = fmt; });
      const st = document.getElementById('cb-prix-stripe'); if(st && st.value) st.value = cbCurrentPrix;
      // un code promo déjà saisi : la remise suit le nouveau prix
      try { const pc = document.getElementById('cb-promo'); if(pc && String(pc.value || '').trim() && typeof cbApplyPromo === 'function') cbApplyPromo(); } catch(e) {}
    }
    if(!note) return;
    if(nuit) {
      const pct = parseFloat(i.horsZone && i.horsZone.majoration) || 20;
      const im = document.getElementById('cb-immediate');
      const jour = (im && im.checked) ? 'course immédiate' : ('course du ' + quand.toLocaleDateString('fr-FR', { weekday:'short', day:'numeric', month:'short' }) + ' à ' + quand.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }));
      note.textContent = '🌙 Majoration nuit / week-end de ' + pct + ' % comprise dans le prix (' + jour + ').';
      note.style.display = 'block';
    } else cacher();
  } catch(e) {}
}
window.cbMajSelonDate = cbMajSelonDate;

// Estimer le prix avec Google Maps Distance Matrix
window.cbEstimatePrix = async function() {
  if(window._cbMode === 'mad') { try { cbMadMaj(); } catch(e) {} return; }     // c50 : mise à disposition = prix à l'heure
  const dep = document.getElementById('cb-dep')?.value?.trim();
  const arr = document.getElementById('cb-arr')?.value?.trim();
  if(!dep || dep.length < 5 || !arr || arr.length < 5) return;

  // Debounce 800ms
  clearTimeout(cbEstimateTimeout);
  cbEstimateTimeout = setTimeout(async()=>{
    try {
      // Google Maps peut etre absent (script defer non charge, cle restreinte,
      // hors ligne) OU charge sans le service DistanceMatrix. Dans les deux cas
      // on bascule sur l'estimation de secours : le client doit TOUJOURS voir
      // un prix, jamais un ecran vide.
      const gmapsPret = (typeof google !== 'undefined')
        && google.maps
        && typeof google.maps.DistanceMatrixService === 'function';
      if(!gmapsPret) { cbEstimatePrixFallback(dep, arr); return; }

      const [zones, horsZone] = await Promise.all([getZones(), getHorsZone()]);

      // Vérifier d'abord si zone fixe (sans appel API)
      const matchDirect = matchZone(zones, dep, arr);
      if(matchDirect) {
        cbCurrentDist = 0;
        const veh = cbCurrentVeh;
        const prix = matchDirect.zone[veh] || 0;
        cbCurrentPrix = prix;
        cbUpdatePrixUI(prix, 0, 0, matchDirect.zone.nom, zones, horsZone, dep, arr, false);
        cbDrawRoute(dep, arr);
        return;
      }

      // Pas en zone fixe → distance du trajet le plus COURT (17/12/2026, décision de Mustafa). Le même itinéraire
      // sert à tracer la carte : un seul appel à Google. Si Google ne le donne pas, Distance Matrix comme avant.
      const _court = await cbItineraireCourt(dep, arr);
      if(_court && _court.km > 0) {
        cbCurrentDist = _court.km;
        const isNuitC = cbNuitWe(cbDateCourse());
        const prixC = calcPrixVeh(cbCurrentVeh, zones, horsZone, dep, arr, _court.km, isNuitC);
        cbCurrentPrix = prixC.prix;
        cbUpdatePrixUI(prixC.prix, _court.km, _court.min, prixC.zoneName, zones, horsZone, dep, arr, isNuitC);
        cbDrawRoute(dep, arr, _court.res);
        return;
      }
      // Pas en zone fixe → appel Distance Matrix
      const svc = new google.maps.DistanceMatrixService();
      svc.getDistanceMatrix({
        origins: [dep], destinations: [arr],
        travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.METRIC,
        language: 'fr',
      }, function(res, status) {
        // Si l'appel Google échoue (quota, clé restreinte, réseau...), on ne
        // laisse PAS le client sans prix : on bascule sur une estimation de
        // secours (distance approximative). Un prix "hors zone" doit toujours
        // s'afficher.
        if(status !== 'OK' || !res.rows[0]?.elements[0] || res.rows[0].elements[0].status !== 'OK') {
          console.warn('Distance Matrix KO ('+status+') → estimation de secours');
          cbEstimatePrixFallback(dep, arr, zones, horsZone);
          return;
        }
        const el = res.rows[0].elements[0];
        const distKm = el.distance.value / 1000;
        const dureeMin = Math.round(el.duration.value / 60);
        cbCurrentDist = distKm;
        const isNuit = cbNuitWe(cbDateCourse());   // heure de la course (17/12/2026) — avant : heure de la demande
        const prix = calcPrixVeh(cbCurrentVeh, zones, horsZone, dep, arr, distKm, isNuit);
        cbCurrentPrix = prix.prix;
        cbUpdatePrixUI(prix.prix, distKm, dureeMin, prix.zoneName, zones, horsZone, dep, arr, isNuit);
        cbDrawRoute(dep, arr);
      });
    } catch(e) { console.warn('Prix estimate error:', e); cbEstimatePrixFallback(dep, arr); }
  }, 800);
};

async function cbUpdatePrixUI(prix, distKm, dureeMin, zoneName, zones, horsZone, dep, arr, isNuit) {
  if(window._cbMode === 'mad') return;     // c50 : une estimation de trajet arrivée en retard n'écrase pas les tarifs à l'heure
  const fmt = p => p ? new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(p) : '—';
  // Client d'un gérant (17/12/2026) : les prix MOBILEA ne sont jamais écrits dans sa fenêtre ; ce sont les prix de
  // SON gérant qui s'affichent (gcPrixAfficher, à la fin).
  const _gcC = !!(SESSION && SESSION.isGClient);

  // Partenaire : on privilégie SA grille tarifaire (prix négociés société).
  const _hasSoc = !!(SESSION && SESSION.societe && String(SESSION.societe).trim());
  const isPartner = !(typeof cbEstParticulier === 'function' && cbEstParticulier()) && (window._clientType === 'partner' || SESSION?.type === 'partner' || _hasSoc);
  const partnerClient = isPartner ? (SESSION?.societe || SESSION?.client || '') : '';
  // Minimum de facturation hors zone propre à ce partenaire, par gamme (17/12/2026) : il remplace le minimum général.
  if(isPartner && partnerClient) await cbGrillePartenaire(partnerClient);
  const _socMin = (isPartner && partnerClient) ? partnerClient : '';
  // Prix minimum de la gamme sur tous les trajets (19/12/2026) : partenaire → le sien ; client particulier → le
  // minimum général des particuliers ; client d'un gérant → aucun ici (c'est le prix du gérant qui s'affiche).
  const _minDe = function(v) { return _gcC ? 0 : (isPartner ? (partnerClient ? cbMinPartenaire(partnerClient, v) : 0) : cbMinParticulier(horsZone, v)); };

  // Mettre à jour les cartes véhicule (Éco, Berline, Van, Sprinter, Classe S, Limousine)
  const vehs = CB_GAMMES;
  const prixVeh = {}, prixGrille = {};
  const _zoneFixe = !!zoneName;
  for(const v of vehs) {
    let p = 0;
    // 1) Prix de la grille du partenaire (si dispo) — prix CLIENT
    if(isPartner && partnerClient && typeof computeClientPriceForBooking === 'function') {
      try { p = await computeClientPriceForBooking(partnerClient, v, dep, arr) || 0; } catch(e){ p = 0; }
      if(p) prixGrille[v] = p;
    }
    // 2) Sinon zone / hors-zone habituel
    if(!p) {
      if(_zoneFixe) { const match = matchZone(zones, dep, arr); p = match ? (match.zone[v]||0) : 0; }
      else { p = distKm ? calcPrixVeh(v, zones, cbHorsZonePour(horsZone, _socMin, v), dep, arr, distKm, isNuit).prix : 0; }
    }
    p = cbPlancher(p, _minDe(v));
    prixVeh[v] = p;
    const el = document.getElementById(`veh-${v}-prix`);
    if(el && !_gcC) el.textContent = p ? fmt(p) : '—';
  }
  // Gammes ÉCO, CLASSE S et LIMOUSINE (16/12/2026) : leur carte n'apparaît que s'il existe un prix pour ce
  // trajet (et, pour l'Éco d'un partenaire, si l'admin a activé la gamme pour sa société). Si la gamme choisie
  // n'est plus proposée, on revient à la Berline et on recalcule.
  const dispo = {};
  const _gcl = !!(SESSION && SESSION.isGClient);    // client d'un gérant : pas de prix, les gammes sont toujours proposées
  CB_GAMMES_OPTION.forEach(v => { dispo[v] = cbGammeAutorisee(v) && (_gcl || prixVeh[v] > 0); });
  cbGammesAfficher(dispo);
  if(CB_GAMMES_OPTION.includes(cbCurrentVeh) && !dispo[cbCurrentVeh]) {
    cbCurrentVeh = 'berline';
    const _hv = document.getElementById('cb-veh'); if(_hv) _hv.value = 'berline';
    cbMarquerVeh();
    cbEstimatePrix();
    return;
  }
  cbDelaiNote();
  // Prix principal = prix du véhicule CHOISI. Correction du 16/12/2026 : pour un partenaire, le total affiché
  // et le prix enregistré restaient ceux de la Berline même en choisissant Van ou Sprinter.
  if(isPartner && prixGrille[cbCurrentVeh]) { prix = prixGrille[cbCurrentVeh]; zoneName = zoneName || 'Tarif société'; }
  else if(CB_GAMMES_OPTION.includes(cbCurrentVeh)) { prix = prixVeh[cbCurrentVeh]; }
  else if(!_zoneFixe && cbMinPartenaire(_socMin, cbCurrentVeh) > 0 && prixVeh[cbCurrentVeh] > 0) { prix = prixVeh[cbCurrentVeh]; }   // tarif au km avec le minimum du partenaire pour cette gamme
  // Prix minimum de la gamme (19/12/2026) : le prix retenu ne descend jamais sous le minimum, quelle que soit sa source.
  if(!_gcC) prix = (prixVeh[cbCurrentVeh] > 0) ? prixVeh[cbCurrentVeh] : cbPlancher(prix, _minDe(cbCurrentVeh));

  // Afficher l'estimation
  const estWrap = document.getElementById('cb-prix-estimate');
  if(estWrap) estWrap.style.display = 'block';
  const lbl = document.getElementById('cb-prix-label');
  if(lbl && !_gcC) lbl.textContent = fmt(prix);
  // Sécuriser distKm/dureeMin : s'ils sont undefined/null, un .toFixed() planterait
  // et empêcherait TOUT l'affichage du prix (c'était la cause du prix invisible).
  const dk = (typeof distKm === 'number' && !isNaN(distKm)) ? distKm : 0;
  const dm = (typeof dureeMin === 'number' && !isNaN(dureeMin)) ? dureeMin : 0;
  const det = document.getElementById('cb-prix-detail');
  if(det && !_gcC) det.textContent = zoneName ? `Zone fixe · Prix garanti` : (dk ? `Hors zone · ${dk.toFixed(1)} km` : `Prix estimé`);
  const distLbl = document.getElementById('cb-dist-label');
  if(distLbl) distLbl.textContent = dk ? `${dk.toFixed(1)} km` : '';
  const dureeLbl = document.getElementById('cb-duree-label');
  if(dureeLbl) dureeLbl.textContent = dm ? `≈ ${dm} min` : '';
  const zoneLbl = document.getElementById('cb-zone-label');
  if(zoneLbl) zoneLbl.textContent = (zoneName && !_gcC) ? ('📍 ' + cbTrajetCourt(dep) + ' → ' + cbTrajetCourt(arr) + (zoneName === 'Tarif société' ? ' · Tarif société' : '')) : '';

  cbCurrentPrix = prix;
  // Comment ce prix a été obtenu : sert à l'étape 2, quand la date de la course change (majoration nuit / week-end).
  cbPrixInfo = { source: (isPartner && prixGrille[cbCurrentVeh]) ? 'grille' : (_zoneFixe ? 'zone' : 'km'), nuit: !!isNuit, dist: dk, dep: dep, arr: arr, zones: zones, horsZone: horsZone, soc: _socMin, part: (!isPartner && !_gcC) };
  if(_gcC) { try { if(typeof gcPrixAfficher === 'function') gcPrixAfficher(); } catch(e) {} }
}

// c40 : nom court d'une adresse pour le libellé du trajet — « Chessy, France » → Chessy ;
// « 12 Rue de Rivoli, 75001 Paris, France » → Paris ; « Gare de Lyon, Paris » → Gare de Lyon.
function cbTrajetCourt(a) {
  const parts = String(a || '').split(',').map(s => s.trim()).filter(s => s && !/^france$/i.test(s));
  if(!parts.length) return '—';
  let t = parts[0];
  if(/^\d/.test(t) && parts.length > 1) t = parts[parts.length - 1].replace(/^\d{4,5}\s*/, '') || t;
  t = t.replace(/^\d{5}\s+/, '');
  return t.length > 30 ? t.slice(0, 29) + '…' : t;
}
window.cbTrajetCourt = cbTrajetCourt;

// Numéro de la variante la plus courte (en mètres) dans une réponse d'itinéraire Google.
function cbRoutePlusCourte(res) {
  let meilleur = 0, min = Infinity;
  ((res && res.routes) || []).forEach(function(r, i){
    const m = (r.legs || []).reduce(function(t, l){ return t + ((l.distance && l.distance.value) || 0); }, 0);
    if (m > 0 && m < min) { min = m; meilleur = i; }
  });
  return meilleur;
}
window.cbRoutePlusCourte = cbRoutePlusCourte;

function cbDrawRoute(dep, arr, resDeja) {
  if(typeof google === 'undefined') return;
  if(!cbMap) {
    const mapEl = document.getElementById('cb-map');
    if(!mapEl) return;
    cbMap = new google.maps.Map(mapEl, {
      zoom:10, center:{lat:48.85,lng:2.35},
      styles:[{featureType:'all',elementType:'geometry',stylers:[{color:'#1a1d27'}]},{featureType:'road',elementType:'geometry',stylers:[{color:'#2a2d3a'}]},{featureType:'water',elementType:'geometry',stylers:[{color:'#0f1117'}]},{featureType:'all',elementType:'labels.text.fill',stylers:[{color:'#888'}]}],
      disableDefaultUI:true, zoomControl:true,
    });
    cbDirectionsRenderer = new google.maps.DirectionsRenderer({suppressMarkers:false,polylineOptions:{strokeColor:'#c8a96e',strokeWeight:4}});
    cbDirectionsRenderer.setMap(cbMap);
  }
  const ds = new google.maps.DirectionsService();
  // Trajet le plus COURT (16/12/2026, demande de Mustafa) : par défaut Google trace le trajet le
  // plus rapide du moment, qui peut faire un grand détour. On demande les variantes et on affiche
  // celle qui a le moins de kilomètres.
  const tracer = function(res,status){
    if(status!=='OK') return;
    cbDirectionsRenderer.setDirections(res);
    try { cbDirectionsRenderer.setRouteIndex(cbRoutePlusCourte(res)); } catch(e) {}
  };
  // L'itinéraire a déjà été demandé pour le prix (trajet le plus court) : on le réutilise.
  if(resDeja) { tracer(resDeja, 'OK'); return; }
  ds.route({origin:dep, destination:arr, travelMode:google.maps.TravelMode.DRIVING, provideRouteAlternatives:true}, tracer);
}

// ── Gammes et délais dans la fenêtre de réservation client (16/12/2026) ──
// Cartes : Éco, Berline, Van, Sprinter, Classe S, Limousine. Berline, Van et Sprinter sont toujours là ;
// Éco, Classe S et Limousine n'apparaissent que si un prix existe pour le trajet saisi.
const CB_GAMMES = ['eco','berline','van','sprinter','classes','limousine'];
const CB_GAMMES_OPTION = ['eco','classes','limousine'];
// La gamme Éco est proposée : à tout client particulier ; à un partenaire seulement si l'admin l'a activée
// pour sa société (grille tarifaire → « Gamme ÉCO proposée à ce partenaire ») ; au client d'un gérant toujours
// (c17, 16/12/2026 : les gammes valent aussi pour les gérants et leurs clients — sans prix affiché).
function cbEcoAutorisee() {
  try {
    if(!SESSION || SESSION.role !== 'client' || SESSION.isSecurite) return false;
    if(SESSION.isGClient) return true;
    if(typeof cbEstParticulier === 'function' && cbEstParticulier()) return true;     // c33 : Éco pour tous les particuliers
    const _hasSoc = !!(SESSION.societe && String(SESSION.societe).trim());
    const isPartner = window._clientType === 'partner' || SESSION.type === 'partner' || _hasSoc;
    if(!isPartner) return true;
    const g = clientGrids[SESSION.societe || SESSION.client || ''];
    return !!(g && g._eco === true);
  } catch(e) { return false; }
}
window.cbEcoAutorisee = cbEcoAutorisee;
// Classe S et Limousine : proposées aux clients particuliers et aux partenaires dès qu'un prix existe ; aux
// clients des gérants toujours (c17).
function cbGammeAutorisee(v) {
  if(v === 'eco') return cbEcoAutorisee();
  try { return !!(SESSION && SESSION.role === 'client' && !SESSION.isSecurite); } catch(e) { return false; }
}
window.cbGammeAutorisee = cbGammeAutorisee;
function cbNomGamme(v) { return ({ eco:'La gamme Éco', classes:'La Classe S', limousine:'La limousine' })[v] || ('Une ' + v); }
function cbGammesAfficher(dispo) {
  let rang = null, n = 0;
  CB_GAMMES.forEach(v => {
    const el = document.getElementById('veh-' + v); if(!el) return;
    if(CB_GAMMES_OPTION.includes(v)) el.style.display = (dispo && dispo[v]) ? '' : 'none';
    if(el.style.display !== 'none') n++;
    rang = rang || el.parentElement;
  });
  if(rang) { rang.classList.toggle('cb-vehs4', n === 4); rang.classList.toggle('cb-vehsN', n > 4); }
}
// Note sous les cartes : « Sprinter : à réserver au moins 48 h à l'avance. »
function cbDelaiNote() {
  const n = document.getElementById('cb-delai-note'); if(!n) return;
  const h = resaDelaiH(cbCurrentVeh);
  if(!h) { n.style.display = 'none'; return; }
  const t = document.getElementById('cb-delai-note-txt');
  if(t) t.textContent = (RESA_GAMMES_NOM[cbCurrentVeh] || cbCurrentVeh) + ' : à réserver au moins ' + resaDelaiTexte(h) + ' à l\'avance.';
  n.style.display = 'block';
}
function cbMarquerVeh() {
  CB_GAMMES.forEach(v=>{
    const el = document.getElementById(`veh-${v}`);
    if(el) {
      const isActive = v===cbCurrentVeh;
      el.style.background = isActive ? 'var(--gold-dim)' : 'var(--card2)';
      el.style.borderColor = isActive ? 'var(--gold)' : 'transparent';
    }
  });
  cbDelaiNote();
}

window.cbSelectVeh = async function(veh) {
  cbCurrentVeh = veh;
  document.getElementById('cb-veh').value = veh;
  cbMarquerVeh();
  // Vérifier la capacité (berline limitée) et avertir le client si dépassement
  checkVehCapacityClient();
  // Recalculer le prix pour ce véhicule
  await cbEstimatePrix();
};

// Capacités maximales par type de véhicule (côté client)
const VEH_CAPACITY = { berline: 4, eco: 3, van: 8, sprinter: 19, bus: 60, classes: 3, limousine: 8 };

// Vérifie que le nombre de passagers est compatible avec le véhicule choisi.
// Pour un CLIENT : au-delà de la capacité berline, on bloque et on suggère un
// véhicule plus grand. (Admin/dispatch ne passent pas par ici.)
function checkVehCapacityClient() {
  const pax = parseInt(document.getElementById('cb-pax')?.value) || 1;
  const veh = cbCurrentVeh;
  const cap = VEH_CAPACITY[veh] || 99;
  const warnEl = document.getElementById('cb-capacity-warn');
  if(pax > cap) {
    if(warnEl) {
      warnEl.style.display = 'block';
      warnEl.textContent = CB_GAMMES_OPTION.includes(veh)
        ? `⚠️ ${cbNomGamme(veh)} accueille ${cap} passagers maximum. Pour ${pax} passagers, choisissez un véhicule plus grand.`
        : `⚠️ Une ${veh} accueille ${cap} passagers maximum. Pour ${pax} passagers, choisissez un véhicule plus grand (Van ou Sprinter).`;
    }
    return false;
  }
  if(warnEl) warnEl.style.display = 'none';
  return true;
}

window.cbStep2 = function() {
  const _mad = window._cbMode === 'mad';     // c50 : mise à disposition
  if(_mad && !cbMadVerifier()) return;
  const dep = document.getElementById('cb-dep')?.value?.trim();
  const arr = document.getElementById('cb-arr')?.value?.trim();
  if(!dep || (!arr && !_mad)) { showToast('Veuillez saisir les adresses de départ et d\'arrivée', true); return; }
  if(!cbCurrentPrix && !(_mad && SESSION && SESSION.isGClient)) { showToast('Veuillez attendre l\'estimation du prix', true); return; }

  // Remplir le récap
  document.getElementById('cb-recap-dep').textContent = dep;
  document.getElementById('cb-recap-arr').textContent = arr;
  const fmt = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(cbCurrentPrix);
  document.getElementById('cb-recap-prix').textContent = fmt;
  document.getElementById('cb-final-prix').textContent = fmt;
  if(SESSION && SESSION.isGClient) document.getElementById('cb-recap-prix').textContent = '';     // jamais le prix MOBILEA : celui du gérant est écrit par gcPrixAfficher

  // Date par défaut
  const now = new Date();
  now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
  const nowStr = now.toISOString().slice(0,16);
  document.getElementById('cb-dt').value = nowStr;
  // Empêche le client de choisir une date/heure déjà passée (admin/dispatch n'ont pas cette limite)
  document.getElementById('cb-dt').setAttribute('min', nowStr);
  // Gamme à délai (Sprinter, Classe S, Limousine) : première date possible = maintenant + le délai réglé par
  // l'admin. +10 min de marge, le temps de finir la saisie.
  const _sprinter48 = resaDelaiH(cbCurrentVeh) > 0;
  if(_sprinter48) {
    try {
      const m = resaDateMin(cbCurrentVeh); m.setMinutes(m.getMinutes() + 10 - m.getTimezoneOffset());
      const mStr = m.toISOString().slice(0,16);
      document.getElementById('cb-dt').value = mStr;
      document.getElementById('cb-dt').setAttribute('min', mStr);
    } catch(e){}
  }

  // Type de client — un partenaire a une SOCIÉTÉ (Value Retail...) ou vient
  // du portail #partner. On ne se fie PAS seulement à SESSION.type qui peut
  // être mal renseigné ('particulier' alors que c'est un compte société).
  // c33 : un particulier inscrit a une « société » égale à son nom — ce n'est pas un compte société.
  const isParticulier = (typeof cbEstParticulier === 'function') ? cbEstParticulier() : false;
  const isPartner = !isParticulier;
  const paiementWrap = document.getElementById('cb-paiement-wrap');
  const submitLabel = document.getElementById('cb-submit-label');
  const submitBtn = document.getElementById('cb-submit-btn');

  // MODIF 1 : masquer l'option "chauffeur immédiatement" pour les partenaires.
  const immediateWrap = document.getElementById('cb-immediate')?.closest('.fld');
  if(immediateWrap) immediateWrap.style.display = isPartner ? 'none' : '';
  if(isPartner){ const cbi = document.getElementById('cb-immediate'); if(cbi) cbi.checked = false; }
  // Gamme à délai : pas de « chauffeur immédiatement »
  if(_sprinter48){ if(immediateWrap) immediateWrap.style.display = 'none'; const cbi2 = document.getElementById('cb-immediate'); if(cbi2) cbi2.checked = false; }

  // MODIF 2 : les partenaires ne paient PAS en ligne (Carte/PayPal). On ne leur
  // propose que "En compte" (facturation société) ou "Paiement à bord".
  const pmCarte = document.getElementById('cb-pm-carte');
  const pmPaypal = document.getElementById('cb-pm-paypal');
  const pmOnboard = document.getElementById('cb-pm-onboard');
  let pmCompte = document.getElementById('cb-pm-compte');
  if(isParticulier) {
    if(paiementWrap) paiementWrap.style.display = 'block';
    if(pmCarte) pmCarte.style.display = '';
    if(pmPaypal) pmPaypal.style.display = 'none'; // PayPal désactivé (pas de Client ID) — pour réactiver : remettre '' + décommenter le SDK PayPal en tête de fichier
    if(pmOnboard) pmOnboard.style.display = '';
    if(pmCompte) pmCompte.style.display = 'none';
    // Le mode choisi (à bord par défaut) décide du libellé du bouton ; jamais « compte société » pour un particulier.
    const _mp = document.getElementById('cb-mode-paiement');
    const _modeP = (_mp && ['carte','onboard'].includes(_mp.value)) ? _mp.value : 'onboard';
    if(typeof cbSelectPaiement === 'function') { try { cbSelectPaiement(_modeP); } catch(e){} }
  } else {
    // Partenaire : afficher le bloc paiement, mais seulement Compte + PAB.
    if(paiementWrap) paiementWrap.style.display = 'block';
    if(pmCarte) pmCarte.style.display = 'none';
    if(pmPaypal) pmPaypal.style.display = 'none';
    if(pmOnboard) pmOnboard.style.display = '';
    // Créer le bouton "En compte" s'il n'existe pas encore.
    if(!pmCompte && pmOnboard && pmOnboard.parentNode) {
      pmCompte = document.createElement('button');
      pmCompte.type = 'button';
      pmCompte.id = 'cb-pm-compte';
      pmCompte.className = 'cb-pm-btn';
      pmCompte.setAttribute('onclick', "cbSelectPaiement('compte')");
      pmCompte.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--card2);border:2px solid var(--border);border-radius:10px;color:var(--white);cursor:pointer;text-align:left';
      pmCompte.innerHTML = '<span style="display:flex;align-items:center;gap:10px"><span style="font-size:18px;width:24px;text-align:center;color:#374151"><i class="fas fa-file-invoice" aria-hidden="true"></i></span><span><span style="font-size:14px;font-weight:700;display:block">Sur le compte de la société</span><span style="font-size:11px;color:var(--muted)">Facturé à votre société</span></span></span><span class="cb-pm-check" style="font-size:16px;color:var(--gold);opacity:0">✓</span>';
      pmOnboard.parentNode.insertBefore(pmCompte, pmOnboard);
    }
    if(pmCompte) pmCompte.style.display = '';
    // Sélection par défaut : "En compte".
    if(typeof cbSelectPaiement === 'function') { try { cbSelectPaiement('compte'); } catch(e){} }
    if(submitLabel) submitLabel.textContent = 'Envoyer la demande';
    if(submitBtn) submitBtn.innerHTML = '<i class="fas fa-paper-plane" style="margin-right:6px"></i> Envoyer la demande';
  }

  window._cbImmPossible = !isPartner;
  try {
    const _pmr = document.getElementById('cb-opt-pmr');
    if(_pmr && !_pmr.dataset.delai) { _pmr.dataset.delai = '1'; _pmr.addEventListener('change', cbDelaiEtape2); }
    if(_pmr && _pmr.checked) cbDelaiEtape2();
  } catch(e){}
  document.getElementById('cb-step1').style.display = 'none';
  document.getElementById('cb-step2').style.display = 'block';
  // Majoration nuit / week-end du tarif au km : d'après la date de la course saisie ici (17/12/2026).
  try {
    const _dtm = document.getElementById('cb-dt');
    if(_dtm && !_dtm.dataset.maj) { _dtm.dataset.maj = '1'; _dtm.addEventListener('change', cbMajSelonDate); _dtm.addEventListener('input', cbMajSelonDate); }
    const _imm = document.getElementById('cb-immediate');
    if(_imm && !_imm.dataset.maj) { _imm.dataset.maj = '1'; _imm.addEventListener('change', cbMajSelonDate); }
  } catch(e){}
  cbMajSelonDate();
  try { cbMadEtape2(); } catch(e) {}     // c50
};

// c33 : délai minimum de l'étape 2 = le plus grand de la gamme choisie et, si « Fauteuil roulant (PMR) » est coché,
// du délai PMR (48 h par défaut). Date proposée et date minimum suivent ; « chauffeur immédiatement » est retiré.
function cbDelaiEtape2() {
  try {
    const dtEl = document.getElementById('cb-dt'); if(!dtEl) return;
    const pmr = !!document.getElementById('cb-opt-pmr')?.checked;
    const hVeh = resaDelaiH(cbCurrentVeh), hPmr = pmr ? resaDelaiH('pmr') : 0, h = Math.max(hVeh, hPmr);
    const m = new Date(Date.now() + h * 3600000); if(h > 0) m.setMinutes(m.getMinutes() + 10);
    m.setMinutes(m.getMinutes() - m.getTimezoneOffset());
    const mStr = m.toISOString().slice(0,16);
    dtEl.setAttribute('min', mStr);
    if(h > 0 && (!dtEl.value || dtEl.value < mStr)) dtEl.value = mStr;
    const imm = document.getElementById('cb-immediate'), immWrap = imm && imm.closest('.fld');
    if(h > 0 && imm) imm.checked = false;
    if(immWrap) immWrap.style.display = (h > 0 || !window._cbImmPossible) ? 'none' : '';
    let note = document.getElementById('cb-pmr-note');
    if(!note) {
      const pmrEl = document.getElementById('cb-opt-pmr'), zone = pmrEl && pmrEl.closest('.fld');
      if(zone) { note = document.createElement('div'); note.id = 'cb-pmr-note'; note.style.cssText = 'display:none;margin-top:8px;padding:8px 10px;background:#fffaeb;border:1px solid #fedf89;border-radius:10px;font-size:12.5px;color:#93370d;font-weight:600'; zone.appendChild(note); }
    }
    if(note) { if(pmr && hPmr > 0) { note.textContent = '♿ ' + resaMessage('pmr', true); note.style.display = 'block'; } else note.style.display = 'none'; }
    try { cbMajSelonDate(); } catch(e){}
  } catch(e){}
}
window.cbDelaiEtape2 = cbDelaiEtape2;

// ─── bloc d'origine : lignes 19683 à 19849 de app.js (version du 14/12/2026, 14 modules) ───
// ── ADMIN — Zones tarifaires ────────────────────────────────────────────────

const ZT_CH_GAMMES = ['eco','berline','van','sprinter','limousine','classes'];   // c42
window.openZoneModal = function(zone) {
  const isEdit = zone && zone._id;
  document.getElementById('zt-title').textContent = isEdit ? 'Modifier la zone' : 'Ajouter une zone tarifaire';
  document.getElementById('zt-id').value = isEdit ? zone._id : '';
  document.getElementById('zt-nom').value = zone?.nom || '';
  document.getElementById('zt-dep-keys').value = (zone?.depKeys||[]).join(', ');
  document.getElementById('zt-arr-keys').value = (zone?.arrKeys||[]).join(', ');
  { const _ze = document.getElementById('zt-eco'); if(_ze) _ze.value = zone?.eco || ''; }
  document.getElementById('zt-berline').value = zone?.berline || '';
  document.getElementById('zt-van').value = zone?.van || '';
  document.getElementById('zt-sprinter').value = zone?.sprinter || '';
  document.getElementById('zt-limousine').value = zone?.limousine || '';
  { const _zc = document.getElementById('zt-classes'); if(_zc) _zc.value = zone?.classes || ''; }
  ZT_CH_GAMMES.forEach(function(k){ const e = document.getElementById('zt-ch-' + k); if(e) e.value = (zone && zone.ch && parseFloat(zone.ch[k]) > 0) ? zone.ch[k] : ''; });   // c42
  document.getElementById('zt-bidir').value = zone?.bidir ? '1' : '0';
  document.getElementById('zt-prio').value = zone?.prio || 10;
  window._ztDefautNom = (!isEdit && zone && zone.nom) ? zone.nom : null;   // c40 : zone par défaut ouverte pour modification
  openMo('zone-tarif');
};

window.saveZoneTarif = async function() {
  const id = document.getElementById('zt-id').value;
  const nom = document.getElementById('zt-nom').value.trim();
  if(!nom) { showToast('Nom de zone obligatoire', true); return; }
  const data = {
    nom,
    depKeys: document.getElementById('zt-dep-keys').value.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean),
    arrKeys: document.getElementById('zt-arr-keys').value.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean),
    eco: parseFloat(document.getElementById('zt-eco')?.value)||0,   // 0 = gamme Éco non proposée sur cette zone
    berline: parseFloat(document.getElementById('zt-berline').value)||0,
    van: parseFloat(document.getElementById('zt-van').value)||0,
    sprinter: parseFloat(document.getElementById('zt-sprinter').value)||0,
    limousine: parseFloat(document.getElementById('zt-limousine').value)||0,
    classes: parseFloat(document.getElementById('zt-classes')?.value)||0,   // 0 = Classe S non proposée sur cette zone
    ch: (function(){ const o = {}; ZT_CH_GAMMES.forEach(function(k){ const v = parseFloat(document.getElementById('zt-ch-' + k)?.value); if(v > 0) o[k] = v; }); return Object.keys(o).length ? o : null; })(),   // c42 : prix chauffeur
    bidir: document.getElementById('zt-bidir').value === '1',
    prio: parseInt(document.getElementById('zt-prio').value)||10,
    updatedAt: new Date().toISOString(),
  };
  if(id) { await fbUpdate('zones_tarif', id, data); showToast('Zone mise à jour ✓'); }
  else {
    // c40 : aucune zone en base → les zones par défaut sont recopiées d'abord (sauf celle qu'on modifie), pour ne pas les perdre.
    let _enBase = null; try { _enBase = await fbGet('zones_tarif'); } catch(e) {}
    if(Array.isArray(_enBase) && !_enBase.length) {
      for(const z of DEFAULT_ZONES) { if(z.nom !== window._ztDefautNom) await fbPush('zones_tarif', Object.assign({}, z, { updatedAt: new Date().toISOString() })); }
    }
    await fbPush('zones_tarif', data); showToast(window._ztDefautNom ? 'Zone mise à jour ✓' : 'Zone ajoutée ✓');
  }
  window._ztDefautNom = null;
  closeMo('zone-tarif');
  renderZonesList();
};

// ══ ZONES DE GÉOFENCE (alertes d'approche) ═══════════════════════════════
window.renderGeofenceZones = function() {
  const box = document.getElementById('gz-list');
  if(!box) return;
  const zones = D.geofence_zones || [];
  if(!zones.length) {
    box.innerHTML = '<div style="padding:16px;color:var(--muted2);font-size:13px;text-align:center">Aucune zone. Ajoutez-en une pour être alerté quand un chauffeur approche.</div>';
    return;
  }
  box.innerHTML = zones.map(z => `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:8px">
    <div style="min-width:0">
      <div style="font-size:13px;font-weight:700">${z.actif===false?'⚪':'🟢'} ${E(z.nom||'Zone')}${z.client?` · <span style="color:var(--gold)">${E(z.client)}</span>`:''}</div>
      <div style="font-size:11px;color:var(--muted2);margin-top:2px">📍 ${(z.lat||0).toFixed(5)}, ${(z.lng||0).toFixed(5)} · rayon ${z.rayonKm||7} km${z.delaiMin?` · délai ${z.delaiMin} min`:''}</div>
      ${(()=>{const d=[];if(z.notifierDispatch!==false)d.push('Dispatch');if(z.notifierPartenaire&&z.client)d.push(E(z.client));const arr=(z.notifierPartenaire&&z.alerteArriveeMin)?`<div style="font-size:10px;color:var(--gold);margin-top:2px">⏱️ ${E(z.client||'client')} prévenu ~${z.alerteArriveeMin} min avant l'arrivée</div>`:'';return (d.length?`<div style="font-size:10px;color:var(--gold);margin-top:3px">🔔 Alerte : ${d.join(' + ')}</div>`:`<div style="font-size:10px;color:var(--muted2);margin-top:3px">🔕 Aucun destinataire</div>`)+arr;})()}
    </div>
    <div style="display:flex;gap:6px;flex-shrink:0">
      <button onclick="openGeofenceZone('${z._id}')" style="padding:6px 10px;background:rgba(200,169,110,0.12);border:1px solid rgba(200,169,110,0.4);border-radius:6px;color:#c8a96e;font-size:11px;font-weight:600;cursor:pointer">Modifier</button>
      <button onclick="deleteGeofenceZone('${z._id}')" style="padding:6px 10px;background:rgba(231,76,60,0.12);border:1px solid rgba(231,76,60,0.4);border-radius:6px;color:#e74c3c;font-size:11px;font-weight:600;cursor:pointer">Suppr</button>
    </div>
  </div>`).join('');
};

window.openGeofenceZone = function(id) {
  const z = id ? (D.geofence_zones||[]).find(x=>x._id===id) : null;
  document.getElementById('gz-edit-id').value = id||'';
  document.getElementById('gz-nom').value = z ? (z.nom||'') : '';
  document.getElementById('gz-lat').value = z ? (z.lat||'') : '';
  document.getElementById('gz-lng').value = z ? (z.lng||'') : '';
  document.getElementById('gz-rayon').value = z ? (z.rayonKm||7) : 7;
  document.getElementById('gz-delai').value = z ? (z.delaiMin||'') : '';
  document.getElementById('gz-client').value = z ? (z.client||'') : '';
  document.getElementById('gz-actif').checked = z ? (z.actif !== false) : true;
  var _nd=document.getElementById('gz-notif-dispatch'); if(_nd) _nd.checked = z ? (z.notifierDispatch !== false) : true;
  var _np=document.getElementById('gz-notif-partenaire'); if(_np) _np.checked = z ? (z.notifierPartenaire === true) : false;
  var _npn=document.getElementById('gz-notif-part-nom'); if(_npn) _npn.textContent = z && z.client ? ('('+z.client+')') : '';
  var _am=document.getElementById('gz-arrivee-min'); if(_am) _am.value = z && z.alerteArriveeMin ? z.alerteArriveeMin : '';
  document.getElementById('gz-modal-title').textContent = id ? 'Modifier la zone' : 'Nouvelle zone';
  openMo('geofence-zone');
};

window.saveGeofenceZone = async function() {
  const id = document.getElementById('gz-edit-id').value;
  const nom = document.getElementById('gz-nom').value.trim();
  const lat = parseFloat(document.getElementById('gz-lat').value);
  const lng = parseFloat(document.getElementById('gz-lng').value);
  const rayonKm = parseFloat(document.getElementById('gz-rayon').value) || 7;
  const delaiMin = parseInt(document.getElementById('gz-delai').value) || null;
  const client = document.getElementById('gz-client').value.trim();
  const actif = document.getElementById('gz-actif').checked;
  const notifierDispatch = document.getElementById('gz-notif-dispatch') ? document.getElementById('gz-notif-dispatch').checked : true;
  const notifierPartenaire = document.getElementById('gz-notif-partenaire') ? document.getElementById('gz-notif-partenaire').checked : false;
  const alerteArriveeMin = parseInt(document.getElementById('gz-arrivee-min') ? document.getElementById('gz-arrivee-min').value : '') || null;
  if(!nom) { showToast('Nom de zone requis', true); return; }
  if(isNaN(lat) || isNaN(lng)) { showToast('Coordonnées (lat, lng) requises', true); return; }
  if(notifierPartenaire && !client) { showToast('Renseignez le « Client associé » pour l\'alerter', true); return; }
  const data = { nom, lat, lng, rayonKm, delaiMin, client: client||null, actif, notifierDispatch, notifierPartenaire, alerteArriveeMin, updatedAt: new Date().toISOString() };
  if(id) { await fbUpdate('geofence_zones', id, data); showToast('Zone mise à jour ✓'); }
  else { await fbPush('geofence_zones', data); showToast('Zone ajoutée ✓'); }
  closeMo('geofence-zone');
  try { D.geofence_zones = await fbGet('geofence_zones') || []; } catch(e){}
  renderGeofenceZones();
};

window.deleteGeofenceZone = function(id) {
  showConfirm('Supprimer cette zone ?', '', async () => {
    await fbDelete('geofence_zones', id);
    try { D.geofence_zones = await fbGet('geofence_zones') || []; } catch(e){}
    renderGeofenceZones();
    showToast('Zone supprimée');
  });
};

// ENVOI MANUEL par l'admin/dispatch : prévenir le client d'une course de
// l'arrivée imminente du chauffeur (ex. Value Retail). Déclenché à la main
// depuis le dispatch, en un clic sur la cloche.
window.notifierClientArrivee = async function(courseId){
  if(!SESSION || (SESSION.role!=='admin' && SESSION.role!=='dispatch')){ showToast('Réservé à l\'admin / dispatch', true); return; }
  const c = (D.courses||[]).find(x => x._id === courseId); if(!c){ showToast('Course introuvable', true); return; }
  const soc = (c.client||'').trim();
  if(!soc){ showToast('Aucun client sur cette course', true); return; }
  const titre = '🚗 Arrivée imminente';
  const msg = (c.chauffeur||'Votre chauffeur') + ' arrive bientôt' + (c.arrivee ? (' à ' + c.arrivee) : '') + (c.datetime ? ' — ' + fdt(c.datetime) : '');
  try {
    await sendPushNotification(titre, msg, null, null, { key:'societe', value: soc.toLowerCase().slice(0,40) });
    showToast('🔔 ' + soc + ' prévenu de l\'arrivée');
  } catch(e){ showToast('Échec de l\'envoi', true); }
};

// ★ BROADCAST — Envoyer une notification manuelle à tous les chauffeurs.
// Réservé admin/dispatch. Ouvre une modale avec champ titre + message.
window.openBroadcastChauffeurs = function(){
  if(!SESSION || (SESSION.role!=='admin' && SESSION.role!=='dispatch')){ showToast('Réservé à l\'admin / dispatch', true); return; }
  const existing = document.getElementById('bc-ov'); if(existing) existing.remove();
  const ov = document.createElement('div');
  ov.id = 'bc-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;padding:20px;max-width:460px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.3)">
      <div style="font-size:18px;font-weight:700;margin-bottom:4px">📢 Message à tous les chauffeurs</div>
      <div style="font-size:12px;color:#666;margin-bottom:16px">Push instantanée aux chauffeurs connectés via l'app Driver</div>
      <label style="font-size:12px;font-weight:600;color:#333">Titre</label>
      <input id="bc-title" type="text" placeholder="📢 Info équipe" value="📢 Info équipe" maxlength="60" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;font-size:14px;margin:4px 0 12px;box-sizing:border-box">
      <label style="font-size:12px;font-weight:600;color:#333">Message</label>
      <textarea id="bc-msg" placeholder="Votre message aux chauffeurs..." maxlength="300" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;font-size:14px;margin:4px 0 16px;box-sizing:border-box;resize:vertical;min-height:90px;font-family:inherit"></textarea>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.getElementById('bc-ov').remove()" style="background:#eee;border:none;padding:10px 18px;border-radius:8px;font-size:14px;cursor:pointer">Annuler</button>
        <button onclick="window.sendBroadcastChauffeurs()" style="background:#0b1538;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer">Envoyer</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
  setTimeout(function(){ try{ document.getElementById('bc-msg').focus(); }catch(e){} }, 100);
};

window.sendBroadcastChauffeurs = async function(){
  if(!SESSION || (SESSION.role!=='admin' && SESSION.role!=='dispatch')){ showToast('Réservé à l\'admin / dispatch', true); return; }
  const titre = (document.getElementById('bc-title')?.value || '📢 Info équipe').trim().slice(0, 60);
  const msg = (document.getElementById('bc-msg')?.value || '').trim().slice(0, 300);
  if(!msg){ showToast('Entrez un message', true); return; }
  try {
    await sendPushNotification(titre, msg, null, null, { key:'role', value:'chauffeur' });
    try { await addLog(`📢 Broadcast chauffeurs par ${SESSION.name||SESSION.role} : « ${msg} »`); } catch(e){}
    showToast('📢 Envoyé à tous les chauffeurs ✓');
    const ov = document.getElementById('bc-ov'); if(ov) ov.remove();
  } catch(e){ showToast('Échec de l\'envoi', true); }
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// c50 (21/12/2026) — MISE À DISPOSITION (application client et dispatch)
// Demande de Mustafa : option « Mise à disposition » : 3 h minimum, 24 h maximum par jour, par heure entière ;
// plusieurs jours possibles, chacun avec sa propre date et sa propre heure de début. Chaque jour devient un transfert
// séparé (type 'mad'), reliés entre eux par « madGroupe » (madJour = 1, 2… ; madNbJours = n).
// Prix client = heures × tarif à l'heure de la gamme ; prix chauffeur = heures × tarif chauffeur à l'heure (réglés
// par l'admin : Tarifs → « Mise à disposition — tarif à l'heure », fiche config_tarif « madHeure » / « madHeureCh »).
// Partenaire avec une commission MOBILEA en % (c42) : la commission reste prioritaire pour le prix chauffeur.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
const MAD_H_MIN = 3, MAD_H_MAX = 24, MAD_JOURS_MAX = 14;
const MAD_GAMMES = ['eco','berline','van','sprinter','classes','limousine'];
window.MAD_TX = { cl:{}, ch:{} };
let _madTxLe = 0;
function madEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
function madTxNettoyer(o) {
  const r = {};
  if(o && typeof o === 'object') MAD_GAMMES.forEach(function(k){ const n = parseFloat(o[k]); if(isFinite(n) && n > 0 && n <= 1000) r[k] = Math.round(n * 100) / 100; });
  return r;
}
function madTarifsAppliquer(cfg) { if(!cfg || typeof cfg !== 'object') return; window.MAD_TX = { cl: madTxNettoyer(cfg.madHeure), ch: madTxNettoyer(cfg.madHeureCh) }; }
async function madTarifsCharger(force) {
  if(!force && Date.now() - _madTxLe < 120000) return window.MAD_TX;
  try { const hz = await fbGet('config_tarif'); if(hz && hz[0]) madTarifsAppliquer(hz[0]); _madTxLe = Date.now(); } catch(e) {}
  return window.MAD_TX;
}
function madTx(v) { return parseFloat((window.MAD_TX.cl || {})[v]) || 0; }
function madTxCh(v) { return parseFloat((window.MAD_TX.ch || {})[v]) || 0; }
function madHeures(v) { const n = Number(v); return (Number.isInteger(n) && n >= MAD_H_MIN && n <= MAD_H_MAX) ? n : 0; }
function madOptionsHeures(sel) { let s = ''; for(let h = MAD_H_MIN; h <= MAD_H_MAX; h++) s += '<option value="' + h + '"' + (h === sel ? ' selected' : '') + '>' + h + ' h</option>'; return s; }
function madJourISO(d) { const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return x.toISOString().slice(0, 10); }
function madJourSuivant(iso) { const d = new Date(String(iso || '') + 'T12:00:00'); if(isNaN(d.getTime())) return madJourISO(new Date(Date.now() + 86400000)); d.setDate(d.getDate() + 1); return madJourISO(d); }
function madDateTexte(dt) { try { return new Date(dt).toLocaleString('fr-FR', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }); } catch(e) { return dt; } }
function madEuros(n) { return new Intl.NumberFormat('fr-FR', { style:'currency', currency:'EUR', minimumFractionDigits:0, maximumFractionDigits:2 }).format(n || 0); }
function madGroupeId() { return 'mad' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
// Liste brute [{d:'AAAA-MM-JJ', t:'HH:MM', h:3}] → jours valides triés [{dt:'AAAA-MM-JJTHH:MM', h}]
function madJoursValides(brut) {
  return (brut || []).filter(function(x){ return x && /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') && /^\d{2}:\d{2}/.test(x.t || '') && madHeures(x.h); })
    .map(function(x){ return { dt: x.d + 'T' + x.t.slice(0, 5), h: madHeures(x.h) }; })
    .sort(function(a, b){ return a.dt < b.dt ? -1 : (a.dt > b.dt ? 1 : 0); });
}
// Contrôle commun client / dispatch : chaque ligne complète, pas deux fois la même heure, pas de jour qui déborde
// sur le suivant. Renvoie un message d'erreur, ou '' si tout va bien.
function madControle(brut) {
  if(!brut || !brut.length) return 'Ajoutez au moins un jour de mise à disposition.';
  if(brut.length > MAD_JOURS_MAX) return MAD_JOURS_MAX + ' jours au maximum par réservation.';
  for(let i = 0; i < brut.length; i++) {
    const x = brut[i];
    if(!x || !/^\d{4}-\d{2}-\d{2}$/.test(x.d || '') || !/^\d{2}:\d{2}/.test(x.t || '')) return 'Jour ' + (i + 1) + ' : indiquez la date et l\'heure de début.';
    if(!madHeures(x.h)) return 'Jour ' + (i + 1) + ' : durée de 3 h minimum et 24 h maximum.';
  }
  const j = madJoursValides(brut);
  for(let i = 1; i < j.length; i++) {
    if(j[i].dt === j[i - 1].dt) return 'Deux jours ont la même date et la même heure de début.';
    const fin = new Date(j[i - 1].dt).getTime() + j[i - 1].h * 3600000;
    if(fin > new Date(j[i].dt).getTime()) return 'La mise à disposition du ' + madDateTexte(j[i - 1].dt) + ' (' + j[i - 1].h + ' h) déborde sur celle du ' + madDateTexte(j[i].dt) + '.';
  }
  return '';
}
function madLigneJour(x, i, n, pref) {
  const auj = madJourISO(new Date());
  return '<div class="mad-jour">'
    + '<div class="mad-num">Jour ' + (i + 1) + '</div>'
    + '<input type="date" aria-label="Date du jour ' + (i + 1) + '"' + (pref === 'cb' ? ' min="' + auj + '"' : '') + ' value="' + madEsc(x.d) + '" onchange="' + pref + 'MadChamp(' + i + ',\'d\',this.value)">'
    + '<input type="time" aria-label="Heure de début du jour ' + (i + 1) + '" step="300" value="' + madEsc(x.t) + '" onchange="' + pref + 'MadChamp(' + i + ',\'t\',this.value)">'
    + '<select aria-label="Durée du jour ' + (i + 1) + '" onchange="' + pref + 'MadChamp(' + i + ',\'h\',this.value)">' + madOptionsHeures(x.h) + '</select>'
    + (n > 1 ? '<button type="button" class="mad-suppr" aria-label="Retirer le jour ' + (i + 1) + '" onclick="' + pref + 'MadRetirer(' + i + ')"><i class="fas fa-times" aria-hidden="true"></i></button>' : '')
    + '</div>';
}
Object.assign(window, { madTarifsAppliquer, madTarifsCharger, madTx, madTxCh, madHeures, madOptionsHeures, madJourISO, madJourSuivant,
  madDateTexte, madEuros, madGroupeId, madJoursValides, madControle, madLigneJour, madEsc, MAD_H_MIN, MAD_H_MAX, MAD_JOURS_MAX });

// ─── Application client : fenêtre « Nouvelle réservation » ───
window._cbMode = 'transfert';
window._cbMadJours = [];
function cbMadActif() { return window._cbMode === 'mad'; }
function cbMadJourDefaut() { return { d: madJourISO(new Date(Date.now() + 86400000)), t: '09:00', h: MAD_H_MIN }; }
function cbMadJours() { return madJoursValides(window._cbMadJours); }
window.cbMadActif = cbMadActif; window.cbMadJours = cbMadJours;

window.cbChoisirMode = function(mode, ouverture) {
  const mad = mode === 'mad';
  window._cbMode = mad ? 'mad' : 'transfert';
  const bT = document.getElementById('cb-mode-tr'), bM = document.getElementById('cb-mode-mad');
  if(bT) { bT.classList.toggle('on', !mad); bT.setAttribute('aria-pressed', String(!mad)); }
  if(bM) { bM.classList.toggle('on', mad); bM.setAttribute('aria-pressed', String(mad)); }
  const arr = document.getElementById('cb-arr'), dep = document.getElementById('cb-dep');
  if(arr) arr.style.display = mad ? 'none' : '';
  if(dep) dep.placeholder = mad ? 'Adresse de prise en charge' : 'Adresse de départ';
  try {
    const col = document.querySelector('#cb-adr-box > div > div');
    if(col && col.children.length >= 3) { col.children[1].style.display = mad ? 'none' : ''; col.children[2].style.display = mad ? 'none' : ''; }
  } catch(e) {}
  const map = document.getElementById('cb-map-wrap'); if(map) map.style.display = mad ? 'none' : 'flex';
  const est = document.getElementById('cb-prix-estimate'); if(est && mad) est.style.display = 'none';
  const box = document.getElementById('cb-mad'); if(box) box.style.display = mad ? 'block' : 'none';
  if(mad) {
    if(!window._cbMadJours.length) window._cbMadJours = [cbMadJourDefaut()];
    cbMadRendre(); cbMadMaj();
    return;
  }
  if(ouverture) return;     // ouverture de la fenêtre : openClientBooking remet lui-même prix et gammes à zéro
  cbCurrentPrix = 0;
  CB_GAMMES.forEach(function(v){ const el = document.getElementById('veh-' + v + '-prix'); if(el) el.textContent = '—'; });
  const gc = !!(SESSION && SESSION.isGClient);
  try { cbGammesAfficher(gc ? { eco:true, classes:true, limousine:true } : {}); } catch(e) {}
  if(!gc && CB_GAMMES_OPTION.includes(cbCurrentVeh)) { try { cbSelectVeh('berline'); } catch(e) {} }
  else { try { cbEstimatePrix(); } catch(e) {} }
};

function cbMadRendre() {
  const box = document.getElementById('cb-mad-jours'); if(!box) return;
  const j = window._cbMadJours;
  box.innerHTML = j.map(function(x, i){ return madLigneJour(x, i, j.length, 'cb'); }).join('');
  const add = document.getElementById('cb-mad-ajouter'); if(add) add.style.display = j.length >= MAD_JOURS_MAX ? 'none' : '';
}
window.cbMadChamp = function(i, k, v) {
  const x = window._cbMadJours[i]; if(!x) return;
  if(k === 'h') x.h = madHeures(parseInt(v, 10)) || MAD_H_MIN; else x[k] = String(v || '');
  cbMadMaj();
};
window.cbMadAjouter = function() {
  const j = window._cbMadJours; if(j.length >= MAD_JOURS_MAX) return;
  const der = j[j.length - 1] || cbMadJourDefaut();
  j.push({ d: madJourSuivant(der.d), t: der.t || '09:00', h: der.h || MAD_H_MIN });
  cbMadRendre(); cbMadMaj();
};
window.cbMadRetirer = function(i) {
  const j = window._cbMadJours; if(j.length <= 1) return;
  j.splice(i, 1); cbMadRendre(); cbMadMaj();
};

// Cartes véhicule : tarif à l'heure ; total = heures × tarif de la gamme choisie.
async function cbMadMaj() {
  await madTarifsCharger();
  if(!cbMadActif()) return;
  const gc = !!(SESSION && SESSION.isGClient);
  CB_GAMMES.forEach(function(v){
    const el = document.getElementById('veh-' + v + '-prix');
    if(el && !gc) { const tx = madTx(v); el.textContent = tx > 0 ? madEuros(tx) + '/h' : '—'; }
  });
  const dispo = {};
  CB_GAMMES_OPTION.forEach(function(v){ dispo[v] = cbGammeAutorisee(v) && (gc || madTx(v) > 0); });
  try { cbGammesAfficher(dispo); } catch(e) {}
  if(CB_GAMMES_OPTION.includes(cbCurrentVeh) && !dispo[cbCurrentVeh]) {
    cbCurrentVeh = 'berline'; const hv = document.getElementById('cb-veh'); if(hv) hv.value = 'berline';
    try { cbMarquerVeh(); } catch(e) {}
  }
  const jours = cbMadJours(), hTot = jours.reduce(function(s, x){ return s + x.h; }, 0), tx = madTx(cbCurrentVeh);
  cbCurrentPrix = (!gc && tx > 0) ? Math.round(hTot * tx * 100) / 100 : 0;
  const tot = document.getElementById('cb-mad-total');
  if(tot) {
    const nb = jours.length;
    let s = nb + ' jour' + (nb > 1 ? 's' : '') + ' · ' + hTot + ' h';
    if(!gc) s += tx > 0 ? ' · <strong style="color:var(--gold)">' + madEuros(cbCurrentPrix) + '</strong>' : ' · <span style="color:#b42318">tarif à l\'heure pas encore disponible pour ce véhicule</span>';
    tot.innerHTML = nb ? s : '';
  }
}
window.cbMadMaj = cbMadMaj;

// Étape 1 → 2 : tout doit être correct avant d'aller plus loin.
function cbMadVerifier() {
  const dep = (document.getElementById('cb-dep')?.value || '').trim();
  if(!dep) { showToast('Saisissez l\'adresse de prise en charge', true); return false; }
  const err = madControle(window._cbMadJours);
  if(err) { showToast(err, true); return false; }
  const now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset()); const nowS = now.toISOString().slice(0, 16);
  for(const j of cbMadJours()) {
    if(j.dt < nowS) { showToast('Le ' + madDateTexte(j.dt) + ' est déjà passé', true); return false; }
    if(resaTropTot(cbCurrentVeh, j.dt, false)) { showToast(resaMessage(cbCurrentVeh, true), true); return false; }
  }
  if(!(SESSION && SESSION.isGClient) && !(madTx(cbCurrentVeh) > 0)) { showToast('La mise à disposition n\'est pas encore disponible pour ce véhicule. Choisissez un autre véhicule ou contactez-nous.', true); return false; }
  return true;
}
window.cbMadVerifier = cbMadVerifier;

// Étape 2 : récapitulatif des jours, pas de champ date unique, pas de « chauffeur immédiatement » ; plusieurs
// jours = paiement à bord ou en compte (le paiement par carte en ligne vaut pour une seule course).
function cbMadEtape2() {
  const mad = cbMadActif();
  const dtEl = document.getElementById('cb-dt'), dtFld = dtEl && dtEl.closest('.fld');
  if(dtFld) dtFld.style.display = mad ? 'none' : '';
  let rec = document.getElementById('cb-mad-recap');
  const note = document.getElementById('cb-mad-carte-note');
  if(!mad) { if(rec) rec.style.display = 'none'; if(note) note.style.display = 'none'; return; }
  const jours = cbMadJours(), nb = jours.length, hTot = jours.reduce(function(s, x){ return s + x.h; }, 0);
  const gc = !!(SESSION && SESSION.isGClient), tx = madTx(cbCurrentVeh);
  if(dtEl && jours[0]) { dtEl.removeAttribute('min'); dtEl.value = jours[0].dt; }
  const imm = document.getElementById('cb-immediate');
  if(imm) { imm.checked = false; const w = imm.closest('.fld'); if(w) w.style.display = 'none'; }
  window._cbImmPossible = false;
  const ra = document.getElementById('cb-recap-arr');
  if(ra) ra.textContent = '⏱️ Mise à disposition · ' + nb + ' jour' + (nb > 1 ? 's' : '') + ' · ' + hTot + ' h';
  if(!rec && dtFld && dtFld.parentNode) {
    rec = document.createElement('div'); rec.id = 'cb-mad-recap'; rec.className = 'mad-recap';
    const avant = dtFld.parentNode.classList && /fg/.test(dtFld.parentNode.className) ? dtFld.parentNode : dtFld;
    avant.parentNode.insertBefore(rec, avant);
  }
  if(rec) {
    rec.style.display = 'block';
    rec.innerHTML = '<b>Vos jours de mise à disposition</b>' + jours.map(function(j, i){
      return '<div>Jour ' + (i + 1) + ' — ' + madEsc(madDateTexte(j.dt)) + ' · ' + j.h + ' h' + ((!gc && tx > 0) ? ' · ' + madEsc(madEuros(j.h * tx)) : '') + '</div>';
    }).join('');
  }
  const pmCarte = document.getElementById('cb-pm-carte');
  let n2 = note;
  if(nb > 1 && pmCarte) {
    pmCarte.style.display = 'none';
    const mp = document.getElementById('cb-mode-paiement');
    if(mp && (mp.value === 'carte' || mp.value === 'paypal')) { try { cbSelectPaiement('onboard'); } catch(e) {} }
    if(!n2 && pmCarte.parentNode) {
      n2 = document.createElement('div'); n2.id = 'cb-mad-carte-note'; n2.className = 'mad-note';
      n2.textContent = 'Plusieurs jours : paiement à bord du véhicule. Le paiement par carte en ligne est possible pour une mise à disposition d\'un seul jour.';
      pmCarte.parentNode.appendChild(n2);
    }
    if(n2) n2.style.display = (typeof cbEstParticulier === 'function' && cbEstParticulier()) ? 'block' : 'none';
  } else if(n2) n2.style.display = 'none';
}
window.cbMadEtape2 = cbMadEtape2;

// Envoi : un transfert par jour. o = { base, gclient, jours, dep, vehTarif, tok, modePaiement, enLigne, isParticulier }
async function cbMadEnvoyer(o) {
  const jours = o.jours, n = jours.length, groupe = madGroupeId(), veh = o.vehTarif || 'berline';
  const tx = madTx(veh), txCh = madTxCh(veh), _e = (typeof E === 'function') ? E : madEsc;
  let pct = null;
  if(!o.gclient && !o.isParticulier) {
    try {
      const nm = SESSION.societe || SESSION.name;
      let g = clientGrids[nm];
      if(!g) { try { await getClientGridPrice(nm, 'R', 'berline', 1); } catch(e) {} g = clientGrids[nm]; }
      pct = cbCommissionPct(g || null);
    } catch(e) { pct = null; }
  }
  const promo = window._cbPromo || null;
  const ids = []; let code = 0, prixJ1 = 0;
  for(let i = 0; i < n; i++) {
    const j = jours[i], b = Object.assign({}, o.base);
    b.type = 'mad'; b.datetime = j.dt; b.depart = String(o.dep).slice(0, 200); b.lieu = String(o.dep).slice(0, 200); b.arrivee = '';
    b.duree = j.h + 'h'; b.dureeH = j.h; b.madGroupe = groupe; b.madJour = i + 1; b.madNbJours = n;
    delete b.dropLat; delete b.dropLng; delete b.etapes; delete b.marge;
    b.notes = ('⏱️ Mise à disposition ' + j.h + ' h' + (n > 1 ? ' — jour ' + (i + 1) + '/' + n : '') + (b.notes ? '\n' + b.notes : '')).slice(0, 560);
    if(!o.gclient) {
      const brut = Math.round(j.h * tx * 100) / 100;
      let rem = 0;
      if(promo && brut > 0 && (promo.type === 'pct' || i === 0)) rem = Math.round(cbPromoDiscount(brut));
      const prix = Math.max(0, Math.round((brut - rem) * 100) / 100);
      let pch = 0;
      if(pct != null && prix > 0) pch = cbPrixApresCommission(prix, pct);
      else if(txCh > 0) pch = Math.round(j.h * txCh * 100) / 100;
      else if(prix > 0) pch = Math.round(prix * 0.7);
      b.prix = prix || null; b.prixBrut = rem > 0 ? brut : null; b.remisePromo = rem || null; b.prixChauffeur = pch || null;
      if(n > 1 && b.paiement_statut === 'en_attente') { b.paiement_statut = ''; b.mode_paiement = 'onboard'; }
      if(b.mode_paiement === 'onboard') { b.payMode = 'direct'; if(prix > 0 && pch > 0) b.marge = Math.max(0, Math.round((prix - pch) * 100) / 100); }
      try { if(typeof clJetonSuivi === 'function') b.suiviToken = clJetonSuivi(); } catch(e) {}
      if(i === 0) prixJ1 = prix;
    }
    Object.keys(b).forEach(function(k){ if(b[k] === null || b[k] === undefined) delete b[k]; });
    let r = null, d = null;
    try {
      r = await fetch(`${FB_URL}/courses.json${authParam(o.tok)}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(b) });
      if(!r.ok && !o.gclient && SESSION.isPartenaire && (r.status === 401 || r.status === 403)) {
        r = await fetch(`${FB_URL}/courses.json${authParam(o.tok)}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(Object.assign({}, b, { source:'client', viaPartenaire:true })) });
      }
      try { d = await r.json(); } catch(e) {}
    } catch(e) {}
    if(!r || !r.ok || !d || !d.name) { code = (r && r.status) || 0; break; }
    ids.push(d.name);
  }
  const qui = o.gclient ? (SESSION.socNom || 'votre transporteur') : 'MOBILEA';
  if(!ids.length) {
    showToast('❌ La demande n\'a pas pu être envoyée (code R' + code + '). Réessayez ou contactez ' + qui + '.', true);
    try { openMo('client-booking'); } catch(e) {}
    return;
  }
  try { await loadAll(); } catch(e) {}
  const incomplet = ids.length < n;
  if(incomplet) showToast('⚠️ ' + ids.length + ' jour(s) sur ' + n + ' enregistré(s) ; les autres n\'ont pas pu être envoyés (code R' + code + '). Contactez ' + qui + '.', true);
  if(o.gclient) { if(!incomplet) showToast('✓ Demande de mise à disposition envoyée à ' + qui + ' — vous serez prévenu dès qu\'un chauffeur est attribué'); return; }
  const resume = o.dep + ' — ' + ids.length + ' jour' + (ids.length > 1 ? 's' : '') + ' à partir du ' + fdt(jours[0].dt);
  const apres = async function() {
    try { await notifierStaff('🆕 Nouvelle mise à disposition', `${_e(SESSION.societe || SESSION.name)} — ${resume}`, 'https://app.mobilea-app.com/#dispatch'); } catch(e) {}
    if(!incomplet) showToast('✓ Demande de mise à disposition reçue — un dispatcher va vous attribuer un chauffeur');
  };
  if(o.enLigne && n === 1 && ids[0] && prixJ1 > 0 && typeof openStripePayment === 'function') {
    openStripePayment({ courseId: ids[0], clientName: SESSION.societe || SESSION.name || 'Client', amount: prixJ1,
      desc: 'Mise à disposition ' + jours[0].h + ' h — ' + o.dep, preferPaypal: o.modePaiement === 'paypal', onPaid: apres });
  } else {
    await apres();
  }
}
window.cbMadEnvoyer = cbMadEnvoyer;
