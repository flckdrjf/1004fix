FXA.reg("ten-pins",function(a){
  var g=a.canvas(320,420),pins,ball=null,x=160,t=0,frame=1,throwNo=0,total=0,spin=0;
  function rack(){pins=[];for(var r=0;r<4;r++)for(var i=0;i<=r;i++)pins.push({x:160+(i-r/2)*32,y:100-r*26,vx:0,vy:0,up:true});}
  function roll(){if(ball)return;ball={x:x,y:380,vx:(160-x)*.05+Math.random()*16-8,vy:-330,t:0};}
  var drag=false;g.on("down",function(p){if(!ball){drag=true;x=Math.max(60,Math.min(260,p.x));}});g.on("move",function(p){if(drag&&!ball)x=Math.max(60,Math.min(260,p.x));});g.on("up",function(p){if(drag){drag=false;roll();}});
  a.keys(function(k){if(ball)return;if(k==="ArrowLeft")x=Math.max(60,x-10);if(k==="ArrowRight")x=Math.min(260,x+10);if(k===" "||k==="ArrowUp")roll();});
  rack();
  a.loop(function(dt){if(ball){ball.t+=dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
      var movers=[ball].concat(pins.filter(function(p){return!p.up&&Math.hypot(p.vx,p.vy)>20;}));
      pins.forEach(function(p){if(p.up)movers.forEach(function(m){var d=Math.hypot(p.x-m.x,p.y-m.y),reach=m===ball?23:18;if(p.up&&d<reach){p.up=false;var k=(m===ball?230:140)/(d||1);p.vx=(p.x-m.x)*k+a.rnd(60)-30;p.vy=(p.y-m.y)*k-40;}});if(!p.up){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2*dt;p.vy*=1-2*dt;}});
      if(ball.t>2){var down=pins.filter(function(p){return!p.up&&!p.counted;});down.forEach(function(p){p.counted=true;});total+=down.length;throwNo++;var all=pins.every(function(p){return!p.up;});
        if(all&&throwNo===1)total+=10;ball=null;if(all||throwNo>=2){throwNo=0;frame++;if(frame>5){a.over("win",total);}rack();}else pins=pins.filter(function(p){return p.up;});}}
    g.box(0,0,320,420,"#1c1917");g.box(40,0,240,420,"#d6a35c");pins.forEach(function(p){if(p.up){g.dot(p.x,p.y,9,"#fff");g.dot(p.x,p.y,4,"#ef4444");}else if(!p.counted)g.dot(p.x,p.y,7,"#e7e5e4");});
    g.dot(ball?ball.x:x,ball?ball.y:380,14,"#1d4ed8");a.info(Math.min(frame,5)+" / 5 · "+a.T("score")+" "+total);});
});
