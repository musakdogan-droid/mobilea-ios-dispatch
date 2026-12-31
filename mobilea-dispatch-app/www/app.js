// ═══════════════════════════════════════════════════
// FIREBASE REST API — pas de SDK, fonctionne partout
// ═══════════════════════════════════════════════════
const FB_URL = 'https://simplycab-58808-default-rtdb.europe-west1.firebasedatabase.app';
const ADMIN_KEY = 'simplycab_session';
// Menu « Transferts gérants » masqué (demande de Mustafa, 28/11/2026) : les
// gérants travaillent dans leur espace privé. Page et données conservées ;
// pour le réafficher, supprimer ces lignes.
// Menus « Planning » (admin, dispatch) et « Mon planning » (gérants) masqués de la
// même façon (demande de Mustafa, 15/12/2026) : pages et données conservées.
(function(){ try { var st = document.createElement('style'); st.textContent = '.ni[data-p="transfertsgerants"],.ni[data-p="planning"],.ni[data-p="gerant-planning"]{display:none!important}'; (document.head || document.documentElement).appendChild(st); } catch (e) {} })();
// Mise en page téléphone (28/11/2026) : barre du haut qui ne déborde plus et
// page Rapports lisible (indicateurs sur 2 colonnes, blocs empilés, chiffres
// entiers). Uniquement de la présentation : aucun calcul n'est modifié.
(function(){ try { var st = document.createElement('style'); st.id = 'mob-ux-css'; st.textContent = [
  '@media (max-width:768px){',
  ' .topbar{gap:8px}',
  ' .topbar .tbl{min-width:0;flex:1 1 auto}',
  ' .topbar .tb-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
  ' .topbar .tbr{gap:8px;flex:0 0 auto}',
  ' #page-rapports .sg{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-bottom:14px}',
  ' #page-rapports .sg>.sc:last-child:nth-child(odd){grid-column:1/-1}',
  ' #page-rapports [style*="grid-template-columns:1fr 1fr"]{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}',
  ' #page-rapports .sec{min-width:0}',
  ' #page-rapports .sc{padding:12px 13px;min-width:0}',
  ' #page-rapports .sc-head{margin-bottom:6px}',
  ' #page-rapports .sc-ico{width:30px;height:30px;font-size:13px}',
  ' #page-rapports .sc-val{font-size:22px;line-height:1.15;white-space:nowrap;letter-spacing:-.3px}',
  ' #page-rapports .sc-lbl{font-size:11.5px;line-height:1.35}',
  ' #page-rapports .sec-h{flex-wrap:wrap;gap:8px}',
  ' #page-rapports select.fsel,#page-rapports input.fsel{color:#111;max-width:100%}',
  ' #page-rapports #rap-periode{flex:1 1 170px;min-width:0}',
  ' #page-rapports input[type=date].fsel{flex:1 1 120px;min-width:0}',
  '}',
  '@media (max-width:560px){',
  ' body:not([data-driver-skin="premium"]) #clock{display:none}',
  ' body:not([data-driver-skin="premium"]) #btn-new{font-size:0!important;padding:8px 12px!important}',
  ' body:not([data-driver-skin="premium"]) #btn-new i{font-size:14px;margin:0}',
  '}',
  '#page-rapports canvas{max-width:100%}',
  // Toutes les pages (téléphone) : indicateurs 2 par ligne, blocs empilés,
  // calendrier du planning sans débordement, graphiques à la largeur de l'écran.
  '@media (max-width:768px){',
  ' body:not([data-driver-skin=\"premium\"]) .page .sg{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-bottom:14px}',
  ' body:not([data-driver-skin=\"premium\"]) .page .sg>.sc:last-child:nth-child(odd){grid-column:1/-1}',
  ' body:not([data-driver-skin=\"premium\"]) .page .sc{padding:12px 13px;min-width:0}',
  ' body:not([data-driver-skin=\"premium\"]) .page .sc-head{margin-bottom:6px}',
  ' body:not([data-driver-skin=\"premium\"]) .page .sc-ico{width:30px;height:30px;font-size:13px}',
  ' body:not([data-driver-skin=\"premium\"]) .page .sc-val{font-size:22px;line-height:1.15;white-space:nowrap;letter-spacing:-.3px}',
  ' body:not([data-driver-skin=\"premium\"]) .page .sc-lbl{font-size:11.5px;line-height:1.35}',
  ' #page-dashboard>[style*="grid-template-columns:2fr 1fr"],#page-dirigeant>[style*="grid-template-columns"]:not(.sg),#page-reservation>[style*="grid-template-columns:1fr 1fr"]{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}',
  ' #page-dirigeant>[style*="grid-template-columns"]>*,#page-reservation>[style*="grid-template-columns"]>*,#page-dashboard>[style*="grid-template-columns"]>*{min-width:0}',
  ' #cal-wrap>div{grid-template-columns:repeat(7,minmax(0,1fr))!important}',
  '}',
  '.page canvas{max-width:100%}',
  '.page .leaflet-container canvas{max-width:none!important;max-height:none!important}',
  '#chart-dirigeant{width:100%;height:100%}'
].join('\n'); (document.head || document.documentElement).appendChild(st); } catch (e) {} })();
// Habillage 2026 (29/11/2026) : couleurs, cartes, boutons, champs, fenêtres,
// menu — visuel seulement, aucun changement de fonctionnement. Dispatch et
// partenaires : body sans « premium » ; chauffeur : quelques finitions.
(function(){ try { var st = document.createElement('style'); st.id = 'mobilea-ui-2026'; st.textContent = ":root{--r:16px;--r-sm:12px;--r-xs:10px;--border:#e6e8ee;--border2:#d9dde4;--shadow:0 10px 30px rgba(16,24,40,.10),0 2px 6px rgba(16,24,40,.05);--shadow-sm:0 1px 2px rgba(16,24,40,.05),0 2px 8px rgba(16,24,40,.04);--ink:#101828;--ink2:#344054;--ink3:#667085;--line:#eaecf0}\nhtml{-webkit-text-size-adjust:100%}\nbody{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;-webkit-tap-highlight-color:rgba(0,0,0,0)}\nbody:not([data-driver-skin=\"premium\"]){background:#f4f5f8;color:var(--ink)}\nbody:not([data-driver-skin=\"premium\"]) .topbar{background:rgba(255,255,255,.9);-webkit-backdrop-filter:saturate(180%) blur(14px);backdrop-filter:saturate(180%) blur(14px);border-bottom:1px solid var(--line);box-shadow:0 1px 0 rgba(16,24,40,.02)}\nbody:not([data-driver-skin=\"premium\"]) .tb-title{font-size:19px;font-weight:800;letter-spacing:-.02em;color:var(--ink)}\nbody:not([data-driver-skin=\"premium\"]) .mob-btn,body:not([data-driver-skin=\"premium\"]) .tb-ico{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--ink2);box-shadow:0 1px 2px rgba(16,24,40,.05)}\nbody:not([data-driver-skin=\"premium\"]) #fb-status{font-size:11px!important;font-weight:600;background:#f2f4f7;border-radius:999px;padding:4px 9px;white-space:nowrap}\nbody:not([data-driver-skin=\"premium\"]) .sec{border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow-sm);background:#fff}\nbody:not([data-driver-skin=\"premium\"]) .sec-h{padding:15px 18px;border-bottom:1px solid var(--line)}\nbody:not([data-driver-skin=\"premium\"]) .sec-t{font-size:16px;font-weight:750;letter-spacing:-.01em;color:var(--ink)}\nbody:not([data-driver-skin=\"premium\"]) .sc{border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow-sm);background:#fff}\nbody:not([data-driver-skin=\"premium\"]) .sc::before{width:3px;top:14px;bottom:14px;height:auto;border-radius:0 3px 3px 0}\nbody:not([data-driver-skin=\"premium\"]) .sc-val{font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--ink)}\nbody:not([data-driver-skin=\"premium\"]) .sc-lbl{color:var(--ink3);font-weight:500}\nbody:not([data-driver-skin=\"premium\"]) .sc-sub{color:#98a2b3}\nbody:not([data-driver-skin=\"premium\"]) .sc-ico{border-radius:12px}\n@media (hover:none){body:not([data-driver-skin=\"premium\"]) .sc:hover{transform:none}}\nbody:not([data-driver-skin=\"premium\"]) .btn{border-radius:12px;font-weight:650;letter-spacing:-.005em;transition:background .15s,box-shadow .15s,transform .08s,opacity .15s}\nbody:not([data-driver-skin=\"premium\"]) .btn:active{transform:scale(.98)}\nbody:not([data-driver-skin=\"premium\"]) .btn-p{background:linear-gradient(180deg,#c9971c,#b8860b);color:#fff;box-shadow:0 1px 2px rgba(120,80,0,.25),inset 0 1px 0 rgba(255,255,255,.2)}\nbody:not([data-driver-skin=\"premium\"]) .btn-s,body:not([data-driver-skin=\"premium\"]) .btn-ghost{background:#fff;color:var(--ink2);border:1px solid var(--border2);box-shadow:0 1px 2px rgba(16,24,40,.05)}\nbody:not([data-driver-skin=\"premium\"]) .btn-s:hover,body:not([data-driver-skin=\"premium\"]) .btn-ghost:hover{background:#f9fafb;color:var(--ink)}\nbody:not([data-driver-skin=\"premium\"]) .btn-d{border-radius:12px}\nbody:not([data-driver-skin=\"premium\"]) .btn-sm{border-radius:10px}\nbody:not([data-driver-skin=\"premium\"]) .btn-xs{border-radius:8px}\nbody:not([data-driver-skin=\"premium\"]) .fld label{font-size:11px;letter-spacing:.04em;color:var(--ink3)}\nbody:not([data-driver-skin=\"premium\"]) .fld input,body:not([data-driver-skin=\"premium\"]) .fld select,body:not([data-driver-skin=\"premium\"]) .fld textarea{border-radius:12px;border-color:var(--border2);padding:11px 13px}\nbody:not([data-driver-skin=\"premium\"]) input:not([type=checkbox]):not([type=radio]):not([type=range]):focus,body:not([data-driver-skin=\"premium\"]) select:focus,body:not([data-driver-skin=\"premium\"]) textarea:focus{outline:none;border-color:#c9971c!important;box-shadow:0 0 0 3px rgba(184,134,11,.16)!important}\nbody:not([data-driver-skin=\"premium\"]) .fsel{border-radius:10px}\nbody:not([data-driver-skin=\"premium\"]) .mo{background:rgba(16,24,40,.45)}\nbody:not([data-driver-skin=\"premium\"]) .mo-box{border-radius:22px;border:none;box-shadow:0 24px 60px rgba(16,24,40,.25)}\nbody:not([data-driver-skin=\"premium\"]) .mo-h{padding:16px 18px}\nbody:not([data-driver-skin=\"premium\"]) .mo-t{font-size:17px;font-weight:750;letter-spacing:-.01em}\nbody:not([data-driver-skin=\"premium\"]) .mo-x{width:36px;height:36px;border-radius:12px}\nbody:not([data-driver-skin=\"premium\"]) .mo-f{padding:12px 18px}\nbody:not([data-driver-skin=\"premium\"]) th{font-size:11px;letter-spacing:.05em;color:var(--ink3);background:#f9fafb}\nbody:not([data-driver-skin=\"premium\"]) td{border-color:var(--line)}\nbody:not([data-driver-skin=\"premium\"]) .tw{-webkit-overflow-scrolling:touch}\nbody:not([data-driver-skin=\"premium\"]) .bdg{font-size:11px;padding:3px 9px;font-weight:650}\nbody:not([data-driver-skin=\"premium\"]) .nb{font-size:10px;padding:2px 7px}\nbody:not([data-driver-skin=\"premium\"]) .sidebar{box-shadow:0 0 40px rgba(16,24,40,.12)}\nbody:not([data-driver-skin=\"premium\"]) .ni{border-radius:12px;font-size:14px;padding:10px 12px;color:var(--ink2);font-weight:500}\nbody:not([data-driver-skin=\"premium\"]) .ni i{color:#98a2b3;width:18px;text-align:center}\nbody:not([data-driver-skin=\"premium\"]) .ni.on{background:#fbf5e6;color:#8a6408;font-weight:650}\nbody:not([data-driver-skin=\"premium\"]) .ni.on i{color:#b8860b}\nbody:not([data-driver-skin=\"premium\"]) .nsec{font-size:10.5px;color:#98a2b3;letter-spacing:.08em}\nbody:not([data-driver-skin=\"premium\"]) .lcard{border-radius:22px;border:1px solid var(--line);box-shadow:0 20px 50px rgba(16,24,40,.10)}\nbody:not([data-driver-skin=\"premium\"]) .lcard::before{height:4px}\nbody:not([data-driver-skin=\"premium\"]) .ltabs{border-radius:12px;background:#f2f4f7}\nbody:not([data-driver-skin=\"premium\"]) .ltab{border-radius:9px}\n.toast{border-radius:14px!important;box-shadow:0 12px 32px rgba(16,24,40,.18)!important;font-weight:600}\n#page-clientportal>div:first-child{border-radius:18px!important;box-shadow:var(--shadow-sm)}\n#page-clientportal>div:first-child>div:last-child{flex-wrap:wrap;min-width:0}\n#page-clientportal>div:first-child>div:last-child>div{flex-wrap:wrap}\n#page-clientportal>a[href^=\"tel:\"]{border-radius:16px!important;box-shadow:0 4px 14px rgba(22,163,74,.18)!important}\n@media (max-width:768px){\nbody:not([data-driver-skin=\"premium\"]) .content{padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px))}\nbody:not([data-driver-skin=\"premium\"]) .topbar{padding-left:14px;padding-right:14px}\nbody:not([data-driver-skin=\"premium\"]) .tb-title{font-size:18px}\nbody:not([data-driver-skin=\"premium\"]) .sec{border-radius:16px;margin-bottom:14px}\nbody:not([data-driver-skin=\"premium\"]) .sec-h{padding:13px 14px}\nbody:not([data-driver-skin=\"premium\"]) .btn{min-height:42px;padding:9px 15px;font-size:14px;max-width:100%;white-space:normal;text-align:center;line-height:1.25}\nbody:not([data-driver-skin=\"premium\"]) .btn-sm{min-height:36px;padding:7px 12px;font-size:13px}\nbody:not([data-driver-skin=\"premium\"]) .btn-xs{min-height:30px}\nbody:not([data-driver-skin=\"premium\"]) .mo{align-items:flex-end;padding:0}\nbody:not([data-driver-skin=\"premium\"]) .mo-box{width:100%!important;max-width:100%!important;border-radius:22px 22px 0 0;max-height:94vh;animation:mobSheet .26s cubic-bezier(.2,.8,.2,1)}\nbody:not([data-driver-skin=\"premium\"]) .mo-f{padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));flex-wrap:wrap}\nbody:not([data-driver-skin=\"premium\"]) #agenda-date-title{font-size:16px!important;line-height:1.3;letter-spacing:-.01em}\n.toast{left:16px!important;right:16px!important;bottom:calc(16px + env(safe-area-inset-bottom,0px))!important;justify-content:center}\n#page-clientportal>div:first-child{padding:16px!important}\n#page-clientportal>div:first-child>div:last-child{width:100%}\n#page-clientportal #cp-new-booking-btn{flex:1;justify-content:center}\n#page-tarifs div[style*=\"display:flex;justify-content:space-between\"]{flex-wrap:wrap;row-gap:8px}\n}\n@keyframes mobSheet{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}\n.ag-suivi{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.94);border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800;line-height:1.35;white-space:nowrap;box-shadow:0 1px 3px rgba(16,24,40,.18);font-style:normal}\n.ag-suivi-pt{width:8px;height:8px;border-radius:50%;flex-shrink:0;animation:agPouls 1.6s ease-out infinite}\n@keyframes agPouls{0%{box-shadow:0 0 0 0 rgba(79,70,229,.45)}70%{box-shadow:0 0 0 7px rgba(79,70,229,0)}100%{box-shadow:0 0 0 0 rgba(79,70,229,0)}}\nbody[data-driver-skin=\"premium\"] .btn{border-radius:12px;font-weight:650}\nbody[data-driver-skin=\"premium\"] .btn:active{transform:scale(.98)}\nbody[data-driver-skin=\"premium\"] input:not([type=checkbox]):not([type=radio]):focus,body[data-driver-skin=\"premium\"] select:focus,body[data-driver-skin=\"premium\"] textarea:focus{outline:none;box-shadow:0 0 0 3px rgba(37,99,235,.18)!important}"; (document.head || document.documentElement).appendChild(st); } catch (e) {} })();
// DEFAULT_PASS supprimé — connexion uniquement via Firebase Auth
const TVA = 0.10; // TVA 10% transport de personnes
let curMonth = new Date(); // mois affiché dans le planning

// ── PROTECTION XSS ──
function escHtml(str) {
  if(!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
const E = escHtml;

// Texte destiné à une chaîne JavaScript placée dans un attribut onclick="f('…')".
function JA(str) {
  return escHtml(String(str == null ? '' : str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\r\n\u2028\u2029]+/g, ' '));
}

// ── BOUCLIER ANTI-INJECTION (défense en profondeur) ──────────────────────────
// Tout ce qui est LU dans la base passe par ici : le caractère « < » est
// remplacé par « ‹ ». Un nom, une note ou un message piégé (écrit directement
// dans la base en contournant l'app) ne peut donc plus devenir une balise
// HTML ni un script dans l'écran de l'admin, même à un endroit où l'affichage
// aurait oublié d'échapper le texte.
// Renfort du 14/12/2026 (audit cyberattaques) : un texte fabriqué pour sortir
// d'un attribut ou d'un bouton (guillemet suivi de « onclick= », de
// « javascript: » ou d'une fin d'appel « '); ») perd ses guillemets droits,
// remplacés par des guillemets typographiques inoffensifs. Une ligne dont la
// CLÉ elle-même est piégée est écartée. Un texte normal (« L'Haÿ-les-Roses »,
// « O'Brien ») n'est pas touché.
const _FB_PIEGE = /(\bon[a-z]{3,}\s*=|javascript\s*:|['"`]\s*\)\s*[;,+]|['"`]\s*[;+]\s*[A-Za-z_$][\w$.]*\s*\()/i;
function fbTexteSur(s) {
  if (s.indexOf('<') >= 0) s = s.replace(/</g, '\u2039');
  if ((s.indexOf('"') >= 0 || s.indexOf("'") >= 0 || s.indexOf('`') >= 0) && _FB_PIEGE.test(s)) s = s.replace(/"/g, '\u201d').replace(/['`]/g, '\u2019');
  return s;
}
function fbCleSure(k) { return !(/[<>"'`\\]/.test(k) && /[()=;]/.test(k)); }
function fbNeutre(v, prof) {
  if (typeof v === 'string') return fbTexteSur(v);
  if (v && typeof v === 'object' && (prof || 0) < 14) {
    for (const k in v) {
      if (typeof k === 'string' && !Array.isArray(v) && !fbCleSure(k)) { try { delete v[k]; } catch(e){} continue; }
      const x = v[k];
      if (typeof x === 'string') { const y = fbTexteSur(x); if (y !== x) v[k] = y; }
      else if (x && typeof x === 'object') fbNeutre(x, (prof || 0) + 1);
    }
  }
  return v;
}
// Export CSV : une cellule qui commence par = + - @ serait exécutée comme une
// formule par Excel (injection de formule). On la préfixe d'une apostrophe,
// sauf s'il s'agit d'un simple nombre négatif.
function csvSur(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = "'" + s;
  return s;
}
(function(){
  try {
    const jsonOrig = Response.prototype.json;
    Response.prototype.json = function() {
      const u = this.url || '';
      const p = jsonOrig.call(this);
      if (u.indexOf('firebasedatabase.app') < 0 && u.indexOf('firebaseio.com') < 0) return p;
      return p.then(function(d){ try { return fbNeutre(d); } catch(e) { return d; } });
    };
  } catch(e) {}
})();

// ── SANITISATION DES ENTRÉES ──
// Nettoie une chaîne avant de la sauvegarder dans Firebase
function sanitize(str, maxLen) {
  if(!str) return '';
  let s = String(str).trim();
  // Supprimer les balises HTML/script
  s = s.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  s = s.replace(/<[^>]+>/g, '');
  // Limiter la longueur
  if(maxLen && s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}

// Valider un email
function isValidEmail(email) {
  if(!email || email.length > 254) return false;
  return /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email);
}

// Vérifie si un email est DÉJÀ utilisé par un autre compte (quel que soit le
// rôle). Principe : un email = un seul rôle (plus sûr, évite les conflits
// Firebase Auth). Renvoie le libellé du rôle en conflit, ou null si libre.
// saufRole/saufId : pour ignorer le compte en cours d'édition.
function emailConflitRole(email, saufRole, saufId) {
  const e = (email||'').trim().toLowerCase();
  if(!e) return null;
  // Chauffeurs
  const ch = (D.chauffeurs||[]).find(c => (c.email||'').trim().toLowerCase() === e);
  if(ch && !(saufRole==='chauffeur' && ch._id===saufId)) return 'chauffeur';
  // Comptes clients / partenaires
  const cl = (D.client_accounts||[]).find(c => (c.email||'').trim().toLowerCase() === e);
  if(cl && !(saufRole==='client' && cl._id===saufId)) return 'client';
  // Comptes dispatch / admin
  const dp = (D.dispatch_accounts||[]).find(c => (c.email||'').trim().toLowerCase() === e);
  if(dp && !(saufRole==='dispatch' && dp._id===saufId)) return 'dispatch/admin';
  return null;
}

// Valider un numéro de téléphone
function isValidPhone(tel) {
  if(!tel) return true; // optionnel
  return /^[\d\s\+\-().]{6,20}$/.test(tel);
}

// ── RATE LIMITING CONNEXIONS ──
// Protection contre les attaques par force brute : 3 essais ratés max par
// (IP + email) dans une fenêtre glissante de 30 min. Le vrai compteur est
// chez le Worker Cloudflare (mobilea-auth-ratelimit), donc impossible de
// contourner en vidant le navigateur ou en changeant d'appareil.
// Fail-open : si le Worker est injoignable ou lent (>2s), on bascule sur
// un compteur local mémoire pour ne JAMAIS bloquer un utilisateur légitime.
const LOGIN_RATELIMIT_URL = 'https://connexion.mobilea-app.com';
const _LOCAL_WINDOW_MS = 30 * 60 * 1000;
const _LOCAL_MAX_FAILS = 3;
// Compteur local GARDÉ dans le navigateur (survit au rechargement de la page).
// Il s'ajoute au compteur du serveur : le plus sévère des deux s'applique.
const _ESSAIS_CLE = 'mobilea_essais';
function _essaisLire() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(_ESSAIS_CLE) || '{}') || {}; } catch (e) { o = {}; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
  const now = Date.now(), p = Object.create(null);
  Object.keys(o).slice(0, 60).forEach(function(k){ const t = (Array.isArray(o[k]) ? o[k] : []).filter(function(x){ return typeof x === 'number' && now - x < 3600000 && x <= now + 60000; }).slice(-12); if (t.length) p[k] = t; });
  return p;
}
function _essaisEcrire(o) { try { localStorage.setItem(_ESSAIS_CLE, JSON.stringify(o)); } catch (e) {} }
function _essaisCle(id) { return String(id || '').toLowerCase().slice(0, 140); }
function _essaisListe(id, fenetreMs) { const now = Date.now(); return (_essaisLire()[_essaisCle(id)] || []).filter(function(t){ return now - t < (fenetreMs || _LOCAL_WINDOW_MS); }); }
function _essaisAjouter(id) { const o = _essaisLire(), k = _essaisCle(id); (o[k] = o[k] || []).push(Date.now()); _essaisEcrire(o); }
function _essaisEffacer(id) { const o = _essaisLire(); delete o[_essaisCle(id)]; _essaisEcrire(o); }
// Limite générique côté appareil (envois de lien, créations de compte) :
// renvoie 0 si autorisé, sinon le nombre de minutes à attendre.
function limiteLocale(id, max, fenetreMs) {
  const L = _essaisListe(id, fenetreMs); if (L.length < max) return 0;
  return Math.max(1, Math.ceil((fenetreMs - (Date.now() - L[0])) / 60000));
}

function _emailFromId(id) {
  return String(id || '').replace(/^(admin|chauffeur|client)_/, '').toLowerCase().trim();
}

// Appel au Worker avec TIMEOUT 2 sec. Retourne null si lent/erreur/injoignable.
async function _ratelimitCall(path, email, plus) {
  if (!email) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2000);
    const r = await fetch(LOGIN_RATELIMIT_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ email }, plus || {})),
      signal: ctrl.signal,
    }).catch(() => null);
    clearTimeout(t);
    if (!r) return null;
    try { return { status: r.status, body: await r.json() }; }
    catch (e) { return { status: r.status, body: null }; }
  } catch (e) { return null; }
}

// Vérifie si on peut tenter un login. Fail-open en cas d'erreur.
async function checkLoginRateLimit(identifier) {
  try {
    const email = _emailFromId(identifier);
    if (!email) return { blocked: false };
    // 0) Compteur gardé sur cet appareil : s'applique même si le serveur dit oui.
    {
      const L = _essaisListe(identifier);
      if (L.length >= _LOCAL_MAX_FAILS) {
        const waitSec = Math.max(1, Math.ceil((_LOCAL_WINDOW_MS - (Date.now() - L[0])) / 1000)), minutes = Math.ceil(waitSec / 60);
        return { blocked: true, waitSec, message: `Trop de tentatives de connexion. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}.` };
      }
    }
    // 1) Vérification serveur (Worker Cloudflare)
    const rep = await _ratelimitCall('/check', email);
    if (rep && rep.body) {
      if (rep.status === 429 && rep.body.blocked) {
        return { blocked: true, waitSec: rep.body.retry_in_sec || 1800, message: rep.body.message };
      }
      if (rep.body.ok) return { blocked: false, remaining: rep.body.remaining };
    }
    // 2) Serveur injoignable : seul le compteur de l'appareil (déjà contrôlé) joue.
    return { blocked: false, remaining: _LOCAL_MAX_FAILS - _essaisListe(identifier).length };
  } catch (e) {
    console.warn('checkLoginRateLimit error, fail-open:', e);
    return { blocked: false };
  }
}

// Enregistre un échec de login. Retourne un avertissement si des essais
// restent ou un blocage si c'était le dernier.
async function recordLoginAttempt(identifier) {
  try {
    const email = _emailFromId(identifier);
    _essaisAjouter(identifier);
    if (!email) return {};
    const rep = await _ratelimitCall('/fail', email);
    if (rep && rep.body) {
      if (rep.status === 429 && rep.body.blocked) {
        return { blocked: true, waitSec: rep.body.retry_in_sec || 1800, message: rep.body.message };
      }
      if (rep.body.warning) return { warning: rep.body.warning, remaining: rep.body.remaining };
    }
  } catch (e) { console.warn('recordLoginAttempt error:', e); }
  return {};
}

// Login réussi : efface le compteur (fire-and-forget, non bloquant).
function clearLoginAttempts(identifier) {
  try {
    const email = _emailFromId(identifier);
    _essaisEffacer(identifier);
    if (!email) return;
    // Le serveur n'efface son compteur que sur preuve : le jeton de la personne
    // qui vient de se connecter (sinon n'importe qui pourrait l'effacer).
    (async function(){
      let idToken = ''; try { const u = window.fbAuth && window.fbAuth.currentUser; if (u) idToken = await u.getIdToken(); } catch (e) {}
      try { await _ratelimitCall('/success', email, idToken ? { idToken } : null); } catch (e) {}
    })();
  } catch (e) {}
}

// ── INTÉGRITÉ DES BIBLIOTHÈQUES EXTERNES (15/12/2026) ──
// Empreinte attendue de chaque fichier chargé depuis un site tiers. Si le fichier
// reçu ne correspond pas (site tiers piraté, fichier modifié en route), le
// navigateur refuse de l'exécuter. Changer de version = changer l'empreinte ici.
const SRI_EXTERNES = {
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js': 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js': 'sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js': 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js': 'sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js': 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css': 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css': 'sha384-t1nt8BQoYMLFN5p42tRAtuAAFQaCQODekUVeKKZrEnEyp4H2R0RHFz0KWpmj7i8g'
};
// Tout <script src> ou <link href> créé par le code vers une de ces adresses
// reçoit automatiquement son empreinte (un seul endroit pour tous les chargements).
(function(){
  try {
    const poser = function(proto, prop) {
      const d = Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.set || !d.configurable) return;
      Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, get: d.get, set: function(v) {
        try { const h = Object.prototype.hasOwnProperty.call(SRI_EXTERNES, String(v)) ? SRI_EXTERNES[String(v)] : ''; if (h) { this.integrity = h; this.crossOrigin = 'anonymous'; } } catch (e) {}
        d.set.call(this, v);
      } });
    };
    poser(HTMLScriptElement.prototype, 'src'); poser(HTMLLinkElement.prototype, 'href');
  } catch (e) {}
})();
// Contrôle d'un fichier téléchargé puis exécuté par le code (bibliothèques PDF).
async function sriVerifier(url, blob) {
  const h = Object.prototype.hasOwnProperty.call(SRI_EXTERNES, url) ? SRI_EXTERNES[url] : ''; if (!h) return true;
  try {
    const d = new Uint8Array(await crypto.subtle.digest('SHA-384', await blob.arrayBuffer()));
    let s = ''; for (let i = 0; i < d.length; i++) s += String.fromCharCode(d[i]);
    return ('sha384-' + btoa(s)) === h;
  } catch (e) { return false; }
}

// ── IMPORTS DE FICHIERS ET CHAMPS LIBRES (durcis le 15/12/2026) ──
const IMPORT_MAX_OCTETS = 5 * 1024 * 1024, IMPORT_MAX_LIGNES = 5000, IMPORT_MAX_COLONNES = 80, IMPORT_MAX_CELLULE = 500;
// Refuse un fichier trop gros ou d'un autre type. Renvoie '' si accepté, sinon le message.
function importFichierRefus(file) {
  if (!file) return 'Aucun fichier';
  if (!/\.(xlsx|xls|csv)$/i.test(String(file.name || ''))) return 'Type de fichier refusé : choisissez un fichier .xlsx, .xls ou .csv';
  if (file.size > IMPORT_MAX_OCTETS) return 'Fichier trop volumineux (5 Mo maximum)';
  if (!file.size) return 'Fichier vide';
  return '';
}
// Une cellule importée : texte borné, sans caractères de commande, et qui ne peut
// plus être lue comme une formule (=, @) par un tableur lors d'un export.
function importCellule(v) {
  if (typeof v !== 'string') return v;
  let s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '');
  s = s.replace(/^[\s]*[=@]+/, '').replace(/^[\t\r]+/, '');
  return s.length > IMPORT_MAX_CELLULE ? s.slice(0, IMPORT_MAX_CELLULE) : s;
}
function importLignes(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.slice(0, IMPORT_MAX_LIGNES + 1).map(function(r){ return Array.isArray(r) ? r.slice(0, IMPORT_MAX_COLONNES).map(importCellule) : []; });
}
// Lecture d'un classeur Excel : pas de formules ni de macros, nombre de lignes
// borné, et contrôle qu'un fichier piégé n'a rien ajouté aux objets du navigateur.
function importLireClasseur(buf) {
  const avant = Object.getOwnPropertyNames(Object.prototype).length, avantT = Object.getOwnPropertyNames(Array.prototype).length;
  let wb;
  try { wb = window.XLSX.read(buf, { type:'array', cellFormula:false, cellHTML:false, cellStyles:false, bookVBA:false, bookFiles:false, sheetRows: IMPORT_MAX_LIGNES + 1 }); }
  finally {
    if (Object.getOwnPropertyNames(Object.prototype).length !== avant || Object.getOwnPropertyNames(Array.prototype).length !== avantT) {
      try { logSecurityEvent('import_fichier_piege', {}); } catch (e) {}
      setTimeout(function(){ location.reload(); }, 1500);
      throw new Error('Fichier refusé : contenu dangereux détecté');
    }
  }
  return wb;
}
// Champs libres : longueur maximale par défaut quand le champ n'en a pas.
document.addEventListener('focusin', function(e){
  try {
    const el = e.target; if (!el || el.hasAttribute('maxlength')) return;
    if (el.tagName === 'TEXTAREA') el.setAttribute('maxlength', '5000');
    else if (el.tagName === 'INPUT' && /^(text|search|tel|email|url|password|)$/i.test(el.getAttribute('type') || '')) el.setAttribute('maxlength', '500');
  } catch (x) {}
}, true);

// ── LOG DES CONNEXIONS (succès + échecs) ──
async function logSecurityEvent(type, details) {
  try {
    await fbPush('security_logs', {
      type, // 'login_success', 'login_failed', 'login_blocked', 'password_reset'
      details,
      at: new Date().toISOString(),
      userAgent: navigator.userAgent?.slice(0, 100) || 'unknown'
    });
  } catch(e) {} // silencieux
}

// ── c54 (23/12/2026) : GAMMES REÇUES PAR LE CHAUFFEUR ───────────────────────
// Ce qu'un chauffeur REÇOIT (offres « à prendre », prioritaires, attribution automatique) :
//   Éco → Éco seulement   ·   Berline → Éco + Berline   ·   Van → Éco + Berline + Van.
// L'attribution À LA MAIN par l'admin ou le dispatch n'est pas limitée.
// Autres gammes de chauffeur (Sprinter, Bus…) : règle d'avant (véhicule au moins aussi grand).
const GAMME_RECOIT = { eco: ['eco'], berline: ['eco', 'berline'], van: ['eco', 'berline', 'van'] };
function gammeChauffeurRecoit(chVeh, courseVeh) {
  const g = String(chVeh || 'berline').toLowerCase(), v = String(courseVeh || 'berline').toLowerCase();
  if (GAMME_RECOIT[g]) return GAMME_RECOIT[g].indexOf(v) >= 0;
  const rang = { eco: 1, berline: 1, van: 2, sprinter: 3, bus: 4 };
  if (v === 'bus') return g === 'bus';
  return (rang[g] || 1) >= (rang[v] || 1);
}
// ── c54 : PHOTO DU CHAUFFEUR ────────────────────────────────────────────────
// Le chauffeur ajoute sa photo depuis le rond du menu. Fichier : Firebase Storage (dossier du chauffeur) ;
// adresse enregistrée dans sa fiche et dans sa fiche publique (lue par le client de SA course).
function chPhotoUrl(u) {
  u = String(u || '');
  return (u.length <= 300 && /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[A-Za-z0-9._-]+\/o\/[A-Za-z0-9%._-]+\?alt=media(&token=[A-Za-z0-9-]+)?$/.test(u)) ? u : '';
}
// Contenu d'un rond : la photo si elle existe, sinon les initiales.
function chAv(ch, ini) {
  const u = chPhotoUrl(ch && ch.photo);
  return u ? '<img alt="" src="' + u + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">' : E(ini || '');
}
// Petite photo ronde à placer devant un nom (rien s'il n'y a pas de photo).
function chPhotoMini(photo, px) {
  const u = chPhotoUrl(photo); px = px || 40;
  return u ? '<img alt="" src="' + u + '" style="width:' + px + 'px;height:' + px + 'px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px;flex-shrink:0">' : '';
}
function chPhotoMoi() {
  if (!(SESSION && SESSION.role === 'chauffeur')) return null;
  const L = D.chauffeurs || [];
  return L.find(function(x){ return x._id === SESSION.chauffeurId; }) || L.find(function(x){ return (x.prenom + (x.nom ? ' ' + x.nom : '')) === SESSION.name; }) || null;
}
// Rond du menu (chauffeur uniquement).
function chPhotoMenu() {
  const bloc = document.getElementById('sb-photo'); if (!bloc) return;
  if (!(SESSION && SESSION.role === 'chauffeur')) { bloc.hidden = true; bloc.innerHTML = ''; return; }
  const moi = chPhotoMoi(), u = chPhotoUrl(moi && moi.photo);
  const ini = String(SESSION.name || '').split(/\s+/).map(function(x){ return x.charAt(0); }).join('').slice(0, 2).toUpperCase();
  bloc.hidden = false;
  bloc.innerHTML = '<button type="button" onclick="chPhotoChanger()" aria-label="' + (u ? 'Changer ma photo' : 'Ajouter ma photo') + '" style="display:flex;align-items:center;gap:12px;width:100%;background:none;border:none;padding:0;cursor:pointer;text-align:left;color:inherit;font:inherit">'
    + '<span style="position:relative;flex:0 0 64px;width:64px;height:64px;border-radius:50%;border:2px solid var(--gold);background:rgba(200,169,110,0.15);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;color:var(--gold)">'
    + chAv(moi, ini)
    + '<span style="position:absolute;right:-2px;bottom:-2px;width:24px;height:24px;border-radius:50%;background:var(--gold);color:#111;display:flex;align-items:center;justify-content:center;font-size:11px"><i class="fas fa-camera"></i></span></span>'
    + '<span style="min-width:0"><span style="display:block;font-size:13px;font-weight:700">' + E(SESSION.name || '') + '</span>'
    + '<span style="display:block;font-size:11px;color:var(--gold);margin-top:2px">' + (u ? 'Changer ma photo' : 'Ajouter ma photo') + '</span></span></button>';
  try { const av = document.getElementById('sb-av'); if (av && u) av.innerHTML = chAv(moi, ini); } catch (e) {}
}
window.chPhotoChanger = function() {
  if (!(SESSION && SESSION.role === 'chauffeur')) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
  inp.onchange = function() { const f = inp.files && inp.files[0]; try { inp.remove(); } catch (e) {} if (f) chPhotoEnvoyer(f); };
  document.body.appendChild(inp); inp.click();
};
// Photo recadrée au carré (centre), 480 px, JPEG.
async function chPhotoCarre(file) {
  if (!file || !/^image\//.test(file.type || '')) throw new Error('Choisissez une photo');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise(function(ok, ko){ const i = new Image(); i.onload = function(){ ok(i); }; i.onerror = function(){ ko(new Error('Photo illisible')); }; i.src = url; });
    const c = Math.min(img.width, img.height); if (!c) throw new Error('Photo illisible');
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 480;
    cv.getContext('2d').drawImage(img, (img.width - c) / 2, (img.height - c) / 2, c, c, 0, 0, 480, 480);
    const blob = await new Promise(function(ok){ cv.toBlob(ok, 'image/jpeg', 0.85); });
    if (!blob) throw new Error('Photo illisible');
    return blob;
  } finally { try { URL.revokeObjectURL(url); } catch (e) {} }
}
async function chPhotoEnvoyer(file) {
  if (window._chPhotoEnCours) return;
  const moi = chPhotoMoi();
  if (!moi || !moi._id) { showToast('Fiche chauffeur introuvable — réessayez dans un instant', true); return; }
  if (navigator.onLine === false) { showToast('Pas de réseau : ajoutez votre photo plus tard', true); return; }
  window._chPhotoEnCours = true;
  try {
    showToast('Envoi de la photo…');
    const blob = await chPhotoCarre(file);
    const uid = window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid;
    if (!uid) throw new Error('Session expirée — reconnectez-vous');
    const nom = 'docs_st/' + uid + '/photo_' + Date.now() + '.jpg';
    const tok = await getAuthToken(), b = docsBucket();
    const r = await fetch('https://firebasestorage.googleapis.com/v0/b/' + b + '/o?uploadType=media&name=' + encodeURIComponent(nom), { method: 'POST', headers: { 'Authorization': 'Firebase ' + tok, 'Content-Type': 'image/jpeg' }, body: blob });
    if (!r.ok) throw new Error(r.status === 403 ? 'Envoi refusé par le stockage' : 'Envoi de la photo impossible (' + r.status + ')');
    const j = await r.json();
    const t = String(j.downloadTokens || '').split(',')[0];
    const u = chPhotoUrl('https://firebasestorage.googleapis.com/v0/b/' + b + '/o/' + encodeURIComponent(j.name || nom) + '?alt=media' + (t ? '&token=' + t : ''));
    if (!u) throw new Error('Adresse de la photo inattendue');
    await fbUpdate('chauffeurs', moi._id, { photo: u, photoAt: new Date().toISOString() });
    moi.photo = u;
    try { await fetch(`${FB_URL}/chauffeurs_pub/${moi._id}.json${authParam(await getAuthToken())}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ photo: u }) }); } catch (e) {}
    chPhotoMenu();
    showToast('Photo enregistrée ✓');
  } catch (e) { showToast((e && e.message) || 'Envoi de la photo impossible', true); }
  finally { window._chPhotoEnCours = false; }
}

// c56 : 2e lien de vérification d'un vol (fiche Google du vol : statut, heure prévue, terminal).
function volLien2(vol) { return 'https://www.google.com/search?q=' + encodeURIComponent('vol ' + String(vol || '').replace(/\s+/g, '').toUpperCase()); }
// ── DURÉE DES SESSIONS (durcie le 15/12/2026) ──
// Déconnexion automatique après une durée SANS ACTIVITÉ, selon le compte :
//   admin, dispatch, agent sécurité, chauffeur, gérant : 18 h   ·   client : jamais (illimité)
//   (c53, 23/12/2026, à la demande de Mustafa : avant 2 h / 8 h / 24 h)
// L'heure de la dernière activité est GARDÉE dans l'appareil : la limite vaut
// aussi quand on rouvre l'application (avant, fermer puis rouvrir remettait le
// compteur à zéro). Le délai « chauffeur inactif » réglé par l'admin reste en plus.
const SESSION_ACTIVITE_CLE = 'mobilea_activite';
const SESSION_MAX_INACTIF_H = { admin: 18, dispatch: 18, securite: 18, chauffeur: 18, client: 0 };   // 0 = pas de déconnexion automatique
function sessionLimiteMs(role) { const h = SESSION_MAX_INACTIF_H[role]; if (h === 0) return Infinity; return (h || 18) * 3600000; }
function sessionActiviteLire() { let v = 0; try { v = parseInt(localStorage.getItem(SESSION_ACTIVITE_CLE) || '0', 10) || 0; } catch (e) {} return v; }
let _sessionActiviteEcrit = 0;
function sessionActivite(force) {
  const now = Date.now(); if (force !== true && now - _sessionActiviteEcrit < 30000) return;
  _sessionActiviteEcrit = now; try { localStorage.setItem(SESSION_ACTIVITE_CLE, String(now)); } catch (e) {}
}
// Vrai si la session en cours a dépassé sa durée sans activité.
function sessionExpiree() {
  if (!SESSION || !SESSION.role) return false;
  if (!isFinite(sessionLimiteMs(SESSION.role))) return false;                          // client : session sans limite
  const vu = sessionActiviteLire(); if (!vu) { sessionActivite(true); return false; }   // session ouverte avant cette version
  const ecart = Date.now() - vu;
  return ecart > sessionLimiteMs(SESSION.role) || ecart < -600000;                      // horloge reculée de plus de 10 min : on ferme aussi
}
function sessionExpirer() {
  if (!SESSION || !SESSION.role || window._sessionExpire) return; window._sessionExpire = true;
  try { showToast('Session expirée — reconnexion nécessaire', true); } catch (e) {}
  try { _doLogoutMaintenant(); } catch (e) { try { localStorage.removeItem(ADMIN_KEY); viderCacheOffline(); if (window.fbAuth) window.fbAuth.signOut(); } catch (e2) {} SESSION = null; }
  setTimeout(() => location.reload(), 2500);
}
let _sessionTimer = null;
function resetSessionTimeout() {
  if(_sessionTimer) clearTimeout(_sessionTimer);
  if (SESSION && SESSION.role) sessionActivite();
  const duree = sessionLimiteMs(SESSION && SESSION.role);
  if (!SESSION || !SESSION.role || !isFinite(duree)) { _sessionTimer = null; return; }
  _sessionTimer = setTimeout(() => { try { if (SESSION && SESSION.role && sessionExpiree()) sessionExpirer(); } catch (e) {} }, duree + 5000);
}
// Réinitialiser le timer à chaque interaction
document.addEventListener('click', resetSessionTimeout);
document.addEventListener('keydown', resetSessionTimeout);
['touchstart', 'mousemove', 'scroll', 'wheel'].forEach(function(ev){ document.addEventListener(ev, function(){ if (SESSION && SESSION.role && Date.now() - _sessionActiviteEcrit > 30000) resetSessionTimeout(); }, { passive: true, capture: true }); });
// Contrôle régulier (un minuteur seul ne suffit pas : il s'arrête quand l'appareil dort).
setInterval(function(){ try { if (sessionExpiree()) sessionExpirer(); } catch (e) {} }, 60000);
document.addEventListener('visibilitychange', function(){ try { if (document.visibilityState === 'visible' && sessionExpiree()) sessionExpirer(); } catch (e) {} });
// Déconnexion dans un onglet = déconnexion dans tous les onglets de ce navigateur.
window.addEventListener('storage', function(e){
  try { if (e && e.key === ADMIN_KEY && e.newValue === null && SESSION && SESSION.role && !window._sessionExpire) { window._sessionExpire = true; SESSION = { role:null, name:null, uid:null }; location.reload(); } } catch (x) {}
});
// c46 (21/12/2026) : ne jamais recharger la page pendant une saisie.
// Une nouvelle version de l'application (ou une session à refaire) rechargeait la page
// au premier lancement, en effaçant l'e-mail et le mot de passe en cours de saisie.
// Désormais, si l'utilisateur tape (ou a commencé à remplir la connexion), le rechargement
// attend que l'application passe en arrière-plan ; la nouvelle version s'applique au retour.
function saisieEnCours() {
  try {
    if (document.getElementById('mfa-code-ov')) return true;   // c47 : fenêtre du code ouverte
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT') && a.type !== 'button' && a.type !== 'submit') return true;
    const lg = document.getElementById('login');
    if (lg && getComputedStyle(lg).display !== 'none') {
      const ch = lg.querySelectorAll('input');
      for (let i = 0; i < ch.length; i++) { if (ch[i].type !== 'checkbox' && ch[i].type !== 'radio' && ch[i].type !== 'hidden' && ch[i].value) return true; }
    }
  } catch (e) {}
  return false;
}
function rechargerSansCouperSaisie() {
  if (!saisieEnCours()) { location.reload(); return; }
  if (window._rechargeDiffere) return;
  window._rechargeDiffere = true;
  // c47 : sur l'écran de connexion (ou pendant le code de double authentification), aucun rechargement :
  // on va chercher le code dans une autre app, la page passe en arrière-plan. La nouvelle version
  // s'appliquera au prochain lancement. Connecté : rechargement quand l'app passe en arrière-plan.
  document.addEventListener('visibilitychange', function () { try { if (document.visibilityState === 'hidden' && SESSION && SESSION.role && !saisieEnCours()) location.reload(); } catch (e) {} });
}
window.saisieEnCours = saisieEnCours;
window.rechargerSansCouperSaisie = rechargerSansCouperSaisie;
// L'e-mail tapé dans un écran de connexion est gardé sur l'appareil (jamais le mot de passe).
(function () {
  const IDS = ['chl-email', 'd-user', 'cl-login-email'];
  function brancherEmails() {
    IDS.forEach(function (id) {
      const el = document.getElementById(id); if (!el || el._emailGarde) return;
      el._emailGarde = true;
      try { const v = localStorage.getItem('mobilea_saisie_' + id); if (v && !el.value) el.value = v; } catch (e) {}
      el.addEventListener('input', function () { try { const v = String(el.value || '').trim().slice(0, 200); if (v) localStorage.setItem('mobilea_saisie_' + id, v); else localStorage.removeItem('mobilea_saisie_' + id); } catch (e) {} });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancherEmails); else brancherEmails();
})();

let SESSION = null;
let D = { courses:[], chauffeurs:[], clients:[], tarifs:[], vehicules:[], logs:[], dispatch_accounts:[], client_accounts:[], messages:[], factures_chauffeurs:[] };

// Récupérer le token Firebase Auth pour les requêtes sécurisées
async function getAuthToken(forceRefresh) {
  try {
    // 1) Attendre que Firebase ait FINI de restaurer la session (sinon
    // currentUser est null alors qu'une session existe).
    if (window._fbAuthReady) {
      try { await Promise.race([window._fbAuthReady, new Promise(r=>setTimeout(r,6000))]); } catch(e) {}
    }
    // 2) Petite attente complémentaire au cas où.
    let tries = 0;
    while((!window.fbAuth || !window.fbAuth.currentUser) && tries < 20) {
      await new Promise(r=>setTimeout(r,100));
      tries++;
    }
    if(window.fbAuth && window.fbAuth.currentUser) {
      // forceRefresh=true demande à Firebase un NOUVEAU token (utile quand
      // l'app sort de veille après 20+ min — l'ancien peut avoir expiré et les
      // conversations/listes seraient alors vides à tort).
      return await window.fbAuth.currentUser.getIdToken(!!forceRefresh);
    }
    // Hors connexion (ou SDK Firebase pas encore chargé faute de réseau) :
    // ce n'est PAS une session fantôme — on reste connecté, en mode hors ligne.
    if(navigator.onLine === false || typeof firebase === 'undefined' || !window.fbAuth) return null;
    // 3) Aucune session Firebase : la session locale est "fantôme". On le
    // signale une seule fois et on renvoie l'utilisateur vers la connexion,
    // au lieu d'afficher une app vide avec des 401 en boucle.
    // c47 : écran de connexion (aucune session locale) : rien à signaler, pas de rechargement.
    // Pendant la double authentification, Firebase n'a pas encore d'utilisateur : ce n'est pas une session fantôme.
    let _aSessionLocale = false;
    try { _aSessionLocale = !!(SESSION && SESSION.role) || !!localStorage.getItem(ADMIN_KEY); } catch(e) {}
    if(!_aSessionLocale || document.getElementById('mfa-code-ov')) return null;
    if(!window._sessionFantomeSignalee) {
      window._sessionFantomeSignalee = true;
      if(window._diagShow) window._diagShow('Session Firebase absente — reconnexion nécessaire');
      try {
        localStorage.removeItem(ADMIN_KEY);
        if(typeof showToast === 'function') showToast('Session expirée — veuillez vous reconnecter', true);
        if(!window._mdpActif) setTimeout(function(){ rechargerSansCouperSaisie(); }, 1500);
      } catch(e) {}
    }
  } catch(e) {
    if(window._diagShow) window._diagShow('getAuthToken ERREUR: ' + (e&&(e.message||e)));
  }
  return null;
}

function authParam(token) {
  return token ? `?auth=${token}` : '';
}

// ── Cache anti-doublon : évite de retélécharger la même collection
// plusieurs fois en quelques secondes (rafraîchissements automatiques).
// Le cache est vidé dès toute écriture (voir fbInvalidate).
const _fbCache = new Map();
const FB_CACHE_MS = 30000;
function fbInvalidate(path) {
  if (path) _fbCache.delete(path); else _fbCache.clear();
}

// ── RÉSILIENCE HORS LIGNE ───────────────────────────────────────────────────
// Cache persistant (localStorage) de la dernière donnée connue par chemin, pour
// que l'app affiche quelque chose même sans réseau au lieu d'un écran vide.
// Copie locale par utilisateur : un compte ne doit jamais retrouver les
// données mises en cache par un autre compte sur le même appareil.
function _lsKey(p){ var o = cacheOwnerKey(); return o ? 'fbcache_' + o + '_' + p : null; }
// Anciennes copies non rattachées à un utilisateur (avant cette version) : supprimées.
try { Object.keys(localStorage).forEach(function(k){ if(/^fbcache_[a-z_]+$/.test(k)) localStorage.removeItem(k); }); } catch(e){}
function _lsCacheSet(path, arr){
  var k = _lsKey(path); if(!k) return;
  try { var s = JSON.stringify(arr); if(s.length < 2500000) localStorage.setItem(k, s); } catch(e){}
}
function _lsCacheGet(path){
  var k = _lsKey(path); if(!k) return null;
  try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch(e){ return null; }
}
// Indicateur « hors connexion » + bandeau.
window._appOffline = false;
function _setOffline(off){
  if(window._appOffline === off) return;
  window._appOffline = off;
  try { _majOfflineBanner(); } catch(e){}
  // On ne touche l'indicateur que pour signaler le hors-ligne ; le retour en
  // ligne est reflété par le prochain chargement réussi (code existant).
  try { if(off){ var s=document.getElementById('fb-status'); if(s) s.innerHTML = '<span style="color:var(--orange);font-size:11px">📡 Hors ligne</span>'; } } catch(e){}
}
function _majOfflineBanner(){
  var b = document.getElementById('offline-banner');
  if(window._appOffline){
    if(!b){
      b = document.createElement('div'); b.id = 'offline-banner';
      b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147482000;background:#b45309;color:#fff;font-size:12px;font-weight:700;text-align:center;padding:8px 12px;padding-bottom:calc(8px + env(safe-area-inset-bottom));box-shadow:0 -2px 10px rgba(0,0,0,0.25)';
      b.textContent = '📡 Hors connexion — vous pouvez continuer : vos actions sont enregistrées et envoyées dès le retour du réseau.';
      document.body.appendChild(b);
    }
  } else if(b){ b.remove(); }
}
if(typeof window !== 'undefined'){
  try {
    window.addEventListener('offline', function(){ _setOffline(true); });
    window.addEventListener('online', function(){ _setOffline(false); try { if(typeof loadAll==='function') loadAll(); } catch(e){} try { if(SESSION && SESSION.role==='chauffeur' && typeof renderMesCourses==='function') renderMesCourses(); } catch(e){} });
    if(navigator && navigator.onLine === false) { window._appOffline = true; setTimeout(function(){ try { _majOfflineBanner(); } catch(e){} }, 1500); }
  } catch(e){}
}
// Requete FILTREE cote serveur : ne rapatrie que les courses d'UN chauffeur.
// Firebase trie sur l'index "chauffeur" declare dans les regles ; on recoit
// une dizaine de courses au lieu des centaines de la base entiere.
// Si l'index manque ou que la requete echoue, on retombe sur la lecture
// complete : l'application continue de fonctionner, simplement sans le gain.
// ── ECONOMIE : PAUSE EN ARRIERE-PLAN ────────────────────────────────────────
// Une application laissee ouverte dans la poche continuait de sonder Firebase
// aussi souvent que si elle etait consultee. Sur une journee de service, c'est
// l'essentiel du trafic pour rien : le chauffeur ne regarde pas son ecran.
// On suspend donc les cycles quand l'onglet passe en arriere-plan, et on
// rafraichit immediatement au retour pour qu'il ne rate rien.
//
// Exception : les nouvelles courses. On garde un sondage lent (60 s) meme en
// arriere-plan, sinon un chauffeur ne serait plus alerte.
let _enArrierePlan = false;
let _dernierRetour = Date.now();

function appVisible() { return !_enArrierePlan; }

document.addEventListener('visibilitychange', () => {
  const retourApresMs = Date.now() - (_dernierRetour || 0);
  _enArrierePlan = document.hidden;
  if(!document.hidden && SESSION && SESSION.role) {   // c47 : rien à charger sur l'écran de connexion
    _dernierRetour = Date.now();
    // Si l'app a dormi plus de 10 min, le token Firebase a probablement expiré.
    // On force un nouveau token AVANT de recharger, pour éviter que fbGet
    // retourne vide et vide les conversations / listes à tort.
    const vraimentLongue = retourApresMs > 10 * 60 * 1000;
    (async () => {
      try {
        if (vraimentLongue && typeof getAuthToken === 'function') {
          await getAuthToken(true); // force un refresh du token
          if (typeof fbInvalidate === 'function') fbInvalidate(); // purge cache
        }
      } catch(e){}
      try { if(typeof loadAll === 'function') loadAll(); } catch(e){}
      try { if(typeof renderMesCourses === 'function' && SESSION.role === 'chauffeur') renderMesCourses(); } catch(e){}
    })();
  }
});

// Un cycle doit-il s'executer ? Au premier plan : toujours. En arriere-plan :
// seulement si l'intervalle "lent" est ecoule.
function cycleActif(clePause, msLent) {
  if(appVisible()) return true;
  const k = '_pause_' + clePause;
  const t = window[k] || 0;
  if(Date.now() - t < (msLent || 60000)) return false;
  window[k] = Date.now();
  return true;
}

async function fbGetMesCourses(nomChauffeur) {
  if(!nomChauffeur) return await fbGet('courses');
  try {
    const token = await getAuthToken();
    const req = async (champ, valeur) => {
      const p = new URLSearchParams();
      if(token) p.set('auth', token);
      p.set('orderBy', JSON.stringify(champ));
      p.set('equalTo', JSON.stringify(valeur));
      const r = await fetch(`${FB_URL}/courses.json?${p.toString()}`);
      if(!r.ok) throw new Error('filtre refuse: ' + r.status);
      const d = await r.json();
      return d ? Object.entries(d).map(([k,v]) => ({_id:k, ...v})) : [];
    };

    // QUATRE requetes en parallele :
    //  1. mes courses (filtre sur le nom du chauffeur)
    //  2. offre_en_cours — auto-dispatch individuel au plus proche
    //  3. offre_prioritaire — proposition groupee aux prioritaires ⭐
    //  4. offre_ouverte — proposition groupee a tous les chauffeurs 🙋
    //  Sans ces 3 dernieres, le chauffeur rate les propositions en lot
    //  (seules celles deja assignees a son nom apparaissent).
    const [miennes, offres1, offres2, offres3] = await Promise.all([
      req('chauffeur', nomChauffeur),
      req('statut', 'offre_en_cours').catch(()=>[]),
      req('statut', 'offre_prioritaire').catch(()=>[]),
      req('statut', 'offre_ouverte').catch(()=>[]),
    ]);

    // Fusion sans doublon (par _id)
    const vues = new Set(miennes.map(c => c._id));
    const toutesOffres = offres1.concat(offres2, offres3);
    const fusion = miennes.concat(toutesOffres.filter(c => c && !vues.has(c._id)));
    // Dedupe final au cas ou une course aurait change de statut entre 2 requetes
    const idSet = new Set();
    const result = fusion.filter(c => {
      if(!c || !c._id || idSet.has(c._id)) return false;
      idSet.add(c._id);
      return true;
    });
    window._filtreCoursesKO = false;
    return result;
  } catch(e) {
    window._filtreCoursesKO = true;
    return await fbGet('courses');
  }
}

// Lecture des courses d'un PARTENAIRE — cloisonnée par les règles RTDB.
// Filtre par SOCIÉTÉ (champ "client" de la course), pas par UID individuel :
// tous les comptes d'une même société partenaire voient ainsi les mêmes
// réservations, pas seulement celles créées par leur propre compte.
// Le partenaire n'a le droit de lire /courses QUE via cette query filtrée
// (orderByChild('client').equalTo(sa_societe)). On NE retombe donc PAS sur
// un fbGet('courses') global en cas d'erreur : ce serait un 401 garanti.
// CLIENT PARTICULIER : les règles Firebase ne l'autorisent à lire QUE ses
// propres courses, via une requête filtrée sur createdByUid = son UID.
// (Un fbGet('courses') global lui serait refusé.)
// Lecture filtrée côté serveur (orderByChild + equalTo), pour les collections
// dont les règles RTDB n'autorisent pas la lecture complète.
// Renvoie null en cas d'échec (≠ liste vide).
async function fbQueryEq(path, child, value) {
  try {
    const token = await getAuthToken();
    const p = new URLSearchParams();
    if(token) p.set('auth', token);
    p.set('orderBy', JSON.stringify(child));
    p.set('equalTo', JSON.stringify(value));
    const r = await fetch(`${FB_URL}/${path}.json?${p.toString()}`);
    if(!r.ok) throw new Error('lecture filtrée refusée: ' + r.status);
    const d = await r.json();
    return d ? Object.entries(d).map(([k,v]) => ({_id:k, ...v})) : [];
  } catch(e) {
    console.log('[' + path + '] lecture filtrée échouée:', e);
    return null;
  }
}

// ═══ LECTURES CIBLÉES (optimisation coût Firebase, 25/11) ═══════════════════
// Firebase facture chaque octet téléchargé. Un chauffeur n'a besoin que de SES
// courses, des offres en cours, de SA fiche et de SES messages : on ne
// télécharge plus les listes complètes (courses ≈ 570 Ko et en croissance).
async function fbLireNoeud(chemin) {
  try {
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/${chemin}.json${authParam(token)}`);
    if(!r.ok) return undefined;
    return fbNeutre(await r.json());
  } catch(e) { return undefined; }
}
function _fusionParId(listes) {
  const m = new Map();
  (listes||[]).forEach(function(l){ (l||[]).forEach(function(c){ if(c && c._id) m.set(c._id, c); }); });
  return Array.from(m.values());
}
// ── Audit sécurité M1, phase 1 ──────────────────────────────────────────────
// Un chauffeur SIMPLE (pas gérant) ne télécharge plus toutes les courses ni
// toute l'archive : fbGet('courses') et fbGet('courses_archive') lui renvoient
// seulement SES courses (+ les offres en cours). null = lecture ciblée
// impossible → fbGet continue avec la lecture complète, comme avant.
function _chauffeurSimple() {
  return !!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'chauffeur' && SESSION.gerant !== true);
}
async function fbCoursesPourMoi() {
  if(!_chauffeurSimple()) return null;
  try { return await fbGetCoursesChauffeurCible(); } catch(e) { return null; }
}
// ── Audit sécurité H1 : fiches chauffeurs ──────────────────────────────────
// Clé d'e-mail utilisable dans Firebase (minuscules, sans espace, « . » → « , »).
function cleEmailChauffeur(email) {
  const e = String(email || '').toLowerCase().replace(/\u00a0/g, '').replace(/\s+/g, '').trim();
  if(!e || e.length > 200 || /[#$\/\[\]\x00-\x1f]/.test(e)) return '';
  return e.split('.').join(',');
}
// Connexion du chauffeur : retrouver SA fiche sans télécharger toute la liste.
// 1) index compte → fiche ; 2) index e-mail → fiche ; 3) requête sur son compte ;
// 4) en dernier recours, l'ancienne lecture complète.
async function fbChauffeurPourConnexion(email) {
  try {
    const uid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
    const fiche = async function(id) { if(!id || typeof id !== 'string') return null; const f = await fbLireNoeud('chauffeurs/' + id); return (f && typeof f === 'object') ? Object.assign({ _id: id }, f) : null; };
    if(uid) { const idx = await fbLireNoeud('chauffeur_index/' + uid); const f = await fiche(idx && idx.id); if(f) return [f]; }
    const k = cleEmailChauffeur(email);
    if(k) { const f = await fiche(await fbLireNoeud('chauffeur_email/' + k)); if(f) return [f]; }
    if(uid) { const r = await fbQueryEq('chauffeurs', 'uid', uid); if(r && r.length) return r; }
    const eN = String(email || '').toLowerCase().replace(/\u00a0/g, '').replace(/\s+/g, '').trim();
    if(eN) { const r = await fbQueryEq('chauffeurs', 'email', eN); if(r && r.length) return r; }
  } catch(e) {}
  // Dernier recours : lecture complète, sans la lecture ciblée de fbGet.
  window._lectureComplete = true;
  try { fbInvalidate('chauffeurs'); return await fbGet('chauffeurs'); } finally { window._lectureComplete = false; }
}
// Liste des fiches pour un chauffeur simple (la sienne, complète) ou un gérant
// (celles de son équipe, complètes) ; les autres chauffeurs n'apparaissent que
// par leur fiche PUBLIQUE. null = impossible → lecture complète comme avant.
async function fbChauffeursPourMoi() {
  try {
    let ids = [];
    if(_estGerant()) { const eq = await gEquipeIndex(); if(!eq) return null; ids = eq.ids.slice(); }
    else if(!_chauffeurSimple()) return null;
    if(SESSION.chauffeurId && ids.indexOf(SESSION.chauffeurId) < 0) ids.push(SESSION.chauffeurId);
    if(!ids.length) return null;
    const pleines = (await Promise.all(ids.map(function(id){ return fbLireNoeud('chauffeurs/' + id); })))
      .map(function(f, i){ return (f && typeof f === 'object') ? Object.assign({ _id: ids[i] }, f) : null; }).filter(Boolean);
    if(!pleines.some(function(f){ return f._id === SESSION.chauffeurId; })) return null;   // sa propre fiche illisible → comme avant
    // c67 : le réseau n'est utile qu'au gérant (recherche d'un chauffeur du réseau) et il ne reçoit que l'annuaire.
    let pubO = null, _annu = false;
    if(_estGerant()) {
      pubO = await fbLireNoeud('chauffeurs_annuaire'); _annu = !!(pubO && typeof pubO === 'object' && Object.keys(pubO).length);
      if(!_annu) pubO = await fbLireNoeud('chauffeurs_pub');          // annuaire pas encore en place : comme avant
    }
    const pub = (pubO && typeof pubO === 'object') ? Object.keys(pubO).filter(function(k){ return ids.indexOf(k) < 0 && pubO[k] && typeof pubO[k] === 'object'; }).map(function(k){ return Object.assign({ _id: k, _pub: true }, _annu ? { _annuaire: true } : {}, pubO[k]); }) : [];
    return pleines.concat(pub);
  } catch(e) { return null; }
}
// Archive d'un gérant : les courses de son équipe (par nom), les siennes, celles qu'il a créées.
async function fbArchiveGerant() {
  try {
    const eq = await gEquipeIndex(); if(!eq) return null;
    const uid = window.fbAuth.currentUser.uid; const moi = (SESSION.name || '').trim();
    const req = [fbQueryEq('courses_archive', 'chauffeurUid', uid), fbQueryEq('courses_archive', 'createdByUid', uid)];
    eq.noms.forEach(function(n){ req.push(fbQueryEq('courses_archive', 'chauffeur', n)); });
    const res = await Promise.all(req);
    if(res.some(function(r){ return r === null; })) return null;       // jamais d'archive partielle (factures, paie)
    // Son propre nom s'il n'est pas dans l'index d'équipe : en plus, sans bloquer.
    if(moi && eq.noms.indexOf(moi) < 0) { const r = await fbQueryEq('courses_archive', 'chauffeur', moi); if(r) res.push(r); }
    return _fusionParId(res);
  } catch(e) { return null; }
}
// ── Audit sécurité : restriction des GÉRANTS ───────────────────────────────
// L'équipe d'un gérant (noms et identifiants de fiche des chauffeurs de sa
// société) est tenue par l'admin dans /equipe_gerant/<compte du gérant>.
// Tant que cet index n'existe pas, le gérant lit tout comme avant.
function _estGerant() {
  return !!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'chauffeur' && SESSION.gerant === true);
}
async function gEquipeIndex() {
  if(!_estGerant()) return null;
  const now = Date.now();
  if(window._eqIdx && now - (window._eqIdxAt||0) < 5*60*1000) return window._eqIdx;
  const uid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
  if(!uid) return null;
  const e = await fbLireNoeud('equipe_gerant/' + uid);
  if(!e || typeof e !== 'object' || !e.noms || typeof e.noms !== 'object') return null;
  window._eqIdx = { noms: Object.keys(e.noms), ids: Object.keys(e.ids || {}) }; window._eqIdxAt = now;
  return window._eqIdx;
}
// Courses d'un gérant : celles de son équipe (par nom), les siennes, celles
// qu'il a créées ou ouvertes, celles de sa société, et les offres en cours.
async function fbCoursesGerant() {
  try {
    const eq = await gEquipeIndex(); if(!eq) return null;
    const uid = window.fbAuth.currentUser.uid;
    const moi = (SESSION.name || '').trim(), soc = (SESSION.socNom || '').trim();
    const noms = new Set(eq.noms); if(moi) noms.add(moi);
    const req = [fbQueryEq('courses', 'chauffeurUid', uid), fbQueryEq('courses', 'createdByUid', uid)];
    noms.forEach(function(n){ req.push(fbQueryEq('courses', 'chauffeur', n)); });
    ['offre_ouverte','offre_prioritaire','offre_en_cours'].forEach(function(st){ req.push(fbQueryEq('courses', 'statut', st)); });
    if(moi) { req.push(fbQueryEq('courses', 'createdBy', moi)); req.push(fbQueryEq('courses', 'ouvertePar', moi)); }
    if(soc) req.push(fbQueryEq('courses', 'soc_nom', soc));
    const res = await Promise.all(req);
    if(res.every(function(r){ return r === null; })) return null;
    return _fusionParId(res.filter(function(r){ return r !== null; }));
  } catch(e) { return null; }
}
async function fbPointagesGerant() {
  try {
    const eq = await gEquipeIndex(); if(!eq) return null;
    const ids = new Set(eq.ids); if(SESSION.chauffeurId) ids.add(SESSION.chauffeurId);
    const res = await Promise.all(Array.from(ids).map(function(id){ return fbQueryEq('pointages', 'chauffeurId', id); }));
    if(!res.length || res.every(function(r){ return r === null; })) return null;
    return _fusionParId(res.filter(function(r){ return r !== null; }));
  } catch(e) { return null; }
}
// Audit sécurité M3, étape B : un chauffeur simple ne lit que SES pointages.
async function fbPointagesPourMoi() {
  if(!_chauffeurSimple() || !SESSION.chauffeurId) return null;
  try { return await fbQueryEq('pointages', 'chauffeurId', SESSION.chauffeurId); } catch(e) { return null; }
}
async function fbArchivePourMoi() {
  if(!_chauffeurSimple()) return null;
  try {
    const uid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
    const noms = new Set(); if(SESSION.name) noms.add(SESSION.name);
    const me = (D.chauffeurs||[]).find(function(x){ return x._id === SESSION.chauffeurId; });
    if(me) { const n = ((me.prenom||'') + (me.nom ? ' ' + me.nom : '')).trim(); if(n) noms.add(n); }
    const req = [];
    if(uid) req.push(fbQueryEq('courses_archive', 'chauffeurUid', uid));
    noms.forEach(function(n){ req.push(fbQueryEq('courses_archive', 'chauffeur', n)); });
    if(!req.length) return null;
    const res = await Promise.all(req);
    // Une seule lecture refusée (index absent, règle) → lecture complète : une
    // facture ne doit jamais être calculée sur une archive partielle.
    if(res.some(function(r){ return r === null; })) return null;
    return _fusionParId(res);
  } catch(e) { return null; }
}
// Courses utiles à un chauffeur. null = toutes les lectures ont échoué
// (l'appelant retombe alors sur la lecture complète, comme avant).
async function fbGetCoursesChauffeurCible() {
  const uid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
  const id = SESSION && SESSION.chauffeurId;
  const noms = new Set(); if(SESSION && SESSION.name) noms.add(SESSION.name);
  const me = (D.chauffeurs||[]).find(function(x){ return x._id === id; });
  if(me) { const n = ((me.prenom||'') + (me.nom ? ' ' + me.nom : '')).trim(); if(n) noms.add(n); }
  const req = [];
  if(uid) req.push(fbQueryEq('courses', 'chauffeurUid', uid));
  noms.forEach(function(n){ req.push(fbQueryEq('courses', 'chauffeur', n)); });
  ['offre_ouverte','offre_prioritaire','offre_en_cours'].forEach(function(st){ req.push(fbQueryEq('courses', 'statut', st)); });
  if(SESSION && SESSION.gerant && uid) req.push(fbQueryEq('courses', 'createdByUid', uid));
  const res = await Promise.all(req);
  if(res.every(function(r){ return r === null; })) return null;
  return _fusionParId(res);
}
// Messages d'un chauffeur : ses 2 fils (support et client → chauffeur).
async function fbMessagesChauffeur() {
  const id = SESSION && SESSION.chauffeurId;
  if(!id) return fbGet('messages');
  const res = await Promise.all(msgFilsChauffeur().map(function(cv){ return fbQueryEq('messages', 'conv', cv); }));   // c48 : + fils des transferts
  if(res.every(function(r){ return r === null; })) return fbGet('messages');
  return _fusionParId(res).sort(function(a,b){ return new Date(a.at||0) - new Date(b.at||0); });
}
// Fils de messages d'un CLIENT (14/12/2026) : son fil avec le support
// (client_<clé>) et le fil drv_<id> du chauffeur de chacune de ses courses en
// cours. Avant : le client téléchargeait TOUS les messages de tout le monde.
function msgFilsClient(courses) {
  const key = String((SESSION && (SESSION.uid || SESSION.name)) || 'inconnu').replace(/[^a-zA-Z0-9_-]/g,'_');
  const fils = (SESSION && SESSION.isGClient && SESSION.gcPart === true) ? [] : ['client_' + key];     // c73 : le client particulier d'un gérant n'a pas de fil avec le bureau MOBILEA
  // c48 (21/12/2026) : un fil PAR TRANSFERT (crs_<id de la course>), ouvert dès que le chauffeur a accepté.
  // Avant : fil drv_<id chauffeur> partagé par tous les clients du chauffeur, jamais vu par le chauffeur.
  (courses || D.courses || []).forEach(function(c){
    if(fils.length > 30 || !c || !c._id || MSG_CRS_ACTIFS.indexOf(c.statut) < 0 || !(c.chauffeur || c.chauffeurUid || c.chauffeurId)) return;
    if(fils.indexOf('crs_' + c._id) < 0) fils.push('crs_' + c._id);
  });
  return fils;
}
// c48 : statuts où client et chauffeur peuvent s'écrire (dès l'acceptation, jusqu'à la fin du transfert).
const MSG_CRS_ACTIFS = ['acceptee','en_route','sur_place','onboard'];
// c48 : est-ce MA course (chauffeur) ? Même test que les règles Firebase (compte ou identifiant chauffeur).
function msgEstMaCourse(c) {
  if(!c || !SESSION || SESSION.role !== 'chauffeur') return false;
  let monUid = ''; try { monUid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || ''; } catch(e) {}
  return (!!monUid && c.chauffeurUid === monUid) || (!!SESSION.chauffeurId && c.chauffeurId === SESSION.chauffeurId);
}
// c48 : fils d'un CHAUFFEUR : support + ancien fil drv_ + un fil par transfert accepté en cours.
function msgFilsChauffeur() {
  const id = SESSION && SESSION.chauffeurId;
  const fils = id ? ['support_drv_' + id, 'drv_' + id] : [];
  (D.courses || []).forEach(function(c){
    if(fils.length > 30 || !c || !c._id || MSG_CRS_ACTIFS.indexOf(c.statut) < 0 || !msgEstMaCourse(c)) return;
    if(fils.indexOf('crs_' + c._id) < 0) fils.push('crs_' + c._id);
  });
  return fils;
}
function msgFilsMoi() {
  if(SESSION && SESSION.role === 'chauffeur' && SESSION.chauffeurId) return msgFilsChauffeur();
  if(SESSION && SESSION.role === 'client') return msgFilsClient();
  return null;
}
// c48 : relancer l'écoute si la liste des fils a changé (nouveau transfert accepté, transfert terminé).
function msgVerifierFils() {
  try {
    const f = msgFilsMoi();
    if(f && _messagesListenerRef && window._msgFilsCle && f.join('|') !== window._msgFilsCle) { stopMessagesListener(); startMessagesListener(); }
  } catch(e) {}
}
window.msgVerifierFils = msgVerifierFils;
// c48 : message non lu qui me concerne. Le bureau (admin/dispatch) lit tous les messages, mais les échanges
// client <-> chauffeur d'un transfert (crs_) ne comptent pas dans son badge : ils ne lui sont pas adressés.
function msgNonLuPourMoi(m) {
  if(!m || m.read || m.from === SESSION.uid) return false;
  if((SESSION.role === 'admin' || SESSION.role === 'dispatch') && String(m.conv || '').indexOf('crs_') === 0) return false;
  return true;
}
// Messages d'un client : ses fils seulement. Si toutes les lectures filtrées
// échouent, on retombe sur la lecture complète, comme avant.
async function fbMessagesClient(courses) {
  const fils = msgFilsClient(courses);
  if(!fils.length) return [];     // c73
  const res = await Promise.all(fils.map(function(cv){ return fbQueryEq('messages', 'conv', cv); }));
  if(res.every(function(r){ return r === null; })) return fbGet('messages');
  return _fusionParId(res).sort(function(a,b){ return new Date(a.at||0) - new Date(b.at||0); });
}
// Messages de la session en cours, selon son rôle (secours de la messagerie).
function fbMessagesPourMoi() {
  if(SESSION && SESSION.role === 'chauffeur') return fbMessagesChauffeur();
  if(SESSION && SESSION.role === 'client') return fbMessagesClient();
  return fbGet('messages');
}
// Fiches chauffeurs pour un chauffeur : la sienne seulement (un gérant garde
// la liste complète, rechargée au plus toutes les 30 min, + sa fiche à jour).
async function fbChauffeursPourChauffeur() {
  const id = SESSION && SESSION.chauffeurId;
  const complet = function(){ return fbGet('chauffeurs').then(function(l){ window._chListeAt = Date.now(); return l; }); };
  if(!id) return complet();
  if(SESSION.gerant) {
    if(!(D.chauffeurs && D.chauffeurs.length > 1) || !window._chListeAt || Date.now() - window._chListeAt > 30*60*1000) return complet();
    const f = await fbLireNoeud('chauffeurs/' + id);
    if(f && typeof f === 'object') { const l = D.chauffeurs.filter(function(c){ return c._id !== id; }); l.push(Object.assign({ _id:id }, f)); return l; }
    return D.chauffeurs;
  }
  const f = await fbLireNoeud('chauffeurs/' + id);
  if(f && typeof f === 'object') return [Object.assign({ _id:id }, f)];
  return complet();
}
// Fiche (publique + complète) d'UN chauffeur, position la plus récente.
async function fbFicheChauffeurPosition(id) {
  const _estClient = !!(typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'client');   // c70 : lecture refusée d'avance, on ne la tente plus
  const [pub, full] = await Promise.all([fbLireNoeud('chauffeurs_pub/' + id), _estClient ? Promise.resolve(undefined) : fbLireNoeud('chauffeurs/' + id)]);
  const tps = function(c){ const g = c && c.gps; const v = Date.parse((g && (g.at || g.ts)) || (c && (c.gpsUpdated || c.majAt)) || ''); return isNaN(v) ? 0 : v; };
  if(!(pub && typeof pub === 'object') && !(full && typeof full === 'object')) return null;
  const m = Object.assign({ _id:id }, full || {}, pub || {});
  if(full && pub && tps(full) > tps(pub)) { m.gps = full.gps; m.gpsActive = full.gpsActive; }
  return m;
}

// Battement de cœur du chauffeur (« app ouverte ») : toutes les 30 s dans sa
// fiche publique (lue seulement à la demande, pour décider d'envoyer un SMS),
// et toutes les 5 min dans sa fiche complète (que le dispatch reçoit en direct).
// Avant : toutes les 6 s dans la fiche complète, diffusée à chaque écoute.
// Version des fichiers de l'application (audit sécurité M1, phase 2) : inscrite
// sur la fiche du chauffeur avec « lastSeen », pour savoir qui est à jour avant
// de fermer une règle Firebase. À changer à chaque mise en ligne qui compte.
const APP_JEU = '2026-12-31-c75';
// ── UN SEUL APPAREIL PAR COMPTE CHAUFFEUR / GÉRANT (15/12/2026) ─────────────
// /appareil_actif/<compte> = { id, at, nom } : l'appareil sur lequel le compte
// est ouvert. Un 2e appareil est refusé à la connexion. Le compte se libère à
// la déconnexion, ou par l'admin (fiche chauffeur > « Libérer »).
function telCle(t) { const d = String(t || '').replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : ''; }
function appareilId() {
  try {
    let v = localStorage.getItem('mobilea_appareil_id');
    if(!v || v.length < 16) { v = 'ap_' + Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(b){ return b.toString(16).padStart(2, '0'); }).join(''); localStorage.setItem('mobilea_appareil_id', v); }
    return v;
  } catch(e) { if(!window._apIdTmp) window._apIdTmp = 'ap_tmp_' + Date.now().toString(36) + Math.floor(Math.random()*1e9).toString(36); return window._apIdTmp; }
}
function appareilNom() {
  const ua = navigator.userAgent || '';
  const quoi = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Ordinateur Windows' : /Mac/.test(ua) ? 'Mac' : 'Appareil';
  let natif = false; try { natif = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch(e){}
  return quoi + (natif ? ' (application)' : ' (navigateur)');
}
async function appareilLire(uid, token) {
  try {
    const r = await fetch(`${FB_URL}/appareil_actif/${uid}.json${authParam(token)}`);
    if(!r.ok) return { ok:false };
    return { ok:true, val: await r.json() };
  } catch(e) { return { ok:false }; }
}
async function appareilEcrire(uid, token) {
  try {
    const r = await fetch(`${FB_URL}/appareil_actif/${uid}.json${authParam(token)}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id: appareilId(), at: new Date().toISOString(), nom: appareilNom() }) });
    if(r.ok) { try { localStorage.setItem('mobilea_appareil_pris', uid); } catch(e){} }
    return r.ok;
  } catch(e) { return false; }
}
// À la connexion : 'ok' (compte libre ou déjà sur cet appareil), 'autre' (ouvert
// ailleurs → refus), 'inconnu' (lecture impossible : on ne bloque pas).
async function appareilPrendre() {
  try {
    const u = window.fbAuth && window.fbAuth.currentUser; if(!u) return 'inconnu';
    const token = await u.getIdToken();
    const l = await appareilLire(u.uid, token); if(!l.ok) return 'inconnu';
    if(l.val && l.val.id && l.val.id !== appareilId()) return 'autre';
    await appareilEcrire(u.uid, token);
    return 'ok';
  } catch(e) { return 'inconnu'; }
}
// Session ouverte : vérification au plus une fois par minute.
async function appareilVerifier() {
  try {
    if(!SESSION || SESSION.role !== 'chauffeur' || navigator.onLine === false) return;
    const now = Date.now(); if(window._apVerifAt && now - window._apVerifAt < 60000) return; window._apVerifAt = now;
    const u = window.fbAuth && window.fbAuth.currentUser; if(!u) return;
    const token = await u.getIdToken();
    const l = await appareilLire(u.uid, token); if(!l.ok) return;
    let pris = ''; try { pris = localStorage.getItem('mobilea_appareil_pris') || ''; } catch(e){}
    const dehors = function(msg){ try { localStorage.removeItem('mobilea_appareil_pris'); } catch(e){} if(typeof chDeconnexionForcee === 'function') chDeconnexionForcee(msg); else { try { doLogout(true); } catch(e){} } };
    if(l.val && l.val.id && l.val.id !== appareilId()) { dehors('🔒 Ce compte est ouvert sur un autre appareil. Vous avez été déconnecté ici.'); return; }
    if(!l.val) {
      if(pris === u.uid) { dehors('🔒 L\'administrateur a libéré ce compte. Reconnectez-vous.'); return; }
      await appareilEcrire(u.uid, token);          // session ouverte avant la mise en place : cet appareil prend le compte
    }
  } catch(e) {}
}
// À la déconnexion : on libère le compte, seulement s'il est bien sur cet appareil.
function appareilLiberer() {
  try {
    const u = window.fbAuth && window.fbAuth.currentUser; if(!u) return;
    let pris = ''; try { pris = localStorage.getItem('mobilea_appareil_pris') || ''; } catch(e){}
    if(pris !== u.uid) return;
    try { localStorage.removeItem('mobilea_appareil_pris'); } catch(e){}
    const uid = u.uid, moi = appareilId();
    u.getIdToken().then(async function(token){
      const l = await appareilLire(uid, token);
      if(l.ok && l.val && l.val.id === moi) { try { await fetch(`${FB_URL}/appareil_actif/${uid}.json${authParam(token)}`, { method:'DELETE', keepalive:true }); } catch(e){} }
    }).catch(function(){});
  } catch(e) {}
}
// ADMIN : état de l'appareil dans la fiche chauffeur + bouton « Libérer ».
async function appareilAfficherAdmin(ch) {
  const z = document.getElementById('ch-appareil'); if(!z) return;
  z.innerHTML = '';
  if(!ch || !ch.uid || !SESSION || SESSION.role !== 'admin') return;
  z.innerHTML = '<div style="font-size:12px;color:var(--muted)">Appareil connecté : vérification…</div>';
  let l = { ok:false }; try { l = await appareilLire(ch.uid, await getAuthToken()); } catch(e){}
  if((document.getElementById('ch-edit-id')||{}).value !== ch._id) return;      // la fenêtre a changé entre-temps
  if(!l.ok) { z.innerHTML = '<div style="font-size:12px;color:var(--muted)">Appareil connecté : information indisponible.</div>'; return; }
  if(!l.val || !l.val.id) { z.innerHTML = '<div style="font-size:12px;color:var(--muted)">📱 Aucun appareil connecté sur ce compte.</div>'; return; }
  let quand = ''; try { quand = new Date(l.val.at).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }); } catch(e){}
  z.innerHTML = '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--card2)">'
    + '<div style="flex:1;min-width:180px;font-size:12.5px">📱 <strong>Compte ouvert sur : ' + E(l.val.nom || 'un appareil') + '</strong><br><span style="color:var(--muted)">depuis le ' + E(quand) + ' — un autre appareil ne peut pas se connecter.</span></div>'
    + '<button type="button" class="btn btn-s btn-sm" onclick="appareilLibererAdmin(\'' + JA(ch._id) + '\')">🔓 Libérer le compte</button></div>';
}
window.appareilLibererAdmin = function(ficheId) {
  if(!SESSION || SESSION.role !== 'admin') { showToast('Réservé à l\'administrateur', true); return; }
  const ch = (D.chauffeurs||[]).find(function(c){ return c._id === ficheId; }); if(!ch || !ch.uid) return;
  const nom = ((ch.prenom||'') + ' ' + (ch.nom||'')).trim();
  showConfirm('Libérer le compte de ' + nom + ' ?', 'L\'appareil actuel sera déconnecté et le chauffeur pourra se connecter sur un autre appareil.', async function(){
    try {
      const r = await fetch(`${FB_URL}/appareil_actif/${ch.uid}.json${authParam(await getAuthToken())}`, { method:'DELETE' });
      if(!r.ok) { showToast('Libération impossible (refus du serveur)', true); return; }
      try { await addLog('Compte libéré (appareil) : ' + nom); } catch(e){}
      showToast('Compte libéré ✓');
      appareilAfficherAdmin(ch);
    } catch(e) { showToast('Libération impossible. Vérifiez la connexion.', true); }
  });
};

function chBattementCoeur() {
  const id = SESSION && SESSION.chauffeurId; if(!id) return;
  try { appareilVerifier(); } catch(e){}
  const now = Date.now();
  if(!window._hbPubAt || now - window._hbPubAt >= 30000) {
    window._hbPubAt = now;
    try { fbUpdate('chauffeurs_pub', id, { vu: now }); } catch(e){}
  }
  if(!window._hbFullAt || now - window._hbFullAt >= 5*60*1000) {
    window._hbFullAt = now;
    try { fbUpdate('chauffeurs', id, { lastSeen: new Date().toISOString(), appJeu: APP_JEU }); } catch(e){}
  }
}

// ── Audit sécurité M1, phase 2 : index « compte → fiche chauffeur » ─────────
// /chauffeur_index/<uid> = { id, nom, gerant, soc }, écrit UNIQUEMENT par
// l'admin ou le dispatch (règle Firebase). Les règles s'en serviront pour
// vérifier qu'un nom de chauffeur appartient bien au compte connecté.
// Tant que la règle du dossier n'est pas publiée, la lecture échoue et la
// fonction ne fait rien.
async function majIndexChauffeurs(force) {
  try {
    if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch')) return;
    const now = Date.now();
    if(!force && window._idxChAt && now - window._idxChAt < 60*1000) return;
    const voulu = {};
    (D.chauffeurs||[]).forEach(function(c){
      if(!c || c.archived || typeof c.uid !== 'string' || !/^[A-Za-z0-9_-]{6,128}$/.test(c.uid)) return;
      const socT = String(c.soc_nom||'').trim();
      let socCle = ''; try { if(socT && typeof rgSocCle === 'function') socCle = rgSocCle(socT); } catch(e){}
      voulu[c.uid] = { id: c._id, nom: ((c.prenom||'') + (c.nom ? ' ' + c.nom : '')).trim(), gerant: c.gerant === true, soc: socT, socBrut: String(c.soc_nom||''), socCle: socCle };
    });
    if(!Object.keys(voulu).length) return;                 // liste pas chargée : on ne touche à rien
    const actuel = await fbLireNoeud('chauffeur_index');
    if(actuel === undefined) return;                       // lecture impossible : on réessaiera
    window._idxChAt = now;
    const act = (actuel && typeof actuel === 'object') ? actuel : {};
    const maj = {};
    Object.keys(voulu).forEach(function(u){
      const a = act[u] || {}, v = voulu[u];
      if(a.id !== v.id || a.nom !== v.nom || (a.gerant === true) !== v.gerant || String(a.soc||'') !== v.soc || String(a.socBrut||'') !== v.socBrut || String(a.socCle||'') !== v.socCle) maj[u] = v;
    });
    Object.keys(act).forEach(function(u){ if(!voulu[u]) maj[u] = null; });
    const token = await getAuthToken();
    if(Object.keys(maj).length) await fetch(`${FB_URL}/chauffeur_index.json${authParam(token)}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(maj) });
    // c67 : annuaire du réseau /chauffeurs_annuaire/<fiche> = { prenom, nom, uid, vehicule } — ni téléphone ni position.
    try {
      const anVoulu = {}; const court = function(v){ return String(v == null ? '' : v).trim().slice(0, 80); };
      (D.chauffeurs||[]).forEach(function(c){
        if(!c || c.archived || c.blocked || !c._id || /[.#$\/\[\]]/.test(c._id) || typeof c.uid !== 'string' || !/^[A-Za-z0-9_-]{6,128}$/.test(c.uid)) return;
        if(!court(c.prenom) && !court(c.nom)) return;
        anVoulu[c._id] = { prenom: court(c.prenom), nom: court(c.nom), uid: c.uid, vehicule: court(c.vehicule) };
      });
      const anActuel = await fbLireNoeud('chauffeurs_annuaire');
      if(anActuel !== undefined) {                          // dossier pas encore ouvert par les règles : on ne fait rien
        const aa = (anActuel && typeof anActuel === 'object') ? anActuel : {}; const anMaj = {};
        // c69 : comparaison champ par champ (la base rend les champs dans un autre ordre : tout était réécrit à chaque chargement)
        const _anCle = function(o){ return (o && typeof o === 'object') ? [o.prenom || '', o.nom || '', o.uid || '', o.vehicule || '', Object.keys(o).length].join('\u0001') : ''; };
        Object.keys(anVoulu).forEach(function(k){ if(_anCle(aa[k]) !== _anCle(anVoulu[k])) anMaj[k] = anVoulu[k]; });
        Object.keys(aa).forEach(function(k){ if(!anVoulu[k]) anMaj[k] = null; });
        if(Object.keys(anMaj).length) await fetch(`${FB_URL}/chauffeurs_annuaire.json${authParam(token)}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(anMaj) });
      }
    } catch(e) {}
    // Index par e-mail (première connexion d'un chauffeur, avant que son compte
    // soit inscrit sur sa fiche) : /chauffeur_email/<e-mail, « . » → « , »> = id de fiche
    try {
      const emVoulu = {};
      (D.chauffeurs||[]).forEach(function(c){
        if(!c || c.archived || !c._id) return;
        const k = cleEmailChauffeur(c.email); if(k) emVoulu[k] = c._id;
      });
      const emActuel = await fbLireNoeud('chauffeur_email');
      if(emActuel !== undefined) {
        const ema = (emActuel && typeof emActuel === 'object') ? emActuel : {}, emMaj = {};
        Object.keys(emVoulu).forEach(function(k){ if(ema[k] !== emVoulu[k]) emMaj[k] = emVoulu[k]; });
        Object.keys(ema).forEach(function(k){ if(!emVoulu[k]) emMaj[k] = null; });
        if(Object.keys(emMaj).length) await fetch(`${FB_URL}/chauffeur_email.json${authParam(token)}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(emMaj) });
      }
    } catch(e) {}
    // Index des téléphones (contrôle des doublons) : /chauffeur_tel/<9 derniers chiffres> = id de fiche,
    // /client_tel/<9 derniers chiffres> = compte du client.
    try {
      const sync = async function(noeud, voulu2) {
        const act = await fbLireNoeud(noeud); if(act === undefined) return;
        const a = (act && typeof act === 'object') ? act : {}, m = {};
        Object.keys(voulu2).forEach(function(k){ if(a[k] !== voulu2[k]) m[k] = voulu2[k]; });
        Object.keys(a).forEach(function(k){ if(!voulu2[k]) m[k] = null; });
        if(Object.keys(m).length) await fetch(`${FB_URL}/${noeud}.json${authParam(token)}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(m) });
      };
      const tCh = {}; (D.chauffeurs||[]).forEach(function(c){ if(!c || c.archived || !c._id) return; const k = telCle(c.tel); if(k && !tCh[k]) tCh[k] = c._id; });
      await sync('chauffeur_tel', tCh);
      if(SESSION.role === 'admin' && Array.isArray(D.client_accounts) && D.client_accounts.length) {
        const tCl = {}; D.client_accounts.forEach(function(c){ if(!c || typeof c.uid !== 'string' || !c.uid) return; const k = telCle(c.tel); if(k && !tCl[k]) tCl[k] = c.uid; });
        await sync('client_tel', tCl);
      }
    } catch(e) {}
    // Équipes des gérants : /equipe_gerant/<compte gérant> = { noms:{}, ids:{} }
    const cleOk = function(s){ return typeof s === 'string' && s.length > 0 && s.length <= 200 && !/[.#$\/\[\]\x00-\x1f]/.test(s); };
    const actifs = (D.chauffeurs||[]).filter(function(c){ return c && !c.archived; });
    const eqVoulu = {};
    Object.keys(voulu).forEach(function(u){
      const v = voulu[u]; if(!v.gerant || !v.soc) return;
      const noms = {}, ids = {};
      actifs.forEach(function(c){
        if(String(c.soc_nom||'').trim() !== v.soc) return;
        const n = ((c.prenom||'') + (c.nom ? ' ' + c.nom : '')).trim();
        if(cleOk(n)) noms[n] = true; if(cleOk(c._id)) ids[c._id] = true;
      });
      if(Object.keys(noms).length) eqVoulu[u] = { noms: noms, ids: ids };
    });
    const eqActuel = await fbLireNoeud('equipe_gerant');
    if(eqActuel === undefined) return;
    const ea = (eqActuel && typeof eqActuel === 'object') ? eqActuel : {};
    const tri = function(o){ return JSON.stringify(Object.keys(o||{}).sort()); };
    const eqMaj = {};
    Object.keys(eqVoulu).forEach(function(u){ const a = ea[u] || {}; if(tri(a.noms) !== tri(eqVoulu[u].noms) || tri(a.ids) !== tri(eqVoulu[u].ids)) eqMaj[u] = eqVoulu[u]; });
    Object.keys(ea).forEach(function(u){ if(!eqVoulu[u]) eqMaj[u] = null; });
    if(Object.keys(eqMaj).length) await fetch(`${FB_URL}/equipe_gerant.json${authParam(token)}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(eqMaj) });
  } catch(e) {}
}

// ★ CLIENT / PARTENAIRE : écoute temps réel de SES courses.
// Avant : toute la liste (tout l'historique de la société) relue toutes les 15 s
// dès qu'une course était attribuée. Maintenant : une lecture au départ, puis
// le serveur pousse uniquement le transfert qui change. Si l'écoute est
// refusée ou coupée, le rafraîchissement périodique reprend (secours).
function cliEcouteCourses() {
  if (window._cliEcoute || !(SESSION && SESSION.role === 'client') || !window.fbDB) return;
  const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || '';
  const req = [];
  if (SESSION.isGClient) { if (SESSION.gcle) req.push(['gClient', SESSION.gcle]); }
  else {
  if (SESSION.isPartenaire) { const soc = window._partSocServeur || SESSION.societe; if (soc) req.push(['client', soc]); }
  if (uid) req.push(['createdByUid', uid]);
  }
  if (!req.length) return;
  const parReq = {}, refs = [];
  let ok = 0, rendu = null;
  const publier = function() {
    const l = _fusionParId([D.courses].concat(Object.keys(parReq).map(function(k){ return parReq[k]; })));
    // Retirer les transferts supprimés côté serveur (présents avant, absents maintenant de toutes les écoutes).
    const vus = {}; Object.keys(parReq).forEach(function(k){ parReq[k].forEach(function(c){ vus[c._id] = 1; }); });
    D.courses = l.filter(function(c){ return vus[c._id] || !window._cliEcouteOK; })
      .sort(function(a,b){ return new Date(b.datetime||0) - new Date(a.datetime||0); });
    clearTimeout(rendu);
    rendu = setTimeout(function(){ try { renderClientPortal(); } catch(e){} }, 300);
  };
  req.forEach(function(r, i){
    const q = window.fbDB.ref('courses').orderByChild(r[0]).equalTo(r[1]);
    q.on('value', function(snap){
      const v = fbNeutre(snap.val()) || {};
      parReq[i] = Object.keys(v).map(function(k){ return Object.assign({ _id: k }, v[k]); });
      if (!q._mblOk) { q._mblOk = true; ok++; if (ok >= 1) window._cliEcouteOK = true; }
      publier();
    }, function(err){
      console.warn('[client] écoute ' + r[0] + ' refusée — rafraîchissement de secours', err && err.message);
      delete parReq[i];
      if (q._mblOk) ok--;
      if (ok <= 0) window._cliEcouteOK = false;
    });
    refs.push(q);
  });
  window._cliEcoute = refs;
}
window.cliEcouteCourses = cliEcouteCourses;

async function fbGetCoursesClient(uid, limite) {
  if(!uid) return [];
  try {
    const token = await getAuthToken();
    const p = new URLSearchParams();
    if(token) p.set('auth', token);
    p.set('orderBy', JSON.stringify('createdByUid'));
    p.set('equalTo', JSON.stringify(uid));
    if(limite) p.set('limitToLast', String(limite)); // les plus récentes seulement
    const r = await fetch(`${FB_URL}/courses.json?${p.toString()}`);
    if(!r.ok) throw new Error('filtre client refuse: ' + r.status);
    const d = await r.json();
    return d ? Object.entries(d).map(([k,v]) => ({_id:k, ...v})) : [];
  } catch(e) {
    console.log('[client] lecture courses échouée:', e);
    return null; // null = échec (≠ liste vide) → on garde l'affichage précédent
  }
}

async function fbGetCoursesPartenaire(societe, limite) {
  // Un partenaire voit :
  //   1) toutes les courses de SA société (query client == nom de société
  //      ENREGISTRÉ pour son compte dans /partner_societies — c'est ce nom
  //      exact que la règle Firebase compare, pas celui de la fiche) ;
  //   2) + toutes les courses qu'il a créées lui-même (query createdByUid),
  //      y compris celles enregistrées en « réservation de secours » quand
  //      son compte n'était pas encore complètement configuré.
  // Les deux lectures sont fusionnées. Si la 1re est refusée, la 2e suffit à
  // ce qu'il retrouve ses réservations.
  const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || (SESSION && (SESSION.partenaireUid || SESSION.uid)) || '';
  let token = null;
  try { token = await getAuthToken(); } catch(e){}
  const lireQuery = async function(champ, valeur){
    const p = new URLSearchParams();
    if(token) p.set('auth', token);
    p.set('orderBy', JSON.stringify(champ));
    p.set('equalTo', JSON.stringify(valeur));
    if(limite) p.set('limitToLast', String(limite)); // rafraîchissement : les plus récentes seulement
    const r = await fetch(`${FB_URL}/courses.json?${p.toString()}`);
    if(!r.ok) throw new Error('lecture ' + champ + ' refusée: ' + r.status);
    const d = await r.json();
    return d ? Object.entries(d).map(([k,v]) => ({_id:k, ...v})) : [];
  };
  // Nom de société côté serveur (lisible par le partenaire lui-même)
  let socServeur = window._partSocServeur || '';
  if(!socServeur && uid) {
    try {
      const rs = await fetch(`${FB_URL}/partner_societies/${uid}.json${authParam(token)}`);
      const v = rs.ok ? await rs.json() : null;
      if(typeof v === 'string' && v.trim()) { socServeur = v; window._partSocServeur = v; }
    } catch(e){}
  }
  const parId = {};
  let okSoc = false, okUid = false;
  const socRech = socServeur || societe;
  if(socRech) {
    try { (await lireQuery('client', socRech)).forEach(function(c){ parId[c._id] = c; }); okSoc = true; }
    catch(e) { console.log('[partenaire] lecture par société refusée (compte à réparer côté admin) :', e.message || e); }
  }
  if(uid) {
    try { (await lireQuery('createdByUid', uid)).forEach(function(c){ parId[c._id] = c; }); okUid = true; }
    catch(e) { console.log('[partenaire] lecture de ses propres courses échouée :', e.message || e); }
  }
  if(!okSoc && !okUid) return Array.isArray(D.courses) ? D.courses : [];   // échec réseau : on garde l'affichage
  return Object.values(parId);
}

// ── ÉCOUTE TEMPS RÉEL DES COURSES ────────────────────────────────────────
// Remplace le sondage permanent (setInterval toutes les 6 s) par une écoute
// Firebase : le serveur PRÉVIENT l'app dès qu'une course change, au lieu que
// l'app redemande sans arrêt. Une course de dernière minute assignée par le
// dispatch apparaît alors INSTANTANÉMENT chez le chauffeur — comme WhatsApp,
// mais sans coût de sondage (471 $/mois → ~0). Les setInterval restent en
// place comme FILET DE SECOURS, fortement ralentis (voir plus bas), au cas où
// l'écoute tomberait (réseau, WebView en veille).
//
// L'écoute ne fait PAS de logique métier elle-même : elle se contente de
// pousser les données fraîches dans le circuit EXISTANT (détection de
// nouvelles courses, showOfferModal, checkExpiredOffers…), pour ne rien
// dupliquer ni casser.
let _coursesListenerRef = null;
let _coursesListenerCb = null;
let _coursesListenerRefs = [];
let _listenerBuckets = {};
let _lastListenerRun = 0;

let _listenerBootTries = 0;
function startCoursesListener() {
  // Un seul listener à la fois
  if(_coursesListenerRefs && _coursesListenerRefs.length) return;
  if(!SESSION || !['chauffeur','dispatch','admin'].includes(SESSION.role)) return;
  // Le SDK database peut charger un peu après le login : on réessaie jusqu'à
  // ~10 s, sinon on laisse le secours (setInterval) assurer le service.
  if(!window.fbDB) {
    if(_listenerBootTries++ < 20) { setTimeout(startCoursesListener, 500); }
    else { console.warn('Realtime DB indisponible après 10 s — le secours prend le relais'); }
    return;
  }
  _listenerBootTries = 0;

  try {
    // ── ÉCOUTE FILTRÉE CÔTÉ SERVEUR (réduit fortement le transfert) ──────────
    // Au lieu d'écouter TOUT le nœud courses, on limite ce que Firebase envoie :
    //   • Chauffeur → seulement SES courses (orderByChild('chauffeur')) + les
    //     offres urgentes (écoute séparée sur statut='offre_en_cours').
    //   • Dispatch/Admin → seulement les N dernières courses (limitToLast), ce
    //     qui suffit largement pour l'exploitation quotidienne et évite de
    //     retélécharger des années d'historique à chaque ouverture.
    // Ces requêtes réutilisent les index déjà utilisés par fbGetMesCourses
    // (chauffeur, statut), donc aucune nouvelle config Firebase n'est requise.
    const role = SESSION.role;
    _coursesListenerRefs = [];

    _listenerBuckets = {}; // stocke le dernier snapshot de chaque source

    const wrap = (query, key, label) => {
      const cb = query.on('value', (snap) => {
        const val = fbNeutre(snap.val());
        _listenerBuckets[key] = val ? Object.entries(val).map(([k,v]) => ({_id:k, ...v})) : [];
        const now = Date.now();
        // Regroupe les rafales (< 800 ms) SANS perdre la dernière : avant, une
        // modification arrivée juste après une autre n'était jamais affichée.
        if(now - _lastListenerRun < 800) {
          clearTimeout(window._listenerTrailing);
          window._listenerTrailing = setTimeout(function(){ _lastListenerRun = Date.now(); _recomputeFilteredCourses(); }, 850);
          return;
        }
        _lastListenerRun = now;
        _recomputeFilteredCourses();
      }, (err) => {
        console.warn('Écoute ('+label+') interrompue — secours:', err);
        stopCoursesListener();
      });
      _coursesListenerRefs.push({ query, cb });
    };

    if(role === 'chauffeur') {
      const monNom = SESSION.name;
      // Les regles de securite autorisent un chauffeur a lire une course
      // seulement si course.chauffeurUid === son UID Firebase. On interroge
      // donc par chauffeurUid (et non par le nom) pour que requete et regle
      // soient alignees (sinon Firebase refuse la requete entiere).
      const monUid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
      if(monUid) {
        wrap(window.fbDB.ref('courses').orderByChild('chauffeurUid').equalTo(monUid), 'miennes', 'mes courses');
      } else {
        wrap(window.fbDB.ref('courses').orderByChild('chauffeur').equalTo(monNom), 'miennes', 'mes courses');
      }
      // Les offres à prendre ne sont écoutées que si le chauffeur est EN SERVICE
      // (sinon il ne les reçoit pas — inutile de télécharger ces données).
      const enService = (typeof _driverOnService === 'undefined') ? true : _driverOnService;
      if(enService) {
        wrap(window.fbDB.ref('courses').orderByChild('statut').equalTo('offre_ouverte'), 'offres', 'offres ouvertes');
        // Un chauffeur prioritaire reçoit aussi les offres qui lui sont réservées
        const moiCh = (D.chauffeurs||[]).find(x => (x.prenom+(x.nom?' '+x.nom:'')) === monNom);
        if(moiCh && moiCh.prioritaire === true) {
          wrap(window.fbDB.ref('courses').orderByChild('statut').equalTo('offre_prioritaire'), 'offresPrio', 'offres prioritaires');
        }
      }
    } else {
      // Dispatch / Admin : les 150 dernières courses (par clé = chronologique).
      // 150 couvre largement l'activité récente ; l'historique complet reste
      // accessible à la demande. Moins de données écoutées = moins de transfert.
      wrap(window.fbDB.ref('courses').orderByKey().limitToLast(150), 'recentes', 'courses récentes');
    }

    window._listenerActif = true;
    console.log('🔊 Écoute temps réel filtrée active ('+role+')');
  } catch(e) {
    console.warn('Impossible de démarrer l\'écoute — secours actif:', e);
    stopCoursesListener(); window._listenerActif = false;
  }
}

// Recombine les différentes sources filtrées (buckets) en une seule liste sans
// doublon, met à jour le cache, et déclenche la logique métier existante.
function _recomputeFilteredCourses() {
  const vus = new Map();
  Object.values(_listenerBuckets || {}).forEach(arr => {
    (arr||[]).forEach(c => { if(c && c._id) vus.set(c._id, c); });
  });
  let courses = Array.from(vus.values());
  // Actions faites hors connexion pas encore envoyées : elles restent visibles.
  try { courses = fileAppliquer('courses', courses); } catch(e){}
  try { _fbCache.set('courses', { t: Date.now(), data: courses.map(o=>({...o})) }); } catch(e){}
  handleCoursesSnapshot(courses);
}

function stopCoursesListener() {
  // Ancien listener unique (compat)
  try { if(_coursesListenerRef && _coursesListenerCb) _coursesListenerRef.off('value', _coursesListenerCb); } catch(e){}
  _coursesListenerRef = null; _coursesListenerCb = null;
  // Nouveaux listeners filtrés (un par source)
  try { (_coursesListenerRefs||[]).forEach(({query, cb}) => { try { query.off('value', cb); } catch(e){} }); } catch(e){}
  _coursesListenerRefs = [];
  _listenerBuckets = {};
  window._listenerActif = false;
}

// ── ÉCOUTE TEMPS RÉEL DES POINTAGES ──────────────────────────────────────
// Quand l'admin/dispatch modifie ou supprime un pointage, l'écran du chauffeur
// doit se mettre à jour tout seul. Sans ça, le chauffeur garde l'ancien état
// affiché jusqu'à ce qu'il recharge l'app. On écoute donc le nœud pointages et
// on rafraîchit « Ma journée » à chaque changement.
let _pointagesListenerRef = null;
let _pointagesListenerCb = null;

function startPointagesListener() {
  if(_pointagesListenerRef) return;
  if(!window.fbDB) { if((window._ptBootTries=(window._ptBootTries||0)+1) < 20) setTimeout(startPointagesListener, 500); return; }
  if(!SESSION) return;
  if(SESSION.role === 'client') return; // les clients n'utilisent pas les pointages (lecture réservée)
  try {
    // Un chauffeur (non gérant) n'écoute que SES pointages (avant : ceux de tous
    // les chauffeurs, un nœud qui grossit chaque jour). Index chauffeurId déjà présent.
    _pointagesListenerRef = (SESSION.role === 'chauffeur' && !SESSION.gerant && SESSION.chauffeurId)
      ? window.fbDB.ref('pointages').orderByChild('chauffeurId').equalTo(SESSION.chauffeurId)
      : window.fbDB.ref('pointages');
    _pointagesListenerCb = _pointagesListenerRef.on('value', (snap) => {
      const val = fbNeutre(snap.val());
      const arr = val ? Object.entries(val).map(([k,v]) => ({_id:k, ...v})) : [];
      // Rafraîchir le cache pour que fbGet('pointages') renvoie le frais.
      try { _fbCache.set('pointages', { t: Date.now(), data: arr.map(o=>({...o})) }); } catch(e){}
      // Mettre à jour l'affichage concerné selon le rôle.
      if(SESSION.role === 'chauffeur') {
        if(typeof renderMaJournee === 'function') { try { renderMaJournee(); } catch(e){} }
      } else if(SESSION.role === 'admin' || SESSION.role === 'dispatch') {
        if(typeof renderPointage === 'function') { try { renderPointage(); } catch(e){} }
      }
    }, (err) => { console.warn('Écoute pointages interrompue:', err); stopPointagesListener(); });
    console.log('🔊 Écoute temps réel des pointages active');
  } catch(e) { console.warn('startPointagesListener:', e); _pointagesListenerRef = null; }
}

function stopPointagesListener() {
  try { if(_pointagesListenerRef && _pointagesListenerCb) _pointagesListenerRef.off('value', _pointagesListenerCb); } catch(e){}
  _pointagesListenerRef = null; _pointagesListenerCb = null;
}

// Filet de secours : si l'écoute temps réel des pointages n'a pas pu démarrer
// (SDK Realtime indisponible), on rafraîchit quand même « Ma journée » toutes
// les 20 s pour le chauffeur, afin qu'une suppression/modification admin finisse
// par apparaître. Léger : une seule lecture, uniquement côté chauffeur.
let _maJourneeFallbackTimer = null;
function startMaJourneeFallback() {
  if(_maJourneeFallbackTimer) return;
  _maJourneeFallbackTimer = setInterval(() => {
    if(!SESSION || SESSION.role !== 'chauffeur') return;
    if(_pointagesListenerRef) return; // l'écoute temps réel fait déjà le travail
    if(typeof renderMaJournee === 'function') { try { renderMaJournee(); } catch(e){} }
  }, 20000);
}
function stopMaJourneeFallback() {
  if(_maJourneeFallbackTimer) { clearInterval(_maJourneeFallbackTimer); _maJourneeFallbackTimer = null; }
}

// ── ÉCOUTE TEMPS RÉEL DES FICHES CHAUFFEURS ──────────────────────────────
// Permet aux changements faits par l'admin (permission pointeuse, statut,
// options…) d'atteindre le chauffeur SANS reconnexion. On garde D.chauffeurs à
// jour, on synchronise SESSION.pointeuse, et on rafraîchit la vue concernée.
let _chauffeursListenerRef = null;
let _chauffeursListenerCb = null;

// ── ÉCOUTE TEMPS RÉEL DES MESSAGES ───────────────────────────────────────
// Sans elle, un message n'apparaissait qu'au bout du cycle de sondage (2 min).
// Avec elle, le message arrive instantanément : badge mis à jour, liste des
// conversations retriée, et fil ouvert rafraîchi — comme une vraie messagerie.
let _messagesListenerRef = null, _messagesListenerCb = null;
function startMessagesListener() {
  if(_messagesListenerRef) return;
  if(!window.fbDB) { if((window._msgBootTries=(window._msgBootTries||0)+1) < 20) setTimeout(startMessagesListener, 500); return; }
  if(!SESSION) return;
  try {
    // CHAUFFEUR : seulement ses 2 fils (support_drv_<id> et drv_<id>) au lieu
    // de TOUS les messages de tout le monde (coût et confidentialité).
    const _drvMsgId = (SESSION.role === 'chauffeur') ? SESSION.chauffeurId : null;
    // CLIENT : seulement ses fils (support + chauffeurs de ses courses en cours).
    const _cliFils = (SESSION.role === 'client') ? msgFilsClient() : null;
    const _drvFils = _drvMsgId ? msgFilsChauffeur() : null;   // c48 : + un fil par transfert accepté
    window._msgFilsCle = (_drvFils || _cliFils) ? (_drvFils || _cliFils).join('|') : null;
    let _arrDepuisSnap;
    if(_drvMsgId || _cliFils) {
      const fils = _drvFils || _cliFils;
      const seaux = {};
      window._msgFilsRefs = [];
      let _cbCommun = null;
      fils.forEach(function(cv){
        const q = window.fbDB.ref('messages').orderByChild('conv').equalTo(cv);
        const cb = q.on('value', function(snap){
          const val = fbNeutre(snap.val());
          seaux[cv] = val ? Object.entries(val).map(([k,v]) => ({_id:k, ...v})) : [];
          if(Object.keys(seaux).length < fils.length) return;      // attendre les 2 fils
          if(_cbCommun) _cbCommun({ val: function(){ return null; }, _arr: [].concat.apply([], Object.values(seaux)) });
        }, function(err){
          // c48 : un fil de transfert refusé (course réattribuée, archivée) est simplement vide ; le reste continue.
          if(String(cv).indexOf('crs_') === 0) { seaux[cv] = []; if(Object.keys(seaux).length >= fils.length && _cbCommun) _cbCommun({ val: function(){ return null; }, _arr: [].concat.apply([], Object.values(seaux)) }); return; }
          console.warn('Écoute messages interrompue:', err); stopMessagesListener();
        });
        window._msgFilsRefs.push({ q: q, cb: cb });
      });
      _messagesListenerRef = window._msgFilsRefs[0].q;
      _arrDepuisSnap = function(fn){
        _cbCommun = fn;
        if(Object.keys(seaux).length >= fils.length) fn({ _arr: [].concat.apply([], Object.values(seaux)) });
      };
    }
    const _traiterMessages = (snap) => {
      const val = snap._arr ? null : fbNeutre(snap.val());
      const arr = snap._arr ? snap._arr.slice() : (val ? Object.entries(val).map(([k,v]) => ({_id:k, ...v})) : []);
      // Trier par date pour que "dernier message" soit fiable partout.
      arr.sort((a,b) => new Date(a.at||0) - new Date(b.at||0));
      const avant = (D.messages||[]).filter(msgNonLuPourMoi).length;   // c48
      D.messages = arr;
      try { _fbCache.set('messages', { t: Date.now(), data: arr.map(o=>({...o})) }); } catch(e){}

      // Badge global (menu Messagerie)
      const nonLus = arr.filter(msgNonLuPourMoi).length;   // c48
      const nb = document.getElementById('nb-msg');
      if(nb) { nb.textContent = nonLus || '0'; nb.style.display = nonLus ? '' : 'none'; }

      // Badge côté portail client/partenaire
      const badgeCp = document.getElementById('cp-msg-badge');
      if(badgeCp) { badgeCp.textContent = nonLus; badgeCp.style.display = nonLus > 0 ? 'inline' : 'none'; }

      // Rafraîchir la liste des conversations et le fil ouvert
      try { if(typeof renderConvList === 'function') renderConvList(); } catch(e){}
      try { if(currentConv && typeof loadMessages === 'function') loadMessages(currentConv); } catch(e){}

      // Signal discret à la réception d'un nouveau message (pas au chargement
      // initial, et jamais pour ses propres messages).
      if(window._msgListenerPret && nonLus > avant) {
        // Retrouver le tout dernier message non lu reçu, pour nommer l'expéditeur.
        let dernier = null;
        for(let i = arr.length - 1; i >= 0; i--) {
          const mm = arr[i];
          if(msgNonLuPourMoi(mm)) { dernier = mm; break; }   // c48
        }
        const nomExp = (dernier && (dernier.fromName || '')) || 'Nouveau message';
        const apercu = dernier && dernier.text ? (dernier.text.length > 60 ? dernier.text.slice(0,57)+'…' : dernier.text) : '';
        try { if(typeof showToast === 'function') showToast('💬 ' + nomExp + (apercu ? ' : ' + apercu : '')); } catch(e){}
        try { if(navigator.vibrate) navigator.vibrate([120,60,120]); } catch(e){}
        // Petit son de notification (léger, ignoré si le navigateur le bloque).
        try {
          const ctx = window._notifAudioCtx || (window._notifAudioCtx = new (window.AudioContext||window.webkitAudioContext)());
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = 880; g.gain.value = 0.05;
          o.start(); o.stop(ctx.currentTime + 0.15);
        } catch(e){}
      }
      window._msgListenerPret = true;
    };
    if(_drvMsgId || _cliFils) {
      _arrDepuisSnap(_traiterMessages);
      console.log('🔊 Écoute de mes conversations active');
      return;
    }
    _messagesListenerRef = window.fbDB.ref('messages');
    _messagesListenerCb = _messagesListenerRef.on('value', _traiterMessages, (err) => { console.warn('Écoute messages interrompue:', err); stopMessagesListener(); });
    console.log('🔊 Écoute temps réel des messages active');
  } catch(e) { console.warn('startMessagesListener:', e); _messagesListenerRef = null; }
}

function stopMessagesListener() {
  try { if(_messagesListenerRef && _messagesListenerCb) _messagesListenerRef.off('value', _messagesListenerCb); } catch(e){}
  try { (window._msgFilsRefs||[]).forEach(function(r){ try { r.q.off('value', r.cb); } catch(e){} }); } catch(e){}
  window._msgFilsRefs = [];
  _messagesListenerRef = null; _messagesListenerCb = null; window._msgListenerPret = false;
}

function startChauffeursListener() {
  if(_chauffeursListenerRef) return;
  if(!window.fbDB) { if((window._chBootTries=(window._chBootTries||0)+1) < 20) setTimeout(startChauffeursListener, 500); return; }
  if(!SESSION) return;
  // CHAUFFEUR : avant, chaque chauffeur recevait en direct TOUTES les positions
  // de TOUS les chauffeurs (volume ∝ nombre de chauffeurs²). Il n'écoute plus
  // que sa propre fiche ; un gérant écoute en plus son équipe (soc_nom).
  if(SESSION.role === 'chauffeur' && SESSION.chauffeurId) {
    try {
      const id = SESSION.chauffeurId;
      const surMoi = function(me) {
        if(!me) return;
        const l = (D.chauffeurs||[]).filter(function(c){ return c._id !== id; }); l.push(me); D.chauffeurs = l;
        SESSION.pointeuse = (me.pointeuse === true);
        try { chDroitsSync(me); } catch(e){}
        if(typeof renderMesCourses === 'function') { try { renderMesCourses(); } catch(e){} }
        if(typeof renderMaJournee === 'function') { try { renderMaJournee(); } catch(e){} }
      };
      _chauffeursListenerRef = window.fbDB.ref('chauffeurs/' + id);
      _chauffeursListenerCb = _chauffeursListenerRef.on('value', (snap) => {
        const v = fbNeutre(snap.val());
        if(v && typeof v === 'object') surMoi(Object.assign({ _id:id }, v));
      }, (err) => { console.warn('Écoute de ma fiche interrompue:', err); stopChauffeursListener(); });
      const soc = (window._gOpts && window._gOpts.soc) || SESSION.socNom || '';
      if(SESSION.gerant && soc) {
        const q = window.fbDB.ref('chauffeurs').orderByChild('soc_nom').equalTo(soc);
        const cbEq = q.on('value', (snap) => {
          const val = fbNeutre(snap.val());
          const equipe = val ? Object.entries(val).map(([k,v]) => ({_id:k, ...v})) : [];
          const ids = new Set(equipe.map(function(c){ return c._id; }));
          D.chauffeurs = (D.chauffeurs||[]).filter(function(c){ return !ids.has(c._id); }).concat(equipe);
        }, (err) => { console.warn('Écoute équipe interrompue:', err); });
        window._chEquipeEcoute = { q: q, cb: cbEq };
      }
      console.log('🔊 Écoute de ma fiche chauffeur active' + (SESSION.gerant ? ' (+ équipe)' : ''));
    } catch(e) { console.warn('startChauffeursListener (chauffeur):', e); _chauffeursListenerRef = null; }
    return;
  }
  try {
    _chauffeursListenerRef = window.fbDB.ref('chauffeurs');
    _chauffeursListenerCb = _chauffeursListenerRef.on('value', (snap) => {
      const val = fbNeutre(snap.val());
      const arr = val ? Object.entries(val).map(([k,v]) => ({_id:k, ...v})) : [];
      D.chauffeurs = arr;
      try { _fbCache.set('chauffeurs', { t: Date.now(), data: arr.map(o=>({...o})) }); } catch(e){}
      if(SESSION.role === 'chauffeur') {
        // Synchroniser la permission pointeuse en direct
        const me = arr.find(x => x._id === SESSION.chauffeurId)
                || arr.find(x => (x.prenom+(x.nom?' '+x.nom:'')) === SESSION.name);
        if(me) SESSION.pointeuse = (me.pointeuse === true);
        if(me) { try { chDroitsSync(me); } catch(e){} }
        if(typeof renderMesCourses === 'function') { try { renderMesCourses(); } catch(e){} }
        if(typeof renderMaJournee === 'function') { try { renderMaJournee(); } catch(e){} }
      }
    }, (err) => { console.warn('Écoute chauffeurs interrompue:', err); stopChauffeursListener(); });
    console.log('🔊 Écoute temps réel des chauffeurs active');
  } catch(e) { console.warn('startChauffeursListener:', e); _chauffeursListenerRef = null; }
}

function stopChauffeursListener() {
  try { if(_chauffeursListenerRef && _chauffeursListenerCb) _chauffeursListenerRef.off('value', _chauffeursListenerCb); } catch(e){}
  try { if(window._chEquipeEcoute) window._chEquipeEcoute.q.off('value', window._chEquipeEcoute.cb); } catch(e){}
  window._chEquipeEcoute = null;
  _chauffeursListenerRef = null; _chauffeursListenerCb = null;
}

// Traite un instantané frais de la collection courses en réutilisant la
// logique déjà écrite dans l'app (aucune règle métier dupliquée ici).
// ═══════════════════════════════════════════════════════════════════════════
//  ✏️ MODIFICATION D'UN TRANSFERT → APP DU CHAUFFEUR À JOUR TOUT DE SUITE
//  Quand le dispatch modifie un transfert attribué (heure, adresse, vol,
//  passagers, véhicule), l'annule ou le retire au chauffeur, l'app du
//  chauffeur se met à jour aussitôt (écoute temps réel) et le prévient :
//  son + bandeau « ✏️ Transfert modifié : Heure 10:30 → 11:00 », et le
//  transfert est surligné pendant 15 min.
// ═══════════════════════════════════════════════════════════════════════════
const MC_CHAMPS = { datetime: 'Heure', depart: 'Départ', arrivee: 'Arrivée', vol: 'Vol / train', pax: 'Passagers', vehicule: 'Véhicule' };
function mcEtat(c) {
  // Calculé sur une COPIE « réparée » des passagers : l'affichage répare les
  // anciennes saisies (nom rangé dans « réf. client ») directement dans les
  // données en mémoire ; comparer tantôt la version réparée, tantôt la version
  // brute reçue de Firebase déclenchait de faux « ✏️ Transfert modifié ».
  let L = c.passagers;
  if (L && !Array.isArray(L) && typeof L === 'object') L = Object.keys(L).sort(function(a, b){ return a - b; }).map(function(k){ return L[k]; });
  const copie = Object.assign({}, c, { passagers: Array.isArray(L) ? L.map(function(p){ return p && typeof p === 'object' ? Object.assign({}, p) : p; }) : L });
  try { healCoursePax(copie); } catch (e) {}
  const liste = Array.isArray(copie.passagers) ? copie.passagers.filter(function(p){ return p && typeof p === 'object'; }).map(function(p){ return ((p.prenom || '') + ' ' + (p.nom || '')).trim(); }).filter(Boolean) : [];
  const noms = liste.length ? liste.join(', ') : (c.passager || '');
  const cle = liste.map(function(n){ return n.toLowerCase().replace(/\s+/g, ' '); }).sort().join('|');
  return { datetime: c.datetime || '', depart: c.depart || c.lieu || '', arrivee: c.arrivee || '', vol: c.vol || '', pax: noms + (c.pax ? ' (' + c.pax + ')' : ''), paxCle: cle + '#' + (c.pax || ''), paxNb: c.pax || '', vehicule: c.vehicule || '', statut: c.statut || '', nom: (function(){ try { return nomPassagerChauffeur(copie); } catch(e) { return c.client || ''; } })() };
}
function mcPaxIncomplet(a, e) { return !!(a && e && a.paxCle && e.paxCle && !e.paxCle.split('#')[0] && a.paxCle.split('#')[0] && a.paxNb === e.paxNb); }
function mcModifsMemoriser(mine) {
  const avant = window._mcEtats || {};
  window._mcEtats = {};
  mine.forEach(function(c){
    const e = mcEtat(c), a = avant[c._id];
    if (mcPaxIncomplet(a, e)) { e.pax = a.pax; e.paxCle = a.paxCle; }   // on garde les noms connus
    window._mcEtats[c._id] = e;
  });
}
function mcFmt(k, v) {
  if (k === 'datetime' && v) { const d = new Date(v); if (!isNaN(d)) return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + String(v).slice(11, 16); }
  return v || '—';
}
function mcModifsDetecter(toutes, mine) {
  const avant = window._mcEtats || {}, out = [];
  const parId = {}; toutes.forEach(function(c){ parId[c._id] = c; });
  mine.forEach(function(c){
    const a = avant[c._id]; if (!a) return;
    const e = mcEtat(c), diffs = [];
    Object.keys(MC_CHAMPS).forEach(function(k){
      if (k === 'pax') {
        // Passagers : seulement si la liste ou le nombre change vraiment (pas l'ordre).
        if (a.paxCle === undefined ? a.pax === e.pax : a.paxCle === e.paxCle) return;
        // Noms momentanément absents mais même nombre : données incomplètes, pas une modification.
        if (mcPaxIncomplet(a, e)) return;
      } else if (a[k] === e[k]) return;
      diffs.push(MC_CHAMPS[k] + ' : ' + mcFmt(k, a[k]) + ' → ' + mcFmt(k, e[k]));
    });
    if (diffs.length) out.push({ id: c._id, nom: e.nom, diffs: diffs });
  });
  Object.keys(avant).forEach(function(id){
    if (mine.some(function(c){ return c._id === id; })) return;
    const c = parId[id];
    if (c && ['terminee', 'noshow', 'payee', 'facturee', 'depose'].indexOf(c.statut) >= 0) return;   // terminé par le chauffeur
    if (c && c.statut === 'annulee') out.push({ id: id, nom: avant[id].nom, annule: true, diffs: ['❌ Transfert annulé'] });
    else out.push({ id: id, nom: avant[id].nom, retire: true, diffs: ['Transfert retiré de votre planning'] });
  });
  mcModifsMemoriser(mine);
  return out;
}
function mcModifsAlerter(modifs) {
  window._mcModif = window._mcModif || {};
  modifs.forEach(function(m){ if (!m.retire && !m.annule) window._mcModif[m.id] = { t: Date.now(), txt: m.diffs.join(' · ') }; });
  try { playNewCourseAlert(); } catch(e){}
  const m = modifs[0];
  const titre = m.annule ? '❌ Transfert annulé' : (m.retire ? '↩️ Transfert retiré' : '✏️ Transfert modifié');
  const txt = (m.nom ? m.nom + ' — ' : '') + m.diffs.join(' · ') + (modifs.length > 1 ? ' (+' + (modifs.length - 1) + ' autre' + (modifs.length > 2 ? 's' : '') + ')' : '');
  try { showLocalNotification(titre, txt); } catch(e){}
  let b = document.getElementById('mc-modif-banniere');
  if (!b) {
    b = document.createElement('div'); b.id = 'mc-modif-banniere';
    b.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147482500;background:' + (m.annule || m.retire ? '#991b1b' : '#b45309') + ';color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:600 14px Inter,sans-serif;line-height:1.35;cursor:pointer';
    document.body.appendChild(b);
  }
  b.style.background = (m.annule || m.retire) ? '#991b1b' : '#b45309';
  b.innerHTML = '<div style="font-weight:800;font-size:15px;margin-bottom:3px">' + titre + '</div><div>' + E(txt) + '</div><div style="font-size:11px;opacity:.85;margin-top:4px">Toucher pour fermer</div>';
  b.onclick = function(){ b.remove(); if (!m.annule && !m.retire) { try { openCourseFull(m.id); } catch(e){} } };
  clearTimeout(window._mcModifTimer); window._mcModifTimer = setTimeout(function(){ const x = document.getElementById('mc-modif-banniere'); if (x) x.remove(); }, 15000);
}
// Transfert modifié : bandeau « ✏️ MODIFIÉ » sur sa carte pendant 15 min.
function mcSurlignerModifs() {
  return; // 13/12/2026 : bandeau jaune retiré de la carte du chauffeur (demande Mustafa)
  const M = window._mcModif || {};
  Object.keys(M).forEach(function(id){
    if (Date.now() - M[id].t > 15 * 60000) { delete M[id]; return; }
    const el = document.querySelector('[onclick="openCourseFull(\'' + id + '\')"]');
    if (!el || (el.previousElementSibling && el.previousElementSibling.classList.contains('mc-modif-tag'))) return;
    el.insertAdjacentHTML('beforebegin', '<div class="mc-modif-tag" style="background:#fef3c7;color:#92400e;padding:7px 14px;font:700 12px Inter,sans-serif;border-bottom:1px solid #fcd34d">✏️ MODIFIÉ PAR LE DISPATCH — ' + E(M[id].txt) + '</div>');
  });
}
// Page plein écran ouverte sur un transfert modifié : rafraîchie sur place.
function mcRafraichirPageCourse(modifs) {
  const id = window._courseFullOpenId; if (!id) return;
  const m = (modifs || []).find(function(x){ return x.id === id; }); if (!m) return;
  if (m.annule || m.retire) { window._courseFullOpenId = null; const o = document.getElementById('coursefull-overlay'); if (o) o.remove(); return; }
  try { openCourseFull(id); } catch(e){}
}
async function handleCoursesSnapshot(courses) {
  try { co2PlanifierCompletion(); } catch(e){}
  try {
    if(!SESSION) return;

    // ── CHAUFFEUR : proposition urgente + détection de nouveaux transferts ──
    if(SESSION.role === 'chauffeur') {
      if(!SESSION.chauffeurId) {
        const meCh = (D.chauffeurs||[]).find(x => (x.prenom + (x.nom?' '+x.nom:'')) === SESSION.name);
        if(meCh) SESSION.chauffeurId = meCh._id;
      }
      // Une offre urgente m'est-elle proposée à l'instant ?
      const monOffre = courses.find(c =>
        c.statut === 'offre_en_cours' &&
        (c.offerChauffeurId === SESSION.chauffeurId ||
         getChauffeurByName(SESSION.name)?._id === c.offerChauffeurId)
      );
      if(monOffre) showOfferModal(monOffre);

      // Nouveaux transferts qui me sont assignés
      const myCourses = courses.filter(c =>
        courseEstAuChauffeur(c) &&
        !['terminee','annulee','noshow','payee'].includes(c.statut)
      );
      const currentIds = new Set(myCourses.map(c => c._id));
      // ★ TOUJOURS la version la plus récente : avant, la liste du chauffeur
      // n'était mise à jour qu'à l'arrivée d'un NOUVEAU transfert — une
      // modification faite par le dispatch (heure, adresse, passagers,
      // annulation) n'apparaissait pas sur son téléphone.
      // Les anciens transferts attribués au NOM seulement (sans chauffeurUid) ne
      // passent pas par l'écoute par UID : on garde ceux chargés au démarrage.
      const _idsEcoute = new Set(courses.map(c => c._id));
      const _anciennes = (D.courses||[]).filter(c => c && c._id && !_idsEcoute.has(c._id) && !c.chauffeurUid && courseEstAuChauffeur(c));
      D.courses = courses.concat(_anciennes).sort((a,b)=> new Date(b.datetime||0) - new Date(a.datetime||0));
      const _sigMc = (function(){ try { return JSON.stringify(courses.map(function(c){ return [c._id, c.statut, c.updatedAt || '', c.datetime || '', c.depart || c.lieu || '', c.arrivee || '', c.vol || '', c.chauffeur || '', JSON.stringify(c.passagers || c.passager || ''), c.pax || '', c.vehicule || '', c.notes || '']; }).sort(function(a, b){ return a[0] < b[0] ? -1 : 1; })); } catch(e) { return String(Math.random()); } })();
      const _mcChange = _sigMc !== window._mcDerniereSig; window._mcDerniereSig = _sigMc;
      if(window._lastDriverCourseIds == null) {
        window._lastDriverCourseIds = currentIds;
        try { mcModifsMemoriser(myCourses); } catch(e){}
        if(typeof renderMesCourses === 'function') renderMesCourses();
      } else {
        const nouvelles = myCourses.filter(c => !window._lastDriverCourseIds.has(c._id));
        let _modifs = [];
        try { _modifs = mcModifsDetecter(courses, myCourses); } catch(e){}
        if(_modifs.length) { try { mcModifsAlerter(_modifs); } catch(e){} }
        if(nouvelles.length === 0 && _mcChange) {
          if(typeof renderMesCourses === 'function') renderMesCourses();
          try { mcRafraichirPageCourse(_modifs); } catch(e){}
        }
        if(nouvelles.length > 0) {
          try { playNewCourseAlert(); } catch(e){}
          try {
            showLocalNotification(
              nouvelles.length>1 ? `🚗 ${nouvelles.length} nouveaux transferts !` : '🚗 Vous avez un nouveau transfert !',
              `${E(nomPassagerChauffeur(nouvelles[0]))} • ${dtAlerte(nouvelles[0].datetime)} • ${E(nouvelles[0].depart||nouvelles[0].lieu||'')} → ${E(nouvelles[0].arrivee||nouvelles[0].duree||'')}`
            );
          } catch(e){}
          try { showNewCourseToast(nouvelles[0], nouvelles.length); } catch(e){}
          if(typeof renderMesCourses === 'function') renderMesCourses();
        }
        window._lastDriverCourseIds = currentIds;
      }
    }

    // ── DISPATCH / ADMIN : rafraîchir la vue + filets de secours ──
    // (offres expirées → passage au chauffeur suivant / retour dispatch, et
    //  auto-dispatch des demandes client sans réponse). Ces fonctions sont
    //  idempotentes et déjà protégées contre les doublons.
    if(SESSION.role === 'dispatch' || SESSION.role === 'admin') {
      // NE PAS ecraser : le listener n'ecoute que les 150 dernieres courses.
      // On FUSIONNE avec l'ensemble deja charge (524) pour ne pas faire
      // disparaitre les courses hors de cette fenetre. Les versions du listener
      // (plus fraiches) remplacent celles de meme _id ; les autres sont gardees.
      const parId = new Map();
      (D.courses||[]).forEach(c => { if(c && c._id) parId.set(c._id, c); });
      (courses||[]).forEach(c => { if(c && c._id) parId.set(c._id, c); });
      D.courses = Array.from(parId.values()).sort((a,b)=> new Date(b.datetime||0) - new Date(a.datetime||0));
      // Les transferts gérant arrivés par l'écoute ne doivent pas réapparaître
      // dans le Dispatch / Planning ni dans le CA.
      try { _splitGerantCourses(); } catch(e){}
      try { await checkExpiredOffers(courses); } catch(e){}
      try { await checkAutoDispatchFallback(courses); } catch(e){}
      // Rafraichir la vue reellement affichee (agenda OU tableau).
      try {
        const ag = document.getElementById('dv-planning-agenda');
        if(ag && getComputedStyle(ag).display !== 'none') { if(typeof renderAgenda==='function') renderAgenda(); }
        else { if(typeof renderDispatch==='function') renderDispatch(); }
      } catch(e){}
      try { if(typeof renderPlanning === 'function') renderPlanning(); } catch(e){}
    }
  } catch(e) {
    console.warn('handleCoursesSnapshot:', e);
  }
}

// ── ARCHIVAGE AUTOMATIQUE DES VIEILLES COURSES ──────────────────────────────
// Pour que le nœud /courses reste petit (et donc l'écoute temps réel peu
// coûteuse), on déplace les courses TERMINÉES/ANNULÉES de plus de N jours vers
// /courses_archive, puis on les retire de /courses. L'historique reste
// consultable (rien n'est perdu), mais l'app quotidienne ne charge plus que les
// courses récentes. Ne tourne que pour l'admin, une fois par session, en tâche
// de fond, avec des garde-fous anti-catastrophe.
// Charge /courses_archive UNE fois par session (tâche de fond) et le met en
// cache pour les vues historique/revenus. Ne bloque jamais l'affichage : au
// premier appel les vues montrent les courses vives, puis se rafraîchissent
// quand l'archive arrive.
let _archiveLoading = false;
window._archiveCache = window._archiveCache || null;
function ensureArchiveLoaded() {
  // courses_archive est réservé à admin/dispatch (règles RTDB). Pour un
  // client/partenaire, on ne tente pas la lecture (évite un 401) et on
  // considère l'archive comme vide.
  if(!(SESSION && ['admin','dispatch','chauffeur'].includes(SESSION.role))) { window._archiveCache = []; return; }
  if(window._archiveCache !== null) return;   // déjà chargé
  if(_archiveLoading) return;
  _archiveLoading = true;
  (async () => {
    try {
      const rows = await fbGet('courses_archive');
      window._archiveCache = Array.isArray(rows) ? rows : [];
    } catch(e) {
      window._archiveCache = [];
    }
    _archiveLoading = false;
    // Rafraîchir la vue courante maintenant que l'archive est disponible
    try { if(SESSION && SESSION.role === 'chauffeur' && typeof renderRevenus === 'function') renderRevenus(); } catch(e){}
    try { if(typeof renderHistorique === 'function') renderHistorique(); } catch(e){}
    try { if(typeof renderRapports === 'function') renderRapports(); } catch(e){}
    try { if(typeof renderHistMC === 'function') renderHistMC(); } catch(e){}
  })();
}

async function autoArchiveOldCourses() {
  try {
    if(!SESSION || SESSION.role !== 'admin') return;      // admin seulement
    if(window._autoArchiveDone) return;                    // une fois par session
    if(navigator.onLine === false) return;                 // c70 : jamais hors connexion (on réessaiera au prochain chargement)
    window._autoArchiveDone = true;

    const JOURS = 30;                                      // seuil d'ancienneté
    const MAX_PAR_PASSAGE = 200;                           // ne pas tout faire d'un coup
    const seuil = Date.now() - JOURS*24*3600*1000;

    const all = await fbGet('courses');
    if(!Array.isArray(all) || all.length === 0) return;

    // GARDE-FOU : si la lecture semble anormalement courte, on ne touche à rien
    // (évite un archivage massif sur une réponse partielle/corrompue).
    if(all.length < 5) return;

    const finies = ['terminee','annulee','noshow','payee'];
    const aArchiver = all.filter(c => {
      if(!c || !c._id) return false;
      if(!finies.includes(c.statut)) return false;         // seulement les courses closes
      // date de référence : datetime de la course, sinon createdAt
      const ref = Date.parse(c.datetime || c.createdAt || '') || 0;
      if(!ref) return false;                               // pas de date fiable → on garde
      return ref < seuil;
    }).slice(0, MAX_PAR_PASSAGE);

    if(aArchiver.length === 0) return;

    let ok = 0;
    for(const c of aArchiver) {
      try {
        // 1) copier dans l'archive (avec la clé d'origine)
        const _okArch = await fbUpdate('courses_archive', c._id, { ...c, _archiveLe: new Date().toISOString() });
        // c70 : fbUpdate renvoie false, sans lever d'erreur, quand le serveur refuse ou que le réseau manque.
        // La course ne quitte la liste vivante que si sa copie dans l'archive a bien été écrite.
        if(_okArch !== true) continue;
        // 2) retirer du nœud vif
        if(await fbDelete('courses', c._id)) ok++;
      } catch(e) { /* on continue : best-effort */ }
    }
    if(ok > 0) {
      console.log(`🗄️ Archivage auto : ${ok} course(s) de plus de ${JOURS} j déplacées vers /courses_archive`);
      try { addLog(`Archivage automatique : ${ok} courses anciennes déplacées`); } catch(e){}
    }
  } catch(e) {
    console.warn('autoArchiveOldCourses:', e);
  }
}

async function fbGet(path) {
  const hit = _fbCache.get(path);
  if (hit && (Date.now() - hit.t) < FB_CACHE_MS) {
    // On renvoie une copie pour éviter les modifications partagées
    return hit.data.map(o => ({...o}));
  }
  // Repli « dernière donnée connue » : mémoire (même périmée) sinon localStorage.
  const stale = function(){
    if(hit && hit.data) return hit.data;
    const ls = _lsCacheGet(path);
    if(ls){ _fbCache.set(path, {t:0, data:ls}); return ls; }
    return null;
  };
  // Audit sécurité M1 : chauffeur simple → lecture ciblée (voir fbCoursesPourMoi).
  if(!window._lectureComplete && (path === 'courses' || path === 'courses_archive' || path === 'pointages' || path === 'chauffeurs') && (_chauffeurSimple() || _estGerant())) {
    let cible = null;
    try {
      if(path === 'chauffeurs') cible = await fbChauffeursPourMoi();
      else if(_estGerant()) cible = await (path === 'courses' ? fbCoursesGerant() : (path === 'pointages' ? fbPointagesGerant() : fbArchiveGerant()));
      else cible = await (path === 'courses' ? fbCoursesPourMoi() : (path === 'pointages' ? fbPointagesPourMoi() : fbArchivePourMoi()));
    } catch(e) { cible = null; }
    if(Array.isArray(cible)) {
      _setOffline(false);
      let arrC = cible;
      try { arrC = fileAppliquer(path, arrC); } catch(e){}
      _fbCache.set(path, {t: Date.now(), data: arrC});
      _lsCacheSet(path, arrC);
      return arrC.map(o => ({...o}));
    }
  }
  let r = null, netError = false;
  try {
    const token = await getAuthToken();
    r = await fetch(`${FB_URL}/${path}.json${authParam(token)}`);
  } catch(e) { netError = true; }

  // Erreur RÉSEAU (hors ligne) → on montre la dernière donnée connue, pas du vide.
  if (netError || !r) {
    _setOffline(true);
    const s = stale();
    return s ? s.map(o => ({...o})) : [];
  }
  if (!r.ok) {
    if(window._diagShow) window._diagShow('fbGet ÉCHEC ' + path + ' → HTTP ' + r.status);
    const s = stale();
    return s ? s.map(o => ({...o})) : [];
  }
  let data;
  try { data = await r.json(); }
  catch(e){ _setOffline(true); const s = stale(); return s ? s.map(o => ({...o})) : []; }
  if (data && data.error) {
    if(window._diagShow) window._diagShow('fbGet ERREUR ' + path + ' → ' + JSON.stringify(data.error).slice(0,150));
    const s = stale();
    return s ? s.map(o => ({...o})) : [];
  }
  _setOffline(false); // lecture réussie → on est bien en ligne
  if (!data) { const v0 = fileAppliquer(path, []); _fbCache.set(path, {t: Date.now(), data: v0}); _lsCacheSet(path, v0); return v0.map(o => ({...o})); }
  let arr = Object.entries(data).map(([k,v]) => ({_id:k,...v}));
  try { arr = fileAppliquer(path, arr); } catch(e){}
  _fbCache.set(path, {t: Date.now(), data: arr});
  _lsCacheSet(path, arr);
  return arr.map(o => ({...o}));
}

// ── Nom du client reconnu automatiquement (01/12/2026) ─────────────────────
// Un transfert saisi, importé (Excel) ou dupliqué avec un nom de client
// approchant (« Deloite », « Deloitte Univ »…) prend le nom exact de la fiche
// client (« DUEMEA »), pour que le client, ses partenaires et son espace
// sécurité le retrouvent. Un nom déjà connu tel quel n'est jamais modifié ;
// en cas de doute (plusieurs fiches possibles), rien n'est changé.
// Si un compte partenaire utilise la « société » de la fiche, c'est ce nom-là
// qui est retenu (sinon le partenaire ne verrait pas le transfert).
const _cliCanon = { socs: null, t: 0 };
async function clientCanonPrep() {
  if (!SESSION || SESSION.role === 'client' || SESSION.role === 'chauffeur') return;
  if (_cliCanon.socs && Date.now() - _cliCanon.t < 10 * 60 * 1000) return;
  try {
    const tok = await getAuthToken();
    const r = await Promise.race([fetch(`${FB_URL}/partner_societies.json${authParam(tok)}`), new Promise(function(_, ko){ setTimeout(function(){ ko(new Error('délai')); }, 3000); })]);
    const v = r && r.ok ? await r.json() : null;
    _cliCanon.socs = v && typeof v === 'object' ? Object.keys(v).map(function(k){ return v[k]; }).filter(function(x){ return typeof x === 'string'; }) : [];
  } catch (e) { _cliCanon.socs = _cliCanon.socs || []; }
  _cliCanon.t = Date.now();
}
function clientNomCanon(nom) {
  const brut = String(nom || '').trim();
  if (!brut || !SESSION || SESSION.role === 'client' || SESSION.role === 'chauffeur') return nom;
  const fiches = (D.clients || []).filter(function(c){ return c && (c.nom || c.societe); });
  if (!fiches.length) return nom;
  const N = function(t){ return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(); };
  const x = N(brut); if (!x) return nom;
  // Déjà connu : on garde, en corrigeant seulement majuscules / accents
  // (« Duemea » → « DUEMEA ») — la lecture par client est sensible à la casse.
  const socs = (_cliCanon.socs || []);
  const sp = socs.find(function(t){ return N(t) === x; }); if (sp) return sp;
  const fn = fiches.find(function(c){ return N(c.nom) === x; }); if (fn) return fn.nom;
  const fs = fiches.find(function(c){ return N(c.societe) === x; });
  // Société de la fiche saisie alors que le compte partenaire / sécurité
  // utilise le nom (« Deloitte University » → « DUEMEA ») : on prend le nom.
  if (fs) return (fs.nom && socs.some(function(t){ return N(t) === N(fs.nom); })) ? fs.nom : fs.societe;
  const lev = function(a, b){
    const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
    let p = []; for (let j = 0; j <= n; j++) p[j] = j;
    for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[n];
  };
  const proche = function(a, b){ if (!a || !b || Math.min(a.length, b.length) < 5) return false; return lev(a, b) <= (Math.max(a.length, b.length) >= 8 ? 2 : 1); };
  const unMot = x.indexOf(' ') < 0;
  const trouves = fiches.filter(function(c){
    const noms = [N(c.nom), N(c.societe)].filter(Boolean);
    if (noms.some(function(t){ return proche(x, t) || (x.length >= 8 && t.indexOf(x) === 0); })) return true;
    if (!unMot) return false;
    // Un seul mot : comparé au 1er mot du nom / de la société (« Deloite » ≈ « Deloitte University »).
    return x.length >= 6 && noms.some(function(t){ const w = t.split(' ')[0]; return w.length >= 6 && proche(x, w); });
  });
  if (trouves.length !== 1) return nom;
  const f = trouves[0], socsN = socs.map(N);
  if (f.societe && socsN.indexOf(N(f.societe)) >= 0 && socsN.indexOf(N(f.nom)) < 0) return f.societe;
  return f.nom || f.societe || nom;
}
window.clientNomCanon = clientNomCanon;
async function clientCanonAppliquer(data) {
  if (!data || typeof data !== 'object' || typeof data.client !== 'string' || !data.client.trim()) return data;
  try { await clientCanonPrep(); } catch (e) {}
  const c = clientNomCanon(data.client);
  if (c && c !== data.client) { console.log('[client] nom reconnu : « ' + data.client + ' » → « ' + c + ' »'); return Object.assign({}, data, { client: c }); }
  return data;
}
async function fbPush(path, data) {
  if(path === 'courses') data = await clientCanonAppliquer(data);
  // MULTI-SOCIÉTÉ : rattacher automatiquement les données cloisonnées à la
  // société de l'utilisateur courant (sauf si un orgId est déjà fourni).
  const orgPaths = ['courses','clients','chauffeurs','vehicules','tarifs','factures_chauffeurs'];
  if(orgPaths.includes(path) && data && typeof data === 'object' && !data.orgId) {
    data.orgId = (typeof currentOrgId === 'function') ? currentOrgId() : 'mobilea';
  }
  // Auteur de la saisie (16/12/2026, demande de Mustafa) : chaque nouveau transfert
  // garde le nom et le rôle de la personne qui l'a créé (y compris une copie ou
  // un import : l'auteur est celui qui crée la nouvelle fiche).
  if(path === 'courses' && data && typeof data === 'object') {
    try {
      if(typeof SESSION !== 'undefined' && SESSION && SESSION.name) {
        data.auteurNom = String(SESSION.name).slice(0, 80);
        data.auteurRole = String(SESSION.isPartenaire ? 'partenaire' : (SESSION.role || '')).slice(0, 30);
        data.auteurLe = new Date().toISOString();
      }
    } catch(e) {}
  }
  fbInvalidate(path);
  if(navigator.onLine === false) return fbPushHorsLigne(path, data);
  let r;
  try {
    const token = await getAuthToken();
    r = await fetch(`${FB_URL}/${path}.json${authParam(token)}`, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
    });
  } catch(e) { return fbPushHorsLigne(path, data); }   // coupure réseau
  const res = await r.json();
  return res.name;
}
// Création hors connexion : identifiant Firebase généré sur l'appareil (même
// format, même ordre chronologique), donnée visible tout de suite, envoyée au
// retour du réseau (PUT à ce même identifiant → jamais de doublon).
function fbPushHorsLigne(path, data) {
  const key = fbIdLocal();
  fileMettre('set', path, key, data);
  showToast('📴 Enregistré hors connexion — envoi automatique au retour du réseau', true);
  return key;
}

// ═══════════════════════════════════════════════════════════════════════════
//  📴 MODE HORS CONNEXION COMPLET (chauffeurs, dispatch, admin, clients)
//  • Toute l'app reste utilisable sans réseau : données du dernier chargement.
//  • Chaque action (modifier, créer, supprimer, pointer) est enregistrée sur
//    le téléphone, appliquée tout de suite à l'écran, puis envoyée dans l'ordre
//    au retour du réseau (vérification toutes les 20 s, en plus de l'événement
//    « online » peu fiable sur iPhone). Gardée 7 jours maximum.
//  • Conflits (« le plus récent gagne », champ par champ) : si le dispatch a
//    modifié le MÊME champ d'un transfert après l'action hors connexion, sa
//    valeur est gardée ; les autres champs de l'action s'appliquent. Un
//    transfert supprimé entre-temps n'est jamais recréé.
//  • Pointages : envoyés au retour du réseau, sauf si l'admin les a supprimés
//    ou modifiés entre-temps (protection contre les pointages « fantômes »).
// ═══════════════════════════════════════════════════════════════════════════
const SYNC_MAX_AGE = 7 * 24 * 3600 * 1000;
// Identifiant au format Firebase (horodaté + aléatoire) créé sur l'appareil.
function fbIdLocal() {
  const C = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  let t = Date.now(), s = '';
  for (let i = 0; i < 8; i++) { s = C.charAt(t % 64) + s; t = Math.floor(t / 64); }
  const a = new Uint8Array(12);
  try { crypto.getRandomValues(a); } catch (e) { for (let i = 0; i < 12; i++) a[i] = Math.floor(Math.random() * 64); }
  for (let i = 0; i < 12; i++) s += C.charAt(a[i] % 64);
  return s;
}
function syncIdAction(a) { return a.id || ((a.queuedAt || '') + '|' + a.type + '|' + a.path + '|' + (a.key || '')); }
// Applique à une liste les actions encore en attente pour ce chemin.
function fileAppliquer(path, arr) {
  if (!Array.isArray(arr)) return arr;
  const q = getSyncQueue().filter(function(a){ return a.path === path; });
  if (!q.length) return arr;
  const L = arr.slice();
  q.forEach(function(a){
    const i = L.findIndex(function(x){ return x && x._id === a.key; });
    if (a.type === 'delete') { if (i >= 0) L.splice(i, 1); }
    else if (a.type === 'set') { const o = Object.assign({ _id: a.key }, a.data); if (i >= 0) L[i] = o; else L.push(o); }
    else if (a.type === 'update' && a.data && typeof a.data === 'object') {
      if (i >= 0) L[i] = Object.assign({}, L[i], a.data);
      else if (a.cree) L.push(Object.assign({ _id: a.key }, a.data));
    }
  });
  return L;
}
// Enregistre une action hors connexion et l'applique tout de suite aux données locales.
function fileMettre(type, path, key, data) {
  let base = null, cree = false;
  const memo = (_fbCache.get(path) || {}).data;
  const src = (Array.isArray(D[path]) && D[path].length ? D[path] : null) || memo || _lsCacheGet(path) || [];
  const ex = src.find(function(x){ return x && x._id === key; });
  if (type === 'update') {
    if (ex) { base = {}; Object.keys(data || {}).forEach(function(k){ base[k] = ex[k] === undefined ? null : ex[k]; }); }
    else cree = true;
  }
  queueAction({ id: fbIdLocal(), type: type, path: path, key: key, data: data, base: base, cree: cree });
  const appl = function(arr){ return fileAppliquer(path, (arr || []).filter(function(x){ return true; })); };
  try { if (Array.isArray(D[path])) D[path] = appl(D[path]); } catch (e) {}
  try { const h = _fbCache.get(path); if (h && h.data) _fbCache.set(path, { t: h.t, data: appl(h.data) }); } catch (e) {}
  try { const ls = _lsCacheGet(path); if (ls) _lsCacheSet(path, appl(ls)); } catch (e) {}
  try { if (path === 'courses' || path === 'pointages' || path === 'messages') sauverCacheOffline(); } catch (e) {}
}
// Résout un conflit au retour du réseau. Renvoie les champs à écrire, ou null.
function syncResoudre(a, cur) {
  const t = a.queuedAt || '';
  if (!cur) return (a.cree && a.path !== 'courses') ? a.data : null;   // supprimé entre-temps : on ne recrée pas
  if (a.path === 'pointages') {
    const baseMaj = a.base ? a.base.majAt : null;
    if (cur.majAt && cur.majAt !== baseMaj && cur.majAt !== (a.data || {}).majAt && cur.majAt > t) return null;   // modifié par l'admin après
    return a.data;
  }
  const out = {}; let n = 0;
  Object.keys(a.data || {}).forEach(function(k){
    if (k === 'updatedAt') return;
    const serveur = cur[k] === undefined ? null : cur[k];
    const base = a.base ? (a.base[k] === undefined ? null : a.base[k]) : serveur;
    const autre = JSON.stringify(serveur) !== JSON.stringify(base) && JSON.stringify(serveur) !== JSON.stringify(a.data[k]);
    if (autre && cur.updatedAt && cur.updatedAt > t) return;     // champ modifié ailleurs plus récemment
    out[k] = a.data[k]; n++;
  });
  if (!n) return null;
  out.updatedAt = (a.data && a.data.updatedAt) || t;              // heure réelle de l'action
  return out;
}
// Applique les actions en attente aux données affichées (après un rechargement).
function fileAppliquerTout() {
  const paths = {}; getSyncQueue().forEach(function(a){ paths[a.path] = 1; });
  Object.keys(paths).forEach(function(p){ if (Array.isArray(D[p])) D[p] = fileAppliquer(p, D[p]); });
}
// SDK Firebase absent (app ouverte sans réseau) : rechargé dès que le réseau
// revient, puis les écoutes temps réel redémarrent.
function fbSdkAssurer() {
  if (typeof firebase !== 'undefined' || window._fbSdkCharge || navigator.onLine === false || document.readyState !== 'complete') return;
  window._fbSdkCharge = true;
  const v = '10.12.2', base = 'https://www.gstatic.com/firebasejs/' + v + '/';
  Promise.all(['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js'].map(function(f){ return fetch(base + f).then(function(r){ if (!r.ok) throw new Error(r.status); return r.text(); }); }))
    .then(function(txt){
      const sc = document.createElement('script'); sc.textContent = txt.join('\n;\n'); document.head.appendChild(sc);
      setTimeout(function(){
        try { if (typeof startCoursesListener === 'function') { _listenerBootTries = 0; startCoursesListener(); } } catch (e) {}
        try { if (typeof startPointagesListener === 'function') startPointagesListener(); } catch (e) {}
        try { flushSyncQueue(); } catch (e) {}
      }, 2500);
    })
    .catch(function(){ window._fbSdkCharge = false; });
}
setInterval(function(){
  try { fbSdkAssurer(); } catch (e) {}
  try { if (navigator.onLine !== false && getSyncQueue().length) flushSyncQueue(); } catch (e) {}
}, 20000);

// ── FILE D'ATTENTE DE SYNCHRONISATION HORS-LIGNE ──
function getSyncQueue() {
  try { return JSON.parse(localStorage.getItem('bl_sync_queue')||'[]'); } catch(e) { return []; }
}
function saveSyncQueue(q) { try { localStorage.setItem('bl_sync_queue', JSON.stringify(q)); } catch(e) {} }
function queueAction(action) {
  const q = getSyncQueue();
  q.push({...action, queuedAt: new Date().toISOString()});
  saveSyncQueue(q);
  updateSyncBadge();
}
function updateSyncBadge() {
  const q = getSyncQueue();
  const el = document.getElementById('fb-status');
  if(el && q.length > 0) el.innerHTML = `<span style="color:var(--orange);font-size:11px">⏳ ${q.length} en attente</span>`;
  majBandeauSync();
}

// Bandeau cote CHAUFFEUR : l'indicateur fb-status n'apparait que sur l'ecran
// admin. Sans retour visible, le chauffeur ignorait qu'une action attendait
// le reseau et la relancait plusieurs fois.
function majBandeauSync() {
  const b = document.getElementById('mc-sync-banner');
  if(!b) return;
  const q = getSyncQueue();
  if(!q.length) { b.style.display = 'none'; return; }
  b.style.display = 'block';
  const t = document.getElementById('mc-sync-txt');
  if(t) {
    t.textContent = navigator.onLine
      ? (q.length + ' action' + (q.length>1?'s':'') + ' en cours d\'envoi…')
      : (q.length + ' action' + (q.length>1?'s':'') + ' en attente — hors ligne');
  }
}

// Purge de la file d'attente hors-ligne : retire les écritures "fantômes"
// coincées (notamment d'anciens pointages mis en file à cause du bug fbUpdate
// qui maquillait un refus serveur en hors-ligne). Sans ça, ces écritures se
// réinjectent dans Firebase à chaque retour en ligne — un pointage supprimé
// par l'admin "revient" tout seul. On retire les entrées de plus de 10 min.
function purgeSyncQueueFantome() {
  try {
    const q = getSyncQueue();
    if(!q.length) return;
    const maintenant = Date.now();
    const garde = q.filter(a => {
      // On ne garde que les actions récentes (< 10 min). Les plus vieilles sont
      // considérées comme coincées et retirées pour casser la boucle.
      const t = a.queuedAt ? new Date(a.queuedAt).getTime() : 0;
      // 7 jours : un chauffeur peut rester longtemps sans réseau (parking,
      // aéroport, étranger). Les pointages sont protégés au moment de l'envoi.
      return t && (maintenant - t) < SYNC_MAX_AGE;
    });
    if(garde.length !== q.length) {
      saveSyncQueue(garde);
      updateSyncBadge();
      console.log(`[MOBILEA] File de sync nettoyée : ${q.length - garde.length} action(s) fantôme(s) retirée(s)`);
    }
  } catch(e) {}
}

let _flushEnCours = false;
async function flushSyncQueue() {
  if(_flushEnCours) return;
  purgeSyncQueueFantome();          // actions de plus de 7 jours
  const q = getSyncQueue();
  if(!q.length) return;
  if(navigator.onLine === false) { updateSyncBadge(); return; }
  _flushEnCours = true;
  try {
    fbInvalidate(); // vider tout le cache : les écritures rejouées changent les données
    const token = await getAuthToken();
    if(!token) { updateSyncBadge(); return; }      // session pas encore prête : on réessaiera
    const H = {'Content-Type':'application/json'};
    const url = function(p){ return `${FB_URL}/${p}.json${authParam(token)}`; };
    const reste = []; let envoyes = 0, ignores = 0;
    for(let i = 0; i < q.length; i++) {
      const a = q[i];
      try {
        let r = null;
        if(a.type === 'update') {
          let data = a.data;
          if(a.path === 'courses' || a.path === 'pointages') {
            const rc = await fetch(url(a.path + '/' + a.key));
            const cur = rc.ok ? await rc.json() : undefined;
            if(cur !== undefined) { data = syncResoudre(a, cur); if(!data) { ignores++; continue; } }
          }
          r = await fetch(url(a.path + '/' + a.key), {method:'PATCH', headers:H, body:JSON.stringify(data)});
        } else if(a.type === 'push') {
          r = await fetch(url(a.path), {method:'POST', headers:H, body:JSON.stringify(a.data)});
        } else if(a.type === 'set') {
          r = await fetch(url(a.path + '/' + a.key), {method:'PUT', headers:H, body:JSON.stringify(a.data)});
        } else if(a.type === 'delete') {
          r = await fetch(url(a.path + '/' + a.key), {method:'DELETE'});
        } else if(a.type === 'appel') {
          // Notification push / SMS décidée hors connexion : envoyée maintenant.
          const args = Array.isArray(a.data) ? a.data : [];
          if(a.key === 'push') { try { await sendPushNotification.apply(null, args); } catch(e){} }
          else if(a.key === 'sms') { try { await sendTwilioSMS.apply(null, args); } catch(e){} }
          else if(a.key === 'mailfrais') { try { await rgFraisMail.apply(null, args); } catch(e){} }
          envoyes++; continue;
        } else if(a.type === 'logipax') {
          // Synchro LogiPax différée : avec la version à jour du transfert.
          let c = null;
          try { const rc = await fetch(url('courses/' + a.key)); if(rc.ok) { const v = await rc.json(); if(v) c = Object.assign({ _id: a.key }, v); } } catch(e) { throw e; }
          if(c) { try { await syncToLogipax(c, c.logipaxNumBon ? 'update' : a.data); } catch(e){} }
          envoyes++; continue;
        } else { continue; }
        if(r.ok) envoyes++;
        else if(r.status === 401 || r.status === 429 || r.status >= 500) { for(let j = i; j < q.length; j++) reste.push(q[j]); break; }   // réessayer plus tard, dans l'ordre
        else { ignores++; console.warn('[sync] action refusée par le serveur', r.status, a.path, a.key); }
      } catch(e) { for(let j = i; j < q.length; j++) reste.push(q[j]); break; }  // réseau recoupé : on garde la suite, dans l'ordre
    }
    // Les actions ajoutées PENDANT l'envoi sont conservées.
    const traites = new Set(q.map(syncIdAction));
    const ajoutees = getSyncQueue().filter(function(x){ return !traites.has(syncIdAction(x)); });
    saveSyncQueue(reste.concat(ajoutees));
    if(envoyes || ignores) {
      if(!reste.length) showToast('✓ ' + envoyes + ' action' + (envoyes > 1 ? 's' : '') + ' hors connexion envoyée' + (envoyes > 1 ? 's' : '') + (ignores ? ' · ' + ignores + ' ignorée' + (ignores > 1 ? 's' : '') + ' (modifiée' + (ignores > 1 ? 's' : '') + ' entre-temps)' : ''));
      majBandeauSync();
      try { await loadAll(); } catch(e){}
    }
    updateSyncBadge();
  } finally { _flushEnCours = false; }
}
window.addEventListener('online', () => { showToast('🌐 Connexion rétablie — synchronisation...'); majBandeauSync(); try { fbSdkAssurer(); } catch(e){} flushSyncQueue(); });
window.addEventListener('offline', () => { showToast('📴 Hors-ligne — vos actions seront synchronisées au retour', true); majBandeauSync(); });

async function fbUpdate(path, key, data) {
  if(path === 'courses') data = await clientCanonAppliquer(data);
  fbInvalidate(path);
  // Heure de la modification d'un transfert : sert à départager, au retour du
  // réseau, une action faite hors connexion et une modification du dispatch
  // (« le plus récent gagne », champ par champ).
  if(path === 'courses' && data && typeof data === 'object' && !Array.isArray(data) && !data.updatedAt) data = Object.assign({}, data, { updatedAt: new Date().toISOString() });
  // Pointages : désormais mis en file hors connexion AVEC protection — au
  // retour du réseau, un pointage supprimé ou modifié par l'admin entre-temps
  // n'est pas réécrit (c'était la cause des pointages « fantômes »).
  const jamaisEnFile = false;
  if(!navigator.onLine) {
    fileMettre('update', path, key, data);
    showToast('📴 Enregistré hors connexion — envoi automatique au retour du réseau', true);
    return false;
  }
  try {
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/${path}/${key}.json${authParam(token)}`, {method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
    if(!r.ok) {
      // Le serveur a répondu mais a REFUSÉ l'écriture (règles Firebase, auth
      // expirée…). Ce n'est PAS un problème réseau : ne pas maquiller en
      // "hors-ligne" — sinon la donnée part dans une file qui ne se videra
      // jamais. On remonte l'erreur réelle pour la voir.
      let detail = r.status;
      try { const t = await r.text(); if(t) detail += ' ' + t.slice(0,120); } catch(e){}
      const err = new Error('server-refused'); err.serverRefused = true; err.detail = detail;
      throw err;
    }
    return true;
  } catch(e) {
    if(e && e.serverRefused) {
      // Vrai refus serveur : on le signale clairement, on NE met PAS en file.
      showToast('Enregistrement refusé par le serveur (' + (e.detail||'') + ')', true);
      return false;
    }
    // Vraie coupure réseau.
    fileMettre('update', path, key, data);
    showToast('📴 Enregistré hors connexion — envoi automatique au retour du réseau', true);
    return false;
  }
}

// PUT d'une valeur SCALAIRE dans roles/<uid> (ex: "partenaire").
// fbUpdate fait un PATCH d'objet ; ici on ecrit une simple chaine, donc PUT.
// Reserve a l'admin (les regles RTDB l'exigent).
async function fbSetRole(uid, role) {
  if(!uid || !role) return false;
  try {
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/roles/${uid}.json${authParam(token)}`, {
      method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(role)
    });
    if(!r.ok) {
      let detail = r.status;
      try { const t = await r.text(); if(t) detail += ' ' + t.slice(0,120); } catch(e){}
      showToast('Attribution du role refusee (' + detail + ')', true);
      return false;
    }
    return true;
  } catch(e) {
    showToast('Attribution du role impossible (reseau)', true);
    return false;
  }
}

// ── Rôle « chauffeur » manquant (02/12/2026) ─────────────────────────────
// Les règles Firebase ne laissent un chauffeur lire ses transferts que si
// /roles/<uid> vaut 'chauffeur', et seul un admin peut l'écrire. Si cette
// écriture a échoué à la création du compte, le chauffeur ne reçoit aucun
// transfert. Quand un admin a MOBILEA ouvert, on donne ce rôle aux chauffeurs
// actifs qui ont un compte de connexion (uid) mais AUCUN rôle. Un rôle déjà
// en place (admin, dispatch, partenaire…) n'est jamais modifié.
let _rolesChReparesAt = 0;
async function rolesChauffeursReparer() {
  if (!SESSION || SESSION.role !== 'admin') return;
  if (Date.now() - _rolesChReparesAt < 2 * 60 * 1000) return;
  _rolesChReparesAt = Date.now();
  try {
    const tok = await getAuthToken(); if (!tok) return;
    const r = await fetch(`${FB_URL}/roles.json${authParam(tok)}`);
    if (!r.ok) return;
    const roles = (await r.json()) || {};
    const vus = {};
    const aFaire = (D.chauffeurs || []).filter(function(c){
      if (!c || typeof c.uid !== 'string' || !/^[A-Za-z0-9]{20,40}$/.test(c.uid)) return false;
      if (c.archived || c.blocked || vus[c.uid]) return false;
      vus[c.uid] = 1;
      return roles[c.uid] === undefined || roles[c.uid] === null;
    });
    for (const c of aFaire) {
      try {
        const w = await fetch(`${FB_URL}/roles/${c.uid}.json${authParam(tok)}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify('chauffeur')
        });
        console.log('[roles] rôle chauffeur ' + (w.ok ? 'ajouté' : 'refusé (' + w.status + ')') + ' : ' + (c.prenom || '') + ' ' + (c.nom || ''));
      } catch (e) {}
    }
    // Chauffeur archivé (15/12/2026) : tant qu'il garde le rôle « chauffeur », son
    // compte peut encore interroger la base directement. On retire ce rôle quand
    // TOUTES les fiches de ce compte sont archivées ou bloquées. Seul le rôle « chauffeur »
    // est retiré, jamais un autre. À la réactivation, le rôle est redonné
    // ci-dessus (compte actif sans rôle).
    const etat = {};
    (D.chauffeurs || []).forEach(function(c){
      if (!c || typeof c.uid !== 'string' || !/^[A-Za-z0-9]{20,40}$/.test(c.uid)) return;
      if (etat[c.uid] === undefined) etat[c.uid] = true;
      if (!c.archived && !c.blocked) etat[c.uid] = false;   // bloqué = traité comme archivé (16/12/2026)
    });
    for (const u of Object.keys(etat)) {
      if (etat[u] !== true || roles[u] !== 'chauffeur') continue;
      try {
        const w = await fetch(`${FB_URL}/roles/${u}.json${authParam(tok)}`, { method: 'DELETE' });
        console.log('[roles] rôle chauffeur ' + (w.ok ? 'retiré' : 'non retiré (' + w.status + ')') + ' : compte archivé');
      } catch (e) {}
    }
  } catch (e) {}
}

// Enregistre la société d'un partenaire sous /partner_societies/<uid>. Les
// règles Firebase lisent ce chemin pour autoriser un partenaire à voir TOUTES
// les courses de sa société (client === sa société), pas seulement les
// siennes — plusieurs comptes de la même société partagent ainsi les mêmes
// réservations.
async function fbSetPartnerSociety(uid, societe) {
  if(!uid || !societe) return false;
  try {
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/partner_societies/${uid}.json${authParam(token)}`, {
      method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(societe)
    });
    return r.ok;
  } catch(e) { return false; }
}

// MIGRATION (admin) : rattache les anciens transferts d'un partenaire à son
// partenaireUid, en se basant sur le champ "client" (= sa société). À lancer
// UNE fois depuis la console, connecté en admin :
//   migrerCoursesPartenaire("NOM_SOCIETE", "UID_PARTENAIRE")
// Sans arguments, liste les partenaires connus pour aider à choisir.
window.migrerCoursesPartenaire = async function(societe, partenaireUid) {
  if(!societe || !partenaireUid) {
    const parts = (D.client_accounts||[]).filter(a => a.type === 'partner');
    console.log('Partenaires connus (société → uid) :');
    parts.forEach(p => console.log('  •', p.societe || (p.prenom+' '+p.nom), '→', p.uid || '(uid manquant)'));
    console.log('\nUsage : migrerCoursesPartenaire("Société", "uid")');
    return;
  }
  const cible = societe.trim().toUpperCase();
  const toutes = await fbGet('courses');
  const aRattacher = (toutes||[]).filter(c => {
    if(c.partenaireUid) return false; // déjà rattachée
    const cn = (c.client||'').trim().toUpperCase();
    return cn === cible || cn.startsWith(cible+' ') || cn.endsWith(' '+cible) || cn.includes(' '+cible+' ');
  });
  console.log(`${aRattacher.length} transfert(s) à rattacher à ${societe} (${partenaireUid})`);
  let ok = 0, ko = 0;
  for(const c of aRattacher) {
    const done = await fbUpdate('courses', c._id, { partenaireUid });
    if(done) ok++; else ko++;
  }
  console.log(`Terminé : ${ok} rattaché(s)${ko?', '+ko+' échec(s)':''}.`);
  await loadAll();
  showToast(`Migration : ${ok} transfert(s) rattaché(s) au partenaire ✓`);
  return { total: aRattacher.length, ok, ko };
};

// (outil de console supprimerFicheChauffeur retiré le 29/12/2026 — audit de sécurité)

async function fbDelete(path, key) {
  fbInvalidate(path);
  if(key && navigator.onLine === false) { fileMettre('delete', path, key, null); showToast('📴 Suppression enregistrée hors connexion — envoi au retour du réseau', true); return true; }
  try {
    const token = await getAuthToken();
    const url = key ? `${FB_URL}/${path}/${key}.json${authParam(token)}` : `${FB_URL}/${path}.json${authParam(token)}`;
    const r = await fetch(url, {method:'DELETE', headers:{'Content-Type':'application/json'}});
    return r.ok;
  } catch(e) {
    if(key) { fileMettre('delete', path, key, null); showToast('📴 Suppression enregistrée hors connexion — envoi au retour du réseau', true); return true; }
    console.error('fbDelete:', e); return false;
  }
}

async function fbDel(path) {
  // c70 : plus jamais un pan entier de la base (chemin sans sous-clé). Seul l'ancien « Réinitialiser » s'en servait ainsi.
  if(String(path || '').split('/').filter(Boolean).length < 2) { console.warn('fbDel refusé : chemin trop large', path); return; }
  const token = await getAuthToken();
  await fetch(`${FB_URL}/${path}.json${authParam(token)}`, {method:'DELETE'});
}

// ═══════════════════════════════════════════════════════════════════════════
//  MULTI-SOCIÉTÉ (pilote) — cloisonnement des données par société (orgId)
// ═══════════════════════════════════════════════════════════════════════════
// Chaque client / chauffeur / course porte un orgId. Un utilisateur ne voit
// que les données de SA société. Le super-admin (toi) voit tout.
// Une donnée sans orgId appartient par défaut à 'mobilea' (l'historique).
const ORG_DEFAULT = 'mobilea';

// La société de l'utilisateur connecté. Le super-admin n'a pas de filtre.
function currentOrgId() {
  return (SESSION && SESSION.orgId) ? SESSION.orgId : ORG_DEFAULT;
}
function isSuperAdmin() {
  return SESSION && SESSION.role === 'admin' && (SESSION.superAdmin === true || !SESSION.orgId);
}
function orgOf(rec) {
  return (rec && rec.orgId) ? rec.orgId : ORG_DEFAULT;
}

// Filtre D.* pour ne garder que les données de la société courante.
// Le super-admin voit tout (aucun filtrage).
function applyOrgFilter() {
  if(isSuperAdmin()) return; // toi → accès total
  const org = currentOrgId();
  const keep = r => orgOf(r) === org;
  D.courses = (D.courses||[]).filter(keep);
  D.chauffeurs = (D.chauffeurs||[]).filter(keep);
  D.clients = (D.clients||[]).filter(keep);
  D.vehicules = (D.vehicules||[]).filter(keep);
  D.tarifs = (D.tarifs||[]).filter(keep);
  D.factures_chauffeurs = (D.factures_chauffeurs||[]).filter(keep);
  // messages et logs restent globaux au besoin ; on filtre les messages par org
  D.messages = (D.messages||[]).filter(m => !m.orgId || m.orgId === org);
}

// Estampille une nouvelle donnée avec la société courante (à la création).
// Le super-admin peut créer pour 'mobilea' par défaut.
function stampOrg(data) {
  if(data && !data.orgId) data.orgId = currentOrgId();
  return data;
}

// Sauvegarde le cache hors-ligne de façon robuste. Si les données sont trop
// volumineuses pour localStorage (~5 Mo), on réessaie en allégeant (moins de
// logs, puis sans logs) pour que l'essentiel (courses, chauffeurs, clients,
// véhicules) soit toujours disponible hors-ligne.
// Le cache hors-ligne appartient à UN utilisateur : sans ça, sur un appareil
// partagé, le compte suivant voyait les données du précédent (admin → client).
function cacheOwnerKey() {
  return (SESSION && (SESSION.uid || SESSION.email || SESSION.name)) || '';
}
function lireCacheOffline() {
  try {
    const cache = JSON.parse(localStorage.getItem('bl_offline_cache')||'null');
    if(!cache || !cache.owner || cache.owner !== cacheOwnerKey()) return null;
    return cache;
  } catch(e) { return null; }
}
function viderCacheOffline() {
  try { localStorage.removeItem('bl_offline_cache'); } catch(e) {}
  try { Object.keys(localStorage).filter(k => k.indexOf('fbcache_') === 0).forEach(k => localStorage.removeItem(k)); } catch(e) {}
  try { _fbCache.clear(); } catch(e) {}
}

function sauverCacheOffline() {
  const base = {
    // On garde aussi les transferts gérant (mis de côté pour le CA) afin que la
    // page « Transferts gérants » fonctionne hors ligne.
    courses: (D.courses||[]).concat((D.coursesGerant||[]).filter(g => !(D.courses||[]).some(c => c._id === g._id))), chauffeurs: D.chauffeurs||[], clients: D.clients||[],
    vehicules: D.vehicules||[], tarifs: D.tarifs||[],
    factures_chauffeurs: D.factures_chauffeurs||[],
    // Les comptes (dispatch / clients) ne sont jamais copiés en local.
    dispatch_accounts: [], client_accounts: [],
    messages: D.messages||[], owner: cacheOwnerKey(), savedAt: new Date().toISOString()
  };
  // Tentative 1 : tout, avec les 200 logs les plus récents
  try {
    localStorage.setItem('bl_offline_cache', JSON.stringify({...base, logs:(D.logs||[]).slice(0,200)}));
    return;
  } catch(e) {}
  // Tentative 2 : sans les logs
  try {
    localStorage.setItem('bl_offline_cache', JSON.stringify({...base, logs:[]}));
    return;
  } catch(e) {}
  // Tentative 3 : minimum vital (courses + chauffeurs + clients + véhicules)
  try {
    localStorage.setItem('bl_offline_cache', JSON.stringify({
      courses: base.courses, chauffeurs: base.chauffeurs, clients: base.clients,
      vehicules: base.vehicules, tarifs: base.tarifs, factures_chauffeurs: [],
      dispatch_accounts: [], client_accounts: [], messages: [], logs: [],
      owner: base.owner, savedAt: base.savedAt
    }));
  } catch(e) {}
}

// c69 : au démarrage, startApp et gp() lançaient chacun leur chargement complet (2 à 3 téléchargements de toutes
// les données en parallèle à chaque ouverture). Un chargement en cours est maintenant réutilisé par ces deux-là.
// Un « await loadAll() » après une écriture lance toujours un vrai chargement, comme avant.
async function loadAll() {
  const p = _loadAllCorps();
  window._chargementEnCours = p; window._chargementDepuis = Date.now();
  try { return await p; } finally { if (window._chargementEnCours === p) window._chargementEnCours = null; }
}
function chargementEnCours() {
  return (window._chargementEnCours && (Date.now() - (window._chargementDepuis || 0)) < 20000) ? window._chargementEnCours : null;
}
async function _loadAllCorps() {
  // Si le téléphone est déjà détecté hors-ligne, on charge directement le
  // cache local sans tenter Firebase (évite d'attendre un fetch qui échouera).
  if(!navigator.onLine) {
    try {
      const cache = lireCacheOffline();
      if(cache) {
        D.courses = cache.courses||[]; D.chauffeurs = cache.chauffeurs||[];
        D.clients = cache.clients||[]; D.vehicules = cache.vehicules||[];
        D.tarifs = cache.tarifs||[]; D.factures_chauffeurs = cache.factures_chauffeurs||[];
        D.dispatch_accounts = cache.dispatch_accounts||[]; D.client_accounts = cache.client_accounts||[];
        D.messages = cache.messages||[]; D.logs = cache.logs||[];
        window._cacheShown = true;
        const savedTime = cache.savedAt ? new Date(cache.savedAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}) : '';
        const st = document.getElementById('fb-status');
        if(st) st.innerHTML = `<span style="color:var(--orange);font-size:11px">📴 Hors-ligne (${savedTime})</span>`;
        try { renderAll(); } catch(e){}
        showToast('📴 Mode hors-ligne — données du dernier chargement', true);
        return;
      }
    } catch(e){}
  }
  try {
    // ── AFFICHAGE INSTANTANÉ : on peint d'abord les données du dernier
    // chargement (cache local) pour que l'utilisateur voie ses transferts tout
    // de suite, sans attendre le réseau. Firebase met à jour juste après.
    if(!window._cacheShown) {
      try {
        const cache = lireCacheOffline();
        if(cache) {
          D.courses = cache.courses||[];
          D.chauffeurs = cache.chauffeurs||[];
          D.clients = cache.clients||[];
          D.vehicules = cache.vehicules||[];
          D.tarifs = cache.tarifs||D.tarifs||[];
          D.factures_chauffeurs = cache.factures_chauffeurs||D.factures_chauffeurs||[];
          D.dispatch_accounts = cache.dispatch_accounts||D.dispatch_accounts||[];
          D.client_accounts = cache.client_accounts||D.client_accounts||[];
          D.messages = cache.messages||D.messages||[];
          D.logs = cache.logs||D.logs||[];
          window._cacheShown = true;
          try { renderAll(); } catch(e){}
        }
      } catch(e){}
    }

    document.getElementById('fb-status').innerHTML = '<span style="color:var(--orange);font-size:11px">⏳</span>';
    await loadClientColors(); // couleurs personnalisées par client

    // Charger UNIQUEMENT les collections nécessaires selon le rôle
    const role = SESSION?.role || 'admin';

    if(role === 'chauffeur') {
      // CHAUFFEUR: minimum — ses courses + son profil + messages
      // Lectures CIBLÉES (avant : toutes les courses + tous les chauffeurs +
      // tous les messages à chaque rechargement).
      const [courses, chauffeurs, messages] = await Promise.all([
        fbGetCoursesChauffeurCible().then(function(r){ return r === null ? fbGet('courses') : r; }),
        fbChauffeursPourChauffeur(),
        fbMessagesChauffeur()
      ]);
      // Garde-fou anti-ecrasement par du vide (jeton pas pret / coupure).
      const _garde = (neuf, ancien) => (Array.isArray(neuf) && neuf.length>0) ? neuf : (ancien||[]);
      D.courses = _garde(courses, D.courses).sort((a,b) => new Date(b.datetime||0) - new Date(a.datetime||0));
      D.chauffeurs = _garde(chauffeurs, D.chauffeurs);
      D.messages = _garde(messages, D.messages);
      // Filtrer: ses courses, plus — s'il est EN SERVICE — les offres ouvertes
      // à tous et (s'il est prioritaire) les offres réservées aux prioritaires.
      // Un chauffeur hors service ne reçoit aucune nouvelle offre.
      const moiCh = (chauffeurs||[]).find(x => x._id === SESSION.chauffeurId) || (chauffeurs||[]).find(x => (x.prenom+(x.nom?' '+x.nom:'')) === SESSION.name);
      const jeSuisPrioritaire = moiCh && moiCh.prioritaire === true;
      const jeSuisEnService = (typeof _driverOnService === 'undefined') ? true : _driverOnService;
      // Matcher SES courses de façon robuste : par nom (insensible à la casse et
      // aux espaces) OU par identifiant (uid Firebase / chauffeurId / _id de la
      // fiche). Le seul test par nom exact ratait les courses quand la casse
      // différait ("AKDOGAN" vs "Akdogan") ou quand seul l'uid était renseigné.
      const _norm = s => (s||'').toLowerCase().replace(/\s+/g,' ').trim();
      const monNomN = _norm(SESSION.name);
      const monUid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
      const monChauffeurId = SESSION.chauffeurId || (moiCh && moiCh._id) || null;
      const estAMoi = (c) =>
        (_norm(c.chauffeur) && _norm(c.chauffeur) === monNomN)
        || (monUid && c.chauffeurUid === monUid)
        || (moiCh && moiCh.uid && c.chauffeurUid === moiCh.uid)
        || (monChauffeurId && c.chauffeurId === monChauffeurId);
      // Toutes les courses visibles par le chauffeur :
      //  - celles qui lui sont attribuées (par nom, uid ou chauffeurId)
      //  - les offres ouvertes au réseau (TOUJOURS, en service ou pas — sinon
      //    un chauffeur qui vient de se logger et n'a pas encore cliqué
      //    "EN SERVICE" ne verrait rien, ce qui a cassé plein de scénarios)
      //  - les offres prioritaires si le chauffeur est marqué prioritaire
      const maGamme = (moiCh && moiCh.vehicule) || 'berline';                               // c54
      const gammeOk = (c) => (c.offerChauffeurId && monChauffeurId && c.offerChauffeurId === monChauffeurId) || gammeChauffeurRecoit(maGamme, c.vehicule);
      D.courses = D.courses.filter(c =>
        estAMoi(c)
        || (c.statut === 'offre_ouverte' && !c.chauffeur && gammeOk(c))
        || (jeSuisPrioritaire && c.statut === 'offre_prioritaire' && !c.chauffeur && gammeOk(c))
      );
      try { chPhotoMenu(); } catch(e) {}
      // DIAGNOSTIC : exposer les compteurs pour qu'un panneau debug puisse
      // afficher ce qui s'est passé (très utile quand "le chauffeur voit rien")
      try {
        window._mcDiag = {
          sessionName: SESSION.name,
          sessionUid: monUid,
          sessionChauffeurId: monChauffeurId,
          moiChTrouve: !!moiCh,
          totalFirebase: (courses||[]).length,
          totalApresFiltre: D.courses.length,
          mesCourses: D.courses.filter(c => estAMoi(c)).length,
          offresOuvertes: D.courses.filter(c => c.statut==='offre_ouverte'&&!c.chauffeur).length,
          enService: jeSuisEnService,
          prioritaire: jeSuisPrioritaire
        };
      } catch(e){}
      // Un chauffeur GÉRANT gère une équipe : il garde la liste complète des
      // chauffeurs et charge aussi les véhicules. Un chauffeur normal ne voit
      // que son propre profil, sans les véhicules ni les collègues.
      if(SESSION.gerant) {
        // Garder tous les chauffeurs (déjà chargés) + charger les véhicules
        try {
          const vehicules = await fbGet('vehicules');
          D.vehicules = vehicules;
        } catch(e) { /* hors-ligne : le cache prendra le relais */ }
        D.clients = []; D.tarifs = []; D.logs = [];
        D.dispatch_accounts = []; D.client_accounts = []; D.factures_chauffeurs = [];
      } else {
        D.chauffeurs = D.chauffeurs.filter(c => c._id === SESSION.chauffeurId || (c.prenom+(c.nom?' '+c.nom:'')) === SESSION.name);
        D.clients = []; D.tarifs = []; D.vehicules = []; D.logs = [];
        D.dispatch_accounts = []; D.client_accounts = []; D.factures_chauffeurs = [];
      }
      // Le chauffeur a besoin des zones de géofence pour la détection d'entrée.
      try { D.geofence_zones = await fbGet('geofence_zones') || []; } catch(e){ D.geofence_zones = D.geofence_zones||[]; }

    } else if(role === 'client') {
      // CLIENT / PARTENAIRE: ses courses + messages
      // Un PARTENAIRE est cloisonné par les règles RTDB : il ne peut lire /courses
      // QUE via une query filtrée orderByChild('partenaireUid').equalTo(sonUid).
      // Un fbGet('courses') global lui renverrait 401. On utilise donc la query
      // filtrée serveur ; le client normal garde la lecture complète.
      let courses;
      if(SESSION.isGClient) {
        courses = await fbGetCoursesGClient();
        if(courses === null) courses = D.courses || [];
        try { await gcPrixCharger(); } catch(e) {}     // c73
        try { gcTypeActualiser(); } catch(e) {}        // c73 : nouvel essai si la lecture du démarrage a manqué
        try { gcCarteActualiser(); } catch(e) {}       // c74 : la carte est-elle proposée à ce client ?
      } else if(SESSION.isPartenaire && SESSION.societe) {
        courses = await fbGetCoursesPartenaire(SESSION.societe);
      } else {
        // Particulier : requête filtrée sur SES courses (seule lecture autorisée).
        const _cuid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid;
        courses = await fbGetCoursesClient(_cuid);
        if(courses === null) courses = D.courses || []; // échec réseau : on garde l'existant
      }
      const messages = (SESSION.isGClient && !SESSION.gcPart) ? [] : await fbMessagesClient(courses);     // c73 : le client particulier d'un gérant écrit à ses chauffeurs
      D.courses = (courses||[]).sort((a,b) => new Date(b.datetime||0) - new Date(a.datetime||0));
      // Anti-écrasement : garde l'ancien état si fbGet renvoie vide (token expiré, coupure)
      D.messages = (Array.isArray(messages) && messages.length > 0) ? messages : (D.messages || []);
      // PARTENAIRE : la query serveur a déjà cloisonné par partenaireUid — c'est
      // la source de vérité. On NE réapplique PAS le filtre par nom/société
      // ci-dessous (il rejetterait des courses dont le champ "client" ne
      // correspond pas exactement à la société de session → "affiche puis
      // disparaît"). On garde simplement ce que le serveur a renvoyé.
      if(!SESSION.isPartenaire) {
        // Filtrer : les courses de CE client. On accepte plusieurs correspondances
        // car selon le type de client le champ "client" contient soit la société
        // (corporate) soit le nom (particulier). Sans ça, un particulier ne voyait
        // aucune de ses courses.
        D.courses = D.courses.filter(c => {
          if(c.createdByUid && SESSION.uid && c.createdByUid===SESSION.uid) return true;
          if(c.clientUser && SESSION.clientUser && c.clientUser===SESSION.clientUser) return true;
          const cn=(c.client||'').trim().toUpperCase();
          const sn=(SESSION.societe||'').trim().toUpperCase();
          const un=(SESSION.name||'').trim().toUpperCase();
          if(cn && sn) { if(cn===sn || cn.startsWith(sn+' ') || cn.endsWith(' '+sn) || cn.includes(' '+sn+' ')) return true; }
          if(cn && un && cn===un) return true;
          if(c.createdByClient && SESSION.name && c.createdByClient===SESSION.name) return true;
          return false;
        });
      }
      // Messages : si les fils du client ont changé (chauffeur d'une course en cours), relancer l'écoute sur les bons fils.
      try { if(_messagesListenerRef && window._msgFilsCle && msgFilsClient().join('|') !== window._msgFilsCle) { stopMessagesListener(); startMessagesListener(); } } catch(e){}
      D.chauffeurs = []; D.clients = []; D.tarifs = []; D.vehicules = []; D.logs = [];
      D.dispatch_accounts = []; D.client_accounts = []; D.factures_chauffeurs = [];

    } else if(role === 'dispatch') {
      // DISPATCH: opérationnel complet + historique, mais pas les comptes ni finance
      const [courses, chauffeurs, clients, tarifs, vehicules, messages, logs] = await Promise.all([
        fbGet('courses'), fbGet('chauffeurs'), fbGet('clients'),
        fbGet('tarifs'), fbGet('vehicules'), fbGet('messages'), fbGet('logs')
      ]);
      // GARDE-FOU anti-écrasement par du vide (token expiré, coupure réseau brève)
      const gardeD = (neuf, ancien) => (Array.isArray(neuf) && neuf.length>0) ? neuf : (ancien||[]);
      D.courses = gardeD(courses, D.courses).sort((a,b) => new Date(b.datetime||0) - new Date(a.datetime||0));
      if(Array.isArray(courses) && courses.length) window._coursesFresh = true;
      D.chauffeurs = gardeD(chauffeurs, D.chauffeurs);
      D.clients = gardeD(clients, D.clients);
      D.tarifs = gardeD(tarifs, D.tarifs);
      D.vehicules = gardeD(vehicules, D.vehicules);
      D.messages = gardeD(messages, D.messages);
      D.logs = gardeD(logs, D.logs).sort((a,b) => new Date(b.at||0) - new Date(a.at||0));
      D.dispatch_accounts = []; D.client_accounts = []; D.factures_chauffeurs = [];
      try { D.geofence_zones = await fbGet('geofence_zones') || []; } catch(e){ D.geofence_zones = D.geofence_zones||[]; }

    } else {
      // ADMIN: tout charger
      const [courses, chauffeurs, clients, tarifs, vehicules, logs, dispatch_accounts, client_accounts, messages, factures_chauffeurs] = await Promise.all([
        fbGet('courses'), fbGet('chauffeurs'), fbGet('clients'),
        fbGet('tarifs'), fbGet('vehicules'), fbGet('logs'), fbGet('dispatch_accounts'),
        fbGet('client_accounts'), fbGet('messages'), fbGet('factures_chauffeurs')
      ]);
      // GARDE-FOU : ne JAMAIS ecraser des donnees existantes par du vide.
      // Si une collection revient vide (jeton pas pret, coupure reseau partielle),
      // on conserve ce qu'on avait deja (cache ou chargement precedent).
      const garde = (neuf, ancien) => (Array.isArray(neuf) && neuf.length>0) ? neuf : (ancien||[]);
      D.courses = garde(courses, D.courses).sort((a,b) => new Date(b.datetime||0) - new Date(a.datetime||0));
      if(Array.isArray(courses) && courses.length) window._coursesFresh = true; // liste complète reçue
      D.chauffeurs = garde(chauffeurs, D.chauffeurs);
      D.clients = garde(clients, D.clients);
      D.tarifs = garde(tarifs, D.tarifs);
      D.vehicules = garde(vehicules, D.vehicules);
      D.logs = garde(logs, D.logs).sort((a,b) => new Date(b.at||0) - new Date(a.at||0));
      D.dispatch_accounts = garde(dispatch_accounts, D.dispatch_accounts);
      D.client_accounts = garde(client_accounts, D.client_accounts);
      D.messages = garde(messages, D.messages);
      D.factures_chauffeurs = garde(factures_chauffeurs, D.factures_chauffeurs).sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
      try { setTimeout(function(){ rolesChauffeursReparer(); }, 3000); } catch(e) {}

      // ─── MULTI-SOCIÉTÉ (pilote) ───────────────────────────────────────────
      applyOrgFilter();
      try { D.geofence_zones = await fbGet('geofence_zones') || []; } catch(e){ D.geofence_zones = D.geofence_zones||[]; }

    }

    // SAUVEGARDE HORS-LIGNE — garder une copie locale COMPLÈTE de toutes les
    // données chargées, pour que tous les écrans fonctionnent sans réseau.
    sauverCacheOffline();
    window._lastLoadAll = Date.now();
    document.getElementById('fb-status').innerHTML = '<span style="color:var(--green);font-size:11px">● Firebase</span>';
    try { renderAll(); } catch(re) { console.error('renderAll error:', re); }

    // ROBUSTESSE AFFICHAGE : après le chargement, on redessine EXPLICITEMENT
    // l'écran actuellement visible, deux fois à court intervalle. Cela corrige
    // le cas où le premier rendu a eu lieu avant que les données soient prêtes
    // (l'écran affichait alors "0" alors que les données sont bien en mémoire).
    const _rerenderVisible = () => {
      try {
        const page = document.querySelector('.page.on');
        const pid = page ? page.id.replace('page-','') : '';
        const map = {
          dashboard: renderDash, dispatch: (typeof switchDispatchView==='function' ? ()=>{ try{renderAgenda();}catch(e){} try{renderDispatch();}catch(e){} } : renderDispatch),
          planning: (typeof renderPlanning==='function'?renderPlanning:null),
          chauffeurs: renderChauffeurs, clients: renderClients, tarifs: renderTarifs,
          facturation: renderFact, rapports: renderRapports, historique: renderHistorique,
          mescourses: renderMesCourses, revenus: renderRevenus, dirigeant: renderDirigeant,
          messagerie: renderConvList, clientportal: renderClientPortal,
          transfertsgerants: renderTransfertsGerants
        };
        const fn = map[pid];
        if(typeof fn === 'function') { try { fn(); } catch(e){} }
        try { updateBadges(); } catch(e){}
      } catch(e){}
    };
    setTimeout(_rerenderVisible, 150);
    setTimeout(_rerenderVisible, 600);

    // FILET DE SECURITE : si TOUT est vide alors qu'on est bien authentifie,
    // c'est presque toujours un chargement parti avant que le jeton soit pret.
    // On invalide le cache et on recharge une seule fois, apres un court delai.
    try {
      // "chauffeurs" vide est un signe fiable d'echec, quel que soit le role
      // (l'admin/dispatch a toute la liste ; le chauffeur a au moins sa fiche).
      const toutVide = (!D.chauffeurs || D.chauffeurs.length===0);
      const authOk = !!(window.fbAuth && window.fbAuth.currentUser);
      if(toutVide && authOk && !window._loadRetryDone) {
        window._loadRetryDone = true;
        setTimeout(() => {
          try { if(typeof _fbCache!=='undefined' && _fbCache.clear) _fbCache.clear(); } catch(e){}
          try { loadAll(); } catch(e){}
        }, 1500);
      } else if(!toutVide) {
        window._loadRetryDone = false;
      }
    } catch(e){}
    // Audit sécurité M1 phase 2 : index des comptes chauffeurs (admin / dispatch seulement).
    try { majIndexChauffeurs(); } catch(e){}
  } catch(e) {
    console.error('loadAll error:', e);
    // MODE HORS-LIGNE — charger depuis le cache local (toutes les données)
    try {
      const cache = lireCacheOffline();
      if(cache) {
        D.courses = cache.courses||[];
        D.chauffeurs = cache.chauffeurs||[];
        D.clients = cache.clients||[];
        D.vehicules = cache.vehicules||[];
        D.tarifs = cache.tarifs||[];
        D.factures_chauffeurs = cache.factures_chauffeurs||[];
        D.dispatch_accounts = cache.dispatch_accounts||[];
        D.client_accounts = cache.client_accounts||[];
        D.messages = cache.messages||[];
        D.logs = cache.logs||[];
        const savedTime = cache.savedAt ? new Date(cache.savedAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}) : '';
        document.getElementById('fb-status').innerHTML = `<span style="color:var(--orange);font-size:11px">📴 Hors-ligne (${savedTime})</span>`;
        renderAll();
        showToast('Mode hors-ligne — données du dernier chargement', true);
        return;
      }
    } catch(err) {}
    document.getElementById('fb-status').innerHTML = '<span style="color:var(--red);font-size:11px">✗ Erreur</span>';
    showToast('Erreur connexion Firebase', 'err');
  }
}

// Affiche une notification système fiable, y compris dans l'app installée.
// Sur iOS/Android en mode standalone, « new Notification() » est ignoré : seul
// le Service Worker (registration.showNotification) peut afficher la notif.
// On privilégie donc le SW, avec repli sur new Notification() sur navigateur.
function afficherNotifZone(titre, corps) {
  // 1) Alerte VISIBLE dans l'app (indispensable : quand le dispatch a l'app
  //    ouverte au 1er plan, iOS n'affiche PAS les notifications système).
  try { if(typeof showToast === 'function') showToast('🚗 ' + corps); } catch(e){}
  // 2) Notification système (utile quand l'app est en arrière-plan / téléphone verrouillé).
  try {
    if(!('Notification' in window) || Notification.permission !== 'granted') return;
    var opts = { body: corps, icon: '/icons/chauffeur-192.png', badge: '/icons/chauffeur-192.png', tag: 'zone-alerte', renotify: true, requireInteraction: true, vibrate: [120,60,120] };
    if(navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(function(reg){
        try { reg.showNotification(titre, opts); }
        catch(e){ try { new Notification(titre, opts); } catch(_){} }
      }).catch(function(){ try { new Notification(titre, opts); } catch(_){} });
    } else {
      try { new Notification(titre, opts); } catch(e){}
    }
  } catch(e){}
}

// — Notifications : état lisible, activation (geste utilisateur requis sur iOS), test.
function _notifEtatTexte() {
  if(!('Notification' in window)) return { ok:false, txt:"❌ Cet appareil ne supporte pas les notifications. Sur iPhone, l'app doit être AJOUTÉE À L'ÉCRAN D'ACCUEIL (Partager → Sur l'écran d'accueil) et ouverte depuis cette icône." };
  var p = Notification.permission;
  if(p === 'granted') return { ok:true,  txt:'✅ Notifications autorisées' };
  if(p === 'denied')  return { ok:false, txt:"❌ Notifications BLOQUÉES pour cette app. Ouvrez Réglages iPhone → (nom de l'app) → Notifications, ou supprimez l'icône de l'écran d'accueil et ré-ajoutez-la, puis réactivez ici." };
  return { ok:false, txt:'ℹ️ Notifications non encore activées — touchez « Activer ».' };
}
function majEtatNotif() {
  try {
    var el = document.getElementById('notif-etat'); if(!el) return;
    var e = _notifEtatTexte();
    el.textContent = e.txt;
    el.style.color = e.ok ? 'var(--green)' : 'var(--orange)';
    var btn = document.getElementById('notif-activer-btn');
    if(btn) btn.style.display = (('Notification' in window) && Notification.permission === 'default') ? 'inline-flex' : 'none';
  } catch(e){}
}
window.activerNotifications = async function() {
  if(!('Notification' in window)) { showToast("Cet appareil ne supporte pas les notifications (ajoutez l'app à l'écran d'accueil)", true); return; }
  try {
    var p = await Notification.requestPermission();
    majEtatNotif();
    if(p === 'granted') { showToast('✅ Notifications activées'); testerNotification(); }
    else if(p === 'denied') { showToast('Notifications refusées — à réactiver dans les Réglages iPhone', true); }
  } catch(e){ showToast('Impossible d\'activer les notifications ici', true); }
};
window.testerNotification = function() {
  var diag = [];
  var support = ('Notification' in window);
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || (navigator.standalone === true);
  diag.push('Support notif : ' + (support ? 'oui' : 'NON'));
  diag.push('Permission : ' + (support ? Notification.permission : 'n/a'));
  diag.push('App installée (écran d\'accueil) : ' + (standalone ? 'oui' : 'non'));
  diag.push('Service Worker : ' + (('serviceWorker' in navigator) ? 'oui' : 'NON'));
  // Toast in-app (marche toujours, app ouverte).
  try { showToast('🚗 Test : un chauffeur entre dans la zone — arrive dans ~8 min'); } catch(e){}
  var box = document.getElementById('notif-diag');
  if(box){ box.style.display='block'; box.textContent = diag.join('  •  '); }
  if(!support || Notification.permission !== 'granted') { majEtatNotif(); return; }
  // Notification système de test.
  try {
    var opts = { body: 'Ceci est un test. Si vous voyez ceci hors de l\'app, tout fonctionne.', icon: '/icons/chauffeur-192.png', badge: '/icons/chauffeur-192.png', tag: 'notif-test', renotify: true, requireInteraction: false, vibrate: [120,60,120] };
    if(navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(function(reg){ try { reg.showNotification('MOBILEA — Test notification', opts); } catch(e){ try { new Notification('MOBILEA — Test notification', opts); } catch(_){} } });
    } else { try { new Notification('MOBILEA — Test notification', opts); } catch(e){} }
  } catch(e){}
  setTimeout(majEtatNotif, 300);
}

// ── DIAGNOSTIC COMPLET DES NOTIFICATIONS ──────────────────────────────────
// Teste chaque maillon de la chaîne et affiche lequel casse :
//   1) support / permission / app installée
//   2) Service Worker (nécessaire aux notifs locales en arrière-plan)
//   3) abonnement OneSignal (l'appareil est-il enregistré pour le push ?)
//   4) appel RÉEL du Worker push → statut HTTP + réponse OneSignal
//   5) notification locale de test
window.diagnostiquerPush = async function(){
  var box = document.getElementById('notif-diag');
  if(box){ box.style.display='block'; box.innerHTML = '⏳ Diagnostic en cours…'; }
  var L = [];
  var esc = (typeof E==='function') ? E : function(s){return String(s==null?'':s);};

  // 1) Support / permission / standalone
  var support = ('Notification' in window);
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || (navigator.standalone === true);
  L.push('Support notifications : ' + (support?'oui':'NON'));
  L.push('Permission : ' + (support?Notification.permission:'n/a'));
  L.push('App installée (écran d\'accueil) : ' + (standalone?'oui':'non (navigateur)'));

  // Détection APP NATIVE (Capacitor) vs navigateur/PWA — change tout le reste.
  var estNatif = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  L.push('Contexte : ' + (estNatif ? 'APP NATIVE (iOS/Android)' : 'navigateur / PWA'));
  // Marqueur de version : permet de vérifier que l\'app charge bien le CODE À JOUR.
  L.push('Version code : ' + (window.MOBILEA_BUILD || 'diagnostic-v2'));

  // 2) Service Worker (en natif, le SW est volontairement désactivé : normal)
  if(estNatif){
    L.push('Service Worker : désactivé en app native (normal) — push via plugin natif');
  } else if('serviceWorker' in navigator){
    try {
      var regs = await navigator.serviceWorker.getRegistrations();
      L.push('Service Worker enregistré : ' + (regs && regs.length ? (regs.length+' ✔') : 'AUCUN'));
      L.push('SW actif (contrôleur) : ' + (navigator.serviceWorker.controller ? 'oui' : 'pas encore'));
    } catch(e){ L.push('Service Worker : erreur (' + (e&&e.message||e) + ')'); }
  } else { L.push('Service Worker : NON supporté'); }

  // 3) Abonnement au push
  if(estNatif){
    // En natif, l'abonnement passe par le plugin OneSignal natif (native-bridge.js),
    // pas par le Web SDK. On lit l'état exposé par le pont s'il est présent.
    var pont = (typeof window.mobileaLinkPush === 'function');
    L.push('Pont natif (native-bridge.js) : ' + (pont ? 'chargé ✔' : 'ABSENT'));
    try {
      var nid = window.mobileaPushId || window._mobileaPushId || (window.mobileaPushState && window.mobileaPushState().id);
      L.push('Abonnement push natif : ' + (nid ? ('oui (id '+String(nid).slice(0,8)+'…)') : 'inconnu — voir OneSignal (clé APNs iOS)'));
    } catch(e){ L.push('Abonnement push natif : inconnu'); }
  } else {
    try {
      if(window.OneSignal && OneSignal.User && OneSignal.User.PushSubscription){
        var opted = OneSignal.User.PushSubscription.optedIn;
        var osid  = OneSignal.User.PushSubscription.id;
        L.push('OneSignal abonné : ' + (opted?'oui':'NON') + (osid?(' (id '+String(osid).slice(0,8)+'…)'):' (pas d\'id)'));
      } else {
        L.push('OneSignal : SDK non chargé (bloqué, hors ligne, ou non initialisé)');
      }
    } catch(e){ L.push('OneSignal : erreur (' + (e&&e.message||e) + ')'); }
  }

  // 4) Appel RÉEL du Worker push (bout en bout) — ciblé sur moi si chauffeur,
  //    sinon sur le staff. Montre le vrai statut HTTP + la réponse du serveur.
  var cible = null, tag = null;
  if(window.SESSION && SESSION.role==='chauffeur' && SESSION.chauffeurId) cible = [SESSION.chauffeurId];
  else tag = { key:'role', value:'staff' };
  try {
    var r = await sendPushNotification('MOBILEA — Test diagnostic', 'Test ' + (new Date()).toLocaleTimeString('fr-FR'), null, cible, tag);
    if(r){
      L.push('Worker push (' + ONESIGNAL_PROXY.replace('https://','') + ') : ' + (r.ok?('OK ' + (r.status||'')):('ÉCHEC ' + (r.status||'injoignable'))));
      if(r.body) L.push('Réponse serveur : ' + r.body);
    } else { L.push('Worker push : pas de réponse'); }
  } catch(e){ L.push('Worker push : exception (' + (e&&e.message||e) + ')'); }

  // 5) Notification locale de test (visible hors app si permission accordée)
  try {
    if(support && Notification.permission==='granted'){
      var opts = { body:'Si vous voyez ceci hors de l\'app, la notification locale fonctionne.', icon:'/icons/chauffeur-192.png', badge:'/icons/chauffeur-192.png', tag:'notif-diag', renotify:true, vibrate:[120,60,120] };
      if(navigator.serviceWorker && navigator.serviceWorker.ready){
        navigator.serviceWorker.ready.then(function(reg){ try{ reg.showNotification('MOBILEA — Test diagnostic', opts); }catch(e){ try{ new Notification('MOBILEA — Test diagnostic', opts); }catch(_){} } });
      } else { try{ new Notification('MOBILEA — Test diagnostic', opts); }catch(e){} }
    }
  } catch(e){}

  if(box){
    box.innerHTML = L.map(function(x){
      var warn = /\bNON\b|AUCUN|ÉCHEC|non délivr|erreur|exception|0 destinataire|aucun appareil|refus|BLOQ|denied|non \(nav|SDK non|pas encore|pas d'id|injoignable/i.test(x);
      return '<div style="'+(warn?'color:#dc2626;font-weight:700':'')+'">• '+esc(x)+'</div>';
    }).join('');
  }
  try { majEtatNotif(); } catch(e){}
};

// Bandeau d'alerte (admin/dispatch) : chauffeurs entrés dans la zone 7 km.
// Affiche un bandeau flottant + déclenche une notification push une fois.
function renderAlertesZone() {
  if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch')) return;
  const enZone = chActifs().filter(c => c.dansZoneAlerte === true && c.zoneAlerte);
  // Bandeau visuel retiré : on ne garde que la notification système.
  var _oldBar = document.getElementById('zone-alerte-bar');
  if(_oldBar) _oldBar.remove();
  if(!enZone.length) return;

  // Alerte affichée UNE SEULE FOIS par entrée en zone, et seulement si elle est
  // RÉCENTE. Avant : la fiche chauffeur gardait « dansZoneAlerte » d'une vieille
  // entrée (chauffeur déconnecté depuis des semaines) et la mémoire « déjà vu »
  // était perdue à chaque ouverture de l'app → l'alerte revenait à chaque fois.
  const MAX_AGE_MS = 30 * 60 * 1000; // une alerte de plus de 30 min est périmée
  let vus = {};
  try { vus = JSON.parse(localStorage.getItem('mobilea_zone_vus') || '{}') || {}; } catch(e){ vus = {}; }
  const now = Date.now();
  // Purge des marqueurs de plus de 2 jours
  Object.keys(vus).forEach(k => { if(!(now - vus[k] < 2*86400000)) delete vus[k]; });
  let change = false;
  enZone.forEach(c => {
    const at = c.zoneAlerte.at ? new Date(c.zoneAlerte.at).getTime() : NaN;
    if(isNaN(at) || (now - at) > MAX_AGE_MS) return;        // alerte périmée → ignorée
    const key = c._id + '_' + c.zoneAlerte.at;
    if(vus[key] || window['zonepush_' + key]) return;        // déjà affichée
    vus[key] = now; window['zonepush_' + key] = true; change = true;
    const nom = (c.prenom||'')+(c.nom?' '+c.nom:'');
    try {
      afficherNotifZone(nomMarque() + ' — Chauffeur en approche', nom + ' entre dans la zone — arrive dans ~' + c.zoneAlerte.etaMin + ' min');
    } catch(e){}
  });
  if(change) { try { localStorage.setItem('mobilea_zone_vus', JSON.stringify(vus)); } catch(e){} }
}

// Transferts proposés par un gérant au réseau (creePar==='gerant') : ce sont
// des courses de la société du gérant (facturées gérant ↔ chauffeur), PAS de
// MOBILEA. Pour l'admin/dispatch, on les sort de D.courses (donc de tous les
// calculs de CA, dashboard, facturation, rapports) et on les met de côté dans
// D.coursesGerant, affichés sur une page dédiée « Transferts gérants ».
// IDEMPOTENTE : on peut l'appeler autant de fois qu'on veut. Après un
// chargement COMPLET (window._coursesFresh), la liste gérant est remplacée ;
// sinon (écoute temps réel, carte, navigation…) on FUSIONNE, pour ne jamais
// vider la page « Transferts gérants » quand D.courses est déjà filtré.
function _splitGerantCourses(){
  try {
    if(!(window.SESSION && (SESSION.role==='admin' || SESSION.role==='dispatch'))){ D.coursesGerant = D.coursesGerant||[]; return; }
    var all = D.courses || [];
    var ger = all.filter(function(c){ return c && c.creePar==='gerant'; });
    if(window._coursesFresh){
      D.coursesGerant = ger;
      window._coursesFresh = false;
    } else if(ger.length){
      var parId = {};
      (D.coursesGerant||[]).forEach(function(c){ if(c && c._id) parId[c._id] = c; });
      ger.forEach(function(c){ if(c && c._id) parId[c._id] = c; });
      D.coursesGerant = Object.keys(parId).map(function(k){ return parId[k]; });
    } else {
      D.coursesGerant = D.coursesGerant || [];
    }
    if(ger.length) D.courses = all.filter(function(c){ return !(c && c.creePar==='gerant'); });
  } catch(e){ D.coursesGerant = D.coursesGerant||[]; }
}

function renderAll() {
  try { fileAppliquerTout(); } catch(e){}
  // Séparer les transferts gérant AVANT tout rendu/calcul (CA non faussé).
  _splitGerantCourses();
  // Priorité à l'écran actuellement affiché : on le rend d'abord pour que
  // l'utilisateur voie ses données immédiatement, puis on rend le reste juste
  // après (sans bloquer le premier affichage).
  const prioritaires = [renderDispatch, renderMesCourses, renderDash];
  const autres = [renderChauffeurs, renderClients,
    renderTarifs, renderFact, populateInvoiceSelects, renderVehicules,
    renderRapports, renderHistorique, renderPlanning, renderComptes,
    renderConvList, renderDirigeant, renderReservations, renderRevenus,
    renderAgenda, renderComptesClients, renderClientPortal,
    renderTransfertsGerants,
    updateBadges, buildDriverSelects];
  prioritaires.forEach(fn => { try { fn(); } catch(e) { console.error((fn.name||'')+' error:', e); if(window._diagShow) window._diagShow((fn.name||'?')+' PLANTÉ: '+(e&&(e.stack||e.message||e))); } });
  try { renderAlertesZone(); } catch(e){}
  try { if(typeof renderGeofenceZones==='function') renderGeofenceZones(); } catch(e){}
  try { if(typeof renderPromos==='function') renderPromos(); } catch(e){}
  // Filet de sécurité : réparer les chauffeurUid manquants sur les courses
  // actives (évite les PERMISSION_DENIED côté chauffeur). Non bloquant.
  try { if(typeof reparerChauffeurUidAuto==='function') reparerChauffeurUidAuto(); } catch(e){}
  // Compteur de courses en attente de resynchronisation LogiPax (Paramètres).
  try {
    const el = document.getElementById('lgpx-pending');
    if(el) {
      const n = (D.courses||[]).filter(c => c.logipaxARelancer === true || (c.logipaxSynced === false && c.logipaxErreur)).length;
      el.textContent = n ? ('· ' + n + ' course(s) en attente') : '· tout est synchronisé ✓';
      el.style.color = n ? 'var(--orange)' : 'var(--green)';
    }
  } catch(e){}
  // Le reste est rendu juste après, laissant le navigateur peindre l'écran d'abord.
  // c68 : pour l'admin / dispatch, une grande page cachée n'est pas reconstruite ; elle l'est à son ouverture (gp).
  const _staff68 = !!(SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch'));
  const _pageCachee68 = function(fn) {
    if(!_staff68) return false;
    const nom = fn === renderHistorique ? 'historique' : fn === renderChauffeurs ? 'chauffeurs' : fn === renderRapports ? 'rapports' : fn === renderPlanning ? 'planning' : fn === renderFact ? 'facturation' : '';
    if(!nom) return false;
    const pg = document.getElementById('page-' + nom);
    return !!(pg && !pg.classList.contains('on'));
  };
  setTimeout(() => {
    autres.forEach(fn => { if(_pageCachee68(fn)) return; try { fn(); } catch(e) { console.error((fn.name||'')+' error:', e); if(window._diagShow) window._diagShow((fn.name||'?')+' PLANTÉ: '+(e&&(e.stack||e.message||e))); } });
  }, 0);
}

// ── AUTH ──
function checkSession() {
  const s = localStorage.getItem(ADMIN_KEY);
  if (s) {
    try {
      const d = JSON.parse(s);
      SESSION = d;
      if (sessionExpiree()) {
        // Session restée trop longtemps sans activité : on ne la rouvre pas.
        const etaitChauffeur = d && d.role === 'chauffeur';
        SESSION = null; window._sessionExpireeAuDemarrage = true;
        try { localStorage.removeItem(ADMIN_KEY); localStorage.removeItem(SESSION_ACTIVITE_CLE); viderCacheOffline(); } catch(e2) {}
        (async function(){
          try { if (window._fbAuthReady) await Promise.race([window._fbAuthReady, new Promise(r=>setTimeout(r,6000))]); } catch(e3) {}
          let n = 0; while (!window.fbAuth && n < 30) { await new Promise(r=>setTimeout(r,200)); n++; }
          try { if (etaitChauffeur && window.fbAuth && window.fbAuth.currentUser) { appareilLiberer(); await new Promise(r=>setTimeout(r,1500)); } } catch(e4) {}
          try { if (window.fbAuth && !SESSION) await window.fbAuth.signOut(); } catch(e5) {}
        })();
        setTimeout(function(){ try { showToast('Session expirée — reconnexion nécessaire', true); } catch(e6) {} }, 800);
        return false;
      }
      return true;
    } catch(e) {}
  }
  return false;
}

window.doAdminLogin = async function() {
  const email = (document.getElementById('l-email')?.value||'').trim();
  const pass = document.getElementById('l-pass').value;
  const err = document.getElementById('l-err');
  err.textContent = '';
  if (!pass) { err.textContent = 'Mot de passe requis'; return; }

  // Rate limiting (Worker Cloudflare + fallback local)
  const rl = await checkLoginRateLimit('admin_'+email);
  if(rl.blocked) { err.textContent = rl.message || `Trop de tentatives. Réessayez dans ${Math.ceil(rl.waitSec/60)} min.`; logSecurityEvent('login_blocked',{role:'admin',email}); return; }

  // NOUVELLE MÉTHODE : Firebase Authentication (email + mot de passe)
  if (email) {
    let tries = 0;
    while (!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
    if (!window.fbAuth) { err.textContent = 'Service d\'authentification non disponible. Vérifiez votre connexion.'; return; }
    try {
      await window.fbAuth.signInWithEmailAndPassword(email, pass);
      // SÉCURITÉ (séparation des rôles) : si cet email est un compte CHAUFFEUR
      // et n'est PAS un compte admin/dispatch, on refuse l'accès à l'espace
      // admin/dispatch (il doit utiliser l'espace chauffeur).
      try {
        const _emN = (email||'').toLowerCase().trim();
        const [_staff, _chauf] = await Promise.all([fbGet('dispatch_accounts'), fbGet('chauffeurs')]);
        const estStaff = (_staff||[]).some(a => (a.email||'').toLowerCase().trim() === _emN);
        const estChauffeur = (_chauf||[]).some(c => (c.email||'').toLowerCase().trim() === _emN);
        if(estChauffeur && !estStaff) {
          try { await window.fbAuth.signOut(); } catch(e){}
          err.textContent = 'Cet email est un compte chauffeur. Utilisez l\'espace chauffeur.';
          logSecurityEvent('login_wrong_portal',{attempted:'staff_but_chauffeur',email});
          return;
        }
      } catch(e) {}
      // Lire l'étiquette société (custom claims) depuis le token Firebase —
      // source infalsifiable définie côté serveur. Détermine ce que l'admin voit.
      let orgId = 'mobilea', superAdmin = false;
      try {
        const tok = await window.fbAuth.currentUser.getIdTokenResult(true);
        orgId = tok.claims.orgId || 'mobilea';
        superAdmin = tok.claims.superAdmin === true;
      } catch(e) {}
      // Identité réelle de l'admin connecté : on récupère son vrai UID Firebase
      // et son nom depuis dispatch_accounts (par uid, sinon par email). Sans ça,
      // tous les admins s'affichaient sous le même nom codé en dur.
      const realUid = (window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || 'admin';
      let adminName = email.split('@')[0];
      try {
        const accs = await fbGet('dispatch_accounts') || [];
        const me = accs.find(a => a.uid === realUid)
                || accs.find(a => (a.email||'').toLowerCase() === email.toLowerCase())
                || accs.find(a => (a.user||'').toLowerCase() === email.toLowerCase());
        if(me) {
          adminName = me.nom || me.prenom || me.user || adminName;
          // Rattacher l'UID Firebase au compte s'il manque (facilite les prochaines fois)
          if(!me.uid && me._id) { try { await fbUpdate('dispatch_accounts', me._id, { uid: realUid }); } catch(e){} }
        }
      } catch(e) {}
      SESSION = { role:'admin', name:adminName, uid:realUid, email, orgId, superAdmin };
      localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true);
      logSecurityEvent('login_success',{role:'admin',email});
      clearLoginAttempts('admin_'+email); // efface le compteur rate-limit
      resetSessionTimeout();
      startApp();
      return;
    } catch(e) {
      const rec = await recordLoginAttempt('admin_'+email);
      logSecurityEvent('login_failed',{role:'admin',email,error:e.code});
      // Si le Worker a basculé en "blocked" après cet échec, on affiche SON message
      if(rec && rec.blocked) {
        err.textContent = rec.message || 'Trop de tentatives. Réessayez plus tard.';
        return;
      }
      if(e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found') {
        err.textContent = (rec && rec.warning) ? ('Email ou mot de passe incorrect. ' + rec.warning) : 'Email ou mot de passe incorrect';
      } else if(e.code === 'auth/too-many-requests') {
        err.textContent = 'Trop de tentatives. Réessayez plus tard.';
      } else {
        err.textContent = 'Erreur de connexion';
      }
      return;
    }
  }

  // ANCIENNE MÉTHODE DÉSACTIVÉE — Connexion sécurisée par email obligatoire
  // L'ancien système (mot de passe simple sans email) est désactivé pour raison de sécurité
  err.textContent = 'Saisissez votre email pour vous connecter de manière sécurisée';
};

// Réinitialisation du mot de passe admin par email
window.resetAdminPassword = async function() {
  const email = (document.getElementById('l-email')?.value||'').trim();
  const err = document.getElementById('l-err');
  if(!email) { err.textContent = 'Saisissez votre email d\'abord'; return; }
  if(!window.fbAuth) { err.textContent = 'Service non disponible'; return; }
  try {
    await mdpEnvoyerLien(email);
    try { localStorage.setItem('mobilea_dernier_email', email); } catch(_) {}
    err.style.color = 'var(--green)';
    err.textContent = '✓ Email envoyé à ' + email + MDP_TXT_ENVOI;
  } catch(e) {
    err.style.color = '';
    err.textContent = e && e.code === 'mobilea/cooldown' ? 'Un e-mail vient déjà de partir : attendez 1 minute et vérifiez vos spams.' : 'Erreur de connexion';
  }
};

window.doDispatchLogin = async function() {
  const user = document.getElementById('d-user').value.trim();
  const pass = document.getElementById('d-pass').value;
  const err = document.getElementById('d-err');
  err.style.color = '';
  err.textContent = '';
  if (!user || !pass) { err.textContent = 'Identifiant et mot de passe requis'; return; }

  // NOUVELLE MÉTHODE : si l'identifiant ressemble à un email → Firebase Auth
  if (user.includes('@')) {
    let tries = 0;
    while (!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
    if (window.fbAuth) {
      // Limitation des tentatives (même compteur que la connexion admin).
      const rlD = await checkLoginRateLimit('admin_'+user);
      if (rlD.blocked) { err.textContent = rlD.message || 'Trop de tentatives. Réessayez plus tard.'; return; }
      try {
        try { await window.fbAuth.signInWithEmailAndPassword(user, pass); }
        catch (eC) { if (eC && (eC.code === 'auth/invalid-credential' || eC.code === 'auth/wrong-password' || eC.code === 'auth/user-not-found')) { try { await recordLoginAttempt('admin_'+user); } catch (e2) {} } throw eC; }
        clearLoginAttempts('admin_'+user);
        // Récupérer le rôle depuis la base (le compte dispatch contient le rôle)
        const accounts = await fbGet('dispatch_accounts');
        const acc = accounts.find(a => (a.email||'').toLowerCase() === user.toLowerCase());
        // SÉCURITÉ : sans compte staff correspondant, on REFUSE. Firebase Auth
        // est partagé entre tous les rôles : un chauffeur/client dont les
        // identifiants sont valides ne doit PAS obtenir un accès dispatch.
        if(!acc) {
          try { await window.fbAuth.signOut(); } catch(e){}
          err.textContent = 'Ce compte n\'a pas accès à l\'espace admin/dispatch.';
          logSecurityEvent('login_wrong_portal',{attempted:'dispatch',email:user});
          return;
        }
        // VÉRIF BLOCAGE
        if(acc && acc.blocked) {
          err.style.color = '#dc2626';
          err.textContent = '🚫 Votre accès a été bloqué. Contactez l\'administrateur.';
          logSecurityEvent('login_blocked_by_admin',{role:'dispatch',email:user});
          return;
        }
        // Enregistrer le vrai UID Firebase sur le compte staff (pour les règles
        // de sécurité côté serveur). Ne s'exécute qu'une fois, si absent/différent.
        try {
          const realUid = window.fbAuth.currentUser?.uid;
          if(realUid && acc._id && acc.uid !== realUid) {
            await fbUpdate('dispatch_accounts', acc._id, { uid: realUid });
          }
        } catch(e) {}
        const role = acc && acc.role === 'admin' ? 'admin' : 'dispatch';
        SESSION = { role, name: acc?.nom || user.split('@')[0], uid: 'dispatch_'+(acc?._id||user), email:user, canAddDrivers: acc?.role === 'admin' || !!acc?.canAddDrivers, canAssignVans: acc?.role === 'admin' || !!acc?.canAssignVans };
        localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true);
        logSecurityEvent('login_success',{role:'dispatch',email:user});
        resetSessionTimeout();
        startApp();
        return;
      } catch(e) {
        if(e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found') {
          err.textContent = 'Email ou mot de passe incorrect';
        } else if(e.code === 'auth/too-many-requests') {
          err.textContent = 'Trop de tentatives. Réessayez plus tard.';
        } else {
          err.textContent = 'Erreur de connexion';
        }
        return;
      }
    }
  }

  // ANCIENNE MÉTHODE DÉSACTIVÉE — elle comparait des mots de passe stockés en
  // clair dans dispatch_accounts. Connexion par email (Firebase Auth) obligatoire.
  err.textContent = 'Saisissez votre email pour vous connecter de manière sécurisée';
};

// Ancien système PIN supprimé — connexion par email uniquement

// NOUVELLE connexion chauffeur : email + mot de passe (Firebase Auth) + GPS obligatoire
window.doChauffeurLogin = async function() {
  const err = document.getElementById('chl-err');
  try {
    await _doChauffeurLoginInner(err);
  } catch(ex) {
    // Filet de sécurité : si quoi que ce soit plante de façon inattendue,
    // on l'affiche au lieu de laisser le bouton "ne rien faire".
    console.error('doChauffeurLogin erreur inattendue:', ex);
    if(err) { err.style.color = '#dc2626'; err.textContent = 'Erreur inattendue. Réessayez ou contactez le support.'; }
  }
};

async function _doChauffeurLoginInner(err) {
  const email = (document.getElementById('chl-email')?.value||'').trim();
  const pass = document.getElementById('chl-pass')?.value||'';
  if(!err) { console.warn('doChauffeurLogin: élément chl-err introuvable'); return; }
  err.style.color = '';
  err.textContent = '';
  if(!email || !pass) { err.textContent = 'Email et mot de passe requis'; return; }

  // Rate limiting (Worker Cloudflare + fallback local)
  const rl = await checkLoginRateLimit('chauffeur_'+email);
  if(rl.blocked) { err.textContent = rl.message || `Trop de tentatives. Réessayez dans ${Math.ceil(rl.waitSec/60)} min.`; logSecurityEvent('login_blocked',{role:'chauffeur',email}); return; }

  // Attendre Firebase Auth
  let tries = 0;
  while(!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
  if(!window.fbAuth) { err.textContent = 'Service indisponible. Vérifiez votre connexion.'; return; }

  try {
    await window.fbAuth.signInWithEmailAndPassword(email, pass);
  } catch(ex) {
    const rec = await recordLoginAttempt('chauffeur_'+email);
    logSecurityEvent('login_failed',{role:'chauffeur',email,error:ex.code});
    if(rec && rec.blocked) { err.textContent = rec.message || 'Trop de tentatives. Réessayez plus tard.'; return; }
    if(ex.code === 'auth/invalid-credential' || ex.code === 'auth/wrong-password' || ex.code === 'auth/user-not-found') {
      err.textContent = (rec && rec.warning) ? ('Email ou mot de passe incorrect. ' + rec.warning) : 'Email ou mot de passe incorrect';
    } else if(ex.code === 'auth/too-many-requests') {
      err.textContent = 'Trop de tentatives. Réessayez plus tard.';
    } else {
      err.textContent = 'Erreur de connexion. Vérifiez vos identifiants.';
    }
    return;
  }
  // Login Firebase OK → on efface le compteur rate-limit (sera écrasé si la vérif rôle échoue)
  clearLoginAttempts('chauffeur_'+email);

  // S'assurer que la session Firebase est bien prete avant de lire la base.
  // (borne courte : n'empeche jamais la connexion de se poursuivre.)
  {
    let _wu = 0;
    while(!window.fbAuth.currentUser && _wu < 20) { await new Promise(r=>setTimeout(r,100)); _wu++; }
  }

  // Trouver le chauffeur correspondant à cet email (audit sécurité H1 : sans
  // télécharger toute la liste quand c'est possible).
  const chauf = await fbChauffeurPourConnexion(email);
  const normEmail = s => (s||'').toLowerCase().replace(/\u00a0/g,'').replace(/\s+/g,'').trim();
  const emailN = normEmail(email);
  // SÉCURITÉ (séparation des rôles) : un email d'admin/dispatch NE PEUT PAS
  // servir à se connecter en chauffeur. On refuse et on déconnecte.
  try {
    const staff = await fbGet('dispatch_accounts') || [];
    if(staff.some(a => normEmail(a.email) === emailN)) {
      try { await window.fbAuth.signOut(); } catch(e){}
      err.textContent = 'Cet email est un compte administrateur/dispatch. Utilisez l\'espace admin/dispatch, pas l\'espace chauffeur.';
      logSecurityEvent('login_wrong_portal',{attempted:'chauffeur_but_staff',email});
      return;
    }
  } catch(e) {}
  const found = chauf.find(c => normEmail(c.email) === emailN);
  if(!found) {
    // SÉCURITÉ : identifiants Firebase valides mais pas un chauffeur (ex: client
    // ou staff qui se trompe de portail). On déconnecte et on refuse.
    try { await window.fbAuth.signOut(); } catch(e){}
    err.textContent = 'Aucun chauffeur associé à cet email. Utilisez le bon espace de connexion.';
    logSecurityEvent('login_wrong_portal',{attempted:'chauffeur',email});
    return;
  }
  if(found.archived) {
    try { await window.fbAuth.signOut(); } catch(e){}
    err.style.color = '#dc2626';
    err.textContent = 'Ce compte chauffeur a été archivé. Contactez l\'administrateur.';
    return;
  }

  // VÉRIF BLOCAGE
  if(found.blocked) {
    err.style.color = '#dc2626';
    err.textContent = '🚫 Votre accès a été bloqué. Contactez l\'administrateur.';
    logSecurityEvent('login_blocked_by_admin',{role:'chauffeur',email});
    return;
  }

  // UN SEUL APPAREIL : si ce compte est déjà ouvert ailleurs, on refuse.
  try {
    if((await appareilPrendre()) === 'autre') {
      try { await window.fbAuth.signOut(); } catch(e){}
      err.style.color = '#dc2626';
      err.textContent = '🔒 Ce compte est déjà connecté sur un autre appareil. Déconnectez-le d\'abord, ou demandez à l\'administrateur de libérer le compte.';
      logSecurityEvent('login_autre_appareil',{role:'chauffeur',email});
      return;
    }
    window._apVerifAt = Date.now();
  } catch(e) {}

  // Enregistrer le vrai UID Firebase sur la fiche chauffeur (pour les règles
  // de sécurité côté serveur). Ne s'exécute qu'une fois, si absent/différent.
  try {
    const realUid = window.fbAuth.currentUser?.uid;
    if(realUid && found._id && found.uid !== realUid) {
      await fbUpdate('chauffeurs', found._id, { uid: realUid });
    }
    // Enregistrer aussi /roles/<uid> = "chauffeur" si manquant. Sans cette
    // entrée, les règles Firebase refusent la lecture de /courses et le
    // chauffeur voit un écran vide ("Firebase : 0 courses"). On évite ainsi
    // d'avoir à le faire manuellement pour chaque nouveau chauffeur.
    if(realUid) {
      try {
        const token = await window.fbAuth.currentUser.getIdToken();
        const rUrl = FB_URL + '/roles/' + realUid + '.json?auth=' + encodeURIComponent(token);
        const existing = await fetch(rUrl).then(r => r.ok ? r.json() : null).catch(() => null);
        if(existing !== 'chauffeur' && existing !== 'admin' && existing !== 'dispatch' && existing !== 'ia_robot') {
          // Pas encore de rôle (null) ou valeur inattendue : on écrit "chauffeur".
          // On ne touche jamais à un rôle élevé (admin/dispatch) déjà en place.
          await fetch(rUrl, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify('chauffeur') });
        }
      } catch(e) { /* silencieux : si les règles l'empêchent, l'admin le fera */ }
    }
  } catch(e) {}

  // La position est demandée mais N'EST PAS obligatoire pour se connecter :
  // Apple refuse qu'une app bloque l'accès si l'utilisateur n'autorise pas la
  // localisation. On connecte donc dans tous les cas ; si la position est
  // disponible on l'enregistre, sinon on se connecte quand même (le chauffeur
  // pourra l'activer plus tard, elle sert au suivi en temps réel).
  const finaliserConnexion = async (pos) => {
    if(window.__loginDone) return;   // garde : une seule fois
    window.__loginDone = true;
    if(window.__loginGeoTimer) { clearTimeout(window.__loginGeoTimer); window.__loginGeoTimer = null; }
    SESSION = { role:'chauffeur', name:found.prenom+(found.nom?' '+found.nom:''), uid:'driver_'+found._id, chauffeurId:found._id, email, voirPrix:(found.voirPrix !== false), gerant:(found.gerant===true), gerantPro:(found.gerantPro===true), pointeuse:(found.pointeuse===true), socNom:(found.soc_nom||''),
      // ★ Menus accessibles (défaut true pour compat ascendante)
      menuMesCourses: (found.menuMesCourses !== false),
      menuMesRevenus: (found.menuMesRevenus !== false),
      menuMessagerie: (found.menuMessagerie !== false),
      menuTableauBord: (found.menuTableauBord !== false),
      menuNouveauTransfert: (found.menuNouveauTransfert !== false),
      menuMesTransferts: (found.menuMesTransferts !== false),
      menuCarteChauffeurs: (found.menuCarteChauffeurs !== false),
      menuMesChauffeurs: (found.menuMesChauffeurs !== false),
      menuMesVehicules: (found.menuMesVehicules !== false) };
    window.SESSION = SESSION; // pour le pont natif OneSignal (native-bridge.js)
    localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true);
    logSecurityEvent('login_success',{role:'chauffeur',email});
    resetSessionTimeout();
    if(pos) {
      try {
        await fbUpdate('chauffeurs', found._id, {
          gps:{lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy), at:new Date().toISOString()},
          gpsActive:true
        });
      } catch(e) {}
    }
    startApp();
  };

  err.style.color = 'var(--gold)';
  err.textContent = '📍 Connexion en cours...';
  window.__loginDone = false;

  // Connexion IMMEDIATE : on n'attend plus la position pour entrer dans l'app.
  // La position est ensuite recuperee en arriere-plan et enregistree si dispo.
  finaliserConnexion(null);
  if(navigator.geolocation) {
    try {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await fbUpdate('chauffeurs', found._id, {
              gps:{lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy), at:new Date().toISOString()},
              gpsActive:true
            });
          } catch(e) {}
        },
        () => {},
        { enableHighAccuracy:true, timeout:8000, maximumAge:0 }
      );
    } catch(e) {}
  }
}

// Mot de passe oublié chauffeur
window.resetChauffeurPassword = async function() {
  const email = (document.getElementById('chl-email')?.value||'').trim();
  const err = document.getElementById('chl-err');
  if(!email) { err.style.color=''; err.textContent = 'Saisissez votre email d\'abord'; return; }
  let tries = 0;
  while(!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
  if(!window.fbAuth) { err.textContent = 'Service indisponible'; return; }
  try {
    await mdpEnvoyerLien(email);
    try { localStorage.setItem('mobilea_dernier_email', email); } catch(_) {}
    err.style.color = 'var(--green)';
    err.textContent = '✓ Email envoyé à ' + email + MDP_TXT_ENVOI;
  } catch(ex) {
    err.style.color = '';
    err.textContent = ex && ex.code === 'mobilea/cooldown' ? 'Un e-mail vient déjà de partir : attendez 1 minute et vérifiez vos spams.' : 'Erreur de connexion. Vérifiez vos identifiants.';
  }
};

// Suivi GPS continu obligatoire pour le chauffeur connecté
// ── Zone La Vallée Village (Value Retail) — alerte proximité 5 km ──────────
const LVV_PARKING = { lat: 48.8534823, lng: 2.7827221 };
const LVV_RAYON_KM = 5;
async function checkProximiteLVV(lat, lng) {
  if(!lat || !lng) return;
  // Mes courses Value Retail encore actives (acceptées / en route / sur place),
  // pas encore terminées ni déjà signalées.
  const mesCourses = (D.courses||[]).filter(c => {
    const cli = (c.client||'').toLowerCase();
    const estVR = cli.includes('value') || cli.includes('vallée') || cli.includes('vallee') || cli.includes('lvv') || cli.includes('retail');
    const aMoi = courseEstAuChauffeur(c);
    const active = ['acceptee','attribuee','en_route','sur_place','onboard'].includes(c.statut);
    return estVR && aMoi && active && !c.alerteLVVEnvoyee;
  });
  if(!mesCourses.length) return;
  const dist = distanceKm(lat, lng, LVV_PARKING.lat, LVV_PARKING.lng);
  if(dist <= LVV_RAYON_KM) {
    // Estimation simple : ~30 km/h en zone -> minutes
    const etaMin = Math.max(1, Math.round((dist / 30) * 60));
    for(const c of mesCourses) {
      try {
        await fbUpdate('courses', c._id, {
          alerteLVVEnvoyee: true,
          alerteLVV: { dist: Math.round(dist*10)/10, etaMin, at: new Date().toISOString() }
        });
      } catch(e){}
    }
  }
}

// ── GÉOFENCE MULTI-ZONES (configurable par admin/dispatch) ──────────────
// Les zones sont stockées dans Firebase sous /geofence_zones. Chaque zone :
//   { nom, lat, lng, rayonKm, delaiMin, client (optionnel), actif }
// Quand un chauffeur en service entre dans une zone active, une alerte est
// écrite sur sa fiche ; le dispatch la voit (bandeau + notification).
async function checkGeofenceZone(lat, lng) {
  if(!lat || !lng || !SESSION || SESSION.role !== 'chauffeur') return;
  const moiCh = (D.chauffeurs||[]).find(c => (c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
  if(!moiCh) return;
  const zones = (D.geofence_zones||[]).filter(z => z.actif !== false && z.lat && z.lng);
  if(!zones.length) return;

  // État actuel des zones où je me trouve (pour réarmer à la sortie).
  const dansMap = moiCh.dansZones || {};
  let nouvelleAlerte = null;
  const updates = {};

  for(const z of zones) {
    const dist = distanceKm(lat, lng, z.lat, z.lng);
    const rayon = z.rayonKm || 7;
    const dedans = dist <= rayon;
    const dejaDedans = dansMap[z._id] === true;
    if(dedans && !dejaDedans) {
      updates['dansZones/'+z._id] = true;
      // Vitesse moyenne selon le délai voulu, sinon 30 km/h.
      const etaMin = Math.max(1, Math.round((dist / 30) * 60));
      nouvelleAlerte = {
        nom: SESSION.name,
        zoneNom: z.nom || 'Zone',
        dist: Math.round(dist*10)/10,
        etaMin: etaMin,
        delaiMin: z.delaiMin || null,
        zoneClient: z.client || null,
        notifDispatch: z.notifierDispatch !== false,
        notifPartenaire: z.notifierPartenaire === true,
        at: new Date().toISOString()
      };
    } else if(!dedans && dejaDedans) {
      updates['dansZones/'+z._id] = false;
    }
  }

  if(Object.keys(updates).length) {
    try {
      const patch = {};
      Object.keys(updates).forEach(k => { patch[k] = updates[k]; });
      if(nouvelleAlerte) { patch.zoneAlerte = nouvelleAlerte; patch.dansZoneAlerte = true; }
      else if(Object.values(updates).every(v => v === false)) { patch.dansZoneAlerte = false; }
      await fbUpdate('chauffeurs', moiCh._id, patch);
      // Notification HORS APP au staff (dispatch/admin) : vraie push OneSignal,
      // reçue même app fermée / téléphone verrouillé. Déclenchée ici par le
      // chauffeur (dont l'app tourne en suivi GPS) au moment où il entre en zone.
      if(nouvelleAlerte) {
        try {
          window._zonePushSent = window._zonePushSent || {};
          var _zkey = (nouvelleAlerte.zoneNom||'') + '_' + moiCh._id;
          var _now = Date.now();
          if(!window._zonePushSent[_zkey] || (_now - window._zonePushSent[_zkey]) > 300000) {
            window._zonePushSent[_zkey] = _now;
            var _zn = nouvelleAlerte.zoneNom ? ' (' + nouvelleAlerte.zoneNom + ')' : '';
            var _titre = '🚗 Chauffeur en approche';
            var _msg = nouvelleAlerte.nom + ' entre dans la zone' + _zn + ' — arrive dans ~' + nouvelleAlerte.etaMin + ' min';
            // Dispatch / Admin
            if(nouvelleAlerte.notifDispatch !== false) notifierStaff(_titre, _msg);
            // Client partenaire associé (ex. Value Retail), si coché
            if(nouvelleAlerte.notifPartenaire && nouvelleAlerte.zoneClient){
              try { sendPushNotification(_titre, _msg, null, null, { key:'societe', value:(nouvelleAlerte.zoneClient||'').trim().toLowerCase().slice(0,40) }); } catch(e){}
            }
          }
        } catch(e){}
      }
    } catch(e){}
  }
}

// Wake Lock (écran maintenu allumé) — améliore le suivi en course car le JS
// continue de tourner tant que l'écran est actif. Utilisé par le suivi central.
async function _acquireWakeLock() {
  try {
    if('wakeLock' in navigator && !_wakeLock) {
      _wakeLock = await navigator.wakeLock.request('screen');
      _wakeLock.addEventListener('release', () => { _wakeLock = null; });
    }
  } catch(e) { /* refusé (batterie faible, onglet caché) : sans gravité */ }
}
async function _releaseWakeLock() {
  try { if(_wakeLock) { await _wakeLock.release(); _wakeLock = null; } } catch(e){}
}

// Compat : ancien nom d'appel. Délègue au suivi GPS central (watchPosition
// unique + wake lock + flush arrière-plan) pour éviter tout doublon.
function startContinuousGPS() {
  if(!SESSION || SESSION.role !== 'chauffeur') return;
  try { demarrerSuiviGPS(); } catch(e){}
}
function stopContinuousGPS() {
  try { arreterSuiviGPS(); } catch(e){}
}

// Déconnexion. La fenêtre système confirm() est bloquée dans certains
// navigateurs / vues intégrées : le bouton ne faisait alors RIEN. On utilise la
// fenêtre de confirmation de l'app (showConfirm). doLogout(true) = sans question
// (déconnexion forcée par l'admin).
window.doLogout = function(sansConfirmation) {
  if (sansConfirmation === true) return _doLogoutMaintenant();
  try {
    if (document.getElementById('conf-ov')) { showConfirm('Se déconnecter ?', 'Vous devrez saisir à nouveau votre identifiant et votre mot de passe.', _doLogoutMaintenant); return; }
  } catch(e) {}
  let ok = true; try { ok = confirm('Se déconnecter ?'); } catch(e) {}
  if (ok !== false) _doLogoutMaintenant();
};
function _doLogoutMaintenant() {
  // Un seul appareil : libérer le compte s'il est ouvert sur cet appareil.
  try { if(SESSION && SESSION.role === 'chauffeur') appareilLiberer(); } catch(e){}
  // Si chauffeur, passer hors service
  if(SESSION && SESSION.role === 'chauffeur' && _driverOnService) {
    _driverOnService = false;
    const me = D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
    if(me) fbUpdate('chauffeurs', me._id, {statut:'indisponible', gpsActive:false});
  }
  // Nettoyer la session
  try { document.body.removeAttribute('data-driver-skin'); document.body.removeAttribute('data-nuit'); } catch(e){}
  localStorage.removeItem(ADMIN_KEY);
  viderCacheOffline();
  SESSION = { role:null, name:null, uid:null };
  window._chargementEnCours = null;   // c69 : un chargement lancé avant la déconnexion ne sert pas au compte suivant
  try { clGPSync(); } catch(e){}
  // Arrêter l'écoute temps réel des courses
  try { stopCoursesListener(); } catch(e){}
  try { stopPointagesListener(); } catch(e){}
  try { stopChauffeursListener(); } catch(e){}
  try { stopMessagesListener(); } catch(e){}
  try { (window._cliEcoute||[]).forEach(function(q){ q.off(); }); window._cliEcoute = null; window._cliEcouteOK = false; } catch(e){}
  try { stopMaJourneeFallback(); } catch(e){}
  // Déconnexion Firebase Auth
  if(window.fbAuth) { try { window.fbAuth.signOut(); } catch(e){} }
  // Arrêter le GPS
  if(typeof gpsInterval !== 'undefined' && gpsInterval) { clearInterval(gpsInterval); gpsInterval=null; }
  // Arrêter les watchers
  if(window._dispatchWatchInterval) { clearInterval(window._dispatchWatchInterval); window._dispatchWatchInterval=null; }
  if(window._driverWatchInterval) { clearInterval(window._driverWatchInterval); window._driverWatchInterval=null; }
  // Arrêter le timeout session
  if(_sessionTimer) { clearTimeout(_sessionTimer); _sessionTimer=null; }
  // Ne rien laisser derrière soi : marque d'activité, données de l'onglet, données en mémoire.
  try { localStorage.removeItem(SESSION_ACTIVITE_CLE); } catch(e){}
  try { sessionStorage.clear(); } catch(e){}
  try { Object.keys(D).forEach(function(k){ if (Array.isArray(D[k])) D[k] = []; }); } catch(e){}
  try { if (typeof marqueWebRetour === 'function') marqueWebRetour(); } catch(e){}
  // Revenir au login
  document.getElementById('app').style.display = 'none';
  document.getElementById('login').style.display = 'flex';
}

function hideEmptyNavSections() {
  const nav = document.getElementById('main-nav');
  if(!nav) return;
  const children = Array.from(nav.children);
  children.forEach((el, i) => {
    if(el.classList.contains('nsec')) {
      let hasVisible = false;
      for(let j = i+1; j < children.length; j++) {
        if(children[j].classList.contains('nsec')) break;
        if(children[j].classList.contains('ni') && children[j].style.display !== 'none') {
          hasVisible = true; break;
        }
      }
      el.style.display = hasVisible ? '' : 'none';
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  MARQUE « BLACK LIMOUSINE » — même application, même base, habillée aux
//  couleurs de Black Limousine (noir & blanc). Activée par la balise
//  <meta name="mobilea-marque" content="blacklimousine"> de son fichier HTML.
//  Données séparées : seuls les comptes de la société Black Limousine (son
//  gérant, avec son espace privé, et ses chauffeurs) peuvent se connecter.
// ═══════════════════════════════════════════════════════════════════════════
function marqueApp() {
  try { const m = document.querySelector('meta[name="mobilea-marque"]'); return m ? String(m.content || '').trim().toLowerCase() : ''; }
  catch (e) { return ''; }
}
function estMarqueBL() { return marqueApp() === 'blacklimousine'; }
// Variante « Dispatch » de l'app Black Limousine (balise
// <meta name="mobilea-marque-app" content="dispatch">) : réservée au gérant.
function marqueVariante() {
  try { const m = document.querySelector('meta[name="mobilea-marque-app"]'); return m ? String(m.content || '').trim().toLowerCase() : ''; }
  catch (e) { return ''; }
}
function estMarqueBLDispatch() { return estMarqueBL() && marqueVariante() === 'dispatch'; }
// Adresse web de Black Limousine (18/12/2026, demande de Mustafa) : https://app.black-limousine.com ouvre la même
// application, à la marque Black Limousine, pour ses clients, ses chauffeurs et son gérant (variante « web » :
// les deux balises sont posées par index.html quand la page est ouverte à cette adresse).
var BL_SITE = 'https://app.black-limousine.com';
var MOBILEA_SITE = 'https://app.mobilea-app.com';
function estMarqueBLWeb() { return estMarqueBL() && marqueVariante() === 'web'; }
function socEstBL(nom) { return /black\s*-?\s*limousine/i.test(String(nom || '')); }
// Vrai quand on agit pour Black Limousine : application ou adresse Black Limousine, compte de la société
// (gérant, chauffeur) ou client de son gérant. Les liens envoyés partent alors avec l'adresse Black Limousine.
function blContexte() {
  try { if (estMarqueBL()) return true; } catch (e) {}
  try { if (SESSION && (compteBlackLimousine(SESSION) || (SESSION.isGClient && socEstBL(SESSION.socNom)))) return true; } catch (e) {}
  return false;
}
function siteBase() { return blContexte() ? BL_SITE : MOBILEA_SITE; }
// c71 : nom de marque AFFICHÉ. « Black Limousine » dans l'application, à l'adresse ou sur un compte Black Limousine ; « MOBILEA » sinon.
function nomMarque() { try { return blContexte() ? 'Black Limousine' : 'MOBILEA'; } catch (e) { return 'MOBILEA'; } }
// c72 : le nom affiché de l'assistance est décidé dans modules/messagerie.js (« MOBILEA Support » pour un chauffeur ou un
// gérant, car c'est le bureau MOBILEA qui reçoit ; nom de la marque pour un client, comme avant).
// Nom de l'application dans les réglages du téléphone : il dépend de l'application installée, pas du compte.
function nomAppReglages() { try { return estMarqueBL() ? 'Black Limousine' : 'MOBILEA Driver'; } catch (e) { return 'MOBILEA Driver'; } }
window.estMarqueBLWeb = estMarqueBLWeb; window.blContexte = blContexte; window.siteBase = siteBase;
window.nomMarque = nomMarque; window.nomAppReglages = nomAppReglages;
// Adresse web : après la déconnexion d'un client, l'écran de connexion reprend l'habillage commun
// (sinon le compte suivant ouvert dans le même onglet garderait les masquages de l'espace client).
function marqueWebRetour() {
  if (!estMarqueBLWeb()) return;
  try { document.documentElement.classList.remove('gc-mode', 'gc-prix', 'gc-part', 'gc-carte'); } catch (e) {}
  const txt = function(sel, t){ document.querySelectorAll(sel).forEach(function(e){ e.textContent = t; }); };
  txt('#login .llogo .sub', 'Chauffeur privé'); txt('.sb-sub', 'Chauffeur privé');
  try { document.title = 'Black Limousine'; } catch (e) {}
}
window.marqueWebRetour = marqueWebRetour;
function compteBlackLimousine(s) {
  return !!(s && s.role === 'chauffeur' && /black\s*-?\s*limousine/i.test(String(s.socNom || '')));
}
function marqueAppliquer() {
  if (!estMarqueBL()) return;
  const html = document.documentElement;
  if (html.classList.contains('marque-bl')) return;
  html.classList.add('marque-bl');
  const web = estMarqueBLWeb();
  if (web) html.classList.add('marque-bl-web');
  if (!document.getElementById('bl-style')) {
    const st = document.createElement('style');
    st.id = 'bl-style';
    st.textContent = [
      'html.marque-bl{--gold:#111111;--gold2:#3a3a3a;--gold-dim:rgba(0,0,0,0.08);--gold-glow:rgba(0,0,0,0.04)}',
      'html.marque-bl #loading,html.marque-bl #login{background:#000!important}',
      'html.marque-bl #loading .ld-ring{border-color:#333;border-top-color:#fff}',
      'html.marque-bl #loading div{color:#fff!important}',
      'html.marque-bl #login .llogo .brand{color:#fff!important;letter-spacing:3px}',
      'html.marque-bl #login .llogo .sub{color:#bdbdbd!important}',
      'html.marque-bl #login .llogo a,html.marque-bl #rgpd-login-footer{color:#9e9e9e!important}',
      'html.marque-bl .sb-brand{letter-spacing:2px}',
      'html.marque-bl #bl-logo{width:150px;height:150px;display:block;margin:0 auto 12px;border-radius:28px;object-fit:cover}',
      // adresse web et app client : inscription libre depuis le 21/12/2026 (c44) ; les clients restent rangés chez le gérant Black Limousine
      'html.marque-bl-web #login .llogo{margin-bottom:20px}',
      'html.marque-bl-web #bl-logo{width:132px;height:132px}',
      'html.marque-bl-web #lt-client{order:-1}',
      // boutons principaux en noir (le style général les peint en doré, quelle que soit la marque)
      'html.marque-bl-web body:not([data-driver-skin="premium"]) .btn-p{background:linear-gradient(180deg,#2b2b2b,#111111)!important;color:#fff!important;box-shadow:0 1px 2px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.12)!important}'
    ].join('\n');
    (document.head || document.body).appendChild(st);
  }
  const txt = function(sel, t){ document.querySelectorAll(sel).forEach(function(e){ e.textContent = t; }); };
  const dsp = estMarqueBLDispatch();
  const sousTitre = dsp ? 'Dispatch' : 'Chauffeur privé';
  txt('#login .llogo .brand', 'BLACK LIMOUSINE');
  txt('#login .llogo .sub', sousTitre);
  txt('.sb-brand', 'BLACK LIMOUSINE');
  txt('.sb-sub', sousTitre);
  try {
    const ld = document.querySelectorAll('#loading > div:not(.ld-ring)');
    if (ld[0]) ld[0].textContent = 'BLACK LIMOUSINE';
    if (ld[1]) ld[1].textContent = sousTitre;
  } catch (e) {}
  const brand = document.querySelector('#login .llogo .brand');
  if (brand && !document.getElementById('bl-logo')) {
    const img = document.createElement('img');
    img.id = 'bl-logo'; img.src = 'icons/bl-logo.png'; img.alt = 'Black Limousine';
    brand.parentNode.insertBefore(img, brand);
  }
  const pied = document.getElementById('rgpd-login-footer');
  if (pied) pied.innerHTML = 'En vous connectant, vous acceptez notre <a href="' + (web ? '' : 'https://app.mobilea-app.com') + '/privacy-black-limousine.html" target="_blank" style="text-decoration:underline">politique de confidentialité</a>.<br>Black Limousine · 28 rue Paul Barennes, 77100 Meaux';
  try {
    const t = document.querySelector('#pane-chauffeur > div');
    if (t && /Connexion Chauffeur/.test(t.textContent)) t.textContent = 'Connexion';
    const t2 = t && t.nextElementSibling;
    if (t2 && /Email et mot de passe/.test(t2.textContent)) t2.textContent = dsp ? 'Gérant Black Limousine — email et mot de passe' : 'Gérant ou chauffeur Black Limousine — email et mot de passe';
  } catch (e) {}
  try { document.title = dsp ? 'Black Limousine — Dispatch' : (web ? 'Black Limousine' : 'Black Limousine — Chauffeur privé'); } catch (e) {}
  if (web) {
    // Adresse web : confidentialité, couleur de barre, nom et icône d'écran d'accueil de Black Limousine.
    try { window.MOBILEA_PRIVACY_URL = '/privacy-black-limousine.html'; } catch (e) {}
    try { document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){ m.setAttribute('content', '#000000'); }); } catch (e) {}
    try { document.querySelectorAll('meta[name="apple-mobile-web-app-title"],meta[name="application-name"]').forEach(function(m){ m.setAttribute('content', 'Black Limousine'); }); } catch (e) {}
    try { document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(function(l){ l.setAttribute('href', 'icons/bl-180.png'); }); } catch (e) {}
  }
}
window.estMarqueBL = estMarqueBL;
window.compteBlackLimousine = compteBlackLimousine;
window.marqueAppliquer = marqueAppliquer;
// Dans l'app Black Limousine, un compte qui n'est pas de la société Black
// Limousine est refusé : il ne doit voir ni les données de MOBILEA, ni celles
// d'une autre société.
function marqueRefuserCompte() {
  if (!estMarqueBL()) return false;
  const estBL = compteBlackLimousine(SESSION);
  const estGerantBL = estBL && (SESSION.gerant === true || SESSION.gerantPro === true);
  // App Dispatch : gérant seulement. App chauffeur : gérant et chauffeurs.
  if (estMarqueBLDispatch() ? estGerantBL : estBL) return false;
  // Adresse web : aussi les clients du gérant Black Limousine (leur espace client).
  if (estMarqueBLWeb() && SESSION && SESSION.isGClient && socEstBL(SESSION.socNom)) return false;
  try { _doLogoutMaintenant(); } catch (e) {}
  const msg = (estBL && estMarqueBLDispatch())
    ? 'Black Limousine Dispatch est réservée au gérant. Chauffeurs : utilisez l\'application Black Limousine.'
    : (estMarqueBLWeb() ? 'Ce compte n\'appartient pas à Black Limousine.' : 'Ce compte n\'appartient pas à Black Limousine. Utilisez l\'application MOBILEA.');
  try {
    const box = document.querySelector('#login .lbody');
    let el = document.getElementById('bl-refus');
    if (!el && box) { el = document.createElement('div'); el.id = 'bl-refus'; el.style.cssText = 'background:#fdecea;color:#b71c1c;border-radius:8px;padding:10px 12px;font-size:13px;font-weight:600;margin-bottom:12px'; box.insertBefore(el, box.firstChild); }
    if (el) el.textContent = msg;
  } catch (e) {}
  try { showToast(msg, true); } catch (e) {}
  return true;
}
window.marqueRefuserCompte = marqueRefuserCompte;
window.estMarqueBLDispatch = estMarqueBLDispatch;
// App Black Limousine Dispatch : à l'ouverture, aller directement sur
// « Mon dispatch » du gérant (ou son tableau de bord à défaut).
function marqueAccueil() {
  // c60 : application unique Black Limousine (variante « web ») — le gérant arrive lui aussi sur « Mon dispatch ».
  let gerantWeb = false;
  try { gerantWeb = estMarqueBLWeb() && !!SESSION && SESSION.role === 'chauffeur' && (SESSION.gerant === true || SESSION.gerantPro === true); } catch (e) {}
  if (!estMarqueBLDispatch() && !gerantWeb) return;
  let n = 0;
  const essai = function() {
    const b = document.querySelector('#main-nav .ni[data-p="gerant-agenda"]') || document.querySelector('#main-nav .ni[data-p="gerant-dashboard"]');
    if (b && b.offsetParent !== null) { try { b.click(); } catch (e) {} return; }
    if (++n < 20) setTimeout(essai, 500);
  };
  setTimeout(essai, 800);
}

// ── GARDE-FOU GÉNÉRAL (14/12/2026) ─────────────────────────────────────────
// Des parties de l'application sont dans des fichiers séparés (dossier modules/).
// Si l'un d'eux n'a pas pu se charger, rien ne plante au démarrage et rien ne se
// voit : un écran casserait plus tard, sans explication. Au démarrage, pour TOUS
// les comptes, on vérifie donc que chaque module est bien là. S'il en manque un,
// on recharge l'app UNE fois, puis on prévient si le problème persiste.
// Pour chaque module : deux fonctions témoins (la première et la dernière du fichier).
// À CHAQUE NOUVEAU MODULE : ajouter sa ligne ici (le test de non-régression le vérifie).
var MODULES_TEMOINS = {
  'tableaux-de-bord': ['renderDash', 'confirmReservation'],
  'dispatch-vues': ['isArrival', 'geTogglePaxPresence'],
  'dispatch-actions': ['gePaxSel', 'openCourseModal'],
  'course-prix': ['extractDept', '_saveCourseForce'],
  'chauffeurs-vehicules': ['renderChauffeurs', 'renderSoustraitants'],
  'documents': ['docsDestinataires', 'docsRefusOK'],
  'bilan-carbone': ['co2Num', 'co2BilanExporter'],
  'facturation-rapports': ['populateInvoiceSelects', 'showMorningRecap'],
  'app-chauffeur': ['openDriverEarnings', 'autoStartGPS'],
  'messagerie': ['ouvrirNouvelleConv', '_getMsgRecipientExtIds'],
  'attribution-auto': ['checkAutoDispatchFallback', 'showNewCourseToast'],
  'dispatch-selection': ['onAgendaChkChange', 'openAssignFromEdit'],
  'portail-client': ['computeCancellationFee', 'openClientBooking'],
  'tarification': ['getZones', 'sendBroadcastChauffeurs'],
  'reservation-immediate': ['geocodeAddress', 'loadImmediateSetting'],
  'cartes-gps': ['buildDriverMarkerHtml', 'renderHistMC'],
  'sms': ['getSMSTemplate', 'doSendSMSFromPopup'],
  'historique-reglages': ['histoLogCourses', 'startClock'],
  'rapport-vitesse':   ['vrP2', 'vrImprimer'],
  'export-transferts': ['xtP2', 'xtBoutonClient'],
  'gerant-prive':      ['gUid', 'gExporterFichier'],
  'gerant-excel':      ['gxXlsx', 'gpaEnregistrer'],
  'stripe-abonnements': ['stripeApi', 'gPageRendre'],
  'messagerie-gerant': ['gmFil', 'gmEnvoyer'],
  'droits-chauffeur':  ['chDroitsVerifier', 'chDroitsSync'],
  'outils-divers':     ['partenairesReparer', 'pacCacher'],
  'gestion-paie':      ['rgP2', 'rgFraisChauffeur'],
  'rapport-ca':        ['rcD', 'rcExporter'],
  'import-excel':      ['impClientsListe', 'importExcel'],
  'securite-rgpd':     ['_srEsc', 'gpsPurgeRgpd'],
  'espace-securite':   ['secuNorm', 'checkArriveeSecurite'],
  'espace-gerant':     ['estZoneChessy', 'gerantSetVan'],
  'double-auth':       ['mfaDemanderCode', 'mfaReinitialiser']   // c69
};
function modulesManquants() {
  var manque = [];
  for (var nom in MODULES_TEMOINS) {
    var t = MODULES_TEMOINS[nom];
    for (var i = 0; i < t.length; i++) { if (typeof window[t[i]] !== 'function') { manque.push(nom); break; } }
  }
  return manque;
}
function modulesGardeFou() {
  try {
    var CLE = 'mobilea_modules_recharge';
    var manque = modulesManquants();
    if (!manque.length) { try { sessionStorage.removeItem(CLE); } catch(e){} return; }
    try { console.warn('Modules non chargés : ' + manque.join(', ')); } catch(e){}
    var deja = '1'; try { deja = sessionStorage.getItem(CLE); } catch(e){}
    if (!deja) {
      try { sessionStorage.setItem(CLE, '1'); } catch(e){ deja = '1'; }
      if (!deja) { location.reload(); return; }
    }
    setTimeout(function(){ try { showToast('⚠️ Une partie de l\'application n\'a pas pu se charger. Vérifiez votre connexion, puis fermez et rouvrez l\'application.', true); } catch(e){} }, 1500);
  } catch(e){}
}

function startApp() {
  // App Black Limousine : seuls les comptes de la société Black Limousine.
  if (marqueRefuserCompte()) return;
  try { marqueAccueil(); } catch (e) {}
  try { gcAppliquer(); } catch (e) {}
  // Identifiant de compte client : il n'était jamais renseigné, donc les
  // courses n'étaient pas reliées au compte et les notifications au client
  // (« chauffeur en route », « arrivé »…) ne partaient jamais. On prend son
  // email, qui est aussi l'identifiant utilisé pour l'abonnement OneSignal.
  if(SESSION && SESSION.role === 'client' && !SESSION.clientUser && SESSION.email) {
    SESSION.clientUser = String(SESSION.email).trim();
    try { localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true); } catch(e){}
  }
  document.getElementById('login').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  try { modulesGardeFou(); } catch(e){}
  // Identifier cet appareil auprès du service de notifications (OneSignal), pour
  // que les notifications de course assignée arrivent bien à CE chauffeur précis
  // (vibration + son + notification, même application fermée)
  if(SESSION.role === 'chauffeur' && SESSION.chauffeurId && window.OneSignalDeferred) {
    OneSignalDeferred.push(async function(OneSignal) {
      try { await OneSignal.login(String(SESSION.chauffeurId)); } catch(e) {}
      try { await OneSignal.User.addTag('role', 'chauffeur'); } catch(e) {}
    });
  }
  // App NATIVE : le pont natif (native-bridge.js) fait le login via le plugin
  // OneSignal natif. On le (re)declenche ici, une fois le chauffeur connu.
  // Quelques tentatives au cas ou le pont finit de se charger juste apres.
  if(SESSION.role === 'chauffeur' && SESSION.chauffeurId) {
    window.SESSION = SESSION; // exposer pour le pont natif (native-bridge.js)
    var _osTries = 0;
    var _osLink = setInterval(function(){
      _osTries++;
      window.SESSION = SESSION;
      if(typeof window.mobileaLinkPush === 'function') {
        try { window.mobileaLinkPush(); } catch(e) {}
        clearInterval(_osLink);
      }
      if(_osTries > 20) clearInterval(_osLink); // abandon apres ~10 s
    }, 500);
  }
  // Enregistrer aussi l'admin et le dispatch, avec un tag "role" pour pouvoir
  // leur envoyer une notification quand une nouvelle réservation arrive.
  if((SESSION.role === 'admin' || SESSION.role === 'dispatch') && window.OneSignalDeferred) {
    OneSignalDeferred.push(async function(OneSignal) {
      try { await OneSignal.login('staff_' + (SESSION.uid || SESSION.role)); } catch(e) {}
      try { await OneSignal.User.addTag('role', 'staff'); } catch(e) {}
    });
  }
  // APP NATIVE (dispatch/admin) : le Web SDK OneSignal ne marche pas en natif.
  // On déclenche le pont natif (native-bridge.js) pour abonner l'appareil via
  // le plugin OneSignal natif, avec le tag role=staff.
  if((SESSION.role === 'admin' || SESSION.role === 'dispatch')) {
    window.SESSION = SESSION; // exposer pour le pont natif
    var _stTries = 0;
    var _stLink = setInterval(function(){
      _stTries++;
      window.SESSION = SESSION;
      if(typeof window.mobileaLinkPush === 'function') {
        try { window.mobileaLinkPush(); } catch(e){}
        clearInterval(_stLink);
      }
      if(_stTries > 20) clearInterval(_stLink);
    }, 500);
  }
  // ⭐ APP NATIVE CHAUFFEUR : même mécanisme pour les chauffeurs. Sans cet
  // appel, le bridge natif (native-bridge.js) n'était jamais déclenché pour
  // un chauffeur → iOS ne demandait JAMAIS la permission notifications et
  // l'external_id OneSignal n'était jamais défini (device non abonné).
  if(SESSION.role === 'chauffeur') {
    window.SESSION = SESSION;
    var _chTries = 0;
    var _chLink = setInterval(function(){
      _chTries++;
      window.SESSION = SESSION;
      if(typeof window.mobileaLinkPush === 'function') {
        try { window.mobileaLinkPush(); } catch(e){ console.warn('[APP] linkPush error:', e); }
        clearInterval(_chLink);
      }
      if(_chTries > 20) {
        clearInterval(_chLink);
      }
    }, 500);
  }
  // Enregistrer le CLIENT (particulier) pour recevoir les notifications de SA
  // course (chauffeur assigné, en route, arrivé). Web push via l'app OneSignal
  // existante — on cible ensuite par external_id = identifiant client.
  if(SESSION.role === 'client' && window.OneSignalDeferred){
    var _cidReg = String(SESSION.clientUser || SESSION.email || '').trim();
    if(_cidReg){
      OneSignalDeferred.push(async function(OneSignal){
        try { await OneSignal.login(_cidReg); } catch(e){}
        try { await OneSignal.User.addTag('role', 'client'); } catch(e){}
        // Étiquette société : permet de cibler un partenaire précis (ex. Value
        // Retail) pour les alertes de zone, sans toucher aux autres.
        try { var _s=(SESSION.societe||'').trim().toLowerCase().slice(0,40); if(_s) await OneSignal.User.addTag('societe', _s); } catch(e){}
        try { if(OneSignal.Notifications && OneSignal.Notifications.requestPermission) await OneSignal.Notifications.requestPermission(); } catch(e){}
      });
    }
  }
  // APP NATIVE CLIENT : le Web SDK OneSignal ne marche pas en natif. Le pont
  // natif (native-bridge.js de l'app client) abonne l'appareil via le plugin
  // OneSignal natif : external_id = identifiant client, tags role/societe.
  if(SESSION.role === 'client') {
    window.SESSION = SESSION;
    var _clTries = 0;
    var _clLink = setInterval(function(){
      _clTries++;
      window.SESSION = SESSION;
      if(typeof window.mobileaLinkPush === 'function') {
        try { window.mobileaLinkPush(); } catch(e){}
        clearInterval(_clLink);
      }
      if(_clTries > 20) clearInterval(_clLink);
    }, 500);
  }
  // Demander la permission de notification (nécessaire pour l'alerte système
  // vibration + son + message quand une nouvelle course arrive)
  if(['chauffeur','admin','dispatch','client'].includes(SESSION.role) && 'Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(()=>{});
  }
  const name = SESSION.name || 'Admin';
  document.getElementById('sb-av').textContent = name.slice(0,2).toUpperCase();
  document.getElementById('sb-un').textContent = name;
  document.getElementById('sb-ue').textContent = SESSION.role;
  try { chPhotoMenu(); } catch(e) {}
  const roleEl = document.getElementById('sb-role');
  roleEl.textContent = SESSION.role === 'admin' ? 'Administrateur' : SESSION.role === 'dispatch' ? 'Dispatch' : 'Chauffeur';
  roleEl.className = 'sb-role role-' + SESSION.role;
  // Application client « grand public » : activée pour un client particulier, retirée pour tout autre compte.
  try { clGPSync(); } catch(e){}
  // RESET nav : réafficher tous les menus + supprimer les boutons dynamiques (chauffeur/client)
  document.querySelectorAll('.ni').forEach(n => n.style.display = '');
  document.querySelectorAll('.nsec').forEach(n => n.style.display = '');
  document.querySelectorAll('.dyn-nav').forEach(n => n.remove());
  if (SESSION.role === 'client') {
    try { setTimeout(function(){ parrDemarrer(); }, 2500); } catch(e) {}   // c58 : parrainage
    // Client portal — simplified nav
    document.querySelectorAll('.ni').forEach(n => n.style.display = 'none');
    document.querySelectorAll('.nsec').forEach(n => n.style.display = 'none');
    const nav = document.getElementById('main-nav');
    const btn = document.createElement('button');
    btn.className = 'ni on dyn-nav'; btn.dataset.p = 'clientportal';
    btn.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-route"></i> Mes transferts';
    btn.onclick = () => gp('clientportal', btn);
    const btnM = document.createElement('button');
    btnM.className = 'ni dyn-nav'; btnM.dataset.p = 'messagerie';
    btnM.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-comments"></i> Messagerie';
    btnM.onclick = () => gp('messagerie', btnM);
    const btnH = document.createElement('button');
    btnH.className = 'ni dyn-nav'; btnH.dataset.p = 'clienthistorique';
    btnH.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-history"></i> Historique';
    btnH.onclick = () => gp('clienthistorique', btnH);
    const btnC = document.createElement('button');
    btnC.className = 'ni dyn-nav'; btnC.dataset.p = 'clientcartes';
    btnC.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-credit-card"></i> Mes cartes';
    btnC.onclick = () => { try { openClientCards(); } catch(e){} };
    const btnP = document.createElement('button');
    btnP.className = 'ni dyn-nav'; btnP.dataset.p = 'clientprofil';
    btnP.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-user-circle"></i> Mon profil';
    btnP.onclick = () => { try { openClientProfil(); } catch(e){} };
    nav.prepend(btnP); nav.prepend(btnC); nav.prepend(btnH); nav.prepend(btnM); nav.prepend(btn);
    document.getElementById('btn-new').style.display = 'none';
    const roleEl = document.getElementById('sb-role');
    if(roleEl){roleEl.textContent=SESSION.societe||'Client';roleEl.className='sb-role role-dispatch';}
    gp('clientportal', btn);
    // Espace sécurité (agent) / gestion des agents (compte principal du client)
    try { if(!SESSION.isGClient) secuNavClient(); } catch(e){}
  } else if (SESSION.role === 'chauffeur') {
    document.querySelectorAll('.ni').forEach(n => n.style.display = 'none');
    document.querySelectorAll('.nsec').forEach(n => n.style.display = 'none');
    const nav = document.getElementById('main-nav');
    // Espace privé du gérant : options lues sur le serveur, puis menus ajoutés.
    setTimeout(function(){ try { gInitEspace(); } catch(e){} }, 0);
    // ★ Premier bouton visible — sert aussi de page par défaut au login.
    let premierBtn = null;
    // Mes courses
    let btn = null;
    if(SESSION.menuMesCourses !== false) {
      btn = document.createElement('button');
      btn.className = 'ni on dyn-nav'; btn.dataset.p = 'mescourses';
      btn.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-route"></i> Mes courses';
      btn.onclick = () => gp('mescourses', btn);
      if(!premierBtn) premierBtn = btn;
    }
    // Mes revenus
    let btnR = null;
    if(SESSION.menuMesRevenus !== false) {
      btnR = document.createElement('button');
      btnR.className = 'ni dyn-nav'; btnR.dataset.p = 'revenus';
      btnR.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-chart-line"></i> Mes revenus';
      btnR.onclick = () => gp('revenus', btnR);
      if(!premierBtn) premierBtn = btnR;
    }
    // Messagerie
    let btnM = null;
    if(SESSION.menuMessagerie !== false) {
      btnM = document.createElement('button');
      btnM.className = 'ni dyn-nav'; btnM.dataset.p = 'messagerie';
      btnM.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-comments"></i> Messagerie';
      btnM.onclick = () => gp('messagerie', btnM);
      if(!premierBtn) premierBtn = btnM;
    }
    if(btnM) nav.prepend(btnM);
    if(btnR) nav.prepend(btnR);
    if(btn) nav.prepend(btn);
    // Point d'ancrage pour insérer les menus gérant AVANT la messagerie (si visible),
    // sinon avant tout bouton créé.
    const anchor = btnM || null;
    // Onglets supplémentaires pour un chauffeur GÉRANT : gestion de sa société
    // Options "Transferts & tableau de bord" — case admin "ch-gerant-pro" (gerantPro).
    if(SESSION.gerantPro) {
      let btnGD = null;
      if(SESSION.menuTableauBord !== false) {
        btnGD = document.createElement('button');
        btnGD.className = 'ni dyn-nav'; btnGD.dataset.p = 'gerant-dashboard';
        btnGD.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-chart-line"></i> Mon tableau de bord';
        btnGD.onclick = () => gp('gerant-dashboard', btnGD);
      }
      let btnGN = null;
      if(SESSION.menuNouveauTransfert !== false) {
        btnGN = document.createElement('button');
        btnGN.className = 'ni dyn-nav'; btnGN.dataset.p = 'gerant-nouveau';
        btnGN.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-plus-circle"></i> Nouveau transfert';
        btnGN.onclick = () => gp('gerant-nouveau', btnGN);
      }
      let btnGT = null;
      if(SESSION.menuMesTransferts !== false) {
        btnGT = document.createElement('button');
        btnGT.className = 'ni dyn-nav'; btnGT.dataset.p = 'gerant-transferts';
        btnGT.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-list-ul"></i> Mes transferts';
        btnGT.onclick = () => gp('gerant-transferts', btnGT);
      }
      let btnGMap = null;
      if(SESSION.menuCarteChauffeurs !== false) {
        btnGMap = document.createElement('button');
        btnGMap.className = 'ni dyn-nav'; btnGMap.dataset.p = 'cartechauffeurs';
        btnGMap.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-map-marked-alt"></i> Carte chauffeurs';
        btnGMap.onclick = () => gp('cartechauffeurs', btnGMap);
      }
      // Insertion dans l'ordre : TableauBord, Nouveau, Transferts, Carte — avant anchor (Messagerie) ou en fin
      [btnGD, btnGN, btnGT, btnGMap].forEach(b => { if(b) { if(anchor) nav.insertBefore(b, anchor); else nav.appendChild(b); if(!premierBtn) premierBtn = b; } });
    }
    // Base gérant (gestion société) — case admin "Gérant de la société" (gerant).
    if(SESSION.gerant) {
      let btnGC = null;
      if(SESSION.menuMesChauffeurs !== false) {
        btnGC = document.createElement('button');
        btnGC.className = 'ni dyn-nav'; btnGC.dataset.p = 'gerant-chauffeurs';
        btnGC.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-users"></i> Mes chauffeurs';
        btnGC.onclick = () => gp('gerant-chauffeurs', btnGC);
      }
      let btnGV = null;
      if(SESSION.menuMesVehicules !== false) {
        btnGV = document.createElement('button');
        btnGV.className = 'ni dyn-nav'; btnGV.dataset.p = 'gerant-vehicules';
        btnGV.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-car"></i> Mes véhicules';
        btnGV.onclick = () => gp('gerant-vehicules', btnGV);
      }
      [btnGC, btnGV].forEach(b => { if(b) { if(anchor) nav.insertBefore(b, anchor); else nav.appendChild(b); if(!premierBtn) premierBtn = b; } });
    }
    document.getElementById('btn-new').style.display = 'none';
    // ★ Masquer la barre "Historique de déplacement" dans Carte chauffeurs (gérant uniquement :
    // il ne doit voir que la position TEMPS RÉEL de ses chauffeurs / ceux qui réalisent SES transferts).
    try { var _histBar = document.getElementById('cc-historique-bar'); if(_histBar) _histBar.style.display = 'none'; } catch(e){}
    // Ouvre la première page disponible (par défaut mescourses, sinon le premier menu coché)
    if(premierBtn) { try { premierBtn.classList.add('on'); premierBtn.click(); } catch(e){ gp('mescourses', btn); } }
    else gp('mescourses', null);
    // GPS continu obligatoire pour le chauffeur
    setTimeout(()=>startContinuousGPS(), 1500);
    // Forcer l'affichage des courses une fois les données chargées (loadAll est
    // asynchrone : sans ça, la page peut rester vide au démarrage jusqu'à la
    // première interaction).
    (chargementEnCours() || loadAll()).then(()=>{ try { renderMesCourses(); } catch(e){} });
    setTimeout(()=>{ try { renderMesCourses(); } catch(e){} }, 2000);
  } else if (SESSION.role === 'dispatch') {
    document.querySelectorAll('.admin-only').forEach(n => n.style.display = 'none');
    // Pointage & Vehicules : reserve aux dispatchs expressement autorises par
    // l'admin (case "Peut attribuer les vehicules" sur leur compte).
    if(!SESSION.canAssignVans) {
      const btnPt = document.querySelector('[data-p="pointage"]');
      if(btnPt) btnPt.style.display = 'none';
    }
    document.getElementById('btn-new').style.display = 'flex';
    gp('dispatch', document.querySelector('[data-p=dispatch]'));
    // Show agenda view by default for dispatch
    setTimeout(()=>switchDispatchView('agenda'), 300);
  } else {
    // Admin — réafficher tous les menus
    document.querySelectorAll('.ni').forEach(n => n.style.display = '');
    document.querySelectorAll('.nsec').forEach(n => n.style.display = '');
    document.querySelectorAll('.admin-only').forEach(n => n.style.display = '');
    document.getElementById('btn-new').style.display = 'flex';
    gp('dashboard', document.querySelector('[data-p=dashboard]'));
  }
  // Masquer les titres de section qui n'ont aucun bouton visible en dessous
  hideEmptyNavSections();
  // IMPORTANT : le premier gp() ci-dessus a affiche l'ecran AVANT que les
  // donnees soient chargees. On recharge, puis on REDESSINE l'ecran visible
  // une fois les donnees arrivees — sinon l'agenda reste vide quelques instants.
  (chargementEnCours() || loadAll()).then(()=>{
    try {
      const page = document.querySelector('.page.on');
      const pid = page ? page.id.replace('page-','') : '';
      if(pid==='dispatch'){ try{renderAgenda();}catch(e){} try{renderDispatch();}catch(e){} }
      else if(pid==='dashboard'){ try{renderDash();}catch(e){} }
      else { try{renderAll();}catch(e){} }
      try { updateBadges(); } catch(e){}
    } catch(e){}
  }).catch(()=>{});
  startClock();
  startMsgRefresh();
  // Écoute temps réel des courses (remplace le sondage ; le secours reste actif)
  try { purgeSyncQueueFantome(); } catch(e){}  // nettoyer les écritures coincées
  // Les écoutes temps réel et l'archivage sont réservés à l'exploitation
  // (admin/dispatch/chauffeur). Un compte client/partenaire n'y a pas droit
  // (règles RTDB) : les lancer déclencherait des 401 (pointages, chauffeurs,
  // courses_archive) qui perturbent son chargement. On les saute donc.
  const _staff = SESSION && ['admin','dispatch','chauffeur'].includes(SESSION.role);
  // Messagerie : /messages est lisible par tout utilisateur authentifié, donc
  // l'écoute temps réel vaut pour TOUS les rôles (y compris client/partenaire).
  try { startMessagesListener(); } catch(e){ console.warn('startMessagesListener:', e); }
  if(_staff) {
    try { startCoursesListener(); } catch(e){ console.warn('startCoursesListener:', e); }
    try { startPointagesListener(); } catch(e){ console.warn('startPointagesListener:', e); }
    try { startChauffeursListener(); } catch(e){ console.warn('startChauffeursListener:', e); }
    try { startMaJourneeFallback(); } catch(e){}
  }
  // Archivage auto des vieilles courses (admin only, tâche de fond différée pour
  // ne pas ralentir le démarrage). Garde /courses petit → écoute peu coûteuse.
  if(_staff) setTimeout(() => { try { autoArchiveOldCourses(); } catch(e){} }, 8000);
  // Vider la file d'attente hors-ligne si réseau dispo
  if(navigator.onLine) setTimeout(flushSyncQueue, 2000);
  // Charger le réglage timeout chauffeur
  loadDriverTimeout();
  // Bascule auto des offres prioritaires expirées (admin/dispatch) : vérifie
  // au démarrage puis toutes les 60 s.
  if(SESSION && ['admin','dispatch'].includes(SESSION.role)) {
    setTimeout(()=>{ try { verifierOffresPrioritairesExpirees(); } catch(e){} }, 5000);
    setInterval(()=>{ try { verifierOffresPrioritairesExpirees(); } catch(e){} }, 60000);
  }
  // Si chauffeur, démarrer le timer d'inactivité
  if(SESSION.role === 'chauffeur') {
    _driverOnService = true; resetDriverInactivity();
    setTimeout(() => { try { gpsPauseVerifierDemarrage(); } catch(e){} }, 1200);
    try { document.body.setAttribute('data-driver-skin','premium'); } catch(e){}
    // ★ DÉMARRAGE AUTOMATIQUE DU GPS DÈS LA CONNEXION
    // Le chauffeur est traçable dès qu'il ouvre l'app (même sans course active).
    // Permet au dispatch de voir TOUS les chauffeurs connectés en temps réel.
    // Délai 2s pour laisser la session s'initialiser avant de demander la permission.
    setTimeout(() => {
      try {
        if(SESSION && SESSION.role === 'chauffeur' && _driverOnService && !gpsActive && !window._gpsEnPause) {
          // Priorité au tracking natif en arrière-plan (iOS/Android) : marche
          // même quand l'écran est verrouillé ou que le chauffeur utilise Waze.
          if (window.MobileaNative && window.MobileaNative.isNative) {
            window.MobileaNative.startBackgroundGPS().then(ok => {
              if (ok) {
                gpsActive = true;
                const btn = document.getElementById('gps-btn');
                const st = document.getElementById('gps-status');
                if(btn){btn.innerHTML='<i class="fas fa-map-marker-alt"></i> Position active (bg)';btn.style.borderColor='#22c55e';btn.style.color='#22c55e';}
                if(st){st.textContent='● Position partagée (arrière-plan activé)';st.style.color='#22c55e';}
              } else {
                // Fallback : watchPosition classique (foreground uniquement)
                demarrerSuiviGPS();
              }
            }).catch(() => demarrerSuiviGPS());
          } else {
            // Mode web (PWA ou navigateur classique) : watchPosition
            demarrerSuiviGPS();
          }
        }
        // Gardien GPS dans tous les cas (même si le suivi a déjà été lancé ailleurs).
        if(SESSION && SESSION.role === 'chauffeur') gpsGardienDemarrer();
      } catch(e) { console.warn('auto GPS start:', e); }
    }, 2000);
  } else {
    try { document.body.removeAttribute('data-driver-skin'); } catch(e){}
  }
  // c52 : thème nuit pour l'admin, le dispatch et les clients (présentation seulement)
  try { if(['admin','dispatch','client'].includes(SESSION.role)) document.body.setAttribute('data-nuit','1'); else document.body.removeAttribute('data-nuit'); } catch(e){}
  // Suivi des vols : vérification MANUELLE uniquement (bouton dans la fiche course)
  // La vérification automatique est désactivée pour économiser les requêtes API
}

// ── HELPERS ──
function ht(ttc) { return parseFloat(ttc||0)/(1+TVA); }
function fp(v) { return v ? parseFloat(v).toFixed(0)+'€' : '—'; }
// Convertit une chaîne "datetime-local" brute (YYYY-MM-DDTHH:MM, sans fuseau — c'est
// le format dans lequel sont stockées les courses) en objet Date "ancré" en UTC avec
// EXACTEMENT les mêmes chiffres. Ça évite toute réinterprétation selon le fuseau
// horaire réglé sur l'appareil qui affiche la page (c'était la cause du décalage de 2h).
// ── OUVERTURE NAVIGATION (Waze / Google Maps) — app native en priorité ───────
// Ouvre directement l'APPLICATION Waze ou Google Maps installée (schéma natif
// waze:// ou comgooglemaps://). Si l'app n'est pas installée, bascule
// automatiquement sur le lien web après un court délai.
// Paramètres : app = 'waze' | 'gmaps' ; lat/lng si dispo, sinon addr (texte).
window.openNav = function(app, lat, lng, addr) {
  const hasCoords = lat!=null && lng!=null && lat!=='' && lng!=='' && !isNaN(lat) && !isNaN(lng);
  let nativeUrl, webUrl;
  if(app === 'waze') {
    // Schema natif : ouvre directement l'application Waze installee.
    nativeUrl = hasCoords ? `waze://?ll=${lat},${lng}&navigate=yes`
                          : `waze://?q=${encodeURIComponent(addr||'')}&navigate=yes`;
    // Repli : le lien universel officiel Waze. Il ouvre l'APP si elle est
    // installee, sinon le site web — donc il fonctionne dans tous les cas.
    webUrl = hasCoords ? `https://waze.com/ul?ll=${lat}%2C${lng}&navigate=yes`
                       : `https://waze.com/ul?q=${encodeURIComponent(addr||'')}&navigate=yes`;
  } else {
    nativeUrl = hasCoords ? `comgooglemaps://?daddr=${lat},${lng}&directionsmode=driving`
                          : `comgooglemaps://?daddr=${encodeURIComponent(addr||'')}&directionsmode=driving`;
    webUrl = hasCoords ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`
                       : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr||'')}&travelmode=driving`;
  }

  // Détecter si on est sur mobile (où les apps natives existent) ou sur desktop.
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if(!isMobile) {
    // DESKTOP : pas d'app native → ouvrir directement la version web dans un
    // nouvel onglet (plus fiable que location.href qui reste sur la page).
    window.open(webUrl, '_blank');
    return;
  }

  // MOBILE — Dans une app PWA/WebView (cas de MOBILEA Chauffeur sur iOS), poser
  // window.location.href sur un schema natif (waze://) echoue souvent en
  // SILENCE : la page ne bouge pas et l'app ne s'ouvre jamais. C'etait la cause
  // du bouton Waze qui "ne fait rien".
  //
  // Methode fiable : un vrai lien <a> clique par programme. iOS et Android
  // traitent un clic de lien comme une navigation utilisateur et transmettent
  // le schema au systeme, qui ouvre l'application installee.
  const ouvrirLien = (url, cible) => {
    const a = document.createElement('a');
    a.href = url;
    if(cible) { a.target = cible; a.rel = 'noopener'; }
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { try { a.remove(); } catch(e) {} }, 100);
  };

  // On detecte si l'app native s'est ouverte : la page passe alors en
  // arriere-plan (visibilitychange / pagehide / blur selon la plateforme).
  let partiVersApp = false;
  const marquer = () => { partiVersApp = true; };
  document.addEventListener('visibilitychange', marquer, { once:true });
  window.addEventListener('pagehide', marquer, { once:true });
  window.addEventListener('blur', marquer, { once:true });

  // 1) Tentative d'ouverture de l'application installee
  try { ouvrirLien(nativeUrl); } catch(e) {}

  // 2) Repli web si l'app ne s'est pas ouverte au bout de 1,2 s.
  //    On ouvre dans un NOUVEL onglet pour ne pas quitter l'application
  //    MOBILEA (le chauffeur perdrait sa course en cours).
  setTimeout(() => {
    document.removeEventListener('visibilitychange', marquer);
    window.removeEventListener('pagehide', marquer);
    window.removeEventListener('blur', marquer);
    if(!partiVersApp && !document.hidden) {
      ouvrirLien(webUrl, '_blank');
    }
  }, 1200);
};

function parseLocalDT(dt) {
  if(!dt) return null;
  const m = String(dt).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if(!m) return new Date(dt); // horodatage déjà absolu (ex: ISO avec Z), pas de conversion nécessaire
  return new Date(Date.UTC(+m[1], +m[2]-1, +m[3], +m[4], +m[5]));
}
// Vrai/faux : la course c appartient-elle au chauffeur actuellement connecte ?
// Match ROBUSTE : par nom (insensible casse/espaces) OU par identifiant
// (uid Firebase, chauffeurId, _id de fiche). Evite qu'un chauffeur ne voie
// plus ses courses a cause d'une casse differente ou d'un uid desynchronise.
function courseEstAuChauffeur(c) {
  if(!c || !SESSION) return false;
  const norm = s => (s||'').toLowerCase().replace(/\s+/g,' ').trim();
  const monNomN = norm(SESSION.name);
  if(monNomN && norm(c.chauffeur) === monNomN) return true;
  const monUid = (window.fbAuth && window.fbAuth.currentUser) ? window.fbAuth.currentUser.uid : null;
  if(monUid && c.chauffeurUid === monUid) return true;
  const moiCh = (D.chauffeurs||[]).find(x => (x.prenom+(x.nom?' '+x.nom:'')) === SESSION.name);
  if(moiCh && moiCh.uid && c.chauffeurUid === moiCh.uid) return true;
  const monChauffeurId = SESSION.chauffeurId || (moiCh && moiCh._id) || null;
  if(monChauffeurId && c.chauffeurId === monChauffeurId) return true;
  return false;
}

function fdt(dt) {
  if (!dt) return '—';
  const isRawLocal = typeof dt === 'string' && !/[Zz]$/.test(dt);
  const d = isRawLocal ? parseLocalDT(dt) : new Date(dt);
  const tz = isRawLocal ? 'UTC' : 'Europe/Paris';
  return d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',timeZone:tz}) + ' ' + d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:tz});
}
function vI(v) { return {berline:'🚗 Berline',eco:'🚙 Éco',van:'🚐 Van',sprinter:'🚌 Sprinter',bus:'🚍 Bus',pmr:'♿ Van PMR',limousine:'🥂 Limousine',classes:'🖤 Classe S'}[v]||'🚗 Berline'; }
function sBdg(s) {
  const m = {
    nouvelle:['bdg-purple','🆕 Nouvelle'],en_attente:['bdg-orange','⏳ En attente'],a_confirmer:['bdg-orange','⏳ Demande IA à valider'],
    offre_en_cours:['bdg-gold','🚨 Proposée à un chauffeur'],
    offre_ouverte:['bdg-gold','🙋 À prendre (1er arrivé)'],
    offre_prioritaire:['bdg-gold','⭐ Proposée aux prioritaires'],
    attribuee:['bdg-blue','👤 Attribuée'],acceptee:['bdg-green','✅ Accepté'],
    en_route:['bdg-green','🚗 En route'],sur_place:['bdg-gold','📍 Sur place'],
    onboard:['bdg-green','👤 Client à bord'],depose:['bdg-blue','🏁 Déposé'],
    en_cours:['bdg-gold','▶ En cours'],terminee:['bdg-muted','✔ Terminée'],
    facturee:['bdg-blue','📄 Facturée'],payee:['bdg-green','💚 Payée'],
    annulee:['bdg-red','✗ Annulée'],noshow:['bdg-red','👻 No-show'],
    disponible:['bdg-green','● Disponible'],indisponible:['bdg-red','● Indisponible'],
    premium:['bdg-gold','★ Premium'],corporate:['bdg-blue','🏢 Corporate'],standard:['bdg-muted','Standard'],
    actif:['bdg-green','● Actif'],maintenance:['bdg-orange','🔧 Maint.'],
  };
  const[cls,lbl] = m[s]||['bdg-muted',s||'—'];
  return `<span class="bdg ${cls}">${lbl}</span>`;
}
function tBdg(t) { return t==='mad'?'<span class="bdg bdg-orange">⏱ MAD</span>':'<span class="bdg bdg-blue">🚗 Transfert</span>'; }

function updateBadges() {
  const w = D.courses.filter(c=>['nouvelle','en_attente'].includes(c.statut)).length;
  const dispo = chActifs().filter(c=>c.statut==='disponible').length;
  const e1=document.getElementById('nb-d'); const e2=document.getElementById('nb-c');
  if(e1)e1.textContent=w; if(e2)e2.textContent=dispo;
}

function buildDriverSelects() {
  // Refresh all autocomplete dropdowns with current driver list
  ['fc-ch','assign-drv','groupe-drv'].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&el.tagName==='SELECT'){
      el.innerHTML='<option value="">— Non assigné —</option>'+chActifs().map(d=>`<option value="${E(d.prenom+(d.nom?' '+d.nom:''))}">${E(d.prenom)} ${E(d.nom||'')}</option>`).join('');
    }
  });
}

// ── AUTOCOMPLETE CHAUFFEUR ──
function getDrvName(id) {
  const inp = document.getElementById(id+'-input');
  return inp ? inp.value.trim() : (document.getElementById(id)?.value||'');
}

function buildDrvDrop(dropId, filter) {
  const drop = document.getElementById('drv-drop-'+dropId);
  if(!drop) return;
  const list = filter
    ? chActifs().filter(d=>(d.prenom+' '+(d.nom||'')).toLowerCase().includes(filter.toLowerCase()))
    : chActifs();
  if(!list.length){
    drop.innerHTML=`<div class="drv-empty">Aucun chauffeur trouvé</div>`;
    return;
  }
  drop.innerHTML = [
    `<div class="drv-opt" onmousedown="selDrv('${dropId}','')"><div class="av" style="background:var(--card3);color:var(--muted)">—</div><span class="drv-name">Non assigné</span></div>`,
    ...list.map(d=>{
      const name=d.prenom+(d.nom?' '+d.nom:'');
      const av=name.slice(0,2).toUpperCase();
      const dot=d.statut==='disponible'?'var(--green)':'var(--red)';
      const veh={berline:'🚗',eco:'🚙',van:'🚐',sprinter:'🚌',bus:'🚍',pmr:'♿',limousine:'🥂',classes:'🖤'}[d.vehicule]||'';
      return `<div class="drv-opt" onmousedown="selDrv('${dropId}','${name}')"><div class="av">${av}</div><span class="drv-dot" style="background:${dot}"></span><span class="drv-name">${E(name)}</span>${veh?`<span class="drv-veh">${veh}</span>`:''}</div>`;
    })
  ].join('');
}

window.openDrv = function(id) {
  buildDrvDrop(id, '');
  const drop = document.getElementById('drv-drop-'+id);
  if(drop) drop.classList.add('on');
};

window.closeDrv = function(id) {
  const drop = document.getElementById('drv-drop-'+id);
  if(drop) drop.classList.remove('on');
};

window.filterDrv = function(id, val) {
  buildDrvDrop(id, val);
  const drop = document.getElementById('drv-drop-'+id);
  if(drop) drop.classList.add('on');
  // Clear hidden value if input changed
  document.getElementById(id).value = '';
};

window.selDrv = function(id, name) {
  const inp = document.getElementById(id+'-input');
  const hid = document.getElementById(id);
  if(inp) inp.value = name;
  if(hid) hid.value = name;
  closeDrv(id);
  if(id==='fc-ch') genRef();
};

// ── NOTIFICATIONS PUSH ONESIGNAL ──
// Proxy Cloudflare Worker pour OneSignal — la clé secrète REST n'est plus
// dans le code du site (elle vit dans le Worker, invisible du public).
const ONESIGNAL_PROXY = 'https://push.mobilea-app.com';
// Worker sécurisé de gestion des comptes chauffeur (création + MAJ email/mot de passe).
// N'accepte que les appels d'un admin authentifié (vérif du jeton Firebase côté worker).
const CHAUFFEUR_AUTH_URL = 'https://comptes.mobilea-app.com';

async function sendPushNotification(title, message, url, targetChauffeurIds, targetTag, opts) {
  // c73 : le client d'un gérant ne prévient jamais le bureau MOBILEA (son interlocuteur est son gérant).
  if(targetTag && targetTag.key === 'role' && targetTag.value === 'staff' && typeof SESSION !== 'undefined' && SESSION && SESSION.isGClient) return;
  // Hors connexion : la notification part au retour du réseau.
  if(navigator.onLine === false) { try { queueAction({ id: fbIdLocal(), type: 'appel', path: '_appel', key: 'push', data: [title, message, url, targetChauffeurIds, targetTag, opts] }); } catch(e){} return; }
  // On neutralise l'ancienne URL web qui traine dans de nombreux appels :
  // sur l'app native elle ouvrirait Safari au lieu de l'application.
  if(url && /musakdogan-droid\.github\.io/.test(url)) url = null;
  // SÉCURITÉ : jamais d'envoi « à tous ». Quand l'identifiant du chauffeur
  // n'était pas trouvé (cible vide), la notification — avec nom du client et
  // adresses — partait à TOUS les abonnés, clients compris. On s'abstient.
  const _ids = (targetChauffeurIds && targetChauffeurIds.length) ? targetChauffeurIds.filter(Boolean) : null;
  if(!(_ids && _ids.length) && !targetTag) {
    console.warn('[MOBILEA] Push non envoyé : aucune cible (', title, ')');
    window._lastPushResult = { ok:false, status:0, body:'aucune cible — envoi annulé', at: Date.now() };
    return window._lastPushResult;
  }
  // Jeton de la personne connectée : le Worker vérifie qui envoie.
  let _idToken = null;
  try { _idToken = (window.fbAuth && window.fbAuth.currentUser) ? await window.fbAuth.currentUser.getIdToken() : null; } catch(e){}
  // IMPORTANT : on LIT désormais la réponse du Worker et on la mémorise dans
  // window._lastPushResult. Avant, toute erreur (Worker HS, clé OneSignal
  // expirée, 0 abonné…) était avalée en silence → impossible de diagnostiquer.
  const payload = {
    title,
    message,
    // Pas d'URL web par defaut : sur l'app native, une URL ouvrirait Safari
    // au lieu de l'app. Sans URL, le tap ouvre directement l'application.
    url: url || null,
    targetChauffeurIds: (_ids && _ids.length) ? _ids : null,
    targetTag: targetTag || null,
    idToken: _idToken,
    courseId: (opts && opts.courseId) || null
  };
  try {
    const resp = await fetch(ONESIGNAL_PROXY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    let txt = '';
    try { txt = await resp.text(); } catch(e){}
    const res = { ok: resp.ok, status: resp.status, body: (txt||'').slice(0,600), at: Date.now() };
    window._lastPushResult = res;
    if(!resp.ok){
      console.warn('[MOBILEA] Push — échec serveur', resp.status, txt);
      _signalerEchecPush('Serveur push erreur ' + resp.status);
    } else {
      // OneSignal répond en général { id, recipients } ou { errors:[...] }.
      try {
        const j = JSON.parse(txt);
        if(j && j.errors){
          const em = Array.isArray(j.errors) ? j.errors.join(', ') : (typeof j.errors==='object'?JSON.stringify(j.errors):String(j.errors));
          console.warn('[MOBILEA] Push — OneSignal errors', em);
          _signalerEchecPush('OneSignal : ' + em.slice(0,120));
          res.ok = false;
        } else if(j && typeof j.recipients === 'number' && j.recipients === 0){
          console.warn('[MOBILEA] Push — 0 destinataire abonné');
          _signalerEchecPush('Push envoyé mais aucun appareil abonné');
        }
      } catch(e){ /* réponse non JSON : on garde ok=true */ }
    }
    return res;
  } catch(e) {
    console.warn('[MOBILEA] Push — service injoignable:', e);
    const res = { ok:false, status:0, body:String(e && e.message || e), at: Date.now() };
    window._lastPushResult = res;
    _signalerEchecPush('Service de notifications injoignable');
    return res;
  }
}

// Avertit discrètement le staff (admin/dispatch) qu'une notification n'a pas
// pu partir — au plus une fois par minute, pour éviter le spam quand plusieurs
// push échouent d'affilée. Le détail complet est dans « Diagnostic » (Réglages).
function _signalerEchecPush(msg){
  try {
    if(!window.SESSION || (SESSION.role!=='admin' && SESSION.role!=='dispatch')) return;
    const now = Date.now();
    if(window._lastPushToastAt && (now - window._lastPushToastAt) < 60000) return;
    window._lastPushToastAt = now;
    if(typeof showToast==='function') showToast('🔕 Notification non délivrée — ' + msg, true);
  } catch(e){}
}

// Notifier tout le staff (admin + dispatch) — ex: nouvelle réservation client.
// IMPORTANT : on n'envoie JAMAIS d'URL ici. Dans l'app native, une notification
// avec URL est ouverte par iOS dans Safari au lieu de simplement rouvrir l'app
// (qui affiche déjà l'espace dispatch/admin normalement au relancement).
async function notifierStaff(title, message, url) {
  if(typeof SESSION !== 'undefined' && SESSION && SESSION.isGClient) return null;     // c73 : son interlocuteur est son gérant
  return sendPushNotification(title, message, null, null, { key:'role', value:'staff' });
}

// Notifie LE CLIENT d'une course (chauffeur assigné, en route, arrivé…).
// Cible par external_id = identifiant du compte client (course.clientUser).
async function notifierClient(course, title, message) {
  try {
    if(!course) return;
    var cid = String(course.clientUser || '').trim();
    if(!cid) return; // on ne connaît pas le compte client → rien à envoyer
    return await sendPushNotification(title, message, null, [cid], null);
  } catch(e){}
}

// Retrouve l'id chauffeur (Firebase) à partir de son nom affiché ("Prénom Nom")
// — nécessaire pour cibler la notification push au bon appareil
function _normNom(s){ return String(s||'').toLowerCase().replace(/\s+/g,' ').trim(); }
function getChauffeurIdByName(name) {
  const ch = _findChauffeurByName(name);
  return ch ? ch._id : null;
}
// Retrouve la fiche complète du chauffeur (avec son téléphone, pour le SMS de secours)
function getChauffeurByName(name) {
  return _findChauffeurByName(name);
}
// Retrouve l'UID Firebase Auth du chauffeur a partir de son nom affiche.
// Necessaire pour les regles de securite : une course porte chauffeurUid =
// l'UID du chauffeur, ce qui autorise CE chauffeur (et lui seul) a la modifier.
function chauffeurUidByName(name) {
  const ch = _findChauffeurByName(name);
  return (ch && ch.uid) ? ch.uid : null;
}

// Renvoie l'_id STABLE de la fiche chauffeur (ne change jamais, contrairement à
// l'email ou à l'uid Firebase). C'est LUI qu'on rattache aux courses pour que
// les données suivent le chauffeur même s'il change d'adresse mail.
function chauffeurIdByName(name) {
  const ch = _findChauffeurByName(name);
  return (ch && ch._id) ? ch._id : null;
}
// ── MIGRATION (a lancer UNE fois depuis la console admin) ─────────────────
// Ajoute chauffeurUid a toutes les courses existantes qui ont un chauffeur
// (par nom) mais pas encore d'UID. Necessaire avant de publier les regles de
// securite basees sur chauffeurUid, sinon les chauffeurs ne voient plus leurs
// courses. Usage : ouvrir la console (connecte en admin) et taper :
//    await migrerChauffeurUid()
// FILET DE SÉCURITÉ (auto, silencieux) — répare les courses ACTIVES dont le
// chauffeurUid manque. Cas typique : la course a été assignée AVANT que le
// chauffeur se connecte pour la première fois (son uid n'existait pas encore),
// et Firebase supprime les champs null → chauffeurUid absent → le chauffeur
// reçoit PERMISSION_DENIED (401) quand il veut accepter ou changer le statut.
// Ne tourne que pour admin/dispatch (seuls habilités à écrire) et se limite
// aux courses encore exploitables, pour ne pas générer d'écritures inutiles.
async function reparerChauffeurUidAuto() {
  if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch')) return;
  const statutsActifs = ['attribuee','acceptee','en_route','sur_place','onboard','offre_en_cours'];
  const aReparer = (D.courses||[]).filter(c =>
    c.chauffeur && !c.chauffeurUid && statutsActifs.includes(c.statut)
  );
  if(!aReparer.length) return;
  let ok = 0;
  for(const c of aReparer) {
    const uid = chauffeurUidByName(c.chauffeur);
    if(!uid) continue;   // chauffeur sans compte Firebase : rien à faire ici
    try { await fbUpdate('courses', c._id, { chauffeurUid: uid }); ok++; } catch(e){}
  }
  if(ok) console.log('[auto] chauffeurUid réparé sur ' + ok + ' course(s) active(s)');
}

window.migrerChauffeurUid = async function() {
  if(!SESSION || SESSION.role !== 'admin') { console.warn('Reserve a admin'); return; }
  const courses = await fbGet('courses');
  let ok = 0, sansUid = 0, deja = 0, sansChauffeur = 0;
  const introuvables = new Set();
  for(const c of courses) {
    if(c.chauffeurUid) { deja++; continue; }
    if(!c.chauffeur) { sansChauffeur++; continue; }
    const uid = chauffeurUidByName(c.chauffeur);
    if(uid) {
      try { await fbUpdate('courses', c._id, { chauffeurUid: uid }); ok++; }
      catch(e) { console.warn('echec', c._id, e); }
    } else {
      sansUid++;
      introuvables.add(c.chauffeur);
    }
  }
  console.log(`✅ Migration terminee : ${ok} course(s) mises a jour, ${deja} deja OK, ${sansChauffeur} sans chauffeur, ${sansUid} chauffeur sans UID Firebase.`);
  if(introuvables.size) console.log('⚠️ Chauffeurs sans compte Firebase (leurs courses n\'auront pas d\'UID) :', [...introuvables]);
  return { ok, deja, sansChauffeur, sansUid, introuvables:[...introuvables] };
};
// Recherche tolerante : insensible a la casse, aux espaces multiples et a
// l'ordre prenom/nom. Evite qu'une notification parte sans cible a cause d'une
// simple difference de casse ou d'espace dans le nom enregistre sur la course.
function _findChauffeurByName(name) {
  if(!name) return null;
  const n = _normNom(name);
  const list = D.chauffeurs || [];
  // 1) Correspondance exacte "prenom nom" (normalisee)
  let ch = list.find(c => _normNom(c.prenom + (c.nom ? ' '+c.nom : '')) === n);
  if(ch) return ch;
  // 2) Ordre inverse "nom prenom"
  ch = list.find(c => _normNom((c.nom||'') + ' ' + (c.prenom||'')) === n);
  if(ch) return ch;
  // 3) Prenom seul (si unique)
  const parPrenom = list.filter(c => _normNom(c.prenom) === n);
  if(parPrenom.length === 1) return parPrenom[0];
  // 4) Le nom enregistre commence par "prenom nom" (tolere un suffixe)
  ch = list.find(c => { const full = _normNom(c.prenom + (c.nom ? ' '+c.nom : '')); return full && (n.startsWith(full) || full.startsWith(n)); });
  return ch || null;
}


window.toggleClientSearch = function() {
  const drop = document.getElementById('client-search-drop');
  const isOpen = drop.style.display !== 'none';
  drop.style.display = isOpen ? 'none' : 'block';
  if(!isOpen) {
    searchClientDrop('');
    setTimeout(()=>document.getElementById('client-search-input')?.focus(), 100);
  }
  if(!isOpen) {
    document.addEventListener('click', function closeCS(e){
      if(!e.target.closest('#client-search-drop')&&!e.target.closest('#btn-client-search')){
        drop.style.display='none';
        document.removeEventListener('click',closeCS);
      }
    });
  }
};

window.searchClientDrop = function(val) {
  const res = document.getElementById('client-search-results');
  if(!res) return;
  const list = val
    ? D.clients.filter(c=>(c.nom||'').toLowerCase().includes(val.toLowerCase())||(c.tel||'').includes(val))
    : D.clients;
  if(!list.length) {
    res.innerHTML = `<div style="padding:16px;text-align:center;color:var(--muted);font-size:12px">
      <i class="fas fa-user-plus" style="display:block;font-size:24px;margin-bottom:8px;color:var(--border3)"></i>
      Aucun client trouvé
      ${val?`<br><button onclick="quickCreateClient('${val}')" class="btn btn-p btn-sm" style="margin-top:8px"><i class="fas fa-plus"></i> Créer "${val}"</button>`:''}
    </div>`;
    return;
  }
  res.innerHTML = list.slice(0,10).map(c=>{
    const av=(c.nom||'?').split(' ').map(n=>n[0]||'').join('').slice(0,2).toUpperCase();
    const courses = D.courses.filter(x=>x.client===c.nom).length;
    return `<div onclick="pickClient('${c._id}')" style="padding:10px 14px;cursor:pointer;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--border);transition:background 0.15s" onmouseover="this.style.background='var(--gold-dim)'" onmouseout="this.style.background=''">
      <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--purple));display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;font-family:'Inter',sans-serif;color:#fff;flex-shrink:0">${av}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600">${E(c.nom)}</div>
        <div style="font-size:10px;color:var(--muted2)">${E(c.tel||'—')} ${c.email?'• '+c.email:''}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <span class="bdg bdg-muted" style="font-size:9px">${courses} course${courses!==1?'s':''}</span>
      </div>
    </div>`;
  }).join('');
};

window.pickClient = function(id) {
  const c = D.clients.find(x=>x._id===id);
  if(!c) return;
  // Fill client fields
  const inp = document.getElementById('fc-client-input');
  const hid = document.getElementById('fc-client');
  const tel = document.getElementById('fc-tel');
  if(inp) inp.value = c.nom;
  if(hid) hid.value = c.nom;
  if(tel && c.tel) tel.value = c.tel;
  // Auto-remplissage de l'adresse de départ à partir de la fiche client.
  try {
    const depInput = document.getElementById('fc-dep');
    const zone = document.getElementById('fc-dep-adresses');
    // Chercher l'adresse principale dans tous les champs possibles.
    let adressePrincipale = c.adresse || c.adressePrincipale || c.adresse_principale || c.cl_adresse || '';
    // Si pas d'adresse directe, la reconstruire depuis rue + code postal + ville.
    if(!adressePrincipale) {
      const bouts = [c.rue||c.adresseRue||'', c.cp||'', c.ville||''].filter(Boolean);
      if(bouts.length) adressePrincipale = bouts.join(' ').trim();
    }
    let adresses = [];
    if(adressePrincipale) adresses.push({ nom:'Adresse principale', adresse:adressePrincipale });
    if(Array.isArray(c.adressesFrequentes)) adresses = adresses.concat(c.adressesFrequentes.filter(a => a && a.adresse));
    if(zone) {
      if(adresses.length >= 2) {
        zone.style.display = 'block';
        zone.innerHTML = '<div style="font-size:11px;color:var(--muted);margin-bottom:6px">📍 Adresses de ce client :</div>'
          + '<div style="display:flex;flex-wrap:wrap;gap:6px">'
          + adresses.map(a =>
              '<button type="button" onclick="fcChoisirAdresse('+JSON.stringify(a.adresse).replace(/"/g,'&quot;')+')" style="background:var(--gold-dim,rgba(184,134,11,0.12));border:1px solid var(--gold,#b8860b);border-radius:8px;padding:7px 12px;color:var(--gold,#b8860b);font-size:12px;font-weight:700;cursor:pointer">'+E(a.nom)+'</button>'
            ).join('')
          + '</div>';
      } else { zone.style.display = 'none'; zone.innerHTML = ''; }
    }
    if(adresses.length === 1 && depInput) {
      // On remplit si le champ est vide OU s'il contient l'adresse d'un client
      // précédent (marquée via data-auto). On ne touche pas à une adresse
      // tapée à la main par l'utilisateur.
      const poseParClient = depInput.dataset.autoClient === '1';
      if(!depInput.value.trim() || poseParClient) {
        depInput.value = adresses[0].adresse;
        depInput.dataset.autoClient = '1';
        try { depInput.dispatchEvent(new Event('input', {bubbles:true})); } catch(e){}
        if(typeof detectCategorie==='function') detectCategorie();
        if(typeof genRef==='function') genRef();
      }
    } else if(adresses.length >= 2 && depInput) {
      // Plusieurs adresses : si le champ venait d'un client précédent, on le
      // vide pour forcer un nouveau choix dans le menu.
      if(depInput.dataset.autoClient === '1') {
        depInput.value = '';
        depInput.dataset.autoClient = '';
      }
    } else if(adresses.length === 0) {
      // Aucune adresse dans la fiche : prévenir + vider si ça venait d'un client
      if(depInput && depInput.dataset.autoClient === '1') {
        depInput.value = '';
        depInput.dataset.autoClient = '';
      }
      showToast('ℹ️ Ce client na pas dadresse enregistrée dans sa fiche', true);
    }
  } catch(e) {}
  // Close dropdown
  document.getElementById('client-search-drop').style.display = 'none';
  // Visual feedback
  const btn = document.getElementById('btn-client-search');
  if(btn) { btn.innerHTML = `<i class="fas fa-check-circle" style="color:var(--green)"></i> ${E(c.nom)}`; btn.style.borderColor='var(--green)'; }
  showToast(`Client "${E(c.nom)}" sélectionné ✓`);
  if(typeof autoFillPrix==='function') setTimeout(autoFillPrix, 100);
};

window.quickCreateClient = async function(nom) {
  if(!nom) return;
  await fbPush('clients',{nom,tel:'',email:'',type:'standard',createdAt:new Date().toISOString()});
  await loadAll();
  document.getElementById('client-search-input').value = '';
  searchClientDrop('');
  showToast(`Client "${nom}" créé ✓`);
};


window.openClientDrop = function() {
  buildClientDrop('');
  document.getElementById('drv-drop-client')?.classList.add('on');
};
window.closeClientDrop = function() {
  document.getElementById('drv-drop-client')?.classList.remove('on');
};
window.filterClient = function(val) {
  buildClientDrop(val);
  document.getElementById('drv-drop-client')?.classList.add('on');
  document.getElementById('fc-client').value = val; // allow free text
};
function buildClientDrop(filter) {
  const drop = document.getElementById('drv-drop-client');
  if(!drop) return;
  const list = filter
    ? D.clients.filter(c=>(c.nom||'').toLowerCase().includes(filter.toLowerCase()))
    : D.clients;
  const rows = list.slice(0,8).map(c=>{
    const av=(c.nom||'?').slice(0,2).toUpperCase();
    return `<div class="drv-opt" onmousedown="selClient('${JA(c.nom)}','${JA(c.tel||'')}')">
      <div class="av" style="background:linear-gradient(135deg,var(--blue),var(--purple))">${av}</div>
      ${E(c.nom)} ${c.tel?`<span style="font-size:10px;color:var(--muted);margin-left:4px">${E(c.tel)}</span>`:''}
      <span class="bdg bdg-muted" style="margin-left:auto;font-size:9px">${c.type||'standard'}</span>
    </div>`;
  }).join('');
  const newBtn = filter ? `<div class="drv-opt" style="color:var(--green);border-top:1px solid var(--border)" onmousedown="selClient('${filter}','')"><i class="fas fa-plus"></i> Créer "${filter}"</div>` : '';
  drop.innerHTML = rows + newBtn || `<div class="drv-empty">Aucun client — tapez un nom</div>`;
}
window.selClient = function(nom, tel) {
  // Le nom reçu peut être échappé en entités HTML (&#39; &amp; etc.) car il
  // vient du HTML du menu. On le décode pour retrouver le client réel.
  const decoderHtml = (s) => {
    if(!s) return '';
    const t = document.createElement('textarea'); t.innerHTML = s; return t.value;
  };
  nom = decoderHtml(nom);
  tel = decoderHtml(tel);
  document.getElementById('fc-client-input').value = nom;
  document.getElementById('fc-client').value = nom;
  if(tel) document.getElementById('fc-tel').value = tel;
  // Adresses du client : remplissage auto + choix si plusieurs adresses.
  try {
    const norm = (s) => (s||'').toLowerCase().replace(/\s+/g,' ').trim();
    const cl = D.clients || [];
    // 1) correspondance exacte, 2) sinon nom contenu dans l'autre (tolérant)
    let cli = cl.find(c => norm(c.nom) === norm(nom));
    if(!cli) cli = cl.find(c => norm(c.nom) && (norm(c.nom).includes(norm(nom)) || norm(nom).includes(norm(c.nom))));
    // Récupérer l'adresse principale, quel que soit le champ où elle est stockée
    const adressePrincipale = cli ? (cli.adresse || cli.adressePrincipale || cli.adresse_principale || cli.cl_adresse || '') : '';
    const depInput = document.getElementById('fc-dep');
    const zone = document.getElementById('fc-dep-adresses');
    // Construire la liste des adresses disponibles (principale + fréquentes)
    let adresses = [];
    if(cli) {
      if(adressePrincipale) adresses.push({ nom:'Adresse principale', adresse:adressePrincipale });
      if(Array.isArray(cli.adressesFrequentes)) adresses = adresses.concat(cli.adressesFrequentes);
    }

  } catch(e) {}
  closeClientDrop();
  setTimeout(autoFillPrix, 100);
};

// Remplit le champ départ avec l'adresse choisie dans le menu client
window.fcChoisirAdresse = function(adresse) {
  const dep = document.getElementById('fc-dep');
  if(dep) {
    dep.value = adresse;
    dep.dataset.autoClient = '1';
    if(typeof detectCategorie==='function') detectCategorie();
    if(typeof autoFillPrix==='function') autoFillPrix();
    if(typeof genRef==='function') genRef();
  }
};

async function addLog(text, courseIds) {
  const log = {text, at:new Date().toISOString(), by:SESSION.name||'admin'};
  // Transfert(s) concerné(s) : la page Historique regroupe ainsi toutes les
  // actions faites sur un même transfert (03/12/2026).
  try {
    const l = (Array.isArray(courseIds) ? courseIds : [courseIds]).filter(function(x){ return typeof x === 'string' && x; });
    const u = l.filter(function(x, i){ return l.indexOf(x) === i; }).slice(0, 50);
    if(u.length === 1) log.courseId = u[0];
    else if(u.length > 1) log.courseIds = u;
  } catch(e) {}
  await fbPush('logs', log);
}

// Compare un ancien et un nouvel objet et renvoie une description lisible des
// champs modifiés (« Téléphone: 06… → 07…, Véhicule: berline → van »). Sert à
// rendre le journal précis au lieu de « modifié ». `labels` traduit les noms de
// champs techniques en libellés lisibles ; les champs absents sont ignorés.
function diffChamps(avant, apres, labels) {
  if(!avant) return '';
  const out = [];
  const fmt = v => {
    if(v === true) return 'oui';
    if(v === false) return 'non';
    if(v === '' || v == null) return '∅';
    return String(v);
  };
  for(const cle in labels) {
    const a = avant[cle], b = apres[cle];
    // On ignore les champs techniques qui changent à chaque sauvegarde
    if(cle === 'updatedAt') continue;
    if(fmt(a) !== fmt(b)) {
      out.push(`${labels[cle]}: ${fmt(a)} → ${fmt(b)}`);
    }
  }
  return out.join(', ');
}

// Compare les listes de passagers avant/après et décrit précisément qui a été
// ajouté ou retiré, avec nom et téléphone. Ex : « +1 passager : Marie Martin
// (06 12 …) ; -1 passager : Jean Dupont ».
function diffPassagers(avant, apres) {
  const nom = p => ((p.prenom||'')+' '+(p.nom||'')).trim() || '(sans nom)';
  const cle = p => (nom(p)+'|'+(p.tel||'')).toLowerCase();
  const listA = Array.isArray(avant) ? avant : [];
  const listB = Array.isArray(apres) ? apres : [];
  const setA = new Set(listA.map(cle));
  const setB = new Set(listB.map(cle));
  const ajoutes = listB.filter(p => !setA.has(cle(p)));
  const retires = listA.filter(p => !setB.has(cle(p)));
  const desc = p => nom(p) + (p.tel ? ' ('+p.tel+')' : '') + (p.vol ? ' ✈️'+p.vol : '');
  const parts = [];
  if(ajoutes.length) parts.push('➕ '+ajoutes.length+' passager'+(ajoutes.length>1?'s':'')+' ajouté'+(ajoutes.length>1?'s':'')+' : '+ajoutes.map(desc).join(', '));
  if(retires.length) parts.push('➖ '+retires.length+' passager'+(retires.length>1?'s':'')+' retiré'+(retires.length>1?'s':'')+' : '+retires.map(desc).join(', '));
  return parts.join(' | ');
}

// ── DISPATCH ──
// Construit une seule chaine de recherche a partir de TOUS les champs utiles
// d'une course (y compris les passagers et les references LogiPax), afin que la
// barre de recherche du dispatch retrouve n'importe quelle course, quel que
// soit le terme saisi : nom de client, passager, chauffeur, adresse, numero de
// vol, numero de bon, telephone, immatriculation, prix, note...
function texteRecherche(c) {
  if(c.__idx) return c.__idx; // memorise : evite de tout reconcatener a chaque frappe
  const bouts = [
    c.client, c.passager, c.chauffeur, c.chauffeurTel,
    c.depart, c.lieu, c.arrivee, c.duree, c.terminaux,
    c.vol, c.tel, c.email, c.mail, c.notes, c.ref, c.reference,
    c.statut, c.type, c.vehicule, c.vehMarque, c.vehModele, c.vehImmat,
    c.logipaxNumBon, c.logipaxIdCourse, c.source,
    c.prix != null ? String(c.prix) : '',
    c.pax != null ? String(c.pax) : '',
    c.datetime, c._id,
  ];
  if(Array.isArray(c.passagers)) {
    for(const p of c.passagers) {
      if(!p) continue;
      bouts.push(p.prenom, p.nom, p.tel, p.email);
    }
  }
  const idx = bouts.filter(Boolean).join(' ').toLowerCase();
  try { Object.defineProperty(c, '__idx', { value: idx, enumerable: false }); } catch(e) {}
  return idx;
}

// Efface la recherche ET les bornes de dates du dispatch en un seul clic.
window.resetRechercheDispatch = function() {
  const ids = ['ds-q','ds-d1','ds-d2'];
  for(const id of ids){ const el=document.getElementById(id); if(el) el.value=''; }
  renderDispatch();
};

function renderDispatch() {
  const q=(document.getElementById('ds-q')?.value||'').trim().toLowerCase();
  const s=document.getElementById('ds-s')?.value||'';
  const t=document.getElementById('ds-t')?.value||'';
  const d1=document.getElementById('ds-d1')?.value||'';
  const d2=document.getElementById('ds-d2')?.value||'';
  // Recherche multi-mots : "karim cdg" ne remonte que les courses contenant
  // les DEUX termes, dans n'importe quel champ et n'importe quel ordre.
  const mots=q?q.split(/\s+/).filter(Boolean):[];
  let list=D.courses.filter(c=>{
    const ms=!s||c.statut===s;const mt=!t||c.type===t;
    // Bornes de dates (comparaison sur la partie AAAA-MM-JJ de c.datetime)
    const jour=(c.datetime||'').slice(0,10);
    const md=(!d1||(jour&&jour>=d1))&&(!d2||(jour&&jour<=d2));
    const idx=mots.length?texteRecherche(c):'';
    const mq=!mots.length||mots.every(m=>idx.includes(m));
    return ms&&mt&&md&&mq;
  });
  const cnt=document.getElementById('ds-cnt');
  if(cnt){
    const total=D.courses.length;
    const filtre=(q||s||t||d1||d2);
    cnt.textContent=filtre
      ? `${list.length} / ${total} course${total!==1?'s':''}`
      : `${list.length} course${list.length!==1?'s':''}`;
    cnt.className=filtre?'bdg bdg-gold':'bdg bdg-muted';
  }
  // c66 : tableau caché (vue agenda) → on ne le construit pas ; on le vide s'il était rempli. Il est construit
  // dès qu'on passe en vue « Tableau » (switchDispatchView appelle renderDispatch après l'avoir affiché).
  try {
    const _vueTab=document.getElementById('dv-planning-table');
    const _pgD=document.getElementById('page-dispatch');   // c69 : page Dispatch cachée → même traitement
    if((_vueTab && _vueTab.style.display==='none') || (_pgD && !_pgD.classList.contains('on'))){
      const _tb0=document.getElementById('tb-dispatch'); if(_tb0 && _tb0.firstChild) _tb0.innerHTML='';
      const _kb0=document.getElementById('kb-dispatch'); if(_kb0 && _kb0.firstChild) _kb0.innerHTML='';
      window._dsLimite = 0;
      return;
    }
  } catch(e) {}
  const tb=document.getElementById('tb-dispatch');
  const _dvT=document.getElementById('dv-table'), _dvK=document.getElementById('dv-kanban');
  const _kanbanVu=!!(_dvK && _dvK.style.display!=='none');
  if(tb && !(_kanbanVu && _dvT && _dvT.style.display==='none')){
    // c69 : 300 lignes à la fois (1 000 lignes = 50 000 éléments et un blocage à chaque rafraîchissement).
    const _lim = window._dsLimite || 300; const _total = list.length; const _vues = _total > _lim ? list.slice(0, _lim) : list;
    if(!list.length){tb.innerHTML=`<tr><td colspan="11" class="t-empty"><i class="fas fa-inbox"></i><p>Aucune course</p></td></tr>`;}
    else tb.innerHTML=_vues.map(c=>`<tr>
      <td><input type="checkbox" class="row-chk" data-id="${c._id}" onchange="onChkChange()" style="cursor:pointer;width:14px;height:14px"></td>
      <td class="col-dt" style="font-size:10px;white-space:nowrap">${fdt(c.datetime)}</td>
      <td class="col-dep" style="font-size:11px;max-width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(raccourcirLieu(c.depart||c.lieu))}</td>
      <td class="col-arr" style="font-size:11px;max-width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(c.arrivee||c.duree||'—')}</td>
      <td class="col-veh" style="font-size:11px">${vI(c.vehicule)}</td>
      <td class="col-chauff" style="font-size:11px">${c.chauffeur ? E(c.chauffeur) : '<span style="color:var(--muted)">—</span>'}</td>
      <td class="col-term" style="font-size:10px;color:var(--blue)">${(c.terminaux||'—').replace(/CDG/g,'').replace(/ORY/g,'ORY')}</td>
      <td class="col-client"><strong style="font-size:12px">${E(c.client||'—')}</strong>
        ${c.passagers&&c.passagers.length?(() => {
          const presents = c.passagers.filter(p=>p.present!==false).length;
          // ★ Pastilles ✓/✗ par passager — visible directement dans Dispatch pour
          // que le dispatch sache qui le chauffeur a récupéré sans ouvrir le modal.
          // Un petit carré vert ✓ = présent, rouge ✗ = absent.
          const pastilles = c.passagers.map((p,i) => {
            const isPresent = p.present !== false;
            const nom = ((p.prenom||'')+' '+(p.nom||'')).trim() || ('Pax '+(i+1));
            const titre = nom + ' — ' + (isPresent ? 'présent ✓' : 'ABSENT ✗');
            return '<span title="'+E(titre)+'" style="display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;background:'+(isPresent?'#16a34a':'#dc2626')+';color:#fff;border-radius:3px;font-size:10px;font-weight:800;line-height:1;margin-right:2px">'+(isPresent?'✓':'✗')+'</span>';
          }).join('');
          return '<br><span style="font-size:10px;color:var(--blue);display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap">'
            + '<span>'+presents+'/'+c.passagers.length+' pax</span>'
            + pastilles
            + '<button onclick="viewPax(\''+c._id+'\')" style="background:none;border:none;color:var(--gold);cursor:pointer;font-size:10px;padding:0">👥 voir</button>'
            + '</span>';
        })():''}</td>
      <td class="col-pax" style="font-size:11px">${c.pax||1}</td>
      <td class="col-ttc text-gold fw7" style="font-size:11px">
        ${fp(c.prix)}
        ${c.payMode==='direct'?`<br><span style="font-size:9px;color:var(--orange)">🚗 Direct</span>`:''}
        ${c.marge>0?`<br><span style="font-size:9px;color:var(--gold)">Marge: ${parseFloat(c.marge).toFixed(0)}€</span>`:''}
      </td>
      <td class="col-statut">${sBdg(c.statut)}</td>
      <td>
        <div style="display:flex;gap:3px;flex-wrap:wrap">
          <button class="btn btn-p btn-xs" onclick="editCourse('${c._id}')"><i class="fas fa-folder-open"></i> Ouvrir</button>
          ${!c.chauffeur?`<button class="btn btn-xs" onclick="autoDispatch('${c._id}')" style="background:#7c3aed;border:none;color:#fff;border-radius:var(--r-xs);padding:3px 7px;cursor:pointer;font-size:10px;font-weight:700"><i class="fas fa-bolt"></i> Auto</button>`:''}
          <select onchange="updStatut('${c._id}',this.value);this.value=''" style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-xs);padding:3px 5px;color:var(--white);font-size:9px;outline:none;cursor:pointer">
            <option value="">Statut...</option>
            <option value="en_attente">⏳ En attente</option><option value="attribuee">👤 Attribuée</option>
            <option value="acceptee">✅ Accepté</option><option value="en_route">🚗 En route</option>
            <option value="sur_place">📍 Sur place</option><option value="onboard">👤 Client à bord</option>
            <option value="depose">🏁 Déposé</option><option value="terminee">✔ Terminée</option>
            <option value="facturee">📄 Facturée</option><option value="payee">💚 Payée</option>
            <option value="annulee">✗ Annulée</option><option value="noshow">👻 No-show</option>
          </select>
          <button class="btn btn-ghost btn-xs" onclick="openAssign('${c._id}')" aria-label="Attribuer"><i class="fas fa-user-check" aria-hidden="true"></i></button>
          ${c.client?`<button class="btn btn-xs" onclick="notifierClientArrivee('${c._id}')" style="background:#0ea5e9;border:none;color:#fff;border-radius:var(--r-xs);padding:3px 7px;cursor:pointer;font-size:10px;font-weight:700" title="Prévenir le client de l'arrivée" aria-label="Prévenir le client de l'arrivée"><i class="fas fa-bell" aria-hidden="true"></i></button>`:''}
          <button class="btn btn-d btn-xs" onclick="delCourse('${c._id}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button>
        </div>
      </td>
    </tr>`).join('') + (_total > _vues.length ? `<tr><td colspan="11" style="text-align:center;padding:16px"><span style="color:var(--muted);font-size:12px;margin-right:10px">${_vues.length} transferts affichés sur ${_total}</span><button class="btn btn-ghost btn-sm" onclick="dsAfficherPlus(300)">Afficher 300 de plus</button> <button class="btn btn-ghost btn-sm" onclick="dsAfficherPlus(0)">Tout afficher</button></td></tr>` : '');
  }
  else if(tb && tb.firstChild) tb.innerHTML='';
  // Kanban (c69 : construit seulement quand il est affiché)
  const kb=document.getElementById('kb-dispatch');
  if(kb && !_kanbanVu){ if(kb.firstChild) kb.innerHTML=''; }
  else if(kb){
    const cols=[{k:['nouvelle','en_attente'],l:'En attente',c:'var(--orange)'},{k:['attribuee','acceptee'],l:'Attribuée',c:'var(--blue)'},{k:['en_route','onboard','en_cours'],l:'En cours',c:'var(--green)'},{k:['terminee','facturee','payee'],l:'Terminée',c:'var(--muted2)'}];
    kb.innerHTML=cols.map(col=>{
      const items=list.filter(c=>col.k.includes(c.statut));
      return`<div class="kb-col"><div class="kb-ch"><div class="kb-ct"><span style="color:${col.c}">●</span> ${col.l}</div><span class="kb-cc">${items.length}</span></div>
      <div class="kb-items">${items.map(c=>`<div class="kb-card" onclick="openAssign('${c._id}')">
        <div style="font-size:12px;font-weight:600;margin-bottom:4px">${E(c.client)} ${tBdg(c.type)}</div>
        <div style="font-size:10px;color:var(--muted2);margin-bottom:6px">${E(raccourcirLieu(c.depart||c.lieu))}</div>
        <div style="display:flex;justify-content:space-between"><span style="font-size:10px;color:var(--muted)">${fdt(c.datetime)}</span><span class="text-gold fw7" style="font-size:11px">${fp(c.prix)}</span></div>
        ${c.chauffeur?`<div style="margin-top:4px;font-size:10px;color:var(--blue)">👤 ${E(c.chauffeur)}</div>`:''}
      </div>`).join('')}</div></div>`;
    }).join('');
  }
}

// Bascule Liste / Kanban sur la page Dispatch
// (le sélecteur appelait switchView() qui n'était pas définie — corrigé)
window.switchView = function(view) {
  const tbl = document.getElementById('dv-table');
  const kb = document.getElementById('dv-kanban');
  if(tbl) tbl.style.display = view === 'kanban' ? 'none' : 'block';
  if(kb) kb.style.display = view === 'kanban' ? 'block' : 'none';
  try { renderDispatch(); } catch(e) {}   // c69 : la vue choisie est construite à ce moment-là
};
// c69 : tableau du Dispatch — afficher plus de lignes (0 = tout).
window.dsAfficherPlus = function(n) { window._dsLimite = n ? ((window._dsLimite || 300) + n) : 1000000; try { renderDispatch(); } catch(e) {} };

// ── TOUS LES TRANSFERTS D'UN CLIENT ──
window.viewClientCourses = function(clientName) {
  const courses = D.courses.filter(c=>c.client===clientName)
    .sort((a,b)=>new Date(a.datetime)-new Date(b.datetime));
  const color = getClientColor(clientName, courses[0]||{});
  const info = getClientInfo(clientName);

  // Grouper par jour
  const byDay = {};
  courses.forEach(c=>{
    const d = c.datetime?.slice(0,10)||'—';
    if(!byDay[d]) byDay[d] = [];
    byDay[d].push(c);
  });

  const ov = document.createElement('div');
  ov.id = 'client-courses-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:620;display:flex;flex-direction:column;overflow:hidden';
  ov.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;padding:calc(16px + env(safe-area-inset-top, 0px)) 20px 16px;border-bottom:1px solid #f0f0f0">
      <button onclick="document.getElementById('client-courses-ov').remove()" style="background:none;border:none;font-size:30px;cursor:pointer;color:#333;padding:8px">✕</button>
      <div style="width:18px;height:18px;border-radius:5px;background:${color};flex-shrink:0"></div>
      <div>
        <div style="font-size:22px;font-weight:600;color:#1a1a1a">${info.label||clientName}</div>
        <div style="font-size:20px;color:#888">${courses.length} transfert(s)</div>
      </div>
    </div>
    <div style="flex:1;overflow-y:auto;padding:16px 20px 40px">
      ${Object.entries(byDay).map(([day, items])=>{
        const dayLabel = day!=='—' ? new Date(day).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}) : 'Sans date';
        return `<div style="font-size:20px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:1px;margin:18px 0 10px">${dayLabel}</div>`
          + items.map(c=>{
            const time = c.datetime?.slice(11,16)||'—';
            const terms = c.terminaux ? c.terminaux.replace(/CDG/g,'') : '';
            const codeFact = (c.codeFact||c.ref||'').split('/').filter(x=>x&&x!=='NC').slice(0,3).join(' / ');
            return `<div onclick="document.getElementById('client-courses-ov').remove();viewCourseDetail('${c._id}')"
              style="background:${color};border-radius:10px;padding:12px 14px;margin-bottom:6px;cursor:pointer;color:#fff">
              <div style="font-size:20px;font-weight:700;line-height:1.3">${E(raccourcirLieu(c.depart||c.lieu))} / ${E(raccourcirLieu(c.arrivee||c.duree))}${terms?' / '+terms:''}</div>
              <div style="font-size:20px;opacity:0.92;margin-top:3px">${time} à ${codeFact?codeFact+' / ':''}${E(c.chauffeur||'À assigner')}</div>
            </div>`;
          }).join('');
      }).join('')}
      ${!courses.length?'<div style="text-align:center;padding:60px;color:#aaa">Aucun transfert pour ce client</div>':''}
    </div>`;
  document.body.appendChild(ov);
};

window.duplicateCourse = async function(id) {
  const c = D.courses.find(x=>x._id===id);
  if(!c) return;
  // Délai de réservation (Sprinter, Classe S, Limousine) : une copie est une nouvelle réservation — refusée si
  // sa date tombe dans le délai à venir.
  try { await resaDelaisCharger(); if (resaTropTot(c.vehicule, c.datetime, true)) { showToast(resaMessage(c.vehicule) + ' Copie impossible à cette date.', true); return; } } catch(e){}
  const copy = {...c};
  delete copy._id;
  // Une copie est un NOUVEAU transfert : on retire tout ce qui appartient à
  // l'original — chauffeur (sinon la copie restait dans l'app du chauffeur
  // alors qu'elle s'affichait « À assigner »), lien externe (même lien pour 2
  // courses), numéro LogiPax (la copie modifiait le bon LogiPax de l'original),
  // paiement, horaires de déroulement, offres en cours…
  const _aRetirer = ['chauffeurId','chauffeurUid','chauffeurTel','extToken','extChauffeurNom','extChauffeurTel','extIdentifiedAt','extLastLat','extLastLng','extLastPos','lastLat','lastLng',
    'logipaxNumBon','logipaxIdCourse','logipaxSynced','logipaxErreur','logipaxARelancer','logipaxId','paye','payee','payeLe','paiement_statut','paiementId','paiementMode','paiementLe','stripeSessionId','stripePaid','payLienId',
    'accepteePar','accepteeLe','attribueeLe','heureDepose','heureTerminee','terminatedAt','annuleePar','annuleeLe','offerChauffeurId','offerExpiresAt','offerCandidateIds','sousTraitance','vehImmat','vehModele','updatedAt'];
  _aRetirer.forEach(function(k){ delete copy[k]; });
  copy.statut = 'nouvelle';
  copy.chauffeur = '';
  copy.dupliqueDe = id;
  copy.dupliqueDate = copy.datetime || null;   // date héritée de l'original (voir resaCopieSansDate)
  copy.createdAt = new Date().toISOString();
  const _idCopie = await fbPush('courses', copy);
  if(!_idCopie) { showToast('❌ La copie n\'a pas pu être enregistrée (refus du serveur). Réessayez ou reconnectez-vous.', true); return; }   // c70
  const ov = document.getElementById('course-detail-ov');
  if(ov) ov.remove();
  await loadAll();
  showToast('✓ Course dupliquée');
};

async function updStatut(id, statut) {
  if(!statut)return;
  await fbUpdate('courses', id, {statut, updatedAt:new Date().toISOString()});
  await addLog(`Statut course mis à jour → ${statut}`, id);
  // Synchroniser vers LogiPax (Deloitte / Magical Shuttle uniquement)
  const c = D.courses.find(x=>x._id===id);
  if(c) { const updated = {...c, statut}; syncToLogipax(updated, updated.logipaxNumBon ? 'update' : 'insert'); }
  await loadAll();
  showToast('Statut mis à jour ✓');
}

async function delCourse(id) {
  const c = D.courses.find(x=>x._id===id);
  const label = c ? `${E(c.client||'')} ${c.datetime?.slice(0,10)||''}` : '';
  // confirm() bloqué sur GitHub Pages - on utilise showConfirm custom
  showConfirm('Supprimer cette course ?', label, async()=>{
    showToast('Suppression...');
    try {
      // ARCHIVAGE AVANT SUPPRESSION : la course entiere est copiee dans
      // /courses_supprimees avec la date, l'auteur et la cle d'origine. Une
      // suppression par erreur reste ainsi recuperable, et on garde une trace
      // de qui a supprime quoi.
      if(c) {
        try {
          await fbPush('courses_supprimees', {
            ...c,
            _cleOrigine: id,
            supprimeeLe: new Date().toISOString(),
            supprimeePar: (SESSION && (SESSION.name || SESSION.email)) || 'inconnu',
            supprimeeParRole: (SESSION && SESSION.role) || '—',
          });
        } catch(eArch) {
          // L'archivage ne doit pas empecher la suppression, mais on previent.
          console.warn('Archivage impossible :', eArch);
        }
      }
      const r = await fetch(`${FB_URL}/courses/${id}.json${authParam(await getAuthToken())}`, {method:'DELETE'});
      if(r.ok) {
        const dtSup = c?.datetime ? new Date(c.datetime).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : '';
        const paxSup = (c?.passagers||[]).length;
        const trajSup = c ? ((c.depart||c.lieu||'?')+' → '+(c.arrivee||'?')) : '';
        await addLog(`🗑️ Course supprimée : ${c?.client||label||id}${dtSup?' — 📅 '+dtSup:''}${trajSup?' — 📍 '+trajSup:''}${paxSup?' — 👥 '+paxSup+' pax':''}${c?.chauffeur?' — 👤 '+c.chauffeur:''}`, id);
        await loadAll();
        showToast('✓ Course supprimée (archivée)');
      } else {
        showToast('Erreur : ' + r.status, true);
      }
    } catch(e) {
      showToast('Erreur d\'envoi. Réessayez.', true);
    }
  });
}

// ── PASSAGERS ──
let paxCounter = 0;
const PAX_CAP = {berline:3,eco:3,van:8,sprinter:19,bus:35,pmr:4,limousine:8,classes:3};

// ── DÉLAI MINIMUM DE RÉSERVATION PAR GAMME (16/12/2026, décisions de Mustafa) ──
// Sprinter, Classe S et Limousine se réservent un certain nombre d'heures à l'avance. Le nombre d'heures est
// réglé par l'admin (Tarifs → « Délai minimum de réservation ») ; 0 = aucun délai. Par défaut : Sprinter 48 h,
// Classe S 12 h, Limousine 0. La règle vaut pour tout le monde : client, partenaire, dispatch, admin.
// Elle vaut pour toute NOUVELLE réservation (y compris une copie) et pour une modification qui change la gamme
// ou qui ramène le transfert à l'intérieur du délai.
// Ne bloque pas : un transfert déjà enregistré (on peut toujours l'attribuer, le compléter, décaler son heure
// s'il est déjà dans le délai), la saisie après coup d'un transfert passé par le dispatch, les imports
// (Excel, LogiPax). Depuis le 16/12/2026 au soir (c17), la règle vaut aussi pour l'espace privé des gérants
// (nouveau transfert, modification, copie) et pour les réservations de leurs clients.
const RESA_DELAIS_DEFAUT = { sprinter: 48, classes: 12, limousine: 0, pmr: 48 };
const RESA_DELAIS = Object.assign({}, RESA_DELAIS_DEFAUT);
const RESA_DELAIS_CHAMPS = { sprinter: 'delaiSprinter', classes: 'delaiClasses', limousine: 'delaiLimousine', pmr: 'delaiPmr' };
const RESA_GAMMES_NOM = { sprinter: 'Sprinter', classes: 'Classe S', limousine: 'Limousine', pmr: 'Fauteuil roulant (PMR)' };
let _resaDelaisLe = 0;
// Reprend les délais enregistrés avec les tarifs hors zone (fiche « config_tarif », lisible par tous les comptes).
function resaDelaisAppliquer(cfg) {
  if (!cfg || typeof cfg !== 'object') return;
  Object.keys(RESA_DELAIS_CHAMPS).forEach(function (v) {
    const brut = cfg[RESA_DELAIS_CHAMPS[v]];
    if (brut === undefined || brut === null || brut === '') return;
    const n = parseFloat(brut);
    if (!isNaN(n) && n >= 0) RESA_DELAIS[v] = Math.min(n, 720);
  });
}
async function resaDelaisCharger(force) {
  if (!force && Date.now() - _resaDelaisLe < 120000) return RESA_DELAIS;
  try { const hz = await fbGet('config_tarif'); if (hz && hz[0]) resaDelaisAppliquer(hz[0]); _resaDelaisLe = Date.now(); } catch (e) {}
  return RESA_DELAIS;
}
function resaDelaiH(veh) { return parseFloat(RESA_DELAIS[veh]) || 0; }
function resaDelaiTexte(h) { return String(Math.round(h * 100) / 100).replace('.', ',') + ' h'; }
function resaTropTot(veh, datetime, passeAutorise) {
  const h = resaDelaiH(veh);
  if (!h || !datetime) return false;
  const t = new Date(datetime).getTime();
  if (isNaN(t)) return false;
  if (passeAutorise && t < Date.now() - 60000) return false;     // transfert passé, saisi après coup
  return t < Date.now() + h * 3600000;
}
// avant = la course telle qu'elle est enregistrée (modification), ou null (nouvelle réservation).
function resaRefuse(veh, datetime, avant, passeAutorise) {
  if (!resaTropTot(veh, datetime, passeAutorise)) return false;
  if (!avant) return true;                                       // nouvelle réservation
  if (avant.vehicule !== veh) return true;                       // le transfert change de gamme
  const a = new Date(avant.datetime || '').getTime(), n = new Date(datetime).getTime();
  if (!isNaN(a) && a === n) return false;                        // date inchangée : rien à refuser
  if (resaCopieSansDate(avant)) return true;                     // copie : lui choisir une date = nouvelle réservation
  return !resaTropTot(veh, avant.datetime, false);               // on ramène dans le délai un transfert qui n'y était pas
}
// Une copie porte d'abord la date de l'original (souvent passée). Tant qu'on ne lui a pas donné sa propre date,
// ce n'est pas « un transfert déjà dans le délai » : c'est une nouvelle réservation. Correction du 16/12/2026
// (c17) : sans cela, copier un ancien Sprinter puis le dater au lendemain passait à travers la règle.
function resaCopieSansDate(c) {
  try {
    if (!c || !c.dupliqueDe) return false;
    if (c.dupliqueDate) return c.dupliqueDate === c.datetime;
    const src = (D.courses || []).find(function (x) { return x._id === c.dupliqueDe; });
    return !!(src && src.datetime === c.datetime);
  } catch (e) { return false; }
}
window.resaCopieSansDate = resaCopieSansDate;
function resaDateMin(veh) { return new Date(Date.now() + resaDelaiH(veh) * 3600000); }
function resaMessage(veh, pourClient) {
  let quand = '';
  const en = !!pourClient && (typeof CLIENT_LANG === 'string') && CLIENT_LANG !== 'fr';
  const nom = RESA_GAMMES_NOM[veh] || veh, h = resaDelaiH(veh);
  try { quand = resaDateMin(veh).toLocaleString(en ? 'en-GB' : 'fr-FR', { weekday:'long', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' }); } catch(e){}
  if (en) return nom + ': please book at least ' + h + ' hours in advance' + (quand ? ' (from ' + quand + ')' : '') + '.';
  return nom + ' : réservation au moins ' + resaDelaiTexte(h) + ' à l\'avance' + (quand ? ' (à partir du ' + quand + ')' : '') + '.';
}
window.resaDelaisAppliquer = resaDelaisAppliquer; window.resaDelaisCharger = resaDelaisCharger; window.resaDelaiH = resaDelaiH;
window.resaTropTot = resaTropTot; window.resaRefuse = resaRefuse; window.resaMessage = resaMessage; window.resaDateMin = resaDateMin;
// Admin : enregistrer les délais (Tarifs → « Délai minimum de réservation »).
window.saveDelaisResa = async function() {
  if(SESSION.role!=='admin'){ showToast('Réservé à l\'administrateur', true); return; }
  const lireChamp = (id, def) => { const v = String(document.getElementById(id)?.value || '').trim(); if(v === '') return def; const n = parseFloat(v.replace(',', '.')); return (isNaN(n) || n < 0) ? def : Math.min(n, 720); };
  const data = {
    delaiSprinter: lireChamp('dl-sprinter', RESA_DELAIS_DEFAUT.sprinter),
    delaiClasses: lireChamp('dl-classes', RESA_DELAIS_DEFAUT.classes),
    delaiLimousine: lireChamp('dl-limousine', RESA_DELAIS_DEFAUT.limousine),
    delaiPmr: lireChamp('dl-pmr', RESA_DELAIS_DEFAUT.pmr),
    updatedAt: new Date().toISOString(),
  };
  const existing = await fbGet('config_tarif');
  if(existing && existing[0]) { await fbUpdate('config_tarif', existing[0]._id, data); }
  else { await fbPush('config_tarif', Object.assign({}, DEFAULT_HORS_ZONE, data)); }
  resaDelaisAppliquer(data); _resaDelaisLe = Date.now();
  ['sprinter','classes','limousine','pmr'].forEach(v => { const el = document.getElementById('dl-'+v); if(el) el.value = RESA_DELAIS[v]; });
  showToast(`Délais enregistrés ✓ — Sprinter ${resaDelaiTexte(RESA_DELAIS.sprinter)} · Classe S ${resaDelaiTexte(RESA_DELAIS.classes)} · Limousine ${resaDelaiTexte(RESA_DELAIS.limousine)} · PMR ${resaDelaiTexte(RESA_DELAIS.pmr)}`);
  try { await addLog(`Délais de réservation : Sprinter ${RESA_DELAIS.sprinter} h, Classe S ${RESA_DELAIS.classes} h, Limousine ${RESA_DELAIS.limousine} h, PMR ${RESA_DELAIS.pmr} h`); } catch(e){}
};

window.updatePaxMax = function() {
  const veh = document.getElementById('fc-veh').value;
  const max = PAX_CAP[veh]||3;
  const count = document.querySelectorAll('.pax-row').length;
  const warn = document.getElementById('pax-cap-warn');
  if(warn) warn.style.display = count >= max ? 'inline' : 'none';
  autoSelectVehicle(count);
};

// Sélection auto du véhicule selon le nombre de passagers
function autoSelectVehicle(count) {
  const sel = document.getElementById('fc-veh');
  if(!sel) return;
  const current = sel.value;
  // Déterminer le véhicule minimum nécessaire
  let needed;
  if(count <= 3) needed = 'berline';
  else if(count <= 8) needed = 'van';
  else if(count <= 19) needed = 'sprinter';
  else needed = 'bus';
  // Ne descendre en gamme que si nécessaire (ne pas rétrograder un choix manuel plus grand)
  // La limousine n'entre PAS dans la progression automatique : c'est une
  // prestation haut de gamme choisie explicitement par le dispatch, jamais
  // deduite du nombre de passagers (sinon toute course a 8 pax basculerait
  // en limousine et serait facturee au mauvais tarif).
  const order = {berline:0, eco:0, van:1, sprinter:2, bus:3};
  if(order[current] === undefined) return; // limousine/pmr : choix manuel respecte
  if(order[needed] > order[current]) {
    sel.value = needed;
    const labels = {berline:'Berline',eco:'Éco', van:'Van', sprinter:'Sprinter', bus:'Bus', pmr:'Van PMR', limousine:'Limousine'};
    showToast(`🚗 Passé en ${labels[needed]} (${count} passagers)`);
  }
}

// Sépare "Nom Prénom 06 12 34 56 78" en {nom, tel} en détectant un numéro
// de téléphone à la fin (+/0 suivi de 8+ caractères chiffres/espaces/tirets).
function _splitNomTel(s) {
  if(!s) return {nom:'', tel:''};
  const txt = String(s).trim();
  // D'abord un vrai numéro (+33…, 0033…, 06…, ou 8+ chiffres collés) : évite
  // d'avaler un chiffre du nom (« test 1 0033… » donnait tel = « 1 0033… »).
  const m = txt.match(/((?:\+|00|0)\d[\d\s\.\-\(\)]{6,}|\d{8,})$/) || txt.match(/([\+\d][\d\s\.\-\(\)]{8,})$/);
  if(m) return { nom: txt.slice(0, m.index).trim(), tel: m[1].trim() };
  return { nom: txt, tel: '' };
}

// Parse un texte LIBRE (sans aucun /) et essaie d'extraire :
//   - heure HH:MM en début   (optionnel)
//   - n° de vol (chiffres ou lettres+chiffres, 2-8 car.) en 2ème position (optionnel)
//   - téléphone à la fin      (optionnel)
//   - le reste = Nom Prénom
// Exemples qui marchent :
//   "Akdogan Mustafa 0033686680017"
//   "10:00 Akdogan Mustafa 0033686680017"
//   "1022 Akdogan Mustafa 0033686680017"
//   "10:00 1022 Akdogan Mustafa 0033686680017"
//   "TO3910 Angela Bruciafreddo +393491972346"
//   "Mustafa"              (juste un nom)
//   "0033686680017"        (juste un tél)
function _parseFreeForm(txt) {
  let s = String(txt||'').trim();
  let harrivee='', vol='', nomBrut='', tel='';
  if(!s) return {harrivee, vol, nom:'', tel};

  // 1) Heure en tête : HH:MM, HHhMM, HH:MM:SS
  const mTime = s.match(/^(\d{1,2})[:h.](\d{2})(?:[:h.]\d{2})?\s+/);
  if(mTime) {
    harrivee = mTime[1].padStart(2,'0') + ':' + mTime[2];
    s = s.slice(mTime[0].length).trim();
  }

  // 2) N° de vol en tête : code court (2-8 car. alphanum, contient au moins 1 chiffre),
  //    suivi d'espace puis d'une LETTRE (= début du nom).
  //    Évite de prendre "Mustafa" (pas de chiffre) ou "Dupont" comme vol.
  const mVol = s.match(/^([A-Za-z0-9]{2,8})\s+([A-Za-zÀ-ÿ])/);
  if(mVol && /\d/.test(mVol[1])) {
    vol = mVol[1];
    s = s.slice(mVol[1].length).trim();
  }

  // 3) Téléphone à la fin + nom
  const sp = _splitNomTel(s);
  return { harrivee, vol, nom: sp.nom, tel: sp.tel };
}

function parsePaxLine(line) {
  // Formats supportés — détection auto sur le nombre de segments :
  //   LONG  : H.Arrivée / Vol / Terminal / RéfClient / Nom Prénom / Téléphone
  //           ex: 07:20 / TO3910 / 3 / R4N7XF3F5KF / Angela Bruciafreddo / +393491972346
  //   COURT : H.Arrivée / Vol / NbPax / Nom Prénom Téléphone
  //           ex: 10:00 / 1022 / 1 / Akdogan Mustafa 0033686680017
  //   LIBRE : aucun /  — ex: "Akdogan Mustafa 0033686680017", "10:00 1022 Mustafa 06…"
  const parts = String(line||'').split('/').map(s=>s.trim());

  // Smart : si la 1ere colonne n'est PAS une heure (HH:MM/HHhMM), on considere
  // qu'il n'y a pas d'heure dans la ligne et on insere une colonne vide en tete
  // pour que le parsing par position reste correct (vol → position 1, etc.).
  // Evite que "EZY3034" (un vol) soit confondu avec une heure.
  if (parts.length > 0 && parts[0] && !/^\d{1,2}[:h.]\d{2}$/.test(parts[0])) {
    parts.unshift('');
  }

  let harrivee='', vol='', terminal='', refClient='', nomBrut='', tel='';

  if (parts.length >= 5) {
    // Format LONG (5, 6 ou PLUS si l'utilisateur a mis des "/" en trop dans
    // le nom). On garde les 4 premieres colonnes structurees et on recombine
    // TOUT le reste comme nom+tel pour ne rien perdre.
    harrivee  = parts[0]||'';
    vol       = parts[1]||'';
    terminal  = parts[2]||'';
    refClient = parts[3]||'';
    const resteFields = parts.slice(4);
    const dernier = (resteFields[resteFields.length-1]||'').trim();
    const dernierNet = dernier.replace(/[\s\-\(\)\.]/g,'');
    // Si le DERNIER segment est purement un telephone (format long classique)
    if (resteFields.length > 1 && /^[\+\d]{7,15}$/.test(dernierNet)) {
      tel = dernier;
      nomBrut = resteFields.slice(0, -1).join(' / ').trim();
    } else {
      // Sinon tout en un : on recombine puis on extrait le tel de la fin
      const combine = resteFields.join(' / ').trim();
      const sp = _splitNomTel(combine);
      nomBrut = sp.nom; tel = sp.tel;
    }
  } else if (parts.length === 4) {
    // Format COURT : heure / vol / nb / Nom Tél
    harrivee = parts[0]||'';
    vol      = parts[1]||'';
    terminal = parts[2]||'';
    const sp = _splitNomTel(parts[3]||'');
    nomBrut = sp.nom; tel = sp.tel;
  } else if (parts.length === 3) {
    harrivee = parts[0]||'';
    vol      = parts[1]||'';
    const sp = _splitNomTel(parts[2]||'');
    nomBrut = sp.nom; tel = sp.tel;
  } else if (parts.length === 2) {
    vol = parts[0]||'';
    const sp = _splitNomTel(parts[1]||'');
    nomBrut = sp.nom; tel = sp.tel;
  } else {
    // LIBRE : pas de slash du tout → heuristique heure/vol/nom/tél
    const ff = _parseFreeForm(parts[0]||'');
    harrivee = ff.harrivee;
    vol      = ff.vol;
    nomBrut  = ff.nom;
    tel      = ff.tel;
  }

  // Prénom = premier mot, Nom = le reste
  const mots = String(nomBrut||'').split(/\s+/).filter(Boolean);
  const prenom = mots[0]||'';
  const nom    = mots.slice(1).join(' ')||'';

  return { harrivee, vol, terminal, refClient, nom, prenom, tel, present: true };
}

// AUTO-RATTRAPAGE pour les courses enregistrées AVANT la correction du parser.
// Si prenom+nom sont vides, on va chercher le nom et le téléphone dans les
// champs qui ont pu les absorber à cause de l'ancien parser :
//   - refClient  (format "10:00 / 1022 / 1 / Akdogan Mustafa 0033686680017")
//   - harrivee   (format totalement libre : "Akdogan Mustafa 06…")
//   - terminal   (très rare — texte tombé ici par erreur)
// Ne modifie PAS Firebase, juste l'objet local pour l'affichage.
function _healPax(p) {
  if(!p || typeof p !== 'object') return p;

  // Detection corruption : prenom (ou nom) ressemble a un code (vol/ref), pas
  // a un vrai nom. Ex: "EZY3034", "DE4214", "DJNM6VJ5CQG". On les deplace vers
  // vol/refClient si ces champs sont vides, pour que le vrai nom (dans un
  // autre champ) puisse remonter apres via le heal classique.
  const isCodeLike = (s) => {
    const v = (s||'').trim();
    if(!v) return false;
    // Lettres majuscules + chiffres, sans espace, 4-16 caracteres, >= 1 chiffre
    return /^[A-Z0-9]{4,16}$/.test(v) && /\d/.test(v) && /[A-Z]/.test(v);
  };

  if(isCodeLike(p.prenom) && !((p.nom||'').trim().includes(' '))) {
    // prenom="EZY3034" (vol pattern court) — probablement un code de vol
    if(/^[A-Z]{2,4}\s*\d{2,5}$/.test(p.prenom.trim())) {
      // Format vol → bascule vers champ vol si vide
      if(!(p.vol||'').trim()) { p.vol = p.prenom.trim(); p.prenom = ''; }
    } else {
      // Format reference (12+ chars alphanumerique)
      if(!(p.refClient||'').trim()) { p.refClient = p.prenom.trim(); p.prenom = ''; }
    }
  }
  if(isCodeLike(p.nom) && !(p.prenom||'').trim()) {
    if(/^[A-Z]{2,4}\s*\d{2,5}$/.test(p.nom.trim())) {
      if(!(p.vol||'').trim()) { p.vol = p.nom.trim(); p.nom = ''; }
    } else {
      if(!(p.refClient||'').trim()) { p.refClient = p.nom.trim(); p.nom = ''; }
    }
  }

  const hasNom = ((p.prenom||'').trim() || (p.nom||'').trim());
  if(hasNom) return p;

  // Ordre de priorité : refClient d'abord (le plus fréquent), puis harrivee, puis terminal.
  const sources = [
    {key: 'refClient', val: (p.refClient||'').trim()},
    {key: 'harrivee',  val: (p.harrivee ||'').trim()},
    {key: 'terminal',  val: (p.terminal ||'').trim()},
  ];

  for(const src of sources) {
    if(!src.val) continue;
    // Vraie heure (HH:MM / HHhMM) → c'est une vraie heure, pas un nom
    if(/^\d{1,2}[:h.]\d{2}(?:[:h.]\d{2})?$/.test(src.val)) continue;
    // Juste un petit nombre seul (1, 2, 3, 10, 1022) → compteur / vol / terminal, pas un nom
    if(/^\d{1,5}$/.test(src.val)) continue;
    // Aucune lettre → pas un nom (c'est juste des chiffres/ponctuation/tél)
    if(!/[A-Za-zÀ-ÿ]/.test(src.val)) continue;

    const sp = _splitNomTel(src.val);
    const mots = sp.nom.split(/\s+/).filter(Boolean);
    if(mots.length >= 1) {
      p.prenom = p.prenom || (mots[0]||'');
      p.nom    = p.nom    || (mots.slice(1).join(' ')||'');
      if(!p.tel && sp.tel) p.tel = sp.tel;
      // Vide le champ source puisque son contenu a été réaffecté
      p[src.key] = '';
      // Si "terminal" est resté un nombre seul, vide aussi (c'était le nb pax)
      if(/^\d{1,3}$/.test((p.terminal||'').trim())) p.terminal = '';
      break;
    }
  }
  return p;
}

// Applique _healPax à tout le tableau passagers d'une course.
function healCoursePax(c) {
  if(c && Array.isArray(c.passagers)) {
    c.passagers.forEach(_healPax);
  }
  return c;
}
window._healPax = _healPax;
window.healCoursePax = healCoursePax;

window.addPax = function() {
  const rows = document.querySelectorAll('.pax-row');
  const newCount = rows.length + 1;
  // Augmenter le véhicule automatiquement si besoin
  autoSelectVehicle(newCount);
  const veh = document.getElementById('fc-veh').value;
  const max = PAX_CAP[veh]||3;
  if(newCount > max) { showToast(`Capacité max ${max} pax (Bus)`,true); return; }
  paxCounter++;
  const id = paxCounter;
  const list = document.getElementById('pax-list');
  const row = document.createElement('div');
  row.className = 'pax-row';
  row.id = 'pax-'+id;
  row.dataset.pax = JSON.stringify({prenom:'',nom:'',tel:'',vol:'',terminal:'',harrivee:'',refClient:'',present:true});
  row.style.cssText = 'background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);padding:10px 12px;margin-bottom:7px;display:flex;align-items:center;gap:8px';
  row.innerHTML = `
    <div style="font-size:11px;color:var(--gold);font-family:'Inter',sans-serif;font-weight:700;flex-shrink:0;width:22px">${id}</div>
    <input type="text" id="pax-line-${id}" placeholder="07:20 / TO3910 / 3 / R4N7XF3F5KF / Angela Bruciafreddo Italy +393491972346"
      style="flex:1;background:var(--dark);border:1px solid var(--border2);border-radius:var(--r-xs);padding:9px 12px;color:var(--white);font-size:12px;outline:none;font-family:'Inter',sans-serif"
      oninput="previewPax(${id})" onpaste="setTimeout(()= maxlength="200">previewPax(${id}),50)">
    <div id="pax-preview-${id}" style="font-size:10px;color:var(--muted2);white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis"></div>
    <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;flex-shrink:0">
      <input type="checkbox" id="pax-present-${id}" checked style="width:13px;height:13px;cursor:pointer">
      <span id="pax-present-lbl-${id}" style="color:var(--green);font-weight:600">✓</span>
    </label>
    <button onclick="removePax(${id})" style="background:var(--red-dim);border:1px solid rgba(224,92,92,0.2);color:var(--red);border-radius:var(--r-xs);padding:4px 8px;cursor:pointer;font-size:11px;flex-shrink:0" aria-label="Fermer"><i class="fas fa-times" aria-hidden="true"></i></button>
  `;
  row.querySelector(`#pax-present-${id}`).addEventListener('change', function() {
    const lbl = document.getElementById('pax-present-lbl-'+id);
    if(this.checked){lbl.textContent='✓';lbl.style.color='var(--green)';row.style.opacity='1';}
    else{lbl.textContent='✗';lbl.style.color='var(--red)';row.style.opacity='0.5';}
  });
  list.appendChild(row);
  document.getElementById('pax-count').textContent='('+(document.querySelectorAll('.pax-row').length)+')';
  document.getElementById('pax-line-'+id).focus();
  updatePaxMax();
};

window.previewPax = function(id) {
  const val = document.getElementById('pax-line-'+id)?.value||'';
  const p = parsePaxLine(val);
  const prev = document.getElementById('pax-preview-'+id);
  if(prev) prev.textContent = (p.prenom||p.nom) ? `${E(p.prenom)} ${E(p.nom)}`.trim()+(p.vol?' • '+p.vol:'') : '';
};

window.removePax = function(id) {
  const row = document.getElementById('pax-'+id);
  if(row) row.remove();
  document.getElementById('pax-count').textContent='('+(document.querySelectorAll('.pax-row').length)+')';
  updatePaxMax();
};

window.updatePaxCount = function() {
  const lines = (document.getElementById('pax-notes')?.value||'').split('\n').filter(l=>l.trim());
  const cnt = document.getElementById('pax-count');
  if(cnt) cnt.textContent = lines.length ? `(${lines.length} passager${lines.length>1?'s':''})` : '';
};

function getPaxList() {
  const text = document.getElementById('pax-notes')?.value||'';
  const lines = text.split('\n').filter(l=>l.trim());
  return lines.map(line => parsePaxLine(line));
}


window.selType = function(t) {
  document.getElementById('fc-type').value = t;
  const tEl=document.getElementById('t-transfert'); const mEl=document.getElementById('t-mad');
  const fT=document.getElementById('f-transfert'); const fM=document.getElementById('f-mad');
  if(t==='transfert'){
    tEl.style.cssText='padding:13px;background:var(--blue-dim);border:2px solid var(--blue);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    tEl.querySelector('div').style.color='var(--blue)';
    mEl.style.cssText='padding:13px;background:var(--card2);border:2px solid var(--border);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    mEl.querySelector('div').style.color='var(--muted2)';
    fT.style.display='block';fM.style.display='none';
  } else {
    mEl.style.cssText='padding:13px;background:var(--orange-dim);border:2px solid var(--orange);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    mEl.querySelector('div').style.color='var(--orange)';
    tEl.style.cssText='padding:13px;background:var(--card2);border:2px solid var(--border);border-radius:var(--r-sm);cursor:pointer;text-align:center';
    tEl.querySelector('div').style.color='var(--muted2)';
    fT.style.display='none';fM.style.display='block';
  }
  try { if (typeof fcMadSelType === 'function') fcMadSelType(t); } catch(e) {}     // c50
};

// ── VÉHICULE DU JOUR ────────────────────────────────────────────────────────
// Remplit la liste avec les véhicules RATTACHÉS à ce chauffeur (champ chauffeur
// du véhicule = son nom). Permet de choisir quel van il utilise, modifiable à
// tout moment. Le bloc n'apparaît que s'il a au moins un véhicule rattaché.
function fillVehiculeDuJour(nomChauffeur, selected) {
  const sel = document.getElementById('ch-vehjour');
  const wrap = document.getElementById('ch-vehjour-wrap');
  if(!sel || !wrap) return;
  const siens = vehActifs().filter(v => (v.chauffeur||'') === nomChauffeur);
  if(!siens.length) { wrap.style.display = 'none'; sel.innerHTML = '<option value="">— Aucun —</option>'; return; }
  wrap.style.display = 'block';
  const label = v => `${v.marque||''} ${v.modele||''}${v.immat?' · '+v.immat:''}`.trim();
  sel.innerHTML = '<option value="">— Aucun (type par défaut) —</option>'
    + siens.map(v => `<option value="${E(v.immat||v._id)}"${(v.immat||v._id)===selected?' selected':''}>${E(label(v))}</option>`).join('');
}

window.openChauffeurModal = function(id) {
  // Sécurité : seul l'admin peut créer/modifier un chauffeur. Un dispatch ne
  // doit pas pouvoir ouvrir cette fenêtre (il pourrait se mettre gérant et
  // accéder au CA et aux courses de toute la société).
  if(SESSION && SESSION.role === 'dispatch') {
    showToast('Seul l\'administrateur peut modifier les chauffeurs', true);
    return;
  }
  document.getElementById('ch-edit-id').value = '';
  ['ch-prenom','ch-nom','ch-tel','ch-email','ch-password'].forEach(f=>{const el=document.getElementById(f);if(el)el.value='';});
  if(id) {
    const c = D.chauffeurs.find(x=>x._id===id);
    if(!c) return;
    document.getElementById('ch-edit-id').value = id;
    document.getElementById('ch-prenom').value = c.prenom||'';
    document.getElementById('ch-nom').value = c.nom||'';
    document.getElementById('ch-tel').value = c.tel||'';
    document.getElementById('ch-email').value = c.email||'';
    document.getElementById('ch-veh').value = c.vehicule||'berline';
    fillVehiculeDuJour(c.prenom+(c.nom?' '+c.nom:''), c.vehImmatJour||'');
    document.getElementById('ch-historique').checked = !!c.histAccess;
    document.getElementById('ch-voir-prix').checked = (c.voirPrix !== false);
    const blkChk = document.getElementById('ch-blocked');
    if(blkChk) blkChk.checked = !!c.blocked;
    // Champs sous-traitant
    const stChk = document.getElementById('ch-soustraitant');
    if(stChk){ stChk.checked = !!c.soustraitant; document.getElementById('ch-societe-fields').style.display = c.soustraitant?'block':'none'; }
    const setv=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v||'';};
    fillSocieteSelect(c.soc_nom||'');
    const gEl = document.getElementById('ch-gerant'); if(gEl) gEl.checked = !!c.gerant;
    const gpEl = document.getElementById('ch-gerant-pro'); if(gpEl) gpEl.checked = !!c.gerantPro;
    const ptEl = document.getElementById('ch-pointeuse'); if(ptEl) ptEl.checked = !!c.pointeuse;
    const prEl = document.getElementById('ch-prioritaire'); if(prEl) prEl.checked = !!c.prioritaire;
    setv('ch-soc-nom',c.soc_nom); setv('ch-soc-siret',c.soc_siret); setv('ch-soc-tva',c.soc_tva);
    setv('ch-soc-adresse',c.soc_adresse); setv('ch-soc-iban',c.soc_iban);
    setv('ch-soc-tvaapp',c.soc_tvaapp||'non');
    // ★ Menus accessibles (défaut true si jamais défini — compat ascendante)
    const setMenu = (id, val) => { const el = document.getElementById(id); if(el) el.checked = (val !== false); };
    setMenu('ch-menu-mescourses', c.menuMesCourses);
    setMenu('ch-menu-mesrevenus', c.menuMesRevenus);
    setMenu('ch-menu-messagerie', c.menuMessagerie);
    setMenu('ch-menu-tableaubord', c.menuTableauBord);
    setMenu('ch-menu-nouveautransfert', c.menuNouveauTransfert);
    setMenu('ch-menu-mestransferts', c.menuMesTransferts);
    setMenu('ch-menu-cartechauffeurs', c.menuCarteChauffeurs);
    setMenu('ch-menu-meschauffeurs', c.menuMesChauffeurs);
    setMenu('ch-menu-mesvehicules', c.menuMesVehicules);
    document.getElementById('mo-ch-title').textContent = 'Modifier chauffeur';
    document.getElementById('ch-save-lbl').textContent = 'Enregistrer';
  } else {
    document.getElementById('ch-historique').checked = false;
    const vp = document.getElementById('ch-voir-prix'); if(vp) vp.checked = true;
    const vjw = document.getElementById('ch-vehjour-wrap'); if(vjw) vjw.style.display='none';
    const blkChk2 = document.getElementById('ch-blocked');
    if(blkChk2) blkChk2.checked = false;
    const stChk = document.getElementById('ch-soustraitant');
    if(stChk){ stChk.checked = false; document.getElementById('ch-societe-fields').style.display='none'; }
    ['ch-soc-nom','ch-soc-siret','ch-soc-tva','ch-soc-adresse','ch-soc-iban'].forEach(f=>{const el=document.getElementById(f);if(el)el.value='';});
    fillSocieteSelect('');
    const nw = document.getElementById('ch-soc-nom-wrap'); if(nw) nw.style.display='none';
    const gEl2 = document.getElementById('ch-gerant'); if(gEl2) gEl2.checked = false;
    const gpEl2 = document.getElementById('ch-gerant-pro'); if(gpEl2) gpEl2.checked = false;
    const ptEl2 = document.getElementById('ch-pointeuse'); if(ptEl2) ptEl2.checked = false;
    const prEl2 = document.getElementById('ch-prioritaire'); if(prEl2) prEl2.checked = false;
    // ★ Nouveau chauffeur : tous les menus cochés par défaut
    ['ch-menu-mescourses','ch-menu-mesrevenus','ch-menu-messagerie','ch-menu-tableaubord','ch-menu-nouveautransfert','ch-menu-mestransferts','ch-menu-cartechauffeurs','ch-menu-meschauffeurs','ch-menu-mesvehicules']
      .forEach(id => { const el = document.getElementById(id); if(el) el.checked = true; });
    document.getElementById('mo-ch-title').textContent = 'Ajouter chauffeur';
    document.getElementById('ch-save-lbl').textContent = 'Ajouter';
  }
  openMo('chauffeur');
  try { appareilAfficherAdmin(id ? (D.chauffeurs||[]).find(function(x){ return x._id === id; }) : null); } catch(e){}
  // Espace privé du gérant : cases d'options (lues sur le serveur, admin seul).
  try { gAdminOptsOuvrir(id || ''); } catch(e){}
};
window.openChauffeurModal = window.openChauffeurModal;

window.saveChauffeur = async function() {
  // Sécurité : SEUL l'admin peut créer/modifier un chauffeur. Aucun dispatch,
  // même autorisé, ne doit pouvoir le faire (il pourrait se mettre gérant et
  // accéder au CA et aux courses de toute la société).
  if(SESSION.role!=='admin'){showToast('Accès non autorisé — seul l\'administrateur peut gérer les chauffeurs',true);return;}
  const prenom = document.getElementById('ch-prenom').value.trim();
  const email = document.getElementById('ch-email').value.trim().toLowerCase();
  const password = document.getElementById('ch-password')?.value.trim() || '';
  const editId = document.getElementById('ch-edit-id').value;
  if(!prenom){showToast('Prénom obligatoire',true);return;}
  if(password && password.length < 8){showToast('Le mot de passe doit faire min. 8 caractères',true);return;}
  if(password && !email){showToast('Email requis pour créer le mot de passe',true);return;}
  if(email && !isValidEmail(email)){showToast('Format email invalide',true);return;}
  if(email) {
    const _cf = emailConflitRole(email, 'chauffeur', editId||null);
    if(_cf){showToast(`Cet email est déjà utilisé par un compte ${_cf}. Utilisez une autre adresse.`,true);return;}
  }
  // DOUBLON : pas deux fiches chauffeur avec le même e-mail ou le même téléphone.
  // (En modification, on ne contrôle que la valeur qui change : une fiche déjà en
  // double avant ce contrôle reste modifiable.)
  {
    const _moi = editId ? (D.chauffeurs||[]).find(x => x._id === editId) : null;
    const _autres = (D.chauffeurs||[]).filter(x => x && !x.archived && x._id !== editId);
    const _nomDe = x => ((x.prenom||'') + ' ' + (x.nom||'')).trim() || 'un autre chauffeur';
    const _tc = telCle((document.getElementById('ch-tel')||{}).value);
    if(_tc && (!_moi || telCle(_moi.tel) !== _tc)) {
      const _d = _autres.find(x => telCle(x.tel) === _tc);
      if(_d){showToast('Ce numéro de téléphone est déjà celui de ' + _nomDe(_d) + '. Un numéro ne peut servir qu\'à un seul chauffeur.',true);return;}
    }
    if(email && (!_moi || String(_moi.email||'').trim().toLowerCase() !== email)) {
      const _d = _autres.find(x => String(x.email||'').trim().toLowerCase() === email);
      if(_d){showToast('Cet e-mail est déjà celui de ' + _nomDe(_d) + '. Un e-mail ne peut servir qu\'à un seul chauffeur.',true);return;}
    }
  }

  // Gérer le compte de connexion Firebase Auth via le worker sécurisé.
  // Le worker vérifie que l'appelant est bien un admin (jeton Firebase) puis
  // CRÉE le compte, ou MET À JOUR son email et/ou son mot de passe s'il existe.
  // Déclenché si un email est présent ET (nouveau chauffeur avec mot de passe,
  // OU modification où l'email ou le mot de passe change).
  if(email) {
    const avantCh = editId ? (D.chauffeurs||[]).find(x => x._id === editId) : null;
    const ancienEmail = (avantCh?.email||'').toLowerCase();
    const emailChange = email !== ancienEmail;
    const besoinAuth = !!password || (editId ? emailChange : false) || (!editId && !!password);
    if(besoinAuth) {
      if(!password && !editId) { showToast('Mot de passe requis pour créer le compte', true); return; }
      try {
        const idToken = await getAuthToken();
        if(!idToken) { showToast('Session expirée — reconnectez-vous', true); return; }
        const resp = await fetch(CHAUFFEUR_AUTH_URL, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ idToken, chauffeurId: editId||null, email, password: password||null, oldEmail: ancienEmail||null })
        });
        const res = await resp.json().catch(()=>({}));
        if(!resp.ok || !res.ok) {
          const map = {
            not_authorized: 'Action réservée à l\'administrateur.',
            invalid_caller_token: 'Session invalide — reconnectez-vous.',
            password_required_for_new_account: 'Mot de passe requis pour un nouveau compte.',
            create_failed: 'Création du compte impossible' + (res.detail?' : '+res.detail:'') + '.',
            update_failed: 'Mise à jour du compte impossible' + (res.detail?' : '+res.detail:'') + '.',
            service_auth_failed: 'Service de comptes indisponible. Réessayez.',
          };
          showToast(map[res.error] || ('Erreur compte' + (res.error?' ('+res.error+')':'')), true);
          return; // on n'enregistre pas la fiche si le compte n'a pas pu être créé/mis à jour
        }
        showToast(res.action === 'updated' ? 'Compte mis à jour ✓' : 'Compte sécurisé créé ✓');
        // Poser le rôle "chauffeur" dans /roles pour cet UID (les règles RTDB
        // l'exigent pour qu'il puisse lire ses courses). L'admin a le droit
        // d'écrire dans /roles. On enregistre aussi l'UID sur la fiche.
        if(res.uid) {
          window._nouvelUidChauffeur = res.uid; // réutilisé plus bas pour la fiche
          try { await fbSetRole(res.uid, 'chauffeur'); } catch(e){}
        }
      } catch(e) {
        showToast('Impossible de joindre le service de comptes. Réessayez.', true);
        return;
      }
    }
  }

  const data = {prenom:sanitize(prenom,50), nom:sanitize(document.getElementById('ch-nom').value,50), tel:sanitize(document.getElementById('ch-tel').value,20), email:sanitize(email,100), vehicule:document.getElementById('ch-veh').value, vehImmatJour:document.getElementById('ch-vehjour')?.value||'', histAccess:document.getElementById('ch-historique').checked, voirPrix:document.getElementById('ch-voir-prix')?.checked !== false,
    soustraitant: document.getElementById('ch-soustraitant')?.checked||false,
    blocked: document.getElementById('ch-blocked')?.checked||false,
    gerant: document.getElementById('ch-gerant')?.checked || false,
    gerantPro: document.getElementById('ch-gerant-pro')?.checked || false,
    pointeuse: document.getElementById('ch-pointeuse')?.checked || false,
    prioritaire: document.getElementById('ch-prioritaire')?.checked || false,
    // ★ Menus accessibles (chauffeur side)
    menuMesCourses: document.getElementById('ch-menu-mescourses')?.checked !== false,
    menuMesRevenus: document.getElementById('ch-menu-mesrevenus')?.checked !== false,
    menuMessagerie: document.getElementById('ch-menu-messagerie')?.checked !== false,
    menuTableauBord: document.getElementById('ch-menu-tableaubord')?.checked !== false,
    menuNouveauTransfert: document.getElementById('ch-menu-nouveautransfert')?.checked !== false,
    menuMesTransferts: document.getElementById('ch-menu-mestransferts')?.checked !== false,
    menuCarteChauffeurs: document.getElementById('ch-menu-cartechauffeurs')?.checked !== false,
    menuMesChauffeurs: document.getElementById('ch-menu-meschauffeurs')?.checked !== false,
    menuMesVehicules: document.getElementById('ch-menu-mesvehicules')?.checked !== false,
    soc_nom: document.getElementById('ch-soc-nom')?.value||'',
    soc_siret: document.getElementById('ch-soc-siret')?.value||'',
    soc_tva: document.getElementById('ch-soc-tva')?.value||'',
    soc_adresse: document.getElementById('ch-soc-adresse')?.value||'',
    soc_tvaapp: document.getElementById('ch-soc-tvaapp')?.value||'non',
    soc_iban: document.getElementById('ch-soc-iban')?.value||'',
    updatedAt:new Date().toISOString()};
  // Rattacher l'UID Firebase à la fiche si le worker vient de le fournir
  // (création/màj de compte). Sert aux règles de sécurité et au filtrage.
  if(window._nouvelUidChauffeur) { data.uid = window._nouvelUidChauffeur; window._nouvelUidChauffeur = null; }
  // ★ Cohérence des droits : « Gérant » et « Transferts & tableau de bord »
  // concernent la SOCIÉTÉ d'un sous-traitant. Si « Sous-traitant » est décoché,
  // ces cases sont cachées : on ne garde pas un droit invisible.
  if (!data.soustraitant) { data.gerant = false; data.gerantPro = false; }
  if ((data.gerant || data.gerantPro) && !String(data.soc_nom || '').trim()) {
    showToast('Indiquez le nom de la société de ce gérant (partie « Sous-traitant »)', true);
    return;
  }
  // Options de l'espace privé du gérant (lues AVANT de fermer la fenêtre).
  let _gOptsSaisie = null;
  try { _gOptsSaisie = gAdminOptsLire(); } catch(e){}
  // Pas gérant → aucune option privée (elles sont retirées, l'abonnement s'arrête).
  if (_gOptsSaisie && !data.gerant) { Object.keys(_gOptsSaisie).forEach(function(k){ _gOptsSaisie[k] = false; }); }
  closeMo('chauffeur');
  if(editId) {
    const avant = (D.chauffeurs||[]).find(x => x._id === editId) || null;
    await fbUpdate('chauffeurs', editId, data);
    try { await gAdminOptsEnregistrer(editId, data, _gOptsSaisie); } catch(e){}
    const detail = diffChamps(avant, data, {
      prenom:'Prénom', nom:'Nom', tel:'Téléphone', email:'Email', vehicule:'Véhicule',
      vehImmatJour:'Immat. du jour', histAccess:'Accès historique', voirPrix:'Voit les prix',
      soustraitant:'Sous-traitant', blocked:'Bloqué', gerant:'Gérant', pointeuse:'Pointeuse',
      soc_nom:'Société', soc_siret:'SIRET', soc_tva:'TVA', soc_adresse:'Adresse société',
      soc_tvaapp:'TVA applicable', soc_iban:'IBAN'
    });
    await addLog(detail ? `Chauffeur modifié : ${prenom} — ${detail}` : `Chauffeur modifié : ${prenom} (aucun changement)`);
    await loadAll();
    // Blocage ou déblocage : le rôle du compte est retiré ou rendu tout de suite.
    try { if(avant && !!avant.blocked !== !!data.blocked) { _rolesChReparesAt = 0; await rolesChauffeursReparer(); } } catch(e) {}
    showToast('Chauffeur mis à jour ✓');
  } else {
    data.statut = 'disponible'; data.createdAt = new Date().toISOString();
    const _nvId = await fbPush('chauffeurs', data);
    try { await gAdminOptsEnregistrer(_nvId || '', data, _gOptsSaisie); } catch(e){}
    await addLog(`Chauffeur ajouté : ${prenom}`);
    await loadAll();
    showToast('Chauffeur ajouté ✓');
  }
};

// Envoyer une invitation par email au chauffeur (il crée son mot de passe)
window.inviteChauffeurByEmail = async function() {
  const email = document.getElementById('ch-email').value.trim().toLowerCase();
  if(!email){showToast('Saisissez l\'email du chauffeur d\'abord',true);return;}
  let tries = 0;
  while(!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
  if(!window.fbAuth){showToast('Service indisponible',true);return;}
  // Créer le compte avec un mot de passe temporaire aléatoire, puis envoyer le reset
  const tempPass = 'Tmp-' + Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('') + '!';
  try {
    if(window.firebase) {
      const secApp = firebase.initializeApp(firebaseConfig, 'SecInv_'+Date.now());
      try {
        await secApp.auth().createUserWithEmailAndPassword(email, tempPass);
      } catch(ex) {
        if(ex.code !== 'auth/email-already-in-use') throw ex;
      }
      await secApp.auth().signOut();
      await secApp.delete();
    }
    // Envoyer l'email de définition du mot de passe
    await mdpEnvoyerVia(window.fbAuth, email);
    showToast('✓ Invitation envoyée à '+email);
  } catch(ex) {
    showToast('Erreur. Réessayez.', true);
  }
};

async function updChauffStatut(id, statut) {
  await fbUpdate('chauffeurs', id, {statut});
  await loadAll();
  showToast('Statut mis à jour');
}

async function delChauffeur(id) {
  if(SESSION.role==='dispatch'){showToast('Action réservée à l\'administrateur',true);return;}
  const c=D.chauffeurs.find(x=>x._id===id);
  showConfirm('Archiver ce chauffeur ?','Il sera déconnecté et ne recevra plus de courses. Ses données (historique) sont conservées et vous pourrez le réactiver à tout moment.',async()=>{
    // Archivage (pas de suppression) : les données restent, mais le chauffeur
    // est retiré du service actif et sera déconnecté automatiquement de son app.
    await fbUpdate('chauffeurs', id, {
      archived: true,
      archivedAt: new Date().toISOString(),
      statut: 'indisponible',
      gpsActive: false,
      forceLogout: true   // signal lu par l'app du chauffeur → déconnexion auto
    });
    await addLog(`Chauffeur archivé : ${c?.prenom||id}`);
    window._idxChAt = 0;
    await loadAll();
    try { _rolesChReparesAt = 0; await rolesChauffeursReparer(); } catch(e) {}
    showToast('Chauffeur archivé — il sera déconnecté');
  });
}

async function reactivateChauffeur(id) {
  if(SESSION.role==='dispatch'){showToast('Action réservée à l\'administrateur',true);return;}
  const c=D.chauffeurs.find(x=>x._id===id);
  showConfirm('Réactiver ce chauffeur ?','',async()=>{
    await fbUpdate('chauffeurs', id, {
      archived: false,
      reactivatedAt: new Date().toISOString(),
      forceLogout: false
    });
    await addLog(`Chauffeur réactivé : ${c?.prenom||id}`);
    window._idxChAt = 0;
    await loadAll();
    try { _rolesChReparesAt = 0; await rolesChauffeursReparer(); } catch(e) {}
    showToast('Chauffeur réactivé ✓');
  });
}

// ══════════════════════════════════════════════════════════════════════════
//  ARCHIVÉ = INVISIBLE PARTOUT (demande de Mustafa, 15/12/2026)
//  Un chauffeur ou un véhicule archivé reste dans la base (historique,
//  comptabilité) mais n'est plus proposé nulle part : attribution, recherche,
//  listes, messagerie, compteurs. Seuls l'onglet « Archivés » de la page
//  Chauffeurs et « Sociétés archivées » de la page Sous-traitants les montrent.
// ══════════════════════════════════════════════════════════════════════════
function chActifs() { return (D.chauffeurs || []).filter(function(c){ return c && !c.archived; }); }
function vehActifs() { return (D.vehicules || []).filter(function(v){ return v && !v.archived; }); }
window.chActifs = chActifs; window.vehActifs = vehActifs;

// Transferts encore à faire pour ce chauffeur (assigné, accepté ou en cours).
function chTransfertsOuverts(c) {
  const nom = ((c.prenom || '') + (c.nom ? ' ' + c.nom : '')).trim();
  const ouverts = ['attribuee', 'acceptee', 'en_route', 'sur_place', 'onboard', 'depose'];
  return (D.courses || []).filter(function(x){
    return x && ouverts.indexOf(x.statut) >= 0 && ((x.chauffeurId && x.chauffeurId === c._id) || (nom && x.chauffeur === nom));
  });
}
function chsDeSociete(soc) { return (D.chauffeurs || []).filter(function(c){ return c && (c.soc_nom || '').trim() === soc; }); }
function vehsDeSociete(soc) { return (D.vehicules || []).filter(function(v){ return v && (v.societe || '').trim() === soc; }); }
function _adminSeul() { if (!SESSION || SESSION.role !== 'admin') { showToast('Action réservée à l\'administrateur', true); return false; } return true; }
function _refusSiTransferts(chs) {
  const n = chs.reduce(function(t, c){ return t + chTransfertsOuverts(c).length; }, 0);
  if (n) showToast('Impossible : ' + n + ' transfert(s) en cours ou à venir pour ' + (chs.length > 1 ? 'ces chauffeurs' : 'ce chauffeur') + '. Réattribuez-les d\'abord.', true);
  return n > 0;
}
// Double confirmation pour tout ce qui est définitif.
function _confirmerDeuxFois(titre, texte, cb) {
  showConfirm(titre, texte, function(){
    setTimeout(function(){ showConfirm('Dernière confirmation', 'Suppression définitive : elle ne pourra pas être annulée. Confirmer ?', cb); }, 150);
  });
}
async function _apresChangementChauffeurs() {
  window._idxChAt = 0;
  await loadAll();
  try { _rolesChReparesAt = 0; await rolesChauffeursReparer(); } catch(e) {}
  try { if (typeof renderSoustraitants === 'function') renderSoustraitants(); } catch(e) {}
}
// Supprime UNE fiche chauffeur. L'historique (courses, factures, pointages) n'est
// pas touché. Le rôle « chauffeur » du compte est retiré si plus aucune fiche ne
// l'utilise (jamais un autre rôle). Renvoie true si la fiche est bien supprimée.
async function _supprimerFicheChauffeur(c, idsSupprimes) {
  if (navigator.onLine === false) return false;   // jamais de suppression définitive hors connexion
  const ok = await fbDelete('chauffeurs', c._id);
  if (!ok) return false;
  try { const tok = await getAuthToken(); await fetch(`${FB_URL}/chauffeurs_pub/${c._id}.json${authParam(tok)}`, { method: 'DELETE' }); } catch(e) {}
  try {
    if (typeof c.uid === 'string' && /^[A-Za-z0-9]{20,40}$/.test(c.uid)) {
      const reste = (D.chauffeurs || []).some(function(x){ return x && x.uid === c.uid && x._id !== c._id && idsSupprimes.indexOf(x._id) < 0; });
      if (!reste) {
        const tok = await getAuthToken();
        const r = await fetch(`${FB_URL}/roles/${c.uid}.json${authParam(tok)}`);
        const role = r.ok ? await r.json() : null;
        if (role === 'chauffeur') await fetch(`${FB_URL}/roles/${c.uid}.json${authParam(tok)}`, { method: 'DELETE' });
      }
    }
  } catch(e) {}
  return true;
}
async function supprimerChauffeurDef(id) {
  if (!_adminSeul()) return;
  const c = (D.chauffeurs || []).find(function(x){ return x._id === id; });
  if (!c) return;
  if (_refusSiTransferts([c])) return;
  const nom = ((c.prenom || '') + (c.nom ? ' ' + c.nom : '')).trim() || 'ce chauffeur';
  _confirmerDeuxFois('Supprimer ' + nom + ' ?', 'Sa fiche et son accès à l\'application sont supprimés définitivement. Ses anciennes courses, factures et pointages sont conservés.', async function(){
    if (navigator.onLine === false) { showToast('Connexion requise pour supprimer', true); return; }
    const ok = await _supprimerFicheChauffeur(c, [c._id]);
    if (!ok) { showToast('Suppression refusée — rien n\'a été supprimé', true); return; }
    await addLog('Chauffeur supprimé définitivement : ' + nom);
    await _apresChangementChauffeurs();
    showToast('Chauffeur supprimé');
  });
}
async function archiverSociete(soc) {
  if (!_adminSeul()) return;
  const chs = chsDeSociete(soc).filter(function(c){ return !c.archived; });
  const vehs = vehsDeSociete(soc).filter(function(v){ return !v.archived; });
  if (_refusSiTransferts(chs)) return;
  showConfirm('Archiver la société ' + soc + ' ?', chs.length + ' chauffeur(s) seront déconnectés et archivés, ' + vehs.length + ' véhicule(s) masqués. Rien n\'est effacé : vous pourrez réactiver la société.', async function(){
    const quand = new Date().toISOString();
    for (const c of chs) await fbUpdate('chauffeurs', c._id, { archived: true, archivedAt: quand, statut: 'indisponible', gpsActive: false, forceLogout: true });
    for (const v of vehs) await fbUpdate('vehicules', v._id, { archived: true, archivedAt: quand });
    await addLog('Société archivée : ' + soc + ' (' + chs.length + ' chauffeur(s), ' + vehs.length + ' véhicule(s))');
    await _apresChangementChauffeurs();
    showToast('Société archivée — elle n\'apparaît plus nulle part');
  });
}
async function reactiverSociete(soc) {
  if (!_adminSeul()) return;
  const chs = chsDeSociete(soc).filter(function(c){ return c.archived; });
  const vehs = vehsDeSociete(soc).filter(function(v){ return v.archived; });
  showConfirm('Réactiver la société ' + soc + ' ?', chs.length + ' chauffeur(s) et ' + vehs.length + ' véhicule(s) redeviennent actifs.', async function(){
    const quand = new Date().toISOString();
    for (const c of chs) await fbUpdate('chauffeurs', c._id, { archived: false, reactivatedAt: quand, forceLogout: false });
    for (const v of vehs) await fbUpdate('vehicules', v._id, { archived: false });
    await addLog('Société réactivée : ' + soc);
    window._stArch = false;
    await _apresChangementChauffeurs();
    showToast('Société réactivée ✓');
  });
}
async function supprimerSociete(soc) {
  if (!_adminSeul()) return;
  const chs = chsDeSociete(soc);
  const vehs = vehsDeSociete(soc).filter(function(v){ return !v.archived; });
  if (_refusSiTransferts(chs)) return;
  _confirmerDeuxFois('Supprimer la société ' + soc + ' ?', 'Les ' + chs.length + ' fiche(s) chauffeur et leurs accès sont supprimés définitivement. L\'historique (courses, factures, pointages) est conservé. Les véhicules et documents sont gardés en archive, invisibles.', async function(){
    if (navigator.onLine === false) { showToast('Connexion requise pour supprimer', true); return; }
    const ids = chs.map(function(c){ return c._id; });
    let faits = 0;
    for (const c of chs) { if (await _supprimerFicheChauffeur(c, ids)) faits++; }
    const quand = new Date().toISOString();
    for (const v of vehs) await fbUpdate('vehicules', v._id, { archived: true, archivedAt: quand });
    await addLog('Société supprimée : ' + soc + ' (' + faits + '/' + chs.length + ' fiche(s) chauffeur supprimée(s))');
    await _apresChangementChauffeurs();
    showToast(faits === chs.length ? 'Société supprimée' : ('Suppression incomplète : ' + faits + ' fiche(s) sur ' + chs.length), faits !== chs.length);
  });
}
window.supprimerChauffeurDef = supprimerChauffeurDef; window.archiverSociete = archiverSociete;
window.reactiverSociete = reactiverSociete; window.supprimerSociete = supprimerSociete;
window.chTransfertsOuverts = chTransfertsOuverts;

// ═══════════════════════════════════════════════════════════════════════════
//  📄 DOCUMENTS SOUS-TRAITANTS + 🔔 ALARMES + 🤖 RELANCES AUTOMATIQUES
//  Rangement par niveau : société (Kbis, URSSAF, RC pro…), chauffeur (carte
//  VTC, permis…), véhicule (carte grise, contrôle technique, assurance).
//  /docs_st/{entité}/{document} = { valide:{date,url…}, attente:{…}, refus:{…},
//    relances:{j30,j15,j7,j0 → date concernée} } ; entité = soc_<nom>, ch_<id>,
//    veh_<id> ; /docs_st/{entité}/_acces/{uid} = true (posé par l'app admin).
//  Fichiers (photo / PDF) : Firebase Storage, docs_st/{uid de l'expéditeur}/…
//  Le sous-traitant envoie, l'admin valide. Document OBLIGATOIRE expiré →
//  attribution bloquée (l'admin peut forcer). Relances J-30 / J-15 / J-7 / J
//  par notification + messagerie + SMS, envoyées par l'app admin.
// ═══════════════════════════════════════════════════════════════════════════
const DOCS_TYPES = {
  soc: [
    { k: 'kbis', nom: 'Extrait Kbis ou attestation INSEE', obl: true, aide: 'Kbis de moins de 3 mois : date d\'expiration = date du Kbis + 3 mois. Auto-entrepreneur : attestation INSEE (avis de situation SIRENE).' },
    { k: 'urssaf', nom: 'Attestation de vigilance URSSAF', obl: true, aide: 'Valable 6 mois.' },
    { k: 'rc_pro', nom: 'Responsabilité civile professionnelle', obl: true },
    { k: 'registre_vtc', nom: 'Attestation d\'inscription au Registre VTC', obl: false, aide: 'Valable 5 ans.' }
  ],
  ch: [
    { k: 'carte_vtc', nom: 'Carte professionnelle VTC', obl: true, aide: 'Valable 5 ans.' },
    { k: 'permis', nom: 'Permis de conduire catégorie B', obl: true, sansDate: true, aide: 'Ancien permis rose : cochez « Sans date d\'expiration ».' },
    { k: 'visite_med', nom: 'Attestation d\'aptitude médicale', obl: false },
    { k: 'contrat_travail', nom: 'Contrat de travail (salariés)', obl: false, sansDate: true, aide: 'Uniquement pour les chauffeurs salariés.' },
    { k: 'autorisation_exploit', nom: 'Autorisation d\'exploitation ou note de service (salariés)', obl: false, sansDate: true, aide: 'Uniquement pour les chauffeurs salariés.' },
    { k: 'convention_coll', nom: 'Convention collective (salariés, le cas échéant)', obl: false, sansDate: true, aide: 'Uniquement pour les chauffeurs salariés.' },
    { k: 'livret_controle', nom: 'Livret individuel de contrôle (salariés, le cas échéant)', obl: false, sansDate: true, aide: 'Uniquement pour les chauffeurs salariés.' }
  ],
  veh: [
    { k: 'carte_grise', nom: 'Certificat d\'immatriculation (carte grise)', obl: true, sansDate: true },
    { k: 'controle_tech', nom: 'Contrôle technique annuel', obl: true },
    { k: 'assurance', nom: 'Attestation d\'assurance VTC (transport de personnes)', obl: true },
    { k: 'macaron', nom: 'Vignettes rouges VTC (macarons)', obl: false, sansDate: true },
    { k: 'contrat_location', nom: 'Contrat de location ou autorisation d\'usage', obl: false, aide: 'Si le véhicule n\'appartient pas à la société (location, LOA, prêt).' }
  ]
};
const DOCS_COUL = {
  ok: ['#16a34a', '✅ Valide'], j30: ['#d97706', '🟠 J-30'], j15: ['#d97706', '🟠 J-15'], j7: ['#dc2626', '🔴 J-7'],
  expire: ['#dc2626', '🔴 EXPIRÉ'], manquant: ['#6b7280', 'Manquant'], attente: ['#2563eb', '⏳ À valider']
};
window._docsData = window._docsData || null;     // admin / dispatch : tout /docs_st
function docsP2(n) { return String(n).padStart(2, '0'); }
function docsAuj() { const d = new Date(); return d.getFullYear() + '-' + docsP2(d.getMonth() + 1) + '-' + docsP2(d.getDate()); }
function docsFr(iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
function docsJours(iso) { return Math.round((new Date(iso + 'T12:00:00') - new Date(docsAuj() + 'T12:00:00')) / 86400000); }
function docsSlug(s) { return (String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60)) || 'x'; }
function docsStaff() { return !!(SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch')); }
function docsAdmin() { return !!(SESSION && SESSION.role === 'admin'); }
function docsNomCh(c) { return ((c.prenom || '') + (c.nom ? ' ' + c.nom : '')).trim(); }
function docsTypeDef(kind, k, rec) {
  const t = (DOCS_TYPES[kind] || []).find(function(x){ return x.k === k; });
  if (t) return t;
  return { k: k, nom: (rec && (rec.nom || (rec.attente && rec.attente.nom))) || 'Autre document', obl: !!(rec && rec.obl), autre: true, sansDate: true };
}
function docsEtat(rec) {
  if (!rec || !rec.valide) return { code: rec && rec.attente ? 'attente' : 'manquant' };
  const v = rec.valide;
  if (v.sansDate || !v.date) return { code: 'ok', sansDate: true };
  const j = docsJours(v.date);
  return { code: j <= 0 ? 'expire' : j <= 7 ? 'j7' : j <= 15 ? 'j15' : j <= 30 ? 'j30' : 'ok', jours: j, date: v.date };
}
function docsBadge(code) { const c = DOCS_COUL[code] || DOCS_COUL.manquant; return '<span style="display:inline-block;font-size:11px;font-weight:800;color:#fff;background:' + c[0] + ';border-radius:20px;padding:2px 9px;white-space:nowrap">' + c[1] + '</span>'; }
// Entités d'une société sous-traitante : la société, ses chauffeurs, ses véhicules.
function docsEntites(soc, opts) {
  opts = opts || {};
  const L = [{ ent: 'soc_' + docsSlug(soc), kind: 'soc', titre: '🏢 ' + soc, soc: soc }];
  let chs = (D.chauffeurs || []).filter(function(c){ return !c.archived && (c.soc_nom || '').trim() === soc; });
  if (opts.seulCh) chs = chs.filter(function(c){ return c._id === opts.seulCh; });
  chs.forEach(function(c){ L.push({ ent: 'ch_' + c._id, kind: 'ch', titre: '👤 ' + docsNomCh(c), soc: soc, ch: c }); });
  let vs = (opts.vehicules || D.vehicules || []).filter(function(v){ return (v.societe || '').trim() === soc; });
  if (opts.seulCh) {
    const c = chs[0], nom = c ? docsNomCh(c) : '';
    const lies = vs.filter(function(v){ return c && ((v.immat || v._id) === c.vehImmatJour || (v.chauffeur || '').trim() === nom); });
    if (lies.length) vs = lies;
  }
  vs.forEach(function(v){ L.push({ ent: 'veh_' + v._id, kind: 'veh', titre: '🚐 ' + [v.marque, v.modele].filter(Boolean).join(' ') + (v.immat ? ' · ' + v.immat : ''), soc: soc, v: v }); });
  return L;
}
function docsEntNomCourt(e) { return e.kind === 'veh' ? (e.v.immat || e.v.modele || 'véhicule') : e.kind === 'ch' ? docsNomCh(e.ch) : e.soc; }
// Liste des documents d'une entité : types prévus + documents ajoutés (« autre »).
function docsListe(e, data) {
  const d = (data || {})[e.ent] || {};
  const L = (DOCS_TYPES[e.kind] || []).map(function(t){ return { k: t.k, t: t, rec: d[t.k] || null }; });
  Object.keys(d).filter(function(k){ return k.charAt(0) !== '_' && !(DOCS_TYPES[e.kind] || []).some(function(t){ return t.k === k; }); })
    .forEach(function(k){ L.push({ k: k, t: docsTypeDef(e.kind, k, d[k]), rec: d[k] }); });
  return L;
}
// ── Accès Firebase / Storage ────────────────────────────────────────────────
async function docsReq(method, path, body) {
  const r = await fetch(FB_URL + '/' + path + '.json' + authParam(await getAuthToken()), { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return method === 'GET' ? r.json() : true;
}
async function docsChargerTout(force) {
  if (!docsStaff()) return window._docsData || {};
  if (!force && window._docsData && Date.now() - (window._docsDataAt || 0) < 120000) return window._docsData;
  try { window._docsData = (await docsReq('GET', 'docs_st')) || {}; window._docsDataAt = Date.now(); } catch (e) { window._docsData = window._docsData || {}; }
  return window._docsData;
}
async function docsChargerEntites(ents) {
  const out = {}; let refus = 0;
  await Promise.all(ents.map(async function(e){ try { out[e.ent] = (await docsReq('GET', 'docs_st/' + e.ent)) || {}; } catch (er) { out[e.ent] = {}; if (er.status === 401 || er.status === 403) refus++; } }));
  return { data: out, refus: refus };
}
function docsBucket() {
  try { const b = firebase.app().options.storageBucket; if (b) return b; } catch (e) {}
  return 'simplycab-58808.firebasestorage.app';
}
// Photo réduite (≤ 2000 px, JPEG) pour un envoi rapide ; PDF tel quel (≤ 10 Mo).
async function docsPreparer(file) {
  if (!file) return null;
  if (file.type === 'application/pdf') { if (file.size > 10 * 1024 * 1024) throw new Error('PDF trop lourd (10 Mo maximum)'); return { blob: file, mime: 'application/pdf', ext: 'pdf' }; }
  if (!/^image\//.test(file.type)) throw new Error('Format accepté : photo ou PDF');
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise(function(ok, ko){ const i = new Image(); i.onload = function(){ ok(i); }; i.onerror = ko; i.src = url; });
    const k = Math.min(1, 2000 / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url);
    const blob = await new Promise(function(ok){ cv.toBlob(ok, 'image/jpeg', 0.82); });
    if (blob) return { blob: blob, mime: 'image/jpeg', ext: 'jpg' };
  } catch (e) {}
  if (file.size > 10 * 1024 * 1024) throw new Error('Photo trop lourde (10 Mo maximum)');
  return { blob: file, mime: file.type, ext: (file.name.split('.').pop() || 'jpg').toLowerCase().slice(0, 5) };
}
async function docsEnvoyerFichier(file, ent, k) {
  const p = await docsPreparer(file);
  const uid = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || 'x';
  const nom = 'docs_st/' + uid + '/' + ent + '_' + k + '_' + Date.now() + '.' + p.ext;
  const tok = await getAuthToken();
  const b = docsBucket();
  const r = await fetch('https://firebasestorage.googleapis.com/v0/b/' + b + '/o?uploadType=media&name=' + encodeURIComponent(nom), { method: 'POST', headers: { 'Authorization': 'Firebase ' + tok, 'Content-Type': p.mime }, body: p.blob });
  if (!r.ok) throw new Error(r.status === 404 ? 'Stockage des fichiers non activé (Firebase Storage)' : r.status === 403 ? 'Envoi refusé par le stockage (règles Firebase Storage)' : 'Envoi du fichier impossible (' + r.status + ')');
  const j = await r.json();
  const t = String(j.downloadTokens || '').split(',')[0];
  return { url: 'https://firebasestorage.googleapis.com/v0/b/' + b + '/o/' + encodeURIComponent(j.name || nom) + '?alt=media' + (t ? '&token=' + t : ''), fichier: file.name || '', mime: p.mime };
}
// ── Automatisation (app ADMIN) : accès, blocages, relances ──────────────────
async function docsAutomatiser(force) {
  if (!docsAdmin()) return null;
  const CLE = 'mobilea_docs_auto_at';
  try { if (!force && Date.now() - (parseInt(localStorage.getItem(CLE)) || 0) < 6 * 3600 * 1000) return null; } catch (e) {}
  if (window._docsAutoEnCours) return null; window._docsAutoEnCours = true;
  const bilan = { acces: 0, blocages: 0, relances: 0, expires: 0, bientot: 0, attente: 0 };
  try {
    const data = await docsChargerTout(true);
    let gOpts = {};
    try { gOpts = (await docsReq('GET', 'gerant_options')) || {}; } catch (e) {}
    const socs = Array.from(new Set((D.chauffeurs || []).filter(function(c){ return !c.archived && (c.soc_nom || '').trim(); }).map(function(c){ return c.soc_nom.trim(); })));
    const parDest = {};
    for (const soc of socs) {
      const chs = (D.chauffeurs || []).filter(function(c){ return !c.archived && (c.soc_nom || '').trim() === soc; });
      const uids = {};
      chs.forEach(function(c){ if (c.uid) uids[c.uid] = true; });
      Object.keys(gOpts).forEach(function(u){ if (gOpts[u] && gOpts[u].soc === soc) uids[u] = true; });
      for (const e of docsEntites(soc)) {
        // 1) Accès du sous-traitant à ses documents
        const cur = data[e.ent] || {};
        const acc = e.kind === 'ch' ? Object.assign({}, e.ch.uid ? { [e.ch.uid]: true } : {}, Object.keys(gOpts).filter(function(u){ return gOpts[u] && gOpts[u].soc === soc; }).reduce(function(o, u){ o[u] = true; return o; }, {})) : uids;
        const meta = { _type: e.kind, _soc: soc, _ref: e.kind === 'ch' ? e.ch._id : e.kind === 'veh' ? e.v._id : soc, _acces: Object.keys(acc).length ? acc : null };
        const _accCle = function(o){ return (o && typeof o === 'object') ? Object.keys(o).sort().join('|') : ''; };   // c69 : sans tenir compte de l'ordre
        if (_accCle(cur._acces) !== _accCle(meta._acces) || cur._soc !== soc || cur._type !== e.kind) {
          try { await docsReq('PATCH', 'docs_st/' + e.ent, meta); data[e.ent] = Object.assign(cur, meta); bilan.acces++; } catch (er) {}
        }
        // 2) Relances
        docsListe(e, data).forEach(function(x){
          const et = docsEtat(x.rec);
          if (x.rec && x.rec.attente) bilan.attente++;
          if (et.code === 'expire') bilan.expires++; else if (['j7', 'j15', 'j30'].indexOf(et.code) >= 0) bilan.bientot++;
          if (!et.date || (x.rec && x.rec.attente)) return;
          const seuil = et.code === 'expire' ? 'j0' : ['j7', 'j15', 'j30'].indexOf(et.code) >= 0 ? et.code : null;
          if (!seuil || (x.rec.relances && x.rec.relances[seuil] === et.date)) return;
          if (seuil === 'j0' && et.jours < -30) return;         // expiré depuis longtemps : plus de relance
          docsDestinataires(e).forEach(function(c){
            (parDest[c._id] = parDest[c._id] || { c: c, items: [] }).items.push({ seuil: seuil, nom: x.t.nom + (e.kind === 'soc' ? '' : ' (' + docsEntNomCourt(e) + ')'), date: docsFr(et.date), ent: e.ent, k: x.k, d: et.date });
          });
          if (!docsDestinataires(e).length) (parDest['_'] = parDest['_'] || { c: null, items: [] }).items.push({ seuil: seuil, ent: e.ent, k: x.k, d: et.date });
        });
      }
    }
    // Un seul message par personne, même si plusieurs documents sont concernés.
    const ordre = ['j0', 'j7', 'j15', 'j30'];
    const marques = {};
    for (const id of Object.keys(parDest)) {
      const P = parDest[id];
      P.items.forEach(function(i){ marques[i.ent + '/' + i.k + '/' + i.seuil] = i.d; });
      if (!P.c) continue;
      const pire = ordre.find(function(s){ return P.items.some(function(i){ return i.seuil === s; }); });
      const texte = P.items.map(function(i){ return DOCS_MSG[i.seuil](i.nom, i.date); }).join('\n\n');
      await docsNotifier(P.c, DOCS_TITRE[pire], texte, true);
      bilan.relances++;
    }
    for (const m of Object.keys(marques)) {
      const p = m.split('/');
      try { await docsReq('PATCH', 'docs_st/' + p[0] + '/' + p[1] + '/relances', { [p[2]]: marques[m] }); } catch (e) {}
    }
    // 3) Blocages : date d'expiration la plus proche des documents obligatoires
    for (const c of (D.chauffeurs || [])) {
      if (c.archived) continue;
      const m = docsOblPourChauffeur(c, data);
      const nv = m ? m.date : null, nn = m ? m.nom : null;
      if ((c.docsOblExp || null) !== nv || (c.docsOblNom || null) !== nn) {
        try { await fbUpdate('chauffeurs', c._id, { docsOblExp: nv, docsOblNom: nn }); c.docsOblExp = nv; c.docsOblNom = nn; bilan.blocages++; } catch (e) {}
      }
    }
    try { localStorage.setItem(CLE, String(Date.now())); } catch (e) {}
    if (bilan.expires || bilan.bientot || bilan.attente) {
      showToast('📄 Documents sous-traitants : ' + [bilan.expires ? bilan.expires + ' expiré(s)' : '', bilan.bientot ? bilan.bientot + ' à renouveler' : '', bilan.attente ? bilan.attente + ' à valider' : ''].filter(Boolean).join(', '));
    }
    if (bilan.relances) { try { await addLog('📄 Relances documents sous-traitants envoyées : ' + bilan.relances + ' destinataire(s)'); } catch (e) {} }
    return bilan;
  } catch (e) { return bilan; }
  finally { window._docsAutoEnCours = false; }
}
window.docsAutomatiser = docsAutomatiser;
setTimeout(function docsAutoDemarrer(){
  try { if (typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin' && (D.chauffeurs || []).length) { docsAutomatiser(); return; } } catch (e) {}
  setTimeout(docsAutoDemarrer, 60000);
}, 45000);
// Après une modification : recalcul immédiat des blocages de la société.
async function docsMajBlocages(soc) {
  const data = await docsChargerTout(true);
  for (const c of (D.chauffeurs || []).filter(function(x){ return !x.archived && (x.soc_nom || '').trim() === soc; })) {
    const m = docsOblPourChauffeur(c, data);
    const nv = m ? m.date : null, nn = m ? m.nom : null;
    if ((c.docsOblExp || null) !== nv || (c.docsOblNom || null) !== nn) { try { await fbUpdate('chauffeurs', c._id, { docsOblExp: nv, docsOblNom: nn }); c.docsOblExp = nv; c.docsOblNom = nn; } catch (e) {} }
  }
}
// ── Affichage ───────────────────────────────────────────────────────────────
function docsLigneHtml(e, x, mode) {
  const et = docsEtat(x.rec), r = x.rec || {}, v = r.valide;
  let info = '';
  if (v) info = v.sansDate || !v.date ? 'Sans date d\'expiration' : (et.code === 'expire' ? 'Expiré le ' : 'Expire le ') + docsFr(v.date) + (et.jours > 0 && et.jours <= 60 ? ' (dans ' + et.jours + ' j)' : '');
  else if (!r.attente) info = x.t.obl ? 'À fournir' : 'Facultatif';
  const lien = function(o){ return o && o.url ? ' <a href="' + E(o.url) + '" target="_blank" rel="noopener" style="color:var(--gold);font-size:12px;white-space:nowrap">📎 Voir</a>' : ''; };
  let h = '<div style="padding:10px 0;border-bottom:1px solid var(--border)"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
    + '<div style="min-width:0;flex:1"><div style="font-size:13px;font-weight:700">' + E(x.t.nom) + (x.t.obl ? ' <span style="color:#dc2626" title="Obligatoire">*</span>' : '') + '</div>'
    + '<div style="font-size:12px;color:var(--muted);margin-top:2px">' + E(info) + lien(v) + '</div></div>'
    + '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + docsBadge(v ? et.code : (r.attente ? 'attente' : 'manquant'))
    + (mode === 'admin' ? '<button class="btn btn-ghost btn-xs" onclick="docsForm(\'' + e.ent + '\',\'' + x.k + '\',\'admin\')" title="Saisir / remplacer">✏️</button>'
       : mode === 'st' ? '<button class="btn btn-s btn-xs" onclick="docsForm(\'' + e.ent + '\',\'' + x.k + '\',\'st\')">📤 Envoyer</button>' : '')
    + '</div></div>';
  if (r.attente) {
    const a = r.attente;
    h += '<div style="margin-top:6px;background:rgba(37,99,235,0.08);border:1px solid rgba(37,99,235,0.3);border-radius:8px;padding:8px 10px;font-size:12px">⏳ Nouveau document envoyé le ' + E(new Date(a.at).toLocaleDateString('fr-FR')) + (a.parNom ? ' par ' + E(a.parNom) : '') + ' — ' + (a.sansDate ? 'sans date d\'expiration' : 'expire le ' + E(docsFr(a.date))) + lien(a)
      + (mode === 'admin' ? '<div style="margin-top:6px;display:flex;gap:6px"><button class="btn btn-p btn-xs" onclick="docsValider(\'' + e.ent + '\',\'' + x.k + '\')">✓ Valider</button><button class="btn btn-ghost btn-xs" style="color:#dc2626" onclick="docsRefuser(\'' + e.ent + '\',\'' + x.k + '\')">✗ Refuser</button></div>' : mode === 'st' ? '<div style="margin-top:4px;color:var(--muted)">En attente de validation par MOBILEA.</div>' : '')
      + '</div>';
  } else if (r.refus && mode !== 'admin') {
    h += '<div style="margin-top:6px;background:rgba(220,38,38,0.08);border:1px solid rgba(220,38,38,0.3);border-radius:8px;padding:8px 10px;font-size:12px;color:#dc2626">❌ Dernier envoi refusé' + (r.refus.motif ? ' : ' + E(r.refus.motif) : '') + '. Merci d\'envoyer un nouveau document.</div>';
  }
  return h + '</div>';
}
function docsEntiteHtml(e, data, mode) {
  return '<div style="border:1px solid var(--border2);border-radius:10px;padding:4px 14px 10px;margin-bottom:12px">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0 4px"><div style="font-size:14px;font-weight:800">' + E(e.titre) + '</div>'
    + (mode === 'admin' || mode === 'st' ? '<button class="btn btn-ghost btn-xs" onclick="docsForm(\'' + e.ent + '\',\'autre_' + Date.now().toString(36) + '\',\'' + mode + '\',true)">＋ Autre document</button>' : '') + '</div>'
    + docsListe(e, data).map(function(x){ return docsLigneHtml(e, x, mode); }).join('') + '</div>';
}
function docsCompter(ents, data) {
  const n = { expire: 0, j7: 0, j15: 0, j30: 0, manquant: 0, attente: 0 };
  ents.forEach(function(e){ docsListe(e, data).forEach(function(x){
    const et = docsEtat(x.rec);
    if (x.rec && x.rec.attente) n.attente++;
    if (x.rec && x.rec.valide) { if (n[et.code] !== undefined) n[et.code]++; }
    else if (x.t.obl && !(x.rec && x.rec.attente)) n.manquant++;
  }); });
  return n;
}
function docsResumeHtml(n) {
  const p = [];
  if (n.expire) p.push(docsBadge('expire') + ' ' + n.expire);
  if (n.j7) p.push(docsBadge('j7') + ' ' + n.j7);
  if (n.j15 + n.j30) p.push(docsBadge('j30') + ' ' + (n.j15 + n.j30));
  if (n.attente) p.push(docsBadge('attente') + ' ' + n.attente);
  if (n.manquant) p.push('<span style="font-size:11px;color:var(--muted)">' + n.manquant + ' manquant(s)</span>');
  return p.length ? p.join(' ') : docsBadge('ok');
}
// Fiche sous-traitant (page Sous-traitants) : résumé + bouton.
function docsResumeSocHtml(soc) {
  if (!docsStaff()) return '';
  let res = '<span style="font-size:11px;color:var(--muted)">Chargement…</span>';
  if (window._docsData) res = docsResumeHtml(docsCompter(docsEntites(soc), window._docsData));
  else if (!window._docsChargeSt) { window._docsChargeSt = true; docsChargerTout().then(function(){ window._docsChargeSt = false; try { renderSoustraitants(); } catch (e) {} }); }
  return '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px dashed var(--border2)">'
    + '<span style="font-size:12px;font-weight:700">📄 Documents :</span>' + res
    + '<button class="btn btn-s btn-xs" style="margin-left:auto" onclick="docsOuvrirSoc(\'' + JA(soc) + '\')">Gérer les documents</button></div>';
}
window.docsResumeSocHtml = docsResumeSocHtml;
function docsFenetre(id, titre, corps) {
  const old = document.getElementById(id); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = id;
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:340;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:760px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px"><div style="font-size:16px;font-weight:800">' + titre + '</div>'
    + '<button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'' + id + '\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button></div>'
    + '<div class="docs-corps" style="padding:14px 18px;overflow:auto">' + corps + '</div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  return ov.querySelector('.docs-corps');
}
window.docsOuvrirSoc = async function(soc) {
  window._docsCtx = { mode: docsAdmin() ? 'admin' : 'vue', soc: soc };
  const box = docsFenetre('docs-ov', '📄 Documents — ' + E(soc), 'Chargement…');
  await docsChargerTout(true);
  docsRedessiner();
};
// Un chauffeur simple n'a pas la liste des véhicules en mémoire : lecture à part.
async function docsVehiculesSt() {
  if (SESSION.gerant && (D.vehicules || []).length) return D.vehicules;
  try { return (await fbGet('vehicules')) || []; } catch (e) { return []; }
}
window.docsMesDocuments = async function() {
  const moi = (D.chauffeurs || []).find(function(c){ return c._id === SESSION.chauffeurId; }) || {};
  const soc = (SESSION.gerant && SESSION.socNom) ? SESSION.socNom.trim() : (moi.soc_nom || '').trim();
  if (!soc) { showToast('Aucune société sous-traitante liée à votre compte', true); return; }
  window._docsCtx = { mode: 'st', soc: soc, seulCh: SESSION.gerant ? null : SESSION.chauffeurId, vehicules: await docsVehiculesSt() };
  docsFenetre('docs-ov', '📄 Mes documents', 'Chargement…');
  docsRedessiner();
};
async function docsRedessiner() {
  const ctx = window._docsCtx; const ov = document.getElementById('docs-ov'); if (!ctx || !ov) return;
  const box = ov.querySelector('.docs-corps');
  const ents = docsEntites(ctx.soc, { seulCh: ctx.seulCh, vehicules: ctx.vehicules });
  let data, refus = 0;
  if (ctx.mode === 'st') { const r = await docsChargerEntites(ents); data = r.data; refus = r.refus; window._docsSt = data; }
  else data = window._docsData || {};
  const n = docsCompter(ents, data);
  box.innerHTML = (ctx.mode === 'st' ? '<button class="btn btn-p" style="width:100%;justify-content:center;padding:12px;font-size:15px;font-weight:800;margin-bottom:12px" onclick="docsControle()">👮 Contrôle : présenter mes documents</button>' : '')
    + '<div style="font-size:12px;color:var(--muted);line-height:1.5;margin-bottom:12px">'
    + (ctx.mode === 'st' ? 'Envoyez une photo ou un PDF de chaque document avec sa date d\'expiration. MOBILEA le valide ensuite. <b>Un document obligatoire (*) expiré bloque l\'attribution de nouvelles missions.</b>'
       : 'Alarmes : 🟠 J-30 · 🟠 J-15 · 🔴 J-7 · 🔴 expiré. Relances automatiques au sous-traitant (notification, messagerie, SMS). Un document obligatoire (*) expiré bloque l\'attribution (l\'admin peut forcer).')
    + '</div><div style="margin-bottom:12px">' + docsResumeHtml(n) + '</div>'
    + (refus ? '<div style="font-size:12px;color:#b45309;margin-bottom:10px">⚠️ Une partie des documents n\'est pas encore accessible : MOBILEA doit d\'abord ouvrir l\'accès (automatique à la prochaine ouverture de l\'app admin).</div>' : '')
    + ents.map(function(e){ return docsEntiteHtml(e, data, ctx.mode); }).join('');
}
// ═══════════════════════════════════════════════════════════════════════════
//  👮 MODE CONTRÔLE (03/12/2026)
//  En cas de contrôle routier, le chauffeur présente en un geste ses documents
//  et ceux du véhicule du jour : chaque document s'affiche en grand à l'écran
//  (photo ou PDF), et « Un seul PDF » les réunit dans un fichier à montrer ou à
//  envoyer au contrôleur. Les fichiers sont gardés sur le téléphone après le
//  premier affichage : ils restent consultables sans réseau.
//  Ordre : chauffeur, véhicule du jour, société (registre VTC, RC pro…).
// ═══════════════════════════════════════════════════════════════════════════
const CTRL_CACHE = 'mobilea-controle-v1';
const CTRL_LIBS = {
  pdfjs: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  pdfjsWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  pdflib: 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js'
};
// Fichier : réseau d'abord (et copie gardée sur le téléphone), sinon la copie.
// Dans l'appli iPhone/Android, les fichiers sont lus par le téléphone lui-même
// (CapacitorHttp) : pas de blocage « Load failed » du navigateur intégré.
function ctrlHttpNatif() {
  try {
    if (!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return null;
    return (window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp) || null;
  } catch (e) { return null; }
}
async function ctrlFetchNatif(H, url) {
  const get = async function(hd) { return await H.request({ url: url, method: 'GET', headers: hd || {}, responseType: 'blob' }); };
  let r = await get({});
  if ((r.status === 401 || r.status === 403) && /firebasestorage\.googleapis\.com/.test(url)) {
    try { const tok = await getAuthToken(); if (tok) r = await get({ 'Authorization': 'Firebase ' + tok }); } catch (e) {}
  }
  if (!r || r.status < 200 || r.status >= 300) throw new Error('HTTP ' + (r && r.status));
  let type = '';
  const hs = r.headers || {};
  Object.keys(hs).forEach(function(k){ if (k.toLowerCase() === 'content-type') type = String(hs[k]).split(';')[0].trim(); });
  let d = r.data;
  if (d instanceof Blob) return d;
  if (typeof d !== 'string') throw new Error('Réponse illisible');
  const bin = atob(d.replace(/^data:[^,]*,/, '').replace(/\s/g, ''));
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([u8], { type: type || 'application/octet-stream' });
}
async function ctrlFetch(url) {
  let cache = null;
  try { if (window.caches) cache = await caches.open(CTRL_CACHE); } catch (e) {}
  const garder = async function(blob) { if (cache) { try { await cache.put(url, new Response(blob, { headers: { 'Content-Type': blob.type || 'application/octet-stream' } })); } catch (e) {} } return blob; };
  let erreur = null;
  const H = (/^https?:/i.test(url) && !/cdnjs\.cloudflare\.com/i.test(url)) ? ctrlHttpNatif() : null;
  if (H) { try { return await garder(await ctrlFetchNatif(H, url)); } catch (e) { erreur = e; } }
  try {
    let r = await fetch(url, { cache: 'no-store' });
    // Lien sans jeton public : on le redemande avec la connexion Firebase.
    if ((r.status === 401 || r.status === 403) && /firebasestorage\.googleapis\.com/.test(url)) {
      try { const tok = await getAuthToken(); if (tok) r = await fetch(url, { cache: 'no-store', headers: { 'Authorization': 'Firebase ' + tok } }); } catch (e) {}
    }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await garder(await r.blob());
  } catch (e) {
    if (cache) { try { const m = await cache.match(url); if (m) return await m.blob(); } catch (e2) {} }
    throw (erreur && /HTTP/.test(String(erreur.message)) ? erreur : e);
  }
}
async function ctrlScript(url, nomGlobal) {
  if (window[nomGlobal]) return window[nomGlobal];
  const fichier = await ctrlFetch(url);
  if (!(await sriVerifier(url, fichier))) { try { const c = await caches.open(CTRL_CACHE); await c.delete(url); } catch (e) {} try { logSecurityEvent('bibliotheque_modifiee', { url: String(url).slice(0, 200) }); } catch (e) {} throw new Error('Bibliothèque ' + nomGlobal + ' refusée (fichier modifié)'); }
  const txt = await fichier.text();
  const s = document.createElement('script'); s.textContent = txt; document.head.appendChild(s);
  if (!window[nomGlobal]) throw new Error('Bibliothèque ' + nomGlobal + ' indisponible');
  return window[nomGlobal];
}
async function ctrlPdfjs() {
  const lib = await ctrlScript(CTRL_LIBS.pdfjs, 'pdfjsLib');
  if (!window._ctrlWorkerUrl) {
    const w = await ctrlFetch(CTRL_LIBS.pdfjsWorker);
    if (!(await sriVerifier(CTRL_LIBS.pdfjsWorker, w))) { try { const c = await caches.open(CTRL_CACHE); await c.delete(CTRL_LIBS.pdfjsWorker); } catch (e) {} throw new Error('Bibliothèque PDF refusée (fichier modifié)'); }
    window._ctrlWorkerUrl = URL.createObjectURL(new Blob([await w.text()], { type: 'application/javascript' }));
    lib.GlobalWorkerOptions.workerSrc = window._ctrlWorkerUrl;
  }
  return lib;
}
function ctrlType(doc, blob) {
  const m = (doc.mime || (blob && blob.type) || '').toLowerCase();
  if (m.indexOf('pdf') >= 0 || /\.pdf(\?|$)/i.test(doc.fichier || '')) return 'pdf';
  if (m.indexOf('image/') === 0 || /\.(jpe?g|png|webp|heic)(\?|$)/i.test(doc.fichier || '')) return 'image';
  return m.indexOf('pdf') >= 0 ? 'pdf' : (m ? 'autre' : 'image');
}
// Ce que le chauffeur connecté présente : lui, le véhicule du jour, sa société.
async function ctrlPerimetre() {
  const moi = (D.chauffeurs || []).find(function(c){ return c._id === SESSION.chauffeurId; }) || {};
  const soc = (SESSION.gerant && SESSION.socNom) ? SESSION.socNom.trim() : (moi.soc_nom || '').trim();
  if (!soc) return null;
  const vehicules = await docsVehiculesSt();
  const ents = docsEntites(soc, { seulCh: SESSION.chauffeurId, vehicules: vehicules });
  const vJour = !!(moi.vehImmatJour && moi.vehJourDate === (typeof vjAuj === 'function' ? vjAuj() : docsAuj()));
  let vehs = ents.filter(function(e){ return e.kind === 'veh'; });
  const duJour = vehs.filter(function(e){ return moi.vehImmatJour && (e.v.immat || e.v._id) === moi.vehImmatJour; });
  if (duJour.length) vehs = duJour;
  const ordre = ents.filter(function(e){ return e.kind === 'ch'; }).concat(vehs, ents.filter(function(e){ return e.kind === 'soc'; }));
  return { moi: moi, soc: soc, ents: ordre, vehJourChoisi: vJour && duJour.length > 0, vehLabel: duJour.length ? docsEntNomCourt(duJour[0]) : '' };
}
// Documents validés présentables (avec fichier), et ceux qui manquent.
function ctrlListe(per, data) {
  const L = [];
  per.ents.forEach(function(e){
    docsListe(e, data).forEach(function(x){
      const v = x.rec && x.rec.valide;
      const et = docsEtat(x.rec);
      L.push({ e: e, k: x.k, nom: x.t.nom, obl: !!x.t.obl, url: v && v.url ? v.url : '', mime: (v && v.mime) || '', fichier: (v && v.fichier) || '',
        date: v && !v.sansDate ? (v.date || '') : '', sansDate: !!(v && (v.sansDate || !v.date)), code: v ? et.code : 'manquant' });
    });
  });
  return L;
}
async function ctrlCharger() {
  const per = await ctrlPerimetre();
  if (!per) return null;
  const r = await docsChargerEntites(per.ents);
  // Sans réseau : dernière liste connue, gardée sur le téléphone.
  let data = r.data;
  const vide = Object.keys(data).every(function(k){ return !data[k] || !Object.keys(data[k]).length; });
  try {
    if (vide) { const m = JSON.parse(localStorage.getItem('mobilea_ctrl_docs') || 'null'); if (m && m.data) data = m.data; }
    else localStorage.setItem('mobilea_ctrl_docs', JSON.stringify({ at: Date.now(), data: data }));
  } catch (e) {}
  return { per: per, docs: ctrlListe(per, data) };
}
// Garde une copie des fichiers sur le téléphone (appelé à l'ouverture de l'app).
async function ctrlPrecharger() {
  try {
    if (!window.caches || navigator.onLine === false) return;
    const o = await ctrlCharger(); if (!o) return;
    const cache = await caches.open(CTRL_CACHE);
    let pdf = false;
    for (const d of o.docs) {
      if (!d.url) continue;
      if (ctrlType(d) === 'pdf') pdf = true;
      if (!(await cache.match(d.url))) { try { await ctrlFetch(d.url); } catch (e) {} }
    }
    if (pdf) for (const u of [CTRL_LIBS.pdfjs, CTRL_LIBS.pdfjsWorker]) { if (!(await cache.match(u))) { try { await ctrlFetch(u); } catch (e) {} } }
  } catch (e) {}
}
window.ctrlPrecharger = ctrlPrecharger;
function ctrlStatutTxt(d) {
  if (!d.url) return '<span style="color:#b91c1c;font-weight:700">Non disponible dans l\'application</span>';
  if (d.code === 'expire') return '<span style="color:#b91c1c;font-weight:800">EXPIRÉ le ' + docsFr(d.date) + '</span>';
  if (d.sansDate) return '<span style="color:#15803d;font-weight:700">Valide</span>';
  return '<span style="color:#15803d;font-weight:700">Valable jusqu\'au ' + docsFr(d.date) + '</span>';
}
// Justificatif de réservation préalable (11/12/2026) : le transfert en cours du
// chauffeur, sinon le prochain du jour, sinon le dernier du jour.
function ctrlCourseDuMoment() {
  try {
    const moiId = SESSION.chauffeurId, monNom = String(SESSION.name || '').trim();
    const auj = docsAuj();
    const d = new Date(), maintenant = auj + 'T' + docsP2(d.getHours()) + ':' + docsP2(d.getMinutes());
    const miennes = (D.courses || []).filter(function(c){
      return c && c.datetime && String(c.datetime).slice(0, 10) === auj
        && (c.chauffeurId === moiId || (monNom && String(c.chauffeur || '').trim() === monNom))
        && ['annulee', 'noshow'].indexOf(c.statut) < 0;
    }).sort(function(a, b){ return String(a.datetime).localeCompare(String(b.datetime)); });
    if (!miennes.length) return null;
    const enCours = miennes.find(function(c){ return ['en_route', 'sur_place', 'onboard'].indexOf(c.statut) >= 0; });
    if (enCours) return enCours;
    const prochaine = miennes.find(function(c){ return String(c.datetime).slice(0, 16) >= maintenant && ['depose', 'terminee', 'payee', 'facturee'].indexOf(c.statut) < 0; });
    return prochaine || miennes[miennes.length - 1];
  } catch (e) { return null; }
}
function ctrlResaDonneur(c) {
  return (c && c.creePar === 'gerant' && c.donneurOrdre && (c.donneurOrdre.nom || '').trim()) ? c.donneurOrdre : null;
}
function ctrlResaHtml(c) {
  if (!c) return '<div style="border:1px solid #fecaca;background:#fef2f2;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px"><div style="font-weight:800">📋 Justificatif de réservation préalable</div><div style="color:#b91c1c;margin-top:4px">Aucun transfert aujourd\'hui dans l\'application.</div></div>';
  const dg = ctrlResaDonneur(c);
  let pass = '';
  try { pass = nomPassagerChauffeur(c); } catch (e) { pass = c.client || ''; }
  const ligne = function(a, b){ return b ? '<div><b>' + a + ' :</b> ' + E(b) + '</div>' : ''; };
  return '<div style="border:1px solid #bbf7d0;background:#f0fdf4;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px;line-height:1.6">'
    + '<div style="font-weight:800;margin-bottom:4px">📋 Justificatif de réservation préalable</div>'
    + ligne('Référence', c.ref || String(c._id || '').slice(0, 8).toUpperCase())
    + ligne('Prise en charge', docsFr(String(c.datetime).slice(0, 10)) + ' à ' + String(c.datetime).slice(11, 16))
    + (c.createdAt ? ligne('Réservé le', new Date(c.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })) : '')
    + ligne('Donneur d\'ordre', dg ? dg.nom + (dg.siret ? ' — SIRET ' + dg.siret : '') : 'MOBILEA SARL — SIREN 514 879 030')
    + ligne('Passager', pass && pass !== '—' ? pass : '')
    + ligne('Départ', c.depart || c.lieu || '')
    + ligne('Arrivée', c.arrivee || '')
    + '<button onclick="generateDriverPDF(\'' + c._id + '\')" style="margin-top:8px;background:#15803d;color:#fff;border:none;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:800;cursor:pointer">📄 Bon de commande</button>'
    + '</div>';
}
window.docsControle = async function() {
  if (!SESSION || SESSION.role !== 'chauffeur') return;
  const old = document.getElementById('ctrl-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'ctrl-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:700;background:#ffffff;color:#111827;display:flex;flex-direction:column;font-family:inherit';
  ov.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(12px + env(safe-area-inset-top, 0px)) 16px 10px;border-bottom:1px solid #e5e7eb">'
    + '<div style="font-size:17px;font-weight:800">👮 Documents à présenter</div>'
    + '<button onclick="document.getElementById(\'ctrl-ov\').remove()" style="background:#f3f4f6;border:none;border-radius:10px;padding:8px 12px;font-size:15px;font-weight:700;color:#111827;cursor:pointer">✕ Fermer</button></div>'
    + '<div id="ctrl-corps" style="flex:1;overflow:auto;padding:14px 16px calc(24px + env(safe-area-inset-bottom, 0px))"><div style="color:#6b7280">Chargement des documents…</div></div>';
  document.body.appendChild(ov);
  const box = ov.querySelector('#ctrl-corps');
  let o = null;
  try { o = await ctrlCharger(); } catch (e) {}
  if (!o) { box.innerHTML = '<div style="color:#b91c1c;font-weight:700">Aucune société liée à votre compte : vos documents ne sont pas enregistrés dans MOBILEA.</div>'; return; }
  window._ctrl = o;
  o.resa = ctrlCourseDuMoment();
  const per = o.per, nom = docsNomCh(per.moi) || SESSION.name || '';
  const dispo = o.docs.filter(function(d){ return d.url; });
  const titres = { ch: '👤 Chauffeur', veh: '🚐 Véhicule', soc: '🏢 Société' };
  let h = '<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px;line-height:1.6">'
    + '<div><b>Chauffeur :</b> ' + E(nom) + '</div>'
    + '<div><b>Société :</b> ' + E(per.soc) + '</div>'
    + '<div><b>Véhicule :</b> ' + (per.vehLabel ? E(per.vehLabel) + (per.vehJourChoisi ? ' <span style="color:#6b7280">(véhicule du jour)</span>' : '') : '<span style="color:#b45309">véhicule du jour non choisi</span>') + '</div>'
    + '<div style="color:#6b7280;font-size:12px">' + new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' }) + '</div></div>';
  h += ctrlResaHtml(o.resa);
  if (dispo.length || o.resa) {
    h += '<button id="ctrl-pdf-btn" onclick="ctrlPdfComplet()" style="width:100%;background:#111827;color:#fff;border:none;border-radius:12px;padding:14px;font-size:16px;font-weight:800;cursor:pointer;margin-bottom:6px">📑 Ouvrir tous les documents en PDF</button>'
      + '<div style="font-size:12px;color:#6b7280;text-align:center;margin-bottom:14px">Le PDF s\'ouvre directement : à montrer au contrôleur, ou à enregistrer / envoyer</div>';
  }
  let groupe = '';
  o.docs.forEach(function(d, i){
    if (d.e.ent !== groupe) { groupe = d.e.ent; h += '<div style="font-size:13px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;margin:16px 0 8px">' + titres[d.e.kind] + ' — ' + E(docsEntNomCourt(d.e)) + '</div>'; }
    if (!d.url && !d.obl) return;
    h += '<div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px 14px;margin-bottom:10px' + (d.code === 'expire' || !d.url ? ';border-color:#fecaca;background:#fef2f2' : '') + '">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
      + '<div style="min-width:0;flex:1"><div style="font-size:15px;font-weight:800">' + E(d.nom) + '</div><div style="font-size:13px;margin-top:2px">' + ctrlStatutTxt(d) + '</div></div>'
      + (d.url ? '<button onclick="ctrlAfficher(' + i + ')" style="background:#2563eb;color:#fff;border:none;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:800;cursor:pointer">📄 Afficher</button>' : '')
      + '</div><div id="ctrl-vue-' + i + '"></div></div>';
  });
  if (!dispo.length) h += '<div style="color:#b91c1c;font-weight:700;margin-top:10px">Aucun document validé n\'est encore disponible. Envoyez vos documents depuis « Mes documents ».</div>';
  box.innerHTML = h;
};
// Affiche un document en grand dans la fiche (photo, ou pages du PDF).
window.ctrlAfficher = async function(i) {
  const d = window._ctrl && window._ctrl.docs[i]; const zone = document.getElementById('ctrl-vue-' + i);
  if (!d || !zone) return;
  if (zone.dataset.ouvert === '1') { zone.innerHTML = ''; zone.dataset.ouvert = ''; return; }
  zone.dataset.ouvert = '1';
  zone.innerHTML = '<div style="color:#6b7280;font-size:13px;margin-top:10px">Ouverture…</div>';
  try {
    const blob = await ctrlFetch(d.url);
    const type = ctrlType(d, blob);
    if (type === 'image') {
      const u = URL.createObjectURL(blob);
      zone.innerHTML = '<img src="' + u + '" alt="' + E(d.nom) + '" style="display:block;width:100%;height:auto;margin-top:10px;border-radius:8px;border:1px solid #e5e7eb">';
      return;
    }
    if (type === 'pdf') {
      const lib = await ctrlPdfjs();
      const pdf = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
      zone.innerHTML = '';
      const larg = Math.max(280, zone.clientWidth || 320);
      for (let p = 1; p <= Math.min(pdf.numPages, 12); p++) {
        const page = await pdf.getPage(p);
        const v1 = page.getViewport({ scale: 1 });
        const k = (larg / v1.width) * Math.min(2, window.devicePixelRatio || 1);
        const vp = page.getViewport({ scale: k });
        const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        cv.style.cssText = 'display:block;width:100%;height:auto;margin-top:10px;border:1px solid #e5e7eb;border-radius:8px;background:#fff';
        zone.appendChild(cv);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
      if (pdf.numPages > 12) zone.insertAdjacentHTML('beforeend', '<div style="font-size:12px;color:#6b7280;margin-top:6px">' + (pdf.numPages - 12) + ' page(s) de plus dans le PDF complet.</div>');
      return;
    }
    throw new Error('format');
  } catch (e) {
    zone.innerHTML = '<div style="font-size:13px;color:#b91c1c;margin-top:10px">Affichage impossible ici' + (navigator.onLine === false ? ' (pas de réseau, document jamais ouvert sur ce téléphone)' : '') + '. '
      + (navigator.onLine !== false ? '<a href="' + E(d.url) + '" target="_blank" rel="noopener" style="color:#2563eb;font-weight:700">Ouvrir le fichier</a>' : '') + '</div>';
  }
};
// Un seul PDF (04/12/2026) : page de garde + CHAQUE document en image ou en
// pages PDF. Il s'ouvre tout de suite en plein écran dans l'appli ; « Partager
// / enregistrer » l'envoie (e-mail, AirDrop, Fichiers…). Les photos passent par
// un canevas (JPEG) : tous les formats d'image du téléphone sont acceptés.
async function ctrlEnJpeg(blob) {
  const u = URL.createObjectURL(blob);
  try {
    const img = await new Promise(function(ok, ko){ const i = new Image(); i.onload = function(){ ok(i); }; i.onerror = function(){ ko(new Error('image illisible')); }; i.src = u; });
    const k = Math.min(1, 2200 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round((img.naturalWidth || img.width) * k)); cv.height = Math.max(1, Math.round((img.naturalHeight || img.height) * k));
    const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
    const out = await new Promise(function(ok){ cv.toBlob(ok, 'image/jpeg', 0.86); });
    if (!out) throw new Error('conversion impossible');
    return { octets: new Uint8Array(await out.arrayBuffer()), w: cv.width, h: cv.height };
  } finally { URL.revokeObjectURL(u); }
}
function ctrlEstPdf(octets) { return octets.length > 4 && octets[0] === 0x25 && octets[1] === 0x50 && octets[2] === 0x44 && octets[3] === 0x46; }
async function ctrlConstruirePdf(o, etat) {
  const PL = await ctrlScript(CTRL_LIBS.pdflib, 'PDFLib');
  const doc = await PL.PDFDocument.create();
  const font = await doc.embedFont(PL.StandardFonts.Helvetica), gras = await doc.embedFont(PL.StandardFonts.HelveticaBold);
  const A4 = [595.28, 841.89];
  const net = function(s){ return String(s || '').replace(/[^\x20-\x7E -ÿŒœ’–—]/g, '').trim(); };
  const nom = net(docsNomCh(o.per.moi) || SESSION.name || '');
  // 1) Les documents d'abord (pour savoir lesquels ont pu être ajoutés).
  const joints = o.docs.filter(function(d){ return d.url; });
  const pagesDocs = [], ratés = [];
  let n = 0;
  for (const d of joints) {
    n++; if (etat) etat('Ajout des documents… ' + n + '/' + joints.length);
    try {
      const blob = await ctrlFetch(d.url);
      const octets = new Uint8Array(await blob.arrayBuffer());
      if (ctrlEstPdf(octets)) {
        const src = await PL.PDFDocument.load(octets, { ignoreEncryption: true });
        const pages = await doc.copyPages(src, src.getPageIndices());
        pagesDocs.push({ d: d, pages: pages });
      } else {
        const j = await ctrlEnJpeg(blob);
        pagesDocs.push({ d: d, jpg: await doc.embedJpg(j.octets) });
      }
    } catch (e) { ratés.push({ d: d, err: String(e && e.message || e) }); }
  }
  // 2) Page de garde.
  let garde = doc.addPage(A4), y = 780;
  const ligne = function(t, f, taille){
    taille = taille || 12; let txt = net(t);
    while (txt) {
      if (y < 50) { garde = doc.addPage(A4); y = 780; }
      let k = txt.length;
      while (k > 1 && (f || font).widthOfTextAtSize(txt.slice(0, k), taille) > A4[0] - 100) k--;
      if (k < txt.length) { const sp = txt.lastIndexOf(' ', k); if (sp > 10) k = sp; }
      garde.drawText(txt.slice(0, k), { x: 50, y: y, size: taille, font: f || font, color: PL.rgb(0.07, 0.09, 0.15) });
      y -= taille + 10; txt = txt.slice(k).trim();
    }
  };
  const etatDoc = function(d){ return d.code === 'expire' ? 'EXPIRE le ' + docsFr(d.date) : d.sansDate ? 'valide' : 'valable jusqu\'au ' + docsFr(d.date); };
  ligne('Documents du chauffeur et du vehicule', gras, 20); y -= 6;
  ligne('Chauffeur : ' + nom); ligne('Societe : ' + o.per.soc); ligne('Vehicule : ' + (o.per.vehLabel || 'non precise'));
  ligne('Edite le ' + new Date().toLocaleString('fr-FR')); y -= 10;
  ligne('Documents joints a la suite :', gras, 13);
  pagesDocs.forEach(function(x){ ligne('- ' + x.d.nom + ' (' + docsEntNomCourt(x.d.e) + ') : ' + etatDoc(x.d), font, 11); });
  if (ratés.length) { y -= 6; ligne('Documents non joints (fichier inaccessible) :', gras, 12); ratés.forEach(function(x){ ligne('- ' + x.d.nom + ' (' + docsEntNomCourt(x.d.e) + ')', font, 11); }); }
  const manquants = o.docs.filter(function(d){ return !d.url && d.obl; });
  if (manquants.length) { y -= 6; ligne('Non disponibles dans l\'application :', gras, 12); manquants.forEach(function(d){ ligne('- ' + d.nom + ' (' + docsEntNomCourt(d.e) + ')', font, 11); }); }
  // 2 bis) Justificatif de réservation préalable (transfert en cours / du jour).
  if (o.resa) {
    const c = o.resa, dg = ctrlResaDonneur(c);
    let pass = '';
    try { pass = nomPassagerChauffeur(c); } catch (e) { pass = c.client || ''; }
    garde = doc.addPage(A4); y = 780;
    ligne('Justificatif de reservation prealable', gras, 20); y -= 4;
    ligne('Transport public particulier de personnes (VTC) - reservation prealable obligatoire (art. L.3120-2 du Code des transports).', font, 10); y -= 8;
    ligne('Reference : ' + (c.ref || String(c._id || '').slice(0, 8).toUpperCase()));
    ligne('Prise en charge : ' + docsFr(String(c.datetime).slice(0, 10)) + ' a ' + String(c.datetime).slice(11, 16));
    if (c.createdAt) ligne('Reservation enregistree le : ' + new Date(c.createdAt).toLocaleString('fr-FR'));
    ligne('Donneur d\'ordre : ' + (dg ? dg.nom + (dg.siret ? ' - SIRET ' + dg.siret : '') + (dg.adresse ? ' - ' + dg.adresse : '') : 'MOBILEA SARL - SIREN 514 879 030 - Bailly-Romainvilliers'));
    if (pass && pass !== '—') ligne('Passager : ' + pass);
    ligne('Depart : ' + (c.depart || c.lieu || ''));
    ligne('Arrivee : ' + (c.arrivee || ''));
    ligne('Chauffeur : ' + nom + (o.per.vehLabel ? ' - vehicule ' + o.per.vehLabel : ''));
    ligne('Statut : ' + (c.statut || ''));
  }
  // 3) Pages des documents, dans l'ordre.
  pagesDocs.forEach(function(x){
    if (x.pages) { x.pages.forEach(function(p){ doc.addPage(p); }); return; }
    const page = doc.addPage(A4), img = x.jpg;
    page.drawText(net(x.d.nom + ' - ' + docsEntNomCourt(x.d.e) + ' - ' + etatDoc(x.d)), { x: 36, y: A4[1] - 36, size: 11, font: gras });
    const k = Math.min((A4[0] - 60) / img.width, (A4[1] - 80) / img.height);
    page.drawImage(img, { x: (A4[0] - img.width * k) / 2, y: A4[1] - 50 - img.height * k, width: img.width * k, height: img.height * k });
  });
  const octets = await doc.save();
  return { fichier: new File([octets], 'documents-' + docsSlug(nom || 'chauffeur') + '.pdf', { type: 'application/pdf' }), octets: octets, ratés: ratés, joints: pagesDocs.length };
}
window.ctrlPdfComplet = async function() {
  const o = window._ctrl; if (!o) return;
  const old = document.getElementById('ctrl-pdf-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'ctrl-pdf-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:710;background:#525659;display:flex;flex-direction:column';
  ov.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top, 0px)) 12px 10px;background:#ffffff;border-bottom:1px solid #e5e7eb;flex-wrap:wrap">'
    + '<button onclick="document.getElementById(\'ctrl-pdf-ov\').remove()" style="background:#f3f4f6;border:none;border-radius:10px;padding:9px 12px;font-size:15px;font-weight:700;color:#111827;cursor:pointer">✕ Fermer</button>'
    + '<div id="ctrl-pdf-etat" style="flex:1;min-width:120px;font-size:13px;color:#374151;font-weight:600">Préparation du PDF…</div>'
    + '<button id="ctrl-pdf-partager" disabled onclick="ctrlPdfPartager()" style="background:#2563eb;color:#fff;border:none;border-radius:10px;padding:9px 12px;font-size:14px;font-weight:800;cursor:pointer;opacity:.5">⬇️ Enregistrer / partager</button>'
    + '</div><div id="ctrl-pdf-pages" style="flex:1;overflow:auto;padding:12px 10px calc(20px + env(safe-area-inset-bottom, 0px));-webkit-overflow-scrolling:touch"></div>';
  document.body.appendChild(ov);
  const etat = function(t){ const e = document.getElementById('ctrl-pdf-etat'); if (e) e.textContent = t; };
  try {
    const r = await ctrlConstruirePdf(o, etat);
    window._ctrlPdf = r;
    const b = document.getElementById('ctrl-pdf-partager'); if (b) { b.disabled = false; b.style.opacity = '1'; }
    etat(r.joints + ' document(s) dans le PDF' + (r.ratés.length ? ' — ' + r.ratés.length + ' inaccessible(s)' : ''));
    if (r.ratés.length) showToast('Non ajouté(s) : ' + r.ratés.map(function(x){ return x.d.nom + ' (' + x.err + ')'; }).join(', '), true);
    // Ouverture immédiate : pages du PDF dessinées à l'écran.
    const zone = document.getElementById('ctrl-pdf-pages'); if (!zone) return;
    try {
      const lib = await ctrlPdfjs();
      const pdf = await lib.getDocument({ data: r.octets.slice(0), isEvalSupported: false }).promise;
      const larg = Math.min(900, Math.max(280, (zone.clientWidth || 340) - 20));
      for (let p = 1; p <= pdf.numPages; p++) {
        if (!document.getElementById('ctrl-pdf-pages')) return;
        const page = await pdf.getPage(p);
        const v1 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: (larg / v1.width) * Math.min(2, window.devicePixelRatio || 1) });
        const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        cv.style.cssText = 'display:block;width:' + larg + 'px;max-width:100%;height:auto;margin:0 auto 12px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.35)';
        zone.appendChild(cv);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
    } catch (e) {
      // Sans lecteur intégré : ouverture du fichier par le téléphone.
      const u = URL.createObjectURL(r.fichier);
      zone.innerHTML = '<div style="color:#fff;text-align:center;padding:30px 10px;font-size:15px">Le PDF est prêt.<br><br><a href="' + u + '" target="_blank" rel="noopener" style="color:#fff;font-weight:800;text-decoration:underline">Ouvrir le PDF</a></div>';
    }
  } catch (e) {
    etat('PDF impossible à préparer' + (navigator.onLine === false ? ' (pas de réseau)' : '') + ' : ' + String(e && e.message || e));
  }
};
// Envoi / enregistrement (geste de l'utilisateur : la feuille de partage s'ouvre).
window.ctrlPdfPartager = async function() {
  const r = window._ctrlPdf; if (!r) return;
  try {
    if (navigator.canShare && navigator.canShare({ files: [r.fichier] })) { await navigator.share({ files: [r.fichier], title: r.fichier.name }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const u = URL.createObjectURL(r.fichier);
  const a = document.createElement('a'); a.href = u; a.download = r.fichier.name; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(u); }, 120000);
};

// ── Côté sous-traitant : menu « Mes documents » + alerte ────────────────────
function docsInitChauffeur(essai) {
  essai = essai || 0;
  if (!SESSION || SESSION.role !== 'chauffeur') return;
  const moi = (D.chauffeurs || []).find(function(c){ return c._id === SESSION.chauffeurId; });
  const soc = (SESSION.gerant && SESSION.socNom) ? SESSION.socNom.trim() : (moi && (moi.soc_nom || '').trim());
  if (!soc) { if (essai < 24) setTimeout(function(){ docsInitChauffeur(essai + 1); }, 5000); return; }
  const nav = document.getElementById('main-nav');
  if (nav && !document.getElementById('docs-nav')) {
    const b = document.createElement('button');
    b.className = 'ni dyn-nav'; b.id = 'docs-nav';
    b.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-file-alt"></i> Mes documents <span id="docs-nav-n"></span>';
    b.onclick = function(){ docsMesDocuments(); };
    const ancre = nav.querySelector('.dyn-nav[data-p="messagerie"]');
    if (ancre) nav.insertBefore(b, ancre); else nav.appendChild(b);
  }
  // Accès direct en cas de contrôle routier (03/12/2026).
  if (nav && !document.getElementById('ctrl-nav')) {
    const bc = document.createElement('button');
    bc.className = 'ni dyn-nav'; bc.id = 'ctrl-nav';
    bc.innerHTML = '<i style="width:16px;text-align:center" class="fas fa-id-card"></i> Contrôle : mes documents';
    bc.onclick = function(){ docsControle(); };
    const dn = document.getElementById('docs-nav');
    if (dn && dn.nextSibling) nav.insertBefore(bc, dn.nextSibling); else nav.appendChild(bc);
  }
  setTimeout(function(){ try { ctrlPrecharger(); } catch (e) {} }, 15000);
  // Alerte : documents expirés / à renouveler / manquants
  docsVehiculesSt().then(function(vh){
    const ents = docsEntites(soc, { seulCh: SESSION.gerant ? null : SESSION.chauffeurId, vehicules: vh });
    return docsChargerEntites(ents).then(function(r){ return { r: r, ents: ents }; });
  }).then(function(o){
    const r = o.r, n = docsCompter(o.ents, r.data);
    const urgent = n.expire + n.j7 + n.j15 + n.j30 + n.manquant;
    const sp = document.getElementById('docs-nav-n');
    if (sp) sp.innerHTML = urgent ? '<span style="background:' + (n.expire || n.j7 ? '#dc2626' : '#d97706') + ';color:#fff;border-radius:10px;padding:0 7px;font-size:11px;font-weight:800;margin-left:4px">' + urgent + '</span>' : '';
    if (n.expire || n.j7 || n.j15 || n.j30) showToast(n.expire ? '🔴 Document expiré : envoyez le nouveau document (menu « Mes documents ») avant toute nouvelle mission.' : '🟠 Un document arrive à expiration : envoyez le nouveau via « Mes documents ».', !!n.expire);
  }).catch(function(){});
}
setTimeout(function docsChDemarrer(){
  try { if (typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'chauffeur') { docsInitChauffeur(); return; } } catch (e) {}
  setTimeout(docsChDemarrer, 30000);
}, 8000);

// ═══════════════════════════════════════════════════════════════════════════
//  🚐 CHOIX DU VÉHICULE DU JOUR PAR LE CHAUFFEUR (tous les jours)
//  • Chauffeur avec pointeuse : choix demandé au bouton « Je commence ».
//  • Autres chauffeurs : fenêtre obligatoire à la 1re ouverture de la journée.
//  • Tant que le véhicule du jour n'est pas choisi : impossible d'accepter une
//    mission, de démarrer une course ou de passer en service.
//  • Véhicule déjà attribué par l'admin / le gérant : présélectionné, le
//    chauffeur confirme ou change.
//  Fiche chauffeur : vehImmatJour (immat), vehJourDate (AAAA-MM-JJ du choix).
//  Le choix est aussi noté dans /pointages (historique qui a roulé avec quoi).
// ═══════════════════════════════════════════════════════════════════════════
function vjAuj() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function vjChoisi(ch) {
  if (!ch) return false;
  if (ch.vehImmatJour && ch.vehJourDate === vjAuj()) return true;
  // Choix fait sur CE téléphone aujourd'hui (au cas où la fiche en mémoire n'est pas encore rafraîchie).
  try { const m = JSON.parse(localStorage.getItem('mobilea_vj_' + ch._id) || 'null'); if (m && m.date === vjAuj() && m.immat) { ch.vehImmatJour = m.immat; ch.vehJourDate = m.date; return true; } } catch (e) {}
  return false;
}
window.vjChoisi = vjChoisi;
function vjLibelle(v) { return ([v.marque, v.modele].filter(Boolean).join(' ') || 'Véhicule') + (v.immat ? ' · ' + v.immat : ''); }
// Seulement les véhicules de SA société : véhicules dont la « Société » (fiche
// véhicule) = société du chauffeur, ou véhicule qui lui est attribué.
// Chauffeur MOBILEA (sans société) : véhicules MOBILEA (« aucune société »).
function vjSocNorm(s) { s = String(s || '').trim().toUpperCase(); return s === 'MOBILEA' ? '' : s; }
async function vjListe(ch) {
  let L = (D.vehicules || []);
  if (!L.length) { try { L = (await fbGet('vehicules')) || []; } catch (e) { L = []; } }
  L = L.filter(function(v){ return v && !v.archived; });   // véhicule archivé : proposé nulle part
  ch = ch || maFicheChauffeur() || {};
  const soc = vjSocNorm(ch.soc_nom || (SESSION && SESSION.gerant && SESSION.socNom) || '');
  const nom = ((ch.prenom || '') + (ch.nom ? ' ' + ch.nom : '')).trim();
  return L.filter(function(v){ return !v.archived && (!v.statut || v.statut === 'actif'); })
    .filter(function(v){ return vjSocNorm(v.societe) === soc || (nom && (v.chauffeur || '').trim() === nom); })
    .sort(function(a, b){ return vjLibelle(a).localeCompare(vjLibelle(b), 'fr'); });
}
// Ouvre la fenêtre de choix. Renvoie une promesse : true si un véhicule est validé.
window.vjOuvrir = function(opts) {
  opts = opts || {};
  if (window._vjPromesse) return window._vjPromesse;
  window._vjPromesse = new Promise(async function(fin){
   try {
    const ch = maFicheChauffeur();
    if (!ch || !SESSION || SESSION.role !== 'chauffeur') { window._vjPromesse = null; fin(false); return; }
    const L = await vjListe(ch);
    const old = document.getElementById('vj-ov'); if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'vj-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;padding:16px';
    const pre = ch.vehImmatJour || '';
    const preV = L.find(function(v){ return (v.immat || v._id) === pre; });
    ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:16px;width:440px;max-width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden">'
      + '<div style="padding:16px 18px 10px"><div style="font-size:17px;font-weight:800">🚐 Mon véhicule aujourd\'hui</div>'
      + '<div style="font-size:12px;color:var(--muted);margin-top:4px;text-transform:capitalize">' + E(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) + '</div>'
      + '<div style="font-size:12px;color:var(--muted);margin-top:8px;line-height:1.45">' + E(opts.texte || 'Choisissez le véhicule que vous conduisez aujourd\'hui avant de commencer.') + '</div>'
      + (preV ? '<div style="font-size:12px;margin-top:8px;background:rgba(37,99,235,0.1);border:1px solid rgba(37,99,235,0.3);border-radius:8px;padding:7px 10px">Véhicule prévu : <b>' + E(vjLibelle(preV)) + '</b> — confirmez ou changez.</div>' : '')
      + (L.length > 6 ? '<input id="vj-cherche" placeholder="🔍 Rechercher (immatriculation, modèle)…" autocomplete="off" style="width:100%;box-sizing:border-box;margin-top:10px;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px 12px;color:var(--white);font-size:14px">' : '')
      + '</div><div id="vj-liste" style="overflow:auto;padding:0 18px;flex:1">'
      + (L.length ? L.map(function(v){
          const val = v.immat || v._id;
          return '<label class="vj-it" data-t="' + E(vjLibelle(v).toLowerCase()) + '" style="display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid var(--border2);border-radius:10px;margin-bottom:8px;cursor:pointer">'
            + '<input type="radio" name="vj-v" value="' + E(val) + '"' + (val === pre ? ' checked' : '') + ' style="width:18px;height:18px;flex-shrink:0">'
            + '<div style="min-width:0"><div style="font-size:14px;font-weight:700">' + E([v.marque, v.modele].filter(Boolean).join(' ') || 'Véhicule') + '</div><div style="font-size:12px;color:var(--muted)">' + E(v.immat || '') + (v.societe ? ' · ' + E(v.societe) : '') + '</div></div></label>';
        }).join('') : '<div style="padding:16px;text-align:center;color:var(--muted);font-size:13px">Aucun véhicule enregistré pour votre société. Contactez votre dispatch.</div>')
      + '</div><div style="padding:12px 18px 16px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">'
      + (opts.fermable || !L.length ? '<button class="btn btn-ghost btn-sm" id="vj-annuler">' + (opts.fermable ? 'Annuler' : 'Fermer') + '</button>' : '')
      + '<button class="btn btn-p" id="vj-ok" style="flex:1;min-width:160px"' + (L.length ? '' : ' disabled') + '>✓ Valider mon véhicule</button></div></div>';
    document.body.appendChild(ov);
    const fermer = function(r){ ov.remove(); window._vjPromesse = null; fin(r); };
    const ch2 = ov.querySelector('#vj-cherche');
    if (ch2) ch2.addEventListener('input', function(){ const q = ch2.value.trim().toLowerCase(); ov.querySelectorAll('.vj-it').forEach(function(x){ x.style.display = !q || x.dataset.t.indexOf(q) >= 0 ? '' : 'none'; }); });
    const an = ov.querySelector('#vj-annuler'); if (an) an.onclick = function(){ fermer(false); };
    ov.querySelector('#vj-ok').onclick = async function(){
      const r = ov.querySelector('input[name="vj-v"]:checked');
      if (!r) { showToast('Choisissez votre véhicule', true); return; }
      const v = L.find(function(x){ return (x.immat || x._id) === r.value; });
      this.disabled = true;
      try {
        await fbUpdate('chauffeurs', ch._id, { vehImmatJour: r.value, vehJourDate: vjAuj(), vehJourAt: new Date().toISOString() });
        ch.vehImmatJour = r.value; ch.vehJourDate = vjAuj();
        try { localStorage.setItem('mobilea_vj_' + ch._id, JSON.stringify({ date: vjAuj(), immat: r.value })); } catch (e) {}
        try { await majMonPointage({ vehiculeId: (v && v._id) || null, vehiculeLabel: v ? ((v.marque || '') + ' ' + (v.modele || '') + (v.immat ? ' (' + v.immat + ')' : '')).trim() : r.value }); } catch (e) {}
        showToast('🚐 Véhicule du jour : ' + (v ? vjLibelle(v) : r.value));
        fermer(true);
      } catch (e) { this.disabled = false; showToast('Enregistrement impossible, réessayez', true); }
    };
   } catch (e) {   // c69
     try { const _o = document.getElementById('vj-ov'); if (_o) _o.remove(); } catch (e2) {}
     window._vjPromesse = null;
     try { showToast('Choix du véhicule indisponible pour le moment, réessayez', true); } catch (e3) {}
     fin(false);
   }
  });
  return window._vjPromesse;
};
// À appeler avant d'accepter une mission / démarrer / passer en service.
window.vjGarde = async function(texte) {
  if (!SESSION || SESSION.role !== 'chauffeur') return true;
  const ch = maFicheChauffeur();
  if (!ch || vjChoisi(ch)) return true;
  return vjOuvrir({ fermable: true, texte: texte || 'Avant d\'accepter ou de démarrer une mission, choisissez le véhicule que vous conduisez aujourd\'hui.' });
};
// 1re ouverture de la journée (chauffeurs sans pointeuse) ; revérifié au retour dans l'app.
function vjVerifierOuverture() {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur') return;
    const ch = maFicheChauffeur(); if (!ch) return;
    if (ch.pointeuse === true) return;            // demandé au bouton « Je commence »
    // App Black Limousine Dispatch : le gérant y dispatche, il ne conduit pas.
    if (typeof estMarqueBLDispatch === 'function' && estMarqueBLDispatch()) return;
    if (vjChoisi(ch) || document.getElementById('vj-ov')) return;
    vjOuvrir({ fermable: false });
  } catch (e) {}
}
window.vjVerifierOuverture = vjVerifierOuverture;
setTimeout(function vjDemarrer(){
  try { if (typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'chauffeur' && maFicheChauffeur()) { vjVerifierOuverture(); return; } } catch (e) {}
  setTimeout(vjDemarrer, 5000);
}, 6000);
document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') setTimeout(vjVerifierOuverture, 1500); });
setInterval(vjVerifierOuverture, 10 * 60 * 1000);

// ═══════════════════════════════════════════════════════════════════════════
//  POINTAGE CHAUFFEUR : le chauffeur declare lui-meme ses heures
// ═══════════════════════════════════════════════════════════════════════════
//  Deux boutons "Je commence" / "Je termine" enregistrent l'heure courante.
//  Le chauffeur peut corriger a la main s'il a oublie de pointer.
//  Ecrit dans le MEME noeud /pointages que la saisie admin : une seule source
//  de verite, quel que soit celui qui saisit.
// ═══════════════════════════════════════════════════════════════════════════

// Heure locale "HH:MM" du moment present.
function heureMaintenant() {
  const d = new Date();
  return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
}

// Identifie la fiche chauffeur de la session en cours.
function maFicheChauffeur() {
  if(SESSION && SESSION.chauffeurId) {
    const c = (D.chauffeurs||[]).find(x => x._id === SESSION.chauffeurId);
    if(c) return c;
  }
  if(SESSION && SESSION.name) {
    const c = (D.chauffeurs||[]).find(x => nomChauffeur(x) === SESSION.name);
    if(c) return c;
  }
  return null;
}

// Enregistre (ou met a jour) le pointage du jour pour le chauffeur connecte.
// champs : objet partiel a fusionner, ex { heureDebut:'08:00' }
async function majMonPointage(champs) {
  const ch = maFicheChauffeur();
  const chId = (ch && ch._id) || (SESSION && SESSION.chauffeurId);
  if(!chId) { showToast('Fiche chauffeur introuvable', true); return false; }

  const jour = new Date().toISOString().slice(0,10);
  const cle = clePointage(jour, chId);

  // On relit l'existant pour ne pas ecraser l'autre borne deja saisie.
  let actuel = {};
  try {
    const tous = await fbGet('pointages') || [];
    actuel = tous.find(p => p._id === cle) || {};
  } catch(e) {}

  const fusion = {
    date: jour,
    chauffeurId: chId,
    chauffeurNom: (ch ? nomChauffeur(ch) : (SESSION.name || '')),
    heureDebut: actuel.heureDebut || '',
    heureFin: actuel.heureFin || '',
    vehiculeId: actuel.vehiculeId || null,
    vehiculeLabel: actuel.vehiculeLabel || '',
    note: actuel.note || '',
    ...champs,
  };
  fusion.heures = heuresEntre(fusion.heureDebut, fusion.heureFin);
  fusion.saisiPar = (SESSION && (SESSION.name || SESSION.email)) || 'chauffeur';
  fusion.majAt = new Date().toISOString();

  try {
    await fbUpdate('pointages', cle, fusion);
    return true;
  } catch(e) {
    showToast('Enregistrement impossible', true);
    return false;
  }
}

// Lit le pointage du jour du chauffeur connecte (null s'il n'existe pas).
async function monPointageDuJour() {
  const ch = maFicheChauffeur();
  const chId = (ch && ch._id) || (SESSION && SESSION.chauffeurId);
  if(!chId) return null;
  const cle = clePointage(new Date().toISOString().slice(0,10), chId);
  try {
    const tous = await fbGet('pointages') || [];
    return tous.find(x => x._id === cle) || null;
  } catch(e) { return null; }
}

const MSG_VERROU = 'Horaire déjà enregistré — contactez votre dispatch ou votre gérant pour le corriger';

// Demande une heure au chauffeur (prompt natif iOS). Pré-remplit avec l'heure
// actuelle, que le chauffeur peut garder ou modifier. Format attendu : HH:MM.
// Retourne null si annulé ou format invalide.
function _demanderHeure(titre) {
  const defaut = heureMaintenant();
  const saisi = prompt(titre + '\n\nFormat : HH:MM  (ex: 08:30)', defaut);
  if(saisi === null) return null; // Annulé
  const h = String(saisi).trim();
  // Validation stricte HH:MM (00:00 → 23:59)
  const m = h.match(/^(\d{1,2})[:h.](\d{2})$/);
  if(!m) {
    showToast('Heure invalide — format attendu HH:MM', true);
    return null;
  }
  const hh = Number(m[1]), mm = Number(m[2]);
  if(hh > 23 || mm > 59) {
    showToast('Heure invalide (00:00 à 23:59)', true);
    return null;
  }
  return String(hh).padStart(2,'0') + ':' + String(mm).padStart(2,'0');
}

window.pointerDebut = async function() {
  // VERROU : une heure de debut ne se saisit qu'une fois.
  const p = await monPointageDuJour();
  if(p && p.heureDebut) { showToast(MSG_VERROU, true); return; }
  // Choix du véhicule du jour avant de commencer la journée.
  if(!(await vjGarde('Avant de commencer votre journée, choisissez le véhicule que vous conduisez aujourd\'hui.'))) return;
  // Le chauffeur saisit son heure de début (pré-remplie avec l'heure actuelle)
  const h = _demanderHeure('🚀 Heure de début de journée');
  if(!h) return; // Annulé ou invalide
  if(await majMonPointage({ heureDebut: h })) {
    showToast('✓ Journée démarrée à ' + h);
    renderMaJournee();
  }
};

window.pointerFin = async function() {
  const p = await monPointageDuJour();
  if(p && p.heureFin) { showToast(MSG_VERROU, true); return; }
  // On ne peut pas terminer une journee qui n'a pas commence.
  if(!p || !p.heureDebut) { showToast('Enregistrez d\'abord votre heure de début', true); return; }
  // Le chauffeur saisit son heure de fin (pré-remplie avec l'heure actuelle)
  const h = _demanderHeure('🏁 Heure de fin de journée');
  if(!h) return; // Annulé ou invalide
  // Confirmation en 2 temps pour terminer la journée.
  if(!confirm('🏁 Terminer la journée à ' + h + ' ?')) return;
  // Cloturer une pause en cours avant de terminer.
  if(p.pauseEnCours) {
    const totalP = (p.pauseMinutes||0) + minutesEntre(p.pauseEnCours, h);
    await majMonPointage({ pauseMinutes: totalP, pauseEnCours: null });
    window._gpsEnPause = false;
    try { const _ch = maFicheChauffeur(); const _id = (_ch && _ch._id) || SESSION.chauffeurId; if(_id) fbUpdate('chauffeurs', _id, { enPause: false, pauseDepuis: null }); } catch(e){}
  }
  if(await majMonPointage({ heureFin: h })) {
    showToast('👋 Bonne soirée ! Journée terminée à ' + h);
    renderMaJournee();
  }
};

// ☕ PAUSE : la géolocalisation est coupée pendant la pause (le chauffeur
// disparaît de la carte du dispatch) et se réactive à la reprise.
async function gpsPause(on) {
  window._gpsEnPause = !!on;
  const ch = (typeof maFicheChauffeur === 'function' ? maFicheChauffeur() : null);
  const id = (ch && ch._id) || (SESSION && SESSION.chauffeurId);
  const st = document.getElementById('gps-status');
  if (on) {
    window._gpsAvantPause = !!(gpsActive || window._gpsNatifActif);
    try { arreterSuiviGPS(); } catch(e){}
    if (st) { st.textContent = '☕ En pause — position non partagée'; st.style.color = 'var(--muted)'; }
    if (id) {
      try { await fbUpdate('chauffeurs', id, { gpsActive: false, enPause: true, pauseDepuis: new Date().toISOString() }); } catch(e){}
      try { chPubMaj(ch || { _id: id }, null, false); } catch(e){}
    }
  } else {
    const relancer = !!(window._gpsAvantPause || typeof _driverOnService === 'undefined' || _driverOnService);
    window._gpsAvantPause = false;
    // Reprise : de nouveau visible tout de suite pour le dispatch.
    if (id) { try { await fbUpdate('chauffeurs', id, relancer ? { enPause: false, pauseDepuis: null, gpsActive: true } : { enPause: false, pauseDepuis: null }); } catch(e){} }
    if (!relancer) return;
    _gpsLastSent = 0; window._gpsDernierEnvoiOK = 0;
    if (st) { st.textContent = '● Reprise — envoi de votre position…'; st.style.color = '#22c55e'; }
    try { demarrerSuiviGPS(); } catch(e){}
    // Position immédiate : le GPS du téléphone n'envoie souvent rien tant que
    // le chauffeur ne bouge pas → on la demande et on l'envoie tout de suite.
    try {
      if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function(pos){
        if (window._gpsEnPause) return;
        _lastGpsPos = { lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy||0), at:new Date().toISOString() };
        _gpsLastSent = Date.now(); gpsActive = true;
        sendGPS(pos).then(function(){ const s2 = document.getElementById('gps-status'); if (s2) { s2.textContent = '● Position partagée'; s2.style.color = '#22c55e'; } }).catch(function(){});
      }, function(){}, { enableHighAccuracy: true, maximumAge: 20000, timeout: 12000 });
    } catch(e){}
  }
}
window.gpsPause = gpsPause;
// À l'ouverture de l'appli : pause encore en cours → GPS coupé ; sinon on
// nettoie un éventuel drapeau de pause resté sur la fiche.
async function gpsPauseVerifierDemarrage() {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur') return;
    const p = await monPointageDuJour();
    if (p && p.pauseEnCours && !p.heureFin) { await gpsPause(true); return; }
    const ch = (typeof maFicheChauffeur === 'function' ? maFicheChauffeur() : null);
    if (ch && ch.enPause) { window._gpsEnPause = false; fbUpdate('chauffeurs', ch._id, { enPause: false, pauseDepuis: null }); }
  } catch(e) {}
}
window.gpsPauseVerifierDemarrage = gpsPauseVerifierDemarrage;

window.pointerPause = async function() {
  const p = await monPointageDuJour();
  if(!p || !p.heureDebut) { showToast('Enregistrez d\'abord votre heure de début', true); return; }
  if(p.heureFin) { showToast('Journée déjà terminée', true); return; }
  if(p.pauseEnCours) {
    if(!confirm('☕ Êtes-vous sûr de reprendre le travail ?')) return;
    const min = minutesEntre(p.pauseEnCours, heureMaintenant());
    const totalPause = (p.pauseMinutes||0) + min;
    if(await majMonPointage({ pauseMinutes: totalPause, pauseEnCours: null })) {
      showToast('✅ Bon retour ! Pause de ' + min + ' min enregistrée — position de nouveau partagée');
      try { await gpsPause(false); } catch(e){}
      renderMaJournee();
    }
  } else {
    if(!confirm('☕ Êtes-vous sûr de prendre votre pause ?')) return;
    const h = heureMaintenant();
    if(await majMonPointage({ pauseEnCours: h })) {
      showToast('☕ Bonne pause ! (démarrée à ' + h + ') — position non partagée pendant la pause');
      try { await gpsPause(true); } catch(e){}
      renderMaJournee();
    }
  }
};

function minutesEntre(h1, h2) {
  try {
    const [a1,b1] = h1.split(':').map(Number);
    const [a2,b2] = h2.split(':').map(Number);
    let d = (a2*60+b2) - (a1*60+b1);
    if(d < 0) d += 24*60;
    return d;
  } catch(e) { return 0; }
}

// pointerCorriger() a ete SUPPRIMEE : le chauffeur ne corrige plus ses propres
// horaires. Seuls un admin, un gerant ou un dispatch autorise peuvent le faire,
// depuis la page "Pointage & Vehicules".

// pointerVehicule() a ete SUPPRIMEE : l'attribution des vehicules releve du
// gerant ou d'un dispatch autorise, pas du chauffeur.

// Affiche l'etat du pointage du jour dans le bloc "Ma journee".
async function renderMaJournee() {
  const wrap = document.getElementById('mj-total');
  if(!wrap) return;                        // page chauffeur non affichee

  const ch = maFicheChauffeur();

  // Le bloc « Ma journée » (pointeuse) ne s'affiche QUE si l'admin a accordé la
  // permission pointeuse à ce chauffeur. Sinon on masque tout le bloc : les
  // chauffeurs non autorisés ne voient aucune pointeuse. Permission lue en
  // direct sur la fiche, avec repli sur la valeur du login.
  let pointeuseOk = SESSION && SESSION.pointeuse === true;
  if(ch) pointeuseOk = (ch.pointeuse === true);
  const bloc = document.getElementById('mj-bloc');
  if(bloc) bloc.style.display = pointeuseOk ? '' : 'none';
  if(!pointeuseOk) return;   // pas autorisé → rien à afficher

  const lbl = document.getElementById('mj-date-label');
  if(lbl) {
    lbl.textContent = new Date().toLocaleDateString('fr-FR',
      {weekday:'long', day:'numeric', month:'long'});
  }

  const chId = (ch && ch._id) || (SESSION && SESSION.chauffeurId);
  if(!chId) { wrap.textContent = '—'; return; }

  const jour = new Date().toISOString().slice(0,10);
  const cle = clePointage(jour, chId);
  let p = null;
  try {
    // Lecture SANS cache : on veut refléter immédiatement une suppression ou
    // modification faite par l'admin, sans attendre l'expiration du cache.
    try { fbInvalidate('pointages'); } catch(e){}
    const tous = await fbGet('pointages') || [];
    p = tous.find(x => x._id === cle) || null;
  } catch(e) {}

  const bD = document.getElementById('mj-btn-debut');
  const bF = document.getElementById('mj-btn-fin');
  const verrou = document.getElementById('mj-verrou');

  // Un bouton verrouille reste VISIBLE (le chauffeur voit son heure) mais
  // devient inactif : plus aucune modification possible de son cote.
  const bloquer = (btn, texte) => {
    if(!btn) return;
    btn.textContent = texte;
    btn.style.opacity = '0.55';
    btn.style.cursor = 'not-allowed';
    btn.style.background = '#9aa0a6';
  };
  const activer = (btn, texte, fond) => {
    if(!btn) return;
    btn.textContent = texte;
    btn.style.opacity = '1';
    btn.style.cursor = 'pointer';
    btn.style.background = fond;
  };
  const VERT = 'linear-gradient(135deg,#22c55e,#16a34a)';
  const ROUGE = 'linear-gradient(135deg,#ef4444,#dc2626)';

  if(!p) {
    wrap.textContent = 'Pas encore pointé';
    wrap.className = 'bdg bdg-muted';
    activer(bD, '▶️ Je commence', VERT);
    bloquer(bF, '⏹️ Je termine');
    if(verrou) verrou.style.display = 'none';
    return;
  }

  const h = (p.heures !== null && p.heures !== undefined) ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);

  // Bouton pause : visible seulement pendant une journée en cours.
  const bP = document.getElementById('mj-btn-pause');
  if(bP) {
    if(p.heureFin || !p.heureDebut) {
      bP.style.display = 'none';
    } else {
      bP.style.display = '';
      if(p.pauseEnCours) {
        bP.textContent = '▶️ Je reprends le travail';
        bP.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
      } else {
        const cumul = p.pauseMinutes ? ' (déjà ' + p.pauseMinutes + ' min)' : '';
        bP.textContent = '☕ Je prends ma pause' + cumul;
        bP.style.background = 'linear-gradient(135deg,#f59e0b,#d97706)';
      }
    }
  }

  if(p.heureDebut && p.heureFin) {
    // Journee complete : les deux bornes sont figees.
    wrap.textContent = p.heureDebut + ' → ' + p.heureFin + ' · ' + formatHeures(h);
    wrap.className = 'bdg bdg-gold';
    bloquer(bD, '🔒 Début ' + p.heureDebut);
    bloquer(bF, '🔒 Fin ' + p.heureFin);
    if(verrou) verrou.style.display = 'block';
  } else if(p.heureDebut) {
    // En cours : le debut est fige, la fin reste a saisir.
    const enCours = heuresEntre(p.heureDebut, heureMaintenant());
    wrap.textContent = 'Depuis ' + p.heureDebut + ' · ' + formatHeures(enCours);
    wrap.className = 'bdg bdg-green';
    bloquer(bD, '🔒 Début ' + p.heureDebut);
    activer(bF, '⏹️ Je termine', ROUGE);
    if(verrou) verrou.style.display = 'none';
  } else {
    // Cas rare : une fin saisie par un admin sans heure de debut.
    wrap.textContent = 'Fin saisie : ' + (p.heureFin||'—');
    wrap.className = 'bdg bdg-muted';
    activer(bD, '▶️ Je commence', VERT);
    bloquer(bF, '🔒 Fin ' + (p.heureFin||''));
    if(verrou) verrou.style.display = 'block';
  }
}
window.renderMaJournee = renderMaJournee;

// ═══════════════════════════════════════════════════════════════════════════
//  POINTAGE JOURNALIER + AFFECTATION DES VEHICULES
// ═══════════════════════════════════════════════════════════════════════════
//  Principe volontairement simple : plutot que de deduire les heures des
//  horodatages de courses (incomplets si le chauffeur oublie un statut), un
//  admin ou un gerant saisit l'heure de debut et de fin de journee.
//  Le vehicule utilise est enregistre le meme jour : on sait ainsi qui a roule
//  avec quel van, et a quelle date.
//
//  Stockage Firebase : /pointages, cle deterministe AAAAMMJJ_<idChauffeur>
//  Une seule ligne par chauffeur et par jour — resaisir met a jour, ne duplique
//  jamais.
// ═══════════════════════════════════════════════════════════════════════════

// Nom affichable d'un chauffeur a partir de sa fiche.
function nomChauffeur(ch) {
  if(!ch) return '';
  return ((ch.prenom||'') + ' ' + (ch.nom||'')).trim();
}

// Cle Firebase : le jour + l'identifiant du chauffeur.
function clePointage(date, chauffeurId) {
  return String(date).replace(/-/g,'') + '_' + String(chauffeurId).replace(/[.#$\[\]\/]/g,'_');
}

// Heures travaillees entre deux heures "HH:MM". Gere le passage de minuit :
// une journee 22:00 -> 02:00 fait 4 h, pas -20 h.
function heuresEntre(debut, fin, pauseMinutes) {
  if(!debut || !fin) return null;
  const p = (h) => {
    const m = String(h).match(/^(\d{1,2}):(\d{2})$/);
    return m ? (parseInt(m[1])*60 + parseInt(m[2])) : null;
  };
  const d = p(debut), f = p(fin);
  if(d === null || f === null) return null;
  let diff = f - d;
  if(diff < 0) diff += 24*60;   // service a cheval sur minuit
  diff -= (pauseMinutes || 0);  // déduire le temps de pause
  if(diff < 0) diff = 0;
  return diff / 60;
}

// "7.5" -> "7h30"
function formatHeures(h) {
  if(h === null || h === undefined) return '—';
  const total = Math.round(h*60);
  const hh = Math.floor(total/60), mm = total%60;
  return hh + 'h' + String(mm).padStart(2,'0');
}

window.ptAujourdhui = function() {
  const el = document.getElementById('pt-date');
  if(el) { el.value = new Date().toISOString().slice(0,10); renderPointage(); }
};

window.savePointage = async function() {
  // Controle d'acces : admin, ou dispatch expressement autorise.
  const autorise = SESSION && (SESSION.role === 'admin'
    || (SESSION.role === 'dispatch' && SESSION.canAssignVans));
  if(!autorise) { showToast('Accès non autorisé — attribution des véhicules réservée', true); return; }

  const date = document.getElementById('pt-date')?.value;
  const chId = document.getElementById('pt-chauffeur')?.value;
  const debut = document.getElementById('pt-debut')?.value || '';
  const fin = document.getElementById('pt-fin')?.value || '';
  const vehId = document.getElementById('pt-vehicule')?.value || '';
  const note = (document.getElementById('pt-note')?.value || '').slice(0,200);

  if(!date) { showToast('Choisir une date', true); return; }
  if(!chId) { showToast('Choisir un chauffeur', true); return; }
  if(!debut && !fin && !vehId && !note) { showToast('Rien à enregistrer', true); return; }

  const ch = D.chauffeurs.find(x => x._id === chId);
  const veh = D.vehicules.find(x => x._id === vehId);

  const data = {
    date,
    chauffeurId: chId,
    chauffeurNom: nomChauffeur(ch),
    heureDebut: debut,
    heureFin: fin,
    heures: heuresEntre(debut, fin),
    vehiculeId: vehId || null,
    vehiculeLabel: veh ? ((veh.marque||'') + ' ' + (veh.modele||'') + (veh.immat?' ('+veh.immat+')':'')).trim() : '',
    note,
    saisiPar: (SESSION && (SESSION.name || SESSION.email)) || 'inconnu',
    majAt: new Date().toISOString(),
  };

  try {
    await fbUpdate('pointages', clePointage(date, chId), data);

    // Si l'affectation concerne AUJOURD'HUI, on met aussi a jour vehImmatJour
    // sur la fiche chauffeur : c'est ce champ que lisent la vue gerant et
    // l'affichage du vehicule sur les courses.
    const estAujourdhui = date === new Date().toISOString().slice(0,10);
    if(estAujourdhui && ch) {
      const val = veh ? (veh.immat || veh._id) : '';
      if((ch.vehImmatJour || '') !== val) {
        try { await fbUpdate('chauffeurs', chId, { vehImmatJour: val }); } catch(e) {}
      }
    }

    await addLog('Pointage ' + data.chauffeurNom + ' le ' + date + (data.heures!==null?' ('+formatHeures(data.heures)+')':''));
    showToast('✓ Enregistré');
    const n = document.getElementById('pt-note'); if(n) n.value = '';
    await loadAll();
    renderPointage();
  } catch(e) {
    showToast('Erreur d\'enregistrement', true);
  }
};

// Modification d'un pointage par un admin/dispatch (correction d'une erreur de
// saisie du chauffeur) : heure de début, de fin et minutes de pause.
window.editPointage = async function(cle) {
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    showToast('Seul un admin ou dispatch peut modifier un pointage', true); return;
  }
  let pointages = [];
  try { pointages = await fbGet('pointages') || []; } catch(e){}
  const p = (pointages||[]).find(x => x._id === cle);
  if(!p) { showToast('Pointage introuvable', true); return; }

  const ov = document.createElement('div');
  ov.id = 'edit-pointage-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = `
    <div style="background:var(--card,#1a1a2e);border-radius:16px;padding:24px;max-width:420px;width:100%;border:1px solid var(--border2,#333)">
      <div style="font-family:Inter,sans-serif;font-size:18px;font-weight:800;margin-bottom:4px">✏️ Modifier le pointage</div>
      <div style="font-size:13px;color:var(--muted,#999);margin-bottom:18px">${E(p.chauffeurNom||'')} — ${E(p.date||'')}</div>
      <div class="fld" style="margin-bottom:12px"><label>Heure de début</label>
        <input type="time" id="ep-debut" value="${E(p.heureDebut||'')}" style="width:100%;background:var(--dark,#0f0f1e);border:1px solid var(--border2,#333);border-radius:8px;padding:10px;color:#fff;font-size:15px"></div>
      <div class="fld" style="margin-bottom:12px"><label>Heure de fin</label>
        <input type="time" id="ep-fin" value="${E(p.heureFin||'')}" style="width:100%;background:var(--dark,#0f0f1e);border:1px solid var(--border2,#333);border-radius:8px;padding:10px;color:#fff;font-size:15px"></div>
      <div class="fld" style="margin-bottom:20px"><label>Pause (minutes)</label>
        <input type="number" id="ep-pause" min="0" value="${p.pauseMinutes||0}" style="width:100%;background:var(--dark,#0f0f1e);border:1px solid var(--border2,#333);border-radius:8px;padding:10px;color:#fff;font-size:15px"></div>
      <div style="display:flex;gap:10px">
        <button class="btn" onclick="document.getElementById('edit-pointage-ov').remove()" style="flex:1;background:var(--dark,#0f0f1e);border:1px solid var(--border2,#333);color:#fff;padding:12px;border-radius:10px">Annuler</button>
        <button class="btn btn-p" onclick="saveEditPointage('${cle}')" style="flex:1;padding:12px;border-radius:10px"><i class="fas fa-save"></i> Enregistrer</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
};

window.saveEditPointage = async function(cle) {
  const debut = document.getElementById('ep-debut').value;
  const fin = document.getElementById('ep-fin').value;
  const pause = parseInt(document.getElementById('ep-pause').value) || 0;
  // Recalculer les heures travaillées (pause déduite)
  const heures = (debut && fin) ? heuresEntre(debut, fin, pause) : null;
  try {
    await fbUpdate('pointages', cle, {
      heureDebut: debut || null,
      heureFin: fin || null,
      pauseMinutes: pause,
      heures: heures,
      pauseEnCours: null,
      modifiePar: SESSION.name,
      modifieLe: new Date().toISOString()
    });
    fbInvalidate('pointages');
    await addLog('Pointage modifié par ' + SESSION.name + ' (' + (debut||'—') + ' → ' + (fin||'—') + ', pause ' + pause + ' min)');
    showToast('✓ Pointage modifié');
    document.getElementById('edit-pointage-ov')?.remove();
    await loadAll();
    renderPointage();
  } catch(e) {
    showToast('Erreur lors de la modification', true);
  }
};

window.delPointage = async function(cle, label) {
  showConfirm('Supprimer ce pointage ?', label || '', async () => {
    try {
      await fetch(`${FB_URL}/pointages/${cle}.json${authParam(await getAuthToken())}`, {method:'DELETE'});
      fbInvalidate('pointages');
      showToast('✓ Supprimé');
      await loadAll();
      renderPointage();
    } catch(e) { showToast('Erreur', true); }
  });
};

// Charge les pointages puis met a jour les trois zones de la page.
async function renderPointage() {
  const dateEl = document.getElementById('pt-date');
  if(!dateEl) return;                       // page non affichee
  if(!dateEl.value) dateEl.value = new Date().toISOString().slice(0,10);
  const moisEl = document.getElementById('pt-mois');
  if(moisEl && !moisEl.value) moisEl.value = dateEl.value.slice(0,7);

  const jour = dateEl.value;
  const mois = moisEl ? moisEl.value : jour.slice(0,7);

  // ── Listes deroulantes ────────────────────────────────────────────────
  const selCh = document.getElementById('pt-chauffeur');
  if(selCh) {
    const actuel = selCh.value;
    const actifs = chActifs()
      .filter(c => c.statut !== 'inactif' && c.statut !== 'archive')
      .sort((a,b) => nomChauffeur(a).localeCompare(nomChauffeur(b)));
    selCh.innerHTML = '<option value="">— Choisir —</option>'
      + actifs.map(c => `<option value="${c._id}">${E(nomChauffeur(c))}</option>`).join('');
    if(actuel) selCh.value = actuel;
  }
  const selVh = document.getElementById('pt-vehicule');
  if(selVh) {
    const actuel = selVh.value;
    selVh.innerHTML = '<option value="">— Aucun —</option>'
      + vehActifs().map(v => {
          const lbl = ((v.marque||'') + ' ' + (v.modele||'') + (v.immat?' ('+v.immat+')':'')).trim();
          return `<option value="${v._id}">${E(lbl||'Véhicule')}</option>`;
        }).join('');
    if(actuel) selVh.value = actuel;
  }

  // ── Donnees ───────────────────────────────────────────────────────────
  let pointages = [];
  try { pointages = await fbGet('pointages'); } catch(e) { pointages = []; }
  pointages = pointages || [];

  const duJour = pointages.filter(p => p.date === jour)
    .sort((a,b) => String(a.chauffeurNom||'').localeCompare(String(b.chauffeurNom||'')));

  // Pre-remplir le formulaire si le chauffeur choisi a deja un pointage ce jour
  if(selCh && selCh.value) {
    const dejaLa = duJour.find(p => p.chauffeurId === selCh.value);
    const dEl = document.getElementById('pt-debut'), fEl = document.getElementById('pt-fin');
    const vEl = document.getElementById('pt-vehicule'), nEl = document.getElementById('pt-note');
    if(dejaLa) {
      if(dEl && !dEl.value) dEl.value = dejaLa.heureDebut || '';
      if(fEl && !fEl.value) fEl.value = dejaLa.heureFin || '';
      if(vEl && !vEl.value) vEl.value = dejaLa.vehiculeId || '';
      if(nEl && !nEl.value) nEl.value = dejaLa.note || '';
    }
  }

  // ── Tableau du jour ───────────────────────────────────────────────────
  const lbl = document.getElementById('pt-jour-label');
  if(lbl) {
    const d = new Date(jour + 'T12:00:00');
    lbl.textContent = isNaN(d.getTime()) ? jour
      : d.toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  }

  const tb = document.getElementById('tb-pointage');
  if(tb) {
    tb.innerHTML = duJour.length ? duJour.map(p => {
      const h = (p.heures !== null && p.heures !== undefined) ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);
      return `<tr>
        <td><strong style="font-size:12px">${E(p.chauffeurNom||'—')}</strong></td>
        <td style="font-size:12px">${E(p.heureDebut||'—')}</td>
        <td style="font-size:12px">${E(p.heureFin||'—')}</td>
        <td class="text-gold fw7" style="font-size:12px">${formatHeures(h)}${p.pauseMinutes?'<br><span style="font-size:10px;color:#d97706;font-weight:600">☕ '+p.pauseMinutes+' min pause</span>':''}</td>
        <td style="font-size:12px">${E(p.vehiculeLabel||'—')}</td>
        <td style="font-size:11px;color:var(--muted)">${E(p.note||'')}</td>
        <td style="font-size:10px;color:var(--muted)">${E(p.saisiPar||'—')}</td>
        <td style="display:flex;gap:4px"><button class="btn btn-g btn-xs" onclick="editPointage('${p._id}')" title="Modifier les heures" aria-label="Modifier les heures"><i class="fas fa-edit" aria-hidden="true"></i></button><button class="btn btn-d btn-xs" onclick="delPointage('${p._id}','${JA(p.chauffeurNom||'')}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button></td>
      </tr>`;
    }).join('') : '<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--muted)">Aucun pointage ce jour</td></tr>';
  }

  const totEl = document.getElementById('pt-total');
  if(totEl) {
    const tot = duJour.reduce((s,p) => {
      const h = (p.heures !== null && p.heures !== undefined) ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);
      return s + (h || 0);
    }, 0);
    totEl.textContent = formatHeures(tot) + ' · ' + duJour.length + ' chauffeur' + (duJour.length>1?'s':'');
  }

  // ── Recapitulatif mensuel ─────────────────────────────────────────────
  // Remplir le filtre société (une seule fois, à partir des chauffeurs)
  const selSoc = document.getElementById('pt-filtre-societe');
  if(selSoc && selSoc.options.length <= 1) {
    const socs = [...new Set(chActifs().map(c => (c.soc_nom||'').trim()).filter(Boolean))].sort();
    selSoc.innerHTML = '<option value="">Toutes les sociétés</option>' +
      socs.map(s => `<option value="${E(s)}">${E(s)}</option>`).join('');
  }
  const filtreSoc = (selSoc && selSoc.value || '').trim().toLowerCase();
  const recherche = (document.getElementById('pt-recherche')?.value || '').trim().toLowerCase();
  const societeDe = (nom) => {
    const ch = (D.chauffeurs||[]).find(c => (c.prenom+(c.nom?' '+c.nom:'')) === nom);
    return ch ? (ch.soc_nom||'').trim() : '';
  };

  const tbM = document.getElementById('tb-pointage-mois');
  if(tbM) {
    const duMois = pointages.filter(p => String(p.date||'').slice(0,7) === mois);
    const parCh = {};
    duMois.forEach(p => {
      const n = p.chauffeurNom || '—';
      if(!parCh[n]) parCh[n] = {jours:0, heures:0, vehicules:new Set(), societe:societeDe(n)};
      const h = (p.heures !== null && p.heures !== undefined) ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);
      if(h) { parCh[n].jours++; parCh[n].heures += h; }
      if(p.vehiculeLabel) parCh[n].vehicules.add(p.vehiculeLabel);
    });
    let entrees = Object.entries(parCh);
    if(filtreSoc) entrees = entrees.filter(([nom,v]) => (v.societe||'').toLowerCase() === filtreSoc);
    if(recherche) entrees = entrees.filter(([nom,v]) => nom.toLowerCase().includes(recherche));
    const tri = entrees.sort((a,b) => b[1].heures - a[1].heures);
    tbM.innerHTML = tri.length ? tri.map(([nom, v]) => `<tr>
      <td><strong style="font-size:12px">${E(nom)}</strong>${v.societe?'<br><span style="font-size:10px;color:var(--muted)">🏢 '+E(v.societe)+'</span>':''}</td>
      <td style="font-size:12px">${v.jours}</td>
      <td class="text-gold fw7" style="font-size:12px">${formatHeures(v.heures)}</td>
      <td style="font-size:12px">${v.jours?formatHeures(v.heures/v.jours):'—'}</td>
      <td style="font-size:11px;color:var(--muted2)">${E([...v.vehicules].join(', ')||'—')}</td>
    </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--muted)">Aucun pointage ce mois</td></tr>';
  }
}
window.renderPointage = renderPointage;

// Export Excel du pointage du mois pour la comptabilité : une ligne par
// chauffeur et par jour, avec début, fin, pause, heures nettes, véhicule,
// société. Respecte les filtres société + recherche affichés à l'écran.
window.exportPointageExcel = async function() {
  const mois = (document.getElementById('pt-mois')?.value) || new Date().toISOString().slice(0,7);
  const filtreSoc = (document.getElementById('pt-filtre-societe')?.value || '').trim().toLowerCase();
  const recherche = (document.getElementById('pt-recherche')?.value || '').trim().toLowerCase();
  if(!window.XLSX) {
    try {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
        s.onload = res; s.onerror = rej; document.head.appendChild(s);
      });
    } catch(e) { showToast('Export Excel indisponible', true); return; }
  }
  let pointages = [];
  try { fbInvalidate('pointages'); } catch(e){}
  try { pointages = await fbGet('pointages') || []; } catch(e) { pointages = []; }
  const societeDe = (nom) => {
    const ch = (D.chauffeurs||[]).find(c => (c.prenom+(c.nom?' '+c.nom:'')) === nom);
    return ch ? (ch.soc_nom||'').trim() : '';
  };
  let lignes = (pointages||[]).filter(p => String(p.date||'').slice(0,7) === mois);
  lignes = lignes.filter(p => {
    const nom = p.chauffeurNom || '';
    const soc = societeDe(nom).toLowerCase();
    if(filtreSoc && soc !== filtreSoc) return false;
    if(recherche && !nom.toLowerCase().includes(recherche)) return false;
    return true;
  });
  lignes.sort((a,b) => {
    const sa = societeDe(a.chauffeurNom||''), sb = societeDe(b.chauffeurNom||'');
    if(sa !== sb) return sa.localeCompare(sb);
    const na = a.chauffeurNom||'', nb = b.chauffeurNom||'';
    if(na !== nb) return na.localeCompare(nb);
    return String(a.date||'').localeCompare(String(b.date||''));
  });
  if(!lignes.length) { showToast('Aucun pointage à exporter pour ce mois', true); return; }
  const data = lignes.map(p => {
    const h = (p.heures !== null && p.heures !== undefined) ? p.heures : heuresEntre(p.heureDebut, p.heureFin, p.pauseMinutes);
    return {
      'Société': societeDe(p.chauffeurNom||'') || 'MOBILEA',
      'Chauffeur': p.chauffeurNom || '',
      'Date': p.date || '',
      'Début': p.heureDebut || '',
      'Fin': p.heureFin || '',
      'Pause (min)': p.pauseMinutes || 0,
      'Heures travaillées': h ? Number(h.toFixed(2)) : 0,
      'Véhicule': p.vehiculeLabel || '',
      'Note': p.note || ''
    };
  });
  const totalHeures = data.reduce((s,r) => s + (r['Heures travaillées']||0), 0);
  data.push({});
  data.push({ 'Chauffeur':'TOTAL', 'Heures travaillées': Number(totalHeures.toFixed(2)) });
  const ws = window.XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [{wch:20},{wch:22},{wch:12},{wch:8},{wch:8},{wch:11},{wch:16},{wch:20},{wch:24}];
  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, ws, 'Pointage ' + mois);
  const nomFichier = 'Pointage_MOBILEA_' + mois + (filtreSoc ? '_' + filtreSoc.replace(/[^a-z0-9]/gi,'') : '') + '.xlsx';
  window.XLSX.writeFile(wb, nomFichier);
  showToast('✅ Export Excel généré (' + lignes.length + ' lignes)');
};
// Alimente par les pointages journaliers saisis dans "Pointage & Véhicules".
window.histoVehicule = async function(vehId) {
  const v = D.vehicules.find(x => x._id === vehId);
  if(!v) return;
  const label = ((v.marque||'') + ' ' + (v.modele||'') + (v.immat?' ('+v.immat+')':'')).trim();

  let pointages = [];
  try { pointages = await fbGet('pointages'); } catch(e) { pointages = []; }
  const utilisations = (pointages||[])
    .filter(p => p.vehiculeId === vehId)
    .sort((a,b) => String(b.date||'').localeCompare(String(a.date||'')));

  const parCh = {};
  utilisations.forEach(u => {
    const n = u.chauffeurNom || '—';
    if(!parCh[n]) parCh[n] = 0;
    parCh[n]++;
  });
  const resume = Object.entries(parCh).sort((a,b) => b[1]-a[1]);

  const ov = document.createElement('div');
  ov.id = 'histo-veh-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = `
    <div style="background:#fff;border-radius:16px;max-width:640px;width:100%;max-height:82vh;overflow:auto;color:#111">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:1px solid #e0e3e8;position:sticky;top:0;background:#fff">
        <div>
          <div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800">🚗 ${E(label||'Véhicule')}</div>
          <div style="font-size:11px;color:#5f6368">${utilisations.length} jour(s) d'utilisation enregistré(s)</div>
        </div>
        <button onclick="document.getElementById('histo-veh-ov').remove()" style="background:#f1f3f5;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button>
      </div>
      <div style="padding:16px">
        ${resume.length ? `<div style="background:#f8f9fa;border-radius:12px;padding:12px 14px;margin-bottom:14px">
          <div style="font-size:11px;font-weight:700;color:#5f6368;text-transform:uppercase;margin-bottom:8px">Chauffeurs</div>
          ${resume.map(([n,c]) => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0">
            <span>${E(n)}</span><span style="font-weight:700">${c} jour${c>1?'s':''}</span></div>`).join('')}
        </div>` : ''}
        ${utilisations.length ? `<table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead><tr style="background:#1a1a1a;color:#fff">
            <th style="padding:7px;text-align:left">Date</th>
            <th style="padding:7px;text-align:left">Chauffeur</th>
            <th style="padding:7px;text-align:left">Horaires</th>
            <th style="padding:7px;text-align:right">Heures</th>
          </tr></thead>
          <tbody>${utilisations.map((u,i) => {
            const d = new Date((u.date||'') + 'T12:00:00');
            const dl = isNaN(d.getTime()) ? (u.date||'—') : d.toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'short'});
            const h = (u.heures!==null&&u.heures!==undefined) ? u.heures : heuresEntre(u.heureDebut,u.heureFin);
            return `<tr style="border-bottom:1px solid #eee;background:${i%2?'#faf9f7':'#fff'}">
              <td style="padding:6px">${E(dl)}</td>
              <td style="padding:6px">${E(u.chauffeurNom||'—')}</td>
              <td style="padding:6px;color:#5f6368">${E((u.heureDebut||'—')+' → '+(u.heureFin||'—'))}</td>
              <td style="padding:6px;text-align:right;font-weight:600">${formatHeures(h)}</td>
            </tr>`;
          }).join('')}</tbody>
        </table>` : '<div style="text-align:center;padding:24px;color:#5f6368;font-size:13px">Aucune utilisation enregistrée.<br><span style="font-size:11px">Les affectations se saisissent dans « Pointage &amp; Véhicules ».</span></div>'}
      </div>
    </div>`;
  ov.onclick = (e) => { if(e.target === ov) ov.remove(); };
  document.body.appendChild(ov);
};

// ═══════════════════════════════════════════════════════════════════════════
//  📄 RAPPORT ANNUEL ENVIRONNEMENTAL (clients corporate : Deloitte…)
//  Pour une année et un client (ou tous) : kilométrage client à bord par
//  motorisation, puis impact carbone par motorisation. Imprimable en PDF et
//  exportable en Excel.
// ═══════════════════════════════════════════════════════════════════════════
const CO2_ORDRE_MOTO = ['electrique', 'hybride_rech', 'hybride', 'diesel', 'essence', ''];
function co2NomMotoRapport(m) { return m ? co2MotoNom(m) : '❔ Non renseignée'; }
async function co2AttendreArchive() {
  try { ensureArchiveLoaded(); } catch (e) {}
  for (let i = 0; i < 60 && window._archiveCache === null; i++) await new Promise(function(r){ setTimeout(r, 250); });
}
function co2RapportCourses() {
  const an = (document.getElementById('co2a-an') || {}).value || String(new Date().getFullYear());
  const cli = (document.getElementById('co2a-cli') || {}).value || '';
  return co2SourceCourses().filter(function(c){
    return CO2_FINIS.indexOf(c.statut) >= 0 && c.type !== 'mad' && String(c.datetime || '').slice(0, 4) === an
      && (!cli || (c.client || '').trim().toUpperCase() === cli.toUpperCase());
  });
}
function co2RapportCalcul(L) {
  const par = {}; let sansKm = 0;
  L.forEach(function(c){
    const r = co2Course(c);
    if (!r) return;
    if (r.km == null) { sansKm++; return; }
    const m = (r.v && r.v.motorisation) || '';
    const a = par[m] = par[m] || { moto: m, n: 0, km: 0, kgKm: 0, kg: 0 };
    a.n++; a.km += r.km;
    if (r.kg != null) { a.kg += r.kg; a.kgKm += r.km; }
  });
  const lignes = CO2_ORDRE_MOTO.filter(function(m){ return par[m]; }).map(function(m){ return par[m]; });
  const tot = lignes.reduce(function(t, a){ t.n += a.n; t.km += a.km; t.kg += a.kg; t.kgKm += a.kgKm; return t; }, { n: 0, km: 0, kg: 0, kgKm: 0 });
  return { lignes: lignes, tot: tot, sansKm: sansKm, total: L.length };
}
window.co2RapportAnnuel = async function() {
  if (!SESSION || ['admin', 'dispatch'].indexOf(SESSION.role) < 0) { showToast('Accès réservé au dispatch', true); return; }
  const old = document.getElementById('co2a-ov'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'co2a-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:320;display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = '<div style="background:var(--card);border:1px solid var(--border2);border-radius:14px;width:860px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden">'
    + '<div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">'
    +   '<div style="font-size:16px;font-weight:800">📄 Rapport annuel environnemental</div>'
    +   '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
    +     '<select id="co2a-an" onchange="co2RapportDessiner(true)" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px 8px;color:var(--white)"></select>'
    +     '<select id="co2a-cli" onchange="co2RapportDessiner(true)" style="background:var(--dark);border:1px solid var(--border2);border-radius:8px;padding:6px 8px;color:var(--white);max-width:220px"><option value="">Tous les clients</option></select>'
    +     '<button class="btn btn-s btn-sm" onclick="co2RapportImprimer()"><i class="fas fa-file-pdf" style="color:#dc2626"></i> PDF</button>'
    +     '<button class="btn btn-s btn-sm" onclick="co2RapportExcel()"><i class="fas fa-file-excel" style="color:#16a34a"></i> Excel</button>'
    +     '<button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'co2a-ov\').remove()" aria-label="Fermer"><i class="fas fa-times"></i></button>'
    +   '</div></div>'
    + '<div id="co2a-corps" style="padding:16px 18px;overflow:auto">Chargement de l\'historique…</div></div>';
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  await co2AttendreArchive();
  const toutes = co2SourceCourses().filter(function(c){ return CO2_FINIS.indexOf(c.statut) >= 0; });
  const ans = Array.from(new Set(toutes.map(function(c){ return String(c.datetime || '').slice(0, 4); }).filter(function(a){ return /^\d{4}$/.test(a); }))).sort().reverse();
  const anCour = String(new Date().getFullYear());
  if (ans.indexOf(anCour) < 0) ans.unshift(anCour);
  const sa = document.getElementById('co2a-an'); if (!sa) return;
  sa.innerHTML = ans.map(function(a){ return '<option value="' + a + '">' + a + '</option>'; }).join('');
  const vusCli = {};
  toutes.forEach(function(c){ const n = (c.client || '').trim(); if (n && !vusCli[n.toUpperCase()]) vusCli[n.toUpperCase()] = n; });
  const clis = Object.keys(vusCli).map(function(k){ return vusCli[k]; }).sort(function(a, b){ return a.localeCompare(b, 'fr'); });
  document.getElementById('co2a-cli').innerHTML = '<option value="">Tous les clients</option>' + clis.map(function(c){ return '<option value="' + E(c) + '">' + E(c) + '</option>'; }).join('');
  co2RapportDessiner(true);
};
window.co2RapportDessiner = async function(completer) {
  const box = document.getElementById('co2a-corps'); if (!box) return;
  const L = co2RapportCourses();
  const R = co2RapportCalcul(L);
  const an = (document.getElementById('co2a-an') || {}).value, cli = (document.getElementById('co2a-cli') || {}).value;
  const th = 'text-align:left;padding:8px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border)';
  const td = 'padding:8px;font-size:13px;border-bottom:1px solid var(--border);white-space:nowrap';
  const kmF = function(x){ return Math.round(x).toLocaleString('fr-FR') + ' km'; };
  const pct = function(x){ return R.tot.km ? String(Math.round(x / R.tot.km * 1000) / 10).replace('.', ',') + '\u00a0%' : '—'; };
  let h = '<div style="font-size:13px;color:var(--muted);margin-bottom:10px">' + E(cli || 'Tous les clients') + ' · année ' + E(an) + ' · km comptés client à bord uniquement</div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:6px">'
    + [['Transferts', String(R.total)], ['Km client à bord', kmF(R.tot.km)], ['CO₂e total', co2Fmt(R.tot.kg)], ['Moyenne', R.tot.kgKm ? Math.round(R.tot.kg / R.tot.kgKm * 1000) + ' g CO₂e/km' : '—']]
      .map(function(x){ return '<div style="background:var(--dark);border:1px solid var(--border);border-radius:10px;padding:10px"><div style="font-size:11px;color:var(--muted)">' + x[0] + '</div><div style="font-size:18px;font-weight:800;margin-top:2px">' + x[1] + '</div></div>'; }).join('')
    + '</div>';
  if (!R.lignes.length) h += '<div style="padding:20px;text-align:center;color:var(--muted)">Aucun transfert terminé avec des kilomètres sur cette période.</div>';
  else {
    h += '<div style="font-size:14px;font-weight:800;margin:16px 0 6px">Kilométrage par motorisation</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Motorisation</th><th style="' + th + ';text-align:right">Kilomètres</th><th style="' + th + ';text-align:right">Part</th><th style="' + th + ';text-align:right">Transferts</th></tr></thead><tbody>'
      + R.lignes.map(function(a){ return '<tr><td style="' + td + '">' + co2NomMotoRapport(a.moto) + '</td><td style="' + td + ';text-align:right;font-weight:700">' + kmF(a.km) + '</td><td style="' + td + ';text-align:right">' + pct(a.km) + '</td><td style="' + td + ';text-align:right">' + a.n + '</td></tr>'; }).join('')
      + '<tr><td style="' + td + ';font-weight:800">Total</td><td style="' + td + ';text-align:right;font-weight:800">' + kmF(R.tot.km) + '</td><td style="' + td + ';text-align:right">100 %</td><td style="' + td + ';text-align:right">' + R.tot.n + '</td></tr></tbody></table></div>';
    h += '<div style="font-size:14px;font-weight:800;margin:18px 0 6px">Impact carbone</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="' + th + '">Motorisation</th><th style="' + th + ';text-align:right">Km</th><th style="' + th + ';text-align:right">CO₂e</th><th style="' + th + ';text-align:right">g CO₂e/km</th></tr></thead><tbody>'
      + R.lignes.map(function(a){ return '<tr><td style="' + td + '">' + co2NomMotoRapport(a.moto) + '</td><td style="' + td + ';text-align:right">' + Math.round(a.km).toLocaleString('fr-FR') + '</td><td style="' + td + ';text-align:right;font-weight:700;color:#16a34a">' + (a.kgKm ? co2Fmt(a.kg) : '—') + '</td><td style="' + td + ';text-align:right">' + (a.kgKm ? Math.round(a.kg / a.kgKm * 1000) : '—') + '</td></tr>'; }).join('')
      + '<tr><td style="' + td + ';font-weight:800">Total</td><td style="' + td + ';text-align:right;font-weight:800">' + Math.round(R.tot.km).toLocaleString('fr-FR') + '</td><td style="' + td + ';text-align:right;font-weight:800;color:#16a34a">' + co2Fmt(R.tot.kg) + '</td><td style="' + td + ';text-align:right">' + (R.tot.kgKm ? Math.round(R.tot.kg / R.tot.kgKm * 1000) : '—') + '</td></tr></tbody></table></div>';
  }
  const nonRens = R.lignes.find(function(a){ return !a.moto; });
  if (nonRens || R.sansKm || R.tot.km - R.tot.kgKm > 0.5) h += '<div style="margin-top:12px;font-size:12px;color:#b45309;line-height:1.5">'
    + (nonRens ? '❔ « Non renseignée » : ' + kmF(nonRens.km) + ' sur des véhicules sans motorisation dans Gestion des véhicules (ou véhicule non reconnu). Complétez les fiches véhicules pour les intégrer.<br>' : '')
    + ((R.tot.km - R.tot.kgKm - (nonRens ? nonRens.km : 0)) > 0.5 ? kmF(R.tot.km - R.tot.kgKm - (nonRens ? nonRens.km : 0)) + ' sur des véhicules sans consommation renseignée : CO₂ non calculé pour ces km.<br>' : '')
    + (R.sansKm ? R.sansKm + ' transfert(s) sans kilomètres connus.' : '') + '</div>';
  h += '<div style="margin-top:10px;font-size:11px;color:var(--muted);line-height:1.5">Méthode : km parcourus client à bord (GPS du chauffeur ; à défaut distance estimée départ → arrivée) × consommation du véhicule × facteurs d\'émission ADEME (gazole 3,10 kg CO₂e/L, essence 2,70 kg CO₂e/L, électricité 0,052 kg CO₂e/kWh, combustion + amont).</div>';
  h += '<div id="co2a-etat" style="margin-top:8px;font-size:11px;color:var(--muted)"></div>';
  box.innerHTML = h;
  window._co2Rapport = { an: an, cli: cli, R: R };
  if (completer) {
    const manquants = L.filter(function(c){ return !co2KmCourse(c) && !c._co2Essai; }).length;
    if (manquants) {
      const et = document.getElementById('co2a-etat'); if (et) et.textContent = 'Recherche des kilomètres de ' + manquants + ' transfert(s)…';
      try { const n = await co2CompleterKm(L, 300); if (n && document.getElementById('co2a-corps')) co2RapportDessiner(false); else if (et) et.textContent = ''; } catch (e) {}
    }
  }
};
window.co2RapportExcel = async function() {
  const S = window._co2Rapport; if (!S || !S.R.lignes.length) { showToast('Aucune donnée à exporter', true); return; }
  if (!(await gxXlsx())) return;
  const X = window.XLSX, wb = X.utils.book_new();
  const net = function(m){ return co2NomMotoRapport(m).replace(/^[^A-Za-zÀ-ÿ]+/, ''); };
  const t1 = S.R.lignes.map(function(a){ return { 'Motorisation': net(a.moto), 'Kilomètres': Math.round(a.km), 'Part (%)': S.R.tot.km ? Math.round(a.km / S.R.tot.km * 1000) / 10 : 0, 'Transferts': a.n }; });
  t1.push({ 'Motorisation': 'Total', 'Kilomètres': Math.round(S.R.tot.km), 'Part (%)': 100, 'Transferts': S.R.tot.n });
  const t2 = S.R.lignes.map(function(a){ return { 'Motorisation': net(a.moto), 'Km': Math.round(a.km), 'kg CO₂e': a.kgKm ? Math.round(a.kg * 10) / 10 : '', 'g CO₂e/km': a.kgKm ? Math.round(a.kg / a.kgKm * 1000) : '' }; });
  t2.push({ 'Motorisation': 'Total', 'Km': Math.round(S.R.tot.km), 'kg CO₂e': Math.round(S.R.tot.kg * 10) / 10, 'g CO₂e/km': S.R.tot.kgKm ? Math.round(S.R.tot.kg / S.R.tot.kgKm * 1000) : '' });
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(t1), 'Km par motorisation');
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(t2), 'Impact carbone');
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([
    ['Rapport annuel environnemental — MOBILEA'], ['Client', S.cli || 'Tous les clients'], ['Année', S.an], [],
    ['Méthode', 'Km parcourus client à bord (GPS du chauffeur ; à défaut distance estimée départ → arrivée) × consommation du véhicule × facteurs ADEME'],
    ['Facteurs', 'Gazole 3,10 kg CO₂e/L · essence 2,70 kg CO₂e/L · électricité 0,052 kg CO₂e/kWh (combustion + amont)']
  ]), 'Méthode');
  await gxEnregistrer(wb, 'Rapport_environnemental_' + (S.cli ? S.cli.replace(/[^a-z0-9]+/gi, '_') + '_' : '') + S.an + '.xlsx');
};
window.co2RapportImprimer = function() {
  const S = window._co2Rapport; if (!S || !S.R.lignes.length) { showToast('Aucune donnée à imprimer', true); return; }
  const R = S.R;
  const ligne1 = R.lignes.map(function(a){ return '<tr><td>' + co2NomMotoRapport(a.moto) + '</td><td class="r">' + Math.round(a.km).toLocaleString('fr-FR') + ' km</td><td class="r">' + (R.tot.km ? (Math.round(a.km / R.tot.km * 1000) / 10).toString().replace('.', ',') : 0) + ' %</td></tr>'; }).join('');
  const ligne2 = R.lignes.map(function(a){ return '<tr><td>' + co2NomMotoRapport(a.moto) + '</td><td class="r">' + Math.round(a.km).toLocaleString('fr-FR') + '</td><td class="r"><b>' + (a.kgKm ? co2Fmt(a.kg) : '—') + '</b></td><td class="r">' + (a.kgKm ? Math.round(a.kg / a.kgKm * 1000) : '—') + '</td></tr>'; }).join('');
  openPrintableDoc('<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Rapport environnemental ' + E(S.an) + '</title><style>'
    + 'body{font-family:Helvetica,Arial,sans-serif;color:#111;padding:36px;max-width:780px;margin:auto;font-size:13px;line-height:1.5}'
    + '.h{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #16a34a;padding-bottom:14px;margin-bottom:20px}'
    + '.co{font-size:24px;font-weight:900;color:#c9a84c;letter-spacing:2px}.t{font-size:20px;font-weight:800;text-align:right}.s{color:#555;font-size:12px}'
    + '.k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}.k div{background:#f0fdf4;border-radius:8px;padding:10px}.k b{display:block;font-size:17px;margin-top:2px}'
    + 'h2{font-size:15px;margin:22px 0 8px}table{width:100%;border-collapse:collapse}th{background:#14532d;color:#fff;text-align:left;padding:8px 10px;font-size:11px}td{padding:8px 10px;border-bottom:1px solid #e5e7eb}.r{text-align:right}'
    + 'tfoot td{font-weight:800;border-top:2px solid #14532d}.m{margin-top:24px;font-size:10.5px;color:#555;background:#f8fafc;border-radius:6px;padding:10px 12px}@media print{body{padding:14mm}}</style></head><body>'
    + '<div class="h"><div><div class="co">MOBILEA</div><div class="s">MOBILEA SARL — SIREN 514 879 030<br>Bailly-Romainvilliers 77700</div></div>'
    + '<div><div class="t">Rapport annuel environnemental</div><div class="s" style="text-align:right">' + E(S.cli || 'Tous les clients') + ' · Année ' + E(S.an) + '<br>Édité le ' + new Date().toLocaleDateString('fr-FR') + '</div></div></div>'
    + '<div class="k"><div>Transferts<b>' + R.total + '</b></div><div>Km client à bord<b>' + Math.round(R.tot.km).toLocaleString('fr-FR') + '</b></div><div>CO₂e total<b>' + co2Fmt(R.tot.kg) + '</b></div><div>Moyenne<b>' + (R.tot.kgKm ? Math.round(R.tot.kg / R.tot.kgKm * 1000) + ' g/km' : '—') + '</b></div></div>'
    + '<h2>Kilométrage par motorisation</h2><table><thead><tr><th>Motorisation</th><th class="r">Kilomètres</th><th class="r">Part</th></tr></thead><tbody>' + ligne1 + '</tbody><tfoot><tr><td>Total</td><td class="r">' + Math.round(R.tot.km).toLocaleString('fr-FR') + ' km</td><td class="r">100 %</td></tr></tfoot></table>'
    + '<h2>Impact carbone</h2><table><thead><tr><th>Motorisation</th><th class="r">Km</th><th class="r">CO₂e</th><th class="r">g CO₂e/km</th></tr></thead><tbody>' + ligne2 + '</tbody><tfoot><tr><td>Total</td><td class="r">' + Math.round(R.tot.km).toLocaleString('fr-FR') + '</td><td class="r">' + co2Fmt(R.tot.kg) + '</td><td class="r">' + (R.tot.kgKm ? Math.round(R.tot.kg / R.tot.kgKm * 1000) : '—') + '</td></tr></tfoot></table>'
    + '<div class="m"><b>Méthode.</b> Seuls les kilomètres parcourus avec le client à bord sont comptés (GPS du chauffeur entre la prise en charge et la dépose ; à défaut, distance estimée départ → arrivée). CO₂e = km × consommation réelle du véhicule × facteur d\'émission ADEME (Base Empreinte, combustion + amont) : gazole 3,10 kg CO₂e/L, essence 2,70 kg CO₂e/L, électricité France 0,052 kg CO₂e/kWh.'
    + (R.sansKm ? ' ' + R.sansKm + ' transfert(s) sans kilomètres connus ne sont pas inclus.' : '') + '</div>'
    + '</body></html>');
};

// Récap du mois en cours pour la carte d'un véhicule.
function co2ResumeVehicule(v) {
  const m = new Date().toISOString().slice(0, 7);
  const L = (D.courses || []).filter(function(c){ return CO2_FINIS.indexOf(c.statut) >= 0 && String(c.datetime || '').slice(0, 7) === m && co2VehiculeCourse(c) === v; });
  let km = 0, kg = 0, n = 0;
  L.forEach(function(c){ const r = co2Course(c); if (r && r.kg != null) { km += r.km; kg += r.kg; n++; } });
  return { n: L.length, ok: n, km: km, kg: kg };
}
window.co2ResumeVehicule = co2ResumeVehicule;

function renderVehicules() {
  const g=document.getElementById('cg-vh');if(!g)return;
  // Barre « Bilan carbone » au-dessus de la liste (ajoutée une seule fois).
  try {
    if(!document.getElementById('co2-barre') && g.parentNode && ['admin','dispatch'].includes(SESSION.role)) {
      const b=document.createElement('div'); b.id='co2-barre';
      b.style.cssText='display:flex;justify-content:flex-end;margin-bottom:10px';
      b.style.gap='8px'; b.style.flexWrap='wrap';
      b.innerHTML='<button class="btn btn-s btn-sm" onclick="co2BilanOuvrir()" style="border-color:rgba(34,197,94,0.5)">🌱 Bilan carbone des transferts</button>'
        +'<button class="btn btn-s btn-sm" onclick="co2RapportAnnuel()" style="border-color:rgba(34,197,94,0.5)">📄 Rapport annuel environnemental</button>';
      g.parentNode.insertBefore(b,g);
    }
  } catch(e){}
  if(!vehActifs().length){g.innerHTML=`<div class="t-empty" style="grid-column:1/-1"><i class="fas fa-car"></i><p>Aucun véhicule</p></div>`;return;}
  g.innerHTML=vehActifs().map(v=>{
    const age = v.annee ? new Date().getFullYear() - parseInt(v.annee) : null;
    const isOld = age !== null && age > 6;
    return `
    <div class="ic" style="${isOld?'border-color:var(--orange)':''}">
      <div class="ic-h">
        <div style="width:38px;height:38px;border-radius:var(--r-xs);background:var(--blue-dim);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">🚗</div>
        <div><div class="ic-t">${E(v.marque||'—')} ${E(v.modele||'')}</div><div class="ic-s">${E(v.immat||'—')}</div></div>
        ${sBdg(v.statut||'actif')}
      </div>
      ${isOld?`<div style="background:var(--orange-dim);border:1px solid rgba(240,147,74,0.4);border-radius:var(--r-xs);padding:7px 10px;font-size:11px;color:var(--orange);margin-bottom:10px;display:flex;align-items:center;gap:6px"><i class="fas fa-exclamation-triangle"></i> Véhicule de <strong>${age} ans</strong> — vérifier la conformité VTC</div>`:''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
        <div style="background:var(--dark);border-radius:var(--r-xs);padding:8px;border:1px solid var(--border);text-align:center"><div class="fw7 ff-syne" style="font-size:14px;color:${isOld?'var(--orange)':'var(--gold)'}">${v.annee||'—'}</div><div style="font-size:9px;color:var(--muted)">Année ${age?'('+age+' ans)':''}</div></div>
        <div style="background:var(--dark);border-radius:var(--r-xs);padding:8px;border:1px solid var(--border);text-align:center"><div class="text-gold fw7 ff-syne" style="font-size:14px">${v.km?parseInt(v.km).toLocaleString('fr-FR'):'-'}</div><div style="font-size:9px;color:var(--muted)">Km</div></div>
      </div>
      <div style="font-size:11px;color:var(--muted2);margin-bottom:10px">👤 ${E(v.chauffeur||'Non assigné')}</div>
      ${(()=>{ const r=co2ResumeVehicule(v); const mo=co2MotoNom(v.motorisation); const conso=[v.consoL?String(v.consoL).replace('.',',')+' L/100':'', v.consoKwh?String(v.consoKwh).replace('.',',')+' kWh/100':''].filter(Boolean).join(' + ');
        return `<div style="font-size:11px;margin-bottom:10px;padding:7px 9px;border-radius:var(--r-xs);background:rgba(34,197,94,0.07);border:1px solid rgba(34,197,94,0.25)">
          <div>${mo?E(mo):'<span style="color:var(--orange)">Motorisation à renseigner</span>'}${conso?' · '+E(conso):''}</div>
          <div style="margin-top:3px;color:var(--muted2)">🌱 Ce mois : ${Math.round(r.km).toLocaleString('fr-FR')} km à bord · <b style="color:#16a34a">${co2Fmt(r.kg)}</b> CO₂e${r.n?` · ${r.n} transfert${r.n>1?'s':''}${r.n>r.ok?` (${r.n-r.ok} sans données)`:''}`:''}</div>
        </div>`; })()}
      <div class="ic-foot">
        <span class="bdg bdg-muted">${{eco:'🚙 Éco',van:'🚐 Van',sprinter:'🚌 Sprinter',bus:'🚍 Bus',limousine:'🥂 Limousine'}[v.type]||'🚗 Berline'}</span>
        <button class="btn btn-ghost btn-xs" onclick="histoVehicule('${v._id}')" title="Qui a utilisé ce véhicule" aria-label="Qui a utilisé ce véhicule"><i class="fas fa-history" aria-hidden="true"></i></button>
        <button class="btn btn-ghost btn-xs" onclick="co2BilanOuvrir('${v._id}')" title="Bilan carbone sur 12 mois" aria-label="Bilan carbone">🌱</button>
        <button class="btn btn-s btn-xs" onclick="openVehiculeModal('${v._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>
        <button class="btn btn-d btn-xs" onclick="delVehicule('${v._id}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button>
      </div>
    </div>`;
  }).join('');
}

window.openVehiculeModal = function(id) {
  document.getElementById('vh-edit-id').value = '';
  ['vh-marque','vh-modele','vh-immat','vh-annee','vh-km'].forEach(f=>{const el=document.getElementById(f);if(el)el.value='';});
  const chSearch = document.getElementById('vh-ch-search'); if(chSearch) chSearch.value='';
  fillVehSocieteSelect();
  if(id){
    const v=D.vehicules.find(x=>x._id===id);if(!v)return;
    document.getElementById('vh-edit-id').value=id;
    document.getElementById('vh-marque').value=v.marque||'';document.getElementById('vh-modele').value=v.modele||'';
    document.getElementById('vh-immat').value=v.immat||'';document.getElementById('vh-annee').value=v.annee||'';
    document.getElementById('vh-km').value=v.km||'';document.getElementById('vh-type').value=v.type||'berline';
    // Société d'abord (elle filtre les chauffeurs), puis on remplit le select
    // chauffeur filtré, puis on sélectionne le chauffeur enregistré.
    const vsoc=document.getElementById('vh-societe'); if(vsoc) vsoc.value=v.societe||'';
    fillVehChauffeurSelect();
    document.getElementById('vh-ch').value=v.chauffeur||'';
    document.getElementById('mo-vh-title').textContent='Modifier véhicule';
    document.getElementById('vh-save-lbl').textContent='Enregistrer';
  } else {
    fillVehChauffeurSelect();
    document.getElementById('mo-vh-title').textContent='Ajouter véhicule';
    document.getElementById('vh-save-lbl').textContent='Ajouter';
  }
  co2InjecterModalAdmin(id);
  openMo('vehicule');
};
window.openVehiculeModal=window.openVehiculeModal;

window.saveVehicule = async function() {
  if(SESSION.role!=='admin'&&SESSION.role!=='dispatch'){showToast('Accès non autorisé',true);return;}
  const marque = document.getElementById('vh-marque').value.trim();
  if(!marque){showToast('Marque obligatoire',true);return;}
  const editId = document.getElementById('vh-edit-id').value;
  const data = {marque,modele:sanitize(document.getElementById('vh-modele').value,50),immat:sanitize(document.getElementById('vh-immat').value,20),annee:document.getElementById('vh-annee').value,type:document.getElementById('vh-type').value,km:document.getElementById('vh-km').value,chauffeur:document.getElementById('vh-ch').value,societe:document.getElementById('vh-societe')?.value||'',updatedAt:new Date().toISOString()};
  Object.assign(data, co2LireChamps('vh'));
  closeMo('vehicule');
  if(editId){await fbUpdate('vehicules',editId,data);showToast('Véhicule mis à jour ✓');}
  else{data.statut='actif';data.createdAt=new Date().toISOString();await fbPush('vehicules',data);showToast('Véhicule ajouté ✓');}
  await loadAll();
};

async function delVehicule(id) {
  showConfirm('Supprimer ?','',async()=>{await fbDelete('vehicules',id);await loadAll();showToast('Véhicule supprimé');});
}

// ── CLIENTS ──
function renderClients() {
  const q=(document.getElementById('cl-q')?.value||'').toLowerCase();
  let list=D.clients.filter(c=>!q||(c.nom||'').toLowerCase().includes(q)||(c.tel||'').includes(q)||(c.siret||'').includes(q));
  const tb=document.getElementById('tb-cl');if(!tb)return;
  if(!list.length){tb.innerHTML=`<tr><td colspan="8" class="t-empty"><i class="fas fa-building"></i><p>Aucun client</p></td></tr>`;return;}
  tb.innerHTML=list.map(c=>{
    const courses=D.courses.filter(x=>x.client===c.nom).length;
    const ca=D.courses.filter(x=>x.client===c.nom&&x.statut==='terminee').reduce((s,x)=>s+(parseFloat(x.prix)||0),0);
    const av=(c.commercial||c.nom||'?').slice(0,2).toUpperCase();
    return`<tr>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--purple));display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;font-family:'Inter',sans-serif;color:#fff;flex-shrink:0">${av}</div>
          <div>
            <div style="font-weight:700;font-size:13px">${E(c.nom)}</div>
            ${c.commercial?`<div style="font-size:10px;color:var(--muted)">${E(c.commercial)}</div>`:''}
            ${c.ref?`<div style="font-size:10px;color:var(--gold)">${E(c.ref)}</div>`:''}
          </div>
        </div>
      </td>
      <td>
        <div style="font-size:11px">${E(c.contact||'—')}</div>
        ${c.poste?`<div style="font-size:10px;color:var(--muted)">${E(c.poste)}</div>`:''}
      </td>
      <td style="font-size:11px">${E(c.tel||'—')}</td>
      <td style="font-size:11px">
        ${c.email?`<div>${E(c.email)}</div>`:''}
        ${c.emailFac?`<div style="color:var(--muted)">${E(c.emailFac)}</div>`:''}
      </td>
      <td>
        ${c.siret?`<div style="font-size:10px;color:var(--muted2)">SIRET: ${E(c.siret)}</div>`:''}
        ${c.tva?`<div style="font-size:10px;color:var(--muted2)">TVA: ${E(c.tva)}</div>`:''}
        ${c.ville?`<div style="font-size:10px;color:var(--muted2)">📍 ${E(c.cp||'')} ${E(c.ville)}</div>`:''}
      </td>
      <td>
        ${sBdg(c.type||'corporate')}
        ${c.modeFac?`<div style="font-size:10px;color:var(--muted);margin-top:3px">${{mensuel:'📅 Mensuel',hebdo:'📅 Hebdo',course:'🚗 Par course',prepaye:'💳 Prépayé'}[c.modeFac]||c.modeFac}</div>`:''}
        ${c.commission?`<div style="font-size:10px;color:var(--gold)">Commission: ${c.commission}%</div>`:''}
        ${c.delai?`<div style="font-size:10px;color:var(--muted)">Délai: ${c.delai}j</div>`:''}
      </td>
      <td><span class="bdg bdg-blue">${courses} course${courses!==1?'s':''}</span><br><span class="text-gold fw7" style="font-size:12px">${ca.toFixed(0)}€</span></td>
      <td>
        <div style="display:flex;gap:5px">
          <button class="btn btn-s btn-xs" onclick="openClientModal('${c._id}')"><i class="fas fa-edit"></i> Modifier</button>
          <button class="btn btn-d btn-xs" onclick="delClient('${c._id}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

window.openClientModal = function(id) {
  const fields = ['cl-nom','cl-commercial','cl-siret','cl-tva','cl-adresse','cl-cp','cl-ville','cl-pays','cl-contact','cl-poste','cl-tel','cl-email','cl-email-fac','cl-ref','cl-notes','cl-commission','cl-sms-template'];
  fields.forEach(f=>{const el=document.getElementById(f);if(el)el.value='';});
  const pays = document.getElementById('cl-pays');if(pays)pays.value='France';
  document.getElementById('cl-edit-id').value = '';
  document.getElementById('mo-client-title').textContent = 'Ajouter client';
  _clAdresses = [];
  if(typeof clRenderAdresses==='function') clRenderAdresses();

  if(id) {
    const c = D.clients.find(x=>x._id===id);
    if(!c) return;
    document.getElementById('cl-edit-id').value = id;
    document.getElementById('mo-client-title').textContent = 'Modifier client';
    document.getElementById('cl-nom').value = c.nom||'';
    document.getElementById('cl-commercial').value = c.commercial||'';
    document.getElementById('cl-siret').value = c.siret||'';
    document.getElementById('cl-tva').value = c.tva||'';
    document.getElementById('cl-adresse').value = c.adresse||'';
    _clAdresses = Array.isArray(c.adressesFrequentes) ? c.adressesFrequentes.slice() : [];
    clRenderAdresses();
    document.getElementById('cl-cp').value = c.cp||'';
    document.getElementById('cl-ville').value = c.ville||'';
    document.getElementById('cl-pays').value = c.pays||'France';
    document.getElementById('cl-contact').value = c.contact||'';
    document.getElementById('cl-poste').value = c.poste||'';
    document.getElementById('cl-tel').value = c.tel||'';
    document.getElementById('cl-email').value = c.email||'';
    document.getElementById('cl-email-fac').value = c.emailFac||'';
    document.getElementById('cl-type').value = c.type||'corporate';
    document.getElementById('cl-mode-fac').value = c.modeFac||'mensuel';
    document.getElementById('cl-delai').value = c.delai||'30';
    document.getElementById('cl-commission').value = c.commission||'';
    document.getElementById('cl-ref').value = c.ref||'';
    document.getElementById('cl-notes').value = c.notes||'';
    document.getElementById('cl-sms-template').value = c.smsTemplate||'';
  }
  try { clAlerteUI(id ? D.clients.find(x=>x._id===id) : null); } catch(e){}
  openMo('client');
};

// Gestion des adresses fréquentes d'un client (plusieurs lieux de départ nommés)
let _clAdresses = [];
window.clRenderAdresses = function() {
  const list = document.getElementById('cl-adresses-list');
  if(!list) return;
  if(!_clAdresses.length) { list.innerHTML = '<div style="font-size:12px;color:var(--muted);font-style:italic">Aucune adresse supplémentaire</div>'; return; }
  list.innerHTML = _clAdresses.map((a,i) =>
    '<div style="display:flex;align-items:center;gap:8px;background:var(--dark);border:1px solid var(--border2);border-radius:var(--r-sm);padding:8px 10px">'
    + '<span style="font-size:12px;font-weight:700;color:var(--gold);white-space:nowrap">'+E(a.nom)+'</span>'
    + '<span style="font-size:12px;color:var(--muted);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(a.adresse)+'</span>'
    + '<button type="button" onclick="clSupprimerAdresse('+i+')" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:14px">✕</button>'
    + '</div>'
  ).join('');
};
window.clAjouterAdresse = function() {
  const nom = (document.getElementById('cl-adr-nom')?.value||'').trim();
  const adresse = (document.getElementById('cl-adr-full')?.value||'').trim();
  if(!nom || !adresse) { showToast('Nom et adresse requis', true); return; }
  _clAdresses.push({ nom, adresse });
  document.getElementById('cl-adr-nom').value = '';
  document.getElementById('cl-adr-full').value = '';
  clRenderAdresses();
};
window.clSupprimerAdresse = function(i) {
  _clAdresses.splice(i, 1);
  clRenderAdresses();
};

window.saveClient = async function() {  if(SESSION.role!=='admin'&&SESSION.role!=='dispatch'){showToast('Accès non autorisé',true);return;}
  const nom = document.getElementById('cl-nom').value.trim();
  if(!nom){showToast('Raison sociale obligatoire',true);return;}
  const editId = document.getElementById('cl-edit-id').value;
  // ★ Détecter si c'est un RENOMMAGE pour propager partout
  let ancienNom = null;
  if(editId) {
    const avant = (D.clients||[]).find(x => x._id === editId);
    if(avant && avant.nom && avant.nom !== nom) ancienNom = avant.nom;
  }
  const data = {
    nom,
    commercial: document.getElementById('cl-commercial').value,
    siret: document.getElementById('cl-siret').value,
    tva: document.getElementById('cl-tva').value,
    adresse: document.getElementById('cl-adresse').value,
    adressesFrequentes: _clAdresses.slice(),
    cp: document.getElementById('cl-cp').value,
    ville: document.getElementById('cl-ville').value,
    pays: document.getElementById('cl-pays').value||'France',
    contact: document.getElementById('cl-contact').value,
    poste: document.getElementById('cl-poste').value,
    tel: document.getElementById('cl-tel').value,
    email: document.getElementById('cl-email').value,
    emailFac: document.getElementById('cl-email-fac').value,
    type: document.getElementById('cl-type').value,
    modeFac: document.getElementById('cl-mode-fac').value,
    delai: document.getElementById('cl-delai').value,
    commission: document.getElementById('cl-commission').value,
    ref: document.getElementById('cl-ref').value,
    notes: document.getElementById('cl-notes').value,
    smsTemplate: document.getElementById('cl-sms-template').value,
    updatedAt: new Date().toISOString()
  };
  try { Object.assign(data, clAlerteLire()); } catch(e){}
  closeMo('client');
  try { clAlerteEnregistrer(nom, data, ancienNom); } catch(e){}
  if(editId) {
    await fbUpdate('clients', editId, data);
    // ★ RENOMMAGE : propager partout (courses, couleurs, grille tarifaire, comptes)
    if(ancienNom) {
      const r = await propagerRenommageClient(ancienNom, nom) || {};
      const parts = [];
      if(r.courses) parts.push(r.courses+' course(s)');
      if(r.colors) parts.push('couleurs');
      if(r.grids) parts.push('prix');
      if(r.accounts) parts.push(r.accounts+' compte(s)');
      const detail = parts.length ? ' — '+parts.join(', ') : '';
      showToast('Client renommé "'+ancienNom+'" → "'+nom+'"'+detail+' ✓');
    } else {
      showToast('Client mis à jour ✓');
    }
  } else {
    data.createdAt = new Date().toISOString();
    await fbPush('clients', data);
    // ★ AUTO-CRÉATION DE L'ENTRÉE COULEUR pour ce nouveau client — pour qu'il
    // apparaisse immédiatement dans "Couleurs par client" sans action manuelle.
    try {
      const upper = nom.toUpperCase();
      const dejaExistant = CUSTOM_CLIENT_COLORS[upper] || CLIENT_PALETTE[upper];
      if (!dejaExistant) {
        const info = getClientInfo(nom); // couleur par défaut cohérente
        CUSTOM_CLIENT_COLORS[upper] = { arr: info.arr, dep: info.dep, label: nom };
        await fbUpdate('settings', 'clientColors', { data: CUSTOM_CLIENT_COLORS });
      }
    } catch(e) { console.warn('[saveClient] auto color add:', e); }
    showToast('Client ajouté ✓ — couleur par défaut assignée');
  }
  await loadAll();
};

// ★ RENOMMAGE EN CASCADE — propage un changement de nom client partout :
//  • /courses : met à jour `client` dans toutes les courses (passées et futures)
//  • /settings/clientColors : renomme la clé des couleurs
//  • /client_grids/<nom> : copie la grille tarifaire vers le nouveau nom + supprime l'ancien
//  • /client_accounts/<id>.societe : met à jour les comptes clients liés à cette société
async function propagerRenommageClient(ancienNom, nouveauNom) {
  const an = String(ancienNom||'').trim();
  const nn = String(nouveauNom||'').trim();
  if(!an || !nn || an === nn) return;
  const anUpper = an.toUpperCase();
  const nnUpper = nn.toUpperCase();

  let totalCourses = 0, totalColors = 0, totalGrids = 0, totalAccounts = 0;

  // 1) COURSES — renomme c.client dans toutes les courses (passées + futures)
  try {
    const toutes = (D.courses || []).filter(function(c){
      return c && c.client && String(c.client).trim().toUpperCase() === anUpper;
    });
    for(const c of toutes) {
      try {
        const ok = await fbUpdate('courses', c._id, { client: nn, updatedAt: new Date().toISOString() });
        if(ok !== false) totalCourses++;
      } catch(e){}
    }
  } catch(e) { console.warn('[rename] courses:', e); }

  // 2) COULEURS CLIENT — renomme la clé dans CUSTOM_CLIENT_COLORS + Firebase
  try {
    if(CUSTOM_CLIENT_COLORS && CUSTOM_CLIENT_COLORS[anUpper]) {
      const col = CUSTOM_CLIENT_COLORS[anUpper];
      CUSTOM_CLIENT_COLORS[nnUpper] = Object.assign({}, col, { label: nn });
      delete CUSTOM_CLIENT_COLORS[anUpper];
      await fbUpdate('settings', 'clientColors', { data: CUSTOM_CLIENT_COLORS });
      totalColors = 1;
    }
  } catch(e) { console.warn('[rename] colors:', e); }

  // 3) GRILLE TARIFAIRE — copie /client_grids/<ancienSafeKey> vers /client_grids/<nouveauSafeKey>
  //    puis supprime l'ancien. Les grilles sont stockées à la racine (/client_grids),
  //    PAS sous /settings. On utilise fetch directement car ces nœuds n'ont pas
  //    de shape "liste d'objets" comme les autres (fbGet ne convient pas).
  try {
    const safeAn = an.replace(/[.#$/\[\]]/g, '_');
    const safeNn = nn.replace(/[.#$/\[\]]/g, '_');
    const safeAnUp = anUpper.replace(/[.#$/\[\]]/g, '_');
    const safeNnUp = nnUpper.replace(/[.#$/\[\]]/g, '_');
    const token = await getAuthToken();

    // Essaie d'abord le nom exact, puis la variante UPPERCASE
    for (const [src, dst] of [[safeAn, safeNn], [safeAnUp, safeNnUp]]) {
      if (src === dst) continue;
      try {
        const r = await fetch(`${FB_URL}/client_grids/${src}.json${authParam(token)}`);
        if (!r.ok) continue;
        const data = await r.json();
        if (!data || typeof data !== 'object') continue;
        // Copie vers nouveau nom
        const r2 = await fetch(`${FB_URL}/client_grids/${dst}.json${authParam(token)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!r2.ok) continue;
        // Supprime l'ancien
        await fetch(`${FB_URL}/client_grids/${src}.json${authParam(token)}`, { method: 'DELETE' });
        // Met à jour le cache mémoire
        if (typeof clientGrids !== 'undefined') {
          clientGrids[nn] = data;
          delete clientGrids[an];
          delete clientGrids[anUpper];
        }
        totalGrids++;
      } catch(e) { console.warn('[rename] grid '+src+':', e); }
    }
  } catch(e) { console.warn('[rename] grids:', e); }

  // 4) COMPTES CLIENTS (B2B) — met à jour `societe` dans /client_accounts
  try {
    const accounts = (D.client_accounts || []);
    for(const a of accounts) {
      if(a && a.societe && String(a.societe).trim().toUpperCase() === anUpper) {
        try {
          const ok = await fbUpdate('client_accounts', a._id, { societe: nn, updatedAt: new Date().toISOString() });
          if(ok !== false) totalAccounts++;
        } catch(e){}
      }
    }
  } catch(e) { console.warn('[rename] client_accounts:', e); }

  // 5) INVALIDATION DES CACHES — force un rechargement propre
  try {
    if (typeof fbInvalidate === 'function') {
      fbInvalidate('courses');
      fbInvalidate('client_accounts');
      fbInvalidate('settings');
    }
  } catch(e){}

  // 6) LOG + RAFRAÎCHISSEMENT UI
  try {
    await addLog('🔖 Renommage client "'+an+'" → "'+nn+'" : '
      + totalCourses + ' course(s), '
      + totalColors + ' couleur, '
      + totalGrids + ' grille tarifaire, '
      + totalAccounts + ' compte(s) client');
  } catch(e){}

  // Affichage dans l'UI si l'éditeur de couleurs / grilles est ouvert
  try { if(typeof renderClientColors === 'function') renderClientColors(); } catch(e){}
  try { if(typeof renderClients === 'function') renderClients(); } catch(e){}

  return { courses: totalCourses, colors: totalColors, grids: totalGrids, accounts: totalAccounts };
}

async function delClient(id){showConfirm('Supprimer ?','',async()=>{await fbDelete('clients',id);await loadAll();showToast('Client supprimé');});}

// ── TARIFS ──
// ══════════════════════════════════════════
// GRILLE TARIFAIRE PAR CLIENT
// ══════════════════════════════════════════
const GRID_DESTS = [
  {key:'RC', label:'✈️ Disney → CDG (Roissy)'},
  {key:'RO', label:'✈️ Disney → Orly'},
  {key:'G', label:'🚉 Disney → Gare parisienne'},
  {key:'C', label:'🏰 Disney → Chessy / local'},
  {key:'PC', label:'🅿️ Paris ↔ CDG (Roissy)'},
  {key:'PO', label:'🅿️ Paris ↔ Orly'},
  {key:'CO', label:'🅿️ CDG (Roissy) ↔ Orly'}
];
const GRID_VEHS = [
  {key:'eco', label:'🚙 Éco'},
  {key:'berline', label:'🚗 Berline'},
  {key:'van', label:'🚐 Van'},
  {key:'sprinter', label:'🚌 Sprinter'},
  {key:'bus', label:'🚍 Bus'},
  {key:'classes', label:'🖤 Classe S'},
  {key:'limousine', label:'🥂 Limousine'}
];

let clientGrids = {}; // { 'NomClient': { 'R_berline': {client,chauffeur,suppClient,suppChauffeur}, ... }, ... }
let currentGridClient = '';

function populateGridClientSelect() {
  const sel = document.getElementById('grid-client-select');
  if(!sel) return;
  const clientNames = new Set();
  D.clients.forEach(c => { if(c.commercial || c.nom) clientNames.add(c.commercial || c.nom); });
  const sorted = [...clientNames].filter(Boolean).sort();
  sel.innerHTML = '<option value="">— Choisir un client —</option>' +
    sorted.map(n => `<option value="${E(n)}">${E(n)}</option>`).join('');
}

async function loadClientGrid() {
  const sel = document.getElementById('grid-client-select');
  const clientName = sel?.value || '';
  currentGridClient = clientName;
  const wrap = document.getElementById('client-grid-wrap');
  const empty = document.getElementById('client-grid-empty');
  if(!clientName) {
    if(wrap) wrap.style.display = 'none';
    if(empty) empty.style.display = 'block';
    return;
  }
  if(wrap) wrap.style.display = 'block';
  if(empty) empty.style.display = 'none';
  // Charger la grille de ce client depuis Firebase
  const safeKey = clientName.replace(/[.#$/\[\]]/g, '_');
  try {
    const r = await fetch(`${FB_URL}/client_grids/${safeKey}.json${authParam(await getAuthToken())}`);
    const data = await r.json();
    clientGrids[clientName] = data || {};
  } catch(e) { clientGrids[clientName] = {}; }
  renderClientGrid(clientName);
}

// ★ ATTENTE — PRIX FIXES PAR TRANCHE, par lieu (chaque gare, chaque aéroport).
// L'admin choisit la durée d'une tranche (15, 20, 30 min…) et un prix fixe
// client / chauffeur pour la 1re, 2e, 3e tranche puis chaque tranche suivante.
// Case vide = même prix que la tranche précédente (1re tranche vide = 0 €).
// Ex. tranche 30 min, chauffeur 0/25 et client 30 : 30 min → chauffeur 0 €,
// client 30 € ; 31 min → chauffeur 25 €, client 60 €.
const ATT_LIEUX = [
  { k:'standard',     label:'Standard',                   sub:'adresse classique', type:'standard' },
  { k:'g_nord',       label:'🚉 Gare du Nord',             type:'gare',     t:s=>s.includes('gare du nord') },
  { k:'g_est',        label:'🚉 Gare de l\'Est',           type:'gare',     t:s=>s.includes('gare de l\'est') || s.includes('gare de lest') },
  { k:'g_lyon',       label:'🚉 Gare de Lyon',             type:'gare',     t:s=>s.includes('gare de lyon') },
  { k:'g_chessy',     label:'🚉 Gare de Chessy (Marne-la-Vallée)', type:'gare', t:s=>s.includes('chessy') },
  { k:'g_montparnasse',label:'🚉 Gare Montparnasse',       type:'gare',     t:s=>s.includes('montparnasse') },
  { k:'g_stlazare',   label:'🚉 Gare Saint-Lazare',        type:'gare',     t:s=>s.includes('saint-lazare') || s.includes('saint lazare') || s.includes('st lazare') || s.includes('st-lazare') },
  { k:'g_austerlitz', label:'🚉 Gare d\'Austerlitz',       type:'gare',     t:s=>s.includes('austerlitz') },
  { k:'g_autre',      label:'🚉 Autres gares',             sub:'si la gare n\'a pas son propre tableau', type:'gare' },
  { k:'a_cdg',        label:'✈️ Aéroport CDG (Roissy)',    type:'aeroport', t:s=>s.includes('cdg') || s.includes('roissy') || s.includes('charles de gaulle') },
  { k:'a_orly',       label:'✈️ Aéroport Orly',            type:'aeroport', t:s=>s.includes('orly') },
  { k:'a_beauvais',   label:'✈️ Aéroport Beauvais',        type:'aeroport', t:s=>s.includes('beauvais') },
  { k:'a_autre',      label:'✈️ Autres aéroports',         sub:'si l\'aéroport n\'a pas son propre tableau', type:'aeroport' }
];
window.ATT_LIEUX = ATT_LIEUX;

// Lieu précis d'une course (gare ou aéroport précis) selon le type déjà détecté.
function attLieuCourse(typeLieu, dep, arr) {
  if (typeLieu === 'standard') return 'standard';
  const cands = ATT_LIEUX.filter(L => L.type === typeLieu && L.t);
  for (const s of [dep, arr]) {
    const L = cands.find(x => x.t(s));
    if (L) return L.k;
  }
  return typeLieu === 'gare' ? 'g_autre' : 'a_autre';
}

// Prix d'attente pour un acteur ('c' client / 'h' chauffeur) avec la config
// d'un lieu. Retourne null si rien n'est rempli pour cet acteur.
function attFraisTranches(cfg, side, waitMin) {
  if (!cfg) return null;
  const raw = ['1','2','3','n'].map(i => cfg[side+i]);
  if (raw.every(v => v == null || v === '')) return null;
  const num = v => (v == null || v === '' || isNaN(parseFloat(v))) ? null : parseFloat(v);
  const t1 = num(raw[0]) != null ? num(raw[0]) : 0;
  const t2 = num(raw[1]) != null ? num(raw[1]) : t1;
  const t3 = num(raw[2]) != null ? num(raw[2]) : t2;
  const tn = num(raw[3]) != null ? num(raw[3]) : t3;
  const d = (parseFloat(cfg.d) > 0) ? parseFloat(cfg.d) : 30;
  const n = waitMin > 0 ? Math.ceil(waitMin / d) : 0;
  let fee = 0;
  for (let i = 1; i <= n; i++) fee += (i === 1 ? t1 : i === 2 ? t2 : i === 3 ? t3 : tn);
  // Minutes « incluses » = tranches de tête à 0 € (pour l'affichage chauffeur)
  let gratuites = 0;
  for (const t of [t1, t2, t3]) { if (t === 0) gratuites++; else break; }
  return { fee: Math.round(fee * 100) / 100, n, d, freeMin: gratuites * d };
}

// Config tranches à utiliser pour un lieu et un acteur : la sienne, sinon celle
// de « Autres gares / Autres aéroports », sinon null (→ ancien réglage).
function attCfgPour(att, lieuKey, side) {
  const tr = (att && att.tranches) || {};
  const rempli = c => c && ['1','2','3','n'].some(i => c[side+i] != null && c[side+i] !== '');
  if (rempli(tr[lieuKey])) return tr[lieuKey];
  const repli = lieuKey.indexOf('g_') === 0 ? 'g_autre' : (lieuKey.indexOf('a_') === 0 ? 'a_autre' : null);
  if (repli && rempli(tr[repli])) return tr[repli];
  return null;
}

function attTrLibelles(d) {
  d = (parseFloat(d) > 0) ? parseFloat(d) : 30;
  return ['1re tranche (0 – ' + d + ' min)',
          '2e tranche (' + (d+1) + ' – ' + (2*d) + ' min)',
          '3e tranche (' + (2*d+1) + ' – ' + (3*d) + ' min)',
          'Chaque tranche suivante (' + d + ' min)'];
}
window.attTrMajLibelles = function(k) {
  const el = document.getElementById('cg-tr-' + k + '-d');
  const lib = attTrLibelles(el ? el.value : 30);
  lib.forEach((t, i) => { const s = document.getElementById('cg-tr-' + k + '-l' + i); if (s) s.textContent = t; });
};

function attTranchesHtml(att) {
  const tr = (att && att.tranches) || {};
  const v = (x) => (x == null ? '' : x);
  const inp = 'width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:7px;font-size:12px';
  let h = `<div style="margin-bottom:18px">
    <div style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px;font-weight:700">Attente — prix fixe par tranche</div>
    <div style="font-size:10px;color:var(--muted);margin-bottom:8px;line-height:1.5">Choisissez la durée d'une tranche (15, 20, 30 min…) et le prix de chaque tranche commencée. Case vide = même prix que la tranche précédente. Les prix s'additionnent tranche après tranche.</div>`;
  ATT_LIEUX.forEach(L => {
    const c = tr[L.k] || {};
    const rempli = Object.keys(c).some(x => x !== 'd');
    const resume = rempli
      ? ('client ' + ['1','2','3','n'].map(i => c['c'+i] != null ? c['c'+i] : '·').join('/') + ' € · chauffeur ' + ['1','2','3','n'].map(i => c['h'+i] != null ? c['h'+i] : '·').join('/') + ' € · ' + (c.d || 30) + ' min')
      : 'non rempli';
    const lib = attTrLibelles(c.d);
    h += `<details ${rempli ? 'open' : ''} style="background:var(--dark);border:1px solid var(--border);border-radius:8px;margin-bottom:6px">
      <summary style="cursor:pointer;padding:10px 12px;color:var(--white);font-size:12px">${L.label}${L.sub ? ` <span style="color:var(--muted);font-size:10px">(${L.sub})</span>` : ''} <span style="float:right;color:${rempli ? 'var(--gold)' : 'var(--muted)'};font-size:10px">${resume}</span></summary>
      <div style="padding:4px 12px 12px">
        <label style="display:flex;align-items:center;gap:8px;font-size:11px;color:var(--muted);margin-bottom:8px">Durée d'une tranche (min)
          <input type="number" min="1" step="1" id="cg-tr-${L.k}-d" value="${v(c.d)}" placeholder="30" oninput="attTrMajLibelles('${L.k}')" style="${inp};width:80px;color:var(--white)"></label>
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead><tr>
            <th style="text-align:left;padding:4px;color:var(--muted);font-size:10px;font-weight:600">Tranche</th>
            <th style="padding:4px;color:var(--muted);font-size:10px;font-weight:600;width:110px">👤 Client (€)</th>
            <th style="padding:4px;color:#16a34a;font-size:10px;font-weight:600;width:110px">🚕 Chauffeur (€)</th>
          </tr></thead><tbody>`;
    ['1','2','3','n'].forEach((i, idx) => {
      h += `<tr style="border-top:1px solid var(--border)">
            <td style="padding:6px 4px;color:var(--white);font-size:11px" id="cg-tr-${L.k}-l${idx}">${lib[idx]}</td>
            <td style="padding:4px"><input type="number" min="0" step="0.01" id="cg-tr-${L.k}-c${i}" value="${v(c['c'+i])}" placeholder="${idx === 0 ? 'ex: 30' : '='}" style="${inp};color:var(--white)"></td>
            <td style="padding:4px"><input type="number" min="0" step="0.01" id="cg-tr-${L.k}-h${i}" value="${v(c['h'+i])}" placeholder="${idx === 0 ? 'ex: 0' : (idx === 1 ? 'ex: 25' : '=')}" style="${inp};color:var(--green)"></td>
          </tr>`;
    });
    h += `</tbody></table></div></details>`;
  });
  h += `</div>`;
  return h;
}

function renderClientGrid(clientName) {
  const body = document.getElementById('client-grid-body');
  if(!body) return;
  const grid = clientGrids[clientName] || {};
  try { const _ce = document.getElementById('cg-eco'); if(_ce) { _ce.checked = grid._eco === true; _ce.disabled = SESSION.role !== 'admin'; } } catch(e){}
  try { const _cc = document.getElementById('cg-commission'); if(_cc) { const _p = cbCommissionPct(grid); _cc.value = _p != null ? String(_p) : ''; _cc.disabled = SESSION.role !== 'admin'; } } catch(e){}
  try { CG_MIN_GAMMES.forEach(function(k){ const _cm = document.getElementById('cg-min-' + k); if(_cm) { const n = cgMinLire(grid, k); _cm.value = n > 0 ? String(n) : ''; _cm.disabled = SESSION.role !== 'admin'; } }); } catch(e){}
  let html = '';
  // Zones prédéfinies (Disney, Paris↔CDG, etc.)
  GRID_DESTS.forEach(dest => {
    html += `<tr style="background:var(--card2)"><td colspan="5" style="padding:6px 8px;font-weight:700;color:var(--gold);font-size:11px;text-transform:uppercase;letter-spacing:1px">${dest.label}</td></tr>`;
    GRID_VEHS.forEach(veh => {
      const k = dest.key+'_'+veh.key;
      const g = grid[k] || {};
      html += gridRowHtml(k, veh.label, g);
    });
  });
  // Zones personnalisées créées par l'admin (stockées dans grid._custom)
  const customZones = Array.isArray(grid._custom) ? grid._custom : [];
  customZones.forEach((zone, zi) => {
    html += `<tr style="background:rgba(200,169,110,0.15)">
      <td colspan="5" style="padding:6px 8px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span style="font-weight:700;color:var(--gold);font-size:11px;text-transform:uppercase">🎯 ${E(zone.label||'Trajet personnalisé')}</span>
          <input type="text" id="cz-${zi}-label" value="${E(zone.label||'')}" placeholder="Nom du trajet" style="flex:1;min-width:120px;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:4px 8px;color:var(--white);font-size:11px">
          <input type="text" id="cz-${zi}-kwDep" value="${E((zone.kwDep||[]).join(', '))}" placeholder="Mots-clés départ (ex: versailles, château)" style="flex:1;min-width:140px;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:4px 8px;color:var(--white);font-size:11px">
          <input type="text" id="cz-${zi}-kwArr" value="${E((zone.kwArr||[]).join(', '))}" placeholder="Mots-clés arrivée (ex: cdg, roissy)" style="flex:1;min-width:140px;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:4px 8px;color:var(--white);font-size:11px">
          <button onclick="removeCustomZone(${zi})" style="background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.4);border-radius:6px;color:#ef4444;padding:4px 8px;font-size:11px;cursor:pointer">🗑️</button>
        </div>
      </td></tr>`;
    GRID_VEHS.forEach(veh => {
      const k = 'CUSTOM'+zi+'_'+veh.key;
      const g = (zone.prix && zone.prix[veh.key]) || {};
      html += gridRowHtml(k, veh.label, g);
    });
  });
  // Bouton pour ajouter un nouveau trajet personnalisé
  html += `<tr><td colspan="5" style="padding:12px 8px;text-align:center">
    <button onclick="addCustomZone()" style="background:rgba(200,169,110,0.15);border:1px dashed var(--gold);border-radius:8px;color:var(--gold);padding:10px 20px;font-size:12px;font-weight:700;cursor:pointer">➕ Ajouter un trajet personnalisé</button>
  </td></tr>`;

  // ★ SECTION — Attente & majorations spécifiques au client
  // Les franchises sont déclinées par ACTEUR (client / chauffeur) et par TYPE
  // DE LIEU (standard / gare / aéroport). Ex : client facture au bout de 20 min,
  // mais le chauffeur ne nous facture qu'au bout de 30 min → différence absorbée.
  // Détection auto : gare SI depart OU arrivée contient "gare du nord/est/lyon/
  // chessy", aéroport SI "cdg/orly/beauvais/aéroport", sinon standard.
  const att = grid._attente || {};
  // Helpers pour pré-remplir les nouveaux champs à partir des anciens si présents
  const _fsc = att.frStdClient != null ? att.frStdClient : (att.franchiseMin != null ? att.franchiseMin : '');
  const _fsh = att.frStdChauff != null ? att.frStdChauff : (att.franchiseMin != null ? att.franchiseMin : '');
  const _fgc = att.frGareClient != null ? att.frGareClient : '';
  const _fgh = att.frGareChauff != null ? att.frGareChauff : '';
  const _fac = att.frAeroClient != null ? att.frAeroClient : (att.franchiseAeroMin != null ? att.franchiseAeroMin : '');
  const _fah = att.frAeroChauff != null ? att.frAeroChauff : (att.franchiseAeroMin != null ? att.franchiseAeroMin : '');
  html += `<tr style="background:var(--card2)"><td colspan="5" style="padding:10px 8px;font-weight:700;color:var(--gold);font-size:11px;text-transform:uppercase;letter-spacing:1px">⏱️ Attente & majorations — spécifiques à ce client</td></tr>`;
  html += `<tr><td colspan="5" style="padding:14px 8px">

    ${attTranchesHtml(att)}

    <!-- Ancien réglage : minutes gratuites (utilisé seulement si le tableau par tranches est vide pour ce lieu) -->
    <details style="margin-bottom:18px">
      <summary style="cursor:pointer;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:8px;font-weight:700">
        Ancien réglage — minutes gratuites + tarif à la minute <span style="text-transform:none;font-weight:400">(utilisé seulement si le tableau ci-dessus est vide pour ce lieu)</span>
      </summary>
      <table style="width:100%;border-collapse:collapse;font-size:12px;background:var(--dark);border-radius:8px;overflow:hidden">
        <thead>
          <tr style="background:var(--card2)">
            <th style="padding:10px 12px;text-align:left;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:0.5px">Lieu (départ ou arrivée)</th>
            <th style="padding:10px 8px;text-align:center;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:0.5px;width:130px">👤 Client (min)</th>
            <th style="padding:10px 8px;text-align:center;color:#16a34a;font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:0.5px;width:130px">🚕 Chauffeur (min)</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-top:1px solid var(--border)">
            <td style="padding:10px 12px;color:var(--white)">Standard <span style="color:var(--muted);font-size:10px">(adresse classique)</span></td>
            <td style="padding:6px"><input type="number" id="cg-att-frStdClient" value="${_fsc}" placeholder="ex: 20" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--white);font-size:12px"></td>
            <td style="padding:6px"><input type="number" id="cg-att-frStdChauff" value="${_fsh}" placeholder="ex: 30" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--green);font-size:12px"></td>
          </tr>
          <tr style="border-top:1px solid var(--border)">
            <td style="padding:10px 12px;color:var(--white)">🚉 Gare <span style="color:var(--muted);font-size:10px">(Nord, Est, Lyon, Chessy…)</span></td>
            <td style="padding:6px"><input type="number" id="cg-att-frGareClient" value="${_fgc}" placeholder="ex: 20" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--white);font-size:12px"></td>
            <td style="padding:6px"><input type="number" id="cg-att-frGareChauff" value="${_fgh}" placeholder="ex: 30" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--green);font-size:12px"></td>
          </tr>
          <tr style="border-top:1px solid var(--border)">
            <td style="padding:10px 12px;color:var(--white)">✈️ Aéroport <span style="color:var(--muted);font-size:10px">(CDG, Orly, Beauvais)</span></td>
            <td style="padding:6px"><input type="number" id="cg-att-frAeroClient" value="${_fac}" placeholder="ex: 30" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--white);font-size:12px"></td>
            <td style="padding:6px"><input type="number" id="cg-att-frAeroChauff" value="${_fah}" placeholder="ex: 45" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--green);font-size:12px"></td>
          </tr>
        </tbody>
      </table>
      <div style="font-size:10px;color:var(--muted);margin-top:6px;line-height:1.5">
        💡 Exemple : <strong>client=20 / chauffeur=30</strong> → entre 20 et 30 min d'attente, on facture le client mais le chauffeur ne nous facture rien → marge nette. Ces franchises s'appliquent dès que le <strong>départ OU l'arrivée</strong> est détectée comme gare/aéroport.
      </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:12px">

      <div>
        <label style="display:block;font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px">Tarif attente CLIENT (€/min)</label>
        <input type="number" step="0.01" id="cg-att-tarifClient" value="${att.tarifClient||''}" placeholder="ex: 1.00" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--white);font-size:12px">
        <div style="font-size:10px;color:var(--muted);margin-top:3px">Prix facturé au client après franchise</div>
      </div>

      <div>
        <label style="display:block;font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px">Tarif attente CHAUFFEUR (€/min)</label>
        <input type="number" step="0.01" id="cg-att-tarifChauffeur" value="${att.tarifChauffeur||''}" placeholder="ex: 0.80" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--green);font-size:12px">
        <div style="font-size:10px;color:var(--muted);margin-top:3px">Reversé au chauffeur par minute d'attente</div>
      </div>
    </div>
    </details>

    <!-- Majorations -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">

      <div>
        <label style="display:block;font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px">Majoration NUIT (%)</label>
        <input type="number" step="1" id="cg-att-majoNuitPct" value="${att.majoNuitPct||''}" placeholder="ex: 20" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--white);font-size:12px">
        <div style="display:flex;gap:6px;margin-top:4px">
          <input type="time" id="cg-att-majoNuitDebut" value="${att.majoNuitDebut||''}" placeholder="22:00" style="flex:1;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px;color:var(--white);font-size:11px">
          <input type="time" id="cg-att-majoNuitFin" value="${att.majoNuitFin||''}" placeholder="06:00" style="flex:1;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px;color:var(--white);font-size:11px">
        </div>
        <div style="font-size:10px;color:var(--muted);margin-top:3px">Appliqué sur le prix total</div>
      </div>

      <div>
        <label style="display:block;font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px">Majoration WEEK-END (%)</label>
        <input type="number" step="1" id="cg-att-majoWeekendPct" value="${att.majoWeekendPct||''}" placeholder="ex: 15" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:8px;color:var(--white);font-size:12px">
        <div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap">
          <label style="display:flex;align-items:center;gap:4px;font-size:10px;color:var(--white);cursor:pointer"><input type="checkbox" id="cg-att-weekSat" ${att.weekSat?'checked':''} style="margin:0"> Samedi</label>
          <label style="display:flex;align-items:center;gap:4px;font-size:10px;color:var(--white);cursor:pointer"><input type="checkbox" id="cg-att-weekSun" ${att.weekSun!==false?'checked':''} style="margin:0"> Dimanche</label>
        </div>
        <div style="font-size:10px;color:var(--muted);margin-top:3px">Appliqué sur le prix total</div>
      </div>

    </div>
    <div style="margin-top:14px;padding:10px 12px;background:rgba(200,169,110,0.1);border-left:3px solid var(--gold);border-radius:4px;font-size:11px;color:var(--muted);line-height:1.5">
      💡 <strong>Attente :</strong> le tableau par tranches est prioritaire. S'il est vide pour un lieu, l'ancien réglage (minutes gratuites) s'applique, sinon la règle par défaut (franchise standard 15/25 min, gare 20/30 min, aéroport 45/60 min, 30€/30min client, 24€/30min chauffeur).<br>
      <strong>Laissez vide</strong> pour utiliser les règles par défaut (aucune majoration).<br>
      <strong>Remplissez</strong> pour appliquer un barème spécifique à ce client. Les valeurs renseignées remplacent entièrement la règle par défaut correspondante.
    </div>
  </td></tr>`;

  body.innerHTML = html;
}

// Génère une ligne de saisie de prix (réutilisé pour zones fixes et perso)
function gridRowHtml(k, label, g) {
  return `<tr style="border-bottom:1px solid var(--border)">
    <td style="padding:6px 8px">${label}</td>
    <td style="padding:4px"><input type="number" id="cg-${k}-client" value="${g.client||''}" placeholder="0" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px;color:var(--white);font-size:12px"></td>
    <td style="padding:4px"><input type="number" id="cg-${k}-chauffeur" value="${g.chauffeur||''}" placeholder="0" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px;color:var(--green);font-size:12px"></td>
    <td style="padding:4px"><input type="number" id="cg-${k}-suppClient" value="${g.suppClient||''}" placeholder="0" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px;color:var(--white);font-size:12px"></td>
    <td style="padding:4px"><input type="number" id="cg-${k}-suppChauffeur" value="${g.suppChauffeur||''}" placeholder="0" style="width:100%;text-align:center;background:var(--dark);border:1px solid var(--border2);border-radius:6px;padding:6px;color:var(--green);font-size:12px"></td>
  </tr>`;
}

// Ajoute une zone personnalisée vide (puis on ré-affiche)
window.addCustomZone = function() {
  if(!currentGridClient) { showToast('Choisissez un client', true); return; }
  captureGridInputs(); // garder ce qui est déjà saisi
  if(!clientGrids[currentGridClient]) clientGrids[currentGridClient] = {};
  if(!Array.isArray(clientGrids[currentGridClient]._custom)) clientGrids[currentGridClient]._custom = [];
  clientGrids[currentGridClient]._custom.push({ label:'', kwDep:[], kwArr:[], prix:{} });
  renderClientGrid(currentGridClient);
};

window.removeCustomZone = function(zi) {
  if(!currentGridClient) return;
  captureGridInputs();
  const arr = clientGrids[currentGridClient]?._custom;
  if(Array.isArray(arr)) { arr.splice(zi,1); renderClientGrid(currentGridClient); }
};

// Lit les valeurs actuellement saisies dans le tableau et les met en mémoire
// (pour ne rien perdre quand on ajoute/supprime une zone avant d'enregistrer).
function captureGridInputs() {
  if(!currentGridClient) return;
  const grid = clientGrids[currentGridClient] || (clientGrids[currentGridClient] = {});
  GRID_DESTS.forEach(dest => GRID_VEHS.forEach(veh => {
    const k = dest.key+'_'+veh.key;
    grid[k] = readGridCell(k);
  }));
  const custom = Array.isArray(grid._custom) ? grid._custom : [];
  custom.forEach((zone, zi) => {
    zone.label = document.getElementById(`cz-${zi}-label`)?.value || zone.label || '';
    zone.kwDep = (document.getElementById(`cz-${zi}-kwDep`)?.value||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    zone.kwArr = (document.getElementById(`cz-${zi}-kwArr`)?.value||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    zone.prix = zone.prix || {};
    GRID_VEHS.forEach(veh => { zone.prix[veh.key] = readGridCell('CUSTOM'+zi+'_'+veh.key); });
  });
  // ★ Capture des paramètres d'attente & majorations (section dédiée)
  const _val = (id) => {
    const el = document.getElementById(id);
    if (!el) return '';
    const v = (el.value || '').trim();
    return v === '' ? '' : v;
  };
  const _valNum = (id) => {
    const v = _val(id);
    if (v === '') return '';
    const n = parseFloat(v);
    return isNaN(n) ? '' : n;
  };
  const att = {};
  // Franchises par acteur (client/chauffeur) et par type de lieu (standard/gare/aéroport)
  const vFsc = _valNum('cg-att-frStdClient');   if (vFsc !== '') att.frStdClient   = vFsc;
  const vFsh = _valNum('cg-att-frStdChauff');   if (vFsh !== '') att.frStdChauff   = vFsh;
  const vFgc = _valNum('cg-att-frGareClient');  if (vFgc !== '') att.frGareClient  = vFgc;
  const vFgh = _valNum('cg-att-frGareChauff');  if (vFgh !== '') att.frGareChauff  = vFgh;
  const vFac = _valNum('cg-att-frAeroClient');  if (vFac !== '') att.frAeroClient  = vFac;
  const vFah = _valNum('cg-att-frAeroChauff');  if (vFah !== '') att.frAeroChauff  = vFah;
  // Prix fixes par tranche (par lieu) — voir ATT_LIEUX
  const _tr = {};
  ATT_LIEUX.forEach(L => {
    const o = {};
    const d = _valNum('cg-tr-'+L.k+'-d'); if (d !== '' && d > 0) o.d = d;
    ['c','h'].forEach(side => ['1','2','3','n'].forEach(i => {
      const v = _valNum('cg-tr-'+L.k+'-'+side+i); if (v !== '' && v >= 0) o[side+i] = v;
    }));
    if (Object.keys(o).some(x => x !== 'd')) _tr[L.k] = o;
  });
  if (Object.keys(_tr).length) att.tranches = _tr;
  const vTc = _valNum('cg-att-tarifClient'); if (vTc !== '') att.tarifClient = vTc;
  const vTch = _valNum('cg-att-tarifChauffeur'); if (vTch !== '') att.tarifChauffeur = vTch;
  const vMn = _valNum('cg-att-majoNuitPct'); if (vMn !== '') att.majoNuitPct = vMn;
  const vMnd = _val('cg-att-majoNuitDebut'); if (vMnd !== '') att.majoNuitDebut = vMnd;
  const vMnf = _val('cg-att-majoNuitFin'); if (vMnf !== '') att.majoNuitFin = vMnf;
  const vMw = _valNum('cg-att-majoWeekendPct'); if (vMw !== '') att.majoWeekendPct = vMw;
  // Jours du weekend (checkboxes). Défaut : dimanche uniquement cochée.
  const wkSat = document.getElementById('cg-att-weekSat');
  const wkSun = document.getElementById('cg-att-weekSun');
  if (wkSat) att.weekSat = !!wkSat.checked;
  if (wkSun) att.weekSun = !!wkSun.checked;
  // Ne stocke le bloc que si au moins une franchise ou un tarif ou une majo est renseignée
  // (les 2 checkboxes week-end seules ne suffisent pas à créer un bloc).
  const _hasSomeData = (
    att.frStdClient !== undefined || att.frStdChauff !== undefined ||
    att.frGareClient !== undefined || att.frGareChauff !== undefined ||
    att.frAeroClient !== undefined || att.frAeroChauff !== undefined ||
    att.tarifClient !== undefined || att.tarifChauffeur !== undefined ||
    att.majoNuitPct !== undefined || att.majoWeekendPct !== undefined ||
    att.tranches !== undefined
  );
  if (_hasSomeData) {
    grid._attente = att;
  } else {
    delete grid._attente;
  }
}

function readGridCell(k) {
  return {
    client: parseFloat(document.getElementById(`cg-${k}-client`)?.value)||0,
    chauffeur: parseFloat(document.getElementById(`cg-${k}-chauffeur`)?.value)||0,
    suppClient: parseFloat(document.getElementById(`cg-${k}-suppClient`)?.value)||0,
    suppChauffeur: parseFloat(document.getElementById(`cg-${k}-suppChauffeur`)?.value)||0
  };
}

// Gamme ÉCO en option pour un partenaire (16/12/2026) : seul l'admin l'active ou la désactive. Enregistré tout de
// suite dans la grille du partenaire (« _eco »), que le partenaire lit déjà pour ses prix.
window.cgEcoBasculer = async function(actif) {
  const box = document.getElementById('cg-eco');
  if(SESSION.role!=='admin'){ showToast('Réservé à l\'administrateur', true); if(box) box.checked = !actif; return; }
  if(!currentGridClient){ if(box) box.checked = false; showToast('Choisissez un client', true); return; }
  const safeKey = currentGridClient.replace(/[.#$/\[\]]/g, '_');
  try {
    const r = await fetch(`${FB_URL}/client_grids/${safeKey}/_eco.json${authParam(await getAuthToken())}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(actif ? true : null)});
    if(!r.ok) throw new Error('refus ' + r.status);
    const g = clientGrids[currentGridClient] || (clientGrids[currentGridClient] = {});
    if(actif) g._eco = true; else delete g._eco;
    let _sansPrix = false;
    if(actif) { try {
      const _gp = Object.keys(g).some(k => /_eco$/.test(k) && g[k] && parseFloat(g[k].client) > 0) || (Array.isArray(g._custom) && g._custom.some(z => z && z.prix && z.prix.eco && parseFloat(z.prix.eco.client) > 0));
      const _zp = (await getZones()).some(z => parseFloat(z.eco) > 0);
      _sansPrix = !_gp && !_zp;
    } catch(e) {} }
    showToast(actif ? (_sansPrix ? `Gamme ÉCO activée pour ${currentGridClient} — attention : aucun prix Éco saisi (ni dans sa grille, ni dans les zones). L'Éco ne sera proposée que hors zone, au prix au km.` : `Gamme ÉCO activée pour ${currentGridClient} ✓`) : `Gamme ÉCO désactivée pour ${currentGridClient}`);
    try { await addLog(`Gamme ÉCO ${actif ? 'activée' : 'désactivée'} : ${currentGridClient}`); } catch(e){}
  } catch(e) {
    if(box) box.checked = !actif;
    showToast('La gamme ÉCO n\'a pas pu être modifiée', true);
  }
};

// c42 : commission MOBILEA (%) d'un client, réglée par l'admin (« _commission » dans sa grille). Vide = pas de %.
window.cgCommissionEnregistrer = async function(valeur) {
  const inp = document.getElementById('cg-commission');
  if(SESSION.role !== 'admin') { showToast('Réservé à l\'administrateur', true); return; }
  if(!currentGridClient) { showToast('Choisissez un client', true); return; }
  const brut = String(valeur == null ? '' : valeur).trim().replace(',', '.');
  const n = brut === '' ? null : parseFloat(brut);
  if(n != null && !(isFinite(n) && n >= 0 && n <= 100)) { showToast('Commission entre 0 et 100 %', true); const g0 = clientGrids[currentGridClient] || {}; if(inp) { const p0 = cbCommissionPct(g0); inp.value = p0 != null ? String(p0) : ''; } return; }
  const safeKey = currentGridClient.replace(/[.#$/\[\]]/g, '_');
  try {
    const r = await fetch(`${FB_URL}/client_grids/${safeKey}/_commission.json${authParam(await getAuthToken())}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(n)});
    if(!r.ok) throw new Error('refus ' + r.status);
    const g = clientGrids[currentGridClient] || (clientGrids[currentGridClient] = {});
    if(n == null) delete g._commission; else g._commission = n;
    showToast(n == null ? `Commission retirée pour ${currentGridClient}` : `Commission MOBILEA ${String(n).replace('.', ',')} % pour ${currentGridClient} ✓`);
    try { await addLog(`Commission MOBILEA ${n == null ? 'retirée' : String(n) + ' %'} : ${currentGridClient}`); } catch(e){}
  } catch(e) { showToast('La commission n\'a pas pu être enregistrée', true); }
};

// Minimum de facturation hors zone d'un partenaire, PAR GAMME (17/12/2026, demandes de Mustafa) : seul l'admin le
// saisit. Enregistré tout de suite dans la grille du partenaire (« _min/<gamme> »), que le partenaire lit déjà pour
// ses prix. Case vide ou 0 : pas de minimum propre pour cette gamme, le minimum général du tarif hors zone s'applique.
const CG_MIN_GAMMES = ['eco','berline','van','sprinter','classes','limousine'];
const CG_MIN_NOMS = { eco:'Éco', berline:'Berline', van:'Van', sprinter:'Sprinter', classes:'Classe S', limousine:'Limousine' };
function cgMinLire(grid, gamme) {
  if(!grid || grid._min == null) return 0;
  const n = (typeof grid._min === 'object') ? parseFloat(grid._min[gamme]) : parseFloat(grid._min);
  return n > 0 ? n : 0;
}
function cgMinObjet(grid) {
  const o = {};
  CG_MIN_GAMMES.forEach(function(k){ const n = cgMinLire(grid, k); if(n > 0) o[k] = n; });
  return o;
}
window.cgMinEnregistrer = async function(gamme, valeur) {
  if(CG_MIN_GAMMES.indexOf(gamme) < 0) return;
  const box = document.getElementById('cg-min-' + gamme);
  const avant = cgMinLire(clientGrids[currentGridClient], gamme);
  const remettre = function(){ if(box) box.value = avant > 0 ? String(avant) : ''; };
  if(SESSION.role!=='admin'){ showToast('Réservé à l\'administrateur', true); remettre(); return; }
  if(!currentGridClient){ if(box) box.value = ''; showToast('Choisissez un client', true); return; }
  const txt = String(valeur == null ? '' : valeur).replace(',', '.').trim();
  let n = txt === '' ? 0 : parseFloat(txt);
  if(isNaN(n) || n < 0 || n > 1000){ showToast('Montant invalide (0 à 1 000 €)', true); remettre(); return; }
  n = Math.round(n * 100) / 100;
  if(n === avant) { remettre(); return; }
  const safeKey = currentGridClient.replace(/[.#$/\[\]]/g, '_');
  const g = clientGrids[currentGridClient] || (clientGrids[currentGridClient] = {});
  const apres = cgMinObjet(g);
  if(n > 0) apres[gamme] = n; else delete apres[gamme];
  try {
    // une gamme seule quand c'est possible ; l'ensemble si l'ancien réglage était un seul nombre pour toutes les gammes
    const entier = (g._min != null && typeof g._min !== 'object');
    const url = entier ? `${FB_URL}/client_grids/${safeKey}/_min.json` : `${FB_URL}/client_grids/${safeKey}/_min/${gamme}.json`;
    const corps = entier ? (Object.keys(apres).length ? apres : null) : (n > 0 ? n : null);
    const r = await fetch(url + authParam(await getAuthToken()), {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(corps)});
    if(!r.ok) throw new Error('refus ' + r.status);
    if(Object.keys(apres).length) g._min = apres; else delete g._min;
    if(box) box.value = n > 0 ? String(n) : '';
    const nom = CG_MIN_NOMS[gamme] || gamme;
    showToast(n > 0 ? `Minimum hors zone ${nom} de ${currentGridClient} : ${String(n).replace('.', ',')} € ✓` : `Minimum hors zone ${nom} de ${currentGridClient} retiré (minimum général)`);
    try { await addLog(n > 0 ? `Minimum hors zone ${nom} : ${currentGridClient} = ${n} €` : `Minimum hors zone ${nom} retiré : ${currentGridClient}`); } catch(e){}
  } catch(e) {
    remettre();
    showToast('Le minimum n\'a pas pu être enregistré', true);
  }
};

window.saveClientGrid = async function() {
  if(SESSION.role!=='admin'){showToast('Accès non autorisé',true);return;}
  if(!currentGridClient) { showToast('Choisissez un client', true); return; }
  captureGridInputs(); // lit tout ce qui est saisi (zones fixes + personnalisées)
  const grid = {};
  GRID_DESTS.forEach(dest => {
    GRID_VEHS.forEach(veh => {
      const k = dest.key+'_'+veh.key;
      grid[k] = readGridCell(k);
    });
  });
  // Conserver les zones personnalisées (nom + mots-clés + prix)
  const custom = clientGrids[currentGridClient]?._custom;
  if(Array.isArray(custom) && custom.length) {
    grid._custom = custom.filter(z => (z.label||'').trim() !== ''); // on ignore les zones sans nom
  }
  // ★ Conserver les paramètres d'attente & majorations spécifiques à ce client
  const attente = clientGrids[currentGridClient]?._attente;
  if (attente && typeof attente === 'object' && Object.keys(attente).length > 0) {
    grid._attente = attente;
  }
  // ★ Conserver l'option « Gamme ÉCO proposée à ce partenaire »
  if (clientGrids[currentGridClient]?._eco === true) grid._eco = true;
  // ★ Conserver les minimums de facturation hors zone de ce partenaire (par gamme)
  { const _mn = cgMinObjet(clientGrids[currentGridClient]); if (Object.keys(_mn).length) grid._min = _mn; }
  const safeKey = currentGridClient.replace(/[.#$/\[\]]/g, '_');
  try {
    await fetch(`${FB_URL}/client_grids/${safeKey}.json${authParam(await getAuthToken())}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(grid)});
    clientGrids[currentGridClient] = grid;
    showToast(`Grille ${currentGridClient} enregistrée ✓`);
    await addLog(`Grille tarifaire mise à jour : ${currentGridClient}`);
  } catch(e) {
    showToast('Erreur enregistrement', true);
  }
};

// Calcul auto du prix selon grille client
async function getClientGridPrice(clientName, destLetter, veh, nbArrets) {
  const safeKey = clientName.replace(/[.#$/\[\]]/g, '_');
  if(!clientGrids[clientName]) {
    try {
      const r = await fetch(`${FB_URL}/client_grids/${safeKey}.json${authParam(await getAuthToken())}`);
      const data = await r.json();
      clientGrids[clientName] = data || {};
    } catch(e) { clientGrids[clientName] = {}; }
  }
  const grid = clientGrids[clientName];
  const k = destLetter+'_'+veh;
  const g = grid[k];
  if(!g || !g.client) return null;
  const extraStops = Math.max(0, (nbArrets||1) - 1);
  return {
    client: g.client + extraStops * g.suppClient,
    chauffeur: g.chauffeur + extraStops * g.suppChauffeur
  };
}

function renderTarifs() {
  populateGridClientSelect();
  const g=document.getElementById('cg-tf');if(!g)return;
  if(!D.tarifs.length){g.innerHTML=`<div class="t-empty" style="grid-column:1/-1"><i class="fas fa-tags"></i><p>Aucun tarif</p></div>`;return;}
  const catCls={cdg:'bdg-blue',orly:'bdg-blue',disney:'bdg-gold',paris:'bdg-green',autre:'bdg-muted'};
  // Group by client
  const byClient = {};
  D.tarifs.forEach(t=>{const c=t.client||'Général';if(!byClient[c])byClient[c]=[];byClient[c].push(t);});
  g.innerHTML=Object.entries(byClient).map(([clientName, tarifs])=>`
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);overflow:hidden">
      <div style="padding:10px 14px;background:linear-gradient(135deg,rgba(130,50,160,0.3),rgba(130,50,160,0.1));border-bottom:1px solid var(--border)">
        <div style="font-family:'Inter',sans-serif;font-size:13px;font-weight:800;color:#d4a0f0;letter-spacing:1px">${E(clientName)}</div>
      </div>
      ${tarifs.map(t=>`
        <div style="padding:10px 14px;border-bottom:1px solid var(--border)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <div style="font-size:11px;font-weight:600;color:var(--white2)">${E(t.route||'—')}</div>
            <div style="display:flex;gap:6px;align-items:center">
              <span class="bdg ${catCls[t.categorie]||'bdg-muted'}" style="font-size:9px">${(t.categorie||'').toUpperCase()}</span>
              <button class="btn btn-ghost btn-xs" onclick="openTarifModal('${t._id}')" style="padding:3px 8px" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${t.berline?`<div style="background:var(--dark);border-radius:var(--r-xs);padding:5px 10px;text-align:center;border:1px solid var(--border)">
              <div class="text-gold fw7 ff-syne" style="font-size:15px">${t.berline}€</div>
              <div style="font-size:9px;color:var(--muted)">🚗 Berline jour</div>
              ${t.berline_nuit?`<div style="font-size:10px;color:var(--blue);margin-top:2px">🌙 ${t.berline_nuit}€ nuit</div>`:''}
              ${t.prixChauffeur_berline?`<div style="font-size:10px;color:var(--green);margin-top:3px;border-top:1px solid var(--border);padding-top:3px">Ch: ${t.prixChauffeur_berline}€</div>`:''}
            </div>`:''}
            ${t.van?`<div style="background:var(--dark);border-radius:var(--r-xs);padding:5px 10px;text-align:center;border:1px solid var(--border)">
              <div class="text-gold fw7 ff-syne" style="font-size:15px">${t.van}€</div>
              <div style="font-size:9px;color:var(--muted)">🚐 Van jour</div>
              ${t.van_nuit?`<div style="font-size:10px;color:var(--blue);margin-top:2px">🌙 ${t.van_nuit}€ nuit</div>`:''}
              ${t.prixChauffeur_van?`<div style="font-size:10px;color:var(--green);margin-top:3px;border-top:1px solid var(--border);padding-top:3px">Ch: ${t.prixChauffeur_van}€</div>`:''}
            </div>`:''}
            ${t.eco?`<div style="background:var(--dark);border-radius:var(--r-xs);padding:5px 10px;text-align:center;border:1px solid var(--border)"><div style="font-size:15px;font-weight:700;color:var(--green)">${E(t.eco)}€</div><div style="font-size:9px;color:var(--muted)">🚙 Éco</div>${t.prixChauffeur_eco?`<div style="font-size:10px;color:var(--green);margin-top:3px;border-top:1px solid var(--border);padding-top:3px">Ch: ${E(t.prixChauffeur_eco)}€</div>`:''}</div>`:''}
          </div>
          ${t.commission?`<div style="font-size:10px;color:var(--gold);margin-top:5px">💼 Commission : ${t.commission}%</div>`:''}
          ${t.terminal_supp?`<div style="font-size:10px;color:var(--orange);margin-top:3px">➕ Terminal supplémentaire : +${t.terminal_supp}€</div>`:''}
          ${t.attente?`<div style="font-size:10px;color:var(--blue);margin-top:3px">⏱ Attente : ${t.attente}</div>`:''}
        </div>`).join('')}
      <div style="padding:8px 14px;display:flex;justify-content:flex-end">
        <button class="btn btn-d btn-xs" onclick="delClientTarifs('${JA(clientName)}')"><i class="fas fa-trash"></i> Supprimer</button>
      </div>
    </div>`).join('');
}

window.openTarifModal = function(id) {
  // Remplir la liste des clients
  const sel = document.getElementById('tf-client');
  const clientNames = new Set();
  D.clients.forEach(c => clientNames.add(c.commercial || c.nom));
  const sorted = [...clientNames].filter(Boolean).sort();
  sel.innerHTML = '<option value="">— Choisir un client —</option>' +
    sorted.map(n => `<option value="${E(n)}">${E(n)}</option>`).join('');

  const fields = ['tf-dep','tf-arr','tf-eco','tf-berline','tf-van','tf-sprinter','tf-bus','tf-pmr','tf-limousine','tf-classes','tf-ch-classes',
    'tf-ch-eco','tf-ch-berline','tf-ch-van','tf-ch-sprinter','tf-ch-bus','tf-ch-pmr','tf-ch-limousine','tf-nuit','tf-min','tf-dept-dep','tf-dept-arr'];
  document.getElementById('tf-edit-id').value = id || '';

  if(id) {
    const t = D.tarifs.find(x=>x._id===id);
    if(!t) return;
    document.getElementById('tf-title').textContent = 'Modifier tarif';
    sel.value = t.client || '';
    document.getElementById('tf-dep').value = t.depart || (t.route||'').split('→')[0]?.trim() || '';
    document.getElementById('tf-arr').value = t.arrivee || (t.route||'').split('→')[1]?.trim() || '';
    document.getElementById('tf-cat').value = t.categorie || 'autre';
    document.getElementById('tf-berline').value = t.berline || '';
    { const _e = document.getElementById('tf-eco'); if(_e) _e.value = t.eco || ''; const _ec = document.getElementById('tf-ch-eco'); if(_ec) _ec.value = t.prixChauffeur_eco || ''; }
    document.getElementById('tf-van').value = t.van || '';
    document.getElementById('tf-sprinter').value = t.sprinter || '';
    document.getElementById('tf-limousine').value = t.limousine || '';
    { const _c = document.getElementById('tf-classes'); if(_c) _c.value = t.classes || ''; const _cc = document.getElementById('tf-ch-classes'); if(_cc) _cc.value = t.prixChauffeur_classes || ''; }
    document.getElementById('tf-bus').value = t.bus || '';
    document.getElementById('tf-pmr').value = t.pmr || '';
    document.getElementById('tf-ch-berline').value = t.prixChauffeur_berline || '';
    document.getElementById('tf-ch-van').value = t.prixChauffeur_van || '';
    document.getElementById('tf-ch-sprinter').value = t.prixChauffeur_sprinter || '';
    document.getElementById('tf-ch-limousine').value = t.prixChauffeur_limousine || '';
    document.getElementById('tf-ch-bus').value = t.prixChauffeur_bus || '';
    document.getElementById('tf-ch-pmr').value = t.prixChauffeur_pmr || '';
    document.getElementById('tf-nuit').value = t.nuit || '';
    const tmin=document.getElementById('tf-min'); if(tmin) tmin.value = t.prixMin || '';
    const td1=document.getElementById('tf-dept-dep'); if(td1) td1.value = t.deptDepart || '';
    const td2=document.getElementById('tf-dept-arr'); if(td2) td2.value = t.deptArrivee || '';
  } else {
    document.getElementById('tf-title').textContent = 'Ajouter tarif';
    sel.value = '';
    fields.forEach(f=>{const el=document.getElementById(f);if(el)el.value='';});
    document.getElementById('tf-cat').value = 'autre';
  }
  openMo('tarif');
};

window.saveTarif = async function() {
  if(SESSION.role!=='admin'){showToast('Accès non autorisé',true);return;}
  const client = document.getElementById('tf-client').value.trim();
  const dep = document.getElementById('tf-dep').value.trim();
  const arr = document.getElementById('tf-arr').value.trim();
  if(!client){showToast('Choisir un client',true);return;}
  if(!dep||!arr){showToast('Départ et arrivée obligatoires',true);return;}
  const route = dep + ' → ' + arr;
  const editId = document.getElementById('tf-edit-id').value;

  const data = {
    client:sanitize(client,100), depart:sanitize(dep,200), arrivee:sanitize(arr,200), route:sanitize(route,200),
    categorie: document.getElementById('tf-cat').value,
    eco: document.getElementById('tf-eco')?.value || '',
    prixChauffeur_eco: document.getElementById('tf-ch-eco')?.value || '',
    berline: document.getElementById('tf-berline').value,
    van: document.getElementById('tf-van').value,
    sprinter: document.getElementById('tf-sprinter').value,
    limousine: document.getElementById('tf-limousine').value,
    classes: document.getElementById('tf-classes')?.value || '',
    prixChauffeur_classes: document.getElementById('tf-ch-classes')?.value || '',
    bus: document.getElementById('tf-bus').value,
    pmr: document.getElementById('tf-pmr').value,
    prixChauffeur_berline: document.getElementById('tf-ch-berline').value,
    prixChauffeur_van: document.getElementById('tf-ch-van').value,
    prixChauffeur_sprinter: document.getElementById('tf-ch-sprinter').value,
    prixChauffeur_limousine: document.getElementById('tf-ch-limousine').value,
    prixChauffeur_bus: document.getElementById('tf-ch-bus').value,
    prixChauffeur_pmr: document.getElementById('tf-ch-pmr').value,
    nuit: document.getElementById('tf-nuit').value,
    prixMin: document.getElementById('tf-min')?.value||'',
    deptDepart: (document.getElementById('tf-dept-dep')?.value||'').trim(),
    deptArrivee: (document.getElementById('tf-dept-arr')?.value||'').trim(),
    updatedAt: new Date().toISOString()
  };

  closeMo('tarif');
  if(editId) {
    await fbUpdate('tarifs', editId, data);
    showToast('Tarif modifié ✓');
  } else {
    data.createdAt = new Date().toISOString();
    await fbPush('tarifs', data);
    showToast('Tarif ajouté ✓');
  }
  await loadAll();
};

async function delTarif(id){showConfirm('Supprimer ?','',async()=>{await fbDelete('tarifs',id);await loadAll();showToast('Tarif supprimé');});}

async function delClientTarifs(clientName){
  showConfirm(`Supprimer tous les tarifs de ${clientName} ?`,'',async()=>{
    const toDelete = D.tarifs.filter(t=>t.client===clientName);
    for(const t of toDelete) await fbDelete('tarifs',t._id);
    await loadAll();showToast(`Tarifs ${clientName} supprimés`);
  });
}
// ═══════════════════════════════════════════════════════════════════
// MARQUER LES COURSES COMME FACTURÉES (sceller la facture)
// Propose à l'utilisateur, après génération du PDF, de passer les courses
// de "terminee" à "facturee" + stocker la référence de facture. Cela
// garantit qu'elles ne seront PAS incluses dans une future facturation.
// ═══════════════════════════════════════════════════════════════════
function _proposerMarquerFacturees(inv) {
  if(!inv || !inv.courses || !inv.courses.length) return;
  // Si tous les courses sont déjà marquées facturée, inutile d'insister
  const aMarquer = inv.courses.filter(c => c.statut === 'terminee' || c.statut === 'noshow');
  if(!aMarquer.length) return;

  const msg = `✅ Facture ${inv.numFacture} générée.\n\n`
    + `Voulez-vous MARQUER les ${aMarquer.length} course(s) comme FACTURÉES ?\n\n`
    + `Si oui, elles ne pourront plus être incluses dans une future facture (évite les doubles facturations).\n\n`
    + `• Cliquez OK pour sceller la facture\n`
    + `• Cliquez Annuler si vous voulez d'abord vérifier le PDF`;
  if(!confirm(msg)) {
    showToast('ℹ️ Facture non scellée — les courses restent facturables. Repassez par "Générer PDF" quand vous êtes prêt.');
    return;
  }

  // Marquer en batch via Firebase multi-path update (rapide)
  (async () => {
    showToast(`Marquage de ${aMarquer.length} course(s)…`);
    const nowIso = new Date().toISOString();
    try {
      if(window.fbDB) {
        const updates = {};
        aMarquer.forEach(c => {
          updates['courses/'+c._id+'/statut'] = 'facturee';
          updates['courses/'+c._id+'/factureRef'] = inv.numFacture;
          updates['courses/'+c._id+'/factureAt'] = nowIso;
        });
        await window.fbDB.ref().update(updates);
      } else {
        for(const c of aMarquer) {
          await fbUpdate('courses', c._id, { statut:'facturee', factureRef:inv.numFacture, factureAt:nowIso });
        }
      }
      // Mettre à jour localement pour affichage immédiat
      aMarquer.forEach(c => {
        const local = D.courses.find(x => x._id === c._id);
        if(local) { local.statut = 'facturee'; local.factureRef = inv.numFacture; local.factureAt = nowIso; }
      });
      try { await addLog(`📄 Facture ${inv.numFacture} scellée — ${aMarquer.length} course(s) marquée(s) facturée(s) (${inv.clientName})`); } catch(e){}
      showToast(`✅ Facture ${inv.numFacture} scellée (${aMarquer.length} courses)`);
      await loadAll();
    } catch(e) {
      console.warn('Marquage facturée échoué:', e);
      showToast('Erreur marquage facturée — réessayez', true);
    }
  })();
}
window._proposerMarquerFacturees = _proposerMarquerFacturees;

function renderFact() {
  // Factures reçues des chauffeurs
  const tbFc = document.getElementById('tb-fac-ch');
  const fcCount = document.getElementById('fc-count');
  if(tbFc) {
    const facs = D.factures_chauffeurs || [];
    if(fcCount) fcCount.textContent = facs.length;
    if(!facs.length) {
      tbFc.innerHTML = `<tr><td colspan="8" class="t-empty"><i class="fas fa-file-invoice"></i><p>Aucune facture reçue</p></td></tr>`;
    } else {
      tbFc.innerHTML = facs.map(f=>`<tr>
        <td>${f.createdAt?new Date(f.createdAt).toLocaleDateString('fr-FR'):'—'}</td>
        <td>${E(f.chauffeur||'—')}</td>
        <td>${E(f.societe||'—')}</td>
        <td>${E(f.moisLabel||'—')}</td>
        <td style="text-align:center">${f.nbCourses||0}</td>
        <td style="font-weight:700;color:var(--gold)">${(f.totalTTC||0).toFixed(2)}€</td>
        <td style="font-size:10px;color:var(--muted)">${E(f.numFacture||'')}</td>
        <td><span class="bdg ${f.statut==='payee'?'bdg-green':'bdg-gold'}">${f.statut==='payee'?'Payée':'Reçue'}</span></td>
      </tr>`).join('');
    }
  }

  const s=document.getElementById('fac-s')?.value||'';
  const list=D.courses.filter(c=>['terminee','facturee','payee','noshow'].includes(c.statut)&&(!s||c.statut===s));
  const totalTTC=list.reduce((x,c)=>x+prixFacture(c),0);
  const totalHT=ht(totalTTC);
  const e1=document.getElementById('fac-ht');const e2=document.getElementById('fac-ttc');
  if(e1)e1.textContent=`HT : ${totalHT.toFixed(0)}€`;
  if(e2)e2.textContent=`TTC : ${totalTTC.toFixed(0)}€`;
  const tb=document.getElementById('tb-fac');if(!tb)return;
  if(!list.length){tb.innerHTML=`<tr><td colspan="11" class="t-empty"><i class="fas fa-file-invoice"></i><p>Aucune facture</p></td></tr>`;return;}
  let n=1;
  tb.innerHTML=list.map(c=>{
    const ttc=parseFloat(c.prix)||0;const htv=ht(ttc);const tva=ttc-htv;
    const num=`BL-${new Date().getFullYear()}-${String(n++).padStart(4,'0')}`;
    return`<tr>
      <td class="text-gold fw7 ff-syne" style="font-size:11px">${num}</td>
      <td><strong style="font-size:12px">${E(c.client||'—')}</strong></td>
      <td style="font-size:11px">${E(c.chauffeur||'—')}</td>
      <td style="font-size:10px">${fdt(c.datetime)}</td>
      <td>${tBdg(c.type)}</td>
      <td style="font-size:10px;max-width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${(c.depart||c.lieu||'').slice(0,18)}→${(c.arrivee||c.duree||'').slice(0,12)}</td>
      <td style="font-size:11px">${htv.toFixed(2)}€</td>
      <td style="font-size:11px;color:var(--muted2)">${tva.toFixed(2)}€</td>
      <td class="text-gold fw7">${ttc.toFixed(2)}€</td>
      <td>${sBdg(c.statut)}</td>
      <td>
        <button class="btn btn-ghost btn-xs" onclick="printFac('${c._id}','${num}')" aria-label="Imprimer"><i class="fas fa-print" aria-hidden="true"></i></button>
        ${(ttc>0 && !stripeCoursePayee(c)) ? `<button class="btn btn-ghost btn-xs" onclick="payLienCourse('${c._id}')" title="Lien de paiement par carte" aria-label="Lien de paiement"><i class="fas fa-credit-card" aria-hidden="true"></i></button>` : (c.paiement_mode==='carte_en_ligne' ? '<span title="Payé par carte en ligne" style="font-size:12px">💳✓</span>' : '')}
        <button class="btn btn-g btn-xs" onclick="updStatut('${c._id}','payee')" aria-label="Valider"><i class="fas fa-check" aria-hidden="true"></i></button>
      </td>
    </tr>`;
  }).join('');
}

// Infos société MOBILEA — utilisées dans les factures/reçus (objet SOC).
// (Cet objet était référencé mais jamais défini, ce qui faisait planter la
// génération de facture. Corrigé ici avec les informations réelles.)
const SOC = {
  nom: 'MOBILEA SARL',
  adresse: 'Bailly-Romainvilliers',
  cp: '77700',
  ville: 'Bailly-Romainvilliers',
  siret: '514 879 030',
  siren: '514 879 030',
  tva_num: 'FR',
  ape: '4932Z',
  dirigeant: 'MOBILEA SARL',
  site: 'mobilea.com'
};

window.printFac = function(id, num) {
  const c=D.courses.find(x=>x._id===id);if(!c)return;
  const ttc=parseFloat(c.prix)||0;const htv=ht(ttc);const tva=ttc-htv;
  openPrintableDoc(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Facture ${num}</title>
  <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Helvetica Neue',Arial,sans-serif;padding:40px;max-width:700px;margin:auto;color:#111;font-size:13px;line-height:1.6}
  .header{display:flex;justify-content:space-between;margin-bottom:28px;padding-bottom:18px;border-bottom:3px solid #c9a84c}
  .co{font-size:22px;font-weight:900;color:#c9a84c;letter-spacing:2px}.cb{font-size:10px;color:#666;text-transform:uppercase;letter-spacing:1px}
  .ca{font-size:11px;color:#555;margin-top:6px;line-height:1.5}.cl{font-size:10px;color:#888;margin-top:3px}
  .fi{text-align:right}.fn{font-size:18px;font-weight:700;margin-bottom:4px}.fd{font-size:12px;color:#555}
  .cb2{background:#f8f7f4;border-radius:6px;padding:12px 16px;margin-bottom:20px;border-left:4px solid #c9a84c}
  .st{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#888;margin-bottom:6px}
  table{width:100%;border-collapse:collapse}th{background:#1a1a1a;color:#fff;padding:8px 11px;text-align:left;font-size:11px}
  td{padding:9px 11px;border-bottom:1px solid #eee;font-size:12px}
  .tot{margin-left:auto;width:260px;margin-top:14px}.tr{display:flex;justify-content:space-between;padding:5px 0;font-size:12px}
  .tr.total{font-size:16px;font-weight:700;color:#c9a84c;border-top:2px solid #c9a84c;padding-top:8px;margin-top:4px}
  .men{margin-top:24px;padding:10px 14px;background:#f8f7f4;border-radius:4px;font-size:10px;color:#888;line-height:1.6}
  .footer{margin-top:20px;padding-top:12px;border-top:1px solid #eee;text-align:center;font-size:10px;color:#aaa}</style></head><body>
  <div class="header">
    <div><div class="co">MOBILEA</div><div class="cb">by MOBILEA — Chauffeur Privé</div>
    <div class="ca">${SOC.adresse}<br>${SOC.cp} ${SOC.ville}<br>${SOC.site}</div>
    <div class="cl">SIRET : ${SOC.siret} | N° TVA : ${SOC.tva_num}<br>Code APE : ${SOC.ape} — ${SOC.dirigeant}</div></div>
    <div class="fi"><div class="fn">FACTURE ${num}</div><div class="fd">Émise le ${new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'long',year:'numeric'})}</div><div class="fd" style="margin-top:6px">Prestation : ${fdt(c.datetime)}</div></div>
  </div>
  <div class="cb2"><div class="st">Facturé à</div><div style="font-size:15px;font-weight:700">${E(c.client||'—')}</div>${c.tel?`<div style="font-size:12px;color:#555">${E(c.tel)}</div>`:''}</div>
  <div class="st">Détail de la prestation</div>
  <table><thead><tr><th>Description</th><th>Détails</th><th>Montant HT</th></tr></thead>
  <tbody><tr>
    <td><strong>Transport VTC — ${c.type==='mad'?'Mise à disposition':'Transfert'}</strong><br><span style="font-size:11px;color:#666">${vI(c.vehicule)}</span></td>
    <td style="font-size:11px">${c.type==='mad'?`Lieu : ${E(c.lieu||'—')}<br>Durée : ${E(c.duree||'—')}`:
    `Départ : ${E(c.depart||'—')}<br>Arrivée : ${E(c.arrivee||'—')}`}
    ${c.vol?`<br>Vol : ${E(c.vol)}`:''}
    <br>Passagers : ${c.pax||1} | Chauffeur : ${E(c.chauffeur||'—')}</td>
    <td><strong>${htv.toFixed(2)} €</strong></td>
  </tr></tbody></table>
  <div class="tot">
    <div class="tr"><span>Sous-total HT</span><span>${htv.toFixed(2)} €</span></div>
    <div class="tr"><span>TVA 10%</span><span>${tva.toFixed(2)} €</span></div>
    <div class="tr total"><span>TOTAL TTC</span><span>${ttc.toFixed(2)} €</span></div>
  </div>
  ${(()=>{ try { const r = co2Course(c); return r && r.kg != null ? `<div style="margin-top:14px;padding:8px 12px;border-left:4px solid #16a34a;background:#f0fdf4;border-radius:4px;font-size:11px;color:#14532d">🌱 Impact carbone de ce transfert : <b>${co2Fmt(r.kg)} CO₂e</b> pour ${String(r.km).replace('.',',')} km client à bord (facteurs ADEME).</div>` : ''; } catch(e){ return ''; } })()}
  <div class="men">TVA applicable selon l'article 259 A du CGI — Transport de personnes (taux 10%).<br>
  Pénalités de retard au taux légal + indemnité forfaitaire 40€ (art. L.441-6 Code de commerce). Pas d'escompte pour paiement anticipé.</div>
  <div class="footer">${SOC.nom} SASU — SIRET ${SOC.siret}<br>${SOC.adresse}, ${SOC.cp} ${SOC.ville} — ${SOC.site}</div>
  </body></html>`);
};

// ── ANIMATION DU COMPTEUR D'ATTENTE ─────────────────────────────────────────
// Met a jour le temps affiche toutes les 10 s en modifiant UNIQUEMENT le texte
// des blocs .attente-live. On ne re-rend pas les cartes : cela ferait perdre le
// contenu des champs de saisie (note dispatch, heure d'atterrissage).
function majCompteursAttente() {
  const blocs = document.querySelectorAll('.attente-live');
  if(!blocs.length) return;
  const maintenant = Date.now();
  blocs.forEach(b => {
    const debut = parseInt(b.getAttribute('data-debut'));
    const franchise = parseInt(b.getAttribute('data-franchise')) || 25;
    if(isNaN(debut)) return;
    const min = Math.max(0, Math.floor((maintenant - debut) / 60000));
    const h = Math.floor(min / 60), m = min % 60;
    const affich = h ? (h + 'h' + String(m).padStart(2,'0')) : (min + ' min');
    const elVal = b.querySelector('.attente-val');
    const elInfo = b.querySelector('.attente-info');
    if(elVal) elVal.textContent = affich;
    if(elInfo) {
      const tranchesEnCours = Math.ceil((min - franchise) / 30);
      if(min < franchise || tranchesEnCours <= 0) {
        // Franchise non encore facturable : soit on est dedans, soit on est
        // exactement au seuil (aucune tranche entamee).
        const reste = Math.max(0, franchise - min);
        elInfo.textContent = reste > 0
          ? 'Franchise : ' + reste + ' min restante' + (reste>1?'s':'') + ' avant facturation'
          : 'Franchise atteinte — facturation dès la minute suivante';
        elInfo.style.color = '#5f6368';
        b.style.background = '#eef6ff'; b.style.borderColor = '#93c5fd';
        if(elVal) elVal.style.color = '#1e5eff';
      } else {
        // Au-dela de la franchise : 24 € par tranche de 30 min entamee.
        const tranches = Math.ceil((min - franchise) / 30);
        elInfo.textContent = 'Franchise dépassée · ' + tranches + ' tranche' + (tranches>1?'s':'') + ' = ' + (tranches*24) + '€ pour vous';
        elInfo.style.color = '#b45309';
        b.style.background = '#fff8ed'; b.style.borderColor = '#f0c674';
        if(elVal) elVal.style.color = '#b45309';
      }
    }
  });
}
// Un seul intervalle pour toute la page, demarre une fois.
if(!window._attenteInterval) {
  window._attenteInterval = setInterval(majCompteursAttente, 10000);
}

window.driverNoShow = async function(id) {
  if(!confirm('Marquer comme No-show ?')) return;
  await driverUpd(id, 'noshow', null);
};

// Déblocage "fantôme" : quand une course bloquante n'existe plus dans Firebase
// mais est encore dans le cache local, on la vire de D.courses + on vide le
// cache + on force un re-fetch. Si la course existe VRAIMENT dans Firebase,
// elle reviendra après le re-fetch et il faudra l'ouvrir pour la terminer.
window.driverForceUnblock = async function(id) {
  if(!confirm('Débloquer cette course ?\n\nÀ utiliser SEULEMENT si la course n\'existe plus ou est bloquée depuis trop longtemps. Si elle existe encore côté dispatch, elle reviendra après rafraîchissement.')) return;
  try {
    // 1. Retirer de D.courses en mémoire (effet immédiat)
    D.courses = (D.courses||[]).filter(x => x._id !== id);
    // 2. Vider le cache localStorage (fbcache_*)
    try { Object.keys(localStorage).filter(k => k.indexOf('fbcache_') === 0).forEach(k => localStorage.removeItem(k)); } catch(e) {}
    try { _fbCache.clear(); } catch(e) {}
    // 3. Essayer de forcer la terminaison côté Firebase (au cas où elle existe)
    try { await fbUpdate('courses', id, { statut:'terminee', termineeLe:new Date().toISOString(), termineePar:'auto-unblock' }); } catch(e) {}
    showToast && showToast('✓ Course débloquée');
    // 4. Re-rendre immédiatement + re-fetcher en arrière-plan
    try { renderMesCourses(); } catch(e){}
    try { if(typeof loadAll === 'function') await loadAll(); renderMesCourses(); } catch(e){}
  } catch(e) {
    showToast && showToast('Erreur : ' + (e && e.message || e), true);
  }
};



// ══════════════════════════════════════════
// RAPPELS AUTOMATIQUES
// ══════════════════════════════════════════
async function checkRappels() {
  const now = new Date();
  // Horaires de rappel configurés (minutes avant la course). Défaut : 120 + 60.
  const offsets = (Array.isArray(window._rappelOffsets) && window._rappelOffsets.length) ? window._rappelOffsets : [120, 60];
  // On regarde toutes les courses a venir attribuees/acceptees + nouvelles.
  const courses = D.courses.filter(c=>['nouvelle','attribuee','acceptee','en_attente','offre_ouverte'].includes(c.statut)&&c.datetime);
  for(const c of courses) {
    const dt = new Date(c.datetime);
    const diffMin = (dt-now)/60000;
    const _remDrvId = c.chauffeur ? getChauffeurIdByName(c.chauffeur) : null;

    // ── RAPPELS STANDARD (2h / 1h avant) ──────────────────────────────────
    for(const O of offsets) {
      // Fenêtre de ±5 min autour de l'échéance (la boucle tourne toutes les 5 min).
      if(diffMin <= (O-5) || diffMin >= (O+5)) continue;
      const flag = 'rappel_'+O+'_env';
      if(c[flag]) continue;
      const titre = `⏰ Course dans ${_fmtOffset(O)} — ${E(c.chauffeur||'À assigner')}`;
      const corps = `${E(c.ref||'')} | ${E(c.client)} | ${fdt(c.datetime)} | ${E(c.depart||c.lieu||'')}`;
      // Rappel au CHAUFFEUR concerné (s'il est assigné)…
      if(_remDrvId){ try { await sendPushNotification(titre, corps, null, [_remDrvId]); } catch(e){} }
      // …ET toujours au dispatch/admin.
      try { await sendPushNotification(titre, corps, null, null, { key:'role', value:'staff' }); } catch(e){}
      const upd = {}; upd[flag] = true;
      await fbUpdate('courses', c._id, upd);
      await addLog(`Rappel ${_fmtOffset(O)} envoyé : ${E(c.client)} à ${fdt(c.datetime)}`, c._id);
    }

    // ── K : COURSE IMMINENTE (15 min avant) ───────────────────────────────
    // Rappel final au chauffeur et au dispatch.
    if(diffMin > 10 && diffMin < 20 && !c.rappel_15_env) {
      const titre = `🔥 Départ imminent — ${E(c.chauffeur||'À assigner')}`;
      const corps = `${E(c.client)} | ${fdt(c.datetime)} | ${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')}`;
      if(_remDrvId){ try { await sendPushNotification(titre, corps, null, [_remDrvId]); } catch(e){} }
      try { await sendPushNotification(titre, corps, null, null, { key:'role', value:'staff' }); } catch(e){}
      try { await fbUpdate('courses', c._id, { rappel_15_env: true }); } catch(e){}
      try { await addLog(`🔥 Rappel 15 min envoyé : ${E(c.client)} à ${fdt(c.datetime)}`, c._id); } catch(e){}
    }

    // ── A : CHAUFFEUR EN RETARD (15 min avant pickup, pas encore en_route) ─
    // Dispatch alerté pour pouvoir réagir / appeler le chauffeur.
    if(diffMin > 10 && diffMin < 20 && c.chauffeur && c.statut !== 'en_route' && c.statut !== 'sur_place' && c.statut !== 'onboard' && c.statut !== 'depose' && c.statut !== 'terminee' && !c.rappel_retard_env) {
      const titre = `⚠️ Chauffeur en retard — ${E(c.chauffeur)}`;
      const corps = `${E(c.chauffeur)} n'est pas encore en route pour ${E(c.client)} (${fdt(c.datetime)}) — appelle-le`;
      try { await sendPushNotification(titre, corps, null, null, { key:'role', value:'staff' }); } catch(e){}
      try { await fbUpdate('courses', c._id, { rappel_retard_env: true }); } catch(e){}
      try { await addLog(`⚠️ Alerte retard envoyée au dispatch : ${E(c.chauffeur)} / ${E(c.client)}`, c._id); } catch(e){}
    }

    // ── B : COURSE J-24h SANS CHAUFFEUR ────────────────────────────────────
    // Dispatch alerté le jour avant pour qu'il attribue à temps.
    if(diffMin > 23*60 && diffMin < 25*60 && !c.chauffeur && !c.rappel_j24_env) {
      const titre = `📅 Course demain sans chauffeur`;
      const corps = `${E(c.client)} — ${fdt(c.datetime)} | ${E(c.depart||c.lieu||'')} → ${E(c.arrivee||c.duree||'')} — à assigner`;
      try { await sendPushNotification(titre, corps, null, null, { key:'role', value:'staff' }); } catch(e){}
      try { await fbUpdate('courses', c._id, { rappel_j24_env: true }); } catch(e){}
      try { await addLog(`📅 Alerte J-24h course non attribuée : ${E(c.client)}`, c._id); } catch(e){}
    }
  }
}

// ── J : FÉLICITATIONS HEBDO AU CHAUFFEUR (dimanche soir, 10+ courses) ─────
async function checkFelicitationsHebdo() {
  try {
    const now = new Date();
    // Dimanche = 0, on tourne entre 19h et 22h
    if(now.getDay() !== 0 || now.getHours() < 19 || now.getHours() >= 22) return;
    // Clé semaine : YYYY-Www pour éviter doublons
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const weekNum = Math.ceil(((now - yearStart) / 86400000 + yearStart.getDay() + 1) / 7);
    const semaineKey = now.getFullYear() + '-S' + String(weekNum).padStart(2, '0');
    // Si deja envoye cette semaine, skip
    try {
      const dejaEnvoye = await fbGet('settings/felicitations_hebdo/' + semaineKey);
      if(dejaEnvoye) return;
    } catch(e){}
    // Debut de semaine (lundi 00:00)
    const dLundi = new Date(now);
    const dayOffset = (dLundi.getDay() + 6) % 7; // 0 pour lundi
    dLundi.setDate(dLundi.getDate() - dayOffset);
    dLundi.setHours(0, 0, 0, 0);
    // Fin de semaine (dimanche 23:59)
    const dDimanche = new Date(dLundi); dDimanche.setDate(dDimanche.getDate() + 6); dDimanche.setHours(23, 59, 59, 999);
    // Compter par chauffeur
    const parChauffeur = {};
    for(const c of (D.courses||[])) {
      if(c.statut !== 'terminee' || !c.chauffeur || !c.datetime) continue;
      const dt = new Date(c.datetime);
      if(dt < dLundi || dt > dDimanche) continue;
      parChauffeur[c.chauffeur] = (parChauffeur[c.chauffeur] || 0) + 1;
    }
    // Envoyer aux chauffeurs qui atteignent 10+
    const envoyes = [];
    for(const nom in parChauffeur) {
      if(parChauffeur[nom] < 10) continue;
      const drvId = getChauffeurIdByName(nom);
      if(!drvId) continue;
      const titre = `🏆 Bravo ${nom.split(' ')[0]} !`;
      const corps = `${parChauffeur[nom]} courses terminées cette semaine — chapeau 👏 Bonne semaine prochaine !`;
      try { await sendPushNotification(titre, corps, null, [drvId]); envoyes.push(nom + ' (' + parChauffeur[nom] + ')'); } catch(e){}
    }
    // Marquer la semaine comme envoyée
    try { await fbUpdate('settings/felicitations_hebdo', { [semaineKey]: { at: now.toISOString(), envoyes: envoyes } }); } catch(e){}
    if(envoyes.length) try { await addLog(`🏆 Félicitations hebdo envoyées à ${envoyes.length} chauffeur(s) : ${envoyes.join(', ')}`); } catch(e){}
  } catch(e) { console.warn('checkFelicitationsHebdo:', e); }
}
// Démarre la vérif félicitations toutes les 30 min (dimanche soir uniquement)
setInterval(checkFelicitationsHebdo, 30 * 60 * 1000);

// Start rappel check every 5 minutes
setInterval(checkRappels, 5*60*1000);

// ══════════════════════════════════════════
// PORTAIL CLIENT
// ══════════════════════════════════════════

// NOUVELLE connexion client : email + mot de passe (Firebase Auth)
// ══════════════════════════════════════════
// CLIENTS DES GÉRANTS : même espace que les partenaires MOBILEA, au nom du
// gérant, limité aux transferts du client (champ gClient = sa clé).
// ══════════════════════════════════════════
function gcEntree() { try { return (new URLSearchParams(location.search).get('gc') || '').trim().slice(0, 120); } catch (e) { return ''; } }
function gcActif() { return !!(SESSION && SESSION.isGClient); }
window.gcActif = gcActif;
function gcStyle() {
  try { document.documentElement.classList.add('gc-mode'); document.documentElement.classList.toggle('gc-part', !!(SESSION && SESSION.isGClient && SESSION.gcPart === true)); document.documentElement.classList.toggle('gc-carte', !!(SESSION && SESSION.isGClient && SESSION.gcPart === true && SESSION.gcCarte === true)); } catch (e) {}
  if (document.getElementById('gc-style')) return;
  const st = document.createElement('style');
  st.id = 'gc-style';
  // c73 : pour un client particulier (gc-part), reste caché : code promo.
  // c75 : « Modifier » s'affiche pour lui — sa modification part en demande à son gérant (portail-client.js).
  // c74 : payer par carte, cartes enregistrées et pourboire par carte s'affichent quand la carte est proposée (gc-carte).
  const _sel = function (liste, prefixe) { return liste.map(function (f) { return prefixe + ' [onclick*="' + f + '("]'; }).join(','); };
  const cache = _sel(['clPourboire','openDriverChatFromClient','generateCourseReceipt','clNoterChauffeur','clPartagerCourse','openCancelCourseModal'], 'html.gc-mode:not(.gc-part)')
    + ',' + _sel(['clPayerCourse','retryStripePayment'], 'html.gc-mode:not(.gc-carte)') + ',' + _sel(['openEditBooking'], 'html.gc-mode:not(.gc-part)') + ',html.gc-mode:not(.gc-carte) #tip-carte';
  st.textContent = [
    'html.gc-mode:not(.gc-part) [data-p="messagerie"],html.gc-mode:not(.gc-carte) [data-p="clientcartes"],html.gc-mode:not(.gc-part) [data-p="clientprofil"]{display:none!important}',
    'html.gc-mode:not(.gc-part) #page-clientportal button[onclick^="gp(\'messagerie\'"]{display:none!important}',
    cache + '{display:none!important}',
    'html.gc-mode:not(.gc-prix) #cb-prix-estimate,html.gc-mode:not(.gc-prix) #cb-prix-detail,html.gc-mode:not(.gc-prix) #cb-recap-prix{display:none!important}',
    'html.gc-mode #cb-prix-wrap,html.gc-mode #cb-final-prix,html.gc-mode #cb-paiement-wrap,html.gc-mode #cb-promo,html.gc-mode #cb-promo-res{display:none!important}',
    'html.gc-mode #cl-tab-signup{display:none!important}',
    // c17 : les cartes véhicule affichaient les tarifs publics MOBILEA au client d'un gérant (prix qui ne sont pas les siens).
    // 17/12/2026 : avec les tarifs de son gérant (classe gc-prix), le client voit les prix de SON gérant.
    'html.gc-mode:not(.gc-prix) [id^="veh-"][id$="-prix"]{display:none!important}'
  ].join('\n');
  (document.head || document.body).appendChild(st);
}
function gcMarque(soc, tel) {
  soc = String(soc || '').trim();
  if (!soc) return;
  gcStyle();
  const txt = function (sel, t) { document.querySelectorAll(sel).forEach(function (e) { e.textContent = t; }); };
  txt('#login .llogo .brand', soc.toUpperCase());
  txt('#login .llogo .sub', 'Espace client');
  txt('.sb-brand', soc.toUpperCase());
  txt('.sb-sub', 'Espace client');
  try {
    const ld = document.querySelectorAll('#loading > div:not(.ld-ring)');
    if (ld[0]) ld[0].textContent = soc.toUpperCase();
    if (ld[1]) ld[1].textContent = 'Espace client';
  } catch (e) {}
  const pied = document.getElementById('rgpd-login-footer');
  if (pied) pied.textContent = 'Espace client de ' + soc + ' · Données hébergées en Europe · Conforme RGPD';
  try {
    const note = document.getElementById('cl-partenaire-note');
    if (note) note.innerHTML = '📝 Votre accès est créé par <b>' + E(soc) + '</b>. Pour toute question, contactez-les directement.';
  } catch (e) {}
  // Bandeau « Assistance 24h/24 » : le numéro du gérant (sinon on le masque).
  try {
    document.querySelectorAll('a[href^="tel:0033164395554"],a[data-gc-tel]').forEach(function (a) {
      const num = String(tel || '').replace(/[^\d+]/g, '');
      if (!num) { a.style.display = 'none'; return; }
      a.setAttribute('data-gc-tel', '1');
      a.href = 'tel:' + num;
      if (a.style.display === 'none') a.style.display = 'flex';
      const zone = a.querySelectorAll(':scope > div')[1];
      const l = zone ? zone.children : [];
      if (l[0]) l[0].textContent = 'Une question sur un transfert ?';
      if (l[1]) l[1].textContent = 'Appelez ' + soc + ' : ' + tel;
    });
  } catch (e) {}
  try { document.title = soc + ' — Espace client'; } catch (e) {}
}
function gcAccueil() {
  // Adresse web de Black Limousine : l'habillage est déjà fait par la marque ; on reprend seulement l'e-mail du lien.
  if (typeof estMarqueBLWeb === 'function' && estMarqueBLWeb()) {
    try {
      const em = (new URLSearchParams(location.search).get('e') || '').trim().slice(0, 100);
      const el = document.getElementById('cl-login-email');
      if (em && el && !el.value) el.value = em;
    } catch (e) {}
    return;
  }
  const s = gcEntree();
  if (!s) return;
  gcMarque(s, '');
  setTimeout(function () { gcMarque(s, ''); }, 200);
  try {
    const em = (new URLSearchParams(location.search).get('e') || '').trim().slice(0, 100);
    const el = document.getElementById('cl-login-email');
    if (em && el && !el.value) el.value = em;
  } catch (e) {}
}
window.gcAccueil = gcAccueil;
function gcAppliquer() { if (gcActif()) { gcMarque(SESSION.socNom || gcEntree(), SESSION.socTel || ''); try { gcTypeActualiser(); } catch (e) {} try { gcCarteActualiser(); } catch (e) {} } }
window.gcAppliquer = gcAppliquer;
// c73 (31/12/2026) : un client PARTICULIER d'un gérant a la même application que le client particulier MOBILEA.
// C'est le gérant qui décide (type « Particulier » de la fiche client, déposé dans le paquet de tarifs : champ part).
// Paquet ancien, sans ce champ : particulier quand le nom du client est celui de la personne (inscription libre).
function gcEstParticulier(acces) {
  try {
    const t = acces && acces.tarifs;
    if (t && typeof t.part === 'boolean') return t.part;
    const n = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ').toUpperCase(); };
    const cn = n(acces && acces.clientNom), p = n(acces && acces.prenom), nm = n(acces && acces.nom);
    return !!cn && !!(p || nm) && (cn === (p + ' ' + nm).trim() || cn === (nm + ' ' + p).trim());
  } catch (e) { return false; }
}
// Session déjà ouverte (avant c73, ou fiche changée par le gérant) : on relit la fiche d'accès une fois au démarrage.
async function gcTypeActualiser() {
  try {
    if (!gcActif() || !SESSION.uid) return;
    const moi = SESSION.uid;
    if (window._gcTypeFait === moi || window._gcTypeEnCours) return;     // une lecture réussie par compte et par lancement
    window._gcTypeEnCours = true;
    let acces = null;
    try {
      const r = await fetch(`${FB_URL}/gclient_acces/${encodeURIComponent(moi)}.json${authParam(await getAuthToken())}`, { cache: 'no-store' });
      if (r.ok) acces = await r.json();
    } finally { window._gcTypeEnCours = false; }
    if (!acces || !acces.cle || !SESSION || SESSION.uid !== moi || !SESSION.isGClient) return;     // lecture manquée : nouvel essai au prochain chargement
    window._gcTypeFait = moi;
    const part = gcEstParticulier(acces);
    if (part === (SESSION.gcPart === true)) { if (SESSION.gcPart === undefined) { SESSION.gcPart = part; try { localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); } catch (e) {} } return; }
    SESSION.gcPart = part;
    try { localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); } catch (e) {}
    try { gcStyle(); } catch (e) {}
    try { if (typeof clGPSync === 'function') clGPSync(); } catch (e) {}
    try { await loadAll(); } catch (e) {}
    try { if (typeof renderClientPortal === 'function') renderClientPortal(); } catch (e) {}
  } catch (e) {}
}
window.gcTypeActualiser = gcTypeActualiser;
// Prix des transferts d'un client particulier de gérant : rangés hors du transfert (gclient_prix), lecture seule.
async function gcPrixCharger() {
  if (!(SESSION && SESSION.gcPart && SESSION.gcle)) { window._gcPrixCourses = null; return; }
  try {
    const r = await fetch(`${FB_URL}/gclient_prix/${encodeURIComponent(SESSION.gcle)}.json${authParam(await getAuthToken())}`);
    if (!r.ok) return;
    const d = await r.json(), o = {};
    Object.keys((d && typeof d === 'object') ? d : {}).forEach(function (k) { const p = parseFloat(d[k] && d[k].prix); if (p > 0) o[k] = p; });
    window._gcPrixCourses = o;
  } catch (e) {}
}
// c74 (31/12/2026) : carte bancaire pour le client PARTICULIER d'un gérant (compte Stripe MOBILEA, décision du 30/12).
// C'est le service de paiement qui dit si la carte est proposée (société du gérant autorisée). Tant qu'il n'a pas répondu
// « oui », rien ne change. Sa réponse est gardée dans la session ; une réponse « non » retire les fonctions carte.
async function gcCarteActualiser() {
  try {
    if (!gcActif() || SESSION.gcPart !== true || !SESSION.uid || typeof stripeApi !== 'function') return;
    const moi = SESSION.uid;
    if (window._gcCarteFait === moi || window._gcCarteEnCours) return;                       // une réponse par compte et par lancement
    const dernier = window._gcCarteEssai;
    if (dernier && dernier.uid === moi && Date.now() - dernier.le < 600000) return;          // service muet ou ancien : nouvel essai dans 10 min
    window._gcCarteEnCours = true; window._gcCarteEssai = { uid: moi, le: Date.now() };
    let r = null;
    try { r = await stripeApi('/carte-client', {}); } finally { window._gcCarteEnCours = false; }
    if (!r || !SESSION || SESSION.uid !== moi || !SESSION.isGClient) return;
    const ancien = /^Not found$|non installé/.test(String(r.error || ''));      // service de paiement d'avant (sans cette fonction) : pas de carte
    if (r.ok !== true && !ancien) return;                                        // panne : on garde l'affichage, nouvel essai dans 10 min
    if (r.ok === true) window._gcCarteFait = moi;                                // service d'avant : nouvel essai dans 10 min (il peut être mis à jour entre-temps)
    const carte = r.ok === true && r.carte === true;
    if (carte === (SESSION.gcCarte === true)) return;
    SESSION.gcCarte = carte;
    try { localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); } catch (e) {}
    try { gcStyle(); } catch (e) {}
    try { if (typeof renderClientPortal === 'function') renderClientPortal(); } catch (e) {}
  } catch (e) {}
}
window.gcCarteActualiser = gcCarteActualiser;
// Connexion d'un client de gérant (rôle « client_gerant » + fiche d'accès).
async function gcSession(firebaseUid, email) {
  const tok = await getAuthToken();
  let role = null, acces = null;
  try { const r = await fetch(`${FB_URL}/roles/${firebaseUid}.json${authParam(tok)}`); role = r.ok ? await r.json() : null; } catch (e) {}
  if (role !== 'client_gerant') return null;
  try { const r = await fetch(`${FB_URL}/gclient_acces/${firebaseUid}.json${authParam(tok)}`); acces = r.ok ? await r.json() : null; } catch (e) {}
  if (!acces || !acces.cle || !acces.gerant) return null;
  const nom = `${acces.prenom || ''} ${acces.nom || ''}`.trim();
  return {
    role: 'client', isPartenaire: true, isGClient: true, partenaireUid: null,
    gcPart: gcEstParticulier(acces),          // c73 : client particulier → même application que le client MOBILEA
    gcle: String(acces.cle), gerantUid: String(acces.gerant),
    name: nom || String(email || '').split('@')[0],
    uid: firebaseUid, societe: String(acces.clientNom || nom || 'Mon espace'),
    email: email, type: 'partner', source: 'client_gerant',
    socNom: String(acces.soc || ''), socTel: String(acces.socTel || ''), socEmail: String(acces.socEmail || '')
  };
}
// Transferts du client du gérant : seule lecture autorisée par les règles.
async function fbGetCoursesGClient() {
  if (!gcActif() || !SESSION.gcle) return [];
  try {
    const token = await getAuthToken();
    const p = new URLSearchParams();
    if (token) p.set('auth', token);
    p.set('orderBy', JSON.stringify('gClient'));
    p.set('equalTo', JSON.stringify(SESSION.gcle));
    const r = await fetch(`${FB_URL}/courses.json?${p.toString()}`);
    if (!r.ok) throw new Error('lecture gClient refusée: ' + r.status);
    const d = await r.json();
    return d ? Object.entries(d).map(([k, v]) => ({ _id: k, ...v })) : [];
  } catch (e) {
    console.log('[client gérant] lecture courses échouée:', e);
    return null;
  }
}

window.doClientLogin = async function() {
  const email = (document.getElementById('cl-login-email')?.value||'').trim();
  const pass = document.getElementById('cl-login-pass').value;
  const err = document.getElementById('cl-err');
  err.style.color = '';
  err.textContent = '';
  if(!email||!pass){err.textContent='Email et mot de passe requis';return;}

  // Rate limiting (Worker Cloudflare + fallback local)
  const rl = await checkLoginRateLimit('client_'+email);
  if(rl.blocked) { err.textContent = rl.message || `Trop de tentatives. Réessayez dans ${Math.ceil(rl.waitSec/60)} min.`; logSecurityEvent('login_blocked',{role:'client',email}); return; }

  let tries = 0;
  while(!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
  if(!window.fbAuth){err.textContent='Service indisponible';return;}
  try {
    await window.fbAuth.signInWithEmailAndPassword(email, pass);
  } catch(e) {
    const rec = await recordLoginAttempt('client_'+email);
    logSecurityEvent('login_failed',{role:'client',email,error:e.code});
    if(rec && rec.blocked) { err.textContent = rec.message || 'Trop de tentatives. Réessayez plus tard.'; return; }
    if(e.code==='auth/invalid-credential'||e.code==='auth/wrong-password'||e.code==='auth/user-not-found') err.textContent = (rec && rec.warning) ? ('Email ou mot de passe incorrect. ' + rec.warning) : 'Email ou mot de passe incorrect';
    else if(e.code==='auth/too-many-requests') err.textContent='Trop de tentatives. Réessayez plus tard.';
    else err.textContent='Erreur de connexion. Vérifiez vos identifiants.';
    return;
  }
  clearLoginAttempts('client_'+email); // efface le compteur rate-limit
  // Récupérer l'UID Firebase Auth — identifiant UNIQUE et infalsifiable
  const firebaseUser = window.fbAuth.currentUser;
  const firebaseUid = firebaseUser?.uid;

  if(!firebaseUid) {
    err.textContent = 'Erreur d\'authentification. Réessayez.';
    await window.fbAuth.signOut();
    return;
  }

  // Chercher le profil STRICTEMENT par UID Firebase Auth
  // L'UID est attribué par Firebase et ne peut pas appartenir à quelqu'un d'autre
  // Lecture CIBLÉE de son propre profil (par UID, sinon par l'email du compte
  // Firebase) : les règles RTDB n'autorisent plus la lecture de toute la liste.
  // Client d'un gérant : session « partenaire » cloisonnée sur ses transferts.
  try {
    const _gs = await gcSession(firebaseUid, (firebaseUser.email || email));
    if (_gs) { SESSION = _gs; localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true); startApp(); return; }
  } catch (e) { console.warn('[client gérant] session:', e); }
  const _blWeb = (typeof estMarqueBLWeb === 'function' && estMarqueBLWeb());
  if (gcEntree() || _blWeb) {
    await window.fbAuth.signOut();
    err.textContent = _blWeb ? 'Ce compte n\'a pas d\'espace client Black Limousine. Chauffeur ou gérant : utilisez l\'onglet « Chauffeur / Gérant ».' : 'Ce compte n\'a pas accès à cet espace client.';
    return;
  }
  const byUid = await fbQueryEq('client_accounts', 'uid', firebaseUid) || [];
  let found = byUid.find(a => a.uid === firebaseUid);

  // Si pas d'UID dans le profil (compte ancien) — vérifier l'email ET mettre à jour l'UID
  if(!found) {
    const accounts = await fbQueryEq('client_accounts', 'email', (firebaseUser.email || email).toLowerCase()) || [];
    const byEmail = accounts.filter(a => (a.email||'').toLowerCase() === email.toLowerCase());
    if(byEmail.length === 1) {
      // Un seul compte avec cet email — safe de l'associer
      found = byEmail[0];
      // Rattacher l'UID Firebase au profil pour accélérer les prochaines
      // connexions. Cette écriture n'est autorisée QUE pour l'admin (règles
      // RTDB) : côté client/partenaire elle est normalement refusée, ce qui
      // est sans conséquence (la session utilise déjà firebaseUid). On l'effectue
      // donc en DIRECT et EN SILENCE — un refus (401) ne doit jamais remonter
      // à l'utilisateur ni afficher de toast.
      try {
        const _tok = await getAuthToken();
        fetch(`${FB_URL}/client_accounts/${found._id}.json${authParam(_tok)}`, {
          method:'PATCH', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ uid: firebaseUid })
        }).then(()=>{}).catch(()=>{}); // refus éventuel ignoré volontairement
        found.uid = firebaseUid; // reflet local, que l'écriture serveur ait abouti ou non
      } catch(e) { /* silencieux */ }
    } else if(byEmail.length > 1) {
      // Plusieurs comptes avec le même email — situation anormale, bloquer
      err.textContent = 'Erreur de compte. Contactez le support ' + nomMarque() + '.';
      await window.fbAuth.signOut();
      return;
    }
  }

  if(!found) {
    // SÉCURITÉ : aucun profil client pour cet UID. On ne crée JAMAIS de compte
    // automatiquement — sinon un chauffeur (ou autre rôle) dont les identifiants
    // Firebase sont valides pourrait se connecter côté client et se voir créer
    // un profil à la volée. On vérifie qu'il ne s'agit pas d'un autre rôle,
    // on le déconnecte, et on refuse l'accès.
    let autreRole = '';
    try {
      const chauffeurs = await fbGet('chauffeurs') || [];
      if(chauffeurs.some(ch => ch.uid === firebaseUid || (ch.email||'').toLowerCase() === email.toLowerCase())) autreRole = 'chauffeur';
      if(!autreRole) {
        const staff = await fbGet('users') || [];
        if(staff.some(u => u.uid === firebaseUid || (u.email||'').toLowerCase() === email.toLowerCase())) autreRole = 'staff';
      }
    } catch(e) {}
    await window.fbAuth.signOut();
    if(autreRole === 'chauffeur') {
      err.textContent = 'Ce compte est un compte chauffeur. Connectez-vous depuis l\'application chauffeur, pas l\'espace client.';
    } else if(autreRole === 'staff') {
      err.textContent = 'Ce compte n\'est pas un compte client.';
    } else {
      err.textContent = 'Aucun compte client associé à ces identifiants. Contactez ' + nomMarque() + '.';
    }
    logSecurityEvent('login_wrong_portal', { attempted:'client', email, detectedRole:autreRole||'inconnu' });
    return;
  }

  // Un compte PARTENAIRE est un client_accounts avec type:'partner'. Il partage
  // le portail client (rendu, création, filtrage) mais est cloisonné côté serveur
  // par les règles RTDB (roles/<uid> === 'partenaire' + query sur partenaireUid).
  const estPartenaire = (found.type === 'partner') && found.source !== 'auto_inscription';

  // Construire la SESSION avec l'UID Firebase comme identifiant principal
  SESSION = {
    role: 'client',
    isPartenaire: estPartenaire,
    partenaireUid: estPartenaire ? firebaseUid : null,
    name: `${found.prenom||''} ${found.nom||''}`.trim() || email.split('@')[0],
    uid: firebaseUid, // TOUJOURS l'UID Firebase Auth — jamais autre chose
    societe: found.societe || `${found.prenom||''} ${found.nom||''}`.trim(),
    email: email,
    type: found.type || 'particulier',
    source: found.source || '',
    profileId: found._id, // ID du document Firestore pour les mises à jour
    // Agent sécurité d'un client : consultation seule des transferts de SON site.
    isSecurite: found.type === 'securite',
    siteId: found.type === 'securite' ? (found.siteId || null) : null,
  };

  localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true);
  startApp();
};

// Basculer entre connexion et inscription client.
// ★ Pour les PARTENAIRES, l'inscription est désactivée : les comptes partenaire
// sont créés manuellement par MOBILEA (sécurité + relation commerciale). Si on
// est en mode partenaire, on force le panneau login et on affiche une note.
window.clShowTab = function(tab) {
  const estPartenaire = window._clientType === 'partner';
  // Partenaire : ignore la demande "signup", on reste sur login
  if (estPartenaire) tab = 'login';
  const isLogin = tab === 'login';
  document.getElementById('cl-panel-login').style.display = isLogin ? '' : 'none';
  document.getElementById('cl-panel-signup').style.display = isLogin ? 'none' : '';
  document.getElementById('cl-signup-ok').style.display = 'none';
  document.getElementById('cl-err').textContent = '';
  const btnLogin = document.getElementById('cl-tab-login');
  const btnSignup = document.getElementById('cl-tab-signup');
  if(btnLogin){btnLogin.style.background=isLogin?'var(--gold)':'transparent';btnLogin.style.color=isLogin?'var(--black)':'var(--muted)';btnLogin.style.border=isLogin?'none':'1px solid var(--border)';}
  if(btnSignup){
    if (estPartenaire) {
      btnSignup.style.display = 'none'; // masquer complètement l'onglet "Créer un compte"
    } else {
      btnSignup.style.display = '';
      btnSignup.style.background=isLogin?'transparent':'var(--gold)';
      btnSignup.style.color=isLogin?'var(--muted)':'var(--black)';
      btnSignup.style.border=isLogin?'1px solid var(--border)':'none';
    }
  }
  // Note "contacter MOBILEA" affichée sous le formulaire de connexion partenaire
  let note = document.getElementById('cl-partenaire-note');
  if (estPartenaire) {
    if (!note) {
      note = document.createElement('div');
      note.id = 'cl-partenaire-note';
      note.style.cssText = 'margin-top:14px;padding:12px 14px;background:rgba(200,169,110,0.08);border-left:3px solid var(--gold);border-radius:6px;font-size:12px;color:var(--white);line-height:1.5';
      note.innerHTML = (typeof estMarqueBLWeb === 'function' && estMarqueBLWeb()) ? '📝 Votre accès est créé par <b>Black Limousine</b>. Pour ouvrir un compte, écrivez-nous : <a href="mailto:contact@black-limousine.com" style="color:inherit;text-decoration:underline">contact@black-limousine.com</a>.' : gcEntree() ? ('📝 Votre accès est créé par <b>' + E(gcEntree()) + '</b>. Pour toute question, contactez-les directement.') : '📝 <b>Nouveau partenaire ?</b><br>'
        + 'La création d\'un compte partenaire se fait par MOBILEA directement. '
        + 'Contactez-nous pour ouvrir votre accès : '
        + '<a href="mailto:contact@mobilea.fr" style="color:var(--gold);text-decoration:underline">contact@mobilea.fr</a>.';
      const panel = document.getElementById('cl-panel-login');
      if (panel) panel.appendChild(note);
    }
  } else if (note) {
    note.remove();
  }
};

// Inscription client particulier avec email de vérification.
// ★ Les PARTENAIRES ne peuvent pas s'auto-inscrire (compte créé manuellement
// par MOBILEA). Si on tombe sur ce formulaire en mode partenaire, on refuse.
window.doClientSignup = async function() {
  if (window._clientType === 'partner') {
    const err = document.getElementById('cl-err');
    if (err) { err.style.color = ''; err.textContent = 'Inscription partenaire non disponible. Contactez ' + nomMarque() + ' pour ouvrir votre compte.'; }
    try { window.clShowTab('login'); } catch(e){}
    return;
  }
  const prenom=(document.getElementById('cl-reg-prenom')?.value||'').trim();
  const nom=(document.getElementById('cl-reg-nom')?.value||'').trim();
  const tel=(document.getElementById('cl-reg-tel')?.value||'').trim();
  const email=(document.getElementById('cl-reg-email')?.value||'').trim().toLowerCase();
  const pass=document.getElementById('cl-reg-pass')?.value||'';
  const pass2=document.getElementById('cl-reg-pass2')?.value||'';
  const err=document.getElementById('cl-err');
  err.style.color=''; err.textContent='';
  { const _pc = parrActif() ? _promoCleanCode(document.getElementById('cl-reg-parrain')?.value||'') : '';   // c58, c59
    if(_pc && !parrEstCode(_pc)) { err.textContent='Code de parrainage invalide (exemple : MOB-AB12CD). Laissez la case vide si vous n\'en avez pas.'; return; }
    try { if(_pc) localStorage.setItem(PARR_ATTENTE, _pc); else localStorage.removeItem(PARR_ATTENTE); } catch(e){} }
  if(!prenom||!nom||!tel||!email||!pass){err.textContent='Tous les champs sont obligatoires';return;}
  if(pass.length<8){err.textContent='Mot de passe min. 8 caractères';return;}
  if(pass!==pass2){err.textContent='Les mots de passe ne correspondent pas';return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent='Email invalide';return;}
  let tries=0;
  while(!window.fbAuth&&tries<15){await new Promise(r=>setTimeout(r,200));tries++;}
  if(!window.fbAuth){err.textContent='Service indisponible';return;}
  { const _att = limiteLocale('inscription', 3, 3600000); if(_att){ err.textContent = 'Trop de créations de compte depuis cet appareil. Réessayez dans ' + _att + ' minute' + (_att > 1 ? 's' : '') + '.'; return; } }
  _essaisAjouter('inscription');
  try {
    let cred;
    try {
      cred = await window.fbAuth.createUserWithEmailAndPassword(email, pass);
    } catch(e) {
      if(e.code === 'auth/email-already-in-use') {
        // Vérifier si c'est un compte zombie (non vérifié) — tenter la connexion
        try {
          const signIn = await window.fbAuth.signInWithEmailAndPassword(email, pass);
          if(!signIn.user.emailVerified) {
            // Compte zombie — renvoyer l'email de vérification
            await signIn.user.sendEmailVerification({url:window.location.origin+'/'+window.location.pathname+'#client-particulier'});
            await window.fbAuth.signOut();
            err.style.color='var(--gold)';
            err.textContent='Un email de vérification a été renvoyé. Vérifiez votre boîte mail.';
            return;
          } else {
            // Compte déjà vérifié — inviter à se connecter
            await window.fbAuth.signOut();
            err.textContent='Email déjà utilisé. Cliquez sur "Se connecter".';
            return;
          }
        } catch(e2) {
          // Mauvais mot de passe pour un compte existant
          err.textContent='Email déjà utilisé avec un autre mot de passe. Cliquez sur "Se connecter".';
          return;
        }
      }
      throw e;
    }

    // Black Limousine (app client et adresse web) : le client devient un client du gérant Black Limousine.
    if (typeof estMarqueBL === 'function' && estMarqueBL()) { await blInscriptionTerminer(cred.user, { prenom: prenom, nom: nom, tel: tel }, err); return; }

    // Sauvegarder le profil dans Firebase. fbPush ne lève pas d'erreur en cas
    // de refus serveur : on vérifie qu'un identifiant a bien été créé, sinon
    // le client se retrouverait bloqué à sa prochaine connexion
    // (« Aucun compte client associé »).
    // DOUBLON : un numéro de téléphone ne sert qu'à un seul compte client.
    const _telCle = telCle(tel);
    if(_telCle) {
      let _dejaPris = null;
      try { const _tk = await cred.user.getIdToken(); const _rt = await fetch(`${FB_URL}/client_tel/${_telCle}.json${authParam(_tk)}`); if(_rt.ok) _dejaPris = await _rt.json(); } catch(e){}
      if(_dejaPris && _dejaPris !== cred.user.uid) {
        try { await cred.user.delete(); } catch(e) { try { await window.fbAuth.signOut(); } catch(e2){} }
        err.textContent = 'Ce numéro de téléphone est déjà utilisé par un autre compte. Connectez-vous, ou contactez ' + nomMarque() + '.';
        return;
      }
    }
    const _newProfileId = await fbPush('client_accounts', {
      prenom, nom, tel, email,
      societe: prenom+' '+nom,
      type: 'particulier',
      source: 'auto_inscription',
      uid: cred.user.uid,
      createdAt: new Date().toISOString()
    });
    if(!_newProfileId) {
      try { await cred.user.delete(); } catch(e) { try { await window.fbAuth.signOut(); } catch(e2){} }
      err.textContent = 'Inscription impossible pour le moment (serveur). Réessayez plus tard ou contactez ' + nomMarque() + '.';
      return;
    }
    // Réserver le numéro pour ce compte (index des téléphones clients).
    if(_telCle) { try { const _tk2 = await cred.user.getIdToken(); await fetch(`${FB_URL}/client_tel/${_telCle}.json${authParam(_tk2)}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(cred.user.uid) }); } catch(e){} }

    // Connecter directement sans vérification email
    SESSION = {
      role: 'client',
      name: prenom + ' ' + nom,
      uid: cred.user.uid,
      email: email,
      societe: prenom + ' ' + nom,
      type: 'particulier',
      source: 'auto_inscription',
      profileId: _newProfileId
    };
    localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true);

    // Cacher le login et démarrer l'app
    document.getElementById('login').style.display = 'none';
    await startApp();
  } catch(e) {
    if(e.code==='auth/weak-password') err.textContent='Mot de passe trop faible (min. 8 caractères)';
    else if(e.code==='auth/invalid-email') err.textContent='Email invalide';
    else if(e.code==='auth/network-request-failed') err.textContent='Erreur réseau. Vérifiez votre connexion.';
    else err.textContent='Erreur : '+e.message;
  }
};

// c44 — Fin d'inscription Black Limousine : le service des comptes crée la fiche client, l'accès « espace client »
// et le rôle client_gerant chez le gérant Black Limousine (les règles interdisent au client de le faire lui-même).
// En cas d'échec, le compte qui vient d'être créé est supprimé : le client peut recommencer.
async function blInscriptionTerminer(user, info, err) {
  let rep = null, motif = '';
  try {
    const tok = await user.getIdToken();
    const r = await fetch(CHAUFFEUR_AUTH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'inscription_marque', marque: 'blacklimousine', idToken: tok, prenom: info.prenom, nom: info.nom, tel: info.tel }) });
    rep = await r.json().catch(function(){ return null; });
    if (!r.ok || !rep || rep.ok !== true) motif = (rep && rep.error) || ('http_' + r.status);
  } catch (e) { motif = 'reseau'; }
  let s = null;
  if (!motif) { try { s = await gcSession(user.uid, user.email || ''); } catch (e) {} if (!s) motif = 'session'; }
  if (motif) {
    if (motif !== 'session') { try { await user.delete(); } catch (e) { try { await window.fbAuth.signOut(); } catch (e2) {} } }
    else { try { await window.fbAuth.signOut(); } catch (e) {} }
    err.style.color = '';
    err.textContent = motif === 'trop_de_demandes' ? 'Trop d\'inscriptions depuis cette connexion. Réessayez dans une heure.'
      : motif === 'session' ? 'Compte créé. Connectez-vous avec votre e-mail et votre mot de passe.'
      : 'Inscription impossible pour le moment. Réessayez plus tard ou écrivez à contact@black-limousine.com.';
    if (motif === 'session') { try { clShowTab('login'); } catch (e) {} err.style.color = 'var(--green)'; }
    return;
  }
  SESSION = s;
  localStorage.setItem(ADMIN_KEY, JSON.stringify(SESSION)); sessionActivite(true);
  document.getElementById('login').style.display = 'none';
  await startApp();
}
window.blInscriptionTerminer = blInscriptionTerminer;

// Réinitialisation mot de passe client
window.resetClientPassword = async function() {
  const email = (document.getElementById('cl-login-email')?.value||'').trim();
  const err = document.getElementById('cl-err');
  if(!email){err.style.color='';err.textContent='Saisissez votre email d\'abord';return;}
  let tries = 0;
  while(!window.fbAuth && tries < 15) { await new Promise(r=>setTimeout(r,200)); tries++; }
  if(!window.fbAuth){err.textContent='Service indisponible';return;}
  try {
    await mdpEnvoyerLien(email);
    try { localStorage.setItem('mobilea_dernier_email', email); } catch(_) {}
    err.style.color='var(--green)';
    err.textContent='✓ Email envoyé à '+email+MDP_TXT_ENVOI;
  } catch(e) {
    err.style.color='';
    err.textContent= e && e.code === 'mobilea/cooldown' ? 'Un e-mail vient déjà de partir : attendez 1 minute et vérifiez vos spams.' : 'Erreur de connexion. Vérifiez vos identifiants.';
  }
};

// Récupère les infos de contact du chauffeur assigné à une course (tel, véhicule, immatriculation)
// Statuts où le client / partenaire voit le nom, la plaque et le téléphone du
// chauffeur : uniquement quand le chauffeur a indiqué « Je suis en route »,
// puis sur place et pendant le trajet.
const CLI_DRV_VISIBLE = ['en_route','sur_place','onboard'];
function getDriverContactInfo(c) {
  if(!c || !c.chauffeur) return null;
  const _nomN = String(c.chauffeur||'').trim().toLowerCase();
  const _chs = (D.chauffeurs && D.chauffeurs.length) ? D.chauffeurs : ((window._cliDrv && window._cliDrv.ch) || []);
  const _vhs = (D.vehicules && D.vehicules.length) ? D.vehicules : ((window._cliDrv && window._cliDrv.veh) || []);
  const drv = _chs.find(ch => (c.chauffeurUid && ch.uid === c.chauffeurUid) || (c.chauffeurId && ch._id === c.chauffeurId) || String((ch.prenom||'')+(ch.nom?' '+ch.nom:'')).trim().toLowerCase() === _nomN);
  const veh = _vhs.find(v => String(v.chauffeur||'').trim().toLowerCase() === _nomN || (drv && v.chauffeurId && v.chauffeurId === drv._id));
  if(SESSION && SESSION.role === 'client') {
    try { cliDrvCharger(); } catch(e){}
    if(['attribuee','acceptee','offre_en_cours'].includes(c.statut)) {
      // Messagerie dès que le chauffeur a ACCEPTÉ la course (16/12/2026) : seul le bouton pour lui écrire apparaît ;
      // son nom, sa plaque et son téléphone restent masqués jusqu'à « en route ».
      const _idChat = (c.statut === 'acceptee') ? String(c.chauffeurId || (drv && drv._id) || '').replace(/[^A-Za-z0-9_-]/g, '') : '';
      // c48 : la messagerie passe par le fil du TRANSFERT (crs_<id>), même si l'identifiant du chauffeur est inconnu.
      const _cid = (c.statut === 'acceptee' && c._id) ? 'crs_' + String(c._id).replace(/[^A-Za-z0-9_-]/g, '') : '';
      return { masque:true, chat: !!_cid, cid: _cid || null, name:'', id: _idChat || null, tel:'', immat:'', marque:'', modele:'' };
    }
    if(!CLI_DRV_VISIBLE.includes(c.statut)) return { id:null, name:c.chauffeur, tel:'', immat:'', marque:'', modele:'', apres:true };
  }
  return {
    id: drv ? drv._id : null,
    cid: (c._id && MSG_CRS_ACTIFS.indexOf(c.statut) >= 0) ? 'crs_' + String(c._id).replace(/[^A-Za-z0-9_-]/g, '') : null,   // c48
    name: c.chauffeur,
    // Priorité aux infos enregistrées sur la course (visibles par le client qui
    // n'a pas accès aux listes globales chauffeurs/véhicules) ; sinon on lit les
    // listes (cas admin/dispatch).
    tel: ((c.extChauffeurTel && c.extChauffeurNom && c.extChauffeurNom === c.chauffeur) ? c.extChauffeurTel : '') || c.chauffeurTel || drv?.tel || '',
    immat: c.vehImmat || veh?.immat || drv?.immat || '',
    marque: c.vehMarque || veh?.marque || drv?.marque || '',
    modele: c.vehModele || veh?.modele || drv?.modele || '',
    couleur: veh?.couleur || drv?.couleur || '',
    photo: chPhotoUrl(drv && drv.photo)                                                    // c54
  };
}

// Côté CLIENT / PARTENAIRE : la liste des chauffeurs est vidée par sécurité.
// On charge à part (au plus toutes les 30 s) la fiche minimale des chauffeurs
// et les véhicules, uniquement s'il a une course où le chauffeur est en route.
window._cliDrv = window._cliDrv || { ch: [], veh: [], at: 0, enCours: false, sig: '' };
async function cliDrvCharger() {
  const st = window._cliDrv;
  if(!(SESSION && SESSION.role === 'client') || st.enCours || Date.now() - st.at < 30000) return;
  if(!(D.courses||[]).some(c => c.chauffeur && CLI_DRV_VISIBLE.includes(c.statut))) return;
  st.enCours = true;
  try {
    const _vehFrais = st.vehAt && (Date.now() - st.vehAt) < 600000 && st.veh && st.veh.length;
    const [ch, veh] = await Promise.all([fbChauffeursPourClient().catch(()=>[]), _vehFrais ? Promise.resolve(st.veh) : fbGet('vehicules').catch(()=>[])]);
    if(!_vehFrais && veh && veh.length) st.vehAt = Date.now();
    st.ch = ch || []; st.veh = veh || []; st.at = Date.now();
    const sig = JSON.stringify(st.ch.map(x => [x._id, x.tel, x.immat, x.prenom, x.nom, x.photo || ''])) + JSON.stringify(st.veh.map(v => [v.chauffeur, v.immat, v.marque, v.modele]));
    if(sig !== st.sig) { st.sig = sig; try { renderClientPortal(); } catch(e){} }
  } finally { st.enCours = false; }
}

// Ouvre directement la messagerie sur la conversation avec le chauffeur (depuis l'espace client)
window.openDriverChatFromClient = function(convId, name) {
  // c48 : un ancien bouton (drv_<id chauffeur>) ouvre le fil du transfert en cours avec ce chauffeur.
  if(String(convId || '').indexOf('drv_') === 0) {
    const _idc = String(convId).slice(4);
    const _c = (D.courses || []).find(function(x){ return x && x._id && x.chauffeurId === _idc && MSG_CRS_ACTIFS.indexOf(x.statut) >= 0; });
    if(_c) convId = 'crs_' + _c._id;
  }
  gp('messagerie', null);
  setTimeout(function() {
    if(typeof openConv === 'function') openConv(convId, name, 'Chauffeur');
  }, 150);
};

// ── #3 Arrêts intermédiaires ──────────────────────────────────────────────
window._cbEtapes = window._cbEtapes || [];
window.cbAddEtape = function(){
  if(window._cbEtapes.length >= 3){ showToast('3 arrêts maximum', true); return; }
  window._cbEtapes.push({ adresse:'' });
  cbRenderEtapes();
};
window.cbRemoveEtape = function(i){ window._cbEtapes.splice(i,1); cbRenderEtapes(); };
window.cbRenderEtapes = function(){
  var box = document.getElementById('cb-etapes-list'); if(!box) return;
  box.innerHTML = (window._cbEtapes||[]).map(function(e,i){
    return '<div style="display:flex;gap:6px;align-items:center">'
      + '<input type="text" id="cb-etape-'+i+'" value="'+(e.adresse||'').replace(/"/g,'&quot;')+'" maxlength="200" placeholder="Arrêt '+(i+1)+'" oninput="window._cbEtapes['+i+'].adresse=this.value" style="flex:1;background:var(--dark);border:1px solid var(--border2);border-radius:var(--r-sm);padding:9px;color:var(--white);font-size:13px;outline:none">'
      + '<button type="button" onclick="cbRemoveEtape('+i+')" style="background:var(--card2);border:1px solid var(--border2);border-radius:8px;width:34px;height:34px;color:#e57373;cursor:pointer;flex-shrink:0">✕</button>'
      + '</div>';
  }).join('');
  var addBtn = document.getElementById('cb-etape-add');
  if(addBtn) addBtn.style.display = (window._cbEtapes||[]).length >= 3 ? 'none' : 'block';
  // Autocomplete Google sur les nouveaux champs
  (window._cbEtapes||[]).forEach(function(e,i){
    try { var el=document.getElementById('cb-etape-'+i); if(el && !el.dataset.placesReady) attachPlaces('cb-etape-'+i); } catch(err){}
  });
};

// ── #6 Profil + #2 Trajets récurrents (dans la même page) ─────────────────
function clProfilStore(){ try { return JSON.parse(localStorage.getItem('mobilea_client_profil')||'{}'); } catch(e){ return {}; } }
function clRecStore(){ try { return JSON.parse(localStorage.getItem('mobilea_recurrences')||'[]'); } catch(e){ return []; } }
function clRecSave(a){ try { localStorage.setItem('mobilea_recurrences', JSON.stringify(a)); } catch(e){} }

window.openClientProfil = function(){
  var p = clProfilStore();
  var old=document.getElementById('cp-profil-ov'); if(old) old.remove();
  var ov=document.createElement('div');
  ov.id='cp-profil-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;padding:0';
  var jours=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  ov.innerHTML =
      '<div style="background:var(--card);width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:18px 18px 0 0;padding:20px">'
    +   '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">'
    +     '<h2 style="font-size:18px;font-weight:800;color:var(--white);margin:0">👤 Mon profil</h2>'
    +     '<button onclick="document.getElementById(\'cp-profil-ov\').remove()" style="background:var(--card2);border:1px solid var(--border2);border-radius:10px;width:34px;height:34px;color:var(--white);font-size:16px;cursor:pointer">✕</button>'
    +   '</div>'
    +   '<div class="fld"><label>Nom</label><input type="text" id="cpf-nom" maxlength="80" value="'+((p.nom||SESSION.name||'')).replace(/"/g,'&quot;')+'" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-size:14px;outline:none;box-sizing:border-box"></div>'
    +   '<div class="fld"><label>Téléphone</label><input type="tel" id="cpf-tel" maxlength="30" value="'+((p.tel||SESSION.tel||'')).replace(/"/g,'&quot;')+'" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-size:14px;outline:none;box-sizing:border-box"></div>'
    +   '<div class="fld"><label>Email</label><input type="email" id="cpf-email" maxlength="120" value="'+((p.email||SESSION.email||'')).replace(/"/g,'&quot;')+'" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-size:14px;outline:none;box-sizing:border-box"></div>'
    +   '<button onclick="clSaveProfil()" style="width:100%;background:var(--gold);border:none;border-radius:12px;padding:13px;color:#111;font-weight:800;cursor:pointer;margin-bottom:8px">Enregistrer</button>'
    +   '<p style="color:var(--muted);font-size:11px;text-align:center;margin:0 0 18px">Vos modifications sont transmises à notre équipe pour mise à jour de votre compte.</p>'
    // Parrainage (c59 : caché tant que l'admin ne l'a pas activé)
    +   '<div id="cpf-parrain-bloc"'+((parrActif() && !(SESSION && SESSION.isGClient))?'':' hidden')+' style="background:linear-gradient(135deg,rgba(200,169,110,0.12),rgba(200,169,110,0.05));border:1px solid rgba(200,169,110,0.3);border-radius:14px;padding:16px;margin-bottom:18px;text-align:center">'
    +     '<div style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">🎁 Votre code de parrainage</div>'
    +     '<div style="font-size:26px;font-weight:800;font-family:Inter,sans-serif;color:var(--gold);letter-spacing:.08em;margin-bottom:10px">'+clReferralCode()+'</div>'
    +     '<button onclick="clPartagerParrainage()" style="background:var(--gold);border:none;border-radius:10px;padding:10px 18px;color:#111;font-weight:800;cursor:pointer">📤 Partager</button>'
    +   '</div>'
    // Trajets récurrents
    +   '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">'
    +     '<h3 style="font-size:15px;font-weight:800;color:var(--white);margin:0">🔁 Trajets récurrents</h3>'
    +     '<button onclick="clRecAdd()" style="background:var(--card2);border:1px solid var(--border2);border-radius:9px;padding:7px 12px;color:var(--gold);font-size:12px;font-weight:700;cursor:pointer">➕ Ajouter</button>'
    +   '</div>'
    +   '<div id="cpf-rec-list" style="display:flex;flex-direction:column;gap:8px"></div>'
    // Suppression du compte (obligatoire App Store — règle 5.1.1(v))
    +   '<div style="margin-top:26px;padding-top:16px;border-top:1px solid var(--border2)">'
    +     '<button onclick="mobileaOuvrirConfidentialite()" style="width:100%;background:transparent;border:none;padding:6px;margin-bottom:8px;color:var(--muted);font-size:12px;text-decoration:underline;cursor:pointer">Politique de confidentialité</button>'
    +     '<button onclick="clOuvrirSuppressionCompte()" style="width:100%;background:transparent;border:1px solid rgba(229,115,115,.5);border-radius:12px;padding:12px;color:#e57373;font-weight:700;font-size:13px;cursor:pointer">🗑️ Supprimer mon compte</button>'
    +   '</div>'
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
  clRecRender();
};

window.clSaveProfil = async function(){
  var nom=(document.getElementById('cpf-nom').value||'').trim();
  var tel=(document.getElementById('cpf-tel').value||'').trim();
  var email=(document.getElementById('cpf-email').value||'').trim();
  try { localStorage.setItem('mobilea_client_profil', JSON.stringify({nom:nom,tel:tel,email:email})); } catch(e){}
  try { await clPousserSupport(_msgClientVersSupport({ type:'profil_update', client:SESSION.name, clientUser:SESSION.clientUser||'', nom:nom, tel:tel, email:email, to:'staff', createdAt:new Date().toISOString(), lu:false }, '👤 Mise à jour du profil — nom : '+nom+' · tél : '+tel+' · email : '+email)); } catch(e){}
  try { await clNotifierSupport('👤 Mise à jour profil client', (SESSION.name||'Client')+' a modifié ses coordonnées (tel: '+tel+')'); } catch(e){}
  showToast('✓ Profil enregistré — transmis à l\'équipe');
};

// Politique de confidentialité (lien exigé par l'App Store, règle 5.1.1(i)).
window.MOBILEA_PRIVACY_URL = window.MOBILEA_PRIVACY_URL || 'https://app.mobilea-app.com/confidentialite.html';
window.mobileaOuvrirConfidentialite = function(){
  var u = window.MOBILEA_PRIVACY_URL;
  try {
    var B = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if(B && B.open){ B.open({ url:u }); return; }
  } catch(e){}
  window.open(u, '_blank');
};

// ═══════════════════════════════════════════════════════════════
// MOBILEA — Système de traduction client (i18n)
// ═══════════════════════════════════════════════════════════════

const MOBILEA_TRANSLATIONS = {
  fr: {
    welcome: 'Bienvenue',
    new_booking: 'Nouvelle réservation',
    my_transfers: 'Mes transferts',
    in_progress: 'En cours',
    done: 'Terminés',
    cancelled: 'Annulés',
    all: 'Tous',
    driver_tracking: 'Suivi de votre chauffeur',
    active_transfers: 'Transferts en cours',
    history: 'Historique',
    date: 'Date',
    route: 'Trajet',
    passengers: 'Passagers',
    vehicle: 'Véhicule',
    driver: 'Chauffeur',
    status: 'Statut',
    created_by: 'Créé par',
    no_active: 'Aucun transfert en cours',
    no_history: 'Aucun historique',
    assignment_pending: 'Assignation en cours...',
    modify: '✏️ Modifier',
    retry_payment: '🔄 Réessayer le paiement',
    pay_now: '💳 Payer maintenant',
    status_labels: { nouvelle:'Demande', attribuee:'Assignée', acceptee:'Acceptée', en_route:'En route', sur_place:'Sur place', onboard:'À bord', depose:'Déposé', terminee:'Terminée' },
    tracking_status: { acceptee:'En route vers vous', en_route:'En route vers vous', sur_place:'Arrivé au point de rendez-vous', onboard:'Trajet en cours' },
    booking_modal_title: 'Nouvelle réservation',
    edit_modal_title: 'Modifier ma réservation',
    departure: 'Départ *', arrival: 'Arrivée *', datetime: 'Date & Heure *',
    flight: 'N° de vol / train', notes: 'Notes', pax_label: 'Passagers',
    vehicle_label: 'Véhicule', berline: '🚗 Berline', van: '🚐 Van', sprinter: '🚌 Sprinter',
    save_changes: '✓ Enregistrer les modifications', cancel: 'Annuler',
    edit_warning: "Modification possible uniquement si la course n'est pas encore acceptée par un chauffeur.",
    send_booking: 'Envoyer la demande',
    payment_confirmed: 'Paiement confirmé',
    payment_secure: 'Paiement sécurisé · Stripe PCI-DSS Level 1',
    gps_ago: 'il y a',
    min: 'min',
  },
  en: {
    welcome: 'Welcome',
    new_booking: 'New booking',
    my_transfers: 'My transfers',
    in_progress: 'In progress',
    done: 'Completed',
    cancelled: 'Cancelled',
    all: 'All',
    driver_tracking: 'Track your driver',
    active_transfers: 'Active transfers',
    history: 'History',
    date: 'Date',
    route: 'Route',
    passengers: 'Passengers',
    vehicle: 'Vehicle',
    driver: 'Driver',
    status: 'Status',
    created_by: 'Created by',
    no_active: 'No active transfer',
    no_history: 'No history',
    assignment_pending: 'Driver being assigned...',
    modify: '✏️ Edit',
    retry_payment: '🔄 Retry payment',
    pay_now: '💳 Pay now',
    status_labels: { nouvelle:'Request', attribuee:'Assigned', acceptee:'Accepted', en_route:'On the way', sur_place:'On site', onboard:'On board', depose:'Dropped off', terminee:'Completed' },
    tracking_status: { acceptee:'On the way to you', en_route:'On the way to you', sur_place:'Arrived at pickup point', onboard:'Ride in progress' },
    booking_modal_title: 'New booking',
    edit_modal_title: 'Edit booking',
    departure: 'Pickup *', arrival: 'Drop-off *', datetime: 'Date & Time *',
    flight: 'Flight / train number', notes: 'Notes', pax_label: 'Passengers',
    vehicle_label: 'Vehicle', berline: '🚗 Sedan', van: '🚐 Van', sprinter: '🚌 Sprinter',
    save_changes: '✓ Save changes', cancel: 'Cancel',
    edit_warning: 'Changes only possible if the driver has not yet accepted.',
    send_booking: 'Send request',
    payment_confirmed: 'Payment confirmed',
    payment_secure: 'Secure payment · Stripe PCI-DSS Level 1',
    gps_ago: '',
    min: 'min ago',
  },
  ar: {
    welcome: 'مرحباً',
    new_booking: 'حجز جديد',
    my_transfers: 'رحلاتي',
    in_progress: 'جارية',
    done: 'منتهية',
    cancelled: 'ملغاة',
    all: 'الكل',
    driver_tracking: 'تتبع السائق',
    active_transfers: 'الرحلات الجارية',
    history: 'السجل',
    date: 'التاريخ',
    route: 'المسار',
    passengers: 'الركاب',
    vehicle: 'السيارة',
    driver: 'السائق',
    status: 'الحالة',
    created_by: 'أنشأه',
    no_active: 'لا توجد رحلات جارية',
    no_history: 'لا يوجد سجل',
    assignment_pending: 'جاري تعيين السائق...',
    modify: '✏️ تعديل',
    retry_payment: '🔄 إعادة الدفع',
    pay_now: '💳 ادفع الآن',
    status_labels: { nouvelle:'طلب', attribuee:'معين', acceptee:'مقبول', en_route:'في الطريق', sur_place:'وصل', onboard:'في الرحلة', depose:'تم الإنزال', terminee:'منتهية' },
    tracking_status: { acceptee:'في طريقه إليك', en_route:'في طريقه إليك', sur_place:'وصل لنقطة الالتقاء', onboard:'الرحلة جارية' },
    booking_modal_title: 'حجز جديد',
    edit_modal_title: 'تعديل الحجز',
    departure: 'نقطة الانطلاق *', arrival: 'الوجهة *', datetime: 'التاريخ والوقت *',
    flight: 'رقم الرحلة / القطار', notes: 'ملاحظات', pax_label: 'الركاب',
    vehicle_label: 'السيارة', berline: '🚗 سيدان', van: '🚐 فان', sprinter: '🚌 سبرينتر',
    save_changes: '✓ حفظ التغييرات', cancel: 'إلغاء',
    edit_warning: 'التعديل ممكن فقط إذا لم يقبل السائق بعد.',
    send_booking: 'إرسال الطلب',
    payment_confirmed: 'تم الدفع',
    payment_secure: 'دفع آمن · Stripe PCI-DSS',
    gps_ago: 'منذ',
    min: 'دقيقة',
  },
  es: {
    welcome: 'Bienvenido',
    new_booking: 'Nueva reserva',
    my_transfers: 'Mis traslados',
    in_progress: 'En curso',
    done: 'Completados',
    cancelled: 'Cancelados',
    all: 'Todos',
    driver_tracking: 'Seguir a tu conductor',
    active_transfers: 'Traslados activos',
    history: 'Historial',
    date: 'Fecha', route: 'Ruta', passengers: 'Pasajeros', vehicle: 'Vehículo',
    driver: 'Conductor', status: 'Estado', created_by: 'Creado por',
    no_active: 'Ningún traslado activo', no_history: 'Sin historial',
    assignment_pending: 'Asignando conductor...',
    modify: '✏️ Modificar', retry_payment: '🔄 Reintentar pago', pay_now: '💳 Pagar ahora',
    status_labels: { nouvelle:'Solicitud', attribuee:'Asignado', acceptee:'Aceptado', en_route:'En camino', sur_place:'En sitio', onboard:'A bordo', depose:'Dejado', terminee:'Completado' },
    tracking_status: { acceptee:'En camino hacia ti', en_route:'En camino hacia ti', sur_place:'Llegó al punto de encuentro', onboard:'Viaje en curso' },
    booking_modal_title: 'Nueva reserva', edit_modal_title: 'Modificar reserva',
    departure: 'Origen *', arrival: 'Destino *', datetime: 'Fecha y hora *',
    flight: 'N° vuelo / tren', notes: 'Notas', pax_label: 'Pasajeros',
    vehicle_label: 'Vehículo', berline: '🚗 Sedán', van: '🚐 Van', sprinter: '🚌 Sprinter',
    save_changes: '✓ Guardar cambios', cancel: 'Cancelar',
    edit_warning: 'Solo se puede modificar si el conductor aún no ha aceptado.',
    send_booking: 'Enviar solicitud', payment_confirmed: 'Pago confirmado',
    payment_secure: 'Pago seguro · Stripe PCI-DSS', gps_ago: 'hace', min: 'min',
  },
  de: {
    welcome: 'Willkommen',
    new_booking: 'Neue Buchung',
    my_transfers: 'Meine Fahrten',
    in_progress: 'Laufend',
    done: 'Abgeschlossen',
    cancelled: 'Storniert',
    all: 'Alle',
    driver_tracking: 'Fahrer verfolgen',
    active_transfers: 'Aktive Fahrten',
    history: 'Verlauf',
    date: 'Datum', route: 'Strecke', passengers: 'Passagiere', vehicle: 'Fahrzeug',
    driver: 'Fahrer', status: 'Status', created_by: 'Erstellt von',
    no_active: 'Keine aktive Fahrt', no_history: 'Kein Verlauf',
    assignment_pending: 'Fahrer wird zugewiesen...',
    modify: '✏️ Bearbeiten', retry_payment: '🔄 Zahlung wiederholen', pay_now: '💳 Jetzt bezahlen',
    status_labels: { nouvelle:'Anfrage', attribuee:'Zugewiesen', acceptee:'Angenommen', en_route:'Unterwegs', sur_place:'Vor Ort', onboard:'An Bord', depose:'Abgesetzt', terminee:'Abgeschlossen' },
    tracking_status: { acceptee:'Unterwegs zu Ihnen', en_route:'Unterwegs zu Ihnen', sur_place:'Am Treffpunkt angekommen', onboard:'Fahrt läuft' },
    booking_modal_title: 'Neue Buchung', edit_modal_title: 'Buchung ändern',
    departure: 'Abfahrt *', arrival: 'Ankunft *', datetime: 'Datum & Uhrzeit *',
    flight: 'Flug- / Zugnummer', notes: 'Hinweise', pax_label: 'Passagiere',
    vehicle_label: 'Fahrzeug', berline: '🚗 Limousine', van: '🚐 Van', sprinter: '🚌 Sprinter',
    save_changes: '✓ Änderungen speichern', cancel: 'Abbrechen',
    edit_warning: 'Änderungen nur möglich, solange der Fahrer noch nicht angenommen hat.',
    send_booking: 'Anfrage senden', payment_confirmed: 'Zahlung bestätigt',
    payment_secure: 'Sichere Zahlung · Stripe PCI-DSS', gps_ago: 'vor', min: 'Min',
  },
  it: {
    welcome: 'Benvenuto',
    new_booking: 'Nuova prenotazione',
    my_transfers: 'I miei trasferimenti',
    in_progress: 'In corso',
    done: 'Completati',
    cancelled: 'Annullati',
    all: 'Tutti',
    driver_tracking: 'Segui il tuo autista',
    active_transfers: 'Trasferimenti attivi',
    history: 'Cronologia',
    date: 'Data', route: 'Percorso', passengers: 'Passeggeri', vehicle: 'Veicolo',
    driver: 'Autista', status: 'Stato', created_by: 'Creato da',
    no_active: 'Nessun trasferimento attivo', no_history: 'Nessuna cronologia',
    assignment_pending: 'Assegnazione in corso...',
    modify: '✏️ Modifica', retry_payment: '🔄 Riprova pagamento', pay_now: '💳 Paga ora',
    status_labels: { nouvelle:'Richiesta', attribuee:'Assegnato', acceptee:'Accettato', en_route:'In strada', sur_place:'Sul posto', onboard:'A bordo', depose:'Scaricato', terminee:'Completato' },
    tracking_status: { acceptee:'In arrivo', en_route:'In arrivo', sur_place:'Arrivato al punto di incontro', onboard:'Viaggio in corso' },
    booking_modal_title: 'Nuova prenotazione', edit_modal_title: 'Modifica prenotazione',
    departure: 'Partenza *', arrival: 'Arrivo *', datetime: 'Data e ora *',
    flight: 'N° volo / treno', notes: 'Note', pax_label: 'Passeggeri',
    vehicle_label: 'Veicolo', berline: '🚗 Berlina', van: '🚐 Van', sprinter: '🚌 Sprinter',
    save_changes: '✓ Salva modifiche', cancel: 'Annulla',
    edit_warning: "Modifiche possibili solo se l'autista non ha ancora accettato.",
    send_booking: 'Invia richiesta', payment_confirmed: 'Pagamento confermato',
    payment_secure: 'Pagamento sicuro · Stripe PCI-DSS', gps_ago: '', min: 'min fa',
  },
  pt: {
    welcome: 'Bem-vindo',
    new_booking: 'Nova reserva',
    my_transfers: 'Minhas viagens',
    in_progress: 'Em andamento',
    done: 'Concluídas',
    cancelled: 'Canceladas',
    all: 'Todas',
    driver_tracking: 'Rastrear motorista',
    active_transfers: 'Viagens ativas',
    history: 'Histórico',
    date: 'Data', route: 'Rota', passengers: 'Passageiros', vehicle: 'Veículo',
    driver: 'Motorista', status: 'Status', created_by: 'Criado por',
    no_active: 'Nenhuma viagem ativa', no_history: 'Sem histórico',
    assignment_pending: 'Atribuindo motorista...',
    modify: '✏️ Editar', retry_payment: '🔄 Tentar pagamento', pay_now: '💳 Pagar agora',
    status_labels: { nouvelle:'Solicitação', attribuee:'Atribuído', acceptee:'Aceito', en_route:'A caminho', sur_place:'No local', onboard:'A bordo', depose:'Desembarcado', terminee:'Concluído' },
    tracking_status: { acceptee:'A caminho de você', en_route:'A caminho de você', sur_place:'Chegou ao ponto de encontro', onboard:'Viagem em andamento' },
    booking_modal_title: 'Nova reserva', edit_modal_title: 'Editar reserva',
    departure: 'Origem *', arrival: 'Destino *', datetime: 'Data e hora *',
    flight: 'N° voo / trem', notes: 'Notas', pax_label: 'Passageiros',
    vehicle_label: 'Veículo', berline: '🚗 Sedã', van: '🚐 Van', sprinter: '🚌 Sprinter',
    save_changes: '✓ Salvar alterações', cancel: 'Cancelar',
    edit_warning: 'Alterações possíveis apenas se o motorista ainda não aceitou.',
    send_booking: 'Enviar pedido', payment_confirmed: 'Pagamento confirmado',
    payment_secure: 'Pagamento seguro · Stripe PCI-DSS', gps_ago: 'há', min: 'min',
  },
  zh: {
    welcome: '欢迎',
    new_booking: '新预约',
    my_transfers: '我的行程',
    in_progress: '进行中',
    done: '已完成',
    cancelled: '已取消',
    all: '全部',
    driver_tracking: '追踪司机',
    active_transfers: '当前行程',
    history: '历史记录',
    date: '日期', route: '路线', passengers: '乘客', vehicle: '车辆',
    driver: '司机', status: '状态', created_by: '创建者',
    no_active: '暂无行程', no_history: '暂无历史',
    assignment_pending: '正在分配司机...',
    modify: '✏️ 修改', retry_payment: '🔄 重新支付', pay_now: '💳 立即支付',
    status_labels: { nouvelle:'请求', attribuee:'已分配', acceptee:'已接受', en_route:'在路上', sur_place:'已到达', onboard:'行程中', depose:'已送达', terminee:'已完成' },
    tracking_status: { acceptee:'正在前往您的位置', en_route:'正在前往您的位置', sur_place:'已到达接送点', onboard:'行程进行中' },
    booking_modal_title: '新预约', edit_modal_title: '修改预约',
    departure: '出发地 *', arrival: '目的地 *', datetime: '日期和时间 *',
    flight: '航班/列车号', notes: '备注', pax_label: '乘客',
    vehicle_label: '车辆', berline: '🚗 轿车', van: '🚐 面包车', sprinter: '🚌 斯普林特',
    save_changes: '✓ 保存更改', cancel: '取消',
    edit_warning: '仅在司机尚未接受时可以修改。',
    send_booking: '发送请求', payment_confirmed: '支付成功',
    payment_secure: '安全支付 · Stripe PCI-DSS', gps_ago: '', min: '分钟前',
  },
  ru: {
    welcome: 'Добро пожаловать',
    new_booking: 'Новое бронирование',
    my_transfers: 'Мои поездки',
    in_progress: 'В процессе',
    done: 'Завершены',
    cancelled: 'Отменены',
    all: 'Все',
    driver_tracking: 'Следить за водителем',
    active_transfers: 'Активные поездки',
    history: 'История',
    date: 'Дата', route: 'Маршрут', passengers: 'Пассажиры', vehicle: 'Транспорт',
    driver: 'Водитель', status: 'Статус', created_by: 'Создал',
    no_active: 'Нет активных поездок', no_history: 'Нет истории',
    assignment_pending: 'Назначение водителя...',
    modify: '✏️ Изменить', retry_payment: '🔄 Повторить оплату', pay_now: '💳 Оплатить',
    status_labels: { nouvelle:'Запрос', attribuee:'Назначен', acceptee:'Принят', en_route:'В пути', sur_place:'На месте', onboard:'На борту', depose:'Высажен', terminee:'Завершено' },
    tracking_status: { acceptee:'Едет к вам', en_route:'Едет к вам', sur_place:'Прибыл в точку встречи', onboard:'Поездка идёт' },
    booking_modal_title: 'Новое бронирование', edit_modal_title: 'Изменить бронирование',
    departure: 'Отправление *', arrival: 'Прибытие *', datetime: 'Дата и время *',
    flight: 'Номер рейса / поезда', notes: 'Примечания', pax_label: 'Пассажиры',
    vehicle_label: 'Транспорт', berline: '🚗 Седан', van: '🚐 Минивэн', sprinter: '🚌 Спринтер',
    save_changes: '✓ Сохранить', cancel: 'Отмена',
    edit_warning: 'Изменения возможны только пока водитель не принял заказ.',
    send_booking: 'Отправить запрос', payment_confirmed: 'Оплата подтверждена',
    payment_secure: 'Безопасная оплата · Stripe PCI-DSS', gps_ago: '', min: 'мин назад',
  },
  ja: {
    welcome: 'ようこそ',
    new_booking: '新規予約',
    my_transfers: '私の乗車',
    in_progress: '進行中',
    done: '完了',
    cancelled: 'キャンセル',
    all: 'すべて',
    driver_tracking: 'ドライバーを追跡',
    active_transfers: '現在の乗車',
    history: '履歴',
    date: '日付', route: 'ルート', passengers: '乗客', vehicle: '車両',
    driver: 'ドライバー', status: 'ステータス', created_by: '作成者',
    no_active: '現在の乗車なし', no_history: '履歴なし',
    assignment_pending: 'ドライバーを割り当て中...',
    modify: '✏️ 変更', retry_payment: '🔄 再支払い', pay_now: '💳 今すぐ支払う',
    status_labels: { nouvelle:'リクエスト', attribuee:'割当済', acceptee:'承諾済', en_route:'向かっています', sur_place:'到着済', onboard:'乗車中', depose:'降車済', terminee:'完了' },
    tracking_status: { acceptee:'あなたへ向かっています', en_route:'あなたへ向かっています', sur_place:'乗車地点に到着', onboard:'乗車中' },
    booking_modal_title: '新規予約', edit_modal_title: '予約を変更',
    departure: '出発地 *', arrival: '目的地 *', datetime: '日時 *',
    flight: '便名/列車番号', notes: 'メモ', pax_label: '乗客',
    vehicle_label: '車両', berline: '🚗 セダン', van: '🚐 バン', sprinter: '🚌 スプリンター',
    save_changes: '✓ 変更を保存', cancel: 'キャンセル',
    edit_warning: 'ドライバーがまだ承諾していない場合のみ変更可能です。',
    send_booking: 'リクエストを送信', payment_confirmed: '支払い完了',
    payment_secure: '安全な支払い · Stripe PCI-DSS', gps_ago: '', min: '分前',
  },
};

let CLIENT_LANG = localStorage.getItem('mobilea_lang') || 'fr';

function t(key) {
  const lang = MOBILEA_TRANSLATIONS[CLIENT_LANG] || MOBILEA_TRANSLATIONS['fr'];
  return lang[key] || MOBILEA_TRANSLATIONS['fr'][key] || key;
}
window.t = t;

window.setClientLang = function(lang) {
  CLIENT_LANG = lang;
  localStorage.setItem('mobilea_lang', lang);
  // RTL pour l'arabe
  const isRtl = lang === 'ar';
  const portal = document.getElementById('page-clientportal');
  if(portal) {
    portal.style.direction = isRtl ? 'rtl' : 'ltr';
    portal.style.textAlign = isRtl ? 'right' : '';
  }
  // Mettre à jour le sélecteur
  const sel = document.getElementById('cp-lang-select');
  if(sel) sel.value = lang;
  // Traduire tous les éléments statiques
  document.querySelectorAll('[data-t]').forEach(function(el) {
    const key = el.getAttribute('data-t');
    const tr = t(key);
    if(tr) el.textContent = tr;
  });
  // Re-render le portail pour traduire le contenu dynamique
  if(SESSION && SESSION.role === 'client') renderClientPortal();
};

// Appliquer la langue sauvegardée au chargement
document.addEventListener('DOMContentLoaded', function() {
  const saved = localStorage.getItem('mobilea_lang');
  if(saved && saved !== 'fr') setTimeout(() => setClientLang(saved), 500);
});

// ══════════════════════════════════════════════════════════════════════════
//  CODES PROMO — gestion (dispatch/admin) + validation (client)
//  Stockés dans Firebase settings/promos : { CODE: {type:'pct'|'eur', valeur, actif} }
// ══════════════════════════════════════════════════════════════════════════
window._promos = window._promos || {};
function _promoCleanCode(s){ return (s||'').toUpperCase().replace(/[^A-Z0-9\-]/g,'').slice(0,40); }
// Audit sécurité M7 : la LISTE des codes est réservée à la gestion (admin,
// dispatch). Un client ne peut que vérifier UN code qu'il connaît (promoVerifier).
async function loadPromos(){
  if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch')) return window._promos;
  try {
    const r = await fetch(`${FB_URL}/settings/promos.json${authParam(await getAuthToken())}`);
    if(!r.ok) return window._promos;
    const d = await r.json();
    window._promos = (d && !d.error) ? d : {};
  } catch(e){}
  return window._promos;
}
// Renvoie le code promo demandé, null s'il n'existe pas, undefined si la
// vérification n'a pas pu se faire (hors connexion, serveur injoignable).
async function promoVerifier(code){
  if(!code) return null;
  if(parrEstCode(code)) { try { return await parrVerifier(code); } catch(e){ return undefined; } }   // c58
  try {
    const r = await fetch(`${FB_URL}/settings/promos/${encodeURIComponent(code)}.json${authParam(await getAuthToken())}`);
    if(!r.ok) return (r.status === 401 || r.status === 403) ? null : undefined;
    const p = await r.json();
    return (p && typeof p === 'object' && !p.error) ? p : null;
  } catch(e){ return undefined; }
}
window.renderPromos = async function(){
  try { parrActifCharger(); } catch(e) {}
  const box = document.getElementById('promo-list'); if(!box) return;
  await loadPromos();
  const codes = Object.keys(window._promos||{});
  if(!codes.length){ box.innerHTML = '<div style="padding:14px;color:var(--muted2);font-size:13px;text-align:center">Aucun code promo. Cliquez « Ajouter ».</div>'; return; }
  box.innerHTML = codes.map(function(code){
    const p = window._promos[code]||{};
    const val = p.type==='pct' ? (p.valeur+' %') : (p.valeur+' €');
    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:8px">'
      + '<div><div style="font-size:13px;font-weight:700">'+(p.actif===false?'⚪':'🟢')+' '+E(code)+'</div>'
      + '<div style="font-size:11px;color:var(--muted2);margin-top:2px">Remise '+val+(p.actif===false?' · inactif':'')+'</div></div>'
      + '<button onclick="deletePromo(\''+JA(code)+'\')" style="padding:6px 10px;background:rgba(231,76,60,0.12);border:1px solid rgba(231,76,60,0.4);border-radius:6px;color:#e74c3c;font-size:11px;font-weight:600;cursor:pointer">Suppr</button>'
      + '</div>';
  }).join('');
};
window.openPromoForm = function(){
  const old=document.getElementById('promo-form-ov'); if(old) old.remove();
  const ov=document.createElement('div');
  ov.id='promo-form-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:18px';
  ov.innerHTML =
      '<div style="background:var(--card);width:100%;max-width:400px;border-radius:16px;padding:20px">'
    +   '<div style="font-family:Inter,sans-serif;font-size:16px;font-weight:800;color:var(--white);margin-bottom:14px">🎟️ Nouveau code promo</div>'
    +   '<div class="fld"><label>Code</label><input type="text" id="promo-code" maxlength="40" placeholder="BIENVENUE10" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none;text-transform:uppercase;box-sizing:border-box"></div>'
    +   '<div class="fg2" style="gap:10px">'
    +     '<div class="fld" style="margin:0"><label>Type</label><select id="promo-type" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none"><option value="eur">Montant (€)</option><option value="pct">Pourcentage (%)</option></select></div>'
    +     '<div class="fld" style="margin:0"><label>Valeur</label><input type="number" id="promo-val" min="1" max="1000" placeholder="10" style="width:100%;background:var(--dark);border:1px solid var(--border2);border-radius:10px;padding:10px;color:var(--white);font-size:13px;outline:none;box-sizing:border-box"></div>'
    +   '</div>'
    +   '<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--white2);margin:6px 0 14px;cursor:pointer"><input type="checkbox" id="promo-actif" checked style="width:16px;height:16px"> Actif</label>'
    +   '<div style="display:flex;gap:8px">'
    +     '<button onclick="document.getElementById(\'promo-form-ov\').remove()" style="flex:1;background:var(--card2);border:1px solid var(--border2);border-radius:10px;padding:11px;color:var(--white);font-weight:700;cursor:pointer">Annuler</button>'
    +     '<button onclick="savePromo()" style="flex:2;background:var(--gold);border:none;border-radius:10px;padding:11px;color:#111;font-weight:800;cursor:pointer">Enregistrer</button>'
    +   '</div>'
    + '</div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
};
window.savePromo = async function(){
  const code = _promoCleanCode(document.getElementById('promo-code').value);
  const type = document.getElementById('promo-type').value;
  const valeur = parseFloat(document.getElementById('promo-val').value)||0;
  const actif = document.getElementById('promo-actif').checked;
  if(!code){ showToast('Code requis (lettres/chiffres)', true); return; }
  if(!(valeur>0)){ showToast('Valeur invalide', true); return; }
  if(type==='pct' && valeur>100){ showToast('Un pourcentage ne peut dépasser 100', true); return; }
  try {
    await fetch(`${FB_URL}/settings/promos/${code}.json${authParam(await getAuthToken())}`, {
      method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ type:type, valeur:valeur, actif:actif, createdAt:new Date().toISOString() })
    });
    const ov=document.getElementById('promo-form-ov'); if(ov) ov.remove();
    showToast('Code promo enregistré ✓');
    renderPromos();
  } catch(e){ showToast('Erreur enregistrement', true); }
};
window.deletePromo = function(code){
  showConfirm('Supprimer le code '+code+' ?', '', async () => {
    try { await fetch(`${FB_URL}/settings/promos/${_promoCleanCode(code)}.json${authParam(await getAuthToken())}`, { method:'DELETE' }); } catch(e){}
    showToast('Code supprimé');
    renderPromos();
  });
};

// ═══ c58 (23/12/2026) : PARRAINAGE ═══════════════════════════════════════════
// Chaque client a un code « MOB-XXXXXX » enregistré dans /parrainage/codes/{code} = { uid, at }.
// Un nouveau client (le filleul) saisit le code d'un autre client, à l'inscription ou dans « Code promo » :
// 10 % sur son PREMIER transfert, UNE seule fois (/parrainage/filleuls/{uid} = { code, parrainUid, at, utilise }).
// La base refuse un code inventé, son propre code, et une deuxième utilisation (règles Firebase).
const PARR_PCT = 10;
const PARR_ATTENTE = 'mobilea_parrain_attente';
function parrEstCode(code) { return /^MOB-[A-Z0-9]{4,10}$/.test(String(code || '')); }
// c59 : interrupteur de l'admin (/parrainage/actif, lisible sans être connecté). Absent ou faux = parrainage désactivé :
// ni case, ni code dans le profil, et un code MOB-… est refusé comme un code inconnu.
window._parrActif = false;
async function parrActifCharger() {
  try {
    const r = await fetch(`${FB_URL}/parrainage/actif.json`);
    if (r.ok) window._parrActif = ((await r.json()) === true);
  } catch (e) {}
  parrAfficher();
  return window._parrActif;
}
function parrActif() { return window._parrActif === true; }
// Montre ou cache tout ce qui parle de parrainage.
function parrAfficher() {
  const on = parrActif();
  try { const b = document.getElementById('cl-reg-parrain-bloc'); if (b) b.hidden = !on; } catch (e) {}
  try { const l = document.getElementById('cb-promo-lib'); if (l) l.textContent = on ? 'Code promo ou de parrainage (optionnel)' : 'Code promo (optionnel)'; } catch (e) {}
  try { const p = document.getElementById('cpf-parrain-bloc'); if (p) p.hidden = !on; } catch (e) {}
  try {
    const s = document.getElementById('parr-admin-etat'), bt = document.getElementById('parr-admin-btn');
    if (s) { s.textContent = on ? '🟢 Activé — les clients voient leur code et la case de parrainage' : '⚪ Désactivé — personne ne voit le parrainage'; s.style.color = on ? 'var(--green)' : 'var(--muted2)'; }
    if (bt) bt.textContent = on ? 'Désactiver' : 'Activer';
  } catch (e) {}
}
// Admin : activer / désactiver.
window.parrBasculer = async function() {
  if (!(SESSION && SESSION.role === 'admin')) { showToast('Réservé à l\'administrateur', true); return; }
  await parrActifCharger();
  const cible = !parrActif();
  if (!confirm(cible ? 'Activer le parrainage ?\n\nLes clients verront leur code de parrainage, la case à l\'inscription et à la réservation (10 % sur le premier transfert du filleul).' : 'Désactiver le parrainage ?\n\nPlus personne ne verra le code ni la case, et les codes de parrainage seront refusés.')) return;
  try {
    const r = await fetch(`${FB_URL}/parrainage/actif.json${authParam(await getAuthToken())}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cible) });
    if (!r.ok) { showToast('Réglage refusé (' + r.status + ')', true); return; }
    window._parrActif = cible; parrAfficher();
    try { await addLog((cible ? '🎁 Parrainage activé' : '🎁 Parrainage désactivé') + ' par ' + SESSION.name); } catch (e) {}
    showToast(cible ? 'Parrainage activé ✓' : 'Parrainage désactivé ✓');
  } catch (e) { showToast('Réglage impossible', true); }
};
window.parrActifCharger = parrActifCharger; window.parrActif = parrActif; window.parrAfficher = parrAfficher;
try { setTimeout(parrActifCharger, 1500); } catch (e) {}
function parrUid() { try { return (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || (SESSION && SESSION.uid) || ''; } catch (e) { return ''; } }
// Code du client connecté : tiré de son identifiant (unique), plus de son nom.
function parrMonCode() {
  const seed = String(parrUid() || (SESSION && (SESSION.email || SESSION.name)) || 'MOBILEA');
  let h1 = 0, h2 = 7;
  for (let i = 0; i < seed.length; i++) { h1 = ((h1 << 5) - h1 + seed.charCodeAt(i)) | 0; h2 = (h2 * 31 + seed.charCodeAt(i) * (i + 1)) | 0; }
  return 'MOB-' + (Math.abs(h1).toString(36) + Math.abs(h2).toString(36)).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
}
async function parrLire(chemin) {
  const r = await fetch(`${FB_URL}/parrainage/${chemin}.json${authParam(await getAuthToken())}`);
  if (!r.ok) return (r.status === 401 || r.status === 403) ? null : undefined;
  return await r.json();
}
async function parrEcrire(chemin, corps) {
  const r = await fetch(`${FB_URL}/parrainage/${chemin}.json${authParam(await getAuthToken())}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  return r.ok;
}
// Enregistre le code du client connecté (une fois), puis le code de parrainage saisi à l'inscription s'il y en a un.
async function parrDemarrer() {
  if (!(SESSION && SESSION.role === 'client') || window._parrDemarre) return;
  if (!(await parrActifCharger())) return;                                   // c59 : désactivé → rien
  const uid = parrUid(); if (!uid) return;
  window._parrDemarre = true;
  try {
    const code = parrMonCode();
    const d = await parrLire('codes/' + code);
    if (d === null) await parrEcrire('codes/' + code, { uid: uid, at: new Date().toISOString() });
  } catch (e) { window._parrDemarre = false; }
  try {
    const att = _promoCleanCode(localStorage.getItem(PARR_ATTENTE) || '');
    if (att) { const r = await parrRattacher(att); if (r.ok || r.definitif) localStorage.removeItem(PARR_ATTENTE); }
  } catch (e) {}
}
// Rattache le client connecté à un parrain. { ok, parrainUid } ou { ok:false, raison, definitif }.
async function parrRattacher(code) {
  code = _promoCleanCode(code);
  const uid = parrUid();
  if (!uid || !parrEstCode(code)) return { ok: false, raison: 'Code de parrainage invalide', definitif: true };
  const moi = await parrLire('filleuls/' + uid);
  if (moi === undefined) return { ok: false, raison: 'Vérification impossible pour le moment, réessayez' };
  if (moi && moi.code) return (moi.code === code) ? { ok: true, parrainUid: moi.parrainUid, etat: moi } : { ok: false, raison: 'Un autre code de parrainage est déjà enregistré sur votre compte', definitif: true };
  const c = await parrLire('codes/' + code);
  if (c === undefined) return { ok: false, raison: 'Vérification impossible pour le moment, réessayez' };
  if (!c || !c.uid) return { ok: false, raison: 'Code de parrainage inconnu', definitif: true };
  if (c.uid === uid) return { ok: false, raison: 'Vous ne pouvez pas utiliser votre propre code', definitif: true };
  const ok = await parrEcrire('filleuls/' + uid, { code: code, parrainUid: c.uid, at: new Date().toISOString() });
  return ok ? { ok: true, parrainUid: c.uid, etat: { code: code, parrainUid: c.uid } } : { ok: false, raison: 'Code de parrainage refusé' };
}
// Le client a-t-il déjà un transfert (hors annulés) ? L'offre ne vaut que pour le premier.
function parrDejaVoyage(saufId) {
  return (D.courses || []).some(function(c){ return c && c._id !== saufId && ['annulee', 'refusee'].indexOf(c.statut) < 0; });
}
// Vérifie un code de parrainage pour la réservation en cours. Renvoie la remise ({type:'pct', valeur:10, parrainage:true})
// ou null ; la raison du refus est dans window._parrRaison.
async function parrVerifier(code) {
  window._parrRaison = '';
  if (!(await parrActifCharger())) { window._parrRaison = 'Code invalide ou expiré'; return null; }   // c59
  if (!(SESSION && SESSION.role === 'client')) { window._parrRaison = 'Code réservé aux clients'; return null; }
  if (SESSION.isGClient || SESSION.isPartenaire) { window._parrRaison = 'Le parrainage n\'est pas encore disponible pour ce compte'; return null; }
  if (parrDejaVoyage()) { window._parrRaison = 'Le code de parrainage est valable uniquement sur votre premier transfert'; return null; }
  const r = await parrRattacher(code);
  if (!r.ok) { window._parrRaison = r.raison || 'Code de parrainage refusé'; return r.definitif ? null : undefined; }
  const u = r.etat && r.etat.utilise;
  if (u && u.courseId) {
    const c = (D.courses || []).find(function(x){ return x && x._id === u.courseId; });
    if (!c || c.statut !== 'annulee') { window._parrRaison = 'Votre code de parrainage a déjà été utilisé'; return null; }
  }
  return { type: 'pct', valeur: PARR_PCT, actif: true, parrainage: true, parrainUid: r.parrainUid };
}
// Après l'enregistrement de la réservation : l'offre est consommée (une seule fois).
async function parrMarquerUtilise(courseId) {
  try { const uid = parrUid(); if (uid && courseId) await parrEcrire('filleuls/' + uid + '/utilise', { courseId: courseId, at: new Date().toISOString() }); } catch (e) {}
}
// À l'ouverture de la réservation : si un parrainage attend, le code est déjà rempli.
async function parrPreremplir() {
  try {
    if (!(await parrActifCharger())) return;                                 // c59
    if (!(SESSION && SESSION.role === 'client') || SESSION.isGClient || SESSION.isPartenaire || parrDejaVoyage()) return;
    const el = document.getElementById('cb-promo'); if (!el || String(el.value || '').trim()) return;
    const moi = await parrLire('filleuls/' + parrUid());
    if (moi && moi.code && !(moi.utilise && moi.utilise.courseId) && !String(el.value || '').trim()) { el.value = moi.code; if (typeof cbApplyPromo === 'function') cbApplyPromo(); }
  } catch (e) {}
}
window.parrDemarrer = parrDemarrer; window.parrPreremplir = parrPreremplir; window.parrMonCode = parrMonCode;

// Validation côté client (au moment de la réservation)
function cbPromoDiscount(gross){
  if(!window._cbPromo || !(gross>0)) return 0;
  const p = window._cbPromo;
  let rem = p.type==='pct' ? gross*(p.valeur/100) : p.valeur;
  if(rem>gross) rem=gross; if(rem<0) rem=0;
  return rem;
}
window.cbApplyPromo = async function(){
  const el=document.getElementById('cb-promo'); const res=document.getElementById('cb-promo-res');
  const code=_promoCleanCode(el?el.value:'');
  window._cbPromo=null;
  if(!code){ if(res) res.innerHTML=''; return; }
  const p = await promoVerifier(code);
  if(p === undefined){ if(res) res.innerHTML='<span style="color:#e57373">Vérification impossible pour le moment, réessayez</span>'; return; }
  if(!p || p.actif===false){ if(res) res.innerHTML='<span style="color:#e57373">'+E((parrEstCode(code) && window._parrRaison) || 'Code invalide ou expiré')+'</span>'; return; }
  window._cbPromo={code:code,type:p.type,valeur:p.valeur,parrainage:(p.parrainage===true)};
  const gross=(typeof cbCurrentPrix!=='undefined'?cbCurrentPrix:0)||0;
  const rem=cbPromoDiscount(gross);
  if(res) res.innerHTML = gross>0 ? '<span style="color:#2ecc8a">✓ Code appliqué : -'+rem.toFixed(0)+' € → '+Math.max(0,gross-rem).toFixed(0)+' €</span>' : '<span style="color:#2ecc8a">✓ Code valide — remise appliquée au total</span>';
  const fin=document.getElementById('cb-final-prix'); if(fin && gross>0) fin.textContent=Math.max(0,gross-rem).toFixed(0)+' €';
};

// ── PAGE « Transferts gérants » (admin/dispatch) ──────────────────────────
window.renderTransfertsGerants = function(){
  var box=document.getElementById('tg-list'); if(!box) return;
  // Les transferts de l'espace PRIVÉ d'un gérant (gPrive) ne sont pas affichés ici.
  var list = (D.coursesGerant||[]).filter(function(c){ return !(c && c.gPrive === true); }).sort(function(a,b){ return new Date(b.datetime||0)-new Date(a.datetime||0); });
  var nb=document.getElementById('nb-tg'); if(nb) nb.textContent=list.length;
  if(!list.length){ box.innerHTML='<div style="text-align:center;color:var(--muted);font-size:13px;padding:24px">Aucun transfert gérant.</div>'; return; }
  box.innerHTML = list.map(function(c){
    var don = (c.donneurOrdre&&c.donneurOrdre.nom)?c.donneurOrdre.nom:(c.soc_nom||c.createdBy||'Gérant');
    var ch = c.chauffeur ? ('👤 '+E(c.chauffeur)) : '<span style="color:var(--orange)">En attente d\'un chauffeur</span>';
    var pay = (c.mode_paiement==='onboard'||c.payMode==='direct') ? '💵 À bord' : '🧾 En compte';
    var prix = c.prix ? (parseFloat(c.prix).toFixed(0)+' €') : '';
    return '<div style="background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:10px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'
      +   '<div style="font-size:13px;font-weight:800;color:var(--gold)">'+E(don)+'</div>'
      +   '<div style="font-size:12px;color:var(--muted)">'+(c.datetime?fdt(c.datetime):'')+'</div>'
      + '</div>'
      + '<div style="font-size:13px;color:var(--white);margin-bottom:6px">'+E(c.depart||c.lieu||'—')+' → '+E(c.arrivee||'—')+'</div>'
      + '<div style="display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--white2)">'
      +   '<span>'+ch+'</span><span>'+pay+'</span>'+(prix?('<span>'+prix+'</span>'):'')+'<span style="color:var(--muted)">'+E(c.statut||'')+'</span>'
      + '</div>'
      + '</div>';
  }).join('');
};

window.renderZonesList = async function() {
  const list = document.getElementById('zones-list');
  if(!list) return;
  const zones = await getZones();
  if(!zones.length) { list.innerHTML='<div style="text-align:center;color:var(--muted);font-size:12px;padding:20px">Aucune zone — les tarifs par défaut sont utilisés</div>'; return; }
  list.innerHTML = zones.map(z=>`
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:12px">
      <div style="flex:1">
        <div style="font-size:13px;font-weight:700;color:var(--white)">${E(z.nom)}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:3px">
          ${z.depKeys?.length?`Départ: ${z.depKeys.slice(0,3).join(', ')}${z.depKeys.length>3?'...':''}`:' Tous départs'}
          → ${z.arrKeys?.length?`${z.arrKeys.slice(0,3).join(', ')}${z.arrKeys.length>3?'...':''}`:' Toutes arrivées'}
          ${z.bidir?'↔':'→'}
        </div>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-shrink:0">
        <div style="text-align:right;font-size:12px">
          ${parseFloat(z.eco)>0?`<span style="color:var(--green);font-weight:700">🚙 ${E(z.eco)}€</span>
          <span style="color:var(--muted);margin:0 4px">·</span>`:''}
          <span style="color:var(--gold);font-weight:700">🚗 ${z.berline||'—'}€</span>
          <span style="color:var(--muted);margin:0 4px">·</span>
          <span style="color:var(--white2)">🚐 ${z.van||'—'}€</span>
          <span style="color:var(--muted);margin:0 4px">·</span>
          <span style="color:var(--muted)">🚌 ${z.sprinter||'—'}€</span>${(z.ch && Object.keys(z.ch).length) ? `<div style="font-size:11px;color:var(--muted);margin-top:2px">Chauffeur : ${['eco','berline','van','sprinter','classes','limousine'].filter(k=>parseFloat(z.ch[k])>0).map(k=>({eco:'🚙',berline:'🚗',van:'🚐',sprinter:'🚌',classes:'🖤',limousine:'🥂'}[k])+' '+E(z.ch[k])+'€').join(' · ')}</div>` : ''}${parseFloat(z.classes)>0?`
          <span style="color:var(--muted);margin:0 4px">·</span><span style="color:var(--white2)">🖤 ${E(z.classes)}€</span>`:''}${parseFloat(z.limousine)>0?`
          <span style="color:var(--muted);margin:0 4px">·</span><span style="color:var(--white2)">🥂 ${E(z.limousine)}€</span>`:''}
        </div>
        <button onclick='openZoneModal(${JSON.stringify(z)})' class="btn btn-ghost btn-sm" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button>
        <button onclick="deleteZone('${z._id}')" class="btn btn-ghost btn-sm" style="color:var(--red)" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button>
      </div>
    </div>
  `).join('');
};

window.deleteZone = async function(id) {
  if(!confirm('Supprimer cette zone ?')) return;
  await fbDelete('zones_tarif', id);
  showToast('Zone supprimée');
  renderZonesList();
};

window.saveHorsZone = async function() {
  const data = {
    eco: parseFloat(document.getElementById('hz-eco')?.value)||0,   // 0 = gamme Éco non proposée hors zone
    berline: parseFloat(document.getElementById('hz-berline').value)||1.8,
    van: parseFloat(document.getElementById('hz-van').value)||2.2,
    sprinter: parseFloat(document.getElementById('hz-sprinter').value)||2.8,
    limousine: parseFloat(document.getElementById('hz-limousine').value)||3.5,
    classes: parseFloat(document.getElementById('hz-classes').value)||4.0,
    pec: parseFloat(document.getElementById('hz-pec').value)||5,
    majoration: parseFloat(document.getElementById('hz-majoration').value)||20,
    min: parseFloat(document.getElementById('hz-min').value)||30,
    updatedAt: new Date().toISOString(),
  };
  const existing = await fbGet('config_tarif');
  if(existing && existing[0]) { await fbUpdate('config_tarif', existing[0]._id, data); }
  else { await fbPush('config_tarif', data); }
  showToast('Tarifs hors zone enregistrés ✓');
  document.getElementById('hz-tarif-display').textContent = `${data.eco?'Éco '+data.eco+'€/km · ':''}Berline ${data.berline}€/km · Van ${data.van}€/km · Sprinter ${data.sprinter}€/km`;
};

window.loadHorsZoneForm = async function() {
  const hz = await getHorsZone();
  ['eco','berline','van','sprinter','limousine','classes','pec','majoration','min'].forEach(k=>{
    const el = document.getElementById('hz-'+k);
    if(el && hz[k]) el.value = hz[k];
  });
  const disp = document.getElementById('hz-tarif-display');
  if(disp) disp.textContent = `${parseFloat(hz.eco)>0?'Éco '+hz.eco+'€/km · ':''}Berline ${hz.berline||1.8}€/km · Van ${hz.van||2.2}€/km · Sprinter ${hz.sprinter||2.8}€/km`;
  // Délais minimum de réservation (Sprinter, Classe S, Limousine)
  try { resaDelaisAppliquer(hz); ['sprinter','classes','limousine','pmr'].forEach(v => { const el = document.getElementById('dl-'+v); if(el) el.value = RESA_DELAIS[v]; }); } catch(e){}
  // Prix minimum par gamme des clients particuliers (19/12/2026)
  try { const mp = (hz && hz.minParticulier && typeof hz.minParticulier === 'object') ? hz.minParticulier : {}; MP_GAMMES.forEach(k => { const el = document.getElementById('mp-'+k); if(el) { const n = parseFloat(mp[k]); el.value = n > 0 ? String(n) : ''; el.disabled = SESSION.role !== 'admin'; } }); } catch(e){}
  // c50 : tarifs de mise à disposition (€/heure par gamme, client et chauffeur)
  try { const _ml = (hz && hz.madHeure && typeof hz.madHeure === 'object') ? hz.madHeure : {}, _mc = (hz && hz.madHeureCh && typeof hz.madHeureCh === 'object') ? hz.madHeureCh : {}; MP_GAMMES.forEach(k => { const a = document.getElementById('madtx-'+k), b = document.getElementById('madtxch-'+k); const na = parseFloat(_ml[k]), nb = parseFloat(_mc[k]); if(a) a.value = na > 0 ? na : ''; if(b) b.value = nb > 0 ? nb : ''; }); if(typeof madTarifsAppliquer === 'function') madTarifsAppliquer(hz); } catch(e){}
};
// Admin : prix minimum par gamme des clients particuliers (Tarifs → « Prix minimum par gamme — clients
// particuliers »), 19/12/2026. Enregistré dans la fiche config_tarif (« minParticulier »), lisible par tous les
// comptes, modifiable par l'admin seul (règle inchangée). Case vide = pas de minimum pour la gamme.
const MP_GAMMES = ['eco','berline','van','sprinter','classes','limousine'];
const MP_NOMS = { eco:'Éco', berline:'Berline', van:'Van', sprinter:'Sprinter', classes:'Classe S', limousine:'Limousine' };
window.saveMinParticulier = async function() {
  if(SESSION.role!=='admin'){ showToast('Réservé à l\'administrateur', true); return; }
  const o = {};
  for(const k of MP_GAMMES) {
    const txt = String(document.getElementById('mp-'+k)?.value || '').replace(',', '.').trim();
    if(txt === '') continue;
    const n = parseFloat(txt);
    if(isNaN(n) || n < 0 || n > 1000){ showToast('Montant invalide pour ' + MP_NOMS[k] + ' (0 à 1 000 €)', true); return; }
    if(n > 0) o[k] = Math.round(n * 100) / 100;
  }
  try {
    const existing = await fbGet('config_tarif');
    const data = { minParticulier: Object.keys(o).length ? o : null, updatedAt: new Date().toISOString() };
    if(existing && existing[0]) { await fbUpdate('config_tarif', existing[0]._id, data); }
    else { await fbPush('config_tarif', Object.assign({}, DEFAULT_HORS_ZONE, data, { minParticulier: Object.keys(o).length ? o : {} })); }
    const txt = MP_GAMMES.filter(k => o[k]).map(k => MP_NOMS[k] + ' ' + String(o[k]).replace('.', ',') + ' €').join(' · ');
    showToast(txt ? ('Prix minimum enregistrés ✓ — ' + txt) : 'Prix minimum retirés (aucun minimum pour les particuliers)');
    try { await addLog('Prix minimum clients particuliers : ' + (txt || 'aucun')); } catch(e){}
  } catch(e) { showToast('Les prix minimum n\'ont pas pu être enregistrés', true); }
};
// c50 : tarifs de mise à disposition (Tarifs → « Mise à disposition — tarif à l'heure »), 21/12/2026. Par gamme :
// tarif client et tarif chauffeur, en € par heure. Fiche config_tarif (« madHeure », « madHeureCh »), lisible par
// tous les comptes, modifiable par l'admin seul (règle inchangée). Case vide = pas de mise à disposition en ligne.
window.saveMadTarifs = async function() {
  if(SESSION.role!=='admin'){ showToast('Réservé à l\'administrateur', true); return; }
  const cl = {}, ch = {};
  for(const k of MP_GAMMES) {
    for(const [pref, obj, lib] of [['madtx-', cl, 'client'], ['madtxch-', ch, 'chauffeur']]) {
      const txt = String(document.getElementById(pref+k)?.value || '').replace(',', '.').trim();
      if(txt === '') continue;
      const n = parseFloat(txt);
      if(isNaN(n) || n < 0 || n > 1000){ showToast('Tarif ' + lib + ' invalide pour ' + MP_NOMS[k] + ' (0 à 1 000 € de l\'heure)', true); return; }
      if(n > 0) obj[k] = Math.round(n * 100) / 100;
    }
  }
  try {
    const existing = await fbGet('config_tarif');
    const data = { madHeure: Object.keys(cl).length ? cl : null, madHeureCh: Object.keys(ch).length ? ch : null, updatedAt: new Date().toISOString() };
    if(existing && existing[0]) { await fbUpdate('config_tarif', existing[0]._id, data); }
    else { await fbPush('config_tarif', Object.assign({}, DEFAULT_HORS_ZONE, data)); }
    try { if(typeof madTarifsAppliquer === 'function') madTarifsAppliquer({ madHeure: cl, madHeureCh: ch }); } catch(e){}
    const txt = MP_GAMMES.filter(k => cl[k] || ch[k]).map(k => MP_NOMS[k] + ' ' + (cl[k] ? String(cl[k]).replace('.', ',') : '—') + ' / ' + (ch[k] ? String(ch[k]).replace('.', ',') : '—') + ' €/h').join(' · ');
    showToast(txt ? ('Tarifs mise à disposition enregistrés ✓ — ' + txt) : 'Tarifs mise à disposition retirés');
    try { await addLog('Tarifs mise à disposition (client / chauffeur, €/h) : ' + (txt || 'aucun')); } catch(e){}
  } catch(e) { showToast('Les tarifs de mise à disposition n\'ont pas pu être enregistrés', true); }
};

// Charger les zones quand on arrive sur la page tarifs
const _origRenderTarifs = window.renderTarifs;
window.renderTarifs = async function() {
  if(_origRenderTarifs) await _origRenderTarifs();
  renderZonesList();
  loadHorsZoneForm();
};

// Client particulier (19/12/2026, c33) : inscription libre, ou compte « particulier » dont la société est son propre nom.
// Partenaires, clients d'un gérant et comptes société (société ≠ nom de la personne) n'en sont pas.
function cbEstParticulier() {
  try {
    if(!SESSION || SESSION.role !== 'client' || SESSION.isPartenaire || SESSION.isGClient || SESSION.isSecurite) return false;
    if(window._clientType === 'partner' || SESSION.type === 'partner') return false;
    if(SESSION.source === 'auto_inscription') return true;
    if(SESSION.type !== 'particulier' && window._clientType !== 'particulier') return false;
    const n = s => String(s || '').trim().replace(/\s+/g, ' ').toUpperCase();
    return !n(SESSION.societe) || n(SESSION.societe) === n(SESSION.name);
  } catch(e) { return false; }
}
window.cbEstParticulier = cbEstParticulier;

// Sélection du mode de paiement (particulier) : carte / paypal / onboard
window.cbSelectPaiement = function(mode) {
  const el = document.getElementById('cb-mode-paiement');
  if(el) el.value = mode;
  ['carte','paypal','onboard','compte'].forEach(m=>{
    const btn = document.getElementById('cb-pm-'+m);
    if(!btn) return;
    const active = (m===mode);
    btn.style.borderColor = active ? 'var(--gold)' : 'var(--border)';
    const check = btn.querySelector('.cb-pm-check');
    if(check) check.style.opacity = active ? '1' : '0';
  });
  // Adapter le libellé du bouton d'envoi
  const submitLabel = document.getElementById('cb-submit-label');
  const submitBtn = document.getElementById('cb-submit-btn');
  if(mode === 'onboard' || mode === 'compte') {
    if(submitBtn) submitBtn.innerHTML = '<i class="fas fa-paper-plane" style="margin-right:6px"></i> <span id="cb-submit-label">Envoyer la demande</span>';
  } else {
    if(submitBtn) submitBtn.innerHTML = '<i class="fas fa-lock" style="margin-right:6px"></i> <span id="cb-submit-label">Réserver et payer</span>';
  }
};

window.submitClientBooking=async function(){
  const dep=document.getElementById('cb-dep').value.trim();const arr=document.getElementById('cb-arr').value.trim();let dt=document.getElementById('cb-dt').value;
  // « J'ai besoin d'un chauffeur immédiatement » : la prise en charge est maintenant (c33).
  if(document.getElementById('cb-immediate')?.checked) { const _n = new Date(); _n.setMinutes(_n.getMinutes() - _n.getTimezoneOffset()); dt = _n.toISOString().slice(0,16); }
  // c50 : mise à disposition — chaque jour a sa date, son heure de début et sa durée ; le premier jour sert aux
  // vérifications communes, tous les jours sont ensuite vérifiés un par un.
  const _madC = (typeof cbMadActif === 'function' && cbMadActif()) ? cbMadJours() : null;
  if(_madC) { if(!_madC.length) { showToast('Ajoutez au moins un jour de mise à disposition (date, heure, durée)', true); return; } dt = _madC[0].dt; }
  if(!dep||(!arr&&!_madC)||!dt){showToast(_madC?'Adresse de prise en charge et jours obligatoires':'Départ, arrivée et date obligatoires',true);return;}
  // Un client ne peut pas réserver dans le passé (admin/dispatch ne sont pas concernés par cette limite)
  const now = new Date(); now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
  if(dt < now.toISOString().slice(0,16)) { showToast('La date de la course ne peut pas être dans le passé', true); return; }
  // Délai minimum de réservation par gamme (Sprinter, Classe S, Limousine : réglé par l'admin). Vaut pour tous
  // les clients, y compris les clients des gérants (c17, 16/12/2026).
  const _vehRes = document.getElementById('cb-veh')?.value || cbCurrentVeh;
  try { await resaDelaisCharger(); } catch(e){}
  if(resaTropTot(_vehRes, dt, false)) { showToast(resaMessage(_vehRes, true), true); return; }
  // Fauteuil roulant (PMR) : délai minimum réglé par l'admin (48 h par défaut) — c33.
  if(document.getElementById('cb-opt-pmr')?.checked && resaTropTot('pmr', dt, false)) { showToast(resaMessage('pmr', true), true); return; }
  if(_madC) {
    const _nowS = now.toISOString().slice(0,16), _pmrM = !!document.getElementById('cb-opt-pmr')?.checked;
    for(const _j of _madC) {
      if(!madHeures(_j.h)) { showToast('Durée de 3 h minimum et 24 h maximum par jour', true); return; }
      if(_j.dt < _nowS) { showToast('Une date de mise à disposition est déjà passée', true); return; }
      if(resaTropTot(_vehRes, _j.dt, false)) { showToast(resaMessage(_vehRes, true), true); return; }
      if(_pmrM && resaTropTot('pmr', _j.dt, false)) { showToast(resaMessage('pmr', true), true); return; }
    }
    if(!SESSION.isGClient && !(madTx(_vehRes) > 0)) { showToast('La mise à disposition n\'est pas disponible pour ce véhicule.', true); return; }
  }
  // Gammes Éco, Classe S, Limousine : seulement si elles sont proposées à ce compte et qu'un prix existe pour ce trajet.
  // Client d'un gérant : pas de prix affiché (c'est le gérant qui fixe son prix), donc pas de condition de prix.
  if(CB_GAMMES_OPTION.includes(_vehRes) && (!cbGammeAutorisee(_vehRes) || (!SESSION.isGClient && !(cbCurrentPrix > 0)))) { showToast('Cette gamme n\'est pas disponible pour ce trajet.', true); return; }
  // Vérifier la capacité du véhicule : un client ne peut pas dépasser (seuls
  // admin/dispatch peuvent forcer). Berline = 4 max.
  const paxCount = parseInt(document.getElementById('cb-pax')?.value) || 1;
  const vehCap = VEH_CAPACITY[cbCurrentVeh] || 99;
  if(paxCount > vehCap) {
    showToast(`${cbNomGamme(cbCurrentVeh)} accueille ${vehCap} passagers maximum. Choisissez un véhicule plus grand pour ${paxCount} passagers.`, true);
    checkVehCapacityClient();
    return;
  }
  // Passagers saisis dans le champ visible "Passager(s) transporté(s)".
  // Une ligne = un passager. Séparateurs tolérés : — / | ou ,
  const paxInfo = (document.getElementById('cb-passagers-info')?.value||'').trim();
  let passagers = [];
  if(paxInfo) {
    passagers = paxInfo.split('\n').filter(l=>l.trim()).map(line=>{
      const parts = line.split(/[—\/|,]/).map(s=>s.trim()).filter(x=>x);
      const nom = parts[0]||line.trim();
      // Chercher un téléphone et un vol dans la ligne
      const telM = line.match(/\+?\d[\d\s]{6,}/);
      const volM = line.match(/\b([A-Z]{2}\s?\d{2,4})\b/);
      const p = nom.split(' ');
      return {
        prenom: p[0]||'',
        nom: p.slice(1).join(' ')||'',
        tel: telM ? telM[0].replace(/\s/g,'') : '',
        vol: volM ? volM[1].replace(/\s/g,'') : '',
        present: true
      };
    });
  }
  // Repli : ancien champ caché si le nouveau est vide
  if(!passagers.length) {
    const paxText=document.getElementById('cb-pax-notes').value;
    passagers=paxText?paxText.split('\n').filter(l=>l.trim()).map(line=>{
    const p=line.split('/').map(s=>s.trim());
    const harrivee=p[0]||'';
    const vol=p[1]||'';
    const terminal=p[2]||'';
    const refClient=p[3]||'';
    // Champ 5 contient: "Prenom Nom [Pays] [+tel]" ou "Prenom Nom" / "+tel"
    const raw5=(p[4]||'').trim();
    const raw6=(p[5]||'').trim();
    // Extraire le téléphone — chercher +XXXX ou suite de chiffres à la fin
    let tel='', nomComplet='';
    // Cas 1: téléphone dans p[5]
    if(raw6 && raw6.replace(/[\s\-\(\)\.]/g,'').match(/^[\+\d]{7,15}$/)){
      tel=raw6;
      nomComplet=raw5;
    } else {
      // Cas 2: téléphone collé à la fin de p[4] ex: "Angela Bruciafreddo Italy +393491972346"
      const telMatch=raw5.match(/(\+[\d\s\-\.]{7,18}|\b[\d]{8,15})$/);
      if(telMatch){
        tel=telMatch[1].trim();
        nomComplet=raw5.slice(0,raw5.lastIndexOf(telMatch[1])).trim();
      } else {
        nomComplet=raw5;
      }
    }
    // Enlever le pays à la fin du nom (mot en majuscule sans chiffres)
    const pays=['Italy','France','Germany','Spain','UK','USA','Belgium','Netherlands','Switzerland','Portugal','Sweden','Norway','Denmark','Finland','Austria','Poland','Brazil','Ireland','Australia','Canada'];
    const words=nomComplet.split(/\s+/);
    if(words.length>1){
      const last=words[words.length-1];
      if(pays.some(c=>c.toLowerCase()===last.toLowerCase())){
        nomComplet=words.slice(0,-1).join(' ');
      }
    }
    const parts=nomComplet.split(/\s+/);
    const prenom=parts[0]||'';
    const nom=parts.slice(1).join(' ');
    return{harrivee,vol,terminal,refClient,prenom,nom,tel,present:true};
  }):[];
  }
  const options = [];
  const nbBebe = parseInt(document.getElementById('cb-opt-bebe-nb')?.value||'0',10);
  if(nbBebe>0) options.push('Siège bébé'+(nbBebe>1?' x'+nbBebe:''));
  const nbReh = parseInt(document.getElementById('cb-opt-rehausseur-nb')?.value||'0',10);
  if(nbReh>0) options.push('Réhausseur'+(nbReh>1?' x'+nbReh:''));
  if(document.getElementById('cb-opt-pmr')?.checked) options.push('Fauteuil roulant');
  if(document.getElementById('cb-opt-animal')?.checked) options.push('Animal');
  let vehChoisi = document.getElementById('cb-veh').value;
  // Fauteuil roulant → forcer Van PMR
  if(document.getElementById('cb-opt-pmr')?.checked) vehChoisi = 'pmr';

  // Mode de paiement (particuliers) : carte / paypal / onboard.
  // Par défaut "onboard" (paiement au chauffeur) — aucun paiement en ligne déclenché.
  const isParticulier = cbEstParticulier();
  // c40 : le partenaire a le choix « En compte » / « Paiement à bord » — son choix est respecté (avant : toujours « facture »).
  const _mpChoisi = document.getElementById('cb-mode-paiement')?.value || '';
  const modePaiement = isParticulier ? (_mpChoisi || 'onboard') : (_mpChoisi === 'onboard' ? 'onboard' : 'facture');
  const paiementLigneEl = document.getElementById('cb-paiement-ligne');
  const prixStripeEl = document.getElementById('cb-prix-stripe');
  // On ne déclenche un paiement en ligne (carte/paypal) que pour un particulier
  // avec un prix estimé ET un mode "carte" ou "paypal".
  const paiementEnLigne = isParticulier && cbCurrentPrix > 0 && (modePaiement==='carte' || modePaiement==='paypal');
  if(paiementEnLigne) {
    if(paiementLigneEl) paiementLigneEl.value = '1';
    if(prixStripeEl) prixStripeEl.value = cbCurrentPrix;
  } else {
    if(paiementLigneEl) paiementLigneEl.value = '';
  }

  closeMo('client-booking');showToast('Envoi en cours...');
  // Géocoder départ ET arrivée — départ sert à l'attribution au plus proche,
  // les deux servent à lancer la navigation Waze/Maps directement (coordonnées).
  const pickupCoords = await geocodeAddress(dep);
  const dropCoords = arr ? await geocodeAddress(arr) : null;
  const isImmediate = document.getElementById('cb-immediate')?.checked;
  // IMPORTANT : enregistrer le prix estimé/calculé sur la course. Sans ça, le
  // prix affiché au client disparaissait après validation (jamais sauvegardé).
  const prixCourse = (typeof cbCurrentPrix !== 'undefined' && cbCurrentPrix > 0) ? cbCurrentPrix : (parseFloat(document.getElementById('cb-prix-stripe')?.value)||0);
  // Prix CHAUFFEUR : calculé via la grille tarifaire du client. Le chauffeur
  // verra ainsi sa part sur les courses créées par un client. Fallback : si
  // aucune grille ne correspond, on met une part par défaut (70% du prix client)
  // pour ne pas laisser le chauffeur sans montant.
  const clientNameForGrid = SESSION.societe || SESSION.name;
  let prixChauffeurCourse = (SESSION.isGClient || _madC) ? 0 : await computeChauffeurPriceForBooking(clientNameForGrid, vehChoisi, dep, arr, prixCourse);
  if(!prixChauffeurCourse && prixCourse > 0) prixChauffeurCourse = Math.round(prixCourse * 0.7);
  // Nouveaux champs : réserver pour autrui (#1), arrêts (#3), code promo (#5)
  const _bookFor = (document.getElementById('cb-other-toggle')?.checked)
    ? { nom: sanitize(document.getElementById('cb-other-nom')?.value||'',80), tel: sanitize(document.getElementById('cb-other-tel')?.value||'',30) }
    : null;
  const _etapes = (window._cbEtapes||[]).map(function(e){return (e.adresse||'').trim();}).filter(Boolean).slice(0,3);
  const _promo = sanitize((document.getElementById('cb-promo')?.value||'').toUpperCase(),40);
  // Remise code promo (validée côté client via window._cbPromo)
  const _remisePromo = (typeof cbPromoDiscount==='function') ? Math.round(cbPromoDiscount(prixCourse||0)) : 0;
  const _prixApresPromo = Math.max(0, (prixCourse||0) - _remisePromo);
  // Si paiement en ligne, on encaisse le montant APRÈS remise.
  if(_remisePromo>0 && prixStripeEl && prixStripeEl.value) prixStripeEl.value = _prixApresPromo;
  // Partenaire : la règle Firebase exige que « client » soit EXACTEMENT le nom
  // de société enregistré pour son compte (/partner_societies/<uid>). On relit
  // ce nom avant l'envoi (un renommage côté admin suffisait à tout bloquer).
  let _clientCourse = SESSION.societe || SESSION.name;
  const _tokRes = await getAuthToken();
  const _uidRes = (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) || SESSION.uid || '';
  if(SESSION.isPartenaire && !SESSION.isGClient && _uidRes) {
    try {
      const rs = await fetch(`${FB_URL}/partner_societies/${_uidRes}.json${authParam(_tokRes)}`);
      const soc = rs.ok ? await rs.json() : null;
      if(typeof soc === 'string' && soc.trim()) _clientCourse = soc;
    } catch(e){}
  }
  const _corpsCourse = {type:'transfert',client:_clientCourse,datetime:dt,depart:dep,arrivee:arr,vehicule:vehChoisi,pax:parseInt(document.getElementById('cb-pax').value)||1,bagages:parseInt(document.getElementById('cb-bagages').value)||0,options,vol:sanitize(document.getElementById('cb-vol').value,20),notes:sanitize(document.getElementById('cb-notes').value,500),passagers,statut:'nouvelle',source:SESSION.isPartenaire?'partenaire':'client',prix:((_remisePromo>0?_prixApresPromo:prixCourse)||null),prixBrut:(_remisePromo>0?(prixCourse||null):null),remisePromo:(_remisePromo||null),prixChauffeur:prixChauffeurCourse||null,mode_paiement:modePaiement,paiement_statut:paiementEnLigne?'en_attente':'',createdByClient:SESSION.name,clientUser:(SESSION.clientUser||SESSION.email||null),createdByUid:((window.fbAuth&&window.fbAuth.currentUser&&window.fbAuth.currentUser.uid)||SESSION.uid||null),partenaireUid:SESSION.isPartenaire?SESSION.partenaireUid:null,createdAt:new Date().toISOString(),pickupLat:pickupCoords?.lat||null,pickupLng:pickupCoords?.lng||null,dropLat:dropCoords?.lat||null,dropLng:dropCoords?.lng||null,passagerAutre:_bookFor,etapes:(_etapes.length?_etapes:null),codePromo:(_promo||null)};
  // Lien de suivi passager (16/12/2026) : le jeton est créé avec la réservation, pour que le client ou le
  // partenaire puisse envoyer le lien de suivi à tout moment (après, la base ne le laisse plus écrire).
  try { if (typeof clJetonSuivi === 'function') _corpsCourse.suiviToken = clJetonSuivi(); } catch(e) {}
  // c40 : paiement à bord → même marquage que les courses du dispatch (payMode 'direct' + marge = commission MOBILEA).
  if(modePaiement === 'onboard' && !SESSION.isGClient) {
    _corpsCourse.payMode = 'direct';
    const _pc = parseFloat(_corpsCourse.prix) || 0, _pch = parseFloat(_corpsCourse.prixChauffeur) || 0;
    if(_pc > 0 && _pch > 0) _corpsCourse.marge = Math.max(0, Math.round((_pc - _pch) * 100) / 100);
  }
  if(SESSION.isGClient) {
    const _p0 = (passagers && passagers[0]) || {};
    const _gc = {
      type:'transfert', datetime:dt, depart:dep.slice(0,200), arrivee:arr.slice(0,200), lieu:'', duree:'',
      vehicule:vehChoisi, pax:_corpsCourse.pax, bagages:_corpsCourse.bagages, bags:_corpsCourse.bagages,
      options:(options && options.length ? options : null), vol:_corpsCourse.vol || '', notes:_corpsCourse.notes || '',
      passagers:(passagers && passagers.length ? passagers : null), client:String(SESSION.societe || '').slice(0,120), tel:_p0.tel || '',
      statut:'nouvelle', source:'client_gerant', creePar:'gerant', gPrive:true,
      gClient:SESSION.gcle, createdByUid:SESSION.gerantUid, soc_nom:SESSION.socNom || '',
      createdBy:String(SESSION.name || '').slice(0,80), clientDemandeurUid:(_uidRes || SESSION.uid),
      donneurOrdre:{ nom:SESSION.socNom || '', contact:'' },
      pickupLat:pickupCoords?.lat||null, pickupLng:pickupCoords?.lng||null, dropLat:dropCoords?.lat||null, dropLng:dropCoords?.lng||null,
      passagerAutre:_bookFor, etapes:(_etapes.length ? _etapes : null), createdAt:new Date().toISOString()
    };
    Object.keys(_gc).forEach(function(k){ if(_gc[k] === null || _gc[k] === undefined) delete _gc[k]; });
    if(SESSION.gcPart && _corpsCourse.suiviToken) _gc.suiviToken = _corpsCourse.suiviToken;     // c73
    if(_madC) { await cbMadEnvoyer({ base:_gc, gclient:true, jours:_madC, dep:dep, vehTarif:_vehRes, tok:_tokRes }); return; }     // c50
    const _rg = await fetch(`${FB_URL}/courses.json${authParam(_tokRes)}`, {
      method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(_gc)
    });
    if(!_rg.ok) {
      showToast('❌ La demande n\'a pas pu être envoyée (code R'+(_rg.status||0)+'). Réessayez ou contactez '+(SESSION.socNom||'votre transporteur')+'.', true);
      try { openMo('client-booking'); } catch(e){}
      return;
    }
    await loadAll();
    showToast('✓ Demande envoyée à '+(SESSION.socNom||'votre transporteur')+' — vous serez prévenu dès qu\'un chauffeur est attribué');
    return;
  }
  if(_madC) { await cbMadEnvoyer({ base:_corpsCourse, gclient:false, jours:_madC, dep:dep, vehTarif:_vehRes, tok:_tokRes, modePaiement:modePaiement, enLigne:paiementEnLigne, isParticulier:isParticulier }); return; }     // c50
  let pushResult = await fetch(`${FB_URL}/courses.json${authParam(_tokRes)}`, {
    method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(_corpsCourse)
  });
  // Compte partenaire pas (encore) complètement configuré côté serveur (rôle
  // ou société manquants) : on enregistre la demande comme une réservation
  // client classique — mêmes droits que tout client — pour qu'elle arrive
  // quand même au dispatch. L'admin répare le compte automatiquement.
  if(!pushResult.ok && SESSION.isPartenaire && (pushResult.status === 401 || pushResult.status === 403)) {
    try {
      const _c2 = Object.assign({}, _corpsCourse, { source:'client', viaPartenaire:true });
      pushResult = await fetch(`${FB_URL}/courses.json${authParam(_tokRes)}`, {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(_c2)
      });
    } catch(e){}
  }
  let pushData = {};
  try { pushData = await pushResult.json(); } catch(e){}
  const newId = pushData && pushData.name;
  // Échec d'enregistrement (refus Firebase, réseau…) : NE PAS annoncer
  // « Demande reçue » ni prévenir le dispatch d'une course qui n'existe pas.
  if(!pushResult.ok || !newId) {
    showToast('❌ La réservation n\'a pas pu être enregistrée (code R'+(pushResult.status||0)+'). Vérifiez votre connexion puis réessayez, ou contactez MOBILEA.', true);
    try { openMo('client-booking'); } catch(e){} // le formulaire garde ce qui a été saisi
    return;
  }
  if(window._cbPromo && window._cbPromo.parrainage && _remisePromo > 0) await parrMarquerUtilise(newId);   // c58 : parrainage consommé
  await loadAll();

  // RÈGLE DES 20 MINUTES : le dispatch automatique au chauffeur le plus proche
  // ne se déclenche QUE si le trajet est dans moins de 20 min. Au-delà, la
  // course reste en "nouvelle" pour que le dispatch/admin l'assigne à la main.
  // (Le bouton "immédiate" n'a plus d'effet : c'est l'heure du trajet qui décide.)
  const DISPATCH_AUTO_THRESHOLD_MIN = 30;   // c33 : demande immédiate = moins de 30 min
  const minutesUntilTrip = (new Date(dt).getTime() - Date.now()) / 60000;
  const autoDispatch = minutesUntilTrip <= DISPATCH_AUTO_THRESHOLD_MIN;

  // Fonction qui envoie la course au(x) chauffeur(s) — appelée soit tout de
  // suite (paiement à bord / facture), soit APRÈS le paiement en ligne réussi.
  const lancerDispatch = async () => {
    if(autoDispatch && newId && SESSION.role === 'client') {
      // Un compte client n'a pas le droit (et ne doit pas avoir le droit) de
      // proposer lui-même la course aux chauffeurs : c'est le dispatch / le
      // secours automatique (chauffeur le plus proche sous 1 min) qui s'en
      // charge. On prévient le staff et on informe le client honnêtement.
      notifierStaff('🆕 Nouvelle réservation (urgente)', `${E(SESSION.societe||SESSION.name)} — ${dep} → ${arr} — ${fdt(dt)}`, 'https://app.mobilea-app.com/#dispatch');
      showToast('✓ Demande immédiate reçue — elle est proposée à nos chauffeurs, vous serez prévenu dès qu\'un chauffeur accepte');
    } else if(autoDispatch && newId) {
      showToast('🔍 Recherche du chauffeur le plus proche...');
      notifierStaff('🆕 Nouvelle réservation (urgente)', `${E(SESSION.societe||SESSION.name)} — ${dep} → ${arr} — ${fdt(dt)}`, 'https://app.mobilea-app.com/#dispatch');
      const started = await startOfferCycle(newId, pickupCoords?.lat||null, pickupCoords?.lng||null);
      if(started) { showToast('✓ Demande envoyée au chauffeur le plus proche — en attente de confirmation'); await loadAll(); }
      else { showToast('Demande envoyée — aucun chauffeur dispo immédiatement', true); }
    } else {
      await notifierStaff('🆕 Nouvelle réservation client', `${E(SESSION.societe||SESSION.name)} — ${dep} → ${arr} — ${fdt(dt)}`, 'https://app.mobilea-app.com/#dispatch');
      showToast('✓ Demande reçue — un dispatcher va vous assigner un chauffeur sous peu');
    }
  };

  // Paiement en ligne (carte/PayPal) : on encaisse D'ABORD, puis on envoie au
  // chauffeur une fois le paiement confirmé. Le paiement à bord / facture
  // n'attend rien : on dispatch directement.
  const montantEnLigne = parseFloat(document.getElementById('cb-prix-stripe')?.value);
  if(paiementEnLigne && montantEnLigne > 0 && newId) {
    openStripePayment({
      courseId: newId,
      clientName: SESSION.societe || SESSION.name || 'Client',
      amount: montantEnLigne,
      desc: dep + ' → ' + arr,
      preferPaypal: modePaiement === 'paypal',
      onPaid: lancerDispatch,   // ← le dispatch ne part qu'après paiement réussi
    });
  } else {
    // Pas de paiement en ligne → on envoie directement au chauffeur/dispatch
    await lancerDispatch();
    // Partenaire / client en compte : proposer de régler tout de suite par carte.
    try { if (!isParticulier && newId && cbCurrentPrix > 0) setTimeout(function(){ clProposerCarte(newId, cbCurrentPrix); }, 900); } catch(e) {}
  }
};

// ═══════════════════════════════════════════════════════════════════
// 🗺️ CARTE DÉTAILLÉE DES TRAJETS D'UN CHAUFFEUR SUR 1 JOURNÉE
// Lit le trail GPS enregistré dans Firebase (gps_trails/{driverId}/{YYYYMMDD})
// puis le segmente automatiquement :
//   - un ARRÊT = GPS statique pendant ≥ 5 min (rayon < 80 m)
//   - un TRAJET = tout mouvement continu entre 2 arrêts
// Interface : modal plein écran avec carte Leaflet + carrousel en bas pour
// naviguer entre trajets (boutons ← / → ou swipe gauche/droite).
// ═══════════════════════════════════════════════════════════════════

// Constantes de segmentation (seuils ajustables)
const _CT_STOP_MIN_MS      = 5 * 60 * 1000;   // 5 min minimum pour un arrêt
const _CT_STOP_RADIUS_KM   = 0.08;            // 80 m de rayon
const _CT_MIN_TRIP_DIST_KM = 0.2;             // trajet < 200 m ignoré (bruit GPS)

window._ctState = window._ctState || { driverId:null, date:null, points:[], trips:[], currentIndex:0 };

// Formate une durée en secondes → "1 h 23 min" ou "7 min" ou "35 s"
function _ctFormatDuration(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return s + ' s';
  const m = Math.round(s / 60);
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h + ' h' + (r ? ' ' + r + ' min' : '');
}

function _ctFormatHMS(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
}

// Calcule la distance totale (en km) d'un tableau de points {lat, lng}
function _ctTotalDistance(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += distanceKm(points[i-1].lat, points[i-1].lng, points[i].lat, points[i].lng);
  }
  return total;
}

// Segmente une liste chronologique de points GPS en trajets + arrêts.
// Retourne un tableau alterné : [trip, stop, trip, stop, ...] avec type='trip'|'stop'.
function _ctSegmentTrips(points) {
  if (!points.length) return [];

  const segments = [];
  let currentPoints = [points[0]];
  let stopCandidateStart = null;      // indice où un arrêt potentiel a commencé
  let stopCandidateCenter = null;

  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    const pTime = new Date(p.at).getTime();

    if (stopCandidateCenter) {
      // On est en train d'évaluer un arrêt potentiel
      const dist = distanceKm(stopCandidateCenter.lat, stopCandidateCenter.lng, p.lat, p.lng);
      if (dist <= _CT_STOP_RADIUS_KM) {
        // Toujours dans le rayon → l'arrêt continue
        const stopDuration = pTime - new Date(points[stopCandidateStart].at).getTime();
        if (stopDuration >= _CT_STOP_MIN_MS) {
          // ★ C'est un vrai arrêt : couper le trajet en cours ici
          const tripPoints = currentPoints.slice();
          const tripDist = _ctTotalDistance(tripPoints);
          if (tripPoints.length >= 2 && tripDist >= _CT_MIN_TRIP_DIST_KM) {
            segments.push({ type:'trip', points: tripPoints, start: tripPoints[0].at, end: tripPoints[tripPoints.length-1].at, distKm: tripDist });
          }
          // Attendre que le chauffeur reparte (sort du rayon)
          let endIdx = i;
          for (let j = i + 1; j < points.length; j++) {
            const pj = points[j];
            const dj = distanceKm(stopCandidateCenter.lat, stopCandidateCenter.lng, pj.lat, pj.lng);
            if (dj > _CT_STOP_RADIUS_KM) break;
            endIdx = j;
          }
          segments.push({
            type: 'stop',
            lat: stopCandidateCenter.lat, lng: stopCandidateCenter.lng,
            start: points[stopCandidateStart].at,
            end: points[endIdx].at,
            durationMs: new Date(points[endIdx].at).getTime() - new Date(points[stopCandidateStart].at).getTime()
          });
          currentPoints = [points[endIdx]];
          i = endIdx;
          stopCandidateStart = null;
          stopCandidateCenter = null;
          continue;
        }
        // Pas encore 5 min → on attend
      } else {
        // Le chauffeur a bougé avant d'atteindre 5 min → l'arrêt était un faux positif
        stopCandidateStart = null;
        stopCandidateCenter = null;
        currentPoints.push(p);
        continue;
      }
    } else {
      // Pas d'arrêt en cours — vérifie si un arrêt commence maintenant
      const prev = points[i-1];
      const ecoule = pTime - new Date(prev.at).getTime();
      const d = distanceKm(prev.lat, prev.lng, p.lat, p.lng);
      // Si point proche du précédent → possible début d'arrêt
      if (d < _CT_STOP_RADIUS_KM && ecoule >= 30000) {
        stopCandidateStart = i - 1;
        stopCandidateCenter = { lat: prev.lat, lng: prev.lng };
      }
      currentPoints.push(p);
    }
  }

  // Dernier trajet (pas suivi d'arrêt)
  if (currentPoints.length >= 2) {
    const d = _ctTotalDistance(currentPoints);
    if (d >= _CT_MIN_TRIP_DIST_KM) {
      segments.push({ type:'trip', points: currentPoints.slice(), start: currentPoints[0].at, end: currentPoints[currentPoints.length-1].at, distKm: d });
    }
  }

  return segments;
}

// Classifie un trajet comme "Professionnel" (associé à une course du jour) ou "Privé"
function _ctClassifyTrip(trip, driverName, driverId, courses) {
  if (!courses || !courses.length) return { kind:'Privé', color:'#6b7280' };
  const start = new Date(trip.start).getTime();
  const end   = new Date(trip.end).getTime();
  // Un trajet est "Professionnel" si on trouve une course du même chauffeur
  // dont l'heure prévue ou l'heure sur place tombe dans la fenêtre.
  const match = courses.find(c => {
    if (c.chauffeur !== driverName && c.chauffeurId !== driverId) return false;
    const refTs = c.heureOnboard ? new Date(c.heureOnboard).getTime()
                 : c.heureSurPlace ? new Date(c.heureSurPlace).getTime()
                 : c.datetime ? new Date(c.datetime).getTime() : null;
    if (!refTs) return false;
    return refTs >= start - 30*60*1000 && refTs <= end + 30*60*1000;
  });
  if (match) return { kind:'Professionnel', color:'#2563eb', course: match };
  return { kind:'Privé', color:'#6b7280' };
}

// Charge le trail GPS d'un chauffeur pour un jour (AAAAMMJJ) depuis Firebase.
// Retourne un tableau de {lat, lng, at} triés chronologiquement.
async function _ctLoadTrail(driverId, dateStr) {
  try {
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/gps_trails/${driverId}/${dateStr}.json${authParam(token)}`);
    if (!r.ok) return [];
    const data = await r.json();
    if (!data || typeof data !== 'object') return [];
    const pts = Object.values(data).filter(p => p && p.lat != null && p.lng != null && p.at);
    pts.sort((a,b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    return pts;
  } catch(e) {
    console.warn('_ctLoadTrail:', e);
    return [];
  }
}

// Ouvre la modal plein écran avec carte + carrousel des trajets du jour.
window.openCarteTrajets = async function(driverId, dateStr) {
  const ch = (D.chauffeurs || []).find(x => x._id === driverId);
  if (!ch) { showToast('Chauffeur introuvable', true); return; }
  const chName = ch.prenom + (ch.nom ? ' ' + ch.nom : '');
  const vehLabel = ch.vehicule ? ({berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'PMR',limousine:'Limousine',classes:'Classe S'}[ch.vehicule] || ch.vehicule) : '';
  const immat = ch.immat || ch.immatriculation || '';

  // Date par défaut : aujourd'hui (YYYYMMDD)
  const now = new Date();
  const p2 = n => String(n).padStart(2,'0');
  const todayStr = '' + now.getFullYear() + p2(now.getMonth()+1) + p2(now.getDate());
  dateStr = dateStr || todayStr;

  // Assure que Leaflet est chargé (on réutilise le loader de la Carte chauffeurs)
  if (!window.L) {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => openCarteTrajets(driverId, dateStr);
    document.head.appendChild(script);
    if (!document.querySelector('link[href*="leaflet@1.9.4"]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(css);
    }
    return;
  }

  // c49 : fermer d'abord la fenêtre Trajets déjà ouverte (changement de jour, autre chauffeur) ; sinon la
  // nouvelle carte se posait sur l'ancienne et plantait (« Map container is already initialized »).
  try { if (window._ctMap) { window._ctMap.remove(); window._ctMap = null; } } catch(e) {}
  { const _ancien = document.getElementById('ct-overlay'); if (_ancien) _ancien.remove(); }
  // Overlay plein écran
  const ov = document.createElement('div');
  ov.id = 'ct-overlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#f3f4f6;display:flex;flex-direction:column';
  ov.innerHTML = `
    <div style="background:#6b7280;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px;flex-shrink:0">
      <button onclick="document.getElementById('ct-overlay').remove()" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;padding:0 6px">‹</button>
      <div style="flex:1">
        <div style="font-size:16px;font-weight:800">Trajets</div>
        <div style="font-size:12px;opacity:0.85">${E(chName)}${immat?' · '+E(immat):''}${vehLabel?' · '+E(vehLabel):''}</div>
      </div>
      <input type="date" id="ct-date" value="${dateStr.slice(0,4)}-${dateStr.slice(4,6)}-${dateStr.slice(6,8)}"
        onchange="openCarteTrajets('${driverId}', this.value.replace(/-/g,''))"
        style="background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:6px 10px;color:#fff;font-size:13px;font-weight:600">
    </div>
    <div id="ct-map" style="flex:1;min-height:200px;background:#e5e7eb"></div>
    <div id="ct-panel" style="flex-shrink:0;background:#fff;border-top:1px solid #e5e7eb;padding:14px 16px;max-height:40vh;overflow-y:auto">
      <div style="text-align:center;color:#9ca3af;padding:20px">⏳ Chargement du trail GPS…</div>
    </div>
  `;
  document.body.appendChild(ov);

  // Init map Leaflet
  const map = window.L.map('ct-map', { zoomControl: true, attributionControl: false }).setView([48.86, 2.35], 10);
  window._ctMap = map;   // c49
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
  setTimeout(() => map.invalidateSize(), 100);

  // Charge et segmente
  const points = await _ctLoadTrail(driverId, dateStr);
  if (!points.length) {
    document.getElementById('ct-panel').innerHTML = `
      <div style="text-align:center;padding:30px 20px;color:#6b7280">
        <div style="font-size:30px;margin-bottom:8px">📭</div>
        <div style="font-weight:700;color:#111;margin-bottom:4px">Aucun déplacement enregistré</div>
        <div style="font-size:12px">Le chauffeur n'a pas de trace GPS pour cette journée.</div>
      </div>`;
    return;
  }

  const segments = _ctSegmentTrips(points);
  const trips = segments.filter(s => s.type === 'trip');
  const stops = segments.filter(s => s.type === 'stop');

  window._ctState = { driverId, dateStr, points, segments, trips, stops, currentIndex: 0, map, layers: [] };

  if (!trips.length) {
    document.getElementById('ct-panel').innerHTML = `
      <div style="text-align:center;padding:30px 20px;color:#6b7280">
        <div style="font-size:30px;margin-bottom:8px">🅿️</div>
        <div style="font-weight:700;color:#111;margin-bottom:4px">Pas de trajet exploitable</div>
        <div style="font-size:12px">Points GPS reçus mais aucun déplacement > 200 m.</div>
      </div>`;
    // Affiche tout de même les points en bleu clair
    if (points.length) {
      window.L.polyline(points.map(p => [p.lat, p.lng]), { color:'#93c5fd', weight:3, opacity:0.6 }).addTo(map);
      map.fitBounds(points.map(p => [p.lat, p.lng]), { padding:[30,30] });
    }
    return;
  }

  _ctRenderTrip(0);
};

// Affiche le trajet d'index donné sur la carte + panel du bas
window._ctRenderTrip = function(idx) {
  const st = window._ctState;
  if (!st || !st.trips || !st.trips[idx]) return;
  st.currentIndex = idx;
  const trip = st.trips[idx];
  const map = st.map;

  // Nettoie les layers précédents
  (st.layers || []).forEach(l => { try { map.removeLayer(l); } catch(e){} });
  st.layers = [];

  // Trace le trajet actuel en bleu épais
  const latlngs = trip.points.map(p => [p.lat, p.lng]);
  const poly = window.L.polyline(latlngs, { color:'#2563eb', weight:5, opacity:0.95 }).addTo(map);
  st.layers.push(poly);

  // Marqueurs début (vert) / fin (damier)
  const startIcon = window.L.divIcon({ className:'', html:'<div style="width:22px;height:22px;background:#16a34a;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>', iconSize:[22,22], iconAnchor:[11,11] });
  const endIcon   = window.L.divIcon({ className:'', html:'<div style="width:22px;height:22px;background:#111;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px">🏁</div>', iconSize:[22,22], iconAnchor:[11,11] });
  const start = window.L.marker(latlngs[0], { icon:startIcon }).addTo(map);
  const end   = window.L.marker(latlngs[latlngs.length-1], { icon:endIcon }).addTo(map);
  st.layers.push(start, end);

  // Affiche TOUS les arrêts (points jaunes) pour voir le contexte
  (st.stops || []).forEach(stop => {
    const stopIcon = window.L.divIcon({ className:'', html:'<div style="width:16px;height:16px;background:#f59e0b;border:2px solid #fff;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,0.25)"></div>', iconSize:[16,16], iconAnchor:[8,8] });
    const m = window.L.marker([stop.lat, stop.lng], { icon:stopIcon })
      .bindPopup('🅿️ Arrêt<br>' + _ctFormatHMS(stop.start) + ' → ' + _ctFormatHMS(stop.end) + '<br>Durée : <b>' + _ctFormatDuration(stop.durationMs) + '</b>');
    m.addTo(map);
    st.layers.push(m);
  });

  map.fitBounds(latlngs, { padding:[40,40] });

  // Classification Pro / Privé
  const ch = (D.chauffeurs||[]).find(x => x._id === st.driverId);
  const chName = ch ? (ch.prenom + (ch.nom?' '+ch.nom:'')) : '';
  const cls = _ctClassifyTrip(trip, chName, st.driverId, D.courses || []);

  const durationMs = new Date(trip.end).getTime() - new Date(trip.start).getTime();
  const nbStopsEntourants = (st.stops || []).filter(s =>
    new Date(s.end).getTime() <= new Date(trip.start).getTime() ||
    new Date(s.start).getTime() >= new Date(trip.end).getTime()
  ).length;

  const startAddr = cls.course ? (cls.course.depart || cls.course.lieu || 'Départ') : ('Point GPS ' + latlngs[0][0].toFixed(5) + ', ' + latlngs[0][1].toFixed(5));
  const endAddr   = cls.course ? (cls.course.arrivee || 'Arrivée') : ('Point GPS ' + latlngs[latlngs.length-1][0].toFixed(5) + ', ' + latlngs[latlngs.length-1][1].toFixed(5));

  const panel = document.getElementById('ct-panel');
  if (!panel) return;

  // Liste des arrêts entre ce trajet et le suivant (si présent)
  const nextTrip = st.trips[idx + 1];
  const stopsBetween = nextTrip ? (st.stops || []).filter(s =>
    new Date(s.start).getTime() >= new Date(trip.end).getTime() &&
    new Date(s.end).getTime() <= new Date(nextTrip.start).getTime()
  ) : [];

  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
      <button onclick="_ctRenderTrip(${idx-1})" ${idx<=0?'disabled':''} style="background:${idx<=0?'#e5e7eb':'#111'};color:${idx<=0?'#9ca3af':'#fff'};border:none;border-radius:8px;padding:8px 14px;font-weight:700;font-size:13px;cursor:${idx<=0?'not-allowed':'pointer'}">← Précédent</button>
      <div style="text-align:center">
        <div style="font-size:15px;font-weight:800;color:#111">Trajet ${idx+1}/${st.trips.length}</div>
        <span style="display:inline-block;background:${cls.color}20;color:${cls.color};border:1px solid ${cls.color};border-radius:12px;padding:2px 10px;font-size:11px;font-weight:700;margin-top:4px">${cls.kind}</span>
      </div>
      <button onclick="_ctRenderTrip(${idx+1})" ${idx>=st.trips.length-1?'disabled':''} style="background:${idx>=st.trips.length-1?'#e5e7eb':'#111'};color:${idx>=st.trips.length-1?'#9ca3af':'#fff'};border:none;border-radius:8px;padding:8px 14px;font-weight:700;font-size:13px;cursor:${idx>=st.trips.length-1?'not-allowed':'pointer'}">Suivant →</button>
    </div>

    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:12px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span style="width:10px;height:10px;background:#16a34a;border-radius:50%;flex-shrink:0"></span>
        <div style="flex:1;min-width:0">
          <div style="font-size:11px;color:#6b7280">${_ctFormatHMS(trip.start)}</div>
          <div style="font-size:13px;color:#111;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(startAddr)}</div>
        </div>
      </div>
      <div style="padding-left:4px;border-left:2px dashed #d1d5db;margin-left:4px;padding-bottom:8px;padding-top:4px">
        <div style="font-size:11px;color:#6b7280;padding-left:14px">
          🚗 <b>${_ctFormatDuration(durationMs)}</b> · ${trip.distKm.toFixed(1)} km
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <span style="width:10px;height:10px;background:#111;border-radius:50%;flex-shrink:0"></span>
        <div style="flex:1;min-width:0">
          <div style="font-size:11px;color:#6b7280">${_ctFormatHMS(trip.end)}</div>
          <div style="font-size:13px;color:#111;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(endAddr)}</div>
        </div>
      </div>
    </div>

    ${stopsBetween.length ? `
      <div style="margin-top:10px">
        <div style="font-size:11px;color:#6b7280;font-weight:700;text-transform:uppercase;margin-bottom:6px">Arrêt${stopsBetween.length>1?'s':''} avant le trajet suivant</div>
        ${stopsBetween.map(s => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:#fef3c7;border:1px solid #fde68a;border-radius:8px;margin-bottom:4px">
            <span style="font-size:16px">🅿️</span>
            <div style="flex:1">
              <div style="font-size:12px;color:#92400e;font-weight:700">${_ctFormatHMS(s.start)} → ${_ctFormatHMS(s.end)}</div>
              <div style="font-size:11px;color:#b45309">Arrêt de <b>${_ctFormatDuration(s.durationMs)}</b></div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${cls.course ? `
      <div style="margin-top:10px;padding:10px;background:#dbeafe;border-left:3px solid #2563eb;border-radius:4px;font-size:11px;color:#1e3a8a">
        Associé à la course : <b>${E(cls.course.client||'')}</b>${cls.course.ref?' (réf. '+E(cls.course.ref)+')':''}
      </div>
    ` : ''}
  `;

  // Gestes swipe sur le panel pour naviguer
  if (!panel._swipeInit) {
    panel._swipeInit = true;
    let touchX = 0;
    panel.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive:true });
    panel.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchX;
      const st2 = window._ctState;
      if (Math.abs(dx) < 60 || !st2) return;
      if (dx < 0 && st2.currentIndex < st2.trips.length-1) _ctRenderTrip(st2.currentIndex+1);
      else if (dx > 0 && st2.currentIndex > 0) _ctRenderTrip(st2.currentIndex-1);
    }, { passive:true });
  }
};

// Centre la carte sur un chauffeur depuis la liste
window._ccCenterOn = function(driverId, lat, lng) {
  if(!ccMap) return;
  ccMap.setView([lat, lng], 15, { animate: true });
  ccMap._userMoved = true; // empêche fitBounds de re-zoomer
  // Ouvre le popup du marker correspondant
  if(ccMarkers[driverId]) {
    try { ccMarkers[driverId].openPopup(); } catch(e){}
  }
  // Scroll vers la carte pour que l'utilisateur voie le résultat
  const cont = document.getElementById('cc-map-container');
  if(cont) cont.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

// ★ TRACÉ GPS EN DIRECT — toggle on/off et clear ──────────────────────────
window.toggleLiveTraces = function() {
  window._ccShowLiveTraces = (window._ccShowLiveTraces === false);
  if(window._ccLiveLines && ccMap) {
    Object.keys(window._ccLiveLines).forEach(function(id){
      try {
        if(window._ccShowLiveTraces) ccMap.addLayer(window._ccLiveLines[id]);
        else ccMap.removeLayer(window._ccLiveLines[id]);
      } catch(e){}
    });
  }
  var btn = document.getElementById('cc-live-trace-btn');
  if(btn) {
    btn.innerHTML = window._ccShowLiveTraces !== false
      ? '<i class="fas fa-route"></i> Masquer les tracés'
      : '<i class="fas fa-route"></i> Afficher les tracés';
  }
  showToast(window._ccShowLiveTraces !== false ? '🟢 Tracés affichés' : '⚪ Tracés masqués');
};
window.clearLiveTraces = function() {
  if(window._ccLiveLines && ccMap) {
    Object.keys(window._ccLiveLines).forEach(function(id){
      try { ccMap.removeLayer(window._ccLiveLines[id]); } catch(e){}
    });
  }
  window._ccLiveLines = {};
  window._ccLiveTraces = {};
  showToast('🧹 Tracés effacés');
};

// ═══════════════════════════════════════════════════════════════════════════
//  HISTORIQUE DE DÉPLACEMENT v2 — tracé nettoyé, résumé de journée, arrêts
//  avec adresse, lecture animée du trajet, lien avec les transferts.
// ═══════════════════════════════════════════════════════════════════════════
const HT = { pts:[], stops:[], courses:[], layers:[], mk:null, timer:null, sim:0, vit:60, nom:'', jour:'', adr:{} };
const HT_ST = { acceptee:'Accepté', en_route:'En route', sur_place:'Sur place', onboard:'Client à bord', depose:'Déposé' };
function htH(ms) { try { return new Date(ms).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }); } catch(e) { return '--:--'; } }
function htDur(min) { min = Math.max(0, Math.round(min)); return min >= 60 ? Math.floor(min/60) + ' h ' + String(min % 60).padStart(2,'0') : min + ' min'; }

// Nettoie la trace brute : points sans heure, GPS imprécis, sauts impossibles.
function htNettoyer(data, dateStr) {
  const brut = []; let imprecis = 0, sauts = 0;
  Object.keys(data || {}).sort().forEach(function(k){
    const p = data[k]; if (!p || !p.lat || !p.lng) return;
    let t = p.at ? new Date(p.at).getTime() : NaN;
    if (isNaN(t) && /^\d{6}$/.test(k)) t = new Date(dateStr + 'T' + k.slice(0,2) + ':' + k.slice(2,4) + ':' + k.slice(4,6)).getTime();
    if (isNaN(t)) return;
    if (p.a != null && p.a > 150) { imprecis++; return; }       // GPS trop imprécis
    brut.push({ lat:p.lat, lng:p.lng, t:t, a:p.a, s:p.s, c:p.c || '', st:p.st || '', i:p.i ? 1 : 0, h:p.h, v:p.v || '' });
  });
  brut.sort(function(a,b){ return a.t - b.t; });
  const vitOk = function(a, b){ const h = (b.t - a.t) / 3600000; return h > 0 && distanceKm(a.lat, a.lng, b.lat, b.lng) / h <= 170; };
  const out = [];
  for (let k = 0; k < brut.length; k++) {
    const p = brut[k], prec = out[out.length - 1], suiv = brut[k + 1];
    if (prec) {
      const d = distanceKm(prec.lat, prec.lng, p.lat, p.lng), dh = (p.t - prec.t) / 3600000;
      if (dh > 0 && d / dh > 170) {                             // saut impossible (> 170 km/h)
        // C'était peut-être le point d'AVANT le mauvais (position périmée) : si ce
        // point-ci est cohérent avec le suivant et avec l'avant-dernier gardé, on
        // retire le point d'avant au lieu d'écarter toute la suite.
        const avant = out[out.length - 2];
        if (suiv && vitOk(p, suiv) && (!avant || vitOk(avant, p))) { out.pop(); sauts++; out.push(p); }
        else sauts++;
        continue;
      }
      // Pic isolé : loin du point d'avant ET d'après alors que ceux-ci sont proches
      if (suiv && d > 0.4 && distanceKm(p.lat, p.lng, suiv.lat, suiv.lng) > 0.4 && distanceKm(prec.lat, prec.lng, suiv.lat, suiv.lng) < 0.15) { sauts++; continue; }
    }
    out.push(p);
  }
  out.stats = { recus: brut.length + imprecis, imprecis: imprecis, sauts: sauts };
  return out;
}
// Arrêt = le véhicule reste dans un rayon de 100 m pendant au moins 3 minutes.
function htArrets(pts) {
  const stops = []; let i = 0;
  while (i < pts.length) {
    let j = i;
    while (j + 1 < pts.length && distanceKm(pts[i].lat, pts[i].lng, pts[j + 1].lat, pts[j + 1].lng) <= 0.1) j++;
    let fin = pts[j].t;
    // Aucun point n'est enregistré à l'arrêt : l'arrêt dure jusqu'au point suivant s'il est tout proche.
    if (j + 1 < pts.length && distanceKm(pts[j].lat, pts[j].lng, pts[j + 1].lat, pts[j + 1].lng) <= 0.25) fin = pts[j + 1].t;
    if (fin - pts[i].t >= 180000) stops.push({ lat:pts[i].lat, lng:pts[i].lng, debut:pts[i].t, fin:fin, i0:i, i1:j });
    i = j + 1;
  }
  return stops;
}
// Trajets de la journée : le parcours est coupé à chaque arrêt (≥ 3 min) et à
// chaque changement de véhicule. Pour chacun : heures, km, durée, vitesse
// moyenne et maximale, véhicule et transfert(s) effectué(s).
function htTrajets(pts, stops) {
  const bornes = []; let deb = 0;
  (stops || []).slice().sort(function(a, b){ return a.i0 - b.i0; }).forEach(function(s){ if (s.i0 > deb) bornes.push([deb, s.i0]); deb = Math.max(deb, s.i1); });
  if (deb < pts.length - 1) bornes.push([deb, pts.length - 1]);
  const morceaux = [];
  bornes.forEach(function(b){
    let k0 = b[0];
    for (let k = b[0] + 1; k <= b[1]; k++) {
      if (pts[k].v && pts[k - 1].v && pts[k].v !== pts[k - 1].v) { morceaux.push([k0, k - 1]); k0 = k; }
    }
    morceaux.push([k0, b[1]]);
  });
  const out = [];
  morceaux.forEach(function(m){
    if (m[1] <= m[0]) return;
    let km = 0, trou = 0, vmax = 0; const cs = [], vehs = {};
    for (let k = m[0]; k <= m[1]; k++) {
      const p = pts[k]; if (p.v) vehs[p.v] = (vehs[p.v] || 0) + 1;
      if (p.c && cs.indexOf(p.c) < 0) cs.push(p.c);
      if (p.s != null && p.s <= 200 && p.s > vmax) vmax = p.s;
      if (k > m[0]) { const a = pts[k - 1]; if (htTrou(a, p)) trou += p.t - a.t; else km += distanceKm(a.lat, a.lng, p.lat, p.lng); }
    }
    if (km < 0.3) return;
    const dureeMin = (pts[m[1]].t - pts[m[0]].t) / 60000, rouleH = Math.max(1 / 60, (pts[m[1]].t - pts[m[0]].t - trou) / 3600000);
    const veh = Object.keys(vehs).sort(function(a, b){ return vehs[b] - vehs[a]; })[0] || '';
    out.push({ i0: m[0], i1: m[1], debut: pts[m[0]].t, fin: pts[m[1]].t, km: km, dureeMin: dureeMin, vmoy: km / rouleH, vmax: Math.round(vmax), veh: veh, courses: cs });
  });
  return out;
}
window.htVoirTrajet = function(n) {
  const tr = HT.trajets && HT.trajets[n]; if (!tr || !ccMap || !window.L) return;
  try { if (HT.trHl) ccMap.removeLayer(HT.trHl); } catch (e) {}
  const ll = HT.pts.slice(tr.i0, tr.i1 + 1).map(function(p){ return [p.lat, p.lng]; });
  HT.trHl = window.L.polyline(ll, { color: '#f43f5e', weight: 9, opacity: 0.75, lineCap: 'round' }).addTo(ccMap);
  HT.layers.push(HT.trHl);
  try { ccMap.fitBounds(HT.trHl.getBounds(), { padding: [50, 50], maxZoom: 16 }); } catch (e) {}
  document.querySelectorAll('.ht-tr').forEach(function(el){ el.style.background = el.dataset.n === String(n) ? 'rgba(244,63,94,.10)' : ''; });
  try { document.getElementById('cc-map-container').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
  htAller(tr.debut);
};
function htTrajetsHtml(trs) {
  if (!trs.length) return '';
  const vehs = []; trs.forEach(function(t){ if (vehs.indexOf(t.veh) < 0) vehs.push(t.veh); });
  const plusieurs = vehs.length > 1;
  const nomCourse = function(id){ const c = (D.courses || []).find(function(x){ return x._id === id; }); return c ? (c.client || 'Transfert') + (c.datetime ? ' ' + String(c.datetime).slice(11, 16) : '') : 'Transfert'; };
  let h = '<div style="padding:12px 14px;border-bottom:1px solid var(--border)"><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:6px">🛣️ Trajets (' + trs.length + ')' + (plusieurs ? ' · ' + vehs.length + ' véhicules' : '') + ' — touchez un trajet pour le voir sur la carte</div>';
  vehs.forEach(function(v){
    if (plusieurs) h += '<div style="margin:8px 0 2px;font-size:12px;font-weight:800;color:var(--white)">🚘 ' + E(v || 'Véhicule non renseigné') + '</div>';
    trs.forEach(function(t, n){
      if (t.veh !== v) return;
      h += '<div class="ht-tr" data-n="' + n + '" onclick="htVoirTrajet(' + n + ')" style="padding:8px 6px;border-top:1px solid var(--border2);cursor:pointer;font-size:12.5px;color:var(--white);border-radius:8px">'
        + '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>Trajet ' + (n + 1) + ' · ' + htH(t.debut) + ' → ' + htH(t.fin) + '</b><span style="font-weight:800">' + t.km.toFixed(1).replace('.', ',') + ' km</span></div>'
        + '<div style="color:var(--muted);font-size:11.5px;margin-top:2px">' + htDur(t.dureeMin) + ' · moyenne ' + Math.round(t.vmoy) + ' km/h' + (t.vmax ? ' · <b style="color:' + (t.vmax > 130 ? '#dc2626' : t.vmax > 90 ? '#d97706' : 'inherit') + '">max ' + t.vmax + ' km/h</b>' : '') + (!plusieurs && t.veh ? ' · 🚘 ' + E(t.veh) : '') + '</div>'
        + (t.courses.length ? '<div style="font-size:11.5px;margin-top:2px;color:#2563eb">🚗 ' + t.courses.map(function(id){ return E(nomCourse(id)); }).join(', ') + '</div>' : '')
        + '</div>';
    });
  });
  return h + '</div>';
}
// Trou de signal : plus de 5 min sans point ET le véhicule a bougé de plus de 250 m.
function htTrou(a, b) { return (b.t - a.t) >= 300000 && distanceKm(a.lat, a.lng, b.lat, b.lng) > 0.25; }
async function htAdresse(lat, lng) {
  const k = lat.toFixed(4) + ',' + lng.toFixed(4);
  if (HT.adr[k] !== undefined) return HT.adr[k];
  try {
    const r = await fetch('https://api.maptiler.com/geocoding/' + lng + ',' + lat + '.json?key=McFYT7ift0ED35g7Kc0B&language=fr&limit=1');
    const d = await r.json();
    const f = d && d.features && d.features[0];
    HT.adr[k] = f ? String(f.place_name_fr || f.place_name || '').replace(/, France$/, '') : '';
  } catch(e) { HT.adr[k] = ''; }
  return HT.adr[k];
}
function htPosA(t) {   // position interpolée à l'instant t
  const p = HT.pts; if (!p.length) return null;
  if (t <= p[0].t) return [p[0].lat, p[0].lng];
  for (let k = 1; k < p.length; k++) {
    if (t <= p[k].t) { const a = p[k - 1], b = p[k], r = (b.t - a.t) > 0 ? (t - a.t) / (b.t - a.t) : 1; return [a.lat + (b.lat - a.lat) * r, a.lng + (b.lng - a.lng) * r]; }
  }
  return [p[p.length - 1].lat, p[p.length - 1].lng];
}
function htIdxA(t) { let best = 0; for (let k = 0; k < HT.pts.length; k++) { if (HT.pts[k].t <= t) best = k; else break; } return best; }

window.effacerTraceChauffeur = function(){
  try { if (HT.timer) { clearInterval(HT.timer); HT.timer = null; } } catch(e){}
  try { if (ccMap) { HT.layers.forEach(function(l){ ccMap.removeLayer(l); }); if (HT.mk) ccMap.removeLayer(HT.mk); } } catch(e){}
  HT.layers = []; HT.mk = null; HT.pts = []; HT.stops = []; HT.courses = []; HT.trajets = []; HT.trHl = null;
  window._ccTrace = null;
  const info = document.getElementById('cc-hist-info'); if (info) info.textContent = '';
  const pn = document.getElementById('cc-hist-panel'); if (pn) pn.remove();
};


// ── Lecture animée
function htAller(t) {
  if (!HT.pts.length || !ccMap) return;
  const d = HT.pts[0].t, f = HT.pts[HT.pts.length - 1].t;
  HT.sim = Math.min(f, Math.max(d, t));
  const q = htPosA(HT.sim);
  if (!HT.mk) HT.mk = window.L.marker(q, { zIndexOffset:1000, icon:window.L.divIcon({ className:'', iconSize:[34,34], iconAnchor:[17,17], html:'<div style="width:34px;height:34px;border-radius:50%;background:#111827;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-size:16px">🚘</div>' }) }).addTo(ccMap);
  else HT.mk.setLatLng(q);
  const h = document.getElementById('ht-heure'); if (h) h.textContent = htH(HT.sim);
  const sl = document.getElementById('ht-slider'); if (sl && f > d) sl.value = Math.round((HT.sim - d) / (f - d) * 1000);
}
window.htCurseur = function(v) {
  if (!HT.pts.length) return;
  const d = HT.pts[0].t, f = HT.pts[HT.pts.length - 1].t;
  htAller(d + (f - d) * (parseInt(v) || 0) / 1000);
  try { if (!ccMap.getBounds().contains(HT.mk.getLatLng())) ccMap.panTo(HT.mk.getLatLng()); } catch(e){}
};
window.htLecture = function() {
  const btn = document.getElementById('ht-play');
  if (HT.timer) { clearInterval(HT.timer); HT.timer = null; if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Rejouer'; return; }
  if (!HT.pts.length) return;
  const d = HT.pts[0].t, f = HT.pts[HT.pts.length - 1].t;
  if (HT.sim >= f - 1000) HT.sim = d;
  if (btn) btn.innerHTML = '<i class="fas fa-pause"></i> Pause';
  HT.timer = setInterval(function(){
    if (!document.getElementById('cc-hist-panel')) { clearInterval(HT.timer); HT.timer = null; return; }
    // Toute la journée défile en ~HT.vit secondes ; les arrêts passent 8× plus vite.
    let pas = (f - d) / (HT.vit * 10);
    const k = htIdxA(HT.sim), a = HT.pts[k], b = HT.pts[k + 1];
    if (a && b && (b.t - a.t) > 180000 && distanceKm(a.lat, a.lng, b.lat, b.lng) < 0.25) pas *= 8;
    htAller(HT.sim + Math.max(pas, 1000));
    try { if (!ccMap.getBounds().pad(-0.1).contains(HT.mk.getLatLng())) ccMap.panTo(HT.mk.getLatLng()); } catch(e){}
    if (HT.sim >= f) { clearInterval(HT.timer); HT.timer = null; if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Rejouer'; }
  }, 100);
};
window.HT = HT;

// NOM AFFICHÉ AU CHAUFFEUR pour une course. Pour les clients "grossistes" B2B
// (ex: Valoritel), le chauffeur ne doit PAS voir le nom de la société mais le
// nom du PASSAGER réel qu'il transporte. On retourne donc le 1er passager
// présent si la course en a un ; sinon on retombe sur le nom client.
// ── SÉLECTEUR DE CONTACT (appel / SMS / WhatsApp) ─────────────────────
// Quand une course a plusieurs passagers avec téléphone, le chauffeur peut
// choisir qui appeler via un modal plutôt que d'être forcé sur le 1er pax.

// Collecte tous les contacts téléphoniques disponibles pour une course :
// le client principal (c.tel) + chaque passager avec un numéro. Déduplique
// par numéro normalisé pour éviter les doublons client == passager1.
function _collectCourseContacts(course) {
  if(!course) return [];
  healCoursePax(course);
  const out = [];
  // 1) Client principal (champ c.tel ou c.telPassager — numéro de réservation)
  const telClient = (course.tel || course.telPassager || '').toString().trim();
  if(telClient) {
    out.push({
      label: course.client || 'Client',
      role: 'Client',
      tel: telClient
    });
  }
  // 2) Passagers avec téléphone
  (course.passagers || []).forEach((p, i) => {
    if(!p) return;
    const t = (p.tel || '').trim();
    if(!t) return;
    const nom = ((p.prenom||'') + ' ' + (p.nom||'')).trim() || ('Passager ' + (i+1));
    out.push({
      label: nom,
      role: 'Passager ' + (i+1) + (p.vol ? ' · vol ' + p.vol : ''),
      tel: t
    });
  });
  // 3) Dédup par numéro normalisé (pour ne pas lister 2x le même num)
  const seen = new Set();
  return out.filter(ct => {
    const n = String(ct.tel).replace(/\D/g,'').replace(/^0033/,'33').replace(/^0/,'33');
    if(seen.has(n)) return false;
    seen.add(n);
    return true;
  });
}

// Normalise un numéro en format international +33… pour tel: / sms: / WhatsApp
function _normalizeTelForContact(tel) {
  const digits = String(tel||'').replace(/[^0-9+]/g,'');
  if(!digits) return { tel:'', wa:'' };
  let telIntl;
  if(digits.startsWith('+'))        telIntl = digits;
  else if(digits.startsWith('00'))  telIntl = '+' + digits.slice(2);
  else if(digits.startsWith('0'))   telIntl = '+33' + digits.slice(1);
  else                              telIntl = '+' + digits;
  return { tel: telIntl, wa: telIntl.replace(/[^0-9]/g,'') };
}

// Ouvre le sélecteur de contact (appel / sms / whatsapp) pour la course.
// action ∈ { 'call', 'sms', 'whatsapp' }
window.openContactChooser = function(courseId, action) {
  const c = (D.courses||[]).find(x => x._id === courseId);
  if(!c) { showToast('Course introuvable', true); return; }
  const contacts = _collectCourseContacts(c);
  if(!contacts.length) { showToast('Aucun numéro disponible', true); return; }
  // Si un seul contact malgré tout → raccourci direct
  if(contacts.length === 1) {
    const t = _normalizeTelForContact(contacts[0].tel);
    if(action === 'call')          location.href = 'tel:' + t.tel;
    else if(action === 'sms')      location.href = 'sms:' + t.tel;
    else if(action === 'whatsapp') window.open('https://wa.me/' + t.wa, '_blank');
    return;
  }
  const title = action === 'call' ? '📞 Appeler qui ?'
              : action === 'sms'  ? '💬 Envoyer un SMS à qui ?'
              :                     '📱 WhatsApp à qui ?';
  const color = action === 'call' ? '#22c55e'
              : action === 'sms'  ? '#2563eb'
              :                     '#25d366';
  const emoji = action === 'call' ? '📞'
              : action === 'sms'  ? '💬'
              :                     '📱';
  // Supprimer un éventuel modal précédent
  const old = document.getElementById('_contactChooser');
  if(old) old.remove();
  const modal = document.createElement('div');
  modal.id = '_contactChooser';
  // z-index MAX pour passer par-dessus la fiche réservation (z-index:650) et
  // toute autre modal de l'app. Positionnement explicite (top/left/right/bottom)
  // plutôt que `inset:0` pour éviter certains soucis de WKWebView iOS.
  modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:2147483647;display:flex;align-items:flex-end;justify-content:center;padding:0;animation:_ccFadeIn 0.2s ease-out';
  if(!document.getElementById('_ccAnim')) {
    const st = document.createElement('style');
    st.id = '_ccAnim';
    st.textContent = '@keyframes _ccFadeIn{from{opacity:0}to{opacity:1}}@keyframes _ccSlideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}';
    document.head.appendChild(st);
  }
  const rows = contacts.map(ct => {
    const t = _normalizeTelForContact(ct.tel);
    let href, target = '';
    if(action === 'call')          href = 'tel:' + t.tel;
    else if(action === 'sms')      href = 'sms:' + t.tel;
    else { href = 'https://wa.me/' + t.wa; target = ' target="_blank"'; }
    return '<a href="' + href + '"' + target + ' onclick="setTimeout(function(){var m=document.getElementById(\'_contactChooser\');if(m)m.remove();},150)" '
         + 'style="display:flex;align-items:center;gap:12px;padding:14px;margin-bottom:8px;background:#f8f9fb;border:1px solid #e5e7eb;border-radius:12px;text-decoration:none;color:#111">'
      + '<div style="width:42px;height:42px;background:' + color + ';border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;flex-shrink:0">' + emoji + '</div>'
      + '<div style="flex:1;min-width:0">'
        + '<div style="font-size:14px;font-weight:700;color:#111;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + E(ct.label) + '</div>'
        + '<div style="font-size:11px;color:#5f6368;margin-bottom:2px">' + E(ct.role) + '</div>'
        + '<div style="font-size:13px;color:#111;font-weight:600;letter-spacing:0.3px">' + E(ct.tel) + '</div>'
      + '</div>'
      + '<div style="color:' + color + ';font-size:22px;font-weight:700">›</div>'
    + '</a>';
  }).join('');
  modal.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;max-width:520px;width:100%;padding:18px 16px 28px;max-height:75vh;overflow-y:auto;box-shadow:0 -10px 40px rgba(0,0,0,0.25);animation:_ccSlideUp 0.25s ease-out">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">'
      + '<div style="font-size:17px;font-weight:800;color:#111">' + title + '</div>'
      + '<button onclick="document.getElementById(\'_contactChooser\').remove()" style="background:#f3f4f6;border:none;width:32px;height:32px;border-radius:50%;font-size:20px;cursor:pointer;color:#5f6368;line-height:1;padding:0">×</button>'
    + '</div>'
    + '<div style="font-size:12px;color:#5f6368;margin-bottom:12px">' + contacts.length + ' contact' + (contacts.length>1?'s':'') + ' disponible' + (contacts.length>1?'s':'') + ' sur cette course</div>'
    + rows
  + '</div>';
  // Clic sur le fond noir → ferme
  modal.addEventListener('click', function(e){
    if(e.target === modal) modal.remove();
  });
  // Append au body puis FORCE ré-ordre : le modal doit être le DERNIER enfant
  // du body pour être au-dessus même si une fiche réservation plein-écran est
  // déjà ouverte. En plus du z-index max, l'ordre DOM garantit la stacking.
  document.body.appendChild(modal);
  // Safety : refocus sur le modal pour que les interactions tactiles aillent dessus
  setTimeout(function(){
    try {
      if(modal.parentNode !== document.body) {
        document.body.appendChild(modal);
      }
    } catch(e){}
  }, 0);
};

function nomPassagerChauffeur(course) {
  healCoursePax(course); // auto-rattrapage des courses saisies avec l'ancien parser
  // 1) Tableau de passagers structuré (c.passagers)
  const pax = Array.isArray(course.passagers) ? course.passagers : [];
  const p = pax.find(x => x && x.present !== false && ((x.prenom||'').trim() || (x.nom||'').trim()))
         || pax.find(x => x && ((x.prenom||'').trim() || (x.nom||'').trim()));
  if(p) {
    const nom = ((p.prenom||'') + (p.nom ? ' ' + p.nom : '')).trim();
    if(nom) return nom;
  }
  // 2) Champ passager simple (c.passager) — utilisé par de nombreuses courses
  if((course.passager||'').trim()) return course.passager.trim();
  // 3) Repli : nom du client
  return course.client || '—';
}

// Téléphone du passager à afficher au chauffeur (1er passager, sinon c.tel).
function telPassagerChauffeur(course) {
  healCoursePax(course); // auto-rattrapage
  const pax = Array.isArray(course.passagers) ? course.passagers : [];
  const p = pax.find(x => x && x.present !== false && (x.tel||'').trim())
         || pax.find(x => x && (x.tel||'').trim());
  return (p && p.tel) ? p.tel : (course.tel || course.telPassager || '');
}

function fmtWaitDuration(min) {
  if(min < 60) return min+' min';
  const h = Math.floor(min/60), m = min%60;
  return h+'h'+(m>0?String(m).padStart(2,'0'):'');
}

function renderComptesClients(){
  const tb=document.getElementById('tb-comptes-clients');if(!tb)return;
  const accounts=D.client_accounts||[];
  if(!accounts.length){tb.innerHTML=`<tr><td colspan="5" class="t-empty"><i class="fas fa-building"></i><p>Aucun compte client</p></td></tr>`;return;}
  tb.innerHTML=accounts.map(a=>`<tr>
    <td><strong>${E(a.user||'—')}</strong></td>
    <td>${E(a.prenom||'')} ${E(a.nom||'')}</td>
    <td><span class="bdg bdg-gold">${E(a.societe||'—')}</span></td>
    <td style="font-size:11px;color:var(--muted)">${a.createdAt?new Date(a.createdAt).toLocaleDateString('fr-FR'):'—'}</td>
    <td><div style="display:flex;gap:5px"><button class="btn btn-s btn-xs" onclick="openClientAccountModal('${a._id}')" aria-label="Modifier"><i class="fas fa-edit" aria-hidden="true"></i></button><button class="btn btn-d btn-xs" onclick="delClientAccount('${a._id}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button></div></td>
  </tr>`).join('');
}

window.openClientAccountModal=function(id){
  const sel=document.getElementById('ca-societe');
  sel.innerHTML='<option value="">— Choisir —</option>'+D.clients.map(c=>`<option value="${E(c.nom)}">${E(c.commercial||c.nom)}</option>`).join('');
  document.getElementById('ca-edit-id').value='';
  ['ca-user','ca-prenom','ca-nom-field','ca-email','ca-tel','ca-pass'].forEach(id2=>{const el=document.getElementById(id2);if(el)el.value='';});
  const _pc=document.getElementById('ca-partner'); if(_pc) _pc.checked=false;
  const _pcRow=document.getElementById('ca-partner')?.closest('.fld');
  document.getElementById('ca-user').disabled=false;
  if(id){
    const a=(D.client_accounts||[]).find(x=>x._id===id);if(!a)return;
    if(_pcRow) _pcRow.style.display=''; // on autorise la conversion d'un compte existant en partenaire
    if(_pc) _pc.checked = (a.type === 'partner');
    document.getElementById('ca-edit-id').value=id;document.getElementById('ca-user').value=a.user||'';document.getElementById('ca-prenom').value=a.prenom||'';document.getElementById('ca-nom-field').value=a.nom||'';document.getElementById('ca-societe').value=a.societe||'';document.getElementById('ca-email').value=a.email||'';document.getElementById('ca-tel').value=a.tel||'';document.getElementById('ca-user').disabled=true;
    document.getElementById('ca-modal-title').textContent='Modifier compte Client';document.getElementById('ca-pass-label').textContent='Nouveau mot de passe';document.getElementById('ca-pass-hint').style.display='block';document.getElementById('ca-save-lbl').textContent='Enregistrer';
  } else {
    if(_pcRow) _pcRow.style.display='';
    document.getElementById('ca-modal-title').textContent='Nouveau compte Client';document.getElementById('ca-pass-label').textContent='Mot de passe *';document.getElementById('ca-pass-hint').style.display='none';document.getElementById('ca-save-lbl').textContent='Créer';
  }
  openMo('client-account');
};

window.saveClientAccount=async function(){
  const editId=document.getElementById('ca-edit-id').value;
  const user=document.getElementById('ca-user').value.trim();const prenom=document.getElementById('ca-prenom').value.trim();
  const nom=document.getElementById('ca-nom-field').value.trim();const societe=document.getElementById('ca-societe').value;
  const pass=document.getElementById('ca-pass').value.trim();const email=(document.getElementById('ca-email').value||'').trim().toLowerCase();const tel=document.getElementById('ca-tel').value.trim();
  if(!prenom||!societe){showToast('Prénom et société obligatoires',true);return;}
  if(editId){
    const estPartenaire = document.getElementById('ca-partner')?.checked === true;
    const compte = (D.client_accounts||[]).find(x=>x._id===editId) || {};
    if(pass && pass.length<8){showToast('Min. 8 caractères',true);return;}
    const update={prenom,nom,societe,email,tel,updatedAt:new Date().toISOString()};
    // IMPORTANT : le mot de passe ne doit JAMAIS être stocké tel quel dans la
    // fiche (update.pass) — ça ne change pas le vrai mot de passe de connexion
    // (Firebase Auth), donc le client ne pouvait jamais se reconnecter avec le
    // nouveau mot de passe. On passe par le worker sécurisé (même mécanisme
    // que pour les chauffeurs), qui met à jour le VRAI compte Auth.
    const ancienEmail = (compte.email||'').toLowerCase();
    const emailChange = email && email !== ancienEmail;
    if(pass || emailChange) {
      if(!email || !isValidEmail(email)) { showToast('Email valide requis pour changer le mot de passe ou l\'email', true); return; }
      try {
        const idToken = await getAuthToken();
        if(!idToken) { showToast('Session expirée — reconnectez-vous', true); return; }
        const resp = await fetch(CHAUFFEUR_AUTH_URL, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ idToken, chauffeurId: null, uid: compte.uid||null, email, password: pass||null, oldEmail: ancienEmail||null })
        });
        const res = await resp.json().catch(()=>({}));
        if(!resp.ok || !res.ok) {
          const map = {
            not_authorized: 'Action réservée à l\'administrateur.',
            invalid_caller_token: 'Session invalide — reconnectez-vous.',
            create_failed: 'Création du compte impossible' + (res.detail?' : '+res.detail:'') + '.',
            update_failed: 'Mise à jour du compte impossible' + (res.detail?' : '+res.detail:'') + '.',
            service_auth_failed: 'Service de comptes indisponible. Réessayez.',
          };
          showToast(map[res.error] || ('Erreur compte' + (res.error?' ('+res.error+')':'')), true);
          return;
        }
        if(res.uid) update.uid = res.uid;
      } catch(e) { showToast('Erreur réseau lors de la mise à jour du compte', true); return; }
    }
    // Conversion en partenaire : marquer le type. On a besoin de l'UID Firebase
    // du compte pour poser le rôle dans /roles. On utilise en priorité l'UID
    // que le worker vient de renvoyer (update.uid, cas création/MAJ via le
    // worker ci-dessus) — sinon celui déjà connu sur la fiche.
    let partnerUid = update.uid || compte.uid || null;
    if(estPartenaire) {
      update.type = 'partner';
      // Si l'UID n'est pas connu, tenter de le récupérer via l'email + mot de passe
      // saisi (compte Auth existant). Sans mot de passe, on ne peut pas : on le
      // signalera pour attribution manuelle.
      if(!partnerUid && email && pass && window.firebase && firebase.initializeApp) {
        try {
          const secApp = firebase.initializeApp(firebaseConfig, 'SecEd_'+Date.now());
          const signIn = await secApp.auth().signInWithEmailAndPassword(email, pass);
          partnerUid = signIn?.user?.uid || null;
          await secApp.auth().signOut(); await secApp.delete();
          if(partnerUid) update.uid = partnerUid;
        } catch(e) { /* mauvais mdp / compte inexistant : uid à poser à la main */ }
      }
    }
    await fbUpdate('client_accounts',editId,update);
    let roleMsg = '';
    if(estPartenaire) {
      if(partnerUid) {
        const ok = await fbSetRole(partnerUid, 'partenaire');
        if(!ok) roleMsg = ' — mais le rôle n\'a pas pu être attribué (voir message ci-dessus)';
        // Enregistrer la société de ce partenaire (utilisée par les règles
        // Firebase pour que TOUS les comptes d'une même société voient les
        // mêmes courses, pas seulement celles créées par ce compte précis).
        try { await fbSetPartnerSociety(partnerUid, societe); } catch(e){}
      } else {
        roleMsg = ' — UID introuvable : entrez le mot de passe du partenaire pour lier son compte, ou attribuez le rôle à la main dans la console';
      }
    }
    closeMo('client-account');await loadAll();showToast('Compte mis à jour ✓'+roleMsg, !!roleMsg);
  } else {
    const estPartenaire = document.getElementById('ca-partner')?.checked === true;
    if(!user||!pass){showToast('Identifiant et mot de passe requis',true);return;}
    if(!email||!isValidEmail(email)){showToast('Email valide requis (format: nom@domaine.com)',true);return;}
    const _conflit = emailConflitRole(email, 'client', null);
    if(_conflit){showToast(`Cet email est déjà utilisé par un compte ${_conflit}. Utilisez une autre adresse.`,true);return;}
    if(pass.length<8){showToast('Min. 8 caractères',true);return;}
    const existing=await fbGet('client_accounts');
    if(existing.find(a=>a.user===user)){showToast('Identifiant déjà utilisé',true);return;}
    // Créer le compte Firebase Auth — on récupère l'UID (nécessaire pour poser
    // le rôle "partenaire" dans /roles).
    let authCreated = false;
    let partnerUid = null;
    if(window.firebase && firebase.initializeApp) {
      try {
        const secApp = firebase.initializeApp(firebaseConfig, 'SecCl_'+Date.now());
        const cred = await secApp.auth().createUserWithEmailAndPassword(email, pass);
        partnerUid = cred?.user?.uid || null;
        await secApp.auth().signOut();
        await secApp.delete();
        authCreated = true;
      } catch(e) {
        if(e.code==='auth/email-already-in-use') {
          authCreated=true;
          // Compte Auth déjà existant : on tente de récupérer son UID pour le rôle.
          if(estPartenaire) {
            try {
              const secApp2 = firebase.initializeApp(firebaseConfig, 'SecCl2_'+Date.now());
              const signIn = await secApp2.auth().signInWithEmailAndPassword(email, pass);
              partnerUid = signIn?.user?.uid || null;
              await secApp2.auth().signOut();
              await secApp2.delete();
            } catch(e2) { /* mauvais mdp pour un compte existant : rôle à poser à la main */ }
          }
        }
        else { showToast('Erreur création de compte. Réessayez.',true); return; }
      }
    }
    const accountData = {user:sanitize(user,50),prenom:sanitize(prenom,50),nom:sanitize(nom,50),societe,email:sanitize(email,100),tel:sanitize(tel,20),createdAt:new Date().toISOString()};
    if(estPartenaire) { accountData.type = 'partner'; if(partnerUid) accountData.uid = partnerUid; }
    if(!authCreated) accountData.pass=pass; // secours si Auth indispo
    await fbPush('client_accounts', accountData);
    // Attribuer le rôle "partenaire" dans /roles (cloisonnement serveur).
    let roleOk = true;
    if(estPartenaire && partnerUid) {
      roleOk = await fbSetRole(partnerUid, 'partenaire');
      try { await fbSetPartnerSociety(partnerUid, societe); } catch(e){}
    }
    closeMo('client-account');await loadAll();
    if(estPartenaire && !partnerUid) {
      showToast(`Compte "${user}" créé, mais l'UID n'a pas pu être récupéré — attribuez le rôle "partenaire" à la main dans la console.`, true);
    } else if(estPartenaire && !roleOk) {
      showToast(`Compte "${user}" créé, mais le rôle n'a pas pu être attribué (voir message ci-dessus).`, true);
    } else {
      showToast(`Compte ${estPartenaire?'partenaire':''} "${user}" créé ✓`);
    }
  }
};

async function delClientAccount(id){showConfirm('Supprimer ce compte ?','',async()=>{await fbDelete('client_accounts',id);await loadAll();showToast('Compte supprimé');});}

let gpsInterval = null;
let gpsActive = false;
let _wakeLock = null;        // WakeLockSentinel — garde l'écran allumé en course
let _lastGpsPos = null;      // dernière position connue (pour flush en arrière-plan)

// ── EN SERVICE / HORS SERVICE (style Uber) ──
let _driverOnService = true;
let _driverInactivityTimer = null;
let _driverTimeoutHours = 5; // Valeur par défaut, modifiable par admin

// Sauvegarder le réglage de timeout chauffeur
window.saveDriverTimeout = async function(hours) {
  _driverTimeoutHours = parseInt(hours) || 5;
  try {
    const token = await getAuthToken();
    await fetch(`${FB_URL}/settings/global.json${authParam(token)}`, {
      method:'PATCH', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({driverTimeoutHours: _driverTimeoutHours})
    });
    showToast(`Timeout chauffeur : ${_driverTimeoutHours}h ✓`);
  } catch(e) {}
};

// Charger le réglage au démarrage
async function loadDriverTimeout() {
  try {
    const token = await getAuthToken();
    const r = await fetch(`${FB_URL}/settings/global.json${authParam(token)}`);
    const s = await r.json();
    if(s?.driverTimeoutHours) {
      _driverTimeoutHours = parseInt(s.driverTimeoutHours) || 5;
    }
    const sel = document.getElementById('set-driver-timeout');
    if(sel) sel.value = String(_driverTimeoutHours);
    // Réglage : envoi automatique de SMS activé/désactivé (défaut = activé)
    window._smsEnabled = (s?.smsEnabled !== false);
    const smsToggle = document.getElementById('sms-toggle');
    if(smsToggle) smsToggle.checked = window._smsEnabled;
    updateSmsToggleLabel();
    // Réglage : horaires de rappel avant chaque course (en minutes). Défaut 60 + 30.
    window._rappelOffsets = (Array.isArray(s?.rappelOffsets) && s.rappelOffsets.length) ? s.rappelOffsets.slice() : [60, 30];
    try { majRappelUI(); } catch(e){}
  } catch(e) {}
}

// Reflète la config des rappels dans les cases à cocher des Réglages.
function majRappelUI(){
  var offs = window._rappelOffsets || [60,30];
  document.querySelectorAll('.rappel-opt').forEach(function(cb){ cb.checked = offs.indexOf(parseInt(cb.value))>=0; });
  // Horaire personnalisé = tout offset qui ne fait pas partie des cases standard.
  var std = [15,30,60,120];
  var custom = offs.filter(function(o){ return std.indexOf(o)<0; })[0];
  var ci = document.getElementById('rappel-custom'), cu = document.getElementById('rappel-custom-unit');
  if(ci && custom){
    if(custom%60===0 && cu){ ci.value = custom/60; cu.value='60'; } else { ci.value = custom; if(cu) cu.value='1'; }
  } else if(ci){ ci.value=''; }
  var et = document.getElementById('rappel-etat');
  if(et){ et.textContent = offs.length ? ('Actifs : '+offs.slice().sort(function(a,b){return b-a;}).map(_fmtOffset).join(' · ')) : 'Aucun rappel'; }
}
function _fmtOffset(m){ return (m>=60 && m%60===0) ? (m/60)+' h' : m+' min'; }

// Enregistre la config des rappels (admin/dispatch uniquement).
window.saveRappelConfig = async function(){
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)){ showToast('Seul un admin ou dispatch peut modifier les rappels', true); return; }
  var offs = [];
  document.querySelectorAll('.rappel-opt:checked').forEach(function(cb){ var v=parseInt(cb.value); if(v>0 && offs.indexOf(v)<0) offs.push(v); });
  var ci = document.getElementById('rappel-custom'), cu = document.getElementById('rappel-custom-unit');
  var cv = ci ? parseInt(ci.value) : 0;
  if(cv>0){ var mins = cv * (cu && cu.value==='60' ? 60 : 1); if(mins>0 && mins<=2880 && offs.indexOf(mins)<0) offs.push(mins); }
  offs.sort(function(a,b){return b-a;});
  window._rappelOffsets = offs;
  try {
    await fbUpdate('settings', 'global', { rappelOffsets: offs, updatedAt:new Date().toISOString() });
    majRappelUI();
    showToast(offs.length ? '✅ Rappels enregistrés' : '🔕 Aucun rappel — désactivés');
  } catch(e){ showToast('Erreur enregistrement', true); }
};

function updateSmsToggleLabel() {
  const lbl = document.getElementById('sms-toggle-label');
  const wrap = document.getElementById('sms-toggle-wrap');
  const knob = document.getElementById('sms-toggle-knob');
  const track = knob ? knob.previousElementSibling : null;
  const on = window._smsEnabled;
  if(lbl) lbl.textContent = on ? '🔔 SMS automatiques ACTIVÉS' : '🔕 SMS automatiques DÉSACTIVÉS';
  if(wrap) wrap.style.background = on ? 'rgba(34,197,94,0.12)' : 'rgba(148,148,148,0.15)';
  if(knob) knob.style.left = on ? '25px' : '3px';
  if(track) track.style.background = on ? '#22c55e' : '#999';
}

// Bascule l'envoi automatique de SMS (admin/dispatch uniquement) — sauvegardé pour tous
window.toggleSmsAuto = async function(el) {
  // Sécurité : seul un admin ou un dispatch peut changer ce réglage.
  if(!SESSION || !['admin','dispatch'].includes(SESSION.role)) {
    if(el) el.checked = window._smsEnabled; // remettre l'état précédent
    showToast('Seul un administrateur ou un dispatch peut modifier ce réglage', true);
    return;
  }
  window._smsEnabled = el.checked;
  updateSmsToggleLabel();
  try {
    await fbUpdate('settings', 'global', { smsEnabled: window._smsEnabled });
    showToast(window._smsEnabled ? '🔔 SMS automatiques activés' : '🔕 SMS automatiques désactivés');
  } catch(e) { showToast('Erreur enregistrement', true); }
};

// Réinitialiser le timer d'inactivité chauffeur à chaque interaction
function resetDriverInactivity() {
  if(SESSION?.role !== 'chauffeur' || !_driverOnService) return;
  if(_driverInactivityTimer) clearTimeout(_driverInactivityTimer);
  const timeoutMs = _driverTimeoutHours * 3600000;
  _driverInactivityTimer = setTimeout(async () => {
    if(!_driverOnService || SESSION?.role !== 'chauffeur') return;
    showToast(`⏰ ${_driverTimeoutHours}h sans activité — déconnexion automatique`, true);
    _driverOnService = false;
    const me = D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
    if(me) await fbUpdate('chauffeurs', me._id, {statut:'indisponible', gpsActive:false});
    await addLog(`${SESSION.name} déconnecté automatiquement (${_driverTimeoutHours}h inactif)`);
    if(typeof gpsInterval !== 'undefined' && gpsInterval) { clearInterval(gpsInterval); gpsInterval=null; }
    if(window._driverWatchInterval) { clearInterval(window._driverWatchInterval); window._driverWatchInterval=null; }
    try { appareilLiberer(); } catch(e){}          // un seul appareil : le compte redevient libre
    localStorage.removeItem(ADMIN_KEY);
    try { localStorage.removeItem(SESSION_ACTIVITE_CLE); sessionStorage.clear(); } catch(e){}
    viderCacheOffline();
    if(window.fbAuth) { try { window.fbAuth.signOut(); } catch(e){} }
    SESSION = { role:null, name:null, uid:null };
    setTimeout(() => location.reload(), 3000);
  }, timeoutMs);
}

// Écouter toutes les interactions pour réinitialiser le timer
['click','touchstart','scroll','keydown'].forEach(evt => {
  document.addEventListener(evt, resetDriverInactivity, {passive:true});
});

window.toggleDriverService = async function() {
  if(!_driverOnService && !(await vjGarde('Avant de passer en service, choisissez le véhicule que vous conduisez aujourd\'hui.'))) return;
  _driverOnService = !_driverOnService;
  const btn = document.getElementById('service-btn');
  const btnText = document.getElementById('service-btn-text');
  const status = document.getElementById('service-status');

  if(_driverOnService) {
    // PASSER EN SERVICE
    btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
    btn.style.boxShadow = '0 4px 16px rgba(34,197,94,0.4)';
    btnText.textContent = 'EN SERVICE';
    status.style.color = 'var(--green)';
    status.textContent = '● Connecté — GPS actif — En attente de courses';

    // Démarrer GPS
    toggleGPS();

    // Relancer le watcher des nouvelles courses
    if(!window._driverWatchInterval) {
      window._lastDriverCourseIds = null;
      window._driverWatchInterval = setInterval(async()=>{
        if(SESSION.role !== 'chauffeur' || !_driverOnService) return;
        // SECOURS UNIQUEMENT : l'écoute temps réel gère déjà les nouvelles
        // courses et les offres urgentes. On saute alors la lecture complète.
        if(window._listenerActif) return;
        // Meme principe que la boucle principale : lecture complete espacee a
        // 60 s pour les controles de secours, requete filtree sinon.
        const _plein2 = !window._lastFullFetch || (Date.now() - window._lastFullFetch) > 60000;
        let courses;
        if(_plein2) {
          courses = await fbGet('courses');
          window._lastFullFetch = Date.now();
          window._cacheCoursesPleines = courses;
        } else {
          courses = await fbGetMesCourses(SESSION.name);
        }
        if(_plein2) {
          await checkAutoDispatchFallback(courses);
          await checkExpiredOffers(courses);
        }
        // Une course urgente m'est-elle actuellement proposée ?
        if(!SESSION.chauffeurId) { const meCh = (D.chauffeurs||[]).find(x=>(x.prenom+(x.nom?' '+x.nom:''))===SESSION.name); if(meCh) SESSION.chauffeurId = meCh._id; }
        const monOffre = courses.find(c=>c.statut==='offre_en_cours' && (c.offerChauffeurId===SESSION.chauffeurId || (getChauffeurByName(SESSION.name)?._id===c.offerChauffeurId)));
        if(monOffre) showOfferModal(monOffre);
        const myCourses = courses.filter(c=>c.chauffeur===SESSION.name && !['terminee','annulee','noshow','payee'].includes(c.statut));
        const currentIds = new Set(myCourses.map(c=>c._id));
        if(window._lastDriverCourseIds === null) { window._lastDriverCourseIds = currentIds; D.courses = courses; renderMesCourses(); return; }
        const nouvelles = myCourses.filter(c=>!window._lastDriverCourseIds.has(c._id));
        if(nouvelles.length > 0) {
          D.courses = myCourses.sort((a,b)=>new Date(b.datetime||0)-new Date(a.datetime||0));
          playNewCourseAlert();
          showLocalNotification(
            nouvelles.length>1?`🚗 ${nouvelles.length} nouveaux transferts !`:'🚗 Vous avez un nouveau transfert !',
            `${E(nomPassagerChauffeur(nouvelles[0]))} • ${dtAlerte(nouvelles[0].datetime)} • ${E(nouvelles[0].depart||nouvelles[0].lieu||'')} → ${E(nouvelles[0].arrivee||nouvelles[0].duree||'')}`
          );
          showNewCourseToast(nouvelles[0], nouvelles.length);
          try { showNewReservationModal(nouvelles[0]); } catch(e){}
          renderMesCourses();
        }
        window._lastDriverCourseIds = currentIds;
      }, 6000);
    }

    // Marquer comme disponible dans Firebase (fiche trouvée par ID stable)
    const me = (typeof maFicheChauffeur === 'function' ? maFicheChauffeur() : null)
      || D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
    if(me) {
      const ok = await fbUpdate('chauffeurs', me._id, {statut:'disponible', gpsActive:true});
      if(ok) showToast('✅ Vous êtes en service');
      else {
        // La sauvegarde a échoué : on annule le passage en service pour que le
        // bouton ne mente pas sur l'état réel.
        _driverOnService = false;
        btn.style.background = 'linear-gradient(135deg,#6b7280,#4b5563)';
        btnText.textContent = 'HORS SERVICE';
        status.style.color = 'var(--muted)';
        status.textContent = '○ Déconnecté — échec de la mise en service';
      }
    } else {
      _driverOnService = false;
      showToast('Fiche chauffeur introuvable — impossible de passer en service', true);
    }
    await addLog(`${SESSION.name} est passé EN SERVICE`);
    resetDriverInactivity(); // Démarrer le timer 5h
    // Redémarrer l'écoute pour capter les offres à prendre (maintenant en service)
    try { stopCoursesListener(); startCoursesListener(); } catch(e){}
    try { renderMesCourses(); } catch(e){} // afficher les offres disponibles

  } else {
    // PASSER HORS SERVICE
    btn.style.background = 'linear-gradient(135deg,#6b7280,#4b5563)';
    btn.style.boxShadow = '0 4px 16px rgba(107,114,128,0.3)';
    btnText.textContent = 'HORS SERVICE';
    status.style.color = 'var(--muted)';
    status.textContent = '○ Déconnecté — GPS arrêté — Pas de nouvelles courses';

    // Arrêter GPS
    if(typeof gpsInterval !== 'undefined' && gpsInterval) { clearInterval(gpsInterval); gpsInterval=null; }
    if(typeof gpsActive !== 'undefined') gpsActive = false;
    const gpsEl = document.getElementById('gps-status');
    if(gpsEl) gpsEl.textContent = '';

    // Arrêter le watcher
    if(window._driverWatchInterval) { clearInterval(window._driverWatchInterval); window._driverWatchInterval=null; }

    // Marquer comme indisponible dans Firebase (fiche trouvée par ID stable)
    const me = (typeof maFicheChauffeur === 'function' ? maFicheChauffeur() : null)
      || D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===SESSION.name);
    if(me) {
      const ok = await fbUpdate('chauffeurs', me._id, {statut:'indisponible', gpsActive:false});
      if(ok) showToast('Vous êtes hors service');
    } else {
      showToast('Fiche chauffeur introuvable', true);
    }
    await addLog(`${SESSION.name} est passé HORS SERVICE`);
    if(_driverInactivityTimer) { clearTimeout(_driverInactivityTimer); _driverInactivityTimer=null; }
    // Redémarrer l'écoute sans les offres (hors service = économie de données)
    try { stopCoursesListener(); startCoursesListener(); } catch(e){}
    try { renderMesCourses(); } catch(e){} // masquer les offres (plus en service)
  }
};

window.toggleGPS = async function() {
  if(gpsActive) {
    // Arrêter le partage
    arreterSuiviGPS();
    const name = SESSION.name;
    const ch = D.chauffeurs.find(c=>(c.prenom+(c.nom?' '+c.nom:''))===name);
    if(ch) { await fbUpdate('chauffeurs', ch._id, {gps:null, gpsActive:false}); try { chPubMaj(ch, null, false); } catch(e){} }
    const btn = document.getElementById('gps-btn');
    const st = document.getElementById('gps-status');
    if(btn){btn.innerHTML='<i class="fas fa-map-marker-alt"></i> Partager ma position';btn.style.borderColor='';btn.style.color='';}
    if(st){st.textContent='Position non partagée';st.style.color='var(--muted)';}
    showToast('Partage de position arrêté');
  } else {
    // Démarrer le partage (une seule activation, suivi automatique ensuite)
    if(!navigator.geolocation){showToast('GPS non disponible sur cet appareil',true);return;}
    demarrerSuiviGPS();
    const btn = document.getElementById('gps-btn');
    const st = document.getElementById('gps-status');
    if(btn){btn.innerHTML='<i class="fas fa-stop-circle"></i> Arrêter le partage';btn.style.borderColor='var(--green)';btn.style.color='var(--green)';}
    if(st){st.textContent='● Position partagée';st.style.color='var(--green)';}
    showToast('Position partagée ✓');
  }
};

// ─── RÉCEPTION DES POSITIONS GPS NATIVES (iOS/Android background) ───────────
// Appelé par native-bridge.js à chaque nouvelle position du plugin Capacitor
// BackgroundGeolocation. On applique le MÊME throttling que le mode web
// (max 1 écriture Firebase toutes les 10s pour économiser).
window.onNativeGPS = async function(pos) {
  try {
    if (window._gpsEnPause) return; // ☕ en pause
    gpsActive = true;
    _lastGpsPos = { lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy||0), at:new Date().toISOString() };
    co2SuiviPosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
    gpsPrecisionVerifier(pos);
    gpsTracer(pos);   // historique : chaque position reçue (filtrage dans enregistrerTrace)
    const now = Date.now();
    if(now - _gpsLastSent < _gpsIntervalMs(pos)) return; // 8 s en course, 20 s en roulant, 60 s à l'arrêt
    _gpsLastSent = now;
    await sendGPS(pos);
  } catch(e) { console.warn('[onNativeGPS]', e); }
};

// ★ GARDIEN GPS (chauffeur, app ouverte à l'écran)
// L'iPhone n'envoie une position que quand le téléphone bouge, et le GPS natif
// peut rester muet sans prévenir (autorisation « Jamais » / « Lors de
// l'utilisation », plugin absent). Le gardien vérifie toutes les 30 s :
//  - aucune position envoyée depuis 3 min (45 s pendant une course) → il en
//    demande une tout de suite et l'envoie (chauffeur à l'arrêt : le dispatch
//    voit quand même qu'il est là) ;
//  - localisation refusée → message rouge dans l'app avec le réglage à changer.
// L'état est noté dans la fiche (gpsDiag) pour pouvoir le contrôler côté dispatch.
function gpsDiag(etat, detail) {
  try {
    const id = SESSION && SESSION.chauffeurId; if(!id) return;
    if(window._gpsDiagEtat === etat) return;
    window._gpsDiagEtat = etat;
    const natif = !!(window.MobileaNative && window.MobileaNative.isNative);
    fbUpdate('chauffeurs', id, { gpsDiag: { etat: etat, detail: detail || '', mode: natif ? 'app' : 'web', at: new Date().toISOString() } });
  } catch(e) {}
}
function gpsGardienDemarrer() {
  if(window._gpsGardien) return;
  window._gpsDemarreAt = Date.now();
  window._gpsGardien = setInterval(function(){
    try {
      if(!SESSION || SESSION.role !== 'chauffeur' || document.visibilityState === 'hidden' || !navigator.geolocation) return;
      if(typeof _driverOnService !== 'undefined' && !_driverOnService) return;
      if(window._gpsEnPause) return;
      const limite = (typeof _gpsIntervalMs === 'function' && _gpsIntervalMs() <= 15000) ? 45000 : 180000;
      const depuis = Date.now() - (window._gpsDernierEnvoiOK || window._gpsDemarreAt || 0);
      if(depuis < limite || window._gpsGardienEnCours) return;
      window._gpsGardienEnCours = true;
      navigator.geolocation.getCurrentPosition(function(pos){
        window._gpsGardienEnCours = false;
        _lastGpsPos = { lat:pos.coords.latitude, lng:pos.coords.longitude, acc:Math.round(pos.coords.accuracy||0), at:new Date().toISOString() };
        co2SuiviPosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
        _gpsLastSent = Date.now();
        gpsActive = true;
        sendGPS(pos).catch(function(){});
        const st = document.getElementById('gps-status');
        if(st){ st.textContent = '● Position partagée'; st.style.color = '#22c55e'; }
      }, function(err){
        window._gpsGardienEnCours = false;
        const st = document.getElementById('gps-status');
        if(err && err.code === 1) {
          gpsDiag('refusee', 'localisation refusée sur le téléphone');
          if(st){ st.textContent = '⚠️ Localisation refusée — Réglages › ' + nomAppReglages() + ' › Position › « Toujours »'; st.style.color = '#ef4444'; }
          if(!window._gpsAlerteMontree) { window._gpsAlerteMontree = true; try { showToast('⚠️ Votre position n\'est pas partagée : Réglages › ' + nomAppReglages() + ' › Position › « Toujours »', true); } catch(e){} }
        } else {
          gpsDiag('aucune_position', (err && err.message) || 'pas de signal');
          if(st){ st.textContent = '⚠️ Position introuvable pour le moment'; st.style.color = '#f0934a'; }
        }
      }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 15000 });
    } catch(e) { window._gpsGardienEnCours = false; }
  }, 30000);
}
window.gpsGardienDemarrer = gpsGardienDemarrer;

// ★ PRÉCISION GPS
// Historique de trajet : chaque position reçue du téléphone est proposée à
// enregistrerTrace (qui garde un point toutes les 8-15 s en roulant, plus les
// virages), au lieu d'une seule position par envoi au dispatch.
function gpsTracer(pos) {
  try {
    const id = SESSION && SESSION.chauffeurId; if (!id || !pos || !pos.coords) return;
    // Position ancienne gardée en mémoire par le téléphone (au réveil de l'app) :
    // ne pas l'enregistrer avec l'heure actuelle, elle ferait un faux « saut ».
    if (pos.timestamp && Date.now() - pos.timestamp > 30000) return;
    const c = pos.coords;
    const ch = (D.chauffeurs || []).find(function(x){ return x._id === id; }) || {};
    const h = (c.heading != null && !isNaN(c.heading) && c.heading >= 0) ? Math.round(c.heading) : null;
    const v = (c.speed != null && !isNaN(c.speed) && c.speed >= 0) ? Math.round(c.speed * 10) / 10 : null;
    enregistrerTrace(id, c.latitude, c.longitude, { acc: Math.round(c.accuracy || 0), vit: v, cap: h, veh: ch.vehImmatJour || '' }).catch(function(){});
  } catch (e) {}
}
// iPhone réglé sur « Position approximative » (Position exacte désactivée) :
// précision de 1 à 10 km en continu → le chauffeur est prévenu, et le dispatch
// le voit sur la carte. Retour à la normale dès qu'une position précise arrive.
function gpsPrecisionVerifier(pos) {
  try {
    if (!SESSION || SESSION.role !== 'chauffeur' || !pos || !pos.coords) return;
    if (pos.timestamp && Date.now() - pos.timestamp > 30000) return;   // position périmée
    const acc = pos.coords.accuracy || 0;
    if (acc && acc <= 65) window._gpsBonAt = Date.now();   // dernière position précise reçue
    if (acc >= 1000) window._gpsApproxN = (window._gpsApproxN || 0) + 1;
    else if (acc <= 150) window._gpsApproxN = 0;
    const st = document.getElementById('gps-status');
    if ((window._gpsApproxN || 0) >= 4 && !window._gpsApprox) {
      window._gpsApprox = true;
      gpsDiag('approximative', 'Position exacte désactivée (précision ~' + Math.round(acc) + ' m)');
      if (st) { st.textContent = '⚠️ Position approximative — Réglages › ' + nomAppReglages() + ' › Position › activer « Position exacte »'; st.style.color = '#ef4444'; }
      try { showToast('⚠️ Votre position est approximative : Réglages › ' + nomAppReglages() + ' › Position › activez « Position exacte »', true); } catch (e) {}
    } else if (window._gpsApprox && window._gpsApproxN === 0) {
      window._gpsApprox = false;
      gpsDiag('ok');
      if (st) { st.textContent = '● Position partagée'; st.style.color = '#22c55e'; }
    }
  } catch (e) {}
}
async function sendGPS(pos) {
  if (window._gpsEnPause) return; // ☕ en pause : rien n'est envoyé
  const name = SESSION.name, _id = SESSION.chauffeurId;
  // Fiche du chauffeur : par identifiant stable d'abord (le nom peut changer ou
  // la liste être en cours de chargement), sinon par nom, sinon l'identifiant seul.
  const ch = (_id && (D.chauffeurs||[]).find(c=>c._id===_id))
          || (D.chauffeurs||[]).find(c=>(c.prenom+(c.nom?' '+c.nom:''))===name)
          || (_id ? { _id: _id } : null);
  if(!ch) { gpsDiag('sans_fiche'); return; }
  // Position périmée (> 2 min, gardée en mémoire par le téléphone) : ignorée.
  if (pos.timestamp && Date.now() - pos.timestamp > 120000) { _gpsLastSent = 0; return; }
  // heading = cap en degrés (0=Nord, 90=Est…) ; null si le tel est immobile ou
  // ne le fournit pas. speed en m/s. On les stocke pour afficher la direction.
  const h = (pos.coords.heading != null && !isNaN(pos.coords.heading) && pos.coords.heading >= 0) ? Math.round(pos.coords.heading) : null;
  // Position imprécise (> 65 m : tunnel, parking, bâtiment) : on garde la
  // dernière bonne position au lieu de faire « sauter » le chauffeur sur la
  // carte — sauf si l'on n'a plus rien de bon depuis 45 s. Le créneau d'envoi
  // n'est pas consommé : la prochaine bonne position part tout de suite.
  const _acc = Math.round(pos.coords.accuracy || 0);
  if (_acc > 65 && window._gpsBonAt && (Date.now() - window._gpsBonAt) < 45000) { _gpsLastSent = 0; return; }
  if (_acc <= 65) window._gpsBonAt = Date.now();
  const _vit = (pos.coords.speed != null && !isNaN(pos.coords.speed) && pos.coords.speed >= 0) ? Math.round(pos.coords.speed * 10) / 10 : null;
  await fbUpdate('chauffeurs', ch._id, {
    gps: {lat:pos.coords.latitude, lng:pos.coords.longitude, acc:_acc, at:new Date().toISOString(), heading:h, speed:_vit},
    gpsActive: true,
    gpsUpdated: new Date().toISOString()
  });
  window._gpsDernierEnvoiOK = Date.now();
  window._gpsDernierEnvoye = { lat: pos.coords.latitude, lng: pos.coords.longitude };
  if (!window._gpsApprox) gpsDiag('ok');
  // Vérifier la géofence 7 km (alerte dispatch quand le chauffeur entre en zone).
  try { await checkGeofenceZone(pos.coords.latitude, pos.coords.longitude); } catch(e){}
  // Alerte « arrivée imminente » au client partenaire (ex. Value Retail) X min avant.
  try { await checkArriveeClient(pos.coords.latitude, pos.coords.longitude); } catch(e){}
  try { await checkArriveeSecurite(pos.coords.latitude, pos.coords.longitude); } catch(e){}
  // Alerte d'approche au client (option de la fiche client) : récupérer / déposer.
  try { await checkApprocheClient(pos.coords.latitude, pos.coords.longitude); } catch(e){}
  // Historique de déplacement : enregistre un point (throttlé) pour rejouer le trajet.
  try { await enregistrerTrace(ch._id, pos.coords.latitude, pos.coords.longitude, { acc:_acc, vit:_vit, cap:h, veh: ch.vehImmatJour || '' }); } catch(e){}
  try { chPubMaj(ch, { lat:pos.coords.latitude, lng:pos.coords.longitude, acc:_acc, at:new Date().toISOString(), heading:h, speed:_vit }, true); } catch(e){}
}

// Enregistre la trace GPS du chauffeur. Seuils réduits pour un suivi plus fin :
//  - minimum 30 s entre 2 points (au lieu de 90 s)
//  - OU >50 m de déplacement (au lieu de 120 m)
// Toujours économe (pas de point à l'arrêt), mais le trajet est beaucoup plus
// détaillé. Rangé par jour : gps_trails/<chauffeurId>/<AAAAMMJJ>/<HHMMSS>.
// Un premier point est toujours enregistré à l'ouverture (even if no last).
window._lastTrace = window._lastTrace || {};
// ═══════════════════════════════════════════════════════════════════════════
//  🔔 ALERTE D'APPROCHE CLIENT (28/11/2026)
//  Option dans la fiche client : « Prévenir à l'approche du chauffeur » + délai
//  (5 / 10 / 15 / 20 min). Quand le chauffeur roule vers le lieu de prise en
//  charge (pour récupérer) ou vers la destination (pour déposer) et qu'il est à
//  ce délai, l'app du chauffeur envoie une notification :
//   • aux comptes du client partenaire (étiquette « societe ») ;
//   • aux agents sécurité du site concerné (déjà en place, délai du client).
//  Texte : « 🚗 Mustafa Akdogan arrive pour récupérer — ~10 min » + véhicule,
//  immatriculation, lieu. Un appui sur la notification ouvre le transfert.
//  Réglages lisibles par l'app chauffeur : /settings/alertes_approche/{CLÉ}
//  = { client, actif, min } (écrits par l'administrateur avec la fiche client).
// ═══════════════════════════════════════════════════════════════════════════
const ALERTE_DELAIS = [5, 10, 15, 20];
const ALERTE_SITE = 'https://app.mobilea-app.com/';
function alerteCle(nom) { return secuNorm(nom).replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || '_'; }
function alerteLien(id) { return ALERTE_SITE + '?course=' + encodeURIComponent(id); }
async function alerteCfgs(force) {
  const C = window._alerteCfg;
  if (!force && C && Date.now() - C.t < 10 * 60 * 1000) return C.v;
  let v = C ? C.v : null;
  try { const tok = await getAuthToken(); const r = await fetch(FB_URL + '/settings/alertes_approche.json' + authParam(tok)); if (r.ok) v = (await r.json()) || {}; } catch (e) {}
  window._alerteCfg = { t: Date.now(), v: v || {} };
  return window._alerteCfg.v;
}
function alerteCfgDe(client) {
  const v = window._alerteCfg && window._alerteCfg.v; if (!v) return null;
  const c = v[alerteCle(client)];
  return c && c.actif ? { min: ALERTE_DELAIS.indexOf(parseInt(c.min)) >= 0 ? parseInt(c.min) : 10 } : null;
}
// Texte commun (client et sécurité).
function alerteTexte(c, recup, eta) {
  const moiCh = (D.chauffeurs || []).find(function(x){ return x._id === SESSION.chauffeurId; }) || {};
  const imm = String(c.vehImmat || moiCh.vehImmatJour || c.immat || '').trim().toUpperCase();
  const vehs = (D.vehicules && D.vehicules.length) ? D.vehicules : (window._alerteVeh || []);
  const v = imm ? vehs.find(function(x){ return String(x.immat || '').trim().toUpperCase() === imm; }) : null;
  const vehNom = v ? [v.marque, v.modele].filter(Boolean).join(' ') : ({ berline: 'Berline',eco:'Éco', van: 'Van', sprinter: 'Sprinter', bus: 'Bus', pmr: 'Van PMR', limousine: 'Limousine', classes: 'Classe S' }[c.vehicule] || '');
  const nom = c.chauffeur || SESSION.name || 'Le chauffeur';
  const lieu = String(recup ? (c.depart || c.lieu || '') : (c.arrivee || '')).slice(0, 70);
  const pax = (Array.isArray(c.passagers) ? c.passagers : []).filter(function(p){ return p && p.present !== false; }).map(function(p){ return ((p.prenom || '') + ' ' + (p.nom || '')).trim(); }).filter(Boolean).slice(0, 4).join(', ');
  const titre = '🚗 ' + nom + ' arrive pour ' + (recup ? 'récupérer' : 'déposer') + ' — ~' + eta + ' min';
  const msg = [ [vehNom, imm].filter(Boolean).join(' · '), lieu, pax ? (recup ? 'Passager(s) : ' : 'Avec : ') + pax : '' ].filter(Boolean).join(' — ');
  return { titre: titre.slice(0, 120), msg: (msg || 'Appuyez pour voir le transfert').slice(0, 300) };
}
// Liste des véhicules (marque / modèle) chargée une fois pour l'app chauffeur.
async function alerteChargerVeh() {
  if ((D.vehicules && D.vehicules.length) || window._alerteVeh) return;
  window._alerteVeh = [];
  try { window._alerteVeh = await fbGet('vehicules') || []; } catch (e) {}
}
// Côté CHAUFFEUR : appelé à chaque position GPS.
async function checkApprocheClient(lat, lng) {
  if (!lat || !lng || !SESSION || SESSION.role !== 'chauffeur') return;
  const moi = SESSION.name, uid = SESSION.uid || (window.fbAuth && window.fbAuth.currentUser ? window.fbAuth.currentUser.uid : null);
  const actives = (D.courses || []).filter(function(c){ return c && c.creePar !== 'gerant' && (c.chauffeur === moi || (uid && c.chauffeurUid === uid) || (SESSION.chauffeurId && c.chauffeurId === SESSION.chauffeurId)) && ['attribuee', 'acceptee', 'en_route', 'onboard'].indexOf(c.statut) >= 0; });
  if (!actives.length) return;
  const cfgs = await alerteCfgs(); if (!cfgs || !Object.keys(cfgs).length) return;
  for (const c of actives) {
    const cfg = alerteCfgDe(c.client); if (!cfg) continue;
    const recup = c.statut !== 'onboard';
    const tLat = parseFloat(recup ? c.pickupLat : c.dropLat), tLng = parseFloat(recup ? c.pickupLng : c.dropLng);
    if (!tLat || !tLng) continue;
    const eta = Math.max(1, Math.round(distanceKm(lat, lng, tLat, tLng) * 1.3 / 35 * 60));
    if (eta > cfg.min) continue;
    const cle = 'mobilea_appr_' + c._id + '_' + (recup ? 'r' : 'd');
    window._apprPush = window._apprPush || {};
    if (window._apprPush[cle]) continue;
    try { if (localStorage.getItem(cle)) continue; localStorage.setItem(cle, '1'); } catch (e) {}
    window._apprPush[cle] = 1;
    try { await alerteChargerVeh(); } catch (e) {}
    const t = alerteTexte(c, recup, eta);
    const soc = String(c.client || '').trim().toLowerCase().slice(0, 40);
    if (soc) { try { await sendPushNotification(t.titre, t.msg, alerteLien(c._id), null, { key: 'societe', value: soc }, { courseId: c._id }); } catch (e) {} }
  }
}
window.checkApprocheClient = checkApprocheClient;
// Ouvre le transfert d'une notification (appui) : site web (?course=ID) ou app.
window.mobileaOuvrirCourseNotif = function(id) {
  id = String(id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); if (!id) return;
  window._courseNotif = id;
  let n = 0;
  const essai = function(){
    if (window._courseNotif !== id) return;
    n++;
    try {
      if (window.SESSION && SESSION.role) {
        if (SESSION.role === 'client' && SESSION.isSecurite) {
          const el = document.getElementById('secu-c-' + id);
          if (el) { window._courseNotif = null; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.boxShadow = '0 0 0 3px #d4a017'; setTimeout(function(){ el.style.boxShadow = ''; }, 5000); return; }
          if (n === 2) { const b = document.querySelector('.dyn-nav[data-p="securite"]'); if (b && typeof secuOuvrirPage === 'function') secuOuvrirPage(b); }
        } else {
          const c = (D.courses || []).find(function(x){ return x && x._id === id; });
          if (c) {
            window._courseNotif = null;
            if (SESSION.role === 'client' && typeof window.openClientCourseDetail === 'function') window.openClientCourseDetail(id);
            else if (typeof window.viewCourseDetail === 'function') window.viewCourseDetail(id);
            return;
          }
        }
      }
    } catch (e) {}
    if (n < 45) setTimeout(essai, 1000);
    else { window._courseNotif = null; try { showToast('Transfert introuvable (peut-être déjà terminé)', true); } catch (e) {} }
  };
  setTimeout(essai, 300);
};
(function(){
  try {
    const u = new URL(location.href); const id = u.searchParams.get('course');
    if (id) { u.searchParams.delete('course'); try { history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } catch (e) {} window.mobileaOuvrirCourseNotif(id); }
  } catch (e) {}
  // Notifications web (OneSignal) : appui → ouvrir le transfert sans recharger.
  try {
    if (window.OneSignalDeferred) window.OneSignalDeferred.push(function(OS){
      try { OS.Notifications.addEventListener('click', function(ev){ try { const n = ev && ev.notification || {}; const d = n.additionalData || {}; const m = String(n.launchURL || '').match(/[?&]course=([A-Za-z0-9_-]+)/); const id = d.courseId || (m && m[1]); if (id) window.mobileaOuvrirCourseNotif(id); } catch (e) {} }); } catch (e) {}
    });
  } catch (e) {}
})();
// ═══════════════════════════════════════════════════════════════════════════
//  🔑 PAGE « NOUVEAU MOT DE PASSE » (29/11/2026)
//  Les liens des e-mails Firebase (mot de passe oublié, invitation chauffeur /
//  agent sécurité / client, validation d'adresse) peuvent pointer vers le site :
//  https://app.mobilea-app.com/?mode=resetPassword&oobCode=…
//  (réglage Firebase → Authentication → Modèles → « URL d'action »).
//  Ici : formulaire en français. Si le lien n'est plus valable (déjà utilisé,
//  remplacé par un e-mail plus récent ou expiré après 1 h), la personne saisit
//  son e-mail et reçoit tout de suite un nouveau lien.
// ═══════════════════════════════════════════════════════════════════════════
const MDP_COOLDOWN_MS = 60 * 1000;
// Envoi d'un lien « nouveau mot de passe » avec anti-double envoi : chaque
// nouvel e-mail annule le lien du précédent.
async function mdpEnvoyerLien(email) {
  email = String(email || '').trim().toLowerCase();
  if (!email) throw new Error('email');
  window._mdpEnvois = window._mdpEnvois || {};
  const _envois = _essaisListe('mdp_' + email);
  const dernier = Math.max(window._mdpEnvois[email] || 0, _envois.length ? _envois[_envois.length - 1] : 0);
  if (Date.now() - dernier < MDP_COOLDOWN_MS) { const e = new Error('cooldown'); e.code = 'mobilea/cooldown'; throw e; }
  // Au plus 3 liens par adresse et 6 par appareil sur 30 minutes.
  if (limiteLocale('mdp_' + email, 3, _LOCAL_WINDOW_MS) || limiteLocale('mdp_tous', 6, _LOCAL_WINDOW_MS)) { const e = new Error('cooldown'); e.code = 'mobilea/cooldown'; throw e; }
  let tries = 0;
  while (!window.fbAuth && tries < 25) { await new Promise(function(r){ setTimeout(r, 200); }); tries++; }
  if (!window.fbAuth) throw new Error('indisponible');
  await mdpEnvoyerVia(window.fbAuth, email);
  window._mdpEnvois[email] = Date.now();
  _essaisAjouter('mdp_' + email); _essaisAjouter('mdp_tous');
}
window.mdpEnvoyerLien = mdpEnvoyerLien;
// E-mail Firebase en français et lien qui ouvre directement la page MOBILEA
// ci-dessous (les modèles d'e-mail ne sont pas modifiables sur ce projet).
// Si Firebase refuse ces réglages, envoi classique.
const MDP_ACS = { url: 'https://app.mobilea-app.com/', handleCodeInApp: true };
// Black Limousine (application, adresse ou compte) : le lien de l'e-mail ouvre l'adresse Black Limousine.
// Si Firebase refuse cette adresse (domaine pas encore autorisé), l'envoi classique ci-dessous prend le relais.
function mdpAcs() { try { if (typeof blContexte === 'function' && blContexte()) return { url: BL_SITE + '/', handleCodeInApp: true }; } catch (e) {} return MDP_ACS; }
window.mdpAcs = mdpAcs;
// Black Limousine : l'e-mail (mot de passe oublié, invitation) part de Black Limousine, par le service des comptes
// (expéditeur contact@black-limousine.com). Vrai = le service s'en est chargé. Dans tous les autres cas
// (autre société, service pas encore installé, panne, délai dépassé) : envoi habituel par Firebase, comme avant.
async function mdpEnvoyerMarque(email, type) {
  try {
    if (!(typeof blContexte === 'function' && blContexte())) return false;
    const ctl = (typeof AbortController === 'function') ? new AbortController() : null;
    const minuteur = ctl ? setTimeout(function(){ try { ctl.abort(); } catch (e) {} }, 8000) : null;
    try {
      const r = await fetch(CHAUFFEUR_AUTH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
        body: JSON.stringify({ action: 'mail_marque', marque: 'blacklimousine', type: type === 'invitation' ? 'invitation' : 'mdp', email: String(email || '').trim().toLowerCase() }) });
      if (!r.ok) return false;
      const d = await r.json();
      return !!(d && d.ok === true);
    } finally { if (minuteur) clearTimeout(minuteur); }
  } catch (e) { return false; }
}
window.mdpEnvoyerMarque = mdpEnvoyerMarque;
async function mdpEnvoyerVia(auth, email) {
  if (await mdpEnvoyerMarque(email, 'mdp')) return;
  try { auth.languageCode = 'fr'; } catch (e) {}
  try { await auth.sendPasswordResetEmail(email, mdpAcs()); }
  catch (e) {
    if (e && /user-not-found|invalid-email|too-many-requests|network/.test(e.code || '')) throw e;
    await auth.sendPasswordResetEmail(email);
  }
}
window.mdpEnvoyerVia = mdpEnvoyerVia;
const MDP_TXT_ENVOI = ' — ouvrez le lien du DERNIER e-mail reçu (pensez aux spams). Les liens plus anciens ne fonctionnent plus.';
(function(){
  let p;
  try { p = new URLSearchParams(location.search); } catch (e) { return; }
  const MODES = ['resetPassword', 'verifyEmail', 'recoverEmail', 'verifyAndChangeEmail'], SS = 'mobilea_action';
  let mode = p.get('mode'), code = p.get('oobCode');
  // Le lien est gardé pour l'onglet (sessionStorage) : si la page se recharge
  // toute seule au démarrage (mise à jour de l'app, nettoyage du cache…), la
  // page « mot de passe » revient au lieu de disparaître.
  if (mode && code && MODES.indexOf(mode) >= 0) { try { sessionStorage.setItem(SS, JSON.stringify({ mode: mode, code: code, t: Date.now() })); } catch (e) {} }
  else { mode = code = null; try { const s = JSON.parse(sessionStorage.getItem(SS) || 'null'); if (s && s.mode && s.code && Date.now() - (s.t || 0) < 30 * 60000) { mode = s.mode; code = s.code; } else sessionStorage.removeItem(SS); } catch (e) {} }
  if (!mode || !code || MODES.indexOf(mode) < 0) return;
  window._mdpActif = true;
  const oublier = function(){ try { sessionStorage.removeItem(SS); } catch (e) {} };
  // Retire le code de l'adresse (historique, partage d'écran).
  try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  const esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const ov = document.createElement('div');
  ov.id = 'mdp-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#f4f5f7;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:max(24px,env(safe-area-inset-top)) 16px 24px;font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#111';
  const carte = document.createElement('div');
  carte.style.cssText = 'width:100%;max-width:420px;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:24px 20px;box-shadow:0 10px 30px rgba(0,0,0,.08);margin-top:6vh';
  ov.appendChild(carte);
  const monter = function(){ if (!document.body) { setTimeout(monter, 30); return; } document.body.appendChild(ov); };
  monter();
  const IN = 'width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #d1d5db;border-radius:10px;font-size:16px;margin-top:6px;background:#fff;color:#111';
  const _mdpBL = (function(){ try { return typeof estMarqueBL === 'function' && estMarqueBL(); } catch (e) { return false; } })();
  const BTN = 'width:100%;padding:13px;border:none;border-radius:10px;background:' + (_mdpBL ? '#111111' : '#c9a227') + ';color:#fff;font-size:15px;font-weight:700;margin-top:16px;cursor:pointer';
  const tete = _mdpBL ? '<div style="font-size:20px;font-weight:800;letter-spacing:2px;color:#111111">BLACK LIMOUSINE</div>' : '<div style="font-size:22px;font-weight:800;letter-spacing:-.3px;color:#b8860b">MOBILEA</div>';
  const afficher = function(html){ carte.innerHTML = tete + html; };
  const fermer = function(email){ try { if (email) localStorage.setItem('mobilea_dernier_email', email); } catch (e) {} oublier(); window._mdpActif = false; ov.remove();
    // Black Limousine : l'e-mail est repris dans le formulaire de connexion.
    try { if (_mdpBL && email) ['cl-login-email', 'chl-email'].forEach(function(id){ const el = document.getElementById(id); if (el && !el.value) el.value = email; }); } catch (e) {} };
  afficher('<div style="margin-top:18px;color:#6b7280">Vérification du lien…</div>');
  const auth = async function(){ let t = 0; while (!window.fbAuth && t < 50) { await new Promise(function(r){ setTimeout(r, 200); }); t++; } return window.fbAuth; };
  const lienPerime = function(texte){
    // Code inutilisable : on ne le garde que 2 minutes (au cas où la page se recharge).
    try { sessionStorage.setItem(SS, JSON.stringify({ mode: mode, code: code, t: Date.now() - 28 * 60000 })); } catch (e) {}
    afficher('<h2 style="font-size:19px;margin:16px 0 8px">Ce lien n\'est plus valable</h2>'
      + '<p style="font-size:14px;line-height:1.55;color:#4b5563;margin:0">' + esc(texte) + '</p>'
      + '<label style="display:block;font-size:13px;font-weight:600;margin-top:18px">Votre adresse e-mail<input id="mdp-mail" type="email" autocomplete="email" inputmode="email" style="' + IN + '"></label>'
      + '<button id="mdp-renvoi" style="' + BTN + '">Recevoir un nouveau lien</button>'
      + '<div id="mdp-msg" style="font-size:13px;margin-top:12px;line-height:1.5"></div>'
      + '<button id="mdp-fermer" style="width:100%;padding:11px;border:1px solid #d1d5db;border-radius:10px;background:#fff;font-size:14px;margin-top:10px;cursor:pointer">Retour à la connexion</button>');
    try { const d = localStorage.getItem('mobilea_dernier_email'); if (d) carte.querySelector('#mdp-mail').value = d; } catch (e) {}
    carte.querySelector('#mdp-fermer').onclick = function(){ fermer(); };
    carte.querySelector('#mdp-renvoi').onclick = async function(){
      const b = this, msg = carte.querySelector('#mdp-msg'), mail = carte.querySelector('#mdp-mail').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { msg.style.color = '#dc2626'; msg.textContent = 'Adresse e-mail invalide'; return; }
      b.disabled = true; msg.style.color = '#6b7280'; msg.textContent = 'Envoi…';
      try { await mdpEnvoyerLien(mail); msg.style.color = '#15803d'; msg.textContent = '✓ Nouveau lien envoyé à ' + mail + MDP_TXT_ENVOI; }
      catch (e) { b.disabled = false; msg.style.color = '#dc2626'; msg.textContent = e && e.code === 'mobilea/cooldown' ? 'Un e-mail vient déjà de partir : attendez 1 minute et vérifiez vos spams.' : 'Envoi impossible pour le moment. Réessayez dans un instant.'; }
    };
  };
  (async function(){
    const A = await auth();
    if (!A) { lienPerime('Service momentanément indisponible. Réessayez dans un instant.'); return; }
    if (mode === 'resetPassword') {
      let email = '';
      try { email = await A.verifyPasswordResetCode(code); }
      catch (e) { lienPerime(e && e.code === 'auth/expired-action-code' ? 'Le lien a expiré (validité : 1 heure).' : 'Il a déjà été utilisé, ou un e-mail plus récent l\'a remplacé (seul le dernier lien reçu fonctionne).'); return; }
      afficher('<h2 style="font-size:19px;margin:16px 0 6px">Choisissez votre mot de passe</h2>'
        + '<div style="font-size:13.5px;color:#4b5563">Compte : <b>' + esc(email) + '</b></div>'
        + '<label style="display:block;font-size:13px;font-weight:600;margin-top:16px">Nouveau mot de passe<input id="mdp-1" type="password" autocomplete="new-password" style="' + IN + '"></label>'
        + '<label style="display:block;font-size:13px;font-weight:600;margin-top:12px">Confirmer le mot de passe<input id="mdp-2" type="password" autocomplete="new-password" style="' + IN + '"></label>'
        + '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:10px;color:#4b5563"><input id="mdp-voir" type="checkbox"> Afficher</label>'
        + '<div style="font-size:12px;color:#6b7280;margin-top:8px">8 caractères minimum.</div>'
        + '<button id="mdp-ok" style="' + BTN + '">Enregistrer le mot de passe</button>'
        + '<div id="mdp-msg" style="font-size:13px;margin-top:12px;line-height:1.5"></div>');
      carte.querySelector('#mdp-voir').onchange = function(){ const t = this.checked ? 'text' : 'password'; carte.querySelector('#mdp-1').type = t; carte.querySelector('#mdp-2').type = t; };
      carte.querySelector('#mdp-ok').onclick = async function(){
        const b = this, msg = carte.querySelector('#mdp-msg'), m1 = carte.querySelector('#mdp-1').value, m2 = carte.querySelector('#mdp-2').value;
        msg.style.color = '#dc2626';
        if (m1.length < 8) { msg.textContent = 'Le mot de passe doit faire au moins 8 caractères.'; return; }
        if (m1 !== m2) { msg.textContent = 'Les deux mots de passe ne sont pas identiques.'; return; }
        b.disabled = true; msg.style.color = '#6b7280'; msg.textContent = 'Enregistrement…';
        try {
          await A.confirmPasswordReset(code, m1);
          oublier();
          afficher('<h2 style="font-size:19px;margin:16px 0 8px">✓ Mot de passe enregistré</h2><p style="font-size:14px;color:#4b5563;line-height:1.55;margin:0">Vous pouvez maintenant vous connecter avec <b>' + esc(email) + '</b> et votre nouveau mot de passe.</p><button id="mdp-co" style="' + BTN + '">Se connecter</button>');
          carte.querySelector('#mdp-co').onclick = function(){ fermer(email); };
        } catch (e) {
          b.disabled = false;
          if (e && e.code === 'auth/weak-password') { msg.style.color = '#dc2626'; msg.textContent = 'Mot de passe trop faible : ajoutez des chiffres ou des lettres.'; }
          else if (e && /expired|invalid-action/.test(e.code || '')) lienPerime('Le lien n\'est plus valable. Demandez-en un nouveau ci-dessous.');
          else { msg.style.color = '#dc2626'; msg.textContent = 'Enregistrement impossible. Vérifiez votre connexion et réessayez.'; }
        }
      };
      return;
    }
    // Validation / récupération d'adresse e-mail
    try {
      await A.applyActionCode(code);
      oublier();
      afficher('<h2 style="font-size:19px;margin:16px 0 8px">✓ C\'est fait</h2><p style="font-size:14px;color:#4b5563;margin:0">' + (mode === 'recoverEmail' ? 'Votre adresse e-mail précédente a été rétablie.' : 'Votre adresse e-mail est confirmée.') + '</p><button id="mdp-co" style="' + BTN + '">Continuer</button>');
      carte.querySelector('#mdp-co').onclick = function(){ fermer(); };
    } catch (e) {
      afficher('<h2 style="font-size:19px;margin:16px 0 8px">Ce lien n\'est plus valable</h2><p style="font-size:14px;color:#4b5563;margin:0">Il a déjà été utilisé ou a expiré.</p><button id="mdp-co" style="' + BTN + '">Continuer</button>');
      carte.querySelector('#mdp-co').onclick = function(){ fermer(); };
    }
  })();
})();
// Fiche client : case « Prévenir à l'approche du chauffeur » + délai.
function clAlerteUI(c) {
  let box = document.getElementById('cl-alerte-box');
  if (!box) {
    const ref = document.getElementById('cl-sms-template'); if (!ref) return;
    const bloc = ref.closest('.fg') || ref.parentElement;
    box = document.createElement('div'); box.id = 'cl-alerte-box';
    box.style.cssText = 'margin:12px 0;padding:12px 14px;border:1px solid var(--border2);border-radius:10px;background:var(--dark)';
    box.innerHTML = '<label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="cl-alerte-on" style="margin-top:3px;width:18px;height:18px;flex-shrink:0">'
      + '<span><b style="font-size:13px">🔔 Prévenir à l\'approche du chauffeur</b><br><span style="font-size:11.5px;color:var(--muted);line-height:1.5">Les comptes de ce client et ses agents sécurité reçoivent une notification « <i>Chauffeur … arrive pour récupérer / pour déposer</i> » avec le véhicule et l\'immatriculation. Un appui ouvre le transfert.</span></span></label>'
      + '<div style="display:flex;gap:8px;align-items:center;margin-top:10px;padding-left:28px;font-size:12.5px">Prévenir <select id="cl-alerte-min" class="fsel" style="padding:6px 8px">' + ALERTE_DELAIS.map(function(m){ return '<option value="' + m + '">' + m + ' min</option>'; }).join('') + '</select> avant l\'arrivée</div>';
    bloc.parentNode.insertBefore(box, bloc.nextSibling);
  }
  const on = document.getElementById('cl-alerte-on'), mn = document.getElementById('cl-alerte-min');
  if (on) on.checked = !!(c && c.alerteApproche);
  if (mn) mn.value = String(c && ALERTE_DELAIS.indexOf(parseInt(c.alerteApprocheMin)) >= 0 ? parseInt(c.alerteApprocheMin) : 10);
}
function clAlerteLire() {
  const on = document.getElementById('cl-alerte-on'), mn = document.getElementById('cl-alerte-min');
  return { alerteApproche: !!(on && on.checked), alerteApprocheMin: mn ? (parseInt(mn.value) || 10) : 10 };
}
async function clAlerteEnregistrer(nom, cfg, ancienNom) {
  try {
    const tok = await getAuthToken();
    if (ancienNom && alerteCle(ancienNom) !== alerteCle(nom)) { try { await fetch(FB_URL + '/settings/alertes_approche/' + alerteCle(ancienNom) + '.json' + authParam(tok), { method: 'DELETE' }); } catch (e) {} }
    const r = await fetch(FB_URL + '/settings/alertes_approche/' + alerteCle(nom) + '.json' + authParam(tok), cfg.alerteApproche
      ? { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client: nom, actif: true, min: cfg.alerteApprocheMin, at: new Date().toISOString() }) }
      : { method: 'DELETE' });
    if (!r.ok && cfg.alerteApproche) showToast('Alerte d\'approche non enregistrée (droits administrateur requis)', true);
    window._alerteCfg = null;
  } catch (e) {}
}

// ── COMPTES DISPATCH ──
function renderComptes() {
  const tb=document.getElementById('tb-comptes');if(!tb)return;
  if(!D.dispatch_accounts.length){tb.innerHTML=`<tr><td colspan="5" class="t-empty"><i class="fas fa-users-cog"></i><p>Aucun compte dispatch</p></td></tr>`;return;}
  tb.innerHTML=D.dispatch_accounts.map(d=>`<tr>
    <td><strong>${E(d.user||'—')}</strong> ${d.role==='admin'?'<span style="background:var(--gold-dim);color:var(--gold);font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;margin-left:5px">👑 ADMIN</span>':'<span style="background:var(--blue-dim);color:var(--blue);font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;margin-left:5px">📋 Dispatch</span>'}</td>
    <td>${E(d.nom||'—')}</td>
    <td style="font-size:11px;color:var(--muted)">${d.createdAt?new Date(d.createdAt).toLocaleDateString('fr-FR'):'—'}</td>
    <td style="font-size:11px;color:var(--muted)">${d.updatedAt?'Modifié '+new Date(d.updatedAt).toLocaleDateString('fr-FR'):'—'}</td>
    <td>
      <div style="display:flex;gap:5px">
        <button class="btn btn-s btn-xs" onclick="openDispatchAccountModal('${d._id}')"><i class="fas fa-edit"></i> Modifier</button>
        <button class="btn btn-d btn-xs" onclick="delDispatch('${d._id}')" aria-label="Supprimer"><i class="fas fa-trash" aria-hidden="true"></i></button>
      </div>
    </td>
  </tr>`).join('');
}

window.openDispatchAccountModal = function(id) {
  // Reset
  document.getElementById('da-edit-id').value = '';
  document.getElementById('da-user').value = '';
  document.getElementById('da-nom').value = '';
  document.getElementById('da-pass').value = '';
  document.getElementById('da-user').disabled = false;

  if(id) {
    const d = D.dispatch_accounts.find(x=>x._id===id);
    if(!d) return;
    document.getElementById('da-edit-id').value = id;
    document.getElementById('da-user').value = d.user||'';
    document.getElementById('da-nom').value = d.nom||'';
    const roleSel = document.getElementById('da-role');
    if(roleSel) roleSel.value = d.role === 'admin' ? 'admin' : 'dispatch';
    document.getElementById('da-user').disabled = true; // can't change username
    document.getElementById('da-modal-title').textContent = 'Modifier compte';
    document.getElementById('da-pass-label').textContent = 'Nouveau mot de passe';
    document.getElementById('da-pass-hint').style.display = 'block';
    document.getElementById('da-save-btn').innerHTML = '<i class="fas fa-save"></i> Enregistrer';
    const blkDa = document.getElementById('da-blocked'); if(blkDa) blkDa.checked = !!d.blocked;
    const canAddDa = document.getElementById('da-can-add-drivers'); if(canAddDa) canAddDa.checked = !!d.canAddDrivers;
    const canVanDa = document.getElementById('da-can-assign-vans'); if(canVanDa) canVanDa.checked = !!d.canAssignVans;
    const emailDa = document.getElementById('da-email'); if(emailDa) emailDa.value = d.email||'';
  } else {
    const roleSel = document.getElementById('da-role');
    if(roleSel) roleSel.value = 'dispatch';
    document.getElementById('da-modal-title').textContent = 'Nouveau compte';
    document.getElementById('da-pass-label').textContent = 'Mot de passe *';
    document.getElementById('da-pass-hint').style.display = 'none';
    document.getElementById('da-save-btn').innerHTML = '<i class="fas fa-save"></i> Créer';
    const blkDa2 = document.getElementById('da-blocked'); if(blkDa2) blkDa2.checked = false;
    const canAddDa2 = document.getElementById('da-can-add-drivers'); if(canAddDa2) canAddDa2.checked = false;
    const emailDa2 = document.getElementById('da-email'); if(emailDa2) emailDa2.value = '';
  }
  openMo('dispatch-account');
};

window.saveDispatchAccount = async function() {
  if(SESSION.role!=='admin'){showToast('Accès non autorisé',true);return;}
  const editId = document.getElementById('da-edit-id').value;
  const user = document.getElementById('da-user').value.trim();
  const email = (document.getElementById('da-email')?.value||'').trim().toLowerCase();
  const pass = document.getElementById('da-pass').value.trim();
  const nom = document.getElementById('da-nom').value.trim();
  const role = document.getElementById('da-role')?.value || 'dispatch';

  if(editId) {
    // MODIFIER
    const avant = (D.dispatch_accounts||[]).find(x => x._id === editId);
    const ancienEmail = (avant?.email||'').toLowerCase();
    const update = { nom, role, email, blocked: document.getElementById('da-blocked')?.checked||false, canAddDrivers: document.getElementById('da-can-add-drivers')?.checked||false, canAssignVans: document.getElementById('da-can-assign-vans')?.checked||false, updatedAt: new Date().toISOString() };
    if(pass) {
      if(pass.length < 8){showToast('Mot de passe min. 8 caractères',true);return;}
      update.pass = pass;
    }
    // Si l'email OU le mot de passe change, il faut AUSSI mettre à jour le compte
    // Firebase Auth (sinon le dispatch ne peut plus se connecter : la base a le
    // nouvel email mais Auth garde l'ancien). On passe par le worker sécurisé,
    // le même que pour les chauffeurs.
    const emailChange = email && email !== ancienEmail;
    if(email && (emailChange || pass)) {
      if(!isValidEmail(email)){showToast('Email valide requis (format: nom@domaine.com)',true);return;}
      try {
        const idToken = await getAuthToken();
        if(!idToken){ showToast('Session expirée — reconnectez-vous', true); return; }
        const resp = await fetch(CHAUFFEUR_AUTH_URL, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ idToken, chauffeurId: editId, email, password: pass||null, oldEmail: ancienEmail||null })
        });
        const res = await resp.json().catch(()=>({}));
        if(!resp.ok || !res.ok) {
          const map = {
            not_authorized: 'Action réservée à l\'administrateur.',
            invalid_caller_token: 'Session invalide — reconnectez-vous.',
            create_failed: 'Mise à jour du compte impossible' + (res.detail?' : '+res.detail:'') + '.',
            update_failed: 'Mise à jour du compte impossible' + (res.detail?' : '+res.detail:'') + '.',
            service_auth_failed: 'Service de comptes indisponible. Réessayez.',
          };
          showToast(map[res.error] || ('Erreur compte' + (res.error?' ('+res.error+')':'')), true);
          return; // on n'enregistre pas si le compte Auth n'a pas pu être mis à jour
        }
        // Le mot de passe est géré par Firebase Auth : ne pas le stocker en clair
        delete update.pass;
      } catch(e) {
        showToast('Impossible de joindre le service de comptes. Réessayez.', true);
        return;
      }
    }
    await fbUpdate('dispatch_accounts', editId, update);
    await addLog(`Compte ${role} modifié : ${user}`);
    closeMo('dispatch-account');
    await loadAll();
    showToast(`Compte "${user}" mis à jour ✓`);
  } else {
    // CRÉER
    if(!user||!pass){showToast('Identifiant et mot de passe requis',true);return;}
    if(!email||!isValidEmail(email)){showToast('Email valide requis (format: nom@domaine.com)',true);return;}
    const _cfd = emailConflitRole(email, 'dispatch', null);
    if(_cfd){showToast(`Cet email est déjà utilisé par un compte ${_cfd}. Utilisez une autre adresse.`,true);return;}
    if(pass.length<8){showToast('Mot de passe min. 8 caractères',true);return;}
    if(D.dispatch_accounts.find(d=>d.user===user)){showToast('Identifiant déjà utilisé',true);return;}

    // Créer le compte Firebase Auth via une instance secondaire
    // (évite de déconnecter l'admin en cours)
    let authCreated = false;
    if(window.firebase && firebase.initializeApp) {
      try {
        const secondaryApp = firebase.initializeApp(firebaseConfig, 'Secondary_'+Date.now());
        await secondaryApp.auth().createUserWithEmailAndPassword(email, pass);
        await secondaryApp.auth().signOut();
        await secondaryApp.delete();
        authCreated = true;
      } catch(e) {
        if(e.code === 'auth/email-already-in-use') {
          authCreated = true; // déjà créé, on continue
        } else {
          showToast('Erreur création compte sécurisé : '+(e.message||e.code), true);
          return;
        }
      }
    }

    closeMo('dispatch-account');
    // On stocke l'email (et plus le mot de passe en clair une fois Auth créé)
    const accountData = {user:sanitize(user,50), email:sanitize(email,100), nom:sanitize(nom,50), role, blocked:false, canAddDrivers: document.getElementById('da-can-add-drivers')?.checked||false, canAssignVans: document.getElementById('da-can-assign-vans')?.checked||false, createdAt:new Date().toISOString()};
    if(!authCreated) accountData.pass = pass; // secours si Auth indispo
    await fbPush('dispatch_accounts', accountData);
    await addLog(`Compte ${role} créé : ${user} (${email})`);
    await loadAll();
    showToast(`Compte "${user}" (${role}) créé ✓`);
  }
};

async function delDispatch(id){showConfirm('Supprimer ce compte ?','',async()=>{await fbDelete('dispatch_accounts',id);await loadAll();showToast('Compte supprimé');});}

// ── PARAMS ──
// ── SYNCHRONISATION LOGIPAX ────────────────────────────────────
// URL du Worker de synchronisation LogiPax (à mettre à jour après déploiement)
const LOGIPAX_SYNC_URL = 'https://logipax.mobilea-app.com';
const COURSE_LINK_URL = 'https://lien.mobilea-app.com';
// Synchronisation LogiPax : TOUS les clients.
// Laisser ce tableau VIDE = aucun filtre client, toutes les courses remontent.
// Pour ne synchroniser que certains clients, remettre leurs noms ici
// (ex: ['deloitte', 'magical shuttle']) — la comparaison ignore la casse.
const LOGIPAX_CLIENTS = [];

// Date de mise en service de la synchronisation (22 juillet 2026).
// Les courses creees AVANT cette date ne sont jamais envoyees a LogiPax :
// cela evite de deverser tout l'historique MOBILEA dans LogiPax le jour du
// deploiement. Les mises a jour (attribution d'un chauffeur) restent permises
// sur les courses deja presentes dans LogiPax, quelle que soit leur date.
const LOGIPAX_SYNC_DEPUIS = new Date('2026-07-01T00:00:00').getTime();

// Détermine si une course doit être envoyée à LogiPax (selon le client).
// `action` vaut 'insert' (création) ou 'update' (mise à jour).
//
// ANTI-BOUCLE : une course importée DEPUIS LogiPax (source:'logipax') ne doit
// jamais y être RECRÉÉE — cela fabriquerait un doublon à chaque import.
// EN REVANCHE, elle DOIT pouvoir être MISE À JOUR : quand le dispatch attribue
// un chauffeur dans MOBILEA, l'information doit remonter dans LogiPax.
// Une mise à jour ne déclenche pas de boucle : le worker d'import ne fait que
// LIRE LogiPax, il ne renvoie jamais rien vers MOBILEA en réaction.
function shouldSyncToLogipax(course, action) {
  if(!course || !course.client) return false;
  if(course.noLogipax === true) return false; // courses importees Excel : ne jamais renvoyer vers LogiPax
  if(course.source === 'logipax' && action !== 'update') return false;

  // GARDE-FOU HISTORIQUE : on ne renvoie pas vers LogiPax les courses creees
  // AVANT la mise en service de la synchronisation. Sans ce controle, la
  // premiere modification d'une vieille course la creerait dans LogiPax des
  // mois apres coup. Seules les courses recentes remontent.
  if(action !== 'update' && course.createdAt) {
    if(new Date(course.createdAt).getTime() < LOGIPAX_SYNC_DEPUIS) return false;
  }

  // Liste vide = aucun filtre client : toutes les courses sont synchronisees.
  if(!LOGIPAX_CLIENTS.length) return true;
  const cn = course.client.trim().toLowerCase();
  return LOGIPAX_CLIENTS.some(name => cn.includes(name));
}

// Envoie une course à LogiPax (création ou mise à jour de statut).
// Ne bloque jamais l'app : les erreurs sont silencieuses (loggées en console).
// Relance les synchronisations LogiPax qui ont échoué (panne LogiPax, 502,
// timeout…). Les courses concernées portent logipaxARelancer: true. À lancer
// quand LogiPax est revenu en ligne — aucune course n'est perdue entre-temps.
window.relancerSyncLogipax = async function() {
  if(!SESSION || (SESSION.role !== 'admin' && SESSION.role !== 'dispatch')) {
    showToast('Réservé à l\'admin / dispatch', true); return;
  }
  const aRelancer = (D.courses||[]).filter(c => c.logipaxARelancer === true || (c.logipaxSynced === false && c.logipaxErreur));
  if(!aRelancer.length) { showToast('Aucune synchronisation LogiPax en attente ✓'); return; }
  showToast(aRelancer.length + ' course(s) à resynchroniser — en cours...');
  let ok = 0, ko = 0;
  for(const c of aRelancer) {
    try {
      await syncToLogipax(c, c.logipaxNumBon ? 'update' : 'insert');
      // syncToLogipax remet logipaxSynced à true en cas de succès : on relit
      // la course pour savoir si ça a réellement passé cette fois.
      const fresh = (D.courses||[]).find(x => x._id === c._id);
      if(fresh && fresh.logipaxSynced === true) { ok++; try { await fbUpdate('courses', c._id, { logipaxARelancer: null }); } catch(e){} }
      else ko++;
    } catch(e) { ko++; }
  }
  await loadAll();
  showToast('LogiPax : ' + ok + ' resynchronisée(s)' + (ko ? ' · ' + ko + ' encore en échec' : ''), ko > 0);
};

// Synchronisation vers LogiPax — VOLONTAIREMENT NON BLOQUANTE.
// LogiPax est un service externe : quand il tombe (HTTP 502, 504, timeout),
// MOBILEA doit continuer à fonctionner normalement. Un chauffeur doit pouvoir
// accepter sa course et faire son transfert même si LogiPax est injoignable.
// La course est alors marquée "à resynchroniser" (logipaxSynced: false) et le
// staff peut relancer la synchro plus tard depuis l'admin.
async function syncToLogipax(course, action) {
  if(!shouldSyncToLogipax(course, action)) return;
  if(!LOGIPAX_SYNC_URL || LOGIPAX_SYNC_URL.includes('XXXX')) return; // non configuré
  // Hors connexion : envoi à LogiPax au retour du réseau (après les écritures en attente).
  if(navigator.onLine === false && course && course._id) { try { queueAction({ id: fbIdLocal(), type: 'logipax', path: '_logipax', key: course._id, data: action || 'update' }); } catch(e){} return; }
  // Les erreurs LogiPax ne concernent que le staff : un chauffeur n'y peut
  // rien et ne doit pas être alarmé en pleine course.
  const estStaff = SESSION && (SESSION.role === 'admin' || SESSION.role === 'dispatch');
  const alerteStaff = (msg) => { if(estStaff && typeof showToast === 'function') showToast(msg, true); };
  // Timeout : sans lui, un LogiPax en panne peut laisser la requête suspendue
  // et figer le parcours du chauffeur. 25s = assez pour un cold start du
  // worker Cloudflare (chargement annuaires LogiPax si KV expire), tout en
  // restant largement sous un seuil "panne".
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    // Jeton de la personne connectée : le service LogiPax refuse les appels anonymes.
    let _lpJeton = null;
    try { _lpJeton = (window.fbAuth && window.fbAuth.currentUser) ? await window.fbAuth.currentUser.getIdToken() : null; } catch(e){}
    const r = await fetch(LOGIPAX_SYNC_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idToken: _lpJeton,
        action: action || 'update',
        course: {
          numBon: course.logipaxNumBon || null,
          // idCourse = cle primaire LogiPax. Le worker en a besoin pour RELIRE
          // la course avant de la mettre a jour, et ainsi ne modifier que le
          // chauffeur sans ecraser les champs que MOBILEA ne connait pas.
          idCourse: course.logipaxIdCourse || null,
          datetime: course.datetime || '',
          depart: course.depart || course.lieu || '',
          arrivee: course.arrivee || course.duree || '',
          client: course.client || '',
          passager: course.passager || (Array.isArray(course.passagers) && course.passagers[0] ? (course.passagers[0].prenom||'')+' '+(course.passagers[0].nom||'') : '') || '',
          tel: course.tel || '',
          email: course.email || course.mail || '',
          pax: course.pax || 1,
          bagages: course.bagages || 0,
          vehicule: course.vehicule || 'berline',
          vol: course.vol || '',
          notes: course.notes || '',
          prix: course.prix || null,
          prixChauffeur: course.prixChauffeur != null ? course.prixChauffeur : null,
          statut: course.statut || 'nouvelle',
          // ── Chauffeur assigné (envoyé à LogiPax lors de l'attribution)
          chauffeur: course.chauffeur || '',
          chauffeurTel: course.chauffeurTel || '',
          // ── Véhicule réellement affecté (marque / modèle / immatriculation)
          vehMarque: course.vehMarque || '',
          vehModele: course.vehModele || '',
          vehImmat: course.vehImmat || '',
          // ── Horodatages des étapes (pour que le worker alimente heure_place /
          //    heure_charge / heure_depose côté LogiPax quand le chauffeur avance)
          heureAcceptee: course.heureAcceptee || '',
          heureEnRoute: course.heureEnRoute || '',
          heureSurPlace: course.heureSurPlace || '',
          heureOnboard: course.heureOnboard || '',
          heureDepose: course.heureDepose || '',
          heureTerminee: course.heureTerminee || '',
        }
      })
    });

    // ERREUR HTTP : on la trace en base, mais on module l'alarme.
    // - Un 502 avec "status":500 en interne = bug cote LogiPax (.NET renvoie
    //   "An error has occurred" mais sauve souvent quand meme en base) :
    //   on log en warn, pas de toast staff, pas de resynchro forcee.
    // - Toute autre erreur = vraie panne : on alerte le staff comme avant.
    if(!r.ok) {
      const txt = await r.text();
      let bodyParsed = null;
      try { bodyParsed = JSON.parse(txt); } catch(e){}
      const logipaxInterne500 = (r.status === 502 && bodyParsed && bodyParsed.status === 500);
      if(logipaxInterne500) {
        console.warn('LogiPax 500 interne (course possiblement sauvegardee quand meme):', txt.slice(0,200));
        if(course._id) { try { await fbUpdate('courses', course._id, { logipaxErreur: 'LogiPax 500', logipaxSynced: false }); } catch(e){} }
        // Pas de toast, pas de logipaxARelancer : LogiPax a probablement sauve
        // en base cote serveur. Si rien n'a bouge, le staff le verra au tableau.
      } else {
        console.error('LogiPax HTTP ' + r.status + ':', txt.slice(0,400));
        if(course._id) { try { await fbUpdate('courses', course._id, { logipaxErreur: 'HTTP '+r.status, logipaxSynced: false, logipaxARelancer: true }); } catch(e){} }
        alerteStaff('LogiPax indisponible (HTTP '+r.status+') — course enregistrée, à resynchroniser');
      }
      return;
    }

    const res = await r.json();
    if(res && res.ok) {
      if(action==='insert' && res.logipaxResponse) {
        const numBon = res.logipaxResponse.num_bon || res.logipaxResponse.numBon || res.logipaxResponse;
        if(numBon && course._id) {
          try { await fbUpdate('courses', course._id, { logipaxNumBon: numBon, logipaxSynced: true, logipaxErreur: null }); } catch(e){}
        }
      } else if(course._id) {
        try { await fbUpdate('courses', course._id, { logipaxSynced: true, logipaxErreur: null }); } catch(e){}
      }
      console.log('LogiPax sync ('+action+'): OK', res);
    } else {
      console.error('LogiPax refus:', res);
      if(course._id) { try { await fbUpdate('courses', course._id, { logipaxErreur: JSON.stringify(res).slice(0,200), logipaxSynced: false, logipaxARelancer: true }); } catch(e){} }
      alerteStaff('LogiPax : ' + (res.error || 'refus') + ' — course enregistrée, à resynchroniser');
    }
  } catch(e) {
    // Timeout, réseau coupé, LogiPax injoignable : on trace, on marque la
    // course à resynchroniser, et SURTOUT on ne propage pas l'erreur — le
    // parcours du chauffeur/dispatch continue normalement.
    const estTimeout = e && (e.name === 'AbortError');
    console.warn('LogiPax sync ' + (estTimeout ? 'timeout' : 'erreur') + ':', e);
    if(course._id) { try { await fbUpdate('courses', course._id, { logipaxErreur: (estTimeout?'timeout':String(e).slice(0,200)), logipaxSynced: false, logipaxARelancer: true }); } catch(e2){} }
  } finally {
    clearTimeout(timer);
  }
}

// ── CHARTS ──
function drawBarChart() {
  const canvases = ['chart-main','chart-ca'];
  canvases.forEach(id=>{
    const canvas=document.getElementById(id);
    if(!canvas||!canvas.getContext)return;
    const ctx=canvas.getContext('2d');
    // Le graphique prend la largeur réelle de son bloc (avant : 400 px fixes,
    // coupés sur téléphone) et reste net sur les écrans Retina.
    if(!canvas.style.width){canvas.style.width='100%';canvas.style.height='100%';}
    if(!canvas.offsetWidth) return;              // page cachée : redessiné à l'ouverture
    const dpr=Math.min(window.devicePixelRatio||1,3);
    canvas.width=Math.round(canvas.offsetWidth*dpr);canvas.height=Math.round((canvas.offsetHeight||200)*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // Les libelles etaient figes sur Jan-Jun : ils ne correspondaient pas aux
    // mois reellement calcules. On les derive maintenant de la date du jour.
    const NOMS_MOIS=['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
    const STATUTS_OK=['terminee','facturee','payee'];
    const now=new Date();
    const mois=[], data=[];
    for(let i=5;i>=0;i--){
      const d=new Date(now.getFullYear(), now.getMonth()-i, 1);
      mois.push(NOMS_MOIS[d.getMonth()]);
      const y=d.getFullYear(), mm=d.getMonth();
      data.push(D.courses.filter(c=>{
        if(!STATUTS_OK.includes(c.statut)||!c.datetime) return false;
        const j=String(c.datetime).slice(0,10);
        const dd=new Date(j+'T12:00:00');
        return !isNaN(dd.getTime()) && dd.getMonth()===mm && dd.getFullYear()===y;
      }).reduce((s,c)=>s+(parseFloat(c.prix)||0),0));
    }
    const w=canvas.width/dpr,h=canvas.height/dpr;
    const pad={t:18,r:10,b:28,l:44};const cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;
    const max=Math.max(...data,1);const bw=cw/mois.length*0.55;const gap=cw/mois.length;
    ctx.strokeStyle='rgba(255,255,255,0.05)';ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const y=pad.t+ch-(ch/4)*i;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+cw,y);ctx.stroke();ctx.fillStyle='rgba(90,93,101,0.7)';ctx.font='10px Inter';ctx.textAlign='right';ctx.fillText(Math.round(max/4*i)+'€',pad.l-4,y+3);}
    mois.forEach((lbl,i)=>{const x=pad.l+gap*i+gap/2-bw/2;const bh=(data[i]/max)*ch;const y=pad.t+ch-bh;
      const grad=ctx.createLinearGradient(0,y,0,y+bh);grad.addColorStop(0,'rgba(201,168,76,0.9)');grad.addColorStop(1,'rgba(201,168,76,0.2)');
      ctx.fillStyle=grad;ctx.fillRect(x,y,bw,bh);
      ctx.fillStyle='rgba(90,93,101,0.8)';ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(lbl,pad.l+gap*i+gap/2,h-pad.b+12);
      if(data[i]>0){ctx.fillStyle='rgba(201,168,76,0.9)';ctx.font='bold 10px Inter';ctx.fillText(data[i].toFixed(0)+'€',x+bw/2,y-4);}
    });
  });
}

window.addEventListener('resize',function(){clearTimeout(window._dbcT);window._dbcT=setTimeout(function(){try{drawBarChart();}catch(e){}},250);});

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loading').classList.add('out');
  if (checkSession()) {
    startApp();
  }
  startClock();
});

// ── NAV ──
function gp(name, btn) {
  try { _splitGerantCourses(); } catch(e){} // filet de sécurité avant tout affichage
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));
  document.querySelectorAll('.ni').forEach(n=>n.classList.remove('on'));
  const pg=document.getElementById('page-'+name);if(pg)pg.classList.add('on');
  if(btn)btn.classList.add('on');
  const titles={dashboard:'Dashboard',dispatch:'Dispatch',planning:'Planning',transfertsgerants:'Transferts gérants',chauffeurs:'Chauffeurs',vehicules:'Véhicules',cartechauffeurs:'Carte chauffeurs',pointage:'Pointage & Véhicules',soustraitants:'Sous-traitants & Partenaires',clients:'Clients',tarifs:'Tarifs',facturation:'Facturation',rapports:'Rapports',comptes:'Comptes Dispatch',historique:'Historique',parametres:'Paramètres',aiphone:'IA Téléphonique','gerant-dashboard':'Mon tableau de bord','gerant-transferts':'Mes transferts','gerant-nouveau':'Nouveau transfert','gerant-agenda':'Mon dispatch','gerant-clients':'Mes clients & tarifs','gerant-facturation':'Ma facturation','gerant-equipe':'Messagerie équipe','gerant-planning':'Mon planning','gerant-pointage':'Pointage & véhicules','gerant-rapports':'Mes rapports','gerant-historique':'Mon historique','gerant-partenaires':'Mes sous-traitants','gerant-parametres':'Mes paramètres','gerant-abo':'Mon abonnement',mescourses:'Mes courses',messagerie:'Messagerie',dirigeant:'Dashboard Dirigeant',reservation:'App Cliente',revenus:'Mes revenus','comptes-clients':'Comptes Clients',clientportal:'Mon espace',clienthistorique:'Historique'};
  document.getElementById('page-title').textContent=titles[name]||name;
  closeMob();
  if(name==='cartechauffeurs') { setTimeout(initCarteChauffeurs, 300); }
  if(name==='soustraitants') { setTimeout(()=>{ try{ renderSoustraitants(); }catch(e){} }, 200); }
  if(name==='smschauffeurs') { document.getElementById('page-title').textContent='SMS chauffeurs'; setTimeout(()=>{ try{ renderSmsChauffeurs(); }catch(e){} }, 100); }
  if(name==='abonnements') { document.getElementById('page-title').textContent='Abonnements gérants'; setTimeout(()=>{ try{ renderAbonnementsGerants(); }catch(e){} }, 100); }
  if(name==='gerant-transferts') { setTimeout(()=>{ try{ renderGerantTransferts(); }catch(e){} }, 150); }
  if(name==='gerant-dashboard') { setTimeout(()=>{ try{ renderGerantDashboard(); }catch(e){} }, 150); }
  if(name==='gerant-nouveau') { setTimeout(()=>{ try{ renderGerantNouveau(); }catch(e){} }, 150); }
  if(name==='gerant-chauffeurs') { setTimeout(()=>{ try{ renderGerantChauffeurs(); }catch(e){} }, 200); }
  if(name==='gerant-agenda') { setTimeout(()=>{ try{ renderGerantAgenda(); }catch(e){} }, 100); }
  if(name==='gerant-clients') { setTimeout(()=>{ try{ renderGerantClients(); }catch(e){} }, 100); }
  if(name==='gerant-facturation') { setTimeout(()=>{ try{ renderGerantFacturation(); }catch(e){} }, 100); }
  if(name==='gerant-equipe') { setTimeout(()=>{ try{ renderGerantEquipe(); }catch(e){} }, 100); }
  if(/^gerant-(planning|pointage|rapports|historique|partenaires|parametres|abo)$/.test(name)) { setTimeout(()=>{ try{ gPageRendre(name); }catch(e){} }, 100); }
  if(name==='gerant-vehicules') { setTimeout(()=>{ try{ renderGerantVehicules(); }catch(e){} }, 200); }
  if(name==='aiphone') { setTimeout(()=>{ try{ mobileaAiPhoneOpen(); }catch(e){} }, 150); }
  if(name==='parametres') { setTimeout(()=>{ try{ renderApiKeys(); }catch(e){} try{ renderClientColors(); }catch(e){} try{ loadDriverTimeout(); }catch(e){} try{ majEtatNotif(); }catch(e){} }, 200); }
  if(name==='pointage') { setTimeout(()=>{ try{ renderPointage(); }catch(e){} }, 200); }
  if(name==='comptes-clients') { setTimeout(()=>{ try{ secuBoutonAdmin(); }catch(e){} }, 100); }
  if(name==='dispatch') { setTimeout(()=>{
    try {
      const ag = document.getElementById('dv-planning-agenda');
      const tb = document.getElementById('dv-planning-table');
      // Si aucune sous-vue n'est explicitement affichee, on montre l'agenda.
      const agShown = ag && getComputedStyle(ag).display !== 'none';
      const tbShown = tb && getComputedStyle(tb).display !== 'none';
      if(!agShown && !tbShown) { if(ag) ag.style.display='block'; if(tb) tb.style.display='none'; }
      if(ag && getComputedStyle(ag).display !== 'none') { try{ renderAgenda(); }catch(e){ if(window._diagShow) window._diagShow('renderAgenda PLANTÉ: '+(e&&(e.stack||e.message||e))); } }
      else { try{ renderDispatch(); }catch(e){ if(window._diagShow) window._diagShow('renderDispatch PLANTÉ: '+(e&&(e.stack||e.message||e))); } }
    } catch(e){ if(window._diagShow) window._diagShow('page dispatch PLANTÉ: '+(e&&(e.stack||e.message||e))); }
  }, 150); }
  if(name==='tarifs') { setTimeout(()=>{ try{ remplirClientsRattrapage(); }catch(e){} }, 200); }
  // Rechargement à l'ouverture d'une page, mais PAS si on vient déjà de charger
  // (économise énormément de téléchargements Firebase). L'écoute temps réel
  // pousse de toute façon les nouveautés instantanément entre-temps.
  const now = Date.now();
  if(!window._lastLoadAll || (now - window._lastLoadAll) > 30000) {
    window._lastLoadAll = now;
    // c68 : la page ouverte est affichée tout de suite avec les données en mémoire, sans attendre le rechargement.
    try { const _r68 = { historique: renderHistorique, chauffeurs: renderChauffeurs, rapports: renderRapports, planning: renderPlanning, facturation: renderFact }[name]; if(_r68) _r68(); } catch(e){}
    if(!chargementEnCours()) loadAll();   // c69
  } else {
    // Données récentes déjà en mémoire : on réaffiche sans retélécharger.
    try { renderAll(); } catch(e){}
  }
}
window.gp=gp;window.loadAll=loadAll;window.renderDispatch=renderDispatch;window.renderClients=renderClients;window.renderFact=renderFact;window.updStatut=updStatut;window.delCourse=delCourse;window.updChauffStatut=updChauffStatut;window.delChauffeur=delChauffeur;window.reactivateChauffeur=reactivateChauffeur;window.delVehicule=delVehicule;window.delClient=delClient;window.delTarif=delTarif;window.delDispatch=delDispatch;

function switchTab(t){document.querySelectorAll('.ltab').forEach(x=>x.classList.remove('on'));document.getElementById('lt-'+t).classList.add('on');['admin','dispatch','chauffeur','client'].forEach(p=>{const el=document.getElementById('pane-'+p);if(el)el.style.display=p===t?'block':'none';});}

// ── PAGE CHAUFFEUR EXTERNE (lien #c/{token}) ────────────────────────────────
let _extToken = null, _extCourse = null;

async function extApi(action, extra) {
  // Ne jamais rester bloqué sur « Chargement… » : toute panne donne un message
  // clair avec un code, pour savoir quoi réparer.
  let r;
  try {
    r = await fetch(COURSE_LINK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, token: _extToken, ...(extra||{}) }),
    });
  } catch(e) {
    return { ok:false, panne:true, error:'Service du lien injoignable (code L1)' };
  }
  let d = null;
  try { d = await r.json(); } catch(e) {}
  if (d && typeof d === 'object' && ('ok' in d)) return d;
  if (r.status === 404) return { ok:false, panne:true, error:'Service du lien non installé (code L2)' };
  return { ok:false, panne:true, error:'Service du lien en erreur (code L3-' + r.status + ')' };
}

async function openExternalCoursePage(token) {
  _extToken = token;
  // Masquer toute l'app normale
  document.body.innerHTML = `<div id="ext-root" style="min-height:100vh;background:#0f1115;color:#fff;font-family:'Inter',system-ui,sans-serif"></div>`;
  const root = document.getElementById('ext-root');
  root.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:100vh;color:#888">Chargement…</div>`;

  const res = await extApi('get');
  if(!res.ok) {
    root.innerHTML = extMessage(res.fini ? '✅' : '⚠️', res.error || 'Lien invalide',
      res.fini ? 'Cette course n\'est plus active.' : (res.panne ? 'Le lien est bon, mais le service est en panne. Merci de prévenir le dispatch en donnant ce code.' : 'Vérifiez le lien reçu, ou contactez le dispatch.'));
    return;
  }
  _extCourse = res.course;
  // Déjà identifié ? → suivi direct. Sinon → formulaire nom+tel.
  if(_extCourse.extChauffeurNom) {
    // Déjà identifié : position partagée tant que la page est ouverte
    // (comme un chauffeur de l'application), jusqu'à la fin de la course.
    if(['terminee','noshow'].indexOf(_extCourse.statut) < 0) startExtGpsTracking();
    extRenderSuivi();
  }
  else extRenderIdentif();
}

function extMessage(icon, titre, sous) {
  return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:30px;text-align:center">
    <div style="font-size:52px;margin-bottom:16px">${icon}</div>
    <div style="font-size:20px;font-weight:800;margin-bottom:8px">${E(titre)}</div>
    <div style="font-size:14px;color:#9aa0a6;max-width:300px">${E(sous)}</div>
  </div>`;
}

// Mêmes informations et options que la carte du transfert dans l'application
// chauffeur : passagers, arrêts, vol, navigation Waze / Google Maps, appel /
// SMS / WhatsApp, message aux passagers, paiement à bord, déroulé, récupération
// aéroport, no-show, note au dispatch et position partagée en continu.
function extTelNorm(t) {
  const brut = String(t || '').replace(/[^0-9+]/g, '');
  let wa = brut.replace(/^\+/, '');
  if (/^00/.test(wa)) wa = wa.slice(2);
  else if (/^0/.test(wa)) wa = '33' + wa.slice(1);
  return { tel: brut, wa: wa };
}
function extContacts(c) {
  const out = [];
  const pax = Array.isArray(c.passagers) ? c.passagers : [];
  pax.forEach(function(p, i){
    if (!p || !String(p.tel || '').trim()) return;
    const nom = ((p.prenom || '') + ' ' + (p.nom || '')).trim() || ('Passager ' + (i + 1));
    out.push({ nom: nom, prenom: (p.prenom || '').trim(), tel: p.tel, role: 'Passager ' + (i + 1) + (p.vol ? ' · vol ' + p.vol : '') });
  });
  if (String(c.telPassager || '').trim()) out.unshift({ nom: c.passager || 'Client', prenom: String(c.passager || '').split(' ')[0], tel: c.telPassager, role: 'Client' });
  if (c.passagerAutre && String(c.passagerAutre.tel || '').trim()) out.push({ nom: c.passagerAutre.nom || 'Passager', prenom: String(c.passagerAutre.nom || '').split(' ')[0], tel: c.passagerAutre.tel, role: 'Passager' });
  const vus = {};
  return out.filter(function(x){ const k = extTelNorm(x.tel).wa; if (!k || vus[k]) return false; vus[k] = 1; return true; });
}
function extSmsHref(tel, texte) {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
  return 'sms:' + extTelNorm(tel).tel + (texte ? (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(texte) : '');
}
function extNomPassager(c) {
  const pax = Array.isArray(c.passagers) ? c.passagers : [];
  const p = pax.find(function(x){ return x && x.present !== false && ((x.prenom || '').trim() || (x.nom || '').trim()); });
  if (p) return ((p.prenom || '') + ' ' + (p.nom || '')).trim();
  return c.passager || '';
}
function extHeure(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
}
const EXT_BTN = 'display:block;text-align:center;border:none;border-radius:10px;padding:11px;color:#fff;text-decoration:none;font-size:14px;font-weight:700;cursor:pointer;box-sizing:border-box';

function extCourseCard() {
  const c = _extCourse;
  const fmtE = p => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(p||0);
  const d = c.datetime ? c.datetime.slice(8,10)+'/'+c.datetime.slice(5,7)+' à '+c.datetime.slice(11,16) : '';
  const prix = (c.prixChauffeur!=null && c.prixChauffeur!=='') ? `<div style="background:linear-gradient(135deg,#b8860b,#d4a933);border-radius:12px;padding:14px;text-align:center;margin-bottom:16px">
      <div style="font-size:12px;opacity:0.9">Prix convenu chauffeur</div>
      <div style="font-size:28px;font-weight:800">${fmtE(c.prixChauffeur)}</div></div>` : '';
  const vehNom = ({berline:'Berline',eco:'Éco',van:'Van',sprinter:'Sprinter',bus:'Bus',pmr:'PMR',limousine:'Limousine',classes:'Classe S'})[c.vehicule] || c.vehicule || '—';
  const nomPax = extNomPassager(c);
  // Navigation : vers la prise en charge, puis vers la destination une fois sur place
  const versArr = ['sur_place','onboard','depose'].includes(c.statut);
  const nLat = versArr ? c.dropLat : c.pickupLat, nLng = versArr ? c.dropLng : c.pickupLng;
  const nAdr = versArr ? (c.arrivee || '') : (c.depart || '');
  const aCoords = nLat != null && nLng != null && nLat !== '' && nLng !== '';
  const wazeHref = aCoords ? 'https://waze.com/ul?ll='+nLat+','+nLng+'&navigate=yes' : 'https://waze.com/ul?q='+encodeURIComponent(nAdr)+'&navigate=yes';
  const gmHref = aCoords ? 'https://www.google.com/maps/dir/?api=1&destination='+nLat+','+nLng+'&travelmode=driving' : 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(nAdr)+'&travelmode=driving';
  const navHtml = (aCoords || nAdr) ? `<div style="margin-top:12px">
      <div style="font-size:11px;color:#9aa0a6;margin-bottom:6px;font-weight:600">${versArr ? 'Naviguer vers la destination' : 'Naviguer vers la prise en charge'}</div>
      <div style="display:flex;gap:8px">
        <a href="${wazeHref}" target="_blank" rel="noopener" style="${EXT_BTN};flex:1;background:#00b4ff">🧭 Waze</a>
        <a href="${gmHref}" target="_blank" rel="noopener" style="${EXT_BTN};flex:1;background:#34a853">🗺️ Google Maps</a>
      </div></div>` : '';
  const etapes = (c.etapes || []).filter(Boolean).map(function(et){
    return `<div style="display:flex;align-items:center;gap:10px;margin:10px 0"><div style="width:10px;height:10px;border-radius:50%;background:#f59e0b;flex-shrink:0"></div><div style="font-size:14px;flex:1"><span style="font-size:11px;color:#9aa0a6">Arrêt · </span>${E(et)}</div></div>`;
  }).join('');
  // Passagers
  const pax = (c.passagers || []).filter(Boolean);
  const paxHtml = pax.length ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid #2a2f3a">
      <div style="font-size:12px;color:#9aa0a6;font-weight:700;margin-bottom:6px">👥 ${pax.filter(p=>p.present!==false).length} passager(s)</div>
      ${pax.map(function(p, i){
        const nom = ((p.prenom||'')+' '+(p.nom||'')).trim() || ('Passager '+(i+1));
        return `<div style="font-size:13px;padding:4px 0;${p.present===false?'opacity:0.45;text-decoration:line-through':''}"><b>${E(nom)}</b>${p.tel?' · '+E(p.tel):''}${p.vol?' · ✈️ '+E(p.vol):''}${p.terminal?' · '+E(p.terminal):''}</div>`;
      }).join('')}</div>`
    : ((c.passager||c.passagerAutre)?`<div style="font-size:13px;color:#9aa0a6;margin-top:10px">Passager : <b style="color:#fff">${E(nomPax || (c.passagerAutre && c.passagerAutre.nom) || '')}</b></div>`:'');
  // Contacts : appeler / SMS / WhatsApp (un bloc par numéro)
  const contacts = extContacts(c);
  const contactsHtml = contacts.map(function(ct){
    const t = extTelNorm(ct.tel);
    return `<div style="margin-top:10px">
      ${contacts.length>1?`<div style="font-size:12px;color:#9aa0a6;margin-bottom:5px">${E(ct.nom)} <span style="opacity:.7">(${E(ct.role)})</span></div>`:''}
      <div style="display:flex;gap:8px">
        <a href="tel:${E(t.tel)}" style="${EXT_BTN};flex:1;background:#22c55e">📞 Appeler</a>
        <a href="${extSmsHref(ct.tel,'')}" style="${EXT_BTN};flex:1;background:#2563eb">💬 SMS</a>
        <a href="https://wa.me/${E(t.wa)}" target="_blank" rel="noopener" style="${EXT_BTN};flex:1;background:#25d366">📱 WhatsApp</a>
      </div></div>`;
  }).join('');
  const msgBtn = (contacts.length && c.extChauffeurNom) ? `<button onclick="extMessagePassagers()" style="${EXT_BTN};width:100%;background:#7c3aed;margin-top:10px">✉️ Envoyer le message d'accueil aux passagers</button>` : '';
  // Vol
  const volHtml = c.vol ? `<a href="https://www.flightradar24.com/data/flights/${encodeURIComponent(String(c.vol).replace(/\s+/g,'').toLowerCase())}" target="_blank" rel="noopener" style="display:block;background:#0e3a44;border:1px solid #0891b2;border-radius:10px;padding:10px 12px;color:#67e8f9;text-decoration:none;font-size:13px;font-weight:700;margin-top:12px">✈️ Vol ${E(c.vol)} — suivre le vol en direct</a><a href="${volLien2(c.vol)}" target="_blank" rel="noopener" style="display:block;background:#0e3a44;border:1px solid #0891b2;border-radius:10px;padding:10px 12px;color:#67e8f9;text-decoration:none;font-size:13px;font-weight:700;margin-top:8px">🔎 Vol ${E(c.vol)} — vérifier l'heure et le terminal</a>` : '';
  // Paiement
  const payHtml = c.paiementBord
    ? `<div style="background:#052e1b;border:2px solid #16a34a;border-radius:12px;padding:12px;margin-top:12px">
        <div style="font-size:13px;font-weight:800;color:#4ade80">💵 Paiement à bord</div>
        ${c.aEncaisser!=null?`<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span style="font-size:13px">À encaisser du client</span><span style="font-size:20px;font-weight:800;color:#4ade80">${fmtE(c.aEncaisser)}</span></div>`
          + ((c.prixChauffeur!=null && c.aEncaisser > c.prixChauffeur) ? `<div style="font-size:11px;color:#fbbf24;margin-top:4px">dont ${fmtE(c.aEncaisser - c.prixChauffeur)} à reverser à ${estMarqueBL() ? 'Black Limousine' : 'MOBILEA'}</div>` : '') : ''}
      </div>`
    : (c.paiementBord === false ? `<div style="display:inline-block;background:#0b2447;border:1px solid #2563eb;border-radius:20px;padding:6px 12px;margin-top:12px;font-size:12px;font-weight:800;color:#93c5fd">🧾 En compte — rien à encaisser</div>` : '');
  return `
    <div style="background:#1a1d24;border-radius:14px;padding:18px;margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
        <div style="font-size:13px;color:#9aa0a6">📅 ${E(d)}</div>
        ${nomPax?`<div style="font-size:13px;font-weight:700;color:#d4a933;text-align:right">${E(nomPax)}</div>`:''}
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin:14px 0">
        <div style="width:10px;height:10px;border-radius:50%;background:#22c55e;flex-shrink:0"></div>
        <div style="font-size:15px;font-weight:600;flex:1">${E(c.depart||'—')}</div>
      </div>
      ${etapes}
      <div style="display:flex;align-items:center;gap:10px;margin:14px 0">
        <div style="width:10px;height:10px;border-radius:50%;background:#ef4444;flex-shrink:0"></div>
        <div style="font-size:15px;font-weight:600;flex:1">${E(c.arrivee||'—')}</div>
      </div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:#9aa0a6;margin-top:12px;padding-top:12px;border-top:1px solid #2a2f3a">
        <span>🚗 ${E(vehNom)}</span>
        <span>👤 ${c.pax||1} pax</span>
        ${c.bagages?`<span>🧳 ${E(c.bagages)}</span>`:''}
        ${c.vol?`<span>✈️ ${E(c.vol)}</span>`:''}
        ${c.terminaux?`<span>🛬 ${E(c.terminaux)}</span>`:''}
      </div>
      ${navHtml}
      ${paxHtml}
      ${contactsHtml}
      ${msgBtn}
      ${volHtml}
      ${c.notes?`<div style="font-size:13px;color:#fde68a;margin-top:12px;padding:10px;background:#2b2410;border:1px solid #a16207;border-radius:8px;white-space:pre-line">📝 ${E(c.notes)}</div>`:''}
      ${payHtml}
    </div>
    ${prix}`;
}

// Message d'accueil aux passagers (même modèle que l'application : message du
// client s'il en a un, sinon « Hello …, I am … your driver … »).
window.extMessagePassagers = function() {
  const c = _extCourse || {};
  const contacts = extContacts(c);
  if (!contacts.length) return;
  const modele = c.modeleSms || ('Hello [prenom],\nI am ' + (c.extChauffeurNom || '') + ', your driver.\nI am waiting for you at the meeting point.\nIn case you need to reach me: ' + (c.extChauffeurTel || ''));
  const ov = document.createElement('div');
  ov.id = 'ext-msg-ov';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.75);display:flex;align-items:flex-end;justify-content:center';
  ov.innerHTML = `<div style="background:#1a1d24;border-radius:16px 16px 0 0;width:100%;max-width:520px;max-height:85vh;overflow:auto;padding:18px;box-sizing:border-box">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div style="font-size:16px;font-weight:800">✉️ Message aux passagers</div>
      <button onclick="document.getElementById('ext-msg-ov').remove()" style="background:#2a2f3a;border:none;border-radius:50%;width:32px;height:32px;color:#fff;cursor:pointer">✕</button>
    </div>
    <div style="font-size:12px;color:#9aa0a6;white-space:pre-line;background:#0f1115;border-radius:8px;padding:10px;margin-bottom:12px">${E(modele.replace(/\[prenom\]/gi, '…'))}</div>
    ${contacts.map(function(ct){
      const txt = modele.replace(/\[prenom\]/gi, ct.prenom || '');
      const t = extTelNorm(ct.tel);
      return `<div style="margin-bottom:12px"><div style="font-size:13px;font-weight:700;margin-bottom:6px">${E(ct.nom)} <span style="color:#9aa0a6;font-weight:400">· ${E(ct.tel)}</span></div>
        <div style="display:flex;gap:8px">
          <a href="${extSmsHref(ct.tel, txt)}" style="${EXT_BTN};flex:1;background:#2563eb">💬 Par SMS</a>
          <a href="https://wa.me/${E(t.wa)}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener" style="${EXT_BTN};flex:1;background:#25d366">📱 Par WhatsApp</a>
        </div></div>`;
    }).join('')}
  </div>`;
  ov.onclick = function(e){ if (e.target === ov) ov.remove(); };
  document.body.appendChild(ov);
};

function extRenderIdentif() {
  const root = document.getElementById('ext-root');
  root.innerHTML = `
    <div style="max-width:480px;margin:0 auto;padding:22px">
      <div style="text-align:center;margin:20px 0 24px">
        <div style="font-size:22px;font-weight:800;color:#d4a933">${estMarqueBL() ? 'BLACK LIMOUSINE' : 'MOBILEA'}</div>
        <div style="font-size:13px;color:#9aa0a6;margin-top:4px">Course qui vous est confiée</div>
      </div>
      ${extCourseCard()}
      <div style="background:#1a1d24;border-radius:14px;padding:18px">
        <div style="font-size:14px;font-weight:700;margin-bottom:14px">Avant de commencer, identifiez-vous</div>
        <div style="margin-bottom:12px">
          <label style="font-size:12px;color:#9aa0a6;display:block;margin-bottom:6px">Votre nom complet</label>
          <input id="ext-nom" type="text" placeholder="Ex: Ahmed Benali" style="width:100%;background:#0f1115;border:1px solid #2a2f3a;border-radius:10px;padding:12px;color:#fff;font-size:15px;box-sizing:border-box">
        </div>
        <div style="margin-bottom:16px">
          <label style="font-size:12px;color:#9aa0a6;display:block;margin-bottom:6px">Votre téléphone</label>
          <input id="ext-tel" type="tel" placeholder="06 12 34 56 78" style="width:100%;background:#0f1115;border:1px solid #2a2f3a;border-radius:10px;padding:12px;color:#fff;font-size:15px;box-sizing:border-box">
        </div>
        <div style="font-size:12px;color:#9aa0a6;margin-bottom:12px">📡 Votre position sera partagée avec le dispatch pendant la course : acceptez la demande de localisation.</div>
        <button onclick="extIdentify()" style="width:100%;background:linear-gradient(135deg,#b8860b,#d4a933);border:none;border-radius:10px;padding:14px;color:#fff;font-size:15px;font-weight:800;cursor:pointer">Commencer la course →</button>
        <div id="ext-err" style="color:#ef4444;font-size:13px;margin-top:10px;text-align:center"></div>
      </div>
    </div>`;
}

window.extIdentify = async function() {
  const nom = document.getElementById('ext-nom').value.trim();
  const tel = document.getElementById('ext-tel').value.trim();
  const err = document.getElementById('ext-err');
  if(nom.length<2) { err.textContent='Merci d\'indiquer votre nom.'; return; }
  if(tel.length<6) { err.textContent='Merci d\'indiquer votre téléphone.'; return; }
  err.textContent='';
  const res = await extApi('identify', { nom, tel });
  if(!res.ok) { err.textContent = res.error||'Erreur'; return; }
  _extCourse = res.course;
  // Position partagée dès l'identification (comme un chauffeur de l'application)
  startExtGpsTracking();
  extRenderSuivi();
};

function extGpsBandeau() {
  const s = window._extGpsEtat || 'attente';
  if (s === 'ok') return `<div id="ext-gps" style="background:#052e1b;border:1px solid #16a34a;border-radius:10px;padding:10px 12px;font-size:13px;color:#4ade80;margin-bottom:14px">📡 Position partagée avec le dispatch${window._extGpsAt ? ' · ' + extHeure(window._extGpsAt) : ''}</div>`;
  if (s === 'refus') return `<div id="ext-gps" style="background:#3b0d0d;border:1px solid #ef4444;border-radius:10px;padding:10px 12px;font-size:13px;color:#fca5a5;margin-bottom:14px">⚠️ Localisation refusée : le dispatch ne vous voit pas.<br><span style="font-size:12px">Autorisez la localisation pour ce site (Réglages du navigateur), puis :</span><button onclick="extGpsRelancer()" style="${EXT_BTN};width:100%;background:#ef4444;margin-top:8px">📡 Réactiver la localisation</button></div>`;
  if (s === 'indispo') return `<div id="ext-gps" style="background:#3b2a0d;border:1px solid #f59e0b;border-radius:10px;padding:10px 12px;font-size:13px;color:#fcd34d;margin-bottom:14px">⚠️ Position introuvable pour le moment. Gardez cette page ouverte.</div>`;
  return `<div id="ext-gps" style="background:#1a1d24;border:1px solid #2a2f3a;border-radius:10px;padding:10px 12px;font-size:13px;color:#9aa0a6;margin-bottom:14px">📡 Recherche de votre position…</div>`;
}
function extMajBandeauGps() {
  const el = document.getElementById('ext-gps');
  if (!el) return;
  const tmp = document.createElement('div'); tmp.innerHTML = extGpsBandeau();
  el.replaceWith(tmp.firstElementChild);
}

function extRenderSuivi() {
  const root = document.getElementById('ext-root');
  const c = _extCourse;
  const etapes = [
    { s:'en_route',  label:'🚗 En route',   desc:'Je pars vers le point de prise en charge' },
    { s:'sur_place', label:'📍 Sur place',  desc:'Je suis arrivé au point de départ' },
    { s:'onboard',   label:'🧑 À bord',      desc:'Le passager est monté' },
    { s:'depose',    label:'🏁 Déposé',     desc:'Passager déposé à destination' },
    { s:'terminee',  label:'✅ Terminer',    desc:'Clôturer la course' },
  ];
  const ordre = ['en_route','sur_place','onboard','depose','terminee'];
  const iCur = ordre.indexOf(c.statut);
  const prochaine = iCur < 0 ? etapes[0] : (iCur < ordre.length-1 ? etapes[iCur+1] : null);
  const fini = c.statut === 'noshow' || c.statut === 'terminee';
  // Déroulé horodaté (preuve en cas de contestation, comme dans l'application)
  const fil = [
    [c.heureEnRoute,'🚗','En route'], [c.heureAtterrissage,'✈️','Atterrissage vol'], [c.heureSurPlace,'📍','Sur place'],
    [c.heureOnboard,'👤','Client à bord'], [c.heureDepose,'🏁','Déposé'], [c.heureTerminee,'✔️','Terminée'], [c.heureNoShow,'⚠️','No-show']
  ].filter(function(x){ return extHeure(x[0]); });
  const filHtml = fil.length ? `<div style="background:#1a1d24;border-radius:14px;padding:14px 18px;margin-top:16px">
      <div style="font-size:11px;font-weight:700;color:#9aa0a6;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">Déroulé</div>
      ${fil.map(function(x){ return `<div style="display:flex;gap:10px;font-size:13px;margin-bottom:4px"><span>${x[1]}</span><b style="width:48px">${extHeure(x[0])}</b><span style="color:#9aa0a6">${x[2]}</span></div>`; }).join('')}
    </div>` : '';
  // Récupération aéroport + heure d'atterrissage (en route / sur place)
  const atterVal = c.heureAtterrissage ? String(c.heureAtterrissage).slice(11,16) : '';
  const aeroHtml = (c.statut === 'en_route' || c.statut === 'sur_place') ? `<div style="background:#2b2410;border:1px solid #a16207;border-radius:12px;padding:12px;margin-top:16px">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#fcd34d"><input type="checkbox" id="ext-recup" ${c.recupAeroport?'checked':''} onchange="document.getElementById('ext-atter-wrap').style.display=this.checked?'':'none';extAtterrissage(this.checked,null)" style="width:18px;height:18px"> ✈️ Récupération à l'aéroport</label>
      <div id="ext-atter-wrap" style="margin-top:10px;${c.recupAeroport?'':'display:none'}">
        <div style="font-size:11px;color:#fcd34d;margin-bottom:5px">Heure d'atterrissage du vol (l'attente démarre à cette heure) :</div>
        <div style="display:flex;gap:6px"><input type="time" id="ext-atter" value="${E(atterVal)}" style="flex:1;background:#0f1115;border:1px solid #a16207;border-radius:8px;padding:8px;color:#fff;font-size:15px"><button onclick="extAtterrissage(true,document.getElementById('ext-atter').value)" style="background:#b8860b;border:none;border-radius:8px;padding:8px 14px;color:#fff;font-weight:700;cursor:pointer">Enregistrer</button></div>
      </div></div>` : '';
  const noShowOk = !fini && ['onboard','depose','terminee'].indexOf(c.statut) < 0;
  root.innerHTML = `
    <div style="max-width:480px;margin:0 auto;padding:22px">
      <div style="text-align:center;margin:20px 0 20px">
        <div style="font-size:22px;font-weight:800;color:#d4a933">${estMarqueBL() ? 'BLACK LIMOUSINE' : 'MOBILEA'}</div>
        <div style="font-size:13px;color:#9aa0a6;margin-top:4px">Bonjour ${E(c.extChauffeurNom)}</div>
      </div>
      ${fini ? '' : extGpsBandeau()}
      ${extCourseCard()}
      <div style="background:#1a1d24;border-radius:14px;padding:18px">
        <div style="font-size:13px;font-weight:700;margin-bottom:14px">Progression</div>
        ${etapes.map((e,i)=>{
          const fait = i <= iCur;
          const actif = prochaine && e.s===prochaine.s;
          return `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;opacity:${fait?1:(actif?1:0.4)}">
            <div style="width:26px;height:26px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;background:${fait?'#22c55e':(actif?'#d4a933':'#2a2f3a')}">${fait?'✓':(i+1)}</div>
            <div><div style="font-size:14px;font-weight:600">${e.label}</div><div style="font-size:11px;color:#6b7280">${e.desc}</div></div>
          </div>`;
        }).join('')}
      </div>
      ${aeroHtml}
      ${c.statut === 'noshow' ? `<div style="text-align:center;padding:20px;color:#fbbf24;font-weight:700;margin-top:16px">⚠️ No-show enregistré — le dispatch est prévenu.</div>`
      : (prochaine ? `
        <div style="display:flex;gap:8px;margin-top:16px">
          <button onclick="extAdvance('${prochaine.s}')" style="flex:1;background:linear-gradient(135deg,#b8860b,#d4a933);border:none;border-radius:12px;padding:16px;color:#fff;font-size:16px;font-weight:800;cursor:pointer">${prochaine.label} →</button>
          ${noShowOk ? `<button onclick="extNoShow()" style="background:#2a2f3a;border:1px solid #3a3f4a;border-radius:12px;padding:16px 14px;color:#fff;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap">No show</button>` : ''}
        </div>
        <div id="ext-err" style="color:#ef4444;font-size:13px;margin-top:10px;text-align:center"></div>`
      : `<div style="text-align:center;padding:20px;color:#22c55e;font-weight:700;margin-top:16px">✅ Course terminée — merci !</div>`)}
      ${fini ? '' : `<div style="display:flex;gap:6px;margin-top:14px">
        <input type="text" id="ext-note" maxlength="300" placeholder="Message au dispatch…" style="flex:1;background:#0f1115;border:1px solid #2a2f3a;border-radius:10px;padding:11px 12px;color:#fff;font-size:14px">
        <button onclick="extNote()" style="background:#b8860b;border:none;border-radius:10px;padding:11px 14px;color:#fff;font-weight:700;cursor:pointer">Envoyer</button>
      </div>`}
      ${filHtml}
    </div>`;
}

async function extPosition(timeoutMs) {
  try {
    const pos = await new Promise((ok,ko)=>navigator.geolocation.getCurrentPosition(ok,ko,{timeout:timeoutMs||8000,enableHighAccuracy:true,maximumAge:15000}));
    return { lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch(e) { return {}; }
}

window.extAdvance = async function(statut) {
  const err = document.getElementById('ext-err');
  const c = _extCourse || {};
  // Paiement à bord : rappel du montant avant de clôturer (comme l'application)
  if (statut === 'terminee' && c.paiementBord && c.aEncaisser != null) {
    if (!confirm('💵 PAIEMENT À BORD\n\nAvez-vous bien encaissé ' + Number(c.aEncaisser).toFixed(2) + ' € du client ?\n\nCliquez sur OK uniquement si le paiement est bien encaissé.')) return;
  }
  const btn = (typeof event !== 'undefined' && event && event.target) ? event.target : null; if(btn){ btn.disabled=true; btn.textContent='…'; }
  // Position GPS (facultative, ne bloque pas si refusée)
  const p = await extPosition(8000);
  const res = await extApi('status', { statut, lat: p.lat, lng: p.lng });
  if(!res.ok) { if(err) err.textContent=res.error||'Erreur'; if(btn){btn.disabled=false;} return; }
  _extCourse = res.course;
  if(statut==='terminee') stopExtGpsTracking();
  else startExtGpsTracking();
  extRenderSuivi();
  // Sur place : proposer le message d'accueil aux passagers (comme l'application)
  if (statut === 'sur_place' && extContacts(_extCourse).length) { try { extMessagePassagers(); } catch(e){} }
};

window.extNoShow = async function() {
  if (!confirm('Marquer comme No-show (client absent) ?')) return;
  const p = await extPosition(6000);
  const res = await extApi('noshow', { lat: p.lat, lng: p.lng });
  const err = document.getElementById('ext-err');
  if (!res.ok) { if (err) err.textContent = res.error || 'Erreur'; return; }
  _extCourse = res.course;
  stopExtGpsTracking();
  extRenderSuivi();
};

window.extNote = async function() {
  const el = document.getElementById('ext-note');
  const texte = el ? el.value.trim() : '';
  if (texte.length < 2) return;
  const res = await extApi('note', { texte });
  if (!res.ok) { alert(res.error || 'Erreur'); return; }
  _extCourse = res.course;
  extRenderSuivi();
  const b = document.getElementById('ext-note'); if (b) { b.placeholder = '✓ Message envoyé au dispatch'; }
};

window.extAtterrissage = async function(recup, heure) {
  if (recup && heure === '') { alert('Saisissez l\'heure d\'atterrissage'); return; }
  const res = await extApi('atterrissage', { recup: !!recup, heure: heure || '' });
  if (!res.ok) { alert(res.error || 'Erreur'); return; }
  _extCourse = res.course;
  if (heure) extRenderSuivi();
};

// ── SUIVI GPS CONTINU (chauffeur externe) ───────────────────────────────────
// Position envoyée au dispatch (toutes les 20 s, ou dès qu'il bouge) dès que le
// chauffeur est identifié et tant que la page est ouverte, pour qu'il apparaisse
// sur la carte du dispatch comme un chauffeur de l'application.
let _extGpsTimer = null, _extGpsWatch = null, _extGpsDernier = 0;
function extGpsEtat(s, at) {
  const avant = window._extGpsEtat;
  window._extGpsEtat = s; if (at) window._extGpsAt = at;
  if (avant !== s || s === 'ok') extMajBandeauGps();
}
function extEnvoyerPos(pos, force) {
  const now = Date.now();
  if (!force && now - _extGpsDernier < 15000) return;
  _extGpsDernier = now;
  extApi('position', { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy })
    .then(function(r){ if (r && r.ok) extGpsEtat('ok', new Date().toISOString()); }).catch(function(){});
}
function extErreurGps(e) {
  if (e && e.code === 1) extGpsEtat('refus');
  else if (window._extGpsEtat !== 'ok') extGpsEtat('indispo');
}
function startExtGpsTracking() {
  if(_extGpsTimer) return; // déjà lancé
  if(!navigator.geolocation) { extGpsEtat('indispo'); return; }
  const envoyer = (force) => {
    navigator.geolocation.getCurrentPosition(
      pos => extEnvoyerPos(pos, force),
      extErreurGps, { timeout:10000, enableHighAccuracy:true, maximumAge:10000 }
    );
  };
  envoyer(true); // tout de suite (déclenche la demande d'autorisation)
  try { _extGpsWatch = navigator.geolocation.watchPosition(pos => extEnvoyerPos(pos, false), extErreurGps, { enableHighAccuracy:true, maximumAge:10000 }); } catch(e) {}
  _extGpsTimer = setInterval(() => envoyer(false), 20000); // filet : toutes les 20 s
  // Retour sur la page (écran rallumé, appli rouverte) → position tout de suite
  if (!window._extGpsVis) {
    window._extGpsVis = true;
    document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible' && _extGpsTimer) envoyer(true); });
  }
}
window.extGpsRelancer = function() { stopExtGpsTracking(); window._extGpsEtat = 'attente'; extMajBandeauGps(); startExtGpsTracking(); };
function stopExtGpsTracking() {
  if(_extGpsTimer) { clearInterval(_extGpsTimer); _extGpsTimer = null; }
  if(_extGpsWatch != null) { try{ navigator.geolocation.clearWatch(_extGpsWatch); }catch(e){} _extGpsWatch = null; }
}

// Filtrer les connexions visibles selon l'URL (#dispatch, #client, #admin, défaut=chauffeur)
function applyLoginMode() {
  // Lire le hash complet — supporte #client, #client-particulier, #client-partner
  const hash = (location.hash||'').replace('#','').toLowerCase();

  // Route spéciale "chauffeur externe" : #c/{token} — un lien confié à un
  // chauffeur non enregistré pour suivre UNE course. On court-circuite tout le
  // reste (pas de login, pas d'onglets) et on affiche sa page dédiée.
  const rawHash = (location.hash||'').replace('#','');
  if(rawHash.startsWith('c/')) {
    const token = rawHash.slice(2);
    if(token && token.length >= 10) { openExternalCoursePage(token); return; }
  }
  const type = hash.includes('particulier') ? 'particulier' : (hash.includes('partner')||hash.includes('parten')) ? 'partner' : '';

  const tabs = document.getElementById('login-tabs');
  const ltAdmin = document.getElementById('lt-admin');
  const ltDispatch = document.getElementById('lt-dispatch');
  const ltChauffeur = document.getElementById('lt-chauffeur');
  const ltClient = document.getElementById('lt-client');
  if(!tabs) return;

  // Reset
  [ltAdmin, ltDispatch, ltChauffeur, ltClient].forEach(t=>{if(t)t.style.display='';});

  // Adresse web de Black Limousine : deux entrées seulement — « Espace client » (par défaut) et « Chauffeur / Gérant ».
  if (typeof estMarqueBLWeb === 'function' && estMarqueBLWeb()) {
    if (ltAdmin) ltAdmin.style.display = 'none';
    if (ltDispatch) ltDispatch.style.display = 'none';
    if (ltClient) ltClient.textContent = 'Espace client';
    if (ltChauffeur) ltChauffeur.textContent = 'Chauffeur / Gérant';
    tabs.style.display = 'flex';
    if (hash === 'chauffeur' || hash === 'gerant' || hash === 'equipe') { switchTab('chauffeur'); }
    else {
      switchTab('client');
      window._clientType = 'bl';   // c44 : connexion par défaut, « Créer un compte » possible
      setTimeout(()=>{ if(window.clShowTab) clShowTab('login'); }, 150);
    }
    return;
  }

  if(hash === 'admin') {
    tabs.style.display = 'flex';
    switchTab('admin');
  } else if(hash === 'dispatch') {
    tabs.style.display = 'none';
    switchTab('dispatch');
  } else if(hash === 'client' || hash === 'client-particulier' || hash === 'client-partner'
            || hash === 'partner' || hash === 'partener' || hash === 'partenaire'
            || hash === 'particulier') {
    tabs.style.display = 'none';
    switchTab('client');
    window._clientType = type || 'partner';
    if(type === 'particulier') {
      setTimeout(()=>{ if(window.clShowTab) clShowTab('signup'); }, 150);
    } else {
      setTimeout(()=>{ if(window.clShowTab) clShowTab('login'); }, 150);
    }
  } else {
    // Par défaut → Chauffeur
    tabs.style.display = 'none';
    switchTab('chauffeur');
  }
}
window.addEventListener('hashchange', applyLoginMode);
try { marqueAppliquer(); } catch(e){}
applyLoginMode();
try { gcAccueil(); } catch(e){}
window.switchTab=switchTab;

function openMo(n){document.getElementById('mo-'+n).classList.add('on');}
function closeMo(n){document.getElementById('mo-'+n).classList.remove('on');try{pacCacher();}catch(e){}}
window.openMo=openMo;window.closeMo=closeMo;
// Fenêtre « Nouvelle réservation » du client (16/12/2026, demande de Mustafa) : un appui à côté ne la
// ferme plus (la saisie était perdue) ; elle ne se ferme qu'avec la croix ou à la fin de la réservation.
document.querySelectorAll('.mo').forEach(m=>m.addEventListener('click',function(e){if(e.target===this&&this.id!=='mo-client-booking'&&this.id!=='mo-course')this.classList.remove('on');}));

function showToast(msg,type){
  const t=document.getElementById('toast'),tm=document.getElementById('toast-msg');
  tm.textContent=msg;t.className='toast'+(type==='err'||type===true?' err':type==='info'?' info':type==='warn'?' warn':'');
  t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3500);
}
window.showToast=showToast;

let confCb=null;
function showConfirm(title,msg,cb){
  document.getElementById('conf-t').textContent=title;
  document.getElementById('conf-m').textContent=msg||'Cette action est irréversible.';
  confCb=cb;
  const ov=document.getElementById('conf-ov');
  ov.style.display='flex';
  ov.style.position='fixed';
  ov.style.inset='0';
  ov.style.zIndex='9999';
  ov.style.background='rgba(0,0,0,0.65)';
  ov.style.alignItems='center';
  ov.style.justifyContent='center';
}
function closeConf(){
  document.getElementById('conf-ov').style.display='none';
}
function doConfirm(){
  const cb=confCb;
  confCb=null;
  closeConf();
  if(cb)cb();
}
window.showConfirm=showConfirm;window.closeConf=closeConf;window.doConfirm=doConfirm;

function toggleMob(){document.getElementById('sidebar').classList.toggle('on');document.getElementById('mob-ov').classList.toggle('on');}
// Swipe gestures comme Google Agenda
let touchStartX = 0;
document.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive:true});
document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const sb = document.getElementById('sidebar');
  if(!sb) return;
  // Swipe droite depuis le bord gauche → ouvrir
  if(dx > 70 && touchStartX < 40 && !sb.classList.contains('on')) toggleMob();
  // Swipe gauche → fermer
  if(dx < -70 && sb.classList.contains('on')) closeMob();
}, {passive:true});
function closeMob(){document.getElementById('sidebar').classList.remove('on');document.getElementById('mob-ov').classList.remove('on');}
window.toggleMob=toggleMob;window.closeMob=closeMob;
// Menu sur téléphone : TOUTE entrée du menu le referme (16/12/2026, c18). Avant, seules les entrées qui changent
// de page le refermaient ; « Mes cartes », « Mon profil », « Agents sécurité » (client), « Mes documents »,
// « Contrôle documents », « Mes frais » (chauffeur, gérant) et « Sécurité & RGPD » (admin) ouvrent une fenêtre
// et laissaient le menu ouvert par-dessus.
try {
  document.getElementById('sidebar').addEventListener('click', function (e) {
    try { if (e.target && e.target.closest && e.target.closest('.ni')) closeMob(); } catch (x) {}
  });
} catch (e) {}

// ── PWA SERVICE WORKER + MANIFEST DYNAMIQUE ──
(function() {
  // Changer le manifest selon le rôle (URL hash)
  function setManifest() {
    // App Black Limousine : son propre manifeste, son icône et son nom.
    if (typeof estMarqueBL === 'function' && estMarqueBL()) {
      const mEl = document.getElementById('pwa-manifest'); if (mEl) mEl.href = 'manifest-bl.json';
      const iEl = document.querySelector('link[rel="icon"][sizes="192x192"]'); if (iEl) iEl.href = 'icons/bl-192.png';
      document.title = (typeof estMarqueBLDispatch === 'function' && estMarqueBLDispatch()) ? 'Black Limousine — Dispatch' : ((typeof estMarqueBLWeb === 'function' && estMarqueBLWeb()) ? 'Black Limousine' : 'Black Limousine — Chauffeur privé');
      return;
    }
    const hash = (location.hash || '').replace('#', '').toLowerCase();
    const params = new URLSearchParams(location.search);
    let manifest = '/manifest-chauffeur.json';
    let icon = '/icons/chauffeur-192.png';
    let title = 'MOBILEA Driver';
    if (hash === 'admin') {
      manifest = '/manifest-admin.json'; icon = '/icons/admin-192.png'; title = 'MOBILEA Admin';
    } else if (hash === 'dispatch') {
      manifest = '/manifest-dispatch.json'; icon = '/icons/dispatch-192.png'; title = 'MOBILEA Dispatch';
    } else if (hash === 'client') {
      // Distinguer entreprise vs particulier selon le type de compte
      const isParticulier = window._clientType === 'particulier';
      manifest = isParticulier ? '/manifest-particulier.json' : '/manifest-client.json';
      icon = isParticulier ? '/icons/particulier-192.png' : '/icons/client-192.png';
      title = isParticulier ? 'MOBILEA' : 'MOBILEA Partner';
    }
    const el = document.getElementById('pwa-manifest');
    if (el) el.href = manifest;
    const iconEl = document.querySelector('link[rel="icon"][sizes="192x192"]');
    if (iconEl) iconEl.href = icon;
    document.title = title + ' — VTC Premium';
  }
  setManifest();
  window.addEventListener('hashchange', setManifest);

  // Enregistrement Service Worker
  // Dans l'app native (Capacitor), NE PAS enregistrer le service worker :
  // il cause des rechargements en boucle / écran blanc. SW réservé au web.
  const _estDansAppNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if ('serviceWorker' in navigator) {
    // Recharge automatique quand une nouvelle version prend le contrôle.
    // IMPORTANT : dans l'app native, on NE recharge PAS automatiquement — ça
    // provoquait une boucle de rechargement / écran blanc. Le service worker
    // reste actif (nécessaire aux notifications push OneSignal), seul le reload
    // auto est désactivé dans l'app.
    let _reloadingForSW = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if(_estDansAppNative) return;   // pas de reload auto dans l'app
      if(window._mdpActif) return;    // page « mot de passe » ouverte : ne pas la couper
      if(_reloadingForSW) return;
      _reloadingForSW = true;
      rechargerSansCouperSaisie();   // c46 : pas pendant une saisie
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' })
        .then(reg => {
          console.log('[MOBILEA] SW enregistré v3.1', reg.scope);
          // Vérifier périodiquement s'il y a une nouvelle version (toutes les 60s)
          setInterval(() => { try { const _u = reg.update(); if(_u && _u.catch) _u.catch(function(){}); } catch(e){} }, 60000);
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Une nouvelle version est prête → l'activer tout de suite.
                console.log('[MOBILEA] Nouvelle version disponible — activation');
                try { newWorker.postMessage({ type: 'SKIP_WAITING' }); } catch(e){}
              }
            });
          });
        })
        .catch(e => console.log('[MOBILEA] SW error:', e));
    });
  }
})();


// ── ACCESSIBILITÉ CLAVIER ──
// Les éléments cliquables qui ne sont pas de vrais boutons (div/span avec
// onclick) deviennent atteignables au clavier (Tab) et activables avec
// Entrée / Espace. On écarte les fonds de fenêtre (« clic à côté pour
// fermer »), les lignes de tableau et les blocs qui contiennent déjà des
// boutons ou des liens.
(function(){
  var SEL = '[onclick]:not(button):not(a):not(input):not(select):not(textarea):not(label):not(option):not(tr):not(td):not(th):not([tabindex])';
  function eligible(el){
    var oc = el.getAttribute('onclick') || '';
    if(/event\.target\s*===?\s*this/.test(oc)) return false;
    if(el.querySelector('button,a[href],input,select,textarea,[onclick]')) return false;
    return true;
  }
  function equiper(el){
    if(!eligible(el)) return;
    el.setAttribute('tabindex', '0');
    if(!el.hasAttribute('role')) el.setAttribute('role', 'button');
  }
  function scanner(root){
    try {
      if(root.matches && root.matches(SEL)) equiper(root);
      var els = root.querySelectorAll ? root.querySelectorAll(SEL) : [];
      for(var i = 0; i < els.length; i++) equiper(els[i]);
    } catch(e) {}
  }
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if(!t || !t.getAttribute || t.getAttribute('role') !== 'button' || !t.hasAttribute('onclick')) return;
    if(/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    e.preventDefault();
    t.click();
  });
  function demarrer(){
    scanner(document.body);
    new MutationObserver(function(muts){
      for(var i = 0; i < muts.length; i++){
        var added = muts[i].addedNodes;
        for(var j = 0; j < added.length; j++) if(added[j].nodeType === 1) scanner(added[j]);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if(document.body) demarrer(); else document.addEventListener('DOMContentLoaded', demarrer);
})();

