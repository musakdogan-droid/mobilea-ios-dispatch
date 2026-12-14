(function(){ window.__fbData = window.__fbData || function(){ return null; };
  var user = { uid: (JSON.parse(localStorage.getItem("simplycab_session")||"{}").uid||"U"), email:"x@x.fr", getIdToken: function(){ return Promise.resolve("TOK"); } };
  var cbs = [];
  function mkUser(){ return { uid:'UCLI1', email:'client@test.fr', getIdToken: function(){ return Promise.resolve('TOK'); } }; }
  var auth = {
    get currentUser(){ return user; },
    onAuthStateChanged: function(cb){ cbs.push(cb); setTimeout(function(){ cb(user); }, 10); return function(){}; },
    signInWithEmailAndPassword: function(e,p){ user = mkUser(); cbs.forEach(function(cb){ try{cb(user);}catch(x){} }); return Promise.resolve({user:user}); },
    signOut: function(){ user = null; cbs.forEach(function(cb){ try{cb(null);}catch(x){} }); return Promise.resolve(); },
    setPersistence: function(){ return Promise.resolve(); }, languageCode:'fr',
    sendPasswordResetEmail: function(){ return Promise.resolve(); }
  };
  function snap(v){ return { val: function(){ return v; }, exists: function(){ return v!=null; } }; }
  function ref(path){
    var q = { _path:path, _ob:null, _eq:null,
      orderByChild: function(k){ q._ob=k; return q; }, equalTo: function(v){ q._eq=v; return q; }, limitToLast: function(){ return q; },
      on: function(ev, cb, err){ setTimeout(function(){ cb(snap(window.__fbData(path, q._ob, q._eq))); }, 20); return cb; },
      once: function(){ return Promise.resolve(snap(window.__fbData(path, q._ob, q._eq))); },
      off: function(){}, child: function(c){ return ref(path+'/'+c); },
      set: function(){ return Promise.resolve(); }, update: function(){ return Promise.resolve(); }, push: function(){ return Promise.resolve({key:'k'}); },
      onDisconnect: function(){ return { set: function(){}, remove: function(){}, update: function(){} }; }
    };
    return q;
  }
  var db = { ref: ref, goOnline: function(){}, goOffline: function(){} };
  window.firebase = {
    initializeApp: function(){ return {}; }, apps: [],
    auth: Object.assign(function(){ return auth; }, { Auth: { Persistence: { LOCAL:'local', SESSION:'session' } } }),
    database: Object.assign(function(){ return db; }, { ServerValue: { TIMESTAMP: 0 } })
  };
})();
