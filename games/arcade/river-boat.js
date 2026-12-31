FXA.reg("river-boat",function(a){
  /* 0 늑대 1 염소 2 양배추: 사공 없이 늑대+염소, 염소+양배추를 두면 안 됩니다. */
  var E=["🐺","🐐","🥬"],side,man,boat,moves=0;
  var left=a.add(a.el("div","bank")),water=a.add(a.el("div","water")),right=a.add(a.el("div","bank"));
  var go=a.btn("🛶 ⇄",function(){man=1-man;if(boat>=0)side[boat]=man;moves++;var lost=side[0]===side[1]&&side[0]!==man||side[1]===side[2]&&side[1]!==man;boat=-1;draw();if(lost)return a.over("lose",null);if(man===1&&side.every(function(s){return s===1;}))a.over("win",moves);},"btn");a.add(go);
  function draw(){[left,right].forEach(function(box,k){box.textContent="";side.forEach(function(s,i){if(s!==k||boat===i)return;var b=a.btn(E[i],function(){if(man===k){boat=i;draw();}},"stick");box.appendChild(b);});});
    water.textContent="";var b=a.btn("🧑‍🌾"+(boat>=0?E[boat]:""),function(){boat=-1;draw();},"stick");water.style.textAlign=man?"right":"left";water.appendChild(b);a.info("⇄ "+moves);}
  side=[0,0,0];man=0;boat=-1;draw();
});
