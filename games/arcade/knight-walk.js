FXA.reg("knight-walk",function(a){
  var N=5,v=[],at=-1,count=0,grid=a.grid(N,"tight"),cells=[];
  function moves(i){var x=i%N,y=i/N|0;return[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].map(function(d){var X=x+d[0],Y=y+d[1];return X>=0&&X<N&&Y>=0&&Y<N?Y*N+X:-1;}).filter(function(j){return j>=0&&!v[j];});}
  function draw(){var m=at>=0?moves(at):[];cells.forEach(function(b,i){b.textContent=i===at?"♞":v[i]||(m.indexOf(i)>=0?"•":"");b.classList.toggle("given",!!v[i]);b.classList.toggle("sel",i===at);});a.info(count+" / "+N*N);}
  var hist=[];
  for(var i=0;i<N*N;i++)(function(i){v[i]=0;var b=a.btn("",function(){if(at>=0&&moves(at).indexOf(i)<0)return;v[i]=++count;at=i;hist.push(i);draw();if(count===N*N)a.over("win",count);},"sq");b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(i);
  a.add(a.btn("↶",function(){if(!hist.length)return;var i=hist.pop();v[i]=0;count--;at=hist.length?hist[hist.length-1]:-1;draw();},"btn ghost"));
  a.add(a.btn("🏁",function(){a.over("lose",count);},"btn ghost"));
  draw();
});
