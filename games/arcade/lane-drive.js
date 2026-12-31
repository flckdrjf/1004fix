FXA.reg("lane-drive",function(a){
  var g=a.canvas(320,420),lane=1,x=160,cars=[],score=0,off=0,dist=200,last=1;
  var X=[64,160,256];
  function go(d){lane=Math.max(0,Math.min(2,lane+d));}
  g.on("down",function(p){go(p.x<x?-1:1);});a.keys(function(k){if(k==="ArrowLeft")go(-1);if(k==="ArrowRight")go(1);});
  function car(cx,cy,c){g.box(cx-22,cy-34,44,68,c,10);g.box(cx-16,cy-20,32,16,"#bae6fd",4);[-26,18].forEach(function(dx){g.box(cx+dx,cy-26,8,14,"#111",2);g.box(cx+dx,cy+12,8,14,"#111",2);});}
  a.loop(function(dt){var sp=170+score*5;off=(off+sp*dt)%60;x+=(X[lane]-x)*Math.min(1,dt*14);
    if((dist+=sp*dt)>190){dist=0;var l=a.rnd(3);if(Math.abs(l-last)===2&&score>8)l=1;last=l;cars.push({l:l,y:-50,c:"hsl("+a.rnd(360)+",70%,55%)"});}
    cars.forEach(function(c){c.y+=sp*dt;});cars=cars.filter(function(c){if(c.y>460){score++;return false;}return true;});
    g.box(0,0,320,420,"#374151");[112,208].forEach(function(lx){for(var y=-60;y<440;y+=60)g.box(lx-3,y+off,6,32,"#e5e7eb");});
    cars.forEach(function(c){car(X[c.l],c.y,c.c);});car(x,360,"#facc15");a.info(a.T("score")+" "+score);
    if(cars.some(function(c){return Math.abs(X[c.l]-x)<40&&Math.abs(c.y-360)<64;}))a.over("lose",score);});
});
