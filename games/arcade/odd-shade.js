FXA.reg("odd-shade",function(a){
  var level=0,left=30,odd=0,grid=a.grid(2);
  function show(){a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+level);}
  function next(){var n=Math.min(2+(level/2|0),7),h=a.rnd(360),d=Math.max(5,24-level);grid.textContent="";grid.style.gridTemplateColumns="repeat("+n+",1fr)";odd=a.rnd(n*n);
    for(var i=0;i<n*n;i++)(function(i){var b=a.btn("",function(){if(i===odd){level++;next();}else left=Math.max(1,left-3);show();},"sq");b.style.background="hsl("+h+",65%,"+(i===odd?52+d:52)+"%)";b.setAttribute("aria-label",String(i+1));grid.appendChild(b);})(i);}
  next();show();a.every(function(){left--;show();if(left<=0)a.over("win",level);},1000);
});
