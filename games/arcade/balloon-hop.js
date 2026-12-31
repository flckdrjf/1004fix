FXA.reg("balloon-hop",function(a){
  var g=a.canvas(320,420),y=200,v=0,score=0,gates=[],go=false,dist=999;
  function hop(){go=true;v=-250;}
  g.on("down",hop);a.keys(function(k){if(k===" "||k==="ArrowUp")hop();});
  a.loop(function(dt){
    if(go){v+=760*dt;y+=v*dt;var sp=110+Math.min(score,30)*3;dist+=sp*dt;
      if(dist>175){dist=0;gates.push({x:330,h:50+a.rnd(200),gap:Math.max(108,150-score*2),done:false});}
      gates.forEach(function(p){p.x-=sp*dt;if(!p.done&&p.x+46<80){p.done=true;score++;}});
      gates=gates.filter(function(p){return p.x>-60;});
      var hit=y>410||y<-10||gates.some(function(p){return 80+11>p.x&&80-11<p.x+46&&(y-13<p.h||y+13>p.h+p.gap);});
      if(hit)return a.over("lose",score);}
    g.box(0,0,320,420,"#7dd3fc");g.dot(250,60,24,"#fde68a");
    gates.forEach(function(p){g.box(p.x,-10,46,p.h+10,"#64748b",10);g.box(p.x,p.h+p.gap,46,430-p.h-p.gap,"#64748b",10);});
    g.dot(80,y-4,15,"#f43f5e");g.strokeStyle="#475569";g.beginPath();g.moveTo(80,y+11);g.lineTo(80,y+17);g.stroke();g.box(75,y+16,10,7,"#92400e",2);
    g.text(String(score),160,40,30,"#0f172a");if(!go)g.text("👆",160,260,44);
  });
});
