FXA.reg("land-claim",function(a){
  var N=32,S=10,g=a.canvas(320,320),v=[],x=0,y=0,d=[0,0],acc=0,life=3,foes=[],target=65;
  for(var j=0;j<N*N;j++){var i=j%N,k=j/N|0;v.push(i===0||k===0||i===N-1||k===N-1?1:0);}
  for(j=0;j<2;j++)foes.push({x:80+j*150,y:120+j*60,vx:j?-80:90,vy:70});
  function turn(n){if(v[y*N+x]!==1&&n[0]===-d[0]&&n[1]===-d[1])return;d=n;}
  var from=null;g.on("down",function(p){from=p;});g.on("move",function(p){if(!from)return;var dx=p.x-from.x,dy=p.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;turn(Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1]);from=p;});g.on("up",function(){from=null;});
  a.keys(function(k){var n={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(n)turn(n);});
  function pct(){var n=0;for(var i=0;i<N*N;i++)if(v[i]===1)n++;return Math.round((n-124)/900*100);}
  function claim(){var seen={},st=foes.map(function(f){return(f.y/S|0)*N+(f.x/S|0);});while(st.length){var c=st.pop();if(seen[c]||v[c]!==0)continue;seen[c]=1;st.push(c+1,c-1,c+N,c-N);}
    for(var i=0;i<N*N;i++)if(v[i]===2||v[i]===0&&!seen[i])v[i]=1;}
  function die(){for(var i=0;i<N*N;i++)if(v[i]===2)v[i]=0;x=0;y=0;d=[0,0];if(--life<=0)a.over("lose",pct());}
  a.loop(function(dt){
    foes.forEach(function(f){var nx=f.x+f.vx*dt,ny=f.y+f.vy*dt;if(v[(f.y/S|0)*N+(nx/S|0)]===1){f.vx=-f.vx;nx=f.x;}if(v[(ny/S|0)*N+(nx/S|0)]===1){f.vy=-f.vy;ny=f.y;}f.x=nx;f.y=ny;if(v[(ny/S|0)*N+(nx/S|0)]===2)die();});
    if((acc+=dt)>.065&&(d[0]||d[1])){acc=0;var nx=x+d[0],ny=y+d[1];if(nx>=0&&ny>=0&&nx<N&&ny<N){var c=v[ny*N+nx];if(c===2)die();else{var was=v[y*N+x];x=nx;y=ny;if(c===0)v[y*N+x]=2;else if(was===2){claim();d=[0,0];if(pct()>=target)a.over("win",pct());}}}}
    g.box(0,0,320,320,"#0f172a");for(var i=0;i<N*N;i++)if(v[i])g.box(i%N*S,(i/N|0)*S,S,S,v[i]===1?"#0d9488":"#fde047");foes.forEach(function(f){g.dot(f.x,f.y,5,"#fb7185");});g.box(x*S,y*S,S,S,"#fff",3);
    a.info(pct()+"% / "+target+"% · ♥ "+life);});
});
