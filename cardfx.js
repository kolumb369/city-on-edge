(function () {
  var QUOTES = {
    police: ["По трасах усе перекрито, чекаємо наказ.", "Матеріали на столі, рішення за вами."],
    biz: ["Час — гроші, заводи не можуть чекати.", "Дайте гарантії — бюджет отримає своє."],
    civ: ["Люди в областях чекають простої відповіді.", "Після такої ночі терпіння на межі."],
    opp: ["У залі Ради вже збирають підписи.", "Преса отримає ці цифри до вечора."],
    army: ["На напрямку гаряче, ресурс потрібен зараз.", "Бригади тримають рубіж, потрібен тил."],
    mafia: ["Тихо домовимось — зайвих питань не буде.", "У Києві та Дніпрі все має свою ціну."]
  };
  var ctx = null, lastSig = "", voiceAudio = null;

  function soundOn() {
    try { return JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}").sound !== false; }
    catch (e) { return true; }
  }

  function playPaperStamp() {
    if (!soundOn()) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctx) ctx = new Ctx();
      if (ctx.state === "suspended") ctx.resume();
      var len = Math.floor(ctx.sampleRate * 0.09);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.value = 520;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.22, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }

  function playVoiceClip(fk) {
    if (!soundOn()) return;
    try {
      if (voiceAudio) { voiceAudio.pause(); voiceAudio = null; }
      var a = new Audio("./assets/voice_" + fk + ".mp3");
      a.volume = 0.85;
      voiceAudio = a;
      a.play().catch(function () {});
    } catch (e) {}
  }

  function renderQuote() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var card = document.getElementById("activeCard");
    var body = card && card.querySelector(".card-body");
    if (!st || st.over || !st.cur || !card || !body) return;
    var fk = st.cur.k;
    var sig = st.m + ":" + fk + ":" + (st.cur.item.q || "").slice(0, 18);
    if (sig === lastSig && body.querySelector(".voice-line")) return;
    lastSig = sig;
    card.querySelectorAll(".fx-layer").forEach(function (n) { n.remove(); });
    var fx = document.createElement("div");
    fx.className = "fx-layer fx-" + fk;
    card.appendChild(fx);
    var arr = QUOTES[fk] || QUOTES.civ;
    var qEl = body.querySelector(".voice-line") || document.createElement("p");
    qEl.className = "voice-line";
    qEl.textContent = "«" + arr[Math.floor(Math.random() * arr.length)] + "»";
    var anchor = body.querySelector(".dossier-shell") || body.querySelector(".line");
    if (anchor && !qEl.parentNode) anchor.parentNode.insertBefore(qEl, anchor);
  }

  document.addEventListener("click", function (e) {
    if (e.target && (e.target.id === "yBtn" || e.target.id === "nBtn")) playPaperStamp();
    setTimeout(function () {
      var st = null;
      try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (err) {}
      renderQuote();
      if (st && st.cur && !st.over && e.target && (e.target.id === "yBtn" || e.target.id === "nBtn")) {
        playVoiceClip(st.cur.k);
      }
    }, 220);
  });
  window.addEventListener("load", function () { setTimeout(renderQuote, 220); });
})();
