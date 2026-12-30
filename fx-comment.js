/* Private feedback box under each tool. Nothing is shown publicly. */
(function () {
  var T = {"ar": {"title": "أرسل رأيك", "rules": "أخبرنا بالمشكلة أو بما تتمناه. لا يُنشر، ولا يقرؤه إلا صاحب الموقع. لا تكتب بيانات شخصية أو روابط.", "text": "رأيك", "send": "إرسال", "ok": "تم الإرسال. شكرًا لك.", "length": "اكتب من حرفين إلى 500 حرف.", "link": "الروابط غير مسموحة.", "contact": "بيانات الاتصال غير مسموحة.", "word": "هذه الكلمة غير مسموحة.", "repeat": "لا تكرر الحروف.", "slow": "يمكنك إرسال رأي واحد كل ساعة.", "full": "أُغلق الاستقبال اليوم.", "off": "لم يُفتح بعد."}, "ko": {"title": "의견 남기기", "rules": "불편한 점이나 바라는 기능을 적어 주세요. 공개되지 않고 운영자만 봅니다. 개인정보와 링크는 적지 마세요.", "text": "의견", "send": "보내기", "ok": "보냈습니다. 고맙습니다.", "length": "2~500자로 써 주세요.", "link": "링크는 넣을 수 없습니다.", "contact": "연락처는 넣을 수 없습니다.", "word": "사용할 수 없는 단어가 있습니다.", "repeat": "같은 글자를 반복하지 마세요.", "slow": "의견은 1시간에 한 번만 보낼 수 있습니다.", "full": "오늘은 마감됐습니다.", "off": "아직 준비 중입니다."}, "en": {"title": "Send feedback", "rules": "Tell us what is wrong or what you would like. It is not published; only the owner reads it. No personal details or links.", "text": "Your feedback", "send": "Send", "ok": "Sent. Thank you.", "length": "Use 2 to 500 characters.", "link": "Links are not allowed.", "contact": "Contact details are not allowed.", "word": "That word is not allowed.", "repeat": "Please do not repeat characters.", "slow": "You can send one note per hour.", "full": "Closed for today.", "off": "Not open yet."}, "ja": {"title": "ご意見を送る", "rules": "不便な点やほしい機能を書いてください。公開されず、運営者だけが読みます。個人情報やリンクは書かないでください。", "text": "ご意見", "send": "送信", "ok": "送信しました。ありがとうございます。", "length": "2〜500文字で入力してください。", "link": "リンクは使えません。", "contact": "連絡先は書けません。", "word": "使えない言葉があります。", "repeat": "同じ文字の繰り返しはできません。", "slow": "ご意見は1時間に1回まで送れます。", "full": "本日の受付は終了しました。", "off": "準備中です。"}, "zh": {"title": "留下意见", "rules": "请写下问题或想要的功能。不会公开，仅运营者查看。请勿填写个人信息或链接。", "text": "意见", "send": "发送", "ok": "已发送，谢谢。", "length": "请输入2到500个字。", "link": "不能包含链接。", "contact": "不能包含联系方式。", "word": "包含不允许的词语。", "repeat": "请勿重复字符。", "slow": "每小时只能发送一次意见。", "full": "今日已满。", "off": "尚未开放。"}, "hi": {"title": "अपनी राय दें", "rules": "कोई समस्या या मनचाही सुविधा लिखें। यह प्रकाशित नहीं होता, केवल संचालक पढ़ता है। निजी जानकारी या लिंक न लिखें।", "text": "आपकी राय", "send": "भेजें", "ok": "भेज दिया। धन्यवाद।", "length": "2 से 500 अक्षर लिखें।", "link": "लिंक की अनुमति नहीं।", "contact": "संपर्क विवरण की अनुमति नहीं।", "word": "यह शब्द मान्य नहीं।", "repeat": "अक्षर न दोहराएँ।", "slow": "हर घंटे केवल एक बार भेज सकते हैं।", "full": "आज के लिए बंद।", "off": "अभी शुरू नहीं हुआ।"}, "es": {"title": "Deja tu opinión", "rules": "Cuéntanos qué falla o qué te gustaría. No se publica; solo lo lee el responsable. Sin datos personales ni enlaces.", "text": "Tu opinión", "send": "Enviar", "ok": "Enviado. Gracias.", "length": "Usa de 2 a 500 caracteres.", "link": "No se permiten enlaces.", "contact": "No se permiten datos de contacto.", "word": "Esa palabra no está permitida.", "repeat": "No repitas caracteres.", "slow": "Solo puedes enviar un comentario por hora.", "full": "Cerrado por hoy.", "off": "Aún no está abierto."}};
  var main = document.querySelector("main"), foot = document.querySelector("footer"), host = document.createElement("section");
  var slot = document.getElementById("fxBoardSlot");
  if (slot) slot.appendChild(host); else if (main) main.appendChild(host); else if (foot) foot.parentNode.insertBefore(host, foot); else document.body.appendChild(host);
  var page = location.pathname.replace(/\.html$/, "").split("/").pop() || "home";
  var css = document.createElement("style");
  css.textContent = ".fxc{max-width:760px;margin:20px auto;padding:12px;box-sizing:border-box;border:1px solid var(--border,#cfd9e6);border-radius:14px;color:var(--text,inherit)}.fxc h2{font-size:16px;margin:0}" +
    ".fxc textarea{font:inherit;color:inherit;width:100%;box-sizing:border-box;padding:9px;margin-top:8px;border:1px solid var(--border,#cfd9e6);border-radius:10px;background:var(--surface,transparent)}" +
    ".fxc button{font:inherit;font-weight:700;margin-top:8px;padding:8px 18px;border:0;border-radius:10px;background:#2563eb;color:#fff;cursor:pointer}.fxc .m{color:var(--muted,#586a82);font-size:12.5px;margin:4px 0 0}.fxc .hp{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}";
  document.head.appendChild(css);
  host.className = "fxc";
  host.innerHTML = '<h2></h2><p class="m"></p><form><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><textarea name="x" rows="3" maxlength="500" required></textarea><button></button><p class="m" role="status"></p></form>';
  var f = host.querySelector("form"), msg = f.querySelector("[role=status]");
  function t() { return T[(document.documentElement.lang || "en").slice(0, 2).toLowerCase()] || T.en; }
  function paint() {
    var s = t(); host.querySelector("h2").textContent = s.title; host.querySelector("p").textContent = s.rules;
    f.x.placeholder = s.text; f.querySelector("button").textContent = s.send; msg.textContent = "";
  }
  f.onsubmit = function (ev) {
    ev.preventDefault();
    fetch("/api/board", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "post", page: page, text: f.x.value, website: f.website.value }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { var s = t(); msg.textContent = d.ok ? s.ok : (s[d.error] || s.off); if (d.ok) f.x.value = ""; })
      .catch(function () { msg.textContent = t().off; });
  };
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  paint();
})();
