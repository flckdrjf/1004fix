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
  /* 새 도구(tools/kit): 결과가 모두 #app 안에 나옵니다. */
  "savings-plan rent-convert broker-fee cagr-return break-even goal-saving inflation-value debt-ratio holiday-pay annual-leave subscription-total unit-price find-replace text-diff dummy-text regex-tester uuid-generator hash-generator html-entity jwt-decoder csv-json base-converter roman-numeral morse-code px-rem gradient-css shadow-css contrast-check slug-maker char-inspector hangul-typo initial-consonant manuscript-count image-convert image-crop images-to-pdf photo-collage image-caption image-mosaic circle-crop image-filter grid-split svg-to-png signature-pad pdf-rotate pdf-page-numbers age-calc stopwatch countdown-timer pomodoro tally-counter random-picker team-splitter ladder-draw dice-coin bmr-calorie running-pace sleep-cycle due-date metronome typing-test aspect-ratio keyboard-test".split(" ").forEach(function (id) { TOOLS[id] = { r: "#app" }; });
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

  /* ---- 지우기 청소 로봇(1~3위): 진짜 지우기는 바로 되고, 지워진 글의 그림자를 로봇이 지나가며 쓸어 감 ---- */
  var CLEAR = { ko: "지우기", en: "Erase", es: "Borrar", ja: "消去", zh: "清除", hi: "मिटाएँ", ar: "مسح" };
  var topWin = window; try { if (window.parent !== window && window.parent.document) topWin = window.parent; } catch (e) {}
  function ranked(id) { try { return JSON.parse(localStorage.getItem("fx_top3") || "[]").indexOf(id) >= 0; } catch (e) { return false; } }
  function placeOf(id) { try { return JSON.parse(localStorage.getItem("fx_top3") || "[]").indexOf(id) + 1; } catch (e) { return 0; } }
  function robots(n) {
    topWin.fxOut = Math.max(0, (topWin.fxOut || 0) + n);
    topWin.dispatchEvent(new topWin.CustomEvent("fx-robots"));
  }
  function solid(n) {
    for (; n && n.nodeType === 1; n = n.parentElement) { var c = getComputedStyle(n).backgroundColor; if (c !== "transparent" && !/, 0\)$/.test(c)) return c; }
    return "#fff";
  }
  /* box: 지워지는 칸, text: 지워지기 전의 글 */
  function sweep(box, text, place) {
    try { if (localStorage.getItem("fx_motion") === "off") return; } catch (e) {} /* 「움직임 끄기」 */
    var r = box.getBoundingClientRect();
    if (!box.animate || r.width < 20 || r.height < 10 || r.bottom < 0 || r.top > innerHeight) return;
    var cs = getComputedStyle(box), w = Math.min(Math.max(44, Math.min(96, r.height)), r.width * 0.4), rtl = Math.random() < 0.5;
    var lay = document.createElement("div"), ghost = document.createElement("div"), bot = document.createElement("div");
    lay.className = "fxclean"; lay.setAttribute("aria-hidden", "true");
    lay.style.cssText = "position:fixed;pointer-events:none;z-index:45;margin:0;direction:ltr;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
    ghost.textContent = text;
    ghost.style.cssText = "position:absolute;inset:0;box-sizing:border-box;overflow:hidden;white-space:pre-wrap;word-break:break-all";
    ["font", "color", "textAlign", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderRadius", "lineHeight", "letterSpacing", "direction"].forEach(function (k) { ghost.style[k] = cs[k]; });
    ghost.style.backgroundColor = solid(box);
    bot.style.cssText = "position:absolute;left:0;top:" + ((r.height - w) / 2) + "px;width:" + w + "px;height:" + w + "px";
    bot.innerHTML = window.fxVacSvg ? window.fxVacSvg(w, w, place === 2 ? 7 : place === 3 ? 11 : 4) : "";
    /* 순위별 로봇: 1등 보통, 2등 솔 하나만 도는 고장 난 로봇(비틀비틀), 3등 연기·불꽃 로봇 */
    if (place === 2 && bot.firstChild) {
      var arm = bot.querySelector(".br");
      if (arm) arm.parentNode.remove(); /* 솔 하나만 남음 */
      bot.firstChild.animate([{ rotate: "-9deg" }, { rotate: "7deg" }, { rotate: "-9deg" }], { duration: 260, iterations: 4 });
    } else if (place === 3 && window.fxTrainKit) window.fxTrainKit(bot, w, w, rtl ? 1 : -1);
    lay.appendChild(ghost); lay.appendChild(bot); document.documentElement.appendChild(lay);
    if (window.fxTap) window.fxTap(bot);
    var t0 = (w / 2) / (r.width + w), t1 = 1 - t0, ms = 1000, gone = rtl ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
    bot.animate([{ transform: "translateX(" + (rtl ? r.width : -w) + "px)" }, { transform: "translateX(" + (rtl ? -w : r.width) + "px)" }], { duration: ms, fill: "forwards" });
    ghost.animate([{ clipPath: "inset(0 0 0 0)", offset: 0 }, { clipPath: "inset(0 0 0 0)", offset: t0 }, { clipPath: gone, offset: t1 }, { clipPath: gone, offset: 1 }], { duration: ms, fill: "forwards" });
    robots(1);
    setTimeout(function () { lay.remove(); robots(-1); }, ms + 50);
  }
  window.FxClean = { sweep: sweep, ranked: ranked, placeOf: placeOf, word: function () { return CLEAR[lang()]; } };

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
  var SKIP = "header, footer, #fxHeader, .fx-save-bar, .fxr-backdrop, .fxu, #langSel, #themeBtn, [id^=fxc], [class*=fxc-], [class*=fx-guide]";
  /* 1~3위 도구: 지우기 단추를 누르면, 실제로 비워진 칸만 골라 로봇이 쓸어 감. 단추가 없으면 달아 줌 */
  function fields() {
    return Array.prototype.slice.call(document.querySelectorAll("textarea, input")).filter(function (f) {
      return (f.tagName === "TEXTAREA" || /^(text|number|search|url|tel|email)$/.test(f.type)) && !f.readOnly && !f.disabled && f.offsetParent && !f.closest(SKIP);
    });
  }
  function isClear(b) { return b && /clear|reset/i.test(b.id) && !/hist/i.test(b.id); }
  if (ranked(id)) {
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("button");
      if (!isClear(b)) return;
      var before = fields().map(function (f) { return [f, f.value]; });
      setTimeout(function () {
        before.filter(function (p) { return p[1] && p[0].value !== p[1]; }).slice(0, 7).forEach(function (p) { sweep(p[0], p[1], placeOf(id)); });
      }, 0);
    }, true);
    if (!Array.prototype.some.call(document.querySelectorAll("button"), isClear) && fields().length) {
      var wipe = document.createElement("button");
      wipe.type = "button"; wipe.id = "fxClearBtn";
      wipe.style.cssText = "border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;font:800 14px/1 system-ui,sans-serif;padding:10px 16px;cursor:pointer";
      var name = function () { wipe.textContent = "🧹 " + CLEAR[lang()]; };
      name(); new MutationObserver(name).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      /* 처음부터 채워져 있던 숫자(세율 같은 기본값)는 비우지 않고 그대로 되돌림 */
      var start = fields().map(function (f) { return [f, /^[\d.,]+$/.test(f.value) ? f.value : f.defaultValue]; });
      wipe.addEventListener("click", function () {
        var was = fields().map(function (f) { return [f, f.value]; });
        was.forEach(function (p) {
          var f = p[0], to = f.defaultValue;
          start.forEach(function (q) { if (q[0] === f) to = q[1]; });
          if (f.value === to) return;
          f.value = to;
          f.dispatchEvent(new Event("input", { bubbles: true })); f.dispatchEvent(new Event("change", { bubbles: true }));
        });
      });
      /* 지워지는 게 보이게 첫 입력 칸 바로 밑에 */
      var row = fields()[0], line = document.createElement("div");
      row = row.closest(".field, .form-row, .row, .input-group, label") || row.parentNode;
      line.style.cssText = "display:flex;justify-content:flex-end;margin:4px 0 10px";
      line.appendChild(wipe); row.parentNode.insertBefore(line, row.nextSibling);
    }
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
    if (n.id === "app") v = n.textContent + Array.prototype.map.call(n.querySelectorAll("textarea[readonly]"), function (x) { return x.value; }).join("");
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
