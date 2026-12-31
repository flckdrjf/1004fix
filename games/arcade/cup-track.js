FXA.reg("cup-track",function(a){
  var g=a.canvas(320,220),round=1,pos=[0,1,2],ball=1,state=0,swaps=[],cur=null,t=0,show=1.2;
  function X(p){return 60+p*100;}
  function begin(){pos=[0,1,2];ball=a.rnd(3);state=0;t=0;swaps=[];for(var i=0;i<4+round;i++){var x=a.rnd(3),y=(x+1+a.rnd(2))%3;swaps.push([x,y]);}cur=null;}
  g.on("down",function(p){if(state!==2)return;var k=Math.max(0,Math.min(2,(p.x-10)/100|0));var ok=pos[ball]===k;state=3;t=0;if(!ok)a.later(function(){a.over("lose",round-1);},300);else if(round>=8)a.over("win",8);else{round++;a.later(begin,900);}});
  begin();
  a.loop(function(dt){t+=dt;var dur=Math.max(.18,.5-round*.04),x=pos.map(X),lift=[0,0,0];
    if(state===0){lift[ball]=40;if(t>show){state=1;t=0;}}
    else if(state===1){if(!cur){if(!swaps.length){state=2;}else{cur=swaps.shift();t=0;}}
      if(cur){var k=Math.min(1,t/dur),i=pos.indexOf(cur[0]),j=pos.indexOf(cur[1]);x[i]=X(cur[0])+(X(cur[1])-X(cur[0]))*k;x[j]=X(cur[1])+(X(cur[0])-X(cur[1]))*k;lift[i]=Math.sin(k*Math.PI)*22;lift[j]=-Math.sin(k*Math.PI)*22;if(k>=1){pos[i]=cur[1];pos[j]=cur[0];cur=null;}}}
    else if(state===3)lift[ball]=40;
    g.box(0,0,320,220,"#065f46",10);if(state===0||state===3)g.dot(X(pos[ball]),160,13,"#fde047");
    for(var c=0;c<3;c++){g.box(x[c]-30,100-lift[c],60,72,"#dc2626",12);g.box(x[c]-34,162-lift[c],68,10,"#991b1b",4);}
    a.info("Lv."+round+" / 8"+(state===2?" · 👆":""));});
});
