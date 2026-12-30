// MOBILEA — module « Réservation immédiate : géocodage, chauffeur le plus proche, offres, popup » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 20323 à 20336 de app.js (version du 14/12/2026, 14 modules) ───
// ── GÉOCODAGE (adresse → coordonnées GPS) via OpenStreetMap ──
async function geocodeAddress(address) {
  if(!address) return null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address+', France')}`;
    const r = await fetch(url, { headers: {'Accept-Language':'fr'} });
    const data = await r.json();
    if(data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch(e) { console.log('Géocodage échoué:', e); }
  return null;
}

// ─── bloc d'origine : lignes 20337 à 20494 de app.js (version du 14/12/2026, 14 modules) ───
// ── DISPATCH AU CHAUFFEUR LE PLUS PROCHE (réservation immédiate) ──
// c61 : trajet routier par le service public gratuit (Géoplateforme IGN). Sert aux distances d'AFFICHAGE qui
// dépendent de la position d'un chauffeur — jamais à un prix. Mémoire 3 min, positions arrondies à ~100 m.
// Rend {km, min} ou null (hors de France, panne, pas de réponse en 4 s).
var _rpMem = {};
function routePublique(oLat, oLng, dLat, dLng) {
  return new Promise(function(resolve){
    var n = function(x){ return (+x).toFixed(3); };
    if ([oLat, oLng, dLat, dLng].some(function(x){ return x == null || x === '' || isNaN(+x); })) { resolve(null); return; }
    var k = n(oLat) + ',' + n(oLng) + '>' + n(dLat) + ',' + n(dLng), m = _rpMem[k];
    if (m && m.exp > Date.now()) { resolve(m.r); return; }
    var fini = false;
    var rendre = function(r){ if (fini) return; fini = true; if (r) _rpMem[k] = { exp: Date.now() + 180000, r: r }; resolve(r); };
    var to = setTimeout(function(){ rendre(null); }, 4000);
    try {
      fetch('https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&profile=car&optimization=fastest&getSteps=false&getBbox=false&distanceUnit=meter&timeUnit=second&start=' + (+oLng) + ',' + (+oLat) + '&end=' + (+dLng) + ',' + (+dLat))
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(j){ clearTimeout(to); rendre(j && typeof j.distance === 'number' && typeof j.duration === 'number' && j.distance >= 0 && j.duration >= 0 ? { km: j.distance / 1000, min: j.duration / 60 } : null); })
        .catch(function(){ clearTimeout(to); rendre(null); });
    } catch(e) { clearTimeout(to); rendre(null); }
  });
}
window.routePublique = routePublique;
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2-lat1)*Math.PI/180;
  const dLng = (lng2-lng1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Distance + durée du TRAJET (départ → arrivée), trajet routier réel (Google)
// avec repli à vol d'oiseau (≈). Retourne {km, min, approx} ou null.
function _trajetKmMin(pLat, pLng, dLat, dLng){
  return new Promise(function(resolve){
    var ok = pLat && pLng && dLat && dLng;
    if(!ok){ resolve(null); return; }
    var sl = (typeof distanceKm==='function') ? distanceKm(pLat,pLng,dLat,dLng) : null;
    var done=false;
    var fallback=function(){ if(done)return; done=true; resolve(sl!=null ? {km:Math.round(sl*10)/10, min:Math.round(sl/30*60), approx:true} : null); };
    var to=setTimeout(fallback, 4000);
    try {
      if(window.google && google.maps && google.maps.DistanceMatrixService){
        new google.maps.DistanceMatrixService().getDistanceMatrix(
          {origins:[{lat:pLat,lng:pLng}], destinations:[{lat:dLat,lng:dLng}], travelMode:'DRIVING'},
          function(res,status){
            if(done)return; clearTimeout(to);
            try{ if(status==='OK' && res.rows[0].elements[0].status==='OK'){ var e0=res.rows[0].elements[0]; done=true; resolve({km:Math.round(e0.distance.value/100)/10, min:Math.round(e0.duration.value/60), approx:false}); return; } }catch(e){}
            fallback();
          });
      } else { clearTimeout(to); fallback(); }
    } catch(e){ clearTimeout(to); fallback(); }
  });
}

// Libellé court « 📏 X km · ~Y min » pour une course (valeurs stockées, sinon
// vol d'oiseau à partir des coordonnées). Vide si rien n'est calculable.
function trajetLabel(c){
  if(c && c.trajetKm){
    return '📏 '+String(c.trajetKm).replace('.',',')+' km'+(c.trajetMin?' · '+(c.trajetApprox?'≈ ':'~')+c.trajetMin+' min':'');
  }
  if(c && c.pickupLat && c.dropLat && typeof distanceKm==='function'){
    var km=distanceKm(parseFloat(c.pickupLat),parseFloat(c.pickupLng),parseFloat(c.dropLat),parseFloat(c.dropLng));
    if(!isNaN(km)) return '📏 ≈ '+km.toFixed(1).replace('.',',')+' km';
  }
  return '';
}

// Temps d'arrivée estimé du chauffeur via Google Maps (Distance Matrix, trajet routier réel)
function getGoogleEtaMinutes(originLat, originLng, destLat, destLng) {
  // c61 : service public gratuit d'abord ; Google seulement s'il ne répond pas (étranger, panne).
  return routePublique(originLat, originLng, destLat, destLng).then(function(r){
    return r ? Math.max(1, Math.round(r.min)) : _etaGoogleSecours(originLat, originLng, destLat, destLng);
  }).catch(function(){ return _etaGoogleSecours(originLat, originLng, destLat, destLng); });
}
function _etaGoogleSecours(originLat, originLng, destLat, destLng) {
  return new Promise((resolve) => {
    if(typeof google === 'undefined' || !google.maps || !google.maps.DistanceMatrixService) { resolve(null); return; }
    try {
      const service = new google.maps.DistanceMatrixService();
      service.getDistanceMatrix({
        origins: [{lat:originLat, lng:originLng}],
        destinations: [{lat:destLat, lng:destLng}],
        travelMode: google.maps.TravelMode.DRIVING,
      }, function(response, status) {
        try {
          if(status === 'OK' && response.rows[0].elements[0].status === 'OK') {
            resolve(Math.round(response.rows[0].elements[0].duration.value/60));
          } else resolve(null);
        } catch(e) { resolve(null); }
      });
    } catch(e) { resolve(null); }
  });
}

// Enregistre les infos du véhicule (marque/modèle/immatriculation) directement
// sur la course, pour que le CLIENT puisse les voir sans avoir accès à la liste
// globale des véhicules (qui est masquée pour lui par sécurité).
async function attachVehicleToCourse(courseId, chauffeurName) {
  if(!courseId || !chauffeurName) return;
  try {
    const [allCh, allVeh] = await Promise.all([fbGet('chauffeurs'), fbGet('vehicules')]);
    const drv = allCh.find(ch => (ch.prenom+(ch.nom?' '+ch.nom:'')) === chauffeurName);
    // Chercher le véhicule lié au chauffeur (par nom, ou véhicule par défaut du chauffeur)
    let veh = allVeh.find(v => v.chauffeur === chauffeurName);
    if(!veh && drv && drv.vehiculeId) veh = allVeh.find(v => v._id === drv.vehiculeId);
    const info = {
      vehMarque: veh?.marque || drv?.vehMarque || '',
      vehModele: veh?.modele || drv?.vehModele || '',
      vehImmat: veh?.immat || drv?.vehImmat || '',
      chauffeurTel: drv?.tel || ''
    };
    if(info.vehMarque || info.vehImmat || info.chauffeurTel) {
      await fbUpdate('courses', courseId, info);
    }
  } catch(e) { console.warn('attachVehicleToCourse:', e); }
}

window.dispatchToNearest = async function(courseId, departLat, departLng) {
  // IMPORTANT : ne pas utiliser D.courses/D.chauffeurs ici — ces caches sont
  // filtrés selon le rôle de la session en cours (un chauffeur ne voit que SES
  // propres courses/son propre profil). Si cette fonction est appelée depuis une
  // session chauffeur (ex: vérification de secours), la course non-attribuée
  // serait invisible et la fonction échouerait silencieusement. On récupère donc
  // toujours des données fraîches et complètes.
  const [allCourses, allChauffeurs] = await Promise.all([fbGet('courses'), fbGet('chauffeurs')]);
  const course = allCourses.find(c=>c._id===courseId);
  if(!course) return null;
  const veh = course.vehicule||'berline';

  // Chauffeurs disponibles avec GPS actif et véhicule compatible
  const candidats = allChauffeurs.filter(ch=>{
    if(ch.statut==='indisponible' || ch.archived) return false;
    if(docsBloque(ch)) return false;
    if(!ch.gps||!ch.gpsActive) return false;
    const chVeh = ch.vehicule||'berline';
    if(!gammeChauffeurRecoit(chVeh, veh)) return false;      // c54 : Éco → Éco · Berline → Éco + Berline · Van → Éco + Berline + Van
    // Pas de conflit
    const name = ch.prenom+(ch.nom?' '+ch.nom:'');
    return !detectConflict(name, course.datetime, courseId, allCourses, course.depart||course.lieu);
  });

  if(!candidats.length) return null;

  // Trier par distance si on a les coordonnées de départ
  if(departLat && departLng) {
    candidats.sort((a,b)=>
      distanceKm(departLat,departLng,a.gps.lat,a.gps.lng) -
      distanceKm(departLat,departLng,b.gps.lat,b.gps.lng)
    );
  }

  const nearest = candidats[0];
  const name = nearest.prenom+(nearest.nom?' '+nearest.nom:'');
  const dist = (departLat&&departLng) ? distanceKm(departLat,departLng,nearest.gps.lat,nearest.gps.lng).toFixed(1) : null;
  // Estimation Google Maps du temps d'arrivée (trajet routier réel du chauffeur vers le point de prise en charge)
  const etaMin = (departLat&&departLng) ? await getGoogleEtaMinutes(nearest.gps.lat,nearest.gps.lng,departLat,departLng) : null;

  await fbUpdate('courses', courseId, {
    chauffeur: name,
    chauffeurUid: (nearest && nearest.uid) ? nearest.uid : chauffeurUidByName(name),
    chauffeurId: (nearest && nearest._id) ? nearest._id : chauffeurIdByName(name),
    statut: 'attribuee',
    autoDispatched: true,
    etaMinutes: etaMin,
    updatedAt: new Date().toISOString()
  });
  await attachVehicleToCourse(courseId, name);
  // Envoyer le chauffeur + véhicule à LogiPax
  try {
    const fresh = (await fbGet('courses')).find(x => x._id === courseId);
    if(fresh) syncToLogipax(fresh, fresh.logipaxNumBon ? 'update' : 'insert');
  } catch(e) { console.warn('sync LogiPax dispatch immediat:', e); }
  await addLog(`Auto-dispatch immédiat : "${course.client}" → ${name}${dist?' ('+dist+' km)':''}${etaMin?' — arrivée estimée '+etaMin+' min':''}`, courseId);
  await sendPushNotification(
    '🚗 Course urgente — '+name,
    `${course.client||''} | ${course.depart||''} → ${course.arrivee||''}${dist?' | '+dist+' km de vous':''}`,
    'https://app.mobilea-app.com/',
    [nearest._id]
  );
  if(nearest.tel) await notifyDriverBySMS(nearest.tel, {...course, chauffeur:name}, 'Attribution automatique — le plus proche', nearest._id);
  return name;
};

// ─── bloc d'origine : lignes 20495 à 20743 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════
// ── CYCLE D'OFFRE SÉQUENTIELLE (réservation immédiate) ──
// Au lieu d'attribuer directement, on PROPOSE la course au chauffeur le plus
// proche, qui a 30 secondes pour Accepter ou Refuser. Sans réponse (ou en cas
// de refus), la course est proposée au chauffeur suivant le plus proche, et
// ainsi de suite en boucle (on peut même reproposer à un chauffeur qui avait
// déjà refusé, une fois tous les autres essayés) jusqu'à ce que quelqu'un
// accepte.
// ═══════════════════════════════════════════════════════════════════════
const OFFER_DURATION_MS = 60000;

// Construit la liste ordonnée (par distance) des chauffeurs candidats pour une course
async function buildOfferCandidates(course, departLat, departLng) {
  const allChauffeurs = await fbGet('chauffeurs');
  const allCourses = await fbGet('courses');
  const veh = course.vehicule||'berline';
  // Hiérarchie des véhicules : un chauffeur avec un véhicule PLUS GRAND (ou égal)
  // peut prendre une course demandant un véhicule plus petit. Ex : un Van peut
  // accepter une course Berline. L'inverse est interdit (une Berline ne peut pas
  // faire un Van, faute de place).
  const rank = { berline:1, eco:1, van:2, sprinter:3, bus:4 };
  const need = rank[veh] || 1;
  let candidats = allChauffeurs.filter(ch=>{
    if(ch.statut==='indisponible' || ch.archived) return false;
    if(docsBloque(ch)) return false;
    if(!ch.gps||!ch.gpsActive) return false;
    const chVeh = ch.vehicule||'berline';
    if(!gammeChauffeurRecoit(chVeh, veh)) return false;      // c54
    const name = ch.prenom+(ch.nom?' '+ch.nom:'');
    return !detectConflict(name, course.datetime, course._id, allCourses, course.depart||course.lieu);
  });
  if(departLat && departLng) {
    candidats.sort((a,b)=>distanceKm(departLat,departLng,a.gps.lat,a.gps.lng)-distanceKm(departLat,departLng,b.gps.lat,b.gps.lng));
  }
  return candidats.map(c=>c._id);
}

// Démarre le cycle d'offre pour une réservation immédiate
window.startOfferCycle = async function(courseId, departLat, departLng) {
  const allCourses = await fbGet('courses');
  const course = allCourses.find(c=>c._id===courseId);
  if(!course) return false;
  // Sécurité capacité : ne pas auto-dispatcher une berline surchargée. Ce cas
  // doit être géré manuellement par admin/dispatch (choix du bon véhicule).
  const cap = { berline:4, eco:3, van:8, sprinter:19, bus:60 }[course.vehicule] || 99;
  const paxC = parseInt(course.pax) || 1;
  if(paxC > cap) {
    console.warn(`Auto-dispatch bloqué : ${paxC} passagers pour une ${course.vehicule} (max ${cap}). Gestion manuelle requise.`);
    return false;
  }
  const ids = await buildOfferCandidates(course, departLat, departLng);
  if(!ids.length) return false;
  await fbUpdate('courses', courseId, {
    statut: 'offre_en_cours',
    offerCandidateIds: ids,
    offerIndex: 0,
    offerChauffeurId: ids[0],
    offerExpiresAt: new Date(Date.now()+OFFER_DURATION_MS).toISOString(),
    updatedAt: new Date().toISOString()
  });
  await notifyOfferToDriver(courseId, ids[0], true);
  return true;
};

// Notifie le chauffeur actuellement sollicité. Le SMS n'est envoyé qu'une seule
// fois par chauffeur (pour éviter tout spam) : on mémorise les ids déjà
// SMS-és sur la course. La notification push, elle, part à chaque proposition.
async function notifyOfferToDriver(courseId, chauffeurId, sendSms) {
  const [allCourses, allChauffeurs] = await Promise.all([fbGet('courses'), fbGet('chauffeurs')]);
  const course = allCourses.find(c=>c._id===courseId);
  const drv = allChauffeurs.find(c=>c._id===chauffeurId);
  if(!course || !drv) return;
  // ★ Si c'est un gérant qui propose, on mentionne son nom dans le titre
  // pour que le chauffeur identifie l'expéditeur.
  let titrePush = '🚨 Course urgente à confirmer !';
  if (course.creePar === 'gerant') {
    const nomGer = (course.donneurOrdre && course.donneurOrdre.nom) || course.createdBy || '';
    if (nomGer) titrePush = `🚨 ${nomGer} propose une course urgente`;
  }
  await sendPushNotification(
    titrePush,
    `${course.client||''} | ${course.depart||course.lieu||''} → ${course.arrivee||course.duree||''} — Répondez sous 60s`,
    'https://app.mobilea-app.com/',
    [chauffeurId]
  );
  // SMS Twilio : uniquement pour les offres créées par admin/dispatch.
  // Les gérants qui proposent à leur propre réseau n'envoient PAS de SMS auto
  // (économies, et ils peuvent contacter directement si besoin).
  if (course.creePar === 'gerant') return;

  // SMS : uniquement si demandé ET si ce chauffeur n'en a pas déjà reçu un pour
  // cette course (anti-spam).
  const alreadySmsed = course.offerSmsedIds || [];
  if(sendSms && drv.tel && !alreadySmsed.includes(chauffeurId)) {
    try { await sendTwilioSMS(drv.tel, buildOfferSMS(course, drv), true); } catch(e){}
    await fbUpdate('courses', courseId, { offerSmsedIds: [...alreadySmsed, chauffeurId] });
  }
}

// Construit le SMS d'offre personnalisé pour le chauffeur.
function buildOfferSMS(course, drv) {
  const vehLabels = { berline:'Berline',eco:'Éco', van:'Van', sprinter:'Sprinter', bus:'Bus', limousine:'Limousine' };
  const veh = vehLabels[course.vehicule] || 'Berline';
  const heure = course.datetime ? course.datetime.slice(11,16) : '';
  // Extraire la VILLE d'une adresse (pour tenir en 1 seul segment SMS).
  const cityOf = (a) => {
    if(!a) return '';
    let s = a.trim();
    // Lieux connus reconnus directement
    const low = s.toLowerCase();
    if(low.includes('cdg')||low.includes('roissy')||low.includes('charles de gaulle')) return 'Roissy CDG';
    if(low.includes('orly')) return 'Orly';
    if(low.includes('disney')||low.includes('chessy')) return 'Disney';
    if(low.includes('beauvais')) return 'Beauvais';
    // Sinon : prendre le segment après le code postal, ou le dernier segment
    const parts = s.split(',').map(p=>p.trim()).filter(Boolean);
    let city = parts[parts.length-1] || s;
    // Retirer un code postal en tête (ex: "95700 Roissy" -> "Roissy")
    city = city.replace(/^\d{4,5}\s*/, '').trim();
    // Si vide (le dernier segment n'était qu'un code postal), essayer l'avant-dernier
    if(!city && parts.length>1) city = parts[parts.length-2].replace(/^\d{4,5}\s*/, '').trim();
    // Retirer le pays éventuel
    city = city.replace(/,?\s*(france|fr)$/i, '').trim();
    return city || s.slice(0,20);
  };
  const dep = cityOf(course.depart || course.lieu || '');
  const arr = cityOf(course.arrivee || course.duree || '');
  // Prénom du chauffeur
  const prenom = drv.prenom || (drv.nom || '').split(' ')[0] || '';
  // Prix : seulement si le chauffeur a la permission "voir les prix"
  const canSeePrice = drv.voirPrix !== false;
  const prix = course.prixChauffeur;
  const prixStr = (canSeePrice && prix != null && prix > 0) ? ` - ${Math.round(prix)} EUR` : '';

  return `Bonjour ${prenom}, course ${window.nomMarque ? window.nomMarque() : 'MOBILEA'} :\n${veh} ${heure} - ${dep} vers ${arr}${prixStr}\nRepondez sous 1 min pour accepter.`;
}

// Passe à l'offre suivante (chauffeur suivant le plus proche). S'arrête après
// un nombre maximum de propositions pour ne PAS boucler indéfiniment (et donc
// ne pas spammer de SMS). Au-delà, la course retombe en "nouvelle" pour être
// gérée manuellement par le dispatch.
const MAX_OFFER_ATTEMPTS = 6; // nb total de propositions avant abandon auto
async function advanceOffer(courseId) {
  const allCourses = await fbGet('courses');
  const course = allCourses.find(c=>c._id===courseId);
  if(!course || course.statut !== 'offre_en_cours') return;
  const ids = course.offerCandidateIds || [];
  if(!ids.length) return;
  const attempts = (course.offerAttempts||0) + 1;
  // Limite atteinte → on arrête le cycle et on repasse la course en "nouvelle"
  // (sans chauffeur) pour que le dispatch la traite à la main. Plus de SMS auto.
  if(attempts >= MAX_OFFER_ATTEMPTS) {
    // Transfert GÉRANT : pas de dispatch pour le gérer à la main → on bascule en
    // offre OUVERTE à tout le réseau (1er arrivé) au lieu de le laisser en attente.
    if(course.creePar === 'gerant'){
      await fbUpdate('courses', courseId, {
        statut: 'offre_ouverte', chauffeur:'',
        offerCandidateIds: null, offerIndex: null, offerChauffeurId: null,
        offerExpiresAt: null, offerAttempts: null, autoDispatchDone: true,
        ouverteLe: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      try { await sendPushNotification('🙋 Transfert à prendre', (course.client||'')+' — '+(course.depart||course.lieu||'')+' → '+(course.arrivee||''), null, null, { key:'role', value:'chauffeur' }); } catch(e){}
      await addLog(`⏱️ Aucun chauffeur proche n'a accepté — transfert gérant proposé à tout le réseau`);
      return;
    }
    await fbUpdate('courses', courseId, {
      statut: 'nouvelle',
      offerCandidateIds: null, offerIndex: null, offerChauffeurId: null,
      offerExpiresAt: null, offerAttempts: null, autoDispatchDone: true,
      updatedAt: new Date().toISOString()
    });
    await addLog(`⏱️ Aucun chauffeur n'a accepté après ${MAX_OFFER_ATTEMPTS} propositions — course remise en attente pour le dispatch`);
    return;
  }
  const nextIndex = ((course.offerIndex||0) + 1) % ids.length;
  const nextId = ids[nextIndex];
  await fbUpdate('courses', courseId, {
    offerIndex: nextIndex,
    offerChauffeurId: nextId,
    offerAttempts: attempts,
    offerExpiresAt: new Date(Date.now()+OFFER_DURATION_MS).toISOString(),
    updatedAt: new Date().toISOString()
  });
  await notifyOfferToDriver(courseId, nextId, true);
}

// Vérifie les offres expirées (60s écoulées sans réponse) et les fait avancer
// au chauffeur suivant. Appelée depuis les boucles de surveillance existantes
// (chauffeur en service, dispatch, admin) pour rester fiable peu importe qui
// a l'app ouverte.
async function checkExpiredOffers(courses) {
  const now = Date.now();
  const expired = courses.filter(c => c.statut==='offre_en_cours' && c.offerExpiresAt && new Date(c.offerExpiresAt).getTime() <= now);
  for(const c of expired) { await advanceOffer(c._id); }
}

// Le chauffeur accepte l'offre qui lui est proposée
window.acceptOffer = async function(courseId) {
  if(!(await docsGarde((D.chauffeurs||[]).find(x=>x._id===SESSION.chauffeurId), { moi:true }))) return;
  if(!(await vjGarde())) return;
  const allCourses = await fbGet('courses');
  const course = allCourses.find(c=>c._id===courseId);
  if(!course || course.statut !== 'offre_en_cours' || course.offerChauffeurId !== SESSION.chauffeurId) {
    showToast('Cette course n\'est plus disponible', true);
    document.getElementById('offer-modal-overlay')?.remove();
    await loadAll();
    return;
  }
  await fbUpdate('courses', courseId, {
    statut: 'attribuee',
    chauffeur: SESSION.name,
    chauffeurUid: (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : chauffeurUidByName(SESSION.name),
    chauffeurId: SESSION.chauffeurId || chauffeurIdByName(SESSION.name),
    autoDispatched: true,
    acceptedAt: new Date().toISOString(),
    offerCandidateIds: null, offerIndex: null, offerChauffeurId: null, offerExpiresAt: null,
    updatedAt: new Date().toISOString()
  });
  await addLog(`${SESSION.name} a accepté la course urgente "${course.client||courseId}"`, courseId);
  try { await notifierAcceptationTransfert(course, SESSION.name); } catch(e){}
  await attachVehicleToCourse(courseId, SESSION.name);
  // Envoyer le chauffeur + véhicule à LogiPax après acceptation
  try {
    const fresh = (await fbGet('courses')).find(x => x._id === courseId);
    if(fresh) syncToLogipax(fresh, fresh.logipaxNumBon ? 'update' : 'insert');
  } catch(e) { console.warn('sync LogiPax acceptation:', e); }
  document.getElementById('offer-modal-overlay')?.remove();
  await loadAll();
  // Redessiner tout de suite la vue chauffeur (sinon figé jusqu'au prochain poll).
  try { window._lastDriverSig = undefined; if(typeof renderMesCourses==='function') renderMesCourses(); } catch(e){}
  try { await notifierClient(course, '🚕 Chauffeur assigné', SESSION.name+' prend en charge votre course. Suivez-la en direct dans l\'app.'); } catch(e){}
  showToast('✓ Course acceptée !');
};

// Le chauffeur refuse — passe immédiatement au suivant, sans attendre les 60s
window.refuseOffer = async function(courseId) {
  await addLog(`${SESSION.name} a refusé la course urgente "${courseId}"`, courseId);
  document.getElementById('offer-modal-overlay')?.remove();
  await advanceOffer(courseId);
  await loadAll();
  showToast('Refusé — proposée au chauffeur suivant');
};

// Affiche la fenêtre plein écran "Course urgente à confirmer" avec compte à
// rebours 60s, côté chauffeur
let _offerCountdownInterval = null;
// ─── bloc d'origine : lignes 20744 à 20910 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════════════════════════════════
// RÉSERVATION CHAUFFEUR — popup d'arrivée + page plein écran d'acceptation
// ══════════════════════════════════════════════════════════════════════

// Popup bien visible quand une nouvelle réservation arrive (comme pour le
// dispatch). Le chauffeur touche « Voir la réservation » → page d'acceptation.
function showNewReservationModal(course) {
  if(!course) return;
  // Ne pas empiler : une seule popup à la fois.
  var ex = document.getElementById('newresa-overlay'); if(ex) ex.remove();
  var showPrice = (SESSION.voirPrix !== false) && course.prixChauffeur != null && parseFloat(course.prixChauffeur) > 0;
  var prixHtml = showPrice
    ? '<div style="background:rgba(184,134,11,0.15);border:1px solid #b8860b;border-radius:10px;padding:10px;margin-bottom:14px"><div style="font-size:12px;color:#d4a933">Votre rémunération</div><div style="font-size:24px;font-weight:800;color:#b8860b">'+parseFloat(course.prixChauffeur).toFixed(0)+'€</div></div>'
    : '';
  var dt = course.datetime ? (course.datetime.slice(8,10)+'/'+course.datetime.slice(5,7)+' à '+course.datetime.slice(11,16)) : '';
  var ov = document.createElement('div');
  ov.id = 'newresa-overlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,0.78);display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML =
    '<div style="background:#1a1a1a;border:2px solid #b8860b;border-radius:18px;padding:24px;max-width:430px;width:100%;text-align:center">'
    + '<div style="font-size:44px;margin-bottom:6px">🚗</div>'
    + '<div style="font-family:Inter,sans-serif;font-size:20px;font-weight:800;color:#fff;margin-bottom:12px">Nouvelle réservation !</div>'
    + '<div style="display:inline-block;background:#b8860b;color:#111;font-weight:800;font-size:13px;padding:5px 14px;border-radius:20px;margin-bottom:14px">'+vI(course.vehicule)+'</div>'
    + '<div style="font-size:15px;color:#fff;font-weight:700;margin-bottom:10px">'+E(nomPassagerChauffeur(course))+'</div>'
    + '<div style="background:#2a2a2a;border-radius:12px;padding:14px;margin-bottom:14px;text-align:left">'
    +   '<div style="font-size:12px;color:#888;margin-bottom:3px">📍 Départ</div>'
    +   '<div style="font-size:14px;color:#fff;margin-bottom:10px">'+E(course.depart||course.lieu||'—')+'</div>'
    +   '<div style="font-size:12px;color:#888;margin-bottom:3px">🏁 Arrivée</div>'
    +   '<div style="font-size:14px;color:#fff">'+E(course.arrivee||course.duree||'—')+'</div>'
    + '</div>'
    + '<div style="font-size:13px;color:#aaa;margin-bottom:12px">🕐 '+dt+' • '+((course.pax||1))+' pax</div>'
    + prixHtml
    + '<div style="display:flex;gap:10px">'
    +   '<button onclick="document.getElementById(\'newresa-overlay\').remove()" style="flex:1;background:#3a3a3a;border:none;border-radius:12px;padding:15px;color:#fff;font-weight:700;font-size:14px;cursor:pointer">Plus tard</button>'
    +   '<button onclick="(function(){document.getElementById(\'newresa-overlay\').remove();openCourseFull(\''+course._id+'\');})()" style="flex:2;background:#22c55e;border:none;border-radius:12px;padding:15px;color:#fff;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 4px 14px rgba(34,197,94,0.4)">Voir la réservation ▸</button>'
    + '</div>'
    + '</div>';
  document.body.appendChild(ov);
  try { playNewCourseAlert(); } catch(e){}
}
window.showNewReservationModal = showNewReservationModal;

// Page PLEIN ÉCRAN d'une réservation : accepter puis faire avancer le statut
// (en route → sur place → à bord → déposé → terminer), naviguer, appeler.
function openCourseFull(id) {
  var c = (D.courses||[]).find(function(x){return x._id===id;});
  if(!c){ showToast('Réservation introuvable', true); return; }
  window._courseFullOpenId = id;
  window._courseFullStatut = c.statut;
  var ex = document.getElementById('coursefull-overlay'); if(ex) ex.remove();
  var statutLbl = (typeof STATUT_LABELS!=='undefined') ? (STATUT_LABELS[c.statut]||c.statut) : c.statut;
  var body = '';
  try { body = window._buildDriverCourseCard ? window._buildDriverCourseCard(c, 0) : ''; }
  catch(e){ body = '<div style="padding:20px;color:#b00020">Erreur affichage : '+(e&&e.message)+'</div>'; }
  var ov = document.createElement('div');
  ov.id = 'coursefull-overlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999998;background:#f4f5f7;overflow-y:auto;-webkit-overflow-scrolling:touch';
  ov.innerHTML =
    '<div style="background:#111;color:#fff;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;display:flex;align-items:center;gap:12px;position:sticky;top:0;z-index:5">'
    +   '<button onclick="window._courseFullOpenId=null;var o=document.getElementById(\'coursefull-overlay\');if(o)o.remove();" style="background:rgba(255,255,255,0.15);border:none;border-radius:10px;width:44px;height:44px;color:#fff;font-size:18px;cursor:pointer;flex-shrink:0" aria-label="Fermer">✕</button>'
    +   '<div style="flex:1;min-width:0"><div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800">Réservation</div><div style="font-size:12px;color:#e8c36a;font-weight:700">'+statutLbl+'</div></div>'
    +   '<button onclick="window._courseFullOpenId=null;var o=document.getElementById(\'coursefull-overlay\');if(o)o.remove();gp(\'mescourses\',null);" style="flex-shrink:0;height:44px;background:rgba(255,255,255,0.15);border:none;border-radius:10px;padding:0 12px;color:#fff;font-family:Inter,sans-serif;font-size:13px;font-weight:700;cursor:pointer">Mes courses</button>'
    + '</div>'
    + '<div style="max-width:560px;margin:0 auto;padding:10px 10px calc(10px + env(safe-area-inset-bottom))">'
    +   body
    + '</div>';
  document.body.appendChild(ov);
  try { if(typeof majCompteursAttente==='function') majCompteursAttente(); } catch(e){}
  try { if(typeof renderMaJournee==='function') renderMaJournee(); } catch(e){}
}
window.openCourseFull = openCourseFull;


function showOfferModal(course) {
  if(document.getElementById('offer-modal-overlay')) return; // déjà affichée
  const overlay = document.createElement('div');
  overlay.id = 'offer-modal-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,0.75);display:flex;align-items:center;justify-content:center;padding:20px';
  // Type de véhicule demandé (bien visible pour le chauffeur)
  const vehLabels = { berline:'🚗 Berline',eco:'🚙 Éco', van:'🚐 Van', sprinter:'🚌 Sprinter', bus:'🚌 Bus', limousine:'🥂 Limousine' };
  const vehLabel = vehLabels[course.vehicule] || ('🚗 '+(course.vehicule||'Berline'));
  // Prix chauffeur : affiché SEULEMENT si l'admin a activé "voir les prix" pour lui
  const showPrice = SESSION.voirPrix !== false;
  const prixChauffeur = course.prixChauffeur != null ? course.prixChauffeur : null;
  const priceHtml = (showPrice && prixChauffeur != null && prixChauffeur > 0)
    ? `<div style="background:rgba(184,134,11,0.15);border:1px solid #b8860b;border-radius:10px;padding:10px;margin-bottom:14px"><div style="font-size:12px;color:#d4a933">Votre rémunération</div><div style="font-size:24px;font-weight:800;color:#b8860b">${new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(prixChauffeur)}</div></div>`
    : '';
  // Infos passagers / bagages
  const paxInfo = `${course.pax||1} pax${course.bagages?' • '+course.bagages+' bagage(s)':''}`;
  overlay.innerHTML = `
    <div style="background:#1a1a1a;border:2px solid #b8860b;border-radius:16px;padding:24px;max-width:420px;width:100%;text-align:center">
      <div style="font-size:40px;margin-bottom:8px">🚨</div>
      <div style="font-family:'Inter',sans-serif;font-size:19px;font-weight:800;color:#fff;margin-bottom:12px">Nouvelle course à confirmer !</div>
      <div style="display:inline-block;background:#b8860b;color:#111;font-weight:800;font-size:14px;padding:6px 16px;border-radius:20px;margin-bottom:14px">${vehLabel}</div>
      <div style="font-size:15px;color:#fff;font-weight:700;margin-bottom:6px">${E(nomPassagerChauffeur(course))}</div>
      <div style="background:#2a2a2a;border-radius:10px;padding:12px;margin-bottom:14px;text-align:left">
        <div style="font-size:12px;color:#888;margin-bottom:3px">📍 Départ</div>
        <div style="font-size:14px;color:#fff;margin-bottom:10px">${E(course.depart||course.lieu||'—')}</div>
        <div style="font-size:12px;color:#888;margin-bottom:3px">🏁 Arrivée</div>
        <div style="font-size:14px;color:#fff">${E(course.arrivee||course.duree||'—')}</div>
        ${trajetLabel(course)?`<div style="margin-top:8px;font-size:13px;color:#d4a933;font-weight:800">${trajetLabel(course)} (trajet)</div>`:''}
      </div>
      <div style="font-size:13px;color:#aaa;margin-bottom:6px">🕐 ${course.datetime?.slice(11,16)||''} • ${paxInfo}</div>
      <div id="offer-dist" style="font-size:13px;color:#b8860b;font-weight:800;margin-bottom:8px;min-height:16px"></div>
      ${priceHtml}
      <div id="offer-countdown" style="font-size:32px;font-weight:800;color:#b8860b;margin-bottom:16px">60s</div>
      <div style="display:flex;gap:10px">
        <button onclick="refuseOffer('${course._id}')" style="flex:1;background:#3a3a3a;border:none;border-radius:12px;padding:14px;color:#fff;font-weight:700;font-size:14px;cursor:pointer">✕ Refuser</button>
        <button onclick="acceptOffer('${course._id}')" style="flex:1;background:#22c55e;border:none;border-radius:12px;padding:14px;color:#fff;font-weight:700;font-size:14px;cursor:pointer">✓ Accepter</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  try { _fillOfferDistance(course); } catch(e){}
  if(_offerCountdownInterval) clearInterval(_offerCountdownInterval);
  _offerCountdownInterval = setInterval(()=>{
    const el = document.getElementById('offer-countdown');
    if(!el || !document.getElementById('offer-modal-overlay')) { clearInterval(_offerCountdownInterval); return; }
    const remain = Math.max(0, Math.round((new Date(course.offerExpiresAt).getTime()-Date.now())/1000));
    el.textContent = remain+'s';
    if(remain<=0) { clearInterval(_offerCountdownInterval); overlay.remove(); }
  }, 1000);
  playNewCourseAlert();
  showLocalNotification('🚨 Course urgente à confirmer !', `${nomPassagerChauffeur(course)} — Répondez sous 60s`);
}

// Remplit « X km de vous · Y min de route » dans l'offre, façon Uber.
// Essaie le trajet réel (Google Distance Matrix) ; repli sur la distance à vol
// d'oiseau + estimation si l'API n'est pas dispo.
async function _fillOfferDistance(course){
  var el = document.getElementById('offer-dist');
  if(!el) return;
  var pLat = parseFloat(course.pickupLat), pLng = parseFloat(course.pickupLng);
  if(isNaN(pLat) || isNaN(pLng)){ el.style.display='none'; return; }
  var show = function(km, mins, approx){
    var pre = approx ? '≈ ' : '';
    el.innerHTML = '🚕 '+pre+km.toFixed(1).replace('.',',')+' km de vous · '+pre+Math.max(1,Math.round(mins))+' min de route';
  };
  var withCoords = function(dLat, dLng){
    // c61 : service public gratuit (plus de calcul Google par chauffeur et par offre) ; repli à vol d'oiseau (≈).
    var approx = function(){ var km = distanceKm(dLat,dLng,pLat,pLng); show(km, km/30*60, true); };
    try { routePublique(dLat, dLng, pLat, pLng).then(function(r){ if (r) show(r.km, r.min, false); else approx(); }).catch(approx); }
    catch(e){ approx(); }
  };
  var me = (D.chauffeurs||[]).find(function(x){return (x.prenom+(x.nom?' '+x.nom:''))===SESSION.name;});
  if(me && me.gps && me.gps.lat){ withCoords(me.gps.lat, me.gps.lng); return; }
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(
      function(pos){ withCoords(pos.coords.latitude, pos.coords.longitude); },
      function(){ el.style.display='none'; },
      { enableHighAccuracy:true, timeout:5000, maximumAge:30000 });
  } else { el.style.display='none'; }
}

// ─── bloc d'origine : lignes 22546 à 22572 de app.js (version du 14/12/2026, 14 modules) ───
// ── RÉGLAGE RÉSERVATIONS IMMÉDIATES ──
window.toggleImmediateReservations = async function(enabled) {
  await fbUpdate('settings', 'global', {immediateReservations: enabled, updatedAt:new Date().toISOString()});
  updateImmediateToggleUI(enabled);
  showToast(enabled ? '✓ Réservations immédiates activées' : 'Réservations immédiates désactivées');
};

function updateImmediateToggleUI(enabled) {
  const chk = document.getElementById('set-immediate');
  const track = document.getElementById('set-immediate-track');
  const knob = document.getElementById('set-immediate-knob');
  if(chk) chk.checked = enabled;
  if(track) track.style.background = enabled ? '#22c55e' : '#ccc';
  if(knob) knob.style.left = enabled ? '25px' : '3px';
}

async function loadImmediateSetting() {
  try {
    const r = await fetch(`${FB_URL}/settings/global.json${authParam(await getAuthToken())}`);
    const s = await r.json();
    const enabled = s?.immediateReservations !== false; // par défaut activé
    window._immediateEnabled = enabled;
    updateImmediateToggleUI(enabled);
    return enabled;
  } catch(e) { window._immediateEnabled = true; return true; }
}

