// MOBILEA — module « Messagerie privée gérant ↔ chauffeur » (fin de app.js), extrait le 14/12/2026.
// Chargé juste APRÈS app.js et AVANT les autres modules : même rang d'exécution qu'avant. Contenu identique.
// Contient 1 envoi de notification (message privé).
// ═══════════════════════════════════════════════════════════════════════════
//  MODULE 4 — MESSAGERIE PRIVÉE gérant ↔ chauffeur
//  /gerant_msgs/{uidGérant}/{uidChauffeur}/m/{id} = { de:'g'|'c', t, at, nom }
//  /gerant_msgs/{uidGérant}/{uidChauffeur}/lu/{g|c} = horodatage de lecture
// ═══════════════════════════════════════════════════════════════════════════
const GM = { fils: {}, equipe: [], fil: null, timer: null, nonLusTotal: 0, dernierEquipe: null, equipeAt: 0, equipePour: '', lienAt: 0 };   // c72 : + état pour la page Messagerie

window.renderGerantEquipe = async function() {
  const root = document.getElementById('gm-root'); if (!root) return;
  if (!gOpt('suivi')) { root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Option non activée par l\'administrateur.</div>'; return; }
  root.innerHTML = '<div style="padding:30px;text-align:center;color:var(--muted)">Chargement…</div>';
  let tous = [];
  try { tous = await fbGet('chauffeurs') || []; } catch(e) {}
  const soc = (SESSION.socNom || '').trim();
  GM.equipe = tous.filter(function(ch){ return soc && (ch.soc_nom||'').trim() === soc && !ch.archived && ch._id !== SESSION.chauffeurId; })
    .sort(function(a,b){ return String(a.prenom||'').localeCompare(String(b.prenom||''), 'fr'); });
  let err = '';
  try { const _moi = gUid(); GM.fils = (await gRest('GET', 'gerant_msgs/' + _moi)) || {}; gmEquipeEtat(GM.fils, _moi); } catch(e) { GM.fils = {}; err = 'Messagerie indisponible (règles de sécurité pas encore à jour ?).'; }
  let h = gBandeauPrive('Messagerie privée avec vos chauffeurs et vos clients — chaque conversation n\'est lisible que par vous et la personne concernée.')
    + (err ? '<div style="background:var(--red-dim);color:var(--red);border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:12px">⚠️ ' + E(err) + '</div>' : '');
  if (!GM.equipe.length) h += '<div style="padding:26px 16px;text-align:center;color:var(--muted);font-size:14px;background:var(--card);border-radius:12px">Aucun chauffeur rattaché à votre société.</div>';
  else h += GM.equipe.map(function(ch){
    const nom = ((ch.prenom||'') + (ch.nom ? ' ' + ch.nom : '')).trim();
    const fil = ch.uid ? GM.fils[ch.uid] : null;
    const msgs = gArr(fil && fil.m).sort(function(a,b){ return (a.at||0) - (b.at||0); });
    const dern = msgs[msgs.length - 1];
    const lu = (fil && fil.lu && fil.lu.g) || 0;
    const nonLus = msgs.filter(function(m){ return m.de === 'c' && (m.at||0) > lu; }).length;
    return '<div ' + (ch.uid ? 'onclick="gmOuvrir(\'' + ch.uid + '\')"' : '') + ' style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin-bottom:8px;display:flex;align-items:center;gap:12px;' + (ch.uid ? 'cursor:pointer' : 'opacity:0.55') + '">'
      + '<div style="width:40px;height:40px;border-radius:50%;background:var(--gold);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0">' + E((nom.charAt(0) || '?').toUpperCase()) + '</div>'
      + '<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700;color:var(--white)">' + E(nom) + '</div>'
      + '<div style="font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (ch.uid ? (dern ? E((dern.de === 'g' ? 'Vous : ' : '') + (dern.t || '')) : 'Aucun message') : 'Ne s\'est pas encore connecté à l\'application') + '</div></div>'
      + (nonLus ? '<span style="background:#dc2626;color:#fff;border-radius:11px;padding:2px 9px;font-size:12px;font-weight:800;flex-shrink:0">' + nonLus + '</span>' : '')
      + '</div>';
  }).join('');
  // c73 : conversations des CLIENTS du gérant (dans leur application : « <Société> Support »).
  try {
    const _ch = {}; tous.forEach(function(ch){ if (ch && ch.uid) _ch[ch.uid] = true; });
    const _cl = Object.keys(GM.fils || {}).filter(function(u){ return !_ch[u] && u !== gUid() && gArr(GM.fils[u] && GM.fils[u].m).length; })
      .map(function(u){ const e = gmEtatFil(GM.fils[u], 'g'); return { uid: u, nom: gmNomClient(u), dern: e.dernier, nonLus: e.nonLus }; })
      .sort(function(a,b){ return ((b.dern && b.dern.at) || 0) - ((a.dern && a.dern.at) || 0); });
    if (_cl.length) h += '<div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin:16px 2px 8px">Clients</div>' + _cl.map(function(x){
      return '<div onclick="gmOuvrirClient(\'' + JA(x.uid) + '\')" style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin-bottom:8px;display:flex;align-items:center;gap:12px;cursor:pointer">'
        + '<div style="width:40px;height:40px;border-radius:50%;background:#101828;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0">' + E((x.nom.charAt(0) || '?').toUpperCase()) + '</div>'
        + '<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700;color:var(--white)">' + E(x.nom) + '</div>'
        + '<div style="font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (x.dern ? E((x.dern.de === 'g' ? 'Vous : ' : '') + (x.dern.t || '')) : 'Aucun message') + '</div></div>'
        + (x.nonLus ? '<span style="background:#dc2626;color:#fff;border-radius:11px;padding:2px 9px;font-size:12px;font-weight:800;flex-shrink:0">' + x.nonLus + '</span>' : '')
        + '</div>';
    }).join('');
  } catch(e) {}
  root.innerHTML = h;
};
// c73 : nom d'un client du gérant (liste privée de ses accès clients ; à défaut, le nom porté par ses messages).
function gmNomClient(uid) {
  try { const a = ((typeof GP !== 'undefined' && GP && GP.acces) || []).find(function(x){ return x && x._id === uid; }); const n = a ? ((a.prenom || '') + (a.nom ? ' ' + a.nom : '')).trim() : ''; if (n) return n; } catch(e) {}
  try { const m = gArr(GM.fils[uid] && GM.fils[uid].m).filter(function(x){ return x.de === 'c' && x.nom; }).sort(function(a,b){ return (b.at||0) - (a.at||0); })[0]; if (m) return String(m.nom).slice(0, 80); } catch(e) {}
  return 'Client';
}
window.gmOuvrirClient = function(uid) {
  if (!uid || !(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true)) return;
  gmFil({ gUid: gUid(), cUid: String(uid), moi: 'g', titre: gmNomClient(uid), cibleId: null });
};
// c73 : message « système » d'un client à son gérant (note, pourboire, profil, annulation…), rangé dans leur
// conversation privée ; le gérant est prévenu. Refusé par la base si le gérant n'a pas la messagerie : rien n'est envoyé.
window.gmClientEcrire = async function(texte, type, donnees) {
  if (!(SESSION && SESSION.role === 'client' && SESSION.isGClient && SESSION.gerantUid)) return null;
  const moi = gUid(), t = sanitize(String(texte || ''), 1000);
  if (!moi || !t) return null;
  const m = { de: 'c', t: t, at: Date.now(), nom: SESSION.name || '' };
  if (type) m.type = String(type).slice(0, 30);
  if (donnees && typeof donnees === 'object') m.d = donnees;      // c75 : valeurs demandées (demande de modification)
  await gRest('POST', 'gerant_msgs/' + SESSION.gerantUid + '/' + moi + '/m', m);
  try { const l = gmLien() || await gChauffeurLienGerant(); if (l && l.gChauffeurId) await sendPushNotification('💬 ' + (SESSION.name || 'Client'), t.slice(0, 140), null, [l.gChauffeurId]); } catch(e) {}
  try { gChauffeurLienGerant(); } catch(e) {}
  return true;
};

// ── c75 : DEMANDE DE MODIFICATION d'un transfert par le client particulier d'un gérant ──────────────────────────────
// Le client n'écrit pas sur son transfert (règles de la base) : il envoie dans cette conversation un message de type
// « demande_modification » qui porte, dans d, le transfert (id, ref) et seulement les valeurs qu'il veut changer
// (datetime « AAAA-MM-JJTHH:MM », depart, arrivee, pax, vehicule, vol, notes). Le gérant répond par un message
// « modification_faite » ou « modification_refusee » dont d = { id du transfert, m : identifiant de la demande }.
// (Le lien se fait par l'identifiant du message, pas par l'heure : les horloges des deux appareils peuvent différer.)
function gmModifsDuFil(fil) {
  const msgs = gArr(fil && fil.m).sort(function(a,b){ return (a.at||0) - (b.at||0); }), par = {}, rep = {};
  msgs.forEach(function(m){ if (m.de === 'g' && (m.type === 'modification_faite' || m.type === 'modification_refusee') && m.d && typeof m.d.m === 'string') rep[m.d.m] = m.type; });
  msgs.forEach(function(m){ if (m.de === 'c' && m.type === 'demande_modification' && m.d && typeof m.d.id === 'string' && m.d.id) par[m.d.id] = { msg: m._id, at: m.at || 0, d: m.d, rep: rep[m._id] || null }; });
  return par;      // par transfert : sa demande la plus récente, et la réponse du gérant s'il y en a une
}
// Côté client : garder ces demandes avec le lien ; redessiner l'accueil seulement si quelque chose a changé. Quand la
// réponse du gérant vient d'arriver pour une demande déjà connue, le transfert a pu changer : il est relu d'abord.
function gmModifsMaj(lien, fil) {
  const modifs = gmModifsDuFil(fil), avant = lien.modifs || null;
  const sig = Object.keys(modifs).sort().map(function(k){ return k + ':' + modifs[k].msg + ':' + (modifs[k].rep || ''); }).join('|');
  const change = sig !== (lien.modifsSig || '');
  const repondu = !!avant && Object.keys(modifs).some(function(k){ return modifs[k].rep && avant[k] && !avant[k].rep; });
  lien.modifs = modifs; lien.modifsSig = sig;
  if (!change) return;
  try {
    const p = document.getElementById('page-clientportal');
    if (!(p && p.classList.contains('on')) || typeof renderClientPortal !== 'function') return;
    if (repondu && typeof loadAll === 'function') {
      try { fbInvalidate('courses'); } catch(e) {}
      Promise.resolve(loadAll()).then(function(){ try { renderClientPortal(); } catch(e) {} }).catch(function(){});
    } else renderClientPortal();
  } catch(e) {}
}
// Sous la bulle d'une demande : son état ; pour le gérant, les deux boutons tant qu'il n'a pas répondu.
function gmDemandeBloc(m, ctx, modifs) {
  if (!m || m.de !== 'c' || m.type !== 'demande_modification' || !m.d || typeof m.d.id !== 'string' || !m.d.id) return '';
  const e = modifs[m.d.id], st = 'margin-top:8px;font-size:12px;font-weight:700;white-space:normal';
  if (!e || e.msg !== m._id) return '<div style="' + st + ';opacity:0.75">↻ Remplacée par une demande plus récente</div>';
  if (e.rep === 'modification_faite') return '<div style="' + st + (ctx.moi === 'g' ? ';color:#166534' : '') + '">✓ Enregistrée</div>';
  if (e.rep === 'modification_refusee') return '<div style="' + st + (ctx.moi === 'g' ? ';color:#b91c1c' : '') + '">✗ Refusée</div>';
  if (ctx.moi !== 'g') return '<div style="' + st + ';opacity:0.85">⏳ En attente de réponse</div>';
  return '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;white-space:normal">'
    + '<button type="button" onclick="gmDemandeAppliquer(\'' + JA(m._id) + '\')" style="background:#16a34a;border:none;border-radius:10px;padding:9px 12px;color:#fff;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit">✏️ Appliquer au transfert</button>'
    + '<button type="button" onclick="gmDemandeRefuser(\'' + JA(m._id) + '\', this)" style="background:#fff;border:1px solid #d1d5db;border-radius:10px;padding:9px 12px;color:#374151;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit">Refuser</button></div>';
}
function gmDemandeDuFil(msgId) {
  const ctx = GM.fil; if (!ctx || ctx.moi !== 'g' || !(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true)) return null;
  const m = (ctx.msgs || []).find(function(x){ return x._id === msgId; });
  return (m && m.de === 'c' && m.type === 'demande_modification' && m.d && typeof m.d.id === 'string' && m.d.id) ? { ctx: ctx, m: m, id: m.d.id } : null;
}
// GÉRANT — « Appliquer au transfert » : ouvre « Modifier le transfert » pré-rempli avec la demande. Rien n'est enregistré
// tant que le gérant n'appuie pas sur « Enregistrer » (il vérifie, ajuste le prix s'il le faut).
window.gmDemandeAppliquer = async function(msgId) {
  const x = gmDemandeDuFil(msgId); if (!x) return;
  if (!gerantAccesTransferts()) { showToast('Accès non autorisé', true); return; }
  if (!gaTrouver(x.id)) { try { GA.liste = await gMesTransferts(); } catch(e) {} }
  const c = gaTrouver(x.id);
  if (!c) { showToast('Transfert introuvable — il a peut-être été supprimé', true); return; }
  // Le transfert visé doit être celui de CE client : l'identifiant vient de son message, on ne le croit pas sur parole.
  await gpCharger();
  const acc = (GP.acces || []).find(function(a){ return a && a._id === x.ctx.cUid; });
  const cle = acc ? gcCle(acc.clientId) : '';
  if (!((cle && c.gClient === cle) || (c.clientDemandeurUid && c.clientDemandeurUid === x.ctx.cUid))) { showToast('Ce transfert n\'est pas celui de ce client — demande non appliquée', true); return; }
  if (!gaActif(c)) { showToast('Ce transfert est clôturé : la modification ne peut plus être appliquée', true); return; }
  await window.gaModifier(x.id);
  if (!document.getElementById('gam-date')) return;
  gmDemandePreremplir(x);
};
function gmDemandePreremplir(x) {
  const d = x.m.d || {};
  const poser = function(id, v) {
    const e = document.getElementById(id); v = String(v);
    if (!e || e.disabled || String(e.value) === v) return;
    e.value = v; if (String(e.value) !== v) return;            // valeur refusée par le champ (gamme absente de la liste…)
    e.dataset.demande = '1'; e.style.background = '#fef9c3'; e.style.borderColor = '#eab308';
  };
  if (typeof d.datetime === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(d.datetime)) { poser('gam-date', d.datetime.slice(0, 10)); poser('gam-heure', d.datetime.slice(11, 16)); }
  if (typeof d.depart === 'string' && d.depart.trim()) poser('gam-dep', sanitize(d.depart, 200));
  if (typeof d.arrivee === 'string' && d.arrivee.trim()) poser('gam-arr', sanitize(d.arrivee, 200));
  if (typeof d.vehicule === 'string' && G_VEH_OPTS.some(function(v){ return v[0] === d.vehicule; })) poser('gam-veh', d.vehicule);
  if (d.pax != null && parseInt(d.pax, 10) >= 1) poser('gam-pax', Math.min(60, parseInt(d.pax, 10)));
  if (typeof d.vol === 'string') poser('gam-vol', sanitize(d.vol, 30));
  if (typeof d.notes === 'string') poser('gam-notes', sanitize(d.notes, 1000));
  const feuille = document.querySelector('#ga-sheet > div'); if (!feuille) return;
  const prix = (d.datetime !== undefined || d.depart !== undefined || d.arrivee !== undefined || d.vehicule !== undefined);
  const b = document.createElement('div');
  b.id = 'gam-demande'; b.dataset.id = x.id; b.dataset.c = x.ctx.cUid; b.dataset.m = x.m._id;      // lu à l'enregistrement (gmDemandeFaite)
  b.style.cssText = 'background:#fef9c3;border:1px solid #eab308;border-radius:10px;padding:9px 12px;font-size:12.5px;color:#713f12;margin-bottom:8px;line-height:1.4';
  b.innerHTML = '<b>✏️ Demande de ' + E(gmNomClient(x.ctx.cUid)) + '</b> — les champs en jaune sont pré-remplis avec sa demande. '
    + (prix ? 'Vérifiez le prix (trajet, véhicule ou horaire modifié), puis ' : 'Vérifiez, puis ') + '« Enregistrer » : il sera prévenu.';
  feuille.insertBefore(b, feuille.children[1] || null);
}
// GÉRANT — appelé par « Enregistrer » de « Modifier le transfert » quand l'écriture du transfert a réussi : si la fenêtre
// avait été ouverte depuis une demande (bandeau présent), le client reçoit la réponse automatique.
window.gmDemandeFaite = async function(id, pub) {
  const b = document.getElementById('gam-demande'), moi = gUid();
  if (!b || b.dataset.id !== id || !b.dataset.c || !b.dataset.m || !moi || b.dataset.fait === '1') return false;
  b.dataset.fait = '1';                              // un double appui sur « Enregistrer » n'envoie pas deux réponses
  const c = gaTrouver(id) || {}, p = pub || {};
  const quand = p.datetime || c.datetime, pax = p.pax || c.pax;
  const t = '✓ Votre demande de modification est enregistrée' + (c.ref ? ' — ' + c.ref : '') + ' : ' + (quand ? fdt(quand) + ' · ' : '')
    + (p.depart || c.depart || c.lieu || '') + ' → ' + (p.arrivee || c.arrivee || c.duree || '') + (pax ? ' · ' + pax + ' pers.' : '');
  await gRest('POST', 'gerant_msgs/' + moi + '/' + b.dataset.c + '/m', { de: 'g', t: sanitize(t, 1000), at: Date.now(), nom: SESSION.name || '', type: 'modification_faite', d: { id: id, m: b.dataset.m } });
  if (GM.fil) { try { await gmCharger(true); } catch(e) {} }
  return true;
};
// GÉRANT — « Refuser » : un premier appui demande confirmation (la réponse part chez un client), le second l'envoie.
window.gmDemandeRefuser = async function(msgId, btn) {
  const x = gmDemandeDuFil(msgId); if (!x) return;
  if (btn && btn.dataset.sur !== '1') {
    btn.dataset.sur = '1'; btn.textContent = 'Confirmer le refus'; btn.style.background = '#dc2626'; btn.style.borderColor = '#dc2626'; btn.style.color = '#fff';
    setTimeout(function(){ if (btn.dataset.sur === '1' && !btn.disabled) { btn.dataset.sur = ''; btn.textContent = 'Refuser'; btn.style.background = '#fff'; btn.style.borderColor = '#d1d5db'; btn.style.color = '#374151'; } }, 6000);   // pas confirmé : retour à « Refuser »
    return;
  }
  if (btn) btn.disabled = true;
  const c = (typeof gaTrouver === 'function' && gaTrouver(x.id)) || null;
  const ref = sanitize(String((c && c.ref) || x.m.d.ref || ''), 40);
  try {
    await gRest('POST', 'gerant_msgs/' + x.ctx.gUid + '/' + x.ctx.cUid + '/m', { de: 'g', t: '✗ Votre demande de modification' + (ref ? ' (' + ref + ')' : '') + ' n\'a pas pu être acceptée. Écrivez-nous ou appelez-nous pour en parler.',
      at: Date.now(), nom: SESSION.name || '', type: 'modification_refusee', d: { id: x.id, m: msgId } });
    await gmCharger(true);
  } catch(e) { if (btn) btn.disabled = false; showToast('Réponse non envoyée — réessayez', true); }
};

// Ouvre un fil. Côté gérant : gmOuvrir(uidChauffeur). Côté chauffeur : gmOuvrirGerant().
window.gmOuvrir = function(chUid) {
  const ch = GM.equipe.find(function(x){ return x.uid === chUid; }); if (!ch) return;
  gmFil({ gUid: gUid(), cUid: chUid, moi: 'g', titre: ((ch.prenom||'') + (ch.nom ? ' ' + ch.nom : '')).trim(), cibleId: ch._id });
};
window.gmOuvrirGerant = function() {
  const l = gmLien(); if (!l) return;
  gmFil({ gUid: l.gUid, cUid: gUid(), moi: 'c', titre: gmNomSupportSoc(l.soc), cibleId: l.gChauffeurId });   // c72
};
function gmFil(ctx) {
  GM.fil = ctx;
  gSheetFermer('gm-sheet');
  const ov = document.createElement('div');
  ov.id = 'gm-sheet'; ov.className = 'g-sheet';
  ov.style.cssText = 'position:fixed;inset:0;z-index:999990;background:#fff;display:flex;flex-direction:column';
  ov.innerHTML = '<div style="flex-shrink:0;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;border-bottom:1px solid #e5e7eb;background:#fff">'
    + '<button onclick="gmFermer()" style="background:#f1f3f5;border:none;border-radius:50%;width:38px;height:38px;font-size:17px;cursor:pointer;color:#111">‹</button>'
    + '<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:800;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(ctx.titre) + '</div><div style="font-size:11px;color:#7e22ce">🔒 Conversation privée</div></div></div>'
    + '<div id="gm-msgs" style="flex:1;overflow-y:auto;padding:14px;background:#f6f7f9"></div>'
    + '<div style="flex-shrink:0;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #e5e7eb;background:#fff">'
    +   '<input type="text" id="gm-input" placeholder="Votre message…" maxlength="1000" onkeydown="if(event.key===\'Enter\'){gmEnvoyer();}" style="' + G_IN + ';flex:1">'
    +   '<button onclick="gmEnvoyer()" style="background:#b8860b;border:none;border-radius:10px;padding:0 18px;color:#fff;font-weight:800;font-size:15px;cursor:pointer">➤</button>'
    + '</div>';
  document.body.appendChild(ov);
  gmCharger(true);
  clearInterval(GM.timer);
  GM.timer = setInterval(function(){ if (document.getElementById('gm-sheet')) gmCharger(false); else clearInterval(GM.timer); }, 7000);
}
window.gmFermer = function() {
  clearInterval(GM.timer); GM.fil = null; gSheetFermer('gm-sheet');
  const pg = document.getElementById('page-gerant-equipe');
  if (pg && pg.classList.contains('on')) window.renderGerantEquipe();
  try { gChauffeurLienGerant(); } catch(e) {}
};
async function gmCharger(bas) {
  const ctx = GM.fil; if (!ctx) return;
  const box = document.getElementById('gm-msgs'); if (!box) return;
  let fil = null;
  try { fil = await gRest('GET', 'gerant_msgs/' + ctx.gUid + '/' + ctx.cUid); }
  catch(e) { box.innerHTML = '<div style="text-align:center;color:#dc2626;font-size:13px;padding:20px">Conversation indisponible pour le moment.</div>'; return; }
  if (GM.fil !== ctx) return;
  const msgs = gArr(fil && fil.m).sort(function(a,b){ return (a.at||0) - (b.at||0); });
  const sig = msgs.length + ':' + (msgs.length ? msgs[msgs.length-1]._id : '');
  ctx.msgs = msgs;                                   // c75 : pour les boutons d'une demande de modification
  const modifs = gmModifsDuFil(fil);
  if (sig !== ctx.sig) {
    ctx.sig = sig;
    const presBas = bas || (box.scrollHeight - box.scrollTop - box.clientHeight < 80);
    let jourPrec = '';
    box.innerHTML = msgs.length ? msgs.map(function(m){
      const moi = (m.de === ctx.moi), d = new Date(m.at || 0), j = d.toLocaleDateString('fr-FR', { weekday:'short', day:'numeric', month:'short' });
      const sep = (j !== jourPrec) ? '<div style="text-align:center;font-size:11px;color:#9ca3af;margin:10px 0 6px">' + E(j) + '</div>' : '';
      jourPrec = j;
      return sep + '<div style="display:flex;justify-content:' + (moi ? 'flex-end' : 'flex-start') + ';margin-bottom:6px">'
        + '<div style="max-width:78%;background:' + (moi ? '#b8860b' : '#fff') + ';color:' + (moi ? '#fff' : '#111') + ';border-radius:14px;padding:9px 12px;font-size:14.5px;line-height:1.35;box-shadow:0 1px 2px rgba(0,0,0,0.08);word-break:break-word;white-space:pre-wrap">'
        + E(m.t || '') + '<div style="font-size:10px;opacity:0.7;text-align:right;margin-top:3px">' + E(d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })) + '</div>' + gmDemandeBloc(m, ctx, modifs) + '</div></div>';
    }).join('') : '<div style="text-align:center;color:#9ca3af;font-size:13px;padding:30px 10px">Aucun message. Écrivez le premier.</div>';
    if (presBas) box.scrollTop = box.scrollHeight;
  }
  // Marquer comme lu de mon côté s'il y a du nouveau venant de l'autre.
  const luMoi = (fil && fil.lu && fil.lu[ctx.moi]) || 0;
  if (msgs.some(function(m){ return m.de !== ctx.moi && (m.at||0) > luMoi; })) {
    try { await gRest('PUT', 'gerant_msgs/' + ctx.gUid + '/' + ctx.cUid + '/lu/' + ctx.moi, Date.now()); } catch(e) {}
  }
}
window.gmEnvoyer = async function() {
  const ctx = GM.fil, inp = document.getElementById('gm-input');
  if (!ctx || !inp) return;
  const t = sanitize(inp.value, 1000);
  if (!t) return;
  inp.value = '';
  try {
    await gRest('POST', 'gerant_msgs/' + ctx.gUid + '/' + ctx.cUid + '/m', { de: ctx.moi, t: t, at: Date.now(), nom: SESSION.name || '' });
    await gmCharger(true);
    // c72 : le chauffeur voit cette conversation sous le nom « <Société> Support » : la notification du gérant porte ce nom.
    if (ctx.cibleId) { try { await sendPushNotification('💬 ' + ((ctx.moi === 'g' && gmSocAUnSupport(SESSION.socNom)) ? gmNomSupportSoc(SESSION.socNom) : (SESSION.name || 'Message')), t.slice(0, 140), null, [ctx.cibleId]); } catch(e) {} }
  } catch(e) { inp.value = t; showToast('Message non envoyé — réessayez', true); }
};

// ── c72 : SUPPORT DE LA SOCIÉTÉ ─────────────────────────────────────────────
// Dans la page Messagerie, un chauffeur rattaché à un gérant qui a la messagerie d'équipe voit, en plus de
// « MOBILEA Support » (bureau MOBILEA), le contact « <Société> Support » : c'est sa conversation privée avec son
// gérant (ni le bureau MOBILEA ni les autres chauffeurs ne la lisent). Il remplace l'ancien bouton « Mon gérant ».
// Le gérant, lui, y trouve l'entrée « <Société> Support » vers les messages de ses chauffeurs (sa messagerie d'équipe).
function gmNomSupportSoc(soc) {
  const s = String(soc || '').trim();
  return ((typeof socEstBL === 'function' && socEstBL(s)) ? 'Black Limousine' : (s || 'Ma société')) + ' Support';
}
// La société MOBILEA elle-même (clé « MOBILEA », aussi celle des chauffeurs sans société) n'a pas de second support :
// le sien est le bureau, et un second contact porterait le même nom « MOBILEA Support ».
function gmSocAUnSupport(soc) {
  return !!String(soc || '').trim() && typeof rgSocCle === 'function' && rgSocCle(soc) !== 'MOBILEA';
}
function gmRafraichirListe() {
  try { const p = document.getElementById('page-messagerie'); if (p && p.classList.contains('on') && typeof renderConvList === 'function') renderConvList(); } catch(e) {}
}
// État d'une conversation privée vue d'un côté ('g' gérant, 'c' chauffeur) : non-lus et dernier message.
function gmEtatFil(fil, moi) {
  const msgs = gArr(fil && fil.m).sort(function(a,b){ return (a.at||0) - (b.at||0); });
  const lu = (fil && fil.lu && fil.lu[moi]) || 0;
  return { nonLus: msgs.filter(function(m){ return m.de !== moi && (m.at||0) > lu; }).length, dernier: msgs.length ? msgs[msgs.length - 1] : null };
}
// Le lien vers le gérant appartient au compte qui l'a calculé : un autre compte ouvert ensuite sur le même appareil
// (la déconnexion ne recharge pas la page) n'en hérite pas.
function gmLien() {
  const l = window._gGerantLien, moi = gUid();
  return (l && moi && l.pour === moi) ? l : null;
}
// Côté CHAUFFEUR (non gérant) : retrouver le gérant de SA société par l'index des sociétés (un chauffeur ne lit que sa
// propre fiche), vérifier que ce gérant a la messagerie d'équipe, puis relever l'état de leur conversation.
// Un chauffeur sans société (ou de la société MOBILEA) ne déclenche aucune lecture.
async function gChauffeurLienGerant() {
  const estClient = !!(SESSION && SESSION.role === 'client' && SESSION.isGClient && SESSION.gcPart === true && SESSION.gerantUid);     // c73
  if (!estClient && (!(SESSION && SESSION.role === 'chauffeur') || SESSION.gerant === true)) return null;
  const moi = gUid(); if (!moi) return null;
  let lien = gmLien();
  if (!lien) {
    window._gGerantLien = null; GM.lienAt = Date.now();
    const soc = (SESSION.socNom || '').trim();
    let g = null;
    if (estClient) g = String(SESSION.gerantUid);
    else {
    if (!gmSocAUnSupport(soc)) return null;
    try { g = await gRest('GET', 'gerant_par_soc/' + rgSocCle(soc)); } catch(e) { return null; }
    }
    if (typeof g !== 'string' || !g || g === moi) return null;
    let actif = false;
    try { actif = (await gRest('GET', 'gerant_options/' + g + '/suivi')) === true; } catch(e) { actif = false; }
    if (!actif) return null;
    let fiche = null;      // fiche publique du gérant : son nom, et l'identifiant qui sert à le notifier
    try { const r = await fbQueryEq('chauffeurs_pub', 'uid', g); fiche = (r && r.length) ? r[0] : null; } catch(e) {}
    lien = window._gGerantLien = { pour: moi, gUid: g, soc: soc, gNom: fiche ? ((fiche.prenom||'') + (fiche.nom ? ' ' + fiche.nom : '')).trim() : '',
      gChauffeurId: fiche ? fiche._id : null, nonLus: 0, dernier: null };
  }
  try {
    const _fil = await gRest('GET', 'gerant_msgs/' + lien.gUid + '/' + moi);
    const e = gmEtatFil(_fil, 'c');
    lien.nonLus = e.nonLus; lien.dernier = e.dernier;
    if (estClient) gmModifsMaj(lien, _fil);      // c75 : demandes de modification (bandeau « Modification demandée » du transfert)
  } catch(e) {}
  gmRafraichirListe();
  return lien;
}
// Pas (encore) de lien : nouvelle recherche en arrière-plan, au plus une toutes les 5 minutes (connexion sans réseau,
// gérant qui active sa messagerie plus tard…).
function gmLienRelance() {
  if (Date.now() - (GM.lienAt || 0) < 300000) return;
  GM.lienAt = Date.now();
  try { gChauffeurLienGerant(); } catch(e) {}
}
// Côté GÉRANT : total des non-lus et dernier message de toutes ses conversations privées (pour la page Messagerie).
// Cet état appartient au compte gérant qui l'a relevé (même raison que gmLien).
function gmEquipePourMoi() {
  const moi = gUid();
  if (GM.equipePour !== moi) { GM.nonLusTotal = 0; GM.dernierEquipe = null; GM.equipeAt = 0; GM.equipePour = moi; }
}
function gmEquipeEtat(fils, pour) {
  if (pour !== gUid()) return false;           // réponse arrivée après un changement de compte : ignorée
  gmEquipePourMoi();
  let n = 0, dernier = null;
  Object.keys((fils && typeof fils === 'object') ? fils : {}).forEach(function(k){
    const e = gmEtatFil(fils[k], 'g'); n += e.nonLus;
    if (e.dernier && (!dernier || (e.dernier.at||0) > (dernier.at||0))) dernier = e.dernier;
  });
  const change = (n !== GM.nonLusTotal) || ((dernier && dernier._id) !== (GM.dernierEquipe && GM.dernierEquipe._id));
  GM.nonLusTotal = n; GM.dernierEquipe = dernier; GM.equipeAt = Date.now();
  return change;
}
// Relevé en arrière-plan, au plus une lecture par minute ; la liste est redessinée seulement si quelque chose a changé.
async function gmEquipeRafraichir() {
  gmEquipePourMoi();
  if (!gOpt('suivi') || Date.now() - (GM.equipeAt || 0) < 60000) return;
  GM.equipeAt = Date.now();
  const moi = gUid();
  try { if (gmEquipeEtat((await gRest('GET', 'gerant_msgs/' + moi)) || {}, moi)) gmRafraichirListe(); } catch(e) {}
}
// Contact à ajouter à la liste de la page Messagerie (null s'il n'y en a pas pour ce compte).
window.gmSupportSocContact = function() {
  try {
    if (SESSION && SESSION.role === 'client') {            // c73 : client particulier d'un gérant → conversation privée avec son gérant
      if (!(SESSION.isGClient && SESSION.gcPart === true)) return null;
      const lc = gmLien(); if (!lc) { gmLienRelance(); return null; }
      const dc = lc.dernier;
      return { id: 'soc_support', name: gmNomSupportSoc(lc.soc), role: 'Support', icon: '🏢', locked: false, toujours: true, soc: true,
        nonLus: lc.nonLus || 0, apercu: dc ? { text: dc.t || '', at: dc.at || 0, moi: dc.de === 'c' } : null };
    }
    if (!(SESSION && SESSION.role === 'chauffeur')) return null;
    if (SESSION.gerant === true) {             // le gérant : l'entrée vers les messages de ses chauffeurs
      if (!gOpt('suivi') || !gmSocAUnSupport(SESSION.socNom)) return null;
      gmEquipeRafraichir();
      const de = GM.dernierEquipe;
      return { id: 'soc_equipe', name: gmNomSupportSoc(SESSION.socNom), role: 'Support', icon: '👥', locked: false, toujours: true, soc: true,
        nonLus: GM.nonLusTotal || 0, apercu: de ? { text: de.t || '', at: de.at || 0, moi: de.de === 'g' } : null, sousTitre: 'Messages de vos chauffeurs et de vos clients' };
    }
    const l = gmLien(); if (!l) { gmLienRelance(); return null; }
    const d = l.dernier;
    return { id: 'soc_support', name: gmNomSupportSoc(l.soc), role: 'Support', icon: '👔', locked: false, toujours: true, soc: true,
      nonLus: l.nonLus || 0, apercu: d ? { text: d.t || '', at: d.at || 0, moi: d.de === 'c' } : null };
  } catch(e) { return null; }
};
window.gmSupportSocOuvrir = function(id) {
  if (id === 'soc_support') { window.gmOuvrirGerant(); return; }
  if (id === 'soc_equipe') gp('gerant-equipe', document.querySelector('#main-nav [data-p="gerant-equipe"]'));
};
// Vérification périodique des nouveaux messages du gérant (léger : 1 lecture / 2 min).
setInterval(function(){ try { if (window._gGerantLien && !document.getElementById('gm-sheet') && document.visibilityState === 'visible') gChauffeurLienGerant(); } catch(e) {} }, 120000);

