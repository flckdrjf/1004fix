/* 1004fix — 홈 광고 칸 (형제 사이트 상자 아래, "광고" 표시).
 * ID를 아래에 넣기 전에는 아무것도 그리지 않습니다.
 *  - ADSENSE_SLOT: 애드센스에서 만든 디스플레이 광고단위의 숫자 ID. 광고가 없으면 칸을 숨깁니다.
 *  - ADFIT: 카카오 애드핏 광고단위(DAN-…). pc = 728x90, phone = 320x100. 넣으면 한국어 화면에서 애드센스 대신 나옵니다. */
(function () {
  "use strict";
  var ADSENSE_SLOT = "5503077147";
  var ADFIT = { pc: "", phone: "" };
  var box = document.getElementById("fxAd");
  if (!box) return;
  var wide = window.matchMedia("(min-width:768px)").matches;
  var ko = (document.documentElement.lang || "").indexOf("ko") === 0;
  var unit = ko ? (wide ? ADFIT.pc : ADFIT.phone) : "";
  if (!unit && !ADSENSE_SLOT) return;

  function hide() { box.hidden = true; }
  // 아랍어 화면에서는 "광고" 표시를 아랍어로
  function label() {
    var t = (document.documentElement.lang || "").indexOf("ar") === 0 ? "إعلان" : "광고";
    var p = box.querySelector("p");
    if (p) p.textContent = t;
    box.setAttribute("aria-label", t);
  }
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
  var ins = document.createElement("ins");
  box.appendChild(ins);
  box.hidden = false;

  if (unit) {
    window.fxAdFail = hide;
    ins.className = "kakao_ad_area";
    ins.style.display = "none";
    ins.setAttribute("data-ad-unit", unit);
    ins.setAttribute("data-ad-width", wide ? "728" : "320");
    ins.setAttribute("data-ad-height", wide ? "90" : "100");
    ins.setAttribute("data-ad-onfail", "fxAdFail");
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://t1.kakaocdn.net/kas/static/ba.min.js";
    s.onerror = hide;
    document.body.appendChild(s);
    return;
  }

  ins.className = "adsbygoogle";
  ins.style.display = "block";
  ins.setAttribute("data-ad-client", "ca-pub-3481725736649810");
  ins.setAttribute("data-ad-slot", ADSENSE_SLOT);
  ins.setAttribute("data-ad-format", "horizontal");
  ins.setAttribute("data-full-width-responsive", "false");
  // 애드센스는 광고가 없으면 data-ad-status="unfilled"를 붙인다
  new MutationObserver(function () {
    if (ins.getAttribute("data-ad-status") === "unfilled") hide();
  }).observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { hide(); }
})();
