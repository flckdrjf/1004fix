FXA.reg("seed-pits",function(a){
  /* 0~5 내 구멍, 6 내 창고, 7~12 상대 구멍, 13 상대 창고 */
  var b=[4,4,4,4,4,4,0,4,4,4,4,4,4,0],busy=false,g=a.canvas(340,200);
  function sow(s,i){var n=s[i],store=i<6?6:13,skip=i<6?13:6;s[i]=0;var k=i;while(n){k=(k+1)%14;if(k===skip)continue;s[k]++;n--;}
    if(k!==store&&s[k]===1&&(i<6?k<6:k>6&&k<13)&&s[12-k]){s[store]+=s[12-k]+1;s[12-k]=0;s[k]=0;}return k===store;}
  function empty(f){for(var i=f;i<f+6;i++)if(b[i])return false;return true;}
  function pos(i){if(i===6)return[315,100];if(i===13)return[25,100];return i<6?[70+i*40,140]:[70+(12-i)*40,60];}
  function draw(){g.box(0,0,340,200,"#92400e",24);for(var i=0;i<14;i++){var p=pos(i),store=i===6||i===13;if(store)g.box(p[0]-20,30,40,140,"#451a03",20);else g.dot(p[0],p[1],18,i<6?"#451a03":"#57290a");g.text(String(b[i]),p[0],p[1],18,"#fde68a");}
    a.info((busy?a.T("cpu"):a.T("you"))+" · "+b[6]+" : "+b[13]);}
  function end(){if(empty(0)||empty(7)){for(var i=0;i<6;i++){b[6]+=b[i];b[13]+=b[7+i];b[i]=b[7+i]=0;}busy=false;draw();a.over(b[6]>b[13]?"win":b[6]<b[13]?"lose":"draw",b[6]);return true;}return false;}
  function cpu(){var opts=[7,8,9,10,11,12].filter(function(i){return b[i];}),best,bs=-1e9;opts.forEach(function(i){var s=b.slice(),again=sow(s,i),v=(s[13]-b[13])*3+(again?4:0)+Math.random();if(s[13]-b[13]>=0){var risk=0;for(var j=0;j<6;j++)if(s[j]){var t=s.slice();sow(t,j);risk=Math.max(risk,t[6]-s[6]);}v-=risk;}if(v>bs){bs=v;best=i;}});
    var again=sow(b,best);draw();if(end())return;if(again)return a.later(cpu,600);busy=false;draw();}
  g.on("down",function(p){if(busy||p.y<100)return;var i=Math.round((p.x-70)/40);if(i<0||i>5||!b[i])return;var again=sow(b,i);draw();if(end())return;if(!again){busy=true;draw();a.later(cpu,600);}});
  draw();
});
