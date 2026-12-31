FXA.reg("frog-swap",function(a){
  var level=1,s,moves=0,cells=[],grid=a.grid(5);
  function make(){var n=level+1;s=[];for(var i=0;i<n;i++)s.push(1);s.push(0);for(i=0;i<n;i++)s.push(2);grid.textContent="";grid.style.gridTemplateColumns="repeat("+s.length+",1fr)";cells=[];
    s.forEach(function(_,i){var b=a.btn("",function(){tap(i);},"sq");b.setAttribute("aria-label",String(i+1));b.style.fontSize="22px";cells.push(b);grid.appendChild(b);});draw();}
  function draw(){cells.forEach(function(b,i){b.textContent=s[i]===1?"🐸":s[i]===2?"🐢":"";});a.info("🐸→  ←🐢 · Lv."+level+" / 3 · "+moves);}
  function tap(i){var v=s[i],d=v===1?1:v===2?-1:0;if(!d)return;var j=s[i+d]===0?i+d:s[i+d]&&s[i+d]!==v&&s[i+2*d]===0?i+2*d:-1;if(j<0)return;s[j]=v;s[i]=0;moves++;draw();
    var n=level+1;if(s.every(function(x,k){return x===(k<n?2:k===n?0:1);})){if(++level>3){level=3;return a.over("win",moves);}a.later(make,600);}}
  a.add(a.btn("↺",make,"btn ghost"));make();
});
