// MOBILEA — module « App chauffeur : mes courses, mes gains, acceptation des réservations » (blocs du milieu de app.js), extrait le 14/12/2026.
// Contenu identique, déclarations seulement. Chargé après app.js, avant les modules précédents (ordre d'origine du fichier).
// app.js vérifie sa présence au démarrage (garde-fou général, MODULES_TEMOINS).
// ─── bloc d'origine : lignes 13558 à 14912 de app.js (version du 14/12/2026, 14 modules) ───
// ═══════════════════════════════════════════════════════════════════════
// ── PANNEAU "MES GAINS" DÉTAILLÉ (chauffeur) ──
// Vue jour / semaine / mois des courses terminées et des revenus associés.
// ═══════════════════════════════════════════════════════════════════════
window.openDriverEarnings = function() {
  if(SESSION.voirPrix === false) { showToast('L\'affichage des montants est désactivé pour votre compte', true); return; }
  document.getElementById('driver-earnings-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'driver-earnings-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.6);display:flex;align-items:flex-end;justify-content:center';
  overlay.innerHTML = `
    <div style="background:#f5f6f8;border-radius:20px 20px 0 0;padding:20px;max-width:480px;width:100%;max-height:88vh;overflow-y:auto">
      <div style="width:36px;height:4px;background:#ccc;border-radius:2px;margin:0 auto 16px"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div style="font-family:'Inter',sans-serif;font-size:19px;font-weight:800;color:#111">💰 Mes gains</div>
        <button onclick="document.getElementById('driver-earnings-overlay').remove()" style="background:none;border:none;font-size:22px;color:#999;cursor:pointer">✕</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:16px">
        <button onclick="switchEarningsPeriod('day',this)" class="earn-period-btn" style="flex:1;padding:10px;border:2px solid #b8860b;background:#b8860b;border-radius:10px;font-family:'Inter',sans-serif;font-size:13px;font-weight:700;cursor:pointer;color:#fff">Aujourd'hui</button>
        <button onclick="switchEarningsPeriod('week',this)" class="earn-period-btn" style="flex:1;padding:10px;border:2px solid #e0e3e8;background:#fff;border-radius:10px;font-family:'Inter',sans-serif;font-size:13px;font-weight:700;cursor:pointer;color:#777">Semaine</button>
        <button onclick="switchEarningsPeriod('month',this)" class="earn-period-btn" style="flex:1;padding:10px;border:2px solid #e0e3e8;background:#fff;border-radius:10px;font-family:'Inter',sans-serif;font-size:13px;font-weight:700;cursor:pointer;color:#777">Mois</button>
      </div>
      <div id="earnings-content"></div>
    </div>`;
  document.body.appendChild(overlay);
  window._earnPeriod = 'day';
  window._earnOffset = 0;
  renderEarningsPeriod('day');
};

window.switchEarningsPeriod = function(period, btn) {
  document.querySelectorAll('.earn-period-btn').forEach(b=>{
    b.style.background='#fff'; b.style.borderColor='#e0e3e8'; b.style.color='#777';
  });
  btn.style.background='#b8860b'; btn.style.borderColor='#b8860b'; btn.style.color='#fff';
  window._earnPeriod = period;
  window._earnOffset = 0;
  renderEarningsPeriod(period, 0);
};

// Navigation entre périodes (semaine passée / mois dernier, etc.)
window.navEarnings = function(dir) {
  const period = window._earnPeriod || 'day';
  if(period==='day') return; // pas de navigation pour aujourd'hui
  let off = (window._earnOffset||0) + dir;
  if(off > 0) off = 0; // pas de futur
  window._earnOffset = off;
  renderEarningsPeriod(period, off);
};

function renderEarningsPeriod(period, offset) {
  offset = offset || 0;
  window._earnPeriod = period;
  window._earnOffset = offset;
  const name = SESSION.name;
  const now = new Date();
  const mine = D.courses.filter(c=>c.chauffeur===name && ['terminee','payee'].includes(c.statut));

  let filtered, periodLabel, navLabel = '';
  if(period==='day') {
    const today = now.toDateString();
    filtered = mine.filter(c=>c.datetime && new Date(c.datetime).toDateString()===today);
    periodLabel = "aujourd'hui";
  } else if(period==='week') {
    const weekStart = new Date(now); weekStart.setDate(now.getDate()-((now.getDay()+6)%7)+offset*7); weekStart.setHours(0,0,0,0);
    const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate()+7);
    filtered = mine.filter(c=>{ if(!c.datetime) return false; const d=new Date(c.datetime); return d>=weekStart && d<weekEnd; });
    periodLabel = offset===0 ? "cette semaine" : (offset===-1 ? "la semaine dernière" : "cette semaine-là");
    const fmtD = d=>d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'});
    const lastDay = new Date(weekEnd); lastDay.setDate(weekEnd.getDate()-1);
    navLabel = fmtD(weekStart)+' – '+fmtD(lastDay);
  } else {
    const mStart = new Date(now.getFullYear(), now.getMonth()+offset, 1);
    const mEnd = new Date(now.getFullYear(), now.getMonth()+offset+1, 1);
    filtered = mine.filter(c=>{ if(!c.datetime) return false; const d=new Date(c.datetime); return d>=mStart && d<mEnd; });
    periodLabel = offset===0 ? "ce mois" : (offset===-1 ? "le mois dernier" : "ce mois-là");
    navLabel = mStart.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  }

  const total = filtered.reduce((s,c)=>s+gainChauffeur(c),0);
  const nbCourses = filtered.length;
  const moyenne = nbCourses ? total/nbCourses : 0;
  const fmt = p => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(p||0);

  // Découpage transferts / MAD
  const nbMad = filtered.filter(c=>c.type==='mad').length;
  const caMad = filtered.filter(c=>c.type==='mad').reduce((s,c)=>s+gainChauffeur(c),0);
  const nbTransferts = nbCourses - nbMad;
  const caTransferts = total - caMad;

  // Graphique par jour — couvre toute la période sélectionnée.
  // jour → 7 derniers jours ; semaine → lundi→dimanche ; mois → tous les jours du mois.
  const jours = [];
  let chartTitle = '7 derniers jours';
  if(period==='week') {
    const ws = new Date(now); ws.setDate(now.getDate()-((now.getDay()+6)%7)+offset*7); ws.setHours(0,0,0,0);
    for(let i=0;i<7;i++){
      const d = new Date(ws); d.setDate(ws.getDate()+i); d.setHours(0,0,0,0);
      const dStr = d.toDateString();
      const gainJour = mine.filter(c=>c.datetime && new Date(c.datetime).toDateString()===dStr).reduce((s,c)=>s+gainChauffeur(c),0);
      jours.push({ label:['D','L','M','M','J','V','S'][d.getDay()], date:d.getDate(), val:gainJour });
    }
    chartTitle = 'Toute la semaine';
  } else if(period==='month') {
    const mStart = new Date(now.getFullYear(), now.getMonth()+offset, 1);
    const nbDays = new Date(now.getFullYear(), now.getMonth()+offset+1, 0).getDate();
    for(let i=0;i<nbDays;i++){
      const d = new Date(mStart); d.setDate(1+i); d.setHours(0,0,0,0);
      const dStr = d.toDateString();
      const gainJour = mine.filter(c=>c.datetime && new Date(c.datetime).toDateString()===dStr).reduce((s,c)=>s+gainChauffeur(c),0);
      jours.push({ label:String(d.getDate()), date:d.getDate(), val:gainJour });
    }
    chartTitle = 'Tout le mois';
  } else {
    let refEnd = new Date(now); refEnd.setHours(0,0,0,0);
    for(let i=6;i>=0;i--){
      const d = new Date(refEnd); d.setDate(refEnd.getDate()-i); d.setHours(0,0,0,0);
      const dStr = d.toDateString();
      const gainJour = mine.filter(c=>c.datetime && new Date(c.datetime).toDateString()===dStr).reduce((s,c)=>s+gainChauffeur(c),0);
      jours.push({ label:['D','L','M','M','J','V','S'][d.getDay()], date:d.getDate(), val:gainJour });
    }
  }
  const maxJour = Math.max(...jours.map(j=>j.val), 1);
  const meilleurJourVal = Math.max(...jours.map(j=>j.val), 0);
  const denseChart = jours.length > 10; // mois : beaucoup de barres
  const graphHtml = '<div style="background:#fff;border:1px solid #e8eaed;border-radius:14px;padding:16px 14px 12px;margin-bottom:16px">'
    + '<div style="font-size:11px;color:#777;font-weight:600;margin-bottom:12px">'+chartTitle+'</div>'
    + '<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:'+(denseChart?'2px':'6px')+';height:90px">'
    + jours.map(j=>{
        const h = Math.round((j.val/maxJour)*70);
        const estMax = j.val===meilleurJourVal && j.val>0;
        const showVal = j.val>0 && !denseChart;
        return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0">'
          + (showVal?'<div style="font-size:9px;color:#b8860b;font-weight:700">'+Math.round(j.val)+'</div>':'<div style="font-size:9px;color:transparent">0</div>')
          + '<div style="width:100%;'+(denseChart?'':'max-width:26px;')+'height:'+Math.max(h,3)+'px;background:'+(estMax?'linear-gradient(180deg,#16a34a,#22c55e)':'linear-gradient(180deg,#d4a933,#b8860b)')+';border-radius:'+(denseChart?'2px':'5px')+'"></div>'
          + (denseChart
              ? (j.date%5===0 || j.date===1 ? '<div style="font-size:8px;color:#999;font-weight:600">'+j.date+'</div>' : '<div style="font-size:8px;color:transparent">.</div>')
              : '<div style="font-size:10px;color:#999;font-weight:600">'+j.label+'</div>')
          + '</div>';
      }).join('')
    + '</div></div>';





  const content = document.getElementById('earnings-content');
  if(!content) return;

  const listHtml = filtered.length ? filtered
    .sort((a,b)=>(b.datetime||'').localeCompare(a.datetime||''))
    .map(c=>{
      const d = c.datetime?parseLocalDT(c.datetime).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',timeZone:'UTC'}):'';
      const h = c.datetime?.slice(11,16)||'';
      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#fff;border:1px solid #e8eaed;border-radius:10px;margin-bottom:8px">
        <div style="min-width:0;flex:1">
          <div style="font-size:13px;font-weight:700;color:#111">${E(c.client||'—')}</div>
          <div style="font-size:11px;color:#888;margin-top:2px">${d} ${h} • ${E((c.depart||c.lieu||'').slice(0,25))} &rarr; ${E((c.arrivee||c.duree||'').slice(0,25))}</div>
        </div>
        <div style="font-size:15px;font-weight:800;color:#b8860b;flex-shrink:0;margin-left:10px">${SESSION.voirPrix===false?'—':fmt(c.prixChauffeur)}</div>
      </div>`;
    }).join('') : '<div style="text-align:center;padding:30px;color:#999;font-size:13px">Aucune course terminée '+periodLabel+'</div>';

  const showNav = (period==='week' || period==='month');
  const atCurrent = offset===0;
  const navHtml = showNav ? `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
      <button onclick="navEarnings(-1)" style="width:38px;height:38px;border-radius:10px;border:1px solid #e0e3e8;background:#fff;font-size:18px;color:#b8860b;cursor:pointer;font-weight:800">‹</button>
      <div style="text-align:center">
        <div style="font-size:14px;font-weight:800;font-family:'Inter',sans-serif;color:#111;text-transform:capitalize">${navLabel}</div>
        <div style="font-size:10px;color:#999;margin-top:1px">${atCurrent?(period==='week'?'Semaine en cours':'Mois en cours'):'Glissez ← → pour naviguer'}</div>
      </div>
      <button onclick="navEarnings(1)" ${atCurrent?'disabled':''} style="width:38px;height:38px;border-radius:10px;border:1px solid #e0e3e8;background:${atCurrent?'#f0f0f0':'#fff'};font-size:18px;color:${atCurrent?'#ccc':'#b8860b'};cursor:${atCurrent?'not-allowed':'pointer'};font-weight:800">›</button>
    </div>` : '';

  content.innerHTML = `
    ${navHtml}
    <div style="background:linear-gradient(135deg,#b8860b,#d4a933);border-radius:14px;padding:18px;margin-bottom:16px;text-align:center;box-shadow:0 4px 14px rgba(184,134,11,0.3)">
      <div style="font-size:12px;color:rgba(255,255,255,0.85);margin-bottom:4px">Total ${periodLabel}</div>
      <div style="font-size:34px;font-weight:800;font-family:'Inter',sans-serif;color:#fff">${fmt(total)}</div>
      ${nbCourses?`<div style="font-size:12px;color:rgba(255,255,255,0.9);margin-top:6px">🚗 ${nbTransferts} transfert(s) · ${fmt(caTransferts)}  |  ⏱ ${nbMad} MAD · ${fmt(caMad)}</div>`:''}
    </div>
    ${graphHtml}
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:18px">
      <div style="background:#fff;border:1px solid #e8eaed;border-radius:12px;padding:13px 8px;text-align:center">
        <div style="font-size:20px;font-weight:800;font-family:'Inter',sans-serif;color:#111">${nbCourses}</div>
        <div style="font-size:10px;color:#777;margin-top:2px">Course${nbCourses>1?'s':''}</div>
      </div>
      <div style="background:#fff;border:1px solid #e8eaed;border-radius:12px;padding:13px 8px;text-align:center">
        <div style="font-size:20px;font-weight:800;font-family:'Inter',sans-serif;color:#111">${fmt(moyenne)}</div>
        <div style="font-size:10px;color:#777;margin-top:2px">Moy. / course</div>
      </div>
      <div style="background:#fff;border:1px solid #e8eaed;border-radius:12px;padding:13px 8px;text-align:center">
        <div style="font-size:20px;font-weight:800;font-family:'Inter',sans-serif;color:#16a34a">${fmt(meilleurJourVal)}</div>
        <div style="font-size:10px;color:#777;margin-top:2px">Meilleur jour</div>
      </div>
    </div>
    <div style="font-size:12px;color:#777;font-weight:600;margin-bottom:10px">Détail des courses</div>
    ${listHtml}`;

  // Swipe gauche/droite pour naviguer (semaine/mois uniquement)
  if(period==='week' || period==='month') {
    let sx=0, sy=0, tracking=false;
    content.ontouchstart = e=>{ const t=e.changedTouches[0]; sx=t.clientX; sy=t.clientY; tracking=true; };
    content.ontouchend = e=>{
      if(!tracking) return; tracking=false;
      const t=e.changedTouches[0];
      const dx=t.clientX-sx, dy=t.clientY-sy;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5) {
        // swipe droite → période précédente ; swipe gauche → période suivante
        navEarnings(dx>0 ? -1 : 1);
      }
    };
  } else {
    content.ontouchstart = null; content.ontouchend = null;
  }
}

// Extrait une adresse précise depuis les notes/instructions d'une course.
// Les réservations importées mettent parfois l'adresse complète dans les
// instructions ("Infos arrivée aller : La Réserve Paris - 42 Av. Gabriel...")
// alors que le champ arrivée ne contient qu'une ville ("Paris"). On récupère
// alors la vraie adresse pour que le GPS envoie le chauffeur au bon endroit.
function extractAddrFromNotes(notes, sens) {
  if(!notes) return '';
  // sens = 'arrivee' → cherche "Infos arrivée aller", sinon "Infos départ aller"
  const labels = sens==='arrivee'
    ? ['infos arrivée aller', 'infos arrivee aller', 'infos arrivée', 'infos arrivee', 'arrivée :', 'destination :']
    : ['infos départ aller', 'infos depart aller', 'infos départ', 'infos depart', 'départ :', 'depart :'];
  const low = notes.toLowerCase();
  for(const lab of labels) {
    const i = low.indexOf(lab);
    if(i !== -1) {
      // Prendre le texte après le label jusqu'au prochain séparateur " / " ou fin
      let after = notes.slice(i + lab.length).replace(/^[\s:]+/, '');
      // Couper au prochain " / Xxx :" (nouveau champ) ou fin de ligne
      const cut = after.search(/\s\/\s[^/]*?:/);
      if(cut !== -1) after = after.slice(0, cut);
      after = after.replace(/\s*\/\s*$/, '').trim();
      if(after.length > 3) return after;
    }
  }
  return '';
}

// Choisit la meilleure adresse : le champ dédié s'il est assez précis,
// sinon l'adresse extraite des instructions. Un champ trop court (une seule
// ville comme "Paris") est considéré comme imprécis.
function bestNavAddress(fieldAddr, notes, sens) {
  const f = (fieldAddr||'').trim();
  const fromNotes = extractAddrFromNotes(notes, sens);
  // Si le champ contient déjà un numéro de rue ou est assez long, on le garde.
  const hasStreet = /\d/.test(f) && f.length >= 8;
  if(hasStreet) return f;
  // Si l'adresse des notes est plus riche (contient un chiffre ou est plus longue), on la préfère.
  if(fromNotes && (/\d/.test(fromNotes) || fromNotes.length > f.length)) return fromNotes;
  return f || fromNotes;
}

// Une course est "paiement à bord" (le chauffeur encaisse le client) si :
//  - payMode === 'direct'  (courses créées par admin/dispatch), OU
//  - mode_paiement === 'onboard'  (courses créées par un client particulier)
function estPaiementABord(c) {
  return c && ((c.payMode === 'direct') || (c.mode_paiement === 'onboard'));
}

// Permet au chauffeur d'ouvrir rapidement la conversation avec le dispatch
// quand il est bloqué (course non terminée, besoin d'une intervention admin...).
// Utilisé par la bannière "🔒 Transfert verrouillé" affichée dans renderMesCourses.
window.ouvrirConvDispatchChauffeur = function() {
  try {
    if (typeof gp === 'function') gp('messagerie', document.querySelector('[data-p="messagerie"]'));
    // Ouvre la conv Support/Dispatch (openConv redirige automatiquement sur
    // le canal personnel du chauffeur : "support_drv_<id>")
    setTimeout(function(){
      try { window.openConv && window.openConv('admin_support', 'Dispatch', 'admin'); } catch(e){}
    }, 300);
  } catch(e) { console.warn('[ouvrirConvDispatchChauffeur]', e); }
};

function renderMesCourses() {
  if(SESSION.role!=='chauffeur') return;
  try { if(Array.isArray(D.courses)) D.courses = fileAppliquer('courses', D.courses); } catch(e){}
  setTimeout(function(){ try { mcSurlignerModifs(); } catch(e){} }, 0);
  try { if(typeof nchMaNote === 'function') nchMaNote(); } catch(e){}     // note globale donnée par les clients
  try { factRappelGerant(); } catch(e){}                                 // rappel « facture du mois passé » à partir du 10
  try { pbMessageChauffeur(); } catch(e){}                               // pourboire reçu par carte (une fois par pourboire)
  try { if(typeof pbPastilleChauffeur === 'function') pbPastilleChauffeur(); } catch(e){}   // c37 : pourboires à recevoir (net)
  const name = SESSION.name;

  // Masquer les prix/revenus si l'admin a désactivé "Voir les prix" pour ce chauffeur
  const canSeePrix = SESSION.voirPrix !== false;
  const caCard = document.getElementById('mc-ca-card');
  if(caCard) caCard.style.display = canSeePrix ? '' : 'none';
  const earnBtn = document.getElementById('mc-earnings-btn');
  if(earnBtn) earnBtn.style.display = canSeePrix ? '' : 'none';

  // ★ Filtre strict mais tolérant : courses VRAIMENT à ce chauffeur.
  // Avant on faisait `const mine = D.courses;` en se reposant sur loadAll(), mais
  // dans certains cas (chauffeur-gérant, offres partagées) toutes les courses du
  // planning fuyaient dans sa liste.
  const monNom = String(name||'').trim().toLowerCase();
  const monUid = SESSION && SESSION.uid;
  const monCid = SESSION && SESSION.chauffeurId;
  const mine = (D.courses||[]).filter(function(c){
    // Les offres ouvertes au réseau sont affichées DANS UNE SECTION SÉPARÉE
    // (offresOuvertes plus bas), on ne les met pas dans "mes courses"
    // SAUF si elles me sont spécifiquement ciblées.
    if(c.statut === 'offre_ouverte' || c.statut === 'offre_prioritaire') {
      if(c.offerChauffeurId && monCid && c.offerChauffeurId === monCid) return true;
      return false;
    }
    // Attribuée à moi par nom (tolérant à la casse / espaces)
    var nomC = String(c.chauffeur||'').trim().toLowerCase();
    if(nomC && nomC === monNom) return true;
    // Attribuée à moi par UID Firebase
    if(c.chauffeurUid && monUid && c.chauffeurUid === monUid) return true;
    // Attribuée à moi par chauffeurId (fiche)
    if(c.chauffeurId && monCid && c.chauffeurId === monCid) return true;
    // Offre urgente ciblée sur moi
    if(c.offerChauffeurId && monCid && c.offerChauffeurId === monCid) return true;
    return false;
  });
  const today = new Date().toDateString();

  const mois = new Date().getMonth();
  const yr = new Date().getFullYear();

  // Masquer l'onglet Historique si ce chauffeur n'y a pas accès
  const me = D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===name);
  const histBtn = document.getElementById('mc-tab-history');
  if(histBtn) {
    if(me && me.histAccess) {
      histBtn.style.display = '';
    } else {
      histBtn.style.display = 'none';
      // S'assurer qu'on reste sur l'onglet "en cours"
      const paneH = document.getElementById('mc-pane-history');
      const paneA = document.getElementById('mc-pane-active');
      if(paneH) paneH.style.display = 'none';
      if(paneA) paneA.style.display = 'block';
    }
  }

  // Update greeting
  const h = new Date().getHours();
  const greet = h<12?'Bonjour':'Bonsoir';
  const greetEl = document.getElementById('mc-greeting');
  const dateEl = document.getElementById('mc-date-now');
  if(greetEl) greetEl.textContent = `${greet}, ${SESSION.name.split(' ')[0]} 👋`;
  if(dateEl) dateEl.textContent = new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});

  // RÉCAP DU MATIN — afficher une seule fois par connexion
  if(!window._recapShown) {
    window._recapShown = true;
    const todayCourses = mine.filter(c=>
      new Date(c.datetime).toDateString()===today &&
      !['terminee','annulee','noshow','payee'].includes(c.statut)
    ).sort((a,b)=>(a.datetime||'').localeCompare(b.datetime||''));
    if(todayCourses.length > 0) {
      setTimeout(()=>showMorningRecap(todayCourses), 800);
    }
  }

  // Stats
  const e1=document.getElementById('mc-today');
  const e2=document.getElementById('mc-month');
  const e3=document.getElementById('mc-ca');
  if(e1) e1.textContent=mine.filter(c=>new Date(c.datetime).toDateString()===today).length;
  if(e2) e2.textContent=mine.filter(c=>['terminee','payee'].includes(c.statut)&&new Date(c.datetime).getMonth()===mois&&new Date(c.datetime).getFullYear()===yr).length;
  const ca=mine.filter(c=>['terminee','payee'].includes(c.statut)&&new Date(c.datetime).getMonth()===mois).reduce((s,c)=>s+gainChauffeur(c),0);
  if(e3) e3.textContent=ca.toFixed(0)+'€';

  const active = mine.filter(c=>!['terminee','annulee','noshow','payee','facturee'].includes(c.statut))
    .filter(c=>{
      // Ne pas afficher les anciens transferts : on garde les courses à venir
      // et celles de la journée (marge de 6h dans le passé pour une course en
      // cours de réalisation). Les plus anciennes restent dans l'Historique.
      if(!c.datetime) return true;
      const t = new Date(c.datetime).getTime();
      if(isNaN(t)) return true;
      return t >= (Date.now() - 6*60*60*1000);
    })
    .sort((a,b)=>{
      // Priorité : course active (en_route/sur_place/onboard/depose) en premier
      const activeStatuts = ['en_route','sur_place','onboard','depose'];
      const aActive = activeStatuts.includes(a.statut);
      const bActive = activeStatuts.includes(b.statut);
      if(aActive && !bActive) return -1;
      if(!aActive && bActive) return 1;
      // Ensuite par heure
      return new Date(a.datetime) - new Date(b.datetime);
    });

  const container = document.getElementById('mc-cards-list');
  if(!container) return;

  // ── RÉSERVATIONS À VENIR (prioritaires + ouvertes à tous) ──
  const _moiG = (typeof chPhotoMoi === 'function') ? chPhotoMoi() : null;                       // c54 : seulement les offres de ma gamme
  const offresOuvertes = (D.courses||[]).filter(c => (c.statut === 'offre_ouverte' || c.statut === 'offre_prioritaire') && !c.chauffeur
      && ((c.offerChauffeurId && SESSION.chauffeurId && c.offerChauffeurId === SESSION.chauffeurId) || gammeChauffeurRecoit((_moiG && _moiG.vehicule) || 'berline', c.vehicule)))
    .sort((a,b)=>(a.datetime||'').localeCompare(b.datetime||''));
  let offresHtml = '';
  if(offresOuvertes.length) {
    offresHtml = '<div style="margin-bottom:20px">'
      + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span style="font-size:18px">🙋</span><span style="font-family:Inter,sans-serif;font-size:16px;font-weight:800;color:#d97706">Réservations à prendre</span><span style="font-size:11px;background:#d97706;color:#fff;padding:2px 8px;border-radius:10px;font-weight:700">'+offresOuvertes.length+'</span></div>'
      + '<div style="font-size:11px;color:#999;margin-bottom:10px">Premier arrivé, premier servi — acceptez vite !</div>'
      + offresOuvertes.map(c => {
          // Carte simplifiee 3 lignes : Date/Heure — Depart/Arrivee — Vehicule+Prix
          // Pas d'infos passager / tel / boutons contact a ce stade (le chauffeur
          // n'a pas encore accepte). Tout est plus GROS pour meilleure lisibilite.
          const dt = c.datetime ? new Date(c.datetime).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : '';
          const canSeePrix = (SESSION.voirPrix !== false);
          const vehNom = {berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'PMR',limousine:'Limousine',classes:'Classe S'}[c.vehicule]||'Berline';
          const prixTxt = (canSeePrix && c.prixChauffeur) ? parseFloat(c.prixChauffeur).toFixed(0)+'€' : '';
          const estPrio = c.statut === 'offre_prioritaire';
          const badgePrio = estPrio ? '<div style="display:inline-block;font-size:11px;font-weight:700;color:#b45309;background:rgba(245,158,11,0.18);padding:3px 10px;border-radius:10px;margin-bottom:10px">⭐ Offre prioritaire</div>' : '';
          // ★ Nom du gerant / origine — garde pour que le chauffeur sache qui propose
          let origineLine = '';
          if (c.creePar === 'gerant') {
            const nomGerant = (c.donneurOrdre && c.donneurOrdre.nom) || c.createdBy || c.ouvertePar || '';
            const soc = c.soc_nom || (c.donneurOrdre && c.donneurOrdre.soc_nom) || '';
            if (nomGerant) {
              origineLine = '<div style="display:inline-block;font-size:11px;font-weight:700;color:#1e40af;background:rgba(37,99,235,0.1);padding:3px 10px;border-radius:10px;margin-bottom:10px;margin-left:4px">👔 Proposé par '+E(nomGerant)+(soc?' ('+E(soc)+')':'')+'</div>';
            }
          }
          return '<div class="mc-offre" style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #f59e0b;border-radius:14px;padding:18px;margin-bottom:12px">'
            + badgePrio + origineLine
            // Ligne 1 : Date + Heure
            + '<div style="font-size:17px;color:#92400e;font-weight:800;margin-bottom:12px">📅 '+dt+'</div>'
            // Ligne 2 : Depart / Arrivee sur UNE SEULE ligne
            + '<div style="font-size:20px;font-weight:800;color:#111;line-height:1.3;margin-bottom:12px;word-break:break-word">'+E(c.depart||c.lieu||'?')+' / '+E(c.arrivee||'?')+'</div>'
            // Ligne 3 : Vehicule + Prix sur la meme ligne
            + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px">'
            +   '<span style="font-size:18px;font-weight:700;color:#444">'+vI(c.vehicule)+'</span>'
            +   (prixTxt?'<span style="font-size:24px;font-weight:800;color:#16a34a">'+prixTxt+'</span>':'')
            + '</div>'
            // Bouton Accepter
            + '<button onclick="accepterOffreOuverte(\''+c._id+'\')" style="width:100%;background:#f59e0b;border:none;border-radius:12px;padding:16px;color:#fff;font-size:17px;font-weight:800;cursor:pointer">✋ Accepter ce transfert</button>'
            + '</div>';
        }).join('')
      + '</div>';
  }

  // Badge compteur "En cours" sur l'onglet + badge sur l'icône de l'app (iOS 16.4+)
  const activeBadge = document.getElementById('mc-active-badge');
  if(activeBadge) {
    if(active.length > 0) { activeBadge.textContent = active.length; activeBadge.style.display = 'block'; }
    else { activeBadge.style.display = 'none'; }
  }
  // Badge sur l'icône de l'app (nombre de courses actives) — supporté iOS 16.4+
  try {
    if('setAppBadge' in navigator) {
      if(active.length > 0) navigator.setAppBadge(active.length).catch(()=>{});
      else navigator.clearAppBadge?.().catch(()=>{});
    }
  } catch(e) {}

  if(!active.length) {
    container.innerHTML = offresHtml + `
      <div style="text-align:center;padding:60px 20px;color:#999">
        <div style="font-size:56px;margin-bottom:16px">✅</div>
        <div style="font-family:'Inter',sans-serif;font-size:18px;font-weight:700;color:#333;margin-bottom:8px">Aucune course en cours</div>
        <div style="font-size:13px">Vos prochaines courses apparaîtront ici</div>
      </div>`;
    return;
  }

  // Bannière rappel — si une course est déjà active, on rappelle clairement
  // qu'il faut la terminer avant de pouvoir avancer sur les autres
  const activeStatutsGlobal = ['en_route','sur_place','onboard','depose'];
  const courseActiveActuelle = active.find(c=>activeStatutsGlobal.includes(c.statut));
  const blockBanner = courseActiveActuelle ? `<div style="background:#fff7ed;border:1px solid #f97316;border-radius:12px;padding:12px 14px;margin-bottom:14px;font-size:12px;color:#9a3412;display:flex;align-items:center;gap:8px">
    <i class="fas fa-lock" style="font-size:14px"></i>
    <div><strong>Course en cours : ${E(courseActiveActuelle.client||'')}</strong><br>Terminez-la avant de pouvoir avancer sur vos autres transferts.</div>
  </div>` : '';

  // Indicateur : nombre de courses, avec invitation à glisser si plusieurs
  const hintGlisser = active.length > 1
    ? '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><span style="font-family:Inter,sans-serif;font-size:15px;font-weight:800;color:#111">Mes transferts (' + active.length + ')</span><span style="font-size:11px;color:#999">← glissez pour voir les suivants</span></div>'
    : '<div style="margin-bottom:10px"><span style="font-family:Inter,sans-serif;font-size:15px;font-weight:800;color:#111">Mon transfert</span></div>';

  // Carrousel horizontal : la course actuelle en 1re position, les suivantes
  // accessibles en glissant de droite à gauche. Chaque carte occupe presque
  // toute la largeur (scroll-snap pour un défilement propre carte par carte).
  // Carte detaillee d'une course — reutilisee telle quelle dans la page plein ecran du suivi.
  window._buildDriverCourseCard = function(c, idx){
    const canSeePrix = (SESSION.voirPrix !== false);
    const flow = STATUT_FLOW[c.statut];
    const vehIco = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
    const paxCount = c.passagers ? c.passagers.filter(p=>p.present!==false).length : (c.pax||1);
    const time = c.datetime ? c.datetime.slice(11,16) : '';
    const date = c.datetime ? parseLocalDT(c.datetime).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}) : '';
    const terms = (c.terminaux||'').replace(/CDG/g,'');
    const clientColor = getClientColor(c.client,c);
    const statusLabel = STATUT_LABELS[c.statut]||c.statut;

    // Waze smart - before sur_place = pickup, after = dropoff
    // On récupère la meilleure adresse possible : le champ dédié s'il est précis,
    // sinon l'adresse extraite des instructions (cas des imports où le champ ne
    // contient qu'une ville). Pour l'arrivée on n'utilise jamais c.duree (durée).
    const goToArr = ['sur_place','onboard','depose'].includes(c.statut);
    const navTextRaw = goToArr
      ? bestNavAddress(c.arrivee, c.notes, 'arrivee')
      : bestNavAddress(c.depart || c.lieu, c.notes, 'depart');
    const navAddr = encodeURIComponent(navTextRaw);
    // Coordonnées GPS si disponibles → lien direct qui LANCE la navigation
    // (le paramètre texte "q=" ouvrait parfois juste une recherche ou la page
    // de téléchargement de Waze au lieu de démarrer l'itinéraire).
    const navLat = goToArr ? (c.dropLat||null) : (c.pickupLat||null);
    const navLng = goToArr ? (c.dropLng||null) : (c.pickupLng||null);
    const hasCoords = navLat!=null && navLng!=null;
    const wazeHref = hasCoords
      ? 'https://waze.com/ul?ll='+navLat+','+navLng+'&navigate=yes'
      : 'https://waze.com/ul?q='+navAddr+'&navigate=yes';
    const mapsHref = hasCoords
      ? 'https://www.google.com/maps/dir/?api=1&destination='+navLat+','+navLng+'&travelmode=driving'
      : 'https://www.google.com/maps/dir/?api=1&destination='+navAddr+'&travelmode=driving';
    const navLabel = goToArr ? 'Naviguer vers la destination' : 'Naviguer vers la prise en charge';
    const navSubLabel = navTextRaw.slice(0,40);
    const navArg = hasCoords ? navLat+','+navLng : 'null,null';
    const navAddrJs = (navTextRaw||'').replace(/'/g,"\\'");
    // Écran compact (c7) : deux boutons de navigation courts, placés sur la
    // même rangée que le bon de commande. L'adresse visée reste celle calculée
    // plus haut (prise en charge avant « sur place », destination après).
    const _navStyle = 'flex:1;min-width:0;height:48px;border:none;border-radius:12px;color:#fff;font-family:Inter,sans-serif;font-size:14px;font-weight:800;cursor:pointer';
    const navBtns = (navAddr||hasCoords)
      ? '<button aria-label="'+navLabel+' avec Waze" onclick="openNav(\'waze\','+(hasCoords?navLat:'null')+','+(hasCoords?navLng:'null')+',\''+navAddrJs+'\')" style="'+_navStyle+';background:#0369a1">Waze</button>'
        + '<button aria-label="'+navLabel+' avec Google Maps" onclick="openNav(\'gmaps\','+(hasCoords?navLat:'null')+','+(hasCoords?navLng:'null')+',\''+navAddrJs+'\')" style="'+_navStyle+';background:#166534">Maps</button>'
      : '';
    const wazeBtn = navBtns;

    // Passagers — affiche le nom (ou "Passager N" si le nom est vide) + vol
    let paxBtn = '';
    const _paxTitre = 'font-size:15px;font-weight:700;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    const _paxSous = 'font-size:13px;color:#5f6368;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    if (c.passagers && c.passagers.length) {
      // Récap des 2 premiers : nom OU "Passager N" OU vol
      const paxPreview = c.passagers.slice(0,2).map(function(p, i){
        const nomP = ((p.prenom||'')+' '+(p.nom||'')).trim();
        if (nomP) return E(nomP);
        if (p.vol) return 'Vol ' + E(p.vol);
        return 'Passager ' + (i+1);
      }).join(', ') + (c.passagers.length>2 ? '...' : '');
      paxBtn = '<button onclick="viewPax(\''+c._id+'\')" aria-label="Voir la liste des passagers" style="flex:1;min-width:0;min-height:48px;background:none;border:none;padding:0;text-align:left;cursor:pointer;font-family:inherit"><div style="'+_paxTitre+'">'+paxPreview+'</div><div style="'+_paxSous+'">'+paxCount+' passager'+(paxCount>1?'s':'')+' &middot; voir la liste &#9656;</div></button>';
    } else {
      // Fallback : pas de tableau structuré → on affiche quand même le nom/tel
      // depuis les champs simples (c.passager, c.tel) ou à défaut c.client
      const _paxNom = nomPassagerChauffeur(c);
      const _paxTel = telPassagerChauffeur(c);
      if (_paxNom && _paxNom !== '—') {
        paxBtn = '<div style="flex:1;min-width:0"><div style="'+_paxTitre+'">'+E(_paxNom)+'</div><div style="'+_paxSous+'">'+(_paxTel?E(_paxTel):(paxCount+' passager'+(paxCount>1?'s':'')))+'</div></div>';
      }
    }

    // Lien de suivi du vol (Flightradar24 — gratuit, pas de requête API)
    const flightBtn = c.vol ? '<a href="https://www.flightradar24.com/data/flights/'+encodeURIComponent(c.vol.replace(/\s+/g,'').toLowerCase())+'" target="_blank" style="height:44px;background:#e0f7fa;border:1px solid #0891b2;border-radius:12px;padding:0 14px;display:flex;align-items:center;gap:8px;text-decoration:none;box-sizing:border-box;color:#0e7490"><span style="font-size:14px;font-weight:800">Vol '+E(c.vol)+'</span><span style="flex:1;font-size:12px;font-weight:600">suivre en direct</span><span aria-hidden="true" style="font-size:14px;font-weight:800">&#8599;</span></a><a href="'+volLien2(c.vol)+'" target="_blank" rel="noopener" style="height:44px;margin-top:8px;background:#e0f7fa;border:1px solid #0891b2;border-radius:12px;padding:0 14px;display:flex;align-items:center;gap:8px;text-decoration:none;box-sizing:border-box;color:#0e7490"><span style="font-size:14px;font-weight:800">Vol '+E(c.vol)+'</span><span style="flex:1;font-size:12px;font-weight:600">heure et terminal</span><span aria-hidden="true" style="font-size:14px;font-weight:800">&#8599;</span></a>' : '';

    // Bouton bon de commande PDF
    const pdfBtn = '<button onclick="generateDriverPDF(\''+c._id+'\')" aria-label="Télécharger le bon de commande PDF" style="flex:1;min-width:0;height:48px;background:#fff;border:1.5px solid #8a5a00;border-radius:12px;color:#8a5a00;font-family:Inter,sans-serif;font-size:14px;font-weight:800;cursor:pointer">Bon PDF</button>';

    // Notes
    // ── APPELER LE CLIENT ─────────────────────────────────────────────────
    // Boutons d'appel direct (+ SMS et WhatsApp). S'il y a PLUSIEURS passagers
    // avec un téléphone, les boutons ouvrent un sélecteur pour choisir qui
    // appeler / contacter. S'il n'y a qu'un seul contact, lien direct comme avant.
    const contactsCourse = _collectCourseContacts(c);
    let callBtn = '';
    // Écran compact (c7) : trois boutons carrés à icône (appel, SMS, WhatsApp)
    // à droite du nom du passager, au lieu de trois grands boutons.
    const _icoStyle = 'width:48px;height:48px;flex-shrink:0;box-sizing:border-box;border:none;border-radius:12px;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none;position:relative;padding:0';
    const _svg = function(d){ return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'; };
    const _icoTel = _svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>');
    const _icoSms = _svg('<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>');
    const _icoWa = _svg('<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 10c0 3 2 5 5 5"/>');
    if(contactsCourse.length === 1) {
      // Comportement classique : un seul numéro → liens directs
      const t = _normalizeTelForContact(contactsCourse[0].tel);
      callBtn = '<a href="tel:'+E(t.tel)+'" aria-label="Appeler le client" style="'+_icoStyle+';background:#15803d">'+_icoTel+'</a>'
        + '<a href="sms:'+E(t.tel)+'" aria-label="Envoyer un SMS au client" style="'+_icoStyle+';background:#1d4ed8">'+_icoSms+'</a>'
        + '<a href="https://wa.me/'+t.wa+'" target="_blank" aria-label="Ouvrir WhatsApp avec le client" style="'+_icoStyle+';background:#0f7a4f">'+_icoWa+'</a>';
    } else if(contactsCourse.length > 1) {
      // Plusieurs contacts : boutons qui ouvrent un sélecteur
      const badge = '<span style="position:absolute;top:-5px;right:-5px;background:#111;color:#fff;border-radius:10px;min-width:18px;height:18px;padding:0 3px;box-sizing:border-box;font-size:11px;font-weight:800;line-height:18px;text-align:center">'+contactsCourse.length+'</span>';
      callBtn = '<button onclick="openContactChooser(\''+c._id+'\',\'call\')" aria-label="Appeler un passager" style="'+_icoStyle+';background:#15803d">'+_icoTel+badge+'</button>'
        + '<button onclick="openContactChooser(\''+c._id+'\',\'sms\')" aria-label="Envoyer un SMS à un passager" style="'+_icoStyle+';background:#1d4ed8">'+_icoSms+badge+'</button>'
        + '<button onclick="openContactChooser(\''+c._id+'\',\'whatsapp\')" aria-label="Ouvrir WhatsApp avec un passager" style="'+_icoStyle+';background:#0f7a4f">'+_icoWa+badge+'</button>';
    }
    // Rangée passager : nom à gauche, boutons de contact à droite.
    const paxRow = (paxBtn || callBtn)
      ? '<div style="border:1px solid #e1e3ea;border-radius:14px;padding:8px 8px 8px 14px;display:flex;align-items:center;gap:8px">'
        + (paxBtn || '<div style="flex:1;min-width:0;font-size:15px;font-weight:700;color:#111">Contact client</div>')
        + callBtn + '</div>'
      : '';

    // Notes : entières si elles sont courtes ; au-delà, 3 lignes puis « Lire la suite ».
    const _notesLong = !!c.notes && (c.notes.length > 150 || c.notes.split('\n').length > 3);
    const notesHtml = c.notes ? '<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:8px 12px;font-size:13px;line-height:1.4;color:#92400e">'
      + '<div'+(_notesLong?' style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden"':'')+'>'+c.notes.replace(/\n/g,'<br>')+'</div>'
      + (_notesLong?'<button onclick="var n=this.previousElementSibling;var o=n.style.display!==\'block\';n.style.display=o?\'block\':\'-webkit-box\';this.textContent=o?\'Réduire\':\'Lire la suite\'" style="background:none;border:none;padding:0;min-height:44px;font-family:inherit;font-size:13px;font-weight:800;color:#92400e;text-decoration:underline;cursor:pointer">Lire la suite</button>':'')
      + '</div>' : '';

    // PAIEMENT À BORD : le chauffeur doit encaisser le PRIX CLIENT (pas son prix
    // à lui) et sait combien reverser à MOBILEA. Sans ça, il annonçait son
    // propre prix au client et MOBILEA perdait sa commission.
    let paiementBordHtml = '';
    // Paiement à bord = payMode 'direct' (courses admin/dispatch) OU mode_paiement
    // 'onboard' (courses créées par un client particulier). Dans les deux cas, le
    // chauffeur encaisse le PRIX CLIENT, pas son prix.
    const estPaiementBord = (c.payMode === 'direct') || (c.mode_paiement === 'onboard');
    if(estPaiementBord && canSeePrix) {
      const prixClient = parseFloat(c.prix)||0;
      const prixCh = parseFloat(c.prixChauffeur)||0;
      const retro = Math.max(0, prixClient - prixCh);
      // Bénéficiaire de la commission : la société qui a passé la commande.
      // Pour un transfert de gérant, c'est SON donneur d'ordre, pas MOBILEA.
      const _benefComm = (c.creePar==='gerant' && c.donneurOrdre && (c.donneurOrdre.nom||'').trim()) ? c.donneurOrdre.nom : 'MOBILEA';
      if(prixClient > 0) {
        paiementBordHtml = '<div style="background:#ecfdf5;border:2px solid #16a34a;border-radius:12px;padding:8px 12px">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
          + '<span style="font-size:13px;color:#14532d;font-weight:800">À encaisser du client</span>'
          + '<span style="font-family:Inter,sans-serif;font-size:20px;font-weight:800;color:#15803d">'+prixClient.toFixed(2)+'€</span></div>'
          + (retro > 0
              ? '<div style="font-size:12px;color:#7c4a03;line-height:1.35;margin-top:2px">dont <b>'+retro.toFixed(2)+'€</b> à reverser à '+E(_benefComm)+' &middot; votre part '+prixCh.toFixed(0)+'€</div>'
              : '')
          + '</div>';
      }
    }

    // Badge clair du MODE DE PAIEMENT — visible même si les prix sont masqués,
    // pour que le chauffeur sache s'il doit encaisser (à bord) ou non (en compte).
    const modePaiementBadge = estPaiementBord
      ? '<div style="font-size:13px;font-weight:800;color:#15803d">À encaisser à bord</div>'
      : '<div style="font-size:13px;font-weight:700;color:#1d4ed8">En compte — rien à encaisser</div>';


    // Action button - one direction only, one at a time
    let actionHtml = '';
    if(flow) {
      const activeStatuts = ['en_route','sur_place','onboard','depose'];
      // D.courses est déjà filtré aux courses du chauffeur par loadAll (matching
      // robuste nom/uid/chauffeurId). Un ancien x.chauffeur===SESSION.name strict
      // ratait les mismatchs de casse. On compare directement.
      // On ignore aussi les courses "abandonnées" (plus de 12h après l'heure
      // prévue, statut jamais mis à jour) pour éviter qu'une vieille course
      // oubliée en "en_route" bloque toutes les nouvelles.
      const autreActive = D.courses.find(x => {
        if (x._id === c._id) return false;
        if (!activeStatuts.includes(x.statut)) return false;
        if (x.datetime) {
          const age = Date.now() - new Date(x.datetime).getTime();
          if (!isNaN(age) && age > 12 * 60 * 60 * 1000) return false; // abandonnée
        }
        return true;
      });
      // POLITIQUE DE SÉCURITÉ : si une AUTRE course est en cours, on bloque
      // intégralement les actions sur CETTE course (pas juste le bouton principal).
      // Le chauffeur ne doit pas pouvoir modifier une autre course ni la débloquer
      // lui-même : il doit contacter le dispatch, qui a seul l'autorité de
      // "débloquer" (ex: marquer une course fantôme comme annulée).
      const isBlocked = !!autreActive;
      let blockingHtml = '';
      if (isBlocked && autreActive) {
        const bTime = autreActive.datetime ? autreActive.datetime.slice(11,16) : '';
        const bRoute = (autreActive.depart||autreActive.lieu||'')+' → '+(autreActive.arrivee||'');
        blockingHtml = '<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:14px;margin-bottom:10px;font-size:13px;color:#7f1d1d">'
          + '<div style="font-weight:800;margin-bottom:6px;font-size:14px">🔒 Transfert verrouillé</div>'
          + '<div style="font-size:12.5px;line-height:1.45;margin-bottom:10px">Vous n\'avez pas terminé un transfert en cours :<br>'
          + '<strong style="color:#991b1b">'+bTime+' · '+E(bRoute)+'</strong><br>'
          + 'Veuillez contacter un dispatch pour débloquer.</div>'
          + '<button onclick="ouvrirConvDispatchChauffeur()" style="width:100%;background:#dc2626;border:none;border-radius:10px;padding:12px 14px;color:#fff;font-size:14px;font-weight:700;cursor:pointer">💬 Contacter le dispatch</button>'
          + '</div>';
      }
      const btnBg = isBlocked ? '#e0e3e8' : flow.color;
      const btnTxt = isBlocked ? '#999' : '#fff';
      const btnLbl = isBlocked ? '🔒 Verrouillé — contactez le dispatch' : flow.label;
      // Pas de bouton "No show" non plus : un chauffeur ne peut pas no-show une
      // course alors qu'il en a déjà une en cours (ambigüité facturation).
      const noShowHtml = isBlocked ? '' : '<button onclick="driverNoShow(\''+c._id+'\')" style="height:56px;background:#f5f6f8;border:1px solid #d5d8e0;border-radius:14px;padding:0 16px;font-family:Inter,sans-serif;font-size:14px;font-weight:700;color:#333;cursor:pointer;white-space:nowrap">No show</button>';

      // Case "récupération aéroport" + heure d'atterrissage : visible quand le
      // chauffeur est en route vers la prise en charge (avant de se déclarer sur
      // place). L'heure d'atterrissage saisie sert de départ au calcul d'attente.
      // Écran compact (c7) : la case tient sur la rangée de la note au dispatch ;
      // la saisie de l'heure d'atterrissage s'ouvre juste dessous quand elle est cochée.
      let airportHtml = '';
      let atterHtml = '';
      if(c.statut === 'en_route' || c.statut === 'sur_place') {
        const checked = c.recupAeroport ? 'checked' : '';
        const atterVal = c.heureAtterrissage ? new Date(c.heureAtterrissage).toTimeString().slice(0,5) : '';
        airportHtml = '<label title="Récupération à l\'aéroport" style="display:flex;align-items:center;gap:7px;flex-shrink:0;height:46px;box-sizing:border-box;padding:0 10px;background:#fff8ed;border:1px solid #e6c36a;border-radius:12px;cursor:pointer;font-size:13px;font-weight:700;color:#8a5a00">'
          + '<input type="checkbox" '+checked+' aria-label="Récupération à l\'aéroport" onchange="toggleRecupAeroport(\''+c._id+'\',this.checked)" style="width:18px;height:18px;margin:0;accent-color:#8a5a00">'
          + 'Aéroport</label>';
        atterHtml = '<div id="atter-wrap-'+c._id+'" style="background:#fff8ed;border:1px solid #e6c36a;border-radius:12px;padding:8px 10px'+(c.recupAeroport?'':';display:none')+'">'
          + '<div style="font-size:12px;color:#7c4a03;margin-bottom:5px">Heure d\'atterrissage du vol (l\'attente démarre à cette heure) :</div>'
          + '<div style="display:flex;gap:6px">'
          + '<input type="time" id="atter-'+c._id+'" value="'+atterVal+'" aria-label="Heure d\'atterrissage" style="flex:1;min-width:0;height:44px;box-sizing:border-box;border:1px solid #e6c36a;border-radius:10px;padding:0 10px;font-size:16px;color:#111;background:#fff">'
          + '<button onclick="saveHeureAtterrissage(\''+c._id+'\')" style="height:44px;background:#8a5a00;border:none;border-radius:10px;padding:0 14px;color:#fff;font-size:13px;font-weight:800;cursor:pointer">Enregistrer</button>'
          + '</div></div>';
      }

      actionHtml = blockingHtml
        + '<div style="display:flex;align-items:center;gap:8px">' + airportHtml
        + '<input type="text" placeholder="Note dispatch…" aria-label="Note pour le dispatch" id="note-'+c._id+'" style="flex:1;min-width:0;height:46px;box-sizing:border-box;background:#fff;border:1px solid #d5d8e0;border-radius:12px;padding:0 12px;font-size:16px;color:#111;outline:none" maxlength="200">'
        + '<button onclick="driverUpd(\''+c._id+'\',null,document.getElementById(\'note-'+c._id+'\').value)" aria-label="Envoyer la note au dispatch" style="height:46px;background:#8a5a00;border:none;border-radius:12px;padding:0 14px;font-size:14px;cursor:pointer;color:#fff;font-weight:800">OK</button></div>'
        + atterHtml
        // c48 : écrire au client de ce transfert (dès l'acceptation, jusqu'à la fin).
        + ((MSG_CRS_ACTIFS.indexOf(c.statut) >= 0 && msgEstMaCourse(c)) ? (function(){
            const _nl = (D.messages||[]).filter(function(m){ return m.conv === 'crs_'+c._id && !m.read && m.fromRole !== 'chauffeur'; }).length;
            return '<button onclick="gp(\'messagerie\',null);setTimeout(function(){openConv(\'crs_'+c._id+'\',\''+JA(msgNomFilTransfert(c,'chauffeur'))+'\',\'Client\')},150)" style="width:100%;height:46px;background:#fff;border:1px solid #d5d8e0;border-radius:12px;font-size:14px;font-weight:700;color:#111;cursor:pointer">💬 Message au client'+(_nl?' <span style="background:#dc2626;color:#fff;border-radius:10px;padding:1px 7px;font-size:12px;margin-left:4px">'+_nl+'</span>':'')+'</button>';
          })() : '')
        + '<div style="display:flex;gap:8px">'
        + '<button '+(isBlocked?'disabled':'')+' onclick="driverNextStep(\''+c._id+'\',\''+flow.next+'\')" style="flex:1;min-width:0;height:56px;background:'+btnBg+';border:none;border-radius:14px;padding:0 12px;font-family:Inter,sans-serif;font-size:'+(isBlocked?'13':'16')+'px;font-weight:800;color:'+btnTxt+';cursor:'+(isBlocked?'not-allowed':'pointer')+';box-shadow:'+(isBlocked?'none':'0 4px 12px '+flow.color+'44')+'">'+btnLbl+'</button>'
        + noShowHtml + '</div>';
    }

    // ── COMPTEUR D'ATTENTE EN DIRECT ──────────────────────────────────────
    // Masqué côté chauffeur : il ne doit pas voir le déclenchement de l'attente
    // ni la franchise avant facturation (information business réservée au bureau).
    let attenteHtml = '';

    // ── FIL D'ACTIVITE ────────────────────────────────────────────────────
    // Recapitule les etapes deja franchies avec leur heure reelle. Rassure le
    // chauffeur sur ce qui a bien ete enregistre, et sert de preuve horodatee
    // en cas de contestation sur un retard ou une attente.
    const hhmm = (iso) => {
      if(!iso) return null;
      const d = new Date(iso);
      return isNaN(d.getTime()) ? null : d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'});
    };
    const etapes = [
      { h: hhmm(c.heureAcceptee),      l: 'Course acceptée',   ico: '✅' },
      { h: hhmm(c.heureEnRoute),       l: 'En route',          ico: '🚗' },
      { h: hhmm(c.heureAtterrissage),  l: 'Atterrissage vol',  ico: '✈️' },
      { h: hhmm(c.heureSurPlace),      l: 'Sur place',         ico: '📍' },
      { h: hhmm(c.heureOnboard),       l: 'Client à bord',     ico: '👤' },
      { h: hhmm(c.heureDepose),        l: 'Déposé',            ico: '🏁' },
      { h: hhmm(c.heureTerminee),      l: 'Terminée',          ico: '✔️' },
    ].filter(e => e.h);

    // Déroulé sur UNE ligne (15/12/2026) : on n'affiche que la dernière étape
    // franchie ; à chaque changement elle remplace la précédente. Un appui sur
    // la ligne déplie les étapes d'avant (rien n'est perdu, tout reste horodaté).
    const _etDern = etapes.length ? etapes[etapes.length - 1] : null;
    const _etAvant = etapes.slice(0, -1).reverse();
    const filHtml = _etDern
      ? '<div>'
        + '<div role="button" tabindex="0" aria-label="Déroulé : afficher ou masquer les étapes précédentes" onclick="var h=this.nextElementSibling;if(h){h.hidden=!h.hidden}" style="background:#f1f2f6;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:9px;cursor:'+(_etAvant.length?'pointer':'default')+'">'
        + '<span style="font-size:14px;width:20px;text-align:center">'+_etDern.ico+'</span>'
        + '<span style="font-size:14px;font-weight:800;color:#111">'+_etDern.h+'</span>'
        + '<span style="font-size:13px;font-weight:600;color:#111;flex:1">'+_etDern.l+'</span>'
        + (_etAvant.length ? '<span style="font-size:11px;font-weight:600;color:#5f6368">'+_etAvant.length+(_etAvant.length>1?' étapes avant':' étape avant')+' &#9662;</span>' : '')
        + '</div>'
        + (_etAvant.length
            ? '<div hidden style="background:#f8f9fa;border-radius:12px;padding:8px 14px;margin-top:4px">'
              + _etAvant.map(e =>
                  '<div style="display:flex;align-items:center;gap:9px;margin:3px 0">'
                  + '<span style="font-size:12px;width:20px;text-align:center">'+e.ico+'</span>'
                  + '<span style="font-size:12px;font-weight:700;color:#111;width:46px">'+e.h+'</span>'
                  + '<span style="font-size:12px;color:#5f6368">'+e.l+'</span>'
                  + '</div>').join('')
              + '</div>'
            : '')
        + '</div>'
      : '';

    const isActiveCourse = ['en_route','sur_place','onboard','depose'].includes(c.statut);

    // ── POINTEUSE (heures de travail saisies par le chauffeur) ──────────────
    // Affichée uniquement aux chauffeurs autorisés par l'admin (SESSION.pointeuse).
    // Le chauffeur saisit lui-même son heure de DÉBUT et de FIN de travail, puis
    // confirme. Une demande de confirmation ("Êtes-vous sûr ?") évite les erreurs.
    let pointeuseHtml = '';
    // Permission "pointeuse" lue EN DIRECT sur la fiche chauffeur (mise à jour
    // par l'admin en temps réel), avec repli sur la valeur du login. Ainsi,
    // quand l'admin coche la case, la pointeuse apparaît chez le chauffeur sans
    // qu'il ait à se reconnecter.
    let pointeuseAutorisee = SESSION.pointeuse === true;
    try {
      const fiche = (typeof maFicheChauffeur === 'function') ? maFicheChauffeur() : null;
      if(fiche) pointeuseAutorisee = (fiche.pointeuse === true);
    } catch(e){}
    // Le pointage des heures se fait désormais dans "Ma journée" (une seule
    // fois par jour, avec pause), pas dans chaque carte de transfert.
    // On n'affiche donc plus ce bloc ici pour alléger les cartes.
    if(false && SESSION.role === 'chauffeur' && pointeuseAutorisee) {
      const debut = c.pointeuseDebut || '';
      const fin = c.pointeuseFin || '';
      const dispDebut = debut ? debut : '—';
      const dispFin = fin ? fin : '—';
      pointeuseHtml = '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:14px;margin-bottom:14px">'
        + '<div style="font-size:11px;font-weight:800;color:#15803d;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.5px">⏱️ Mes heures de travail</div>'
        + '<div style="display:flex;gap:10px;margin-bottom:10px">'
        // Début
        + '<div style="flex:1">'
        + '<div style="font-size:11px;color:#5f6368;margin-bottom:4px;font-weight:600">Heure de début</div>'
        + (debut
            ? '<div style="font-size:20px;font-weight:800;color:#16a34a">'+dispDebut+'</div>'
            : '<input type="time" id="pt-debut-'+c._id+'" style="width:100%;padding:10px;border:2px solid #86efac;border-radius:8px;font-size:16px;font-weight:700;color:#111">')
        + '</div>'
        // Fin
        + '<div style="flex:1">'
        + '<div style="font-size:11px;color:#5f6368;margin-bottom:4px;font-weight:600">Heure de fin</div>'
        + (fin
            ? '<div style="font-size:20px;font-weight:800;color:#dc2626">'+dispFin+'</div>'
            : '<input type="time" id="pt-fin-'+c._id+'"'+(debut?'':' disabled')+' style="width:100%;padding:10px;border:2px solid '+(debut?'#fca5a5':'#e0e3e8')+';border-radius:8px;font-size:16px;font-weight:700;color:#111;'+(debut?'':'background:#f3f4f6')+'">')
        + '</div>'
        + '</div>'
        // Boutons de confirmation
        + (!debut
            ? '<button onclick="confirmerPointage(\''+c._id+'\',\'debut\')" style="width:100%;background:#16a34a;border:none;border-radius:10px;padding:13px;font-size:14px;font-weight:800;color:#fff;cursor:pointer">✓ Valider mon heure de début</button>'
            : (!fin
                ? '<button onclick="confirmerPointage(\''+c._id+'\',\'fin\')" style="width:100%;background:#dc2626;border:none;border-radius:10px;padding:13px;font-size:14px;font-weight:800;color:#fff;cursor:pointer">✓ Valider mon heure de fin</button>'
                : '<div style="text-align:center;font-size:13px;font-weight:700;color:#15803d;padding:8px">✅ Journée pointée : '+dispDebut+' → '+dispFin+'</div>'))
        + '</div>';
    }

    // ── ASSEMBLAGE (c7, maquette validée le 15/12/2026) ───────────────────
    // Tout tient sur un écran de téléphone : un seul bandeau (nom + statut),
    // des rangées serrées, et les actions en bas. Les blocs optionnels (vol,
    // notes, paiement à bord, verrouillage) ne s'affichent que s'ils existent.
    const _vehNom = ({berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus'}[c.vehicule]||'—');
    const _tj = (trajetLabel(c)||'').replace(/^[^0-9≈~]+/,'').split(' · ');
    const _pt = function(couleur, rayon, titre, texte){
      return '<div style="display:flex;align-items:flex-start;gap:10px"><div style="width:10px;height:10px;border-radius:'+rayon+';background:'+couleur+';flex-shrink:0;margin-top:5px"></div><div style="min-width:0"><div style="font-size:10px;color:#5f6368;font-weight:700;letter-spacing:0.5px;text-transform:uppercase">'+titre+'</div><div style="font-size:15px;font-weight:700;color:#111;line-height:1.25;overflow-wrap:anywhere">'+texte+'</div></div></div>';
    };
    return '<div class="mc-slide" style="flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always"><div style="background:#fff;border:'+(isActiveCourse?'2px solid '+clientColor:'1px solid #e0e3e8')+';border-radius:16px;margin-bottom:4px;overflow:hidden;box-shadow:'+(isActiveCourse?'0 4px 20px '+clientColor+'44':'0 2px 12px rgba(0,0,0,0.08)')+'">'
      // Bandeau unique : nom du passager + statut
      + '<div onclick="openCourseFull(\''+c._id+'\')" style="background:'+clientColor+';padding:9px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer">'
      + '<div style="min-width:0;font-family:Inter,sans-serif;font-size:15px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+( nomPassagerChauffeur(c))+'</div>'
      + '<span style="flex-shrink:0;background:#fff;color:#111;font-size:12px;font-weight:800;padding:5px 12px;border-radius:999px">'+(isActiveCourse?'<span aria-hidden="true" style="color:#16a34a">&#9679;</span> ':'')+statusLabel+'</span>'
      + '</div>'
      // Corps
      + '<div style="padding:12px;display:flex;flex-direction:column;gap:8px">'
      // Heure + véhicule + mode de paiement
      + '<div style="display:flex;align-items:center;gap:12px">'
      + '<div style="background:#f1f2f6;border-radius:12px;padding:6px 12px;text-align:center;min-width:70px;flex-shrink:0"><div style="font-family:Inter,sans-serif;font-size:24px;font-weight:800;color:#111;letter-spacing:-0.5px;line-height:1.15">'+time+'</div><div style="font-size:11px;font-weight:600;color:#5f6368">'+date+'</div></div>'
      + '<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700;color:#111">'+_vehNom+' &middot; '+paxCount+' passager'+(paxCount>1?'s':'')+(terms?' &middot; '+terms:'')+'</div>'+modePaiementBadge+'</div>'
      + '</div>'
      // Trajet
      + '<div style="background:#f7f8fb;border-radius:14px;padding:10px 12px">'
      + '<div style="display:flex;gap:10px;align-items:center">'
      + '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:7px">'
      + _pt('#16a34a','50%','Prise en charge',(c.depart||c.lieu||'—'))
      + ((c.etapes&&c.etapes.length)?(c.etapes.map(function(et){return _pt('#f59e0b','50%','Arrêt',E(et));}).join('')):'')
      + _pt('#dc2626','3px','Destination',(c.arrivee||'—'))
      + '</div>'
      + (_tj[0]?'<div style="flex-shrink:0;text-align:right"><div style="font-size:15px;font-weight:800;color:#8a5a00;white-space:nowrap">'+_tj[0]+'</div>'+(_tj[1]?'<div style="font-size:12px;font-weight:600;color:#8a5a00;white-space:nowrap">'+_tj[1]+'</div>':'')+'</div>':'')
      + '</div>'
      + ((c.passagerAutre&&(c.passagerAutre.nom||c.passagerAutre.tel))?('<div style="margin-top:6px;border-top:1px dashed #e1e3ea;font-size:13px;color:#111;display:flex;align-items:center;flex-wrap:wrap;gap:4px;min-height:44px"><span style="color:#5f6368">Passager : </span><b>'+E(c.passagerAutre.nom||'')+'</b>'+(c.passagerAutre.tel?' · <a href="tel:'+E(c.passagerAutre.tel)+'" aria-label="Appeler ce passager" style="display:inline-flex;align-items:center;min-height:44px;min-width:44px;color:#1d4ed8;font-weight:700">'+E(c.passagerAutre.tel)+'</a>':'')+'</div>'):'')
      + '</div>'
      + paxRow
      + '<div style="display:flex;gap:8px">' + wazeBtn + pdfBtn + '</div>'
      + flightBtn
      + notesHtml
      + paiementBordHtml
      + attenteHtml
      + filHtml
      + pointeuseHtml
      + actionHtml
      + '</div></div></div>';
  };

  // Assembler le carrousel : conteneur à défilement horizontal (scroll-snap).
  // Liste COMPACTE (comme le dispatch) : chaque ligne ouvre la page plein ecran du suivi.
  const _mkLigne = function(c){
    const clientColor = getClientColor(c.client,c);
    const vehIco = {berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[c.vehicule]||'🚗';
    const time = c.datetime ? c.datetime.slice(11,16) : '';
    const date = c.datetime ? parseLocalDT(c.datetime).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}) : '';
    const statusLabel = STATUT_LABELS[c.statut]||c.statut;
    const isActiveCourse = ['en_route','sur_place','onboard','depose'].includes(c.statut);
    const trajet = E(c.depart||c.lieu||'?') + '  →  ' + E(c.arrivee||c.duree||'?');
    return '<div onclick="openCourseFull(\''+c._id+'\')" style="background:#fff;border:1px solid #e0e3e8;border-left:5px solid '+clientColor+';border-radius:12px;padding:12px 14px;margin-bottom:8px;cursor:pointer;box-shadow:0 1px 5px rgba(0,0,0,0.06)">'
      + (isActiveCourse?'<div style="font-family:Inter,sans-serif;font-size:10px;font-weight:800;color:'+clientColor+';letter-spacing:1px;margin-bottom:6px">● COURSE EN COURS</div>':'')
      + '<div style="display:flex;align-items:center;gap:12px">'
      +   '<div style="background:#f5f6f8;border-radius:8px;padding:6px 8px;text-align:center;min-width:56px"><div style="font-size:16px;font-weight:800;color:#111;letter-spacing:-0.5px">'+time+'</div><div style="font-size:9px;color:#777">'+date+'</div></div>'
      +   '<div style="flex:1;min-width:0">'
      +     '<div style="font-size:14px;font-weight:800;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+vehIco+' '+E(nomPassagerChauffeur(c))+'</div>'
      +     '<div style="font-size:12px;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px">'+trajet+'</div>'
      +     (trajetLabel(c)?'<div style="font-size:11px;color:#b8860b;font-weight:700;margin-top:2px">'+trajetLabel(c)+'</div>':'')
      +   '</div>'
      +   '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex-shrink:0">'
      +     '<span style="background:'+clientColor+';color:#fff;font-size:10px;font-weight:700;padding:2px 9px;border-radius:10px;white-space:nowrap">'+statusLabel+'</span>'
      +     '<span style="color:#c0c4cc;font-size:18px;font-weight:800;line-height:1">&#9656;</span>'
      +   '</div>'
      + '</div>'
      + '</div>';
  };
  // ── Grouper les transferts par JOUR, avec un en-tête de date ───────────────
  // (Aujourd'hui / Demain / date), pour que le chauffeur distingue tout de suite
  // les courses du jour et celles à venir. Les jours sont triés par ordre
  // chronologique ; l'ordre interne (course en cours d'abord) est conservé.
  const _ymdLocal = function(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const _todayYmd = _ymdLocal(new Date());
  const _tomYmd = _ymdLocal(new Date(Date.now()+86400000));
  const _dayHeader = function(k){
    if(!k || k==='zzz') return 'Sans date';
    const p = k.split('-'); const d = new Date(+p[0], +p[1]-1, +p[2]);
    const lbl = d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
    if(k===_todayYmd) return "Aujourd'hui · "+lbl;
    if(k===_tomYmd) return "Demain · "+lbl;
    return lbl;
  };
  const _byDay = {};
  active.forEach(function(c){ const k=(c.datetime||'').slice(0,10)||'zzz'; (_byDay[k]=_byDay[k]||[]).push(c); });
  const lignes = Object.keys(_byDay).sort().map(function(k){
    return '<div style="font-family:Inter,sans-serif;font-size:12px;font-weight:800;color:#b8860b;text-transform:uppercase;letter-spacing:0.5px;margin:16px 2px 8px;display:flex;align-items:center;gap:8px"><span>📅 '+_dayHeader(k)+'</span><span style="flex:1;height:1px;background:#e8eaed"></span><span style="color:#999;font-weight:700">'+_byDay[k].length+'</span></div>'
      + _byDay[k].map(_mkLigne).join('');
  }).join('');
  const titreListe = '<div style="margin-bottom:4px"><span style="font-family:Inter,sans-serif;font-size:15px;font-weight:800;color:#111">Mes transferts' + (active.length>1?' ('+active.length+')':'') + '</span><div style="font-size:11px;color:#999;margin-top:2px">Touchez un transfert pour le suivi</div></div>';
  container.innerHTML = offresHtml + blockBanner + titreListe + lignes;
  // Si la page plein ecran d'une course est ouverte, la rafraichir (ou la fermer si terminee).
  if(window._courseFullOpenId){
    var _cf = (D.courses||[]).find(function(x){return x._id===window._courseFullOpenId;});
    if(!_cf || ['terminee','annulee','noshow','payee','facturee'].includes(_cf.statut)){
      // Course terminee/annulee -> on ferme la page plein ecran.
      window._courseFullOpenId = null;
      var _ovc = document.getElementById('coursefull-overlay'); if(_ovc) _ovc.remove();
    } else {
      // On NE re-rend PAS si le chauffeur est en train de saisir (note, heure…),
      // sinon le rafraichissement toutes les ~10s effacerait sa saisie.
      // On re-rend UNIQUEMENT quand le statut a change (En route, Sur place…).
      var _ovf = document.getElementById('coursefull-overlay');
      var _foc = document.activeElement;
      var _typing = _ovf && _foc && _ovf.contains(_foc) && /^(INPUT|TEXTAREA|SELECT)$/.test(_foc.tagName);
      if(!_typing && _cf.statut !== window._courseFullStatut){
        try{ openCourseFull(window._courseFullOpenId); }catch(e){}
      }
    }
  }

  // Affichage immediat du compteur, sans attendre le premier tick de 10 s.
  if(typeof majCompteursAttente === 'function') majCompteursAttente();
  // Etat du pointage du jour (bloc "Ma journee").
  if(typeof renderMaJournee === 'function') renderMaJournee();
}

// Bon de commande PDF pour le chauffeur
// Remplir le sélecteur de mois pour la facture chauffeur
function populateDriverInvoiceMonths() {
  const sel = document.getElementById('driver-inv-month');
  if(!sel) return;
  // Facture réservée aux gérants (décision de Mustafa, 16/12/2026) : un chauffeur
  // simple ne voit ni le choix du mois ni le bouton « Générer ma facture ».
  try { if(sel.parentElement) sel.parentElement.style.display = (SESSION && SESSION.role === 'chauffeur' && !SESSION.gerant) ? 'none' : 'flex'; } catch(e) {}
  const mois = FACT_MOIS;
  const now = factAujourdhui();
  // Facturation le 10 : un mois n'est proposé qu'à partir du 10 du mois suivant ; le plus récent mois ouvert est
  // choisi d'office. Le choix déjà fait par le gérant est conservé d'un affichage à l'autre.
  const avant = sel.dataset.choix || '';        // seulement un choix fait à la main par le gérant
  let html = '', choisi = false;
  for(let i=0;i<12;i++){
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
    const ouvert = factOuverte(d.getFullYear(), d.getMonth());
    html += `<option value="${d.getFullYear()}-${d.getMonth()}"${ouvert?'':' disabled'}${(ouvert && !choisi)?' selected':''}>${mois[d.getMonth()]} ${d.getFullYear()}${ouvert?'':' — à partir du '+factOuvertureTexte(d.getFullYear(), d.getMonth())}</option>`;
    if(ouvert) choisi = true;
  }
  sel.innerHTML = html;
  if(!sel._factEcoute) { sel._factEcoute = true; sel.addEventListener('change', function(){ sel.dataset.choix = sel.value; }); }
  try { if(avant) { const o = [...sel.options].find(x => x.value === avant && !x.disabled); if(o) sel.value = avant; } } catch(e) {}
  try { factInfo(); } catch(e) {}
}

// ── FACTURATION LE 10 DU MOIS (16/12/2026, décision de Mustafa) ──────────────
// « Les gérants facturent MOBILEA ou entre eux : facturation tous les 10 du mois pour le mois passé. »
// La facture d'un mois s'établit à partir du 10 du mois suivant : le mois en cours n'est jamais ouvert, le mois
// passé s'ouvre le 10 ; les mois plus anciens restent disponibles. Le 10, chaque gérant reçoit un rappel.
const FACT_JOUR = 10;
const FACT_MOIS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
function factAujourdhui() { return new Date(); }
function factOuvertureDe(annee, mois) { return new Date(annee, mois + 1, FACT_JOUR, 0, 0, 0, 0); }
function factOuverte(annee, mois) { return factAujourdhui().getTime() >= factOuvertureDe(annee, mois).getTime(); }
function factOuvertureTexte(annee, mois) {
  const d = factOuvertureDe(annee, mois);
  return FACT_JOUR + ' ' + FACT_MOIS[d.getMonth()].toLowerCase() + (d.getFullYear() !== factAujourdhui().getFullYear() ? ' ' + d.getFullYear() : '');
}
// Dernier mois dont la facture est ouverte aujourd'hui (le mois passé à partir du 10, sinon celui d'avant).
function factDernierOuvert() {
  const n = factAujourdhui();
  const d = new Date(n.getFullYear(), n.getMonth() - (n.getDate() >= FACT_JOUR ? 1 : 2), 1);
  return { annee: d.getFullYear(), mois: d.getMonth(), cle: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') };
}
function factNomMois(annee, mois) { return FACT_MOIS[mois].toLowerCase() + ' ' + annee; }
// « de novembre 2026 », « d'octobre 2026 »
function factDeMois(annee, mois) { return (/^[aeiouyéèêàâîôû]/i.test(FACT_MOIS[mois]) ? 'd\u2019' : 'de ') + factNomMois(annee, mois); }
// Ligne d'explication sous « Générer ma facture » (gérants).
function factInfo() {
  const el = document.getElementById('driver-inv-info'); if(!el) return;
  if(!(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant)) { el.style.display = 'none'; return; }
  const n = factAujourdhui(), dernier = factDernierOuvert();
  const prochain = new Date(dernier.annee, dernier.mois + 1, 1);
  el.innerHTML = '🧾 <b>Facturation le ' + FACT_JOUR + ' du mois</b> : la facture d\'un mois s\'établit à partir du ' + FACT_JOUR + ' du mois suivant. '
    + 'Facture ' + factDeMois(dernier.annee, dernier.mois) + ' : ouverte. '
    + 'Facture ' + factDeMois(prochain.getFullYear(), prochain.getMonth()) + ' : à partir du ' + factOuvertureTexte(prochain.getFullYear(), prochain.getMonth()) + '.';
  el.style.display = 'block';
}
// Rappel dans l'application du gérant : une fois, à sa première ouverture à partir du 10, s'il n'a pas déjà fait la facture.
function factRappelGerant() {
  try {
    if(!(SESSION && SESSION.role === 'chauffeur' && SESSION.gerant)) return;
    const n = factAujourdhui(); if(n.getDate() < FACT_JOUR) return;
    const m = factDernierOuvert();
    if(localStorage.getItem('mobilea_rappel_facture_' + m.cle) || localStorage.getItem('mobilea_facture_faite_' + m.cle)) return;
    localStorage.setItem('mobilea_rappel_facture_' + m.cle, new Date().toISOString());
    showToast('🧾 Facture ' + factDeMois(m.annee, m.mois) + ' : vous pouvez l\'établir dès maintenant (Mes revenus → « Générer ma facture »).');
  } catch(e) {}
}
// Rappel par notification à tous les gérants, le 10 : envoyé UNE fois par mois, par la première application admin ou
// dispatch ouverte à partir du 10 (repère posé dans la base avant l'envoi, pour ne pas l'envoyer deux fois).
async function factRappelPush() {
  try {
    if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch') || navigator.onLine === false) return;
    const n = factAujourdhui(); if(n.getDate() < FACT_JOUR) return;
    const m = factDernierOuvert();
    if(window._factRappelVu === m.cle) return;
    const deja = await fbLireNoeud('settings/rappels_facture/' + m.cle);
    if(deja === undefined) return;                    // lecture impossible : on n'envoie rien
    if(deja) { window._factRappelVu = m.cle; return; }
    const ids = (D.chauffeurs || []).filter(function(c){ return c && c.gerant === true && !c.archived && c.blocked !== true && c._id; }).map(function(c){ return c._id; });
    if(!ids.length) return;
    const tok = await getAuthToken();
    const r = await fetch(FB_URL + '/settings/rappels_facture/' + m.cle + '.json' + authParam(tok), { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ le: new Date().toISOString(), par: String(SESSION.name || '').slice(0, 80), nb: ids.length }) });
    if(!r.ok) return;
    window._factRappelVu = m.cle;
    await sendPushNotification('🧾 Facture ' + factDeMois(m.annee, m.mois), 'Votre facture du mois passé peut être établie dès aujourd\'hui : Mes revenus → « Générer ma facture ».', null, ids);
  } catch(e) {}
}
window.factRappelPush = factRappelPush;
try { setTimeout(factRappelPush, 40000); setInterval(factRappelPush, 3600000); } catch(e) {}

// ── Pourboire payé par carte : le chauffeur est prévenu (17/12/2026, décision de Mustafa) ────────────────────────
// Le service de paiement inscrit le pourboire sur la course (pourboireCarte, pourboireCarteLe) quand Stripe confirme.
//  • Notification au chauffeur : envoyée UNE fois par pourboire, par la première application admin ou dispatch
//    ouverte après le paiement. Un repère (pourboireNotifLe, pourboireNotifMontant) est posé sur la course AVANT
//    l'envoi, et relu dans la base juste avant, pour ne pas l'envoyer deux fois.
//  • Dans l'application du chauffeur : un message à l'ouverture de « Mes courses », une fois par pourboire.
function pbEuros(n) { n = Math.round((parseFloat(n) || 0) * 100) / 100; return (n % 1 === 0 ? String(n) : n.toFixed(2).replace('.', ',')) + ' €'; }
function pbTransfert(c) {
  let t = '';
  try { const d = new Date(c.datetime); if(!isNaN(d)) t = 'transfert du ' + d.toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }); } catch(e) {}
  let tr = '';
  try { const r = (typeof raccourcirLieu === 'function') ? raccourcirLieu : function(x){ return x; }; if(c.depart && c.arrivee) tr = r(c.depart) + ' → ' + r(c.arrivee); } catch(e) {}
  return (t || 'votre transfert') + (tr ? ' (' + tr + ')' : '');
}
function pbIdChauffeur(c) {
  try {
    const l = D.chauffeurs || [];
    if(c.chauffeurId && l.some(function(x){ return x && x._id === c.chauffeurId; })) return c.chauffeurId;
    if(c.chauffeurUid) { const f = l.find(function(x){ return x && x.uid && x.uid === c.chauffeurUid; }); if(f) return f._id; }
    if(c.chauffeur && typeof getChauffeurIdByName === 'function') return getChauffeurIdByName(c.chauffeur) || null;
  } catch(e) {}
  return null;
}
async function pbNotifierChauffeurs() {
  try {
    if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch') || navigator.onLine === false) return;
    if(window._pbNotifEnCours) return;
    window._pbNotifEnCours = true;
    try {
      // c37 : le service de paiement vérifie chez Stripe les pourboires encore « en attente » (webhook manqué).
      try { if(typeof stripeApi === 'function' && Date.now() - (window._pbVerifLe || 0) > 540000) { window._pbVerifLe = Date.now(); await stripeApi('/verifier-paiements', {}); } } catch(e) {}
      const limite = Date.now() - 30 * 86400000;
      const liste = (D.courses || []).filter(function(c){
        return c && c._id && (parseFloat(c.pourboireCarte) || 0) > 0 && c.pourboireCarteLe && new Date(c.pourboireCarteLe).getTime() > limite
          && c.pourboireNotifLe !== c.pourboireCarteLe && (c.chauffeur || c.chauffeurId || c.chauffeurUid);
      });
      for(const c of liste) {
        const id = pbIdChauffeur(c);
        if(!id) continue;
        const deja = await fbLireNoeud('courses/' + c._id + '/pourboireNotifLe');
        if(deja === undefined) continue;                               // lecture impossible : on n'envoie rien
        if(deja && deja === c.pourboireCarteLe) { c.pourboireNotifLe = deja; continue; }
        const total = Math.round((parseFloat(c.pourboireCarte) || 0) * 100) / 100;
        const dejaDit = (deja && parseFloat(c.pourboireNotifMontant) > 0) ? parseFloat(c.pourboireNotifMontant) : 0;
        const montant = (total - dejaDit > 0.005) ? Math.round((total - dejaDit) * 100) / 100 : total;
        // c37 : net après frais Stripe (part du nouveau pourboire seulement).
        let netTot = 0; try { netTot = (typeof pbTotaux === 'function') ? pbTotaux(c).net : 0; } catch(e) {}
        const netDit = (deja && parseFloat(c.pourboireNotifNet) > 0) ? parseFloat(c.pourboireNotifNet) : 0;
        const netNouv = (netTot - netDit > 0.005) ? Math.round((netTot - netDit) * 100) / 100 : netTot;
        const r = await fetch(FB_URL + '/courses/' + c._id + '.json' + authParam(await getAuthToken()), { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ pourboireNotifLe: c.pourboireCarteLe, pourboireNotifMontant: total, pourboireNotifNet: netTot }) });
        if(!r.ok) continue;
        c.pourboireNotifLe = c.pourboireCarteLe; c.pourboireNotifMontant = total; c.pourboireNotifNet = netTot;
        await sendPushNotification('💛 Pourboire reçu', pbEuros(montant) + ' par carte de la part de votre client' + (netNouv > 0 ? ' (' + pbEuros(netNouv) + ' pour vous après frais Stripe)' : '') + ' — ' + pbTransfert(c) + '.', null, [id], null, { courseId: c._id });
      }
    } finally { window._pbNotifEnCours = false; }
  } catch(e) { window._pbNotifEnCours = false; }
}
window.pbNotifierChauffeurs = pbNotifierChauffeurs;
try { setTimeout(pbNotifierChauffeurs, 50000); setInterval(pbNotifierChauffeurs, 600000); } catch(e) {}
// Le chauffeur : message à l'ouverture, une fois par pourboire (repère gardé sur son téléphone).
function pbMessageChauffeur() {
  try {
    if(!(SESSION && SESSION.role === 'chauffeur')) return;
    let vus = {};
    try { vus = JSON.parse(localStorage.getItem('mobilea_pourboires_vus') || '{}') || {}; } catch(e) { vus = {}; }
    const moi = function(c){ return (SESSION.uid && c.chauffeurUid === SESSION.uid) || (SESSION.chauffeurId && c.chauffeurId === SESSION.chauffeurId) || (!c.chauffeurUid && !c.chauffeurId && c.chauffeur && c.chauffeur === SESSION.name); };
    const limite = Date.now() - 30 * 86400000;
    const mes = (D.courses || []).filter(function(c){ return c && c._id && (parseFloat(c.pourboireCarte) || 0) > 0 && c.pourboireCarteLe && new Date(c.pourboireCarteLe).getTime() > limite && vus[c._id] !== c.pourboireCarteLe && moi(c); });
    if(!mes.length) return;
    let total = 0, net = 0;
    mes.forEach(function(c){ let t = null; try { t = (typeof pbTotaux === 'function') ? pbTotaux(c) : null; } catch(e) {} total += t ? t.brut : (parseFloat(c.pourboireCarte) || 0); net += t ? t.net : 0; vus[c._id] = c.pourboireCarteLe; });
    try { localStorage.setItem('mobilea_pourboires_vus', JSON.stringify(vus)); } catch(e) {}
    showToast('💛 Pourboire reçu par carte : ' + pbEuros(total) + (net > 0 ? ' (' + pbEuros(net) + ' pour vous après frais Stripe)' : '') + ' — ' + (mes.length === 1 ? pbTransfert(mes[0]) : (mes.length + ' transferts')) + '.');
  } catch(e) {}
}
window.pbMessageChauffeur = pbMessageChauffeur;

// Générer la facture du mois pour le chauffeur connecté
// Détermine À QUI le chauffeur doit facturer une course donnée.
//  - Course créée par un gérant (creePar==='gerant' / présence d'un donneurOrdre)
//    → facturée au gérant (sa société), pas à MOBILEA.
//  - Sinon → facturée à MOBILEA SARL.
// Retourne un objet buyer normalisé + une clé de regroupement.
window.billingTargetForCourse = function(c){
  const d = c && c.donneurOrdre;
  if((c && c.creePar==='gerant') && d && (d.nom||'').trim()){
    return {
      key: 'G:'+(d.siret||d.nom||'').toLowerCase().replace(/\s+/g,''),
      type: 'gerant',
      nom: d.nom,
      ligne2: [ d.siret?('SIRET '+d.siret):'', d.tva?('TVA '+d.tva):'' ].filter(Boolean).join(' — '),
      adresse: d.adresse||'',
      tel: d.tel||'',
      slug: ((d.nom||'G').replace(/[^A-Za-z0-9]/g,'').slice(0,4).toUpperCase()||'GER')
    };
  }
  return {
    key: 'MOBILEA',
    type: 'mobilea',
    nom: 'MOBILEA SARL — MOBILEA',
    ligne2: 'SIREN 514 879 030 — SIRET 514 879 030 000XX',
    adresse: '16 avenue Christian Doppler, 77700 Bailly-Romainvilliers — France',
    tel: '',
    slug: 'MOB'
  };
};

window.generateDriverInvoice = async function() {
  if(SESSION.role !== 'chauffeur') { showToast('Réservé aux chauffeurs', true); return; }
  if(!SESSION.gerant) { showToast('La facture est établie par le gérant de votre société', true); return; }
  const sel = document.getElementById('driver-inv-month');
  const [year, month] = (sel?.value||'').split('-').map(Number);
  if(isNaN(year)||isNaN(month)){ showToast('Choisissez un mois', true); return; }
  // Facturation le 10 : la facture d'un mois ne s'établit qu'à partir du 10 du mois suivant.
  if(!factOuverte(year, month)) { showToast('La facture ' + factDeMois(year, month) + ' s\'établit à partir du ' + factOuvertureTexte(year, month) + '.', true); return; }

  const me = D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
  if(!me){ showToast('Chauffeur introuvable', true); return; }

  // Courses du chauffeur pour ce mois, terminées — en incluant l'ARCHIVE :
  // les courses closes de plus de 30 jours y sont déplacées, et sans elle la
  // facture d'un mois faite après le 1er du mois suivant oubliait le début
  // du mois (chauffeur sous-payé).
  let _archive = window._archiveCache;
  if(!Array.isArray(_archive)) {
    try { _archive = await fbGet('courses_archive'); } catch(e) { _archive = null; }
    if(Array.isArray(_archive)) window._archiveCache = _archive;
  }
  const _vus = new Set((D.courses||[]).map(c => c._id));
  const _source = (D.courses||[]).concat((Array.isArray(_archive) ? _archive : []).filter(c => !_vus.has(c._id)));
  const courses = _source.filter(c=>{
    if(!courseEstAuChauffeur(c)) return false;
    if(!c.datetime) return false;
    if(!['terminee','depose','payee'].includes(c.statut)) return false;
    const d = new Date(c.datetime);
    return d.getFullYear()===year && d.getMonth()===month;
  });

  if(!courses.length){ showToast('Aucune course terminée ce mois-ci', true); return; }

  const moisNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

  // ── Regrouper les courses par DESTINATAIRE de facturation ──
  // Les courses d'un gérant sont facturées au gérant ; les autres à MOBILEA.
  // On émet une facture distincte (et légalement autonome) par acheteur.
  const groupes = {};
  courses.forEach(c=>{
    const b = window.billingTargetForCourse(c);
    if(!groupes[b.key]) groupes[b.key] = { buyer:b, list:[] };
    groupes[b.key].list.push(c);
  });

  const tvaApplicable = me.soc_tvaapp === 'oui';
  const fmtFR = d => d.toLocaleDateString('fr-FR');
  const dateEmission = new Date();
  const dateLivraison = new Date(year, month+1, 0); // dernier jour du mois facturé
  const dateEcheance = new Date(dateEmission.getTime() + 30*24*3600*1000);

  // MOBILEA d'abord, puis les gérants, pour un ordre stable des pages.
  const cles = Object.keys(groupes).sort((a,b)=> (a==='MOBILEA'?-1:b==='MOBILEA'?1:a.localeCompare(b)));

  // Feuille de style commune à toutes les factures (une par destinataire).
  const invCss = `
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Helvetica Neue',Arial,sans-serif;padding:36px;max-width:760px;margin:auto;color:#111;font-size:13px;line-height:1.6}
    .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #b8860b;padding-bottom:16px;margin-bottom:22px}
    .from{font-size:15px;font-weight:800}.fromd{font-size:11px;color:#555;margin-top:4px}
    .doc{text-align:right}.dt{font-size:20px;font-weight:800;color:#b8860b}.dn{font-size:12px;color:#555}
    .to{background:#f9f9f9;border-radius:8px;padding:14px;margin-bottom:20px}
    .tol{font-size:10px;text-transform:uppercase;color:#888;letter-spacing:1px}
    table{width:100%;border-collapse:collapse;margin:14px 0;font-size:12px}
    th{background:#1a1a1a;color:#fff;padding:8px 10px;text-align:left;font-size:11px}
    th:last-child{text-align:right}
    .totals{margin-left:auto;width:280px;margin-top:10px}
    .tr{display:flex;justify-content:space-between;padding:5px 0}
    .tf{display:flex;justify-content:space-between;padding:10px 0;border-top:2px solid #b8860b;font-size:17px;font-weight:800;color:#b8860b}
    .foot{margin-top:30px;padding-top:14px;border-top:1px solid #ddd;font-size:10px;color:#888}
    @media print{body{padding:16px}}`;

  // Une FACTURE AUTONOME (document PDF à part entière) par destinataire.
  const invoices = [];
  for(const k of cles){
    const g = groupes[k];
    const buyer = g.buyer;
    // CORRECTION TVA : les prix stockés (prixChauffeur, frais d'attente) sont
    // TTC — comme pour la facture client. Il faut donc partir du TTC puis
    // en extraire la part HT et la TVA, et NON pas ajouter 10 % au-dessus.
    // Avant : prix 80 TTC → facture affichait 80 HT + 8 TVA = 88 TTC (bug).
    // Apres : prix 80 TTC → facture 72.73 HT + 7.27 TVA = 80.00 TTC ✓
    let totalTTC = 0;
    const lines = g.list.map(c=>{
      const prixCh = parseFloat(c.prixChauffeur)||0;
      const w = (typeof calcWaitFees==='function') ? calcWaitFees(c) : null;
      const waitCh = w ? w.chauffeurFee : 0;
      const montantTTC = prixCh + waitCh;             // prix stocke = TTC
      // Ligne affichee en HT (compatible avec l'intitule de colonne "Montant HT")
      const montant = tvaApplicable ? (montantTTC / (1 + TVA)) : montantTTC;
      totalTTC += montantTTC;
      return { date: c.datetime ? parseLocalDT(c.datetime).toLocaleDateString('fr-FR',{timeZone:'UTC'}) : '—', ref:c.ref||'', trajet:`${E(c.depart||c.lieu||'—')} → ${E(c.arrivee||c.duree||'—')}`, montant };
    });
    const totalHT = tvaApplicable ? (totalTTC / (1 + TVA)) : totalTTC;
    const tva = tvaApplicable ? (totalTTC - totalHT) : 0;
    const totalHTr = Math.round(totalHT*100)/100;
    const tvaR = Math.round(tva*100)/100;
    const totalTTCr = Math.round(totalTTC*100)/100;
    const numFact = `${me.soc_siret?me.soc_siret.slice(0,4):'CH'}-${year}${String(month+1).padStart(2,'0')}-${(me.prenom||'').slice(0,3).toUpperCase()}-${buyer.slug}`;

    // Enregistrer dans Firebase pour que l'admin / le gérant la voie
    try { localStorage.setItem('mobilea_facture_faite_' + year + '-' + String(month + 1).padStart(2, '0'), '1'); } catch(e) {}   // plus de rappel pour ce mois
    try {
      await fbPush('factures_chauffeurs', {
        chauffeur: SESSION.name, chauffeurId: me._id,
        societe: me.soc_nom||'', siret: me.soc_siret||'',
        destinataire: buyer.nom, destinataireType: buyer.type,
        mois: month, annee: year, moisLabel: moisNames[month]+' '+year,
        nbCourses: g.list.length, totalHT, tva, totalTTC,
        numFacture: numFact, createdAt: new Date().toISOString(), statut:'recue'
      });
    } catch(e) {}

    const lignesHtml = lines.map(l=>`<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${l.date}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;font-size:10px;color:#888">${E(l.ref)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(l.trajet)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right;font-weight:600">${l.montant.toFixed(2)}€</td></tr>`).join('');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Facture ${numFact}</title>
  <style>${invCss}</style></head><body>
    <div class="head">
      <div>
        <div class="from">${E(me.soc_nom||SESSION.name)}</div>
        <div class="fromd">
          ${me.soc_adresse?E(me.soc_adresse)+'<br>':''}
          ${me.soc_siret?'SIRET : '+E(me.soc_siret)+'<br>':''}
          ${me.soc_tva?'N° TVA intra. : '+E(me.soc_tva)+'<br>':(tvaApplicable?'':'TVA non applicable — art. 293 B du CGI<br>')}
          ${me.tel?'Tél : '+E(me.tel):''}
        </div>
      </div>
      <div class="doc">
        <div class="dt">FACTURE</div>
        <div class="dn"><strong>N° ${numFact}</strong></div>
        <div class="dn">Date d'émission : ${fmtFR(dateEmission)}</div>
        <div class="dn">Date de livraison : ${fmtFR(dateLivraison)}</div>
        <div class="dn">Échéance : ${fmtFR(dateEcheance)}</div>
      </div>
    </div>

    <div class="to">
      <div class="tol">Vendeur</div>
      <div style="font-weight:700;margin-top:2px">${E(me.soc_nom||SESSION.name)}</div>
      <div style="font-size:11px;color:#555">${me.soc_siret?'SIRET '+E(me.soc_siret):''}${me.soc_tva?' — TVA '+E(me.soc_tva):''}</div>
    </div>

    <div class="to">
      <div class="tol">Facturé à (Acheteur${buyer.type==='gerant'?' — donneur d\'ordre':''})</div>
      <div style="font-weight:700;margin-top:2px">${E(buyer.nom)}</div>
      <div style="font-size:11px;color:#555">${buyer.ligne2?E(buyer.ligne2):''}${buyer.ligne2&&buyer.adresse?'<br>':''}${buyer.adresse?E(buyer.adresse):''}${buyer.tel?'<br>Tél : '+E(buyer.tel):''}</div>
    </div>

    <div style="font-weight:700;margin-bottom:6px">Prestations de transport de personnes — ${moisNames[month]} ${year}</div>
    <table>
      <thead><tr><th>Date</th><th>Réf</th><th>Désignation</th><th>Montant HT</th></tr></thead>
      <tbody>${lignesHtml}</tbody>
    </table>

    <div class="totals">
      <div class="tr"><span>${tvaApplicable?'Total HT':'Net à payer'}</span><span>${totalHTr.toFixed(2)} €</span></div>
      ${tvaApplicable
        ? `<div class="tr"><span>TVA 10 %</span><span>${tvaR.toFixed(2)} €</span></div>`
        : `<div class="tr" style="font-size:10px;color:#888"><span>TVA non applicable — art. 293 B du CGI</span><span>0.00 €</span></div>`}
      <div class="tf"><span>Total ${tvaApplicable?'TTC':'à payer'}</span><span>${totalTTCr.toFixed(2)} €</span></div>
    </div>

    <div class="foot">
      ${g.list.length} course(s) facturée(s) — ${moisNames[month]} ${year}.<br>
      Conditions de règlement : paiement à 30 jours (échéance ${fmtFR(dateEcheance)}).<br>
      En cas de retard : pénalités au taux de 3 × l'intérêt légal + indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 et D441-5 du Code de commerce).
      ${me.soc_iban?'<br>Règlement par virement — IBAN : '+E(me.soc_iban):''}
      <br><span style="color:#b8860b">Facture conforme au modèle EN 16931 (Factur-X) — profil de données structurées.</span>
    </div>
  </body></html>`;

    invoices.push({ buyer:buyer, numFact:numFact, nbCourses:g.list.length, totalTTC:totalTTCr, html:html });
  }

  // Une seule facture (ex. uniquement MOBILEA) → ouverture directe, comme avant.
  // Plusieurs destinataires → chaque facture est un PDF SÉPARÉ : on affiche un
  // sélecteur pour enregistrer/imprimer chacune indépendamment.
  if(invoices.length === 1){
    openPrintableDoc(invoices[0].html);
    showToast('Facture générée ✓ — utilisez « Imprimer / PDF » pour l\'enregistrer');
  } else {
    window._driverInvoices = invoices;
    window.showInvoiceChooser(invoices, moisNames[month]+' '+year);
    showToast(invoices.length+' factures séparées ✓ — une par société');
  }
};

// Sélecteur : une ligne par facture (= par société destinataire). Chaque
// bouton génère un PDF SÉPARÉ pour cette société uniquement.
window.showInvoiceChooser = function(invoices, moisLabel){
  const old = document.getElementById('invoice-chooser-overlay');
  if(old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'invoice-chooser-overlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(10,10,12,0.72);display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(3px)';
  const rows = invoices.map((inv,i)=>{
    const sous = inv.nbCourses+' course(s) • '+inv.totalTTC.toFixed(2)+' € • N° '+E(inv.numFact);
    const tag = inv.buyer.type==='gerant' ? 'Donneur d\'ordre' : 'MOBILEA';
    return `<div style="display:flex;align-items:center;gap:12px;padding:13px 14px;border:1px solid #eee;border-radius:12px;margin-bottom:10px">
      <div style="flex:1;min-width:0">
        <div style="font-weight:800;font-size:14px;color:#111;overflow:hidden;text-overflow:ellipsis">${E(inv.buyer.nom)}</div>
        <div style="font-size:11px;color:#888;margin-top:2px">${sous}</div>
        <div style="font-size:10px;color:#b8860b;font-weight:700;margin-top:2px">${tag}</div>
      </div>
      <button onclick="window.openPrintableDoc(window._driverInvoices[${i}].html)" style="flex-shrink:0;background:#b8860b;border:none;border-radius:10px;padding:11px 14px;color:#fff;font-weight:700;font-size:13px;cursor:pointer">🖨️ PDF</button>
    </div>`;
  }).join('');
  ov.innerHTML = `<div style="background:#fff;border-radius:18px;max-width:440px;width:100%;max-height:88vh;overflow:auto;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,0.4)">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px">
      <div style="font-family:'Inter',sans-serif;font-size:18px;font-weight:800;color:#111">Vos factures — ${E(moisLabel)}</div>
      <button onclick="document.getElementById('invoice-chooser-overlay').remove()" style="background:#f0f0f0;border:none;border-radius:8px;width:32px;height:32px;font-size:16px;cursor:pointer;flex-shrink:0">✕</button>
    </div>
    <div style="font-size:12px;color:#666;margin-bottom:16px">Une facture <b>séparée</b> par société. Touchez « PDF » sur chaque ligne pour l'enregistrer ou l'imprimer individuellement.</div>
    ${rows}
  </div>`;
  document.body.appendChild(ov);
};

window.generateDriverPDF = function(courseId) {
  const c = D.courses.find(x=>x._id===courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  healCoursePax(c); // auto-rattrapage noms/tél des passagers
  // Récupérer la fiche du chauffeur assigné (pour ses infos société/personnelles)
  const drv = (D.chauffeurs||[]).find(ch => (ch.prenom+(ch.nom?' '+ch.nom:'')) === c.chauffeur) || {};
  const estSousTraitant = !!(drv.soc_nom || drv.soustraitant);
  // Immatriculation : priorité au "véhicule du jour" choisi pour le chauffeur,
  // sinon véhicule attaché à la course, sinon 1er véhicule rattaché au chauffeur.
  const vehImmat = drv.vehImmatJour || c.vehImmat || c.immat
    || ((D.vehicules||[]).find(v => v.chauffeur === c.chauffeur)?.immat) || '';
  const dateStr = c.datetime ? parseLocalDT(c.datetime).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}) : '—';
  const timeStr = c.datetime ? c.datetime.slice(11,16) : '—';
  const vehLabel = {berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'Van PMR',limousine:'Limousine'}[c.vehicule]||'Berline';
  const prixCh = parseFloat(c.prixChauffeur)||0;
  const w = (typeof calcWaitFees==='function') ? calcWaitFees(c) : null;
  const waitCh = w ? w.chauffeurFee : 0;
  const totalCh = prixCh + waitCh;
  // Donneur d'ordre : si la course a été créée par un gérant, c'est SA société
  // qui a confié la mission (et à qui le chauffeur facturera), pas MOBILEA.
  const estGerant = (c.creePar==='gerant' && c.donneurOrdre && (c.donneurOrdre.nom||'').trim());
  const dondo = estGerant ? c.donneurOrdre : null;
  const commLabel = estGerant ? ('Commission à reverser à '+ (dondo.nom||'votre donneur d\'ordre')) : 'Commission à reverser à MOBILEA';
  // Liste passagers du bon de commande : utilise le tableau structuré si présent,
  // sinon fallback sur les champs simples. Si pas de nom, on affiche "Passager N"
  // (au lieu de "—") pour que le tableau soit lisible.
  let paxList = '';
  if (c.passagers && c.passagers.length) {
    paxList = c.passagers.map(function(p, i){
      const nom = ((p.prenom||'')+(p.nom?' '+p.nom:'')).trim() || 'Passager '+(i+1);
      return `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(nom)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(p.tel||'—')}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(p.vol||c.vol||'—')}</td></tr>`;
    }).join('');
  } else {
    const _pNom = nomPassagerChauffeur(c);
    const _pTel = telPassagerChauffeur(c);
    const _pVol = c.vol || '—';
    if (_pNom && _pNom !== '—') {
      paxList = `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(_pNom)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(_pTel||'—')}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${E(_pVol)}</td></tr>`;
    }
  }
  if (!paxList) paxList = '<tr><td colspan="3" style="padding:10px;text-align:center;color:#999">Aucun passager renseigné</td></tr>';

  openPrintableDoc(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bon de commande ${E(c.ref||c._id.slice(0,6))}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Helvetica Neue',Arial,sans-serif;padding:36px;max-width:720px;margin:auto;color:#111;font-size:13px;line-height:1.6}
    .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #b8860b;padding-bottom:16px;margin-bottom:22px}
    .co{font-size:22px;font-weight:900;color:#b8860b;letter-spacing:1.5px}
    .cb{font-size:10px;color:#666;text-transform:uppercase;letter-spacing:1px}
    .doc{text-align:right}.dt{font-size:18px;font-weight:700}.dn{font-size:12px;color:#555}
    .sec{margin-bottom:20px}
    .st{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#b8860b;margin-bottom:8px;border-bottom:1px solid #eee;padding-bottom:4px}
    .row{display:flex;margin-bottom:6px}
    .lbl{width:140px;color:#777;flex-shrink:0}.val{font-weight:600}
    table{width:100%;border-collapse:collapse;margin-top:6px;font-size:12px}
    th{background:#1a1a1a;color:#fff;padding:7px 10px;text-align:left;font-size:11px}
    .price{background:#fdf6e3;border:1px solid #b8860b;border-radius:8px;padding:14px 18px;margin-top:10px}
    .pline{display:flex;justify-content:space-between;padding:4px 0;font-size:13px}
    .pfinal{display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #b8860b;font-size:17px;font-weight:800;color:#b8860b;margin-top:4px}
    .foot{margin-top:30px;padding-top:14px;border-top:1px solid #ddd;font-size:10px;color:#888}
    @media print{body{padding:16px}}
  </style></head><body>
    <div class="head">
      ${estGerant
        ? `<div><div class="co">${E(dondo.nom||'')}</div><div class="cb">${dondo.siret?'SIRET '+E(dondo.siret):'Donneur d\'ordre'}</div></div>`
        : `<div><div class="co">MOBILEA</div><div class="cb">by MOBILEA &bull; SIREN 514 879 030</div></div>`}
      <div class="doc"><div class="dt">BON DE COMMANDE</div><div class="dn">N° ${E(c.ref||c._id.slice(0,8).toUpperCase())}</div><div class="dn">Émis le ${new Date().toLocaleDateString('fr-FR')}</div></div>
    </div>

    <div class="sec">
      <div class="st">${estSousTraitant ? 'Chauffeur sous-traitant' : 'Chauffeur'}</div>
      <div class="row"><div class="lbl">Nom</div><div class="val">${E(c.chauffeur||'—')}</div></div>
      ${drv.tel?`<div class="row"><div class="lbl">Téléphone</div><div class="val">${E(drv.tel)}</div></div>`:''}
      ${drv.carteVtc?`<div class="row"><div class="lbl">Carte VTC n°</div><div class="val">${E(drv.carteVtc)}</div></div>`:''}
      <div class="row"><div class="lbl">Véhicule</div><div class="val">${vehLabel}</div></div>
      ${vehImmat?`<div class="row"><div class="lbl">Immatriculation</div><div class="val">${E(vehImmat)}</div></div>`:''}
    </div>

    ${estSousTraitant ? `<div class="sec">
      <div class="st">Société sous-traitante</div>
      ${drv.soc_nom?`<div class="row"><div class="lbl">Raison sociale</div><div class="val">${E(drv.soc_nom)}</div></div>`:''}
      ${drv.soc_siret?`<div class="row"><div class="lbl">SIRET</div><div class="val">${E(drv.soc_siret)}</div></div>`:''}
      ${drv.soc_adresse?`<div class="row"><div class="lbl">Adresse</div><div class="val">${E(drv.soc_adresse)}</div></div>`:''}
      ${drv.soc_tva?`<div class="row"><div class="lbl">N° TVA intra.</div><div class="val">${E(drv.soc_tva)}</div></div>`:''}
      <div class="row"><div class="lbl">Régime TVA</div><div class="val">${drv.soc_tvaapp==='oui'?'Assujetti (TVA 10%)':'Non assujetti — TVA non applicable, art. 293 B du CGI'}</div></div>
    </div>` : ''}

    ${estGerant ? `<div class="sec">
      <div class="st">Donneur d'ordre</div>
      <div class="row"><div class="lbl">Raison sociale</div><div class="val">${E(dondo.nom||'—')}</div></div>
      ${dondo.contact?`<div class="row"><div class="lbl">Contact</div><div class="val">${E(dondo.contact)}</div></div>`:''}
      ${dondo.siret?`<div class="row"><div class="lbl">SIRET</div><div class="val">${E(dondo.siret)}</div></div>`:''}
      ${dondo.adresse?`<div class="row"><div class="lbl">Adresse</div><div class="val">${E(dondo.adresse)}</div></div>`:''}
      ${dondo.tva?`<div class="row"><div class="lbl">N° TVA intra.</div><div class="val">${E(dondo.tva)}</div></div>`:''}
      ${dondo.tel?`<div class="row"><div class="lbl">Téléphone</div><div class="val">${E(dondo.tel)}</div></div>`:''}
      <div class="row"><div class="lbl">Facturation</div><div class="val" style="color:#b8860b;font-weight:700">Facture à adresser à ce donneur d'ordre</div></div>
    </div>` : ''}

    <div class="sec">
      <div class="st">Détails de la course</div>
      <div class="row"><div class="lbl">Date</div><div class="val">${dateStr}</div></div>
      <div class="row"><div class="lbl">Heure</div><div class="val">${timeStr}</div></div>
      <div class="row"><div class="lbl">Paiement</div><div class="val" style="font-weight:800;color:${estPaiementABord(c)?'#15803d':'#1d4ed8'}">${estPaiementABord(c)?'💵 À encaisser à bord':'🧾 En compte — rien à encaisser'}</div></div>
      ${trajetLabel(c)?`<div class="row"><div class="lbl">Trajet estimé</div><div class="val">${trajetLabel(c)}</div></div>`:''}
      <div class="row"><div class="lbl">Client</div><div class="val">${E(nomPassagerChauffeur(c))}</div></div>
      <div class="row"><div class="lbl">Départ</div><div class="val">${E(c.depart||c.lieu||'—')}</div></div>
      <div class="row"><div class="lbl">${(c.type==='mad' && !c.arrivee)?'Mise à disposition':'Arrivée'}</div><div class="val">${E(c.arrivee||c.duree||'—')}</div></div>
      ${c.terminaux?`<div class="row"><div class="lbl">Terminal</div><div class="val">${E(c.terminaux)}</div></div>`:''}
      ${c.vol?`<div class="row"><div class="lbl">N° de vol</div><div class="val">${E(c.vol)}</div></div>`:''}
      <div class="row"><div class="lbl">Passagers</div><div class="val">${c.pax||c.passagers?.length||1}${c.bags||c.bagages?' &bull; '+(c.bags||c.bagages)+' bagage(s)':''}</div></div>
      ${c.options&&c.options.length?`<div class="row"><div class="lbl">Options</div><div class="val">${c.options.join(', ')}</div></div>`:''}
      ${c.notes?`<div class="row"><div class="lbl">Notes</div><div class="val">${E(c.notes)}</div></div>`:''}
    </div>

    <div class="sec">
      <div class="st">Passagers</div>
      <table><thead><tr><th>Nom</th><th>Téléphone</th><th>Vol</th></tr></thead><tbody>${paxList}</tbody></table>
    </div>

    <div class="sec">
      <div class="st">Rémunération chauffeur</div>
      <div class="price">
        ${estPaiementABord(c)
          ? `<div class="pline"><span>Prix de la course (à encaisser du client)</span><span>${(parseFloat(c.prix)||0).toFixed(2)}€</span></div>
             <div class="pline"><span>Votre part chauffeur</span><span>${prixCh.toFixed(2)}€</span></div>
             ${waitCh>0?`<div class="pline" style="color:#0891b2"><span>Temps d'attente (${w.chauffeurMode==='minute' ? (w.chauffeurTranches+' min') : (w.chauffeurTranches+'×'+(w.chauffeurTrancheMin||30)+' min')})</span><span>+${waitCh.toFixed(2)}€</span></div>`:''}
             <div class="pline" style="color:#d97706"><span>${commLabel}</span><span>−${Math.max(0,(parseFloat(c.prix)||0)-prixCh).toFixed(2)}€</span></div>
             <div class="pfinal"><span>À encaisser du client (à bord)</span><span>${(parseFloat(c.prix)||0).toFixed(2)}€</span></div>`
          : `<div class="pline"><span>Course</span><span>${prixCh.toFixed(2)}€</span></div>
             ${waitCh>0?`<div class="pline" style="color:#0891b2"><span>Temps d'attente (${w.chauffeurMode==='minute' ? (w.chauffeurTranches+' min') : (w.chauffeurTranches+'×'+(w.chauffeurTrancheMin||30)+' min')})</span><span>+${waitCh.toFixed(2)}€</span></div>`:''}
             <div class="pfinal"><span>Total à percevoir</span><span>${totalCh.toFixed(2)}€</span></div>`
        }
      </div>
      ${estPaiementABord(c)?`<div style="font-size:10px;color:#92400e;margin-top:6px;line-height:1.4">Paiement à bord : encaissez ${(parseFloat(c.prix)||0).toFixed(0)}€ auprès du client. Votre part est de ${prixCh.toFixed(0)}€ ; la commission de ${Math.max(0,(parseFloat(c.prix)||0)-prixCh).toFixed(0)}€ sera reportée sur votre facture.</div>`:''}
    </div>

    <div class="foot">
      <div style="margin-bottom:8px"><b>Mentions légales — Transport public particulier de personnes (VTC)</b></div>
      Prestation de transport réalisée avec chauffeur (VTC) conformément aux articles L.3122-1 et suivants du Code des transports. Réservation préalable obligatoire — la maraude est interdite (art. L.3120-2). Le présent bon de commande formalise la mission de transport confiée au chauffeur${estSousTraitant?' sous-traitant désigné ci-dessus':''}${estGerant?' par le donneur d\'ordre '+E(dondo.nom||''):''} et vaut ordre de mission.
      ${estSousTraitant?'<br>Le chauffeur sous-traitant atteste être inscrit au registre VTC, disposer d\'une carte professionnelle VTC en cours de validité, d\'une assurance RC professionnelle transport de personnes, et être à jour de ses obligations légales, sociales et fiscales.':''}
      ${estGerant?'<br><b>Facturation :</b> la prestation est à facturer par le chauffeur au donneur d\'ordre ci-dessus, et non à MOBILEA.':''}
      <br><br>
      ${estGerant
        ? `Document établi pour le compte de ${E(dondo.nom||'')}. Montant net à percevoir pour la prestation réalisée.<br>
      <b>${E(dondo.nom||'')}</b>${dondo.siret?' &bull; SIRET '+E(dondo.siret):''}${dondo.adresse?' &bull; '+E(dondo.adresse):''}${dondo.tva?' &bull; TVA '+E(dondo.tva):''}${dondo.tel?' &bull; '+E(dondo.tel):''}`
        : `Document généré par l'application MOBILEA. Montant net à percevoir pour la prestation réalisée.<br>
      <b>MOBILEA SARL</b> &bull; SIREN 514 879 030 &bull; Bailly-Romainvilliers 77700 &bull; Inscrite au registre VTC &bull; mobilea.fr`}
    </div>
  </body></html>`);
};

// Bouton sens unique — avance seulement, une course à la fois
// Coche/décoche "récupération aéroport" — affiche le champ heure d'atterrissage
window.toggleRecupAeroport = async function(id, checked) {
  const wrap = document.getElementById('atter-wrap-'+id);
  if(wrap) wrap.style.display = checked ? '' : 'none';
  try { await fbUpdate('courses', id, { recupAeroport: checked }); } catch(e){}
};

// Enregistre l'heure d'atterrissage saisie par le chauffeur
window.saveHeureAtterrissage = async function(id) {
  const inp = document.getElementById('atter-'+id);
  if(!inp || !inp.value) { showToast('Saisissez l\'heure d\'atterrissage', true); return; }
  const c = D.courses.find(x=>x._id===id);
  // Construire un datetime complet : date de la course + heure saisie
  const baseDate = c?.datetime ? c.datetime.slice(0,10) : new Date().toISOString().slice(0,10);
  const iso = baseDate + 'T' + inp.value + ':00';
  try {
    await fbUpdate('courses', id, { recupAeroport: true, heureAtterrissage: iso });
    showToast('Heure d\'atterrissage enregistrée ✓ — l\'attente démarre à ' + inp.value);
    await loadAll();
  } catch(e) { showToast('Erreur enregistrement', true); }
};

// Validation d'un pointage (début ou fin) par le chauffeur, avec confirmation.
window.confirmerPointage = async function(id, type) {
  const c = D.courses.find(x => x._id === id);
  if(!c) return;
  const inputId = (type === 'debut' ? 'pt-debut-' : 'pt-fin-') + id;
  const el = document.getElementById(inputId);
  const val = el ? (el.value || '').trim() : '';
  if(!val) {
    showToast('Veuillez d\'abord saisir l\'heure.', true);
    return;
  }
  // Contrôle de cohérence : la fin ne peut pas être avant le début.
  if(type === 'fin' && c.pointeuseDebut && val < c.pointeuseDebut) {
    showToast('L\'heure de fin ne peut pas être avant l\'heure de début ('+c.pointeuseDebut+').', true);
    return;
  }
  // Demande de confirmation explicite avant d'enregistrer.
  const question = type === 'debut'
    ? 'Êtes-vous sûr d\'avoir commencé à travailler à '+val+' ?'
    : 'Êtes-vous sûr d\'avoir terminé à '+val+' ?';
  if(!confirm(question)) return;

  const champ = type === 'debut' ? 'pointeuseDebut' : 'pointeuseFin';
  try {
    await fbUpdate('courses', id, { [champ]: val, [champ+'Le']: new Date().toISOString() });
    c[champ] = val; // maj locale immédiate
    showToast(type === 'debut' ? '✓ Heure de début enregistrée : '+val : '✓ Heure de fin enregistrée : '+val);
    if(typeof renderMesCourses === 'function') renderMesCourses();
  } catch(e) {
    showToast('Erreur lors de l\'enregistrement. Réessayez.', true);
  }
};

// ─── bloc d'origine : lignes 14913 à 15247 de app.js (version du 14/12/2026, 14 modules) ───
// Le chauffeur accepte une réservation ouverte à tous. Le PREMIER qui accepte
// gagne : on relit la course juste avant d'écrire pour vérifier qu'elle est
// encore libre. Si un autre chauffeur l'a prise entre-temps, on prévient.
// Admin/dispatch : proposer une course UNIQUEMENT aux chauffeurs prioritaires,
// à l'avance. Contrairement à ouvrirCourseATous, ça ne s'ouvre PAS à tous après
// un délai — c'est le dispatch qui décide ensuite d'ouvrir à tous s'il le veut.
// Peut se faire des jours avant la course.
// ── NOTIFICATIONS DES OFFRES ───────────────────────────────────────────
// Résumé court d'un transfert pour une notification :
// « mar. 21 oct. à 14:30 · CDG T2 → Disneyland · Berline · 3 pax »
function _resumeTransfertNotif(c, avecClient) {
  var d = '';
  try { if(c.datetime) d = new Date(c.datetime).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).replace(/,?\s+(\d{1,2}:\d{2})$/,' à $1'); } catch(e){}
  var parts = [];
  if(d) parts.push(d);
  parts.push(((c.depart||c.lieu||'?')+' → '+(c.arrivee||'?')).slice(0,120));
  if(avecClient && c.client) parts.push(String(c.client).slice(0,40));
  if(c.vehicule) parts.push(String(c.vehicule).slice(0,20));
  if(c.pax) parts.push(c.pax+' pax');
  if(c.vol) parts.push('vol '+String(c.vol).slice(0,12));
  return parts.join(' · ');
}

// Prévenir les chauffeurs qu'un ou plusieurs transferts sont proposés.
//   mode 'prio' → uniquement les chauffeurs ⭐ prioritaires
//   mode 'tous' → tous les chauffeurs (tag role=chauffeur)
async function notifierOffreChauffeurs(courses, mode) {
  courses = (courses||[]).filter(Boolean);
  if(!courses.length) return;
  var prio = (mode === 'prio');
  var titre, msg;
  if(courses.length === 1) {
    titre = prio ? '⭐ Transfert proposé en priorité' : '🙋 Transfert à prendre';
    msg = _resumeTransfertNotif(courses[0], false) + ' — le premier qui accepte le garde';
  } else {
    var dts = courses.map(function(c){ return c.datetime||''; }).filter(Boolean).sort();
    var f = function(x){ try { return new Date(x).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}); } catch(e){ return ''; } };
    var periode = dts.length ? (f(dts[0]) === f(dts[dts.length-1]) ? ' le '+f(dts[0]) : ' du '+f(dts[0])+' au '+f(dts[dts.length-1])) : '';
    titre = prio ? ('⭐ '+courses.length+' transferts proposés en priorité') : ('🙋 '+courses.length+' transferts à prendre');
    msg = courses.length+' transferts'+periode+' — ouvrez l\'app pour les accepter (premier arrivé, premier servi)';
  }
  var opts = courses.length === 1 ? { courseId: courses[0]._id } : undefined;
  try {
    var _recoit = function(ch){ return courses.some(function(c){ return gammeChauffeurRecoit(ch.vehicule || 'berline', c.vehicule); }); };   // c54
    var _staff = SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch') && (D.chauffeurs||[]).length > 1;
    if(prio) {
      var ids = (D.chauffeurs||[]).filter(function(ch){ return ch.prioritaire === true && !ch.archived && !ch.blocked && _recoit(ch); })
        .map(function(ch){ return ch._id; }).filter(Boolean);
      // Le service de notifications accepte 50 destinataires par envoi.
      for(var i=0; i<ids.length; i+=50) {
        await sendPushNotification(titre, msg, null, ids.slice(i, i+50), null, opts);
      }
    } else if(_staff) {
      var ids2 = (D.chauffeurs||[]).filter(function(ch){ return !ch.archived && !ch.blocked && _recoit(ch); }).map(function(ch){ return ch._id; }).filter(Boolean);
      for(var k=0; k<ids2.length; k+=50) {
        await sendPushNotification(titre, msg, null, ids2.slice(k, k+50), null, opts);
      }
    } else {
      await sendPushNotification(titre, msg, null, null, { key:'role', value:'chauffeur' }, opts);
    }
  } catch(e) { console.warn('notifierOffreChauffeurs:', e); }
}

// Un chauffeur vient d'accepter un transfert proposé → prévenir le dispatch.
// Transfert créé par un GÉRANT : c'est privé → on prévient le gérant, pas le dispatch.
async function notifierAcceptationTransfert(c, nomChauffeur) {
  if(!c) return;
  var titre = '✅ ' + (nomChauffeur||'Un chauffeur') + ' accepte le transfert';
  var msg = _resumeTransfertNotif(c, true);
  try {
    if(c.creePar === 'gerant' && c.createdByUid) {
      var liste = D.chauffeurs || [];
      var g = liste.find(function(ch){ return ch.uid === c.createdByUid; });
      if(!g) { try { liste = await fbGet('chauffeurs') || []; g = liste.find(function(ch){ return ch.uid === c.createdByUid; }); } catch(e){} }
      if(g && g._id) await sendPushNotification(titre, msg, null, [g._id], null, { courseId: c._id });
      return;
    }
    await sendPushNotification(titre, msg, null, null, { key:'role', value:'staff' }, { courseId: c._id });
  } catch(e) { console.warn('notifierAcceptationTransfert:', e); }
}

// Note / message d'un chauffeur sur un transfert (11/12/2026) : prévient celui
// qui gère ce transfert. Transfert créé par un GÉRANT (privé) -> le gérant ;
// sinon -> le dispatch MOBILEA (tag staff).
async function notifierResponsableCourse(c, titre, msg) {
  try {
    if(c && c.creePar === 'gerant' && c.createdByUid) {
      var liste = D.chauffeurs || [];
      var g = liste.find(function(ch){ return ch.uid === c.createdByUid; });
      if(!g) { try { liste = await fbGet('chauffeurs') || []; g = liste.find(function(ch){ return ch.uid === c.createdByUid; }); } catch(e){} }
      if(g && g._id) await sendPushNotification(titre, msg, null, [g._id], null, { courseId: c._id });
      return; // transfert privé du gérant : jamais vers le dispatch MOBILEA
    }
    await notifierStaff(titre, msg);
  } catch(e) { console.warn('notifierResponsableCourse:', e); }
}

window.proposerAuxPrioritaires = async function(id) {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Réservé à l\'admin/dispatch', true); return;
  }
  const c = D.courses.find(x=>x._id===id);
  if(!c) return;
  const prioritaires = (D.chauffeurs||[]).filter(ch => ch.prioritaire === true && !ch.archived && !ch.blocked);
  if(prioritaires.length === 0) {
    showToast('Aucun chauffeur prioritaire défini. Cochez ⭐ sur une fiche chauffeur.', true);
    return;
  }
  const noms = prioritaires.map(ch=>(ch.prenom||'')+(ch.nom?' '+ch.nom:'')).join(', ');
  if(!confirm(`Proposer ce transfert à ${prioritaires.length} chauffeur(s) prioritaire(s) ?\n\n${noms}\n\nLe premier qui accepte le garde. Il ne s'ouvrira PAS automatiquement aux autres — vous gardez la main.\n📍 ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}\n📅 ${c.datetime ? new Date(c.datetime).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : ''}`)) return;
  try {
    await fbUpdate('courses', id, { statut:'offre_prioritaire', chauffeur:'', offerChauffeurId:null, prioritaireExpire:null, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
    await addLog(`⭐ Transfert proposé aux prioritaires (à l'avance) : ${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')} (par ${SESSION.name})`, id);
    await notifierOffreChauffeurs([c], 'prio');
    showToast('⭐ Proposé aux chauffeurs prioritaires (notifiés)');
    const ov = document.getElementById('course-edit-ov'); if(ov) ov.remove();
  } catch(e) { showToast('Erreur', true); }
};

// Envoi groupé : proposer aux prioritaires toutes les courses non attribuées
// d'une journée donnée (par défaut demain). Le dispatch garde la main.
window.proposerJourAuxPrioritaires = async function(dateStr) {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Réservé à l\'admin/dispatch', true); return;
  }
  const prioritaires = (D.chauffeurs||[]).filter(ch => ch.prioritaire === true && !ch.archived && !ch.blocked);
  if(prioritaires.length === 0) {
    showToast('Aucun chauffeur prioritaire défini. Cochez ⭐ sur une fiche chauffeur.', true);
    return;
  }
  // Courses du jour choisi, non attribuées et pas déjà en offre
  const jour = dateStr; // 'YYYY-MM-DD'
  const eligibles = (D.courses||[]).filter(c => {
    if(!c.datetime || !c.datetime.startsWith(jour)) return false;
    if(c.chauffeur) return false;
    if(['offre_prioritaire','offre_ouverte','terminee','payee','annulee'].includes(c.statut)) return false;
    return true;
  });
  if(eligibles.length === 0) {
    showToast('Aucune course à proposer pour ce jour (déjà attribuées ou déjà proposées)', true);
    return;
  }
  const jourLbl = new Date(jour+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  if(!confirm(`Proposer ${eligibles.length} transfert(s) du ${jourLbl} aux ${prioritaires.length} chauffeur(s) prioritaire(s) ?\n\nLe premier qui accepte chaque course la garde. Elles ne s'ouvriront PAS automatiquement aux autres.`)) return;
  let ok = 0;
  const _proposees = [];
  for(const c of eligibles) {
    try {
      await fbUpdate('courses', c._id, { statut:'offre_prioritaire', chauffeur:'', offerChauffeurId:null, prioritaireExpire:null, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
      ok++; _proposees.push(c);
    } catch(e) {}
  }
  await addLog(`⭐ ${ok} transfert(s) du ${jourLbl} proposé(s) aux prioritaires (envoi groupé par ${SESSION.name})`);
  await notifierOffreChauffeurs(_proposees, 'prio');
  showToast(`⭐ ${ok} transfert(s) proposé(s) aux prioritaires`);
};

// Admin/dispatch : proposer une réservation. Elle va D'ABORD aux chauffeurs
// prioritaires. Si aucun n'accepte dans le délai (10 min), elle s'ouvre
// automatiquement à TOUS. Le premier qui accepte la garde.
const DELAI_PRIORITAIRE_MIN = 10; // minutes avant ouverture à tous
window.ouvrirCourseATous = async function(id) {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Réservé à l\'admin/dispatch', true); return;
  }
  const c = D.courses.find(x=>x._id===id);
  if(!c) return;
  // Y a-t-il des chauffeurs prioritaires ?
  const prioritaires = (D.chauffeurs||[]).filter(ch => ch.prioritaire === true && !ch.archived);
  const expire = new Date(Date.now() + DELAI_PRIORITAIRE_MIN*60000).toISOString();
  if(prioritaires.length > 0) {
    if(!confirm(`Proposer ce transfert aux ${prioritaires.length} chauffeur(s) prioritaire(s) ?\n\nSi personne n'accepte sous ${DELAI_PRIORITAIRE_MIN} min, il sera automatiquement proposé à TOUS.\n📍 ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}`)) return;
    try {
      await fbUpdate('courses', id, { statut:'offre_prioritaire', chauffeur:'', offerChauffeurId:null, prioritaireExpire:expire, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
      await addLog(`⭐ Transfert proposé aux prioritaires : ${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')} (par ${SESSION.name})`, id);
      await notifierOffreChauffeurs([c], 'prio');
      showToast('⭐ Proposé aux chauffeurs prioritaires (notifiés)');
      const ov = document.getElementById('course-edit-ov'); if(ov) ov.remove();
    } catch(e) { showToast('Erreur', true); }
  } else {
    // Pas de prioritaires → directement à tous
    if(!confirm(`Proposer ce transfert à TOUS les chauffeurs ?\n\nLe premier qui accepte le gardera.\n📍 ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}`)) return;
    try {
      await fbUpdate('courses', id, { statut:'offre_ouverte', chauffeur:'', offerChauffeurId:null, ouverteLe:new Date().toISOString(), ouvertePar:SESSION.name });
      await addLog(`🙋 Transfert ouvert à tous : ${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')} (par ${SESSION.name})`, id);
      await notifierOffreChauffeurs([c], 'tous');
      showToast('🙋 Transfert proposé à tous les chauffeurs (notifiés)');
      const ov = document.getElementById('course-edit-ov'); if(ov) ov.remove();
    } catch(e) { showToast('Erreur', true); }
  }
};

// Bascule automatique : les offres prioritaires expirées passent à "ouvert à tous".
// Appelée périodiquement (admin/dispatch) et au chargement.
async function verifierOffresPrioritairesExpirees() {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) return;
  const now = Date.now();
  const expirees = (D.courses||[]).filter(c => c.statut==='offre_prioritaire' && c.prioritaireExpire && new Date(c.prioritaireExpire).getTime() <= now && !c.chauffeur);
  for(const c of expirees) {
    try {
      await fbUpdate('courses', c._id, { statut:'offre_ouverte', prioritaireExpire:null });
      c.statut = 'offre_ouverte'; c.prioritaireExpire = null; // évite un 2e envoi au prochain passage
      await addLog(`🙋 Transfert ouvert à tous (délai prioritaire écoulé) : ${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}`, c._id);
      await notifierOffreChauffeurs([c], 'tous');
    } catch(e) {}
  }
}

window.accepterOffreOuverte = async function(id) {
  const c = D.courses.find(x=>x._id===id);
  if(!c) return;
  if(!(await docsGarde((D.chauffeurs||[]).find(x=>x._id===SESSION.chauffeurId), { moi:true }))) return;
  if(!(await vjGarde())) return;
  { const _m = chPhotoMoi();                                                                    // c54
    if(!((c.offerChauffeurId && SESSION.chauffeurId && c.offerChauffeurId === SESSION.chauffeurId) || gammeChauffeurRecoit((_m && _m.vehicule) || 'berline', c.vehicule))) { showToast('Ce transfert ne correspond pas à votre gamme de véhicule', true); return; } }
  if(!confirm(`Accepter ce transfert ?\n\n📍 ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}\n📅 ${c.datetime ? new Date(c.datetime).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : ''}\n\nVous serez responsable de cette course.`)) return;
  try {
    // Relire l'état frais depuis Firebase (anti-collision entre chauffeurs)
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/courses/${id}.json${authParam(token)}`);
    const fresh = await r.json();
    if(!fresh || !['offre_ouverte','offre_prioritaire'].includes(fresh.statut) || fresh.chauffeur) {
      showToast('⛱️ Trop tard — ce transfert vient d\'être pris par un autre chauffeur', true);
      return;
    }
    // Encore libre → je le prends
    const monUid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : chauffeurUidByName(SESSION.name);
    await fbUpdate('courses', id, {
      chauffeur: SESSION.name,
      chauffeurUid: monUid,
      statut: 'acceptee',
      accepteePar: SESSION.name,
      accepteeLe: new Date().toISOString()
    });
    await addLog(`🙋 ${SESSION.name} a accepté le transfert ouvert : ${c.client||''} — ${(c.depart||c.lieu||'')} → ${(c.arrivee||'')}`, id);
    // Prévenir le dispatch (ou le gérant pour un transfert gérant)
    try { await notifierAcceptationTransfert(Object.assign({}, c, fresh, { _id:id }), SESSION.name); } catch(e){}
    // ── RAFRAÎCHISSEMENT IMMÉDIAT ──────────────────────────────────────────
    // Sans ça, sur iOS l'écran restait figé (il fallait fermer/rouvrir l'app) :
    // le listener/poll pouvait tarder. On met à jour la copie locale et on
    // redessine tout de suite pour que l'offre quitte « à prendre » et
    // apparaisse dans « Mes courses » sans attendre.
    try {
      var loc = (D.courses||[]).find(function(x){return x._id===id;});
      if(loc){ loc.chauffeur = SESSION.name; loc.chauffeurUid = monUid; loc.statut = 'acceptee'; loc.accepteePar = SESSION.name; loc.accepteeLe = new Date().toISOString(); }
      fbInvalidate('courses');
      window._lastDriverSig = undefined; // forcer le prochain poll à redessiner
      if(typeof renderMesCourses === 'function') renderMesCourses();
    } catch(e){}
    try { await notifierClient(c, '🚕 Chauffeur assigné', SESSION.name+' prend en charge votre course. Suivez-la en direct dans l\'app.'); } catch(e){}
    showToast('✅ Transfert accepté ! Il est à vous.');
  } catch(e) {
    showToast('Erreur — réessayez', true);
  }
};

window.driverNextStep = async function(id, nextStatut) {
  const c = D.courses.find(x=>x._id===id);
  if(!c) return;

  // RAPPEL ENCAISSEMENT : juste avant de terminer une course payée à bord,
  // on rappelle au chauffeur le montant EXACT à encaisser du client, pour
  // qu'il n'oublie pas et qu'il réclame bien le prix client (pas son prix).
  if(nextStatut === 'terminee' && estPaiementABord(c) && (SESSION.voirPrix !== false)) {
    const prixClient = parseFloat(c.prix)||0;
    if(prixClient > 0) {
      const prixCh = parseFloat(c.prixChauffeur)||0;
      const retro = Math.max(0, prixClient - prixCh);
      const msg = `💵 PAIEMENT À BORD\n\n`
        + `Avez-vous bien encaissé ${prixClient.toFixed(2)}€ du client ?\n\n`
        + (retro > 0 ? `• Votre part : ${prixCh.toFixed(2)}€\n• À reverser à ${window.nomMarque ? window.nomMarque() : 'MOBILEA'} : ${retro.toFixed(2)}€ (reporté sur votre facture)\n\n` : '')
        + `Cliquez sur OK uniquement si le paiement est bien encaissé.`;
      if(!confirm(msg)) return; // annulé → la course reste en cours
    }
  }

  // Vérifier qu'on avance bien dans le bon sens
  const order = ['nouvelle','en_attente','attribuee','acceptee','en_route','sur_place','onboard','depose','terminee'];
  const cur = order.indexOf(c.statut);
  const nxt = order.indexOf(nextStatut);
  if(nxt <= cur) { showToast('Impossible de revenir en arrière',true); return; }

  // Bloquer si une autre course est déjà en cours (statut actif avancé)
  const activeStatuts = ['en_route','sur_place','onboard','depose'];
  const autreEnCours = D.courses.find(x=>
    x._id !== id &&
    x.chauffeur === SESSION.name &&
    activeStatuts.includes(x.statut)
  );

  // Si on essaie de mettre en route/sur place/onboard alors qu'une autre est déjà active
  if(autreEnCours && activeStatuts.includes(nextStatut)) {
    const dep = autreEnCours.depart||autreEnCours.lieu||'';
    const time = autreEnCours.datetime?.slice(11,16)||'';
    showToast('Terminez d abord : '+autreEnCours.client+' '+time, true);
    return;
  }

  // Le statut "Sur place" ne nécessite plus de vérification de localisation :
  // le chauffeur peut se déclarer sur place librement, sans contrôle de distance.

  // Véhicule du jour obligatoire pour accepter / démarrer une mission.
  if((nextStatut === 'acceptee' || nextStatut === 'en_route') && !(await vjGarde())) return;

  await driverUpd(id, nextStatut, null);

  // Prévenir le CLIENT de l'avancement de SA course (si notifications activées).
  try {
    var _cCli = D.courses.find(x=>x._id===id) || {};
    var _m = {
      en_route:  ['🚗 Votre chauffeur arrive', (SESSION.name||'Votre chauffeur')+' est en route vers '+(_cCli.depart||_cCli.lieu||'la prise en charge')],
      sur_place: ['📍 Votre chauffeur est arrivé', (SESSION.name||'Votre chauffeur')+' vous attend au point de prise en charge'],
      onboard:   ['🧳 Bonne route', 'Votre course a démarré. Bon voyage !'],
      terminee:  ['✅ Course terminée', 'Merci d\'avoir voyagé avec nous !']
    }[nextStatut];
    if(_m) notifierClient(_cCli, _m[0], _m[1]);
  } catch(e){}

  // Activer automatiquement le GPS dès l'acceptation de la course
  if(nextStatut === 'acceptee' && !gpsActive) {
    autoStartGPS();
  }
  // Arrêter le GPS une fois la course terminée/déposée (si plus aucune course active)
  if(['depose','terminee'].includes(nextStatut)) {
    const stillActive = D.courses.find(x=>
      x.chauffeur === SESSION.name &&
      ['acceptee','en_route','sur_place','onboard'].includes(x.statut)
    );
    if(!stillActive && gpsActive) {
      // Garder le GPS actif quelques minutes au cas où, ou l'arrêter
      // On le laisse actif — il s'arrêtera à la déconnexion
    }
  }
};

// Activer le GPS automatiquement et silencieusement
async function autoStartGPS() {
  if(gpsActive) return;
  if(!navigator.geolocation) return;
  // Délègue au suivi centralisé (watchPosition) : une seule activation,
  // l'iPhone pousse les positions automatiquement, plus de demandes répétées.
  demarrerSuiviGPS();
}

