FXA.reg("turn-tiles",function(a){
  var N=4,S=78,g=a.canvas(N*S,N*S),rot=[],moves=0,pic=document.createElement("canvas"),p;pic.width=pic.height=N*S;p=pic.getContext("2d");
  var sky=p.createLinearGradient(0,0,0,N*S),h=180+a.rnd(60);sky.addColorStop(0,"hsl("+h+",75%,45%)");sky.addColorStop(1,"hsl("+(h+120)%360+",80%,80%)");p.fillStyle=sky;p.fillRect(0,0,N*S,N*S);
  function circle(x,y,r,c){p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,7);p.fill();}
  circle(70+a.rnd(170),80,44,"#fde047");for(var i=0;i<6;i++)circle(i*65,N*S+20-a.rnd(30),70+a.rnd(30),"hsl("+(90+a.rnd(60))+",55%,"+(28+i*4)+"%)");
  p.fillStyle="#b91c1c";p.beginPath();p.moveTo(60,200);p.lineTo(105,160);p.lineTo(150,200);p.fill();p.fillStyle="#fef3c7";p.fillRect(70,200,70,55);p.fillStyle="#78350f";p.fillRect(95,222,22,33);
  p.strokeStyle="#fff";p.lineWidth=5;p.beginPath();p.moveTo(0,N*S);p.quadraticCurveTo(N*S*.6,N*S*.55,N*S,N*S*.35);p.stroke();
  do{rot=[];for(i=0;i<N*N;i++)rot.push(a.rnd(4));}while(!rot.some(Boolean));
  function draw(){rot.forEach(function(r,i){var x=i%N*S,y=(i/N|0)*S;g.save();g.translate(x+S/2,y+S/2);g.rotate(r*Math.PI/2);g.drawImage(pic,x,y,S,S,-S/2,-S/2,S,S);g.restore();if(rot.some(Boolean)){g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=1;g.strokeRect(x+.5,y+.5,S-1,S-1);}});a.info("↻ "+moves);}
  g.on("down",function(q){var i=(q.y/S|0)*N+(q.x/S|0);if(i<0||i>=N*N)return;rot[i]=(rot[i]+1)%4;moves++;draw();if(!rot.some(Boolean))a.over("win",moves);});
  draw();
});
