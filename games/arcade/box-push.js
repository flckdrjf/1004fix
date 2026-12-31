FXA.reg("box-push",function(a){
  /* 직접 만든 레벨 생성: 목표에서 상자를 거꾸로 끌어 와 항상 풀 수 있습니다. */
  var N=8,S=40,level=1,moves=0,wall,box,goal,pos,g=a.canvas(N*S,N*S),D=[-N,N,-1,1];
  function make(){for(;;){wall=[];for(var i=0;i<N*N;i++){var x=i%N,y=i/N|0;wall.push(!x||!y||x===N-1||y===N-1||Math.random()<.1);}
    var floor=[];for(i=0;i<N*N;i++)if(!wall[i])floor.push(i);a.shuffle(floor);var n=Math.min(1+Math.ceil(level/2),4);
    goal=floor.slice(0,n);box=goal.slice();pos=floor[n];
    for(var k=0;k<600;k++){var d=D[a.rnd(4)],to=pos+d;if(wall[to]||box.indexOf(to)>=0)continue;var b=box.indexOf(pos-d);if(b>=0&&Math.random()<.8)box[b]=pos;pos=to;}
    if(box.filter(function(b){return goal.indexOf(b)<0;}).length===n)return;}}
  var start;function save(){start={box:box.slice(),pos:pos};}
  function draw(){for(var i=0;i<N*N;i++){var x=i%N*S,y=(i/N|0)*S;g.box(x,y,S,S,wall[i]?"#475569":"#e2e8f0");if(wall[i])g.box(x+3,y+3,S-6,S-6,"#64748b",5);}
    goal.forEach(function(i){g.dot(i%N*S+S/2,(i/N|0)*S+S/2,7,"#f43f5e");});
    box.forEach(function(i){g.box(i%N*S+4,(i/N|0)*S+4,S-8,S-8,goal.indexOf(i)>=0?"#22c55e":"#d97706",6);});
    g.dot(pos%N*S+S/2,(pos/N|0)*S+S/2,14,"#2563eb");a.info("Lv."+level+" / 8 · "+moves);}
  function step(d){var to=pos+d;if(wall[to])return;var b=box.indexOf(to);if(b>=0){if(wall[to+d]||box.indexOf(to+d)>=0)return;box[b]=to+d;}pos=to;moves++;draw();
    if(box.every(function(b){return goal.indexOf(b)>=0;})){if(++level>8)return a.over("win",moves);make();save();a.later(draw,300);}}
  var pad=a.grid(5,"pad");[["←",-1],["↑",-N],["↓",N],["→",1]].forEach(function(p){pad.appendChild(a.btn(p[0],function(){step(p[1]);},"sq"));});
  pad.appendChild(a.btn("↺",function(){box=start.box.slice();pos=start.pos;draw();},"sq"));
  a.keys(function(k){var d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-N,ArrowDown:N}[k];if(d)step(d);});
  var from=null;g.on("down",function(p){from=p;});g.on("up",function(p){if(!from)return;var dx=p.x-from.x,dy=p.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))>20)step(Math.abs(dx)>Math.abs(dy)?(dx>0?1:-1):(dy>0?N:-N));from=null;});
  make();save();draw();
});
