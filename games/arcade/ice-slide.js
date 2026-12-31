FXA.reg("ice-slide",function(a){
  var N=9,S=36,g=a.canvas(N*S,N*S),level=1,moves=0,rock,pos,goal,begin,D=[[-1,0],[1,0],[0,-1],[0,1]];
  function slide(p,d){var x=p%N,y=p/N|0;for(;;){var X=x+d[0],Y=y+d[1];if(X<0||Y<0||X>=N||Y>=N||rock[Y*N+X])break;x=X;y=Y;}return y*N+x;}
  function make(){var want=Math.min(3+level,8);for(var t=0;t<500;t++){rock={};for(var i=0;i<13;i++)rock[a.rnd(N*N)]=1;pos=a.rnd(N*N);if(rock[pos])continue;var dist={},q=[pos];dist[pos]=0;var found=null;for(i=0;i<q.length;i++){D.forEach(function(d){var n=slide(q[i],d);if(dist[n]===undefined){dist[n]=dist[q[i]]+1;q.push(n);if(dist[n]===want&&found===null)found=n;}});}
      if(found!==null){goal=found;break;}goal=q[q.length-1];}begin=pos;}
  function draw(){g.box(0,0,g.w,g.h,"#e0f2fe",8);for(var i=0;i<N*N;i++){var x=i%N*S,y=(i/N|0)*S;g.strokeStyle="#bae6fd";g.strokeRect(x,y,S,S);if(rock[i])g.box(x+3,y+3,S-6,S-6,"#64748b",9);}g.text("🏁",goal%N*S+S/2,(goal/N|0)*S+S/2,22,"#000");g.text("🐧",pos%N*S+S/2,(pos/N|0)*S+S/2+1,25,"#000");a.info("Lv."+level+" / 5 · "+moves);}
  function mv(k){var n=slide(pos,D[k]);if(n===pos)return;pos=n;moves++;draw();if(pos===goal){if(++level>5){level=5;return a.over("win",moves);}a.later(function(){make();draw();},500);}}
  var pad=a.grid(5,"pad");["←","→","↑","↓"].forEach(function(s,k){pad.appendChild(a.btn(s,function(){mv(k);},"sq"));});pad.appendChild(a.btn("↺",function(){pos=begin;draw();},"sq"));
  a.keys(function(k){var i=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].indexOf(k);if(i>=0)mv(i);});
  var from=null;g.on("down",function(p){from=p;});g.on("up",function(p){if(!from)return;var dx=p.x-from.x,dy=p.y-from.y;from=null;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;mv(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2));});
  make();draw();
});
