FXA.reg("fleet-hunt",function(a){
  var N=8,ships={},left=0,shots=0,grid=a.grid(N,"tight");
  [4,3,3,2,2].forEach(function(len,id){for(;;){var h=a.rnd(2),x=a.rnd(h?N-len+1:N),y=a.rnd(h?N:N-len+1),c=[];for(var i=0;i<len;i++)c.push((y+(h?0:i))*N+x+(h?i:0));if(c.every(function(k){return ships[k]===undefined;})){c.forEach(function(k){ships[k]=id;});left+=len;break;}}});
  var hp=[4,3,3,2,2],cells=[];
  function info(){a.info("🚢 "+hp.filter(Boolean).length+" / 5 · "+shots);}
  for(var i=0;i<N*N;i++)(function(i){var used=false,b=a.btn("",function(){if(used)return;used=true;shots++;if(ships[i]!==undefined){b.textContent="💥";left--;if(--hp[ships[i]]===0)Object.keys(ships).forEach(function(k){if(ships[k]===ships[i])cells[k].textContent="🚢";});}else{b.textContent="•";b.classList.add("open");}info();if(!left)a.over("win",shots);},"sq");b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(i);
  info();
});
