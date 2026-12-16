(function () {
  var KEY = "ua_vert_v4";
  var GOAL = 10;
  var GEO_URL = "./assets/ua.geojson?v=39";
  var geoCache = null;
  var selName = "Хмельницька область";
  var lastTurn = 0;

  var UA = {
    "Cherkasy": ["Черкаська область", "ЧРК", 2, "safe"],
    "Chernihiv": ["Чернігівська область", "ЧРН", -2, "safe"],
    "Chernivtsi": ["Чернівецька область", "ЧВЦ", 1, "safe"],
    "Crimea": ["АР Крим", "КРИМ", -3, "full"],
    "Dnipropetrovsk": ["Дніпропетровська область", "ДНІ", 6, "safe"],
    "Donetsk": ["Донецька область", "ДОН", -5, "part"],
    "Ivano-Frankivsk": ["Івано-Франківська область", "ІФ", 2, "safe"],
    "Kharkiv": ["Харківська область", "ХАР", -3, "part"],
    "Kherson": ["Херсонська область", "ХЕР", -4, "part"],
    "Khmelnytskyi": ["Хмельницька область", "ХМЕ", 3, "safe"],
    "Kiev": ["Київська область", "КИЇВ", 4, "safe"],
    "Kyiv": ["Київ", "КВ", 8, "safe"],
    "Kirovohrad": ["Кіровоградська область", "КІР", 2, "safe"],
    "Luhansk": ["Луганська область", "ЛУГ", -4, "full"],
    "Lviv": ["Львівська область", "ЛЬВ", 5, "safe"],
    "Mykolaiv": ["Миколаївська область", "МИК", -1, "safe"],
    "Odessa": ["Одеська область", "ОДЕ", 4, "safe"],
    "Odesa": ["Одеська область", "ОДЕ", 4, "safe"],
    "Poltava": ["Полтавська область", "ПОЛ", 4, "safe"],
    "Rivne": ["Рівненська область", "РІВ", 1, "safe"],
    "Sevastopol": ["Севастополь", "СЕВ", -2, "full"],
    "Sumy": ["Сумська область", "СУМ", -2, "safe"],
    "Ternopil": ["Тернопільська область", "ТЕР", 1, "safe"],
    "Vinnytsia": ["Вінницька область", "ВІН", 3, "safe"],
    "Volyn": ["Волинська область", "ВОЛ", 2, "safe"],
    "Zakarpattia": ["Закарпатська область", "ЗАК", 2, "safe"],
    "Zaporizhzhia": ["Запорізька область", "ЗАП", -4, "part"],
    "Zhytomyr": ["Житомирська область", "ЖИТ", 1, "safe"]
  };
  var ROLES = ["Голова ОВА", "Мер облцентру", "Нач. поліції", "Прокурор обл."];

  function infoOf(feat) {
    var pr = feat.properties || {};
    var raw = pr.name_uk || pr.shapeName || pr.NAME_1 || pr.name || "Область";
    var k = Object.keys(UA).find(function (x) { return raw.indexOf(x) !== -1; });
    return k ? UA[k] : [raw, raw.slice(0, 3).toUpperCase(), 0, "safe"];
  }
  function loadState() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveState(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function getReg(store, nm, occ) {
    if (!store[nm]) {
      var base = occ === "full" ? 24 : (occ === "part" ? 39 : 56);
      store[nm] = {
        rate: base,
        staff: ROLES.map(function (r, idx) {
          return { role: r, score: Math.max(20, Math.min(82, base - 8 + idx * 5)), gen: 1 };
        })
      };
    }
    return store[nm];
  }
  function proj(lon, lat) {
    return [(lon - 22.0) * 23.2 + 8, (52.45 - lat) * 34.5 + 8];
  }
  function geomPathAndCenter(geom) {
    var polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
    var sx = 0, sy = 0, cnt = 0;
    var d = polys.map(function (poly) {
      return poly.map(function (ring, rIdx) {
        return ring.map(function (pt, i) {
          var p = proj(pt[0], pt[1]);
          if (rIdx === 0) { sx += p[0]; sy += p[1]; cnt += 1; }
          return (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1);
        }).join("") + "Z";
      }).join("");
    }).join("");
    return { d: d, cx: cnt ? (sx / cnt).toFixed(1) : "0", cy: cnt ? (sy / cnt + 2).toFixed(1) : "0" };
  }
  function fillFor(occ, rate) {
    if (occ === "full") return "#991b1b";
    if (occ === "part") return "url(#occHatch)";
    if (rate <= 44) return "#92400e";
    if (rate <= 58) return "#1e4d3b";
    return "#256d4f";
  }
  function updateTurn() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!st || st.m === lastTurn || !geoCache) return;
    lastTurn = st.m;
    var store = loadState();
    var net = 0;
    geoCache.features.forEach(function (f) {
      var inf = infoOf(f);
      getReg(store, inf[0], inf[3]);
      net += inf[2];
    });
    saveState(store);
    if (net) {
      st.b = Math.max(0, st.b + Math.round(net * 0.25));
      try { localStorage.setItem("dictator_save_v2", JSON.stringify(st)); } catch (e) {}
    }
  }
  function ensureView() {
    var v = document.getElementById("mapView");
    if (!v) {
      v = document.createElement("main");
      v.id = "mapView";
      v.hidden = true;
      document.body.appendChild(v);
    }
    return v;
  }
  function renderMap() {
    var view = ensureView();
    var store = loadState();
    var selInf = ["Хмельницька область", "ХМЕ", 3, "safe"];
    var shapes = "", labels = "";
    if (geoCache) {
      geoCache.features.forEach(function (f) {
        var inf = infoOf(f);
        var reg = getReg(store, inf[0], inf[3]);
        var g = geomPathAndCenter(f.geometry);
        if (inf[0] === selName) selInf = inf;
        shapes += '<path class="ua-oblast' + (inf[0] === selName ? " sel" : "") + '" data-nm="' + inf[0] + '" d="' + g.d + '" fill="' + fillFor(inf[3], reg.rate) + '"/>';
        if (inf[1] !== "КВ" && inf[1] !== "СЕВ") {
          labels += '<text class="ua-lbl" x="' + g.cx + '" y="' + g.cy + '">' + inf[1] + '</text>';
        }
      });
    }
    var cur = getReg(store, selInf[0], selInf[3]);
    var budTxt = selInf[2] >= 0 ? "Дає в казну: +" + (selInf[2] * 10) + " млн/хід" : "Потребує з Києва: " + (selInf[2] * 10) + " млн/хід";
    var occTxt = selInf[3] === "full" ? " · Тимчасово окупована" : (selInf[3] === "part" ? " · Частково окупована" : "");
    var staffHtml = cur.staff.map(function (p, idx) {
      return '<div class="vert-row"><div><b>' + p.role + ' #' + p.gen + '</b><small>Рейтинг серед людей: ' + p.score + '%</small></div>' +
        '<button type="button" class="swap-btn" data-si="' + idx + '">Змінити (-30 млн)</button></div>';
    }).join("");
    view.innerHTML =
      '<div class="map-head"><b>МАПА УКРАЇНИ ТА ВЕРТИКАЛЬ</b><button type="button" class="gear-btn" id="backGame">ДО ГРИ</button></div>' +
      '<div class="ua-map-wrap"><svg class="ua-map-svg" viewBox="0 0 440 292">' +
        '<defs><pattern id="occHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<rect width="6" height="6" fill="#7f1d1d"/><line x1="0" y1="0" x2="0" y2="6" stroke="#dc2626" stroke-width="2.6"/></pattern></defs>' +
        shapes + labels +
      '</svg><div class="legend-row"><span>■ Окуповані</span><span>▨ Частково окуповані</span><span>■ Під контролем</span></div></div>' +
      '<div class="reg-box">' +
        '<b>' + selInf[0] + '</b> (' + cur.rate + '%)' + occTxt +
        '<div class="reg-meta">' + budTxt + '</div>' +
        '<div class="vert-list">' + staffHtml + '</div>' +
        '<button type="button" class="s-btn" id="subvReg" style="width:100%;text-align:center">Виділити субвенцію з Києва (-80 млн, +8%)</button>' +
      '</div>';
    document.getElementById("backGame").onclick = function () {
      view.hidden = true;
      document.getElementById("stage").hidden = false;
    };
    view.querySelectorAll("[data-nm]").forEach(function (el) {
      el.onclick = function () { selName = el.getAttribute("data-nm"); renderMap(); };
    });
    view.querySelectorAll("[data-si]").forEach(function (btn) {
      btn.onclick = function () {
        var st = null;
        try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
        if (!st || st.b < 3) return;
        st.b -= 3;
        var person = cur.staff[Number(btn.dataset.si)];
        var goodSwap = person.score < 45;
        person.gen += 1;
        person.score = goodSwap ? 62 : 48;
        cur.rate = Math.max(5, Math.min(100, cur.rate + (goodSwap ? 6 : -4)));
        st.fac.opp = Math.max(1, Math.min(100, st.fac.opp + (goodSwap ? 5 : -5)));
        st.note = goodSwap
          ? "Верховна Рада підтримала заміну («" + person.role + "», " + selInf[0] + "): Опозиц. ▲5."
          : "Верховна Рада критикує зняття лояльного кадру (" + selInf[0] + "): Опозиц. ▼5.";
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveState(store);
        renderMap();
      };
    });
    document.getElementById("subvReg").onclick = function () {
      var st = null;
      try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
      if (st && st.b >= 8) {
        st.b -= 8;
        cur.rate = Math.min(100, cur.rate + 8);
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveState(store);
      }
      renderMap();
    };
  }
  function openTab() {
    document.getElementById("stage").hidden = true;
    ensureView().hidden = false;
    renderMap();
    if (!geoCache) {
      fetch(GEO_URL, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (g) {
        geoCache = g;
        renderMap();
      }).catch(function () {});
    }
  }
  function syncBtn() {
    updateTurn();
    var hud = document.getElementById("hudNums");
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!hud || !st) return;
    var btn = document.getElementById("mapLvBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "mapLvBtn";
      btn.className = "gear-btn";
      hud.appendChild(btn);
    }
    btn.textContent = st.m >= GOAL ? "МАПА" : "МАПА " + st.m + "/" + GOAL;
    btn.onclick = function () { if (st.m >= GOAL) openTab(); };
  }
  document.addEventListener("click", function () { setTimeout(syncBtn, 220); });
  window.addEventListener("load", function () { setTimeout(syncBtn, 200); });
})();
