FXA.reg("cake-flip",function(a){
  var N=7,s,moves=0,g=a.canvas(320,N*40+20);
  do{s=a.shuffle([1,2,3,4,5,6,7]);}while(s.every(function(v,i){return v===i+1;}));
  function draw(){g.box(0,0,g.w,g.h,"#fef3c7",10);s.forEach(function(v,i){var w=50+v*34;g.box(160-w/2,12+i*40,w,34,"hsl("+(20+v*6)+",80%,"+(72-v*5)+"%)",17);g.text(String(v),160,29+i*40,18,"#111");});a.info("⇅ "+moves);}
  g.on("down",function(p){var i=Math.floor((p.y-10)/40);if(i<1||i>=N)return;s=s.slice(0,i+1).reverse().concat(s.slice(i+1));moves++;draw();if(s.every(function(v,k){return v===k+1;}))a.over("win",moves);});
  draw();
});
