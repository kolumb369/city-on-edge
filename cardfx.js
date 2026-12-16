(function () {
  var QUOTES = {
    police: [
      "По трасах усе перекрито, чекаємо наказ.",
      "Матеріали вже на столі, рішення за вами.",
      "Без санкції зверху ми людей не чіпаємо."
    ],
    biz: [
      "Час — гроші, заводи не можуть чекати.",
      "Дайте гарантії — і бюджет отримає своє.",
      "Або працюємо швидко, або втратимо контракт."
    ],
    civ: [
      "Люди в областях чекають простої відповіді.",
      "Після такої ночі терпіння вже на межі.",
      "Скажіть країні прямо, що буде далі."
    ],
    opp: [
      "У залі Ради вже збирають підписи.",
      "Преса отримає ці цифри ще до вечора.",
      "Партнери дивляться на кожен ваш підпис."
    ],
    army: [
      "На напрямку гаряче, ресурс потрібен сьогодні.",
      "Бригади тримають рубіж, але потрібен тил.",
      "Доповідь коротка: або техніка зараз, або втрати."
    ],
    mafia: [
      "Тихо домовимось — і зайвих питань не буде.",
      "У Києві та Дніпрі всі двері мають свою ціну.",
      "Вирішуйте спокійно, ми вміємо чекати."
    ]
  };
  var PITCH = {
    police: 0.9,
    biz: 0.95,
    civ: 1.0,
    opp: 1.12,
    army: 0.8,
    mafia: 0.72
  };
  var audioCtx = null;
  var lastSig = "";

  function soundOn() {
    try {
      var p = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}");
      return p.sound !== false;
    } catch (e) {
      return true;
    }
  }

  function playStampThud(fk) {
    if (!soundOn()) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = "sine";
      var base = fk === "army" || fk === "mafia" ? 98 : 132;
      o.frequency.setValueAtTime(base, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(42, audioCtx.currentTime + 0.14);
      g.gain.setValueAtTime(0.16, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.17);
    } catch (e) {}
  }

  function pickUkVoice() {
    var list = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    for (var i = 0; i < list.length; i++) {
      if ((list[i].lang || "").toLowerCase().indexOf("uk") === 0) return list[i];
    }
    return null;
  }

  function speakNow(fk, text) {
    if (!soundOn() || !window.speechSynthesis || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "uk-UA";
      var v = pickUkVoice();
      if (v) u.voice = v;
      u.pitch = PITCH[fk] || 1.0;
      u.rate = 1.0;
      u.volume = 1.0;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function renderQuote(doSpeak) {
    var st = null;
    try {
      st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null");
    } catch (e) {}
    var card = document.getElementById("activeCard");
    var body = card && card.querySelector(".card-body");
    if (!st || st.over || !st.cur || !card || !body) return "";
    var fk = st.cur.k;
    var sig = st.m + ":" + fk + ":" + (st.cur.item.q || "").slice(0, 18);
    var existing = body.querySelector(".voice-line");
    if (sig === lastSig && existing) return existing.dataset.raw || "";
    lastSig = sig;

    card.querySelectorAll(".fx-layer").forEach(function (n) { n.remove(); });
    var fx = document.createElement("div");
    fx.className = "fx-layer fx-" + fk;
    card.appendChild(fx);

    var arr = QUOTES[fk] || QUOTES.civ;
    var raw = arr[Math.floor(Math.random() * arr.length)];
    if (!existing) {
      existing = document.createElement("p");
      existing.className = "voice-line";
      var anchor = body.querySelector(".dossier-shell") || body.querySelector(".line");
      if (anchor) anchor.parentNode.insertBefore(existing, anchor);
    }
    existing.dataset.raw = raw;
    existing.textContent = "«" + raw + "»";
    existing.onclick = function (ev) {
      ev.stopPropagation();
      speakNow(fk, raw);
    };
    if (doSpeak) {
      playStampThud(fk);
      speakNow(fk, raw);
    }
    return raw;
  }

  if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = function () { pickUkVoice(); };
  }

  document.addEventListener("click", function () {
    var st = null;
    try {
      st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null");
    } catch (e) {}
    var fk = st && st.cur ? st.cur.k : "civ";
    var q = st && st.cur && st.cur.item ? st.cur.item.q : "";
    playStampThud(fk);
    if (q) speakNow(fk, q);
    setTimeout(function () { renderQuote(false); }, 230);
  });

  window.addEventListener("load", function () {
    setTimeout(function () { renderQuote(false); }, 220);
  });
})();
