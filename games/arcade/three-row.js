FXA.reg("three-row",function(a){
  var v=["","","","","","","","",""],cells=[],busy=false,grid=a.grid(3),W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function win(p){return W.some(function(l){return l.every(function(i){return v[i]===p;});});}
  function free(){return v.map(function(x,i){return x?-1:i;}).filter(function(i){return i>=0;});}
  function put(i,p){v[i]=p;cells[i].textContent=p;cells[i].style.color=p==="✕"?"#dc2626":"#2563eb";if(win(p)){a.over(p==="✕"?"win":"lose",null);return true;}if(!free().length){a.over("draw",null);return true;}return false;}
  function best(p){return free().find(function(i){v[i]=p;var w=win(p);v[i]="";return w;});}
  function cpu(){var f=free(),i=best("◯");if(i===undefined)i=best("✕");if(i===undefined||Math.random()<.2)i=!v[4]?4:f[a.rnd(f.length)];if(!put(i,"◯")){busy=false;a.info("✕ "+a.T("you"));}}
  for(var i=0;i<9;i++)(function(i){var b=a.btn("",function(){if(busy||v[i])return;if(put(i,"✕"))return;busy=true;a.info("◯ "+a.T("cpu"));a.later(cpu,400);},"sq");b.style.fontSize="48px";b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(i);
  a.info("✕ "+a.T("you"));
});
