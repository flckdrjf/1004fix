FXA.reg("mine-field",function(a){
  var W=9,H=9,M=10,cells=[],mines=null,open=0,flags=0,flagMode=false,t0=0;
  var grid=a.grid(W,"tight"),mode=a.btn("⛏️",function(){flagMode=!flagMode;mode.textContent=flagMode?"🚩":"⛏️";},"btn ghost");a.add(mode);
  function near(i){var r=[],x=i%W,y=i/W|0;for(var dy=-1;dy<2;dy++)for(var dx=-1;dx<2;dx++){var X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&X<W&&Y>=0&&Y<H)r.push(Y*W+X);}return r;}
  function lay(first){var safe=near(first).concat(first),p=[];for(var i=0;i<W*H;i++)if(safe.indexOf(i)<0)p.push(i);mines={};a.shuffle(p).slice(0,M).forEach(function(i){mines[i]=1;});t0=Date.now();}
  function status(){a.info("💣 "+(M-flags)+" · "+(t0?Math.floor((Date.now()-t0)/1000):0)+" "+a.T("sec"));}
  function flag(i){var c=cells[i];if(c.open)return;c.flag=!c.flag;flags+=c.flag?1:-1;c.b.textContent=c.flag?"🚩":"";status();}
  function reveal(i){
    var c=cells[i];if(c.open||c.flag)return;c.open=true;c.b.classList.add("open");
    if(mines[i]){c.b.textContent="💥";Object.keys(mines).forEach(function(k){if(+k!==i)cells[k].b.textContent="💣";});return a.over("lose",null);}
    open++;var n=near(i).filter(function(j){return mines[j];}).length;c.n=n;c.b.textContent=n||"";c.b.dataset.n=n;
    if(!n)near(i).forEach(reveal);
    if(open===W*H-M)a.over("win",Math.max(1,Math.round((Date.now()-t0)/1000)));
  }
  function tap(i){var c=cells[i];
    if(!mines){if(flagMode||c.flag)return flag(i);lay(i);return reveal(i);}
    if(c.open){var f=near(i).filter(function(j){return cells[j].flag;}).length;if(c.n&&f===c.n)near(i).forEach(reveal);return;}
    if(flagMode||c.flag)flag(i);else reveal(i);}
  for(var i=0;i<W*H;i++)(function(i){var b=a.el("button","sq");b.type="button";cells.push({b:b});grid.appendChild(b);
    b.addEventListener("click",function(){tap(i);});b.addEventListener("contextmenu",function(ev){ev.preventDefault();flag(i);});})(i);
  status();a.every(status,500);
});
