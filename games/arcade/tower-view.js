FXA.reg("tower-view",function(a){
  var N=4,perms=[],all=[];(function p(c){if(c.length===N)return perms.push(c);for(var i=1;i<=N;i++)if(c.indexOf(i)<0)p(c.concat(i));})([]);
  (function build(g){if(g.length===N){all.push(g.slice());return;}perms.forEach(function(r){if(g.every(function(q){return q.every(function(v,i){return v!==r[i];});})){g.push(r);build(g);g.pop();}});})([]);
  function see(l){var m=0,n=0;l.forEach(function(h){if(h>m){m=h;n++;}});return n;}
  function clues(g){var c=[];for(var i=0;i<N;i++){var col=g.map(function(r){return r[i];});c.push(see(col),see(col.slice().reverse()),see(g[i]),see(g[i].slice().reverse()));}return c;}
  var sol=all[a.rnd(all.length)],want=clues(sol),key=want.join(""),given={};
  var same=all.filter(function(g){return clues(g).join("")===key;});
  a.shuffle(Array.from({length:16},function(_,i){return i;})).forEach(function(k){if(same.length>1){var x=k%4,y=k/4|0,next=same.filter(function(g){return g[y][x]===sol[y][x];});if(next.length<same.length){same=next;given[k]=1;}}});
  var v=[],cells=[],grid=a.grid(6,"tight"),t0=Date.now();
  function clue(t){return a.el("div","clue side",String(t));}
  grid.appendChild(a.el("div"));for(var i=0;i<N;i++)grid.appendChild(clue(want[i*4]));grid.appendChild(a.el("div"));
  for(var y=0;y<N;y++){grid.appendChild(clue(want[y*4+2]));for(var x=0;x<N;x++)(function(k,x,y){v[k]=given[k]?sol[y][x]:0;var b=a.btn(v[k]||"",function(){if(given[k])return;v[k]=(v[k]+1)%5;b.textContent=v[k]||"";if(v.every(function(n,j){return n===sol[j/4|0][j%4];}))a.over("win",Math.round((Date.now()-t0)/1000));},"sq");if(given[k])b.classList.add("given");b.setAttribute("aria-label",String(k+1));cells.push(b);grid.appendChild(b);})(y*4+x,x,y);grid.appendChild(clue(want[y*4+3]));}
  grid.appendChild(a.el("div"));for(i=0;i<N;i++)grid.appendChild(clue(want[i*4+1]));
  a.every(function(){a.info("1–4 · "+Math.floor((Date.now()-t0)/1000)+" "+a.T("sec"));},250);
});
