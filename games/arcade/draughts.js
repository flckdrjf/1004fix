FXA.reg("draughts",function(a){
  var N=8,S=41,g=a.canvas(328,328),b=[],sel=-1,busy=false,chain=false;
  for(var i=0;i<64;i++){var x=i%8,y=i/8|0;b.push((x+y)%2?(y<3?2:y>4?1:0):0);}
  var king={};
  function moves(i){var p=b[i],x=i%8,y=i/8|0,out=[];if(!p)return out;var ys=king[i]?[-1,1]:[p===1?-1:1];ys.forEach(function(dy){[-1,1].forEach(function(dx){var X=x+dx,Y=y+dy;if(X<0||X>7||Y<0||Y>7)return;var t=Y*8+X;if(!b[t])out.push({from:i,to:t});else if(b[t]!==p){var X2=X+dx,Y2=Y+dy;if(X2>=0&&X2<8&&Y2>=0&&Y2<8&&!b[Y2*8+X2])out.push({from:i,to:Y2*8+X2,cap:t});}});});return out;}
  /* 잡을 수 있으면 반드시 잡습니다. */
  function legal(p){var all=[];for(var i=0;i<64;i++)if(b[i]===p)all=all.concat(moves(i));var c=all.filter(function(m){return m.cap!==undefined;});return c.length?c:all;}
  function apply(m){var p=b[m.from];b[m.to]=p;b[m.from]=0;var k=king[m.from];delete king[m.from];if(m.cap!==undefined){b[m.cap]=0;delete king[m.cap];}var crowned=!k&&((p===1&&m.to<8)||(p===2&&m.to>=56));if(k||crowned)king[m.to]=1;return m.cap!==undefined&&!crowned&&moves(m.to).some(function(n){return n.cap!==undefined;});}
  function draw(){g.box(0,0,328,328,"#f5deb3");var mv=sel>=0&&!busy?legal(1).filter(function(m){return m.from===sel;}):[];for(var i=0;i<64;i++){var x=i%8*S,y=(i/8|0)*S;if((i%8+(i/8|0))%2)g.box(x,y,S,S,i===sel?"#a16207":"#78552b");if(b[i]){g.dot(x+S/2,y+S/2,16,b[i]===1?"#dc2626":"#111827");if(king[i])g.text("♛",x+S/2,y+S/2+1,18,"#fde047");}}
    mv.forEach(function(m){g.dot(m.to%8*S+S/2,(m.to/8|0)*S+S/2,7,"#86efac");});a.info("🔴 "+b.filter(function(v){return v===1;}).length+" : "+b.filter(function(v){return v===2;}).length+" ⚫ · "+a.T(busy?"cpu":"you"));}
  function check(p){if(!legal(p).length){draw();a.over(p===2?"win":"lose",null);return true;}return false;}
  var idle=0;
  function cpu(only){var m=only!==undefined?moves(only).filter(function(n){return n.cap!==undefined;}):legal(2);var best=null,bs=-1e9;m.forEach(function(n){var save=b.slice(),ks=Object.assign({},king);apply(n);var s=(n.cap!==undefined?50:0)+(king[n.to]?8:0)+Math.random()*3;if(legal(1).some(function(r){return r.cap===n.to;}))s-=30;b=save;king=ks;if(s>bs){bs=s;best=n;}});
    var more=apply(best);draw();if(more)return a.later(function(){cpu(best.to);},450);idle=best.cap!==undefined?0:idle+1;if(idle>40){a.over("draw",null);return;}busy=false;if(!check(1))draw();}
  g.on("down",function(p){if(busy)return;var i=(p.y/S|0)*8+(p.x/S|0);var m=legal(1).find(function(n){return n.from===sel&&n.to===i;});
    if(m){var more=apply(m);if(more){sel=m.to;chain=true;return draw();}chain=false;sel=-1;if(m.cap!==undefined)idle=0;if(check(2))return;busy=true;draw();return a.later(function(){cpu();},500);}
    if(!chain&&b[i]===1){sel=i;draw();}});
  draw();
});
