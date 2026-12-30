/* 1004fix — shared "Save to my device / Load & continue" bar for every tool page.
 *
 * 100% browser-local: no network requests, no analytics, JSON.parse only (never executes
 * code, never injects HTML).
 *  - Save  : serialises every saveable control (input, textarea, select, checkbox, radio)
 *            on the page into a small JSON file. password / file inputs are never included.
 *  - Load  : reads a .json file (<= 512 KB), validates it strictly (app, page, field map,
 *            primitive types, string length) and restores only .value / .checked, then
 *            fires input + change events so the tool recalculates.
 *  - Bad or tampered files are rejected with the localised alert
 *    ("손상됐거나 다른 툴의 파일이에요" / EN / JA / ZH / HI / ES / AR).
 */
(function () {
  "use strict";
  if (window.__fxSaveLoaded) return;
  window.__fxSaveLoaded = true;

  var MAX_FILE = 512 * 1024;   /* 512 KB */
  var MAX_STR = 100000;        /* characters per value */
  var MAX_FIELDS = 1500;       /* controls per save file */
  var APP_ID = "1004fix";
  var FORMAT_V = 1;

  var TEXT = {
    ko: {
      bar: "저장 · 불러오기",
      save: "💾 내 기기에 저장",
      load: "📂 이어서 불러오기",
      bad: "손상됐거나 다른 툴의 파일이에요",
      saved: "세이브 파일을 내려받았어요",
      loaded: "저장한 값을 불러왔어요",
      fileBtn: "세이브 파일 선택"
    },
    en: {
      bar: "Save & load",
      save: "💾 Save to my device",
      load: "📂 Load & continue",
      bad: "This file is damaged or belongs to a different tool.",
      saved: "Save file downloaded.",
      loaded: "Saved values restored.",
      fileBtn: "Choose a save file"
    },
    ar: {
      bar: "حفظ وتحميل",
      save: "💾 حفظ في جهازي",
      load: "📂 تحميل ومتابعة",
      bad: "هذا الملف تالف أو يخص أداة أخرى.",
      saved: "تم تنزيل ملف الحفظ.",
      loaded: "تمت استعادة القيم المحفوظة.",
      fileBtn: "اختر ملف الحفظ"
    },
    ja: {
      bar: "保存・読み込み",
      save: "💾 端末に保存",
      load: "📂 続きを読み込む",
      bad: "ファイルが破損しているか、別のツールのファイルです。",
      saved: "セーブファイルをダウンロードしました。",
      loaded: "保存した値を読み込みました。",
      fileBtn: "セーブファイルを選択"
    },
    zh: {
      bar: "保存 · 读取",
      save: "💾 保存到我的设备",
      load: "📂 继续加载",
      bad: "文件已损坏，或属于其他工具。",
      saved: "已下载存档文件。",
      loaded: "已恢复保存的数值。",
      fileBtn: "选择存档文件"
    },
    hi: {
      bar: "सेव और लोड",
      save: "💾 मेरे डिवाइस में सेव करें",
      load: "📂 आगे लोड करें",
      bad: "फ़ाइल खराब है या किसी दूसरे टूल की है।",
      saved: "सेव फ़ाइल डाउनलोड हो गई।",
      loaded: "सेव किए गए मान बहाल हो गए।",
      fileBtn: "सेव फ़ाइल चुनें"
    },
    es: {
      bar: "Guardar · Cargar",
      save: "💾 Guardar en mi dispositivo",
      load: "📂 Cargar y continuar",
      bad: "El archivo está dañado o pertenece a otra herramienta.",
      saved: "Archivo de guardado descargado.",
      loaded: "Valores guardados restaurados.",
      fileBtn: "Elegir archivo de guardado"
    }
  };

  function normLang(l) {
    l = String(l || "").toLowerCase();
    if (l.indexOf("ko") === 0) return "ko";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("hi") === 0) return "hi";
    if (l.indexOf("es") === 0) return "es";
    if (l.indexOf("ar") === 0) return "ar";
    return "en";
  }
  function curLang() {
    var l = document.documentElement.getAttribute("lang");
    if (!l) {
      try { l = localStorage.getItem("fix_lang"); } catch (e) {}
    }
    if (!l) l = navigator.language || "en";
    return normLang(l);
  }
  function t() { return TEXT[curLang()] || TEXT.en; }

  /* ---------------- controls ---------------- */
  function isSaveable(el) {
    var tag = el.tagName;
    if (tag === "INPUT") {
      var ty = String(el.getAttribute("type") || "text").toLowerCase();
      if (ty === "password" || ty === "file") return false;
      return true;
    }
    return tag === "TEXTAREA" || tag === "SELECT";
  }
  function isCheckControl(el) {
    if (el.tagName !== "INPUT") return false;
    var ty = String(el.getAttribute("type") || "").toLowerCase();
    return ty === "checkbox" || ty === "radio";
  }
  function collect() {
    var all = document.querySelectorAll("input, textarea, select");
    var out = [];
    var used = Object.create(null);
    var n = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!isSaveable(el)) continue;
      if (el.closest && el.closest("#fxSaveBar, .fxr-backdrop")) continue;
      var base;
      if (el.id) {
        base = "id:" + el.id;
      } else if (el.name) {
        var ty = String(el.getAttribute("type") || "").toLowerCase();
        base = "name:" + el.name + (ty === "radio" ? "=" + String(el.value || "") : "");
      } else {
        base = "idx:" + n;
      }
      var key = base, k = 1;
      while (used[key]) { key = base + "#" + (k++); }
      used[key] = 1;
      out.push({ el: el, key: key });
      n++;
    }
    return out;
  }
  function readValue(el) {
    if (isCheckControl(el)) return !!el.checked;
    return String(el.value);
  }

  /* ---------------- UI ---------------- */
  var statusEl = null;
  var fileInput = null;

  function injectStyle() {
    if (document.getElementById("fx-save-style")) return;
    var css =
      ".fx-save-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 14px}" +
      ".fx-save-bar .fx-save-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:13px;font-weight:800;line-height:1.2;min-height:36px;padding:8px 14px;border-radius:999px;border:1.5px solid var(--border-strong,#cfd9e6);background:var(--surface,#fff);color:var(--text,#0f172a);cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(15,23,42,.05);transition:border-color .12s ease,color .12s ease,background .12s ease}" +
      ".fx-save-bar .fx-save-btn:hover{border-color:var(--accent,#2563eb);color:var(--accent,#2563eb)}" +
      ".fx-save-bar .fx-save-btn:focus-visible{outline:2px solid var(--accent,#2563eb);outline-offset:2px}" +
      ".fx-save-bar .fx-save-btn-primary{background:var(--accent,#2563eb);border-color:var(--accent,#2563eb);color:var(--accent-ink,#fff)}" +
      ".fx-save-bar .fx-save-btn-primary:hover{filter:brightness(1.06);color:var(--accent-ink,#fff)}" +
      ".fx-save-bar .fx-save-status{font-size:12.5px;font-weight:700;color:var(--green,#0b8a5f)}" +
      ".fx-save-bar .fx-save-status.is-err{color:var(--red,#b91c1c)}" +
      ".fx-save-bar .fx-save-status:empty{display:none}" +
      "@media (max-width:420px){.fx-save-bar .fx-save-btn{font-size:12.5px;padding:8px 11px}}";
    var st = document.createElement("style");
    st.id = "fx-save-style";
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function setStatus(msg, isErr) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    if (isErr) statusEl.classList.add("is-err");
    else statusEl.classList.remove("is-err");
  }

  function refreshLabels() {
    var d = t();
    var bar = document.getElementById("fxSaveBar");
    if (!bar) return;
    bar.setAttribute("aria-label", d.bar);
    var sb = document.getElementById("fxSaveBtn"), lb = document.getElementById("fxLoadBtn");
    if (sb) { sb.textContent = d.save; sb.setAttribute("aria-label", d.save); }
    if (lb) { lb.textContent = d.load; lb.setAttribute("aria-label", d.load); }
    if (fileInput) fileInput.setAttribute("aria-label", d.fileBtn);
  }

  function findAnchor() {
    var h1 = document.querySelector("main h1, .wrap h1, h1");
    if (!h1 || !h1.parentNode) return null;
    var anchor = h1;
    var par = h1.parentElement;
    if (par && /(?:^|\s)(tool-head|fx-tool-head|page-head)(?:\s|$)/.test(par.className || "")) {
      anchor = par;
    } else if (h1.nextElementSibling && h1.nextElementSibling.tagName === "P" &&
               /(?:^|\s)sub(?:\s|$)/.test(h1.nextElementSibling.className || "")) {
      anchor = h1.nextElementSibling;
    }
    return anchor;
  }

  function buildUI() {
    if (document.getElementById("fxSaveBar")) return;
    var anchor = findAnchor();
    if (!anchor || !anchor.parentNode) return;
    injectStyle();

    var bar = document.createElement("div");
    bar.id = "fxSaveBar";
    bar.className = "fx-save-bar";
    bar.setAttribute("role", "group");

    var sb = document.createElement("button");
    sb.type = "button"; sb.id = "fxSaveBtn"; sb.className = "fx-save-btn fx-save-btn-primary";
    sb.addEventListener("click", onSave);

    var lb = document.createElement("button");
    lb.type = "button"; lb.id = "fxLoadBtn"; lb.className = "fx-save-btn";
    lb.addEventListener("click", function () { if (fileInput) fileInput.click(); });

    fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.id = "fxSaveFile";
    fileInput.accept = ".json,application/json";
    fileInput.hidden = true;
    fileInput.tabIndex = -1;
    fileInput.addEventListener("change", onFilePicked);

    statusEl = document.createElement("span");
    statusEl.id = "fxSaveStatus";
    statusEl.className = "fx-save-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    bar.appendChild(sb);
    bar.appendChild(lb);
    bar.appendChild(statusEl);
    bar.appendChild(fileInput);
    anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    refreshLabels();

    try {
      new MutationObserver(refreshLabels).observe(document.documentElement, {
        attributes: true, attributeFilter: ["lang"]
      });
    } catch (e) {}
  }

  /* ---------------- save ---------------- */
  function pad2(x) { return (x < 10 ? "0" : "") + x; }

  function onSave() {
    var list = collect();
    var fields = {};
    for (var i = 0; i < list.length; i++) fields[list[i].key] = readValue(list[i].el);
    var payload = {
      app: APP_ID,
      v: FORMAT_V,
      page: location.pathname,
      savedAt: new Date().toISOString(),
      fields: fields
    };
    var text = JSON.stringify(payload, null, 2);
    var slug = String(location.pathname.split("/").pop() || "tool").replace(/\.html?$/i, "").replace(/[^a-zA-Z0-9_-]/g, "") || "tool";
    var d = new Date();
    var name = "1004fix-" + slug + "-" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + ".json";

    var blob = new Blob([text], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.style.display = "none";
    document.body.appendChild(a);
    try { a.click(); } catch (e) {}
    setTimeout(function () {
      try { URL.revokeObjectURL(url); } catch (e) {}
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1500);
    setStatus(t().saved, false);
  }

  /* ---------------- load + strict validation ---------------- */
  function reject() {
    var msg = t().bad;
    setStatus(msg, true);
    try { window.alert(msg); } catch (e) {}
  }

  function validate(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    if (data.app !== APP_ID) return null;
    if (data.page !== location.pathname) return null;
    if (data.v !== FORMAT_V) return null;
    var f = data.fields;
    if (!f || typeof f !== "object" || Array.isArray(f)) return null;

    var keys;
    try { keys = Object.keys(f); } catch (e) { return null; }
    if (keys.length > MAX_FIELDS) return null;

    var list = collect();
    var byKey = Object.create(null);
    for (var i = 0; i < list.length; i++) byKey[list[i].key] = list[i].el;

    var plan = [];
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (k === "__proto__" || k === "constructor" || k === "prototype") return null;
      if (!Object.prototype.hasOwnProperty.call(byKey, k)) return null; /* field not on this page -> reject */
      var el = byKey[k];
      var v;
      try { v = f[k]; } catch (e) { return null; }
      var ty = typeof v;
      if (ty === "string") {
        if (v.length > MAX_STR) return null;
      } else if (ty === "number") {
        if (!isFinite(v)) return null;
      } else if (ty !== "boolean") {
        return null;
      }
      var chk = isCheckControl(el);
      if (chk && ty !== "boolean") return null;
      if (!chk && ty === "boolean") return null;
      plan.push({ el: el, v: v, chk: chk });
    }
    return plan;
  }

  function applyPlan(plan) {
    var i, p;
    /* 1st pass: assign values only (.value / .checked) */
    for (i = 0; i < plan.length; i++) {
      p = plan[i];
      if (p.chk) p.el.checked = !!p.v;
      else p.el.value = String(p.v);
    }
    /* 2nd pass: notify the tool so it recalculates */
    for (i = 0; i < plan.length; i++) {
      p = plan[i];
      try { p.el.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
      try { p.el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
    }
  }

  function onFilePicked(ev) {
    var inp = ev.target;
    var file = inp.files && inp.files[0];
    try { inp.value = ""; } catch (e) {}
    if (!file) return;
    if (typeof file.size === "number" && file.size > MAX_FILE) { reject(); return; }
    var reader = new FileReader();
    reader.onerror = function () { reject(); };
    reader.onload = function () {
      var text = typeof reader.result === "string" ? reader.result : "";
      if (text.length > MAX_FILE) { reject(); return; }
      var data;
      try { data = JSON.parse(text); } catch (e) { reject(); return; }
      var plan = validate(data);
      if (!plan) { reject(); return; }
      applyPlan(plan);
      setStatus(t().loaded, false);
    };
    try { reader.readAsText(file); } catch (e) { reject(); }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildUI);
  } else {
    buildUI();
  }
})();
