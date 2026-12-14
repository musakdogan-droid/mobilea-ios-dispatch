const fs=require('fs'),acorn=require('acorn');const src=fs.readFileSync(process.argv[2],'utf8');const from=+process.argv[3];
const ast=acorn.parse(src,{ecmaVersion:'latest',locations:true});
for(const n of ast.body){ if(n.loc.start.line<from)continue;
 if(n.type==='FunctionDeclaration'||n.type==='VariableDeclaration'||n.type==='EmptyStatement')continue;
 if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'){const l=n.expression.left,r=n.expression.right;if(l.type==='MemberExpression'&&l.object.name==='window'&&/Function/.test(r.type))continue;}
 console.log('L'+n.loc.start.line+'-'+n.loc.end.line,n.type,src.slice(n.start,n.start+120).replace(/\s+/g,' '));}
