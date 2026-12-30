// MOBILEA — module « Tableaux de bord (accueil, analyse financière, dirigeant, revenus chauffeur, réservations clients) » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 4377 à 4416 de app.js (version du 14/12/2026, 14 modules) ───
// ── DASHBOARD ──
function renderDash() {
  const now = new Date(), m = now.getMonth(), yr = now.getFullYear();
  const mC = D.courses.filter(c=>{const d=new Date(c.datetime||0);return d.getMonth()===m&&d.getFullYear()===yr;});
  const ca = mC.filter(c=>c.statut==='terminee').reduce((s,c)=>s+(parseFloat(c.prix)||0),0);
  const w = D.courses.filter(c=>['nouvelle','en_attente'].includes(c.statut));
  const e1=document.getElementById('sd-courses');const e2=document.getElementById('sd-ca');const e3=document.getElementById('sd-chauff');const e4=document.getElementById('sd-wait');
  if(e1)e1.textContent=mC.length; if(e2)e2.textContent=ca.toFixed(0)+'€'; if(e3)e3.textContent=chActifs().length; if(e4)e4.textContent=w.length;
  const tl=document.getElementById('tl-dash');
  if(tl){
    const dc=['g','gr','b','r','o'];
    // ★ Texte des logs : on tronque court (90 car.) et on force word-break pour
    // éviter que chaque mot casse sur sa propre ligne quand la colonne est étroite.
    tl.innerHTML=D.logs.slice(0,7).map((l,i)=>{
      const txt = String(l.text||'');
      const court = txt.length > 90 ? txt.slice(0,87) + '…' : txt;
      return '<div class="tl-item" style="margin-bottom:10px">'
        + '<div class="tl-dot '+dc[i%5]+'"></div>'
        + '<div class="tl-time" style="font-size:10px;color:#999;white-space:nowrap">'+fdt(l.at)+'</div>'
        + '<div class="tl-text" style="font-size:12px;line-height:1.35;word-break:normal;overflow-wrap:anywhere" title="'+E(txt)+'">'+E(court)+'</div>'
        + '</div>';
    }).join('')||'<div style="color:var(--muted);font-size:12px">Aucune activité</div>';
  }
  const tb=document.getElementById('tb-dash');
  if(!tb)return;
  const active=D.courses.filter(c=>!['terminee','annulee','noshow','payee','facturee'].includes(c.statut)).slice(0,8);
  if(!active.length){tb.innerHTML=`<tr><td colspan="7" class="t-empty"><i class="fas fa-inbox"></i><p>Aucune course active</p></td></tr>`;return;}
  tb.innerHTML=active.map(c=>`<tr>
    <td><strong>${E(c.client||'—')}</strong></td>
    <td>${tBdg(c.type)}</td>
    <td style="font-size:11px;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(raccourcirLieu(c.depart||c.lieu))} → ${E(raccourcirLieu(c.arrivee||c.duree))}</td>
    <td>${c.chauffeur ? E(c.chauffeur) : '<span style="color:var(--muted)">—</span>'}</td>
    <td>${sBdg(c.statut)}</td>
    <td class="text-gold fw7">${fp(c.prix)}</td>
    <td><button class="btn btn-ghost btn-xs" onclick="openAssign('${c._id}')" aria-label="Attribuer"><i class="fas fa-user-check" aria-hidden="true"></i></button></td>
  </tr>`).join('');
  drawBarChart();
  try { renderDashFinance(); } catch(e){ console.warn('renderDashFinance:', e); }
}

// ─── bloc d'origine : lignes 4417 à 4517 de app.js (version du 14/12/2026, 14 modules) ───
// ── ANALYSE FINANCIÈRE DU TABLEAU DE BORD ────────────────────────────────
// Indicateurs de pilotage : évolution du CA, panier moyen, top clients, top
// chauffeurs, taux de no-show. Calculés sur les courses réelles.
function renderDashFinance() {
  const box = document.getElementById('dash-finance');
  if(!box) return;
  const now = new Date();
  const m = now.getMonth(), yr = now.getFullYear();
  const mPrec = m === 0 ? 11 : m - 1;
  const yrPrec = m === 0 ? yr - 1 : yr;

  const estTerminee = c => ['terminee','payee','facturee'].includes(c.statut);
  const prixOf = c => parseFloat(c.prix) || 0;

  // CA mois courant vs mois précédent
  const moisCour = D.courses.filter(c=>{const d=new Date(c.datetime||0);return d.getMonth()===m&&d.getFullYear()===yr;});
  const moisPrec = D.courses.filter(c=>{const d=new Date(c.datetime||0);return d.getMonth()===mPrec&&d.getFullYear()===yrPrec;});
  const caCour = moisCour.filter(estTerminee).reduce((s,c)=>s+prixOf(c),0);
  const caPrec = moisPrec.filter(estTerminee).reduce((s,c)=>s+prixOf(c),0);
  const evo = caPrec > 0 ? Math.round(((caCour - caPrec) / caPrec) * 100) : null;

  // Panier moyen (mois courant, courses terminées)
  const termCour = moisCour.filter(estTerminee);
  const panier = termCour.length ? caCour / termCour.length : 0;

  // Taux de no-show + annulations (mois courant)
  const noshow = moisCour.filter(c=>c.statut==='noshow').length;
  const annul = moisCour.filter(c=>c.statut==='annulee').length;
  const tauxNoshow = moisCour.length ? Math.round((noshow / moisCour.length) * 100) : 0;

  // Top clients (mois courant, par CA)
  const parClient = {};
  termCour.forEach(c=>{ const k=(c.client||'—').trim()||'—'; parClient[k]=(parClient[k]||0)+prixOf(c); });
  const topClients = Object.entries(parClient).sort((a,b)=>b[1]-a[1]).slice(0,5);

  // Top chauffeurs (mois courant, par CA généré)
  const parCh = {};
  termCour.forEach(c=>{ if(!c.chauffeur) return; parCh[c.chauffeur]=(parCh[c.chauffeur]||0)+prixOf(c); });
  const topCh = Object.entries(parCh).sort((a,b)=>b[1]-a[1]).slice(0,5);

  const evoBadge = evo === null ? '<span style="color:#999;font-size:12px">—</span>'
    : `<span style="color:${evo>=0?'#16a34a':'#dc2626'};font-size:12px;font-weight:700;white-space:nowrap">${evo>=0?'▲':'▼'} ${Math.abs(evo)}%</span>`;

  // ★ Format compact des gros montants : 8352 → "8.4 k€" pour ne pas déborder
  // des cartes KPI étroites sur mobile. Au-delà de 100k → "127 k€". En dessous
  // de 1000 → "835€" brut.
  const fmtMontant = (n) => {
    const v = Math.round(n || 0);
    if (Math.abs(v) >= 100000) return Math.round(v/1000) + ' k€';
    if (Math.abs(v) >= 10000)  return (v/1000).toFixed(1) + ' k€';
    return v + '€';
  };

  const ligneListe = (arr, unite) => arr.length
    ? arr.map(([nom,val],i)=>`<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #f4f4f5">
        <div style="width:22px;height:22px;border-radius:50%;background:${i===0?'#fef3c7':'#f4f4f5'};color:${i===0?'#b8860b':'#666'};font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0">${i+1}</div>
        <div style="flex:1;min-width:0;font-size:13px;font-weight:600;color:#222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(nom)}</div>
        <div style="font-size:13px;font-weight:800;color:#b8860b;flex-shrink:0">${fmtMontant(val)}</div>
      </div>`).join('')
    : '<div style="color:#999;font-size:12px;padding:8px 0">Aucune donnée ce mois</div>';

  box.innerHTML = `
    <!-- 3 KPI responsive : auto-fit → se réorganisent selon la largeur dispo.
         Sur mobile étroit elles s'empilent, sur desktop elles tiennent en ligne. -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:18px">
      <div class="sec" style="padding:14px 16px;min-width:0">
        <div style="font-size:11px;color:#777;font-weight:600;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.3px">CA vs mois dernier</div>
        <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
          <div style="font-family:'Inter',sans-serif;font-size:22px;font-weight:800;color:#111;line-height:1.1;word-break:keep-all">${fmtMontant(caCour)}</div>
          ${evoBadge}
        </div>
        <div style="font-size:11px;color:#999;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Mois dernier : ${fmtMontant(caPrec)}</div>
      </div>
      <div class="sec" style="padding:14px 16px;min-width:0">
        <div style="font-size:11px;color:#777;font-weight:600;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.3px">Panier moyen</div>
        <div style="font-family:'Inter',sans-serif;font-size:22px;font-weight:800;color:#111;line-height:1.1">${fmtMontant(panier)}</div>
        <div style="font-size:11px;color:#999;margin-top:4px">${termCour.length} course(s) terminée(s)</div>
      </div>
      <div class="sec" style="padding:14px 16px;min-width:0">
        <div style="font-size:11px;color:#777;font-weight:600;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.3px">No-show / Annulations</div>
        <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">
          <div style="font-family:'Inter',sans-serif;font-size:22px;font-weight:800;color:${tauxNoshow>10?'#dc2626':'#111'};line-height:1.1">${tauxNoshow}%</div>
          <div style="font-size:11px;color:#999">no-show</div>
        </div>
        <div style="font-size:11px;color:#999;margin-top:4px">${noshow} no-show · ${annul} annulée${annul>1?'s':''}</div>
      </div>
    </div>
    <!-- Top clients + Top chauffeurs : se place sur 2 colonnes si place dispo,
         sinon sur 1 colonne (empilés sur mobile). -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-bottom:18px">
      <div class="sec" style="padding:14px 16px;min-width:0">
        <div class="sec-t" style="margin-bottom:10px;font-size:14px"><i class="fas fa-crown" style="color:#b8860b"></i> Top clients ce mois</div>
        ${ligneListe(topClients,'€')}
      </div>
      <div class="sec" style="padding:14px 16px;min-width:0">
        <div class="sec-t" style="margin-bottom:10px;font-size:14px"><i class="fas fa-id-card" style="color:#b8860b"></i> Top chauffeurs ce mois</div>
        ${ligneListe(topCh,'€')}
      </div>
    </div>`;
}

// ─── bloc d'origine : lignes 16373 à 16519 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════
// DASHBOARD DIRIGEANT
// ══════════════════════════════════════════
function renderDirigeant() {
  const period = document.getElementById('dir-period')?.value||'month';
  const chFilter = document.getElementById('dir-chauff-filter')?.value||'';

  // Populate chauffeur filter
  const sel = document.getElementById('dir-chauff-filter');
  if(sel && sel.options.length <= 1) {
    chActifs().forEach(c=>{
      const opt=document.createElement('option');
      opt.value=c.prenom+(c.nom?' '+c.nom:'');
      opt.textContent=c.prenom+(c.nom?' '+c.nom:'');
      sel.appendChild(opt);
    });
  }

  // Filter by period
  const now = new Date();
  let filtered = D.courses.filter(c=>c.statut==='terminee');
  if(chFilter) filtered = filtered.filter(c=>c.chauffeur===chFilter);
  filtered = filtered.filter(c=>{
    if(!c.datetime) return false;
    const d = new Date(c.datetime);
    if(period==='month') return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();
    if(period==='quarter') {
      const q = Math.floor(now.getMonth()/3);
      return Math.floor(d.getMonth()/3)===q&&d.getFullYear()===now.getFullYear();
    }
    if(period==='year') return d.getFullYear()===now.getFullYear();
    return true;
  });

  const totalCA = filtered.reduce((s,c)=>s+(parseFloat(c.prix)||0),0);
  const moy = filtered.length ? totalCA/filtered.length : 0;
  const allTerminees = D.courses.filter(c=>c.statut==='terminee').length;
  const tx = D.courses.length ? ((allTerminees/D.courses.length)*100).toFixed(0) : 0;

  // Previous period for comparison
  const prevFiltered = D.courses.filter(c=>{
    if(c.statut!=='terminee'||!c.datetime) return false;
    const d = new Date(c.datetime);
    if(period==='month'){const pm=now.getMonth()-1;const py=pm<0?now.getFullYear()-1:now.getFullYear();return d.getMonth()===(pm+12)%12&&d.getFullYear()===py;}
    return false;
  });
  const prevCA = prevFiltered.reduce((s,c)=>s+(parseFloat(c.prix)||0),0);
  const diff = prevCA ? (((totalCA-prevCA)/prevCA)*100).toFixed(0) : null;

  const e1=document.getElementById('dir-ca-total');const e2=document.getElementById('dir-total');const e3=document.getElementById('dir-tx');const e4=document.getElementById('dir-moy');
  const es1=document.getElementById('dir-ca-sub');const es2=document.getElementById('dir-total-sub');
  if(e1)e1.textContent=totalCA.toFixed(0)+'€';
  if(e2)e2.textContent=filtered.length;
  if(e3)e3.textContent=tx+'%';
  if(e4)e4.textContent=moy.toFixed(0)+'€';
  if(es1&&diff)es1.innerHTML=`<span style="color:${diff>=0?'var(--green)':'var(--red)'}">${diff>=0?'+':''}${diff}% vs mois préc.</span>`;
  if(es2)es2.textContent=`Sur ${D.courses.length} total`;

  // CA par chauffeur
  const byChauff = {};
  filtered.forEach(c=>{if(c.chauffeur){if(!byChauff[c.chauffeur])byChauff[c.chauffeur]={ca:0,nb:0};byChauff[c.chauffeur].ca+=(parseFloat(c.prix)||0);byChauff[c.chauffeur].nb++;}});
  const topChauff = Object.entries(byChauff).sort((a,b)=>b[1].ca-a[1].ca);
  const maxCA = topChauff[0]?.[1]?.ca||1;
  const bcEl = document.getElementById('dir-by-chauff');
  if(bcEl) bcEl.innerHTML = topChauff.length ? topChauff.map(([name,d])=>`
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <div style="font-size:12px;font-weight:600">${E(name)}</div>
        <div style="display:flex;gap:8px;align-items:center">
          <span style="font-size:10px;color:var(--muted)">${d.nb} course${d.nb!==1?'s':''}</span>
          <span class="text-gold fw7 ff-syne" style="font-size:13px">${d.ca.toFixed(0)}€</span>
        </div>
      </div>
      <div class="prog"><div class="prog-fill" style="width:${((d.ca/maxCA)*100).toFixed(0)}%;background:linear-gradient(90deg,var(--gold),var(--orange))"></div></div>
    </div>`).join('') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';

  // CA par catégorie
  const byCat = {};
  filtered.forEach(c=>{const cat=c.cat||'autre';if(!byCat[cat])byCat[cat]=0;byCat[cat]+=(parseFloat(c.prix)||0);});
  const catNames = {cdg:'✈️ CDG',orly:'✈️ Orly',disney:'🏰 Disney',paris:'🗼 Paris',gare:'🚉 Gare',corporate:'🏢 Corporate',autre:'📍 Autre'};
  const topCat = Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const maxCat = topCat[0]?.[1]||1;
  const bcatEl = document.getElementById('dir-by-cat');
  if(bcatEl) bcatEl.innerHTML = topCat.length ? topCat.map(([cat,ca])=>`
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <div style="font-size:12px;font-weight:600">${catNames[cat]||cat}</div>
        <span class="text-gold fw7 ff-syne" style="font-size:13px">${ca.toFixed(0)}€</span>
      </div>
      <div class="prog"><div class="prog-fill" style="width:${((ca/maxCat)*100).toFixed(0)}%;background:linear-gradient(90deg,var(--blue),var(--purple))"></div></div>
    </div>`).join('') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';

  // Top clients
  const byClient = {};
  filtered.forEach(c=>{if(c.client){if(!byClient[c.client])byClient[c.client]=0;byClient[c.client]+=(parseFloat(c.prix)||0);}});
  const topClients = Object.entries(byClient).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const tcEl = document.getElementById('dir-by-client');
  if(tcEl) tcEl.innerHTML = topClients.length ? topClients.map(([name,ca],i)=>`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
      <div style="width:22px;height:22px;border-radius:50%;background:${['var(--gold)','var(--muted2)','var(--orange)','var(--blue)','var(--purple)','var(--green)'][i]||'var(--muted)'};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff;flex-shrink:0">${i+1}</div>
      <div style="flex:1;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(name)}</div>
      <div class="text-gold fw7 ff-syne" style="font-size:12px">${ca.toFixed(0)}€</div>
    </div>`).join('') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';

  // Top destinations
  const byDest = {};
  filtered.forEach(c=>{
    const dest = (c.arrivee||c.duree||'').trim();
    if(dest && dest!=='—'){if(!byDest[dest])byDest[dest]={nb:0,ca:0};byDest[dest].nb++;byDest[dest].ca+=(parseFloat(c.prix)||0);}
  });
  const topDest = Object.entries(byDest).sort((a,b)=>b[1].nb-a[1].nb).slice(0,6);
  const tdEl = document.getElementById('dir-top-dest');
  if(tdEl) tdEl.innerHTML = topDest.length ? topDest.map(([name,d],i)=>`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
      <div style="width:22px;height:22px;border-radius:50%;background:${['var(--gold)','var(--muted2)','var(--orange)','var(--blue)','var(--purple)','var(--green)'][i]||'var(--muted)'};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff;flex-shrink:0">${i+1}</div>
      <div style="flex:1;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">📍 ${E(name)}</div>
      <div style="font-size:11px;color:var(--muted)">${d.nb}×</div>
    </div>`).join('') : '<div style="color:var(--muted);font-size:12px">Aucune donnée</div>';

  // Chart mensuel
  setTimeout(()=>{
    const canvas = document.getElementById('chart-dirigeant');
    if(!canvas||!canvas.getContext) return;
    canvas.width=canvas.offsetWidth||500; canvas.height=canvas.offsetHeight||200;
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const months=['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
    const mData=months.map((_,i)=>D.courses.filter(c=>c.statut==='terminee'&&c.datetime&&new Date(c.datetime).getMonth()===i&&new Date(c.datetime).getFullYear()===now.getFullYear()).reduce((s,c)=>s+(parseFloat(c.prix)||0),0));
    const w=canvas.width,h=canvas.height,pad={t:16,r:14,b:34,l:52};
    const cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;
    const max=Math.max(...mData,1);
    ctx.strokeStyle='rgba(255,255,255,0.05)';ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const y=pad.t+ch-(ch/4)*i;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+cw,y);ctx.stroke();ctx.fillStyle='rgba(90,93,101,0.7)';ctx.font='9px Inter';ctx.textAlign='right';ctx.fillText(Math.round(max/4*i)+'€',pad.l-4,y+3);}
    const bw=cw/12*0.6,gap=cw/12;
    mData.forEach((val,i)=>{
      const x=pad.l+gap*i+gap/2-bw/2;const bh=(val/max)*ch;const y=pad.t+ch-bh;
      const isCur=i===now.getMonth();
      const grad=ctx.createLinearGradient(0,y,0,y+bh);
      grad.addColorStop(0,isCur?'rgba(201,168,76,0.95)':'rgba(91,156,246,0.7)');
      grad.addColorStop(1,isCur?'rgba(201,168,76,0.2)':'rgba(91,156,246,0.1)');
      ctx.fillStyle=grad;ctx.fillRect(x,y,bw,bh);
      ctx.fillStyle='rgba(90,93,101,0.8)';ctx.font='8px Inter';ctx.textAlign='center';ctx.fillText(months[i].slice(0,3),x+bw/2,h-pad.b+12);
      if(val>0){ctx.fillStyle=isCur?'rgba(201,168,76,0.9)':'rgba(91,156,246,0.9)';ctx.font='bold 8px Inter';ctx.fillText(val.toFixed(0)+'€',x+bw/2,y-4);}
    });
  }, 150);
}

// ─── bloc d'origine : lignes 16520 à 16620 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════
// REVENUS CHAUFFEUR
// ══════════════════════════════════════════
function renderRevenus() {
  if(SESSION.role!=='chauffeur') return;
  populateDriverInvoiceMonths();
  const name = SESSION.name;
  // Inclure les courses archivées (déplacées hors de /courses après 30 j) pour
  // que le total et l'historique des gains restent complets. Chargées une seule
  // fois par session, en tâche de fond, puis fusionnées.
  ensureArchiveLoaded();
  const archived = (window._archiveCache||[]).filter(c=>c.chauffeur===name&&c.statut==='terminee');
  const live = D.courses.filter(c=>c.chauffeur===name&&c.statut==='terminee');
  const seen = new Set(live.map(c=>c._id));
  const mine = live.concat(archived.filter(c=>!seen.has(c._id)));
  const now = new Date();
  // Gain réel = prix chauffeur + supplément d'attente (cohérent avec la facture)
  const myPrice = c => gainChauffeur(c);

  const startWeek = new Date(now);
  startWeek.setDate(now.getDate()-now.getDay());
  startWeek.setHours(0,0,0,0);
  const weekCA = mine.filter(c=>new Date(c.datetime)>=startWeek).reduce((s,c)=>s+myPrice(c),0);
  const monthCA = mine.filter(c=>new Date(c.datetime).getMonth()===now.getMonth()&&new Date(c.datetime).getFullYear()===now.getFullYear()).reduce((s,c)=>s+myPrice(c),0);
  const totalCA = mine.reduce((s,c)=>s+myPrice(c),0);

  const e1=document.getElementById('rev-week');const e2=document.getElementById('rev-month');const e3=document.getElementById('rev-total');
  if(e1)e1.textContent=weekCA.toFixed(0)+'€';
  if(e2)e2.textContent=monthCA.toFixed(0)+'€';
  if(e3)e3.textContent=totalCA.toFixed(0)+'€';

  const tb = document.getElementById('tb-rev-detail');
  if(tb){
    const recent = mine.sort((a,b)=>new Date(b.datetime)-new Date(a.datetime)).slice(0,30);
    const commOf = c => (c.commissionPAB!=null && c.commissionPAB!=='') ? parseFloat(c.commissionPAB)||0 : (parseFloat(c.marge)||0);
    const totalReverser = mine.filter(c=>c.payMode==='direct').reduce((s,c)=>s+commOf(c),0);
    const elR = document.getElementById('rev-reverser');
    if(elR) elR.textContent = totalReverser.toFixed(2)+'€';
    const elRM = document.getElementById('rev-reverser-marque'); if(elRM && window.nomMarque) elRM.textContent = window.nomMarque();   // c71
    tb.innerHTML = recent.map(c=>{
      const mp = myPrice(c);
      const _w = (typeof calcWaitFees==='function') ? calcWaitFees(c) : null;
      const _waitCh = _w && _w.chauffeurFee>0 ? _w.chauffeurFee : 0;
      const isDirect = c.payMode==='direct';
      const reverser = isDirect ? commOf(c).toFixed(2)+'€' : '—';
      return `<tr style="${isDirect?'background:rgba(240,147,74,0.05)':''}">
        <td style="font-size:11px">${fdt(c.datetime)}</td>
        <td style="font-size:12px;font-weight:600">${E(c.client||'—')}</td>
        <td>${tBdg(c.type)}</td>
        <td style="font-size:11px">${(c.depart||c.lieu||'').slice(0,20)} → ${(c.arrivee||c.duree||'').slice(0,15)}</td>
        <td class="text-gold fw7">${mp>0?mp.toFixed(0)+'€':'—'}${_waitCh>0?`<br><span style="font-size:9px;color:#0891b2;font-weight:600">dont attente +${_waitCh}€</span>`:''}</td>
        <td>${isDirect?'<span class="bdg bdg-orange">🚗 Direct</span>':'<span class="bdg bdg-blue">🏢 MOBILEA</span>'}</td>
        <td style="color:var(--orange);font-weight:700">${reverser}</td>
        <td>${sBdg(c.statut)}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="8" class="t-empty"><i class="fas fa-chart-line"></i><p>Aucune course terminée</p></td></tr>';
  }

  setTimeout(()=>{
    drawRevChart('chart-rev-week', getWeeklyData(mine, myPrice), 'S');
    drawRevChart('chart-rev-month', getMonthlyData(mine, myPrice), 'M');
  }, 100);
}

function getWeeklyData(mine, priceFunc) {
  const pf = priceFunc || (c=>gainChauffeur(c));
  const now = new Date();
  const weeks = [];
  for(let i=7;i>=0;i--){
    const d=new Date(now);d.setDate(now.getDate()-i*7);
    const start=new Date(d);start.setDate(d.getDate()-d.getDay());start.setHours(0,0,0,0);
    const end=new Date(start);end.setDate(start.getDate()+7);
    weeks.push({label:`S${8-i}`,val:mine.filter(c=>{const dt=new Date(c.datetime);return dt>=start&&dt<end;}).reduce((s,c)=>s+pf(c),0)});
  }
  return weeks;
}

function getMonthlyData(mine, priceFunc) {
  const pf = priceFunc || (c=>gainChauffeur(c));
  const now = new Date();
  const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
  return months.map((lbl,i)=>({label:lbl,val:mine.filter(c=>new Date(c.datetime).getMonth()===i&&new Date(c.datetime).getFullYear()===now.getFullYear()).reduce((s,c)=>s+pf(c),0)}));
}

function drawRevChart(id, data, prefix) {
  const canvas=document.getElementById(id);if(!canvas||!canvas.getContext)return;
  canvas.width=canvas.offsetWidth||400;canvas.height=canvas.offsetHeight||180;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
  const w=canvas.width,h=canvas.height,pad={t:14,r:10,b:28,l:44};
  const cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;
  const max=Math.max(...data.map(d=>d.val),1);
  const bw=cw/data.length*0.55,gap=cw/data.length;
  ctx.strokeStyle='rgba(255,255,255,0.05)';ctx.lineWidth=1;
  for(let i=0;i<=3;i++){const y=pad.t+ch-(ch/3)*i;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+cw,y);ctx.stroke();ctx.fillStyle='rgba(90,93,101,0.6)';ctx.font='8px Inter';ctx.textAlign='right';ctx.fillText(Math.round(max/3*i)+'€',pad.l-3,y+3);}
  data.forEach((d,i)=>{
    const x=pad.l+gap*i+gap/2-bw/2;const bh=(d.val/max)*ch;const y=pad.t+ch-bh;
    const grad=ctx.createLinearGradient(0,y,0,y+bh);grad.addColorStop(0,'rgba(46,204,138,0.85)');grad.addColorStop(1,'rgba(46,204,138,0.1)');
    ctx.fillStyle=grad;ctx.fillRect(x,y,bw,bh);
    ctx.fillStyle='rgba(90,93,101,0.7)';ctx.font='7px Inter';ctx.textAlign='center';ctx.fillText(d.label,x+bw/2,h-pad.b+11);
  });
}

// ─── bloc d'origine : lignes 16621 à 16656 de app.js (version du 14/12/2026, 14 modules) ───
// ══════════════════════════════════════════
// RÉSERVATIONS CLIENTS
// ══════════════════════════════════════════
function renderReservations() {
  const list = document.getElementById('res-list');
  const cnt = document.getElementById('res-count');
  if(!list) return;
  const reservations = D.courses.filter(c=>c.source==='client'&&c.statut==='nouvelle');
  if(cnt) cnt.textContent = reservations.length;
  if(!reservations.length){list.innerHTML='<div style="text-align:center;padding:30px;color:var(--muted)"><i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:10px;opacity:0.3"></i>Aucune demande en attente</div>';return;}
  list.innerHTML = reservations.map(c=>`
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);padding:14px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div style="font-family:'Inter',sans-serif;font-size:14px;font-weight:700">${E(c.client||'—')}</div>
        <span class="bdg bdg-orange">⏳ En attente</span>
      </div>
      <div style="font-size:12px;color:var(--muted2);margin-bottom:4px">📞 ${E(c.tel||'—')} • 📅 ${fdt(c.datetime)}</div>
      <div style="font-size:12px;margin-bottom:4px">📍 ${E(c.depart||'—')} → ${E(c.arrivee||'—')}</div>
      ${c.notes?`<div style="font-size:11px;color:var(--muted);margin-bottom:8px">📝 ${E(c.notes)}</div>`:''}
      <div style="display:flex;gap:7px;margin-top:10px">
        <button onclick="confirmReservation('${c._id}')" class="btn btn-g btn-sm"><i class="fas fa-check"></i> Confirmer</button>
        <button onclick="updStatut('${c._id}','annulee')" class="btn btn-d btn-sm"><i class="fas fa-times"></i> Refuser</button>
      </div>
    </div>`).join('');
}

window.confirmReservation = async function(id) {
  await fbUpdate('courses', id, {statut:'en_attente', confirmedAt:new Date().toISOString()});
  await addLog(`Réservation client confirmée : ${D.courses.find(c=>c._id===id)?.client||id}`, id);
  await loadAll();
  showToast('Réservation confirmée ✓');
};


// submitReservation supprimé — remplacé par le portail client

