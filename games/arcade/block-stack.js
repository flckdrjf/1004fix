FXA.reg("block-stack",function(a){
  var g=a.canvas(320,420),H=24,stack=[{x:80,w:160}],cur,dir=1,score=0;
  function next(){var w=stack[stack.length-1].w;dir=score%2?-1:1;cur={x:dir>0?0:320-w,w:w};}
  function drop(){var p=stack[stack.length-1],l=Math.max(p.x,cur.x),r=Math.min(p.x+p.w,cur.x+cur.w);
    if(r-l<=0)return a.over("lose",score);
    if(Math.abs(cur.x-p.x)<4){l=p.x;r=p.x+p.w;}
    stack.push({x:l,w:r-l});score++;next();}
  g.on("down",drop);a.keys(function(k){if(k===" "||k==="ArrowDown")drop();});next();
  a.loop(function(dt){
    var sp=130+Math.min(score,40)*5;cur.x+=dir*sp*dt;if(cur.x+cur.w>320){cur.x=320-cur.w;dir=-1;}if(cur.x<0){cur.x=0;dir=1;}
    g.box(0,0,320,420,"#1e1b4b");var cam=Math.max(0,stack.length-12)*H;
    stack.forEach(function(s,i){g.box(s.x,420-(i+1)*H+cam,s.w,H-2,"hsl("+(i*17+190)%360+",70%,60%)",3);});
    g.box(cur.x,420-(stack.length+1)*H+cam,cur.w,H-2,"#f8fafc",3);g.text(String(score),160,36,32);
  });
});
