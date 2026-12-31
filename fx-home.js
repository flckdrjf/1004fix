/* 첫 화면: 도구 검색 바로 밑의 큰 계산기와 메모장 (입력은 이 기기 밖으로 나가지 않음) */
(function () {
  "use strict";
  var T = {
    ko: ["계산기", "메모장", "여기에 메모하세요", "이 메모는 이 기기의 브라우저에만 자동 저장돼요. 서버로 보내지 않아요.", "저장됨", "이 브라우저에서는 저장할 수 없어요", "계산할 수 없음", "한 글자 지우기", "복사", "복사됨", "저장", "식+답 메모에 저장", "⚠️ 인터넷 기록(사이트 데이터)을 삭제하면 메모가 지워져요."],
    en: ["Calculator", "Memo", "Write a note here", "This memo is saved automatically in this browser only. It is not sent to any server.", "Saved", "This browser cannot save it", "Cannot calculate", "Delete", "Copy", "Copied", "Save", "Save formula to memo", "⚠️ If you delete browsing history (site data), the memo is erased."],
    ja: ["電卓", "メモ帳", "ここにメモしてください", "このメモはこの端末のブラウザにだけ自動保存されます。サーバーには送信しません。", "保存しました", "このブラウザでは保存できません", "計算できません", "一文字消す", "コピー", "コピーしました", "保存", "式と答えをメモに保存", "⚠️ 閲覧履歴（サイトデータ）を削除するとメモは消えます。"],
    zh: ["计算器", "记事本", "在这里记笔记", "此备忘只自动保存在本设备的浏览器中，不会发送到服务器。", "已保存", "此浏览器无法保存", "无法计算", "删除一位", "复制", "已复制", "保存", "算式和结果存入记事本", "⚠️ 删除浏览记录（网站数据）后，备忘会被清除。"],
    hi: ["कैलकुलेटर", "मेमो", "यहाँ नोट लिखें", "यह मेमो सिर्फ़ इसी ब्राउज़र में अपने-आप सहेजा जाता है। किसी सर्वर पर नहीं भेजा जाता।", "सहेजा गया", "यह ब्राउज़र सहेज नहीं सकता", "गणना नहीं हो सकती", "एक अंक मिटाएँ", "कॉपी करें", "कॉपी हो गया", "सहेजें", "सूत्र और उत्तर मेमो में सहेजें", "⚠️ ब्राउज़िंग इतिहास (साइट डेटा) मिटाने पर मेमो भी मिट जाता है।"],
    es: ["Calculadora", "Bloc de notas", "Escribe una nota aquí", "La nota se guarda automáticamente solo en este navegador. No se envía a ningún servidor.", "Guardado", "Este navegador no puede guardarla", "No se puede calcular", "Borrar", "Copiar", "Copiado", "Guardar", "Guardar cálculo en la nota", "⚠️ Si borras el historial (datos del sitio), la nota se elimina."],
    ar: ["آلة حاسبة", "مفكرة", "اكتب ملاحظتك هنا", "تُحفظ الملاحظة تلقائيًا في هذا المتصفح فقط، ولا تُرسل إلى أي خادم.", "تم الحفظ", "لا يمكن الحفظ في هذا المتصفح", "تعذّر الحساب", "حذف", "نسخ", "تم النسخ", "حفظ", "احفظ العملية في المفكرة", "⚠️ عند حذف سجل التصفح (بيانات الموقع) تُمحى الملاحظة."]
  };
  function t() { return T[(document.documentElement.lang || "en").slice(0, 2)] || T.en; }
  var anchor = document.querySelector("#tools .tool-group");
  if (!anchor) return;

  var st = document.createElement("style");
  st.textContent =
    ".fxh{max-width:640px;margin:10px auto 26px;display:grid;gap:14px}" +
    ".fxh-card{background:var(--surface,#fff);border:1.5px solid var(--border-strong,#cfd9e6);border-radius:18px;padding:12px;box-shadow:var(--shadow,0 8px 24px rgba(15,23,42,.08))}" +
    ".fxh-card h3{margin:0 0 8px;font-size:19px;font-weight:900}" +
    ".fxh-screen{direction:ltr;text-align:right;background:#0f172a;color:#fff;border-radius:12px;padding:8px 14px;margin-bottom:10px}" +
    ".fxh-expr{min-height:24px;font-size:18px;color:#cbd5e1;overflow-wrap:anywhere}" +
    ".fxh-out{font-size:40px;font-weight:800;line-height:1.2;overflow:hidden;white-space:nowrap}" +
    ".fxh-keys{direction:ltr;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}" +
    ".fxh-keys button{height:58px;border:1px solid var(--border-strong,#cfd9e6);border-radius:12px;background:var(--surface2,#eef2f8);color:var(--text,#0f172a);font:800 25px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}" +
    ".fxh-keys button:active{transform:scale(.96)}" +
    ".fxh-keys .op{background:var(--accent-soft,#e6efff);color:var(--accent,#2563eb)}" +
    ".fxh-keys .eq{background:var(--accent,#2563eb);color:var(--accent-ink,#fff);border-color:var(--accent,#2563eb)}" +
    ".fxh-memo{box-sizing:border-box;width:100%;min-height:150px;resize:vertical;border:1px solid var(--border-strong,#cfd9e6);border-radius:12px;padding:12px;font:16px/1.55 inherit;font-family:inherit;background:var(--surface,#fff);color:var(--text,#0f172a)}" +
    ".fxh-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.fxh-warn{margin:0 0 8px;font-weight:700;color:var(--text,#0f172a)}" +
    ".fxh-copy{min-width:0;padding:6px 8px;min-height:48px;line-height:1.25 !important;border:0;border-radius:12px;background:var(--accent,#2563eb);color:var(--accent-ink,#fff);font:800 16px system-ui,sans-serif;cursor:pointer}" +
    ".fxh-reqbox{margin:8px auto 12px}.fxh-reqrow{display:flex;gap:8px;align-items:stretch}.fxh-reqrow input{flex:1 1 auto;min-width:0;border:1px solid var(--border-strong,#cfd9e6);border-radius:12px;padding:0 12px;font-size:16px;font-family:inherit;background:var(--surface,#fff);color:var(--text,#0f172a)}.fxh-reqrow button{margin:0;flex:0 0 auto;padding:6px 18px}.fxh-hp{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.fxh-note:empty{display:none}" +
    ".fxh-note{margin:8px 2px 0;font-size:13px;color:var(--muted,#586a82)}";
  document.head.appendChild(st);

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  var root = el("div", "fxh");

  /* ---- 계산기: 입력한 글자를 실행하지 않고 숫자·기호를 직접 계산 ---- */
  var calc = el("section", "fxh-card"), calcTitle = el("h3"), screen = el("div", "fxh-screen"), expr = el("div", "fxh-expr"), out = el("div", "fxh-out", "0"), keys = el("div", "fxh-keys");
  calc.tabIndex = -1;
  out.setAttribute("aria-live", "polite");
  var parts = [], cur = "0", fresh = true, done = false, error = false, back;
  function fmt(n) {
    if (!isFinite(n)) return null;
    var s = String(parseFloat(n.toPrecision(12)));
    return s === "-0" ? "0" : s;
  }
  function total(list) {
    var a = list.slice(), i;
    for (i = 1; i < a.length; i += 2) {
      if (a[i] === "×" || a[i] === "÷") {
        a.splice(i - 1, 3, a[i] === "×" ? a[i - 1] * a[i + 1] : a[i - 1] / a[i + 1]);
        i -= 2;
      }
    }
    var r = a[0];
    for (i = 1; i < a.length; i += 2) r = a[i] === "+" ? r + a[i + 1] : r - a[i + 1];
    return r;
  }
  function show() {
    out.textContent = error ? t()[6] : cur;
    out.style.fontSize = error || cur.length > 14 ? "24px" : cur.length > 10 ? "30px" : "";
    expr.textContent = parts.join(" ");
    if (calcState) calcState.textContent = "";
  }
  function clear() { parts = []; cur = "0"; fresh = true; done = false; error = false; }
  function press(k) {
    if (error) clear();
    if (/^\d$/.test(k)) {
      if (done) clear();
      if (fresh) { cur = k; fresh = false; }
      else if (cur.replace(/\D/g, "").length < 15) cur = cur === "0" ? k : cur === "-0" ? "-" + k : cur + k;
    } else if (k === ".") {
      if (done) clear();
      if (fresh) { cur = "0."; fresh = false; }
      else if (cur.indexOf(".") < 0) cur += ".";
    } else if (k === "C") {
      if (window.FxClean && window.FxClean.ranked("calculator") && (cur !== "0" || parts.length)) window.FxClean.sweep(screen, (parts.length ? parts.join(" ") + "\n" : "") + cur, window.FxClean.placeOf("calculator"));
      clear();
    }
    else if (k === "⌫") {
      if (!fresh && !done) { cur = cur.slice(0, -1); if (cur === "" || cur === "-") { cur = "0"; fresh = true; } }
    } else if (k === "±") {
      if (cur !== "0") { cur = cur.charAt(0) === "-" ? cur.slice(1) : "-" + cur; if (done) parts = []; }
    } else if (k === "%") {
      var p = fmt(parseFloat(cur) / 100);
      if (p !== null) { cur = p; fresh = false; if (done) { parts = []; done = false; } }
    } else if (k === "=") {
      if (done || !parts.length) return show();
      parts.push(parseFloat(cur));
      var v = fmt(total(parts));
      parts.push("=");
      if (v === null) error = true; else { cur = v; if (window.FxUse) window.FxUse.hit("calculator"); }
      done = true; fresh = true;
    } else {
      if (done) { parts = []; done = false; }
      if (fresh && parts.length) parts[parts.length - 1] = k;
      else parts.push(parseFloat(cur), k);
      fresh = true;
    }
    show();
  }
  ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "±", "0", ".", "="].forEach(function (k) {
    var op = k === "−" ? "-" : k;
    var b = el("button", /[÷×−+]/.test(k) || k === "C" || k === "⌫" || k === "%" ? "op" : k === "=" ? "eq" : "", k);
    b.type = "button";
    if (k === "⌫") back = b;
    b.addEventListener("click", function () { press(op); calc.focus({ preventScroll: true }); });
    keys.appendChild(b);
  });
  calc.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var map = { "*": "×", x: "×", "/": "÷", Enter: "=", "=": "=", Backspace: "⌫", Escape: "C", Delete: "C", "+": "+", "-": "-", "%": "%", ".": "." };
    var k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if (!k) return;
    e.preventDefault(); e.stopPropagation(); press(k);
  });
  screen.appendChild(expr); screen.appendChild(out);
  var row = el("div", "fxh-row"), calcCopy = el("button", "fxh-copy"), toMemo = el("button", "fxh-copy"), calcState = el("p", "fxh-note");
  calcCopy.type = "button"; toMemo.type = "button"; calcState.setAttribute("aria-live", "polite");
  row.appendChild(calcCopy); row.appendChild(toMemo);
  calc.appendChild(calcTitle); calc.appendChild(screen); calc.appendChild(keys); calc.appendChild(row); calc.appendChild(calcState);

  /* ---- 메모장: localStorage 에만 저장 ---- */
  /* 메모 9칸: 1번은 예전 메모(fix_memo) 그대로, 2~9번은 fix_memo_2 … */
  var slot = 1, COLORS = [["#b91c1c", "#fca5a5"], ["#c2410c", "#fdba74"], ["#a16207", "#fde047"], ["#15803d", "#86efac"], ["#0f766e", "#5eead4"],
    ["#1d4ed8", "#93c5fd"], ["#4338ca", "#a5b4fc"], ["#7e22ce", "#d8b4fe"], ["#be185d", "#f9a8d4"]];
  function key(n) { return n === 1 ? "fix_memo" : "fix_memo_" + n; }
  function saved(n) { try { return localStorage.getItem(key(n)) || ""; } catch (e) { return ""; } }
  var mc = document.createElement("style");
  mc.textContent = ".fxh-slots{direction:ltr;display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin:0 0 8px}" +
    ".fxh-slots button{min-width:0;height:42px;padding:0;border-radius:10px;border:2px solid var(--mc);background:transparent;color:var(--mc);font:900 19px/1 system-ui,sans-serif;cursor:pointer}" +
    ".fxh-slots button.has{background:color-mix(in srgb,var(--mc) 22%,transparent)}.fxh-slots button[aria-pressed=true]{background:var(--mc);color:var(--surface,#fff)}" +
    ".fxh-memo.fxh-memo{color:var(--mc);border:2px solid var(--mc);font-weight:700}" +
    COLORS.map(function (c, i) { return ".m" + (i + 1) + "{--mc:" + c[0] + "}html[data-fx-theme=dark] .m" + (i + 1) + "{--mc:" + c[1] + "}"; }).join("");
  document.head.appendChild(mc);
  var slots = el("div", "fxh-slots"), nums = [];
  function paintSlots() {
    nums.forEach(function (b, i) {
      b.className = "m" + (i + 1) + (saved(i + 1) ? " has" : "");
      b.setAttribute("aria-pressed", String(slot === i + 1));
    });
    area.className = "fxh-memo m" + slot;
  }
  function pick(n) { slot = n; area.value = saved(n); state.textContent = ""; paintSlots(); }
  var memo = el("section", "fxh-card"), memoTitle = el("h3"), area = el("textarea", "fxh-memo"), note = el("p", "fxh-note"), state = el("p", "fxh-note");
  area.maxLength = 20000;
  state.setAttribute("aria-live", "polite");
  for (var n = 1; n <= 9; n++) (function (k) {
    var b = el("button", "", String(k)); b.type = "button"; b.addEventListener("click", function () { pick(k); });
    nums.push(b); slots.appendChild(b);
  })(n);
  pick(1);
  area.addEventListener("input", function () { store(); });
  var mrow = el("div", "fxh-row"), save = el("button", "fxh-copy"), copy = el("button", "fxh-copy"), warn = el("p", "fxh-note fxh-warn");
  save.type = "button"; copy.type = "button";
  function store() {
    try { localStorage.setItem(key(slot), area.value); paintSlots(); state.textContent = "✓ " + t()[4]; return true; }
    catch (e) { state.textContent = t()[5]; return false; }
  }
  function clip(text, ok, box) {
    function old() {
      var tmp = el("textarea"); tmp.value = text; tmp.style.position = "fixed"; tmp.style.opacity = "0";
      document.body.appendChild(tmp); tmp.select();
      try { if (document.execCommand("copy")) ok(); } catch (e) {}
      document.body.removeChild(tmp);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old);
    else old();
  }
  /* 식과 답: "=" 뒤에는 "2 + 3 = 5", 그 전에는 화면의 숫자 */
  function formula() {
    if (error) return "";
    return done ? parts.join(" ") + " " + cur : cur;
  }
  save.addEventListener("click", store);
  copy.addEventListener("click", function () { clip(area.value, function () { state.textContent = "✓ " + t()[9]; }); });
  calcCopy.addEventListener("click", function () {
    var f = formula(); if (f) clip(f, function () { calcState.textContent = "✓ " + t()[9] + ": " + f; });
  });
  toMemo.addEventListener("click", function () {
    var f = formula(); if (!f) return;
    var next = area.value + (area.value && !/\n$/.test(area.value) ? "\n" : "") + f + "\n";
    if (next.length > area.maxLength) { calcState.textContent = t()[5]; return; }
    area.value = next;
    if (store()) calcState.textContent = "✓ " + t()[4] + ": " + f;
  });
  var wipe = el("button", "fxh-copy"); wipe.type = "button";
  var ASK = { ko: "{n}번 메모를 지울까요?", en: "Erase memo {n}?", es: "¿Borrar la nota {n}?", ja: "{n}番のメモを消しますか？", zh: "要清除 {n} 号备忘吗？", hi: "मेमो {n} मिटाएँ?", ar: "هل تريد مسح الملاحظة {n}؟" };
  function wipeName() { wipe.textContent = "🧹 " + (window.FxClean ? window.FxClean.word() : "Erase"); }
  wipeName(); new MutationObserver(wipeName).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  wipe.addEventListener("click", function () {
    var old = area.value, l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    if (!old || !window.confirm((ASK[l] || ASK.en).replace("{n}", slot))) return;
    if (window.FxClean) window.FxClean.sweep(area, old, 1); /* 1등 자리 메모는 보통 로봇 */
    area.value = ""; store();
  });
  mrow.appendChild(save); mrow.appendChild(copy); mrow.appendChild(wipe);
  memo.appendChild(memoTitle); memo.appendChild(warn); memo.appendChild(slots); memo.appendChild(area); memo.appendChild(mrow); memo.appendChild(state); memo.appendChild(note);

  var W = {"ko": ["🔒 메모·최근 사용·즐겨찾기·D-day·설정은 지금 쓰는 이 브라우저에만 저장돼요. 저희는 모으지 않아요. 계산 기록은 따로 저장하지 않아요.", "서버를 거치는 것: 방문자 수(IP를 알아볼 수 없게 바꿔 1시간), 보내신 요청·의견(90일), 게임 랭킹에 직접 올린 별명·점수, 도구마다 쓰인 횟수(누가 썼는지는 저장 안 함, 중복을 막으려고 알아볼 수 없게 바꾼 IP를 1분만), 광고(Google AdSense)와 방문 통계(Cloudflare).", "개인정보처리방침"], "en": ["🔒 Memos, recent items, favourites, D-days and settings are saved only in this browser. We do not collect them. Calculator history is not saved.", "What does reach a server: the visitor count (your IP, scrambled, for 1 hour), requests or feedback you send (90 days), nicknames and scores you submit to game rankings, how many times each tool is used (not who; a scrambled IP is kept for 1 minute to stop double counting), ads (Google AdSense) and visit statistics (Cloudflare).", "Privacy Policy"], "ja": ["🔒 メモ・最近使った項目・お気に入り・D-day・設定はこのブラウザにだけ保存されます。当サイトは収集しません。計算の履歴は保存しません。", "サーバーを経由するもの：訪問者数（IPを判別できない形にして1時間）、送信された要望・意見（90日）、ゲームランキングに自分で登録したニックネームと点数、ツールごとの使用回数（誰かは保存せず、二重計上防止のため判別できない形のIPを1分だけ）、広告（Google AdSense）とアクセス統計（Cloudflare）。", "プライバシーポリシー"], "zh": ["🔒 备忘、最近使用、收藏、D-day 和设置只保存在您当前的浏览器中，我们不收集。计算记录不会保存。", "会经过服务器的内容：访客计数（IP 经处理无法识别，保留 1 小时）、您发送的需求和意见（90 天）、您主动提交到游戏排行榜的昵称和分数、各工具的使用次数（不记录是谁；为防重复计数，仅将处理后的 IP 保留 1 分钟）、广告（Google AdSense）和访问统计（Cloudflare）。", "隐私政策"], "hi": ["🔒 मेमो, हाल के उपयोग, पसंदीदा, D-day और सेटिंग्स सिर्फ़ इसी ब्राउज़र में सहेजे जाते हैं। हम इन्हें इकट्ठा नहीं करते। गणना का इतिहास सहेजा नहीं जाता।", "सर्वर तक क्या जाता है: विज़िटर गिनती (IP को पहचान-रहित बनाकर 1 घंटा), आपके भेजे अनुरोध या राय (90 दिन), गेम रैंकिंग में आपके दर्ज उपनाम और स्कोर, हर टूल के उपयोग की गिनती (किसने किया यह नहीं; दोहरी गिनती रोकने को बदला हुआ IP सिर्फ़ 1 मिनट), विज्ञापन (Google AdSense) और विज़िट आँकड़े (Cloudflare)।", "गोपनीयता नीति"], "es": ["🔒 Las notas, lo usado recientemente, favoritos, D-days y ajustes se guardan solo en este navegador. No los recopilamos. El historial de la calculadora no se guarda.", "Lo que sí pasa por un servidor: el contador de visitas (tu IP, transformada, durante 1 hora), las peticiones u opiniones que envíes (90 días), los apodos y puntuaciones que registres en los juegos, cuántas veces se usa cada herramienta (no quién; una IP transformada se guarda 1 minuto para no contar doble), los anuncios (Google AdSense) y las estadísticas de visitas (Cloudflare).", "Política de privacidad"], "ar": ["🔒 تُحفظ الملاحظات وآخر ما استخدمته والمفضلة والأيام المحددة والإعدادات في هذا المتصفح فقط، ولا نجمعها. ولا يُحفظ سجل الحاسبة.", "ما يمر عبر خادم: عدّاد الزوار (عنوان IP بعد تمويهه لمدة ساعة)، الطلبات أو الآراء التي ترسلها (90 يومًا)، الأسماء المستعارة والنقاط التي تسجلها في ترتيب الألعاب، وعدد مرات استخدام كل أداة (دون هوية المستخدم؛ يُحفظ IP مموّه دقيقة واحدة لمنع العد المكرر)، الإعلانات (Google AdSense) وإحصاءات الزيارة (Cloudflare).", "سياسة الخصوصية"]};
  var where = el("section", "fxh-card"), whereA = el("p", "fxh-note fxh-warn"), whereB = el("p", "fxh-note"), whereLink = el("a", "fxh-note");
  whereLink.href = "/privacy";
  where.appendChild(whereA); where.appendChild(whereB); where.appendChild(whereLink);
  root.appendChild(calc); root.appendChild(memo); root.appendChild(where);
  anchor.parentNode.insertBefore(root, anchor);

  /* ---- "이런 도구 만들어 주세요": 기존 비공개 의견함(/api/board)으로 보냄 ---- */
  var R = {
    ko: ["이런 도구 만들어 주세요", "예: 평수 계산기", "보내기", "공개되지 않고 운영자만 봐요. 개인정보·연락처·링크는 적지 마세요. 1시간에 한 번 보낼 수 있어요.", "보냈어요. 고맙습니다.", "2~500자로 써 주세요.", "링크·연락처·사용할 수 없는 말은 넣을 수 없어요.", "1시간 뒤에 다시 보내 주세요.", "지금은 보낼 수 없어요."],
    en: ["Ask for a tool", "e.g. unit price calculator", "Send", "Not published; only the owner reads it. No personal details, contacts or links. One per hour.", "Sent. Thank you.", "Use 2 to 500 characters.", "Links, contact details and blocked words are not allowed.", "Please try again in an hour.", "It cannot be sent right now."],
    ja: ["こんなツールを作ってください", "例：坪数の計算機", "送信", "公開されず、運営者だけが読みます。個人情報・連絡先・リンクは書かないでください。1時間に1回まで。", "送信しました。ありがとうございます。", "2〜500文字で入力してください。", "リンク・連絡先・使えない言葉は入れられません。", "1時間後にもう一度お願いします。", "今は送れません。"],
    zh: ["请帮我做这样的工具", "例如：面积换算器", "发送", "不会公开，仅运营者查看。请勿填写个人信息、联系方式或链接。每小时一次。", "已发送，谢谢。", "请输入2到500个字。", "不能包含链接、联系方式或禁用词。", "请一小时后再发。", "暂时无法发送。"],
    hi: ["ऐसा टूल बना दीजिए", "जैसे: क्षेत्रफल कैलकुलेटर", "भेजें", "यह प्रकाशित नहीं होता, केवल संचालक पढ़ता है। निजी जानकारी, संपर्क या लिंक न लिखें। हर घंटे एक बार।", "भेज दिया। धन्यवाद।", "2 से 500 अक्षर लिखें।", "लिंक, संपर्क विवरण और रोके गए शब्द मान्य नहीं।", "एक घंटे बाद फिर भेजें।", "अभी नहीं भेजा जा सकता।"],
    es: ["Pide una herramienta", "p. ej. calculadora de superficie", "Enviar", "No se publica; solo lo lee el responsable. Sin datos personales, contactos ni enlaces. Uno por hora.", "Enviado. Gracias.", "Usa de 2 a 500 caracteres.", "No se permiten enlaces, contactos ni palabras bloqueadas.", "Inténtalo de nuevo en una hora.", "No se puede enviar ahora."],
    ar: ["اطلب أداة", "مثال: حاسبة المساحة", "إرسال", "لا يُنشر، ولا يقرؤه إلا صاحب الموقع. لا تكتب بيانات شخصية أو وسائل اتصال أو روابط. مرة واحدة في الساعة.", "تم الإرسال. شكرًا لك.", "اكتب من حرفين إلى 500 حرف.", "الروابط وبيانات الاتصال والكلمات المحظورة غير مسموحة.", "حاول مرة أخرى بعد ساعة.", "لا يمكن الإرسال الآن."]
  };
  function r() { return R[(document.documentElement.lang || "en").slice(0, 2)] || R.en; }
  var req = el("form", "fxh-card fxh-req"), reqTitle = el("h3"), reqRow = el("div", "fxh-reqrow"), reqIn = el("input"), reqBtn = el("button", "fxh-copy"), hp = el("input", "fxh-hp"), reqNote = el("p", "fxh-note"), reqState = el("p", "fxh-note");
  reqIn.type = "text"; reqIn.name = "x"; reqIn.maxLength = 500; reqIn.required = true; reqIn.autocomplete = "off";
  hp.type = "text"; hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true");
  reqBtn.type = "submit"; reqState.setAttribute("role", "status");
  reqRow.appendChild(reqIn); reqRow.appendChild(reqBtn);
  req.appendChild(reqTitle); req.appendChild(hp); req.appendChild(reqRow); req.appendChild(reqNote); req.appendChild(reqState);
  req.addEventListener("submit", function (e) {
    e.preventDefault();
    if (reqBtn.disabled) return;
    reqBtn.disabled = true;
    fetch("/api/board", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "post", page: "tool-request", text: reqIn.value, website: hp.value }) })
      .then(function (res) { return res.json(); })
      .then(function (d) {
        var m = r();
        reqState.textContent = d.ok ? "✓ " + m[4] : d.error === "length" ? m[5] : /^(link|contact|word|repeat)$/.test(d.error) ? m[6] : d.error === "slow" ? m[7] : m[8];
        if (d.ok) reqIn.value = "";
      })
      .catch(function () { reqState.textContent = r()[8]; })
      .then(function () { reqBtn.disabled = false; });
  });
  var head = document.querySelector("#tools .section-head");
  if (head) {
    var box = el("div", "fxh fxh-reqbox");
    box.appendChild(req);
    head.parentNode.insertBefore(box, head);
  }

  /* ---- 직접 만든 도구: 도구 목록 맨 밑. 목록이 비어 있으면 아무것도 안 보임 ----
   * { url: "/tools/x.html", icon: "🖨️", name: { ko: "…", en: "…" }, requested: false }
   * requested: 실제로 방문자 요청을 받아 만든 것만 true */
  var CUSTOM = [];
  var HEAD = {
    ko: ["직접 만든 도구", "요청으로 만든 도구"], en: ["Our own tools", "Made on request"], ja: ["自作ツール", "リクエストで作ったツール"],
    zh: ["自制工具", "按需求制作"], hi: ["हमारे बनाए टूल", "अनुरोध पर बना"], es: ["Herramientas propias", "Hecha a petición"], ar: ["أدوات من صنعنا", "صُنعت بناءً على طلب"]
  };
  var own = null, ownTitle, ownList;
  if (CUSTOM.length) {
    own = el("div", "fxh"); ownTitle = el("h3"); ownList = el("div", "fxh");
    own.appendChild(ownTitle); own.appendChild(ownList);
    anchor.parentNode.appendChild(own);
  }
  function paintOwn() {
    if (!own) return;
    var code = (document.documentElement.lang || "en").slice(0, 2), h = HEAD[code] || HEAD.en;
    ownTitle.textContent = h[0];
    ownList.textContent = "";
    CUSTOM.forEach(function (c) {
      var link = el("a", "fxh-card", c.icon + " " + (c.name[code] || c.name.en));
      link.href = c.url;
      if (c.requested) link.appendChild(el("small", "fxh-note", " · " + h[1]));
      ownList.appendChild(link);
    });
  }

  var reqWarn = el("a", "fxh-note");
  reqWarn.href = "/policy";
  reqWarn.style.cssText = "display:block;color:#dc2626;font-weight:900;font-size:15px";
  function label() {
    var d = t(), m = r();
    var w = W[(document.documentElement.lang || "en").slice(0, 2)] || W.en;
    whereA.textContent = w[0]; whereB.textContent = w[1]; whereLink.textContent = w[2] + " →";
    paintOwn();
    reqTitle.textContent = "🛠️ " + m[0];
    reqIn.placeholder = m[1];
    reqIn.setAttribute("aria-label", m[0]);
    reqBtn.textContent = m[2];
    reqNote.textContent = m[3];
    reqWarn.textContent = ({ko:"⚠️ 사이트 운영 정책에 어긋나는 도구는 PASS(만들지 않음)합니다.",en:"⚠️ Tools that go against our site policy will be PASSed (not made).",es:"⚠️ Las herramientas contrarias a la política del sitio se descartan (no se crean).",ja:"⚠️ サイトの運営ポリシーに反するツールはPASS（作成しません）。",zh:"⚠️ 违反本站政策的工具将直接 PASS（不制作）。",hi:"⚠️ साइट नीति के विरुद्ध टूल PASS किए जाएँगे (नहीं बनाए जाएँगे)।",ar:"⚠️ الأدوات المخالفة لسياسة الموقع يتم تجاوزها (لن تُصنع)."})[(document.documentElement.lang || "en").slice(0, 2)] || "";
    if (!reqWarn.parentNode) reqNote.parentNode.insertBefore(reqWarn, reqNote.nextSibling);
    reqState.textContent = "";
    calcTitle.textContent = d[0];
    memoTitle.textContent = "📝 " + d[1];
    area.placeholder = d[2];
    area.setAttribute("aria-label", d[1]);
    note.textContent = "🔒 " + d[3];
    copy.textContent = "📋 " + d[8];
    save.textContent = "💾 " + d[10];
    calcCopy.textContent = "📋 " + d[8];
    toMemo.textContent = "💾 " + d[11];
    warn.textContent = d[12];
    state.textContent = "";
    back.setAttribute("aria-label", d[7]);
    show();
  }
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
})();
