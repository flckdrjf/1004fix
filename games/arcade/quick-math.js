FXA.reg("quick-math",function(a){
  var score=0,left=45,ans=0,q=a.add(a.el("div","score")),grid=a.grid(2);
  function show(){a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  var bs=[0,1,2,3].map(function(){var b=a.btn("",function(){if(+b.textContent===ans)score++;else left=Math.max(1,left-3);show();next();},"sq");b.style.aspectRatio="2";b.style.fontSize="28px";grid.appendChild(b);return b;});
  function next(){var op=a.rnd(3),m=8+score,x=2+a.rnd(m),y=2+a.rnd(m);if(op===2){x=2+a.rnd(8);y=2+a.rnd(8);}if(op===1&&y>x){var t=x;x=y;y=t;}ans=op===0?x+y:op===1?x-y:x*y;q.textContent=x+" "+"+−×"[op]+" "+y;
    var set=[ans];while(set.length<4){var c=ans+a.rnd(13)-6;if(c>=0&&set.indexOf(c)<0)set.push(c);}a.shuffle(set).forEach(function(n,i){bs[i].textContent=n;});}
  next();show();a.every(function(){left--;show();if(left<=0)a.over("win",score);},1000);
});
