// MOBILEA — module « Messagerie privée gérant ↔ chauffeur » (fin de app.js), extrait le 14/12/2026.
// Chargé juste APRÈS app.js et AVANT les autres modules : même rang d'exécution qu'avant. Contenu identique.
// Contient 1 envoi de notification (message privé).
// ═══════════════════════════════════════════════════════════════════════════
//  MODULE 4 — MESSAGERIE PRIVÉE gérant ↔ chauffeur
//  /gerant_msgs/{uidGérant}/{uidChauffeur}/m/{id} = { de:'g'|'c', t, at, nom }
//  /gerant_msgs/{uidGérant}/{uidChauffeur}/lu/{g|c} = horodatage de lecture
// ═══════════════════════════════════════════════════════════════════════════
const GM = { fils: {}, equipe: [], fil: null, timer: null };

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
  try { GM.fils = (await gRest('GET', 'gerant_msgs/' + gUid())) || {}; } catch(e) { GM.fils = {}; err = 'Messagerie indisponible (règles de sécurité pas encore à jour ?).'; }
  let h = gBandeauPrive('Messagerie privée avec vos chauffeurs — chaque conversation n\'est lisible que par vous et le chauffeur concerné.')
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
  root.innerHTML = h;
};

// Ouvre un fil. Côté gérant : gmOuvrir(uidChauffeur). Côté chauffeur : gmOuvrirGerant().
window.gmOuvrir = function(chUid) {
  const ch = GM.equipe.find(function(x){ return x.uid === chUid; }); if (!ch) return;
  gmFil({ gUid: gUid(), cUid: chUid, moi: 'g', titre: ((ch.prenom||'') + (ch.nom ? ' ' + ch.nom : '')).trim(), cibleId: ch._id });
};
window.gmOuvrirGerant = function() {
  const l = window._gGerantLien; if (!l) return;
  gmFil({ gUid: l.gUid, cUid: gUid(), moi: 'c', titre: '👔 ' + l.gNom, cibleId: l.gChauffeurId });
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
        + E(m.t || '') + '<div style="font-size:10px;opacity:0.7;text-align:right;margin-top:3px">' + E(d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })) + '</div></div></div>';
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
    if (ctx.cibleId) { try { await sendPushNotification('💬 ' + (SESSION.name || 'Message'), t.slice(0, 140), null, [ctx.cibleId]); } catch(e) {} }
  } catch(e) { inp.value = t; showToast('Message non envoyé — réessayez', true); }
};

// Côté CHAUFFEUR (non gérant) : si le gérant de sa société a la messagerie,
// un bouton « Mon gérant » apparaît dans son menu.
async function gChauffeurLienGerant() {
  const nav = document.getElementById('main-nav'); if (!nav) return;
  if (!(SESSION && SESSION.role === 'chauffeur') || SESSION.gerant === true) return;
  const soc = (SESSION.socNom || '').trim(), moi = gUid();
  if (!soc || !moi) return;
  let lien = window._gGerantLien;
  if (!lien) {
    let tous = [];
    try { tous = await fbGet('chauffeurs') || []; } catch(e) {}
    const g = tous.find(function(ch){ return ch.gerant === true && ch.uid && ch.uid !== moi && !ch.archived && (ch.soc_nom||'').trim() === soc; });
    if (!g) return;
    let actif = false;
    try { actif = (await gRest('GET', 'gerant_options/' + g.uid + '/suivi')) === true; } catch(e) { actif = false; }
    if (!actif) return;
    lien = window._gGerantLien = { gUid: g.uid, gNom: ((g.prenom||'') + (g.nom ? ' ' + g.nom : '')).trim(), gChauffeurId: g._id };
  }
  let nonLus = 0;
  try {
    const fil = await gRest('GET', 'gerant_msgs/' + lien.gUid + '/' + moi);
    const lu = (fil && fil.lu && fil.lu.c) || 0;
    nonLus = gArr(fil && fil.m).filter(function(m){ return m.de === 'g' && (m.at||0) > lu; }).length;
  } catch(e) {}
  let btn = nav.querySelector('.g-nav-gerant');
  if (!btn) {
    btn = gNavBtn('gerant-fil', 'fa-user-tie', 'Mon gérant', function(){ closeMob(); window.gmOuvrirGerant(); });
    btn.classList.add('g-nav-gerant');
    const ancre = nav.querySelector('.dyn-nav[data-p="messagerie"]');
    if (ancre) nav.insertBefore(btn, ancre); else nav.appendChild(btn);
  }
  btn.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-user-tie"></i> Mon gérant' + (nonLus ? ' <span style="background:#dc2626;color:#fff;border-radius:10px;padding:1px 7px;font-size:11px;font-weight:800;margin-left:6px">' + nonLus + '</span>' : '');
}
// Vérification périodique des nouveaux messages du gérant (léger : 1 lecture / 2 min).
setInterval(function(){ try { if (window._gGerantLien && !document.getElementById('gm-sheet') && document.visibilityState === 'visible') gChauffeurLienGerant(); } catch(e) {} }, 120000);

