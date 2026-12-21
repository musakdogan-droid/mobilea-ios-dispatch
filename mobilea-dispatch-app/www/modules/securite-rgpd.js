// MOBILEA — module « Sécurité & RGPD » (bloc B30), extrait de app.js le 13/12/2026.
// Chargé APRÈS app.js par index.html. Contenu identique, rien n'a été réécrit.
// Deux morceaux, dans l'ordre d'origine : 1) écran Sécurité & RGPD  2) purge RGPD des trajets GPS (90 jours).
// ============================================================================
// MOBILEA — Module Sécurité & RGPD (Point 7) — v2 REST API
// Utilise les helpers fbGet / fbPush / fbUpdate / fbDelete de app.js
// ============================================================================

const SR = {
  currentTab: 'csp',
  cspData: [],
  auditData: [],
  rgpdData: []
};

function _srEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function _srSet(html){ var c = document.getElementById('sr-content'); if (c) c.innerHTML = html; else console.warn('[SR] sr-content absent — page ouverte ?'); }

async function openSecuriteRgpd() {
  if (!SESSION || SESSION.role !== 'admin') {
    alert('⛔ Accès refusé — administrateurs uniquement.');
    return;
  }
  // IMPORTANT: on utilise UNIQUEMENT classList (comme gp() ligne 18798).
  // Pas d'inline style.display car ça casserait le CSS .page.on { display:block }
  // et bloquerait la navigation vers les autres pages ensuite.

  // Nettoie d'abord tout inline style.display qu'une ancienne version aurait laissé
  document.querySelectorAll('.page, [id^="page-"]').forEach(function(s){
    if (s.style && s.style.display) s.style.removeProperty('display');
    s.classList.remove('on');
  });
  document.querySelectorAll('.ni').forEach(function(n){ n.classList.remove('on'); });

  var tt = document.getElementById('page-title'); if (tt) tt.textContent = 'Sécurité & RGPD';

  var host = document.getElementById('page-securite-rgpd');
  if (!host) {
    host = document.createElement('div');
    host.id = 'page-securite-rgpd';
    host.className = 'page';
    host.style.padding = '20px';
    (document.querySelector('main.main') || document.querySelector('main') || document.body).appendChild(host);
  }
  host.classList.add('on');  // devient visible via .page.on { display:block } du CSS existant
  host.innerHTML = _srShell();
  _srInjectStyle();
  // Petit délai pour laisser le DOM se stabiliser avant de charger les données
  setTimeout(function(){ srOpenTab(SR.currentTab); }, 100);
}

function _srShell(){
  return '<div class="sr-page">' +
    '<h1 style="margin:16px 0 8px">🔒 Sécurité &amp; RGPD</h1>' +
    '<p style="color:#666;margin:0 0 20px">Monitoring des violations CSP, journal d\'audit, et gestion des demandes RGPD.</p>' +
    '<div class="sr-tabs" style="display:flex;gap:8px;margin-bottom:20px;border-bottom:2px solid #eee;padding-bottom:0">' +
      '<button id="sr-tab-csp" onclick="srOpenTab(\'csp\')" class="sr-tab">⚠️ Violations CSP</button>' +
      '<button id="sr-tab-audit" onclick="srOpenTab(\'audit\')" class="sr-tab">📋 Audit d\'accès</button>' +
      '<button id="sr-tab-rgpd" onclick="srOpenTab(\'rgpd\')" class="sr-tab">🗑️ Demandes RGPD</button>' +
    '</div>' +
    '<div id="sr-content" style="min-height:400px"><p style="text-align:center;padding:40px;color:#999">Chargement…</p></div>' +
    '</div>';
}

function _srInjectStyle(){
  if (document.getElementById('sr-styles')) return;
  var s = document.createElement('style');
  s.id = 'sr-styles';
  s.textContent = ''
    + '.sr-tab{padding:10px 20px;background:none;border:none;cursor:pointer;font-size:14px;color:#666;border-bottom:3px solid transparent;margin-bottom:-2px;transition:all 0.2s}'
    + '.sr-tab:hover{background:#f5f5f5;color:#333}'
    + '.sr-tab.active{color:#d4a017;border-bottom-color:#d4a017;font-weight:600}'
    + '.sr-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}'
    + '.sr-stat{background:#fff;border:1px solid #eee;border-radius:8px;padding:16px;text-align:center}'
    + '.sr-stat-val{font-size:28px;font-weight:700;color:#d4a017}'
    + '.sr-stat-lbl{font-size:12px;color:#666;margin-top:4px;text-transform:uppercase}'
    + '.sr-chart{background:#fff;border:1px solid #eee;border-radius:8px;padding:16px;margin-bottom:20px}'
    + '.sr-bar{display:flex;align-items:center;gap:10px;margin-bottom:8px}'
    + '.sr-bar-label{min-width:150px;font-size:12px;color:#333;font-family:monospace}'
    + '.sr-bar-track{flex:1;background:#f0f0f0;border-radius:4px;height:24px;position:relative;overflow:hidden}'
    + '.sr-bar-fill{background:linear-gradient(90deg,#d4a017,#e8c050);height:100%;display:flex;align-items:center;padding-left:8px;color:#fff;font-weight:600;font-size:12px}'
    + '.sr-table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #eee;border-radius:8px;overflow:hidden;margin-top:10px}'
    + '.sr-table th{background:#fafafa;text-align:left;padding:10px;font-size:12px;text-transform:uppercase;color:#666;border-bottom:1px solid #eee}'
    + '.sr-table td{padding:10px;font-size:13px;border-bottom:1px solid #f5f5f5}'
    + '.sr-table tr:hover td{background:#fafafa}'
    + '.sr-table code{background:#f5f5f5;padding:2px 6px;border-radius:3px;font-size:11px}'
    + '.sr-actions{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}'
    + '.sr-btn{padding:8px 16px;border:1px solid #ddd;background:#fff;border-radius:6px;cursor:pointer;font-size:13px}'
    + '.sr-btn:hover{background:#f5f5f5}'
    + '.sr-btn-danger{background:#dc3545;color:#fff;border-color:#dc3545}'
    + '.sr-btn-danger:hover{background:#b02a37}'
    + '.sr-btn-success{background:#28a745;color:#fff;border-color:#28a745}'
    + '.sr-btn-success:hover{background:#1e7e34}'
    + '.sr-badge{padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600}'
    + '.sr-badge-pending{background:#fff3cd;color:#856404}'
    + '.sr-badge-approved{background:#d4edda;color:#155724}'
    + '.sr-badge-rejected{background:#f8d7da;color:#721c24}'
    + '.sr-empty{text-align:center;padding:40px;color:#999}';
  document.head.appendChild(s);
}

async function srOpenTab(tab) {
  console.log('[SR] srOpenTab', tab);
  SR.currentTab = tab;
  document.querySelectorAll('.sr-tab').forEach(function(b){ b.classList.remove('active'); });
  var el = document.getElementById('sr-tab-' + tab); if (el) el.classList.add('active');
  _srSet('<p style="text-align:center;padding:40px;color:#999">Chargement…</p>');
  try {
    if (tab === 'csp') await srLoadCsp();
    else if (tab === 'audit') await srLoadAudit();
    else if (tab === 'rgpd') await srLoadRgpd();
    console.log('[SR] srOpenTab', tab, 'terminé');
  } catch(e) {
    console.error('[SR] srOpenTab ERREUR:', e);
    _srSet('<div class="sr-empty">❌ Erreur : ' + _srEsc(e.message) + '</div>');
  }
}

// ===========================================================================
// ONGLET 1 — Violations CSP
// ===========================================================================
async function srLoadCsp() {
  console.log('[SR] srLoadCsp start');
  // fbGet retourne un array [{_id, ...data}, ...]
  var entries = await fbGet('csp_reports');
  console.log('[SR] srLoadCsp fbGet retour:', entries ? entries.length : 'null');
  if (!Array.isArray(entries)) entries = [];
  entries.sort(function(a, b){ return (b.timestamp || '').localeCompare(a.timestamp || ''); });
  SR.cspData = entries;
  console.log('[SR] srLoadCsp appel srRenderCsp');
  srRenderCsp();
  console.log('[SR] srLoadCsp srRenderCsp OK, contenu length:', document.getElementById('sr-content')?.innerHTML?.length);
}

function srRenderCsp() {
  var entries = SR.cspData;
  var now = Date.now();
  var c24 = entries.filter(function(e){ return new Date(e.timestamp).getTime() > now - 86400000; }).length;
  var c7 = entries.filter(function(e){ return new Date(e.timestamp).getTime() > now - 604800000; }).length;
  var c30 = entries.filter(function(e){ return new Date(e.timestamp).getTime() > now - 2592000000; }).length;

  var byDir = {};
  entries.forEach(function(e){ var d = e.violatedDirective || 'unknown'; byDir[d] = (byDir[d]||0)+1; });
  var maxC = Math.max.apply(null, [1].concat(Object.values(byDir)));

  var html = '<div class="sr-stats">' +
    '<div class="sr-stat"><div class="sr-stat-val">'+entries.length+'</div><div class="sr-stat-lbl">Total</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val">'+c24+'</div><div class="sr-stat-lbl">24h</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val">'+c7+'</div><div class="sr-stat-lbl">7 jours</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val">'+c30+'</div><div class="sr-stat-lbl">30 jours</div></div>' +
    '</div>';

  if (entries.length === 0) {
    html += '<div class="sr-empty">✅ Aucune violation CSP enregistrée.<br><br><small>Si tu es sûr qu\'il devrait y en avoir, vérifie :<br>1. Le Worker CSP reçoit bien des rapports (Cloudflare Metrics)<br>2. Les règles Firebase RGPD sont publiées</small></div>';
    _srSet(html);
    return;
  }

  html += '<h3 style="margin:20px 0 10px">📊 Répartition par directive</h3><div class="sr-chart">';
  Object.keys(byDir).sort(function(a, b){ return byDir[b] - byDir[a]; }).forEach(function(k){
    html += '<div class="sr-bar"><span class="sr-bar-label">' + _srEsc(k) + '</span>' +
      '<div class="sr-bar-track"><div class="sr-bar-fill" style="width:' + ((byDir[k]/maxC)*100) + '%">' + byDir[k] + '</div></div></div>';
  });
  html += '</div>';

  html += '<h3 style="margin:20px 0 10px">📋 Dernières violations (100 max)</h3>' +
    '<div class="sr-actions">' +
      '<button class="sr-btn" onclick="srExportCspCsv()">📥 Exporter CSV</button>' +
      '<button class="sr-btn sr-btn-danger" onclick="srPurgeOldCsp()">🗑️ Purger &gt;30 jours</button>' +
      '<button class="sr-btn" onclick="srOpenTab(\'csp\')">🔄 Rafraîchir</button>' +
    '</div>';

  html += '<table class="sr-table"><thead><tr><th>Date</th><th>Directive</th><th>Bloqué</th><th>Source</th><th>Ligne</th></tr></thead><tbody>';
  entries.slice(0, 100).forEach(function(e){
    var bu = e.blockedUri || '';
    var sf = e.sourceFile || '';
    html += '<tr>' +
      '<td style="white-space:nowrap">' + new Date(e.timestamp).toLocaleString('fr-FR') + '</td>' +
      '<td><code>' + _srEsc(e.violatedDirective || '-') + '</code></td>' +
      '<td title="' + _srEsc(bu) + '"><code>' + _srEsc(bu.slice(0,50)) + (bu.length>50?'…':'') + '</code></td>' +
      '<td title="' + _srEsc(sf) + '"><code>' + _srEsc(sf.slice(0,50)) + (sf.length>50?'…':'') + '</code></td>' +
      '<td>' + (e.lineNumber || '-') + '</td>' +
    '</tr>';
  });
  html += '</tbody></table>';

  _srSet(html);
}

function srExportCspCsv() {
  var rows = [['Date', 'Directive', 'Bloqué', 'Source', 'Ligne', 'Colonne', 'Disposition']];
  SR.cspData.forEach(function(e){
    rows.push([e.timestamp||'', e.violatedDirective||'', e.blockedUri||'', e.sourceFile||'', e.lineNumber||'', e.columnNumber||'', e.disposition||'']);
  });
  _srDownloadCsv(rows, 'csp-reports-' + new Date().toISOString().slice(0,10) + '.csv');
}

async function srPurgeOldCsp() {
  if (!confirm('Supprimer toutes les violations CSP de plus de 30 jours ?')) return;
  var cutoff = Date.now() - 2592000000;
  var old = SR.cspData.filter(function(e){ return new Date(e.timestamp).getTime() < cutoff; });
  if (old.length === 0) { alert('Rien à supprimer.'); return; }
  if (!confirm(old.length + ' entrées seront supprimées. Confirmer ?')) return;

  var ok = 0, fail = 0;
  for (var i = 0; i < old.length; i++) {
    var r = await fbDelete('csp_reports', old[i]._id);
    if (r) ok++; else fail++;
  }
  alert('✅ ' + ok + ' entrée(s) supprimée(s)' + (fail ? ' — ' + fail + ' échec(s)' : '') + '.');
  srOpenTab('csp');
}

// ===========================================================================
// ONGLET 2 — Audit d'accès
// ===========================================================================
async function srLoadAudit() {
  var entries = await fbGet('audit_access');
  if (!Array.isArray(entries)) entries = [];
  entries.sort(function(a, b){ return (b.timestamp || '').localeCompare(a.timestamp || ''); });
  SR.auditData = entries;
  srRenderAudit();
}

function srRenderAudit() {
  var entries = SR.auditData;
  var now = Date.now();
  var c24 = entries.filter(function(e){ return new Date(e.timestamp).getTime() > now - 86400000; }).length;
  var c7 = entries.filter(function(e){ return new Date(e.timestamp).getTime() > now - 604800000; }).length;
  var byAct = {};
  entries.forEach(function(e){ var a = e.action || 'unknown'; byAct[a] = (byAct[a]||0)+1; });

  var html = '<div class="sr-stats">' +
    '<div class="sr-stat"><div class="sr-stat-val">'+entries.length+'</div><div class="sr-stat-lbl">Total</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val">'+c24+'</div><div class="sr-stat-lbl">24h</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val">'+c7+'</div><div class="sr-stat-lbl">7 jours</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val">'+Object.keys(byAct).length+'</div><div class="sr-stat-lbl">Actions distinctes</div></div>' +
    '</div>';

  if (entries.length === 0) {
    html += '<div class="sr-empty"><p>📭 Aucun événement d\'audit enregistré.</p><p style="font-size:12px;margin-top:8px">Le journal se remplira dès que du code appellera <code>logAuditAccess({action:\'...\', target:\'...\'})</code>.</p></div>';
    _srSet(html);
    return;
  }

  html += '<div class="sr-actions"><button class="sr-btn" onclick="srExportAuditCsv()">📥 Exporter CSV</button><button class="sr-btn" onclick="srOpenTab(\'audit\')">🔄 Rafraîchir</button></div>';
  html += '<table class="sr-table"><thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Cible</th><th>Détails</th></tr></thead><tbody>';
  entries.slice(0, 200).forEach(function(e){
    html += '<tr>' +
      '<td style="white-space:nowrap">' + new Date(e.timestamp).toLocaleString('fr-FR') + '</td>' +
      '<td>' + _srEsc(e.userName || e.uid || '-') + '</td>' +
      '<td><code>' + _srEsc(e.action || '-') + '</code></td>' +
      '<td>' + _srEsc(e.target || '-') + '</td>' +
      '<td style="font-size:11px;color:#666">' + _srEsc(e.details || '-') + '</td>' +
    '</tr>';
  });
  html += '</tbody></table>';

  _srSet(html);
}

function srExportAuditCsv() {
  var rows = [['Date', 'UID', 'Nom', 'Action', 'Cible', 'Détails', 'IP Hash']];
  SR.auditData.forEach(function(e){
    rows.push([e.timestamp||'', e.uid||'', e.userName||'', e.action||'', e.target||'', e.details||'', e.ipHash||'']);
  });
  _srDownloadCsv(rows, 'audit-access-' + new Date().toISOString().slice(0,10) + '.csv');
}

// ===========================================================================
// ONGLET 3 — Demandes RGPD
// ===========================================================================
async function srLoadRgpd() {
  var entries = await fbGet('rgpd_suppression_requests');
  if (!Array.isArray(entries)) entries = [];
  entries.sort(function(a, b){ return (b.createdAt || '').localeCompare(a.createdAt || ''); });
  SR.rgpdData = entries;
  srRenderRgpd();
}

function _srStatutBadge(s) {
  if (s === 'en_attente') return '<span class="sr-badge sr-badge-pending">En attente</span>';
  if (s === 'approuvee') return '<span class="sr-badge sr-badge-approved">Approuvée</span>';
  if (s === 'refusee') return '<span class="sr-badge sr-badge-rejected">Refusée</span>';
  return '<span class="sr-badge">' + _srEsc(s || '-') + '</span>';
}

function srRenderRgpd() {
  var entries = SR.rgpdData;
  var pending = entries.filter(function(e){ return e.statut === 'en_attente'; }).length;
  var approved = entries.filter(function(e){ return e.statut === 'approuvee'; }).length;
  var rejected = entries.filter(function(e){ return e.statut === 'refusee'; }).length;

  var html = '<div class="sr-stats">' +
    '<div class="sr-stat"><div class="sr-stat-val">'+entries.length+'</div><div class="sr-stat-lbl">Total</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val" style="color:#856404">'+pending+'</div><div class="sr-stat-lbl">En attente</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val" style="color:#155724">'+approved+'</div><div class="sr-stat-lbl">Approuvées</div></div>' +
    '<div class="sr-stat"><div class="sr-stat-val" style="color:#721c24">'+rejected+'</div><div class="sr-stat-lbl">Refusées</div></div>' +
    '</div>';

  if (entries.length === 0) {
    html += '<div class="sr-empty"><p>📭 Aucune demande de suppression RGPD.</p><p style="font-size:12px;margin-top:8px">Les demandes arrivent via le profil client (bouton "Supprimer mon compte").</p></div>';
    _srSet(html);
    return;
  }

  html += '<div class="sr-actions"><button class="sr-btn" onclick="srExportRgpdCsv()">📥 Exporter CSV</button><button class="sr-btn" onclick="srOpenTab(\'rgpd\')">🔄 Rafraîchir</button></div>';
  html += '<table class="sr-table"><thead><tr><th>Demande</th><th>Utilisateur</th><th>Motif</th><th>Statut</th><th>Actions</th></tr></thead><tbody>';
  entries.forEach(function(e){
    html += '<tr>' +
      '<td style="white-space:nowrap">' + new Date(e.createdAt).toLocaleString('fr-FR') + '</td>' +
      '<td><div><strong>' + _srEsc(e.nom || e.uid || '-') + '</strong></div><div style="font-size:11px;color:#666">' + _srEsc(e.email || '') + '</div></td>' +
      '<td style="font-size:12px;max-width:300px">' + _srEsc(e.motif || '-') + '</td>' +
      '<td>' + _srStatutBadge(e.statut) + '</td>' +
      '<td>';
    if (e.statut === 'en_attente') {
      html += '<button class="sr-btn sr-btn-success" onclick="srApproveRgpd(\'' + e._id + '\')">✅ Approuver</button> ' +
              '<button class="sr-btn sr-btn-danger" onclick="srRejectRgpd(\'' + e._id + '\')">❌ Refuser</button>';
    } else {
      html += '<div style="font-size:11px;color:#666">Par ' + _srEsc(e.traitePar || '-') + '<br>Le ' + (e.traiteAt ? new Date(e.traiteAt).toLocaleDateString('fr-FR') : '-') + '</div>';
      if (e.motifRefus) html += '<div style="font-size:11px;color:#721c24;margin-top:4px">' + _srEsc(e.motifRefus) + '</div>';
    }
    html += '</td></tr>';
  });
  html += '</tbody></table>';

  _srSet(html);
}

async function srApproveRgpd(id) {
  var req = SR.rgpdData.find(function(r){ return r._id === id; });
  if (!req) return;
  if (!confirm('⚠️ APPROUVER la suppression RGPD ?\n\nUtilisateur : ' + (req.nom||req.uid) + '\nEmail : ' + (req.email||'-') + '\n\nCette action va :\n• Anonymiser ses données dans les courses passées\n• Supprimer son compte client_accounts\n• Marquer la demande comme approuvée\n\nOpération IRRÉVERSIBLE. Continuer ?')) return;

  try {
    // 1. Anonymise les courses du client
    var courses = await fbGet('courses');
    var coursesCibles = courses.filter(function(c){ return c.createdByUid === req.uid; });
    for (var i = 0; i < coursesCibles.length; i++) {
      await fbUpdate('courses', coursesCibles[i]._id, {
        client: '[Supprimé RGPD]',
        nom: '[Anonyme]',
        tel: '',
        email: '',
        adresseDepart: '[Supprimé]',
        adresseArrivee: '[Supprimé]'
      });
    }

    // 2. Supprime les comptes client
    var accounts = await fbGet('client_accounts');
    var accountsCibles = accounts.filter(function(a){ return a.uid === req.uid; });
    for (var j = 0; j < accountsCibles.length; j++) {
      await fbDelete('client_accounts', accountsCibles[j]._id);
    }

    // 3. Met à jour la demande
    await fbUpdate('rgpd_suppression_requests', id, {
      statut: 'approuvee',
      traitePar: SESSION.nom || SESSION.email || SESSION.uid,
      traiteAt: new Date().toISOString(),
      coursesAnonymisees: coursesCibles.length,
      comptesSupprimes: accountsCibles.length
    });

    alert('✅ Suppression RGPD effectuée.\n\n• ' + coursesCibles.length + ' course(s) anonymisée(s)\n• ' + accountsCibles.length + ' compte(s) supprimé(s)\n\nPense à envoyer un email de confirmation au client.');
    srOpenTab('rgpd');
  } catch (e) {
    alert('❌ Erreur : ' + e.message);
  }
}

async function srRejectRgpd(id) {
  var motif = prompt('Motif du refus (obligatoire, sera communiqué au client) :');
  if (!motif || motif.trim().length < 5) { alert('Motif trop court. Refus annulé.'); return; }
  try {
    await fbUpdate('rgpd_suppression_requests', id, {
      statut: 'refusee',
      motifRefus: motif.trim(),
      traitePar: SESSION.nom || SESSION.email || SESSION.uid,
      traiteAt: new Date().toISOString()
    });
    alert('✅ Demande marquée comme refusée.');
    srOpenTab('rgpd');
  } catch (e) {
    alert('❌ Erreur : ' + e.message);
  }
}

function srExportRgpdCsv() {
  var rows = [['Date demande', 'UID', 'Nom', 'Email', 'Motif', 'Statut', 'Traité par', 'Date traitement', 'Motif refus']];
  SR.rgpdData.forEach(function(e){
    rows.push([e.createdAt||'', e.uid||'', e.nom||'', e.email||'', e.motif||'', e.statut||'', e.traitePar||'', e.traiteAt||'', e.motifRefus||'']);
  });
  _srDownloadCsv(rows, 'rgpd-demandes-' + new Date().toISOString().slice(0,10) + '.csv');
}

function _srDownloadCsv(rows, filename) {
  var csv = rows.map(function(r){
    return r.map(function(cell){
      var s = csvSur(cell);
      if (s.indexOf(',') >= 0 || s.indexOf('"') >= 0 || s.indexOf('\n') >= 0) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }).join(',');
  }).join('\n');
  if (gEstNatif()) { gExporterFichier(filename, '﻿' + csv, 'text/csv'); return; }
  var blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// Helper global pour logger un accès sensible depuis n'importe où dans ton code
async function logAuditAccess(opts) {
  opts = opts || {};
  if (!SESSION) return;
  try {
    await fbPush('audit_access', {
      uid: SESSION.uid || 'unknown',
      userName: SESSION.nom || SESSION.email || '',
      action: String(opts.action || '').slice(0, 100),
      target: String(opts.target || '').slice(0, 200),
      details: String(opts.details || '').slice(0, 500),
      timestamp: new Date().toISOString()
    });
  } catch (e) { console.warn('audit log failed:', e.message); }
}

// Note: pas de ré-ouverture automatique au load — ça causait un conflit avec le router existant

// PATCH DÉFINITIF : wrap gp() pour toujours nettoyer les inline styles.display
// (héritage d'anciennes versions qui mettaient style.display='none' partout et
// bloquaient la navigation après avoir ouvert la page Sécurité & RGPD)
(function(){
  if (typeof window.gp === 'function' && !window.gp._srCleanPatched) {
    var _origGp = window.gp;
    window.gp = function(name, btn){
      // Nettoie tous les inline style.display sur les pages
      try {
        document.querySelectorAll('.page, [id^="page-"]').forEach(function(s){
          if (s.style && s.style.display) s.style.removeProperty('display');
        });
      } catch(e){}
      return _origGp.apply(this, arguments);
    };
    window.gp._srCleanPatched = true;
  }
})();

// ═══════════════════════════════════════════════════════════════════════════
//  RGPD — CONSERVATION DES TRAJETS GPS : 90 JOURS, PUIS ANONYMISATION
//  (registre des traitements, fiche n°4). Au-delà de 90 jours, le tracé
//  détaillé d'une journée est supprimé ; seule la distance totale du mois par
//  chauffeur est gardée (/gps_stats/{chauffeur}/{AAAAMM} = { km, jours }).
//  Lancé automatiquement par l'app ADMIN, au plus une fois par 24 h, en
//  arrière-plan, par lots (pour ne pas ralentir l'app).
// ═══════════════════════════════════════════════════════════════════════════
const GPS_JOURS_CONSERVES = 90;
const GPS_PURGE_LOT = 120;                 // journées traitées au maximum par passage
async function gpsPurgeRgpd(force) {
  if (!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin')) return null;
  const CLE = 'mobilea_gps_purge_at';
  try { if (!force && Date.now() - (parseInt(localStorage.getItem(CLE)) || 0) < 24 * 3600 * 1000) return null; } catch(e) {}
  if (window._gpsPurgeEnCours) return null; window._gpsPurgeEnCours = true;
  const bilan = { jours: 0, chauffeurs: 0, km: 0, erreurs: 0, reste: false, statsRefusees: false };
  try {
    const tok = await getAuthToken(); if (!tok) return null;
    const url = function(p, extra){ return FB_URL + '/' + p + '.json' + authParam(tok) + (extra || ''); };
    const lim = new Date(); lim.setDate(lim.getDate() - GPS_JOURS_CONSERVES);
    const p2 = function(n){ return String(n).padStart(2, '0'); };
    const limite = '' + lim.getFullYear() + p2(lim.getMonth() + 1) + p2(lim.getDate());   // AAAAMMJJ
    // Liste des chauffeurs ayant un historique (lecture « shallow » : clés seulement)
    const r0 = await fetch(url('gps_trails', '&shallow=true'));
    if (!r0.ok) return null;
    const chs = Object.keys((await r0.json()) || {});
    let budget = GPS_PURGE_LOT;
    for (const chId of chs) {
      if (budget <= 0) { bilan.reste = true; break; }
      const r1 = await fetch(url('gps_trails/' + encodeURIComponent(chId), '&shallow=true'));
      if (!r1.ok) { bilan.erreurs++; continue; }
      const vieux = Object.keys((await r1.json()) || {}).filter(function(j){ return /^\d{8}$/.test(j) && j < limite; }).sort();
      if (!vieux.length) continue;
      bilan.chauffeurs++;
      const parMois = {};
      const aSupprimer = [];
      for (const j of vieux) {
        if (budget <= 0) { bilan.reste = true; break; }
        budget--;
        let km = 0;
        try {
          const r2 = await fetch(url('gps_trails/' + encodeURIComponent(chId) + '/' + j));
          const data = r2.ok ? await r2.json() : null;
          const pts = htNettoyer(data, j.slice(0,4) + '-' + j.slice(4,6) + '-' + j.slice(6,8));
          for (let k = 1; k < pts.length; k++) if (!htTrou(pts[k-1], pts[k])) km += distanceKm(pts[k-1].lat, pts[k-1].lng, pts[k].lat, pts[k].lng);
        } catch(e) {}
        const m = j.slice(0, 6);
        parMois[m] = parMois[m] || { km: 0, jours: 0 };
        parMois[m].km += km; parMois[m].jours++;
        aSupprimer.push(j);
      }
      // 1) D'abord la statistique anonymisée (cumulée au mois) …
      let statsOk = true;
      for (const m of Object.keys(parMois)) {
        try {
          const r3 = await fetch(url('gps_stats/' + encodeURIComponent(chId) + '/' + m));
          const ex = r3.ok ? (await r3.json()) || {} : null;
          if (ex === null) { statsOk = false; break; }
          const nv = { km: Math.round(((parseFloat(ex.km) || 0) + parMois[m].km) * 10) / 10, jours: (parseInt(ex.jours) || 0) + parMois[m].jours, majAt: new Date().toISOString() };
          const w = await fetch(url('gps_stats/' + encodeURIComponent(chId) + '/' + m), { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(nv) });
          if (!w.ok) { statsOk = false; break; }
          bilan.km += parMois[m].km;
        } catch(e) { statsOk = false; break; }
      }
      // … puis seulement ensuite la suppression du tracé détaillé.
      if (!statsOk) { bilan.statsRefusees = true; bilan.erreurs++; continue; }
      for (const j of aSupprimer) {
        try {
          const d = await fetch(url('gps_trails/' + encodeURIComponent(chId) + '/' + j), { method:'DELETE' });
          if (d.ok) bilan.jours++; else bilan.erreurs++;
        } catch(e) { bilan.erreurs++; }
      }
    }
    if (!bilan.statsRefusees) { try { localStorage.setItem(CLE, String(Date.now())); } catch(e) {} }
    if (bilan.jours) { try { await addLog('🔒 RGPD — trajets GPS de plus de ' + GPS_JOURS_CONSERVES + ' jours supprimés : ' + bilan.jours + ' journée(s), ' + bilan.chauffeurs + ' chauffeur(s) (distance conservée de façon anonymisée)'); } catch(e) {} }
    if (bilan.statsRefusees) { try { showToast('⚠️ Purge RGPD GPS en attente : publiez les règles Firebase (nœud « gps_stats »)', true); } catch(e) {} }
    // Lot incomplet : on continue au prochain passage (dans 10 min)
    if (bilan.reste && !bilan.statsRefusees) { try { localStorage.removeItem(CLE); } catch(e) {} setTimeout(function(){ gpsPurgeRgpd(); }, 10 * 60 * 1000); }
    return bilan;
  } catch(e) { return bilan; }
  finally { window._gpsPurgeEnCours = false; }
}
window.gpsPurgeRgpd = gpsPurgeRgpd;
// Démarrage : 30 s après l'ouverture de l'app admin (sans ralentir le démarrage)
setTimeout(function gpsPurgeDemarrer(){
  try {
    if (typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin') { gpsPurgeRgpd(); return; }
  } catch(e) {}
  setTimeout(gpsPurgeDemarrer, 60000);
}, 30000);

// ── c49 (21/12/2026) : boutons RGPD de la page Paramètres ─────────────────────
// « Télécharger mes données » et « Supprimer mon compte » appelaient des fonctions qui n'existaient pas
// (rien ne se passait, erreur « rgpdExportMesDonnees is not defined »).
window.rgpdExportMesDonnees = async function() {
  try {
    var s = (typeof SESSION !== 'undefined' && SESSION) || {};
    var profil = {};
    ['role','name','email','societe','socNom','chauffeurId','clientUser','isPartenaire','gerant'].forEach(function(k){ if (s[k] !== undefined && s[k] !== null && typeof s[k] !== 'object') profil[k] = s[k]; });
    var uid = s.uid || '';
    var mesCourses = [];
    if (s.role === 'chauffeur' || s.role === 'client') {
      mesCourses = (D.courses || []).filter(function(c){
        if (!c) return false;
        if (s.role === 'chauffeur') return (s.chauffeurId && c.chauffeurId === s.chauffeurId) || (s.name && c.chauffeur === s.name);
        return (uid && c.createdByUid === uid) || (s.clientUser && c.clientUser === s.clientUser) || (s.gcle && c.gClient === s.gcle) || (s.isPartenaire && s.societe && c.client === s.societe);
      }).map(function(c){ var o = {}; ['_id','ref','datetime','depart','lieu','arrivee','statut','client','passager','pax','vehicule','prix','chauffeur','createdAt'].forEach(function(k){ if (c[k] !== undefined) o[k] = c[k]; }); return o; });
    }
    var maFiche = null;
    if (s.role === 'chauffeur' && s.chauffeurId) {
      var f = (D.chauffeurs || []).find(function(x){ return x._id === s.chauffeurId; });
      if (f) { maFiche = {}; ['prenom','nom','tel','email','soc_nom','vehicule','immat','langues'].forEach(function(k){ if (f[k] !== undefined) maFiche[k] = f[k]; }); }
    }
    var mesMessages = (D.messages || []).filter(function(m){ return m && m.from && (m.from === uid || m.from === s.name); })
      .map(function(m){ return { at: m.at, conversation: m.conv, texte: m.text }; });
    var donnees = { exporteLe: new Date().toISOString(), application: 'MOBILEA', profil: profil, fiche: maFiche, transferts: mesCourses, messagesEnvoyes: mesMessages };
    var nom = 'mes-donnees-mobilea-' + new Date().toISOString().slice(0,10) + '.json';
    var txt = JSON.stringify(donnees, null, 2);
    if (typeof gEstNatif === 'function' && gEstNatif() && typeof gExporterFichier === 'function') { await gExporterFichier(nom, txt, 'application/json'); return; }
    var url = URL.createObjectURL(new Blob([txt], { type: 'application/json;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ try { URL.revokeObjectURL(url); } catch(e){} }, 5000);
    showToast('✓ Vos données ont été téléchargées');
  } catch(e) { showToast('Téléchargement impossible : ' + ((e && e.message) || e), true); }
};
window.rgpdDemandeSuppressionCompte = async function() {
  var s = (typeof SESSION !== 'undefined' && SESSION) || {};
  // Client : parcours complet déjà existant (vraie suppression pour Black Limousine et les particuliers).
  if (s.role === 'client' && typeof window.clOuvrirSuppressionCompte === 'function') { window.clOuvrirSuppressionCompte(); return; }
  if (!confirm('Demander la suppression de votre compte MOBILEA ?\n\nL\'équipe traitera votre demande et vous confirmera la suppression par e-mail.')) return;
  var uid = ''; try { uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || ''; } catch(e) {}
  if (!uid) { showToast('Session expirée : reconnectez-vous puis réessayez.', true); return; }
  try {
    var cle = await fbPush('rgpd_suppression_requests', { uid: uid, statut: 'en_attente', createdAt: new Date().toISOString(), nom: String(s.name || '').slice(0, 200), email: String(s.email || '').slice(0, 200), role: String(s.role || '').slice(0, 30), motif: 'Demande depuis Paramètres' });
    if (!cle) throw new Error('refus du serveur');
    try { await sendPushNotification('🗑️ Demande de suppression de compte', (s.name || 'Un utilisateur') + ' demande la suppression de son compte', null, null, { key: 'role', value: 'staff' }); } catch(e) {}
    showToast('✓ Demande envoyée — l\'équipe vous confirmera la suppression par e-mail');
  } catch(e) { showToast('Demande non envoyée — réessayez ou écrivez au Support', true); }
};
