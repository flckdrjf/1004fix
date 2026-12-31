FXA.reg("hoop-shot",function(a){
  var g=a.canvas(320,420),bx=160,by=380,vx=0,vy=0,fly=false,from=null,hx=160,dir=1,score=0,shots=15,scored=false;
  g.on("down",function(p){if(!fly)from=p;});g.on("up",function(p){if(!from||fly)return;var dx=p.x-from.x,dy=p.y-from.y;from=null;if(dy>-30)return;fly=true;scored=false;vx=Math.max(-260,Math.min(260,dx*2.2));vy=Math.max(-720,Math.min(-380,dy*3.2));});
  a.keys(function(k){if(fly)return;var d={ArrowLeft:-90,ArrowRight:90,ArrowUp:0}[k];if(d!==undefined){fly=true;scored=false;vx=d;vy=-600;}});
  a.loop(function(dt){if(score>=3){hx+=dir*(30+score*4)*dt;if(hx>270){dir=-1;}if(hx<50){dir=1;}}
    if(fly){var oy=by;vy+=700*dt;bx+=vx*dt;by+=vy*dt;if(bx<12&&vx<0||bx>308&&vx>0)vx=-vx;
      if(!scored&&vy>0&&oy<130&&by>=130&&Math.abs(bx-hx)<24){scored=true;score++;}
      if(by>440){fly=false;bx=160;by=380;if(--shots<=0)return a.over("win",score);}}
    g.box(0,0,320,420,"#1e3a8a");g.box(hx-40,62,80,54,"#e5e7eb",4);g.box(hx-30,128,60,5,"#f97316",2);g.box(hx-22,133,44,26,"rgba(255,255,255,.25)");
    g.dot(bx,by,13,"#ea580c");g.box(bx-13,by-1,26,2,"#431407");a.info(a.T("score")+" "+score+" · "+a.T("left")+" "+shots+(fly?"":" · 👆↑"));});
});
