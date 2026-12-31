FXA.reg("trail-duel",function(a){
  var N=32,S=10,g=a.canvas(320,320),grid={},me={x:8,y:16,d:[1,0]},ai={x:23,y:16,d:[-1,0]},next=me.d,acc=0,wins=0,round=1;
  function reset(){grid={};me={x:8,y:16,d:[1,0]};ai={x:23,y:16,d:[-1,0]};next=me.d;g.box(0,0,320,320,"#0f172a");mark(me,1);mark(ai,2);}
  function mark(p,c){grid[p.x+p.y*N]=c;g.box(p.x*S+1,p.y*S+1,S-2,S-2,c===1?"#22d3ee":"#fb7185",2);}
  function free(x,y){return x>=0&&x<N&&y>=0&&y<N&&!grid[x+y*N];}
  function turn(d){if(d[0]!==-me.d[0]||d[1]!==-me.d[1])next=d;}
  var from=null;g.on("down",function(p){from=p;});g.on("move",function(p){if(!from)return;var dx=p.x-from.x,dy=p.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;turn(Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1]);from=p;});g.on("up",function(){from=null;});
  a.keys(function(k){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d)turn(d);});
  function room(x,y){var seen={},st=[[x,y]],n=0;while(st.length&&n<200){var c=st.pop(),k=c[0]+c[1]*N;if(seen[k]||!free(c[0],c[1]))continue;seen[k]=1;n++;st.push([c[0]+1,c[1]],[c[0]-1,c[1]],[c[0],c[1]+1],[c[0],c[1]-1]);}return n;}
  function think(){var opts=[ai.d,[ai.d[1],ai.d[0]],[-ai.d[1],-ai.d[0]]],best=ai.d,bs=-1;opts.forEach(function(d,i){var s=room(ai.x+d[0],ai.y+d[1])*10+(i===0?5:0)+Math.random()*4;if(s>bs){bs=s;best=d;}});ai.d=best;}
  reset();var wait=1;
  a.loop(function(dt){a.info(round+" / 5 · "+a.T("score")+" "+wins);if(wait>0){wait-=dt;return;}if((acc+=dt)<.1)return;acc=0;me.d=next;think();
    var m={x:me.x+me.d[0],y:me.y+me.d[1]},e={x:ai.x+ai.d[0],y:ai.y+ai.d[1]},md=!free(m.x,m.y),ed=!free(e.x,e.y);if(m.x===e.x&&m.y===e.y)md=ed=true;
    if(md||ed){if(ed&&!md)wins++;if(++round>5){round=5;return a.over(wins>=3?"win":"lose",wins);}reset();wait=.8;return;}
    me.x=m.x;me.y=m.y;ai.x=e.x;ai.y=e.y;mark(me,1);mark(ai,2);});
});
