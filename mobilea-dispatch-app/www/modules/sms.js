// MOBILEA — module « SMS : configuration et alerte de secours » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 24477 à 24564 de app.js (version du 14/12/2026, 14 modules) ───
// ── TWILIO SMS CONFIG ──
// ══════════════════════════════════════════════
// SMS — ENVOI VIA CLOUDFLARE WORKER (clés sécurisées côté serveur)
// Les identifiants Twilio sont stockés dans le Worker Cloudflare,
// PAS dans le code client. Ne JAMAIS mettre de clés API ici.
// ══════════════════════════════════════════════

// Message templates by client
function getSMSTemplate(clientName, chauffeurName, chauffeurTel, destination) {
  const client = (clientName||'').toUpperCase();

  // 1. PRIORITÉ : message personnalisé du client
  const clientObj = D.clients.find(c =>
    (c.nom||'').toUpperCase() === client ||
    (c.commercial||'').toUpperCase() === client ||
    client.includes((c.commercial||'###').toUpperCase()) ||
    client.includes((c.nom||'###').toUpperCase().split(' ')[0])
  );
  if(clientObj && clientObj.smsTemplate && clientObj.smsTemplate.trim()) {
    return (prenom) => clientObj.smsTemplate
      .replace(/\[prenom\]/gi, prenom||'')
      .replace(/\[chauffeur\]/gi, chauffeurName||'')
      .replace(/\[destination\]/gi, destination||'')
      .replace(/\[tel\]/gi, chauffeurTel||'');
  }

  // 2. Sinon templates par défaut
  const isLVV = client.includes('LVV') || destination.toLowerCase().includes('vall');

  if(isLVV) {
    return (prenom) => `Dear ${prenom},\nI am ${chauffeurName}, your private chauffeur for your transfer to La Vallée Village.\nI am currently waiting for you at the hotel's main entrance.\nShould you need to reach me directly, please don't hesitate to contact me: ${chauffeurTel}\nI look forward to providing you with a smooth and comfortable journey.\nWarm regards,\n${chauffeurName}`;
  }

  let dest = 'DUEMEA';
  if(client.includes('MSP')) dest = 'MSP';
  else if(client.includes('LVV')) dest = 'La Vallée Village';
  else if(client.includes('RENFORT')) dest = 'Renfort Magical';
  else if(client.includes('HOTELS DISNEY') || client.includes('HOTEL DISNEY')) dest = 'the Disney Hotel';
  else if(client.includes('DREAM CASTLE')) dest = 'Dream Castle Hotel';
  else if(client.includes('GRAND MAGIC')) dest = 'Grand Magic Hotel';
  else if(client.includes('DC_GM')) dest = 'the Hotel';
  else if(destination) dest = destination.split(',')[0];

  return (prenom) => `Hello${prenom?' '+prenom:''},\nI am ${chauffeurName}, your driver for your transfer to ${dest}.\nI am waiting for you at the transfer meeting point.\nIn case you need to reach me: ${chauffeurTel}`;
}

const TWILIO_PROXY = 'https://sms.mobilea-app.com';

// courseId (facultatif) : transfert concerné. Le service SMS s'en sert pour vérifier qu'un client
// particulier écrit bien au chauffeur de SA course (16/12/2026).
async function sendTwilioSMS(to, body, isAuto, courseId) {
  // Hors connexion : le SMS part au retour du réseau.
  if(navigator.onLine === false) { try { queueAction({ id: fbIdLocal(), type: 'appel', path: '_appel', key: 'sms', data: [to, body, isAuto, courseId || null] }); } catch(e){} return; }
  // Si l'envoi automatique de SMS est désactivé (période calme), on bloque les
  // SMS AUTOMATIQUES (alertes chauffeurs). Les SMS manuels (envoyés exprès par
  // le dispatch, ex: prévenir un passager) passent toujours.
  if(isAuto) {
    // Pour un SMS AUTOMATIQUE, on lit toujours la valeur fraîche depuis
    // Firebase : la valeur en mémoire peut être un défaut (activé) posé avant
    // que la vraie valeur (désactivé) soit chargée. On ne veut jamais envoyer
    // un SMS quand un admin a désactivé le réglage.
    let enabled = window._smsEnabled;
    try {
      const token = await getAuthToken();
      const r = await fetch(`${FB_URL}/settings/global.json${authParam(token)}`);
      const s = await r.json();
      enabled = (s?.smsEnabled !== false);
      window._smsEnabled = enabled;
    } catch(e) {
      // En cas d'échec réseau, on se fie à la valeur en mémoire si elle existe.
      if(enabled === undefined) enabled = true;
    }
    if(enabled === false) {
      console.log('SMS auto désactivé — non envoyé');
      return 'sms_disabled';
    }
  }
  try {
    // Jeton de la personne connectée : le service SMS refuse les envois anonymes.
    let _idToken = null;
    try { _idToken = (window.fbAuth && window.fbAuth.currentUser) ? await window.fbAuth.currentUser.getIdToken() : null; } catch(e){}
    const r = await fetch(TWILIO_PROXY, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify((typeof courseId === 'string' && courseId) ? {to, body, idToken: _idToken, courseId: courseId} : {to, body, idToken: _idToken})
    });
    const data = await r.json();
    return data.sid ? true : (data.message||data.error||'Erreur');
  } catch(e) {
    return e.message;
  }
}

// ─── bloc d'origine : lignes 24565 à 24840 de app.js (version du 14/12/2026, 14 modules) ───
// ── ALERTE SMS DE SECOURS POUR LES CHAUFFEURS ──────────────────────────────
// La notification push ne fonctionne pas de façon fiable dans l'app iOS
// installée (limitation WKWebView). Le SMS, lui, arrive TOUJOURS, que l'app
// soit ouverte, fermée, ou le téléphone verrouillé — donc en complément de la
// notification push/visuelle, on envoie aussi un SMS court au chauffeur dès
// qu'une course lui est assignée ou proposée, peu importe la source
// (dispatch, admin, ou attribution automatique suite à une demande client).
async function notifyDriverBySMS(chauffeurTel, course, mention, chauffeurId) {
  if(!chauffeurTel) return;
  const heure = course.datetime?.slice(11,16)||'';
  const msg = `🚗 ${window.nomMarque ? window.nomMarque() : 'MOBILEA'}${mention?' — '+mention:''}\nCourse : ${course.client||''}\n${heure} | ${course.depart||course.lieu||''} → ${course.arrivee||course.duree||''}\nOuvrez l'app pour voir les détails.`;

  // SMS INTELLIGENT : si on connaît l'id du chauffeur, on regarde s'il a été
  // actif dans l'app très récemment (battement de cœur lastSeen). Si oui, il va
  // voir la bannière + entendre le son → pas besoin de SMS tout de suite. On
  // attend ~20s puis on revérifie ; s'il est toujours inactif, on envoie le SMS.
  const SEEN_WINDOW_MS = 45000; // considéré "présent" si vu il y a moins de 45s
  const isRecentlyActive = async () => {
    if(!chauffeurId) return false;
    try {
      // Présence : fiche publique (battement toutes les 30 s) ou fiche complète.
      const [pub, full] = await Promise.all([fbLireNoeud('chauffeurs_pub/' + chauffeurId + '/vu'), fbLireNoeud('chauffeurs/' + chauffeurId + '/lastSeen')]);
      const t = Math.max(typeof pub === 'number' ? pub : 0, full ? (Date.parse(full) || 0) : 0);
      if(!t) return false;
      return (Date.now() - t) < SEEN_WINDOW_MS;
    } catch(e) { return false; }
  };

  try {
    // Pas d'id → comportement classique : SMS immédiat (on ne peut pas savoir)
    if(!chauffeurId) { await sendTwilioSMS(chauffeurTel, msg, true); return; }
    // Chauffeur déjà actif à l'instant → on temporise
    if(await isRecentlyActive()) {
      setTimeout(async () => {
        // 20s plus tard : s'il est toujours actif, il a forcément vu → pas de SMS
        if(!(await isRecentlyActive())) { try { await sendTwilioSMS(chauffeurTel, msg, true); } catch(e){} }
      }, 20000);
    } else {
      // Inactif → SMS tout de suite (filet de sécurité)
      await sendTwilioSMS(chauffeurTel, msg, true);
    }
  } catch(e) { console.log('SMS chauffeur non envoyé:', e); }
}

window.driverUpd = async function(id, statut, note) {
  const update = {updatedAt:new Date().toISOString()};
  if(statut) update.statut = statut;
  // Horodatage de CHAQUE etape : alimente le fil d'activite cote chauffeur et
  // permet au dispatch de reconstituer precisement le deroule d'une course.
  if(statut === 'acceptee') update.heureAcceptee = new Date().toISOString();
  if(statut === 'en_route') update.heureEnRoute = new Date().toISOString();
  if(statut === 'sur_place') update.heureSurPlace = new Date().toISOString();
  if(statut === 'onboard') update.heureOnboard = new Date().toISOString();
  // Horodatage de fin réel (pour le calcul des heures travaillées par le gérant)
  if(statut === 'depose') update.heureDepose = new Date().toISOString();
  if(statut === 'terminee') update.heureTerminee = new Date().toISOString();
  if(note && note.trim()) {
    const c = D.courses.find(x=>x._id===id);
    const existing = c?.notes||'';
    const ts = new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'});
    update.notes = existing ? existing+'\n'+ts+' — '+note.trim() : ts+' — '+note.trim();
  }
  // AUTO-RÉPARATION anti "Permission denied" : si la course est bien à ce
  // chauffeur (même nom) mais que chauffeurUid manque ou ne correspond pas à
  // son UID Firebase, l'écriture serait refusée par les règles. On pose donc
  // son propre UID sur la course avant de changer le statut. Cas typique :
  // course assignée (ou importée de LogiPax) avant que le chauffeur ait un UID.
  try {
    const cc = D.courses.find(x=>x._id===id);
    const monUid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || null;
    if(cc && monUid && cc.chauffeurUid !== monUid) {
      const memeChauffeur = (cc.chauffeur||'').trim() === (SESSION.name||'').trim()
        || cc.chauffeurId === SESSION.chauffeurId;
      if(memeChauffeur) update.chauffeurUid = monUid;
    }
  } catch(e){}

  const ok = await fbUpdate('courses', id, update);
  // 🌱 Km client à bord (mesurés par le téléphone) notés à part sur le transfert.
  if(statut === 'depose' || statut === 'terminee') { try { co2EnregistrerKmBord(id); } catch(e){} }
  if(statut) await addLog(`${E(SESSION.name)} → ${statut}${note?' ('+note+')':''}`, id);
  // Synchroniser le changement de statut vers LogiPax (Deloitte / Magical Shuttle)
  if(statut) {
    const c = D.courses.find(x=>x._id===id);
    if(c) { const updated = {...c, ...update}; syncToLogipax(updated, updated.logipaxNumBon ? 'update' : 'insert'); }
  }
  // ★ Notif dispatch quand le chauffeur ajoute une note sur une course
  if(note && note.trim()) {
    try {
      const _cNote = D.courses.find(x=>x._id===id);
      const _ref = _cNote ? ((_cNote.client||'') + ' | ' + fdt(_cNote.datetime) + ' | ' + (_cNote.depart||_cNote.lieu||'') + ' → ' + (_cNote.arrivee||_cNote.duree||'')) : '';
      await notifierResponsableCourse(_cNote,
        '📝 Note chauffeur — ' + (SESSION.name||''),
        '« ' + note.trim() + ' »' + (_ref ? '\n' + _ref : '')
      );
    } catch(e){ console.warn('notif note chauffeur:', e); }
  }
  if(note && note.trim()) { const el=document.getElementById('note-'+id); if(el)el.value=''; }
  if(ok) {
    // Écriture confirmée par le serveur — on peut recharger en confiance
    await loadAll();
  } else {
    // Connexion instable : la mise à jour est en file d'attente (sync automatique
    // au retour réseau). On rafraîchit UNIQUEMENT l'affichage local, sinon un
    // rechargement depuis le serveur écraserait le changement qu'on vient de faire
    // et la course resterait "coincée" à l'écran (c'était le bug).
    renderMesCourses();
  }
  showToast(statut?'Statut mis à jour ✓':'Note ajoutée ✓');

  // Si la page plein ecran de suivi est ouverte sur CETTE course et qu'on vient de
  // changer son statut, on la rafraichit SUR PLACE : le chauffeur reste dans la page
  // et voit directement le bouton de l'etape suivante (En route, Sur place…).
  if(statut && window._courseFullOpenId === id) {
    const _cc = D.courses.find(x=>x._id===id);
    if(_cc && !['terminee','annulee','noshow','payee','facturee'].includes(_cc.statut)) {
      try { openCourseFull(id); } catch(e){}
    } else {
      window._courseFullOpenId = null;
      const _o = document.getElementById('coursefull-overlay'); if(_o) _o.remove();
    }
  }

  // Si sur_place → demander si on envoie un SMS aux passagers
  if(statut === 'sur_place') {
    const c = D.courses.find(x=>x._id===id);
    if(c && c.passagers && c.passagers.length > 0) {
      askSendSMS(c);
    }
  }
};

window.askSendSMS = function(c) {
  const present = c.passagers.filter(p=>p.present!==false).length;
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:10000001;display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:18px;width:380px;max-width:100%;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <div style="padding:24px 22px;text-align:center">
        <div style="font-size:46px;margin-bottom:12px">💬</div>
        <div style="font-family:'Inter',sans-serif;font-size:18px;font-weight:800;color:#111;margin-bottom:8px">Envoyer un SMS aux passagers ?</div>
        <div style="font-size:14px;color:#777;line-height:1.4">Prévenir ${present} passager(s) que vous êtes sur place</div>
      </div>
      <div style="display:flex;gap:10px;padding:0 22px 22px">
        <button onclick="this.closest('div[style*=fixed]').remove()"
          style="flex:1;background:#f0f2f5;border:none;border-radius:12px;padding:15px;font-family:'Inter',sans-serif;font-size:15px;font-weight:700;color:#555;cursor:pointer">
          Non, pas maintenant
        </button>
        <button onclick="this.closest('div[style*=fixed]').remove();showSMSPopup(window._smsCourse)"
          style="flex:1;background:#22c55e;border:none;border-radius:12px;padding:15px;font-family:'Inter',sans-serif;font-size:15px;font-weight:700;color:#fff;cursor:pointer">
          Oui, envoyer
        </button>
      </div>
    </div>`;
  window._smsCourse = c;
  document.body.appendChild(ov);
};

window.showSMSPopup = function(c) {
  const chauffeur = D.chauffeurs.find(ch=>(ch.prenom+(ch.nom?' '+ch.nom:''))===SESSION.name);
  const chauffeurTel = chauffeur?.tel || SESSION.name;
  const tpl = getSMSTemplate(c.client, SESSION.name, chauffeurTel, c.arrivee||c.depart||'');
  const passagers = c.passagers.filter(p=>p.present!==false);

  if(!passagers.length) {
    showToast('Aucun passager présent', true);
    return;
  }

  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10000001;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)';
  ov.innerHTML = `
    <div style="background:var(--card);border:1px solid var(--border2);border-radius:var(--r);width:560px;max-width:100%;max-height:90vh;overflow:hidden;box-shadow:var(--shadow);display:flex;flex-direction:column">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
        <div style="font-family:'Inter',sans-serif;font-size:16px;font-weight:700">💬 Envoyer un message aux passagers</div>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-xs);width:30px;height:30px;color:var(--muted2);cursor:pointer">✕</button>
      </div>
      <div style="padding:16px 20px;overflow-y:auto;flex:1">
        <!-- Aperçu message - se met à jour par passager -->
        <div style="margin-bottom:10px;font-size:11px;color:var(--muted2)">Aperçu du message (personnalisé par passager) :</div>
        <div style="background:#f8f9fa;border:1px solid #e0e3e8;border-radius:10px;padding:12px;margin-bottom:14px;font-size:12px;color:#333;white-space:pre-line;line-height:1.6" id="sms-preview">${E(tpl(passagers[0]?.prenom||'[Prénom]'))}</div>
        <!-- Liste passagers avec prénom éditable -->
        <div id="sms-pax-list">
          ${passagers.map((p,i)=>{
            const prenomOk = p.prenom && !p.prenom.match(/^\d/);
            const prenomVal = prenomOk ? p.prenom : '';
            // Extraire le téléphone — soit p.tel, soit chercher dans les autres champs
            let telVal = (p.tel||'').trim();
            if(!telVal || !telVal.match(/[\d]{6,}/)) {
              // Chercher un numéro dans prenom/nom (cas données mal parsées)
              const allText = (p.prenom||'')+' '+(p.nom||'')+' '+(p.tel||'');
              const m = allText.match(/(\+?\d[\d\s\-\.]{7,16})/);
              telVal = m ? m[1].replace(/[\s\-\.]/g,'') : '';
            }
            return '<div style="padding:12px;background:#f8f9fa;border:1px solid '+((prenomVal&&telVal)?'#e0e3e8':'#fde68a')+';border-radius:10px;margin-bottom:8px">'
              +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">'
              +'<input type="checkbox" id="sms-chk-'+i+'" checked style="width:16px;height:16px;cursor:pointer;flex-shrink:0">'
              +'<div style="flex:1"><div style="font-size:13px;font-weight:700;color:#111">'+E(p.nom||p.prenom||'—')+'</div></div>'
              +'<span id="sms-status-'+i+'" style="font-size:11px;color:#aaa">En attente</span>'
              +'</div>'
              +'<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">'
              +'<div style="font-size:11px;color:#555;white-space:nowrap;width:60px">Prénom :</div>'
              +'<input type="text" id="sms-prenom-'+i+'" value="'+E(prenomVal)+'" placeholder="Prénom" '
              +'oninput="updateSMSPreview('+i+',\''+JA(c.client||'')+'\',\''+JA(SESSION.name)+'\',\''+JA(chauffeurTel)+'\',\''+JA(c.arrivee||c.depart||'')+'\')" '
              +'style="flex:1;background:#fff;border:1px solid '+(prenomVal?'#e0e3e8':'#f59e0b')+';border-radius:8px;padding:7px 10px;font-size:13px;color:#111;outline:none;font-weight:600" maxlength="200">'
              +'</div>'
              +'<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">'
              +'<div style="font-size:11px;color:#555;white-space:nowrap;width:60px">Tél :</div>'
              +'<input type="tel" id="sms-tel-'+i+'" value="'+E(telVal||'')+'" placeholder="+33612345678" '
              +'style="flex:1;background:#fff;border:1px solid '+(telVal?'#e0e3e8':'#f59e0b')+';border-radius:8px;padding:7px 10px;font-size:13px;color:#111;outline:none;font-weight:600" maxlength="20">'
              +'</div>'
              +'<div style="display:flex;gap:8px;align-items:flex-start">'
              +'<div style="font-size:11px;color:#555;white-space:nowrap;width:60px;margin-top:7px">Message :</div>'
              +'<textarea id="sms-msg-'+i+'" rows="4" '
              +'style="flex:1;background:#fffef5;border:1px solid #e0e3e8;border-radius:8px;padding:8px 10px;font-size:12px;color:#111;outline:none;resize:vertical;line-height:1.5;font-family:inherit" maxlength="2000">'+E(tpl(prenomVal))+'</textarea>'
              +'</div>'
              +((!prenomVal||!telVal)?'<div style="font-size:10px;color:#f59e0b;margin-top:5px">⚠️ Vérifier prénom, numéro et message avant envoi</div>':'')
              +'</div>';
          }).join('')}
        </div>
      </div>
      <div style="padding:14px 20px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="font-size:11px;color:var(--muted)">via Twilio SMS • ${passagers.length} passager(s)</div>
        <div style="display:flex;gap:8px">
          <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-ghost btn-sm">Annuler</button>
          <button onclick="doSendSMSFromPopup(${passagers.length},'${JA(c.client)}','${JA(c.arrivee||c.depart||'')}','${JA(SESSION.name)}','${JA(chauffeurTel)}',this.closest('div[style*=fixed]'))" class="btn btn-p btn-sm"><i class="fas fa-paper-plane"></i> Envoyer à tous</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(ov);
};

window.updateSMSPreview = function(i, client, chauffeurName, chauffeurTel, destination) {
  const prenomEl = document.getElementById('sms-prenom-'+i);
  const msgEl = document.getElementById('sms-msg-'+i);
  if(!prenomEl || !msgEl) return;
  const tpl = getSMSTemplate(client, chauffeurName, chauffeurTel, destination);
  msgEl.value = tpl(prenomEl.value.trim());
};

window.doSendSMSFromPopup = async function(count, client, destination, chauffeurName, chauffeurTel, overlay) {
  const tpl = getSMSTemplate(client, chauffeurName, chauffeurTel, destination);
  let sent = 0, failed = 0;
  for(let i=0; i<count; i++) {
    const chk = document.getElementById('sms-chk-'+i);
    const st = document.getElementById('sms-status-'+i);
    const prenomEl = document.getElementById('sms-prenom-'+i);
    if(!chk?.checked) continue;
    const prenom = (prenomEl?.value||'').trim();
    if(st) { st.textContent = '⏳ Envoi...'; st.style.color = 'var(--orange)'; }

    // Récupérer le numéro depuis le champ éditable
    const telEl = document.getElementById('sms-tel-'+i);
    let tel = (telEl?.value||'').trim().replace(/[\s\-\(\)\.]/g,'');
    if(!tel) { if(st){st.textContent='❌ Pas de numéro';st.style.color='var(--red)';}failed++;continue; }
    if(tel.startsWith('00')) tel = '+' + tel.slice(2);
    if(tel.match(/^0\d{9}$/)) tel = '+33' + tel.slice(1);
    if(!tel.startsWith('+')) tel = '+' + tel;
    if(!tel.match(/^\+\d{8,15}$/)) { if(st){st.textContent='❌ Numéro invalide';st.style.color='var(--red)';}failed++;continue; }

    // Utiliser le message édité par le chauffeur
    const msgEl = document.getElementById('sms-msg-'+i);
    const msg = (msgEl?.value||'').trim() || tpl(prenom);
    const result = await sendTwilioSMS(tel, msg);
    if(result === true) {
      sent++;
      if(st) { st.textContent = '✅ Envoyé'; st.style.color = 'var(--green)'; }
    } else {
      failed++;
      if(st) { st.textContent = '❌ Échec' + ((typeof result === 'string' && result) ? ' : ' + result.slice(0, 90) : ''); st.style.color = 'var(--red)'; }
      console.log('SMS error:', result);
    }
  }
  showToast(`${sent} SMS envoyé(s)${failed>0?' • '+failed+' échec(s)':''}`);
};

// ── PAGE « SMS CHAUFFEURS » (15/12/2026) — réservée à l'ADMIN ───────────────
// Envoi d'un SMS (Twilio) à tous les chauffeurs, à un seul, ou à une sélection.
const SMSCH = { coche: {}, filtre: '', envoi: false };
function smsChListe() {
  return (D.chauffeurs || []).filter(function(c){ return c && !c.archived && !c.externe; })
    .map(function(c){ return { id: c._id, nom: ((c.prenom || '') + ' ' + (c.nom || '')).trim() || '(sans nom)', soc: String(c.soc_nom || '').trim(), tel: smsChTel(c.tel) }; })
    .sort(function(a, b){ return a.nom.localeCompare(b.nom, 'fr'); });
}
function smsChTel(t) {
  let tel = String(t || '').trim().replace(/[\s\-\(\)\.]/g, '');
  if (!tel) return '';
  if (tel.startsWith('00')) tel = '+' + tel.slice(2);
  if (/^0\d{9}$/.test(tel)) tel = '+33' + tel.slice(1);
  if (!tel.startsWith('+')) tel = '+' + tel;
  return /^\+\d{8,15}$/.test(tel) ? tel : '';
}
function smsChVisibles() {
  const q = SMSCH.filtre.toLowerCase();
  return smsChListe().filter(function(c){ return !q || (c.nom + ' ' + c.soc).toLowerCase().indexOf(q) >= 0; });
}
window.renderSmsChauffeurs = function() {
  const root = document.getElementById('smsch-root'); if (!root) return;
  if (!SESSION || SESSION.role !== 'admin') { root.innerHTML = '<div class="t-empty"><p>Page réservée à l\'administrateur.</p></div>'; return; }
  const tous = smsChListe(), avecTel = tous.filter(function(c){ return c.tel; }).length;
  root.innerHTML = '<div class="sec"><div class="sec-h"><div class="sec-t">💬 Envoyer un SMS aux chauffeurs</div><div style="font-size:12px;color:var(--muted)">' + tous.length + ' chauffeur(s), ' + avecTel + ' avec un numéro valide</div></div>'
    + '<div style="padding:14px 16px">'
    + '<div class="fld"><label>Message</label><textarea id="smsch-msg" rows="4" maxlength="600" placeholder="Votre message…" oninput="smsChCompteur()" style="width:100%;resize:vertical"></textarea></div>'
    + '<div id="smsch-compteur" style="font-size:12px;color:var(--muted);margin:-4px 0 12px"></div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">'
    + '<input id="smsch-q" type="search" placeholder="Rechercher un chauffeur ou une société" oninput="smsChFiltrer(this.value)" style="flex:1;min-width:180px" maxlength="60">'
    + '<button type="button" class="btn btn-s btn-sm" onclick="smsChCocherTout(true)">Tout cocher</button>'
    + '<button type="button" class="btn btn-s btn-sm" onclick="smsChCocherTout(false)">Tout décocher</button></div>'
    + '<div id="smsch-liste" style="border:1px solid var(--border);border-radius:10px;max-height:46vh;overflow:auto"></div>'
    + '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px"><button type="button" id="smsch-btn" class="btn btn-p" onclick="smsChEnvoyer()"><i class="fas fa-paper-plane"></i> Envoyer</button><div id="smsch-bilan" style="font-size:13px;color:var(--muted)"></div></div>'
    + '</div></div>';
  smsChListeHtml(); smsChCompteur();
};
function smsChListeHtml() {
  const box = document.getElementById('smsch-liste'); if (!box) return;
  const L = smsChVisibles();
  box.innerHTML = L.length ? L.map(function(c){
    return '<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--border);cursor:' + (c.tel ? 'pointer' : 'default') + ';opacity:' + (c.tel ? '1' : '.55') + '">'
      + '<input type="checkbox" data-id="' + E(c.id) + '"' + (SMSCH.coche[c.id] && c.tel ? ' checked' : '') + (c.tel ? '' : ' disabled') + ' onchange="smsChCocher(this)" style="width:17px;height:17px;flex-shrink:0">'
      + '<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:13px">' + E(c.nom) + '</div><div style="font-size:11.5px;color:var(--muted)">' + (c.tel ? E(c.tel) : 'Pas de numéro valide') + (c.soc ? ' · ' + E(c.soc) : '') + '</div></div>'
      + '<span id="smsch-st-' + E(c.id) + '" style="font-size:11.5px;color:var(--muted);text-align:right;max-width:45%"></span></label>';
  }).join('') : '<div style="padding:16px;font-size:13px;color:var(--muted)">Aucun chauffeur.</div>';
  smsChBilan();
}
function smsChSelection() { return smsChListe().filter(function(c){ return c.tel && SMSCH.coche[c.id]; }); }
function smsChBilan() {
  const n = smsChSelection().length, b = document.getElementById('smsch-bilan'), btn = document.getElementById('smsch-btn');
  if (b && !SMSCH.envoi) b.textContent = n ? n + ' chauffeur(s) sélectionné(s)' : 'Cochez un ou plusieurs chauffeurs.';
  if (btn) btn.disabled = SMSCH.envoi || !n;
}
window.smsChCompteur = function() {
  const t = (document.getElementById('smsch-msg') || {}).value || '', z = document.getElementById('smsch-compteur'); if (!z) return;
  const accents = /[^\x00-\x7F]/.test(t.replace(/[éèàùìòÉç€£¥§¿¡ÄÖÑÜäöñüÅåÆæØøß\n]/g, ''));
  const par = accents ? (t.length <= 70 ? 70 : 67) : (t.length <= 160 ? 160 : 153);
  z.textContent = t.length + ' / 600 caractères' + (t.length ? ' · environ ' + Math.max(1, Math.ceil(t.length / par)) + ' SMS facturé(s) par chauffeur' : '');
};
window.smsChFiltrer = function(v) { SMSCH.filtre = String(v || '').trim(); smsChListeHtml(); };
window.smsChCocher = function(el) { SMSCH.coche[el.getAttribute('data-id')] = !!el.checked; smsChBilan(); };
window.smsChCocherTout = function(oui) { smsChVisibles().forEach(function(c){ if (c.tel) SMSCH.coche[c.id] = !!oui; }); smsChListeHtml(); };
window.smsChEnvoyer = function() {
  if (!SESSION || SESSION.role !== 'admin') { showToast('Réservé à l\'administrateur', true); return; }
  if (SMSCH.envoi) return;
  const msg = ((document.getElementById('smsch-msg') || {}).value || '').trim();
  const sel = smsChSelection();
  if (!msg) { showToast('Écrivez le message', true); return; }
  if (!sel.length) { showToast('Cochez au moins un chauffeur', true); return; }
  showConfirm('Envoyer ce SMS à ' + sel.length + ' chauffeur(s) ?', 'Chaque SMS est facturé par Twilio. L\'envoi ne peut pas être annulé.', async function(){
    SMSCH.envoi = true; smsChBilan();
    const b = document.getElementById('smsch-bilan'); let ok = 0, ko = 0;
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i], st = document.getElementById('smsch-st-' + c.id);
      if (b) b.textContent = 'Envoi ' + (i + 1) + ' / ' + sel.length + '…';
      if (st) { st.textContent = '⏳ Envoi…'; st.style.color = 'var(--orange)'; }
      let r; try { r = await sendTwilioSMS(c.tel, msg, false); } catch (e) { r = String(e && e.message || e); }
      if (r === true) { ok++; SMSCH.coche[c.id] = false; if (st) { st.textContent = '✅ Envoyé'; st.style.color = 'var(--green)'; } }
      else { ko++; if (st) { st.textContent = '❌ ' + ((typeof r === 'string' && r) ? r.slice(0, 80) : 'Échec'); st.style.color = 'var(--red)'; } }
    }
    SMSCH.envoi = false;
    try { await addLog('SMS groupé aux chauffeurs : ' + ok + ' envoyé(s)' + (ko ? ', ' + ko + ' échec(s)' : '') + ' — « ' + msg.slice(0, 80) + (msg.length > 80 ? '…' : '') + ' »'); } catch (e) {}
    if (b) b.textContent = ok + ' envoyé(s)' + (ko ? ' · ' + ko + ' échec(s) (restés cochés)' : '');
    const btn = document.getElementById('smsch-btn'); if (btn) btn.disabled = !smsChSelection().length;
    document.querySelectorAll('#smsch-liste input[type=checkbox]').forEach(function(x){ x.checked = !!SMSCH.coche[x.getAttribute('data-id')]; });
    showToast(ok + ' SMS envoyé(s)' + (ko ? ' • ' + ko + ' échec(s)' : ''), !!ko && !ok);
  });
};
