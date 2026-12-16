(function () {
  var KEY = "ua_regions_v2";
  var GOAL = 10;
  var REGS = [
    { id: "vol", n: "Волинська", sh: "ВОЛ", kw: /волин|луцьк/i, ova: "Голова ОВА", mayor: "Мер Луцька", rate: 60, pts: "48,38 92,36 96,76 46,78" },
    { id: "riv", n: "Рівненська", sh: "РІВ", kw: /рівн/i, ova: "Голова ОВА", mayor: "Мер Рівного", rate: 59, pts: "94,36 142,36 140,80 96,76" },
    { id: "zhy", n: "Житомирська", sh: "ЖИТ", kw: /житомир/i, ova: "Голова ОВА", mayor: "Мер Житомира", rate: 57, pts: "142,36 196,40 192,92 140,80" },
    { id: "kyv", n: "Київська", sh: "КИЇВ", kw: /київ|києв/i, ova: "Голова ОВА", mayor: "Мер Києва", rate: 61, pts: "196,40 248,46 244,98 192,92" },
    { id: "chn", n: "Чернігівська", sh: "ЧРН", kw: /чернігів/i, ova: "Голова ОВА", mayor: "Мер Чернігова", rate: 52, pts: "248,24 306,28 302,78 244,74" },
    { id: "sum", n: "Сумська", sh: "СУМ", kw: /сум/i, ova: "Голова ОВА", mayor: "Мер Сум", rate: 46, pts: "306,28 358,44 348,92 302,78" },
    { id: "lvi", n: "Львівська", sh: "ЛЬВ", kw: /львів/i, ova: "Голова ОВА", mayor: "Мер Львова", rate: 66, pts: "30,78 82,78 78,124 26,118" },
    { id: "ter", n: "Тернопільська", sh: "ТЕР", kw: /тернопіл/i, ova: "Голова ОВА", mayor: "Мер Тернополя", rate: 62, pts: "82,78 118,80 116,124 78,124" },
    { id: "khm", n: "Хмельницька", sh: "ХМЕ", kw: /хмельниц/i, ova: "Голова ОВА", mayor: "Мер Хмельницького", rate: 65, pts: "118,80 156,82 154,132 116,124" },
    { id: "vin", n: "Вінницька", sh: "ВІН", kw: /вінниц/i, ova: "Голова ОВА", mayor: "Мер Вінниці", rate: 63, pts: "156,82 208,92 202,142 154,132" },
    { id: "chk", n: "Черкаська", sh: "ЧРК", kw: /черкас/i, ova: "Голова ОВА", mayor: "Мер Черкас", rate: 60, pts: "208,92 266,98 258,136 202,130" },
    { id: "pol", n: "Полтавська", sh: "ПОЛ", kw: /полтав/i, ova: "Голова ОВА", mayor: "Мер Полтави", rate: 58, pts: "266,78 332,84 326,128 258,122" },
    { id: "kha", n: "Харківська", sh: "ХАР", kw: /харків/i, ova: "Голова ОВА", mayor: "Мер Харкова", rate: 48, pts: "332,84 394,94 386,144 326,128" },
    { id: "zak", n: "Закарпатська", sh: "ЗАК", kw: /закарпат|ужгород/i, ova: "Голова ОВА", mayor: "Мер Ужгорода", rate: 61, pts: "12,118 52,122 46,154 10,144" },
    { id: "iva", n: "Ів.-Франківська", sh: "ІФ", kw: /франків/i, ova: "Голова ОВА", mayor: "Мер Ів.-Франківська", rate: 64, pts: "52,122 92,124 88,162 46,154" },
    { id: "chv", n: "Чернівецька", sh: "ЧВЦ", kw: /чернівц/i, ova: "Голова ОВА", mayor: "Мер Чернівців", rate: 60, pts: "92,124 146,132 142,158 88,162" },
    { id: "kir", n: "Кіровоградська", sh: "КІР", kw: /кіровоград|кропивниц/i, ova: "Голова ОВА", mayor: "Мер Кропивницького", rate: 59, pts: "202,130 278,136 272,172 198,166" },
    { id: "dni", n: "Дніпропетровська", sh: "ДНІ", kw: /дніпр|крив/i, ova: "Голова ОВА", mayor: "Мер Дніпра", rate: 56, pts: "278,128 346,134 340,178 272,172" },
    { id: "lug", n: "Луганська", sh: "ЛУГ", kw: /луган/i, ova: "Військ. адмін.", mayor: "Штаб відновлення", rate: 26, pts: "394,94 434,114 422,166 386,148" },
    { id: "don", n: "Донецька", sh: "ДОН", kw: /донец/i, ova: "Військ. адмін.", mayor: "Голови громад", rate: 34, pts: "346,134 386,144 382,198 340,178" },
    { id: "ode", n: "Одеська", sh: "ОДЕ", kw: /одес/i, ova: "Голова ОВА", mayor: "Мер Одеси", rate: 55, pts: "148,158 212,166 196,226 142,216" },
    { id: "myk", n: "Миколаївська", sh: "МИК", kw: /миколаїв/i, ova: "Голова ОВА", mayor: "Мер Миколаєва", rate: 53, pts: "212,166 266,172 256,212 204,206" },
    { id: "khe", n: "Херсонська", sh: "ХЕР", kw: /херсон/i, ova: "Голова ОВА", mayor: "Мер Херсона", rate: 42, pts: "256,174 316,182 308,220 250,212" },
    { id: "zap", n: "Запорізька", sh: "ЗАП", kw: /запоріз|запоріж/i, ova: "Голова ОВА", mayor: "Мер Запоріжжя", rate: 45, pts: "316,178 364,186 352,222 308,214" },
    { id: "crm", n: "АР Крим", sh: "КРИМ", kw: /крим/i, ova: "Представництво", mayor: "Штаб деокупації", rate: 24, pts: "268,224 328,226 312,258 262,248" }
  ];
  var sel = 3;
  var lastTurn = 0;

  function loadRegs() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && s.length === REGS.length) return s;
    } catch (e) {}
    return REGS.map(function (r) { return { id: r.id, rate: r.rate, ova: r.ova }; });
  }
  function saveRegs(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  }
  function centerOf(pts) {
    var pairs = pts.split(" ").map(function (p) { return p.split(",").map(Number); });
    var x = 0, y = 0;
    pairs.forEach(function (p) { x += p[0]; y += p[1]; });
    return [Math.round(x / pairs.length), Math.round(y / pairs.length) + 2];
  }
  function fillByRate(v) {
    if (v <= 34) return "#7f1d1d";
    if (v <= 48) return "#92400e";
    if (v <= 60) return "#1e4d3b";
    return "#256d4f";
  }
  function applyTurnToRegions() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!st || st.m === lastTurn) return;
    lastTurn = st.m;
    var regs = loadRegs();
    var q = (st.cur && st.cur.item && st.cur.item.q) || "";
    var avg = Math.round((st.fac.police + st.fac.biz + st.fac.civ + st.fac.opp + st.fac.army + st.fac.mafia) / 6);
    var delta = avg >= 52 ? 1 : -2;
    REGS.forEach(function (meta, idx) {
      var hit = meta.kw.test(q);
      var d = hit ? (avg >= 50 ? 4 : -5) : (idx % 3 === st.m % 3 ? delta : 0);
      regs[idx].rate = Math.max(5, Math.min(100, regs[idx].rate + d));
    });
    saveRegs(regs);
  }
  function toggleMap() {
    var existing = document.getElementById("uaMapOverlay");
    if (existing) { existing.remove(); return; }
    var regs = loadRegs();
    var wrap = document.createElement("div");
    wrap.id = "uaMapOverlay";
    wrap.className = "map-overlay";
    var polys = REGS.map(function (r, i) {
      var c = centerOf(r.pts);
      var rate = regs[i].rate;
      return '<polygon class="ua-reg' + (i === sel ? " sel" : "") + '" data-ri="' + i + '" points="' + r.pts + '" fill="' + fillByRate(rate) + '"/>' +
        '<text class="ua-lbl" x="' + c[0] + '" y="' + c[1] + '">' + r.sh + '</text>';
    }).join("");
    var meta = REGS[sel], stReg = regs[sel];
    wrap.innerHTML =
      '<div class="map-head"><b>МАПА УКРАЇНИ · РЕЙТИНГ ОБЛАСТЕЙ</b><button type="button" class="gear-btn" id="closeMapBtn">СХОВАТИ</button></div>' +
      '<div class="ua-map-wrap"><svg class="ua-map-svg" viewBox="0 16 442 248">' + polys + '</svg></div>' +
      '<div class="reg-box">' +
        '<b>' + meta.n + '</b> · рейтинг довіри: <b>' + stReg.rate + '%</b><br>' +
        stReg.ova + ' · ' + meta.mayor +
        '<div class="reg-acts">' +
          '<button type="button" class="s-btn" id="regFund">Субвенція (-80 млн, +8%)</button>' +
          '<button type="button" class="s-btn" id="regSwap">Змінити голову ОВА (+5%)</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    document.getElementById("closeMapBtn").onclick = function () { wrap.remove(); };
    wrap.querySelectorAll("[data-ri]").forEach(function (el) {
      el.onclick = function () { sel = Number(el.getAttribute("data-ri")); wrap.remove(); toggleMap(); };
    });
    document.getElementById("regFund").onclick = function () {
      var st = null;
      try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
      if (st && st.b >= 8) {
        st.b -= 8;
        regs[sel].rate = Math.min(100, regs[sel].rate + 8);
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveRegs(regs);
      }
      wrap.remove(); toggleMap();
    };
    document.getElementById("regSwap").onclick = function () {
      regs[sel].rate = Math.min(100, regs[sel].rate + 5);
      regs[sel].ova = "Новий голова ОВА";
      saveRegs(regs);
      wrap.remove(); toggleMap();
    };
  }
  function syncBtn() {
    applyTurnToRegions();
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
    btn.onclick = function () {
      if (st.m >= GOAL) toggleMap();
    };
  }
  document.addEventListener("click", function () { setTimeout(syncBtn, 230); });
  window.addEventListener("load", function () { setTimeout(syncBtn, 200); });
})();
