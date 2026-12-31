FXA.reg("flip-discs",function(a){
  var N=8,S=41,g=a.canvas(N*S,N*S),b=[],busy=false;for(var i=0;i<64;i++)b.push(0);b[27]=b[36]=2;b[28]=b[35]=1;
  var D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  function flips(i,p){if(b[i])return[];var out=[];D.forEach(function(d){var x=i%8+d[0],y=(i/8|0)+d[1],line=[];while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===3-p){line.push(y*8+x);x+=d[0];y+=d[1];}if(line.length&&x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===p)out=out.concat(line);});return out;}
  function moves(p){var m=[];for(var i=0;i<64;i++)if(flips(i,p).length)m.push(i);return m;}
  function count(p){return b.filter(function(v){return v===p;}).length;}
  function draw(){g.box(0,0,g.w,g.h,"#166534",8);var mv=busy?[]:moves(1);for(var i=0;i<64;i++){var x=i%8*S+S/2,y=(i/8|0)*S+S/2;g.strokeStyle="#14532d";g.strokeRect(x-S/2,y-S/2,S,S);if(b[i])g.dot(x,y,16,b[i]===1?"#0b0b0b":"#f8fafc");else if(mv.indexOf(i)>=0)g.dot(x,y,5,"#86efac");}
    a.info("⚫ "+count(1)+" : "+count(2)+" ⚪ · "+a.T(busy?"cpu":"you"));}
  function put(i,p){flips(i,p).forEach(function(j){b[j]=p;});b[i]=p;}
  function finish(){busy=false;draw();var d=count(1)-count(2);a.over(d>0?"win":d<0?"lose":"draw",count(1));}
  function cpu(){var m=moves(2);if(!m.length){busy=false;if(!moves(1).length)return finish();return draw();}
    var best=null,bs=-1e9;m.forEach(function(i){var x=i%8,y=i/8|0,ex=x===0||x===7,ey=y===0||y===7,s=flips(i,2).length+(ex&&ey?100:ex||ey?8:0);
      if((x===1||x===6)&&(y===1||y===6))s-=30;else if((x===1||x===6)&&ey||(y===1||y===6)&&ex)s-=12;s+=Math.random();if(s>bs){bs=s;best=i;}});
    put(best,2);if(!moves(1).length){if(!moves(2).length)return finish();draw();return a.later(cpu,600);}busy=false;draw();}
  g.on("down",function(p){var x=p.x/S|0,y=p.y/S|0,i=y*8+x;if(busy||x<0||x>7||y<0||y>7||!flips(i,1).length)return;put(i,1);busy=true;draw();a.later(cpu,600);});
  draw();
});
