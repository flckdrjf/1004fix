FXA.reg("tile-recall",function(a){
  var level=1,lives=3,show=true,target={},got=0,grid=a.grid(5),cells=[];
  for(var i=0;i<25;i++)(function(i){var b=a.btn("",function(){if(show||b.dataset.used)return;b.dataset.used=1;if(target[i]){b.style.background="var(--accent)";if(++got===level+2){level++;show=true;a.later(round,600);}}else{b.textContent="✕";if(--lives<=0)return a.over("lose",level-1);}info();},"sq");b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(i);
  function info(){a.info((show?"👀":"👉")+" Lv."+level+" · ♥ "+lives);}
  function round(){show=true;got=0;target={};var k=Math.min(level+2,18);a.shuffle(Array.from({length:25},function(_,i){return i;})).slice(0,k).forEach(function(i){target[i]=1;});cells.forEach(function(b,i){delete b.dataset.used;b.textContent="";b.style.background=target[i]?"var(--accent)":"";});info();
    a.later(function(){show=false;cells.forEach(function(b){b.style.background="";});info();},900+k*120);}
  round();
});
