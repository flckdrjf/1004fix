FXA.reg("card-chain",function(a){
  var K=FXCARD,W=45,H=62,g=a.canvas(332,340),d=K.deck(a),col=[],top,score=0;
  for(var i=0;i<7;i++)col.push(d.splice(0,5));top=d.pop();
  function near(c){var x=Math.abs(K.rank(c)-K.rank(top));return x===1||x===12;}
  function draw(){g.box(0,0,332,340,"#065f46",8);col.forEach(function(c,i){c.forEach(function(v,k){K.draw(g,v,2+i*47,6+k*24,W,H);});});if(d.length)K.back(g,100,260,W,H);else K.slot(g,100,260,W,H,"✕");K.draw(g,top,180,260,W,H);g.text(String(d.length),122,332,13);a.info("±1 · "+a.T("left")+" "+(35-score));}
  function check(){if(score===35)return a.over("win",35);if(!d.length&&!col.some(function(c){return c.length&&near(c[c.length-1]);}))a.over("lose",score);}
  g.on("down",function(p){if(p.y>=255){if(p.x>=100&&p.x<145&&d.length){top=d.pop();draw();check();}return;}var i=(p.x-2)/47|0,c=col[i];if(!c||!c.length||!near(c[c.length-1]))return;top=c.pop();score++;draw();check();});
  draw();check();
});
