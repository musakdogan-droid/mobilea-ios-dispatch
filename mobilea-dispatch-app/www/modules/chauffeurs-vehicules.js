// MOBILEA — module « Chauffeurs, sociétés sous-traitantes, véhicules » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 8208 à 8318 de app.js (version du 14/12/2026, 14 modules) ───
// ── CHAUFFEURS ──
function renderChauffeurs() {
  // Bouton "Ajouter chauffeur" : visible pour admin, ou dispatch autorisé
  const btnAdd = document.getElementById('btn-add-chauffeur');
  if(btnAdd) btnAdd.style.display = (SESSION.role==='admin' || (SESSION.role==='dispatch' && SESSION.canAddDrivers)) ? '' : 'none';
  // Notes des clients (admin) : chargées une première fois à l'ouverture de la page, puis réaffichage.
  try {
    const btnNotes = document.getElementById('btn-notes-ch'); if(btnNotes) btnNotes.style.display = (SESSION.role==='admin') ? '' : 'none';
    if(SESSION.role==='admin' && !NCH.le && !NCH.enCours) nchCharger().then(function(){ try { const p=document.getElementById('page-chauffeurs'); if(p && p.classList.contains('on') && NCH.notes.length) renderChauffeurs(); } catch(e){} });
  } catch(e){}
  const q=(document.getElementById('ch-q')?.value||'').toLowerCase();
  const s=document.getElementById('ch-s')?.value||'';
  const showArchived = (s === 'archived');
  let list=D.chauffeurs.filter(c=>{
    // Les chauffeurs archivés sont masqués sauf si on sélectionne "Archivés"
    if(c.archived && !showArchived) return false;
    if(!c.archived && showArchived) return false;
    const mq=!q||(c.prenom+' '+c.nom).toLowerCase().includes(q);
    const ms=!s||showArchived||c.statut===s;
    return mq&&ms;
  });
  const g=document.getElementById('cg-ch');if(!g)return;
  if(!list.length){g.innerHTML=`<div class="t-empty" style="grid-column:1/-1"><i class="fas fa-id-card"></i><p>Aucun chauffeur</p></div>`;return;}
  g.innerHTML=list.map(c=>{
    const name=c.prenom+(c.nom?' '+c.nom:'');
    const courses=D.courses.filter(x=>x.chauffeur===name);
    const ca=courses.filter(x=>x.statut==='terminee').reduce((s,x)=>s+(parseFloat(x.prix)||0),0);
    const active=courses.find(x=>['en_route','onboard','en_cours','attribuee','acceptee'].includes(x.statut));
    const av=name.split(' ').map(n=>n[0]||'').join('').slice(0,2).toUpperCase();
    return`<div class="ic" style="cursor:pointer" onclick="viewChauffeurCourses('${c._id}')">
      <div class="ic-h">
        <div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,${c.vehicule==='van'||c.vehicule==='sprinter'?'var(--blue),var(--purple)':'var(--gold),var(--orange)'});display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;font-weight:700;font-size:14px;color:var(--black);flex-shrink:0">${chAv(c, av)}</div>
        <div style="flex:1;min-width:0">
          <div class="ic-t">${E(name)}</div>
          <div class="ic-s">${vI(c.vehicule)}</div>
          ${c.tel?`<div style="font-size:10px;color:var(--muted)">${E(c.tel)}</div>`:''}
        </div>
        ${sBdg(c.statut||'disponible')}
      </div>
      ${active?`<div style="padding:6px 9px;background:var(--blue-dim);border-radius:var(--r-xs);font-size:11px;color:var(--blue);margin-bottom:9px"><i class="fas fa-route"></i> ${E(active.client)}</div>`:''}
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;padding-top:10px;border-top:1px solid var(--border);margin-bottom:10px">
        <div style="text-align:center"><div class="text-gold fw7 ff-syne" style="font-size:15px">${courses.length}</div><div style="font-size:10px;color:var(--muted)">Courses</div></div>
        <div style="text-align:center"><div class="text-gold fw7 ff-syne" style="font-size:15px">${ca.toFixed(0)}€</div><div style="font-size:10px;color:var(--muted)">CA TTC</div></div>
        ${(typeof nchCarteHtml === 'function') ? nchCarteHtml(c) : ''}
      </div>
      <div class="prog"><div class="prog-fill" style="width:${Math.min(100,(courses.length/Math.max(1,D.courses.length))*100).toFixed(0)}%;background:linear-gradient(90deg,var(--gold),var(--orange))"></div></div>
      <div class="ic-foot" onclick="event.stopPropagation()">
        <button class="btn btn-p btn-xs" onclick="viewChauffeurCourses('${c._id}')"><i class="fas fa-route"></i> Ses courses</button>
        ${c.archived
          ? `<button class="btn btn-g btn-xs" style="margin-left:auto" onclick="reactivateChauffeur('${c._id}')"><i class="fas fa-undo"></i> Réactiver</button>${SESSION.role==='admin'?`<button class="btn btn-d btn-xs" onclick="supprimerChauffeurDef('${c._id}')" title="Supprimer définitivement" aria-label="Supprimer définitivement"><i class="fas fa-trash" aria-hidden="true"></i></button>`:''}`
          : `<button class="btn btn-g btn-xs" onclick="updChauffStatut('${c._id}','disponible')" aria-label="Valider"><i class="fas fa-check" aria-hidden="true"></i></button>
        <button class="btn btn-d btn-xs" onclick="updChauffStatut('${c._id}','indisponible')" aria-label="Fermer"><i class="fas fa-times" aria-hidden="true"></i></button>
        ${SESSION.role!=='dispatch'?`<button class="btn btn-s btn-xs" onclick="openChauffeurModal('${c._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>`:''}
        <button class="btn btn-d btn-xs" style="margin-left:auto" onclick="delChauffeur('${c._id}')" title="Archiver" aria-label="Archiver"><i class="fas fa-box-archive" aria-hidden="true"></i></button>`}
      </div>
    </div>`;
  }).join('');
}

window.viewChauffeurCourses = function(id) {
  const ch = D.chauffeurs.find(x=>x._id===id);
  if(!ch) return;
  const name = ch.prenom+(ch.nom?' '+ch.nom:'');
  const courses = D.courses.filter(c=>c.chauffeur===name)
    .sort((a,b)=>new Date(b.datetime)-new Date(a.datetime));

  const activeStatuts = ['en_route','sur_place','onboard','depose','acceptee','attribuee','nouvelle','en_attente'];
  const active = courses.filter(c=>activeStatuts.includes(c.statut));
  const done = courses.filter(c=>['terminee','annulee','noshow','payee','facturee'].includes(c.statut));

  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px';

  const rows = (list, emptyMsg) => list.length ? list.map(c=>`
    <div style="display:flex;align-items:center;gap:10px;padding:12px;background:#f8f9fa;border-radius:10px;margin-bottom:6px">
      <div style="background:${getClientColor(c.client,c)};width:4px;height:40px;border-radius:4px;flex-shrink:0"></div>
      <div style="flex:1;min-width:0;cursor:pointer" onclick="this.closest('div[style*=fixed]').remove();editCourse('${c._id}')">
        <div style="font-size:13px;font-weight:700;color:#111">${E(c.client||'—')} <span style="font-size:11px;color:#777">• ${c.datetime?.slice(11,16)||''}</span></div>
        <div style="font-size:11px;color:#777;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(c.depart||c.lieu||'—')} → ${E(c.arrivee||c.duree||'—')}</div>
        <div style="font-size:10px;color:#aaa;margin-top:2px">${c.datetime?.slice(0,10)||''}</div>
      </div>
      <select onchange="updStatut('${c._id}',this.value)"
        style="background:#fff;border:1px solid #e0e3e8;border-radius:8px;padding:5px 6px;font-size:10px;color:#333;cursor:pointer;outline:none;max-width:120px;flex-shrink:0">
        <option value="nouvelle" ${c.statut==='nouvelle'?'selected':''}>🆕 Nouvelle</option>
        <option value="en_attente" ${c.statut==='en_attente'?'selected':''}>⏳ En attente</option>
        <option value="attribuee" ${c.statut==='attribuee'?'selected':''}>👤 Attribuée</option>
        <option value="acceptee" ${c.statut==='acceptee'?'selected':''}>✅ Acceptée</option>
        <option value="en_route" ${c.statut==='en_route'?'selected':''}>🚗 En route</option>
        <option value="sur_place" ${c.statut==='sur_place'?'selected':''}>📍 Sur place</option>
        <option value="onboard" ${c.statut==='onboard'?'selected':''}>👤 À bord</option>
        <option value="depose" ${c.statut==='depose'?'selected':''}>🏁 Déposé</option>
        <option value="terminee" ${c.statut==='terminee'?'selected':''}>✔ Terminée</option>
        <option value="annulee" ${c.statut==='annulee'?'selected':''}>✗ Annulée</option>
        <option value="noshow" ${c.statut==='noshow'?'selected':''}>👻 No-show</option>
      </select>
    </div>`).join('') : `<div style="text-align:center;padding:20px;color:#aaa;font-size:12px">${emptyMsg}</div>`;

  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;width:560px;max-width:100%;max-height:85vh;overflow:hidden;display:flex;flex-direction:column">
      <div style="padding:16px 20px;border-bottom:1px solid #f0f2f5;display:flex;align-items:center;gap:12px">
        <div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--orange));display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;font-weight:800;font-size:16px;color:#fff;flex-shrink:0">${chAv(ch, name.split(' ').map(n=>n[0]||'').join('').slice(0,2).toUpperCase())}</div>
        <div>
          <div style="font-family:'Inter',sans-serif;font-size:17px;font-weight:800">${name}</div>
          <div style="font-size:12px;color:#777">${vI(ch.vehicule)} • ${courses.length} course(s) au total</div>
        </div>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="margin-left:auto;background:#f0f2f5;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button>
      </div>
      <div style="overflow-y:auto;padding:16px;flex:1">
        ${active.length?`<div style="font-family:'Inter',sans-serif;font-size:12px;font-weight:700;color:#b8860b;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">En cours (${active.length})</div>${rows(active,'')}`:''}
        ${done.length?`<div style="font-family:'Inter',sans-serif;font-size:12px;font-weight:700;color:#777;text-transform:uppercase;letter-spacing:1px;margin:12px 0 8px">Terminées (${done.length})</div>${rows(done.slice(0,10),'Aucune course terminée')}`:''}
        ${!courses.length?'<div style="text-align:center;padding:40px;color:#aaa"><i class="fas fa-route" style="font-size:32px;display:block;margin-bottom:10px;opacity:0.3"></i>Aucune course</div>':''}
      </div>
    </div>`;
  document.body.appendChild(ov);
};

// ─── bloc d'origine : lignes 8319 à 8422 de app.js (version du 14/12/2026, 14 modules) ───
// ── SOCIÉTÉS SOUS-TRAITANTES ────────────────────────────────────────────────
// Remplit la liste déroulante avec les sociétés déjà enregistrées (déduites des
// chauffeurs sous-traitants existants), pour ne pas retaper le nom à chaque fois.
// Remplit le sélecteur "Société" du véhicule avec les sociétés existantes
function fillVehSocieteSelect() {
  const sel = document.getElementById('vh-societe');
  if(!sel) return;
  const cur = sel.value;
  const societes = getSocietesList();
  sel.innerHTML = '<option value="">— MOBILEA (aucune société) —</option>'
    + societes.map(s => `<option value="${E(s.nom)}">${E(s.nom)}</option>`).join('');
  if(cur) sel.value = cur;
}

// Remplit le select chauffeur du véhicule en ne gardant QUE les chauffeurs de la
// société choisie (champ Société du véhicule). Si aucune société n'est choisie,
// on montre tous les chauffeurs. Une recherche affine ensuite la liste.
function fillVehChauffeurSelect(searchTerm) {
  const sel = document.getElementById('vh-ch');
  if(!sel) return;
  const soc = (document.getElementById('vh-societe')?.value||'').trim();
  const hint = document.getElementById('vh-ch-hint');
  const valActuelle = sel.value; // conserver la sélection en cours si possible
  let list = (D.chauffeurs||[]).filter(ch => !ch.archived);
  if(soc) {
    list = list.filter(ch => (ch.soc_nom||'').trim() === soc);
    if(hint) hint.textContent = `(${list.length} chauffeur(s) de ${soc})`;
  } else {
    if(hint) hint.textContent = '';
  }
  const q = (searchTerm||'').toLowerCase().trim();
  if(q) list = list.filter(ch => (ch.prenom+' '+(ch.nom||'')).toLowerCase().includes(q));

  sel.innerHTML = '<option value="">— Non assigné —</option>'
    + list.map(d => {
      const nom = d.prenom+(d.nom?' '+d.nom:'');
      return `<option value="${E(nom)}">${E(nom)}</option>`;
    }).join('');
  // Restaurer la valeur si elle est toujours dans la liste filtrée
  if(valActuelle && list.some(d => (d.prenom+(d.nom?' '+d.nom:''))===valActuelle)) {
    sel.value = valActuelle;
  }
  // Ouvrir la liste déroulante en mode multi-lignes pendant la recherche
  sel.size = (q && list.length) ? Math.min(list.length+1, 6) : 1;
}
window.fillVehChauffeurSelect = fillVehChauffeurSelect;

window.filterVehChauffeur = function(q) {
  fillVehChauffeurSelect(q);
};

function getSocietesList() {
  const map = {};
  (D.chauffeurs||[]).forEach(ch => {
    if(ch.archived) return;   // société archivée : plus proposée à la saisie
    const nom = (ch.soc_nom||'').trim();
    if(!nom) return;
    if(!map[nom]) map[nom] = { nom, siret:ch.soc_siret||'', tva:ch.soc_tva||'', adresse:ch.soc_adresse||'', tvaApp:ch.soc_tvaapp||'non', iban:ch.soc_iban||'' };
  });
  return Object.values(map).sort((a,b)=>a.nom.localeCompare(b.nom));
}

function fillSocieteSelect(selected) {
  const sel = document.getElementById('ch-soc-select');
  if(!sel) return;
  const societes = getSocietesList();
  sel.innerHTML = '<option value="">— Choisir une société —</option>'
    + societes.map(s => `<option value="${E(s.nom)}"${s.nom===selected?' selected':''}>${E(s.nom)}</option>`).join('')
    + '<option value="__new__">➕ Nouvelle société...</option>';
  // Si la société du chauffeur n'est pas dans la liste, l'ajouter en saisie libre
  if(selected && !societes.some(s=>s.nom===selected)) {
    sel.value = '__new__';
    const w = document.getElementById('ch-soc-nom-wrap');
    if(w) w.style.display = 'block';
  }
}

// Quand on choisit une société : auto-remplir ses infos (SIRET, TVA, IBAN...)
window.onSocieteSelect = function() {
  const sel = document.getElementById('ch-soc-select');
  const wrap = document.getElementById('ch-soc-nom-wrap');
  if(!sel) return;
  if(sel.value === '__new__') {
    // Saisie d'une nouvelle société : on affiche le champ nom, on vide le reste
    if(wrap) wrap.style.display = 'block';
    ['ch-soc-nom','ch-soc-siret','ch-soc-tva','ch-soc-adresse','ch-soc-iban'].forEach(id=>{
      const el = document.getElementById(id); if(el) el.value = '';
    });
    const t = document.getElementById('ch-soc-tvaapp'); if(t) t.value = 'non';
    return;
  }
  if(wrap) wrap.style.display = 'none';
  if(!sel.value) return;
  // Société existante : reprendre ses infos
  const soc = getSocietesList().find(s => s.nom === sel.value);
  if(!soc) return;
  const set = (id, v) => { const el = document.getElementById(id); if(el) el.value = v||''; };
  set('ch-soc-nom', soc.nom);
  set('ch-soc-siret', soc.siret);
  set('ch-soc-tva', soc.tva);
  set('ch-soc-adresse', soc.adresse);
  set('ch-soc-iban', soc.iban);
  const t = document.getElementById('ch-soc-tvaapp'); if(t) t.value = soc.tvaApp || 'non';
};

// ─── bloc d'origine : lignes 8713 à 8799 de app.js (version du 14/12/2026, 14 modules) ───
// ── VEHICULES ──
// ── SOUS-TRAITANTS & PARTENAIRES ────────────────────────────────────────────
// Regroupe par société : chauffeurs sous-traitants, infos société, véhicules.
// Accès admin uniquement (vue consolidée pour l'administration).
function renderSoustraitants() {
  const cont = document.getElementById('st-list');
  const cnt = document.getElementById('st-count');
  if(!cont) return;
  const admin = SESSION.role === 'admin';
  const voirArch = admin && window._stArch === true;

  // Regrouper TOUS les chauffeurs sous-traitants par société. Une société est
  // « archivée » quand tous ses chauffeurs le sont : elle n'apparaît alors plus
  // que dans la vue « Sociétés archivées » (admin).
  const parSoc = {};
  (D.chauffeurs||[]).forEach(ch => {
    const soc = (ch.soc_nom||'').trim();
    if(!soc) return; // on ne liste que les sous-traitants (avec société)
    if(!parSoc[soc]) parSoc[soc] = {
      nom: soc,
      siret: ch.soc_siret||'', tva: ch.soc_tva||'', adresse: ch.soc_adresse||'',
      iban: ch.soc_iban||'', tvaApp: ch.soc_tvaapp||'non',
      tous: [], chauffeurs: [], vehicules: []
    };
    parSoc[soc].tous.push(ch);
  });
  Object.values(parSoc).forEach(s => {
    s.archivee = s.tous.every(c => c.archived);
    // Société active : seuls ses chauffeurs actifs sont montrés. Archivée : tous.
    s.chauffeurs = s.archivee ? s.tous : s.tous.filter(c => !c.archived);
  });

  // Rattacher les véhicules à leur société (archivés : seulement dans la vue archivée)
  (D.vehicules||[]).forEach(v => {
    const soc = (v.societe||'').trim();
    if(soc && parSoc[soc] && (parSoc[soc].archivee || !v.archived)) parSoc[soc].vehicules.push(v);
  });

  const toutes = Object.values(parSoc).sort((a,b)=>a.nom.localeCompare(b.nom));
  const nbArch = toutes.filter(s => s.archivee).length;
  const societes = toutes.filter(s => voirArch ? s.archivee : !s.archivee);
  if(cnt) cnt.textContent = societes.length + (voirArch ? ' archivée(s)' : ' société(s)');

  const bascule = admin && (nbArch || voirArch)
    ? `<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><button class="btn btn-ghost btn-sm" style="min-height:44px" onclick="window._stArch=!window._stArch;renderSoustraitants()">${voirArch ? '<i class="fas fa-arrow-left" aria-hidden="true"></i> Sociétés actives' : '<i class="fas fa-box-archive" aria-hidden="true"></i> Sociétés archivées ('+nbArch+')'}</button></div>`
    : '';

  if(!societes.length) {
    cont.innerHTML = bascule + (voirArch
      ? `<div style="text-align:center;padding:40px;color:var(--muted)"><p>Aucune société archivée.</p></div>`
      : `<div style="text-align:center;padding:40px;color:var(--muted)">
      <i class="fas fa-handshake" style="font-size:32px;opacity:0.3"></i>
      <p style="margin-top:12px">Aucun sous-traitant enregistré.</p>
      <p style="font-size:12px">Marquez un chauffeur comme « sous-traitant » avec une société dans sa fiche.</p>
    </div>`);
    return;
  }

  const btnIco = 'min-width:44px;min-height:44px';
  cont.innerHTML = bascule + societes.map(s => {
    const gerant = s.chauffeurs.find(c => c.gerant);
    const socJs = JA(s.nom);
    const actionsSoc = !admin ? '' : `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">
          ${s.archivee
            ? `<button class="btn btn-g btn-sm" style="min-height:44px" onclick="reactiverSociete('${socJs}')"><i class="fas fa-undo" aria-hidden="true"></i> Réactiver la société</button>`
            : `<button class="btn btn-ghost btn-sm" style="min-height:44px" onclick="archiverSociete('${socJs}')"><i class="fas fa-box-archive" aria-hidden="true"></i> Archiver la société</button>`}
          <button class="btn btn-d btn-sm" style="min-height:44px" onclick="supprimerSociete('${socJs}')"><i class="fas fa-trash" aria-hidden="true"></i> Supprimer la société</button>
        </div>`;
    return `<div style="border:1px solid var(--border2);border-radius:var(--r-sm);margin-bottom:14px;overflow:hidden">
      <div style="background:var(--gold-dim);padding:14px 16px;border-bottom:1px solid var(--border2)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div style="font-family:'Inter',sans-serif;font-size:15px;font-weight:800;color:var(--white)">🏢 ${E(s.nom)}${s.archivee?' <span class="bdg" style="margin-left:6px">Archivée</span>':''}</div>
          <div style="display:flex;gap:6px">
            <span class="bdg bdg-gold">${s.chauffeurs.length} chauffeur(s)</span>
            <span class="bdg bdg-blue">${s.vehicules.length} véhicule(s)</span>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;font-size:11px;color:var(--muted)">
          ${s.siret?`<span>SIRET : <b style="color:var(--white)">${E(s.siret)}</b></span>`:''}
          ${s.tva?`<span>TVA : <b style="color:var(--white)">${E(s.tva)}</b></span>`:''}
          <span>Régime : <b style="color:var(--white)">${s.tvaApp==='oui'?'TVA 10%':'Non assujetti'}</b></span>
          ${gerant?`<span>Gérant : <b style="color:#2563eb">👔 ${E(gerant.prenom+(gerant.nom?' '+gerant.nom:''))}</b></span>`:''}
        </div>
        ${s.adresse?`<div style="font-size:11px;color:var(--muted);margin-top:4px">${E(s.adresse)}</div>`:''}
        ${s.iban?`<div style="font-size:11px;color:var(--muted);margin-top:2px">IBAN : ${E(s.iban)}</div>`:''}
        ${s.archivee ? '' : docsResumeSocHtml(s.nom)}
        ${actionsSoc}
      </div>
      <div style="padding:12px 16px">
        <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:8px">Chauffeurs</div>
        ${s.chauffeurs.map(ch => {
          const nom = ch.prenom+(ch.nom?' '+ch.nom:'');
          const vanJour = (D.vehicules||[]).find(v => (v.immat||v._id) === ch.vehImmatJour);
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border2)">
            <div style="min-width:0;flex:1">
              <div style="font-size:13px;font-weight:600;color:var(--white)">${E(nom)}${ch.gerant?' <span style="font-size:9px;color:#2563eb">👔 gérant</span>':''}${ch.archived?' <span style="font-size:10px;color:var(--muted)">· archivé</span>':''}</div>
              <div style="font-size:11px;color:var(--muted)">${E(ch.tel||'—')}${ch.email?' · '+E(ch.email):''}${vanJour?' · 🚐 '+E(vanJour.immat||''):''}</div>
            </div>
            ${(SESSION.role!=='dispatch' && !ch.archived)?`<button class="btn btn-ghost btn-xs" style="${btnIco}" onclick="openChauffeurModal('${ch._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>`:''}
            ${admin ? (ch.archived
              ? `<button class="btn btn-g btn-xs" style="${btnIco}" onclick="reactivateChauffeur('${ch._id}')" aria-label="Réactiver ce chauffeur" title="Réactiver"><i class="fas fa-undo" aria-hidden="true"></i></button>`
              : `<button class="btn btn-ghost btn-xs" style="${btnIco}" onclick="delChauffeur('${ch._id}')" aria-label="Archiver ce chauffeur" title="Archiver"><i class="fas fa-box-archive" aria-hidden="true"></i></button>`)
              + `<button class="btn btn-d btn-xs" style="${btnIco}" onclick="supprimerChauffeurDef('${ch._id}')" aria-label="Supprimer ce chauffeur" title="Supprimer définitivement"><i class="fas fa-trash" aria-hidden="true"></i></button>` : ''}
          </div>`;
        }).join('')}
        ${s.vehicules.length?`<div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin:12px 0 8px">Véhicules</div>
          ${s.vehicules.map(v=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border2)">
            <div style="font-size:12px;color:var(--white)">${E(v.marque||'')} ${E(v.modele||'')} ${v.immat?'· '+E(v.immat):''}${v.archived?' <span style="font-size:10px;color:var(--muted)">· archivé</span>':''}</div>
            ${v.archived?'':`<button class="btn btn-ghost btn-xs" style="${btnIco}" onclick="openVehiculeModal('${v._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>`}
          </div>`).join('')}`:''}
      </div>
    </div>`;
  }).join('');
}
window.renderSoustraitants = renderSoustraitants;

// ═══════════════════════════════════════════════════════════════════════════
//  NOTES DES CHAUFFEURS (16/12/2026, demande de Mustafa)
//  Le client note son chauffeur de 1 à 5 étoiles après un transfert terminé. Jusqu'ici la note partait
//  seulement dans la messagerie du dispatch et n'était affichée nulle part.
//   - LE CHAUFFEUR voit sa NOTE GLOBALE (moyenne + nombre d'avis), jamais le détail par transfert.
//   - L'ADMIN voit le détail : chaque note, transfert par transfert, et la note globale de chaque chauffeur
//     (page Chauffeurs → « Notes des clients », carte de chaque chauffeur, fiche de chaque transfert).
//  Fonctionnement : l'application de l'admin ou du dispatch relit les notes reçues (messages
//  « note_chauffeur »), vérifie chacune (transfert terminé, bien celui de ce client, un seul avis par
//  transfert : le dernier), les range dans « notes_chauffeurs » et tient à jour la note globale de chaque
//  chauffeur dans « chauffeur_notes » — la seule chose que le chauffeur peut lire. Un client ne peut donc
//  pas écrire lui-même une note globale, et un chauffeur ne peut pas lire qui l'a noté.
// ═══════════════════════════════════════════════════════════════════════════
const NCH = { notes: [], parCh: {}, le: 0, enCours: null, sansBase: false, _c: {}, ma: undefined, maLe: 0, filtre: '' };
const NCH_FINI = ['terminee', 'facturee', 'payee'];
function nchStaff() { try { return !!SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch'); } catch (e) { return false; } }
function nchAdmin() { try { return !!SESSION && SESSION.role === 'admin'; } catch (e) { return false; } }
function nchTemps(x) { const t = new Date(x || '').getTime(); return isNaN(t) ? 0 : t; }
function nchCleSure(k) { return typeof k === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(k); }
function nchVirgule(n) { return String(Math.round((parseFloat(n) || 0) * 10) / 10).replace('.', ','); }
function nchEtoiles(n) { n = Math.max(0, Math.min(5, Math.floor((parseFloat(n) || 0) + 0.25))); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
async function nchEcrire(methode, chemin, data) {
  try {
    const tok = await getAuthToken();
    const r = await fetch(FB_URL + '/' + chemin + '.json' + authParam(tok), { method: methode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return r.ok;
  } catch (e) { return false; }
}
// Notes reçues par la messagerie, rangées par transfert, la plus récente d'abord.
function nchDepuisMessages() {
  const par = {};
  (D.messages || []).forEach(function (m) {
    if (!m || m.type !== 'note_chauffeur' || !m.courseId || !nchCleSure(String(m.courseId))) return;
    const n = parseInt(m.note, 10); if (!(n >= 1 && n <= 5)) return;
    const t = nchTemps(m.createdAt || m.at);
    (par[m.courseId] = par[m.courseId] || []).push({ courseId: String(m.courseId), note: n, commentaire: String(m.commentaire || '').slice(0, 300), client: String(m.client || m.fromName || '').slice(0, 120),
      clientUid: String(m.from || ''), clientNom: String(m.clientName || ''), chauffeurNom: String(m.chauffeur || ''), le: m.createdAt || m.at || '', _t: t });
  });
  Object.keys(par).forEach(function (k) { par[k].sort(function (a, b) { return b._t - a._t; }); });
  return par;
}
async function nchCourse(id) {
  const c = (D.courses || []).find(function (x) { return x._id === id; });
  if (c) return c;
  if (NCH._c[id] !== undefined) return NCH._c[id];
  let x = await fbLireNoeud('courses/' + id);
  if (!x) x = await fbLireNoeud('courses_archive/' + id);
  NCH._c[id] = (x && typeof x === 'object') ? Object.assign({ _id: id }, x) : null;
  return NCH._c[id];
}
// Une note compte si le transfert est terminé, a un chauffeur, et appartient bien au client qui note.
function nchValide(n, c) {
  if (!c || NCH_FINI.indexOf(c.statut) < 0 || !c.chauffeur) return false;
  const u = n.clientUid;
  if (u && (u === c.createdByUid || u === c.clientDemandeurUid || u === c.partenaireUid)) return true;
  const soc = String(c.client || '').trim().toLowerCase();
  return !!soc && (String(n.clientNom || '').trim().toLowerCase() === soc || String(n.client || '').trim().toLowerCase() === soc);
}
function nchChauffeurDe(c) {
  let f = c.chauffeurId ? (D.chauffeurs || []).find(function (x) { return x._id === c.chauffeurId; }) : null;
  if (!f) f = (D.chauffeurs || []).find(function (x) { return ((x.prenom || '') + (x.nom ? ' ' + x.nom : '')) === c.chauffeur; }) || null;
  return { id: (f && f._id) || c.chauffeurId || '', uid: (f && f.uid) || c.chauffeurUid || '', nom: String(c.chauffeur || '') };
}
// Admin / dispatch : relit, vérifie, range, et met à jour les notes globales.
async function nchCharger(force) {
  if (!nchStaff()) return NCH;
  if (NCH.enCours) return NCH.enCours;
  if (!force && NCH.le && Date.now() - NCH.le < 120000) return NCH;
  NCH.enCours = (async function () {
    try {
      // 1) Notes déjà rangées dans la base (elles restent même si la messagerie est nettoyée un jour).
      let base = await fbLireNoeud('notes_chauffeurs');
      NCH.sansBase = (base === undefined);          // lecture refusée : règles Firebase pas encore publiées
      base = (base && typeof base === 'object') ? base : {};
      // 2) Notes reçues par la messagerie : nouvelles ou plus récentes → vérifiées puis rangées.
      const recues = nchDepuisMessages();
      for (const id of Object.keys(recues)) {
        const b = base[id];
        if (b && nchTemps(b.le) >= recues[id][0]._t) continue;      // rien de plus récent que ce qui est rangé
        const c = await nchCourse(id);
        // la plus récente des notes VALABLES (un autre compte ne peut pas écraser l'avis du vrai client)
        const n = recues[id].find(function (x) { return nchValide(x, c) && (!b || x._t > nchTemps(b.le)); });
        if (!n) continue;
        const ch = nchChauffeurDe(c);
        const fiche = { note: n.note, commentaire: n.commentaire, client: n.client || String(c.client || ''), clientUid: n.clientUid, chauffeur: ch.nom, chauffeurId: ch.id, chauffeurUid: ch.uid,
          ref: String(c.ref || ''), depart: String(c.depart || c.lieu || '').slice(0, 200), arrivee: String(c.arrivee || '').slice(0, 200), datetime: c.datetime || '', le: n.le || new Date().toISOString() };
        base[id] = fiche;
        if (!NCH.sansBase) await nchEcrire('PUT', 'notes_chauffeurs/' + id, fiche);
      }
      // 3) Liste détaillée et note globale par chauffeur.
      const notes = Object.keys(base).map(function (id) { return Object.assign({ courseId: id }, base[id]); }).filter(function (x) { return x && x.note >= 1 && x.note <= 5; });
      notes.sort(function (a, b) { return nchTemps(b.le) - nchTemps(a.le); });
      const par = {};
      notes.forEach(function (x) {
        const k = x.chauffeurId || x.chauffeurUid || ('nom:' + x.chauffeur);
        const g = par[k] || (par[k] = { cle: k, id: x.chauffeurId || '', uid: x.chauffeurUid || '', nom: x.chauffeur || '', somme: 0, nb: 0 });
        g.somme += x.note; g.nb++; if (!g.uid && x.chauffeurUid) g.uid = x.chauffeurUid;
      });
      Object.keys(par).forEach(function (k) { par[k].moyenne = Math.round(par[k].somme / par[k].nb * 10) / 10; });
      NCH.notes = notes; NCH.parCh = par; NCH.le = Date.now();
      // 4) Note globale lisible par chaque chauffeur : écrite seulement quand elle a changé.
      if (!NCH.sansBase) {
        let glob = await fbLireNoeud('chauffeur_notes'); glob = (glob && typeof glob === 'object') ? glob : {};
        const parUid = {};
        Object.keys(par).forEach(function (k) { const g = par[k]; if (!nchCleSure(g.uid)) return; const o = parUid[g.uid] || (parUid[g.uid] = { somme: 0, nb: 0 }); o.somme += g.somme; o.nb += g.nb; });
        for (const uid of Object.keys(parUid)) {
          const o = parUid[uid], moy = Math.round(o.somme / o.nb * 10) / 10, a = glob[uid];
          if (a && a.nb === o.nb && a.moyenne === moy) continue;
          await nchEcrire('PUT', 'chauffeur_notes/' + uid, { moyenne: moy, nb: o.nb, maj: new Date().toISOString() });
        }
      }
    } catch (e) {}
    NCH.enCours = null;
    return NCH;
  })();
  return NCH.enCours;
}
window.nchCharger = nchCharger;
// Note globale d'une fiche chauffeur (admin).
function nchPour(fiche) {
  if (!fiche) return null;
  const nom = (fiche.prenom || '') + (fiche.nom ? ' ' + fiche.nom : '');
  return NCH.parCh[fiche._id] || (fiche.uid && NCH.parCh[fiche.uid]) || NCH.parCh['nom:' + nom] || null;
}
// Case « Note » de la carte d'un chauffeur (page Chauffeurs, admin seulement).
function nchCarteHtml(fiche) {
  if (!nchAdmin()) return '';
  const g = nchPour(fiche);
  if (!g) return '<div style="text-align:center"><div class="fw7 ff-syne" style="font-size:15px;color:var(--muted)">—</div><div style="font-size:10px;color:var(--muted)">Note clients</div></div>';
  return '<div style="text-align:center;cursor:pointer" title="Voir les notes" onclick="event.stopPropagation();nchOuvrir(\'' + String(fiche._id).replace(/[^A-Za-z0-9_-]/g, '') + '\')">'
    + '<div class="text-gold fw7 ff-syne" style="font-size:15px">★ ' + nchVirgule(g.moyenne) + '</div><div style="font-size:10px;color:var(--muted)">' + g.nb + ' avis</div></div>';
}
window.nchCarteHtml = nchCarteHtml;
// Fenêtre « Notes des clients » (admin) : note globale par chauffeur + détail transfert par transfert.
// ficheId (facultatif) : ouvre directement sur les notes de ce chauffeur.
window.nchOuvrir = async function (ficheId) {
  if (!nchAdmin()) { showToast('Réservé à l\'administrateur', true); return; }
  NCH.filtre = '';
  nchDessiner(true);
  await nchCharger(true);
  if (ficheId) { const g = nchPour((D.chauffeurs || []).find(function (x) { return x._id === ficheId; })); NCH.filtre = g ? g.cle : ''; }
  nchDessiner(false);
};
window.nchFiltrerN = function (i) { const g = (NCH._ordre || [])[i]; NCH.filtre = (g && NCH.filtre !== g.cle) ? g.cle : ''; nchDessiner(false); };
function nchDessiner(attente) {
  let ov = document.getElementById('nch-ov');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'nch-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:999990;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px';
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
  }
  const th = 'text-align:left;padding:8px 10px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.4px;border-bottom:1px solid #e5e7eb;white-space:nowrap';
  const td = 'padding:9px 10px;font-size:13px;color:#111;border-bottom:1px solid #f1f3f5;vertical-align:top';
  let h = '<div style="background:#fff;color:#111;border-radius:16px;width:100%;max-width:940px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid #e5e7eb">'
    + '<div style="font-size:18px;font-weight:800">⭐ Notes des clients</div>'
    + '<button onclick="document.getElementById(\'nch-ov\').remove()" aria-label="Fermer" style="background:#f1f3f5;border:none;border-radius:50%;width:36px;height:36px;font-size:16px;cursor:pointer">✕</button></div>'
    + '<div style="padding:16px 20px;overflow-y:auto">';
  if (attente) { ov.innerHTML = h + '<div style="padding:30px;text-align:center;color:#6b7280">Chargement…</div></div></div>'; return; }
  if (NCH.sansBase) h += '<div id="nch-avert" style="background:#fff8ed;border:1px solid #f0c674;border-radius:10px;padding:10px 12px;font-size:12px;color:#92400e;margin-bottom:14px;line-height:1.45">Les notes sont lues dans la messagerie. Pour que chaque chauffeur voie sa note globale, les deux règles Firebase « notes_chauffeurs » et « chauffeur_notes » doivent être publiées.</div>';
  const groupes = Object.keys(NCH.parCh).map(function (k) { return NCH.parCh[k]; }).sort(function (a, b) { return b.nb - a.nb || b.moyenne - a.moyenne; });
  NCH._ordre = groupes;
  if (!NCH.notes.length) { ov.innerHTML = h + '<div style="padding:30px;text-align:center;color:#6b7280">Aucune note reçue pour l\'instant.<br><span style="font-size:12px">Un client peut noter son chauffeur depuis son espace, une fois le transfert terminé.</span></div></div></div>'; return; }
  const total = NCH.notes.reduce(function (s, x) { return s + x.note; }, 0);
  h += '<div style="font-size:13px;color:#374151;margin-bottom:12px">Note moyenne de tous les chauffeurs : <b style="color:#b8860b">★ ' + nchVirgule(total / NCH.notes.length) + ' / 5</b> sur ' + NCH.notes.length + ' avis.</div>';
  h += '<div style="font-size:12px;font-weight:800;color:#111;margin:4px 0 6px">Note globale par chauffeur</div>'
    + '<div style="overflow-x:auto;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:18px"><table id="nch-glob" style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Chauffeur</th><th style="' + th + '">Note globale</th><th style="' + th + '">Avis</th><th style="' + th + '"></th></tr></thead><tbody>'
    + groupes.map(function (g, i) {
      const actif = NCH.filtre === g.cle;
      return '<tr style="' + (actif ? 'background:#fffbeb' : '') + '"><td style="' + td + ';font-weight:700">' + E(g.nom || '—') + '</td><td style="' + td + '"><span style="color:#b8860b;letter-spacing:1px">' + nchEtoiles(g.moyenne) + '</span> <b>' + nchVirgule(g.moyenne) + '</b> / 5</td><td style="' + td + '">' + g.nb + '</td>'
        + '<td style="' + td + ';text-align:right"><button onclick="nchFiltrerN(' + i + ')" style="background:' + (actif ? '#111' : '#f1f3f5') + ';color:' + (actif ? '#fff' : '#111') + ';border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer">' + (actif ? 'Voir tous' : 'Ses notes') + '</button></td></tr>';
    }).join('') + '</tbody></table></div>';
  const liste = NCH.filtre ? NCH.notes.filter(function (x) { return (x.chauffeurId || x.chauffeurUid || ('nom:' + x.chauffeur)) === NCH.filtre; }) : NCH.notes;
  const gf = NCH.filtre ? NCH.parCh[NCH.filtre] : null;
  h += '<div style="font-size:12px;font-weight:800;color:#111;margin:4px 0 6px">Détail par transfert' + (gf ? ' — ' + E(gf.nom) : '') + ' (' + liste.length + ')</div>'
    + '<div style="overflow-x:auto;border:1px solid #e5e7eb;border-radius:10px"><table id="nch-detail" style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Noté le</th><th style="' + th + '">Transfert</th><th style="' + th + '">Client</th><th style="' + th + '">Chauffeur</th><th style="' + th + '">Note</th><th style="' + th + '">Commentaire</th></tr></thead><tbody>'
    + liste.map(function (x) {
      const enMem = (D.courses || []).some(function (c) { return c._id === x.courseId; });
      const trajet = E(x.depart || '') + (x.arrivee ? ' → ' + E(x.arrivee) : '');
      return '<tr><td style="' + td + ';white-space:nowrap">' + (nchTemps(x.le) ? fdt(x.le) : '—') + '</td>'
        + '<td style="' + td + '">' + (enMem ? '<a href="#" onclick="event.preventDefault();document.getElementById(\'nch-ov\').remove();viewCourseDetail(\'' + String(x.courseId).replace(/[^A-Za-z0-9_-]/g, '') + '\')" style="color:#2563eb;font-weight:700;text-decoration:none">' + E(x.ref || 'Voir') + '</a>' : '<b>' + E(x.ref || '') + '</b>')
        + (nchTemps(x.datetime) ? ' <span style="color:#6b7280">· ' + fdt(x.datetime) + '</span>' : '') + '<div style="font-size:12px;color:#6b7280">' + trajet + '</div></td>'
        + '<td style="' + td + '">' + E(x.client || '') + '</td><td style="' + td + '">' + E(x.chauffeur || '') + '</td>'
        + '<td style="' + td + ';white-space:nowrap"><span style="color:#b8860b;letter-spacing:1px">' + nchEtoiles(x.note) + '</span> <b>' + x.note + '</b>/5</td>'
        + '<td style="' + td + ';max-width:260px">' + (x.commentaire ? E(x.commentaire) : '<span style="color:#9ca3af">—</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  ov.innerHTML = h + '</div></div>';
}
// Fiche d'un transfert (admin) : la note laissée par le client. Fiche (admin + dispatch) : les pourboires.
function nchCourseHtml(c) {
  if (!c) return '';
  let h = '';
  const ligne = 'font-size:13px;color:#1a1a1a;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #ececec';
  try {
    if (nchAdmin()) {
      let n = (NCH.notes || []).find(function (x) { return x.courseId === c._id; });
      if (!n) { n = (nchDepuisMessages()[c._id] || []).find(function (x) { return nchValide(x, c); }); }
      if (n) h += '<div id="cd-note-client" style="' + ligne + '">⭐ Note du client : <span style="color:#b8860b;letter-spacing:1px">' + nchEtoiles(n.note) + '</span> <strong>' + n.note + '/5</strong>'
        + (n.commentaire ? ' — « ' + E(n.commentaire) + ' »' : '') + (n.client ? ' <span style="color:#6b7280">· ' + E(n.client) + '</span>' : '') + (nchTemps(n.le) ? ' <span style="color:#6b7280">· ' + fdt(n.le) + '</span>' : '') + '</div>';
    }
    if (nchStaff()) {
      h += pbStaffHtml(c, ligne);
      let esp = null;
      (D.messages || []).forEach(function (m) { if (m && m.type === 'pourboire' && m.courseId === c._id && m.mode !== 'carte' && (!esp || nchTemps(m.createdAt || m.at) >= nchTemps(esp.createdAt || esp.at))) esp = m; });
      if (esp && parseFloat(esp.montant) > 0) h += '<div id="cd-pourboire-especes" style="' + ligne + '">💛 Pourboire ' + (esp.mode === 'especes' ? 'en espèces ' : '') + 'déclaré par le client : <strong>' + nchVirgule(esp.montant) + ' €</strong>' + (esp.mode === 'especes' ? ' <span style="color:#6b7280">· remis directement au chauffeur</span>' : '') + '</div>';
    }
  } catch (e) {}
  return h;
}
window.nchCourseHtml = nchCourseHtml;

// ── POURBOIRES PAR CARTE : détail, frais Stripe, net à verser (c37, 20/12/2026) ─────────────────────────────
function pbE(n) { return (Math.round((parseFloat(n) || 0) * 100) / 100).toFixed(2).replace('.', ',') + ' €'; }
function pbR2(n) { return Math.round((parseFloat(n) || 0) * 100) / 100; }
// Liste des pourboires carte d'une course : [{ montant, frais, net, estime, le }]
function pbListe(c) {
  const l = [];
  try {
    const p = c && c.pourboires;
    if (p && typeof p === 'object') {
      Object.keys(p).forEach(function (k) {
        const x = p[k] || {}, m = parseFloat(x.montant) || 0;
        if (m <= 0) return;
        const f = (x.frais != null && x.frais !== '') ? (parseFloat(x.frais) || 0) : pbR2(m * 0.015 + 0.25);
        l.push({ id: k, montant: m, frais: f, net: (x.net != null && x.net !== '') ? parseFloat(x.net) : pbR2(m - f), estime: x.frais == null || !!x.fraisEstime, le: x.le || null });
      });
    } else if (c && parseFloat(c.pourboireCarte) > 0) {
      const m = parseFloat(c.pourboireCarte), f = pbR2(m * 0.015 + 0.25);
      l.push({ id: 'total', montant: m, frais: f, net: pbR2(m - f), estime: true, le: c.pourboireCarteLe || null });
    }
  } catch (e) {}
  return l.sort(function (a, b) { return nchTemps(a.le) - nchTemps(b.le); });
}
function pbTotaux(c) {
  const l = pbListe(c);
  let brut = 0, frais = 0, net = 0;
  l.forEach(function (x) { brut += x.montant; frais += x.frais; net += x.net; });
  const verse = parseFloat(c && c.pourboireVerseMontant) || 0;
  return { liste: l, brut: pbR2(brut), frais: pbR2(frais), net: pbR2(net), verse: pbR2(verse), reste: pbR2(Math.max(0, net - verse)), estime: l.some(function (x) { return x.estime; }) };
}
window.pbTotaux = pbTotaux;
function pbStaffHtml(c, ligne) {
  const t = pbTotaux(c);
  if (!t.liste.length) return '';
  const ch = E(c.chauffeur || 'au chauffeur');
  let h = '<div id="cd-pourboires" style="' + ligne + '">💛 <strong>Pourboire' + (t.liste.length > 1 ? 's' : '') + ' payé' + (t.liste.length > 1 ? 's' : '') + ' par carte</strong>';
  h += '<div style="margin:6px 0 0 4px">';
  t.liste.forEach(function (x, i) {
    h += '<div class="cd-pb-ligne" style="font-size:12.5px;margin-bottom:3px">' + (t.liste.length > 1 ? (i + 1) + '. ' : '') + '<strong>' + pbE(x.montant) + '</strong>'
      + (nchTemps(x.le) ? ' <span style="color:#6b7280">· ' + fdt(x.le) + '</span>' : '')
      + ' <span style="color:#6b7280">— frais Stripe ' + pbE(x.frais) + (x.estime ? ' (estimés)' : '') + ' — net ' + pbE(x.net) + '</span></div>';
  });
  h += '</div>';
  if (t.liste.length > 1) h += '<div style="font-size:12.5px;margin:2px 0 0 4px;color:#374151">Total : ' + pbE(t.brut) + ' — frais Stripe ' + pbE(t.frais) + '</div>';
  if (t.verse > 0) h += '<div id="cd-pb-verse" style="font-size:12.5px;margin:6px 0 0 4px;color:#15803d">✅ Versé à ' + ch + ' : <strong>' + pbE(t.verse) + '</strong>' + (nchTemps(c.pourboireVerseLe) ? ' · ' + fdt(c.pourboireVerseLe) : '') + (c.pourboireVersePar ? ' · par ' + E(c.pourboireVersePar) : '') + '</div>';
  if (t.reste > 0.004) {
    h += '<div id="cd-pb-reste" style="margin:8px 0 0 4px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="color:#b45309">' + (t.verse > 0 ? 'Reste à verser' : 'À verser') + ' à ' + ch + ' : <strong>' + pbE(t.reste) + '</strong> <span style="color:#6b7280">(frais Stripe déduits)</span></span>'
      + '<button type="button" id="cd-pb-btn-verse" onclick="pbMarquerVerse(\'' + String(c._id).replace(/[^A-Za-z0-9_-]/g, '') + '\')" style="padding:6px 12px;border-radius:8px;border:1px solid #16a34a;background:#f0fdf4;color:#15803d;font-weight:700;font-size:12px;cursor:pointer">✓ Marquer comme versé</button></div>';
  }
  return h + '</div>';
}
window.pbStaffHtml = pbStaffHtml;
// Admin / dispatch : le net a été versé au chauffeur (virement, espèces, sur sa facture…).
window.pbMarquerVerse = async function (id) {
  try {
    if (!nchStaff()) return;
    const c = (D.courses || []).find(function (x) { return x && x._id === id; });
    if (!c) return;
    const t = pbTotaux(c);
    if (!(t.reste > 0)) return;
    if (!confirm('Confirmer : ' + pbE(t.reste) + ' de pourboire versés à ' + (c.chauffeur || 'au chauffeur') + ' ?')) return;
    const maj = { pourboireVerseLe: new Date().toISOString(), pourboireVerseMontant: t.net, pourboireVersePar: (SESSION && SESSION.name) || '' };
    const r = await fetch(FB_URL + '/courses/' + id + '.json' + authParam(await getAuthToken()), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(maj) });
    if (!r.ok) { showToast('Enregistrement refusé (' + r.status + ')', true); return; }
    Object.assign(c, maj);
    const el = document.getElementById('cd-pourboires');
    if (el) el.outerHTML = pbStaffHtml(c, el.getAttribute('style') || '');
    showToast('✅ Pourboire marqué comme versé');
  } catch (e) { try { showToast('Erreur : ' + (e && e.message), true); } catch (e2) {} }
};
// Chauffeur : pastille « Pourboires » (net à recevoir / versé) + liste au toucher.
function pbMesCourses() {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur') return [];
    const moi = function (c) { return (SESSION.uid && c.chauffeurUid === SESSION.uid) || (SESSION.chauffeurId && c.chauffeurId === SESSION.chauffeurId) || (!c.chauffeurUid && !c.chauffeurId && c.chauffeur && c.chauffeur === SESSION.name); };
    return (D.courses || []).filter(function (c) { return c && c._id && moi(c) && pbListe(c).length; });
  } catch (e) { return []; }
}
function pbPastilleChauffeur() {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur') return;
    const note = document.getElementById('mc-note'); if (!note || !note.parentElement) return;
    let el = document.getElementById('mc-pourboires');
    const mes = pbMesCourses();
    if (!mes.length) { if (el) el.style.display = 'none'; return; }
    let reste = 0, verse = 0;
    mes.forEach(function (c) { const t = pbTotaux(c); reste += t.reste; verse += t.verse; });
    if (!el) {
      el = document.createElement('div'); el.id = 'mc-pourboires';
      el.setAttribute('style', 'display:inline-flex;align-items:center;gap:5px;margin:6px 0 0 6px;padding:4px 10px;border-radius:999px;background:#f0fdf4;border:1px solid #86efac;font-size:12px;font-weight:700;color:#166534;cursor:pointer');
      el.onclick = pbListeChauffeur;
      note.parentElement.insertBefore(el, note.nextSibling);
    }
    el.style.display = 'inline-flex';
    el.textContent = '💛 Pourboires : ' + (reste > 0.004 ? pbE(reste) + ' à recevoir' : 'tout versé') + (verse > 0 && reste > 0.004 ? ' · ' + pbE(verse) + ' versés' : '');
  } catch (e) {}
}
window.pbPastilleChauffeur = pbPastilleChauffeur;
function pbListeChauffeur() {
  try {
    const mes = pbMesCourses().sort(function (a, b) { return String(b.datetime || '').localeCompare(String(a.datetime || '')); });
    const old = document.getElementById('pb-ov'); if (old) old.remove();
    const ov = document.createElement('div'); ov.id = 'pb-ov';
    ov.setAttribute('style', 'position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center');
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    let h = '<div style="background:#fff;width:100%;max-width:560px;max-height:85vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div style="font-size:17px;font-weight:800;color:#111">💛 Mes pourboires par carte</div>'
      + '<button type="button" onclick="document.getElementById(\'pb-ov\').remove()" style="border:none;background:#f1f2f6;border-radius:10px;width:38px;height:38px;font-size:16px;cursor:pointer">✕</button></div>'
      + '<div style="font-size:12px;color:#6b7280;margin-bottom:12px">Montant payé par le client, moins les frais Stripe : c\'est le net qui vous est versé.</div>';
    mes.forEach(function (c) {
      const t = pbTotaux(c);
      let tr = ''; try { tr = (typeof pbTransfert === 'function') ? pbTransfert(c) : ''; } catch (e) {}
      h += '<div style="border:1px solid #ececec;border-radius:12px;padding:10px 12px;margin-bottom:8px">'
        + '<div style="font-size:12.5px;color:#374151;margin-bottom:4px">' + E(tr) + '</div>';
      t.liste.forEach(function (x) { h += '<div style="font-size:13px;color:#111">' + pbE(x.montant) + ' <span style="color:#6b7280">— frais Stripe ' + pbE(x.frais) + (x.estime ? ' (estimés)' : '') + '</span> → <strong>' + pbE(x.net) + '</strong></div>'; });
      h += '<div style="font-size:12.5px;margin-top:4px;color:' + (t.reste > 0.004 ? '#b45309' : '#15803d') + '">' + (t.reste > 0.004 ? 'À recevoir : ' + pbE(t.reste) : '✅ Versé' + (nchTemps(c.pourboireVerseLe) ? ' le ' + fdt(c.pourboireVerseLe) : '')) + '</div></div>';
    });
    ov.innerHTML = h + '</div>';
    document.body.appendChild(ov);
  } catch (e) {}
}
window.pbListeChauffeur = pbListeChauffeur;
// LE CHAUFFEUR : sa note globale seulement (lue dans « chauffeur_notes/<son identifiant> »).
async function nchMaNote() {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur') return;
    const el = document.getElementById('mc-note'); if (!el) return;
    if (!NCH.maLe || Date.now() - NCH.maLe > 300000) {
      NCH.maLe = Date.now();
      let uid = '';
      try { uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid || ''; } catch (e) { uid = SESSION.uid || ''; }
      if (nchCleSure(uid)) { const g = await fbLireNoeud('chauffeur_notes/' + uid); if (g !== undefined) NCH.ma = g; }
    }
    const g = NCH.ma;
    if (g && g.nb > 0 && g.moyenne > 0) {
      el.innerHTML = '<span style="color:#d39e00;font-size:14px">★</span><b style="font-size:13px">' + nchVirgule(g.moyenne) + '</b><span>/ 5</span><span style="font-weight:600;color:#8a6d1a">· ' + parseInt(g.nb, 10) + ' avis client' + (g.nb > 1 ? 's' : '') + '</span>';
      el.style.display = 'inline-flex';
    } else { el.style.display = 'none'; }
  } catch (e) {}
}
window.nchMaNote = nchMaNote;
// Mise à jour discrète pour l'admin et le dispatch : peu après l'ouverture, puis toutes les 10 minutes.
function nchAuto() {
  try {
    if (!nchStaff() || navigator.onLine === false) return;
    nchCharger().then(function () { try { const p = document.getElementById('page-chauffeurs'); if (p && p.classList.contains('on') && nchAdmin()) renderChauffeurs(); } catch (e) {} });
  } catch (e) {}
}
try { setTimeout(nchAuto, 25000); setInterval(nchAuto, 600000); } catch (e) {}
