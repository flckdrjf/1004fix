/* Trip.com affiliate box. Stays hidden until the real affiliate link is pasted into TRIP_URL. */
(function () {
  "use strict";
  var TRIP_URL = "";
  if (!TRIP_URL) return;
  var T = {
    ko: ["Trip.com에서 항공·호텔 보기", "제휴 링크입니다. 예약하면 1004fix가 수수료를 받을 수 있습니다."],
    en: ["See flights and hotels on Trip.com", "Affiliate link. 1004fix may earn a commission if you book."],
    ja: ["Trip.comで航空券・ホテルを見る", "アフィリエイトリンクです。予約により1004fixが報酬を得る場合があります。"],
    zh: ["在 Trip.com 查看机票和酒店", "联盟链接。如您预订，1004fix 可能获得佣金。"],
    hi: ["Trip.com पर उड़ानें और होटल देखें", "यह एफ़िलिएट लिंक है। बुकिंग पर 1004fix को कमीशन मिल सकता है।"],
    es: ["Ver vuelos y hoteles en Trip.com", "Enlace de afiliado. 1004fix puede ganar una comisión si reservas."]
  };
  var box = document.createElement("aside"), a = document.createElement("a"), p = document.createElement("p");
  box.style.cssText = "max-width:720px;margin:16px auto;padding:14px;border:1px solid #8886;border-radius:12px;text-align:center";
  a.href = TRIP_URL; a.target = "_blank"; a.rel = "sponsored nofollow noopener noreferrer";
  box.appendChild(a); box.appendChild(p);
  (document.querySelector("main") || document.body).appendChild(box);
  function label() { var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(); var t = T[l === "cn" ? "zh" : l] || T.en; a.textContent = t[0]; p.textContent = t[1]; }
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
})();
