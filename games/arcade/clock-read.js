FXA.reg("clock-read",function(a){
  var g=a.canvas(260,260),score=0,left=45,ans="",grid=a.grid(2),bs=[0,1,2,3].map(function(){var b=a.btn("",function(){if(b.textContent===ans)score++;else left=Math.max(1,left-3);next();},"sq");b.style.aspectRatio="2.4";b.style.fontSize="24px";grid.appendChild(b);return b;});
  function f(m){var h=Math.floor(m/60)%12;return(h||12)+":"+String(m%60).padStart(2,"0");}
  function next(){var m=a.rnd(144)*5;ans=f(m);var set=[ans];while(set.length<4){var w=f((m+[60,-60,5,-5,30,15][a.rnd(6)]+720)%720);if(set.indexOf(w)<0)set.push(w);}a.shuffle(set).forEach(function(s,i){bs[i].textContent=s;});
    g.clearRect(0,0,260,260);g.dot(130,130,126,"#1e293b");g.dot(130,130,118,"#f8fafc");for(var h=1;h<=12;h++){var t=h*Math.PI/6;g.text(String(h),130+Math.sin(t)*98,130-Math.cos(t)*98,18,"#0f172a");}
    function hand(t,len,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.beginPath();g.moveTo(130,130);g.lineTo(130+Math.sin(t)*len,130-Math.cos(t)*len);g.stroke();}
    hand(m/720*Math.PI*2,56,8,"#0f172a");hand(m%60/60*Math.PI*2,84,5,"#dc2626");g.dot(130,130,7,"#0f172a");show();}
  function show(){a.info(a.T("time")+" "+left+" "+a.T("sec")+" · "+a.T("score")+" "+score);}
  next();a.every(function(){left--;show();if(left<=0)a.over("win",score);},1000);
});
