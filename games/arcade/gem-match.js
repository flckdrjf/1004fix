FXA.reg("gem-match",function(a){
  var N=7,S=46,g=a.canvas(N*S,N*S),K=["●","▲","■","◆","★","✚"],C=["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7","#ec4899"],b=[],sel=-1,score=0,moves=25,busy=false;
  function runs(){var hit={};for(var i=0;i<N;i++){[[i*N,1],[i,N]].forEach(function(line){var s=0;for(var k=1;k<=N;k++){if(k<N&&b[line[0]+k*line[1]]===b[line[0]+s*line[1]])continue;if(k-s>=3)for(var m=s;m<k;m++)hit[line[0]+m*line[1]]=1;s=k;}});}return Object.keys(hit).map(Number);}
  function fill(){for(var x=0;x<N;x++){var col=[];for(var y=N-1;y>=0;y--)if(b[y*N+x]!=null)col.push(b[y*N+x]);for(y=N-1;y>=0;y--)b[y*N+x]=col.length?col.shift():a.rnd(6);}}
  function swap(i,j){var t=b[i];b[i]=b[j];b[j]=t;}
  function movable(){for(var i=0;i<N*N;i++){var x=i%N,list=[];if(x<N-1)list.push(i+1);if(i+N<N*N)list.push(i+N);for(var k=0;k<list.length;k++){swap(i,list[k]);var ok=runs().length;swap(i,list[k]);if(ok)return true;}}return false;}
  function fresh(){do{b=[];for(var i=0;i<N*N;i++)b.push(a.rnd(6));}while(runs().length||!movable());}
  function draw(){g.box(0,0,g.w,g.h,"#0f172a");for(var i=0;i<N*N;i++){var x=i%N*S,y=(i/N|0)*S;g.box(x+2,y+2,S-4,S-4,i===sel?"#64748b":"#1e293b",9);if(b[i]!=null)g.text(K[b[i]],x+S/2,y+S/2+1,27,C[b[i]]);}
    a.info(a.T("score")+" "+score+" · "+a.T("left")+" "+moves);}
  function cascade(chain){var h=runs();if(!h.length){busy=false;if(moves<=0)return a.over("win",score);if(!movable()){fresh();draw();}return;}
    h.forEach(function(i){b[i]=null;});score+=h.length*10*chain;draw();a.later(function(){fill();draw();a.later(function(){cascade(chain+1);},220);},180);}
  function choose(i){if(busy||moves<=0)return;
    if(sel<0){sel=i;return draw();}
    var d=Math.abs(sel%N-i%N)+Math.abs((sel/N|0)-(i/N|0));
    if(d!==1){sel=i===sel?-1:i;return draw();}
    var s=sel;sel=-1;swap(s,i);
    if(!runs().length){busy=true;draw();return a.later(function(){swap(s,i);busy=false;draw();},200);}
    moves--;busy=true;draw();a.later(function(){cascade(1);},150);}
  var from=null;
  function at(p){var x=p.x/S|0,y=p.y/S|0;return x>=0&&x<N&&y>=0&&y<N?y*N+x:-1;}
  g.on("down",function(p){from=p;var i=at(p);if(i>=0)choose(i);});
  g.on("up",function(p){if(!from||sel<0)return;var dx=p.x-from.x,dy=p.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<S/2)return;
    var x=sel%N,y=sel/N|0;if(Math.abs(dx)>Math.abs(dy))x+=dx>0?1:-1;else y+=dy>0?1:-1;if(x>=0&&x<N&&y>=0&&y<N)choose(y*N+x);from=null;});
  fresh();draw();
});
