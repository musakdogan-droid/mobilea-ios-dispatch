// ═══════════════════════════════════════════════════════════════════════════
//  DOUBLE AUTHENTIFICATION (c39, 20/12/2026)
//  Comptes admin, dispatch et gérant : mot de passe + code à 6 chiffres d'une
//  application d'authentification (Google Authenticator, Microsoft Authenticator…).
//
//  - C'est Firebase qui l'exige : un compte qui a activé la double authentification
//    ne peut PLUS ouvrir de session avec le seul mot de passe.
//  - Le SDK « compat » de la page ne connaît pas ce type de code (TOTP) : on fait les
//    2 appels à Firebase nous-mêmes (REST officiel Identity Toolkit v2) et on rend
//    le résultat au SDK, qui ouvre la session normalement.
//  - Activation : demandée à la connexion des comptes concernés, avec 7 jours pour le
//    faire ; ensuite l'accès est bloqué tant qu'elle n'est pas activée.
//  - Téléphone perdu : un administrateur la réinitialise (Paramètres).
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  var DELAI_JOURS = 7;
  var IT = 'https://identitytoolkit.googleapis.com/v2/';
  var ETIQUETTE = 'Application d\u2019authentification';

  function cle() { try { return (typeof firebaseConfig !== 'undefined' && firebaseConfig && firebaseConfig.apiKey) || ''; } catch (e) { return ''; } }
  function E2(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m, err) { try { showToast(m, !!err); } catch (e) {} }
  function marque() { try { return window.nomMarque ? window.nomMarque() : 'MOBILEA'; } catch (e) { return 'MOBILEA'; } }   // c71

  async function itPost(chemin, corps) {
    var r = await fetch(IT + chemin + '?key=' + encodeURIComponent(cle()), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
    var d = null; try { d = await r.json(); } catch (e) {}
    if (!r.ok) { var m = (d && d.error && d.error.message) || ('HTTP ' + r.status); var er = new Error(m); er.codeFirebase = m; throw er; }
    return d || {};
  }
  function messageErreur(m) {
    m = String(m || '');
    if (/INVALID_CODE|INVALID_VERIFICATION_CODE|MISSING_CODE/.test(m)) return 'Code incorrect. Vérifiez l\u2019heure de votre téléphone et réessayez.';
    if (/EXPIRED|SESSION/.test(m)) return 'Le délai est dépassé. Recommencez.';
    if (/CREDENTIAL_TOO_OLD|REQUIRES_RECENT_LOGIN|TOKEN_EXPIRED/.test(m)) return 'Pour votre sécurité, confirmez votre mot de passe.';
    if (/OPERATION_NOT_ALLOWED|TOTP/.test(m)) return 'La double authentification n\u2019est pas encore activée pour ' + marque() + '. Un administrateur doit l\u2019activer.';
    if (/TOO_MANY/.test(m)) return 'Trop d\u2019essais. Patientez quelques minutes.';
    return 'Erreur : ' + m;
  }

  // ── Fenêtre commune ─────────────────────────────────────────────────────
  function fenetre(id, html, bloquante) {
    var old = document.getElementById(id); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = id;
    ov.setAttribute('style', 'position:fixed;inset:0;z-index:100000;background:rgba(10,12,16,.72);display:flex;align-items:center;justify-content:center;padding:16px');
    ov.innerHTML = '<div style="background:#fff;color:#111;width:100%;max-width:420px;max-height:92vh;overflow:auto;border-radius:18px;padding:22px 20px;font-family:Inter,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35)">' + html + '</div>';
    if (!bloquante) ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    return ov;
  }
  var champCode = 'width:100%;box-sizing:border-box;font-size:26px;letter-spacing:8px;text-align:center;padding:12px;border:1.5px solid #cfd3db;border-radius:12px;margin:12px 0 6px;font-family:Inter,sans-serif';
  var btnP = 'width:100%;min-height:48px;border:none;border-radius:12px;background:#b8860b;color:#fff;font-weight:800;font-size:15px;cursor:pointer;margin-top:8px';
  var btnS = 'width:100%;min-height:44px;border:1px solid #d0d3d8;border-radius:12px;background:#f5f6f8;color:#111;font-weight:700;font-size:14px;cursor:pointer;margin-top:8px';

  // ── 1. CONNEXION : demander le code quand Firebase l'exige ───────────────
  function demanderCode(resolver) {
    return new Promise(function (resolve, reject) {
      var hint = (resolver.hints || []).find(function (h) { return h && h.factorId === 'totp'; });
      if (!hint) { var e0 = new Error('Ce compte utilise une double authentification non prise en charge ici.'); e0.code = 'auth/mfa-non-pris-en-charge'; reject(e0); return; }
      var ov = fenetre('mfa-code-ov',
        '<div style="font-size:19px;font-weight:800;margin-bottom:4px">🔐 Double authentification</div>'
        + '<div style="font-size:13.5px;color:#4b5563;line-height:1.5">Ouvrez votre application d\u2019authentification et saisissez le code à 6 chiffres de <b>' + marque() + '</b>.</div>'
        + '<input id="mfa-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="' + champCode + '">'
        + '<div id="mfa-err" style="min-height:18px;font-size:12.5px;color:#c0392b"></div>'
        + '<button type="button" id="mfa-ok" style="' + btnP + '">Valider</button>'
        + '<button type="button" id="mfa-annuler" style="' + btnS + '">Annuler</button>'
        + '<div style="font-size:11.5px;color:#6b7280;margin-top:12px;line-height:1.45">Téléphone perdu ou changé ? Demandez à un administrateur ' + marque() + ' de réinitialiser votre double authentification.</div>', true);
      var inp = ov.querySelector('#mfa-code'), err = ov.querySelector('#mfa-err'), ok = ov.querySelector('#mfa-ok');
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
      var envoyer = async function () {
        var code = String(inp.value || '').replace(/\D/g, '');
        if (code.length !== 6) { err.textContent = 'Le code fait 6 chiffres.'; return; }
        ok.disabled = true; ok.style.opacity = '.6'; err.textContent = '';
        try {
          var cred = await resolver.resolveSignIn({
            factorId: 'totp',
            _process: function (auth, session) {
              return itPost('accounts/mfaSignIn:finalize', { mfaPendingCredential: session.credential, mfaEnrollmentId: hint.uid, totpVerificationInfo: { verificationCode: code } });
            }
          });
          ov.remove(); resolve(cred);
        } catch (e) {
          ok.disabled = false; ok.style.opacity = '1';
          err.textContent = messageErreur(e && (e.codeFirebase || e.message));
          if (/EXPIRED|SESSION|INVALID_MFA_PENDING/.test(String(e && (e.codeFirebase || e.message)))) { setTimeout(function () { ov.remove(); var x = new Error('Délai dépassé : reconnectez-vous.'); x.code = 'auth/mfa-expire'; reject(x); }, 1500); }
        }
      };
      ok.onclick = envoyer;
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') envoyer(); });
      inp.addEventListener('input', function () { var v = inp.value.replace(/\D/g, ''); if (v !== inp.value) inp.value = v; if (v.length === 6) envoyer(); });
      ov.querySelector('#mfa-annuler').onclick = function () { ov.remove(); var x = new Error('Connexion annulée : code de double authentification non saisi.'); x.code = 'auth/mfa-annule'; reject(x); };
    });
  }
  window.mfaDemanderCode = demanderCode;

  function brancher() {
    var a = window.fbAuth;
    if (!a || a._mfaBranche) return !!a;
    var orig = a.signInWithEmailAndPassword.bind(a);
    a.signInWithEmailAndPassword = async function (email, pass) {
      try { return await orig(email, pass); }
      catch (err) {
        if (err && err.code === 'auth/multi-factor-auth-required' && err.resolver) return await demanderCode(err.resolver);
        throw err;
      }
    };
    a._mfaBranche = true;
    return true;
  }
  (function attendre(n) { if (!brancher() && n < 150) setTimeout(function () { attendre(n + 1); }, 200); })(0);

  // ── 2. ACTIVATION (comptes admin, dispatch, gérant) ──────────────────────
  function compteConcerne() {
    try {
      if (!window.SESSION && typeof SESSION === 'undefined') return false;
      var s = (typeof SESSION !== 'undefined') ? SESSION : window.SESSION;
      if (!s) return false;
      return s.role === 'admin' || s.role === 'dispatch' || (s.role === 'chauffeur' && s.gerant === true);
    } catch (e) { return false; }
  }
  function estAdmin() { try { return typeof SESSION !== 'undefined' && SESSION && SESSION.role === 'admin'; } catch (e) { return false; } }
  // Facteurs TOTP du compte, lus directement chez Firebase (la liste du SDK peut rester ancienne après une réinitialisation).
  async function facteurs(user) {
    try {
      var r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(cle()), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: await user.getIdToken() }) });
      var d = await r.json();
      if (r.ok && d && d.users && d.users[0]) return (d.users[0].mfaInfo || []).filter(function (m) { return m && m.totpInfo; }).map(function (m) { return { factorId: 'totp', uid: m.mfaEnrollmentId, displayName: m.displayName || '' }; });
    } catch (e) {}
    try { await user.reload(); } catch (e) {}
    try { return ((user.multiFactor && user.multiFactor.enrolledFactors) || []).filter(function (f) { return f && f.factorId === 'totp'; }); } catch (e) { return []; }
  }
  window.mfaFacteurs = facteurs;

  async function demarrerInscription(user) {
    var idt = await user.getIdToken();
    try { return await itPost('accounts/mfaEnrollment:start', { idToken: idt, totpEnrollmentInfo: {} }); }
    catch (e) {
      // TOTP pas encore activé sur le projet : un admin l'active d'un coup (service sécurisé), puis on réessaie.
      if (/OPERATION_NOT_ALLOWED|TOTP|NOT_ENABLED|UNSUPPORTED/i.test(String(e.codeFirebase || e.message)) && estAdmin()) {
        var r = await serviceComptes({ action: 'mfa_totp_on' });
        if (r && r.totpOn) return await itPost('accounts/mfaEnrollment:start', { idToken: await user.getIdToken(), totpEnrollmentInfo: {} });
      }
      throw e;
    }
  }
  async function serviceComptes(corps) {
    try {
      var idt = await window.fbAuth.currentUser.getIdToken();
      var r = await fetch(CHAUFFEUR_AUTH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ idToken: idt }, corps)) });
      var d = null; try { d = await r.json(); } catch (e) {}
      return d || { error: 'HTTP ' + r.status };
    } catch (e) { return { error: String(e && e.message || e) }; }
  }
  window.mfaServiceComptes = serviceComptes;

  function chargerQR() {
    return new Promise(function (res) {
      if (window.QRCode) return res(true);
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
      s.onload = function () { res(!!window.QRCode); }; s.onerror = function () { res(false); };
      document.head.appendChild(s);
      setTimeout(function () { res(!!window.QRCode); }, 6000);
    });
  }
  function grouper(k) { return String(k || '').replace(/(.{4})/g, '$1 ').trim(); }

  // Fenêtre d'activation. obligatoire = plus de bouton « Plus tard ».
  async function ouvrirActivation(obligatoire, restant) {
    var user = window.fbAuth && window.fbAuth.currentUser; if (!user) return;
    var ov = fenetre('mfa-act-ov', '<div style="font-size:15px">Préparation…</div>', true);
    var boite = ov.firstChild;
    var sess;
    try { sess = await demarrerInscription(user); }
    catch (e) {
      var m = String(e && (e.codeFirebase || e.message));
      if (/CREDENTIAL_TOO_OLD|REQUIRES_RECENT_LOGIN/.test(m)) { boite.innerHTML = htmlMotDePasse(); brancherMotDePasse(ov, obligatoire, restant); return; }
      boite.innerHTML = '<div style="font-size:18px;font-weight:800;margin-bottom:8px">🔐 Double authentification</div><div style="font-size:13.5px;color:#c0392b;line-height:1.5">' + E2(messageErreur(m)) + '</div>'
        + (obligatoire ? '<button type="button" id="mfa-dec" style="' + btnS + '">Se déconnecter</button>' : '<button type="button" id="mfa-fermer" style="' + btnS + '">Fermer</button>');
      var f = boite.querySelector('#mfa-fermer'); if (f) f.onclick = function () { ov.remove(); };
      var d = boite.querySelector('#mfa-dec'); if (d) d.onclick = function () { try { doLogout(); } catch (e2) {} ov.remove(); };
      return;
    }
    var info = sess.totpSessionInfo || {};
    var secret = info.sharedSecretKey || '';
    var email = user.email || 'compte';
    var uri = 'otpauth://totp/' + encodeURIComponent(marque()) + ':' + encodeURIComponent(email) + '?secret=' + secret + '&issuer=' + encodeURIComponent(marque()) + '&algorithm=SHA1&digits=' + (info.verificationCodeLength || 6) + '&period=' + (info.periodSec || 30);
    boite.innerHTML =
      '<div style="font-size:19px;font-weight:800;margin-bottom:4px">🔐 Activer la double authentification</div>'
      + '<div style="font-size:13px;color:#4b5563;line-height:1.5;margin-bottom:10px">Protège votre compte ' + marque() + ' même si votre mot de passe est volé.'
      + (obligatoire ? ' <b>Obligatoire pour continuer.</b>' : (restant != null ? ' À faire dans les <b>' + restant + ' jour' + (restant > 1 ? 's' : '') + '</b>.' : '')) + '</div>'
      + '<div style="font-size:13px;line-height:1.55"><b>1.</b> Installez <b>Google Authenticator</b> (ou Microsoft Authenticator) sur votre téléphone.<br>'
      + '<b>2.</b> Dans l\u2019application, ajoutez un compte en scannant ce code :</div>'
      + '<div id="mfa-qr" style="display:flex;justify-content:center;margin:12px 0;min-height:40px"></div>'
      + '<div style="font-size:12px;color:#4b5563;text-align:center">Sur ce téléphone : <a href="' + E2(uri) + '" style="color:#b8860b;font-weight:700">ouvrir dans l\u2019application</a><br>ou saisissez la clé : <span style="font-family:monospace;font-size:13px;color:#111;user-select:all">' + E2(grouper(secret)) + '</span></div>'
      + '<div style="font-size:13px;line-height:1.55;margin-top:12px"><b>3.</b> Saisissez le code à 6 chiffres affiché :</div>'
      + '<input id="mfa-ins-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="' + champCode + '">'
      + '<div id="mfa-ins-err" style="min-height:18px;font-size:12.5px;color:#c0392b"></div>'
      + '<button type="button" id="mfa-ins-ok" style="' + btnP + '">Activer</button>'
      + (obligatoire ? '<button type="button" id="mfa-dec" style="' + btnS + '">Se déconnecter</button>' : '<button type="button" id="mfa-plus-tard" style="' + btnS + '">Plus tard</button>');
    chargerQR().then(function (ok) {
      var z = boite.querySelector('#mfa-qr'); if (!z) return;
      if (ok) { try { new QRCode(z, { text: uri, width: 180, height: 180, correctLevel: QRCode.CorrectLevel.M }); } catch (e) { z.textContent = ''; } }
      else z.innerHTML = '<span style="font-size:12px;color:#6b7280">(QR code indisponible : utilisez la clé ci-dessous)</span>';
    });
    var inp = boite.querySelector('#mfa-ins-code'), err = boite.querySelector('#mfa-ins-err'), ok = boite.querySelector('#mfa-ins-ok');
    var valider = async function () {
      var code = String(inp.value || '').replace(/\D/g, '');
      if (code.length !== 6) { err.textContent = 'Le code fait 6 chiffres.'; return; }
      ok.disabled = true; ok.style.opacity = '.6'; err.textContent = '';
      try {
        await user.multiFactor.enroll({
          factorId: 'totp',
          _process: function (auth, session, nom) {
            return itPost('accounts/mfaEnrollment:finalize', { idToken: session.credential, displayName: nom || ETIQUETTE, totpVerificationInfo: { sessionInfo: info.sessionInfo, verificationCode: code } });
          }
        }, ETIQUETTE);
        ov.remove();
        try { localStorage.removeItem('mobilea_mfa_rappel_' + user.uid); } catch (e) {}
        window._mfaOkUid = user.uid;
        toast('✅ Double authentification activée. Elle vous sera demandée à chaque nouvelle connexion.');
        try { mfaParametres(); } catch (e) {}
      } catch (e) {
        ok.disabled = false; ok.style.opacity = '1';
        err.textContent = messageErreur(e && (e.codeFirebase || e.message));
      }
    };
    ok.onclick = valider;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') valider(); });
    inp.addEventListener('input', function () { var v = inp.value.replace(/\D/g, ''); if (v !== inp.value) inp.value = v; });
    var pt = boite.querySelector('#mfa-plus-tard'); if (pt) pt.onclick = function () { ov.remove(); };
    var dc = boite.querySelector('#mfa-dec'); if (dc) dc.onclick = function () { ov.remove(); try { doLogout(); } catch (e) {} };
  }
  window.mfaActiver = function () { return ouvrirActivation(false, null); };

  function htmlMotDePasse() {
    return '<div style="font-size:18px;font-weight:800;margin-bottom:6px">🔐 Confirmez votre mot de passe</div>'
      + '<div style="font-size:13px;color:#4b5563;line-height:1.5">Pour activer la double authentification, Firebase demande de confirmer votre mot de passe.</div>'
      + '<input id="mfa-mdp" type="password" autocomplete="current-password" placeholder="Mot de passe" style="width:100%;box-sizing:border-box;font-size:15px;padding:12px;border:1.5px solid #cfd3db;border-radius:12px;margin:12px 0 6px">'
      + '<div id="mfa-mdp-err" style="min-height:18px;font-size:12.5px;color:#c0392b"></div>'
      + '<button type="button" id="mfa-mdp-ok" style="' + btnP + '">Continuer</button>'
      + '<button type="button" id="mfa-mdp-annuler" style="' + btnS + '">Annuler</button>';
  }
  function brancherMotDePasse(ov, obligatoire, restant) {
    var b = ov.firstChild, inp = b.querySelector('#mfa-mdp'), err = b.querySelector('#mfa-mdp-err'), ok = b.querySelector('#mfa-mdp-ok');
    var go = async function () {
      var u = window.fbAuth.currentUser; if (!u || !inp.value) return;
      ok.disabled = true; ok.style.opacity = '.6';
      try {
        await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, inp.value));
        ov.remove(); ouvrirActivation(obligatoire, restant);
      } catch (e) { ok.disabled = false; ok.style.opacity = '1'; err.textContent = (e && e.code === 'auth/multi-factor-auth-required') ? 'Double authentification déjà active sur ce compte.' : 'Mot de passe incorrect.'; }
    };
    ok.onclick = go; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    b.querySelector('#mfa-mdp-annuler').onclick = function () { ov.remove(); if (obligatoire) { try { doLogout(); } catch (e) {} } };
  }

  // Vérification après connexion (une fois par compte et par ouverture de l'app)
  async function verifier() {
    try {
      var u = window.fbAuth && window.fbAuth.currentUser;
      if (!u || !compteConcerne() || u.isAnonymous) return;
      if (window._mfaVerifUid === u.uid) return;
      window._mfaVerifUid = u.uid;
      var f = await facteurs(u);
      if (f.length) { window._mfaOkUid = u.uid; return; }
      var k = 'mobilea_mfa_rappel_' + u.uid, debut = 0;
      try { debut = parseInt(localStorage.getItem(k) || '0', 10) || 0; if (!debut) { debut = Date.now(); localStorage.setItem(k, String(debut)); } } catch (e) { debut = Date.now(); }
      var restant = Math.ceil((debut + DELAI_JOURS * 86400000 - Date.now()) / 86400000);
      ouvrirActivation(restant <= 0, restant > 0 ? restant : null);
    } catch (e) {}
  }
  setInterval(verifier, 3000);

  // ── 3. PARAMÈTRES : état + (admin) équipe et réinitialisation ─────────────
  async function mfaParametres() {
    try {
      var page = document.getElementById('page-parametres'); if (!page || !compteConcerne()) return;
      var u = window.fbAuth && window.fbAuth.currentUser; if (!u) return;
      var zone = document.getElementById('mfa-param');
      if (!zone) {
        zone = document.createElement('div'); zone.id = 'mfa-param';
        zone.setAttribute('style', 'padding:14px;background:var(--card2);border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:18px');
        var hote = page.querySelector('.sec > div[style*="padding"]') || page.querySelector('.sec') || page;
        var ref = hote.children[1] || null; hote.insertBefore(zone, ref);
      }
      var f = await facteurs(u);
      var h = '<div style="font-family:Inter,sans-serif;font-size:14px;font-weight:700;margin-bottom:6px">🔐 Double authentification</div>'
        + (f.length ? '<div style="font-size:12.5px;color:var(--green)">✅ Activée sur votre compte (' + E2(f[0].displayName || ETIQUETTE) + ').</div>'
                    : '<div style="font-size:12.5px;color:var(--orange);margin-bottom:8px">Pas encore activée sur votre compte.</div><button class="btn btn-p btn-sm" onclick="mfaActiver()"><i class="fas fa-shield-alt"></i> Activer maintenant</button>');
      if (estAdmin()) h += '<div id="mfa-equipe" style="margin-top:12px;font-size:12.5px;color:var(--muted2)">Chargement de l\u2019équipe…</div>';
      zone.innerHTML = h;
      if (estAdmin()) mfaEquipe();
    } catch (e) {}
  }
  window.mfaParametres = mfaParametres;

  async function mfaEquipe() {
    var z = document.getElementById('mfa-equipe'); if (!z) return;
    var liste = [];
    try { (D.dispatch_accounts || []).forEach(function (a) { if (a && a.uid && !a.blocked) liste.push({ uid: a.uid, nom: a.name || a.nom || a.email || 'Compte', role: a.role === 'admin' ? 'Admin' : 'Dispatch' }); }); } catch (e) {}
    try { (D.chauffeurs || []).forEach(function (c) { if (c && c.gerant === true && c.uid && !c.archived) liste.push({ uid: c.uid, nom: ((c.prenom || '') + ' ' + (c.nom || '')).trim() || 'Gérant', role: 'Gérant' }); }); } catch (e) {}
    var vus = {}; liste = liste.filter(function (x) { if (vus[x.uid]) return false; vus[x.uid] = 1; return true; });
    if (!liste.length) { z.textContent = 'Aucun compte d\u2019équipe trouvé.'; return; }
    var r = await serviceComptes({ action: 'mfa_etats', uids: liste.map(function (x) { return x.uid; }) });
    if (!r || !r.etats) { z.textContent = 'État de l\u2019équipe indisponible (' + E2((r && r.error) || 'service') + ').'; return; }
    var actifs = liste.filter(function (x) { return r.etats[x.uid] > 0; }).length;
    var h = '<div style="font-weight:700;color:var(--white);margin-bottom:6px">Équipe : ' + actifs + ' / ' + liste.length + ' comptes protégés</div>';
    liste.forEach(function (x) {
      var on = r.etats[x.uid] > 0;
      h += '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--border)"><span style="flex:1;min-width:0">' + E2(x.nom) + ' <span style="color:var(--muted)">· ' + x.role + '</span></span>'
        + (on ? '<span style="color:var(--green);font-weight:700">✅</span><button class="btn btn-s btn-sm" onclick="mfaReinitialiser(\'' + x.uid.replace(/[^A-Za-z0-9_-]/g, '') + '\')" title="Téléphone perdu ou changé">Réinitialiser</button>'
              : '<span style="color:var(--orange);font-weight:700">à activer</span>') + '</div>';
    });
    z.innerHTML = h;
  }
  window.mfaReinitialiser = async function (uid) {
    if (!estAdmin()) return;
    if (!confirm('Réinitialiser la double authentification de ce compte ?\nÀ sa prochaine connexion, il devra la réactiver avec son téléphone.')) return;
    var r = await serviceComptes({ action: 'mfa_reset', uid: uid });
    if (r && r.reset) { toast('✅ Double authentification réinitialisée'); mfaEquipe(); }
    else toast('Réinitialisation impossible : ' + ((r && (r.detail || r.error)) || 'erreur'), true);
  };

  // Afficher la section quand la page Paramètres s'ouvre
  setInterval(function () {
    try {
      var p = document.getElementById('page-parametres');
      if (p && p.offsetParent !== null && !document.getElementById('mfa-param')) mfaParametres();
    } catch (e) {}
  }, 1500);
})();
