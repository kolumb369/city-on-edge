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
  var ICONS = {
    star: '<polygon points="12 3 14.8 8.7 21 9.6 16.5 14 17.6 20.2 12 17.2 6.4 20.2 7.5 14 3 9.6 9.2 8.7 12 3"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/>',
    crown: '<path d="M3 18h18l-1.5-9-4.5 3.5L12 6l-3 6.5L4.5 9 3 18z"/>',
    scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 4h6m-6 4h6m-6 4h4"/>',
    vault: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="12" cy="12" r="3"/>',
    house: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9z"/>',
    scale: '<path d="M12 4v16m-7-9h14M5 11l-2 5h4l-2-5zm14 0l-2 5h4l-2-5z"/>',
    chart: '<path d="M4 19h16M7 16v-5m5 5V7m5 9v-3"/>',
    flame: '<path d="M12 3c2 3.5 6 6 6 10.5a6 6 0 0 1-12 0C6 10 8.5 7.5 10 6c0 2 1 3 2 3 0-2 .2-4 0-6z"/>'
  };
  var BADGES = [
    { id: "d5", svg: "star", name: "Склав присягу", need: 5, rule: "5 днів на посаді", test: function (s) { return s.m >= 5; } },
    { id: "d15", svg: "star", name: "Перші два тижні", need: 15, rule: "15 днів на посаді", test: function (s) { return s.m >= 15; } },
    { id: "d30", svg: "shield", name: "Перший місяць", need: 30, rule: "30 днів на посаді", test: function (s) { return s.m >= 30; } },
    { id: "d50", svg: "flame", name: "Пів сотні криз", need: 50, rule: "50 днів на посаді", test: function (s) { return s.m >= 50; } },
    { id: "d100", svg: "crown", name: "100 днів президента", need: 100, rule: "100 днів на посаді", test: function (s) { return s.m >= 100; } },
    { id: "d200", svg: "crown", name: "200 днів стійкості", need: 200, rule: "200 днів на посаді", test: function (s) { return s.m >= 200; } },
    { id: "d365", svg: "crown", name: "Рік на посаді", need: 365, rule: "365 днів (повний рік)", test: function (s) { return s.m >= 365; } },
    { id: "iron", svg: "shield", name: "Залізний тил", need: 8, rule: "8+ дн., Армія ≥ 65", test: function (s) { return s.m >= 8 && s.fac.army >= 65; } },
    { id: "law2", svg: "scroll", name: "Реформатор", need: 6, rule: "6+ дн., 2+ закони", test: function (s, o) { return s.m >= 6 && (o.laws || []).length >= 2; } },
    { id: "law6", svg: "scroll", name: "Архітектор законів", need: 12, rule: "12+ дн., 6+ законів", test: function (s, o) { return s.m >= 12 && (o.laws || []).length >= 6; } },
    { id: "civ", svg: "scale", name: "Народна довіра", need: 10, rule: "10+ дн., Громада ≥ 70", test: function (s) { return s.m >= 10 && s.fac.civ >= 70; } },
    { id: "biz", svg: "chart", name: "Рушій економіки", need: 10, rule: "10+ дн., Бізнес ≥ 70", test: function (s) { return s.m >= 10 && s.fac.biz >= 70; } },
    { id: "safe", svg: "vault", name: "Тіньовий скарбник", need: 6, rule: "6+ дн., Сейф ≥ 200 млн", test: function (s) { return s.m >= 6 && s.s >= 20; } },
    { id: "lux", svg: "house", name: "Колекціонер маєтків", need: 6, rule: "6+ дн., покупка із сейфа", test: function (s, o) { return s.m >= 6 && (o.owned || []).length >= 1; } }
  ];
  function svgTag(key, size, got) {
    var col = got ? "#f7df99" : "#8e877a";
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[key] || ICONS.star) + "</svg>";
  }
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
  function showUnlock(b) {
    if (document.getElementById("bdgPop")) return;
    var el = document.createElement("div");
    el.id = "bdgPop";
    el.className = "bdg-pop";
    el.innerHTML =
      '<div class="bdg-card">' +
        '<div class="bdg-medal">' + svgTag(b.svg, 34, true) + "</div>" +
        '<div style="font-size:11px;letter-spacing:.16em;color:#d8b45a;font-weight:800">НОВА ВІДЗНАКА</div>' +
        '<h2 style="margin:6px 0 4px">' + b.name + "</h2>" +
        '<div style="font-size:12px;color:#cfc7b8;margin-bottom:14px">' + b.rule + "</div>" +
        '<button type="button" class="s-btn close" id="bdgCont">ПРОДОВЖИТИ ГРУ</button>' +
      "</div>";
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
      var ico = '<span style="width:30px;height:30px;flex:0 0 30px;border-radius:50%;display:grid;place-items:center;border:1px solid ' + (got ? "#f4df9b" : "rgba(255,255,255,0.16)") + ';background:' + (got ? "rgba(216,180,90,0.2)" : "rgba(255,255,255,0.04)") + '">' + svgTag(b.svg, 16, got) + "</span>";
      return '<div class="bdg-row' + (got ? " got" : "") + '"><div style="display:flex;align-items:center;gap:8px">' + ico + "<div><b>" + b.name + '</b><br><small style="color:#bfb6a6">' + b.rule + "</small></div></div><span>" + (got ? "✓" : Math.min(st.m, b.need) + "/" + b.need) + "</span></div>";
    }).join("");
    box.innerHTML =
      '<h2 style="color:' + lg.color + '">' + lg.name.toUpperCase() + " · " + r + "%</h2>" +
      '<div style="font-size:11.5px;margin-bottom:4px">Титул: <b style="color:#f7df99">' + (prof.active || "Новачок") + "</b> · Відзнак: <b>" + (prof.unlocked || []).length + "/" + BADGES.length + "</b> · Очки: <b>" + score + "</b></div>" +
      '<div class="bdg-list">' + bHtml + "</div>" +
      '<div style="font-size:11px;color:#d8b45a;margin:6px 0 3px;font-weight:800">ТАБЛИЦЯ ГРАВЦІВ</div>' +
      '<div id="lbBox" style="display:grid;gap:4px"><div class="lb-row me"><span>1. ' + prof.nick + " · " + (prof.active || "Новачок") + "</span><span>" + score + "</span></div></div>" +
      '<button type="button" class="s-btn" id="rNick">Змінити нік (' + prof.nick + ")</button>" +
      '<button type="button" class="s-btn" id="rEvent"' + (can ? "" : " disabled") + ">" + (left > 0 ? "Звернення до країни (ще " + left + " дн.)" : "Звернення до країни (-60 млн, +5%)") + "</button>" +
      '<button type="button" class="s-btn close" id="rClose">ЗАКРИТИ</button>';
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
