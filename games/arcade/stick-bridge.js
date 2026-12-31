FXA.reg("stick-bridge",function(a){
  var g=a.canvas(320,300),score=0,w1=50,gap,w2,len=0,grow=false,phase=0,ang=0,hx=0;
  function next(){gap=30+a.rnd(150);w2=22+a.rnd(46);len=0;ang=0;phase=0;hx=w1-12;}
  g.on("down",function(){if(phase===0){grow=true;}});g.on("up",function(){if(grow){grow=false;phase=1;}});
  a.keys(function(k){if(k===" "&&phase===0){if(grow){grow=false;phase=1;}else grow=true;}});
  next();
  a.loop(function(dt){if(grow)len=Math.min(240,len+170*dt);
    if(phase===1){ang+=4*dt;if(ang>=1.5708){ang=1.5708;phase=2;}}
    else if(phase===2){var ok=len>=gap&&len<=gap+w2,goal=ok?w1+gap+w2-12:w1+len;hx+=160*dt;if(hx>=goal){if(!ok)return a.over("lose",score);score++;w1=w2;next();}}
    g.box(0,0,320,300,"#fde68a");g.box(0,200,w1,100,"#44403c");g.box(w1+gap,200,w2,100,"#44403c");g.box(w1+gap+w2/2-3,200,6,5,"#ef4444");
    g.strokeStyle="#7c2d12";g.lineWidth=4;g.beginPath();g.moveTo(w1,200);g.lineTo(w1+Math.sin(ang)*len,200-Math.cos(ang)*len);g.stroke();g.box(hx-8,180,16,20,"#2563eb",5);
    a.info(a.T("score")+" "+score+(phase===0&&!len?" · 👆⏳":""));});
});
