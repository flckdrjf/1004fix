/* 1004fix — unified sticky toolbar header behaviour
 * 1) Localises the header to the page's current language: the
 *    "☕ 커피값 후원 · PayPal" pill, the Fix tagline and the 2nd-row tab
 *    buttons (툴/게임/추천). It watches <html lang>, so any page's own
 *    language switcher is picked up without touching its i18n code.
 * 2) Provides the light/dark theme toggle for pages that do not ship their
 *    own theme JS (games + legacy dark tools, marked <html data-fx-theme="...">).
 */
(function () {
  var TEXT = {
    ko: { pill: "☕ 커피값 후원 · PayPal", tag: "무료 웹 도구 · 가입 없음", tools: "🧰 툴 (26)", games: "🎮 게임 (3)", picks: "🛒 추천 템 (5)", nav: "주요 메뉴", theme: "밝게 / 어둡게 테마 전환" },
    en: { pill: "☕ Buy Me a Coffee · PayPal", tag: "Free web tools · no signup", tools: "🧰 Tools (26)", games: "🎮 Games (3)", picks: "🛒 Picks (5)", nav: "Main sections", theme: "Toggle light / dark theme" },
    es: { pill: "☕ Apoya con un café · PayPal", tag: "Herramientas web gratis · sin registro", tools: "🧰 Útiles (26)", games: "🎮 Juegos (3)", picks: "🛒 Elegidos (5)", nav: "Secciones principales", theme: "Cambiar tema claro / oscuro" },
    ja: { pill: "☕ コーヒー代を応援 · PayPal", tag: "無料ウェブツール · 登録不要", tools: "🧰 ツール (26)", games: "🎮 ゲーム (3)", picks: "🛒 おすすめ (5)", nav: "メインメニュー", theme: "ライト / ダークテーマの切り替え" },
    zh: { pill: "☕ 请喝杯咖啡 · PayPal", tag: "免费网页工具 · 无需注册", tools: "🧰 工具 (26)", games: "🎮 游戏 (3)", picks: "🛒 精选 (5)", nav: "主要栏目", theme: "切换浅色 / 深色主题" },
    hi: { pill: "☕ कॉफ़ी सपोर्ट · PayPal", tag: "मुफ़्त वेब टूल्स · साइनअप नहीं", tools: "🧰 टूल्स (26)", games: "🎮 गेम्स (3)", picks: "🛒 चुने हुए (5)", nav: "मुख्य सेक्शन", theme: "लाइट / डार्क थीम बदलें" }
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
    var pill = document.getElementById("fxCoffeeBtn");
    if (pill) { setText(pill, d.pill); pill.setAttribute("aria-label", d.pill); }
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
  }
  applyHeaderLang();
  try {
    new MutationObserver(applyHeaderLang).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });
  } catch (e) {}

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
})();
