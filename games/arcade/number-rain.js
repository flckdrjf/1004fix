FXA.reg("number-rain",function(a){
  var g=a.canvas(320,300),drops=[],typed="",score=0,life=3,spawn=0;
  var pad=a.grid(5,"pad");for(var n=0;n<10;n++)(function(n){pad.appendChild(a.btn(String(n),function(){put(n);},"sq"));})(n);
  function put(n){typed=(typed+n).slice(-3);var i=drops.findIndex(function(d){return typed.slice(-d.t.length)===d.t;});if(i>=0){drops.splice(i,1);score++;typed="";}}
  a.keys(function(k){if(k>="0"&&k<="9")put(k);});
  a.loop(function(dt){if((spawn-=dt)<0){spawn=Math.max(.8,2.1-score/25);drops.push({t:String(score<10?a.rnd(10):score<30?10+a.rnd(90):100+a.rnd(900)),x:30+a.rnd(260),y:-10});}
    drops.forEach(function(d){d.y+=(32+score*1.2)*dt;});drops=drops.filter(function(d){if(d.y>290){life--;return false;}return true;});if(life<=0)return a.over("lose",score);
    g.box(0,0,320,300,"#0c1445",10);drops.forEach(function(d){g.dot(d.x,d.y,19,"#38bdf8");g.text(d.t,d.x,d.y,17,"#082f49");});g.text(typed,160,284,18);a.info(a.T("score")+" "+score+" · ♥ "+life);});
});
