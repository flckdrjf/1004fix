FXA.reg("dot-boxes",function(a){
  var N=4,S=70,P=20,g=a.canvas(N*S+2*P,N*S+2*P),E=[],own=[],busy=false;
  for(var y=0;y<=N;y++)for(var x=0;x<N;x++)E.push({h:1,x:x,y:y,on:0});for(y=0;y<N;y++)for(x=0;x<=N;x++)E.push({h:0,x:x,y:y,on:0});
  function H(x,y){return y*N+x;}function V(x,y){return N*(N+1)+y*(N+1)+x;}
  function sides(x,y){return[H(x,y),H(x,y+1),V(x,y),V(x+1,y)];}
  function count(x,y){return sides(x,y).filter(function(i){return E[i].on;}).length;}
  function draw(){g.box(0,0,g.w,g.h,"#f8fafc",10);for(var i=0;i<N*N;i++)if(own[i])g.box(P+i%N*S+6,P+(i/N|0)*S+6,S-12,S-12,own[i]===1?"#93c5fd":"#fca5a5",6);
    E.forEach(function(e){g.box(P+e.x*S-3,P+e.y*S-3,e.h?S+6:6,e.h?6:S+6,e.on?(e.on===1?"#2563eb":"#dc2626"):"#e2e8f0",3);});
    for(var y=0;y<=N;y++)for(var x=0;x<=N;x++)g.dot(P+x*S,P+y*S,6,"#0f172a");
    var m=own.filter(function(v){return v===1;}).length,c=own.filter(function(v){return v===2;}).length;a.info("🔵 "+m+" : "+c+" 🔴 · "+a.T(busy?"cpu":"you"));return[m,c];}
  function take(i,p){E[i].on=p;var got=false;for(var k=0;k<N*N;k++)if(!own[k]&&count(k%N,k/N|0)===4){own[k]=p;got=true;}return got;}
  function end(){if(E.every(function(e){return e.on;})){busy=false;var s=draw();a.over(s[0]>s[1]?"win":s[0]<s[1]?"lose":"draw",s[0]);return true;}return false;}
  function cpu(){var free=[];E.forEach(function(e,i){if(!e.on)free.push(i);});
    function near(i){var r=[];for(var k=0;k<N*N;k++)if(sides(k%N,k/N|0).indexOf(i)>=0)r.push(count(k%N,k/N|0));return r;}
    var pick=free.filter(function(i){return near(i).indexOf(3)>=0;});if(!pick.length)pick=free.filter(function(i){return near(i).every(function(c){return c<2;});});if(!pick.length)pick=free;
    var got=take(pick[a.rnd(pick.length)],2);if(end())return;if(got){draw();return a.later(cpu,450);}busy=false;draw();}
  g.on("down",function(p){if(busy)return;var best=-1,bd=24;E.forEach(function(e,i){if(e.on)return;var cx=P+e.x*S+(e.h?S/2:0),cy=P+e.y*S+(e.h?0:S/2),d=Math.abs(p.x-cx)+Math.abs(p.y-cy)*1;if(d<bd+16){bd=d-16;best=i;}});
    if(best<0)return;var got=take(best,1);if(end())return;if(!got){busy=true;a.later(cpu,450);}draw();});
  draw();
});
