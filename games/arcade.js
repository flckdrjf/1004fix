/* 1004fix 게임 공용 틀 (직접 제작). 게임은 FXA.reg(id, fn) 으로 등록합니다. 소리·외부 그림·글꼴은 쓰지 않습니다. */
(function () {
"use strict";
var L=["ko","en","ja","zh","hi","es","ar"],HTML=["ko","en","ja","zh-CN","hi","es","ar"];
var UI={start:["시작하기","Start","スタート","开始","शुरू","Empezar","ابدأ"],again:["다시하기","Play again","もう一度","再玩一次","फिर खेलें","Otra vez","العب مجددًا"],
score:["점수","Score","得点","得分","स्कोर","Puntos","النقاط"],best:["내 최고","My best","自己ベスト","最佳","सर्वश्रेष्ठ","Mi récord","أفضل نتيجة"],
win:["성공!","You win!","クリア！","胜利！","जीत गए!","¡Ganaste!","فزت!"],lose:["게임 끝","Game over","ゲームオーバー","游戏结束","खेल खत्म","Fin del juego","انتهت اللعبة"],
draw:["비겼어요","Draw","引き分け","平局","बराबरी","Empate","تعادل"],back:["← 미니게임","← Mini games","← ミニゲーム","← 小游戏","← मिनी गेम","← Minijuegos","→ الألعاب"],
time:["시간","Time","時間","时间","समय","Tiempo","الوقت"],sec:["초","s","秒","秒","से","s","ث"],left:["남음","Left","残り","剩余","बचे","Quedan","المتبقي"],
moves:["횟수","Moves","手数","步数","चालें","Jugadas","النقلات"],
you:["내 차례","Your turn","あなたの番","轮到你","आपकी बारी","Tu turno","دورك"],cpu:["컴퓨터 차례","Computer…","コンピューター…","电脑思考中","कंप्यूटर…","Turno de la máquina","دور الحاسوب"]};
var GAMES={},meta={},root,stage,info,acts,id,li=1,timers=[],raf=0,keyf=null,state="idle",last=null;
function $(i){return document.getElementById(i);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function T(k){return UI[k][li];}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
function stop(){timers.forEach(function(x){clearTimeout(x);clearInterval(x);});timers=[];cancelAnimationFrame(raf);keyf=null;}
function btn(text,fn,cls){var b=el("button",cls||"btn",text);b.type="button";b.addEventListener("click",fn);return b;}
function bestText(){var m=meta[id],v=store("fx_best_"+id);if(v==null)return"";return T("best")+" "+v+(m.u?" "+T("sec"):"");}
function idle(){
  stage.textContent="";acts.textContent="";
  if(!last){info.textContent=bestText();stage.appendChild(btn(T("start"),start,"btn big"));return;}
  info.textContent=T(last.kind);
  stage.appendChild(el("div","score long",last.score==null?T(last.kind):(meta[id].u?T("time")+" "+last.score+" "+T("sec"):T(meta[id].low?"moves":"score")+" "+last.score)));
  stage.appendChild(el("p","note",bestText()));
  acts.appendChild(btn(T("again"),start));
}
var api={
  el:el,btn:btn,T:T,
  rnd:function(n){return Math.floor(Math.random()*n);},
  shuffle:function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;},
  info:function(t){info.textContent=t;},
  add:function(e){stage.appendChild(e);return e;},
  later:function(f,ms){timers.push(setTimeout(f,ms));},
  every:function(f,ms){timers.push(setInterval(f,ms));},
  keys:function(f){keyf=f;},
  loop:function(f){var p=0;(function step(t){raf=requestAnimationFrame(step);var dt=p&&t?Math.min(.05,(t-p)/1000):0;p=t||0;if(state==="play")f(dt);})();},
  /* 화면 폭에 맞춰 줄어드는 캔버스. 좌표는 항상 w×h 기준입니다. */
  canvas:function(w,h){
    var c=el("canvas","cv");c.width=w*2;c.height=h*2;c.style.maxWidth=w+"px";c.style.aspectRatio=w+"/"+h;
    var g=c.getContext("2d");g.scale(2,2);stage.appendChild(c);
    function pos(ev){var r=c.getBoundingClientRect();return{x:(ev.clientX-r.left)*w/r.width,y:(ev.clientY-r.top)*h/r.height};}
    g.on=function(type,f){c.addEventListener("pointer"+type,function(ev){ev.preventDefault();if(state!=="play")return;f(pos(ev),ev);});};
    g.w=w;g.h=h;g.box=function(x,y,bw,bh,col,r){g.fillStyle=col;g.beginPath();if(g.roundRect)g.roundRect(x,y,bw,bh,r||0);else g.rect(x,y,bw,bh);g.fill();};
    g.dot=function(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
    g.text=function(s,x,y,size,col){g.fillStyle=col||"#fff";g.font="800 "+size+"px system-ui";g.textAlign="center";g.textBaseline="middle";g.fillText(s,x,y);};
    return g;
  },
  grid:function(cols,cls){var d=el("div","gb "+(cls||""));d.style.gridTemplateColumns="repeat("+cols+",1fr)";d.dir="ltr";stage.appendChild(d);return d;},
  /* kind: win | lose | draw. score 는 숫자 또는 null. 지면(low 게임) 기록을 저장하지 않습니다. */
  over:function(kind,score){
    if(state!=="play")return;state="over";stop();
    var m=meta[id];
    if(score!=null&&!(m.low&&kind!=="win")){var b=store("fx_best_"+id);if(b==null||(m.low?score<+b:score>+b))store("fx_best_"+id,score);}
    else if(m.low)score=null;
    last={kind:kind,score:score};
    if(window.fxRank&&!m.nr&&score>0&&!(m.low&&kind!=="win"))window.fxRank(Math.round(m.u?score*1000:score));
    timers.push(setTimeout(idle,900));
  }
};
function start(){stop();last=null;state="play";if(window.fxPlay)window.fxPlay(id);stage.textContent="";acts.textContent="";info.textContent="";GAMES[id](api);
  if(stage.firstChild&&stage.getBoundingClientRect().top<0)stage.scrollIntoView();}
function apply(code){
  li=L.indexOf(code);if(li<0)li=1;var m=meta[id];
  document.documentElement.lang=HTML[li];document.title=m.t[li]+" — Fix";
  $("h1").textContent=m.t[li];$("sub").textContent=m.d[li];$("back").textContent=T("back");
  document.querySelectorAll(".lang-switch button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===L[li]));});
  stop();state="idle";last=null;idle();
}
window.FXA={reg:function(gid,fn){
  GAMES[gid]=fn;root=document.querySelector("main[data-arcade]");if(!root||root.getAttribute("data-arcade")!==gid)return;
  id=gid;stage=$("stage");info=$("info");acts=$("acts");
  window.FXG.forEach(function(g){meta[g.id]=g;});
  document.querySelectorAll(".lang-switch button").forEach(function(b){b.addEventListener("click",function(){var l=b.getAttribute("data-lang");store("fix_lang",l);apply(l);});});
  function theme(t){document.documentElement.setAttribute("data-theme",t);}
  var s=store("fix_theme");if(s==="dark"||s==="light")theme(s);
  $("themeBtn").addEventListener("click",function(){var c=document.documentElement.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=c==="dark"?"light":"dark";theme(n);store("fix_theme",n);});
  document.addEventListener("keydown",function(ev){if(state!=="play"||!keyf)return;if(/^(Arrow| )/.test(ev.key))ev.preventDefault();keyf(ev.key);});
  apply(window.FIX_PAGE_LANG||store("fix_lang")||(navigator.language||"en").slice(0,2));
}};
})();
