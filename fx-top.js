/* 첫 화면: 이달 1위(그 아래 메모)·2위·3위는 바로 쓸 수 있게, 4위부터는 한 줄에 상자 하나 */
(function () {
  "use strict";
  var tools = document.getElementById("tools");
  var root = document.querySelector(".fxh:not(.fxh-reqbox)");
  if (!tools || !root) return;
  var calc = root.firstElementChild; /* 계산기 칸. root 에 남는 것은 메모와 저장 안내 */
  var T = {
    ko: ["🏆 이달의 도구 순위", "이번 달 1등", "{n}위", "회", "써 주세요, 올라가고 싶어요!", "계산기", "순위는 매일 아침 6시에 바뀌고, 횟수는 바로 올라가요. 매달 1일은 지난달 순위로 시작해요.", "더하기·빼기·곱하기·나누기를 바로 계산해요."],
    en: ["🏆 This month's tool ranking", "No. 1 this month", "#{n}", "uses", "Please use me, I want to climb!", "Calculator", "The order updates every morning at 6:00 (Korea time); counts update live. Each month starts from last month's ranking.", "Add, subtract, multiply and divide right away."],
    es: ["🏆 Ranking de herramientas del mes", "N.º 1 del mes", "N.º {n}", "usos", "¡Úsame, quiero subir!", "Calculadora", "El orden cambia cada mañana a las 6:00 (hora de Corea); los usos se actualizan al momento. Cada mes empieza con el ranking del mes anterior.", "Suma, resta, multiplica y divide al momento."],
    ja: ["🏆 今月のツールランキング", "今月の1位", "{n}位", "回", "使ってください、上に行きたいです！", "電卓", "順位は毎朝6時(韓国時間)に更新、回数はすぐ増えます。毎月1日は先月の順位から始まります。", "足し算・引き算・掛け算・割り算がすぐできます。"],
    zh: ["🏆 本月工具排行榜", "本月第1名", "第{n}名", "次", "快来用我吧，我想往上升！", "计算器", "排名每天早上6点(韩国时间)更新，次数实时增加。每月1日按上月排名开始。", "加减乘除，马上算。"],
    hi: ["🏆 इस महीने की टूल रैंकिंग", "इस महीने नंबर 1", "#{n}", "बार", "मुझे इस्तेमाल करें, मुझे ऊपर जाना है!", "कैलकुलेटर", "क्रम रोज़ सुबह 6 बजे (कोरिया समय) बदलता है; गिनती तुरंत बढ़ती है। हर महीने की शुरुआत पिछले महीने की रैंकिंग से होती है।", "जोड़, घटाव, गुणा और भाग तुरंत करें।"],
    ar: ["🏆 ترتيب أدوات هذا الشهر", "الأول هذا الشهر", "المركز {n}", "مرة", "استخدمني، أريد أن أتقدّم!", "الحاسبة", "يتغير الترتيب كل صباح الساعة 6 (بتوقيت كوريا) وتزيد الأعداد فورًا. يبدأ كل شهر بترتيب الشهر السابق.", "جمع وطرح وضرب وقسمة على الفور."]
  };
  function t() { var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(); return T[l] || T.en; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  var css = el("style");
  css.textContent = ".fxk-top{max-width:640px;margin:12px auto}.fxk-top>h3{margin:0;font-size:22px;text-align:center}.fxk-top>p{margin:4px 0 10px;font-size:12.5px;opacity:.7;text-align:center}" +
    ".fxk-top .fxh{margin:0 auto 14px}" +
    ".fxk-card{border:2px solid #f5b301;border-radius:16px;margin:0 0 14px;overflow:hidden;background:var(--surface,#fff)}" +
    ".fxk-card>a{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:10px 14px;font-weight:900;text-decoration:none;color:inherit;background:rgba(245,179,1,.18)}" +
    ".fxk-card .fxk-name{font-size:21px}.fxk-card .fxk-first{font-size:15px;color:var(--accent,#2563eb)}.fxk-card .fxk-num{margin-inline-start:auto;font-size:17px;white-space:nowrap}" +
    ".fxk-card.r2 .fxk-name{font-size:19px}.fxk-card.r3 .fxk-name{font-size:17px}" +
    ".fxk-card iframe{display:block;width:100%;height:520px;border:0}.fxk-card>.fxh-card{border:0;border-radius:0;box-shadow:none}.fxk-card>.fxh-card>h3,.fxk-list>.fxh-card>h3{display:none}" +
    ".fxk-cup{position:relative;display:inline-block;line-height:1;font-style:normal}.c1{font-size:54px}.c2{font-size:36px}.c3{font-size:26px}" +
    ".fxk-cup::after{content:'✦';position:absolute;top:-4px;right:-6px;font-size:.45em;color:#fff;text-shadow:0 0 4px #f5b301,0 0 8px #fff;animation:fxkShine 1.3s ease-in-out infinite}.fxk-cup.c2::after{animation-delay:.45s}.fxk-cup.c3::after{animation-delay:.9s}" +
    "@keyframes fxkShine{0%,100%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:1;transform:scale(1.4) rotate(90deg)}}@media (prefers-reduced-motion:reduce){.fxk-cup::after{animation:none;opacity:.8}}" +
    "#tools.fxk-on .tool-group{display:none}.fxk-card{position:relative}.fxk-card>.fxk-star{position:absolute;top:8px;inset-inline-end:8px}.fxk-card:not([data-id=calculator])>a{padding-inline-end:44px}" +
    ".fxk-list{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 8px}.fxk-list>a{grid-column:1}.fxk-list>.fxk-star{grid-column:2}.fxk-list>.fxh-card{grid-column:1/-1}.fxk-list>a{display:block;padding:12px 16px;border:1.5px solid var(--border-strong,#cfd9e6);border-radius:16px;background:var(--surface,#fff);text-decoration:none;color:inherit}" +
    ".fxk-list>a>b{display:flex;gap:8px;font-size:18px}.fxk-list>a>b span:first-child,.fxk-list>a>b i{flex:0 0 auto;white-space:nowrap}.fxk-list>a>b i{margin-inline-start:auto;font-style:normal;white-space:nowrap}" +
    ".fxk-list>a>span{display:block;margin-top:4px;font-size:14px;opacity:.8}.fxk-list>a>em{display:block;margin-top:4px;font-size:14px;font-style:normal;font-weight:800;color:var(--accent,#2563eb)}";
  document.head.appendChild(css);

  var top = el("div", "fxk-top"), head = el("h3"), note = el("p"), list = el("div", "fxk-list");
  root.parentNode.insertBefore(top, root);
  top.appendChild(head); top.appendChild(note); top.appendChild(root);
  var shown = null, built = "", calcOpen = false;

  var counts = {}, prev = {}, order = [], cards = {};
  function cardOf(id) { return tools.querySelector('a.tool-card[data-tool="' + id + '"]'); }
  function name(id) {
    if (id === "calculator") return t()[5];
    var a = cardOf(id), h = a && a.querySelector("h4, h3, .tool-name, .tool-title");
    return h ? h.textContent.trim() : id;
  }
  function byName(a, b) {
    if (a === "calculator" || b === "calculator") return a === "calculator" ? -1 : 1; /* 횟수가 같으면 계산기가 앞 */
    var x = name(a), y = name(b), lx = /^[\x00-\x7f]/.test(x), ly = /^[\x00-\x7f]/.test(y);
    return lx !== ly ? (lx ? -1 : 1) : x.localeCompare(y, document.documentElement.lang || "en");
  }
  function ids() {
    var all = ["calculator"];
    tools.querySelectorAll("a.tool-card[data-tool]").forEach(function (a) { var id = a.getAttribute("data-tool"); if (all.indexOf(id) < 0) all.push(id); });
    /* 오늘 순위(서버가 아침 6시에 정함) 다음에, 나머지는 지난달 순위 순 */
    var first = order.filter(function (id) { return all.indexOf(id) >= 0; });
    return first.concat(all.filter(function (id) { return first.indexOf(id) < 0; }).sort(function (a, b) { return (prev[b] || 0) - (prev[a] || 0) || byName(a, b); }));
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
    document.querySelectorAll('[data-i18n="gridTitle"], [data-i18n="gridEyebrow"]').forEach(function (h) {
      var next = h.textContent.replace(/\d+/, n); if (next !== h.textContent) h.textContent = next;
    });
    if (!shown) return;
    head.textContent = d[0]; note.textContent = d[6];
    if (built !== lang + shown.join()) {
      built = lang + shown.join();
      var best = shown.slice(0, 3);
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
        a.textContent = ""; a.appendChild(cup); a.appendChild(el("span", "fxk-name", name(id)));
        if (i === 0) a.appendChild(el("span", "fxk-first", d[1]));
        a.appendChild(el("span", "fxk-num"));
      });
      list.textContent = "";
      shown.slice(3).forEach(function (id, i) {
        list.appendChild(box(id, i + 3));
        if (id === "calculator") { calc.hidden = !calcOpen; list.appendChild(calc); }
      });
      stars();
      tools.classList.add("fxk-on"); /* 순위 상자가 분류 카드 목록을 대신함(카드는 검색엔진용으로 문서에 남김) */
    }
    shown.slice(0, 3).forEach(function (id) { cards[id].querySelector(".fxk-num").textContent = num(id); });
    list.querySelectorAll(":scope > a").forEach(function (a) { a.querySelector("i").textContent = num(a.getAttribute("data-id")); });
  }
  window.addEventListener("message", function (ev) {
    if (ev.origin !== location.origin || !ev.data || !ev.data.fxUse) return;
    counts[ev.data.fxUse] = ev.data.count; label();
  });
  window.addEventListener("fx-use", function (ev) { counts[ev.detail.id] = ev.detail.count; label(); });
  new MutationObserver(function () { setTimeout(function () { if (shown) shown = ids(); label(); }, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  /* 아래로 내려오면 "맨 위로" 단추 */
  var UP = { ko: "맨 위로", en: "Top", es: "Arriba", ja: "トップへ", zh: "回到顶部", hi: "ऊपर", ar: "إلى الأعلى" };
  var up = el("button", "fxk-up"), upCss = el("style");
  up.type = "button"; up.hidden = true;
  upCss.textContent = ".fxk-up{position:fixed;inset-inline-end:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:40;min-height:40px;padding:6px 12px;border:0;border-radius:999px;background:var(--accent,#2563eb);color:var(--accent-ink,#fff);font:800 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.3);cursor:pointer;opacity:.94}.fxk-up[hidden]{display:none}";
  document.head.appendChild(upCss); document.body.appendChild(up);
  function upLabel() { up.textContent = "↑ " + (UP[(document.documentElement.lang || "en").slice(0, 2)] || UP.en); }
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
  upLabel(); upShow();

  label();
  function load() {
    fetch("/api/use").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d) { counts = d.counts || {}; prev = d.prev || {}; order = d.order || []; }
    }).catch(function () {}).then(function () { shown = ids(); label(); });
  }
  load();
})();
