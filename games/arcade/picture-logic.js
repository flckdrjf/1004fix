FXA.reg("picture-logic",function(a){
  var N=5,sol=[],v=[],cells=[],t0=Date.now();
  do{sol=[];for(var i=0;i<25;i++)sol.push(Math.random()<.55?1:0);}while(sol.filter(Boolean).length<8);
  function clue(line){var r=[],n=0;line.forEach(function(c){if(c===1)n++;else if(n){r.push(n);n=0;}});if(n)r.push(n);return r.join(" ")||"0";}
  function row(a_,y){return a_.slice(y*N,y*N+N);}function col(a_,x){return[0,1,2,3,4].map(function(y){return a_[y*N+x];});}
  var grid=a.grid(6,"tight");grid.appendChild(a.el("div"));
  for(var x=0;x<N;x++)grid.appendChild(a.el("div","clue",clue(col(sol,x)).split(" ").join("\n")));
  for(var y=0;y<N;y++){grid.appendChild(a.el("div","clue side",clue(row(sol,y))));
    for(x=0;x<N;x++)(function(i){v[i]=0;var b=a.btn("",function(){v[i]=(v[i]+1)%3;b.textContent=v[i]===2?"✕":"";b.style.background=v[i]===1?"var(--accent)":"";check();},"sq");b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(y*N+x);}
  function check(){for(var i=0;i<N;i++)if(clue(row(v,i))!==clue(row(sol,i))||clue(col(v,i))!==clue(col(sol,i)))return;a.over("win",Math.round((Date.now()-t0)/1000));}
  a.every(function(){a.info(Math.floor((Date.now()-t0)/1000)+" "+a.T("sec"));},250);
});
