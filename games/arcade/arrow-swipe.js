FXA.reg("arrow-swipe",function(a){
  var g=a.canvas(320,320),dir=0,rev=false,score=0,left=30,from=null,D=["→","↓","←","↑"];
  function next(){dir=a.rnd(4);rev=score>4&&Math.random()<.3;draw();}
  function draw(){g.box(0,0,320,320,rev?"#7f1d1d":"#1e3a8a",18);g.text(D[dir],160,150,150);if(rev)g.text("⇄",160,270,40,"#fecaca");a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  function answer(d){if(d===(rev?(dir+2)%4:dir))score++;else left=Math.max(1,left-2);next();}
  g.on("down",function(p){from=p;});g.on("up",function(p){if(!from)return;var dx=p.x-from.x,dy=p.y-from.y;from=null;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;answer(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3));});
  a.keys(function(k){var d={ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3}[k];if(d!==undefined)answer(d);});
  next();a.every(function(){left--;draw();if(left<=0)a.over("win",score);},1000);
});
