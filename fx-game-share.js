/* 1004fix — fx-game-share.js
 * 📤 "Share Result" button + 1-line share tip for the 3 mini games (2048 · reaction · snake).
 * - 6 languages (ko / en / ja / zh / hi / es); follows <html lang> set by each page's
 *   own language switcher (localStorage fix_lang) and re-renders on switch.
 * - Mobile / supported browsers: navigator.share({ title, text, url }) → native share sheet
 *   (KakaoTalk, SMS, LINE, WhatsApp, X …). Otherwise — or if share is cancelled / fails —
 *   copies the full message with navigator.clipboard.writeText (textarea fallback) and
 *   shows a toast: "복사 완료! 카톡·SNS에 붙여 넣으세요".
 * - Vanilla JS. No network calls, no tracking, no PII, no UTM. Light/dark via page CSS vars.
 *
 * Usage (from a game page's inline script, before this deferred script runs):
 *   window.FX_GAME_SHARE_CFG = {
 *     game: "2048" | "reaction" | "snake",
 *     getState: function () { return { ... }; }   // live game values
 *   };
 *   2048     → { score, best, tile }
 *   reaction → { avg, best }            (avg = last test average in ms or null)
 *   snake    → { score, best, over }    (over = true on the Game Over screen)
 */
(function () {
  "use strict";

  var URLS = {
    "2048": "https://1004fix.pages.dev/games/2048",
    reaction: "https://1004fix.pages.dev/games/reaction",
    snake: "https://1004fix.pages.dev/games/snake"
  };

  var UI = {
    ko: {
      btn: "결과 공유",
      tip: "카톡·문자·SNS로 친구랑 대결!",
      copied: "복사 완료! 카톡·SNS에 붙여 넣으세요",
      copyFail: "복사에 실패했어요. 길게 눌러 직접 복사해 주세요.",
      t_2048: "Fix 2048", t_reaction: "Fix 반응속도", t_snake: "Fix 스네이크",
      m_2048: "🎮 Fix 2048 | 점수 {score} · 최고 {best} · 최고 타일 {tile} — 나보다 높게 깨 볼래요?",
      m_reaction: "⚡ Fix 반응속도 | {avg}s! · 최고 {best}s — 나보다 빠를 수 있어?",
      m_reactionBest: "⚡ Fix 반응속도 | 최고 {best}s — 나보다 빠를 수 있어?",
      m_reactionNo: "⚡ Fix 반응속도 — 나보다 빠를 수 있어?",
      m_snake: "🐍 Fix 스네이크 | 점수 {score} · 최고 {best} — 도전!"
    },
    ar: {"btn": "📤 مشاركة النتيجة", "tip": "الصقها في أي محادثة وتحدَّ صديقك!", "copied": "تم النسخ! الصقها في محادثتك", "copyFail": "تعذّر النسخ. اضغط مطولًا للنسخ يدويًا.", "t_2048": "Fix 2048", "t_reaction": "اختبار الاستجابة", "t_snake": "ثعبان Fix", "m_2048": "🎮 Fix 2048 | النقاط {score} · الأفضل {best} · أعلى مربع {tile} — هل تتفوق علي؟", "m_reaction": "⚡ الاستجابة | {avg} مللي ثانية · الأفضل {best} — هل أنت أسرع؟", "m_reactionBest": "⚡ الاستجابة | الأفضل {best} مللي ثانية — هل أنت أسرع؟", "m_reactionNo": "⚡ اختبار الاستجابة — هل أنت أسرع مني؟", "m_snake": "🐍 الثعبان | النقاط {score} · الأفضل {best} — تحدَّني!"},
    en: {
      btn: "Share Result",
      tip: "Challenge a friend by chat, SMS or SNS!",
      copied: "Copied! Paste it into KakaoTalk, SMS or SNS",
      copyFail: "Copy failed. Press and hold to copy it manually.",
      t_2048: "Fix 2048", t_reaction: "Fix Reaction Test", t_snake: "Fix Snake",
      m_2048: "🎮 Fix 2048 | Score {score} · Best {best} · Top tile {tile} — Can you beat that?",
      m_reaction: "⚡ Fix Reaction | {avg}s! · Best {best}s — Can you be faster than me?",
      m_reactionBest: "⚡ Fix Reaction | Best {best}s — Can you be faster than me?",
      m_reactionNo: "⚡ Fix Reaction — Can you be faster than me?",
      m_snake: "🐍 Fix Snake | Score {score} · Best {best} — Beat it!"
    },
    ja: {
      btn: "結果をシェア",
      tip: "チャット・SMS・SNSで友だちと勝負！",
      copied: "コピー完了！カカオトーク・SNSに貼り付けてください",
      copyFail: "コピーに失敗しました。長押しで手動コピーしてください。",
      t_2048: "Fix 2048", t_reaction: "Fix 反応速度テスト", t_snake: "Fix スネーク",
      m_2048: "🎮 Fix 2048 | スコア {score} · ベスト {best} · 最高タイル {tile} — 私より高くクリアできる？",
      m_reaction: "⚡ Fix 反応速度 | {avg}s! · ベスト {best}s — 私より速くなれる？",
      m_reactionBest: "⚡ Fix 反応速度 | ベスト {best}s — 私より速くなれる？",
      m_reactionNo: "⚡ Fix 反応速度 — 私より速くなれる？",
      m_snake: "🐍 Fix スネーク | スコア {score} · ベスト {best} — 挑戦しよう！"
    },
    zh: {
      btn: "分享结果",
      tip: "发到聊天、短信或社交平台比一比！",
      copied: "已复制！粘贴到 KakaoTalk·短信·社交平台分享吧",
      copyFail: "复制失败，请长按手动复制。",
      t_2048: "Fix 2048", t_reaction: "Fix 反应速度测试", t_snake: "Fix 贪吃蛇",
      m_2048: "🎮 Fix 2048 | 得分 {score} · 最高 {best} · 最大方块 {tile} — 敢不敢超过我？",
      m_reaction: "⚡ Fix 反应速度 | {avg}s! · 最高 {best}s — 你能比我更快吗？",
      m_reactionBest: "⚡ Fix 反应速度 | 最高 {best}s — 你能比我更快吗？",
      m_reactionNo: "⚡ Fix 反应速度 — 你能比我更快吗？",
      m_snake: "🐍 Fix 贪吃蛇 | 得分 {score} · 最高 {best} — 来挑战！"
    },
    hi: {
      btn: "रिज़ल्ट शेयर करें",
      tip: "चैट, SMS या SNS से चुनौती दें!",
      copied: "कॉपी हो गया! KakaoTalk·SNS पर पेस्ट कीजिए",
      copyFail: "कॉपी नहीं हुआ। देर तक दबाकर खुद कॉपी कीजिए।",
      t_2048: "Fix 2048", t_reaction: "Fix रिएक्शन टेस्ट", t_snake: "Fix स्नेक",
      m_2048: "🎮 Fix 2048 | स्कोर {score} · सर्वश्रेष्ठ {best} · सबसे बड़ी टाइल {tile} — मुझसे ज़्यादा बना सकते हो?",
      m_reaction: "⚡ Fix रिएक्शन | {avg}s! · सर्वश्रेष्ठ {best}s — मुझसे तेज़ हो सकते हो?",
      m_reactionBest: "⚡ Fix रिएक्शन | सर्वश्रेष्ठ {best}s — मुझसे तेज़ हो सकते हो?",
      m_reactionNo: "⚡ Fix रिएक्शन — मुझसे तेज़ हो सकते हो?",
      m_snake: "🐍 Fix स्नेक | स्कोर {score} · सर्वश्रेष्ठ {best} — चुनौती स्वीकारो!"
    },
    es: {
      btn: "Compartir",
      tip: "¡Reta por chat, SMS o redes!",
      copied: "¡Copiado! Pégalo en KakaoTalk o redes sociales",
      copyFail: "No se pudo copiar. Mantén pulsado para copiar a mano.",
      t_2048: "Fix 2048", t_reaction: "Fix Test de reacción", t_snake: "Fix Serpiente",
      m_2048: "🎮 Fix 2048 | Puntos {score} · Récord {best} · Ficha máxima {tile} — ¿Puedes superarme?",
      m_reaction: "⚡ Fix Reacción | ¡{avg}s! · Récord {best}s — ¿Puedes ser más rápido?",
      m_reactionBest: "⚡ Fix Reacción | Récord {best}s — ¿Puedes ser más rápido?",
      m_reactionNo: "⚡ Fix Reacción — ¿Puedes ser más rápido?",
      m_snake: "🐍 Fix Serpiente | Puntos {score} · Récord {best} — ¡Atrévete!"
    }
  };

  var CSS = [
    ".fx-share-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-family:inherit;font-weight:800;font-size:13.5px;line-height:1.2;padding:10px 18px;border-radius:12px;cursor:pointer;white-space:nowrap;background:var(--accent,#2563eb);color:var(--accent-ink,#fff);border:1px solid var(--accent,#2563eb);box-shadow:0 4px 12px rgba(37,99,235,.18);transition:filter .12s ease,transform .12s ease;-webkit-tap-highlight-color:transparent}",
    ".fx-share-btn:hover{filter:brightness(1.06)}",
    ".fx-share-btn:active{transform:translateY(1px)}",
    ".fx-share-btn:focus-visible{outline:2px solid var(--accent,#2563eb);outline-offset:2px}",
    ".fx-share-btn.fx-share-ghost{background:var(--surface,#fff);color:var(--text,#0f172a);border-color:var(--border-strong,#cfd9e6);box-shadow:none}",
    ".fx-share-btn[hidden]{display:none}",
    ".fx-share-bar{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 8px;width:min(94vw,460px)}.fx-share-bar .fx-share-btn{flex:0 0 auto}",
    ".fx-share-bar .fx-share-btn{border-radius:999px;padding:9px 20px}",
    ".fx-share-tip{margin:0;min-width:0;text-align:left;font-size:13px;line-height:1.35;color:var(--muted,#586a82)}",
    ".overlay .fx-share-btn{margin-top:4px}",
    "#fxShareToast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,16px);z-index:9999;max-width:calc(100vw - 32px);padding:11px 18px;border-radius:999px;background:var(--text,#0f172a);color:var(--bg,#fff);font-family:system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,\"Noto Sans KR\",\"Malgun Gothic\",Arial,sans-serif;font-size:13px;font-weight:700;line-height:1.35;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease}",
    "#fxShareToast.fx-on{opacity:1;transform:translate(-50%,0)}"
  ].join("");

  var S = { cfg: null, lang: "ko", barBtn: null, barTip: null, ovBtn: null, resBtn: null, overlay: null, toastTimer: null, inited: false };

  /* ---------- language ---------- */
  function normLang(v) {
    var l = String(v || "").toLowerCase().trim();
    if (l === "cn") l = "zh";
    l = l.split("-")[0];
    return UI[l] ? l : "";
  }
  function curLang() {
    var l = normLang(document.documentElement.getAttribute("lang"));
    if (l) return l;
    try { l = normLang(window.localStorage.getItem("fix_lang")); } catch (e) {}
    return l || "ko";
  }
  function U() { return UI[S.lang] || UI.en; }

  // 직접 그린 일반 공유 기호(점 세 개). 다른 회사 로고는 쓰지 않습니다.
  var ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.7 10.5l6.6-4M8.7 13.5l6.6 4"/></svg>';
  function applyLang() {
    S.lang = curLang();
    var u = U();
    var btns = [S.barBtn, S.ovBtn, S.resBtn];
    for (var i = 0; i < btns.length; i++) {
      if (!btns[i]) continue;
      btns[i].innerHTML = ICON;
      btns[i].appendChild(document.createTextNode(u.btn));
      btns[i].setAttribute("aria-label", u.btn);
    }
    if (S.barTip) S.barTip.textContent = u.tip;
  }

  /* ---------- helpers ---------- */
  function addCss() {
    if (document.getElementById("fx-share-css")) return;
    var st = document.createElement("style");
    st.id = "fx-share-css";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function getStateSafe() {
    try { return (S.cfg && S.cfg.getState && S.cfg.getState()) || {}; } catch (e) { return {}; }
  }

  function secs(n) { var v = Number(n); return isFinite(v) ? (v / 1000).toFixed(3) : "0.000"; }
  function fmt(n) {
    var v = Number(n);
    if (!isFinite(v)) return "0";
    try { return v.toLocaleString("en-US"); } catch (e) { return String(v); }
  }

  function buildMessage(st) {
    var u = U();
    var g = S.cfg.game;
    var text;
    if (g === "2048") {
      text = u.m_2048
        .replace("{score}", fmt(st.score))
        .replace("{best}", fmt(st.best))
        .replace("{tile}", fmt(st.tile));
    } else if (g === "reaction") {
      if (st.avg != null) {
        var best = (st.best != null) ? st.best : st.avg;
        text = u.m_reaction.replace("{avg}", secs(st.avg)).replace("{best}", secs(best));
      } else if (st.best != null) {
        text = u.m_reactionBest.replace("{best}", secs(st.best));
      } else {
        text = u.m_reactionNo;
      }
    } else {
      text = u.m_snake
        .replace("{score}", fmt(st.score))
        .replace("{best}", fmt(st.best));
    }
    return { title: u["t_" + g] || "Fix", text: text, url: URLS[g] + (/[?&]room=[a-z0-9]{6}(&|$)/.test(location.search) ? location.search : "") };
  }

  /* ---------- toast ---------- */
  function showToast(msg) {
    var el = document.getElementById("fxShareToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "fxShareToast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("fx-on");
    if (S.toastTimer) clearTimeout(S.toastTimer);
    S.toastTimer = setTimeout(function () { el.classList.remove("fx-on"); }, 2800);
  }

  /* ---------- copy fallback ---------- */
  function copyText(text) {
    var u = U();
    function done(ok) { showToast(ok ? u.copied : u.copyFail); }
    function fallback() {
      var ok = false;
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.left = "0";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try { ta.setSelectionRange(0, text.length); } catch (e) {}
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) { ok = false; }
      done(ok);
    }
    var nav = window.navigator || {};
    if (nav.clipboard && typeof nav.clipboard.writeText === "function") {
      try {
        nav.clipboard.writeText(text).then(function () { done(true); }, fallback);
        return;
      } catch (e) {}
    }
    fallback();
  }

  /* ---------- share ---------- */
  function onShareClick(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (!S.cfg) return;
    var p = buildMessage(getStateSafe());
    var full = p.text + " " + p.url;
    var nav = window.navigator || {};
    if (typeof nav.share === "function") {
      var data = { title: p.title, text: p.text, url: p.url };
      var can = true;
      try { if (typeof nav.canShare === "function" && !nav.canShare(data)) can = false; } catch (e) {}
      if (can) {
        try {
          var pr = nav.share(data);
          if (pr && typeof pr.catch === "function") {
            pr.catch(function () { copyText(full); });
          }
          return;
        } catch (e) { /* fall through to clipboard */ }
      }
    }
    copyText(full);
  }

  function makeBtn(id, ghost) {
    var b = document.createElement("button");
    b.type = "button";
    b.id = id;
    b.className = "fx-share-btn" + (ghost ? " fx-share-ghost" : "");
    b.addEventListener("click", onShareClick);
    return b;
  }

  /* ---------- DOM mounts ---------- */
  function mountBar(anchorSel) {
    var anchor = document.querySelector(anchorSel);
    if (!anchor || !anchor.parentNode) return;
    if (document.getElementById("fxShareBar")) return;
    var bar = document.createElement("div");
    bar.id = "fxShareBar";
    bar.className = "fx-share-bar";
    var btn = makeBtn("fxShareBtn", false);
    var tip = document.createElement("p");
    tip.id = "fxShareTip";
    tip.className = "fx-share-tip";
    bar.appendChild(btn);
    bar.appendChild(tip);
    anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    S.barBtn = btn;
    S.barTip = tip;
  }

  function mountOverlayBtn() {
    var overlay = document.getElementById("overlay");
    if (!overlay) return;
    var host = overlay.querySelector(".ov-actions") || overlay;
    var btn = makeBtn("fxShareOvBtn", true);
    btn.hidden = true;
    host.appendChild(btn);
    S.ovBtn = btn;
    S.overlay = overlay;
    syncOverlay();
    try {
      new MutationObserver(function () { syncOverlay(); }).observe(overlay, {
        attributes: true, attributeFilter: ["hidden"]
      });
    } catch (e) {}
  }

  function syncOverlay() {
    if (!S.ovBtn || !S.overlay) return;
    var vis = !S.overlay.hidden;
    if (vis && S.cfg.game === "snake") {
      vis = !!getStateSafe().over;
    }
    S.ovBtn.hidden = !vis;
  }

  function mountResultBtn() {
    var actions = document.querySelector(".result-actions");
    if (!actions) return;
    var btn = makeBtn("fxShareResBtn", true);
    actions.appendChild(btn);
    S.resBtn = btn;
  }

  /* ---------- init ---------- */
  function init() {
    if (S.inited) return;
    var cfg = window.FX_GAME_SHARE_CFG;
    if (!cfg || !URLS[cfg.game] || typeof cfg.getState !== "function") return;
    S.inited = true;
    S.cfg = cfg;
    addCss();
    if (cfg.game === "2048") {
      mountBar(".scorebar");
      mountOverlayBtn();
    } else if (cfg.game === "reaction") {
      mountBar(".stats");
      mountResultBtn();
    } else if (cfg.game === "snake") {
      mountBar(".scorebar");
      mountOverlayBtn();
    }
    applyLang();
    try {
      new MutationObserver(function () { applyLang(); }).observe(document.documentElement, {
        attributes: true, attributeFilter: ["lang"]
      });
    } catch (e) {}
    document.addEventListener("click", function (ev) {
      var t = ev.target;
      while (t && t !== document) {
        if (t.id === "langSwitch" || (t.classList && t.classList.contains("lang-switch"))) {
          window.setTimeout(applyLang, 0);
          return;
        }
        t = t.parentNode;
      }
    }, true);
    window.addEventListener("storage", function (ev) {
      if (!ev || ev.key === "fix_lang") applyLang();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.FxGameShare = {
    version: "1.0",
    refresh: function () { applyLang(); syncOverlay(); },
    share: onShareClick
  };
})();
