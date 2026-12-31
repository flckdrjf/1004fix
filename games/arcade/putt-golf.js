FXA.reg("putt-golf",function(a){
  var g=a.canvas(320,420),hole=1,strokes=0,b,h,walls,v={x:0,y:0},from=null,aim=null;
  function make(){b={x:40+a.rnd(240),y:370};h={x:40+a.rnd(240),y:50};v={x:0,y:0};walls=[];for(var i=0;i<Math.min(1+Math.floor(hole/2),4);i++)walls.push({x:a.rnd(200),y:100+i*55,w:80+a.rnd(60),h:14});}
  g.on("down",function(p){if(Math.hypot(v.x,v.y)<4)from=aim=p;});g.on("move",function(p){if(from)aim=p;});
  g.on("up",function(p){if(!from)return;var dx=from.x-p.x,dy=from.y-p.y;from=null;if(Math.hypot(dx,dy)<8)return;var k=Math.min(1,150/Math.hypot(dx,dy))*4.2;v={x:dx*k,y:dy*k};strokes++;});
  make();
  a.loop(function(dt){var sp=Math.hypot(v.x,v.y);
    if(sp>0){var ox=b.x,oy=b.y;b.x+=v.x*dt;b.y+=v.y*dt;var f=Math.max(0,1-dt*(sp<60?2.6:1.1));v.x*=f;v.y*=f;if(Math.hypot(v.x,v.y)<4)v={x:0,y:0};
      if(b.x<8){v.x=Math.abs(v.x);b.x=8;}if(b.x>312){v.x=-Math.abs(v.x);b.x=312;}if(b.y<8){v.y=Math.abs(v.y);b.y=8;}if(b.y>412){v.y=-Math.abs(v.y);b.y=412;}
      walls.forEach(function(w){if(b.x>w.x-6&&b.x<w.x+w.w+6&&b.y>w.y-6&&b.y<w.y+w.h+6){if(oy<=w.y-6||oy>=w.y+w.h+6)v.y=-v.y;else v.x=-v.x;b.x=ox;b.y=oy;}});
      if(Math.hypot(b.x-h.x,b.y-h.y)<12&&Math.hypot(v.x,v.y)<330){if(++hole>6){a.over("win",strokes);}else make();}}
    g.box(0,0,320,420,"#15803d");walls.forEach(function(w){g.box(w.x,w.y,w.w,w.h,"#d6d3d1",4);});g.dot(h.x,h.y,11,"#052e16");g.text("⛳",h.x+8,h.y-14,20,"#000");g.dot(b.x,b.y,7,"#fff");
    if(from){g.strokeStyle="#fde047";g.lineWidth=3;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x+(from.x-aim.x)*.7,b.y+(from.y-aim.y)*.7);g.stroke();}
    a.info(Math.min(hole,6)+" / 6 · "+strokes);});
});
