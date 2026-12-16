// MOBILEA — module « Facturation, documents imprimables, rapports, planning » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 12284 à 12495 de app.js (version du 14/12/2026, 14 modules) ───
// ── FACTURATION ──
// ══════════════════════════════════════════
// FACTURATION MENSUELLE PAR CLIENT
// ══════════════════════════════════════════
function populateInvoiceSelects() {
  const clSel = document.getElementById('inv-client');
  if(!clSel) return;

  // Clients (liste unique depuis les courses + clients enregistrés)
  const clientNames = new Set();
  D.clients.forEach(c => clientNames.add(c.commercial || c.nom));
  D.courses.forEach(c => { if(c.client) clientNames.add(c.client); });
  const sorted = [...clientNames].filter(Boolean).sort();
  const currentVal = clSel.value;
  clSel.innerHTML = '<option value="">— Choisir un client —</option>' +
    sorted.map(n => `<option value="${E(n)}">${E(n)}</option>`).join('');
  if(currentVal) clSel.value = currentVal;

  // Par défaut : dates du mois en cours si non déjà remplies
  const ds = document.getElementById('inv-date-start');
  const de = document.getElementById('inv-date-end');
  if(ds && !ds.value) { setInvoiceRange('month'); }
}

// Boutons de période rapide (semaine, mois...)
window.setInvoiceRange = function(type) {
  const ds = document.getElementById('inv-date-start');
  const de = document.getElementById('inv-date-end');
  if(!ds || !de) return;
  const now = new Date();
  const iso = d => d.toISOString().slice(0,10);
  let start, end;
  if(type==='week') {
    const day = (now.getDay()+6)%7; // lundi = 0
    start = new Date(now); start.setDate(now.getDate()-day);
    end = new Date(start); end.setDate(start.getDate()+6);
  } else if(type==='lastweek') {
    const day = (now.getDay()+6)%7;
    end = new Date(now); end.setDate(now.getDate()-day-1);
    start = new Date(end); start.setDate(end.getDate()-6);
  } else if(type==='month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth()+1, 0);
  } else if(type==='lastmonth') {
    start = new Date(now.getFullYear(), now.getMonth()-1, 1);
    end = new Date(now.getFullYear(), now.getMonth(), 0);
  }
  if(start && end) { ds.value = iso(start); de.value = iso(end); }
};

function getInvoiceCourses(clientName, dateStart, dateEnd, opts) {
  // Filtre les courses facturables d'un client entre deux dates (incluses).
  // Par défaut : UNIQUEMENT les courses "terminee" et "noshow" non encore
  // facturées. Si opts.includeAlreadyBilled = true, on inclut aussi
  // "facturee" et "payee" (utile pour réimprimer une ancienne facture).
  opts = opts || {};
  const startTs = dateStart ? new Date(dateStart+'T00:00:00').getTime() : 0;
  const endTs = dateEnd ? new Date(dateEnd+'T23:59:59').getTime() : Infinity;
  const statutsOK = opts.includeAlreadyBilled
    ? ['terminee','facturee','payee','noshow']
    : ['terminee','noshow'];
  return D.courses.filter(c => {
    if(c.client !== clientName) return false;
    if(!statutsOK.includes(c.statut)) return false;
    if(!c.datetime) return false;
    const t = new Date(c.datetime).getTime();
    return t >= startTs && t <= endTs;
  }).sort((a,b)=>new Date(a.datetime)-new Date(b.datetime));
}

// Compte les courses DÉJÀ facturées (facturee/payee) d'un client sur une période.
// Sert à alerter l'utilisateur quand il essaie de refacturer une période.
function countAlreadyBilledInPeriod(clientName, dateStart, dateEnd) {
  const startTs = dateStart ? new Date(dateStart+'T00:00:00').getTime() : 0;
  const endTs = dateEnd ? new Date(dateEnd+'T23:59:59').getTime() : Infinity;
  const dejaFact = D.courses.filter(c => {
    if(c.client !== clientName) return false;
    if(!['facturee','payee'].includes(c.statut)) return false;
    if(!c.datetime) return false;
    const t = new Date(c.datetime).getTime();
    return t >= startTs && t <= endTs;
  });
  // Grouper par numéro de facture pour afficher les différentes factures
  const parFacture = {};
  dejaFact.forEach(c => {
    const ref = c.factureRef || '(sans référence)';
    parFacture[ref] = (parFacture[ref]||0) + 1;
  });
  return { total: dejaFact.length, parFacture };
}

function buildInvoiceData() {
  const clientName = document.getElementById('inv-client').value;
  const dateStart = document.getElementById('inv-date-start').value;
  const dateEnd = document.getElementById('inv-date-end').value;
  if(!clientName) { showToast('Choisir un client', true); return null; }
  if(!dateStart || !dateEnd) { showToast('Choisir la période (date début et date fin)', true); return null; }
  if(dateStart > dateEnd) { showToast('La date de début doit être avant la date de fin', true); return null; }

  // ★ Courses NON ENCORE facturées (statut terminee/noshow) sur la période
  const courses = getInvoiceCourses(clientName, dateStart, dateEnd);

  // Vérifier s'il existe déjà des courses facturées sur ce créneau
  const deja = countAlreadyBilledInPeriod(clientName, dateStart, dateEnd);

  if(!courses.length) {
    // Aucune course à facturer — soit vraiment rien, soit tout est déjà facturé
    if(deja.total > 0) {
      const refs = Object.keys(deja.parFacture).map(ref => `• ${ref} (${deja.parFacture[ref]} course${deja.parFacture[ref]>1?'s':''})`).join('\n');
      alert(`⚠️ Aucune nouvelle course à facturer sur cette période.\n\n`
        + `${deja.total} course(s) sont déjà facturée(s) :\n${refs}\n\n`
        + `Pour réimprimer une ancienne facture, utilisez le menu "Factures" dans l'historique.`);
    } else {
      showToast('Aucune course terminée sur cette période', true);
    }
    return null;
  }

  // Avertir si certaines courses ont déjà été facturées (on les exclut automatiquement)
  if(deja.total > 0) {
    const refs = Object.keys(deja.parFacture).join(', ');
    showToast(`ℹ️ ${deja.total} course(s) déjà facturée(s) ignorée(s) — facture(s) : ${refs}`);
  }

  const clientObj = D.clients.find(c => (c.commercial===clientName) || (c.nom===clientName));
  const fmtD = d => { const p=d.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; };
  const periodeLabel = `du ${fmtD(dateStart)} au ${fmtD(dateEnd)}`;

  let totalTTC = 0;
  const lines = courses.map(c => {
    let ttc = parseFloat(c.prix) || 0;
    const w = calcWaitFees(c);
    const waitFee = w ? w.clientFee : 0;
    ttc += waitFee;
    totalTTC += ttc;
    const htv = ht(ttc);
    return {
      date: fdt(c.datetime),
      trajet: `${E(c.depart||c.lieu||'—')} → ${E(c.arrivee||c.duree||'—')}`,
      chauffeur: c.chauffeur||'—',
      ref: c.ref||'',
      waitFee,
      waitMin: w ? w.waitMin : 0,
      co2: (function(){ try { const r = co2Course(c); return r && r.kg != null ? r : null; } catch(e){ return null; } })(),
      ht: htv,
      tva: ttc-htv,
      ttc
    };
  });
  const totalHT = ht(totalTTC);
  const totalTVA = totalTTC - totalHT;
  const numFacture = `BL-${dateStart.replace(/-/g,'')}-${(clientName.replace(/[^A-Z0-9]/gi,'').slice(0,4)||'CLI').toUpperCase()}`;
  const _co2L = lines.filter(l => l.co2);
  const co2Total = { kg: _co2L.reduce((a,l)=>a+l.co2.kg,0), km: _co2L.reduce((a,l)=>a+l.co2.km,0), n: _co2L.length, total: lines.length };

  return { clientName, clientObj, dateStart, dateEnd, periodeLabel, moisLabel:periodeLabel, courses, lines, totalHT, totalTVA, totalTTC, numFacture, co2Total };
}

window.previewInvoice = function() {
  const inv = buildInvoiceData();
  if(!inv) return;
  const box = document.getElementById('inv-preview');
  box.innerHTML = `
    <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:20px;color:#111">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #c9a84c;padding-bottom:14px;margin-bottom:14px">
        <div>
          <div style="font-size:20px;font-weight:900;color:#c9a84c;letter-spacing:1px">MOBILEA</div>
          <div style="font-size:11px;color:#666">by MOBILEA • SIREN 514 879 030</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:16px;font-weight:700">FACTURE</div>
          <div style="font-size:12px;color:#666">${E(inv.numFacture)}</div>
          <div style="font-size:11px;color:#888">${inv.moisLabel}</div>
        </div>
      </div>
      <div style="background:#f8f7f4;border-radius:8px;padding:12px;margin-bottom:14px;border-left:4px solid #c9a84c">
        <div style="font-size:10px;color:#888;text-transform:uppercase;font-weight:700;margin-bottom:4px">Facturé à</div>
        <div style="font-size:14px;font-weight:700">${inv.clientObj?.nom||inv.clientName}</div>
        ${inv.clientObj?.adresse?`<div style="font-size:11px;color:#666">${inv.clientObj.adresse}, ${inv.clientObj.cp||''} ${inv.clientObj.ville||''}</div>`:''}
        ${inv.clientObj?.siret?`<div style="font-size:11px;color:#888">SIRET : ${inv.clientObj.siret}</div>`:''}
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:11px">
        <thead><tr style="background:#1a1a1a;color:#fff">
          <th style="padding:7px;text-align:left">Date</th>
          <th style="padding:7px;text-align:left">Trajet</th>
          <th style="padding:7px;text-align:left">Chauffeur</th>
          <th style="padding:7px;text-align:right">HT</th>
          <th style="padding:7px;text-align:right">TTC</th>
        </tr></thead>
        <tbody>
          ${inv.lines.map((l,i)=>`<tr style="border-bottom:1px solid #eee;background:${i%2?'#faf9f7':'#fff'}">
            <td style="padding:6px">${l.date}</td>
            <td style="padding:6px">${E(l.trajet)}</td>
            <td style="padding:6px">${E(l.chauffeur)}</td>
            <td style="padding:6px;text-align:right">${l.ht.toFixed(2)}€</td>
            <td style="padding:6px;text-align:right;font-weight:600">${l.ttc.toFixed(2)}€</td>
          </tr>`).join('')}
        </tbody>
      </table>
      <div style="margin-top:14px;display:flex;justify-content:flex-end">
        <div style="width:240px">
          <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px"><span>Total HT</span><span>${inv.totalHT.toFixed(2)}€</span></div>
          <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;color:#666"><span>TVA 10%</span><span>${inv.totalTVA.toFixed(2)}€</span></div>
          <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #c9a84c;font-size:15px;font-weight:800;color:#c9a84c"><span>Total TTC</span><span>${inv.totalTTC.toFixed(2)}€</span></div>
        </div>
      </div>
      ${inv.co2Total && inv.co2Total.n ? `<div style="font-size:12px;color:#16a34a;margin-top:10px;text-align:center">🌱 Impact carbone : <b>${co2Fmt(inv.co2Total.kg)} CO₂e</b> · ${Math.round(inv.co2Total.km).toLocaleString('fr-FR')} km client à bord${inv.co2Total.n < inv.co2Total.total ? ` (${inv.co2Total.n}/${inv.co2Total.total} transferts calculés)` : ''}</div>` : ''}
      <div style="font-size:13px;color:#666;margin-top:12px;text-align:center">${inv.courses.length} course(s) • ${inv.moisLabel}</div>
    </div>`;
  box.scrollIntoView({behavior:'smooth', block:'nearest'});
};

// ─── bloc d'origine : lignes 12496 à 12667 de app.js (version du 14/12/2026, 14 modules) ───
// ── Affichage de documents imprimables DANS l'app (window.open ne marche pas
// dans l'app mobile MOBILEA, qui n'a pas de navigateur pour ouvrir un onglet) ──
window.openPrintableDoc = function(html) {
  const existing = document.getElementById('printable-doc-overlay');
  if(existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'printable-doc-overlay';
  // z-index très élevé : doit passer AU-DESSUS de la course plein écran
  // (coursefull-overlay = 9999998), sinon le bon de commande s'ouvre dessous
  // et on ne le voit pas tant qu'on n'a pas quitté la course.
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#525659;display:flex;flex-direction:column';

  const bar = document.createElement('div');
  bar.style.cssText = 'flex-shrink:0;background:#1a1a1a;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top));display:flex;justify-content:flex-end;gap:10px;box-shadow:0 2px 8px rgba(0,0,0,0.3)';
  bar.innerHTML = '<button id="printable-doc-print" style="background:#b8860b;border:none;border-radius:8px;padding:10px 16px;color:#fff;font-weight:700;font-size:13px;cursor:pointer">🖨️ Imprimer / PDF</button>'
    + '<button id="printable-doc-close" style="background:#444;border:none;border-radius:8px;padding:10px 16px;color:#fff;font-weight:700;font-size:13px;cursor:pointer">✕ Fermer</button>';

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'flex:1;border:none;width:100%;background:#fff';

  overlay.appendChild(bar);
  overlay.appendChild(iframe);
  document.body.appendChild(overlay);
  iframe.srcdoc = html;

  document.getElementById('printable-doc-close').onclick = function() { overlay.remove(); };
  document.getElementById('printable-doc-print').onclick = async function() {
    const estNatif = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

    // ── APP NATIVE (iPhone) : window.open et iframe.print sont bloqués. ──
    // On génère un fichier et on ouvre le PARTAGE natif iOS, qui propose
    // « Imprimer », « Enregistrer dans Fichiers », « Envoyer », etc.
    if (estNatif) {
      // 1) Partage natif via le plugin Capacitor Share s'il est présent.
      try {
        var Share = (window.Capacitor.Plugins && window.Capacitor.Plugins.Share) || null;
        var Fs = (window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) || null;
        if (Share && Fs) {
          // Écrire le HTML en fichier temporaire, puis le partager.
          var nomFichier = 'mobilea-doc-' + Date.now() + '.html';
          var w = await Fs.writeFile({ path: nomFichier, data: html, directory: 'CACHE', encoding: 'utf8' });
          await Share.share({ title: 'Document MOBILEA', url: w.uri, dialogTitle: 'Imprimer ou enregistrer' });
          return;
        }
      } catch(e) {}
      // 2) Repli : Web Share API (dispo dans les WebView iOS récentes).
      try {
        if (navigator.share) {
          var blob = new Blob([html], { type: 'text/html' });
          var file = new File([blob], 'document-mobilea.html', { type: 'text/html' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'Document MOBILEA' });
            return;
          }
          await navigator.share({ title: 'Document MOBILEA', text: 'Document MOBILEA' });
          return;
        }
      } catch(e) {}
      // 3) Dernier repli : tenter l'impression de l'iframe.
      try { iframe.contentWindow.focus(); iframe.contentWindow.print(); return; }
      catch(e){ if(typeof showToast==='function') showToast('Utilisez le bouton Partager de votre iPhone pour imprimer', true); return; }
    }

    // ── WEB (ordinateur / navigateur) : méthode classique. ──
    let printed = false;
    try {
      const win = window.open('', '_blank');
      if(win && win.document) {
        win.document.open();
        win.document.write(html);
        win.document.close();
        printed = true;
        setTimeout(function(){ try { win.focus(); win.print(); } catch(e){} }, 500);
      }
    } catch(e) {}
    if(!printed) {
      try {
        iframe.contentWindow.focus();
        setTimeout(function(){
          try { iframe.contentWindow.print(); }
          catch(e3) { if(typeof showToast==='function') showToast('Pour imprimer : appuyez sur Partager puis « Imprimer »', true); }
        }, 300);
      } catch(e2) {
        if(typeof showToast==='function') showToast('Pour imprimer : appuyez sur Partager puis « Imprimer »', true);
      }
    }
  };
};

window.generateInvoicePDF = function() {
  const inv = buildInvoiceData();
  if(!inv) return;
  const cl = inv.clientObj;
  openPrintableDoc(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${E(inv.numFacture)}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Helvetica Neue',Arial,sans-serif;padding:40px;max-width:760px;margin:auto;color:#111;font-size:13px;line-height:1.6}
    .header{display:flex;justify-content:space-between;margin-bottom:28px;padding-bottom:18px;border-bottom:3px solid #c9a84c}
    .co{font-size:24px;font-weight:900;color:#c9a84c;letter-spacing:2px}
    .cb{font-size:10px;color:#666;text-transform:uppercase;letter-spacing:1px;margin-top:2px}
    .ca{font-size:11px;color:#555;margin-top:8px;line-height:1.5}
    .fi{text-align:right}.fn{font-size:20px;font-weight:700;margin-bottom:4px}.fd{font-size:12px;color:#555}
    .billto{background:#f8f7f4;border-radius:6px;padding:14px 18px;margin-bottom:22px;border-left:4px solid #c9a84c}
    .st{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#888;margin-bottom:6px}
    table{width:100%;border-collapse:collapse;margin-bottom:18px}
    th{background:#1a1a1a;color:#fff;padding:9px 11px;text-align:left;font-size:11px}
    td{padding:8px 11px;border-bottom:1px solid #eee;font-size:11px}
    tr:nth-child(even) td{background:#faf9f7}
    .tot{display:flex;justify-content:flex-end}
    .totbox{width:280px}
    .totline{display:flex;justify-content:space-between;padding:6px 0;font-size:13px}
    .totfinal{display:flex;justify-content:space-between;padding:10px 0;border-top:2px solid #c9a84c;font-size:17px;font-weight:800;color:#c9a84c}
    .foot{margin-top:36px;padding-top:16px;border-top:1px solid #ddd;font-size:10px;color:#888;line-height:1.6}
    @media print{body{padding:20px}}
  </style></head><body>
    <div class="header">
      <div>
        <div class="co">MOBILEA</div>
        <div class="cb">by MOBILEA</div>
        <div class="ca">MOBILEA SARL<br>Bailly-Romainvilliers 77700<br>SIREN : 514 879 030<br>mobilea.com</div>
      </div>
      <div class="fi">
        <div class="fn">FACTURE</div>
        <div class="fd">N° ${E(inv.numFacture)}</div>
        <div class="fd">Date : ${new Date().toLocaleDateString('fr-FR')}</div>
        <div class="fd">Période : ${inv.moisLabel}</div>
      </div>
    </div>
    <div class="billto">
      <div class="st">Facturé à</div>
      <div style="font-size:15px;font-weight:700">${cl?.nom||inv.clientName}</div>
      ${cl?.adresse?`<div>${E(cl.adresse)}</div>`:''}
      ${(cl?.cp||cl?.ville)?`<div>${cl?.cp||''} ${cl?.ville||''}</div>`:''}
      ${cl?.siret?`<div style="color:#888;font-size:11px;margin-top:3px">SIRET : ${E(cl.siret)}</div>`:''}
      ${cl?.tva?`<div style="color:#888;font-size:11px">TVA : ${E(cl.tva)}</div>`:''}
    </div>
    <table>
      <thead><tr>
        <th>Date</th><th>Trajet</th><th>Chauffeur</th><th>Réf.</th>
        <th style="text-align:right">HT</th><th style="text-align:right">TVA</th><th style="text-align:right">TTC</th>
      </tr></thead>
      <tbody>
        ${inv.lines.map(l=>`<tr>
          <td>${l.date}</td>
          <td>${E(l.trajet)}${l.waitFee>0?`<br><span style="font-size:9px;color:#d97706">+ Attente ${fmtWaitDuration(l.waitMin)} : ${l.waitFee}€</span>`:''}${l.co2?`<br><span style="font-size:9px;color:#16a34a">🌱 ${co2Fmt(l.co2.kg)} CO₂e · ${String(l.co2.km).replace('.',',')} km</span>`:''}</td>
          <td>${E(l.chauffeur)}</td>
          <td style="font-size:9px;color:#999">${E(l.ref)}</td>
          <td style="text-align:right">${l.ht.toFixed(2)}€</td>
          <td style="text-align:right;color:#888">${l.tva.toFixed(2)}€</td>
          <td style="text-align:right;font-weight:600">${l.ttc.toFixed(2)}€</td>
        </tr>`).join('')}
      </tbody>
    </table>
    <div class="tot"><div class="totbox">
      <div class="totline"><span>Total HT</span><span>${inv.totalHT.toFixed(2)}€</span></div>
      <div class="totline" style="color:#666"><span>TVA 10%</span><span>${inv.totalTVA.toFixed(2)}€</span></div>
      <div class="totfinal"><span>Total TTC</span><span>${inv.totalTTC.toFixed(2)}€</span></div>
    </div></div>
    ${inv.co2Total && inv.co2Total.n ? `<div style="margin-top:18px;padding:10px 14px;border-left:4px solid #16a34a;background:#f0fdf4;border-radius:4px;font-size:11px;color:#14532d">🌱 <b>Impact carbone de la période : ${co2Fmt(inv.co2Total.kg)} CO₂e</b> pour ${Math.round(inv.co2Total.km).toLocaleString('fr-FR')} km parcourus client à bord${inv.co2Total.n < inv.co2Total.total ? ` (${inv.co2Total.n} transferts sur ${inv.co2Total.total} calculés)` : ''}. Calcul : consommation réelle des véhicules × facteurs ADEME.</div>` : ''}
    <div class="foot">
      ${inv.courses.length} course(s) facturée(s) pour la période ${inv.moisLabel}.<br>
      MOBILEA SARL au capital social — SIREN 514 879 030 — Bailly-Romainvilliers 77700.<br>
      TVA sur les encaissements. Règlement à réception de facture. En cas de retard de paiement, des pénalités au taux légal seront appliquées (art. L441-10 du Code de commerce).
    </div>
  </body></html>`);

  // Après génération du PDF, proposer de "sceller" la facture pour éviter
  // qu'elle soit régénérée par erreur plus tard.
  setTimeout(() => _proposerMarquerFacturees(inv), 1500);
};

// ─── bloc d'origine : lignes 12842 à 13368 de app.js (version du 14/12/2026, 14 modules) ───
// ── RAPPORTS ──
// ── PERIODE DU RAPPORT ──────────────────────────────────────────────────────
// Renvoie les bornes AAAA-MM-JJ selon le choix du selecteur, ou null si
// "tout l'historique". Comparaison directe sur la partie date de c.datetime.
function bornesRapport() {
  const sel = document.getElementById('rap-periode')?.value || 'tout';
  const fmt = (d) => {
    const p = (n) => String(n).padStart(2,'0');
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  };
  const now = new Date();
  let d1 = null, d2 = null, libelle = 'Tout l\'historique';

  if (sel === 'mois') {
    d1 = fmt(new Date(now.getFullYear(), now.getMonth(), 1));
    d2 = fmt(new Date(now.getFullYear(), now.getMonth()+1, 0));
    libelle = 'Ce mois-ci';
  } else if (sel === 'mois-1') {
    d1 = fmt(new Date(now.getFullYear(), now.getMonth()-1, 1));
    d2 = fmt(new Date(now.getFullYear(), now.getMonth(), 0));
    libelle = 'Mois dernier';
  } else if (sel === 'trimestre') {
    d1 = fmt(new Date(now.getFullYear(), now.getMonth()-2, 1));
    d2 = fmt(new Date(now.getFullYear(), now.getMonth()+1, 0));
    libelle = '3 derniers mois';
  } else if (sel === 'annee') {
    d1 = fmt(new Date(now.getFullYear(), now.getMonth()-11, 1));
    d2 = fmt(new Date(now.getFullYear(), now.getMonth()+1, 0));
    libelle = '12 derniers mois';
  } else if (sel === 'perso') {
    d1 = document.getElementById('rap-d1')?.value || null;
    d2 = document.getElementById('rap-d2')?.value || null;
    libelle = 'Période personnalisée';
  }
  return { d1, d2, libelle };
}

// Statuts consideres comme du CA acquis.
// Le NO-SHOW est FACTURE au client : le chauffeur s'est deplace et a attendu,
// la prestation est due. Il compte donc dans le chiffre d'affaires, contrairement
// a une annulation prevenue a temps.
const STATUTS_CA = ['terminee','facturee','payee','noshow'];

// Montant reellement facture au client pour une course.
// Sur un no-show (ou une annulation tardive), le montant peut differer du prix
// de la course : si un frais d'annulation a ete saisi, c'est LUI qui est du.
// Sinon on facture le prix plein.
function prixFacture(c) {
  if(!c) return 0;
  if(c.statut === 'noshow' || c.statut === 'annulee') {
    const f = parseFloat(c.fraisAnnulation);
    if(!isNaN(f) && f > 0) return f;
    if(c.statut === 'annulee') return 0;   // annulation sans frais : rien du
  }
  return parseFloat(c.prix) || 0;
}

// Marge d'une course : champ "marge" s'il est renseigne, sinon prix client
// moins prix chauffeur. Renvoie null si le calcul n'est pas possible, pour
// distinguer "marge nulle" de "marge inconnue".
function margeCourse(c) {
  if (c.marge != null && c.marge !== '') {
    const m = parseFloat(c.marge);
    if (!isNaN(m)) return m;
  }
  // On part du montant REELLEMENT facture : sur un no-show au forfait, ce
  // n'est pas le prix de la course.
  const pc = prixFacture(c);
  const pch = parseFloat(c.prixChauffeur);
  if (!isNaN(pc) && !isNaN(pch)) return pc - pch;
  return null;
}

function renderRapports() {
  if(SESSION && SESSION.role === 'client') return; // page réservée au staff (calcul inutile côté client)
  // ── Filtrage par periode ────────────────────────────────────────────────
  const { d1, d2, libelle } = bornesRapport();
  // Inclure l'archive : un rapport sur une période passée doit compter les
  // courses archivées (déplacées hors de /courses après 30 j).
  ensureArchiveLoaded();
  const _archived = window._archiveCache || [];
  const _seen = new Set(D.courses.map(c=>c._id));
  const _source = D.courses.concat(_archived.filter(c=>!_seen.has(c._id)));
  const courses = _source.filter(c => {
    if (!d1 && !d2) return true;
    const j = (c.datetime||'').slice(0,10);
    if (!j) return false;
    if (d1 && j < d1) return false;
    if (d2 && j > d2) return false;
    return true;
  });

  const infoEl = document.getElementById('rap-periode-info');
  if (infoEl) {
    infoEl.textContent = libelle + ' · ' + courses.length + ' course' + (courses.length>1?'s':'');
    infoEl.className = (d1||d2) ? 'bdg bdg-gold' : 'bdg bdg-muted';
  }

  // ── Indicateurs principaux ──────────────────────────────────────────────
  const encaissees = courses.filter(c => STATUTS_CA.includes(c.statut));
  const total = encaissees.reduce((s,c) => s + prixFacture(c), 0);
  const tx = courses.length ? ((encaissees.length/courses.length)*100).toFixed(0)+'%' : '0%';

  // Marge : on ne cumule que les courses ou elle est calculable, et on indique
  // combien de courses ont servi au calcul (sinon le taux serait trompeur).
  let margeTotal = 0, caAvecMarge = 0, nbAvecMarge = 0;
  encaissees.forEach(c => {
    const m = margeCourse(c);
    if (m !== null) { margeTotal += m; caAvecMarge += prixFacture(c); nbAvecMarge++; }
  });
  const tauxMarge = caAvecMarge > 0 ? (margeTotal/caAvecMarge*100) : null;
  const panier = encaissees.length ? (total/encaissees.length) : 0;

  const e1=document.getElementById('rap-ca');const e2=document.getElementById('rap-tot');const e3=document.getElementById('rap-tx');
  if(e1)e1.textContent=total.toFixed(0)+'€';
  if(e2)e2.textContent=courses.length;
  if(e3)e3.textContent=tx;

  const eSub=document.getElementById('rap-ca-sub');
  if(eSub)eSub.textContent = encaissees.length + ' course' + (encaissees.length>1?'s':'') + ' honorée' + (encaissees.length>1?'s':'');
  const eM=document.getElementById('rap-marge');
  if(eM)eM.textContent = nbAvecMarge ? margeTotal.toFixed(0)+'€' : '—';
  const eMp=document.getElementById('rap-marge-pct');
  if(eMp)eMp.textContent = tauxMarge!==null
    ? tauxMarge.toFixed(1)+'% sur ' + nbAvecMarge + ' course' + (nbAvecMarge>1?'s':'')
    : 'prix chauffeur non renseigné';
  const eP=document.getElementById('rap-panier');
  if(eP)eP.textContent = panier ? 'panier moyen ' + panier.toFixed(0)+'€' : '';
  const eTs=document.getElementById('rap-tx-sub');
  if(eTs){
    const annul = courses.filter(c=>c.statut==='annulee').length;
    const nosh = courses.filter(c=>c.statut==='noshow').length;
    eTs.textContent = (annul||nosh) ? annul+' annulée'+(annul>1?'s':'')+' · '+nosh+' no-show' : '';
  }

  const dmap={};
  encaissees.filter(c=>c.chauffeur).forEach(c=>{if(!dmap[c.chauffeur])dmap[c.chauffeur]=0;dmap[c.chauffeur]+=prixFacture(c);});
  const top=Object.entries(dmap).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const rc=document.getElementById('rap-ch');
  if(rc){rc.innerHTML=top.length?top.map(([name,ca])=>`
    <div style="display:flex;align-items:center;gap:9px;margin-bottom:10px">
      <div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--orange));display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;font-family:'Inter',sans-serif;color:var(--black)">${name.slice(0,2).toUpperCase()}</div>
      <div style="flex:1"><div style="font-size:12px;font-weight:600">${E(name)}</div>
        <div class="prog"><div class="prog-fill" style="width:${top[0][1]?((ca/top[0][1])*100).toFixed(0):0}%;background:linear-gradient(90deg,var(--gold),var(--orange))"></div></div>
      </div>
      <div class="text-gold fw7 ff-syne" style="font-size:12px">${ca.toFixed(0)}€</div>
    </div>`).join(''):'<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';}
  setTimeout(drawBarChart, 100);

  // ── ANALYSE PAR SOCIETE ─────────────────────────────────────────────────
  // Croise trois sources : les courses (CA et remuneration), les fiches
  // chauffeurs (rattachement a une societe) et les pointages (heures reelles).
  // Le ratio euro/heure est l'indicateur le plus parlant : il revele qu'un
  // chauffeur a fort CA peut etre moins rentable qu'un autre s'il passe deux
  // fois plus de temps en service.
  (async () => {
    const selSoc = document.getElementById('rap-societe');
    if(!selSoc) return;

    // Liste des societes, derivee des fiches chauffeurs.
    const societes = (typeof getSocietesList === 'function') ? getSocietesList() : [];
    const choix = selSoc.value;
    if(selSoc.options.length <= 1 && societes.length) {
      selSoc.innerHTML = '<option value="">Toutes les sociétés</option>'
        + societes.map(so => `<option value="${E(so.nom)}">${E(so.nom)}</option>`).join('');
      if(choix) selSoc.value = choix;
    }

    // Rattachement chauffeur -> societe, par NOM (c'est ainsi que les courses
    // referencent les chauffeurs).
    const socDeChauffeur = {}, idDeChauffeur = {};
    (D.chauffeurs||[]).forEach(ch => {
      const n = ((ch.prenom||'') + ' ' + (ch.nom||'')).trim();
      if(!n) return;
      socDeChauffeur[n] = (ch.soc_nom||'').trim() || '—';
      idDeChauffeur[n] = ch._id;
    });

    // Pointages sur la periode filtree, pour les heures et les jours.
    let pointages = [];
    try { pointages = await fbGet('pointages') || []; } catch(e) {}
    const ptPeriode = pointages.filter(p => {
      const j = String(p.date||'');
      if(!j) return false;
      if(d1 && j < d1) return false;
      if(d2 && j > d2) return false;
      return true;
    });

    // Agregation par chauffeur.
    const parCh = {};
    const init = (nom) => {
      if(!parCh[nom]) parCh[nom] = {
        nom, societe: socDeChauffeur[nom] || '—',
        transferts: 0, ca: 0, remu: 0, jours: 0, heures: 0, vehicules: new Set(),
      };
      return parCh[nom];
    };

    courses.forEach(c => {
      if(!c.chauffeur) return;
      if(!STATUTS_CA.includes(c.statut)) return;
      const a = init(c.chauffeur);
      a.transferts++;
      a.ca += prixFacture(c);
      a.remu += parseFloat(c.prixChauffeur) || 0;
    });

    ptPeriode.forEach(p => {
      const nom = p.chauffeurNom || '';
      if(!nom) return;
      const a = init(nom);
      const h = (p.heures !== null && p.heures !== undefined)
        ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);
      if(h) { a.jours++; a.heures += h; }
      if(p.vehiculeLabel) a.vehicules.add(p.vehiculeLabel);
    });

    // Filtre societe.
    let lignes = Object.values(parCh);
    if(choix) lignes = lignes.filter(x => x.societe === choix);
    lignes.sort((a,b) => b.ca - a.ca);

    // Totaux.
    const tCa = lignes.reduce((s,x) => s + x.ca, 0);
    const tRemu = lignes.reduce((s,x) => s + x.remu, 0);
    const tTr = lignes.reduce((s,x) => s + x.transferts, 0);
    const tH = lignes.reduce((s,x) => s + x.heures, 0);
    const tMarge = tCa - tRemu;

    const set = (id, val) => { const e = document.getElementById(id); if(e) e.textContent = val; };
    set('soc-ca', tCa.toFixed(0) + '€');
    set('soc-remu', tRemu.toFixed(0) + '€');
    set('soc-marge', tMarge.toFixed(0) + '€');
    set('soc-marge-pct', tCa > 0 ? (tMarge/tCa*100).toFixed(1) + '% du CA' : '');
    set('soc-transferts', tTr);
    set('soc-heures', formatHeures(tH));
    set('soc-euro-heure', tH > 0 ? (tCa/tH).toFixed(0) + '€ de CA par heure' : 'aucun pointage');

    const tb = document.getElementById('tb-soc-chauffeurs');
    if(tb) {
      tb.innerHTML = lignes.length ? lignes.map(x => {
        const marge = x.ca - x.remu;
        const euroH = x.heures > 0 ? (x.ca / x.heures) : null;
        const trJour = x.jours > 0 ? (x.transferts / x.jours) : null;
        // Repere visuel : en-dessous de 30 €/h de CA, la journee est peu rentable.
        const cEuro = euroH === null ? 'var(--muted)'
          : euroH >= 60 ? 'var(--green)' : euroH >= 30 ? 'var(--orange)' : 'var(--red)';
        return `<tr>
          <td><strong style="font-size:12px">${E(x.nom)}</strong></td>
          <td style="font-size:11px;color:var(--muted2)">${E(x.societe)}</td>
          <td style="font-size:12px">${x.transferts}</td>
          <td class="text-gold fw7" style="font-size:12px">${x.ca.toFixed(0)}€</td>
          <td style="font-size:12px;color:var(--blue)">${x.remu?x.remu.toFixed(0)+'€':'—'}</td>
          <td style="font-size:12px;font-weight:700;color:${marge>=0?'var(--green)':'var(--red)'}">${x.remu?marge.toFixed(0)+'€':'—'}</td>
          <td style="font-size:12px">${x.jours||'—'}</td>
          <td style="font-size:12px;font-weight:700">${x.heures?formatHeures(x.heures):'—'}</td>
          <td style="font-size:12px;font-weight:700;color:${cEuro}">${euroH!==null?euroH.toFixed(0)+'€':'—'}</td>
          <td style="font-size:12px">${trJour!==null?trJour.toFixed(1):'—'}</td>
          <td style="font-size:10px;color:var(--muted2)">${E([...x.vehicules].join(', ')||'—')}</td>
        </tr>`;
      }).join('') : '<tr><td colspan="11" style="text-align:center;padding:20px;color:var(--muted)">Aucune donnée sur la période</td></tr>';
    }
  })();

  // ── EVOLUTION MENSUELLE ─────────────────────────────────────────────────
  // Toujours sur 12 mois glissants, independamment du filtre de periode :
  // c'est la tendance qui compte ici, pas la photo d'un instant.
  const tbEvo = document.getElementById('tb-evolution');
  if(tbEvo) {
    const NOMS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    const now = new Date();
    const lignes = [];
    for(let i=11;i>=0;i--) {
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      const y = d.getFullYear(), m = d.getMonth();
      const duMois = (D.courses||[]).filter(c => {
        const j = (c.datetime||'').slice(0,10);
        if(!j) return false;
        const dd = new Date(j+'T12:00:00');
        return !isNaN(dd.getTime()) && dd.getMonth()===m && dd.getFullYear()===y;
      });
      const enc = duMois.filter(c => STATUTS_CA.includes(c.statut));
      const ca = enc.reduce((s,c)=>s+prixFacture(c),0);
      let mg = 0, nbMg = 0;
      enc.forEach(c => { const v = margeCourse(c); if(v!==null) { mg += v; nbMg++; } });
      lignes.push({
        label: NOMS[m] + ' ' + y,
        courses: duMois.length,
        ca,
        marge: nbMg ? mg : null,
        panier: enc.length ? ca/enc.length : 0,
        annulees: duMois.filter(c=>c.statut==='annulee').length,
      });
    }

    const visibles = lignes.filter(l => l.courses > 0);
    tbEvo.innerHTML = visibles.length ? visibles.map((l, i) => {
      // Evolution par rapport au mois precedent DE LA LISTE COMPLETE, pour ne
      // pas comparer avec un mois saute faute d'activite.
      const idx = lignes.indexOf(l);
      const prec = idx > 0 ? lignes[idx-1] : null;
      let evo = '—', evoColor = 'var(--muted)';
      if(prec && prec.ca > 0) {
        const pct = ((l.ca - prec.ca) / prec.ca) * 100;
        const signe = pct >= 0 ? '+' : '';
        evo = signe + pct.toFixed(0) + '%';
        evoColor = pct > 0 ? 'var(--green)' : pct < 0 ? 'var(--red)' : 'var(--muted)';
      } else if(prec && prec.ca === 0 && l.ca > 0) {
        evo = 'nouveau'; evoColor = 'var(--green)';
      }
      return `<tr>
        <td><strong style="font-size:12px;text-transform:capitalize">${l.label}</strong></td>
        <td style="font-size:12px">${l.courses}</td>
        <td class="text-gold fw7" style="font-size:12px">${l.ca.toFixed(0)}€</td>
        <td style="font-size:12px;font-weight:700;color:${evoColor}">${evo}</td>
        <td style="font-size:12px;color:${l.marge!==null?'var(--green)':'var(--muted)'}">${l.marge!==null?l.marge.toFixed(0)+'€':'—'}</td>
        <td style="font-size:12px">${l.panier?l.panier.toFixed(0)+'€':'—'}</td>
        <td style="font-size:12px;color:${l.annulees?'var(--orange)':'var(--muted)'}">${l.annulees}</td>
      </tr>`;
    }).join('') : '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted)">Aucune donnée</td></tr>';
  }

  // ── POINTS DE VIGILANCE ─────────────────────────────────────────────────
  // Ces alertes portent sur l'AVENIR, pas sur la periode filtree : une course
  // non attribuee demain est un probleme aujourd'hui, quel que soit le filtre.
  const alertesEl = document.getElementById('rap-alertes');
  if(alertesEl) {
    const maintenant = new Date();
    const dansNJours = (n) => {
      const d = new Date(maintenant); d.setDate(d.getDate()+n);
      const p = (x) => String(x).padStart(2,'0');
      return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
    };
    const aujourdhui = dansNJours(0), demain = dansNJours(1), dans7 = dansNJours(7);

    const aVenir = (D.courses||[]).filter(c => (c.datetime||'').slice(0,10) >= aujourdhui);
    const nonAttribueesDemain = aVenir.filter(c =>
      !c.chauffeur && (c.datetime||'').slice(0,10) <= demain &&
      !['annulee','noshow','terminee'].includes(c.statut));
    const nonAttribuees7j = aVenir.filter(c =>
      !c.chauffeur && (c.datetime||'').slice(0,10) <= dans7 &&
      !['annulee','noshow','terminee'].includes(c.statut));
    const sansPrix = aVenir.filter(c =>
      (!c.prix || parseFloat(c.prix)===0) && !['annulee','noshow'].includes(c.statut));
    // Marge negative : on facture moins cher que ce qu'on paie au chauffeur.
    const margeNeg = (D.courses||[]).filter(c => {
      const m = margeCourse(c);
      return m !== null && m < 0 && STATUTS_CA.includes(c.statut);
    });

    const carte = (val, libelle, couleur, detail) =>
      `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
        <div style="width:44px;text-align:center;font-size:22px;font-weight:800;font-family:'Inter',sans-serif;color:${couleur}">${val}</div>
        <div style="flex:1">
          <div style="font-size:12px;font-weight:600">${libelle}</div>
          ${detail?`<div style="font-size:10px;color:var(--muted)">${detail}</div>`:''}
        </div>
      </div>`;

    let html = '';
    html += carte(nonAttribueesDemain.length, 'Course(s) sans chauffeur d\'ici demain',
      nonAttribueesDemain.length ? 'var(--red)' : 'var(--green)', 'À dispatcher en priorité');
    html += carte(nonAttribuees7j.length, 'Course(s) sans chauffeur sous 7 jours',
      nonAttribuees7j.length ? 'var(--orange)' : 'var(--green)', '');
    html += carte(sansPrix.length, 'Course(s) à venir sans prix',
      sansPrix.length ? 'var(--orange)' : 'var(--green)', 'Risque de facturation oubliée');
    html += carte(margeNeg.length, 'Course(s) à marge négative',
      margeNeg.length ? 'var(--red)' : 'var(--green)', 'Prix chauffeur supérieur au prix client');
    alertesEl.innerHTML = html;
  }

  // ── REPARTITION HORAIRE ET HEBDOMADAIRE ─────────────────────────────────
  // Sert a dimensionner les equipes : ou sont les pics, ou sont les creux.
  const barre = (label, n, max, ca) => {
    const pct = max ? Math.round(n/max*100) : 0;
    return `<div style="display:flex;align-items:center;gap:9px;margin-bottom:7px">
      <div style="width:58px;font-size:11px;color:var(--muted2)">${label}</div>
      <div style="flex:1"><div class="prog"><div class="prog-fill" style="width:${pct}%;background:linear-gradient(90deg,var(--blue),var(--purple))"></div></div></div>
      <div style="width:34px;text-align:right;font-size:11px;font-weight:700">${n}</div>
      <div style="width:52px;text-align:right;font-size:10px;color:var(--gold)">${ca?ca.toFixed(0)+'€':''}</div>
    </div>`;
  };

  const heuresEl = document.getElementById('rap-heures');
  if(heuresEl) {
    const tranches = [
      {l:'00h-06h', min:0,  max:6},
      {l:'06h-09h', min:6,  max:9},
      {l:'09h-12h', min:9,  max:12},
      {l:'12h-15h', min:12, max:15},
      {l:'15h-18h', min:15, max:18},
      {l:'18h-21h', min:18, max:21},
      {l:'21h-24h', min:21, max:24},
    ];
    const compte = tranches.map(t => ({...t, n:0, ca:0}));
    courses.forEach(c => {
      const h = parseInt((c.datetime||'').slice(11,13));
      if(isNaN(h)) return;
      const t = compte.find(x => h >= x.min && h < x.max);
      if(t) { t.n++; if(STATUTS_CA.includes(c.statut)) t.ca += prixFacture(c); }
    });
    const maxH = Math.max(...compte.map(t=>t.n), 1);
    heuresEl.innerHTML = compte.some(t=>t.n)
      ? compte.map(t => barre(t.l, t.n, maxH, t.ca)).join('')
      : '<div style="color:var(--muted);font-size:12px">Aucune donnée sur la période</div>';
  }

  const joursEl = document.getElementById('rap-jours');
  if(joursEl) {
    const noms = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
    const compte = noms.map(l => ({l, n:0, ca:0}));
    courses.forEach(c => {
      const j = (c.datetime||'').slice(0,10);
      if(!j) return;
      const d = new Date(j + 'T12:00:00');
      if(isNaN(d.getTime())) return;
      // getDay() : 0 = dimanche. On ramene a 0 = lundi.
      const idx = (d.getDay() + 6) % 7;
      compte[idx].n++;
      if(STATUTS_CA.includes(c.statut)) compte[idx].ca += prixFacture(c);
    });
    const maxJ = Math.max(...compte.map(t=>t.n), 1);
    joursEl.innerHTML = compte.some(t=>t.n)
      ? compte.map(t => barre(t.l, t.n, maxJ, t.ca)).join('')
      : '<div style="color:var(--muted);font-size:12px">Aucune donnée sur la période</div>';
  }

  // ── ANALYSE PAR CLIENT ──────────────────────────────────────────────────
  // Le CA seul ne dit pas quel client est rentable : un gros volume a faible
  // panier peut rapporter moins qu'un petit volume a forte marge. Le taux de
  // fiabilite (courses honorees / total) revele les clients qui immobilisent
  // des vehicules pour rien.
  const tbCli = document.getElementById('tb-stats-cli');
  if(tbCli) {
    const parClient = {};
    courses.forEach(c => {
      const nom = c.client || '(sans client)';
      if(!parClient[nom]) parClient[nom] = {total:0, honorees:0, ca:0, marge:0, nbMarge:0, annulee:0, noshow:0};
      const s = parClient[nom];
      s.total++;
      if(STATUTS_CA.includes(c.statut)) {
        s.honorees++;
        s.ca += prixFacture(c);
        const m = margeCourse(c);
        if(m !== null) { s.marge += m; s.nbMarge++; }
      }
      if(c.statut==='annulee') s.annulee++;
      if(c.statut==='noshow') s.noshow++;
    });

    const tri = Object.entries(parClient).sort((a,b) => b[1].ca - a[1].ca);
    tbCli.innerHTML = tri.length ? tri.map(([nom, s]) => {
      const panier = s.honorees ? s.ca/s.honorees : 0;
      // Taux de marge calcule sur les seules courses ou elle est connue.
      let caMarge = 0;
      courses.forEach(c => {
        if((c.client||'(sans client)')!==nom) return;
        if(!STATUTS_CA.includes(c.statut)) return;
        if(margeCourse(c)!==null) caMarge += prixFacture(c);
      });
      const txMarge = caMarge>0 ? (s.marge/caMarge*100) : null;
      // Fiabilite : part des courses qui rapportent. Le no-show etant FACTURE,
      // il n'est pas une perte : seules les annulations sans frais le sont.
      const perdues = s.annulee;
      const fiab = s.total ? Math.round(((s.total - perdues)/s.total)*100) : 100;
      const fiabColor = fiab>=95?'var(--green)':fiab>=85?'var(--orange)':'var(--red)';
      return `<tr>
        <td><strong style="font-size:12px">${E(nom)}</strong></td>
        <td style="font-size:12px">${s.total}</td>
        <td style="font-size:12px;color:var(--green)">${s.honorees}</td>
        <td class="text-gold fw7" style="font-size:12px">${s.ca.toFixed(0)}€</td>
        <td style="font-size:12px">${panier?panier.toFixed(0)+'€':'—'}</td>
        <td style="font-size:12px;font-weight:700;color:${s.nbMarge?'var(--green)':'var(--muted)'}">${s.nbMarge?s.marge.toFixed(0)+'€':'—'}</td>
        <td style="font-size:12px">${txMarge!==null?txMarge.toFixed(1)+'%':'—'}</td>
        <td style="font-size:12px;color:${s.annulee?'var(--orange)':'var(--muted)'}">${s.annulee}</td>
        <td style="font-size:12px;color:${s.noshow?'var(--gold)':'var(--muted)'}">${s.noshow}</td>
        <td style="font-size:12px;font-weight:700;color:${fiabColor}">${fiab}%</td>
      </tr>`;
    }).join('') : '<tr><td colspan="10" style="text-align:center;padding:20px;color:var(--muted)">Aucune donnée sur la période</td></tr>';
  }

  // STATS DÉTAILLÉES PAR CHAUFFEUR
  const tbStats = document.getElementById('tb-stats-ch');
  if(tbStats) {
    const stats = {};
    // Le tableau suit la meme periode que les indicateurs du haut.
    courses.forEach(c => {
      if(!c.chauffeur) return;
      if(!stats[c.chauffeur]) stats[c.chauffeur] = {total:0, terminee:0, noshow:0, annulee:0, ca:0, marge:0, nbMarge:0, retards:0, aHeure:0};
      const s = stats[c.chauffeur];
      s.total++;
      if(c.statut==='terminee'||c.statut==='payee'||c.statut==='facturee') {
        s.terminee++;
        s.ca += prixFacture(c);
        const m = margeCourse(c);
        if(m !== null) { s.marge += m; s.nbMarge++; }
      }
      if(c.statut==='noshow') s.noshow++;
      if(c.statut==='annulee') s.annulee++;
      // Ponctualité : comparer heure prévue vs heure sur_place si dispo
      if(c.heureSurPlace && c.datetime) {
        const prevu = new Date(c.datetime).getTime();
        const arrive = new Date(c.heureSurPlace).getTime();
        if(arrive <= prevu + 5*60000) s.aHeure++; // 5 min de tolérance
        else s.retards++;
      }
    });
    const sorted = Object.entries(stats).sort((a,b)=>b[1].ca-a[1].ca);
    tbStats.innerHTML = sorted.length ? sorted.map(([name, s])=>{
      const ponctualite = (s.aHeure+s.retards)>0 ? Math.round((s.aHeure/(s.aHeure+s.retards))*100) : null;
      const ponctColor = ponctualite===null?'var(--muted)':ponctualite>=90?'var(--green)':ponctualite>=70?'var(--orange)':'var(--red)';
      return `<tr>
        <td><strong style="font-size:12px">${E(name)}</strong></td>
        <td style="font-size:12px">${s.total}</td>
        <td style="font-size:12px;color:var(--green)">${s.terminee}</td>
        <td style="font-size:12px;color:${s.noshow?'var(--gold)':'var(--muted)'}">${s.noshow}</td>
        <td style="font-size:12px;color:${s.annulee?'var(--orange)':'var(--muted)'}">${s.annulee}</td>
        <td style="font-size:12px;color:${ponctColor};font-weight:700">${ponctualite!==null?ponctualite+'%':'—'}</td>
        <td class="text-gold fw7" style="font-size:12px">${s.ca.toFixed(0)}€</td>
        <td style="font-size:12px;font-weight:700;color:${s.nbMarge?'var(--green)':'var(--muted)'}">${s.nbMarge?s.marge.toFixed(0)+'€':'—'}</td>
      </tr>`;
    }).join('') : '<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--muted)">Aucune donnée chauffeur</td></tr>';
  }
  try { renderRapportsPlus(courses, encaissees); } catch(e){}
}

// ─── bloc d'origine : lignes 13369 à 13456 de app.js (version du 14/12/2026, 14 modules) ───
// ── RAPPORTS — sections enrichies (mode de paiement, véhicule, trajets, à facturer) ──
window.renderRapportsPlus = function(courses, encaissees){
  window._rapLastCourses = courses || [];
  encaissees = encaissees || [];
  var euro = function(n){ return (Math.round(n)||0).toLocaleString('fr-FR')+'€'; };

  // 1) CA par mode de paiement
  var modes = {};
  encaissees.forEach(function(c){
    var m = c.mode_paiement || '';
    var lbl = (m==='onboard' || m==='direct' || c.payMode==='direct') ? '💵 À bord'
            : (m==='carte' || c.paiement_statut==='paye' || c.paiement_statut==='en_ligne') ? '💳 Carte en ligne'
            : (m==='facture' || m==='compte' || c.payMode==='simplycab') ? '🧾 Facture / Compte'
            : '❔ Non précisé';
    if(!modes[lbl]) modes[lbl] = { n:0, ca:0 };
    modes[lbl].n++; modes[lbl].ca += prixFacture(c);
  });
  var boxP = document.getElementById('rap-paiement');
  if(boxP){
    var entrP = Object.entries(modes).sort(function(a,b){ return b[1].ca - a[1].ca; });
    boxP.innerHTML = entrP.length ? entrP.map(function(e){
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;font-size:13px"><span>'+e[0]+' <span style="color:var(--muted)">('+e[1].n+')</span></span><span class="text-gold fw7">'+euro(e[1].ca)+'</span></div>';
    }).join('') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';
  }

  // 2) Répartition par véhicule
  var veh = {};
  encaissees.forEach(function(c){ var v = (c.vehicule||'—'); if(!veh[v]) veh[v]={n:0,ca:0}; veh[v].n++; veh[v].ca += prixFacture(c); });
  var boxV = document.getElementById('rap-veh');
  if(boxV){
    var ev = Object.entries(veh).sort(function(a,b){ return b[1].ca - a[1].ca; });
    var maxV = ev.length ? ev[0][1].ca : 0;
    var ico = { berline:'🚗',eco:'🚙', van:'🚐', sprinter:'🚌', bus:'🚌', limousine:'🚙', pmr:'♿' };
    boxV.innerHTML = ev.length ? ev.map(function(e){
      return '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span>'+(ico[e[0]]||'🚘')+' '+e[0]+' <span style="color:var(--muted)">('+e[1].n+')</span></span><span class="text-gold fw7">'+euro(e[1].ca)+'</span></div><div class="prog"><div class="prog-fill" style="width:'+(maxV?((e[1].ca/maxV)*100).toFixed(0):0)+'%;background:linear-gradient(90deg,var(--gold),var(--orange))"></div></div></div>';
    }).join('') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';
  }

  // 3) Top trajets
  var axes = {};
  encaissees.forEach(function(c){
    var dep = (typeof raccourcirLieu==='function' ? raccourcirLieu(c.depart||c.lieu||'') : (c.depart||c.lieu||'')) || '—';
    var arr = c.arrivee || '—';
    var k = dep + ' → ' + arr;
    if(!axes[k]) axes[k]={n:0,ca:0}; axes[k].n++; axes[k].ca += prixFacture(c);
  });
  var boxA = document.getElementById('rap-axes');
  if(boxA){
    var ea = Object.entries(axes).sort(function(a,b){ return b[1].n - a[1].n; }).slice(0,8);
    boxA.innerHTML = ea.length ? ('<table style="width:100%;font-size:12px"><tbody>'+ea.map(function(e){
      return '<tr><td style="padding:4px 0">'+E(e[0])+'</td><td style="text-align:right;color:var(--muted);white-space:nowrap">'+e[1].n+' c.</td><td class="text-gold fw7" style="text-align:right;padding-left:10px;white-space:nowrap">'+euro(e[1].ca)+'</td></tr>';
    }).join('')+'</tbody></table>') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';
  }

  // 4) À facturer / encaisser (terminées non facturées/payées)
  var aFacturer = (courses||[]).filter(function(c){ return c.statut === 'terminee'; });
  var totAF = aFacturer.reduce(function(s,c){ return s + prixFacture(c); }, 0);
  var boxF = document.getElementById('rap-afacturer');
  if(boxF){
    boxF.innerHTML = aFacturer.length
      ? '<span style="font-size:24px;font-weight:800;color:var(--orange);font-family:Inter,sans-serif">'+euro(totAF)+'</span> <span style="color:var(--muted);font-size:12px">· '+aFacturer.length+' course'+(aFacturer.length>1?'s':'')+' terminée'+(aFacturer.length>1?'s':'') +' à facturer</span>'
      : '<span style="color:var(--green);font-size:13px">✓ Rien en attente de facturation sur la période</span>';
  }
};

// Export CSV des courses de la période affichée (ouvre dans Excel).
window.exportRapportCSV = function(){
  var list = window._rapLastCourses || [];
  if(!list.length){ showToast('Aucune course à exporter', true); return; }
  var cols = ['Date','Client','Départ','Arrivée','Véhicule','Pax','Chauffeur','Statut','Prix TTC','Prix chauffeur'];
  var esc = function(v){ v = csvSur(v); return '"'+v.replace(/"/g,'""')+'"'; };
  var rows = [cols.join(';')];
  list.slice().sort(function(a,b){ return (a.datetime||'').localeCompare(b.datetime||''); }).forEach(function(c){
    rows.push([ c.datetime||'', c.client||'', (c.depart||c.lieu||''), (c.arrivee||''), c.vehicule||'', c.pax||1, c.chauffeur||'', c.statut||'', (c.prix!=null?c.prix:''), (c.prixChauffeur!=null?c.prixChauffeur:'') ].map(esc).join(';'));
  });
  var csv = '﻿' + rows.join('\r\n'); // BOM : accents corrects dans Excel
  if (gEstNatif()) { gExporterFichier('rapport-mobilea-' + new Date().toISOString().slice(0,10) + '.csv', csv, 'text/csv'); return; }
  try {
    var blob = new Blob([csv], { type:'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'rapport-mobilea-' + new Date().toISOString().slice(0,10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    showToast('📥 Export CSV téléchargé ('+list.length+' courses)');
  } catch(e){ showToast('Export impossible', true); }
};

// ─── bloc d'origine : lignes 13457 à 13557 de app.js (version du 14/12/2026, 14 modules) ───
// ── PLANNING ──
function renderPlanning() {
  const m=curMonth;
  const label=m.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  const el=document.getElementById('plan-m');if(el)el.textContent=label;
  const wrap=document.getElementById('cal-wrap');if(!wrap)return;
  const yr=m.getFullYear(),mo=m.getMonth();
  const first=new Date(yr,mo,1).getDay()||7;
  const days=new Date(yr,mo+1,0).getDate();
  const today=new Date().toDateString();
  const jours=['L','M','M','J','V','S','D'];
  let html=`<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:1px;background:var(--border);border:1px solid var(--border);border-radius:var(--r-sm);overflow:hidden">`;
  jours.forEach(j=>html+=`<div style="padding:7px;text-align:center;font-size:9px;color:var(--muted);font-weight:600;background:var(--card2)">${j}</div>`);
  for(let i=1;i<first;i++) html+=`<div style="background:var(--dark);min-height:55px;padding:5px"></div>`;
  for(let d=1;d<=days;d++){
    const ds=`${yr}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday=new Date(yr,mo,d).toDateString()===today;
    const dc=D.courses.filter(c=>c.datetime&&c.datetime.startsWith(ds));
    html+=`<div style="background:var(--card);min-height:55px;padding:5px;${isToday?'background:var(--gold-dim);':''}cursor:pointer" onclick="openCourseModal()">
      <div style="font-size:11px;font-weight:${isToday?'700':'500'};color:${isToday?'var(--gold)':'var(--white)'};margin-bottom:2px">${d}</div>
      ${dc.slice(0,2).map(c=>`<div style="font-size:8px;padding:1px 4px;border-radius:2px;margin-bottom:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:${c.type==='mad'?'var(--orange-dim)':'var(--blue-dim)'};color:${c.type==='mad'?'var(--orange)':'var(--blue)'}">${E(c.client||'Course')}</div>`).join('')}
      ${dc.length>2?`<div style="font-size:8px;color:var(--muted)">+${dc.length-2}</div>`:''}
    </div>`;
  }
  html+=`</div>`;
  wrap.innerHTML=html;
  const pd=document.getElementById('plan-drivers');if(!pd)return;
  const ts=new Date().toISOString().split('T')[0];
  const tc=D.courses.filter(c=>c.datetime&&c.datetime.startsWith(ts));
  if(!chActifs().length){pd.innerHTML='<div style="color:var(--muted);font-size:12px">Aucun chauffeur</div>';return;}
  pd.innerHTML=chActifs().map(ch=>{
    const name=ch.prenom+(ch.nom?' '+ch.nom:'');
    const mine=tc.filter(c=>c.chauffeur===name);
    return`<div style="display:grid;grid-template-columns:90px 1fr;gap:10px;align-items:center;margin-bottom:7px;padding:8px;background:var(--card2);border-radius:var(--r-xs);border:1px solid var(--border)">
      <div style="font-size:12px;font-weight:600">${E(name)}</div>
      <div style="display:flex;gap:5px;flex-wrap:wrap">
        ${mine.length?mine.map(c=>`<div style="padding:4px 8px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r-xs);font-size:10px;border-left:3px solid ${c.type==='mad'?'var(--orange)':'var(--gold)'}"><strong>${fdt(c.datetime).split(' ')[1]||'?'}</strong> — ${E(c.client)}</div>`).join(''):`<div style="font-size:11px;color:var(--muted)">Pas de course</div>`}
      </div>
    </div>`;
  }).join('');
}

function chMonth(d){curMonth.setMonth(curMonth.getMonth()+d);renderPlanning();}
window.chMonth=chMonth;

// Statut flow — sens unique uniquement
const STATUT_FLOW = {
  'nouvelle':   {next:'acceptee',   label:'✅ Accepter la course',  color:'#22c55e', bg:'#f0fdf4'},
  'en_attente': {next:'acceptee',   label:'✅ Accepter la course',  color:'#22c55e', bg:'#f0fdf4'},
  'attribuee':  {next:'acceptee',   label:'✅ Accepter la course',  color:'#22c55e', bg:'#f0fdf4'},
  'acceptee':   {next:'en_route',   label:'🚗 Je suis en route',    color:'#2563eb', bg:'#eff6ff'},
  'en_route':   {next:'sur_place',  label:'📍 Je suis sur place',   color:'#7c3aed', bg:'#f5f3ff'},
  'sur_place':  {next:'onboard',    label:'👤 Client à bord',       color:'#f59e0b', bg:'#fffbeb'},
  'onboard':    {next:'depose',     label:'🏁 Client déposé',       color:'#f97316', bg:'#fff7ed'},
  'depose':     {next:'terminee',   label:'✔ Terminer la course',   color:'#111',    bg:'#f9fafb'},
};

const STATUT_LABELS = {
  nouvelle:'Nouvelle', en_attente:'En attente', a_confirmer:'Demande IA à valider', attribuee:'Assignée',
  acceptee:'Acceptée ✅', en_route:'En route 🚗', sur_place:'Sur place 📍',
  onboard:'Client à bord 👤', depose:'Déposé 🏁', terminee:'Terminée ✔',
  annulee:'Annulée', noshow:'No-show', facturee:'Facturée', payee:'Payée'
};

function showMorningRecap(courses) {
  const first = courses[0];
  const firstTime = first.datetime?.slice(11,16)||'';
  const totalKm = courses.length;
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:600;display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:20px;width:420px;max-width:100%;max-height:85vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <div style="background:linear-gradient(135deg,#b8860b,#d4a017);padding:22px;color:#fff;text-align:center">
        <div style="font-size:40px;margin-bottom:6px">☀️</div>
        <div style="font-family:'Inter',sans-serif;font-size:20px;font-weight:800">Votre journée</div>
        <div style="font-size:14px;opacity:0.95;margin-top:4px">${courses.length} transfert(s) • 1ère course à ${firstTime}</div>
      </div>
      <div style="overflow-y:auto;padding:16px;flex:1">
        ${courses.map((c,i)=>{
          const time = c.datetime?.slice(11,16)||'—';
          const color = getClientColor(c.client,c);
          const vehIco = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
          return `<div style="display:flex;align-items:center;gap:12px;padding:12px;background:#f8f9fa;border-radius:12px;margin-bottom:8px;border-left:4px solid ${color}">
            <div style="font-family:Inter,sans-serif;font-size:18px;font-weight:700;color:#111;min-width:50px;letter-spacing:-0.5px">${time}</div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:700;color:#111">${E(c.depart||c.lieu||'—')} → ${E(c.arrivee||c.duree||'—')}</div>
              <div style="font-size:11px;color:#777">${vehIco} ${E(nomPassagerChauffeur(c))} ${c.passagers?.length?'• '+c.passagers.length+' pax':''}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div style="padding:16px">
        <button onclick="this.closest('div[style*=fixed]').remove()"
          style="width:100%;background:#111;border:none;border-radius:12px;padding:15px;font-family:'Inter',sans-serif;font-size:15px;font-weight:700;color:#fff;cursor:pointer">
          C'est parti ! 🚀
        </button>
      </div>
    </div>`;
  document.body.appendChild(ov);
}

