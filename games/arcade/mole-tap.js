FXA.reg("mole-tap",function(a){
  var grid=a.grid(3,"moles"),holes=[],score=0,left=30,up={};
  function show(){a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  for(var i=0;i<9;i++)(function(i){var b=a.el("button","sq hole");b.type="button";b.setAttribute("aria-label",String(i+1));holes.push(b);grid.appendChild(b);
    b.addEventListener("pointerdown",function(){var m=up[i];if(!m)return;delete up[i];b.textContent="✨";score=Math.max(0,score+(m.bad?-3:1));show();a.later(function(){if(!up[i])b.textContent="";},180);});})(i);
  var serial=0;
  function pop(){var i=a.rnd(9);if(!up[i]){var m={bad:Math.random()<.18,n:++serial};up[i]=m;holes[i].textContent=m.bad?"🐰":"🐹";
      a.later(function(){if(up[i]&&up[i].n===m.n){delete up[i];holes[i].textContent="";}},Math.max(550,1100-(30-left)*18));}
    a.later(pop,Math.max(300,700-(30-left)*14));}
  show();pop();a.every(function(){left--;show();if(left<=0)a.over("win",score);},1000);
});
