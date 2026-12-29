/* 1004fix — unified sticky header behaviour
 * 1) Localises the "☕ 커피값 후원 · PayPal" pill and the Fix tagline to the
 *    page's current language (watches <html lang> so any page's own language
 *    switcher is picked up without touching its i18n code).
 * 2) Provides the light/dark theme toggle for pages that do not ship their own
 *    theme JS (games + legacy dark tools, marked <html data-fx-theme="...">).
 */
(function () {
  var COFFEE = {
    ko: { pill: "☕ 커피값 후원 · PayPal", tag: "무료 웹 도구 · 가입 없음" },
    en: { pill: "☕ Buy Me a Coffee · PayPal", tag: "Free web tools · no signup" },
    es: { pill: "☕ Apoya con un café · PayPal", tag: "Herramientas web gratis · sin registro" },
    ja: { pill: "☕ コーヒー代を応援 · PayPal", tag: "無料ウェブツール · 登録不要" },
    zh: { pill: "☕ 请喝杯咖啡 · PayPal", tag: "免费网页工具 · 无需注册" },
    hi: { pill: "☕ कॉफ़ी सपोर्ट · PayPal", tag: "मुफ़्त वेब टूल्स · साइनअप नहीं" }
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
  function applyHeaderLang() {
    var d = COFFEE[norm(document.documentElement.getAttribute("lang"))] || COFFEE.en;
    var pill = document.getElementById("fxCoffeeBtn");
    if (pill) {
      if (pill.textContent !== d.pill) pill.textContent = d.pill;
      pill.setAttribute("aria-label", d.pill);
    }
    var tags = document.querySelectorAll("[data-fx-tag]");
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].textContent !== d.tag) tags[i].textContent = d.tag;
    }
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
