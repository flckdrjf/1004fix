FXA.reg("spot-kick",function(a){
  var g=a.canvas(320,300),score=0,n=0,ball=null,keeper=160,kt=160,t=0,msg="";
  g.on("down",function(p){if(ball||p.y>190)return;ball={x:160,y:265,tx:Math.max(20,Math.min(300,p.x+a.rnd(25)-12)),ty:p.y,p:0};
    var guess=Math.random();kt=guess<.45?ball.tx+a.rnd(70)-35:[65,160,255][a.rnd(3)];msg="";});
  a.loop(function(dt){if(ball){ball.p+=dt*2.1;keeper+=Math.max(-230*dt,Math.min(230*dt,kt-keeper));
      if(ball.p>=1){var out=ball.tx<45||ball.tx>275||ball.ty<55,save=Math.abs(ball.tx-keeper)<34&&ball.ty>85;msg=out||save?"❌":"⚽";if(!out&&!save)score++;ball=null;n++;a.later(function(){keeper=160;},300);if(n>=10)a.over("win",score);}}
    g.box(0,0,320,300,"#16a34a");g.box(40,50,240,5,"#fff");g.box(40,50,5,140,"#fff");g.box(275,50,5,140,"#fff");
    g.box(keeper-22,130,44,60,"#f59e0b",10);g.dot(keeper,118,13,"#fde68a");
    var x=160,y=265,r=12;if(ball){x=160+(ball.tx-160)*ball.p;y=265+(ball.ty-265)*ball.p;r=12-ball.p*5;}g.dot(x,y,r,"#fff");g.dot(x,y,r*.4,"#111");
    g.text(msg,160,30,28,"#fff");a.info(a.T("score")+" "+score+" · "+n+" / 10");});
});
