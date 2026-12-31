FXA.reg("car-exit",function(a){
  var N=6,S=52,g=a.canvas(N*S,N*S),cars,moves=0,level=1,sel=null;
  function occ(skip){var o={};cars.forEach(function(c){if(c===skip)return;for(var i=0;i<c.len;i++)o[(c.y+(c.h?0:i))*N+c.x+(c.h?i:0)]=1;});return o;}
  function range(c){var o=occ(c),lo=c.h?c.x:c.y,hi=lo;function free(p){return!o[c.h?c.y*N+p:p*N+c.x];}while(lo>0&&free(lo-1))lo--;while(hi+c.len<N&&free(hi+c.len))hi++;return[lo,hi];}
  function enc(){return cars.map(function(c){return c.h?c.x:c.y;}).join("");}
  function set(s){cars.forEach(function(c,i){if(c.h)c.x=+s[i];else c.y=+s[i];});}
  /* 무작위로 차를 놓고 너비우선 탐색으로 실제 풀이 수를 잽니다. */
  function solve(){var start=enc(),q=[start],dist={};dist[start]=0;for(var i=0;i<q.length&&q.length<6000;i++){set(q[i]);if(cars[0].x===4){set(start);return dist[q[i]];}var cur=q[i];for(var k=0;k<cars.length;k++){var c=cars[k],r=range(c),at=c.h?c.x:c.y;for(var p=r[0];p<=r[1];p++){if(p===at)continue;var s=cur.slice(0,k)+p+cur.slice(k+1);if(!(s in dist)){dist[s]=dist[cur]+1;q.push(s);}}}}set(start);return-1;}
  function make(){var want=Math.min(2+level,7),best=null,bs=-1;for(var t=0;t<300&&bs<want;t++){cars=[{x:0,y:2,len:2,h:true,c:"#ef4444"}];for(var k=0;k<40&&cars.length<9;k++){var h=Math.random()<.45,len=Math.random()<.25?3:2,c={x:a.rnd(h?N-len+1:N),y:a.rnd(h?N:N-len+1),len:len,h:h,c:"hsl("+(90+a.rnd(200))+",55%,55%)"};if(h&&c.y===2)continue;var o=occ(),ok=true;for(var i=0;i<len;i++)if(o[(c.y+(h?0:i))*N+c.x+(h?i:0)])ok=false;if(ok)cars.push(c);}var d=solve();if(d>bs){bs=d;best=cars.map(function(c){return Object.assign({},c);});}}cars=best;sel=null;}
  function draw(){g.box(0,0,g.w,g.h,"#334155",8);g.box(N*S-6,2*S,6,S,"#22c55e");cars.forEach(function(c,i){var x=c.x*S+4,y=c.y*S+4,w=(c.h?c.len:1)*S-8,h=(c.h?1:c.len)*S-8;g.box(x,y,w,h,c.c,10);if(c===sel){g.strokeStyle="#fff";g.lineWidth=3;g.strokeRect(x,y,w,h);}if(!i)g.text("▶",x+w/2,y+h/2,20);});a.info("Lv."+level+" / 5 · "+moves);}
  function move(c,p){var r=range(c),at=c.h?c.x:c.y;p=Math.max(r[0],Math.min(r[1],p));if(p===at)return;if(c.h)c.x=p;else c.y=p;moves++;draw();if(cars[0].x===4){if(++level>5){level=5;return a.over("win",moves);}make();a.later(draw,500);}}
  var from=null;g.on("down",function(p){var x=p.x/S|0,y=p.y/S|0;var hit=cars.find(function(c){return c.h?c.y===y&&x>=c.x&&x<c.x+c.len:c.x===x&&y>=c.y&&y<c.y+c.len;});
    if(hit){sel=hit;from=p;draw();}else if(sel){from=null;move(sel,sel.h?(x<sel.x?x:x-sel.len+1):(y<sel.y?y:y-sel.len+1));}});
  g.on("up",function(p){if(!from||!sel)return;var d=Math.round((sel.h?p.x-from.x:p.y-from.y)/S);from=null;if(d)move(sel,(sel.h?sel.x:sel.y)+d);});
  make();draw();
});
