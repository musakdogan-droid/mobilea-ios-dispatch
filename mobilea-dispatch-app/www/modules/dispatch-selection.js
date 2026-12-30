// MOBILEA — module « Dispatch : sélection groupée, référence auto, colonnes, passagers » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 16772 à 16836 de app.js (version du 14/12/2026, 14 modules) ───
// ── SÉLECTION AGENDA ──
window.onAgendaChkChange = function() {
  const ids = [...document.querySelectorAll('.agenda-chk:checked')].map(c=>c.dataset.id);
  const bar = document.getElementById('agenda-groupe-bar');
  const cnt = document.getElementById('agenda-sel-count');
  const all = document.getElementById('agenda-chk-all');
  const total = document.querySelectorAll('.agenda-chk').length;
  if(bar) bar.style.display = ids.length > 0 ? 'flex' : 'none';
  if(cnt) cnt.textContent = ids.length;
  if(all) { all.indeterminate = ids.length > 0 && ids.length < total; all.checked = ids.length === total && total > 0; }
};

window.agendaToggleAll = function(chk) {
  document.querySelectorAll('.agenda-chk').forEach(c=>c.checked=chk.checked);
  onAgendaChkChange();
};

window.clearAgendaSelection = function() {
  document.querySelectorAll('.agenda-chk').forEach(c=>c.checked=false);
  const all = document.getElementById('agenda-chk-all');
  if(all) all.checked = false;
  const bar = document.getElementById('agenda-groupe-bar');
  if(bar) bar.style.display = 'none';
};

window.assignAgendaGroupe = async function() {
  const ids = [...document.querySelectorAll('.agenda-chk:checked')].map(c=>c.dataset.id);
  const drv = document.getElementById('agenda-drv')?.value;
  if(!drv){showToast('Sélectionner un chauffeur',true);return;}
  if(!ids.length){showToast('Sélectionner au moins une course',true);return;}
  if(!(await docsGarde(drv))) return;
  showToast(`Assignation de ${ids.length} course(s)...`);
  for(const id of ids) {
    const _uidDrv = chauffeurUidByName(drv);
  await fbUpdate('courses', id, {chauffeur:drv, chauffeurUid:_uidDrv||null, chauffeurId:chauffeurIdByName(drv), statut:'attribuee', updatedAt:new Date().toISOString()});
  // Sécurité : sans chauffeurUid, le chauffeur recevra "Permission denied" en
  // voulant accepter/démarrer. On prévient le staff tout de suite.
  if(!_uidDrv && typeof showToast === 'function') {
    showToast('⚠️ ' + drv + ' n\'a pas de compte connecté : il ne pourra pas accepter. Créez/ouvrez sa fiche avec un mot de passe.', true);
  }
    await attachVehicleToCourse(id, drv);
  }
  // Envoyer chauffeur + véhicule à LogiPax pour chaque course assignée
  try {
    const allC = await fbGet('courses');
    for(const id of ids) {
      const fresh = allC.find(x => x._id === id);
      if(fresh) syncToLogipax(fresh, fresh.logipaxNumBon ? 'update' : 'insert');
    }
  } catch(e) { console.warn('sync LogiPax groupe:', e); }
  await addLog(`${ids.length} course(s) assignées en groupe à ${drv} (agenda)`, ids);
  const drvId = getChauffeurIdByName(drv);
  await sendPushNotification(
    `🚗 ${ids.length} nouvelle(s) course(s) — ${drv}`,
    `${ids.length} course(s) vous ont été assignées`,
    'https://app.mobilea-app.com/',
    drvId ? [drvId] : null
  );
  clearAgendaSelection();
  const drvInfo = getChauffeurByName(drv);
  if(drvInfo?.tel) await sendTwilioSMS(drvInfo.tel, `🚗 MOBILEA — ${ids.length} nouvelle(s) course(s) vous ont été assignées. Ouvrez l'app pour voir les détails.`, true);
  await loadAll();
  showToast(`${ids.length} course(s) assignées à ${drv} ✓`);
};

// ─── bloc d'origine : lignes 16837 à 16904 de app.js (version du 14/12/2026, 14 modules) ───
// ─── BULK : SUPPRIMER les courses sélectionnées (double confirmation) ───
// Sécurité : action irréversible → 2 confirmations obligatoires.
// 1ère confirmation : nombre + aperçu des courses
// 2ème confirmation : rappel que c'est définitif
window.supprimerCoursesSelectionnees = async function() {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Réservé à l\'admin/dispatch', true); return;
  }
  const ids = [...document.querySelectorAll('.agenda-chk:checked')].map(c=>c.dataset.id);
  if(!ids.length){
    showToast('Cochez d\'abord les courses à supprimer', true);
    return;
  }
  const courses = ids.map(id => D.courses.find(c => c._id === id)).filter(Boolean);
  if(!courses.length) { showToast('Aucune course trouvée', true); return; }

  // Aperçu court pour la 1ère confirmation
  const apercu = courses.slice(0, 5).map(c => {
    const h = c.datetime ? c.datetime.slice(11,16) : '--:--';
    const dep = (c.depart||c.lieu||'?').slice(0,30);
    const arr = (c.arrivee||'?').slice(0,30);
    return `• ${h} · ${dep} → ${arr}${c.chauffeur?` (${c.chauffeur})`:''}`;
  }).join('\n');
  const plus = courses.length > 5 ? `\n… et ${courses.length - 5} autre(s)` : '';

  // ─── 1ÈRE CONFIRMATION ────────────────────────────────────────────
  if(!confirm(
    `⚠️ SUPPRIMER ${courses.length} course${courses.length>1?'s':''} ?\n\n`
    + apercu + plus
    + `\n\nCette action supprime définitivement ces courses de la base.`
  )) return;

  // ─── 2ÈME CONFIRMATION ────────────────────────────────────────────
  // On demande au user de retaper un mot pour être SÛR.
  const motCle = courses.length >= 5 ? 'SUPPRIMER' : 'OUI';
  const rep = prompt(
    `🚨 CONFIRMATION FINALE\n\n`
    + `Tape "${motCle}" (en majuscules) pour confirmer la suppression définitive de ${courses.length} course${courses.length>1?'s':''}.\n\n`
    + `Cette action est IRRÉVERSIBLE.`,
    ''
  );
  if(rep === null) return; // annulé
  if(String(rep).trim().toUpperCase() !== motCle) {
    showToast(`Suppression annulée — le mot "${motCle}" n'a pas été tapé correctement`, true);
    return;
  }

  showToast(`Suppression de ${courses.length} course(s)…`);
  let ok = 0, ko = 0;
  for(const c of courses) {
    try {
      // c70 : comme pour la suppression d'une seule course, une copie part d'abord dans la corbeille
      // (/courses_supprimees) : une suppression en groupe faite par erreur reste récupérable.
      try {
        await fbPush('courses_supprimees', { ...c, _cleOrigine: c._id, supprimeeLe: new Date().toISOString(),
          supprimeePar: (SESSION && (SESSION.name || SESSION.email)) || 'inconnu', supprimeeParRole: (SESSION && SESSION.role) || '—', supprimeeEnGroupe: true });
      } catch(eArch) { console.warn('Corbeille impossible :', eArch); }
      if(await fbDelete('courses', c._id)) ok++; else ko++;
    } catch(e) {
      console.warn('Suppression course', c._id, e);
      ko++;
    }
  }
  try { await addLog(`🗑️ ${ok} course(s) supprimée(s) en groupe par ${SESSION.name}${ko?` (${ko} échec${ko>1?'s':''})`:''}`, courses.map(function(x){ return x && x._id; })); } catch(e){}
  clearAgendaSelection();
  await loadAll();
  if(ko === 0) {
    showToast(`✅ ${ok} course(s) supprimée(s)`);
  } else {
    showToast(`${ok} supprimée(s), ${ko} échec(s)`, true);
  }
};

// ─── bloc d'origine : lignes 16905 à 16946 de app.js (version du 14/12/2026, 14 modules) ───
// ─── BULK : proposer les courses sélectionnées aux chauffeurs PRIORITAIRES ───
// Comme proposerAuxPrioritaires mais pour un groupe de courses à la fois.
// Le premier chauffeur prioritaire qui accepte CHAQUE course la garde.
window.proposerGroupeAuxPrioritaires = async function() {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Réservé à l\'admin/dispatch', true); return;
  }
  const ids = [...document.querySelectorAll('.agenda-chk:checked')].map(c=>c.dataset.id);
  if(!ids.length){ showToast('Sélectionner au moins une course',true); return; }
  const prioritaires = (D.chauffeurs||[]).filter(ch => ch.prioritaire === true && !ch.archived && !ch.blocked);
  if(prioritaires.length === 0) {
    showToast('Aucun chauffeur prioritaire défini. Cochez ⭐ sur une fiche chauffeur.', true);
    return;
  }
  // Filtrer les courses éligibles (non attribuées, non terminées, non annulées)
  const eligibles = ids.map(id => D.courses.find(c => c._id === id)).filter(c => {
    if(!c) return false;
    if(c.chauffeur) return false;
    if(['offre_prioritaire','offre_ouverte','terminee','payee','annulee'].includes(c.statut)) return false;
    return true;
  });
  if(eligibles.length === 0) {
    showToast('Aucune course éligible (déjà attribuées, déjà proposées ou terminées)', true);
    return;
  }
  const noms = prioritaires.map(ch=>(ch.prenom||'')+(ch.nom?' '+ch.nom:'')).join(', ');
  if(!confirm(`Proposer ${eligibles.length} transfert(s) à ${prioritaires.length} chauffeur(s) prioritaire(s) ?\n\n${noms}\n\nLe premier qui accepte CHAQUE course la garde. Ne s'ouvre PAS automatiquement aux autres.`)) return;
  showToast(`Envoi à ${prioritaires.length} prioritaire(s)...`);
  let ok = 0;
  for(const c of eligibles) {
    try {
      await fbUpdate('courses', c._id, { statut:'offre_prioritaire', chauffeur:'', offerChauffeurId:null, prioritaireExpire:null, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
      ok++;
    } catch(e) {}
  }
  await addLog(`⭐ ${ok} transfert(s) proposé(s) en groupe aux prioritaires (par ${SESSION.name})`, eligibles.map(function(x){ return x && x._id; }));
  try { await notifierOffreChauffeurs(eligibles, 'prio'); } catch(e){}
  clearAgendaSelection();
  await loadAll();
  showToast(`⭐ ${ok} transfert(s) proposé(s) aux prioritaires ✓`);
};

// ─── bloc d'origine : lignes 16947 à 16999 de app.js (version du 14/12/2026, 14 modules) ───
// ─── BULK : proposer les courses sélectionnées à TOUS les chauffeurs ───
// Comme ouvrirCourseATous mais pour un groupe de courses à la fois.
// Si des prioritaires existent, les notifier d'abord ; sinon ouvrir à tous.
window.proposerGroupeATous = async function() {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Réservé à l\'admin/dispatch', true); return;
  }
  const ids = [...document.querySelectorAll('.agenda-chk:checked')].map(c=>c.dataset.id);
  if(!ids.length){ showToast('Sélectionner au moins une course',true); return; }
  const eligibles = ids.map(id => D.courses.find(c => c._id === id)).filter(c => {
    if(!c) return false;
    if(c.chauffeur) return false;
    if(['offre_prioritaire','offre_ouverte','terminee','payee','annulee'].includes(c.statut)) return false;
    return true;
  });
  if(eligibles.length === 0) {
    showToast('Aucune course éligible (déjà attribuées, déjà proposées ou terminées)', true);
    return;
  }
  const prioritaires = (D.chauffeurs||[]).filter(ch => ch.prioritaire === true && !ch.archived);
  if(prioritaires.length > 0) {
    if(!confirm(`Proposer ${eligibles.length} transfert(s) ?\n\nD'abord aux ${prioritaires.length} prioritaire(s), puis ouvert à TOUS si personne n'accepte dans ${DELAI_PRIORITAIRE_MIN} min.`)) return;
    const expire = new Date(Date.now() + DELAI_PRIORITAIRE_MIN*60000).toISOString();
    let ok = 0;
    for(const c of eligibles) {
      try {
        await fbUpdate('courses', c._id, { statut:'offre_prioritaire', chauffeur:'', offerChauffeurId:null, prioritaireExpire:expire, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
        ok++;
      } catch(e) {}
    }
    await addLog(`⭐ ${ok} transfert(s) proposé(s) aux prioritaires en groupe (par ${SESSION.name})`, eligibles.map(function(x){ return x && x._id; }));
    try { await notifierOffreChauffeurs(eligibles, 'prio'); } catch(e){}
    clearAgendaSelection();
    await loadAll();
    showToast(`⭐ ${ok} transfert(s) proposé(s) ✓`);
  } else {
    // Pas de prioritaires → directement ouvert à tous
    if(!confirm(`Proposer ${eligibles.length} transfert(s) à TOUS les chauffeurs ?\n\nLe premier qui accepte chaque course la garde.`)) return;
    let ok = 0;
    for(const c of eligibles) {
      try {
        await fbUpdate('courses', c._id, { statut:'offre_ouverte', chauffeur:'', offerChauffeurId:null, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
        ok++;
      } catch(e) {}
    }
    await addLog(`🙋 ${ok} transfert(s) ouvert(s) à tous en groupe (par ${SESSION.name})`, eligibles.map(function(x){ return x && x._id; }));
    try { await notifierOffreChauffeurs(eligibles, 'tous'); } catch(e){}
    clearAgendaSelection();
    await loadAll();
    showToast(`🙋 ${ok} transfert(s) proposé(s) à tous ✓`);
  }
};

// ─── bloc d'origine : lignes 26152 à 26334 de app.js (version du 14/12/2026, 14 modules) ───
// ── RÉFÉRENCE AUTO ──
window.setSens = function(sens) {
  document.getElementById('fc-sens').value = sens;
  const btnA = document.getElementById('fc-sens-arr');
  const btnD = document.getElementById('fc-sens-dep');
  if(sens === 'arrivee') {
    btnA.style.background='var(--gold)'; btnA.style.color='#000'; btnA.style.borderColor='var(--gold)';
    btnD.style.background='var(--card2)'; btnD.style.color='var(--white)'; btnD.style.borderColor='var(--border)';
  } else {
    btnD.style.background='var(--gold)'; btnD.style.color='#000'; btnD.style.borderColor='var(--gold)';
    btnA.style.background='var(--card2)'; btnA.style.color='var(--white)'; btnA.style.borderColor='var(--border)';
  }
  genRef();
};

function genRefVal() {
  const client = document.getElementById('fc-client')?.value || document.getElementById('fc-client-input')?.value || '';
  const veh = document.getElementById('fc-veh')?.value || 'berline';
  const ch = document.getElementById('fc-ch')?.value || '';
  const numveh = document.getElementById('fc-numveh')?.value || '1';
  const sens = document.getElementById('fc-sens')?.value || 'arrivee';
  const cat = document.getElementById('fc-cat')?.value || 'autre';
  const arr = (document.getElementById('fc-arr')?.value||'').toLowerCase();
  const dep = (document.getElementById('fc-dep')?.value||'').toLowerCase();

  // Code véhicule : B (Berline) ou V (Van)
  const vehCode = {berline:'B',eco:'E',van:'V',sprinter:'SP',bus:'BU',pmr:'PMR'}[veh]||'B';

  // Nom chauffeur (prénom en majuscules) ou NC si non assigné
  const chName = ch ? ch.split(' ')[0].toUpperCase() : 'NC';

  // FORMAT DELOITTE / DUEMEA
  const isDeloitte = client.toUpperCase().includes('DUEMEA') || client.toUpperCase().includes('DELOITTE');
  if(isDeloitte) {
    // Déterminer la destination : R (aéroport), G (gare), C (Chessy)
    let destLetter = 'R'; // par défaut aéroport
    const txt = (arr + ' ' + dep);
    if(txt.includes('cdg')||txt.includes('roissy')||txt.includes('orly')||txt.includes('charles')) destLetter='R';
    else if(txt.includes('gare')||txt.includes('gdn')||txt.includes('gde')||txt.includes('gdl')||txt.includes('nord')||txt.includes('lyon')||txt.includes('est')) destLetter='G';
    else if(txt.includes('chessy')||txt.includes('disney')||txt.includes('val d')) destLetter='C';
    else if(cat==='gare') destLetter='G';
    else if(cat==='disney') destLetter='C';
    else destLetter='R';

    // Préfixe selon le véhicule
    let prefix, vehPart;
    if(veh==='sprinter') { prefix='SP'+destLetter; vehPart='SP'; }
    else if(veh==='bus') { prefix='BU'+destLetter; vehPart=null; } // bus = pas de code véhicule
    else if(veh==='van') { prefix='V'+destLetter; vehPart='V'; }
    else { prefix='B'+destLetter; vehPart='B'; } // berline + pmr

    // Numéro : "1" arrivée, "D1" départ
    const numClean = numveh.replace(/\D/g,'')||'1';
    const num = sens === 'depart' ? 'D'+numClean : numClean;

    // Construire la référence
    if(vehPart) return `${prefix}/${vehPart}/${num}/${chName}`;
    return `${prefix}/${num}/${chName}`; // bus
  }

  // FORMAT STANDARD (autres clients) — ancien système simplifié
  const catCode = {cdg:'RCDG',orly:'RORY',disney:'DIS',paris:'PAR',gare:'G',corporate:'COR',autre:'AUT'}[cat]||'AUT';
  const num = sens === 'depart' ? 'D'+numveh.replace(/\D/g,'') : (numveh.replace(/\D/g,'')||'1');
  return `${catCode}/${vehCode}/${num}/${chName}`;
}

window.genRef = function() {
  const el = document.getElementById('fc-ref');
  if(el) el.value = genRefVal();
};



function getSelectedIds() {
  return [...document.querySelectorAll('.row-chk:checked')].map(c=>c.dataset.id);
}

function onChkChange() {
  const ids = getSelectedIds();
  const bar = document.getElementById('groupe-bar');
  const cnt = document.getElementById('sel-count');
  if(ids.length > 0) {
    bar.style.display = 'flex';
    cnt.textContent = ids.length;
    // update groupe-drv options
    const sel = document.getElementById('groupe-drv');
    sel.innerHTML = '<option value="">— Choisir un chauffeur —</option>' +
      chActifs().map(d=>`<option value="${E(d.prenom+(d.nom?' '+d.nom:''))}">${E(d.prenom)} ${E(d.nom||'')}</option>`).join('');
  } else {
    bar.style.display = 'none';
  }
}

function toggleAll(chk) {
  document.querySelectorAll('.row-chk').forEach(c=>c.checked=chk.checked);
  onChkChange();
}

function clearSelection() {
  document.querySelectorAll('.row-chk').forEach(c=>c.checked=false);
  const chkAll = document.getElementById('chk-all');
  if(chkAll) chkAll.checked = false;
  document.getElementById('groupe-bar').style.display = 'none';
}

async function assignGroupe() {
  const ids = getSelectedIds();
  const drv = document.getElementById('groupe-drv').value;
  if(!drv) { showToast('Sélectionner un chauffeur', true); return; }
  if(!ids.length) { showToast('Sélectionner au moins une course', true); return; }
  if(!(await docsGarde(drv))) return;
  showToast(`Assignation de ${ids.length} course(s)...`);
  for(const id of ids) {
    const _uidDrv = chauffeurUidByName(drv);
  await fbUpdate('courses', id, {chauffeur:drv, chauffeurUid:_uidDrv||null, chauffeurId:chauffeurIdByName(drv), statut:'attribuee', updatedAt:new Date().toISOString()});
  // Sécurité : sans chauffeurUid, le chauffeur recevra "Permission denied" en
  // voulant accepter/démarrer. On prévient le staff tout de suite.
  if(!_uidDrv && typeof showToast === 'function') {
    showToast('⚠️ ' + drv + ' n\'a pas de compte connecté : il ne pourra pas accepter. Créez/ouvrez sa fiche avec un mot de passe.', true);
  }
    await attachVehicleToCourse(id, drv);
  }
  // Envoyer chauffeur + véhicule à LogiPax pour chaque course assignée
  try {
    const allC = await fbGet('courses');
    for(const id of ids) {
      const fresh = allC.find(x => x._id === id);
      if(fresh) syncToLogipax(fresh, fresh.logipaxNumBon ? 'update' : 'insert');
    }
  } catch(e) { console.warn('sync LogiPax groupe:', e); }
  await addLog(`${ids.length} course(s) assignées en groupe à ${drv}`, ids);
  const drvId = getChauffeurIdByName(drv);
  await sendPushNotification(
    `🚗 ${ids.length} nouvelle(s) course(s) — ${drv}`,
    `${ids.length} course(s) vous ont été assignées`,
    'https://app.mobilea-app.com/',
    drvId ? [drvId] : null
  );
  clearSelection();
  const drvInfo = getChauffeurByName(drv);
  if(drvInfo?.tel) await sendTwilioSMS(drvInfo.tel, `🚗 MOBILEA — ${ids.length} nouvelle(s) course(s) vous ont été assignées. Ouvrez l'app pour voir les détails.`, true);
  await loadAll();
  showToast(`${ids.length} course(s) assignées à ${drv} ✓`);
}
window.onChkChange=onChkChange;window.toggleAll=toggleAll;window.clearSelection=clearSelection;window.assignGroupe=assignGroupe;

// Proposer aux chauffeurs prioritaires les courses SÉLECTIONNÉES (envoi à l'avance).
// Ne s'ouvre pas automatiquement à tous — le dispatch garde la main.
async function proposerSelectionAuxPrioritaires() {
  const ids = getSelectedIds();
  if(!ids.length) { showToast('Sélectionner au moins une course', true); return; }
  const prioritaires = (D.chauffeurs||[]).filter(ch => ch.prioritaire === true && !ch.archived && !ch.blocked);
  if(prioritaires.length === 0) {
    showToast('Aucun chauffeur prioritaire défini. Cochez ⭐ sur une fiche chauffeur.', true);
    return;
  }
  // Écarter celles déjà attribuées / déjà proposées / terminées
  const courses = ids.map(id => D.courses.find(c=>c._id===id)).filter(Boolean);
  const eligibles = courses.filter(c => !c.chauffeur && !['offre_prioritaire','offre_ouverte','terminee','payee','annulee'].includes(c.statut));
  const ignorees = courses.length - eligibles.length;
  if(eligibles.length === 0) {
    showToast('Aucune course éligible (déjà attribuées ou déjà proposées)', true);
    return;
  }
  const noms = prioritaires.map(ch=>(ch.prenom||'')+(ch.nom?' '+ch.nom:'')).join(', ');
  if(!confirm(`Proposer ${eligibles.length} transfert(s) à ${prioritaires.length} chauffeur(s) prioritaire(s) ?\n\n${noms}\n\nLe premier qui accepte chaque course la garde. Elles ne s'ouvriront PAS automatiquement aux autres — vous gardez la main.${ignorees>0?`\n\n(${ignorees} course(s) ignorée(s) : déjà attribuées ou déjà proposées)`:''}`)) return;
  let ok = 0;
  const _proposees = [];
  for(const c of eligibles) {
    try {
      await fbUpdate('courses', c._id, { statut:'offre_prioritaire', chauffeur:'', offerChauffeurId:null, prioritaireExpire:null, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
      ok++; _proposees.push(c);
    } catch(e) {}
  }
  await addLog(`⭐ ${ok} transfert(s) proposé(s) aux prioritaires (sélection groupée par ${SESSION.name})`, eligibles.map(function(x){ return x && x._id; }));
  // Notifier les prioritaires (détail du transfert si un seul)
  await notifierOffreChauffeurs(_proposees, 'prio');
  clearSelection();
  await loadAll();
  showToast(`⭐ ${ok} transfert(s) proposé(s) aux prioritaires ✓`);
}
window.proposerSelectionAuxPrioritaires = proposerSelectionAuxPrioritaires;

// ─── bloc d'origine : lignes 26335 à 26357 de app.js (version du 14/12/2026, 14 modules) ───
// ── COLONNES VISIBILITÉ ──
window.toggleColMenu = function() {
  const m = document.getElementById('col-menu');
  if(m) m.style.display = m.style.display==='none'?'block':'none';
  document.addEventListener('click', function closeMenu(e){
    if(!e.target.closest('#col-menu')&&!e.target.closest('#col-btn')){
      if(m) m.style.display='none';
      document.removeEventListener('click',closeMenu);
    }
  });
};

window.toggleCol = function(cls, visible) {
  document.querySelectorAll('.'+cls).forEach(el=>{
    el.classList.toggle('col-hidden', !visible);
  });
};

window.resetCols = function() {
  document.querySelectorAll('.col-hidden').forEach(el=>el.classList.remove('col-hidden'));
  document.querySelectorAll('#col-menu input[type=checkbox]').forEach(cb=>cb.checked=true);
};

// ─── bloc d'origine : lignes 26358 à 26690 de app.js (version du 14/12/2026, 14 modules) ───
// ── VOIR PASSAGERS ──
// ── GESTION COURSE COMPLÈTE ──
let currentEditCourse = null;

window.viewPax = function(id) {
  // Chauffeur — vue simplifiée : présent/absent uniquement
  if(SESSION.role === 'chauffeur') {
    const c = D.courses.find(x=>x._id===id);
    if(!c||!c.passagers?.length) return;
    healCoursePax(c);

    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:10000001;display:flex;align-items:center;justify-content:center;padding:20px';
    ov.innerHTML = '<div style="background:#fff;border-radius:20px;width:100%;max-width:500px;max-height:85vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,0.3)">'
      + '<div style="padding:16px 20px;border-bottom:1px solid #f0f2f5;display:flex;align-items:center;justify-content:space-between">'
      + '<div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800">&#128101; Passagers</div>'
      + '<button onclick="this.closest(\'div[style*=fixed]\').remove()" style="background:#f0f2f5;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center">✕</button>'
      + '</div>'
      + '<div style="overflow-y:auto;padding:16px;flex:1">'
      + c.passagers.map((p,i) => {
          const isPresent = p.present !== false;
          const _nomPax = ((p.prenom||'')+' '+(p.nom||'')).trim() || 'Passager '+(i+1);
          return '<div style="display:flex;align-items:center;gap:12px;padding:14px;background:#f8f9fa;border-radius:12px;margin-bottom:8px">'
            + '<div style="flex:1">'
            + '<div style="font-size:14px;font-weight:700;color:#111">'+E(_nomPax)+'</div>'
            + (p.vol ? '<div style="font-size:11px;color:#777;margin-top:2px">✈️ '+E(p.vol)+(p.terminal?' • '+E(p.terminal):'')+'</div>' : '')
            + (p.tel ? '<div style="font-size:11px;color:#777">📞 '+E(p.tel)+'</div>' : '')
            + '</div>'
            + '<div style="display:flex;gap:8px">'
            + '<button onclick="chauffeurSetPax(\''+id+'\','+i+',true,this)" style="padding:8px 14px;border-radius:10px;border:2px solid '+(isPresent?'#22c55e':'#e0e3e8')+';background:'+(isPresent?'#22c55e':'#fff')+';color:'+(isPresent?'#fff':'#999')+';font-size:13px;font-weight:700;cursor:pointer">✓</button>'
            + '<button onclick="chauffeurSetPax(\''+id+'\','+i+',false,this)" style="padding:8px 14px;border-radius:10px;border:2px solid '+(isPresent?'#e0e3e8':'#e05c5c')+';background:'+(isPresent?'#fff':'#e05c5c')+';color:'+(isPresent?'#999':'#fff')+';font-size:13px;font-weight:700;cursor:pointer">✗</button>'
            + '</div>'
            + '</div>';
        }).join('')
      + '</div>'
      + '</div>';
    document.body.appendChild(ov);
    return;
  }
  // Admin/Dispatch — vue de contrôle : qui est présent (✓) ou absent (✗) dans
  // le véhicule, et avec quel chauffeur. En lecture seule.
  const c = D.courses.find(x=>x._id===id);
  if(!c || !c.passagers?.length) { editCourse(id); return; }
  healCoursePax(c);
  const presents = c.passagers.filter(p=>p.present!==false).length;
  const total = c.passagers.length;
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = '<div style="background:#fff;border-radius:20px;width:100%;max-width:520px;max-height:85vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,0.3)">'
    + '<div style="padding:16px 20px;border-bottom:1px solid #f0f2f5;display:flex;align-items:center;justify-content:space-between">'
    + '<div><div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800">&#128101; Présence passagers</div>'
    + '<div style="font-size:12px;color:#777;margin-top:2px">'+presents+'/'+total+' présent'+(presents>1?'s':'')+' dans le véhicule</div></div>'
    + '<button onclick="this.closest(\'div[style*=fixed]\').remove()" style="background:#f0f2f5;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button>'
    + '</div>'
    // Bandeau chauffeur / course
    + '<div style="padding:12px 20px;background:#f8f9fa;border-bottom:1px solid #f0f2f5;font-size:13px">'
    + '<div><strong>Chauffeur :</strong> '+(c.chauffeur?E(c.chauffeur):'<span style="color:#e05c5c">non attribué</span>')+'</div>'
    + '<div style="color:#777;margin-top:2px">'+E(c.depart||c.lieu||'')+' → '+E(c.arrivee||'')+(c.datetime?' • '+c.datetime.slice(11,16):'')+'</div>'
    + '</div>'
    + '<div style="overflow-y:auto;padding:16px;flex:1">'
    + c.passagers.map((p,i) => {
        const isPresent = p.present !== false;
        const _nomPaxAdmin = ((p.prenom||'')+' '+(p.nom||'')).trim() || 'Passager '+(i+1);
        return '<div style="display:flex;align-items:center;gap:12px;padding:14px;background:'+(isPresent?'#f0fdf4':'#fef2f2')+';border:1px solid '+(isPresent?'#bbf7d0':'#fecaca')+';border-radius:12px;margin-bottom:8px">'
          + '<div style="width:34px;height:34px;border-radius:50%;background:'+(isPresent?'#22c55e':'#e05c5c')+';color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;flex-shrink:0">'+(isPresent?'✓':'✗')+'</div>'
          + '<div style="flex:1">'
          + '<div style="font-size:14px;font-weight:700;color:#111">'+E(_nomPaxAdmin)+'</div>'
          + (p.vol ? '<div style="font-size:11px;color:#777;margin-top:2px">✈️ '+E(p.vol)+(p.terminal?' • '+E(p.terminal):'')+'</div>' : '')
          + (p.tel ? '<div style="font-size:11px;color:#777">📞 '+E(p.tel)+'</div>' : '')
          + '</div>'
          + '<div style="font-size:12px;font-weight:700;color:'+(isPresent?'#16a34a':'#dc2626')+'">'+(isPresent?'Dans le véhicule':'Absent')+'</div>'
          + '</div>';
      }).join('')
    + '</div>'
    + '<div style="padding:12px 20px;border-top:1px solid #f0f2f5"><button onclick="editCourse(\''+id+'\');this.closest(\'div[style*=fixed]\').remove()" style="width:100%;background:#b8860b;border:none;border-radius:10px;padding:12px;color:#fff;font-size:14px;font-weight:700;cursor:pointer">✏️ Modifier la course</button></div>'
    + '</div>';
  document.body.appendChild(ov);
};

window.chauffeurSetPax = async function(courseId, paxIndex, present, btn) {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c||!c.passagers) return;
  c.passagers[paxIndex].present = present;
  await fbUpdate('courses', courseId, {passagers: c.passagers});
  // Update button styles
  const row = btn.closest('div[style*="display:flex;align-items:center;gap:12px"]');
  if(row) {
    const btns = row.querySelectorAll('button');
    if(btns[0]) { btns[0].style.background = present?'#22c55e':'#fff'; btns[0].style.borderColor = present?'#22c55e':'#e0e3e8'; btns[0].style.color = present?'#fff':'#999'; }
    if(btns[1]) { btns[1].style.background = present?'#fff':'#e05c5c'; btns[1].style.borderColor = present?'#e0e3e8':'#e05c5c'; btns[1].style.color = present?'#999':'#fff'; }
  }
  showToast(present ? '✓ Présent' : '✗ Absent');
};

window.editCourse = function(id) {
  const c = D.courses.find(x=>x._id===id);
  if(!c){showToast('Course introuvable',true);return;}
  healCoursePax(c);
  currentEditCourse = id;

  const present = (c.passagers||[]).filter(p=>p.present!==false).length;
  const absent = (c.passagers||[]).length - present;

  // Build passenger rows
  // Ajout d'une case a cocher par passager pour les actions groupees :
  // deplacer vers un transfert existant OU creer un nouveau transfert
  const paxRows = (c.passagers||[]).map((p,i)=>{
    const copyText = JA([p.prenom||'', p.nom||'', p.tel||'', p.vol||'', p.terminal||'', p.harrivee||'', p.refClient||''].join('/'));
    return `<tr id="edit-pax-row-${i}" style="background:${p.present===false?'var(--red-dim)':''};transition:background 0.2s">
      <td style="width:28px;text-align:center"><input type="checkbox" class="pax-select-chk" data-idx="${i}" onchange="onPaxSelectChange()" style="width:18px;height:18px;cursor:pointer;accent-color:var(--gold)"></td>
      <td style="font-size:12px;font-weight:600">${E(p.prenom||'')} ${E(p.nom||'')}</td>
      <td style="font-size:11px">${E(p.tel||'—')}</td>
      <td style="font-size:11px">${E(p.vol||'—')}</td>
      <td style="font-size:11px">${E(p.terminal||'—')}</td>
      <td style="font-size:11px">${E(p.harrivee||'—')}</td>
      <td style="font-size:11px;color:var(--gold)">${E(p.refClient||'—')}</td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          <button onclick="togglePaxPresence('${id}',${i})" style="background:${p.present===false?'var(--red-dim)':'var(--green-dim)'};border:1px solid ${p.present===false?'rgba(224,92,92,0.3)':'rgba(46,204,138,0.3)'};color:${p.present===false?'var(--red)':'var(--green)'};border-radius:var(--r-xs);padding:3px 8px;cursor:pointer;font-size:10px;font-weight:600">
            ${p.present===false?'❌ Absent':'✅ Présent'}
          </button>
          <button onclick="copyPaxInfo('${copyText}')" title="Copier infos" style="background:var(--card);border:1px solid var(--border);border-radius:var(--r-xs);padding:3px 7px;cursor:pointer;font-size:10px;color:var(--muted2)">📋</button>
          <button onclick="transferPax('${id}',${i})" title="Transférer" style="background:var(--blue-dim);border:1px solid rgba(91,156,246,0.3);border-radius:var(--r-xs);padding:3px 7px;cursor:pointer;font-size:10px;color:var(--blue)">➡️ Transférer</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  // Other courses for merge/transfer
  const otherCourses = D.courses.filter(x=>x._id!==id&&!['terminee','annulee','payee'].includes(x.statut));

  const html = `
    <!-- INFOS COURSE -->
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);padding:14px;margin-bottom:16px">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:10px">
        <div><div style="font-size:10px;color:var(--muted);margin-bottom:3px">RÉFÉRENCE</div><div style="font-family:'Inter',sans-serif;font-weight:700;color:var(--gold)">${E(c.ref||'—')}</div></div>
        <div><div style="font-size:10px;color:var(--muted);margin-bottom:3px">DATE / HEURE</div><div style="font-size:13px;font-weight:600">${fdt(c.datetime)}</div></div>
        <div><div style="font-size:10px;color:var(--muted);margin-bottom:3px">CHAUFFEUR</div><div style="font-size:13px;font-weight:600;color:var(--blue)">${E(c.chauffeur||'Non assigné')}</div></div>
        <div><div style="font-size:10px;color:var(--muted);margin-bottom:3px">DÉPART</div><div style="font-size:12px">${E(c.depart||c.lieu||'—')}</div></div>
        <div><div style="font-size:10px;color:var(--muted);margin-bottom:3px">${(c.type==='mad' && !c.arrivee)?'DURÉE (MISE À DISPO)':'ARRIVÉE'}</div><div style="font-size:12px">${E(c.arrivee||c.duree||'—')}</div></div>
        <div><div style="font-size:10px;color:var(--muted);margin-bottom:3px">VÉHICULE / TERMINAUX</div><div style="font-size:12px">${vI(c.vehicule)} ${c.terminaux?'• '+E(c.terminaux):''}</div></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${c.statut!=='terminee'?`<button onclick="openAssignFromEdit('${id}')" class="btn btn-b btn-sm"><i class="fas fa-user-check"></i> Changer chauffeur</button>`:''}
        <button onclick="mergeCourse('${id}')" class="btn btn-s btn-sm" style="color:var(--purple);border-color:rgba(155,127,240,0.3)"><i class="fas fa-object-group"></i> Fusionner avec une autre course</button>
      </div>
    </div>

    <!-- PASSAGERS -->
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <div style="font-family:'Inter',sans-serif;font-size:13px;font-weight:700">
        <i class="fas fa-users" style="color:var(--gold)"></i> Passagers
        <span class="bdg bdg-green" style="margin-left:6px">✓ ${present}</span>
        ${absent>0?`<span class="bdg bdg-red" style="margin-left:4px">✗ ${absent}</span>`:''}
      </div>
      <button onclick="addPaxToExistingCourse('${id}')" class="btn btn-p btn-sm"><i class="fas fa-plus"></i> Ajouter passager</button>
    </div>

    <div class="tw" style="margin-bottom:10px">
      <table>
        <thead><tr><th style="width:28px;text-align:center"><input type="checkbox" id="pax-select-all" onchange="togglePaxSelectAll()" style="width:18px;height:18px;cursor:pointer;accent-color:var(--gold)"></th><th>Nom</th><th>Tél</th><th>Vol</th><th>Terminal</th><th>H. Arr.</th><th>Réf. client</th><th>Actions</th></tr></thead>
        <tbody id="edit-pax-tbody">${paxRows||'<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--muted)">Aucun passager</td></tr>'}</tbody>
      </table>
    </div>

    <!-- BARRE D'ACTIONS GROUPEES POUR LES PAX COCHES -->
    <div id="pax-bulk-bar" style="display:none;background:linear-gradient(135deg,rgba(184,134,11,0.12),rgba(217,119,6,0.08));border:1px solid rgba(184,134,11,0.4);border-radius:var(--r-sm);padding:12px;margin-bottom:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap">
        <div style="font-size:12px;font-weight:700;color:var(--gold)">
          <i class="fas fa-check-square"></i> <span id="pax-selected-count">0</span> passager(s) sélectionné(s)
        </div>
        <button onclick="clearPaxSelection()" style="background:none;border:none;color:var(--muted2);cursor:pointer;font-size:11px;text-decoration:underline">Tout décocher</button>
      </div>

      <!-- Option A : Deplacer vers un transfert existant -->
      <div style="margin-bottom:10px">
        <div style="font-size:10px;color:var(--muted2);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px"><i class="fas fa-arrow-right"></i> Déplacer vers un transfert existant</div>
        <div style="display:flex;gap:6px">
          <input type="text" id="pax-move-search" placeholder="Rechercher un transfert (client, lieu, chauffeur, date...)" oninput="filterMoveDest('${id}')" style="flex:1;background:var(--card2);border:1px solid var(--border2);border-radius:var(--r-xs);padding:8px 10px;color:var(--white);font-size:12px;outline:none" maxlength="200">
          <button onclick="doBulkMovePax('${id}')" class="btn btn-b btn-sm"><i class="fas fa-paper-plane"></i> Déplacer</button>
        </div>
        <select id="pax-move-dest" size="4" style="width:100%;margin-top:6px;background:var(--dark);border:1px solid var(--border2);border-radius:var(--r-xs);padding:4px;color:var(--white);font-size:12px;outline:none;max-height:140px"></select>
      </div>

      <!-- Option B : Creer un nouveau transfert -->
      <div style="padding-top:10px;border-top:1px dashed rgba(184,134,11,0.3)">
        <div style="font-size:10px;color:var(--muted2);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px"><i class="fas fa-plus"></i> Ou créer un nouveau transfert avec ces passagers</div>
        <button onclick="createCourseFromSelectedPax('${id}')" class="btn btn-p btn-sm" style="width:100%;justify-content:center"><i class="fas fa-plus-circle"></i> Créer un nouveau transfert</button>
      </div>
    </div>

    <!-- AJOUTER PAX RAPIDE (copier-coller) -->
    <div style="background:var(--dark);border:1px solid var(--border);border-radius:var(--r-sm);padding:12px">
      <div style="font-size:11px;color:var(--muted2);margin-bottom:8px"><i class="fas fa-paste"></i> Ajout rapide par copier-coller (format: <span style="color:var(--gold)">Prénom/Nom/Tel/Vol/Terminal/H.Arrivée/Réf</span>)</div>
      <div style="display:flex;gap:8px">
        <input type="text" id="quick-pax-input" placeholder="Jean/Dupont/0612345678/AF1234/CDG2F/07:30/REF-001" style="flex:1;background:var(--card2);border:1px solid var(--border2);border-radius:var(--r-xs);padding:8px 12px;color:var(--white);font-size:12px;outline:none" maxlength="200">
        <button onclick="quickAddPax('${id}')" class="btn btn-p btn-sm"><i class="fas fa-plus"></i> Ajouter</button>
      </div>
    </div>`;

  const ov = document.createElement('div');
  ov.id = 'edit-course-ov';
  ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:300;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)';
  ov.innerHTML=`<div style="background:var(--card);border:1px solid var(--border2);border-radius:var(--r);width:860px;max-width:100%;max-height:92vh;overflow:hidden;box-shadow:var(--shadow);display:flex;flex-direction:column">
    <div style="padding:16px 22px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
      <div style="font-family:'Inter',sans-serif;font-size:16px;font-weight:700"><i class="fas fa-route" style="color:var(--gold)"></i> ${E(c.client)} <span style="font-size:12px;color:var(--muted);font-family:'Inter',sans-serif;font-weight:400">— ${fdt(c.datetime)}</span></div>
      <button onclick="document.getElementById('edit-course-ov').remove()" style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-xs);width:30px;height:30px;color:var(--muted2);cursor:pointer;font-size:12px">✕</button>
    </div>
    <div style="padding:18px 22px;overflow-y:auto;flex:1">${co2BlocCourse(c)}${html}</div>
  </div>`;
  ov.addEventListener('click', function(e){if(e.target===this)this.remove();});
  document.body.appendChild(ov);
};

window.copyPaxInfo = function(text) {
  navigator.clipboard.writeText(text).then(()=>showToast('Copié ✓')).catch(()=>{
    // fallback
    const el = document.createElement('textarea');
    el.value = text; document.body.appendChild(el); el.select();
    document.execCommand('copy'); document.body.removeChild(el);
    showToast('Copié ✓');
  });
};

window.quickAddPax = async function(courseId) {
  const input = document.getElementById('quick-pax-input');
  const val = input.value.trim();
  if(!val){showToast('Entrez les infos du passager',true);return;}
  const parts = val.split('/').map(s=>s.trim());
  const newPax = {
    prenom: parts[0]||'',
    nom: parts[1]||'',
    tel: parts[2]||'',
    vol: parts[3]||'',
    terminal: parts[4]||'',
    harrivee: parts[5]||'',
    refClient: parts[6]||'',
    present: true
  };
  const c = D.courses.find(x=>x._id===courseId);
  if(!c){showToast('Course introuvable',true);return;}
  const passagers = [...(c.passagers||[]), newPax];
  await fbUpdate('courses', courseId, {passagers, pax:passagers.length, updatedAt:new Date().toISOString()});
  await addLog(`Passager ajouté : ${newPax.prenom} ${newPax.nom} → ${E(c.client)}`, courseId);
  input.value = '';
  await loadAll();
  document.getElementById('edit-course-ov')?.remove();
  setTimeout(()=>editCourse(courseId), 400);
  showToast(`${newPax.prenom} ${newPax.nom} ajouté ✓`);
};

window.addPaxToExistingCourse = function(courseId) {
  // Show quick add form focus
  const input = document.getElementById('quick-pax-input');
  if(input){input.focus();input.style.borderColor='var(--gold)';}
};

window.transferPax = function(courseId, paxIndex) {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c||!c.passagers) return;
  const pax = c.passagers[paxIndex];
  const otherCourses = D.courses.filter(x=>x._id!==courseId&&!['terminee','annulee','payee'].includes(x.statut));

  const ov2 = document.createElement('div');
  ov2.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:400;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)';
  ov2.innerHTML=`<div style="background:var(--card);border:1px solid var(--border2);border-radius:var(--r);width:520px;max-width:100%;box-shadow:var(--shadow)">
    <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
      <div style="font-family:'Inter',sans-serif;font-size:15px;font-weight:700">➡️ Transférer ${pax.prenom} ${pax.nom}</div>
      <button onclick="this.closest('div[style*=fixed]').remove()" style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-xs);width:28px;height:28px;color:var(--muted2);cursor:pointer;font-size:11px">✕</button>
    </div>
    <div style="padding:18px 20px">
      <div style="font-size:12px;color:var(--muted2);margin-bottom:12px">Le passager sera marqué <strong style="color:var(--red)">Absent</strong> dans la course actuelle et ajouté à la course choisie.</div>
      <div style="margin-bottom:12px">
        <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">Vers une course existante</div>
        <select id="transfer-dest" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:var(--r-sm);padding:10px 12px;color:var(--white);font-size:13px;outline:none">
          <option value="">— Choisir une course —</option>
          ${otherCourses.map(x=>`<option value="${E(x._id)}">${fdt(x.datetime)} — ${E(x.client||'')} (${vI(x.vehicule)}) ${x.chauffeur?'→ '+E(x.chauffeur):''}</option>`).join('')}
        </select>
      </div>
      <div style="margin-bottom:16px;text-align:center;color:var(--muted);font-size:12px">— ou —</div>
      <button onclick="createNewCourseForPax('${courseId}',${paxIndex})" class="btn btn-p btn-sm" style="width:100%;justify-content:center"><i class="fas fa-plus"></i> Créer une nouvelle course pour ce passager</button>
    </div>
    <div style="padding:12px 20px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:8px">
      <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-ghost btn-sm">Annuler</button>
      <button onclick="doTransferPax('${courseId}',${paxIndex})" class="btn btn-p btn-sm"><i class="fas fa-check"></i> Confirmer</button>
    </div>
  </div>`;
  ov2.addEventListener('click', function(e){if(e.target===this)this.remove();});
  document.body.appendChild(ov2);
};

window.doTransferPax = async function(fromId, paxIndex) {
  const destId = document.getElementById('transfer-dest').value;
  if(!destId){showToast('Sélectionner une course de destination',true);return;}
  const fromCourse = D.courses.find(x=>x._id===fromId);
  const toCourse = D.courses.find(x=>x._id===destId);
  if(!fromCourse||!toCourse){showToast('Course introuvable',true);return;}
  const pax = fromCourse.passagers[paxIndex];
  // Mark absent in source
  const fromPax = [...fromCourse.passagers];
  fromPax[paxIndex] = {...fromPax[paxIndex], present:false};
  await fbUpdate('courses', fromId, {passagers:fromPax, updatedAt:new Date().toISOString()});
  // Add to destination
  const toPax = [...(toCourse.passagers||[]), {...pax, present:true}];
  await fbUpdate('courses', destId, {passagers:toPax, pax:toPax.length, updatedAt:new Date().toISOString()});
  await addLog(`${pax.prenom} ${pax.nom} transféré de "${fromCourse.client}" vers "${toCourse.client}"`, [fromId, destId]);
  // Close overlays
  document.querySelectorAll('div[style*="position:fixed"]').forEach(el=>el.remove());
  await loadAll();
  setTimeout(()=>editCourse(fromId), 400);
  showToast(`${pax.prenom} ${pax.nom} transféré ✓`);
};

window.createNewCourseForPax = function(fromId, paxIndex) {
  // Close transfer overlay, open course modal pre-filled
  document.querySelectorAll('div[style*="z-index:400"]').forEach(el=>el.remove());
  const fromCourse = D.courses.find(x=>x._id===fromId);
  const pax = fromCourse?.passagers?.[paxIndex];
  openCourseModal();
  // Pre-fill with same route
  if(fromCourse){
    setTimeout(()=>{
      document.getElementById('fc-dep').value = fromCourse.depart||'';
      document.getElementById('fc-arr').value = fromCourse.arrivee||'';
      document.getElementById('fc-cat').value = fromCourse.cat||'cdg';
      window._catManuelle = true; // course existante → on respecte sa catégorie enregistrée
    }, 100);
  }
  // Store pax to auto-add after save
  window._pendingTransferPax = {fromId, paxIndex};
  showToast('Créez la nouvelle course — le passager sera transféré automatiquement');
};

// ─── bloc d'origine : lignes 26691 à 26918 de app.js (version du 14/12/2026, 14 modules) ───
// ============================================================================
// SELECTION GROUPEE DES PASSAGERS (Point 3)
// Cases a cocher par passager + actions :
//   A) Deplacer vers un transfert existant (recherche)
//   B) Creer un nouveau transfert pre-rempli avec les passagers selectionnes
// ============================================================================

function _getSelectedPaxIndexes(){
  return [...document.querySelectorAll('.pax-select-chk:checked')]
    .map(cb => parseInt(cb.dataset.idx, 10))
    .filter(n => !isNaN(n));
}

window.onPaxSelectChange = function(){
  const sel = _getSelectedPaxIndexes();
  const bar = document.getElementById('pax-bulk-bar');
  const count = document.getElementById('pax-selected-count');
  if(count) count.textContent = sel.length;
  if(bar) bar.style.display = sel.length ? 'block' : 'none';
  // Synchro case "tout selectionner"
  const all = document.querySelectorAll('.pax-select-chk');
  const master = document.getElementById('pax-select-all');
  if(master && all.length){
    master.checked = sel.length === all.length;
    master.indeterminate = sel.length > 0 && sel.length < all.length;
  }
  // Mettre a jour la liste des destinations si la section est visible
  const search = document.getElementById('pax-move-search');
  if(search && sel.length){
    const courseId = window.currentEditCourse;
    if(courseId) filterMoveDest(courseId);
  }
};

window.togglePaxSelectAll = function(){
  const master = document.getElementById('pax-select-all');
  if(!master) return;
  document.querySelectorAll('.pax-select-chk').forEach(cb => { cb.checked = master.checked; });
  onPaxSelectChange();
};

window.clearPaxSelection = function(){
  document.querySelectorAll('.pax-select-chk').forEach(cb => { cb.checked = false; });
  const master = document.getElementById('pax-select-all');
  if(master){ master.checked = false; master.indeterminate = false; }
  onPaxSelectChange();
};

window.filterMoveDest = function(currentId){
  const select = document.getElementById('pax-move-dest');
  const q = (document.getElementById('pax-move-search')?.value||'').toLowerCase().trim();
  if(!select) return;
  const candidates = (D.courses||[])
    .filter(x => x._id !== currentId && !['terminee','annulee','payee'].includes(x.statut))
    .filter(x => {
      if(!q) return true;
      const hay = [
        x.client, x.chauffeur, x.ref, x.depart, x.arrivee, x.lieu,
        x.datetime, x.vehicule, x.codeFact
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    })
    .sort((a,b) => (a.datetime||'').localeCompare(b.datetime||''))
    .slice(0, 50);
  select.innerHTML = candidates.length
    ? candidates.map(x => `<option value="${x._id}">${fdt(x.datetime)} — ${E(x.client||'?')} (${vI(x.vehicule)}) · ${(x.passagers||[]).length} pax${x.chauffeur?' → '+E(x.chauffeur):''}</option>`).join('')
    : '<option value="" disabled>Aucun transfert correspondant</option>';
};

window.doBulkMovePax = async function(fromId){
  const sel = _getSelectedPaxIndexes();
  if(!sel.length){ showToast('Aucun passager coché', true); return; }
  const destId = document.getElementById('pax-move-dest')?.value;
  if(!destId){ showToast('Choisir un transfert de destination', true); return; }
  const fromCourse = D.courses.find(x => x._id === fromId);
  const toCourse = D.courses.find(x => x._id === destId);
  if(!fromCourse || !toCourse){ showToast('Transfert introuvable', true); return; }

  // Recuperer les passagers deplacables
  const movedPax = sel.map(i => fromCourse.passagers[i]).filter(Boolean);
  if(!movedPax.length){ showToast('Passagers introuvables', true); return; }

  // Source : marquer les deplaces absent (preserve l'historique)
  const fromPax = fromCourse.passagers.map((p, i) =>
    sel.includes(i) ? { ...p, present: false } : p
  );
  // Destination : ajouter en present=true
  const toPax = [...(toCourse.passagers||[]), ...movedPax.map(p => ({ ...p, present: true }))];

  // Recomputer les terminaux agreges sur les deux cotes
  const fromTerms = [...new Set(fromPax.filter(p => p.present !== false).map(p => (p.terminal||'').trim()).filter(Boolean))].join('-');
  const toTerms   = [...new Set(toPax.map(p => (p.terminal||'').trim()).filter(Boolean))].join('-');

  try {
    await fbUpdate('courses', fromId, { passagers: fromPax, terminaux: fromTerms, updatedAt: new Date().toISOString() });
    await fbUpdate('courses', destId, { passagers: toPax, pax: toPax.length, terminaux: toTerms, updatedAt: new Date().toISOString() });
    const noms = movedPax.map(p => ((p.prenom||'')+' '+(p.nom||'')).trim()).filter(Boolean).join(', ');
    await addLog(`${movedPax.length} passager(s) déplacé(s) de "${fromCourse.client}" vers "${toCourse.client}" : ${noms}`, [fromId, destId]);
    document.getElementById('edit-course-ov')?.remove();
    await loadAll();
    setTimeout(() => editCourse(fromId), 350);
    showToast(`✓ ${movedPax.length} passager(s) déplacé(s) vers ${toCourse.client}`);
  } catch(e){
    console.warn('doBulkMovePax error:', e);
    showToast('Erreur lors du déplacement', true);
  }
};

window.createCourseFromSelectedPax = function(fromId){
  const sel = _getSelectedPaxIndexes();
  if(!sel.length){ showToast('Aucun passager coché', true); return; }
  const fromCourse = D.courses.find(x => x._id === fromId);
  if(!fromCourse){ showToast('Transfert introuvable', true); return; }
  const chosen = sel.map(i => fromCourse.passagers[i]).filter(Boolean);
  if(!chosen.length){ showToast('Passagers introuvables', true); return; }

  // Ferme le modal d'edition et ouvre un nouveau transfert pre-rempli
  document.getElementById('edit-course-ov')?.remove();
  openCourseModal();
  // Stocke (APRES l'ouverture, qui remet ce marqueur a zero) pour marquer ces
  // passagers "absents" dans la course d'origine une fois la nouvelle creee.
  window._pendingBulkTransferPax = { fromId, paxIndexes: [...sel], nb: chosen.length };
  setTimeout(() => {
    try {
      const depEl = document.getElementById('fc-dep');
      const arrEl = document.getElementById('fc-arr');
      if(depEl) depEl.value = fromCourse.depart || '';
      if(arrEl) arrEl.value = fromCourse.arrivee || '';
      if(fromCourse.cat){
        const catEl = document.getElementById('fc-cat');
        if(catEl){ catEl.value = fromCourse.cat; window._catManuelle = true; }
      }
      if(fromCourse.vehicule){
        const vEl = document.getElementById('fc-veh');
        if(vEl) vEl.value = fromCourse.vehicule;
      }
      if(fromCourse.datetime){
        const dtEl = document.getElementById('fc-dt');
        if(dtEl) dtEl.value = fromCourse.datetime;
      }
      // Pre-remplit la liste des passagers (zone pax copier-coller)
      const paxTxt = chosen.map(p => [
        p.harrivee||'', p.vol||'', p.terminal||'', p.refClient||'',
        ((p.prenom||'')+' '+(p.nom||'')).trim() + (p.tel?' '+p.tel:'')
      ].join(' / ')).join('\n');   // 5 colonnes fixes (heure / vol / terminal / ref / nom tel)
      // Zone "Passagers" du formulaire Nouvelle course = textarea #pax-notes
      const ta = document.getElementById('pax-notes');
      if(ta){ ta.value = paxTxt; try { updatePaxCount(); } catch(e){} }
      else { window._pendingBulkTransferPax = null; showToast('Zone passagers introuvable — recopiez les passagers à la main', true); }
    } catch(e){ console.warn('pre-fill new course error:', e); }
  }, 150);

  showToast(`✓ ${chosen.length} passager(s) prêt(s) — complétez le nouveau transfert puis enregistrez`);
};

window.mergeCourse = function(id) {
  const c = D.courses.find(x=>x._id===id);
  if(!c) return;
  const others = D.courses.filter(x=>x._id!==id&&!['terminee','annulee','payee'].includes(x.statut));
  if(!others.length){showToast('Aucune autre course disponible pour fusion',true);return;}

  const ov = document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:400;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)';
  ov.innerHTML=`<div style="background:var(--card);border:1px solid var(--border2);border-radius:var(--r);width:560px;max-width:100%;box-shadow:var(--shadow)">
    <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
      <div style="font-family:'Inter',sans-serif;font-size:15px;font-weight:700"><i class="fas fa-object-group" style="color:var(--purple)"></i> Fusionner avec une autre course</div>
    </div>
    <div style="padding:18px 20px">
      <div style="font-size:12px;color:var(--muted2);margin-bottom:12px">Les passagers de la course sélectionnée seront ajoutés à <strong style="color:var(--white)">${E(c.client)}</strong>. La course fusionnée sera marquée comme annulée.</div>
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);padding:10px 13px;margin-bottom:12px;font-size:12px">
        <div style="color:var(--muted);margin-bottom:4px">Course principale :</div>
        <div style="font-weight:600">${E(c.ref||c.client)} — ${fdt(c.datetime)} — ${vI(c.vehicule)} — ${(c.passagers||[]).length} pax</div>
      </div>
      <div style="margin-bottom:14px">
        <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">Course à fusionner</div>
        <select id="merge-dest" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:var(--r-sm);padding:10px 12px;color:var(--white);font-size:13px;outline:none">
          <option value="">— Choisir —</option>
          ${others.map(x=>`<option value="${E(x._id)}">${fdt(x.datetime)} — ${E(x.client||'')} — ${(x.passagers||[]).length} pax — ${vI(x.vehicule)} ${x.chauffeur?'→ '+E(x.chauffeur):''}</option>`).join('')}
        </select>
      </div>
    </div>
    <div style="padding:12px 20px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:8px">
      <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-ghost btn-sm">Annuler</button>
      <button onclick="doMerge('${id}')" class="btn btn-p btn-sm" style="background:linear-gradient(135deg,var(--purple),#7c5de8)"><i class="fas fa-object-group"></i> Fusionner</button>
    </div>
  </div>`;
  ov.addEventListener('click', function(e){if(e.target===this)this.remove();});
  document.body.appendChild(ov);
};

window.doMerge = async function(mainId) {
  const destId = document.getElementById('merge-dest').value;
  if(!destId){showToast('Sélectionner une course',true);return;}
  const main = D.courses.find(x=>x._id===mainId);
  const other = D.courses.find(x=>x._id===destId);
  if(!main||!other){showToast('Course introuvable',true);return;}
  // Merge passengers
  const merged = [...(main.passagers||[]), ...(other.passagers||[])];
  await fbUpdate('courses', mainId, {passagers:merged, pax:merged.length, updatedAt:new Date().toISOString()});
  // Mark other as annulée
  await fbUpdate('courses', destId, {statut:'annulee', notes:(other.notes||'')+` [Fusionnée avec ${main.ref||main.client}]`, updatedAt:new Date().toISOString()});
  await addLog(`Courses fusionnées : "${other.client}" → "${main.client}" (${(other.passagers||[]).length} pax transférés)`, [mainId, destId]);
  document.querySelectorAll('div[style*="position:fixed"]').forEach(el=>el.remove());
  await loadAll();
  setTimeout(()=>editCourse(mainId), 400);
  showToast(`Fusion réussie — ${merged.length} passagers au total ✓`);
};

window.togglePaxPresence = async function(courseId, paxIndex) {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c||!c.passagers) return;
  const passagers = [...c.passagers];
  passagers[paxIndex] = {...passagers[paxIndex], present: passagers[paxIndex].present===false ? true : false};
  await fbUpdate('courses', courseId, {passagers, updatedAt:new Date().toISOString()});
  await loadAll();
  document.getElementById('edit-course-ov')?.remove();
  setTimeout(()=>editCourse(courseId), 300);
  showToast('Présence mise à jour ✓');
};

window.openAssignFromEdit = function(id) {
  document.getElementById('edit-course-ov')?.remove();
  openAssign(id);
};




