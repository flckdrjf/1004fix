FXA.reg("tile-pairs",function(a){
  var W=6,H=8,F=["🍎","🍋","🍇","🍉","🥕","🌽","🍄","🌸","⭐","🌙","⚽","🎈"],v=[],sel=-1,left=W*H,grid=a.grid(W,"tight"),cells=[],t0=Date.now();
  for(var i=0;i<W*H;i++)v.push(F[i>>1&0xf]!==undefined?F[(i>>1)%F.length]:F[0]);a.shuffle(v);
  /* 두 번까지만 꺾이는 길(판 바깥 포함)로 이을 수 있으면 짝을 지웁니다. */
  function link(s,t){var sx=s%W+1,sy=(s/W|0)+1,tx=t%W+1,ty=(t/W|0)+1,seen={},q=[[sx,sy,-1,0]],D=[[1,0],[-1,0],[0,1],[0,-1]];
    while(q.length){var c=q.shift();for(var d=0;d<4;d++){var turns=c[3]+(c[2]>=0&&c[2]!==d?1:0);if(turns>2)continue;var x=c[0]+D[d][0],y=c[1]+D[d][1];if(x<0||y<0||x>W+1||y>H+1)continue;if(x===tx&&y===ty)return true;if(x>=1&&x<=W&&y>=1&&y<=H&&v[(y-1)*W+x-1])continue;var k=x+","+y+","+d;if(seen[k]!==undefined&&seen[k]<=turns)continue;seen[k]=turns;q.push([x,y,d,turns]);}}return false;}
  function any(){for(var i=0;i<W*H;i++)if(v[i])for(var j=i+1;j<W*H;j++)if(v[j]===v[i]&&link(i,j))return true;return false;}
  function reshuffle(){var n=0;do{var rest=a.shuffle(v.filter(Boolean)),k=0;v=v.map(function(x){return x?rest[k++]:x;});}while(!any()&&++n<50);}
  function draw(){cells.forEach(function(b,i){b.textContent=v[i]||"";b.style.visibility=v[i]?"":"hidden";b.classList.toggle("sel",i===sel);});a.info(a.T("left")+" "+left+" · "+Math.floor((Date.now()-t0)/1000)+" "+a.T("sec"));}
  for(i=0;i<W*H;i++)(function(i){var b=a.btn("",function(){if(!v[i])return;if(sel>=0&&sel!==i&&v[sel]===v[i]&&link(sel,i)){v[sel]=v[i]="";left-=2;sel=-1;if(!left){draw();return a.over("win",Math.round((Date.now()-t0)/1000));}if(!any())reshuffle();}else sel=i;draw();},"sq");b.style.fontSize="26px";cells.push(b);grid.appendChild(b);})(i);
  if(!any())reshuffle();draw();a.every(draw,1000);
});
