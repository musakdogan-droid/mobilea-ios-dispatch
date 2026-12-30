// MOBILEA — module « Dispatch : passagers, corbeille, lien chauffeur externe, conflits, dispatch automatique, enregistrement » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 6086 à 6507 de app.js (version du 14/12/2026, 14 modules) ───
// ── Passagers : cocher → déplacer ou copier vers un autre transfert ──
// (29/11/2026) Dans « Modifier » : une case ☐ par passager. Une fois cochés,
// « Déplacer » ou « Copier » ouvre une recherche de transferts (même jour en
// premier). Déplacer = ajoutés à l'autre transfert et laissés ici en ❌.
// Copier = ajoutés à l'autre transfert, rien ne change ici.
function gePaxSel(courseId) {
  if (!window._gePaxSel || window._gePaxSel.id !== courseId) window._gePaxSel = { id: courseId, sel: {} };
  return window._gePaxSel.sel;
}
function gePaxListeHtml(c) {
  const sel = gePaxSel(c._id);
  return (c.passagers || []).map(function(p, i) {
    const isPresent = p.present !== false;
    const nom = ((p.prenom || '') + ' ' + (p.nom || '')).trim() || ('Passager ' + (i + 1));
    const coche = !!sel[i];
    const info = [p.vol, p.terminal, p.tel].filter(Boolean).join(' · ');
    return '<div style="display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid #f5f5f5">'
      + '<button type="button" aria-label="Sélectionner ' + E(nom) + '" onclick="gePaxCocher(\'' + c._id + '\',' + i + ')" style="width:30px;height:30px;flex-shrink:0;border-radius:8px;border:2px solid ' + (coche ? '#1a73e8' : '#c4c9d0') + ';background:' + (coche ? '#1a73e8' : '#fff') + ';color:#fff;font-size:18px;font-weight:800;line-height:1;cursor:pointer;padding:0">' + (coche ? '✓' : '') + '</button>'
      + '<div onclick="geTogglePaxPresence(\'' + c._id + '\',' + i + ')" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;cursor:pointer">'
      +   '<span style="font-size:24px;flex-shrink:0;line-height:1">' + (isPresent ? '✅' : '❌') + '</span>'
      +   '<div style="flex:1;min-width:0">'
      +     '<div style="font-size:17px;font-weight:600;color:' + (isPresent ? '#1a1a1a' : '#999') + ';' + (isPresent ? '' : 'text-decoration:line-through') + '">' + E(nom) + '</div>'
      +     (info ? '<div style="font-size:13px;color:#888">' + E(info) + '</div>' : '')
      +   '</div>'
      + '</div>'
      + '</div>';
  }).join('');
}
function gePaxMajBarre(courseId) {
  const bar = document.getElementById('ge-pax-sel-bar');
  if (!bar) return;
  const n = Object.keys(gePaxSel(courseId)).length;
  if (!n) { bar.innerHTML = ''; return; }
  bar.innerHTML = '<div style="margin-top:10px;padding:10px;background:#eef4ff;border:1px solid #cfe0ff;border-radius:12px">'
    + '<div style="font-size:13px;font-weight:700;color:#1a56b0;margin-bottom:8px">' + n + ' passager' + (n > 1 ? 's' : '') + ' sélectionné' + (n > 1 ? 's' : '') + '</div>'
    + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">'
    + '<button type="button" onclick="gePaxChoisirCible(\'' + courseId + '\',\'deplacer\')" style="padding:12px 6px;border:none;border-radius:10px;background:#1a73e8;color:#fff;font-size:14px;font-weight:700;cursor:pointer">🔀 Déplacer vers…</button>'
    + '<button type="button" onclick="gePaxChoisirCible(\'' + courseId + '\',\'copier\')" style="padding:12px 6px;border:1px solid #1a73e8;border-radius:10px;background:#fff;color:#1a73e8;font-size:14px;font-weight:700;cursor:pointer">📋 Copier vers…</button>'
    + '</div>'
    + '<button type="button" onclick="gePaxToutDecocher(\'' + courseId + '\')" style="margin-top:8px;width:100%;padding:8px;border:none;background:none;color:#666;font-size:13px;cursor:pointer">Tout décocher</button>'
    + '</div>';
}
window.gePaxCocher = function(courseId, i) {
  const sel = gePaxSel(courseId);
  if (sel[i]) delete sel[i]; else sel[i] = true;
  const c = D.courses.find(function(x){ return x._id === courseId; });
  const list = document.getElementById('ge-pax-presence-list');
  if (c && list) list.innerHTML = gePaxListeHtml(c);
  gePaxMajBarre(courseId);
};
window.gePaxToutDecocher = function(courseId) {
  window._gePaxSel = { id: courseId, sel: {} };
  const c = D.courses.find(function(x){ return x._id === courseId; });
  const list = document.getElementById('ge-pax-presence-list');
  if (c && list) list.innerHTML = gePaxListeHtml(c);
  gePaxMajBarre(courseId);
};
function gePaxNorm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function gePaxLigneCourse(x, memeJour) {
  const dt = x.datetime || '';
  const heure = dt.slice(11, 16) || '--:--';
  const jour = dt ? dt.slice(8, 10) + '/' + dt.slice(5, 7) : '';
  const nbPax = (x.passagers && x.passagers.length) || x.pax || 1;
  const vols = [...new Set((x.passagers || []).map(function(p){ return p.vol; }).filter(Boolean))].join(', ');
  return '<div onclick="gePaxConfirmer(\'' + x._id + '\')" style="padding:12px 14px;border-bottom:1px solid #eee;cursor:pointer">'
    + '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">'
    +   '<span style="font-size:16px;font-weight:800;color:#111">' + E(heure) + '</span>'
    +   (memeJour ? '' : '<span style="font-size:12px;font-weight:700;color:#b45309;background:#fef3c7;border-radius:6px;padding:1px 6px">' + E(jour) + '</span>')
    +   '<span style="font-size:15px;font-weight:600;color:#1a1a1a;min-width:0;overflow:hidden;text-overflow:ellipsis">' + E(x.client || '—') + '</span>'
    + '</div>'
    + '<div style="font-size:13px;color:#555;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + E((x.depart || '?') + ' → ' + (x.arrivee || '?')) + '</div>'
    + '<div style="font-size:12px;color:#888;margin-top:2px">👥 ' + nbPax + ' pax' + (vols ? ' · ✈️ ' + E(vols) : '') + ' · ' + (x.chauffeur ? '👤 ' + E(x.chauffeur) : '<span style="color:#d97706">sans chauffeur</span>') + '</div>'
    + '</div>';
}
window.gePaxChoisirCible = function(courseId, action) {
  const c = D.courses.find(function(x){ return x._id === courseId; });
  if (!c) return;
  const n = Object.keys(gePaxSel(courseId)).length;
  if (!n) return;
  window._gePaxAction = { source: courseId, action: action };
  const old = document.getElementById('ge-pax-cible-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'ge-pax-cible-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:700;background:#fff;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px)';
  ov.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #eee">'
    + '<button type="button" onclick="document.getElementById(\'ge-pax-cible-ov\').remove()" style="background:none;border:none;font-size:17px;color:#1a73e8;cursor:pointer;padding:6px 4px">Annuler</button>'
    + '<div style="flex:1;text-align:center;font-size:16px;font-weight:700;color:#111">' + (action === 'copier' ? '📋 Copier' : '🔀 Déplacer') + ' ' + n + ' passager' + (n > 1 ? 's' : '') + '</div>'
    + '<span style="width:60px"></span></div>'
    + '<div style="padding:10px 14px;border-bottom:1px solid #eee"><input id="ge-pax-q" type="search" placeholder="Rechercher : client, chauffeur, vol, nom, ville…" autocomplete="off" style="width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #d1d5db;border-radius:12px;font-size:16px;background:#f8f9fa;color:#111"></div>'
    + '<div id="ge-pax-res" style="flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:env(safe-area-inset-bottom,0px)"></div>';
  document.body.appendChild(ov);
  const inp = ov.querySelector('#ge-pax-q');
  inp.oninput = function(){ gePaxChercher(courseId, inp.value); };
  gePaxChercher(courseId, '');
  setTimeout(function(){ try { inp.focus(); } catch (e) {} }, 50);
};
function gePaxChercher(courseId, q) {
  const box = document.getElementById('ge-pax-res');
  if (!box) return;
  const c = D.courses.find(function(x){ return x._id === courseId; }) || {};
  const jourSrc = (c.datetime || '').slice(0, 10);
  const tSrc = c.datetime ? new Date(c.datetime).getTime() : Date.now();
  const mots = gePaxNorm(q).split(/\s+/).filter(Boolean);
  const liste = (D.courses || []).filter(function(x){
    if (!x || x._id === courseId || x.statut === 'annulee' || x._deleted) return false;
    if (!mots.length) return (x.datetime || '').slice(0, 10) === jourSrc;
    const txt = gePaxNorm([x.client, x.chauffeur, x.depart, x.arrivee, x.ref, x.codeFact, x.datetime ? fdt(x.datetime) : '',
      (x.passagers || []).map(function(p){ return [p.prenom, p.nom, p.vol, p.refClient, p.tel].join(' '); }).join(' ')].join(' '));
    return mots.every(function(m){ return txt.indexOf(m) >= 0; });
  }).sort(function(a, b){
    const ja = (a.datetime || '').slice(0, 10) === jourSrc ? 0 : 1, jb = (b.datetime || '').slice(0, 10) === jourSrc ? 0 : 1;
    if (ja !== jb) return ja - jb;
    if (!ja) return String(a.datetime || '').localeCompare(String(b.datetime || ''));
    return Math.abs(new Date(a.datetime || 0) - tSrc) - Math.abs(new Date(b.datetime || 0) - tSrc);
  }).slice(0, 40);
  if (!liste.length) {
    box.innerHTML = '<div style="padding:30px 16px;text-align:center;color:#888;font-size:14px">' + (mots.length ? 'Aucun transfert trouvé.' : 'Aucun autre transfert ce jour-là. Tapez un nom, un vol ou un client pour chercher les autres jours.') + '</div>';
    return;
  }
  const nbJour = liste.filter(function(x){ return (x.datetime || '').slice(0, 10) === jourSrc; }).length;
  let h = '';
  if (nbJour) h += '<div style="padding:8px 14px;font-size:11px;font-weight:700;color:#5f6368;text-transform:uppercase;letter-spacing:.5px;background:#f8f9fa">Même jour' + (c.datetime ? ' — ' + E(jourSrc.split('-').reverse().join('/')) : '') + '</div>';
  liste.forEach(function(x, k){
    const mj = (x.datetime || '').slice(0, 10) === jourSrc;
    if (!mj && (k === 0 || (liste[k - 1].datetime || '').slice(0, 10) === jourSrc)) h += '<div style="padding:8px 14px;font-size:11px;font-weight:700;color:#5f6368;text-transform:uppercase;letter-spacing:.5px;background:#f8f9fa">Autres jours</div>';
    h += gePaxLigneCourse(x, mj);
  });
  box.innerHTML = h;
}
window.gePaxConfirmer = function(cibleId) {
  const a = window._gePaxAction; if (!a) return;
  const src = D.courses.find(function(x){ return x._id === a.source; });
  const cible = D.courses.find(function(x){ return x._id === cibleId; });
  if (!src || !cible) return;
  const idx = Object.keys(gePaxSel(a.source)).map(Number).sort(function(x, y){ return x - y; });
  const noms = idx.map(function(i){ const p = (src.passagers || [])[i] || {}; return ((p.prenom || '') + ' ' + (p.nom || '')).trim() || ('Passager ' + (i + 1)); });
  const ov = document.getElementById('ge-pax-cible-ov'); if (!ov) return;
  const old = document.getElementById('ge-pax-conf'); if (old) old.remove();
  const d = document.createElement('div');
  d.id = 'ge-pax-conf';
  d.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  d.innerHTML = '<div style="width:100%;max-width:520px;background:#fff;border-radius:18px 18px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px))">'
    + '<div style="font-size:17px;font-weight:800;color:#111;margin-bottom:8px">' + (a.action === 'copier' ? '📋 Copier' : '🔀 Déplacer') + ' vers ce transfert ?</div>'
    + '<div style="font-size:14px;color:#333;line-height:1.5"><b>' + noms.map(E).join(', ') + '</b></div>'
    + '<div style="font-size:13px;color:#555;margin-top:8px;padding:10px;background:#f8f9fa;border-radius:10px">→ ' + E(fdt(cible.datetime || '')) + ' · ' + E(cible.client || '—') + '<br>' + E((cible.depart || '?') + ' → ' + (cible.arrivee || '?')) + (cible.chauffeur ? '<br>👤 ' + E(cible.chauffeur) : '') + '</div>'
    + '<div style="font-size:12px;color:#888;margin-top:8px">' + (a.action === 'copier' ? 'Les passagers restent aussi dans ce transfert-ci.' : 'Ils seront ajoutés à l\'autre transfert et resteront ici en ❌ (absents).') + ' Les prix ne sont pas modifiés.</div>'
    + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:14px">'
    + '<button type="button" id="ge-pax-non" style="padding:13px;border:1px solid #d1d5db;border-radius:12px;background:#fff;font-size:15px;cursor:pointer">Retour</button>'
    + '<button type="button" id="ge-pax-oui" style="padding:13px;border:none;border-radius:12px;background:#1a73e8;color:#fff;font-size:15px;font-weight:700;cursor:pointer">Confirmer</button>'
    + '</div></div>';
  ov.appendChild(d);
  d.querySelector('#ge-pax-non').onclick = function(){ d.remove(); };
  d.querySelector('#ge-pax-oui').onclick = async function(){
    this.disabled = true; this.textContent = '…';
    const ok = await gePaxTransferer(a.source, cibleId, idx, a.action);
    if (ok) ov.remove(); else { this.disabled = false; this.textContent = 'Confirmer'; }
  };
};
async function gePaxTransferer(srcId, cibleId, idx, action) {
  const src = D.courses.find(function(x){ return x._id === srcId; });
  const cible = D.courses.find(function(x){ return x._id === cibleId; });
  if (!src || !cible || !idx.length) return false;
  const now = new Date().toISOString();
  const cle = function(p){ return gePaxNorm(((p.prenom || '') + ' ' + (p.nom || '')).trim()) + '|' + String(p.tel || '').replace(/\D/g, '').slice(-9); };
  // Copie dans le transfert choisi (présents), sans doublon
  const pCible = (cible.passagers || []).map(function(p){ return Object.assign({}, p); });
  const deja = {}; pCible.forEach(function(p){ deja[cle(p)] = true; });
  let ajoutes = 0;
  idx.forEach(function(i){
    const p = (src.passagers || [])[i]; if (!p) return;
    const k = cle(p); if (deja[k]) return; deja[k] = true;
    pCible.push({ harrivee: p.harrivee || '', vol: p.vol || '', terminal: p.terminal || '', refClient: p.refClient || '', prenom: p.prenom || '', nom: p.nom || '', tel: p.tel || '', present: true });
    ajoutes++;
  });
  const terminaux = [...new Set(pCible.map(function(p){ return (p.terminal || '').trim(); }).filter(Boolean))].join('-');
  const majCible = { passagers: pCible, pax: pCible.length || 1, terminaux: terminaux || cible.terminaux || '', updatedAt: now };
  try { await fbUpdate('courses', cibleId, majCible); }
  catch (e) { showToast('Enregistrement impossible : réessayez', true); return false; }
  Object.assign(cible, majCible);
  // Déplacer : on les laisse dans ce transfert, marqués ❌
  if (action === 'deplacer') {
    const pSrc = (src.passagers || []).map(function(p, i){ return idx.indexOf(i) >= 0 ? Object.assign({}, p, { present: false }) : p; });
    try { await fbUpdate('courses', srcId, { passagers: pSrc, updatedAt: now }); } catch (e) {}
    src.passagers = pSrc;
    if (!window._gePresenceOverride) window._gePresenceOverride = {};
    if (!window._gePresenceOverride[srcId]) window._gePresenceOverride[srcId] = {};
    idx.forEach(function(i){ window._gePresenceOverride[srcId][i] = false; });
  }
  const noms = idx.map(function(i){ const p = (src.passagers || [])[i] || {}; return ((p.prenom || '') + ' ' + (p.nom || '')).trim(); }).filter(Boolean).join(', ');
  try { await addLog((action === 'copier' ? '📋 Passager(s) copié(s) : ' : '🔀 Passager(s) déplacé(s) : ') + noms + ' — de « ' + (src.client || '') + ' ' + fdt(src.datetime || '') + ' » vers « ' + (cible.client || '') + ' ' + fdt(cible.datetime || '') + ' »', [srcId, cibleId]); } catch (e) {}
  // LogiPax : mise à jour seulement si le transfert y est déjà (jamais de création)
  try { if (cible.logipaxNumBon && !cible.noLogipax && typeof syncToLogipax === 'function') syncToLogipax(Object.assign({}, cible, { _id: cibleId }), 'update'); } catch (e) {}
  // Prévenir les chauffeurs concernés
  try {
    const prevenir = async function(course, titre){
      if (!course.chauffeur) return;
      const did = getChauffeurIdByName(course.chauffeur); if (!did) return;
      await sendPushNotification(titre + ' — ' + course.chauffeur, (course.client || '') + ' | ' + fdt(course.datetime || '') + ' | ' + noms, 'https://app.mobilea-app.com/?course=' + course._id, [did]);
    };
    if (ajoutes) await prevenir(cible, '👥 Passager ajouté');
    if (action === 'deplacer' && src.chauffeur !== cible.chauffeur) await prevenir(src, '🔀 Passager retiré');
  } catch (e) {}
  // Écran « Modifier » : on décoche et on rafraîchit la liste
  window._gePaxSel = { id: srcId, sel: {} };
  const list = document.getElementById('ge-pax-presence-list');
  if (list) list.innerHTML = gePaxListeHtml(src);
  gePaxMajBarre(srcId);
  try { renderAll(); } catch (e) {}
  showToast((action === 'copier' ? '📋 ' : '🔀 ') + (ajoutes ? ajoutes + ' passager' + (ajoutes > 1 ? 's' : '') + (action === 'copier' ? ' copié' : ' déplacé') + (ajoutes > 1 ? 's' : '') + ' vers ' + (cible.client || 'l\'autre transfert') : 'Déjà présent(s) dans l\'autre transfert') + (action === 'deplacer' ? ' (❌ ici)' : ''));
  return true;
}
window.gePaxChercher = gePaxChercher;

window.saveCourseGoogle = async function(id) {
  // Départ et Arrivée lus depuis leurs champs séparés (plus de découpage de titre)
  const depart = (document.getElementById('ge-depart')?.value||'').trim();
  const arrivee = (document.getElementById('ge-arrivee')?.value||'').trim();
  const datetime = document.getElementById('ge-datetime').value;
  const code = document.getElementById('ge-code').value.trim();
  const chauffeur = document.getElementById('ge-chauffeur').value.trim();
  const client = (document.getElementById('ge-client')?.value||'').trim();
  const tel = (document.getElementById('ge-tel')?.value||'').trim();
  const vehicule = document.getElementById('ge-vehicule')?.value || 'berline';
  let prix = document.getElementById('ge-prix')?.value!=='' ? parseFloat(document.getElementById('ge-prix').value) : null;
  let prixChauffeur = document.getElementById('ge-prix-chauffeur')?.value!=='' ? parseFloat(document.getElementById('ge-prix-chauffeur').value) : null;
  const payMode = document.getElementById('ge-pay-mode')?.value || 'mobilea';
  let marge = (prix!=null && prixChauffeur!=null) ? Math.max(0, prix-prixChauffeur) : null;
  const paxText = document.getElementById('ge-pax').value.trim();
  const notes = document.getElementById('ge-notes').value.trim();

  // Avant de re-parser le textarea, recupere l'etat present/absent actuel +
  // les overrides faits via les clics ✅/❌ dans la modale
  const _coursAvant = (D.courses||[]).find(x => x._id === id);
  // Délai minimum de réservation (Sprinter, Classe S, Limousine), pour tout le monde (16/12/2026). Ne bloque pas
  // un transfert déjà enregistré dont on ne change ni la date ni la gamme, ni un transfert passé.
  try { await resaDelaisCharger(); if(resaRefuse(vehicule, datetime, _coursAvant || null, true)) { showToast(resaMessage(vehicule), true); return; } } catch(e){}
  const _presenceAvant = (_coursAvant && _coursAvant.passagers) ? _coursAvant.passagers.map(p => p.present !== false) : [];
  const _overrideMap = (window._gePresenceOverride && window._gePresenceOverride[id]) || {};

  // Parser les passagers — parser INTELLIGENT qui detecte si la 1ere colonne
  // est une heure (HH:MM/HHhMM/empty = format 5-col) ou directement le vol
  // (format 4-col LogiPax sans heure). CAS IMPORTANT : si p[0] est vide,
  // c'est le format 5 colonnes avec heure vide — NE PAS decaler.
  const _isHeure = (s) => /^\d{1,2}[:h.]\d{2}$/.test((s||'').trim());
  const passagers = paxText ? paxText.split('\n').filter(l=>l.trim()).map((line, idx)=>{
    const p=line.split('/').map(s=>s.trim());
    // Format 5 colonnes si : p[0] est une heure OU p[0] est vide (heure absente
    // mais slot present). Format 4 colonnes uniquement si p[0] est NON vide
    // et NON heure (ex: "EZY3034").
    const avecHeure = (p[0] === '') || _isHeure(p[0]);
    // Ligne SANS aucun « / » (texte libre) : c'est un nom, pas un n° de vol.
    // Les autres champs resteront ceux d'avant (protection anti-perte).
    const texteLibre = (p.length === 1);
    const harrivee  = texteLibre ? '' : (avecHeure ? (p[0]||'') : '');
    const vol       = texteLibre ? '' : (avecHeure ? (p[1]||'') : (p[0]||''));
    const terminal  = texteLibre ? '' : (avecHeure ? (p[2]||'') : (p[1]||''));
    const refClient = texteLibre ? '' : (avecHeure ? (p[3]||'') : (p[2]||''));
    // Nom+tel : on recupere TOUT ce qui reste a partir de nomTelStart, meme
    // si l'utilisateur a mis des "/" en trop dans le nom. On recombine avec
    // ' / ' pour ne RIEN perdre, puis on extrait le telephone a la fin.
    // Ex: "Dupont / Jr +33612345678" reste intact au lieu de perdre " Jr".
    const nomTelStart = texteLibre ? 0 : (avecHeure ? 4 : 3);
    const nomTelCombine = p.slice(nomTelStart).join(' / ').trim();
    const lastPart = (p[p.length-1]||'').trim();
    const lastPartCleaned = lastPart.replace(/[\s\-\(\)\.]/g,'');
    let tel='', nomComplet='';
    // Cas 1 : le DERNIER champ est purement un telephone → tel = dernier champ,
    //          nom = tout ce qui precede (recombine avec ' / ')
    if(p.length > nomTelStart + 1 && /^[\+\d]{7,15}$/.test(lastPartCleaned)) {
      tel = lastPart;
      nomComplet = p.slice(nomTelStart, p.length - 1).join(' / ').trim();
    } else {
      // Cas 2 : chercher un numero de tel a la fin du texte combine
      const m = nomTelCombine.match(/(\+[\d\s\-\.]{7,18}|\b[\d]{8,15})$/);
      if(m){
        tel = m[1].trim();
        nomComplet = nomTelCombine.slice(0, nomTelCombine.lastIndexOf(m[1])).trim();
      } else {
        // Cas 3 : numéro au milieu du texte (du texte a été ajouté après) →
        // on le sort quand même du nom.
        const tous = nomTelCombine.match(/(\+[\d][\d\s\-\.]{6,17}\d|\b\d{8,15}\b)/g);
        if(tous && tous.length){
          tel = tous[tous.length-1].trim();
          nomComplet = nomTelCombine.replace(tous[tous.length-1], ' ').replace(/\s+/g,' ').trim();
        } else {
          nomComplet = nomTelCombine;
        }
      }
    }
    const pays=['Italy','France','Germany','Spain','UK','USA','Belgium','Netherlands','Switzerland','Portugal','Sweden','Norway','Denmark','Finland','Austria','Poland','Brazil','Ireland','Australia','Canada'];
    const words=nomComplet.split(/\s+/);
    if(words.length>1&&pays.some(x=>x.toLowerCase()===words[words.length-1].toLowerCase())){
      nomComplet=words.slice(0,-1).join(' ');
    }
    const parts=nomComplet.split(/\s+/);
    // Preserve present/absent : override (clic dans modale) > etat avant > true
    let present = true;
    if(_overrideMap[idx] !== undefined) present = _overrideMap[idx];
    else if(_presenceAvant[idx] !== undefined) present = _presenceAvant[idx];

    // ★ PROTECTION ANTI-PERTE : si un champ parse est vide MAIS que l'original
    // avait une valeur, on garde l'original. L'utilisateur peut taper n'importe
    // quoi dans la zone sans risquer de perdre les donnees pre-existantes.
    const _paxAvant = (_coursAvant && _coursAvant.passagers) ? _coursAvant.passagers[idx] : null;
    const _prenom = parts[0] || '';
    const _nom = parts.slice(1).join(' ');
    const _keep = (nouvelleVal, ancienneVal) => (String(nouvelleVal||'').trim() || String(ancienneVal||'').trim() || '');
    return{
      harrivee:  _keep(harrivee,   _paxAvant?.harrivee),
      vol:       _keep(vol,        _paxAvant?.vol),
      terminal:  _keep(terminal,   _paxAvant?.terminal),
      refClient: _keep(refClient,  _paxAvant?.refClient),
      prenom:    _keep(_prenom,    _paxAvant?.prenom),
      nom:       _keep(_nom,       _paxAvant?.nom),
      tel:       _keep(tel,        _paxAvant?.tel),
      present
    };
  }) : [];
  // Nettoie les overrides pour cette course (modif terminee)
  if(window._gePresenceOverride && window._gePresenceOverride[id]) delete window._gePresenceOverride[id];

  const avant = (D.courses||[]).find(x => x._id === id) || null;
  // Recomputer le champ agrege c.terminaux a partir des terminaux de chaque
  // passager, sinon les vues qui affichent c.terminaux (tableau dispatch,
  // carte agenda, liste client) restent coincees sur l'ancienne valeur
  // apres edition (ex: 2F -> 2E). Deduplique et joint par '-'.
  const terminauxAgg = [...new Set(passagers.map(p => (p.terminal||'').trim()).filter(Boolean))].join('-');

  // RECALCUL AUTOMATIQUE DU PRIX quand le nombre de terminaux change
  // (ex: ajout d'un passager avec terminal different apres import LogiPax).
  // On applique la grille tarifaire = prix de base + supplement par terminal
  // supplementaire. On ne recalcule QUE si l'utilisateur n'a pas modifie
  // manuellement les prix dans l'ecran (sinon on respecte son choix).
  try {
    const nbTermAvant = _coursAvant && _coursAvant.terminaux ? String(_coursAvant.terminaux).split('-').filter(Boolean).length : 1;
    const nbTermApres = terminauxAgg ? terminauxAgg.split('-').filter(Boolean).length : 1;
    const prixAvantSaisie = _coursAvant ? (_coursAvant.prix != null ? parseFloat(_coursAvant.prix) : null) : null;
    const prixChAvantSaisie = _coursAvant ? (_coursAvant.prixChauffeur != null ? parseFloat(_coursAvant.prixChauffeur) : null) : null;
    const prixInchange = (prix === prixAvantSaisie) || (prix == null && prixAvantSaisie == null);
    const prixChInchange = (prixChauffeur === prixChAvantSaisie) || (prixChauffeur == null && prixChAvantSaisie == null);

    if(nbTermAvant !== nbTermApres && prixInchange && prixChInchange && client && depart && arrivee) {
      const nouveauTarif = await calculerPrixAutoImport(client, depart, arrivee, vehicule, terminauxAgg);
      if(nouveauTarif) {
        const ancienPrix = prix, ancienPrixCh = prixChauffeur;
        if((nouveauTarif.client||0) > 0) prix = nouveauTarif.client;
        if((nouveauTarif.chauffeur||0) > 0) prixChauffeur = nouveauTarif.chauffeur;
        marge = (prix!=null && prixChauffeur!=null) ? Math.max(0, prix-prixChauffeur) : null;
        const diffTxt = (nbTermApres > nbTermAvant ? '➕' : '➖') + ' ' + Math.abs(nbTermApres - nbTermAvant) + ' terminal(aux)';
        showToast(`💶 Prix recalculé (${diffTxt}) : ${ancienPrix||0}€ → ${prix||0}€ client, ${ancienPrixCh||0}€ → ${prixChauffeur||0}€ chauffeur`);
      }
    }
  } catch(e){ console.warn('recalc prix auto:', e); }

  // c51 : mise à disposition — durée choisie dans la fenêtre (3 à 24 h)
  const _madSel = document.getElementById('ge-mad-h'), _madH = _madSel ? parseInt(_madSel.value, 10) : 0;
  if(_madSel && !(_madH >= 3 && _madH <= 24)) { showToast('Durée de 3 h minimum et 24 h maximum', true); return; }
  const maj = {
    ...(_madSel ? { duree: _madH + 'h', dureeH: _madH } : {}),
    depart, arrivee, datetime,
    codeFact: code,
    chauffeur,
    client,
    tel,
    vehicule,
    prix,
    prixChauffeur,
    marge,
    payMode,
    // c40 : garder mode_paiement d'accord avec le choix (le chauffeur lit les deux).
    ...(payMode === 'direct' ? { mode_paiement: 'onboard' } : ((_coursAvant && _coursAvant.mode_paiement === 'onboard') ? { mode_paiement: 'facture' } : {})),
    passagers,
    pax: passagers.length||1,
    terminaux: terminauxAgg,
    notes,
    statut: chauffeur ? 'attribuee' : 'nouvelle',
    updatedAt: new Date().toISOString()
  };
  await fbUpdate('courses', id, maj);
  // ★ Synchroniser vers LogiPax (attribution chauffeur, modif infos course)
  try {
    const updated = {...(avant||{}), ...maj, _id:id};
    syncToLogipax(updated, updated.logipaxNumBon ? 'update' : 'insert');
  } catch(e){ console.warn('syncToLogipax:', e); }
  const detail = diffChamps(avant, maj, {
    depart:'Départ', arrivee:'Arrivée', duree:'Durée', datetime:'Date/heure', codeFact:'Code facturation',
    chauffeur:'Chauffeur', client:'Client', tel:'Téléphone', vehicule:'Véhicule',
    prix:'Prix client', prixChauffeur:'Prix chauffeur', payMode:'Paiement',
    pax:'Nb passagers', notes:'Notes', statut:'Statut'
  });
  const detailPax = diffPassagers(avant?.passagers, passagers);
  const detailComplet = [detail, detailPax].filter(x=>x).join(' | ');
  const nomCourse = avant?.client || depart || id;
  await addLog(detailComplet ? `✏️ Course modifiée : ${nomCourse} — ${detailComplet}` : `✏️ Course modifiée : ${nomCourse} (aucun changement)`, id);
  // Prévenir le chauffeur assigné de la modification (notification push ciblée).
  // Si le chauffeur a changé, on prévient le NOUVEAU chauffeur.
  try {
    if(chauffeur) {
      const drvIdMod = getChauffeurIdByName(chauffeur);
      const chauffeurAvant = avant ? avant.chauffeur : null;
      const aChange = chauffeurAvant !== chauffeur;
      await sendPushNotification(
        aChange ? `🚗 Course assignée — ${chauffeur}` : `✏️ Course modifiée — ${chauffeur}`,
        `${client||''} | ${fdt(datetime)} | ${depart||''} → ${arrivee||''}`,
        'https://app.mobilea-app.com/',
        drvIdMod ? [drvIdMod] : null
      );
    }
  } catch(e) { console.warn('notif modification:', e); }
  // Notifier aussi le staff (dispatch/admin) de la modification.
  try {
    await notifierStaff('✏️ Course modifiée', `${client||''} — ${depart||''} → ${arrivee||''}${datetime?' — '+fdt(datetime):''}`, 'https://app.mobilea-app.com/#dispatch');
  } catch(e){}
  const _ov = document.getElementById('course-edit-ov');
  if(_ov) _ov.remove();
  // Fermer aussi la modale de course standard si c'est elle qui est ouverte.
  try { if(typeof closeMo === 'function') closeMo('course'); } catch(e){}
  // Mettre à jour l'objet en mémoire tout de suite, pour que renderAll affiche
  // la course modifiée sans attendre l'écoute temps réel (évite le clignotement).
  try {
    const idx = (D.courses||[]).findIndex(x => x._id === id);
    if(idx >= 0) D.courses[idx] = { ...D.courses[idx], ...maj };
  } catch(e){}
  // Rendu immédiat depuis les données déjà en mémoire (l'écoute temps réel a
  // déjà, ou va, mettre à jour D.courses). On évite un await loadAll() complet
  // qui, en se télescopant avec l'écoute, faisait "clignoter" la liste (tout
  // disparaît puis revient). renderAll rafraîchit l'affichage sans vider.
  try { renderAll(); } catch(e){}
  showToast('✓ Course mise à jour');
};

// ─── bloc d'origine : lignes 6633 à 6683 de app.js (version du 14/12/2026, 14 modules) ───
// ── CONSULTER / RESTAURER LES COURSES SUPPRIMEES ────────────────────────────
// A appeler depuis la console : listeCoursesSupprimees()
window.listeCoursesSupprimees = async function(n) {
  const rows = await fbGet('courses_supprimees');
  const list = (rows||[]).sort((a,b) =>
    String(b.supprimeeLe||'').localeCompare(String(a.supprimeeLe||'')));
  console.table(list.slice(0, n||30).map(x => ({
    archive: x._id,
    cleOrigine: x._cleOrigine || '—',
    client: x.client || '—',
    date: (x.datetime||'').slice(0,16),
    depart: (x.depart||'').slice(0,25),
    supprimeeLe: (x.supprimeeLe||'').slice(0,19).replace('T',' '),
    par: x.supprimeePar || '—',
  })));
  console.log('Total archivé :', list.length);
  console.log('Pour restaurer : restaurerCourse("<archive>")');
  return list;
};

// Remet une course archivee dans /courses, sous sa cle d'origine si elle est
// connue (les courses LogiPax portent une cle lgpx_* deterministe).
window.restaurerCourse = async function(idArchive) {
  const rows = await fbGet('courses_supprimees');
  const a = (rows||[]).find(x => x._id === idArchive);
  if(!a) { console.error('Archive introuvable :', idArchive); return; }
  const cle = a._cleOrigine;
  const donnees = {...a};
  delete donnees._id; delete donnees._cleOrigine;
  delete donnees.supprimeeLe; delete donnees.supprimeePar; delete donnees.supprimeeParRole;
  if(cle) {
    await fbUpdate('courses', cle, donnees);
    console.log('Course restaurée sous la clé', cle);
  } else {
    const nouveau = await fbPush('courses', donnees);
    if(!nouveau) { showToast('❌ La course n\'a pas pu être restaurée (refus du serveur)', true); return; }   // c70
    console.log('Course restaurée sous une nouvelle clé', nouveau);
  }
  await loadAll();
  showToast('Course restaurée ✓');
};

window.openAssign = function(id) {
  document.getElementById('assign-id').value = id;
  const inp = document.getElementById('assign-drv-input');
  const hid = document.getElementById('assign-drv');
  if(inp) inp.value = '';
  if(hid) hid.value = '';
  buildDriverSelects();
  openMo('assign');
};

// ─── bloc d'origine : lignes 6684 à 6816 de app.js (version du 14/12/2026, 14 modules) ───
// ── LIEN CHAUFFEUR EXTERNE (génération côté dispatch) ───────────────────────
// Crée un token unique pour la course, le stocke, et propose de partager le lien
// (SMS / WhatsApp / copie) à un chauffeur non enregistré.
window.genererLienExterne = async function(id) {
  const c = D.courses.find(x=>x._id===id);
  if(!c) { showToast('Course introuvable', true); return; }

  // Réutiliser le token existant s'il y en a déjà un (le lien reste stable)
  let token = c.extToken;
  if(!token) {
    token = 'ext_' + Date.now().toString(36) + '_' + Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('');
    await fbUpdate('courses', id, { extToken: token });
    c.extToken = token;
  }
  // Fix : dans l'app iOS (Capacitor) location.origin = "capacitor://localhost"
  // qui ne marche pas hors de l'app. On force toujours le domaine public
  // mobilea-6tg.pages.dev pour que le lien soit ouvrable par un chauffeur
  // externe depuis n'importe quel navigateur / SMS / WhatsApp.
  const PUBLIC_BASE = 'https://app.mobilea-app.com/';
  const isCapacitor = (location.protocol === 'capacitor:')
    || (location.origin && location.origin.indexOf('capacitor://') === 0)
    || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  // c63 : envoyé pour Black Limousine (application, adresse ou compte de la société) → adresse Black Limousine.
  let _blLien = false; try { _blLien = typeof blContexte === 'function' && blContexte(); } catch (e) {}
  const base = _blLien ? (BL_SITE + '/') : (isCapacitor ? PUBLIC_BASE : (location.origin + location.pathname));
  const lien = base + '#c/' + token;

  const d = c.datetime ? c.datetime.slice(8,10)+'/'+c.datetime.slice(5,7)+' '+c.datetime.slice(11,16) : '';
  const dep = c.depart||c.lieu||'';
  const arr = c.arrivee||'';
  const _marque = (c.creePar === 'gerant' && SESSION && SESSION.socNom) ? SESSION.socNom : (_blLien ? 'Black Limousine' : 'MOBILEA');
  const smsTxt = `Bonjour, course ${_marque} le ${d} : ${dep} vers ${arr}. Suivez et validez ici : ${lien}`;

  // Si un chauffeur est assigné et qu'on a son numéro, on pré-remplit le destinataire.
  // Format international nettoyé (sans espaces) requis par wa.me et sms:.
  let telDest = '';
  try {
    if (c.chauffeur) {
      const info = getChauffeurByName ? getChauffeurByName(c.chauffeur) : null;
      if (info && info.tel) telDest = String(info.tel).replace(/[^0-9+]/g,'');
    }
    // Chauffeur de sous-traitant (sans compte) : son numéro est sur la course.
    if (!telDest && c.chauffeurTel) telDest = String(c.chauffeurTel).replace(/[^0-9+]/g,'');
  } catch(e){}

  // iOS et Android ont des syntaxes SMS légèrement différentes :
  //  - iOS 8+ :  sms:NUMERO&body=TEXTE        (pas de "?")
  //  - Android : sms:NUMERO?body=TEXTE        (ou smsto:NUMERO?body=...)
  // Syntaxe qui marche sur les deux : sms:NUMERO?body= (iOS tolère "?body=" depuis iOS 11).
  // Sans numéro, iOS accepte "sms:?body=..." → l'utilisateur choisit le contact.
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
  const smsSep = isIOS ? '&' : '?';
  const smsUrl = telDest
    ? `sms:${telDest}${smsSep}body=${encodeURIComponent(smsTxt)}`
    : `sms:${smsSep}body=${encodeURIComponent(smsTxt)}`;
  const waUrl = telDest
    ? `https://wa.me/${telDest.replace(/^\+/,'')}?text=${encodeURIComponent(smsTxt)}`
    : `https://wa.me/?text=${encodeURIComponent(smsTxt)}`;

  const telInfo = telDest ? `<div style="font-size:12px;color:#166534;background:#dcfce7;padding:8px 10px;border-radius:6px;margin-bottom:10px">📱 Envoi direct à <strong>${E(c.chauffeur||'')}</strong> (${E(telDest)})</div>` : '';

  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:22px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800;color:#111">🔗 Lien chauffeur externe</div>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="background:#f1f3f5;border:none;border-radius:50%;width:30px;height:30px;cursor:pointer">✕</button>
      </div>
      <div style="font-size:12px;color:#666;margin-bottom:6px">Course : ${E(dep)} → ${E(arr)}</div>
      ${telInfo}
      <div style="background:#f8f9fa;border:1px solid #e8eaed;border-radius:10px;padding:10px;font-size:12px;color:#333;word-break:break-all;margin-bottom:14px">${E(lien)}</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button onclick="navigator.clipboard.writeText('${lien.replace(/'/g,"\\'")}').then(()=>showToast('Lien copié ✓'))" style="width:100%;background:#111;border:none;border-radius:10px;padding:13px;color:#fff;font-size:14px;font-weight:700;cursor:pointer">📋 Copier le lien</button>
        <a href="${smsUrl}" style="display:block;text-align:center;width:100%;background:linear-gradient(135deg,#b8860b,#d4a933);border-radius:10px;padding:13px;color:#fff;font-size:14px;font-weight:700;text-decoration:none;box-sizing:border-box">💬 Envoyer par SMS${telDest?' (direct)':''}</a>
        <a href="${waUrl}" target="_blank" rel="noopener" style="display:block;text-align:center;width:100%;background:#25d366;border-radius:10px;padding:13px;color:#fff;font-size:14px;font-weight:700;text-decoration:none;box-sizing:border-box">📱 Envoyer par WhatsApp${telDest?' (direct)':''}</a>
      </div>
      <div style="font-size:11px;color:#999;margin-top:14px;text-align:center">Le lien ouvre l'app MOBILEA Driver si installée, sinon la page web de suivi. Le chauffeur saisit son nom et téléphone et tout remonte ici.</div>
    </div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if(e.target===ov) ov.remove(); };
};

window.doAssign = async function() {
  const id = document.getElementById('assign-id').value;
  const drv = document.getElementById('assign-drv').value;
  if(!drv){showToast('Sélectionner un chauffeur',true);return;}
  if(!(await docsGarde(drv))) return;

  const c = D.courses.find(x=>x._id===id);
  // Détection conflit
  const conflict = detectConflict(drv, c?.datetime, id, null, c?.depart||c?.lieu);
  if(conflict) {
    const ov = showConflictWarning(conflict, drv);
    document.getElementById('conflict-force-btn').onclick = async () => {
      ov.remove();
      closeMo('assign');
      await _doAssignForce(id, drv, c);
    };
    return;
  }
  closeMo('assign');
  await _doAssignForce(id, drv, c);
};

async function _doAssignForce(id, drv, c) {
  const _uidDrv = chauffeurUidByName(drv);
  await fbUpdate('courses', id, {chauffeur:drv, chauffeurUid:_uidDrv||null, chauffeurId:chauffeurIdByName(drv), statut:'attribuee', updatedAt:new Date().toISOString()});
  // Sécurité : sans chauffeurUid, le chauffeur recevra "Permission denied" en
  // voulant accepter/démarrer. On prévient le staff tout de suite.
  if(!_uidDrv && typeof showToast === 'function') {
    showToast('⚠️ ' + drv + ' n\'a pas de compte connecté : il ne pourra pas accepter. Créez/ouvrez sa fiche avec un mot de passe.', true);
  }
  try { await attachVehicleToCourse(id, drv); } catch(e){ console.warn('attachVehicle:', e); }
  // Envoyer le chauffeur + véhicule à LogiPax (relit la course à jour)
  try {
    const fresh = (await fbGet('courses')).find(x => x._id === id);
    if(fresh) syncToLogipax(fresh, fresh.logipaxNumBon ? 'update' : 'insert');
  } catch(e) { console.warn('sync LogiPax attribution:', e); }
  try { await addLog(`Course "${c?.client||id}" assignée à ${drv}`, id); } catch(e){}
  const drvId = getChauffeurIdByName(drv);
  await sendPushNotification(
    `🚗 Nouvelle course — ${drv}`,
    `${c?.ref||''} | ${c?.client||''} | ${fdt(c?.datetime)} | ${c?.depart||c?.lieu||''} → ${c?.arrivee||c?.duree||''}`,
    'https://app.mobilea-app.com/',
    drvId ? [drvId] : null
  );
  const drvInfo = getChauffeurByName(drv);
  if(drvInfo?.tel && c) await notifyDriverBySMS(drvInfo.tel, c, 'Assignée par dispatch', drvInfo._id);
  // Prévenir le client que son chauffeur est assigné.
  try { await notifierClient(c, '🚕 Chauffeur assigné', drv+' prendra en charge votre course'+(drvInfo && drvInfo.immat?' ('+drvInfo.immat+')':'')+'. Suivez-la en direct dans l\'app.'); } catch(e){}
  await loadAll();
  showToast(`Assigné à ${drv} ✓`);
}

// ─── bloc d'origine : lignes 6817 à 6916 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════
// DÉTECTION DE CONFLITS
// ══════════════════════════════════════════
// Détermine la "zone" d'une adresse (pour le chaînage de courses).
function getZoneOf(addr) {
  const s = (addr||'').toLowerCase();
  if(s.includes('cdg')||s.includes('roissy')||s.includes('charles de gaulle')) return 'cdg';
  if(s.includes('orly')) return 'orly';
  if(s.includes('chessy')||s.includes('disney')||s.includes('val d')||s.includes('vallée')||s.includes('serris')||s.includes('bailly')||s.includes('magny')||s.includes('coupvray')) return 'disney';
  if(s.includes('paris')||s.includes('gare du nord')||s.includes('gare de lyon')||s.includes('montparnasse')||s.includes('austerlitz')||s.includes('bercy')||s.includes('75')) return 'paris';
  return 'autre';
}

// Détecte si assigner cette course au chauffeur crée un conflit.
// LOGIQUE DE CHAÎNAGE : un chauffeur occupé peut quand même recevoir une course
// si sa course en cours se termine DANS LA MÊME ZONE que le départ de la
// nouvelle, avec au moins 15 min de marge. Sinon, conflit.
function detectConflict(chauffeurName, datetime, excludeId, coursesOverride, newDepart) {
  if(!chauffeurName || !datetime) return null;
  const newStart = new Date(datetime).getTime();
  const list = coursesOverride || D.courses;
  const MARGE_MIN = 15;          // marge minimale après la fin estimée
  const DUREE_COURSE_DEFAUT = 45; // durée estimée d'une course si inconnue (min)
  const newZone = getZoneOf(newDepart);

  // Parcourir les autres courses actives du chauffeur
  for(const c of list) {
    if(c._id === excludeId) continue;
    if(c.chauffeur !== chauffeurName) continue;
    if(['terminee','annulee','noshow','payee'].includes(c.statut)) continue;
    if(!c.datetime) continue;

    const cStart = new Date(c.datetime).getTime();
    // Fin estimée de la course existante = début + durée estimée
    const cEnd = cStart + DUREE_COURSE_DEFAUT*60000;

    // Cas 1 : la course existante COMMENCE après la nouvelle (dans le futur
    // proche) → risque de conflit si moins de (durée+marge) les sépare.
    if(cStart >= newStart) {
      const gapMin = (cStart - newStart)/60000;
      if(gapMin < DUREE_COURSE_DEFAUT + MARGE_MIN) return c; // pas le temps de faire la nouvelle avant
      continue;
    }

    // Cas 2 : la course existante est AVANT/EN COURS. Le chauffeur pourra-t-il
    // enchaîner ? Il faut : fin estimée + marge <= début nouvelle course, ET
    // même zone (là où il finit = là où commence la nouvelle).
    const margeDispo = (newStart - cEnd)/60000; // minutes entre sa fin et la nouvelle
    // Course terminée depuis longtemps (plus de 3 h avant) : aucun conflit possible.
    // Sans ce garde-fou, une vieille course restée « attribuée » (ex. du 15/11)
    // déclenchait un faux conflit pour un transfert du 01/12.
    if(margeDispo >= 180) continue;
    const cZoneFin = getZoneOf(c.arrivee||c.duree||'');
    const memeZone = (cZoneFin !== 'autre' && cZoneFin === newZone);

    if(margeDispo >= MARGE_MIN && memeZone) {
      continue; // chaînage OK, pas de conflit pour cette course
    }
    // Sinon : conflit (soit pas assez de marge, soit zone différente)
    return c;
  }
  return null;
}

function showConflictWarning(conflict, chauffeurName) {
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:600;display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;width:460px;max-width:100%;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <div style="background:#dc2626;padding:16px 20px;display:flex;align-items:center;gap:10px">
        <span style="font-size:24px">⚠️</span>
        <div style="font-family:'Inter',sans-serif;font-size:16px;font-weight:800;color:#fff">Conflit de planning détecté</div>
      </div>
      <div style="padding:20px">
        <div style="font-size:14px;color:#333;margin-bottom:12px">
          <strong>${chauffeurName}</strong> a déjà une course dans les <strong>90 minutes</strong> :
        </div>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:14px;margin-bottom:16px">
          <div style="font-size:13px;font-weight:700;color:#dc2626">${conflict.client||'—'}</div>
          <div style="font-size:12px;color:#666;margin-top:4px">📅 ${fdt(conflict.datetime)}</div>
          <div style="font-size:12px;color:#666">📍 ${conflict.depart||conflict.lieu||'—'} → ${conflict.arrivee||conflict.duree||'—'}</div>
          <div style="font-size:11px;color:#999;margin-top:4px">${sBdg(conflict.statut)}</div>
        </div>
        <div style="font-size:12px;color:#777;margin-bottom:16px">Voulez-vous quand même assigner cette course ?</div>
        <div style="display:flex;gap:8px">
          <button onclick="this.closest('div[style*=fixed]').remove()" 
            style="flex:1;background:#f5f5f5;border:1px solid #e0e0e0;border-radius:10px;padding:12px;font-weight:700;cursor:pointer;color:#333">
            ✕ Annuler
          </button>
          <button id="conflict-force-btn"
            style="flex:1;background:#dc2626;border:none;border-radius:10px;padding:12px;font-weight:700;cursor:pointer;color:#fff">
            ⚠️ Assigner quand même
          </button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(ov);
  return ov;
}

// ─── bloc d'origine : lignes 6917 à 7062 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════
// DISPATCH AUTOMATIQUE
// ══════════════════════════════════════════
window.autoDispatch = function(courseId) {
  const course = D.courses.find(c=>c._id===courseId);
  if(!course){showToast('Course introuvable',true);return;}

  const veh = course.vehicule||'berline';
  const dt = new Date(course.datetime);
  const buffer = 90; // minutes

  // Trouver TOUS les chauffeurs compatibles (véhicule), qu'ils soient libres
  // ou déjà sur une course. Le dispatcheur décide : un chauffeur qui finit une
  // heure avant reste attribuable. On garde juste l'info du conflit pour info.
  // L'utilisateur veut voir TOUS les chauffeurs et decider lui-meme.
  // On n'exclut ni par statut ni par vehicule : on garde juste l'info du
  // conflit (libre / occupe) et une note de compatibilite vehicule pour info.
  const disponibles = chActifs().map(ch => {
    // On calcule le conflit sans exclure : sert uniquement à l'affichage.
    const name = ch.prenom+(ch.nom?' '+ch.nom:'');
    const conflict = detectConflict(name, course.datetime, courseId, null, course.depart||course.lieu);
    return { ch, conflict };
  }).sort((a,b) => {
    // Les chauffeurs libres d'abord, les occupés ensuite.
    if(!a.conflict && b.conflict) return -1;
    if(a.conflict && !b.conflict) return 1;
    return 0;
  });

  if(!disponibles.length){
    showToast('Aucun chauffeur compatible avec ce véhicule',true);
    return;
  }

  const nbLibres = disponibles.filter(d=>!d.conflict).length;

  // Afficher popup avec chauffeurs disponibles
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;width:500px;max-width:100%;max-height:80vh;overflow:hidden;display:flex;flex-direction:column">
      <div style="padding:16px 20px;border-bottom:1px solid #f0f2f5;display:flex;align-items:center;justify-content:space-between">
        <div>
          <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800">⚡ Dispatch automatique</div>
          <div style="font-size:12px;color:#777;margin-top:2px">${nbLibres} libre(s) · ${disponibles.length} chauffeur(s) au total</div>
        </div>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="background:#f0f2f5;border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px">✕</button>
      </div>
      <div style="overflow-y:auto;padding:16px;flex:1">
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:12px;margin-bottom:14px;font-size:12px;color:#166534">
          <strong>Course :</strong> ${course.client||'—'} • ${fdt(course.datetime)} • ${course.depart||course.lieu||'—'}
        </div>
        <button type="button" onclick="proposerAuxPrioritaires('${courseId}');this.closest('div[style*=fixed]').remove()" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;background:linear-gradient(135deg,#fef3c7,#fde68a);border:2px solid #d97706;border-radius:12px;padding:12px;color:#92400e;font-size:14px;font-weight:800;cursor:pointer;margin-bottom:6px">
          ⭐ Proposer aux prioritaires
        </button>
        <div style="font-size:11px;color:#999;margin-bottom:14px;text-align:center">Envoie aux chauffeurs ⭐ uniquement — ne s'ouvre pas aux autres. Idéal à l'avance.</div>
        <div style="position:relative;margin-bottom:12px">
          <i class="fas fa-search" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#aaa;font-size:13px"></i>
          <input type="text" id="ad-search" placeholder="Rechercher un chauffeur…" autocomplete="off"
            oninput="filtrerChauffeursDispatch(this.value)"
            style="width:100%;box-sizing:border-box;padding:11px 12px 11px 36px;border:1.5px solid #e5e7eb;border-radius:10px;font-size:14px;outline:none"
            onfocus="this.style.borderColor='#b8860b'" onblur="this.style.borderColor='#e5e7eb'">
        </div>
        <div id="ad-empty" style="display:none;text-align:center;padding:20px;color:#999;font-size:13px">Aucun chauffeur ne correspond</div>
        <div id="ad-list">
        ${disponibles.map(({ch, conflict})=>{
          const name = ch.prenom+(ch.nom?' '+ch.nom:'');
          const todayCourses = D.courses.filter(c=>c.chauffeur===name&&new Date(c.datetime).toDateString()===dt.toDateString()).length;
          const vehIco = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[ch.vehicule]||'🚗';
          const av = name.split(' ').map(n=>n[0]||'').join('').slice(0,2).toUpperCase();
          // Badge selon disponibilité : libre (vert) ou déjà une course (orange).
          // On affiche l'heure de la course en conflit pour que le dispatcheur
          // juge lui-même (ex : elle finit 1h avant → il peut quand même attribuer).
          let badge, hint = '';
          if(conflict) {
            const hConf = conflict.datetime ? conflict.datetime.slice(11,16) : '';
            badge = `<span style="background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;white-space:nowrap">⏱ ${hConf||'Occupé'}</span>`;
            hint = ` · <span style="color:#b45309">déjà 1 course ${hConf?'à '+hConf:''}</span>`;
          } else {
            badge = `<span style="background:#dcfce7;color:#166534;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px">✓ Libre</span>`;
          }
          return `<div data-chname="${name.toLowerCase()}" style="display:flex;align-items:center;gap:12px;padding:12px;background:#f8f9fa;border-radius:12px;margin-bottom:8px;cursor:pointer;border:2px solid transparent;transition:all 0.15s"
            onmouseover="this.style.borderColor='#b8860b'" onmouseout="this.style.borderColor='transparent'"
            onclick="doAutoDispatch('${JA(courseId)}','${JA(name)}',this.closest('div[style*=fixed]'))">
            <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#b8860b,#d4a017);display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;font-weight:800;font-size:14px;color:#fff;flex-shrink:0">${chAv(ch, av)}</div>
            <div style="flex:1">
              <div style="font-size:14px;font-weight:700;color:#111">${name}</div>
              <div style="font-size:11px;color:#777">${vehIco} ${ch.vehicule||'berline'} • ${todayCourses} course(s) aujourd'hui${hint}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              ${badge}
              <i class="fas fa-chevron-right" style="color:#aaa;font-size:12px"></i>
            </div>
          </div>`;
        }).join('')}
        </div>
      </div>
    </div>`;
  document.body.appendChild(ov);
};

// Filtre la liste des chauffeurs du dispatch automatique selon la saisie.
window.filtrerChauffeursDispatch = function(q) {
  const term = (q||'').toLowerCase().trim();
  const list = document.getElementById('ad-list');
  const empty = document.getElementById('ad-empty');
  if(!list) return;
  let visibles = 0;
  list.querySelectorAll('[data-chname]').forEach(row => {
    const match = !term || row.getAttribute('data-chname').includes(term);
    row.style.display = match ? '' : 'none';
    if(match) visibles++;
  });
  if(empty) empty.style.display = visibles === 0 ? 'block' : 'none';
};

window.doAutoDispatch = async function(courseId, chauffeurName, overlay) {
  if(!(await docsGarde(chauffeurName))) return;
  if(overlay) overlay.remove();
  await fbUpdate('courses', courseId, {
    chauffeur: chauffeurName,
    chauffeurUid: chauffeurUidByName(chauffeurName),
    chauffeurId: chauffeurIdByName(chauffeurName),
    statut: 'attribuee',
    updatedAt: new Date().toISOString()
  });
  try { await attachVehicleToCourse(courseId, chauffeurName); } catch(e){ console.warn('attachVehicle AD:', e); }
  // Envoyer le chauffeur + véhicule à LogiPax
  try {
    const fresh = (await fbGet('courses')).find(x => x._id === courseId);
    if(fresh) syncToLogipax(fresh, fresh.logipaxNumBon ? 'update' : 'insert');
  } catch(e) { console.warn('sync LogiPax auto-dispatch:', e); }
  const c = D.courses.find(x=>x._id===courseId);
  try { await addLog(`Auto-dispatch : "${c?.client||courseId}" → ${chauffeurName}`, courseId); } catch(e){}
  const drvInfoAD = getChauffeurByName(chauffeurName);
  const drvIdAD = drvInfoAD ? drvInfoAD._id : null;
  await sendPushNotification(
    '🚗 Course assignée — '+chauffeurName,
    `${c?.client||''} | ${fdt(c?.datetime)} | ${c?.depart||c?.lieu||''}`,
    'https://app.mobilea-app.com/',
    drvIdAD ? [drvIdAD] : null
  );
  await loadAll();
  showToast(`✓ Assigné à ${chauffeurName}`);
};

// ─── bloc d'origine : lignes 7063 à 7092 de app.js (version du 14/12/2026, 14 modules) ───
// ── SAVE COURSE ──
window.openCourseModal = function() {
  window._pendingBulkTransferPax = null; // pas de déplacement de passagers en attente par défaut
  window._catManuelle = false; // nouvelle course → la détection auto reprend la main
  const now = new Date(); now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
  document.getElementById('fc-dt').value = now.toISOString().slice(0,16);
  ['fc-dep','fc-arr','fc-lieu','fc-notes','fc-prix','fc-prix-mad','fc-numveh','fc-tel','fc-prix-chauffeur','fc-commission-pct','fc-commission-pab','fc-frais-annulation'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  { const m=document.getElementById('fc-marge'); if(m) m.textContent='—'; }
  document.querySelectorAll('.term-chk').forEach(c=>c.checked=false);
  document.getElementById('prix-suggest').style.display='none';
  document.getElementById('pax-notes').value='';
  document.getElementById('pax-count').textContent='';
  // Reset client button
  const btnCS = document.getElementById('btn-client-search');
  if(btnCS){btnCS.innerHTML='<i class="fas fa-user-circle"></i> Choisir un client';btnCS.style.borderColor='';}
  document.getElementById('client-search-drop').style.display='none';
  // Auto-generate reference

  // Reset chauffeur autocomplete
  const fcInp = document.getElementById('fc-ch-input');
  const fcHid = document.getElementById('fc-ch');
  if(fcInp) fcInp.value='';
  if(fcHid) fcHid.value='';
  // Reset payment mode
  selPayMode('mobilea');
  selType('transfert');
  buildDriverSelects();
  openMo('course');
};

