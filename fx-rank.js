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
  var X = {"ko": ["이달의 챔피언", "챔피언", "내 순위 자랑하기", "{g} 랭킹 {n}위! {name} {s} · 나를 이겨 볼래?", "복사했습니다. 붙여 넣어 보내세요."], "en": ["Champion of the month", "Champion", "Share my rank", "I’m #{n} in {g}! {name} {s} · Can you beat me?", "Copied. Paste it to a friend."], "ja": ["今月のチャンピオン", "チャンピオン", "順位を自慢する", "{g}ランキング{n}位！{name} {s} · 勝てる？", "コピーしました。貼り付けて送ってね。"], "zh": ["本月冠军", "冠军", "分享我的排名", "{g}排行第{n}名！{name} {s} · 敢来挑战吗？", "已复制，粘贴发给朋友吧。"], "hi": ["महीने का चैंपियन", "चैंपियन", "मेरी रैंक शेयर करें", "{g} में मेरी रैंक #{n}! {name} {s} · हरा पाओगे?", "कॉपी हो गया। दोस्त को भेजें।"], "es": ["Campeón del mes", "Campeón", "Presumir mi puesto", "¡Soy n.º {n} en {g}! {name} {s} · ¿Me ganas?", "Copiado. Pégalo a un amigo."]};
  function x(i) { return (X[code()] || X.en)[i]; }
  function gameName() { return NAMES[game][Math.max(0, ["ko", "en", "ja", "zh", "hi", "es"].indexOf(code()))]; }
  function myRank() {
    var nick = ""; try { nick = (localStorage.getItem("fix_nick") || "").trim(); } catch (e) {}
    var key = function (v) { return v.toLowerCase().replace(/[ _-]/g, ""); };
    var list = shown.m || [];
    for (var i = 0; nick && i < list.length; i++) if (key(list[i].n) === key(nick)) return { n: i + 1, e: list[i] };
    return null;
  }
  // 자랑용 그림: 이 기기에서 직접 그립니다(외부 전송 없음).
  function card(me) {
    var c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
    var g = c.getContext("2d"), grad = g.createLinearGradient(0, 0, 0, 1080);
    grad.addColorStop(0, "#1e293b"); grad.addColorStop(1, "#0f172a"); g.fillStyle = grad; g.fillRect(0, 0, 1080, 1080);
    g.textAlign = "center"; g.fillStyle = "#fff";
    var put = function (text, size, y, color) { g.font = "800 " + size + "px system-ui,sans-serif"; g.fillStyle = color || "#fff"; g.fillText(text, 540, y, 980); };
    put(["🥇", "🥈", "🥉"][me.n - 1] || "🏆", 300, 370);
    put(gameName() + " · " + title(month), 56, 500, "#cbd5e1");
    put("#" + me.n, 170, 690, "#facc15");
    put(me.e.n, 90, 820);
    put(me.e.s + UNIT, 76, 930, "#93c5fd");
    put("1004fix.pages.dev/games", 40, 1030, "#94a3b8");
    return c;
  }
  var picture = null;
  function shareRank(me, note) {
    var url = location.origin + location.pathname + (room ? "?room=" + room : "");
    var text = x(3).replace("{g}", gameName()).replace("{n}", me.n).replace("{name}", me.e.n).replace("{s}", me.e.s + UNIT) + " " + url;
    var copy = function () { if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { note.textContent = x(4); }); };
    if (!navigator.share) return copy();
    var data = picture && navigator.canShare && navigator.canShare({ files: [picture] }) ? { files: [picture], text: text } : { text: text };
    navigator.share(data).catch(function (e) { if (!e || e.name !== "AbortError") copy(); });
  }
  function shareRow() {
    var me = myRank(); if (!me) return;
    var b = el("button", "📣 " + x(2) + " (#" + me.n + ")"), note = el("p");
    b.type = "button"; b.className = "fx-rank-share";
    picture = null;
    try { card(me).toBlob(function (blob) { if (blob) picture = new File([blob], "1004fix-rank.png", { type: "image/png" }); }, "image/png"); } catch (e) {}
    b.addEventListener("click", function () { shareRank(me, note); });
    box.appendChild(b); box.appendChild(note);
  }
  var Q = {"ko": ["이 기록 등록", "다른 아이디로", "내 최고 기록이 더 좋아요:", "방금 기록"], "en": ["Save this score", "Use another nickname", "Your best is better:", "This game"], "ja": ["この記録を登録", "別のニックネーム", "自己ベストの方が上です：", "今回の記録"], "zh": ["登记本次成绩", "换一个昵称", "你的最好成绩更高：", "本次成绩"], "hi": ["यह स्कोर दर्ज करें", "दूसरा उपनाम", "आपका सर्वश्रेष्ठ बेहतर है:", "यह स्कोर"], "es": ["Guardar este resultado", "Usar otro apodo", "Tu mejor marca es superior:", "Esta partida"]};
  function q(i) { return (Q[code()] || Q.en)[i]; }
  var AGAIN = {"ko": "새 게임을 끝내면 등록 버튼이 다시 나와요.", "en": "Finish a new game and the save button comes back.", "ja": "新しいゲームを終えると登録ボタンがまた表示されます。", "zh": "完成新一局后，登记按钮会再次出现。", "hi": "नया खेल पूरा करने पर दर्ज करने का बटन फिर दिखेगा।", "es": "Termina otra partida y el botón de guardar volverá."};
  var LATER = {"ko": "랭킹은 1분쯤 뒤에 모두에게 반영돼요.", "en": "Everyone sees it on the ranking in about a minute.", "ja": "ランキングには約1分後にみんなに反映されます。", "zh": "约 1 分钟后，所有人都能在排行榜上看到。", "hi": "लगभग 1 मिनट में सबको रैंकिंग में दिखेगा।", "es": "En un minuto aproximadamente lo verán todos en el ranking."};
  var other = false;
  function saved() { try { var n = localStorage.getItem("fix_nick"), p = localStorage.getItem("fix_pin"); return n && /^[0-9]{4}$/.test(p || "") ? { n: n, p: p, c: localStorage.getItem("fix_country") || "" } : null; } catch (e) { return null; } }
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
    ko: ["비번 4자리", "이미 쓰는 별명이거나 비번이 다릅니다.", "여러 번 틀렸습니다. 나중에 다시 시도해 주세요.", "처음 등록할 때 정한 비번이 있어야 같은 별명을 다시 쓸 수 있습니다. 은행·다른 사이트 비번은 쓰지 마세요.", "같은 인터넷(와이파이)에서는 새 별명을 하루 3개까지만 만들 수 있습니다. 다른 네트워크에서 시도해 주세요."],
    en: ["4-digit PIN", "Nickname already taken, or wrong PIN.", "Too many wrong tries. Please try later.", "You need this PIN to use the same nickname again. Don’t reuse a bank or other site PIN.", "The same internet connection can create only 3 new nicknames per day. Please try another network."],
    ja: ["暗証番号4桁", "使用中のニックネームか、暗証番号が違います。", "何度も間違えました。後でお試しください。", "同じニックネームをまた使うにはこの番号が必要です。銀行や他サイトの番号は使わないでください。", "同じネット回線で作れる新しいニックネームは1日3個までです。別のネットワークでお試しください。"],
    zh: ["4位密码", "该昵称已被使用，或密码不正确。", "错误次数过多，请稍后再试。", "再次使用同一昵称需要此密码。请勿使用银行或其他网站的密码。", "同一网络每天只能创建 3 个新昵称。请换一个网络再试。"],
    hi: ["4 अंकों का PIN", "उपनाम पहले से लिया गया है, या PIN गलत है।", "बहुत बार गलत। बाद में कोशिश करें।", "यही उपनाम दोबारा लेने के लिए यह PIN चाहिए। बैंक या किसी और साइट का PIN न लिखें।", "एक ही इंटरनेट से दिन में केवल 3 नए उपनाम बन सकते हैं। दूसरे नेटवर्क से कोशिश करें।"],
    es: ["PIN de 4 cifras", "Apodo ya en uso o PIN incorrecto.", "Demasiados intentos. Prueba más tarde.", "Necesitarás este PIN para volver a usar el apodo. No uses el PIN del banco ni de otra web.", "Desde la misma conexión solo se pueden crear 3 apodos nuevos al día. Prueba en otra red."]
  };
  function pn(i) { return (PIN[code()] || PIN.en)[i]; }
  var R = {
    ko: ["우리끼리 방", "우리끼리 방 만들기", "초대 링크 보내기", "전체 랭킹 보기", "링크를 복사했습니다. 동료에게 보내세요.", "같이 겨루자!", "한 번이 90ms 이하면 무효, 5번 평균 100ms 이하는 순위에서 제외합니다."],
    en: ["Private room", "Make a private room", "Send invite link", "See everyone’s ranking", "Link copied. Send it to friends.", "Play against me!", "A tap of 90 ms or less doesn’t count; a 5-tap average of 100 ms or less is not ranked."],
    ja: ["仲間内ルーム", "仲間内ルームを作る", "招待リンクを送る", "全体ランキング", "リンクをコピーしました。仲間に送ってね。", "勝負しよう！", "90ms以下の1回は無効、5回平均が100ms以下はランキング対象外です。"],
    zh: ["好友房间", "创建好友房间", "发送邀请链接", "查看总排行", "链接已复制，发给朋友吧。", "来比一比！", "单次 90 毫秒及以下无效，5 次平均 100 毫秒及以下不计入排行。"],
    hi: ["निजी कमरा", "निजी कमरा बनाएँ", "आमंत्रण लिंक भेजें", "सबकी रैंकिंग देखें", "लिंक कॉपी हो गया। दोस्तों को भेजें।", "मुक़ाबला करो!", "90 ms या उससे कम का टैप मान्य नहीं; 5 टैप का औसत 100 ms या उससे कम हो तो रैंक नहीं।"],
    es: ["Sala privada", "Crear sala privada", "Enviar invitación", "Ver ranking general", "Enlace copiado. Envíalo a tus amigos.", "¡Compite conmigo!", "Un toque de 90 ms o menos no cuenta; una media de 100 ms o menos no entra en el ranking."]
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
    ".fx-rank a{color:var(--accent,#2563eb);font-size:13px}.fx-rank h2{margin:0 0 8px;font-size:15px;color:var(--accent,#2563eb)}.fx-rank ol{list-style:none;margin:0;padding:0;max-height:336px;overflow-y:auto;overscroll-behavior:auto}.fx-rank .fx-cup{font-style:normal;font-size:44px;vertical-align:middle;margin-right:8px}.fx-rank li.fx-top{align-items:center;padding:6px 0}.fx-rank li.fx-top b{font-size:28px;width:40px;line-height:1.2}.fx-rank li.fx-top1 b{font-size:36px;animation:fxshine 1.6s ease-in-out infinite}.fx-rank li.fx-top strong{font-size:16px}@keyframes fxshine{50%{filter:drop-shadow(0 0 7px #facc15) brightness(1.3);transform:scale(1.08)}}@media (prefers-reduced-motion:reduce){.fx-rank li.fx-top1 b{animation:none;filter:drop-shadow(0 0 5px #facc15)}}.fx-rank .fx-champ{display:inline-block;margin-left:6px;padding:2px 9px;border-radius:999px;background:linear-gradient(90deg,#fde047,#f59e0b);color:#422006;font-style:normal;font-size:13px;font-weight:800;white-space:nowrap}#fxGuide.fx-low{margin:2px auto 6px;width:calc(100% - 24px);box-sizing:border-box;padding:8px 12px;border-radius:12px;text-align:left}#fxGuide.fx-low h2{font-size:13px;margin:0 0 3px}#fxGuide.fx-low .fx-guide-sum{display:none}#fxGuide.fx-low ol{margin:0;gap:0}#fxGuide.fx-low li{margin:0;padding:0;font-size:12px;line-height:1.45;gap:6px;min-height:0}#fxGuide.fx-low .fx-guide-num{font-size:13px;width:auto;height:auto;min-width:0;line-height:1.3;border:0;background:none}#fxGuide.fx-low summary{font-size:12px;color:var(--muted,#586a82);cursor:pointer;margin-top:3px}#fxGuide.fx-low .fx-guide-tip{margin:6px 0 0;font-size:12px}.fx-rank p.fx-ok{color:#dc2626;font-size:20px;font-weight:800}.fx-rank.fx-reg{margin:12px auto}.fx-rank.fx-reg[hidden]{display:none}.fx-rank .fx-rank-other{background:none;color:var(--muted,#586a82);font-weight:600;font-size:13px;padding:8px 0 0;width:100%}.fx-rank .fx-rank-share{width:100%;margin-top:12px;font-size:15px}.fx-rank-bar{display:flex;align-items:center;gap:8px;margin:14px 0 4px}.fx-rank h3{margin:0;font-size:14px;flex:1}.fx-rank .fx-rank-bar select{width:auto;font-size:14px;padding:4px 8px}" +
    ".fx-rank li{display:flex;gap:8px;padding:3px 0;font-size:14px;border-bottom:1px solid var(--border,#e1e8f0)}.fx-rank li b{width:40px;text-align:center}.fx-rank li span{flex:1}" +
    ".fx-rank form{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.fx-rank select{width:100%;font-size:16px;padding:8px;border-radius:10px;border:1px solid var(--border,#cfd9e6);background:var(--surface,#fff);color:inherit}.fx-rank input{flex:1;min-width:0;font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#cfd9e6);background:transparent;color:inherit}" +
    ".fx-rank input.fx-rank-pin{flex:0 0 7.5em;width:7.5em}.fx-rank button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:8px 14px;background:var(--accent,#2563eb);color:var(--accent-ink,#fff)}.fx-rank p{margin:8px 0 0;font-size:12px;color:var(--muted,#586a82)}");
  document.head.appendChild(st);
  var box = el("section"); box.className = "fx-rank";
  var main = document.querySelector("main"); if (!main) return;
  var after = document.getElementById("acts");
  main.appendChild(box);
  var reg = el("section"); reg.className = "fx-rank fx-reg"; reg.hidden = true;
  // 결과 바로 안, 다시 하기 버튼 아래에 등록 칸을 둡니다.
  var anchor = document.getElementById("copiedMsg") || after || document.getElementById("msg") || main.querySelector(".dpad") || document.getElementById("boardWrap");
  if (anchor) anchor.after(reg); else box.before(reg);
  // 화면 순서: 제목 → 게임 방법(낮게) → 게임 → 결과·등록 → 기록 칸 → 공유 → 랭킹
  var MORE = { ko: "팁 · 아이디 규칙", en: "Tip · nickname rules", ja: "ヒント・ニックネーム規則", zh: "小提示 · 昵称规则", hi: "टिप · उपनाम नियम", es: "Consejo · reglas del apodo" };
  function arrange() {
    var id = function (i) { return document.getElementById(i); };
    var stage = id("stage") || id("boardWrap") || id("board"), g = id("fxGuide");
    if (!stage) return;
    if (g) {
      g.classList.add("fx-low"); (id("info") || stage).before(g);
      var more = id("fxGuideMore");
      if (!more) { more = el("details"); more.id = "fxGuideMore"; more.appendChild(el("summary")); g.appendChild(more); }
      more.firstChild.textContent = MORE[code()] || MORE.en;
      [id("fxGuideTip"), id("fxGuideRule")].forEach(function (p) { if (p && p.parentNode !== more) more.appendChild(p); });
    }
    var last = id("result") || reg;
    [main.querySelector(".stats, .scorebar"), id("fxShareBar")].forEach(function (n) { if (n && last.nextElementSibling !== n) last.after(n); if (n) last = n; });
    main.appendChild(box);
    var fb = main.querySelector(".fxc"); if (fb) main.appendChild(fb);
  }
  if (document.readyState === "complete") arrange(); else window.addEventListener("load", arrange);
  setTimeout(arrange, 600);
  new MutationObserver(function () { setTimeout(arrange, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  function fits(s) {
    if (!top) return false;
    return top.length < 100 || (low ? s < top[top.length - 1].s : s > top[top.length - 1].s);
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
      var li = el("li"); if (i < 3) li.className = "fx-top fx-top" + (i + 1);
      li.appendChild(el("b", ["🏆", "🥈", "🥉"][i] || String(i + 1)));
      var fl = el("i", flag(e.c)); fl.title = country(e.c); fl.setAttribute("aria-label", country(e.c)); fl.style.fontStyle = "normal"; li.appendChild(fl);
      var who = el("span", e.n); li.appendChild(who);
      if (i === 0) { var badge = el("em", "🎖️ " + x(!yearly && v === now ? 0 : 1)); badge.className = "fx-champ"; who.appendChild(badge); } li.appendChild(el("strong", e.s + UNIT)); ol.appendChild(li);
    });
    box.appendChild(ol);
  }
  function draw() {
    box.textContent = "";
    var h2 = el("h2"), cup = el("i", "🏆"); cup.className = "fx-cup"; h2.appendChild(cup); box.appendChild(h2); h2.appendChild(document.createTextNode(t(0).replace(/이번 달 |This month’s |今月の|本月|इस महीने की | del mes/, "") + " · TOP 100"));
    if (!top) { box.appendChild(el("p", t(8))); return; }
    var bar = el("div"); bar.className = "fx-rank-bar";
    if (room) bar.appendChild(el("h3", "👥 " + r(0)));
    var inv = el("button", r(room ? 2 : 1)); inv.type = "button"; inv.addEventListener("click", invite); bar.appendChild(inv);
    box.appendChild(bar);
    if (said) box.appendChild(el("p", r(4)));
    if (room) { var all = el("a", r(3)); all.href = location.pathname; box.appendChild(all); }
    if (game === "reaction") box.appendChild(el("p", r(6)));
    reg.textContent = ""; reg.hidden = pending == null && !msg;
    var me = myRank(), sv = saved();   // 저장해 둔 값은 미리 채웁니다
    if (pending != null) {
      if (me && (low ? me.e.s <= pending : me.e.s >= pending)) reg.appendChild(el("p", q(2) + " " + me.e.s + UNIT));
      reg.appendChild(el("p", t(2) + ": " + pending + UNIT));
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
      if (sv) { inp.value = sv.n; pin.value = sv.p; }
      btn.textContent = q(0);
      f.appendChild(inp); f.appendChild(pin); f.appendChild(sel); f.appendChild(btn);
      f.addEventListener("submit", function (ev) { ev.preventDefault(); send(inp.value, sel.value, pin.value); });
      reg.appendChild(f);
      reg.appendChild(el("p", pn(3)));
      reg.appendChild(el("p", t(9)));
    }
    if (msg === 5) {
      var ok = el("p", "✅ " + t(5)); ok.className = "fx-ok"; ok.setAttribute("role", "status"); reg.appendChild(ok);
      reg.appendChild(el("p", LATER[code()] || LATER.en));
      reg.appendChild(el("p", AGAIN[code()] || AGAIN.en));
    } else if (msg) reg.appendChild(el("p", msg < 0 ? pn(-msg) : t(msg)));
    shareRow();
    board(false);
    board(true);
    var w = myRooms(); if (w) box.appendChild(w);
  }
  function send(name, c, pinValue) {
    fetch("/api/rank", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ game: game, name: name, score: pending, country: c, pin: pinValue, room: room }) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (!x.ok) { if (x.d.error === "wrongpin") { other = true; try { localStorage.removeItem("fix_pin"); } catch (e) {} } msg = x.d.error === "name" ? 6 : x.d.error === "wrongpin" ? -1 : x.d.error === "locked" ? -2 : x.d.error === "manynew" ? -4 : 7; draw(); return; }
        try { localStorage.setItem("fix_nick", name.trim()); localStorage.setItem("fix_country", c); localStorage.setItem("fix_pin", pinValue); } catch (e) {}
        other = false;
        // 저장소(KV)는 방금 쓴 값이 최대 1분 넘게 늦게 읽힐 수 있어, 내 새 기록은 화면에서 바로 반영합니다.
        if (x.d.ranked) try { sessionStorage.setItem(MINE_KEY, JSON.stringify({ n: name.trim(), s: pending, c: c, room: room, m: now, t: Date.now() })); } catch (e) {}
        month = now; year = now.slice(0, 4); pending = null; msg = 5; load();
      }).catch(function () { msg = 7; draw(); });
  }
  var MINE_KEY = "fix_rank_new_" + game;
  function fresh(list, period) {
    var mine = null; try { mine = JSON.parse(sessionStorage.getItem(MINE_KEY) || "null"); } catch (e) {}
    if (!mine || Date.now() - mine.t > 300000 || mine.room !== room || (period !== mine.m && period !== mine.m.slice(0, 4))) return list;
    var key = function (v) { return v.toLowerCase().replace(/[ _-]/g, ""); };
    var old = list.filter(function (e) { return key(e.n) === key(mine.n); })[0];
    if (old && (low ? old.s <= mine.s : old.s >= mine.s)) return list;
    return list.filter(function (e) { return e !== old; }).concat({ n: mine.n, s: mine.s, c: mine.c })
      .sort(function (a, b) { return low ? a.s - b.s : b.s - a.s; }).slice(0, 100);
  }
  function get(period) {
    return fetch("/api/rank?game=" + game + "&period=" + period + (room ? "&room=" + room : ""), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { return fresh(d.top, period); });
  }
  function load() {
    var m = month, y = year;
    return Promise.all([get(m), get(y), m === now ? null : get(now)]).then(function (r) {
      if (m !== month || y !== year) return;
      shown = { m: r[0], y: r[1] }; top = r[2] || r[0];
    }).catch(function () { top = null; }).then(draw);
  }
  var ticks = 0;
  setInterval(function () {
    if (document.visibilityState !== "visible" || pending != null || ticks >= 30 || box.contains(document.activeElement)) return;
    ticks++;
    var before = JSON.stringify([shown, top]), m = month, y = year;
    Promise.all([get(m), get(y), m === now ? null : get(now)]).then(function (r) {
      if (m !== month || y !== year || pending != null) return;
      var next = { m: r[0], y: r[1] }, t2 = r[2] || r[0];
      if (JSON.stringify([next, t2]) === before) return;
      shown = next; top = t2; draw();
    }).catch(function () {});
  }, 60000);
  window.fxRank = function (score) {
    if (!(score >= 0)) return;
    month = now; year = now.slice(0, 4);
    load().then(function () { pending = fits(score) ? score : null; msg = 0; draw(); });
  };
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  load();
})();
