// MOBILEA — module « Attribution automatique de secours » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 15968 à 16372 de app.js (version du 14/12/2026, 14 modules) ───
// ── ATTRIBUTION AUTOMATIQUE DE SECOURS ──────────────────────────────────────
// Si une demande client reste sans chauffeur assigné 1 minute après sa création
// (aucune réponse de l'admin/dispatch), on l'attribue automatiquement au
// chauffeur disponible le plus proche du lieu de prise en charge.
async function checkAutoDispatchFallback(courses) {
  // DEMANDE IMMÉDIATE (19/12/2026, c33, règle de Mustafa) — réservation d'un client dont la prise en charge est dans
  // moins de 30 min, encore sans chauffeur :
  //   1. proposée d'abord aux chauffeurs PRIORITAIRES (⭐) ;
  //   2. si aucun n'accepte en 5 min, ouverte à TOUS (bascule de verifierOffresPrioritairesExpirees) ;
  //   3. si toujours personne 5 min plus tard, notification au dispatch « toujours personne ».
  // Une réservation « carte bancaire » n'est proposée qu'une fois payée. Seuls admin et dispatch font ces écritures
  // (les règles de la base ne les permettent pas aux autres comptes) : il faut une application dispatch ou admin ouverte.
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) return;
  const IMMEDIAT_MIN = 30, PRIO_MIN = 5, ALERTE_MIN = 5;
  const now = Date.now();
  const payee = c => { try { return (typeof stripeCoursePayee === 'function') ? stripeCoursePayee(c) : ['paye','payé','en_ligne'].indexOf(c.paiement_statut) >= 0; } catch(e) { return false; } };
  const aLancer = (courses || []).filter(c => {
    if(!c || c.statut !== 'nouvelle' || c.source !== 'client' || c.chauffeur || c.autoDispatchDone || c.offerCandidateIds || c.gClient) return false;
    if(c.mode_paiement === 'carte' && !payee(c)) return false;          // paiement en ligne pas encore accepté
    const t0 = c.datetime ? new Date(c.datetime).getTime() : NaN;
    if(isNaN(t0)) return false;
    const min = (t0 - now) / 60000;
    return min <= IMMEDIAT_MIN && min > -60;
  });
  for(const c of aLancer) {
    const prios = (D.chauffeurs || []).filter(ch => ch.prioritaire === true && !ch.archived && !ch.blocked);
    const lieu = `${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}`;
    const base = { chauffeur:'', offerChauffeurId:null, autoDispatchDone:true, immediatAuto:true, immediatPrio:prios.length > 0, ouverteLe:new Date(now).toISOString(), ouvertePar:'Automatique (demande immédiate)' };
    try {
      if(prios.length) {
        const maj = Object.assign({ statut:'offre_prioritaire', prioritaireExpire:new Date(now + PRIO_MIN*60000).toISOString() }, base);
        await fbUpdate('courses', c._id, maj); Object.assign(c, maj);
        await addLog(`⚡ Demande immédiate proposée aux ${prios.length} chauffeur(s) prioritaire(s) — ouverte à tous dans ${PRIO_MIN} min si personne n'accepte : ${lieu}`, c._id);
        await notifierOffreChauffeurs([c], 'prio');
      } else {
        const maj = Object.assign({ statut:'offre_ouverte', prioritaireExpire:null }, base);
        await fbUpdate('courses', c._id, maj); Object.assign(c, maj);
        await addLog(`⚡ Demande immédiate ouverte à tous les chauffeurs (aucun prioritaire) : ${lieu}`, c._id);
        await notifierOffreChauffeurs([c], 'tous');
      }
    } catch(e) {}
  }
  const sansPersonne = (courses || []).filter(c => c && c.immediatAuto && !c.alerteSansChauffeur && !c.chauffeur
    && ['offre_prioritaire','offre_ouverte'].includes(c.statut) && c.ouverteLe
    && (now - new Date(c.ouverteLe).getTime()) >= ((c.immediatPrio ? PRIO_MIN : 0) + ALERTE_MIN) * 60000);
  for(const c of sansPersonne) {
    try {
      const quand = new Date(now).toISOString();
      await fbUpdate('courses', c._id, { alerteSansChauffeur: quand }); c.alerteSansChauffeur = quand;
      const lieu = `${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}`;
      await addLog(`⚠️ Demande immédiate : toujours aucun chauffeur — ${lieu}`, c._id);
      await notifierStaff('⚠️ Toujours personne pour ce transfert', `${lieu} — ${fdt(c.datetime)} · à attribuer à la main`, 'https://app.mobilea-app.com/#dispatch');
    } catch(e) {}
  }
}


// ★ OPTI : filet de sécurité très lent (60 s). Le listener Firebase temps réel
// (startMessagesListener) gère déjà toutes les mises à jour instantanément —
// cette boucle ne sert qu'au cas où le listener aurait été interrompu.
// Avant : fbGet('messages') toutes les 15 s (téléchargement COMPLET à chaque fois).
// Maintenant : zéro fetch si le listener tourne, sinon un fetch toutes les 60 s.
function startMsgRefresh() {
  if(msgRefreshInterval) return;
  msgRefreshInterval = setInterval(async()=>{
    if(!cycleActif('msg', 120000)) return;
    // Si le listener temps réel marche, il a déjà tout à jour → zéro requête.
    // CLIENT : si ses fils ont changé (nouveau chauffeur en cours), relancer l'écoute.
    if(_messagesListenerRef && (SESSION.role === 'client' || SESSION.role === 'chauffeur') && window._msgFilsCle && msgFilsMoi() && msgFilsMoi().join('|') !== window._msgFilsCle) {   // c48 : chauffeur aussi
      try { stopMessagesListener(); startMessagesListener(); } catch(e){}
    }
    if(_messagesListenerRef) {
      const unread = (D.messages||[]).filter(msgNonLuPourMoi).length;   // c48
      const nb = document.getElementById('nb-msg');
      if(nb) nb.textContent = unread||'0';
      return;
    }
    // Fallback : listener KO → on refetch
    if(currentConv) await loadMessages(currentConv);
    const allMsgs = await fbMessagesPourMoi();
    if (Array.isArray(allMsgs) && (allMsgs.length > 0 || !D.messages || D.messages.length === 0)) {
      D.messages = allMsgs;
    }
    const unread = (D.messages||[]).filter(msgNonLuPourMoi).length;   // c48
    const nb = document.getElementById('nb-msg');
    if(nb) nb.textContent = unread||'0';
    // Badge messagerie client (dans le portail)
    if(SESSION.role === 'client') {
      const unreadClient = allMsgs.filter(m=>
        !m.read && m.from !== SESSION.uid &&
        (m.conv==='admin_support' || (m.conv||'').startsWith('dsp_') || (m.conv||'').startsWith('drv_') || (m.conv||'').startsWith('crs_'))   /* c48 */
      ).length;
      const badge = document.getElementById('cp-msg-badge');
      if(badge) {
        badge.textContent = unreadClient;
        badge.style.display = unreadClient > 0 ? 'inline' : 'none';
      }
    }
  }, 60000);

  // Écoute temps réel de SES courses (partenaire / particulier) : le serveur
  // n'envoie que les changements, au lieu de relire toute la liste.
  try { cliEcouteCourses(); } catch(e){}
  // Rafraîchir position chauffeur pour l'espace client (suivi temps réel)
  if(SESSION.role === 'client' && !window._clientGpsInterval) {
    window._clientGpsInterval = setInterval(async()=>{
      if(SESSION.role !== 'client') return;
      // Économie : rafraîchissement toutes les 15 s seulement si une course est
      // en cours aujourd'hui ; sinon toutes les 60 s (et rien si l'app est cachée).
      if(document.visibilityState === 'hidden') return;
      const _actif = (D.courses||[]).some(function(c){ return ['attribuee','acceptee','en_route','sur_place','onboard'].indexOf(c.statut) >= 0 && String(c.datetime||'').slice(0,10) <= new Date().toISOString().slice(0,10); });
      window._cliTick = (window._cliTick || 0) + 1;
      // La position du chauffeur est rafraîchie à part (carte, toutes les 15 s,
      // lecture ciblée). La LISTE des courses n'a besoin que de 60 s (30 s quand
      // un chauffeur est en route) : avant, tout l'historique était relu toutes
      // les 15 s dès qu'une course était attribuée.
      // Écoute temps réel active : seuls les CHANGEMENTS arrivent, rien à relire.
      // Relecture complète de sécurité toutes les 10 min seulement.
      if(window._cliEcouteOK && window._cliTick % 40 !== 0) return;
      if(!window._cliEcouteOK && window._cliTick % 4 !== 0) return;
      try { cliEcouteCourses(); } catch(e){}
      const _limite = 0;
      // PARTENAIRE : lecture cloisonnée par partenaireUid (un fbGet('courses')
      // global renverrait 401 et viderait la liste → "affiche puis disparaît").
      // On ne charge pas non plus la liste chauffeurs (interdite/inutile pour lui).
      if(SESSION.isGClient) {
        try {
          const courses = await fbGetCoursesGClient();
          if(Array.isArray(courses)) { D.courses = courses.sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0)); renderClientPortal(); }
        } catch(e) { /* silencieux */ }
        return;
      }
      if(SESSION.isPartenaire && SESSION.societe) {
        try {
          const courses = await fbGetCoursesPartenaire(SESSION.societe, _limite);
          if(Array.isArray(courses)) {
            D.courses = (_limite ? _fusionParId([D.courses, courses]) : courses).sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0));
            renderClientPortal();
          }
        } catch(e) { /* silencieux : on garde l'affichage courant */ }
        return;
      }
      // PARTICULIER : même principe, lecture filtrée sur SES courses
      // (createdByUid = son UID) — la lecture globale lui est refusée.
      try {
        const _cuid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid;
        const courses = await fbGetCoursesClient(_cuid, _limite);
        if(Array.isArray(courses)) D.courses = (_limite ? _fusionParId([D.courses, courses]) : courses).sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0));
        // Seulement le(s) chauffeur(s) de SES courses en cours (avant : toute la liste toutes les 15 s).
        const chauffeurs = await fbChauffeursPourClient();
        if(Array.isArray(chauffeurs) && chauffeurs.length) D.chauffeurs = chauffeurs;
        renderClientPortal();
      } catch(e) { /* silencieux : on garde l'affichage courant */ }
    }, 15000);
  }

  // DISPATCH/ADMIN — détecter nouvelles courses créées (par clients ou réservations)
  if((SESSION.role==='dispatch'||SESSION.role==='admin') && !window._dispatchWatchInterval) {
    window._lastDispatchCourseIds = null; // null = pas encore initialisé
    window._dispatchWatchInterval = setInterval(async()=>{
      if(SESSION.role!=='dispatch'&&SESSION.role!=='admin') return;
      // SECOURS UNIQUEMENT : l'écoute temps réel gère déjà expiration d'offres,
      // auto-dispatch et détection de nouvelles courses côté dispatch.
      if(window._listenerActif) return;
      if(!cycleActif('dsp', 60000)) return;
      const courses = await fbGet('courses');
      // Attribution automatique de secours — voir checkAutoDispatchFallback()
      await checkAutoDispatchFallback(courses);
      await checkExpiredOffers(courses);
      const currentIds = new Set(courses.map(c=>c._id));
      // Premier passage : on mémorise sans alerter
      if(window._lastDispatchCourseIds === null) {
        window._lastDispatchCourseIds = currentIds;
        return;
      }
      const nouvelles = courses.filter(c=>
        !window._lastDispatchCourseIds.has(c._id) &&
        !['terminee','annulee','noshow','payee'].includes(c.statut)
      );
      if(nouvelles.length > 0) {
        D.courses = courses.sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0));
        playNewCourseAlert();
        const c = nouvelles[0];
        showNewDispatchToast(c, nouvelles.length);
        if(typeof renderAgenda==='function') renderAgenda();
        if(typeof renderDispatch==='function') renderDispatch();
      }
      window._lastDispatchCourseIds = currentIds;
    }, 10000);
  }

  // CHAUFFEUR — détecter nouveaux transferts assignés + alerte sonore
  if(SESSION.role === 'chauffeur' && !window._driverWatchInterval) {
    window._lastDriverCourseIds = null; // null = pas encore initialisé
    window._driverWatchInterval = setInterval(async()=>{
      if(SESSION.role !== 'chauffeur') return;
      // SECOURS UNIQUEMENT : si l'écoute temps réel tourne, elle gère déjà tout
      // (nouvelles courses, offres urgentes). On ne fait alors qu'un battement
      // de cœur léger et on saute la lecture complète coûteuse.
      if(window._listenerActif) { chBattementCoeur(); return; }
      // En arriere-plan : un seul passage par minute au lieu de dix.
      if(!cycleActif('drv', 60000)) return;
      // Battement de cœur : on note régulièrement que l'app du chauffeur est
      // ouverte/active. Sert au "SMS intelligent" : on n'envoie le SMS que si
      // le chauffeur n'a PAS eu l'app active récemment (sinon la bannière + le
      // son suffisent, et on économise le SMS).
      // Vérifier si ce chauffeur a été archivé/désactivé par un admin → si oui,
      // on le déconnecte immédiatement (il ne doit plus recevoir de courses).
      if(SESSION.chauffeurId) {
        try {
          const _f = await fbLireNoeud('chauffeurs/' + SESSION.chauffeurId);
          const me = (_f && typeof _f === 'object') ? Object.assign({ _id:SESSION.chauffeurId }, _f) : null;
          if(me && (me.archived === true || me.forceLogout === true)) {
            clearInterval(window._driverWatchInterval); window._driverWatchInterval = null;
            chDeconnexionForcee('Votre compte a été désactivé par un administrateur.');
            return;
          }
        } catch(e){}
      }
      chBattementCoeur();

      // ── LECTURE ECONOME ───────────────────────────────────────────────
      // Cette boucle telechargeait TOUTE la base de courses toutes les 6 s :
      // 460 Ko x 600 fois par heure et par chauffeur, soit ~2 Go par journee
      // de service. Insoutenable des quelques chauffeurs connectes.
      //
      // Les verifications de SECOURS (auto-dispatch, offres expirees) ont
      // besoin de la liste complete, mais pas a chaque tick : elles ne sont
      // qu'un filet de securite quand aucun admin n'est connecte. On les
      // espace a 60 s. Entre-temps, on ne lit que MES courses via une requete
      // filtree cote serveur (index "chauffeur"), soit quelques Ko.
      const _plein = !window._lastFullFetch || (Date.now() - window._lastFullFetch) > 60000;
      let courses;
      if(_plein) {
        courses = await fbGet('courses');
        window._lastFullFetch = Date.now();
        window._cacheCoursesPleines = courses;
      } else {
        courses = await fbGetMesCourses(SESSION.name);
      }
      // Un chauffeur "En service" participe aussi à la vérification de secours —
      // ainsi le système ne dépend plus uniquement d'un admin/dispatch ouvert.
      // Uniquement sur la lecture complete : ces controles balaient TOUTES les
      // courses, une liste filtree n'aurait aucun sens ici.
      if(_plein) {
        await checkAutoDispatchFallback(courses);
        await checkExpiredOffers(courses);
      }
      // Une course urgente m'est-elle actuellement proposée ?
      // Récupérer mon chauffeurId même si la session est ancienne (champ ajouté
      // récemment) — sinon la détection d'offre ne marche pas.
      if(!SESSION.chauffeurId) { const meCh = (D.chauffeurs||[]).find(x=>(x.prenom+(x.nom?' '+x.nom:''))===SESSION.name); if(meCh) SESSION.chauffeurId = meCh._id; }
      const monOffre = courses.find(c=>c.statut==='offre_en_cours' && (c.offerChauffeurId===SESSION.chauffeurId || (getChauffeurByName(SESSION.name)?._id===c.offerChauffeurId)));
      if(monOffre) showOfferModal(monOffre);
      const myCourses = courses.filter(c=>c.chauffeur===SESSION.name && !['terminee','annulee','noshow','payee'].includes(c.statut));
      const currentIds = new Set(myCourses.map(c=>c._id));
      // Premier passage : afficher les courses existantes SANS jouer d'alerte
      // (on ne veut pas de son/notif pour des courses déjà là, mais il faut
      // quand même les afficher tout de suite au démarrage).
      if(window._lastDriverCourseIds === null) {
        window._lastDriverCourseIds = currentIds;
        window._lastDriverSig = myCourses.map(c=>c._id+':'+c.statut+':'+(c.updatedAt||'')).sort().join('|');
        D.courses = courses;
        renderMesCourses();
        return;
      }
      const nouvelles = myCourses.filter(c=>!window._lastDriverCourseIds.has(c._id));
      if(nouvelles.length > 0) {
        D.courses = courses.sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0));
        playNewCourseAlert();
        const c = nouvelles[0];
        showLocalNotification(
          nouvelles.length>1?`🚗 ${nouvelles.length} nouvelles réservations !`:'🚗 Vous avez une nouvelle réservation !',
          `${E(c.client||'')} • ${dtAlerte(c.datetime)} • ${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')}`
        );
        showNewCourseToast(c, nouvelles.length);
        D.courses = courses;
        renderMesCourses();
      } else {
        // Pas de nouvelle course, mais un statut/détail a-t-il changé ? On
        // compare une "signature" légère de mes courses. On ne redessine que
        // si ça a vraiment bougé → évite le clignotement inutile tout en
        // restant réactif aux changements (fluidité).
        const sig = myCourses.map(c=>c._id+':'+c.statut+':'+(c.updatedAt||'')).sort().join('|');
        if(window._lastDriverSig !== undefined && window._lastDriverSig !== sig) {
          D.courses = courses;
          renderMesCourses();
        }
        window._lastDriverSig = sig;
      }
      window._lastDriverCourseIds = currentIds;
    }, 6000);
  }
}

// Alerte sonore nouveau transfert
function playNewCourseAlert() {
  try {
    const AC = window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    const ctx = window._alertCtx || (window._alertCtx = new AC());
    if(ctx.state === 'suspended') { ctx.resume().catch(()=>{}); }
    // Séquence d'alerte type "3 bips montants" répétée 3 fois — plus forte et
    // impossible à rater. Volume plus élevé (0.6) qu'avant.
    const bip = (delay, freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.0001, ctx.currentTime+delay);
      gain.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime+delay+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+delay+0.18);
      osc.start(ctx.currentTime+delay);
      osc.stop(ctx.currentTime+delay+0.2);
    };
    // 3 salves de 3 bips (660→880→1100 Hz)
    [0, 0.9, 1.8].forEach(base=>{
      bip(base, 660); bip(base+0.2, 880); bip(base+0.4, 1100);
    });
    // Vibration (fonctionne sur Android ; ignorée par iOS)
    if(navigator.vibrate) { try { navigator.vibrate([300,120,300,120,300]); } catch(e){} }
  } catch(e) {}
}

// Notification système (via le Service Worker) — plus fiable qu'un simple son/toast :
// déclenche une vraie notification OS avec vibration, même si l'app est en arrière-plan.
// Contrairement au bip audio (bloqué par iOS sans interaction récente), ceci fonctionne
// dès que la permission de notification a été accordée.
function showLocalNotification(title, body) {
  try {
    if(!('Notification' in window) || Notification.permission !== 'granted') return;
    if(navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(function(reg){
        reg.showNotification(title, {
          body: body,
          icon: '/icons/chauffeur-192.png',
          badge: '/icons/chauffeur-96.png',
          vibrate: [300,100,300,100,300],
          tag: 'mobilea-course-'+Date.now(),
          requireInteraction: true
        }).catch(function(){});
      });
    }
  } catch(e) {}
}

// Notification visuelle nouvelle course pour le dispatch
function showNewDispatchToast(c, count) {
  const time = dtAlerte(c.datetime);
  const isClient = c.createdByClient;
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);z-index:700;background:linear-gradient(135deg,#7c3aed,#9333ea);color:#fff;border-radius:16px;padding:16px 20px;box-shadow:0 10px 40px rgba(124,58,237,0.5);max-width:90%;width:380px;animation:slideDown 0.4s ease';
  ov.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px">
      <div style="font-size:34px">${isClient?'🔔':'📋'}</div>
      <div style="flex:1">
        <div style="font-family:'Inter',sans-serif;font-size:16px;font-weight:800">${count>1?count+' nouvelles courses !':'Nouvelle course à dispatcher !'}</div>
        <div style="font-size:13px;opacity:0.95;margin-top:2px">${E(c.client||'')} • ${time} • ${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')}</div>
        ${isClient?`<div style="font-size:11px;opacity:0.85;margin-top:3px">👤 Commandé par ${c.createdByClient}</div>`:''}
      </div>
      <button onclick="this.closest('div[style*=fixed]').remove()" style="background:rgba(255,255,255,0.25);border:none;border-radius:50%;width:30px;height:30px;color:#fff;font-size:15px;cursor:pointer;flex-shrink:0">✕</button>
    </div>`;
  document.body.appendChild(ov);
  setTimeout(()=>{ if(ov.parentNode) ov.remove(); }, 30000);
}

// Date lisible pour les NOTIFICATIONS (hors contexte de liste) :
// une alerte qui surgit doit indiquer le jour, pas seulement l'heure.
// Rend "AUJOURD'HUI 14:30", "DEMAIN 09:00" ou "Mardi 15/08/2026 09:00".
function dtAlerte(dt) {
  if (!dt) return '';
  const d = parseLocalDT(dt);
  if (!d || isNaN(d.getTime())) return String(dt).replace('T', ' ');
  const jours = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const p = (n) => String(n).padStart(2, '0');
  const heure = p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
  const auj = new Date();
  const dem = new Date(auj); dem.setDate(dem.getDate() + 1);
  const meme = (a, b) => a.getUTCDate() === b.getDate() && a.getUTCMonth() === b.getMonth() && a.getUTCFullYear() === b.getFullYear();
  if (meme(d, auj)) return "AUJOURD'HUI " + heure;
  if (meme(d, dem)) return 'DEMAIN ' + heure;
  return jours[d.getUTCDay()] + ' ' + p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + ' ' + heure;
}

// Notification visuelle nouveau transfert
function showNewCourseToast(c, count) {
  // Date COMPLETE (jour + date + heure) : une alerte hors contexte doit
  // indiquer SI c'est pour aujourd'hui ou pour un autre jour.
  const time = dtAlerte(c.datetime);
  // Details complementaires utiles au dispatch : passager, pax, vehicule, vol.
  const extras = [];
  if (c.passager) extras.push('👤 ' + c.passager);
  else if (Array.isArray(c.passagers) && c.passagers[0]) {
    extras.push('👤 ' + ((c.passagers[0].prenom || '') + ' ' + (c.passagers[0].nom || '')).trim());
  }
  if (c.pax) extras.push('👥 ' + c.pax + ' pax');
  if (c.vehicule) extras.push('🚘 ' + c.vehicule);
  if (c.vol) extras.push('✈️ ' + c.vol);
  if (c.prix) extras.push('💶 ' + c.prix + ' €');
  const ligneExtras = extras.length ? extras.join(' • ') : '';
  // Retirer une éventuelle bannière précédente pour éviter l'empilement
  document.getElementById('new-course-banner')?.remove();
  const ov = document.createElement('div');
  ov.id = 'new-course-banner';
  ov.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:900;background:linear-gradient(135deg,#b8860b,#d4a017);color:#fff;padding:16px 18px;box-shadow:0 6px 30px rgba(184,134,11,0.6);animation:slideDownFull 0.4s ease;border-bottom:3px solid #fff3';
  ov.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;max-width:560px;margin:0 auto">
      <div style="font-size:36px;animation:pulse 1s infinite">🚗</div>
      <div style="flex:1;min-width:0">
        <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800">${count>1?count+' nouveaux transferts !':'Nouveau transfert !'}</div>
        <div style="font-size:13px;opacity:0.98;margin-top:3px;font-weight:700">${E(nomPassagerChauffeur(c))} • ${E(time)}</div>
        <div style="font-size:12.5px;opacity:0.95;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')}</div>
        ${ligneExtras ? `<div style="font-size:11.5px;opacity:0.9;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(ligneExtras)}</div>` : ''}
      </div>
      <button onclick="document.getElementById('new-course-banner').remove();gp('mescourses',null);" style="background:#fff;border:none;border-radius:10px;padding:10px 14px;color:#b8860b;font-size:13px;font-weight:800;cursor:pointer;flex-shrink:0;font-family:'Inter',sans-serif">Voir</button>
      <button onclick="document.getElementById('new-course-banner').remove()" style="background:rgba(255,255,255,0.25);border:none;border-radius:50%;width:32px;height:32px;color:#fff;font-size:16px;cursor:pointer;flex-shrink:0">✕</button>
    </div>`;
  document.body.appendChild(ov);
  // Ré-émettre le son après 3s et 6s si la bannière n'a pas été fermée (pour
  // rattraper le chauffeur qui n'a pas réagi tout de suite)
  setTimeout(()=>{ if(document.getElementById('new-course-banner')) playNewCourseAlert(); }, 3500);
  setTimeout(()=>{ if(document.getElementById('new-course-banner')) playNewCourseAlert(); }, 8000);
  // Disparition automatique après 60s (au lieu de 30s) si pas d'interaction
  setTimeout(()=>{ document.getElementById('new-course-banner')?.remove(); }, 60000);
}

