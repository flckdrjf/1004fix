/* 1004fix 순발력 게임 (직접 만든 게임). 페이지의 <main data-game> 값으로 종류를 고릅니다. */
(function () {
"use strict";
var GAMES={"number-tap": {"u": " ms", "t": {"ar": "اضغط من 1 إلى 16", "ko": "1~16 순서 누르기", "en": "Tap 1 to 16", "ja": "1〜16 順番タッチ", "zh": "按顺序点 1~16", "hi": "1 से 16 क्रम से छुएँ", "es": "Toca del 1 al 16"}, "d": {"ar": "اضغط الأرقام المبعثرة من 1 إلى 16 بأسرع ما يمكن.", "ko": "흩어진 숫자를 1부터 16까지 가장 빨리 누르세요.", "en": "Tap the shuffled numbers from 1 to 16 as fast as you can.", "ja": "ばらばらの数字を1から16まで最速で押そう。", "zh": "以最快速度从 1 点到 16。", "hi": "बिखरे अंकों को 1 से 16 तक सबसे तेज़ छुएँ।", "es": "Toca los números del 1 al 16 lo más rápido posible."}}, "color-word": {"u": "", "t": {"ar": "لون الكلمة", "ko": "글자 색 맞히기", "en": "Color Word", "ja": "文字の色あて", "zh": "辨色挑战", "hi": "रंग पहचानो", "es": "Color de la palabra"}, "d": {"ar": "اضغط لون الحبر لا معنى الكلمة. 20 ثانية، والخطأ يخصم نقطة.", "ko": "글자의 뜻이 아니라 글자의 색을 누르세요. 20초 동안 맞힌 개수, 틀리면 1점 감점.", "en": "Tap the ink color, not what the word says. 20 seconds; a miss costs 1.", "ja": "文字の意味ではなく文字の色を押そう。20秒間、ミスは-1。", "zh": "点击字的颜色而不是字义。限时 20 秒，答错扣 1 分。", "hi": "शब्द नहीं, उसका रंग छुएँ। 20 सेकंड; गलती पर -1।", "es": "Toca el color de la tinta, no la palabra. 20 s; fallar resta 1."}}, "dot-hit": {"u": "", "t": {"ar": "التقط النقطة", "ko": "점 잡기", "en": "Catch the Dot", "ja": "ドットキャッチ", "zh": "点圆点", "hi": "बिंदु पकड़ो", "es": "Atrapa el punto"}, "d": {"ar": "اضغط أكبر عدد من النقاط خلال 15 ثانية.", "ko": "여기저기 나타나는 점을 15초 동안 많이 누르세요.", "en": "Tap as many popping dots as you can in 15 seconds.", "ja": "15秒間、出てくる点をできるだけ多くタップ。", "zh": "15 秒内尽量多点击出现的圆点。", "hi": "15 सेकंड में जितने हो सकें बिंदु छुएँ।", "es": "Toca todos los puntos que puedas en 15 segundos."}}, "stop-timing": {"u": " ms", "t": {"ar": "توقّف عند 5 ثوانٍ", "ko": "5초에 멈추기", "en": "Stop at 5 Seconds", "ja": "5秒ぴったりストップ", "zh": "5 秒挑战", "hi": "5 सेकंड पर रोको", "es": "Para en 5 segundos"}, "d": {"ar": "تختفي الساعة بعد ثانيتين. توقف عند 5.00 تمامًا، والأقل خطأً يفوز.", "ko": "시계가 2초 뒤 가려집니다. 정확히 5.00초에 멈추세요. 오차가 작을수록 1등.", "en": "The clock hides after 2 seconds. Stop at exactly 5.00. Smallest error wins.", "ja": "2秒後に時計が隠れます。5.00秒ぴったりで止めよう。誤差が小さいほど上位。", "zh": "2 秒后计时隐藏，请正好在 5.00 秒停下。误差越小越好。", "hi": "2 सेकंड बाद घड़ी छिप जाती है। ठीक 5.00 पर रोकें। कम अंतर जीतता है।", "es": "El reloj se oculta a los 2 s. Para en 5.00 exactos. Gana el menor error."}}, "number-type": {"u": " ms", "t": {"ar": "كتابة الأرقام", "ko": "숫자 타자 속도", "en": "Number Typing", "ja": "数字タイピング", "zh": "数字打字速度", "hi": "अंक टाइपिंग", "es": "Tecleo de números"}, "d": {"ar": "اكتب خمسة أعداد من 4 خانات بأسرع ما يمكن.", "ko": "네 자리 숫자 5개를 가장 빨리 입력하세요.", "en": "Type five 4-digit numbers as fast as you can.", "ja": "4桁の数字5つを最速で入力しよう。", "zh": "以最快速度输入 5 组四位数。", "hi": "चार अंकों की 5 संख्याएँ सबसे तेज़ टाइप करें।", "es": "Escribe cinco números de 4 cifras lo más rápido posible."}}}, UI={"ar": {"start": "ابدأ", "again": "العب مجددًا", "share": "تحدَّ صديقًا", "back": "→ الألعاب", "miss": "خطأ", "done": "انتهى!", "copied": "تم النسخ. أرسله إلى صديقك.", "challenge": "{g}: نتيجتي {s}! هل تغلبني؟", "time": "ث"}, "ko": {"start": "시작", "again": "다시 하기", "share": "친구에게 도전장", "back": "← 미니게임", "miss": "틀렸어요", "done": "끝!", "copied": "복사했습니다. 붙여 넣어 보내세요.", "challenge": "{g} 내 기록 {s}! 이겨 볼래?", "time": "초"}, "en": {"start": "Start", "again": "Play again", "share": "Challenge a friend", "back": "← Mini games", "miss": "Miss", "done": "Done!", "copied": "Copied. Paste it to your friend.", "challenge": "{g}: I got {s}! Can you beat me?", "time": "s"}, "ja": {"start": "スタート", "again": "もう一度", "share": "友だちに挑戦状", "back": "← ミニゲーム", "miss": "ミス", "done": "終了！", "copied": "コピーしました。貼り付けて送ってね。", "challenge": "{g} 私の記録は{s}！勝てる？", "time": "秒"}, "zh": {"start": "开始", "again": "再玩一次", "share": "向朋友下战书", "back": "← 小游戏", "miss": "错了", "done": "结束！", "copied": "已复制，粘贴发给朋友吧。", "challenge": "{g} 我的成绩 {s}！敢来挑战吗？", "time": "秒"}, "hi": {"start": "शुरू", "again": "फिर खेलें", "share": "दोस्त को चुनौती", "back": "← मिनी गेम्स", "miss": "गलत", "done": "ख़त्म!", "copied": "कॉपी हो गया। दोस्त को भेजें।", "challenge": "{g}: मेरा स्कोर {s}! हरा पाओगे?", "time": "से"}, "es": {"start": "Empezar", "again": "Jugar otra vez", "share": "Retar a un amigo", "back": "← Minijuegos", "miss": "Fallo", "done": "¡Fin!", "copied": "Copiado. Pégalo a tu amigo.", "challenge": "{g}: ¡hice {s}! ¿Me ganas?", "time": "s"}}, COLORS={"ar": ["أحمر", "أزرق", "أخضر", "أصفر"], "ko": ["빨강", "파랑", "초록", "노랑"], "en": ["Red", "Blue", "Green", "Yellow"], "ja": ["赤", "青", "緑", "黄"], "zh": ["红", "蓝", "绿", "黄"], "hi": ["लाल", "नीला", "हरा", "पीला"], "es": ["Rojo", "Azul", "Verde", "Amarillo"]}, HEX=["#dc2626","#2563eb","#15803d","#ca8a04"];
var HTML={ar:"ar",ko:"ko",en:"en",ja:"ja",zh:"zh-CN",hi:"hi",es:"es",ar:"ar"};
var root=document.querySelector("main[data-game]"), id=root.getAttribute("data-game"), G=GAMES[id];
var lang="en", timers=[], raf=0, result=null, running=false;
function $(i){return document.getElementById(i);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function T(k){return UI[lang][k];}
var stage=$("stage"), info=$("info"), acts=$("acts");
function later(f,ms){timers.push(setTimeout(f,ms));}
function every(f,ms){timers.push(setInterval(f,ms));}
function stop(){timers.forEach(function(x){clearTimeout(x);clearInterval(x);});timers=[];cancelAnimationFrame(raf);running=false;}
function rnd(n){return Math.floor(Math.random()*n);}
function sec(ms){return (ms/1000).toFixed(3)+" s";}
function shown(s){return id==="number-tap"||id==="number-type"?sec(s):id==="stop-timing"?"±"+sec(s):String(s);}
function button(text,fn,cls){var b=el("button",cls||"btn",text);b.type="button";b.addEventListener("click",fn);return b;}
function finish(score,label,time,noRank){
  stop();if(time)label=score+({ar:" نقطة",ko:"점",en:" pts",ja:"点",zh:"分",hi:" अंक",es:" pts"}[lang])+" · "+sec(time);result={s:score,label:label};
  if(window.fxRank&&!noRank)window.fxRank(score,time);
  idle();
}
function idle(){
  stage.textContent="";acts.textContent="";
  if(!result){info.textContent="";stage.appendChild(button(T("start"),start,"btn big"));return;}
  info.textContent=T("done");
  stage.appendChild(el("div","score"+(result.label?" long":""),result.label||shown(result.s)));
  acts.appendChild(button(T("again"),start));
  var said=el("p","note");
  acts.appendChild(button(T("share"),function(){
    var text=(/[?&]room=/.test(location.search)?"1004fix 👥 ":"")+T("challenge").replace("{g}",G.t[lang]).replace("{s}",result.label&&id!=="stop-timing"?result.label:shown(result.s))+" "+location.origin+location.pathname+location.search;
    if(navigator.share){navigator.share({text:text}).catch(function(){});}
    else if(navigator.clipboard){navigator.clipboard.writeText(text).then(function(){said.textContent=T("copied");});}
  },"btn ghost"));
  acts.appendChild(said);
}
var INFO={"ar": ["التالي", "الوقت المتبقي", "النقاط", "", "ث"], "ko": ["다음", "남은 시간", "점수", "번째", "초"], "en": ["Next", "Time left", "Score", "", "s"], "ja": ["次", "残り", "得点", "問目", "秒"], "zh": ["下一个", "剩余", "得分", "题", "秒"], "hi": ["अगला", "बचा समय", "स्कोर", "", "से"], "es": ["Siguiente", "Quedan", "Puntos", "", "s"]};
function nf(i){return (INFO[lang]||INFO.en)[i];}
var MODES={
 "number-tap":function(){
  var next=1,t0=performance.now(),grid=el("div","grid4"),a=[];
  for(var i=1;i<=16;i++)a.push(i);
  for(i=15;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t;}
  a.forEach(function(n){var b=el("button","cell",n);b.type="button";b.addEventListener("pointerdown",function(){
    if(n!==next){b.classList.add("bad");setTimeout(function(){b.classList.remove("bad");},200);return;}
    b.classList.add("off");next++;info.textContent=next>16?"":nf(0)+" "+next+" / 16";
    if(next>16)finish(Math.round(performance.now()-t0));});grid.appendChild(b);});
  info.textContent=nf(0)+" 1 / 16";stage.appendChild(grid);
 },
 "color-word":function(){
  var score=0,left=20,ink=0,t0=performance.now(),hit=0,word=el("div","word"),grid=el("div","grid2");
  function show(){info.textContent=nf(1)+" "+left+" "+nf(4)+" · "+nf(2)+" "+score;}
  function next(){var w=rnd(4);ink=rnd(3);if(ink>=w)ink++;if(rnd(4)===0)ink=w;word.textContent=COLORS[lang][w];word.style.color=HEX[ink];}
  COLORS[lang].forEach(function(name,i){var b=el("button","cell",name);b.type="button";b.style.background=HEX[i];b.style.color="#fff";
    b.addEventListener("pointerdown",function(){if(i===ink){score++;hit=performance.now()-t0;}else score=Math.max(0,score-1);show();next();});grid.appendChild(b);});
  stage.appendChild(word);stage.appendChild(grid);next();show();
  every(function(){left--;show();if(left<=0)finish(score,null,Math.round(hit));},1000);
 },
 "dot-hit":function(){
  var score=0,left=15,t0=performance.now(),hit=0,area=el("div","area"),dot=el("button","dot");dot.type="button";dot.setAttribute("aria-label",G.t[lang]);
  function show(){info.textContent=nf(1)+" "+left+" "+nf(4)+" · "+nf(2)+" "+score;}
  function move(){dot.style.left=rnd(85)+"%";dot.style.top=rnd(83)+"%";}
  dot.addEventListener("pointerdown",function(){score++;hit=performance.now()-t0;show();move();});
  area.appendChild(dot);stage.appendChild(area);move();show();
  every(function(){left--;show();if(left<=0)finish(score,null,Math.round(hit));},1000);
 },
 "stop-timing":function(){
  var t0=performance.now(),clock=el("div","score","0.000");
  var b=button("STOP",function(){var ms=performance.now()-t0,err=Math.round(Math.abs(ms-5000));
    finish(err,sec(ms)+" (±"+sec(err)+")");},"btn big");
  function tick(){var s=(performance.now()-t0)/1000;clock.textContent=s<2?s.toFixed(3):"?.???";if(s>=10){finish(5000,"10.000+ s",0,true);return;}raf=requestAnimationFrame(tick);}
  stage.appendChild(clock);stage.appendChild(b);tick();
 },
 "number-type":function(){
  var n=0,t0=0,target=el("div","score"),input=el("input","typein");
  input.inputMode="numeric";input.autocomplete="off";input.maxLength=4;input.setAttribute("aria-label",G.t[lang]);
  function next(){target.textContent=String(1000+rnd(9000));input.value="";info.textContent=(n+1)+" / 5 "+nf(3);}
  input.addEventListener("keydown",function(ev){ev.stopPropagation();});
  input.addEventListener("paste",function(ev){ev.preventDefault();});input.addEventListener("drop",function(ev){ev.preventDefault();});
  input.addEventListener("input",function(){
    if(!t0)t0=performance.now();
    if(input.value===target.textContent){if(++n===5){finish(Math.round(performance.now()-t0));return;}next();}
  });
  stage.appendChild(target);stage.appendChild(input);next();t0=performance.now();input.focus();
 }
};
/* 3·2·1·시작 뒤에 문제를 보여 줍니다. 시간은 문제가 보인 때부터 잽니다. */
function start(){
  stop();running=true;result=null;if(window.fxPlay)window.fxPlay(id);stage.textContent="";acts.textContent="";info.textContent="";
  var big=el("div","score");big.setAttribute("aria-live","assertive");stage.appendChild(big);
  if(id==="number-type"){var keep=el("input","typein");keep.inputMode="numeric";keep.style.opacity="0";keep.setAttribute("aria-hidden","true");keep.addEventListener("keydown",function(ev){ev.stopPropagation();});stage.appendChild(keep);keep.focus();} /* 휴대폰 키보드를 미리 띄움 */
  var steps=["3","2","1",T("start")+"!"],i=0;
  (function step(){
    if(i<steps.length){big.textContent=steps[i];timers.push(setTimeout(step,i++<3?800:500));return;}
    big.remove();MODES[id]();var k=stage.querySelector('input[aria-hidden]');if(k)k.remove();
  })();
}
function apply(l){
  lang=UI[l]?l:"en";document.documentElement.lang=HTML[lang];document.title=G.t[lang]+" — Fix";
  $("h1").textContent=G.t[lang];$("sub").textContent=G.d[lang];$("back").textContent=T("back");
  document.querySelectorAll(".lang-switch button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===lang));});
  stop();idle();
}
document.querySelectorAll(".lang-switch button").forEach(function(b){b.addEventListener("click",function(){var l=b.getAttribute("data-lang");try{localStorage.setItem("fix_lang",l);}catch(e){}apply(l);});});
function theme(t){document.documentElement.setAttribute("data-theme",t);}
var saved;try{saved=localStorage.getItem("fix_theme");}catch(e){}
if(saved==="dark"||saved==="light")theme(saved);
$("themeBtn").addEventListener("click",function(){var c=document.documentElement.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=c==="dark"?"light":"dark";theme(n);try{localStorage.setItem("fix_theme",n);}catch(e){}});
var first;try{first=localStorage.getItem("fix_lang");}catch(e){}
apply(first||(navigator.language||"en").slice(0,2));
})();
