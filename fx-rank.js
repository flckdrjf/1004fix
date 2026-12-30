/* 1004fix — 미니게임 '이번 달 랭킹'. 가입 없이 별명만. 게임이 끝나면 window.fxRank(점수) 호출. */
(function () {
  "use strict";
  var m = location.pathname.match(/\/games\/(reaction|snake|2048|memory-match|slide-puzzle|number-tap|color-word|dot-hit|stop-timing|number-type)(\.html)?$/);
  var index = !m && /\/games(\/(index(\.html)?)?)?$/.test(location.pathname);
  if (!m && !index) return;
  // 내 방: 만들었거나 들어간 방을 이 기기에만 기억해 나중에 다시 찾습니다.
  var NAMES = { reaction: ["반응속도", "Reaction", "反応速度", "反应速度", "रिएक्शन", "Reacción"], "number-tap": ["1~16 누르기", "Tap 1–16", "1〜16タッチ", "按 1~16", "1–16 टैप", "Toca 1–16"], "color-word": ["글자 색", "Color Word", "色あて", "辨色", "रंग", "Color"], "dot-hit": ["점 잡기", "Catch the Dot", "ドット", "点圆点", "बिंदु", "Punto"], "stop-timing": ["5초 멈추기", "Stop at 5s", "5秒ストップ", "5秒挑战", "5 सेकंड", "Para en 5 s"], "number-type": ["숫자 타자", "Number Typing", "数字入力", "数字打字", "अंक टाइप", "Tecleo"], "2048": ["2048", "2048", "2048", "2048", "2048", "2048"], snake: ["스네이크", "Snake", "スネーク", "贪吃蛇", "स्नेक", "Serpiente"], "memory-match": ["짝 맞추기", "Memory", "神経衰弱", "翻牌配对", "मेमोरी", "Memoria"], "slide-puzzle": ["슬라이드 퍼즐", "Slide Puzzle", "15パズル", "数字华容道", "स्लाइड पज़ल", "Puzle"] };
  var MINE = { ko: "내 방 (이 기기에 저장)", en: "My rooms (saved on this device)", ja: "マイルーム（この端末に保存）", zh: "我的房间（保存在本机）", hi: "मेरे कमरे (इसी डिवाइस पर)", es: "Mis salas (en este dispositivo)" };
  function rooms() {
    try { var a = JSON.parse(localStorage.getItem("fix_rooms") || "[]"); return a.filter(function (x) { return x && NAMES[x.g] && /^[a-z0-9]{6}$/.test(x.c); }); }
    catch (e) { return []; }
  }
  function remember(g, c) {
    var list = rooms(), old = list.filter(function (x) { return x.g === g && x.c === c; })[0];
    list = list.filter(function (x) { return x !== old; });
    list.unshift({ g: g, c: c, d: old ? old.d : new Date().toISOString().slice(0, 10) });
    try { localStorage.setItem("fix_rooms", JSON.stringify(list.slice(0, 20))); } catch (e) {}
  }
  function myRooms() {
    var list = rooms(); if (!list.length) return null;
    var l = (document.documentElement.lang || "en").slice(0, 2), i = Math.max(0, ["ko", "en", "ja", "zh", "hi", "es"].indexOf(l));
    var wrap = document.createElement("div"), h = document.createElement("h3"); wrap.className = "fx-rooms";
    h.textContent = "👥 " + (MINE[l] || MINE.en); wrap.appendChild(h);
    list.forEach(function (x) {
      var a = document.createElement("a"); a.href = "/games/" + x.g + "?room=" + x.c;
      a.textContent = NAMES[x.g][i] + " · " + x.d + " · " + x.c; wrap.appendChild(a);
    });
    return wrap;
  }
  var roomCss = ".fx-rooms{margin-top:14px}.fx-rooms h3{margin:0 0 4px;font-size:14px}.fx-rooms a{display:block;padding:7px 0;font-size:14px;color:var(--accent,#2563eb);border-bottom:1px solid var(--border,#e1e8f0)}";
  if (index) {
    var host = document.querySelector("main .cards"), holder = document.createElement("div");
    if (!host) return;
    var css = document.createElement("style"); css.textContent = roomCss; document.head.appendChild(css);
    holder.style.margin = "0 0 16px"; host.parentNode.insertBefore(holder, host);
    var paint = function () { holder.textContent = ""; var w = myRooms(); if (w) holder.appendChild(w); };
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    paint(); return;
  }
  var game = m[1], low = !/^(snake|2048|color-word|dot-hit)$/.test(game);
  var UNIT = /^(reaction|number-tap|number-type|stop-timing)$/.test(game) ? " ms" : "";
  var T = {
    ko: ["이번 달 랭킹", "아직 기록이 없습니다. 첫 번째가 되어 보세요!", "랭킹에 올릴 수 있어요", "별명 (2~15자)", "등록", "등록했습니다!", "쓸 수 없는 별명입니다.", "잠시 후 다시 시도해 주세요.", "랭킹을 불러올 수 없습니다.", "별명만 공개됩니다. 이름·전화번호는 적지 마세요."],
    en: ["This month’s ranking", "No records yet. Be the first!", "You made the ranking", "Nickname (2–15)", "Submit", "Added!", "That nickname is not allowed.", "Please try again shortly.", "Ranking unavailable.", "Only the nickname is shown. Don’t enter real names or phone numbers."],
    ja: ["今月のランキング", "まだ記録がありません。一番乗りしましょう！", "ランキングに登録できます", "ニックネーム（2〜15文字）", "登録", "登録しました！", "使えないニックネームです。", "しばらくしてからもう一度お試しください。", "ランキングを読み込めません。", "公開されるのはニックネームだけです。本名や電話番号は入力しないでください。"],
    zh: ["本月排行榜", "还没有记录，来当第一名吧！", "可以上榜了", "昵称（2–15字）", "提交", "已上榜！", "该昵称不可用。", "请稍后再试。", "无法加载排行榜。", "仅公开昵称，请勿填写真实姓名或电话号码。"],
    hi: ["इस महीने की रैंकिंग", "अभी कोई रिकॉर्ड नहीं। पहले बनें!", "आप रैंकिंग में आ सकते हैं", "उपनाम (2–15)", "दर्ज करें", "जुड़ गया!", "यह उपनाम मान्य नहीं।", "थोड़ी देर बाद कोशिश करें।", "रैंकिंग उपलब्ध नहीं।", "केवल उपनाम दिखता है। असली नाम या फ़ोन नंबर न लिखें।"],
    es: ["Ranking del mes", "Aún no hay récords. ¡Sé el primero!", "Entras en el ranking", "Apodo (2–15)", "Enviar", "¡Añadido!", "Ese apodo no está permitido.", "Inténtalo de nuevo en un momento.", "Ranking no disponible.", "Solo se muestra el apodo. No escribas nombres reales ni teléfonos."]
  };
  var CODES = "KR US JP CN TW HK IN ES MX GB DE FR IT BR CA AU VN TH PH ID SG MY RU TR SA".split(" ");
  var WORLD = { ko: "월드", en: "World", ja: "ワールド", zh: "全球", hi: "विश्व", es: "Mundo" };
  function code() { return (document.documentElement.lang || "en").slice(0, 2); }
  function country(c) {
    if (!c) return WORLD[code()] || WORLD.en;
    try { return new Intl.DisplayNames([code()], { type: "region" }).of(c); } catch (e) { return c; }
  }
  function flag(c) { return c ? String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)) : "🌍"; }
  var P = { ko: ["월별", "연도별", "아직 기록이 없습니다."], en: ["Monthly", "Yearly", "No records."], ja: ["月別", "年別", "記録がありません。"], zh: ["按月", "按年", "暂无记录。"], hi: ["मासिक", "वार्षिक", "कोई रिकॉर्ड नहीं।"], es: ["Mensual", "Anual", "Sin récords."] };
  function p(i) { return (P[code()] || P.en)[i]; }
  var START = "2026-12", now = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 7), month = now, year = now.slice(0, 4), shown = { m: [], y: [] };
  function periods(yearly) {
    var list = [], y = +now.slice(0, 4), m = +now.slice(5);
    if (yearly) { for (; y >= +START.slice(0, 4); y--) list.push(String(y)); return list; }
    while (list.length < 36) {
      var v = y + "-" + (m < 10 ? "0" : "") + m; if (v < START) break; list.push(v);
      if (--m === 0) { m = 12; y--; }
    }
    return list;
  }
  function title(v) {
    var d = new Date(+v.slice(0, 4), v.length > 4 ? +v.slice(5) - 1 : 0, 1);
    return new Intl.DateTimeFormat(code(), v.length > 4 ? { year: "numeric", month: "long" } : { year: "numeric" }).format(d);
  }
  var PIN = {
    ko: ["비번 4자리", "이 별명의 비번이 다릅니다.", "여러 번 틀렸습니다. 나중에 다시 시도해 주세요.", "처음 등록할 때 정한 비번이 있어야 같은 별명을 다시 쓸 수 있습니다. 은행·다른 사이트 비번은 쓰지 마세요."],
    en: ["4-digit PIN", "Wrong PIN for this nickname.", "Too many wrong tries. Please try later.", "You need this PIN to use the same nickname again. Don’t reuse a bank or other site PIN."],
    ja: ["暗証番号4桁", "このニックネームの暗証番号が違います。", "何度も間違えました。後でお試しください。", "同じニックネームをまた使うにはこの番号が必要です。銀行や他サイトの番号は使わないでください。"],
    zh: ["4位密码", "该昵称的密码不正确。", "错误次数过多，请稍后再试。", "再次使用同一昵称需要此密码。请勿使用银行或其他网站的密码。"],
    hi: ["4 अंकों का PIN", "इस उपनाम का PIN गलत है।", "बहुत बार गलत। बाद में कोशिश करें।", "यही उपनाम दोबारा लेने के लिए यह PIN चाहिए। बैंक या किसी और साइट का PIN न लिखें।"],
    es: ["PIN de 4 cifras", "PIN incorrecto para este apodo.", "Demasiados intentos. Prueba más tarde.", "Necesitarás este PIN para volver a usar el apodo. No uses el PIN del banco ni de otra web."]
  };
  function pn(i) { return (PIN[code()] || PIN.en)[i]; }
  var R = {
    ko: ["우리끼리 방", "우리끼리 방 만들기", "초대 링크 보내기", "전체 랭킹 보기", "링크를 복사했습니다. 동료에게 보내세요.", "같이 겨루자!", "한 번이 100ms 미만이면 무효, 5번 평균 130ms 미만은 순위에서 제외합니다."],
    en: ["Private room", "Make a private room", "Send invite link", "See everyone’s ranking", "Link copied. Send it to friends.", "Play against me!", "A tap under 100 ms doesn’t count; a 5-tap average under 130 ms is not ranked."],
    ja: ["仲間内ルーム", "仲間内ルームを作る", "招待リンクを送る", "全体ランキング", "リンクをコピーしました。仲間に送ってね。", "勝負しよう！", "100ms未満の1回は無効、5回平均が130ms未満はランキング対象外です。"],
    zh: ["好友房间", "创建好友房间", "发送邀请链接", "查看总排行", "链接已复制，发给朋友吧。", "来比一比！", "单次低于 100 毫秒无效，5 次平均低于 130 毫秒不计入排行。"],
    hi: ["निजी कमरा", "निजी कमरा बनाएँ", "आमंत्रण लिंक भेजें", "सबकी रैंकिंग देखें", "लिंक कॉपी हो गया। दोस्तों को भेजें।", "मुक़ाबला करो!", "100 ms से कम का टैप मान्य नहीं; 5 टैप का औसत 130 ms से कम हो तो रैंक नहीं।"],
    es: ["Sala privada", "Crear sala privada", "Enviar invitación", "Ver ranking general", "Enlace copiado. Envíalo a tus amigos.", "¡Compite conmigo!", "Un toque de menos de 100 ms no cuenta; una media de menos de 130 ms no entra en el ranking."]
  };
  function r(i) { return (R[code()] || R.en)[i]; }
  var room = (new URLSearchParams(location.search).get("room") || "").toLowerCase(), said = false;
  if (!/^[a-z0-9]{6}$/.test(room)) room = "";
  if (room) remember(game, room);
  function invite() {
    if (!room) {
      room = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(6)), function (b) { return "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]; }).join("");
      remember(game, room);
      history.replaceState(null, "", location.pathname + "?room=" + room); load();
    }
    var url = location.origin + location.pathname + "?room=" + room;
    if (navigator.share) navigator.share({ text: "1004fix " + r(0) + " · " + r(5) + " " + url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText("1004fix " + r(0) + " · " + r(5) + " " + url).then(function () { said = true; draw(); });
  }
  var top = null, pending = null, msg = 0;
  function t(i) { var l = (document.documentElement.lang || "en").slice(0, 2); return (T[l] || T.en)[i]; }
  function el(tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; }
  var st = el("style", roomCss + ".fx-rank{text-align:left;max-width:420px;margin:16px auto;padding:14px 16px;background:var(--surface,#fff);color:var(--text,#0f172a);border:1px solid var(--border,#e1e8f0);border-radius:16px}" +
    ".fx-rank a{color:var(--accent,#2563eb);font-size:13px}.fx-rank h2{margin:0 0 8px;font-size:15px;color:var(--accent,#2563eb)}.fx-rank ol{list-style:none;margin:0;padding:0}.fx-rank-bar{display:flex;align-items:center;gap:8px;margin:14px 0 4px}.fx-rank h3{margin:0;font-size:14px;flex:1}.fx-rank .fx-rank-bar select{width:auto;font-size:14px;padding:4px 8px}" +
    ".fx-rank li{display:flex;gap:8px;padding:3px 0;font-size:14px;border-bottom:1px solid var(--border,#e1e8f0)}.fx-rank li b{width:2em}.fx-rank li span{flex:1}" +
    ".fx-rank form{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.fx-rank select{width:100%;font-size:16px;padding:8px;border-radius:10px;border:1px solid var(--border,#cfd9e6);background:var(--surface,#fff);color:inherit}.fx-rank input{flex:1;min-width:0;font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#cfd9e6);background:transparent;color:inherit}" +
    ".fx-rank input.fx-rank-pin{flex:0 0 7.5em;width:7.5em}.fx-rank button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:8px 14px;background:var(--accent,#2563eb);color:var(--accent-ink,#fff)}.fx-rank p{margin:8px 0 0;font-size:12px;color:var(--muted,#586a82)}");
  document.head.appendChild(st);
  var box = el("section"); box.className = "fx-rank";
  var main = document.querySelector("main"); if (!main) return;
  var after = document.getElementById("acts");
  if (after) after.after(box); else main.appendChild(box);
  function fits(s) {
    if (!top) return false;
    return top.length < 10 || (low ? s < top[top.length - 1].s : s > top[top.length - 1].s);
  }
  function board(yearly) {
    var v = yearly ? year : month, list = shown[yearly ? "y" : "m"], current = yearly ? now.slice(0, 4) : now;
    var head = el("div"); head.className = "fx-rank-bar";
    head.appendChild(el("h3", p(yearly ? 1 : 0)));
    var pick = el("select"); pick.setAttribute("aria-label", p(yearly ? 1 : 0));
    periods(yearly).forEach(function (x) { var o = el("option", title(x)); o.value = x; pick.appendChild(o); });
    pick.value = v;
    pick.addEventListener("change", function () { if (yearly) year = pick.value; else month = pick.value; load(); });
    head.appendChild(pick); box.appendChild(head);
    if (!list.length) box.appendChild(el("p", v === current ? t(1) : p(2)));
    var ol = el("ol");
    list.forEach(function (e, i) {
      var li = el("li"); li.appendChild(el("b", ["🥇", "🥈", "🥉"][i] || String(i + 1)));
      var fl = el("i", flag(e.c)); fl.title = country(e.c); fl.setAttribute("aria-label", country(e.c)); fl.style.fontStyle = "normal"; li.appendChild(fl);
      li.appendChild(el("span", e.n)); li.appendChild(el("strong", e.s + UNIT)); ol.appendChild(li);
    });
    box.appendChild(ol);
  }
  function draw() {
    box.textContent = "";
    box.appendChild(el("h2", "🏆 " + t(0).replace(/이번 달 |This month’s |今月の|本月|इस महीने की | del mes/, "")));
    if (!top) { box.appendChild(el("p", t(8))); return; }
    var bar = el("div"); bar.className = "fx-rank-bar";
    if (room) bar.appendChild(el("h3", "👥 " + r(0)));
    var inv = el("button", r(room ? 2 : 1)); inv.type = "button"; inv.addEventListener("click", invite); bar.appendChild(inv);
    box.appendChild(bar);
    if (said) box.appendChild(el("p", r(4)));
    if (room) { var all = el("a", r(3)); all.href = location.pathname; box.appendChild(all); }
    if (game === "reaction") box.appendChild(el("p", r(6)));
    if (pending != null) {
      box.appendChild(el("p", t(2) + ": " + pending + UNIT));
      var f = el("form"), inp = el("input"), btn = el("button", t(4));
      inp.maxLength = 15; inp.required = true; inp.placeholder = t(3); inp.setAttribute("aria-label", t(3));
      try { inp.value = localStorage.getItem("fix_nick") || ""; } catch (e) {}
      // 게임의 방향키 조작이 글자 입력을 가로채지 않게 합니다.
      inp.addEventListener("keydown", function (ev) { ev.stopPropagation(); });
      var sel = el("select"); sel.setAttribute("aria-label", WORLD[code()] || WORLD.en);
      [""].concat(CODES).forEach(function (c) { var o = el("option", flag(c) + " " + country(c)); o.value = c; sel.appendChild(o); });
      try { sel.value = localStorage.getItem("fix_country") || ""; } catch (e) {}
      var pin = el("input"); pin.type = "password"; pin.inputMode = "numeric"; pin.pattern = "[0-9]{4}"; pin.maxLength = 4; pin.required = true;
      pin.className = "fx-rank-pin"; pin.autocomplete = "off"; pin.placeholder = pn(0); pin.setAttribute("aria-label", pn(0));
      pin.addEventListener("keydown", function (ev) { ev.stopPropagation(); });
      f.appendChild(sel); f.appendChild(inp); f.appendChild(pin); f.appendChild(btn);
      f.addEventListener("submit", function (ev) { ev.preventDefault(); send(inp.value, sel.value, pin.value); });
      box.appendChild(f);
      box.appendChild(el("p", pn(3)));
      box.appendChild(el("p", t(9)));
    }
    if (msg) box.appendChild(el("p", msg < 0 ? pn(-msg) : t(msg)));
    board(false);
    board(true);
    var w = myRooms(); if (w) box.appendChild(w);
  }
  function send(name, c, pinValue) {
    fetch("/api/rank", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ game: game, name: name, score: pending, country: c, pin: pinValue, room: room }) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (!x.ok) { msg = x.d.error === "name" ? 6 : x.d.error === "wrongpin" ? -1 : x.d.error === "locked" ? -2 : 7; draw(); return; }
        try { localStorage.setItem("fix_nick", name.trim()); localStorage.setItem("fix_country", c); } catch (e) {}
        month = now; year = now.slice(0, 4); pending = null; msg = 5; load();
      }).catch(function () { msg = 7; draw(); });
  }
  function get(period) {
    return fetch("/api/rank?game=" + game + "&period=" + period + (room ? "&room=" + room : ""), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { return d.top; });
  }
  function load() {
    var m = month, y = year;
    return Promise.all([get(m), get(y), m === now ? null : get(now)]).then(function (r) {
      if (m !== month || y !== year) return;
      shown = { m: r[0], y: r[1] }; top = r[2] || r[0];
    }).catch(function () { top = null; }).then(draw);
  }
  window.fxRank = function (score) {
    if (!(score >= 0)) return;
    month = now; year = now.slice(0, 4);
    load().then(function () { pending = fits(score) ? score : null; msg = 0; draw(); });
  };
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  load();
})();
