(function () {
  var KEY = "ua_geo_rates_v3";
  var GOAL = 10;
  var GEO_URL = "./assets/ua.geojson?v=38";
  var geoCache = null;
  var geoErr = "";
  var selName = "Хмельницька область";
  var lastTurn = 0;
  var UA_NAMES = {
    "Cherkasy": "Черкаська область", "Chernihiv": "Чернігівська область",
    "Chernivtsi": "Чернівецька область", "Crimea": "АР Крим",
    "Dnipropetrovsk": "Дніпропетровська область", "Donetsk": "Донецька область",
    "Ivano-Frankivsk": "Івано-Франківська область", "Kharkiv": "Харківська область",
    "Kherson": "Херсонська область", "Khmelnytskyi": "Хмельницька область",
    "Kiev": "Київська область", "Kyiv": "Київ",
    "Kirovohrad": "Кіровоградська область", "Luhansk": "Луганська область",
    "Lviv": "Львівська область", "Mykolaiv": "Миколаївська область",
    "Odessa": "Одеська область", "Odesa": "Одеська область",
    "Poltava": "Полтавська область", "Rivne": "Рівненська область",
    "Sevastopol": "Севастополь", "Sumy": "Сумська область",
    "Ternopil": "Тернопільська область", "Vinnytsia": "Вінницька область",
    "Volyn": "Волинська область", "Zakarpattia": "Закарпатська область",
    "Zaporizhzhia": "Запорізька область", "Zhytomyr": "Житомирська область"
  };

  function loadRates() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveRates(obj) {
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function defaultRate(name) {
    if (/крим|севастопол/i.test(name)) return 24;
    if (/луган/i.test(name)) return 26;
    if (/донец/i.test(name)) return 34;
    if (/херсон|запоріз|сум|харків/i.test(name)) return 46;
    return 60;
  }
  function colorFor(v) {
    if (v <= 34) return "#7f1d1d";
    if (v <= 48) return "#92400e";
    if (v <= 60) return "#1e4d3b";
    return "#256d4f";
  }
  function proj(lon, lat) {
    return [((lon - 22.0) * 23.2 + 8).toFixed(1), ((52.45 - lat) * 34.5 + 8).toFixed(1)];
  }
  function geomToPath(geom) {
    var polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
    return polys.map(function (poly) {
      return poly.map(function (ring) {
        return ring.map(function (pt, i) {
          var p = proj(pt[0], pt[1]);
          return (i === 0 ? "M" : "L") + p[0] + "," + p[1];
        }).join("") + "Z";
      }).join("");
    }).join("");
  }
  function getName(feat) {
    var pr = feat.properties || {};
    var raw = pr.name_uk || pr.shapeName || pr.NAME_1 || pr.name || "Область";
    var hit = Object.keys(UA_NAMES).find(function (k) { return raw.indexOf(k) !== -1; });
    return hit ? UA_NAMES[hit] : raw;
  }
  function updateByTurn() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!st || st.m === lastTurn || !geoCache) return;
    lastTurn = st.m;
    var rates = loadRates();
    var q = ((st.cur && st.cur.item && st.cur.item.q) || "").toLowerCase();
    var avg = Math.round((st.fac.police + st.fac.biz + st.fac.civ + st.fac.opp + st.fac.army + st.fac.mafia) / 6);
    geoCache.features.forEach(function (f) {
      var nm = getName(f);
      var stem = nm.toLowerCase().split(" ")[0].slice(0, 5);
      var cur = rates[nm] !== undefined ? rates[nm] : defaultRate(nm);
      if (stem && q.indexOf(stem) !== -1) cur += avg >= 50 ? 4 : -5;
      else cur += avg >= 54 ? 1 : (avg <= 44 ? -1 : 0);
      rates[nm] = Math.max(5, Math.min(100, cur));
    });
    saveRates(rates);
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
  function renderMapTab() {
    var view = ensureView();
    var rates = loadRates();
    var paths = geoCache ? geoCache.features.map(function (f) {
      var nm = getName(f);
      var r = rates[nm] !== undefined ? rates[nm] : defaultRate(nm);
      return '<path class="ua-oblast' + (nm === selName ? " sel" : "") + '" data-nm="' + nm.replace(/"/g, "") + '" d="' + geomToPath(f.geometry) + '" fill="' + colorFor(r) + '"/>';
    }).join("") : "";
    var curRate = rates[selName] !== undefined ? rates[selName] : defaultRate(selName);
    var mapHtml = geoCache
      ? '<svg class="ua-map-svg" viewBox="0 0 440 292">' + paths + '</svg>'
      : '<div style="padding:18px;text-align:center;font-size:12px">' + (geoErr || "Завантаження кордонів областей…") + '</div>';
    view.innerHTML =
      '<div class="map-head"><b>МАПА УКРАЇНИ</b><button type="button" class="gear-btn" id="backToGame">ДО ГРИ</button></div>' +
      '<div class="ua-map-wrap">' + mapHtml + '</div>' +
      '<div class="reg-box">' +
        '<b>' + selName + '</b><br>Рейтинг довіри в регіоні: <b>' + curRate + '%</b>' +
        '<div class="reg-acts">' +
          '<button type="button" class="s-btn" id="subvBtn">Субвенція (-80 млн, +8%)</button>' +
          '<button type="button" class="s-btn" id="ovaBtn">Змінити голову ОВА (+5%)</button>' +
        '</div>' +
      '</div>';
    document.getElementById("backToGame").onclick = function () {
      view.hidden = true;
      document.getElementById("stage").hidden = false;
    };
    view.querySelectorAll("[data-nm]").forEach(function (el) {
      el.onclick = function () { selName = el.getAttribute("data-nm"); renderMapTab(); };
    });
    document.getElementById("subvBtn").onclick = function () {
      var st = null;
      try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
      if (st && st.b >= 8) {
        st.b -= 8;
        rates[selName] = Math.min(100, curRate + 8);
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveRates(rates);
      }
      renderMapTab();
    };
    document.getElementById("ovaBtn").onclick = function () {
      rates[selName] = Math.min(100, curRate + 5);
      saveRates(rates);
      renderMapTab();
    };
  }
  function openTab() {
    document.getElementById("stage").hidden = true;
    ensureView().hidden = false;
    renderMapTab();
    if (!geoCache) {
      fetch(GEO_URL, { cache: "no-store" })
        .then(function (r) {
          if (!r.ok) throw new Error("Файл assets/ua.geojson не знайдено (HTTP " + r.status + ")");
          return r.json();
        })
        .then(function (g) { geoCache = g; geoErr = ""; renderMapTab(); })
        .catch(function (e) { geoErr = e.message; renderMapTab(); });
    }
  }
  function syncBtn() {
    updateByTurn();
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
