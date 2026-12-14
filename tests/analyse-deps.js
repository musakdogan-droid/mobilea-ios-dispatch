// Graphe des dépendances entre app.js (socle) et les modules : qui utilise les noms de qui.
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const d=process.argv[2];const idx=fs.readFileSync(d+'/index.html','utf8');
const ordre=['app.js',...[...idx.matchAll(/src="\/modules\/([a-z-]+)\.js"/g)].map(m=>'modules/'+m[1]+'.js'),'native-bridge.js'];
const F={};for(const f of ordre){const src=fs.readFileSync(d+'/'+f,'utf8');F[f]={src,ast:acorn.parse(src,{ecmaVersion:'latest',locations:true})}}
const nom=f=>f==='app.js'?'socle':f.replace('modules/','').replace('.js','');
// définitions de niveau haut
const def=new Map(),redef=[];
for(const f of ordre){for(const n of F[f].ast.body){const add=(x,kind)=>{if(!def.has(x))def.set(x,{f,kind});else if(def.get(x).f!==f)redef.push([x,nom(def.get(x).f),nom(f)])};
  if(n.type==='FunctionDeclaration')add(n.id.name,'fn');
  if(n.type==='VariableDeclaration')n.declarations.forEach(v=>{if(v.id.type==='Identifier')add(v.id.name,/Function/.test((v.init||{}).type||'')?'fn':'var')});
  if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'){const l=n.expression.left;if(l.type==='MemberExpression'&&l.object.type==='Identifier'&&l.object.name==='window'&&!l.computed)add(l.property.name,/Function/.test(n.expression.right.type)?'fn':'var');else if(l.type==='Identifier')add(l.name,'var')}}}
// portée : noms déclarés dans chaque fonction
const declCache=new WeakMap();
function decls(fnNode){if(declCache.has(fnNode))return declCache.get(fnNode);const s=new Set();const pat=p=>{if(!p)return;if(p.type==='Identifier')s.add(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(q=>pat(q.value||q.argument));else if(p.type==='ArrayPattern')p.elements.forEach(pat);else if(p.type==='AssignmentPattern')pat(p.left);else if(p.type==='RestElement')pat(p.argument)};
  (fnNode.params||[]).forEach(pat);if(fnNode.id&&fnNode.type==='FunctionExpression')s.add(fnNode.id.name);
  const visit=n=>{if(!n||typeof n.type!=='string')return;if(n!==fnNode&&/Function/.test(n.type)){if(n.type==='FunctionDeclaration'&&n.id)s.add(n.id.name);return}
    if(n.type==='VariableDeclaration')n.declarations.forEach(v=>pat(v.id));if(n.type==='CatchClause')pat(n.param);if(n.type==='ClassDeclaration'&&n.id)s.add(n.id.name);
    for(const k in n){if(k==='loc'||k==='type')continue;const v=n[k];if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v.type==='string')visit(v)}};
  visit(fnNode.body);declCache.set(fnNode,s);return s}
const use={};// use[A][B] = Map(nom -> nb)
const addUse=(a,b,x)=>{if(a===b)return;use[a]=use[a]||{};use[a][b]=use[a][b]||new Map();use[a][b].set(x,(use[a][b].get(x)||0)+1)};
for(const f of ordre){
  walk.ancestor(F[f].ast,{Identifier(n,anc){const p=anc[anc.length-2];if(!p)return;
    if(p.type==='MemberExpression'&&p.property===n&&!p.computed){if(!(p.object.type==='Identifier'&&p.object.name==='window'))return}
    if(p.type==='Property'&&p.key===n&&!p.computed&&p.value!==n)return;if(p.type==='MethodDefinition'||p.type==='LabeledStatement'||p.type==='BreakStatement'||p.type==='ContinueStatement')return;
    if((p.type==='VariableDeclarator'&&p.id===n)||(/Function/.test(p.type)&&(p.id===n||p.params.includes(n))))return;
    const x=n.name;const dd=def.get(x);if(!dd)return;
    for(let i=anc.length-2;i>=0;i--){if(/Function/.test(anc[i].type)&&decls(anc[i]).has(x))return}
    addUse(f,dd.f,x)}});
  // appels dans des chaînes (boutons construits en texte)
  const strs=[];walk.simple(F[f].ast,{Literal(n){if(typeof n.value==='string'&&n.value.length>8)strs.push(n.value)},TemplateElement(n){if(n.value.raw.length>8)strs.push(n.value.raw)}});
  const big=strs.filter(s=>/on(click|change|input|submit|keyup|keydown|blur|focus)=/.test(s)).join('\n');
  for(const m of big.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(/g)){const dd=def.get(m[1]);if(dd&&dd.kind==='fn')addUse(f,dd.f,m[1])}
}
// boutons de index.html
const htmlUse={};for(const m of idx.matchAll(/on(?:click|change|input|submit|keyup|keydown|blur|focus)="([^"]*)"/g)){for(const c of m[1].matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(/g)){const dd=def.get(c[1]);if(dd){htmlUse[dd.f]=htmlUse[dd.f]||new Set();htmlUse[dd.f].add(c[1])}}}
const nodes=ordre.filter(f=>f!=='native-bridge.js').map(f=>({id:nom(f),lignes:F[f].src.split('\n').length,octets:Buffer.byteLength(F[f].src),defs:[...def].filter(([k,v])=>v.f===f).length,boutonsPage:(htmlUse[f]||new Set()).size}));
const edges=[];for(const a in use)for(const b in use[a]){if(a==='native-bridge.js'||b==='native-bridge.js')continue;const m=use[a][b];edges.push({de:nom(a),vers:nom(b),noms:m.size,refs:[...m.values()].reduce((s,x)=>s+x,0),top:[...m].sort((x,y)=>y[1]-x[1]).slice(0,8).map(x=>x[0])})}
const pont={utilise:Object.entries(use['native-bridge.js']||{}).map(([b,m])=>[nom(b),m.size,[...m.keys()].slice(0,8)]),utilisePar:Object.keys(use).filter(a=>use[a]['native-bridge.js']).map(a=>[nom(a),use[a]['native-bridge.js'].size])};
fs.writeFileSync(process.argv[3],JSON.stringify({nodes,edges,redef,pont,ordre:ordre.map(nom)}));
console.log('noeuds',nodes.length,'liens',edges.length,'noms définis',def.size,'redéfinitions entre fichiers',redef.length);
