// MOBILEA — module « Documents : notifications, blocage des attributions, formulaire » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 8938 à 8956 de app.js (version du 14/12/2026, 14 modules) ───
// ── Notifications (notification + messagerie + SMS) ─────────────────────────
function docsDestinataires(e) {
  if (e.kind === 'ch') return e.ch ? [e.ch] : [];
  const chs = (D.chauffeurs || []).filter(function(c){ return !c.archived && (c.soc_nom || '').trim() === e.soc; });
  const g = chs.filter(function(c){ return c.gerant; });
  return g.length ? g : chs;
}
async function docsNotifier(ch, titre, texte, sms) {
  try { await sendPushNotification(titre, texte, null, [ch._id]); } catch (e) {}
  try { await fbPush('messages', { conv: 'support_drv_' + ch._id, text: titre + '\n' + texte, from: SESSION.uid || SESSION.name, fromName: 'MOBILEA Support', fromRole: SESSION.role, fromRealName: SESSION.name || '', at: new Date().toISOString(), read: false, type: 'documents' }); } catch (e) {}
  if (sms && ch.tel) { try { await sendTwilioSMS(ch.tel, 'MOBILEA — ' + titre + '\n' + texte, true); } catch (e) {} }
}
const DOCS_MSG = {
  j30: function(n, d){ return 'Bonjour,\nvotre document ' + n + ' arrive à expiration le ' + d + '.\nMerci de nous transmettre votre nouveau document via l\'application MOBILEA.\nMerci.'; },
  j15: function(n, d){ return 'Bonjour,\nrelance : votre document ' + n + ' arrive à expiration le ' + d + '.\nMerci de nous transmettre votre nouveau document via l\'application MOBILEA.\nMerci.'; },
  j7: function(n, d){ return 'Bonjour,\nRELANCE URGENTE : votre document ' + n + ' expire le ' + d + '.\nMerci de nous transmettre votre nouveau document via l\'application MOBILEA dès que possible.\nMerci.'; },
  j0: function(n, d){ return '🔴 Document expiré — ' + n + ' (le ' + d + ').\nMerci de transmettre le nouveau document avant toute nouvelle mission.'; }
};
const DOCS_TITRE = { j30: '📄 Document à renouveler', j15: '📄 Relance document', j7: '⚠️ Relance urgente — document', j0: '🔴 Document expiré' };
// ─── bloc d'origine : lignes 8957 à 9002 de app.js (version du 14/12/2026, 14 modules) ───
// ── Blocage des attributions ────────────────────────────────────────────────
// Date d'expiration la plus proche parmi les documents OBLIGATOIRES validés du
// chauffeur (les siens, ceux de sa société, ceux de son véhicule).
function docsOblPourChauffeur(c, data) {
  const soc = (c.soc_nom || '').trim(); if (!soc) return null;
  const nom = docsNomCh(c);
  const ents = docsEntites(soc).filter(function(e){
    if (e.kind === 'soc') return true;
    if (e.kind === 'ch') return e.ch._id === c._id;
    return (e.v.immat || e.v._id) === c.vehImmatJour || (e.v.chauffeur || '').trim() === nom;
  });
  let min = null;
  ents.forEach(function(e){
    docsListe(e, data).forEach(function(x){
      if (!x.t.obl || !x.rec || !x.rec.valide || x.rec.valide.sansDate || !x.rec.valide.date) return;
      if (!min || x.rec.valide.date < min.date) min = { date: x.rec.valide.date, nom: x.t.nom + (e.kind === 'soc' ? '' : ' (' + docsEntNomCourt(e) + ')') };
    });
  });
  return min;
}
function docsBloque(c) { return !!(c && c.docsOblExp && String(c.docsOblExp) <= docsAuj()); }
window.docsBloque = docsBloque;
function docsConfirmer(titre, texte, libelle) {
  return new Promise(function(ok){
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:10000000;background:rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;padding:20px';
    ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;max-width:420px;width:100%;padding:20px">'
      + '<div style="font-size:16px;font-weight:800;margin-bottom:8px">' + E(titre) + '</div><div style="font-size:13px;line-height:1.5;color:var(--muted);white-space:pre-line">' + E(texte) + '</div>'
      + '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button class="btn btn-ghost btn-sm" data-r="0">Annuler</button><button class="btn btn-p btn-sm" data-r="1" style="background:#dc2626;border-color:#dc2626">' + E(libelle || 'Forcer') + '</button></div></div>';
    ov.addEventListener('click', function(e){ const b = e.target.closest('[data-r]'); if (b || e.target === ov) { ov.remove(); ok(!!(b && b.dataset.r === '1')); } });
    document.body.appendChild(ov);
  });
}
// true = l'attribution peut continuer.
async function docsGarde(chOuNom, opts) {
  opts = opts || {};
  let c = chOuNom;
  if (typeof chOuNom === 'string') c = (D.chauffeurs || []).find(function(x){ return docsNomCh(x) === chOuNom.trim() || x._id === chOuNom; }) || null;
  if (!docsBloque(c)) return true;
  const quoi = (c.docsOblNom || 'document obligatoire') + ' — expiré le ' + docsFr(String(c.docsOblExp));
  if (opts.moi) { showToast('🔴 Document expiré — ' + quoi + '. Merci de transmettre le nouveau document avant toute nouvelle mission.', true); return false; }
  if (docsAdmin()) return docsConfirmer('🔴 Document expiré', docsNomCh(c) + ' : ' + quoi + '.\nL\'attribution de missions est bloquée.\n\nForcer quand même ?', 'Forcer l\'attribution');
  showToast('🔴 ' + docsNomCh(c) + ' : ' + quoi + '. Attribution bloquée.', true);
  return false;
}
window.docsGarde = docsGarde;
// ─── bloc d'origine : lignes 9201 à 9302 de app.js (version du 14/12/2026, 14 modules) ───
// ── Formulaire d'envoi / saisie ─────────────────────────────────────────────
window.docsForm = function(ent, k, mode, nouveau) {
  const ctx = window._docsCtx || {};
  const e = docsEntites(ctx.soc, { seulCh: ctx.seulCh, vehicules: ctx.vehicules }).find(function(x){ return x.ent === ent; }); if (!e) return;
  const data = mode === 'st' ? (window._docsSt || {}) : (window._docsData || {});
  const rec = (data[ent] || {})[k] || null, t = docsTypeDef(e.kind, k, rec), v = (rec && rec.valide) || {};
  window._docsForm = { ent: ent, k: k, mode: mode, nouveau: !!nouveau, e: e };
  const st = 'width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:9px 10px;color:var(--white);box-sizing:border-box';
  const box = docsFenetre('docs-form-ov', (mode === 'st' ? '📤 ' : '✏️ ') + E(nouveau ? 'Autre document' : t.nom), '');
  box.parentElement.style.width = '460px';
  box.innerHTML = '<div style="font-size:12px;color:var(--muted);margin-bottom:12px">' + E(e.titre) + '</div>'
    + (nouveau ? '<label style="font-size:12px;font-weight:700">Nom du document</label><input id="docs-f-nom" maxlength="80" placeholder="ex. Attestation d\'assurance flotte" style="' + st + ';margin:4px 0 10px">' : '')
    + (nouveau && mode === 'admin' ? '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:10px"><input type="checkbox" id="docs-f-obl"> Document obligatoire (bloque les missions s\'il expire)</label>' : '')
    + '<label style="font-size:12px;font-weight:700">Date d\'expiration</label><input type="date" id="docs-f-date" value="' + E(v.date || '') + '" style="' + st + ';margin:4px 0 6px">'
    + (t.sansDate ? '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:6px"><input type="checkbox" id="docs-f-sans"' + (v.sansDate ? ' checked' : '') + '> Sans date d\'expiration</label>' : '')
    + (t.aide ? '<div style="font-size:11px;color:var(--muted);margin-bottom:10px">' + E(t.aide) + '</div>' : '<div style="margin-bottom:10px"></div>')
    + '<label style="font-size:12px;font-weight:700">Photo ou PDF du document' + (mode === 'admin' ? ' <span style="font-weight:400;color:var(--muted)">(facultatif si déjà enregistré)</span>' : '') + '</label>'
    + '<input type="file" id="docs-f-fichier" accept="image/*,application/pdf" style="' + st + ';margin:4px 0 12px">'
    + '<div id="docs-f-err" style="color:#dc2626;font-size:12px;min-height:16px;margin-bottom:8px"></div>'
    + '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'docs-form-ov\').remove()">Annuler</button>'
    + '<button class="btn btn-p btn-sm" id="docs-f-ok" onclick="docsFormEnvoyer()">' + (mode === 'st' ? '📤 Envoyer à MOBILEA' : 'Enregistrer') + '</button></div>';
};
window.docsFormEnvoyer = async function() {
  const F = window._docsForm; if (!F) return;
  const err = document.getElementById('docs-f-err'), btn = document.getElementById('docs-f-ok');
  const g = function(id){ return document.getElementById(id); };
  const date = (g('docs-f-date') || {}).value || '', sans = !!(g('docs-f-sans') && g('docs-f-sans').checked);
  const file = g('docs-f-fichier') && g('docs-f-fichier').files[0];
  const nomPerso = F.nouveau ? ((g('docs-f-nom') || {}).value || '').trim() : '';
  if (F.nouveau && !nomPerso) { err.textContent = 'Indiquez le nom du document'; return; }
  if (!sans && !/^\d{4}-\d{2}-\d{2}$/.test(date)) { err.textContent = 'Indiquez la date d\'expiration' + (g('docs-f-sans') ? ' (ou cochez « Sans date »)' : ''); return; }
  if (F.mode === 'st' && !sans && date <= docsAuj()) { err.textContent = 'Cette date est déjà passée : envoyez le nouveau document.'; return; }
  const data = F.mode === 'st' ? (window._docsSt || {}) : (window._docsData || {});
  const rec = (data[F.ent] || {})[F.k] || {};
  if (F.mode === 'st' && !file) { err.textContent = 'Ajoutez la photo ou le PDF du document'; return; }
  if (F.mode === 'admin' && !file && !(rec.valide && rec.valide.url) && !(rec.attente && rec.attente.url)) { /* saisie de la date seule autorisée pour l'admin */ }
  btn.disabled = true; err.style.color = 'var(--muted)'; err.textContent = file ? 'Envoi du fichier…' : 'Enregistrement…';
  try {
    let f = null;
    if (file) f = await docsEnvoyerFichier(file, F.ent, F.k);
    const base = { date: sans ? '' : date, sansDate: sans, at: new Date().toISOString(), par: (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || '', parNom: SESSION.name || '' };
    const t = docsTypeDef(F.e.kind, F.k, rec);
    if (F.mode === 'st') {
      await docsReq('PUT', 'docs_st/' + F.ent + '/' + F.k + '/attente', Object.assign(base, f, nomPerso ? { nom: nomPerso } : {}));
      try { await sendPushNotification('📄 Nouveau document à valider', F.e.soc + ' — ' + (nomPerso || t.nom) + ' (' + docsEntNomCourt(F.e) + ')', null, null, { key: 'role', value: 'staff' }); } catch (e) {}
    } else {
      const ancien = rec.valide || {};
      const valide = Object.assign(base, f || { url: ancien.url || (rec.attente && rec.attente.url) || '', fichier: ancien.fichier || '', mime: ancien.mime || '' }, { validePar: SESSION.name || '', valideAt: new Date().toISOString() });
      const maj = { valide: valide, attente: null, refus: null };
      if (F.nouveau) { maj.nom = nomPerso; maj.obl = !!(g('docs-f-obl') && g('docs-f-obl').checked); }
      await docsReq('PATCH', 'docs_st/' + F.ent, { _type: F.e.kind, _soc: F.e.soc });
      await docsReq('PATCH', 'docs_st/' + F.ent + '/' + F.k, maj);
      try { await addLog('📄 Document ' + (nomPerso || t.nom) + ' enregistré — ' + F.e.soc + ' (' + docsEntNomCourt(F.e) + ')'); } catch (e) {}
      await docsMajBlocages(F.e.soc);
    }
    g('docs-form-ov').remove();
    showToast(F.mode === 'st' ? '📤 Document envoyé — en attente de validation' : 'Document enregistré ✓');
    if (F.mode !== 'st') await docsChargerTout(true);
    docsRedessiner();
    try { if (F.mode !== 'st') renderSoustraitants(); } catch (e) {}
  } catch (e) {
    btn.disabled = false; err.style.color = '#dc2626';
    err.textContent = e.status === 401 || e.status === 403 ? 'Accès refusé : MOBILEA doit d\'abord ouvrir l\'accès à vos documents.' : (e.message || 'Erreur');
  }
};
window.docsValider = async function(ent, k) {
  if (!docsAdmin()) return;
  const ctx = window._docsCtx || {}; const e = docsEntites(ctx.soc).find(function(x){ return x.ent === ent; }); if (!e) return;
  const rec = ((window._docsData || {})[ent] || {})[k]; if (!rec || !rec.attente) return;
  const a = rec.attente, t = docsTypeDef(e.kind, k, rec);
  const maj = { valide: Object.assign({}, a, { validePar: SESSION.name || '', valideAt: new Date().toISOString() }), attente: null, refus: null };
  if (a.nom && !rec.nom) maj.nom = a.nom;
  try {
    await docsReq('PATCH', 'docs_st/' + ent + '/' + k, maj);
    try { await addLog('📄 Document validé : ' + t.nom + ' — ' + e.soc + ' (' + docsEntNomCourt(e) + ')'); } catch (er) {}
    for (const c of docsDestinataires(e)) await docsNotifier(c, '✅ Document validé', 'Votre document ' + t.nom + ' a été validé' + (a.date ? ' (valable jusqu\'au ' + docsFr(a.date) + ')' : '') + '. Merci.', false);
    await docsMajBlocages(e.soc);
    showToast('Document validé ✓');
    docsRedessiner(); try { renderSoustraitants(); } catch (er) {}
  } catch (er) { showToast('Validation impossible : ' + (er.message || ''), true); }
};
window.docsRefuser = function(ent, k) {
  window._docsRefus = { ent: ent, k: k };
  const box = docsFenetre('docs-form-ov', '✗ Refuser le document', '');
  box.parentElement.style.width = '420px';
  box.innerHTML = '<label style="font-size:12px;font-weight:700">Motif (envoyé au sous-traitant)</label>'
    + '<textarea id="docs-r-motif" rows="3" maxlength="300" placeholder="ex. Document illisible, date incorrecte…" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:9px 10px;color:var(--white);box-sizing:border-box;margin:4px 0 12px"></textarea>'
    + '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'docs-form-ov\').remove()">Annuler</button><button class="btn btn-p btn-sm" style="background:#dc2626;border-color:#dc2626" onclick="docsRefusOK()">Refuser</button></div>';
};
window.docsRefusOK = async function() {
  const R = window._docsRefus; if (!R || !docsAdmin()) return;
  const ctx = window._docsCtx || {}; const e = docsEntites(ctx.soc).find(function(x){ return x.ent === R.ent; }); if (!e) return;
  const rec = ((window._docsData || {})[R.ent] || {})[R.k] || {}, t = docsTypeDef(e.kind, R.k, rec);
  const motif = ((document.getElementById('docs-r-motif') || {}).value || '').trim();
  try {
    await docsReq('PATCH', 'docs_st/' + R.ent + '/' + R.k, { refus: { motif: motif, at: new Date().toISOString(), par: SESSION.name || '' }, attente: null });
    for (const c of docsDestinataires(e)) await docsNotifier(c, '❌ Document refusé', 'Votre document ' + t.nom + ' a été refusé' + (motif ? ' : ' + motif : '') + '.\nMerci d\'envoyer un nouveau document via l\'application MOBILEA.', false);
    document.getElementById('docs-form-ov').remove();
    showToast('Document refusé — le sous-traitant est prévenu');
    await docsChargerTout(true); docsRedessiner(); try { renderSoustraitants(); } catch (er) {}
  } catch (er) { showToast('Refus impossible : ' + (er.message || ''), true); }
};
