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
  var lastKeySig = "";

  function playFactionSound(fk) {
    try {
      var prefs = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}");
      if (prefs.sound === false) return;
      var pair = TONES[fk] ||;
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      pair.forEach(function (freq, idx) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = fk === "army" || fk === "mafia" ? "sawtooth" : "triangle";
        o.frequency.value = freq;
        var t0 = ctx.currentTime + idx * 0.09;
        g.gain.setValueAtTime(0.05, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + 0.15);
      });
    } catch (e) {}
  }

  function speakQuote(text) {
    try {
      var prefs = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}");
      if (prefs.sound === false || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ""));
      u.lang = "uk-UA";
      u.rate = 1.04;
      u.volume = 0.65;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function applyFx() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var card = document.getElementById("activeCard");
    var body = card && card.querySelector(".card-body");
    if (!st || st.over || !st.cur || !card || !body) return;
    var fk = st.cur.k;
    var sig = st.m + ":" + fk + ":" + (st.cur.item.q || "").slice(0, 20);
    if (sig === lastKeySig) return;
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
    speakQuote(quote);
  }

  document.addEventListener("click", function () { setTimeout(applyFx, 250); });
  document.addEventListener("touchend", function () { setTimeout(applyFx, 270); });
  window.addEventListener("load", function () { setTimeout(applyFx, 260); });
})();
