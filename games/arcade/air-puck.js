FXA.reg("air-puck",function(a){
  var g=a.canvas(320,420),me={x:160,y:370},ai={x:160,y:50},p={x:160,y:260,vx:0,vy:0},s=0,o=0,prev={x:160,y:370};
  function mv(q){me.x=Math.max(22,Math.min(298,q.x));me.y=Math.max(232,Math.min(398,q.y));}
  g.on("down",mv);g.on("move",mv);a.keys(function(k){var d={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[k];if(d)mv({x:me.x+d[0],y:me.y+d[1]});});
  function reset(y){p={x:160,y:y,vx:0,vy:0};}
  function hit(m,mvx,mvy){var dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);if(d<36&&d>0){var nx=dx/d,ny=dy/d,rv=(p.vx-mvx)*nx+(p.vy-mvy)*ny;if(rv<0){p.vx-=1.8*rv*nx;p.vy-=1.8*rv*ny;}p.x=m.x+nx*36;p.y=m.y+ny*36;}}
  a.loop(function(dt){if(!dt)return;var mvx=(me.x-prev.x)/dt,mvy=(me.y-prev.y)/dt;prev={x:me.x,y:me.y};
    var tx=p.y<215?p.x:160,ty=p.y<215&&p.vy<150?p.y-6:50,ox=ai.x,oy=ai.y;ai.x+=Math.max(-170*dt,Math.min(170*dt,tx-ai.x));ai.y+=Math.max(-170*dt,Math.min(170*dt,Math.min(188,ty)-ai.y));
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-.25*dt;p.vy*=1-.25*dt;hit(me,mvx,mvy);hit(ai,(ai.x-ox)/dt,(ai.y-oy)/dt);
    var sp=Math.hypot(p.vx,p.vy);if(sp>520){p.vx*=520/sp;p.vy*=520/sp;}
    if(p.x<14){p.x=14;p.vx=Math.abs(p.vx);}if(p.x>306){p.x=306;p.vx=-Math.abs(p.vx);}
    var mouth=Math.abs(p.x-160)<60;if(p.y<14){if(mouth){s++;reset(160);}else{p.y=14;p.vy=Math.abs(p.vy);}}if(p.y>406){if(mouth){o++;reset(260);}else{p.y=406;p.vy=-Math.abs(p.vy);}}
    if(s>=5)return a.over("win",s);if(o>=5)return a.over("lose",s);
    g.box(0,0,320,420,"#e0f2fe",14);g.box(0,209,320,3,"#38bdf8");g.box(100,0,120,6,"#ef4444");g.box(100,414,120,6,"#2563eb");g.dot(ai.x,ai.y,22,"#ef4444");g.dot(me.x,me.y,22,"#2563eb");g.dot(p.x,p.y,14,"#111827");a.info(s+" : "+o);});
});
