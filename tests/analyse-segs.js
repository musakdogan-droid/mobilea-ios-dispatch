// Découpe app.js (LF) en segments aux bandeaux de commentaires de niveau haut et qualifie chaque segment.
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const file=process.argv[2],modsDir=process.argv[3];
const src=fs.readFileSync(file,'utf8'),L=src.split('\n');
const ast=acorn.parse(src,{ecmaVersion:'latest',locations:true});
const top=ast.body;
// lignes couvertes par une instruction de niveau haut
const inStmt=new Uint8Array(L.length+2);
top.forEach(n=>{for(let l=n.loc.start.line;l<=n.loc.end.line;l++)inStmt[l]=1});
const banner=l=>/^\/\/ ?(═{3,}|─{2,}|━{2,}|={4,}|-{4,}|▬{3,})/.test(l)||/^\/\* ?(═{3,}|─{2,}|={4,})/.test(l);
// débuts de segment : première ligne d'un groupe de commentaires de niveau haut contenant un bandeau
const starts=[1];
for(let i=1;i<=L.length;i++){ if(inStmt[i])continue; if(!banner(L[i-1]))continue;
  let a=i; while(a>1&&!inStmt[a-1]&&L[a-2].startsWith('//'))a--;
  if(starts[starts.length-1]!==a&&a>starts[starts.length-1])starts.push(a); }
// fusion : un groupe de commentaires contigu ne doit donner qu'un début
const S=[];for(const a of starts){ if(S.length){const p=S[S.length-1]; let onlyC=true; for(let l=p;l<a;l++){ if(inStmt[l]||(L[l-1].trim()!==''&&!L[l-1].startsWith('//'))){onlyC=false;break} } if(onlyC)continue; } S.push(a); }
const names=n=>{const o=[];if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')o.push(n.id.name);if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier')o.push(d.id.name);else walk.simple(d.id,{Identifier(i){o.push(i.name)}})});return o};
const winName=n=>{if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'){const l=n.expression.left;if(l.type==='MemberExpression'&&l.object.type==='Identifier'&&l.object.name==='window'&&!l.computed)return l.property.name}return null};
const BUILT=new Set(['window','Date','Math','Object','Array','JSON','Number','String','Set','Map','RegExp','Intl','Infinity','undefined','NaN','parseInt','parseFloat','Symbol','Promise','Boolean','isNaN','Error']);
// propriétaire de chaque nom de niveau haut
const defsAll=new Map(); // nom -> [lignes]
top.forEach(n=>{names(n).forEach(x=>{(defsAll.get(x)||defsAll.set(x,[]).get(x)).push(n.loc.start.line)});const w=winName(n);if(w)(defsAll.get('window.'+w)||defsAll.set('window.'+w,[]).get('window.'+w)).push(n.loc.start.line)});
// affectations simples de niveau haut  X = ...
const assignTop=new Map();top.forEach(n=>{if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'&&n.expression.left.type==='Identifier'){const x=n.expression.left.name;(assignTop.get(x)||assignTop.set(x,[]).get(x)).push(n.loc.start.line)}});
// toutes les références d'identifiants avec ligne et "dans une fonction ?"
const refs=[];walk.ancestor(ast,{Identifier(n,anc){const p=anc[anc.length-2];if(p&&((p.type==='MemberExpression'&&p.property===n&&!p.computed&&!(p.object.type==='Identifier'&&p.object.name==='window'))||(p.type==='Property'&&p.key===n&&!p.computed&&p.value!==n)||(p.type==='MethodDefinition'&&p.key===n)))return;refs.push([n.name,n.loc.start.line,anc.some(x=>/Function/.test(x.type))])}});
const refsByName=new Map();refs.forEach(r=>{(refsByName.get(r[0])||refsByName.set(r[0],[]).get(r[0])).push(r)});
const mods=modsDir?fs.readdirSync(modsDir).map(f=>[f,fs.readFileSync(modsDir+'/'+f,'utf8')]):[];
const notif=/sendPushNotification|showLocalNotification|playNewCourseAlert|OneSignal|mobileaLinkPush/g;
const out=[];
for(let k=0;k<S.length;k++){const a=S[k],z=(k+1<S.length?S[k+1]-1:L.length);
  const body=top.filter(n=>n.loc.start.line>=a&&n.loc.end.line<=z);
  const strad=top.some(n=>!(n.loc.end.line<a||n.loc.start.line>z)&&!(n.loc.start.line>=a&&n.loc.end.line<=z));
  let title='';for(let l=a;l<=Math.min(z,a+4);l++){const t=L[l-1].replace(/^\/\/\s?/,'').replace(/[═─━=▬\-]{3,}/g,'').trim();if(t&&L[l-1].startsWith('//')){title=t;break}}
  const defs=new Set(),wins=new Set();const actifs=[];const reads=new Set();
  body.forEach(n=>{names(n).forEach(x=>defs.add(x));const w=winName(n);if(w)wins.add(w);
    if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration'||n.type==='EmptyStatement')return;
    let pure=false;
    if(n.type==='VariableDeclaration')pure=true;
    else if(w){const r=n.expression.right;pure=/Function/.test(r.type)||r.type==='Identifier'||r.type==='Literal'||r.type==='ObjectExpression'||r.type==='ArrayExpression';}
    if(!pure)actifs.push('L'+n.loc.start.line+' '+src.slice(n.start,n.start+70).replace(/\s+/g,' '));
    // lectures au chargement (hors corps de fonction)
    walk.ancestor(n,{Identifier(i,anc){if(anc.some(x=>/Function/.test(x.type)))return;const p=anc[anc.length-2];if(p&&((p.type==='MemberExpression'&&p.property===i&&!p.computed)||(p.type==='Property'&&p.key===i&&!p.computed&&p.value!==i)||(p.type==='VariableDeclarator'&&p.id===i)))return;reads.add(i.name)},
      CallExpression(c,anc){if(anc.some(x=>/Function/.test(x.type)))return;reads.add('()'+(c.callee.type==='Identifier'?c.callee.name:(c.callee.type==='MemberExpression'&&c.callee.object.type==='Identifier'?c.callee.object.name+'.':'?')))}});
  });
  const all=new Set([...defs,...wins]);
  const lectExt=[...reads].filter(x=>{if(x.startsWith('()')){const c=x.slice(2);if(c.endsWith('.'))return !BUILT.has(c.slice(0,-1))&&!['document','localStorage','navigator','location','console'].includes(c.slice(0,-1))?true:['document','localStorage','navigator','location'].includes(c.slice(0,-1));return !BUILT.has(c)}return !(BUILT.has(x)||all.has(x))});
  const dup=[];all.forEach(x=>{(defsAll.get(x)||[]).concat(defsAll.get('window.'+x)||[]).concat(assignTop.get(x)||[]).forEach(l=>{if(l<a||l>z)dup.push(x+'@L'+l)})});
  let extLoad=[],extFn=0;const extLines=new Set();
  all.forEach(x=>{(refsByName.get(x)||[]).forEach(r=>{if(r[1]>=a&&r[1]<=z)return;if(r[2]){extFn++;extLines.add(r[1])}else extLoad.push(x+'@L'+r[1])})});
  const seg=L.slice(a-1,z).join('\n');
  const modLoad=[];// noms utilisés par un module (n'importe où) : signalé
  mods.forEach(([f,t])=>{const hit=[...all].filter(x=>new RegExp('(?<![\\w$.])'+x.replace(/\$/g,'\\$')+'(?![\\w$])').test(t));if(hit.length)modLoad.push(f.replace('.js','')+':'+hit.length)});
  out.push({a,z,n:z-a+1,title,defs:defs.size,wins:wins.size,strad,actifs,lectExt,dup:[...new Set(dup)],extLoad:[...new Set(extLoad)],extFn,extLignes:extLines.size,notif:(seg.match(notif)||[]).length,modLoad,
    ok:!strad&&!actifs.length&&!lectExt.length&&!dup.length&&!extLoad.length&&all.size>0});
}
fs.writeFileSync(process.argv[4]||'segments.json',JSON.stringify(out));
console.log('segments',out.length,'| extractibles (critères stricts)',out.filter(o=>o.ok).length,'| lignes extractibles',out.filter(o=>o.ok).reduce((s,o)=>s+o.n,0),'sur',L.length);
