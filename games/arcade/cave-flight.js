FXA.reg("cave-flight",function(a){
  var g=a.canvas(320,300),y=150,v=0,up=false,seg=[],t=0,mid=150,go=false;
  for(var i=0;i<34;i++)seg.push({t:30,b:270});
  g.on("down",function(){up=go=true;});g.on("up",function(){up=false;});a.keys(function(k){if(k===" "||k==="ArrowUp"){go=true;v=-130;}});
  var shift=0;
  a.loop(function(dt){if(go){t+=dt;v+=(up?-420:420)*dt;v=Math.max(-200,Math.min(200,v));y+=v*dt;shift+=(130+t*3)*dt;
      while(shift>=10){shift-=10;seg.shift();mid=Math.max(80,Math.min(220,mid+a.rnd(31)-15));var h=Math.max(52,100-t);seg.push({t:mid-h,b:mid+h});}}
    g.box(0,0,320,300,"#292524");seg.forEach(function(s,i){g.box(i*10-shift,s.t,11,s.b-s.t,"#0c4a6e");});g.dot(70,y,8,"#fbbf24");g.box(56,y-3,8,6,"#ef4444",2);
    var s=seg[7];var score=Math.floor(t*10);a.info(go?a.T("score")+" "+score:"👆");if(go&&(y-7<s.t||y+7>s.b))a.over("lose",score);});
});
