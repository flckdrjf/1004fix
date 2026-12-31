FXA.reg("color-link",function(a){
  var N=5,S=62,g=a.canvas(N*S,N*S),level=1,ends,paths,cur=-1,C=["#ef4444","#3b82f6","#22c55e","#f59e0b","#a855f7","#14b8a6"];
  function adj(i,j){return Math.abs(i%N-j%N)+Math.abs((i/N|0)-(j/N|0))===1;}
  /* 모든 칸을 지나는 긴 길을 무작위로 만든 뒤 잘라서 문제를 냅니다. */
  function make(){var h=[];for(var y=0;y<N;y++)for(var x=0;x<N;x++)h.push(y*N+(y%2?N-1-x:x));
    for(var k=0;k<600;k++){if(Math.random()<.5)h.reverse();var e=h[0],n=a.shuffle([e-1,e+1,e-N,e+N]).find(function(j){return j>=0&&j<N*N&&adj(e,j)&&j!==h[1];});if(n===undefined)continue;var at=h.indexOf(n);h=h.slice(0,at).reverse().concat(h.slice(at));}
    var parts=Math.min(3+Math.floor(level/2),6),lens=[],left=N*N;for(var i=0;i<parts;i++){var rest=parts-i-1,len=rest?Math.max(3,Math.min(left-rest*3,Math.round(left/(rest+1))+a.rnd(3)-1)):left;lens.push(len);left-=len;}
    ends=[];var s=0;lens.forEach(function(len){ends.push([h[s],h[s+len-1]]);s+=len;});paths=ends.map(function(){return[];});cur=-1;}
  function owner(i){for(var k=0;k<paths.length;k++)if(paths[k].indexOf(i)>=0)return k;return-1;}
  function endOf(i){for(var k=0;k<ends.length;k++)if(ends[k].indexOf(i)>=0)return k;return-1;}
  function done(k){var p=paths[k];return p.length>1&&ends[k].indexOf(p[0])>=0&&ends[k].indexOf(p[p.length-1])>=0&&p[0]!==p[p.length-1];}
  function draw(){g.box(0,0,g.w,g.h,"#0f172a",8);for(var i=0;i<N*N;i++)g.box(i%N*S+1,(i/N|0)*S+1,S-2,S-2,"#1e293b",4);paths.forEach(function(p,k){g.strokeStyle=C[k];g.lineWidth=16;g.lineCap=g.lineJoin="round";g.beginPath();p.forEach(function(i,n){var x=i%N*S+S/2,y=(i/N|0)*S+S/2;if(n)g.lineTo(x,y);else g.moveTo(x,y);});g.stroke();});
    ends.forEach(function(e,k){e.forEach(function(i){var x=i%N*S+S/2,y=(i/N|0)*S+S/2;g.dot(x,y,19,C[k]);g.text("●▲■★◆✚"[k],x,y,15,"#111");});});
    var filled=paths.reduce(function(s,p){return s+p.length;},0);a.info("Lv."+level+" / 5 · "+Math.round(filled/(N*N)*100)+"%");
    if(paths.every(function(_,k){return done(k);})&&filled===N*N){cur=-1;if(++level>5){level=5;return a.over("win",5);}ends=[];paths=[];a.later(function(){make();draw();},600);}}
  function at(p){var x=p.x/S|0,y=p.y/S|0;return x>=0&&x<N&&y>=0&&y<N?y*N+x:-1;}
  g.on("down",function(p){var i=at(p);if(i<0||!ends.length)return;var e=endOf(i);if(e>=0){cur=e;paths[e]=[i];}else{var o=owner(i);if(o<0)return;cur=o;paths[o]=paths[o].slice(0,paths[o].indexOf(i)+1);}draw();});
  g.on("move",function(p){if(cur<0)return;var i=at(p),path=paths[cur];if(i<0)return;var last=path[path.length-1];if(i===last)return;var back=path.indexOf(i);if(back>=0){paths[cur]=path.slice(0,back+1);return draw();}
    if(!adj(last,i)||done(cur))return;var e=endOf(i);if(e>=0&&e!==cur)return;var o=owner(i);if(o>=0)paths[o]=paths[o].slice(0,paths[o].indexOf(i));path.push(i);draw();});
  g.on("up",function(){cur=-1;});
  make();draw();
});
