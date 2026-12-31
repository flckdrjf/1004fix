FXA.reg("cloud-jump",function(a){
  var g=a.canvas(320,420),x=160,y=300,v=-420,tx=160,pads=[{x:160,y:390}],height=0;
  for(var i=1;i<8;i++)pads.push({x:40+a.rnd(240),y:390-i*62});
  function mv(p){tx=p.x;}g.on("down",mv);g.on("move",mv);a.keys(function(k){if(k==="ArrowLeft")tx=Math.max(0,tx-50);if(k==="ArrowRight")tx=Math.min(320,tx+50);});
  a.loop(function(dt){x+=Math.max(-300*dt,Math.min(300*dt,tx-x));var oy=y;v+=800*dt;y+=v*dt;
    if(v>0)pads.forEach(function(p){if(oy+12<=p.y&&y+12>=p.y&&Math.abs(x-p.x)<38){y=p.y-12;v=-420;}});
    if(y<180){var d=180-y;y=180;height+=d;pads.forEach(function(p){p.y+=d;});}
    pads=pads.filter(function(p){return p.y<430;});
    while(pads.length<8){var top=Math.min.apply(null,pads.map(function(p){return p.y;}));pads.push({x:40+a.rnd(240),y:top-Math.min(100,58+height/150)});}
    var score=Math.floor(height/10);if(y>440)return a.over("lose",score);
    g.box(0,0,320,420,"#bae6fd");pads.forEach(function(p){g.box(p.x-30,p.y,60,12,"#fff",6);g.dot(p.x-14,p.y+2,9,"#fff");g.dot(p.x+10,p.y,11,"#fff");});
    g.dot(x,y,12,"#f97316");g.dot(x-4,y-3,2.5,"#111");g.dot(x+4,y-3,2.5,"#111");a.info(a.T("score")+" "+score);});
});
