FXA.reg("color-flood",function(a){
  var N=12,S=26,C=["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7","#f8fafc"],M=["●","▲","■","◆","★","✚"],v=[],moves=0,MAX=25,g=a.canvas(N*S,N*S);
  for(var i=0;i<N*N;i++)v.push(a.rnd(6));
  function draw(){v.forEach(function(c,i){var x=i%N*S,y=(i/N|0)*S;g.box(x,y,S,S,C[c]);g.text(M[c],x+S/2,y+S/2,11,"rgba(0,0,0,.45)");});a.info(moves+" / "+MAX);}
  function flood(c){var old=v[0];if(c===old)return;var st=[0],seen={0:1};while(st.length){var i=st.pop();v[i]=c;var x=i%N;[x>0?i-1:-1,x<N-1?i+1:-1,i-N,i+N].forEach(function(j){if(j>=0&&j<N*N&&!seen[j]&&v[j]===old){seen[j]=1;st.push(j);}});}
    moves++;draw();if(v.every(function(q){return q===c;}))a.over("win",moves);else if(moves>=MAX)a.over("lose",null);}
  var pad=a.grid(6,"pad");C.forEach(function(c,k){var b=a.btn(M[k],function(){flood(k);},"sq");b.style.background=c;b.style.color="#111";pad.appendChild(b);});
  g.on("down",function(p){var i=(p.y/S|0)*N+(p.x/S|0);if(i>=0&&i<N*N)flood(v[i]);});
  draw();
});
