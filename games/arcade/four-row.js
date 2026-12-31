FXA.reg("four-row",function(a){
  var W=7,H=6,S=46,g=a.canvas(W*S,H*S),b=[],busy=false,hover=3;for(var i=0;i<W*H;i++)b.push(0);
  function row(c){for(var r=H-1;r>=0;r--)if(!b[r*W+c])return r;return-1;}
  function wins(p){for(var r=0;r<H;r++)for(var c=0;c<W;c++){var D=[[1,0],[0,1],[1,1],[1,-1]];for(var d=0;d<4;d++){for(var k=0;k<4;k++){var x=c+D[d][0]*k,y=r+D[d][1]*k;if(x<0||x>=W||y<0||y>=H||b[y*W+x]!==p)break;}if(k===4)return true;}}return false;}
  function draw(){g.box(0,0,g.w,g.h,"#1d4ed8",12);for(var i=0;i<W*H;i++)g.dot(i%W*S+S/2,(i/W|0)*S+S/2,19,["#0f172a","#ef4444","#facc15"][b[i]]);}
  function full(){return b.every(Boolean);}
  function canWin(c,p){var r=row(c);if(r<0)return false;b[r*W+c]=p;var w=wins(p);b[r*W+c]=0;return w;}
  function pick(){var cols=[0,1,2,3,4,5,6].filter(function(c){return row(c)>=0;}),p,i;
    for(p=2;p>=1;p--)for(i=0;i<cols.length;i++)if(canWin(cols[i],p))return cols[i];
    var safe=cols.filter(function(c){var r=row(c);b[r*W+c]=2;var bad=r>0&&canWin(c,1);b[r*W+c]=0;return!bad;});
    var list=safe.length?safe:cols,w=[];list.forEach(function(c){for(var k=0;k<4-Math.abs(3-c);k++)w.push(c);});return w[a.rnd(w.length)];}
  function play(c,p){var r=row(c);b[r*W+c]=p;draw();if(wins(p)){a.over(p===1?"win":"lose",null);return true;}if(full()){a.over("draw",null);return true;}return false;}
  function mine(c){if(busy||row(c)<0)return;if(play(c,1))return;busy=true;a.info("🟡 "+a.T("cpu"));a.later(function(){if(!play(pick(),2)){busy=false;a.info("🔴 "+a.T("you"));}},450);}
  g.on("down",function(p){var c=p.x/S|0;if(c>=0&&c<W)mine(c);});
  a.keys(function(k){if(k>="1"&&k<="7")mine(k-1);});
  draw();a.info("🔴 "+a.T("you"));
});
