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
    ko: { pill: "☕ 커피값 후원 · PayPal", pillShort: "☕ 후원", tag: "무료 웹 도구 · 가입 없음", tools: "🧰 툴 (26)", games: "🎮 게임 (3)", picks: "🛒 추천 템 (5)", nav: "주요 메뉴", theme: "밝게 / 어둡게 테마 전환", tip: "실측 기준: {since} 시작 · 같은 IP(해시) 1시간 내 1회 집계 (원문 IP 저장 없음)" },
    en: { pill: "☕ Buy Me a Coffee · PayPal", pillShort: "☕ Tip", tag: "Free web tools · no signup", tools: "🧰 Tools (26)", games: "🎮 Games (3)", picks: "🛒 Picks (5)", nav: "Main sections", theme: "Toggle light / dark theme", tip: "Measured since {since} · 1 visit per IP hash per hour (no raw IP stored)" },
    es: { pill: "☕ Apoya con un café · PayPal", pillShort: "☕ Apoyo", tag: "Herramientas web gratis · sin registro", tools: "🧰 Útiles (26)", games: "🎮 Juegos (3)", picks: "🛒 Elegidos (5)", nav: "Secciones principales", theme: "Cambiar tema claro / oscuro", tip: "Medido desde {since} · 1 visita por hash de IP por hora (sin guardar la IP original)" },
    ja: { pill: "☕ コーヒー代を応援 · PayPal", pillShort: "☕ 応援", tag: "無料ウェブツール · 登録不要", tools: "🧰 ツール (26)", games: "🎮 ゲーム (3)", picks: "🛒 おすすめ (5)", nav: "メインメニュー", theme: "ライト / ダークテーマの切り替え", tip: "実測基準：{since} 開始 · 同じIPハッシュは1時間に1回のみ集計（元のIPは保存しません）" },
    zh: { pill: "☕ 请喝杯咖啡 · PayPal", pillShort: "☕ 赞助", tag: "免费网页工具 · 无需注册", tools: "🧰 工具 (26)", games: "🎮 游戏 (3)", picks: "🛒 精选 (5)", nav: "主要栏目", theme: "切换浅色 / 深色主题", tip: "实测基准：{since} 起 · 同一 IP 哈希每小时仅计 1 次（不保存原始 IP）" },
    hi: { pill: "☕ कॉफ़ी सपोर्ट · PayPal", pillShort: "☕ टिप", tag: "मुफ़्त वेब टूल्स · साइनअप नहीं", tools: "🧰 टूल्स (26)", games: "🎮 गेम्स (3)", picks: "🛒 चुने हुए (5)", nav: "मुख्य सेक्शन", theme: "लाइट / डार्क थीम बदलें", tip: "मापन {since} से · एक ही IP हैश की गिनती प्रति घंटे 1 बार (मूल IP संग्रहीत नहीं)" }
  };
  function norm(l) {
    l = String(l || "").toLowerCase();
    if (l.indexOf("ko") === 0) return "ko";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("hi") === 0) return "hi";
    if (l.indexOf("es") === 0) return "es";
    return "en";
  }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function applyHeaderLang() {
    var d = TEXT[norm(document.documentElement.getAttribute("lang"))] || TEXT.en;
    var small = false;
    try { small = !!(window.matchMedia && window.matchMedia("(max-width:375px)").matches); } catch (e) {}
    var pill = document.getElementById("fxCoffeeBtn");
    if (pill) { setText(pill, small && d.pillShort ? d.pillShort : d.pill); pill.setAttribute("aria-label", d.pill); }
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
  var LANG_CODES = { ko: 1, en: 1, ja: 1, zh: 1, hi: 1, es: 1 };
  var langQuiet = false;

  function readSavedLang() {
    try {
      var v = String(localStorage.getItem(LANG_KEY) || "").toLowerCase().split("-")[0];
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
      /* Static pages without a language switcher (about / privacy / contact): keep the header in step. */
      var attr = saved === "zh" ? "zh-CN" : saved;
      if (document.documentElement.getAttribute("lang") !== attr) document.documentElement.setAttribute("lang", attr);
      return;
    }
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

  function renderVisitorBadges(count) {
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

  function loadVisitorCount() {
    if (visitPromise || typeof fetch !== "function") return;
    visitPromise = fetch("/api/visit", { method: "GET", cache: "no-store", credentials: "omit", headers: { Accept: "application/json" } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.count !== "number") return null;
        lastVisitCount = d.count;
        if (d.since) visitSince = String(d.since);
        renderVisitorBadges(lastVisitCount);
        return d;
      })
      .catch(function () { return null; });
  }

  var fxResizeTimer = 0;
  window.addEventListener("resize", function () {
    if (fxResizeTimer) return;
    fxResizeTimer = setTimeout(function () { fxResizeTimer = 0; applyHeaderLang(); }, 120);
  });

  injectVisitorStyle();
  renderVisitorBadges(null);
  visitReady = true;
  loadVisitorCount();
})();
