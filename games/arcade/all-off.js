FXA.reg("all-off",function(a){
  var N=5,v=[],moves=0,cells=[];for(var i=0;i<25;i++)v.push(0);
  function flip(i){var x=i%N,y=i/N|0;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var X=x+d[0],Y=y+d[1];if(X>=0&&X<N&&Y>=0&&Y<N)v[Y*N+X]^=1;});}
  do{a.shuffle(Array.from({length:25},function(_,i){return i;})).slice(0,8).forEach(flip);}while(!v.some(Boolean));
  var grid=a.grid(N);
  function paint(){cells.forEach(function(c,i){c.style.background=v[i]?"#facc15":"";});a.info("💡 "+v.filter(Boolean).length+" · "+moves);}
  for(i=0;i<25;i++)(function(i){var b=a.btn("",function(){flip(i);moves++;paint();if(!v.some(Boolean))a.over("win",moves);},"sq");b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(i);
  paint();
});
