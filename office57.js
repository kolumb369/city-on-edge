(function () {
  var SF_SVG = {
    watch: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><circle cx="12" cy="12" r="6"/><path d="M12 9v3l2 1.5M9.5 3h5M9.5 21h5"/></svg>',
    cars: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M3 14l2-5h14l2 5v4h-2v-2H5v2H3v-4z"/><circle cx="7.5" cy="14.5" r="1.2"/><circle cx="16.5" cy="14.5" r="1.2"/></svg>',
    guard: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/></svg>',
    media: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M10 10l5 2-5 2v-4z"/></svg>',
    yacht: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M3 16l2 3h14l2-3H3zm9-11v11m0-11l6 8h-6"/></svg>',
    mezhy: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M3 11l9-7 9 7v9H3v-9zm6 9v-6h6v6"/></svg>',
    jet: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M3 15l18-6-5 11-3-5-10 0z"/></svg>',
    villa: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M4 12l8-6 8 6v8H4v-8zm10 8v-5h4v5"/></svg>',
    law: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8"><path d="M6 4h11a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 4h6m-6 4h6m-6 4h4"/></svg>'
  };
  var SKEY = "dictator_save_v2";
  var OKEY = "ua_office_v57";
  var BKEY = "ua_rate_boost_v1";
  var sfTab = "shop";
  var pending = null;

  var FINALS = {
    "Поліція": "Керівництво Нацполіції заблокувало урядовий квартал у Києві та перекрило виїзди з областей — президенту довелося скласти повноваження.",
    "Бізнес": "Найбільші промислові групи зупинили заводи, заморозили податки й обвалили розрахунки в країні — кабінет втратив керованість і пішов у відставку.",
    "Громада": "Сотні тисяч громадян вийшли на площі в усіх областях України з вимогою негайного перезавантаження влади — президент покинув посаду.",
    "Опозиц.": "Опозиція зібрала голоси у Верховній Раді, запустила процедуру імпічменту й заблокувала підпис указів — президенту довелося піти з посади.",
    "Армія": "Командування гарнізонів узяло під охорону вузли зв’язку та штаби по країні через зрив забезпечення — владу передано тимчасовій раді.",
    "Бандити": "Бандити почали хаос у всіх областях та масово грабувати склади, траси й підприємства — держава втратила контроль, президент покинув кабінет.",
    "Казна": "Державна казна спорожніла до нуля: зупинилися виплати бюджетникам, енергетикам і постачання війську — уряд оголосив дефолт і відставку."
  };
  var FACS = [
    ["police", "Поліція"], ["biz", "Бізнес"], ["civ", "Громада"],
    ["opp", "Опозиція"], ["army", "Армія"], ["mafia", "Бандити"]
  ];
  var INTRO = [
    { k: "civ", q: "ВСТУП 1/5 · Присяга: почати каденцію з відкритого звіту про бюджет чи зі спокійної промови?", yes: { t: "Відкрити реальні цифри", e: { civ: 6, opp: 6, biz: -4, budget: 0 } }, no: { t: "Спокійна промова", e: { civ: 4, biz: 3, opp: -3, budget: 0 } } },
    { k: "opp", q: "ВСТУП 2/5 · Кабінет: взяти технократів чи роздати крісла фракціям заради голосів?", yes: { t: "Технократи в уряді", e: { opp: 4, biz: 5, mafia: -4, budget: 4 } }, no: { t: "Квоти фракціям", e: { opp: 7, police: 3, budget: -4 } } },
    { k: "army", q: "ВСТУП 3/5 · Перша Ставка: резерв на FPV-дрони й РЕБ чи лишити подушку в казні?", yes: { t: "Резерв на FPV і РЕБ", e: { army: 8, civ: 4, budget: -6 } }, no: { t: "Зберегти подушку", e: { budget: 6, army: -5 } } },
    { k: "police", q: "ВСТУП 4/5 · Ревізія: раптова перевірка тендерів і кол-центрів із першого тижня?", yes: { t: "Раптова ревізія", e: { police: 6, opp: 5, mafia: -7, budget: 5 } }, no: { t: "Дати місяць на аудит", e: { biz: 4, mafia: 4, opp: -4 } } },
    { k: "biz", q: "ВСТУП 5/5 · Перший сигнал: єдині правила для заводів і партнерів на всю каденцію.", yes: { t: "Єдині правила для всіх", e: { biz: 6, opp: 5, civ: 4, mafia: -4 } }, no: { t: "Ручний режим угод", e: { biz: 4, mafia: 5, budget: 6, opp: -5 } } }
  ];
  var SHOP = [
    { id: "watch", tag: "ГОД", n: "Швейцарська колекція", cost: 8, rate: -1, info: "80 млн · Рейтинг -1%, Бізнес +3", eff: { biz: 3 } },
    { id: "cars", tag: "АВТО", n: "Броньований кортеж", cost: 15, rate: -2, info: "150 млн · Рейтинг -2%, Поліція +4", eff: { police: 4 } },
    { id: "guard", tag: "ОХОР", n: "Приватна охорона", cost: 22, rate: 2, info: "220 млн · Рейтинг +2%, Армія +3", eff: { army: 3 } },
    { id: "media", tag: "ЗМІ", n: "Власний медіахолдинг", cost: 30, rate: 4, info: "300 млн · Рейтинг +4%, Опозиція -4", eff: { opp: -4 } },
    { id: "yacht", tag: "ЯХТА", n: "Яхта в Середземному морі", cost: 38, rate: -6, info: "380 млн · Рейтинг -6%, Громада -6, Бандити +5", eff: { civ: -6, mafia: 5 } },
    { id: "mezhy", tag: "ДІМ", n: "Будинок у Межигір’ї", cost: 45, rate: -7, info: "450 млн · Рейтинг -7%, Громада -8, Бізнес +5", eff: { civ: -8, biz: 5 } },
    { id: "jet", tag: "ЛІТАК", n: "Приватний бізнес-джет", cost: 52, rate: -6, info: "520 млн · Рейтинг -6%, Бізнес +6", eff: { biz: 6 } },
    { id: "villa", tag: "ВІЛА", n: "Вілла за кордоном", cost: 60, rate: -9, info: "600 млн · Рейтинг -9%, запасний тил", eff: {} }
  ];
  var LAWS = [
    { id: "l1", n: "Відкриті тендери Prozorro+", cost: 8, info: "80 млн · Опозиція +7, Громада +5, Бандити -7", eff: { opp: 7, civ: 5, mafia: -7 } },
    { id: "l2", n: "Податкова пільга виробникам БПЛА", cost: 10, info: "100 млн · Армія +8, Бізнес +6", eff: { army: 8, biz: 6 } },
    { id: "l3", n: "Посилення строків за кол-центри", cost: 9, info: "90 млн · Поліція +6, Громада +6, Бандити -8", eff: { police: 6, civ: 6, mafia: -8 } },
    { id: "l4", n: "Мораторій на перевірки малого бізнесу", cost: 7, info: "70 млн · Бізнес +8, Поліція -4", eff: { biz: 8, police: -4 } },
    { id: "l5", n: "Доплата бойовим бригадам", cost: 14, info: "140 млн · Армія +11, Громада +5", eff: { army: 11, civ: 5 } },
    { id: "l6", n: "Закон про прозоре лобіювання", cost: 8, info: "80 млн · Опозиція +7, Бізнес +4, Бандити -5", eff: { opp: 7, biz: 4, mafia: -5 } },
    { id: "l7", n: "Жорсткий контроль митниці", cost: 11, info: "110 млн · Поліція +7, Опозиція +5, Бандити -9", eff: { police: 7, opp: 5, mafia: -9 } },
    { id: "l8", n: "Пільгове житло переселенцям", cost: 12, info: "120 млн · Громада +10, Опозиція +4", eff: { civ: 10, opp: 4 } },
    { id: "l9", n: "Спрощена амністія капіталів", cost: 9, info: "90 млн · Бізнес +8, Бандити +6, Опозиція -7", eff: { biz: 8, mafia: 6, opp: -7 } },
    { id: "l10", n: "Цифровий аудит оборонних складів", cost: 10, info: "100 млн · Армія +7, Опозиція +6, Бандити -6", eff: { army: 7, opp: 6, mafia: -6 } }
  ];
  function loadG() { try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; } }
  function saveG(g) { try { localStorage.setItem(SKEY, JSON.stringify(g)); } catch (e) {} }
  function loadO(day) {
    try {
      var o = JSON.parse(localStorage.getItem(OKEY) || "null");
      if (o && !(day === 1 && o.seen > 2)) return o;
    } catch (e) {}
    return { owned: [], laws: [], lastBribe: -99, bribes: 0, temp: null, seen: day || 1 };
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
  function applyEff(g, eff) {
    Object.keys(eff || {}).forEach(function (k) {
      if (k in g.fac) g.fac[k] = clamp(g.fac[k] + eff[k]);
    });
  }
  function rewriteFinal() {
    var role = document.querySelector("#activeCard .role");
    var line = document.querySelector("#activeCard .line");
    if (!role || !line || role.textContent.indexOf("ФІНАЛ") === -1) return;
    var txt = line.textContent || "";
    var key = Object.keys(FINALS).find(function (k) { return txt.indexOf(k) !== -1; });
    if (key && txt.indexOf(FINALS[key]) === -1) {
      var days = (txt.match(/\d+/) || ["0"])[0];
      line.textContent = FINALS[key] + " Протримався днів: " + days + ".";
    }
  }
  function applyState() {
    rewriteFinal();
    var g = loadG();
    if (!g || g.over) return;
    var o = loadO(g.m);
    if (o.temp && g.m > o.temp.day) {
      g.fac[o.temp.k] = clamp(g.fac[o.temp.k] - o.temp.val);
      o.temp = null;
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
      var yb = document.getElementById("yBtn"), nb = document.getElementById("nBtn");
      if (role) role.textContent = "ВСТУП НА ПОСАДУ · " + g.m + "/5";
      if (line) line.textContent = stp.q;
      if (yb) yb.textContent = stp.yes.t + " (" + (stp.yes.e.budget ? (stp.yes.e.budget > 0 ? "+" : "") + (stp.yes.e.budget * 10) + " млн" : "0") + ")";
      if (nb) nb.textContent = stp.no.t + " (" + (stp.no.e.budget ? (stp.no.e.budget > 0 ? "+" : "") + (stp.no.e.budget * 10) + " млн" : "0") + ")";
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
      ob.textContent = "ОСОБИСТИЙ СЕЙФ";
      ob.onclick = function () { pending = null; openSafe(); };
      hud.insertBefore(ob, meters);
    }
  }
  function openSafe() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard"), g = loadG();
    if (!sh || !box || !g) return;
    var o = loadO(g.m);
    sh.hidden = false;
    if (pending) {
      box.innerHTML =
        "<h2>ПІДТВЕРДЖЕННЯ</h2>" +
        '<div class="sf-confirm"><b>' + pending.title + "</b><br>" + pending.info + "</div>" +
        '<button type="button" class="s-btn close" id="cfYes">ПІДТВЕРДИТИ</button>' +
        '<button type="button" class="s-btn" id="cfNo">СКАСУВАТИ</button>';
      document.getElementById("cfYes").onclick = function () { var fn = pending.run; pending = null; fn(); openSafe(); };
      document.getElementById("cfNo").onclick = function () { pending = null; openSafe(); };
      return;
    }
    var cost = 25 + (o.bribes || 0) * 5;
    var wait = Math.max(0, (o.lastBribe + 10) - g.m);
    var bodyHtml = "";
    if (sfTab === "shop") {
      bodyHtml = '<div class="sf-scroll">' + SHOP.map(function (it) {
        var has = o.owned.indexOf(it.id) !== -1;
        return '<div class="sf-item"><div class="sf-pic" style="background-image:url(assets/shop_' + it.id + '.webp)">' + it.tag + "</div><div><b>" + it.n + (has ? " ✓" : "") + "</b><small>" + it.info + '</small><button type="button" class="s-btn" style="padding:6px 10px;font-size:11px" data-sh="' + it.id + '"' + (has || g.s < it.cost ? " disabled" : "") + ">" + (has ? "У власності" : "Купити") + "</button></div></div>";
      }).join("") + "</div>";
    } else if (sfTab === "bribe") {
      bodyHtml = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + FACS.map(function (f) {
        var dis = wait > 0 || g.s < cost;
        var lbl = wait > 0 ? f[1] + " (" + wait + " дн.)" : f[1] + " (-" + (cost * 10) + " млн)";
        return '<button type="button" class="s-btn" style="text-align:center;font-size:11.5px" data-bf="' + f[0] + '"' + (dis ? " disabled" : "") + ">" + lbl + "</button>";
      }).join("") + "</div>";
    } else {
      bodyHtml = '<div class="sf-scroll">' + LAWS.map(function (lw) {
        var done = o.laws.indexOf(lw.id) !== -1;
        return '<div class="sf-item"><div class="sf-pic">' + SF_SVG.law + '</div><div><b>' + lw.n + (done ? " ✓" : "") + "</b><small>" + lw.info + '</small><button type="button" class="s-btn" style="padding:6px 10px;font-size:11px" data-lw="' + lw.id + '"' + (done || g.s < lw.cost ? " disabled" : "") + ">" + (done ? "Ухвалено" : "Провести закон") + "</button></div></div>";
      }).join("") + "</div>";
    }
    box.innerHTML =
      "<h2>ОСОБИСТИЙ СЕЙФ · " + (g.s * 10) + " МЛН</h2>" +
      '<div class="sf-xfer">' +
        '<button type="button" class="s-btn" style="font-size:11px;text-align:center" id="oTo"' + (g.b < 15 ? " disabled" : "") + ">У сейф +100 млн</button>" +
        '<button type="button" class="s-btn" style="font-size:11px;text-align:center" id="oFrom"' + (g.s < 10 ? " disabled" : "") + ">У казну +100 млн</button>" +
      "</div>" +
      '<div class="sf-tabs">' +
        '<button type="button" class="sf-tab' + (sfTab === "shop" ? " on" : "") + '" data-st="shop">МАЙНО</button>' +
        '<button type="button" class="sf-tab' + (sfTab === "bribe" ? " on" : "") + '" data-st="bribe">ПІДКУП</button>' +
        '<button type="button" class="sf-tab' + (sfTab === "laws" ? " on" : "") + '" data-st="laws">ЗАКОНИ</button>' +
      "</div>" + bodyHtml +
      '<button type="button" class="s-btn close" id="oClose">ЗАКРИТИ</button>';
    box.querySelectorAll("[data-st]").forEach(function (t) { t.onclick = function () { sfTab = t.dataset.st; openSafe(); }; });
    document.getElementById("oTo").onclick = function () { if (g.b >= 15) { g.b -= 10; g.s += 10; saveG(g); applyState(); openSafe(); } };
    document.getElementById("oFrom").onclick = function () { if (g.s >= 10) { g.s -= 10; g.b += 10; saveG(g); applyState(); openSafe(); } };
    box.querySelectorAll("[data-sh]").forEach(function (b) {
      b.onclick = function () {
        var it = SHOP.find(function (x) { return x.id === b.dataset.sh; });
        if (it) { pending = { title: it.n, info: it.info, run: function () { if (g.s < it.cost) return; g.s -= it.cost; o.owned.push(it.id); applyEff(g, it.eff); saveG(g); saveO(o); applyState(); } }; openSafe(); }
      };
    });
    box.querySelectorAll("[data-bf]").forEach(function (b) {
      b.onclick = function () {
        var fk = b.dataset.bf, fn = (FACS.find(function (x) { return x[0] === fk; }) || [fk, fk])[1];
        pending = { title: "Підкуп: " + fn, info: "Сейф -" + (cost * 10) + " млн · ▲16 на 1 хід (перезарядка 10 дн.)", run: function () { if (g.s < cost) return; g.s -= cost; g.fac[fk] = clamp(g.fac[fk] + 16); o.bribes += 1; o.lastBribe = g.m; o.temp = { k: fk, val: 16, day: g.m }; saveG(g); saveO(o); applyState(); } };
        openSafe();
      };
    });
    box.querySelectorAll("[data-lw]").forEach(function (b) {
      b.onclick = function () {
        var lw = LAWS.find(function (x) { return x.id === b.dataset.lw; });
        if (lw) { pending = { title: "Закон: " + lw.n, info: lw.info, run: function () { if (g.s < lw.cost) return; g.s -= lw.cost; o.laws.push(lw.id); applyEff(g, lw.eff); saveG(g); saveO(o); applyState(); } }; openSafe(); }
      };
    });
    document.getElementById("oClose").onclick = function () { sh.hidden = true; };
  }
  document.addEventListener("click", function () { setTimeout(applyState, 60); setTimeout(applyState, 240); });
  window.addEventListener("load", function () { setTimeout(applyState, 80); setTimeout(applyState, 260); });
})();
