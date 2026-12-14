// Fermeture des noms atteignables par le code exécuté AU CHARGEMENT d'app.js (direct ou indirect),
// en comptant minuteries, promesses et blocs auto-exécutés, mais pas les écouteurs d'événements.
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const src=fs.readFileSync(process.argv[2],'utf8');const ast=acorn.parse(src,{ecmaVersion:'latest',locations:true});
const fn=new Map();const topNames=new Map();
const isFn=n=>n&&/Function/.test(n.type);
for(const n of ast.body){
  if(n.type==='FunctionDeclaration'){fn.set(n.id.name,(fn.get(n.id.name)||[]).concat([n.body]));topNames.set(n.id.name,n.loc.start.line)}
  if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier'){topNames.set(d.id.name,n.loc.start.line);if(isFn(d.init))fn.set(d.id.name,(fn.get(d.id.name)||[]).concat([d.init.body]))}});
  if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'){const l=n.expression.left,r=n.expression.right;let nm=null;
    if(l.type==='MemberExpression'&&l.object.type==='Identifier'&&l.object.name==='window'&&!l.computed)nm=l.property.name;else if(l.type==='Identifier')nm=l.name;
    if(nm){if(!topNames.has(nm))topNames.set(nm,n.loc.start.line);if(isFn(r))fn.set(nm,(fn.get(nm)||[]).concat([r.body]))}}
}
function collect(node,acc,skipWholeFn){
  // parcours manuel pour pouvoir sauter les rappels d'écouteurs
  const visit=(n)=>{ if(!n||typeof n.type!=='string')return;
    if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&!n.callee.computed&&n.callee.property.name==='addEventListener'){ visit(n.callee.object); if(n.arguments[0])visit(n.arguments[0]); return; }
    if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&(n.callee.name==='setTimeout'||n.callee.name==='setInterval')&&n.arguments[1]&&n.arguments[1].type==='Literal'&&typeof n.arguments[1].value==='number'&&n.arguments[1].value>=15000){return}
    if(n.type==='CallExpression'||n.type==='NewExpression'){ if(n.callee.type==='Identifier')acc.calls.add(n.callee.name); else if(n.callee.type==='MemberExpression'&&n.callee.object.type==='Identifier'&&n.callee.object.name==='window'&&!n.callee.computed)acc.calls.add(n.callee.property.name); n.arguments.forEach(a=>{if(a.type==='Identifier')acc.calls.add(a.name)}); }
    if(n.type==='Identifier'){acc.add(n.name);return}
    if(n.type==='MemberExpression'){visit(n.object);if(n.computed)visit(n.property);else if(n.object.type==='Identifier'&&n.object.name==='window')acc.add(n.property.name);return}
    if(n.type==='Property'){if(n.computed)visit(n.key);visit(n.value);return}
    for(const k in n){if(k==='type'||k==='loc'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v.type==='string')visit(v)}
  };visit(node);
}
const roots=new Set();roots.calls=new Set();const rootInfo=[];
for(const n of ast.body){
  if(n.type==='FunctionDeclaration')continue;
  if(n.type==='VariableDeclaration'){n.declarations.forEach(d=>{if(d.init&&!isFn(d.init))collect(d.init,roots)});continue}
  if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'&&isFn(n.expression.right))continue;
  collect(n,roots);
}
const seen=new Set();const done=new Set(['mobileaOuvrirCourseNotif']);const queue=[...roots.calls];roots.calls.forEach(x=>seen.add(x));const via=new Map();[...roots.calls].forEach(x=>via.set(x,'(chargement)'));
while(queue.length){const x=queue.pop();if(done.has(x))continue;done.add(x);(fn.get(x)||[]).forEach(b=>{const acc=new Set();acc.calls=new Set();collect(b,acc);acc.forEach(y=>{if(!seen.has(y)){seen.add(y);via.set(y,x)}});acc.calls.forEach(y=>{if(!done.has(y)){if(!via.has(y))via.set(y,x);queue.push(y)}})})}
const inApp=[...seen].filter(x=>topNames.has(x));const horsApp=[...seen].filter(x=>!topNames.has(x));
fs.writeFileSync(process.argv[3],JSON.stringify({inApp:inApp.map(x=>[x,topNames.get(x)]),horsApp,via:[...via]}));
console.log('noms de app.js atteints au chargement :',inApp.length,'sur',topNames.size,'| noms atteints non définis dans app.js :',horsApp.length);
