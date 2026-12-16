(function () {
  var TERM = 24;
  var NAMES = {
    police: "Поліція",
    biz: "Бізнес",
    civ: "Громада",
    opp: "Опозиція",
    army: "Армія",
    mafia: "Бандити"
  };
  var MILESTONES = {
    6: "Рубіж 6/24: перша зима позаду (+8 у казну)",
    12: "Рубіж 12/24: екватор каденції (+10 у казну)",
    18: "Рубіж 18/24: фінішна пряма (+12 у казну)"
  };
  var QUESTS = [
    {
      label: "Казна ≥ 40 ще {n} х.",
      check: function (s) { return s.b >= 40; },
      rewardText: "+15 у Сейф",
      reward: function (s) { s.s += 15; }
    },
    {
      label: "Не клич Поліцію ({n} х.)",
      check: function (s, k) { return k !== "police"; },
      rewardText: "Бандити ▲12",
      reward: function (s) { s.fac.mafia = Math.min(100, s.fac.mafia + 12); }
    },
    {
      label: "Армія ≥ 50 ще {n} х.",
      check: function (s) { return s.fac.army >= 50; },
      rewardText: "+14 у Казну",
      reward: function (s) { s.b += 14; }
    },
    {
      label: "Не клич Бандитів ({n} х.)",
      check: function (s, k) { return k !== "mafia"; },
      rewardText: "Поліція ▲10, Опозиція ▲8",
      reward: function (s) {
        s.fac.police = Math.min(100, s.fac.police + 10);
        s.fac.opp = Math.min(100, s.fac.opp + 8);
      }
    }
  ];

  function liveTitle(s) {
    if (s.m <= 3) return "Новачок у кріслі";
    var minVal = Math.min.apply(null, Object.values(s.fac));
    if (minVal <= 20) return "Криза довіри";
    if (s.s >= 40) return "Мисливець за сейфом";
    var top = Object.keys(s.fac).sort(function (a, b) { return s.fac[b] - s.fac[a]; })[0];
    var map = {
      mafia: "Людина Бугра",
      army: "Улюбленець силовиків",
      police: "Куратор патрулів",
      biz: "Партнер олігархів",
      opp: "Дипломат ради",
      civ: "Народний мер"
    };
    return map[top] || "Очільник";
  }

  function pickVictory(s) {
    var vals = Object.values(s.fac);
    if (s.s >= 50) return { title: "Золотий кабінет", text: "Витримав 24 місяці й вийшов із влади з повним сейфом." };
    if (s.fac.army > 60 && s.fac.police > 60) return { title: "Залізний тил", text: "Місто стало укріпленою фортецею під контролем силовиків." };
    if (s.fac.mafia > 65 && s.fac.biz > 65) return { title: "Свій серед тіньових", text: "Формально мер, реально господар усіх схем міста." };
    if (Math.min.apply(null, vals) >= 25) return { title: "Чиста каденція", text: "Жодна із 6 сил не впала нижче 25 за всі два роки." };
    return { title: liveTitle(s), text: "Повна каденція 24 місяці пройдена на межі балансу." };
  }

  function extremes(s) {
    var keys = Object.keys(s.fac).sort(function (a, b) { return s.fac[b] - s.fac[a]; });
    return { ally: NAMES[keys[0]], foe: NAMES[keys[keys.length - 1]] };
  }

  function injectCoverGoal() {
    var h1 = document.querySelector("#cover h1");
    if (h1 && !document.getElementById("goalLine")) {
      var p = document.createElement("p");
      p.id = "goalLine";
      p.className = "goal-line";
      p.textContent = "Ціль: протримайся 24 місяці. Не дай жодній із 6 сил або казні впасти до 0. Набивай сейф і відкрий 1 із 4 фіналів.";
      h1.insertAdjacentElement("afterend", p);
    }
  }

  function syncHud(s) {
    var hud = document.getElementById("hudNums");
    if (!hud) return;
    var first = hud.querySelector("span");
    if (first) first.textContent = "МІС. " + Math.min(s.m, TERM) + "/" + TERM;
    var track = document.getElementById("termTrack");
    if (!track) {
      track = document.createElement("div");
      track.id = "termTrack";
      track.className = "term-track";
      track.innerHTML = "<i></i>";
      hud.insertAdjacentElement("afterend", track);
    }
    var pct = Math.min(100, Math.round((Math.min(s.m, TERM) / TERM) * 100));
    track.firstChild.style.width = pct + "%";
  }

  var updating = false;
  var observer = new MutationObserver(function () {
    if (updating) return;
    updating = true;
    observer.disconnect();
    try {
    injectCoverGoal();
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var stage = document.getElementById("stage");
    if (!stage || stage.hidden) return;
    var role = document.querySelector("#activeCard .role");
    var body = document.querySelector("#activeCard .card-body");
    if (raw && !raw.over) {
      syncHud(raw);
      if (role && role.textContent.indexOf("· " + liveTitle(raw)) === -1 && role.textContent !== "ФІНАЛ") {
        role.textContent += " · " + liveTitle(raw);
      }
      if (body && raw.quest && !document.getElementById("questPill")) {
        var q = QUESTS[raw.quest.id];
        var pill = document.createElement("div");
        pill.id = "questPill";
        pill.className = "quest-pill";
        pill.textContent = "Контракт: " + q.label.replace("{n}", raw.quest.left) + " → " + q.rewardText;
        body.prepend(pill);
      }
    }
    } finally {
      updating = false;
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  });

  function patchStateStep() {
    var origSet = Storage.prototype.setItem;
    if (origSet._goalPatched) return;
    var wrapped = function (key, val) {
      if (key === "dictator_save_v2") {
        try {
          var s = JSON.parse(val);
          if (s && !s.over) {
            if (MILESTONES[s.m] && (!s.seenMs || !s.seenMs[s.m])) {
              s.seenMs = s.seenMs || {};
              s.seenMs[s.m] = true;
              s.b += s.m === 6 ? 8 : (s.m === 12 ? 10 : 12);
              s.note = MILESTONES[s.m];
            }
            if (s.quest && s.lastTurn !== s.m) {
              var qObj = QUESTS[s.quest.id];
              if (qObj.check(s, s.last)) {
                s.quest.left -= 1;
                if (s.quest.left <= 0) {
                  qObj.reward(s);
                  s.note = "Контракт виконано: " + qObj.rewardText + "!";
                  s.quest = null;
                }
              } else {
                s.note = "Контракт зірвано.";
                s.quest = null;
              }
            }
            if (!s.quest && s.m >= 2 && s.m < TERM && s.m % 4 === 2 && s.lastTurn !== s.m) {
              s.quest = { id: Math.floor(Math.random() * QUESTS.length), left: 3 };
            }
            s.lastTurn = s.m;
            if (s.m > TERM) {
              var win = pickVictory(s);
              s.win = win;
              s.over = "ПЕРЕМОГА: " + win.title;
              window._lastFinal = s;
              setTimeout(renderFinalCard, 20);
            }
            val = JSON.stringify(s);
          }
        } catch (e) {}
      }
      return origSet.call(this, key, val);
    };
    wrapped._goalPatched = true;
    Storage.prototype.setItem = wrapped;
  }

  function renderFinalCard() {
    var s = window._lastFinal;
    if (!s) return;
    var ex = extremes(s);
    var body = document.querySelector("#activeCard .card-body");
    var dock = document.getElementById("dock");
    if (body && s.win) {
      body.innerHTML =
        '<div class="role win-role">ПЕРЕМОГА • ' + s.win.title + '</div>' +
        '<p class="line">' + s.win.text + '</p>' +
        '<p class="news">24/24 міс. · Сейф: ' + s.s + ' млн · Союзник: ' + ex.ally + ' · Ворог: ' + ex.foe + '</p>';
    }
    if (dock && !document.getElementById("shareBtn")) {
      dock.className = "dock single";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "shareBtn";
      btn.className = "share-btn";
      btn.textContent = "СКОПІЮВАТИ РЕЗУЛЬТАТ";
      btn.onclick = function () {
        var txt = "ДИКТАТОР: " + Math.min(s.m, TERM) + "/24 міс. • " +
          (s.win ? s.win.title : liveTitle(s)) +
          " • Сейф " + s.s + " млн • Союзник: " + ex.ally + " • Ворог: " + ex.foe;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            btn.textContent = "СКОПІЙОВАНО ДЛЯ ЧАТУ";
          });
        } else {
          btn.textContent = txt;
        }
      };
      dock.appendChild(btn);
    }
  }

  patchStateStep();
  injectCoverGoal();
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
