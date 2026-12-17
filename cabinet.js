(function () {
  var SKEY = "dictator_save_v2";
  var CKEY = "ua_cabinet_v1";
  var BKEY = "ua_rate_boost_v1";

  var INTRO = [
    {
      k: "civ",
      q: "ВСТУП 1/5 · Присяга: почати каденцію з відкритого звіту про дірки в бюджеті чи зі спокійної промови?",
      yes: { t: "Відкрити реальні цифри", e: { civ: 6, opp: 6, biz: -4, budget: 0 } },
      no: { t: "Спокійна промова", e: { civ: 4, biz: 3, opp: -3, budget: 0 } }
    },
    {
      k: "opp",
      q: "ВСТУП 2/5 · Кабінет: взяти в уряд жорстких технократів чи роздати крісла фракціям заради голосів?",
      yes: { t: "Технократи в уряді", e: { opp: 4, biz: 5, mafia: -4, budget: 4 } },
      no: { t: "Квоти фракціям", e: { opp: 7, police: 3, budget: -4 } }
    },
    {
      k: "army",
      q: "ВСТУП 3/5 · Перша Ставка: одразу спрямувати резерв на FPV-дрони й РЕБ чи лишити подушку в казні?",
      yes: { t: "Резерв на FPV і РЕБ", e: { army: 8, civ: 4, budget: -6 } },
      no: { t: "Зберегти подушку", e: { budget: 6, army: -5 } }
    },
    {
      k: "police",
      q: "ВСТУП 4/5 · Ревізія: запустити раптову перевірку тендерів і кол-центрів із першого тижня?",
      yes: { t: "Раптова ревізія", e: { police: 6, opp: 5, mafia: -7, budget: 5 } },
      no: { t: "Дати місяць на аудит", e: { biz: 4, mafia: 4, opp: -4 } }
    },
    {
      k: "biz",
      q: "ВСТУП 5/5 · Перший сигнал: зафіксувати прості правила для заводів і партнерів на всю каденцію.",
      yes: { t: "Єдині правила для всіх", e: { biz: 6, opp: 5, civ: 4, mafia: -4 } },
      no: { t: "Ручний режим домовленостей", e: { biz: 4, mafia: 5, budget: 6, opp: -5 } }
    }
  ];

  var ITEMS = [
    { id: "cars", n: "Броньований кортеж", cost: 15, rate: -2, desc: "Сейф -150 млн · Рейтинг -2% · Поліція +4" },
    { id: "guard", n: "Приватна охорона", cost: 22, rate: 2, desc: "Сейф -220 млн · Рейтинг +2% · пом’якшує падіння сил" },
    { id: "mezhy", n: "Будинок у Межигір’ї", cost: 45, rate: -7, desc: "Сейф -450 млн · Рейтинг -7% · Громада -8, Бізнес +5" },
    { id: "villa", n: "Вілла за кордоном", cost: 60, rate: -9, desc: "Сейф -600 млн · Рейтинг -9% · запасний тил" }
  ];

  function loadG() {
    try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; }
  }
  function saveG(g) {
    try { localStorage.setItem(SKEY, JSON.stringify(g)); } catch (e) {}
  }
  function loadC(day) {
    try {
      var c = JSON.parse(localStorage.getItem(CKEY) || "null");
      if (c && !(day === 1 && c.daySeen > 2)) return c;
    } catch (e) {}
    return { owned: [], lastBribe: -99, bribes: 0, temp: null, daySeen: day || 1 };
  }
  function saveC(c) {
    try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e) {}
  }
  function clamp(x) { return Math.max(0, Math.min(100, x)); }

  function calcHonestRate(g, c) {
    if (!g || !g.fac) return 52;
    var f = g.fac;
    var avg = (f.police + f.biz + f.civ + f.opp + f.army + f.mafia) / 6;
    var boost = 0;
    try { boost = JSON.parse(localStorage.getItem(BKEY) || "{}").b || 0; } catch (e) {}
    var lux = 0;
    ITEMS.forEach(function (it) { if (c.owned.indexOf(it.id) !== -1) lux += it.rate; });
    return Math.max(0, Math.min(100, Math.round(avg + boost + lux)));
  }

  function syncTurn() {
    var g = loadG();
    if (!g || g.over) return;
    var c = loadC(g.m);
    if (c.temp && g.m > c.temp.day) {
      g.fac[c.temp.k] = clamp(g.fac[c.temp.k] - c.temp.val);
      g.note = "Дія підкупу завершилась: " + c.temp.k.toUpperCase() + " -" + c.temp.val + ".";
      c.temp = null;
      saveG(g);
    }
    if (c.daySeen !== g.m && c.owned.indexOf("guard") !== -1) {
      var lowK = Object.keys(g.fac).sort(function (a, b) { return g.fac[a] - g.fac[b]; })[0];
      if (g.fac[lowK] < 45) g.fac[lowK] = clamp(g.fac[lowK] + 1);
      saveG(g);
    }
    c.daySeen = g.m;
    if (g.m >= 1 && g.m <= 5) {
      var step = INTRO[g.m - 1];
      if (!g.cur || g.cur.item.q !== step.q) {
        g.cur = { k: step.k, item: { q: step.q, yes: step.yes, no: step.no } };
        saveG(g);
        var line = document.querySelector("#activeCard .line");
        var role = document.querySelector("#activeCard .role");
        var yb = document.getElementById("yBtn");
        var nb = document.getElementById("nBtn");
        if (line) line.textContent = step.q;
        if (role) role.textContent = "ІНАВГУРАЦІЯ · ДЕНЬ " + g.m + "/5";
        if (yb) yb.textContent = step.yes.t + " (" + (step.yes.e.budget ? (step.yes.e.budget > 0 ? "+" : "") + (step.yes.e.budget * 10) + " млн" : "0") + ")";
        if (nb) nb.textContent = step.no.t + " (" + (step.no.e.budget ? (step.no.e.budget > 0 ? "+" : "") + (step.no.e.budget * 10) + " млн" : "0") + ")";
      }
    }
    saveC(c);
    var pill = document.getElementById("ratePill");
    if (pill) pill.textContent = "РЕЙТИНГ ПРЕЗИДЕНТА · " + calcHonestRate(g, c) + "%";
  }

  function openShop() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard");
    var g = loadG();
    if (!sh || !box || !g) return;
    var c = loadC(g.m);
    sh.hidden = false;
    box.innerHTML =
      "<h2>ОСОБИСТИЙ СЕЙФ · " + (g.s * 10) + " МЛН</h2>" +
      ITEMS.map(function (it) {
        var has = c.owned.indexOf(it.id) !== -1;
        var dis = has || g.s < it.cost;
        return '<button type="button" class="s-btn" data-buyx="' + it.id + '"' + (dis ? " disabled" : "") + ">" +
          it.n + (has ? " (куплено)" : "") + "<br><small style='opacity:.78'>" + it.desc + "</small></button>";
      }).join("") +
      '<button type="button" class="s-btn close" id="shopBack">НАЗАД</button>';
    box.querySelectorAll("[data-buyx]").forEach(function (btn) {
      btn.onclick = function () {
        var it = ITEMS.find(function (x) { return x.id === btn.dataset.buyx; });
        if (!it || g.s < it.cost || c.owned.indexOf(it.id) !== -1) return;
        g.s -= it.cost;
        c.owned.push(it.id);
        if (it.id === "cars") g.fac.police = clamp(g.fac.police + 4);
        if (it.id === "mezhy") {
          g.fac.civ = clamp(g.fac.civ - 8);
          g.fac.biz = clamp(g.fac.biz + 5);
        }
        g.note = "Покупка із сейфа: " + it.n + " (-" + (it.cost * 10) + " млн).";
        saveG(g);
        saveC(c);
        syncTurn();
        openShop();
      };
    });
    document.getElementById("shopBack").onclick = function () { sh.hidden = true; };
  }

  function patchMenu() {
    var box = document.getElementById("sheetCard");
    var g = loadG();
    if (!box || !g) return;
    var c = loadC(g.m);
    var toSafe = document.getElementById("sToSafe");
    var fromSafe = document.getElementById("sFromSafe");
    var bribe = document.getElementById("sBribe");

    if (toSafe) {
      toSafe.textContent = "У сейф +100 млн (треба 150 млн у казні)";
      toSafe.onclick = function () {
        if (g.b >= 15) {
          g.b -= 10;
          g.s += 10;
          g.note = "У сейф перекладено 100 млн.";
          saveG(g);
          patchMenu();
        }
      };
    }
    if (fromSafe) {
      fromSafe.textContent = "Із сейфа в казну +100 млн (сейф: " + (g.s * 10) + " млн)";
      fromSafe.onclick = function () {
        if (g.s >= 10) {
          g.s -= 10;
          g.b += 10;
          g.note = "Із сейфа повернуто 100 млн у казну.";
          saveG(g);
          patchMenu();
        }
      };
    }
    if (bribe) {
      var cost = 25 + (c.bribes || 0) * 5;
      var wait = Math.max(0, (c.lastBribe + 10) - g.m);
      bribe.textContent = wait > 0
        ? "Підкуп (ще " + wait + " дн. перезарядки)"
        : "Підкуп на 1 хід (-" + (cost * 10) + " млн, ▲16)";
      bribe.disabled = wait > 0 || g.b < cost;
      bribe.onclick = function () {
        if (wait > 0 || g.b < cost) return;
        var lowK = Object.keys(g.fac).sort(function (a, b) { return g.fac[a] - g.fac[b]; })[0];
        g.b -= cost;
        g.fac[lowK] = clamp(g.fac[lowK] + 16);
        c.bribes = (c.bribes || 0) + 1;
        c.lastBribe = g.m;
        c.temp = { k: lowK, val: 16, day: g.m };
        g.note = "Тимчасовий підкуп (-" + (cost * 10) + " млн): " + lowK.toUpperCase() + " ▲16 на 1 хід.";
        saveG(g);
        saveC(c);
        syncTurn();
        patchMenu();
      };
    }
    var closeBtn = document.getElementById("sClose");
    if (closeBtn && !document.getElementById("openSafeShop")) {
      var sb = document.createElement("button");
      sb.type = "button";
      sb.id = "openSafeShop";
      sb.className = "s-btn";
      sb.style.color = "#f7df99";
      sb.textContent = "Покупки із сейфа (Межигір’я, вілла, авто, охорона)";
      sb.onclick = openShop;
      box.insertBefore(sb, closeBtn);
    }
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "menuBtn") setTimeout(patchMenu, 30);
    setTimeout(syncTurn, 240);
  });
  window.addEventListener("load", function () { setTimeout(syncTurn, 220); });
})();
