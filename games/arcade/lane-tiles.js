FXA.reg("lane-tiles",function(a){
  var g=a.canvas(320,420),tiles=[],score=0,last=0,go=false;
  for(var i=0;i<6;i++)tiles.push({l:a.rnd(4),y:210-i*105});
  function tap(l){var t=tiles[0];if(l!==t.l||t.y<-20)return a.over("lose",score);go=true;score++;tiles.shift();tiles.push({l:a.rnd(4),y:tiles[tiles.length-1].y-105});}
  g.on("down",function(p){tap(Math.min(3,p.x/80|0));});a.keys(function(k){if(k>="1"&&k<="4")tap(k-1);});
  a.loop(function(dt){if(go){var sp=170+score*4;tiles.forEach(function(t){t.y+=sp*dt;});if(tiles[0].y>330)return a.over("lose",score);}
    g.box(0,0,320,420,"#f8fafc");for(var i=1;i<4;i++)g.box(i*80,0,1,420,"#cbd5e1");tiles.forEach(function(t,k){g.box(t.l*80+4,t.y,72,100,k?"#1e293b":"#6d28d9",8);});a.info(go?a.T("score")+" "+score:"👇");});
});
