FXA.reg("color-gate",function(a){
  var g=a.canvas(320,420),C=["#ef4444","#3b82f6","#22c55e"],M=["●","▲","■"],me=0,gates=[],score=0,dist=999;
  function swap(){me=(me+1)%3;}
  g.on("down",swap);a.keys(function(k){if(k===" "||k==="ArrowRight")swap();if(k==="ArrowLeft")me=(me+2)%3;});
  a.loop(function(dt){var sp=95+score*4;if((dist+=sp*dt)>185){dist=0;gates.push({y:-20,c:a.rnd(3)});}
    gates.forEach(function(q){q.y+=sp*dt;});var q=gates[0];if(q&&q.y>=338){if(q.c!==me)return a.over("lose",score);score++;gates.shift();}
    g.box(0,0,320,420,"#0f172a");gates.forEach(function(q){g.box(20,q.y,280,18,C[q.c],6);g.text(M[q.c],160,q.y+9,14);});g.dot(160,360,22,C[me]);g.text(M[me],160,361,20);a.info(a.T("score")+" "+score);});
});
