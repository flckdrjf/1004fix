/* 게임 목록 화면에 새 게임 카드를 그립니다. */
(function () {
  var L=["ko","en","ja","zh","hi","es","ar"],PLAY=["플레이","Play","プレイ","开始","खेलें","Jugar","العب"];
  var box=document.getElementById("arcadeList");if(!box||!window.FXG)return;
  function draw(){
    var i=L.indexOf((document.documentElement.lang||"en").slice(0,2));if(i<0)i=1;box.textContent="";
    window.FXG.forEach(function(g){
      var a=document.createElement("a");a.className="card card-react";a.href="/games/"+g.id;
      a.innerHTML='<div class="card-top"><span class="card-ic" aria-hidden="true"></span></div><h2></h2><p></p><span class="play"></span>';
      a.querySelector(".card-ic").textContent=g.icon;a.querySelector("h2").textContent=g.t[i];a.querySelector("p").textContent=g.d[i];a.querySelector(".play").textContent=PLAY[i];
      box.appendChild(a);
    });
  }
  draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
