/* 1004fix — 홈 "오늘" 상자: 오늘 날짜, 내 D-Day, 오늘의 도구·게임. 저장은 이 기기(localStorage)에만. */
(function () {
  "use strict";
  var mount = document.getElementById("fxToday");
  if (!mount) return;
  var KEY = "fix_dday", MAX = 3;
  var T = {
    ko: ["오늘", "내 D-Day", "이름 (예: 시험)", "추가", "오늘의 도구", "오늘의 게임", "이 기기에만 저장됩니다", "삭제", "날짜"],
    "ar": ["اليوم", "عدّادي التنازلي", "الاسم (مثل: الامتحان)", "إضافة", "أداة اليوم", "لعبة اليوم", "يُحفظ على هذا الجهاز فقط", "حذف", "التاريخ"], en: ["Today", "My D-Day", "Name (e.g. exam)", "Add", "Tool of the day", "Game of the day", "Saved on this device only", "Remove", "Date"],
    ja: ["今日", "マイD-Day", "名前（例：試験）", "追加", "今日のツール", "今日のゲーム", "この端末にのみ保存されます", "削除", "日付"],
    zh: ["今天", "我的倒数日", "名称（如：考试）", "添加", "今日工具", "今日游戏", "仅保存在本设备", "删除", "日期"],
    hi: ["आज", "मेरा D-Day", "नाम (जैसे: परीक्षा)", "जोड़ें", "आज का टूल", "आज का गेम", "केवल इसी डिवाइस पर सहेजा जाता है", "हटाएँ", "तारीख"],
    es: ["Hoy", "Mi D-Day", "Nombre (p. ej., examen)", "Añadir", "Herramienta del día", "Juego del día", "Se guarda solo en este dispositivo", "Quitar", "Fecha"]
  };
  var GAMES = ["2048", "memory-match", "reaction", "slide-puzzle", "snake", "number-tap", "color-word", "dot-hit", "stop-timing", "number-type"];
  var NAMES = {
    ko: ["2048 퍼즐", "카드 짝 맞추기", "반응속도 테스트", "15 슬라이드 퍼즐", "스네이크", "1~16 순서 누르기", "글자 색 맞히기", "점 잡기", "5초에 멈추기", "숫자 타자 속도"],
    "ar": ["2048", "مطابقة البطاقات", "سرعة الاستجابة", "لغز 15", "الثعبان", "من 1 إلى 16", "لون الكلمة", "التقط النقطة", "توقف عند 5 ثوانٍ", "كتابة الأرقام"], en: ["2048", "Memory Match", "Reaction Test", "15 Slide Puzzle", "Snake", "Tap 1 to 16", "Color Word", "Catch the Dot", "Stop at 5 Seconds", "Number Typing"],
    ja: ["2048", "神経衰弱", "反応速度テスト", "15パズル", "スネーク", "1〜16 順番タッチ", "文字の色あて", "ドットキャッチ", "5秒ぴったりストップ", "数字タイピング"],
    zh: ["2048", "翻牌配对", "反应速度测试", "15数字华容道", "贪吃蛇", "按顺序点 1~16", "辨色挑战", "点圆点", "5 秒挑战", "数字打字速度"],
    hi: ["2048", "मेमोरी मैच", "रिएक्शन टेस्ट", "15 स्लाइड पज़ल", "स्नेक", "1 से 16 क्रम से छुएँ", "रंग पहचानो", "बिंदु पकड़ो", "5 सेकंड पर रोको", "अंक टाइपिंग"],
    es: ["2048", "Parejas de memoria", "Prueba de reacción", "Puzle 15", "Snake", "Toca del 1 al 16", "Color de la palabra", "Atrapa el punto", "Para en 5 segundos", "Tecleo de números"]
  };

  // 24절기 (한국 시각). 2027년 말 전에 다음 해를 추가해야 합니다.
  var TERM_DATES = ["2026-12-07", "2026-12-22",
    "2027-01-05", "2027-01-20", "2027-02-04", "2027-02-19", "2027-03-06", "2027-03-21", "2027-04-05", "2027-04-20",
    "2027-05-06", "2027-05-21", "2027-06-06", "2027-06-21", "2027-07-07", "2027-07-23", "2027-08-08", "2027-08-23",
    "2027-09-08", "2027-09-23", "2027-10-08", "2027-10-24", "2027-11-08", "2027-11-22", "2027-12-07", "2027-12-22"];
  // 소한부터 동지까지 순서. 목록은 2026년 대설(22번), 동지(23번)부터 시작합니다.
  var TERM_NAMES = {
    ko: "소한 대한 입춘 우수 경칩 춘분 청명 곡우 입하 소만 망종 하지 소서 대서 입추 처서 백로 추분 한로 상강 입동 소설 대설 동지".split(" "),
    ja: "小寒 大寒 立春 雨水 啓蟄 春分 清明 穀雨 立夏 小満 芒種 夏至 小暑 大暑 立秋 処暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至".split(" "),
    zh: "小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至".split(" "),
    "ar": ["البرد الصغير", "البرد الكبير", "بداية الربيع", "ماء المطر", "استيقاظ الحشرات", "الاعتدال الربيعي", "الصفاء والنقاء", "مطر الحبوب", "بداية الصيف", "امتلاء الحبوب", "نضج السنابل", "الانقلاب الصيفي", "الحر الصغير", "الحر الكبير", "بداية الخريف", "نهاية الحر", "الندى الأبيض", "الاعتدال الخريفي", "الندى البارد", "نزول الصقيع", "بداية الشتاء", "الثلج الصغير", "الثلج الكبير", "الانقلاب الشتوي"], en: ["Minor cold", "Major cold", "Start of spring", "Rain water", "Insects awaken", "Spring equinox", "Clear and bright", "Grain rain", "Start of summer", "Grain buds", "Grain in ear", "Summer solstice", "Minor heat", "Major heat", "Start of autumn", "End of heat", "White dew", "Autumn equinox", "Cold dew", "Frost descent", "Start of winter", "Minor snow", "Major snow", "Winter solstice"]
  };
  var CAL = { ko: "달력", en: "Calendar", ja: "カレンダー", zh: "日历", hi: "कैलेंडर", es: "Calendario", ar: "التقويم" };
  var calOpen = !(window.matchMedia && window.matchMedia("(max-width:760px)").matches), shift = 0; // PC는 펼침, 휴대폰은 접고 버튼으로 열기
  // 음력: 브라우저의 한국 음력(dangi). 지원하지 않으면 표시하지 않습니다. 중국어 화면은 중국 음력.
  var LUNAR = { ko: "음", en: "Lunar", ja: "旧", zh: "农", hi: "Lunar", es: "Lunar", ar: "قمري" };
  function lunar(code, date) {
    var cal = code === "zh" ? "chinese" : "dangi";
    // 2027년 1월(음)은 중국이 2/6, 한국이 2/7 시작입니다. 브라우저 계산이 중국 날짜를 하루 늦게 내므로 바로잡습니다.
    if (cal === "chinese") {
      var key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
      if (key === 20270307) return "1.30";
      if (key >= 20270206 && key <= 20270306) date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12);
    }
    try {
      var f = new Intl.DateTimeFormat("en-US-u-ca-" + cal, { month: "numeric", day: "numeric" });
      if (f.resolvedOptions().calendar !== cal) return "";
      var p = f.formatToParts(date), m = "", d = "";
      p.forEach(function (x) { if (x.type === "month") m = x.value; if (x.type === "day") d = x.value; });
      return m.replace("bis", "*") + "." + d;
    } catch (e) { return ""; }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function calendar(code, now, items) {
    var first = new Date(now.getFullYear(), now.getMonth() + shift, 1);
    var y = first.getFullYear(), m = first.getMonth();
    var names = TERM_NAMES[code] || TERM_NAMES.en;
    var wrap = el("div", "fxt-cal");
    var bar = el("div", "fxt-calbar");
    function nav(text, step) {
      var b = el("button", "", text); b.type = "button";
      b.setAttribute("aria-label", new Intl.DateTimeFormat(code, { year: "numeric", month: "long" }).format(new Date(y, m + step, 1)));
      b.addEventListener("click", function () { shift += step; render(); });
      return b;
    }
    bar.appendChild(nav("‹", -1));
    bar.appendChild(el("b", "", new Intl.DateTimeFormat(code, { year: "numeric", month: "long" }).format(first)));
    bar.appendChild(nav("›", 1));
    wrap.appendChild(bar);
    var grid = el("div", "fxt-grid");
    var wd = new Intl.DateTimeFormat(code, { weekday: "narrow" });
    for (var w = 0; w < 7; w++) grid.appendChild(el("span", "fxt-wd", wd.format(new Date(2023, 0, 1 + w))));
    for (var e = 0; e < first.getDay(); e++) grid.appendChild(el("span"));
    var list = [];
    var last = new Date(y, m + 1, 0).getDate();
    for (var d = 1; d <= last; d++) {
      var key = y + "-" + pad(m + 1) + "-" + pad(d);
      var i = TERM_DATES.indexOf(key);
      var mine = items.filter(function (it) { return it.d === key; });
      var cell = el("span", "fxt-day", String(d));
      if (d === now.getDate() && shift === 0) cell.classList.add("is-today");
      var lu = lunar(code, new Date(y, m, d, 12));
      if (i >= 0) {
        var name = names[(i + 22) % 24];
        var tag = el("small", "is-term", code === "ko" || code === "ja" || code === "zh" ? name : "●");
        cell.appendChild(tag);
        cell.title = name;
        if (!(code === "ko" || code === "ja" || code === "zh")) list.push(d + " · " + name);
      } else if (lu && (d === 1 || d % 5 === 0 || /\.(1|15)$/.test(lu) || (d === now.getDate() && shift === 0))) {
        cell.appendChild(el("small", "", lu));
      }
      if (mine.length) {
        cell.classList.add("is-mine");
        mine.forEach(function (it) { list.push(d + " · ★ " + (it.n || "D-Day")); });
      }
      grid.appendChild(cell);
    }
    wrap.appendChild(grid);
    var today = lunar(code, new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12));
    if (today && shift === 0) bar.querySelector("b").appendChild(el("small", "", " · " + (LUNAR[code] || LUNAR.en) + " " + today));
    if (list.length) wrap.appendChild(el("p", "fxt-note", list.join("   |   ")));
    return wrap;
  }

  var flat = "@media (max-width:600px){" +
    ".fxt-top{margin-bottom:2px}.fxt-calbtn{padding:2px 10px;font-size:12px}" +
    ".fxt-cal{margin-bottom:4px}.fxt-calbar{font-size:12px;line-height:16px}.fxt-calbar button{font-size:15px}" +
    ".fxt-wd{font-size:9px;line-height:11px}" +
    ".fxt-grid{font-size:11px}.fxt-day{line-height:13px;border-width:0}.fxt-day small{font-size:8px}.fxt-day small.is-term{font-size:8px}" +
    ".fxt-day.is-mine{border-width:1px;line-height:11px}}";

  var st = document.createElement("style");
  st.textContent =
    "#fxToday{padding-top:10px}" +
    ".fxt{max-width:var(--fx-bar-max,640px);margin:0 auto;background:var(--surface);border:1px solid var(--border);border-top:4px solid var(--accent);border-radius:16px;padding:12px 14px}" +
    ".fxt-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.fxt h2{margin:0;font-size:15px}.fxt h2 span{color:var(--accent)}" +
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
    ".fxt-note{margin:6px 0 0;font-size:11px;color:var(--muted);white-space:pre-wrap}" +
    "@media (max-width:760px){html body .fxt .fxt-calbtn{font-size:15px;padding:9px 18px;border:1.5px solid var(--accent)}}" +
    ".fxt-calbtn{flex:0 0 auto;font:inherit;font-size:13px;font-weight:800;color:var(--accent);background:var(--accent-soft);border:0;border-radius:999px;padding:5px 12px;cursor:pointer}" +
    ".fxt-cal{margin-bottom:8px}.fxt-calbar{display:flex;align-items:center;justify-content:space-between;font-size:13px;line-height:20px}" +
    ".fxt-calbar button{font:inherit;font-size:18px;line-height:1;border:0;background:none;color:var(--accent);cursor:pointer;padding:0 14px}" +
    ".fxt-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0 2px;text-align:center;font-size:12.5px}" +
    ".fxt-wd{font-size:10px;line-height:14px;color:var(--muted)}.fxt-day{display:flex;align-items:baseline;justify-content:center;gap:2px;border-radius:6px;border:1px solid transparent;line-height:18px;white-space:nowrap;overflow:hidden}" +
    ".fxt-day small{font-size:8.5px;color:var(--muted);letter-spacing:-.03em}.fxt-day small.is-term{font-size:9px;font-weight:800;color:var(--accent)}" +
    ".fxt-day.is-mine{border-color:var(--accent)}.fxt-day.is-today{background:var(--accent);color:var(--accent-ink)}.fxt-day.is-today small,.fxt-day.is-today small.is-term{color:var(--accent-ink)}.fxt-calbar small{font-weight:600;color:var(--muted)}" +
    "@media (min-width:700px){.fxt.has-cal{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);column-gap:14px;align-items:start}.fxt.has-cal .fxt-top{grid-column:1/-1}.fxt.has-cal .fxt-cal{margin:0}.fxt.has-cal .fxt-picks{grid-template-columns:1fr}}" + flat;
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
    var top = el("div", "fxt-top");
    top.appendChild(head);
    var cal = el("button", "fxt-calbtn", "📅 " + (CAL[code] || CAL.en) + (calOpen ? " ▲" : " ▼"));
    cal.type = "button"; cal.setAttribute("aria-expanded", String(calOpen));
    cal.addEventListener("click", function () { calOpen = !calOpen; shift = 0; render(); });
    top.appendChild(cal);
    box.appendChild(top);

    var items = load();
    if (calOpen) box.appendChild(calendar(code, now, items));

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
    // 머리줄과 달력을 뺀 나머지는 옆 칸 하나로 묶습니다 (PC에서는 달력 오른쪽).
    var side = el("div", "fxt-side");
    var from = box.querySelector(".fxt-picks");
    while (from) { var next = from.nextSibling; side.appendChild(from); from = next; }
    box.appendChild(side);
    box.classList.toggle("has-cal", calOpen);
    mount.innerHTML = "";
    mount.appendChild(box);
  }
  render();
  // 언어를 바꾸면 카드 제목이 번역된 뒤에 다시 그림
  new MutationObserver(function () { setTimeout(render, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // 켜 둔 채 날짜가 바뀐 경우
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !open) render(); });
})();
