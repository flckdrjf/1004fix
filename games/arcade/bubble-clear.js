FXA.reg("bubble-clear",function(a){
  var W=9,H=11,S=36,C=["#ef4444","#22c55e","#3b82f6","#f59e0b"],M=["●","▲","■","★"],v=[],score=0,g=a.canvas(W*S,H*S);
  for(var i=0;i<W*H;i++)v.push(a.rnd(4));
  function group(i){var c=v[i];if(c<0)return[];var st=[i],seen={};seen[i]=1;var out=[];while(st.length){var k=st.pop();out.push(k);var x=k%W;[x?k-1:-1,x<W-1?k+1:-1,k-W,k+W].forEach(function(j){if(j>=0&&j<W*H&&!seen[j]&&v[j]===c){seen[j]=1;st.push(j);}});}return out;}
  function fall(){var cols=[];for(var x=0;x<W;x++){var col=[];for(var y=0;y<H;y++)if(v[y*W+x]>=0)col.push(v[y*W+x]);if(col.length)cols.push(col);}
    for(x=0;x<W;x++)for(y=0;y<H;y++){var c=cols[x]||[],k=y-(H-c.length);v[y*W+x]=k>=0?c[k]:-1;}}
  function draw(){g.box(0,0,g.w,g.h,"#0f172a");v.forEach(function(c,i){if(c<0)return;var x=i%W*S+S/2,y=(i/W|0)*S+S/2;g.dot(x,y,S/2-2,C[c]);g.text(M[c],x,y,14);});a.info(a.T("score")+" "+score);}
  g.on("down",function(p){var x=p.x/S|0,y=p.y/S|0;if(x<0||x>=W||y<0||y>=H)return;var gr=group(y*W+x);if(gr.length<2)return;gr.forEach(function(k){v[k]=-1;});score+=gr.length*(gr.length-1);fall();draw();
    if(!v.some(function(c,k){return c>=0&&group(k).length>1;})){var rest=v.filter(function(c){return c>=0;}).length;if(!rest)score+=200;draw();a.over("win",score);}});
  draw();
});
