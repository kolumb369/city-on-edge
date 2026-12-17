(function () {
  var SKEY = "dictator_save_v2";
  var OKEY = "ua_office_v56";
  var BKEY = "ua_rate_boost_v1";
  var FACS = [
    ["police", "Поліція"],
    ["biz", "Бізнес"],
    ["civ", "Громада"],
    ["opp", "Опозиція"],
    ["army", "Армія"],
    ["mafia", "Бандити"]
  ];
  var INTRO = [
    { k: "civ", q: "ВСТУП 1/5 · Присяга: почати каденцію з відкритого звіту про бюджет чи зі спокійної промови?", yes: { t: "Відкрити реальні цифри", e: { civ: 6, opp: 6, biz: -4, budget: 0 } }, no: { t: "Спокійна промова", e: { civ: 4, biz: 3, opp: -3, budget: 0 } } },
    { k: "opp", q: "ВСТУП 2/5 · Кабінет: взяти технократів чи роздати крісла фракціям заради голосів?", yes: { t: "Технократи в уряді", e: { opp: 4, biz: 5, mafia: -4, budget: 4 } }, no: { t: "Квоти фракціям", e: { opp: 7, police: 3, budget: -4 } } },
    { k: "army", q: "ВСТУП 3/5 · Перша Ставка: резерв на FPV-дрони й РЕБ чи лишити подушку в казні?", yes: { t: "Резерв на FPV і РЕБ", e: { army: 8, civ: 4, budget: -6 } }, no: { t: "Зберегти подушку", e: { budget: 6, army: -5 } } },
    { k: "police", q: "ВСТУП 4/5 · Ревізія: раптова перевірка тендерів і кол-центрів із першого тижня?", yes: { t: "Раптова ревізія", e: { police: 6, opp: 5, mafia: -7, budget: 5 } }, no: { t: "Дати місяць на аудит", e: { biz: 4, mafia: 4, opp: -4 } } },
    { k: "biz", q: "ВСТУП 5/5 · Перший сигнал: єдині правила для заводів і партнерів на всю каденцію.", yes: { t: "Єдині правила для всіх", e: { biz: 6, opp: 5, civ: 4, mafia: -4 } }, no: { t: "Ручний режим угод", e: { biz: 4, mafia: 5, budget: 6, opp: -5 } } }
  ];
  var SHOP = [
    { id: "cars", n: "Броньований кортеж", cost: 15, rate: -2, info: "150 млн · Рейтинг -2%, Поліція +4" },
    { id: "guard", n: "Приватна охорона", cost: 22, rate: 2, info: "220 млн · Рейтинг +2%, захист слабкої сили" },
    { id: "mezhy", n: "Будинок у Межигір’ї", cost: 45, rate: -7, info: "450 млн · Рейтинг -7%, Громада -8, Бізнес +5" },
    { id: "villa", n: "Вілла за кордоном", cost: 60, rate: -9, info: "600 млн · Рейтинг -9%, запасний тил" }
  ];

  function loadG() { try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; } }
  function saveG(g) { try { localStorage.setItem(SKEY, JSON.stringify(g)); } catch (e) {} }
  function loadO(day) {
    try {
      var o = JSON.parse(localStorage.getItem(OKEY) || "null");
      if (o && !(day === 1 && o.seen > 2)) return o;
    } catch (e) {}
    return { owned: [], lastBribe: -99, bribes: 0, temp: null, seen: day || 1 };
  }
  function saveO(o) { try { localStorage.setItem(OKEY, JSON.stringify(o)); } catch (e) {} }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }

  function calcRate(g, o) {
    if (!g || !g.fac) return 52;
    var f = g.fac, avg = (f.police + f.biz + f.civ + f.opp + f.army + f.mafia) / 6;
    var boost = 0, lux = 0;
    try { boost = JSON.parse(localStorage.getItem(BKEY) || "{}").b || 0; } catch (e) {}
    SHOP.forEach(function (it) { if (o.owned.indexOf(it.id) !== -1) lux += it.rate; });
    return clamp(Math.round(avg + boost + lux));
  }

  function fmtBtn(label, b) {
    if (!b) return label + " (0)";
    return label + " (" + (b > 0 ? "+" : "") + (b * 10) + " млн)";
  }

  function applyState() {
    var g = loadG();
    if (!g || g.over) return;
    var o = loadO(g.m);
    if (o.temp && g.m > o.temp.day) {
      g.fac[o.temp.k] = clamp(g.fac[o.temp.k] - o.temp.val);
      o.temp = null;
      saveG(g);
    }
    if (o.seen !== g.m && o.owned.indexOf("guard") !== -1) {
      var low = Object.keys(g.fac).sort(function (a, b) { return g.fac[a] - g.fac[b]; })[0];
      if (g.fac[low] < 45) g.fac[low] = clamp(g.fac[low] + 1);
      saveG(g);
    }
    o.seen = g.m;
    saveO(o);

    if (g.m >= 1 && g.m <= 5) {
      var stp = INTRO[g.m - 1];
      if (!g.cur || g.cur.item.q !== stp.q) {
        g.cur = { k: stp.k, item: { q: stp.q, yes: stp.yes, no: stp.no } };
        saveG(g);
      }
      var role = document.querySelector("#activeCard .role");
      var line = document.querySelector("#activeCard .line");
      var yb = document.getElementById("yBtn");
      var nb = document.getElementById("nBtn");
      if (role) role.textContent = "ВСТУП НА ПОСАДУ · " + g.m + "/5";
      if (line) line.textContent = stp.q;
      if (yb) yb.textContent = fmtBtn(stp.yes.t, stp.yes.e.budget);
      if (nb) nb.textContent = fmtBtn(stp.no.t, stp.no.e.budget);
    }

    var sp = document.querySelectorAll("#hudNums > span");
    if (sp.length >= 3) {
      sp[1].textContent = "КАЗНА " + (g.b * 10) + " млн";
      sp[2].textContent = "СЕЙФ " + (g.s * 10) + " млн";
    }
    var pill = document.getElementById("ratePill");
    if (pill) pill.textContent = "РЕЙТИНГ ПРЕЗИДЕНТА · " + calcRate(g, o) + "%";

    var hud = document.querySelector("#stage .hud"), meters = document.getElementById("meters");
    if (hud && meters && !document.getElementById("officeBtn")) {
      var ob = document.createElement("button");
      ob.type = "button";
      ob.id = "officeBtn";
      ob.className = "gear-btn";
      ob.style.cssText = "width:100%;margin:0 0 6px;padding:6px 8px;border:1px solid rgba(216,180,90,0.55);color:#f7df99;font-weight:800;";
      ob.textContent = "КАБІНЕТ І СЕЙФ (ПОКУПКИ · ПІДКУП)";
      ob.onclick = openOffice;
      hud.insertBefore(ob, meters);
    }
  }

  function openOffice() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard"), g = loadG();
    if (!sh || !box || !g) return;
    var o = loadO(g.m);
    var cost = 25 + (o.bribes || 0) * 5;
    var wait = Math.max(0, (o.lastBribe + 10) - g.m);
    sh.hidden = false;
    box.innerHTML =
      "<h2>КАБІНЕТ І СЕЙФ · " + (g.s * 10) + " МЛН</h2>" +
      '<button type="button" class="s-btn" id="oToSafe"' + (g.b < 15 ? " disabled" : "") + ">У сейф +100 млн (треба 150 млн у казні)</button>" +
      '<button type="button" class="s-btn" id="oFromSafe"' + (g.s < 10 ? " disabled" : "") + ">Із сейфа в казну +100 млн</button>" +
      "<h2>ПІДКУП ФРАКЦІЇ НА 1 ХІД (▲16)</h2>" +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">' +
      FACS.map(function (f) {
        var dis = wait > 0 || g.b < cost;
        var lbl = wait > 0 ? f[1] + " (" + wait + " дн.)" : f[1] + " (-" + (cost * 10) + " млн)";
        return '<button type="button" class="s-btn" style="text-align:center;font-size:11px" data-bf="' + f[0] + '"' + (dis ? " disabled" : "") + ">" + lbl + "</button>";
      }).join("") +
      "</div>" +
      "<h2>ПОКУПКИ ІЗ СЕЙФА</h2>" +
      SHOP.map(function (it) {
        var has = o.owned.indexOf(it.id) !== -1;
        return '<button type="button" class="s-btn" data-sh="' + it.id + '"' + (has || g.s < it.cost ? " disabled" : "") + ">" +
          it.n + (has ? " ✓" : "") + "<br><small style='opacity:.78'>" + it.info + "</small></button>";
      }).join("") +
      '<button type="button" class="s-btn close" id="oClose">ЗАКРИТИ</button>';

    document.getElementById("oToSafe").onclick = function () {
      if (g.b >= 15) { g.b -= 10; g.s += 10; saveG(g); applyState(); openOffice(); }
    };
    document.getElementById("oFromSafe").onclick = function () {
      if (g.s >= 10) { g.s -= 10; g.b += 10; saveG(g); applyState(); openOffice(); }
    };
    box.querySelectorAll("[data-bf]").forEach(function (b) {
      b.onclick = function () {
        if (wait > 0 || g.b < cost) return;
        var fk = b.dataset.bf;
        g.b -= cost;
        g.fac[fk] = clamp(g.fac[fk] + 16);
        o.bribes = (o.bribes || 0) + 1;
        o.lastBribe = g.m;
        o.temp = { k: fk, val: 16, day: g.m };
        saveG(g); saveO(o); applyState(); openOffice();
      };
    });
    box.querySelectorAll("[data-sh]").forEach(function (b) {
      b.onclick = function () {
        var it = SHOP.find(function (x) { return x.id === b.dataset.sh; });
        if (!it || g.s < it.cost || o.owned.indexOf(it.id) !== -1) return;
        g.s -= it.cost;
        o.owned.push(it.id);
        if (it.id === "cars") g.fac.police = clamp(g.fac.police + 4);
        if (it.id === "mezhy") { g.fac.civ = clamp(g.fac.civ - 8); g.fac.biz = clamp(g.fac.biz + 5); }
        saveG(g); saveO(o); applyState(); openOffice();
      };
    });
    document.getElementById("oClose").onclick = function () { sh.hidden = true; };
  }

  document.addEventListener("click", function () {
    setTimeout(applyState, 60);
    setTimeout(applyState, 240);
  });
  window.addEventListener("load", function () {
    setTimeout(applyState, 80);
    setTimeout(applyState, 260);
  });
})();
