FXA.reg("meteor-dodge",function(a){
  var g=a.canvas(320,420),x=160,y=360,rocks=[],t=0,spawn=0;
  function mv(p){x=Math.max(10,Math.min(310,p.x));y=Math.max(10,Math.min(410,p.y));}
  g.on("down",mv);g.on("move",mv);a.keys(function(k){var d={ArrowLeft:[-22,0],ArrowRight:[22,0],ArrowUp:[0,-22],ArrowDown:[0,22]}[k];if(d)mv({x:x+d[0],y:y+d[1]});});
  a.loop(function(dt){t+=dt;if((spawn-=dt)<0){spawn=Math.max(.13,.5-t/120);rocks.push({x:a.rnd(320),y:-20,vx:a.rnd(80)-40,vy:100+a.rnd(90)+t*2,r:7+a.rnd(12)});}
    rocks.forEach(function(r){r.x+=r.vx*dt;r.y+=r.vy*dt;});rocks=rocks.filter(function(r){return r.y<440;});
    g.box(0,0,320,420,"#111827");rocks.forEach(function(r){g.dot(r.x,r.y,r.r,"#b45309");g.dot(r.x-r.r/3,r.y-r.r/3,r.r/4,"#78350f");});g.dot(x,y,9,"#22d3ee");g.dot(x,y,4,"#fff");
    a.info(Math.floor(t)+" "+a.T("sec"));
    if(rocks.some(function(r){return Math.hypot(r.x-x,r.y-y)<r.r+6;}))a.over("lose",Math.floor(t));});
});
