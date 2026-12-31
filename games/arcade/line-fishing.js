FXA.reg("line-fishing",function(a){
  var g=a.canvas(320,400),fish=[],hx=160,hy=40,state=0,caught=null,score=0,left=60;
  for(var i=0;i<7;i++)fish.push(make(i));
  function make(i){var big=Math.random()<.25;return{y:110+i*40,x:a.rnd(320),v:(big?95:45+a.rnd(45))*(Math.random()<.5?-1:1),big:big,junk:!big&&Math.random()<.2};}
  g.on("down",function(p){if(state===0){hx=Math.max(20,Math.min(300,p.x));state=1;}else if(state===1)state=2;});
  a.loop(function(dt){if(state===1){hy+=170*dt;if(hy>390)state=2;}if(state===2){hy-=(caught&&caught.big?110:220)*dt;if(hy<=40){hy=40;state=0;if(caught){score=Math.max(0,score+(caught.junk?-2:caught.big?3:1));caught=null;}}}
    fish.forEach(function(f,i){f.x+=f.v*dt;if(f.x<-30)f.x=350;if(f.x>350)f.x=-30;if(state&&!caught&&Math.abs(f.x-hx)<18&&Math.abs(f.y-hy)<14){caught=f;fish[i]=make(i);state=2;}});
    g.box(0,0,320,400,"#0369a1");g.box(0,0,320,60,"#bae6fd");g.strokeStyle="#fff";g.lineWidth=1;g.beginPath();g.moveTo(hx,0);g.lineTo(hx,hy);g.stroke();
    function icon(f){return f.junk?"🥾":f.big?"🐠":"🐟";}
    fish.forEach(function(f){g.text(icon(f),f.x,f.y,f.big?30:24,"#000");});g.text(caught?icon(caught):"🪝",hx,hy+8,22,"#000");a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);});
  a.every(function(){if(--left<=0)a.over("win",score);},1000);
});
