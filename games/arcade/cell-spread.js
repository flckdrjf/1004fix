FXA.reg("cell-spread",function(a){
  var N=7,S=46,g=a.canvas(322,322),b=[],sel=-1,busy=false;for(var i=0;i<49;i++)b.push(0);b[0]=b[48]=1;b[6]=b[42]=2;
  function dist(i,j){return Math.max(Math.abs(i%7-j%7),Math.abs((i/7|0)-(j/7|0)));}
  function moves(p){var m=[];for(var i=0;i<49;i++)if(b[i]===p)for(var j=0;j<49;j++)if(!b[j]&&dist(i,j)<=2)m.push([i,j]);return m;}
  function gain(j,p){var n=0;for(var k=0;k<49;k++)if(b[k]===3-p&&dist(j,k)===1)n++;return n;}
  function apply(m,p){if(dist(m[0],m[1])===2)b[m[0]]=0;b[m[1]]=p;for(var k=0;k<49;k++)if(b[k]===3-p&&dist(m[1],k)===1)b[k]=p;}
  function cnt(p){return b.filter(function(v){return v===p;}).length;}
  function draw(){g.box(0,0,322,322,"#0f172a",8);for(var i=0;i<49;i++){var x=i%7*S,y=(i/7|0)*S;g.box(x+2,y+2,S-4,S-4,sel>=0&&!b[i]&&dist(sel,i)<=2?(dist(sel,i)===1?"#365314":"#3f3f46"):"#1e293b",8);if(b[i])g.dot(x+S/2,y+S/2,i===sel?20:16,b[i]===1?"#22d3ee":"#fb7185");}a.info("🔵 "+cnt(1)+" : "+cnt(2)+" 🔴 · "+a.T(busy?"cpu":"you"));}
  function end(){var p=cnt(1),c=cnt(2);if(!p||!c||p+c===49){busy=false;draw();a.over(p>c?"win":p<c?"lose":"draw",p);return true;}return false;}
  function turn(p){if(end())return;var m=moves(p);if(!m.length){for(var k=0;k<49;k++)if(!b[k])b[k]=3-p;return end();}
    if(p===2){busy=true;draw();a.later(function(){var best,bs=-1e9;m.forEach(function(v){var s=gain(v[1],2)*2+(dist(v[0],v[1])===1?1:0)+Math.random();if(s>bs){bs=s;best=v;}});apply(best,2);turn(1);},500);}else{busy=false;draw();}}
  g.on("down",function(p){if(busy)return;var i=(p.y/S|0)*7+(p.x/S|0);if(b[i]===1){sel=i;return draw();}if(sel>=0&&!b[i]&&dist(sel,i)<=2){apply([sel,i],1);sel=-1;turn(2);}});
  draw();
});
