FXA.reg("balance-find",function(a){
  var N=9,heavy=a.rnd(N),side=[0,0,0,0,0,0,0,0,0],uses=0,answering=false,round=1,cells=[];
  var log=a.add(a.el("div","log")),grid=a.grid(3);
  var weigh=a.btn("⚖️",function(){var L=[],R=[];side.forEach(function(s,i){if(s===1)L.push(i);if(s===2)R.push(i);});if(!L.length||L.length!==R.length||uses>=2)return;uses++;var r=L.indexOf(heavy)>=0?">":R.indexOf(heavy)>=0?"<":"=";log.appendChild(a.el("div","out",L.map(function(i){return i+1;}).join(" ")+"  "+r+"  "+R.map(function(i){return i+1;}).join(" ")));side=side.map(function(){return 0;});draw();});a.add(weigh);
  var ans=a.btn("❓",function(){answering=!answering;draw();},"btn ghost");a.add(ans);
  function draw(){cells.forEach(function(b,i){b.textContent=(i+1)+(side[i]?side[i]===1?" ◀":" ▶":"");b.classList.toggle("sel",!!side[i]);});ans.classList.toggle("sel",answering);weigh.disabled=uses>=2;a.info((answering?"❓ ":"⚖️ "+(2-uses)+" · ")+round+" / 3");}
  for(var i=0;i<N;i++)(function(i){var b=a.btn("",function(){if(answering){if(i!==heavy){b.textContent="✕";return a.over("lose",round-1);}if(++round>3){round=3;return a.over("win",3);}heavy=a.rnd(N);uses=0;answering=false;side=side.map(function(){return 0;});log.textContent="";}else side[i]=(side[i]+1)%3;draw();},"sq");cells.push(b);grid.appendChild(b);})(i);
  draw();
});
