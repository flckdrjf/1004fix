FXA.reg("flash-count",function(a){
  var g=a.canvas(320,260),round=0,score=0,n=0,busy=true,grid=a.grid(4),bs=[0,1,2,3].map(function(){var b=a.btn("",function(){if(busy)return;busy=true;if(+b.textContent===n)score++;else a.info("✕ → "+n);dots();a.later(next,800);},"sq");grid.appendChild(b);return b;});
  var pts=[];
  function dots(){g.box(0,0,320,260,"#0f172a",10);pts.forEach(function(p){g.dot(p.x,p.y,9,"#fde047");});}
  function next(){if(round>=10)return a.over("win",score);round++;n=4+a.rnd(4+round);pts=[];var tries=0;while(pts.length<n&&tries++<2000){var p={x:14+a.rnd(292),y:14+a.rnd(232)};if(pts.every(function(q){return Math.hypot(p.x-q.x,p.y-q.y)>22;}))pts.push(p);}n=pts.length;
    var set=[n];while(set.length<4){var c=n+a.rnd(7)-3;if(c>0&&set.indexOf(c)<0)set.push(c);}a.shuffle(set);bs.forEach(function(b){b.textContent="?";});busy=true;a.info(round+" / 10 · "+a.T("score")+" "+score);dots();
    a.later(function(){g.box(0,0,320,260,"#0f172a",10);g.text("?",160,130,64);set.forEach(function(v,i){bs[i].textContent=v;});busy=false;},700);}
  next();
});
