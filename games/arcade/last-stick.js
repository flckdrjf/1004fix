FXA.reg("last-stick",function(a){
  var heaps=[3,5,7],busy=false,row=-1,taken=0,box=a.add(a.el("div","rows"));
  var done=a.btn("✔",function(){if(busy||!taken)return;row=-1;taken=0;next();},"btn");a.add(done);
  function draw(){box.textContent="";heaps.forEach(function(n,r){var d=a.el("div","sticks");for(var i=0;i<n;i++){var b=a.btn("┃",function(){if(busy||row>=0&&row!==r)return;row=r;taken++;heaps[r]--;draw();if(!heaps.some(Boolean))a.over("lose",null);},"stick");b.setAttribute("aria-label",(r+1)+"-"+(i+1));d.appendChild(b);}box.appendChild(d);});done.disabled=busy||!taken;a.info(a.T(busy?"cpu":"you"));}
  function next(){busy=true;draw();a.later(function(){var x=heaps[0]^heaps[1]^heaps[2],r=-1,k=0,big=heaps.filter(function(h){return h>1;}).length;
      for(var i=0;i<3;i++){var t=heaps[i]^x;if(big<=1&&heaps[i]>1||big<=1){var ones=heaps.filter(function(h,j){return j!==i&&h===1;}).length,others=heaps.filter(function(h,j){return j!==i&&h>1;}).length;if(!others&&heaps[i]){var leave=ones%2?0:1;if(heaps[i]>leave){r=i;k=heaps[i]-leave;break;}}}else if(t<heaps[i]){r=i;k=heaps[i]-t;break;}}
      if(r<0||Math.random()<.2){var live=[0,1,2].filter(function(i){return heaps[i];});r=live[a.rnd(live.length)];k=1+a.rnd(heaps[r]);}
      heaps[r]-=k;busy=false;draw();if(!heaps.some(Boolean))a.over("win",null);},600);}
  draw();
});
