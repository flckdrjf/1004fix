FXA.reg("sum-ten",function(a){
  var W=8,H=10,S=40,g=a.canvas(W*S,H*S),v=[],from=null,to=null,score=0,left=90;
  for(var i=0;i<W*H;i++)v.push(1+a.rnd(9));
  function rect(){var x0=Math.min(from.x,to.x),x1=Math.max(from.x,to.x),y0=Math.min(from.y,to.y),y1=Math.max(from.y,to.y),r=[];for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)r.push(y*W+x);return r;}
  function sum(r){return r.reduce(function(s,i){return s+v[i];},0);}
  function draw(){g.box(0,0,g.w,g.h,"#f1f5f9",8);var r=from?rect():[],ok=r.length&&sum(r)===10;v.forEach(function(n,i){var x=i%W*S,y=(i/W|0)*S;if(r.indexOf(i)>=0)g.box(x+1,y+1,S-2,S-2,ok?"#86efac":"#fde68a",6);if(n){g.box(x+4,y+4,S-8,S-8,"#0f766e",6);g.text(String(n),x+S/2,y+S/2+1,18);}});a.info("= 10 · "+a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  function cell(p){return{x:Math.max(0,Math.min(W-1,p.x/S|0)),y:Math.max(0,Math.min(H-1,p.y/S|0))};}
  g.on("down",function(p){from=to=cell(p);draw();});g.on("move",function(p){if(from){to=cell(p);draw();}});g.on("up",function(){if(!from)return;var r=rect();if(sum(r)===10){r.forEach(function(i){if(v[i])score++;v[i]=0;});}from=null;draw();});
  draw();a.every(function(){left--;draw();if(left<=0)a.over("win",score);},1000);
});
