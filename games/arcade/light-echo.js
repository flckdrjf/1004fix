FXA.reg("light-echo",function(a){
  var C=["#dc2626","#16a34a","#2563eb","#ca8a04"],S=["●","▲","■","★"],seq=[],at=0,busy=true,cells=[],grid=a.grid(2);
  function flash(i){cells[i].style.filter="brightness(1.9)";cells[i].style.transform="scale(1.04)";a.later(function(){cells[i].style.filter=cells[i].style.transform="";},260);}
  function round(){busy=true;at=0;seq.push(a.rnd(4));a.info("👀 "+seq.length);seq.forEach(function(v,i){a.later(function(){flash(v);},700+i*480);});a.later(function(){busy=false;a.info("👉 "+seq.length);},700+seq.length*480);}
  for(var i=0;i<4;i++)(function(i){var b=a.btn(S[i],function(){if(busy)return;flash(i);if(seq[at]!==i)return a.over("lose",seq.length-1);if(++at===seq.length){busy=true;a.later(round,500);}},"sq");
    b.style.background=C[i];b.style.color="#fff";b.style.fontSize="44px";cells.push(b);grid.appendChild(b);})(i);
  round();
});
