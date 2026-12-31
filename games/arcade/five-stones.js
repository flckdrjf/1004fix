FXA.reg("five-stones",function(a){
  var N=13,S=26,g=a.canvas(N*S,N*S),b=[],busy=false,lastm=-1;for(var i=0;i<N*N;i++)b.push(0);
  function run(i,p,dx,dy){var n=0,x=i%N+dx,y=(i/N|0)+dy;while(x>=0&&x<N&&y>=0&&y<N&&b[y*N+x]===p){n++;x+=dx;y+=dy;}var open=x>=0&&x<N&&y>=0&&y<N&&!b[y*N+x];return[n,open];}
  function shape(i,p){return[[1,0],[0,1],[1,1],[1,-1]].map(function(d){var f=run(i,p,d[0],d[1]),r=run(i,p,-d[0],-d[1]);return[1+f[0]+r[0],(f[1]?1:0)+(r[1]?1:0)];});}
  function value(i,p){return shape(i,p).reduce(function(s,v){var n=v[0],o=v[1];if(n>=5)return s+1e6;if(!o)return s;return s+Math.pow(12,n)*(o===2?3:1);},0);}
  function draw(){g.box(0,0,g.w,g.h,"#e7bd73",8);g.strokeStyle="#7c5a24";g.beginPath();for(var i=0;i<N;i++){var p=i*S+S/2;g.moveTo(S/2,p);g.lineTo(g.w-S/2,p);g.moveTo(p,S/2);g.lineTo(p,g.h-S/2);}g.stroke();
    for(i=0;i<N*N;i++)if(b[i]){g.dot(i%N*S+S/2,(i/N|0)*S+S/2,11,b[i]===1?"#111":"#fff");if(i===lastm)g.dot(i%N*S+S/2,(i/N|0)*S+S/2,3,"#ef4444");}}
  function play(i,p){b[i]=p;lastm=i;draw();if(shape(i,p).some(function(v){return v[0]>=5;})){a.over(p===1?"win":"lose",null);return true;}if(b.every(Boolean)){a.over("draw",null);return true;}return false;}
  function cpu(){var best=0,bs=-1;for(var i=0;i<N*N;i++){if(b[i])continue;var x=i%N,y=i/N|0,s=value(i,2)*1.15+value(i,1)+(12-Math.abs(x-6)-Math.abs(y-6))+Math.random();if(s>bs){bs=s;best=i;}}
    if(!play(best,2)){busy=false;a.info("⚫ "+a.T("you"));}}
  g.on("down",function(p){var x=p.x/S|0,y=p.y/S|0,i=y*N+x;if(busy||x<0||x>=N||y<0||y>=N||b[i])return;if(play(i,1))return;busy=true;a.info("⚪ "+a.T("cpu"));a.later(cpu,400);});
  draw();a.info("⚫ "+a.T("you"));
});
