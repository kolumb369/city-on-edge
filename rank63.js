(function () {
  var SKEY = "dictator_save_v2";
  var BKEY = "ua_rate_boost_v1";
  var OKEY = "ua_office_v57";
  var PKEY = "ua_rank_profile_v3";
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
  function loadJ(k, fb) { try { return JSON.parse(localStorage.getItem(k) || "null") || fb; } catch (e) { return fb; } }
  function saveJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function calcRate(st, boost, office) {
    if (!st || !st.fac) return 52;
    var f = st.fac, avg = (f.police + f.biz + f.civ + f.opp + f.army + f.mafia) / 6, lux = 0;
    (office.owned || []).forEach(function (id) { lux += LUX[id] || 0; });
    return Math.max(0, Math.min(100, Math.round(avg + (boost.b || 0) + lux)));
  }
  function getLeague(r) {
    var cur = LEAGUES[0];
    LEAGUES.forEach(function (lg) { if (r >= lg.min) cur = lg; });
    return cur;
  }
  function showUnlock(b) {
    if (document.getElementById("bdgPop")) return;
    var el = document.createElement("div");
    el.id = "bdgPop";
    el.className = "bdg-pop";
    el.innerHTML = '<div class="bdg-card"><div class="bdg-medal">' + b.ico + '</div><div style="font-size:11px;letter-spacing:.16em;color:#d8b45a;font-weight:800">НОВА ВІДЗНАКА</div><h2 style="margin:6px 0 4px">' + b.name + '</h2><div style="font-size:12px;color:#cfc7b8;margin-bottom:14px">' + b.rule + '</div><button type="button" class="s-btn close" id="bdgCont">ПРОДОВЖИТИ ГРУ</button></div>';
    document.body.appendChild(el);
    document.getElementById("bdgCont").onclick = function (e) { e.stopPropagation(); el.remove(); };
  }
  function openSheet() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard"), st = loadJ(SKEY, null);
    if (!sh || !box || !st) return;
    var boost = loadJ(BKEY, { b: 0, cd: 0 });
    if (boost.cd > st.m + 6) { boost.cd = 0; saveJ(BKEY, boost); }
    var office = loadJ(OKEY, { owned: [], laws: [] });
    var prof = loadJ(PKEY, { nick: "Президент", unlocked: [], active: "Новачок", best: 0 });
    var r = calcRate(st, boost, office), lg = getLeague(r);
    var score = st.m * 10 + r * 3 + (st.s || 0) * 2;
    if (score > (prof.best || 0)) { prof.best = score; saveJ(PKEY, prof); }
    var left = Math.max(0, (boost.cd || 0) - st.m), can = st.b >= 6 && left === 0;
    sh.hidden = false;
    var bHtml = BADGES.map(function (b) {
      var got = (prof.unlocked || []).indexOf(b.id) !== -1;
      return '<div class="bdg-row' + (got ? " got" : "") + '"><div><b>[' + b.ico + "] " + b.name + '</b><br><small style="color:#bfb6a6">' + b.rule + "</small></div><span>" + (got ? "✓" : Math.min(st.m, b.need) + "/" + b.need) + "</span></div>";
    }).join("");
    box.innerHTML =
      '<h2 style="color:' + lg.color + '">' + lg.name.toUpperCase() + " · " + r + "%</h2>" +
      '<div style="font-size:11.5px;margin-bottom:4px">Титул: <b style="color:#f7df99">' + (prof.active || "Новачок") + "</b> · Очки: <b>" + score + "</b> · Рекорд: <b>" + prof.best + "</b></div>" +
      '<div class="bdg-list">' + bHtml + "</div>" +
      '<div style="font-size:11px;color:#d8b45a;margin:6px 0 3px;font-weight:800">ТАБЛИЦЯ ГРАВЦІВ</div>' +
      '<div id="lbBox" style="display:grid;gap:4px"><div class="lb-row me"><span>1. ' + prof.nick + " · " + (prof.active || "Новачок") + "</span><span>" + score + "</span></div></div>" +
      '<button type="button" class="s-btn" id="rNick">Змінити нік (' + prof.nick + ")</button>" +
      '<button type="button" class="s-btn" id="rEvent"' + (can ? "" : " disabled") + ">" + (left > 0 ? "Звернення до країни (ще " + left + " дн.)" : "Звернення до країни (-60 млн, +5%)") + "</button>" +
      '<button type="button" class="s-btn close" id="rClose">ЗАКРИТИ</button>';
    if (ONLINE_URL && ONLINE_KEY) {
      var hdr = { apikey: ONLINE_KEY, Authorization: "Bearer " + ONLINE_KEY, "Content-Type": "application/json" };
      fetch(ONLINE_URL + "?select=nick,score,title&order=score.desc&limit=10", { headers: hdr }).then(function (x) { return x.json(); }).then(function (rows) {
        var lb = document.getElementById("lbBox");
        if (lb && Array.isArray(rows) && rows.length) {
          lb.innerHTML = rows.map(function (row, i) { return '<div class="lb-row' + (row.nick === prof.nick ? " me" : "") + '"><span>' + (i + 1) + ". " + row.nick + " · " + row.title + "</span><span>" + row.score + "</span></div>"; }).join("");
        }
      }).catch(function () {});
    }
    document.getElementById("rNick").onclick = function () {
      var nn = prompt("Нік для таблиці гравців:", prof.nick);
      if (nn && nn.trim()) { prof.nick = nn.trim().slice(0, 18); saveJ(PKEY, prof); openSheet(); }
    };
    document.getElementById("rEvent").onclick = function () {
      st.b -= 6; boost.b = Math.min(20, (boost.b || 0) + 5); boost.cd = st.m + 6;
      saveJ(SKEY, st); saveJ(BKEY, boost); sync(); openSheet();
    };
    document.getElementById("rClose").onclick = function () { sh.hidden = true; };
  }
  function sync() {
    var hud = document.querySelector("#stage .hud"), meters = document.getElementById("meters"), st = loadJ(SKEY, null);
    if (!hud || !meters || !st) return;
    var boost = loadJ(BKEY, { b: 0, cd: 0 }), office = loadJ(OKEY, { owned: [], laws: [] });
    var prof = loadJ(PKEY, { nick: "Президент", unlocked: [], active: "Новачок", best: 0 });
    prof.unlocked = prof.unlocked || [];
    if (!st.over) {
      for (var i = 0; i < BADGES.length; i++) {
        if (prof.unlocked.indexOf(BADGES[i].id) === -1 && BADGES[i].test(st, office)) {
          prof.unlocked.push(BADGES[i].id); prof.active = BADGES[i].name; saveJ(PKEY, prof); showUnlock(BADGES[i]); break;
        }
      }
    }
    var r = calcRate(st, boost, office), lg = getLeague(r), btn = document.getElementById("ratePill");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button"; btn.id = "ratePill"; btn.className = "gear-btn";
      btn.style.cssText = "width:100%;margin:0 0 6px;padding:5px 8px;color:#f7df99;font-weight:800;";
      hud.insertBefore(btn, meters);
    }
    btn.onclick = openSheet;
    btn.textContent = lg.name.toUpperCase() + " · " + r + "% · " + (prof.active || "Новачок");
  }
  document.addEventListener("click", function () { setTimeout(sync, 230); });
  window.addEventListener("load", function () { setTimeout(sync, 200); });
})();
