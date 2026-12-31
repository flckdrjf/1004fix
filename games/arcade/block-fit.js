FXA.reg("block-fit",function(a){
  var N=8,S=40,g=a.canvas(N*S,N*S+100),b=[],hand=[],sel=0,score=0;
  var P=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]]];
  for(var i=0;i<N*N;i++)b.push(0);
  function fits(p,x,y){return p.every(function(c){var X=x+c[0],Y=y+c[1];return X>=0&&X<N&&Y>=0&&Y<N&&!b[Y*N+X];});}
  function deal(){hand=[0,1,2].map(function(){return{p:P[a.rnd(P.length)],c:"hsl("+a.rnd(360)+",70%,60%)"};});sel=0;}
  function draw(){g.box(0,0,g.w,g.h,"#1e293b",10);b.forEach(function(v,i){g.box(i%N*S+2,(i/N|0)*S+2,S-4,S-4,v||"#334155",6);});hand.forEach(function(h,k){if(!h)return;var ox=20+k*105;if(k===sel)g.box(ox-12,326,90,90,"#475569",10);h.p.forEach(function(c){g.box(ox+c[0]*22,338+c[1]*22,20,20,h.c,4);});});a.info(a.T("score")+" "+score);}
  function stuck(){return!hand.some(function(h){if(!h)return false;for(var i=0;i<N*N;i++)if(fits(h.p,i%N,i/N|0))return true;return false;});}
  function place(x,y){var h=hand[sel];if(!h||!fits(h.p,x,y))return;h.p.forEach(function(c){b[(y+c[1])*N+x+c[0]]=h.c;});score+=h.p.length;hand[sel]=null;
    var lines=[];for(var i=0;i<N;i++){var r=[],c=[];for(var j=0;j<N;j++){r.push(i*N+j);c.push(j*N+i);}[r,c].forEach(function(l){if(l.every(function(k){return b[k];}))lines.push(l);});}
    lines.forEach(function(l){l.forEach(function(k){b[k]=0;});});score+=lines.length*lines.length*10;
    if(hand.every(function(h){return!h;}))deal();else sel=hand.findIndex(Boolean);draw();if(stuck())a.over("lose",score);}
  g.on("down",function(p){if(p.y>=320){var k=Math.min(2,p.x/107|0);if(hand[k]){sel=k;draw();}return;}place(p.x/S|0,p.y/S|0);});
  deal();draw();
});
