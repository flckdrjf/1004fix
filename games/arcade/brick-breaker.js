FXA.reg("brick-breaker",function(a){
  var g=a.canvas(320,420),px=160,score=0,lives=3,level=1,x,y,vx,vy,bricks,held=true;
  var C=["#ef4444","#f59e0b","#22c55e","#06b6d4","#8b5cf6"];
  function build(){bricks=[];var rows=Math.min(3+level,7);for(var r=0;r<rows;r++)for(var c=0;c<7;c++)if(level%3!==2||(r+c)%2===0)bricks.push({x:6+c*44.5,y:36+r*18,c:C[r%5]});}
  function serve(){held=true;x=px;y=388;var s=190+level*18;vx=(Math.random()<.5?-1:1)*s*.55;vy=-s*.83;}
  function move(p){px=Math.max(32,Math.min(288,p.x));}
  g.on("down",function(p){move(p);held=false;});g.on("move",move);
  a.keys(function(k){if(k==="ArrowLeft")move({x:px-28});if(k==="ArrowRight")move({x:px+28});if(k===" ")held=false;});
  build();serve();
  a.loop(function(dt){
    if(held){x=px;}else{x+=vx*dt;y+=vy*dt;
      if(x<6&&vx<0||x>314&&vx>0)vx=-vx;if(y<6&&vy<0)vy=-vy;
      if(vy>0&&y>394&&y<406&&Math.abs(x-px)<38){var s=Math.hypot(vx,vy),ang=(x-px)/38*1.1;vx=s*Math.sin(ang);vy=-s*Math.cos(ang);}
      for(var i=0;i<bricks.length;i++){var b=bricks[i];if(x>b.x-5&&x<b.x+46&&y>b.y-5&&y<b.y+19){bricks.splice(i,1);score+=10;if(x<b.x||x>b.x+41)vx=-vx;else vy=-vy;break;}}
      if(!bricks.length){level++;build();serve();}
      if(y>430){if(--lives<=0)return a.over("lose",score);serve();}
    }
    g.box(0,0,320,420,"#0f172a");bricks.forEach(function(b){g.box(b.x,b.y,41,14,b.c,3);});
    g.box(px-32,398,64,10,"#e2e8f0",5);g.dot(x,y,6,"#fde047");
    a.info(a.T("score")+" "+score+" · ♥ "+lives+" · Lv."+level);
  });
});
