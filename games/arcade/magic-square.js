FXA.reg("magic-square",function(a){
  var base=[2,7,6,9,5,1,4,3,8],sel=null,moves=0,v,cells=[],t0=Date.now();
  v=a.shuffle(base.slice());
  var grid=a.grid(3),L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function sum(l){return v[l[0]]+v[l[1]]+v[l[2]];}
  function draw(){cells.forEach(function(b,i){b.textContent=v[i];b.classList.toggle("sel",i===sel);});var ok=L.filter(function(l){return sum(l)===15;}).length;a.info("= 15 · "+ok+" / 8 · "+moves);
    note.textContent="→ "+[0,1,2].map(function(i){return sum(L[i]);}).join(" ")+"   ↓ "+[3,4,5].map(function(i){return sum(L[i]);}).join(" ")+"   ⤡ "+sum(L[6])+" "+sum(L[7]);if(ok===8)a.over("win",moves);}
  for(var i=0;i<9;i++)(function(i){var b=a.btn("",function(){if(sel===null)sel=i;else{if(sel!==i){var t=v[sel];v[sel]=v[i];v[i]=t;moves++;}sel=null;}draw();},"sq");b.style.fontSize="32px";cells.push(b);grid.appendChild(b);})(i);
  var note=a.add(a.el("div","note"));draw();
});
