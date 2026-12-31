FXA.reg("peg-jump",function(a){
  var v=[],cells=[],sel=-1,grid=a.grid(7,"tight");
  function on(x,y){return x>=0&&x<7&&y>=0&&y<7&&(x>1&&x<5||y>1&&y<5);}
  function jumps(i){var x=i%7,y=i/7|0,r=[];[[2,0],[-2,0],[0,2],[0,-2]].forEach(function(d){var X=x+d[0],Y=y+d[1];if(v[i]===1&&on(X,Y)&&v[Y*7+X]===0&&v[(y+d[1]/2)*7+x+d[0]/2]===1)r.push(Y*7+X);});return r;}
  function left(){return v.filter(function(q){return q===1;}).length;}
  function paint(){var t=sel>=0?jumps(sel):[];cells.forEach(function(b,i){if(!b)return;b.textContent=v[i]?"●":t.indexOf(i)>=0?"○":"";b.classList.toggle("sel",i===sel);});a.info(a.T("left")+" "+left());}
  function tap(i){if(v[i]){sel=i;return paint();}if(sel<0||jumps(sel).indexOf(i)<0)return;v[i]=1;v[sel]=0;v[(sel+i)/2]=0;sel=-1;paint();
    if(!v.some(function(q,k){return q===1&&jumps(k).length;}))a.over(left()===1?"win":"lose",left());}
  for(var i=0;i<49;i++)(function(i){if(!on(i%7,i/7|0)){cells.push(null);grid.appendChild(a.el("div"));return;}v[i]=i===24?0:1;var b=a.btn("",function(){tap(i);},"sq");b.style.borderRadius="50%";b.style.fontSize="26px";cells.push(b);grid.appendChild(b);})(i);
  paint();
});
