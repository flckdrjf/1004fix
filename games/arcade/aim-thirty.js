FXA.reg("aim-thirty",function(a){
  var g=a.canvas(320,400),n=0,t,t0=0,miss=0;
  function place(){t={x:30+a.rnd(260),y:30+a.rnd(340),r:26-n*.4};}
  function draw(){g.box(0,0,320,400,"#111827",10);g.dot(t.x,t.y,t.r,"#ef4444");g.dot(t.x,t.y,t.r*.65,"#fff");g.dot(t.x,t.y,t.r*.3,"#ef4444");a.info(n+" / 30 · ✕ "+miss);}
  g.on("down",function(p){if(Math.hypot(p.x-t.x,p.y-t.y)>t.r+6){miss++;return draw();}if(!t0)t0=performance.now();if(++n>=30)return a.over("win",Math.round((performance.now()-t0)/100+miss*5)/10);place();draw();});
  place();draw();
});
