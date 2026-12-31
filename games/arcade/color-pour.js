FXA.reg("color-pour",function(a){
  var level=1,tubes,sel=-1,moves=0,g=a.canvas(320,300),C=["#ef4444","#3b82f6","#22c55e","#facc15","#a855f7","#f97316","#14b8a6"];
  function top(t){return t[t.length-1];}
  function can(f,t){return f!==t&&tubes[f].length&&tubes[t].length<4&&(!tubes[t].length||top(tubes[t])===top(tubes[f]));}
  function solvable(s){var seen={},stack=[s],n=0;while(stack.length&&n<20000){var st=stack.pop(),key=st.map(function(t){return t.join("");}).sort().join("|");if(seen[key])continue;seen[key]=1;n++;
      if(st.every(function(t){return!t.length||t.length===4&&t.every(function(c){return c===t[0];});}))return true;
      for(var f=0;f<st.length;f++)for(var t=0;t<st.length;t++){var A=st[f],B=st[t];if(f===t||!A.length||B.length>=4||B.length&&top(B)!==top(A))continue;if(!B.length&&A.every(function(c){return c===A[0];}))continue;var nx=st.map(function(q){return q.slice();});var c=top(A);while(nx[f].length&&top(nx[f])===c&&nx[t].length<4)nx[t].push(nx[f].pop());stack.push(nx);}}
    return false;}
  function make(){var n=Math.min(2+level,7);do{var all=[];for(var c=0;c<n;c++)for(var i=0;i<4;i++)all.push(c);a.shuffle(all);tubes=[];for(c=0;c<n;c++)tubes.push(all.slice(c*4,c*4+4));tubes.push([],[]);}while(!solvable(tubes));sel=-1;start=JSON.stringify(tubes);}
  var start;
  function pos(i){var per=Math.ceil(tubes.length/2),r=i<per?0:1,n=r?tubes.length-per:per,k=r?i-per:i;return{x:160-n*32+k*64+32,y:r*150+10};}
  function draw(){g.box(0,0,320,300,"#0f172a",10);tubes.forEach(function(t,i){var p=pos(i),up=i===sel?-8:0;g.box(p.x-21,p.y+up+6,42,126,"#334155",14);t.forEach(function(c,k){g.box(p.x-17,p.y+up+100-k*29,34,28,C[c],k?3:11);g.text("●▲■★◆✚✿"[c],p.x,p.y+up+114-k*29,13,"#111");});});a.info("Lv."+level+" / 5 · "+moves);}
  function tap(i){if(sel<0){if(tubes[i].length)sel=i;}else{if(can(sel,i)){var c=top(tubes[sel]);while(tubes[sel].length&&top(tubes[sel])===c&&tubes[i].length<4)tubes[i].push(tubes[sel].pop());moves++;}sel=-1;}draw();
    if(tubes.every(function(t){return!t.length||t.length===4&&t.every(function(c){return c===t[0];});})){if(++level>5){level=5;return a.over("win",moves);}make();a.later(draw,500);}}
  g.on("down",function(q){for(var i=0;i<tubes.length;i++){var p=pos(i);if(Math.abs(q.x-p.x)<30&&q.y>p.y-5&&q.y<p.y+140)return tap(i);}});
  a.add(a.btn("↺",function(){tubes=JSON.parse(start);sel=-1;draw();},"btn ghost"));make();draw();
});
