FXA.reg("seat-memory",function(a){
  var n=4,next=1,hidden=false,lives=3,grid=a.grid(5),cells=[];
  for(var i=0;i<25;i++)(function(i){var b=a.btn("",function(){if(!cells[i].n)return;if(!hidden){hide();}if(cells[i].n===next){b.textContent=next;b.style.visibility="hidden";cells[i].n=0;if(++next>n){n++;a.later(round,500);}}else{if(--lives<=0)return a.over("lose",n-1);a.later(round,600);b.textContent="✕";}info();},"sq");cells.push({b:b,n:0});grid.appendChild(b);})(i);
  function info(){a.info(a.T("score")+" "+(n-1)+" · ♥ "+lives);}
  function hide(){hidden=true;cells.forEach(function(c){if(c.n)c.b.textContent="";c.b.style.background=c.n?"var(--accent-soft)":"";});}
  function round(){next=1;hidden=false;var p=a.shuffle(Array.from({length:25},function(_,i){return i;})).slice(0,n);cells.forEach(function(c,i){var k=p.indexOf(i);c.n=k<0?0:k+1;c.b.textContent=c.n||"";c.b.style.visibility=c.n?"":"hidden";c.b.style.background="";});info();}
  round();
});
