FXA.reg("sum-thirteen",function(a){
  var K=FXCARD,W=42,H=58,g=a.canvas(332,420),d=K.deck(a),py=[],waste=[],sel=null,left=28,redeal=2;
  for(var r=0;r<7;r++){py.push(d.splice(0,r+1));}
  function pos(r,i){return[166-(r+1)*23+i*46+2,6+r*36];}
  function open(r,i){return py[r][i]!==null&&(r===6||py[r+1][i]===null&&py[r+1][i+1]===null);}
  function draw(){g.box(0,0,332,420,"#065f46",8);py.forEach(function(row,r){row.forEach(function(c,i){if(c===null)return;var p=pos(r,i);K.draw(g,c,p[0],p[1],W,H,sel&&sel.r===r&&sel.i===i);if(!open(r,i))g.box(p[0],p[1],W,H,"rgba(0,0,0,.18)",5);});});
    if(d.length)K.back(g,80,340,W,H);else K.slot(g,80,340,W,H,redeal?"↻":"✕");if(waste.length)K.draw(g,waste[waste.length-1],140,340,W,H,sel&&sel.w);a.info("A=1 J=11 Q=12 K=13 · "+a.T("left")+" "+left);}
  function val(s){return K.rank(s.w?waste[waste.length-1]:py[s.r][s.i]);}
  function remove(s){if(s.w)waste.pop();else{py[s.r][s.i]=null;left--;}}
  function pick(s){if(val(s)===13){remove(s);sel=null;}else if(sel&&!(sel.w&&s.w)&&!(sel.r===s.r&&sel.i===s.i&&!s.w)&&val(sel)+val(s)===13){remove(sel);remove(s);sel=null;}else sel=s;draw();if(!left)a.over("win",28);}
  g.on("down",function(p){if(p.y>=335){if(p.x>=80&&p.x<122){sel=null;if(d.length)waste.push(d.pop());else if(redeal){redeal--;d=waste.reverse();waste=[];}draw();}else if(p.x>=140&&p.x<182&&waste.length)pick({w:1});return;}
    for(var r=6;r>=0;r--)for(var i=0;i<=r;i++){var q=pos(r,i);if(py[r][i]!==null&&p.x>=q[0]&&p.x<q[0]+W&&p.y>=q[1]&&p.y<q[1]+H){if(open(r,i))pick({r:r,i:i});return;}}});
  a.add(a.btn("🏁",function(){a.over("lose",28-left);},"btn ghost"));
  draw();
});
