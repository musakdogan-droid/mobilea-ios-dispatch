const acorn=require('acorn'),fs=require('fs');
for(const f of fs.readdirSync(process.argv[2]).sort()){
  const src=fs.readFileSync(process.argv[2]+'/'+f,'utf8');const ast=acorn.parse(src,{ecmaVersion:'latest'});
  const fd=[],wa=[],other={};
  ast.body.forEach((n,i)=>{
    if(n.type==='FunctionDeclaration')fd.push(n.id.name);
    else if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'&&n.expression.left.type==='MemberExpression'&&n.expression.left.object.name==='window')wa.push(n.expression.left.property.name+'@'+i);
    else other[n.type+(n.kind?':'+n.kind:'')]=(other[n.type+(n.kind?':'+n.kind:'')]||0)+1;
  });
  console.log(f,'| stmts',ast.body.length,'| fn:',fd.length,'first',fd[0],'last',fd[fd.length-1],'| win:',wa.length,'last',wa.slice(-2).join(','),'|',JSON.stringify(other));
}
