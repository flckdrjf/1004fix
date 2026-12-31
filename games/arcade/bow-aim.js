FXA.reg("bow-aim",function(a){
  var g=a.canvas(320,420),t=0,shots=10,score=0,fly=null,marks=[],wind=0;
  function newWind(){wind=a.rnd(81)-40;}
  function fire(){if(fly)return;fly={x:160+Math.sin(t*(2+(10-shots)*.12))*110,y:390,dx:0};}
  g.on("down",fire);a.keys(function(k){if(k===" ")fire();});newWind();
  a.loop(function(dt){t+=dt;var ax=160+Math.sin(t*(2+(10-shots)*.12))*110;
    if(fly){fly.y-=600*dt;fly.x+=wind*dt*2;if(fly.y<=130){var d=Math.abs(fly.x-160),p=d<9?10:d<22?8:d<36?6:d<50?4:d<66?2:0;score+=p;marks.push(fly.x);fly=null;newWind();if(--shots<=0){a.over("win",score);}}}
    g.box(0,0,320,420,"#dcfce7");[[66,"#f8fafc"],[50,"#111827"],[36,"#3b82f6"],[22,"#ef4444"],[9,"#facc15"]].forEach(function(r){g.dot(160,130,r[0],r[1]);});
    marks.forEach(function(x){g.dot(x,130,4,"#7c2d12");});if(!fly)g.box(ax-2,370,4,40,"#7c2d12");else g.box(fly.x-2,fly.y,4,36,"#7c2d12");
    a.info(a.T("score")+" "+score+" · "+a.T("left")+" "+shots+" · 🌬️ "+(wind>0?"→":"←")+" "+Math.abs(wind));});
});
