// MOBILEA — module « Historique, clés API partenaires, horloge » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 24996 à 25188 de app.js (version du 14/12/2026, 14 modules) ───
// ── HISTORIQUE ──
// ── Historique groupé par transfert + évolution du suivi (03/12/2026) ──────
// Chaque action enregistrée sur un transfert porte désormais son identifiant
// (courseId / courseIds). La page « Historique » regroupe alors en UNE carte
// toutes les actions faites sur un même transfert, mélangées dans l'ordre
// chronologique avec l'évolution du suivi (proposé, accepté, en route, sur
// place, à bord, déposé, terminé…) lue sur le transfert lui-même. Les
// anciennes entrées, enregistrées avant ce changement, n'ont pas d'identifiant
// et restent affichées une par une.
const HISTO_SUIVI = [
  ['createdAt', '🆕', 'Transfert créé'],
  ['confirmedAt', '✅', 'Réservation confirmée'],
  ['ouverteLe', '📣', 'Proposé aux chauffeurs'],
  ['attribueeLe', '📌', 'Chauffeur attribué'],
  ['heureAcceptee', '👍', 'Accepté par le chauffeur', 'accepteeLe'],
  ['heureEnRoute', '🚗', 'En route'],
  ['heureAtterrissage', '✈️', 'Atterrissage du vol'],
  ['heureSurPlace', '📍', 'Sur place'],
  ['heureOnboard', '🧳', 'Client à bord'],
  ['heureDepose', '🏁', 'Déposé'],
  ['heureTerminee', '✔️', 'Terminé'],
  ['annuleeLe', '✕', 'Annulé']
];
function histoLogCourses(l) {
  if (!l) return [];
  if (Array.isArray(l.courseIds)) return l.courseIds.filter(function(x){ return typeof x === 'string' && x; });
  return (typeof l.courseId === 'string' && l.courseId) ? [l.courseId] : [];
}
function histoTemps(v) {
  if (!v) return 0;
  const t = Date.parse(v);
  return isNaN(t) ? 0 : t;
}
// Étapes du suivi d'un transfert, chacune avec son heure réelle.
function histoSuiviEtapes(c) {
  const out = [];
  if (!c) return out;
  HISTO_SUIVI.forEach(function(s){
    const v = c[s[0]] || (s[3] ? c[s[3]] : null);
    const t = histoTemps(v);
    if (!t) return;
    let par = '';
    if (s[0] === 'ouverteLe') par = c.ouvertePar || '';
    else if (['heureAcceptee', 'heureEnRoute', 'heureSurPlace', 'heureOnboard', 'heureDepose', 'heureTerminee'].indexOf(s[0]) >= 0) par = c.accepteePar || c.chauffeur || '';
    else if (s[0] === 'createdAt') par = c.auteurNom || c.createdBy || c.creePar || (c.source === 'logipax' ? 'LogiPax' : '');
    out.push({ t: t, at: new Date(t).toISOString(), ico: s[1], text: s[2], by: par, suivi: true });
  });
  return out;
}
// Fil complet d'un transfert : actions + suivi, du plus ancien au plus récent.
function histoFilTransfert(id, c, logs) {
  const ev = (logs || []).filter(function(l){ return histoLogCourses(l).indexOf(id) >= 0; })
    .map(function(l){ return { t: histoTemps(l.at), at: l.at, ico: '', text: l.text || '', by: l.by || '', suivi: false }; });
  // « Transfert créé » est déjà dit par l'action de création quand elle existe.
  const dejaCree = ev.some(function(e){ return /^➕/.test(e.text); });
  histoSuiviEtapes(c).forEach(function(e){ if (!(dejaCree && e.text === 'Transfert créé')) ev.push(e); });
  return ev.sort(function(a, b){ return a.t - b.t; });
}
function histoFilHtml(fil) {
  if (!fil.length) return '<div style="color:var(--muted);font-size:12px;padding:6px 0">Aucune action enregistrée.</div>';
  return '<div style="display:flex;flex-direction:column;gap:6px">' + fil.map(function(e){
    const coul = e.suivi ? '#16a34a' : '#2563eb';
    return '<div style="display:flex;gap:8px;align-items:flex-start;font-size:12px;line-height:1.4">'
      + '<span style="flex:0 0 8px;height:8px;margin-top:5px;border-radius:50%;background:' + coul + '"></span>'
      + '<span style="flex:0 0 auto;font-weight:700;color:var(--muted);white-space:nowrap">' + fdt(e.at) + '</span>'
      + '<span style="flex:1;min-width:0;word-break:break-word">' + (e.suivi ? '<strong>' + e.ico + ' ' + E(e.text) + '</strong>' : E(e.text))
      + (e.by ? ' <span style="color:var(--muted)">— ' + E(e.by) + '</span>' : '') + '</span>'
      + '</div>';
  }).join('') + '</div>';
}
// Qui a saisi la réservation (16/12/2026). Depuis cette date le nom est enregistré
// sur le transfert ; pour les anciens, on le retrouve quand c'est possible
// (action de création de l'historique, espace client, LogiPax, gérant, chauffeur).
const AUTEUR_ROLES = { admin: 'Admin', dispatch: 'Dispatch', gerant: 'Gérant', chauffeur: 'Chauffeur', client: 'Client', partenaire: 'Partenaire', securite: 'Agent sécurité' };
function auteurTransfert(c, logs) {
  if (!c) return null;
  if (c.auteurNom) return { nom: String(c.auteurNom), role: AUTEUR_ROLES[c.auteurRole] || '', quand: c.auteurLe || c.createdAt || '' };
  const cre = (logs || []).filter(function(l){ return l && l.by && /^➕/.test(l.text || '') && histoLogCourses(l).indexOf(c._id) >= 0; })
    .sort(function(a, b){ return histoTemps(a.at) - histoTemps(b.at); })[0];
  if (cre) return { nom: String(cre.by), role: '', quand: cre.at || '' };
  if (c.createdByClient) return { nom: String(c.createdByClient), role: 'Client (espace client)', quand: c.createdAt || '' };
  if (c.source === 'logipax') return { nom: 'LogiPax', role: 'import automatique', quand: c.createdAt || '' };
  if (c.creePar === 'gerant') return { nom: 'Gérant', role: '', quand: c.createdAt || '' };
  if (c.creePar === 'chauffeur') return { nom: String(c.chauffeur || 'Chauffeur'), role: 'Chauffeur', quand: c.createdAt || '' };
  return null;
}
window.auteurTransfert = auteurTransfert;
function auteurTransfertHtml(c) {
  // Visible seulement par l'admin et le dispatch.
  try { if (['admin', 'dispatch'].indexOf(SESSION.role) < 0) return ''; } catch (e) { return ''; }
  let a = null;
  try { a = auteurTransfert(c, D.logs || []); } catch (e) {}
  const base = '<div id="cd-auteur" style="font-size:13px;color:#1a1a1a;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #ececec">✍️ Réservation saisie par : ';
  if (!a) return base + '<span style="color:#8a8a8a">non enregistré pour ce transfert</span></div>';
  return base + '<strong>' + E(a.nom) + '</strong>' + (a.role ? ' <span style="color:#6b7280">· ' + E(a.role) + '</span>' : '')
    + (histoTemps(a.quand) ? ' <span style="color:#6b7280">· ' + fdt(a.quand) + '</span>' : '') + '</div>';
}
// Ligne « Modifiée par le client » (c17, 16/12/2026) : quand un client change le véhicule ou le trajet de sa
// réservation, le prix client est recalculé mais la part du chauffeur ne bouge pas (un client ne peut pas
// l'écrire). L'admin et le dispatch voient ici l'ancien et le nouveau prix, pour vérifier le prix chauffeur.
const MODIF_VEH_NOMS = { eco:'Éco', berline:'Berline', van:'Van', sprinter:'Sprinter', classes:'Classe S', limousine:'Limousine', bus:'Bus', pmr:'Van PMR' };
function modifClientHtml(c) {
  try { if (['admin', 'dispatch'].indexOf(SESSION.role) < 0) return ''; } catch (e) { return ''; }
  if (!c || !c.modifiedByClient) return '';
  const m = (c.modifClient && typeof c.modifClient === 'object') ? c.modifClient : {};
  const eur = function (p) { p = parseFloat(p) || 0; return p > 0 ? (String(Math.round(p * 100) / 100).replace('.', ',') + ' €') : '—'; };
  const nom = function (v) { return MODIF_VEH_NOMS[v] || String(v || ''); };
  let d = '';
  if (Array.isArray(m.veh) && m.veh[0] !== m.veh[1]) d += ' · véhicule : ' + E(nom(m.veh[0])) + ' → <strong>' + E(nom(m.veh[1])) + '</strong>';
  else if (m.trajet) d += ' · trajet modifié';
  if (Array.isArray(m.prix) && m.prix[0] !== m.prix[1]) d += ' · prix : ' + eur(m.prix[0]) + ' → <strong>' + eur(m.prix[1]) + '</strong> <span style="color:#b45309">— prix chauffeur à vérifier</span>';
  return '<div id="cd-modif-client" style="font-size:13px;color:#1a1a1a;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #ececec">✏️ Modifiée par le client : <strong>'
    + E(String(c.modifiedByClient)) + '</strong>' + (histoTemps(c.modifiedAt) ? ' <span style="color:#6b7280">· ' + fdt(c.modifiedAt) + '</span>' : '') + d + '</div>';
}
window.modifClientHtml = modifClientHtml;
// Bloc « Historique & suivi » de la fiche d'un transfert (staff).
function histoTransfertHtml(c) {
  try {
    const fil = histoFilTransfert(c._id, c, D.logs || []);
    return '<div style="margin-top:18px;padding:14px 16px;background:#fafafa;border-radius:14px;border:1px solid #ececec">'
      + auteurTransfertHtml(c)
      + modifClientHtml(c)
      + ((typeof nchCourseHtml === 'function') ? nchCourseHtml(c) : '')
      + '<div style="font-size:11px;font-weight:700;color:#8a8a8a;letter-spacing:0.5px;text-transform:uppercase;margin-bottom:8px">🕘 Historique &amp; suivi du transfert</div>'
      + '<div style="color:#1a1a1a">' + histoFilHtml(fil) + '</div>'
      + '<div style="font-size:11px;color:#8a8a8a;margin-top:8px"><span style="color:#2563eb">●</span> action · <span style="color:#16a34a">●</span> suivi</div>'
      + '</div>';
  } catch (e) { return ''; }
}
window.histoTransfertHtml = histoTransfertHtml;
function histoGrouperActif() {
  try { return localStorage.getItem('mobilea_histo_groupe') !== '0'; } catch (e) { return true; }
}
window.histoGrouperBasculer = function(on) {
  try { localStorage.setItem('mobilea_histo_groupe', on ? '1' : '0'); } catch (e) {}
  renderHistorique();
};
// Case « Grouper par transfert » posée à côté de « masquer les imports ».
function histoCaseGrouper() {
  if (document.getElementById('log-group')) return;
  const ref = document.getElementById('log-hide-auto') || document.getElementById('log-date') || document.getElementById('log-search');
  if (!ref) return;
  const lab = document.createElement('label');
  lab.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;margin-left:10px;white-space:nowrap';
  lab.innerHTML = '<input type="checkbox" id="log-group"' + (histoGrouperActif() ? ' checked' : '') + ' onchange="histoGrouperBasculer(this.checked)"> Grouper par transfert';
  const hote = ref.closest('label') || ref;
  hote.parentNode.insertBefore(lab, hote.nextSibling);
}
function histoJourLocal(t) {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// Vue groupée : une carte par transfert, les autres entrées une par une.
function histoRenderGroupe(wrap, cntEl, logs, q, dateF) {
  const parId = {};
  const seules = [];
  logs.forEach(function(l){
    const ids = histoLogCourses(l);
    if (!ids.length) { seules.push(l); return; }
    ids.forEach(function(id){ (parId[id] = parId[id] || []).push(l); });
  });
  // Les transferts sans action enregistrée mais avec un suivi (le chauffeur a
  // avancé) apparaissent aussi : leur évolution fait partie de l'historique.
  (D.courses || []).forEach(function(c){
    if (c && c._id && !parId[c._id] && histoSuiviEtapes(c).some(function(e){ return e.text !== 'Transfert créé'; })) parId[c._id] = [];
  });
  const items = [];
  Object.keys(parId).forEach(function(id){
    const c = (D.courses || []).find(function(x){ return x && x._id === id; }) || null;
    const fil = histoFilTransfert(id, c, parId[id]);
    if (!fil.length) return;
    if (dateF && !fil.some(function(e){ return histoJourLocal(e.t) === dateF; })) return;
    if (q) {
      const txt = [c && c.client, c && c.chauffeur, c && (c.depart || c.lieu), c && c.arrivee, c && c.passager]
        .concat((c && c.passagers || []).map(function(p){ return p ? (p.prenom || '') + ' ' + (p.nom || '') : ''; }))
        .concat(fil.map(function(e){ return e.text + ' ' + e.by; })).join(' ').toLowerCase();
      if (txt.indexOf(q) < 0) return;
    }
    items.push({ t: fil[fil.length - 1].t, id: id, c: c, fil: fil });
  });
  seules.forEach(function(l){ items.push({ t: histoTemps(l.at), log: l }); });
  items.sort(function(a, b){ return b.t - a.t; });
  if (cntEl) cntEl.textContent = items.length;
  if (!items.length) { wrap.innerHTML = '<div style="color:var(--muted);font-size:12px;text-align:center;padding:20px">Aucune activité</div>'; return; }
  const MAX = 300;
  wrap.innerHTML = '<div style="display:flex;flex-direction:column;gap:10px">' + items.slice(0, MAX).map(function(it){
    if (it.log) {
      const l = it.log;
      return '<div style="padding:8px 12px;border:1px solid var(--border2);border-radius:10px;font-size:12px">'
        + '<div style="color:var(--muted);font-size:11px">' + fdt(l.at) + ' — ' + E(l.by || 'système') + '</div>'
        + '<div style="margin-top:2px;word-break:break-word">' + E(l.text) + '</div></div>';
    }
    const c = it.c;
    const titre = c ? E(c.client || 'Transfert') : 'Transfert supprimé ou archivé';
    const sous = c ? [c.datetime ? '📅 ' + fdt(c.datetime) : '', '📍 ' + E(c.depart || c.lieu || '?') + ' → ' + E(c.arrivee || c.duree || '?'), c.chauffeur ? '👤 ' + E(c.chauffeur) : '👤 non attribué'].filter(Boolean).join(' · ') : '';
    const nbA = it.fil.filter(function(e){ return !e.suivi; }).length, nbS = it.fil.length - nbA;
    return '<div style="border:1px solid var(--border2);border-radius:12px;padding:10px 12px;background:var(--dark)">'
      + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap' + (c ? ';cursor:pointer' : '') + '"' + (c ? ' onclick="viewCourseDetail(\'' + JA(it.id) + '\')" title="Ouvrir le transfert"' : '') + '>'
      + '<div style="min-width:0;flex:1"><div style="font-weight:800;font-size:14px">🚘 ' + titre + '</div>'
      + (sous ? '<div style="font-size:12px;color:var(--muted);margin-top:2px">' + sous + '</div>' : '') + '</div>'
      + '<div style="font-size:11px;white-space:nowrap">' + (c ? sBdg(c.statut) : '') + '</div></div>'
      + '<div style="font-size:11px;color:var(--muted);margin:6px 0 8px">' + nbA + ' action' + (nbA > 1 ? 's' : '') + ' · ' + nbS + ' étape' + (nbS > 1 ? 's' : '') + ' de suivi</div>'
      + histoFilHtml(it.fil)
      + '</div>';
  }).join('') + '</div>'
    + (items.length > MAX ? '<div style="color:var(--muted);font-size:11px;text-align:center;padding:10px">' + MAX + ' éléments affichés sur ' + items.length + ' — affinez avec la recherche ou la date.</div>' : '');
}

function renderHistorique() {
  const wrap=document.getElementById('log-wrap');if(!wrap)return;
  const cntEl=document.getElementById('log-count');
  const q=(document.getElementById('log-search')?.value||'').toLowerCase().trim();
  const dateF=document.getElementById('log-date')?.value||'';

  let logs = D.logs;
  // Masquer le bruit des imports automatiques LogiPax si demandé, pour ne
  // garder que les actions humaines (modifications, assignations…).
  if(document.getElementById('log-hide-auto')?.checked) {
    logs = logs.filter(l => {
      const t = (l.text||'');
      return !/importee?\(s\) depuis LogiPax|LogiPax : \d+ chauffeur/i.test(t);
    });
  }
  // Vue groupée par transfert (actions + évolution du suivi) — par défaut.
  try { histoCaseGrouper(); } catch(e) {}
  if(histoGrouperActif()) { histoRenderGroupe(wrap, cntEl, logs, q, dateF); return; }
  if(q) logs = logs.filter(l=>(l.text||'').toLowerCase().includes(q)||(l.by||'').toLowerCase().includes(q));
  if(dateF) logs = logs.filter(l=>{
    if(!l.at) return false;
    const d = new Date(l.at);
    const localDate = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    return localDate === dateF;
  });

  if(cntEl) cntEl.textContent = logs.length + (logs.length!==D.logs.length ? '/'+D.logs.length : '');
  if(!logs.length){wrap.innerHTML='<div style="color:var(--muted);font-size:12px;text-align:center;padding:20px">Aucune activité</div>';return;}
  const dc=['g','gr','b','r','o'];
  // Afficher jusqu'à 500 entrées (au lieu de 100)
  wrap.innerHTML=`<div class="tl">${logs.slice(0,500).map((l,i)=>`<div class="tl-item"><div class="tl-dot ${dc[i%5]}"></div><div class="tl-time">${fdt(l.at)} — ${E(l.by||'système')}</div><div class="tl-text">${E(l.text)}</div></div>`).join('')}</div>${logs.length>500?`<div style="text-align:center;padding:12px;color:var(--muted);font-size:11px">500 premières sur ${logs.length} — utilisez la recherche ou le filtre date</div>`:''}`;
}

// ─── bloc d'origine : lignes 25381 à 25488 de app.js (version du 14/12/2026, 14 modules) ───
// ── GESTION DES CLÉS API PARTENAIRES ────────────────────────────────────────
// URL de ton Worker API (à mettre à jour après déploiement sur Cloudflare)
const MOBILEA_API_URL = 'https://api.mobilea-app.com';

window.generateApiKey = async function() {
  if(SESSION.role!=='admin'){showToast('Accès non autorisé',true);return;}
  const nameEl = document.getElementById('api-partner-name');
  const nom = (nameEl?.value||'').trim();
  if(!nom) { showToast('Saisissez le nom du partenaire', true); return; }
  // Générer une clé aléatoire solide
  const key = 'mbla_' + Array.from(crypto.getRandomValues(new Uint8Array(24))).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('');
  try {
    await fbPush('api_keys', { nom: nom.slice(0,80), key, active: true, createdAt: new Date().toISOString() });
    await addLog(`Clé API générée pour le partenaire : ${nom}`);
    if(nameEl) nameEl.value = '';
    showToast('Clé API générée ✓');
    renderApiKeys();
  } catch(e) { showToast('Erreur génération', true); }
};

async function renderApiKeys() {
  const wrap = document.getElementById('api-keys-list');
  if(!wrap) return;
  let keys = [];
  try { keys = await fbGet('api_keys'); } catch(e) { keys = []; }
  if(!keys || !keys.length) {
    wrap.innerHTML = '<div style="font-size:12px;color:var(--muted2);padding:10px;text-align:center">Aucune clé API pour le moment.</div>';
    return;
  }
  wrap.innerHTML = keys.map(k => `
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="font-weight:700;font-size:13px">${E(k.nom||'Partenaire')} ${k.active===false?'<span style="color:#ef4444;font-size:11px">(désactivée)</span>':'<span style="color:#22c55e;font-size:11px">(active)</span>'}</div>
        <div style="display:flex;gap:6px">
          <button onclick="toggleApiKey('${k._id}',${k.active===false})" style="background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:5px 10px;color:var(--white);font-size:11px;cursor:pointer">${k.active===false?'Réactiver':'Désactiver'}</button>
          <button onclick="deleteApiKey('${k._id}','${JA(k.nom||'')}')" style="background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.4);border-radius:6px;padding:5px 10px;color:#ef4444;font-size:11px;cursor:pointer">🗑️</button>
        </div>
      </div>
      <div style="margin-top:8px;display:flex;gap:6px;align-items:center">
        <input readonly value="${E(k.key||'')}" style="flex:1;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px 10px;color:var(--gold);font-size:11px;font-family:monospace" onclick="this.select()">
        <button onclick="copyApiKey('${JA(k.key||'')}')" style="background:var(--gold);border:none;border-radius:6px;padding:6px 12px;color:#111;font-size:11px;font-weight:700;cursor:pointer">Copier</button>
      </div>
    </div>
  `).join('');
}

window.toggleApiKey = async function(id, activate) {
  try { await fbUpdate('api_keys', id, { active: activate }); showToast(activate?'Clé réactivée':'Clé désactivée'); renderApiKeys(); }
  catch(e) { showToast('Erreur', true); }
};

window.deleteApiKey = async function(id, nom) {
  showConfirm('Supprimer cette clé API ?', `Le partenaire "${nom}" ne pourra plus envoyer de transferts.`, async()=>{
    try { await fbDelete('api_keys', id); await addLog(`Clé API supprimée : ${nom}`); showToast('Clé supprimée'); renderApiKeys(); }
    catch(e) { showToast('Erreur', true); }
  });
};

window.copyApiKey = function(key) {
  navigator.clipboard?.writeText(key).then(
    ()=>showToast('Clé copiée ✓'),
    ()=>showToast('Copie impossible — sélectionnez manuellement', true)
  );
};

window.changeAdminPass = async function() {
  if(SESSION.role!=='admin'){showToast('Accès non autorisé',true);return;}
  const p1=document.getElementById('new-pass').value;
  const p2=document.getElementById('conf-pass').value;
  if(!p1||!p2){showToast('Remplissez les deux champs',true);return;}
  if(p1!==p2){showToast('Les mots de passe ne correspondent pas',true);return;}
  if(p1.length<8){showToast('Minimum 8 caractères',true);return;}
  await fetch(`${FB_URL}/config/admin_pass.json${authParam(await getAuthToken())}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(p1)});
  showToast('Mot de passe changé ✓');
};

window.loadDemoData = async function() {
  if(SESSION.role!=='admin'){showToast('Accès non autorisé',true);return;}
  if(!confirm('Charger les 3 transferts de démonstration ?'))return;
  showToast('Chargement en cours...');
  if(!D.chauffeurs.length){
    const ch=[
      {prenom:'Florent',nom:'',tel:'+33 6 11 22 33 44',pin:'111111',vehicule:'berline',statut:'disponible'},
      {prenom:'Mehdi',nom:'',tel:'+33 6 22 33 44 55',pin:'222222',vehicule:'van',statut:'disponible'},
      {prenom:'Sofiane',nom:'',tel:'+33 6 33 44 55 66',pin:'333333',vehicule:'berline',statut:'disponible'},
      {prenom:'Mourad',nom:'',tel:'+33 6 44 55 66 77',pin:'444444',vehicule:'van',statut:'disponible'}
    ];
    for(const c of ch) await fbPush('chauffeurs',{...c,createdAt:new Date().toISOString()});
  }
  const demos = [{"type":"transfert","client":"DEMO","datetime":"2026-01-15T09:00","depart":"CDG Terminal 2E","arrivee":"Paris Centre","vehicule":"berline","pax":1,"passagers":[{"prenom":"Jean","nom":"Exemple","tel":"+33600000001","vol":"AF1234","terminal":"2E","harrivee":"09:00","refClient":"DEMO-001","notes":""}]},{"type":"transfert","client":"DEMO","datetime":"2026-01-15T14:30","depart":"Disneyland Paris","arrivee":"ORY Orly 4","vehicule":"van","pax":3,"passagers":[{"prenom":"Marie","nom":"Test","tel":"+33600000002","vol":"","terminal":"","harrivee":"","refClient":"DEMO-002","notes":"Exemple"}]},{"type":"mise-a-disposition","client":"DEMO","datetime":"2026-01-16T18:00","depart":"Paris Gare de Lyon","arrivee":"","vehicule":"berline","pax":2,"passagers":[{"prenom":"Paul","nom":"Fictif","tel":"+33600000003","vol":"","terminal":"","harrivee":"","refClient":"DEMO-003","notes":""}]}]
  let count = 0;
  for(const d of demos) {
    await fbPush('courses',{...d,createdAt:new Date().toISOString()});
    count++;
    if(count % 10 === 0) showToast(`Chargement... ${count}/3`);
  }
  await addLog('3 transferts de démo chargés');
  await loadAll();
  showToast('3 transferts de démo chargés ✓');
};

window.resetAll = async function() {
  for(const p of['courses','chauffeurs','clients','tarifs','vehicules','logs']) await fbDel(p);
  await loadAll();
  showToast('Base réinitialisée');
};

// ─── bloc d'origine : lignes 25537 à 25539 de app.js (version du 14/12/2026, 14 modules) ───
// ── CLOCK ──
function startClock(){const u=()=>{const el=document.getElementById('clock');if(el)el.textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'});};u();setInterval(u,1000);}

