FXA.reg("pipe-link",function(a){
  var N=5,S=62,g=a.canvas(N*S,N*S),m=[],moves=0,D=[[0,-1],[1,0],[0,1],[-1,0]];
  function make(){m=[];for(var i=0;i<N*N;i++)m.push(0);var seen={0:1},st=[0];while(st.length){var c=st[st.length-1],x=c%N,y=c/N|0;var o=[0,1,2,3].filter(function(d){var X=x+D[d][0],Y=y+D[d][1];return X>=0&&X<N&&Y>=0&&Y<N&&!seen[Y*N+X];});if(!o.length){st.pop();continue;}var d=o[a.rnd(o.length)],t=(y+D[d][1])*N+x+D[d][0];m[c]|=1<<d;m[t]|=1<<((d+2)%4);seen[t]=1;st.push(t);}
    do{m=m.map(function(v){var r=a.rnd(4);while(r--)v=rot(v);return v;});}while(lit().n===N*N);}
  function rot(v){return((v<<1)|(v>>3))&15;}
  function lit(){var on={0:1},st=[0],n=1;while(st.length){var c=st.pop(),x=c%N,y=c/N|0;for(var d=0;d<4;d++){var X=x+D[d][0],Y=y+D[d][1],t=Y*N+X;if(m[c]>>d&1&&X>=0&&X<N&&Y>=0&&Y<N&&!on[t]&&m[t]>>((d+2)%4)&1){on[t]=1;n++;st.push(t);}}}return{on:on,n:n};}
  function draw(){var l=lit();g.box(0,0,g.w,g.h,"#0f172a",8);m.forEach(function(v,i){var x=i%N*S,y=(i/N|0)*S,c=l.on[i]?"#38bdf8":"#64748b";g.box(x+2,y+2,S-4,S-4,"#1e293b",8);D.forEach(function(d,k){if(v>>k&1)g.box(x+S/2-6+(d[0]<0?-S/2+6:0),y+S/2-6+(d[1]<0?-S/2+6:0),d[0]?S/2:12,d[1]?S/2:12,c);});g.dot(x+S/2,y+S/2,i?8:13,i?c:"#22c55e");});a.info(l.n+" / "+N*N+" · "+moves);return l.n;}
  g.on("down",function(p){var i=(p.y/S|0)*N+(p.x/S|0);if(i<0||i>=N*N)return;m[i]=rot(m[i]);moves++;if(draw()===N*N)a.over("win",moves);});
  make();draw();
});
