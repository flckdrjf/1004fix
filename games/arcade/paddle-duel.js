FXA.reg("paddle-duel",function(a){
  var g=a.canvas(320,420),me=160,ai=160,x=160,y=210,vx=130,vy=200,s=0,o=0;
  function serve(d){x=160;y=210;vx=(Math.random()<.5?-1:1)*(90+a.rnd(80));vy=d*200;}
  function mv(p){me=Math.max(34,Math.min(286,p.x));}
  g.on("down",mv);g.on("move",mv);a.keys(function(k){if(k==="ArrowLeft")mv({x:me-30});if(k==="ArrowRight")mv({x:me+30});});
  a.loop(function(dt){x+=vx*dt;y+=vy*dt;ai+=Math.max(-150*dt,Math.min(150*dt,x-ai));
    if(x<7&&vx<0||x>313&&vx>0)vx=-vx;
    [[396,me,1],[24,ai,-1]].forEach(function(p){if(vy*p[2]>0&&Math.abs(y-p[0])<9&&Math.abs(x-p[1])<38){vy=-vy*1.05;vx=(x-p[1])*7;}});
    if(y>430){o++;serve(-1);}if(y<-10){s++;serve(1);}
    if(s>=7)return a.over("win",s);if(o>=7)return a.over("lose",s);
    g.box(0,0,320,420,"#064e3b");g.box(0,209,320,2,"#34d399");g.box(me-32,400,64,10,"#fff",5);g.box(ai-32,12,64,10,"#fca5a5",5);g.dot(x,y,7,"#fde047");a.info(s+" : "+o);});
});
