// MOBILEA — module « Espace gérant v1 » (bloc B18), extrait de app.js le 13/12/2026.
// Chargé APRÈS app.js par index.html. Contenu identique, rien n'a été réécrit.
// Contient la création de transferts par le gérant et 4 envois de notification aux chauffeurs.
// ── ESPACE GÉRANT ───────────────────────────────────────────────────────────
// Un chauffeur marqué "gérant" voit le CA de sa société : le total global et le
// détail par chauffeur, ainsi que leurs courses.
window.openGerantPanel = async function() {
  if(SESSION.role!=='chauffeur' || !SESSION.gerant) { showToast('Accès non autorisé', true); return; }
  const fmt = p => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(p||0);
  const socNom = (SESSION.socNom||'').trim();
  if(!socNom) { showToast('Aucune société associée à votre compte', true); return; }

  // Les chauffeurs de la société (D.chauffeurs est vidé pour le rôle chauffeur :
  // on relit donc la liste depuis Firebase).
  let tousChauffeurs = [];
  try { tousChauffeurs = await fbGet('chauffeurs') || []; } catch(e) { tousChauffeurs = []; }
  const mesChauffeurs = tousChauffeurs.filter(ch => (ch.soc_nom||'').trim() === socNom && !ch.archived);
  const noms = mesChauffeurs.map(ch => ch.prenom + (ch.nom ? ' '+ch.nom : ''));

  // Courses terminées du mois en cours pour ces chauffeurs
  let toutesCourses = [];
  try { toutesCourses = await fbGet('courses') || []; } catch(e) { toutesCourses = []; }
  const moisActuel = new Date().toISOString().slice(0,7);
  const coursesSoc = toutesCourses.filter(c =>
    noms.includes(c.chauffeur) &&
    ['terminee','payee'].includes(c.statut) &&
    (c.datetime||'').slice(0,7) === moisActuel
  );

  // CA par chauffeur + total société
  const parChauffeur = {};
  noms.forEach(n => parChauffeur[n] = { nom:n, courses:0, ca:0 });
  coursesSoc.forEach(c => {
    const p = parseFloat(c.prixChauffeur||0) || 0;
    if(parChauffeur[c.chauffeur]) { parChauffeur[c.chauffeur].courses++; parChauffeur[c.chauffeur].ca += p; }
  });
  const lignes = Object.values(parChauffeur).sort((a,b)=>b.ca-a.ca);
  const caTotal = lignes.reduce((s,l)=>s+l.ca, 0);
  const nbTotal = lignes.reduce((s,l)=>s+l.courses, 0);

  // Véhicules de la société. Filtre TOLERANT, identique a celui de la page
  // "Mes véhicules" : un vehicule compte s'il porte le nom de la societe OU
  // s'il est rattache a l'un de ses chauffeurs. Sans cette seconde condition,
  // la liste restait vide des que l'admin avait oublie de remplir le champ
  // "societe" du vehicule — et le gerant ne pouvait rien attribuer.
  let tousVehicules = [];
  try { tousVehicules = await fbGet('vehicules') || []; } catch(e) { tousVehicules = []; }
  const mesVans = tousVehicules.filter(v =>
    (v.societe||'').trim() === socNom ||
    (v.chauffeur && noms.includes(v.chauffeur))
  );
  // Rendre accessibles aux handlers d'attribution
  window._gerantData = { socNom, mesChauffeurs, mesVans };

  const ov = document.createElement('div');
  ov.id = 'gerant-panel-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.6);display:flex;align-items:flex-end;justify-content:center';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:20px 20px 0 0;width:100%;max-width:560px;max-height:88vh;overflow-y:auto;padding:22px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <div style="font-family:'Inter',sans-serif;font-size:19px;font-weight:800;color:#111">👔 ${E(socNom)}</div>
        <button onclick="document.getElementById('gerant-panel-ov').remove()" style="background:#f1f3f5;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button>
      </div>
      <div style="font-size:12px;color:#888;margin-bottom:16px">Mois en cours • ${mesChauffeurs.length} chauffeur(s)</div>

      <div style="background:linear-gradient(135deg,#2563eb,#3b82f6);border-radius:14px;padding:18px;margin-bottom:18px;color:#fff">
        <div style="font-size:12px;opacity:0.9">CA total société</div>
        <div style="font-size:30px;font-weight:800;font-family:'Inter',sans-serif">${fmt(caTotal)}</div>
        <div style="font-size:12px;opacity:0.9;margin-top:2px">${nbTotal} course(s) terminée(s)</div>
      </div>

      <div style="font-size:13px;font-weight:800;color:#111;margin-bottom:8px">Détail par chauffeur</div>
      ${lignes.length ? lignes.map(l => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#f8f9fa;border:1px solid #e8eaed;border-radius:10px;margin-bottom:8px">
          <div>
            <div style="font-size:13px;font-weight:700;color:#111">${E(l.nom)}${l.nom===SESSION.name?' <span style="font-size:10px;color:#2563eb">(vous)</span>':''}</div>
            <div style="font-size:11px;color:#888;margin-top:2px">${l.courses} course(s)</div>
          </div>
          <div style="font-size:15px;font-weight:800;color:#2563eb">${fmt(l.ca)}</div>
        </div>`).join('')
        : '<div style="text-align:center;padding:24px;color:#999;font-size:13px">Aucun chauffeur dans cette société</div>'}

      <div style="font-size:13px;font-weight:800;color:#111;margin:18px 0 8px">👥 Mes chauffeurs</div>
      ${mesChauffeurs.length ? mesChauffeurs.map(ch => {
        const nomCh = ch.prenom + (ch.nom ? ' '+ch.nom : '');
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:#f8f9fa;border:1px solid #e8eaed;border-radius:10px;margin-bottom:8px">
          <div style="min-width:0;flex:1">
            <div style="font-size:13px;font-weight:700;color:#111">${E(nomCh)}${ch.gerant?' <span style="font-size:9px;color:#2563eb">👔</span>':''}</div>
            <div style="font-size:11px;color:#888;margin-top:2px">${E(ch.tel||'—')}${ch.email?' · '+E(ch.email):''}</div>
          </div>
          <button onclick="gerantEditChauffeur('${ch._id}')" style="background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;padding:6px 10px;font-size:12px;color:#2563eb;cursor:pointer;flex-shrink:0">✏️</button>
          ${!ch.gerant ? `<button onclick="gerantArchiveChauffeur('${ch._id}','${JA(nomCh)}')" style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:6px 10px;font-size:12px;color:#dc2626;cursor:pointer;flex-shrink:0">🗄️</button>` : ''}
        </div>`;
      }).join('') : '<div style="text-align:center;padding:14px;color:#999;font-size:12px">Aucun chauffeur</div>'}

      <div style="font-size:13px;font-weight:800;color:#111;margin:18px 0 8px">🚐 Véhicule du jour par chauffeur</div>
      ${mesChauffeurs.length ? mesChauffeurs.map(ch => {
        const nomCh = ch.prenom + (ch.nom ? ' '+ch.nom : '');
        const options = '<option value="">— Aucun —</option>' + mesVans.map(v => {
          const lbl = `${v.marque||''} ${v.modele||''}${v.immat?' · '+v.immat:''}`.trim();
          const val = v.immat || v._id;
          return `<option value="${E(val)}"${ch.vehImmatJour===val?' selected':''}>${E(lbl)}</option>`;
        }).join('');
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;background:#f8f9fa;border:1px solid #e8eaed;border-radius:10px;margin-bottom:8px">
          <div style="font-size:13px;font-weight:700;color:#111;flex-shrink:0">${E(nomCh)}</div>
          <select onchange="gerantSetVan('${ch._id}', this.value)" style="flex:1;max-width:220px;background:#fff;border:1px solid #d1d5db;border-radius:8px;padding:8px;font-size:12px;color:#111">${options}</select>
        </div>`;
      }).join('') : ''}
      ${mesVans.length===0 ? '<div style="text-align:center;padding:14px;color:#999;font-size:12px">Aucun véhicule rattaché à votre société.<br>Demandez à MOBILEA de renseigner le champ « Société » sur vos véhicules.</div>' : ''}

      <div style="font-size:13px;font-weight:800;color:#111;margin:18px 0 8px">Courses du mois</div>
      ${coursesSoc.length ? coursesSoc.sort((a,b)=>(b.datetime||'').localeCompare(a.datetime||'')).slice(0,50).map(c => {
        const d = c.datetime ? c.datetime.slice(8,10)+'/'+c.datetime.slice(5,7) : '—';
        const h = c.datetime ? c.datetime.slice(11,16) : '';
        return `<div style="padding:10px 12px;background:#fff;border:1px solid #e8eaed;border-radius:8px;margin-bottom:6px">
          <div style="display:flex;justify-content:space-between;gap:8px">
            <div style="min-width:0;flex:1">
              <div style="font-size:12px;font-weight:700;color:#111">${E(c.chauffeur||'—')}</div>
              <div style="font-size:11px;color:#888;margin-top:2px">${d} ${h} • ${E((c.depart||c.lieu||'').slice(0,22))} &rarr; ${E((c.arrivee||c.duree||'').slice(0,22))}</div>
            </div>
            <div style="font-size:13px;font-weight:800;color:#2563eb;flex-shrink:0">${fmt(c.prixChauffeur)}</div>
          </div>
        </div>`;
      }).join('') : '<div style="text-align:center;padding:20px;color:#999;font-size:12px">Aucune course terminée ce mois-ci</div>'}
    </div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if(e.target === ov) ov.remove(); };
};

// Le gérant attribue un véhicule du jour à un de SES chauffeurs.
// Sécurité : on vérifie que le chauffeur cible ET le van appartiennent bien à
// la société du gérant — impossible de toucher à un autre périmètre.
// ── GESTION DES CHAUFFEURS PAR LE GÉRANT ────────────────────────────────────
// Le gérant ajoute/modifie ses chauffeurs. La société est IMPOSÉE (la sienne),
// il ne peut pas créer un chauffeur pour une autre société. Formulaire simplifié
// (pas de permissions admin), cloisonné à son périmètre.
window.gerantEditChauffeur = function(id) {
  if(SESSION.role!=='chauffeur' || !SESSION.gerant) { showToast('Accès non autorisé', true); return; }
  if(!gOpt('chauffeurs')) { showToast('Option « Ajouter des chauffeurs » non activée par l\'administrateur', true); return; }
  const g = window._gerantData; if(!g) return;
  let ch = {};
  if(id) {
    ch = (g.mesChauffeurs||[]).find(x => x._id === id);
    if(!ch) { showToast('Chauffeur hors de votre société', true); return; }
  }
  const ov = document.createElement('div');
  ov.id = 'gerant-ch-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:18px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;max-width:420px;width:100%;padding:22px;max-height:90vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800;color:#111">${id?'Modifier':'Ajouter'} un chauffeur</div>
        <button onclick="document.getElementById('gerant-ch-ov').remove()" style="background:#f1f3f5;border:none;border-radius:50%;width:30px;height:30px;cursor:pointer">✕</button>
      </div>
      <div style="font-size:11px;color:#2563eb;background:#eff6ff;border-radius:8px;padding:8px 10px;margin-bottom:14px">👔 Société : <b>${E(g.socNom)}</b> (imposée)</div>
      <input type="hidden" id="gch-id" value="${id||''}">
      <div style="margin-bottom:10px"><label style="font-size:12px;color:#555;display:block;margin-bottom:4px">Prénom *</label><input id="gch-prenom" value="${E(ch.prenom||'')}" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-size:14px;box-sizing:border-box"></div>
      <div style="margin-bottom:10px"><label style="font-size:12px;color:#555;display:block;margin-bottom:4px">Nom</label><input id="gch-nom" value="${E(ch.nom||'')}" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-size:14px;box-sizing:border-box"></div>
      <div style="margin-bottom:10px"><label style="font-size:12px;color:#555;display:block;margin-bottom:4px">Téléphone</label><input id="gch-tel" value="${E(ch.tel||'')}" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-size:14px;box-sizing:border-box"></div>
      <div style="margin-bottom:10px"><label style="font-size:12px;color:#555;display:block;margin-bottom:4px">Email (pour sa connexion)</label><input id="gch-email" type="email" value="${E(ch.email||'')}" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-size:14px;box-sizing:border-box"></div>
      ${id
        ? `<input type="hidden" id="gch-pass" value=""><div style="margin-bottom:16px"><button type="button" onclick="gerantResetMdpChauffeur('${id}')" style="width:100%;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;padding:11px;color:#334155;font-size:13px;font-weight:700;cursor:pointer">📧 Lui envoyer un lien pour changer son mot de passe</button></div>`
        : `<div style="margin-bottom:16px"><label style="font-size:12px;color:#555;display:block;margin-bottom:4px">Mot de passe * <span style="color:#888">(à lui communiquer — il n'est pas conservé dans l'application)</span></label><input id="gch-pass" type="text" autocomplete="off" placeholder="min. 6 caractères" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-size:14px;box-sizing:border-box"></div>`}
      <button onclick="gerantSaveChauffeur()" style="width:100%;background:#2563eb;border:none;border-radius:10px;padding:13px;color:#fff;font-size:14px;font-weight:800;cursor:pointer">Enregistrer</button>
      <div id="gch-err" style="color:#dc2626;font-size:12px;margin-top:10px;text-align:center"></div>
    </div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if(e.target===ov) ov.remove(); };
};

// ── Service sécurisé des abonnements (création de chauffeurs et de véhicules, quotas) ──
// La création passe par le service : il vérifie la société, l'abonnement et la capacité (faille F3 fermée).
const ABO_SERVICE_URL = 'https://abonnements.mobilea-app.com/';   // c43 : adresse MOBILEA (pare-feu)
window.aboService = window.aboService || async function(corps) {
  const idToken = await getAuthToken();
  const r = await fetch(ABO_SERVICE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ idToken: idToken }, corps || {})) });
  let d = {}; try { d = await r.json(); } catch(e) {}
  if (!r.ok) { const e = new Error((d && d.message) || 'Service indisponible'); e.code = (d && d.erreur) || 'erreur'; e.status = r.status; throw e; }
  return d;
};
// Message lisible pour un refus du service.
window.aboMessage = window.aboMessage || function(e) {
  if (!e) return 'Erreur — réessayez.';
  if (e.code === 'capacite' || e.code === 'droit_absent' || e.code === 'email_deja_utilise' || e.code === 'fiche_incomplete' || e.code === 'vehicule_incomplet') return e.message;
  if (e.code === 'session_invalide') return 'Session expirée : reconnectez-vous.';
  return 'Service indisponible — réessayez dans un instant.';
};

window.gerantSaveChauffeur = async function() {
  if(SESSION.role!=='chauffeur' || !SESSION.gerant) { showToast('Accès non autorisé', true); return; }
  // SÉCURITÉ : ajouter / modifier un chauffeur n'est possible que si l'admin a
  // coché l'option « Ajouter des chauffeurs » (vérifiée aussi par le serveur).
  if(!gOpt('chauffeurs')) { showToast('Option « Ajouter des chauffeurs » non activée par l\'administrateur', true); return; }
  const g = window._gerantData; if(!g) return;
  const id = document.getElementById('gch-id').value;
  const prenom = document.getElementById('gch-prenom').value.trim();
  const nom = document.getElementById('gch-nom').value.trim();
  const tel = document.getElementById('gch-tel').value.trim();
  const email = document.getElementById('gch-email').value.trim().toLowerCase();
  const pass = (document.getElementById('gch-pass').value||'').trim();
  const err = document.getElementById('gch-err');
  err.textContent = '';
  if(!prenom) { err.textContent='Le prénom est obligatoire.'; return; }
  if(!g.socNom) { err.textContent='Aucune société associée à votre compte.'; return; }

  const data = {
    prenom: sanitize(prenom,50), nom: sanitize(nom,50), tel: sanitize(tel,20),
    soc_nom: g.socNom,          // société IMPOSÉE (celle du gérant)
    soustraitant: true,
    updatedAt: new Date().toISOString(),
  };

  try {
    if(id) {
      // ── MODIFICATION : le chauffeur DOIT appartenir à sa société ──
      const existant = (g.mesChauffeurs||[]).find(x => x._id === id);
      if(!existant) { err.textContent='Chauffeur hors de votre société.'; return; }
      // L'email de connexion ne se change pas ici (il est lié au compte).
      if(email && email !== String(existant.email||'').trim().toLowerCase() && existant.uid) {
        err.textContent = 'L\'email de connexion ne peut pas être modifié ici — contactez MOBILEA.'; return;
      }
      if(email && !existant.uid) data.email = sanitize(email,100);
      await gRest('PATCH', 'chauffeurs/' + id, data);
    } else {
      // ── CRÉATION : compte de connexion, puis fiche + rôle par le SERVICE ──
      // Le service vérifie la société, l'abonnement et la capacité ; l'application
      // ne crée plus elle-même ni la fiche ni le rôle (faille F3 fermée).
      if(!email || !isValidEmail(email)) { err.textContent='Un email valide est obligatoire (il sert à sa connexion).'; return; }
      if(pass.length < 8) { err.textContent='Mot de passe : min. 8 caractères.'; return; }
      // DOUBLON : contrôle par les index tenus par l'admin (toutes sociétés).
      {
        const _tc = (typeof telCle === 'function') ? telCle(tel) : '';
        if(_tc && (g.mesChauffeurs||[]).some(c => !c.archived && telCle(c.tel) === _tc)) { err.textContent='Un chauffeur existe déjà avec ce numéro de téléphone.'; return; }
        try {
          const _ke = (typeof cleEmailChauffeur === 'function') ? cleEmailChauffeur(email) : '';
          if(_ke && (await gRest('GET', 'chauffeur_email/' + _ke))) { err.textContent='Un chauffeur existe déjà avec cet email.'; return; }
          if(_tc && (await gRest('GET', 'chauffeur_tel/' + _tc))) { err.textContent='Un chauffeur existe déjà avec ce numéro de téléphone.'; return; }
        } catch(e) {}
      }
      // CAPACITÉ : vérifiée AVANT de créer le compte de connexion (message clair, aucun compte inutile).
      err.style.color = '#2563eb'; err.textContent = 'Vérification de votre abonnement…';
      try {
        const etat = await aboService({ action: 'etat' });
        const cap = etat && etat.capacite && etat.capacite.chauffeurs;
        if(cap && cap.creationPermise === false) { err.style.color = '#dc2626'; err.textContent = cap.message || 'Capacité de votre abonnement atteinte.'; return; }
      } catch(ex) { err.style.color = '#dc2626'; err.textContent = aboMessage(ex); return; }
      if(!(window.firebase && typeof firebaseConfig !== 'undefined')) { err.style.color = '#dc2626'; err.textContent='Service de comptes indisponible. Réessayez.'; return; }
      err.textContent = 'Création du compte…';
      // 1) Compte de connexion (application secondaire : ne déconnecte pas le gérant)
      let nvUid = '';
      const secApp = firebase.initializeApp(firebaseConfig, 'SecGer_' + Date.now());
      try {
        const cred = await secApp.auth().createUserWithEmailAndPassword(email, pass);
        nvUid = (cred && cred.user && cred.user.uid) || '';
      } catch(ex) {
        err.style.color = '#dc2626';
        err.textContent = (ex && ex.code === 'auth/email-already-in-use') ? 'Cet email a déjà un compte. Utilisez un autre email ou contactez MOBILEA.'
          : (ex && ex.code === 'auth/weak-password') ? 'Mot de passe trop faible.'
          : 'Création du compte impossible. Réessayez.';
        try { await secApp.delete(); } catch(e){}
        return;
      }
      try { await secApp.auth().signOut(); } catch(e){}
      try { await secApp.delete(); } catch(e){}
      err.style.color = '#dc2626';
      if(!nvUid) { err.textContent='Création du compte impossible. Réessayez.'; return; }
      // 2) Fiche + rôle par le service (le mot de passe n'est JAMAIS envoyé ni enregistré)
      err.style.color = '#2563eb'; err.textContent = 'Enregistrement du chauffeur…';
      try {
        await aboService({ action: 'rattacher_chauffeur', uid: nvUid, fiche: { prenom: data.prenom, nom: data.nom, tel: data.tel, email: sanitize(email,100) } });
      } catch(ex) {
        err.style.color = '#dc2626';
        err.textContent = aboMessage(ex) + ' — Le compte de connexion a été créé sans accès : contactez MOBILEA pour le rattacher.';
        return;
      }
      err.style.color = '#dc2626';
    }
    try { fbInvalidate('chauffeurs'); } catch(e){}
    gJT('Chauffeur enregistré ✓');
    document.getElementById('gerant-ch-ov')?.remove();
    document.getElementById('gerant-panel-ov')?.remove();
    setTimeout(()=>{ try{renderGerantChauffeurs();}catch(e){} }, 300);
  } catch(e) {
    err.style.color = '#dc2626';
    err.textContent = (e && (e.status === 401 || e.status === 403)) ? 'Refusé par le serveur — option non activée, ou règles de sécurité pas à jour.' : 'Erreur d\'enregistrement.';
  }
};

// Envoie au chauffeur un email pour définir un nouveau mot de passe.
window.gerantResetMdpChauffeur = async function(id) {
  if(!gOpt('chauffeurs')) { showToast('Option non activée par l\'administrateur', true); return; }
  const g = window._gerantData; if(!g) return;
  const ch = (g.mesChauffeurs||[]).find(x => x._id === id);
  if(!ch || !ch.email) { showToast('Ce chauffeur n\'a pas d\'email de connexion', true); return; }
  if(!confirm('Envoyer à ' + ch.email + ' un lien pour changer son mot de passe ?')) return;
  try { await mdpEnvoyerVia(window.fbAuth, String(ch.email).trim()); showToast('📧 Email envoyé à ' + ch.email); }
  catch(e) { showToast('Envoi impossible — vérifiez l\'email', true); }
};

window.gerantArchiveChauffeur = async function(id, nom) {
  if(SESSION.role!=='chauffeur' || !SESSION.gerant) { showToast('Accès non autorisé', true); return; }
  if(!gOpt('chauffeurs')) { showToast('Option « Ajouter des chauffeurs » non activée par l\'administrateur', true); return; }
  const g = window._gerantData; if(!g) return;
  const ch = (g.mesChauffeurs||[]).find(x => x._id === id);
  if(!ch) { showToast('Chauffeur hors de votre société', true); return; }
  if(ch.gerant) { showToast('Impossible d\'archiver le gérant', true); return; }
  if(!confirm(`Archiver ${nom} ? Il n'apparaîtra plus dans la liste active.`)) return;
  try {
    await gRest('PATCH', 'chauffeurs/' + id, { archived: true, archivedAt: new Date().toISOString(), archivedBy: SESSION.name, soc_nom: ch.soc_nom || g.socNom });
    try { fbInvalidate('chauffeurs'); } catch(e){}
    gJT('Chauffeur archivé ✓');
    document.getElementById('gerant-panel-ov')?.remove();
    setTimeout(()=>{ try{renderGerantChauffeurs();}catch(e){} }, 300);
  } catch(e) { showToast('Erreur', true); }
};

function estZoneChessy(adresse) {
  const s = (adresse||'').toLowerCase();
  return s.includes('chessy') || s.includes('disney') || s.includes('77700')
      || s.includes('val d\'europe') || s.includes('val d europe') || s.includes('serris');
}
function estZoneLoin(adresse) {
  const s = (adresse||'').toLowerCase();
  return s.includes('paris') || s.includes('cdg') || s.includes('roissy')
      || s.includes('charles de gaulle') || s.includes('orly') || s.includes('aeroport')
      || s.includes('aéroport') || s.includes('beauvais') || s.includes('gare');
}
// NOTE : calcHeuresParJour() a ete SUPPRIMEE. Elle estimait les heures a partir
// des horodatages de courses en ajoutant une marge selon la zone geographique.
// Resultat systematiquement faux des qu'un chauffeur oubliait un changement de
// statut, ou qu'une course sortait des zones prevues. Les heures proviennent
// desormais du noeud /pointages : le chauffeur pointe lui-meme son debut et sa
// fin de journee (bloc "Ma journee"), ou un admin les saisit dans la page
// "Pointage & Vehicules". Une seule source de verite.

// ── PAGES GÉRANT : mes chauffeurs (avec CA) & mes véhicules ──────────────────
// Relit Firebase (les listes D.* sont vidées pour le rôle chauffeur) et calcule
// le CA individuel de chaque chauffeur + le CA global de la société (mois en cours).
async function loadGerantData() {
  const socNom = (SESSION.socNom||'').trim();
  if(!socNom) return null;
  let chauffeurs = [], vehicules = [], courses = [];
  try { chauffeurs = await fbGet('chauffeurs') || []; } catch(e){}
  try { vehicules = await fbGet('vehicules') || []; } catch(e){}
  try { courses = await fbGet('courses') || []; } catch(e){}
  const mesChauffeurs = chauffeurs.filter(ch => (ch.soc_nom||'').trim() === socNom && !ch.archived);
  const noms = mesChauffeurs.map(ch => ch.prenom + (ch.nom ? ' '+ch.nom : ''));
  // Un véhicule appartient à la société si son champ "societe" correspond, OU
  // s'il est rattaché à l'un des chauffeurs de la société (au cas où le champ
  // société du véhicule n'aurait pas été renseigné par l'admin).
  const mesVehicules = vehicules.filter(v =>
    (v.societe||'').trim() === socNom ||
    (v.chauffeur && noms.includes(v.chauffeur))
  );
  const mois = new Date().toISOString().slice(0,7);
  // CA par chauffeur (courses terminées/payées du mois) + détail par type
  const caParNom = {};
  noms.forEach(n => caParNom[n] = { courses:0, ca:0, transferts:0, caTransferts:0, mad:0, caMad:0, detail:[] });
  courses.forEach(c => {
    if(noms.includes(c.chauffeur) && ['terminee','payee'].includes(c.statut) && (c.datetime||'').slice(0,7)===mois) {
      const p = parseFloat(c.prixChauffeur||0)||0;
      const l = caParNom[c.chauffeur];
      l.courses++; l.ca += p;
      if(c.type === 'mad') { l.mad++; l.caMad += p; }
      else { l.transferts++; l.caTransferts += p; }
      // garder le détail de chaque course pour la vue détaillée
      l.detail.push({
        date: c.datetime||'',
        type: c.type==='mad' ? 'Mise à disposition' : 'Transfert',
        trajet: (c.depart||c.lieu||'?') + ' → ' + (c.arrivee||'?'),
        client: c.client||'',
        prix: p
      });
    }
  });
  // trier le détail de chaque chauffeur par date (récent d'abord)
  noms.forEach(n => caParNom[n].detail.sort((a,b)=>(b.date||'').localeCompare(a.date||'')));
  window._gerantData = { socNom, mesChauffeurs, mesVans: mesVehicules };
  const _result = { socNom, mesChauffeurs, mesVehicules, caParNom };
  window._gerantCache = _result;
  return _result;
}

async function renderGerantChauffeurs() {
  if(!SESSION.gerant) return;
  const cont = document.getElementById('gc-list');
  const cnt = document.getElementById('gc-count');
  if(!cont) return;
  cont.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">Chargement…</div>';
  try {
  // Formateur monétaire local (fmt n'est pas global dans cette app)
  const fmt = p => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(p||0);
  const g = await loadGerantData();
  if(!g) { cont.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">Aucune société associée à votre compte.</div>'; return; }

  const caGlobal = Object.values(g.caParNom).reduce((s,l)=>s+l.ca,0);
  const nbGlobal = Object.values(g.caParNom).reduce((s,l)=>s+l.courses,0);
  if(cnt) cnt.textContent = g.mesChauffeurs.length;

  const lignes = g.mesChauffeurs.map(ch => {
    const nom = ch.prenom + (ch.nom?' '+ch.nom:'');
    const ca = g.caParNom[nom] || {courses:0, ca:0, transferts:0, caTransferts:0, mad:0, caMad:0, detail:[]};
    return { ch, nom, ca:ca.ca, courses:ca.courses, ca_obj:ca };
  }).sort((a,b)=>b.ca-a.ca);

  cont.innerHTML = `
    <div style="background:linear-gradient(135deg,#2563eb,#3b82f6);border-radius:14px;padding:18px;margin-bottom:16px;color:#fff">
      <div style="font-size:12px;opacity:0.9">CA global société — mois en cours</div>
      <div style="font-size:30px;font-weight:800;font-family:'Inter',sans-serif">${fmt(caGlobal)}</div>
      <div style="font-size:12px;opacity:0.9;margin-top:2px">${nbGlobal} course(s) • ${g.mesChauffeurs.length} chauffeur(s)</div>
    </div>
    ${gOpt('chauffeurs') ? '<button onclick="gerantEditChauffeur(\'\')" class="btn btn-p" style="width:100%;justify-content:center;margin-bottom:12px"><i class="fas fa-user-plus"></i> Ajouter un chauffeur</button>' : ''}
    <div style="position:relative;margin-bottom:12px">
      <i class="fas fa-search" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:13px"></i>
      <input id="gc-search" type="text" placeholder="Rechercher un chauffeur…" oninput="filterGerantChauffeurs(this.value)" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:10px;padding:11px 11px 11px 38px;color:var(--white);font-size:14px;box-sizing:border-box">
    </div>
    <div id="gc-inner">
    ${lignes.map(l => `
      <div class="gc-row" data-nom="${E(l.nom.toLowerCase())}" data-tel="${E((l.ch.tel||'').toLowerCase())}" style="background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:14px;margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
          <div style="min-width:0;flex:1">
            <div style="font-size:14px;font-weight:700;color:var(--white)">${E(l.nom)}${l.ch.gerant?' <span style="font-size:10px;color:#3b82f6">👔 vous</span>':''}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:3px">${E(l.ch.tel||'—')}${l.ch.email?' · '+E(l.ch.email):''}</div>
            <div style="display:flex;gap:10px;margin-top:6px;flex-wrap:wrap">
              <span style="font-size:11px;color:var(--muted2)">🚗 ${l.ca_obj.transferts} transfert(s) · ${fmt(l.ca_obj.caTransferts)}</span>
              <span style="font-size:11px;color:var(--muted2)">⏱ ${l.ca_obj.mad} MAD · ${fmt(l.ca_obj.caMad)}</span>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-size:16px;font-weight:800;color:#3b82f6">${fmt(l.ca)}</div>
            <div style="font-size:10px;color:var(--muted)">${l.courses} course(s)</div>
            <div style="display:flex;gap:4px;margin-top:6px">
              <button class="btn btn-ghost btn-xs" onclick='gerantVoirDetailGains(${JSON.stringify(l.nom)})' style="color:#3b82f6" title="Détail des gains" aria-label="Détail des gains"><i class="fas fa-list" aria-hidden="true"></i></button>
              <button class="btn btn-ghost btn-xs" onclick="gerantVoirHeures('${l.ch._id}','${JA(l.nom)}')" style="color:#2563eb" aria-label="Horaires"><i class="fas fa-clock" aria-hidden="true"></i></button>
              ${gOpt('chauffeurs')?`<button class="btn btn-ghost btn-xs" onclick="gerantEditChauffeur('${l.ch._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>`:''}
              ${(gOpt('chauffeurs') && !l.ch.gerant)?`<button class="btn btn-ghost btn-xs" onclick="gerantArchiveChauffeur('${l.ch._id}','${JA(l.nom)}')" style="color:#dc2626" aria-label="Archiver"><i class="fas fa-archive" aria-hidden="true"></i></button>`:''}
            </div>
          </div>
        </div>
        <!-- ATTRIBUTION DU VEHICULE DU JOUR : le selecteur existait uniquement
             dans un panneau (openGerantPanel) qui n'etait appele nulle part, donc
             inaccessible. Il est desormais sur chaque ligne de cette page. -->
        <div style="display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border2)">
          <span style="font-size:11px;color:var(--muted);flex-shrink:0">🚐 Véhicule du jour</span>
          <select onchange="gerantSetVan('${l.ch._id}', this.value)" style="flex:1;min-width:0;background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:7px 9px;font-size:12px;color:var(--white)">
            <option value="">— Aucun —</option>
            ${(g.mesVehicules||[]).map(v => {
              const lbl = `${v.marque||''} ${v.modele||''}${v.immat?' · '+v.immat:''}`.trim();
              const val = v.immat || v._id;
              return `<option value="${E(val)}"${l.ch.vehImmatJour===val?' selected':''}>${E(lbl||'Véhicule')}</option>`;
            }).join('')}
          </select>
        </div>
      </div>`).join('')}
    ${(g.mesVehicules||[]).length===0?'<div style="background:var(--orange-dim);border:1px solid rgba(240,147,74,0.4);border-radius:10px;padding:11px 13px;font-size:12px;color:var(--orange);margin-bottom:10px"><i class="fas fa-info-circle"></i> Aucun véhicule rattaché à votre société — demandez à MOBILEA de renseigner le champ « Société » sur vos véhicules.</div>':''}
    </div>
    ${lignes.length===0?'<div style="text-align:center;padding:24px;color:var(--muted)">Aucun chauffeur dans votre société.</div>':''}
    <div id="gc-noresult" style="display:none;text-align:center;padding:24px;color:var(--muted)">Aucun chauffeur trouvé.</div>`;
  } catch(err) {
    cont.innerHTML = `<div style="text-align:center;padding:20px;color:#dc2626">Erreur d'affichage : ${E(String(err&&err.message?err.message:err))}</div>`;
  }
}
window.renderGerantChauffeurs = renderGerantChauffeurs;

// Détail des gains d'un chauffeur : liste de toutes ses courses du mois avec
// date, type (transfert / MAD), trajet, client et montant. Vue lecture seule.
window.gerantVoirDetailGains = async function(nom) {
  const fmt = p => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:2}).format(p||0);
  // Recharger systématiquement les données à jour pour cette popup.
  const g = await loadGerantData();
  const ca = (g && g.caParNom && g.caParNom[nom]) || {courses:0,ca:0,transferts:0,caTransferts:0,mad:0,caMad:0,detail:[]};
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:600;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border-radius:18px;width:100%;max-width:560px;max-height:88vh;overflow:hidden;display:flex;flex-direction:column">'
    + '<div style="padding:16px 20px;border-bottom:1px solid var(--border2);display:flex;align-items:center;justify-content:space-between">'
    + '<div><div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800;color:var(--white)">💰 Gains — '+E(nom)+'</div>'
    + '<div style="font-size:12px;color:var(--muted);margin-top:2px">Mois en cours</div></div>'
    + '<button onclick="this.closest(\'div[style*=fixed]\').remove()" style="background:var(--card2);border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer;color:var(--white)">✕</button>'
    + '</div>'
    // Résumé en 3 blocs
    + '<div style="display:flex;gap:8px;padding:14px 20px;border-bottom:1px solid var(--border2)">'
    + '<div style="flex:1;background:var(--dark);border-radius:10px;padding:10px;text-align:center"><div style="font-size:18px;font-weight:800;color:#3b82f6">'+fmt(ca.ca)+'</div><div style="font-size:10px;color:var(--muted)">Total ('+ca.courses+')</div></div>'
    + '<div style="flex:1;background:var(--dark);border-radius:10px;padding:10px;text-align:center"><div style="font-size:16px;font-weight:700;color:var(--white)">'+fmt(ca.caTransferts)+'</div><div style="font-size:10px;color:var(--muted)">🚗 '+ca.transferts+' transfert(s)</div></div>'
    + '<div style="flex:1;background:var(--dark);border-radius:10px;padding:10px;text-align:center"><div style="font-size:16px;font-weight:700;color:var(--white)">'+fmt(ca.caMad)+'</div><div style="font-size:10px;color:var(--muted)">⏱ '+ca.mad+' MAD</div></div>'
    + '</div>'
    // Liste détaillée
    + '<div style="overflow-y:auto;padding:12px 16px;flex:1">'
    + (ca.detail.length ? ca.detail.map(d => {
        const dt = d.date ? new Date(d.date).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : '—';
        return '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:11px 0;border-bottom:1px solid var(--border2)">'
          + '<div style="min-width:0;flex:1">'
          + '<div style="font-size:12px;font-weight:600;color:var(--white)">'+E(d.trajet)+'</div>'
          + '<div style="font-size:11px;color:var(--muted);margin-top:2px">'+dt+' · '+d.type+(d.client?' · '+E(d.client):'')+'</div>'
          + '</div>'
          + '<div style="font-size:14px;font-weight:700;color:#3b82f6;flex-shrink:0">'+fmt(d.prix)+'</div>'
          + '</div>';
      }).join('') : '<div style="text-align:center;padding:24px;color:var(--muted)">Aucune course terminée ce mois.</div>')
    + '</div></div>';
  document.body.appendChild(ov);
};

// Filtre en temps réel la liste des chauffeurs du gérant (nom ou téléphone)
window.filterGerantChauffeurs = function(q) {
  q = (q||'').toLowerCase().trim();
  const rows = document.querySelectorAll('#gc-inner .gc-row');
  let visibles = 0;
  rows.forEach(r => {
    const nom = r.getAttribute('data-nom')||'';
    const tel = r.getAttribute('data-tel')||'';
    const match = !q || nom.includes(q) || tel.includes(q);
    r.style.display = match ? '' : 'none';
    if(match) visibles++;
  });
  const nores = document.getElementById('gc-noresult');
  if(nores) nores.style.display = (visibles===0 && rows.length>0) ? 'block' : 'none';
};

async function renderGerantVehicules() {
  if(!SESSION.gerant) return;
  const cont = document.getElementById('gv-list');
  const cnt = document.getElementById('gv-count');
  if(!cont) return;
  cont.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">Chargement…</div>';
  const g = await loadGerantData();
  if(!g) { cont.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">Aucune société associée.</div>'; return; }
  if(cnt) cnt.textContent = g.mesVehicules.length;
  // Option « Ajouter des véhicules » (activée par l'admin) : bouton d'ajout.
  const _gvOpt = gOpt('vehicules');
  try { const info = cont.previousElementSibling; if(info && /contactez MOBILEA/.test(info.textContent||'')) info.style.display = _gvOpt ? 'none' : ''; } catch(e){}
  const _gvAjout = _gvOpt ? '<button onclick="gvehEditer(\'\')" class="btn btn-p" style="width:100%;justify-content:center;margin-bottom:12px"><i class="fas fa-plus"></i> Ajouter un véhicule</button>' : '';

  if(!g.mesVehicules.length) {
    if(_gvOpt) { cont.innerHTML = _gvAjout + '<div style="text-align:center;padding:24px;color:var(--muted)">Aucun véhicule enregistré.</div>'; return; }
    cont.innerHTML = '<div style="text-align:center;padding:24px;color:var(--muted)"><i class="fas fa-car" style="font-size:28px;opacity:0.3"></i><p style="margin-top:10px">Aucun véhicule enregistré pour votre société.</p><p style="font-size:12px">Contactez MOBILEA pour en ajouter.</p></div>';
    return;
  }
  cont.innerHTML = _gvAjout + g.mesVehicules.map(v => {
    // Qui utilise ce van aujourd'hui ? Comparaison normalisée (trim + majuscules)
    // pour tolérer espaces/casse invisibles dans les immatriculations.
    const norm = s => String(s||'').trim().toUpperCase().replace(/\s+/g,'');
    const vImm = norm(v.immat), vId = norm(v._id);
    const util = g.mesChauffeurs.find(ch => {
      const vj = norm(ch.vehImmatJour);
      return vj && (vj === vImm || vj === vId);
    });
    return `<div style="background:var(--card);border:1px solid var(--border2);border-radius:12px;padding:14px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div>
          <div style="font-size:14px;font-weight:700;color:var(--white)">${E(v.marque||'')} ${E(v.modele||'')}</div>
          <div style="font-size:12px;color:var(--muted);margin-top:2px">${v.immat?'🔖 '+E(v.immat):''}${v.type?' · '+E(v.type):''}${v.annee?' · '+E(v.annee):''}</div>
          ${v.motorisation?`<div style="font-size:11px;color:#16a34a;margin-top:2px">🌱 ${E(co2MotoNom(v.motorisation))}${v.consoL?' · '+E(String(v.consoL).replace('.',','))+' L/100':''}${v.consoKwh?' · '+E(String(v.consoKwh).replace('.',','))+' kWh/100':''}</div>`:''}
          ${(_gvOpt && (v.societe||'').trim() === g.socNom) ? `<div style="display:flex;gap:6px;margin-top:8px"><button class="btn btn-ghost btn-xs" onclick="gvehEditer('${v._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i> Modifier</button><button class="btn btn-ghost btn-xs" style="color:#dc2626" onclick="gvehSupprimer('${v._id}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button></div>` : ''}
          ${util?`<div style="font-size:11px;color:#3b82f6;margin-top:4px">🚐 Aujourd'hui : ${E(util.prenom+(util.nom?' '+util.nom:''))}</div>`:'<div style="font-size:11px;color:var(--muted);margin-top:4px">Non attribué</div>'}
        </div>
      </div>
    </div>`;
  }).join('');
}
window.renderGerantVehicules = renderGerantVehicules;

// ══════════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════════
// GÉRANT — Mes transferts : voir et gérer les transferts qu'il a créés
// (attribués à ses chauffeurs OU proposés au réseau).
// ══════════════════════════════════════════════════════════════════════
window.renderGerantTransferts = async function(){
  if(!gerantAccesTransferts()){ showToast('Accès non autorisé', true); return; }
  var courses=[];
  try { fbInvalidate('courses'); } catch(e){} // toujours lire l'état LIVE (un chauffeur a pu accepter)
  try { courses = await fbGet('courses') || []; } catch(e){}
  try { courses = await gPrivFusionListe(courses); } catch(e){} // prix client privés du gérant
  var moi = (SESSION.name||'').trim();
  var soc = (SESSION.socNom||'').trim();
  var mine = courses.filter(function(c){
    return (c.createdBy||'').trim()===moi
      || (c.ouvertePar||'').trim()===moi
      || (c.creePar==='gerant' && (c.soc_nom||'').trim()===soc && soc);
  }).sort(function(a,b){ return (b.datetime||'').localeCompare(a.datetime||''); });
  var box = document.getElementById('gt-list');
  var cnt = document.getElementById('gt-count');
  if(cnt) cnt.textContent = mine.length;
  if(!box) return;
  var _gxBarre = '<div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button onclick="gxOuvrir()" class="btn btn-s btn-sm"><i class="fas fa-file-excel" style="color:#16a34a"></i> Excel — importer / exporter</button></div>';
  if(!mine.length){ box.innerHTML = _gxBarre + '<div style="padding:24px;text-align:center;color:var(--muted);font-size:13px">Aucun transfert créé pour le moment.<br>Créez-en un depuis « Nouveau transfert ».</div>'; return; }
  // Fiches chauffeurs + véhicules → pour afficher le contact du chauffeur qui a
  // accepté (téléphone, immatriculation, société…).
  var _chx=[], _veh=[];
  try { _chx = await fbGet('chauffeurs') || []; } catch(e){}
  try { _veh = await fbGet('vehicules') || []; } catch(e){}
  var chauByName = {}; _chx.forEach(function(d){ chauByName[(d.prenom+(d.nom?' '+d.nom:'')).trim()] = d; });
  var immatByChau = {}; _veh.forEach(function(v){ if(v.chauffeur && v.immat && !immatByChau[(v.chauffeur||'').trim()]) immatByChau[(v.chauffeur||'').trim()]=v.immat; });
  var contactHtml = function(c){
    if(!c.chauffeur) return '';
    var d = chauByName[(c.chauffeur||'').trim()] || {};
    var tel = (d.tel||c.chauffeurTel||'').trim();
    var telDigits = tel.replace(/[^+0-9]/g,'');
    var immat = (d.vehImmatJour||c.vehImmat||c.immat||immatByChau[(c.chauffeur||'').trim()]||'').trim();
    var vehLbl = {berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'Van PMR',limousine:'Limousine'}[d.vehicule||c.vehicule]||'';
    var soc = (d.soc_nom||'').trim(), vtc = (d.carteVtc||'').trim();
    var rows = '';
    if(tel) rows += '<div style="color:var(--muted)">📞 Tél : <span style="color:var(--white);font-weight:700">'+E(tel)+'</span></div>';
    if(immat||vehLbl) rows += '<div style="color:var(--muted)">🚗 Véhicule : <span style="color:var(--white);font-weight:700">'+E(vehLbl)+(immat?(vehLbl?' · ':'')+E(immat):'')+'</span></div>';
    if(soc) rows += '<div style="color:var(--muted)">🏢 Société : <span style="color:var(--white);font-weight:700">'+E(soc)+'</span></div>';
    if(vtc) rows += '<div style="color:var(--muted)">🪪 Carte VTC : <span style="color:var(--white);font-weight:700">'+E(vtc)+'</span></div>';
    var btns = telDigits ? ('<div style="display:flex;gap:8px;margin-top:8px">'
      + '<a href="tel:'+E(telDigits)+'" style="flex:1;text-align:center;background:#16a34a;color:#fff;border-radius:8px;padding:9px;font-size:12px;font-weight:800;text-decoration:none">📞 Appeler</a>'
      + '<a href="sms:'+E(telDigits)+'" style="flex:1;text-align:center;background:#2563eb;color:#fff;border-radius:8px;padding:9px;font-size:12px;font-weight:800;text-decoration:none">💬 SMS</a>'
      + '<a href="https://wa.me/'+E(telDigits.replace(/^\+/,''))+'" target="_blank" style="flex:1;text-align:center;background:#25d366;color:#fff;border-radius:8px;padding:9px;font-size:12px;font-weight:800;text-decoration:none">WhatsApp</a>'
      + '</div>') : '';
    return '<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:rgba(22,163,74,0.08);border:1px solid rgba(22,163,74,0.3);font-size:12px;line-height:1.7">'
      + '<div style="font-weight:800;color:#16a34a;margin-bottom:4px">✅ Chauffeur assigné — '+E(c.chauffeur)+'</div>'
      + (rows||'<div style="color:var(--muted)">Coordonnées non renseignées</div>') + btns
      + '</div>';
  };
  var info = function(c){
    if(c.statut==='offre_ouverte' || c.statut==='offre_prioritaire') return {t:'🙋 Proposé au réseau — à prendre', col:'#f59e0b'};
    if(['terminee','payee'].indexOf(c.statut)>=0) return {t:'✔ Terminé', col:'#16a34a'};
    if(c.statut==='annulee') return {t:'✕ Annulé', col:'#dc2626'};
    if(c.statut==='noshow') return {t:'✕ No-show', col:'#dc2626'};
    if(c.chauffeur){
      var en = ['en_route','sur_place','onboard','depose'].indexOf(c.statut)>=0;
      return {t:(en?'🚗 En cours · ':'👤 Attribué · ')+c.chauffeur, col:(en?'#2563eb':'#6b7280')};
    }
    return {t:'⏳ '+(STATUT_LABELS[c.statut]||c.statut), col:'#6b7280'};
  };
  box.innerHTML = _gxBarre + mine.map(function(c){
    var si = info(c);
    var dt = c.datetime ? parseLocalDT(c.datetime).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'}) : '';
    var prix = c.prix ? parseFloat(c.prix).toFixed(0)+'€' : '';
    var pch = c.prixChauffeur ? parseFloat(c.prixChauffeur).toFixed(0)+'€' : '';
    var canCancel = ['offre_ouverte','offre_prioritaire','nouvelle','attribuee','acceptee'].indexOf(c.statut)>=0;
    var canRepropose = !!c.chauffeur && ['attribuee','acceptee','en_route','sur_place','onboard'].indexOf(c.statut)>=0;
    return '<div style="background:var(--card);border:1px solid var(--border2);border-left:4px solid '+si.col+';border-radius:12px;padding:14px;margin-bottom:10px">'
      + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px">'
      +   '<span style="font-size:14px;font-weight:800;color:var(--white)">'+E(c.client||'—')+'</span>'
      +   '<span style="font-size:11px;font-weight:700;color:'+si.col+';white-space:nowrap;text-align:right">'+si.t+'</span>'
      + '</div>'
      + '<div style="font-size:12px;color:var(--muted);margin-bottom:5px">📅 '+dt+(prix?' · client '+prix:'')+(pch?' · chauffeur '+pch:'')+'</div>'
      + '<div style="font-size:13px;color:var(--white);line-height:1.5">📍 '+E(c.depart||c.lieu||'?')+'<br>🏁 '+E(c.arrivee||c.duree||'?')+'</div>'
      + (trajetLabel(c)?'<div style="font-size:12px;color:var(--gold);font-weight:700;margin-top:5px">'+trajetLabel(c)+'</div>':'')
      + '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border2);font-size:12px;line-height:1.7">'
      +   '<div style="color:var(--muted)">👔 Créé par : <span style="color:var(--white);font-weight:700">'+E((c.donneurOrdre&&c.donneurOrdre.nom)||c.soc_nom||c.createdBy||'—')+'</span></div>'
      +   '<div style="color:var(--muted)">💳 Paiement : <span style="font-weight:700;color:'+(estPaiementABord(c)?'#16a34a':'#2563eb')+'">'+(estPaiementABord(c)?'💵 À bord (encaisse le client)':'🧾 En compte')+'</span></div>'
      +   '<div style="color:var(--muted)">🚕 Chauffeur : '+(c.chauffeur?('<span style="color:#16a34a;font-weight:700">'+E(c.chauffeur)+'</span>'):'<span style="color:#f59e0b;font-weight:700">'+(c.statut==='nouvelle'?'à attribuer':'en attente d\'acceptation')+'</span>')+'</div>'
      +   (function(){ try { var _s = gaSuiviLigne(c); return _s ? '<div style="color:var(--muted)">⏱️ Suivi : <span style="color:var(--white);font-weight:700">'+E(_s)+'</span></div>' : ''; } catch(e){ return ''; } })()
      + '</div>'
      + contactHtml(c)
      + (gerantAccesTransferts() ? '<button onclick="gaDepuisListe(\''+c._id+'\',\'mod\')" style="margin-top:10px;margin-right:8px;background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;padding:8px 14px;font-size:12px;color:#1d4ed8;font-weight:700;cursor:pointer">✏️ Modifier</button>'
          + '<button onclick="gaDepuisListe(\''+c._id+'\',\'dup\')" style="margin-top:10px;margin-right:8px;background:#ecfeff;border:1px solid #67e8f9;border-radius:8px;padding:8px 14px;font-size:12px;color:#0e7490;font-weight:700;cursor:pointer">📄 Dupliquer</button>' : '')
      + ((gerantAccesTransferts() && !c.chauffeur && ['nouvelle','offre_ouverte','offre_prioritaire'].indexOf(c.statut)>=0) ? '<button onclick="gaDepuisListe(\''+c._id+'\',\'attr\')" style="margin-top:10px;margin-right:8px;background:#f5f3ff;border:1px solid #c4b5fd;border-radius:8px;padding:8px 14px;font-size:12px;color:#6d28d9;font-weight:700;cursor:pointer">👤 Attribuer</button>' : '')
      + (canRepropose ? '<button onclick="gerantReproposerTransfert(\''+c._id+'\')" style="margin-top:10px;margin-right:8px;background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:8px 14px;font-size:12px;color:#c2410c;font-weight:700;cursor:pointer">🔄 Reproposer au réseau</button>' : '')
      + (canCancel ? '<button onclick="gerantAnnulerTransfert(\''+c._id+'\')" style="margin-top:10px;background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:8px 14px;font-size:12px;color:#dc2626;font-weight:700;cursor:pointer">Annuler ce transfert</button>' : '')
      + '</div>';
  }).join('');
};
window.gerantAnnulerTransfert = async function(id){
  if(!gerantAccesTransferts()){ showToast('Accès non autorisé', true); return; }
  if(!confirm('Annuler ce transfert ?')) return;
  try {
    await fbUpdate('courses', id, { statut:'annulee', annuleePar:SESSION.name, annuleeLe:new Date().toISOString() });
    showToast('Transfert annulé');
    renderGerantTransferts();
  } catch(e){ showToast('Erreur lors de l\'annulation', true); }
};

// GÉRANT — Reproposer un transfert DÉJÀ accepté (le chauffeur s'est trompé ou ne
// peut finalement pas) : on retire le chauffeur et on remet LE MÊME transfert au
// réseau, sans créer de nouvelle réservation.
window.gerantReproposerTransfert = async function(id){
  if(!gerantAccesTransferts()){ showToast('Accès non autorisé', true); return; }
  var c = null;
  try { c = ((await fbGet('courses'))||[]).find(function(x){return x._id===id;}); } catch(e){}
  if(!c){ showToast('Transfert introuvable', true); return; }
  if(!confirm('Reproposer ce transfert au réseau ?\n\nLe chauffeur actuel ('+(c.chauffeur||'—')+') sera retiré et le transfert redeviendra disponible pour un autre chauffeur.')) return;
  try {
    await fbUpdate('courses', id, {
      statut:'offre_ouverte', chauffeur:'', chauffeurUid:null, chauffeurId:null,
      accepteePar:null, accepteeLe:null, acceptedAt:null, autoDispatched:null,
      offerCandidateIds:null, offerIndex:null, offerChauffeurId:null, offerExpiresAt:null, offerAttempts:null, autoDispatchDone:null,
      // Réinitialiser les marqueurs de rappel pour que les rappels repartent.
      rappel_15_env:null, rappel_30_env:null, rappel_60_env:null, rappel_120_env:null, rappelEnvoye:null, rappel30Envoye:null,
      ouvertePar:SESSION.name, ouverteLe:new Date().toISOString(),
      updatedAt:new Date().toISOString()
    });
    try { await sendPushNotification('🙋 Transfert à prendre', (c.client||'')+' — '+(c.depart||c.lieu||'')+' → '+(c.arrivee||''), null, null, { key:'role', value:'chauffeur' }); } catch(e){}
    try { await addLog('🔄 Transfert gérant ('+SESSION.name+') reproposé au réseau — ancien chauffeur : '+(c.chauffeur||'—'), id); } catch(e){}
    try { fbInvalidate('courses'); } catch(e){}
    showToast('🔄 Transfert reproposé au réseau');
    renderGerantTransferts();
  } catch(e){ showToast('Erreur — réessayez', true); }
};

// GÉRANT — Mon tableau de bord : chiffres de SA société uniquement.
// ══════════════════════════════════════════════════════════════════════
window.renderGerantDashboard = async function(){
  if(!gerantAccesDashboard()){ showToast('Accès non autorisé', true); return; }
  var socNom = (SESSION.socNom||'').trim();
  var socEl = document.getElementById('gd-soc'); if(socEl) socEl.textContent = 'Activité de ' + (socNom||'ma société');
  var period = (document.getElementById('gd-period')||{}).value || 'month';
  var chauffeurs=[], courses=[];
  try { chauffeurs = await fbGet('chauffeurs') || []; } catch(e){}
  try { courses = await fbGet('courses') || []; } catch(e){}
  try { courses = await gPrivFusionListe(courses); } catch(e){} // prix client privés du gérant
  var mesCh = chauffeurs.filter(function(c){ return (c.soc_nom||'').trim()===socNom && !c.archived; });
  var noms = mesCh.map(function(c){ return c.prenom + (c.nom?' '+c.nom:''); });
  var mois = new Date().toISOString().slice(0,7);
  function inPeriod(c){ return period==='all' ? true : (c.datetime||'').slice(0,7)===mois; }
  var totClient=0, totCh=0, nbCourses=0;
  var parCh = {};
  noms.forEach(function(n){ parCh[n]={courses:0,caClient:0,caCh:0}; });
  courses.forEach(function(c){
    if(noms.indexOf(c.chauffeur)>=0 && ['terminee','payee'].indexOf(c.statut)>=0 && inPeriod(c)){
      var pcl = parseFloat(c.prix||0)||0, pch = parseFloat(c.prixChauffeur||0)||0;
      totClient += pcl; totCh += pch; nbCourses++;
      var l = parCh[c.chauffeur]; if(l){ l.courses++; l.caClient+=pcl; l.caCh+=pch; }
    }
  });
  var marge = totClient - totCh;
  function fmtE(v){ return (Math.round(v)).toLocaleString('fr-FR')+'€'; }
  var set = function(id,v){ var e=document.getElementById(id); if(e) e.textContent=v; };
  set('gd-ca-client', fmtE(totClient));
  set('gd-marge', fmtE(marge));
  set('gd-courses', String(nbCourses));
  set('gd-nbch', String(mesCh.length));
  var rows = noms.map(function(n){ return {nom:n, d:parCh[n]}; }).sort(function(a,b){ return b.d.caClient - a.d.caClient; });
  var maxCA = 1;
  rows.forEach(function(r){ if(r.d.caClient>maxCA) maxCA=r.d.caClient; });
  var box = document.getElementById('gd-by-chauff');
  if(box){
    if(!rows.length){
      box.innerHTML = '<div style="color:var(--muted);font-size:13px">Aucun chauffeur dans votre société.</div>';
    } else {
      box.innerHTML = rows.map(function(r){
        var pct = Math.round(r.d.caClient / maxCA * 100);
        return '<div style="margin-bottom:14px">'
          + '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px">'
          +   '<span style="font-size:13px;font-weight:700;color:var(--white)">'+E(r.nom)+'</span>'
          +   '<span style="font-size:12px;color:var(--muted)">'+r.d.courses+' course'+(r.d.courses>1?'s':'')+' · <strong style="color:var(--white)">'+fmtE(r.d.caClient)+'</strong></span>'
          + '</div>'
          + '<div style="height:8px;background:var(--border2);border-radius:5px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:#16a34a;border-radius:5px"></div></div>'
          + '</div>';
      }).join('');
    }
  }
};

// GÉRANT — Page "Nouveau transfert" : créer un transfert pour ses propres
// chauffeurs, OU le proposer à tout le réseau MOBILEA (1er arrivé, 1er servi).
// ══════════════════════════════════════════════════════════════════════
window.gerantMajMarge = function(){
  try {
    var pc = parseFloat(document.getElementById('gn-prix').value)||0;
    var pch = parseFloat(document.getElementById('gn-prix-ch').value)||0;
    var el = document.getElementById('gn-marge');
    if(el){ var m = pc - pch; el.textContent = 'Marge : ' + m.toFixed(2) + ' €'; el.style.color = (m<0?'#dc2626':'var(--gold)'); }
  } catch(e){}
};
window.renderGerantNouveau = async function(){
  if(!gerantAccesTransferts()){ showToast('Accès non autorisé', true); return; }
  // Pré-remplir la date/heure (prochaine heure pleine) si vide.
  try {
    var dt = document.getElementById('gn-dt');
    if(dt && !dt.value){ var d=new Date(Date.now()+3600000); d.setMinutes(0,0,0); dt.value = d.toISOString().slice(0,16); }
  } catch(e){}
  // Charger mes chauffeurs dans le menu déroulant.
  try {
    var data = await loadGerantData();
    var sel = document.getElementById('gn-mon-ch');
    if(sel && data && data.mesChauffeurs){
      var opts = '<option value="">— Choisir un de mes chauffeurs —</option>';
      // c55 : le gérant peut réaliser le transfert lui-même.
      try {
        var _uidG = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || '';
        var _moi = (data.mesChauffeurs||[]).concat(D.chauffeurs||[]).find(function(x){ return x && x._id && ((_uidG && x.uid === _uidG) || (SESSION.chauffeurId && x._id === SESSION.chauffeurId) || (x.prenom+(x.nom?' '+x.nom:'')) === SESSION.name); });
        if(_moi){ window._gnMoi = _moi; opts += '<option value="'+_moi._id+'">👔 Moi-même — '+E(_moi.prenom + (_moi.nom?' '+_moi.nom:''))+'</option>'; }
      } catch(e){}
      data.mesChauffeurs.filter(function(ch){ return ch.gerant!==true && !(window._gnMoi && ch._id === window._gnMoi._id); }).forEach(function(ch){
        var nom = ch.prenom + (ch.nom?' '+ch.nom:'');
        opts += '<option value="'+ch._id+'">'+E(nom)+'</option>';
      });
      sel.innerHTML = opts;
    }
  } catch(e){}
  // ★ S'assurer que la liste globale des chauffeurs MOBILEA est chargée pour la recherche.
  try {
    if(!D.chauffeurs || !D.chauffeurs.length) {
      var chObj = await fbGet('chauffeurs');
      D.chauffeurs = Object.keys(chObj||{}).map(function(k){ var v=chObj[k]; v._id=k; return v; });
    }
  } catch(e){}
  // ★ Brancher l'affichage de la liste réseau MOBILEA au focus sur le champ de recherche.
  // Permet de parcourir tout le réseau sans avoir à taper un nom.
  try {
    var _searchInput = document.getElementById('gn-autre-ch-search');
    if(_searchInput && !_searchInput._focusHooked) {
      _searchInput.addEventListener('focus', window.gnAutreChOnFocus);
      // CORRECTIF : le champ n'avait aucun évènement de saisie → taper un nom
      // ne filtrait jamais la liste. On filtre maintenant à chaque frappe.
      _searchInput.addEventListener('input', function(){ try { window.gnAutreChSearch(this.value); } catch(e){} });
      _searchInput.addEventListener('keyup', function(){ try { window.gnAutreChSearch(this.value); } catch(e){} });
      _searchInput._focusHooked = true;
    }
  } catch(e){}
  // Liste COMPLÈTE du réseau pour la recherche (D.chauffeurs peut être limité
  // à la société du gérant).
  try { var _tousCh = await fbGet('chauffeurs'); if(Array.isArray(_tousCh) && _tousCh.length) window._gnReseau = _tousCh; } catch(e){}
  try { await gNouveauEnrichir(); } catch(e){} // espace privé : client facturé + tarif auto
  gerantMajMarge();
};

// ★ RECHERCHE CHAUFFEUR RÉSEAU MOBILEA (dans le bloc "Nouveau transfert" du gérant)
// Filtre tous les chauffeurs MOBILEA par nom, prénom ou téléphone.
// Si le champ est vide → affiche TOUTE la liste (max 100) pour parcourir le réseau.
window.gnAutreChSearch = function(q) {
  var drop = document.getElementById('gn-autre-ch-drop');
  if(!drop) return;
  var queryRaw = String(q||'').trim();
  // Recherche insensible aux majuscules ET aux accents (« helene » trouve « Hélène »)
  var _sansAcc = function(t){ return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); };
  var query = _sansAcc(queryRaw);
  // Récupérer tous les chauffeurs MOBILEA (actifs, non bloqués, non archivés)
  var tous = ((window._gnReseau && window._gnReseau.length) ? window._gnReseau : (D.chauffeurs||[])).filter(function(ch){
    return !ch.archived && !ch.blocked;
  });
  // ★ Si vide → on affiche toute la liste (triée par nom) au lieu de cacher.
  // Permet de parcourir le réseau MOBILEA sans avoir à connaître un nom.
  var res;
  if(!query) {
    res = tous.slice().sort(function(a,b){
      var na = ((a.prenom||'') + ' ' + (a.nom||'')).trim().toLowerCase();
      var nb = ((b.prenom||'') + ' ' + (b.nom||'')).trim().toLowerCase();
      return na.localeCompare(nb, 'fr');
    }).slice(0, 100);
  } else {
    // Filtrer par nom / prenom / tel (on nettoie les espaces, +, tirets du tel)
    var cleanTel = function(t){ return String(t||'').replace(/[\s+\-().]/g,''); };
    var queryTel = cleanTel(queryRaw);
    res = tous.filter(function(ch){
      var nom = _sansAcc((ch.prenom||'') + ' ' + (ch.nom||'')).trim();
      var nomInv = _sansAcc((ch.nom||'') + ' ' + (ch.prenom||'')).trim();
      var tel = cleanTel(ch.tel);
      if(nom.indexOf(query) !== -1) return true;
      if(nomInv.indexOf(query) !== -1) return true;
      if(queryTel.length >= 3 && tel.indexOf(queryTel) !== -1) return true;
      return false;
    }).slice(0, 30);
  }
  if(!res.length) {
    drop.innerHTML = '<div style="padding:12px 14px;font-size:13px;color:var(--muted)">'+
      (queryRaw ? 'Aucun chauffeur trouvé pour « ' + E(queryRaw) + ' »' : 'Aucun chauffeur dans le réseau MOBILEA') +
      '</div>';
    drop.style.display = 'block';
    return;
  }
  // En-tête du nombre total quand on affiche la liste complète
  var entete = '';
  if(!query) {
    entete = '<div style="padding:8px 14px;font-size:11px;color:var(--muted);background:var(--card2);border-bottom:1px solid var(--border);font-weight:700;text-transform:uppercase;letter-spacing:0.5px">'+
      '🚕 Réseau MOBILEA — '+res.length+' chauffeur'+(res.length>1?'s':'')+(tous.length>res.length?' (sur '+tous.length+')':'')+
      '</div>';
  }
  drop.innerHTML = entete + res.map(function(ch){
    var nom = (ch.prenom||'') + ((ch.nom)?' '+ch.nom:'');
    var tel = ch.tel || '';
    var soc = ch.soc_nom ? ' · ' + E(ch.soc_nom) : '';
    var veh = ch.vehicule ? ' · ' + E(ch.vehicule) : '';
    var statut = ch.statut === 'disponible' ? '<span style="color:#16a34a">● disponible</span>' : (ch.statut === 'indisponible' ? '<span style="color:#dc2626">● indisponible</span>' : '');
    return '<div onclick="gnAutreChPick(\''+ch._id+'\')" style="padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--border);color:var(--white);font-size:13px" onmouseover="this.style.background=\'var(--card)\'" onmouseout="this.style.background=\'transparent\'">'
      + '<div style="font-weight:700">' + E(nom) + '</div>'
      + '<div style="font-size:11px;color:var(--muted);margin-top:2px">' + (tel?E(tel):(ch._annuaire?'Réseau MOBILEA':'(pas de tel)')) + veh + soc + '</div>'
      + (statut?'<div style="font-size:11px;margin-top:2px">' + statut + '</div>':'')
      + '</div>';
  }).join('');
  drop.style.display = 'block';
};

// ★ Au focus sur le champ de recherche réseau MOBILEA, afficher la liste complète.
// Branché dynamiquement à chaque rendu de la page "gerant-nouveau" (le HTML du
// champ est généré statiquement, on attache le handler ici).
window.gnAutreChOnFocus = function() {
  try { window.gnAutreChSearch(''); } catch(e){}
};

window.gnAutreChPick = function(id) {
  var ch = (window._gnReseau||[]).find(function(x){ return x._id === id; }) || (D.chauffeurs||[]).find(function(x){ return x._id === id; });
  if(!ch) return;
  var nom = (ch.prenom||'') + ((ch.nom)?' '+ch.nom:'');
  var hidden = document.getElementById('gn-autre-ch');
  var search = document.getElementById('gn-autre-ch-search');
  var sel = document.getElementById('gn-autre-ch-selected');
  var drop = document.getElementById('gn-autre-ch-drop');
  if(hidden) hidden.value = id;
  if(search) search.value = nom;
  if(sel) { sel.style.display = 'block'; sel.innerHTML = '✓ ' + E(nom) + (ch.tel?' · ' + E(ch.tel):'') + ' <span onclick="gnAutreChClear()" style="float:right;cursor:pointer;opacity:0.8">✕</span>'; }
  if(drop) { drop.style.display = 'none'; drop.innerHTML = ''; }
};

window.gnAutreChClear = function() {
  var hidden = document.getElementById('gn-autre-ch');
  var search = document.getElementById('gn-autre-ch-search');
  var sel = document.getElementById('gn-autre-ch-selected');
  var drop = document.getElementById('gn-autre-ch-drop');
  if(hidden) hidden.value = '';
  if(search) search.value = '';
  if(sel) { sel.style.display = 'none'; sel.innerHTML = ''; }
  if(drop) { drop.style.display = 'none'; drop.innerHTML = ''; }
};

// Fermer le dropdown si on clique ailleurs
document.addEventListener('click', function(e){
  var drop = document.getElementById('gn-autre-ch-drop');
  var search = document.getElementById('gn-autre-ch-search');
  if(!drop || drop.style.display === 'none') return;
  if(e.target === search || drop.contains(e.target)) return;
  drop.style.display = 'none';
});
window.gerantResetTransfert = function(){
  ['gn-client','gn-client-tel','gn-vol','gn-client-prive','gn-dep','gn-arr','gn-notes','gn-prix','gn-prix-ch'].forEach(function(idf){ var e=document.getElementById(idf); if(e) e.value=''; });
  var p=document.getElementById('gn-pax'); if(p) p.value='1';
  var b=document.getElementById('gn-bags'); if(b) b.value='0';
  var s=document.getElementById('gn-mon-ch'); if(s) s.value='';
  var pm=document.getElementById('gn-paiement'); if(pm) pm.value='compte';
  var _d=document.getElementById('gn-dep'); if(_d){ _d.dataset.lat=''; _d.dataset.lng=''; }
  var _a=document.getElementById('gn-arr'); if(_a){ _a.dataset.lat=''; _a.dataset.lng=''; }
  gerantMajMarge();
};
window.gerantCreerTransfert = async function(mode){
  if(!gerantAccesTransferts()){ showToast('Accès non autorisé', true); return; }
  var client = (document.getElementById('gn-client').value||'').trim();
  var dt = document.getElementById('gn-dt').value;
  var dep = (document.getElementById('gn-dep').value||'').trim();
  var arr = (document.getElementById('gn-arr').value||'').trim();
  var veh = document.getElementById('gn-veh').value;
  var pax = parseInt(document.getElementById('gn-pax').value)||1;
  var bags = parseInt(document.getElementById('gn-bags').value)||0;
  var prix = parseFloat(document.getElementById('gn-prix').value)||0;
  var prixChauffeur = parseFloat(document.getElementById('gn-prix-ch').value)||0;
  var notes = (document.getElementById('gn-notes').value||'').trim();
  var paiementBord = (document.getElementById('gn-paiement') && document.getElementById('gn-paiement').value === 'bord');
  if(!dep || !arr){ showToast('Départ et arrivée obligatoires', true); return; }
  if(!dt){ showToast('Date et heure obligatoires', true); return; }
  if(!client) client = (dep.split(',')[0]||'Course');
  // Délai minimum de réservation par gamme (Sprinter, Classe S, Limousine — réglé par l'admin) : vaut aussi pour
  // l'espace gérant depuis le 16/12/2026 (c17). Un transfert passé, saisi après coup, n'est pas concerné.
  try { await resaDelaisCharger(); } catch(e){}
  try { if(resaRefuse(veh, dt, null, true)) { showToast(resaMessage(veh, false), true); return; } } catch(e){}

  // Donneur d'ordre = la société du gérant qui crée le transfert. C'est à LUI
  // que le chauffeur qui réalise la course devra facturer (et non à MOBILEA),
  // d'où l'enregistrement de ses infos de facturation sur la course.
  // Coordonnées GPS du départ/arrivée (mémorisées par l'autocomplete) — servent
  // au dispatch au plus proche et au calcul de distance/temps.
  var _depEl = document.getElementById('gn-dep'), _arrEl = document.getElementById('gn-arr');
  var pickupLat = (_depEl && _depEl.dataset.lat) ? parseFloat(_depEl.dataset.lat) : null;
  var pickupLng = (_depEl && _depEl.dataset.lng) ? parseFloat(_depEl.dataset.lng) : null;
  var dropLat = (_arrEl && _arrEl.dataset.lat) ? parseFloat(_arrEl.dataset.lat) : null;
  var dropLng = (_arrEl && _arrEl.dataset.lng) ? parseFloat(_arrEl.dataset.lng) : null;

  // Distance + durée du trajet (départ → arrivée), calculées une fois à la création.
  var _trajet = null;
  try { _trajet = await _trajetKmMin(pickupLat, pickupLng, dropLat, dropLng); } catch(e){}

  var moiG = (D.chauffeurs||[]).find(function(x){return (x.prenom+(x.nom?' '+x.nom:''))===SESSION.name;}) || {};
  // UID Firebase du gérant créateur — requis par les règles de sécurité pour
  // autoriser un gérant à créer/gérer SES propres transferts.
  var authUid = '';
  try { authUid = (firebase.auth().currentUser && firebase.auth().currentUser.uid) || moiG.uid || ''; } catch(e){ authUid = moiG.uid || ''; }
  var donneurOrdre = {
    nom: (moiG.soc_nom||SESSION.socNom||SESSION.name||'').trim(),
    siret: (moiG.soc_siret||'').trim(),
    adresse: (moiG.soc_adresse||'').trim(),
    tva: (moiG.soc_tva||'').trim(),
    tvaapp: (moiG.soc_tvaapp||'').trim(),
    tel: (moiG.tel||'').trim(),
    contact: SESSION.name
  };

  // Téléphone du passager et n° de vol (champs présents dans le formulaire).
  var _gnTel = ((document.getElementById('gn-client-tel')||{}).value||'').trim();
  var _gnVol = ((document.getElementById('gn-vol')||{}).value||'').trim();
  var base = {
    type:'transfert', client:client, tel:sanitize(_gnTel, 30), vol:sanitize(_gnVol, 30), datetime:dt,
    depart:dep, arrivee:arr, lieu:'', duree:'',
    vehicule:veh, pax:pax, bags:bags,
    prix:prix, prixChauffeur:prixChauffeur, marge:(prix-prixChauffeur),
    payMode:(paiementBord?'direct':'simplycab'), mode_paiement:(paiementBord?'onboard':'compte'), commissionMode:'marge',
    passagers:[], notes:notes,
    ref:(typeof genRefVal==='function'?genRefVal():''),
    soc_nom:(SESSION.socNom||''),
    createdBy:SESSION.name, creePar:'gerant', createdByUid:authUid,
    donneurOrdre:donneurOrdre,
    pickupLat:pickupLat, pickupLng:pickupLng, dropLat:dropLat, dropLng:dropLng,
    trajetKm:(_trajet?_trajet.km:null), trajetMin:(_trajet?_trajet.min:null), trajetApprox:(_trajet?!!_trajet.approx:null),
    createdAt:new Date().toISOString()
  };
  // ESPACE PRIVÉ DU GÉRANT : le prix client, la marge et le client facturé
  // sortent du transfert public et partent dans /gerant_data/{uid} (lui seul).
  var _gPriv = null;
  try { _gPriv = gPrivPreparer(base, paiementBord); } catch(e){ _gPriv = null; }

  if(mode==='plus_tard'){
    // c55 : enregistré sans chauffeur, proposé à personne. Le gérant l'attribue ensuite (Agenda ou Mes transferts).
    base.chauffeur = '';
    base.statut = 'nouvelle';
    showToast('Enregistrement…');
    try {
      var id0 = await fbPush('courses', base);
      if(!id0){ showToast('⚠️ Échec : le transfert n\'a pas été enregistré (permissions ?)', true); return; }
      fbInvalidate('courses');
      if(_gPriv){ try { await gPrivEnregistrer(id0, _gPriv); } catch(e){ showToast('⚠️ Transfert créé, mais prix/client privés non enregistrés', true); } }
      if(!_gPriv) try { await addLog('💾 Transfert gérant ('+SESSION.name+') enregistré sans chauffeur : '+dep+' → '+arr, id0); } catch(e){}
      showToast('✅ Transfert enregistré — chauffeur à attribuer');
      try { gJournal('Transfert créé sans chauffeur — '+dep+' → '+arr); } catch(e){}
      gerantResetTransfert();
      try { gnAutreChClear(); } catch(e){}
      try { gp(gOpt('agenda') ? 'gerant-agenda' : 'gerant-transferts'); } catch(e){}
    } catch(e){ showToast('Erreur lors de l\'enregistrement', true); }
    return;
  }
  if(mode==='mon_chauffeur' || mode==='autre_chauffeur'){
    // Pour "mon_chauffeur" : <select> gn-mon-ch
    // Pour "autre_chauffeur" : <input hidden> gn-autre-ch (rempli par gnAutreChPick)
    var chId = (mode==='autre_chauffeur')
      ? (document.getElementById('gn-autre-ch')?.value || '')
      : document.getElementById('gn-mon-ch').value;
    if(!chId){
      showToast(mode==='autre_chauffeur'
        ? 'Choisissez un chauffeur du réseau MOBILEA'
        : 'Choisissez un de vos chauffeurs', true);
      return;
    }
    var mes = (window._gerantCache && window._gerantCache.mesChauffeurs) || [];
    var ch = mes.find(function(x){return x._id===chId;}) || (D.chauffeurs||[]).find(function(x){return x._id===chId;}) || (window._gnReseau||[]).find(function(x){return x._id===chId;}) || ((window._gnMoi && window._gnMoi._id===chId) ? window._gnMoi : null);
    if(!ch){ showToast('Chauffeur introuvable', true); return; }
    if(ch._annuaire && !ch.tel) {   // c67
      try { var _fp = await fbLireNoeud('chauffeurs_pub/' + ch._id); if(_fp && typeof _fp === 'object') ch = Object.assign({}, ch, { tel: _fp.tel || '', uid: ch.uid || _fp.uid || null }); } catch(e) {}
    }
    var nomCh = ch.prenom + (ch.nom?' '+ch.nom:'');
    base.chauffeur = nomCh;
    base.chauffeurId = ch._id;
    base.chauffeurUid = ch.uid || null;
    base.chauffeurTel = ch.tel || '';
    base.statut = 'attribuee';
    showToast('Création…');
    try {
      var id1 = await fbPush('courses', base);
      if(!id1){ showToast('⚠️ Échec : le transfert n\'a pas été enregistré (permissions ?)', true); return; }
      fbInvalidate('courses'); // purge APRÈS l'écriture → « Mes transferts » lira frais
      if(_gPriv){ try { await gPrivEnregistrer(id1, _gPriv); } catch(e){ showToast('⚠️ Transfert créé, mais prix/client privés non enregistrés', true); } }
      var _label = (mode==='autre_chauffeur') ? 'attribué (réseau MOBILEA) à ' : 'attribué à ';
      if(!_gPriv) try { await addLog('➕ Transfert gérant ('+SESSION.name+') '+_label+nomCh+' : '+dep+' → '+arr, id1); } catch(e){}
      try { await sendPushNotification('🚗 Nouveau transfert', client+' — '+dep+' → '+arr, null, ch._id?[ch._id]:null); } catch(e){}
      showToast('✅ Transfert attribué à '+nomCh);
      try { gJournal('Transfert créé et attribué à '+nomCh+' — '+dep+' → '+arr); } catch(e){}
      gerantResetTransfert();
      try { gnAutreChClear(); } catch(e){}
      try { gp(gOpt('agenda') ? 'gerant-agenda' : 'gerant-transferts'); } catch(e){} // confirmation visuelle
    } catch(e){ showToast('Erreur lors de la création', true); }
  } else {
    base.chauffeur = '';
    base.ouvertePar = SESSION.name;
    base.ouverteLe = new Date().toISOString();
    // URGENT (prise en charge < 60 min) + coordonnées connues → on ne diffuse PAS
    // à tout le réseau : on propose au chauffeur le PLUS PROCHE (façon Uber), puis
    // au suivant s'il ne répond pas. Sinon → offre ouverte classique (1er arrivé).
    var minutesAvant = (new Date(dt).getTime() - Date.now())/60000;
    var urgent = !isNaN(minutesAvant) && minutesAvant <= 60 && pickupLat && pickupLng;
    base.statut = urgent ? 'nouvelle' : 'offre_ouverte';
    showToast('Création…');
    try {
      var id2 = await fbPush('courses', base);
      if(!id2){ showToast('⚠️ Échec : le transfert n\'a pas été enregistré (permissions ?)', true); return; }
      fbInvalidate('courses'); // purge APRÈS l'écriture → « Mes transferts » lira frais
      if(_gPriv){ try { await gPrivEnregistrer(id2, _gPriv); } catch(e){ showToast('⚠️ Transfert créé, mais prix/client privés non enregistrés', true); } }
      if(urgent){
        var okCycle = false;
        try { okCycle = await startOfferCycle(id2, pickupLat, pickupLng); } catch(e){ okCycle = false; }
        if(okCycle){
          if(!_gPriv) try { await addLog('⚡ Transfert gérant ('+SESSION.name+') URGENT proposé au chauffeur le plus proche : '+dep+' → '+arr, id2); } catch(e){}
          showToast('⚡ Proposé au chauffeur le plus proche');
        } else {
          // Aucun chauffeur proche dispo → repli sur l'offre ouverte au réseau.
          try { await fbUpdate('courses', id2, { statut:'offre_ouverte' }); } catch(e){}
          try { await sendPushNotification('🙋 Transfert à prendre', client+' — '+dep+' → '+arr+(prixChauffeur?' — '+prixChauffeur+'€':''), null, null, { key:'role', value:'chauffeur' }); } catch(e){}
          if(!_gPriv) try { await addLog('🙋 Transfert gérant ('+SESSION.name+') proposé au réseau (aucun chauffeur proche dispo) : '+dep+' → '+arr, id2); } catch(e){}
          showToast('✅ Proposé au réseau (aucun chauffeur proche en ligne)');
        }
      } else {
        if(!_gPriv) try { await addLog('🙋 Transfert gérant ('+SESSION.name+') proposé au réseau : '+dep+' → '+arr, id2); } catch(e){}
        try { await sendPushNotification('🙋 Transfert à prendre', client+' — '+dep+' → '+arr+(prixChauffeur?' — '+prixChauffeur+'€':''), null, null, { key:'role', value:'chauffeur' }); } catch(e){}
        showToast('✅ Transfert proposé à tout le réseau');
        try { gJournal('Transfert créé et proposé au réseau — '+dep+' → '+arr); } catch(e){}
      }
      gerantResetTransfert();
      try { gp(gOpt('agenda') ? 'gerant-agenda' : 'gerant-transferts'); } catch(e){} // confirmation visuelle
    } catch(e){ showToast('Erreur lors de la création', true); }
  }
};


// Affiche les heures travaillées d'un chauffeur (détail par jour + total mois).
window.gerantVoirHeures = async function(chauffeurId, nomChauffeur) {
  if(!SESSION.gerant) { showToast('Accès non autorisé', true); return; }
  const g = window._gerantData; if(!g) return;
  const ch = (g.mesChauffeurs||[]).find(x => x._id === chauffeurId);
  if(!ch) { showToast('Chauffeur hors de votre société', true); return; }

  // Les heures viennent desormais des POINTAGES REELS (/pointages), saisis par
  // le chauffeur lui-meme ou par un admin. L'ancienne estimation deduite des
  // courses (calcHeuresParJour) etait fausse des qu'un statut etait oublie ou
  // qu'une course sortait de la zone tarifaire prevue.
  let courses = [], pointages = [];
  try { courses = await fbGet('courses') || []; } catch(e){}
  try { pointages = await fbGet('pointages') || []; } catch(e){}
  const mois = new Date().toISOString().slice(0,7);

  const siennes = courses.filter(c =>
    c.chauffeur === nomChauffeur &&
    ['terminee','payee','depose'].includes(c.statut) &&
    (c.datetime||'').slice(0,7) === mois
  );

  // Un pointage par jour, avec le nombre de courses effectuees ce jour-la.
  const jours = pointages
    .filter(p => p.chauffeurId === chauffeurId && String(p.date||'').slice(0,7) === mois)
    .map(p => {
      const h = (p.heures !== null && p.heures !== undefined)
        ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);
      return {
        date: p.date,
        heureDebut: p.heureDebut || '',
        heureFin: p.heureFin || '',
        heures: h || 0,
        vehiculeLabel: p.vehiculeLabel || '',
        nbCourses: siennes.filter(c => (c.datetime||'').slice(0,10) === p.date).length,
        courses: siennes.filter(c => (c.datetime||'').slice(0,10) === p.date)
                        .sort((a,b)=>(a.datetime||'').localeCompare(b.datetime||'')),
      };
    })
    .sort((a,b) => String(a.date).localeCompare(String(b.date)));

  const totalH = jours.reduce((s,j)=>s+j.heures, 0);
  const hhmm = h => { const H=Math.floor(h); const M=Math.round((h-H)*60); return H+'h'+(M?String(M).padStart(2,'0'):''); };

  const ov = document.createElement('div');
  ov.id = 'gerant-heures-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,0.7);display:flex;align-items:flex-end;justify-content:center';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:20px 20px 0 0;width:100%;max-width:520px;max-height:88vh;overflow-y:auto;padding:22px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <div style="font-family:'Inter',sans-serif;font-size:18px;font-weight:800;color:#111">⏱️ Heures — ${E(nomChauffeur)}</div>
        <button onclick="document.getElementById('gerant-heures-ov').remove()" style="background:#f1f3f5;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button>
      </div>
      <div style="font-size:12px;color:#888;margin-bottom:16px">Mois en cours</div>

      <div style="background:linear-gradient(135deg,#2563eb,#3b82f6);border-radius:14px;padding:18px;margin-bottom:16px;color:#fff">
        <div style="font-size:12px;opacity:0.9">Total mensuel</div>
        <div style="font-size:30px;font-weight:800;font-family:'Inter',sans-serif">${hhmm(totalH)}</div>
        <div style="font-size:12px;opacity:0.9;margin-top:2px">${jours.length} jour(s) travaillé(s)</div>
      </div>

      <div style="font-size:13px;font-weight:800;color:#111;margin-bottom:8px">Détail par jour</div>
      ${jours.length ? jours.slice().reverse().map(j => {
        const d = new Date(j.date+'T12:00:00');
        const label = d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'short'});
        // Heures deja au format "HH:MM" (pointage manuel), plus d'ISO a decouper.
        const hd = j.heureDebut || '—', hf = j.heureFin || '—';
        // Liste des courses du jour
        const coursesHtml = (j.courses||[]).map(c => {
          const h = (c.datetime||'').slice(11,16);
          // Heure de fin réelle si dispo
          let hFin = '';
          if(c.heureTerminee) hFin = new Date(c.heureTerminee).toTimeString().slice(0,5);
          else if(c.heureDepose) hFin = new Date(c.heureDepose).toTimeString().slice(0,5);
          const dep = c.depart || c.lieu || '—';
          const arr = c.arrivee || '—';
          const statutBadge = c.statut==='terminee' ? '✅' : (c.statut==='payee' ? '💶' : '🏁');
          return `<div style="display:flex;gap:8px;padding:8px 10px;border-top:1px solid #eee;font-size:11px">
            <div style="color:#2563eb;font-weight:700;white-space:nowrap;min-width:70px">${h}${hFin?' → '+hFin:''}</div>
            <div style="flex:1;min-width:0">
              <div style="color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${statutBadge} ${E(dep)}</div>
              <div style="color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">↳ ${E(arr)}</div>
            </div>
          </div>`;
        }).join('');
        return `<details style="background:#f8f9fa;border:1px solid #e8eaed;border-radius:10px;margin-bottom:8px;overflow:hidden">
          <summary style="display:flex;justify-content:space-between;align-items:center;padding:11px 14px;cursor:pointer;list-style:none">
            <div>
              <div style="font-size:13px;font-weight:700;color:#111;text-transform:capitalize">${E(label)}</div>
              <div style="font-size:11px;color:#888;margin-top:2px">${hd} → ${hf} • ${j.nbCourses} course(s) ▾</div>
            </div>
            <div style="font-size:16px;font-weight:800;color:#2563eb">${hhmm(j.heures)}</div>
          </summary>
          <div style="background:#fff">${coursesHtml}</div>
        </details>`;
      }).join('') : '<div style="text-align:center;padding:24px;color:#999;font-size:13px">Aucun pointage ce mois-ci</div>'}


    </div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if(e.target===ov) ov.remove(); };
};

window.gerantSetVan = async function(chauffeurId, vanVal) {
  if(SESSION.role!=='chauffeur' || !SESSION.gerant) { showToast('Accès non autorisé', true); return; }
  const g = window._gerantData;
  if(!g) return;
  const ch = (g.mesChauffeurs||[]).find(x => x._id === chauffeurId);
  if(!ch) { showToast('Chauffeur hors de votre société', true); return; }
  // Le van doit être vide (retrait) OU appartenir à la société
  if(vanVal && !(g.mesVans||[]).some(v => (v.immat||v._id) === vanVal)) {
    showToast('Véhicule non autorisé', true); return;
  }
  try {
    await fbUpdate('chauffeurs', chauffeurId, { vehImmatJour: vanVal });
    ch.vehImmatJour = vanVal; // maj locale

    // HISTORISATION : vehImmatJour ne retient qu'une valeur courante, ecrasee a
    // chaque changement. On enregistre donc aussi l'affectation dans /pointages,
    // date du jour, pour conserver la trace de qui a roule avec quel van et
    // quand. C'est ce registre que lit l'historique de la section Vehicules.
    const jour = new Date().toISOString().slice(0,10);
    const cle = clePointage(jour, chauffeurId);
    const veh = (g.mesVans||[]).find(v => (v.immat||v._id) === vanVal);
    const label = veh
      ? ((veh.marque||'') + ' ' + (veh.modele||'') + (veh.immat?' ('+veh.immat+')':'')).trim()
      : '';
    let actuel = {};
    try {
      const tous = await fbGet('pointages') || [];
      actuel = tous.find(p => p._id === cle) || {};
    } catch(e) {}
    await fbUpdate('pointages', cle, {
      date: jour,
      chauffeurId,
      chauffeurNom: (ch.prenom||'') + (ch.nom ? ' ' + ch.nom : ''),
      heureDebut: actuel.heureDebut || '',
      heureFin: actuel.heureFin || '',
      heures: heuresEntre(actuel.heureDebut, actuel.heureFin),
      vehiculeId: (veh && veh._id) || null,
      vehiculeLabel: label,
      note: actuel.note || '',
      saisiPar: (SESSION && (SESSION.name || SESSION.email)) || 'gérant',
      // Fiche du gérant qui écrit : la règle Firebase vérifie qu'il est bien
      // gérant de la société de ce chauffeur (audit sécurité M3).
      gerantFicheId: (SESSION && SESSION.chauffeurId) || null,
      majAt: new Date().toISOString(),
    });

    showToast(vanVal ? 'Véhicule du jour mis à jour ✓' : 'Véhicule retiré ✓');
  } catch(e) { showToast('Erreur d\'enregistrement', true); }
};

// ═══════════════════════════════════════════════════════════════════════════
//  REFONTE GÉRANTS — LOT 2 : abonnement de la SOCIÉTÉ (START / PRO / BUSINESS)
//  Tout passe par le service sécurisé « mobilea-abonnements » : l'application
//  n'écrit jamais elle-même un plan, un prix, une capacité ou une priorité.
//   • Gérant : page « Mon abonnement » (plan, capacité, coût, fonctions incluses).
//   • Admin  : dans la fiche du gérant, un seul choix START / PRO / BUSINESS,
//              capacités (paliers ou illimité), pointeuse, raison, historique.
// ═══════════════════════════════════════════════════════════════════════════
const ABO_PLANS = [['START', 'START — gratuit'], ['PRO', 'PRO — 14,90 € TTC / mois'], ['BUSINESS', 'BUSINESS — 24,90 € TTC / mois']];
function aboEur(centimes) { return gEur((parseInt(centimes, 10) || 0) / 100); }
function aboTexte(ex) { return (ex && ex.status && ex.message) ? ex.message : aboMessage(ex); }
function aboDate(x) { try { return x ? new Date(x).toLocaleDateString('fr-FR') : ''; } catch(e) { return ''; } }
function aboCapTexte(cap, mot) {
  if (!cap) return '';
  if (cap.illimite) return cap.utilises + ' ' + mot + (cap.utilises > 1 ? 's' : '') + ' · illimité';
  return cap.utilises + ' / ' + cap.max + ' ' + mot + (cap.max > 1 ? 's' : '');
}
const ABO_TYPES = { prix_modifies: 'Prix de la société modifiés', prix_par_defaut: 'Retour aux prix par défaut', activation_manuelle: 'Forfait offert', retrait_manuel: 'Offre retirée', gerant_conduit_active: '« Le gérant conduit » coché', gerant_conduit_desactive: '« Le gérant conduit » décoché',
  chauffeur_cree: 'Chauffeur créé', vehicule_cree: 'Véhicule créé', gerant_rattache: 'Gérant rattaché', priorite_activee: '⭐ ajoutée', priorite_retiree: '⭐ retirée',
  paiement_demande: 'Paiement demandé', priorite_non_posee: '⭐ non posée (paiement reçu)', changement_forfait: 'Changement de forfait' };
function aboTypeTexte(t) { return ABO_TYPES[t] || (/^stripe|^customer|^invoice/.test(String(t)) ? 'Paiement : ' + t : String(t || '')); }
function aboSourceTexte(e) {
  if (!e) return '';
  if (e.source === 'manuel') return '🎁 Offert par MOBILEA';
  if (e.source === 'stripe') return e.etat === 'active' ? '💳 Payé par carte' : (e.etat === 'past_due' ? '⚠️ Paiement en retard' : '💳 ' + e.etat);
  return 'Gratuit';
}

// ── GÉRANT : page « Mon abonnement » ────────────────────────────────────────
window.renderGerantAbo = async function() {
  const root = document.getElementById('gab-root'); if (!root) return;
  gCharg(root);
  let e;
  try { e = await aboService({ action: 'etat' }); }
  catch(ex) {
    root.innerHTML = gCarte('<div style="font-size:13px;color:var(--white)">' + E(ex && ex.code === 'pas_de_societe' ? 'Votre compte n\'est pas encore rattaché à une société. Contactez MOBILEA.' : aboMessage(ex)) + '</div>');
    return;
  }
  const al = e.alerte;
  const alerte = !al ? '' : al.type === 'retard' ? '⚠️ Paiement en retard : vos fonctions restent ouvertes encore ' + al.joursRestants + ' jour(s).'
    : al.type === 'impaye' ? '⚠️ Abonnement impayé : retour aux fonctions START. Vos données sont conservées.'
    : al.type === 'baisse_programmee' ? 'ℹ️ Changement de forfait prévu le ' + aboDate(al.le) + '.'
    : al.type === 'manuel_expire' ? 'ℹ️ Offre valable jusqu\'au ' + aboDate(al.le) + '.' : '';
  const ligne = (g, d) => '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid var(--border2);font-size:13px;color:var(--white)"><span>' + g + '</span><span style="text-align:right">' + d + '</span></div>';
  const c = e.cout || {};
  root.innerHTML = gCarte('<div style="font-size:12px;color:var(--muted)">' + E((e.societe && e.societe.nom) || '') + '</div>'
      + '<div style="font-size:22px;font-weight:800;color:var(--white);margin:2px 0">' + E(e.plan || 'START') + '</div>'
      + '<div style="font-size:13px;color:var(--white)">' + E(aboSourceTexte(e)) + (e.prochaineEcheance ? ' · prochaine échéance ' + aboDate(e.prochaineEcheance) : '') + '</div>'
      + (alerte ? '<div style="margin-top:8px;font-size:13px;color:#f59e0b;font-weight:600">' + E(alerte) + '</div>' : ''))
    + gCarte('<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:4px">Ma capacité</div>'
      + ligne('👥 Chauffeurs', E(aboCapTexte(e.capacite && e.capacite.chauffeurs, 'chauffeur')))
      + ligne('🚐 Véhicules', E(aboCapTexte(e.capacite && e.capacite.vehicules, 'véhicule')))
      + ligne('⭐ Chauffeurs prioritaires', String(e.prioritaires || 0))
      + ligne('⏱️ Pointeuse', e.pointeuse ? 'incluse' : 'non incluse')
      + ((e.capacite && e.capacite.chauffeurs && e.capacite.chauffeurs.message) ? '<div style="font-size:12px;color:var(--muted);margin-top:8px">' + E(e.capacite.chauffeurs.message) + '</div>' : ''))
    + gCarte('<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:4px">Coût mensuel</div>'
      + ((c.offert && !(c.ttc > 0)) ? '<div style="font-size:13px;color:var(--white)">0,00 € — offert par MOBILEA</div>'
        : (c.offert ? '<div style="font-size:13px;color:var(--white);margin-bottom:4px">🎁 Forfait offert par MOBILEA</div>' : '')
          + (c.lignes || []).map(l => ligne(E(l.libelle) + (l.quantite > 1 ? ' × ' + l.quantite : ''), aboEur(l.ttc) + ' TTC')).join('')
          + ligne('<b>Total</b>', '<b>' + aboEur(c.ttc) + ' TTC</b>') + ligne('dont HT', aboEur(c.ht)) + ligne('dont TVA ' + (c.tvaTaux || 20) + ' %', aboEur(c.tva))))
    + gCarte('<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:6px">Fonctions incluses</div>'
      + '<div style="font-size:13px;color:var(--white);line-height:1.7">' + (e.fonctions || []).map(f => '✓ ' + E(f)).join('<br>') + '</div>'
      + (e.source === 'manuel' ? '<div style="font-size:11px;color:var(--muted);margin-top:10px;line-height:1.5">Votre forfait est offert par MOBILEA. Pour le modifier, contactez MOBILEA.</div>' : ''))
    + (e.prixSociete ? gCarte('<details' + (e.source === 'manuel' ? '' : ' open') + '><summary style="cursor:pointer;font-size:13px;font-weight:700;color:var(--white)">📋 Que comprend chaque forfait ?</summary><div style="margin-top:8px">' + aboComparatifHtml(e.prixSociete, e.plan) + '</div></details>') : '')
    + (e.source === 'manuel' ? '' : aboChoixHtml(e))
    + '<div id="abo-prio"></div>';      // chauffeurs prioritaires : pour tout gérant, toujours payants (19/12/2026)
  window._aboEtat = e;
  if (e.source !== 'manuel') { try { aboChoixMaj(); } catch(x) {} }
  if (document.getElementById('abo-prio')) { try { await aboPrioDessiner(e); } catch(x) {} }
};

// ── LOT 3 : choisir / changer son forfait et payer par carte (prix de SA société, calculés par le service) ──
function aboChoixHtml(e) {
  const px = e.prixSociete, ch = e.choix || {}, pay = e.paiement || {};
  if (!px) return '';
  const pal = (liste, mot) => liste.map((p, i) => [String(p.max), i === 0 ? p.max + ' ' + mot + (p.max > 1 ? 's' : '') + ' (inclus)' : 'jusqu\'à ' + p.max + ' ' + mot + 's (+' + aboEur(p.ttc) + ')']);
  const sel = (id, liste, val) => '<select id="' + id + '" onchange="aboChoixMaj()" style="' + G_IN + ';font-size:14px;padding:9px">' + liste.map(o => '<option value="' + E(o[0]) + '"' + (String(val) === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>').join('') + '</select>';
  const plans = [['START', 'START — gratuit'], ['PRO', 'PRO — ' + aboEur(px.plans.PRO) + ' TTC / mois'], ['BUSINESS', 'BUSINESS — ' + aboEur(px.plans.BUSINESS) + ' TTC / mois']];
  return gCarte('<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:4px">' + (pay.carte ? 'Changer mon forfait' : 'Choisir mon forfait') + '</div>'
    + gChamp('Forfait', sel('abo-g-plan', plans, ch.plan || e.plan || 'START'))
    + '<div id="abo-g-contenu" style="font-size:12.5px;line-height:1.45;margin:-2px 0 8px;border:1px solid var(--border2);border-radius:10px;padding:8px 10px">' + aboContenuCasesHtml(ch.plan || e.plan || 'START') + '</div>'
    + gChamp('Chauffeurs', sel('abo-g-pc', pal(px.packsChauffeurs, 'chauffeur'), ch.packChauffeurs || 1))
    + gChamp('Véhicules', sel('abo-g-pv', pal(px.packsVehicules, 'véhicule'), ch.packVehicules || 1))
    + '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px;color:var(--white)"><input type="checkbox" id="abo-g-pt" onchange="aboChoixMaj()"' + (ch.pointeuse ? ' checked' : '') + '> Pointeuse (+' + aboEur(px.pointeuse) + ' TTC / mois)</label>'
    + '<div id="abo-g-devis" style="font-size:13px;color:var(--white);margin-top:10px;line-height:1.6"></div>'
    + '<div id="abo-g-msg" style="font-size:12px;margin-top:6px;font-weight:600"></div>'
    + '<div style="margin-top:10px">' + (pay.disponible ? gBtn(pay.carte ? '✅ Valider le changement' : '💳 Payer par carte', 'aboPayer()', '#16a34a', true) : '<div style="font-size:12px;color:var(--muted)">Le paiement en ligne arrive bientôt. Pour changer de forfait maintenant, contactez MOBILEA.</div>') + '</div>'
    + (pay.client && pay.disponible ? '<div style="margin-top:8px">' + gBtn('🧾 Ma carte, mes factures, résiliation', 'aboPortail()', '#475569', true) + '</div>' : '')
    + '<div style="font-size:11px;color:var(--muted);margin-top:10px;line-height:1.5">🔒 Paiement sécurisé par Stripe, prélevé chaque mois. Une hausse s\'applique tout de suite (au prorata du mois en cours) ; une baisse s\'applique à la prochaine échéance. Résiliation : effet à la fin du mois payé, retour au forfait START, aucune donnée supprimée.' + (pay.mode === 'test' ? '<br><b>Mode essai : aucune vraie carte n\'est débitée.</b>' : '') + '</div>');
}
function aboChoixLire() {
  const v = id => (document.getElementById(id) || {}).value;
  return { plan: v('abo-g-plan'), packChauffeurs: parseInt(v('abo-g-pc'), 10) || 1, packVehicules: parseInt(v('abo-g-pv'), 10) || 1, pointeuse: !!(document.getElementById('abo-g-pt') || {}).checked };
}
let _aboDevisNo = 0;
window.aboChoixMaj = async function() {
  const z = document.getElementById('abo-g-devis'); if (!z) return;
  const no = ++_aboDevisNo, c = aboChoixLire();
  try { const zc = document.getElementById('abo-g-contenu'); if (zc) zc.innerHTML = aboContenuCasesHtml(c.plan); } catch(x) {}
  z.textContent = 'Calcul…';
  try {
    const r = await aboService(Object.assign({ action: 'devis' }, c));
    if (no !== _aboDevisNo) return;
    const ch = r.changement || {}, d = r.devisMaintenant || {}, f = r.devisApresEcheance;
    let h = 'Total : <b>' + aboEur(d.ttc) + ' TTC / mois</b> (' + aboEur(d.ht) + ' HT + ' + aboEur(d.tva) + ' TVA)';
    if (ch.sens === 'identique') h = 'C\'est votre forfait actuel : ' + h;
    if (ch.prorata && ch.prorata.aPayerMaintenantTtc > 0) h += '<br>À payer maintenant (prorata du mois) : <b>' + aboEur(ch.prorata.aPayerMaintenantTtc) + ' TTC</b>';
    if (f && ch.aVenir) h += '<br>À partir du ' + aboDate(ch.aVenir.le) + ' : <b>' + aboEur(f.ttc) + ' TTC / mois</b>';
    z.innerHTML = h;
  } catch(ex) { if (no === _aboDevisNo) z.textContent = aboTexte(ex); }
};
function aboOuvrirUrl(url) { if (typeof stripeOuvrir === 'function') stripeOuvrir(url); else { try { window.location.href = url; } catch(e) {} } }
window.aboPayer = async function() {
  const m = document.getElementById('abo-g-msg'), c = aboChoixLire();
  const dire = (t, ok) => { if (m) { m.textContent = t; m.style.color = ok ? '#16a34a' : '#dc2626'; } };
  dire('Un instant…', true);
  try {
    const r = await aboService(Object.assign({ action: 'paiement', retour: location.origin }, c));
    if (r.url) { dire('Ouverture de la page de paiement sécurisée…', true); aboOuvrirUrl(r.url); return; }
    if (r.inchange) { dire('C\'est déjà votre forfait.', true); return; }
    showToast(r.sens === 'baisse' ? '✅ Changement prévu à la prochaine échéance' : '✅ Forfait mis à jour');
    try { await gOptsCharger(); gNavConstruire(); } catch(e) {}
    renderGerantAbo();
  } catch(ex) { dire(aboTexte(ex)); }
};
window.aboPortail = async function() {
  try { const r = await aboService({ action: 'portail', retour: location.origin }); if (r.url) aboOuvrirUrl(r.url); }
  catch(ex) { showToast(aboTexte(ex), true); }
};
// ── « Que comprend chaque forfait ? » (19/12/2026, c31, demande de Mustafa) ──
// Même liste que le moteur du service (FONCTIONS de moteur-abonnements.js) : si une fonction change de forfait
// dans le moteur, la changer ici aussi. Chaque forfait comprend tout ce que contient le forfait d'en dessous.
const ABO_CONTENU = {
  START: [['Ma société', 'vos informations de société'], ['Mes chauffeurs', 'la liste de vos chauffeurs'], ['Mes véhicules', 'la liste de vos véhicules'],
    ['Mes courses', 'les courses qui vous sont attribuées'], ['Facturation MOBILEA', 'vos factures avec MOBILEA'], ['Mon abonnement', 'forfait, options, factures']],
  PRO: [['Tableau de bord', 'chiffre d\'affaires de votre société'], ['Nouveau transfert', 'créer vos propres courses'], ['Mes transferts', 'toutes les courses de votre société'],
    ['Attribution', 'donner une course à un de vos chauffeurs'], ['Offres réseau', 'proposer une course aux chauffeurs du réseau'], ['Dispatch / agenda', 'organiser les courses de la journée'],
    ['Planning privé', 'le planning de votre équipe'], ['Carte des chauffeurs', 'position de vos chauffeurs en direct'], ['Historique des positions', 'où étaient vos chauffeurs'],
    ['Messagerie équipe', 'écrire à vos chauffeurs'], ['Lien de suivi', 'votre client suit son chauffeur en direct']],
  BUSINESS: [['Clients privés', 'votre propre fichier clients'], ['Comptes clients', 'vos clients réservent eux-mêmes en ligne'], ['Tarifs privés', 'vos prix pour chaque client'],
    ['Facturation clients', 'factures à vos clients'], ['Partenaires / sous-traitants', 'vos sous-traitants et leurs chauffeurs'], ['Rapports et statistiques', 'chiffres détaillés de l\'activité'],
    ['Export CSV', 'vos données dans Excel'], ['Import Excel', 'importer vos courses ou clients'], ['Historique / audit', 'qui a fait quoi dans votre espace'], ['Paramètres société', 'préfixe, délais, réglages']]
};
// Ce que comprend un forfait, en cases (c34) : ✓ compris, — pas dans ce forfait. Liste cumulée START → PRO → BUSINESS.
function aboContenuCasesHtml(plan) {
  const rang = { START: 0, PRO: 1, BUSINESS: 2 }, r = rang[plan] != null ? rang[plan] : 0;
  return ['START', 'PRO', 'BUSINESS'].map(p => (ABO_CONTENU[p] || []).map(x => {
    const ok = rang[p] <= r;
    return '<label style="display:flex;gap:8px;align-items:flex-start;padding:3px 0;color:' + (ok ? 'var(--white)' : 'var(--muted)') + ';opacity:' + (ok ? '1' : '.55') + '">'
      + '<input type="checkbox" disabled' + (ok ? ' checked' : '') + ' style="margin-top:2px;flex-shrink:0">'
      + '<span><b>' + E(x[0]) + '</b> — ' + E(x[1]) + (ok ? '' : ' <span style="font-size:11px">(' + p + ')</span>') + '</span></label>';
  }).join('')).join('');
}
// Accès du gérant (les 12 cases de sa fiche) qui vont avec un forfait — même règle que le service des abonnements.
const ABO_ACCES_PLAN = { START: ['chauffeurs', 'vehicules'], PRO: ['suivi', 'agenda', 'planning'], BUSINESS: ['clients', 'facturation', 'soustraitants', 'rapports', 'historique', 'parametres'] };
function aboAccesDuPlan(plan, pointeuse) {
  const rang = { START: 0, PRO: 1, BUSINESS: 2 }, r = rang[plan] != null ? rang[plan] : 0, o = {};
  ['START', 'PRO', 'BUSINESS'].forEach(p => { if (rang[p] <= r) ABO_ACCES_PLAN[p].forEach(k => { o[k] = true; }); });
  if (pointeuse) o.pointage = true;
  return o;
}
window.aboAccesDuPlan = aboAccesDuPlan;
// Admin : forfait ou pointeuse changés → cases d'accès cochées selon le forfait, et application à l'enregistrement.
document.addEventListener('change', function (ev) {
  const id = ev.target && ev.target.id;
  if (id !== 'abo-adm-plan' && id !== 'abo-adm-pt') return;
  if (!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin')) return;
  try {
    const o = aboAccesDuPlan(gVal('abo-adm-plan'), !!(document.getElementById('abo-adm-pt') || {}).checked);
    G_OPTIONS.forEach(x => { const cb = document.getElementById('ch-gopt-' + x.k); if (cb) cb.checked = !!o[x.k]; });
    const ac = document.getElementById('abo-adm-acces'); if (ac) ac.checked = true;
    aboAdmMsg('Accès du gérant cochés selon le forfait ' + gVal('abo-adm-plan') + ' — appliqués à l\'enregistrement.', true);
  } catch (x) {}
});

function aboContenuTexte(plan) {
  const l = ABO_CONTENU[plan] || []; const n = l.map(x => x[0]).join(', ');
  return plan === 'START' ? n : (plan === 'PRO' ? 'Tout START, plus : ' : 'Tout PRO, plus : ') + n;
}
// px : prix de la société (centimes TTC) ; actuel : forfait en cours ; clair : couleurs pour fond clair (bloc admin).
// « 3 chauffeurs (gérant compris) et 3 véhicules » : premier palier du catalogue (19/12/2026, c32).
function aboInclusTexte(px) {
  const c = px && px.packsChauffeurs && px.packsChauffeurs[0] ? px.packsChauffeurs[0].max : 1, v = px && px.packsVehicules && px.packsVehicules[0] ? px.packsVehicules[0].max : 1;
  return c + ' chauffeur' + (c > 1 ? 's' : '') + ' (gérant compris) et ' + v + ' véhicule' + (v > 1 ? 's sont' : ' est');
}
function aboComparatifHtml(px, actuel, clair) {
  const eur = c => c ? aboEur(c) + ' TTC / mois' : 'gratuit';
  const coul = clair ? { t: '#0f172a', m: '#64748b', b: '#e2e8f0', f: '#f8fafc', a: '#0ea5e9' } : { t: 'var(--white)', m: 'var(--muted)', b: 'var(--border2)', f: 'transparent', a: '#38bdf8' };
  const plans = [['START', 'START', '', 'Pour le gérant qui conduit seul'], ['PRO', 'PRO', 'Tout START, plus :', 'Pour gérer une équipe et ses courses'], ['BUSINESS', 'BUSINESS', 'Tout PRO, plus :', 'Pour gérer aussi ses clients et sa facturation']];
  const prix = k => px && px.plans ? px.plans[k] : null;
  const pal = (l, mot) => (l || []).filter((p, i) => i > 0).map(p => 'jusqu\'à ' + p.max + ' ' + mot + 's : +' + aboEur(p.ttc)).join(' · ');
  const bloc = ([k, nom, avant, pour]) => '<div style="border:' + (k === actuel ? '2px solid ' + coul.a : '1px solid ' + coul.b) + ';border-radius:10px;padding:10px 12px;margin-top:8px;background:' + coul.f + '">'
    + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:14px;color:' + coul.t + '">' + nom + (k === actuel ? ' <span style="font-size:11px;color:' + coul.a + '">· votre forfait</span>' : '') + '</b>'
    + '<span style="font-size:12px;font-weight:700;color:' + coul.t + '">' + eur(prix(k)) + '</span></div>'
    + '<div style="font-size:11px;color:' + coul.m + ';margin:2px 0 4px">' + pour + '</div>'
    + (avant ? '<div style="font-size:12px;font-weight:700;color:' + coul.t + ';margin-top:4px">' + avant + '</div>' : '')
    + ABO_CONTENU[k].map(x => '<div style="font-size:12px;color:' + coul.t + ';line-height:1.5">✓ <b>' + E(x[0]) + '</b> <span style="color:' + coul.m + '">— ' + E(x[1]) + '</span></div>').join('') + '</div>';
  return '<div style="font-size:12px;color:' + coul.m + ';line-height:1.5">Chaque forfait comprend tout le forfait d\'en dessous. ' + aboInclusTexte(px) + ' inclus dans tous les forfaits.</div>'
    + plans.map(bloc).join('')
    + '<div style="border:1px dashed ' + coul.b + ';border-radius:10px;padding:10px 12px;margin-top:8px"><b style="font-size:13px;color:' + coul.t + '">Options, avec tous les forfaits</b>'
    + '<div style="font-size:12px;color:' + coul.t + ';line-height:1.6;margin-top:4px">👥 <b>Plus de chauffeurs</b> <span style="color:' + coul.m + '">— ' + E(pal(px && px.packsChauffeurs, 'chauffeur')) + '</span><br>'
    + '🚐 <b>Plus de véhicules</b> <span style="color:' + coul.m + '">— ' + E(pal(px && px.packsVehicules, 'véhicule')) + '</span><br>'
    + '⏱️ <b>Pointeuse</b> <span style="color:' + coul.m + '">— vos chauffeurs saisissent leurs heures de début et de fin ; +' + aboEur(px ? px.pointeuse : 490) + ' TTC / mois</span><br>'
    + '⭐ <b>Chauffeur prioritaire</b> <span style="color:' + coul.m + '">— voit les offres prioritaires 15 minutes avant les autres ; ' + aboEur(px ? px.prioritaire : 2990) + ' TTC / mois par chauffeur</span></div></div>'
    + '<div style="font-size:11px;color:' + coul.m + ';margin-top:8px">Prix TTC, TVA 20 % comprise.</div>';
}
// Chauffeurs actifs d'une société (19/12/2026, c30) : fiches seules, 8 s au plus, jamais d'attente sans fin.
async function aboChauffeursSociete(e, depuisMemoire) {
  const soc = (e && e.societe) || {}, nomSoc = String(soc.nom || '').trim(), monSoc = String((typeof SESSION !== 'undefined' && SESSION && SESSION.socNom) || '').trim();
  let toutes = [];
  if (depuisMemoire) toutes = (typeof D !== 'undefined' && D.chauffeurs) || [];
  else {
    try { toutes = await Promise.race([fbGet('chauffeurs'), new Promise(ok => setTimeout(() => ok(null), 8000))]) || []; } catch(x) { toutes = []; }
    if (!toutes.length && typeof D !== 'undefined' && D.chauffeurs) toutes = D.chauffeurs;
  }
  return toutes.filter(c => c && !c.archived && (c.societeId ? c.societeId === soc.id : ((c.soc_nom || '').trim() && ((c.soc_nom || '').trim() === nomSoc || (!depuisMemoire && (c.soc_nom || '').trim() === monSoc)))));
}
// Chauffeurs prioritaires ⭐ — TOUJOURS PAYANTS (19/12/2026, décision de Mustafa), même quand le forfait est offert.
// Prix du prioritaire de SA société, par chauffeur et par mois, payé par carte. Sans abonnement par carte en cours,
// cocher un chauffeur ouvre la page de paiement Stripe ; la ⭐ est posée dès que le paiement est reçu. Une ⭐ offerte
// par MOBILEA est affichée comme telle et ne se retire que par MOBILEA.
async function aboPrioDessiner(e) {
  const z = document.getElementById('abo-prio'); if (!z) return;
  z.innerHTML = gCarte('<div style="font-size:13px;font-weight:700;color:var(--white)">⭐ Chauffeurs prioritaires</div><div style="font-size:12px;color:var(--muted);margin-top:4px">Chargement de vos chauffeurs…</div>');
  const liste = await aboChauffeursSociete(e);
  const pl = e.prioritairesListe || {}, pay = e.paiement || {};
  const prix = (e.prixSociete && e.prixSociete.prioritaire != null) ? aboEur(e.prixSociete.prioritaire) : '29,90 €';
  const ligneCh = c => {
    const p = pl[c._id], nom = E(((c.prenom || '') + ' ' + (c.nom || '')).trim());
    if (p && p.source === 'admin') return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--border2);font-size:13px;color:var(--white)"><span>⭐ ' + nom + '</span><span style="font-size:11px;color:var(--muted)">🎁 offert par MOBILEA</span></div>';
    const coche = !!p || (!e.prioritairesListe && c.prioritaire === true);
    const attente = p && p.source === 'paye' && !p.actif ? ' <span style="font-size:11px;color:#f59e0b">⚠️ paiement en attente</span>' : '';
    return '<label style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--border2);font-size:13px;color:var(--white)"><span>' + (coche ? '⭐ ' : '') + nom + attente + '</span><span style="display:flex;align-items:center;gap:8px"><span style="font-size:11px;color:var(--muted)">' + prix + '/mois</span><input type="checkbox" ' + (coche ? 'checked ' : '') + 'onchange="aboPrio(\'' + E(c._id) + '\', this)"></span></label>';
  };
  z.innerHTML = gCarte('<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:4px">⭐ Chauffeurs prioritaires — ' + prix + ' TTC / mois par chauffeur</div>'
    + '<div style="font-size:11px;color:var(--muted);margin-bottom:6px;line-height:1.5">Payé par carte' + (pay.carte ? ', ajouté à votre abonnement par carte (prorata le premier mois).' : ' : cochez un chauffeur, la page de paiement sécurisée s\'ouvre ; la ⭐ est posée dès que le paiement est reçu.')
    + (e.source === 'manuel' ? ' Votre forfait reste offert par MOBILEA : seuls les chauffeurs prioritaires sont payants.' : '')
    + ' Ils voient les offres prioritaires 15 minutes avant les autres ; la priorité ne garantit pas l\'attribution.</div>'
    + (pay.disponible === false ? '<div style="font-size:12px;color:#f59e0b;margin-bottom:6px">Le paiement en ligne n\'est pas encore activé : contactez MOBILEA.</div>' : '')
    + (liste.length ? liste.map(ligneCh).join('') : '<div style="font-size:13px;color:var(--muted)">Aucun chauffeur.</div>')
    + ((pay.client && e.source === 'manuel') ? '<button type="button" class="btn btn-ghost btn-sm" style="margin-top:10px;width:100%" onclick="aboPortail()">🧾 Ma carte, mes factures, résiliation</button>' : ''));
}
window.aboPrio = async function(id, cb) {
  const actif = !!cb.checked; cb.disabled = true;
  try {
    const r = await aboService({ action: 'priorite', chauffeurId: id, actif: actif, retour: location.origin });
    if (r && r.paiement && r.url) {          // pas d'abonnement par carte : paiement d'abord, ⭐ posée au retour
      cb.checked = false; cb.disabled = false;
      showToast('💳 Chauffeur prioritaire : ' + aboEur(r.ttc) + ' TTC / mois — page de paiement sécurisée');
      aboOuvrirUrl(r.url); return;
    }
    showToast(actif ? '⭐ Chauffeur prioritaire ajouté — facturé sur votre carte' : 'Priorité retirée');
    try { fbInvalidate('chauffeurs'); } catch(e) {} renderGerantAbo();
  }
  catch(ex) { cb.checked = !actif; cb.disabled = false; showToast(ex && ex.code === 'offert_admin' ? ex.message : aboTexte(ex), true); }
};
// Retour de la page de paiement Stripe : ouvrir « Mon abonnement ».
(function() {
  const h = String(location.hash || '');
  if (!/^#abonnement/.test(h)) return;
  let essais = 0;
  const ouvrir = function() {
    essais++;
    try {
      if (typeof SESSION !== 'undefined' && SESSION && SESSION.gerant === true && document.querySelector('[data-p="gerant-abo"]')) {
        gp('gerant-abo', document.querySelector('[data-p="gerant-abo"]')); renderGerantAbo();
        if (h === '#abonnement-paye') showToast('✅ Paiement reçu — votre forfait est activé dans quelques secondes');
        if (h === '#abonnement-annule') showToast('Paiement annulé : rien n\'a été débité');
        try { history.replaceState(null, '', location.pathname); } catch(e) {}
        return;
      }
    } catch(e) {}
    if (essais < 30) setTimeout(ouvrir, 1000);
  };
  setTimeout(ouvrir, 1500);
})();

// Le menu « Mon abonnement » est visible pour tout gérant (même sans option cochée).
(function() {
  const base = window.gNavConstruire || (typeof gNavConstruire === 'function' ? gNavConstruire : null);
  if (!base) return;
  const avecAbo = function() {
    base.apply(this, arguments);
    try {
      if (!(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true)) return;
      const nav = document.getElementById('main-nav'); if (!nav || nav.querySelector('[data-p="gerant-abo"]')) return;
      gPagesCreer();
      if (!document.getElementById('page-gerant-abo')) return;
      const ancre = nav.querySelector('.dyn-nav[data-p="messagerie"]');
      const b = gNavBtn('gerant-abo', 'fa-credit-card', 'Mon abonnement');
      if (ancre) ancre.insertAdjacentElement('beforebegin', b); else nav.appendChild(b);
    } catch(e) {}
  };
  window.gNavConstruire = avecAbo;
  try { gNavConstruire = avecAbo; } catch(e) {}
})();

// ── ADMIN : abonnement de la société dans la fiche du gérant ────────────────
const ABO_ADM = { uid: '', ficheId: '', soc: '', etat: null, cat: null };
function aboAdmBloc() {
  let z = document.getElementById('g-admin-plan');
  if (z) return z;
  const opts = document.getElementById('g-admin-opts'); if (!opts) return null;
  z = document.createElement('div'); z.id = 'g-admin-plan';
  z.style.cssText = 'margin-top:10px;padding:12px;background:#f0f9ff;border:1px solid #7dd3fc;border-radius:var(--r-sm);font-size:12px;color:#0f172a;line-height:1.5';
  opts.insertAdjacentElement('beforebegin', z);
  return z;
}
function aboPlansPrix(prix) {
  if (!prix) return ABO_PLANS;
  return ABO_PLANS.map(p => [p[0], p[0] + (p[0] === 'START' ? ' — gratuit' : ' — ' + aboEur(prix.plans[p[0]]) + ' TTC / mois')]);
}
// Prix propres à la société : modifiables par l'admin seulement (le service vérifie et journalise).
function aboEuroVal(c) { return ((parseInt(c, 10) || 0) / 100).toFixed(2).replace('.', ','); }
function aboPrixEditeur(prix) {
  if (!prix) return '';
  const champ = (id, lib, c) => '<label style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:3px 0"><span>' + lib + '</span><span><input type="text" inputmode="decimal" id="' + id + '" value="' + aboEuroVal(c) + '" style="' + G_IN + ';width:90px;font-size:13px;padding:6px;text-align:right"> €</span></label>';
  return '<details id="abo-adm-prix" style="margin-top:10px;border-top:1px solid #bae6fd;padding-top:6px"><summary style="cursor:pointer;font-weight:700;color:#075985">💶 Prix pour cette société' + (prix.propres ? ' (personnalisés)' : ' (prix par défaut)') + '</summary>'
    + '<div style="color:#64748b;margin:4px 0">Prix TTC par mois. La TVA (20 %) est calculée automatiquement. START et la capacité incluse (premier palier) restent gratuits.</div>'
    + champ('abo-px-PRO', 'Forfait PRO', prix.plans.PRO) + champ('abo-px-BUSINESS', 'Forfait BUSINESS', prix.plans.BUSINESS)
    + champ('abo-px-pointeuse', 'Pointeuse', prix.pointeuse) + champ('abo-px-prioritaire', 'Chauffeur prioritaire (par chauffeur)', prix.prioritaire)
    + '<div style="font-weight:700;margin-top:6px">Chauffeurs supplémentaires</div>' + prix.packsChauffeurs.filter((p, i) => i > 0).map(p => champ('abo-px-pc-' + p.max, 'jusqu\'à ' + p.max, p.ttc)).join('')
    + '<div style="font-weight:700;margin-top:6px">Véhicules supplémentaires</div>' + prix.packsVehicules.filter((p, i) => i > 0).map(p => champ('abo-px-pv-' + p.max, 'jusqu\'à ' + p.max, p.ttc)).join('')
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn btn-p btn-xs" onclick="aboAdmPrix(false)">💾 Enregistrer les prix</button>'
    + (prix.propres ? '<button type="button" class="btn btn-ghost btn-xs" onclick="aboAdmPrix(true)">Revenir aux prix par défaut</button>' : '') + '</div>'
    + '<div style="color:#64748b;margin-top:4px">La raison (champ ci-dessus) est obligatoire.</div></details>';
}
function aboLireEuro(id) {
  const v = String(gVal(id) || '').trim().replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return NaN;
  return Math.round(parseFloat(v) * 100);
}
window.aboAdmPrix = async function(defaut) {
  if (!(SESSION && SESSION.role === 'admin') || !ABO_ADM.soc) return;
  const raison = String(gVal('abo-adm-raison') || '').trim();
  if (raison.length < 3) { aboAdmMsg('Indiquez la raison (au moins 3 caractères).'); return; }
  const base = ABO_ADM.cat || {}; let tarifs = {};
  if (!defaut) {
    // Seuls les prix différents des prix par défaut sont enregistrés pour la société.
    const diff = (id, def, mettre) => { const v = aboLireEuro(id); if (isNaN(v)) throw new Error('Montant invalide : ' + id.replace('abo-px-', '')); if (v !== def) mettre(v); };
    try {
      ['PRO', 'BUSINESS'].forEach(k => diff('abo-px-' + k, base.plans && base.plans[k] && base.plans[k].ttc, v => { (tarifs.plans = tarifs.plans || {})[k] = v; }));
      diff('abo-px-pointeuse', base.pointeuse && base.pointeuse.ttc, v => { tarifs.pointeuse = v; });
      diff('abo-px-prioritaire', base.prioritaire && base.prioritaire.ttc, v => { tarifs.prioritaire = v; });
      [['packsChauffeurs', 'pc'], ['packsVehicules', 'pv']].forEach(([k, c]) => (base[k] || []).filter((p, i) => i > 0).forEach(p => diff('abo-px-' + c + '-' + p.max, p.ttc, v => { (tarifs[k] = tarifs[k] || {})[p.max] = v; })));
    } catch(ex) { aboAdmMsg(ex.message); return; }
  }
  aboAdmMsg('Enregistrement des prix…', true);
  try {
    const r = await aboService({ action: 'tarifs_societe', societeId: ABO_ADM.soc, tarifs: tarifs, raison: raison });
    showToast(defaut || !Object.keys(tarifs).length ? '✅ Prix par défaut pour cette société' : '✅ Prix de la société enregistrés — coût actuel : ' + (r.cout && r.cout.offert ? 'offert' : aboEur(r.cout && r.cout.ttc) + ' TTC'));
    await aboAdmOuvrir(ABO_ADM.ficheId);
  } catch(ex) { aboAdmMsg(aboTexte(ex)); }
};
function aboPaliers(liste) {
  return (liste || []).map((p, i) => [String(p.max), i === 0 ? p.max + ' (inclus)' : 'jusqu\'à ' + p.max + (p.ttc ? ' (+' + aboEur(p.ttc) + ')' : '')]).concat([['illimite', 'Illimité']]);
}
function aboSelect(id, liste, val) {
  return '<select id="' + id + '" style="' + G_IN + ';font-size:13px;padding:8px">' + liste.map(o => '<option value="' + E(o[0]) + '"' + (String(val) === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>').join('') + '</select>';
}
async function aboAdmOuvrir(chauffeurId) {
  const z = aboAdmBloc(); if (!z) return;
  if (!(SESSION && SESSION.role === 'admin')) { z.style.display = 'none'; return; }
  const c = chauffeurId ? (D.chauffeurs || []).find(x => x._id === chauffeurId) : null;
  ABO_ADM.uid = (c && c.uid) || ''; ABO_ADM.ficheId = chauffeurId || ''; ABO_ADM.soc = ''; ABO_ADM.etat = null;
  if (!c || c.gerant !== true) { z.style.display = 'none'; aboAdmCases(false); return; }
  z.style.display = '';
  z.innerHTML = '<b>🏢 Abonnement de la société</b> — chargement…';
  if (!c.uid) { z.innerHTML = '<b>🏢 Abonnement de la société</b><br>Ce gérant ne s\'est pas encore connecté : l\'abonnement se règle après sa première connexion.'; aboAdmCases(false); return; }
  let soc = null; try { soc = await gRest('GET', 'societe_de/' + c.uid); } catch(e) {}
  if (ABO_ADM.ficheId !== (chauffeurId || '')) return;
  if (!soc) {
    z.innerHTML = '<b>🏢 Abonnement de la société</b><br>Ce gérant n\'est rattaché à aucune société.'
      + '<div style="margin-top:8px"><button type="button" class="btn btn-ghost btn-xs" onclick="aboAdmRattacher()">🔗 Le rattacher à « ' + E(c.soc_nom || '') + ' »</button></div>'
      + '<div id="abo-adm-msg" style="margin-top:6px;color:#b45309"></div>';
    aboAdmCases(false); return;
  }
  ABO_ADM.soc = soc;
  let e;
  try { e = await aboService({ action: 'etat', societeId: soc }); } catch(ex) { z.innerHTML = '<b>🏢 Abonnement de la société</b><br>' + E(aboTexte(ex)); aboAdmCases(false); return; }
  if (ABO_ADM.ficheId !== (chauffeurId || '')) return;
  try { ABO_ADM.cat = ABO_ADM.cat || await gRest('GET', 'catalogue_abonnement'); } catch(e2) {}
  ABO_ADM.etat = e;
  const a = e.abonnement || {}, choix = (a.manualOverride && a.override) ? a.override : a;
  const cat = ABO_ADM.cat || {};
  const c2 = e.cout || {};
  const journal = Object.values(e.journal || {}).sort((x, y) => String(y.le).localeCompare(String(x.le))).slice(0, 8);
  const geree = !!(a.optionsSynchro === true);
  z.innerHTML = '<div style="font-size:13px;font-weight:800;color:#075985;margin-bottom:4px">🏢 Abonnement de la société « ' + E((e.societe && e.societe.nom) || '') + ' »</div>'
    + '<div>Plan actuel : <b>' + E(e.plan) + '</b> · ' + E(aboSourceTexte(Object.assign({}, e, { etat: e.etat }))) + (a.overrideReason ? ' — « ' + E(a.overrideReason) + ' »' : '') + '</div>'
    + '<div>Chauffeurs : <b>' + E(aboCapTexte(e.capacite.chauffeurs, 'chauffeur')) + '</b> · Véhicules : <b>' + E(aboCapTexte(e.capacite.vehicules, 'véhicule')) + '</b> · ⭐ ' + (e.prioritaires || 0) + ' · Pointeuse : ' + (e.pointeuse ? 'oui' : 'non') + '</div>'
    + '<div>Coût : <b>' + (c2.offert ? '0,00 € (offert)' : aboEur(c2.ttc) + ' TTC') + '</b>' + (c2.offert ? '' : ' = ' + aboEur(c2.ht) + ' HT + ' + aboEur(c2.tva) + ' TVA ' + (c2.tvaTaux || 20) + ' %') + '</div>'
    + '<div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px">'
    +   '<div style="grid-column:1/-1">' + gChamp('Forfait', aboSelect('abo-adm-plan', aboPlansPrix(e.prix), choix.plan || 'START')) + '</div>'
    +   '<div>' + gChamp('Chauffeurs', aboSelect('abo-adm-pc', aboPaliers((e.prix && e.prix.packsChauffeurs) || cat.packsChauffeurs), choix.packChauffeurs || 1)) + '</div>'
    +   '<div>' + gChamp('Véhicules', aboSelect('abo-adm-pv', aboPaliers((e.prix && e.prix.packsVehicules) || cat.packsVehicules), choix.packVehicules || 1)) + '</div>'
    + '</div>'
    + '<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;color:#075985">📋 Que comprend chaque forfait ?</summary><div style="margin-top:6px">' + aboComparatifHtml(e.prix, e.plan, true) + '</div></details>'
    + '<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="abo-adm-pt"' + (choix.pointeuse ? ' checked' : '') + '> Pointeuse (' + aboEur(e.prix ? e.prix.pointeuse : 490) + ' TTC / mois)</label>'
    + '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:6px"><input type="checkbox" id="abo-adm-acces"' + (geree ? ' checked' : '') + '> <span>Ouvrir au gérant exactement les pages de ce forfait<br><span style="color:#64748b">' + (geree ? 'Déjà le cas : les accès suivent le forfait.' : 'Décoché : ses accès actuels ne changent pas.') + '</span></span></label>'
    + gChamp('Raison (obligatoire)', '<input type="text" id="abo-adm-raison" maxlength="200" placeholder="ex. offert en attendant le paiement en ligne" style="' + G_IN + ';font-size:13px;padding:8px">')
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
    +   '<button type="button" class="btn btn-p btn-xs" onclick="aboAdmEnregistrer()">🎁 Enregistrer le forfait (offert)</button>'
    +   (a.manualOverride ? '<button type="button" class="btn btn-ghost btn-xs" onclick="aboAdmRetirer()">Retirer l\'offre</button>' : '')
    + '</div>'
    + '<div id="abo-adm-msg" style="margin-top:6px;font-weight:600"></div>'
    + '<div id="abo-adm-prio" style="margin-top:10px;border-top:1px solid #bae6fd;padding-top:6px"></div>'
    + aboPrixEditeur(e.prix)
    + (journal.length ? '<div style="margin-top:10px;border-top:1px solid #bae6fd;padding-top:6px"><b>Historique</b>' + journal.map(j => '<div style="color:#334155">' + aboDate(j.le) + ' — ' + E(aboTypeTexte(j.type)) + (j.avant && j.apres ? ' : ' + E((j.avant.override || j.avant).plan || '') + ' → ' + E((j.apres.override || j.apres).plan || '') : '') + (j.raison && !/^-|^[A-Za-z0-9]{20,}$/.test(j.raison) ? ' — ' + E(j.raison) : '') + '</div>').join('') + '</div>' : '');
  aboAdmCases(geree);
  try { await aboAdmPrioDessiner(e); } catch(x) {}
}
// ⭐ Prioritaires de la société, côté admin (c30) : offrir (gratuit pour la société) ou retirer. Une ⭐ payée par le
// gérant peut aussi être retirée par l'admin (le service met la facture Stripe à jour).
async function aboAdmPrioDessiner(e) {
  const z = document.getElementById('abo-adm-prio'); if (!z) return;
  const pl = e.prioritairesListe || {}, prix = (e.prixSociete && e.prixSociete.prioritaire != null) ? aboEur(e.prixSociete.prioritaire) : '29,90 €';
  const liste = await aboChauffeursSociete(e, true);
  const ligne = c => {
    const p = pl[c._id], nom = E(((c.prenom || '') + ' ' + (c.nom || '')).trim() || c._id), id = E(c._id);
    const etat = !p ? (c.prioritaire === true ? '<span style="color:#b45309">⭐ posée sur la fiche (hors abonnement)</span>' : '<span style="color:#64748b">non prioritaire</span>')
      : p.source === 'admin' ? '<span style="color:#15803d">⭐ 🎁 offert par MOBILEA</span>'
      : p.actif === false ? '<span style="color:#b45309">⭐ ⚠️ paiement en attente</span>' : '<span style="color:#075985">⭐ 💳 payé par le gérant (' + prix + '/mois)</span>';
    const bouton = (p || c.prioritaire === true)
      ? '<button type="button" class="btn btn-ghost btn-xs" data-prio="' + id + '" onclick="aboAdmPrio(\'' + id + '\', false, this)">Retirer</button>'
      : '<button type="button" class="btn btn-p btn-xs" data-prio="' + id + '" onclick="aboAdmPrio(\'' + id + '\', true, this)">🎁 Offrir ⭐</button>';
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #e0f2fe"><span>' + nom + '<br><span style="font-size:11px">' + etat + '</span></span>' + bouton + '</div>';
  };
  z.innerHTML = '<b>⭐ Chauffeurs prioritaires</b><div style="color:#64748b;font-size:11px;margin:2px 0 4px">« 🎁 Offrir » : gratuit pour la société, le gérant ne peut pas le retirer. Sinon le gérant le paie ' + prix + ' TTC / mois par chauffeur.</div>'
    + (liste.length ? liste.map(ligne).join('') : '<div style="color:#64748b">Aucun chauffeur actif dans cette société.</div>');
}
window.aboAdmPrio = async function(id, actif, bouton) {
  if (!(SESSION && SESSION.role === 'admin') || !ABO_ADM.soc) return;
  if (!actif && bouton && bouton.dataset.sur !== '1') { bouton.dataset.sur = '1'; bouton.textContent = 'Confirmer le retrait'; return; }
  if (bouton) bouton.disabled = true;
  try {
    await aboService({ action: 'priorite', societeId: ABO_ADM.soc, chauffeurId: id, actif: actif, offert: true });
    const c = (D.chauffeurs || []).find(x => x._id === id); if (c) c.prioritaire = actif;
    if (ABO_ADM.ficheId === id) { const cb = document.getElementById('ch-prioritaire'); if (cb) cb.checked = actif; }
    try { fbInvalidate('chauffeurs'); } catch(x) {}
    showToast(actif ? '🎁 Chauffeur prioritaire offert' : 'Priorité retirée');
    await aboAdmOuvrir(ABO_ADM.ficheId);
  } catch(ex) { if (bouton) bouton.disabled = false; aboAdmMsg(aboTexte(ex)); }
};
// Case « ⭐ Chauffeur prioritaire » de la fiche (admin) : pour un chauffeur rattaché à une société, elle passe par le
// service (⭐ offerte, comptée dans l'abonnement) au lieu d'écrire seulement le drapeau.
document.addEventListener('change', async function(ev) {
  const cb = ev.target; if (!cb || cb.id !== 'ch-prioritaire') return;
  if (!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin')) return;
  const c = ABO_ADM.ficheId ? (D.chauffeurs || []).find(x => x._id === ABO_ADM.ficheId) : null;
  if (!c || !c.societeId) return;
  const actif = !!cb.checked; cb.disabled = true;
  try {
    await aboService({ action: 'priorite', societeId: c.societeId, chauffeurId: c._id, actif: actif, offert: true });
    c.prioritaire = actif; try { fbInvalidate('chauffeurs'); } catch(x) {}
    showToast(actif ? '🎁 Chauffeur prioritaire offert' : 'Priorité retirée');
  } catch(ex) { cb.checked = !actif; showToast(aboTexte(ex), true); }
  cb.disabled = false;
});
// Accès gérés par le forfait : les 12 cases deviennent un simple affichage.
function aboAdmCases(geree) {
  try {
    G_OPTIONS.forEach(o => { const cb = document.getElementById('ch-gopt-' + o.k); if (cb) cb.disabled = geree ? true : cb.disabled; });
    const info = document.getElementById('g-admin-opts-info');
    const bloc = document.getElementById('g-admin-opts'); if (bloc) bloc.dataset.plan = geree ? '1' : '0';
    if (info && geree) info.textContent = 'ℹ️ Accès gérés par le forfait de la société (bloc ci-dessus).';
    const ancien = document.getElementById('g-admin-abo'); if (ancien) ancien.style.display = 'none';
  } catch(e) {}
}
function aboAdmMsg(t, ok) { const m = document.getElementById('abo-adm-msg'); if (m) { m.textContent = t; m.style.color = ok ? '#15803d' : '#b91c1c'; } }
window.aboAdmEnregistrer = async function() {
  if (!(SESSION && SESSION.role === 'admin') || !ABO_ADM.soc) return;
  const raison = String(gVal('abo-adm-raison') || '').trim();
  if (raison.length < 3) { aboAdmMsg('Indiquez la raison (au moins 3 caractères).'); return; }
  const pal = v => v === 'illimite' ? 'illimite' : parseInt(v, 10);
  const corps = { action: 'activer_manuel', societeId: ABO_ADM.soc, plan: gVal('abo-adm-plan'), packChauffeurs: pal(gVal('abo-adm-pc')), packVehicules: pal(gVal('abo-adm-pv')),
    pointeuse: !!(document.getElementById('abo-adm-pt') || {}).checked, ecrireOptions: !!(document.getElementById('abo-adm-acces') || {}).checked, raison: raison };
  aboAdmMsg('Enregistrement…', true);
  try {
    const r = await aboService(corps);
    const ch = (r.options || []).map(o => (o.gagne.length ? '+' + o.gagne.length : '') + (o.perd.length ? ' −' + o.perd.length : '')).filter(Boolean).join(', ');
    showToast('✅ Forfait ' + corps.plan + ' enregistré' + (corps.ecrireOptions && ch ? ' — accès du gérant : ' + ch : ''));
    await aboAdmOuvrir(ABO_ADM.ficheId);
    try { await gAdminOptsOuvrirBaseCases(ABO_ADM.ficheId); } catch(e) {}
  } catch(ex) { aboAdmMsg(aboTexte(ex)); }
};
window.aboAdmRetirer = async function() {
  if (!(SESSION && SESSION.role === 'admin') || !ABO_ADM.soc) return;
  const raison = String(gVal('abo-adm-raison') || '').trim();
  if (raison.length < 3) { aboAdmMsg('Indiquez la raison du retrait (au moins 3 caractères).'); return; }
  const b = document.querySelector('#g-admin-plan [onclick="aboAdmRetirer()"]');
  if (b && b.dataset.sur !== '1') { b.dataset.sur = '1'; b.textContent = 'Confirmer : retour au forfait payé ou START'; return; }
  try {
    await aboService({ action: 'retirer_manuel', societeId: ABO_ADM.soc, raison: raison, ecrireOptions: !!(document.getElementById('abo-adm-acces') || {}).checked });
    showToast('Offre retirée'); await aboAdmOuvrir(ABO_ADM.ficheId);
  } catch(ex) { aboAdmMsg(aboTexte(ex)); }
};
window.aboAdmRattacher = async function() {
  if (!(SESSION && SESSION.role === 'admin') || !ABO_ADM.ficheId) return;
  try { const r = await aboService({ action: 'rattacher_gerant', ficheId: ABO_ADM.ficheId }); showToast(r.societeCreee ? '✅ Société créée et gérant rattaché' : '✅ Gérant rattaché à sa société'); await aboAdmOuvrir(ABO_ADM.ficheId); }
  catch(ex) { aboAdmMsg(aboTexte(ex)); }
};
// Relit les cases (affichage) après un changement de forfait.
async function gAdminOptsOuvrirBaseCases(chauffeurId) {
  const c = chauffeurId ? (D.chauffeurs || []).find(x => x._id === chauffeurId) : null; if (!c || !c.uid) return;
  const o = await gRest('GET', 'gerant_options/' + c.uid);
  G_OPTIONS.forEach(x => { const cb = document.getElementById('ch-gopt-' + x.k); if (cb) cb.checked = !!(o && o[x.k] === true); });
}
(function() {
  const ouvrir = window.gAdminOptsOuvrir, lire = window.gAdminOptsLire;
  if (typeof ouvrir === 'function') {
    const n = async function(chauffeurId) { await ouvrir(chauffeurId); try { await aboAdmOuvrir(chauffeurId); } catch(e) {} };
    window.gAdminOptsOuvrir = n; try { gAdminOptsOuvrir = n; } catch(e) {}
  }
  if (typeof lire === 'function') {
    // Accès gérés par le forfait : l'enregistrement de la fiche ne réécrit pas les cases.
    const l = function() { const bloc = document.getElementById('g-admin-opts'); return (bloc && bloc.dataset.plan === '1') ? { _forfait: true } : lire(); };
    window.gAdminOptsLire = l; try { gAdminOptsLire = l; } catch(e) {}
  }
  const enr = window.gAdminOptsEnregistrer;
  if (typeof enr === 'function') {
    // Si l'admin retire « Gérant » (fiche enregistrée sans gérant), les accès sont retirés comme avant ;
    // sinon, rien n'est écrit : le forfait de la société décide.
    const e2 = async function(chauffeurId, data, saisie) {
      if (saisie && saisie._forfait === true) {
        if (data && data.gerant === true) return;
        const vide = {}; G_OPTIONS.forEach(x => { vide[x.k] = false; });
        return enr(chauffeurId, data, vide);
      }
      return enr(chauffeurId, data, saisie);
    };
    window.gAdminOptsEnregistrer = e2; try { gAdminOptsEnregistrer = e2; } catch(e) {}
  }
})();

// ═══════════════════════════════════════════════════════════════════════════
//  ADMIN — page « Abonnements gérants » (19/12/2026, demande de Mustafa)
//  • Prix PAR DÉFAUT des abonnements : forfaits PRO / BUSINESS, pointeuse, chauffeur prioritaire, paliers de
//    chauffeurs et de véhicules. Enregistrés par le service (contrôles, journal, prix envoyés à Stripe pour les
//    abonnements par carte en cours, à partir de la prochaine échéance).
//  • Liste des sociétés : forfait, origine (offert / carte / gratuit), prioritaires, prix propres, coût du mois.
//    « Modifier » ouvre la fiche du gérant sur « 💶 Prix pour cette société » (prix propres, forfait offert).
// ═══════════════════════════════════════════════════════════════════════════
const ABG = { liste: [], prix: null };
function abgChamp(id, lib, c) {
  return '<label style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0;font-size:13px;color:var(--white)"><span>' + lib + '</span><span style="white-space:nowrap"><input type="text" inputmode="decimal" id="' + id + '" value="' + aboEuroVal(c) + '" style="' + G_IN + ';width:96px;font-size:14px;padding:7px;text-align:right"> €</span></label>';
}
window.renderAbonnementsGerants = async function() {
  const root = document.getElementById('abg-root'); if (!root) return;
  if (!(SESSION && SESSION.role === 'admin')) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Réservé à l\'administrateur.</div>'; return; }
  root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>';
  let r;
  try { r = await aboService({ action: 'liste_societes' }); }
  catch(ex) {
    root.innerHTML = '<div style="padding:24px;color:var(--white)">' + E(ex && ex.code === 'action_inconnue' ? 'Le service des abonnements doit d\'abord être mis à jour (version 9).' : aboTexte(ex)) + '</div>';
    return;
  }
  if (!r || !r.prixParDefaut || !r.prixParDefaut.plans) { root.innerHTML = '<div style="padding:24px;color:var(--white)">Le service des abonnements ne répond pas comme prévu : il doit d\'abord être mis à jour (version 9).</div>'; return; }
  ABG.liste = r.societes || []; ABG.prix = r.prixParDefaut;
  const p = ABG.prix;
  const SRC = { manuel: '🎁 Offert', stripe: '💳 Carte', aucun: 'Gratuit' };
  let h = '<div class="sec" style="margin-bottom:16px"><div class="sec-h"><div class="sec-t"><i class="fas fa-euro-sign"></i> Prix par défaut des abonnements</div></div><div style="padding:14px 16px">'
    + '<div style="font-size:12px;color:var(--muted);margin-bottom:10px;line-height:1.5">Prix TTC par mois, pour toutes les sociétés qui n\'ont pas leurs propres prix. TVA 20 % calculée automatiquement. START et la capacité incluse restent gratuits. Pour un abonnement déjà payé par carte, le nouveau prix vaut à partir de la prochaine échéance.'
    + (r.modifieLe ? ' Dernière modification : ' + E(aboDate(r.modifieLe)) + '.' : '') + '</div>'
    + '<div style="border:1px solid var(--border2);border-radius:10px;padding:10px 12px;margin-bottom:12px"><div style="font-weight:700;color:var(--white);margin-bottom:6px">🎁 Inclus gratuitement dans tous les forfaits</div>'
    + '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--white)">'
    + '<label>Chauffeurs (gérant compris) <input type="number" id="abg-inc-c" min="1" max="' + Math.max(1, ((p.packsChauffeurs[1] || {}).max || 51) - 1) + '" step="1" value="' + E(String(p.packsChauffeurs[0].max)) + '" style="' + G_IN + ';width:70px;margin-left:6px"></label>'
    + '<label>Véhicules <input type="number" id="abg-inc-v" min="1" max="' + Math.max(1, ((p.packsVehicules[1] || {}).max || 51) - 1) + '" step="1" value="' + E(String(p.packsVehicules[0].max)) + '" style="' + G_IN + ';width:70px;margin-left:6px"></label></div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:4px">Toujours plus petit que le premier pack payant (jusqu\'à ' + E(String((p.packsChauffeurs[1] || {}).max || '—')) + ' chauffeurs / ' + E(String((p.packsVehicules[1] || {}).max || '—')) + ' véhicules).</div></div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 24px">'
    + '<div>' + abgChamp('abg-px-PRO', 'Forfait PRO', p.plans.PRO) + abgChamp('abg-px-BUSINESS', 'Forfait BUSINESS', p.plans.BUSINESS)
    + abgChamp('abg-px-pointeuse', 'Pointeuse', p.pointeuse) + abgChamp('abg-px-prioritaire', '⭐ Chauffeur prioritaire (par chauffeur)', p.prioritaire) + '</div>'
    + '<div><div style="font-weight:700;font-size:12px;color:var(--muted);text-transform:uppercase;margin:4px 0">Chauffeurs supplémentaires</div>' + p.packsChauffeurs.filter((x, i) => i > 0).map(x => abgChamp('abg-px-pc-' + x.max, 'jusqu\'à ' + x.max, x.ttc)).join('') + '</div>'
    + '<div><div style="font-weight:700;font-size:12px;color:var(--muted);text-transform:uppercase;margin:4px 0">Véhicules supplémentaires</div>' + p.packsVehicules.filter((x, i) => i > 0).map(x => abgChamp('abg-px-pv-' + x.max, 'jusqu\'à ' + x.max, x.ttc)).join('') + '</div>'
    + '</div><label style="display:block;margin-top:12px;font-size:12px;color:var(--muted)">Raison du changement *<input type="text" id="abg-raison" maxlength="200" placeholder="ex : nouveaux prix 2027" style="' + G_IN + ';width:100%;margin-top:4px"></label>'
    + '<button type="button" class="btn btn-p" style="margin-top:12px" onclick="abgPrixEnregistrer()"><i class="fas fa-save"></i> Enregistrer les prix par défaut</button>'
    + '<div id="abg-msg" style="font-size:12px;margin-top:8px"></div></div></div>';
  h += '<div class="sec"><div class="sec-h"><div class="sec-t"><i class="fas fa-building"></i> Sociétés (' + ABG.liste.length + ')</div></div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px;min-width:640px">'
    + '<thead><tr style="text-align:left;color:var(--muted);font-size:11px;text-transform:uppercase"><th style="padding:8px 12px">Société</th><th style="padding:8px">Forfait</th><th style="padding:8px">Origine</th><th style="padding:8px">⭐</th><th style="padding:8px">Prix</th><th style="padding:8px;text-align:right">Coût / mois</th><th style="padding:8px"></th></tr></thead><tbody>'
    + ABG.liste.map(s => '<tr style="border-top:1px solid var(--border)"><td style="padding:9px 12px;font-weight:700;color:var(--white)">' + E(s.nom) + '</td>'
      + '<td style="padding:9px 8px">' + E(s.plan) + (s.pointeuse ? ' + pointeuse' : '') + '</td>'
      + '<td style="padding:9px 8px">' + E(SRC[s.source] || s.source) + (s.carte && s.source !== 'stripe' ? ' · 💳 prioritaires' : '') + '</td>'
      + '<td style="padding:9px 8px">' + (s.prioritaires || 0) + '</td>'
      + '<td style="padding:9px 8px">' + (s.prixPropres ? '<b style="color:var(--gold)">propres</b>' : 'par défaut') + '</td>'
      + '<td style="padding:9px 8px;text-align:right;white-space:nowrap">' + (s.offert && !(s.coutTtc > 0) ? 'offert' : aboEur(s.coutTtc) + ' TTC') + '</td>'
      + '<td style="padding:9px 8px;text-align:right"><button type="button" class="btn btn-ghost btn-xs" onclick="abgModifier(\'' + E(s.id) + '\')">Modifier</button></td></tr>').join('')
    + '</tbody></table></div></div>';
  root.innerHTML = h;
};
window.abgPrixEnregistrer = async function() {
  const m = document.getElementById('abg-msg');
  const dire = (t, ok) => { if (m) { m.textContent = t; m.style.color = ok ? '#16a34a' : '#dc2626'; } };
  if (!(SESSION && SESSION.role === 'admin') || !ABG.prix) return;
  const raison = String(gVal('abg-raison') || '').trim();
  if (raison.length < 3) { dire('Indiquez la raison du changement (au moins 3 caractères).'); return; }
  const base = ABG.prix, prix = {};
  const diff = (id, def, mettre) => { const v = aboLireEuro(id); if (isNaN(v)) throw new Error('Montant invalide : ' + (document.getElementById(id) ? document.getElementById(id).value : id)); if (v !== def) mettre(v); };
  try {
    ['PRO', 'BUSINESS'].forEach(k => diff('abg-px-' + k, base.plans[k], v => { (prix.plans = prix.plans || {})[k] = v; }));
    diff('abg-px-pointeuse', base.pointeuse, v => { prix.pointeuse = v; });
    diff('abg-px-prioritaire', base.prioritaire, v => { prix.prioritaire = v; });
    [['packsChauffeurs', 'pc'], ['packsVehicules', 'pv']].forEach(([k, c]) => base[k].filter((x, i) => i > 0).forEach(x => diff('abg-px-' + c + '-' + x.max, x.ttc, v => { (prix[k] = prix[k] || {})[x.max] = v; })));
  } catch(ex) { dire(ex.message); return; }
  const inclus = {};
  for (const [id, k, l] of [['abg-inc-c', 'chauffeurs', 'packsChauffeurs'], ['abg-inc-v', 'vehicules', 'packsVehicules']]) {
    const v = Number(gVal(id));
    if (!Number.isInteger(v) || v < 1) { dire('Capacité incluse invalide (nombre entier, au moins 1).'); return; }
    if (v !== base[l][0].max) inclus[k] = v;
  }
  if (!Object.keys(prix).length && !Object.keys(inclus).length) { dire('Aucun prix modifié.'); return; }
  dire('Enregistrement…', true);
  try {
    const r = await aboService(Object.assign({ action: 'catalogue_prix', prix: prix, raison: raison }, Object.keys(inclus).length ? { inclus: inclus } : {}));
    showToast('✅ Prix par défaut enregistrés' + (r.stripeMaj ? ' — ' + r.stripeMaj + ' abonnement(s) par carte mis à jour pour la prochaine échéance' : ''));
    await window.renderAbonnementsGerants();
  } catch(ex) { dire(ex && ex.message ? ex.message : aboTexte(ex)); }
};
// « Modifier » : fiche du gérant de la société, sur le bloc des prix de la société.
window.abgModifier = function(socId) {
  const s = ABG.liste.find(x => x.id === socId); if (!s) return;
  const fiche = (D.chauffeurs || []).find(c => c.gerant === true && c.uid && (s.gerants || []).indexOf(c.uid) >= 0 && !c.archived);
  if (!fiche) { showToast('Aucune fiche de gérant trouvée pour ' + s.nom, true); return; }
  try { openChauffeurModal(fiche._id); } catch(e) { showToast('Fiche introuvable', true); return; }
  let n = 0;
  const ouvrir = function() {
    const d = document.getElementById('abo-adm-prix');
    if (d) { d.open = true; try { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch(e) {} return; }
    if (++n < 20) setTimeout(ouvrir, 300);
  };
  setTimeout(ouvrir, 400);
};
