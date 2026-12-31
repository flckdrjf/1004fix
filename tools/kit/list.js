/* 홈 화면 도구 목록에 새 도구 카드를 그립니다. */
(function () {
  var L=["ko","en","ja","zh","hi","es","ar"],CATS={fin:["금융·세금 더보기","More finance","金融ツール","更多金融工具","और वित्त टूल","Más finanzas","المزيد من المال"],web:["글·텍스트","Writing and text","文章・テキスト","文字工具","लेखन व पाठ","Texto y escritura","الكتابة والنص"],dev:["개발·디자인","Developer and design","開発・デザイン","开发与设计","डेवलपर व डिज़ाइन","Desarrollo y diseño","التطوير والتصميم"],img:["이미지·PDF 더보기","More image and PDF","画像・PDF","图片与PDF","चित्र व PDF","Imagen y PDF","الصور وPDF"],day:["생활·시간·재미","Everyday and time","生活・時間","生活与时间","रोज़मर्रा व समय","Día a día","الحياة اليومية"]};
  var box=document.getElementById("kitList");if(!box||!window.FXTL)return;var last;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function draw(){
    var i=L.indexOf((document.documentElement.lang||"en").slice(0,2));if(i<0)i=1;if(i===last)return;last=i;box.textContent="";
    Object.keys(CATS).forEach(function(c){
      var items=window.FXTL.filter(function(t){return t.cat===c;});if(!items.length)return;
      var g=el("div","tool-group"),h=el("div","group-head"),grid=el("div","grid");g.id="group-kit-"+c;g.setAttribute("data-group","kit-"+c);
      h.appendChild(el("h3","group-title",CATS[c][i]));h.appendChild(el("span","group-count",String(items.length)));g.appendChild(h);
      items.forEach(function(t){var a=el("a","tool-card"),ic=el("div","tool-icon",t.icon),body=el("div","tool-body");a.href="tools/"+t.id+".html";a.setAttribute("data-tool",t.id);ic.setAttribute("aria-hidden","true");body.appendChild(el("h4",null,t.t[i]));body.appendChild(el("p",null,t.d[i]));a.appendChild(ic);a.appendChild(body);grid.appendChild(a);});
      g.appendChild(grid);box.appendChild(g);
    });
  }
  draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
