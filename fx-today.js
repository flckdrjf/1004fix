/* 1004fix — 홈 "오늘" 상자: 오늘 날짜, 내 D-Day, 오늘의 도구·게임. 저장은 이 기기(localStorage)에만. */
(function () {
  "use strict";
  var mount = document.getElementById("fxToday");
  if (!mount) return;
  var KEY = "fix_dday", MAX = 3;
  var T = {
    ko: ["오늘", "내 D-Day", "이름 (예: 시험)", "추가", "오늘의 도구", "오늘의 게임", "이 기기에만 저장됩니다", "삭제", "날짜"],
    en: ["Today", "My D-Day", "Name (e.g. exam)", "Add", "Tool of the day", "Game of the day", "Saved on this device only", "Remove", "Date"],
    ja: ["今日", "マイD-Day", "名前（例：試験）", "追加", "今日のツール", "今日のゲーム", "この端末にのみ保存されます", "削除", "日付"],
    zh: ["今天", "我的倒数日", "名称（如：考试）", "添加", "今日工具", "今日游戏", "仅保存在本设备", "删除", "日期"],
    hi: ["आज", "मेरा D-Day", "नाम (जैसे: परीक्षा)", "जोड़ें", "आज का टूल", "आज का गेम", "केवल इसी डिवाइस पर सहेजा जाता है", "हटाएँ", "तारीख"],
    es: ["Hoy", "Mi D-Day", "Nombre (p. ej., examen)", "Añadir", "Herramienta del día", "Juego del día", "Se guarda solo en este dispositivo", "Quitar", "Fecha"]
  };
  var GAMES = ["2048", "memory-match", "reaction", "slide-puzzle", "snake"];
  var NAMES = {
    ko: ["2048 퍼즐", "카드 짝 맞추기", "반응속도 테스트", "15 슬라이드 퍼즐", "스네이크"],
    en: ["2048", "Memory Match", "Reaction Test", "15 Slide Puzzle", "Snake"],
    ja: ["2048", "神経衰弱", "反応速度テスト", "15パズル", "スネーク"],
    zh: ["2048", "翻牌配对", "反应速度测试", "15数字华容道", "贪吃蛇"],
    hi: ["2048", "मेमोरी मैच", "रिएक्शन टेस्ट", "15 स्लाइड पज़ल", "स्नेक"],
    es: ["2048", "Parejas de memoria", "Prueba de reacción", "Puzle 15", "Snake"]
  };

  var st = document.createElement("style");
  st.textContent =
    "#fxToday{padding-top:10px}" +
    ".fxt{max-width:var(--fx-bar-max,640px);margin:0 auto;background:var(--surface);border:1px solid var(--border);border-top:4px solid var(--accent);border-radius:16px;padding:12px 14px}" +
    ".fxt h2{margin:0 0 8px;font-size:15px}.fxt h2 span{color:var(--accent)}" +
    ".fxt-picks{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    ".fxt-pick{display:block;min-width:0;text-decoration:none;color:var(--text);background:var(--accent-soft);border-radius:12px;padding:8px 10px}" +
    ".fxt-pick small{display:block;font-size:11px;font-weight:800;color:var(--accent)}.fxt-pick b{display:block;font-size:13px;line-height:1.3}" +
    ".fxt-list{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0;padding:0;list-style:none}" +
    ".fxt-list li{display:flex;align-items:center;gap:6px;border:1px solid var(--accent);border-radius:999px;padding:3px 4px 3px 10px;font-size:12.5px}" +
    ".fxt-list b{color:var(--accent)}.fxt-list button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:15px;padding:0 6px}" +
    ".fxt details{margin-top:10px;font-size:13px}.fxt summary{cursor:pointer;font-weight:800;color:var(--accent)}" +
    ".fxt form{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}" +
    ".fxt input{flex:1 1 130px;min-width:0;font:inherit;font-size:16px;padding:6px 8px;border:1px solid var(--border-strong);border-radius:8px;background:var(--surface);color:var(--text)}" +
    ".fxt form button{font:inherit;font-weight:800;border:0;border-radius:8px;padding:6px 14px;background:var(--accent);color:var(--accent-ink);cursor:pointer}" +
    ".fxt-note{margin:6px 0 0;font-size:11px;color:var(--muted)}";
  document.head.appendChild(st);

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v.filter(function (x) { return x && /^\d{4}-\d{2}-\d{2}$/.test(x.d); }).slice(0, MAX) : [];
    } catch (e) { return []; }
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pick(href, label, name) {
    var a = el("a", "fxt-pick"); a.href = href;
    a.appendChild(el("small", "", label)); a.appendChild(el("b", "", name));
    return a;
  }
  var open = false;
  function render() {
    var code = (document.documentElement.getAttribute("lang") || "en").slice(0, 2);
    var t = T[code] || T.en;
    var now = new Date();
    var day = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    var box = el("section", "fxt");
    var head = el("h2", "", t[0] + " · ");
    head.appendChild(el("span", "", new Intl.DateTimeFormat(code, { month: "long", day: "numeric", weekday: "short" }).format(now)));
    box.appendChild(head);

    var picks = el("div", "fxt-picks");
    var cards = document.querySelectorAll("#tools a.tool-card[data-tool]");
    if (cards.length) {
      // 정렬을 바꿔도 같은 날에는 같은 도구
      var list = Array.prototype.slice.call(cards).sort(function (a, b) { return a.getAttribute("data-tool") < b.getAttribute("data-tool") ? -1 : 1; });
      var card = list[day % list.length], name = card.querySelector("h3,h4");
      picks.appendChild(pick(card.getAttribute("href"), t[4], name ? name.textContent : card.getAttribute("data-tool")));
    }
    var g = day % GAMES.length;
    picks.appendChild(pick("/games/" + GAMES[g] + ".html", t[5], (NAMES[code] || NAMES.en)[g]));
    box.appendChild(picks);

    var items = load();
    if (items.length) {
      var ul = el("ul", "fxt-list");
      items.forEach(function (it, i) {
        var p = it.d.split("-"), n = Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5) - day;
        var li = el("li");
        li.appendChild(el("span", "", it.n || it.d));
        li.appendChild(el("b", "", n === 0 ? "D-Day" : n > 0 ? "D-" + n : "D+" + -n));
        var x = el("button", "", "×"); x.type = "button"; x.setAttribute("aria-label", t[7]);
        x.addEventListener("click", function () { var v = load(); v.splice(i, 1); save(v); render(); });
        li.appendChild(x); ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    if (items.length < MAX) {
      var det = el("details"); det.open = open;
      det.addEventListener("toggle", function () { open = det.open; });
      det.appendChild(el("summary", "", "+ " + t[1]));
      var f = el("form");
      var nm = el("input"); nm.maxLength = 20; nm.placeholder = t[2]; nm.setAttribute("aria-label", t[2]);
      var dt = el("input"); dt.type = "date"; dt.required = true; dt.setAttribute("aria-label", t[8]);
      var ok = el("button", "", t[3]); ok.type = "submit";
      f.appendChild(nm); f.appendChild(dt); f.appendChild(ok);
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (!dt.value) return;
        var v = load(); v.push({ n: nm.value.trim(), d: dt.value }); save(v); open = false; render();
      });
      det.appendChild(f);
      det.appendChild(el("p", "fxt-note", t[6]));
      box.appendChild(det);
    }
    mount.innerHTML = "";
    mount.appendChild(box);
  }
  render();
  // 언어를 바꾸면 카드 제목이 번역된 뒤에 다시 그림
  new MutationObserver(function () { setTimeout(render, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // 켜 둔 채 날짜가 바뀐 경우
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !open) render(); });
})();
