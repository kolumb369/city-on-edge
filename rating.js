(function () {
  var SKEY = "dictator_save_v2";
  var BKEY = "ua_rate_boost_v1";
  var OKEY = "ua_office_v57";
  var PKEY = "ua_rank_profile_v1";

  var LEAGUES = [
    { min: 0, name: "Бронза", next: 45, color: "#cd7f32" },
    { min: 45, name: "Срібло", next: 58, color: "#cbd5e1" },
    { min: 58, name: "Золото", next: 70, color: "#f4df9b" },
    { min: 70, name: "Платина", next: 82, color: "#67e8f9" },
    { min: 82, name: "Легенда", next: 100, color: "#fbbf24" }
  ];

  var LUX_PENALTY = { watch: -1, cars: -2, guard: 2, media: 4, yacht: -6, mezhy: -7, jet: -6, villa: -9 };

  function loadJson(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || "null");
      return v || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function calcRate(st, boost, office) {
    if (!st || !st.fac) return 52;
    var f = st.fac;
    var avg = (f.police + f.biz + f.civ + f.opp + f.army + f.mafia) / 6;
    var lux = 0;
    (office.owned || []).forEach(function (id) {
      lux += LUX_PENALTY[id] || 0;
    });
    return Math.max(0, Math.min(100, Math.round(avg + (boost.b || 0) + lux)));
  }

  function getLeague(rate) {
    var cur = LEAGUES[0];
    LEAGUES.forEach(function (lg) {
      if (rate >= lg.min) cur = lg;
    });
    return cur;
  }

  function getTitle(st, office) {
    var f = (st && st.fac) || { police: 52, biz: 52, civ: 52, opp: 52, army: 52, mafia: 52 };
    var owned = office.owned || [];
    var laws = office.laws || [];
    if (owned.indexOf("mezhy") !== -1 || owned.indexOf("villa") !== -1) return "Колекціонер маєтків";
    if (f.army >= 68 && f.police >= 62) return "Залізний головнокомандувач";
    if (f.mafia >= 68 && f.biz >= 62) return "Тіньовий арбітр";
    if (laws.length >= 4 && f.opp >= 62) return "Системний реформатор";
    if (f.civ >= 68 && f.opp >= 60) return "Народний обранець";
    if (f.biz >= 68) return "Стратег економіки";
    if (f.police >= 68) return "Куратор порядку";
    return "Антикризовий менеджер";
  }

  function syncProfile(st, rate, league, title) {
    var prof = loadJson(PKEY, { nick: "Президент", bestScore: 0, bestDays: 0, bestRate: 52, title: title });
    var score = (st ? st.m * 10 : 0) + rate * 3 + (st ? (st.s || 0) * 2 : 0);
    if (score > (prof.bestScore || 0)) prof.bestScore = score;
    if (st && st.m > (prof.bestDays || 0)) prof.bestDays = st.m;
    if (rate > (prof.bestRate || 0)) prof.bestRate = rate;
    prof.league = league.name;
    prof.title = title;
    try { localStorage.setItem(PKEY, JSON.stringify(prof)); } catch (e) {}
    return { prof: prof, score: score };
  }

  function openRateSheet() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard");
    var st = loadJson(SKEY, null);
    if (!sh || !box || !st) return;
    var boost = loadJson(BKEY, { b: 0, cd: 0 });
    var office = loadJson(OKEY, { owned: [], laws: [] });
    var r = calcRate(st, boost, office);
    var lg = getLeague(r);
    var title = getTitle(st, office);
    var pack = syncProfile(st, r, lg, title);
    var span = Math.max(1, lg.next - lg.min);
    var pct = lg.name === "Легенда" ? 100 : Math.max(0, Math.min(100, Math.round(((r - lg.min) / span) * 100)));
    var left = Math.max(0, (boost.cd || 0) - st.m);
    var can = st.b >= 6 && left === 0;

    sh.hidden = false;
    box.innerHTML =
      '<h2 style="color:' + lg.color + '">' + lg.name.toUpperCase() + " · " + r + "%</h2>" +
      '<div style="padding:10px 11px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(216,180,90,0.35);font-size:12px;line-height:1.42">' +
        '<div>Титул: <b style="color:#f7df99">' + title + "</b></div>" +
        '<div>Очки сезону (під онлайн): <b>' + pack.score + "</b> · Рекорд: <b>" + pack.prof.bestScore + "</b></div>" +
        '<div style="margin-top:6px;height:7px;border-radius:99px;background:rgba(255,255,255,0.1);overflow:hidden">' +
          '<div style="height:100%;width:' + pct + "%;background:" + lg.color + '"></div>' +
        "</div>" +
        '<small style="display:block;margin-top:4px;color:#bfb6a6">' +
          (lg.name === "Легенда" ? "Максимальна ліга досягнута" : "До наступної ліги: " + Math.max(0, lg.next - r) + "%") +
        "</small>" +
      "</div>" +
      '<button type="button" class="s-btn" id="rEvent"' + (can ? "" : " disabled") + ">" +
      (left > 0 ? "Звернення до країни (ще " + left + " дн.)" : "Звернення до країни (-60 млн, +5%)") + "</button>" +
      '<button type="button" class="s-btn close" id="rClose">ЗАКРИТИ</button>';

    document.getElementById("rEvent").onclick = function () {
      st.b -= 6;
      boost.b = Math.min(20, (boost.b || 0) + 5);
      boost.cd = st.m + 6;
      localStorage.setItem(SKEY, JSON.stringify(st));
      localStorage.setItem(BKEY, JSON.stringify(boost));
      sync();
      openRateSheet();
    };
    document.getElementById("rClose").onclick = function () { sh.hidden = true; };
  }

  function sync() {
    var hud = document.querySelector("#stage .hud"), meters = document.getElementById("meters");
    var st = loadJson(SKEY, null);
    if (!hud || !meters || !st) return;
    var boost = loadJson(BKEY, { b: 0, cd: 0 });
    var office = loadJson(OKEY, { owned: [], laws: [] });
    var r = calcRate(st, boost, office);
    var lg = getLeague(r);
    var title = getTitle(st, office);
    syncProfile(st, r, lg, title);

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
    btn.textContent = lg.name.toUpperCase() + " · " + r + "% · " + title;
  }

  document.addEventListener("click", function () { setTimeout(sync, 230); });
  window.addEventListener("load", function () { setTimeout(sync, 210); });
})();
