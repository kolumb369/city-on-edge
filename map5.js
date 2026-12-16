(function () {
  var KEY = "ua_vert_v7";
  var GOAL = 10;
  var GEO_URL = "./assets/ua.geojson?v=42";
  var geoCache = null;
  var svgBuilt = false;
  var selName = "Хмельницька";
  var UA = {
    "Cherkasy": ["Черкаська", 2, "Агрорезерв і стабільні податки центру."],
    "Chernihiv": ["Чернігівська", -2, "Північне прикордоння під посиленим прикриттям ППО."],
    "Chernivtsi": ["Чернівецька", 1, "Тиловий коридор працює без перебоїв."],
    "Crimea": ["АР Крим", -3, "Тимчасово окупований півострів (у реальних межах АР Крим)."],
    "Dnipropetrovsk": ["Дніпропетровська", 6, "Оборонні цехи нарощують випуск FPV-дронів."],
    "Donetsk": ["Донецька", -5, "Слов’янськ і Краматорськ вільні; схід і південь окуповані."],
    "Ivano-Frankivsk": ["Івано-Франківська", 2, "Енерговузол заходу тримає резервну генерацію."],
    "Kharkiv": ["Харківська", -3, "Харків вільний; бої на північній смузі та за Осколом."],
    "Kherson": ["Херсонська", -4, "Правобережжя й Херсон вільні; лівий берег в окупації."],
    "Khmelnytskyi": ["Хмельницька", 3, "Тиловий енерговузол стабільно наповнює казну."],
    "Kiev Oblast": ["Київська", 4, "Бригади відновлюють підстанції навколо столиці."],
    "Kyiv Oblast": ["Київська", 4, "Бригади відновлюють підстанції навколо столиці."],
    "Kiev": ["Київська", 4, "Бригади відновлюють підстанції навколо столиці."],
    "Kyiv": ["Київ", 8, "Столиця координує бюджет, Ставку й транші партнерів."],
    "Kirovohrad": ["Кіровоградська", 2, "Центральний тиловий резерв і стабільні збори."],
    "Luhansk": ["Луганська", -4, "Майже вся область тимчасово окупована РФ."],
    "Lviv": ["Львівська", 5, "Західний хаб приймає техніку та допомогу ЄС."],
    "Mykolaiv": ["Миколаївська", -1, "Південний рубіж тримається, порти працюють частково."],
    "Odessa": ["Одеська", 4, "Чорноморський коридор дає надходження в казну."],
    "Odesa": ["Одеська", 4, "Чорноморський коридор дає надходження в казну."],
    "Poltava": ["Полтавська", 4, "Видобуток газу підтримує енергобаланс країни."],
    "Rivne": ["Рівненська", 1, "Північний рубіж укріплений, збоїв немає."],
    "Sevastopol": ["Севастополь", -2, "Тимчасово окуповане місто зі спеціальним статусом."],
    "Sumy": ["Сумська", -2, "Прикордонні громади тримають оборону під обстрілами."],
    "Ternopil": ["Тернопільська", 1, "Спокійний тил, стабільне виконання бюджету."],
    "Vinnytsia": ["Вінницька", 3, "Транспортний вузол центру без затримок пропускає вантажі."],
    "Volyn": ["Волинська", 2, "Прикордонні переходи з ЄС працюють стабільно."],
    "Zakarpattia": ["Закарпатська", 2, "Західний кордон забезпечує імпорт комплектуючих."],
    "Zaporizhia": ["Запорізька", -4, "Запоріжжя вільне; південь області в окупації."],
    "Zaporizhzhia": ["Запорізька", -4, "Запоріжжя вільне; південь області в окупації."],
    "Zhytomyr": ["Житомирська", 1, "Північний напрямок під контролем, резерви поповнено."]
  };
  var ROLES = ["Голова ОВА", "Мер облцентру", "Нач. поліції", "Прокурор обл."];
  var MAINLAND_OCC = [
    [36.75, 50.32], [37.75, 50.02], [37.90, 49.42], [37.95, 48.92],
    [37.82, 48.46], [37.42, 48.08], [36.90, 47.76], [36.12, 47.48],
    [35.38, 47.42], [34.55, 47.46], [33.62, 47.18], [32.78, 46.66],
    [32.30, 46.30], [36.60, 46.10], [40.25, 47.20], [40.25, 50.30]
  ];
  var FRONT_LINE = MAINLAND_OCC.slice(0, 13);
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
    if (/^kyiv$/i.test(raw.trim())) return UA.Kyiv;
    var k = Object.keys(UA).find(function (x) { return raw.toLowerCase().indexOf(x.toLowerCase()) !== -1; });
    return k ? UA[k] : [raw, 0, "Ситуація в області під контролем."];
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
        if (rIdx === 0 && (maxX - minX) * (maxY - minY) > bestArea) {
          bestArea = (maxX - minX) * (maxY - minY);
          cx = (minX + maxX) / 2;
          cy = (minY + maxY) / 2 + 1.5;
        }
        return seg;
      }).join("");
    }).join("");
    return { d: d, cx: cx.toFixed(1), cy: cy.toFixed(1) };
  }
  function fillFor(nm, rate) {
    if (nm === "АР Крим" || nm === "Севастополь" || nm === "Луганська") return "url(#occHatch)";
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
      v.innerHTML =
        '<div class="map-head"><b>МАПА УКРАЇНИ ТА ВЕРТИКАЛЬ</b><button type="button" class="gear-btn" id="backGame">ДО ГРИ</button></div>' +
        '<div class="ua-map-wrap" id="uaSvgHost"><div style="padding:18px;text-align:center;font-size:12px">Завантаження мапи…</div></div>' +
        '<div class="reg-box" id="regPanel"></div>';
      document.body.appendChild(v);
      document.getElementById("backGame").onclick = function () {
        v.hidden = true;
        document.getElementById("stage").hidden = false;
      };
    }
    return v;
  }
  function buildSvgOnce() {
    if (!geoCache || svgBuilt) return;
    svgBuilt = true;
    var store = loadStore();
    var shapes = "", labels = "";
    geoCache.features.forEach(function (f) {
      var inf = infoOf(f);
      var reg = getReg(store, inf[0], inf[1]);
      var g = geomData(f.geometry);
      var lx = inf[0] === "Київська" ? (Number(g.cx) - 4).toFixed(1) : g.cx;
      var ly = inf[0] === "Київська" ? (Number(g.cy) + 8).toFixed(1) : g.cy;
      shapes += '<path class="ua-oblast' + (inf[0] === selName ? " sel" : "") + '" data-nm="' + inf[0] + '" d="' + g.d + '" fill="' + fillFor(inf[0], reg.rate) + '"/>';
      if (inf[0] !== "Київ" && inf[0] !== "Севастополь") {
        labels += '<text class="ua-lbl" x="' + lx + '" y="' + ly + '">' + inf[0] + '</text>';
      }
    });
    var host = document.getElementById("uaSvgHost");
    host.innerHTML =
      '<svg class="ua-map-svg" viewBox="0 16 442 252">' +
        '<defs><pattern id="occHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<rect width="5" height="5" fill="#7f1d1d"/><line x1="0" y1="0" x2="0" y2="5" stroke="#ef4444" stroke-width="2"/></pattern></defs>' +
        shapes +
        '<path class="occ-zone" d="' + polyStr(MAINLAND_OCC) + 'Z" opacity="0.62"/>' +
        '<path class="front-line" d="' + polyStr(FRONT_LINE) + '"/>' +
        labels +
      '</svg><div class="legend-row"><span>— Лінія фронту</span><span>▨ Окупована зона (з АР Крим)</span><span>■ Вільна</span></div>';
    host.querySelectorAll("[data-nm]").forEach(function (el) {
      el.onclick = function () {
        selName = el.getAttribute("data-nm");
        host.querySelectorAll(".ua-oblast").forEach(function (p) {
          p.classList.toggle("sel", p.getAttribute("data-nm") === selName);
        });
        renderPanel();
      };
    });
  }
  function renderPanel() {
    var panel = document.getElementById("regPanel");
    if (!panel) return;
    var store = loadStore();
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var day = st ? st.m : 1;
    var key = Object.keys(UA).find(function (k) { return UA[k][0] === selName; });
    var inf = key ? UA[key] : [selName, 0, "Ситуація в області стабільна."];
    var cur = getReg(store, inf[0], inf[1]);
    var weak = cur.staff.filter(function (p) { return p.score < 50; }).map(function (p) { return p.role; });
    var advice = weak.length
      ? "Що робити: заміни слабкі кадри (" + weak.join(", ") + ") — це дасть +7% області й +5 Опозиції в Раді."
      : "Що робити: кадри сильні, не чіпай їх без потреби; за потреби підніми рейтинг субвенцією.";
    var budTxt = inf[1] >= 0
      ? "Вплив на казну: +" + (inf[1] * 10) + " млн щоходу"
      : "Дотація з казни: " + (inf[1] * 10) + " млн щоходу";
    var staffHtml = cur.staff.map(function (p, idx) {
      var done = p.swappedDay === day;
      var good = p.score < 50;
      var bTxt = done ? "Змінено сьогодні" : (good ? "Змінити (-30 млн, +7%)" : "Ризик (-30 млн, -4%)");
      return '<div class="vert-row"><div><b>' + p.role + '</b><small>Довіра людей: ' + p.score + '% · ' + (good ? "слабкий" : "лояльний") + '</small></div>' +
        '<button type="button" class="swap-btn" data-si="' + idx + '"' + (done ? " disabled" : "") + '>' + bTxt + '</button></div>';
    }).join("");
    panel.innerHTML =
      '<b>' + inf[0] + '</b> · рейтинг області: <b>' + cur.rate + '%</b>' +
      '<div class="reg-meta">' + budTxt + '</div>' +
      '<div class="reg-news">' + (cur.log || inf[2]) + '<br><span style="color:#d8b45a">' + advice + '</span></div>' +
      '<div class="vert-list">' + staffHtml + '</div>' +
      '<button type="button" class="s-btn" id="subvReg" style="width:100%;text-align:center">Субвенція з Києва (-80 млн, +8%)</button>';
    panel.querySelectorAll("[data-si]").forEach(function (btn) {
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
          : "Зняття лояльного кадру («" + person.role + "») вдарило по довірі: область -4%, Рада -5.";
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveStore(store);
        var pathEl = document.querySelector('#uaSvgHost path[data-nm="' + inf[0] + '"]');
        if (pathEl) pathEl.setAttribute("fill", fillFor(inf[0], cur.rate));
        renderPanel();
      };
    });
    document.getElementById("subvReg").onclick = function () {
      if (st && st.b >= 8) {
        st.b -= 8;
        cur.rate = Math.min(100, cur.rate + 8);
        cur.log = "Субвенція з Києва (-80 млн) підняла рейтинг області на +8%.";
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveStore(store);
        var pathEl = document.querySelector('#uaSvgHost path[data-nm="' + inf[0] + '"]');
        if (pathEl) pathEl.setAttribute("fill", fillFor(inf[0], cur.rate));
        renderPanel();
      }
    };
  }
  function openTab() {
    document.getElementById("stage").hidden = true;
    ensureView().hidden = false;
    if (geoCache) {
      buildSvgOnce();
      renderPanel();
    } else {
      fetch(GEO_URL, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (g) {
        geoCache = g;
        buildSvgOnce();
        renderPanel();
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
