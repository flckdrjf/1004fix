FXA.reg("star-guard",function(a){
  var g=a.canvas(320,420),x=160,shots=[],foes=[],score=0,life=3,cool=0,spawn=0;
  function mv(p){x=Math.max(18,Math.min(302,p.x));}
  g.on("down",mv);g.on("move",mv);a.keys(function(k){if(k==="ArrowLeft")mv({x:x-24});if(k==="ArrowRight")mv({x:x+24});});
  a.loop(function(dt){
    if((cool-=dt)<0){cool=.24;shots.push({x:x,y:380});}
    if((spawn-=dt)<0){spawn=Math.max(.32,1-score/250);foes.push({x:20+a.rnd(280),y:-20,v:55+a.rnd(50)+score/2,r:11+a.rnd(9)});}
    shots.forEach(function(s){s.y-=420*dt;});foes.forEach(function(f){f.y+=f.v*dt;});
    foes.forEach(function(f){shots.forEach(function(s){if(!f.dead&&!s.dead&&Math.hypot(f.x-s.x,f.y-s.y)<f.r+3){f.dead=s.dead=true;score++;}});
      if(!f.dead&&(f.y>430||Math.hypot(f.x-x,f.y-392)<f.r+12)){f.dead=true;life--;}});
    foes=foes.filter(function(f){return!f.dead;});shots=shots.filter(function(s){return!s.dead&&s.y>-10;});
    if(life<=0)return a.over("lose",score);
    g.box(0,0,320,420,"#020617");shots.forEach(function(s){g.box(s.x-2,s.y-8,4,10,"#fde047",2);});
    foes.forEach(function(f){g.dot(f.x,f.y,f.r,"#a78bfa");g.dot(f.x-4,f.y-2,3,"#020617");g.dot(f.x+4,f.y-2,3,"#020617");});
    g.fillStyle="#38bdf8";g.beginPath();g.moveTo(x,374);g.lineTo(x+16,406);g.lineTo(x-16,406);g.fill();
    a.info(a.T("score")+" "+score+" · ♥ "+life);});
});
