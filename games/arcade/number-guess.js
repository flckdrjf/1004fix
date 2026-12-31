FXA.reg("number-guess",function(a){
  var secret=a.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,3).join(""),cur="",tries=0;
  var log=a.add(a.el("div","log")),show=a.add(a.el("div","score","_ _ _")),pad=a.grid(5,"pad"),keys=[];
  function paint(){show.textContent=(cur+"___").slice(0,3).split("").join(" ");keys.forEach(function(b,n){b.disabled=cur.indexOf(n)>=0;});}
  function put(n){if(cur.length>=3||cur.indexOf(n)>=0)return;cur+=n;paint();if(cur.length<3)return;
    var s=0,b=0;for(var i=0;i<3;i++){if(cur[i]===secret[i])s++;else if(secret.indexOf(cur[i])>=0)b++;}
    tries++;log.appendChild(a.el("div","note",tries+". "+cur+"  →  "+s+"S "+b+"B"));a.info(tries+" / 10");
    if(s===3)return a.over("win",tries);if(tries>=10){show.textContent=secret;return a.over("lose",null);}
    cur="";a.later(paint,350);}
  for(var n=0;n<10;n++)(function(n){var b=a.btn(String(n),function(){put(n);},"sq");keys.push(b);pad.appendChild(b);})(n);
  a.keys(function(k){if(k>="0"&&k<="9")put(+k);if(k==="Backspace"){cur=cur.slice(0,-1);paint();}});
  a.info("0 / 10");
});
