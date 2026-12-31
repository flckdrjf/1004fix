FXA.reg("ring-guard",function(a){
  var g=a.canvas(320,320),ang=-1.57,balls=[],score=0,life=3,spawn=.5;
  function aim(p){ang=Math.atan2(p.y-160,p.x-160);}
  g.on("down",aim);g.on("move",aim);a.keys(function(k){if(k==="ArrowLeft")ang-=.35;if(k==="ArrowRight")ang+=.35;});
  a.loop(function(dt){if((spawn-=dt)<0){spawn=Math.max(.55,1.5-score/30);balls.push({a:Math.random()*6.283,r:190});}
    balls.forEach(function(b){b.r-=(58+score*1.6)*dt;var d=Math.atan2(Math.sin(b.a-ang),Math.cos(b.a-ang));if(!b.dead&&b.r<=72&&b.r>54&&Math.abs(d)<.55){b.dead=true;score++;}else if(!b.dead&&b.r<=24){b.dead=true;life--;}});
    balls=balls.filter(function(b){return!b.dead;});if(life<=0)return a.over("lose",score);
    g.box(0,0,320,320,"#1e1b4b",12);g.dot(160,160,22,"#facc15");g.strokeStyle="#38bdf8";g.lineWidth=12;g.lineCap="round";g.beginPath();g.arc(160,160,64,ang-.45,ang+.45);g.stroke();
    balls.forEach(function(b){g.dot(160+Math.cos(b.a)*b.r,160+Math.sin(b.a)*b.r,9,"#fb7185");});a.info(a.T("score")+" "+score+" · ♥ "+life);});
});
