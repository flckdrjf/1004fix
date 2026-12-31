FXA.reg("maze-run",function(a){
  var N=13,S=24,g=a.canvas(N*S,N*S),m=[],p=N+1,end=N*(N-1)-2,t0=Date.now();
  for(var i=0;i<N*N;i++)m.push(1);
  (function dig(c){m[c]=0;a.shuffle([-2,2,-2*N,2*N]).forEach(function(d){var t=c+d,x=t%N,y=t/N|0;if(x>0&&y>0&&x<N-1&&y<N-1&&(Math.abs(d)!==2||y===(c/N|0))&&m[t]){m[c+d/2]=0;dig(t);}});})(p);
  function draw(){g.box(0,0,g.w,g.h,"#f1f5f9");for(var i=0;i<N*N;i++)if(m[i])g.box(i%N*S,(i/N|0)*S,S,S,"#334155");g.text("🏁",end%N*S+S/2,(end/N|0)*S+S/2,18,"#000");g.dot(p%N*S+S/2,(p/N|0)*S+S/2,9,"#ef4444");}
  function step(d){if(m[p+d])return;p+=d;draw();if(p===end)a.over("win",Math.round((Date.now()-t0)/1000));}
  var pad=a.grid(4,"pad");[["←",-1],["↑",-N],["↓",N],["→",1]].forEach(function(q){pad.appendChild(a.btn(q[0],function(){step(q[1]);},"sq"));});
  a.keys(function(k){var d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-N,ArrowDown:N}[k];if(d)step(d);});
  var from=null;g.on("down",function(q){from=q;});g.on("move",function(q){if(!from)return;var dx=q.x-from.x,dy=q.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;step(Math.abs(dx)>Math.abs(dy)?(dx>0?1:-1):(dy>0?N:-N));from=q;});g.on("up",function(){from=null;});
  draw();a.every(function(){a.info(Math.floor((Date.now()-t0)/1000)+" "+a.T("sec"));},250);
});
