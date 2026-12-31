FXA.reg("zigzag-road",function(a){
  var g=a.canvas(320,420),path=[],x=160,dir=1,score=0,t=0,go=false,cx=160;
  for(var i=0;i<60;i++)add();
  function add(){var last=path.length?path[path.length-1]:{x:160,d:1,n:8};var n=last.n-1,d=last.d;if(n<=0){d=-d;n=3+a.rnd(5);}var nx=last.x+d*14;if(nx<60||nx>260){d=-d;nx=last.x+d*14;n=4;}path.push({x:path.length?nx:160,d:d,n:n});}
  function turn(){if(!go){go=true;return;}dir=-dir;}
  g.on("down",turn);a.keys(function(k){if(k===" "||k==="ArrowLeft"||k==="ArrowRight")turn();});
  var off=0;
  a.loop(function(dt){if(go){var sp=85+Math.min(t,60)*1.2;t+=dt;off+=sp*dt;x+=dir*sp*dt;while(off>=14){off-=14;path.shift();add();score++;}}
    g.box(0,0,320,420,"#312e81");path.forEach(function(p,i){g.box(p.x-27,320-(i-4)*14+off,54,15,"#c7d2fe");});g.dot(x,320,9,"#f59e0b");
    a.info(go?a.T("score")+" "+score:"👆");var k=4+Math.floor((off+7)/14),p=path[k],q=path[k+1];var mid=p.x+(q.x-p.x)*(off/14);if(go&&Math.abs(x-mid)>34)a.over("lose",score);});
});
