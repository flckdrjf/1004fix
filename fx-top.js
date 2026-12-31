/* 첫 화면: 이달 많이 쓴 1~3위는 바로 쓸 수 있게, 그 아래는 순위표(이름을 누르면 도구로) */
(function () {
  "use strict";
  var tools = document.getElementById("tools");
  var calc = document.querySelector(".fxh:not(.fxh-reqbox)");
  if (!tools || !calc) return;
  var T = {
    ko: ["🏆 이달의 도구 순위", "이달의 {n}위", "회", "전체 순위 보기", "접기", "계산기", "순위는 매일 아침 6시에 바뀌고, 횟수는 바로 올라가요."],
    en: ["🏆 This month's tool ranking", "#{n} this month", "uses", "Show full ranking", "Show less", "Calculator", "The order updates every morning at 6:00 (Korea time); counts update live."],
    es: ["🏆 Ranking de herramientas del mes", "N.º {n} del mes", "usos", "Ver todo el ranking", "Ver menos", "Calculadora", "El orden cambia cada mañana a las 6:00 (hora de Corea); los usos se actualizan al momento."],
    ja: ["🏆 今月のツールランキング", "今月の{n}位", "回", "全順位を見る", "閉じる", "電卓", "順位は毎朝6時(韓国時間)に更新、回数はすぐ増えます。"],
    zh: ["🏆 本月工具排行榜", "本月第{n}名", "次", "查看全部排名", "收起", "计算器", "排名每天早上6点(韩国时间)更新，次数实时增加。"],
    hi: ["🏆 इस महीने की टूल रैंकिंग", "इस महीने #{n}", "बार", "पूरी रैंकिंग देखें", "कम दिखाएँ", "कैलकुलेटर", "क्रम रोज़ सुबह 6 बजे (कोरिया समय) बदलता है; गिनती तुरंत बढ़ती है।"],
    ar: ["🏆 ترتيب أدوات هذا الشهر", "المركز {n} هذا الشهر", "مرة", "عرض الترتيب كاملًا", "عرض أقل", "الحاسبة", "يتغير الترتيب كل صباح الساعة 6 (بتوقيت كوريا) وتزيد الأعداد فورًا."]
  };
  function t() { var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(); return T[l] || T.en; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  function cup(i) { var c = el("b", "fxt-cup c" + (i + 1), "🏆"); c.setAttribute("aria-hidden", "true"); return c; }
  var css = el("style");
  css.textContent = ".fxt-top{max-width:640px;margin:12px auto}.fxt-top h3{margin:0 0 6px;font-size:20px;text-align:center}" +
    ".fxt-card{border:2px solid #f5b301;border-radius:14px;margin:0 0 12px;overflow:hidden;background:var(--surface,#fff)}" +
    ".fxt-card a{display:flex;justify-content:space-between;gap:8px;padding:10px 14px;font-weight:900;font-size:18px;text-decoration:none;color:inherit;background:rgba(245,179,1,.18)}" +
    ".fxt-card iframe{display:block;width:100%;height:520px;border:0}.fxt-rank{max-width:900px;margin:14px auto;text-align:center}" +
    ".fxt-rank h3{margin:0 0 4px;font-size:22px}.fxt-rank p{margin:0 0 10px;font-size:12.5px;opacity:.7}" +
    ".fxt-list{display:grid;grid-auto-flow:column;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(var(--r,13),auto);column-gap:22px;text-align:start}.fxt-list a{display:grid;grid-template-columns:2.2em 1.6em minmax(0,1fr) auto;align-items:center;gap:6px;padding:8px 4px;font-size:17px;font-weight:700;text-decoration:none;color:inherit;border-bottom:1px solid rgba(128,128,128,.25)}" +
    ".fxt-list a span:last-child{white-space:nowrap;font-weight:900;text-align:end}.fxt-list .fxt-cup{margin:0}" +
    ".fxt-more{margin-top:10px;font:inherit;font-weight:800;padding:9px 16px;border-radius:999px;border:1px solid var(--accent,#2563eb);background:transparent;color:var(--accent,#2563eb);cursor:pointer;display:none}" +
    ".fxt-cup{position:relative;display:inline-block;font-size:1.25em;line-height:1;margin-inline-end:4px}.fxt-cup.c2{filter:grayscale(1) brightness(1.35)}.fxt-cup.c3{filter:sepia(.7) saturate(2) hue-rotate(-20deg) brightness(.85)}" +
    ".fxt-cup::after{content:'✦';position:absolute;top:-6px;right:-5px;font-size:.6em;color:#fff;text-shadow:0 0 4px #f5b301,0 0 8px #fff;animation:fxtShine 1.3s ease-in-out infinite}.fxt-cup.c2::after{animation-delay:.45s}.fxt-cup.c3::after{animation-delay:.9s}" +
    "@keyframes fxtShine{0%,100%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:1;transform:scale(1.4) rotate(90deg)}}@media (prefers-reduced-motion:reduce){.fxt-cup::after{animation:none;opacity:.8}}" +
    "@media (max-width:760px){.fxt-list{grid-auto-flow:row;grid-template-columns:minmax(0,1fr);grid-template-rows:none}.fxt-list:not(.all) a:nth-child(n+11){display:none}.fxt-more{display:inline-block}}";
  document.head.appendChild(css);

  var top = el("div", "fxt-top"), rank = el("div", "fxt-rank"), head = el("h3"), note = el("p"), list = el("div", "fxt-list"), more = el("button", "fxt-more");
  more.type = "button";
  rank.appendChild(head); rank.appendChild(note); rank.appendChild(list); rank.appendChild(more);
  calc.parentNode.insertBefore(top, calc);
  var anchor = tools.querySelector(".tool-group");
  if (anchor) anchor.parentNode.insertBefore(rank, anchor); else tools.appendChild(rank);
  more.addEventListener("click", function () { list.classList.toggle("all"); label(); });

  var counts = {}, order = [], cards = {};
  function cardOf(id) { return tools.querySelector('a.tool-card[data-tool="' + id + '"]'); }
  function name(id) {
    if (id === "calculator") return t()[5];
    var a = cardOf(id), h = a && a.querySelector("h4, h3, .tool-name, .tool-title");
    return h ? h.textContent.trim() : id;
  }
  function byName(a, b) {
    var x = name(a), y = name(b), lx = /^[\x00-\x7f]/.test(x), ly = /^[\x00-\x7f]/.test(y);
    return lx !== ly ? (lx ? -1 : 1) : x.localeCompare(y, document.documentElement.lang || "en");
  }
  /* 아래 도구 카드도 분류 안에서 순위(동점은 이름) 순서로 */
  function sortCards(all) {
    tools.querySelectorAll(".tool-group .grid").forEach(function (grid) {
      var cardsIn = Array.prototype.slice.call(grid.querySelectorAll("a.tool-card[data-tool]"));
      cardsIn.sort(function (a, b) { return all.indexOf(a.getAttribute("data-tool")) - all.indexOf(b.getAttribute("data-tool")); });
      cardsIn.forEach(function (a) { var m = a.closest(".fxr-card-wrap") || a; m.parentNode.appendChild(m); });
    });
  }
  function ids() {
    var all = [];
    tools.querySelectorAll("a.tool-card[data-tool]").forEach(function (a) { var id = a.getAttribute("data-tool"); if (all.indexOf(id) < 0) all.push(id); });
    var first = order.filter(function (id) { return all.indexOf(id) >= 0 && counts[id]; });
    return first.concat(all.filter(function (id) { return first.indexOf(id) < 0; }).sort(function (a, b) { return (counts[b] || 0) - (counts[a] || 0) || byName(a, b); }));
  }
  function num(id) { return (counts[id] || 0).toLocaleString() + (/^(ko|ja|zh)/.test(document.documentElement.lang) ? "" : " ") + t()[2]; }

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
    var c = el("div", "fxt-card"), a = el("a"), who = el("span"), n = el("span");
    a.href = id === "calculator" ? "#" : "/tools/" + id;
    if (id === "calculator") a.addEventListener("click", function (ev) { ev.preventDefault(); calc.scrollIntoView({ behavior: "smooth" }); });
    a.appendChild(who); a.appendChild(n); c.appendChild(a);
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
  function label() {
    var d = t(), all = ids(), best = all.filter(function (id) { return counts[id]; }).slice(0, 3);
    /* 제목의 도구 수는 실제 카드 수로 맞춤 */
    var n = tools.querySelectorAll("a.tool-card[data-tool]").length;
    document.querySelectorAll('[data-i18n="gridTitle"], [data-i18n="gridEyebrow"]').forEach(function (h) {
      var next = h.textContent.replace(/\d+/, n); if (next !== h.textContent) h.textContent = next;
    });
    list.style.setProperty("--r", Math.ceil((all.length - best.length) / 3));
    head.textContent = d[0]; note.textContent = d[6]; more.textContent = list.classList.contains("all") ? d[4] : d[3];
    if (top.getAttribute("data-ids") !== best.join(",")) {
      top.setAttribute("data-ids", best.join(",")); top.textContent = "";
      best.forEach(function (id) { top.appendChild(cards[id] || (cards[id] = card(id))); });
    }
    best.forEach(function (id, i) { var s = cards[id].querySelectorAll("a span"); s[0].textContent = d[1].replace("{n}", i + 1) + " · " + name(id); s[0].insertBefore(cup(i), s[0].firstChild); s[1].textContent = num(id); });
    sortCards(all);
    list.textContent = "";
    all.forEach(function (id, i) {
      if (i < best.length) return;
      var a = el("a"); a.href = id === "calculator" ? "#" : "/tools/" + id;
      if (id === "calculator") a.addEventListener("click", function (ev) { ev.preventDefault(); calc.scrollIntoView({ behavior: "smooth" }); });
      a.appendChild(el("span", "", (i + 1) + ".")); a.appendChild(i < 3 ? cup(i) : el("i")); a.appendChild(el("span", "", name(id))); a.appendChild(el("span", "", num(id)));
      list.appendChild(a);
    });
  }
  window.addEventListener("message", function (ev) {
    if (ev.origin !== location.origin || !ev.data || !ev.data.fxUse) return;
    counts[ev.data.fxUse] = ev.data.count; label();
  });
  window.addEventListener("fx-use", function (ev) { counts[ev.detail.id] = ev.detail.count; label(); });
  new MutationObserver(function () { setTimeout(label, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
  function load() {
    fetch("/api/use").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d) { counts = d.counts || {}; order = d.order || []; label(); }
    }).catch(function () {});
  }
  load();
})();
