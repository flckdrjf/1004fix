/* Traditional Chinese (zh-tw): the page renders its Simplified text, this converts it (Taiwan wording). */
(function () {
  "use strict";
  var page = window.FIX_PAGE_LANG || "", h = document.documentElement;
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var nav = String(navigator.language || "").toLowerCase();
  var browserTw = /^zh-(tw|hk|mo|hant)/.test(nav);
  if (page === "zh-tw" && !get("fix_lang")) { set("fix_lang", "zh"); set("fix_tw", "1"); }
  var active = page === "zh-tw" || (!page && (get("fix_tw") === "1" || (!get("fix_lang") && browserTw)));

  /* 繁 button next to CN */
  function addButtons() {
    var list = document.querySelectorAll('.lang-switch button[data-lang="zh"]');
    for (var i = 0; i < list.length; i++) {
      var zh = list[i];
      if (zh.parentNode.querySelector("[data-tw]")) continue;
      var b = document.createElement("button");
      b.type = "button"; b.className = zh.className.replace(/\bactive\b/, ""); b.textContent = "繁";
      b.setAttribute("data-tw", "1"); b.setAttribute("lang", "zh-TW"); b.title = "繁體中文";
      b.setAttribute("aria-pressed", "false");
      b.style.cssText = "background:#1e40af;color:#fff";
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        set("fix_lang", "zh"); set("fix_tw", "1");
        var p = location.pathname.replace(/^\/(en|ko|ja|zh-tw|zh|hi|es|ar)(?=\/|$)/, "").replace(/\.html$/, "").replace(/\/index$/, "/");
        if (p === "/" || p === "") location.href = "/zh-tw";
        else if (/^\/(tools|games)(\/|$)/.test(p)) location.href = "/zh-tw" + (p === "/games" ? "/games/" : p) + location.search;
        else location.reload();
      });
      zh.parentNode.insertBefore(b, zh.nextSibling);
    }
  }
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest && ev.target.closest(".lang-switch button[data-lang]");
    if (!el || !ev.isTrusted) return;
    set("fix_tw", "");
    if (!active) return;
    set("fix_lang", el.getAttribute("data-lang"));
    if (page === "zh-tw") location.href = location.pathname.replace(/^\/zh-tw/, "/" + el.getAttribute("data-lang")) + location.search;
    else setTimeout(function () { location.reload(); }, 0);
  }, true);

  var conv = null, done = new WeakMap(), HAN = /[\u3400-\u9fff]/;
  var SKIP = "script,style,textarea,.lang-switch,[data-tw],[contenteditable]";
  var ATTRS = ["title", "aria-label", "placeholder", "alt"];
  function on() { return conv && /^zh/i.test(h.getAttribute("lang") || ""); }
  function text(n) {
    var v = n.nodeValue;
    if (!HAN.test(v) || done.get(n) === v || !n.parentElement || n.parentElement.closest(SKIP)) return;
    var c = conv(v); done.set(n, c); if (c !== v) n.nodeValue = c;
  }
  function attrs(el) {
    if (el.closest(".lang-switch")) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v && HAN.test(v)) { var c = conv(v); if (c !== v) el.setAttribute(ATTRS[i], c); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    attrs(root);
    var w = document.createTreeWalker(root, 5), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
  }
  function all() {
    if (!on()) return;
    if (h.getAttribute("lang") !== "zh-TW") h.setAttribute("lang", "zh-TW");
    walk(document.body);
    var t = conv(document.title); if (t !== document.title) document.title = t;
    var m = document.querySelector('meta[name="description"]');
    if (m) { var d = conv(m.content); if (d !== m.content) m.content = d; }
    var zh = document.querySelector('.lang-switch button[data-lang="zh"]'), tw = document.querySelector("[data-tw]");
    if (zh && tw) { zh.setAttribute("aria-pressed", "false"); zh.classList.remove("active"); tw.setAttribute("aria-pressed", "true"); tw.classList.add("active"); }
  }
  function start() {
    addButtons();
    if (!active) return;
    var s = document.createElement("script");
    s.src = "/vendor/opencc-cn2t.js";
    s.onload = function () {
      conv = window.OpenCC.Converter({ from: "cn", to: "twp" });
      var P = window.CanvasRenderingContext2D && window.CanvasRenderingContext2D.prototype;
      if (P) ["fillText", "strokeText", "measureText"].forEach(function (k) {
        var f = P[k];
        P[k] = function (str) { if (on() && typeof str === "string" && HAN.test(str)) arguments[0] = conv(str); return f.apply(this, arguments); };
      });
      all();
      new MutationObserver(function (list) {
        if (!on()) return;
        for (var i = 0; i < list.length; i++) {
          var m = list[i];
          if (m.type === "characterData") text(m.target);
          else if (m.type === "childList") for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
          else if (m.target === h) all();
          else attrs(m.target);
        }
      }).observe(h, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["lang"].concat(ATTRS) });
      new MutationObserver(function () { if (on()) { var t = conv(document.title); if (t !== document.title) document.title = t; } })
        .observe(document.head, { subtree: true, childList: true, characterData: true });
    };
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
