// Analyse d'un bloc [a,z] (lignes 1-indexées, incluses) de app.js : ordre d'exécution
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const [,, file,A,Z,idxFile]=process.argv; const a=+A,z=+Z;
const src=fs.readFileSync(file,'utf8'); const ast=acorn.parse(src,{ecmaVersion:'latest',locations:true,sourceType:'script'});
const inB=n=>n.loc.start.line>=a&&n.loc.end.line<=z;
const top=ast.body; const names=n=>{const o=[];if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')o.push(n.id.name);if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier')o.push(d.id.name);else walk.simple(d.id,{Identifier(i){o.push(i.name)}})});return o};
const straddle=top.filter(n=>!(n.loc.end.line<a||n.loc.start.line>z)&&!inB(n));
console.log('instructions à cheval sur la frontière :',straddle.length);
const bTop=top.filter(inB), defs=new Map(); bTop.forEach(n=>names(n).forEach(x=>defs.set(x,n.type==='VariableDeclaration'?n.kind:'function')));
// window.X = ... au niveau haut du bloc
const winSet=[]; bTop.forEach(n=>{if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'){const l=n.expression.left;if(l.type==='MemberExpression'&&l.object.name==='window'&&l.property.name)winSet.push(l.property.name)}});
console.log('définitions du bloc :',defs.size,[...defs].map(([k,v])=>k+':'+v).join(', '));
console.log('window.X posés au chargement :',winSet.join(', ')||'aucun');
console.log('--- instructions exécutées au chargement (hors déclarations de fonction) :');
bTop.filter(n=>n.type!=='FunctionDeclaration').forEach(n=>console.log('  L'+n.loc.start.line+'-'+n.loc.end.line,n.type,(n.type==='VariableDeclaration'?n.kind+' '+names(n).join(','):src.slice(n.start,n.start+110).replace(/\s+/g,' '))));
// doublons : même nom défini ailleurs au niveau haut
const all=new Set([...defs.keys(),...winSet]);
const dup=[]; top.filter(n=>!inB(n)).forEach(n=>{names(n).forEach(x=>{if(all.has(x))dup.push(x+'@L'+n.loc.start.line)});if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'){const l=n.expression.left;if(l.type==='MemberExpression'&&l.object.name==='window'&&all.has(l.property.name))dup.push('window.'+l.property.name+'@L'+n.loc.start.line);if(l.type==='Identifier'&&all.has(l.name))dup.push(l.name+'=@L'+n.loc.start.line)}});
console.log('--- mêmes noms définis/remplacés ailleurs au niveau haut :',dup.join(', ')||'aucun');
// références aux noms du bloc en dehors du bloc : au chargement (hors corps de fonction) ou dans des fonctions
const refs=[]; walk.ancestor(ast,{Identifier(n,anc){if(!all.has(n.name))return;if(n.loc.start.line>=a&&n.loc.start.line<=z)return;const p=anc[anc.length-2];if(p&&((p.type==='MemberExpression'&&p.property===n&&!p.computed&&!(p.object.name==='window'))||(p.type==='Property'&&p.key===n&&!p.computed&&p.value!==n)))return;const inFn=anc.some(x=>/Function/.test(x.type));refs.push(n.name+'@L'+n.loc.start.line+(inFn?' (dans une fonction)':' (AU CHARGEMENT)'))}});
console.log('--- références extérieures aux noms du bloc :',refs.join(', ')||'aucune');
// chaînes : onclick="nom(" dans app.js hors bloc et dans index.html
const lines=src.split('\n'); const strRefs=[]; for(const x of all){const re=new RegExp('(^|[^\\w$.])'+x.replace(/\$/g,'\\$')+'\\s*\\(');lines.forEach((l,i)=>{if((i+1<a||i+1>z)&&re.test(l)&&/['"`]/.test(l)&&!refs.some(r=>r.startsWith(x+'@L'+(i+1))))strRefs.push(x+'@L'+(i+1))})}
console.log('--- appels dans des chaînes (onclick…) hors bloc, app.js :',strRefs.join(', ')||'aucun');
if(idxFile){const h=fs.readFileSync(idxFile,'utf8');const hr=[...all].filter(x=>new RegExp('(^|[^\\w$.])'+x.replace(/\$/g,'\\$')+'\\s*\\(').test(h));console.log('--- appelés depuis index.html :',hr.join(', ')||'aucun')}
// ce que le bloc utilise de l'extérieur AU CHARGEMENT (hors corps de fonction)
const used=new Set(); bTop.forEach(n=>{walk.ancestor(n,{Identifier(i,anc){if(anc.some(x=>/Function/.test(x.type)))return;used.add(i.name)}})});
console.log('--- identifiants lus au chargement par le bloc (hors fonctions) :',[...used].filter(x=>!all.has(x)).join(', ')||'aucun');
