/* Sort controls for home tool grid and picks. Only real data: name, this device's recent use, listed price/rating. */
(function () {
  "use strict";
  var T = {
    ko: ["정렬", "기본", "이름순", "내가 최근 쓴 순", "낮은 가격순", "아마존 평점순", "인기순 (데이터 수집 전)", "구매순 (데이터 수집 전)"],
    en: ["Sort", "Default", "Name", "My recently used", "Lowest price", "Amazon rating", "Popular (no data yet)", "Most bought (no data yet)"],
    ja: ["並び替え", "標準", "名前順", "最近使った順", "価格が安い順", "Amazon評価順", "人気順（データ未収集）", "購入順（データ未収集）"],
    zh: ["排序", "默认", "按名称", "我最近使用", "价格从低到高", "亚马逊评分", "按人气（暂无数据）", "按购买量（暂无数据）"],
    hi: ["क्रम", "डिफ़ॉल्ट", "नाम", "मेरे हाल के उपयोग", "कम कीमत पहले", "Amazon रेटिंग", "लोकप्रिय (डेटा नहीं)", "सबसे ज़्यादा ख़रीदे (डेटा नहीं)"],
    es: ["Ordenar", "Predeterminado", "Nombre", "Usados recientemente", "Precio más bajo", "Valoración en Amazon", "Populares (sin datos)", "Más comprados (sin datos)"]
  };
  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(); l = l === "cn" ? "zh" : l; return T[l] ? l : "en"; }
  function recent() {
    try { return JSON.parse(localStorage.getItem("fix_recent") || "[]").map(function (x) { return typeof x === "string" ? x : (x.id || x.slug || x.tool || ""); }); }
    catch (e) { return []; }
  }
  function title(el) { var n = el.querySelector("h4, h3, .tool-name, .tool-title"); return (n || el).textContent.trim(); }
  function num(el, sel) { var n = el.querySelector(sel); var m = n && n.textContent.match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; }

  var picks = document.querySelectorAll("article.pick");
  var groups = [], keys;
  if (picks.length) {
    groups = [Array.prototype.slice.call(picks)];
    keys = [["def", 1], ["price", 4], ["rating", 5], ["pop", 6], ["buy", 7]];
  } else {
    document.querySelectorAll("#tools .tool-group .grid").forEach(function (grid) {
      groups.push(Array.prototype.slice.call(grid.querySelectorAll("a.tool-card")));
    });
    keys = [["def", 1], ["name", 2], ["recent", 3], ["pop", 6]];
  }
  if (!groups.length) return;
  
  var box = document.createElement("label");
  box.style.cssText = "display:flex;gap:8px;align-items:center;justify-content:flex-end;margin:8px 0;font-size:14px";
  var cap = document.createElement("span"), sel = document.createElement("select");
  sel.style.cssText = "font:inherit;padding:6px 8px;border-radius:8px";
  keys.forEach(function (k) { var o = document.createElement("option"); o.value = k[0]; o.disabled = k[0] === "pop" || k[0] === "buy"; sel.appendChild(o); });
  box.appendChild(cap); box.appendChild(sel);
  var anchor = picks.length ? picks[0] : document.querySelector("#tools .tool-group");
  anchor.parentNode.insertBefore(box, anchor);

  function label() { var t = T[lang()]; cap.textContent = t[0]; keys.forEach(function (k, i) { sel.options[i].textContent = t[k[1]]; }); }
  function apply() {
    var r = recent();
    groups.forEach(function (g, gi) {
      var list = g.slice();
      function node(c) { return c.closest(".fxr-card-wrap") || c; }
      if (sel.value === "name") list.sort(function (a, b) { return title(a).localeCompare(title(b), lang()); });
      if (sel.value === "recent") list.sort(function (a, b) { function p(e) { var i = r.indexOf(e.getAttribute("data-tool")); return i < 0 ? 999 : i; } return p(a) - p(b); });
      if (sel.value === "price") list.sort(function (a, b) { return num(a, ".pick-price") - num(b, ".pick-price"); });
      if (sel.value === "rating") list.sort(function (a, b) { return num(b, ".pick-rating") - num(a, ".pick-rating"); });
      list.forEach(function (el, i) {
        var m = node(el); m.parentNode.appendChild(m);
        var n = el.querySelector(".pick-rank"); if (n) n.textContent = i + 1;
      });
    });
  }
  sel.addEventListener("change", apply);
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
})();
