FXA.reg("queen-place",function(a){
  var level=1,N,q={},grid=a.grid(8,"tight"),cells=[],t0=Date.now();
  function hit(i,j){var x=i%N,y=i/N|0,X=j%N,Y=j/N|0;return x===X||y===Y||Math.abs(x-X)===Math.abs(y-Y);}
  function make(){N=4+level;q={};cells=[];grid.textContent="";grid.style.gridTemplateColumns="repeat("+N+",1fr)";
    for(var i=0;i<N*N;i++)(function(i){var b=a.btn("",function(){if(q[i])delete q[i];else q[i]=1;draw();},"sq");b.setAttribute("aria-label",String(i+1));if((i%N+(i/N|0))%2)b.classList.add("given");cells.push(b);grid.appendChild(b);})(i);draw();}
  function draw(){var list=Object.keys(q).map(Number),bad=false;cells.forEach(function(b,i){var clash=q[i]&&list.some(function(j){return j!==i&&hit(i,j);});if(clash)bad=true;b.textContent=q[i]?"♛":"";b.classList.toggle("bad",!!clash);});
    a.info("♛ "+list.length+" / "+N+" · Lv."+level+" / 4");if(list.length===N&&!bad){if(++level>4){level=4;return a.over("win",Math.round((Date.now()-t0)/1000));}a.later(make,800);}}
  make();
});
