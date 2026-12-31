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
    } else if (k === "C") clear();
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
      if (v === null) error = true; else cur = v;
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
  var KEY = "fix_memo";
  var memo = el("section", "fxh-card"), memoTitle = el("h3"), area = el("textarea", "fxh-memo"), note = el("p", "fxh-note"), state = el("p", "fxh-note");
  area.maxLength = 20000;
  state.setAttribute("aria-live", "polite");
  try { area.value = localStorage.getItem(KEY) || ""; } catch (e) {}
  area.addEventListener("input", function () { store(); });
  var mrow = el("div", "fxh-row"), save = el("button", "fxh-copy"), copy = el("button", "fxh-copy"), warn = el("p", "fxh-note fxh-warn");
  save.type = "button"; copy.type = "button";
  function store() {
    try { localStorage.setItem(KEY, area.value); state.textContent = "✓ " + t()[4]; return true; }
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
  mrow.appendChild(save); mrow.appendChild(copy);
  memo.appendChild(memoTitle); memo.appendChild(warn); memo.appendChild(area); memo.appendChild(mrow); memo.appendChild(state); memo.appendChild(note);

  root.appendChild(calc); root.appendChild(memo);
  anchor.parentNode.insertBefore(root, anchor);

  function label() {
    var d = t();
    calcTitle.textContent = "🧮 " + d[0];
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
