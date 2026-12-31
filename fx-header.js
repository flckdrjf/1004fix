/* 1004fix — unified sticky toolbar header behaviour
 * 1) Localises the header to the page's current language: the
 *    "☕ 커피값 후원 · PayPal" pill, the Fix tagline and the 2nd-row tab
 *    buttons (툴/게임/추천). It watches <html lang>, so any page's own
 *    language switcher is picked up without touching its i18n code.
 * 2) Provides the light/dark theme toggle for pages that do not ship their
 *    own theme JS (games + legacy dark tools, marked <html data-fx-theme="...">).
 * 3) Remembers the chosen language in localStorage.fix_lang and applies it
 *    on every page (English fallback, saved value kept, when a page lacks it).
 */
(function () {
  var TEXT = {
    ko: { pill: "☕ 커피값 후원 · PayPal", pillShort: "☕ 후원", tag: "무료 웹 도구 · 가입 없음", tools: "🧰 툴 (101)", games: "🎮 게임 (100)", picks: "🛒 추천 템 (100)", nav: "주요 메뉴", theme: "밝게 / 어둡게 테마 전환", zoomOut: "화면 축소", zoomIn: "화면 확대", zoomReset: "화면 크기를 100%로 되돌리기", zoomGroup: "화면 크기 조절", tip: "실측 기준: {since} 시작 · 같은 IP(해시) 1시간 내 1회 집계 (원문 IP 저장 없음)" },
    "ar": {"pill": "☕ ادعمنا بقهوة · PayPal", "pillShort": "☕ دعم", "tag": "أدوات ويب مجانية · دون تسجيل", "tools": "🧰 الأدوات (101)", "games": "🎮 الألعاب (100)", "picks": "🛒 مختارات (100)", "nav": "الأقسام الرئيسية", "theme": "تبديل المظهر الفاتح / الداكن", "zoomOut": "تصغير", "zoomIn": "تكبير", "zoomReset": "إعادة التكبير إلى 100%", "zoomGroup": "التحكم بالتكبير", "tip": "يُقاس منذ {since} · زيارة واحدة لكل بصمة IP في الساعة (لا يُخزَّن العنوان)"}, en: { pill: "☕ Buy Me a Coffee · PayPal", pillShort: "☕ Tip", tag: "Free web tools · no signup", tools: "🧰 Tools (101)", games: "🎮 Games (100)", picks: "🛒 Picks (100)", nav: "Main sections", theme: "Toggle light / dark theme", zoomOut: "Zoom out", zoomIn: "Zoom in", zoomReset: "Reset zoom to 100%", zoomGroup: "Zoom controls", tip: "Measured since {since} · 1 visit per IP hash per hour (no raw IP stored)" },
    es: { pill: "☕ Apoya con un café · PayPal", pillShort: "☕ Apoyo", tag: "Herramientas web gratis · sin registro", tools: "🧰 Útiles (101)", games: "🎮 Juegos (100)", picks: "🛒 Elegidos (100)", nav: "Secciones principales", theme: "Cambiar tema claro / oscuro", zoomOut: "Reducir zoom", zoomIn: "Ampliar zoom", zoomReset: "Restablecer zoom al 100%", zoomGroup: "Control de zoom", tip: "Medido desde {since} · 1 visita por hash de IP por hora (sin guardar la IP original)" },
    ja: { pill: "☕ コーヒー代を応援 · PayPal", pillShort: "☕ 応援", tag: "無料ウェブツール · 登録不要", tools: "🧰 ツール (101)", games: "🎮 ゲーム (100)", picks: "🛒 おすすめ (100)", nav: "メインメニュー", theme: "ライト / ダークテーマの切り替え", zoomOut: "縮小", zoomIn: "拡大", zoomReset: "表示サイズを100%に戻す", zoomGroup: "表示サイズ調整", tip: "実測基準：{since} 開始 · 同じIPハッシュは1時間に1回のみ集計（元のIPは保存しません）" },
    zh: { pill: "☕ 赞助入口 · PayPal", pillShort: "☕ 赞助", tag: "免费网页工具 · 无需注册", tools: "🧰 工具 (101)", games: "🎮 游戏 (100)", picks: "🛒 精选 (100)", nav: "主要栏目", theme: "切换浅色 / 深色主题", zoomOut: "缩小", zoomIn: "放大", zoomReset: "重置缩放为 100%", zoomGroup: "缩放控制", tip: "实测基准：{since} 起 · 同一 IP 哈希每小时仅计 1 次（不保存原始 IP）" },
    hi: { pill: "☕ कॉफ़ी सपोर्ट · PayPal", pillShort: "☕ टिप", tag: "मुफ़्त वेब टूल्स · साइनअप नहीं", tools: "🧰 टूल्स (101)", games: "🎮 गेम्स (100)", picks: "🛒 चुने हुए (100)", nav: "मुख्य सेक्शन", theme: "लाइट / डार्क थीम बदलें", zoomOut: "ज़ूम आउट", zoomIn: "ज़ूम इन", zoomReset: "ज़ूम 100% पर रीसेट करें", zoomGroup: "ज़ूम नियंत्रण", tip: "मापन {since} से · एक ही IP हैश की गिनती प्रति घंटे 1 बार (मूल IP संग्रहीत नहीं)" }
  };
  function norm(l) {
    l = String(l || "").toLowerCase();
    if (l.indexOf("ko") === 0) return "ko";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("hi") === 0) return "hi";
    if (l.indexOf("es") === 0) return "es";
    if (l.indexOf("ar") === 0) return "ar";
    return "en";
  }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function applyHeaderLang() {
    var d = TEXT[norm(document.documentElement.getAttribute("lang"))] || TEXT.en;
    var small = false;
    try { small = !!(window.matchMedia && window.matchMedia("(max-width:390px)").matches); } catch (e) {}
    var pill = document.getElementById("fxCoffeeBtn");
    if (pill) { setText(pill, small && d.pillShort ? d.pillShort : d.pill); pill.setAttribute("aria-label", d.pill); }
    var foots = document.querySelectorAll("a.fx-pp-foot");
    for (var f = 0; f < foots.length; f++) setText(foots[f], d.pillShort + " · PayPal");
    var names = document.querySelectorAll("header .brand-name");
    var ko = norm(document.documentElement.getAttribute("lang")) === "ko";
    for (var b = 0; b < names.length; b++) {
      var want = ko ? "1004FIX (픽스)" : "1004FIX";
      if (names[b].textContent !== want) {
        names[b].textContent = "1004FIX";
        if (ko) {
          var sub = document.createElement("span");
          sub.className = "fx-brand-ko";
          sub.textContent = " (픽스)";
          names[b].appendChild(sub);
        }
      }
    }
    /* 모든 쪽 바닥글에 "무엇으로 만들었나" 링크 */
    var MADE = {"ko": "무엇으로 만들었나", "en": "What this site is made with", "ja": "このサイトの作り方", "zh": "本站用什么制作", "hi": "यह साइट किससे बनी है", "es": "Con qué está hecho", "ar": "بماذا صُنع هذا الموقع"};
    var foot = document.querySelector("footer .footer-nav, footer .footer-links") || document.querySelector("footer");
    if (foot) {
      var made = document.getElementById("fxMadeLink");
      if (!made) {
        made = document.createElement("a");
        made.id = "fxMadeLink";
        made.href = "/made";
        made.style.cssText = "display:inline-block;padding:4px 8px;font-size:13px;font-weight:700";
        foot.appendChild(made);
      }
      setText(made, "🛠 " + (MADE[norm(document.documentElement.getAttribute("lang"))] || MADE.en));
      var pol = document.getElementById("fxPolicyLink");
      if (!pol) {
        pol = document.createElement("a"); pol.id = "fxPolicyLink"; pol.href = "/policy"; pol.style.cssText = made.style.cssText; foot.appendChild(pol);
      }
      var POL = { ko: "이용약관·운영정책", en: "Terms & policy", es: "Términos y política", ja: "利用規約・運営ポリシー", zh: "使用条款与政策", hi: "शर्तें और नीति", ar: "الشروط والسياسة" };
      setText(pol, "📜 " + (POL[norm(document.documentElement.getAttribute("lang"))] || POL.en));
    }
    var tags = document.querySelectorAll("[data-fx-tag]");
    for (var i = 0; i < tags.length; i++) setText(tags[i], d.tag);
    var tabs = document.querySelectorAll("[data-fx-tab]");
    for (var j = 0; j < tabs.length; j++) {
      var k = tabs[j].getAttribute("data-fx-tab");
      if (d[k]) setText(tabs[j], d[k]);
    }
    var nav = document.querySelector(".fx-tabs");
    if (nav) nav.setAttribute("aria-label", d.nav);
    var tb = document.getElementById("themeBtn");
    if (tb) tb.setAttribute("aria-label", d.theme);
    if (visitReady) renderVisitorBadges(lastVisitCount);
  }
  applyHeaderLang();
  try {
    new MutationObserver(applyHeaderLang).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });
  } catch (e) {}

  /* ---- Persistent language choice (localStorage.fix_lang) ----
   * 1) A real click on any .lang-switch language button is remembered in
   *    localStorage.fix_lang, so every page opens in that language.
   * 2) On page load the saved language is applied through the page's own
   *    language button. If the page does not offer that language (for example
   *    /games has KO/EN/ES only and fix_lang is "ja"), English is applied as a
   *    fallback WITHOUT overwriting the saved value, so pages that do offer
   *    the saved language still open in it.
   */
  var LANG_KEY = "fix_lang";
  var LANG_CODES = { ko: 1, en: 1, ja: 1, zh: 1, hi: 1, es: 1, ar: 1 };
  /* 아랍어는 오른쪽→왼쪽 배치 */
  (function () {
    var h = document.documentElement;
    function dir() { var d = /^ar/.test(h.getAttribute("lang") || "") ? "rtl" : "ltr"; if (h.getAttribute("dir") !== d) h.setAttribute("dir", d); }
    var st = document.createElement("style");
    st.textContent = "html[dir=rtl] .fx-uv-badge::after{left:0!important;right:auto!important}html[dir=rtl] .fx-uv-badge::before{left:14px!important;right:auto!important}";
    document.head.appendChild(st);
    dir(); new MutationObserver(dir).observe(h, { attributes: true, attributeFilter: ["lang"] });
  })();
  var langQuiet = false;

  function readSavedLang() {
    if (window.FIX_PAGE_LANG) return window.FIX_PAGE_LANG;
    try {
      var v = String(localStorage.getItem(LANG_KEY) || "").toLowerCase().split("-")[0];
      if (v === "cn") {
        /* Legacy / alternate code for Chinese → normalize to the one canonical key. */
        v = "zh";
        try { localStorage.setItem(LANG_KEY, "zh"); } catch (e2) {}
      }
      return LANG_CODES[v] ? v : "";
    } catch (e) { return ""; }
  }
  function langButtonMap() {
    var list = document.querySelectorAll(".lang-switch button[data-lang]");
    var map = {};
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i].getAttribute("data-lang") || "").toLowerCase();
      if (c && !map[c]) map[c] = list[i];
    }
    return map;
  }
  function isLangActive(btn) {
    return btn.getAttribute("aria-pressed") === "true" || !!(btn.classList && btn.classList.contains("active"));
  }
  function clickLangQuietly(btn) {
    var before = null;
    try { before = localStorage.getItem(LANG_KEY); } catch (e) {}
    var proto = window.Storage && window.Storage.prototype;
    var orig = proto && proto.setItem;
    if (orig) {
      proto.setItem = function (k) {
        if (langQuiet && k === LANG_KEY && (this === window.localStorage || this === window.sessionStorage)) return;
        return orig.apply(this, arguments);
      };
    }
    langQuiet = true;
    try { btn.click(); } catch (e) {}
    langQuiet = false;
    if (orig) proto.setItem = orig;
    /* Safety net: if the page stored the fallback code another way, restore the saved value. */
    try {
      if (before !== null && localStorage.getItem(LANG_KEY) !== before) localStorage.setItem(LANG_KEY, before);
    } catch (e) {}
  }
  function applySavedLang() {
    var saved = readSavedLang();
    if (!saved) return;
    var map = langButtonMap();
    var hasSwitch = false;
    for (var k in map) { if (Object.prototype.hasOwnProperty.call(map, k)) { hasSwitch = true; break; } }
    if (!hasSwitch) {
      /* Select-based switchers (e.g. #langSel) read fix_lang themselves. Never
       * force <html lang> to a language the page does not offer: that made the
       * shared header/guide claim a language the page body was not showing. */
      var sel = document.getElementById("langSel") || document.querySelector("select.lang-select, .lang-switch select");
      if (sel) return;
      /* Static pages without a language switcher (about / privacy / contact): keep the header in step. */
      var attr = saved === "zh" ? "zh-CN" : saved;
      if (document.documentElement.getAttribute("lang") !== attr) document.documentElement.setAttribute("lang", attr);
      return;
    }
    /* Apply the saved language through the page's own button. When the page lacks
     * that language (fallback = en) it is applied WITHOUT touching fix_lang, so
     * pages that do offer it still open in the saved language. */
    var target = map[saved] ? saved : (map.en ? "en" : "");
    if (!target || isLangActive(map[target])) return;
    clickLangQuietly(map[target]);
  }
  function onLangClick(ev) {
    if (langQuiet) return;
    var el = ev.target;
    while (el && el !== document && !(el.getAttribute && el.getAttribute("data-lang"))) el = el.parentNode;
    if (!el || el === document) return;
    var sw = el;
    while (sw && sw !== document && !(sw.classList && sw.classList.contains("lang-switch"))) sw = sw.parentNode;
    if (!sw || sw === document) return;
    var code = String(el.getAttribute("data-lang") || "").toLowerCase();
    if (code === "cn") code = "zh";
    if (!LANG_CODES[code]) return;
    try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
  }
  document.addEventListener("click", onLangClick, true);
  applySavedLang();
  if (document.readyState === "complete") {
    setTimeout(applySavedLang, 60);
  } else {
    document.addEventListener("DOMContentLoaded", function () {
      applySavedLang();
      setTimeout(applySavedLang, 60);
    });
    window.addEventListener("load", applySavedLang);
  }

  var mode = document.documentElement.getAttribute("data-fx-theme");
  if (mode) {
    var tb = document.getElementById("themeBtn");
    if (tb) {
      tb.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        var nxt = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", nxt);
        try { localStorage.setItem("fix_theme", nxt); } catch (e) {}
      });
    }
  }

  /* ---- Real 1-hour-cooldown UV visitor badge (GET /api/visit) ----
   * Replaces the old hits.sh <img> badge. The server hashes the client IP
   * (SHA-256 + salt) and counts the same hash at most once per 3600 s; no
   * raw IP is stored. Bots/crawlers/CLI UAs are read-only (never counted).
   * Shows "VISITORS {N}" with a localized hover/tap tooltip that states
   * when the real measurement started (KST).
   */
  var DEFAULT_SINCE = "2026-12-29 16:00 KST";
  var visitReady = false;
  var lastVisitCount = null;
  var visitSince = DEFAULT_SINCE;
  var visitPromise = null;

  function injectVisitorStyle() {
    if (document.getElementById("fx-uv-style")) return;
    var css =
      ".fx-uv-badge{position:relative;display:inline-flex;align-items:stretch;height:20px;border-radius:4px;" +
      "font:700 10.5px/1 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;letter-spacing:.03em;" +
      "cursor:help;user-select:none;-webkit-user-select:none;vertical-align:middle}" +
      ".fx-uv-badge .fx-uv-l{display:inline-flex;align-items:center;background:#2563eb;color:#fff;padding:0 5px;border-radius:4px 0 0 4px}" +
      ".fx-uv-badge .fx-uv-n{display:inline-flex;align-items:center;justify-content:center;background:#f1f5f9;color:#1e3a8a;padding:0 6px;border-radius:0 4px 4px 0;min-width:20px;font-variant-numeric:tabular-nums}" +
      ":root[data-theme=\"dark\"] .fx-uv-badge .fx-uv-n{background:#1e293b;color:#93c5fd}" +
      "@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .fx-uv-badge .fx-uv-n{background:#1e293b;color:#93c5fd}}" +
      ".fx-uv-badge::after{content:attr(data-tip);position:absolute;top:calc(100% + 9px);right:0;left:auto;" +
      "width:max-content;max-width:min(280px,82vw);white-space:normal;background:#0f172a;color:#f8fafc;" +
      "font:500 11.5px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans KR',Arial,sans-serif;letter-spacing:0;" +
      "padding:8px 10px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.28);text-align:left;" +
      "opacity:0;visibility:hidden;transform:translateY(-3px);transition:opacity .15s ease,transform .15s ease;z-index:999;pointer-events:none}" +
      ".fx-uv-badge::before{content:\"\";position:absolute;top:calc(100% + 3px);right:14px;border:6px solid transparent;border-bottom-color:#0f172a;" +
      "opacity:0;visibility:hidden;transition:opacity .15s ease;z-index:999;pointer-events:none}" +
      ".fx-uv-badge:hover::after,.fx-uv-badge:focus::after,.fx-uv-badge:focus-visible::after,.fx-uv-badge:active::after" +
      "{opacity:1;visibility:visible;transform:translateY(0)}" +
      ".fx-uv-badge:hover::before,.fx-uv-badge:focus::before,.fx-uv-badge:focus-visible::before,.fx-uv-badge:active::before" +
      "{opacity:1;visibility:visible}" +
      ".fx-uv-badge:focus-visible{outline:2px solid #2563eb;outline-offset:2px}" +
      "header.fx-uh .fx-row1{flex-wrap:wrap;justify-content:flex-end}" +
      "header.fx-uh .fx-row1 .brand{order:9;flex:1 0 100%!important;margin:0!important;padding-bottom:4px}" +
      "header.fx-uh .brand-name{white-space:nowrap}" +
      ".res{grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))!important}" +
      ".res .box .v{word-break:keep-all!important;overflow-wrap:anywhere}" +
      "@media (max-width:375px){" +
      "header.fx-uh .header-in{padding:0 10px}" +
      "header.fx-uh .fx-row1{gap:4px}" +
      "header.fx-uh .brand{gap:5px}" +
      "header.fx-uh .brand-mark{width:26px;height:26px;flex:0 0 26px;font-size:15px;border-radius:7px}" +
      "header.fx-uh .brand-name{font-size:16px}" +
      "header.fx-uh .fx-pp-head{font-size:10px;padding:6px 7px}" +
      "header.fx-uh .lang-switch{gap:1px;padding:2px}" +
      "header.fx-uh .lang-switch button{padding:4px 2px;font-size:9.5px;min-width:0}" +
      "header.fx-uh .icon-btn{width:30px;height:30px;flex:0 0 30px}" +
      "header.fx-uh .icon-btn svg{width:16px;height:16px}" +
      "}";
    var st = document.createElement("style");
    st.id = "fx-uv-style";
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function visitorTipText() {
    var d = TEXT[norm(document.documentElement.getAttribute("lang"))] || TEXT.en;
    return String(d.tip || TEXT.en.tip).replace("{since}", visitSince);
  }

  /* 첫 화면의 큰 방문자 숫자판: 14자리, 바뀐 자리만 위로 굴러감 */
  var BIG_LEN = 14;
  /* 숫자판 밑 설명: 왜 올라가는지 (functions/api/visit.js 규칙과 같게) */
  var WHY = {"ko": "새로 방문할 때마다 1씩 올라가요. 처음 들어온 나도 1이에요. 같은 인터넷 연결은 1시간에 한 번만 세고, 검색 로봇은 세지 않아요. 화면을 열어 두면 새 방문자가 온 뒤 약 20초 안에 그 수만큼 올라요(10분 동안 손대지 않으면 쉬어요). {since}부터 셌어요.", "en": "It goes up by 1 for each new visit, including yours when you first arrive. The same internet connection counts once per hour; search bots are not counted. While the page is open, new visitors are added within about 20 seconds (paused after 10 idle minutes). Counting since {since}.", "es": "Sube 1 con cada visita nueva, incluida la tuya al entrar. La misma conexión cuenta una vez por hora; los robots no cuentan. Con la página abierta, las visitas nuevas se suman en unos 20 segundos (en pausa tras 10 minutos sin actividad). Contando desde {since}.", "ja": "新しい訪問のたびに1増えます。最初に来たあなたも1です。同じ回線は1時間に1回だけ数え、検索ロボットは数えません。画面を開いていると、新しい訪問は約20秒以内にその分増えます(10分操作がないと休みます)。{since}から計測。", "zh": "每有一次新访问就加1，您刚进来时也算1。同一网络连接每小时只计一次，搜索机器人不计。页面打开时，新访客会在约20秒内加上（10分钟无操作会暂停）。自{since}开始统计。", "hi": "हर नई विज़िट पर 1 बढ़ता है, आपके पहली बार आने पर भी। एक ही इंटरनेट कनेक्शन घंटे में एक बार गिना जाता है; सर्च बॉट नहीं गिने जाते। पेज खुला रहने पर नए विज़िटर लगभग 20 सेकंड में जुड़ जाते हैं (10 मिनट निष्क्रिय रहने पर रुकता है)। {since} से गिनती।", "ar": "يزيد بمقدار 1 مع كل زيارة جديدة، بما فيها زيارتك الأولى. يُحتسب الاتصال نفسه مرة واحدة في الساعة، ولا تُحتسب روبوتات البحث. تُضاف الزيارات الجديدة خلال نحو 20 ثانية ما دامت الصفحة مفتوحة (يتوقف بعد 10 دقائق دون نشاط). العدّ منذ {since}."};
  function visitWhy(box) {
    var p = document.getElementById("fxVisitWhy");
    if (!p) {
      p = document.createElement("p"); p.id = "fxVisitWhy";
      box.parentNode.insertBefore(p, box.nextSibling);
      new MutationObserver(function () { visitWhy(box); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
    var l = (document.documentElement.getAttribute("lang") || "en").slice(0, 2).toLowerCase();
    var text = (WHY[l] || WHY.en).replace("{since}", visitSince);
    p.dir = l === "ar" ? "rtl" : "ltr";
    if (p.textContent !== text) p.textContent = text;
  }
  function renderBigCounter(count) {
    var box = document.getElementById("fxBigVisit");
    if (!box) return;
    visitWhy(box);
    var row = box.querySelector(".fxbv-digits");
    var known = typeof count === "number";
    var text = String(known ? count : "");
    while (text.length < BIG_LEN) text = (known ? "0" : "-") + text;
    var prev = row.getAttribute("data-v") || "";
    if (prev === text) return;
    var roll = /^\d+$/.test(prev) && prev.length === text.length;
    row.setAttribute("data-v", text);
    box.setAttribute("aria-label", "VISITORS " + (known ? count : ""));
    box.title = visitorTipText();
    while (row.firstChild) row.removeChild(row.firstChild);
    for (var i = 0; i < text.length; i++) {
      var cell = document.createElement("span"), strip = document.createElement("span");
      cell.className = "fxbv-cell";
      var changed = roll && prev.charAt(i) !== text.charAt(i);
      var values = changed ? [prev.charAt(i), text.charAt(i)] : [text.charAt(i)];
      values.forEach(function (v) { var d = document.createElement("span"); d.textContent = v; strip.appendChild(d); });
      if (changed) { strip.className = "fxbv-roll"; cell.className += " fxbv-new"; }
      cell.appendChild(strip);
      row.appendChild(cell);
    }
  }

  function renderVisitorBadges(count) {
    renderBigCounter(count);
    var nodes = document.querySelectorAll(".fx-visitors, .visitor-badge");
    if (!nodes.length) return;
    var tip = visitorTipText();
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var imgs = el.querySelectorAll("img");
      for (var k = imgs.length - 1; k >= 0; k--) {
        var src = imgs[k].getAttribute("src") || "";
        if (src.indexOf("hits.sh") !== -1) el.removeChild(imgs[k]);
      }
      var b = el.querySelector(".fx-uv-badge");
      if (!b) {
        while (el.firstChild) el.removeChild(el.firstChild);
        b = document.createElement("span");
        b.className = "fx-uv-badge";
        b.setAttribute("tabindex", "0");
        b.setAttribute("role", "img");
        var l = document.createElement("span");
        l.className = "fx-uv-l";
        l.textContent = "VISITORS";
        var n = document.createElement("span");
        n.className = "fx-uv-n";
        n.textContent = "\u2014";
        b.appendChild(l);
        b.appendChild(n);
        el.appendChild(b);
      }
      var num = b.querySelector(".fx-uv-n");
      var label = count === null || count === undefined ? "\u2014" : String(count);
      if (num && num.textContent !== label) num.textContent = label;
      b.setAttribute("data-tip", tip);
      b.setAttribute("title", tip);
      b.setAttribute("aria-label", "VISITORS " + label + ". " + tip);
    }
  }

  /* 들어오자마자: 검색 단추(네이버·다음…) 양옆에서 폭죽이 솟아 숫자판 둘레에서 터짐. 1.2초 올라가 터지고 1.5초에 숫자가 +1, 그 뒤 청소 로봇이 치움. 소리 없음. 누르기는 그대로 되고, 움직임 줄이기 설정이면 안 함 */
  /* 돌려주는 약속은 출발 1.5초 뒤에 끝남: 숫자 +1 을 거기에 맞춤 */
  var BURST = 1500, RISE = 1.2;
  var stillNow = false;
  try { stillNow = localStorage.getItem("fx_motion") === "off"; } catch (e) {}
  if (stillNow) document.documentElement.classList.add("fx-still");
  function still() { return stillNow; }
  function firework() {
    return new Promise(function (burst) {
      function go() { setTimeout(function () {
        if (!still()) launch(); else park();
        setTimeout(burst, BURST);
      }, 60); }
      function start() {
        if (!document.hidden) { go(); return; }
        document.addEventListener("visibilitychange", function on() { if (!document.hidden) { document.removeEventListener("visibilitychange", on); go(); } });
      }
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    });
  }
  /* 위에서 본 금화 모양 로봇청소기(직접 그린 그림, 배경 투명). 양옆 솔(.br)이 돌며 청소 */
  function vacSvg(w, h, won) {
    if (!document.getElementById("fxVacCss")) {
      var css = document.createElement("style"); css.id = "fxVacCss";
      css.textContent = ".br{animation:fxBrush .35s linear infinite}@keyframes fxBrush{to{rotate:360deg}}#fxDock .br{animation-duration:1.2s}#fxDock .doze .br,html.fx-still .br{animation:none}";
      document.head.appendChild(css);
    }
    var brush = function (x) {
      var out = '<g transform="translate(' + x + ' -72)"><g class="br">';
      [0, 120, 240].forEach(function (a) { out += '<path transform="rotate(' + a + ')" d="M0 0Q10 -20 4 -42" fill="none" stroke="#6b4c00" stroke-width="5" stroke-linecap="round"/>'; });
      return out + '<circle r="10" fill="#e8b923" stroke="#6b4c00" stroke-width="2"/></g></g>';
    };
    return '<svg viewBox="-130 -130 260 260" width="' + w + '" height="' + h + '">' + brush(-78) + brush(78) +
      '<circle r="102" fill="#e8b923" stroke="#8a6300" stroke-width="5"/>' +
      [30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150].map(function (a) { return '<path transform="rotate(' + a + ')" d="M87 0H100" stroke="#8a6300" stroke-width="3" stroke-linecap="round"/>'; }).join("") + /* 동전 톱니 */
      '<path d="M-99 -12A100 100 0 0 1 99 -12" fill="none" stroke="#8a6300" stroke-width="13" stroke-linecap="round"/>' +
      '<circle r="82" fill="#f7d25a" stroke="#b98900" stroke-width="5"/>' +
      [5, 4, 3, 2, 1, 0].map(function (d) { /* 튀어나오는 금액 글자: 아래로 겹쳐 두께를 냄 */
        return '<text x="0" y="' + (-2 + d) + '" text-anchor="middle" direction="ltr" font-family="system-ui,sans-serif" font-weight="900" font-size="46" letter-spacing="-2" stroke="#6b4c00" stroke-width="' + (d ? 4 : 5) +
          '" stroke-linejoin="round" paint-order="stroke" fill="' + (d ? "#6b4c00" : "#fff4c2") + '">' + (won || 13) + "원</text>";
      }).join("") +
      '<g text-anchor="middle" direction="ltr" font-family="system-ui,sans-serif" font-weight="900" font-size="30" fill="#6b4c00"><text x="0" y="34">1004</text><text x="0" y="64">Fix</text></g></svg>';
  }
  /* 청소를 마친 로봇은 첫 화면 맨 밑 충전대에서 쉼(숨은 재미) */
  window.fxVacSvg = function (w, h, won) { return vacSvg(w, h, won); };
  /* 장난: 움직이는 로봇을 누르면 3번 흔들흔들 → 뿅! 순간이동해서 충전소로. 누르는 곳은 로봇 몸통만 */
  window.fxTap = function (bot, onTap) {
    var hit = document.createElement("span");
    hit.className = "fxhit";
    hit.style.cssText = "position:absolute;left:11%;top:11%;width:78%;height:78%;border-radius:50%;pointer-events:auto;cursor:pointer;touch-action:manipulation";
    hit.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation();
      var r = bot.getBoundingClientRect(), w = bot.offsetWidth, h = bot.offsetHeight;
      hit.remove();
      var twin = document.createElement("span");
      twin.className = "fxgag"; twin.setAttribute("aria-hidden", "true");
      twin.style.cssText = "position:fixed;z-index:1001;pointer-events:none;display:block;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 3px 5px rgba(0,0,0,.45));left:" + (r.left + r.width / 2 - w / 2) + "px;top:" + (r.top + r.height / 2 - h / 2) + "px;width:" + w + "px;height:" + h + "px";
      twin.innerHTML = bot.innerHTML;
      var svg = twin.querySelector("svg"); if (svg) { svg.style.width = "100%"; svg.style.height = "100%"; }
      document.body.appendChild(twin);
      bot.style.visibility = "hidden";
      if (onTap) onTap();
      var shake = [{ rotate: "0deg" }];
      for (var i = 0; i < 3; i++) shake.push({ rotate: "-22deg", translate: "-7px 0" }, { rotate: "22deg", translate: "7px 0" });
      shake.push({ rotate: "0deg", translate: "0 0" });
      twin.animate(shake, { duration: 900, easing: "ease-in-out" }).onfinish = function () {
        twin.animate([{ scale: "1", opacity: 1 }, { scale: ".1 1.8", opacity: 0 }], { duration: 180, fill: "forwards" }).onfinish = function () {
          park();
          /* 충전소가 화면에 보이면 그 자리로, 아니면 화면 맨 밑에 나타났다가 쏙 내려감 */
          var bay = document.querySelector("#fxDock b"), d = bay && bay.getBoundingClientRect(), seen = d && d.top < window.innerHeight && d.bottom > 0;
          var x = seen ? d.left + d.width / 2 : document.documentElement.clientWidth / 2, y = seen ? d.top + d.height / 2 : window.innerHeight - h / 4;
          var k = seen ? d.width / w : 0.5;
          twin.style.left = (x - w / 2) + "px"; twin.style.top = (y - h / 2) + "px";
          twin.animate([{ scale: ".1 1.8", opacity: 0, translate: "0 0" }, { scale: String(k * 1.25), opacity: 1, offset: 0.3 }, { scale: String(k), opacity: 1, offset: 0.65, translate: "0 0" }, { scale: String(k), opacity: 0, translate: "0 " + (seen ? 0 : h / 2) + "px" }],
            { duration: 900, fill: "forwards" }).onfinish = function () { twin.remove(); };
        };
      };
    });
    bot.appendChild(hit);
    return hit;
  };
  /* 3등 자리의 「기차 로봇」: 굴뚝 연기를 뿜고 솔에서 불꽃이 튐 */
  window.fxTrainKit = function (bot, w, h, drift) {
    if (!document.getElementById("fxTrainCss")) {
      var css = document.createElement("style"); css.id = "fxTrainCss";
      css.textContent = ".fxtk{position:absolute;display:block;pointer-events:none;border-radius:50%;opacity:0}" +
        ".fxtk.puff{background:#cbd5e1;box-shadow:0 0 0 1px #94a3b8;animation:fxtkPuff .75s ease-out infinite}.fxtk.hot{height:3px;border-radius:2px;background:#f59e0b;animation:fxtkHot .5s ease-out infinite}" +
        "@keyframes fxtkPuff{0%{opacity:.95;transform:translate(0,0) scale(.35)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1.3)}}" +
        "@keyframes fxtkHot{0%{opacity:1;transform:translate(0,0) rotate(var(--a))}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--a))}}";
      document.head.appendChild(css);
    }
    var chimney = document.createElement("span");
    chimney.style.cssText = "position:absolute;display:block;left:" + (w * 0.74) + "px;top:" + (h * 0.04) + "px;width:" + (w * 0.09) + "px;height:" + (h * 0.42) + "px;background:#334155;border-top:" + Math.max(2, h * 0.08) + "px solid #f59e0b;border-radius:2px";
    bot.appendChild(chimney);
    function bit(cls, css) { var i = document.createElement("span"); i.className = "fxtk " + cls; i.style.cssText = css; bot.appendChild(i); }
    for (var k = 0; k < 5; k++) {
      var d = w * (0.16 + 0.03 * (k % 3));
      bit("puff", "left:" + (w * 0.79 - d / 2) + "px;top:" + (-d / 2) + "px;width:" + d + "px;height:" + d + "px;animation-delay:" + (k * 0.15) + "s;--x:" + Math.round(drift * w * (0.25 + Math.random() * 0.4)) + "px;--y:" + Math.round(-h * (1 + Math.random())) + "px");
    }
    for (var s = 0; s < 8; s++) {
      var side = s % 2 ? 1 : -1, x = side * w * (0.18 + Math.random() * 0.25), y = -h * (0.1 + Math.random() * 0.7);
      bit("hot", "left:" + (side < 0 ? w * 0.08 : w * 0.82) + "px;top:" + (h * 0.82) + "px;width:" + Math.max(6, w * 0.07) + "px;animation-delay:" + (s * 0.07) + "s;--x:" + Math.round(x) + "px;--y:" + Math.round(y) + "px;--a:" + Math.round(Math.atan2(y, x) * 180 / Math.PI) + "deg");
    }
  };
  /* 움직임 끄기/켜기: 기기 설정과 상관없이 보여 주고, 원하는 사람만 끔(이 브라우저에 기억) */
  var MOVE = { ko: ["🎆 움직임 끄기", "🎆 움직임 켜기"], en: ["🎆 Animations off", "🎆 Animations on"], es: ["🎆 Quitar animación", "🎆 Activar animación"], ja: ["🎆 動きを止める", "🎆 動きを出す"], zh: ["🎆 关闭动画", "🎆 开启动画"], hi: ["🎆 एनिमेशन बंद", "🎆 एनिमेशन चालू"], ar: ["🎆 إيقاف الحركة", "🎆 تشغيل الحركة"] };
  function moveButton() {
    var portal = document.getElementById("fxPortal");
    if (!portal || document.getElementById("fxMove")) return;
    var line = document.createElement("div"), b = document.createElement("button");
    line.style.cssText = "display:flex;justify-content:flex-end;margin:0 0 4px";
    b.type = "button"; b.id = "fxMove";
    b.style.cssText = "padding:6px 11px;border-radius:999px;border:1.5px solid #f59e0b;background:#0f172a;color:#fde047;font:800 12px/1.2 system-ui,sans-serif;cursor:pointer";
    function name() { var l = (document.documentElement.getAttribute("lang") || "en").slice(0, 2).toLowerCase(); b.textContent = (MOVE[l] || MOVE.en)[still() ? 1 : 0]; }
    name(); new MutationObserver(name).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    b.addEventListener("click", function () {
      var off = !still();
      try { localStorage.setItem("fx_motion", off ? "off" : "on"); } catch (e) {}
      stillNow = off; document.documentElement.classList.toggle("fx-still", off); name();
      if (off) { Array.prototype.forEach.call(document.querySelectorAll(".fxfw, .fxfl"), function (n) { n.remove(); }); park(); }
      else if (!document.querySelector(".fxfw, .fxfl")) launch(true);
    });
    line.appendChild(b); portal.insertBefore(line, portal.firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", moveButton); else moveButton();
  var CHARGE = { ko: "🔋 충전 중… 청소 끝!", en: "🔋 Charging… all clean!", es: "🔋 Cargando… ¡todo limpio!", ja: "🔋 充電中… お掃除完了！", zh: "🔋 充电中… 打扫完毕！", hi: "🔋 चार्ज हो रहा है… सफ़ाई पूरी!", ar: "🔋 قيد الشحن… تم التنظيف!" };
  function park() {
    if (!document.getElementById("fxBigVisit") || document.getElementById("fxDock")) return;
    var d = document.createElement("div"), t = document.createElement("p");
    d.id = "fxDock";
    d.style.cssText = "text-align:center;padding:14px 0 18px";
    /* 충전 자리 7개: 지우러 나간 만큼 비어 있음 */
    var bays = document.createElement("div");
    bays.setAttribute("aria-hidden", "true");
    bays.style.cssText = "display:flex;justify-content:center;gap:4px;max-width:420px;margin:0 auto;padding:0 8px";
    var WON = [17, 19, 23, 13, 11, 7, 4]; /* 충전대 7대: 앞의 3대가 조는 로봇 */
    for (var k = 0; k < 7; k++) bays.innerHTML += '<span style="flex:1;min-width:0;border-bottom:5px solid #475569;border-radius:3px;padding-bottom:3px"><b style="display:block">' + vacSvg(56, 56, WON[k]).replace("<svg", '<svg style="max-width:100%"') + "</b></span>";
    function away() {
      var n = Math.min(7, window.fxOut || 0);
      Array.prototype.forEach.call(bays.querySelectorAll("b"), function (x, i) { x.style.visibility = i >= 7 - n ? "hidden" : "visible"; });
    }
    away(); window.addEventListener("fx-robots", away);
    /* 충전 중인 모습: 살짝 들썩이고, 솔이 천천히 돌고, 충전 칸이 차오름 */
    var move = document.createElement("style");
    move.textContent = "#fxDock b{animation:fxDockBob 1.6s ease-in-out infinite}" +
      "#fxDock .bat{display:block;height:6px;margin:3px auto 0;width:80%;border-radius:3px;background:#cbd5e1;overflow:hidden}#fxDock .bat::after{content:'';display:block;height:100%;background:#22c55e;animation:fxDockFill 2.4s ease-in-out infinite}" +
      "@keyframes fxDockBob{50%{transform:translateY(-4px)}}@keyframes fxflSpin2{to{transform:rotate(360deg)}}@keyframes fxDockFill{from{width:8%}to{width:100%}}" +
      "html.fx-still #fxDock b{animation:none}html.fx-still #fxDock .bat::after{animation:none;width:100%}";
    d.appendChild(move);
    Array.prototype.forEach.call(bays.children, function (x, i) {
      var cell = document.createElement("span"); cell.className = "bat"; x.appendChild(cell);
      x.firstChild.style.animationDelay = (i * 0.2) + "s";
    });
    d.appendChild(bays);
    t.style.cssText = "margin:4px 0 0;font-size:13px;font-weight:800";
    function put() {
      var l = (document.documentElement.getAttribute("lang") || "en").slice(0, 2).toLowerCase();
      t.textContent = CHARGE[l] || CHARGE.en;
    }
    put();
    new MutationObserver(put).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    d.appendChild(t); document.body.appendChild(d);
    doze(bays);
  }
  /* 남는 로봇: 앞의 3대는 충전 자리에서 졸다가, 가끔 한 대가 몰래 잠깐 산책하고 돌아옴 */
  function doze(bays) {
    var css = document.createElement("style");
    css.textContent = "#fxDock .zz{position:relative;display:block;height:0;pointer-events:none}#fxDock .zz::after{content:'z z';position:absolute;right:0;top:-58px;font-size:11px;font-weight:800;color:#64748b;animation:fxZz 3s ease-in-out infinite}" +
      "#fxDock .doze b{animation-duration:3.2s}#fxDock .walk .zz{visibility:hidden}" +
      "@keyframes fxZz{0%{opacity:0;transform:translateY(4px)}40%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}html.fx-still #fxDock .zz::after{animation:none}";
    bays.parentNode.appendChild(css);
    var naps = Array.prototype.slice.call(bays.children, 0, 3);
    naps.forEach(function (x, i) {
      x.className = "doze";
      var z = document.createElement("i"); z.className = "zz"; z.style.animationDelay = i + "s"; x.insertBefore(z, x.firstChild.nextSibling);
    });
    function walk() {
      setTimeout(walk, 7000 + Math.random() * 8000);
      var x = naps[Math.floor(Math.random() * naps.length)], bot = x.querySelector("b");
      if (document.hidden || still() || !bot.animate || x.classList.contains("walk") || bot.style.visibility === "hidden") return;
      var r = bot.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
      var dx = Math.min(120, document.documentElement.clientWidth - r.right - 8); if (dx < 30) return;
      x.classList.add("walk");
      var hit = window.fxTap(bot, function () {
        setTimeout(function () { stroll.cancel(); bot.style.visibility = ""; x.classList.remove("walk"); }, 2000);
      });
      var stroll = bot.animate([
        { transform: "translate(0,0)" }, { transform: "translate(0,-14px)", offset: 0.12 },
        { transform: "translate(" + dx + "px,-14px) rotate(6deg)", offset: 0.45 },
        { transform: "translate(" + dx + "px,-14px) rotate(-6deg)", offset: 0.6 },
        { transform: "translate(0,-14px)", offset: 0.9 }, { transform: "translate(0,0)" }
      ], { duration: 4200, easing: "ease-in-out" });
      stroll.onfinish = function () { hit.remove(); x.classList.remove("walk"); };
    }
    setTimeout(walk, 3000);
  }
  /* 바닥 로봇 청소기(직접 그린 것): 화면 너비의 1/5, 화면 아래를 왔다 갔다 하며 색종이를 치우고 나감. 방문마다 한 번, 누르기는 그대로 통과 */
  function robot(st, colors) {
    var wide = document.documentElement.clientWidth, tall = window.innerHeight;
    var digit = document.querySelector(".fxu-n i");
    var size = Math.min(Math.round(4 * ((digit && digit.offsetHeight) || 36)), Math.round(wide * 0.6));
    var START = 2.2, TIME = 3.5; /* 찌꺼기가 화면에 붙은 것이 보인 뒤에 나와 화면을 한 번 가로지르며 한 방에 치움 */
    st.textContent += ".fxfl{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:900}.fxfl i{position:absolute;width:4px;height:3px;opacity:0;animation:fxflFall .25s ease-out forwards}" +
      ".fxfl .vac{position:absolute;left:0;top:0;opacity:0;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 3px 5px rgba(0,0,0,.45))}.fxfl .vac svg{display:block}" +
      "@keyframes fxflFall{from{opacity:0;translate:0 -4px}to{opacity:1;translate:0 0}}" + /* 터진 뒤 1mm 내려와 화면에 붙음 */
      "@keyframes fxflSpin{to{transform:rotate(360deg)}}";
    var lane = document.createElement("div");
    lane.className = "fxfl"; lane.setAttribute("aria-hidden", "true");
    /* 7자 길: 위를 왼→오, 이어서 비스듬히 아래로. 찌꺼기는 그 길 둘레에 붙어서 로봇이 닿을 때만 사라짐 */
    var P = [[wide * 0.18, tall * 0.24], [wide * 0.82, tall * 0.24], [wide * 0.4, tall * 0.84]];
    var L1 = P[1][0] - P[0][0], L2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), L = L1 + L2;
    function on(d) {
      if (d <= L1) return [P[0][0] + d, P[0][1]];
      var t = (d - L1) / L2;
      return [P[1][0] + (P[2][0] - P[1][0]) * t, P[1][1] + (P[2][1] - P[1][1]) * t];
    }
    /* 찌꺼기는 화면 곳곳에 붙고, 절대 움직이지 않음. 로봇이 위를 지나갈 때만 그 자리에서 사라짐 */
    var bits = [], c;
    for (c = 0; c < 48; c++) {
      var x = 6 + Math.random() * (wide - 16), y = tall * 0.15 + Math.random() * tall * 0.75, bit = document.createElement("i");
      bit.style.cssText = "left:" + Math.round(x) + "px;top:" + Math.round(y) + "px;background:" + colors[c % colors.length] + ";rotate:" + Math.round(Math.random() * 180) + "deg;animation-delay:" + (1.2 + Math.random() * 0.2).toFixed(2) + "s";
      lane.appendChild(bit); bits.push({ el: bit, x: x + 2, y: y + 2 });
    }
    var NS = "http://www.w3.org/2000/svg", trail = document.createElementNS(NS, "svg"), line = document.createElementNS(NS, "polyline");
    trail.setAttribute("style", "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible");
    line.setAttribute("points", P.map(function (q) { return Math.round(q[0]) + "," + Math.round(q[1]); }).join(" "));
    line.setAttribute("style", "fill:none;stroke:#fbbf24;stroke-opacity:.4;stroke-width:" + Math.round(size * 0.7) + ";stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:" + Math.ceil(L) + " " + Math.ceil(L + size) + ";stroke-dashoffset:" + Math.ceil(L + size * 0.5));
    trail.appendChild(line); lane.appendChild(trail);
    function walkOf(pts) { /* 꺾은선 길: 거리 → 위치 */
      var seg = [], len = 0, i;
      for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
      return { pts: pts, seg: seg, len: len, at: function (d) {
        var i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
        var t = seg[i] ? Math.min(1, d / seg[i]) : 0;
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
      } };
    }
    function columns(left, right, w, fromRight) { /* 반쪽 화면을 위아래로 빈틈없이 훑는 길 */
      var n = Math.max(1, Math.ceil((right - left) / (w * 0.85))), pts = [], i;
      for (i = 0; i < n; i++) {
        var cx = left + (right - left) * ((fromRight ? n - 1 - i : i) + 0.5) / n, up = (i % 2 === 0) === fromRight;
        pts.push([cx, up ? tall * 0.9 : tall * 0.15], [cx, up ? tall * 0.15 : tall * 0.9]);
      }
      return pts;
    }
    /* 환영 청소 로봇 셋: 정상(7자), 연기·불꽃, 한쪽 솔만 도는 비틀 로봇 */
    var side = wide < 600 ? Math.round(size * 0.75) : size;
    var bots = [
      { kind: 1, size: size, path: walkOf(P) },
      { kind: 3, size: side, path: walkOf(columns(wide / 2, wide, side, true)) },
      { kind: 2, size: side, path: walkOf(columns(0, wide / 2, side, false)) }
    ];
    bots.forEach(function (o) {
      var v = document.createElement("span");
      v.className = "vac"; v.innerHTML = vacSvg(o.size, o.size, o.kind === 1 ? 13 : o.kind === 2 ? 7 : 11);
      if (o.kind === 2) { var arm = v.querySelector(".br"); if (arm) arm.parentNode.remove(); }
      if (o.kind === 3 && window.fxTrainKit) window.fxTrainKit(v, o.size, o.size, 1);
      o.el = v; lane.appendChild(v);
    });
    document.body.appendChild(lane);
    var pen;
    if (bots[0].el.animate) {
      var exits = [0, 1, 2, 3].sort(function () { return Math.random() - 0.5; });
      bots.forEach(function (o) {
        var frames = [], d = 0, i, tilt = o.kind === 2 ? 22 : 8;
        for (i = 0; i <= 24; i++) {
          var q = o.path.at(o.path.len * i / 24);
          frames.push({ opacity: 1, offset: i / 24, transform: "translate(" + Math.round(q[0] - o.size / 2) + "px," + Math.round(q[1] - o.size / 2) + "px) rotate(" + (i % 2 ? tilt : -tilt) + "deg)" });
        }
        /* 꺾이는 곳을 정확히 지나도록 꼭짓점도 넣음 */
        o.path.pts.slice(1, -1).forEach(function (p, k) { d += o.path.seg[k]; frames.push({ opacity: 1, offset: d / o.path.len, transform: "translate(" + Math.round(p[0] - o.size / 2) + "px," + Math.round(p[1] - o.size / 2) + "px) rotate(0deg)" }); });
        frames.sort(function (a, b) { return a.offset - b.offset; });
        o.el.animate(frames, { duration: TIME * 1000, delay: START * 1000, fill: "forwards" });
        /* 다 치우면 서로 다른 쪽(왼·오른·위·아래) 화면 밖으로 달려 나감 */
        var end = o.path.at(o.path.len), way = exits.pop();
        var out = way === 0 ? [-o.size * 1.5, end[1]] : way === 1 ? [wide + o.size * 1.5, end[1]] : way === 2 ? [end[0], -o.size * 1.5] : [end[0], tall + o.size * 1.5];
        o.el.animate([end, out].map(function (p) { return { opacity: 1, transform: "translate(" + Math.round(p[0] - o.size / 2) + "px," + Math.round(p[1] - o.size / 2) + "px)" }; }),
          { duration: 900, delay: (START + TIME) * 1000 + 100, fill: "forwards", easing: "ease-in" });
      });
      pen = line.animate([{ strokeDashoffset: Math.ceil(L) }, { strokeDashoffset: 0 }], { duration: TIME * 1000, delay: START * 1000, fill: "forwards" });
      /* 어느 로봇이든 몸통이 처음 닿는 순간, 그 자리에서 사라짐(움직이지 않음) */
      bits.forEach(function (q) {
        var when = 1;
        bots.forEach(function (o) {
          for (var d = 0; d <= o.path.len; d += 6) {
            var r = o.path.at(d);
            if (Math.hypot(q.x - r[0], q.y - r[1]) <= o.size * 0.45) { when = Math.min(when, d / o.path.len); break; }
          }
        });
        q.suck = q.el.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".2" }],
          { duration: 180, delay: (START + TIME * when) * 1000, fill: "forwards" });
      });
      /* 다 쓴 7자 자국은 잠깐 보인 뒤 사라짐 */
      setTimeout(function () {
        if (!lane.parentNode) return;
        [trail].forEach(function (n) { n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" }); });
      }, (START + TIME) * 1000 + 600);
    }
    var bye = setTimeout(function () {
      lane.remove(); park();
    }, (START + TIME) * 1000 + 1600);
    if (bots[0].el.animate) setTimeout(function () {
      if (!lane.parentNode) return;
      bots.forEach(function (o) { window.fxTap(o.el, function () {
        /* 로봇이 잡히면 남은 찌꺼기는 스르륵 사라짐 */
        clearTimeout(bye); if (pen) pen.pause(); trail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "forwards" });
        bits.forEach(function (q) {
          if (q.suck.playState !== "finished") q.suck.cancel();
          else return;
          q.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, fill: "forwards", easing: "ease-in" });
        });
        setTimeout(function () { lane.remove(); park(); }, 1500);
      }); });
    }, START * 1000);
  }
  function launch(again) {
    var box = document.getElementById("fxBigVisit"), input = document.getElementById("fxPortalInput"), from = input && input.parentNode;
    if (!box || !from || !from.getBoundingClientRect().width) return;
    var st = document.createElement("style");
    st.textContent = ".fxfw{position:absolute;left:0;top:0;width:100%;overflow:hidden;pointer-events:none;z-index:1000}.fxfw i{position:absolute;opacity:0;border-radius:50%}" +
      ".fxfw .up{width:8px;height:22px;border-radius:4px;box-shadow:0 0 8px 2px rgba(253,224,71,.8);animation:fxfwUp 1.2s cubic-bezier(.25,.6,.45,1) forwards}.fxfw .pop{width:var(--d);height:var(--d);box-shadow:0 0 6px 2px currentColor;animation:fxfwPop 1.4s cubic-bezier(.15,.7,.4,1) forwards}" +
      ".fxfw .gun svg,.fxcrew .gun svg{display:block}.fxfw .gun{position:absolute;display:block}" +
      ".fxfw .spark{width:7px;height:7px;background:#fde047;box-shadow:0 0 7px 3px #f97316;animation:fxfwSpark .26s steps(2) infinite alternate,fxfwGone .1s .2s forwards;opacity:1}" +
      "@keyframes fxfwSpark{from{transform:scale(.6)}to{transform:scale(1.3)}}@keyframes fxfwKick{40%{transform:translate(0,5px)}}" +
      "@keyframes fxfwGone{to{opacity:0;transform:scale(.3)}}" +
      "@keyframes fxfwUp{0%{opacity:1;transform:translate(0,0)}85%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y))}}" +
      "@keyframes fxfwPop{0%{opacity:1;transform:translate(0,0) scale(.6)}70%{opacity:1}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 22px)) scale(1)}}";
    var sky = document.createElement("div"), colors = ["#f59e0b", "#ef4444", "#3b82f6", "#22c55e", "#ec4899", "#f97316"];
    sky.className = "fxfw"; sky.setAttribute("aria-hidden", "true");
    var ox = window.pageXOffset, oy = window.pageYOffset, b = box.getBoundingClientRect(), f = from.getBoundingClientRect();
    /* 환영 대포 둘: 검색창의 🔍 위와 「검색」 단추 위에서 「게임」 쪽으로 비스듬히 */
    var tab = document.querySelector('#fxHeader a[href*="games"]'), g = tab && tab.getBoundingClientRect();
    var aim = g && g.width && g.bottom > 0 ? { x: g.left + g.width / 2, y: g.top + g.height / 2 } : { x: b.left + b.width / 2, y: Math.max(20, b.top - 30) };
    var ends = [f.left + 24, f.right - 34], gy = f.top - 2;
    var big = Math.max(1, Math.min(2, window.innerWidth / 640)); /* 큰 화면일수록 크게 터짐 */
    function dot(cls, x, y, dx, dy, color, delay) {
      var d = document.createElement("i");
      d.className = cls;
      d.style.cssText = "left:" + Math.round(x + ox) + "px;top:" + Math.round(y + oy) + "px;background:" + color + ";animation-delay:" + delay.toFixed(2) + "s;--x:" + Math.round(dx) + "px;--y:" + Math.round(dy) + "px";
      sky.appendChild(d);
      return d;
    }
    /* 대포와 인형은 터진 뒤에도 검색창 옆에 남음(누르기는 그대로 통과). 화면 크기·말이 바뀌면 검색창을 따라감 */
    var old = document.getElementById("fxCrew");
    if (old) old.fxStop();
    var crew = document.createElement("div"), stay = [];
    crew.id = "fxCrew"; crew.className = "fxcrew"; crew.setAttribute("aria-hidden", "true");
    crew.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:5";
    function prop(cls, x, y, html, z) {
      var d = document.createElement("i");
      d.className = cls;
      d.style.cssText = "position:absolute;display:block;font-style:normal;line-height:0" + (z ? ";z-index:1" : "");
      d.innerHTML = html;
      crew.appendChild(d);
      /* 검색창 왼쪽 끝(또는 오른쪽 끝)에서 떨어진 거리로 기억 */
      var right = x > f.left + f.width / 2;
      stay.push({ el: d, right: right, dx: x - (right ? f.right : f.left), dy: y - f.top });
    }
    function place() {
      var r = from.getBoundingClientRect();
      crew.style.display = r.width ? "" : "none";
      if (!r.width) return;
      var x0 = window.pageXOffset, y0 = window.pageYOffset, max = document.documentElement.clientWidth;
      stay.forEach(function (p) {
        var x = Math.max(0, Math.min(max - p.el.offsetWidth, (p.right ? r.right : r.left) + p.dx));
        p.el.style.left = Math.round(x + x0) + "px"; p.el.style.top = Math.round(r.top + p.dy + y0) + "px";
      });
    }
    function room() {
      var chips = Array.prototype.filter.call(document.querySelectorAll("a, button"), function (e) { return e.id !== "fxMove" && e.offsetParent; });
      var hit = Array.prototype.some.call(crew.querySelectorAll(".gun svg"), function (g) {
        var a = g.getBoundingClientRect();
        return chips.some(function (e) { var b = e.getBoundingClientRect(); return b.bottom <= from.getBoundingClientRect().top + 2 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3; });
      });
      if (hit) { from.style.marginTop = "38px"; place(); }
    }
    var watch = window.ResizeObserver ? new ResizeObserver(place) : null, words = new MutationObserver(function () { setTimeout(place, 200); });
    if (watch) watch.observe(document.body);
    words.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "style"] });
    window.addEventListener("resize", place);
    crew.fxStop = function () { if (watch) watch.disconnect(); words.disconnect(); window.removeEventListener("resize", place); crew.remove(); };
    ends.forEach(function (x, side) {
      var deg = Math.atan2(aim.x - x, gy - 14 - aim.y) * 180 / Math.PI;
      var rad = deg * Math.PI / 180, mx = x + Math.sin(rad) * 24, my = gy - 14 - Math.cos(rad) * 24; /* 포구 */
      prop("gun", x - 22, gy - 36, '<svg width="44" height="44" viewBox="-22 -22 44 44" style="overflow:visible"><g transform="rotate(' + deg.toFixed(1) + ')"><rect x="-8" y="-24" width="16" height="30" rx="5" fill="#334155" stroke="#0f172a" stroke-width="1.5"/><rect x="-10" y="-26" width="20" height="6" rx="3" fill="#f59e0b" stroke="#92400e"/><rect x="-8" y="-8" width="16" height="4" fill="#ef4444"/></g><circle cy="9" r="11" fill="#b45309" stroke="#78350f" stroke-width="2"/><circle cy="9" r="3" fill="#fde047"/></svg>', 1);
      /* 인형: 대포 바깥쪽에서 이미 불을 붙인 채 서 있음 */
      var dx = side ? Math.min(window.innerWidth - 30, x + 17) : Math.max(2, x - 45);
      prop("doll", dx, gy - 36, '<svg width="28" height="36" viewBox="0 0 28 36" style="display:block' + (side ? ";transform:scaleX(-1)" : "") + '"><path d="M7 36l2-8h8l2 8" fill="#1e3a8a"/><path d="M6 29q0-13 7-13t7 13z" fill="#ec4899"/><circle cx="13" cy="10" r="8" fill="#fcd9b6"/><path d="M5 8q2-9 8-7t8 7q-8-3-16 0z" fill="#92400e"/><circle cx="10" cy="11" r="1.3" fill="#111"/><circle cx="16" cy="11" r="1.3" fill="#111"/><path d="M10 14q3 2.5 6 0" stroke="#be123c" fill="none" stroke-width="1.3"/><path d="M17 21l10-3" stroke="#fcd9b6" stroke-width="3.5" stroke-linecap="round"/></svg>');
      dot("spark", x + (side ? 9 : -13), gy - 24, 0, 0, "#fde047", 0).style.animationDelay = "0s";
      for (var n = 0; n < 3; n++) {
        /* 터지는 자리는 매번 조금씩 다르게, 「게임」 단추 둘레 */
        var tx = aim.x + (side ? 1 : -1) * (8 + Math.random() * 90) * big, ty = aim.y + (n * 34 - 6 + Math.random() * 30) * big;
        var delay = 0.15 + n * 0.14 + Math.random() * 0.06, color = colors[(n * 2 + side + Math.floor(Math.random() * 6)) % 6];
        var ball = dot("up", mx - 2, my - 8, tx - mx, ty - my, color, delay);
        ball.style.animationDuration = (RISE - delay).toFixed(2) + "s"; /* 모두 같은 순간에 도착 */
        ball.style.rotate = "0deg";
        for (var k = 0; k < 24; k++) {
          var a = k * Math.PI / 12 + Math.random() * 0.2, r = (36 + (k % 3) * 22) * big, c = k % 2 ? color : colors[k % 6];
          var bit = dot("pop", tx, ty, Math.cos(a) * r, Math.sin(a) * r, c, RISE);
          bit.style.color = c; bit.style.setProperty("--d", Math.round(7 * big) + "px");
        }
      }
    });
    robot(st, colors); /* 새로고침해도 매번 보여 줌(방문 수는 서버가 1시간에 한 번만 셈) */
    sky.style.height = Math.round(f.bottom + oy + 80) + "px";
    document.head.appendChild(st); document.body.appendChild(sky);
    document.body.appendChild(crew); place(); room(); setTimeout(function () { place(); room(); }, 1500);
    Array.prototype.forEach.call(crew.querySelectorAll(".gun svg"), function (g) {
      if (g.animate) g.animate([{ translate: "0 0" }, { translate: "0 5px", offset: 0.4 }, { translate: "0 0" }], { duration: 250, delay: 150 });
    });
    setTimeout(function () { sky.remove(); st.remove(); }, 7200);
  }
  var HELLO = { ko: "🎉 어서 오세요! {n}번째 방문", en: "🎉 Welcome! You are visit #{n}", es: "🎉 ¡Bienvenido! Visita n.º {n}", ja: "🎉 ようこそ！{n}番目の訪問です", zh: "🎉 欢迎！您是第{n}次访问", hi: "🎉 स्वागत है! विज़िट #{n}", ar: "🎉 أهلًا! أنت الزيارة رقم {n}" };
  function hello(n) {
    var box = document.getElementById("fxBigVisit");
    if (!box) return;
    var line = box.querySelector(".fxbv-hi");
    if (!line) return;
    function put() {
      var l = (document.documentElement.getAttribute("lang") || "en").slice(0, 2).toLowerCase();
      line.textContent = (HELLO[l] || HELLO.en).replace("{n}", n); line.dir = l === "ar" ? "rtl" : "ltr";
    }
    put();
    new MutationObserver(put).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  function loadVisitorCount() {
    if (visitPromise || typeof fetch !== "function") return;
    var burst = firework();
    visitPromise = fetch("/api/visit", { method: "GET", cache: "no-store", credentials: "omit", headers: { Accept: "application/json" } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.count !== "number") return null;
        if (d.since) visitSince = String(d.since);
        /* 이번 방문이 실제로 세어졌을 때만: 직전 숫자를 보여 주고 잠시 뒤 +1 */
        var up = d.counted === true && d.count > 0;
        lastVisitCount = up ? d.count - 1 : d.count;
        renderVisitorBadges(lastVisitCount);
        if (up) burst.then(function () {
          lastVisitCount = Math.max(d.count, lastVisitCount);
          renderVisitorBadges(lastVisitCount);
          hello(d.count);
        });
        return d;
      })
      .catch(function () { return null; });
  }

  /* ---- 열어 둔 화면의 숫자 실시간 반영: 보이는 동안 20초마다 읽기만 함(세지 않음). 10분 동안 손대지 않으면 쉼 ---- */
  (function () {
    if (window.FX_TOOL || typeof fetch !== "function") return; /* 첫 화면 안에 끼운 도구 화면에서는 안 함 */
    var EVERY = 20000, IDLE = 600000, lastAct = Date.now(), lastRead = Date.now(), busy = false;
    function read() {
      if (busy || document.visibilityState !== "visible" || Date.now() - lastAct > IDLE || Date.now() - lastRead < EVERY - 1000) return;
      busy = true; lastRead = Date.now();
      fetch("/api/use?live=1", { cache: "no-store", credentials: "omit" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d) return;
          /* 저장소 반영이 늦어 옛 값이 올 수 있으므로 늘어난 때만 바꿈 */
          if (typeof d.visitors === "number" && typeof lastVisitCount === "number" && d.visitors > lastVisitCount) {
            lastVisitCount = d.visitors; renderVisitorBadges(lastVisitCount);
          }
          window.dispatchEvent(new CustomEvent("fx-live", { detail: d }));
        })
        .catch(function () {}).then(function () { busy = false; });
    }
    function act() { var idle = Date.now() - lastAct > IDLE; lastAct = Date.now(); if (idle) read(); }
    ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"].forEach(function (e) { window.addEventListener(e, act, { passive: true }); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { act(); read(); } });
    setInterval(read, EVERY);
  })();

  var fxResizeTimer = 0;
  window.addEventListener("resize", function () {
    if (fxResizeTimer) return;
    fxResizeTimer = setTimeout(function () { fxResizeTimer = 0; applyHeaderLang(); }, 120);
  });

  /* ---- Page zoom control [ −  100%  + ] beside the 🌙 theme button ----
   * 85% ~ 130%, 10% steps, clamped at both ends. localStorage.fix_zoom_pct.
   * Big, bold, high-contrast control (low-vision friendly): 40px buttons, 22px / 900
   * glyphs, 2px borders, clear light & dark colours. The middle % button resets to 100%
   * in one tap (localStorage.fix_zoom_pct = "100").
   * On narrow screens (<= 940px) the whole control moves to its own centred row below
   * the tab strip, keeping a 40px touch target and never overflowing (docSW == 344 on Fold).
   */
  var ZOOM_KEY = "fix_zoom_pct";
  var ZOOM_MIN = 85, ZOOM_MAX = 130, ZOOM_STEP = 10, ZOOM_BASE = 100;

  function clampZoom(v) {
    v = parseInt(v, 10);
    if (isNaN(v)) v = ZOOM_BASE;
    return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v));
  }
  function readZoom() {
    try {
      var s = localStorage.getItem(ZOOM_KEY);
      return s === null || s === "" ? ZOOM_BASE : clampZoom(s);
    } catch (e) { return ZOOM_BASE; }
  }
  function supportsCssZoom() {
    try { return !!(window.CSS && CSS.supports && CSS.supports("zoom", "1")); } catch (e) { return false; }
  }
  function zoomLabels() {
    var d = TEXT[norm(document.documentElement.getAttribute("lang"))] || TEXT.en;
    return {
      out: d.zoomOut || "Zoom out",
      inn: d.zoomIn || "Zoom in",
      grp: d.zoomGroup || "Zoom controls",
      rst: d.zoomReset || "Reset zoom to 100%",
      pct: readZoom()
    };
  }
  function updateZoomUI() {
    var z = document.getElementById("fxZoom");
    if (!z) return;
    var l = zoomLabels();
    var zo = document.getElementById("fxZoomOut"), zi = document.getElementById("fxZoomIn");
    var zp = document.getElementById("fxZoomPct");
    if (zo) { zo.setAttribute("aria-label", l.out + " (" + l.pct + "%)"); zo.title = l.out + " (" + l.pct + "%)"; }
    if (zi) { zi.setAttribute("aria-label", l.inn + " (" + l.pct + "%)"); zi.title = l.inn + " (" + l.pct + "%)"; }
    if (zp) {
      var ptxt = l.pct + "%";
      if (zp.textContent !== ptxt) zp.textContent = ptxt;
      zp.setAttribute("aria-label", l.rst + " · " + ptxt);
      zp.title = l.rst;
    }
    z.setAttribute("aria-label", l.grp + " · " + l.pct + "%");
    z.setAttribute("data-pct", String(l.pct));
  }
  function applyZoom(pct) {
    pct = clampZoom(pct);
    var root = document.documentElement;
    if (pct === ZOOM_BASE) {
      root.style.zoom = "";
      root.style.fontSize = "";
    } else if (supportsCssZoom()) {
      root.style.zoom = pct + "%";
      root.style.fontSize = "";
    } else {
      root.style.zoom = "";
      root.style.fontSize = pct + "%";
    }
    updateZoomUI();
    return pct;
  }
  function setZoom(pct) {
    pct = clampZoom(pct);
    try { localStorage.setItem(ZOOM_KEY, String(pct)); } catch (e) {}
    return applyZoom(pct);
  }
  function zoomNarrow() {
    try { return !!(window.matchMedia && window.matchMedia("(max-width: 940px)").matches); } catch (e) { return false; }
  }
  function injectZoomStyle() {
    if (document.getElementById("fx-zoom-style")) return;
    var css =
      /* palette (light / dark) */
      ":root{--fxz-bg:#ffffff;--fxz-border:#1d4ed8;--fxz-btn-bg:#ffffff;--fxz-btn-fg:#1e3a8a;--fxz-btn-hover:#dbeafe;--fxz-pct-bg:#1d4ed8;--fxz-pct-fg:#ffffff;--fxz-pct-hover:#1e40af;--fxz-ring:#f59e0b}" +
      ":root[data-theme=\"dark\"]{--fxz-bg:#0b1220;--fxz-border:#93c5fd;--fxz-btn-bg:#1e293b;--fxz-btn-fg:#ffffff;--fxz-btn-hover:#334155;--fxz-pct-bg:#93c5fd;--fxz-pct-fg:#0b1220;--fxz-pct-hover:#bfdbfe}" +
      "@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--fxz-bg:#0b1220;--fxz-border:#93c5fd;--fxz-btn-bg:#1e293b;--fxz-btn-fg:#ffffff;--fxz-btn-hover:#334155;--fxz-pct-bg:#93c5fd;--fxz-pct-fg:#0b1220;--fxz-pct-hover:#bfdbfe}}" +
      /* [ −  100%  + ] */
      "header.fx-uh .fx-zoom{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;padding:2px;border-radius:999px;background:var(--fxz-bg,#fff);border:2px solid var(--fxz-border,#1d4ed8);box-shadow:0 2px 8px rgba(29,78,216,.2)}" +
      "header.fx-uh .fx-zoom .icon-btn{width:40px;height:40px;min-width:40px;flex:0 0 40px;padding:0 0 2px;border:2px solid var(--fxz-border,#1d4ed8);border-radius:999px;background:var(--fxz-btn-bg,#fff);color:var(--fxz-btn-fg,#1e3a8a);font-size:22px;font-weight:900;line-height:1}" +
      "header.fx-uh .fx-zoom .icon-btn:hover{background:var(--fxz-btn-hover,#dbeafe);color:var(--fxz-btn-fg,#1e3a8a)}" +
      "header.fx-uh .fx-zoom .fx-zoom-pct{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;min-width:68px;height:40px;padding:0 10px;margin:0;border-radius:999px;border:2px solid var(--fxz-border,#1d4ed8);background:var(--fxz-pct-bg,#1d4ed8);color:var(--fxz-pct-fg,#fff);font-family:inherit;font-size:16px;font-weight:900;line-height:1;letter-spacing:-.01em;cursor:pointer;white-space:nowrap}" +
      "header.fx-uh .fx-zoom .fx-zoom-pct:hover{background:var(--fxz-pct-hover,#1e40af);border-color:var(--fxz-pct-hover,#1e40af)}" +
      "header.fx-uh .fx-zoom .icon-btn:focus-visible,header.fx-uh .fx-zoom .fx-zoom-pct:focus-visible{outline:3px solid var(--fxz-ring,#f59e0b);outline-offset:2px}" +
      /* narrow screens: own centred row below the tab strip */
      "header.fx-uh .fx-zoom.fx-zoom-below{align-self:center;display:inline-flex;margin:0 auto 8px}" +
      "@media (max-width:400px){header.fx-uh .fx-zoom.fx-zoom-below{margin-bottom:6px}}" +
      "@media (max-width:600px){header.fx-uh .fx-zoom.fx-zoom-below{margin-bottom:4px}header.fx-uh .fx-zoom.fx-zoom-below .icon-btn{width:30px;height:30px;min-width:30px;flex:0 0 30px}header.fx-uh .fx-zoom.fx-zoom-below .fx-zoom-pct{min-height:30px;height:30px;font-size:13px}}";
    var st = document.createElement("style");
    st.id = "fx-zoom-style";
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }
  function positionZoom() {
    var z = document.getElementById("fxZoom");
    if (!z) return;
    var narrow = zoomNarrow();
    var hdr = document.querySelector("header.fx-uh .header-in");
    var tabs = document.querySelector("header.fx-uh .fx-tabs") || document.querySelector(".fx-tabs");
    var tb = document.getElementById("themeBtn");
    var row1 = tb ? tb.parentNode : null;
    if (narrow && hdr && tabs) {
      z.classList.add("fx-zoom-below");
      if (z.parentNode !== hdr || z.previousElementSibling !== tabs) hdr.insertBefore(z, tabs.nextSibling);
    } else if (row1 && tb) {
      z.classList.remove("fx-zoom-below");
      if (tb.nextSibling !== z) row1.insertBefore(z, tb.nextSibling);
    } else if (hdr) {
      z.classList.add("fx-zoom-below");
      if (z.parentNode !== hdr) hdr.appendChild(z);
    }
  }
  function initZoom() {
    injectZoomStyle();
    var tb = document.getElementById("themeBtn");
    var hdr = document.querySelector("header.fx-uh .header-in");
    var host = (tb && tb.parentNode) ? tb.parentNode : hdr;
    if (host) {
      var wrap = document.createElement("span");
      wrap.id = "fxZoom"; wrap.className = "fx-zoom";
      wrap.setAttribute("role", "group");
      var zo = document.createElement("button");
      zo.type = "button"; zo.id = "fxZoomOut"; zo.className = "icon-btn fx-zoom-out";
      zo.setAttribute("data-zoom", "-"); zo.textContent = "\u2212";
      var zp = document.createElement("button");
      zp.type = "button"; zp.id = "fxZoomPct"; zp.className = "fx-zoom-pct";
      zp.setAttribute("data-zoom", "reset"); zp.textContent = ZOOM_BASE + "%";
      var zi = document.createElement("button");
      zi.type = "button"; zi.id = "fxZoomIn"; zi.className = "icon-btn fx-zoom-in";
      zi.setAttribute("data-zoom", "+"); zi.textContent = "+";
      zo.addEventListener("click", function () { setZoom(readZoom() - ZOOM_STEP); });
      zp.addEventListener("click", function () { setZoom(ZOOM_BASE); });
      zi.addEventListener("click", function () { setZoom(readZoom() + ZOOM_STEP); });
      wrap.appendChild(zo); wrap.appendChild(zp); wrap.appendChild(zi);
      if (tb && tb.parentNode) tb.parentNode.insertBefore(wrap, tb.nextSibling);
      else host.appendChild(wrap);
      positionZoom();
    }
    applyZoom(readZoom());
    positionZoom();
    var zt = 0;
    window.addEventListener("resize", function () {
      if (zt) return;
      zt = setTimeout(function () { zt = 0; positionZoom(); }, 100);
    });
    try {
      new MutationObserver(function () { updateZoomUI(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
  }
  initZoom();

  injectVisitorStyle();
  renderVisitorBadges(null);
  visitReady = true;
  loadVisitorCount();
})();

/* ---- 언어별 국가 대표색: 테마 색(CSS 변수)과 언어 버튼 ---- */
(function () {
  // [accent, second, soft, dark accent, dark second, dark soft]
  var C = {
    ko: ["#c60c30", "#0047a0", "#fdeaee", "#ff7a86", "#7fb0ff", "#3a1620"],
    en: ["#0a3161", "#b31942", "#e8edf6", "#9db8f0", "#ff8095", "#1a2744"],
    ja: ["#bc002d", "#d4537a", "#fdecef", "#ff8aa3", "#ffc0cd", "#3a1622"],
    zh: ["#c8102e", "#9a6200", "#fff3d1", "#ff7b72", "#ffd24d", "#3a2410"],
    hi: ["#b04d06", "#12700a", "#fff0dd", "#ffab4d", "#5fd25a", "#3a260d"],
    es: ["#aa151b", "#946400", "#fff4cc", "#ff8077", "#ffd24d", "#3a2a0b"],
    ar: ["#006c35", "#7a5c00", "#e3f5ea", "#4fd08a", "#e8c766", "#0f2e1e"]
  };
  function vars(a, b, soft, ink) {
    return "--accent:" + a + ";--accent2:" + b + ";--accent-soft:" + soft + ";--accent-ink:" + ink +
      ";--bg-grad:radial-gradient(60% 46% at 50% 0%," + a + "1f,transparent 70%)" +
      ";--fxz-border:" + a + ";--fxz-pct-bg:" + a + ";--fxz-pct-hover:" + a + ";--fxz-pct-fg:" + ink +
      ";--fxz-btn-fg:" + a + ";--fxz-btn-hover:" + soft;
  }
  var css = "";
  Object.keys(C).forEach(function (k) {
    var c = C[k], L = ":lang(" + k + ")";
    var dark = vars(c[3], c[4], c[5], "#0b1220") + ";--fxz-btn-bg:#111a2c;--fxz-bg:#111a2c";
    css += "html:root" + L + "{" + vars(c[0], c[1], c[2], "#ffffff") + "}" +
      'html:root[data-theme="dark"]' + L + "{" + dark + "}" +
      '@media (prefers-color-scheme:dark){html:root:not([data-theme="light"])' + L + "{" + dark + "}}";
  });
  // 기본 파란색으로 고정돼 있던 부분을 언어 색으로
  var G = "linear-gradient(92deg,var(--accent),var(--accent2))";
  var on = "html:root:lang(ko) body,html:root:lang(en) body,html:root:lang(ja) body,html:root:lang(zh) body,html:root:lang(hi) body,html:root:lang(es) body";
  function all(sel, rule) {
    css += on.split(",").map(function (p) { return p + " " + sel; }).join(",") + "{" + rule + "}";
  }
  all(".hero::before", "background:radial-gradient(560px 220px at 50% -10%,var(--accent-soft),transparent 72%)");
  all('.fxp-chip[aria-pressed="true"]', "background:" + G + ";color:var(--accent-ink);box-shadow:none");
  all(".fxp-btn", "background:" + G + ";color:var(--accent-ink);box-shadow:none");
  all(".fxp-form:focus-within", "border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)");
  all("header.fx-uh .fx-pp-head", "background:var(--accent);color:var(--accent-ink) !important;box-shadow:none");
  all("header.fx-uh .fx-tab.active", "box-shadow:none");
  all("a.fx-pp-foot", "background:var(--accent);color:var(--accent-ink) !important;box-shadow:none");
  // 언어 버튼: 고르기 전에도 그 나라 색
  var B = {
    ko: ["#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cg transform='rotate(33.69 50 50)'%3E%3Ccircle cx='50' cy='50' r='50' fill='%230047a0'/%3E%3Cpath d='M0 50A50 50 0 0 1 100 50A25 25 0 0 0 50 50A25 25 0 0 1 0 50Z' fill='%23cd2e3a'/%3E%3C/g%3E%3C/svg%3E\") center/contain no-repeat", "#fff"], // 태극 마크
    en: ["linear-gradient(180deg,#0a3161 72%,#b31942 72%)", "#fff"],
    ja: ["radial-gradient(circle,#bc002d 0 9px,#fff 10px)", "#fff"],
    zh: ["#de2910", "#ffde00"],
    hi: ["linear-gradient(135deg,#c2410c 50%,#12700a 50%)", "#fff"],
    es: ["linear-gradient(180deg,#aa151b 22%,#f1bf00 22% 78%,#aa151b 78%)", "#5c0a0d"],
    ar: ["#006c35", "#fff"]
  };
  Object.keys(B).forEach(function (k) {
    var s = 'html:root body .lang-switch button[data-lang="' + k + '"]';
    css += s + "," + s + ":hover{background:" + B[k][0] + ";color:" + B[k][1] + ";text-shadow:none;opacity:.82}" +
      s + ".active," + s + '[aria-pressed="true"]{opacity:1;box-shadow:0 0 0 2px var(--surface,#fff),0 0 0 4px var(--text,#0f172a)}';
  });
  css += 'html:root body .lang-switch button[data-lang="ko"]{text-shadow:0 0 2px #000,0 0 3px #000}';
  css += "html:root body .lang-switch{gap:5px}@media (max-width:400px){html:root body .lang-switch{gap:4px}html:root body .lang-switch button{min-width:24px;padding:6px 3px}}";
  var el = document.createElement("style");
  el.id = "fx-lang-colors";
  el.textContent = css;
  document.head.appendChild(el);
})();

/* ---- 휴대폰: 입력칸 확대 방지, 내리면 머리글 숨김, 어두운 구형 도구 페이지 가독성 ---- */
(function () {
  var el = document.createElement("style");
  el.id = "fx-mobile";
  el.textContent =
    /* 빨간 버튼 안 그림 글자가 배경에 묻히지 않게 글자색 실루엣으로 */
    "html body :is(header.fx-uh .fx-tab.active,#fxCoffeeBtn,.fxr-install-btn,#fxSaveBtn,a.fx-pp-foot){color:transparent !important;text-shadow:0 0 0 var(--accent-ink,#fff) !important}" +
    /* 16px보다 작은 입력칸은 아이폰에서 누를 때 화면이 확대됨 */
    "@media (pointer:coarse){html body input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html body select,html body textarea{font-size:16px !important}}" +
    "@media (max-width:760px){header.fx-uh{transition:transform .2s ease}header.fx-uh.fx-away{transform:translateY(-105%)}}" +
    /* 긴 이름이 들어가도록 휴대폰에서는 언어 버튼을 둘째 줄에 */
    "@media (max-width:760px){html body header.fx-uh .fx-row1{flex-wrap:wrap}html body header.fx-uh .lang-switch{order:9;margin:0 auto}html body header.fx-uh .fx-row1::after{content:'';order:8;flex-basis:100%;height:0}}" +
    "html[data-fx-theme=dark] body{--surface:#162844;--border-strong:#2b3d5c}" +
    "html:root[data-fx-theme=dark] header.fx-uh{--accent:#60a5fa;--accent-ink:#08111f}" +
    "html:root[data-fx-theme=dark]:lang(ko) header.fx-uh{--accent:#ff7a86}html:root[data-fx-theme=dark]:lang(en) header.fx-uh{--accent:#9db8f0}" +
    "html:root[data-fx-theme=dark]:lang(ja) header.fx-uh{--accent:#ff8aa3}html:root[data-fx-theme=dark]:lang(zh) header.fx-uh{--accent:#ff7b72}" +
    "html:root[data-fx-theme=dark]:lang(hi) header.fx-uh{--accent:#ffab4d}html:root[data-fx-theme=dark]:lang(es) header.fx-uh{--accent:#ff8077}";
  document.head.appendChild(el);

  var header = document.querySelector("header.fx-uh");
  if (!header) return;
  var last = window.pageYOffset;
  window.addEventListener("scroll", function () {
    var y = window.pageYOffset;
    if (Math.abs(y - last) < 8) return;
    header.classList.toggle("fx-away", y > last && y > header.offsetHeight && !header.contains(document.activeElement));
    last = y;
  }, { passive: true });
  header.addEventListener("focusin", function () { header.classList.remove("fx-away"); });
})();

/* 공유 버튼: 링크를 항상 복사합니다. PC 는 공유창 대신 안내만, 휴대폰은 복사 후 공유창. */
(function () {
  if (!navigator.share || !navigator.clipboard) return;
  var real = navigator.share.bind(navigator);
  var MSG = { ko: ["링크를 복사했어요.", " 붙여넣기(Ctrl+V) 하세요"], en: ["Link copied.", " Paste it with Ctrl+V"], ja: ["リンクをコピーしました。", "Ctrl+Vで貼り付けてください"], zh: ["链接已复制。", "请按 Ctrl+V 粘贴"], hi: ["लिंक कॉपी हो गया।", " Ctrl+V से चिपकाएँ"], es: ["Enlace copiado.", " Pégalo con Ctrl+V"], ar: ["تم نسخ الرابط.", " الصقه بـ Ctrl+V"] };
  function toast(phone) {
    var m = MSG[(document.documentElement.lang || "en").slice(0, 2)] || MSG.en, t = document.createElement("div");
    t.id = "fxCopyToast"; t.setAttribute("role", "status"); t.textContent = phone ? m[0] : m[0] + m[1];
    t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;max-width:90vw;padding:12px 18px;border-radius:12px;background:#0f172a;color:#fff;font:700 14px system-ui;text-align:center";
    var old = document.getElementById("fxCopyToast"); if (old) old.remove();
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3000);
  }
  function share(d) {
    var text = [d && d.text, d && d.url].filter(Boolean).join(" ");
    if (!/https?:\/\//.test(text)) text = (text ? text + " " : "") + location.href;
    var phone = matchMedia("(pointer: coarse)").matches, copied = navigator.clipboard.writeText(text);
    if (phone) { copied.then(function () { toast(true); }, function () {}); return real(d); }
    return copied.then(function () { toast(false); }, function () { return real(d); });
  }
  try { Object.defineProperty(navigator, "share", { configurable: true, value: share }); } catch (e) {}
})();
