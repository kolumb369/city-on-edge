(function () {
  var SAVE_KEY = "dictator_save_v2", PREF_KEY = "dictator_prefs_v2";
  var META = {
    police: { n: "Поліція", c: "#38bdf8", img: "assets/police.webp" },
    biz:    { n: "Бізнес",  c: "#fbbf24", img: "assets/biz.webp" },
    civ:    { n: "Громада", c: "#4ade80", img: "assets/civ.webp" },
    opp:    { n: "Опозиц.", c: "#c084fc", img: "assets/opp.webp" },
    army:   { n: "Армія",   c: "#a3e635", img: "assets/army.webp" },
    mafia:  { n: "Бандити", c: "#f87171", img: "assets/mafia.webp" }
  };
  var NEWS = {
    police: ["МВС посилило блокпости на трасах між областями.", "Нацполіція звітує про рейди в Києві та Дніпрі."],
    biz:    ["Промисловці погодили держзамовлення швидше за Кабмін.", "Оборонні цехи країни працюють у три зміни."],
    civ:    ["У всіх 24 областях обговорюють вечірній указ.", "Енергетики латають магістральні лінії після тривоги."],
    opp:    ["У Верховній Раді вимагають відкрити кошториси закупівель.", "У парламенті гаряче, але коаліція втримала голоси."],
    army:   ["Ешелони з технікою та FPV-дронами рушили на схід.", "Підрозділи отримали партію РЕБ і генераторів."],
    mafia:  ["Тіньові фури знову пройшли об’їзними трасами областей.", "У Києві та Дніпрі знову шукають власників сірих кол-центрів."]
  };
  var MODES = [
    { id: "soft", t: "М’який", v: 60, b: 68, drain: 0 },
    { id: "std",  t: "Класика", v: 52, b: 54, drain: 1 },
    { id: "hard", t: "Жорсткий", v: 44, b: 44, drain: 2 }
  ];
  var deck = {}, mode = MODES[1], st = null, busy = false;
  var prefs = { sound: true, advisor: true, lowFx: false };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(PREF_KEY) || "{}")); } catch (e) {}
  var clamp = function (x) { return Math.max(0, Math.min(100, x)); };

  function savePrefs() {
    document.body.classList.toggle("low-fx", prefs.lowFx);
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  }
  function saveRun() {
    try {
      if (st && !st.over) localStorage.setItem(SAVE_KEY, JSON.stringify(st));
      else localStorage.removeItem(SAVE_KEY);
    } catch (e) {}
  }
  function tone(freq, dur) { return;
    if (!prefs.sound) return;
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }
  function hintLine(eff) {
    return Object.keys(eff).map(function (k) {
      var mul = st.m >= 24 ? 1.65 : (st.m >= 12 ? 1.35 : 1.15); if (st.hard) mul += 0.15; var d = eff[k] < 0 ? Math.round(eff[k] * mul) : eff[k], ar = d > 0 ? "▲" : "▼";
      if (k === "budget") return "Казна " + ar + Math.abs(d);
      var showNum = st.fac[k] >= 45 ? Math.abs(d) : "?";
      return META[k].n + " " + ar + showNum;
    }).join(" · ");
  }
  function renderCover() {
    savePrefs();
    document.getElementById("cover").hidden = false;
    document.getElementById("stage").hidden = true;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch (e) {}
    var cont = document.getElementById("contBtn");
    cont.hidden = !(saved && !saved.over && saved.cur);
    if (!cont.hidden) {
      cont.textContent = "ПРОДОВЖИТИ (МІС. " + saved.m + ")";
      cont.onclick = function () { st = saved; document.getElementById("cover").hidden = true; document.getElementById("stage").hidden = false; render(); };
    }
    var row = document.getElementById("modeRow");
    row.innerHTML = MODES.map(function (m) {
      return '<button type="button" class="mode-btn ' + (m.id === mode.id ? "on" : "") + '" data-m="' + m.id + '">' + m.t + '</button>';
    }).join("");
    row.querySelectorAll("[data-m]").forEach(function (b) {
      b.onclick = function () { mode = MODES.find(function (x) { return x.id === b.dataset.m; }); renderCover(); };
    });
    document.getElementById("playBtn").onclick = start;
  }
  function makeEcho(k, qText) {
    var ql = (qText || "").toLowerCase();
    if (ql.indexOf("дешев") !== -1 || ql.indexOf("реагент") !== -1 || ql.indexOf("плат") !== -1) {
      return { k: "civ", item: { echo: true, q: "ВІДЛУННЯ: дешеві комплектуючі й реагенти дали збій посеред ночі.", yes: { t: "Аварійний ремонт (-8 млн)", e: { budget: -8, civ: 8, army: 5 } }, no: { t: "Тимчасова латка", e: { civ: -11, opp: -8, biz: -6 } } } };
    }
    if (ql.indexOf("дбр") !== -1 || ql.indexOf("набу") !== -1 || ql.indexOf("сап") !== -1) {
      return { k: "opp", item: { echo: true, q: "ВІДЛУННЯ: слідчі ДБР, НАБУ та САП підняли старі протоколи й прийшли з обшуком.", yes: { t: "Відкрити кабінети", e: { opp: 10, civ: 7, mafia: -10, biz: -8 } }, no: { t: "Тягнути час", e: { opp: -12, police: -8, budget: -7 } } } };
    }
    if (ql.indexOf("сша") !== -1 || ql.indexOf("єс") !== -1 || ql.indexOf("транш") !== -1) {
      return { k: "opp", item: { echo: true, q: "ВІДЛУННЯ: аудитори США та ЄС перевіряють виконання умов попереднього пакета.", yes: { t: "Показати повний облік", e: { budget: 12, opp: 9, mafia: -9 } }, no: { t: "Сховати кошторис", e: { budget: -8, opp: -11, army: -7 } } } };
    }
    if (k === "mafia") {
      return { k: "police", item: { echo: true, q: "ВІДЛУННЯ: стара домовленість із людьми Сивого вилізла на блокпосту.", yes: { t: "Здати посередника", e: { police: 10, opp: 7, mafia: -12 } }, no: { t: "Відкупитись (-8 млн)", e: { budget: -8, mafia: 8, police: -9 } } } };
    }
    return null;
  }
  function nextCard(forcedKey) {
    if (!forcedKey && st.echoes && st.echoes.length) {
      var idxE = st.echoes.findIndex(function (x) { return x.due <= st.m; });
      if (idxE !== -1) {
        var hit = st.echoes.splice(idxE, 1)[0];
        st.last = hit.k;
        st.cur = { k: hit.k, item: hit.item };
        return;
      }
    }
    var keys = Object.keys(META).filter(function (k) { return k !== st.last; });
    var k = forcedKey && forcedKey !== st.last ? forcedKey : keys[Math.floor(Math.random() * keys.length)];
    var list = deck[k] || [];
    if (!list.length) return;
    if (!st.used[k]) st.used[k] = [];
    var pool = list.map(function (_, i) { return i; }).filter(function (i) { return st.used[k].indexOf(i) === -1; });
    if (!pool.length) { st.used[k] = []; pool = list.map(function (_, i) { return i; }); }
    var idx = pool[Math.floor(Math.random() * pool.length)];
    st.used[k].push(idx);
    st.last = k;
    st.cur = { k: k, item: list[idx] };
  }
  function start() {
    var v = mode.v;
    st = { m: 1, b: mode.b, s: 0, drain: mode.drain, hard: mode.id === "hard", shielded: null, fac: { police: v, biz: v, civ: v, opp: v, army: v, mafia: v }, rage: { police: 0, biz: 0, civ: 0, opp: 0, army: 0, mafia: 0 }, echoes: [], tranches: [], bribeCount: 0, lastBribeM: 0, safeSaved: false, used: {}, last: null, cur: null, over: null, note: "Зведення дня: президент розпочав каденцію." };
    nextCard(); saveRun();
    document.getElementById("cover").hidden = true;
    document.getElementById("stage").hidden = false;
    render();
  }
  function preview(side) {
    var eff = side && st.cur ? st.cur.item[side].e : {};
    document.querySelectorAll(".meter").forEach(function (el) { el.classList.toggle("hit", Boolean(eff[el.dataset.k])); });
  }
  function commit(side) {
    if (busy || st.over || !st.cur) return;
    busy = true;
    tone(side === "yes" ? 390 : 210, 0.11);
    var stamp = document.getElementById("stampEl");
    if (stamp) { stamp.className = "stamp " + side; stamp.textContent = side === "yes" ? "ТАК" : "НІ"; }
    if (navigator.vibrate) navigator.vibrate(28);
    setTimeout(function () {
      var prevKey = st.cur.k, prevQ = st.cur.item.q, isEcho = Boolean(st.cur.item.echo), eff = st.cur.item[side].e, savedPlot = null;
      if (!isEcho && side === "yes") {
        var ec = makeEcho(prevKey, prevQ);
        if (ec) {
          st.echoes = st.echoes || [];
          st.echoes.push({ due: st.m + 3, k: ec.k, item: ec.item });
        }
      }
      var mul = (st.m >= 24 ? 1.65 : (st.m >= 12 ? 1.35 : 1.15)) + (st.hard ? 0.15 : 0);
      if (!st.rage) st.rage = { police: 0, biz: 0, civ: 0, opp: 0, army: 0, mafia: 0 };
      st.rage[prevKey] = 0;
      var turnLoss = {}, hitByCard = [], hitByRage = [], heldAid = 0, aidMsg = "";
      Object.keys(eff).forEach(function (k) {
        if (k === "budget") {
          var qlLow = (prevQ || "").toLowerCase();
          var isAid = !isEcho && side === "yes" && eff[k] >= 10 &&
            (qlLow.indexOf("сша") !== -1 || qlLow.indexOf("єс") !== -1 || qlLow.indexOf("транш") !== -1);
          if (isAid) {
            st.tranches = st.tranches || [];
            st.tranches.push({ due: st.m + 3, amount: eff[k] });
            heldAid = eff[k];
          } else {
            var bd = eff[k] < 0 ? Math.max(-10, Math.round(eff[k] * 0.5)) : eff[k];
            st.b = Math.max(0, st.b + bd);
          }
        } else if (k in st.fac) {
          var d = eff[k] < 0 ? Math.round(eff[k] * mul) : eff[k];
          if (d < 0) {
            d = Math.max(-18, d);
            turnLoss[k] = -d;
            hitByCard.push(META[k].n);
          }
          var nv = st.fac[k] + d;
          if (st.fac[k] <= 16 && nv <= 0 && st.shielded !== k) { st.fac[k] = 1; st.shielded = k; savedPlot = META[k].n; }
          else { st.fac[k] = clamp(nv); if (st.shielded === k && nv > 16) st.shielded = null; }
        }
      });
      var angryCount = 0;
      Object.keys(st.fac).forEach(function (fk) {
        if (fk === prevKey) return;
        st.rage[fk] = (st.rage[fk] || 0) + (st.fac[fk] < 35 ? 2 : 1);
        if (st.rage[fk] >= 4) {
          angryCount += 1;
          var used = turnLoss[fk] || 0;
          var room = Math.max(0, 18 - used);
          var pen = Math.min(room, st.rage[fk] >= 7 ? 4 : 2);
          if (pen > 0) {
            turnLoss[fk] = used + pen;
            hitByRage.push(META[fk].n);
            if (st.fac[fk] <= 16 && st.fac[fk] - pen <= 0 && st.shielded !== fk) { st.fac[fk] = 1; st.shielded = fk; savedPlot = META[fk].n; }
            else st.fac[fk] = clamp(st.fac[fk] - pen);
          }
        }
      });
      var income = st.hard ? 5 : (st.drain === 0 ? 9 : 7); st.b += income; if (angryCount) st.b = Math.max(0, st.b - angryCount);
      if (st.tranches && st.tranches.length) {
        var keep = [];
        st.tranches.forEach(function (tr) {
          if (tr.due <= st.m + 1) {
            if (st.fac.opp >= 45 && st.fac.mafia <= 55) {
              st.b += tr.amount;
              aidMsg = "МАЯК ВИКОНАНО: транш +" + tr.amount + " МЛН у казні! ";
            } else {
              st.fac.opp = clamp(st.fac.opp - 6);
              aidMsg = "МАЯК ЗІРВАНО: транш " + tr.amount + " МЛН згорів (Опозиц. ≥45, Бандити ≤55). ";
            }
          } else keep.push(tr);
        });
        st.tranches = keep;
      }
      if (heldAid) aidMsg += "Транш " + heldAid + " МЛН заморожено на 3 міс. до перевірки маяків. ";
      if (st.drain && st.m % 2 === 0) st.b = Math.max(0, st.b - st.drain);
      var pool = NEWS[prevKey];
      var causeParts = []; if (hitByCard.length) causeParts.push("рішення: " + hitByCard.join(", ")); if (hitByRage.length) causeParts.push("злість: " + hitByRage.join(", ")); var causeTag = causeParts.length ? " [" + causeParts.join(" | ") + "]" : ""; st.note = aidMsg + (savedPlot ? "ЗМОВА: " + savedPlot + " дає 1 хід на порятунок!" : pool[Math.floor(Math.random() * pool.length)]) + causeTag;
      var dead = Object.keys(st.fac).find(function (k) { return st.fac[k] <= 0; });
      if (dead && st.s >= 20 && !st.safeSaved) {
        st.s -= 20;
        st.safeSaved = true;
        st.fac[dead] = 18;
        st.note = "СЕЙФ ВРЯТУВАВ: -20 МЛН із сейфа зірвали переворот " + META[dead].n + "!";
        tone(460, 0.2);
        st.m += 1;
        nextCard();
      } else if (dead) { st.over = "Бунт: " + META[dead].n; tone(110, 0.25); }
      else if (st.b <= 0) { st.over = "Казна порожня"; tone(110, 0.25); }
      else if (false) {
        var vals = Object.keys(st.fac).map(function (fk) { return st.fac[fk]; });
        var title = "Баланс на межі";
        if (st.s >= 50) title = "Золотий кабінет";
        else if (st.fac.army > 60 && st.fac.police > 60) title = "Залізний тил";
        else if (st.fac.mafia > 65 && st.fac.biz > 65) title = "Свій серед тіньових";
        else if (Math.min.apply(null, vals) >= 25) title = "Чиста каденція";
        st.over = "ПЕРЕМОГА 24/24: " + title;
        try {
          var prev = JSON.parse(localStorage.getItem("dictator_best_v1") || "null");
          var score = 240 + st.s + st.b;
          if (!prev || score > prev.score) {
            localStorage.setItem("dictator_best_v1", JSON.stringify({ title: title, safe: st.s, budget: st.b, score: score }));
          }
        } catch (e) {}
        tone(560, 0.25);
      } else { st.m += 1; nextCard(); }
      saveRun(); busy = false; render();
    }, 180);
  }
  function openSheet() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard");
    sh.hidden = false;
    box.innerHTML =
      '<h2>НАЛАШТУВАННЯ ТА КАБІНЕТ</h2>' +
      '<button type="button" class="s-btn" id="sSound">Звук: ' + (prefs.sound ? "УВІМК" : "ВИМК") + '</button>' +
      '<button type="button" class="s-btn" id="sAdv">Радник (точність при 45+): ' + (prefs.advisor ? "УВІМК" : "ВИМК") + '</button>' +
      '<button type="button" class="s-btn" id="sFx">Графіка: ' + (prefs.lowFx ? "ЕКОНОМ" : "ПОВНА") + '</button>' +
      '<button type="button" class="s-btn" id="sToSafe">У сейф +10 млн (треба 15 у казні)</button>' +
      '<button type="button" class="s-btn" id="sFromSafe">Із сейфа в казну +10 млн (сейф: ' + st.s + ')</button>' +
      '<button type="button" class="s-btn" id="sBribe">Підкуп (' + (st.lastBribeM === st.m ? "вже було цього міс." : "-" + (12 + (st.bribeCount || 0) * 2) + " МЛН, ▲14") + ')</button>' +
      '<button type="button" class="s-btn" id="sSave">Зберегти й вийти в меню</button>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + [['base','Базова (війна)'],['chem','Хімпром'],['audit','ДБР / НАБУ / САП'],['aid','Транші США/ЄС']].map(function(x){ var on = (localStorage.getItem('dictator_season_v1') || 'base') === x[0]; return '<button type="button" class="s-btn" data-sn="' + x[0] + '" style="text-align:center;font-size:11.5px;' + (on ? 'outline:1px solid #d8b45a;color:#f7df99;' : '') + '">' + x[1] + (on ? ' ✓' : '') + '</button>'; }).join('') + '</div>' + '<button type="button" class="s-btn close" id="sClose">ЗАКРИТИ</button>'; box.querySelectorAll('[data-sn]').forEach(function(b){ b.onclick = function(){ localStorage.setItem('dictator_test_sub_v1','1'); localStorage.setItem('dictator_season_v1', b.dataset.sn); location.reload(); }; });
    document.getElementById("sSound").onclick = function () { prefs.sound = !prefs.sound; savePrefs(); openSheet(); };
    document.getElementById("sAdv").onclick = function () { prefs.advisor = !prefs.advisor; savePrefs(); openSheet(); render(); };
    document.getElementById("sFx").onclick = function () { prefs.lowFx = !prefs.lowFx; savePrefs(); openSheet(); };
    document.getElementById("sToSafe").onclick = function () { if (st.b >= 15) { st.b -= 10; st.s += 10; st.note = "У сейф сховано 10 млн."; tone(520, 0.09); saveRun(); render(); } openSheet(); };
    document.getElementById("sFromSafe").onclick = function () { if (st.s >= 10) { st.s -= 10; st.b += 10; st.note = "Із сейфа повернуто 10 млн у казну."; tone(440, 0.09); saveRun(); render(); } openSheet(); };
    document.getElementById("sBribe").onclick = function () {
      var cost = 12 + (st.bribeCount || 0) * 2;
      if (st.lastBribeM === st.m) {
        st.note = "Ліміт: лише 1 підкуп на місяць.";
        render();
        openSheet();
        return;
      }
      if (st.b >= cost) {
        var low = Object.keys(st.fac).sort(function (a, b) { return st.fac[a] - st.fac[b]; })[0];
        st.b -= cost;
        st.bribeCount = (st.bribeCount || 0) + 1;
        st.lastBribeM = st.m;
        st.fac[low] = clamp(st.fac[low] + 14);
        st.note = "Підкуп (-" + cost + " МЛН): " + META[low].n + " ▲14.";
        tone(480, 0.09);
        saveRun();
        render();
      }
      openSheet();
    };
    document.getElementById("sSave").onclick = function () { saveRun(); sh.hidden = true; renderCover(); };
    document.getElementById("sClose").onclick = function () { sh.hidden = true; };
  }
  function bindSwipe(card) {
    var sx = 0, dx = 0, drag = false;
    card.ontouchstart = function (e) { if (busy || st.over) return; sx = e.touches[0].clientX; dx = 0; drag = true; card.style.transition = "none"; };
    card.ontouchmove = function (e) {
      if (!drag) return;
      dx = e.touches[0].clientX - sx;
      card.style.transform = "translateX(" + (dx * 0.65) + "px) rotate(" + (dx * 0.04) + "deg)";
      var s = document.getElementById("stampEl");
      if (dx > 28) { s.className = "stamp yes"; s.textContent = "ТАК"; preview("yes"); }
      else if (dx < -28) { s.className = "stamp no"; s.textContent = "НІ"; preview("no"); }
      else { s.className = "stamp"; preview(null); }
    };
    card.ontouchend = function () {
      if (!drag) return;
      drag = false; card.style.transition = "transform 0.16s ease"; card.style.transform = ""; preview(null);
      if (dx > 64) commit("yes"); else if (dx < -64) commit("no");
      else { var s = document.getElementById("stampEl"); if (s) s.className = "stamp"; }
    };
  }
  function render() {
    document.getElementById("hudNums").innerHTML =
      '<span>МІС. ' + st.m + '/24</span><span>КАЗНА ' + st.b + ' МЛН</span><span>СЕЙФ ' + st.s + ' МЛН</span>' +
      '<button type="button" class="gear-btn" id="menuBtn">МЕНЮ</button>';
    document.getElementById("menuBtn").onclick = openSheet;
    document.getElementById("meters").innerHTML = Object.keys(META).map(function (k) {
      var v = st.fac[k], m = META[k];
      var cls = (k === st.last && !st.over ? " cool" : "") + (v > 0 && v <= 16 ? " plot" : "");
      return '<button type="button" class="meter' + cls + '" data-k="' + k + '" style="--c:' + m.c + '"><small>' + m.n + '</small><div class="track ' + (v <= 20 ? "low" : "") + '"><i style="width:' + v + '%"></i></div></button>';
    }).join("");
    document.querySelectorAll(".meter").forEach(function (b) {
      b.onclick = function () { if (!st.over && b.dataset.k !== st.last) { nextCard(b.dataset.k); saveRun(); render(); } };
    });
    var card = document.getElementById("activeCard"), dock = document.getElementById("dock");
    if (st.over) {
      dock.className = "dock single";
      card.innerHTML = '<div class="art-shade"></div><div class="card-body"><div class="role">ФІНАЛ</div><p class="line">' + st.over + '. Місяців: ' + st.m + '. У сейфі: ' + st.s + ' млн.</p></div>';
      dock.innerHTML = '<button type="button" class="cta" id="reBtn">ЗАНОВО</button>';
      document.getElementById("reBtn").onclick = renderCover;
      return;
    }
    var k = st.cur.k, m = META[k], it = st.cur.item;
    var plot = it.echo ? '<span class="alert-tag" style="background:#b45309">ВІДЛУННЯ РІШЕННЯ</span>' : (st.fac[k] <= 16 ? '<span class="alert-tag">ЗМОВА • 1 ХІД</span>' : "");
    var adv = prefs.advisor ? '<p class="hint">← ' + hintLine(it.no.e) + '<br>→ ' + hintLine(it.yes.e) + '</p>' : "";
    dock.className = "dock";
    card.style.setProperty("--c", m.c);
    card.innerHTML = '<div class="art" style="background-image:url(' + m.img + ')"></div><div class="art-shade"></div><div class="stamp" id="stampEl"></div><div class="card-body">' + plot + '<div class="role">' + m.n + ' · ' + st.fac[k] + ' · ЗЛІСТЬ ' + ((st.rage && st.rage[k]) || 0) + ' · ШТРАФ x' + ((st.m >= 24 ? 1.65 : (st.m >= 12 ? 1.35 : 1.15)) + (st.hard ? 0.15 : 0)).toFixed(2) + '</div><p class="line">' + it.q + '</p>' + adv + '<p class="news">' + st.note + '</p></div>';
    dock.innerHTML = '<button type="button" class="act no" id="nBtn">' + it.no.t + '</button><button type="button" class="act yes" id="yBtn">' + it.yes.t + '</button>';
    document.getElementById("nBtn").onclick = function () { commit("no"); };
    document.getElementById("yBtn").onclick = function () { commit("yes"); };
    bindSwipe(card);
  }
  fetch("./events.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) { if (d && d.mafia) deck = d; })
    .catch(function () {})
    .finally(renderCover);
})();
