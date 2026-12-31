FXA.reg("mirror-light",function(a){
  /* 빛이 지나갈 길을 먼저 만들고 거울을 무작위로 돌려 놓으므로 항상 풀 수 있습니다. */
  var N=6,S=52,g=a.canvas(N*S,N*S),level=1,moves=0,mir,start,end;
  function trace(){var x=0,y=start,dx=1,dy=0,path=[[-1,start]],seen=0;while(x>=0&&x<N&&y>=0&&y<N&&seen++<100){path.push([x,y]);var m=mir[y*N+x];if(m!==undefined){var t=dx;if(m===0){dx=-dy;dy=-t;}else{dx=dy;dy=t;}}x+=dx;y+=dy;}path.push([x,y]);return{path:path,ok:x===N&&y===end};}
  function make(){var want=Math.min(2+level,7);for(var t=0;t<5000;t++){mir={};start=a.rnd(N);var x=0,y=start,dx=1,dy=0,n=0,used={},ok=true;
      while(x>=0&&x<N&&y>=0&&y<N){var k=y*N+x;if(used[k]){ok=false;break;}used[k]=1;if(n<want&&Math.random()<.4){var m=a.rnd(2),tx=dx;if(m===0){dx=-dy;dy=-tx;}else{dx=dy;dy=tx;}mir[k]=m;n++;}x+=dx;y+=dy;}
      if(ok&&x===N&&n===want){end=y;break;}}
    var extra=level;while(extra>0){var c=a.rnd(N*N);if(mir[c]===undefined){mir[c]=a.rnd(2);extra--;}}
    var keys=Object.keys(mir);do{keys.forEach(function(k){mir[k]=a.rnd(2);});}while(trace().ok);}
  function draw(){g.box(0,0,g.w,g.h,"#0f172a",8);for(var i=0;i<N*N;i++)g.box(i%N*S+2,(i/N|0)*S+2,S-4,S-4,"#1e293b",6);var r=trace();
    g.strokeStyle=r.ok?"#4ade80":"#fde047";g.lineWidth=4;g.beginPath();r.path.forEach(function(p,i){var px=p[0]*S+S/2,py=p[1]*S+S/2;if(i)g.lineTo(px,py);else g.moveTo(0,py);});g.stroke();
    Object.keys(mir).forEach(function(k){var x=k%N*S,y=(k/N|0)*S;g.strokeStyle="#7dd3fc";g.lineWidth=6;g.beginPath();if(mir[k]===0){g.moveTo(x+10,y+S-10);g.lineTo(x+S-10,y+10);}else{g.moveTo(x+10,y+10);g.lineTo(x+S-10,y+S-10);}g.stroke();});
    g.dot(6,start*S+S/2,7,"#f59e0b");g.dot(N*S-7,end*S+S/2,9,r.ok?"#4ade80":"#f43f5e");a.info("Lv."+level+" / 5 · "+moves);return r.ok;}
  g.on("down",function(p){var k=(p.y/S|0)*N+(p.x/S|0);if(mir[k]===undefined||trace().ok)return;mir[k]^=1;moves++;if(draw()){if(++level>5){level=5;return a.over("win",moves);}a.later(function(){make();draw();},700);}});
  make();draw();
});
