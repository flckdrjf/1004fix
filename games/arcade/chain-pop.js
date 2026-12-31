FXA.reg("chain-pop",function(a){
  var g=a.canvas(320,400),level=1,dots,booms,used,got,score=0;
  function make(){dots=[];booms=[];used=false;got=0;for(var i=0;i<12+level*5;i++)dots.push({x:10+a.rnd(300),y:10+a.rnd(380),vx:a.rnd(90)-45,vy:a.rnd(90)-45,c:"hsl("+a.rnd(360)+",80%,62%)"});}
  function need(){return Math.round((12+level*5)*(.12+level*.08));}
  g.on("down",function(p){if(used)return;used=true;booms.push({x:p.x,y:p.y,r:0,t:0});});make();
  a.loop(function(dt){dots.forEach(function(d){d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.x<8||d.x>312)d.vx=-d.vx;if(d.y<8||d.y>392)d.vy=-d.vy;});
    booms.forEach(function(b){b.t+=dt;b.r=b.t<.35?b.t/.35*38:b.t<1.3?38:38*(1.7-b.t)/.4;});booms=booms.filter(function(b){return b.t<1.7;});
    dots=dots.filter(function(d){var hit=booms.some(function(b){return Math.hypot(d.x-b.x,d.y-b.y)<b.r+6;});if(hit){booms.push({x:d.x,y:d.y,r:0,t:0});got++;score++;}return!hit;});
    g.box(0,0,320,400,"#020617",10);booms.forEach(function(b){g.dot(b.x,b.y,Math.max(0,b.r),"rgba(253,224,71,.4)");});dots.forEach(function(d){g.dot(d.x,d.y,7,d.c);});a.info("Lv."+level+" / 5 · "+got+" / "+need());
    if(used&&!booms.length){if(got<need())return a.over("lose",score);if(++level>5){level=5;return a.over("win",score);}make();}});
});
