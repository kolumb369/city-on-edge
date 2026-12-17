(function () {
  var SKEY = "dictator_save_v2";
  var BKEY = "ua_rate_boost_v1";
  var OKEY = "ua_office_v57";
  var PKEY = "ua_rank_profile_v2";
  var ONLINE_URL = "";
  var ONLINE_KEY = "";

  var LEAGUES = [
    { min: 0, name: "Бронза", next: 45, color: "#cd7f32" },
    { min: 45, name: "Срібло", next: 58, color: "#cbd5e1" },
    { min: 58, name: "Золото", next: 70, color: "#f4df9b" },
    { min: 70, name: "Платина", next: 82, color: "#67e8f9" },
    { min: 82, name: "Легенда", next: 100, color: "#fbbf24" }
  ];
  var LUX = { watch: -1, cars: -2, guard: 2, media: 4, yacht: -6, mezhy: -7, jet: -6, villa: -9 };
  var BADGES = [
    { id: "oath", ico: "I", name: "Склав присягу", need: 5, rule: "5 ходів", test: function (st) { return st.m >= 5; } },
    { id: "firm", ico: "II", name: "Стійкий курс", need: 15, rule: "15 ходів", test: function (st) { return st.m >= 15; } },
    { id: "vet", ico: "III", name: "Ветеран кабінету", need: 30, rule: "30 ходів", test: function (st) { return st.m >= 30; } },
    { id: "iron", ico: "ЩИТ", name: "Залізний тил", need: 8, rule: "8+ ходів, Армія ≥ 65", test: function (st) { return st.m >= 8 && st.fac.army >= 65; } },
    { id: "law", ico: "АКТ", name: "Реформатор", need: 6, rule: "6+ ходів, 2+ закони", test: function (st, o) { return st.m >= 6 && (o.laws || []).length >= 2; } },
    { id: "safe", ico: "СЕЙФ", name: "Тіньовий скарбник", need: 6, rule: "6+ ходів, Сейф ≥ 200 млн", test: function (st) { return st.m >= 6 && st.s >= 20; } },
    { id: "lux", ico: "ДІМ", name: "Колекціонер маєтків", need: 6, rule: "6+ ходів, покупка із сейфа", test: function (st, o) { return st.m >= 6 && (o.owned || []).length >= 1; } }
  ];

  function loadJ(k, fb) {
    try { return JSON.parse(localStorage.getItem(k) || "null") || fb; } catch (e) { return fb; }
  }
  function saveJ(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function calcRate(st, boost, office) {
    if (!st || !st.fac) return 52;
    var f = st.fac;
    var avg = (f.police + f.biz + f.civ + f.opp + f.army + f.mafia) / 6;
    var lux = 0;
    (office.owned || []).forEach(function (id) { lux += LUX[id] || 0; });
    return Math.max(0, Math.min(100, Math.round(avg + (boost.b || 0) + lux)));
  }
  function getLeague(r) {
    var cur = LEAGUES[0];
    LEAGUES.forEach(function (lg) { if (r >= lg.min) cur = lg; });
    return cur;
  }
  function showUnlockModal(b) {
    if (document.getElementById("bdgPop")) return;
    var el = document.createElement("div");
    el.id = "bdgPop";
    el.className = "bdg-pop";
    el.innerHTML =
      '<div class="bdg-card">' +
        '<div class="bdg-medal">' + b.ico + "</div>" +
        '<div style="font-size:11px;letter-spacing:.16em;color:#d8b45a;font-weight:800">НОВИЙ ЗНАЧОК-ТИТУЛ</div>' +
        '<h2 style="margin:6px 0 4px">' + b.name + "</h2>" +
        '<div style="font-size:12px;color:#cfc7b8;margin-bottom:14px">Умова: ' + b.rule + "</div>" +
        '<button type="button" class="s-btn close" id="bdgCont">ПРОДОВЖИТИ ГРУ</button>' +
      "</div>";
    document.body.appendChild(el);
    document.getElementById("bdgCont").onclick = function (ev) {
      ev.stopPropagation();
      el.remove();
    };
  }
  function checkBadges(st, office, prof) {
    prof.unlocked = prof.unlocked || [];
    for (var i = 0; i < BADGES.length; i++) {
      var b = BADGES[i];
      if (prof.unlocked.indexOf(b.id) === -1 && b.test(st, office)) {
        prof.unlocked.push(b.id);
        prof.active = b.name;
        saveJ(PKEY, prof);
        showUnlockModal(b);
        break;
      }
    }
  }
  function fetchBoard(prof, score, cb) {
    var local = [{ nick: prof.nick || "Ви", score: score, title: prof.active || "Новачок", me: true }];
    if (!ONLINE_URL || !ONLINE_KEY) { cb(local, false); return; }
    var hdr = { "apikey": ONLINE_KEY, "Authorization": "Bearer " + ONLINE_KEY, "Content-Type": "application/json" };
    fetch(ONLINE_URL, { method: "POST", headers: hdr, body: JSON.stringify({ nick: prof.nick || "Гравець", score: score, title: prof.active || "Новачок" }) }).catch(function () {});
    fetch(ONLINE_URL + "?select=nick,score,title&order=score.desc&limit=10", { headers: hdr })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (Array.isArray(rows) && rows.length) {
          cb(rows.map(function (x) { return { nick: x.nick, score: x.score, title: x.title, me: x.nick === prof.nick }; }), true);
        } else cb(local, false);
      })
      .catch(function () { cb(local, false); });
  }
  function openRateSheet() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard");
    var st = loadJ(SKEY, null);
    if (!sh || !box || !st) return;
    var boost = loadJ(BKEY, { b: 0, cd: 0 });
    if (boost.cd > st.m + 6) { boost.cd = 0; saveJ(BKEY, boost); }
    var office = loadJ(OKEY, { owned: [], laws: [] });
    var prof = loadJ(PKEY, { nick: "Президент", unlocked: [], active: "Новачок", best: 0 });
    var r = calcRate(st, boost, office), lg = getLeague(r);
    var score = st.m * 10 + r * 3 + (st.s || 0) * 2;
    if (score > (prof.best || 0)) { prof.best = score; saveJ(PKEY, prof); }
    var left = Math.max(0, (boost.cd || 0) - st.m);
    var can = st.b >= 6 && left === 0;
    sh.hidden = false;
    var bHtml = BADGES.map(function (b) {
      var got = (prof.unlocked || []).indexOf(b.id) !== -1;
      var prog = Math.min(st.m, b.need) + "/" + b.need;
      return '<div class="bdg-row' + (got ? " got" : "") + '"><div><b>[' + b.ico + "] " + b.name + '</b><br><small style="color:#bfb6a6">' + b.rule + "</small></div><span>" + (got ? "✓" : prog) + "</span></div>";
    }).join("");
    box.innerHTML =
      '<h2 style="color:' + lg.color + '">' + lg.name.toUpperCase() + " · " + r + "%</h2>" +
      '<div style="font-size:11.5px;margin-bottom:4px">Активний титул: <b style="color:#f7df99">' + (prof.active || "Новачок") + "</b> · Очки: <b>" + score + "</b></div>" +
      '<div class="bdg-list">' + bHtml + "</div>" +
      '<div style="font-size:11px;color:#d8b45a;margin:6px 0 3px;font-weight:800">ОНЛАЙН-РЕЙТИНГ ГРАВЦІВ</div>' +
      '<div id="lbBox" style="display:grid;gap:4px"><div class="lb-row me"><span>' + prof.nick + "</span><span>" + score + "</span></div></div>" +
      '<button type="button" class="s-btn" id="rNick">Змінити нік (' + prof.nick + ")</button>" +
      '<button type="button" class="s-btn" id="rEvent"' + (can ? "" : " disabled") + ">" +
      (left > 0 ? "Звернення до країни (ще " + left + " дн.)" : "Звернення до країни (-60 млн, +5%)") + "</button>" +
      '<button type="button" class="s-btn close" id="rClose">ЗАКРИТИ</button>';
    fetchBoard(prof, score, function (rows, isLive) {
      var lb = document.getElementById("lbBox");
      if (!lb) return;
      lb.innerHTML = rows.map(function (x, i) {
        return '<div class="lb-row' + (x.me ? " me" : "") + '"><span>' + (i + 1) + ". " + x.nick + " · " + x.title + "</span><span>" + x.score + "</span></div>";
      }).join("") + (isLive ? "" : '<small style="color:#bfb6a6">Локальний режим: підключи URL/ключ таблиці Supabase для спільного топу.</small>');
    });
    document.getElementById("rNick").onclick = function () {
      var nn = prompt("Введи нік для рейтингу гравців:", prof.nick);
      if (nn && nn.trim()) { prof.nick = nn.trim().slice(0, 18); saveJ(PKEY, prof); openRateSheet(); }
    };
    document.getElementById("rEvent").onclick = function () {
      st.b -= 6; boost.b = Math.min(20, (boost.b || 0) + 5); boost.cd = st.m + 6;
      saveJ(SKEY, st); saveJ(BKEY, boost); sync(); openRateSheet();
    };
    document.getElementById("rClose").onclick = function () { sh.hidden = true; };
  }
  function sync() {
    var hud = document.querySelector("#stage .hud"), meters = document.getElementById("meters");
    var st = loadJ(SKEY, null);
    if (!hud || !meters || !st) return;
    var boost = loadJ(BKEY, { b: 0, cd: 0 });
    var office = loadJ(OKEY, { owned: [], laws: [] });
    var prof = loadJ(PKEY, { nick: "Президент", unlocked: [], active: "Новачок", best: 0 });
    if (!st.over) checkBadges(st, office, prof);
    var r = calcRate(st, boost, office), lg = getLeague(r);
    var btn = document.getElementById("ratePill");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "ratePill";
      btn.className = "gear-btn";
      btn.style.cssText = "width:100%;margin:0 0 6px;padding:5px 8px;color:#f7df99;font-weight:800;";
      hud.insertBefore(btn, meters);
      btn.onclick = openRateSheet;
    }
    btn.textContent = lg.name.toUpperCase() + " · " + r + "% · " + (prof.active || "Новачок");
  }
  document.addEventListener("click", function () { setTimeout(sync, 230); });
  window.addEventListener("load", function () { setTimeout(sync, 210); });
})();
