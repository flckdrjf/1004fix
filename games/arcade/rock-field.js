FXA.reg("rock-field",function(a){
  var g=a.canvas(320,420),x=160,y=210,ang=-1.57,vx=0,vy=0,rocks=[],shots=[],score=0,life=3,cool=0,safe=2,aim=null;
  function add(n){for(var i=0;i<n;i++){var e=a.rnd(320);rocks.push({x:e,y:0,vx:a.rnd(80)-40,vy:30+a.rnd(50),r:26});}}
  g.on("down",function(p){aim=p;});g.on("move",function(p){if(aim)aim=p;});g.on("up",function(){aim=null;});
  a.keys(function(k){if(k==="ArrowLeft")ang-=.25;if(k==="ArrowRight")ang+=.25;if(k==="ArrowUp"){vx+=Math.cos(ang)*40;vy+=Math.sin(ang)*40;}});
  add(4);
  a.loop(function(dt){safe-=dt;
    if(aim){ang=Math.atan2(aim.y-y,aim.x-x);if(Math.hypot(aim.x-x,aim.y-y)>60){vx+=Math.cos(ang)*140*dt;vy+=Math.sin(ang)*140*dt;}}
    vx*=1-.6*dt;vy*=1-.6*dt;x=(x+vx*dt+320)%320;y=(y+vy*dt+420)%420;
    if((cool-=dt)<0){cool=.3;shots.push({x:x,y:y,vx:Math.cos(ang)*330,vy:Math.sin(ang)*330,t:.8});}
    shots.forEach(function(s){s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;});
    var born=[];rocks.forEach(function(r){r.x=(r.x+r.vx*dt+320)%320;r.y=(r.y+r.vy*dt+420)%420;
      shots.forEach(function(s){if(!r.dead&&s.t>0&&Math.hypot(s.x-r.x,s.y-r.y)<r.r){r.dead=true;s.t=0;score+=r.r>20?10:r.r>12?20:30;if(r.r>10)for(var i=0;i<2;i++)born.push({x:r.x,y:r.y,vx:a.rnd(140)-70,vy:a.rnd(140)-70,r:r.r*.6});}});
      if(!r.dead&&safe<0&&Math.hypot(x-r.x,y-r.y)<r.r+8){life--;safe=2;}});
    rocks=rocks.filter(function(r){return!r.dead;}).concat(born);shots=shots.filter(function(s){return s.t>0;});
    if(!rocks.length)add(4+Math.floor(score/300));if(life<=0)return a.over("lose",score);
    g.box(0,0,320,420,"#030712");g.strokeStyle="#9ca3af";g.lineWidth=2;rocks.forEach(function(r){g.beginPath();g.arc(r.x,r.y,r.r,0,7);g.stroke();});shots.forEach(function(s){g.dot(s.x,s.y,3,"#fde047");});
    if(safe<0||Math.floor(safe*8)%2){g.fillStyle="#38bdf8";g.beginPath();g.moveTo(x+Math.cos(ang)*14,y+Math.sin(ang)*14);g.lineTo(x+Math.cos(ang+2.5)*11,y+Math.sin(ang+2.5)*11);g.lineTo(x+Math.cos(ang-2.5)*11,y+Math.sin(ang-2.5)*11);g.fill();}
    a.info(a.T("score")+" "+score+" · ♥ "+life);});
});
