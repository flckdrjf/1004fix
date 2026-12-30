/* Travel affiliate box (Klook, Trip.com). Trip.com stays hidden until its affiliate link is pasted below.
   All artwork is drawn here (inline SVG). Plain links only: no pop-ups, no redirects, no third-party requests. */
(function () {
  "use strict";
  var TRIP = "";
  var BASE = "https://affiliate.klook.com/redirect?aid=151170&aff_adid=1721858&k_site=";
  function klook(path) { return BASE + encodeURIComponent("https://www.klook.com/" + path); }
  var ORDER = ["ko", "en", "ja", "zh", "hi", "es", "ar"];
  var TXT = {
    head: ["여행 가세요? 투어·입장권 미리 보기", "Going somewhere? Check tours and tickets", "旅行の予定は？ツアーとチケットをチェック", "要去旅行？先看看行程和门票", "यात्रा पर जा रहे हैं? टूर और टिकट देखें", "¿Te vas de viaje? Mira tours y entradas", "هل أنت مسافر؟ اطّلع على الجولات والتذاكر"],
    cta: ["Klook에서 보기 →", "See on Klook →", "Klookで見る →", "在 Klook 查看 →", "Klook पर देखें →", "Ver en Klook →", "عرض على Klook ←"],
    trip: ["Trip.com에서 항공·호텔 보기 →", "See flights and hotels on Trip.com →", "Trip.comで航空券・ホテルを見る →", "在 Trip.com 查看机票和酒店 →", "Trip.com पर उड़ानें और होटल देखें →", "Ver vuelos y hoteles en Trip.com →", "عرض الرحلات والفنادق على Trip.com ←"],
    note: ["제휴 링크입니다. 예약하면 1004fix가 수수료를 받을 수 있습니다.", "Affiliate links. 1004fix may earn a commission if you book.", "アフィリエイトリンクです。予約により1004fixが報酬を得る場合があります。", "联盟链接。如您预订，1004fix 可能获得佣金。", "ये एफ़िलिएट लिंक हैं। बुकिंग पर 1004fix को कमीशन मिल सकता है।", "Enlaces de afiliado. 1004fix puede ganar una comisión si reservas.", "روابط تسويق بالعمولة. قد يحصل 1004fix على عمولة إذا حجزت."]
  };
  function svg(vb, body) { return '<svg viewBox="' + vb + '" aria-hidden="true" focusable="false" style="display:block;width:100%">' + body + "</svg>"; }
  var BANNER = svg("0 0 360 120",
    '<rect width="360" height="120" fill="#bfe3ff"/><circle cx="300" cy="32" r="18" fill="#ffd54a"/>' +
    '<g fill="#fff"><ellipse cx="70" cy="30" rx="26" ry="10"/><ellipse cx="90" cy="24" rx="18" ry="11"/><ellipse cx="214" cy="42" rx="22" ry="8"/></g>' +
    '<path d="M0 96L70 48l46 34 34-22 62 40v20H0z" fill="#7cc6a4"/><path d="M58 56l12-8 12 9-8-1-5 5-4-5z" fill="#fff"/>' +
    '<path d="M0 100q60-18 130-4t130 0 100-4v28H0z" fill="#3a9bd9"/><path d="M0 110q40-8 90 0t90 0 90 0 90 0v10H0z" fill="#2b83c4"/>' +
    '<g transform="translate(150 22) rotate(-12)"><path d="M0 8h44q10 0 10 5t-10 5H0q-4-5 0-10z" fill="#fff"/><path d="M20 9L10-6h8l18 15zM20 17l-10 15h8l18-15zM2 9l-5-9h6l9 9z" fill="#ff7043"/></g>' +
    '<g transform="translate(250 66)"><rect x="12" y="-8" width="20" height="10" rx="3" fill="none" stroke="#7a3b2e" stroke-width="4"/><rect width="44" height="34" rx="6" fill="#ff7043"/><path d="M11 0v34M33 0v34" stroke="#ffd2c2" stroke-width="4"/></g>');
  var TILES = [
    { p: "ko/activity/1552-subway-ticket-tokyo", c: "#e8f1ff", n: ["도쿄 지하철 패스", "Tokyo subway ticket", "東京の地下鉄チケット", "东京地铁票", "टोक्यो मेट्रो टिकट", "Metro de Tokio", "تذكرة مترو طوكيو"],
      a: '<rect x="14" y="6" width="36" height="42" rx="9" fill="#2563eb"/><rect x="20" y="13" width="24" height="15" rx="3" fill="#fff"/><circle cx="23" cy="38" r="3.5" fill="#ffd54a"/><circle cx="41" cy="38" r="3.5" fill="#ffd54a"/><path d="M20 48l-6 10M44 48l6 10M18 55h28" stroke="#475569" stroke-width="3" fill="none"/>' },
    { p: "ko/activity/46604-universal-studios-japan-e-ticket-osaka-qr-code-direct-entry", c: "#fff1e6", n: ["오사카 테마파크 입장권", "Osaka theme park ticket", "大阪テーマパーク入場券", "大阪主题乐园门票", "ओसाका थीम पार्क टिकट", "Parque temático de Osaka", "تذكرة مدينة ملاهي أوساكا"],
      a: '<circle cx="32" cy="28" r="22" fill="none" stroke="#f97316" stroke-width="4"/><path d="M32 6v44M10 28h44M16 12l32 32M48 12L16 44" stroke="#f97316" stroke-width="2"/><g fill="#7c3aed"><circle cx="32" cy="6" r="5"/><circle cx="54" cy="28" r="5"/><circle cx="10" cy="28" r="5"/><circle cx="48" cy="12" r="5"/><circle cx="16" cy="12" r="5"/></g><path d="M32 28L18 60h28z" fill="#475569"/>' },
    { p: "ko/activity/1659-taipei-101-taipei", c: "#e7f7ee", n: ["타이베이 전망대", "Taipei observatory", "台北の展望台", "台北观景台", "ताइपे ऑब्ज़र्वेटरी", "Mirador de Taipéi", "مرصد تايبيه"],
      a: '<g fill="#0f9d6e"><path d="M31 2h2v10h-2z"/><path d="M25 12h14l-3 9h-8zM24 22h16l-3 9H27zM23 32h18l-3 9H26zM22 42h20l-3 9H25z"/><rect x="18" y="52" width="28" height="8" rx="2"/></g>' },
    { p: "ko/activity/127-gardens-by-the-bay-singapore", c: "#f4ecff", n: ["싱가포르 정원", "Singapore gardens", "シンガポールの植物園", "新加坡花园", "सिंगापुर गार्डन", "Jardines de Singapur", "حدائق سنغافورة"],
      a: '<path d="M22 60q4-22 0-34h8q-3 14 2 34zM42 60q-3-16 0-26h7q-2 10 1 26z" fill="#7c3aed"/><path d="M8 14q18 20 36 0-4 16-18 14T8 14zM34 24q12 14 26 0-3 12-13 11t-13-11z" fill="#10b981"/>' }
  ];
  function el(tag, css, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (parent) parent.appendChild(e); return e; }
  function link(href, css, parent) { var a = el("a", css, parent); a.href = href; a.target = "_blank"; a.rel = "sponsored nofollow noopener noreferrer"; return a; }

  var labels = [];
  function bind(node, v) { labels.push([node, v]); }
  var box = el("aside", "max-width:760px;margin:16px auto;border:1px solid var(--border,#e1e8f0);border-radius:16px;overflow:hidden;background:var(--surface,#fff);color:var(--text,#0f172a);text-align:center");
  var top = link(klook(""), "display:block;text-decoration:none;color:inherit", box);
  el("div", "max-height:200px;overflow:hidden;background:#bfe3ff", top).innerHTML = BANNER.replace("aria-hidden", 'preserveAspectRatio="xMidYMid slice" aria-hidden').replace("width:100%", "width:100%;height:150px");
  bind(el("strong", "display:block;font-size:18px;padding:14px 14px 0", top), TXT.head);
  var grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;padding:14px", box);
  TILES.forEach(function (t) {
    var a = link(klook(t.p), "display:block;padding:12px 8px;border-radius:12px;text-decoration:none;color:#0f172a;background:" + t.c, grid);
    el("div", "width:56px;margin:0 auto 6px", a).innerHTML = svg("0 0 64 64", t.a);
    bind(el("span", "display:block;font-size:13px;font-weight:700;line-height:1.35", a), t.n);
  });
  var btn = "display:inline-block;margin:0 6px 8px;padding:12px 22px;border-radius:999px;font-weight:800;text-decoration:none;color:#fff;";
  bind(link(klook(""), btn + "background:#c2410c", box), TXT.cta);
  if (TRIP) bind(link(TRIP, btn + "background:#1d4ed8", box), TXT.trip);
  bind(el("p", "margin:0;padding:0 14px 14px;font-size:12px;color:var(--muted,#586a82)", box), TXT.note);
  (document.querySelector("main") || document.body).appendChild(box);

  function paint() {
    var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(), i = ORDER.indexOf(l === "cn" ? "zh" : l);
    labels.forEach(function (x) { x[0].textContent = x[1][i < 0 ? 1 : i]; });
  }
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  paint();
})();
