FXA.reg("ring-tower",function(a){
  var N=5,p=[[5,4,3,2,1],[],[]],sel=-1,moves=0,g=a.canvas(330,220),C=["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7"];
  function draw(){g.box(0,0,330,220,"#1e293b",10);for(var i=0;i<3;i++){var cx=55+i*110;if(i===sel)g.box(cx-52,20,104,190,"#334155",8);g.box(cx-3,50,6,150,"#94a3b8",3);g.box(cx-50,200,100,8,"#94a3b8",3);
      p[i].forEach(function(d,k){var w=26+d*14;g.box(cx-w/2,180-k*22,w,20,C[d-1],6);});}a.info(moves+" / 31");}
  function tap(i){if(sel<0){if(p[i].length)sel=i;}else{var d=p[sel][p[sel].length-1],t=p[i][p[i].length-1];if(i!==sel&&(!t||d<t)){p[i].push(p[sel].pop());moves++;}sel=-1;}draw();if(p[2].length===N)a.over("win",moves);}
  g.on("down",function(q){tap(Math.min(2,q.x/110|0));});a.keys(function(k){if(k>="1"&&k<="3")tap(k-1);});draw();
});
