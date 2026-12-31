FXA.reg("gauge-stop",function(a){
  var g=a.canvas(320,160),x=0,dir=1,score=0,level=0,zx,zw;
  function place(){zw=Math.max(14,70-level*4);zx=20+a.rnd(280-zw);}
  function hit(){if(x>=zx&&x<=zx+zw){level++;score+=Math.abs(x-(zx+zw/2))<zw/6?3:1;place();}else a.over("lose",score);}
  g.on("down",hit);a.keys(function(k){if(k===" ")hit();});place();
  a.loop(function(dt){x+=dir*(150+level*22)*dt;if(x>300){x=300;dir=-1;}if(x<0){x=0;dir=1;}
    g.box(0,0,320,160,"#111827",10);g.box(10,60,300,40,"#374151",8);g.box(10+zx,60,zw,40,"#22c55e");g.box(10+zx+zw/2-zw/12,60,zw/6,40,"#fde047");g.box(8+x,48,5,64,"#fff",2);a.info(a.T("score")+" "+score);});
});
