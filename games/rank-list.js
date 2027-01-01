/* 게임 목록: 이번 달 많이 한 순서. 1~3위를 위에 크게, 4위부터 한 줄에 하나. 원래 카드는 검색용으로 문서에 남깁니다. */
(function () {
  "use strict";
  var cards = document.querySelector("main .cards"), more = document.getElementById("arcadeList");
  if (!cards || !more) return;
  var T = {
    ko: ["🏆 이번 달 게임 인기 순위", "{n}위", "{n}판", "한 판 시작하면 1회예요. 순위는 매일 0시(한국 시각)에 바뀌고, 매달 1일은 지난달 순위를 보여 줘요."],
    en: ["🏆 This month's most played games", "#{n}", "{n} plays", "Each game you start counts once. The order updates daily at 00:00 (Korea time); on the 1st it shows last month's ranking."],
    ja: ["🏆 今月の人気ゲーム順位", "{n}位", "{n}回", "1回始めると1回と数えます。順位は毎日0時(韓国時間)に更新、毎月1日は先月の順位です。"],
    zh: ["🏆 本月游戏人气排行", "第{n}名", "{n}局", "开始一局计1次。排名每天0点(韩国时间)更新，每月1日显示上月排名。"],
    hi: ["🏆 इस महीने के सबसे खेले गए गेम", "#{n}", "{n} बार", "हर शुरू किया गेम 1 बार गिना जाता है। क्रम रोज़ रात 12 बजे (कोरिया समय) बदलता है; 1 तारीख को पिछले महीने का क्रम दिखता है।"],
    es: ["🏆 Juegos más jugados del mes", "N.º {n}", "{n} partidas", "Cada partida iniciada cuenta una vez. El orden cambia cada día a las 00:00 (hora de Corea); el día 1 se muestra el del mes anterior."],
    ar: ["🏆 أكثر الألعاب لعبًا هذا الشهر", "المركز {n}", "{n} مرة", "كل لعبة تبدؤها تُحسب مرة. يتغير الترتيب يوميًا الساعة 00:00 (بتوقيت كوريا)، وفي اليوم الأول يظهر ترتيب الشهر السابق."]
  };
  var counts = {}, prev = {}, ranked = {}, ready = false;
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var css = el("style");
  css.textContent = ".fxg{max-width:640px;margin:0 auto 24px}.fxg h2{margin:0 0 4px;font-size:22px;text-align:center}.fxg>p{margin:0 0 12px;font-size:13px;text-align:center;opacity:.8}" +
    ".fxg a{display:flex;align-items:center;gap:10px;margin:0 0 8px;padding:10px 14px;border-radius:14px;border:1.5px solid var(--border-strong,#cfd9e6);background:var(--surface,#fff);color:inherit;text-decoration:none}" +
    ".fxg a>span{min-width:0;flex:1}.fxg a b{display:block;font-size:16px}.fxg a small{display:block;font-size:13px;opacity:.8}.fxg a em{font-style:normal;font-weight:800;font-size:13px;white-space:nowrap;color:var(--accent,#2563eb)}" +
    ".fxg a i{font-style:normal;font-weight:900;white-space:nowrap}.fxg a.top{border:2px solid #f5b301;background:rgba(245,179,1,.14);padding:14px}.fxg a.top i{font-size:28px}.fxg a.top b{font-size:20px}";
  document.head.appendChild(css);
  var box = el("section", "fxg");
  function draw() {
    if (!ready) return;
    var t = T[(document.documentElement.lang || "en").slice(0, 2)] || T.en;
    var list = Array.prototype.map.call(document.querySelectorAll("main .cards > a.card, #arcadeList > a.card"), function (a, i) {
      var q = function (s) { var n = a.querySelector(s); return n ? n.textContent : ""; };
      var href = a.getAttribute("href");
      return { i: i, id: href.split("/").pop(), href: href, icon: q(".card-ic"), name: q("h2"), desc: q("p") };
    });
    /* 0시에 정한 이번 달 횟수 → 같으면 지난달 횟수 → 원래 놓인 순서 */
    list.sort(function (a, b) { return (ranked[b.id] || 0) - (ranked[a.id] || 0) || (prev[b.id] || 0) - (prev[a.id] || 0) || a.i - b.i; });
    box.textContent = "";
    box.appendChild(el("h2", "", t[0])); box.appendChild(el("p", "", t[3]));
    list.forEach(function (g, k) {
      var a = el("a", k < 3 ? "top" : ""), s = el("span"); a.href = g.href; a.setAttribute("data-id", g.id);
      a.appendChild(el("i", "", ["🏆", "🥈", "🥉"][k] || t[1].replace("{n}", k + 1)));
      s.appendChild(el("b", "", g.icon + " " + g.name)); s.appendChild(el("small", "", g.desc));
      a.appendChild(s); a.appendChild(el("em", "", t[2].replace("{n}", (counts[g.id] || 0).toLocaleString())));
      box.appendChild(a);
    });
    if (!box.parentNode) cards.parentNode.insertBefore(box, cards);
    cards.style.display = more.style.display = "none";
  }
  fetch("/api/use?games=1").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    /* 횟수를 못 읽으면 원래 카드 목록을 그대로 둡니다. */
    if (!d) return;
    counts = d.counts || {}; prev = d.prev || {}; ranked = d.rank || {}; ready = true; draw();
  }).catch(function () {});
  new MutationObserver(function () { setTimeout(draw, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
