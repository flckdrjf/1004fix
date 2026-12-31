FXA.reg("rule-tap",function(a){
  var rule,score=0,left=30,grid=a.grid(4),head=a.add(a.el("div","score")),vals=[];
  var R=[["2n",function(n){return n%2===0;}],["2n+1",function(n){return n%2===1;}],["3n",function(n){return n%3===0;}],["5n",function(n){return n%5===0;}],["> 50",function(n){return n>50;}],["< 30",function(n){return n<30;}]];
  function show(){a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  function next(){rule=R[a.rnd(R.length)];head.textContent=rule[0];vals=[];var yes=3+a.rnd(4);while(vals.length<16){var n=1+a.rnd(99);if(rule[1](n)===(vals.length<yes)&&vals.indexOf(n)<0)vals.push(n);}a.shuffle(vals);grid.textContent="";
    var remain=yes;vals.forEach(function(n){var b=a.btn(String(n),function(){if(b.disabled)return;b.disabled=true;if(rule[1](n)){score++;b.style.visibility="hidden";if(!--remain)next();}else{left=Math.max(1,left-3);b.textContent="✕";}show();},"sq");grid.appendChild(b);});}
  next();show();a.every(function(){left--;show();if(left<=0)a.over("win",score);},1000);
});
