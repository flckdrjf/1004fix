/* 카드 게임 공용: 직접 그린 카드(글자·기호만). 0~51, 무늬=c/13|0, 숫자=c%13 */
window.FXCARD={
  deck:function(a){var d=[];for(var i=0;i<52;i++)d.push(i);return a.shuffle(d);},
  rank:function(c){return c%13+1;},suit:function(c){return c/13|0;},
  draw:function(g,c,x,y,w,h,sel){g.box(x,y,w,h,sel?"#fde047":"#fff",5);g.strokeStyle="#334155";g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);var s=c/13|0,r=["A","2","3","4","5","6","7","8","9","10","J","Q","K"][c%13],col=s===1||s===2?"#dc2626":"#111827";g.text(r+"♠♥♦♣"[s],x+w/2,y+11,Math.min(14,w*.36),col);g.text("♠♥♦♣"[s],x+w/2,y+h/2+8,w*.5,col);},
  back:function(g,x,y,w,h){g.box(x,y,w,h,"#1d4ed8",5);g.box(x+4,y+4,w-8,h-8,"#3b82f6",3);},
  slot:function(g,x,y,w,h,t){g.box(x,y,w,h,"rgba(255,255,255,.15)",5);if(t)g.text(t,x+w/2,y+h/2,18,"#d1fae5");}
};
