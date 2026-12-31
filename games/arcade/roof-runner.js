FXA.reg("roof-runner",function(a){
  var g=a.canvas(320,260),y=200,v=0,jumps=0,obs=[],t=0,next=300;
  function jump(){if(jumps<2){v=-360;jumps++;}}
  g.on("down",jump);a.keys(function(k){if(k===" "||k==="ArrowUp")jump();});
  a.loop(function(dt){t+=dt;var sp=170+t*4;v+=1100*dt;y+=v*dt;if(y>=200){y=200;v=0;jumps=0;}
    if((next-=sp*dt)<0){next=190+a.rnd(160);obs.push({x:330,w:16+a.rnd(18),h:22+a.rnd(30)});}
    obs.forEach(function(o){o.x-=sp*dt;});obs=obs.filter(function(o){return o.x>-50;});
    var score=Math.floor(t*10);
    g.box(0,0,320,260,"#312e81");g.dot(260,50,20,"#fef9c3");g.box(0,214,320,46,"#0f172a");
    obs.forEach(function(o){g.box(o.x,214-o.h,o.w,o.h,"#f97316",4);});
    g.box(48,y-14,22,28,"#4ade80",7);g.dot(64,y-6,3,"#052e16");
    a.info(a.T("score")+" "+score);
    if(obs.some(function(o){return o.x<68&&o.x+o.w>50&&y+13>214-o.h;}))a.over("lose",score);});
});
