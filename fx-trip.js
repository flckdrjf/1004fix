/* Travel affiliate box (Trip.com, Klook). A partner stays hidden until its real affiliate link is pasted below.
   Plain links only: no pop-ups, no redirects. */
(function () {
  "use strict";
  var LINKS = { trip: "", klook: "https://affiliate.klook.com/redirect?aid=151170&aff_adid=1721858&k_site=https%3A%2F%2Fwww.klook.com%2F" };
  var T = {
    ko: { trip: "Trip.com에서 항공·호텔 보기", klook: "Klook에서 투어·입장권 보기", note: "제휴 링크입니다. 예약하면 1004fix가 수수료를 받을 수 있습니다." },
    en: { trip: "See flights and hotels on Trip.com", klook: "See tours and tickets on Klook", note: "Affiliate link. 1004fix may earn a commission if you book." },
    ja: { trip: "Trip.comで航空券・ホテルを見る", klook: "Klookでツアー・チケットを見る", note: "アフィリエイトリンクです。予約により1004fixが報酬を得る場合があります。" },
    zh: { trip: "在 Trip.com 查看机票和酒店", klook: "在 Klook 查看行程和门票", note: "联盟链接。如您预订，1004fix 可能获得佣金。" },
    hi: { trip: "Trip.com पर उड़ानें और होटल देखें", klook: "Klook पर टूर और टिकट देखें", note: "यह एफ़िलिएट लिंक है। बुकिंग पर 1004fix को कमीशन मिल सकता है।" },
    es: { trip: "Ver vuelos y hoteles en Trip.com", klook: "Ver tours y entradas en Klook", note: "Enlace de afiliado. 1004fix puede ganar una comisión si reservas." }
  };
  var keys = Object.keys(LINKS).filter(function (k) { return LINKS[k]; });
  if (!keys.length) return;
  var box = document.createElement("aside"), note = document.createElement("p");
  box.style.cssText = "max-width:720px;margin:16px auto;padding:14px;border:1px solid #8886;border-radius:12px;text-align:center";
  var links = keys.map(function (k) {
    var a = document.createElement("a");
    a.href = LINKS[k]; a.target = "_blank"; a.rel = "sponsored nofollow noopener noreferrer";
    a.style.cssText = "display:block;padding:8px;font-weight:700";
    box.appendChild(a); return a;
  });
  note.style.cssText = "margin:8px 0 0;font-size:13px";
  box.appendChild(note);
  (document.querySelector("main") || document.body).appendChild(box);
  function label() {
    var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(), t = T[l === "cn" ? "zh" : l] || T.en;
    keys.forEach(function (k, i) { links[i].textContent = t[k]; }); note.textContent = t.note;
  }
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
})();
