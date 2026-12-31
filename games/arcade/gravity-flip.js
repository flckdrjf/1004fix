FXA.reg("gravity-flip",function(a){
  var g=a.canvas(320,240),y=190,v=0,dir=1,obs=[],t=0,next=200;
  function flip(){if(y<=50||y>=190)dir=-dir;}
  g.on("down",flip);a.keys(function(k){if(k===" "||k==="ArrowUp"||k==="ArrowDown")flip();});
  a.loop(function(dt){t+=dt;var sp=150+t*4;v=dir*420;y=Math.max(50,Math.min(190,y+v*dt));
    if((next-=sp*dt)<0){next=170+a.rnd(120);obs.push({x:330,top:Math.random()<.5});}
    obs.forEach(function(o){o.x-=sp*dt;});obs=obs.filter(function(o){return o.x>-30;});
    var score=Math.floor(t*10);g.box(0,0,320,240,"#1e1b4b");g.box(0,30,320,8,"#818cf8");g.box(0,202,320,8,"#818cf8");
    obs.forEach(function(o){g.box(o.x,o.top?38:142,20,60,"#f43f5e",4);});g.box(50,y-12,24,24,"#a7f3d0",6);a.info(a.T("score")+" "+score);
    if(obs.some(function(o){return o.x<72&&o.x+20>52&&(o.top?y-10<98:y+10>142);}))a.over("lose",score);});
});
