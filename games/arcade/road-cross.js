FXA.reg("road-cross",function(a){
  var g=a.canvas(320,400),S=40,x=4,y=9,lanes=[],score=0,best=9;
  function make(){lanes=[];for(var r=1;r<9;r++){if(r===4){lanes[r]=null;continue;}var sp=(40+a.rnd(50)+score*6)*(r%2?1:-1),cars=[],n=Math.random()<.5?1:2;for(var i=0;i<n;i++)cars.push(i*180+a.rnd(60));lanes[r]={v:sp,c:cars,w:44+a.rnd(20),col:"hsl("+a.rnd(360)+",70%,55%)"};}}
  function mv(dx,dy){x=Math.max(0,Math.min(7,x+dx));y=Math.max(0,Math.min(9,y+dy));if(y<best){best=y;}if(y===0){score++;y=9;best=9;make();}}
  var from=null;g.on("down",function(p){from=p;});g.on("up",function(p){if(!from)return;var dx=p.x-from.x,dy=p.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<20)mv(0,-1);else if(Math.abs(dx)>Math.abs(dy))mv(dx>0?1:-1,0);else mv(0,dy>0?1:-1);from=null;});
  a.keys(function(k){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d)mv(d[0],d[1]);});
  make();
  a.loop(function(dt){g.box(0,0,320,400,"#4b5563");[0,4,9].forEach(function(r){g.box(0,r*S,320,S,"#65a30d");});
    var hit=false;lanes.forEach(function(l,r){if(!l)return;l.c.forEach(function(cx,i){cx=l.c[i]=((cx+l.v*dt)%360+360)%360;var px=cx-40;g.box(px,r*S+7,l.w,26,l.col,7);if(r===y&&px<x*S+30&&px+l.w>x*S+10)hit=true;});});
    g.text("🐥",x*S+S/2,y*S+S/2+2,28,"#000");a.info(a.T("score")+" "+score);if(hit)a.over("lose",score);});
});
