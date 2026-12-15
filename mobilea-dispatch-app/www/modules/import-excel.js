// MOBILEA — module « Import Excel » (bloc B29), extrait de app.js le 13/12/2026.
// Chargé APRÈS app.js par index.html. Contenu identique, rien n'a été réécrit.
// (Le bloc « PWA service worker + manifest » qui suivait reste dans app.js.)
// ── IMPORT EXCEL : choix du client AVANT l'import ──────────────────────────
// Tous les transferts du fichier sont rattachés au client choisi (ex. DUEMEA,
// Ki Space, Dream, Magic, MSP, TSF) : nom exact du compte client, prix calculés
// avec SA grille, et transferts visibles dans SON espace client.
function impClientsListe() {
  const vus = {};
  const add = function(n){ n = String(n || '').trim(); if (n && !vus[n.toUpperCase()]) vus[n.toUpperCase()] = n; };
  (D.client_accounts || []).filter(function(a){ return a.type === 'partner'; }).forEach(function(a){ add(a.societe); });
  (D.clients || []).forEach(function(c){ add(c.nom || c.societe || c.name); });
  return Object.keys(vus).map(function(k){ return vus[k]; }).sort(function(a, b){ return a.localeCompare(b, 'fr'); });
}
window.impChoisirClient = function(nomFichier) {
  return new Promise(function(fin){
    const L = impClientsListe();
    let dernier = ''; try { dernier = localStorage.getItem('mobilea_import_client') || ''; } catch (e) {}
    const ov = document.createElement('div');
    ov.id = 'imp-cli-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:460px;max-width:100%;max-height:88vh;display:flex;flex-direction:column;overflow:hidden">'
      + '<div style="padding:16px 18px 8px"><div style="font-size:16px;font-weight:800">📥 Importer pour quel client ?</div>'
      + '<div style="font-size:12px;color:var(--muted);margin-top:4px">' + E(nomFichier || '') + ' — tous les transferts du fichier seront rattachés à ce client (prix selon sa grille, visibles dans son espace).</div>'
      + '<input id="imp-cli-q" placeholder="🔍 Rechercher un client…" autocomplete="off" style="width:100%;box-sizing:border-box;margin-top:10px;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px 12px;color:var(--white);font-size:14px"></div>'
      + '<div id="imp-cli-l" style="overflow:auto;padding:4px 18px;flex:1">'
      + (L.length ? L.map(function(n){ return '<label class="imp-cli-it" data-t="' + E(n.toLowerCase()) + '" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border2);border-radius:10px;margin-bottom:6px;cursor:pointer"><input type="radio" name="imp-cli" value="' + E(n) + '"' + (n === dernier ? ' checked' : '') + ' style="width:18px;height:18px"><span style="font-size:14px;font-weight:700">' + E(n) + '</span></label>'; }).join('') : '<div style="padding:14px;color:var(--muted);font-size:13px">Aucun client enregistré.</div>')
      + '</div><div style="padding:12px 18px 16px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-ghost btn-sm" id="imp-cli-x">Annuler</button><button class="btn btn-p btn-sm" id="imp-cli-ok">Importer pour ce client</button></div></div>';
    document.body.appendChild(ov);
    const q = ov.querySelector('#imp-cli-q');
    q.addEventListener('input', function(){ const t = q.value.trim().toLowerCase(); ov.querySelectorAll('.imp-cli-it').forEach(function(x){ x.style.display = !t || x.dataset.t.indexOf(t) >= 0 ? '' : 'none'; }); });
    ov.querySelector('#imp-cli-x').onclick = function(){ ov.remove(); fin(null); };
    ov.querySelector('#imp-cli-ok').onclick = function(){
      const r = ov.querySelector('input[name="imp-cli"]:checked');
      if (!r) { showToast('Choisissez le client', true); return; }
      try { localStorage.setItem('mobilea_import_client', r.value); } catch (e) {}
      ov.remove(); fin(r.value);
    };
  });
};

window.importExcel = async function(input) {
  const file = input.files[0];
  if(!file){return;}
  input.value = '';
  { const _refus = importFichierRefus(file); if(_refus){ showToast(_refus, true); return; } }
  // Choix du client : tous les transferts du fichier lui sont rattachés.
  const clientChoisi = await impChoisirClient(file.name);
  if(!clientChoisi) return;
  showToast('Lecture du fichier...');

  // Use SheetJS if available, otherwise fall back to CSV
  let rows = [];
  const isXlsx = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

  if(isXlsx) {
    // Load SheetJS dynamically
    if(!window.XLSX) {
      await new Promise((res,rej)=>{
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
        s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    const buf = await file.arrayBuffer();
    let wb; try { wb = importLireClasseur(buf); } catch(e) { showToast((e && /refusé/.test(e.message || '')) ? e.message : 'Fichier illisible', true); return; }
    const ws = wb.Sheets[wb.SheetNames[0]];
    // raw:true SANS cellDates : les dates arrivent comme NOMBRES série Excel,
    // qu'on convertit nous-mêmes en UTC pur (évite le décalage de fuseau que
    // SheetJS applique quand le navigateur n'est pas en UTC, ex: Europe/Paris).
    rows = window.XLSX.utils.sheet_to_json(ws, {header:1, raw:true});
  } else {
    const text = await file.text();
    const sep = text.includes(';') ? ';' : ',';
    rows = text.split('\n').filter(l=>l.trim()).map(l=>l.split(sep).map(c=>c.replace(/^"|"$/g,'').trim()));
  }

  if(rows.length > IMPORT_MAX_LIGNES + 1) showToast('Fichier limité aux ' + IMPORT_MAX_LIGNES + ' premières lignes', true);
  rows = importLignes(rows);
  if(rows.length < 2){showToast('Fichier vide',true);return;}

  // Helpers date/heure robustes — gèrent les objets Date (SheetJS raw:true),
  // les nombres Excel, et toutes les chaînes (AAAA-MM-JJ, JJ/MM/AAAA, M/D/YY).
  // Convertit un numéro de série Excel en objet {y,m,d,hh,mm} pur UTC.
  const _excelSerial = (n) => {
    // Excel: jour 1 = 1900-01-01, avec le bug du 29 fév 1900 -> epoch 1899-12-30.
    const ms = Math.round(n * 86400 * 1000);
    const d = new Date(Date.UTC(1899,11,30) + ms);
    return d;
  };
  const _ymd = (v) => {
    if(v===null || v===undefined || v==='') return '';
    if(typeof v === 'number') {
      const d = _excelSerial(v);
      return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');
    }
    if(v instanceof Date) {
      // Repli : neutraliser le fuseau si jamais une Date arrive quand même.
      const d = new Date(v.getTime() - v.getTimezoneOffset()*60000);
      return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');
    }
    const s = v.toString();
    let m = s.match(/(\d{4})-(\d{2})-(\d{2})/); if(m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if(m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
    m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2})$/); if(m) return `20${m[3]}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`;
    return s.slice(0,10);
  };
  const _hhmm = (v) => {
    if(v===null || v===undefined || v==='') return '';
    if(typeof v === 'number') {
      // Partie fractionnaire = heure de la journée.
      const frac = v % 1;
      const totalMin = Math.round(frac * 1440);
      const hh = Math.floor(totalMin/60)%24, mm = totalMin%60;
      return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
    }
    if(v instanceof Date) {
      const d = new Date(v.getTime() - v.getTimezoneOffset()*60000);
      return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');
    }
    const m = v.toString().match(/(\d{1,2}):(\d{2})/);
    return m ? `${m[1].padStart(2,'0')}:${m[2]}` : '';
  };

  // Detect format from header row
  const header = rows[0].map(h=>(h||'').toString().toLowerCase().trim());
  const isArrivals = header.includes('arrival date') || (header.includes('flight/train arrival time') && header.includes('to'));
  const isDUEMEA = header.includes('departure date') || header.includes('participant number') || header.includes('forename');

  let count = 0, errors = 0;

  // ─── FORMAT ARRIVÉES DELOITTE/DUEMEA ────────────────────────────────────
  // Colonnes : arrival date, from, flight/train arrival time, arr flight/train
  // number, Participant number, Forename, Surname, Country, Phone number,
  // Comments, course, TARIF, véhicule, Terminal, to
  // Sens : from (CDG) -> to (DUEMEA). Heure = heure d'ARRIVÉE du vol.
  // Regroupement des passagers par 'course'. Prix laissé à la grille tarifaire.
  if(isArrivals) {
    showToast(`Format ARRIVÉES détecté — ${rows.length-1} lignes`);
    // Repérage des colonnes PAR NOM (robuste même si l'ordre change)
    const col = (name) => header.indexOf(name);
    const cDate = col('arrival date'), cFrom = col('from'),
          cArrTime = col('flight/train arrival time'), cFlight = col('arr flight/train number'),
          cRef = col('participant number'), cPrenom = col('forename'), cNom = col('surname'),
          cPays = col('country'), cTel = col('phone number'), cComments = col('comments'),
          cCourse = col('course'), cTarif = col('tarif'), cVeh = col('véhicule')>=0?col('véhicule'):col('vehicule'),
          cTerm = col('terminal'), cTo = col('to');

    const vehMap = {'b':'berline','br':'berline','berline':'berline','v':'van','vr':'van','van':'van','sp':'sprinter','spr':'sprinter','sprinter':'sprinter','bu':'bus','bur':'bus','bus':'bus'};
    // Utilise les helpers globaux (neutralisent le fuseau horaire).
    const hhmm = _hhmm;
    const ymd = _ymd;
    // Regrouper par date + course (les passagers d'un même 'course' = 1 transfert)
    const groups = {};
    for(let i=1;i<rows.length;i++){
      const r = rows[i];
      if(!r || (!r[cPrenom] && !r[cNom])) continue;
      const dateStr = ymd(r[cDate]);
      const course = (r[cCourse]!=null?r[cCourse]:'').toString().trim();
      const arrTime = hhmm(r[cArrTime]);
      // clé : date + course si course fournie, sinon date + heure d'arrivée
      const key = course ? `${dateStr}|c:${course}` : `${dateStr}|h:${arrTime}|${i}`;
      if(!groups[key]) groups[key] = {date:dateStr, course, arrTime, rows:[]};
      groups[key].rows.push(r);
    }

    for(const key of Object.keys(groups)){
      try {
        const g = groups[key];
        const r0 = g.rows[0];
        const from_ = (r0[cFrom]||'CDG').toString().trim();
        const to_ = (cTo>=0 ? (r0[cTo]||'DUEMEA') : 'DUEMEA').toString().trim();
        const heure = g.arrTime || hhmm(r0[cArrTime]) || '08:00';
        const datetime = `${g.date}T${heure}`;
        // Véhicule (colonne 'véhicule' prioritaire, sinon déduit du code TARIF)
        let vraw = (r0[cVeh]!=null?r0[cVeh]:'').toString().toLowerCase().trim();
        if(!vraw && cTarif>=0) vraw = (r0[cTarif]||'').toString().toLowerCase().trim();
        const veh = vehMap[vraw] || 'berline';
        // Terminaux + passagers
        const terminals = new Set();
        const passagers = [];
        for(const r of g.rows){
          const prenom = (r[cPrenom]||'').toString().trim();
          const nom = (r[cNom]||'').toString().trim();
          if(!prenom && !nom) continue;
          const term = cTerm>=0 ? (r[cTerm]||'').toString().trim() : '';
          if(term && !['none','ok','nan',''].includes(term.toLowerCase())) terminals.add(term);
          passagers.push({
            prenom, nom,
            tel: cTel>=0 ? (r[cTel]||'').toString().trim() : '',
            vol: cFlight>=0 ? (r[cFlight]||'').toString().trim() : '',
            terminal: term,
            harrivee: hhmm(r[cArrTime]),
            refClient: cRef>=0 ? (r[cRef]||'').toString().trim() : '',
            pays: cPays>=0 ? (r[cPays]||'').toString().trim() : '',
            notes: cComments>=0 ? (r[cComments]||'').toString().trim() : '',
            present: true
          });
        }
        const vehL = {berline:'B',van:'V',sprinter:'SP',bus:'BU'}[veh]||'B';
        const terminaux = [...terminals].join('-');
        const ref = g.course ? `${to_}/${vehL}/D${g.course}` : `${to_}/${vehL}/D${count+1}`;

        // Calcul automatique du prix (grille de zones + supplément terminal,
        // sinon tarif simple), pour ne pas dépendre du bouton "Analyser".
        const prixAuto = await calculerPrixAutoImport(clientChoisi, from_, to_, veh, terminaux);

        await fbPush('courses', {
          type:'transfert',
          client: clientChoisi,
          datetime, depart: from_, arrivee: to_,
          vehicule: veh, pax: passagers.length,
          passagers, ref, terminaux,
          prix: prixAuto?.client || 0,
          prixChauffeur: prixAuto?.chauffeur || 0,
          codeTarif: cTarif>=0 ? (r0[cTarif]||'').toString().trim() : '',
          statut: 'nouvelle',
          source: 'import_excel_arrivees',
          noLogipax: true,        // vient deja de Deloitte : ne pas renvoyer vers LogiPax (evite doublons)
          importedFrom: file.name,
          createdAt: new Date().toISOString()
        });
        count++;
      } catch(e){ errors++; console.log('Erreur import arrivée:', e); }
    }

    await addLog(`Import ARRIVÉES ${file.name} (${clientChoisi}) : ${count} transfert(s) créé(s)`);
    await loadAll();
    showToast(`✓ ${count} transfert(s) importé(s)${errors>0?' • '+errors+' erreurs':''}`);
    return;
  }

  showToast(`Format ${isDUEMEA ? 'DUEMEA détecté' : 'standard'} — ${rows.length-1} lignes`);

  if(isDUEMEA) {
    // === FORMAT DÉPARTS DELOITTE/DUEMEA ===
    // Colonnes : departure date, from, to, Participant number, dep due, course,
    // SEATS, TARIF, véhicule, Multi term, Terminal, dep flight/train number,
    // flight/train departure time, Forename, Surname, Country, Phone number,
    // Comments, Event End time.
    // Sens : from (DUEMEA) -> to (aéroport/gare). Heure = "dep due" (heure de
    // prise en charge). Regroupement par date + course (comme les arrivées).
    // Prix laissé à la grille tarifaire (comme les arrivées), pas au TARIF brut.
    showToast(`Format DÉPARTS détecté — ${rows.length-1} lignes`);
    const col = (name) => header.indexOf(name);
    const cDate = col('departure date'), cFrom = col('from'), cTo = col('to'),
          cRef = col('participant number'), cDepDue = col('dep due'), cCourse = col('course'),
          cTarif = col('tarif'), cVeh = col('véhicule')>=0?col('véhicule'):col('vehicule'),
          cTerm = col('terminal'), cFlight = col('dep flight/train number'),
          cFlightTime = col('flight/train departure time'),
          cPrenom = col('forename'), cNom = col('surname'), cPays = col('country'),
          cTel = col('phone number'), cComments = col('comments');

    const vehMap = {'b':'berline','br':'berline','berline':'berline','v':'van','vr':'van','van':'van','sp':'sprinter','spr':'sprinter','sprinter':'sprinter','bu':'bus','bur':'bus','bus':'bus'};
    const hhmm = _hhmm;
    const ymd = _ymd;
    // Regrouper par date + course (les passagers d'un même 'course' = 1 transfert)
    const groups = {};
    for(let i=1;i<rows.length;i++){
      const r = rows[i];
      if(!r || (!r[cPrenom] && !r[cNom])) continue;
      const dateStr = ymd(r[cDate]);
      const course = (r[cCourse]!=null?r[cCourse]:'').toString().trim();
      const depDue = hhmm(r[cDepDue]);
      const key = course ? `${dateStr}|c:${course}` : `${dateStr}|h:${depDue}|${i}`;
      if(!groups[key]) groups[key] = {date:dateStr, course, depDue, rows:[]};
      groups[key].rows.push(r);
    }

    for(const key of Object.keys(groups)){
      try {
        const g = groups[key];
        const r0 = g.rows[0];
        const from_ = (cFrom>=0 ? (r0[cFrom]||'DUEMEA') : 'DUEMEA').toString().trim();
        let to_ = (r0[cTo]||'CDG').toString().trim();
        // "NO INFO" = destination non renseignée dans le fichier source : on
        // garde la ligne (le dispatch complètera), mais on le signale clairement.
        const destInconnue = !to_ || to_.toUpperCase() === 'NO INFO';
        if(destInconnue) to_ = 'À confirmer';
        const heure = g.depDue || hhmm(r0[cDepDue]) || '08:00';
        const datetime = `${g.date}T${heure}`;
        // Véhicule (colonne 'véhicule' prioritaire, sinon déduit du code TARIF)
        let vraw = (cVeh>=0 && r0[cVeh]!=null ? r0[cVeh] : '').toString().toLowerCase().trim();
        if(!vraw && cTarif>=0) vraw = (r0[cTarif]||'').toString().toLowerCase().trim();
        const veh = vehMap[vraw] || 'berline';
        // Terminaux + passagers
        const terminals = new Set();
        const passagers = [];
        for(const r of g.rows){
          const prenom = (cPrenom>=0?r[cPrenom]:'')?.toString().trim() || '';
          const nom = (cNom>=0?r[cNom]:'')?.toString().trim() || '';
          if(!prenom && !nom) continue;
          const term = cTerm>=0 ? (r[cTerm]||'').toString().trim() : '';
          if(term && !['none','ok','nan',''].includes(term.toLowerCase())) terminals.add(term);
          passagers.push({
            prenom, nom,
            tel: cTel>=0 ? (r[cTel]||'').toString().trim() : '',
            vol: cFlight>=0 ? (r[cFlight]||'').toString().trim() : '',
            terminal: term,
            hdepart: hhmm(r[cFlightTime]),
            refClient: cRef>=0 ? (r[cRef]||'').toString().trim() : '',
            pays: cPays>=0 ? (r[cPays]||'').toString().trim() : '',
            notes: cComments>=0 ? (r[cComments]||'').toString().trim() : '',
            present: true
          });
        }
        const vehL = {berline:'B',van:'V',sprinter:'SP',bus:'BU'}[veh]||'B';
        const terminaux = [...terminals].join('-');
        const ref = g.course ? `${from_}/${vehL}/D${g.course}` : `${from_}/${vehL}/D${count+1}`;

        // Calcul automatique du prix — inutile si la destination n'est pas
        // encore connue ("NO INFO"), le dispatch complètera manuellement.
        const prixAuto = destInconnue ? null : await calculerPrixAutoImport(clientChoisi, from_, to_, veh, terminaux);

        await fbPush('courses', {
          type:'transfert',
          client: clientChoisi,
          datetime, depart: from_, arrivee: to_,
          vehicule: veh, pax: passagers.length,
          passagers, ref, terminaux,
          prix: prixAuto?.client || 0,
          prixChauffeur: prixAuto?.chauffeur || 0,
          codeTarif: cTarif>=0 ? (r0[cTarif]||'').toString().trim() : '',
          statut: 'nouvelle',
          source: 'import_excel_departs',
          noLogipax: true,        // vient deja de Deloitte : ne pas renvoyer vers LogiPax (evite doublons)
          destinationAConfirmer: destInconnue || undefined,
          importedFrom: file.name,
          createdAt: new Date().toISOString()
        });
        count++;
      } catch(e){ errors++; console.log('Erreur import départ:', e); }
    }

    await addLog(`Import DÉPARTS ${file.name} (${clientChoisi}) : ${count} transfert(s) créé(s)`);
    await loadAll();
    showToast(`✓ ${count} transfert(s) importé(s)${errors>0?' • '+errors+' erreurs':''}`);
    return;

  } else {
    // === FORMAT STANDARD CSV ===
    // Date;Heure;Client;Tel;Depart;Arrivee;Chauffeur;Vehicule;Pax;Prix;Notes
    for(let i=1; i<rows.length; i++) {
      const cols = rows[i];
      if(cols.length < 3) continue;
      const [dateStr, heure, client, tel, depart, arrivee, chauffeur, vehicule, pax, prix, notes] = cols;
      if(!dateStr) continue;
      let datetime = '';
      try {
        let d;
        if(dateStr.includes('/')) {
          const p = dateStr.split('/');
          d = new Date(`${p[2]||new Date().getFullYear()}-${(p[1]||'01').padStart(2,'0')}-${p[0].padStart(2,'0')}`);
        } else { d = new Date(dateStr); }
        const h = (heure||'08:00').replace('h',':').trim();
        datetime = `${d.toISOString().split('T')[0]}T${h.includes(':')?h:'08:00'}`;
      } catch(e) { errors++; continue; }
      const vehMap = {'b':'berline','berline':'berline','v':'van','van':'van','sp':'sprinter','sprinter':'sprinter','bu':'bus','bus':'bus'};
      const vehCode = vehMap[(vehicule||'').toLowerCase().trim()]||'berline';
      const vehLetter = {berline:'B',van:'V',sprinter:'SP',bus:'BU'}[vehCode]||'B';
      const ref = `IMP/${vehLetter}/D${count+1}`;
      await fbPush('courses',{
        type:'transfert', client:clientChoisi, tel:(tel||'').trim(),
        depart:(depart||'').trim(), arrivee:(arrivee||'').trim(),
        datetime, vehicule:vehCode, pax:parseInt(pax)||1,
        chauffeur:(chauffeur||'').trim(),
        prix:parseFloat((prix||'0').replace(',','.'))||0,
        ref, notes:(notes||'').trim(),
        statut:(chauffeur||'').trim()?'attribuee':'nouvelle',
        noLogipax:true,
        importedFrom:file.name, createdAt:new Date().toISOString()
      });
      count++;
    }
  }

  await addLog(`Import ${file.name} (${clientChoisi}) : ${count} transfert(s) créé(s)`);
  await loadAll();
  showToast(`✓ ${count} transfert(s) importé(s) pour ${clientChoisi}${errors>0?' • '+errors+' erreurs':''}`);
};
