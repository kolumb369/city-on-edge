(function () {
  var KEY = "ua_vert_v6";
  var GOAL = 10;
  var GEO_URL = "./assets/ua.geojson?v=41";
  var geoCache = null;
  var selName = "Хмельницька";
  var UA = {
    "Cherkasy": ["Черкаська", 2, "Мережі працюють у штатному режимі, область тримає агрорезерв."],
    "Chernihiv": ["Чернігівська", -2, "Прикордоння під посиленим наглядом мобільних груп ППО."],
    "Chernivtsi": ["Чернівецька", 1, "Тиловий коридор працює без збоїв, транзит стабільний."],
    "Crimea": ["АР Крим", -3, "Тимчасово окупований півострів; морські дрони стримують флот РФ."],
    "Dnipropetrovsk": ["Дніпропетровська", 6, "Заводи працюють у три зміни, випуск FPV-дронів зростає."],
    "Donetsk": ["Донецька", -5, "Слов’янськ і Краматорськ під контролем ЗСУ, схід і південь окуповані."],
    "Ivano-Frankivsk": ["Івано-Франківська", 2, "Енерговузол у тилу забезпечує резервне живлення заходу."],
    "Kharkiv": ["Харківська", -3, "Харків під контролем України; бої на північній смузі та за Осколом."],
    "Kherson": ["Херсонська", -4, "Правобережжя та Херсон вільні; лівий берег Дніпра під окупацією."],
    "Khmelnytskyi": ["Хмельницька", 3, "Тиловий енергетичний вузол стабільно наповнює державну казну."],
    "Kiev": ["Київська", 4, "Бригади відновлюють підстанції після нічних повітряних тривог."],
    "Kyiv": ["Київ", 8, "Урядовий квартал координує бюджет, Ставку та міжнародні транші."],
    "Kirovohrad": ["Кіровоградська", 2, "Центральний тиловий резерв і стабільні податкові надходження."],
    "Luhansk": ["Луганська", -4, "Майже вся територія області тимчасово окупована РФ."],
    "Lviv": ["Львівська", 5, "Західний логістичний хаб приймає техніку та допомогу ЄС."],
    "Mykolaiv": ["Миколаївська", -1, "Південний рубіж тримається, порти чекають розширення коридору."],
    "Odessa": ["Одеська", 4, "Чорноморський коридор дає валютну виручку до бюджету."],
    "Odesa": ["Одеська", 4, "Чорноморський коридор дає валютну виручку до бюджету."],
    "Poltava": ["Полтавська", 4, "Видобуток газу й ремонтні бригади підтримують енергосистему."],
    "Rivne": ["Рівненська", 1, "Північний рубіж укріплений, скарг на постачання немає."],
    "Sevastopol": ["Севастополь", -2, "Тимчасово окуповане місто; база флоту РФ під вогневим тиском."],
    "Sumy": ["Сумська", -2, "Прикордонні громади тримають оборону під регулярними обстрілами."],
    "Ternopil": ["Тернопільська", 1, "Спокійний тил, стабільне виконання обласного бюджету."],
    "Vinnytsia": ["Вінницька", 3, "Транспортний вузол центру без затримок пропускає ешелони."],
    "Volyn": ["Волинська", 2, "Прикордонні переходи з ЄС працюють у посиленому режимі."],
    "Zakarpattia": ["Закарпатська", 2, "Західний кордон стабільно забезпечує імпорт комплектуючих."],
    "Zaporizhzhia": ["Запорізька", -4, "Запоріжжя вільне; південь області (Мелітополь, Бердянськ) в окупації."],
    "Zhytomyr": ["Житомирська", 1, "Північний напрямок під контролем, резерви пального поповнено."]
  };
  var ROLES = ["Голова ОВА", "Мер облцентру", "Нач. поліції", "Прокурор обл."];
  var OCC_LONLAT = [
    [36.75, 50.32], [37.75, 50.02], [37.90, 49.42], [37.95, 48.92],
    [37.82, 48.46], [37.42, 48.08], [36.90, 47.76], [36.12, 47.48],
    [35.38, 47.42], [34.55, 47.46], [33.62, 47.18], [32.78, 46.66],
    [32.30, 46.30], [32.20, 44.30], [36.80, 44.30], [40.40, 47.00],
    [40.40, 50.40]
  ];
  var FRONT_LONLAT = OCC_LONLAT.slice(0, 13);
  function proj(lon, lat) {
    return [(lon - 22.0) * 23.2 + 8, (52.45 - lat) * 34.5 + 8];
  }
  function polyStr(arr) {
    return arr.map(function (ll, i) {
      var p = proj(ll[0], ll[1]);
      return (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join("");
  }
  function infoOf(feat) {
    var pr = feat.properties || {};
    var raw = pr.name_uk || pr.shapeName || pr.NAME_1 || pr.name || "Область";
    var k = Object.keys(UA).find(function (x) { return raw.indexOf(x) !== -1; });
    return k ? UA[k] : [raw, 0, "Ситуація в області стабільна."];
  }
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveStore(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function getReg(store, nm, net) {
    if (!store[nm]) {
      var base = net <= -3 ? 44 : 58;
      store[nm] = {
        rate: base,
        log: "",
        staff: ROLES.map(function (r, idx) {
          return { role: r, score: [42, 54, 46, 61][idx], swappedDay: 0 };
        })
      };
    }
    return store[nm];
  }
  function geomData(geom) {
    var polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
    var bestArea = -1, cx = 0, cy = 0;
    var d = polys.map(function (poly) {
      return poly.map(function (ring, rIdx) {
        var minX = 999, maxX = -999, minY = 999, maxY = -999;
        var seg = ring.map(function (pt, i) {
          var p = proj(pt[0], pt[1]);
          if (rIdx === 0) {
            if (p[0] < minX) minX = p[0];
            if (p[0] > maxX) maxX = p[0];
            if (p[1] < minY) minY = p[1];
            if (p[1] > maxY) maxY = p[1];
          }
          return (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1);
        }).join("") + "Z";
        if (rIdx === 0) {
          var area = (maxX - minX) * (maxY - minY);
          if (area > bestArea) {
            bestArea = area;
            cx = (minX + maxX) / 2;
            cy = (minY + maxY) / 2 + 1.5;
          }
        }
        return seg;
      }).join("");
    }).join("");
    return { d: d, cx: cx.toFixed(1), cy: cy.toFixed(1) };
  }
  function fillFor(rate) {
    if (rate <= 42) return "#854d0e";
    if (rate <= 56) return "#1e4d3b";
    return "#256d4f";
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
    var store = loadStore();
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var day = st ? st.m : 1;
    var selInf = UA.Khmelnytskyi;
    var shapes = "", clipShapes = "", labels = "";
    if (geoCache) {
      geoCache.features.forEach(function (f) {
        var inf = infoOf(f);
        var reg = getReg(store, inf[0], inf[1]);
        var g = geomData(f.geometry);
        if (inf[0] === selName) selInf = inf;
        clipShapes += '<path d="' + g.d + '"/>';
        shapes += '<path class="ua-oblast' + (inf[0] === selName ? " sel" : "") + '" data-nm="' + inf[0] + '" d="' + g.d + '" fill="' + fillFor(reg.rate) + '"/>';
        if (inf[0] !== "Київ" && inf[0] !== "Севастополь") {
          labels += '<text class="ua-lbl" x="' + g.cx + '" y="' + g.cy + '">' + inf[0] + '</text>';
        }
      });
    }
    var cur = getReg(store, selInf[0], selInf[1]);
    var budTxt = selInf[1] >= 0
      ? "Внесок у казну: +" + (selInf[1] * 10) + " млн за хід"
      : "Дотація з Києва: " + (selInf[1] * 10) + " млн за хід";
    var staffHtml = cur.staff.map(function (p, idx) {
      var doneToday = p.swappedDay === day;
      var good = p.score < 50;
      var btnTxt = doneToday
        ? "Змінено сьогодні"
        : (good ? "Змінити (-30 млн, +7%)" : "Ризик (-30 млн, -4%)");
      return '<div class="vert-row"><div><b>' + p.role + '</b><small>Довіра людей: ' + p.score + '% · ' + (good ? "слабкий кадр" : "лояльний") + '</small></div>' +
        '<button type="button" class="swap-btn" data-si="' + idx + '"' + (doneToday ? " disabled" : "") + '>' + btnTxt + '</button></div>';
    }).join("");
    view.innerHTML =
      '<div class="map-head"><b>МАПА УКРАЇНИ ТА ВЕРТИКАЛЬ</b><button type="button" class="gear-btn" id="backGame">ДО ГРИ</button></div>' +
      '<div class="ua-map-wrap"><svg class="ua-map-svg" viewBox="0 16 442 252">' +
        '<defs>' +
          '<clipPath id="uaClip">' + clipShapes + '</clipPath>' +
          '<pattern id="occHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
          '<rect width="5" height="5" fill="#7f1d1d"/><line x1="0" y1="0" x2="0" y2="5" stroke="#ef4444" stroke-width="2"/></pattern>' +
        '</defs>' +
        shapes +
        '<g clip-path="url(#uaClip)"><path class="occ-zone" d="' + polyStr(OCC_LONLAT) + 'Z"/><path class="front-line" d="' + polyStr(FRONT_LONLAT) + '"/></g>' +
        labels +
      '</svg><div class="legend-row"><span>— Лінія фронту</span><span>▨ Окупована частина</span><span>■ Вільна територія</span></div></div>' +
      '<div class="reg-box">' +
        '<b>' + selInf[0] + '</b> · рейтинг області: <b>' + cur.rate + '%</b>' +
        '<div class="reg-meta">' + budTxt + '</div>' +
        '<div class="reg-news">' + (cur.log || selInf[2]) + '</div>' +
        '<div class="vert-list">' + staffHtml + '</div>' +
        '<button type="button" class="s-btn" id="subvReg" style="width:100%;text-align:center">Субвенція з Києва (-80 млн, +8%)</button>' +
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
        if (!st || st.b < 3) return;
        var person = cur.staff[Number(btn.dataset.si)];
        if (person.swappedDay === day) return;
        st.b -= 3;
        var good = person.score < 50;
        person.swappedDay = day;
        person.score = good ? 64 : 44;
        cur.rate = Math.max(5, Math.min(100, cur.rate + (good ? 7 : -4)));
        st.fac.opp = Math.max(1, Math.min(100, st.fac.opp + (good ? 5 : -5)));
        cur.log = good
          ? "Заміна («" + person.role + "») підтримана: область +7%, Опозиція у Раді +5."
          : "Зняття лояльного кадру («" + person.role + "») викликало спротив: область -4%, Рада -5.";
        st.note = selInf[0] + ": " + cur.log;
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveStore(store);
        renderMap();
      };
    });
    document.getElementById("subvReg").onclick = function () {
      if (st && st.b >= 8) {
        st.b -= 8;
        cur.rate = Math.min(100, cur.rate + 8);
        cur.log = "Виділено субвенцію з Києва (-80 млн): рейтинг області зріс на +8%.";
        st.note = selInf[0] + ": субвенція -80 млн підняла довіру на +8%.";
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveStore(store);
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
