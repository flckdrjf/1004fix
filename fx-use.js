/* 도구를 써서 결과가 나온 순간에만 +1 (열기만 하면 세지 않음). 결과 밑에 이번 달 사용 횟수를 보여 줍니다. */
(function () {
  "use strict";
  if (window.FxUse) return;
  /* r: 결과가 나오는 곳, d: 이 단추를 누르면 사용으로 셈. 파일을 내려받는 것도 사용으로 셉니다. */
  var TOOLS = {
    "base64-codec": { r: "#encOut,#decOut,#fileOut" }, "bmi-calculator": { r: "#oBmi,#oCat" }, "color-converter": { r: "#sw,#oCon" },
    "color-palette-extractor": { r: "#out" }, "compound-interest-calc": { r: "#fvOut,#interestOut" }, "cooking-ratio-scaler": { r: "#out" },
    "deposit-interest-calc": { r: "#oA,#oG,#oN" }, "exif-viewer-stripper": { r: "#out" }, "favicon-generator": { r: "#out" },
    "fuel-cost-calc": { r: "#oC,#oL" }, "heating-cost-calc": { r: "#monthlyRange,#winterRange" }, "id-photo-maker": { r: "#outInfo", d: "#dlJpg,#dlPng", only: true },
    "image-compress-resize": { r: "#items,#sumSize" }, "image-rotate-flip": { r: "#cv" }, "japan-era-converter": { r: "#o1,#o2" },
    "json-formatter": { r: "#jsonOut" }, "label-studio": { r: "#cv", d: "#printBtn,#pngBtn,#zplBtn,#tsplBtn", only: true },
    "loan-calculator": { r: "#mainValue,#vTotal" }, "markdown-html-converter": { r: "#htmlOut,#mdOut" }, "net-salary-calc": { r: "#mainValue,#vAnnualNet" },
    "password-generator": { r: "#pwOut,#strengthLabel2" }, "pdf-merge-split": { r: "#st", only: true }, "percent-unit-date-calc": { r: "#r1v,#r2v,#r3v,#unitResult,#ddayBig,#diffTotal,#addResult" },
    "qr-code-generator": { r: "#qrCanvas" }, "severance-pay": { r: "#sevBig,#wageBig" }, "stock-avg-profit": { r: "#mainValue,#vPnl" },
    "text-cleaner-counter": { r: "#stChars,#stWords" }, "tip-bill-split-calculator": { r: "#oEach,#oTotal" },
    "translator": { r: "#outText", d: "#goGoogle,#goDeepl,#goPapago" }, "travel-budget-calculator": { r: "#oTotal,#oPP" },
    "unix-timestamp-converter": { r: "#oUtc,#oLocal,#oSec" }, "url-encoder-decoder": { r: "#codecOut,#qOut" }, "utm-builder": { r: "#outUrl" },
    "vat-calculator": { r: "#mainValue,#vVat" }, "watermark-maker-local": { r: "#cv" }, "withholding-3-3": { r: "#mainValue,#vNet" },
    "world-time-converter": { r: "#cityGrid,#planSummary" }
  };
  var T = { ko: ["이번 달 이 도구 사용", "회"], en: ["Uses of this tool this month", ""], es: ["Usos de esta herramienta este mes", ""],
    ja: ["今月このツールが使われた回数", "回"], zh: ["本月此工具使用次数", "次"], hi: ["इस महीने इस टूल का उपयोग", "बार"], ar: ["مرات استخدام هذه الأداة هذا الشهر", ""] };
  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(); return T[l] ? l : "en"; }

  /* 숫자판: 바뀐 자리만 아래에서 위로 굴러 올라갑니다 */
  function board(el, n) {
    var s = String(n); while (s.length < 6) s = "0" + s;
    var old = el.getAttribute("data-v") || "";
    el.setAttribute("data-v", s); el.setAttribute("aria-label", String(n)); el.textContent = "";
    for (var i = 0; i < s.length; i++) {
      var c = document.createElement("i"), b = document.createElement("b");
      b.textContent = s[i];
      if (old && old.length === s.length && old[i] !== s[i]) b.className = "roll";
      c.appendChild(b); el.appendChild(c);
    }
  }
  var css = document.createElement("style");
  css.textContent = ".fxu{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:10px 0;font-weight:800;font-size:15px}" +
    ".fxu-n{display:inline-flex;gap:3px;direction:ltr}.fxu-n i{font-style:normal;overflow:hidden;background:#0f172a;color:#fff;border-radius:6px;width:24px;height:36px;display:flex;align-items:center;justify-content:center;font-size:24px}" +
    ".fxu-n b.roll{animation:fxuRoll .8s ease-out}@keyframes fxuRoll{from{transform:translateY(100%)}to{transform:none}}";
  document.head.appendChild(css);

  var last = {};
  function send(id, done) {
    var now = Date.now();
    if (last[id] && now - last[id] < 60000) return;
    last[id] = now;
    fetch("/api/use", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool: id }), keepalive: true })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.count !== "number") return;
        if (done) done(d);
        window.dispatchEvent(new CustomEvent("fx-use", { detail: { id: id, count: d.count } }));
        if (window.parent !== window) window.parent.postMessage({ fxUse: id, count: d.count }, window.origin);
      }).catch(function () { delete last[id]; });
  }
  window.FxUse = { hit: send, board: board, sel: function (id) { return TOOLS[id] && TOOLS[id].r; } };

  var m = location.pathname.match(/\/tools\/([a-z0-9-]+?)(\.html)?$/);
  var id = window.FX_TOOL || (m && m[1]);
  var cfg = id && TOOLS[id];
  if (!cfg) return;

  var box = document.createElement("div"), cap = document.createElement("span"), num = document.createElement("span"), unit = document.createElement("span");
  box.className = "fxu"; num.className = "fxu-n"; box.appendChild(cap); box.appendChild(num); box.appendChild(unit);
  function label() { cap.textContent = "📊 " + T[lang()][0]; unit.textContent = T[lang()][1]; }
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
  var first = document.querySelector(cfg.r);
  if (first) {
    var host = first.closest(".result-card, section, .result-box, .res, .card") || first.parentNode;
    host.parentNode.insertBefore(box, host.nextSibling);
  }
  var value = null;
  function show(n) { value = n; board(num, n); }
  board(num, 0); box.hidden = true;
  fetch("/api/use").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (d && value === null) { box.hidden = false; show(d.counts[id] || 0); }
  }).catch(function () {});

  /* 다른 사람이 써서 늘어난 횟수도 굴려 올림. 첫 화면에 끼운 경우에는 첫 화면이 받은 값을 씀 */
  function live(ev) { var n = ev.detail.counts[id] || 0; if (value !== null && n > value) show(n); }
  window.addEventListener("fx-live", live);
  try { if (window.parent !== window) window.parent.addEventListener("fx-live", live); } catch (e) {}

  function used() {
    send(id, function (d) {
      box.hidden = false;
      if (d.counted && value === null) board(num, d.count - 1);
      setTimeout(function () { show(d.count); }, 250);
    });
  }
  function nodes() { return Array.prototype.slice.call(document.querySelectorAll(cfg.r)); }
  function read(n) {
    if (n.tagName === "CANVAS") { try { var u = n.toDataURL(); return n.width && n.height ? u.length + u.slice(-80) : ""; } catch (e) { return ""; } }
    var v = "value" in n && typeof n.value === "string" ? n.value : n.textContent;
    return String(v).trim() + (n.childElementCount ? "#" + n.childElementCount + n.textContent.length : "") + (n.getAttribute("style") || "");
  }
  function sig() { return nodes().map(read).join("|"); }
  function meaningful(s) { return s.replace(/[|—–\-\s]/g, "") !== ""; }

  var base = null, timers = [], armedUntil = 0;
  function check() {
    if (base === null || Date.now() > armedUntil) { base = null; return; }
    var s = sig();
    if (s !== base && meaningful(s)) { base = null; used(); }
  }
  function later() { timers.forEach(clearTimeout); timers = [setTimeout(check, 1200), setTimeout(check, 4000)]; }
  var SKIP = "header, footer, #fxHeader, .fx-save-bar, .fxr-backdrop, .fxu, #langSel, #themeBtn, [id^=fxc], [class*=fxc-], [class*=fx-guide]";
  function onAct(ev) {
    var t = ev.target;
    if (!ev.isTrusted || !t || !t.closest || t.closest(SKIP)) return;
    if (cfg.d && ev.type === "click" && t.closest(cfg.d)) {
      if (id !== "translator" || (document.querySelector("#srcText") || {}).value) used();
      return;
    }
    if (cfg.only) return;
    if (base === null) base = sig();
    armedUntil = Date.now() + 20000;
    later();
  }
  ["input", "change", "click", "drop", "paste", "keydown"].forEach(function (e) { document.addEventListener(e, onAct, true); });
  new MutationObserver(function () { if (base !== null) later(); }).observe(document.body, { subtree: true, childList: true, characterData: true });
  /* 내려받기(파일 결과) */
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute("download") && !this.closest(".fx-save-bar") && !/\.json$/i.test(this.getAttribute("download"))) used();
    return click.apply(this, arguments);
  };
  document.addEventListener("click", function (ev) {
    var a = ev.isTrusted && ev.target.closest && ev.target.closest("a[download]");
    if (a && !a.closest(".fx-save-bar")) used();
  }, true);
})();
