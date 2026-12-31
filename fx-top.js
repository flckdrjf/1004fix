/* 첫 화면: 이달 1위(그 아래 메모)·2위·3위는 바로 쓸 수 있게, 4위부터는 한 줄에 상자 하나 */
(function () {
  "use strict";
  var tools = document.getElementById("tools");
  var root = document.querySelector(".fxh:not(.fxh-reqbox)");
  if (!tools || !root) return;
  var calc = root.firstElementChild; /* 계산기 칸. root 에 남는 것은 메모와 저장 안내 */
  var T = {
    ko: ["🏆 이달의 도구 순위", "이번 달 1등", "{n}위", "회", "써 주세요, 올라가고 싶어요! 내일 순위에 반영돼요 (한국시간 0시)", "계산기", "순위는 매일 0시(한국 시각)에 바뀌고, 횟수는 바로 올라가요. 매달 1일은 지난달 순위로 시작해요.", "더하기·빼기·곱하기·나누기를 바로 계산해요."],
    en: ["🏆 This month's tool ranking", "No. 1 this month", "#{n}", "uses", "Please use me, I want to climb! Counts toward tomorrow's ranking (00:00 Korea time)", "Calculator", "The order updates every day at 00:00 (Korea time); counts update live. Each month starts from last month's ranking.", "Add, subtract, multiply and divide right away."],
    es: ["🏆 Ranking de herramientas del mes", "N.º 1 del mes", "N.º {n}", "usos", "¡Úsame, quiero subir! Cuenta para el ranking de mañana (00:00, hora de Corea)", "Calculadora", "El orden cambia cada día a las 00:00 (hora de Corea); los usos se actualizan al momento. Cada mes empieza con el ranking del mes anterior.", "Suma, resta, multiplica y divide al momento."],
    ja: ["🏆 今月のツールランキング", "今月の1位", "{n}位", "回", "使ってください、上に行きたいです！ 明日の順位に反映されます（韓国時間0時）", "電卓", "順位は毎日0時(韓国時間)に更新、回数はすぐ増えます。毎月1日は先月の順位から始まります。", "足し算・引き算・掛け算・割り算がすぐできます。"],
    zh: ["🏆 本月工具排行榜", "本月第1名", "第{n}名", "次", "快来用我吧，我想往上升！ 计入明天的排名（韩国时间0点）", "计算器", "排名每天0点(韩国时间)更新，次数实时增加。每月1日按上月排名开始。", "加减乘除，马上算。"],
    hi: ["🏆 इस महीने की टूल रैंकिंग", "इस महीने नंबर 1", "#{n}", "बार", "मुझे इस्तेमाल करें, मुझे ऊपर जाना है! कल की रैंकिंग में जुड़ेगा (कोरिया समय रात 12 बजे)", "कैलकुलेटर", "क्रम रोज़ रात 12 बजे (कोरिया समय) बदलता है; गिनती तुरंत बढ़ती है। हर महीने की शुरुआत पिछले महीने की रैंकिंग से होती है।", "जोड़, घटाव, गुणा और भाग तुरंत करें।"],
    ar: ["🏆 ترتيب أدوات هذا الشهر", "الأول هذا الشهر", "المركز {n}", "مرة", "استخدمني، أريد أن أتقدّم! يُحتسب في ترتيب الغد (00:00 بتوقيت كوريا)", "الحاسبة", "يتغير الترتيب كل يوم الساعة 00:00 (بتوقيت كوريا) وتزيد الأعداد فورًا. يبدأ كل شهر بترتيب الشهر السابق.", "جمع وطرح وضرب وقسمة على الفور."]
  };
  function t() { var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(); return T[l] || T.en; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  var H = {"ko": "이번 달 도구 사용 순위 · 총 {n}개", "en": "This month's tool usage ranking · {n} tools", "es": "Ranking de uso de herramientas del mes · {n} en total", "ja": "今月のツール利用ランキング · 全{n}個", "zh": "本月工具使用排行榜 · 共{n}个", "hi": "इस महीने की टूल उपयोग रैंकिंग · कुल {n}", "ar": "ترتيب استخدام الأدوات هذا الشهر · {n} أداة"};
  var I = {"ko": ["📜 도구 순위표 역사관", "아직 이번 달 사용 횟수로 정해진 순서가 아니에요. 지금은 계산기 먼저, 나머지는 올린 순서예요.", "지금 순서는 지난달 순위예요. 이번 달 횟수는 다음 날 0시에 반영돼요.", "1등이 되는 조건", ["이번 달에 가장 많이 쓰인 도구가 1등이에요.", "결과가 나오거나 저장·인쇄·번역 단추를 눌러야 1회예요. 들어가 보기만 하면 0회예요.", "같은 사람이 같은 도구를 60초 안에 다시 쓰면 세지 않아요.", "횟수가 같으면 지난달에 더 많이 쓰인 도구, 그다음 계산기, 그다음 이름순이에요.", "순서는 매일 0시(한국 시각)에 바뀌고, 횟수 숫자는 바로 올라가요.", "횟수는 매달 1일 0부터 다시 세고, 1일은 지난달 순위로 시작해요."]], "en": ["📜 Ranking history", "This order is not from this month's usage yet: the calculator comes first, the rest in the order they were added.", "This is last month's order. This month's counts apply at the next 00:00.", "How a tool gets to No. 1", ["The most used tool this month is No. 1.", "One use counts only when a result appears or you press save, print or translate. Just opening a tool counts 0.", "The same person using the same tool again within 60 seconds is not counted.", "On equal counts: more uses last month, then the calculator, then name.", "The order changes daily at 00:00 (Korea time); the numbers update live.", "Counts restart from 0 on the 1st, which begins with last month's ranking."]], "es": ["📜 Historial del ranking", "Este orden aún no depende del uso de este mes: primero la calculadora y el resto en el orden en que se añadieron.", "Este es el orden del mes pasado. Los usos de este mes se aplican a las próximas 00:00.", "Cómo se llega al N.º 1", ["La herramienta más usada del mes es la N.º 1.", "Cuenta un uso solo cuando aparece un resultado o pulsas guardar, imprimir o traducir. Solo abrirla cuenta 0.", "Si la misma persona usa la misma herramienta otra vez en 60 segundos, no se cuenta.", "Con usos iguales: más usos el mes pasado, luego la calculadora, luego el nombre.", "El orden cambia cada día a las 00:00 (hora de Corea); los números se actualizan al momento.", "El día 1 los usos vuelven a 0 y se empieza con el ranking del mes anterior."]], "ja": ["📜 ランキング歴史館", "まだ今月の使用回数で決まった順番ではありません。今は電卓が先頭、残りは追加した順です。", "今の順番は先月の順位です。今月の回数は翌日0時に反映されます。", "1位になる条件", ["今月いちばん多く使われたツールが1位です。", "結果が出るか、保存・印刷・翻訳ボタンを押すと1回。開いただけでは0回です。", "同じ人が同じツールを60秒以内にもう一度使っても数えません。", "回数が同じ場合は、先月の回数が多い順、次に電卓、次に名前順です。", "順位は毎日0時(韓国時間)に変わり、回数はすぐ増えます。", "回数は毎月1日に0から数え直し、1日は先月の順位で始まります。"]], "zh": ["📜 排行榜历史馆", "目前的顺序还不是按本月使用次数排的：计算器在前，其余按上线顺序排列。", "当前是上月的排名。本月次数将在次日0点生效。", "怎样成为第1名", ["本月使用最多的工具为第1名。", "出现结果，或点击保存、打印、翻译按钮才算1次。只打开不算。", "同一人在60秒内再次使用同一工具不计数。", "次数相同时：上月次数多者在前，其次是计算器，再按名称。", "排名每天0点(韩国时间)更新，次数实时增加。", "每月1日次数从0重新计算，当天按上月排名开始。"]], "hi": ["📜 रैंकिंग इतिहास", "यह क्रम अभी इस महीने के उपयोग से तय नहीं हुआ है: पहले कैलकुलेटर, बाकी जोड़ने के क्रम में।", "यह पिछले महीने का क्रम है। इस महीने की गिनती अगले दिन रात 12 बजे लागू होगी।", "नंबर 1 कैसे बनता है", ["इस महीने सबसे ज़्यादा इस्तेमाल हुआ टूल नंबर 1 है।", "नतीजा आने या सेव, प्रिंट, अनुवाद बटन दबाने पर ही 1 गिना जाता है। सिर्फ़ खोलने पर 0।", "वही व्यक्ति वही टूल 60 सेकंड के भीतर दोबारा चलाए तो नहीं गिना जाता।", "बराबर गिनती पर: पिछले महीने ज़्यादा उपयोग, फिर कैलकुलेटर, फिर नाम।", "क्रम रोज़ रात 12 बजे (कोरिया समय) बदलता है; संख्या तुरंत बढ़ती है।", "हर महीने की 1 तारीख को गिनती 0 से शुरू होती है और क्रम पिछले महीने की रैंकिंग से।"]], "ar": ["📜 سجل الترتيب", "هذا الترتيب لم يُبنَ بعد على استخدام هذا الشهر: الحاسبة أولًا ثم الباقي حسب ترتيب الإضافة.", "هذا ترتيب الشهر الماضي. تُطبَّق أعداد هذا الشهر الساعة 00:00.", "كيف تصبح الأداة الأولى", ["الأداة الأكثر استخدامًا هذا الشهر هي الأولى.", "تُحتسب مرة فقط عند ظهور نتيجة أو الضغط على حفظ أو طباعة أو ترجمة. مجرد الفتح لا يُحتسب.", "إذا استخدم الشخص نفسه الأداة نفسها خلال 60 ثانية فلا تُحتسب.", "عند التساوي: الأكثر استخدامًا الشهر الماضي، ثم الحاسبة، ثم الاسم.", "يتغير الترتيب يوميًا الساعة 6 (بتوقيت كوريا) وتزيد الأعداد فورًا.", "تبدأ الأعداد من 0 في أول كل شهر، ويبدأ اليوم الأول بترتيب الشهر السابق."]]};
  function info() { return I[(document.documentElement.lang || "en").slice(0, 2).toLowerCase()] || I.en; }

  var css = el("style");
  css.textContent = ".fxk-top{max-width:640px;margin:12px auto}.fxk-top>h3{margin:0;font-size:22px;text-align:center}" +
    ".fxk-hist{display:block;width:max-content;margin:6px auto;padding:7px 14px;border-radius:999px;border:1.5px solid var(--accent,#2563eb);color:var(--accent,#2563eb);font-weight:800;font-size:14px;text-decoration:none}" +
    ".fxk-why{margin:0 0 12px;padding:10px 14px;border-radius:14px;border:1px solid var(--border-strong,#cfd9e6);background:var(--surface,#fff);font-size:13.5px;line-height:1.55}.fxk-why p{margin:0 0 6px;font-weight:800;color:var(--accent,#2563eb)}.fxk-why ul{margin:4px 0 0;padding-inline-start:18px}" +
    ".fxk-top .fxh{margin:0 auto 14px}" +
    ".fxk-card{border:2px solid #f5b301;border-radius:16px;margin:0 0 14px;overflow:hidden;background:var(--surface,#fff)}" +
    ".fxk-card>a{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:10px 14px;font-weight:900;text-decoration:none;color:inherit;background:rgba(245,179,1,.18)}" +
    ".fxk-card .fxk-name{font-size:21px}.fxk-card .fxk-first{font-size:15px;color:var(--accent,#2563eb)}.fxk-card .fxk-num{margin-inline-start:auto;font-size:17px;white-space:nowrap}" +
    ".fxk-card.r2 .fxk-name{font-size:19px}.fxk-card.r3 .fxk-name{font-size:17px}" +
    ".fxk-card iframe{display:block;width:100%;height:520px;border:0}.fxk-card>.fxh-card{border:0;border-radius:0;box-shadow:none}.fxk-card>.fxh-card>h3,.fxk-list>.fxh-card>h3{display:none}" +
    ".fxk-cup{position:relative;display:inline-block;line-height:1;font-style:normal}.c1{font-size:54px}.c2{font-size:36px}.c3{font-size:26px}" +
    ".fxk-cup::after{content:'✦';position:absolute;top:-4px;right:-6px;font-size:.45em;color:#fff;text-shadow:0 0 4px #f5b301,0 0 8px #fff;animation:fxkShine 1.3s ease-in-out infinite}.fxk-cup.c2::after{animation-delay:.45s}.fxk-cup.c3::after{animation-delay:.9s}" +
    "@keyframes fxkShine{0%,100%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:1;transform:scale(1.4) rotate(90deg)}}html.fx-still .fxk-cup::after{animation:none;opacity:.8}" +
    "#tools .section-head .eyebrow{display:none}#tools.fxk-on .tool-group{display:none}.fxk-card{position:relative}.fxk-card>.fxk-star{position:absolute;top:8px;inset-inline-end:8px}.fxk-card:not([data-id=calculator])>a{padding-inline-end:44px}" +
    ".fxk-list{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 8px}.fxk-list>a{grid-column:1}.fxk-list>.fxk-star{grid-column:2}.fxk-list>.fxh-card{grid-column:1/-1}.fxk-list>a{display:block;padding:12px 16px;border:1.5px solid var(--border-strong,#cfd9e6);border-radius:16px;background:var(--surface,#fff);text-decoration:none;color:inherit}" +
    ".fxk-list>a>b{display:flex;gap:8px;font-size:18px}.fxk-list>a>b span:first-child,.fxk-list>a>b i{flex:0 0 auto;white-space:nowrap}.fxk-list>a>b i{margin-inline-start:auto;font-style:normal;white-space:nowrap}" +
    ".fxk-list>a>span{display:block;margin-top:4px;font-size:14px;opacity:.8}.fxk-list>a>em{display:block;margin-top:4px;font-size:14px;font-style:normal;font-weight:800;color:var(--accent,#2563eb)}";
  css.textContent += ".fxk-roll{display:inline-block;animation:fxkRoll .8s ease-out}@keyframes fxkRoll{from{transform:translateY(100%);opacity:0}to{transform:none;opacity:1}}html.fx-still .fxk-roll{animation:none}";
  document.head.appendChild(css);

  var top = el("div", "fxk-top"), hist = el("a", "fxk-hist"), note = el("div", "fxk-why"), why = el("b"), rules = el("ul"), now = el("p"), list = el("div", "fxk-list");
  root.parentNode.insertBefore(top, root);
  hist.href = "/history"; note.appendChild(now); note.appendChild(why); note.appendChild(rules);
  top.appendChild(hist); top.appendChild(note); top.appendChild(root);
  var shown = null, built = "", calcOpen = false;

  var counts = {}, prev = {}, ranked = {}, cards = {};
  function cardOf(id) { return tools.querySelector('a.tool-card[data-tool="' + id + '"]'); }
  function name(id) {
    if (id === "calculator") return t()[5];
    var a = cardOf(id), h = a && a.querySelector("h4, h3, .tool-name, .tool-title");
    return h ? h.textContent.trim() : id;
  }
  /* 올린 순서(먼저 올린 것부터). 여기 없는 새 도구는 뒤에 붙음 */
  var ADDED = ("calculator base64-codec compound-interest-calc heating-cost-calc id-photo-maker image-compress-resize json-formatter loan-calculator markdown-html-converter net-salary-calc password-generator percent-unit-date-calc qr-code-generator severance-pay stock-avg-profit text-cleaner-counter url-encoder-decoder utm-builder vat-calculator withholding-3-3 world-time-converter bmi-calculator color-converter tip-bill-split-calculator travel-budget-calculator unix-timestamp-converter translator color-palette-extractor cooking-ratio-scaler deposit-interest-calc exif-viewer-stripper favicon-generator fuel-cost-calc image-rotate-flip watermark-maker-local japan-era-converter pdf-merge-split label-studio").split(" ");
  function byAdded(a, b) {
    var x = ADDED.indexOf(a), y = ADDED.indexOf(b);
    return (x < 0 ? ADDED.length : x) - (y < 0 ? ADDED.length : y); /* 둘 다 새 도구면 화면에 놓인 순서 */
  }
  function ids() {
    var all = ["calculator"];
    tools.querySelectorAll("a.tool-card[data-tool]").forEach(function (a) { var id = a.getAttribute("data-tool"); if (all.indexOf(id) < 0) all.push(id); });
    /* 0시에 정한 이번 달 횟수 → 같으면 지난달 횟수 → 계산기 → 올린 순서 */
    return all.sort(function (a, b) { return (ranked[b] || 0) - (ranked[a] || 0) || (prev[b] || 0) - (prev[a] || 0) || byAdded(a, b); });
  }
  function num(id) { return (counts[id] || 0).toLocaleString() + (/^(ko|ja|zh)/.test(document.documentElement.lang) ? "" : " ") + t()[3]; }

  /* 도구 화면을 광고·방문통계·머리글 없이 첫 화면 안에 그대로 띄움(같은 사이트 파일만) */
  function embed(id, frame) {
    fetch("/tools/" + id).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (html) {
      var d = new DOMParser().parseFromString(html, "text/html");
      d.querySelectorAll('script[src*="googlesyndication"], script[src*="cloudflareinsights"], script[src*="fx-retention"], script[src*="fx-comment"], script[src*="fx-guide"], meta[name="google-adsense-account"], .ad-slot').forEach(function (n) { n.remove(); });
      var base = d.createElement("base"); base.href = location.origin + "/tools/"; base.target = "_top";
      var flag = d.createElement("script"); flag.textContent = "window.FX_TOOL=" + JSON.stringify(id) + ";";
      var st = d.createElement("style");
      st.textContent = "header,footer,#fxHeader,.site-header,.site-footer,.fx-save-bar,.breadcrumb{display:none!important}body{padding-top:0!important}";
      d.head.insertBefore(flag, d.head.firstChild); d.head.insertBefore(base, d.head.firstChild); d.head.appendChild(st);
      frame.srcdoc = "<!DOCTYPE html>" + d.documentElement.outerHTML;
    }).catch(function () { frame.parentNode.removeChild(frame); });
  }
  var seen = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { seen.unobserve(e.target); embed(e.target.getAttribute("data-id"), e.target); } });
  }, { rootMargin: "300px" }) : null;

  function card(id) {
    var c = el("div", "fxk-card"), a = el("a");
    c.setAttribute("data-id", id);
    a.href = id === "calculator" ? "#" : "/tools/" + id;
    if (id === "calculator") a.addEventListener("click", function (ev) { ev.preventDefault(); });
    c.appendChild(a);
    if (id !== "calculator") {
      var f = el("iframe"); f.setAttribute("data-id", id); f.loading = "lazy"; c.appendChild(f);
      f.addEventListener("load", function () {
        function fit() { try { var box = f.contentDocument.querySelector(".fxu"), h = box ? box.getBoundingClientRect().bottom + 24 : f.contentDocument.body.scrollHeight; if (h > 100) f.style.height = Math.min(h + 8, 2200) + "px"; } catch (e) {} }
        /* 첫 화면에는 입력과 결과까지만: 그 아래 설명 글은 접음 */
        try {
          var doc = f.contentDocument, found = doc.querySelectorAll(window.FxUse.sel(id)), last = found[found.length - 1];
          var node = last && (last.closest(".result-card, section, .result-box, .res, .card") || last);
          while (node && node !== doc.body) {
            for (var s = node.nextElementSibling; s; s = s.nextElementSibling) if (!/^(SCRIPT|STYLE)$/.test(s.tagName) && !s.classList.contains("fxu")) s.style.display = "none";
            node = node.parentElement;
          }
        } catch (e) {}
        fit(); setTimeout(fit, 800);
        try { new ResizeObserver(fit).observe(f.contentDocument.body); } catch (e) {}
      });
      if (seen) seen.observe(f); else embed(id, f);
    }
    return c;
  }
  function box(id, i) {
    var d = t(), a = el("a"), line = el("b"), card = cardOf(id), p = card && card.querySelector("p");
    a.href = id === "calculator" ? "#" : "/tools/" + id; a.setAttribute("data-id", id);
    line.appendChild(el("span", "", d[2].replace("{n}", i + 1))); line.appendChild(el("span", "", name(id))); line.appendChild(el("i"));
    a.appendChild(line);
    a.appendChild(el("span", "", id === "calculator" ? d[7] : p ? p.textContent.trim() : ""));
    a.appendChild(el("em", "", d[4]));
    if (id === "calculator") a.addEventListener("click", function (ev) { ev.preventDefault(); calcOpen = !calcOpen; calc.hidden = !calcOpen; });
    return a;
  }
  /* 즐겨찾기 별: 순위 칸마다 하나 */
  function stars() {
    var make = window.FxRetention && window.FxRetention.makeStar;
    if (!make) return;
    top.querySelectorAll(".fxk-card, .fxk-list > a").forEach(function (n) {
      var id = n.getAttribute("data-id");
      if (id === "calculator" || (n.nextElementSibling && n.nextElementSibling.classList.contains("fxk-star")) || n.querySelector(":scope > .fxk-star")) return;
      var star = make(id, "fxk-star");
      if (n.tagName === "A") n.parentNode.insertBefore(star, n.nextSibling); else n.appendChild(star);
    });
  }
  window.addEventListener("load", stars);
  /* 순서는 들어올 때(와 언어를 바꿀 때) 한 번만 정함: 쓰는 중에 칸이 움직이면 입력이 날아감 */
  function label() {
    var d = t(), lang = document.documentElement.lang;
    /* 제목의 도구 수는 실제 카드 수로 맞춤 */
    var n = tools.querySelectorAll("a.tool-card[data-tool]").length + 1; /* + 첫 화면 계산기 */
    var title = document.getElementById("gridTitle"), text = (H[(lang || "en").slice(0, 2).toLowerCase()] || H.en).replace("{n}", n);
    if (title && title.textContent !== text) title.textContent = text;
    if (!shown) return;
        var w = info();
    hist.textContent = w[0]; why.textContent = w[3];
    now.textContent = Object.keys(ranked).length ? "" : Object.keys(prev).length ? w[2] : w[1];
    now.hidden = !now.textContent;
    if (rules.getAttribute("data-l") !== lang) {
      rules.setAttribute("data-l", lang); rules.textContent = "";
      w[4].forEach(function (x) { rules.appendChild(el("li", "", x)); });
    }
    if (built !== lang + shown.join()) {
      built = lang + shown.join();
      var best = shown.slice(0, 3);
      try { localStorage.setItem("fx_top3", JSON.stringify(best)); } catch (e) {} /* 지우기 청소 로봇은 1~3위만 */
      if (top.getAttribute("data-ids") !== best.join()) {
        top.setAttribute("data-ids", best.join());
        top.querySelectorAll(":scope > .fxk-card").forEach(function (c) { c.remove(); });
        best.forEach(function (id, i) {
          var c = cards[id] || (cards[id] = card(id));
          c.className = "fxk-card r" + (i + 1);
          if (i === 0) top.insertBefore(c, root); else top.appendChild(c);
          if (id === "calculator") { calc.hidden = false; c.appendChild(calc); }
        });
        top.appendChild(list);
      }
      best.forEach(function (id, i) {
        var a = cards[id].querySelector("a"), cup = el("i", "fxk-cup c" + (i + 1), ["🏆", "🥈", "🥉"][i]);
        cup.setAttribute("aria-hidden", "true");
        var old = a.querySelector(".fxk-num");
        a.textContent = ""; a.appendChild(cup); a.appendChild(el("span", "fxk-name", name(id)));
        if (i === 0) a.appendChild(el("span", "fxk-first", d[1]));
        a.appendChild(old || el("span", "fxk-num"));
      });
      list.textContent = "";
      shown.slice(3).forEach(function (id, i) {
        list.appendChild(box(id, i + 3));
        if (id === "calculator") { calc.hidden = !calcOpen; list.appendChild(calc); }
      });
      stars();
      tools.classList.add("fxk-on"); /* 순위 상자가 분류 카드 목록을 대신함(카드는 검색엔진용으로 문서에 남김) */
    }
    shown.slice(0, 3).forEach(function (id) { put(cards[id].querySelector(".fxk-num"), num(id)); });
    list.querySelectorAll(":scope > a").forEach(function (a) { put(a.querySelector("i"), num(a.getAttribute("data-id"))); });
  }
  window.addEventListener("message", function (ev) {
    if (ev.origin !== location.origin || !ev.data || !ev.data.fxUse) return;
    counts[ev.data.fxUse] = ev.data.count; label();
  });
  window.addEventListener("fx-live", function (ev) {
    var c = ev.detail.counts, up = false;
    Object.keys(c).forEach(function (id) { if (c[id] > (counts[id] || 0)) { counts[id] = c[id]; up = true; } });
    if (up) label();
  });
  /* 숫자가 늘어난 칸만 아래에서 위로 굴러 올라옴 */
  function put(el, text) {
    if (el.textContent === text) return;
    var had = el.textContent !== "";
    el.textContent = text;
    if (had) { el.classList.remove("fxk-roll"); void el.offsetWidth; el.classList.add("fxk-roll"); }
  }
  window.addEventListener("fx-use", function (ev) { counts[ev.detail.id] = ev.detail.count; label(); });
  new MutationObserver(function () { setTimeout(function () { if (shown) shown = ids(); label(); }, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  /* 아래로 내려오면 "맨 위로" 단추 */
  var UP = { ko: "맨 위로", en: "Top", es: "Arriba", ja: "トップへ", zh: "回到顶部", hi: "ऊपर", ar: "إلى الأعلى" };
  var up = el("button", "fxk-up"), upCss = el("style");
  up.type = "button"; up.hidden = true;
  upCss.textContent = ".fxk-up{position:fixed;inset-inline-end:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:40;min-height:40px;padding:6px 12px;border:0;border-radius:999px;background:var(--accent,#2563eb);color:var(--accent-ink,#fff);font:800 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.3);cursor:pointer;opacity:.94}.fxk-up[hidden]{display:none}";
  document.head.appendChild(upCss); document.body.appendChild(up);
  /* 그 밑의 "아래로" 단추: 누를 때마다 화면 한 장만큼 내려감 */
  var DOWN = { ko: "아래로", en: "Down", es: "Abajo", ja: "下へ", zh: "向下", hi: "नीचे", ar: "إلى الأسفل" };
  var down = el("button", "fxk-up fxk-down");
  down.type = "button"; down.hidden = true;
  upCss.textContent += ".fxk-up:not(.fxk-down){bottom:calc(64px + env(safe-area-inset-bottom,0px))}";
  document.body.appendChild(down);
  function clearOfAds(btn) {
    var b = btn.getBoundingClientRect();
    btn.style.visibility = Array.prototype.some.call(document.querySelectorAll("ins.adsbygoogle, .ad-slot"), function (a) {
      var r = a.getBoundingClientRect();
      return r.height > 0 && r.bottom > b.top && r.top < b.bottom && r.right > b.left && r.left < b.right;
    }) ? "hidden" : "";
  }
  function downShow() {
    down.hidden = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
    if (!down.hidden) clearOfAds(down);
  }
  down.addEventListener("click", function () { window.scrollBy({ top: window.innerHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  window.addEventListener("scroll", downShow, { passive: true });
  window.addEventListener("resize", downShow);
  if (window.ResizeObserver) new ResizeObserver(downShow).observe(document.body);
  function upLabel() {
    down.textContent = "↓ " + (DOWN[(document.documentElement.lang || "en").slice(0, 2)] || DOWN.en); up.textContent = "↑ " + (UP[(document.documentElement.lang || "en").slice(0, 2)] || UP.en); }
  function upShow() {
    up.hidden = window.scrollY < window.innerHeight;
    if (up.hidden) return;
    var b = up.getBoundingClientRect(); /* 광고 위는 덮지 않음 */
    up.style.visibility = Array.prototype.some.call(document.querySelectorAll("ins.adsbygoogle, .ad-slot"), function (a) {
      var r = a.getBoundingClientRect();
      return r.height > 0 && r.bottom > b.top && r.top < b.bottom && r.right > b.left && r.left < b.right;
    }) ? "hidden" : "";
  }
  up.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  window.addEventListener("scroll", upShow, { passive: true });
  new MutationObserver(upLabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  upLabel(); upShow(); downShow();

  label();
  function load() {
    fetch("/api/use").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d) { counts = d.counts || {}; prev = d.prev || {}; ranked = d.rank || {}; }
    }).catch(function () {}).then(function () { shown = ids(); label(); });
  }
  load();
})();
