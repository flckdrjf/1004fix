FXA.reg("fruit-basket",function(a){
  var g=a.canvas(320,420),x=160,items=[],score=0,life=3,spawn=0,F=["🍎","🍊","🍇","🍓","🍌"];
  function mv(p){x=Math.max(30,Math.min(290,p.x));}
  g.on("down",mv);g.on("move",mv);a.keys(function(k){if(k==="ArrowLeft")mv({x:x-30});if(k==="ArrowRight")mv({x:x+30});});
  a.loop(function(dt){if((spawn-=dt)<0){spawn=Math.max(.4,.9-score/200);var bad=Math.random()<.2;items.push({x:20+a.rnd(280),y:-20,c:bad?"🪨":F[a.rnd(5)],bad:bad});}
    items.forEach(function(i){i.y+=(140+score*2)*dt;});
    items=items.filter(function(i){if(i.y>362&&i.y<392&&Math.abs(i.x-x)<38){if(i.bad)life--;else score++;return false;}if(i.y>440){if(!i.bad)life--;return false;}return true;});
    if(life<=0)return a.over("lose",score);
    g.box(0,0,320,420,"#bbf7d0");items.forEach(function(i){g.text(i.c,i.x,i.y,30,"#000");});g.text("🧺",x,385,48,"#000");a.info(a.T("score")+" "+score+" · ♥ "+life);});
});
