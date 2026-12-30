/* 1004fix — 홈 윗부분에 지금 절기의 그림과 유래 한 줄. 그림은 직접 그린 SVG(assets/season). 그림이 없는 기간에는 아무것도 바꾸지 않습니다. */
(function () {
  "use strict";
  // [시작일(한국 날짜), 그림, 이름, 설명] 다음 절기 시작 전날까지 보여 줍니다.
  var SEASONS = [
    ["2026-12-22", "dongji", { ko: ["동지", "밤이 가장 긴 날. 팥죽을 쑤어 나쁜 기운을 쫓던 ‘작은 설’"], "ar": ["دونغجي · الانقلاب الشتوي", "أطول ليلة. كانت تُطبخ عصيدة الفاصوليا الحمراء لطرد النحس"], en: ["Dongji · Winter solstice", "The longest night. Red-bean porridge was made to ward off bad luck"], ja: ["冬至（トンジ）", "一年で最も夜が長い日。韓国では小豆粥で厄を払いました"], zh: ["冬至", "一年中夜最长的一天。韩国人煮红豆粥驱邪"], hi: ["दोंगजी · शीत अयनांत", "साल की सबसे लंबी रात। बुराई दूर करने को लाल सेम की खीर"], es: ["Dongji · Solsticio de invierno", "La noche más larga. Se preparaban gachas de judía roja contra la mala suerte"] }],
    ["2027-01-05", "sohan", { ko: ["소한", "‘작은 추위’라는 이름이지만 한국에서는 흔히 가장 추운 때"], "ar": ["سوهان · البرد الصغير", "اسمه «البرد الصغير» لكنه غالبًا أبرد فترة في كوريا"], en: ["Sohan · Minor cold", "Named ‘little cold’, yet often the coldest stretch in Korea"], ja: ["小寒（ソハン）", "名は「小さな寒さ」でも、韓国ではしばしば最も寒い時期"], zh: ["小寒", "名为“小寒”，在韩国却常是最冷的时候"], hi: ["सोहान · छोटी ठंड", "नाम ‘छोटी ठंड’, पर कोरिया में अक्सर सबसे ठंडा समय"], es: ["Sohan · Frío menor", "Se llama «frío pequeño», pero en Corea suele ser lo más frío"] }]
  ];
  var END = "2027-01-20"; // 대한 전날까지
  var today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
  var now = null;
  if (today < END) SEASONS.forEach(function (s) { if (today >= s[0]) now = s; });
  var hero = document.querySelector(".hero");
  if (!now || !hero) return;

  var st = document.createElement("style");
  st.textContent =
    ".hero.fx-season{padding-top:48px;overflow:visible}" +
    ".hero.fx-season::before{display:none}" +
    ".fxr-top,#fxToday,#fxToday+.container{position:relative;z-index:1}" +
    ".fx-season-art{position:absolute;left:0;right:0;top:0;height:340px;z-index:-1;pointer-events:none;opacity:.4;background:center top/cover no-repeat url(/assets/season/" + now[1] + ".svg)}" +
    ":root[data-theme=dark] .fx-season-art{opacity:.3}" +
    ".fx-season-note{position:absolute;left:12px;right:12px;top:8px;margin:0 auto;width:fit-content;max-width:calc(100% - 24px);background:var(--surface,#fff);color:var(--text,#0f172a);border-radius:14px;padding:7px 14px;font-size:12.5px;line-height:1.4;box-shadow:0 4px 14px rgba(15,23,42,.16)}" +
    ".fx-season-note b{display:block;font-size:15px;color:var(--accent,#2563eb)}" +
    "@media (min-width:600px){.fx-season-note{white-space:nowrap}.fx-season-note b{display:inline;margin-inline-end:8px}.fx-season-note span{display:inline}}" +
    "@media (max-width:599px){.fx-season-note{padding:4px 10px!important;font-size:11px!important}.fx-season-note b{display:inline;margin-inline-end:6px;font-size:12px!important}.fx-season-note span{display:inline}}";
  document.head.appendChild(st);
  var art = document.createElement("div"); art.className = "fx-season-art"; art.setAttribute("aria-hidden", "true");
  var note = document.createElement("p"); note.className = "fx-season-note";
  var b = document.createElement("b"), span = document.createElement("span");
  note.appendChild(b); note.appendChild(span);
  hero.classList.add("fx-season");
  hero.appendChild(art); hero.appendChild(note);
  function paint() {
    var t = now[2][(document.documentElement.lang || "en").slice(0, 2)] || now[2].en;
    b.textContent = t[0]; span.textContent = t[1];
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
