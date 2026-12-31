/* 1004fix 도구 공용 틀 (직접 제작). 모든 계산·처리는 브라우저 안에서만 합니다. */
(function () {
"use strict";
var L=["ko","en","ja","zh","hi","es","ar"],HTML=["ko","en","ja","zh-CN","hi","es","ar"],LOC=["ko-KR","en-US","ja-JP","zh-CN","hi-IN","es-ES","ar-EG-u-nu-latn"];
var TOOLS={},li=1,id,meta,app,vals={},runs=[],timers=[],cleanup=[];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
function T(k){var w=window.FXW[k];return w?w.split("|")[li]:k;}
function add(e,p){(p||app).appendChild(e);return e;}
function changed(){runs.forEach(safe);}
function safe(f){try{var r=f();if(r&&r.catch)r.catch(fail);}catch(e){fail(e);}}
var errBox;function fail(){if(errBox)errBox.textContent=T("bad");}
function field(key,input){var w=add(el("div","fld")),l=el("label",null,T(key)),n="f"+Object.keys(vals).length+"_"+w.parentNode.childElementCount;input.id=n;l.htmlFor=n;w.appendChild(l);w.appendChild(input);return input;}
function bind(key,input,def,prop){prop=prop||"value";input[prop]=key in vals?vals[key]:def;vals[key]=input[prop];
  ["input","change"].forEach(function(ev){input.addEventListener(ev,function(){vals[key]=input[prop];if(errBox)errBox.textContent="";changed();});});return input;}
var api={
  el:el,T:T,add:add,
  lang:function(){return L[li];},
  fmt:function(n,d){if(!isFinite(n))return"-";return new Intl.NumberFormat(LOC[li],{maximumFractionDigits:d===undefined?2:d}).format(n);},
  num:function(key,def){var i=el("input");i.type="number";i.inputMode="decimal";i.step="any";field(key,i);bind(key,i,String(def));return function(){var n=parseFloat(i.value);if(!isFinite(n))throw new Error("num");return n;};},
  line:function(key,def,type){var i=el("input");i.type=type||"text";field(key,i);bind(key,i,def||"");return function(){return i.value;};},
  area:function(key,def){var i=el("textarea");i.rows=6;field(key,i);bind(key,i,def||"");return function(){return i.value;};},
  sel:function(key,opts,def){var s=el("select");opts.forEach(function(o){var p=el("option",null,T(o));p.value=o;s.appendChild(p);});field(key,s);bind(key,s,def||opts[0]);return function(){return s.value;};},
  check:function(key,def){var w=add(el("label","chk")),i=el("input");i.type="checkbox";w.appendChild(i);w.appendChild(document.createTextNode(" "+T(key)));bind(key,i,!!def,"checked");return function(){return i.checked;};},
  file:function(key,accept,multi,fn){var i=el("input");i.type="file";i.accept=accept;i.multiple=!!multi;field(key,i);i.addEventListener("change",function(){if(errBox)errBox.textContent="";if(i.files.length)safe(function(){return fn(multi?Array.from(i.files):i.files[0]);});});return i;},
  btn:function(key,fn,parent){var b=el("button","btn",T(key));b.type="button";b.addEventListener("click",function(){if(errBox)errBox.textContent="";safe(fn);});return add(b,parent);},
  row:function(){return add(el("div","btns"));},
  /* 결과 표: [[라벨, 값], …] */
  table:function(){var t=add(el("dl","res"));return function(rows){t.textContent="";rows.forEach(function(r){t.appendChild(el("dt",null,T(r[0])));t.appendChild(el("dd",null,String(r[1])));});};},
  big:function(){var d=add(el("div","out big"));return function(s){d.textContent=s;};},
  note:function(key){return add(el("p","note",T(key)));},
  /* 복사 버튼이 달린 결과 상자 */
  result:function(){var i=el("textarea");i.rows=6;i.readOnly=true;field("result",i);var b=el("button","btn",T("copy"));b.type="button";b.addEventListener("click",function(){i.select();var ok=function(){b.textContent=T("copied");setTimeout(function(){b.textContent=T("copy");},1200);};if(navigator.clipboard)navigator.clipboard.writeText(i.value).then(ok,function(){});else{document.execCommand("copy");ok();}});add(b);return function(s){i.value=s;};},
  download:function(blob,name){var a=el("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);},
  canvas:function(){var c=el("canvas","cv");add(c);return c;},
  savePng:function(c,name,type){api.btn("download",function(){if(!c.width)return fail();c.toBlob(function(b){if(b)api.download(b,name+"."+(type==="image/jpeg"?"jpg":type==="image/webp"?"webp":"png"));else fail();},type||"image/png",.92);});},
  image:function(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){URL.revokeObjectURL(u);res(im);};im.onerror=function(){rej(new Error("img"));};im.src=u;});},
  run:function(f){runs.push(f);},
  every:function(f,ms){var t=setInterval(f,ms);timers.push(t);return t;},
  onLeave:function(f){cleanup.push(f);},
  script:function(src){return new Promise(function(res,rej){if(window.PDFLib)return res();var s=el("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
};
function render(){timers.forEach(clearInterval);timers=[];cleanup.forEach(function(f){try{f();}catch(e){}});cleanup=[];runs=[];app.textContent="";errBox=null;TOOLS[id](api);errBox=add(el("p","err"));errBox.setAttribute("role","alert");changed();}
function apply(code){li=L.indexOf(code);if(li<0)li=1;document.documentElement.lang=HTML[li];document.title=meta.t[li]+" — Fix";
  document.getElementById("h1").textContent=meta.t[li];document.getElementById("sub").textContent=meta.d[li];document.getElementById("back").textContent=T("back");
  document.querySelectorAll(".lang-switch button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===L[li]));});render();}
window.FXT={reg:function(tid,fn){TOOLS[tid]=fn;var root=document.querySelector("main[data-kit]");if(!root||root.getAttribute("data-kit")!==tid)return;
  id=tid;app=document.getElementById("app");meta=window.FXTL.filter(function(t){return t.id===tid;})[0];
  document.querySelectorAll(".lang-switch button").forEach(function(b){b.addEventListener("click",function(){var l=b.getAttribute("data-lang");store("fix_lang",l);apply(l);});});
  var s=store("fix_theme");if(s==="dark"||s==="light")document.documentElement.setAttribute("data-theme",s);
  document.getElementById("themeBtn").addEventListener("click",function(){var c=document.documentElement.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=c==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",n);store("fix_theme",n);});
  apply(window.FIX_PAGE_LANG||store("fix_lang")||(navigator.language||"en").slice(0,2));
}};
})();
