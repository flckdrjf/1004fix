FXA.reg("zero-one",function(a){
  var N=6,rows=[],sol=[];
  for(var m=0;m<64;m++){var s=[0,1,2,3,4,5].map(function(i){return m>>i&1;});if(s.reduce(function(x,y){return x+y;})===3&&!/000|111/.test(s.join("")))rows.push(s);}
  function valid(g){for(var x=0;x<N;x++){for(var v=0;v<2;v++){var c=0;for(var y=0;y<g.length;y++)if(g[y][x]===v)c++;if(c>3)return false;}for(y=2;y<g.length;y++)if(g[y][x]===g[y-1][x]&&g[y][x]===g[y-2][x])return false;}var k={};for(y=0;y<g.length;y++){if(k[g[y].join("")])return false;k[g[y].join("")]=1;}return true;}
  var all=[];(function build(g){if(g.length===N){all.push(g.slice());return;}rows.forEach(function(r){g.push(r);if(valid(g))build(g);g.pop();});})([]);
  var full=all[a.rnd(all.length)].reduce(function(p,r){return p.concat(r);},[]);
  var flat=all.map(function(g){return g.reduce(function(p,r){return p.concat(r);},[]);});
  var q=full.slice(),order=a.shuffle(Array.from({length:36},function(_,i){return i;}));
  order.forEach(function(k){var keep=q[k];q[k]=-1;if(flat.filter(function(f){return f.every(function(v,i){return q[i]<0||q[i]===v;});}).length!==1)q[k]=keep;});
  var v=q.slice(),cells=[],grid=a.grid(6,"tight"),t0=Date.now();
  function draw(){cells.forEach(function(b,i){b.textContent=v[i]<0?"":v[i];b.classList.toggle("given",q[i]>=0);});if(v.every(function(x,i){return x===full[i];}))a.over("win",Math.round((Date.now()-t0)/1000));}
  for(var i=0;i<36;i++)(function(i){var b=a.btn("",function(){if(q[i]>=0)return;v[i]=v[i]===1?-1:v[i]+1;draw();},"sq");b.setAttribute("aria-label",String(i+1));cells.push(b);grid.appendChild(b);})(i);
  draw();a.every(function(){a.info(Math.floor((Date.now()-t0)/1000)+" "+a.T("sec"));},250);
});
