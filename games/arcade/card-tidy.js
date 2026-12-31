FXA.reg("card-tidy",function(a){
  var K=FXCARD,W=45,H=62,g=a.canvas(332,460),d=K.deck(a),col=[],stock,waste=[],found=[[],[],[],[]],sel=null,moves=0;
  for(var i=0;i<7;i++){col.push({down:d.splice(0,i),up:d.splice(0,1)});}stock=d;
  function cx(i){return 2+i*47;}
  function red(c){var s=K.suit(c);return s===1||s===2;}
  function onCol(c,i){var t=col[i].up[col[i].up.length-1];return t===undefined?!col[i].down.length&&K.rank(c)===13:red(c)!==red(t)&&K.rank(c)===K.rank(t)-1;}
  function onFound(c,f){return K.suit(c)===f&&K.rank(c)===found[f].length+1;}
  function gap(i){var c=col[i];return Math.min(22,(320-c.down.length*8)/Math.max(1,c.up.length));}
  function draw(){g.box(0,0,332,460,"#065f46",8);if(stock.length)K.back(g,cx(0),4,W,H);else K.slot(g,cx(0),4,W,H,"↻");
    if(waste.length)K.draw(g,waste[waste.length-1],cx(1),4,W,H,sel&&sel.from==="w");
    for(var f=0;f<4;f++){if(found[f].length)K.draw(g,found[f][found[f].length-1],cx(3+f),4,W,H);else K.slot(g,cx(3+f),4,W,H,"♠♥♦♣"[f]);}
    col.forEach(function(c,i){var y=76;if(!c.down.length&&!c.up.length)K.slot(g,cx(i),y,W,H,"K");c.down.forEach(function(){K.back(g,cx(i),y,W,H);y+=8;});c.up.forEach(function(v,k){K.draw(g,v,cx(i),y,W,H,sel&&sel.from===i&&k>=sel.k);y+=gap(i);});});
    a.info(a.T("score")+" "+found.reduce(function(s,f){return s+f.length;},0)+" / 52 · "+moves);}
  function take(){var cards;if(sel.from==="w")cards=[waste.pop()];else{cards=col[sel.from].up.splice(sel.k);if(!col[sel.from].up.length&&col[sel.from].down.length)col[sel.from].up.push(col[sel.from].down.pop());}moves++;sel=null;return cards;}
  function selCards(){return sel.from==="w"?[waste[waste.length-1]]:col[sel.from].up.slice(sel.k);}
  function toFound(){var cs=selCards();if(cs.length!==1)return false;var f=K.suit(cs[0]);if(!onFound(cs[0],f))return false;found[f].push(take()[0]);if(found.every(function(q){return q.length===13;}))a.over("win",moves);return true;}
  g.on("down",function(p){var i=Math.max(0,Math.min(6,(p.x-2)/47|0));
    if(p.y<70){if(i===0){sel=null;if(stock.length)waste.push(stock.pop());else{stock=waste.reverse();waste=[];}}else if(i===1&&waste.length){if(sel&&sel.from==="w"){if(!toFound())sel=null;}else sel={from:"w"};}else if(i>=3&&sel){if(!toFound())sel=null;}return draw();}
    var c=col[i],y=76+c.down.length*8,k=-1;for(var j=0;j<c.up.length;j++)if(p.y>=y+j*gap(i))k=j;if(p.y>y+(c.up.length-1)*gap(i)+H)k=-1;
    if(sel&&sel.from!==i&&onCol(selCards()[0],i)){var cards=take();col[i].up=col[i].up.concat(cards);}
    else if(sel&&sel.from===i&&sel.k===k){if(!toFound())sel=null;}
    else sel=k>=0?{from:i,k:k}:null;
    draw();});
  draw();
});
