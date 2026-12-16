(function () {
  var QUOTES = {
    police: [
      "«По трасах усе перекрито, чекаємо наказ.»",
      "«Матеріали вже на столі, рішення за вами.»",
      "«Без санкції зверху ми людей не чіпаємо.»"
    ],
    biz: [
      "«Час — гроші, заводи не можуть чекати.»",
      "«Дайте гарантії — і бюджет отримає своє.»",
      "«Або працюємо швидко, або втратимо контракт.»"
    ],
    civ: [
      "«Люди в областях чекають простої відповіді.»",
      "«Після такої ночі терпіння вже на межі.»",
      "«Скажіть країні прямо, що буде далі.»"
    ],
    opp: [
      "«У залі Ради вже збирають підписи.»",
      "«Преса отримає ці цифри ще до вечора.»",
      "«Партнери дивляться на кожен ваш підпис.»"
    ],
    army: [
      "«На напрямку гаряче, ресурс потрібен сьогодні.»",
      "«Бригади тримають рубіж, але потрібен тил.»",
      "«Доповідь коротка: або техніка зараз, або втрати.»"
    ],
    mafia: [
      "«Тихо домовимось — і зайвих питань не буде.»",
      "«У Києві та Дніпрі всі двері мають свою ціну.»",
      "«Вирішуйте спокійно, ми вміємо чекати.»"
    ]
  };
  var TONES = {
    police:,
    biz:,
    civ:,
    opp:,
    army:,
    mafia: [165, 131]
  };
  var PITCH = { police: 0.9, biz: 0.95, civ: 1.0, opp: 1.15, army: 0.78, mafia: 0.72 };
  var audioCtx = null;
  var lastKeySig = "";

  function getCtx() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function soundOn() {
    try {
      var p = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}");
      return p.sound !== false;
    } catch (e) { return true; }
  }

  function playFactionSound(fk) {
    if (!soundOn()) return;
    try {
      var ctx = getCtx();
      if (!ctx) return;
      var pair = TONES[fk] ||;
      pair.forEach(function (freq, idx) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = fk === "army" || fk === "mafia" ? "sawtooth" : "triangle";
        o.frequency.value = freq;
        var t0 = ctx.currentTime + idx * 0.1;
        g.gain.setValueAtTime(0.11, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.19);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + 0.2);
      });
    } catch (e) {}
  }

  function speakQuote(fk, text) {
    if (!soundOn() || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ""));
      u.lang = "uk-UA";
      u.pitch = PITCH[fk] || 1.0;
      u.rate = 1.02;
      u.volume = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function applyFx(forceSpeak) {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var card = document.getElementById("activeCard");
    var body = card && card.querySelector(".card-body");
    if (!st || st.over || !st.cur || !card || !body) return;
    var fk = st.cur.k;
    var sig = st.m + ":" + fk + ":" + (st.cur.item.q || "").slice(0, 20);
    if (!forceSpeak && sig === lastKeySig && body.querySelector(".voice-line")) return;
    lastKeySig = sig;

    card.querySelectorAll(".fx-layer").forEach(function (n) { n.remove(); });
    var fx = document.createElement("div");
    fx.className = "fx-layer fx-" + fk;
    card.appendChild(fx);

    var list = QUOTES[fk] || QUOTES.civ;
    var quote = list[Math.floor(Math.random() * list.length)];
    var qEl = body.querySelector(".voice-line");
    if (!qEl) {
      qEl = document.createElement("p");
      qEl.className = "voice-line";
      var anchor = body.querySelector(".dossier-shell") || body.querySelector(".line");
      if (anchor) anchor.parentNode.insertBefore(qEl, anchor);
    }
    qEl.textContent = quote;

    playFactionSound(fk);
    speakQuote(fk, quote);
  }

  document.addEventListener("pointerdown", function () { getCtx(); }, { passive: true });
  document.addEventListener("click", function () { setTimeout(function () { applyFx(false); }, 250); });
  document.addEventListener("touchend", function () { setTimeout(function () { applyFx(false); }, 270); });
  window.addEventListener("load", function () { setTimeout(function () { applyFx(false); }, 260); });
})();
