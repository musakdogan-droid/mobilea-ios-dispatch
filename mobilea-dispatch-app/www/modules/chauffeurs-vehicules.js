// MOBILEA — module « Chauffeurs, sociétés sous-traitantes, véhicules » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 8208 à 8318 de app.js (version du 14/12/2026, 14 modules) ───
// ── CHAUFFEURS ──
function renderChauffeurs() {
  // Bouton "Ajouter chauffeur" : visible pour admin, ou dispatch autorisé
  const btnAdd = document.getElementById('btn-add-chauffeur');
  if(btnAdd) btnAdd.style.display = (SESSION.role==='admin' || (SESSION.role==='dispatch' && SESSION.canAddDrivers)) ? '' : 'none';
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
        <div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,${c.vehicule==='van'||c.vehicule==='sprinter'?'var(--blue),var(--purple)':'var(--gold),var(--orange)'});display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;font-weight:700;font-size:14px;color:var(--black);flex-shrink:0">${av}</div>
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
        <div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--orange));display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;font-weight:800;font-size:16px;color:#fff;flex-shrink:0">${name.split(' ').map(n=>n[0]||'').join('').slice(0,2).toUpperCase()}</div>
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

