const acorn=require('acorn'),fs=require('fs'),d=process.argv[2];
const app=fs.readFileSync(d+'/app.js','utf8'),idx=fs.readFileSync(d+'/index.html','utf8');
const T=eval('('+app.match(/var MODULES_TEMOINS = (\{[\s\S]*?\});/)[1]+')');
const mods=[...idx.matchAll(/\/modules\/([a-z-]+)\.js/g)].map(m=>m[1]);let ok=true;
const a=JSON.stringify(mods.slice().sort()),b=JSON.stringify(Object.keys(T).sort());console.log(a===b?'OK   ':'ECHEC','liste du garde-fou = modules de index.html ('+mods.length+')');ok=ok&&a===b;
for(const m of Object.keys(T)){const ast=acorn.parse(fs.readFileSync(d+'/modules/'+m+'.js','utf8'),{ecmaVersion:'latest'});const names=new Set();
 ast.body.forEach(n=>{if(n.type==='FunctionDeclaration')names.add(n.id.name);else if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'&&n.expression.left.object&&n.expression.left.object.name==='window')names.add(n.expression.left.property.name)});
 const appAst=app.includes('function '+T[m][0]+'(')||app.includes('function '+T[m][1]+'(')||app.includes('window.'+T[m][0]+' =')||app.includes('window.'+T[m][1]+' =');
 const g=T[m].every(x=>names.has(x))&&!appAst;ok=ok&&g;console.log(g?'OK   ':'ECHEC',m,'→ témoins',T[m].join(', '),'définis dans ce module et nulle part dans app.js');}
console.log(ok?'COHERENCE OK':'ECHEC');
