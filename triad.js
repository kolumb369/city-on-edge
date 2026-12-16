(function () {
  var TKEY = "ua_triad_v1";
  var SKEY = "dictator_save_v2";
  var activeTab = "cards";

  function defaultTriad() {
    return {
      bonusRate: 0,
      lastRate: 55,
      lastDay: 0,
      cd: { fest: 0, tv: 0, rebuild: 0 },
      arsenal: { fpv: 120, ppo: 40, armor: 25, missile: 15 },
      minister: "front",
      countries: [
        { id: "pl", n: "Польща", kind: "сусід", v: 68 },
        { id: "ro", n: "Румунія", kind: "сусід", v: 66 },
        { id: "sk", n: "Словаччина", kind: "сусід", v: 46 },
        { id: "hu", n: "Угорщина", kind: "сусід", v: 34 },
        { id: "md", n: "Молдова", kind: "сусід", v: 64 },
        { id: "us", n: "США", kind: "донор", v: 72 },
        { id: "eu", n: "ЄС", kind: "донор", v: 74 },
        { id: "rf", n: "РФ", kind: "тиск ворога", v: 18 },
        { id: "by", n: "Білорусь", kind: "плацдарм РФ", v: 22 }
      ],
      fronts: [
        { id: "n", n: "Північ", gen: "Ком. Півночі", hold: 74 },
        { id: "kl", n: "Харківсько-Луганський", gen: "Ком. Сходу", hold: 56 },
        { id: "dn", n: "Донецький", gen: "Ком. Центру", hold: 52 },
        { id: "sc", n: "Південь і Крим", gen: "Ком. Півдня", hold: 58 }
      ]
    };
  }
  function loadT() {
    try {
      var s = JSON.parse(localStorage.getItem(TKEY) || "null");
      if (s && s.arsenal && s.countries && s.fronts) return s;
    } catch (e) {}
    return defaultTriad();
  }
  function saveT(t) {
    try { localStorage.setItem(TKEY, JSON.stringify(t)); } catch (e) {}
  }
  function loadGame() {
    try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; }
  }
  function saveGame(g) {
    try { localStorage.setItem(SKEY, JSON.stringify(g)); } catch (e) {}
  }
  var MINISTERS = [
    { id: "front", n: "Фронтовий генерал", desc: "+15% у бою, але дорожча логістика" },
    { id: "tech", n: "Технократ-менеджер", desc: "-20% ціна FPV-дронів і ракет" },
    { id: "loyal", n: "Лояльний апаратник", desc: "Менший ризик бунту Армії та Поліції" }
  ];
  var ARMS = [
    { id: "fpv", n: "FPV-дрони", add: 60, cost: 4 },
    { id: "ppo", n: "ППО", add: 15, cost: 6 },
    { id: "armor", n: "Бронетехніка", add: 10, cost: 7 },
    { id: "missile", n: "Ракети", add: 8, cost: 8 }
  ];

  function countryStatus(v) {
    if (v >= 70) return "Союзник";
    if (v >= 45) return "Партнер";
    if (v >= 25) return "Нейтрал";
    return "Ворог";
  }
  function regionsAvg() {
    try {
      var r = JSON.parse(localStorage.getItem("ua_vert_v7") || "{}");
      var keys = Object.keys(r);
      if (!keys.length) return 56;
      var sum = 0;
      keys.forEach(function (k) { sum += r[k].rate || 56; });
      return Math.round(sum / keys.length);
    } catch (e) { return 56; }
  }
  function calcRating(g, t) {
    var fAvg = 55;
    if (g && g.fac) {
      fAvg = (g.fac.police + g.fac.biz + g.fac.civ + g.fac.opp + g.fac.army + g.fac.mafia) / 6;
    }
    var rAvg = regionsAvg();
    var frAvg = 0;
    t.fronts.forEach(function (f) { frAvg += f.hold; });
    frAvg /= t.fronts.length;
    var raw = fAvg * 0.5 + rAvg * 0.3 + frAvg * 0.2 + (t.bonusRate || 0);
    return Math.max(0, Math.min(100, Math.round(raw)));
  }
  function weakestReason(g, t) {
    var mapN = { police: "Поліція", biz: "Бізнес", civ: "Громада", opp: "Опозиція", army: "Армія", mafia: "Бандити" };
    if (g && g.fac) {
      var lowK = Object.keys(g.fac).sort(function (a, b) { return g.fac[a] - g.fac[b]; })[0];
      if (g.fac[lowK] < 45) return "Тягне вниз: низька довіра (" + mapN[lowK] + " " + g.fac[lowK] + ")";
    }
    var lowF = t.fronts.slice().sort(function (a, b) { return a.hold - b.hold; })[0];
    if (lowF && lowF.hold < 50) return "Тягне вниз: тиск на напрямку «" + lowF.n + "»";
    return "Баланс рівний: критичних просідань немає";
  }
  function stepEndTurn() {
    var g = loadGame();
    if (!g) return;
    var t = loadT();
    if (g.m === t.lastDay) return;
    t.lastRate = calcRating(g, t);
    t.lastDay = g.m;
    var ppoSave = Math.min(2, Math.floor(t.arsenal.ppo / 35));
    t.fronts.forEach(function (f) {
      f.hold = Math.max(15, Math.min(100, f.hold - 2 + ppoSave));
    });
    saveT(t);
  }
  function ensureView() {
    var v = document.getElementById("triadView");
    if (!v) {
      v = document.createElement("main");
      v.id = "triadView";
      v.hidden = true;
      document.body.appendChild(v);
    }
    return v;
  }
  function closeToCards() {
    activeTab = "cards";
    ensureView().hidden = true;
    var mv = document.getElementById("mapView");
    if (mv) mv.hidden = true;
    document.getElementById("stage").hidden = false;
    paintBar();
  }
  function renderRating(view, g, t) {
    var day = g ? g.m : 1;
    var rate = calcRating(g, t);
    var arrow = rate > t.lastRate ? "▲" : (rate < t.lastRate ? "▼" : "•");
    var acts = [
      { id: "fest", n: "Всеукраїнський фестиваль", desc: "+9% рейтингу, +6 Громада", cost: 12, cd: 12 },
      { id: "tv", n: "Велике телезвернення", desc: "+5% рейтингу, +5 Опозиція, -1 злість", cost: 6, cd: 6 },
      { id: "rebuild", n: "Програма відбудови громад", desc: "+7% рейтингу, підтримка регіонів", cost: 15, cd: 8 }
    ];
    view.innerHTML =
      '<div class="t-head"><b>ЗАГАЛЬНИЙ РЕЙТИНГ ПРЕЗИДЕНТА</b><button type="button" class="gear-btn" id="tBack">ДО КАРТОК</button></div>' +
      '<div class="t-card"><div class="t-big">' + rate + '% ' + arrow + '</div>' +
      '<div>50% сили · 30% області · 20% фронт</div>' +
      '<div style="color:#d8b45a;margin-top:4px">' + weakestReason(g, t) + '</div></div>' +
      '<div class="t-card"><b>Заходи за бюджет</b>' + acts.map(function (a) {
        var left = Math.max(0, (t.cd[a.id] || 0) - day);
        var dis = !g || g.b < a.cost || left > 0;
        var lbl = left > 0 ? "Ще " + left + " дн." : "-" + (a.cost * 10) + " млн";
        return '<div class="t-row"><div><b>' + a.n + '</b><small>' + a.desc + '</small></div>' +
          '<button type="button" class="t-btn" data-act="' + a.id + '"' + (dis ? " disabled" : "") + '>' + lbl + '</button></div>';
      }).join("") + '</div>';
    document.getElementById("tBack").onclick = closeToCards;
    view.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.onclick = function () {
        var a = acts.find(function (x) { return x.id === btn.dataset.act; });
        if (!g || !a || g.b < a.cost) return;
        g.b -= a.cost;
        t.cd[a.id] = day + a.cd;
        if (a.id === "fest") { t.bonusRate += 9; g.fac.civ = Math.min(100, g.fac.civ + 6); }
        if (a.id === "tv") {
          t.bonusRate += 5;
          g.fac.opp = Math.min(100, g.fac.opp + 5);
          if (g.rage) Object.keys(g.rage).forEach(function (k) { g.rage[k] = Math.max(0, g.rage[k] - 1); });
        }
        if (a.id === "rebuild") { t.bonusRate += 7; }
        saveGame(g); saveT(t);
        renderTab("rating");
      };
    });
  }
  function renderWorld(view, g, t) {
    var disc = t.minister === "tech" ? 0.8 : 1;
    view.innerHTML =
      '<div class="t-head"><b>СВІТ, СУСІДИ ТА АРСЕНАЛ</b><button type="button" class="gear-btn" id="tBack">ДО КАРТОК</button></div>' +
      '<div class="t-card"><b>Арсенал:</b> FPV ' + t.arsenal.fpv + ' · ППО ' + t.arsenal.ppo + ' · Броня ' + t.arsenal.armor + ' · Ракети ' + t.arsenal.missile +
      ARMS.map(function (a) {
        var c = Math.max(2, Math.round(a.cost * disc));
        return '<div class="t-row"><div><b>' + a.n + ' (+' + a.add + ')</b><small>Власне виробництво та імпорт</small></div>' +
          '<button type="button" class="t-btn" data-buy="' + a.id + '"' + (!g || g.b < c ? " disabled" : "") + '>-' + (c * 10) + ' млн</button></div>';
      }).join("") + '</div>' +
      '<div class="t-card"><b>Сусіди та ключові країни</b>' + t.countries.map(function (c, i) {
        return '<div class="t-row"><div><b>' + c.n + ' · ' + countryStatus(c.v) + ' (' + c.v + ')</b><small>' + c.kind + '</small></div>' +
          '<button type="button" class="t-btn" data-dip="' + i + '"' + (!g || g.b < 4 ? " disabled" : "") + '>Візит (-40 млн, +7)</button></div>';
      }).join("") + '</div>';
    document.getElementById("tBack").onclick = closeToCards;
    view.querySelectorAll("[data-buy]").forEach(function (b) {
      b.onclick = function () {
        var a = ARMS.find(function (x) { return x.id === b.dataset.buy; });
        var c = Math.max(2, Math.round(a.cost * disc));
        if (!g || g.b < c) return;
        g.b -= c;
        t.arsenal[a.id] += a.add;
        saveGame(g); saveT(t);
        renderTab("world");
      };
    });
    view.querySelectorAll("[data-dip]").forEach(function (b) {
      b.onclick = function () {
        if (!g || g.b < 4) return;
        g.b -= 4;
        var item = t.countries[Number(b.dataset.dip)];
        item.v = Math.min(100, item.v + 7);
        saveGame(g); saveT(t);
        renderTab("world");
      };
    });
  }
  function renderHq(view, g, t) {
    var mBonus = t.minister === "front" ? 15 : 0;
    view.innerHTML =
      '<div class="t-head"><b>СТАВКА ВЕРХОВНОГО</b><button type="button" class="gear-btn" id="tBack">ДО КАРТОК</button></div>' +
      '<div class="t-card"><b>Міністр оборони</b>' + MINISTERS.map(function (m) {
        var on = t.minister === m.id;
        return '<div class="t-row"><div><b>' + m.n + (on ? " ✓" : "") + '</b><small>' + m.desc + '</small></div>' +
          '<button type="button" class="t-btn" data-min="' + m.id + '">' + (on ? "Призначено" : "Призначити") + '</button></div>';
      }).join("") + '</div>' +
      '<div class="t-card"><b>Напрямки фронту</b> · FPV ' + t.arsenal.fpv + ' · Броня ' + t.arsenal.armor + ' · Ракети ' + t.arsenal.missile +
      t.fronts.map(function (f, i) {
        return '<div class="t-card" style="margin-top:7px;background:rgba(255,255,255,0.04)">' +
          '<b>' + f.n + '</b> · стійкість <b>' + f.hold + '%</b><br><small style="color:#bfb6a6">' + f.gen + '</small>' +
          '<div class="t-grid3">' +
            '<button type="button" class="t-btn" data-op="def:' + i + '">Оборона</button>' +
            '<button type="button" class="t-btn" data-op="wear:' + i + '">Дрони/ракети</button>' +
            '<button type="button" class="t-btn" data-op="push:' + i + '">Контрнаступ</button>' +
          '</div></div>';
      }).join("") + '</div>';
    document.getElementById("tBack").onclick = closeToCards;
    view.querySelectorAll("[data-min]").forEach(function (b) {
      b.onclick = function () {
        t.minister = b.dataset.min;
        if (g && t.minister === "loyal") {
          g.fac.police = Math.min(100, g.fac.police + 4);
          saveGame(g);
        }
        saveT(t);
        renderTab("hq");
      };
    });
    view.querySelectorAll("[data-op]").forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.op.split(":");
        var op = parts[0], fr = t.fronts[Number(parts[1])];
        if (op === "def" && t.arsenal.fpv >= 20) {
          t.arsenal.fpv -= 20;
          fr.hold = Math.min(100, fr.hold + 8);
        } else if (op === "wear" && t.arsenal.fpv >= 25 && t.arsenal.missile >= 3) {
          t.arsenal.fpv -= 25;
          t.arsenal.missile -= 3;
          fr.hold = Math.min(100, fr.hold + 12);
        } else if (op === "push" && t.arsenal.armor >= 8 && t.arsenal.fpv >= 30) {
          t.arsenal.armor -= 8;
          t.arsenal.fpv -= 30;
          var chance = Math.min(92, 48 + mBonus + Math.floor(fr.hold / 4));
          if (Math.random() * 100 <= chance) {
            fr.hold = Math.min(100, fr.hold + 16);
            t.bonusRate += 6;
          } else {
            fr.hold = Math.max(15, fr.hold - 6);
          }
        }
        saveT(t);
        renderTab("hq");
      };
    });
  }
  function renderTab(tab) {
    activeTab = tab;
    if (tab === "cards") { closeToCards(); return; }
    var mv = document.getElementById("mapView");
    if (mv) mv.hidden = true;
    document.getElementById("stage").hidden = true;
    var view = ensureView();
    view.hidden = false;
    var g = loadGame(), t = loadT();
    if (tab === "rating") renderRating(view, g, t);
    if (tab === "world") renderWorld(view, g, t);
    if (tab === "hq") renderHq(view, g, t);
    paintBar();
  }
  function paintBar() {
    var hud = document.querySelector("#stage .hud");
    if (!hud) return;
    var bar = document.getElementById("triadBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "triadBar";
      hud.appendChild(bar);
    }
    var g = loadGame(), t = loadT();
    var r = calcRating(g, t);
    var items = [
      ["cards", "КАРТКИ"],
      ["rating", "РЕЙТ. " + r + "%"],
      ["world", "СВІТ"],
      ["hq", "СТАВКА"]
    ];
    bar.innerHTML = items.map(function (it) {
      return '<button type="button" class="t-tab' + (activeTab === it[0] ? " on" : "") + '" data-tt="' + it[0] + '">' + it[1] + '</button>';
    }).join("");
    bar.querySelectorAll("[data-tt]").forEach(function (b) {
      b.onclick = function () { renderTab(b.dataset.tt); };
    });
  }
  document.addEventListener("click", function () { setTimeout(function () { stepEndTurn(); paintBar(); }, 240); });
  window.addEventListener("load", function () { setTimeout(paintBar, 220); });
})();
