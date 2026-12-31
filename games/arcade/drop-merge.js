FXA.reg("drop-merge",function(a){
  /* 위에서 숫자 공을 떨어뜨려 같은 숫자끼리 합치는 칸 퍼즐 */
  var W=5,H=7,S=56,g=a.canvas(W*S,H*S),cols=[[],[],[],[],[]],nx=2,score=0,busy=false,C=["#f87171","#fb923c","#facc15","#4ade80","#2dd4bf","#60a5fa","#a78bfa","#f472b6"];
  function col(n){return C[(Math.log2(n)-1)%8];}
  function draw(){g.box(0,0,g.w,g.h,"#1e293b",10);cols.forEach(function(c,x){g.box(x*S+2,2,S-4,g.h-4,"#334155",8);c.forEach(function(n,y){g.box(x*S+4,g.h-(y+1)*S+4,S-8,S-8,col(n),12);g.text(String(n),x*S+S/2,g.h-(y+.5)*S,n>999?16:21,"#111");});});a.info(a.T("score")+" "+score+" · ▼ "+nx);}
  function merge(x){var c=cols[x],i=c.length-1;var n=c[i];
    var l=x>0&&cols[x-1][i]===n,r=x<W-1&&cols[x+1][i]===n,u=i>0&&c[i-1]===n,k=(l?1:0)+(r?1:0)+(u?1:0);
    if(!k){busy=false;if(cols.every(function(c){return c.length>=H;}))a.over("lose",score);return;}
    var v=n*Math.pow(2,k);if(l)cols[x-1].splice(i,1);if(r)cols[x+1].splice(i,1);if(u){c.splice(i,1);c[i-1]=v;}else c[i]=v;score+=v;draw();a.later(function(){merge(x);},180);}
  function drop(x){if(busy||cols[x].length>=H)return;cols[x].push(nx);nx=2<<a.rnd(4);busy=true;draw();a.later(function(){merge(x);},150);}
  g.on("down",function(p){var x=p.x/S|0;if(x>=0&&x<W)drop(x);});a.keys(function(k){if(k>="1"&&k<="5")drop(k-1);});draw();
});
