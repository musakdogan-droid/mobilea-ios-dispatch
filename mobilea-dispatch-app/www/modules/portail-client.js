// MOBILEA — module « Portail client : annulation, favoris, cartes, avis, compte, reçu, reproduire » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 17471 à 17485 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════
// ── ANNULATION CÔTÉ CLIENT (façon Uber) ──
// Le client peut annuler tant que le trajet n'a pas commencé. On lui demande
// un motif (comme chez Uber), et on l'avertit si un chauffeur est déjà en
// route ou arrivé sur place (frais possibles, comme sur Uber).
// ═══════════════════════════════════════════════════════════════════════
// c71 : nom à citer à un client. Client d'un gérant : la société de son gérant ; sinon la marque du contexte.
function _nomCli() { try { if (typeof SESSION !== 'undefined' && SESSION && SESSION.isGClient && SESSION.socNom) return SESSION.socNom; return window.nomMarque ? window.nomMarque() : 'MOBILEA'; } catch (e) { return 'MOBILEA'; } }
const CANCEL_REASONS = [
  'Chauffeur trop en retard',
  'Changement de plan',
  'Je n\'ai plus besoin du transport',
  'Erreur dans la réservation',
  'Trouvé un autre moyen de transport',
  'Autre raison'
];

// ─── bloc d'origine : lignes 17486 à 17855 de app.js (version du 14/12/2026, 14 modules) ───
// ── CALCUL DES FRAIS D'ANNULATION (barème Option B, style Uber) ──────────────
// - Aucun chauffeur accepté (nouvelle/en_attente/offre_en_cours) → gratuit
// - Chauffeur accepté depuis < 5 min → gratuit
// - Chauffeur accepté depuis ≥ 5 min → 15 €
// - Chauffeur "sur place" (no-show) → 100 % du prix
// Ne s'applique qu'aux réservations immédiates des particuliers.
function computeCancellationFee(c) {
  const prix = parseFloat(c.prix||0);
  const isImmediateParticulier = c.mode_paiement && c.mode_paiement !== 'facture';
  // No-show : chauffeur arrivé sur place → 100 %
  if(c.statut === 'sur_place') {
    return { fee: prix, reason: 'Chauffeur arrivé sur place (no-show)', level: 'noshow' };
  }
  // Aucun chauffeur encore assigné/accepté → gratuit
  const notYetAccepted = ['nouvelle','en_attente','offre_en_cours'].includes(c.statut);
  if(notYetAccepted || !c.acceptedAt) {
    return { fee: 0, reason: 'Aucun chauffeur n\'a encore accepté', level: 'free' };
  }
  // Chauffeur a accepté : dépend du temps écoulé depuis l'acceptation
  const minutesSince = (Date.now() - new Date(c.acceptedAt).getTime()) / 60000;
  if(minutesSince < 5) {
    return { fee: 0, reason: 'Chauffeur accepté depuis moins de 5 min', level: 'free' };
  }
  return { fee: 15, reason: 'Chauffeur accepté depuis plus de 5 min', level: 'fee15' };
}

window.openCancelCourseModal = function(courseId) {
  // Garde : un compte partenaire ne peut pas annuler (lecture seule)
  if((SESSION.type === 'partner' || window._clientType === 'partner') && !(SESSION && SESSION.gcPart === true)) {
    showToast(SESSION && SESSION.isGClient ? ('Pour annuler une course, contactez ' + (SESSION.socNom || 'votre transporteur') + '.') : 'Pour annuler une course, contactez MOBILEA (admin/dispatch).', true); return;
  }
  const c = D.courses.find(x=>x._id===courseId);
  if(!c) return;
  document.getElementById('cancel-course-overlay')?.remove();
  // c73 : client particulier d'un gérant. Demande encore sans chauffeur : il l'annule lui-même (comme le client MOBILEA).
  // Transfert déjà attribué : la base ne le laisse pas l'annuler ; sa demande part chez son gérant, qui confirme.
  if(SESSION && SESSION.gcPart === true && !(c.statut === 'nouvelle' && !c.chauffeur && !c.chauffeurUid && c.source === 'client_gerant')) { clGcDemandeAnnulation(c); return; }
  // Calcul des frais d'annulation (barème Option B) — uniquement pour les
  // réservations immédiates de particuliers (paiement carte/paypal/à bord).
  const feeInfo = (c.mode_paiement && c.mode_paiement !== 'facture')
    ? computeCancellationFee(c)
    : { fee: 0, reason: '', level: 'free' };
  const fmtFee = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(feeInfo.fee);
  let warning;
  if(feeInfo.level === 'free') {
    warning = `<div style="background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.35);border-radius:8px;padding:10px 12px;font-size:12px;color:#22c55e;margin-bottom:14px">✅ Annulation <strong>gratuite</strong>${feeInfo.reason?` — ${feeInfo.reason}.`:'.'}</div>`;
  } else if(feeInfo.level === 'noshow') {
    warning = `<div style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);border-radius:8px;padding:10px 12px;font-size:12px;color:#ef4444;margin-bottom:14px">⚠️ Votre chauffeur est <strong>déjà arrivé sur place</strong> et vous attend. Cette annulation entraîne des frais de <strong>${fmtFee}</strong> (montant total du transfert).</div>`;
  } else {
    warning = `<div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.35);border-radius:8px;padding:10px 12px;font-size:12px;color:#ef4444;margin-bottom:14px">⚠️ Un chauffeur a déjà accepté votre course. Cette annulation entraîne des frais de <strong>${fmtFee}</strong>.</div>`;
  }
  const overlay = document.createElement('div');
  overlay.id = 'cancel-course-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.6);display:flex;align-items:flex-end;justify-content:center';
  overlay.innerHTML = `
    <div style="background:var(--card);border-radius:20px 20px 0 0;padding:20px;max-width:480px;width:100%;max-height:85vh;overflow-y:auto">
      <div style="width:36px;height:4px;background:var(--border2);border-radius:2px;margin:0 auto 16px"></div>
      <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800;margin-bottom:4px">Annuler cette course ?</div>
      <div style="font-size:12px;color:var(--muted2);margin-bottom:14px">${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')} — ${c.datetime?.slice(11,16)||''}</div>
      ${warning}
      <div style="font-size:12px;color:var(--white2);margin-bottom:8px;font-weight:600">Pourquoi annulez-vous ?</div>
      <div id="cancel-reasons-list" style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
        ${CANCEL_REASONS.map(r=>`<button onclick="selectCancelReason(this)" data-reason="${E(r)}" style="text-align:left;padding:12px 14px;background:var(--card2);border:1px solid var(--border);border-radius:10px;color:var(--white);font-size:13px;cursor:pointer">${E(r)}</button>`).join('')}
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="document.getElementById('cancel-course-overlay').remove()" style="flex:1;padding:14px;background:var(--card2);border:1px solid var(--border);border-radius:12px;color:var(--white);font-weight:700;font-size:14px;cursor:pointer">Retour</button>
        <button id="confirm-cancel-btn" disabled onclick="confirmClientCancel('${courseId}')" style="flex:1;padding:14px;background:#666;border:none;border-radius:12px;color:#fff;font-weight:700;font-size:14px;cursor:not-allowed" data-course="${courseId}">Confirmer l'annulation</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
};

// c73 : demande d'annulation d'un transfert déjà attribué, envoyée au gérant (conversation privée).
function clGcDemandeAnnulation(c) {
  const soc = (SESSION && SESSION.socNom) || 'votre transporteur';
  window._selectedCancelReason = '';
  const overlay = document.createElement('div');
  overlay.id = 'cancel-course-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.6);display:flex;align-items:flex-end;justify-content:center';
  overlay.innerHTML = `
    <div style="background:var(--card);border-radius:20px 20px 0 0;padding:20px;max-width:480px;width:100%;max-height:85vh;overflow-y:auto">
      <div style="width:36px;height:4px;background:var(--border2);border-radius:2px;margin:0 auto 16px"></div>
      <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800;margin-bottom:4px">Demander l'annulation ?</div>
      <div style="font-size:12px;color:var(--muted2);margin-bottom:14px">${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')} — ${E(c.datetime ? fdt(c.datetime) : '')}</div>
      <div style="background:rgba(200,169,110,0.12);border:1px solid rgba(200,169,110,0.4);border-radius:8px;padding:10px 12px;font-size:12px;color:var(--white);margin-bottom:14px">Un chauffeur est déjà prévu pour ce transfert. Votre demande est envoyée à <strong>${E(soc)}</strong>, qui vous confirmera l'annulation.</div>
      <div style="font-size:12px;color:var(--white2);margin-bottom:8px;font-weight:600">Pourquoi annulez-vous ?</div>
      <div id="cancel-reasons-list" style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
        ${CANCEL_REASONS.map(r=>`<button onclick="selectCancelReason(this)" data-reason="${E(r)}" style="text-align:left;padding:12px 14px;background:var(--card2);border:1px solid var(--border);border-radius:10px;color:var(--white);font-size:13px;cursor:pointer">${E(r)}</button>`).join('')}
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="document.getElementById('cancel-course-overlay').remove()" style="flex:1;padding:14px;background:var(--card2);border:1px solid var(--border);border-radius:12px;color:var(--white);font-weight:700;font-size:14px;cursor:pointer">Retour</button>
        <button id="confirm-cancel-btn" disabled onclick="clGcDemandeAnnulationEnvoyer('${JA(c._id)}')" style="flex:1;padding:14px;background:#666;border:none;border-radius:12px;color:#fff;font-weight:700;font-size:14px;cursor:not-allowed">Envoyer la demande</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
}
// ── c75 : « MODIFIER » pour le client particulier d'un gérant ─────────────────────────────────────────────────────────
// Les règles de la base ne le laissent pas écrire sur un transfert (seulement le créer, ou annuler une demande pas encore
// attribuée). Sa modification part donc en DEMANDE dans sa conversation privée avec le gérant, avec les valeurs
// demandées ; le gérant l'applique en un geste (messagerie-gerant.js). Même fenêtre que le client MOBILEA.
function clGcSoc() { return (SESSION && SESSION.socNom) || gphT('votre transporteur', 'your carrier'); }
// Ouverture : seulement si la conversation avec le gérant existe (sinon la demande ne pourrait pas partir).
async function clGcModifierOuvrir(courseId) {
  const soc = clGcSoc();
  const contact = function () { showToast(gphT('Pour modifier ce transfert, contactez ' + soc + '.', 'To change this ride, please contact ' + soc + '.'), true); };
  if (!(SESSION && SESSION.isGClient && SESSION.gcPart === true)) { contact(); return; }
  const c = (D.courses || []).find(function (x) { return x._id === courseId; });
  if (c && c.type === 'mad') { showToast(gphT('Pour modifier une mise à disposition, écrivez à ' + soc + ' (Messagerie) ou appelez.', 'To change an hourly hire, please message or call ' + soc + '.'), true); return; }
  let lien = null;
  try { lien = ((typeof gmLien === 'function') && gmLien()) || await gChauffeurLienGerant(); } catch (e) { lien = null; }
  if (!lien) { contact(); return; }
  window.openEditBooking(courseId, true);
}
// La même fenêtre sert au client MOBILEA (il enregistre) et au client d'un gérant (il envoie une demande) : libellés.
// Pour le client MOBILEA rien n'est touché, sauf à défaire un habillage « demande » resté d'un autre compte (la
// déconnexion ne recharge pas la page).
function clGcEditHabiller(gc) {
  const btn = document.querySelector('#mo-edit-booking button[onclick="submitEditBooking()"]');
  const box = document.getElementById('edit-prix-box');
  let info = box ? box.nextElementSibling : null;
  if (info && info.dataset.ebGc !== '1' && !info.querySelector('.fa-info-circle')) info = null;      // pas le bloc d'information attendu : on n'y touche pas
  if (!gc) {
    if (btn && btn.dataset.ebGc === '1') { btn.innerHTML = btn.dataset.ebTexte || ''; btn.dataset.ebGc = ''; }
    if (info && info.dataset.ebGc === '1') { info.innerHTML = info.dataset.ebTexte || ''; info.dataset.ebGc = ''; }
    return;
  }
  const soc = clGcSoc();
  if (btn) { if (btn.dataset.ebGc !== '1') btn.dataset.ebTexte = btn.innerHTML; btn.dataset.ebGc = '1'; btn.textContent = gphT('✓ Envoyer la demande', '✓ Send the request'); }
  if (info) {
    if (info.dataset.ebGc !== '1') info.dataset.ebTexte = info.innerHTML;
    info.dataset.ebGc = '1';
    info.innerHTML = '<i class="fas fa-info-circle" style="color:var(--gold)"></i> ' + E(gphT('Votre demande est envoyée à ' + soc + ', qui vous confirmera la modification. Si le trajet, l\'horaire ou le véhicule change, le prix peut changer : ' + soc + ' vous l\'indiquera.',
      'Your request is sent to ' + soc + ', who will confirm the change. If the trip, the time or the vehicle changes, the price may change: ' + soc + ' will let you know.'));
  }
  if (box) { box.style.display = 'none'; box.dataset.etat = 'sans'; }      // le prix est fixé par le gérant : rien à afficher ici
}
// Date d'un transfert → « AAAA-MM-JJTHH:MM » à l'heure locale (format de la fenêtre et des transferts d'un gérant).
function clGcDtLocal(v) {
  const s = String(v || '');
  if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s) && !/(Z|[+-]\d\d:?\d\d)$/i.test(s)) return s.slice(0, 16);
  const d = new Date(s); if (isNaN(d.getTime())) return '';
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}
function clGcTxt(s) { return String(s == null ? '' : s).replace(/\r\n?/g, '\n').trim(); }      // texte d'un champ, fins de ligne unifiées
function clGcMentionPayeModif(c) { try { return (typeof stripeCoursePayee === 'function' && stripeCoursePayee(c)) ? '\n💳 Déjà payé par carte : à voir si le prix change' : ''; } catch (e) { return ''; } }
// Envoi : seulement ce qui change. Rien n'est écrit sur le transfert.
async function clGcDemandeModification(courseId, v, errEl) {
  if (clGcDemandeModification.enCours) return;       // double appui : une seule demande
  clGcDemandeModification.enCours = true;
  try { await clGcDemandeModifFaire(courseId, v, errEl); } finally { clGcDemandeModification.enCours = false; }
}
async function clGcDemandeModifFaire(courseId, v, errEl) {
  const soc = clGcSoc();
  const c = (D.courses || []).find(function (x) { return x._id === courseId; });
  if (!c || ['nouvelle', 'attribuee'].indexOf(c.statut) < 0) { errEl.textContent = gphT('Ce transfert ne peut plus être modifié.', 'This ride can no longer be changed.'); return; }
  const d = { id: courseId, ref: String(c.ref || '').slice(0, 40) }, lignes = [];
  // Comparaison sur le texte tel qu'il est dans la fenêtre : un champ que le client n'a pas touché n'est jamais envoyé
  // (une note longue écrite par le gérant ne doit pas revenir raccourcie par une demande qui ne la concerne pas).
  const dep = sanitize(v.dep, 200), arr = sanitize(v.arr, 200), vol = clGcTxt(v.vol), notes = clGcTxt(v.notes);
  if (v.dt !== clGcDtLocal(c.datetime)) {
    const t = new Date(v.dt).getTime();
    if (isNaN(t)) { errEl.textContent = gphT('Date invalide.', 'Invalid date.'); return; }
    if (t < Date.now()) { errEl.textContent = gphT('Cette date est déjà passée.', 'This date is already in the past.'); return; }
    d.datetime = v.dt; lignes.push('Date et heure : ' + fdt(v.dt));
  }
  if (ebNorm(dep) !== ebNorm(c.depart || c.lieu)) { d.depart = dep; lignes.push('Départ : ' + dep); }
  if (ebNorm(arr) !== ebNorm(c.arrivee)) { d.arrivee = arr; lignes.push('Arrivée : ' + arr); }
  if (v.pax !== (parseInt(c.pax, 10) || 1)) { d.pax = v.pax; lignes.push('Passagers : ' + v.pax); }
  if (v.veh !== (c.vehicule || 'berline')) { d.vehicule = v.veh; lignes.push('Véhicule : ' + (EB_NOMS[v.veh] || v.veh)); }
  if (vol !== clGcTxt(c.vol)) { d.vol = sanitize(vol, 30); lignes.push('Vol / train : ' + (d.vol || '(retiré)')); }
  if (notes !== clGcTxt(c.notes)) { d.notes = sanitize(notes, 1000); lignes.push('Note : ' + (d.notes || '(retirée)')); }
  if (!lignes.length) { errEl.textContent = gphT('Aucun changement à envoyer.', 'No change to send.'); return; }
  // Délai de réservation de la gamme (Sprinter, Classe S…) : même règle que pour le gérant, qui ne pourrait pas l'enregistrer.
  try { await resaDelaisCharger(); } catch (e) {}
  try { if (resaRefuse(v.veh, v.dt, c, false)) { errEl.textContent = resaMessage(v.veh, true); return; } } catch (e) {}
  const texte = '✏️ Demande de modification — ' + (c.ref || '') + (c.datetime ? ' du ' + fdt(c.datetime) : '') + ' (' + (c.depart || c.lieu || '') + ' → ' + (c.arrivee || c.duree || '') + ')\n• ' + lignes.join('\n• ') + clGcMentionPayeModif(c);
  let ok = false;
  try { ok = (await window.gmClientEcrire(texte, 'demande_modification', d)) === true; } catch (e) { ok = false; }
  if (!ok) { errEl.textContent = gphT('Demande non envoyée — appelez ' + soc + '.', 'Request not sent — please call ' + soc + '.'); return; }
  try { const l = gmLien(); if (l) { l.modifs = l.modifs || {}; l.modifs[courseId] = { msg: '', at: Date.now(), d: d, rep: null }; } } catch (e) {}
  closeMo('edit-booking');
  showToast(gphT('✓ Demande de modification envoyée à ' + soc + ' — vous serez prévenu de la suite', '✓ Change request sent to ' + soc + ' — you will be notified'));
  try { renderClientPortal(); } catch (e) {}
}
// Une demande de modification attend-elle encore la réponse du gérant pour ce transfert ?
function clGcModifEnAttente(c) {
  try {
    if (!(SESSION && SESSION.isGClient && SESSION.gcPart === true) || !c || ['nouvelle', 'attribuee'].indexOf(c.statut) < 0) return null;
    const l = (typeof gmLien === 'function') ? gmLien() : null;
    if (!l) { try { gmLienRelance(); } catch (e) {} return null; }      // conversation pas encore relevée : en arrière-plan, au plus une fois toutes les 5 min
    const m = l.modifs && l.modifs[c._id];
    if (!m || m.rep || !(Date.now() - (m.at || 0) < 7 * 86400000)) return null;
    return clGcModifConforme(c, m.d) ? null : m;
  } catch (e) { return null; }
}
// Le transfert reflète-t-il déjà la demande ? (le gérant l'a modifié lui-même, sans passer par la demande)
function clGcModifConforme(c, d) {
  if (!d || typeof d !== 'object') return false;
  const k = ['datetime', 'depart', 'arrivee', 'pax', 'vehicule', 'vol', 'notes'].filter(function (x) { return d[x] !== undefined; });
  if (!k.length) return false;
  return k.every(function (x) {
    if (x === 'datetime') return clGcDtLocal(c.datetime) === String(d.datetime).slice(0, 16);
    if (x === 'pax') return (parseInt(c.pax, 10) || 1) === (parseInt(d.pax, 10) || 1);
    if (x === 'vehicule') return (c.vehicule || 'berline') === d.vehicule;
    if (x === 'depart') return ebNorm(c.depart || c.lieu) === ebNorm(d.depart);
    if (x === 'arrivee') return ebNorm(c.arrivee) === ebNorm(d.arrivee);
    return clGcTxt(c[x]) === clGcTxt(d[x]);
  });
}

// c74 : annulation d'un transfert déjà payé par carte — le gérant doit le savoir.
function clGcMentionPaye(c) { try { return (typeof stripeCoursePayee === 'function' && stripeCoursePayee(c)) ? ' — 💳 déjà payé par carte : remboursement à voir' : ''; } catch (e) { return ''; } }
window.clGcDemandeAnnulationEnvoyer = async function(courseId) {
  const reason = window._selectedCancelReason || 'Non précisé';
  const c = D.courses.find(x=>x._id===courseId);
  document.getElementById('cancel-course-overlay')?.remove();
  if(!c) return;
  const soc = (SESSION && SESSION.socNom) || 'votre transporteur';
  let ok = false;
  try { ok = (await window.gmClientEcrire('❌ Demande d\'annulation — ' + (c.ref || '') + (c.datetime ? ' du ' + fdt(c.datetime) : '') + ' : ' + (c.depart||c.lieu||'') + ' → ' + (c.arrivee||c.duree||'') + ' — motif : ' + reason + clGcMentionPaye(c), 'demande_annulation')) === true; } catch(e) { ok = false; }
  showToast(ok ? ('✓ Demande d\'annulation envoyée à ' + soc + ' — vous serez prévenu de la suite') : ('Demande non envoyée — appelez ' + soc + '.'), !ok);
};

window.selectCancelReason = function(btn) {
  document.querySelectorAll('#cancel-reasons-list button').forEach(b=>{
    b.style.background='var(--card2)'; b.style.borderColor='var(--border)';
  });
  btn.style.background = 'rgba(200,169,110,0.15)'; btn.style.borderColor = 'var(--gold)';
  window._selectedCancelReason = btn.dataset.reason;
  const confirmBtn = document.getElementById('confirm-cancel-btn');
  if(confirmBtn) { confirmBtn.disabled = false; confirmBtn.style.background = '#ef4444'; confirmBtn.style.cursor = 'pointer'; }
};

window.confirmClientCancel = async function(courseId) {
  const reason = window._selectedCancelReason || 'Non précisé';
  const c = D.courses.find(x=>x._id===courseId);
  document.getElementById('cancel-course-overlay')?.remove();
  if(!c) return;
  // Calcul et enregistrement des frais d'annulation
  const feeInfo = (c.mode_paiement && c.mode_paiement !== 'facture')
    ? computeCancellationFee(c)
    : { fee: 0, reason: '', level: 'free' };
  await fbUpdate('courses', courseId, {
    statut: 'annulee',
    cancelledBy: 'client',
    cancelReason: reason,
    cancelledAt: new Date().toISOString(),
    cancellationFee: feeInfo.fee,
    cancellationFeeReason: feeInfo.reason,
    cancellationFeeStatut: feeInfo.fee > 0 ? 'à_payer' : 'aucun',
    offerCandidateIds: null, offerIndex: null, offerChauffeurId: null, offerExpiresAt: null,
    updatedAt: new Date().toISOString()
  });
  if(SESSION && SESSION.isGClient) {     // c73 : son gérant est prévenu (aucun journal ni message côté MOBILEA)
    try { await window.gmClientEcrire('❌ J\'ai annulé ma demande ' + (c.ref || '') + (c.datetime ? ' du ' + fdt(c.datetime) : '') + ' — motif : ' + reason + clGcMentionPaye(c), 'annulation'); } catch(e) {}
  } else
  await addLog(`Course annulée par le client "${c.client||''}" — motif : ${reason}${feeInfo.fee>0?` — frais : ${feeInfo.fee}€ (${feeInfo.reason})`:' — sans frais'}`, courseId);
  // Prévenir le chauffeur si un chauffeur était déjà assigné
  if(c.chauffeur) {
    let drvInfo = getChauffeurByName ? getChauffeurByName(c.chauffeur) : null;
    let drvId = getChauffeurIdByName(c.chauffeur);
    // Côté client la liste des chauffeurs peut être vide au démarrage : on la
    // relit pour retrouver le bon chauffeur (par nom ou par UID).
    if(!drvId) {
      try {
        const _chs = await fbChauffeursPourClient();
        const _n = _normNom(c.chauffeur);
        const _f = _chs.find(x => _normNom((x.prenom||'')+' '+(x.nom||'')) === _n || (c.chauffeurUid && x.uid === c.chauffeurUid));
        if(_f) { drvId = _f._id; drvInfo = drvInfo || _f; }
      } catch(e){}
    }
    if(drvId) await sendPushNotification(
      '❌ Course annulée par le client',
      `${c.client||''} | ${c.datetime?.slice(11,16)||''} | ${c.depart||c.lieu||''} → ${c.arrivee||c.duree||''}`,
      'https://app.mobilea-app.com/',
      [drvId], null, { courseId: c._id }
    );
    // Numéro du chauffeur : à défaut, la fiche publique du chauffeur de CETTE course.
    if(!drvInfo?.tel && c.chauffeurId) { try { const _fp = await fbFicheChauffeurPosition(c.chauffeurId); if(_fp && _fp.tel) drvInfo = _fp; } catch(e){} }
    if(drvInfo?.tel) await sendTwilioSMS(drvInfo.tel, `❌ ${_nomCli()} — La course de ${c.client||''} prévue à ${c.datetime?.slice(11,16)||''} a été annulée par le client. Vous n'avez plus besoin de vous y rendre.`, true, c._id);
  }
  await loadAll();
  // Si des frais s'appliquent, on informe le client et on propose de les régler.
  if(feeInfo.fee > 0) {
    const fmtFee = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(feeInfo.fee);
    showToast(`Course annulée — frais d'annulation : ${fmtFee}`, true);
    // Bouton Stripe prêt pour plus tard : ne se déclenche que si Stripe est
    // configuré. Sinon, les frais restent enregistrés pour facturation manuelle.
    setTimeout(()=>{
      if(typeof openStripePayment === 'function') {
        openStripePayment({
          courseId: courseId,
          clientName: SESSION.societe || SESSION.name || 'Client',
          amount: feeInfo.fee,
          desc: 'Frais d\'annulation — ' + (c.depart||'') + ' → ' + (c.arrivee||''),
        });
      }
    }, 800);
  } else {
    showToast('Course annulée — sans frais ✓');
  }
};

function renderClientPortal() {
  try { xtBoutonClient(); } catch(e) {}
  if(SESSION.role!=='client') return;
  const societe = SESSION.societe;
  const cpName=document.getElementById('cp-company-name');const cpUser=document.getElementById('cp-user-name');
  if(cpName)cpName.textContent=societe||'Mon espace';if(cpUser)cpUser.textContent=SESSION.name;
  const myCourses=D.courses.filter(c=>{
    // PARTENAIRE : correspondance par société (les courses sont déjà
    // pré-filtrées côté serveur par client===société ; ce test garde la
    // cohérence locale). Tous les comptes d'une même société partagent ainsi
    // les mêmes réservations, pas seulement celles créées par ce compte.
    if(SESSION.isGClient) return !!SESSION.gcle && c.gClient === SESSION.gcle;
    if(SESSION.isPartenaire) {
      const _cu = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid;
      if(_cu && (c.createdByUid === _cu || c.partenaireUid === _cu)) return true;
      const _cn = (c.client||'').trim().toUpperCase();
      return _cn === (societe||'').trim().toUpperCase() || (!!window._partSocServeur && _cn === window._partSocServeur.trim().toUpperCase());
    }
    // Correspondance par identifiant de compte client (le plus fiable)
    if(c.createdByUid && SESSION.uid && c.createdByUid===SESSION.uid) return true;
    if(c.clientUser && SESSION.clientUser && c.clientUser===SESSION.clientUser) return true;
    const cn=(c.client||'').trim().toUpperCase();
    const sn=(societe||'').trim().toUpperCase();
    const un=(SESSION.name||'').trim().toUpperCase();
    // Correspondance par nom de société (clients corporate)
    if(cn && sn) {
      if(cn===sn || cn.startsWith(sn+' ') || cn.endsWith(' '+sn) || cn.includes(' '+sn+' ')) return true;
    }
    // Correspondance par nom du client (particuliers sans société — le champ
    // "client" contient alors leur nom, pas une société)
    if(cn && un && cn===un) return true;
    // Filet de sécurité : course créée par cet utilisateur
    if(c.createdByClient && SESSION.name && c.createdByClient===SESSION.name) return true;
    return false;
  });
  // c73 : client particulier d'un gérant — le prix de ses transferts est rangé à part : affichage seulement, jamais réécrit.
  try { if(SESSION.gcPart === true && window._gcPrixCourses) myCourses.forEach(function(c){ var _p = parseFloat(window._gcPrixCourses[c._id]); if(_p > 0 && !(parseFloat(c.prix) > 0)) c.prix = _p; }); } catch(e){}
  try { if(SESSION.isGClient && typeof gcPayesAppliquer === 'function') gcPayesAppliquer(myCourses); } catch(e){}     // c74
  // Appliquer les pourboires déclarés (stockés localement) pour l'affichage « merci ».
  try { var _tips=JSON.parse(localStorage.getItem('mobilea_tips')||'{}'); myCourses.forEach(function(c){ var t=(parseFloat(_tips[c._id])||0)+(parseFloat(c.pourboireCarte)||0); if(t>0) c.pourboireClient=t; }); } catch(e){}
  const active=myCourses.filter(c=>!['terminee','annulee','noshow','payee'].includes(c.statut));
  const done=myCourses.filter(c=>['terminee','payee'].includes(c.statut));
  const e1=document.getElementById('cp-total');const e2=document.getElementById('cp-active');const e3=document.getElementById('cp-done');
  if(e1)e1.textContent=myCourses.length;if(e2)e2.textContent=active.length;if(e3)e3.textContent=done.length;
  const activeList=document.getElementById('cp-active-list');
  // ── Barre de jours (comme le dispatch) ────────────────────────────────
  // On liste les jours qui ont au moins un transfert actif, et on n'affiche
  // que ceux du jour sélectionné. Par défaut : le premier jour à venir.
  const _ymdOf = c => (c.datetime||'').slice(0,10);
  const joursDispo = [...new Set(active.map(_ymdOf).filter(Boolean))].sort();
  // PARTENAIRE : barre de jours CALENDAIRE continue (comme le dispatch) — 7 jours
  // consécutifs centrés sur le jour sélectionné, jour du jour en or, même les
  // jours sans transfert. On construit UNIQUEMENT la barre ici ; le rendu des
  // cartes (timeline, chauffeur, suivi géoloc) est laissé au code d'origine
  // ci-dessous, identique aux clients.
  if(SESSION.isPartenaire) {
    const stripP = document.getElementById('cp-day-strip');
    const todayStrP = new Date().toISOString().slice(0,10);
    if(!window._cpDay) window._cpDay = todayStrP;
    const selP = new Date(window._cpDay + 'T12:00:00');
    const joursLP = ['D','L','M','M','J','V','S'];
    if(stripP) {
      const btns = [];
      btns.push(`<button onclick="(function(){const d=new Date('${window._cpDay}T12:00:00');d.setDate(d.getDate()-7);window._cpDay=d.toISOString().slice(0,10);renderClientPortal();})()" style="flex-shrink:0;width:34px;border-radius:10px;border:1px solid var(--border2);background:transparent;color:var(--white2);cursor:pointer">\u2039</button>`);
      for(let i=-3;i<=3;i++){
        const d=new Date(selP); d.setDate(selP.getDate()+i);
        const ds=d.toISOString().slice(0,10);
        const isSel = ds===window._cpDay;
        const isToday = ds===todayStrP;
        const nb = active.filter(c=>_ymdOf(c)===ds).length;
        btns.push(`<button onclick="window._cpDay='${ds}';renderClientPortal()" style="flex-shrink:0;min-width:64px;padding:8px 10px;border-radius:12px;border:1px solid ${isSel?'var(--gold)':'var(--border2)'};background:${isSel?'var(--gold)':'transparent'};color:${isSel?'#111':(isToday?'var(--gold)':'var(--white2)')};font-size:12px;font-weight:${isSel?800:600};cursor:pointer;white-space:nowrap;text-align:center"><span style="display:block;font-size:10px;opacity:0.85">${joursLP[d.getDay()]}</span><span style="display:block;font-size:16px;font-weight:800">${d.getDate()}</span>${nb?`<span style="display:block;font-size:9px;opacity:0.85">${nb} transf.</span>`:'<span style="display:block;font-size:9px;opacity:0.4">\u2014</span>'}</button>`);
      }
      btns.push(`<button onclick="(function(){const d=new Date('${window._cpDay}T12:00:00');d.setDate(d.getDate()+7);window._cpDay=d.toISOString().slice(0,10);renderClientPortal();})()" style="flex-shrink:0;width:34px;border-radius:10px;border:1px solid var(--border2);background:transparent;color:var(--white2);cursor:pointer">\u203a</button>`);
      stripP.innerHTML = btns.join('');
    }
    // Retitre la page tableau + options de filtre (une fois)
    const _secTP = document.querySelector('#page-clienthistorique .sec-t');
    if(_secTP && !SESSION.gcPart) { if(!_secTP.dataset.origine) _secTP.dataset.origine = _secTP.innerHTML; _secTP.innerHTML = '<i class="fas fa-list"></i> Mes transferts'; }
    const _fltP = document.getElementById('cp-filter');
    if(_fltP && !_fltP.dataset.partnerOpts && !SESSION.gcPart){
      _fltP.dataset.partnerOpts='1'; _fltP.dataset.optsOrigine = _fltP.innerHTML;
      _fltP.innerHTML = '<option value="">Tous</option><option value="nouvelle">Demande</option><option value="attribuee">Assignée</option><option value="en_route">En route</option><option value="terminee">Terminés</option><option value="annulee">Annulés</option>';
    }
  } else
  if(!window._cpDay || !joursDispo.includes(window._cpDay)) {
    const todayStr = new Date().toISOString().slice(0,10);
    window._cpDay = joursDispo.find(j => j >= todayStr) || joursDispo[0] || todayStr;
  }
  const strip = document.getElementById('cp-day-strip');
  if(strip && !SESSION.isPartenaire) {
    if(!joursDispo.length) { strip.innerHTML=''; }
    else strip.innerHTML = joursDispo.map(j=>{
      const d = new Date(j+'T12:00:00');
      const lbl = d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
      const sel = (j===window._cpDay);
      const nb = active.filter(c=>_ymdOf(c)===j).length;
      return `<button onclick="window._cpDay='${j}';renderClientPortal()" style="flex-shrink:0;padding:8px 12px;border-radius:10px;border:1px solid ${sel?'var(--gold)':'var(--border2)'};background:${sel?'var(--gold-dim)':'transparent'};color:${sel?'var(--gold)':'var(--white2)'};font-size:12px;font-weight:${sel?700:500};cursor:pointer;white-space:nowrap">${lbl}<span style="display:block;font-size:10px;opacity:0.8">${nb} transfert${nb>1?'s':''}</span></button>`;
    }).join('');
  }
  // Ne garder que les transferts du jour sélectionné
  // Partenaire : toutes ses courses du jour (y compris terminées), pour que les
  // jours passés ne paraissent pas vides.
  // Recherche passager : quand du texte est saisi, on cherche PARMI TOUS LES
  // JOURS (pas seulement celui sélectionné) — facilite de retrouver un client
  // déjà réservé sans devoir naviguer jour par jour.
  const _searchTxt = (document.getElementById('cp-search')?.value||'').trim().toLowerCase();
  const _matchPassager = (c) => {
    if(!_searchTxt) return true;
    const dansPax = (c.passagers||[]).some(p => `${p.prenom||''} ${p.nom||''}`.toLowerCase().includes(_searchTxt) || (p.tel||'').includes(_searchTxt));
    const dansNomClient = (c.client||'').toLowerCase().includes(_searchTxt);
    return dansPax || dansNomClient;
  };
  const stripEl = document.getElementById('cp-day-strip');
  const _datePicker = document.getElementById('cp-date-picker');
  if(_datePicker && window._cpDay && _datePicker.value !== window._cpDay) _datePicker.value = window._cpDay;
  if(_searchTxt) {
    // Recherche active : masquer la barre de jours, montrer tous les résultats.
    if(stripEl) stripEl.style.display = 'none';
  } else if(stripEl) {
    stripEl.style.display = '';
  }
  const activeJour = _searchTxt
    ? (SESSION.isPartenaire ? myCourses : active).filter(_matchPassager).sort((a,b)=>(b.datetime||'').localeCompare(a.datetime||''))
    : (SESSION.isPartenaire ? myCourses : active).filter(c=>_ymdOf(c)===window._cpDay);
  if(activeList){
    if(!activeJour.length){
      activeList.innerHTML = SESSION.isPartenaire
        ? `<div style="text-align:center;padding:60px 20px;color:var(--muted)"><i class="fas fa-calendar-check" style="font-size:48px;opacity:0.3;display:block;margin-bottom:12px"></i><div style="font-family:'Inter',sans-serif;font-size:16px;font-weight:700;margin-bottom:4px;color:var(--white2)">Aucune course</div><div style="font-size:12px">Pas de transfert planifié pour cette journée</div><button class="btn btn-p btn-sm" style="margin-top:16px" onclick="openClientBooking()"><i class="fas fa-plus"></i> Ajouter une course</button></div>`
        : `<div style="text-align:center;padding:20px;color:var(--muted);font-size:12px"><i class="fas fa-check-circle" style="font-size:24px;display:block;margin-bottom:8px;opacity:0.5;color:var(--green)"></i>${joursDispo.length?'Aucun transfert ce jour':t('no_active')}</div>`;
    }
    else {
      activeList.innerHTML=activeJour.sort((a,b)=>a.datetime?.localeCompare(b.datetime||'')||0).map(c=>{
        try {
        const color=getClientColor(c.client,c);const dirIcon=getDirectionIcon(c);
        const vehIco={berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
        const time=c.datetime?.slice(11,16)||'—';
        const date=c.datetime?parseLocalDT(c.datetime).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}):'—';
        const tsl=t('status_labels');const steps=[{k:'nouvelle',l:tsl.nouvelle||'Demande'},{k:'attribuee',l:tsl.attribuee||'Assignée'},{k:'acceptee',l:tsl.acceptee||'Acceptée'},{k:'en_route',l:tsl.en_route||'En route'},{k:'sur_place',l:tsl.sur_place||'Sur place'},{k:'onboard',l:tsl.onboard||'À bord'},{k:'depose',l:tsl.depose||'Déposé'},{k:'terminee',l:tsl.terminee||'Terminée'}];
        const statusOrder=steps.map(s=>s.k);const currentIdx=Math.max(statusOrder.indexOf(c.statut),0);
        const timeline=`<div style="display:flex;align-items:center;margin-top:10px;overflow-x:auto;padding-bottom:2px">
          ${steps.map((s,i)=>{const done2=i<=currentIdx;const cur=i===currentIdx;return`<div style="display:flex;align-items:center;flex-shrink:0"><div style="display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:${cur?12:8}px;height:${cur?12:8}px;border-radius:50%;background:${done2?color:'var(--border2)'};${cur?'box-shadow:0 0 0 3px '+color+'44':''}"></div><div style="font-size:8px;color:${done2?'var(--white2)':'var(--muted)'};white-space:nowrap;font-weight:${cur?700:400}">${s.l}</div></div>${i<steps.length-1?`<div style="width:18px;height:2px;background:${i<currentIdx?color:'var(--border2)'};flex-shrink:0;margin-bottom:12px"></div>`:''}</div>`;}).join('')}
        </div>`;
        const estPartenaire = (SESSION.type === 'partner') && SESSION.source !== 'auto_inscription' && !(SESSION.gcPart === true);
        const canEdit = !estPartenaire && ['nouvelle','attribuee'].includes(c.statut);
        const paymentFailed = c.paiement_statut === 'échoué';
        const paymentPending = c.paiement_statut === 'en_attente' || (!c.paiement_statut && c.stripe_payment_intent);
        const aCreeLaCourse = c.createdByClient && (c.clientUser === SESSION.uid || (c.createdByClient||'').toLowerCase() === (SESSION.name||'').toLowerCase());
        const canCancel = estPartenaire
          ? (aCreeLaCourse && ['nouvelle','en_attente'].includes(c.statut))  // partenaire : uniquement tant que le dispatch n'a pas pris la main (règles RTDB)
          : ['nouvelle','en_attente','offre_en_cours','attribuee','acceptee','en_route','sur_place'].includes(c.statut);
        const actionBtns = `<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
          ${canEdit ? `<button onclick="openEditBooking('${c._id}')" style="flex:1;padding:7px 10px;background:rgba(200,169,110,0.12);border:1px solid rgba(200,169,110,0.4);border-radius:6px;color:#c8a96e;font-size:12px;font-weight:600;cursor:pointer">${t('modify')}</button>` : ''}
          ${paymentFailed ? `<button onclick="retryStripePayment('${c._id}')" style="flex:1;padding:7px 10px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);border-radius:6px;color:#ef4444;font-size:12px;font-weight:600;cursor:pointer">${t('retry_payment')}</button>` : ''}
          ${paymentPending && !paymentFailed ? `<button onclick="retryStripePayment('${c._id}')" style="flex:1;padding:7px 10px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);border-radius:6px;color:#22c55e;font-size:12px;font-weight:600;cursor:pointer">${t('pay_now')}</button>` : ''}
          ${(!paymentFailed && !paymentPending && !stripeCoursePayee(c) && parseFloat(c.prix)>0 && !['annulee','noshow'].includes(c.statut)) ? `<button onclick="clPayerCourse('${c._id}')" style="flex:1;padding:7px 10px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);border-radius:6px;color:#16a34a;font-size:12px;font-weight:600;cursor:pointer">💳 Payer par carte</button>` : ''}
          ${canCancel ? `<button onclick="openCancelCourseModal('${c._id}')" style="flex:1;padding:7px 10px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.3);border-radius:6px;color:#ef4444;font-size:12px;font-weight:600;cursor:pointer">✕ Annuler la course</button>` : ''}
          <button onclick="clPartagerCourse('${c._id}')" style="flex:1;padding:7px 10px;background:rgba(37,99,235,0.1);border:1px solid rgba(37,99,235,0.35);border-radius:6px;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer" title="Envoyer le lien de suivi au passager">📲 Suivi passager</button>
        </div>`;
        const drvInfo = getDriverContactInfo(c);
        const driverCard = (drvInfo && drvInfo.masque) ? `<div style="display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;background:rgba(255,255,255,0.03);border-radius:var(--r-xs);border:1px dashed ${color}55;font-size:12px;color:var(--muted2);line-height:1.45">
          <span style="font-size:18px">✅</span><div style="flex:1;min-width:0"><b style="color:var(--white2)">Chauffeur assigné</b><br>${drvInfo.chat ? 'Il a accepté votre course : vous pouvez déjà lui écrire. ' : ''}Son nom, sa plaque et son téléphone s'afficheront dès qu'il sera en route vers vous.</div>${drvInfo.chat ? `<button onclick="openDriverChatFromClient('${drvInfo.cid}','Votre chauffeur')" style="flex-shrink:0;width:36px;height:36px;border-radius:50%;background:${color};border:none;color:#fff;cursor:pointer;font-size:14px" title="Message au chauffeur" aria-label="Message au chauffeur">💬</button>` : ''}</div>`
          : drvInfo ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding:10px 12px;background:rgba(255,255,255,0.03);border-radius:var(--r-xs);border:1px solid ${color}33">
          <div style="min-width:0">
            <div style="font-size:13px;font-weight:700">${chPhotoMini(drvInfo.photo, 40)}${vehIco} ${E(drvInfo.name)}</div>
            ${(drvInfo.marque||drvInfo.modele)?`<div style="font-size:11px;color:var(--muted2);margin-top:3px">🚘 ${E(((drvInfo.marque||'')+(drvInfo.modele?' '+drvInfo.modele:'')+(drvInfo.couleur?' · '+drvInfo.couleur:'')).trim())}</div>`:''}
            ${drvInfo.immat?`<div style="display:inline-block;font-size:12px;color:#111;background:#fff;border:1.5px solid #1f3a93;border-radius:4px;margin-top:5px;padding:1px 7px;font-weight:800;letter-spacing:1px;font-family:monospace">${E(drvInfo.immat)}</div>`:''}
            ${(drvInfo.tel && !drvInfo.apres)?`<div style="font-size:11px;margin-top:4px"><a href="tel:${E(drvInfo.tel).replace(/\s/g,'')}" style="color:var(--green);font-weight:700;text-decoration:none">📞 ${E(drvInfo.tel)}</a></div>`:''}
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0">
            ${drvInfo.tel?`<a href="tel:${E(drvInfo.tel).replace(/\\s/g,'')}" style="width:36px;height:36px;border-radius:50%;background:#22c55e;display:flex;align-items:center;justify-content:center;color:#fff;text-decoration:none;font-size:14px" title="Appeler le chauffeur"><i class="fas fa-phone"></i></a>`:''}
            ${drvInfo.cid?`<button onclick="openDriverChatFromClient('${drvInfo.cid}','${JA(drvInfo.name)}')" style="width:36px;height:36px;border-radius:50%;background:${color};border:none;color:#fff;cursor:pointer;font-size:14px" title="Message au chauffeur" aria-label="Message au chauffeur"><i class="fas fa-comment" aria-hidden="true"></i></button>`:''}
          </div>
        </div>` : '';
        const cliNavAddr = encodeURIComponent(c.depart||c.lieu||'');
        // Waze/Maps : inutiles pour un partenaire (il ne conduit pas). On les masque.
        const clientNavBtn = (cliNavAddr && (!SESSION.isPartenaire || SESSION.gcPart === true)) ? `<div style="margin-top:10px">
          <div style="font-size:10px;color:var(--muted2);margin-bottom:5px">📍 Rejoindre le point de prise en charge</div>
          <div style="display:flex;gap:8px">
            <button onclick="openNav('waze',${parseFloat(c.pickupLat)||'null'},${parseFloat(c.pickupLng)||'null'},'${JA(c.depart||c.lieu||'')}')" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:rgba(0,180,255,0.12);border:1px solid rgba(0,180,255,0.4);border-radius:8px;padding:9px;color:#00b4ff;font-size:12px;font-weight:700;cursor:pointer">🗺️ Waze</button>
            <button onclick="openNav('gmaps',${parseFloat(c.pickupLat)||'null'},${parseFloat(c.pickupLng)||'null'},'${JA(c.depart||c.lieu||'')}')" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:rgba(52,168,83,0.12);border:1px solid rgba(52,168,83,0.4);border-radius:8px;padding:9px;color:#34a853;font-size:12px;font-weight:700;cursor:pointer">🗺️ Maps</button>
          </div>
        </div>` : '';
        const autoAssignNote = (c.autoDispatched || c.autoDispatchDone) ? `<div style="margin-top:8px;font-size:10px;color:var(--gold)"><i class="fas fa-robot"></i> Chauffeur assigné automatiquement — le plus proche disponible${c.etaMinutes?` • arrivée estimée ~${c.etaMinutes} min (Google Maps)`:''}</div>` : '';
        const waitingBanner = (c.statut==='nouvelle' || c.statut==='en_attente') ? `<div style="margin-top:10px;padding:10px 12px;background:rgba(200,169,110,0.08);border:1px solid rgba(200,169,110,0.3);border-radius:var(--r-xs);font-size:11px;color:var(--muted2);line-height:1.5">✅ Nous avons bien reçu votre demande. Un chauffeur va vous être assigné sous peu.</div>` : (c.statut==='offre_en_cours') ? `<div style="margin-top:10px;padding:10px 12px;background:rgba(200,169,110,0.12);border:1px solid rgba(200,169,110,0.4);border-radius:var(--r-xs);font-size:11px;color:var(--muted2);line-height:1.5">🚨 Votre demande est proposée au chauffeur le plus proche.</div>` : '';
        // Alerte proximité La Vallée Village (chauffeur à moins de 5 km).
        const lvvAlert = (c.alerteLVV && ['acceptee','attribuee','en_route','sur_place','onboard'].includes(c.statut)) ? `<div style="margin-top:10px;padding:11px 13px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.45);border-radius:var(--r-xs);font-size:12px;color:#22c55e;font-weight:700;line-height:1.5">🚗 Le chauffeur est à moins de 5 km — arrivée estimée dans ~${c.alerteLVV.etaMin} min<span style="display:block;font-size:10px;color:var(--muted2);font-weight:400;margin-top:2px">Distance : ${c.alerteLVV.dist} km du parking · Préparez l'accueil</span></div>` : '';
        return`<div style="background:${color}11;border:1px solid ${color}44;border-radius:var(--r-sm);padding:14px;margin-bottom:10px;border-left:4px solid ${color}">
          <div onclick="openClientCourseDetail('${c._id}')" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;cursor:pointer">
            <div><div style="font-size:14px;font-weight:700">${dirIcon} ${date} à ${time}</div>
              <div style="font-size:12px;color:var(--white2);margin-top:3px">${E(c.depart||c.lieu||'—')} → ${E(c.arrivee||c.duree||'—')}</div>
              ${c.terminaux?`<div style="font-size:11px;color:var(--muted2)">📍 ${E(c.terminaux)}</div>`:''}
              ${(c.passagers && c.passagers.length)?`<div style="font-size:11px;color:var(--white2);margin-top:3px">👤 ${E(c.passagers.map(p=>`${p.prenom||''} ${p.nom||''}`.trim()).filter(Boolean).slice(0,3).join(', '))}${c.passagers.length>3?` +${c.passagers.length-3}`:''}</div>`:''}
              <div style="font-size:10px;color:var(--gold);margin-top:4px">Voir le détail ›</div>
            </div>
            <div style="text-align:right">${sBdg(c.statut)}<div style="font-size:11px;color:var(--muted2);margin-top:4px">${vehIco} ${E(c.chauffeur ? (['attribuee','acceptee','offre_en_cours'].includes(c.statut) ? 'Chauffeur assigné' : c.chauffeur) : t('assignment_pending'))}</div>${c.ref?`<div style="font-size:10px;color:var(--gold)">${E(c.ref)}</div>`:''}</div>
          </div>${timeline}${lvvAlert}${waitingBanner}${driverCard}${clientNavBtn}${autoAssignNote}${actionBtns}
          ${c.createdByClient?`<div style="font-size:10px;color:var(--muted);margin-top:6px;border-top:1px solid ${color}22;padding-top:6px">Créé par ${c.createdByClient}</div>`:''}
        </div>`;
        } catch(err) {
          console.error('Course non affichable:', c?._id, err);
          return `<div onclick="openClientCourseDetail('${c._id}')" style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);padding:14px;margin-bottom:10px;cursor:pointer">
            <div style="font-size:13px;font-weight:700">${E(c.depart||c.lieu||'Course')} → ${E(c.arrivee||c.duree||'')}</div>
            <div style="font-size:11px;color:var(--muted2);margin-top:4px">${c.datetime?fdt(c.datetime):''} — ${E(c.chauffeur||'En attente')}</div>
            <div style="font-size:10px;color:var(--gold);margin-top:6px">Voir le détail ›</div>
          </div>`;
        }
      }).join('');
    }
  }
  const filterS=document.getElementById('cp-filter')?.value||'';
  const tb=document.getElementById('cp-hist-list');
  // Partenaire : la page "Mes transferts" liste TOUS ses transferts (pas
  // seulement les terminés) ; client normal : historique (terminés/annulés).
  const hist=myCourses.filter(c=>(SESSION.isPartenaire ? true : ['terminee','annulee','noshow','payee','facturee'].includes(c.statut))&&(!filterS||c.statut===filterS));
  if(tb){tb.innerHTML=hist.length?hist.sort((a,b)=>b.datetime?.localeCompare(a.datetime||'')||0).map(c=>{ try { return `<tr>
    <td style="font-size:11px;cursor:pointer" onclick="openClientCourseDetail('${c._id}')">${fdt(c.datetime)}</td>
    <td style="font-size:12px;cursor:pointer" onclick="openClientCourseDetail('${c._id}')">${E(c.depart||c.lieu||'—')} → ${E(c.arrivee||c.duree||'—')}</td>
    <td style="font-size:11px">${c.pax||1} pax</td>
    <td style="font-size:11px">${{berline:'🚗 Berline',eco:'🚙 Éco',van:'🚐 Van',sprinter:'🚌 Sprinter',bus:'🚍 Bus'}[c.vehicule]||'—'}</td>
    <td style="font-size:11px">${E(c.chauffeur||'—')}</td>
    <td>${sBdg(c.statut)}</td>
    <td style="font-size:10px;color:var(--muted)"><div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">${['terminee','facturee','payee'].includes(c.statut)?`<button onclick="generateCourseReceipt('${c._id}')" style="padding:5px 9px;background:rgba(52,168,83,0.12);border:1px solid rgba(52,168,83,0.4);border-radius:6px;color:#34a853;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap">🧾 Reçu</button>`:''}${(['terminee','facturee','payee'].includes(c.statut) && c.chauffeur && !c.pourboireClient)?`<button onclick="clPourboire('${c._id}')" style="padding:5px 9px;background:rgba(234,179,8,0.14);border:1px solid rgba(234,179,8,0.45);border-radius:6px;color:#b8860b;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap">💛 Pourboire</button>`:''}${c.pourboireClient?`<span style="padding:5px 9px;font-size:11px;color:#16a34a;white-space:nowrap">💛 ${c.pourboireClient}€ merci</span>`:''}${(['terminee','facturee','payee'].includes(c.statut) && c.chauffeur && !clHasRated(c._id))?`<button onclick="clNoterChauffeur('${c._id}')" style="padding:5px 9px;background:rgba(200,169,110,0.14);border:1px solid rgba(200,169,110,0.45);border-radius:6px;color:#c8a96e;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap">⭐ Noter</button>`:''}${clHasRated(c._id)?`<span style="padding:5px 9px;font-size:11px;color:#c8a96e;white-space:nowrap">⭐ ${clRatingOf(c._id)}/5</span>`:''}<button onclick="reproduceCourse('${c._id}')" style="padding:5px 9px;background:rgba(200,169,110,0.12);border:1px solid rgba(200,169,110,0.4);border-radius:6px;color:#c8a96e;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap">🔄 Reproduire</button></div></td>
  </tr>`; } catch(err) { console.warn('Historique course non affichable:', c?._id, err); return `<tr><td style="font-size:11px">${c.datetime?fdt(c.datetime):'—'}</td><td style="font-size:12px" colspan="6">${E(c.depart||c.lieu||'Course')} → ${E(c.arrivee||c.duree||'')}</td></tr>`; } }).join(''):`<tr><td colspan="7" class="t-empty"><i class="fas fa-history"></i><p>${t('no_history')}</p></td></tr>`;}

  // Clients particuliers : accueil « grand public » (16/12/2026). Sans effet pour les autres comptes.
  try { clGPRendre(myCourses); } catch(e) { try { console.warn('Accueil client :', e); } catch(e2){} }
  // Mettre à jour la carte de suivi chauffeur
  if(typeof refreshClientMap==='function') refreshClientMap();
  try { clRenderFavoris(); } catch(e){}
}

// ─── bloc d'origine : lignes 17856 à 17890 de app.js (version du 14/12/2026, 14 modules) ───
// ── CLIENT : adresses favorites (Domicile / Travail / lieux fréquents) ─────
// Stockées localement par client (localStorage) — aucun écran blanc même hors ligne.
function clFavKey(){ return 'mobilea_fav_' + ((SESSION&&(SESSION.clientUser||SESSION.email))||'anon'); }
function clGetFavoris(){ try { return JSON.parse(localStorage.getItem(clFavKey())||'[]'); } catch(e){ return []; } }
function clSetFavoris(a){ try { localStorage.setItem(clFavKey(), JSON.stringify(a.slice(0,12))); } catch(e){} }
window.clRenderFavoris = function(){
  var box = document.getElementById('cb-fav'); if(!box) return;
  var favs = clGetFavoris();
  var chips = favs.map(function(f,i){
    return '<span style="display:inline-flex;align-items:center;gap:6px;background:var(--card2);border:1px solid var(--border2);border-radius:20px;padding:7px 12px;color:var(--white);font-size:12px;font-weight:600"><button onclick="clUseFavori('+i+')" style="background:none;border:none;color:inherit;font-size:12px;font-weight:600;cursor:pointer;padding:0">'+(f.icon||'⭐')+' '+E(f.label)+'</button><span onclick="clDelFavori('+i+')" style="color:var(--muted);cursor:pointer">✕</span></span>';
  }).join('');
  box.innerHTML = chips + '<button onclick="clSaveFavori()" style="display:inline-flex;align-items:center;gap:6px;background:transparent;border:1px dashed var(--border2);border-radius:20px;padding:7px 12px;color:var(--gold);font-size:12px;font-weight:700;cursor:pointer">⭐ Enregistrer</button>';
};
window.clUseFavori = function(i){
  var f = clGetFavoris()[i]; if(!f) return;
  var dep = document.getElementById('cb-dep'), arr = document.getElementById('cb-arr');
  if(dep && !(dep.value||'').trim()){ dep.value = f.address; if(dep.dataset){ dep.dataset.lat=f.lat||''; dep.dataset.lng=f.lng||''; } }
  else if(arr){ arr.value = f.address; if(arr.dataset){ arr.dataset.lat=f.lat||''; arr.dataset.lng=f.lng||''; } }
  try { if(typeof cbEstimatePrix==='function') cbEstimatePrix(); } catch(e){}
};
window.clDelFavori = function(i){ var a=clGetFavoris(); a.splice(i,1); clSetFavoris(a); clRenderFavoris(); };
window.clSaveFavori = function(){
  var dep = document.getElementById('cb-dep'), arr = document.getElementById('cb-arr');
  var addr = ((dep && (dep.value||'').trim()) || (arr && (arr.value||'').trim()) || '').trim();
  if(!addr){ showToast('Saisissez d\'abord une adresse', true); return; }
  var label = prompt('Nom du favori (ex. Domicile, Travail) :', '');
  if(label===null) return;
  label = (label || addr.split(',')[0]).trim().slice(0,30);
  var icon = /dom|maison|home/i.test(label)?'🏠':(/trav|bureau|work|office/i.test(label)?'💼':'⭐');
  var srcEl = (dep && (dep.value||'').trim()) ? dep : arr;
  var a = clGetFavoris();
  a.unshift({ label:label, address:addr, icon:icon, lat:(srcEl&&srcEl.dataset.lat)||'', lng:(srcEl&&srcEl.dataset.lng)||'' });
  clSetFavoris(a); clRenderFavoris(); showToast('⭐ Adresse enregistrée');
};

// ─── bloc d'origine : lignes 17891 à 17904 de app.js (version du 14/12/2026, 14 modules) ───
// ── CLIENT : partager sa course (infos + position actuelle du chauffeur) ───
// Jeton du lien de suivi passager (même forme que pour MOBILEA et les gérants).
function clJetonSuivi() {
  var a = new Uint8Array(18); crypto.getRandomValues(a);
  return Array.from(a).map(function(x){ return 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 57]; }).join('');
}
window.clJetonSuivi = clJetonSuivi;
var CL_SUIVI_PAGE = 'https://app.mobilea-app.com/suivi.html';
// Client du gérant Black Limousine : lien de suivi à l'adresse Black Limousine (18/12/2026).
function clSuiviPage() { try { if (typeof siteBase === 'function') return siteBase() + '/suivi.html'; } catch (e) {} return CL_SUIVI_PAGE; }

// Suivi (16/12/2026, demande de Mustafa) : le client ou le partenaire envoie à son passager un lien de suivi
// en direct (chauffeur, véhicule, position sur la carte, heure d'arrivée estimée), sans compte ni application.
// Le lien ne montre ni prix ni autre transfert. S'il ne peut pas être créé (transfert déjà pris en charge par
// le dispatch et réservé avant cette version), on garde l'ancien partage en texte.
window.clPartagerCourse = async function(id){
  var c = (D.courses||[]).find(function(x){return x._id===id;}); if(!c){ showToast('Course introuvable', true); return; }
  var dep=c.depart||c.lieu||'', arr=c.arrivee||'', dt=c.datetime?fdt(c.datetime):'';
  var jeton = (typeof c.suiviToken === 'string' && c.suiviToken.length >= 16) ? c.suiviToken : '';
  if (!jeton && !(SESSION && SESSION.isGClient) && (c.statut === 'nouvelle' || (SESSION && SESSION.isPartenaire))) {     // c73
    var j = clJetonSuivi(), ok = false;
    try { ok = (await fbUpdate('courses', id, { suiviToken: j })) === true; } catch(e) { ok = false; }
    if (ok) { jeton = j; c.suiviToken = j; }
  }
  var txt;
  if (jeton) {
    txt = 'Votre transfert'+(dt?' du '+dt:'')+' : '+dep+' → '+arr+'\nSuivez votre chauffeur en direct (position et heure d\'arrivée estimée) : '+clSuiviPage()+'#'+jeton;
  } else {
    txt = 'Ma course '+_nomCli()+(dt?' du '+dt:'')+'\n'+dep+' → '+arr;
    if(c.chauffeur) txt += '\n🚕 Chauffeur : '+c.chauffeur;
    var drv = (D.chauffeurs||[]).find(function(x){return (x.prenom+(x.nom?' '+x.nom:''))===c.chauffeur;});
    if(drv && drv.gps && drv.gps.lat){ txt += '\n📍 Position du chauffeur : https://www.google.com/maps?q='+drv.gps.lat+','+drv.gps.lng; }
    else if(c.pickupLat && c.pickupLng){ txt += '\n📍 Prise en charge : https://www.google.com/maps?q='+c.pickupLat+','+c.pickupLng; }
  }
  try { if(navigator.share){ await navigator.share({ title:'Suivi de votre transfert', text: txt }); return; } } catch(e){ return; }
  try { await navigator.clipboard.writeText(txt); showToast(jeton ? '📋 Lien de suivi copié — collez-le dans un SMS ou un e-mail' : '📋 Infos copiées — collez-les pour partager'); }
  catch(e){ showToast('Partage indisponible sur cet appareil', true); }
};

// ─── bloc d'origine : lignes 17905 à 17935 de app.js (version du 14/12/2026, 14 modules) ───
// ── CLIENT : pourboire au chauffeur — DEUX FAÇONS (16/12/2026, demande de Mustafa) ─────
//  1. « Par carte » : le montant est débité par Stripe, sur la page de paiement sécurisée. C'est le service de
//     paiement MOBILEA (worker mobilea-stripe) qui crée le paiement et qui inscrit le pourboire sur la course
//     une fois payé (champ pourboireCarte). Le bouton n'apparaît que si ce service sait le faire.
//  2. « En espèces » : le client indique qu'il a remis le pourboire directement au chauffeur. Rien n'est débité ;
//     le dispatch est prévenu, comme avant.
function clTips(){ try { return JSON.parse(localStorage.getItem('mobilea_tips')||'{}'); } catch(e){ return {}; } }
var _tipCarteOk = null;      // null = pas encore demandé au service de paiement
async function clPourboireCartePossible(){
  if(_tipCarteOk !== null) return _tipCarteOk;
  try {
    var base = (typeof STRIPE_WORKER !== 'undefined') ? STRIPE_WORKER : 'https://paiement.mobilea-app.com';
    var r = await fetch(base + '/', { method:'GET' });
    var d = await r.json();
    _tipCarteOk = !!(d && d.pourboire === true);
  } catch(e){ return false; }      // service injoignable : on redemandera à la prochaine ouverture
  return _tipCarteOk;
}
window.clPourboireCartePossible = clPourboireCartePossible;
window.clPourboire = function(id){
  var c = (D.courses||[]).find(function(x){return x._id===id;}); if(!c){ showToast('Course introuvable', true); return; }
  var old=document.getElementById('tip-overlay'); if(old) old.remove();
  var ov = document.createElement('div');
  ov.id='tip-overlay';
  ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:20px';
  var bMode = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;border-radius:12px;padding:13px 14px;cursor:pointer;margin-bottom:8px;font-family:inherit;';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:18px;max-width:400px;width:100%;padding:22px;color:var(--white);max-height:92vh;overflow-y:auto">'
    + '<div style="font-family:Inter,sans-serif;font-size:18px;font-weight:800;margin-bottom:4px">💛 '+E(gphT('Pourboire','Tip'))+'</div>'
    + '<div style="font-size:12px;color:var(--muted);margin-bottom:16px">'+E(gphT('Pour ','For '))+E(c.chauffeur||gphT('votre chauffeur','your driver'))+' — '+E(c.depart||c.lieu||'')+' → '+E(c.arrivee||'')+'</div>'
    + '<input type="hidden" id="tip-val" value="5">'
    + '<div id="tip-montants" style="display:flex;gap:8px;margin-bottom:10px">'
    +   [2,5,10].map(function(v){ return '<button type="button" data-v="'+v+'" onclick="clPourboireMontant('+v+')" style="flex:1;background:var(--card2);border:2px solid '+(v===5?'var(--gold)':'var(--border2)')+';border-radius:12px;padding:13px;color:var(--white);font-size:16px;font-weight:800;cursor:pointer">'+v+' €</button>'; }).join('')
    + '</div>'
    + '<input id="tip-custom" type="number" inputmode="numeric" min="1" max="200" placeholder="'+E(gphT('Autre montant (€)','Other amount (€)'))+'" oninput="clPourboireMontant(0)" style="width:100%;box-sizing:border-box;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-size:14px;margin-bottom:16px;outline:none">'
    + '<div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.4px;margin-bottom:8px">'+E(gphT('Comment le donner ?','How would you like to give it?'))+'</div>'
    + '<button type="button" id="tip-carte" onclick="clPourboireValider(\''+id+'\',\'carte\')" style="'+bMode+'display:none;background:var(--gold);border:none;color:#111">'
    +   '<span style="font-size:22px">💳</span><span><b style="display:block;font-size:14px">'+E(gphT('Par carte','By card'))+'</b><span style="font-size:12px;opacity:.8">'+E(gphT('Débité sur votre carte, paiement sécurisé Stripe','Charged to your card, secure Stripe payment'))+'</span></span></button>'
    + '<button type="button" id="tip-especes" onclick="clPourboireValider(\''+id+'\',\'especes\')" style="'+bMode+'background:var(--card2);border:1px solid var(--border2);color:var(--white)">'
    +   '<span style="font-size:22px">💶</span><span><b style="display:block;font-size:14px">'+E(gphT('En espèces','In cash'))+'</b><span style="font-size:12px;color:var(--muted)">'+E(gphT('Je l\'ai remis directement au chauffeur','I gave it directly to the driver'))+'</span></span></button>'
    + '<div id="tip-err" style="color:#ef4444;font-size:12px;min-height:16px;margin:2px 0 6px"></div>'
    + '<button type="button" onclick="document.getElementById(\'tip-overlay\').remove()" style="width:100%;background:transparent;border:none;color:var(--muted);font-size:13px;padding:8px;cursor:pointer">'+E(gphT('Annuler','Cancel'))+'</button>'
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
  // Le bouton « Par carte » n'apparaît que si le service de paiement prend les pourboires.
  clPourboireCartePossible().then(function(ok){ var b=document.getElementById('tip-carte'); if(b && ok) b.style.display='flex'; }).catch(function(){});
};
// Choix du montant : un des trois boutons, ou le champ « Autre montant ».
window.clPourboireMontant = function(v){
  var champ=document.getElementById('tip-custom'), val=document.getElementById('tip-val'); if(!val) return;
  if(v>0){ val.value=v; if(champ) champ.value=''; }
  else { val.value = Math.round(parseFloat(String((champ&&champ.value)||'').replace(',','.'))||0); }
  var choisi = (champ && champ.value) ? 0 : (parseInt(val.value)||0);
  document.querySelectorAll('#tip-montants button').forEach(function(b){ b.style.borderColor = (parseInt(b.dataset.v)===choisi) ? 'var(--gold)' : 'var(--border2)'; });
  var e=document.getElementById('tip-err'); if(e) e.textContent='';
};
window.clPourboireValider = async function(id, mode){
  var montant = parseInt((document.getElementById('tip-val')||{}).value)||0;
  var err = document.getElementById('tip-err');
  if(montant<=0 || montant>200){ if(err) err.textContent=gphT('Choisissez un montant entre 1 et 200 €.','Choose an amount between 1 and 200 €.'); else showToast('Montant invalide', true); return; }
  var c = (D.courses||[]).find(function(x){return x._id===id;}) || {};
  // 1) PAR CARTE : Stripe débite la carte ; le pourboire n'est inscrit qu'une fois le paiement confirmé.
  if(mode==='carte'){
    var b=document.getElementById('tip-carte'); if(b){ b.disabled=true; b.style.opacity='.6'; }
    var r = null;
    try { r = await stripeApi('/pourboire', { courseId:id, montant:montant }); } catch(e){ r = null; }
    if(!r || !r.url){
      if(b){ b.disabled=false; b.style.opacity='1'; }
      if(err) err.textContent = (r && r.error) ? String(r.error) : gphT('Paiement par carte indisponible pour le moment.','Card payment is unavailable right now.');
      return;
    }
    var ov0=document.getElementById('tip-overlay'); if(ov0) ov0.remove();
    showToast(gphT('Ouverture du paiement sécurisé…','Opening secure payment…'));
    try { stripeOuvrir(r.url); } catch(e){ try { window.location.href = r.url; } catch(e2){} }
    return;
  }
  // 2) EN ESPÈCES : simple déclaration, rien n'est débité.
  var ov=document.getElementById('tip-overlay'); if(ov) ov.remove();
  try { var t=clTips(); t[id]=montant; localStorage.setItem('mobilea_tips', JSON.stringify(t)); } catch(e){}
  c.pourboireClient = montant;
  try { await clPousserSupport(_msgClientVersSupport({ type:'pourboire', mode:'especes', courseId:id, ref:c.ref||'', client:SESSION.name, chauffeur:c.chauffeur||'', montant:montant, to:'staff', createdAt:new Date().toISOString(), lu:false }, '💛 Pourboire de '+montant+' € remis en espèces à '+(c.chauffeur||'le chauffeur')+(c.ref?' ('+c.ref+')':''))); } catch(e){}
  try { await clNotifierSupport('💛 Pourboire en espèces', (SESSION.name||'Client')+' indique avoir remis '+montant+' € en espèces à '+(c.chauffeur||'le chauffeur')+(c.ref?' ('+c.ref+')':'')); } catch(e){}
  showToast(gphT('💛 Merci ! Votre pourboire de '+montant+' € en espèces est noté.','💛 Thank you! Your '+montant+' € cash tip has been recorded.'));
  try { renderClientPortal(); } catch(e){}
};

// ─── bloc d'origine : lignes 17936 à 18178 de app.js (version du 14/12/2026, 14 modules) ───
// ── MES CARTES (clients particuliers et partenaires) ─────────────────────
// Cartes enregistrées via Stripe. Le Worker vérifie le jeton Firebase du
// client et gère le client Stripe (par email) : setup-intent / list / delete.
// La clé PUBLIQUE Stripe est fournie par le Worker (STRIPE_PUBLISHABLE_KEY)
// pour qu'elle soit toujours du MÊME compte que sa clé secrète (sinon Stripe
// répond « No such setupintent »). À défaut, on prend celle de la page.
window.MOBILEA_CARDS_WORKER = 'https://cartes.mobilea-app.com';
var _ccStripe = null, _ccStripePk = '', _ccCardEl = null, _ccPkServeur = '', _ccCartes = [];
// Clé publique du compte Stripe MOBILEA (même compte que la clé secrète des workers).
var _ccPkDefaut = 'pk_live_51IGexVIE2Uad430gD9rKh8FU055Mq4byAUflFySR0EUlB5AdbdTQ9euolOkwzh4yVEFgBhSQdM5o3yhNrxe8fHuj00M3diEuZ5';

async function _ccApi(action, extra){
  var idToken = null;
  try { idToken = await getAuthToken(); } catch(e){}
  if(!idToken) throw new Error('Session expirée, reconnectez-vous');
  var r = await fetch(window.MOBILEA_CARDS_WORKER, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify(Object.assign({ idToken:idToken, action:action }, extra||{}))
  });
  var d = {}; try { d = await r.json(); } catch(e){}
  if(d && d.publishableKey && /^pk_(live|test)_/.test(d.publishableKey)) _ccPkServeur = d.publishableKey;
  if(!r.ok) throw new Error(d.error || ('Erreur '+r.status));
  return d;
}

function _ccStyle(){
  if(document.getElementById('mc-style')) return;
  var st = document.createElement('style'); st.id = 'mc-style';
  st.textContent =
    '#mc-overlay{position:fixed;inset:0;z-index:99999;background:rgba(15,17,21,.55);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;animation:ccFade .18s ease}'
  + '@keyframes ccFade{from{opacity:0}to{opacity:1}}@keyframes ccUp{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}@keyframes ccShim{0%{background-position:-300px 0}100%{background-position:300px 0}}'
  + '#mc-box{background:var(--card);color:var(--white);width:100%;max-width:480px;max-height:90vh;overflow:auto;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.25);animation:ccUp .22s ease;font-family:Inter,system-ui,sans-serif}'
  + '@media(max-width:600px){#mc-overlay{align-items:flex-end;padding:0}#mc-box{border-radius:18px 18px 0 0;max-height:92vh;padding-bottom:env(safe-area-inset-bottom)}}'
  + '.mc-head{display:flex;align-items:center;gap:12px;padding:20px 20px 16px;border-bottom:1px solid var(--border)}'
  + '.mc-head-ic{width:40px;height:40px;border-radius:12px;background:var(--gold-dim);color:var(--gold);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}'
  + '.mc-head h2{margin:0;font-size:17px;font-weight:800;color:var(--white);letter-spacing:-.2px}.mc-head p{margin:2px 0 0;font-size:12.5px;color:var(--muted)}'
  + '.mc-x{margin-left:auto;background:transparent;border:1px solid var(--border2);border-radius:10px;width:34px;height:34px;color:var(--muted2);cursor:pointer;font-size:14px;flex-shrink:0}.mc-x:hover{background:var(--card2)}'
  + '.mc-body{padding:18px 20px 20px}'
  + '.mc-sec{font-size:11px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);margin:0 0 10px}'
  + '.mc-item{display:flex;align-items:center;gap:14px;border:1px solid var(--border);border-radius:14px;padding:13px 14px;background:var(--card);transition:border-color .15s}.mc-item:hover{border-color:var(--border3)}'
  + '.mc-brand{width:48px;height:32px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11px;letter-spacing:.3px;flex-shrink:0;border:1px solid var(--border)}'
  + '.mc-num{font-size:14.5px;font-weight:700;color:var(--white);font-variant-numeric:tabular-nums;letter-spacing:.4px}.mc-sub{font-size:12px;color:var(--muted);margin-top:2px}'
  + '.mc-tag{display:inline-block;font-size:10.5px;font-weight:700;border-radius:20px;padding:2px 8px;margin-left:6px;vertical-align:1px}'
  + '.mc-del{margin-left:auto;background:transparent;border:1px solid var(--border2);border-radius:9px;height:34px;min-width:34px;padding:0 10px;color:var(--muted2);cursor:pointer;font-size:13px;font-weight:600;white-space:nowrap}.mc-del:hover{color:var(--red);border-color:var(--red)}'
  + '.mc-del.mc-conf{background:var(--red);border-color:var(--red);color:#fff}'
  + '.mc-skel{height:60px;border-radius:14px;background:linear-gradient(90deg,var(--card2) 0,var(--card3) 50%,var(--card2) 100%);background-size:600px 100%;animation:ccShim 1.2s infinite linear}'
  + '.mc-empty{text-align:center;padding:22px 12px;border:1.5px dashed var(--border2);border-radius:14px;color:var(--muted);font-size:13.5px}.mc-empty i{font-size:26px;color:var(--border3);display:block;margin-bottom:8px}'
  + '.mc-err{display:flex;gap:10px;align-items:flex-start;background:var(--red-dim);color:var(--red);border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.45}'
  + '.mc-btn{width:100%;border:none;border-radius:12px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;font-family:inherit}'
  + '.mc-btn-p{background:var(--gold);color:#fff}.mc-btn-p:hover{filter:brightness(1.06)}.mc-btn-p:disabled{opacity:.6;cursor:default}'
  + '.mc-btn-s{background:var(--card);color:var(--white);border:1px solid var(--border2)}.mc-btn-s:hover{background:var(--card2)}'
  + '.mc-form{border:1px solid var(--border);border-radius:14px;padding:16px;background:var(--card2);margin-top:14px;animation:ccUp .18s ease}'
  + '.mc-lbl{display:block;font-size:12.5px;font-weight:600;color:var(--white2);margin-bottom:7px}'
  + '.mc-field{background:#fff;border:1px solid var(--border2);border-radius:10px;padding:13px 12px;transition:border-color .15s,box-shadow .15s}.mc-field.mc-focus{border-color:var(--gold);box-shadow:0 0 0 3px var(--gold-dim)}.mc-field.mc-bad{border-color:var(--red)}'
  + '.mc-ferr{color:var(--red);font-size:12.5px;min-height:18px;margin:7px 0 4px;line-height:1.4}'
  + '.mc-row{display:flex;gap:10px}.mc-row .mc-btn{flex:1}.mc-row .mc-btn-p{flex:1.6}'
  + '.mc-trust{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--border);font-size:11.5px;color:var(--muted)}.mc-trust span{display:flex;align-items:center;gap:5px}.mc-trust b{color:#635bff;font-weight:800}'
  + '.mc-spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.45);border-top-color:#fff;border-radius:50%;animation:ccRot .7s linear infinite}@keyframes ccRot{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);
}

function _ccMarque(b){
  b = String(b||'').toLowerCase();
  if(b==='visa') return '<div class="mc-brand" style="background:#1a1f71;color:#fff;border-color:#1a1f71;font-style:italic;font-size:13px">VISA</div>';
  if(b==='mastercard') return '<div class="mc-brand" style="background:#fff"><svg width="30" height="19" viewBox="0 0 30 19"><circle cx="10.5" cy="9.5" r="8.5" fill="#eb001b"/><circle cx="19.5" cy="9.5" r="8.5" fill="#f79e1b" fill-opacity=".9"/></svg></div>';
  if(b==='amex') return '<div class="mc-brand" style="background:#2e77bc;color:#fff;border-color:#2e77bc">AMEX</div>';
  if(b==='cartes_bancaires') return '<div class="mc-brand" style="background:linear-gradient(135deg,#0a8bc7,#1d4f91);color:#fff;border-color:#1d4f91;font-size:13px">CB</div>';
  return '<div class="mc-brand" style="background:var(--card2);color:var(--muted2)"><i class="fas fa-credit-card"></i></div>';
}
function _ccNomMarque(b){
  return ({visa:'Visa',mastercard:'Mastercard',amex:'American Express',cartes_bancaires:'Carte Bancaire'})[String(b||'').toLowerCase()] || 'Carte';
}
// « 3/27 » → état d'expiration
function _ccExpEtat(exp){
  var m = String(exp||'').match(/^(\d{1,2})\/(\d{2})$/); if(!m) return 0;
  var fin = new Date(2000 + (+m[2]), +m[1], 1);            // 1er jour du mois suivant
  var now = new Date();
  if(fin <= now) return 2;                                   // expirée
  if(fin - now < 62*24*3600*1000) return 1;                  // expire bientôt
  return 0;
}
function _ccE(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }

window.openClientCards = function(){
  _ccStyle();
  var old = document.getElementById('mc-overlay'); if(old) old.remove();
  _ccCardEl = null;
  var ov = document.createElement('div');
  ov.id = 'mc-overlay';
  ov.innerHTML =
      '<div id="mc-box" role="dialog" aria-modal="true" aria-labelledby="mc-titre">'
    +   '<div class="mc-head">'
    +     '<div class="mc-head-ic"><i class="fas fa-wallet"></i></div>'
    +     '<div><h2 id="mc-titre">Moyens de paiement</h2><p>Vos cartes enregistrées pour vos réservations</p></div>'
    +     '<button class="mc-x" onclick="ccFermer()" aria-label="Fermer"><i class="fas fa-times"></i></button>'
    +   '</div>'
    +   '<div class="mc-body">'
    +     '<div class="mc-sec">Cartes enregistrées</div>'
    +     '<div id="mc-list" style="display:flex;flex-direction:column;gap:10px"><div class="mc-skel"></div><div class="mc-skel" style="opacity:.6"></div></div>'
    +     '<div id="mc-add-zone"></div>'
    +     '<button id="mc-add-btn" class="mc-btn mc-btn-p" style="margin-top:16px" onclick="ccShowAddForm()"><i class="fas fa-plus"></i> Ajouter une carte</button>'
    +     '<div class="mc-trust">'
    +       '<span><i class="fas fa-lock"></i> Paiement sécurisé par <b>stripe</b></span>'
    +       '<span><i class="fas fa-shield-alt"></i> Données chiffrées (PCI-DSS)</span>'
    +     '</div>'
    +     '<p style="text-align:center;font-size:11px;color:var(--muted);margin:8px 0 0;line-height:1.5">MOBILEA ne stocke jamais votre numéro de carte. Votre banque peut vous demander une validation (3D Secure).</p>'
    +   '</div>'
    + '</div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function(e){ if(e.target===ov) ccFermer(); });
  ccLoadCards();
};

window.ccFermer = function(){
  try { if(_ccCardEl){ _ccCardEl.destroy(); } } catch(e){}
  _ccCardEl = null;
  var ov = document.getElementById('mc-overlay'); if(ov) ov.remove();
};

window.ccLoadCards = async function(){
  var box = document.getElementById('mc-list'); if(!box) return;
  try {
    var d = await _ccApi('list');
    _ccCartes = d.cards || [];
    if(!_ccCartes.length){
      box.innerHTML = '<div class="mc-empty"><i class="far fa-credit-card"></i>Aucune carte enregistrée<div style="font-size:12px;margin-top:4px">Ajoutez une carte pour réserver plus rapidement.</div></div>';
      return;
    }
    box.innerHTML = _ccCartes.map(function(c){
      var et = _ccExpEtat(c.exp);
      var tag = et===2 ? '<span class="mc-tag" style="background:var(--red-dim);color:var(--red)">Expirée</span>'
              : et===1 ? '<span class="mc-tag" style="background:var(--orange-dim);color:var(--orange)">Expire bientôt</span>' : '';
      return '<div class="mc-item" id="mc-it-'+_ccE(c.id)+'">'
        +   _ccMarque(c.brand)
        +   '<div style="min-width:0"><div class="mc-num">•••• '+_ccE(c.last4)+tag+'</div>'
        +   '<div class="mc-sub">'+_ccNomMarque(c.brand)+(c.exp?' · Expire fin '+_ccE(c.exp):'')+'</div></div>'
        +   '<button class="mc-del" data-pm="'+_ccE(c.id)+'" onclick="ccDelete(this.dataset.pm, this)" title="Supprimer cette carte" aria-label="Supprimer cette carte"><i class="far fa-trash-alt"></i></button>'
        + '</div>';
    }).join('');
  } catch(e){
    box.innerHTML = '<div class="mc-err"><i class="fas fa-exclamation-circle" style="margin-top:2px"></i><div><b>Impossible d\'afficher vos cartes.</b><br>'+_ccE(e.message||'Erreur de chargement')+'<div style="margin-top:8px"><a href="#" onclick="ccLoadCards();return false" style="color:inherit;font-weight:700">Réessayer</a></div></div></div>';
  }
};

window.ccShowAddForm = async function(){
  var zone = document.getElementById('mc-add-zone');
  var addBtn = document.getElementById('mc-add-btn');
  if(!zone) return;
  var pk = _ccPkServeur || _ccPkDefaut || window.MOBILEA_STRIPE_PK;
  if(typeof Stripe === 'undefined' || !pk){
    showToast('Paiement indisponible pour le moment (Stripe non chargé)', true); return;
  }
  if(addBtn) addBtn.style.display = 'none';
  zone.innerHTML =
      '<div class="mc-form">'
    +   '<label class="mc-lbl">Informations de la carte</label>'
    +   '<div class="mc-field" id="mc-field"><div id="mc-card-element"></div></div>'
    +   '<div id="mc-card-err" class="mc-ferr" role="alert"></div>'
    +   '<div class="mc-row">'
    +     '<button class="mc-btn mc-btn-s" onclick="ccCancelAdd()">Annuler</button>'
    +     '<button id="mc-save-btn" class="mc-btn mc-btn-p" onclick="ccSaveCard()"><i class="fas fa-lock" style="font-size:13px"></i> Enregistrer la carte</button>'
    +   '</div>'
    + '</div>';
  try {
    if(!_ccStripe || _ccStripePk !== pk){ _ccStripe = Stripe(pk); _ccStripePk = pk; }
    var elements = _ccStripe.elements({ locale:'fr' });
    _ccCardEl = elements.create('card', {
      style:{ base:{ fontSize:'16px', color:'#111111', fontFamily:'Inter, system-ui, -apple-system, sans-serif', fontWeight:'500', '::placeholder':{ color:'#9aa0a6' }, iconColor:'#b8860b' }, invalid:{ color:'#c0392b', iconColor:'#c0392b' } },
      hidePostalCode:true
    });
    _ccCardEl.mount('#mc-card-element');
    var f = document.getElementById('mc-field');
    _ccCardEl.on('focus', function(){ if(f) f.classList.add('mc-focus'); });
    _ccCardEl.on('blur',  function(){ if(f) f.classList.remove('mc-focus'); });
    _ccCardEl.on('change', function(e){
      var el=document.getElementById('mc-card-err'); if(el) el.textContent = e.error ? e.error.message : '';
      if(f) f.classList.toggle('mc-bad', !!e.error);
    });
    setTimeout(function(){ try { _ccCardEl && _ccCardEl.focus(); } catch(e){} }, 300);
  } catch(e){ showToast('Erreur Stripe : '+(e.message||e), true); ccCancelAdd(); }
};

window.ccCancelAdd = function(){
  try { if(_ccCardEl){ _ccCardEl.destroy(); } } catch(e){}
  _ccCardEl = null;
  var zone = document.getElementById('mc-add-zone'); if(zone) zone.innerHTML='';
  var addBtn = document.getElementById('mc-add-btn'); if(addBtn) addBtn.style.display='';
};

function _ccBtnEtat(btn, charge){
  if(!btn) return;
  btn.disabled = !!charge;
  btn.innerHTML = charge ? '<span class="mc-spin"></span> Vérification…' : '<i class="fas fa-lock" style="font-size:13px"></i> Enregistrer la carte';
}

window.ccSaveCard = async function(){
  var btn = document.getElementById('mc-save-btn');
  var errEl = document.getElementById('mc-card-err');
  if(!_ccStripe || !_ccCardEl){ return; }
  if(errEl) errEl.textContent = '';
  _ccBtnEtat(btn, true);
  try {
    var si = await _ccApi('setup-intent');
    // La clé publique du Worker a changé (ou vient d'arriver) : on recrée le
    // champ carte avec la bonne clé, sinon Stripe ne trouve pas la demande.
    if(_ccPkServeur && _ccPkServeur !== _ccStripePk){
      _ccBtnEtat(btn, false);
      await ccShowAddForm();
      var e2 = document.getElementById('mc-card-err'); if(e2) e2.textContent = 'Merci de saisir à nouveau votre carte.';
      return;
    }
    var res = await _ccStripe.confirmCardSetup(si.clientSecret, { payment_method:{ card:_ccCardEl } });
    if(res.error){
      var msg = res.error.message || 'Carte refusée';
      if(/no such setupintent/i.test(msg) || res.error.code === 'resource_missing'){
        msg = 'Le service de paiement est en cours de configuration. Réessayez plus tard ou contactez MOBILEA (code C3).';
        try { console.warn('[Mes cartes] C3 : la clé publique Stripe (pk_…) n\'est pas du même compte/mode que STRIPE_SECRET_KEY du worker mobilea-cards. Ajoutez STRIPE_PUBLISHABLE_KEY dans ce worker.'); } catch(e){}
      }
      if(errEl) errEl.textContent = msg;
      _ccBtnEtat(btn, false); return;
    }
    showToast('✅ Carte enregistrée');
    ccCancelAdd();
    ccLoadCards();
  } catch(e){
    if(errEl) errEl.textContent = e.message || 'Erreur';
    _ccBtnEtat(btn, false);
  }
};

// Suppression avec confirmation dans la ligne (pas de fenêtre système)
window.ccDelete = async function(pmId, btn){
  if(btn && !btn.classList.contains('mc-conf')){
    document.querySelectorAll('.mc-del.mc-conf').forEach(function(b){ b.classList.remove('mc-conf'); b.innerHTML='<i class="far fa-trash-alt"></i>'; });
    btn.classList.add('mc-conf'); btn.innerHTML = 'Confirmer';
    clearTimeout(btn._t); btn._t = setTimeout(function(){ btn.classList.remove('mc-conf'); btn.innerHTML='<i class="far fa-trash-alt"></i>'; }, 4000);
    return;
  }
  if(btn){ clearTimeout(btn._t); btn.disabled = true; btn.innerHTML = '…'; }
  try { await _ccApi('delete', { paymentMethodId: pmId }); showToast('Carte supprimée'); ccLoadCards(); }
  catch(e){ showToast(e.message || 'Erreur', true); if(btn){ btn.disabled=false; btn.classList.remove('mc-conf'); btn.innerHTML='<i class="far fa-trash-alt"></i>'; } }
};

// ─── bloc d'origine : lignes 18179 à 18196 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════════════════════════════════════
//  ENRICHISSEMENTS APP CLIENT PARTICULIER
//  #1 réserver pour autrui · #2 trajets récurrents · #3 arrêts ·
//  #4 note chauffeur · #5 code promo + parrainage · #6 profil modifiable
// ══════════════════════════════════════════════════════════════════════════

// Message « système » du client vers le support (pourboire, note, profil) :
// rangé dans SON fil de conversation pour que le dispatch le retrouve dans la
// Messagerie (et pas seulement via la notification push).
function _msgClientVersSupport(obj, texte){
  var key = String(SESSION.uid || SESSION.name || 'inconnu').replace(/[^a-zA-Z0-9_-]/g,'_');
  return Object.assign({}, obj, {
    conv: 'client_' + key, text: texte, from: SESSION.uid || SESSION.name,
    fromName: SESSION.name || SESSION.societe || 'Client', fromRole: SESSION.role,
    clientName: SESSION.societe || SESSION.name, at: new Date().toISOString(), read: false
  });
}

// c73 (31/12/2026) : le support du client d'un gérant est SON gérant. Le message est rangé dans leur conversation
// privée (le bureau MOBILEA ne la lit pas) et le gérant est prévenu. Pour les autres clients, rien ne change.
async function clPousserSupport(m) {
  if (SESSION && SESSION.isGClient) return (typeof window.gmClientEcrire === 'function') ? window.gmClientEcrire(m && m.text, m && m.type) : null;
  return fbPush('messages', m);
}
async function clNotifierSupport(titre, corps) {
  if (SESSION && SESSION.isGClient) return null;      // le gérant est prévenu par gmClientEcrire
  return sendPushNotification(titre, corps, null, null, { key:'role', value:'staff' });
}
window.clPousserSupport = clPousserSupport; window.clNotifierSupport = clNotifierSupport;

// ─── bloc d'origine : lignes 18197 à 18201 de app.js (version du 14/12/2026, 14 modules) ───
// ── #1 Réserver pour quelqu'un d'autre ───────────────────────────────────
window.cbToggleOther = function(show){
  var z = document.getElementById('cb-other-fields'); if(z) z.style.display = show ? 'block' : 'none';
};

// ─── bloc d'origine : lignes 18226 à 18270 de app.js (version du 14/12/2026, 14 modules) ───
// ── #4 Note + avis du chauffeur ───────────────────────────────────────────
function clRatingsStore(){ try { return JSON.parse(localStorage.getItem('mobilea_ratings')||'{}'); } catch(e){ return {}; } }
window.clHasRated = function(id){ return clRatingsStore()[id] != null; };
window.clRatingOf = function(id){ var r=clRatingsStore()[id]; return r ? (r.note||r) : ''; };
window.clNoterChauffeur = function(id){
  var c = (D.courses||[]).find(function(x){return x._id===id;}) || {};
  var old=document.getElementById('cl-note-ov'); if(old) old.remove();
  var ov=document.createElement('div');
  ov.id='cl-note-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:18px';
  ov.innerHTML =
      '<div style="background:var(--card);width:100%;max-width:420px;border-radius:16px;padding:22px;text-align:center">'
    +   '<div style="font-family:Inter,sans-serif;font-size:18px;font-weight:800;color:var(--white);margin-bottom:4px">⭐ Noter votre chauffeur</div>'
    +   '<div style="font-size:13px;color:var(--muted);margin-bottom:16px">'+(c.chauffeur?E(c.chauffeur):'Course')+(c.ref?' · '+E(c.ref):'')+'</div>'
    +   '<div id="cl-stars" style="display:flex;justify-content:center;gap:8px;margin-bottom:16px">'
    +     [1,2,3,4,5].map(function(n){ return '<span data-n="'+n+'" onclick="clSetStars('+n+')" style="font-size:34px;cursor:pointer;filter:grayscale(1);opacity:.5">⭐</span>'; }).join('')
    +   '</div>'
    +   '<input type="hidden" id="cl-note-val" value="0">'
    +   '<textarea id="cl-note-comment" rows="3" maxlength="300" placeholder="Un commentaire (optionnel)" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-size:13px;outline:none;resize:none;margin-bottom:14px;box-sizing:border-box"></textarea>'
    +   '<div style="display:flex;gap:8px">'
    +     '<button onclick="document.getElementById(\'cl-note-ov\').remove()" style="flex:1;background:var(--card2);border:1px solid var(--border2);border-radius:10px;padding:12px;color:var(--white);font-weight:700;cursor:pointer">Annuler</button>'
    +     '<button onclick="clNoterValider(\''+id+'\')" style="flex:2;background:var(--gold);border:none;border-radius:10px;padding:12px;color:#111;font-weight:800;cursor:pointer">Envoyer</button>'
    +   '</div>'
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
};
window.clSetStars = function(n){
  document.getElementById('cl-note-val').value = n;
  var stars = document.querySelectorAll('#cl-stars span');
  stars.forEach(function(s){ var v=parseInt(s.dataset.n); s.style.filter = v<=n?'none':'grayscale(1)'; s.style.opacity = v<=n?'1':'.5'; });
};
window.clNoterValider = async function(id){
  var note = parseInt(document.getElementById('cl-note-val').value)||0;
  if(note<1){ showToast('Sélectionnez une note', true); return; }
  var comment = (document.getElementById('cl-note-comment').value||'').trim();
  var c = (D.courses||[]).find(function(x){return x._id===id;}) || {};
  var ov=document.getElementById('cl-note-ov'); if(ov) ov.remove();
  try { var r=clRatingsStore(); r[id]={note:note,comment:comment,at:new Date().toISOString()}; localStorage.setItem('mobilea_ratings', JSON.stringify(r)); } catch(e){}
  try { await clPousserSupport(_msgClientVersSupport({ type:'note_chauffeur', courseId:id, ref:c.ref||'', client:SESSION.name, chauffeur:c.chauffeur||'', note:note, commentaire:comment, to:'staff', createdAt:new Date().toISOString(), lu:false }, '⭐ Note '+note+'/5 pour '+(c.chauffeur||'le chauffeur')+(comment?' — « '+comment+' »':''))); } catch(e){}
  try { await clNotifierSupport('⭐ Avis client', (SESSION.name||'Client')+' note '+(c.chauffeur||'le chauffeur')+' : '+note+'/5'+(comment?' — '+comment:'')); } catch(e){}
  showToast('⭐ Merci pour votre note !');
  try { renderClientPortal(); } catch(e){}
};

// ─── bloc d'origine : lignes 18271 à 18277 de app.js (version du 14/12/2026, 14 modules) ───
// ── #5 Code promo / parrainage ────────────────────────────────────────────
window.clReferralCode = function(){
  try { if (typeof parrMonCode === 'function') { if (!parrActif()) return ''; try { parrDemarrer(); } catch(e){} return parrMonCode(); } } catch(e){}   // c58 : code enregistré, unique ; c59 : rien si désactivé
  var seed = (SESSION.clientUser || SESSION.name || SESSION.email || 'MOBILEA')+'';
  var h=0; for(var i=0;i<seed.length;i++){ h=((h<<5)-h+seed.charCodeAt(i))|0; }
  return 'MOB-' + Math.abs(h).toString(36).toUpperCase().slice(0,6);
};

// ─── bloc d'origine : lignes 18345 à 18526 de app.js (version du 14/12/2026, 14 modules) ───
// ── Suppression du compte client (exigence App Store 5.1.1(v)) ──────────
// Particulier : suppression immédiate (profil + cartes enregistrées + compte
// de connexion). Les courses/factures passées sont conservées pour les
// obligations comptables légales. Partenaire (compte créé par MOBILEA) :
// demande transmise à l'équipe.
// c45 (21/12/2026) : un client de Black Limousine (inscription libre dans l'app) supprime vraiment son compte,
// par le service des comptes. Sa fiche client et ses transferts restent chez Black Limousine.
function clSupprBL(){
  try { return !!(SESSION && SESSION.role==='client' && SESSION.isGClient && typeof estMarqueBL==='function' && estMarqueBL() && typeof socEstBL==='function' && socEstBL(SESSION.socNom)); }
  catch(e){ return false; }
}
window.clSupprBL = clSupprBL;

window.clOuvrirSuppressionCompte = function(){
  var old=document.getElementById('cl-del-ov'); if(old) old.remove();
  var estBLc = clSupprBL();
  var estPart = !!(SESSION && SESSION.isPartenaire) && !estBLc;
  var ov=document.createElement('div');
  ov.id='cl-del-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML =
      '<div style="background:var(--card);width:100%;max-width:440px;border-radius:16px;padding:20px;border:1px solid rgba(229,115,115,.4)">'
    +   '<h2 style="font-size:17px;font-weight:800;color:#e57373;margin:0 0 10px">🗑️ Supprimer mon compte</h2>'
    + (estPart
      ? '<p style="color:var(--muted);font-size:13px;line-height:1.5;margin:0 0 16px">Votre compte entreprise est géré par ' + _nomCli() + '. Votre demande de suppression sera transmise à notre équipe, qui la traitera et vous confirmera par email.</p>'
        + '<button id="cl-del-go" onclick="clConfirmerSuppressionCompte()" style="width:100%;background:#e57373;border:none;border-radius:12px;padding:13px;color:#111;font-weight:800;cursor:pointer;margin-bottom:8px">Envoyer la demande de suppression</button>'
      : (estBLc
        ? '<p style="color:var(--muted);font-size:13px;line-height:1.5;margin:0 0 12px">Cette action est <b style="color:var(--white)">définitive</b> : votre compte et votre accès à l\'espace client Black Limousine seront supprimés. L\'historique de vos transferts est conservé par Black Limousine uniquement pour ses obligations comptables légales.</p>'
        : '<p style="color:var(--muted);font-size:13px;line-height:1.5;margin:0 0 12px">Cette action est <b style="color:var(--white)">définitive</b> : votre profil, vos cartes enregistrées et votre accès seront supprimés. Les factures de vos courses passées sont conservées uniquement pour nos obligations comptables légales.</p>')
        + '<div class="fld"><label>Confirmez avec votre mot de passe</label><input type="password" id="cl-del-pass" autocomplete="current-password" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-size:14px;outline:none;box-sizing:border-box"></div>'
        + '<div id="cl-del-err" style="color:#e57373;font-size:12px;min-height:16px;margin:6px 0 10px"></div>'
        + '<button id="cl-del-go" onclick="clConfirmerSuppressionCompte()" style="width:100%;background:#e57373;border:none;border-radius:12px;padding:13px;color:#111;font-weight:800;cursor:pointer;margin-bottom:8px">Supprimer définitivement</button>')
    +   '<button onclick="document.getElementById(\'cl-del-ov\').remove()" style="width:100%;background:transparent;border:1px solid var(--border2);border-radius:12px;padding:12px;color:var(--white);cursor:pointer">Annuler</button>'
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
};

window.clConfirmerSuppressionCompte = async function(){
  var btn=document.getElementById('cl-del-go');
  var errEl=document.getElementById('cl-del-err');
  var setErr=function(t){ if(errEl) errEl.textContent=t; else showToast(t); };
  if(!SESSION || SESSION.role!=='client') return;
  var estBLc = clSupprBL();
  // Partenaire : simple demande à l'équipe (sauf client Black Limousine : vraie suppression, c45)
  if(SESSION.isPartenaire && !estBLc){
    if(btn){ btn.disabled=true; btn.textContent='Envoi…'; }
    try { await clPousserSupport(_msgClientVersSupport({ type:'suppression_compte', client:SESSION.name, clientUser:SESSION.clientUser||'', email:SESSION.email||'', to:'staff', createdAt:new Date().toISOString(), lu:false }, '🗑️ Demande de suppression du compte entreprise ('+(SESSION.societe||SESSION.name||'')+' — '+(SESSION.email||'')+')')); } catch(e){}
    try { await clNotifierSupport('🗑️ Demande de suppression de compte', (SESSION.societe||SESSION.name||'Partenaire')+' demande la suppression de son compte'); } catch(e){}
    var o=document.getElementById('cl-del-ov'); if(o) o.remove();
    showToast('✓ Demande envoyée — notre équipe vous confirmera la suppression par email');
    return;
  }
  var pass=(document.getElementById('cl-del-pass')||{}).value||'';
  if(!pass){ setErr('Saisissez votre mot de passe'); return; }
  var user = window.fbAuth && window.fbAuth.currentUser;
  if(!user){ setErr('Session expirée : reconnectez-vous puis réessayez.'); return; }
  var uid = user.uid;
  // Bloquer s'il reste une course en cours / à venir (sinon le chauffeur
  // viendrait chercher un client sans compte).
  var actifs=['nouvelle','en_attente','attribuee','acceptee','en_route','sur_place','onboard','offre_en_cours'];
  var enCours=(D.courses||[]).filter(function(c){ return (c.createdByUid===uid || (SESSION.clientUser && c.clientUser===SESSION.clientUser) || (estBLc && SESSION.gcle && c.gClient===SESSION.gcle)) && actifs.indexOf(c.statut)>=0; });
  if(enCours.length){ setErr(estBLc ? 'Vous avez '+enCours.length+' transfert(s) en cours ou à venir. Contactez Black Limousine pour les annuler avant de supprimer votre compte.' : 'Vous avez '+enCours.length+' course(s) en cours ou à venir. Annulez-les (ou attendez la fin) avant de supprimer votre compte.'); return; }
  if(btn){ btn.disabled=true; btn.textContent='Suppression…'; }
  try {
    // 1) Ré-authentification (Firebase l'exige pour supprimer un compte)
    var cred = firebase.auth.EmailAuthProvider.credential(user.email || SESSION.email, pass);
    await user.reauthenticateWithCredential(cred);
  } catch(e){
    if(btn){ btn.disabled=false; btn.textContent='Supprimer définitivement'; }
    setErr((e && (e.code==='auth/wrong-password'||e.code==='auth/invalid-credential')) ? 'Mot de passe incorrect' : ('Vérification impossible : '+((e&&e.message)||e)));
    return;
  }
  // Client Black Limousine : le service des comptes retire l'accès et supprime le compte de connexion.
  if(estBLc){
    var rep=null;
    try {
      var jt = await user.getIdToken(true);
      var r = await fetch(CHAUFFEUR_AUTH_URL, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ action:'suppression_marque', marque:'blacklimousine', idToken: jt }) });
      rep = await r.json().catch(function(){ return null; });
      if(!r.ok || !rep || rep.ok!==true) throw new Error((rep && rep.error) || ('http_'+r.status));
    } catch(e){
      if(btn){ btn.disabled=false; btn.textContent='Supprimer définitivement'; }
      var code=String((e && e.message) || e || '');
      setErr(code==='courses_en_cours' ? 'Vous avez un transfert en cours ou à venir. Contactez Black Limousine pour l\'annuler avant de supprimer votre compte.'
        : code==='trop_de_demandes' ? 'Trop de tentatives. Réessayez dans une heure.'
        : 'Suppression impossible pour le moment. Réessayez ou écrivez à contact@black-limousine.com.');
      return;
    }
    try { ['mobilea_client_profil','mobilea_recurrences', clFavKey()].forEach(function(k){ localStorage.removeItem(k); }); } catch(e){}
    try { if(typeof window.mobileaUnlinkPush==='function') window.mobileaUnlinkPush(); } catch(e){}
    try { if(window.OneSignalDeferred) OneSignalDeferred.push(async function(OS){ try { await OS.logout(); } catch(e){} }); } catch(e){}
    if(!rep.authSupprime){ try { await user.delete(); } catch(e){} }
    clFinSuppression();
    return;
  }
  // 2) Cartes enregistrées chez Stripe (au mieux)
  try {
    var lst = await _ccApi('list');
    for(var i=0;i<((lst&&lst.cards)||[]).length;i++){ try { await _ccApi('delete', { paymentMethodId: lst.cards[i].id }); } catch(e){} }
  } catch(e){}
  // 3) Profil client (toutes les fiches liées à cet UID)
  try {
    var comptes = await fbQueryEq('client_accounts', 'uid', uid) || [];
    var mines = comptes.filter(function(a){ return a && a.uid===uid && a.type==='particulier'; });
    if(SESSION.profileId && !mines.some(function(a){return a._id===SESSION.profileId;})) mines.push({ _id: SESSION.profileId });
    for(var j=0;j<mines.length;j++){ await fbDelete('client_accounts', mines[j]._id); }
  } catch(e){}
  // 4) Prévenir l'équipe (traçabilité)
  try { await clPousserSupport(_msgClientVersSupport({ type:'suppression_compte', client:SESSION.name, clientUser:SESSION.clientUser||'', email:SESSION.email||'', to:'staff', createdAt:new Date().toISOString(), lu:false }, '🗑️ Le client '+(SESSION.name||'')+' ('+(SESSION.email||'')+') a supprimé son compte.')); } catch(e){}
  // 5) Données locales + désabonnement des notifications
  try { ['mobilea_client_profil','mobilea_recurrences', clFavKey()].forEach(function(k){ localStorage.removeItem(k); }); } catch(e){}
  try { if(typeof window.mobileaUnlinkPush==='function') window.mobileaUnlinkPush(); } catch(e){}
  try { if(window.OneSignalDeferred) OneSignalDeferred.push(async function(OS){ try { await OS.logout(); } catch(e){} }); } catch(e){}
  // 6) Compte de connexion Firebase (en dernier)
  try { await user.delete(); }
  catch(e){
    if(btn){ btn.disabled=false; btn.textContent='Supprimer définitivement'; }
    setErr('Suppression du compte de connexion impossible : '+((e&&e.message)||e)+' — contactez ' + _nomCli() + '.');
    return;
  }
  clFinSuppression();
};

function clFinSuppression(){
  try { localStorage.removeItem(ADMIN_KEY); } catch(e){}
  viderCacheOffline();
  try { stopCoursesListener(); } catch(e){}
  try { stopMessagesListener(); } catch(e){}
  SESSION = { role:null, name:null, uid:null };
  window.SESSION = SESSION;
  ['cl-del-ov','cp-profil-ov'].forEach(function(id){ var x=document.getElementById(id); if(x) x.remove(); });
  document.getElementById('app').style.display='none';
  document.getElementById('login').style.display='flex';
  showToast('✓ Votre compte a été supprimé');
};

window.clPartagerParrainage = async function(){
  var code = clReferralCode(); if (!code) return;
  var txt = 'Réservez vos trajets avec ' + _nomCli() + ' : avec mon code de parrainage '+code+', vous avez 10 % sur votre premier transfert 🚗';
  try {
    if(navigator.share){ await navigator.share({ title:_nomCli(), text:txt }); return; }
  } catch(e){}
  try { await navigator.clipboard.writeText(txt); showToast('Code copié : '+code); }
  catch(e){ showToast('Votre code : '+code); }
};

// Trajets récurrents (modèles stockés localement + rebooking 1 clic)
window.clRecRender = function(){
  var box=document.getElementById('cpf-rec-list'); if(!box) return;
  var list=clRecStore();
  if(!list.length){ box.innerHTML='<div style="color:var(--muted);font-size:13px;text-align:center;padding:10px">Aucun trajet récurrent. Ajoutez votre trajet habituel (ex. domicile → bureau).</div>'; return; }
  var J=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  box.innerHTML = list.map(function(r,i){
    return '<div style="background:var(--card2);border:1px solid var(--border2);border-radius:12px;padding:12px">'
      + '<div style="color:var(--white);font-weight:700;font-size:13px;margin-bottom:4px">'+E(r.dep||'')+' → '+E(r.arr||'')+'</div>'
      + '<div style="color:var(--muted);font-size:12px;margin-bottom:10px">'+ (r.jour!=null?J[r.jour]:'') +' · '+(r.heure||'')+' · '+(r.veh||'berline')+'</div>'
      + '<div style="display:flex;gap:6px">'
      +   '<button onclick="clRecBook('+i+')" style="flex:2;background:var(--gold);border:none;border-radius:9px;padding:9px;color:#111;font-weight:800;font-size:12px;cursor:pointer">Réserver</button>'
      +   '<button onclick="clRecDel('+i+')" style="flex:1;background:transparent;border:1px solid var(--border2);border-radius:9px;padding:9px;color:#e57373;font-size:12px;cursor:pointer">Supprimer</button>'
      + '</div></div>';
  }).join('');
};
window.clRecAdd = function(){
  var old=document.getElementById('cl-rec-form-ov'); if(old) old.remove();
  var ov=document.createElement('div');
  ov.id='cl-rec-form-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:18px';
  var J=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  ov.innerHTML =
      '<div style="background:var(--card);width:100%;max-width:420px;border-radius:16px;padding:20px">'
    +   '<div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800;color:var(--white);margin-bottom:14px">🔁 Nouveau trajet récurrent</div>'
    +   '<div class="fld"><label>Départ</label><input type="text" id="clrec-dep" maxlength="200" placeholder="Ex. Domicile" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none;box-sizing:border-box"></div>'
    +   '<div class="fld"><label>Arrivée</label><input type="text" id="clrec-arr" maxlength="200" placeholder="Ex. Bureau" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none;box-sizing:border-box"></div>'
    +   '<div class="fg2" style="gap:10px">'
    +     '<div class="fld" style="margin:0"><label>Jour</label><select id="clrec-jour" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none">'+J.map(function(j,n){return '<option value="'+n+'">'+j+'</option>';}).join('')+'</select></div>'
    +     '<div class="fld" style="margin:0"><label>Heure</label><input type="time" id="clrec-heure" value="08:00" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none;box-sizing:border-box"></div>'
    +   '</div>'
    +   '<div class="fld"><label>Véhicule</label><select id="clrec-veh" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none"><option value="berline">Berline</option><option value="eco">Éco</option><option value="van">Van</option><option value="sprinter">Sprinter</option></select></div>'
    +   '<div style="display:flex;gap:8px;margin-top:6px">'
    +     '<button onclick="document.getElementById(\'cl-rec-form-ov\').remove()" style="flex:1;background:var(--card2);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-weight:700;cursor:pointer">Annuler</button>'
    +     '<button onclick="clRecSaveNew()" style="flex:2;background:var(--gold);border:none;border-radius:10px;padding:11px;color:#111;font-weight:800;cursor:pointer">Enregistrer</button>'
    +   '</div>'
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
  setTimeout(function(){ try { ['clrec-dep','clrec-arr'].forEach(function(id){ var el=document.getElementById(id); if(el&&!el.dataset.placesReady) attachPlaces(id); }); } catch(e){} }, 200);
};
window.clRecSaveNew = function(){
  var dep=(document.getElementById('clrec-dep').value||'').trim();
  var arr=(document.getElementById('clrec-arr').value||'').trim();
  if(!dep||!arr){ showToast('Départ et arrivée requis', true); return; }
  var r={ dep:dep, arr:arr, jour:parseInt(document.getElementById('clrec-jour').value)||0, heure:document.getElementById('clrec-heure').value||'08:00', veh:document.getElementById('clrec-veh').value||'berline' };
  var list=clRecStore(); list.push(r); clRecSave(list);
  var ov=document.getElementById('cl-rec-form-ov'); if(ov) ov.remove();
  clRecRender();
  showToast('🔁 Trajet récurrent enregistré');
};
window.clRecDel = function(i){ var a=clRecStore(); a.splice(i,1); clRecSave(a); clRecRender(); };
window.clRecBook = function(i){
  var r=clRecStore()[i]; if(!r) return;
  var ov=document.getElementById('cp-profil-ov'); if(ov) ov.remove();
  openClientBooking();
  setTimeout(function(){
    var dep=document.getElementById('cb-dep'), arr=document.getElementById('cb-arr');
    if(dep) dep.value=r.dep; if(arr) arr.value=r.arr;
    // Prochaine occurrence du jour choisi à l'heure choisie
    try {
      var now=new Date(); var target=new Date(now);
      var cur=(now.getDay()+6)%7; // 0=Lun
      var add=((r.jour - cur)+7)%7; if(add===0) add=7;
      target.setDate(now.getDate()+add);
      var hm=(r.heure||'08:00').split(':'); target.setHours(parseInt(hm[0])||8, parseInt(hm[1])||0, 0, 0);
      target.setMinutes(target.getMinutes()-target.getTimezoneOffset());
      var dtEl=document.getElementById('cb-dt'); if(dtEl) dtEl.value=target.toISOString().slice(0,16);
    } catch(e){}
    try { if(r.veh) cbSelectVeh(r.veh); else cbEstimatePrix(); } catch(e){}
    showToast('Trajet pré-rempli — vérifiez puis envoyez');
  }, 450);
};

// ─── bloc d'origine : lignes 18527 à 18603 de app.js (version du 14/12/2026, 14 modules) ───
// ── MODIFIER UNE RÉSERVATION CLIENT ──────────────────────────────────────
// 16/12/2026 (c17, demande de Mustafa) : quand le client change le VÉHICULE ou le TRAJET, le PRIX EST RECALCULÉ
// avec les mêmes tarifs qu'une nouvelle réservation (zones fixes, sinon tarif au km), montré avant
// l'enregistrement, puis enregistré. Avant, le véhicule changeait et le prix restait celui de l'ancien véhicule.
//  - Seuls la date, les passagers, le vol ou les notes changent : le prix n'est pas touché.
//  - Réservation déjà payée en ligne : le véhicule et le trajet ne se changent plus ici si le prix bouge (le
//    montant payé ne correspondrait plus) ; le client contacte MOBILEA. Le reste se modifie toujours.
//  - Code promo : la remise suit le nouveau prix.
//  - La part du chauffeur ne peut pas être écrite par un client (règle de la base) : elle ne bouge pas. Le
//    dispatch est prévenu et la fiche du transfert montre l'ancien et le nouveau prix (« Modifiée par le client »).
//  - Adresse changée : les coordonnées GPS de la course sont refaites (sinon la navigation du chauffeur partait
//    vers l'ancienne adresse).
const EB = { seq: 0, minuteur: null, vu: null };
const EB_NOMS = { eco:'Éco', berline:'Berline', van:'Van', sprinter:'Sprinter', classes:'Classe S', limousine:'Limousine', bus:'Bus', pmr:'Van PMR' };
function ebEur(p) {
  p = parseFloat(p) || 0;
  return p > 0 ? new Intl.NumberFormat('fr-FR', { style:'currency', currency:'EUR', minimumFractionDigits:0, maximumFractionDigits:2 }).format(p) : '—';
}
function ebNorm(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }
function ebCle(dep, arr, veh) { return ebNorm(dep) + '|' + ebNorm(arr) + '|' + veh; }
function ebPayee(c) {
  if (!c) return false;
  try { if (typeof stripeCoursePayee === 'function' && stripeCoursePayee(c)) return true; } catch (e) {}
  return c.statut === 'payee' || c.paye === true || c.payee === true || ['paye', 'payé', 'en_ligne'].indexOf(c.paiement_statut) >= 0;
}
// Distance par la route (km) : celle du trajet le plus COURT (17/12/2026) ; à défaut, Distance Matrix de Google ; à
// défaut, estimation (vol d'oiseau × 1,3) — comme la fenêtre de réservation.
async function ebDistanceKm(dep, arr) {
  try { const c = (typeof cbItineraireCourt === 'function') ? await cbItineraireCourt(dep, arr) : null; if (c && c.km > 0) return c.km; } catch (e) {}
  return ebDistanceKmRapide(dep, arr);
}
function ebDistanceKmRapide(dep, arr) {
  return new Promise(function (ok) {
    let fini = false;
    const rendre = function (km) { if (!fini) { fini = true; ok(km > 0 ? km : 0); } };
    const secours = async function () {
      try {
        const cs = await Promise.all([geocodeAddress(dep), geocodeAddress(arr)]);
        const c1 = cs[0], c2 = cs[1];
        if (!c1 || !c2) { rendre(0); return; }
        const R = 6371, rad = function (x) { return x * Math.PI / 180; };
        const dLat = rad(c2.lat - c1.lat), dLng = rad(c2.lng - c1.lng);
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(c1.lat)) * Math.cos(rad(c2.lat)) * Math.sin(dLng / 2) ** 2;
        rendre(Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1.3));
      } catch (e) { rendre(0); }
    };
    try {
      const pret = (typeof google !== 'undefined') && google.maps && typeof google.maps.DistanceMatrixService === 'function';
      if (!pret) { secours(); return; }
      setTimeout(function () { if (!fini) secours(); }, 6000);        // Google muet : on n'attend pas indéfiniment
      new google.maps.DistanceMatrixService().getDistanceMatrix({
        origins: [dep], destinations: [arr], travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.METRIC, language: 'fr'
      }, function (res, status) {
        try {
          const el = (status === 'OK' && res && res.rows && res.rows[0]) ? res.rows[0].elements[0] : null;
          if (el && el.status === 'OK') { rendre(el.distance.value / 1000); return; }
        } catch (e) {}
        secours();
      });
    } catch (e) { secours(); }
  });
}
// Prix de la réservation telle qu'elle est saisie dans la fenêtre. Renvoie
// { change, ok, raison, avant, brut, remise, prix, zone, km, nuit, heure } — change:false = rien de ce qui fait le prix
// n'a changé ; raison (si ok:false) : 'gamme' = véhicule non proposé à ce compte, 'tarif' = pas de prix pour ce
// véhicule sur ce trajet, 'distance' = trajet hors zone dont la distance n'a pas pu être calculée (adresse introuvable).
// « quand » = la date saisie dans la fenêtre. 17/12/2026 : la majoration nuit / week-end du tarif au km suit l'heure
// DE LA COURSE ; si seule la date change et fait passer la course de jour à nuit / week-end (ou l'inverse), un tarif
// au km est recalculé (nuit:true = majoration comprise ; heure:true = seule la date a changé).
async function ebCalculer(c, dep, arr, veh, quand) {
  const avant = parseFloat(c.prix) || 0;
  const d0 = new Date(c.datetime || ''), d1 = quand ? new Date(quand) : d0;
  const nuitAvant = cbNuitWe(d0), nuit = cbNuitWe(isNaN(d1) ? d0 : d1);
  const memeTrajet = ebNorm(dep) === ebNorm(c.depart) && ebNorm(arr) === ebNorm(c.arrivee) && veh === (c.vehicule || 'berline');
  const inchange = { change: false, ok: true, avant: avant, prix: avant, brut: avant, remise: 0, zone: '', km: 0 };
  if (memeTrajet && nuit === nuitAvant) return inchange;
  const rien = { change: true, ok: false, raison: 'gamme', avant: avant, prix: 0, brut: 0, remise: 0, zone: '', km: 0 };
  // Seulement les gammes de la fenêtre de réservation, et seulement celles proposées à ce compte.
  if (CB_GAMMES.indexOf(veh) < 0) return rien;
  if (CB_GAMMES_OPTION.indexOf(veh) >= 0 && !cbGammeAutorisee(veh)) return rien;
  const tz = await Promise.all([getZones(), getHorsZone()]);
  const zones = tz[0], hz = tz[1];
  let brut = 0, zone = '', km = 0, raison = 'tarif';
  // 1) Tarif de la société (compte rattaché à une société), comme à la réservation.
  const soc = (SESSION && SESSION.societe && String(SESSION.societe).trim()) ? SESSION.societe : '';
  if (soc && typeof computeClientPriceForBooking === 'function') {
    try { brut = parseFloat(await computeClientPriceForBooking(soc, veh, dep, arr)) || 0; } catch (e) { brut = 0; }
    if (brut) zone = 'Tarif société';
  }
  if (brut && memeTrajet) return inchange;           // seule la date a changé : le tarif de la société ne dépend pas de l'heure
  // 2) Zone fixe, sinon tarif au km.
  if (!brut) {
    const m = matchZone(zones, dep, arr);
    if (m) {
      if (memeTrajet) return inchange;               // seule la date a changé : un prix de zone fixe ne dépend pas de l'heure
      brut = parseFloat(m.zone[veh]) || 0; zone = m.zone.nom || '';
    }
    else {
      km = await ebDistanceKm(dep, arr);
      if (!(km > 0)) { if (memeTrajet) return inchange; raison = 'distance'; }     // date seule + distance introuvable : on ne bloque pas
      if (km > 0) {
        // Majoration nuit / week-end d'après l'heure de la course ; minimum du partenaire s'il en a un (17/12/2026).
        brut = parseFloat(calcPrixVeh(veh, zones, cbHorsZonePour(hz, soc, veh), dep, arr, km, nuit).prix) || 0;
      }
    }
  }
  // Prix minimum de la gamme (19/12/2026) : compte d'une société → minimum du partenaire ; client particulier →
  // minimum général des particuliers. Vaut pour la grille, la zone fixe et le tarif au km.
  if (brut > 0 && typeof cbPlancher === 'function') {
    try { brut = cbPlancher(brut, soc ? cbMinPartenaire(soc, veh) : cbMinParticulier(hz, veh)); } catch (e) {}
  }
  // 3) Code promo de la réservation : la remise suit le nouveau prix (code toujours valable), sinon la remise
  //    déjà accordée est conservée telle quelle.
  let remise = 0;
  if (brut > 0 && (parseFloat(c.remisePromo) || 0) > 0) {
    remise = parseFloat(c.remisePromo) || 0;
    try {
      const p = c.codePromo ? await promoVerifier(c.codePromo) : null;
      if (p && p.actif !== false && (parseFloat(p.valeur) || 0) > 0) remise = (p.type === 'pct') ? brut * (parseFloat(p.valeur) / 100) : parseFloat(p.valeur);
    } catch (e) {}
    remise = Math.round(Math.max(0, Math.min(remise, brut)));
  }
  return { change: true, ok: brut > 0, raison: (brut > 0 ? '' : raison), avant: avant, brut: brut, remise: remise, prix: Math.max(0, brut - remise), zone: zone, km: km, nuit: (km > 0 && brut > 0 && nuit), heure: memeTrajet };
}
function ebRefus(r) {
  if (r && r.raison === 'distance') return gphT('Le prix n\'a pas pu être calculé pour ce trajet. Vérifiez l\'adresse ou contactez ' + _nomCli() + '.', 'The price could not be calculated for this trip. Check the address or contact ' + _nomCli() + '.');
  return gphT('Ce véhicule n\'est pas proposé pour ce trajet. Choisissez un autre véhicule ou contactez ' + _nomCli() + '.', 'This vehicle is not available for this trip. Choose another vehicle or contact ' + _nomCli() + '.');
}
// Encadré « Prix de la réservation » de la fenêtre. Renvoie l'état affiché.
function ebMontrer(c, r, dep, arr, veh) {
  const box = document.getElementById('edit-prix-box'), val = document.getElementById('edit-prix-val'), inf = document.getElementById('edit-prix-info');
  if (!box || !val || !inf) return '';
  const ton = function (etat) {
    box.dataset.etat = etat; box.style.display = 'block';
    box.style.borderColor = etat === 'nouveau' ? 'var(--gold)' : ((etat === 'indispo' || etat === 'payee') ? '#ef4444' : 'var(--border2)');
    inf.style.color = (etat === 'indispo' || etat === 'payee') ? '#ef4444' : 'var(--muted)';
    return etat;
  };
  if (!r) { val.textContent = '…'; inf.textContent = gphT('Calcul du prix…', 'Calculating the price…'); return ton('calcul'); }
  if (!r.change) {
    EB.vu = null;
    if (!(r.avant > 0)) { box.style.display = 'none'; box.dataset.etat = 'sans'; return 'sans'; }
    val.textContent = ebEur(r.avant); inf.textContent = '';
    return ton('inchange');
  }
  if (!r.ok) {
    EB.vu = null; val.textContent = '—';
    inf.textContent = ebRefus(r);
    return ton('indispo');
  }
  if (ebPayee(c) && Math.abs(r.prix - r.avant) > 0.005) {
    EB.vu = null; val.textContent = ebEur(r.avant);
    inf.textContent = r.heure ? gphT('Réservation déjà payée en ligne : à cet horaire le prix change (majoration nuit / week-end). Contactez MOBILEA.', 'This booking is already paid online: at this time the price changes (night / weekend surcharge). Please contact MOBILEA.')
      : gphT('Réservation déjà payée en ligne : pour changer le véhicule ou le trajet, contactez MOBILEA.', 'This booking is already paid online: to change the vehicle or the trip, please contact MOBILEA.');
    return ton('payee');
  }
  EB.vu = { cle: ebCle(dep, arr, veh), prix: r.prix };
  val.textContent = ebEur(r.prix);
  let t = '';
  if (Math.abs(r.prix - r.avant) > 0.005) t = (r.avant > 0) ? (gphT('Nouveau prix — au lieu de ', 'New price — instead of ') + ebEur(r.avant)) : gphT('Nouveau prix', 'New price');
  else t = gphT('Prix inchangé', 'Price unchanged');
  if (r.remise > 0) t += gphT(' · remise code promo de ', ' · promo discount of ') + ebEur(r.remise) + gphT(' déduite', ' included');
  if (r.nuit) t += gphT(' · majoration nuit / week-end comprise', ' · night / weekend surcharge included');
  inf.textContent = t;
  return ton('nouveau');
}
// Recalcul affiché pendant la saisie (véhicule changé : tout de suite ; adresse tapée : après une courte pause).
async function ebApercuFaire() {
  if (SESSION && SESSION.isGClient) return;      // c75 : le prix du client d'un gérant est fixé par son gérant
  const id = (document.getElementById('edit-course-id') || {}).value;
  const c = (D.courses || []).find(function (x) { return x._id === id; });
  if (!c) return;
  const dep = (document.getElementById('edit-dep').value || '').trim(), arr = (document.getElementById('edit-arr').value || '').trim();
  const veh = document.getElementById('edit-veh').value;
  const seq = ++EB.seq;
  if (!dep || !arr) return;
  const inchange = ebNorm(dep) === ebNorm(c.depart) && ebNorm(arr) === ebNorm(c.arrivee) && veh === (c.vehicule || 'berline');
  if (!inchange) ebMontrer(c, null);
  let r = null;
  try { r = await ebCalculer(c, dep, arr, veh, (document.getElementById('edit-dt') || {}).value); } catch (e) { r = null; }
  if (seq !== EB.seq) return;                 // une saisie plus récente a pris le relais
  if (!r) { const box = document.getElementById('edit-prix-box'); if (box) { box.style.display = 'none'; box.dataset.etat = 'sans'; } EB.vu = null; return; }
  ebMontrer(c, r, dep, arr, veh);
  try { const er = document.getElementById('edit-err'); if (er && er.dataset.prix === '1') { er.textContent = ''; er.dataset.prix = ''; } } catch (e) {}
}
window.ebApercu = function (toutDeSuite) {
  clearTimeout(EB.minuteur);
  EB.minuteur = setTimeout(function () { ebApercuFaire(); }, toutDeSuite ? 0 : 800);
};
// Coordonnées d'une adresse de la fenêtre : celles de l'adresse choisie dans la liste Google, sinon géocodage.
async function ebCoord(idChamp, adresse) {
  try {
    const el = document.getElementById(idChamp);
    const la = el ? parseFloat(el.dataset.lat) : NaN, lo = el ? parseFloat(el.dataset.lng) : NaN;
    if (!isNaN(la) && !isNaN(lo)) return { lat: la, lng: lo };
  } catch (e) {}
  try { const g = await geocodeAddress(adresse); if (g && !isNaN(parseFloat(g.lat)) && !isNaN(parseFloat(g.lng))) return { lat: parseFloat(g.lat), lng: parseFloat(g.lng) }; } catch (e) {}
  return null;
}

window.openEditBooking = function(courseId, gcPret) {
  // c75 : client d'un gérant — « Modifier » envoie une DEMANDE à son gérant ; clGcModifierOuvrir vérifie puis rappelle ici.
  const gc = !!(SESSION && SESSION.isGClient);
  if(gc && gcPret !== true) { clGcModifierOuvrir(courseId); return; }
  // Garde : un compte partenaire est en lecture seule (pas de modification)
  if(!gc && (SESSION.type === 'partner' || window._clientType === 'partner')) {
    showToast('Pour modifier une course, contactez MOBILEA (admin/dispatch).', true); return;
  }
  const c = D.courses.find(x => x._id === courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  if(!['nouvelle','attribuee'].includes(c.statut)) {
    showToast('Cette course ne peut plus être modifiée', true); return;
  }
  document.getElementById('edit-course-id').value = courseId;
  document.getElementById('edit-dep').value = c.depart || '';
  document.getElementById('edit-arr').value = c.arrivee || '';
  try { ['edit-dep','edit-arr'].forEach(function(id){ const el = document.getElementById(id); el.dataset.lat = ''; el.dataset.lng = ''; }); } catch(e){}
  document.getElementById('edit-pax').value = c.pax || 1;
  // Le véhicule de la course doit exister dans la liste, sinon il serait effacé à l'enregistrement (Van PMR, Bus…).
  // La gamme Éco n'est listée que si elle est proposée à ce compte.
  try {
    const _sv = document.getElementById('edit-veh');
    _sv.querySelectorAll('option[data-tmp]').forEach(o => o.remove());
    const _oe = _sv.querySelector('option[value="eco"]');
    if(_oe) { const _ok = c.vehicule === 'eco' || cbGammeAutorisee('eco'); _oe.hidden = !_ok; _oe.disabled = !_ok; }
    if(c.vehicule && ![..._sv.options].some(o => o.value === c.vehicule)) {
      const o = document.createElement('option'); o.value = c.vehicule; o.dataset.tmp = '1';
      o.textContent = (typeof vI === 'function') ? vI(c.vehicule) : c.vehicule; _sv.appendChild(o);
    }
  } catch(e){}
  document.getElementById('edit-veh').value = c.vehicule || 'berline';
  document.getElementById('edit-vol').value = c.vol || '';
  document.getElementById('edit-notes').value = c.notes || '';
  document.getElementById('edit-err').textContent = '';
  // Formater la date pour datetime-local
  if(c.datetime) {
    const dt = new Date(c.datetime);
    dt.setMinutes(dt.getMinutes() - dt.getTimezoneOffset());
    document.getElementById('edit-dt').value = dt.toISOString().slice(0,16);
  }
  // Prix : celui de la réservation au départ ; recalculé dès que le véhicule ou une adresse change.
  EB.seq++; EB.vu = null; clearTimeout(EB.minuteur);
  try {
    ebMontrer(c, { change: false, avant: parseFloat(c.prix) || 0 });
    const _v = document.getElementById('edit-veh');
    if(!_v.dataset.ebPret) {
      _v.dataset.ebPret = '1';
      _v.addEventListener('change', function(){ ebApercu(true); });
      ['edit-dep','edit-arr'].forEach(function(id){
        const el = document.getElementById(id);
        el.addEventListener('input', function(){ ebApercu(false); });
        el.addEventListener('change', function(){ ebApercu(true); });
      });
      // la date aussi : elle décide de la majoration nuit / week-end d'un tarif au km (17/12/2026)
      document.getElementById('edit-dt').addEventListener('change', function(){ ebApercu(true); });
    }
  } catch(e){}
  try { resaDelaisCharger(); } catch(e){}
  try { clGcEditHabiller(gc); } catch(e){}      // c75 : libellés « demande » pour le client d'un gérant, libellés d'origine sinon
  openMo('edit-booking');
  // Activer Places autocomplete sur les nouveaux champs
  setTimeout(function() {
    if(typeof google !== 'undefined' && google.maps && google.maps.places) {
      ['edit-dep','edit-arr'].forEach(function(id) {
        const el = document.getElementById(id);
        if(el && !el.dataset.placesReady) attachPlaces(id);
      });
    }
  }, 200);
};

window.submitEditBooking = async function() {
  const courseId = document.getElementById('edit-course-id').value;
  const dep = document.getElementById('edit-dep').value.trim();
  const arr = document.getElementById('edit-arr').value.trim();
  const dt = document.getElementById('edit-dt').value;
  const pax = parseInt(document.getElementById('edit-pax').value) || 1;
  const veh = document.getElementById('edit-veh').value;
  const vol = document.getElementById('edit-vol').value.trim();
  const notes = document.getElementById('edit-notes').value.trim();
  const errEl = document.getElementById('edit-err');
  errEl.textContent = ''; errEl.dataset.prix = '';

  if(!dep || !arr || !dt) { errEl.textContent = 'Départ, arrivée et date sont obligatoires'; return; }
  // c75 : client d'un gérant — rien n'est écrit sur le transfert, la modification part en demande à son gérant.
  if(SESSION && SESSION.isGClient) { await clGcDemandeModification(courseId, { dep: dep, arr: arr, dt: dt, pax: pax, veh: veh, vol: vol, notes: notes }, errEl); return; }

  const c = D.courses.find(x => x._id === courseId);
  if(!c || !['nouvelle','attribuee'].includes(c.statut)) {
    errEl.textContent = 'Cette course ne peut plus être modifiée'; return;
  }
  // Délai de réservation (Sprinter, Classe S, Limousine) : changement de gamme ou date ramenée dans le délai.
  try { await resaDelaisCharger(); } catch(e){}
  if(resaRefuse(veh, new Date(dt).toISOString(), c, false)) { errEl.textContent = resaMessage(veh, true); return; }

  // Prix : recalculé si le véhicule ou le trajet a changé. On refait toujours le calcul ici (l'aperçu affiché
  // peut dater), et on n'enregistre un nouveau prix que si le client l'a vu à l'écran.
  clearTimeout(EB.minuteur); EB.seq++;
  let r = null;
  try { r = await ebCalculer(c, dep, arr, veh, dt); } catch(e) { r = null; }
  if(!r) { errEl.textContent = gphT('Le prix n\'a pas pu être recalculé. Vérifiez votre connexion puis réessayez.', 'The price could not be recalculated. Check your connection and try again.'); return; }
  const depChange = ebNorm(dep) !== ebNorm(c.depart), arrChange = ebNorm(arr) !== ebNorm(c.arrivee);
  const maj = {
    depart: sanitize(dep, 200),
    arrivee: sanitize(arr, 200),
    datetime: new Date(dt).toISOString(),
    pax,
    vehicule: veh,
    vol: sanitize(vol, 20),
    notes: sanitize(notes, 300),
    modifiedByClient: SESSION.name,
    modifiedAt: new Date().toISOString(),
  };
  let prixChange = false;
  if(r.change) {
    const vu = EB.vu;
    const etat = ebMontrer(c, r, dep, arr, veh);
    if(etat === 'indispo') { errEl.textContent = ebRefus(r); return; }
    if(etat === 'payee') { errEl.textContent = r.heure ? gphT('Réservation déjà payée en ligne : à cet horaire le prix change (majoration nuit / week-end). Contactez MOBILEA.', 'Booking already paid online: at this time the price changes (night / weekend surcharge). Please contact MOBILEA.')
      : gphT('Réservation déjà payée en ligne : contactez MOBILEA pour changer le véhicule ou le trajet.', 'Booking already paid online: please contact MOBILEA to change the vehicle or the trip.'); return; }
    prixChange = Math.abs(r.prix - r.avant) > 0.005;
    // Le client doit avoir vu le nouveau prix avant qu'il soit enregistré.
    if(prixChange && !(vu && vu.cle === ebCle(dep, arr, veh) && Math.abs(vu.prix - r.prix) < 0.005)) {
      errEl.dataset.prix = '1';
      errEl.textContent = gphT('Le prix de votre réservation devient ' + ebEur(r.prix) + '. Appuyez de nouveau sur « Enregistrer » pour confirmer.',
                               'Your booking price becomes ' + ebEur(r.prix) + '. Tap “Save” again to confirm.');
      return;
    }
    if(prixChange) {
      maj.prix = r.prix || null;
      maj.prixBrut = (r.remise > 0) ? r.brut : null;
      maj.remisePromo = r.remise || null;
    }
    maj.modifClient = { le: maj.modifiedAt, veh: [c.vehicule || 'berline', veh], prix: [r.avant || 0, prixChange ? (r.prix || 0) : (r.avant || 0)], trajet: (depChange || arrChange) };
  }
  // Adresse changée : coordonnées refaites (elles servent à la navigation du chauffeur et à l'attribution au plus proche).
  if(depChange) { const g = await ebCoord('edit-dep', dep); maj.pickupLat = g ? g.lat : null; maj.pickupLng = g ? g.lng : null; }
  if(arrChange) { const g = await ebCoord('edit-arr', arr); maj.dropLat = g ? g.lat : null; maj.dropLng = g ? g.lng : null; }

  // Valeurs d'avant, relevées maintenant : après l'enregistrement, la fiche en mémoire peut déjà porter les nouvelles.
  const vehAvant = c.vehicule || 'berline';
  const _tAvant = new Date(c.datetime || '').getTime(), _tApres = new Date(maj.datetime).getTime();
  const dateChange = isNaN(_tAvant) || Math.abs(_tAvant - _tApres) >= 60000;      // à la minute près (la fenêtre n'a pas les secondes)
  try {
    await fbUpdate('courses', courseId, maj);
    closeMo('edit-booking');
    showToast(prixChange ? (gphT('✓ Réservation modifiée — nouveau prix : ', '✓ Booking updated — new price: ') + ebEur(r.prix)) : '✓ Réservation modifiée');
    // Prévenir le dispatch quand le véhicule, le trajet, la date ou le prix a changé (avant : aucune alerte).
    try {
      if(r.change || dateChange) {
        let m = E(SESSION.societe || SESSION.name) + ' — ' + maj.depart + ' → ' + maj.arrivee + ' — ' + fdt(maj.datetime);
        if(veh !== vehAvant) m += ' · ' + (EB_NOMS[vehAvant] || vehAvant) + ' → ' + (EB_NOMS[veh] || veh);
        if(prixChange) m += ' · ' + ebEur(r.avant) + ' → ' + ebEur(r.prix) + ' (prix chauffeur à vérifier)';
        Promise.resolve(notifierStaff('✏️ Réservation modifiée par le client', m, 'https://app.mobilea-app.com/#dispatch')).catch(function(){});
      }
    } catch(e){}
    await loadAll();
    renderClientPortal();
  } catch(e) {
    errEl.textContent = 'Erreur lors de la modification : ' + e.message;
  }
};

// ─── bloc d'origine : lignes 18604 à 18619 de app.js (version du 14/12/2026, 14 modules) ───
// ── RÉESSAYER UN PAIEMENT STRIPE ──────────────────────────────────────────
window.retryStripePayment = function(courseId) {
  const c = D.courses.find(x => x._id === courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  const amount = c.prix || c.paiement_montant || 0;
  if(!amount) {
    showToast('Montant introuvable — contactez MOBILEA', true); return;
  }
  openStripePayment({
    courseId: c._id,
    clientName: SESSION.societe || SESSION.name || 'Client',
    amount: parseFloat(amount),
    desc: (c.depart || '') + ' → ' + (c.arrivee || ''),
  });
};

// ─── bloc d'origine : lignes 19415 à 19507 de app.js (version du 14/12/2026, 14 modules) ───
// ── REÇU PDF D'UNE COURSE TERMINÉE (client) ─────────────────────────────────
// Génère un reçu propre et imprimable/téléchargeable pour une course terminée.
window.generateCourseReceipt = function(courseId) {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  const fmt = p => p ? new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:2}).format(p) : '—';
  const prix = parseFloat(c.prix||0);
  // Ventilation TVA 10% (transport de personnes). Le prix stocké est TTC.
  const prixHT = prix / (1 + TVA);
  const prixTVA = prix - prixHT;
  const numRecu = 'REC-'+(c.ref||c._id.slice(0,6).toUpperCase());
  // Transfert créé par un gérant (ex. Black Limousine) : reçu à SON nom.
  const _dg = (c.creePar==='gerant' && c.donneurOrdre && (c.donneurOrdre.nom||'').trim()) ? c.donneurOrdre : null;
  const dateCourse = fdt(c.datetime);
  const vehLabel = {berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'Van PMR',limousine:'Limousine'}[c.vehicule]||'Berline';
  openPrintableDoc(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${numRecu}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;padding:40px;color:#1a1a1a;max-width:800px;margin:0 auto;background:#fff}
    .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #b8860b;padding-bottom:20px;margin-bottom:24px}
    .logo{font-family:Inter,sans-serif;font-size:28px;font-weight:800;color:#b8860b;letter-spacing:1px}
    .head-r{text-align:right;font-size:12px;color:#666;line-height:1.6}
    .recu-title{font-size:20px;font-weight:700;margin-bottom:4px}
    .recu-num{font-size:13px;color:#888}
    .section{margin-bottom:20px}
    .sec-label{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:8px;font-weight:600}
    .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee;font-size:14px}
    .row-label{color:#666}
    .row-val{font-weight:600;text-align:right}
    .total-box{background:linear-gradient(135deg,#b8860b,#d4a933);color:#fff;border-radius:12px;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;margin-top:20px}
    .total-label{font-size:14px;opacity:0.9}
    .total-val{font-size:26px;font-weight:800;font-family:Inter,sans-serif}
    .footer{margin-top:30px;padding-top:18px;border-top:1px solid #eee;font-size:11px;color:#999;text-align:center;line-height:1.6}
    .paid-badge{display:inline-block;background:#d1fae5;color:#065f46;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;margin-top:8px}
    @media print{body{padding:20px}}
  </style></head><body>
    <div class="head">
      <div>
        <div class="logo">${_dg ? E(_dg.nom) : 'MOBILEA'}</div>
        <div style="font-size:11px;color:#888;margin-top:4px">Transport VTC de prestige</div>
      </div>
      <div class="head-r">
        ${_dg
          ? `${E(_dg.nom)}<br>${_dg.adresse ? E(_dg.adresse)+'<br>' : ''}${_dg.siret ? 'SIRET : '+E(_dg.siret)+'<br>' : ''}${_dg.tel ? E(_dg.tel) : ''}`
          : `MOBILEA SARL<br>
        Bailly-Romainvilliers 77700<br>
        SIREN : 514 879 030<br>
        mobilea.fr`}
      </div>
    </div>

    <div class="section">
      <div class="recu-title">Reçu de course</div>
      <div class="recu-num">N° ${numRecu} — Émis le ${new Date().toLocaleDateString('fr-FR')}</div>
    </div>

    <div class="section">
      <div class="sec-label">Client</div>
      <div style="font-size:15px;font-weight:600">${E(c.client||SESSION.name||'—')}</div>
    </div>

    <div class="section">
      <div class="sec-label">Détails du trajet</div>
      <div class="row"><span class="row-label">Date & heure</span><span class="row-val">${dateCourse}</span></div>
      <div class="row"><span class="row-label">Départ</span><span class="row-val">${E(c.depart||c.lieu||'—')}</span></div>
      <div class="row"><span class="row-label">${(c.type==='mad' && !c.arrivee)?'Mise à disposition':'Arrivée'}</span><span class="row-val">${E(c.arrivee||c.duree||'—')}</span></div>
      <div class="row"><span class="row-label">Véhicule</span><span class="row-val">${vehLabel}</span></div>
      <div class="row"><span class="row-label">Passagers</span><span class="row-val">${c.pax||1}</span></div>
      ${c.chauffeur?`<div class="row"><span class="row-label">Chauffeur</span><span class="row-val">${E(c.chauffeur)}</span></div>`:''}
      ${c.vol?`<div class="row"><span class="row-label">Vol</span><span class="row-val">${E(c.vol)}</span></div>`:''}
    </div>

    <div class="section">
      <div class="sec-label">Montant</div>
      <div class="row"><span class="row-label">Total HT</span><span class="row-val">${fmt(prixHT)}</span></div>
      <div class="row"><span class="row-label">TVA 10%</span><span class="row-val">${fmt(prixTVA)}</span></div>
    </div>

    <div class="total-box">
      <div>
        <div class="total-label">Montant total TTC</div>
        <div class="paid-badge">✓ Course terminée</div>
      </div>
      <div class="total-val">${fmt(prix)}</div>
    </div>

    <div class="footer">
      ${_dg ? E(_dg.nom) + (_dg.siret ? ' — SIRET ' + E(_dg.siret) : '') + (_dg.adresse ? ' — ' + E(_dg.adresse) : '') : 'MOBILEA SARL — SIREN 514 879 030 — Bailly-Romainvilliers 77700 — mobilea.fr'}<br>
      Ce reçu est généré automatiquement et fait foi de la prestation de transport effectuée.
    </div>
  </body></html>`);
};

// ─── bloc d'origine : lignes 19508 à 19682 de app.js (version du 14/12/2026, 14 modules) ───
// ── REPRODUIRE UNE COURSE (client) ──────────────────────────────────────────
// Ré-ouvre le formulaire de réservation pré-rempli avec les mêmes infos qu'une
// course passée (adresses, véhicule, passagers, options). Le client n'a plus
// qu'à choisir une nouvelle date. Pratique pour les trajets récurrents.
// ── DÉTAIL D'UNE COURSE CÔTÉ CLIENT (lecture) ───────────────────────────────
// Ouvre une fiche détaillée quand le client tape sur une de ses courses.
window.openClientCourseDetail = function(courseId) {
 try {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  document.getElementById('client-course-detail-ov')?.remove();

  const vehLabel = {berline:'🚗 Berline',eco:'🚙 Éco',van:'🚐 Van',sprinter:'🚌 Sprinter',bus:'🚍 Bus',pmr:'♿ Van PMR',limousine:'🥂 Limousine',classes:'🖤 Classe S'}[c.vehicule]||'🚗 Berline';
  const drvInfo = getDriverContactInfo(c);
  const isTermine = ['terminee','facturee','payee'].includes(c.statut);
  const estPartenaire = (SESSION.type === 'partner') && SESSION.source !== 'auto_inscription' && !(SESSION.gcPart === true);
  const aCreeLaCourse = c.createdByClient && (c.clientUser === SESSION.uid || (c.createdByClient||'').toLowerCase() === (SESSION.name||'').toLowerCase());
        const canCancel = estPartenaire
          ? (aCreeLaCourse && ['nouvelle','en_attente'].includes(c.statut))  // partenaire : uniquement tant que le dispatch n'a pas pris la main (règles RTDB)
          : ['nouvelle','en_attente','offre_en_cours','attribuee','acceptee','en_route','sur_place'].includes(c.statut);
  const cliNavAddr = encodeURIComponent(c.depart||c.lieu||'');
  const fmtPrix = c.prix ? new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(parseFloat(c.prix)) : null;
  // c74 : payer par carte depuis le détail (client particulier, transfert pas encore terminé : après, il a pu être réglé à bord) + mention « payé ».
  let _dejaPayee = false; try { _dejaPayee = stripeCoursePayee(c); } catch(e) {}
  const _payCarte = !estPartenaire && !_dejaPayee && !isTermine && parseFloat(c.prix) > 0 && ['annulee','noshow'].indexOf(c.statut) < 0 && c.paiement_statut !== 'échoué' && c.paiement_statut !== 'en_attente' && !(!c.paiement_statut && c.stripe_payment_intent) && typeof clPayerCourse === 'function';
  const _payeTxt = _dejaPayee ? ('✓ ' + ((typeof gphPayeCarte === 'function' && gphPayeCarte(c)) ? 'Payé par carte' : 'Payé')) : '';
  let _modifTxt = ''; try { if (clGcModifEnAttente(c)) _modifTxt = E('✏️ Demandée — en attente de la réponse de ' + clGcSoc()); } catch(e) {}     // c75

  const row = (label, val) => val ? `<div style="display:flex;justify-content:space-between;padding:11px 0;border-bottom:1px solid #eee;font-size:14px"><span style="color:#777">${label}</span><span style="font-weight:600;text-align:right;max-width:60%">${val}</span></div>` : '';

  const ov = document.createElement('div');
  ov.id = 'client-course-detail-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:999998;background:rgba(0,0,0,0.6);display:flex;align-items:flex-end;justify-content:center';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:20px 20px 0 0;padding:20px;max-width:480px;width:100%;max-height:90vh;overflow-y:auto;color:#111">
      <div style="width:36px;height:4px;background:#ccc;border-radius:2px;margin:0 auto 16px"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <div style="font-family:'Inter',sans-serif;font-size:18px;font-weight:800">Détail de la course</div>
        <button onclick="document.getElementById('client-course-detail-ov').remove()" style="background:none;border:none;font-size:24px;color:#999;cursor:pointer">✕</button>
      </div>
      <div style="margin-bottom:14px">${sBdg(c.statut)}</div>
      ${row('Date & heure', fdt(c.datetime))}
      ${row('Départ', E(c.depart||c.lieu||'—'))}
      ${row('Arrivée', E(c.arrivee||c.duree||'—'))}
      ${row('Véhicule', vehLabel)}
      ${row('Passagers', (c.pax||1)+' pers.')}
      ${c.bagages?row('Bagages', c.bagages):''}
      ${c.vol?row('Vol', E(c.vol)):''}
      ${row('Référence', c.ref?E(c.ref):'—')}
      ${fmtPrix?row('Montant TTC', fmtPrix):''}
      ${_payeTxt?row('Paiement', _payeTxt):''}
      ${_modifTxt?row('Modification', _modifTxt):''}
      ${c.notes?`<div style="margin-top:12px;padding:12px;background:#f7f8fb;border-radius:10px;font-size:13px;color:#555"><strong>Notes :</strong><br>${E(c.notes)}</div>`:''}

      ${(c.passagers && c.passagers.length)?`<div style="margin-top:16px;padding:14px;background:#f7f8fb;border-radius:12px">
        <div style="font-size:12px;color:#999;margin-bottom:10px;font-weight:600">PASSAGERS (${c.passagers.length})</div>
        ${c.passagers.map((p,i)=>{
          const nomComplet = `${p.prenom||''} ${p.nom||''}`.trim() || ('Passager '+(i+1));
          const tel = (p.tel||'').trim();
          const vol = (p.vol||'').trim();
          const term = (p.terminal||'').trim();
          const heure = (p.harrivee||p.hdepart||'').trim();
          const ref = (p.refClient||'').trim();
          const notes = (p.notes||'').trim();
          const details = [
            vol ? '✈️ '+E(vol) : '',
            term ? '🛄 Terminal '+E(term) : '',
            heure ? '🕐 '+E(heure) : '',
            ref ? '🔖 '+E(ref) : ''
          ].filter(Boolean).join(' · ');
          return `<div style="padding:10px 0${i < c.passagers.length-1 ? ';border-bottom:1px solid #e6e6e8' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
              <div style="min-width:0;flex:1">
                <div style="font-size:14px;font-weight:700">👤 ${E(nomComplet)}</div>
                ${details?`<div style="font-size:12px;color:#888;margin-top:3px">${details}</div>`:''}
                ${notes?`<div style="font-size:11px;color:#aaa;margin-top:2px;font-style:italic">${E(notes)}</div>`:''}
              </div>
              ${tel?`<a href="tel:${E(tel).replace(/\s/g,'')}" style="width:38px;height:38px;flex-shrink:0;border-radius:50%;background:#22c55e;display:flex;align-items:center;justify-content:center;color:#fff;text-decoration:none;font-size:15px">📞</a>`:''}
            </div>
          </div>`;
        }).join('')}
      </div>`:''}

      ${(drvInfo && drvInfo.masque)?`<div style="margin-top:16px;padding:14px;background:#f7f8fb;border-radius:12px;font-size:13px;color:#555;line-height:1.5">
        <div style="font-size:12px;color:#999;margin-bottom:6px;font-weight:600">VOTRE CHAUFFEUR</div>✅ Chauffeur assigné. ${drvInfo.chat ? 'Il a accepté votre course : vous pouvez déjà lui écrire. ' : ''}Son nom, sa plaque et son téléphone s'afficheront dès qu'il sera en route vers vous.${drvInfo.chat ? `<div style="margin-top:10px"><button onclick="document.getElementById('client-course-detail-ov').remove();openDriverChatFromClient('${drvInfo.cid}','Votre chauffeur')" style="background:#b8860b;border:none;border-radius:10px;padding:10px 14px;color:#fff;font-weight:700;font-size:13px;cursor:pointer">💬 Écrire au chauffeur</button></div>` : ''}</div>`
      : drvInfo?`<div style="margin-top:16px;padding:14px;background:#f7f8fb;border-radius:12px">
        <div style="font-size:12px;color:#999;margin-bottom:8px;font-weight:600">VOTRE CHAUFFEUR</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div><div style="font-size:14px;font-weight:700">${chPhotoMini(drvInfo.photo, 44)}${E(drvInfo.name)}</div>
          ${(drvInfo.marque||drvInfo.modele)?`<div style="font-size:12px;color:#888;margin-top:2px">🚘 ${E(((drvInfo.marque||'')+(drvInfo.modele?' '+drvInfo.modele:'')+(drvInfo.couleur?' · '+drvInfo.couleur:'')).trim())}</div>`:''}${drvInfo.immat?`<div style="display:inline-block;font-size:13px;color:#111;background:#fff;border:1.5px solid #1f3a93;border-radius:4px;margin-top:5px;padding:1px 8px;font-weight:800;letter-spacing:1px;font-family:monospace">${E(drvInfo.immat)}</div>`:''}${(drvInfo.tel && !drvInfo.apres)?`<div style="font-size:13px;margin-top:5px"><a href="tel:${E(drvInfo.tel).replace(/\s/g,'')}" style="color:#16a34a;font-weight:700;text-decoration:none">📞 ${E(drvInfo.tel)}</a></div>`:''}</div>
          <div style="display:flex;gap:8px">
            ${drvInfo.tel?`<a href="tel:${E(drvInfo.tel).replace(/\\s/g,'')}" style="width:42px;height:42px;border-radius:50%;background:#22c55e;display:flex;align-items:center;justify-content:center;color:#fff;text-decoration:none;font-size:16px">📞</a>`:''}
            ${drvInfo.cid?`<button onclick="document.getElementById('client-course-detail-ov').remove();openDriverChatFromClient('${drvInfo.cid}','${JA(drvInfo.name)}')" style="width:42px;height:42px;border-radius:50%;background:#b8860b;border:none;color:#fff;cursor:pointer;font-size:16px">💬</button>`:''}
          </div>
        </div>
      </div>`:''}

      ${(cliNavAddr && (!SESSION.isPartenaire || SESSION.gcPart === true))?`<div style="margin-top:14px">
        <div style="font-size:11px;color:#999;margin-bottom:6px">📍 Rejoindre le point de prise en charge</div>
        <div style="display:flex;gap:8px">
          <button onclick="openNav('waze',${parseFloat(c.pickupLat)||'null'},${parseFloat(c.pickupLng)||'null'},'${JA(c.depart||c.lieu||'')}')" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:#eaf7ff;border:1px solid #00b4ff55;border-radius:8px;padding:11px;color:#00b4ff;font-size:13px;font-weight:700;cursor:pointer">🗺️ Waze</button>
          <button onclick="openNav('gmaps',${parseFloat(c.pickupLat)||'null'},${parseFloat(c.pickupLng)||'null'},'${JA(c.depart||c.lieu||'')}')" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:#eafaef;border:1px solid #34a85355;border-radius:8px;padding:11px;color:#34a853;font-size:13px;font-weight:700;cursor:pointer">🗺️ Maps</button>
        </div>
      </div>`:''}

      <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap">
        ${_payCarte?`<button onclick="document.getElementById('client-course-detail-ov').remove();clPayerCourse('${c._id}')" style="flex:1 1 100%;padding:13px;background:#eaf1ff;border:1px solid #2563eb55;border-radius:10px;color:#2563eb;font-size:14px;font-weight:700;cursor:pointer">💳 Payer par carte</button>`:''}
        ${isTermine?`<button onclick="generateCourseReceipt('${c._id}')" style="flex:1;padding:13px;background:#eafaef;border:1px solid #34a85355;border-radius:10px;color:#34a853;font-size:14px;font-weight:700;cursor:pointer">🧾 Reçu</button>`:''}
        ${canCancel?`<button onclick="document.getElementById('client-course-detail-ov').remove();openCancelCourseModal('${c._id}')" style="flex:1;padding:13px;background:#fdeaea;border:1px solid #ef444455;border-radius:10px;color:#ef4444;font-size:14px;font-weight:700;cursor:pointer">✕ Annuler</button>`:''}
        <button onclick="document.getElementById('client-course-detail-ov').remove();reproduceCourse('${c._id}')" style="flex:1;padding:13px;background:#faf5e9;border:1px solid #c8a96e55;border-radius:10px;color:#c8a96e;font-size:14px;font-weight:700;cursor:pointer">🔄 Reproduire</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
 } catch(err) {
   console.error('openClientCourseDetail error:', err);
   showToast('Impossible d\'afficher le détail de cette course', true);
 }
};

window.reproduceCourse = function(courseId) {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  openClientBooking();
  setTimeout(()=>{
    const setV = (id,v)=>{const el=document.getElementById(id);if(el&&v!=null)el.value=v;};
    setV('cb-dep', c.depart||c.lieu||'');
    setV('cb-arr', c.arrivee||c.duree||'');
    setV('cb-pax', c.pax||1);
    setV('cb-bagages', c.bagages||0);
    setV('cb-vol', c.vol||'');
    setV('cb-notes', c.notes||'');
    // Options
    if(c.options && Array.isArray(c.options)) {
      if(c.options.some(o=>o.startsWith('Siège bébé'))) {
        const m = c.options.find(o=>o.startsWith('Siège bébé'));
        const nb = m && m.includes(' x') ? parseInt(m.split(' x')[1],10) : 1;
        const el=document.getElementById('cb-opt-bebe-nb'); if(el)el.value=String(nb);
      }
      if(c.options.includes('Réhausseur') || c.options.some(o=>o.startsWith('Réhausseur'))) {
        const m = c.options.find(o=>o.startsWith('Réhausseur'));
        const nb = m && m.includes(' x') ? parseInt(m.split(' x')[1],10) : 1;
        const el=document.getElementById('cb-opt-rehausseur-nb'); if(el)el.value=String(nb);
      }
      if(c.options.includes('Fauteuil roulant')) { const el=document.getElementById('cb-opt-pmr'); if(el)el.checked=true; }
      if(c.options.includes('Animal')) { const el=document.getElementById('cb-opt-animal'); if(el)el.checked=true; }
    }
    // Véhicule + recalcul du prix
    if(c.vehicule) cbSelectVeh(c.vehicule);
    else cbEstimatePrix();
    showToast('Course reproduite — choisissez une nouvelle date');
  }, 400);
};

window.openClientBooking = function() {  // Reset étape 1
  ['cb-dep','cb-arr','cb-vol','cb-notes','cb-passagers-info','cb-other-nom','cb-other-tel','cb-promo'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  // Reset nouveaux champs (réserver pour autrui + arrêts + promo)
  var _ot=document.getElementById('cb-other-toggle'); if(_ot){_ot.checked=false;} cbToggleOther(false);
  window._cbEtapes = []; try { cbRenderEtapes(); } catch(e){}
  window._cbPromo = null; var _pr=document.getElementById('cb-promo-res'); if(_pr) _pr.innerHTML='';
  try { setTimeout(function(){ if (typeof parrPreremplir === 'function') parrPreremplir(); }, 600); } catch(e) {}   // c58
  try { loadPromos(); } catch(e){}
  document.getElementById('cb-pax').value = 1;
  document.getElementById('cb-bagages').value = 0;
  ['cb-opt-pmr','cb-opt-animal'].forEach(id=>{const el=document.getElementById(id);if(el)el.checked=false;});
  ['cb-opt-bebe-nb','cb-opt-rehausseur-nb'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='0';});
  const est = document.getElementById('cb-prix-estimate');
  if(est) est.style.display = 'none';
  ['veh-eco-prix','veh-berline-prix','veh-van-prix','veh-sprinter-prix','veh-classes-prix','veh-limousine-prix'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent='—';});
  // Éco, Classe S, Limousine reviennent dès qu'un prix existe pour le trajet saisi ; le client d'un gérant les voit
  // tout de suite (pas de prix pour lui).
  try { cbGammesAfficher((SESSION && SESSION.isGClient) ? { eco:true, classes:true, limousine:true } : {}); } catch(e){}
  try { resaDelaisCharger(); } catch(e){}     // délais de réservation réglés par l'admin
  try { window._cbMadJours = []; cbChoisirMode('transfert', true); } catch(e) {}     // c50
  cbCurrentPrix = 0; cbCurrentDist = 0; cbCurrentVeh = 'berline';
  cbSelectVeh('berline');
  // Afficher étape 1
  document.getElementById('cb-step1').style.display = 'block';
  document.getElementById('cb-step2').style.display = 'none';
  cbMap = null; cbDirectionsRenderer = null;
  openMo('client-booking');
  // Places autocomplete sur les champs
  setTimeout(()=>{
    ['cb-dep','cb-arr'].forEach(id=>{
      const el=document.getElementById(id);
      if(el&&!el.dataset.placesReady) attachPlaces(id);
    });
  }, 200);
};


// ═══════════════════════════════════════════════════════════════════════════
//  APPLICATION CLIENT « GRAND PUBLIC » (clients particuliers) — 16/12/2026
//  Demande de Mustafa : une application client professionnelle, comme les
//  grandes applications de transport.
//  - Accueil : « Où allez-vous ? », raccourcis (adresses enregistrées, derniers
//    trajets, aéroports, gares, Disneyland), prochain transfert, autres
//    transferts à venir, assistance.
//  - Barre d'onglets en bas de l'écran sur téléphone : Accueil, Historique,
//    Réserver, Messages, Compte.
//  - Historique en cartes (au lieu d'un tableau), feuille « Mon compte ».
//  NE CONCERNE PAS les partenaires, les clients des gérants ni les agents de
//  sécurité : pour eux rien ne change. Les anciens blocs de l'accueil restent
//  dans la page (masqués) : aucune fonction existante n'est supprimée.
// ═══════════════════════════════════════════════════════════════════════════
function clGP() {
  try { return !!(SESSION && SESSION.role === 'client' && !SESSION.isSecurite && ((!SESSION.isPartenaire && !SESSION.isGClient) || (SESSION.isGClient && SESSION.gcPart === true))); } catch (e) { return false; }     // c73
}
window.clGP = clGP;
// Texte en français, ou en anglais pour les autres langues du portail client.
function gphT(fr, en) { try { return (typeof CLIENT_LANG === 'string' && CLIENT_LANG !== 'fr') ? (en || fr) : fr; } catch (e) { return fr; } }
function gphLoc() { try { var l = (typeof CLIENT_LANG === 'string' && CLIENT_LANG) || 'fr'; return l === 'fr' ? 'fr-FR' : (l === 'en' ? 'en-GB' : l); } catch (e) { return 'fr-FR'; } }
// Icônes dessinées dans la page (aucun fichier à charger).
function gphI(n, s) {
  var P = {
    maison: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bulle: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    personne: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
    partage: '<path d="M12 3v12M8 7l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
    fleche: '<path d="m9 6 6 6-6 6"/>',
    repere: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    etoile: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
    avion: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l2-4M15 21l-2-4M9.5 14h.01M14.5 14h.01"/>',
    parc: '<path d="M4 21V11l2 1.2V8l2 1.5V7l4-4 4 4v2.5L18 8v4.2l2-1.2v10zM10 21v-4a2 2 0 0 1 4 0v4"/>',
    carte: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    bouclier: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
    sortie: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/>',
    recu: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
    refaire: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5"/>',
    croix: '<path d="M6 6l12 12M18 6 6 18"/>',
    crayon: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    cap: '<path d="M12 3 20 20l-8-4-8 4z"/>'
  };
  s = s || 20;
  return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
}
function gphStyle() {
  if (document.getElementById('gph-style')) return;
  var st = document.createElement('style'); st.id = 'gph-style';
  st.textContent = [
    'html.cl-gp .gph-anc{display:none!important}',
    'html.cl-gp #fb-status,html.cl-gp #clock{display:none!important}',
    'html.cl-gp #page-clientportal.on{display:flex;flex-direction:column}',
    'html.cl-gp #page-clientportal,html.cl-gp #page-clienthistorique{max-width:720px;margin-left:auto;margin-right:auto}',
    'html.cl-gp #gph-haut{order:1}html.cl-gp #cp-map-section{order:2;margin:14px 0 4px!important}html.cl-gp #gph-bas{order:3}',
    'html.cl-gp #cp-map-container{height:250px!important}',
    'html.cl-gp #page-clienthistorique .tw{display:none!important}',
    '.gph{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#101828;--gi:#101828;--gi2:#344054;--gi3:#667085;--gl:#eaecf0;--gg:var(--gold,#b8860b)}',
    '.gph button,.gph a{-webkit-tap-highlight-color:rgba(0,0,0,0)}',
    '.gph-bonjour{margin:2px 2px 14px}',
    '.gph-bonjour h1{font-size:26px;font-weight:800;letter-spacing:-.02em;margin:0;line-height:1.15;color:var(--gi)}',
    '.gph-bonjour p{margin:4px 0 0;color:var(--gi3);font-size:14.5px}',
    '.gph-ou{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:0 8px 0 16px;border-radius:16px;border:1px solid var(--gl);background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.05),0 6px 18px rgba(16,24,40,.07);font:inherit;font-size:17px;font-weight:700;color:var(--gi);cursor:pointer;text-align:left}',
    '.gph-ou>svg{color:var(--gi3);flex:0 0 auto}',
    '.gph-ou .t{flex:1;min-width:0}',
    '.gph-ou .b{display:flex;align-items:center;gap:6px;background:var(--gg);color:#fff;border-radius:12px;padding:11px 14px;font-size:14px;font-weight:800;white-space:nowrap}',
    '.gph-racc{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 4px;margin:0 -2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '.gph-racc::-webkit-scrollbar{display:none}',
    '.gph-chip{flex:0 0 auto;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--gl);background:#fff;color:var(--gi2);font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}',
    '.gph-chip svg{color:var(--gg)}',
    '.gph-st{font-size:12.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--gi3);margin:22px 4px 10px}',
    '.gph-carte{background:#fff;border:1px solid var(--gl);border-radius:20px;box-shadow:0 1px 2px rgba(16,24,40,.05),0 8px 24px rgba(16,24,40,.06);padding:16px;margin-top:18px}',
    '.gph-tete{display:flex;align-items:center;justify-content:space-between;gap:10px}',
    '.gph-etq{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--gi3)}',
    '.gph-pil{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;border-radius:999px;padding:5px 10px;white-space:nowrap;background:#f2f4f7;color:#344054}',
    '.gph-pil:before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}',
    '.gph-pil.o{background:#fffaeb;color:#93370d}.gph-pil.b{background:#eff8ff;color:#175cd3}.gph-pil.v{background:#ecfdf3;color:#067647}.gph-pil.r{background:#fef3f2;color:#b42318}',
    '.gph-quand{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;margin-top:10px}',
    '.gph-quand b{font-size:22px;font-weight:800;letter-spacing:-.01em;color:var(--gi)}',
    '.gph-dans{font-size:13px;font-weight:700;color:#067647;background:#ecfdf3;border-radius:999px;padding:3px 10px}',
    '.gph-pts{margin-top:12px}',
    '.gph-pt{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.35;color:var(--gi);overflow-wrap:anywhere}',
    '.gph-pt+.gph-pt{margin-top:9px}',
    '.gph-pt:before{content:"";flex:0 0 10px;height:10px;margin-top:5px;border-radius:50%;background:var(--gg)}',
    '.gph-pt.a:before{border-radius:2px;background:#15803d}',
    '.gph-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}',
    '.gph-meta span{font-size:12.5px;font-weight:600;color:var(--gi2);background:#f2f4f7;border-radius:8px;padding:5px 9px}',
    '.gph-meta span.px{background:#101828;color:#fff}',
    '.gph-etapes{display:flex;gap:4px;margin-top:14px}',
    '.gph-etapes div{flex:1;min-width:0;text-align:center;font-size:11px;font-weight:600;color:#98a2b3}',
    '.gph-etapes div:before{content:"";display:block;height:5px;border-radius:3px;background:var(--gl);margin-bottom:5px}',
    '.gph-etapes div.f{color:var(--gi2)}.gph-etapes div.f:before{background:#15803d}',
    '.gph-etapes div.i{color:#067647;font-weight:800}',
    '.gph-msg{margin-top:12px;padding:11px 13px;border-radius:12px;background:#f8fafc;border:1px solid var(--gl);font-size:13.5px;line-height:1.45;color:var(--gi2)}',
    '.gph-msg b{color:var(--gi)}',
    '.gph-msg.v{background:#ecfdf3;border-color:#abefc6;color:#067647}.gph-msg.v b{color:#085d3a}',
    '.gph-ch{display:flex;align-items:center;gap:12px;margin-top:12px;padding:12px;border-radius:14px;background:#f8fafc;border:1px solid var(--gl)}',
    '.gph-av{flex:0 0 44px;width:44px;height:44px;border-radius:50%;background:#101828;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}',
    '.gph-ch .i{flex:1;min-width:0}',
    '.gph-ch .n{font-weight:800;font-size:15.5px;color:var(--gi);overflow-wrap:anywhere}',
    '.gph-ch .v{font-size:13px;color:var(--gi3);margin-top:1px}',
    '.gph-plaque{display:inline-block;margin-top:5px;padding:1px 8px;border:1.5px solid #1f3a93;border-radius:5px;background:#fff;font:800 12.5px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;color:#111}',
    '.gph-rond{flex:0 0 46px;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;text-decoration:none;color:#fff;background:#15803d}',
    '.gph-rond.m{background:#101828}',
    '.gph-bt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;border-radius:14px;border:none;background:var(--gg);color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;margin-top:14px;text-decoration:none}',
    '.gph-bt.c{background:#fff;color:var(--gi);border:1px solid #d0d5dd}',
    '.gph-bt.p{background:#15803d}.gph-bt.e{background:#b42318}',
    '.gph-acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:8px;margin-top:10px}',
    '.gph-act{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:60px;padding:6px 4px;border-radius:12px;border:1px solid var(--gl);background:#fff;color:var(--gi2);font:inherit;font-size:12px;font-weight:600;cursor:pointer;text-align:center}',
    '.gph-act.r{color:#b42318}',
    '.gph-ligne{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;background:#fff;border:1px solid var(--gl);border-radius:16px;margin-bottom:8px;text-align:left;font:inherit;color:inherit;cursor:pointer}',
    '.gph-jour{flex:0 0 54px;text-align:center;border-radius:12px;background:#f2f4f7;padding:7px 4px}',
    '.gph-jour b{display:block;font-size:17px;font-weight:800;line-height:1.1;color:var(--gi)}',
    '.gph-jour small{display:block;font-size:10.5px;font-weight:700;color:var(--gi3);text-transform:uppercase;letter-spacing:.03em}',
    '.gph-ligne .c{flex:1;min-width:0}',
    '.gph-ligne .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:15px;font-weight:800;color:var(--gi)}',
    '.gph-ligne .r{font-size:13px;color:var(--gi3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px}',
    '.gph-ligne>svg{color:#98a2b3;flex:0 0 auto}',
    '.gph-vide{background:#fff;border:1px dashed #d0d5dd;border-radius:20px;padding:22px 18px;margin-top:18px;text-align:center}',
    '.gph-vide b{display:block;font-size:17px;font-weight:800;color:var(--gi)}',
    '.gph-vide p{margin:6px 0 0;font-size:14px;color:var(--gi3);line-height:1.45}',
    '.gph-atouts{display:grid;gap:8px;margin-top:14px;text-align:left}',
    '.gph-atouts div{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--gi2)}',
    '.gph-atouts svg{color:#15803d;flex:0 0 auto}',
    '.gph-noter{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin-top:14px;padding:13px 14px;border-radius:16px;border:1px solid #fedf89;background:#fffaeb;font:inherit;color:inherit;text-align:left;cursor:pointer}',
    '.gph-noter b{display:block;font-size:14.5px;font-weight:800;color:var(--gi)}',
    '.gph-noter small{display:block;font-size:12.5px;color:var(--gi3);margin-top:2px}',
    '.gph-noter .e{display:flex;gap:1px;color:#b8860b;flex:0 0 auto}',
    '.gph-aide{display:flex;align-items:center;gap:12px;padding:13px 14px;background:#fff;border:1px solid var(--gl);border-radius:16px;margin-top:16px;text-decoration:none;color:inherit}',
    '.gph-aide .ic{flex:0 0 40px;height:40px;border-radius:12px;background:#ecfdf3;color:#15803d;display:flex;align-items:center;justify-content:center}',
    '.gph-aide .tx{flex:1;min-width:0}',
    '.gph-aide b{display:block;font-size:14.5px;font-weight:800;color:var(--gi)}.gph-aide small{display:block;color:var(--gi3);font-size:13px;margin-top:1px}',
    '.gph-aide .ap{font-size:13.5px;font-weight:800;color:#15803d;white-space:nowrap}',
    '.gph-hc{background:#fff;border:1px solid var(--gl);border-radius:16px;padding:14px;margin-bottom:10px}',
    '.gph-hc .top{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer}',
    '.gph-hc .d{font-size:14.5px;font-weight:800;color:var(--gi)}',
    '.gph-hc .bas{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:10px}',
    '.gph-hc .qui{font-size:13px;color:var(--gi3);min-width:0;overflow-wrap:anywhere}',
    '.gph-hc .prix{font-size:17px;font-weight:800;color:var(--gi);white-space:nowrap}',
    '.gph-hacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--gl)}',
    '.gph-hbt{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 13px;border-radius:11px;border:1px solid #d0d5dd;background:#fff;color:var(--gi2);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
    '.gph-hbt.o{border-color:#e9c46a;color:#8a6406;background:#fffdf5}',
    '.gph-hinfo{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 6px;font-size:13.5px;font-weight:700;color:#8a6406}',
    '.gph-ov{position:fixed;inset:0;z-index:99990;background:rgba(16,24,40,.55);display:flex;align-items:flex-end;justify-content:center}',
    '.gph-feuille{background:#fff;width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px))}',
    '.gph-ident{display:flex;align-items:center;gap:12px;padding:2px 4px 14px}',
    '.gph-ident .gph-av{flex-basis:52px;width:52px;height:52px;font-size:18px}',
    '.gph-ident b{display:block;font-size:18px;font-weight:800;color:var(--gi);overflow-wrap:anywhere}',
    '.gph-ident small{display:block;font-size:13px;color:var(--gi3);overflow-wrap:anywhere}',
    '.gph-fx{margin-left:auto;flex:0 0 44px;width:44px;height:44px;border-radius:12px;border:1px solid var(--gl);background:#f8fafc;color:var(--gi2);display:flex;align-items:center;justify-content:center;cursor:pointer}',
    '.gph-row{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 4px;background:none;border:none;border-top:1px solid var(--gl);font:inherit;text-align:left;color:inherit;cursor:pointer;text-decoration:none}',
    '.gph-row .ic{flex:0 0 40px;height:40px;border-radius:12px;background:#f2f4f7;display:flex;align-items:center;justify-content:center;color:var(--gi2)}',
    '.gph-row .tx{flex:1;min-width:0}',
    '.gph-row b{display:block;font-size:15px;font-weight:700;color:var(--gi)}.gph-row small{display:block;color:var(--gi3);font-size:12.5px;margin-top:1px}',
    '.gph-row>svg{color:#98a2b3;flex:0 0 auto}',
    '.gph-row.r b{color:#b42318}.gph-row.r .ic{background:#fef3f2;color:#b42318}',
    '.gph-row select{font:inherit;font-size:14px;font-weight:600;color:var(--gi);border:1px solid #d0d5dd;border-radius:10px;background:#fff;padding:9px 10px;min-height:44px}',
    '.gph-tabs{display:none}',
    '@media (max-width:900px){',
    'html.cl-gp .gph-tabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;background:#fff;border-top:1px solid #eaecf0;box-shadow:0 -4px 16px rgba(16,24,40,.05);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));justify-content:space-around;align-items:flex-end}',
    'html.cl-gp .content{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}',
    'html.cl-gp .toast{bottom:calc(92px + env(safe-area-inset-bottom,0px))}',
    'html.cl-gp #msg-wrap{height:calc(100vh - 200px - env(safe-area-inset-bottom,0px))!important}',
    '}',
    '.gph-tab{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:50px;background:none;border:none;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:11px;font-weight:600;color:#667085;cursor:pointer;position:relative;padding:0}',
    '.gph-tab.on{color:#101828;font-weight:800}',
    '.gph-tab.on svg{color:var(--gold,#b8860b)}',
    '.gph-tab.plus{flex:0 0 78px;color:#101828;font-weight:800}',
    '.gph-tab.plus .rd{width:54px;height:54px;margin-top:-24px;border-radius:50%;background:var(--gold,#b8860b);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(184,134,11,.35);border:3px solid #fff}',
    '.gph-pastille{position:absolute;top:2px;left:calc(50% + 6px);min-width:17px;height:17px;border-radius:9px;background:#d92d20;color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 4px}'
  ].join('\n');
  document.head.appendChild(st);
}
// ── Petits outils ──────────────────────────────────────────────────────────
function gphP2(n) { return String(n).padStart(2, '0'); }
function gphDate(c) { var m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/.exec(String((c && c.datetime) || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null; }
function gphHeure(d) { return d ? gphP2(d.getHours()) + ':' + gphP2(d.getMinutes()) : '—'; }
function gphEcartJours(d) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
function gphJour(d) {
  if (!d) return '—';
  var n = gphEcartJours(d);
  if (n === 0) return gphT('Aujourd\'hui', 'Today');
  if (n === 1) return gphT('Demain', 'Tomorrow');
  if (n === -1) return gphT('Hier', 'Yesterday');
  try { return d.toLocaleDateString(gphLoc(), { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return gphP2(d.getDate()) + '/' + gphP2(d.getMonth() + 1); }
}
function gphDans(d) {
  if (!d) return '';
  var min = Math.round((d.getTime() - Date.now()) / 60000);
  if (min < -5 || min > 24 * 60) return '';
  if (min <= 0) return gphT('maintenant', 'now');
  if (min < 60) return gphT('dans ' + min + ' min', 'in ' + min + ' min');
  var h = Math.floor(min / 60), r = min % 60;
  return gphT('dans ' + h + ' h' + (r ? ' ' + gphP2(r) : ''), 'in ' + h + ' h' + (r ? ' ' + gphP2(r) : ''));
}
function gphPrix(c) { var p = parseFloat(c && c.prix); return p > 0 ? p.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €' : ''; }
function gphVeh(c) { var v = { berline: gphT('Berline', 'Sedan'), eco: gphT('Éco', 'Eco'), van: 'Van', sprinter: 'Sprinter', bus: 'Bus', pmr: 'PMR', limousine: 'Limousine', classes: gphT('Classe S', 'S-Class') }; return v[c && c.vehicule] || ''; }
// Statut dit avec les mots du client (les libellés du dispatch restent ceux du dispatch).
function gphStatut(st) {
  var M = {
    nouvelle: ['o', gphT('Demande envoyée', 'Request sent')], en_attente: ['o', gphT('Demande envoyée', 'Request sent')], a_confirmer: ['o', gphT('Demande envoyée', 'Request sent')],
    offre_en_cours: ['o', gphT('Recherche du chauffeur', 'Finding your driver')], offre_ouverte: ['o', gphT('Recherche du chauffeur', 'Finding your driver')], offre_prioritaire: ['o', gphT('Recherche du chauffeur', 'Finding your driver')],
    attribuee: ['b', gphT('Confirmé', 'Confirmed')], acceptee: ['b', gphT('Confirmé', 'Confirmed')], confirmee: ['b', gphT('Confirmé', 'Confirmed')],
    en_route: ['v', gphT('Chauffeur en route', 'Driver on the way')], sur_place: ['v', gphT('Chauffeur sur place', 'Driver has arrived')], onboard: ['v', gphT('En course', 'On trip')],
    depose: ['', gphT('Terminé', 'Completed')], terminee: ['', gphT('Terminé', 'Completed')], payee: ['', gphT('Terminé', 'Completed')], facturee: ['', gphT('Terminé', 'Completed')],
    annulee: ['r', gphT('Annulé', 'Cancelled')], noshow: ['r', gphT('Non présenté', 'No-show')], no_show: ['r', gphT('Non présenté', 'No-show')], refusee: ['r', gphT('Refusé', 'Declined')]
  };
  var x = M[st] || ['', st || '—'];
  return '<span class="gph-pil ' + x[0] + '">' + E(x[1]) + '</span>';
}
function gphEtapes(st) {
  var ordre = { nouvelle: 0, en_attente: 0, a_confirmer: 0, offre_en_cours: 0, offre_ouverte: 0, offre_prioritaire: 0, attribuee: 1, acceptee: 1, confirmee: 1, en_route: 2, sur_place: 3, onboard: 4, depose: 4 };
  var i = ordre[st]; if (i == null) return '';
  var noms = [gphT('Demande', 'Request'), gphT('Confirmé', 'Confirmed'), gphT('En route', 'On the way'), gphT('Sur place', 'Arrived'), gphT('À bord', 'On board')];
  return '<div class="gph-etapes">' + noms.map(function (n, k) { return '<div class="' + (k < i ? 'f' : (k === i ? 'f i' : '')) + '"' + (k === i ? ' aria-current="step"' : '') + '>' + E(n) + '</div>'; }).join('') + '</div>';
}
// Numéro d'assistance : celui du bandeau déjà présent dans la page.
function gphAssistance() {
  var tel = '0033164395554';
  if (SESSION && SESSION.isGClient) { tel = String(SESSION.socTel || '').replace(/[^\d+]/g, ''); if (!tel) return { tel: '', aff: '' }; }     // c73
  else { try { var a = document.querySelector('#page-clientportal > a[href^="tel:"]'); if (a) tel = String(a.getAttribute('href')).replace(/^tel:/, '').replace(/[^\d+]/g, '') || tel; } catch (e) {} }
  var nat = tel.replace(/^(\+|00)33/, '0');
  var aff = /^0\d{9}$/.test(nat) ? nat.replace(/(\d\d)(?=\d)/g, '$1 ') : tel;
  return { tel: tel, aff: aff };
}
// ── Raccourcis de destination ──────────────────────────────────────────────
function gphRaccourcis(mes) {
  var liste = [], vus = {};
  var cle = function (a) { return String(a || '').trim().toLowerCase().replace(/\s+/g, ' '); };
  try { (clGetFavoris() || []).slice(0, 4).forEach(function (f) { if (!f || !f.address || vus[cle(f.address)]) return; vus[cle(f.address)] = 1; liste.push({ ic: /dom|maison|home/i.test(f.label || '') ? 'maison' : 'etoile', nom: f.label || String(f.address).split(',')[0], a: f.address, lat: f.lat || '', lng: f.lng || '' }); }); } catch (e) {}
  // Les deux dernières destinations déjà utilisées.
  var rec = 0;
  (mes || []).slice().sort(function (x, y) { return String(y.datetime || '').localeCompare(String(x.datetime || '')); }).forEach(function (c) {
    var a = String((c && c.arrivee) || '').trim(); if (rec >= 2 || a.length < 4 || vus[cle(a)]) return;
    vus[cle(a)] = 1; rec++; liste.push({ ic: 'horloge', nom: a.split(',')[0].slice(0, 26), a: a, lat: c.dropLat || '', lng: c.dropLng || '' });
  });
  [['avion', gphT('Aéroport CDG', 'CDG Airport'), 'Aéroport Paris-Charles de Gaulle (CDG), Roissy-en-France'],
   ['avion', gphT('Aéroport d\'Orly', 'Orly Airport'), 'Aéroport de Paris-Orly (ORY), Orly'],
   ['parc', 'Disneyland Paris', 'Disneyland Paris, Chessy'],
   ['train', gphT('Gare de Chessy', 'Chessy station'), 'Gare de Marne-la-Vallée Chessy, Chessy'],
   ['train', 'Gare de Lyon', 'Gare de Lyon, Paris'],
   ['train', 'Gare du Nord', 'Gare du Nord, Paris']
  ].forEach(function (x) { if (vus[cle(x[2])]) return; liste.push({ ic: x[0], nom: x[1], a: x[2], lat: '', lng: '' }); });
  return liste.slice(0, 10);
}
// Ouvre la réservation avec la destination déjà remplie.
window.clGPVers = function (i) {
  var r = (window._gphRacc || [])[i]; if (!r) return;
  try { openClientBooking(); } catch (e) { return; }
  setTimeout(function () {
    try {
      var arr = document.getElementById('cb-arr'), dep = document.getElementById('cb-dep');
      if (arr) { arr.value = r.a; if (arr.dataset) { arr.dataset.lat = r.lat || ''; arr.dataset.lng = r.lng || ''; } }
      try { if (typeof cbEstimatePrix === 'function' && dep && (dep.value || '').trim()) cbEstimatePrix(); } catch (e) {}
      if (dep && !(dep.value || '').trim()) { try { dep.focus(); } catch (e) {} }
    } catch (e) {}
  }, 260);
};
// ── Bloc « chauffeur » du prochain transfert ───────────────────────────────
function gphChauffeur(c) {
  var d = null; try { d = getDriverContactInfo(c); } catch (e) {}
  if (!d) return '';
  if (d.masque) return '<div class="gph-msg"><b>' + E(gphT('Chauffeur attribué.', 'Driver assigned.')) + '</b> '
    + (d.chat ? E(gphT('Il a accepté votre course : vous pouvez déjà lui écrire. ', 'Your driver has accepted the ride: you can already message them. ')) : '')
    + E(gphT('Son nom, sa plaque et son téléphone s\'affichent dès qu\'il est en route vers vous.', 'Name, plate and phone number appear as soon as the driver is on the way.'))
    + (d.chat ? '<div style="margin-top:10px"><button type="button" id="gph-ecrire" onclick="openDriverChatFromClient(\'' + JA(d.cid) + '\',\'' + JA(gphT('Votre chauffeur', 'Your driver')) + '\')" style="display:inline-flex;align-items:center;gap:8px;background:#101828;color:#fff;border:none;border-radius:12px;padding:10px 14px;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit">' + gphI('bulle', 18) + E(gphT('Écrire au chauffeur', 'Message the driver')) + '</button></div>' : '')
    + '</div>';
  var nom = String(d.name || '').trim(); if (!nom) return '';
  var ini = nom.split(/\s+/).map(function (x) { return x.charAt(0); }).join('').slice(0, 2).toUpperCase();
  var veh = ((d.marque || '') + (d.modele ? ' ' + d.modele : '') + (d.couleur ? ' · ' + d.couleur : '')).trim();
  var tel = (d.tel && !d.apres) ? String(d.tel).replace(/[^\d+]/g, '') : '';
  return '<div class="gph-ch"><div class="gph-av">' + chAv({ photo: d.photo }, ini) + '</div><div class="i"><div class="n">' + E(nom) + '</div>'
    + (veh ? '<div class="v">' + E(veh) + '</div>' : '')
    + (d.immat ? '<span class="gph-plaque">' + E(d.immat) + '</span>' : '') + '</div>'
    + (tel ? '<a class="gph-rond" href="tel:' + E(tel) + '" aria-label="' + E(gphT('Appeler le chauffeur', 'Call the driver')) + '">' + gphI('tel', 20) + '</a>' : '')
    + (d.cid ? '<button type="button" class="gph-rond m" onclick="openDriverChatFromClient(\'' + JA(d.cid) + '\',\'' + JA(nom) + '\')" aria-label="' + E(gphT('Écrire au chauffeur', 'Message the driver')) + '">' + gphI('bulle', 20) + '</button>' : '')
    + '</div>';
}
// c74 : transfert déjà payé — mention claire (le client peut la montrer au chauffeur).
function gphPayeCarte(c) { return !!c && (c.paiement_mode === 'carte_en_ligne' || c.paiement_methode === 'carte' || c.mode_paiement === 'carte' || !!c.stripe_payment_intent); }
function gphPaye(c) { return '<div class="gph-msg v"><b>✓ ' + E(gphPayeCarte(c) ? gphT('Payé par carte', 'Paid by card') : gphT('Payé', 'Paid')) + '</b></div>'; }
// ── Carte « Prochain transfert » ───────────────────────────────────────────
function gphHero(c) {
  var d = gphDate(c), id = JA(c._id), st = c.statut;
  var dans = gphDans(d);
  var meta = [];
  if (gphVeh(c)) meta.push(E(gphVeh(c)));
  if (c.pax) meta.push(E(c.pax + ' ' + gphT('pers.', 'pax')));
  if (parseInt(c.bags || c.bagages, 10) > 0) meta.push(E((c.bags || c.bagages) + ' ' + gphT('bagage(s)', 'bag(s)')));
  if (c.vol) meta.push(E(gphT('Vol ', 'Flight ') + c.vol));
  if (c.ref) meta.push(E(c.ref));
  var prix = gphPrix(c);
  var msg = '';
  if (st === 'nouvelle' || st === 'en_attente' || st === 'a_confirmer') msg = '<div class="gph-msg"><b>' + E(gphT('Demande bien reçue.', 'Request received.')) + '</b> ' + E(gphT('Un chauffeur va vous être attribué sous peu.', 'A driver will be assigned shortly.')) + '</div>';
  else if (/^offre_/.test(st)) msg = '<div class="gph-msg"><b>' + E(gphT('Recherche en cours.', 'Searching.')) + '</b> ' + E(gphT('Votre demande est proposée au chauffeur le plus proche.', 'Your request is being offered to the nearest driver.')) + '</div>';
  else if (st === 'en_route') msg = '<div class="gph-msg v"><b>' + E(gphT('Votre chauffeur est en route.', 'Your driver is on the way.')) + '</b>' + (c.etaMinutes ? ' ' + E(gphT('Arrivée estimée dans environ ' + c.etaMinutes + ' min.', 'Estimated arrival in about ' + c.etaMinutes + ' min.')) : '') + '</div>';
  else if (st === 'sur_place') msg = '<div class="gph-msg v"><b>' + E(gphT('Votre chauffeur est arrivé.', 'Your driver has arrived.')) + '</b> ' + E(gphT('Il vous attend au point de prise en charge.', 'He is waiting at the pickup point.')) + '</div>';
  else if (st === 'onboard') msg = '<div class="gph-msg v"><b>' + E(gphT('Bon trajet !', 'Enjoy your ride!')) + '</b></div>';
  // c75 : demande de modification envoyée au gérant, pas encore traitée.
  try { if (clGcModifEnAttente(c)) msg += '<div class="gph-msg" id="gph-modif"><b>✏️ ' + E(gphT('Modification demandée.', 'Change requested.')) + '</b> ' + E(gphT('En attente de la réponse de ', 'Waiting for an answer from ') + clGcSoc() + '.') + '</div>'; } catch (e) {}
  // Mêmes conditions que l'ancienne carte du client particulier.
  var canEdit = ['nouvelle', 'attribuee'].indexOf(st) >= 0;
  var canCancel = ['nouvelle', 'en_attente', 'offre_en_cours', 'attribuee', 'acceptee', 'en_route', 'sur_place'].indexOf(st) >= 0;
  var payFail = c.paiement_statut === 'échoué';
  var payPend = c.paiement_statut === 'en_attente' || (!c.paiement_statut && c.stripe_payment_intent);
  var dejaPayee = false; try { dejaPayee = stripeCoursePayee(c); } catch (e) {}
  var payCarte = !payFail && !payPend && !dejaPayee && parseFloat(c.prix) > 0 && ['annulee', 'noshow'].indexOf(st) < 0;
  var payer = payFail ? '<button type="button" class="gph-bt e" onclick="retryStripePayment(\'' + id + '\')">' + gphI('carte', 20) + E(t('retry_payment')) + '</button>'
    : payPend ? '<button type="button" class="gph-bt p" onclick="retryStripePayment(\'' + id + '\')">' + gphI('carte', 20) + E(t('pay_now')) + '</button>'
    : (payCarte && typeof clPayerCourse === 'function') ? '<button type="button" class="gph-bt c" onclick="clPayerCourse(\'' + id + '\')">' + gphI('carte', 20) + E(gphT('Payer par carte', 'Pay by card')) + '</button>' : (dejaPayee ? gphPaye(c) : '');
  var acts = '<button type="button" class="gph-act" onclick="clPartagerCourse(\'' + id + '\')">' + gphI('partage', 20) + E(gphT('Partager', 'Share')) + '</button>';
  if (st !== 'onboard' && (c.depart || c.lieu)) acts += '<button type="button" class="gph-act" onclick="openNav(\'gmaps\',' + (parseFloat(c.pickupLat) || 'null') + ',' + (parseFloat(c.pickupLng) || 'null') + ',\'' + JA(c.depart || c.lieu || '') + '\')">' + gphI('cap', 20) + E(gphT('Rendez-vous', 'Meeting point')) + '</button>';
  if (canEdit) acts += '<button type="button" class="gph-act" onclick="openEditBooking(\'' + id + '\')">' + gphI('crayon', 20) + E(gphT('Modifier', 'Edit')) + '</button>';
  if (canCancel) acts += '<button type="button" class="gph-act r" onclick="openCancelCourseModal(\'' + id + '\')">' + gphI('croix', 20) + E(gphT('Annuler', 'Cancel')) + '</button>';
  return '<div class="gph-carte"><div class="gph-tete"><span class="gph-etq">' + E(gphT('Prochain transfert', 'Next ride')) + '</span>' + gphStatut(st) + '</div>'
    + '<div class="gph-quand"><b>' + E(gphJour(d)) + ' · ' + E(gphHeure(d)) + '</b>' + (dans ? '<span class="gph-dans">' + E(dans) + '</span>' : '') + '</div>'
    + '<div class="gph-pts"><div class="gph-pt">' + E(c.depart || c.lieu || '—') + '</div><div class="gph-pt a">' + E(c.arrivee || c.duree || '—') + '</div></div>'
    + '<div class="gph-meta">' + meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + (prix ? '<span class="px">' + E(prix) + '</span>' : '') + '</div>'
    + gphEtapes(st) + msg + gphChauffeur(c) + payer
    + '<button type="button" class="gph-bt" onclick="openClientCourseDetail(\'' + id + '\')">' + E(gphT('Voir le détail', 'View details')) + '</button>'
    + '<div class="gph-acts">' + acts + '</div></div>';
}
function gphLigne(c) {
  var d = gphDate(c);
  var mois = '—', jour = '—';
  try { if (d) { jour = String(d.getDate()); mois = d.toLocaleDateString(gphLoc(), { month: 'short' }).replace('.', ''); } } catch (e) {}
  return '<button type="button" class="gph-ligne" onclick="openClientCourseDetail(\'' + JA(c._id) + '\')">'
    + '<div class="gph-jour"><b>' + E(jour) + '</b><small>' + E(mois) + '</small></div>'
    + '<div class="c"><div class="h"><span>' + E(gphJour(d) + ' · ' + gphHeure(d)) + '</span>' + gphStatut(c.statut) + '</div>'
    + '<div class="r">' + E(c.depart || c.lieu || '—') + ' → ' + E(c.arrivee || c.duree || '—') + '</div></div>' + gphI('fleche', 18) + '</button>';
}
// Marque une fois les anciens blocs de l'accueil : ils restent dans la page, masqués.
function gphMarquer() {
  var page = document.getElementById('page-clientportal'); if (!page || page.dataset.gph === '1') return;
  var enfantDe = function (el) { while (el && el.parentElement !== page) el = el.parentElement; return el; };
  [document.getElementById('cp-company-name'), page.querySelector(':scope > a[href^="tel:"]'), document.getElementById('cp-total'), document.getElementById('cp-active-list')].forEach(function (el) {
    var b = el && (el.parentElement === page ? el : enfantDe(el)); if (b && b.id !== 'cp-map-section') b.classList.add('gph-anc');
  });
  page.dataset.gph = '1';
}
function gphPoser(el, html) { if (el && el.__gph !== html) { el.innerHTML = html; el.__gph = html; } }
// ── Accueil ────────────────────────────────────────────────────────────────
function clGPRendre(mes) {
  if (!clGPSync()) return;
  mes = mes || [];
  var page = document.getElementById('page-clientportal'); if (!page) return;
  gphMarquer();
  var haut = document.getElementById('gph-haut'), bas = document.getElementById('gph-bas');
  if (!haut) { haut = document.createElement('div'); haut.id = 'gph-haut'; haut.className = 'gph'; page.insertBefore(haut, page.firstElementChild ? page.firstElementChild.nextSibling : null); }   // après l'ancien en-tête, qui garde ses styles
  if (!bas) { bas = document.createElement('div'); bas.id = 'gph-bas'; bas.className = 'gph'; page.appendChild(bas); }
  var FINIS = ['terminee', 'annulee', 'noshow', 'no_show', 'payee', 'facturee', 'refusee'];
  var EN_COURS = ['en_route', 'sur_place', 'onboard'];
  var limite = Date.now() - 6 * 3600000;
  var rang = function (c) { if (EN_COURS.indexOf(c.statut) >= 0) return 0; var d = gphDate(c); return (d && d.getTime() >= limite) ? 1 : 2; };
  var aVenir = mes.filter(function (c) { return c && FINIS.indexOf(c.statut) < 0; }).sort(function (a, b) { return (rang(a) - rang(b)) || String(a.datetime || '').localeCompare(String(b.datetime || '')); });
  var prenom = String((SESSION && SESSION.name) || '').trim().split(/\s+/)[0] || '';
  var racc = window._gphRacc = gphRaccourcis(mes);
  var h = '<div class="gph-bonjour"><h1>' + E(gphT('Bonjour', 'Hello')) + (prenom ? ' ' + E(prenom) : '') + '</h1><p>' + E(gphT('Réservez votre prochain transfert.', 'Book your next ride.')) + '</p></div>'
    + '<button type="button" class="gph-ou" onclick="openClientBooking()">' + gphI('loupe', 22) + '<span class="t">' + E(gphT('Où allez-vous ?', 'Where to?')) + '</span><span class="b">' + E(gphT('Réserver', 'Book')) + '</span></button>'
    + '<div class="gph-racc">' + racc.map(function (r, i) { return '<button type="button" class="gph-chip" onclick="clGPVers(' + i + ')">' + gphI(r.ic, 18) + E(r.nom) + '</button>'; }).join('') + '</div>';
  // Dernier trajet terminé non noté (moins de 14 jours).
  try {
    var aNoter = mes.filter(function (c) { var d = gphDate(c); return c && ['terminee', 'payee', 'facturee'].indexOf(c.statut) >= 0 && c.chauffeur && !clHasRated(c._id) && d && (Date.now() - d.getTime()) < 14 * 86400000; })
      .sort(function (a, b) { return String(b.datetime || '').localeCompare(String(a.datetime || '')); })[0];
    if (aNoter) {
      var e5 = ''; for (var k = 0; k < 5; k++) e5 += gphI('etoile', 20);
      h += '<button type="button" class="gph-noter" onclick="clNoterChauffeur(\'' + JA(aNoter._id) + '\')"><span><b>' + E(gphT('Comment s\'est passé votre trajet ?', 'How was your ride?')) + '</b><small>' + E(gphJour(gphDate(aNoter)) + ' · ' + String(aNoter.chauffeur).split(/\s+/)[0]) + '</small></span><span class="e">' + e5 + '</span></button>';
    }
  } catch (e) {}
  if (aVenir.length) h += gphHero(aVenir[0]);
  else h += '<div class="gph-vide"><b>' + E(gphT('Aucun transfert à venir', 'No upcoming ride')) + '</b><p>' + E(gphT('Réservez en quelques secondes : adresse, véhicule, date.', 'Book in seconds: address, vehicle, date.')) + '</p>'
    + '<button type="button" class="gph-bt" onclick="openClientBooking()">' + gphI('plus', 20) + E(gphT('Réserver un transfert', 'Book a ride')) + '</button>'
    + '<div class="gph-atouts"><div>' + gphI('repere', 18) + E(gphT('Suivi de votre chauffeur en direct', 'Live driver tracking')) + '</div><div>' + gphI('bulle', 18) + E(gphT('Messagerie avec votre chauffeur', 'Chat with your driver')) + '</div><div>' + gphI('tel', 18) + E(gphT('Assistance 24h/24 · 7j/7', 'Support 24/7')) + '</div></div></div>';
  gphPoser(haut, h);
  var b = '';
  if (aVenir.length > 1) b += '<div class="gph-st">' + E(gphT('Autres transferts à venir', 'Other upcoming rides')) + '</div>' + aVenir.slice(1, 13).map(gphLigne).join('');
  var as = gphAssistance();
  if (as.tel) b += '<a class="gph-aide" href="tel:' + E(as.tel) + '"><span class="ic">' + gphI('tel', 20) + '</span><span class="tx"><b>' + E(gphT('Assistance 24h/24 · 7j/7', 'Support 24/7')) + '</b><small>' + E(as.aff) + '</small></span><span class="ap">' + E(gphT('Appeler', 'Call')) + '</span></a>';
  gphPoser(bas, b);
  try { clGPHistorique(mes); } catch (e) {}
}
window.clGPRendre = clGPRendre;
// ── Historique en cartes ───────────────────────────────────────────────────
function clGPHistorique(mes) {
  var page = document.getElementById('page-clienthistorique'); if (!page) return;
  var tw = page.querySelector('.tw'); if (!tw) return;
  var box = document.getElementById('gph-hist');
  if (!box) { box = document.createElement('div'); box.id = 'gph-hist'; box.className = 'gph'; box.style.padding = '14px'; tw.parentElement.insertBefore(box, tw); }
  // c73 : session passée par l'espace pro avant d'être reconnue « particulier » → titre et filtre du particulier.
  try { var _fl = document.getElementById('cp-filter'); if (_fl && _fl.dataset.partnerOpts && _fl.dataset.optsOrigine) { _fl.innerHTML = _fl.dataset.optsOrigine; delete _fl.dataset.partnerOpts; }
        var _st = page.querySelector('.sec-t'); if (_st && _st.dataset.origine) { _st.innerHTML = _st.dataset.origine; delete _st.dataset.origine; } } catch (e) {}
  var f = ''; try { f = document.getElementById('cp-filter').value || ''; } catch (e) {}
  var hist = (mes || []).filter(function (c) { return c && ['terminee', 'annulee', 'noshow', 'payee', 'facturee'].indexOf(c.statut) >= 0 && (!f || c.statut === f); })
    .sort(function (a, b) { return String(b.datetime || '').localeCompare(String(a.datetime || '')); });
  if (!hist.length) { gphPoser(box, '<div class="gph-vide" style="margin-top:0"><b>' + E(gphT('Aucun trajet pour le moment', 'No rides yet')) + '</b><p>' + E(gphT('Vos trajets terminés apparaîtront ici, avec leur reçu.', 'Your completed rides will appear here, with their receipt.')) + '</p></div>'); return; }
  gphPoser(box, hist.map(function (c) {
    try {
      var d = gphDate(c), id = JA(c._id), fini = ['terminee', 'facturee', 'payee'].indexOf(c.statut) >= 0, prix = gphPrix(c);
      var qui = [gphVeh(c), c.chauffeur ? String(c.chauffeur) : ''].filter(Boolean).join(' · ');
      var acts = '';
      if (fini) acts += '<button type="button" class="gph-hbt" onclick="generateCourseReceipt(\'' + id + '\')">' + gphI('recu', 18) + E(gphT('Reçu', 'Receipt')) + '</button>';
      acts += '<button type="button" class="gph-hbt" onclick="reproduceCourse(\'' + id + '\')">' + gphI('refaire', 18) + E(gphT('Réserver à nouveau', 'Book again')) + '</button>';
      if (fini && c.chauffeur) {
        if (clHasRated(c._id)) acts += '<span class="gph-hinfo">' + gphI('etoile', 18) + E(clRatingOf(c._id) + '/5') + '</span>';
        else acts += '<button type="button" class="gph-hbt o" onclick="clNoterChauffeur(\'' + id + '\')">' + gphI('etoile', 18) + E(gphT('Noter', 'Rate')) + '</button>';
        if (c.pourboireClient) acts += '<span class="gph-hinfo">' + E(gphT('Pourboire ', 'Tip ') + c.pourboireClient + ' € · ' + gphT('merci', 'thank you')) + '</span>';
        else acts += '<button type="button" class="gph-hbt o" onclick="clPourboire(\'' + id + '\')">' + E(gphT('Pourboire', 'Tip')) + '</button>';
      }
      return '<div class="gph-hc"><div class="top" onclick="openClientCourseDetail(\'' + id + '\')"><span class="d">' + E(gphJour(d) + ' · ' + gphHeure(d)) + '</span>' + gphStatut(c.statut) + '</div>'
        + '<div class="gph-pts" onclick="openClientCourseDetail(\'' + id + '\')" style="cursor:pointer"><div class="gph-pt">' + E(c.depart || c.lieu || '—') + '</div><div class="gph-pt a">' + E(c.arrivee || c.duree || '—') + '</div></div>'
        + '<div class="bas"><span class="qui">' + E(qui) + '</span>' + (prix ? '<span class="prix">' + E(prix) + '</span>' : '') + '</div>'
        + '<div class="gph-hacts">' + acts + '</div></div>';
    } catch (e) { return ''; }
  }).join(''));
}
window.clGPHistorique = clGPHistorique;
// ── Barre d'onglets ────────────────────────────────────────────────────────
function gphOngletActif() {
  var bar = document.getElementById('gph-tabs'); if (!bar) return;
  var on = document.querySelector('.page.on'); var id = on ? on.id : '';
  var actif = id === 'page-clienthistorique' ? 'h' : (id === 'page-messagerie' ? 'm' : (id === 'page-clientportal' ? 'a' : ''));
  bar.querySelectorAll('.gph-tab').forEach(function (b) { var x = b.dataset.o === actif; b.classList.toggle('on', x); if (x) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  // Messages non lus : même compteur que l'ancien bouton de l'accueil.
  try {
    var src = document.getElementById('cp-msg-badge'), bm = bar.querySelector('[data-o="m"]'), p = bm.querySelector('.gph-pastille');
    var n = (src && src.style.display !== 'none') ? String(src.textContent || '').trim() : '';
    if (n && !p) { p = document.createElement('span'); p.className = 'gph-pastille'; bm.appendChild(p); }
    if (p) { if (n) p.textContent = n; else p.remove(); }
  } catch (e) {}
}
window.clGPOnglet = function (o) {
  try {
    if (o === 'a') gp('clientportal', document.querySelector('.ni[data-p="clientportal"]'));
    else if (o === 'h') gp('clienthistorique', document.querySelector('.ni[data-p="clienthistorique"]'));
    else if (o === 'm') gp('messagerie', document.querySelector('.ni[data-p="messagerie"]'));
    else if (o === 'r') openClientBooking();
    else if (o === 'c') clGPCompte();
    if (o !== 'r' && o !== 'c') { try { window.scrollTo(0, 0); } catch (e) {} }
  } catch (e) {}
  gphOngletActif();
};
// Active ou retire le mode « grand public » selon le compte connecté.
function clGPSync() {
  var on = clGP();
  try { document.documentElement.classList.toggle('cl-gp', on); } catch (e) {}
  var bar = document.getElementById('gph-tabs');
  if (!on) { if (bar) bar.remove(); var ov = document.getElementById('gph-compte-ov'); if (ov) ov.remove(); return false; }
  gphStyle();
  var sig = gphLoc();
  if (bar && bar.dataset.l !== sig) { bar.remove(); bar = null; }
  if (!bar) {
    bar = document.createElement('nav'); bar.id = 'gph-tabs'; bar.className = 'gph-tabs'; bar.dataset.l = sig; bar.setAttribute('aria-label', gphT('Navigation principale', 'Main navigation'));
    var o = function (c, ic, nom) { return '<button type="button" class="gph-tab" data-o="' + c + '" onclick="clGPOnglet(\'' + c + '\')">' + gphI(ic, 22) + '<span>' + E(nom) + '</span></button>'; };
    bar.innerHTML = o('a', 'maison', gphT('Accueil', 'Home')) + o('h', 'horloge', gphT('Historique', 'History'))
      + '<button type="button" class="gph-tab plus" data-o="r" onclick="clGPOnglet(\'r\')" aria-label="' + E(gphT('Nouvelle réservation', 'New booking')) + '"><span class="rd">' + gphI('plus', 26) + '</span><span>' + E(gphT('Réserver', 'Book')) + '</span></button>'
      + o('m', 'bulle', gphT('Messages', 'Messages')) + o('c', 'personne', gphT('Compte', 'Account'));
    document.body.appendChild(bar);
  }
  if (!window._gphEcoute) { window._gphEcoute = true; document.addEventListener('click', function () { setTimeout(function () { try { if (document.getElementById('gph-tabs')) gphOngletActif(); } catch (e) {} }, 80); }, true); }
  gphOngletActif();
  return true;
}
window.clGPSync = clGPSync;
// ── Feuille « Mon compte » ─────────────────────────────────────────────────
window.clGPFermer = function () { var ov = document.getElementById('gph-compte-ov'); if (ov) ov.remove(); };
window.clGPCompte = function () {
  if (!clGP()) return;
  gphStyle(); clGPFermer();
  var nom = String((SESSION && SESSION.name) || '').trim();
  var ini = nom.split(/\s+/).map(function (x) { return x.charAt(0); }).join('').slice(0, 2).toUpperCase() || '·';
  var as = gphAssistance();
  var langues = ''; try { langues = document.getElementById('cp-lang-select').innerHTML; } catch (e) {}
  var row = function (ic, titre, sous, action, cls) { return '<button type="button" class="gph-row' + (cls ? ' ' + cls : '') + '" onclick="' + action + '"><span class="ic">' + gphI(ic, 20) + '</span><span class="tx"><b>' + E(titre) + '</b>' + (sous ? '<small>' + E(sous) + '</small>' : '') + '</span>' + gphI('fleche', 18) + '</button>'; };
  var ov = document.createElement('div'); ov.id = 'gph-compte-ov'; ov.className = 'gph gph-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', gphT('Mon compte', 'My account'));
  ov.innerHTML = '<div class="gph-feuille"><div class="gph-ident"><div class="gph-av">' + E(ini) + '</div><div style="min-width:0"><b>' + E(nom || gphT('Mon compte', 'My account')) + '</b><small>' + E((SESSION && SESSION.email) || '') + '</small></div>'
    + '<button type="button" class="gph-fx" onclick="clGPFermer()" aria-label="' + E(gphT('Fermer', 'Close')) + '">' + gphI('croix', 20) + '</button></div>'
    + row('personne', gphT('Mon profil', 'My profile'), ((typeof parrActif === 'function' && parrActif() && !(SESSION && SESSION.isGClient)) ? gphT('Coordonnées, parrainage, trajets récurrents', 'Contact details, referral, recurring rides') : gphT('Coordonnées, trajets récurrents', 'Contact details, recurring rides')), 'clGPFermer();openClientProfil()')
    + ((SESSION && SESSION.isGClient && SESSION.gcCarte !== true) ? '' : row('carte', gphT('Moyens de paiement', 'Payment methods'), gphT('Mes cartes bancaires', 'My cards'), 'clGPFermer();openClientCards()'))
    + (!as.tel ? '' : '<a class="gph-row" href="tel:' + E(as.tel) + '"><span class="ic">' + gphI('tel', 20) + '</span><span class="tx"><b>' + E(gphT('Assistance 24h/24 · 7j/7', 'Support 24/7')) + '</b><small>' + E(as.aff) + '</small></span>' + gphI('fleche', 18) + '</a>')
    + (langues ? '<div class="gph-row" style="cursor:default"><span class="ic">' + gphI('globe', 20) + '</span><span class="tx"><b>' + E(gphT('Langue', 'Language')) + '</b></span><select id="gph-langue" aria-label="' + E(gphT('Langue', 'Language')) + '" onchange="setClientLang(this.value);clGPFermer()">' + langues + '</select></div>' : '')
    + row('bouclier', gphT('Politique de confidentialité', 'Privacy policy'), '', 'mobileaOuvrirConfidentialite()')
    + row('sortie', gphT('Se déconnecter', 'Log out'), '', 'clGPFermer();doLogout()', 'r')
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
  try { var s = document.getElementById('gph-langue'); if (s) s.value = (typeof CLIENT_LANG === 'string' && CLIENT_LANG) || 'fr'; } catch (e) {}
};
