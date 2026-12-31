FXA.reg("big-pick",function(a){
  var score=0,left=30,vals=[],grid=a.grid(2),bs=[0,1].map(function(i){var b=a.btn("",function(){if(vals[i]>vals[1-i])score++;else left=Math.max(1,left-3);show();next();},"sq");b.style.fontSize="30px";grid.appendChild(b);return b;});
  function expr(){var k=a.rnd(score<5?1:score<12?3:4),x=2+a.rnd(12),y=2+a.rnd(9);if(k===0){var v=a.rnd(50+score*10);return[String(v),v];}if(k===1)return[x+" + "+y,x+y];if(k===2)return[(x+y)+" − "+y,x];return[x+" × "+y,x*y];}
  function next(){var p=expr(),q=expr();while(q[1]===p[1])q=expr();vals=[p[1],q[1]];bs[0].textContent=p[0];bs[1].textContent=q[0];}
  function show(){a.info("> · "+a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  next();show();a.every(function(){left--;show();if(left<=0)a.over("win",score);},1000);
});
