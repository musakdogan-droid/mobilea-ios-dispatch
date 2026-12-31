// MOBILEA — module « Messagerie interne » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 15324 à 15887 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════
// MESSAGERIE INTERNE
// ══════════════════════════════════════════
let currentConv = null;
let msgRefreshInterval = null;

// c72 : le fil d'assistance (support_drv_<fiche>, client_<compte>) arrive au bureau MOBILEA.
//  • Chauffeur ou gérant : il s'appelle « MOBILEA Support », y compris dans le contexte Black Limousine. Le support de la
//    société d'un gérant est un autre contact (« <Société> Support », voir messagerie-gerant.js).
//  • Client : rien ne change, le nom AFFICHÉ suit la marque (« Black Limousine Support » pour un client de Black Limousine).
// Le nom enregistré dans les messages reste « MOBILEA Support ».
const MSG_NOM_SUPPORT = 'MOBILEA Support';
function msgNomSupportVu() {
  try { if (SESSION && SESSION.role === 'client' && typeof nomMarque === 'function') return nomMarque() + ' Support'; } catch (e) {}
  return MSG_NOM_SUPPORT;
}
function msgNomAffiche(n) { return n === MSG_NOM_SUPPORT ? msgNomSupportVu() : n; }

// Bascule "Nouvelle conversation" : affiche TOUS les contacts (pour démarrer
// un échange), au lieu des seules conversations en cours. Un 2e appui referme.
window.ouvrirNouvelleConv = function() {
  window._msgNouvelleConv = true;
  const s = document.getElementById('msg-search');
  if(s){ s.value=''; s.placeholder='Choisir un contact à qui écrire...'; setTimeout(()=>s.focus(),50); }
  const b = document.getElementById('btn-nouvelle-conv');
  if(b){ b.innerHTML='<i class="fas fa-times"></i>'; b.title='Fermer'; b.setAttribute('onclick','fermerNouvelleConv()'); }
  renderConvList();
};
window.fermerNouvelleConv = function() {
  window._msgNouvelleConv = false;
  const s = document.getElementById('msg-search');
  if(s){ s.value=''; s.placeholder='Rechercher...'; }
  const b = document.getElementById('btn-nouvelle-conv');
  if(b){ b.innerHTML='<i class="fas fa-plus"></i>'; b.title='Nouvelle conversation'; b.setAttribute('onclick','ouvrirNouvelleConv()'); }
  renderConvList();
};

// Index des messages par conversation (19/12/2026) : un seul passage sur tous les messages, au lieu d'un passage
// par contact (plusieurs fois par affichage). C'était la cause des lenteurs de la messagerie avec beaucoup de
// chauffeurs et de messages : chaque message reçu ou lu refaisait des centaines de milliers de comparaisons.
function _msgIndex() {
  const idx = new Map();
  (D.messages || []).forEach(function(m) {
    if (!m || !m.conv) return;
    let o = idx.get(m.conv);
    if (!o) { o = { n: 0, unread: 0, last: null, lastAt: 0, dernierExp: null, dernierExpAt: 0 }; idx.set(m.conv, o); }
    o.n++;
    if (!m.read && m.from !== SESSION.uid) o.unread++;
    const t = new Date(m.at || 0).getTime() || 0;
    if (!o.last || t >= o.lastAt) { o.last = m; o.lastAt = t; }
    if (m.fromName && m.fromName !== 'MOBILEA Support' && (!o.dernierExp || t >= o.dernierExpAt)) { o.dernierExp = m; o.dernierExpAt = t; }
  });
  return idx;
}
function renderConvList() {
  const q = (document.getElementById('msg-search')?.value||'').toLowerCase();
  const list = document.getElementById('conv-list');
  if(!list) return;
  const _IDX = _msgIndex();

  let contacts = [];

  if(SESSION.role === 'client') {
    // CLIENT — contacts limités selon les règles métier
    // 1. Toujours : Admin + Dispatch
    if(SESSION.isGClient && SESSION.gcPart === true) {
      // c73 : le support du client particulier d'un gérant est SON gérant (conversation privée) — ni bureau MOBILEA, ni dispatch.
      try { const _cg = (typeof window.gmSupportSocContact === 'function') ? window.gmSupportSocContact() : null; if (_cg) contacts.push(_cg); } catch(e) {}
    } else {
    const adminContact = {id:'admin_support', name:msgNomSupportVu(), role:'Support', icon:'🏢', locked:false};   // client : nom selon la marque (inchangé)
    contacts.push(adminContact);
    D.dispatch_accounts.forEach(d=>{
      contacts.push({id:'dsp_'+d._id, name:d.nom||d.user, role:'Dispatch', icon:'📋', locked:false});
    });
    }

    // 2. Chauffeur — c48 : un fil PAR TRANSFERT, dès que le chauffeur a accepté, jusqu'à la fin du transfert.
    (D.courses||[]).forEach(course=>{
      if(!course || !course._id || MSG_CRS_ACTIFS.indexOf(course.statut) < 0 || !(course.chauffeur || course.chauffeurUid || course.chauffeurId)) return;
      contacts.push({ id: 'crs_'+course._id, name: msgNomFilTransfert(course, 'client'), role: 'Chauffeur', icon: '🚗', locked: false, courseRef: course.ref||course._id, toujours: true });
    });
  } else if(SESSION.role === 'chauffeur') {
    // CHAUFFEUR — un seul interlocuteur : le support MOBILEA. Canal basé sur son
    // ID chauffeur STABLE (support_drv_<id>), que l'admin connaît aussi, pour
    // que les deux côtés partagent exactement le même fil.
    const drvId = SESSION.chauffeurId || (SESSION.uid||'').replace('driver_','');
    contacts = [
      {id:'support_drv_'+drvId, name:MSG_NOM_SUPPORT, role:'Support', icon:'🏢', locked:false, toujours:true},   // c72 : toujours visible
    ];
    // c72 : le support de SA société (conversation privée avec son gérant) ; pour le gérant, les messages de ses chauffeurs.
    try { const _cs = (typeof window.gmSupportSocContact === 'function') ? window.gmSupportSocContact() : null; if (_cs) contacts.push(_cs); } catch(e) {}
    // c48 : le client de chacun de ses transferts acceptés en cours (fil crs_<id>).
    (D.courses||[]).forEach(course=>{
      if(!course || !course._id || MSG_CRS_ACTIFS.indexOf(course.statut) < 0 || !msgEstMaCourse(course)) return;
      contacts.push({ id: 'crs_'+course._id, name: msgNomFilTransfert(course, 'chauffeur'), role: 'Client', icon: '👤', locked: false, courseRef: course.ref||course._id, toujours: true });
    });
  } else {
    // ADMIN/DISPATCH — tous les contacts + canaux support (clients & chauffeurs)
    contacts = [
      {id:'admin_support', name:'Support Clients', role:'Support', icon:'🏢', locked:false},
      ...chActifs().map(c=>({id:'support_drv_'+c._id, name:c.prenom+(c.nom?' '+c.nom:''), role:'Chauffeur', icon:'🚗', locked:false})),
      ...D.dispatch_accounts.map(d=>({id:'dsp_'+d._id, name:d.nom||d.user, role:'Dispatch', icon:'📋', locked:false})),
    ];
    // Ajouter les clients qui ont envoyé des messages
    const clientConvIds = [..._IDX.keys()].filter(c=>c.startsWith('client_'));
    clientConvIds.forEach(convId=>{
      const last = _IDX.get(convId).last;
      const clientName = last?.fromName || convId.replace('client_','');
      if(!contacts.find(c=>c.id===convId)) {
        contacts.push({id:convId, name:clientName, role:'Client', icon:'👤', locked:false});
      }
    });

    // Ajouter les chauffeurs/dispatch qui ont écrit au SUPPORT (canaux support_).
    // Un fil par expéditeur, avec son nom, pour que le support sache qui parle.
    const supportConvIds = [..._IDX.keys()].filter(c=>c.startsWith('support_'));
    const _dejaListes = new Set(contacts.map(c=>c.id));
    supportConvIds.forEach(convId=>{
      if(_dejaListes.has(convId)) return; // déjà listé par son nom
      // Dernier message qui vient RÉELLEMENT de l'expéditeur (pas une réponse du support), pour son vrai nom.
      const fromSender = _IDX.get(convId).dernierExp;
      let senderName = fromSender?.fromName;
      let senderRole = fromSender?.fromRole === 'dispatch' ? 'Dispatch' : 'Chauffeur';
      // Canal chauffeur basé sur l'ID : retrouver le nom dans la fiche chauffeur
      if(convId.startsWith('support_drv_')) {
        const drvId = convId.replace('support_drv_','');
        const ch = (D.chauffeurs||[]).find(x=>x._id===drvId);
        if(ch) { senderName = ch.prenom+(ch.nom?' '+ch.nom:''); senderRole='Chauffeur'; }
      }
      senderName = senderName || convId.replace('support_','').replace('drv_','');
      const icon = senderRole === 'Dispatch' ? '📋' : '🚗';
      contacts.push({id:convId, name:'🆘 '+senderName, role:senderRole, icon, locked:false, isSupport:true});
    });
  }

  contacts = contacts.filter(c=>!q||c.name.toLowerCase().includes(q));

  // Par défaut, on n'affiche QUE les conversations pertinentes, pour ne pas
  // noyer la liste. Règle demandée :
  //   - fils chauffeur/support : visibles UNIQUEMENT s'ils ont des non-lus
  //     (une fois traités/lus, ils disparaissent — ils restent trouvables via
  //     la recherche et "Nouvelle conversation") ;
  //   - autres fils (clients, dispatch, support général) : visibles dès qu'ils
  //     ont des messages.
  const _aDesMessages = (c) => _IDX.has(c.id);
  const _aDesNonLus = (c) => !!(_IDX.get(c.id) && _IDX.get(c.id).unread > 0);
  const _estFilChauffeur = (c) => c.role==='Chauffeur' || (c.id||'').startsWith('support_drv_');
  const _visibleParDefaut = (c) => {
    if(c.toujours) return true;                      // c48 : fil d'un transfert en cours, même sans message
    if(!_aDesMessages(c)) return false;              // jamais les fils vides
    // Le masquage des fils chauffeurs lus ne concerne QUE l'admin/dispatch
    // (côté chauffeur, son fil support est son unique canal, on le garde).
    const staff = SESSION.role==='admin' || SESSION.role==='dispatch';
    return true;   // c68 : on garde aussi les fils chauffeurs déjà lus, pour voir avec qui on a parlé
  };
  if(!q && !window._msgNouvelleConv) {
    contacts = contacts.filter(_visibleParDefaut);
  }
  if(!contacts.length){
    if(window._msgNouvelleConv || q) {
      list.innerHTML='<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px">Aucun contact ne correspond</div>';
    } else {
      // Aucune conversation en cours : inviter à en démarrer une.
      list.innerHTML='<div style="padding:30px 20px;text-align:center;color:var(--muted);font-size:13px">'
        +'<div style="font-size:32px;margin-bottom:10px">💬</div>'
        +'Aucune conversation pour le moment.<br>'
        +'<button onclick="ouvrirNouvelleConv()" style="margin-top:14px;padding:10px 18px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:20px;color:var(--black);font-weight:700;font-size:13px;cursor:pointer">+ Nouvelle conversation</button>'
        +'</div>';
    }
    return;
  }

  // ── TRI DES CONVERSATIONS ──────────────────────────────────────────────
  // Sans tri, avec des centaines de chauffeurs listés, un message non lu se
  // retrouvait noyé au milieu. Ordre retenu :
  //   1. conversations avec messages NON LUS (les plus récentes d'abord)
  //   2. conversations avec historique (dernier message le plus récent d'abord)
  //   3. contacts sans aucun message (ordre alphabétique)
  const _infoConv = (c) => {
    if (c.soc) return { unread: c.nonLus || 0, lastAt: (c.apercu && c.apercu.at) || 0, hasMsg: !!c.apercu };   // c72 : support de la société
    const o = _IDX.get(c.id);
    return { unread: o ? o.unread : 0, lastAt: o ? o.lastAt : 0, hasMsg: !!o };
  };
  const _cache = new Map();
  const _inf = (c) => { if(!_cache.has(c.id)) _cache.set(c.id, _infoConv(c)); return _cache.get(c.id); };
  contacts.sort((a,b) => {
    const ia = _inf(a), ib = _inf(b);
    if((ia.unread>0) !== (ib.unread>0)) return ia.unread>0 ? -1 : 1;   // non lus d'abord
    if(ia.hasMsg !== ib.hasMsg) return ia.hasMsg ? -1 : 1;             // puis ceux qui ont un historique
    if(ia.lastAt !== ib.lastAt) return ib.lastAt - ia.lastAt;          // puis le plus récent
    return a.name.localeCompare(b.name);                               // sinon alphabétique
  });

  // Heure lisible du dernier message ("14:32", "hier", "12/09").
  const _heureMsg = (ts) => {
    if(!ts) return '';
    const d = new Date(ts), now = new Date();
    const memeJour = d.toDateString() === now.toDateString();
    const hm = d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
    if(memeJour) return "Aujourd'hui " + hm;
    const hier = new Date(now); hier.setDate(hier.getDate()-1);
    if(d.toDateString() === hier.toDateString()) return 'Hier ' + hm;
    return d.toLocaleDateString('fr-FR', d.getFullYear() === now.getFullYear() ? {day:'2-digit',month:'2-digit'} : {day:'2-digit',month:'2-digit',year:'numeric'}) + ' ' + hm;
  };

  list.innerHTML = contacts.map(c=>{
    const _o = _IDX.get(c.id);
    // c72 : le support de la société n'est pas dans la messagerie générale : aperçu et non-lus viennent du contact.
    const last = c.soc ? (c.apercu ? { at: c.apercu.at, text: c.apercu.text, from: c.apercu.moi ? SESSION.uid : '\u0000' } : null) : (_o ? _o.last : null);
    const unread = c.soc ? (c.nonLus || 0) : (_o ? _o.unread : 0);
    const isActive = currentConv===c.id;
    const bgColor = c.role==='Chauffeur'?'linear-gradient(135deg,var(--gold),var(--orange))':c.role==='Client'?'linear-gradient(135deg,#f472b6,#ec4899)':c.role==='Support'?'linear-gradient(135deg,#6366f1,#8b5cf6)':'linear-gradient(135deg,var(--blue),var(--purple))';
    // Clignotement doux sur les conversations non lues et non ouvertes, pour
    // attirer l'attention de l'admin/dispatch sur un message en attente.
    const _clignote = unread>0 && !isActive && (SESSION.role==='admin' || SESSION.role==='dispatch');
    return `<div data-cid="${E(c.id)}" data-cname="${E(c.name)}" data-crole="${E(c.role)}" onclick="openConv(this.dataset.cid,this.dataset.cname,this.dataset.crole)" class="${_clignote?'conv-unread':''}"
      style="padding:12px 16px;cursor:pointer;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--border);${isActive?'background:var(--gold-dim);':(_clignote?'':'background:transparent;')}transition:background 0.15s"
      onmouseover="if('${c.id}'!==currentConv&&!this.classList.contains('conv-unread'))this.style.background='rgba(255,255,255,0.03)'" onmouseout="if('${c.id}'!==currentConv&&!this.classList.contains('conv-unread'))this.style.background='transparent'">
      <div style="width:36px;height:36px;border-radius:50%;background:${bgColor};display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0">${c.icon}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:${unread>0?'800':'600'};display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(c.name)}</span>
          <div style="display:flex;gap:4px;align-items:center;flex-shrink:0">
            ${c.courseRef?`<span style="font-size:9px;color:var(--gold);background:var(--gold-dim);padding:1px 5px;border-radius:8px">${c.courseRef}</span>`:''}
            ${last?`<span style="font-size:11px;font-weight:600;white-space:nowrap;color:${unread>0?'var(--gold)':'var(--muted)'}">${_heureMsg(last.at)}</span>`:''}
            ${unread>0?`<span class="${_clignote?'conv-badge-pulse':''}" style="background:var(--red);color:#fff;font-size:9px;padding:2px 6px;border-radius:10px;font-weight:700">${unread}</span>`:''}
          </div>
        </div>
        <div style="font-size:11px;color:${unread>0?'var(--white2)':'var(--muted)'};font-weight:${unread>0?'600':'400'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px">
          ${last ? ((last.from===SESSION.uid?'<span style="color:var(--muted)">Vous : </span>':'') + E(last.text)) : '<span style="opacity:0.6">' + E(c.sousTitre || 'Aucun message') + '</span>'}
        </div>
      </div>
    </div>`;
  }).join('');
}

window.openConv = async function(convId, name, role) {
  // c72 : « <Société> Support » n'est pas un fil de la messagerie générale : il ouvre la conversation privée avec le
  // gérant (ou, pour le gérant, la messagerie d'équipe). Rien n'est écrit dans les messages du bureau.
  if (String(convId).indexOf('soc_') === 0) {
    if(window._msgNouvelleConv) { try { fermerNouvelleConv(); } catch(e){ window._msgNouvelleConv = false; } }
    try { if (typeof window.gmSupportSocOuvrir === 'function') window.gmSupportSocOuvrir(convId); } catch(e) {}
    return;
  }
  // Quitter le mode "Nouvelle conversation" dès qu'un contact est choisi, pour
  // revenir à la liste normale (conversations en cours) au retour.
  if(window._msgNouvelleConv) { try { fermerNouvelleConv(); } catch(e){ window._msgNouvelleConv = false; } }
  // Un expéditeur (client, chauffeur, dispatch) qui ouvre le Support est
  // redirigé vers SON canal personnel, pour que chaque fil reste séparé côté
  // support technique.
  if(convId === 'admin_support' && SESSION.role !== 'admin') {
    if(SESSION.role === 'client') {
      const key = (SESSION.uid || SESSION.name || 'inconnu').replace(/[^a-zA-Z0-9_-]/g,'_');
      convId = 'client_' + key;
    } else if(SESSION.role === 'chauffeur') {
      const drvId = SESSION.chauffeurId || (SESSION.uid||'').replace('driver_','');
      convId = 'support_drv_' + drvId;
    } else {
      const key = (SESSION.uid || SESSION.name || 'inconnu').replace(/[^a-zA-Z0-9_-]/g,'_');
      convId = 'support_' + key;
    }
  }
  currentConv = convId;
  renderConvList();

  // Sur mobile : basculer vers l'affichage du chat (masque la liste)
  const msgWrap = document.getElementById('msg-wrap');
  if(msgWrap) msgWrap.classList.add('msg-chat-active');
  // Sur écran étroit (app mobile), on force l'affichage d'un SEUL panneau à la
  // fois — le CSS media query ne se déclenche pas toujours dans la WebView
  // native (largeur logique différente). On bascule donc aussi par JS.
  try {
    if(msgWrap && window.innerWidth <= 900) {
      msgWrap.classList.add('msg-mobile');
      msgWrap.querySelector('.msg-list-panel').style.display = 'none';
      msgWrap.querySelector('.msg-chat-panel').style.display = 'flex';
    }
  } catch(e){}

  // Vérifier si le client peut encore écrire à ce chauffeur
  let canWrite = true;
  let lockedMsg = '';
  // c48 : fil du transfert (crs_<id>) : ouvert dès que le chauffeur a accepté, fermé à la fin du transfert.
  if(convId.startsWith('crs_')) {
    try { if(typeof msgVerifierFils === 'function') msgVerifierFils(); } catch(e){}
    const _crs = (D.courses||[]).find(c => c && c._id === convId.slice(4));
    const _st = _crs ? _crs.statut : '';
    if(MSG_CRS_ACTIFS.indexOf(_st) < 0) {
      canWrite = false;
      if(['nouvelle','en_attente','attribuee','offre_ouverte','offre_prioritaire','offre_en_cours','a_confirmer'].indexOf(_st) >= 0)
        lockedMsg = SESSION.role === 'chauffeur' ? '🔒 Acceptez le transfert pour pouvoir écrire au client.' : '🔒 Vous pourrez écrire à votre chauffeur dès qu\'il aura accepté votre transfert.';
      else
        lockedMsg = SESSION.role === 'chauffeur' ? '✔ Transfert terminé : la messagerie avec le client est fermée.' : '✔ Transfert terminé : la messagerie avec le chauffeur est fermée. Pour toute question, écrivez au Support.';
    }
  } else if(SESSION.role === 'client' && convId.startsWith('drv_')) {
    canWrite = false;
    lockedMsg = '🔒 Ancienne conversation fermée. Pour écrire à votre chauffeur, ouvrez votre transfert en cours et appuyez sur 💬.';
  }

  // Header
  const bgColor = role==='Chauffeur'?'linear-gradient(135deg,var(--gold),var(--orange))':role==='Support'?'linear-gradient(135deg,#6366f1,#8b5cf6)':'linear-gradient(135deg,var(--blue),var(--purple))';
  const icon = role==='Chauffeur'?'🚗':role==='Support'?'🏢':'📋';
  const statusColor = canWrite?'var(--green)':'var(--muted)';
  const statusLabel = canWrite?'En ligne':'Indisponible';
  const header = document.getElementById('chat-header');
  if(header) header.innerHTML = `
    <button class="msg-back-btn" onclick="backToConvList()" style="background:none;border:none;color:var(--white);font-size:18px;cursor:pointer;padding:4px 8px 4px 0;flex-shrink:0" aria-label="Retour"><i class="fas fa-arrow-left" aria-hidden="true"></i></button>
    <div style="width:36px;height:36px;border-radius:50%;background:${bgColor};display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">${icon}</div>
    <div><div style="font-size:14px;font-weight:700">${E(name)}</div><div style="font-size:11px;color:${statusColor}">● ${statusLabel}</div></div>`;

  // Input — bloquer si la course est terminée
  const inputWrap = document.getElementById('chat-input-wrap');
  if(canWrite) {
    inputWrap.style.display = 'block';
    document.getElementById('chat-input').disabled = false;
    document.getElementById('chat-input').placeholder = 'Écrire un message...';
  } else {
    inputWrap.style.display = 'none';
    // Afficher un bandeau d'info en bas
    const existing = document.getElementById('chat-locked-banner');
    if(existing) existing.remove();
    const banner = document.createElement('div');
    banner.id = 'chat-locked-banner';
    banner.style.cssText = 'padding:12px 16px;background:rgba(255,255,255,0.04);border-top:1px solid var(--border);font-size:12px;color:var(--muted);text-align:center;';
    banner.textContent = lockedMsg;
    inputWrap.parentNode.appendChild(banner);
  }

  // Retirer le bandeau si on ouvre une conv non bloquée
  if(canWrite) {
    const existing = document.getElementById('chat-locked-banner');
    if(existing) existing.remove();
  }

  // ★ OPTI : ne pas BLOQUER sur le chargement des messages — on affiche l'UI
  // immédiatement, le contenu se remplit dès qu'il arrive (quasi-instantané vu
  // qu'on lit D.messages du listener). Évite le freeze au tap sur une conv.
  loadMessages(convId).catch(e => console.warn('loadMessages:', e));
  startConvPolling(convId);
};

// Sur mobile : revenir à la liste des conversations depuis le chat
window.backToConvList = function() {
  // Arrêter le polling du fil ouvert (évite les requêtes Firebase pour rien)
  try { stopConvPolling(); } catch(e){}
  const msgWrap = document.getElementById('msg-wrap');
  if(msgWrap) {
    msgWrap.classList.remove('msg-chat-active');
    currentConv = null;
    // Annuler la bascule JS mobile : réafficher la liste, masquer le chat.
    if(msgWrap.classList.contains('msg-mobile')) {
      msgWrap.classList.remove('msg-mobile');
      try {
        msgWrap.querySelector('.msg-list-panel').style.display = 'flex';
        msgWrap.querySelector('.msg-chat-panel').style.display = 'none';
      } catch(e){}
    }
    try { renderConvList(); } catch(e){}
  }
};

// Suivi du polling + état du scroll pour un rendu fluide type WhatsApp
let _convPollInterval = null;
let _convLastMsgIds = '';

async function loadMessages(convId) {
  // ★ OPTI : si le listener temps réel est actif (startMessagesListener), on
  // utilise directement le cache D.messages — zéro requête Firebase.
  // Sinon seulement on refetch. Gain : rendu quasi-instantané, pas de freeze
  // à chaque ouverture et à chaque polling.
  let allMsgs;
  if (_messagesListenerRef && Array.isArray(D.messages) && D.messages.length) {
    allMsgs = D.messages;
  } else {
    allMsgs = await fbMessagesPourMoi();
    // Protection anti-disparition : si fbGet renvoie vide mais qu'on avait un cache,
    // on retente avec un token frais, sinon on garde l'ancien état.
    if (Array.isArray(allMsgs) && allMsgs.length === 0
        && Array.isArray(D.messages) && D.messages.length > 0) {
      try {
        if (typeof fbInvalidate === 'function') fbInvalidate('messages');
        if (typeof getAuthToken === 'function') await getAuthToken(true);
      } catch(e){}
      const retry = await fbMessagesPourMoi();
      if (Array.isArray(retry) && retry.length > 0) {
        D.messages = retry;
        allMsgs = retry;
      } else {
        allMsgs = D.messages; // garde l'ancien plutôt que d'archiver à tort
      }
    } else {
      D.messages = allMsgs;
    }
  }
  const msgs = allMsgs.filter(m=>m.conv===convId).sort((a,b)=>new Date(a.at)-new Date(b.at));
  const box = document.getElementById('chat-messages');
  if(!box) return;
  if(!msgs.length){
    const _accueil = String(convId).indexOf('crs_') === 0
      ? (SESSION.role === 'chauffeur' ? 'Écrivez ici au client de ce transfert. Il reçoit votre message dans son application.' : 'Écrivez ici à votre chauffeur. Il reçoit votre message dans son application.')
      : 'Début de la conversation';
    box.innerHTML='<div style="text-align:center;color:var(--muted);font-size:12px;margin-top:40px;padding:0 20px;line-height:1.5"><i class="fas fa-comments" style="font-size:32px;display:block;margin-bottom:10px;opacity:0.3"></i>'+E(_accueil)+'</div>';
    _convLastMsgIds = '';
    return;
  }

  // Signature pour savoir s'il y a réellement du nouveau (évite les re-render inutiles)
  const sig = msgs.map(m => m._id + ':' + (m.read?1:0)).join('|');
  if (sig === _convLastMsgIds) return; // rien de nouveau, évite le flicker

  // L'utilisateur était-il scrollé tout en bas avant le re-render ?
  const atBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 80;
  const premierRendu = _convLastMsgIds === '';
  _convLastMsgIds = sig;

  // Grouper les messages par jour pour afficher un séparateur "Aujourd'hui / Hier / 06/11/2026"
  const _dayLabel = (d) => {
    const dt = new Date(d), now = new Date();
    const memeJour = dt.toDateString() === now.toDateString();
    if (memeJour) return "Aujourd'hui";
    const hier = new Date(now); hier.setDate(hier.getDate()-1);
    if (dt.toDateString() === hier.toDateString()) return 'Hier';
    return dt.toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  };

  let html = '';
  let currentDay = '';
  msgs.forEach(m => {
    const isMe = !!m.from && (m.from === SESSION.uid || m.from === SESSION.name);
    const timeStr = m.at ? new Date(m.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}) : '';
    const dayLbl = m.at ? _dayLabel(m.at) : '';
    if (dayLbl && dayLbl !== currentDay) {
      currentDay = dayLbl;
      html += '<div style="text-align:center;margin:18px 0 10px"><span style="background:rgba(127,127,127,0.18);color:var(--white2);font-size:12px;padding:5px 14px;border-radius:12px;font-weight:700;letter-spacing:0.2px">'+_capitalizeFirst(dayLbl)+'</span></div>';
    }
    // Accusé de réception style WhatsApp pour MES messages uniquement
    //   ✓ (gris) : envoyé
    //   ✓✓ (bleu): lu par le destinataire (m.read === true)
    let tick = '';
    if (isMe) {
      if (m._enCours) {
        tick = '<span title="Envoi…" style="color:rgba(0,0,0,0.42);font-size:11px;margin-left:5px">🕓</span>';
      } else if (m.read) {
        tick = '<span title="Lu" style="color:#4fc3f7;font-size:11px;font-weight:800;margin-left:5px;letter-spacing:-3px">✓✓</span>';
      } else {
        tick = '<span title="Envoyé" style="color:rgba(0,0,0,0.42);font-size:11px;font-weight:700;margin-left:5px">✓</span>';
      }
    }
    html += '<div style="display:flex;'+(isMe?'justify-content:flex-end':'justify-content:flex-start')+';margin-bottom:4px">'
      + '<div style="max-width:72%;padding:9px 13px;border-radius:'+(isMe?'16px 16px 4px 16px':'16px 16px 16px 4px')+';background:'+(isMe?'linear-gradient(135deg,var(--gold),var(--gold2))':'var(--card2)')+';color:'+(isMe?'var(--black)':'var(--white)')+';font-size:13.5px;line-height:1.4;box-shadow:var(--shadow-sm);word-wrap:break-word;overflow-wrap:break-word">'
      + ((!isMe && m.fromName) ? '<div style="font-size:11px;font-weight:700;color:var(--gold);margin-bottom:2px">'+E(msgNomAffiche(m.fromName))+'</div>' : '')
      + '<div>'+E(m.text).replace(/\n/g,'<br>')+'</div>'
      + '<div style="font-size:11px;opacity:0.85;margin-top:3px;text-align:right;white-space:nowrap">'+timeStr+tick+'</div>'
      + '</div></div>';
  });
  box.innerHTML = html;

  // Scroll : toujours en bas au 1er rendu, sinon seulement si l'utilisateur y était déjà
  if (premierRendu || atBottom) {
    box.scrollTop = box.scrollHeight;
  }

  // ★ OPTI : marquer comme lus EN BATCH (une seule requête Firebase pour N messages).
  // Avant : N appels fbUpdate séquentiels (1 message = 1 round-trip).
  // Maintenant : un seul PATCH multi-path → 10× plus rapide pour 20 non-lus.
  // Et surtout non-bloquant : on lance sans attendre.
  const nonLus = msgs.filter(m => !m._enCours && !m.read && m.from && m.from !== SESSION.uid && m.from !== SESSION.name);
  if (nonLus.length) {
    (async () => {
      try {
        const nowIso = new Date().toISOString();
        if (window.fbDB) {
          const updates = {};
          nonLus.forEach(m => {
            updates['messages/' + m._id + '/read'] = true;
            updates['messages/' + m._id + '/readAt'] = nowIso;
          });
          await window.fbDB.ref().update(updates);
          // Mise à jour locale immédiate pour éviter un flicker au prochain rendu
          nonLus.forEach(m => { m.read = true; m.readAt = nowIso; });
        } else {
          for (const m of nonLus) {
            try { await fbUpdate('messages', m._id, { read: true, readAt: nowIso }); } catch(e){}
          }
        }
      } catch(e){ console.warn('mark read batch:', e); }
    })();
  }
}

function _capitalizeFirst(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
// c48 : nom d'un fil de transfert — côté client « Votre chauffeur · 14:30 », côté chauffeur « Passager · 14:30 ».
function msgNomFilTransfert(c, cote) {
  let h = '';
  try { if(c.datetime) { const s = String(c.datetime); h = s.slice(8,10) + '/' + s.slice(5,7) + ' ' + s.slice(11,16); } } catch(e) {}
  let qui;
  if(cote === 'chauffeur') { try { qui = (typeof nomPassagerChauffeur === 'function' && nomPassagerChauffeur(c)) || ''; } catch(e) { qui = ''; } qui = qui || c.passager || c.client || 'Client'; }
  else qui = (c.statut === 'acceptee' || !c.chauffeur) ? 'Votre chauffeur' : String(c.chauffeur).split(' ')[0];
  return String(qui).slice(0, 40) + (h.trim() ? ' · ' + h : '');
}

// ★ OPTI : avec le listener Firebase actif (startMessagesListener), les
// nouveaux messages arrivent AUTOMATIQUEMENT via .on('value') — pas besoin de
// poller. On garde juste un filet de sécurité toutes les 20 s au cas où le
// listener aurait été interrompu (session expirée, etc.).
function startConvPolling(convId) {
  stopConvPolling();
  _convPollInterval = setInterval(async () => {
    if (!currentConv || currentConv !== convId) { stopConvPolling(); return; }
    // Si le listener temps réel marche, rien à faire : il a déjà rafraîchi.
    if (_messagesListenerRef) return;
    try { await loadMessages(convId); } catch(e){}
  }, 5000);      // 19/12/2026 : 5 s (avant 20 s) quand l'écoute temps réel est coupée
}
function stopConvPolling() {
  if (_convPollInterval) { clearInterval(_convPollInterval); _convPollInterval = null; }
  _convLastMsgIds = '';
}

window.sendMsg = async function() {
  const input = document.getElementById('chat-input');
  const text = input?.value?.trim();
  if(!text||!currentConv) return;
  input.value = '';

  // Pour le client qui écrit au Support (admin_support), 
  // utiliser un canal unique par client pour que l'admin distingue qui écrit
  let convId = currentConv;
  if(currentConv === 'admin_support' && SESSION.role !== 'admin') {
    // Chaque expéditeur qui écrit au Support a son PROPRE canal.
    if(SESSION.role === 'client') {
      const key = (SESSION.uid || SESSION.name || 'inconnu').replace(/[^a-zA-Z0-9_-]/g,'_');
      convId = 'client_' + key;        // canal client (comportement existant)
    } else if(SESSION.role === 'chauffeur') {
      const drvId = SESSION.chauffeurId || (SESSION.uid||'').replace('driver_','');
      convId = 'support_drv_' + drvId; // canal chauffeur (ID stable, partagé avec l'admin)
    } else {
      const key = (SESSION.uid || SESSION.name || 'inconnu').replace(/[^a-zA-Z0-9_-]/g,'_');
      convId = 'support_' + key;       // canal dispatch → support
    }
    currentConv = convId;
  }

  // Nom affiché à l'expéditeur. Quand l'ADMIN (ou le dispatch) écrit à un
  // chauffeur ou à un client, l'interlocuteur ne doit PAS voir le nom personnel
  // de l'agent, mais un nom neutre "MOBILEA Support".
  let displayName = SESSION.name || SESSION.societe || 'Client';
  const ecritVersContact = convId.startsWith('drv_') || convId.startsWith('dsp_') || convId.startsWith('client_') || convId.startsWith('support_');
  if((SESSION.role === 'admin' || SESSION.role === 'dispatch') && ecritVersContact) {
    displayName = 'MOBILEA Support';
  }

  // ★ On stocke aussi fromExtId = l'external_id OneSignal de l'expéditeur.
  // Ça permet aux réponses futures de notifier directement cette personne
  // (plutôt que de broadcaster à tout le staff).
  const myExtId = _getMyMsgExtId();
  const _nouveau = {
    conv: convId,
    text,
    from: SESSION.uid || SESSION.name,
    fromName: displayName,
    fromRole: SESSION.role,
    fromRealName: SESSION.name || '',   // nom réel de l'agent (usage interne)
    fromExtId: myExtId || null,          // ★ identifiant push du sender
    clientName: SESSION.societe || SESSION.name,
    at: new Date().toISOString(),
    read: false
  };
  // Affiché TOUT DE SUITE dans le fil (19/12/2026), sans attendre le serveur : remplacé par le vrai message dès
  // que l'écoute temps réel le reçoit. En cas d'échec d'envoi, il est retiré et le texte remis dans la zone de saisie.
  const _tmpId = 'envoi_' + Date.now();
  try { D.messages = (D.messages || []).concat([Object.assign({ _id: _tmpId, _enCours: true }, _nouveau)]); loadMessages(convId); } catch(e) {}
  let _cle = null;
  try { _cle = await fbPush('messages', _nouveau); }
  catch(e) { _cle = null; }
  if(!_cle) {
    D.messages = (D.messages || []).filter(function(m){ return m._id !== _tmpId; });
    try { loadMessages(convId); } catch(e) {}
    if(input && !input.value) input.value = text;
    showToast('Message non envoyé — vérifiez la connexion et réessayez', true);
    return;
  }
  // Remplacer le message provisoire par le vrai (si l'écoute temps réel ne l'a pas déjà fait).
  try {
    const deja = (D.messages || []).some(function(m){ return m._id === _cle; });
    D.messages = (D.messages || []).filter(function(m){ return m._id !== _tmpId; });
    if(!deja && typeof _cle === 'string') D.messages = D.messages.concat([Object.assign({ _id: _cle }, _nouveau)]);
  } catch(e) {}
  if(!_messagesListenerRef) { try { await loadMessages(convId); } catch(e) {} } else { try { loadMessages(convId); } catch(e) {} }

  // ── NOTIFICATION CIBLÉE ────────────────────────────────────────────────
  // Chaque fil a un vrai destinataire : un chauffeur précis, un dispatch
  // précis, un client/partenaire précis. On notifie CETTE personne, pas tout
  // le staff. En parallèle, si l'expéditeur est un chauffeur/client/partenaire,
  // on notifie aussi le staff (tag) pour que n'importe quel dispatch voie
  // arriver une demande en attente de réponse.
  try {
    const apercu = text.length > 120 ? text.slice(0,117) + '…' : text;
    const txtLow = text.toLowerCase();
    const motsUrgence = ['urgent','probleme','problème','accident','panne','grave','police','blesse','blessé','ambulance','danger','agression','vol'];
    const estUrgent = motsUrgence.some(mot => txtLow.includes(mot));
    const qui = SESSION.name || SESSION.societe || 'Message';

    // 1) Trouver le destinataire principal depuis convId
    const cibles = _getMsgRecipientExtIds(convId);

    // 2) Notifier le(s) destinataire(s)
    const titreBase = (SESSION.role === 'admin' || SESSION.role === 'dispatch')
      ? ('💬 ' + MSG_NOM_SUPPORT)   // c72 : le bureau MOBILEA signe « MOBILEA Support »
      : (estUrgent ? `🚨 URGENT — ${E(qui)}` : `💬 ${E(qui)}`);
    const corps = estUrgent ? ('⚠️ ' + apercu + ' ⚠️') : apercu;
    if (cibles.length) {
      await sendPushNotification(titreBase, corps, null, cibles);
    }

    // 3) Si c'est un non-staff qui écrit → notifier aussi le tag staff (dispatch
    // + admin), pour que quelqu'un prenne la main même si le destinataire
    // précis n'est pas en ligne.
    if (SESSION.role !== 'admin' && SESSION.role !== 'dispatch' && (!convId.startsWith('crs_') || estUrgent)) {   // c48 : client <-> chauffeur : pas d'alerte au bureau, sauf urgence
      await sendPushNotification(titreBase, corps, null, null, { key:'role', value:'staff' });
      if (estUrgent) { try { await addLog(`🚨 Message urgent de ${E(qui)} : « ${apercu} »`); } catch(e){} }
    }
  } catch(e) { console.warn('notif message:', e); }
};

// ─── bloc d'origine : lignes 15888 à 15967 de app.js (version du 14/12/2026, 14 modules) ───
// ──────────────────────────────────────────────────────────────────────────
// Helpers notifications messagerie
// ──────────────────────────────────────────────────────────────────────────

// Retourne l'external_id OneSignal de la personne actuellement connectée.
// Ce sera stocké sur chaque message qu'elle envoie (fromExtId), pour que les
// réponses futures puissent la notifier directement.
function _getMyMsgExtId() {
  if (!SESSION) return null;
  if (SESSION.role === 'chauffeur') return SESSION.chauffeurId || null;
  if (SESSION.role === 'admin' || SESSION.role === 'dispatch') return 'staff_' + (SESSION.uid || SESSION.role);
  if (SESSION.role === 'client' || SESSION.role === 'partenaire') return SESSION.clientUser || SESSION.email || null;
  return null;
}

// Calcule les external_ids à notifier pour une conversation donnée.
// Routage selon le préfixe du convId :
//   - drv_X ou support_drv_X  → le chauffeur X
//   - dsp_X                   → le dispatch X (via staff_<uid>)
//   - client_X                → le client (external_id retrouvé via le dernier
//                               message qu'il a écrit dans ce fil)
//   - support_<key>           → l'expéditeur original (même méthode)
//   - admin_support           → tous les staff (géré via le tag, pas ici)
// Si aucune règle ne matche, retourne un tableau vide (pas de cible directe,
// seulement le tag staff si applicable).
function _getMsgRecipientExtIds(convId) {
  if (!convId) return [];
  const out = [];

  // c48 : fil d'un transfert (crs_<id>) : le client écrit -> le chauffeur ; le chauffeur écrit -> le client.
  let mc = convId.match(/^crs_(.+)$/);
  if (mc && mc[1]) {
    const myId = _getMyMsgExtId();
    if (SESSION && SESSION.role === 'chauffeur') {
      const dernierCli = [...(D.messages || [])].reverse().find(mm => mm.conv === convId && mm.fromExtId && mm.fromRole !== 'chauffeur' && mm.fromRole !== 'admin' && mm.fromRole !== 'dispatch');
      if (dernierCli && dernierCli.fromExtId !== myId) out.push(dernierCli.fromExtId);
    } else {
      const crs = (D.courses || []).find(c => c && c._id === mc[1]);
      let cible = crs && crs.chauffeurId;
      if (!cible) { const dernierCh = [...(D.messages || [])].reverse().find(mm => mm.conv === convId && mm.fromRole === 'chauffeur' && mm.fromExtId); cible = dernierCh && dernierCh.fromExtId; }
      if (cible && cible !== myId) out.push(cible);
    }
    return out;
  }

  // Fil chauffeur (support ou direct)
  let m = convId.match(/^(?:support_drv_|drv_)(.+)$/);
  if (m && m[1]) {
    // Ne pas se notifier soi-même
    const myId = _getMyMsgExtId();
    if (m[1] !== myId) out.push(m[1]);
    return out;
  }

  // Fil dispatch direct (dsp_<_id>)
  m = convId.match(/^dsp_(.+)$/);
  if (m && m[1]) {
    const dsp = (D.dispatch_accounts || []).find(d => d._id === m[1]);
    if (dsp && dsp.uid) {
      const target = 'staff_' + dsp.uid;
      const myId = _getMyMsgExtId();
      if (target !== myId) out.push(target);
    }
    return out;
  }

  // Fil client (client_<key>) — on retrouve l'external_id réel via le
  // dernier message écrit par le client (fromExtId stocké).
  m = convId.match(/^client_(.+)$/);
  if (m && m[1]) {
    const dernierMsgClient = [...(D.messages || [])]
      .reverse()
      .find(mm => mm.conv === convId && mm.fromExtId && mm.fromRole !== 'admin' && mm.fromRole !== 'dispatch');
    if (dernierMsgClient && dernierMsgClient.fromExtId) {
      const myId = _getMyMsgExtId();
      if (dernierMsgClient.fromExtId !== myId) out.push(dernierMsgClient.fromExtId);
    }
    return out;
  }

  // Fil support (support_<key>) — on notifie l'expéditeur original
  m = convId.match(/^support_(?!drv_)(.+)$/);
  if (m && m[1]) {
    const dernierSender = [...(D.messages || [])]
      .reverse()
      .find(mm => mm.conv === convId && mm.fromExtId && mm.fromRole !== 'admin');
    if (dernierSender && dernierSender.fromExtId) {
      const myId = _getMyMsgExtId();
      if (dernierSender.fromExtId !== myId) out.push(dernierSender.fromExtId);
    }
    return out;
  }

  return out;
}

